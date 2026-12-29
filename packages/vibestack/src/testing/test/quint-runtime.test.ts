import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { toItf } from "@informalsystems/quint/dist/src/itf.js";
import { newRng } from "@informalsystems/quint/dist/src/rng.js";
import { Evaluator } from "@informalsystems/quint/dist/src/runtime/impl/evaluator.js";
import { newTraceRecorder } from "@informalsystems/quint/dist/src/runtime/trace.js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { conformanceFound, simultaneousOutputs } from "../../conform.ts";
import { openCache, type Memory } from "../../cache.ts";
import { scratchTypecheck } from "../../compare.ts";
import type { Model } from "../../gen.ts";
import { simulated } from "../../gen/harness.ts";
import { parseSpec, readSpecs } from "../../parse.ts";
import { serve } from "../../run.ts";
import { absoluteEntries } from "../../path-entries.ts";
import { harnessFiles, readTrace, replay, positiveProbes, requireGuardWitness, search, simulate, simulation } from "../../simulate.ts";
import { compiledAs, TABLE, encodeQuint, QUINT_ENGINE, quintExpression, quintFailure, quintModule, quintRandom, quintTable, requireQuintVersion, runQuint, type QuintProgram, type QuintRun } from "../../simulator.ts";
import { generated, typecheckAll } from "../../units.ts";

const dirs: string[] = [];
afterEach(() => { vi.unstubAllEnvs(); for (const dir of dirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true }); });
const options: QuintRun = { source: "probe.qnt", seed: 42n, steps: 5, samples: 1, traces: 1, mbt: true };

async function compile(body: string, prelude = "", action = "step"): Promise<QuintProgram> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "quint-runtime-"));
  dirs.push(dir);
  const file = path.join(dir, options.source);
  fs.writeFileSync(file, prelude + "module probe {\n" + body + "\n}");
  const { table, expression } = await quintModule(file, "probe");
  const [init, step, invariant] = ["init", action, "good"].map((s) => quintExpression(encodeQuint(expression(s))));
  return { table: quintTable(encodeQuint(table)), init, step, invariant };
}

const counter = (step: string, good = "n >= 0", initial = "0") =>
  compile("var n: int\naction init = n' = " + initial + "\naction step = " + step + "\nval good = " + good);
const oneOf = () => counter("{ nondet add = Set(1, 2, 3).oneOf()\n n' = n + add }");
const big = (n: number | bigint) => ({ "#bigint": String(n) });

function inventoryRoot(suite: string) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "quint-" + suite + "-"));
  dirs.push(root);
  fs.writeFileSync(path.join(root, "package.json"), '{"name":"inventory","type":"module"}');
  return root;
}

async function inventoryModel(root: string, spec: ReturnType<typeof parseSpec>) {
  const memory = { root, fresh: true, used: new Set<string>() };
  const ir = await typecheckAll(memory, [spec]).get(spec.name);
  const model = generated(root, spec, ir, new Map());
  return { memory, model };
}

async function inventoryHarness(root: string, spec: ReturnType<typeof parseSpec>) {
  const { memory, model } = await inventoryModel(root, spec);
  return { memory, model, files: harnessFiles(spec, [spec], model), compileKey: {} };
}

async function compareEvaluator(model: QuintProgram, run: QuintRun) {
  const { seed, steps, samples, traces, mbt } = run;
  const choices: { bound: bigint; index: bigint }[] = [];
  const original = newRng(seed);
  const rng = { ...original, next(bound: bigint) {
    const index = original.next(bound);
    choices.push({ bound, index });
    return index;
  } };
  const evaluator = new Evaluator(model.table, newTraceRecorder(0, rng, traces), rng, mbt);
  const expected = evaluator.simulate(model.init, model.step, model.invariant, [], samples, steps, 1);
  const actual = await runQuint(model, run);
  expect(actual.status).toBe(expected.status);
  expect(actual.samples).toBe(expected.samples);
  expect(actual.payloads).toHaveLength(expected.bestTraces.length);
  for (const [i, trace] of expected.bestTraces.entries()) {
    const { "#meta": meta, ...data } = actual.payloads[i];
    expect(meta.seed).toBe(String(trace.seed));
    expect(meta.status).toBe(trace.result ? "ok" : "violation");
    expect(meta.stoppedEarly).toBe(trace.result && trace.states.length < steps + 1);
    expect(data).toEqual(toItf(evaluator.varNames(), trace.states, mbt).unwrap());
  }
  if (samples === 1) expect(await runQuint(model, { ...run, choices })).toEqual(actual);
  return actual;
}

async function compareFailure(model: QuintProgram, kind: "runtime" | "unsupported", code: string, seed = options.seed) {
  const rng = newRng(seed);
  const evaluator = new Evaluator(model.table, newTraceRecorder(0, rng), rng, true);
  const expected = evaluator.simulate(model.init, model.step, model.invariant, [], 1, options.steps, 1);
  expect(expected.status).toBe("error");
  expect(expected.errors[0]).toMatchObject({ code, reference: expect.any(BigInt) });
  const lines = expected.errors.map((error) => `Runtime error ${error.code} ${error.message} [Quint #${error.reference}]`);
  await expect(runQuint(model, { ...options, seed })).rejects.toMatchObject({ kind, message: lines.join("\n") });
}

