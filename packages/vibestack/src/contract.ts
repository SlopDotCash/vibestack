import { isDeepStrictEqual } from "node:util";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { steady, type Memory } from "./cache.ts";
import { dafnyTerm, englishTerm, formalTerm, readContract, type Term } from "./contract-terms.ts";
import { renderExpression, type Domain, type FormalExpr, type FormalRule } from "./formal-english.ts";
import type { Model } from "./gen.ts";
import { emitDafnyDefinitions, escapeDafny } from "./gen/dafny.ts";
import type { Spec } from "./parse.ts";
import { proposalContext, proposedSource } from "./proposal.ts";
import { abandonedProof, LIB_FILE, prove, type Unit } from "./prove.ts";
import { proofUnits } from "./units.ts";
import { allDone, sha, type SrcFile } from "./util.ts";

type Contract = Awaited<ReturnType<typeof readContract>>;
const fail = (why: string): never => { throw new Error(why); };
const all = (...clauses: string[]) => "(" + clauses.join(" && ") + ")";
const implies = (left: string, right: string) => "(" + left + " ==> " + right + ")";
const equal = (left: string, right: string) => "(" + left + " == " + right + ")";
const lemma = (name: string, params: string[], predicate: string) =>
  "lemma contract_" + name + "_ensures(" + params.join(", ") + ")\n  ensures " + predicate + "\n{\n}\n";

function selected(rule: FormalRule, selector: string) {
  const [head, ...paths] = selector.split(".");
  if (head !== "guard") return fail("select guard or a binary component of guard");
  let expr = rule.condition;
  for (const p of paths) {
    if (expr.kind !== "binary" || p !== "left" && p !== "right") return fail("invalid rule selector " + selector);
    expr = expr[p];
  }
  const term = formalTerm(expr);
  const visit = (t: Term): boolean => {
    if (t.kind === "name") return t.name.startsWith("old.");
    if (t.kind === "binary") return visit(t.left) && visit(t.right);
    return t.kind === "literal";
  };
  if (paths.length && !visit(term)) fail("select a state-only expression or the complete guard");
  return { expr, term, guard: paths.length === 0 };
}

function annotation(t: Term, state: string): string {
  switch (t.kind) {
    case "name": return t.name.replace(/^old\./, state + ".");
    case "literal": return JSON.stringify(t.value);
    case "binary": return "(" + annotation(t.left, state) + " " + t.op + " " + annotation(t.right, state) + ")";
    case "call": case "unary": return fail("unsupported forward annotation");
  }
}

function patch(rule: FormalRule, source: string, contract: Contract, expr: FormalExpr, selectedTerm: Term) {
  const post = contract.clauses.filter((c) => c.role === "ensures");
  if (post.length !== 1 || expr !== rule.condition) return;
  const t = post[0].term!;
  if (t.kind !== "binary" || t.op !== "===" || t.left.kind !== "name" || t.left.name !== "result") return;
  const context = proposalContext(expr.span.file, source, rule.id, "Review this guard.");
  const guard = rule.clauses.find((c) => c.role === "guard")!;
  const sentence = "Allow exactly when " + englishTerm(t.right, rule) + ".";
  const reverse = proposedSource(context, [{ clause: guard.id, sentence }]);
  const impl = formalTerm(reverse.rule.condition);
  if (!isDeepStrictEqual(impl, t.right)) fail("contract cannot round trip through controlled English");
  const original = renderExpression(expr);
  const changed = renderExpression(reverse.rule.condition);
  if (original === changed) return;
  const line = post[0].line;
  const update = "//@ ensures \\result === " + annotation(selectedTerm, contract.params[0].name);
  return {
    delta: sha(rule.id, ...[original, changed].sort()), accepted: false,
    toRule: { file: expr.span.file, line: guard.span.line, before: guard.sentence, after: sentence, base: context.base },
    toContract: { file: contract.file, line, before: "//@ ensures " + post[0].text, after: update, base: contract.digest },
  };
}

