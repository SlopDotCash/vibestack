import { scriptTests, type ScriptRegistration } from "./testing/typescript-evidence.ts";
import { scanPythonLines } from "./testing/python-evidence.ts";
import { rustLex } from "./testing/rust-lex.ts";
export { rustCodeLines } from "./testing/rust-lex.ts";
import { AsyncLocalStorage } from "node:async_hooks";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import type * as TS from "typescript";
import { cargoWorkspaceMemberDirs, CITED_SPEC_PATH, expandWorkspacePattern, codeDirs, isRecord, loadConfig, OWNER_MANIFEST_FILES, parsePnpmWorkspacePackages, workspaceGlobs, workspaceMemberDirs, type WorkspaceGlobs } from "./config.ts";
import { escapeRegex, formatStamp, localBin, writeWhole } from "./run.ts";
import { currentCheckMemo, evaluatorIdentity, invalidateCheckInputs, lasting, packageLocation } from "./installed.ts";
import { heading, type Spec } from "./parse.ts";
import type { Result } from "./pipeline.ts";
import { REGISTRY, shellQuote } from "./skill-links.ts";
import { hasPythonDirective, pythonContract, type PythonContract } from "./python-contracts.ts";
import { profile, type TestProfile } from "./testing/profile.ts";

export { codeDirs, owner, ownerFrom, specOwnerPaths } from "./config.ts";
export { invalidateCheckInputs, parsePnpmWorkspacePackages, shellQuote, workspaceGlobs, workspaceMemberDirs, writeWhole, type WorkspaceGlobs };

/** Quote an executable path for a shell command on the current platform; undefined on Windows when it holds shell metacharacters. */
export function quoteCommandBin(binPath: string): string | undefined {
  if (process.platform === "win32") {
    if (/["%&^]/.test(binPath)) return undefined;
    return /\s/.test(binPath) ? `"${binPath}"` : binPath;
  }
  return shellQuote(binPath);
}

let tsModule: typeof TS | undefined;
/** Load TypeScript lazily so commands that never touch it skip its startup cost. */
export function tsApi(): typeof TS {
  if (tsModule) return tsModule;
  if (typeof require === "function") {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- esbuild needs a literal require to bundle TypeScript lazily for standalone Studio.
      return tsModule = require("typescript") as typeof TS;
    } catch (error) {
      if (!isRecord(error) || error.code !== "MODULE_NOT_FOUND") throw error;
    }
  }
  const fromHere = createRequire(import.meta.url);
  return tsModule = fromHere("typescript") as typeof TS;
}

const SOURCE_FILE_CACHE_LIMIT = 64;
const sourceFileCache = new Map<string, TS.SourceFile>();

export function parsedSourceFile(file: string, code: string): TS.SourceFile {
  const key = sha(file, code);
  const cached = sourceFileCache.get(key);
  if (cached) return cached;
  const ts = tsApi();
  const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true);
  if (sourceFileCache.size >= SOURCE_FILE_CACHE_LIMIT) {
    const oldest = sourceFileCache.keys().next().value;
    if (oldest !== undefined) sourceFileCache.delete(oldest);
  }
  sourceFileCache.set(key, sf);
  return sf;
}

export const digest = (text: string) => createHash("sha256").update(text).digest("hex");
/** A hash of several texts, in which no two lists of texts give the same input. */
export const sha = (...parts: string[]) => digest(JSON.stringify(parts));
export const short = (text: string) => digest(text).slice(0, 12);
export const indent = (s: string, by = 6) => s.split("\n").map((l) => " ".repeat(by) + l).join("\n");
/** What each promise gives, once every one has finished: a failure is thrown only then, so that nothing is left running. */
export function allDone<const T extends readonly unknown[]>(promises: T): Promise<{ -readonly [I in keyof T]: Awaited<T[I]> }>;
export async function allDone(promises: readonly unknown[]): Promise<unknown[]> {
  const settled = await Promise.allSettled(promises);
  return settled.map((r) => {
    if (r.status === "rejected") throw r.reason;
    return r.value;
  });
}

/** What `work` gives for each item, with at most `concurrency` of them running at once: a failure is thrown only once every lane has stopped. */
export async function pool<T, R>(items: readonly T[], work: (item: T) => Promise<R>, concurrency = os.availableParallelism() * 2): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const lane = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await work(items[i]);
    }
  };
  await allDone(Array.from({ length: Math.min(items.length, Math.max(1, concurrency)) }, lane));
  return results;
}

/** Regular files (including symlinks targeting regular files) below a project directory. */
export function filesUnder(root: string, dir: string): string[] {
  const base = path.join(root, dir);
  if (!fs.existsSync(base)) return [];
  const out: string[] = [];
  const stack = [base];
  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const e of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, e.name);
      if (e.isDirectory()) {
        stack.push(full);
      } else if (e.isFile() || (e.isSymbolicLink() && fs.statSync(full, { throwIfNoEntry: false })?.isFile() === true)) {
        out.push(path.relative(root, full).split(path.sep).join("/"));
      }
    }
  }
  return out.sort();
}

const sidecarSource = /^(.*?)(?:\.vibex?\.[^./]+\.d\.ts|\.d\.vibex?\.tsx?|\.d\.ts)$/;

const FILE_DIGEST_CACHE_LIMIT = 16_384;
const NAMES_CACHE_LIMIT = 2_048;
const CITATIONS_CACHE_LIMIT = 4_096;
const FORMAL_TOOL_REF = /(?:vibestack\/(?:src|dist|bin|formal)|@informalsystems\/quint|\blemmascript\b|\bspec\.(?:ts|js)\b)/;
const contractMarker = (file: string, bytes: Buffer) => file.endsWith(".py") ? hasPythonDirective(bytes) : bytes.includes("//@");
/** What a file is known to be while its stamp holds: its digest and lightweight boolean flags. */
interface Stamped { stamp: string | undefined; sha: string; genImport?: boolean; externalGen: readonly string[]; hasContract?: boolean; mayRunTools?: boolean; shelled?: string[]; scriptInputs?: unknown; rustInputs?: unknown; cargoInputs?: unknown }
const fileDigestCache = new Map<string, Stamped>();
const namesCache = new Map<string, { stamp: string; names: Names }>();
const citationsCache = new Map<string, { stamp: string; items: Citation[] }>();

function extractNamesFromText(text: string): Names {
  const stems = new Set<string>();
  const prefixes = new Set<string>();
  for (const [word] of text.matchAll(WORD)) {
    const wild = word.indexOf("*");
    if (wild < 0) stems.add(stem(word));
    else if (wild > 0) prefixes.add(word.slice(0, wild));
  }
  return { stems: [...stems], prefixes: [...prefixes] };
}

function putBounded<V>(map: Map<string, V>, limit: number, key: string, value: V): void {
  if (map.has(key)) map.delete(key);
  else if (map.size >= limit) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
  map.set(key, value);
}

/** Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it. */
function putDigestCache(file: string, entry: Stamped): void {
  if (entry.stamp === undefined) fileDigestCache.delete(file);
  else putBounded(fileDigestCache, FILE_DIGEST_CACHE_LIMIT, file, entry);
}

/**
 * How long after a file's last modification or change its stamp is trusted to name its bytes. A write in the same
 * timestamp tick as the one before it, of the same size, keeps the stamp: FAT keeps modification times to 2 s, HFS+ and
 * ext3 to 1 s, and Linux stamps ext4 and XFS from a clock that lags by up to a scheduler tick, so 3 s covers them all.
 */
const SETTLE_NS = 3_000_000_000n;

/**
 * A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing
 * while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to
 * name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.
 */
function heldStamp(stat: fs.BigIntStats): string | undefined {
  const changed = stat.mtimeNs > stat.ctimeNs ? stat.mtimeNs : stat.ctimeNs;
  return changed < BigInt(Date.now()) * 1_000_000n - SETTLE_NS ? formatStamp(stat) : undefined;
}

