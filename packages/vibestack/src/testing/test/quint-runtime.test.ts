import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { encodeQuint, QUINT_ENGINE, quintExpression, quintFailure, quintModule, quintTable, runQuint, type QuintProgram, type QuintRun } from "../../simulator.ts";

const dirs: string[] = [];
afterEach(() => { for (const dir of dirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true }); });
const options: QuintRun = { source: "probe.qnt", seed: 42n, steps: 5, samples: 1, traces: 1, mbt: true };

async function compile(body: string): Promise<QuintProgram> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "quint-runtime-"));
  dirs.push(dir);
  const file = path.join(dir, options.source);
  fs.writeFileSync(file, "module probe {\n" + body + "\n}");
  const { table, expression } = await quintModule(file, "probe");
  const [init, step, invariant] = ["init", "step", "good"].map((s) => quintExpression(encodeQuint(expression(s))));
  return { table: quintTable(encodeQuint(table)), init, step, invariant };
}

const counter = (step: string, good = "n >= 0", initial = "0") =>
  compile("var n: int\naction init = n' = " + initial + "\naction step = " + step + "\nval good = " + good);
const oneOf = () => counter("{ nondet add = Set(1, 2, 3).oneOf()\n n' = n + add }");
const big = (n: number | bigint) => ({ "#bigint": String(n) });

describe("pinned Quint runtime", () => {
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
    const quiet = await runQuint(model, { ...options, mbt: false });
    expect(quiet.payloads[0].vars).toEqual(["n"]);
    expect(quiet.payloads[0].states[0]).not.toHaveProperty("mbt::nondetPicks");
  });

  it("rejects stale or corrupted tables, incompatible picks, invalid budgets and ill-typed source", async () => {
    const model = await oneOf();
    for (const choices of [[], [{ index: -1n, bound: 3n }], [{ index: 1n, bound: 2n }], [{ index: 3n, bound: 3n }], Array(6).fill({ index: 1n, bound: 3n })])
      await expect(runQuint(model, { ...options, choices })).rejects.toMatchObject({ kind: "invalid" });
    for (const steps of [0.5, -1, NaN, Infinity]) await expect(runQuint(model, { ...options, steps })).rejects.toMatchObject({ kind: "invalid" });
    const bytes = encodeQuint(model.table);
    for (const encoded of ["{}", bytes.replace(QUINT_ENGINE, "other"), bytes.replace('"#int":"', '"#int":"!'), encodeQuint(model.init)])
      expect(() => quintTable(encoded)).toThrow();
    expect(() => quintExpression(bytes)).toThrow();
    await expect(counter("n' = true")).rejects.toMatchObject({ kind: "invalid" });
  });

  it("distinguishes early termination, runtime failure, timeout, cancellation and worker exit", async () => {
    const stopped = await runQuint(await counter("all { n < 2, n' = n + 1 }"), options);
    expect(stopped.payloads[0]).toMatchObject({ "#meta": { stoppedEarly: true, status: "ok" } });
    expect(stopped.payloads[0].states).toHaveLength(3);
    await expect(runQuint(await counter("n' = 10 / n"), options)).rejects.toMatchObject({ kind: "runtime" });
    const temporal = await compile("var n: int\naction init = n' = 0\naction step = n' = n\ntemporal good = always(n >= 0)");
    await expect(runQuint(temporal, options)).rejects.toMatchObject({ kind: "unsupported" });
    expect(quintFailure({ status: 1 })).toBe("violation");
    expect(quintFailure({ status: 4 })).toBe("unsupported");
    expect(quintFailure({ status: -1, stopped: "used more than 5 minutes of processor time" })).toBe("timeout");
    expect(quintFailure({ status: -1, stopped: "canceled" })).toBe("canceled");
    expect(quintFailure({ status: -1, stopped: "killed" })).toBe("crash");
  });
});
