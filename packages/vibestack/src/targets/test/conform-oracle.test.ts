import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { loadConfig, ownerConfigFor, resolveExternalDrivers } from "../../config.ts";
import { conformance, shelled, type Machine } from "../../conform.ts";
import { check, replay, type Driver, type Found, type Oracle, type Trace } from "../../conformance.ts";
import { generate } from "../../gen.ts";
import { parseIrJson } from "../../gen/types.ts";
import { publishGen } from "../../units.ts";
import { ensureTargetsLoaded, getTarget } from "../index.ts";
import { collectTargetFastStamps } from "../stamps.ts";
import { tsTarget, vibelangTarget } from "../ts.ts";
import type { Model } from "../../gen.ts";
import type { Spec } from "../../parse.ts";

import { createTempTracker, writeTestFiles } from "./_helpers.ts";

const temps = createTempTracker();
const makeTempDir = temps.makeTempDir;
const writeTree = writeTestFiles;

afterEach(() => temps.cleanup());

function makeCounterMachine(): Machine {
  const domain = {
    initial: { count: 0 },
    enabled: (s: { count: number }, e: { type: string; n?: number }) =>
      (e.type === "inc" && typeof e.n === "number" && e.n > 0 && s.count + e.n <= 5)
      || (e.type === "dec" && s.count > 0),
    step: (s: { count: number }, e: { type: string; n?: number }) => {
      if (!domain.enabled(s, e)) return s;
      if (e.type === "inc") return { count: s.count + (e.n ?? 0) };
      if (e.type === "dec") return { count: s.count - 1 };
      return s;
    },
    parseState: (raw: unknown) => {
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
      const rec = raw as Record<string, unknown>;
      if (typeof rec.count !== "number" || !Number.isSafeInteger(rec.count) || rec.count < 0 || rec.count > 5) return undefined;
      return { count: rec.count };
    },
    parseEvent: (raw: unknown) => {
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
      const rec = raw as Record<string, unknown>;
      if (rec.type === "inc" && typeof rec.n === "number" && Number.isSafeInteger(rec.n)) return { type: "inc", n: rec.n };
      if (rec.type === "dec") return { type: "dec" };
      return undefined;
    },
  };
  const model = {
    name: "counter",
    source: "spec/index.md",
    sender: undefined,
    stateType: { kind: "const", name: "Counter" },
    transitions: [
      { name: "inc", params: [{ name: "n", type: { kind: "int" } }], guard: "canInc", guardParams: [] },
      { name: "dec", params: [], guard: "canDec", guardParams: [] },
    ],
  } as unknown as Model;
  const found: Machine["found"] = {
    spec: "counter",
    source: "spec/index.md",
    sender: false,
    shape: { fields: { count: "scalar" } },
    transitions: ["inc", "dec"],
    events: [{ type: "inc", n: 1 }, { type: "inc", n: 2 }, { type: "dec" }],
    journeys: [{ story: "Count", rule: "Reach 3", events: [{ type: "inc", n: 2 }, { type: "inc", n: 1 }] }],
    traces: [
      [{ type: "inc", n: 1 }, { type: "inc", n: 2 }, { type: "dec" }],
      [{ type: "inc", n: 2 }, { type: "inc", n: 2 }, { type: "inc", n: 2 }],
    ],
  };
  return { domain, model, found };
}

function makeMemoryRemember() {
  const store = new Map<string, unknown>();
  const remember = async <T>(key: string, run: () => Promise<T>, keep?: (value: T) => boolean): Promise<T> => {
    if (store.has(key)) return store.get(key) as T;
    const value = await run();
    if (!keep || keep(value)) store.set(key, value);
    return value;
  };
  return { remember, store };
}