const noImports: readonly string[] = [];
function generatedImports(file: string, bytes: Buffer, text?: string): readonly string[] {
  if (!/\.(?:[cm]?[jt]sx?|vibex?)$/.test(file) || !bytes.includes("../") || !bytes.includes("gen/")) return noImports;
  return Array.from((text ?? bytes.toString("utf8")).matchAll(/["'`](\.\.\/(?:[^"'`\r\n]+\/)?gen)\//g), (match) => match[1]);
}

function statEntry(file: string, checkGen?: (text: string) => boolean, wantNames = false): Stamped | undefined {
  const stat = fs.statSync(file, { bigint: true, throwIfNoEntry: false });
  if (!stat) return undefined;
  const at = heldStamp(stat);
  const cached = fileDigestCache.get(file);
  if (cached && cached.stamp === at) {
    putDigestCache(file, cached);
    return cached;
  }
  const bytes = fs.readFileSync(file);
  const text = checkGen || wantNames ? bytes.toString("utf8") : undefined;
  const entry: Stamped = {
    stamp: at,
    sha: createHash("sha256").update(bytes).digest("hex"),
    hasContract: contractMarker(file, bytes),
    externalGen: generatedImports(file, bytes, text),
    ...(checkGen ? { genImport: checkGen(text!) } : {}),
    ...(text !== undefined ? { mayRunTools: FORMAL_TOOL_REF.test(text) } : {}),
  };
  if (wantNames && text !== undefined && at !== undefined) putBounded(namesCache, NAMES_CACHE_LIMIT, file, { stamp: at, names: extractNamesFromText(text) });
  putDigestCache(file, entry);
  return entry;
}

/** A file's text and the SHA-256 hex digest of the same bytes, the digest remembered while its `heldStamp` holds. */
export function readFileWithDigest(file: string): { sha: string; text: string } {
  const at = heldStamp(fs.statSync(file, { bigint: true }));
  const cached = fileDigestCache.get(file);
  const bytes = fs.readFileSync(file);
  const text = bytes.toString("utf8");
  if (cached && cached.stamp === at && heldStamp(fs.statSync(file, { bigint: true })) === at) {
    if (cached.mayRunTools === undefined) cached.mayRunTools = FORMAL_TOOL_REF.test(text);
    if (cached.hasContract === undefined) cached.hasContract = contractMarker(file, bytes);
    putDigestCache(file, cached);
    return { sha: cached.sha, text };
  }
  const sha = createHash("sha256").update(bytes).digest("hex");
  putDigestCache(file, { stamp: at, sha, externalGen: generatedImports(file, bytes, text), hasContract: contractMarker(file, bytes), mayRunTools: FORMAL_TOOL_REF.test(text) });
  return { sha, text };
}

/** The file's `heldStamp`, or nothing while it is missing or still settling. */
export function fileStampText(file: string): string | undefined {
  const stat = fs.statSync(file, { bigint: true, throwIfNoEntry: false });
  return stat ? heldStamp(stat) : undefined;
}

export function fileMayRunFormalTools(file: string): boolean {
  const stat = fs.statSync(file, { bigint: true, throwIfNoEntry: false });
  if (!stat) return false;
  const at = heldStamp(stat);
  const cached = fileDigestCache.get(file);
  if (cached && cached.stamp === at && cached.mayRunTools !== undefined) {
    putDigestCache(file, cached);
    return cached.mayRunTools;
  }
  const bytes = fs.readFileSync(file);
  const text = bytes.toString("utf8");
  const mayRun = FORMAL_TOOL_REF.test(text);
  if (cached && cached.stamp === at) {
    cached.mayRunTools = mayRun;
    putDigestCache(file, cached);
  } else {
    putDigestCache(file, {
      stamp: at,
      sha: createHash("sha256").update(bytes).digest("hex"),
      hasContract: contractMarker(file, bytes),
      mayRunTools: mayRun,
      externalGen: generatedImports(file, bytes, text),
    });
  }
  return mayRun;
}

const PLAIN_TEST_SCRIPT_FORBIDDEN = /\b(?:spec(?:\.ts|\.js)?|vibestack|quint|dafny|lsc|lemmascript|node|sh|bash|zsh|tsx|ts-node)\b/;
const FORMAL_DEP_NAMES = ["vibestack", "@informalsystems/quint", "lemmascript"] as const;

export function packageRunsFormalTools(root: string, stage: "tests" | "traces", owners?: ReturnType<typeof workspacePackages>): boolean {
  const pkg = manifest(root);
  const scripts = pkg.scripts ?? {};
  if (stage === "tests") {
    const testScript = typeof scripts.test === "string" ? scripts.test : "";
    if (testScript && (!/\bvitest\b/.test(testScript) || PLAIN_TEST_SCRIPT_FORBIDDEN.test(testScript))) return true;
  } else if (Object.keys(scripts).some((name) => name.startsWith("driver:"))) {
    return true;
  }
  for (const { directory } of owners ?? workspacePackages(root)) {
    const depPkg = directory === root ? pkg : manifest(directory);
    if (depPkg.dependencies && FORMAL_DEP_NAMES.some((dep) => dep in depPkg.dependencies)) return true;
    for (const file of packageFiles(directory, isCodeFile)) {
      if (fileMayRunFormalTools(path.join(directory, file))) return true;
    }
  }
  return false;
}

export function cachedFileData<T>(file: string, key: "shelled" | "scriptInputs" | "rustInputs" | "cargoInputs", compute: (bytes: Buffer) => T): T {
  const stat = fs.statSync(file, { bigint: true, throwIfNoEntry: false });
  if (!stat) throw new Error(`ENOENT: no such file or directory, open '${file}'`);
  const at = heldStamp(stat);
  const cached = fileDigestCache.get(file);
  if (cached && cached.stamp === at && cached[key] !== undefined) {
    putDigestCache(file, cached);
    return cached[key] as unknown as T;
  }
  const bytes = fs.readFileSync(file);
  const computed = compute(bytes);
  if (cached && cached.stamp === at) {
    Object.assign(cached, { [key]: computed });
    return computed;
  }
  const entry: Stamped = {
    stamp: at,
    sha: createHash("sha256").update(bytes).digest("hex"),
    externalGen: generatedImports(file, bytes),
    [key]: computed,
  };
  putDigestCache(file, entry);
  return computed;
}

/** SHA-256 hex digest of a file, remembered while its `heldStamp` holds. */
export function fileDigest(file: string): string {
  const entry = statEntry(file);
  if (!entry) throw new Error(`ENOENT: no such file or directory, open '${file}'`);
  return entry.sha;
}

/** SHA-256 hex digest of a file if it exists, or "" if absent. */
export function fileDigestIfExists(file: string): string {
  return statEntry(file)?.sha ?? "";
}

export function pruneSidecars(dir: string) {
  const configFile = path.join(dir, "tsconfig.json");
  let config: Record<string, any> | undefined;
  let parsedJson = false;
  try {
    config = JSON.parse(fs.readFileSync(configFile, "utf8")) as Record<string, any>;
    parsedJson = true;
  } catch {
    config = tsApi().readConfigFile(configFile, tsApi().sys.readFile).config;
  }
  const sidecarDir = config?.vibe?.sidecarDir;
  if (typeof sidecarDir !== "string") return;
  const sidecars = path.resolve(dir, sidecarDir);
  if (!fs.existsSync(sidecars)) return;
  const existing = filesUnder(sidecars, "");
  if (!existing.length) return;
  const rawRootDirs: unknown = config?.compilerOptions?.rootDirs;
  let rootDirs: string[];
  if (Array.isArray(rawRootDirs) && rawRootDirs.every((entry): entry is string => typeof entry === "string" && !entry.includes("${configDir}"))) {
    rootDirs = rawRootDirs.map((entry) => path.resolve(dir, entry));
  } else if (parsedJson && !config?.extends) {
    return;
  } else {
    const ts = tsApi();
    const host: TS.ParseConfigHost = { ...ts.sys, readDirectory: () => [] };
    rootDirs = ts.parseJsonConfigFileContent(config, host, dir).options.rootDirs ?? [];
  }
  const bases: string[] = [];
  for (const mirror of rootDirs) {
    const within = path.relative(sidecars, mirror);
    if (within.startsWith("..") || path.isAbsolute(within)) continue;
    bases.push(path.resolve(dir, ...within.split(path.sep).filter(Boolean).map(() => "..")));
  }
  if (!bases.length) return;
  for (const file of existing) {
    const stem = sidecarSource.exec(file)?.[1];
    if (stem && !bases.some((base) => [".vibe", ".vibex"].some((ext) => fs.existsSync(path.join(base, stem + ext))))) {
      fs.rmSync(path.join(sidecars, file), { force: true });
    }
  }
}

export interface WatchedPath {
  path: string;
  shallow: boolean;
}

export interface ConfiguredSnapshot {
  files: string[];
  safeSkip: boolean;
  watched: WatchedPath[];
}

export function watchStamp(target: string, shallow = false): string {
  const stat = fs.lstatSync(target, { bigint: true, throwIfNoEntry: false });
  if (!stat) return "";
  if (!stat.isDirectory()) return `${stat.isSymbolicLink() ? "l" : "f"}:${formatStamp(stat)}`;
  const entries: string[] = [];
  for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    if (entry.isDirectory()) {
      if (!shallow) entries.push(`${entry.name}:d`);
    } else if (entry.isSymbolicLink()) {
      const linked = fs.statSync(path.join(target, entry.name), { throwIfNoEntry: false });
      entries.push(`${entry.name}:${linked?.isDirectory() ? "ld" : linked?.isFile() ? "lf" : "lo"}`);
    } else {
      entries.push(`${entry.name}:f`);
    }
  }
  entries.sort();
  return `d:${digest(entries.join("\0"))}`;
}

/** What a package's tsconfig.json names: itself, the configurations it extends and the files it includes, VibeLang's among them, plus the paths whose stat stamps guard skipping `tsconfig` parsing on warm checks. */
export function configuredSnapshot(dir: string): ConfiguredSnapshot {
  const ts = tsApi();
  const at = fs.realpathSync(path.resolve(dir));
  const config = path.join(at, "tsconfig.json");
  const source = ts.readJsonConfigFile(config, ts.sys.readFile);
  const readDirCalls: { rootDir: string; includes?: readonly string[] }[] = [];
  const absentProbes = new Set<string>();
  const host: TS.ParseConfigHost = {
    useCaseSensitiveFileNames: ts.sys.useCaseSensitiveFileNames,
    readFile: (file) => ts.sys.readFile(file),
    fileExists(file) {
      const exists = ts.sys.fileExists(file);
      if (!exists) absentProbes.add(path.resolve(file));
      return exists;
    },
    readDirectory(rootDir, extensions, excludes, includes, depth) {
      readDirCalls.push({ rootDir: path.resolve(rootDir), includes });
      return ts.sys.readDirectory(rootDir, extensions, excludes, includes, depth);
    },
  };
  const { fileNames } = ts.parseJsonSourceFileConfigFileContent(source, host, path.dirname(config), undefined, config, undefined,
    [".vibe", ".vibex"].map((extension) => ({ extension, isMixedContent: false, scriptKind: ts.ScriptKind.Deferred })));
  const files = [config, ...source.extendedSourceFiles ?? [], ...fileNames];
  const watched = new Map<string, boolean>();
  for (const probe of absentProbes) watched.set(probe, false);
  const watchPath = (target: string, shallow: boolean) => {
    const existing = watched.get(target);
    if (existing === undefined || (existing && !shallow)) watched.set(target, shallow);
  };
  const MAX_WATCHED = 256;
  const addTree = (target: string, recursive: boolean): boolean => {
    const stat = fs.lstatSync(target, { throwIfNoEntry: false });
    if (!stat) {
      watchPath(target, false);
      return watched.size <= MAX_WATCHED;
    }
    if (stat.isSymbolicLink() || fs.realpathSync(target) !== target) return false;
    if (stat.isFile()) {
      watchPath(target, false);
      return watched.size <= MAX_WATCHED;
    }
    if (!stat.isDirectory()) return false;
    if (!recursive) {
      watchPath(target, true);
      return watched.size <= MAX_WATCHED;
    }
    const queue = [target];
    watchPath(target, false);
    while (queue.length) {
      if (watched.size > MAX_WATCHED) return false;
      const cur = queue.pop()!;
      for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
        if (entry.name === "node_modules" || entry.name === ".git") continue;
        const full = path.join(cur, entry.name);
        if (entry.isSymbolicLink()) {
          const targetStat = fs.statSync(full, { throwIfNoEntry: false });
          if (!targetStat || targetStat.isDirectory()) return false;
        } else if (entry.isDirectory()) {
          if (watched.get(full) !== false) {
            watchPath(full, false);
            queue.push(full);
          }
        }
      }
    }
    return watched.size <= MAX_WATCHED;
  };
  let safeSkip = true;
  for (const call of readDirCalls) {
    if (!call.includes || !call.includes.length) {
      safeSkip = false;
      break;
    }
    let realRoot: string;
    try {
      realRoot = fs.realpathSync(call.rootDir);
    } catch {
      safeSkip = false;
      break;
    }
    for (const raw of call.includes) {
      if (path.isAbsolute(raw)) {
        safeSkip = false;
        break;
      }
      const segs = raw.replace(/\\/g, "/").split("/").filter((s) => s !== "" && s !== ".");
      if (!segs.length) {
        safeSkip = false;
        break;
      }
      const wildIdx = segs.findIndex((s) => s.includes("*") || s.includes("?"));
      const prefix = wildIdx === -1 ? segs : segs.slice(0, wildIdx);
      let sawNonParent = false;
      let hasNestedParent = false;
      for (const seg of prefix) {
        if (seg === "..") {
          if (sawNonParent) { hasNestedParent = true; break; }
        } else sawNonParent = true;
      }
      if (hasNestedParent) {
        safeSkip = false;
        break;
      }
      if (wildIdx === -1) {
        const target = path.resolve(realRoot, ...prefix);
        if (target === at || at.startsWith(target + path.sep) || !addTree(target, true)) {
          safeSkip = false;
          break;
        }
      } else {
        const rest = segs.slice(wildIdx);
        const recursive = rest.length > 1 || rest[0].includes("**");
        const base = prefix.length ? path.resolve(realRoot, ...prefix) : realRoot;
        if ((recursive && (base === at || at.startsWith(base + path.sep))) || !addTree(base, recursive)) {
          safeSkip = false;
          break;
        }
      }
    }
    if (!safeSkip) break;
  }
  const watchedList = safeSkip
    ? [...watched.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([watchedPath, shallow]) => ({ path: watchedPath, shallow }))
    : [];
  return { files, safeSkip, watched: watchedList };
}

/** Resolve a project folder before a command reads or writes its files. */
export function projectRoot(directory: string, base = process.cwd()): string {
  const root = path.resolve(base, directory);
  if (!fs.statSync(root, { throwIfNoEntry: false })?.isDirectory())
    throw new Error(`${directory}: not an existing project directory`);
  return fs.realpathSync(root);
}

/** The declarations the VibeLang compiler writes for a `.vibe` module: its output, not the package's code. */
const SIDECAR = /\.d\.vibex?\.ts$/;

/** Parse a TOML string array value (e.g. `members = [...]`) under a matching `[section]`. */
export function parseTomlStringArray(content: string, sectionHeaderRe: RegExp, keyName: string): string[] {
  const lines = content.split(/\r?\n/);
  let inSection = false;
  let collecting = false;
  let buffer = "";
  const results: string[] = [];

  for (const rawLine of lines) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    if (line.startsWith("[")) {
      if (collecting) break;
      inSection = sectionHeaderRe.test(line);
      continue;
    }
    if (!inSection) continue;
    if (!collecting) {
      const m = new RegExp(`^${keyName}\\s*=\\s*(.*)$`).exec(line);
      if (!m) continue;
      collecting = true;
      buffer = m[1]!;
    } else {
      buffer += ` ${line}`;
    }
    if (collecting && buffer.includes("]")) {
      const slice = buffer.slice(0, buffer.indexOf("]") + 1);
      for (const strMatch of slice.matchAll(/["']([^"']+)["']/g)) {
        const val = strMatch[1]!.trim().replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "");
        if (val) results.push(val);
      }
      collecting = false;
      buffer = "";
    }
  }
  return results;
}

/** Which of `codeDirs` a path from the root is in. */
export function codeDirOf(file: string, rootOrDirs?: string | readonly string[]): string {
  const normalized = file.replaceAll("\\", "/").replace(/^\.\//, "");
  if (rootOrDirs !== undefined) {
    const dirs = typeof rootOrDirs === "string" ? codeDirs(rootOrDirs) : rootOrDirs;
    let best = "";
    for (const dir of dirs) {
      if (!dir) continue;
      const prefix = dir.endsWith("/") ? dir : `${dir}/`;
      if (normalized.startsWith(prefix) && prefix.length > best.length) best = prefix;
    }
    return best;
  }
  return normalized.match(/^(?:(?:apps|packages)\/[^/]+\/)?/)![0];
}

/** A file with `//@` under a `src/` the check reads; `file` is its path from the root (`src/x.ts`, `apps/app/src/x.ts`). */
export interface SrcFile { file: string; code: string; ts: boolean; python?: PythonContract }
/** Every such file, read once: a check proves and reviews the same text, even if a file changes while it runs. */
export function readSrc(root: string): SrcFile[] {
  const dirs = codeDirs(root);
  const files = dirs.flatMap((dir) => filesUnder(root, `${dir}src`)).filter((f) => /\.(?:[mc]?ts|tsx|[mc]?jsx?|vibex?|py)$/.test(f) && !SIDECAR.test(f));
  const out: SrcFile[] = [];
  for (const f of files) {
    const full = path.join(root, f);
    const stat = fs.statSync(full, { bigint: true, throwIfNoEntry: false });
    if (!stat) continue;
    const at = heldStamp(stat);
    const cached = fileDigestCache.get(full);
    if (cached && cached.stamp === at && cached.hasContract === false) {
      putDigestCache(full, cached);
      continue;
    }
    const buf = fs.readFileSync(full);
    const python = f.endsWith(".py");
    const hasContract = contractMarker(f, buf);
    if (cached && cached.stamp === at) {
      cached.hasContract = hasContract;
      putDigestCache(full, cached);
    } else {
      putDigestCache(full, { stamp: at, sha: createHash("sha256").update(buf).digest("hex"), externalGen: generatedImports(full, buf), hasContract });
    }
    if (!hasContract) continue;
    const code = python ? new TextDecoder("utf-8", { fatal: true }).decode(buf) : buf.toString("utf8");
    const contract = python && pythonContract(root, path.join(root, codeDirOf(f, dirs)), f, code);
    if (python && !contract) continue;
    out.push({ file: f, code, ts: /\.ts$/.test(f), ...(contract ? { python: contract } : {}) });
  }
  return out;
}

/** One result as `report` in spec.ts takes it. */
export type Reported<S extends Result["stage"] = Result["stage"]> = [ok: boolean, stage: S, summary: string, detail?: string, where?: string];

const MANIFEST_CACHE_LIMIT = 4_096;
const manifestCache = new Map<string, { stamp: string; value: Record<string, any> }>();

/** A package's package.json, or nothing where it has none. */
export function manifest(dir: string) {
  const file = path.join(dir, "package.json");
  const stat = fs.statSync(file, { bigint: true, throwIfNoEntry: false });
  if (!stat) {
    manifestCache.delete(file);
    return {};
  }
  const at = heldStamp(stat);
  const cached = manifestCache.get(file);
  if (cached && cached.stamp === at) return cached.value;
  try {
    const value = JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, any>;
    if (at === undefined) manifestCache.delete(file);
    else putBounded(manifestCache, MANIFEST_CACHE_LIMIT, file, { stamp: at, value });
    return value;
  } catch (e) {
    throw new Error(`${file}: ${(e as Error).message}`, { cause: e });
  }
}
/** A package's scripts. */
export const packageScripts = (root: string): Record<string, string> => manifest(root).scripts ?? {};

/** The script that runs the package's app, for Studio's preview and the explore stage: `start`, or `dev` when that neither is nor starts the studio. */
export function appScript(root: string): "start" | "dev" | undefined {
  const scripts = packageScripts(root);
  return scripts.start ? "start" : scripts.dev && !/\bspec(\.ts)? studio\b|\/\/#studio\b/.test(scripts.dev) ? "dev" : undefined;
}

/** A terminal colour code, which development servers print around their address. */
export const COLOUR = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g");
/** The address a development server says it serves at, in a line it printed. @throws {never} */
export const servedAt = (line: string) => line.replace(COLOUR, "").match(/https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\]):\d+[^\s]*/)?.[0]?.replace(/[.,;:)\]"'>]+$/, "");

/** `run()`, or what it returned the last time for the same fingerprint, if `keep` kept it then (cache.ts). */
export type Remember = <T>(fingerprint: string, run: () => Promise<T>, keep: (result: T) => boolean) => Promise<T>;

/**
 * What a fingerprint covers: what a package's tests read, or what its typecheck may read, its scripts and JSON but the
 * traces and counterexamples. What its page reads is explore.ts's `pageInputs`.
 */
