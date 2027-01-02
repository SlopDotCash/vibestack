import { AsyncLocalStorage } from "node:async_hooks";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { formatStamp, stamp, tryLock, writeWhole } from "./run.ts";

export class InstallationChanged extends Error {
  constructor() { super("a tool installation changed during this check; run the check again"); }
}

/**
 * What was said of installed files, remembered across processes while each is unchanged: the same device, inode, size,
 * and modification and change times, which a copy or an archive cannot set back. An unchanged toolchain is not read again.
 */
export const LASTING = path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"), "vibestack", "toolchain.json");
const MAX_TOOLCHAIN_ENTRIES = 512;
const PRUNE_EXISTENCE_THRESHOLD = 256;
const TOUCH_FLUSH_AGE_MS = 60 * 60 * 1000;
const programsPrefix = path.join(path.dirname(LASTING), "programs") + path.sep;
interface Known { files: string[]; stamp: string; digest: string | null; value: string; at?: number }
type Said = Record<string, Known>;
const isKnown = (k: unknown): k is Known => typeof k === "object" && k !== null
  && "files" in k && Array.isArray(k.files) && k.files.every((f) => typeof f === "string")
  && "digest" in k && (k.digest === null || typeof k.digest === "string")
  && "stamp" in k && typeof k.stamp === "string" && "value" in k && typeof k.value === "string"
  && (!("at" in k) || k.at === undefined || (typeof k.at === "number" && Number.isFinite(k.at)));
const isLegacyBlottedKey = (key: string) => key.startsWith("package contents ");
let said: Said | undefined;
const learned: Said = {};
const touched = new Set<string>();
let exitHooked = false;
let needsCompact = false;
const readSaid = (inspect = false): Said => {
  try {
    const parsed: unknown = JSON.parse(fs.readFileSync(LASTING, "utf8"));
    if (typeof parsed !== "object" || parsed === null) return {};
    const valid = Object.entries(parsed).filter(([, k]) => isKnown(k));
    if (inspect && (valid.length > MAX_TOOLCHAIN_ENTRIES
      || valid.some(([key, k]) => isLegacyBlottedKey(key) || k.files.length > 8 || (k.files.length > 0 && k.files[0].startsWith(programsPrefix))))) {
      needsCompact = true;
    }
    return Object.fromEntries(valid);
  } catch {
    return {};
  }
};
const STALE_TMP_MS = 60 * 60 * 1000;
const pruneStaleLastingTemps = (now: number) => {
  const dir = path.dirname(LASTING);
  const prefix = `${path.basename(LASTING)}.`;
  try {
    for (const name of fs.readdirSync(dir)) {
      if (!name.startsWith(prefix) || (!name.endsWith(".tmp") && !name.endsWith(".stale"))) continue;
      const full = path.join(dir, name);
      const stat = fs.lstatSync(full, { throwIfNoEntry: false });
      if (stat && now - stat.mtimeMs > STALE_TMP_MS) fs.rmSync(full, { force: true });
    }
  } catch { /* optional cleanup */ }
};
const sleepBrief = (ms: number) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const acquireLastingLock = (): (() => void) | undefined => {
  const lockFile = `${LASTING}.lock`;
  for (const delay of [0, 5, 10, 20, 40, 60]) {
    if (delay > 0) sleepBrief(delay);
    const held = tryLock(lockFile);
    if (typeof held === "function") return held;
  }
  return undefined;
};
const keepSaid = () => {
  if (!Object.keys(learned).length && !needsCompact) return true;
  let release: (() => void) | undefined;
  try {
    fs.mkdirSync(path.dirname(LASTING), { recursive: true });
    release = acquireLastingLock();
    if (!release) return false;
    const now = Date.now();
    let merged = Object.entries({ ...readSaid(), ...learned })
      .filter(([key, k]) => !isLegacyBlottedKey(key) && (!k.files.length || !k.files[0].startsWith(programsPrefix)))
      .map(([key, k]): [string, Known] => [key, touched.has(key) ? { ...k, at: now } : k]);
    if (merged.length > PRUNE_EXISTENCE_THRESHOLD) {
      merged = merged.filter(([key, k]) => touched.has(key) || !k.files.length || fs.existsSync(k.files[0]));
    }
    const pinned = merged.filter(([key]) => touched.has(key));
    const others = merged.filter(([key]) => !touched.has(key)).sort(([, a], [, b]) => (b.at ?? 0) - (a.at ?? 0));
    const retained = [...pinned, ...others.slice(0, Math.max(0, MAX_TOOLCHAIN_ENTRIES - pinned.length))];
    writeWhole(LASTING, JSON.stringify(Object.fromEntries(retained)));
    pruneStaleLastingTemps(now);
    needsCompact = false;
    return true;
  } catch {
    return false;
  } finally {
    release?.();
  }
};
const hookExit = () => { if (!exitHooked) { exitHooked = true; process.once("exit", keepSaid); } };

