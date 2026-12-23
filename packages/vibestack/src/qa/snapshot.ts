import { getCurrentBranch, gitRun, revisionOf } from "./revision.ts";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { isRecord, loadConfig, owner, ownerFrom } from "../config.ts";
import { packageLocation } from "../installed.ts";
import { readSpecs, type Spec } from "../parse.ts";
import { ruleMeaning } from "../review.ts";
import { tryLock, writeWhole } from "../run.ts";
import { digest, fileDigestIfExists, findGitTopLevel, manifest, nodeTestEnvironment, sha, testEnvDigest, type Citation } from "../util.ts";
import type { QaFingerprintMemo, QaReceipt, StoryFingerprintResult } from "./cache.ts";
import { projectInputs, type Inputs } from "./inputs.ts";
import { describeModules, immutable, requirementsOf, type Descriptors, type Requirements } from "./requirements.ts";
import type { QaStory } from "./stories.ts";

export const SNAPSHOT_PATH = ".cache/qa/dependencies.json";
const TYPED_PATH = ".cache/qa/declarations.json";
const schema = 5;

export function encodeQaIndex(index: object) {
  const { integrity: _integrity, ...data } = index as { integrity?: string };
  return JSON.stringify({ ...data, integrity: digest(JSON.stringify(data)) });
}

export function localQaCache(root: string) {
  for (const part of [".cache", ".cache/qa", SNAPSHOT_PATH, TYPED_PATH, ".cache/qa/index.json", ".cache/qa/receipts.json"]) {
    if (fs.lstatSync(path.join(root, part), { throwIfNoEntry: false })?.isSymbolicLink()) return false;
  }
  return !findGitTopLevel(root) || gitRun(root, ["ls-files", "--", ".cache/qa"]) === "";
}

export function qaTools(root: string) {
  const ids: Record<string, string> = { node: process.version, vibestack: manifest(path.resolve(import.meta.dirname, "../..")).version };
  ids["vibestack/qa"] = fileDigestIfExists(path.join(import.meta.dirname, "cli" + path.extname(import.meta.filename)));
  for (const name of ["typescript", "@informalsystems/quint", "vitest", "tailwindcss", "vibelang"]) {
    const dir = packageLocation(name, root) ?? packageLocation(name, import.meta.dirname);
    if (dir) {
      ids[name] = manifest(dir).version ?? "";
      ids[name + "/manifest"] = fileDigestIfExists(path.join(dir, "package.json"));
    }
  }
  return ids;
}

const strings = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === "string");
const dictionary = (value: unknown, valid: (value: unknown) => boolean) => isRecord(value) && Object.values(value).every(valid);
const string = (item: unknown) => typeof item === "string";

export function validRequirements(items: unknown): items is Requirements {
  return Array.isArray(items) && items.every((spec) => isRecord(spec) && string(spec.file) && string(spec.name)
    && Array.isArray(spec.stories) && spec.stories.every((item) => isRecord(item) && string(item.title))
    && strings(spec.imports) && Array.isArray(spec.rules) && spec.rules.every((rule) => isRecord(rule) && string(rule.id) && string(rule.key)
      && string(rule.quint) && string(rule.hash) && string(rule.story) && strings(rule.assumptions) && strings(rule.references)));
}