describe("pinned Quint runtime", () => {
  it("keeps the simulated opaque table when the const line carries a trailing comment", () => {
    const qnt = "module m {\n  const hash: (str) => int // hashes a name\n  pure def f(s: str): int = hash(s)\n}\n";
    const out = simulated(qnt, [{ name: "hash", params: [{ name: "p0", type: { kind: "str" } }], result: { kind: "int" }, laws: [] } as any]);
    expect(out).toContain("var opaque_hash_else: int def hash(p0)");
    expect(out).not.toContain("// hashes a name var");
  });

  it("distinguishes the last allowed step from the first counterexample and the next run starts fresh", async () => {
    const model = await counter("n' = n + 1", "n <= 20");
    const passing = await runQuint(model, { ...options, steps: 20 });
    expect(passing.status).toBe("ok");
    expect(passing.payloads[0].states.at(-1)).toMatchObject({ n: big(20) });
    const failing = await runQuint(model, { ...options, steps: 24 });
    expect(failing.status).toBe("violation");
    expect(failing.payloads[0].states).toHaveLength(22);
    expect(failing.payloads[0].states.at(-1)).toMatchObject({ n: big(21) });
    expect(await runQuint(model, { ...options, steps: 20 })).toEqual(passing);
    expect((await runQuint(await counter("n' = n", "n > 0"), options)).payloads[0].states).toHaveLength(1);
  });

  it("retains integers above 64 bits and nested map, set, tuple and variant values", async () => {
    const wide = await counter("n' = n * 2048 + 2048", "n > 0", "9007199254740991");
    const result = await runQuint(wide, { ...options, steps: 1 });
    expect(result.status).toBe("ok");
    expect(result.payloads[0].states[1]).toMatchObject({ n: big(18446744073709551616n) });
    const values = await compile(`type Answer = Take(int) | No
      var v: int -> Set[(int, Answer)]
      action init = v' = Map(3 -> Set((-1, Take(18446744073709551617))))
      action step = v' = v
      val good = v.keys() == Set(3)`);
    expect((await runQuint(values, options)).payloads[0].states[0]).toMatchObject({
      v: { "#map": [[big(3), { "#set": [{ "#tup": [big(-1), { tag: "Take", value: big(18446744073709551617n) }] }] }]] },
    });
  });

  it("preserves scoped record updates, field order, value equality and the first failed replacement", async () => {
    const model = await compile(`type Row = { z: int, a: int, m: int }
      pure def updateRow(r: Row, amount: int): Row = {
        val x = r.z + amount
        val y = x + r.a
        { ...r, z: x, a: y, m: r.z }
      }
      var row: Row
      action init = row' = { z: 0, a: 0, m: 0 }
      action step = { nondet k = Set(1, 2).oneOf() row' = updateRow(row, k) }
      val good = Set(row, { a: row.a, z: row.z, m: row.m }).size() == 1 and row.z < 8`);
    const run = await compareEvaluator(model, { ...options, steps: 9 });
    expect(run.status).toBe("violation");
    expect(Object.keys(run.payloads[0].states[1].row as object)).toEqual(["a", "m", "z"]);
    for (const mbt of [true, false]) await compareEvaluator(model, { ...options, mbt, samples: 16, traces: 5 });
    await compareFailure(await compile(`type Row = { z: int, a: int }
      pure def bump(r: Row): Row = { ...r, z: r.z - 1, a: 1 / r.z }
      var row: Row
      action init = row' = { z: 1, a: 0 }
      action step = row' = bump(row)
      val good = true`), "runtime", "QNT503");
  });

  it("captures each fold iteration in a scoped zero-argument definition, including reused records", async () => {
    const model = await compile(`type Row = { z: int, a: int }
      pure def update(r: Row, n: int): Row = {
        pure val outer = r.a + n
        List(r, r, r).foldl(r, (acc, e) => {
          pure def cap(): int = outer + acc.z + e.a
          { ...e, a: cap, z: cap + 1 }
        })
      }
      var row: Row
      action init = row' = { z: 2, a: 1 }
      action step = { nondet k = Set(1, 2).oneOf() row' = update(row, k) }
      val good = Set(row, { a: row.a, z: row.z }).size() == 1`);
    for (const seed of [0n, 42n]) {
      expect((await compareEvaluator(model, { ...options, seed })).status).toBe("ok");
      for (const mbt of [true, false]) await compareEvaluator(model, { ...options, seed, samples: 17, traces: 5, mbt });
    }
  });

  it("preserves ordered list folds, repeated captures, empty inputs and the first failing element", async () => {
    const model = await compile(`type Row = { xs: List[int], total: int }
      pure def inner(xs: List[int], v: int): int = xs.foldl(v, (a, b) => a * 10 + b)
      pure def outer(r: Row): int =
        r.xs.foldl(r.total, (a, b) => {
          pure val offset = b + a
          inner(r.xs, offset)
        })
      var row: Row
      action init = row' = { xs: List(), total: 8 }
      action step = { nondet d = Set(1, 2, 3).oneOf()
        row' = { xs: List(d, 1, d), total: outer(row) } }
      val good = row.total >= 8`);
    for (const seed of [0n, 42n]) for (const mbt of [true, false]) {
      expect((await compareEvaluator(model, { ...options, seed, mbt })).status).toBe("ok");
      await compareEvaluator(model, { ...options, seed, mbt, samples: 17, traces: 5 });
    }
    const prefix = `pure def anyAbove(xs: List[int]): bool = xs.foldl(false, (a, b) => a or (16 / b > 1))
      var n: int
      action init = n' = 1
      action step = n' = n + 1
      val good = anyAbove(List(`;
    expect((await compareEvaluator(await compile(prefix + "n, 0))"), options)).status).toBe("ok");
    await compareFailure(await compile(prefix + "20, 0, n))"), "runtime", "QNT503");
    await compareFailure(await compile(`pure def empty(xs: List[int], d: int): int = xs.foldl(9 / d, (a, b) => a + b)
      var n: int
      action init = n' = 1
      action step = n' = n - 1
      val good = empty(List(), n) > 0`), "runtime", "QNT503");
    for (const alias of ["initial", "init", "reducer"]) {
      const aliased = await compile(`pure def sumOf(xs: List[int]): int = xs.foldl(0, (a, b) => a + b)
        var n: int
        action init = n' = 1
        action step = n' = sumOf(List(n, 2))
        val good = n >= 0`);
      const init = aliased.table.get(aliased.init.id);
      if (init?.kind !== "def" || init.expr.kind !== "app" || init.expr.opcode !== "assign") throw new Error("expected initializer");
      const literal = init.expr.args[1];
      expect(literal.kind).toBe("int");
      let changed = false;
      for (const def of aliased.table.values()) {
        if (def.kind !== "def" || def.name !== "sumOf" || def.expr.kind !== "lambda") continue;
        const body = def.expr.expr;
        if (body.kind !== "app" || body.opcode !== "foldl" || body.args[2].kind !== "lambda") continue;
        if (alias === "initial") Object.assign(body.args[1], { id: body.id });
        else if (alias === "init") Object.assign(body.args[1], { id: literal.id });
        else Object.assign(body.args[2], { id: body.args[1].id });
        changed = true;
      }
      expect(changed).toBe(true);
      if (alias !== "reducer") {
        const result = await compareEvaluator(aliased, options);
        expect(result.payloads[0].states[1]).toMatchObject({ n: big(alias === "initial" ? 3 : 4) });
      } else await compareFailure(aliased, "runtime", "QNT501");
    }
  });

  it("reports the first failing record or value before an absent replacement key in compiled input", async () => {
    for (const [source, value, expected] of [
      ["r", "n", "QNT501"],
      ["r", "1 / (n - n)", "QNT503"],
      ["List(r)[3]", "1 / (n - n)", "QNT510"],
    ]) {
      const model = await compile(`type Row = { z: int, a: int }
        pure def update(r: Row, n: int): Row = { ...${source}, a: ${value} }
        var row: Row
        action init = row' = { z: 2, a: 1 }
        action step = row' = update(row, 2)
        val good = true`);
      let replaced = false;
      for (const def of model.table.values()) {
        if (def.kind !== "def" || def.name !== "update" || def.expr.kind !== "lambda") continue;
        const body = def.expr.expr;
        if (body.kind !== "app" || body.opcode !== "with" || body.args[1].kind !== "str") continue;
        Object.assign(body.args[1], { value: "absent" });
        replaced = true;
      }
      expect(replaced).toBe(true);
      await compareFailure(model, "runtime", expected);
    }
  });

  it("uses both pure call parameters and preserves a later invalid denominator", async () => {
    const prefix = `type Row = { total: int }
      pure def readAt(r: Row, d: int): int = r.total / d
      pure def valid(r: Row, d: int, e: int): bool =
        readAt(r, d) == r.total / d and readAt(r, e) == r.total / e and readAt(r, d) == r.total / d
      var row: Row
      action init = row' = { total: 8 }
      action step = row' = { total: row.total + 2 }
      val good = valid(row, 1, `;
    const model = await compile(prefix + "2)");
    for (const mbt of [true, false]) {
      expect((await compareEvaluator(model, { ...options, samples: 17, traces: 5, mbt })).status).toBe("ok");
    }
    await compareFailure(await compile(prefix + "if (row.total > 10) 0 else 2)"), "runtime", "QNT503");
  });

  it("replays both archived streams using concrete choices and retains multi-trace action metadata", async () => {
    const model = await oneOf();
    const sets = [
      [[2,1,2,3,3],[2,1,1,1,3],[1,2,2,2,2],[1,3,1,1,2]],
      [[2,2,1,1,3],[3,3,1,2,2],[1,3,3,3,1],[2,2,2,1,1]],
    ];
    for (const picks of sets.flat()) {
      const choices = picks.map((n) => ({ bound: 3n, index: BigInt(n - 1) }));
      const { payloads } = await runQuint(model, { ...options, seed: 99n, choices });
      let n = 0;
      expect(payloads[0].states.slice(1)).toMatchObject(picks.map((add) => ({
        n: big(n += add), "mbt::actionTaken": "step", "mbt::nondetPicks": { add: { tag: "Some", value: big(add) } },
      })));
    }
    const batch = { ...options, samples: 4, traces: 4 };
    const multi = await runQuint(model, batch);
    expect(multi.payloads).toHaveLength(4);
    expect(multi.payloads[0].vars).toEqual(["n", "mbt::actionTaken", "mbt::nondetPicks"]);
    expect(await runQuint(model, batch)).toEqual(multi);
    for (const seed of [0n, (1n << 64n) - 1n, (1n << 100n) + 17n]) {
      const run = await compareEvaluator(model, { ...batch, seed });
      for (const sample of run.payloads) {
        const replay = await runQuint(model, { ...options, seed: BigInt(sample["#meta"].seed) });
        expect(replay.payloads).toEqual([sample]);
      }
    }
    const quiet = await runQuint(model, { ...options, mbt: false });
    expect(quiet.payloads[0].vars).toEqual(["n"]);
    expect(quiet.payloads[0].states[0]).not.toHaveProperty("mbt::nondetPicks");
  });

  it("keeps a widest output among full runs without changing budgets, seeds or failures", async () => {
    const source = "var emitted: List[int]\naction init = emitted' = List()\n"
      + "action step = { nondet n = 1.to(16).oneOf() emitted' = if (n == 16) List(n, n + 1) else List(n) }\n";
    const program = await compile(source + "val good = true");
    const run = { ...options, steps: 1, traces: 2, samples: 64 };
    const all = await compareEvaluator(program, { ...run, traces: run.samples });
    const widest = all.payloads.find((t) => (t.states[1].emitted as unknown[]).length === 2);
    expect(widest).toBeDefined();
    const kept = await compareEvaluator(program, run);
    expect(kept.samples).toBe(run.samples);
    expect(kept.payloads).toEqual(all.payloads.slice(0, run.traces));
    expect(kept.widest).toEqual(widest);
    const included = await compareEvaluator(program, { ...run, traces: all.payloads.indexOf(widest!) + 1 });
    expect(included.payloads).toContainEqual(widest);
    expect(included.widest).toBeUndefined();
    expect(await runQuint(program, run)).toEqual(kept);
    await compareEvaluator(program, { ...run, traces: 1 });
    await compareEvaluator(program, { ...run, mbt: false });
    const failed = await compareEvaluator(await compile(source + "val good = emitted.length() < 2"), run);
    expect(failed.widest).toBeUndefined();
  });

  it("prefers one probe for two unseen true guards and keeps earlier ties", () => {
    const probe = (name: string, result = true) => ({ evaluated: { name, result, picks: {} } });
    const a = probe("canAdd"), b = probe("canFix"), c = probe("canEdit");
    const first = [a, b], tie = [b, a];
    const guards = ["canAdd", "canFix", "canEdit"];
    expect(positiveProbes(guards, [[probe("canAdd", false)], [c]], [[a, a], [c, b], first, tie])).toEqual([first]);
    expect(positiveProbes(guards, [first], [[a, b], [probe("canEdit", false)]])).toEqual([]);
  });

  it("compares new positive guard probes without changing budgets, seeds or failures", async () => {
    const source = "type Out = Nothing | Out_canAdvance(bool)\nvar outcome: Out\naction init = outcome' = Nothing\n"
      + "action eval_canAdvance = { nondet n = 1.to(16).oneOf() outcome' = Out_canAdvance(n == 16) }\n"
      + "action probe = any { eval_canAdvance }\n";
    const program = await compile(source + "val good = true", "", "probe");
    const run = { ...options, steps: 1, traces: 2, samples: 64 };
    let added = 0;
    for (const seed of [1n, 42n, 99n]) {
      const full = await compareEvaluator(program, { ...run, seed, traces: run.samples });
      const first = full.payloads.find((t) => (t.states[1].outcome as { value?: boolean }).value === true);
      expect(first).toBeDefined();
      const kept = await compareEvaluator(program, { ...run, seed });
      expect(kept.payloads).toEqual(full.payloads.slice(0, run.traces));
      const included = full.payloads.indexOf(first!) < run.traces;
      expect(kept.positives).toEqual(included ? [] : [first]);
      if (!included) {
        added++;
        const replay = await runQuint(program, { ...options, steps: 1, seed: BigInt(first!["#meta"].seed) });
        expect(replay.payloads).toEqual([first]);
      }
      expect(await runQuint(program, { ...run, seed })).toEqual(kept);
    }
    expect(added).toBeGreaterThan(0);
    const bad = await compile(source + "val good = outcome != Out_canAdvance(true)", "", "probe");
    const failed = await compareEvaluator(bad, run);
    expect(failed.status).toBe("violation");
    expect(failed.positives).toBeUndefined();
  });

  it("agrees with Quint on wrapping seeds and wide choice domains", () => {
    for (const seed of [0n, 42n, (1n << 64n) - 2n, (1n << 82n) + 22n]) {
      const original = newRng(seed);
      const actual = quintRandom(seed);
      for (const width of [1n, 31n, 32n, 33n, 63n, 64n, 65n, 128n, 256n]) {
        for (const offset of [-1n, 0n, 1n]) {
          const bound = (1n << width) + offset;
          expect(actual.next(bound)).toBe(original.next(bound));
          expect(actual.getState()).toBe(original.getState());
        }
        original.setState(-width);
        actual.setState(-width);
      }
    }
  });

  it("matches stock retries, restores writes and picks on refusal and replays every draw", async () => {
    const model = await compile(`var n: int
      pure val sides = Set(1, 2)
      pure def accepts(x: int, a: int, b: int): bool = a == 2 and b == 3 and x < 3
      action init = n' = 0
      action writeWrong = { nondet wrong = sides.oneOf() n' = wrong + 100 }
      action fails = all { writeWrong, false }
      action advance = { nondet a = sides.oneOf() nondet b = 1.to(3).oneOf()
        all { accepts(n, a, b), n' = n + 1 } }
      action step = any { fails, advance }
      val good = n < 100`);
    const single = await compareEvaluator(model, options);
    expect(single.payloads[0].states).toHaveLength(4);
    expect(single.payloads[0].states[3]).toMatchObject({
      n: big(3), "mbt::actionTaken": "advance",
      "mbt::nondetPicks": { wrong: { tag: "None" }, a: { value: big(2) }, b: { value: big(3) } },
    });
    for (const mbt of [true, false]) await compareEvaluator(model, { ...options, mbt, samples: 20, traces: 7 });
    const forced = await runQuint(model, { ...options, steps: 1, choices: [
      { bound: 2n, index: 1n }, { bound: 2n, index: 1n },
      { bound: 2n, index: 0n }, { bound: 3n, index: 0n }, { bound: 3n, index: 0n },
    ] });
    expect(forced.payloads[0].states[1]).toMatchObject({
      n: big(1), "mbt::actionTaken": "advance",
      "mbt::nondetPicks": { wrong: { tag: "None" }, a: { value: big(2) }, b: { value: big(3) } },
    });
    const dynamic = await counter("{ nondet add = n.to(n + 2).oneOf() n' = n + add }", "n < 10", "1");
    await compareEvaluator(dynamic, { ...options, samples: 15, traces: 6 });
  });

  it("rolls back action metadata when a pure guard calls a refused action", async () => {
    const model = await compile(`var n: int
      action clue = false
      pure def allowed(s: int, a: int, b: int): bool = if (b == 0) clue else s >= a - 1
      action init = n' = 0
      action step = any { { nondet x = Set(0, 1).oneOf() nondet y = Set(0, 1).oneOf()
        all { allowed(n, x, y), n' = n + 1 } } }
      val good = n >= 0`);
    const run = await compareEvaluator(model, { ...options, seed: 1n, steps: 1 });
    expect(run.payloads[0].states[1]).toMatchObject({
      n: big(1), "mbt::actionTaken": "",
      "mbt::nondetPicks": { x: { value: big(1) }, y: { value: big(1) } },
    });
  });

  it("records actions reached through nested pure calls every time an argument repeats", async () => {
    const model = await compile(`var n: int
      action clue = true
      pure def nested(z: int): bool = z >= 0 and clue
      pure def allowed(s: int): bool = nested(s)
      action init = n' = 0
      action step = any { all { allowed(n), n' = n } }
      val good = n == 0`);
    const run = await compareEvaluator(model, { ...options, steps: 2 });
    expect(run.payloads[0].states.slice(1)).toMatchObject([0, 0].map((n) => ({
      n: big(n), "mbt::actionTaken": "clue", "mbt::nondetPicks": {},
    })));
  });

  it("indexes literal roles while retaining mutable variant payloads, retries and failed assignments", async () => {
    const roles = await compile(`import Roles.*
      var n: int
      var total: int
      action init = all { n' = 0, total' = 0 }
      action step = { nondet q = (-1).to(3).oneOf()
        nondet role = Set(Shopper, Staff, Shopper).oneOf()
        all { allowed(n, q, role), n' = n + 1, total' = total + q } }
      val good = n <= 3 and total == n * 2`, `module Roles {
        type Role = Shopper | Staff
        pure def allowed(m:int, q:int, by:Role): bool =
          m < 3 and q == 2 and (if (m % 2 == 0) by == Shopper else by == Staff)
      }\n`);
    const result = await compareEvaluator(roles, options);
    expect(result.payloads[0].states.slice(1)).toMatchObject(["Shopper", "Staff", "Shopper"].map((tag, i) => ({
      n: big(i + 1), total: big(2 * (i + 1)),
      "mbt::nondetPicks": { role: { value: { tag } }, q: { value: big(2) } },
    })));
    for (const mbt of [true, false]) await compareEvaluator(roles, { ...options, mbt, samples: 13, traces: 4 });
    const mutable = await compile(`type R = A | B(int)
      var n: int
      val selected = if (n == 0) A else B(n)
      action init = n' = 0
      action step = { nondet x = Set(selected).oneOf()
        n' = match x { | A => n + 1 | B(k) => k + 4 } }
      val good = n < 9`);
    const changed = await compareEvaluator(mutable, options);
    expect(changed.payloads[0].states.map((state) => state.n)).toEqual([0, 1, 5, 9].map(big));
    const bad = await compile(`var n: int
      var total: int
      pure def valid(k: int): bool = k >= 0
      action init = all { n' = 0, total' = 0 }
      action step = all { valid(n), n' = n + 1, total' = 1 / n }
      val good = total >= 0`);
    await compareFailure(bad, "runtime", "QNT503");
  });

  it("matches retries on both sides of the indexed domain limit and Quint's retry limit", async () => {
    for (const size of [1, 32, 33, 99, 100]) {
      const first = Number(newRng(options.seed).next(BigInt(size)));
      const target = (first + size - 1) % size;
      const model = await counter(`{ nondet x = 0.to(${size - 1}).oneOf()
        val selected = x == ${target}
        all { selected, n' = x + 1 } }`);
      const actual = await compareEvaluator(model, { ...options, steps: 1 });
      const retries = BigInt(process.env.QUINT_RETRY_NONDET_SMALLER_THAN ?? 100);
      const accepted = first === target || BigInt(size) < retries;
      expect(actual.payloads[0].states).toHaveLength(accepted ? 2 : 1);
      if (accepted) expect(actual.payloads[0].states[1]).toMatchObject({
        n: big(target + 1), "mbt::nondetPicks": { x: { value: big(target) } },
      });
    }
  });

  it("does not report a dormant branch failure and preserves the original error when selected", async () => {
    const model = await compile(`var n: int
      pure val bad = Set(1 / 0)
      action init = n' = 0
      action broken = { nondet x = bad.oneOf() n' = x }
      action safe = { nondet x = Set(1, 2).oneOf()
        val y = x + 1
        val z = y + x
        n' = n + z }
      action step = any { broken, safe }
      val good = n >= 0`);
    const accepted = await runQuint(model, { ...options, steps: 1, choices: [
      { bound: 2n, index: 0n }, { bound: 2n, index: 1n },
    ] });
    expect(accepted.payloads[0].states[1]).toMatchObject({ n: big(5), "mbt::actionTaken": "safe" });
    await expect(runQuint(model, { ...options, steps: 1, choices: [{ bound: 2n, index: 1n }] }))
      .rejects.toMatchObject({ kind: "runtime", message: expect.stringContaining("QNT503 Division by zero") });
    await compareEvaluator(model, { ...options, steps: 1, seed: 0n });
    await compareFailure(model, "runtime", "QNT503", 1n);
  });

  it("keeps instance overrides independent across calls and fresh runs", async () => {
    const model = await compile(`import Offset(N = 1) as A
      import Offset(N = 7) as B
      var n: int
      action init = n' = 0
      action step = n' = A::plus(n) + B::plus(n)
      val good = n >= 0`, "module Offset { const N: int pure def plus(x: int): int = x + N }\n");
    const result = await compareEvaluator(model, options);
    expect(result.payloads[0].states[1]).toMatchObject({ n: big(8) });
    expect(await runQuint(model, options)).toEqual(result);
  });

  it("rejects stale or corrupted tables, incompatible picks, invalid budgets and ill-typed source", async () => {
    const model = await oneOf();
    for (const choices of [[], [{ index: -1n, bound: 3n }], [{ index: 1n, bound: 2n }], [{ index: 3n, bound: 3n }], Array(6).fill({ index: 1n, bound: 3n })])
      await expect(runQuint(model, { ...options, choices })).rejects.toMatchObject({ kind: "invalid" });
    for (const steps of [0.5, -1, NaN, Infinity]) await expect(runQuint(model, { ...options, steps })).rejects.toMatchObject({ kind: "invalid" });
    for (const bad of [{ samples: 0 }, { traces: 0 }, { samples: 2, choices: [] }, { steps: 2 ** 53 }, { seed: -1n }]) {
      await expect(runQuint(model, { ...options, ...bad })).rejects.toMatchObject({ kind: "invalid" });
    }
    expect(() => requireQuintVersion("0.33.0")).toThrow(/does not match quint-ts/);
    const bytes = encodeQuint(model.table);
    for (const encoded of ["{}", bytes.replace(QUINT_ENGINE, "other"), bytes.replace('"#int":"', '"#int":"!'), encodeQuint(model.init)])
      expect(() => quintTable(encoded)).toThrow();
    const pair = [{ "#int": "1" }, { kind: "def", id: { "#int": "1" } }];
    const table = (pairs: unknown[]) => quintTable(JSON.stringify({ engine: QUINT_ENGINE, data: { "#entries": pairs } }));
    expect(() => table([pair, pair])).toThrow(/duplicate Quint table entries/);
    expect(() => table([pair.slice(1)])).toThrow(/invalid Quint table/);
    expect(() => table([["1", pair[1]]])).toThrow(/malformed Quint definition/);
    expect(() => quintExpression(encodeQuint(model.init).replace(QUINT_ENGINE, "stale"))).toThrow(/stale/);
    expect(() => quintExpression(bytes)).toThrow();
    await expect(counter("n' = true")).rejects.toMatchObject({ kind: "invalid" });
  });

  it("reloads a changed table and preserves per-job state in one worker across hard links", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "quint-worker-"));
    dirs.push(root);
    const owner = {};
    const worker = path.resolve(import.meta.dirname, "../../simulator.ts");
    const a = await oneOf();
    const b = await counter("{ nondet add = Set(7, 8, 9).oneOf()\n n' = n + add }");
    const bytes = encodeQuint(a.table);
    expect(encodeQuint(b.table)).toHaveLength(bytes.length);
    const shared = path.join(root, TABLE);
    const stale = bytes.replace(QUINT_ENGINE, "x".repeat(QUINT_ENGINE.length));
    const time = new Date(0);
    for (const [i, model] of [a, a, b, undefined, a].entries()) {
      const cwd = path.join(root, String(i));
      fs.mkdirSync(cwd);
      if (i !== 1) fs.writeFileSync(shared, model ? encodeQuint(model.table) : stale);
      fs.utimesSync(shared, time, time);
      fs.linkSync(shared, path.join(cwd, TABLE));
      const { init, step, invariant: good } = model ?? a;
      for (const [name, ex] of Object.entries({ init, step, good })) fs.writeFileSync(path.join(cwd, compiledAs(name)), encodeQuint(ex));
      const args = ["run", options.source, "--step", "step", "--invariant", "good", "--max-samples", "1",
        "--max-steps", String(i + 1), "--seed", String(i), "--n-traces", "1", "--n-threads", "1", "--mbt", "--out-itf", "bundle.itf.json"];
      const result = await serve(owner, worker, [], undefined, { cwd, args });
      if (!model) {
        expect(result.status).toBe(3);
        expect(result.stderr).toContain("stale or malformed Quint input");
      } else {
        expect(result.status, result.stderr).toBe(0);
        const expected = await compareEvaluator(model, { ...options, seed: BigInt(i), steps: i + 1 });
        expect(JSON.parse(fs.readFileSync(path.join(cwd, "bundle.itf.json"), "utf8"))).toEqual(expected.payloads);
      }
    }
    expect(encodeQuint(a.table)).toBe(bytes);
  });

  // examples/order/spec/index.md, "Story: Take back a payment"
  it("checks a payment reversal directly with Quint before changing the order", async () => {
    const root = inventoryRoot("reversal");
    const spec = readSpecs(path.resolve(import.meta.dirname, "../../../../../examples/order")).find((s) => s.name === "index")!;
    const memory = { root, fresh: true, used: new Set<string>() };
    const typed = typecheckAll(memory, [spec], root, undefined, scratchTypecheck);
    const model = generated(root, spec, await typed.get(spec.name), new Map());
    const source = "index.run.qnt";
    const { table, expression } = await quintModule(path.join(root, "gen", source), "index_run");
    const step = expression('if (last == "") addItem else if (last == "addItem") submit else if (last == "submit") pay else eval_canTakeBack');
    const program = { table, step, init: expression("init"), invariant: expression("inv") };
    const target = path.join(root, "order.ts");
    fs.writeFileSync(target, model.ts);
    const domain = await import(pathToFileURL(target).href);
    const integer = (value: number) => ({ bound: 8n, index: BigInt(value + 1) });
    const shopper = { bound: 2n, index: 0n };
    for (const [amount, by, allowed] of [[3, "Shopper", true], [4, "Shopper", true], [5, "Shopper", false], [0, "Shopper", false], [-1, "Shopper", false], [3, "Staff", false]] as const) {
      const choices = [integer(5), shopper, shopper, integer(4), shopper, integer(amount), by === "Shopper" ? shopper : { bound: 2n, index: 1n }];
      const result = await runQuint(program, { ...options, source, steps: 4, choices });
      expect(result.status).toBe("ok");
      const trace = readTrace(JSON.stringify(result.payloads[0]), model, false, false);
      expect(trace.slice(1, 4).map((s) => s.event?.type)).toEqual(["addItem", "submit", "pay"]);
      expect(trace[3].state).toEqual({ status: "Pending", units: 5, due: 25, paid: 4 });
      expect(trace[4].state).toEqual(trace[3].state);
      const evaluated = { name: "canTakeBack", picks: { amount, by }, result: allowed };
      expect(trace[4].evaluated).toEqual(evaluated);
      replay(domain, trace, model);
      expect(() => replay(domain, [...trace.slice(0, 4), { ...trace[4], evaluated: { ...evaluated, result: !allowed } }], model)).toThrow(/canTakeBack/);
    }
  });

  // examples/dashboard/spec/tracker.md, "A pass sends exactly the notes it records"
  it("replays dashboard reminders in owner order and rejects swapped, duplicated or dropped notes", async () => {
    const root = inventoryRoot("reminders");
    const specs = readSpecs(path.resolve(import.meta.dirname, "../../../../../examples/dashboard")).filter((s) => ["kernel", "tracker"].includes(s.name));
    const typed = typecheckAll({ root, fresh: true, used: new Set() }, specs);
    const models = new Map<string, Model>();
    for (const spec of specs) generated(root, spec, await typed.get(spec.name), models);
    const model = models.get("tracker")!;
    const source = "tracker.run.qnt";
    const { table, expression } = await quintModule(path.join(root, "gen", source), "tracker_run");
    const memory = { root, fresh: true, used: new Set<string>() };
    const spec = specs.find((s) => s.name === model.name)!;
    const batch = await simulate({ memory, model, files: harnessFiles(spec, specs, model) }, "inv", 6, 50);
    expect(batch.traces).toHaveLength(6);
    expect(batch.widest?.find((s) => s.out?.length === 2)?.out).toMatchObject([{ kind: "Update", to: "ama" }, { kind: "Today", to: "ama" }]);
    const [ana, ben, cal, ama] = [0n, 1n, 2n, 3n].map((index) => ({ bound: 4n, index }));
    const id = { bound: 4n, index: 0n }, due = { bound: 8n, index: 2n };
    const actions: [string, ...typeof id[]][] = [
      ["tick", ama], ["create", ben], ["setDue", id, due, ben], ["addOwner", id, cal, cal],
      ["handAddOwner", id, ben, ama], ["renameOwner", cal, ama, ana], ["notify", cal],
    ];
    const step = actions.reduceRight((next, [action], i) => `if (last == "${actions[i - 1]?.[0] ?? ""}") ${action} else ${next}`, "false");
    const program = { table, init: expression("init"), step: expression(step), invariant: expression("inv") };
    const result = await runQuint(program, { ...options, source, steps: actions.length, choices: actions.flatMap(([, ...picks]) => picks) });
    expect(result.status).toBe("ok");
    const trace = readTrace(JSON.stringify(result.payloads[0]), model, false, false);
    expect(trace.slice(1).map((s) => s.event?.type)).toEqual(actions.map(([name]) => name));
    const domain = await import(pathToFileURL(path.join(root, "gen/tracker.ts")).href);
    replay(domain, trace, model);
    replay(domain, batch.widest!, model);
    expect(batch.supplemental).toEqual([batch.widest]);
    const sent = (type: string, ...out: string[]) => [{ event: { type }, out }];
    const left = sent("notify", "a", "b"), right = sent("notify", "b", "a"), more = sent("notify", "a", "b", "c");
    const other = sent("dispatch", "a", "b");
    expect(simultaneousOutputs([left, sent("notify", "a", "b"), sent("dispatch", "a"), right, more, other])).toEqual([more, left, right, other]);
    const prefixes = batch.traces.flatMap((t) => t.slice(1).map((_, i) => t.slice(0, i + 2)));
    expect(conformanceFound(model, spec, prefixes, []).traces).toHaveLength(100);
    const found = conformanceFound(model, spec, [...prefixes, batch.widest!], []);
    expect(found.traces).toHaveLength(100);
    expect(found.traces).toContainEqual(batch.widest!.flatMap((s) => s.event ? [s.event] : []));
    const last = trace.at(-1)!;
    expect(last.out).toEqual(["ama", "ben"].map((to) => ({ kind: "Soon", task: 1, to, version: 1, at: 1, by: "", authorIsMember: false })));
    const [first, second] = last.out!;
    for (const out of [[second, first], [first, first], [first, second, second], [first]]) {
      expect(() => replay(domain, [...trace.slice(0, -1), { ...last, out }], model)).toThrow(/notify.*outputs/);
    }
  });

  it("requires the actual guard witness after a reported invariant violation", async () => {
    const root = inventoryRoot("allowance");
    const spec = parseSpec(root, "spec/index.md", [
      "# Inventory", "", "### One slot", "", "```quint",
      "pure val initial = 0", "pure def canFill(used: int): bool = used == 0",
      "pure def fill(used: int): int = used + 1", "```",
    ].join("\n"));
    const harness = await inventoryHarness(root, spec);
    const { model } = harness;
    const domain = await import(pathToFileURL(path.join(root, "gen/index.ts")).href);
    const yes = await simulate(harness, "never_allows_canFill", 1, 1, "step", false, 1, 1);
    const no = await simulate(harness, "never_refuses_canFill", 1, 8, "probe", false, 5, 1);
    for (const run of [yes, no]) {
      expect(run.broken).toBe(true);
      replay(domain, run.traces[0], model);
    }
    requireGuardWitness(yes.traces, "fill", "canFill", "allows", yes.again);
    requireGuardWitness(no.traces, "fill", "canFill", "refuses", no.again);
    expect(() => requireGuardWitness(no.traces, "fill", "canFill", "allows", "retry")).toThrow("no matching trace (retry)");
    expect(() => requireGuardWitness(yes.traces, "fill", "canFill", "refuses", "retry")).toThrow("no matching trace");
    expect(() => requireGuardWitness(no.traces, "edit", "canEdit", "refuses", "retry")).toThrow("no matching trace");
    expect(() => requireGuardWitness([[]], "fill", "canFill", "allows", "retry")).toThrow("no matching trace");
  });

  it("selects one witness in shard order and replays it on fresh and cached searches", async () => {
    const root = inventoryRoot("selection");
    vi.stubEnv("PATH", absoluteEntries(process.env.PATH));
    openCache(root);
    const spec = parseSpec(root, "spec/index.md", [
      "# Inventory", "", "### Available stock", "", "```quint",
      "pure val initial = 0", "pure val qtyValues = Set(1, 4)",
      "pure def place(used: int, qty: int): int = used + qty",
      "pure def sometimesEnough(used: int): bool = used >= 4", "```",
    ].join("\n"));
    const harness = await inventoryHarness(root, spec);
    const { memory, model } = harness;
    const goal = "never_sometimesEnough";
    const batch = await simulate(harness, goal, 4, 4000, "step", true);
    expect(batch.traces.map((t) => t.map((s) => s.state))).toEqual([[0, 1, 5], [0, 4], [0, 4], [0, 4]]);
    for (const fresh of [false, true]) {
      const lengths: number[] = [];
      const run = await search({ ...harness, memory: { ...memory, fresh }, onCounterexample: (s) => lengths.push(s.length) }, goal, "step", [20], 4000);
      expect(run).toEqual({ broken: true, traces: [batch.traces[0]], again: batch.again });
      expect(lengths).toEqual([3]);
    }
    const second = await simulate(harness, goal, 1, 2000, "step", true, 1, 2, 2);
    expect(second.traces.map((t) => t.map((s) => s.state))).toEqual([[0, 4]]);
    const args = second.again.split("pnpm exec vibestack ")[1].split(" ");
    const cli = path.resolve(import.meta.dirname, "../../spec.ts");
    const replay = spawnSync(process.execPath, [cli, ...args, "--out-itf", "replay.itf.json"], { cwd: root, encoding: "utf8" });
    expect(replay.status, replay.stderr).toBe(1);
    expect(replay.stderr).toContain("Invariant violated");
    expect(readTrace(fs.readFileSync(path.join(root, "replay.itf.json"), "utf8"), model, false, false)).toEqual(second.traces[0]);
    const aborted = { ...harness, memory: { ...memory, fresh: false, actionSignal: AbortSignal.abort() } };
    await expect(search(aborted, goal, "step", [20], 4000)).rejects.toThrow(/abort|cancel/i);
  });

  it("replays the displayed shortest failure when an earlier shard took a longer path", async () => {
    const root = inventoryRoot("shards");
    const spec = parseSpec(root, "spec/index.md", [
      "# Inventory", "", "### Available stock", "", "```quint",
      "pure val initial = 0", "pure val qtyValues = Set(1, 4)",
      "pure def place(used: int, qty: int): int = used + qty",
      "pure def alwaysWithinStock(used: int): bool = used < 3", "```",
    ].join("\n"));
    const { memory, model } = await inventoryModel(root, spec);
    const domain = await import(pathToFileURL(path.join(root, "gen/index.ts")).href);
    const { said } = await simulation(memory, spec, [spec], model, domain, 1);
    const detail = said[0].detail;
    expect(detail).toContain('place{"qty":4}');
    expect(detail).not.toContain('place{"qty":1}');
    const args = detail.split("pnpm exec vibestack ")[1].split(" ");
    const cli = path.resolve(import.meta.dirname, "../../spec.ts");
    const env = { ...process.env, QUINT_RETRY_NONDET_SMALLER_THAN: "invalid" };
    for (const extra of [["--backend=rust"], ["--seed", "0"], ["--backend", "typescript"], ["--unknown"]]) {
      const invalid = spawnSync(process.execPath, [cli, ...args, ...extra], { cwd: root, encoding: "utf8", env });
      expect(invalid.status).toBe(1);
      expect(invalid.stderr).toMatch(/expected a complete|Unknown option/);
    }
    const replay = spawnSync(process.execPath, [cli, ...args, "--out-itf", "replay.itf.json"], {
      cwd: root, encoding: "utf8", env,
    });
    expect(replay.status, replay.stderr).toBe(1);
    expect(replay.stderr).toContain("Invariant violated");
    const trace = readTrace(fs.readFileSync(path.join(root, "replay.itf.json"), "utf8"), model, false, false);
    expect(trace).toMatchObject([{ state: 0 }, { event: { type: "place", qty: 4 }, state: 4 }]);
  });

  it("restores and replays the exact temporal failure after a simulation cache hit", async () => {
    const root = inventoryRoot("temporal");
    vi.stubEnv("PATH", absoluteEntries(process.env.PATH));
    openCache(root);
    const spec = parseSpec(root, "spec/index.md", [
      "# Inventory", "", "### Expiry", "", "```quint",
      "pure val initial = 0", "pure val qtyValues = Set(1, 4)",
      "pure def canPlace(used: int): bool = used < 5",
      "pure def place(used: int, qty: int): int = if (used == 0) qty else used + 5",
      'pure val eval_witness_canPlace = ("place", 1)',
      "pure def leadsToReleased(used: int, later: int): bool = used != 4 or later == 0",
      "pure val within_leadsToReleased = 1", 'pure val fair_place = "weak"', "```",
    ].join("\n"));
    const { memory, model } = await inventoryModel(root, spec);
    let loads = 0;
    const load = () => { loads++; return import(pathToFileURL(path.join(root, "gen/index.ts")).href); };
    const fresh = await simulation(memory, spec, [spec], model, load, 5);
    expect(fresh.said[0].summary).toContain("within_leadsToReleased = 1");
    const ordinary = path.join(root, "gen/traces/index.ordinary");
    fs.renameSync(ordinary, path.join(root, "original"));
    const cached = await simulation({ root, fresh: false, used: new Set() }, spec, [spec], model, load, 5);
    expect(loads).toBe(1);
    expect(cached).toEqual(fresh);
    const detail = cached.said[0].detail;
    expect(detail).toMatch(/place\{"qty":4\}\s+-> state = 4.*owed from here\s+place\{"qty":4\}\s+-> state = 9.*bound runs out here/);
    expect(detail).toContain("Quint replays the states");
    const args = detail.split("pnpm exec vibestack ")[1].split(" ");
    expect(args.slice(0, 3)).toEqual(["quint", "run", "gen/traces/index.ordinary/index.run.qnt"]);
    expect(fs.readFileSync(path.join(root, args[2]), "utf8")).toBe(model.harness);
    expect(fs.readFileSync(path.join(ordinary, "index.qnt"), "utf8")).not.toContain("eval_witness");
    const cli = path.resolve(import.meta.dirname, "../../spec.ts");
    const replay = spawnSync(process.execPath, [cli, ...args, "--out-itf", "replay.itf.json"], {
      cwd: root, encoding: "utf8", env: { ...process.env, QUINT_RETRY_NONDET_SMALLER_THAN: "0" },
    });
    expect(replay.status, replay.stderr).toBe(0);
    const trace = readTrace(fs.readFileSync(path.join(root, "replay.itf.json"), "utf8"), model, false, false);
    expect(trace).toMatchObject([{ state: 0 }, { event: { type: "place", qty: 4 }, state: 4 }, { event: { type: "place", qty: 4 }, state: 9 }]);
  });

  it("replays offline with explicit TypeScript, safe budgets, zero steps and large seeds", () => {
    const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "quint-offline-")));
    dirs.push(root);
    fs.writeFileSync(path.join(root, options.source), "module probe { var n: int action init = n' = 0 action step = all { n < 1, n' = n + 1 } val good = n <= 1 }");
    const cli = path.resolve(import.meta.dirname, "../../spec.ts");
    const home = path.join(root, "absent");
    const out = path.join(root, "trace.itf.json");
    const replay = (samples: number, steps: number, traces: number, backend = "typescript") => spawnSync(process.execPath, [
      "--permission", "--allow-fs-read=*", "--allow-fs-write=" + root,
      cli, "quint", "run", options.source, ...(backend ? ["--backend=" + backend] : []), "--main", "probe", "--step", "step", "--invariant", "good",
      "--max-samples", String(samples), "--max-steps", String(steps), "--mbt", "--seed", String((1n << 100n) + 17n),
      "--n-threads", "1", "--n-traces", String(traces), "--out-itf", out,
    ], { cwd: root, encoding: "utf8", env: { ...process.env, QUINT_HOME: home, NODE_DISABLE_COMPILE_CACHE: "1" } });
    for (const rejected of [replay(1, 1, 1, ""), replay(1, 1, 1, "rust"), replay(0, 1, 0), replay(1, 1, 0), replay(1, 2 ** 53, 1)]) {
      expect(rejected.status).toBe(1);
      expect(rejected.stderr).toContain("expected a complete, single-threaded TypeScript replay");
    }
    expect(fs.existsSync(out)).toBe(false);
    for (const steps of [0, 1]) {
      const ran = replay(1, steps, 1);
      expect(ran.status, ran.stderr).toBe(0);
      expect(JSON.parse(fs.readFileSync(out, "utf8")).states).toMatchObject([{ n: big(0) }, { n: big(1) }].slice(0, steps + 1));
      fs.unlinkSync(out);
    }
    expect(fs.existsSync(home)).toBe(false);
  });

  it("keeps each queued witness goal and seed after a failed or canceled preflight", async () => {
    vi.stubEnv("QUINT_RETRY_NONDET_SMALLER_THAN", "invalid external retry policy");
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "quint-witness-"));
    dirs.push(root);
    const blocked = path.join(root, "package.json");
    fs.writeFileSync(blocked, '{"name":"counter","type":"module"}');
    const spec = parseSpec(root, "spec/index.md", [
      "# Counter", "", "### Counting", "", "```quint", "pure val initial = 0",
      "pure def tick(n: int): int = n + 1", "pure def alwaysSafe(n: int): bool = n >= 0",
      "pure def sometimesOne(n: int): bool = n == 1", "pure def sometimesTwo(n: int): bool = n == 2", "```",
    ].join("\n"));
    const memory = { root, fresh: true, used: new Set<string>() };
    const staged = new Map<string, string>();
    const ir = await typecheckAll(memory, [spec], root, staged).get(spec.name);
    const model = generated(root, spec, ir, new Map(), staged);
    const harness = { memory, model, files: harnessFiles(spec, [spec], model), compileKey: {} };
    const one = "never_sometimesOne", two = "never_sometimesTwo";
    const probe = (goal: string, seed: number, changes: Partial<Memory> = {}) =>
      simulate({ ...harness, memory: { ...memory, ...changes } }, goal, 1, 200000, "step", false, 20, seed, 32);
    const first = await probe(one, 11);
    const second = await probe(two, 41);
    expect(first.broken).toBe(true);
    expect(second.broken).toBe(true);
    expect(second.again).not.toContain("invalid external retry policy");
    expect(second.again).toContain("pnpm exec vibestack quint run gen/index.run.qnt --backend=typescript");
    const [error, canceled, later, retry] = await Promise.allSettled([
      probe(two, 1, { root: blocked }), probe(one, 2, { actionSignal: AbortSignal.abort() }),
      probe(two, 41), probe(one, 11),
    ]);
    expect(error).toMatchObject({ status: "rejected", reason: { code: expect.stringMatching(/^(?:ENOTDIR|ENOENT)$/) } });
    expect(canceled).toMatchObject({ status: "rejected", reason: { message: expect.stringContaining("canceled") } });
    expect(later).toEqual({ status: "fulfilled", value: second });
    expect(retry).toEqual({ status: "fulfilled", value: first });
  });

  it("distinguishes early termination, runtime failure, timeout, cancellation and worker exit", async () => {
    const stopped = await runQuint(await counter("all { n < 2, n' = n + 1 }"), options);
    expect(stopped.payloads[0]).toMatchObject({ "#meta": { stoppedEarly: true, status: "ok" } });
    expect(stopped.payloads[0].states).toHaveLength(3);
    await expect(runQuint(await counter("n' = 10 / n"), options)).rejects.toMatchObject({ kind: "runtime" });
    const failedGuard = await compile(`var n: int
      pure def accepted(x: int, p: int): bool = p / x > 0
      action init = n' = 0
      action step = { nondet add = Set(1, 2).oneOf() all { accepted(n, add), n' = n + add } }
      val good = n >= 0`);
    await compareFailure(failedGuard, "runtime", "QNT503");
    const temporal = await compile("var n: int\naction init = n' = 0\naction step = n' = n\ntemporal good = always(n >= 0)");
    await expect(runQuint(temporal, options)).rejects.toMatchObject({ kind: "unsupported" });
    await compareFailure(temporal, "unsupported", "QNT501");
    const shortCircuit = await compile("var n: int\naction init = n' = 0\naction step = n' = n\ntemporal good = true or always(n >= 0)");
    await compareEvaluator(shortCircuit, options);
    expect(quintFailure({ status: 1 })).toBe("violation");
    expect(quintFailure({ status: 4 })).toBe("unsupported");
    expect(quintFailure({ status: -1, stopped: "used more than 5 minutes of processor time" })).toBe("timeout");
    expect(quintFailure({ status: -1, stopped: "canceled" })).toBe("canceled");
    expect(quintFailure({ status: -1, stopped: "killed" })).toBe("crash");
  });
});
