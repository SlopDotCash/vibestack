import type { QuintEx } from "@informalsystems/quint/dist/src/ir/quintIr.js";
import { errorAt, safe, type FormalExpr, type FormalRule } from "./formal-english.ts";
import type { FormalAction } from "./formal-action.ts";
import type { ModuleIR } from "./targets/types.ts";

const binary = new Map(Object.entries({
  and: "and", or: "or", eq: "is", neq: "is not", iadd: "plus", isub: "minus",
  ilt: "is less than", ilte: "is at most", igt: "is greater than", igte: "is at least",
}));

function integer(ex: QuintEx) {
  if (ex.kind === "int" && safe(String(ex.value))) return String(ex.value);
  if (ex.kind === "app" && ex.opcode === "iuminus" && ex.args.length === 1 && ex.args[0].kind === "int") {
    const n = "-" + ex.args[0].value;
    if (safe(n)) return n;
  }
}

function predicate(rule: FormalRule, guard: QuintEx): QuintEx {
  const limits = [...rule.inputs, ...rule.fields].filter((s) => s.domain.kind === "int");
  if (!limits.length) return guard;
  const fail = (): never => errorAt(rule.condition.span, "typed bounds disagree with " + rule.id);
  const pair = (ex: QuintEx, op: string) => ex.kind === "app" && ex.opcode === op && ex.args.length === 2 ? ex.args : fail();
  const [prefix, when] = pair(guard, "and");
  let bounds = prefix;
  for (let i = limits.length - 1; i >= 0; i--) {
    const slot = limits[i];
    const { domain, name } = slot;
    const matches = (ex: QuintEx) => rule.inputs.includes(slot) ? ex.kind === "name" && ex.name === name :
      ex.kind === "app" && ex.opcode === "field" && ex.args.length === 2 && ex.args[0].kind === "name" &&
      ex.args[0].name === rule.before && ex.args[1].kind === "str" && ex.args[1].value === name;
    const [rest, upper] = pair(bounds, "and");
    const [previous, lower] = i ? pair(rest, "and") : [rest, rest];
    const [low, first] = pair(lower, "ilte");
    const [second, high] = pair(upper, "ilte");
    if (domain.kind !== "int" || integer(low) !== String(domain.low) || integer(high) !== String(domain.high) || !matches(first) || !matches(second))
      return errorAt(slot.span, "typed bounds disagree with " + slot.id);
    bounds = previous;
  }
  return when;
}