function validSnapshot(data: unknown): data is Snapshot {
  if (!isRecord(data)) return false;
  const { identity, ...body } = data;
  return identity === digest(JSON.stringify(body)) && string(data.context) && string(data.branch)
    && string(data.revision) && dictionary(data.tools, string) && dictionary(data.reverse, strings)
    && isRecord(data.inputs) && typeof data.inputs.ignoreScratch === "boolean" && dictionary(data.inputs.files, string) && dictionary(data.inputs.links, string)
    && dictionary(data.inputs.omitted, (value) => typeof value === "boolean")
    && dictionary(data.inputs.directories, strings) && dictionary(data.stories, (entry) =>
      isRecord(entry) && string(entry.digest) && strings(entry.journeys) && string(entry.owner) && string(entry.spec) && string(entry.fingerprint))
    && dictionary(data.reads, string) && strings(data.configuration) && strings(data.misses)
    && Array.isArray(data.testEnvironment) && data.testEnvironment.every((pair) => Array.isArray(pair) && string(pair[0]) && (pair[1] === null || string(pair[1])))
    && Array.isArray(data.lookups) && data.lookups.every((op) => strings(op)
      && (op.length === 2 && (op[0] === "file" || op[0] === "directory") || op.length === 3 && (op[0] === "manifest" || op[0] === "realpath")))
    && dictionary(data.imports, strings) && dictionary(data.styles, (item) => isRecord(item) && strings(item.members) && strings(item.aliases))
    && dictionary(data.stories, (entry) => isRecord(entry) && string(entry.discovery) && strings(entry.closure)
      && strings(entry.emulators) && strings(entry.tracked))
    && validRequirements(data.requirements);
}

type Typed = { key: string; modules: Descriptors };

function validTyped(data: unknown): data is Typed {
  return isRecord(data) && string(data.key) && dictionary(data.modules, (item) => isRecord(item) && item.version === 1
    && Array.isArray(item.types) && Array.isArray(item.consts) && Array.isArray(item.funs) && Array.isArray(item.foreignTypes));
}

function read<T>(file: string, valid: (item: unknown) => item is T): T | undefined {
  try {
    const entry = JSON.parse(fs.readFileSync(file, "utf8"));
    if (entry?.schema === schema && digest(JSON.stringify(entry.data)) === entry.hash && valid(entry.data)) return immutable(entry.data);
  } catch { return; }
}

function write(file: string, data: unknown) {
  const hash = digest(JSON.stringify(data));
  writeWhole(file, JSON.stringify({ schema, hash, data }));
}

function modelKey(root: string, specs: readonly Spec[]) {
  return sha(JSON.stringify(specs), JSON.stringify(qaTools(root)));
}

export function indexedRequirements(root: string, specs: readonly Spec[] = readSpecs(root)) {
  const full = requirementsOf(root, specs);
  const saved = read(path.join(root, SNAPSHOT_PATH), validSnapshot);
  if (saved && JSON.stringify(saved.requirements) === JSON.stringify(full)) return saved.requirements;
  return full;
}

export function publishDeclarations(root: string, specs: readonly Spec[], models: Parameters<typeof describeModules>[0]) {
  try {
    const key = modelKey(root, specs);
    if (localQaCache(root) && key === modelKey(root, readSpecs(root))) write(path.join(root, TYPED_PATH), { key, modules: describeModules(models) });
  } catch { return; }
}

function sourceState(root: string, branch: string) {
  return { branch, revision: revisionOf(root), environment: digest(nodeTestEnvironment()), tools: qaTools(root), inputs: projectInputs(root) };
}

export function beginSnapshot(root: string, branch: string, currentBranch: () => string) {
  const state = () => ({ ...sourceState(root, branch), checkout: currentBranch() });
  const source = state();
  const file = path.join(root, SNAPSHOT_PATH);
  const previousHash = fileDigestIfExists(file);
  const previous = read(file, validSnapshot);
  const declarations = path.join(root, TYPED_PATH);
  const typedHash = fileDigestIfExists(declarations);
  const typed = read(declarations, validTyped);
  const signature = digest(JSON.stringify(source));
  function current(snapshot: Snapshot) {
    if (digest(JSON.stringify(state())) !== signature || fileDigestIfExists(declarations) !== typedHash) return false;
    const config = loadConfig(root).spec;
    if (snapshot.requirements.some((spec) => (ownerFrom(root, spec.file, config) || ".") !== spec.owner)) return false;
    for (const [dir, hash] of snapshot.testEnvironment) {
      if ((testEnvDigest(path.resolve(root, dir), root) ?? null) !== hash) return false;
    }
    for (const [file, hash] of Object.entries(snapshot.reads)) {
      if ((source.inputs.files[file] ?? fileDigestIfExists(path.resolve(root, file))) !== hash) return false;
    }
    return true;
  }
  function publish(next: Snapshot, writeIndex?: (identity: string) => void) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const release = tryLock(file + ".lock");
    if (typeof release !== "function") return false;
    try {
      if (previousHash !== fileDigestIfExists(file) || !current(next) || !localQaCache(root)) return false;
      if (next.identity !== previous?.identity) write(file, next);
      writeIndex?.(next.identity);
      return true;
    } finally { release(); }
  }
  return { root, source, previous, typed, publish, current };
}

