import type { QuintEx } from "@informalsystems/quint/dist/src/ir/quintIr.js";
import { errorAt, safe } from "./formal-english.ts";
import type { FormalAction } from "./formal-action.ts";
import type { ModuleIR } from "./targets/types.ts";

const binary = new Map(Object.entries({
  and: "and", or: "or", eq: "is", neq: "is not", iadd: "plus", isub: "minus",
  ilt: "is less than", ilte: "is at most", igt: "is greater than", igte: "is at least",
}));

export function projectedExpressions(rule: Extract<FormalAction, { version: 2 }>, ir: ModuleIR) {
  const helpers = new Set([...rule.condition.helpers, ...rule.updates.flatMap((u) => u.value.helpers)]);
  let at = rule.condition.span;
  const fail = (): never => errorAt(at, "unsupported Quint expression or changed frame in " + rule.id);
  if (ir.name !== rule.module) return fail();
  const body = (name: string): QuintEx => {
    const expr: QuintEx = ir.funs.find((d) => d.name === name)?.expr;
    return expr?.kind === "lambda" ? expr.expr : fail();
  };
  const field = (key: QuintEx) => key.kind === "str" && /^[a-z]\w*$/.test(key.value) ? key.value : fail();
  const render = (ex: QuintEx, item?: string): string => {
    if (ex.kind === "bool" || ex.kind === "int" && safe(String(ex.value))) return String(ex.value);
    if (ex.kind === "str" && !ex.value) return '""';
    if (ex.kind === "name") {
      if (ex.name === rule.before) return "old";
      if (ex.name === item || ex.name === rule.actor?.name || ir.variants.has(ex.name)) return ex.name;
      if (rule.inputs.some((p) => p.name === ex.name)) return "input." + ex.name;
      return fail();
    }
    if (ex.kind !== "app") return fail();
    const { opcode, args } = ex;
    const part = (i: number) => render(args[i], item);
    const op = binary.get(opcode);
    if (op && args.length === 2) return "(" + part(0) + " " + op + " " + part(1) + ")";
    if (opcode === "iuminus" && args[0].kind === "int") return "-" + part(0);
    if (opcode === "ite") return "(if " + part(0) + " then " + part(1) + " else " + part(2) + ")";
    if (opcode === "field" && args[0].kind === "name") return part(0) + "." + field(args[1]);
    if (opcode === "length") return "length of " + part(0);
    if (opcode === "Rec") {
      const fields = args.flatMap((key, i) => i % 2 ? [] : [field(key) + ": " + part(i + 1)]);
      return "{ " + fields.join(", ") + " }";
    }
    if (opcode === "not" || opcode === "foldl") {
      const fold = opcode === "not" ? args[0] : ex;
      if (item || fold.kind !== "app" || fold.opcode !== "foldl") return fail();
      const [list, zero, fn] = fold.args;
      if (zero.kind !== "bool" || zero.value || fn.kind !== "lambda" || fn.params.length !== 2) return fail();
      const [acc, entry] = fn.params;
      const step = fn.expr;
      if (!/^std_some_\d+$/.test(acc.name) || step.kind !== "app" || step.opcode !== "or" || step.args.length !== 2
        || step.args[0].kind !== "name" || step.args[0].name !== acc.name) return fail();
      return (opcode === "not" ? "no " : "some ") + entry.name + " in " + render(list) + " satisfies (" + render(step.args[1], entry.name) + ")";
    }
    if (helpers.has(opcode)) return "call " + opcode + "(" + args.map((_, i) => part(i)).join(", ") + ")";
    return fail();
  };
  const guard = render(body(rule.guard));
  let state = body(rule.action);
  const updates: string[] = [];
  for (const { field: key, value, append } of rule.updates.toReversed()) {
    at = value.span;
    if (state.kind !== "app" || state.opcode !== "with" || field(state.args[1]) !== key) return fail();
    const rhs = state.args[2];
    if (append) {
      if (rhs.kind !== "app" || rhs.opcode !== "append" || render(rhs.args[0]) !== "old." + key) return fail();
      updates.unshift(render(rhs.args[1]));
    } else updates.unshift(render(rhs));
    state = state.args[0];
  }
  if (state.kind !== "name" || state.name !== rule.before) return fail();
  return { guard, updates };
}
