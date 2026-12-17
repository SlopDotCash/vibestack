import { escapeDafny } from "./gen/dafny.ts";
import type { Domain, FormalExpr, FormalRule } from "./formal-english.ts";
import { wireInteger } from "./machine.ts";
import { resolvedContracts } from "./lsc-worker.ts";
import { checkVerifiedSource } from "./units.ts";
import { sha, tsApi, type SrcFile } from "./util.ts";
import type { Unit } from "./prove.ts";

export type Term =
  | { kind: "name"; name: string; type: string }
  | { kind: "literal"; value: boolean | number | string; type: string }
  | { kind: "call"; name: string; args: Term[]; type: string }
  | { kind: "binary"; op: string; left: Term; right: Term; type: string }
  | { kind: "unary"; op: string; operand: Term; type: string };

type Node = Record<string, unknown>;
const fail = (reason: string): never => { throw new Error(reason); };
const node = (value: unknown): Node => value && typeof value === "object" && !Array.isArray(value) ? value as Node : fail("malformed LemmaScript node");
const nodes = (value: unknown): Node[] => Array.isArray(value) ? value.map(node) : fail("missing LemmaScript declarations");
const ident = (value: unknown): string => typeof value === "string" && /^[a-zA-Z]\w*$/.test(value) ? value : fail("expected an identifier");
const typ = (value: unknown): string => {
  const t = node(value);
  return t.kind === "user" ? ident(t.name) : t.kind === "nat" ? "int" : ident(t.kind);
};
export const typeOfDomain = (d: Domain) => d.kind === "enum" ? d.name : d.kind;
const ops: Record<string, [string, string]> = {
  "&&": ["&&", "and"], "||": ["||", "or"], "===": ["==", "is"], "!==": ["!=", "is not"],
  "<=": ["<=", "is at most"], ">=": [">=", "is at least"], "<": ["<", "is less than"], ">": [">", "is greater than"],
  "+": ["+", "plus"], "-": ["-", "minus"], "==>": ["==>", ""],
};

interface Scope {
  rule: FormalRule;
  params: Map<string, string>;
  state: string;
  result: string;
}

function readTerm(n: Node, env: Scope, depth = 0): Term {
  if (depth > 100) return fail("contract expression too deep");
  const read = (input: unknown) => readTerm(node(input), env, depth + 1);
  const type = typ(n.ty);
  if (n.kind === "var") {
    if (n.name === "\\result" && type === env.result) return { kind: "name", name: "result", type };
    const name = ident(n.name);
    if (env.params.get(name) !== type) return fail("undeclared or mistyped contract value " + name);
    return { kind: "name", name: name === env.state ? "old" : name, type };
  }
  if (n.kind === "field") {
    const obj = read(n.obj);
    const name = ident(n.field);
    const field = env.rule.fields.find((f) => f.name === name);
    if (obj.kind !== "name" || obj.name !== "old" || !field || typeOfDomain(field.domain) !== type) return fail("unsupported or mistyped field " + name);
    return { kind: "name", name: "old." + name, type };
  }
  if (n.kind === "num" && type === "int" && typeof n.value === "number" && Number.isSafeInteger(n.value))
    return { kind: "literal", type, value: n.value };
  if (n.kind === "bool" && type === "bool" && typeof n.value === "boolean") return { kind: "literal", value: n.value, type };
  if (n.kind === "str") {
    const name = ident(n.value);
    if (![env.rule.actor, ...env.rule.fields, ...env.rule.inputs].some(({ domain: d }) => d.kind === "enum" && d.name === type && d.variants.includes(name)))
      return fail("unknown variant " + name);
    return { kind: "literal", value: name, type };
  }
  if (n.kind === "binop") {
    const op = typeof n.op === "string" && Object.hasOwn(ops, n.op) ? n.op : fail("unsupported binary operator " + String(n.op));
    const left = read(n.left);
    const right = read(n.right);
    const logic = ["&&", "||", "==>"].includes(op);
    const arithmetic = ["+", "-"].includes(op);
    const comparable = ["===", "!=="].includes(op);
    if (left.type !== right.type || left.type === env.rule.record || (!comparable && left.type !== (logic ? "bool" : "int")))
      return fail("incompatible operands for " + op);
    const result = arithmetic ? "int" : "bool";
    if (type !== result && !(type === "unknown" && op === "==>")) return fail("invalid result type for " + op);
    return { kind: "binary", op, left, right, type: result };
  }
  if (n.kind === "unop" && (n.op === "!" || n.op === "-")) {
    const operand = read(n.expr);
    if (operand.type !== type || type !== (n.op === "!" ? "bool" : "int")) return fail("mistyped unary operator");
    return { kind: "unary", op: n.op, operand, type };
  }
  if (n.kind === "call" && node(n.fn).kind === "var") {
    const name = ident(node(n.fn).name);
    const args = nodes(n.args).map((a) => read(a));
    const expected = name === "inv" ? [env.rule.record] : name === env.rule.guard ? [
      env.rule.record, ...env.rule.inputs.map((i) => typeOfDomain(i.domain)), typeOfDomain(env.rule.actor.domain),
    ] : fail("unsupported call " + name);
    if (type !== "bool" || args.length !== expected.length || !args.every((v, i) => v.type === expected[i])) return fail("mistyped call " + name);
    return { kind: "call", name, args, type };
  }
  return fail("unsupported LemmaScript expression " + String(n.kind));
}