export type Inputs = "tests" | "types" | "driver";

interface ParsedPnpmLock {
  sha: string;
  headerDigest: string;
  importers: Map<string, { block: string; deps: [string, string][] }>;
  packages: Map<string, string>;
  snapshots: Map<string, { block: string; deps: [string, string][] }>;
  sliceDigests: Map<string, string>;
}

const pnpmLockCache = new Map<string, { sha: string; parsed: ParsedPnpmLock | null }>();

function unquoteYamlKey(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length >= 2 && ((trimmed[0] === "'" && trimmed.at(-1) === "'") || (trimmed[0] === '"' && trimmed.at(-1) === '"'))) {
    const inner = trimmed.slice(1, -1);
    return trimmed[0] === "'" ? inner.replaceAll("''", "'") : inner;
  }
  return trimmed;
}

function splitYamlEntry(trimmed: string): [key: string, rest: string] | undefined {
  if (!trimmed) return undefined;
  const quote = trimmed[0];
  if (quote === "'" || quote === '"') {
    for (let i = 1; i < trimmed.length; i++) {
      if (trimmed[i] === quote) {
        if (quote === "'" && trimmed[i + 1] === "'") { i++; continue; }
        if (trimmed[i + 1] === ":") return [unquoteYamlKey(trimmed.slice(0, i + 1)), trimmed.slice(i + 2).trim()];
        return undefined;
      }
    }
    return undefined;
  }
  const colon = trimmed.search(/:(?:\s|$)/);
  if (colon <= 0) return undefined;
  return [trimmed.slice(0, colon).trim(), trimmed.slice(colon + 1).trim()];
}

function parsePnpmLock(lockFile: string, lockSha: string): ParsedPnpmLock | null {
  const cached = pnpmLockCache.get(lockFile);
  if (cached !== undefined && cached.sha === lockSha) return cached.parsed;
  const cacheResult = (parsed: ParsedPnpmLock | null): ParsedPnpmLock | null => {
    if (pnpmLockCache.size >= 8) pnpmLockCache.clear();
    pnpmLockCache.set(lockFile, { sha: lockSha, parsed });
    return parsed;
  };
  const text = fs.readFileSync(lockFile, "utf8");
  const lines = text.split(/\r?\n/);
  let versionOk = false;
  let section = "";
  const headerLines: string[] = [];
  const importers = new Map<string, { block: string; deps: [string, string][] }>();
  const packages = new Map<string, string>();
  const snapshots = new Map<string, { block: string; deps: [string, string][] }>();

  let currentKey: string | undefined;
  let blockStart = -1;
  let subSection = "";
  let importerPkg: string | undefined;
  let currentDeps: [string, string][] = [];

  const flushBlock = (endIndex: number) => {
    if (currentKey === undefined || blockStart < 0) return;
    const block = lines.slice(blockStart, endIndex).join("\n");
    if (section === "importers") importers.set(currentKey, { block, deps: currentDeps });
    else if (section === "packages") packages.set(currentKey, block);
    else if (section === "snapshots") snapshots.set(currentKey, { block, deps: currentDeps });
    currentKey = undefined;
    blockStart = -1;
    subSection = "";
    importerPkg = undefined;
    currentDeps = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line || line.startsWith("#")) continue;
    const indentLen = line.length - line.trimStart().length;
    if (indentLen === 0) {
      flushBlock(i);
      const colon = line.indexOf(":");
      if (colon <= 0) return cacheResult(null);
      section = line.slice(0, colon);
      if (section === "lockfileVersion") {
        const ver = unquoteYamlKey(line.slice(colon + 1));
        versionOk = ver.startsWith("9.");
      }
      if (section !== "catalogs" && section !== "importers" && section !== "packages" && section !== "snapshots" && section !== "time") {
        headerLines.push(line);
      }
      continue;
    }
    if (section !== "importers" && section !== "packages" && section !== "snapshots") {
      if (section !== "catalogs" && section !== "time") headerLines.push(line);
      continue;
    }
    if (indentLen === 2) {
      flushBlock(i);
      const entry = splitYamlEntry(line.slice(2));
      if (!entry || (entry[1] && entry[1] !== "{}")) return cacheResult(null);
      currentKey = entry[0];
      blockStart = i;
      subSection = "";
      importerPkg = undefined;
      currentDeps = [];
      continue;
    }
    if (section === "importers") {
      if (indentLen === 4) {
        const entry = splitYamlEntry(line.slice(4));
        if (!entry) return cacheResult(null);
        const isDepGroup = entry[0] === "dependencies" || entry[0] === "devDependencies" || entry[0] === "optionalDependencies" || entry[0] === "peerDependencies";
        if (isDepGroup && entry[1] && entry[1] !== "{}") return cacheResult(null);
        subSection = isDepGroup && !entry[1] ? entry[0] : "";
        importerPkg = undefined;
      } else if (indentLen === 6 && subSection) {
        const entry = splitYamlEntry(line.slice(6));
        if (!entry || (entry[1] && entry[1] !== "{}")) return cacheResult(null);
        importerPkg = entry[0];
      } else if (indentLen === 8 && importerPkg) {
        const trimmed = line.slice(8);
        if (trimmed.startsWith("version:")) {
          currentDeps.push([importerPkg, unquoteYamlKey(trimmed.slice("version:".length))]);
        }
      }
    } else if (section === "snapshots") {
      if (indentLen === 4) {
        const entry = splitYamlEntry(line.slice(4));
        if (!entry) return cacheResult(null);
        const isDepGroup = entry[0] === "dependencies" || entry[0] === "optionalDependencies";
        if (isDepGroup && entry[1] && entry[1] !== "{}") return cacheResult(null);
        subSection = isDepGroup && !entry[1] ? entry[0] : "";
      } else if (indentLen === 6 && subSection) {
        const entry = splitYamlEntry(line.slice(6));
        if (entry && entry[1]) {
          currentDeps.push([entry[0], unquoteYamlKey(entry[1])]);
        }
      }
    }
  }
  flushBlock(lines.length);
  if (!versionOk || !importers.size || !snapshots.size) return cacheResult(null);
  return cacheResult({
    sha: lockSha,
    headerDigest: digest(headerLines.join("\n")),
    importers,
    packages,
    snapshots,
    sliceDigests: new Map(),
  });
}

/**
 * Digest of the slice of `pnpm-lock.yaml` reachable from `workspaceDirs` (plus the workspace root `.`),
 * falling back to full `fileDigest(lockFile)` for other lockfile formats or unrecognized layouts.
 */
export function lockSliceDigest(lockFile: string, workspaceDirs: readonly string[]): string {
  const fullSha = fileDigest(lockFile);
  if (path.basename(lockFile) !== "pnpm-lock.yaml") return fullSha;
  const lockDir = fs.realpathSync(path.dirname(lockFile));
  const relSet = new Set<string>();
  for (const dir of workspaceDirs) {
    let realDir: string;
    try { realDir = fs.realpathSync(dir); } catch { return fullSha; }
    const rel = path.relative(lockDir, realDir).split(path.sep).join("/") || ".";
    if (rel === ".." || rel.startsWith("../") || path.isAbsolute(rel)) return fullSha;
    relSet.add(rel);
  }
  const relKey = [...relSet].sort().join("\0");
  const { value: persisted, keep: persistSlice } = lasting(`lock-slice ${lockFile}\0${relKey}`, [lockFile], fullSha);
  if (persisted !== undefined) return persisted;
  const parsed = parsePnpmLock(lockFile, fullSha);
  if (!parsed) return persistSlice(fullSha);
  const selectedImporters = new Set<string>();
  if (parsed.importers.has(".")) selectedImporters.add(".");
  for (const rel of relSet) {
    if (!parsed.importers.has(rel)) return persistSlice(fullSha);
    selectedImporters.add(rel);
  }
  const initialImporters = [...selectedImporters].sort();
  const sliceKey = initialImporters.join("\0");
  const cached = parsed.sliceDigests.get(sliceKey);
  if (cached) return persistSlice(cached);

  const importerQueue = [...initialImporters];
  const seenSnaps = new Set<string>();
  const queue: string[] = [];
  const enqueue = (pkg: string, ver: string, fromImporter?: string): boolean => {
    if (ver.startsWith("link:")) {
      if (fromImporter === undefined) return false;
      const rel = ver.slice("link:".length);
      const target = path.posix.normalize(fromImporter === "." ? rel : path.posix.join(fromImporter, rel)).replace(/\/$/, "") || ".";
      if (!parsed.importers.has(target)) return false;
      if (!selectedImporters.has(target)) {
        selectedImporters.add(target);
        importerQueue.push(target);
      }
      return true;
    }
    const direct = `${pkg}@${ver}`;
    const snapKey = parsed.snapshots.has(direct)
      ? direct
      : parsed.snapshots.has(ver)
        ? ver
        : ver.startsWith("npm:") && parsed.snapshots.has(ver.slice(4))
          ? ver.slice(4)
          : undefined;
    if (!snapKey) return false;
    if (!seenSnaps.has(snapKey)) {
      seenSnaps.add(snapKey);
      queue.push(snapKey);
    }
    return true;
  };
  for (let i = 0; i < importerQueue.length; i++) {
    const imp = importerQueue[i];
    for (const [pkg, ver] of parsed.importers.get(imp)!.deps) {
      if (!enqueue(pkg, ver, imp)) return persistSlice(fullSha);
    }
  }
  const seenPkgs = new Set<string>();
  for (let i = 0; i < queue.length; i++) {
    const snapKey = queue[i];
    const snap = parsed.snapshots.get(snapKey)!;
    const paren = snapKey.indexOf("(", 1);
    const baseKey = paren >= 0 ? snapKey.slice(0, paren) : snapKey;
    if (!parsed.packages.has(baseKey)) return persistSlice(fullSha);
    seenPkgs.add(baseKey);
    for (const [dep, ver] of snap.deps) {
      if (!enqueue(dep, ver)) return persistSlice(fullSha);
    }
  }
  const hash = createHash("sha256").update("pnpm-lock-slice-v1\0").update(parsed.headerDigest);
  for (const imp of [...selectedImporters].sort()) hash.update(`\0I:${imp}\0`).update(parsed.importers.get(imp)!.block);
  for (const snapKey of [...seenSnaps].sort()) hash.update(`\0S:${snapKey}\0`).update(parsed.snapshots.get(snapKey)!.block);
  for (const pkgKey of [...seenPkgs].sort()) hash.update(`\0P:${pkgKey}\0`).update(parsed.packages.get(pkgKey)!);
  const result = hash.digest("hex");
  parsed.sliceDigests.set(sliceKey, result);
  return persistSlice(result);
}

const turboConfigs = new Map<string, Record<string, unknown>>();

function turboTestConfig(owner: string, workspace?: string) {
  const configs = ["turbo.json", "turbo.jsonc"].map((name) => path.join(owner, name))
    .filter((file) => fs.lstatSync(file, { throwIfNoEntry: false }));
  const config = configs[0];
  const relative = workspace && config && path.relative(workspace, config);
  let data: Record<string, unknown> = {};
  if (config) {
    if (configs.length !== 1 || !fs.lstatSync(config).isFile()) return undefined;
    if (relative && (relative.startsWith("..") || path.isAbsolute(relative))) return undefined;
    if (workspace && relative && fs.realpathSync(config) !== path.join(fs.realpathSync(workspace), relative)) return undefined;
    const key = fileDigest(config);
    const cached = turboConfigs.get(key);
    if (cached) data = cached;
    else {
      const source = readFileWithDigest(config);
      let parsed: unknown;
      try { parsed = JSON.parse(source.text); }
      catch {
        const jsonc = tsApi().parseConfigFileTextToJson(config, source.text);
        if (jsonc.error) return undefined;
        parsed = jsonc.config;
      }
      if (!isRecord(parsed)) return undefined;
      data = parsed;
      putBounded(turboConfigs, 256, source.sha, data);
    }
  }
  const tasks = data.tasks === undefined ? {} : data.tasks;
  if (!isRecord(tasks)) return undefined;
  return { tasks, globalEnv: data.globalEnv, relative };
}

function stackPackageDigest(installed: string): string | undefined {
  const files: string[] = [];
  const stamps = createHash("sha256");
  let settled = true;
  const visit = (dir: string): boolean => {
    for (const name of fs.readdirSync(path.join(installed, dir)).sort()) {
      const relative = dir ? dir + "/" + name : name;
      const stat = fs.lstatSync(path.join(installed, relative), { bigint: true });
      if (stat.isDirectory()) {
        if (!dir && ["node_modules", ".cache", ".turbo", ".git"].includes(name)) continue;
        if (!visit(relative)) return false;
      } else if (stat.isFile()) {
        const stamp = heldStamp(stat);
        if (!stamp) settled = false;
        stamps.update(JSON.stringify([relative, stamp]));
        files.push(relative);
      } else return false;
    }
    return true;
  };
  if (!visit("")) return;
  const cache = settled && lasting("installed-stack-v1 " + installed, [installed], stamps.digest("hex"));
  if (cache && cache.value) return cache.value;
  const result = digest(JSON.stringify(files.map((file) => [file, fileDigest(path.join(installed, file))])));
  return cache ? cache.keep(result) : result;
}

function stackDependencies(root: string, installed: string, source: string): string | undefined {
  const owners = [...new Set([root, testWorkspace(root), testWorkspace(source)])];
  const locks = new Map<string, ParsedPnpmLock>();
  const inputs: string[] = [];
  const pkg = manifest(installed);
  const names = Object.keys({ ...pkg.dependencies, ...pkg.peerDependencies, ...pkg.optionalDependencies });
  const pending = names.sort().map((name) => ({ name, from: installed }));
  const seen = new Set<string>();
  for (const { name, from } of pending) {
    if (!/^(?:@[\w.-]+\/)?[\w-][\w.-]*$/.test(name)) return;
    const target = packageLocation(name, from);
    if (!target) {
      inputs.push(sha(name, "absent"));
      continue;
    }
    const owner = owners.find((dir) => !outside(path.join(dir, "node_modules/.pnpm"), target));
    if (!owner) return;
    const store = path.join(owner, "node_modules/.pnpm");
    const slot = path.relative(store, target).split(path.sep)[0];
    const metadata = path.join(target, "package.json");
    if (path.join(store, slot, "node_modules", name) !== target || !fs.lstatSync(metadata).isFile()) return;
    const dep = manifest(target);
    if (dep.name !== name || typeof dep.version !== "string") return;
    const id = name + "@" + dep.version;
    const prefix = id.replace("/", "+");
    if (slot !== prefix && !slot.startsWith(prefix + "_")) return;
    let lock = locks.get(owner);
    if (!lock) {
      const file = path.join(owner, "pnpm-lock.yaml");
      if (!fs.lstatSync(file).isFile()) return;
      const parsed = parsePnpmLock(file, fileDigest(file));
      if (!parsed) return;
      for (const snapshot of parsed.snapshots.values()) {
        if (snapshot.deps.some(([, version]) => /^(?:file|link|workspace):/.test(version))) return;
      }
      lock = parsed;
      locks.set(owner, parsed);
    }
    if (!lock.packages.get(id)?.includes("integrity: sha")) return;
    inputs.push(sha(name, lock.sha, slot, fileDigest(metadata)));
    if (!seen.has(target)) {
      seen.add(target);
      for (const peer of Object.keys(dep.peerDependencies ?? {}).sort()) pending.push({ name: peer, from: target });
    }
  }
  return sha(...inputs);
}

