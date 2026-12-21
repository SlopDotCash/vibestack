import { hash } from "node:crypto";
import fs from "node:fs";
import { parseArgs } from "node:util";
import type { QuintEx } from "@informalsystems/quint/dist/src/ir/quintIr.js";
import type { LookupTable } from "@informalsystems/quint/dist/src/names/base.js";
import type * as CliCommands from "@informalsystems/quint/dist/src/cliCommands.js";
import type * as CliHelpers from "@informalsystems/quint/dist/src/cliHelpers.js";
import type * as CliReporting from "@informalsystems/quint/dist/src/cliReporting.js";
import type { Builder, EvalFunction, buildExpr as buildQuintExpr } from "@informalsystems/quint/dist/src/runtime/impl/builder.js";
import type { CachedValue } from "@informalsystems/quint/dist/src/runtime/impl/Context.js";
import type { Rng } from "@informalsystems/quint/dist/src/rng.js";
import type { VarStorage } from "@informalsystems/quint/dist/src/runtime/impl/VarStorage.js";
import type { Evaluator } from "@informalsystems/quint/dist/src/runtime/impl/evaluator.js";
import type { RuntimeValue, RuntimeValueLambda as QuintLambdaValue } from "@informalsystems/quint/dist/src/runtime/impl/runtimeValue.js";

async function compactTrace(evaluator: Evaluator, mbt: boolean, batch?: QuintRun, probe = false) {
  const [{ rv, RuntimeValueVariant }, registers, itf] = await Promise.all([
    import("@informalsystems/quint/dist/src/runtime/impl/runtimeValue.js"),
    import("@informalsystems/quint/dist/src/runtime/impl/VarStorage.js"),
    import("@informalsystems/quint/dist/src/itf.js"),
  ]);
  const empty = rv.mkVariant("None", rv.mkTuple([]));
  const storage = evaluator.ctx.varStorage;
  const layout = () => ({
    source: storage.vars, target: storage.nextVars,
    outcome: probe ? storage.vars.find((reg) => reg.name === "outcome") : undefined,
    emitted: !probe && batch ? storage.vars.find((reg) => reg.name === "emitted") : undefined,
    entries: storage.vars.entrySeq().toArray().map(([key, reg]) => ({ reg, next: storage.nextVars.get(key), initial: registers.initialRegisterValue(reg.name) })),
    next: storage.nextVars.valueSeq().toArray().map((reg) => ({ reg, initial: registers.initialRegisterValue(reg.name) })),
  });
  let current = layout();
  let states: (() => RuntimeValue)[] = [];
  let width = 0;
  type Sample = { seed: bigint; trace: RuntimeValue[] };
  let extra: Sample | undefined;
  const positives: Sample[] = [];
  const seen = new Set<string>();
  const found = new Set<string>();
  const yes = rv.mkBool(true);
  if (batch) {
    const { recorder } = evaluator;
    const record = recorder.onRunReturn.bind(recorder);
    const call = recorder.onRunCall.bind(recorder);
    let seed = batch.seed;
    let widest = 1;
    recorder.onRunCall = () => {
      seed = recorder.rng.getState();
      call();
    };
    recorder.onRunReturn = (result, trace) => {
      record(result, trace);
      if ((width > widest || found.size) && trace.length === batch.steps + 1 && result.isRight() && result.value.toBool()) {
        const kept = recorder.bestTraces.some((t) => t.frame.args === trace);
        if (probe) {
          for (const name of found) seen.add(name);
          if (!kept && positives.length < batch.traces) positives.push({ seed, trace });
        } else {
          widest = width;
          extra = kept ? undefined : { seed, trace };
        }
      }
      found.clear();
      width = 0;
    };
  }
  const shift = () => {
    if (current.source !== storage.vars || current.target !== storage.nextVars) current = layout();
    const entries = current.entries;
    const values = entries.map(({ reg, next, initial }) => reg.value = next?.value ?? initial);
    const emitted = current.emitted?.value;
    if (emitted?.isRight() && "kind" in emitted.value && emitted.value.kind === "List") width = Math.max(width, emitted.value.toList().size);
    for (const item of current.next) item.reg.value = item.initial;
    for (const cached of storage.cachesToClear) cached.value = undefined;
    const picks = mbt ? Array.from(storage.nondetPicks) : undefined;
    const action = storage.actionTaken;
    if (probe && action?.startsWith("eval_can") && !seen.has(action)) {
      const result = current.outcome?.value;
      if (result?.isRight() && result.value instanceof RuntimeValueVariant &&
          result.value.label === "Out_" + action.slice(5) && result.value.value.equals(yes)) found.add(action);
    }
    states.push(() => {
      const fields: [string, RuntimeValue][] = [];
      for (const [i, v] of values.entries()) if (v.isRight()) fields.push([entries[i].reg.name, v.unwrap()]);
      if (picks) {
        fields.push([itf.NONDET_PICKS, rv.mkRecord(picks.map(([k, v]) => [k, v ? rv.mkVariant("Some", v) : empty]))]);
        fields.push([itf.ACTION_TAKEN, rv.mkStr(action ?? "")]);
      }
      return rv.mkRecord(fields);
    });
    storage.clearMetadata();
  };
  const get = () => {
    const snapshot = states.slice();
    return new Proxy(new Array<RuntimeValue>(snapshot.length).fill(empty), {
      get(target, key, receiver) {
        if (typeof key === "string" && /^\d+$/.test(key)) {
          const i = Number(key);
          if (snapshot[i] && target[i] === empty) target[i] = snapshot[i]();
        }
        return Reflect.get(target, key, receiver);
      },
    });
  };
  Object.assign(evaluator.ctx, { shift });
  Object.assign(evaluator.trace, {
    get, reset(values: RuntimeValue[] = []) { states = values.map((v) => () => v); },
    extend(value: RuntimeValue) { states.push(() => value); },
    dropLast() { states.pop(); },
  });
  const snapshot = ({ seed, trace }: Sample) => ({ seed, states: trace.map(rv.toQuintEx), result: true });
  return () => ({ widest: extra && snapshot(extra), positives: positives.map(snapshot) });
}

