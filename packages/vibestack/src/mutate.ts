// Native Quint guard & invariant mutation checker: drops each top-level `and` conjunct
// in `can*` guards (and `always*` invariants) one at a time, reporting which conjuncts
// are load-bearing (`killed`) vs potentially redundant (`survived`).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { act } from "./action.ts";
import type { Model } from "./gen.ts";
import { VALUES } from "./simulator.ts";
import { steady, type Memory } from "./cache.ts";
import { compileScratchSpecs, copyLocalImports, scratchTypecheck } from "./compare.ts";
import { loadConfig } from "./config.ts";
import { emitDafnyBundle, escapeDafny } from "./gen/dafny.ts";
import { generated } from "./units.ts";
import type { Json } from "./gen/types.ts";
import { codeOf, localSpecLinks, modules, type Spec } from "./parse.ts";
import { LIB_FILE, prove, type Unit } from "./prove.ts";
import { harnessFiles, simulate, simulationLimit } from "./simulate.ts";
import { allDone, findCodeBraceBlockEnd } from "./util.ts";

export interface MutateOptions {
  cwd?: string;
  /** Max simulation traces per mutant (default: 2000). */
  samples?: number;
  /** Max steps per trace (default: 20). */
  steps?: number;
  /** Also check `always*` invariants for redundant conjuncts via Dafny (default: true). */
  checkInvariants?: boolean;
  /** Max parallel mutation checks (default: available CPU parallelism capped at 4). */
  concurrency?: number;
}

export interface MutantOutcome {
  readonly def: string;
  readonly kind: "guard" | "invariant";
  readonly conjunctIndex: number;
  readonly expr: string;
  readonly status: "killed" | "survived" | "invalid" | "unknown";
  readonly witness?: { kind: "trace"; states: Record<string, unknown>[] } | { kind: "predicate"; state: string };
  readonly hint?: string;
}

export interface MutateResult {
  readonly spec: string;
  readonly total: number;
  readonly killed: number;
  readonly survived: number;
  readonly invalid: number;
  readonly unknown: number;
  readonly mutants: readonly MutantOutcome[];
  readonly assumptions: readonly string[];
}

function extractDafnyBoolFn(dfy: string, fnName: string): { source: string; paramDecl: string; paramNames: string[] } | undefined {
  const lines = dfy.split("\n");
  const headerRe = new RegExp(`^(?:function|predicate)\\s+${fnName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\(([^)]*)\\)(?::\\s*bool)?\\s*$`);
  for (let i = 0; i < lines.length; i += 1) {
    const match = headerRe.exec(lines[i]!.trim());
    if (!match) continue;
    const endLine = findCodeBraceBlockEnd(lines, i, ".dfy");
    const source = lines.slice(i, endLine).join("\n");
    const paramDecl = match[1]!.trim();
    const paramNames = paramDecl
      ? paramDecl.split(",").map((part) => part.split(":")[0]!.trim()).filter(Boolean)
      : [];
    return { source, paramDecl, paramNames };
  }
  return undefined;
}

function stripDafnyEnsuresLemmas(dfy: string): string {
  const lines = dfy.split("\n");
  const kept: string[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (/^\s*lemma\s+\w+_ensures\b/.test(lines[i]!)) {
      const endLine = findCodeBraceBlockEnd(lines, i, ".dfy");
      i = Math.max(i, endLine - 1);
      continue;
    }
    kept.push(lines[i]!);
  }
  return kept.join("\n");
}

interface ConjunctSpan {
  start: number;
  end: number;
  text: string;
}

function flatAnd(e: Json): Json[] {
  let cur = e;
  while (cur?.kind === "let") cur = cur.expr;
  if (cur?.kind === "app" && cur.opcode === "and") return cur.args.flatMap(flatAnd);
  return cur ? [cur] : [];
}

/** Skip strings and line comments while tracking bracket depth to split top-level expressions in `.qnt`. */
function scanNext(src: string, i: number): number {
  const ch = src[i];
  if (ch === "/" && src[i + 1] === "/") {
    const nl = src.indexOf("\n", i + 2);
    return nl < 0 ? src.length : nl;
  }
  if (ch === '"') {
    for (let j = i + 1; j < src.length; j++) {
      if (src[j] === "\\") { j++; continue; }
      if (src[j] === '"') return j + 1;
    }
    return src.length;
  }
  return i + 1;
}