export type ClauseRole = "requires" | "ensures" | "invariant" | "decreases" | "assert" | "ghost" | "pure" | "type";
export interface ContractClause {
  line: number;
  role: ClauseRole;
  text: string;
  term?: Term;
}

function locate(src: SrcFile, declaration: string) {
  const ts = tsApi();
  const file = checkVerifiedSource(src.file, src.code);
  const declarations = file.statements.filter(ts.isFunctionDeclaration).filter((s) => s.name?.text === declaration);
  if (declarations.length !== 1 || !declarations[0].body) return fail("expected one authored declaration of " + declaration);
  const fn = declarations[0];
  function checkNumbers(text: string, start: number) {
    const scanner = ts.createScanner(ts.ScriptTarget.Latest, true, ts.LanguageVariant.Standard, text);
    for (let kind = scanner.scan(); kind !== ts.SyntaxKind.EndOfFileToken; kind = scanner.scan()) {
      if (kind !== ts.SyntaxKind.NumericLiteral) continue;
      const raw = scanner.getTokenText().replaceAll("_", "");
      const decimal = raw.replace(/^\./, "0.").replace(/\.(?=[eE]|$)/, ".0");
      if (!Number.isSafeInteger(Number(raw)) || (!/^0[xob]/i.test(raw) && wireInteger(decimal) === undefined)) {
        const line = file.getLineAndCharacterOfPosition(start + scanner.getTokenStart()).line + 1;
        fail("expected an exact safe integer at " + src.file + ":" + line);
      }
    }
  }
  checkNumbers(fn.body!.getText(file), fn.body!.getStart());
  const first = fn.body!.statements[0]?.getStart() ?? fn.end;
  const previous = src.code.slice(fn.getFullStart(), fn.getStart());
  const offset = fn.getFullStart() + (previous.lastIndexOf("\n") < 0 ? previous.length : previous.indexOf("\n") + 1);
  const clauses: ContractClause[] = [];
  for (const match of src.code.slice(offset, fn.end).matchAll(/\/\/@\s*(\w+)[ \t]*([^\r\n]*)/g)) {
    const role = match[1];
    const pos = offset + match.index;
    const line = file.getLineAndCharacterOfPosition(pos).line + 1;
    if (role === "backend") continue;
    if (!["requires", "ensures", "invariant", "decreases", "assert", "ghost", "pure", "type"].includes(role))
      return fail("unsupported contract role at " + src.file + ":" + line);
    if ((role === "ensures" || role === "requires") && (pos <= fn.body!.getStart() || pos >= first))
      return fail("shifted " + role + " at " + src.file + ":" + line);
    checkNumbers(match[2], pos + match[0].length - match[2].length);
    clauses.push({ role: role as ClauseRole, text: match[2].trim(), line });
  }
  return { line: file.getLineAndCharacterOfPosition(fn.getStart()).line + 1, clauses };
}