describe("conform.ts v2: external drivers, JSONL v2, shrinking, caching, and shelled()", () => {
  it("keeps configured driver boundaries and refuses an unobserved Solidity shell without writing a TS driver", async () => {
    const root = makeTempDir("vs-shell-");
    const driver = { command: "node ledger.ts", timeoutMs: 25000, cache: false, probeRaw: true, keys: ["a", "b"], cwd: "tools" };
    writeTree(root, {
      "vibestack.json": JSON.stringify({ defaults: { lang: "solidity" }, drivers: { ledger: driver } }),
      "foundry.toml": "[profile.default]\n",
      "src/Counter.sol": "contract Counter is ICounter {}\n",
      "src/one.vibe": 'import { apply } from "../gen/alpha.effect.vibe"\n',
      "src/two.ts": 'import { apply as run } from "../gen/beta.effect.ts";\n',
      "src/three.ts": 'import * as store from "../gen/gamma.store.ts"; store.apply();\n',
      "src/ignored.ts": 'import { Machine } from "../gen/delta.effect.ts";\n',
    });
    expect([...shelled(root)].sort()).toEqual(["alpha", "beta", "counter", "gamma"]);
    writeTree(root, {
      "src/four.ts": 'import { createMachine, apply } from "../gen/stock.store.ts";\n',
      "src/unused.ts": 'import { createMachine } from "../gen/empty.store.ts";\n',
    });
    expect([...shelled(root)].sort()).toEqual(["alpha", "beta", "counter", "gamma", "stock"]);
    const owner = loadConfig(root).rootOwner;
    const drivers = resolveExternalDrivers(owner.drivers, { test: "vitest run", "driver:ledger": "node old.ts", "driver:orders": "node orders.ts" });
    expect(drivers).toHaveLength(2);
    expect(drivers.find((d) => d.specName === "orders")?.label).toBe("script driver:orders");
    expect(drivers.find((d) => d.specName === "ledger")).toMatchObject({ label: "driver ledger", config: driver });
    expect(drivers.find((d) => d.specName === "orders")?.config?.command).toBe("node orders.ts");
    const writes = new Map<string, string>();
    const results = await conformance(root, new Map([["counter", makeCounterMachine()]]), {}, makeMemoryRemember().remember, writes, "normal", { owner });
    expect(results.some(([ok, stage, msg]) => !ok && stage === "traces" && msg.includes("driver counter"))).toBe(true);
    expect(fs.existsSync(path.join(root, "test/drivers/counter.ts"))).toBe(false);
    expect(writes.size).toBe(0);
  });

  it("merges vibestack.json drivers over legacy package.json driver:* scripts", () => {
    const merged = resolveExternalDrivers(
      {
        order: { command: "swift run driver", timeoutMs: 25_000, cache: true, keys: ["a", "b"], probeRaw: true, cwd: "." },
        billing: { command: "forge test -q", timeoutMs: 10_000, cache: false, probeRaw: false, cwd: "services/billing" },
      },
      {
        test: "vitest run",
        "driver:order": "node legacy.mjs",
        "driver:legacy": "node legacy-only.mjs",
      },
    );
    const byName = new Map(merged.map((m) => [m.specName, m]));
    expect(byName.size).toBe(3);
    expect(byName.get("order")?.config?.command).toBe("swift run driver");
    expect(byName.get("order")?.config).toMatchObject({ keys: ["a", "b"], timeoutMs: 25_000, cache: true, probeRaw: true, cwd: "." });
    expect(byName.get("order")?.label).toBe("driver order");
    expect(byName.get("billing")?.config).toMatchObject({ command: "forge test -q", timeoutMs: 10_000, cache: false, probeRaw: false, cwd: "services/billing" });
    expect(byName.get("legacy")?.config?.command).toBe("node legacy-only.mjs");
    expect(byName.get("legacy")?.label).toBe("script driver:legacy");
  });

  it("supports JSONL v2 multi-entity reset/keys, outcome validation, probeRaw, and input-hashed caching", async () => {
    const root = makeTempDir("vibestack-conform-v2-");
    const runsFile = path.join(root, "runs.log");
    const driverScript = `
import fs from "node:fs";
import readline from "node:readline";
fs.appendFileSync(${JSON.stringify(runsFile)}, "run\\n");
let states = new Map([["a", { count: 0 }]]);
const rl = readline.createInterface({ input: process.stdin });
for await (const line of rl) {
  if (!line.trim()) continue;
  const req = JSON.parse(line);
  if (req.reset || (Object.keys(req).length === 0)) {
    const ks = Array.isArray(req.keys) && req.keys.length ? req.keys : ["a"];
    states = new Map(ks.map((k) => [k, { count: 0 }]));
    process.stdout.write(JSON.stringify({ state: { count: 0 } }) + "\\n");
    continue;
  }
  const key = req.key ?? "a";
  const cur = states.get(key) ?? { count: 0 };
  if (Object.hasOwn(req, "raw")) {
    process.stdout.write(JSON.stringify({ state: cur, outcome: "refused" }) + "\\n");
    continue;
  }
  const ev = req.event;
  if (ev?.type === "inc" && typeof ev.n === "number" && ev.n > 0 && cur.count + ev.n <= 5) {
    const next = { count: cur.count + ev.n };
    states.set(key, next);
    process.stdout.write(JSON.stringify({ state: next, outcome: "accepted" }) + "\\n");
  } else if (ev?.type === "dec" && cur.count > 0) {
    const next = { count: cur.count - 1 };
    states.set(key, next);
    process.stdout.write(JSON.stringify({ state: next, outcome: "accepted" }) + "\\n");
  } else {
    process.stdout.write(JSON.stringify({ state: cur, outcome: "refused" }) + "\\n");
  }
}
`;
    writeTree(root, {
      "package.json": JSON.stringify({ name: "conform-v2-test", type: "module" }),
      "driver.mjs": driverScript,
      "vibestack.json": JSON.stringify({
        drivers: {
          counter: {
            command: `${JSON.stringify(process.execPath)} driver.mjs`,
            keys: ["a", "b"],
            probeRaw: true,
            cache: true,
            timeoutMs: 5000,
          },
        },
      }),
    });

    function setupCounterConformance(dir: string) {
      return {
        owner: ownerConfigFor(dir, ""),
        machines: new Map([["counter", makeCounterMachine()]]),
        remember: makeMemoryRemember().remember,
        wrote: new Map<string, string>(),
      };
    }

    const { owner, machines, remember, wrote } = setupCounterConformance(root);
    const fp = () => "stable-fingerprint";

    const first = await conformance(root, machines, {}, remember, wrote, "normal", { owner, inputFingerprint: fp });
    expect(first).toHaveLength(1);
    expect(first[0][0]).toBe(true);
    expect(fs.readFileSync(runsFile, "utf8").trim().split("\n")).toHaveLength(1);

    // Second run with identical fingerprint hits cache without spawning driver again.
    const second = await conformance(root, machines, {}, remember, wrote, "normal", { owner, inputFingerprint: fp });
    expect(second[0][0]).toBe(true);
    expect(fs.readFileSync(runsFile, "utf8").trim().split("\n")).toHaveLength(1);

    // With cache: false, driver runs again.
    const uncachedOwner = {
      ...owner,
      drivers: {
        counter: { ...owner.drivers.counter, cache: false },
      },
    };
    const third = await conformance(root, machines, {}, remember, wrote, "normal", { owner: uncachedOwner, inputFingerprint: fp });
    expect(third[0][0]).toBe(true);
    expect(fs.readFileSync(runsFile, "utf8").trim().split("\n")).toHaveLength(2);
    const unavailable = makeMemoryRemember();
    let calls = 0;
    const unkeyed = await conformance(root, machines, {}, unavailable.remember, wrote, "normal", {
      owner, inputFingerprint: () => { calls++; return undefined; },
    });
    expect(unkeyed[0][0]).toBe(true);
    expect(calls).toBe(1);
    expect(unavailable.store.size).toBe(0);
    const changed = await conformance(root, machines, {}, unavailable.remember, wrote, "normal", {
      owner, inputFingerprint: () => {
        if (++calls === 2) return "readable";
        throw new Error("the driver removed an input");
      },
    });
    expect(changed[0][0]).toBe(true);
    expect(calls).toBe(3);
    expect(unavailable.store.size).toBe(0);
    expect(fs.readFileSync(runsFile, "utf8").trim().split("\n")).toHaveLength(4);
  });

  it("shrinks failing external driver traces, saves counterexamples, and replays them first", async () => {
    const root = makeTempDir("vibestack-conform-shrink-");
    const callsFile = path.join(root, "calls.log");
    // Buggy driver: accepts dec when count === 0 (or adds wrong amount on inc n=2).
    const buggyDriver = `
import fs from "node:fs";
import readline from "node:readline";
let count = 0;
const rl = readline.createInterface({ input: process.stdin });
for await (const line of rl) {
  if (!line.trim()) continue;
  const req = JSON.parse(line);
  fs.appendFileSync(${JSON.stringify(callsFile)}, line + "\\n");
  if (req.reset || Object.keys(req).length === 0) {
    count = 0;
    process.stdout.write(JSON.stringify({ state: { count } }) + "\\n");
    continue;
  }
  const ev = req.event;
  if (ev?.type === "inc" && ev.n === 2 && count + 2 <= 5) {
    count += 1; // bug: increments by 1 instead of 2
    process.stdout.write(JSON.stringify({ state: { count }, outcome: "accepted" }) + "\\n");
  } else if (ev?.type === "inc" && ev.n > 0 && count + ev.n <= 5) {
    count += ev.n;
    process.stdout.write(JSON.stringify({ state: { count }, outcome: "accepted" }) + "\\n");
  } else if (ev?.type === "dec" && count > 0) {
    count -= 1;
    process.stdout.write(JSON.stringify({ state: { count }, outcome: "accepted" }) + "\\n");
  } else {
    process.stdout.write(JSON.stringify({ state: { count }, outcome: "refused" }) + "\\n");
  }
}
`;
    writeTree(root, {
      "package.json": JSON.stringify({ name: "shrink-test", type: "module" }),
      "buggy.mjs": buggyDriver,
      "vibestack.json": JSON.stringify({
        drivers: {
          counter: { command: `${JSON.stringify(process.execPath)} buggy.mjs`, cache: false },
        },
      }),
    });

    const owner = ownerConfigFor(root, "");
    const machines = new Map([["counter", makeCounterMachine()]]);
    const { remember } = makeMemoryRemember();
    const wrote = new Map<string, string>();

    const first = await conformance(root, machines, {}, remember, wrote, "normal", { owner });
    expect(first[0][0]).toBe(false);
    expect(first[0][3]).toMatch(/Saved as test\/counterexamples\/counter\/[0-9a-f]{12}\.json/);
    const ceDir = path.join(root, "test/counterexamples/counter");
    const ceFiles = fs.readdirSync(ceDir).filter((f) => f.endsWith(".json"));
    expect(ceFiles).toHaveLength(1);
    const saved = JSON.parse(fs.readFileSync(path.join(ceDir, ceFiles[0]), "utf8")) as { trace: [string, Record<string, unknown>][] };
    // Shrunk to the minimal single offending event: inc n=2.
    expect(saved.trace).toHaveLength(1);
    expect(saved.trace[0][1]).toEqual({ type: "inc", n: 2 });
    expect(wrote.has(path.join(ceDir, ceFiles[0]))).toBe(true);

    // Next run replays the saved counterexample FIRST (only 2 requests: reset + inc n=2) and does not create a duplicate file.
    fs.writeFileSync(callsFile, "");
    const second = await conformance(root, machines, {}, remember, wrote, "normal", { owner });
    expect(second[0][0]).toBe(false);
    expect(second[0][3]).toContain(`test/counterexamples/counter/${ceFiles[0]}`);
    expect(fs.readdirSync(ceDir).filter((f) => f.endsWith(".json"))).toHaveLength(1);
    const replayCalls = fs.readFileSync(callsFile, "utf8").trim().split("\n");
    expect(replayCalls).toHaveLength(2);
  });

  it("catches malformed raw wire acceptance when probeRaw is enabled and enforces configured timeoutMs", async () => {
    const root = makeTempDir("vibestack-conform-raw-timeout-");
    const badRawDriver = `
import readline from "node:readline";
let count = 0;
const rl = readline.createInterface({ input: process.stdin });
for await (const line of rl) {
  if (!line.trim()) continue;
  const req = JSON.parse(line);
  if (Object.keys(req).length === 0) { count = 0; process.stdout.write(JSON.stringify({ state: { count } }) + "\\n"); continue; }
  if (Object.hasOwn(req, "raw")) {
    process.stdout.write(JSON.stringify({ state: { count }, outcome: "accepted" }) + "\\n");
    continue;
  }
  const ev = req.event;
  if (ev?.type === "inc" && ev.n > 0 && count + ev.n <= 5) { count += ev.n; process.stdout.write(JSON.stringify({ state: { count }, outcome: "accepted" }) + "\\n"); }
  else if (ev?.type === "dec" && count > 0) { count -= 1; process.stdout.write(JSON.stringify({ state: { count }, outcome: "accepted" }) + "\\n"); }
  else { process.stdout.write(JSON.stringify({ state: { count }, outcome: "refused" }) + "\\n"); }
}
`;
    const hangingDriver = `setInterval(() => {}, 1000);`;
    writeTree(root, {
      "package.json": JSON.stringify({ name: "raw-timeout-test", type: "module" }),
      "bad-raw.mjs": badRawDriver,
      "hang.mjs": hangingDriver,
    });

    const machines = new Map([["counter", makeCounterMachine()]]);
    const { remember } = makeMemoryRemember();
    const wrote = new Map<string, string>();

    const rawOwner = {
      ...ownerConfigFor(root, ""),
      drivers: {
        counter: { command: `${JSON.stringify(process.execPath)} bad-raw.mjs`, timeoutMs: 3000, cache: false, probeRaw: true, cwd: "." },
      },
    };
    const rawRes = await conformance(root, machines, {}, remember, wrote, "normal", { owner: rawOwner });
    expect(rawRes[0][0]).toBe(false);
    expect(rawRes[0][3]).toContain("malformed raw input was accepted, expected refused");

    // Clean counterexamples so timeout test runs fresh on reset.
    fs.rmSync(path.join(root, "test/counterexamples"), { recursive: true, force: true });
    const hangOwner = {
      ...ownerConfigFor(root, ""),
      drivers: {
        counter: { command: `${JSON.stringify(process.execPath)} hang.mjs`, timeoutMs: 250, cache: false, probeRaw: false, cwd: "." },
      },
    };
    const started = Date.now();
    const hangRes = await conformance(root, machines, {}, remember, wrote, "normal", { owner: hangOwner });
    const elapsed = Date.now() - started;
    expect(hangRes[0][0]).toBe(false);
    expect(hangRes[0][3]).toContain("did not answer within 0.25 seconds");
    expect(hangRes[0][3]).toContain("request 1");
    expect(elapsed).toBeLessThan(5000);
  });

  it("carries exact wide integers into TypeScript driver model paths and saves failures as replayable JSON", async () => {
    const root = makeTempDir("vibestack-wide-driver-");
    const driver = `
let balance = 0n;
export const options = { keys: ["vault"], walks: 1, steps: 2 };
export const driver = {
  reset() { balance = 0n; },
  dispatch(_key, event) {
    if (event.delta % 2n !== 1n || balance > 0n) return "refused";
    balance += event.delta;
    return "accepted";
  },
  observe() { return { balance }; },
};
`;
    const specName = "counter";
    writeTree(root, {
      "package.json": JSON.stringify({ name: "wide-driver", type: "module" }),
      "gen/counter.ts": `
export const initial = { balance: 0n };
export function enabled(state, event) { return event.delta % 2n === 1n && state.balance === 0n; }
export function step(state, event) { return enabled(state, event) ? { balance: state.balance + event.delta } : state; }
export function parseState(state) { return typeof state?.balance === "bigint" ? state : undefined; }
export function parseEvent(event) {
  if (event?.type !== "bump") return undefined;
  const delta = event.delta;
  if (typeof delta === "bigint" || typeof delta === "string" && /^[0-9]+$/.test(delta)) return { type: "bump", delta: BigInt(delta) };
}
`,
      "test/drivers/counter.ts": driver,
    });
    const domain = await import(pathToFileURL(path.join(root, "gen/counter.ts")).href);
    const { model, found } = makeCounterMachine();
    const machines = new Map<string, Machine>([[specName, {
      model,
      domain,
      found: {
        ...found,
        shape: { fields: { balance: "scalar" } },
        transitions: ["bump"],
        events: [{ type: "bump", delta: 9_007_199_254_740_993n }],
        journeys: [],
        traces: [],
      },
    }]]);
    const { remember } = makeMemoryRemember();
    const wrote = new Map<string, string>();
    const passed = await conformance(root, machines, {}, remember, wrote);
    expect(passed).toEqual([[true, "traces", expect.stringContaining("1/1 transitions accepted"), "", "test/drivers/counter.ts"]]);
    writeTree(root, { "test/drivers/counter.ts": driver.replace("balance += event.delta", "balance += 1n") });
    const failed = await conformance(root, machines, {}, remember, wrote);
    expect(failed).toEqual([[false, "traces", expect.any(String), expect.stringContaining("Saved as test/counterexamples/"), "test/drivers/counter.ts"]]);
    expect([...wrote.values()]).toEqual([expect.stringContaining('"delta": "9007199254740993"')]);
    const replayed = await conformance(root, machines, {}, remember, new Map());
    expect(replayed).toEqual([[false, "traces", expect.any(String), expect.stringContaining("replayed, 1 events"), "test/drivers/counter.ts"]]);
  });

  it("shelled() detects direct and aliased adapter imports and implemented Solidity interfaces, excluding comments and drivers", () => {
    const root = makeTempDir("vibestack-shelled-");
    writeTree(root, {
      "src/a.vibe": `import { apply, Machine } from "../gen/alpha.effect.vibe"\n`,
      "src/b.ts": `import { apply as runApply } from "../gen/beta.effect.ts";\n`,
      "src/c.ts": `import { createMachine, apply } from "../gen/gamma.store.ts";\n`,
      "src/d.ts": `import { Machine, machine } from "../gen/delta.effect.ts";\nimport { createMachine } from "../gen/epsilon.store.ts";\n`,
      "src/nested/engine.ts": [
        'import * as dungeon from "../../gen/dungeon.store.ts";',
        'import * as unused from "../../gen/unused.effect.ts";',
        'import { apply as enter } from "../../gen/entrance.effect.ts";',
        'export const run = dungeon.apply;',
        '/* import { apply } from "../../gen/ghost.effect.ts"; */',
        'export const other = unused.createMachine;',
      ].join("\n"),
      "src/Vault.sol": "contract Vault is IVault, ILedger {} // contract Fake is IFake {}",
      "src/gen/Generated.sol": "contract Generated is IGenerated {}",
      "test/drivers/demo.ts": 'import { apply } from "../../gen/ignored.store.ts";',
    });
    const found = shelled(root);
    expect([...found].sort()).toEqual(["alpha", "beta", "dungeon", "entrance", "gamma", "ledger", "vault"]);
  });

  it("runs seeded random walks and auto-probes JSONL v2 string drivers while respecting explicit probeRaw: false", async () => {
    const root = makeTempDir("vibestack-conform-walks-");
    const logFile = path.join(root, "walk.log");
    const driverScript = `
import fs from "node:fs";
import readline from "node:readline";
let count = 0;
const rl = readline.createInterface({ input: process.stdin });
for await (const line of rl) {
  if (!line.trim()) continue;
  const req = JSON.parse(line);
  fs.appendFileSync(${JSON.stringify(logFile)}, line + "\\n");
  if (req.reset || Object.keys(req).length === 0) {
    count = 0;
    process.stdout.write(JSON.stringify({ state: { count } }) + "\\n");
    continue;
  }
  if (Object.hasOwn(req, "raw")) {
    process.stdout.write(JSON.stringify({ state: { count }, outcome: "refused" }) + "\\n");
    continue;
  }
  const ev = req.event;
  if (ev?.type === "inc" && typeof ev.n === "number" && ev.n > 0 && count + ev.n <= 5) {
    count += ev.n;
    process.stdout.write(JSON.stringify({ state: { count }, outcome: "accepted" }) + "\\n");
  } else if (ev?.type === "dec" && count > 0) {
    count -= 1;
    process.stdout.write(JSON.stringify({ state: { count }, outcome: "accepted" }) + "\\n");
  } else {
    process.stdout.write(JSON.stringify({ state: { count }, outcome: "refused" }) + "\\n");
  }
}
`;
    writeTree(root, {
      "package.json": JSON.stringify({ name: "walk-test", type: "module" }),
      "driver.mjs": driverScript,
      "vibestack.json": JSON.stringify({
        drivers: {
          counter: `${JSON.stringify(process.execPath)} driver.mjs`,
        },
      }),
    });

    const owner = ownerConfigFor(root, "");
    const machines = new Map([["counter", makeCounterMachine()]]);
    const { remember } = makeMemoryRemember();
    const res = await conformance(root, machines, {}, remember, new Map(), "normal", { owner });
    expect(res[0][0]).toBe(true);
    const logged = fs.readFileSync(logFile, "utf8").trim().split("\n").map((l) => JSON.parse(l) as Record<string, unknown>);
    expect(logged.length).toBeGreaterThan(200);
    expect(logged.some((r) => Object.hasOwn(r, "raw"))).toBe(true);

    fs.writeFileSync(logFile, "");
    writeTree(root, {
      "vibestack.json": JSON.stringify({
        drivers: {
          counter: { command: `${JSON.stringify(process.execPath)} driver.mjs`, probeRaw: false, cache: false },
        },
      }),
    });
    const noRawOwner = ownerConfigFor(root, "");
    const resNoRaw = await conformance(root, machines, {}, makeMemoryRemember().remember, new Map(), "normal", { owner: noRawOwner });
    expect(resNoRaw[0][0]).toBe(true);
    const loggedNoRaw = fs.readFileSync(logFile, "utf8").trim().split("\n").map((l) => JSON.parse(l) as Record<string, unknown>);
    expect(loggedNoRaw.some((r) => Object.hasOwn(r, "raw"))).toBe(false);
  });

  it("stamps native manifests, lockfiles, lint settings, sources and binaries and excludes generated Solidity from the clock", () => {
    for (const [lang, tracked, excluded] of [
      ["swift", ["Package.swift", "Package.resolved", ".swiftlint.yml", "Sources/Lib.swift", "Tests/LibTests.swift"], [".build/Lib.swift", "DerivedData/Lib.swift"]],
      ["kotlin", ["build.gradle", "settings.gradle", "build.gradle.kts", "settings.gradle.kts", "gradle.lockfile", "detekt.yml", "src/main/App.kt"], [".gradle/App.kt", "build/App.kt"]],
    ] as const) {
      const dir = makeTempDir("vibestack-stamps-" + lang + "-");
      writeTree(dir, Object.fromEntries([...tracked, ...excluded].map((name) => [name, ""])));
      const stamps = new Map(collectTargetFastStamps(lang, dir, dir));
      for (const file of tracked) expect(stamps.has(file), file).toBe(true);
      for (const file of excluded) expect(stamps.has(file), file).toBe(false);
    }

    // A symlinked source is stamped like a real one: adding the link and
    // editing its target both move the stamps, an unrelated link does not.
    const linkDir = makeTempDir("vibestack-stamps-link-");
    const outside = makeTempDir("vibestack-stamps-outside-");
    writeTree(linkDir, { "Package.swift": "", "Sources/App.swift": "let x = 1\n" });
    writeTree(outside, { "Linked.swift": "let y = 1\n", "Notes.txt": "hi\n" });
    const beforeLink = collectTargetFastStamps("swift", linkDir, linkDir);
    fs.symlinkSync(path.join(outside, "Linked.swift"), path.join(linkDir, "Sources/Linked.swift"));
    fs.symlinkSync(path.join(outside, "Notes.txt"), path.join(linkDir, "Notes.txt"));
    const withLink = collectTargetFastStamps("swift", linkDir, linkDir);
    expect(withLink).not.toEqual(beforeLink);
    expect(withLink.some(([key]) => key.includes("Sources/Linked.swift"))).toBe(true);
    expect(withLink.some(([key]) => key.includes("Notes.txt"))).toBe(false);
    fs.appendFileSync(path.join(outside, "Linked.swift"), "let z = 2\n");
    expect(collectTargetFastStamps("swift", linkDir, linkDir)).not.toEqual(withLink);

    const solDir = makeTempDir("vibestack-stamps-sol-");
    writeTree(solDir, {
      "foundry.toml": '[profile.default]\n',
      "src/gen/Vault.sol": "contract Gen {}\n",
    });
    const clock = { maxCtimeMs: 0 };
    collectTargetFastStamps("solidity", solDir, solDir, clock);
    expect(clock.maxCtimeMs).toBeGreaterThan(0);
    const onlyGenDir = makeTempDir("vibestack-stamps-sol-gen-");
    const toolClock = { maxCtimeMs: 0 };
    const tools = collectTargetFastStamps("solidity", onlyGenDir, onlyGenDir, toolClock);
    expect(tools.every(([name]) => name.startsWith("bin:"))).toBe(true);
    if (tools.length === 0) expect(toolClock.maxCtimeMs).toBe(0);
    else expect(toolClock.maxCtimeMs).toBeGreaterThan(0);
    writeTree(onlyGenDir, {
      "src/gen/Vault.sol": "contract Gen {}\n",
    });
    const genOnlyClock = { maxCtimeMs: 0 };
    const generated = collectTargetFastStamps("solidity", onlyGenDir, onlyGenDir, genOnlyClock);
    expect(generated[0]?.[0]).toBe("src/gen/Vault.sol");
    expect(generated.slice(1)).toEqual(tools);
    expect(genOnlyClock.maxCtimeMs).toBe(toolClock.maxCtimeMs);
  });
});