function pureOperators(program: QuintProgram) {
  const total = new Set("List Rec Tup Set and append concat eq field iadd idiv imul isub iff igt igte ilt ilte implies ite iuminus length neq not nth or slice tail union variant with head in contains intersect size excl subseteq put get keys range to replaceAt".split(" "));
  const checked = new Map<bigint, boolean>();
  const expression = (ex: QuintEx, local: Set<bigint>): boolean => {
    switch (ex.kind) {
      case "bool": case "int": case "str": return true;
      case "lambda": return expression(ex.expr, new Set([...local, ...ex.params.map((p) => p.id)]));
      case "let": return ex.opdef.qualifier !== "nondet" && ex.opdef.expr.kind !== "lambda" &&
        expression(ex.opdef.expr, local) && expression(ex.expr, new Set([...local, ex.opdef.id]));
      case "name": case "app": {
        const def = program.table.get(ex.id);
        if (def) {
          if (def.importedFrom?.kind === "instance" || (def.kind === "def" && def.qualifier === "action")) return false;
          if (local.has(def.id)) return ex.kind === "name";
          if (def.kind !== "def" || def.depth || (def.expr.kind === "lambda") !== (ex.kind === "app")) return false;
          if (!checked.has(def.id)) {
            checked.set(def.id, false);
            checked.set(def.id, expression(def.expr, new Set()));
          }
          if (!checked.get(def.id)) return false;
        }
        if (ex.kind === "name") return !!def;
        if (def || total.has(ex.opcode)) return ex.args.every((a) => a.kind !== "lambda" && expression(a, local));
        const count = ex.args.length;
        if (["foldl", "foldr", "select", "map", "exists", "forall", "filter"].includes(ex.opcode)) {
          return ex.args.every((a, i) => (a.kind === "lambda") === (i === count - 1) && expression(a, local));
        }
        if (ex.opcode === "matchVariant")
          return ex.args.every((a, i) => (a.kind === "lambda") === (i > 0 && i % 2 === 0) && expression(a, local));
        return false;
      }
    }
  };
  return (ex: QuintEx) => expression(ex, new Set());
}

function distinctExpressionIds(program: QuintProgram) {
  const ids = new Set<bigint>(), definitions = new Set<bigint>();
  const fresh = ({ id }: { id: bigint }) => {
    if (ids.has(id)) return false;
    ids.add(id);
    return true;
  };
  const visit = (expr: QuintEx): boolean => {
    if (!fresh(expr)) return false;
    if (expr.kind === "app") return expr.args.every(visit);
    if (expr.kind === "lambda") return expr.params.every(fresh) && visit(expr.expr);
    if (expr.kind === "let") return fresh(expr.opdef) && visit(expr.opdef.expr) && visit(expr.expr);
    return true;
  };
  for (const def of program.table.values()) {
    if (def.kind === "param" || def.depth || definitions.has(def.id)) continue;
    definitions.add(def.id);
    if (!fresh(def) || def.kind === "def" && !visit(def.expr)) return false;
  }
  return visit(program.init) && visit(program.step) && visit(program.invariant);
}

function registerListFold(
  builder: Builder,
  expr: Extract<QuintEx, { kind: "app" }>,
  buildExpr: typeof buildQuintExpr,
  RuntimeValueLambda: typeof QuintLambdaValue,
) {
  if (expr.args.length !== 3 || builder.table.has(expr.id) || builder.memo.has(expr.id)) return;
  const [input, initial, reducer] = expr.args;
  const param = input.kind === "app" && input.opcode === "field" && input.args.length === 2 &&
    input.args[1].kind === "str" && !builder.table.has(input.id) ? input.args[0] : input;
  if (param.kind !== "name" || builder.table.get(param.id)?.kind !== "param" || reducer.kind !== "lambda" || reducer.params.length !== 2) return;
  const fallback = buildExpr(builder, expr);
  const read = buildExpr(builder, input), start = buildExpr(builder, initial), step = buildExpr(builder, reducer);
  const failure = (result: ReturnType<EvalFunction>) =>
    result.mapLeft((error) => error.reference === undefined ? { ...error, reference: expr.id } : error);
  builder.memo.set(expr.id, (ctx) => {
    const source = read(ctx);
    if (source.isLeft()) return failure(source);
    if (!("kind" in source.value) || source.value.kind !== "List") return fallback(ctx);
    let acc = start(ctx);
    if (acc.isLeft()) return failure(acc);
    const lambda = step(ctx);
    if (lambda.isLeft()) return failure(lambda);
    const list = source.value.toList();
    if (!list.size) return acc;
    if (!(lambda.value instanceof RuntimeValueLambda)) return fallback(ctx);
    const fold = lambda.value.toArrow();
    for (const item of list) {
      acc = fold(ctx, [acc.value, item]);
      if (acc.isLeft()) return failure(acc);
    }
    return acc;
  });
}

