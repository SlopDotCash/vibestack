// V1-vs-V2 lockstep equivalence checker: pairs two versions of a state machine,
// runs fast Quint simulation over a product harness to detect behavioral divergence,
// and proves unbounded lockstep equivalence directly via `gen/dafny.ts` + `dafny verify`.
import { stageComparison, type ComparisonInput } from "./comparison-input.ts";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { Input } from "./action.ts";
import { steady, type Memory } from "./cache.ts";
import type { Model } from "./gen.ts";
import type { Param, Transition } from "./gen/classify.ts";
import { emitDafnyDefinitions, escapeDafny } from "./gen/dafny.ts";
import type { Json } from "./gen/types.ts";
import { localSpecLinks, modules, readSpecs } from "./parse.ts";
import { LIB_FILE, prove, type Unit } from "./prove.ts";
import { simulate } from "./simulate.ts";
import { typecheck } from "./simulator.ts";
import { generated, typecheckAll, type Typecheck } from "./units.ts";

export interface CompareOptions {
  cwd?: string;
  /** Optional Quint boolean expression over `v1` and `v2`, or path to a file containing one. */
  equiv?: string;
  /** Optional Dafny boolean expression over `v1` and `v2` (defaults to `equiv` when omitted). */
  dafnyEquiv?: string;
  /** Run Quint simulation to find fast divergence counterexamples (default: true). */
  simulate?: boolean;
  /** Run direct Dafny verification for unbounded equivalence proof (default: true). */
  prove?: boolean;
  /** Max simulation traces (default: 2000). */
  samples?: number;
  /** Max steps per trace (default: 20). */
  steps?: number;
}

export type ComparisonVerdict = "structure" | "skipped" | "sampled" | "conditional" | "proved" | "witness" | "conflicting" | "unsupported" | "unknown";
export interface ComparisonTrace {
  readonly v1: unknown;
  readonly v2: unknown;
  readonly action: unknown;
  readonly picks: unknown;
  readonly guardsAndOutputsAgree: boolean;
}
export interface CompareResult {
  readonly verdict: ComparisonVerdict;
  readonly assumptions: readonly string[];
  readonly inputs: readonly [ComparisonInput, ComparisonInput];
  readonly ok: boolean;
  readonly equivalent: boolean;
  readonly paired: readonly string[];
  readonly onlyInA: readonly string[];
  readonly onlyInB: readonly string[];
  readonly simulation?: { readonly ok: boolean; readonly detail: string; readonly steps: number; readonly samples: number; readonly seed?: string; readonly witness?: readonly ComparisonTrace[] };
  readonly proof?: {
    readonly ok: boolean;
    readonly total: number;
    readonly unproved: readonly string[];
    readonly errors: readonly string[];
  };
  readonly summary: string;
}

const PRIMITIVE_DAFNY: Record<string, string> = { int: "int", bool: "bool", str: "string" };
const TRIED_QUINT: Record<string, string> = { int: "(-1).to(6)", bool: "Set(true, false)", str: 'Set("", "a", "b")' };

export function copyLocalImports(
  specText: string,
  srcDir: string | undefined,
  destFileDir: string,
  seen = new Set<string>(),
  specRootBound = destFileDir,
): void {
  if (!srcDir) return;
  const resolvedBound = path.resolve(specRootBound);
  const source = fs.realpathSync(srcDir);
  for (const link of localSpecLinks(specText)) {
    const target = path.posix.normalize(link).replace(/\/$/, "");
    const candidates = path.posix.extname(target) ? [target] : [`${target}.md`, `${target}/index.md`];
    const matches = candidates.filter((rel) => {
      const relative = path.relative(resolvedBound, path.resolve(destFileDir, rel));
      if (relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative)) return false;
      const candidate = path.resolve(source, rel);
      if (!fs.statSync(candidate, { throwIfNoEntry: false })?.isFile()) return false;
      if (fs.realpathSync(candidate) !== candidate) throw new Error(`${link}: specs and their directories cannot be symbolic links`);
      return true;
    });
    if (matches.length > 1) throw new Error(`${link}: the path is ambiguous: name the .md file`);
    const [matchedRel] = matches;
    if (!matchedRel) continue;
    const from = path.resolve(srcDir, matchedRel);
    if (seen.has(from)) continue;
    const dest = path.resolve(destFileDir, matchedRel);
    seen.add(from);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const importedText = fs.readFileSync(from, "utf8");
    if (!fs.existsSync(dest)) fs.writeFileSync(dest, importedText);
    copyLocalImports(importedText, path.dirname(from), path.dirname(dest), seen, resolvedBound);
  }
}