function findDefBodySpan(qnt: string, defName: string): { start: number; end: number } | undefined {
  const re = new RegExp(`^([ \\t]*)pure\\s+def\\s+${defName}\\b`, "m");
  const m = re.exec(qnt);
  if (!m) return undefined;
  let i = m.index + m[0].length;
  let depth = 0;
  let eqPos = -1;
  while (i < qnt.length) {
    const next = scanNext(qnt, i);
    if (next > i + 1) { i = next; continue; }
    const ch = qnt[i];
    if ("([{".includes(ch)) depth++;
    else if (")]}".includes(ch)) depth = Math.max(0, depth - 1);
    else if (depth === 0 && ch === "=" && qnt[i + 1] !== "=" && qnt[i - 1] !== "!" && qnt[i - 1] !== "<" && qnt[i - 1] !== ">") {
      eqPos = i;
      break;
    }
    i++;
  }
  if (eqPos < 0) return undefined;
  const bodyStart = eqPos + 1;
  let end = qnt.length;
  let cur = bodyStart;
  depth = 0;
  while (cur < qnt.length) {
    const next = scanNext(qnt, cur);
    if (next > cur + 1) { cur = next; continue; }
    const ch = qnt[cur];
    if ("([{".includes(ch)) depth++;
    else if (")]}".includes(ch)) {
      if (depth === 0) { end = cur; break; }
      depth--;
    } else if (depth === 0 && ch === "\n") {
      const rest = qnt.slice(cur + 1);
      if (/^[ \t]*(?:pure\s+(?:def|val)|type\s|import\s|const\s|\})/.test(rest)) {
        end = cur;
        break;
      }
    }
    cur++;
  }
  return { start: bodyStart, end };
}

function trimSpan(src: string, start: number, end: number): ConjunctSpan {
  let s = start;
  let e = end;
  while (s < e && /\s/.test(src[s])) s++;
  while (e > s && /\s/.test(src[e - 1])) e--;
  // Strip outer matching parens or leading `val ...` handled separately.
  return { start: s, end: e, text: src.slice(s, e) };
}

function enclosesWholeSpan(qnt: string, start: number, end: number): boolean {
  let depth = 0;
  for (let i = start; i < end - 1; i++) {
    const next = scanNext(qnt, i);
    if (next > i + 1) { i = next - 1; continue; }
    if ("([{".includes(qnt[i])) depth++;
    else if (")]}".includes(qnt[i])) depth--;
    if (depth === 0) return false;
  }
  return true;
}

function splitTopLevelSpans(
  qnt: string,
  start: number,
  end: number,
  matchSeparator: (i: number) => number,
): ConjunctSpan[] {
  const parts: ConjunctSpan[] = [];
  let partStart = start;
  let depth = 0;
  for (let i = start; i < end; i++) {
    const next = scanNext(qnt, i);
    if (next > i + 1) { i = next - 1; continue; }
    const ch = qnt[i];
    if ("([{".includes(ch)) depth++;
    else if (")]}".includes(ch)) depth--;
    else if (depth === 0) {
      const sepLen = matchSeparator(i);
      if (sepLen > 0) {
        const piece = trimSpan(qnt, partStart, i);
        if (piece.text) parts.push(piece);
        partStart = i + sepLen;
        i += sepLen - 1;
      }
    }
  }
  const last = trimSpan(qnt, partStart, end);
  if (last.text) parts.push(last);
  return parts;
}