export function isRestoredCiCache(): boolean {
  return process.env.CI === "true" || process.env.GITHUB_ACTIONS === "true";
}

export function stampsMatchRestored(recorded: string, current: string): boolean {
  if (recorded === current) return true;
  if (!isRestoredCiCache()) return false;
  const recLines = recorded.split(/[\n ]/);
  const curLines = current.split(/[\n ]/);
  if (recLines.length !== curLines.length) return false;
  for (let i = 0; i < recLines.length; i++) {
    if (recLines[i] === curLines[i]) continue;
    const r = recLines[i].split(":");
    const c = curLines[i].split(":");
    if (r.length !== 6 || c.length !== 6) return false;
    if (r[0] === c[0] && r[1] === c[1]) return false;
    if (r[2] !== c[2] || r[5] !== c[5]) return false;
    if (r[3] !== c[3]) {
      try {
        const rm = BigInt(r[3]);
        const cm = BigInt(c[3]);
        const secMatch = (cm % 1_000_000_000n === 0n && cm === (rm / 1_000_000_000n) * 1_000_000_000n)
          || (rm % 1_000_000_000n === 0n && rm === (cm / 1_000_000_000n) * 1_000_000_000n);
        if (!secMatch) return false;
      } catch {
        return false;
      }
    }
  }
  return true;
}

export function lasting(key: string, files: string[], now = stamp(files)) {
  if (!said) {
    said = readSaid(true);
    if (needsCompact) hookExit();
  }
  const known = said[key];
  const exact = known?.stamp === now;
  const restored = !exact && known?.digest != null && files.length === 1 && files[0] === known.files[0]
    && stampsMatchRestored(known.stamp, now) && hashFileBytes(files[0]) === known.digest && fileStamp(files[0]) === now;
  const hit = exact || restored;
  if (hit) {
    const ts = Date.now();
    if (restored) {
      known.stamp = now;
      learned[key] = known;
      hookExit();
    } else if ((known.at ?? 0) < ts - TOUCH_FLUSH_AGE_MS) {
      needsCompact = true;
      hookExit();
    }
    known.at = ts;
    touched.add(key);
  }
  return {
    value: hit ? known.value : undefined,
    keep: (value: string, digest: string | null = null) => {
      hookExit();
      touched.add(key);
      said![key] = learned[key] = { files, stamp: now, digest, value, at: Date.now() };
      return value;
    },
  };
}

function lastingFile(prefix: string, read: (bytes: Buffer) => string | undefined) {
  const known = new Map<string, { at: string; value: string | undefined }>();
  return (file: string, knownStamp?: string): string | undefined => {
    const at = knownStamp ?? stamp([file]);
    const old = known.get(file);
    if (old?.at === at) return old.value;
    const { value, keep } = lasting(`${prefix} ${file}`, [file], at);
    const resolved = value ?? read(fs.readFileSync(file));
    if (value === undefined && resolved !== undefined) keep(resolved);
    known.set(file, { at, value: resolved });
    return resolved;
  };
}

const digestFile = lastingFile("sha256", (bytes) => createHash("sha256").update(bytes).digest("hex"));

/** The executable's bytes, independent of the directory its installation lives in. */
export const executableDigest = (file: string, knownStamp?: string): string => digestFile(file, knownStamp)!;

export function packageLocation(name: string, from: string, exists: (file: string) => boolean = fs.existsSync): string | undefined {
  for (let dir = from; ; dir = path.dirname(dir)) {
    const candidate = path.join(dir, "node_modules", name);
    if (path.basename(dir) !== "node_modules" && exists(path.join(candidate, "package.json"))) {
      exists(candidate);
      return fs.realpathSync(candidate);
    }
    if (dir === path.dirname(dir)) return undefined;
  }
}

export function packageRoots(exe: string, name: string, exists: (file: string) => boolean = fs.existsSync) {
  const loaded = packageLocation(name, import.meta.dirname, exists);
  return [packageLocation(name, path.resolve(exe, "../../.."), exists) ?? loaded, loaded] as const;
}