function spellInAlias(model: Model, alias: string, t: Json): string {
  return model.ir.types.qType(t).replace(/^M::/g, `${alias}::`).replace(/\bM::/g, `${alias}::`);
}

function dafnyTypeInPrefix(model: Model, prefix: string, t: Json): string {
  const { resolve, typedef, named, setElem, keyOf } = model.ir.types;
  const r = resolve(t);
  if (PRIMITIVE_DAFNY[r.kind]) return PRIMITIVE_DAFNY[r.kind];
  if (t.kind === "const") {
    const d = typedef(t.name);
    return escapeDafny(d.module === model.name ? prefix + d.name : `${d.module}_${d.base}`);
  }
  if (t.kind === "list") return `seq<${dafnyTypeInPrefix(model, prefix, t.elem)}>`;
  if (t.kind === "set") return `seq<${dafnyTypeInPrefix(model, prefix, setElem(t))}>`;
  if (t.kind === "fun") return `map<${dafnyTypeInPrefix(model, prefix, keyOf(t))}, ${dafnyTypeInPrefix(model, prefix, t.res)}>`;
  const d = named(t);
  if (!d) throw new Error(`unsupported type in compare: ${t.kind}`);
  return escapeDafny(d.module === model.name ? prefix + d.name : `${d.module}_${d.base}`);
}

function sameExternalType(modelA: Model, tA: Json, modelB: Model, tB: Json): boolean {
  const dA = tA.kind === "const" ? modelA.ir.types.typedef(tA.name) : modelA.ir.types.named(tA);
  const dB = tB.kind === "const" ? modelB.ir.types.typedef(tB.name) : modelB.ir.types.named(tB);
  return !!dA && !!dB && dA.module !== modelA.name && dB.module !== modelB.name && dA.module === dB.module && (dA.base ?? dA.name) === (dB.base ?? dB.name);
}