async function prepareEvaluator(evaluator: Evaluator, program: QuintProgram) {
  const { buildExpr } = await import("@informalsystems/quint/dist/src/runtime/impl/builder.js");
  const builder: Builder = evaluator["builder"];
  if (builder.table !== program.table) throw new Error("Quint evaluator layout changed");
  if ([...program.table.values()].some((d) => d.importedFrom?.kind === "instance")) return;
  const { rv, RuntimeValueLambda } = await import("@informalsystems/quint/dist/src/runtime/impl/runtimeValue.js");
  const RecordValue = rv.mkRecord([]).constructor as new (fields: ReturnType<RuntimeValue["toOrderedMap"]>) => RuntimeValue;
  const fields = new Map<string, WeakMap<RuntimeValue, ReturnType<EvalFunction>>>();
  type Recent = { state?: RuntimeValue; second: Map<RuntimeValue, ReturnType<EvalFunction>> };
  const recent = new Map<bigint, Recent>();
  const cacheProjection = (expr: QuintEx, pure: boolean) => {
    if (expr.kind !== "app" || expr.args.length !== 2 || builder.memo.has(expr.id)) return;
    const op = builder.table.get(expr.id);
    if (op) {
      if (!pure || op.kind !== "def" || op.qualifier !== "puredef" || op.depth || op.expr.kind !== "lambda" || op.expr.params.length !== 2 || !safe(op.expr)) return;
      const [x, y] = expr.args.map((arg) => arg.kind === "name" && builder.table.get(arg.id));
      if (!x || !y || x.kind !== "param" || y.kind !== "param") return;
      const evaluate = buildExpr(builder, expr);
      const left = builder.paramRegistry.get(x.id), right = builder.paramRegistry.get(y.id);
      if (!left || !right) return;
      const row: Recent = recent.get(op.id) ?? { second: new Map() };
      recent.set(op.id, row);
      builder.memo.set(expr.id, (ctx) => {
        const a = left.value, b = right.value;
        if (a.isRight() && b.isRight() && a.value === row.state) {
          const known = row.second.get(b.value);
          if (known) return known;
        }
        return evaluate(ctx);
      });
      return;
    }
    const [input, rhs] = expr.args;
    const field = expr.opcode === "field" && rhs.kind === "str" ? rhs.value : undefined;
    if (field === undefined) {
      if (expr.opcode !== "eq" && expr.opcode !== "neq") return;
      if (rhs.kind === "name") {
        const value = builder.table.get(rhs.id);
        if (value?.kind !== "def" || value.depth || !nullaryVariant(value.expr)) return;
      } else if (rhs.kind !== "str" && rhs.kind !== "int" && rhs.kind !== "bool") return;
    }
    const param = field === undefined && input.kind === "app" && input.opcode === "field" &&
      input.args[1]?.kind === "str" && !builder.table.has(input.id) ? input.args[0] : input;
    if (param.kind !== "name") return;
    const def = builder.table.get(param.id);
    if (def?.kind !== "param") return;
    const values = (field !== undefined ? fields.get(field) : undefined) ?? new WeakMap<RuntimeValue, ReturnType<EvalFunction>>();
    if (field !== undefined) fields.set(field, values);
    const evaluate = buildExpr(builder, expr);
    const read = builder.paramRegistry.get(def.id);
    if (!read) return;
    const projected = param === input ? undefined : buildExpr(builder, input);
    builder.memo.set(expr.id, (ctx) => {
      const state = projected ? projected(ctx) : read.value;
      if (state.isLeft()) return evaluate(ctx);
      const known = values.get(state.value);
      if (known) return known;
      const result = evaluate(ctx);
      if (result.isRight()) values.set(state.value, result);
      return result;
    });
  };
  let distinct: boolean | undefined;
  const safe = pureOperators(program);
  const visited = new Set<bigint>();
  const nullaryVariant = (ex: QuintEx) => {
    if (ex.kind !== "app" || ex.opcode !== "variant" || builder.table.has(ex.id) || ex.args.length !== 2) return false;
    const [label, unit] = ex.args;
    return label.kind === "str" && unit.kind === "app" && unit.opcode === "Tup" && !unit.args.length && !builder.table.has(unit.id);
  };
  const constant = (expr: QuintEx, updates = false): boolean => {
    if (expr.kind === "str" || expr.kind === "int" || expr.kind === "bool") return true;
    if (expr.kind === "name") {
      const def = builder.table.get(expr.id);
      return !!def && def.kind === "def" && !def.depth && (def.qualifier === "pureval" || def.qualifier === "val" && nullaryVariant(def.expr)) && def.importedFrom?.kind !== "instance" && def.expr.kind !== "lambda";
    }
    if (expr.kind === "lambda") { constant(expr.expr, updates); return false; }
    if (expr.kind === "let") {
      if (updates && !builder.scopedCachedValues.has(expr.opdef.id)) builder.scopedCachedValues.set(expr.opdef.id, { value: undefined });
      constant(expr.opdef.expr, updates);
      constant(expr.expr, updates);
      return false;
    }
    const closed = expr.args.map((arg) => constant(arg, updates)).every(Boolean);
    if (expr.opcode === "with" && expr.args.length === 3 && expr.args[1].kind === "str" &&
        !builder.table.has(expr.id) && !builder.memo.has(expr.id) && updates) {
      const key = expr.args[1].value;
      const fallback = buildExpr(builder, expr);
      const input = buildExpr(builder, expr.args[0]);
      const value = buildExpr(builder, expr.args[2]);
      builder.memo.set(expr.id, (ctx) => {
        const source = input(ctx);
        if (source.isLeft()) return source;
        if (!(source.value instanceof RecordValue)) return fallback(ctx);
        const record = source.value.toOrderedMap();
        if (!record.has(key)) return fallback(ctx);
        const update = value(ctx);
        if (update.isLeft()) return update;
        return source.map(() => new RecordValue(record.set(key, update.value)));
      });
    }
    if (updates && expr.opcode === "foldl" && (distinct ??= distinctExpressionIds(program))) registerListFold(builder, expr, buildExpr, RuntimeValueLambda);
    cacheProjection(expr, updates);
    if (!closed || builder.table.has(expr.id) || !["List", "Set", "Tup", "to", "Rec", "variant", "iuminus"].includes(expr.opcode)) return false;
    if (!builder.memo.has(expr.id)) {
      const evaluate = buildExpr(builder, expr);
      let value: ReturnType<typeof evaluate> | undefined;
      builder.memo.set(expr.id, (ctx: Evaluator["ctx"]) => value ??= evaluate(ctx));
    }
    return true;
  };
  for (const def of program.table.values()) {
    if (def.kind !== "def" || visited.has(def.id)) continue;
    visited.add(def.id);
    constant(def.expr, def.qualifier === "puredef" && !def.depth && safe(def.expr));
  }

  const { lazyBuiltinLambda } = await import("@informalsystems/quint/dist/src/runtime/impl/builtins.js");
  const { evalNondet } = await import("@informalsystems/quint/dist/src/runtime/impl/nondet.js");
  const all = lazyBuiltinLambda("actionAll");
  const fixedChoices = (set: ReturnType<EvalFunction>) => {
    if (set.isLeft()) return;
    const bounds = set.value.bounds();
    if (bounds.length !== 1 || !bounds[0].isJust()) return;
    const size = bounds[0].value;
    if (size < 1n || size > 32n) return;
    const values = Array.from({ length: Number(size) }, (_, i) => set.value.pick([BigInt(i)].values()));
    if (values.every((v) => v.isRight())) return { values, size };
  };
  const pureGuard = (ex: QuintEx): EvalFunction | undefined => {
    const def = builder.table.get(ex.id);
    if (ex.kind !== "app" || def?.kind !== "def" || def.qualifier !== "puredef" || def.depth ||
        def.expr.kind !== "lambda" || def.expr.params.length !== ex.args.length || !safe(def.expr) ||
        !ex.args.every((a) => {
          const arg = builder.table.get(a.id);
          return a.kind === "name" && (arg?.kind === "var" || (arg?.kind === "def" && arg.qualifier === "nondet"));
        })) return;
    const original = buildExpr(builder, ex);
    const target = def.expr.params.map((p) => builder.paramRegistry.get(p.id));
    if (!target.every((reg) => reg !== undefined)) return original;
    const source = ex.args.map((arg) => buildExpr(builder, arg));
    const evaluate = buildExpr(builder, def.expr.expr);
    return (ctx) => {
      for (let i = 0; i < source.length; i++) {
        const input = source[i](ctx);
        if (input.isLeft()) return input;
        target[i].value = input;
      }
      return evaluate(ctx);
    };
  };
  const action = (ex: QuintEx): EvalFunction => {
    const built = builder.memo.get(ex.id);
    if (built) return built;
    const guard = ex.kind === "app" && ex.opcode === "actionAll" && ex.args.length && pureGuard(ex.args[0]);
    if (ex.kind === "name") {
      const def = builder.table.get(ex.id);
      if (def?.kind === "def" && def.qualifier === "action" && !def.depth) action(def.expr);
    } else if (ex.kind === "app" && ex.opcode === "actionAny") {
      ex.args.forEach(action);
    } else if (guard && ex.kind === "app") {
      const rest = ex.args.slice(1).map((arg) => buildExpr(builder, arg));
      const writes = ex.args.slice(1).every((arg) => arg.kind === "app" && arg.opcode === "assign" && !builder.table.has(arg.id));
      builder.memo.set(ex.id, (ctx) => {
        let result = guard(ctx);
        if (result.isLeft() || !result.value.toBool()) return result;
        if (!writes) return all(ctx, rest);
        for (const assign of rest) {
          result = assign(ctx);
          if (result.isLeft()) break;
        }
        return result;
      });
    } else if (ex.kind === "let" && ex.opdef.qualifier === "nondet" && ex.opdef.expr.kind === "app" && ex.opdef.expr.opcode === "oneOf") {
      const domain = ex.opdef.expr.args[0];
      if (process.env.QUINT_RETRY_NONDET_SMALLER_THAN !== undefined || !constant(domain) || !safe(domain)) return buildExpr(builder, ex);
      const { name, id } = ex.opdef;
      builder.initialNondetPicks.set(name, undefined);
      const picked: CachedValue = { value: undefined };
      builder.memo.set(id, () => picked.value!);
      const evaluate = buildExpr(builder, domain);
      const body = action(ex.expr);
      const prepare = (ctx: Evaluator["ctx"]): EvalFunction => {
        const choices = fixedChoices(evaluate(ctx));
        if (!choices) return evalNondet(name, picked, evaluate, body);
        const { values, size } = choices;
        return (ctx) => {
          const first = Number(ctx.rand(size));
          let i = first;
          let result;
          do {
            picked.value = values[i];
            result = body(ctx);
            if (result.isLeft() || result.value.toBool()) {
              ctx.varStorage.nondetPicks.set(name, picked.value.unwrap());
              break;
            }
            if (++i === values.length) i = 0;
          } while (i !== first);
          picked.value = undefined;
          return result;
        };
      };
      let run: EvalFunction | undefined;
      builder.memo.set(ex.id, (ctx) => (run ??= prepare(ctx))(ctx));
    }
    return buildExpr(builder, ex);
  };
  buildExpr(builder, program.init);
  action(program.step);
  buildExpr(builder, program.invariant);
  const seen = new Set<bigint>();
  for (const def of program.table.values()) {
    if (def.kind !== "def" || def.qualifier !== "puredef" || def.expr.kind !== "lambda" || def.depth || seen.has(def.id)) continue;
    seen.add(def.id);
    const evaluate = builder.memo.get(def.id);
    if (!evaluate || !safe(def.expr)) continue;
    const result = evaluate(evaluator.ctx);
    if (result.isLeft()) continue;
    const lambda: RuntimeValue = result.value;
    const call = lambda.toArrow();
    if (def.expr.params.length === 2) {
      const row: Recent = recent.get(def.id) ?? { second: new Map() };
      const { second } = row;
      const memo: typeof call = (ctx, args) => {
        if (args[0] !== row.state) { second.clear(); row.state = args[0]; }
        const hit = second.get(args[1]);
        if (hit) return hit;
        const value = call(ctx, args);
        if (value.isRight() && row.state === args[0] && second.size < 32) second.set(args[1], value);
        return value;
      };
      Object.assign(lambda, { toArrow: () => memo });
      continue;
    }
    let last: RuntimeValue[] | undefined;
    let value: ReturnType<typeof call>;
    const cached: typeof call = (ctx, args) => {
      if (last && last.length === args.length) {
        let same = true;
        for (let i = 0; i < args.length; i++) if (last[i] !== args[i]) { same = false; break; }
        if (same) return value;
      }
      const outcome = call(ctx, args);
      if (!outcome.isLeft()) { last = args; value = outcome; }
      return outcome;
    };
    Object.assign(lambda, { toArrow: () => cached });
  }
}