export function projectedExpressions(rule: FormalAction, ir: ModuleIR) {
  const helpers = new Set(rule.version === 2 ? [...rule.condition.helpers, ...rule.updates.flatMap((u) => u.value.helpers)] : []);
  let at = rule.condition.span;
  const fail = (): never => errorAt(at, "unsupported Quint expression or changed frame in " + rule.id);
  const original = ir.origin(rule.action)?.formal;
  if (ir.name !== rule.module || original && (original.id !== rule.id || original.version !== rule.version)) return fail();
  const units = original?.version === 1 ? original : rule.version === 1 ? rule : undefined;
  const body = (name: string): QuintEx => {
    const def = ir.funs.find((d) => d.name === name);
    const expr: QuintEx = def?.expr;
    return def?.qualifier === "puredef" && expr?.kind === "lambda" ? expr.expr : fail();
  };
  const field = (key: QuintEx) => key.kind === "str" && /^[a-z]\w*$/.test(key.value) ? key.value : fail();
  const render = (ex: QuintEx, hint?: FormalExpr, item?: string): string => {
    if (ex.kind === "bool") return String(ex.value);
    const n = integer(ex);
    if (n !== undefined) {
      if (rule.version === 2) return n;
      return hint?.type.startsWith("int/") ? n + " " + hint.type.slice(4) : fail();
    }
    if (ex.kind === "str" && !ex.value && rule.version === 2) return '""';
    if (ex.kind === "name") {
      if (ex.name === rule.before && rule.version === 2) return "old";
      if (ex.name === item || ex.name === rule.actor?.name || ir.variants.has(ex.name)) return ex.name;
      if (rule.inputs.some((p) => p.name === ex.name)) return rule.version === 1 ? ex.name : "input." + ex.name;
      return fail();
    }
    if (ex.kind !== "app") return fail();
    const { opcode, args } = ex;
    const hints = hint?.kind === "binary" ? [hint.left, hint.right] : hint?.kind === "if" ? [hint.condition, hint.yes, hint.no] : [];
    const part = (i: number) => render(args[i], hints[i], item);
    const op = binary.get(opcode);
    if (op && args.length === 2) return "(" + part(0) + " " + op + " " + part(1) + ")";
    if (opcode === "ite" && args.length === 3) return "(if " + part(0) + " then " + part(1) + " else " + part(2) + ")";
    if (opcode === "field" && args.length === 2 && args[0].kind === "name") {
      const key = field(args[1]);
      if (args[0].name === item) return item + "." + key;
      if (args[0].name !== rule.before || rule.version === 1 && !rule.fields.some((f) => f.name === key)) return fail();
      return "old." + key;
    }
    if (rule.version === 1) return fail();
    if (opcode === "length" && args.length === 1) return "length of " + part(0);
    if (opcode === "Rec" && args.length && args.length % 2 === 0) {
      const fields = args.flatMap((key, i) => i % 2 ? [] : [field(key) + ": " + part(i + 1)]);
      return "{ " + fields.join(", ") + " }";
    }
    if (opcode === "not" || opcode === "foldl") {
      const fold = opcode === "not" && args.length === 1 ? args[0] : ex;
      if (item || fold.kind !== "app" || fold.opcode !== "foldl" || fold.args.length !== 3) return fail();
      const [list, zero, fn] = fold.args;
      if (zero.kind !== "bool" || zero.value || fn.kind !== "lambda" || fn.params.length !== 2) return fail();
      const [acc, entry] = fn.params;
      const step = fn.expr;
      if (!/^std_some_\d+$/.test(acc.name) || step.kind !== "app" || step.opcode !== "or" || step.args.length !== 2
        || step.args[0].kind !== "name" || step.args[0].name !== acc.name) return fail();
      return (opcode === "not" ? "no " : "some ") + entry.name + " in " + render(list) + " satisfies (" + render(step.args[1], undefined, entry.name) + ")";
    }
    if (helpers.has(opcode)) return "call " + opcode + "(" + args.map((_, i) => part(i)).join(", ") + ")";
    return fail();
  };
  const when = body(rule.guard);
  const guard = render(rule.version === 1 ? predicate(rule, when) : when, units?.condition);
  let state = body(rule.action);
  let output = "nothing";
  if (rule.version === 1 && rule.outputs.length) {
    at = rule.outputs[0].span;
    if (state.kind !== "app" || state.opcode !== "Rec" || state.args.length !== 4) return fail();
    const [stateKey, value, outKey, out] = state.args;
    if (field(stateKey) !== "state" || field(outKey) !== "out" || out.kind !== "app" || out.opcode !== "List" || out.args.length !== 1) return fail();
    output = render(out.args[0], units?.outputs[0]);
    state = value;
  }
  const updates: string[] = [];
  for (let i = rule.updates.length - 1; i >= 0; i--) {
    const update = rule.updates[i];
    const key = typeof update.field === "string" ? update.field : update.field.name;
    at = update.value.span;
    if (state.kind !== "app" || state.opcode !== "with" || state.args.length !== 3 || field(state.args[1]) !== key) return fail();
    const rhs = state.args[2];
    if ("append" in update && update.append) {
      if (rhs.kind !== "app" || rhs.opcode !== "append" || rhs.args.length !== 2 || render(rhs.args[0]) !== "old." + key) return fail();
      updates[i] = render(rhs.args[1]);
    } else updates[i] = render(rhs, units?.updates[i]?.value);
    state = state.args[0];
  }
  if (state.kind !== "name" || state.name !== rule.before) return fail();
  return { guard, updates, output };
}