function concrete(d: Domain, value?: unknown): string {
  switch (d.kind) {
    case "bool": return value === undefined ? "false" : typeof value === "boolean" ? String(value) : fail("expected boolean");
    case "int": {
      const n = value === undefined ? Math.max(d.low, Math.min(d.high, 0)) : value;
      return typeof n === "number" && Number.isSafeInteger(n) && n >= d.low && n <= d.high ? String(n) : fail("invalid integer witness");
    }
    case "enum": {
      const variant = value === undefined ? d.variants[0] : value;
      return typeof variant === "string" && d.variants.includes(variant) ? escapeDafny(d.name) + "." + escapeDafny(variant) : fail("invalid witness variant");
    }
  }
}

function exactArithmetic(term: Term, names: Map<string, string>, rule: FormalRule): string[] {
  const checks = (value: Term) => exactArithmetic(value, names, rule);
  const bounded = () => {
    const value = dafnyTerm(term, names);
    return ["(-9007199254740991 <= " + value + " <= 9007199254740991)"];
  };
  switch (term.kind) {
    case "literal": case "name": return [];
    case "unary": return [...checks(term.operand), ...term.op === "-" ? bounded() : []];
    case "binary": {
      const left = checks(term.left);
      const right = checks(term.right);
      if (term.op === "&&" || term.op === "||" || term.op === "==>") {
        const when = (term.op === "||" ? "!" : "") + "(" + dafnyTerm(term.left, names) + ")";
        return [...left, ...right.map((test) => implies(when, test))];
      }
      return [...left, ...right, ...term.op === "+" || term.op === "-" ? bounded() : []];
    }
    case "call": {
      if (term.name === "inv") return term.args.flatMap(checks);
      if (term.name !== rule.guard) return fail("only the checked guard may be called in an executable contract body");
      const args = term.args.map((arg) => dafnyTerm(arg, names));
      const bindings = new Map([["old", args[0]], ...[...rule.inputs, rule.actor].map((s, i) => [s.name, args[i + 1]] as const)]);
      return [...term.args.flatMap(checks), ...exactArithmetic(formalTerm(rule.condition), bindings, rule)];
    }
  }
}

function obligations(rule: FormalRule, contract: Contract, term: Term, guard: boolean, given?: Record<string, unknown>) {
  const params = contract.params.slice(1);
  const names = new Map([["old", "subject"], ["result", "answer"], ...params.map((p, i) => [p.name, "input" + i] as const)]);
  const signature = ["subject: " + escapeDafny(rule.record), ...params.map((p) => names.get(p.name)! + ": " + dtype(p.type))];
  const postSignature = [...signature, "answer: " + dtype(contract.result)];
  const slots = guard ? [...rule.inputs, rule.actor] : [];
  if (given && (Object.keys(given).length !== rule.fields.length + slots.length || ![...rule.fields, ...slots].every((f) => Object.hasOwn(given, f.name))))
    fail("supply exactly the state fields and selected arguments");
  const record = given ? escapeDafny(rule.record) + "(" + rule.fields.map((f) => escapeDafny(f.name) + " := " + concrete(f.domain, given[f.name])).join(", ") + ")" : "initial";
  const ground = new Map([["old", record], ...slots.map((s) => [s.name, concrete(s.domain, given?.[s.name])] as const)]);
  const parts = (bindings: Map<string, string>) => {
    const emit = (t: Term) => dafnyTerm(t, bindings);
    const subject = bindings.get("old")!;
    const body = emit(contract.body);
    const answer = bindings.get("result") ?? body;
    const args = [subject, ...params.map((p) => bindings.get(p.name)!)];
    const value = guard ? escapeDafny(rule.guard) + "(" + args.join(", ") + ")" : emit(term);
    const clauses = (role: string) => all(...contract.clauses.filter((c) => c.role === role).map((c) => dafnyTerm(c.term!, new Map(bindings).set("result", answer))));
    return { spec: "inv(" + subject + ")", impl: clauses("requires"), specPost: equal(answer, value), implPost: clauses("ensures"), body: equal(body, value) };
  };
  const r = parts(names);
  const g = parts(ground);
  const execution = new Map(names).set("result", dafnyTerm(contract.body, names));
  const exact = [term, contract.body, ...contract.clauses.flatMap((c) => c.term ? [c.term] : [])]
    .flatMap((t) => exactArithmetic(t, execution, rule));
  const claims = [
    lemma("callable", signature, implies(r.spec, r.impl)),
    lemma("domain", signature, implies(r.impl, r.spec)),
    lemma("sufficient", postSignature, implies(all(r.spec, r.implPost), r.specPost)),
    lemma("necessary", postSignature, implies(all(r.impl, r.specPost), r.implPost)),
    lemma("body", signature, implies(r.spec, all(r.body, ...new Set(exact)))),
    lemma("inhabited", [], all(g.spec, g.impl, g.implPost, g.specPost)),
  ];
  const answers = contract.result === "bool" ? ["true", "false"] : ["0", "1", "2", "(-1)"];
  const different = (direction: "sufficient" | "necessary") => lemma("witness", [], "(" + answers.map((a) => {
    const p = parts(new Map(ground).set("result", a));
    const [yes, no] = direction === "sufficient" ? [p.implPost, p.specPost] : [p.specPost, p.implPost];
    return all(p.spec, p.impl, yes, "!(" + no + ")");
  }).join(" || ") + ")");
  return { claims, different };
}