function buildEquiv(
  lang: "quint" | "dafny",
  aExpr: string,
  bExpr: string,
  modelA: Model,
  tA0: Json,
  modelB: Model,
  tB0: Json,
  depth = 0,
): string {
  const andOp = lang === "quint" ? " and " : " && ";
  const orOp = lang === "quint" ? " or " : " || ";
  const { resolve: resA, fields: fieldsA, tagged: taggedA } = modelA.ir.types;
  const { resolve: resB, fields: fieldsB, tagged: taggedB } = modelB.ir.types;
  const tA = resA(tA0);
  const tB = resB(tB0);
  if (sameExternalType(modelA, tA0, modelB, tB0)) return `(${aExpr} == ${bExpr})`;
  if (tA.kind === tB.kind && ["int", "bool", "str"].includes(tA.kind)) return `(${aExpr} == ${bExpr})`;
  if (tA.kind === "set" && tB.kind === "set") {
    if (lang === "quint") return `(${aExpr}.subseteq(${bExpr}) and ${bExpr}.subseteq(${aExpr}))`;
    return `((forall x :: x in ${aExpr} ==> x in ${bExpr}) && (forall x :: x in ${bExpr} ==> x in ${aExpr}))`;
  }
  if (tA.kind === "list" && tB.kind === "list") {
    const eA = resA(tA.elem);
    const eB = resB(tB.elem);
    if ((eA.kind === eB.kind && ["int", "bool", "str"].includes(eA.kind)) || sameExternalType(modelA, tA.elem, modelB, tB.elem)) {
      return `(${aExpr} == ${bExpr})`;
    }
    const idx = `_i${depth}`;
    const elemEq = buildEquiv(lang, `${aExpr}[${idx}]`, `${bExpr}[${idx}]`, modelA, tA.elem, modelB, tB.elem, depth + 1);
    if (lang === "quint") {
      return `(${aExpr}.length() == ${bExpr}.length() and (0).to(${aExpr}.length() - 1).forall(${idx} => ${elemEq}))`;
    }
    return `(|${aExpr}| == |${bExpr}| && (forall ${idx} :: 0 <= ${idx} < |${aExpr}| ==> ${elemEq}))`;
  }
  if (tA.kind === "fun" && tB.kind === "fun") {
    const kA = resA(tA.arg);
    const kB = resB(tB.arg);
    const vA = resA(tA.res);
    const vB = resB(tB.res);
    if (kA.kind === kB.kind && ["int", "bool", "str"].includes(kA.kind)) {
      if ((vA.kind === vB.kind && ["int", "bool", "str"].includes(vA.kind)) || sameExternalType(modelA, tA.res, modelB, tB.res)) {
        return `(${aExpr} == ${bExpr})`;
      }
      const keyVar = `_k${depth}`;
      if (lang === "quint") {
        const valEq = buildEquiv(lang, `${aExpr}.get(${keyVar})`, `${bExpr}.get(${keyVar})`, modelA, tA.res, modelB, tB.res, depth + 1);
        return `(${aExpr}.keys() == ${bExpr}.keys() and ${aExpr}.keys().forall(${keyVar} => ${valEq}))`;
      }
      const valEq = buildEquiv(lang, `${aExpr}[${keyVar}]`, `${bExpr}[${keyVar}]`, modelA, tA.res, modelB, tB.res, depth + 1);
      return `(${aExpr}.Keys == ${bExpr}.Keys && (forall ${keyVar} :: ${keyVar} in ${aExpr} ==> ${valEq}))`;
    }
  }
  if (tA.kind === "sum" && tB.kind === "sum") {
    const fA = fieldsA(tA);
    const fBMap = new Map(fieldsB(tB).map((f) => [f.fieldName as string, f.fieldType]));
    if (fA.length === fBMap.size && fA.every((f) => fBMap.has(f.fieldName))) {
      if (!taggedA(tA) && !taggedB(tB)) {
        const vA = fA.map((f) => f.fieldName as string);
        if (lang === "quint") {
          return `(${vA.map((v) => `(${aExpr} == V1::${v} and ${bExpr} == V2::${v})`).join(orOp)})`;
        }
        return `(${vA.map((v) => `(${aExpr}.${escapeDafny(v)}? && ${bExpr}.${escapeDafny(v)}?)`).join(orOp)})`;
      }
      if (lang === "quint") {
        const arms = fA.map((f) => {
          const v = f.fieldName as string;
          const pA = resA(f.fieldType);
          const pB = resB(fBMap.get(v)!);
          const isUnitA = pA.kind === "tup" && (!pA.fields?.fields?.length);
          const isUnitB = pB.kind === "tup" && (!pB.fields?.fields?.length);
          if (isUnitA && isUnitB) return `| ${v} => match ${bExpr} { | ${v} => true | _ => false }`;
          const va = `_a${depth}`;
          const vb = `_b${depth}`;
          const bodyEq = buildEquiv(lang, va, vb, modelA, f.fieldType, modelB, fBMap.get(v)!, depth + 1);
          return `| ${v}(${va}) => match ${bExpr} { | ${v}(${vb}) => ${bodyEq} | _ => false }`;
        });
        return `(match ${aExpr} { ${arms.join(" ")} })`;
      }
      const arms = fA.map((f) => {
        const v = escapeDafny(f.fieldName as string);
        const pA = resA(f.fieldType);
        const pB = resB(fBMap.get(f.fieldName)!);
        const isUnitA = pA.kind === "tup" && (!pA.fields?.fields?.length);
        const isUnitB = pB.kind === "tup" && (!pB.fields?.fields?.length);
        if (isUnitA && isUnitB) return `(${aExpr}.${v}? && ${bExpr}.${v}?)`;
        const va = `_a${depth}`;
        const vb = `_b${depth}`;
        const bodyEq = buildEquiv(lang, va, vb, modelA, f.fieldType, modelB, fBMap.get(f.fieldName)!, depth + 1);
        return `(${aExpr}.${v}? && ${bExpr}.${v}? && (match ${aExpr} { case ${v}(${va}) => match ${bExpr} { case ${v}(${vb}) => ${bodyEq} case _ => false } case _ => false }))`;
      });
      return `(${arms.join(orOp)})`;
    }
  }
  if (tA.kind === "rec" && tB.kind === "rec") {
    const fA = fieldsA(tA);
    const fBMap = new Map(fieldsB(tB).map((f) => [f.fieldName as string, f.fieldType]));
    if (fA.length === fBMap.size && fA.every((f) => fBMap.has(f.fieldName))) {
      const fld = (n: string) => (lang === "dafny" ? escapeDafny(n) : n);
      const parts = fA.map((f) => buildEquiv(lang, `${aExpr}.${fld(f.fieldName)}`, `${bExpr}.${fld(f.fieldName)}`, modelA, f.fieldType, modelB, fBMap.get(f.fieldName)!, depth + 1));
      return parts.length === 1 ? parts[0] : `(${parts.join(andOp)})`;
    }
  }
  throw new Error(`cannot automatically compare state types of V1 and V2; pass --equiv "<predicate over v1 and v2>"`);
}

