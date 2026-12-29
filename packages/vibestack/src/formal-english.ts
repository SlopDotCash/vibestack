import type { ModuleIR } from "./targets/types.ts";

export interface FormalSpan {
  file: string;
  line: number;
  column: number;
  end: number;
}

export interface FormalSymbols {
  shapes: Map<string, string[]>;
  fieldTypes: Map<string, Map<string, string>>;
  records: Map<string, Map<string, string>>;
  enums: Map<string, string[]>;
  declarations: Set<string>;
}

export function formalSymbols(source: string): FormalSymbols {
  const shapes = new Map<string, string[]>();
  const fieldTypes = new Map<string, Map<string, string>>();
  const records = new Map<string, Map<string, string>>();
  const enums = new Map<string, string[]>();
  const declarations = new Set<string>();
  for (const [, name] of source.matchAll(/^\s*(?:pure\s+)?(?:type|def|val|const)\s+(\w+)/gm)) declarations.add(name);
  for (const [, name, body] of source.matchAll(/^\s*type\s+(\w+)\s*=\s*\{([^{}]+)\}/gm)) {
    const fields = new Map<string, string>();
    let supported = true;
    for (const field of body.trim().replace(/,$/, "").split(",")) {
      const match = field.trim().match(/^(\w+)\s*:\s*(List\[\w+\]|\w+)$/);
      if (!match || fields.has(match[1])) { supported = false; break; }
      fields.set(match[1], match[2]);
    }
    if (supported) {
      shapes.set(name, [...fields.keys()]);
      fieldTypes.set(name, fields);
      if (![...fields.values()].some((type) => type.startsWith("List["))) records.set(name, fields);
    }
  }
  for (const [, name, body] of source.matchAll(/^\s*type\s+(\w+)\s*=\s*\|?\s*([A-Z]\w*(?:\s*\|\s*[A-Z]\w*)+)[ \t]*$/gm)) {
    enums.set(name, body.split("|").map((member) => member.trim()));
  }
  return { shapes, fieldTypes, records, enums, declarations };
}

export type Domain =
  | { kind: "int"; unit: string; low: number; high: number }
  | { kind: "enum"; name: string; variants: string[] }
  | { kind: "bool" };
type Slot = { name: string; id: string; domain: Domain; span: FormalSpan };
type Operator = "and" | "or" | "is" | "is not" | "is at most" | "is at least" | "is greater than" | "is less than" | "plus" | "minus";
export type FormalExpr = { type: string; span: FormalSpan } & (
  | { kind: "ref"; name: string; id: string }
  | { kind: "literal"; value: number | boolean }
  | { kind: "binary"; op: Operator; left: FormalExpr; right: FormalExpr }
  | { kind: "if"; condition: FormalExpr; yes: FormalExpr; no: FormalExpr }
);
export type FormalClause = {
  id: string;
  role: "identity" | "action" | "field" | "input" | "guard" | "update" | "frame" | "output" | "refusal";
  span: FormalSpan;
  sentence: string;
  references: string[];
};
export interface FormalRule {
  id: string;
  version: 1;
  module: string;
  action: string;
  guard: string;
  record: string;
  before: string;
  actor: Slot;
  fields: Slot[];
  inputs: Slot[];
  condition: FormalExpr;
  updates: { field: Slot; value: FormalExpr }[];
  kept: Slot[];
  outputs: FormalExpr[];
  clauses: FormalClause[];
}

export const errorAt = (span: FormalSpan, message: string): never => {
  throw new Error(span.file + ":" + span.line + ":" + span.column + ": " + message);
};
const valueType = (d: Domain): string => d.kind === "enum" ? d.name : d.kind === "int" ? "int/" + d.unit : "bool";
export const safe = (s: string) => /^(0|-?[1-9]\d*)$/.test(s) && Number.isSafeInteger(Number(s));
export const reserved = new Set("old new result by true false if then else and or is not at most least greater less than plus minus when all keep emit nothing def val pure type action module int bool str input output".split(" "));
export const operators: Record<Operator, [number, string]> = {
  "is at most": [2, "<="], "is at least": [2, ">="], "is greater than": [2, ">"], "is less than": [2, "<"],
  "is not": [2, "!="], is: [2, "=="], and: [1, "and"], or: [1, "or"], plus: [3, "+"], minus: [3, "-"],
};
export const phrases = (Object.keys(operators) as Operator[]).map((op) => ({ op, words: op.split(" ") }));