export function fileStamp(file: string, follow = true): string {
  try {
    const stat = (follow ? fs.statSync : fs.lstatSync)(file, { bigint: true, throwIfNoEntry: false });
    return stat ? formatStamp(stat) : "";
  } catch {
    return "";
  }
}

export const hashFileBytes = (file: string) => createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const SKIPPED_DOC_NAME = /^(?:README|CHANGELOG|HISTORY|CONTRIBUTING|AUTHORS|NOTICE|LICENSE|LICENCE|COPYING)(?:\.(?:txt|md|markdown|rst|adoc|html?))?$/i;
export const isSkippedToolFile = (pkgName: string, entryName: string) =>
  /\.map$/i.test(entryName)
  || /\.md$/i.test(entryName)
  || SKIPPED_DOC_NAME.test(entryName)
  || (pkgName !== "typescript" && /\.d\.[cm]?ts$/i.test(entryName));

const MAX_PKG_DIGEST_ENTRIES = 512;
type PkgDigestEntry = { sig: string; digest: string; at: number };
let pkgDigestsCache: Record<string, PkgDigestEntry> | undefined;
let pkgDigestsDirty = false;
let pkgDigestsHooked = false;
const pkgDigestsFile = () => path.join(path.dirname(LASTING), "programs", ".pkg-digests.json");

function loadPkgDigests(): Record<string, PkgDigestEntry> {
  if (pkgDigestsCache) return pkgDigestsCache;
  try {
    const raw: unknown = JSON.parse(fs.readFileSync(pkgDigestsFile(), "utf8"));
    if (raw && typeof raw === "object") {
      const valid: Record<string, PkgDigestEntry> = {};
      for (const [k, v] of Object.entries(raw)) {
        if (v && typeof v === "object" && "sig" in v && "digest" in v && typeof v.sig === "string" && typeof v.digest === "string") {
          valid[k] = { sig: v.sig, digest: v.digest, at: "at" in v && typeof v.at === "number" ? v.at : 0 };
        }
      }
      pkgDigestsCache = valid;
      return valid;
    }
  } catch { /* fresh digest table */ }
  pkgDigestsCache = {};
  return pkgDigestsCache;
}

function flushPkgDigests() {
  if (!pkgDigestsDirty || !pkgDigestsCache) return;
  const file = pkgDigestsFile();
  let release: (() => void) | number | undefined;
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    release = tryLock(`${file}.lock`);
    if (typeof release === "number") return;
    let disk: Record<string, PkgDigestEntry> = {};
    try {
      const parsed: unknown = JSON.parse(fs.readFileSync(file, "utf8"));
      if (parsed && typeof parsed === "object") disk = parsed as Record<string, PkgDigestEntry>;
    } catch { /* fresh */ }
    const merged = Object.entries({ ...disk, ...pkgDigestsCache })
      .sort(([, a], [, b]) => (b.at ?? 0) - (a.at ?? 0))
      .slice(0, MAX_PKG_DIGEST_ENTRIES);
    writeWhole(file, JSON.stringify(Object.fromEntries(merged)));
    pkgDigestsDirty = false;
  } catch { /* optional cache */ } finally {
    if (typeof release === "function") release();
  }
}

function cachedPkgDigest(dir: string, sig: string, compute: () => string): string {
  const table = loadPkgDigests();
  const known = table[dir];
  if (known && known.sig === sig) {
    known.at = Date.now();
    return known.digest;
  }
  const digest = compute();
  table[dir] = { sig, digest, at: Date.now() };
  pkgDigestsDirty = true;
  if (!pkgDigestsHooked) {
    pkgDigestsHooked = true;
    process.once("exit", flushPkgDigests);
  }
  return digest;
}

const packageName = (name: string) => /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/i.test(name);
const QUINT_PACKAGE = "@informalsystems/quint";
const graphDigest = (...parts: string[]) => createHash("sha256").update(JSON.stringify(parts)).digest("hex");

export function packageFileEntry(name: string, target: string | undefined, stamp: string | undefined, digest: string) {
  if (!stamp) throw new InstallationChanged();
  const ownerMode = stamp.split(":")[5];
  return JSON.stringify([name, target, [ownerMode, digest]]);
}