function paramCompatible(modelA: Model, pA: Param, modelB: Model, pB: Param): boolean {
  return pA.name === pB.name && modelA.ir.types.shape(pA.type) === modelB.ir.types.shape(pB.type);
}

function quintSampleFor(model: Model, alias: string, p: Param): string {
  const sample = model.exports.samples.find((s) => s.name === `${p.name}Values`);
  if (sample) return `${alias}::${sample.name}`;
  const t = model.ir.types.resolve(p.type);
  if (t.kind === "sum" && !model.ir.types.tagged(t)) {
    return `Set(${model.ir.types.fields(t).map((f) => `${alias}::${f.fieldName}`).join(", ")})`;
  }
  return TRIED_QUINT[t.kind] ?? `Set()`;
}

export const scratchTypecheck: Typecheck = async (own, inputs) => {
  if (!Object.hasOwn(inputs, own)) throw new Error("Missing scratch module " + own);
  using dir = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vibestack-typecheck-"));
  for (const [file, { text }] of Object.entries(inputs)) {
    if (path.basename(file) !== file || !file.endsWith(".qnt")) throw new Error("Expected a local Quint module");
    fs.writeFileSync(path.join(dir.path, file), text, { flag: "wx" });
  }
  const out = path.join(dir.path, "ir.json");
  const status = await typecheck(path.join(dir.path, own), out);
  return { ok: status === 0, status, out: "", stderr: "", files: { "ir.json": fs.readFileSync(out, "utf8") } };
};

export async function compileScratchSpecs(scratch: string): Promise<{ specs: ReturnType<typeof readSpecs>; models: Map<string, Model>; memory: Memory }> {
  const memory: Memory = { root: scratch, fresh: true, used: new Set() };
  const specs = readSpecs(scratch);
  const staged = new Map<string, string>();
  const irs = typecheckAll(memory, specs, scratch, staged, scratchTypecheck);
  const models = new Map<string, Model>();
  for (const s of specs) {
    const ir = await irs.get(s.name)!;
    generated(scratch, s, ir, models, staged);
  }
  return { specs, models, memory };
}

function makeArgMapper(
  lang: "quint" | "dafny",
  modelA: Model,
  modelB: Model,
  a: Transition,
  b: Transition,
): (name: string) => string {
  return (name: string) => {
    const pA = a.params.find((p) => p.name === name)!;
    const pB = b.params.find((p) => p.name === name)!;
    const tA = modelA.ir.types.resolve(pA.type);
    const tB = modelB.ir.types.resolve(pB.type);
    if (tA.kind === "sum" && tB.kind === "sum" && !modelA.ir.types.tagged(tA) && !modelB.ir.types.tagged(tB) && !sameExternalType(modelA, pA.type, modelB, pB.type)) {
      const vs = modelA.ir.types.fields(tA).map((f) => f.fieldName as string);
      if (lang === "quint") return `match ${name} { ${vs.map((v) => `| ${v} => V2::${v}`).join(" ")} }`;
      const tBName = dafnyTypeInPrefix(modelB, "v2_", pB.type);
      return `(match ${escapeDafny(name)} { ${vs.map((v) => `case ${escapeDafny(v)} => ${tBName}.${escapeDafny(v)}`).join(" ")} })`;
    }
    return lang === "dafny" ? escapeDafny(name) : name;
  };
}

function outputEquivExpr(
  lang: "quint" | "dafny",
  modelA: Model,
  modelB: Model,
  a: Transition,
  b: Transition,
  call1: string,
  call2: string,
): string {
  if (a.emits && b.emits && modelA.output && modelB.output) {
    return buildEquiv(lang, `${call1}.out`, `${call2}.out`, modelA, modelA.output.out, modelB, modelB.output.out);
  }
  return a.emits !== b.emits ? "false" : "true";
}