function dtype(t: string) {
  return ["bool", "int"].includes(t) ? t : escapeDafny(t);
}

async function verify(memory: Memory, unit: Unit, expected?: number) {
  const proof = await prove(memory, unit, { lib: fs.readFileSync(LIB_FILE, "utf8"), axioms: [] });
  if (proof === abandonedProof) return fail("contract proof was abandoned");
  const { errors, exhausted, unproved, total, resting } = proof;
  const complete = total > 0 && (expected === undefined || total === expected) && !errors.length && !exhausted.length && !Object.keys(resting).length;
  return { proved: complete && !unproved.length, complete, total, errors, exhausted, unproved, resting, digest: sha(proof.dfy) };
}

export type ContractBaseline = { dependencies: string; roles: string[]; digest: string };
export interface ContractQuery {
  root: string;
  models: Map<string, Model>;
  rule: FormalRule;
  source: string;
  src: SrcFile;
  selector: string;
  declaration: string;
  given?: Record<string, unknown>;
  baseline?: ContractBaseline;
  signal?: AbortSignal;
}

export async function inspectContract({ root, models, rule, source, src, selector, declaration, baseline }: ContractQuery) {
  const { expr, term, guard } = selected(rule, selector);
  const target = models.get(rule.module);
  if (!target?.formal || !isDeepStrictEqual(target.ir.origin(rule.action)?.formal, rule) || !rule.clauses.every((c) => target.formal!.some((k) => k.id === c.id && k.sentence === c.sentence && k.span.line === c.span.line))) return fail("use the checked rule from this graph");
  const unit = proofUnits(root, [...models.values()], [src], rule.module).find((u) => u.src && u.unit === src.file.replaceAll("/", "-"));
  if (!unit || unit.rests.at(-1) !== rule.module + ".ts") return fail("the declaration must import its checked rule's generated module");
  const contract = await readContract(src, unit, rule, declaration, guard);
  if (term.type !== contract.result) fail("rule and result types differ");
  const deps = unit.rests.slice(0, -1).map((f) => models.get(f.slice(0, -3)) ?? fail("missing dependency " + f));
  const assumptions = [...new Set([...unit.assumed, ...unit.externs, ...[...deps, target].flatMap((m) => m.opaques.map((o) => m.name + "." + o.name))])];
  const receipt = { dependencies: contract.dependencies, roles: contract.clauses.map((c) => c.role), digest: contract.digest };
  if (baseline && baseline.dependencies !== receipt.dependencies) fail("changed generated dependencies, including inv, or neighboring declarations. Recheck before review");
  if (baseline && JSON.stringify(baseline.roles) !== JSON.stringify(receipt.roles)) fail("missing, extra or shifted contract clauses");
  const delta = patch(rule, source, contract, expr, term);
  const changes = { rule: rule.id, selector, contract, receipt, delta, assumptions };
  return { changes, target, unit, deps, term, guard };
}