/** Extract top-level `and` conjunct spans from a Quint definition body (`a and b` or `and { a, b }`). */
function extractConjunctSpans(qnt: string, span: { start: number; end: number }): ConjunctSpan[] {
  let { start, end } = trimSpan(qnt, span.start, span.end);
  if (qnt[start] === "{" && qnt[end - 1] === "}" && enclosesWholeSpan(qnt, start, end)) {
    ({ start, end } = trimSpan(qnt, start + 1, end - 1));
  }
  while (start < end && /^val\s+\w+\s*=/.test(qnt.slice(start, end))) {
    const nl = qnt.indexOf("\n", start);
    if (nl < 0 || nl >= end) break;
    const indent = start - (qnt.lastIndexOf("\n", start - 1) + 1);
    let depth = 0;
    for (const ch of qnt.slice(start, nl)) {
      if ("([{".includes(ch)) depth += 1;
      else if (")]}".includes(ch)) depth -= 1;
    }
    let pos = nl + 1;
    while (pos < end) {
      const lineEnd = qnt.indexOf("\n", pos);
      const stop = lineEnd < 0 || lineEnd > end ? end : lineEnd;
      const line = qnt.slice(pos, stop);
      const trimmed = line.trimStart();
      const continues = depth > 0 || line.length - trimmed.length > indent || /^(?:and|or)\b/.test(trimmed);
      if (!trimmed || !continues) break;
      for (const ch of line) {
        if ("([{".includes(ch)) depth += 1;
        else if (")]}".includes(ch)) depth -= 1;
      }
      pos = stop + 1;
    }
    ({ start, end } = trimSpan(qnt, pos, end));
  }
  while (qnt[start] === "(" && qnt[end - 1] === ")" && enclosesWholeSpan(qnt, start, end)) {
    ({ start, end } = trimSpan(qnt, start + 1, end - 1));
  }

  // Form 1: `and { c0, c1, ... }`
  const andBlock = /^and\s*\{/.exec(qnt.slice(start, end));
  if (andBlock && qnt[end - 1] === "}") {
    return splitTopLevelSpans(qnt, start + andBlock[0].length, end - 1, (i) => (qnt[i] === "," ? 1 : 0));
  }

  // Form 2: `c0 and c1 and ...`
  return splitTopLevelSpans(qnt, start, end, (i) => (
    qnt.startsWith("and", i)
    && (i === start || !/\w/.test(qnt[i - 1]))
    && (i + 3 >= end || !/\w/.test(qnt[i + 3]))
      ? 3
      : 0
  ));
}

async function runWithConcurrency<T, R>(items: readonly T[], limit: number, worker: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  const run = async () => {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx]);
    }
  };
  const n = Math.max(1, Math.min(limit, items.length));
  await allDone(Array.from({ length: n }, () => run()));
  return results;
}

function relativeWithin(parentDir: string, childFile: string): string | undefined {
  const rel = path.relative(parentDir, childFile);
  if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) return undefined;
  return rel.split(path.sep).join("/");
}

function resolveScratchRelPath(resolvedSpec: string, cwd: string, specText: string): string {
  let configuredSpecDir = "spec";
  try {
    configuredSpecDir = loadConfig(cwd).spec.dir;
  } catch { /* fallback to default "spec" */ }
  const fromCwdSpec = relativeWithin(path.resolve(cwd, configuredSpecDir), resolvedSpec);
  if (fromCwdSpec) return fromCwdSpec;

  for (let cur = path.dirname(resolvedSpec); ; cur = path.dirname(cur)) {
    if (path.basename(cur) === "spec") {
      const rel = relativeWithin(cur, resolvedSpec);
      if (rel) return rel;
    }
    if (fs.existsSync(path.join(cur, "vibestack.json"))) {
      let ancestorSpecDir = "spec";
      try {
        ancestorSpecDir = loadConfig(cur).spec.dir;
      } catch { /* ignore */ }
      const rel = relativeWithin(path.resolve(cur, ancestorSpecDir), resolvedSpec);
      if (rel) return rel;
    }
    const parent = path.dirname(cur);
    if (parent === cur) break;
  }

  let maxParentDepth = 0;
  for (const target of localSpecLinks(specText)) {
    let depth = 0;
    for (const seg of path.posix.normalize(target).split("/")) {
      if (seg === "..") depth++;
      else if (seg !== ".") break;
    }
    if (depth > maxParentDepth) maxParentDepth = depth;
  }
  return `${"sub/".repeat(maxParentDepth)}${path.basename(resolvedSpec)}`;
}