function packageContents(
  root: string,
  pkgName: string,
  observed: (file: string) => boolean,
  observations: Map<string, string>,
  links: Map<string, string>,
  isolated = false,
  quint = false,
): string {
  const files: { name: string; file?: string; target?: string }[] = [];
  const signature = createHash("sha256");
  const record = (file: string) => {
    const exists = observed(file);
    signature.update(JSON.stringify([file, observations.get(file), links.get(file)]));
    return exists;
  };
  const walk = (dir: string, ancestors: Set<string>) => {
    record(dir);
    if (isolated && dir !== root && observed(path.join(dir, "node_modules"))) throw new Error("an isolated package has nested ambient modules");
    const real = fs.realpathSync(dir);
    if (ancestors.has(real)) return;
    const parents = new Set(ancestors).add(real);
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (quint && dir !== root && entry.name === "node_modules") throw new Error("Quint has a nested dependency shadow");
      if (entry.name === "node_modules" || entry.name === ".git") continue;
      const isSym = entry.isSymbolicLink();
      const isDir = entry.isDirectory();
      if (!isDir && !isSym && isSkippedToolFile(pkgName, entry.name)) continue;
      const file = path.join(dir, entry.name);
      const rel = path.relative(root, file).split(path.sep).join("/");
      if (isSym) links.set(file, fileStamp(file, false));
      const target = isSym ? fs.readlinkSync(file) : undefined;
      if (!record(file)) files.push({ name: rel, target });
      else if (isDir || (isSym && fs.statSync(file).isDirectory())) {
        files.push({ name: rel + "/", target });
        walk(file, parents);
      } else {
        if (isSym && isSkippedToolFile(pkgName, entry.name)) continue;
        files.push({ name: rel, file, target });
      }
    }
  };
  walk(root, new Set());
  const digest = () => graphDigest(...files.map(({ name: rel, file, target }) =>
    file ? packageFileEntry(rel, target, observations.get(file), hashFileBytes(file)) : JSON.stringify([rel, target, undefined])).sort());
  if (isolated) return digest();
  return cachedPkgDigest(root, signature.digest("hex"), digest);
}

export function packageInventory(exe: string | undefined, name: string, skipPackages?: readonly string[]) {
  const skipSet = skipPackages?.length ? new Set(skipPackages) : undefined;
  const observations = new Map<string, string>();
  const links = new Map<string, string>();
  const observed = (file: string) => {
    if (!observations.has(file)) observations.set(file, fileStamp(file));
    return observations.get(file) !== "";
  };
  const contents = (root: string, pkgName: string, isolated = false) => packageContents(root, pkgName, observed, observations, links, isolated, name === QUINT_PACKAGE);
  const observeLocation = (file: string) => {
    const present = observed(file);
    if (present && path.basename(file) !== "package.json" && fs.lstatSync(file).isSymbolicLink()) links.set(file, fileStamp(file, false));
    return present;
  };
  const seen = new Map<string, number>();
  const graph: { dir: string; name: string; version: string; dependencies: [string, number | null][] }[] = [];
  let complete = true;
  const resolvePackage = (file: string) => {
    const known = observeLocation(file);
    if (name === QUINT_PACKAGE && path.basename(file) === "package.json") {
      const candidate = path.dirname(file);
      if ((!known && observeLocation(candidate)) || [".js", ".json", ".node"].some((ext) => observeLocation(candidate + ext))) complete = false;
    }
    return known;
  };
  const visit = (dir: string): number => {
    const previous = seen.get(dir);
    if (previous !== undefined) return previous;
    const file = path.join(dir, "package.json");
    observed(file);
    const pkg = JSON.parse(fs.readFileSync(file, "utf8"));
    if (typeof pkg.name !== "string" || !packageName(pkg.name) || typeof pkg.version !== "string") throw new Error(`no ${pkg.name ?? name} with a version is installed at ${dir}`);
    const index = graph.length;
    seen.set(dir, index);
    const dependencies: [string, number | null][] = [];
    graph.push({ name: pkg.name, version: `${pkg.name}@${pkg.version}`, dir, dependencies });
    const required = pkg.dependencies ?? {};
    for (const dependency of Object.keys({ ...required, ...pkg.optionalDependencies, ...pkg.peerDependencies }).sort()) {
      if (!packageName(dependency)) throw new Error(`invalid package dependency ${dependency}`);
      if (skipSet?.has(dependency)) continue;
      const at = packageLocation(dependency, dir, resolvePackage);
      if (!at && dependency in required) complete = false;
      dependencies.push([dependency, at ? visit(at) : null]);
    }
    return index;
  };
  if (exe) {
    observed(exe);
    if (fs.lstatSync(exe).isSymbolicLink()) links.set(exe, fileStamp(exe, false));
    observed(path.dirname(exe));
  }
  const [main, loaded] = exe ? packageRoots(exe, name, resolvePackage) : [packageLocation(name, import.meta.dirname, resolvePackage)];
  if (!main) throw new Error(`no ${name} with a version is installed beside ${exe} or these tools; run pnpm install`);
  const roots = [visit(main), loaded && visit(loaded)];
  return { graph, roots, main, contents, observeLocation, observed, observations, links, complete };
}

