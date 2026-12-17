import { getCurrentBranch, revisionOf } from "./revision.ts";
import fs from "node:fs";
import path from "node:path";
import { isRecord, owner } from "../config.ts";
import { packageLocation } from "../installed.ts";
import { readSpecs, type Spec } from "../parse.ts";
import { ruleMeaning } from "../review.ts";
import { tryLock, writeWhole } from "../run.ts";
import { digest, fileDigestIfExists, manifest, nodeTestEnvironment, sha, testEnvDigest, type Citation } from "../util.ts";
import type { QaFingerprintMemo, QaReceipt, StoryFingerprintResult } from "./cache.ts";
import { projectInputs, type Inputs } from "./inputs.ts";
import { describeModules, requirementsOf, type Descriptors, type Requirements } from "./requirements.ts";
import type { QaStory } from "./stories.ts";

export const SNAPSHOT_PATH = ".cache/qa/dependencies.json";
const TYPED_PATH = ".cache/qa/declarations.json";
const schema = 1;

function immutable<T>(item: T): T {
  if (item && typeof item === "object" && !Object.isFrozen(item)) {
    for (const value of Object.values(item)) immutable(value);
    Object.freeze(item);
  }
  return item;
}

function tools(root: string) {
  const ids: Record<string, string> = { node: process.version, vibestack: manifest(path.resolve(import.meta.dirname, "../..")).version };
  for (const name of ["typescript", "@informalsystems/quint", "vitest", "tailwindcss", "vibelang"]) {
    const dir = packageLocation(name, root) ?? packageLocation(name, import.meta.dirname);
    if (dir) ids[name] = manifest(dir).version ?? fileDigestIfExists(path.join(dir, "package.json"));
  }
  return ids;
}

const strings = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === "string");
const dictionary = (value: unknown, valid: (value: unknown) => boolean) => isRecord(value) && Object.values(value).every(valid);
const string = (item: unknown) => typeof item === "string";

export function validRequirements(items: unknown): items is Requirements {
  return Array.isArray(items) && items.every((spec) => isRecord(spec) && string(spec.file) && string(spec.name)
    && strings(spec.imports) && Array.isArray(spec.rules) && spec.rules.every((rule) => isRecord(rule) && string(rule.id)
      && string(rule.quint) && string(rule.hash) && string(rule.story) && strings(rule.assumptions) && strings(rule.references)));
}

function validSnapshot(data: unknown): data is Snapshot {
  if (!isRecord(data)) return false;
  const { identity, ...body } = data;
  return identity === digest(JSON.stringify(body)) && string(data.context) && string(data.branch)
    && string(data.revision) && dictionary(data.tools, string) && dictionary(data.reverse, strings)
    && isRecord(data.inputs) && dictionary(data.inputs.files, string) && dictionary(data.inputs.links, string)
    && dictionary(data.inputs.directories, strings) && dictionary(data.stories, (entry) =>
      isRecord(entry) && string(entry.digest) && strings(entry.journeys) && string(entry.owner) && string(entry.spec) && string(entry.fingerprint))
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
  return sha(JSON.stringify(specs), JSON.stringify(tools(root)));
}

export function indexedRequirements(root: string, specs: readonly Spec[] = readSpecs(root)) {
  const full = requirementsOf(root, specs);
  const saved = read(path.join(root, SNAPSHOT_PATH), validSnapshot);
  if (saved && JSON.stringify(saved.requirements) === JSON.stringify(full)) return saved.requirements;
  return immutable(structuredClone(full));
}

export function publishDeclarations(root: string, specs: readonly Spec[], models: Parameters<typeof describeModules>[0]) {
  try {
    const key = modelKey(root, specs);
    if (key === modelKey(root, readSpecs(root))) write(path.join(root, TYPED_PATH), { key, modules: describeModules(models) });
  } catch { return; }
}