async function distinguishingState(memory: Memory, model: Model, spec: Spec, specs: Spec[], changed: string, def: string) {
  if (!model.stateType || !model.always.includes(def)) return;
  const span = findDefBodySpan(changed, def);
  const header = new RegExp(`^\\s*pure\\s+def\\s+${def}\\b`, "m").exec(changed);
  if (!span || !header) return;
  const predicate = changed.slice(header.index, span.end).replace(new RegExp(`\\b${def}\\b`), "candidatePredicate");
  const values = new Set(["-1", "0", "1"]);
  for (const match of changed.slice(header.index, span.end).matchAll(/\b\d+\b/g)) {
    const n = BigInt(match[0]);
    for (const v of [n, -n]) for (const by of [-1n, 0n, 1n]) values.add(String(v + by));
    if (values.size > 32) break;
  }
  const { resolve, fields } = model.ir.types;
  const type = resolve(model.stateType);
  const candidates = ["initial"];
  if (type.kind === "int") candidates.push(...values);
  if (type.kind === "rec") {
    for (const field of fields(type)) {
      const kind = resolve(field.fieldType).kind;
      for (const value of kind === "int" ? values : kind === "bool" ? ["true", "false"] : [])
        candidates.push(`{ ...initial, ${field.fieldName}: ${value} }`);
    }
  }
  const trials = candidates.slice(0, 128).map((value, i) => `pure val eval_${i} = candidatePredicate(${value}) and not(${def}(${value}))`);
  const text = spec.qnt.slice(0, spec.qnt.lastIndexOf("}")) + "\n" + [predicate, ...trials, "}"].join("\n");
  const file = `${spec.name}.qnt`;
  const ran = await act(memory, "simulator", ["evaluate", file, "--main", spec.name, "--out", "ir.json"],
    { tempPrefix: "vibestack-mutant-witness-" }, { ...modules(spec, specs), [file]: { text, key: codeOf(text) } });
  if (!ran.ok || !ran.files[VALUES]) return;
  const valuesAt = JSON.parse(ran.files[VALUES]).states[0];
  return candidates.find((_, i) => valuesAt[`eval_${i}`] === true);
}