function readEvaluatorPackages() {
  const { graph, observations, links, contents, complete } = packageInventory(undefined, QUINT_PACKAGE);
  if (!complete) return undefined;
  const id = graphDigest(...graph.map(({ name, dir, version, dependencies }) => JSON.stringify([version, dependencies, contents(dir, name)])));
  return { id, observations, links };
}

let lastPackages: Evaluator | undefined;
function evaluatorPackages(): Evaluator | undefined {
  if (process.env.NODE_OPTIONS || process.env.NODE_PRESERVE_SYMLINKS || process.env.NODE_PRESERVE_SYMLINKS_MAIN) return undefined;
  if (lastPackages?.unchanged()) return lastPackages;
  try {
    const snapshot = readEvaluatorPackages();
    if (!snapshot) return undefined;
    const { id, observations, links } = snapshot;
    const unchanged = (retries = 2): boolean => {
      for (const [file, before] of links) if (fileStamp(file, false) !== before) return false;
      let relinked: Map<string, string> | undefined;
      for (const [file, before] of observations) {
        const current = fileStamp(file);
        if (current === before) continue;
        const parts = before.split(":");
        const after = current.split(":");
        if (parts.length !== 6 || after.length !== 6 || !parts.every((part, index) => index === 4 || part === after[index])) return false;
        const stat = fs.statSync(file, { throwIfNoEntry: false });
        if (!stat?.isFile()) return false;
        (relinked ??= new Map()).set(file, current);
      }
      if (!relinked) return true;
      const verified = readEvaluatorPackages();
      if (verified?.id !== id) return false;
      for (const [file, current] of relinked) {
        if (verified.observations.get(file) !== current || fileStamp(file) !== current) return retries > 0 && unchanged(retries - 1);
      }
      for (const [file, current] of relinked) observations.set(file, current);
      return true;
    };
    if (!unchanged()) throw new InstallationChanged();
    lastPackages = { id, unchanged };
    return lastPackages;
  } catch (error) {
    if (error instanceof InstallationChanged) throw error;
    return undefined;
  }
}

export function quintRuntimeFiles(_root: string): string[] | undefined {
  const files = new Set<string>();
  const modules = ["evaluator", "runtimeValue", "builder", "builtins", "nondet", "VarStorage", "Context"];
  const location = packageLocation(QUINT_PACKAGE, import.meta.dirname);
  if (!location) return undefined;
  files.add(path.join(location, "package.json"));
  for (const name of ["runtime/trace", "itf", "rng", "version", ...modules.map((m) => "runtime/impl/" + m)]) {
    files.add(path.join(location, "dist/src", name + ".js"));
  }
  const script = path.join(import.meta.dirname, "simulator" + path.extname(import.meta.filename));
  files.add(script);
  return [...files];
}

interface ObservedModule {
  file: string;
  dev: bigint;
  ino: bigint;
  size: bigint;
  mtimeNs: bigint;
  ctimeNs: bigint;
  mode: bigint;
  digest: string;
}

function readEvaluator(root: string, observed?: string[], modules?: ObservedModule[]): string | undefined {
  try {
    const files = quintRuntimeFiles(root);
    if (!files) return undefined;
    const digests: string[] = [];
    for (const file of files) {
      const stat = fs.statSync(file, { bigint: true });
      if (!stat.isFile()) return undefined;
      const digest = executableDigest(file, formatStamp(stat));
      observed?.push(file, fs.realpathSync(file));
      modules?.push({ file, dev: stat.dev, ino: stat.ino, size: stat.size, mtimeNs: stat.mtimeNs,
        ctimeNs: stat.ctimeNs, mode: stat.mode & 0o700n, digest });
      digests.push(path.basename(file), digest);
    }
    return createHash("sha256").update(JSON.stringify(["quint-ts", process.version, ...digests])).digest("hex");
  } catch { return undefined; }
}