function sharedStackInstallation(workspace: string, root: string, source: string, installed: string): boolean {
  const relative = (base: string, dir: string) => path.relative(base, dir).split(path.sep).join("/") || ".";
  if (!fs.lstatSync(path.join(workspace, "pnpm-workspace.yaml")).isFile()) return false;
  if (root !== workspace && !workspaceMemberDirs(workspace).includes(relative(workspace, root))) return false;
  if (outside(workspace, source)) {
    const outer = testWorkspace(source);
    if (outside(outer, workspace) || !workspaceMemberDirs(outer).includes(relative(outer, source))) return false;
  }
  const lock = path.join(workspace, "pnpm-lock.yaml");
  if (!fs.lstatSync(lock).isFile()) return false;
  const parsed = parsePnpmLock(lock, fileDigest(lock));
  const ref = "file:" + relative(workspace, source);
  const version = parsed?.importers.get(".")?.deps.find(([name]) => name === "vibestack")?.[1];
  if (!version || version.split("(")[0] !== ref || !parsed?.packages.has("vibestack@" + ref) || !parsed.snapshots.has("vibestack@" + version)) return false;
  const prefix = "vibestack@" + ref.replace(/[:/]/g, "+");
  const store = path.join(workspace, "node_modules/.pnpm");
  const slot = path.relative(store, installed).split(path.sep)[0];
  if ((slot !== prefix && !slot.startsWith(prefix + "_")) || path.join(store, slot, "node_modules/vibestack") !== installed) return false;
  return [...new Set([workspace, root])].every((dir) => {
    const versions = parsed.importers.get(relative(workspace, dir))?.deps.filter(([name]) => name === "vibestack");
    if (versions?.length !== 1 || versions[0][1] !== version || !fs.lstatSync(path.join(dir, "package.json")).isFile()) return false;
    const pkg = manifest(dir);
    const refs = [pkg.dependencies, pkg.devDependencies, pkg.optionalDependencies, pkg.peerDependencies]
      .map((deps) => deps?.vibestack).filter((value) => value !== undefined);
    const target = relative(dir, source);
    return refs.length === 1 && refs[0] === "file:" + (target.startsWith("../") ? target : "./" + target)
      && fs.realpathSync(path.join(dir, "node_modules/vibestack")) === installed;
  });
}

function installedStackInputs(owner: string, reference: string): string | undefined {
  if (!/^file:(?:\.\.?\/)+(?:[\w@-][\w@.-]*\/)*vibestack\/?$/.test(reference)) return;
  const root = fs.realpathSync(owner);
  const installed = packageLocation("vibestack", root);
  if (!installed) return;
  const self = fs.realpathSync(path.resolve(import.meta.dirname, ".."));
  const declared = path.resolve(root, reference.slice(5));
  const source = fs.lstatSync(declared, { throwIfNoEntry: false }) && fs.realpathSync(declared);
  if (source && declared !== source) return;
  const modules = path.join(root, "node_modules");
  const workspace = testWorkspace(root);
  const shared = (workspace !== root && !outside(path.join(workspace, "node_modules/.pnpm"), installed))
    || (source && outside(workspace, source) && fs.existsSync(path.join(workspace, "pnpm-workspace.yaml")));
  if (shared && (!source || !sharedStackInstallation(workspace, root, source, installed))) return;
  if (!shared && installed === self && outside(modules, installed)) {
    if (source && source !== installed) return;
    if (!source) {
      if (fs.realpathSync(path.join(root, "node_modules/vibestack")) !== self) return;
      let parent = path.dirname(declared);
      while (!fs.lstatSync(parent, { throwIfNoEntry: false })) parent = path.dirname(parent);
      if (fs.realpathSync(parent) !== parent) return;
    }
  } else {
    if (!source || (!shared && source !== self && outside(workspace, source))) return;
    if (source !== self) {
      if (!fs.lstatSync(path.join(source, "package.json")).isFile()) return;
      const declaredPackage = manifest(source);
      if (declaredPackage.name !== "vibestack" || declaredPackage.version !== manifest(self).version) return;
    }
    if (!shared && outside(modules, installed)) {
      const store = fs.realpathSync(path.join(modules, ".pnpm"));
      if (source !== self || path.basename(store) !== ".pnpm" || outside(testWorkspace(self), store) || outside(store, installed)) return;
    }
    const nested = path.join(installed, "node_modules");
    const stat = fs.lstatSync(nested, { throwIfNoEntry: false });
    if (stat && (!stat.isDirectory() || fs.readdirSync(nested).some((entry) => entry !== ".bin" || !fs.lstatSync(path.join(nested, entry)).isDirectory()))) return;
  }
  const metadata = path.join(installed, "package.json");
  if (!fs.lstatSync(metadata).isFile()) return;
  const pkg = manifest(installed);
  const tool = manifest(self);
  const expected = source ? manifest(source) : tool;
  if (pkg.name !== "vibestack" || pkg.version !== tool.version || !pkg.version
    || JSON.stringify(pkg.exports) !== JSON.stringify(tool.exports) || JSON.stringify(pkg.bin) !== JSON.stringify(tool.bin)) return;
  for (const field of ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"]) {
    for (const [name, version] of Object.entries(pkg[field] ?? {})) {
      if (!Object.hasOwn(tool[field] ?? {}, name) || !Object.hasOwn(expected[field] ?? {}, name)
        || typeof version !== "string" || !/^\^?\d+\.\d+\.\d+$/.test(version)) return;
    }
  }
  const entry = createRequire(path.join(root, "package.json")).resolve("vibestack/testing/vitest");
  if (outside(installed, entry) || !fs.statSync(entry).isFile()) return;
  const deps = stackDependencies(root, installed, source ?? self);
  if (!deps) return;
  const content = stackPackageDigest(installed);
  return content && sha("installed-vibestack", path.relative(installed, entry).split(path.sep).join("/"), String(process.env.VIBESTACK_DEV === "1"), deps, content);
}

function localPackageInputs(owner: string): string | undefined {
  try {
    const pkg = manifest(owner);
    let stack = "";
    for (const deps of [pkg.dependencies, pkg.devDependencies, pkg.optionalDependencies, pkg.peerDependencies]) {
      for (const [name, version] of Object.entries(deps ?? {})) {
        if (typeof version !== "string" || !/^(?:link:|file:(?!.*\.tgz$))/.test(version)) continue;
        if (stack || name !== "vibestack") return;
        stack = installedStackInputs(owner, version) ?? "";
        if (!stack) return;
      }
    }
    return stack;
  } catch {
    return;
  }
}

export function testEnvDigest(owner: string, workspace = owner, tracked?: Set<string>): string | undefined {
  const environment = declaredTestEnvironment(owner, workspace, tracked);
  const local = localPackageInputs(owner);
  if (environment === undefined || local === undefined) return;
  return local ? sha(environment, local) : environment;
}

function declaredTestEnvironment(owner: string, workspace = owner, tracked?: Set<string>): string | undefined {
  try {
    const root = turboTestConfig(workspace, workspace);
    const local = path.resolve(workspace) === path.resolve(owner) ? root : turboTestConfig(owner, workspace);
    if (!root || !local) return undefined;
    const name: unknown = manifest(owner).name;
    const names = new Set<string>();
    const declarations = [root.globalEnv];
    const tasks = [root.tasks.test];
    if (local === root) tasks.push(root.tasks["//#test"]);
    else {
      tasks.push(local.tasks.test);
      if (typeof name === "string") tasks.push(root.tasks[name + "#test"]);
    }
    for (const task of tasks) {
      if (task === undefined) continue;
      if (!isRecord(task)) return undefined;
      declarations.push(task.env);
    }
    for (const declaration of declarations) {
      if (declaration === undefined) continue;
      if (!Array.isArray(declaration)) return undefined;
      for (const key of declaration) {
        if (typeof key !== "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) return undefined;
        names.add(key);
        tracked?.add(key);
      }
    }
    return names.size ? digest(JSON.stringify([...names].sort().map((key) => [key, process.env[key] ?? null]))) : "";
  } catch {
    return undefined;
  }
}

export function workspaceTestFiles(owner: string, workspace?: string): string[] | undefined {
  if (workspace && path.resolve(owner) === path.resolve(workspace)) return [];
  try {
    const config = turboTestConfig(owner, workspace);
    if (!config) return undefined;
    const { tasks, relative } = config;
    const task = tasks.test;
    if (task === undefined) return [];
    if (!isRecord(task)) return undefined;
    if (task.inputs === undefined) return [];
    if (!Array.isArray(task.inputs) || !task.inputs.every((value): value is string => typeof value === "string")) return undefined;
    const patterns = task.inputs.filter((value) => value.includes("$TURBO_ROOT$"));
    if (!patterns.length) return [];
    if (!workspace || !relative) return undefined;
    const root = path.resolve(workspace);
    const files = new Set([relative.split(path.sep).join("/")]);
    for (const pattern of patterns) {
      if (!pattern.startsWith("$TURBO_ROOT$/")) return undefined;
      const segments = pattern.slice("$TURBO_ROOT$/".length).split("/");
      if (!segments.every((part) => /^[\w@-][\w@.-]*$|^\*(?:\.[\w.-]+)?$|^\*\*$/u.test(part))) return undefined;
      const leaf = segments.pop();
      const recursive = segments.at(-1) === "**";
      if (recursive) segments.pop();
      if (!leaf || leaf === "**" || segments.some((part) => part.includes("*") && part !== "*")) return undefined;
      if (recursive && !segments.length) return undefined;
      const visit = (dir: string, depth: number): void => {
        const part = segments[depth];
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          if (part && part !== "*" && part !== entry.name) continue;
          const matches = !part && (leaf.startsWith("*") ? entry.name.endsWith(leaf.slice(1)) : entry.name === leaf);
          if (!part && !recursive && !matches) continue;
          if (entry.isSymbolicLink()) throw new Error("untracked link");
          const file = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            if (matches) throw new Error("untracked directory");
            visit(file, depth + 1);
          } else if (matches) {
            if (!entry.isFile()) throw new Error("untracked file");
            files.add(path.relative(root, file).split(path.sep).join("/"));
          }
        }
      };
      visit(root, 0);
    }
    return [...files].sort();
  } catch {
    return undefined;
  }
}

const prosePatterns = new Map<string, RegExp>();
/** What no test reads: a spec's prose and its Quint copy, and the prose `spec init` and these tools keep for people and agents at a package's top. */
const prosePattern = (specDir: string) => {
  let pattern = prosePatterns.get(specDir);
  if (!pattern) {
    pattern = new RegExp(`^${escapeRegex(specDir)}/.*\\.md$|^gen/[^/]*\\.qnt$|^(?:README|AGENTS|CLAUDE|CONTRIBUTING|SPEC)\\.md$`);
    prosePatterns.set(specDir, pattern);
  }
  return pattern;
};

/** A package and the workspace packages it depends on by `fields`, and theirs, each once: by its real directory and the name it is depended on by. */
export function workspacePackages(root: string, observe?: (directory: string) => void, fields = ["peerDependencies", "devDependencies", "dependencies", "optionalDependencies"]): { directory: string; name: string }[] {
  const found = new Map<string, string>();
  const pending = [{ directory: root, name: "." }];
  for (const { directory, name } of pending) {
    const from = fs.realpathSync(directory);
    if (found.has(from)) continue;
    found.set(from, name);
    observe?.(from);
    const pkg = manifest(from);
    for (const [dependency, version] of Object.entries<unknown>(Object.assign({}, ...fields.map((field) => pkg[field]))).sort(([a], [b]) => a.localeCompare(b))) {
      const at = path.join(from, "node_modules", dependency);
      if (String(version).startsWith("workspace:") && fs.existsSync(at)) pending.push({ directory: at, name: dependency });
    }
  }
  return [...found].map(([directory, name]) => ({ directory, name }));
}

function testNodePath(root: string): string {
  const raw = process.env.NODE_PATH ?? "";
  if (!raw || !/^(?:pnpm exec )?vitest run(?: [\w./:=@-]+)*$/.test(packageScripts(root).test ?? "")) return raw;
  const bin = localBin("vitest", root);
  const vitest = packageLocation("vitest", root);
  if (!bin || !vitest) return raw;
  const prefix = [path.join(vitest, "node_modules"), path.dirname(vitest), path.resolve(vitest, "../../../node_modules")].join(path.delimiter);
  if (raw !== prefix && !raw.startsWith(prefix + path.delimiter)) return raw;
  const assignment = process.platform === "win32" ? `@SET "NODE_PATH=${prefix};%NODE_PATH%"` : `export NODE_PATH="${prefix}:$NODE_PATH"`;
  try {
    if (!fs.readFileSync(bin, "utf8").split(/\r?\n/).some((line) => line.trim() === assignment)) return raw;
  } catch {
    return raw;
  }
  let value = raw;
  while (value === prefix || value.startsWith(prefix + path.delimiter)) value = value.slice(prefix.length + 1);
  return value;
}

