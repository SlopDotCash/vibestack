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