describe("Ephemeral .spec-cache/oracle/", () => {
  const makeOracleStaged = (root: string, entries: readonly [string, string][]) =>
    new Map<string, string>([
      [path.join(root, "gen/package.json"), '{"type":"module"}\n'],
      [path.join(root, "gen/_machine.ts"), "export const machine = true;\n"],
      ...entries.map(([rel, text]): [string, string] => [path.join(root, rel), text]),
    ]);

  function checkOracle(lang: "kotlin" | "swift", manifest: string, content: string) {
    const root = makeTempDir("vibestack-oracle-studio-");
    writeTree(root, {
      [manifest]: content,
      "vibestack.json": JSON.stringify({
        defaults: { lang },
        cacheDir: ".custom-cache",
      }),
    });

    const staged = makeOracleStaged(root, [
      ["gen/vault.ts", "export const initial = { balance: 1n };\n"],
      ["gen/vault.effect.ts", "// face should not go to oracle\n"],
    ]);
    publishGen(root, staged, false);

    const oracleDir = path.join(root, ".custom-cache", "oracle");
    expect(fs.existsSync(path.join(oracleDir, "package.json"))).toBe(true);
    expect(fs.existsSync(path.join(oracleDir, "_machine.ts"))).toBe(true);
    expect(fs.existsSync(path.join(oracleDir, "vault.ts"))).toBe(true);
    expect(fs.existsSync(path.join(oracleDir, "vault.effect.ts"))).toBe(false);
    for (const name of ["package.json", "_machine.ts", "vault.ts"])
      expect(fs.existsSync(path.join(root, "gen", name))).toBe(false);

    // Stale oracle files are swept when a module is removed.
    const stagedNext = makeOracleStaged(root, [["gen/fresh.ts", "export const x = 1;\n"]]);
    publishGen(root, stagedNext, false);
    expect(fs.existsSync(path.join(oracleDir, "fresh.ts"))).toBe(true);
    expect(fs.existsSync(path.join(oracleDir, "vault.ts"))).toBe(false);
  }

  it("publishes the oracle core for non-TS projects and removes stale modules", () => {
    checkOracle("kotlin", "build.gradle.kts", "");
  });

  it("publishes only the current oracle modules in a Swift workspace", () => {
    checkOracle("swift", "Package.swift", "// swift-tools-version: 6.0\n");
  });

  it("tracks native build settings and excludes generated outputs from the source clock", () => {
    for (const [lang, manifest, lock, source, generated] of [
      ["swift", "Package.swift", "Package.resolved", "Sources/App.swift", "gen/App.swift"],
      ["kotlin", "build.gradle.kts", "gradle.lockfile", "src/App.kt", "gen/App.kt"],
      ["solidity", "foundry.toml", "remappings.txt", "src/App.sol", "src/gen/App.sol"],
    ] as const) {
      const root = makeTempDir("vs-owner-inputs-");
      writeTree(root, { [manifest]: "", [lock]: "", [source]: "" });
      const before = { maxCtimeMs: 0 }, after = { maxCtimeMs: 0 };
      const inputs = collectTargetFastStamps(lang, root, root, before);
      expect(inputs.map(([key]) => key)).toEqual(expect.arrayContaining([manifest, lock, source]));
      writeTree(root, { [generated]: "" });
      const next = collectTargetFastStamps(lang, root, root, after);
      expect(next.filter(([key]) => key !== generated)).toEqual(inputs);
      expect(next.some(([key]) => key === generated)).toBe(true);
      expect(after.maxCtimeMs).toBe(before.maxCtimeMs);
    }
  });

  it("does not duplicate gen/*.ts into .spec-cache/oracle/ for pure TS/VibeLang projects", () => {
    const root = makeTempDir("vibestack-oracle-ts-");
    writeTree(root, {
      "package.json": JSON.stringify({ name: "pure-ts", type: "module" }),
      "vibestack.json": JSON.stringify({ cacheDir: ".custom-cache" }),
    });
    publishGen(root, makeOracleStaged(root, [["gen/vault.ts", "export const initial = { balance: 1n };\n"]]), false);

    expect(fs.existsSync(path.join(root, "gen/vault.ts"))).toBe(true);
    expect(fs.existsSync(path.join(root, ".custom-cache", "oracle"))).toBe(false);
  });
});