type Session = ReturnType<typeof beginSnapshot>;
type StoryInput = { story: QaStory; result: StoryFingerprintResult };
type Reverse = Record<string, string[]>;

function graph(memo: QaFingerprintMemo, requirements: Requirements, stories: StoryInput[]) {
  const reverse: Reverse = Object.create(null);
  const connect = (input: string, consumer: string) => (reverse[input] ??= []).push(consumer);
  const byName = new Map(requirements.map((spec) => [spec.name, spec.file]));
  for (const spec of requirements) {
    for (const name of spec.imports) connect(byName.get(name) ?? name, spec.file);
    for (const rule of spec.rules) {
      for (const target of rule.references) connect("rule:" + target, "rule:" + rule.id);
    }
  }
  for (const [file, deps] of memo.directImports) for (const dep of deps) connect(dep, file);
  for (const [file, style] of memo.styles ?? []) for (const member of [...style.members, ...style.aliases]) connect(member, file);
  for (const { story, result } of stories) {
    reverse[story.spec] ??= [];
    for (const file of result.trackedFiles) if (file !== story.spec || result.closureFiles.includes(file)) connect(file, "story:" + story.id);
  }
  return reverse;
}

function discovery(story: QaStory, memo: QaFingerprintMemo) {
  return digest(JSON.stringify([
    story.owner, story.spec, story.specName, memo.specSectionHashes.get(story.id), story.importedSpecs,
    story.srcFiles, story.testFiles, story.qaFiles, story.prototypeFiles, story.uiFiles, story.supportFiles,
    story.driverFiles, story.traceFiles, story.journeyFiles, story.bindings,
  ]));
}

interface BuildInput {
  root: string;
  source: ReturnType<typeof sourceState> & { checkout: string };
  typed?: Typed;
}