function scriptReads(file: string, bytes: Buffer) {
  const paths = new Set<string>();
  const environment = new Set<string>();
  let dynamic = false;
  const text = bytes.toString("utf8");
  if (!/import|export|require|readFile|setupFiles|globalSetup|process|global/.test(text)) return { paths, environment, dynamic };
  const ts = tsApi();
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const read = (node: TS.Node | undefined, base = "") => {
    if (node && ts.isStringLiteralLike(node)) paths.add(base + node.text);
    else dynamic = true;
  };
  const builtin = /^(?:node:)?(?:process|fs(?:\/promises)?)$/;
  const readers = new Set(["readFile", "readFileSync"]);
  const receivers = new Set(["process"]);
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteralLike(statement.moduleSpecifier) || !builtin.test(statement.moduleSpecifier.text)) continue;
    const clause = statement.importClause;
    if (!clause || clause.isTypeOnly) continue;
    if (clause.name) receivers.add(clause.name.text);
    const bindings = clause.namedBindings;
    if (!bindings) continue;
    if (ts.isNamespaceImport(bindings)) receivers.add(bindings.name.text);
    else for (const item of bindings.elements) {
      const name = (item.propertyName ?? item.name).text;
      if (name === "env" || readers.has(name) && item.name.text !== name) dynamic = true;
      if (name === "promises" || name === "default") receivers.add(item.name.text);
    }
  }
  const outer = (node: TS.Node) => {
    while (ts.isParenthesizedExpression(node.parent) || ts.isAsExpression(node.parent) || ts.isNonNullExpression(node.parent) || ts.isSatisfiesExpression(node.parent)) node = node.parent;
    return node;
  };
  const member = (node: TS.Node) => {
    const parent = node.parent;
    if (ts.isPropertyAccessExpression(parent) && parent.expression === node) return parent.name.text;
    if (ts.isElementAccessExpression(parent) && parent.expression === node && ts.isStringLiteralLike(parent.argumentExpression)) return parent.argumentExpression.text;
  };
  const visit = (node: TS.Node): void => {
    const parent = node.parent;
    if (ts.isIdentifier(node) && receivers.has(node.text)
      && !ts.isImportClause(parent) && !ts.isNamespaceImport(parent) && !ts.isImportSpecifier(parent)
      && !ts.isTypeOfExpression(parent) && !(ts.isPropertyAccessExpression(parent) && parent.name === node)) {
      const receiver = outer(node), key = member(receiver);
      if (key === "env") {
        const name = member(outer(receiver.parent));
        if (name) environment.add(name);
        else dynamic = true;
      } else if (!key || key === "default" || key === "promises" && !member(outer(receiver.parent))) dynamic = true;
    } else if (ts.isMetaProperty(node) && node.keywordToken === ts.SyntaxKind.ImportKeyword) {
      const name = member(outer(node));
      if (!name || name === "env") dynamic = true;
    } else if (ts.isIdentifier(node) && (node.text === "globalThis" || node.text === "global")) {
      const global = outer(node);
      if (member(global) === "process" || ts.isElementAccessExpression(global.parent) && !member(global)) dynamic = true;
    } else if (ts.isIdentifier(node) && readers.has(node.text) && !ts.isImportSpecifier(parent)) {
      const ref = ts.isPropertyAccessExpression(parent) && parent.name === node ? parent : node;
      if (ts.isCallExpression(ref.parent) && ref.parent.expression === ref) read(ref.parent.arguments[0], "cwd:");
      else dynamic = true;
    } else if (ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression) && readers.has(node.argumentExpression.text)) {
      if (ts.isCallExpression(parent) && parent.expression === node) read(parent.arguments[0], "cwd:");
      else dynamic = true;
    } else if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      if (node.moduleSpecifier && ts.isStringLiteralLike(node.moduleSpecifier)) {
        read(node.moduleSpecifier);
        if (ts.isExportDeclaration(node) && builtin.test(node.moduleSpecifier.text)) dynamic = true;
      }
    } else if (ts.isCallExpression(node)) {
      const fn = node.expression;
      const name = ts.isIdentifier(fn) ? fn.text : ts.isPropertyAccessExpression(fn) ? fn.name.text : "";
      if (fn.kind === ts.SyntaxKind.ImportKeyword || name === "require") {
        const module = node.arguments[0];
        read(module);
        if (module && ts.isStringLiteralLike(module) && builtin.test(module.text)) dynamic = true;
      }
    } else if (ts.isPropertyAssignment(node) && (ts.isIdentifier(node.name) || ts.isStringLiteralLike(node.name)) && /^(?:setupFiles|globalSetup)$/.test(node.name.text)) {
      const value = node.initializer;
      for (const item of ts.isArrayLiteralExpression(value) ? value.elements : [value]) read(item, "cwd:");
    }
    if (!dynamic) ts.forEachChild(node, visit);
  };
  visit(source);
  return { paths, environment, dynamic };
}

const SCRIPT = /\.(?:[cm]?[jt]sx?|vibex?)$/;
const NODE_ENVIRONMENT = ["NODE_ENV", "NODE_OPTIONS", "NODE_PATH", "NODE_PRESERVE_SYMLINKS", "NODE_PRESERVE_SYMLINKS_MAIN", "TZ", "CI", "VITEST_TRACE"];

function outside(root: string, file: string) {
  const rel = path.relative(root, file);
  return rel === ".." || rel.startsWith(".." + path.sep) || path.isAbsolute(rel);
}

function testWorkspace(root: string) {
  for (let dir = root; ; dir = path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, "pnpm-workspace.yaml")) || manifest(dir).workspaces) return dir;
    if (dir === path.dirname(dir) || fs.existsSync(path.join(dir, ".git"))) return root;
  }
}