function expression(source: string, origin: FormalSpan, bindings: Map<string, Slot>): FormalExpr {
  const tokens = [...source.matchAll(/-?\d+|[A-Za-z_]\w*(?:\.\w+)?|\S/g)];
  let cursor = 0;
  const peek = (ahead = 0) => tokens[cursor + ahead]?.[0];
  const at = (): FormalSpan => {
    const column = origin.column + (tokens[cursor]?.index ?? source.length);
    return { ...origin, column, end: column + (peek()?.length ?? 0) };
  };
  const take = (word: string) => {
    if (peek() !== word) errorAt(at(), "expected " + word);
    cursor++;
  };
  const atom = (depth: number): FormalExpr => {
    const span = at();
    if (depth > 40) return errorAt(span, "condition nests too deeply");
    const word = peek();
    if (!word) return errorAt(span, "incomplete formal expression");
    cursor++;
    if (word === "(") {
      const value = parse(1, depth + 1);
      take(")");
      return value;
    }
    if (word === "if") {
      const condition = parse(1, depth + 1);
      if (condition.type !== "bool") errorAt(condition.span, "if needs a predicate");
      take("then");
      const yes = parse(1, depth + 1);
      take("else");
      const no = parse(1, depth + 1);
      if (yes.type !== no.type) errorAt(no.span, "branches must have the same domain");
      return { kind: "if", type: yes.type, condition, yes, no, span: { ...span, end: no.span.end } };
    }
    if (word === "true" || word === "false") return { kind: "literal", value: word === "true", type: "bool", span };
    if (safe(word)) {
      const unit = peek();
      if (!unit || ![...bindings.values()].some((b) => b.domain.kind === "int" && b.domain.unit === unit)) return errorAt(at(), "integer needs an explicit declared unit");
      span.end = at().end;
      cursor++;
      return { kind: "literal", type: "int/" + unit, value: Number(word), span };
    }
    const value = bindings.get(word);
    if (!value) return errorAt(span, "unknown or unbound formal name " + word);
    return { kind: "ref", name: word, type: valueType(value.domain), id: value.id, span };
  };
  const parse = (min: number, depth: number): FormalExpr => {
    let left = atom(depth);
    let logic: Operator | undefined;
    let compared = false;
    for (;;) {
      const phrase = phrases.find((p) => p.words.every((word, index) => peek(index) === word));
      if (!phrase) break;
      const { op, words } = phrase;
      const [rank] = operators[op];
      if (rank < min) break;
      const pos = at();
      if (rank === 1 && logic && logic !== op) errorAt(pos, "use parentheses to group and with or");
      if (rank === 1) logic = op;
      if (rank === 2 && compared) errorAt(pos, "comparisons cannot be chained");
      if (rank === 2) compared = true;
      cursor += words.length;
      const right = parse(rank + 1, depth + 1);
      if (left.type !== right.type) errorAt(pos, "incompatible units or types " + left.type + " and " + right.type);
      if (rank === 1 && left.type !== "bool") errorAt(pos, op + " requires predicates");
      if (rank > 1 && op !== "is" && op !== "is not" && !left.type.startsWith("int/")) errorAt(pos, op + " requires numeric values");
      left = { kind: "binary", op, left, right, type: rank === 3 ? left.type : "bool", span: { ...left.span, end: right.span.end } };
    }
    return left;
  };
  if (tokens.length > 512) return errorAt(origin, "split this expression into smaller rules");
  const result = parse(1, 0);
  if (cursor !== tokens.length) errorAt(at(), "unsupported expression near " + peek());
  return result;
}