describe("TargetBackend registry (vibelang, ts) and Model.ir", () => {
  it("registers vibelang and ts backends and emits Option B faces without TS5056 collisions", async () => {
    await ensureTargetsLoaded(["vibelang", "ts"]);
    expect(getTarget("vibelang")).toBe(vibelangTarget);
    expect(getTarget("ts")).toBe(tsTarget);

    const irJson = JSON.stringify({
      modules: [{
        id: 1,
        name: "tally",
        declarations: [
          { id: 2, kind: "typedef", name: "Tally", type: { kind: "rec", fields: { kind: "row", fields: [{ fieldName: "n", fieldType: { kind: "int" } }], other: { kind: "empty" } } } },
          { id: 3, kind: "def", qualifier: "pureval", name: "initial", expr: { id: 4, kind: "app", opcode: "Rec", args: [{ id: 5, kind: "str", value: "n" }, { id: 6, kind: "int", value: 0 }] } },
          {
            id: 7,
            kind: "def",
            qualifier: "puredef",
            name: "inc",
            expr: {
              id: 8,
              kind: "lambda",
              params: [{ id: 9, name: "s" }],
              expr: { id: 10, kind: "app", opcode: "Rec", args: [{ id: 11, kind: "str", value: "n" }, { id: 12, kind: "app", opcode: "iadd", args: [{ id: 13, kind: "app", opcode: "field", args: [{ id: 14, kind: "name", name: "s" }, { id: 15, kind: "str", value: "n" }] }, { id: 16, kind: "int", value: 1 }] }] },
            },
          },
        ],
      }],
      types: {
        3: { type: { kind: "const", name: "Tally" } },
        4: { type: { kind: "const", name: "Tally" } },
        6: { type: { kind: "int" } },
        7: { type: { kind: "oper", args: [{ kind: "const", name: "Tally" }], res: { kind: "const", name: "Tally" } } },
        8: { type: { kind: "oper", args: [{ kind: "const", name: "Tally" }], res: { kind: "const", name: "Tally" } } },
        9: { type: { kind: "const", name: "Tally" } },
        10: { type: { kind: "const", name: "Tally" } },
        12: { type: { kind: "int" } },
        13: { type: { kind: "int" } },
        14: { type: { kind: "const", name: "Tally" } },
        16: { type: { kind: "int" } },
      },
    });
    const model = generate(parseIrJson(irJson), "tally", "spec/index.md", () => undefined, new Map());
    expect(model.ir.name).toBe("tally");
    expect(model.ir.localTypedefs).toHaveLength(1);
    expect(model.ir.vals.map((v) => v.name)).toEqual(["initial"]);
    expect(model.ir.funs.map((f) => f.name)).toEqual(["inc"]);
    expect(model.ir.roles.transitions.map((t) => t.name)).toEqual(["inc"]);

    const root = makeTempDir("vibestack-target-emit-");
    writeTree(root, {
      "package.json": JSON.stringify({ name: "emit-test", dependencies: { react: "^19.0.0" } }),
      "vibestack.json": JSON.stringify({
        spec: {
          owners: {
            vibe: { dir: "apps/vibe", lang: "vibelang" },
            tseff: { dir: "apps/tseff", lang: "ts", runtime: "effect" },
            tsplain: { dir: "apps/tsplain", lang: "ts", runtime: "plain" },
          },
        },
      }),
      "apps/vibe/package.json": JSON.stringify({ name: "vibe-app", dependencies: { react: "^19.0.0" } }),
      "apps/tseff/package.json": JSON.stringify({ name: "tseff-app", dependencies: { react: "^19.0.0" } }),
      "apps/tsplain/package.json": JSON.stringify({ name: "tsplain-app", dependencies: { react: "^19.0.0" } }),
    });

    const cfg = loadConfig(root);
    const fakeSpec = { name: "tally", file: "spec/index.md", imports: [] } as unknown as Spec;
    const models = new Map([["tally", model]]);

    const vibeOut = vibelangTarget.emitOwner({
      root, ownerDir: path.join(root, "apps/vibe"), namespace: "vibe-app",
      owner: cfg.spec.ownerConfigs.vibe, specs: [fakeSpec], models, needed: ["tally"],
    }) as { files: readonly { path: string; content: string }[] };
    const vibePaths = vibeOut.files.map((f) => f.path);
    expect(vibePaths).toContain("tally.effect.vibe");
    expect(vibePaths).not.toContain("tally.effect.ts");
    expect(vibePaths).toContain("tally.react.ts");
    expect(vibeOut.files.find((f) => f.path === "tally.react.ts")?.content).toContain("./tally.effect.vibe");

    const tsEffOut = tsTarget.emitOwner({
      root, ownerDir: path.join(root, "apps/tseff"), namespace: "tseff-app",
      owner: cfg.spec.ownerConfigs.tseff, specs: [fakeSpec], models, needed: ["tally"],
    }) as { files: readonly { path: string; content: string }[] };
    const tsEffPaths = tsEffOut.files.map((f) => f.path);
    expect(tsEffPaths).toContain("tally.effect.ts");
    expect(tsEffPaths).not.toContain("tally.effect.vibe");
    expect(tsEffPaths).not.toContain("tally.store.ts");
    expect(tsEffOut.files.find((f) => f.path === "tally.react.ts")?.content).toContain("./tally.effect.ts");

    const tsPlainOut = tsTarget.emitOwner({
      root, ownerDir: path.join(root, "apps/tsplain"), namespace: "tsplain-app",
      owner: cfg.spec.ownerConfigs.tsplain, specs: [fakeSpec], models, needed: ["tally"],
    }) as { files: readonly { path: string; content: string }[] };
    const tsPlainPaths = tsPlainOut.files.map((f) => f.path);
    expect(tsPlainPaths).toContain("tally.store.ts");
    expect(tsPlainPaths).not.toContain("tally.effect.ts");
    expect(tsPlainPaths).not.toContain("tally.effect.vibe");
    expect(tsPlainOut.files.find((f) => f.path === "tally.react.ts")?.content).toContain("./tally.store.ts");
  });
});