export function quintRandom(seed: bigint): Rng {
  let current = seed;
  const lane = (v: bigint) => BigInt.asUintN(64, v);
  const rotate = (v: bigint) => lane((v << 32n) | (lane(v) >> 32n));
  const draw = () => {
    const key = 0xfb9e125878fa6cb3n;
    const a = lane(current * key);
    current = lane(current + 1n);
    const b = lane(a + key);
    const x = rotate(a * a + a);
    const y = rotate(x * x + b);
    const z = rotate(y * y + a);
    return lane(z * z + b) >> 32n;
  };
  return {
    getState: () => current,
    setState(value) { current = lane(value < 0n ? -value : value); },
    next(bound) {
      if (bound <= 0n) throw new Error("invalid Quint choice bound");
      if (bound < 0x100000000n) return draw() % bound;
      let lower = 0n;
      let shift = 0n;
      while (bound >= 0x100000000n) {
        lower = (lower << 32n) | draw();
        shift += 32n;
        bound >>= 32n;
      }
      return ((draw() % bound) << shift) | lower;
    },
  };
}

function compactSnapshots(storage: VarStorage) {
  let source = storage.nextVars;
  let registers = source.valueSeq().toArray();
  const snapshot = () => {
    if (source !== storage.nextVars) {
      source = storage.nextVars;
      registers = source.valueSeq().toArray();
    }
    return { registers, values: registers.map((r) => r.value), picks: new Map(storage.nondetPicks), action: storage.actionTaken };
  };
  const recoverSnapshot = (saved: ReturnType<typeof snapshot>) => {
    for (let i = 0; i < saved.registers.length; i++) saved.registers[i].value = saved.values[i];
    storage.nondetPicks = saved.picks;
    storage.actionTaken = saved.action;
  };
  Object.assign(storage, { snapshot, recoverSnapshot });
}
export const POSITIVES = "positives.json";
export const WIDEST = "widest.json";
export const TABLE = "table.json";
export const LOCATIONS = "locations.json";
export const compiledAs = (name: string) => `${name}.expr.json`;