export async function compareContract(query: ContractQuery) {
  const { rule, given, signal } = query;
  const { changes, target, unit, deps, term, guard } = await inspectContract(query);
  const { contract, assumptions, delta } = changes;
  if (assumptions.length) return { ...changes, verdict: "conditional", equivalent: false, refinement: false } as const;
  const { dfy, prelude } = emitDafnyDefinitions(deps, target);
  const { claims, different } = obligations(rule, contract, term, guard, given);
  const direct = (proof: string): Unit => ({
    unit: "contract.ts", backend: "direct-dafny", dfy: dfy + "\n" + proof, importedDfy: "", prelude,
    text: "", meaning: dfy + proof, src: false, proofFile: "", imports: { text: "", lemmas: [] }, rests: [], externs: [], assumed: [],
  });
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-contract-"));
  const memory: Memory = { root: scratch, used: new Set(), fresh: true, actionSignal: signal };
  const check = async () => {
    const [body, relation] = await allDone([verify(memory, unit), verify(memory, direct(claims.join("\n")), claims.length)]);
    const holds = (name: string) => relation.complete && relation.unproved.every((s) => /^contract_(callable|domain|sufficient|necessary|body|inhabited): /.test(s) && !s.startsWith("contract_" + name + ": "));
    const valid = body.proved && holds("inhabited") && holds("body");
    const refinement = valid && holds("callable") && holds("sufficient");
    const equivalent = refinement && relation.proved;
    const weaker = valid && holds("domain") && holds("necessary") && !holds("sufficient");
    const witness = relation.complete && (weaker || delta) && !equivalent
      ? await verify(memory, direct(different(!holds("sufficient") ? "sufficient" : "necessary")), 1) : undefined;
    const verdict = equivalent ? "equivalent" : refinement ? "refines" : weaker && witness?.proved ? "weaker"
      : witness?.proved ? "different" : body.complete && !body.proved ? "unverified body" : "unknown";
    return { ...changes, verdict, equivalent, refinement, body, relation, witness, given };
  };
  try {
    return await steady(check);
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}

function declarationOf(reference: string) {
  const [file, name, extra] = reference.split("#");
  if (!file || extra !== undefined || !/^[a-zA-Z]\w*$/.test(name ?? "")) return fail("select a verified file and a function as src/file.ts#name");
  return { file, declaration: name };
}

export function contractDeclaration(sources: SrcFile[], reference: string) {
  const { file, declaration } = declarationOf(reference);
  const src = sources.find((src) => src.ts && src.file === file);
  if (!src) return fail("select a verified file and a function as src/file.ts#name");
  return { src, declaration };
}

export function contractBindings(specs: Spec[]) {
  const bindings = [];
  const used = new Set<string>();
  for (const spec of specs) for (const rule of spec.rules) {
    for (const line of rule.prose.split("\n").map((s) => s.trim()).filter((s) => /^Bind LemmaScript\b/.test(s))) {
      const match = /^Bind LemmaScript (\S+) (equals|refines) (guard(?:\.(?:left|right))*)\.$/.exec(line);
      const where = spec.file + ":" + rule.line;
      if (rule.formal?.version === 2) return fail(where + " Bind LemmaScript requires a version 1 rule. Keep this version 2 guard in Quint review.");
      if (!match || !rule.formal) return fail(where + " expected Bind LemmaScript src/file.ts#name equals guard. beside a controlled rule");
      const [, ref, mode, selector] = match;
      if (used.has(ref)) fail(where + " duplicate binding " + ref);
      used.add(ref);
      bindings.push({ spec: spec.file, where, rule: rule.formal, ref, mode, selector, ...declarationOf(ref) });
    }
  }
  return bindings;
}

export async function checkContracts(root: string, specs: Spec[], models: Model[], files: SrcFile[], signal: AbortSignal) {
  const results: { ok: boolean; summary: string; detail: string; where: string }[] = [];
  const byName = new Map(models.map((m) => [m.name, m]));
  if (signal.aborted) return [];
  for (const { spec, where, rule, ref, mode, selector } of contractBindings(specs)) {
    if (signal.aborted) return [];
    const source = fs.readFileSync(path.join(root, spec), "utf8");
    const r = await compareContract({ root, models: byName, rule, source, selector, ...contractDeclaration(files, ref), signal });
    const ok = mode === "equals" ? r.equivalent : r.refinement;
    results.push({ ok, where, summary: ref + " " + r.verdict + " relative to " + rule.id + "#" + selector, detail: ok ? "" : JSON.stringify(r) });
  }
  return results;
}