export interface CheckMemo {
  evaluators: Map<string, Evaluator>;
  packageManagers: Map<string, { name: string; lock?: string }>;
  gitIgnored: Map<string, Set<string>>;
  gitRepoIgnored: Map<string, Map<string, string[]>>;
  testInputs: Map<string, string | undefined>;
  pageInputs: Map<string, { fingerprint: string; runsTools: boolean } | undefined>;
  dafnyPath?: { key: string; value: string | undefined };
}

const checkMemoStore = new AsyncLocalStorage<CheckMemo>();

export function withCheckMemo<T>(run: () => T): T {
  const memo: CheckMemo = {
    evaluators: new Map(),
    packageManagers: new Map(),
    gitIgnored: new Map(),
    gitRepoIgnored: new Map(),
    testInputs: new Map(),
    pageInputs: new Map(),
  };
  return checkMemoStore.run(memo, run);
}

export const currentCheckMemo = (): CheckMemo | undefined => checkMemoStore.getStore();

export function invalidateCheckInputs(root?: string) {
  const memo = checkMemoStore.getStore();
  if (!memo) return;
  if (root === undefined) {
    memo.gitIgnored.clear();
    memo.gitRepoIgnored.clear();
    memo.testInputs.clear();
    memo.pageInputs.clear();
    memo.packageManagers.clear();
    return;
  }
  const resolved = path.resolve(root);
  const real = (() => { try { return fs.realpathSync(resolved); } catch { return resolved; } })();
  const isRelatedPath = (key: string) => key === resolved || key === real
    || key.startsWith(`${resolved}\0`) || key.startsWith(`${real}\0`)
    || key.startsWith(`${resolved}${path.sep}`) || key.startsWith(`${real}${path.sep}`)
    || resolved.startsWith(`${key}${path.sep}`) || real.startsWith(`${key}${path.sep}`);
  for (const key of memo.gitIgnored.keys()) if (isRelatedPath(key)) memo.gitIgnored.delete(key);
  for (const key of memo.gitRepoIgnored.keys()) if (isRelatedPath(key)) memo.gitRepoIgnored.delete(key);
  memo.testInputs.clear();
  memo.pageInputs.clear();
  for (const key of memo.packageManagers.keys()) if (isRelatedPath(key)) memo.packageManagers.delete(key);
}

export function checkEvaluator(root: string): Evaluator | undefined {
  const memo = checkMemoStore.getStore();
  const known = memo?.evaluators.get(root);
  if (known) return known;
  const evaluator = installedEvaluator(root);
  if (evaluator) memo?.evaluators.set(root, evaluator);
  return evaluator;
}

export const evaluatorIdentity = (root: string) => checkEvaluator(root)?.id;
export const quintRuntimePresent = (root: string) => Boolean(readEvaluator(root));

export interface Evaluator { id: string; unchanged: () => boolean }

export function installedEvaluator(root: string): Evaluator | undefined {
  const observed: string[] = [];
  const modules: ObservedModule[] = [];
  const runtime = readEvaluator(root, observed, modules);
  if (!runtime) return undefined;
  const program = evaluatorPackages();
  if (!program?.id) return undefined;
  const id = createHash("sha256").update(JSON.stringify([runtime, program.id])).digest("hex");
  return { id, unchanged: () => {
    if (!program.unchanged()) return false;
    const current: string[] = [];
    if (readEvaluator(root, current) !== runtime || current.length !== observed.length || !current.every((value, i) => value === observed[i])) return false;
    for (const m of modules) {
      let stat: fs.BigIntStats;
      try { stat = fs.statSync(m.file, { bigint: true }); } catch { return false; }
      if (!stat.isFile() || stat.dev !== m.dev || stat.ino !== m.ino || stat.size !== m.size || stat.mtimeNs !== m.mtimeNs || (stat.mode & 0o700n) !== m.mode) return false;
      if (stat.ctimeNs === m.ctimeNs) continue;
      try {
        if (createHash("sha256").update(fs.readFileSync(m.file)).digest("hex") !== m.digest) return false;
        const after = fs.statSync(m.file, { bigint: true });
        if (!after.isFile() || after.dev !== m.dev || after.ino !== m.ino || after.size !== m.size || after.mtimeNs !== m.mtimeNs || (after.mode & 0o700n) !== m.mode) return false;
        if (after.ctimeNs !== stat.ctimeNs) return false;
        m.ctimeNs = after.ctimeNs;
      } catch { return false; }
    }
    return true;
  } };
}