/** What a job is asked of this process (run.ts, `serve`): a command and its arguments, in a directory that holds its files. */
export interface Job { cwd: string; args: string[] }
/** What this process says while it runs: that it is ready, what a job writes, and how the job ended. */
export type Said = { ready: true } | { stream: "stdout" | "stderr"; chunk: string } | { status: number; retire?: true };

const RUNNABLE_ACTION = /^(?:(?:init|step|probe)$|eval_witnessStep_|eval_.+__[12]$)/;
const TABLE_CACHE_MAX_ENTRIES = 8;
const TABLE_CACHE_MAX_BYTES = 64 * 1024 * 1024;
const MAX_EVALUATOR_STDOUT_BYTES = 256 * 1024 * 1024;

const tableCache = new Map<string, { table: LookupTable; length: number }>();
let tableCacheBytes = 0;

function readTable(file: string): LookupTable {
  const buf = fs.readFileSync(file);
  const key = hash("sha256", buf);
  const hit = tableCache.get(key);
  if (hit) {
    tableCache.delete(key);
    tableCache.set(key, hit);
    return hit.table;
  }
  const table = quintTable(buf.toString("utf8"));
  if (buf.length <= TABLE_CACHE_MAX_BYTES) {
    while (tableCache.size >= TABLE_CACHE_MAX_ENTRIES || tableCacheBytes + buf.length > TABLE_CACHE_MAX_BYTES) {
      const oldest = tableCache.keys().next().value;
      if (oldest === undefined) break;
      tableCacheBytes -= tableCache.get(oldest)!.length;
      tableCache.delete(oldest);
    }
    tableCache.set(key, { table, length: buf.length });
    tableCacheBytes += buf.length;
  }
  return table;
}

const loadParser = (() => {
  let pending: Promise<{
    load: typeof CliCommands.load;
    parse: typeof CliCommands.parse;
    typecheck: typeof CliCommands.typecheck;
    toExpr: typeof CliHelpers.toExpr;
    writeOutputToJson: typeof CliReporting.writeOutputToJson;
  }> | undefined;
  return () => pending ??= Promise.all([
    import("@informalsystems/quint/dist/src/cliCommands.js"),
    import("@informalsystems/quint/dist/src/cliHelpers.js"),
    import("@informalsystems/quint/dist/src/cliReporting.js"),
  ]).then(([commands, helpers, reporting]) => ({
    load: commands.load,
    parse: commands.parse,
    typecheck: commands.typecheck,
    toExpr: helpers.toExpr,
    writeOutputToJson: reporting.writeOutputToJson,
  }));
})();