export function renderExpression(expr: FormalExpr, before?: string): string {
  const walk = (e: FormalExpr) => renderExpression(e, before);
  switch (expr.kind) {
    case "literal": return String(expr.value) + (!before && expr.type.startsWith("int/") ? " " + expr.type.slice(4) : "");
    case "ref": return before ? expr.name.replace(/^old\./, before + ".") : expr.name;
    case "binary": return "(" + walk(expr.left) + " " + (before ? operators[expr.op][1] : expr.op) + " " + walk(expr.right) + ")";
    case "if": return "(if " + (before ? "(" + walk(expr.condition) + ") " : walk(expr.condition) + " then ") + walk(expr.yes) + " else " + walk(expr.no) + ")";
  }
}

export function referencesOf(e: FormalExpr): string[] {
  switch (e.kind) {
    case "literal": return [];
    case "ref": return [e.id];
    case "binary": return [...referencesOf(e.left), ...referencesOf(e.right)];
    case "if": return [...referencesOf(e.condition), ...referencesOf(e.yes), ...referencesOf(e.no)];
  }
}

export function bindName(names: Set<string>, span: () => FormalSpan) {
  return (name: string) => {
    if (names.has(name) || name.startsWith("std_")) errorAt(span(), "duplicate or shadowed name " + name);
    names.add(name);
  };
}