function build(session: BuildInput, memo: QaFingerprintMemo, requirements: Requirements, rows: Citation[], stories: StoryInput[]) {
  const { root, source, typed } = session;
  const rel = (file: string) => path.relative(root, file).replaceAll("\\", "/");
  const misses = [...memo.fileExists].flatMap(([file, exists]) => exists || rel(file).startsWith("../") ? [] : [rel(file)]).sort();
  const reads = Object.fromEntries([...memo.fileDigests].map(([file, hash]) => [rel(file), hash]));
  const configuration = Object.keys(source.inputs.files).filter((name) =>
    /(?:^|\/)(?:package\.json|tsconfig[^/]*\.json|vibestack\.json|(?:vite|vitest|tailwind)\.config\.[^/]+|pnpm-workspace\.yaml|[^/]*lock[^/]*\.(?:yaml|json))$/.test(name));
  const modules = typed && typed.key === modelKey(root, readSpecs(root)) ? typed.modules : undefined;
  const testEnvironment = Array.from(memo.testEnvironment ?? [], ([dir, hash]) => [rel(dir), hash ?? null] as const).sort(([a], [b]) => a.localeCompare(b));
  const external = Object.keys(reads).filter((name) => name.startsWith("../")).sort().map((name) => [name, reads[name]]);
  const context = sha(source.branch, source.checkout, JSON.stringify(source.tools), source.environment,
    JSON.stringify(testEnvironment), JSON.stringify(external),
    JSON.stringify(configuration.map((name) => [name, source.inputs.files[name]])));
  const entries = Object.fromEntries(stories.map(({ story, result }) => [story.id, {
    owner: story.owner || ".", module: story.specName, spec: story.spec, bindings: story.bindings,
    tests: story.testFiles, journeys: story.journeyFiles, sources: story.srcFiles, imports: story.importedSpecs,
    closure: result.closureFiles, emulators: result.emulatorFiles,
    discovery: discovery(story, memo), tracked: result.trackedFiles, fingerprint: result.fingerprint, unresolved: result.unresolvedInput,
    digest: sha(context, result.fingerprint, JSON.stringify(story.bindings), result.unresolvedInput ?? ""),
  }]));
  const data = {
    ...source, context, requirements, modules, configuration, testEnvironment, reads, misses,
    lookups: [...memo.lookups?.values() ?? []], citations: rows, stories: entries,
    generated: Object.keys(source.inputs.files).filter((file) => /(?:^|\/)gen(?:erated)?\//.test(file)),
    styles: Object.fromEntries(memo.styles ?? []), imports: Object.fromEntries(memo.directImports),
    reverse: graph(memo, requirements, stories),
  };
  return immutable({ ...structuredClone(data), identity: digest(JSON.stringify(data)) });
}

type Snapshot = ReturnType<typeof build>;

function changes(previous: Inputs, current: Inputs) {
  const paths = new Set<string>();
  for (const key of ["files", "links", "directories", "omitted"] as const) {
    for (const file of new Set([...Object.keys(previous[key]), ...Object.keys(current[key])])) {
      if (JSON.stringify(previous[key][file]) !== JSON.stringify(current[key][file])) paths.add(file);
    }
  }
  return [...paths].sort();
}

function reachedBy(previous: Snapshot, changed: string[]) {
  const reached = new Set(changed);
  for (const input of reached) for (const target of previous.reverse[input] ?? []) reached.add(target);
  return reached;
}

function stableResolution(root: string, previous: Snapshot) {
  for (const [dir, hash] of previous.testEnvironment) {
    if ((testEnvDigest(path.resolve(root, dir), root) ?? null) !== hash) return false;
  }
  for (const [file, hash] of Object.entries(previous.reads)) {
    if (!Object.hasOwn(previous.inputs.files, file) && fileDigestIfExists(path.resolve(root, file)) !== hash) return false;
  }
  for (const file of previous.misses) if (fs.statSync(path.resolve(root, file), { throwIfNoEntry: false })?.isFile()) return false;
  for (const [kind, name, value] of previous.lookups) {
    const file = path.resolve(root, name);
    if (kind === "file" && fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return false;
    if (kind === "directory" && fs.statSync(file, { throwIfNoEntry: false })?.isDirectory()) return false;
    if (kind === "realpath" && fs.realpathSync(file) !== path.resolve(root, value!)) return false;
    if (kind === "manifest" && createHash("sha1").update(fs.readFileSync(file, "utf8")).digest("hex") !== value) return false;
  }
  return true;
}

export function reuseStories(session: Session, memo: QaFingerprintMemo, stories: QaStory[]) {
  const { root, source, previous } = session;
  if (!previous || previous.checkout !== source.checkout || previous.branch !== source.branch || previous.revision !== source.revision
    || previous.inputs.ignoreScratch !== source.inputs.ignoreScratch
    || previous.environment !== source.environment || JSON.stringify(previous.tools) !== JSON.stringify(source.tools)) return;
  const styled = new Set(Object.values(previous.styles).flatMap((style) => style.members));
  if (Object.values(previous.stories).some((entry) => entry.unresolved || entry.tracked.some((f) =>
    !/\.(?:[cm]?[jt]sx?|vibex?|css|html?|mdx?|jsonc?|ya?ml|txt|svg)$/i.test(f)
    && !(styled.has(f) && Object.hasOwn(previous.inputs.files, f) && Object.hasOwn(previous.reverse, f))))) return;
  const changed = changes(previous.inputs, source.inputs);
  if (changed.some((file) => !Object.hasOwn(previous.reverse, file) || previous.configuration.includes(file)
    || !Object.hasOwn(previous.inputs.files, file) || !Object.hasOwn(source.inputs.files, file))
    || !stableResolution(root, previous)) return;
  const reached = reachedBy(previous, changed);
  const retained = new Map<string, StoryFingerprintResult>();
  for (const story of stories) {
    const prior = previous.stories[story.id];
    if (!prior || reached.has("story:" + story.id) || prior.discovery !== discovery(story, memo)
      || prior.tracked.some((file) => file !== story.spec && reached.has(file))) continue;
    retained.set(story.id, {
      fingerprint: prior.fingerprint, closureFiles: [...prior.closure], emulatorFiles: [...prior.emulators], trackedFiles: [...prior.tracked],
    });
  }
  if (!retained.size) return;
  return {
    retained,
    merge() {
      const keep = new Set(Array.from(retained.values()).flatMap((result) => result.trackedFiles));
      for (const [file, deps] of Object.entries(previous.imports)) if (keep.has(file) && !memo.directImports.has(file)) memo.directImports.set(file, deps);
      for (const [file, style] of Object.entries(previous.styles)) if (keep.has(file) && !memo.styles?.has(file)) (memo.styles ??= new Map()).set(file, style);
      for (const [file, hash] of Object.entries(previous.reads)) {
        const abs = path.resolve(root, file);
        if (!memo.fileDigests.has(abs) && (keep.has(file) || !Object.hasOwn(source.inputs.files, file))) memo.fileDigests.set(abs, hash);
      }
      for (const [dir, hash] of previous.testEnvironment) (memo.testEnvironment ??= new Map()).set(path.resolve(root, dir), hash ?? undefined);
      for (const lookup of previous.lookups) (memo.lookups ??= new Map()).set(JSON.stringify(lookup), lookup);
      for (const miss of previous.misses) memo.fileExists.set(path.resolve(root, miss), false);
    },
  };
}

function compare(previous: Snapshot | undefined, current: Snapshot, unmapped: string[]) {
  const all = [...new Set([...Object.keys(current.stories), ...Object.keys(previous?.stories ?? {})])].sort();
  const changed = previous ? changes(previous.inputs, current.inputs) : [];
  const unknown = [...new Set([...unmapped, ...changed.filter((file) => !Object.hasOwn(previous?.reverse ?? {}, file))])];
  const fallback = !previous ? "cold" : previous.context !== current.context ? "resolver, branch or tools"
    : unknown.length ? "unknown input" : Object.values(current.stories).some((story) => story.unresolved) ? "unresolved dependency" : undefined;
  const reached = previous && !fallback ? reachedBy(previous, changed) : new Set<string>();
  const candidates = fallback ? all : all.filter((id) => reached.has("story:" + id)
    || previous?.stories[id]?.discovery !== current.stories[id]?.discovery);
  const differs = (id: string) => previous?.stories[id]?.digest !== current.stories[id]?.digest;
  const incremental = candidates.filter(differs);
  const full = all.filter(differs);
  const matches = JSON.stringify(incremental) === JSON.stringify(full);
  return {
    mode: "shadow", matches, fallback: matches ? fallback : "selection mismatch", changed, unknown,
    incremental, full, selected: full,
    work: { full: all.length, candidates: candidates.length, reads: Object.keys(current.reads).length,
      imports: Object.keys(current.imports).length, styles: Object.keys(current.styles).length },
  };
}

export function finishSnapshot(session: Session, memo: QaFingerprintMemo, requirements: Requirements, rows: Citation[], stories: StoryInput[], unmapped: string[] = [], readOnly = false, reused = 0, writeIndex?: (identity: string) => void) {
  const next = build(session, memo, requirements, rows, stories);
  const shadow = compare(session.previous, next, unmapped);
  const published = !readOnly && session.publish(next, writeIndex);
  const outcome = { ...shadow, mode: reused ? "incremental" : shadow.mode,
    work: { ...shadow.work, reused, evaluated: stories.length - reused,
      markupParsed: memo.markup?.parsed ?? 0, markupReused: memo.markup?.reused ?? 0 },
    current: published || session.current(next), published, identity: next.identity, context: sha(next.context, next.revision) };
  if (published) freshness.set(outcome, () => session.current(next) && read(path.join(session.root, SNAPSHOT_PATH), validSnapshot)?.identity === next.identity);
  return outcome;
}

export type Shadow = ReturnType<typeof finishSnapshot>;

const freshness = new WeakMap<Shadow, () => boolean>();

export function currentEvidence(before?: Shadow, after?: Shadow) {
  return before?.published && after?.published && before.context === after.context && freshness.get(after)?.();
}

export function recordEvidence(root: string, before: Shadow | undefined, after: Shadow | undefined, receipts: QaReceipt[]) {
  if (!before?.published || before.context !== after?.context) return;
  try { appendReceipts(root, after, receipts); } catch { return; }
}

function appendReceipts(root: string, shadow: Shadow | undefined, receipts: QaReceipt[]) {
  if (!shadow?.published) return;
  const snapshot = read(path.join(root, SNAPSHOT_PATH), validSnapshot);
  if (!snapshot || snapshot.identity !== shadow.identity || !freshness.get(shadow)?.()) return;
  for (const receipt of receipts) {
    const story = snapshot.stories[receipt.storyId];
    if (!story || receipt.manual || receipt.branch !== snapshot.branch || receipt.fingerprint !== story.fingerprint) continue;
    const rules = snapshot.requirements.find((spec) => spec.file === story.spec)?.rules.filter((rule) =>
      receipt.storyId === story.spec + ', "' + rule.story + '"');
    for (const rule of rules ?? []) {
      const kind = "journey";
      const input = sha(rule.hash, story.digest);
      if (story.unresolved || !story.journeys.length) continue;
      const result = {
        kind, requirement: rule.id, owner: story.owner, input, revision: snapshot.revision, branch: snapshot.branch,
        tools: snapshot.tools, verdict: receipt.status, assumptions: rule.assumptions,
        limits: { tests: receipt.testFiles, scope: "linked story" },
        witness: receipt.evidenceDir ?? receipt.storyId, artifact: receipt,
      };
      appendCheck(root, result);
    }
  }
}

interface Check {
  kind: string;
  requirement: string;
  owner: string;
  input: string;
  revision: string;
  branch: string;
  tools: Record<string, string>;
  verdict: "pass" | "fail";
  assumptions: string[];
  limits: object;
  witness: string;
  artifact: object;
}

function appendCheck(root: string, check: Check) {
  const key = sha(check.kind, check.requirement, check.owner, check.input);
  const artifactHash = digest(JSON.stringify(check.artifact));
  const record = { ...check, artifactHash };
  const file = path.join(root, ".cache/qa/checks", key, digest(JSON.stringify(record)) + ".json");
  if (!fs.existsSync(file)) write(file, record);
}

interface BoundedRun {
  seed: number;
  samples: number;
  steps: number;
  probeSamples: number;
  probeSteps: number;
  sampledChoices: string[];
  retained: number;
  evaluator?: string;
}

export function observeInvariants(root: string, specs: readonly Spec[], spec: Spec, names: string[]) {
  if (!names.length) return;
  try {
    const state = () => ({ revision: revisionOf(root), branch: getCurrentBranch(root), tools: qaTools(root), owner: owner(root, spec.file) || "." });
    const source = state();
    const key = modelKey(root, specs);
    return (limits: BoundedRun, witness: string, artifact: object) => {
      try {
        if (modelKey(root, readSpecs(root)) !== key || JSON.stringify(source) !== JSON.stringify(state())) return;
        for (const rule of spec.rules) {
          const checked = rule.defs.filter((name) => names.includes(name));
          if (!checked.length) continue;
          const { id, hash, assumptions } = ruleMeaning(spec, rule, specs);
          appendCheck(root, {
            ...source, kind: "bounded-invariant", requirement: id,
            input: sha(key, hash, JSON.stringify(limits)), verdict: "pass", assumptions,
            limits: { ...limits, checked }, witness, artifact,
          });
        }
      } catch { return; }
    };
  } catch { return; }
}