/** `quint typecheck --out <out> <input>`: the IR, or the errors, written where the CLI writes them. */
export async function typecheck(input: string, out: string) {
  const quint = await loadParser();
  const typed = await (await (await quint.load({ input, out })).asyncChain(quint.parse)).asyncChain(quint.typecheck);
  quint.writeOutputToJson(out, typed.isRight() ? typed.value : typed.value.stage);
  return typed.isRight() ? 0 : 1;
}

export const QUINT_ENGINE = "quint-ts/0.33.1:bigint/1:harness/1:itf/3";
export function requireQuintVersion(version: string) {
  if (!QUINT_ENGINE.startsWith("quint-ts/" + version + ":")) throw new QuintFault("unsupported", "Quint " + version + " does not match " + QUINT_ENGINE);
}
export type QuintProgram = { table: LookupTable; init: QuintEx; step: QuintEx; invariant: QuintEx };
export interface QuintRun {
  source: string;
  samples: number;
  steps: number;
  traces: number;
  seed: bigint;
  mbt: boolean;
  choices?: readonly { bound: bigint; index: bigint }[];
}
export class QuintFault extends Error {
  readonly kind: "invalid" | "unsupported" | "runtime";
  constructor(kind: QuintFault["kind"], message: string) {
    super(message);
    this.kind = kind;
  }
}

const object = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const invalid = (message: string): never => { throw new QuintFault("invalid", message); };

export const encodeQuint = (data: QuintEx | LookupTable): string => JSON.stringify({ engine: QUINT_ENGINE, data }, (_key, value: unknown) =>
  typeof value === "bigint" ? { "#int": value.toString() } :
  value instanceof Map ? { "#entries": [...value] } :
  value instanceof Set ? { "#items": [...value] } : value);

function decodeQuint(text: string): unknown {
  const decoded: unknown = JSON.parse(text, (key, value: unknown) => {
    if (key === "__proto__" || key === "constructor") return invalid("unsafe Quint key");
    if (!object(value) || Object.keys(value).length !== 1) return value;
    if ("#int" in value) {
      const v = value["#int"];
      return typeof v === "string" && /^(0|-?[1-9]\d*)$/.test(v) ? BigInt(v) : invalid("invalid Quint integer");
    }
    if ("#entries" in value) {
      const pairs: unknown = value["#entries"];
      if (!Array.isArray(pairs) || !pairs.every((pair) => Array.isArray(pair) && pair.length === 2)) return invalid("invalid Quint table");
      const map = new Map(pairs as [unknown, unknown][]);
      if (map.size !== pairs.length) return invalid("duplicate Quint table entries");
      return map;
    }
    if ("#items" in value) return Array.isArray(value["#items"]) ? new Set(value["#items"]) : invalid("invalid Quint set");
    return value;
  });
  return object(decoded) && decoded.engine === QUINT_ENGINE ? decoded.data : invalid("stale or malformed Quint input");
}

export function quintTable(encoded: string): LookupTable {
  const table = decodeQuint(encoded);
  if (!(table instanceof Map)) return invalid("expected a compiled table");
  for (const [id, def] of table) {
    if (typeof id !== "bigint" || !object(def) || typeof def.kind !== "string" || typeof def.id !== "bigint") return invalid("malformed Quint definition");
  }
  return table as LookupTable;
}

export function quintExpression(encoded: string): QuintEx {
  const expr = decodeQuint(encoded);
  if (!object(expr) || typeof expr.id !== "bigint" || expr.kind !== "name" || typeof expr.name !== "string") return invalid("malformed Quint expression");
  return { kind: "name", id: expr.id, name: expr.name };
}

export async function quintModule(input: string, main: string) {
  const quint = await loadParser();
  const checked = await (await (await quint.load({ input, main })).asyncChain(quint.parse)).asyncChain(quint.typecheck);
  const show = (loc: { source: string; start: { line: number; col: number } }) =>
    (loc.source.split(/[\\/]/).at(-1) ?? input) + ":" + (loc.start.line + 1) + ":" + (loc.start.col + 1);
  if (checked.isLeft()) {
    const { msg, stage } = checked.value;
    return invalid([...stage.errors.map((err) => err.explanation + " " + err.locs.map(show).join(", ")), msg].join("\n"));
  }
  const typed = checked.value;
  const module = typed.modules.find((m) => m.name === main);
  if (!module) return invalid("unknown Quint module " + main);
  const expression = (name: string): QuintEx => {
    const expr = quint.toExpr(typed, name);
    return expr.isRight() ? expr.value : invalid("could not resolve Quint expression " + name);
  };
  return { table: typed.resolver.table, expression, module, locations: () => Object.fromEntries([...typed.sourceMap].map(([id, loc]) => [String(id), show(loc)])) };
}

const runtime = () => Promise.all([
  import("@informalsystems/quint/dist/src/runtime/impl/evaluator.js"),
  import("@informalsystems/quint/dist/src/runtime/trace.js"),
  import("@informalsystems/quint/dist/src/rng.js"),
  import("@informalsystems/quint/dist/src/itf.js"),
]);

