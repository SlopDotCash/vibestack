import { projectedExpressions } from "./formal-projection.ts";
import {
  bindFormal, errorAt, lowerFormal, operators, phrases, printFormal, readFormal, reserved, safe,
  type BoundClause, type FormalClause, type FormalRule, type FormalSpan, type FormalSymbols,
} from "./formal-english.ts";
import type { ModuleIR } from "./targets/types.ts";

type Slot = { id: string; name: string; type: string };
type Term = { english: string; quint: string };
type Expression = Term & { kind: "expression"; span: FormalSpan; references: string[]; helpers: string[] };
type Structured = Pick<FormalRule, "id" | "module" | "action" | "guard" | "record" | "before" | "clauses"> & {
  version: 2;
  actor?: Slot;
  inputs: Slot[];
  condition: Expression;
  updates: { field: string; append: boolean; value: Expression }[];
  kept: string[];
};
export type FormalAction = FormalRule | Structured;

export const actionSupport = {
  identity: { 1: "permanent ID", 2: "permanent ID" },
  action: { 1: "record and enum actor", 2: "record including List fields, optional enum actor" },
  field: { 1: "unit and bounds, enum or bool", 2: null },
  input: { 1: "unit and bounds, enum or bool", 2: "int, str, bool or named type" },
  guard: { 1: "unit-aware scalar predicate", 2: "predicate, some or no on a list, explicit pure calls" },
  update: { 1: "old-state scalar assignment", 2: "old-state assignment or ordered append" },
  frame: { 1: "explicit partition", 2: "explicit partition" },
  output: { 1: "none or one value", 2: "none" },
  refusal: { 1: "unchanged, no output", 2: "unchanged, no output" },
} satisfies Record<FormalClause["role"], Record<FormalAction["version"], string | null>>;

const words = new Set([...reserved, "no", "none", "some", "in", "satisfies", "call", "length", "of"]);
const term = (english: string, quint = english): Term => ({ english, quint });
const joined = (xs: Term[]) => term(xs.map((x) => x.english).join(", "), xs.map((x) => x.quint).join(", "));

function expression(text: string, span: FormalSpan, bindings: ReadonlyMap<string, Slot>, names: ReadonlySet<string>, before: string): Expression {
  const tokens = [...text.matchAll(/""|-?\d+|[A-Za-z_]\w*(?:\.\w+)?|\S/g)];
  if (tokens.length > 512) return errorAt(span, "split this expression into smaller rules");
  let i = 0;
  const peek = (ahead = 0) => tokens[i + ahead]?.[0];
  const fail = (message: string): never => errorAt({ ...span, column: span.column + (tokens[i]?.index ?? text.length) }, message);
  const take = (word: string) => { if (peek() !== word) fail("expected " + word); i++; };
  const name = () => {
    if (!/^[a-z]\w*$/.test(peek() ?? "") || peek().startsWith("std_")) fail("expected a name");
    return tokens[i++][0];
  };
  const references = new Set<string>();
  const helpers = new Set<string>();
  const atom = (depth: number, item?: string): Term => {
    if (depth > 40) return fail("condition nests too deeply");
    const word = peek();
    if (!word) return fail("incomplete formal expression");
    i++;
    const next = () => parse(1, depth + 1, item);
    if (word === "(") {
      const result = next();
      take(")");
      return result;
    }
    if (word === "if") {
      const when = next();
      take("then");
      const yes = next();
      take("else");
      const no = next();
      return term("(if " + when.english + " then " + yes.english + " else " + no.english + ")", "(if (" + when.quint + ") " + yes.quint + " else " + no.quint + ")");
    }
    if (word === "call") {
      const fn = name();
      if (words.has(fn) || bindings.has(fn) || bindings.has("input." + fn) || fn === before || item === fn) fail("ambiguous helper " + fn);
      helpers.add(fn);
      take("(");
      const args = [next()];
      while (peek() === ",") { i++; args.push(next()); }
      take(")");
      const values = joined(args);
      return term("call " + fn + "(" + values.english + ")", fn + "(" + values.quint + ")");
    }
    if (word === "length") {
      take("of");
      const list = atom(depth + 1, item);
      return term("length of " + list.english, list.quint + ".length()");
    }
    if (word === "no" || word === "some") {
      const variable = name();
      if (item || names.has(variable)) fail("ambiguous or nested binding " + variable);
      take("in");
      const list = atom(depth + 1);
      take("satisfies");
      take("(");
      const body = parse(1, depth + 1, variable);
      take(")");
      const exists = list.quint + ".some(" + variable + " => " + body.quint + ")";
      return term(word + " " + variable + " in " + list.english + " satisfies (" + body.english + ")", word === "no" ? "not(" + exists + ")" : exists);
    }
    if (word === "{") {
      const fields = new Map<string, Term>();
      for (;;) {
        const key = name();
        if (fields.has(key)) fail("repeated record field " + key);
        take(":");
        const value = next();
        fields.set(key, term(key + ": " + value.english, key + ": " + value.quint));
        if (peek() !== ",") break;
        i++;
      }
      take("}");
      const record = joined([...fields.values()]);
      return term("{ " + record.english + " }", "{ " + record.quint + " }");
    }
    if (safe(word) || word === '""' || word === "true" || word === "false") return term(word);
    if (item && (word === item || word.startsWith(item + "."))) return term(word);
    const slot = bindings.get(word);
    if (!slot) { i--; return fail("unbound formal name " + word); }
    references.add(slot.id);
    return term(word, slot.name);
  };
  const parse = (min: number, depth: number, item?: string): Term => {
    let left = atom(depth, item);
    let logic: string | undefined;
    let compared = false;
    for (;;) {
      const phrase = phrases.find((p) => p.words.every((w, j) => peek(j) === w));
      if (!phrase) break;
      const [rank, symbol] = operators[phrase.op];
      if (rank < min) break;
      if (rank === 1 && logic && logic !== phrase.op) fail("use parentheses to group and with or");
      if (rank === 1) logic = phrase.op;
      if (rank === 2 && compared) fail("comparisons cannot be chained");
      if (rank === 2) compared = true;
      i += phrase.words.length;
      const right = parse(rank + 1, depth + 1, item);
      left = term("(" + left.english + " " + phrase.op + " " + right.english + ")", "(" + left.quint + " " + symbol + " " + right.quint + ")");
    }
    return left;
  };
  const result = parse(1, 0);
  if (i !== tokens.length) fail("unsupported expression near " + peek());
  return { ...result, kind: "expression", span, references: [...references], helpers: [...helpers] };
}