function sourceState(root: string, branch: string) {
  return { branch, revision: revisionOf(root), environment: digest(nodeTestEnvironment()), tools: tools(root), inputs: projectInputs(root) };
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
    for (const [dir, hash] of snapshot.testEnvironment) {
      if ((testEnvDigest(path.resolve(root, dir), root) ?? null) !== hash) return false;
    }
    for (const [file, hash] of Object.entries(snapshot.reads)) {
      if ((source.inputs.files[file] ?? fileDigestIfExists(path.resolve(root, file))) !== hash) return false;
    }
    return true;
  }
  function publish(next: Snapshot) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const release = tryLock(file + ".lock");
    if (typeof release !== "function") return false;
    try {
      if (previousHash !== fileDigestIfExists(file) || !current(next)) return false;
      if (next.identity !== previous?.identity) write(file, next);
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
  for (const [file, style] of memo.styles ?? []) for (const member of style.members) connect(member, file);
  for (const { story, result } of stories) {
    for (const file of result.trackedFiles) connect(file, "story:" + story.id);
  }
  return reverse;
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
  const testEnvironment = Array.from(memo.testEnvironment ?? [], ([dir, hash]) => [rel(dir), hash ?? null] as const);
  const external = Object.keys(reads).filter((name) => name.startsWith("../")).sort().map((name) => [name, reads[name]]);
  const context = sha(source.branch, source.checkout, JSON.stringify(source.tools), source.environment,
    JSON.stringify(testEnvironment), JSON.stringify(external),
    JSON.stringify(configuration.map((name) => [name, source.inputs.files[name]])));
  const entries = Object.fromEntries(stories.map(({ story, result }) => [story.id, {
    owner: story.owner || ".", module: story.specName, spec: story.spec, bindings: story.bindings,
    tests: story.testFiles, journeys: story.journeyFiles, sources: story.srcFiles, imports: story.importedSpecs,
    tracked: result.trackedFiles, fingerprint: result.fingerprint, unresolved: result.unresolvedInput,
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
  for (const key of ["files", "links", "directories"] as const) {
    for (const file of new Set([...Object.keys(previous[key]), ...Object.keys(current[key])])) {
      if (JSON.stringify(previous[key][file]) !== JSON.stringify(current[key][file])) paths.add(file);
    }
  }
  return [...paths].sort();
}

function compare(previous: Snapshot | undefined, current: Snapshot, unmapped: string[]) {
  const all = [...new Set([...Object.keys(current.stories), ...Object.keys(previous?.stories ?? {})])].sort();
  const changed = previous ? changes(previous.inputs, current.inputs) : [];
  const unknown = [...new Set([...unmapped, ...changed.filter((file) => !Object.hasOwn(previous?.reverse ?? {}, file))])];
  const fallback = !previous ? "cold" : previous.context !== current.context ? "resolver, branch or tools"
    : unknown.length ? "unknown input" : Object.values(current.stories).some((story) => story.unresolved) ? "unresolved dependency" : undefined;
  const reached = new Set(changed);
  if (previous && !fallback) for (const input of reached) {
    for (const target of previous.reverse[input] ?? []) reached.add(target);
  }
  const candidates = fallback ? all : all.filter((id) => reached.has("story:" + id));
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

export function finishSnapshot(session: Session, memo: QaFingerprintMemo, requirements: Requirements, rows: Citation[], stories: StoryInput[], unmapped: string[] = [], readOnly = false) {
  const next = build(session, memo, requirements, rows, stories);
  const shadow = compare(session.previous, next, unmapped);
  const published = !readOnly && session.publish(next);
  const outcome = { ...shadow, published, identity: next.identity, context: sha(next.context, next.revision) };
  if (published) freshness.set(outcome, () => session.current(next));
  return outcome;
}

export type Shadow = ReturnType<typeof finishSnapshot>;

const freshness = new WeakMap<Shadow, () => boolean>();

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
    const state = () => ({ revision: revisionOf(root), branch: getCurrentBranch(root), tools: tools(root) });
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
            ...source, kind: "bounded-invariant", requirement: id, owner: owner(root, spec.file) || ".",
            input: sha(key, hash, JSON.stringify(limits)), verdict: "pass", assumptions,
            limits: { ...limits, checked }, witness, artifact,
          });
        }
      } catch { return; }
    };
  } catch { return; }
}
