import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Simulator } from "../src/graph.ts";

describe('Studio simulation step results (spec/index.md, "Story: Preview the app")', () => {
  let root: string;
  let simulator: Simulator;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "studio-step-result-"));
    fs.writeFileSync(path.join(root, "package.json"), '{"type":"module"}');
    fs.mkdirSync(path.join(root, "gen"));
    simulator = new Simulator();
  });

  afterEach(async () => {
    await simulator.close();
    fs.rmSync(root, { recursive: true, force: true });
  });

  function writeModel(source: string): void {
    fs.writeFileSync(path.join(root, "gen", "model.ts"), source);
  }

  it.each([
    { kind: "scalar", out: 4, acceptsOut: 'typeof x.out === "number"' },
    { kind: "array", out: [4], acceptsOut: "Array.isArray(x.out)" },
  ])("keeps plain state with a $kind out field across two steps", async ({ out, acceptsOut }) => {
    writeModel(`
      export const initial = { state: 0, out: ${JSON.stringify(out)} };
      export function parseState(x) {
        return x && typeof x === "object" && Object.keys(x).length === 2
          && typeof x.state === "number" && ${acceptsOut} ? x : undefined;
      }
      export function enabled(s, e) { return e.type === "advance" && typeof s.state === "number"; }
      export function step(s, e) { return enabled(s, e) ? { ...s, state: s.state + 1 } : s; }
      export function inv(s) { return parseState(s) !== undefined; }
    `);
    const event = { type: "advance" };
    const first = await simulator.simulate(root, "model", { event });
    expect(first).toMatchObject({ available: true, state: { state: 1, out }, inv: true });
    const second = await simulator.simulate(root, "model", { state: first.state, event });
    expect(second).toMatchObject({ available: true, state: { state: 2, out }, inv: true });
  });

  it("unwraps generated output when its inner record is the valid state", async () => {
    writeModel(`
      export const initial = { state: 0, out: [] };
      export function parseState(x) {
        return x && typeof x === "object" && Object.keys(x).length === 2
          && typeof x.state === "number" && Array.isArray(x.out) ? x : undefined;
      }
      export function enabled(s, e) { return e.type === "advance" && s.state === 0; }
      export function step(s, e) {
        return enabled(s, e)
          ? { state: { state: 1, out: ["kept"] }, out: [{ type: "effect" }] }
          : { state: s, out: [] };
      }
      export function inv(s) { return parseState(s) !== undefined; }
    `);
    const event = { type: "advance" };
    const first = await simulator.simulate(root, "model", { event });
    expect(first).toMatchObject({ available: true, state: { state: 1, out: ["kept"] }, inv: true });
    const second = await simulator.simulate(root, "model", { state: first.state, event });
    expect(second).toMatchObject({ available: true, state: { state: 1, out: ["kept"] }, inv: true });
  });

  it("unwraps an output envelope containing wide integers across two steps", async () => {
    writeModel(`
      export const initial = { balance: 115792089237316195423570985008687907853269984665640564039457584007913129639930n };
      export function enabled(s, e) { return e.type === "bump" && typeof e.delta === "bigint"; }
      export function step(s, e) { return { state: enabled(s, e) ? { balance: s.balance + e.delta } : s, out: [] }; }
      export function inv(s) { return s.balance >= 0n; }
      export function parseState(raw) { return raw && typeof raw === "object" && typeof raw.balance === "string" ? { balance: BigInt(raw.balance) } : undefined; }
      export function parseEvent(raw) { return raw && typeof raw === "object" && raw.type === "bump" && typeof raw.delta === "string" ? { type: "bump", delta: BigInt(raw.delta) } : undefined; }
    `);
    const first = await simulator.simulate(root, "model", { event: { type: "bump", delta: "2" } });
    expect(first).toMatchObject({
      available: true,
      state: { balance: "115792089237316195423570985008687907853269984665640564039457584007913129639932" },
      inv: true,
    });
    const second = await simulator.simulate(root, "model", { state: first.state, event: { type: "bump", delta: "3" } });
    expect(second).toMatchObject({
      available: true,
      state: { balance: "115792089237316195423570985008687907853269984665640564039457584007913129639935" },
      inv: true,
    });
  });

  it("keeps the whole state when a permissive parser accepts both records", async () => {
    writeModel(`
      export const initial = { state: { count: 0 }, out: [] };
      export function parseState(x) { return x && typeof x === "object" ? x : undefined; }
      export function enabled() { return true; }
      export function step() { return { state: { count: 1 }, out: ["kept"] }; }
    `);
    const result = await simulator.simulate(root, "model", { event: { type: "advance" } });
    expect(result).toMatchObject({ available: true, state: { state: { count: 1 }, out: ["kept"] } });
  });

  it("keeps plain state when the parser accepts only its wire form and also accepts the inner record", async () => {
    writeModel(`
      export const initial = { state: { count: 0n }, out: [] };
      export function parseState(x) {
        if (typeof x?.state?.count === "string" && Array.isArray(x.out)) {
          return { state: { count: BigInt(x.state.count) }, out: x.out };
        }
        return typeof x?.count === "bigint" ? x : undefined;
      }
      export function enabled() { return true; }
      export function step(s) { return { state: { count: s.state.count + 1n }, out: s.out }; }
      export function inv(s) { return typeof s.state?.count === "bigint"; }
    `);
    const event = { type: "advance" };
    const first = await simulator.simulate(root, "model", { event });
    expect(first).toMatchObject({ available: true, state: { state: { count: "1" }, out: [] }, inv: true });
    const second = await simulator.simulate(root, "model", { state: first.state, event });
    expect(second).toMatchObject({ available: true, state: { state: { count: "2" }, out: [] }, inv: true });
  });

  it("distinguishes an output envelope and a record with extra fields without a parser", async () => {
    writeModel(`
      export const initial = { count: 0 };
      export function enabled() { return true; }
      export function step(s, e) {
        const state = { count: s.count + 1 };
        return e.type === "emit" ? { state, out: [] } : { state, out: [], ready: true };
      }
    `);
    const wrapped = await simulator.simulate(root, "model", { event: { type: "emit" } });
    expect(wrapped).toMatchObject({ available: true, state: { count: 1 } });
    const plain = await simulator.simulate(root, "model", { event: { type: "advance" } });
    expect(plain).toMatchObject({ available: true, state: { state: { count: 1 }, out: [], ready: true } });
  });
});