export function readAction(source: string, file: string, line: number, module: string, symbols: FormalSymbols): FormalAction {
  if (!/^Rule .* version 2\.$/m.test(source.split("\n", 1)[0])) return readFormal(source, file, line, module, symbols);
  const lines = source.trimEnd().split("\n");
  let i = 0;
  const current = () => lines[i] ?? "";
  const span = (): FormalSpan => ({ file, line: line + i, column: 1, end: current().length + 1 });
  const match = (re: RegExp, hint: string) => current().match(re) ?? errorAt(span(), "expected " + hint);
  const [, id] = match(/^Rule ([a-z][a-z0-9-]*(?:\.[a-z][a-z0-9-]*)+) version 2\.$/, "Rule project.name version 2.");
  const clauses: FormalClause[] = [];
  const add = (role: FormalClause["role"], refs: string[], label = "") => {
    clauses.push({ id: id + "#" + role + label, role, references: [...new Set(refs)], span: span(), sentence: current() });
    i++;
  };
  add("identity", []);
  const [, action, record, before, role] = match(/^Action ([a-z]\w*) changes ([A-Z]\w*) as ([a-z]\w*)(?: with actor by of ([A-Z]\w*))?\.$/, "Action name changes Record as state.");
  const guard = "can" + action[0].toUpperCase() + action.slice(1);
  const fields = symbols.shapes.get(record) ?? errorAt(span(), "unknown or unsupported local record " + record);
  const names = new Set([...words, ...symbols.declarations]);
  const bind = (name: string) => {
    if (names.has(name) || name.startsWith("std_")) errorAt(span(), "duplicate or shadowed name " + name);
    names.add(name);
  };
  for (const name of [action, guard, before]) bind(name);
  const bindings = new Map<string, Slot>();
  const state = module + "." + record;
  bindings.set("old", { id: state, name: before, type: record });
  for (const field of fields) bindings.set("old." + field, { id: state + "." + field, name: before + "." + field, type: "" });
  for (const [type, variants] of symbols.enums) for (const name of variants) {
    if (bindings.has(name)) errorAt(span(), "ambiguous variant " + name);
    bindings.set(name, { id: module + "." + type + "." + name, name, type });
  }
  const actor = role ? { id: id + "/actor", name: "by", type: role } : undefined;
  if (actor) {
    if (!symbols.enums.has(role)) errorAt(span(), "expected a local actor enumeration");
    bindings.set("by", actor);
  }
  add("action", [state, ...(actor ? [module + "." + role] : [])]);
  if (current().startsWith("Field ")) return errorAt(span(), "Field domains require version 1. Version 2 uses the checked record directly.");
  const inputs: Slot[] = [];
  while (current().startsWith("Input ")) {
    const [, name, type] = match(/^Input ([a-z]\w*) uses (int|str|bool|[A-Z]\w*)\.$/, "Input name uses Type.");
    bind(name);
    const input = { name, id: id + "/input/" + name, type };
    inputs.push(input);
    bindings.set("input." + name, input);
    add("input", [input.id], "/" + name);
  }
  const read = (prefix: string) => {
    if (!current().startsWith(prefix) || !current().endsWith(".")) errorAt(span(), "expected " + prefix + "and a complete expression");
    const at = { ...span(), column: prefix.length + 1, end: current().length };
    const text = current().slice(prefix.length, -1);
    const value = expression(text, at, bindings, names, before);
    if (value.english !== text && expression(value.english, at, bindings, names, before).quint !== value.quint)
      errorAt(at, "use parentheses to clarify the expression");
    return value;
  };
  const references = (expr: Expression) => [...expr.references, ...expr.helpers.map((n) => "call/" + n)];
  const condition = read("Allow exactly when ");
  add("guard", references(condition));
  const pending = new Set(fields);
  const mark = (field: string) => {
    if (!pending.delete(field)) errorAt(span(), "unknown or repeated field in frame " + field);
  };
  const updates: Structured["updates"] = [];
  while (/^(Set |Append to )/.test(current())) {
    const append = current().startsWith("Append to ");
    const [, field] = match(append ? /^Append to ([a-z]\w*) / : /^Set ([a-z]\w*) to /, "a field and its value");
    mark(field);
    const value = read(append ? "Append to " + field + " " : "Set " + field + " to ");
    updates.push({ field, value, append });
    add("update", [state + "." + field, ...references(value)], "/" + field);
  }
  const [, keep] = match(/^Keep ([a-z]\w*(?:, [a-z]\w*)*)\.$/, "Keep the unchanged fields, or Keep none.");
  const kept = keep === "none" ? [] : keep.split(", ");
  kept.forEach(mark);
  if (pending.size) errorAt(span(), "incomplete frame, explicitly set or keep " + [...pending].join(", "));
  add("frame", kept.map((field) => state + "." + field));
  if (current() !== "Emit nothing.") errorAt(span(), "version 2 supports only Emit nothing.");
  add("output", []);
  if (current() !== "On refusal keep all and emit nothing.") errorAt(span(), "an explicit full refusal frame is required");
  add("refusal", fields.map((field) => state + "." + field));
  if (i < lines.length) errorAt(span(), "unexpected or unsupported formal clause");
  return { id, module, version: 2, action, guard, record, before, actor, inputs, condition, updates, kept, clauses };
}