function buildProductQuintHarness(
  modelA: Model,
  modelB: Model,
  paired: { a: Transition; b: Transition }[],
  customEquiv?: string,
): string {
  const sA = spellInAlias(modelA, "V1", modelA.stateType!);
  const sB = spellInAlias(modelB, "V2", modelB.stateType!);
  const equivBody = customEquiv ?? buildEquiv("quint", "v1", "v2", modelA, modelA.stateType!, modelB, modelB.stateType!);
  const depImports = [...new Set([...modelA.imports, ...modelB.imports])];
  const actions: string[] = [];

  for (const { a, b } of paired) {
    const mapArgB = makeArgMapper("quint", modelA, modelB, a, b);
    const g1 = a.guard ? `V1::${a.guard}(${["v1", ...a.guardParams].join(", ")})` : "true";
    const g2 = b.guard ? `V2::${b.guard}(${["v2", ...b.guardParams.map(mapArgB)].join(", ")})` : "true";
    const call1 = `V1::${a.name}(${["v1", ...a.params.map((p) => p.name)].join(", ")})`;
    const call2 = `V2::${b.name}(${["v2", ...b.params.map((p) => mapArgB(p.name))].join(", ")})`;
    const next1 = a.emits ? `${call1}.state` : call1;
    const next2 = b.emits ? `${call2}.state` : call2;
    const outEq = outputEquivExpr("quint", modelA, modelB, a, b, call1, call2);
    const picks = a.params.map((p) => `nondet ${p.name} = ${quintSampleFor(modelA, "V1", p)}.oneOf() `).join("");
    const frame = `all { v1' = (if (${g1}) ${next1} else v1), v2' = (if (${g2}) ${next2} else v2), ok' = (ok and ((${g1}) == (${g2})) and (if ((${g1}) and (${g2})) (${outEq}) else true)) }`;
    actions.push(`  action ${a.name} = ${picks ? `{ ${picks}${frame} }` : frame}`);
  }

  return [
    `module product_run {`,
    `  import v1 as V1 from "./v1"`,
    `  import v2 as V2 from "./v2"`,
    ...depImports.map((d) => `  import ${d} as D_${d} from "./${d}"`),
    `  var v1: ${sA}`,
    `  var v2: ${sB}`,
    `  var ok: bool`,
    `  pure def equivState(a: ${sA}, b: ${sB}): bool = { val v1 = a val v2 = b ${equivBody} }`,
    `  action init = all { v1' = V1::initial, v2' = V2::initial, ok' = true }`,
    ...actions,
    `  action step = any { ${paired.map((p) => p.a.name).join(", ")} }`,
    `  val inv = ok and equivState(v1, v2)`,
    `}`,
    ``,
  ].join("\n");
}