export async function mutateSpec(specPath: string, opts: MutateOptions = {}): Promise<MutateResult> {
  const cwd = opts.cwd ?? process.cwd();
  const samples = opts.samples ?? 2000;
  const steps = opts.steps ?? 20;
  const checkInvariants = opts.checkInvariants ?? true;
  const concurrency = opts.concurrency ?? Math.min(4, os.availableParallelism());

  for (const [name, n] of Object.entries({ samples, steps, concurrency })) {
    if (!Number.isSafeInteger(n) || n < 1) throw new Error(`mutate ${name} must be a positive safe integer`);
  }
  const resolved = path.resolve(cwd, specPath);
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    throw new Error(`spec not found: ${specPath}`);
  }
  const specText = fs.readFileSync(resolved, "utf8");

  using folder = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vibestack-mutate-"));
  const scratch = folder.path;
  return await steady(async () => {
    const specDir = path.join(scratch, "spec");
    fs.mkdirSync(specDir, { recursive: true });
    const relInsideSpec = resolveScratchRelPath(resolved, cwd, specText);
    const relFile = `spec/${relInsideSpec}`;
    const destFile = path.join(scratch, relFile);
    fs.mkdirSync(path.dirname(destFile), { recursive: true });
    fs.writeFileSync(destFile, specText);
    copyLocalImports(specText, path.dirname(resolved), path.dirname(destFile), new Set([resolved]), specDir);

    const { specs, models, memory } = await compileScratchSpecs(scratch);

    const spec = specs.find((s) => s.file === relFile)!;
    const model = models.get(spec.name)!;
    const targets: { def: string; kind: "guard" | "invariant"; spans: ConjunctSpan[] }[] = [];

    const collectTarget = (defName: string, kind: "guard" | "invariant") => {
      const irDef = model.ir.funs.find((f) => f.name === defName);
      if (!irDef) return;
      const irConjuncts = flatAnd(irDef.expr.expr);
      if (irConjuncts.length < 2) return;
      const bodySpan = findDefBodySpan(spec.qnt, defName);
      if (!bodySpan) return;
      const spans = extractConjunctSpans(spec.qnt, bodySpan);
      if (spans.length < 2) return;
      targets.push({ def: defName, kind, spans });
    };

    const guardNames = [...new Set(model.transitions.flatMap((t) => (t.guard ? [t.guard] : [])))];
    for (const g of guardNames) collectTarget(g, "guard");
    if (checkInvariants) {
      for (const a of model.always) collectTarget(a, "invariant");
      for (const s of model.steps) collectTarget(s.name, "invariant");
    }

    interface MutantJob {
      def: string;
      kind: "guard" | "invariant";
      conjunctIndex: number;
      span: ConjunctSpan;
    }
    const jobs: MutantJob[] = targets.flatMap((t) =>
      t.spans.map((span, conjunctIndex) => ({ def: t.def, kind: t.kind, conjunctIndex, span })),
    );

    const assumptions = model.opaques.map((o) => `sampled ${o.name} table${o.laws.length ? " assuming " + o.laws.map((l) => l.name).join(", ") : ""}`);
    const lib = fs.readFileSync(LIB_FILE, "utf8");

    const baseline = jobs.some((job) => job.kind === "guard")
      ? await simulate({ memory, model, files: harnessFiles(spec, specs, model) }, "inv", 1, samples, "step", false, steps).catch(() => undefined) : undefined;
    const assess = async (job: MutantJob): Promise<MutantOutcome> => {
      const info = { def: job.def, kind: job.kind, conjunctIndex: job.conjunctIndex, expr: job.span.text };
      const mutatedQnt = `${spec.qnt.slice(0, job.span.start)}true${spec.qnt.slice(job.span.end)}`;
      const jobRoot = path.join(scratch, `job-${job.kind}-${job.def}-${job.conjunctIndex}`);
      fs.mkdirSync(jobRoot, { recursive: true });
      const jobMemory: Memory = { root: jobRoot, fresh: true, used: new Set() };

      const mutatedSpec: Spec = { ...spec, qnt: mutatedQnt, code: codeOf(mutatedQnt) };
      const tc = await scratchTypecheck(`${spec.name}.qnt`, modules(mutatedSpec, specs));
      if (!tc.ok || !tc.files["ir.json"]) {
        const invalid = !tc.stopped && !!tc.files["ir.json"] && JSON.parse(tc.files["ir.json"]).errors?.length;
        return { ...info, status: invalid ? "invalid" : "unknown", hint: tc.stopped || tc.stderr || tc.out || "mutation typecheck failed" };
      }
      if (job.kind === "guard") {
        if (!baseline || baseline.broken || !baseline.traces.length)
          return { ...info, status: "unknown", hint: "unmodified model did not pass the same simulation budget" };
        const files = harnessFiles(mutatedSpec, specs, model);
        let states: Record<string, unknown>[] | undefined;
        const sim = await simulate({ memory, model, files, directory: jobRoot, onCounterexample: (trace) => { states = trace; } }, "inv", 1, samples, "step", false, steps);
        if (sim.broken && states && states.length > 1 && sim.traces.some((trace) => trace.some((step) => step.event)))
          return { ...info, status: "killed", witness: { kind: "trace", states } };
        if (sim.broken || !sim.traces.length)
          return { ...info, status: "unknown", hint: "no validated event trace" };
        return { ...info, status: "survived", hint: `no counterexample in ${samples} samples of up to ${steps} steps` };
      }

      if (assumptions.length) return { ...info, status: "unknown", hint: "cannot prove redundancy under opaque assumptions" };
      const mutIr = JSON.parse(tc.files["ir.json"]);
      const mutModels = new Map(models);
      const mutModel = generated(scratch, mutatedSpec, mutIr, mutModels, new Map());
      const depModels = model.imports.map((d) => models.get(d)!).filter(Boolean);
      const origBundle = emitDafnyBundle(depModels, model);
      const mutBundle = emitDafnyBundle(depModels, mutModel);
      const escapedDef = escapeDafny(job.def);
      const mutFnParsed = extractDafnyBoolFn(mutBundle.dfy, escapedDef);
      if (!mutFnParsed) {
        return { ...info, status: "invalid", hint: "cannot extract the mutated predicate" };
      }
      const mutFn = mutFnParsed.source.replace(
        new RegExp(`^((?:function|predicate)\\s+)${escapedDef.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\(`),
        `$1mutate_check_${escapedDef}(`,
      );
      const { paramDecl, paramNames } = mutFnParsed;
      const paramArgs = paramNames.join(", ");
      const strippedOrig = stripDafnyEnsuresLemmas(origBundle.dfy);
      const redundancyDfy = [
        strippedOrig.trimEnd(),
        "",
        mutFn,
        "",
        `lemma mutate_redundant_ensures(${paramDecl})`,
        `  ensures (mutate_check_${escapedDef}(${paramArgs}) ==> ${escapedDef}(${paramArgs}))`,
        `{`,
        `}`,
        "",
      ].join("\n");
      const unit: Unit = {
        unit: `mutate_${job.def}_${job.conjunctIndex}.ts`,
        backend: "direct-dafny",
        dfy: redundancyDfy,
        importedDfy: "",
        prelude: origBundle.prelude,
        text: "",
        meaning: redundancyDfy,
        src: false,
        proofFile: "",
        imports: { text: "", lemmas: [] },
        rests: [],
        externs: model.opaques.map((o) => o.name),
        assumed: model.opaques.flatMap((o) => o.laws.map((l) => l.name)),
      };
      const proved = await prove(jobMemory, unit, { lib, axioms: [] });
      if (typeof proved !== "object" || !("errors" in proved))
        return { ...info, status: "unknown", hint: "abandoned proof" };
      if (proved.errors.length || proved.exhausted.length || proved.total !== 1 || Object.keys(proved.resting).length || unit.externs.length)
        return { ...info, status: "unknown", hint: proved.errors.join("; ") || "resource limit, assumptions or missing obligation" };
      if (!proved.unproved.length)
        return { ...info, status: "survived", hint: "remaining conjuncts imply the original predicate" };
      const state = await distinguishingState(jobMemory, model, spec, specs, mutatedQnt, job.def);
      return state ? { ...info, status: "killed", witness: { kind: "predicate", state }, hint: "distinguishes predicates, reachability not established" }
        : { ...info, status: "unknown", hint: "implication unproved, no distinguishing state" };
    };
    const outcomes = await runWithConcurrency(jobs, concurrency, async (job): Promise<MutantOutcome> => {
      try { return await assess(job); } catch (error) {
        return { def: job.def, kind: job.kind, conjunctIndex: job.conjunctIndex, expr: job.span.text, status: "unknown", hint: error instanceof Error ? error.message : String(error) };
      }
    });
    const count = (status: MutantOutcome["status"]) => outcomes.filter((m) => m.status === status).length;
    return { spec: specPath, assumptions, total: outcomes.length, killed: count("killed"), survived: count("survived"), invalid: count("invalid"), unknown: count("unknown"), mutants: outcomes };
  });
}