export function printAction(r: FormalAction, checked?: ModuleIR): string {
  if (r.version === 1) {
    if (checked) return errorAt(r.clauses[0].span, "checked reverse projection requires a version 2 action");
    return printFormal(r);
  }
  const typed = checked && projectedExpressions(r, checked);
  return [
    "Rule " + r.id + " version 2.",
    "Action " + r.action + " changes " + r.record + " as " + r.before + (r.actor ? " with actor by of " + r.actor.type : "") + ".",
    ...r.inputs.map((p) => "Input " + p.name + " uses " + p.type + "."),
    "Allow exactly when " + (typed?.guard ?? r.condition.english) + ".",
    ...r.updates.map((u, i) => (u.append ? "Append to " + u.field + " " : "Set " + u.field + " to ") + (typed?.updates[i] ?? u.value.english) + "."),
    "Keep " + (r.kept.join(", ") || "none") + ".",
    "Emit nothing.", "On refusal keep all and emit nothing.",
  ].join("\n");
}

const parameters = (r: Structured, guard: boolean) => [
  { name: r.before, type: r.record },
  ...[...r.inputs, ...(r.actor ? [r.actor] : [])].filter((p) => !guard || r.condition.references.includes(p.id)),
];

export function lowerAction(r: FormalAction): string[] {
  if (r.version === 1) return lowerFormal(r);
  const params = (guard: boolean) => parameters(r, guard).map((p) => p.name + ": " + p.type).join(", ");
  const start = "pure def " + r.action + "(" + params(false) + "): " + r.record + " = ";
  let index = 0;
  return r.clauses.map(({ role }) => {
    if (role === "guard") return "pure def " + r.guard + "(" + params(true) + "): bool = " + r.condition.quint;
    if (role === "frame") return r.updates.length ? "  }" : start + r.before;
    if (role !== "update") return "";
    const open = index ? " " : start + "{ ..." + r.before;
    const { field, value, append } = r.updates[index++];
    return open + ", " + field + ": " + (append ? r.before + "." + field + ".append(" + value.quint + ")" : value.quint);
  });
}