export async function readContract(src: SrcFile, unit: Unit, rule: FormalRule, declaration: string, guard: boolean) {
  if (!unit.src || unit.backend !== "lemmascript" || unit.unit !== src.file.replaceAll("/", "-")) fail("select an authored LemmaScript unit");
  const { line, clauses } = locate(src, declaration);
  const typed = node(await resolvedContracts(unit.unit, unit.text));
  const functions = nodes(typed.functions);
  const matches = functions.filter((f) => f.name === declaration);
  if (matches.length !== 1) return fail("missing or duplicate typed declaration " + declaration);
  const fn = matches[0];
  const params = nodes(fn.params).map((p) => ({ name: ident(p.name), type: typ(p.ty) }));
  const result = typ(fn.returnTy);
  const expected = guard ? [rule.record, ...rule.inputs.map((i) => typeOfDomain(i.domain)), typeOfDomain(rule.actor.domain)] : [rule.record];
  if (params.length !== expected.length || params.some((p, i) => p.type !== expected[i]) ||
    params.slice(1).some((p, i) => p.name !== [...rule.inputs, rule.actor][i]?.name) || params.some((p) => ["old", "result"].includes(p.name)))
    fail("contract signature does not match the selected rule");
  if (fn.isPure !== true || nodes(fn.typeParams).length || fn.autohavoc || !functions.some((f) => f.name === "inv"))
    fail("a closed pure declaration and its generated invariant are required");
  const env: Scope = { rule, params: new Map(params.map((p) => [p.name, p.type])), state: params[0].name, result };
  const seen = new Set<string>();
  for (const role of ["requires", "ensures"] as const) {
    const source = clauses.filter((c) => c.role === role);
    const typedClauses = nodes(fn[role]);
    if (!source.length || source.length !== typedClauses.length) fail("missing or shifted " + role + " on " + declaration);
    source.forEach((c, i) => {
      c.term = readTerm(typedClauses[i], env);
      if (c.term.type !== "bool") fail("non-predicate " + role);
      const key = role + JSON.stringify(c.term);
      if (seen.has(key)) fail("duplicate " + role + " at " + src.file + ":" + c.line);
      seen.add(key);
    });
  }
  const body = nodes(fn.body);
  if (body.length !== 1 || body[0].kind !== "return" || fn.decreases !== null || clauses.some((c) => !["requires", "ensures", "pure"].includes(c.role)))
    return fail("unsupported body or proof role in " + declaration + " at " + src.file + ":" + line);
  const term = readTerm(node(body[0].value), env);
  if (term.type !== result) fail("return type mismatch");
  const stringify = (x: unknown) => JSON.stringify(x, (_, v: unknown) => typeof v === "bigint" ? v.toString() : v);
  const dependencies = sha(stringify({ ...typed, file: undefined, functions: functions.filter((f) => f.name !== declaration) }));
  return { file: src.file, line, declaration, params, result, clauses, body: term, dependencies, digest: sha(dependencies, stringify(fn)) };
}

export function dafnyTerm(term: Term, names: ReadonlyMap<string, string>): string {
  const emit = (v: Term) => dafnyTerm(v, names);
  switch (term.kind) {
    case "literal": return typeof term.value === "string" ? escapeDafny(term.type) + "." + escapeDafny(term.value) : String(term.value);
    case "name": return term.name.startsWith("old.") ? names.get("old")! + "." + escapeDafny(term.name.slice(4)) : names.get(term.name) ?? fail("unknown binding");
    case "binary": return "(" + emit(term.left) + " " + ops[term.op][0] + " " + emit(term.right) + ")";
    case "unary": return "(" + term.op + emit(term.operand) + ")";
    case "call": return escapeDafny(term.name) + "(" + term.args.map(emit).join(", ") + ")";
  }
}

export function formalTerm(expr: FormalExpr): Term {
  const type = expr.type.startsWith("int/") ? "int" : expr.type;
  if (expr.kind === "literal") return { kind: "literal", type, value: expr.value };
  if (expr.kind === "ref") return /^[A-Z]/.test(expr.name) ? { kind: "literal", type, value: expr.name } : { kind: "name", name: expr.name, type };
  if (expr.kind !== "binary") return fail("conditional outside the reversible expression subset");
  const op = Object.entries(ops).find(([, parts]) => parts[1] === expr.op)?.[0] ?? fail("unsupported formal operator");
  return { kind: "binary", type, op, left: formalTerm(expr.left), right: formalTerm(expr.right) };
}

export function englishTerm(term: Term, rule: FormalRule, unit?: string): string {
  const domain = (t: Term): string | undefined => {
    if (t.kind === "name") {
      const d = t.name.startsWith("old.") ? rule.fields.find((f) => f.name === t.name.slice(4))?.domain : rule.inputs.find((i) => i.name === t.name)?.domain;
      return d?.kind === "int" ? d.unit : undefined;
    }
    return t.kind === "binary" ? domain(t.left) ?? domain(t.right) : undefined;
  };
  switch (term.kind) {
    case "name": return term.name;
    case "literal": return typeof term.value === "number" ? String(term.value) + " " + (unit ?? fail("unit unavailable")) : String(term.value);
    case "binary": {
      const phrase = ops[term.op][1] || fail("unsupported reverse implication");
      const matched = domain(term) ?? unit;
      return "(" + englishTerm(term.left, rule, matched) + " " + phrase + " " + englishTerm(term.right, rule, matched) + ")";
    }
    case "unary": case "call": return fail("a helper or unary operator cannot be written into a controlled sentence");
  }
}