export async function runQuint(program: QuintProgram, options: QuintRun) {
  const { samples, steps, traces, choices, seed, mbt } = options;
  if (![samples, steps, traces].every(Number.isSafeInteger) || samples < 1 || steps < 0 || traces < 1
    || typeof seed !== "bigint" || seed < 0n || (choices && samples !== 1)) return invalid("invalid Quint budget, seed or replay");
  requireQuintVersion((await import("@informalsystems/quint/dist/src/version.js")).version);
  const [{ Evaluator }, { newTraceRecorder }, , { toItf }] = await runtime();
  const rng = quintRandom(seed);
  let index = 0;
  let incompatible: QuintFault | undefined;
  if (choices) rng.next = (bound) => {
    const choice = choices[index++];
    if (!choice || choice.bound !== bound || typeof choice.index !== "bigint" || choice.index < 0n || choice.index >= bound) {
      incompatible = new QuintFault("invalid", "missing or incompatible Quint pick " + index);
      throw incompatible;
    }
    return choice.index;
  };
  const recorder = newTraceRecorder(0, rng, traces);
  const evaluator = new Evaluator(program.table, recorder, rng, mbt);
  compactSnapshots(evaluator.ctx.varStorage);
  const batch = mbt && samples > traces && traces > 1 && program.step.kind === "name" && program.step.name;
  const supplemental = await compactTrace(evaluator, mbt, batch === "step" || batch === "probe" ? options : undefined, batch === "probe");
  await prepareEvaluator(evaluator, program);
  const result = evaluator.simulate(program.init, program.step, program.invariant, [], samples, steps, 1);
  if (incompatible) throw incompatible;
  if (result.status === "error") {
    const unsupported = result.errors.some((e) => /Runtime does not support|Unknown builtin|not implemented/.test(e.message));
    throw new QuintFault(unsupported ? "unsupported" : "runtime", result.errors.map((e) => "Runtime error " + e.code + " " + e.message + (e.reference === undefined ? "" : " [Quint #" + e.reference + "]")).join("\n"));
  }
  if (choices && index !== choices.length) return invalid("unused Quint picks");
  if (!result.bestTraces.length || !result.bestTraces.some((t) => t.states.length > 0)) throw new QuintFault("runtime", "no successful initial state");
  const payload = (trace: typeof result.bestTraces[number]) => {
    const itf = toItf(evaluator.varNames(), trace.states, mbt);
    if (itf.isLeft()) throw new QuintFault("unsupported", itf.value);
    return {
      "#meta": {
        format: "ITF", "format-description": "https://apalache-mc.org/docs/adr/015adr-trace.html",
        source: options.source, status: trace.result ? "ok" : "violation",
        engine: QUINT_ENGINE, seed: String(trace.seed),
        stoppedEarly: trace.result && trace.states.length < steps + 1,
      },
      ...itf.value,
    };
  };
  const payloads = result.bestTraces.filter((t) => t.states.length).map(payload);
  const extra = result.status === "ok" ? supplemental() : undefined;
  return { status: result.status, samples: result.samples, payloads, widest: extra?.widest && payload(extra.widest), positives: extra?.positives.map(payload) };
}

async function compile(input: string, main: string) {
  const { table, module, expression, locations } = await quintModule(input, main);
  fs.writeFileSync(LOCATIONS, JSON.stringify(locations()));
  const names = module.declarations.flatMap((d) =>
    (d.kind === "def" && (d.qualifier === "val" || (d.qualifier === "action" && RUNNABLE_ACTION.test(d.name))) ? [d.name] : []));
  for (const name of names) fs.writeFileSync(compiledAs(name), encodeQuint(expression(name)));
  fs.writeFileSync(TABLE, encodeQuint(table));
  return 0;
}

/** The file an `evaluate` writes: one state, whose fields are the values asked for. */
export const VALUES = "values.itf.json";

/**
 * `evaluate <input> --main <module> --out <ir>`: the IR of a typecheck, or its errors, where a typecheck writes them;
 * and, where there is no error, the value of every `pure val` of the module named `eval_…`, as one state of a trace.
 * Quint evaluates them here, in this process: nothing is simulated.
 */
async function evaluate(input: string, main: string, out: string) {
  const quint = await loadParser();
  const typed = await (await (await quint.load({ input, main, out })).asyncChain(quint.parse)).asyncChain(quint.typecheck);
  quint.writeOutputToJson(out, typed.isRight() ? typed.value : typed.value.stage);
  if (typed.isLeft()) return 1;
  const names = typed.value.modules.find((m) => m.name === main)?.declarations.flatMap((d) => (d.kind === "def" && d.qualifier === "pureval" && d.name.startsWith("eval_") ? [d.name] : [])) ?? [];
  const [{ Evaluator }, { newTraceRecorder }, { newRng }, { toItf }] = await runtime();
  const { expressionToString } = await import("@informalsystems/quint/dist/src/ir/IRprinting.js");
  const rng = newRng(1n);
  const evaluator = new Evaluator(typed.value.resolver.table, newTraceRecorder(0, rng, 1), rng);
  const asked = quint.toExpr(typed.value, `{ ${names.map((name) => `${name}: ${name}`).join(", ")} }`).unwrap();
  const state = evaluator.evaluate(asked);
  if (state.isLeft()) {
    // Which of them could not be computed, each on its own, for the error to name what was asked.
    for (const name of names) {
      const one = evaluator.evaluate(quint.toExpr(typed.value, name).unwrap());
      if (one.isLeft()) console.error(`error: ${name}: ${one.value.message ?? one.value.code}`);
    }
    return 2;
  }
  const trace = toItf(names, [state.value]);
  if (trace.isLeft()) {
    console.error(`error: ${trace.value}`);
    return 2;
  }
  const record = state.value;
  if (record.kind !== "app" || record.opcode !== "Rec") throw new Error("Quint did not return the requested record");
  const literals: Record<string, string> = {};
  for (let i = 0; i < record.args.length; i += 2) {
    const field = record.args[i];
    if (field.kind !== "str") throw new Error("Quint returned an unnamed result");
    literals[field.value] = expressionToString(record.args[i + 1]);
  }
  fs.writeFileSync(VALUES, JSON.stringify({ ...trace.value, literals }));
  return 0;
}