export function bindAction(r: FormalAction, ir: ModuleIR, qnt: string): BoundClause[] {
  const original = ir.origin(r.action)?.formal;
  if (!original || original.id !== r.id || original.clauses[0].span.file !== r.clauses[0].span.file ||
      original.clauses[0].span.line !== r.clauses[0].span.line || printAction(original) !== printAction(r))
    return errorAt(r.condition.span, "typed projection disagrees with " + r.id);
  if (r.version === 1) return bindFormal(r, ir);
  const action = ir.roles.transitions.find((t) => t.name === r.action);
  if (ir.name !== r.module || !action || action.guard !== r.guard || action.emits)
    return errorAt(r.clauses[1].span, "expected one typed non-emitting transition " + r.module + "." + r.action);
  for (const [name, guard] of [[r.action, false], [r.guard, true]] as const) {
    const def = ir.funs.find((d) => d.name === name);
    if (!def) return errorAt(r.clauses[1].span, "missing typed declaration " + name);
    const actual = ir.sig(def).params;
    const expected = parameters(r, guard);
    if (expected.length !== actual.length || actual.some((p, i) => p.name !== expected[i].name || (p.type.name ?? p.type.kind) !== expected[i].type))
      return errorAt(r.clauses[1].span, "typed parameters disagree with " + name);
    const fields = ir.types.fields(ir.types.resolve(actual[0].type));
    const frame = new Set([...r.kept, ...r.updates.map((u) => u.field)]);
    if (fields.length !== frame.size || fields.some((f) => !frame.has(f.fieldName))) return errorAt(r.clauses[1].span, "incomplete typed frame");
  }
  for (const expr of [r.condition, ...r.updates.map((u) => u.value)]) for (const name of expr.helpers) {
    const imported = ir.cameFrom.get(name);
    const owner = imported ? ir.links.find((l) => !l.alias && l.module === imported)?.resolve?.() : ir;
    if (!owner || owner.name !== (imported ?? ir.name) || owner.roles.opaques.length || owner.simulatorOnly.has(name) ||
        !owner.funs.some((d) => d.name === name && d.qualifier === "puredef"))
      return errorAt(expr.span, "unsupported or opaque helper " + name);
  }
  if (printAction(r, ir) !== printAction(r)) return errorAt(r.condition.span, "typed projection disagrees with " + r.id);
  const lines = qnt.split("\n");
  const start = r.clauses.find((c) => c.role === "update" || c.role === "frame")!;
  return r.clauses.map((c) => {
    const guard = c.role === "guard";
    const target = guard || c.role === "update" || c.role === "frame" ? c : start;
    const line = target.span.line;
    const code = lines[line - 1];
    if (!code?.trim()) return errorAt(target.span, "missing generated line for " + target.id);
    const references = c.references.map((ref) => {
      if (!ref.startsWith("call/")) return ref;
      const name = ref.slice(5);
      return (ir.cameFrom.get(name) ?? ir.name) + "::" + name;
    });
    if (c.role === "input") {
      const p = r.inputs.find((input) => input.id === references[0])!;
      const owner = ir.typedefs.find((d) => d.name === p.type)?.module;
      references.push(owner ? owner + "." + p.type : p.type);
    }
    return {
      ...c, references, declaration: r.module + "." + (guard ? r.guard : r.action),
      generated: { file: ir.name + ".qnt", line, column: code.search(/\S/) + 1, end: code.length + 1 },
      interpretation: guard ? "precondition" : c.role === "input" ? "domain" : c.role === "update" || c.role === "frame" ? "postcondition" : "dispatch",
    };
  });
}