describe("effects at the completion of dispatch and receive", () => {
  interface Add { type: "add"; n: number }
  const event: Add = { type: "add", n: 1 };
  const oracle: Oracle<number, Add> = {
    adapter_rules: { source: "spec/index.md", transitions: { add: "Story: Pay / Add once" }, guards: {} },
    initial: 0,
    enabled: (n, e) => n === 0 && e.n === 1,
    step: (n, e) => n === 0 && e.n === 1
      ? { state: 1, out: ["first", "second", "second"] }
      : { state: n === 1 ? 2 : n, out: ["refusal"] },
    parseState: (raw) => typeof raw === "number" ? raw : undefined,
    parseEvent: (raw) => {
      const e = raw as Add;
      return e?.type === "add" && Number.isSafeInteger(e.n) ? { type: "add", n: e.n } : undefined;
    },
  };
  const found: Found<Add> = {
    spec: "till", source: "spec/index.md", sender: false, shape: "scalar", outputShape: { list: "scalar" },
    events: [event, { ...event, n: -1 }], transitions: ["add"],
    journeys: [{ story: "Pay", rule: "Pay once", events: [event, event, event] }],
  };
  const opts = { walks: 1, steps: 4, receipts: { add: ["pay", "print"] }, effects: "required" } as const;
  function till(bug = ""): Driver<Add, number> {
    const stores = new Map<string, number>();
    let out: string[], receipts: string[], late = false;
    const dispatch = (key: string, e: Add) => {
      const n = stores.get(key) ?? 0;
      if (n !== 0 || e.n !== 1) {
        if (n === 1) stores.set(key, 2);
        receipts = [];
        out = bug === "lost audit" ? [] : ["refusal"];
        return "refused" as const;
      }
      stores.set(key, 1);
      out = bug === "dispatch" ? [] : bug === "reorder" ? ["second", "second", "first"] : bug === "missing" ? ["first", "second"] : ["first", "second", "second"];
      receipts = bug === "missing receipt" ? ["pay"] : bug === "repeat" ? ["pay", "pay", "print"] : bug === "order" ? ["print", "pay"] : ["pay", "print"];
      return "accepted" as const;
    };
    return {
      reset() { stores.clear(); late = false; out = []; receipts = []; },
      dispatch,
      receive(key, raw) {
        const e = raw as Add;
        if (e.type === "add") {
          const n = e.n;
          if (Number.isSafeInteger(n)) return dispatch(key, { type: "add", n: bug === "reread" ? e.n : n });
        }
        receipts = [];
        out = bug === "raw" ? ["bad"] : [];
        if (bug === "other") stores.set("b", 7);
        if (bug === "late") late = true;
        return "refused";
      },
      async settled() { await Promise.resolve(); if (late) out.push("bad"); },
      observe: (key) => stores.get(key) ?? 0,
      observeOutput: () => out,
      observeReceipts: () => receipts.map((effect) => ({ spec: "till", step: "add", effect, event })),
    };
  }

  it("distinguishes invalid wire, business refusal with audit, and checked vs unobserved effects", async () => {
    const driver = till();
    const result = await check(oracle, found, driver, opts);
    expect(result.effects).toBe("checked");
    expect(result.effectChecks).toBeGreaterThan(result.probes);
    expect(result.coverage.refused).toContain("add");
    expect(result.rules).toEqual([{ event: "add", source: "spec/index.md", rule: "Story: Pay / Add once", accepted: true, refused: true }]);
    await expect(check(oracle, found, till("dispatch"), opts)).rejects.toThrow('[spec/index.md, "Story: Pay / Add once"]');
    delete driver.observeOutput;
    expect((await check(oracle, found, driver)).effects).toBe("not observed");
    await expect(check(oracle, found, driver, opts)).rejects.toThrow(/requires observed effects/);
    const trace: Trace<Add> = [["a", event], ["a", event]];
    await replay(oracle, found, driver, trace);
    await replay(oracle, found, till(), trace, opts);
    await expect(replay(oracle, found, driver, trace, opts)).rejects.toThrow(/requires observed effects/);
    await expect(replay(oracle, found, till(), [], opts)).rejects.toThrow(/requires observed effects/);
    const partial = () => {
      const once = till();
      once.observeOutput = () => {
        delete once.observeOutput;
        return ["first", "second", "second"];
      };
      return once;
    };
    expect(await check(oracle, found, partial())).toMatchObject({ effects: "not observed", effectChecks: 1 });
    await expect(check(oracle, found, partial(), opts)).rejects.toThrow(/requires observed effects/);
    await expect(replay(oracle, found, partial(), trace, opts)).rejects.toThrow(/requires observed effects/);
    const droppedReceipts = () => {
      const once = till();
      const receipts = once.observeReceipts!;
      once.observeReceipts = (key) => {
        delete once.observeReceipts;
        return receipts(key);
      };
      return once;
    };
    await expect(check(oracle, found, droppedReceipts(), opts)).rejects.toThrow(/needs a driver with observeReceipts/);
    await expect(replay(oracle, found, droppedReceipts(), trace, opts)).rejects.toThrow(/needs a driver with observeReceipts/);
    const error = new Error("observer unavailable");
    const broken = { ...till(), observeOutput() { throw error; } };
    await expect(check(oracle, found, broken, opts)).rejects.toBe(error);
    await expect(replay(oracle, found, broken, trace, opts)).rejects.toBe(error);
    await expect(check(oracle, found, till("dispatch"), opts)).rejects.toMatchObject({ name: "ConformanceError", trace: [["a", event]] });
    await expect(replay(oracle, found, till("dispatch"), trace, opts)).rejects.toMatchObject({ name: "ConformanceError", origin: "replay", trace });
    await expect(check(oracle, { ...found, journeys: [] }, { ...till(), receive: undefined }, { ...opts, walks: 0, paths: false })).rejects.toThrow(/requires observed effects/);
  });

  it.each([
    ["dispatch", /effects differ/], ["reorder", /effects differ/], ["missing", /effects differ/],
    ["lost audit", /effects differ/], ["other", /b should be/], ["reread", /allows it/],
    ["raw", /unexpected effects for malformed/], ["late", /unexpected effects for malformed/],
    ["missing receipt", /filed receipts/], ["repeat", /filed receipts/], ["order", /filed receipts/],
  ] as const)("rejects %s", async (bug, message) => {
    await expect(check(oracle, found, till(bug), opts)).rejects.toThrow(message);
  });

  it("reports observation status across the worker boundary", async () => {
    const root = makeTempDir("vibestack-effects-");
    const { model, domain } = makeCounterMachine();
    const machine = { model, domain, found: { ...found, traces: [] } } as Machine;
    const base = `export const options = { walks: 0, paths: false };
let n, out;
export const driver = {
  reset() { n = 0; },
  dispatch() { const allowed = n === 0; n = Math.min(n + 1, 2); out = allowed ? ["first", "second", "second"] : ["refusal"]; return allowed ? "accepted" : "refused"; },
  observe(key) { return key === "a" ? n : 0; },
};`;
    writeTree(root, {
      "package.json": JSON.stringify({ name: "till", type: "module" }),
      "gen/counter.ts": `export const initial = 0, enabled = n => n === 0, step = n => ({ state: Math.min(n + 1, 2), out: n ? ["refusal"] : ["first", "second", "second"] }), parseEvent = x => x, parseState = x => x;`,
    });
    for (const [source, report] of [[base, "effects not observed"], [base + "driver.observeOutput = () => out;", "effects checked (3 events)"]]) {
      writeTree(root, { "test/drivers/counter.ts": source });
      const results = await conformance(root, new Map([["counter", machine]]), {}, makeMemoryRemember().remember, new Map());
      expect(results[0][0], results[0][3]).toBe(true);
      expect(results[0][2]).toContain(report);
    }
  });
});