function expandOutItf(template: string, index: number, autoAppend: boolean): string {
  if (template.includes("{seq}")) return template.replaceAll("{seq}", String(index));
  if (autoAppend) {
    const parts = template.split(".");
    parts[0] += `${index}`;
    return parts.join(".");
  }
  return template;
}

type QuintOutcome = "ok" | "violation" | "runtime" | "invalid" | "unsupported" | "timeout" | "canceled" | "crash";

export function quintFailure(outcome: { status: number; stopped?: string }): QuintOutcome {
  if (outcome.stopped) {
    if (/timed out|time limit|exceeded|longer than|minutes/i.test(outcome.stopped)) return "timeout";
    if (/cancel|abort/i.test(outcome.stopped)) return "canceled";
    return "crash";
  }
  return (["ok", "violation", "runtime", "invalid", "unsupported"] as const)[outcome.status] ?? "crash";
}

async function run(input: string, o: Omit<QuintRun, "source"> & { step: string; invariant: string; itf: string }) {
  const expression = (name: string) => quintExpression(fs.readFileSync(compiledAs(name), "utf8"));
  const result = await runQuint({
    table: readTable(TABLE), init: expression("init"), step: expression(o.step), invariant: expression(o.invariant),
  }, { ...o, source: input });
  if (o.itf) {
    const bundle = o.itf.endsWith("bundle.itf.json");
    const shown = result.status === "violation" ? result.payloads.filter((t) => t["#meta"].status === "violation") : result.payloads;
    const payloads = bundle ? [shown] : shown;
    let bytes = 0;
    const write = (file: string, payload: unknown) => {
      const body = JSON.stringify(payload);
      if ((bytes += Buffer.byteLength(body)) > MAX_EVALUATOR_STDOUT_BYTES) throw new QuintFault("runtime", "Quint trace limit exceeded");
      fs.writeFileSync(file, body);
    };
    for (const [i, payload] of payloads.entries()) write(bundle ? o.itf : expandOutItf(o.itf, i, o.traces > 1), payload);
    if (bundle && result.widest) write(WIDEST, result.widest);
    if (bundle && result.positives?.length) write(POSITIVES, result.positives);
  }
  if (result.status === "violation") console.error("error: Invariant violated");
  return result.status === "ok" ? 0 : 1;
}

const text = { type: "string", default: "" } as const;
const simulationArgs = {
  main: text, step: text, invariant: text, "max-samples": text, "max-steps": text,
  "n-traces": text, "n-threads": text, seed: text, mbt: { type: "boolean", default: false }, "out-itf": text,
} as const;

export async function replayQuint(args: string[]) {
  const [command, input, ...options] = args;
  if (command !== "run" || !input?.endsWith(".qnt") || input.startsWith("-")) return invalid("expected quint run <harness.qnt>");
  const { values, tokens } = parseArgs({ args: options, tokens: true, options: { ...simulationArgs, backend: text } });
  const count = (v: string, min: number) => /^\d+$/.test(v) && Number.isSafeInteger(Number(v)) && Number(v) >= min;
  if (values.backend !== "typescript" || values["n-threads"] !== "1" || !values.mbt || !values.main || !values.invariant || !values.step
    || !/^\d+$/.test(values.seed) || !count(values["max-steps"], 0) || !count(values["max-samples"], 1) || !count(values["n-traces"], 1)
    || tokens.length !== new Set(tokens.map((t) => t.kind === "option" ? t.name : "")).size) {
    return invalid("expected a complete, single-threaded TypeScript replay command from vibestack check");
  }
  requireQuintVersion((await import("@informalsystems/quint/dist/src/version.js")).version);
  process.env.QUINT_RETRY_NONDET_SMALLER_THAN = "100";
  const flags = Object.entries(values).flatMap(([key, value]) => value === true ? ["--" + key] : value ? ["--" + key + "=" + value] : []);
  process.argv.splice(2, process.argv.length, "run", input, ...flags);
  await import("@informalsystems/quint/dist/src/cli.js");
}

function answer(args: string[]) {
  const { positionals: [command, input], values } = parseArgs({ args, allowPositionals: true, options: { ...simulationArgs, out: text } });
  if (command === "typecheck") return typecheck(input, values.out);
  if (command === "compile") return compile(input, values.main);
  if (command === "evaluate") return evaluate(input, values.main, values.out);
  if (command !== "run" || values["n-threads"] !== "1") return invalid("the worker runs one Quint simulation per shard");
  return run(input, { step: values.step, invariant: values.invariant, samples: Number(values["max-samples"]), steps: Number(values["max-steps"]), traces: Number(values["n-traces"]), seed: BigInt(values.seed), mbt: values.mbt, itf: values["out-itf"] });
}

if (import.meta.main) {
  const say = (said: Said) => process.send!(said);
  for (const stream of ["stdout", "stderr"] as const) {
    process[stream].write = (chunk: string | Uint8Array, ...rest: unknown[]) => {
      say({ stream, chunk: typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8") });
      const done = rest.find((r) => typeof r === "function");
      if (done) (done as () => void)();
      return true;
    };
  }
  process.once("disconnect", () => {
    process.exit();
  });
  const home = process.cwd();
  process.on("message", async ({ cwd, args }: Job) => {
    let status: number;
    try {
      process.chdir(cwd);
      status = await answer(args);
    } catch (error) {
      console.error(error instanceof QuintFault ? error.message : error instanceof Error ? error.stack : String(error));
      status = error instanceof QuintFault ? { runtime: 2, invalid: 3, unsupported: 4 }[error.kind] : 5;
    } finally {
      process.chdir(home);
    }
    say({ status });
  });
  say({ ready: true });
}