function trackedTestCommand(command: string, files: Set<string>, root: string) {
  if (/\b(?:node|tsx|bun)\s+["']?(?:\.\.\/|\/)|\bprocess\.env\b|\$[{A-Za-z_]/.test(command)) return false;
  if (!/\bnode(?:\.exe)?\b[^\n]*?\s(?:-[ep]|--(?:eval|print)\b)/.test(command)) return true;
  const match = /^node\s+(?:-[ep]\s+|--(?:eval|print)(?:=|\s+))(?:"([^"\\$`]+)"|'([^']+)')(?:\s*&&\s*echo\s+[^&|;<>$`\n]+(?:>>?\s*[^&|;<>$`\n]+)?)?$/.exec(command);
  if (!match) return false;
  const ts = tsApi();
  const { statements } = ts.createSourceFile("eval.js", match[1] ?? match[2], ts.ScriptTarget.Latest);
  return statements.length > 0 && statements.every((statement) => {
    if (!ts.isExpressionStatement(statement)) return false;
    const call = statement.expression;
    if (!ts.isCallExpression(call) || !ts.isPropertyAccessExpression(call.expression)) return false;
    const target = call.expression.expression;
    if (!ts.isCallExpression(target) || !ts.isIdentifier(target.expression) || target.expression.text !== "require"
      || target.arguments.length !== 1 || !ts.isStringLiteralLike(target.arguments[0]) || !/^(?:node:)?fs$/.test(target.arguments[0].text)) return false;
    const file = call.arguments[0];
    return (call.expression.name.text === "readFileSync" || call.expression.name.text === "writeFileSync")
      && !!file && ts.isStringLiteralLike(file) && call.arguments.every(ts.isStringLiteralLike)
      && !path.isAbsolute(file.text) && !file.text.split(/[/\\]/).includes("..") && files.has(path.resolve(root, file.text));
  });
}

function trackedScripts(root: string, files: Set<string>, pending: Set<string>, declared: Set<string>, generated: Set<string>, enclosing: Set<string>): boolean {
  for (const file of pending) {
    const reads = cachedFileData(file, "scriptInputs", (bytes) => scriptReads(file, bytes));
    if (reads.dynamic || [...reads.environment].some((name) => !declared.has(name))) return false;
    for (const name of reads.paths) {
      const local = name.startsWith("cwd:");
      const ref = local ? name.slice(4) : name;
      if (ref.startsWith("file:") || path.isAbsolute(ref)) return false;
      if (!local && !ref.startsWith(".")) continue;
      const target = path.resolve(local ? root : path.dirname(file), ref.split(/[?#]/, 1)[0]);
      const candidates = [target, target.replace(/\.([cm]?)js(x?)$/, ".$1ts$2")];
      if (!path.extname(target)) for (const ext of [".ts", ".tsx", ".vibe", ".vibex", ".js", ".mjs", ".cjs", ".json"]) {
        candidates.push(target + ext, path.join(target, "index" + ext));
      }
      const found = candidates.find((candidate) => files.has(candidate));
      if (found) {
        if (SCRIPT.test(found)) pending.add(found);
      } else if (!enclosing.has(target) && !generated.has(path.dirname(target))
        && (outside(root, target) || candidates.some((candidate) => fs.lstatSync(candidate, { throwIfNoEntry: false })))) return false;
    }
  }
  return true;
}

export function nodeTestEnvironment(nodePath = process.env.NODE_PATH ?? ""): string {
  return JSON.stringify([
    process.versions.node, process.platform, process.arch, process.env.NODE_ENV ?? "test",
    process.env.NODE_OPTIONS ?? "", nodePath, process.env.NODE_PRESERVE_SYMLINKS,
    process.env.NODE_PRESERVE_SYMLINKS_MAIN, process.env.TZ, process.env.CI, process.env.VITEST_TRACE,
  ]);
}

/**
 * A fingerprint of what a package's tests or its typecheck read: its files but `PROSE` and the simulations' traces, and
 * the top of its gen/ (an owner's is mirrored from the root's), the fixtures nested under its test/, the workspace packages it depends on, the lock file
 * and the fuzzing budget. Of a workspace package depended on, only what a dependent can load: not its spec/, Markdown
 * outside fixtures/, tests, drivers, traces or counterexamples, nor the packages nested in it, nor its gen/ unless its
 * scripts or its manifest reach into it, nor what git ignores unless it names it (`dependencyFiles`).
 */
export function testInputs(root: string, mode: TestProfile = "normal", read: Inputs = "tests", options?: { fresh?: boolean }): string | undefined {
  const environment = read === "types" ? "" : nodeTestEnvironment(read === "tests" ? testNodePath(root) : undefined);
  return packageInputs(root, mode, read, environment, options?.fresh);
}

function packageInputs(root: string, mode: TestProfile, read: Inputs, environment: string, fresh?: boolean): string | undefined {
  if (fs.lstatSync(path.join(root, "package.json"), { throwIfNoEntry: false })?.isSymbolicLink()) return undefined;
  const { lock } = packageManager(root);
  if (lock && !fs.lstatSync(lock).isFile()) return undefined;
  const parent = lock && path.dirname(lock);
  const tracked = new Set(NODE_ENVIRONMENT);
  if (read === "tests") {
    const declared = declaredTestEnvironment(root, parent, tracked);
    if (declared === undefined) return undefined;
    if (declared) environment += "\0" + declared;
  }
  const memo = currentCheckMemo();
  const memoKey = memo && !fresh ? `${path.resolve(root)}\0${mode}\0${read}\0${environment}` : undefined;
  if (memoKey && memo!.testInputs.has(memoKey)) return memo!.testInputs.get(memoKey);
  const real = fs.realpathSync(root);
  const boundary = parent ? fs.realpathSync(parent) : testWorkspace(real);
  let workspaces: ReturnType<typeof workspacePackages>;
  const untracked = new Error("untracked workspace dependency");
  try {
    workspaces = workspacePackages(root, (directory) => {
      if (outside(boundary, directory) || fs.lstatSync(path.join(directory, "package.json"), { throwIfNoEntry: false })?.isSymbolicLink()) throw untracked;
    });
  } catch (error) {
    if (error === untracked) return undefined;
    throw error;
  }
  const needsEvaluator = (read === "tests" || read === "driver")
    && packageRunsFormalTools(root, read === "driver" ? "traces" : "tests", workspaces);
  const evaluator = needsEvaluator ? evaluatorIdentity(root) : undefined;
  if (needsEvaluator && !evaluator) return undefined;
  const hash = createHash("sha256").update(JSON.stringify(["tests-v8", read, process.versions.node, process.platform, process.arch, profile(mode), ...evaluator ? [evaluator] : []]));
  hash.update(environment);
  if (parent && path.resolve(root) !== path.resolve(parent)) {
    hash.update(JSON.stringify(["workspace", fileDigestIfExists(path.join(parent, "vibestack.json")), fileDigestIfExists(path.join(parent, "tsconfig.json"))]));
    if (read === "tests" && packageScripts(parent).test === `pnpm --filter ${manifest(root).name} test`) {
      const shared = packageInputs(parent, mode, read, environment, fresh);
      if (!shared) return undefined;
      hash.update(shared);
    }
  }
  const files = new Set<string>(), pending = new Set<string>();
  let linked = false;
  const onSymlink = () => { linked = true; };
  const externalGen = new Set<string>();
  const served = (file: string) => !isTestFile(file) && ![DRIVERS, TRACES, COUNTEREXAMPLES].some((dir) => file.startsWith(`${dir}/`));
  const update = (from: string, file: string, checkGenImport: boolean): boolean => {
    const full = path.join(from, file);
    files.add(full);
    const hasGenImport = (text: string) => /(?:import|export|from|require)[\s\S]{0,80}gen\//.test(text)
      && tsApi().preProcessFile(text, true, true).importedFiles
        .some(({ fileName }) => /^\.\.?\//.test(fileName) && path.posix.join(path.posix.dirname(file), fileName).startsWith("gen/"));
    const entry = statEntry(full, checkGenImport ? hasGenImport : undefined);
    if (!entry) throw new Error(`ENOENT: no such file or directory, open '${full}'`);
    hash.update(`${file}\0${entry.sha}\0`);
    for (const name of entry.externalGen) {
      const dir = path.resolve(path.dirname(full), name);
      if (dir !== path.resolve(from, "gen")) externalGen.add(dir);
    }
    if (!checkGenImport) return false;
    if (entry.genImport === undefined) entry.genImport = hasGenImport(fs.readFileSync(full, "utf8"));
    return entry.genImport;
  };
  if (read === "tests") {
    const extra = workspaceTestFiles(root, parent);
    if (!extra) return undefined;
    if (parent) for (const file of extra) hash.update(JSON.stringify(["workspace-test-input", file, fileDigest(path.join(parent, file))]));
  }
  for (const { directory: from, name } of workspaces) {
    hash.update(JSON.stringify(name));
    const own = name === ".";
    const specDir = loadConfig(from).spec.dir;
    const prose = prosePattern(specDir);
    const lockPath = `${specDir}/lock.json`;
    const reads: Record<Inputs, (file: string) => boolean> = {
      tests: (file) => !prose.test(file) && file !== lockPath && !file.startsWith(`${SIMULATIONS}/`),
      types: (file) => /\.(?:[cm]?[jt]sx?|json|vibex?)$/.test(file) && file !== lockPath && ![TRACES, COUNTEREXAMPLES, SIMULATIONS].some((dir) => file.startsWith(`${dir}/`)),
      driver: (file) => !prose.test(file) && file !== lockPath && !isTestFile(file) && file !== "test/bombadil.ts"
        && ![TRACES, COUNTEREXAMPLES, SIMULATIONS].some((dir) => file.startsWith(`${dir}/`)),
    };
    const keep = (file: string) => reads[read](file) && (own || (served(file) && !file.startsWith(`${specDir}/`) && !file.startsWith("gen/") && (!file.endsWith(".md") || /(?:^|\/)fixtures\//.test(file))));
    const pkg = manifest(from);
    const localInputs = localPackageInputs(from);
    if (localInputs === undefined) return undefined;
    if (localInputs) hash.update(localInputs);
    let gen = own || /(?:^|["/.])gen\//.test(JSON.stringify([pkg.exports, pkg.main, pkg.module, pkg.types]));
    const selected = own ? packageFiles(from, keep, { fixtures: true, onSymlink }) : dependencyFiles(from, keep, onSymlink);
    if (linked) return undefined;
    const command = own && read === "tests" ? String(pkg.scripts?.test ?? "") : "";
    for (const file of selected) {
      if (read !== "types" && SCRIPT.test(file) && (!own || /^tests?\//.test(file) || isTestFile(file)
        || /^(?:vitest|vite)\.config\.|\.(?:schema|contract)\./.test(file) || command.includes(file))) pending.add(path.join(from, file));
      const checkGen = !gen && /\.(?:[cm]?[jt]sx?|vibex?)$/.test(file);
      if (update(from, file, checkGen)) gen = true;
    }
    if (command && !trackedTestCommand(command, files, path.resolve(from))) return undefined;
    const members = gen && fs.existsSync(path.join(from, "gen")) ? fs.readdirSync(path.join(from, "gen"), { withFileTypes: true }) : [];
    if (members.some((e) => e.isSymbolicLink())) return undefined;
    const top = members.filter((e) => e.isFile()).map((e) => `gen/${e.name}`).sort();
    for (const file of top.filter(reads[read])) update(from, file, false);
  }
  for (const dir of [...externalGen].sort()) {
    if (outside(boundary, dir)) return undefined;
    hash.update(JSON.stringify(["imported-gen", path.relative(root, dir)]));
    if (!fs.existsSync(dir)) continue;
    if (fs.realpathSync(dir) !== dir) return undefined;
    const members = fs.readdirSync(dir, { withFileTypes: true });
    if (members.some((e) => e.isSymbolicLink())) return undefined;
    for (const file of members.filter((e) => e.isFile()).map((e) => e.name).sort()) {
      files.add(path.join(dir, file));
      hash.update(JSON.stringify([file, fileDigest(path.join(dir, file))]));
    }
  }
  const enclosing = new Set<string>();
  if (pending.size && !fs.existsSync(path.join(real, "package.json"))) {
    for (let dir = real; dir !== path.dirname(dir); dir = path.dirname(dir)) {
      if (fs.lstatSync(path.join(dir, "package.json"), { throwIfNoEntry: false })?.isFile()) {
        for (const file of packageFiles(dir, (name) => SCRIPT.test(name) || name.endsWith(".json"), { onSymlink })) {
          const absolute = path.join(dir, file);
          enclosing.add(absolute);
          hash.update(JSON.stringify(["enclosing-package", file, fileDigest(absolute)]));
        }
        if (linked) return undefined;
        break;
      }
      if (fs.existsSync(path.join(dir, "vibestack.json"))) break;
    }
  }
  if (!trackedScripts(real, files, pending, tracked, externalGen, enclosing)) return undefined;
  if (lock) hash.update(lockSliceDigest(lock, workspaces.map((w) => w.directory)));
  const result = hash.digest("hex");
  if (memoKey) memo!.testInputs.set(memoKey, result);
  return result;
}

/** A successful complete Node test run, also restored by the Turbo test task. */
export const testReceipt = (root: string, mode: TestProfile = "normal") => path.join(root, ".cache", `test-result-${mode}.json`);

/** A successful sharded Node test run receipt for shard `index` of `count`. */
export const testShardReceipt = (root: string, mode: TestProfile, index: number, count: number) =>
  path.join(root, ".cache", `test-result-${mode}-shard-${index}-of-${count}.json`);

/** True when either an unsharded test receipt or a complete 1..count set of sharded receipts matches `fingerprint`. */
export function hasCompleteTestReceipt(root: string, mode: TestProfile, fingerprint: string): boolean {
  try {
    const data = JSON.parse(fs.readFileSync(testReceipt(root, mode), "utf8")) as { fingerprint?: unknown; shard?: unknown };
    if (data.fingerprint === fingerprint && data.shard === undefined) return true;
  } catch { /* check sharded receipts below */ }
  const cacheDir = path.join(root, ".cache");
  let files: string[];
  try { files = fs.readdirSync(cacheDir); } catch { return false; }
  const prefix = `test-result-${mode}-shard-`;
  const shardPattern = new RegExp(`^${escapeRegex(prefix)}(\\d+)-of-(\\d+)\\.json$`);
  const matchedByCount = new Map<number, Set<number>>();
  for (const file of files) {
    const m = shardPattern.exec(file);
    if (!m) continue;
    const index = Number(m[1]);
    const count = Number(m[2]);
    if (!Number.isInteger(index) || !Number.isInteger(count) || count < 1 || index < 1 || index > count) continue;
    try {
      const data = JSON.parse(fs.readFileSync(path.join(cacheDir, file), "utf8")) as {
        fingerprint?: unknown;
        shard?: { index?: unknown; count?: unknown };
      };
      if (data.fingerprint !== fingerprint || data.shard?.index !== index || data.shard?.count !== count) continue;
      let seen = matchedByCount.get(count);
      if (!seen) { seen = new Set(); matchedByCount.set(count, seen); }
      seen.add(index);
      if (seen.size === count) return true;
    } catch { /* ignore unreadable shard receipt */ }
  }
  return false;
}

/** A successful typecheck receipt written by a standalone typecheck task (e.g. Turbo `typecheck`). */
export const typecheckReceipt = (root: string, compiler: "vibelang" | "tsc" = "vibelang") =>
  path.join(root, ".cache", `typecheck-result-${compiler}.json`);

export function writeTypecheckReceipt(root: string, compiler: "vibelang" | "tsc" = "vibelang", readFiles?: readonly string[]): boolean {
  const inputs = testInputs(root, "normal", "types");
  if (inputs === undefined) return false;
  const snapshot = configuredSnapshot(root);
  const configured: [string, string][] = snapshot.files.map((file) => [path.relative(root, file), fileDigestIfExists(file)]);
  const read: [string, string][] | undefined = readFiles?.map((file) => [path.relative(root, file), fileDigestIfExists(file)]);
  writeWhole(typecheckReceipt(root, compiler), JSON.stringify({
    format: "typecheck-receipt-v1",
    compiler,
    fingerprint: inputs,
    configured,
    ...(read ? { read } : {}),
    safeSkip: snapshot.safeSkip,
  }));
  return true;
}

export function readValidTypecheckReceipt(
  root: string,
  compiler: "vibelang" | "tsc",
  inputs: string,
): { safeSkip: boolean; configuredFiles: string[] } | undefined {
  try {
    const raw = JSON.parse(fs.readFileSync(typecheckReceipt(root, compiler), "utf8")) as {
      format?: unknown;
      compiler?: unknown;
      fingerprint?: unknown;
      configured?: unknown;
      read?: unknown;
      safeSkip?: unknown;
    };
    if (raw.format !== "typecheck-receipt-v1" || raw.compiler !== compiler || raw.fingerprint !== inputs || !Array.isArray(raw.configured)) {
      return undefined;
    }
    const saved: [string, string][] = [];
    for (const item of raw.configured) {
      if (!Array.isArray(item) || item.length !== 2 || typeof item[0] !== "string" || typeof item[1] !== "string") return undefined;
      saved.push([item[0], item[1]]);
    }
    if (raw.read !== undefined) {
      if (!Array.isArray(raw.read)) return undefined;
      for (const item of raw.read) {
        if (!Array.isArray(item) || item.length !== 2 || typeof item[0] !== "string" || typeof item[1] !== "string") return undefined;
        if (fileDigestIfExists(path.join(root, item[0])) !== item[1]) return undefined;
      }
    }
    const snapshot = configuredSnapshot(root);
    const current: [string, string][] = snapshot.files.map((file) => [path.relative(root, file), fileDigestIfExists(file)]);
    if (saved.length !== current.length) return undefined;
    for (let i = 0; i < saved.length; i++) {
      if (saved[i]![0] !== current[i]![0] || saved[i]![1] !== current[i]![1]) return undefined;
    }
    return { safeSkip: snapshot.safeSkip && raw.safeSkip === true, configuredFiles: snapshot.files };
  } catch {
    return undefined;
  }
}

const specDirContext = new AsyncLocalStorage<string>();
export const withSpecDir = <T>(specDir: string, run: () => T): T => specDirContext.run(specDir, run);

const QUOTED_HEADING = /((?:[^"\\]|\\(?:["\\]|(?!["\\]))|"(?=[^\s"';),`])[^"]*")+\\?)"/.source;
const quotedHeading = new RegExp("^" + QUOTED_HEADING);
const citationMatchers = new Map<string, { prefix: RegExp; test: RegExp }>();
function citationMatcher(specDir: string) {
  let entry = citationMatchers.get(specDir);
  if (!entry) {
    const source = `(?<![\\w/.-])(${escapeRegex(specDir)}\\/${CITED_SPEC_PATH}), "`;
    entry = { prefix: new RegExp(source, "g"), test: new RegExp(source + QUOTED_HEADING) };
    citationMatchers.set(specDir, entry);
  }
  return entry;
}

class ActiveCitationRegExp extends RegExp {
  constructor() {
    super(citationMatcher("spec").test.source);
  }
  override test(input: string): boolean {
    return citationMatcher(specDirContext.getStore() ?? "spec").test.test(input);
  }
}

/** Where code cites a story or rule (AGENTS.md, "Tests"). */
export const HAS_CITATION: RegExp = new ActiveCitationRegExp();
/** A citation of `heading` in `spec`; `at` is `file:line`, a path from the checking root. */
export interface Citation { at: string; spec: string; heading: string; literalHeading?: string }
export const citationHeading = (row: Citation, targets?: Pick<ReadonlySet<string>, "has">) =>
  row.literalHeading && (!targets || targets.has(row.spec + "\0" + row.literalHeading)) ? row.literalHeading : row.heading;
export const citationKey = (row: Citation) => row.spec + "\0" + citationHeading(row);
type CitationRange = [from: number, to: number, title?: boolean];
function scriptCitationRanges(file: string, text: string, script?: ScriptRegistration): CitationRange[] {
  const tokens = script?.tokens ?? tokenize(text, file);
  if (!tokens) return [];
  const titles = new Set<number>();
  if (script || isTestFile(file)) {
    for (const { open } of script?.blocks ?? scriptTests(tokens).blocks) {
      if (/^['"\x60]/.test(tokens[open + 1]?.text ?? "")) titles.add(open + 1);
    }
  }
  const ranges: CitationRange[] = [];
  let last = 0;
  for (const [index, token] of tokens.entries()) {
    if (token.start > last) ranges.push([last, token.start]);
    if (titles.has(index)) ranges.push([token.start, token.start + token.text.length, true]);
    last = token.start + token.text.length;
  }
  if (last < text.length) ranges.push([last, text.length]);
  return ranges;
}

function unescapeTitle(raw: string) {
  const ts = tsApi();
  const scanner = ts.createScanner(ts.ScriptTarget.Latest, true);
  const shifts: { at: number; width: number; continuation: boolean }[] = [];
  let width = 0;
  const text = raw.replace(/\\(?:u\{[\da-fA-F]+\}|u[\da-fA-F]{4}|x[\da-fA-F]{2}|\r\n|[\s\S])/g, (escape: string, at: number) => {
    scanner.setText('"' + escape + '"');
    scanner.scan();
    const value = scanner.getTokenValue();
    width += escape.length - value.length;
    shifts.push({ at: at + escape.length - width, width, continuation: value === "" });
    return value;
  });
  function offset(index: number, edge: "start" | "end") {
    const shift = shifts.findLast(({ at, continuation }) => at < index || at === index && (!continuation || edge === "start"));
    return index + (shift?.width ?? 0);
  }
  return { text, offset };
}

export function jvmSource(text: string) {
  const comments: CitationRange[] = [];
  const code = text.replace(/"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (part: string, at: number) => {
    if (part.startsWith("/")) comments.push([at, at + part.length]);
    return part.replace(/[^\r\n]/g, " ");
  });
  return { comments, code };
}

function citationMatches(file: string, text: string, specDir: string, includeDocs: boolean, script?: ScriptRegistration) {
  const found: { start: number; end: number; citation: Citation }[] = [];
  if (!text.includes(specDir + "/")) return found;
  let ranges: CitationRange[];
  if (file.endsWith(".rs")) ranges = rustLex(text).comments;
  else if (/\.(?:java|kt)$/.test(file)) ranges = jvmSource(text).comments;
  else if (file.endsWith(".py")) {
    const { comments, docstrings } = scanPythonLines(text.split("\n"));
    ranges = includeDocs ? [...comments, ...docstrings].sort(([a], [b]) => a - b) : comments;
  } else if (/\.(?:[cm]?[jt]sx?|vibex?)$/i.test(file)) ranges = scriptCitationRanges(file, text, script);
  else ranges = [[0, text.length]];
  const pattern = citationMatcher(specDir).prefix;
  let line = 1;
  let pos = 0;
  for (const [from, to, title] of ranges) {
    const part = text.slice(from, to);
    if (!part.includes(specDir + "/")) continue;
    const decoded = title && part.includes("\\") ? unescapeTitle(part) : undefined;
    for (const row of (decoded?.text ?? part).matchAll(/[^\n]+/g)) {
      const prefixes = [...row[0].matchAll(pattern)];
      for (const [i, match] of prefixes.entries()) {
        const offset = match.index + match[0].length;
        const quoted = quotedHeading.exec(row[0].slice(offset, prefixes[i + 1]?.index));
        if (!quoted) continue;
        const index = row.index + match.index;
        const limit = row.index + offset + quoted[0].length;
        const start = from + (decoded?.offset(index, "start") ?? index);
        const end = from + (decoded?.offset(limit, "end") ?? limit);
        while (pos < start) if (text[pos++] === "\n") line++;
        const literalHeading = quoted[1];
        const heading = literalHeading.replace(/\\(["\\])/g, "$1");
        found.push({ start, end, citation: { at: file + ":" + line, spec: match[1], heading, ...(heading === literalHeading ? {} : { literalHeading }) } });
      }
    }
  }
  return found;
}

export function fileCitationSpans(file: string, text: string, specDir: string, script?: ScriptRegistration) {
  return citationMatches(file, text, specDir, false, script);
}

export function fileCitations(file: string, text: string, specDir = specDirContext.getStore() ?? "spec"): Citation[] {
  return citationMatches(file, text, specDir, true).map(({ citation }) => citation);
}
export function cachedFileCitations(displayFile: string, absFile: string, specDir = specDirContext.getStore() ?? "spec"): Citation[] {
  const stat = fs.statSync(absFile, { bigint: true, throwIfNoEntry: false });
  if (!stat) return [];
  const at = heldStamp(stat);
  const cacheKey = `${absFile}\0${specDir}\0${displayFile}`;
  const cached = citationsCache.get(cacheKey);
  if (cached && cached.stamp === at) {
    putBounded(citationsCache, CITATIONS_CACHE_LIMIT, cacheKey, cached);
    return cached.items;
  }
  const { text } = readFileWithDigest(absFile);
  const items = fileCitations(displayFile, text, specDir);
  if (at !== undefined) putBounded(citationsCache, CITATIONS_CACHE_LIMIT, cacheKey, { stamp: at, items });
  return items;
}

/** Every citation in the code of `dirs`, which are `codeDirs` (all of them unless given): an owner cites as the root does. */
export const citations = (root: string, dirs = codeDirs(root)): Citation[] => {
  const specDir = loadConfig(root).spec.dir;
  return dirs.flatMap((dir) => packageCode(path.join(root, dir))
    .flatMap((f) => cachedFileCitations(dir + f, path.join(root, dir, f), specDir)));
};

export function citationTargets(specs: readonly Pick<Spec, "file" | "stories" | "rules">[]) {
  const valid = new Map<string, string[]>();
  const add = (spec: string, title: string, key: string) => {
    const target = spec + "\0" + title;
    const keys = valid.get(target) ?? [];
    keys.push(key);
    valid.set(target, keys);
  };
  for (const s of specs) {
    for (const t of s.stories) add(s.file, t.title, t.title);
    for (const r of s.rules) {
      add(s.file, heading(r), r.key);
      add(s.file, r.key, r.key);
    }
  }
  return valid;
}

export function missingCitations(specs: Spec[], found: Citation[]): string[] {
  const valid = citationTargets(specs);
  const issues: string[] = [];
  for (const c of found) {
    const title = citationHeading(c, valid);
    const keys = valid.get(c.spec + "\0" + title);
    const citation = c.at + "  " + c.spec + ', "' + title + '"';
    if (!keys) issues.push(citation);
    else if (keys.length > 1) issues.push(citation + " is ambiguous. Cite the full heading " + keys.map((key) => JSON.stringify(key)).join(" or "));
  }
  return issues;
}
/** Every citation in a package's code whose heading is no story or rule of that spec, as `file:line  citation`. */
export const danglingCitations = (root: string, specs: Spec[], dir = ""): string[] => missingCitations(specs, citations(root, [dir]));

/** A directory no stage reads in a package: build output, dependencies, saved explorations and hidden directories. */
export const UNREAD = /^(node_modules|dist|build|out|coverage|storybook-static|__traces__|__screenshots__|target|__pycache__|cache|broadcast|\..*)$/;

/**
 * A package's files under `dir` that `keep` accepts, as paths from it: not gen/, build output, dependencies, hidden
 * directories (such as `.cache/`), `.DS_Store` or the worktree registry, nor the packages nested in it, which are checked on their own, except,
 * with `fixtures`, those under a test/ directory, which its tests read; and in no directory `enters` refuses.
 */
export function packageFiles(root: string, keep: (file: string) => boolean,
  { dir = "", fixtures = false, enters = () => true, onSymlink }: { dir?: string; fixtures?: boolean; enters?: (dir: string) => boolean; onSymlink?: (file: string) => void } = {}): string[] {
  const out: string[] = [];
  let declaredOwners: Set<string> | undefined;
  let specDir = "spec";
  if (fs.existsSync(path.join(root, "vibestack.json")) || fs.existsSync(path.join(root, "package.json"))) {
    try {
      const cfg = loadConfig(root);
      specDir = cfg.spec.dir;
      const owners = Object.values(cfg.spec.owners).filter(Boolean);
      if (owners.length) declaredOwners = new Set(owners);
    } catch { /* ignore invalid config during raw file walks */ }
  }
  const cargoMembers = cargoWorkspaceMemberDirs(root);
  const walk = (current: string) => {
    for (const e of fs.readdirSync(path.join(root, current), { withFileTypes: true })) {
      const rel = current ? `${current}/${e.name}` : e.name;
      if (e.name === ".git" || e.name === ".DS_Store" || e.name.startsWith(REGISTRY)) continue;
      if (e.isFile()) {
        if (keep(rel)) out.push(rel);
        continue;
      }
      if (e.isSymbolicLink() && (!UNREAD.test(e.name) || e.name.startsWith(".env"))) onSymlink?.(rel);
      if (!e.isDirectory() || UNREAD.test(e.name)) continue;
      if (rel === "gen") continue;
      const isDeclared = Boolean(declaredOwners?.has(rel));
      const isCargoMember = cargoMembers.has(rel) && !isDeclared && !fs.existsSync(path.join(root, rel, specDir));
      const nested = isDeclared || (!isCargoMember && OWNER_MANIFEST_FILES.some((file) => fs.existsSync(path.join(root, rel, file))));
      const skip = nested && (e.name === "gen" || !fixtures || !/(?:^|\/)test\//.test(rel));
      if (!skip && enters(rel)) walk(rel);
    }
  };
  walk(dir);
  return out.sort();
}
export const CODE_EXT = /\.(?:[cm]?[jt]sx?|vibex?|rs|py|sol|swift|kt|java)$/;
const isCodeFile = (file: string) => CODE_EXT.test(file) && !SIDECAR.test(file) && !/(?:^|\/)generated\/stories\//.test(file);
export function packageCode(root: string): string[] {
  const tools = path.relative(fs.realpathSync.native(root), import.meta.dirname).split(path.sep).join("/");
  return packageFiles(root, isCodeFile, { enters: (dir) => dir !== tools });
}

export function findGitTopLevel(root: string): string | undefined {
  let dir: string;
  try { dir = fs.realpathSync(path.resolve(root)); } catch { dir = path.resolve(root); }
  for (;;) {
    if (fs.lstatSync(path.join(dir, ".git"), { throwIfNoEntry: false })) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return undefined;
    dir = parent;
  }
}

/** What git ignores and does not track in a package, as paths from it, a directory's ending in "/": nothing outside a repository. */
function gitIgnored(root: string): Set<string> {
  const memo = currentCheckMemo();
  const resolved = path.resolve(root);
  if (memo) {
    const cached = memo.gitIgnored.get(resolved);
    if (cached) return cached;
  }
  const gitTop = findGitTopLevel(resolved);
  if (!gitTop) {
    const empty = new Set<string>();
    memo?.gitIgnored.set(resolved, empty);
    return empty;
  }
  if (memo) {
    let realRoot: string;
    try { realRoot = fs.realpathSync(resolved); } catch { realRoot = resolved; }
    const rel = path.relative(gitTop, realRoot).split(path.sep).join("/");
    let repoMap = memo.gitRepoIgnored.get(gitTop);
    if (!repoMap) {
      const listed = spawnSync("git", ["ls-files", "-z", "--others", "--ignored", "--exclude-standard", "--directory"], { cwd: gitTop, encoding: "utf8", maxBuffer: 1 << 28 });
      const entries = listed.status === 0 ? listed.stdout.split("\0").filter((entry) => entry && entry !== "./" && !entry.startsWith("../")) : [];
      repoMap = new Map([["", entries]]);
      memo.gitRepoIgnored.set(gitTop, repoMap);
    }
    const allEntries = repoMap.get("")!;
    if (!rel) {
      const result = new Set(allEntries);
      memo.gitIgnored.set(resolved, result);
      return result;
    }
    const prefix = `${rel}/`;
    const ancestorCollapsed = allEntries.some((entry) => entry.endsWith("/") && (prefix === entry || prefix.startsWith(entry)));
    if (!ancestorCollapsed) {
      const scoped = new Set<string>();
      for (const entry of allEntries) {
        if (entry.startsWith(prefix)) scoped.add(entry.slice(prefix.length));
      }
      memo.gitIgnored.set(resolved, scoped);
      return scoped;
    }
  }
  const listed = spawnSync("git", ["ls-files", "-z", "--others", "--ignored", "--exclude-standard", "--directory"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });
  const ignored = new Set(listed.status === 0 ? listed.stdout.split("\0").filter((entry) => entry && entry !== "./" && !entry.startsWith("../")) : []);
  memo?.gitIgnored.set(resolved, ignored);
  return ignored;
}

/** A file that may name what else is loaded: a script, a style sheet, a page or a configuration. */
export const NAMES_PATHS = /\.(?:[cm]?[jt]sx?|vibex?|css|html?|json)$/;
/** A word of a path, pattern, string or comment: what lies between separators, slashes and quotes. */
const WORD = /[^\s"'`()[\]{}<>,;:=+|&!?#\\/]+/g;
/** A name as code may write it, without what follows its first dot: `made` for `made.ts`, `made.js` or `made.d.ts`. */
const stem = (name: string) => name.replace(/(?<=.)\..*$/, "");
/** The names a file writes: each word's `stem`, and what precedes the first wildcard of a word that has one before it. */
interface Names { stems: string[]; prefixes: string[] }

/** The names a file writes, remembered while it holds the bytes they were read from. */
function namesIn(file: string): Names {
  const stat = fs.statSync(file, { bigint: true, throwIfNoEntry: false });
  const at = stat ? heldStamp(stat) : undefined;
  if (at !== undefined) {
    const cached = namesCache.get(file);
    if (cached && cached.stamp === at) {
      putBounded(namesCache, NAMES_CACHE_LIMIT, file, cached);
      return cached.names;
    }
  }
  const { text } = readFileWithDigest(file);
  const names = extractNamesFromText(text);
  if (at !== undefined) putBounded(namesCache, NAMES_CACHE_LIMIT, file, { stamp: at, names });
  return names;
}

/**
 * Of a workspace package depended on, the files `keep` accepts (`packageFiles`) that a dependent can reach: those git
 * tracks or does not ignore, and each it ignores whose outermost ignored file or directory its manifest, or a file
 * reached, names anywhere as a word, with any suffix: `./made.js` names an ignored `made.ts`, and an export of
 * `./generated/tokens.css`, a template `${dir}/generated/${name}.json` or `gen*` names all of `generated/`. A pattern
 * such as `**\/*.json` names nothing, so captures and build output that the package never names stay out, and an
 * ignored directory is listed only once it is named.
 */
export function dependencyFiles(root: string, keep: (file: string) => boolean, onSymlink?: (file: string) => void): string[] {
  const ignored = gitIgnored(root);
  const unnamed = new Map<string, () => string[]>();
  const enters = (dir: string) => {
    if (!ignored.has(`${dir}/`)) return true;
    unnamed.set(dir, () => packageFiles(root, keep, { dir, onSymlink }));
    return false;
  };
  const reached = new Set<string>();
  for (const file of packageFiles(root, keep, { enters, onSymlink })) {
    if (ignored.has(file)) unnamed.set(file, () => [file]);
    else reached.add(file);
  }
  if (!unnamed.size) return [...reached];
  const stems = new Set<string>();
  const prefixes = new Set<string>();
  const scan = (file: string) => {
    const names = namesIn(path.join(root, file));
    for (const name of names.stems) stems.add(name);
    for (const prefix of names.prefixes) prefixes.add(prefix);
  };
  for (const file of new Set(["package.json", ...reached])) if (NAMES_PATHS.test(file) && fs.existsSync(path.join(root, file))) scan(file);
  for (let found = true; found;) {
    found = false;
    for (const [entry, under] of unnamed) {
      const name = path.posix.basename(entry);
      if (!stems.has(stem(name)) && ![...prefixes].some((prefix) => name.startsWith(prefix))) continue;
      unnamed.delete(entry);
      found = true;
      for (const file of under()) {
        reached.add(file);
        if (NAMES_PATHS.test(file)) scan(file);
      }
    }
  }
  return [...reached].sort();
}

const TEST_FILE_PATTERNS = [
  /^(?!.*\btests?\/drivers\/).*\.(?:spec|test)\.(?:[cm]?[jt]sx?|vibex?)$/,
  /^test\/(?!drivers\/).*\.test\.[^/.]+$/,
  /^(?:.*\/)?tests\/.*\.rs$/,
  /^(?:.*\/)?[^/]+_test\.rs$/,
  /^(?:.*\/)?tests?\/(?:.*\/)?(?:test_[^/]+\.py|[^/]+_test\.py)$/,
  /^(?:.*\/)?tests?\/.*\.t\.sol$/,
  /^(?:.*\/)?Tests\/.*Tests\.swift$/,
  /^(?:.*\/)?src\/(?:test|androidTest)\/.*Test\.kt$/,
] as const;

/** A test of a package across supported targets, excluding conformance drivers. */
export const isTestFile = (file: string) => !/(?:^|\/)generated\/stories\//.test(file) && TEST_FILE_PATTERNS.some((pattern) => pattern.test(file));

/** Where a package keeps its drivers, the traces they replay and the counterexamples the simulator found (SPEC.md, "Conformance"). */
export const TRACES = "test/traces", DRIVERS = "test/drivers", COUNTEREXAMPLES = "test/counterexamples";
/** Where Quint writes the traces of the simulations a check ran. */
export const SIMULATIONS = "gen/traces";

/** A token of a script, and how many brackets it sits in. */
interface Token { text: string; pos: number; start: number; depth: number; fresh: boolean }
const JSX_FILE = /\.(?:[cm]?[jt]sx|vibex)$/i;

function hasLineBreak(text: string, from: number, to: number): boolean {
  for (let i = from; i < to; i++) {
    const code = text.charCodeAt(i);
    if (code === 10 || code === 13) return true;
  }
  return false;
}

function tokenizeJsx(text: string): Token[] | undefined {
  const ts = tsApi();
  const K = ts.SyntaxKind;
  const source = ts.createSourceFile("file.tsx", text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX);
  const out: Token[] = [];
  const open: boolean[] = [];
  let balanced = true;
  const walk = (node: TS.Node) => {
    if (!balanced || ts.isJSDoc(node)) return;
    const children = node.getChildren(source);
    if (children.length) {
      for (const child of children) walk(child);
      return;
    }
    const kind = node.kind;
    if (kind === K.EndOfFileToken || kind === K.JsxTextAllWhiteSpaces) return;
    const pos = node.getFullStart();
    const start = node.getStart(source);
    const tokenText = text.slice(start, node.end);
    if (!tokenText) return;
    if (kind === K.CloseParenToken || kind === K.CloseBracketToken || kind === K.CloseBraceToken || kind === K.TemplateTail) {
      if (!open.length) { balanced = false; return; }
      open.pop();
    }
    out.push({ text: tokenText, pos, start, depth: open.length, fresh: hasLineBreak(text, pos, start) });
    if (kind === K.OpenParenToken || kind === K.OpenBracketToken || kind === K.OpenBraceToken || kind === K.TemplateHead) open.push(kind === K.TemplateHead);
  };
  walk(source);
  return balanced && !open.length ? out : undefined;
}

/** A script's tokens, or nothing if its brackets do not balance; TypeScript's scanner reads VibeLang's too. */
export function tokenize(text: string, file?: string): Token[] | undefined {
  if (file !== undefined && JSX_FILE.test(file)) return tokenizeJsx(text);
  const K = tsApi().SyntaxKind;
  const scanner = tsApi().createScanner(tsApi().ScriptTarget.Latest, true, tsApi().LanguageVariant.Standard, text);
  const out: Token[] = [];
  const open: boolean[] = []; // each bracket that is open: true for a template's `${`
  for (let kind = scanner.scan(); kind !== K.EndOfFileToken; kind = scanner.scan()) {
    // A slash after a value divides; anywhere else it starts a regular expression.
    const last = out.at(-1)?.text ?? "";
    const dividesAfter = (/[\w$)\]}'"`]$/.test(last) && !/^(?:return|typeof|instanceof|in|of|new|delete|void|throw|case|do|else|yield|await|default)$/.test(last))
      || last === "++" || last === "--";
    if ((kind === K.SlashToken || kind === K.SlashEqualsToken) && !dividesAfter)
      kind = scanner.reScanSlashToken();
    if (kind === K.CloseBraceToken && open.at(-1)) kind = scanner.reScanTemplateToken(false);
    if (kind === K.CloseParenToken || kind === K.CloseBracketToken || kind === K.CloseBraceToken || kind === K.TemplateTail) {
      if (!open.length) return undefined;
      open.pop();
    }
    out.push({ text: scanner.getTokenText(), pos: scanner.getTokenFullStart(), start: scanner.getTokenStart(), depth: open.length, fresh: scanner.hasPrecedingLineBreak() });
    if (kind === K.OpenParenToken || kind === K.OpenBracketToken || kind === K.OpenBraceToken || kind === K.TemplateHead) open.push(kind === K.TemplateHead);
  }
  return open.length ? undefined : out;
}

/** The package manager a package declares, or whose lock file sits in it or a directory above it, up to the repository or workspace root. */
export function packageManager(root: string): { name: string; lock?: string } {
  const memo = currentCheckMemo();
  const resolved = path.resolve(root);
  const cached = memo?.packageManagers.get(resolved);
  if (cached) return cached;
  const locks: Record<string, string> = { "pnpm-lock.yaml": "pnpm", "bun.lock": "bun", "bun.lockb": "bun", "yarn.lock": "yarn", "package-lock.json": "npm" };
  let declared: string | undefined;
  let result: { name: string; lock?: string };
  for (let dir = resolved; ; dir = path.dirname(dir)) {
    const pkg = manifest(dir);
    declared ??= pkg.packageManager?.split("@")[0];
    const lock = Object.keys(locks).find((f) => fs.existsSync(path.join(dir, f)));
    if (lock) { result = { name: declared ?? locks[lock], lock: path.join(dir, lock) }; break; }
    if (pkg.workspaces || fs.existsSync(path.join(dir, "pnpm-workspace.yaml")) || fs.existsSync(path.join(dir, ".git")) || path.dirname(dir) === dir) { result = { name: declared ?? "npm" }; break; }
  }
  memo?.packageManagers.set(resolved, result);
  return result;
}

/** Read raw `[package] name` (preserving hyphens) from a `Cargo.toml` file. */
export function readRawCargoPackageName(cargoTomlPath: string): string | undefined {
  if (!fs.existsSync(cargoTomlPath)) return undefined;
  try {
    const text = fs.readFileSync(cargoTomlPath, "utf8");
    let inPkg = false;
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.replace(/#.*$/, "").trim();
      if (!line) continue;
      if (line.startsWith("[")) {
        inPkg = /^\[package\]$/i.test(line);
        continue;
      }
      if (!inPkg) continue;
      const match = /^name\s*=\s*["']([^"']+)["']/.exec(line);
      if (match?.[1]?.trim()) return match[1].trim();
    }
  } catch { /* ignore unreadable Cargo.toml */ }
  return undefined;
}

/** Read `[package] name` from a Cargo.toml file, normalized to Rust's underscore crate identifier. */
export function readCargoPackageName(cargoTomlPath: string): string | undefined {
  return readRawCargoPackageName(cargoTomlPath)?.replaceAll("-", "_");
}

export { scanPythonTestDefs } from "./testing/python-evidence.ts";

/** Discover Cargo workspace member relative directories under `ownerRoot` (expanding globs and excludes safely). */
export function discoverCargoWorkspaceMembers(
  ownerRoot: string,
  options?: {
    readonly excludeDirs?: ReadonlySet<string>;
    readonly dirPrefix?: string;
    readonly skipWithSpec?: boolean;
    readonly includeGen?: boolean;
    readonly requireCargoToml?: boolean;
    readonly manifestPath?: string;
  },
): string[] {
  const cargoPath = options?.manifestPath ?? path.join(ownerRoot, "Cargo.toml");
  if (!fs.existsSync(cargoPath)) return [];
  let cargoText: string;
  try {
    cargoText = fs.readFileSync(cargoPath, "utf8");
  } catch {
    return [];
  }
  const members = parseTomlStringArray(cargoText, /^\[workspace\]$/i, "members");
  if (members.length === 0) return [];
  const normRel = (rel: string) => rel.trim().replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/\/+$/, "");
  const excluded = new Set<string>();
  for (const rawEx of parseTomlStringArray(cargoText, /^\[workspace\]$/i, "exclude")) {
    const normEx = normRel(rawEx);
    if (normEx) excluded.add(normEx);
    for (const hit of expandWorkspacePattern(ownerRoot, rawEx)) excluded.add(hit);
  }
  const dirPrefix = options?.dirPrefix ?? "";
  const excludeDirs = options?.excludeDirs;
  const skipWithSpec = options?.skipWithSpec ?? false;
  const includeGen = options?.includeGen ?? false;
  const requireCargoToml = options?.requireCargoToml ?? false;
  const rootAbs = path.resolve(ownerRoot);

  const out: string[] = [];
  const addCandidate = (norm: string, fromGlob: boolean): void => {
    if (!norm || (!includeGen && norm === "gen") || excluded.has(norm)) return;
    const repoRel = dirPrefix ? `${dirPrefix}${norm}` : norm;
    if (excludeDirs && (excludeDirs.has(repoRel) || excludeDirs.has(norm))) return;
    const abs = norm === "." ? rootAbs : path.resolve(rootAbs, norm);
    const relCheck = path.relative(rootAbs, abs);
    if (relCheck === ".." || relCheck.startsWith(`..${path.sep}`) || path.isAbsolute(relCheck)) return;
    if (!fs.statSync(abs, { throwIfNoEntry: false })?.isDirectory()) return;
    if ((fromGlob || requireCargoToml) && !fs.existsSync(path.join(abs, "Cargo.toml"))) return;
    if (skipWithSpec && fs.existsSync(path.join(abs, "spec"))) return;
    out.push(norm);
  };

  for (const rawPattern of members) {
    const fromGlob = rawPattern.includes("*");
    for (const hit of expandWorkspacePattern(ownerRoot, rawPattern)) {
      addCandidate(hit, fromGlob);
    }
  }
  return [...new Set(out)].sort();
}

/** Find the 1-based closing line of a `{ ... }` block starting at 0-based `startIdx`, ignoring strings and comments. */
export function findCodeBraceBlockEnd(lines: readonly string[], startIdx: number, ext = ".rs"): number {
  let depth = 0;
  let opened = false;
  let blockCommentDepth = 0;
  let inTripleQuote = false;
  let rawHashes = -1;
  const isRust = ext === ".rs";
  const supportsTriple = ext === ".swift" || ext === ".kt" || ext === ".java";

  for (let i = startIdx; i < lines.length; i += 1) {
    const line = lines[i]!;
    let k = 0;
    while (k < line.length) {
      const ch = line[k]!;
      const next = line[k + 1];

      if (blockCommentDepth > 0) {
        if (isRust && ch === "/" && next === "*") { blockCommentDepth += 1; k += 2; continue; }
        if (ch === "*" && next === "/") { blockCommentDepth -= 1; k += 2; continue; }
        k += 1;
        continue;
      }
      if (rawHashes >= 0) {
        if (ch === '"') {
          let matched = 0;
          while (matched < rawHashes && line[k + 1 + matched] === "#") matched += 1;
          if (matched === rawHashes) {
            rawHashes = -1;
            k += 1 + rawHashes;
            continue;
          }
        }
        k += 1;
        continue;
      }
      if (inTripleQuote) {
        if (ch === '"' && next === '"' && line[k + 2] === '"') {
          inTripleQuote = false;
          k += 3;
          continue;
        }
        k += 1;
        continue;
      }
      if (ch === "/" && next === "/") break;
      if (ch === "/" && next === "*") {
        blockCommentDepth = 1;
        k += 2;
        continue;
      }
      if (supportsTriple && ch === '"' && next === '"' && line[k + 2] === '"') {
        inTripleQuote = true;
        k += 3;
        continue;
      }
      if (isRust && (ch === "r" || (ch === "b" && next === "r"))) {
        const prefixLen = ch === "b" ? 2 : 1;
        const prev = k > 0 ? line[k - 1]! : " ";
        if (!/[A-Za-z0-9_]/.test(prev)) {
          let h = 0;
          while (line[k + prefixLen + h] === "#") h += 1;
          if (line[k + prefixLen + h] === '"') {
            rawHashes = h;
            k += prefixLen + h + 1;
            continue;
          }
        }
      }
      if (ch === '"') {
        k += 1;
        while (k < line.length) {
          if (line[k] === "\\") { k += 2; continue; }
          if (line[k] === '"') { k += 1; break; }
          k += 1;
        }
        continue;
      }
      if (ch === "'") {
        if (isRust) {
          if (next === "\\" && k + 2 < line.length) {
            let end = k + 3;
            while (end < line.length && line[end] !== "'" && end - k < 12) end += 1;
            if (line[end] === "'") { k = end + 1; continue; }
          } else if (next !== undefined && next !== "'" && line[k + 2] === "'") {
            k += 3;
            continue;
          }
        } else {
          k += 1;
          while (k < line.length) {
            if (line[k] === "\\") { k += 2; continue; }
            if (line[k] === "'") { k += 1; break; }
            k += 1;
          }
          continue;
        }
      }
      if (ch === "{") {
        depth += 1;
        opened = true;
      } else if (ch === "}") {
        depth -= 1;
        if (opened && depth <= 0) return i + 1;
      }
      k += 1;
    }
  }
  return lines.length;
}

interface RustTestSpan {
  name: string;
  startLine: number;
  attrLine: number;
  endLine: number;
  inactive?: boolean;
}

export function scanRustTestFns(lines: readonly string[], code: readonly string[] = rustLex(lines.join("\n")).code): RustTestSpan[] {
  const fns: RustTestSpan[] = [];
  const disabled = /#\s*\[\s*(?:ignore\b|cfg_attr\s*\(\s*test\s*,\s*ignore\b|cfg\s*\(\s*(?:any\s*\(\s*\)|not\s*\(\s*test\s*\))\s*\))/;
  const source = code.join("\n");
  const annotated = /(?:^|(?<=\{))[ \t]*((?:#\s*!?\s*\[(?:[^[\]]|\[[^\]]*\])*\]\s*)+)(?:pub(?:\([^)]*\))?\s+)?(?:async\s+)?fn\s+([A-Za-z_]\w*)\s*\(/gm;
  let line = 1;
  let offset = 0;
  for (const match of source.matchAll(annotated)) {
    const attrs = match[1]!;
    if (!/#\s*\[\s*(?:\w+\s*::\s*)*(?:test|rstest|proptest)\b/.test(attrs)) continue;
    while (offset < match.index) if (source[offset++] === "\n") line++;
    const startLine = line + attrs.split("\n").length - 1;
    const endLine = findCodeBraceBlockEnd(code, startLine - 1, ".rs");
    const fn = code.slice(startLine - 1, endLine).join("").replace(/^.*?\bfn\s+/, "");
    const body = fn.slice(fn.indexOf("{") + 1, fn.lastIndexOf("}")).replace(/\s+/g, "");
    const inactive = disabled.test(attrs)
      || /^(?:return)?(?:Ok\(\(\)\)|\(\)|assert!\(true\)|todo!\(\)|unimplemented!\(\))?;?$/.test(body);
    fns.push({ name: match[2]!, startLine, attrLine: line, endLine, ...(inactive ? { inactive } : {}) });
  }
  if (!fns.length) return fns;
  for (let i = code.length - 1; i >= 0; i--) {
    const mod = /^\s*(?:#\s*\[[^\]]*\]\s*)*(?:pub(?:\([^)]*\))?\s+)?mod\s+(\w+)\s*\{/.exec(code[i]!);
    if (!mod && !/^\s*(?:\w+::)*proptest!\s*\{/.test(code[i]!)) continue;
    const end = findCodeBraceBlockEnd(code, i, ".rs");
    const members = fns.filter((f) => f.startLine > i && f.startLine <= end);
    if (mod) {
      let first = i;
      while (first > 0 && /^\s*(?:#\s*\[[^\]]*\]\s*)?$/.test(code[first - 1]!)) first--;
      const skipped = disabled.test([...code.slice(first, i), mod[0]].join("\n"));
      for (const member of members) {
        member.name = mod[1]! + "::" + member.name;
        if (skipped) member.inactive = true;
      }
    } else if (members.length === 1) {
      members[0]!.attrLine = i + 1;
    }
  }
  return fns;
}