export function readFormal(source: string, file: string, line: number, module: string, symbols: FormalSymbols): FormalRule {
  const sentences = source.trimEnd().split("\n");
  let i = 0;
  const span = (): FormalSpan => ({ file, line: line + i, column: 1, end: (sentences[i]?.length ?? 0) + 1 });
  const current = () => sentences[i] ?? "";
  const pattern = (regex: RegExp, hint: string) => current().match(regex) ?? errorAt(span(), "expected " + hint);
  const [, id] = pattern(/^Rule ([a-z][a-z0-9-]*(?:\.[a-z][a-z0-9-]*)+) version 1\.$/, "Rule project.name version 1.");
  const clauses: FormalClause[] = [];
  const add = (role: FormalClause["role"], references: string[], label = "") => {
    clauses.push({ id: id + "#" + role + label, role, references: [...new Set(references)], span: span(), sentence: current() });
    i++;
  };
  add("identity", []);
  const [, action, record, before, role] = pattern(/^Action ([a-z]\w*) changes ([A-Z]\w*) as ([a-z]\w*) with actor by of ([A-Z]\w*)\.$/, "Action pay changes Order as o with actor by of Role.");
  const guard = "can" + action[0].toUpperCase() + action.slice(1);
  const shape = symbols.records.get(record) ?? errorAt(span(), "unknown or unsupported record " + record);
  const names = new Set([...reserved, ...symbols.declarations]);
  const bind = bindName(names, span);
  bind(action);
  bind(guard);
  bind(before);
  const bindings = new Map<string, Slot>();
  const enumType = (name: string): Domain => {
    const variants = symbols.enums.get(name) ?? errorAt(span(), "unknown enumeration " + name);
    const domain: Domain = { kind: "enum", name, variants };
    for (const variant of variants) {
      const key = module + "." + name + "." + variant;
      if (bindings.get(variant)?.id !== key) bind(variant);
      bindings.set(variant, { name: variant, id: key, span: span(), domain });
    }
    return domain;
  };
  const actor: Slot = { name: "by", id: id + "/actor", domain: enumType(role), span: span() };
  bindings.set(actor.name, actor);
  const stateId = module + "." + record;
  add("action", [stateId, module + "." + role]);
  const fields: Slot[] = [];
  const inputs: Slot[] = [];
  while (/^(Field|Input) /.test(current())) {
    const [, category, name, type, low, high] = pattern(/^(Field|Input) ([a-z]\w*) uses ([A-Za-z]\w*)(?: from (-?\d+) to (-?\d+))?\.$/, "Field name uses Type or units from minimum to maximum.");
    const field = category === "Field";
    if (field && inputs.length) errorAt(span(), "declare fields before inputs");
    if (field && !shape.has(name)) errorAt(span(), "unknown field " + name);
    bind(name);
    let domain: Domain;
    if (low !== undefined) {
      if (!/^[a-z]\w*$/.test(type) || reserved.has(type) || !safe(low) || !safe(high) || Number(low) > Number(high))
        errorAt(span(), "invalid or contradictory unit bounds");
      domain = { kind: "int", unit: type, low: Number(low), high: Number(high) };
    } else domain = type === "bool" ? { kind: "bool" } : enumType(type);
    if (field && shape.get(name) !== (domain.kind === "enum" ? domain.name : domain.kind)) errorAt(span(), "domain disagrees with " + record + "." + name);
    const slot = { name, id: field ? stateId + "." + name : id + "/input/" + name, domain, span: span() };
    (field ? fields : inputs).push(slot);
    bindings.set(field ? "old." + name : name, slot);
    add(field ? "field" : "input", [slot.id, ...(domain.kind === "enum" ? [module + "." + domain.name] : [])], "/" + name);
  }
  const missing = [...shape.keys()].filter((name) => !fields.some((f) => f.name === name));
  if (missing.length) errorAt(span(), "missing domains for " + missing.join(", "));
  const parse = (prefix: string) => {
    const text = current();
    if (!text.startsWith(prefix) || !text.endsWith(".")) errorAt(span(), "expected " + prefix + "followed by a complete expression.");
    const at = { ...span(), column: prefix.length + 1 };
    const source = text.slice(prefix.length, -1);
    const value = expression(source, at, bindings);
    const canonical = renderExpression(value);
    if (canonical !== source && renderExpression(expression(canonical, at, bindings)) !== canonical)
      errorAt(at, "use parentheses to clarify the expression");
    return value;
  };
  const condition = parse("Allow exactly when ");
  if (condition.type !== "bool") errorAt(condition.span, "guard must be a predicate");
  add("guard", referencesOf(condition));
  const updates: FormalRule["updates"] = [];
  const pending = new Map(fields.map((f) => [f.name, f]));
  const mark = (name: string) => {
    const field = pending.get(name) ?? errorAt(span(), "unknown or repeated field in frame " + name);
    pending.delete(name);
    return field;
  };
  while (current().startsWith("Set ")) {
    const [, name] = pattern(/^Set ([a-z]\w*) to /, "Set field to expression.");
    const field = mark(name);
    const value = parse("Set " + name + " to ");
    if (value.type !== valueType(field.domain)) errorAt(value.span, "wrong unit or result type for " + name);
    updates.push({ field, value });
    add("update", [field.id, ...referencesOf(value)], "/" + name);
  }
  const [, preserved] = pattern(/^Keep ([a-z]\w*(?:, [a-z]\w*)*)\.$/, "Keep the unchanged fields, or Keep none.");
  // "Keep none." keeps nothing, unless none is the one field still
  // pending: then it keeps that field, as printFormal writes it.
  const kept = preserved === "none" && !(pending.size === 1 && pending.has("none")) ? [] : preserved.split(", ").map(mark);
  if (pending.size) errorAt(span(), "incomplete frame, explicitly set or keep " + [...pending.keys()].join(", "));
  add("frame", kept.map((f) => f.id));
  const outputs: FormalExpr[] = [];
  if (current() !== "Emit nothing.") {
    const value = parse("Emit ");
    outputs.push(value);
  }
  add("output", outputs.flatMap(referencesOf));
  if (current() !== "On refusal keep all and emit nothing.") errorAt(span(), "an explicit full refusal frame is required");
  add("refusal", fields.map((f) => f.id));
  if (i < sentences.length) errorAt(span(), "unexpected or unsupported formal clause");
  return { id, version: 1, module, action, guard, record, before, actor, fields, inputs, condition, updates, kept, outputs, clauses };
}