export async function runMutateCommand(args: string[], cwd = process.cwd()): Promise<number> {
  const json = args.includes("--json");
  const noInvariants = args.includes("--no-invariants");
  const limits: { samples?: number; steps?: number } = {};
  let concurrency: number | undefined;
  const positional: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--json" || arg === "--no-invariants") continue;
    const limit = simulationLimit(args, i);
    if (limit) { limits[limit.name] = limit.value; i = limit.last; continue; }
    if (arg === "--concurrency" && i + 1 < args.length) { concurrency = Number(args[++i]); continue; }
    if (arg.startsWith("--concurrency=")) { concurrency = Number(arg.slice("--concurrency=".length)); continue; }
    if (arg.startsWith("-")) throw new Error(`unknown option for mutate: ${arg}`);
    positional.push(arg);
  }
  if (positional.length !== 1) {
    throw new Error("usage: vibestack mutate <spec> [--samples <n>] [--steps <n>] [--concurrency <n>] [--no-invariants] [--json]");
  }
  const res = await mutateSpec(positional[0], { cwd, ...limits, concurrency, checkInvariants: !noInvariants });
  if (json) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(`${res.total > 0 && res.killed === res.total ? "✓" : "!"} mutate ${res.spec}: ${res.killed}/${res.total} killed, ${res.survived} survived, ${res.invalid} invalid, ${res.unknown} unknown`);
    for (const note of res.assumptions) console.log(`  assumption: ${note}`);
    for (const m of res.mutants) {
      if (m.status !== "killed") {
        console.log(`  ${m.status}: ${m.def}[${m.conjunctIndex}] \`${m.expr}\` — ${m.hint ?? ""}`);
      }
    }
  }
  return res.total > 0 && res.killed === res.total ? 0 : 1;
}