function buildProductDafny(
  models: ReadonlyMap<string, Model>,
  modelA: Model,
  modelB: Model,
  paired: { a: Transition; b: Transition }[],
  customDafnyEquiv?: string,
): { dfy: string; prelude: Set<string> } {
  const seenDeps = new Set<string>();
  const sharedDeps: Model[] = [];
  const collectDeps = (m: Model) => {
    for (const d of m.imports) {
      if (seenDeps.has(d)) continue;
      seenDeps.add(d);
      const dm = models.get(d)!;
      collectDeps(dm);
      sharedDeps.push(dm);
    }
  };
  collectDeps(modelA);
  collectDeps(modelB);

  const { dfy, prelude } = emitDafnyDefinitions([...sharedDeps, modelA, modelB]);

  const sA = dafnyTypeInPrefix(modelA, "v1_", modelA.stateType!);
  const sB = dafnyTypeInPrefix(modelB, "v2_", modelB.stateType!);
  const equivExpr = customDafnyEquiv ?? buildEquiv("dafny", "v1", "v2", modelA, modelA.stateType!, modelB, modelB.stateType!);

  const lemmas: string[] = [
    `function compare_equivState(v1: ${sA}, v2: ${sB}): bool\n{\n  ${equivExpr}\n}`,
    `lemma compare_initial_ensures()\n  ensures v1_inv(v1_initial)\n  ensures v2_inv(v2_initial)\n  ensures compare_equivState(v1_initial, v2_initial)\n{\n}`,
  ];

  for (const { a, b } of paired) {
    const paramDecls = [`v1: ${sA}`, `v2: ${sB}`, ...a.params.map((p) => `${escapeDafny(p.name)}: ${dafnyTypeInPrefix(modelA, "v1_", p.type)}`)];
    const mapArgB = makeArgMapper("dafny", modelA, modelB, a, b);
    const g1 = a.guard ? `${escapeDafny(`v1_${a.guard}`)}(${["v1", ...a.guardParams.map(escapeDafny)].join(", ")})` : "true";
    const g2 = b.guard ? `${escapeDafny(`v2_${b.guard}`)}(${["v2", ...b.guardParams.map(mapArgB)].join(", ")})` : "true";
    const call1 = `${escapeDafny(`v1_${a.name}`)}(${["v1", ...a.params.map((p) => escapeDafny(p.name))].join(", ")})`;
    const call2 = `${escapeDafny(`v2_${b.name}`)}(${["v2", ...b.params.map((p) => mapArgB(p.name))].join(", ")})`;
    const next1 = a.emits ? `${call1}.state` : call1;
    const next2 = b.emits ? `${call2}.state` : call2;
    const outEq = outputEquivExpr("dafny", modelA, modelB, a, b, call1, call2);
    const related = `v1_inv(v1) && v2_inv(v2) && compare_equivState(v1, v2)`;
    lemmas.push([
      `lemma compare_${escapeDafny(a.name)}_ensures(${paramDecls.join(", ")})`,
      `  ensures ((v1_inv(v1) && (${g1})) ==> v1_inv(${next1}))`,
      `  ensures ((v2_inv(v2) && (${g2})) ==> v2_inv(${next2}))`,
      `  ensures ((${related}) ==> ((${g1}) == (${g2})))`,
      `  ensures ((${related}) ==> compare_equivState((if ${g1} then ${next1} else v1), (if ${g2} then ${next2} else v2)))`,
      `  ensures ((${related} && (${g1}) && (${g2})) ==> (${outEq}))`,
      `{`,
      `}`,
    ].join("\n"));
  }

  return { dfy: `${dfy}\n\n${lemmas.join("\n\n")}\n`, prelude };
}

function resolveEquivPredicate(equiv: string | undefined, cwd: string): string | undefined {
  if (!equiv) return undefined;
  const candidate = path.resolve(cwd, equiv);
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return fs.readFileSync(candidate, "utf8").trim();
  }
  return equiv.trim();
}