function domainText(domain: Domain): string {
  switch (domain.kind) {
    case "int": return domain.unit + " from " + domain.low + " to " + domain.high;
    case "enum": return domain.name;
    case "bool": return "bool";
  }
}

export function printFormal(r: FormalRule, typed?: { guard: string; updates: string[]; output: string }): string {
  const field = (f: Slot) => f.name + " uses " + domainText(f.domain) + ".";
  return [
    "Rule " + r.id + " version " + r.version + ".",
    "Action " + r.action + " changes " + r.record + " as " + r.before + " with actor by of " + domainText(r.actor.domain) + ".",
    ...r.fields.map((f) => "Field " + field(f)),
    ...r.inputs.map((f) => "Input " + field(f)),
    "Allow exactly when " + (typed ? typed.guard : renderExpression(r.condition)) + ".",
    ...r.updates.map((u, i) => "Set " + u.field.name + " to " + (typed ? typed.updates[i] : renderExpression(u.value)) + "."),
    "Keep " + (r.kept.map((f) => f.name).join(", ") || "none") + ".",
    "Emit " + (typed ? typed.output : r.outputs.length ? renderExpression(r.outputs[0]) : "nothing") + ".",
    "On refusal keep all and emit nothing.",
  ].join("\n");
}

export function lowerFormal(r: FormalRule): string[] {
  const quint = (t: string) => t.startsWith("int/") ? "int" : t;
  const params = [r.before + ": " + r.record, ...[...r.inputs, r.actor].map((s) => s.name + ": " + quint(valueType(s.domain)))].join(", ");
  const limits = [...r.inputs, ...r.fields].flatMap((s) => {
    if (s.domain.kind !== "int") return [];
    const ref = (r.fields.includes(s) ? r.before + "." : "") + s.name;
    return [s.domain.low + " <= " + ref, ref + " <= " + s.domain.high];
  });
  const when = [...limits, renderExpression(r.condition, r.before)].join(" and ");
  const emitting = r.outputs.length > 0;
  const result = emitting ? "{ state: " + r.record + ", out: List[" + quint(r.outputs[0].type) + "] }" : r.record;
  const first = "pure def " + r.action + "(" + params + "): " + result + " = " + (emitting ? "{ state: " : "");
  let index = 0;
  return r.clauses.map((c) => {
    switch (c.role) {
      case "guard": return "pure def " + r.guard + "(" + params + "): bool = " + when;
      case "update": {
        const { field, value } = r.updates[index];
        const open = index === 0 ? first + "{ ..." + r.before : " ";
        index++;
        return open + ", " + field.name + ": " + renderExpression(value, r.before);
      }
      case "frame": return r.updates.length ? "  }" : first + r.before;
      case "output": return emitting ? "  , out: List(" + renderExpression(r.outputs[0], r.before) + ") }" : "";
      case "identity": case "field": case "action": case "input": case "refusal": return "";
    }
  });
}

export function uniqueFormal(rules: readonly { formal?: Pick<FormalRule, "id" | "action" | "guard" | "module" | "clauses"> }[]): void {
  const names = new Map<string, FormalSpan>();
  for (const { formal: r } of rules) if (r) {
    for (const key of [r.id, r.module + "::" + r.action, r.module + "::" + r.guard]) {
      const other = names.get(key);
      if (other) errorAt(r.clauses[0].span, "duplicate formal id or declaration " + key + " already at " + other.file + ":" + other.line);
      names.set(key, r.clauses[0].span);
    }
  }
}

export interface BoundClause extends FormalClause {
  declaration: string;
  generated: { file: string; line: number; column: number; end: number };
  interpretation: "domain" | "precondition" | "postcondition" | "dispatch";
}