export async function compareSpecs(specAPath: string, specBPath: string, opts: CompareOptions = {}): Promise<CompareResult> {
  const cwd = opts.cwd ?? process.cwd();
  const runSim = opts.simulate ?? true;
  const runProve = opts.prove ?? true;
  const samples = opts.samples ?? 2000;
  const steps = opts.steps ?? 20;

  for (const [name, n] of Object.entries({ samples, steps })) {
    if (!Number.isSafeInteger(n) || n < 1) throw new Error(`compare ${name} must be a positive safe integer`);
  }
  const customEquiv = resolveEquivPredicate(opts.equiv, cwd);
  const customDafnyEquiv = resolveEquivPredicate(opts.dafnyEquiv, cwd) ?? customEquiv;

  using folder = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vibestack-compare-"));
  const scratch = folder.path;
  return await steady(async () => {
    const specDir = path.join(scratch, "spec");
    fs.mkdirSync(specDir, { recursive: true });
    const inputs = [stageComparison(cwd, specAPath, specDir, "v1"), stageComparison(cwd, specBPath, specDir, "v2")] as const;

    const { specs, models, memory } = await compileScratchSpecs(scratch);

    const modelA = models.get("v1")!;
    const modelB = models.get("v2")!;
    if (!modelA.stateType || !modelB.stateType) {
      throw new Error("both specs passed to compare must define a state machine (`pure val initial`)");
    }

    const bByName = new Map(modelB.transitions.map((t) => [t.name, t]));
    const paired: { a: Transition; b: Transition }[] = [];
    const onlyInA: string[] = [];
    for (const tA of modelA.transitions) {
      const tB = bByName.get(tA.name);
      if (tB && tA.params.length === tB.params.length && tA.params.every((p, i) => paramCompatible(modelA, p, modelB, tB.params[i]))) {
        paired.push({ a: tA, b: tB });
      } else {
        onlyInA.push(tA.name);
      }
    }
    const pairedNames = new Set(paired.map((p) => p.a.name));
    const onlyInB = modelB.transitions.map((t) => t.name).filter((n) => !pairedNames.has(n));
    const assumptions = [...models.values()].flatMap((model) => model.opaques.map((o) => `${model.name}.${o.name} and its assumed laws`));
    if (customEquiv || customDafnyEquiv) assumptions.push("caller-defined relation, correspondence between Quint and Dafny predicates unverified");
    const base = { inputs, assumptions, paired: paired.map(({ a }) => a.name), onlyInA, onlyInB };
    if (!paired.length || onlyInA.length || onlyInB.length) {
      return {
        ...base,
        ok: false, equivalent: false, verdict: "structure",
        summary: !paired.length ? `no compatible transitions found between ${specAPath} and ${specBPath}` : `incompatible transitions · only in V1: ${onlyInA.join(", ")} · only in V2: ${onlyInB.join(", ")}`,
      };
    }

    const unsupported = (why: string): CompareResult => ({ ...base, ok: false, equivalent: false, verdict: "unsupported", summary: `unsupported · ${why}` });
    if ([customEquiv, customDafnyEquiv].some((predicate) => predicate !== undefined && (!predicate || /[;{}\r\n]|\/\*|\/\//.test(predicate))))
      return unsupported("a custom relation must be a single expression");
    if ([...models.values()].some((m) => m.opaques.length)) return unsupported("opaque definitions need an independently checked interpretation");
    if (Boolean(modelA.sender) !== Boolean(modelB.sender) || modelA.sender && modelB.sender && modelA.ir.types.shape(modelA.sender) !== modelB.ir.types.shape(modelB.sender))
      return unsupported("incompatible sender domains");
    if (!customEquiv && modelA.ir.types.shape(modelA.stateType) !== modelB.ir.types.shape(modelB.stateType))
      return unsupported("incompatible state domains");
    if (Boolean(modelA.output) !== Boolean(modelB.output) || modelA.output && modelB.output && modelA.ir.types.shape(modelA.output.out) !== modelB.ir.types.shape(modelB.output.out))
      return unsupported("incompatible output domains");

    let simulation: CompareResult["simulation"];
    if (runSim) try {
      const harnessText = buildProductQuintHarness(modelA, modelB, paired, customEquiv);
      const files: Record<string, Input> = {
        ...modules(specs.find((s) => s.name === "v1")!, specs),
        ...modules(specs.find((s) => s.name === "v2")!, specs),
        "product.run.qnt": { text: harnessText, key: harnessText },
      };
      const fakeModel: Model = { ...modelA, name: "product", sender: undefined, stateType: undefined, evals: [], opaques: [], output: undefined, refines: undefined };
      let witness: ComparisonTrace[] | undefined;
      const onCounterexample = (states: Record<string, unknown>[]) => {
        witness = states.map((st) => {
          if (!Object.hasOwn(st, "v1") || !Object.hasOwn(st, "v2") || typeof st.ok !== "boolean") throw new Error("incomplete product state");
          return { v1: st.v1, v2: st.v2, action: st["mbt::actionTaken"], picks: st["mbt::nondetPicks"], guardsAndOutputsAgree: st.ok };
        });
      };
      const sim = await simulate({ memory, model: fakeModel, files, main: "product.run.qnt", onCounterexample }, "inv", 1, samples, "step", false, steps);
      const seed = /^seed ([^;]+)/.exec(sim.again)?.[1];
      const detail = sim.broken && witness ? `lockstep divergence at step ${witness.length - 1}` : sim.broken ? "missing divergence trace" : `no divergence in ${samples} samples of up to ${steps} steps`;
      simulation = { ok: !sim.broken && sim.traces.length > 0, detail, steps, samples, seed, witness };
    } catch (error) {
      simulation = { ok: false, detail: error instanceof Error ? error.message : String(error), samples, steps };
    }

    let proof: CompareResult["proof"];
    if (runProve) try {
      const { dfy, prelude } = buildProductDafny(models, modelA, modelB, paired, customDafnyEquiv);
      const unit: Unit = {
        unit: "product.ts",
        backend: "direct-dafny",
        dfy,
        importedDfy: "",
        prelude,
        text: "",
        meaning: dfy,
        src: false,
        proofFile: "",
        imports: { text: "", lemmas: [] },
        rests: [],
        externs: [...modelA.opaques.map((o) => `v1_${o.name}`), ...modelB.opaques.map((o) => `v2_${o.name}`)],
        assumed: [],
      };
      const lib = fs.readFileSync(LIB_FILE, "utf8");
      const proved = await prove(memory, unit, { lib, axioms: [] });
      if (typeof proved === "object" && "errors" in proved) {
        const proofOk = proved.total === 3 + 5 * paired.length && proved.errors.length === 0 && proved.unproved.length === 0 && !proved.exhausted.length && !Object.keys(proved.resting).length;
        proof = { ok: proofOk, total: proved.total, unproved: proved.unproved, errors: proved.errors };
      } else {
        proof = { ok: false, total: 0, unproved: [], errors: ["proof was abandoned"] };
      }
    } catch (error) {
      proof = { ok: false, total: 0, unproved: [], errors: [error instanceof Error ? error.message : String(error)] };
    }

    const verdict = comparisonVerdict({ simulation, proof, assumptions });
    const equivalent = verdict === "proved";
    const summary = [
      equivalent ? "equivalent (proved)" : verdict,
      `${paired.length} paired transition${paired.length === 1 ? "" : "s"}`,
      simulation ? simulation.detail : "simulation skipped",
      !proof ? "proof skipped" : proof.ok ? `proof: ${proof.total}/${proof.total}` : proof.errors.length ? "proof failed to run" : `proof incomplete (${proof.unproved.length} unproved)`,
      ...assumptions,
    ].join(" · ");
    return { ...base, verdict, ok: equivalent, equivalent, simulation, proof, summary };
  });
}

export function comparisonVerdict({ simulation, proof, assumptions }: Pick<CompareResult, "simulation" | "proof" | "assumptions">): ComparisonVerdict {
  if (simulation?.witness?.length) return proof?.ok ? "conflicting" : "witness";
  if (simulation && !simulation.ok || proof && (!proof.ok || !proof.total || proof.errors.length || proof.unproved.length)) return "unknown";
  if (!simulation) return "skipped";
  if (!proof) return "sampled";
  return assumptions.length ? "conditional" : "proved";
}

export async function runCompareCommand(args: string[], cwd = process.cwd()): Promise<number> {
  const json = args.includes("--json");
  const noProve = args.includes("--no-prove");
  const noSim = args.includes("--no-sim");
  let equiv: string | undefined;
  let dafnyEquiv: string | undefined;
  let samples: number | undefined;
  let steps: number | undefined;
  const positional: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--json" || arg === "--no-prove" || arg === "--no-sim") continue;
    if (arg === "--equiv" && i + 1 < args.length) { equiv = args[++i]; continue; }
    if (arg.startsWith("--equiv=")) { equiv = arg.slice("--equiv=".length); continue; }
    if (arg === "--dafny-equiv" && i + 1 < args.length) { dafnyEquiv = args[++i]; continue; }
    if (arg.startsWith("--dafny-equiv=")) { dafnyEquiv = arg.slice("--dafny-equiv=".length); continue; }
    if (arg === "--samples" && i + 1 < args.length) { samples = Number(args[++i]); continue; }
    if (arg.startsWith("--samples=")) { samples = Number(arg.slice("--samples=".length)); continue; }
    if (arg === "--steps" && i + 1 < args.length) { steps = Number(args[++i]); continue; }
    if (arg.startsWith("--steps=")) { steps = Number(arg.slice("--steps=".length)); continue; }
    if (arg.startsWith("-")) throw new Error(`unknown option for compare: ${arg}`);
    positional.push(arg);
  }
  if (positional.length !== 2) {
    throw new Error("usage: vibestack compare <specA> <specB> [--equiv <expr|file>] [--dafny-equiv <expr|file>] [--samples <n>] [--steps <n>] [--no-sim] [--no-prove] [--json]");
  }
  const res = await compareSpecs(positional[0], positional[1], {
    cwd,
    equiv,
    dafnyEquiv,
    samples,
    steps,
    simulate: !noSim,
    prove: !noProve,
  });
  if (json) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(`${res.equivalent ? "✓" : "✗"} compare: ${res.summary}`);
    if (res.simulation?.witness) console.log(JSON.stringify(res.simulation.witness));
    if (res.proof && !res.proof.ok) {
      for (const e of res.proof.errors) console.log(`  error: ${e}`);
      for (const u of res.proof.unproved) console.log(`  unproved: ${u}`);
    }
  }
  return res.equivalent ? 0 : 1;
}