export function checkFormal(r: FormalRule, ir: ModuleIR): void {
  const action = ir.roles.transitions.find((t) => t.name === r.action);
  if (ir.name !== r.module || !action || action.guard !== r.guard || action.emits !== (r.outputs.length > 0))
    errorAt(r.clauses[1].span, "expected one typed guarded transition " + r.module + "." + r.action);
  const guard = ir.funs.find((d) => d.name === r.guard);
  const change = ir.funs.find((d) => d.name === r.action);
  if (!guard || !change) return errorAt(r.clauses[1].span, "missing typed action or guard");
  const spelling = (d: Domain) => d.kind === "enum" ? d.name : d.kind;
  const expected = [[r.before, r.record], ...[...r.inputs, r.actor].map((s) => [s.name, spelling(s.domain)])];
  for (const def of [guard, change]) {
    const { params } = ir.sig(def);
    if (params.length !== expected.length || params.some((p, i) => p.name !== expected[i][0] || (p.type.name ?? p.type.kind) !== expected[i][1]))
      errorAt(r.clauses[1].span, "typed parameters disagree with " + def.name);
  }
  const record = ir.types.resolve(ir.sig(guard).params[0].type);
  const fields = ir.types.fields(record);
  for (const field of r.fields) {
    const actual = fields.find((f) => f.fieldName === field.name);
    if (!actual || (actual.fieldType.name ?? actual.fieldType.kind) !== spelling(field.domain)) errorAt(field.span, "typed field mismatch " + field.name);
  }
  const frame = new Set([...r.kept, ...r.updates.map((u) => u.field)].map((s) => s.name));
  if (fields.length !== r.fields.length || frame.size !== r.kept.length + r.updates.length || frame.size !== fields.length || r.fields.some((s) => !frame.has(s.name)))
    errorAt(r.clauses[1].span, "incomplete typed frame");
  const original = ir.origin(r.action)?.formal;
  if (original?.version === 1) {
    const retained = new Map([...original.fields, ...original.inputs].map((s) => [s.id, valueType(s.domain)]));
    for (const slot of [...r.fields, ...r.inputs]) if (retained.get(slot.id) !== valueType(slot.domain))
      errorAt(slot.span, "typed domain disagrees with " + slot.id);
  }
  for (const { domain, span } of [r.actor, ...r.inputs, ...r.fields]) {
    if (domain.kind !== "enum") continue;
    const actual = ir.localTypedefs.find((t) => t.name === domain.name)?.type;
    if (actual?.kind !== "sum" || ir.types.tagged(actual) || ir.types.fields(actual).length !== domain.variants.length ||
      ir.types.fields(actual).some((f) => !domain.variants.includes(f.fieldName))) errorAt(span, "typed enumeration disagrees with " + domain.name);
  }
  const output = r.outputs[0];
  if (output && (!ir.roles.output || ir.types.tsType(ir.roles.output.out.elem) !== (output.type.startsWith("int/") ? "number" : output.type === "bool" ? "boolean" : output.type)
    || original?.version === 1 && original.outputs[0]?.type !== output.type))
    errorAt(output.span, "typed output domain disagrees with " + r.action);
}

export function bindFormal(r: FormalRule, ir: ModuleIR): BoundClause[] {
  const code = lowerFormal(r);
  const guardPos = r.clauses.findIndex((c) => c.role === "guard");
  const updatePos = r.clauses.findIndex((c) => c.role === "update" || c.role === "frame");
  return r.clauses.map((clause, i) => {
    const { role } = clause;
    const domain = role === "field" || role === "input";
    const precondition = domain || role === "guard";
    const dispatch = role === "refusal" || role === "action" || role === "identity";
    const index = precondition ? guardPos : code[i].trim() ? i : updatePos;
    const generated = { file: ir.name + ".qnt", line: r.clauses[index].span.line, column: code[index].search(/\S/) + 1, end: code[index].length + 1 };
    return {
      ...clause, generated,
      declaration: r.module + "." + (precondition ? r.guard : r.action),
      interpretation: domain ? "domain" : precondition ? "precondition" : dispatch ? "dispatch" : "postcondition",
    };
  });
}
