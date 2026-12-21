import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import ts from "typescript";
import { conformanceFound } from "../../conform.ts";
import { buildReplaySteps } from "../../pipeline.ts";
import { canonical } from "../../conformance.ts";
import { generate, type Model } from "../../gen.ts";
import { effectAdapterTs } from "../../gen/effect-ts.ts";
import { effectAdapterVibe } from "../../gen/vibe.ts";
import { printer } from "../../gen/print.ts";
import { numericBounds, parseIrJson, typeWalks, type NumericKind } from "../../gen/types.ts";
import { parseSpec, readSpecs, type Spec } from "../../parse.ts";
import { matchesReplayValue, readTrace, replay, simulation, type Step } from "../../simulate.ts";
import { decodeCachedValue, encodeCachedValue, traceDigest } from "../../trace-values.ts";
import { tsTarget, vibelangTarget } from "../ts.ts";
import { compileSpecsWithQuint, createTempTracker, makeTestMemory, makeTestOwnerConfig, typecheckSpecsWithQuint } from "./_helpers.ts";

const temps = createTempTracker();
const makeTempDir = temps.makeTempDir;

afterAll(() => temps.cleanup());

async function compileAndLoad(specs: Spec[]): Promise<{ models: Map<string, Model>; modules: Map<string, any>; genDir: string }> {
  const { models } = await compileSpecsWithQuint(specs, makeTempDir("vs-num-qnt-"));
  const genDir = makeTempDir("vs-num-gen-");
  fs.writeFileSync(path.join(genDir, "package.json"), `${JSON.stringify({ type: "module" })}\n`, "utf8");
  fs.writeFileSync(
    path.join(genDir, "_machine.ts"),
    fs.readFileSync(path.join(import.meta.dirname, "../../machine.ts"), "utf8"),
    "utf8",
  );
  const tsFiles: string[] = [];
  for (const [name, model] of models) {
    const file = path.join(genDir, `${name}.ts`);
    fs.writeFileSync(file, model.ts, "utf8");
    tsFiles.push(file);
  }
  const program = ts.createProgram(tsFiles, {
    target: ts.ScriptTarget.ESNext,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    strict: true,
    noUncheckedIndexedAccess: true,
    noEmit: true,
    allowImportingTsExtensions: true,
    skipLibCheck: true,
  });
  const diags = ts.getPreEmitDiagnostics(program);
  if (diags.length > 0) {
    const msg = diags.map((d) => `${d.file?.fileName ?? ""}: ${ts.flattenDiagnosticMessageText(d.messageText, "\n")}`).join("\n");
    throw new Error(`Generated TS failed typecheck:\n${msg}`);
  }
  const modules = new Map<string, any>();
  for (const name of models.keys()) {
    const file = path.join(genDir, `${name}.ts`);
    modules.set(name, await import(`${pathToFileURL(file).href}?t=${Date.now()}`));
  }
  return { models, modules, genDir };
}

describe("parseIrJson and numericBounds", () => {
  it("keeps short literals numeric and restores a lone unsafe integer of either sign", () => {
    const small = '{"value":-999999999999999,"nested":[{"value":"42"},{"value":0}]}';
    expect(parseIrJson(small)).toStrictEqual(JSON.parse(small));
    for (const value of [9007199254740993n, -9007199254740993n]) {
      expect(parseIrJson(`{"value":${value}}`).value).toBe(value);
    }
    expect(() => parseIrJson('{"value":1,}')).toThrow(SyntaxError);
  });

  it("reports Quint type errors without writing an IR file", async () => {
    const dir = makeTempDir("vs-num-error-");
    const specs = readSpecs(dir, { "spec/bad.md": "# Bad\n\n## Constants\n\n### Mismatch\n\n```quint\npure val badValue: bool = 42\n```\n" });
    await expect(typecheckSpecsWithQuint(specs, dir)).rejects.toThrow(/Quint typecheck failed for bad: .*"errors":\[\{/);
    expect(fs.readdirSync(dir).filter((f) => f.endsWith(".ir.json"))).toEqual([]);
  });

  it("preserves arbitrary-precision integers in IR JSON while keeping safe numbers and strings intact", () => {
    const maxU256 = ((1n << 256n) - 1n).toString();
    const raw = `{"modules":[{"declarations":[
      {"kind":"int","value":42},
      {"kind":"int","value":9007199254740991},
      {"kind":"int","value":9007199254740992},
      {"kind":"int","value":1000000000000000000},
      {"kind":"int","value":${maxU256}},
      {"kind":"str","value":"${maxU256}"}
    ]}]}`;
    const parsed = parseIrJson(raw);
    const decls = parsed.modules[0].declarations;
    expect(decls[0].value).toBe(42);
    expect(typeof decls[0].value).toBe("number");
    expect(decls[1].value).toBe(9007199254740991);
    expect(typeof decls[1].value).toBe("number");
    expect(decls[2].value).toBe(9007199254740992n);
    expect(decls[3].value).toBe(1000000000000000000n);
    expect(decls[4].value).toBe((1n << 256n) - 1n);
    expect(decls[5].value).toBe(maxU256);
    expect(typeof decls[5].value).toBe("string");
  });

  it("defines exact inclusive bounds for every NumericKind", () => {
    const cases: [NumericKind, boolean, bigint | undefined, bigint | undefined][] = [
      ["int", false, -9007199254740991n, 9007199254740991n],
      ["SafeInt", false, -9007199254740991n, 9007199254740991n],
      ["I64", true, -(1n << 63n), (1n << 63n) - 1n],
      ["U64", true, 0n, (1n << 64n) - 1n],
      ["I128", true, -(1n << 127n), (1n << 127n) - 1n],
      ["U128", true, 0n, (1n << 128n) - 1n],
      ["I256", true, -(1n << 255n), (1n << 255n) - 1n],
      ["U256", true, 0n, (1n << 256n) - 1n],
      ["BigInt", true, undefined, undefined],
    ];
    for (const [kind, wide, min, max] of cases) {
      const b = numericBounds(kind);
      expect(b).toEqual({ kind, wide, min, max });
    }
  });
});

describe("std/num.md parsing, codegen, and execution", () => {
  it("parses, typechecks, generates valid TS with bigint bounds, and evaluates predicates & laws", async () => {
    const numSpec = parseSpec(process.cwd(), "std/num.md");
    const { models, modules } = await compileAndLoad([numSpec]);
    const model = models.get("num")!;
    const mod = modules.get("num")!;

    expect(model.ts).toContain("@throws {never}");
    expect(model.ts).toContain("export function toWireJson");
    expect(() => model.render("", false)).not.toThrow();

    expect(mod.MIN_SAFE_INT).toBe(-9007199254740991);
    expect(mod.MAX_SAFE_INT).toBe(9007199254740991);
    expect(mod.MIN_I64).toBe(-(1n << 63n));
    expect(mod.MAX_I64).toBe((1n << 63n) - 1n);
    expect(mod.MAX_U64).toBe((1n << 64n) - 1n);
    expect(mod.MIN_I128).toBe(-(1n << 127n));
    expect(mod.MAX_I128).toBe((1n << 127n) - 1n);
    expect(mod.MAX_U128).toBe((1n << 128n) - 1n);
    expect(mod.MIN_I256).toBe(-(1n << 255n));
    expect(mod.MAX_I256).toBe((1n << 255n) - 1n);
    expect(mod.MAX_U256).toBe((1n << 256n) - 1n);

    expect(mod.isSafeInt(9007199254740991n)).toBe(true);
    expect(mod.isSafeInt(9007199254740992n)).toBe(false);
    expect(mod.isU64(0n)).toBe(true);
    expect(mod.isU64(-1n)).toBe(false);
    expect(mod.isU64(mod.MAX_U64)).toBe(true);
    expect(mod.isU64(mod.MAX_U64 + 1n)).toBe(false);
    expect(mod.isU256(mod.MAX_U256)).toBe(true);
    expect(mod.isU256(mod.MAX_U256 + 1n)).toBe(false);

    for (const x of [mod.MIN_I256, mod.MIN_I64, -1n, 0n, 1n, mod.MAX_U64, mod.MAX_U128, mod.MAX_U256]) {
      expect(mod.lawSafeIntFitsInI64(x)).toBe(true);
      expect(mod.lawU64FitsInU128(x)).toBe(true);
      expect(mod.lawU128FitsInU256(x)).toBe(true);
    }
  });
});

describe("U256 emission, wire codecs, bigint arithmetic, and replay", () => {
  const vaultMd = `# Vault

## Deposits

### State tracks a U256 balance, a SafeInt counter, and per-user balances

\`\`\`quint
import num.* from "./num"

type State = { balance: U256, count: SafeInt, byUser: str -> U256, tags: U256 -> str }

pure val WEI: U256 = 1000000000000000000
pure val initial: State = { balance: 0, count: 0, byUser: Map(), tags: Map() }
\`\`\`

### Balance always stays within U256

\`\`\`quint
pure def alwaysInRange(s: State): bool = isU256(s.balance) and isSafeInt(s.count)
\`\`\`

### Deposit adds a U256 amount for a user

\`\`\`quint
pure def canDeposit(s: State, user: str, amount: U256): bool =
  amount > 0 and isU256(s.balance + amount) and isU256(s.byUser.getOr(user, 0) + amount)

pure def deposit(s: State, user: str, amount: U256): State =
  { ...s, balance: s.balance + amount, count: s.count + 1, byUser: s.byUser.put(user, s.byUser.getOr(user, 0) + amount), tags: s.tags.put(amount, user) }
\`\`\`

### Helper arithmetic mixes wide and narrow integers and truncating div/mod

\`\`\`quint
pure def divWide(a: I256, b: I256): I256 = a / b
pure def modWide(a: I256, b: I256): I256 = a % b
pure def withBonus(s: State): U256 = s.balance + WEI + s.count
\`\`\`
`;

  it("emits valid TS for U256 (10^18, 2^256 - 1), enforces strict wire codecs, and replays ITF #bigint traces", async () => {
    const projectDir = makeTempDir("vs-vault-proj-");
    const specs = readSpecs(projectDir, { "spec/vault.md": vaultMd });
    const { models, modules, genDir } = await compileAndLoad(specs);
    const model = models.get("vault")!;
    const mod = modules.get("vault")!;
    const maxU256 = (1n << 256n) - 1n;
    const wei = 1000000000000000000n;

    expect(model.ts).toContain("export function encodeState");
    expect(model.ts).toContain("export function toWireJson");
    expect(model.ts).toContain("quotientBig_vault");
    expect(model.ts).toContain("remainderBig_vault");
    expect(model.ts).toContain("mapNew_vault");
    expect(model.ts).toContain("mapPut_vault");
    expect(model.ts).not.toContain('"$" +');

    // Exact 10^18 and 2^256 - 1 execution
    expect(mod.WEI).toBe(wei);
    expect(mod.initial.balance).toBe(0n);
    expect(Object.getPrototypeOf(mod.initial.byUser)).toBeNull();

    const s1 = mod.step(mod.initial, { type: "deposit", user: "alice", amount: wei });
    expect(s1.balance).toBe(wei);
    expect(s1.count).toBe(1);
    expect(s1.byUser.alice).toBe(wei);
    expect(s1.tags[wei.toString()]).toBe("alice");
    expect(mod.withBonus(s1)).toBe(wei + wei + 1n);

    const sMax = mod.step(mod.initial, { type: "deposit", user: "whale", amount: maxU256 });
    expect(sMax.balance).toBe(maxU256);
    expect(mod.enabled(sMax, { type: "deposit", user: "whale", amount: 1n })).toBe(false);

    // Truncating division/remainder across all 4 sign quadrants + division by zero guard
    expect(mod.divWide(-7n, 2n)).toBe(-3n);
    expect(mod.modWide(-7n, 2n)).toBe(-1n);
    expect(mod.divWide(7n, -2n)).toBe(-3n);
    expect(mod.modWide(7n, -2n)).toBe(1n);
    expect(mod.divWide(-7n, -2n)).toBe(3n);
    expect(mod.modWide(-7n, -2n)).toBe(-1n);
    expect(() => mod.divWide(10n, 0n)).toThrow(RangeError);
    expect(() => mod.modWide(10n, 0n)).toThrow(RangeError);

    // Wire JSON encode -> JSON.parse -> parseState roundtrip
    const encoded = mod.encodeState(sMax);
    expect(encoded).toContain(`"${maxU256.toString()}"`);
    const decoded = mod.parseState(JSON.parse(encoded));
    expect(decoded).toBeDefined();
    expect(decoded.balance).toBe(maxU256);
    expect(Object.getPrototypeOf(decoded.byUser)).toBeNull();
    expect(decoded.byUser.whale).toBe(maxU256);

    fs.symlinkSync(path.resolve(import.meta.dirname, "../../../node_modules"), path.join(genDir, "node_modules"), "junction");
    for (const [name, generated] of models)
      fs.writeFileSync(path.join(genDir, name + ".effect.ts"), effectAdapterTs(name, generated.source, generated.declarations, "vault-test"));
    const { Schemas } = await import(pathToFileURL(path.join(genDir, "vault.effect.ts")).href);
    const { decodeUnknownSync } = await import("effect/Schema");
    const decode = decodeUnknownSync(Schemas.State);
    const state = JSON.parse(encoded);
    expect(decode(state)).toEqual(decoded);
    for (const invalid of ["-1", (maxU256 + 1n).toString(), "01", "-0", "1e3"]) {
      for (const patch of [{ balance: invalid }, { byUser: { whale: invalid } }, { tags: { [invalid]: "whale" } }]) {
        const bad = { ...state, ...patch };
        expect(mod.parseState(bad)).toBeUndefined();
        expect(() => decode(bad)).toThrow();
      }
    }

    // Strict decimal-string validation in parseEvent
    expect(mod.parseEvent({ type: "deposit", user: "a", amount: "0" })).toEqual({ type: "deposit", user: "a", amount: 0n });
    expect(mod.parseEvent({ type: "deposit", user: "a", amount: maxU256.toString() })).toEqual({ type: "deposit", user: "a", amount: maxU256 });
    expect(mod.parseEvent({ type: "deposit", user: "a", amount: 100 })).toBeUndefined();
    expect(mod.parseEvent({ type: "deposit", user: "a", amount: true })).toBeUndefined();
    expect(mod.parseEvent({ type: "deposit", user: "a", amount: "-1" })).toBeUndefined();
    expect(mod.parseEvent({ type: "deposit", user: "a", amount: "01" })).toBeUndefined();
    expect(mod.parseEvent({ type: "deposit", user: "a", amount: "-0" })).toBeUndefined();
    expect(mod.parseEvent({ type: "deposit", user: "a", amount: "+1" })).toBeUndefined();
    expect(mod.parseEvent({ type: "deposit", user: "a", amount: " 1" })).toBeUndefined();
    expect(mod.parseEvent({ type: "deposit", user: "a", amount: "0x10" })).toBeUndefined();
    expect(mod.parseEvent({ type: "deposit", user: "a", amount: (maxU256 + 1n).toString() })).toBeUndefined();

    // conformance.ts canonical() handles bigint as JSON decimal string without throwing
    expect(canonical(sMax, model.shape!)).toContain(`"balance":"${maxU256.toString()}"`);
    expect(canonical({ x: -9223372036854775808n }, "scalar")).toBe('{"x":"-9223372036854775808"}');

    // simulate.ts readTrace + replay with ITF #bigint + null-prototype map keys
    const itf = JSON.stringify({
      states: [
        {
          "mbt::actionTaken": "init",
          "mbt::nondetPicks": {},
          state: {
            balance: { "#bigint": "0" },
            count: { "#bigint": "0" },
            byUser: { "#map": [] },
            tags: { "#map": [] },
          },
          lawsHold: true,
        },
        {
          "mbt::actionTaken": "deposit",
          "mbt::nondetPicks": {
            user: { value: "__proto__" },
            amount: { value: { "#bigint": wei.toString() } },
          },
          state: {
            balance: { "#bigint": wei.toString() },
            count: { "#bigint": "1" },
            byUser: { "#map": [["__proto__", { "#bigint": wei.toString() }]] },
            tags: { "#map": [[{ "#bigint": wei.toString() }, "__proto__"]] },
          },
          lawsHold: true,
        },
      ],
    });
    const trace = readTrace(itf, model, false, false);
    expect(trace[1].state).toBeDefined();
    expect((trace[1].state as any).balance).toBe(wei);
    expect(Object.getPrototypeOf((trace[1].state as any).byUser)).toBeNull();
    expect((trace[1].state as any).byUser["__proto__"]).toBe(wei);
    expect(() => replay(mod, trace, model)).not.toThrow();
  });

  it("refuses >2^53 literals in narrow int slots while allowing them in proof mode", async () => {
    const badMd = `# Narrow

## Constants

### A narrow int cannot hold a 256-bit literal

\`\`\`quint
pure val tooBig: int = 1000000000000000000
\`\`\`
`;
    const projectDir = makeTempDir("vs-narrow-proj-");
    const specs = readSpecs(projectDir, { "spec/narrow.md": badMd });
    const dir = makeTempDir("vs-num-qnt-");
    const { irs } = await typecheckSpecsWithQuint(specs, dir);
    expect(fs.readdirSync(dir).filter((f) => f.endsWith(".ir.json"))).toEqual([]);
    const s = specs[0];
    const origins = new Map<string, { rule: string; line: number }>();
    for (const r of s.rules) for (const d of r.defs) origins.set(d, { rule: r.key, line: r.line });
    expect(() => generate(irs.get(s.name), s.name, s.file, (d) => origins.get(d), new Map())).toThrow(/beyond 2\^53/);

    const types = typeWalks([], "narrow");
    const proofPrinter = printer({
      types,
      inferred: () => ({ kind: "int" }),
      importedConstantType: () => undefined,
      ref: (n) => n,
      helper: (w) => `${w}_narrow`,
      bind: (n) => n,
      variants: new Set(),
      definitions: new Set(),
      simulatorOnly: new Set(),
      proof: true,
    });
    expect(proofPrinter.ex({ kind: "int", id: 1, value: (1n << 256n) - 1n })).toBe(((1n << 256n) - 1n).toString());
  });

  it("supports qualified num imports, Set[U256] canon/decode, and foldl over List[U256]", async () => {
    const qualifiedMd = `# Ledger

## Aliased wide types

### Qualified import of U256 and I64

\`\`\`quint
import num as Num from "./num"

type State = { total: Num::U256, seen: Set[Num::U256], history: List[Num::U256], notes: str -> Num::U256 }

pure val initial: State = {
  total: 0,
  seen: Set(0),
  history: List(),
  notes: Map("__proto__" -> 1000000000000000000)
}
\`\`\`

### Applying a signed I64 delta and folding U256 lists

\`\`\`quint
pure def sumHistory(xs: List[Num::U256]): Num::U256 = xs.foldl(0, (acc, x) => acc + x)

pure def canApply(s: State, delta: Num::I64): bool =
  Num::isI64(delta) and Num::isU256(s.total + delta)

pure def apply(s: State, delta: Num::I64): State =
  val updated = s.total + delta
  { ...s, total: updated, seen: s.seen.union(Set(updated)), history: s.history.append(updated) }
\`\`\`
`;
    const projectDir = makeTempDir("vs-qual-proj-");
    const specs = readSpecs(projectDir, { "spec/ledger.md": qualifiedMd });
    const { models, modules } = await compileAndLoad(specs);
    const model = models.get("ledger")!;
    const mod = modules.get("ledger")!;
    const maxU256 = (1n << 256n) - 1n;
    const minI64 = -(1n << 63n);
    const maxI64 = (1n << 63n) - 1n;

    expect(Object.getPrototypeOf(mod.initial.notes)).toBeNull();
    expect(mod.initial.notes["__proto__"]).toBe(1000000000000000000n);
    expect(mod.sumHistory([1000000000000000000n, 2000000000000000000n])).toBe(3000000000000000000n);

    // I64 wire bounds
    expect(mod.parseEvent({ type: "apply", delta: minI64.toString() })).toEqual({ type: "apply", delta: minI64 });
    expect(mod.parseEvent({ type: "apply", delta: maxI64.toString() })).toEqual({ type: "apply", delta: maxI64 });
    expect(mod.parseEvent({ type: "apply", delta: (minI64 - 1n).toString() })).toBeUndefined();
    expect(mod.parseEvent({ type: "apply", delta: (maxI64 + 1n).toString() })).toBeUndefined();

    // Set[U256] decode and canonical sorting
    const decoded = model.decode(model.stateType, {
      total: { "#bigint": maxU256.toString() },
      seen: { "#set": [{ "#bigint": maxU256.toString() }, { "#bigint": "0" }, { "#bigint": "1000000000000000000" }] },
      history: [{ "#bigint": "1000000000000000000" }],
      notes: { "#map": [["__proto__", { "#bigint": "1000000000000000000" }]] },
    });
    const asTrace = { total: 0, seen: { "#set": [] }, history: [], notes: { "#map": [] } };
    const read = (patch: object) => model.decode(model.stateType, { ...asTrace, ...patch });
    expect(() => read({ seen: { "#set": [1, { "#bigint": "1" }] } })).toThrow(/duplicate trace set/);
    expect(() => read({ notes: { "#map": [["__proto__", 1], ["__proto__", 2]] } })).toThrow(/duplicate trace map/);
    expect(() => read({ notes: { "#map": [[null, 1]] } })).toThrow(/string/);
    expect(() => read({ notes: { "#map": [["x", 1, 2]] } })).toThrow(/pair/);
    expect(() => read({ total: { "#bigint": " 0x10" } })).toThrow(/integer/);
    const canonState = model.canon(model.stateType, decoded);
    expect(canonState.seen).toEqual([0n, 1000000000000000000n, maxU256]);
    expect(Object.getPrototypeOf(canonState.notes)).toBeNull();
    expect(canonState.notes["__proto__"]).toBe(1000000000000000000n);
  });
});

describe("Prototype-safe $-free maps", () => {
  const mapMd = `# Registry

## Entries

### State stores arbitrary string keys without prototype pollution

\`\`\`quint
type State = { entries: str -> int }
pure val initial: State = { entries: Map() }
\`\`\`

### Putting, checking, reading, and defaulting entries

\`\`\`quint
pure def setEntry(s: State, key: str, value: int): State =
  { entries: s.entries.put(key, value) }

pure def hasEntry(s: State, key: str): bool =
  s.entries.keys().contains(key)

pure def getEntry(s: State, key: str): int =
  s.entries.get(key)

pure def getEntryOr(s: State, key: str, fallback: int): int =
  s.entries.getOr(key, fallback)
\`\`\`
`;

  it("handles __proto__, constructor, toString, and $prefixed keys with zero $ prefix and zero Object.prototype pollution", async () => {
    const projectDir = makeTempDir("vs-map-proj-");
    const specs = readSpecs(projectDir, { "spec/registry.md": mapMd });
    const { models, modules, genDir } = await compileAndLoad(specs);
    const model = models.get("registry")!;
    const mod = modules.get("registry")!;

    expect(model.ts).toContain("mapNew_registry");
    expect(model.ts).toContain("mapPut_registry");
    expect(model.ts).toContain("mapHas_registry");
    expect(model.ts).not.toContain('"$" +');

    let state = mod.initial;
    expect(Object.getPrototypeOf(state.entries)).toBeNull();
    expect(mod.hasEntry(state, "__proto__")).toBe(false);
    expect(mod.hasEntry(state, "constructor")).toBe(false);
    expect(mod.hasEntry(state, "toString")).toBe(false);
    expect(mod.getEntryOr(state, "constructor", -1)).toBe(-1);
    expect(() => mod.getEntry(state, "constructor")).toThrow(RangeError);
    expect(() => mod.getEntry(state, "toString")).toThrow(RangeError);

    const adversarial: [string, number][] = [
      ["__proto__", 1],
      ["constructor", 2],
      ["toString", 3],
      ["$prefixed", 4],
      ["", 5],
    ];
    for (const [key, value] of adversarial) {
      state = mod.step(state, { type: "setEntry", key, value });
      expect(Object.getPrototypeOf(state.entries)).toBeNull();
    }

    // Zero Object.prototype pollution
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(Object.getPrototypeOf({})).toBe(Object.prototype);

    // Exact unprefixed keys preserved through mapPut_ copies
    expect(Object.keys(state.entries).sort()).toEqual(["", "$prefixed", "__proto__", "constructor", "toString"]);
    for (const [key, value] of adversarial) {
      expect(mod.hasEntry(state, key)).toBe(true);
      expect(mod.getEntry(state, key)).toBe(value);
      expect(mod.getEntryOr(state, key, -1)).toBe(value);
    }

    // Wire JSON has clean unprefixed keys and round-trips through parseState cleanly
    const wire = JSON.stringify(state);
    expect(wire).toContain('"constructor":2');
    expect(wire).toContain('"$prefixed":4');
    expect(wire).not.toContain('"$constructor"');

    const parsed = mod.parseState(JSON.parse(wire));
    expect(parsed).toBeDefined();
    expect(Object.getPrototypeOf(parsed.entries)).toBeNull();
    expect(parsed.entries["__proto__"]).toBe(1);
    expect(parsed.entries.constructor).toBe(2);
    expect(parsed.entries.toString).toBe(3);
    expect(parsed.entries["$prefixed"]).toBe(4);
    expect(parsed.entries[""]).toBe(5);
    expect(Object.getPrototypeOf({})).toBe(Object.prototype);

    const legacy = { entries: { "$constructor": 2, "$$prefixed": 4 } };
    expect(mod.parseLegacyState(legacy).entries).toEqual({ constructor: 2, "$prefixed": 4 });
    expect(mod.parseLegacyState({ entries: { constructor: 2 } })).toBeUndefined();
    expect(mod.parseState(legacy).entries["$constructor"]).toBe(2);

    fs.symlinkSync(path.resolve(import.meta.dirname, "../../../node_modules"), path.join(genDir, "node_modules"), "junction");
    fs.writeFileSync(path.join(genDir, "tsconfig.json"), JSON.stringify({
      compilerOptions: { target: "es2023", module: "nodenext", strict: true, noUncheckedIndexedAccess: true, noEmit: true, rewriteRelativeImportExtensions: true, skipLibCheck: true },
      include: ["*.ts", "*.vibe"],
    }));
    fs.writeFileSync(path.join(genDir, "registry.effect-ts.ts"), effectAdapterTs("registry", "spec/registry.md", model.declarations, "registry-test"));
    fs.writeFileSync(path.join(genDir, "registry.effect.vibe"), effectAdapterVibe("registry", "spec/registry.md", model.declarations, "registry-test"));
    const run = spawnSync(process.execPath, ["--import", "vibelang/register", "--input-type=module", "-e", `
import assert from "node:assert/strict";
import { Effect, Layer } from "effect";
import * as KeyValueStore from "effect/persistence/KeyValueStore";

for (const entry of ["./registry.effect-ts.ts", "./registry.effect.vibe"]) {
  const { Machine, stored } = await import(entry);
  const backing = new Map([["legacy", JSON.stringify(${JSON.stringify(legacy)})]]);
  const kv = KeyValueStore.makeStringOnly({
    get: (key) => Effect.sync(() => backing.get(key)),
    set: (key, value) => Effect.sync(() => { backing.set(key, value); }),
    remove: (key) => Effect.sync(() => { backing.delete(key); }),
    clear: () => Effect.sync(() => { backing.clear(); }),
    size: Effect.sync(() => backing.size),
  });
  const machine = (key) => stored(key).pipe(Layer.provide(Layer.succeed(KeyValueStore.KeyValueStore, kv)));
  for (const entries of ['{"x":6.0000000000000001}', '{"x":6,"x":5}', '{"x":1e-9999}']) {
    const raw = '["vibestack.state/1",{"entries":' + entries + '}]';
    backing.set("bad", raw);
    await assert.rejects(Effect.runPromise(Effect.gen(function* () {
      return yield* (yield* Machine).get();
    }).pipe(Effect.provide(machine("bad")))), { _tag: "NotAState", input: raw });
    assert.equal(backing.get("bad"), raw);
  }
  await Effect.runPromise(Effect.gen(function* () {
    const m = yield* Machine;
    assert.deepEqual(Object.entries((yield* m.get()).entries), [["constructor", 2], ["$prefixed", 4]]);
    yield* m.send({ type: "setEntry", key: "$new", value: 5 });
  }).pipe(Effect.provide(machine("legacy"))));
  backing.set("reopened", backing.get("legacy"));
  await Effect.runPromise(Effect.gen(function* () {
    const m = yield* Machine;
    assert.deepEqual(Object.entries((yield* m.get()).entries), [["constructor", 2], ["$prefixed", 4], ["$new", 5]]);
  }).pipe(Effect.provide(machine("reopened"))));
}
`], { cwd: genDir, encoding: "utf8" });
    expect(run.status, run.stderr).toBe(0);
  });
});

describe("typed replay in TypeScript and VibeLang", () => {
  async function generated(name: string, quint: string, imports: Record<string, string> = {}) {
    const root = makeTempDir("vs-replay-");
    const specs = readSpecs(root, Object.fromEntries(Object.entries({ ...imports, [name]: quint }).map(([key, body]) =>
      [`spec/${key}.md`, `# Replay\n\n## Rules\n\n### Contract\n\n\`\`\`quint\n${body}\n\`\`\`\n`])));
    const { models, genDir } = await compileAndLoad(specs);
    const spec = specs.find((s) => s.name === name)!;
    const model = models.get(name)!;
    fs.symlinkSync(genDir, path.join(root, "gen"), "junction");
    const domain = await import(pathToFileURL(path.join(genDir, name + ".ts")).href);
    const run = (traces: Step[][], target = tsTarget) => target.replay!({
      root, ownerDir: root, owner: makeTestOwnerConfig(target.id, target.id === "ts" ? "tsc" : "vibelang", "vitest"),
      memory: makeTestMemory(root), spec, model, traces,
    });
    return { model, domain, run, genDir, spec, specs };
  }

  it("replays exact U256 observations, isolates concurrent opaque tables and rejects incomplete or inconsistent probes", async () => {
    const { model, domain, run } = await generated("rates", `
import num.* from "./num"
const quote: (U256) => U256
pure def amount(n: U256): U256 = quote(n)
\`\`\`

### Compare exact amounts

\`\`\`quint
pure def lawLess(x: U256, y: U256): bool = x < y
type Note = { label: str, wei: U256 }
pure val noteValues = Set({ label: "a", wei: 1 })
pure def lawNote(note: Note): bool = note.wei > 0`);
    const wide = (1n << 256n) - 1n;
    const key = { "#bigint": String(wide) };
    const first: Step = { tables: { quote: { rows: [[[wide], 7n]], otherwise: 11n } } };
    const amount: Step = { evaluated: { name: "amount", picks: { n: wide }, result: 7n } };
    const law: Step = { law: { name: "lawLess", args: { x: 5n, y: wide } }, lawsHold: true };
    const note: Step = { law: { name: "lawNote", args: { note: { label: "a", wei: wide } } }, lawsHold: true };
    const trace = readTrace(JSON.stringify({ states: [
      { settled: false },
      { settled: true, opaque_quote: { "#map": [[key, 7]] }, opaque_quote_else: 11 },
      { settled: true, "mbt::actionTaken": "eval_amount", "mbt::nondetPicks": { n: { value: key } }, outcome: { value: 7 } },
      { settled: true, "mbt::actionTaken": "lawLess", "mbt::nondetPicks": { x: { value: 5 }, y: { value: key } }, lawsHold: true },
      { settled: true, "mbt::actionTaken": "lawNote", "mbt::nondetPicks": { note: { value: { label: "a", wei: key } } }, lawsHold: true },
    ] }), model, false, false);
    expect(trace).toMatchObject([first, amount, law, note]);
    expect(() => domain.amount(wide)).toThrow(/set opaque.quote/);
    replay(domain, trace, model);
    expect.soft(() => domain.amount(wide)).toThrow(/set opaque.quote/);
    domain.opaque.quote = () => 29n;
    expect(() => replay(domain, [first, { ...law, lawsHold: false }], model)).toThrow(/lawLess/);
    expect.soft(domain.amount(wide)).toBe(29n);
    const other: Step = { tables: { quote: { rows: [], otherwise: 19n } } };
    const valid = await Promise.all([
      run([[...trace, { evaluated: { name: "amount", picks: { n: wide - 1n }, result: 11n } }]]),
      run([[other, { evaluated: { ...amount.evaluated!, result: 19n } }]], vibelangTarget),
      run([[first, { law: { name: "lawLess", args: { y: wide, x: 5n } }, lawsHold: true }]]),
    ]);
    for (const result of valid) expect.soft(result.ok, result.detail).toBe(true);
    expect.soft(domain.amount(wide)).toBe(29n);
    const invalid: [Step[], RegExp][] = [
      [[first, { evaluated: { ...amount.evaluated!, result: 11n } }], /amount/],
      [[first, { evaluated: { ...amount.evaluated!, result: 7 } }], /amount/],
      [[first, { evaluated: { name: "unknownEval", picks: {}, result: 1 } }], /unknownEval/],
      [[first, { law: { name: "unknownLaw", args: {} }, lawsHold: true }], /unknownLaw/],
      [[first, { ...law, lawsHold: false }], /lawLess/],
      [[first, { ...note, lawsHold: false }], /lawNote/],
      [[first, { law: { name: "lawLess", args: { x: wide } }, lawsHold: false }], /missing.*y/],
      [[first, { evaluated: { name: "amount", picks: {}, result: 11n } }], /missing.*n/],
      [[first, { law: { name: "amount", args: { n: wide } }, lawsHold: true }], /unknown law.*amount/],
      [[{ tables: { quote: { rows: [[[wide], 7n], [[wide], 9n]], otherwise: 11n } } }, amount], /duplicate argument.*quote/],
      [[{ tables: { quote: { rows: [[[], 7n]], otherwise: 11n } } }, amount], /arity.*quote/],
      [[amount], /missing.*quote/],
      [[first, { ...amount, tables: other.tables }], /step 2.*table/],
      [[first, { ...law, ...amount }], /step 2.*observations/],
      [[first, { evaluated: { ...amount.evaluated!, picks: { n: wide, spare: 2 } } }], /step 2.*argument/],
      [[first, { law: { name: "lawLess", args: { x: 5n, y: wide, spare: 3 } }, lawsHold: true }], /step 2.*argument/],
      [[first, { law: { name: "lawNote", args: { note: { label: "x", wei: "7" } } }, lawsHold: true }], /step 2.*note/],
      [[first, { evaluated: { name: "amount", picks: { n: 5 }, result: 11n } }], /step 2.*argument/],
      [[first, { ...amount, out: ["unmodeled"] }], /step 2.*output/],
      [[{ tables: { quote: { rows: [[[wide], 7]], otherwise: 11n } } }, { evaluated: { ...amount.evaluated!, result: 7 } }], /quote.*result/],
      [[{ tables: { quote: { rows: [[[5], 7n]], otherwise: 11n } } }, law], /quote.*argument/],
      [[{ tables: { quote: { rows: [], otherwise: "11" } } }, law], /quote.*otherwise/],
    ];
    for (const [steps, detail] of invalid) expect.soft(await run([steps])).toMatchObject({ ok: false, detail: expect.stringMatching(detail) });
    for (const traces of [[], [[]], [[first]]]) expect.soft(await run(traces)).toMatchObject({ ok: false, cacheable: false, detail: expect.stringContaining("sampling sets") });
    expect.soft(domain.amount(wide)).toBe(29n);
    expect((await run([[first], [first, amount]])).ok).toBe(true);
  });

  it("enforces the generated wire bounds on replay, including integer map keys, and leaves BigInt unbounded", async () => {
    const { model, domain, run } = await generated("widths", `
import num.* from "./num"
type Units = U64
type Limits = { signed: I64, qty: Units, cost: U128, grant: U256, huge: BigInt, balances: Units -> U128 }
pure val initial: Limits = { signed: 0, qty: 0, cost: 0, grant: 0, huge: 0, balances: Map() }
pure def recordLimits(s: Limits, signed: I64, qty: Units, cost: U128, grant: U256, huge: BigInt): Limits =
  { signed: signed, qty: qty, cost: cost, grant: grant, huge: huge, balances: s.balances.put(qty, cost) }`);
    const max = (bits: bigint) => (1n << bits) - 1n;
    const upper = { type: "recordLimits", signed: max(63n), qty: max(64n), cost: max(128n), grant: max(256n), huge: 1n << 600n };
    const lower = { type: "recordLimits", signed: -(1n << 63n), qty: 0n, cost: 0n, grant: 0n, huge: -(1n << 600n) };
    const wire = (value: unknown) => JSON.parse(domain.toWireJson(value));
    const step = (event: typeof upper) => ({ event, state: domain.step(domain.initial, event) });
    const first = { state: domain.initial };
    for (const event of [upper, lower]) {
      const next = step(event);
      expect(domain.parseEvent(wire(event))).toEqual(event);
      expect(domain.parseState(wire(next.state))).toEqual(next.state);
      const valid = await run([[first, next]]);
      expect(valid.ok, valid.detail).toBe(true);
    }
    for (const field of ["qty", "cost", "grant", "signed"] as const) {
      for (const n of [upper[field] + 1n, lower[field] - 1n]) {
        const event = { ...upper, [field]: n };
        expect(domain.parseEvent(wire(event))).toBeUndefined();
        expect.soft(await run([[first, step(event)]])).toMatchObject({ ok: false, detail: expect.stringContaining("invalid argument " + field) });
      }
    }
    for (const key of ["-1", "01", "-0", String(upper.qty + 1n)]) {
      const wrong = { ...first.state, balances: { [key]: 1n } };
      expect(domain.parseState(wire(wrong))).toBeUndefined();
      expect.soft(matchesReplayValue(model.ir.types, model.stateType, wrong)).toBe(false);
    }
  });

  it("matches structured Quint set elements by value even though generated TS sets require simple values", async () => {
    const { model } = await generated("samples", `
type Note = { label: str, amount: int }
pure val noteValues = Set({ label: "a", amount: 1 })
pure def lawNote(note: Note): bool = note.amount > 0`);
    const set = { kind: "set", elem: model.exports.samples.find((sample) => sample.name === "noteValues")!.elem };
    const first = { label: "a", amount: 1 };
    const map = { kind: "fun", arg: { kind: "str" }, res: { kind: "int" } };
    const maps = { kind: "set", elem: map };
    const one = { "#map": [["__proto__", -0], ["b", 1]] };
    const other = { "#map": [["b", 1], ["__proto__", 0]] };
    expect(() => model.decode(maps, { "#set": [one, other] })).toThrow(/duplicate trace set/);
    expect(model.decode(maps, { "#set": [one, { "#map": [["b", 1]] }] })).toHaveLength(2);
    expect(() => model.decode(set, { "#set": [first, { amount: 1, label: "a" }] })).toThrow(/duplicate trace set/);
    expect(model.decode(set, { "#set": [first, { amount: 2, label: "a" }] })).toHaveLength(2);
    expect(() => model.decode({ ...map, arg: set.elem }, { "#map": [] })).toThrow(/map's keys/);
    expect(() => model.decode({ ...map, arg: map.res }, { "#map": [[0, 1], [-0, 2]] })).toThrow(/duplicate trace map/);
    expect(() => model.decode(set, { "#set": Object.setPrototypeOf(Array(1), [first]) })).toThrow(/hole/);
    expect(() => model.decode(map, { "#map": [Array(2)] })).toThrow(/pair/);
    expect(matchesReplayValue(model.ir.types, set, [first, { amount: 2, label: "a" }])).toBe(true);
    expect.soft(matchesReplayValue(model.ir.types, set, [first, { amount: 1, label: "a" }])).toBe(false);
    await expect(generated("unsupported", `
type Note = { label: str, amount: int }
type Log = { notes: Set[Note] }
pure val initial: Log = { notes: Set({ label: "a", amount: 1 }) }
pure def reset(s: Log): Log = initial`)).rejects.toThrow(/sets of records or lists/);
  });

  it("compares opaque argument tuples by value and rejects unsupported record keys", async () => {
    await expect(generated("records", `
type Pair = { key: str, count: int }
const quote: (Pair, int) => int
pure def amount(n: int): int = quote({ key: "abc", count: n }, 4)`)).rejects.toThrow(/opaque function takes only simple values/);
    const { run } = await generated("pairs", `
const quote: (str, int) => int
pure def amount(n: int): int = quote("abc", n)`);
    const tuple = ["abc", 2];
    const first: Step = { tables: { quote: { rows: [[tuple, 7]], otherwise: 11 } } };
    const amount: Step = { evaluated: { name: "amount", picks: { n: 2 }, result: 7 } };
    const valid = await run([[first, amount]]);
    expect(valid.ok, valid.detail).toBe(true);
    first.tables!.quote.rows.push([["abc", 2], 9]);
    expect(await run([[first, amount]])).toMatchObject({ ok: false, detail: expect.stringMatching(/duplicate argument.*quote/) });
  });

  it("restores ambient opaque functions after successful, interleaved, failed and incomplete projection", async () => {
    const { model, domain, spec, run } = await generated("ratio", `
const divisor: (int) => int
type Ratio = { value: int }
pure val initial: Ratio = { value: 0 }
pure def divide(s: Ratio, n: int): Ratio = { value: n / divisor(n) }`);
    const event = { type: "divide", n: 12 };
    const tested = conformanceFound(model, spec, [[{ state: domain.initial }, { event, state: { value: 3 } }]], []);
    const ambient = () => 4;
    domain.opaque.divisor = ambient;
    const project = (denominator?: number) => buildReplaySteps(model, tested, () => Promise.resolve(domain), denominator === undefined ? undefined : [
      { tables: { divisor: { rows: [], otherwise: denominator } }, events: [event] },
    ]);
    const [first, second] = await Promise.all([project(2), project(3)]);
    expect(first[0][1].state).toEqual({ value: 6 });
    expect(second[0][1].state).toEqual({ value: 4 });
    expect.soft(domain.opaque.divisor).toBe(ambient);
    expect((await run(first, vibelangTarget)).ok).toBe(true);
    await expect(project(0)).rejects.toThrow(/zero/);
    expect.soft(domain.opaque.divisor).toBe(ambient);
    await expect.soft(project()).rejects.toThrow(/missing.*divisor/);
    expect.soft(domain.opaque.divisor).toBe(ambient);
  });

  it("keeps a type-only library with no trace workload distinct from missing observations", async () => {
    const { run } = await generated("types", "type Status = Ready | Waiting");
    expect(await run([])).toMatchObject({ ok: true });
  });

  it("roundtrips a bounded ledger with sender, effects, sums, sets, lists and user-controlled map keys together", async () => {
    const { model, domain, run } = await generated("ledger", `
import num.* from "./num"
type Role = Customer | Admin
type Action = Deposit({ note: str }) | Reset
type Notice = Notify({ target: str }) | Audit
type Ledger = { balance: int, wei: U256, tags: Set[str], history: List[int], meta: str -> str, last: Action }
type StepOut = { state: Ledger, out: List[Notice] }
pure val initial: Ledger = { balance: 0, wei: 0, tags: Set("init"), history: List(0), meta: Map(), last: Reset }
pure def validPositive(n: int): bool = n > 0
type Geo = { lat: int, lng: int }
pure def validGeo(g: Geo): bool = -90 <= g.lat and g.lat <= 90 and -180 <= g.lng and g.lng <= 180
pure def keptHistory(s: Ledger): List[int] = s.history.select(x => x > 0)
pure def describeAction(a: Action): str = match a { | Deposit(d) => d.note | Reset => "reset" }
pure def canCredit(s: Ledger, amount: int, by: Role): bool = validPositive(amount) and by == Admin
pure def credit(s: Ledger, amount: int, weiDelta: U256, tag: str, key: str, value: str, by: Role): StepOut = {
  val total = s.balance + amount
  { state: { ...s, balance: total, wei: s.wei + weiDelta, tags: s.tags.union(Set(tag)),
      history: s.history.append(total), meta: s.meta.put(key, value), last: Deposit({ note: tag }) },
    out: List(Notify({ target: key })) }
}`);
    expect(model.declarations.machine).toEqual({
      state: "Ledger", sender: "Role", storageCodec: true,
      output: { type: "StepOut", item: { kind: "value", name: "Notice" } },
    });
    const max = (1n << 256n) - 1n;
    for (const key of ["__proto__", "constructor", "$vsObj", "$vsBigInt", "$vsSet", "$vsMap"]) {
      const row = { [key]: [{ n: max }] };
      const dictionary = Object.assign(Object.create(null), row);
      expect(traceDigest(row)).not.toBe(traceDigest(dictionary));
      const encoded = encodeCachedValue([row, dictionary]);
      for (const payload of [encoded, JSON.parse(JSON.stringify(encoded))]) {
        const [plain, restored] = decodeCachedValue(payload) as object[];
        expect(Object.getPrototypeOf(plain!)).toBe(Object.prototype);
        expect(Object.getPrototypeOf(restored!)).toBeNull();
        expect(Object.entries(plain!)).toStrictEqual(Object.entries(row));
        expect(Object.entries(restored!)).toStrictEqual(Object.entries(row));
      }
    }
    for (const malformed of [null, [], [null], [[]], [{}, {}]]) {
      expect(() => decodeCachedValue({ $vsObj: malformed })).toThrow("Invalid cached trace object");
    }
    const raw = { type: "credit", amount: 5, weiDelta: String(max), tag: "paid", key: "__proto__", value: "safe" };
    const event = domain.parseEvent({ ...raw, spare: true });
    expect(event).toEqual({ ...raw, weiDelta: max });
    expect(domain.enabled(domain.initial, { ...event, amount: 0 }, "Admin")).toBe(false);
    expect(domain.validGeo({ lat: 45, lng: -122 })).toBe(true);
    expect(domain.validGeo({ lat: 95, lng: 0 })).toBe(false);
    const history = [-1, 3, 0, 3, 1];
    expect(domain.keptHistory({ ...domain.initial, history })).toEqual([3, 3, 1]);
    expect(history).toEqual([-1, 3, 0, 3, 1]);
    expect(domain.enabled(domain.initial, event, "Customer")).toBe(false);
    expect(domain.enabled(domain.initial, event, "Admin")).toBe(true);
    for (const amount of [true, 2 ** 53, -(2 ** 53)]) expect(domain.parseEvent({ ...raw, amount })).toBeUndefined();
    const wire = { balance: 5, wei: String(max), tags: ["init", "paid"], history: [0, 5],
      meta: { ["__proto__"]: "safe" }, last: { tag: "Deposit", note: "paid" } };
    const updated = domain.step(domain.initial, event, "Admin");
    const out = [{ tag: "Notify", target: "__proto__" }];
    expect(domain.describeAction(domain.initial.last)).toBe("reset");
    expect(domain.describeAction(updated.state.last)).toBe("paid");
    expect(updated.out).toEqual(out);
    expect(JSON.parse(domain.encodeState(updated.state))).toEqual(wire);
    expect(domain.parseState(wire)).toEqual(updated.state);
    const hidden = Object.defineProperty({ ...wire, rogue: true }, "balance", { enumerable: false });
    expect(domain.parseState(hidden)).toBeUndefined();
    const hole = Object.setPrototypeOf(Array<number>(1), [17]);
    expect(domain.parseState({ ...wire, history: hole })).toBeUndefined();
    const matches = (state: unknown) => matchesReplayValue(model.ir.types, model.stateType, state);
    const legal = { ...wire, wei: max };
    expect(matches(legal)).toBe(true);
    for (const malformed of [
      { ...legal, history: hole }, { ...legal, history: Array(1) },
      { ...legal, meta: new Map() }, { ...legal, meta: Object.create({ inherited: "value" }) },
      Object.defineProperty({ ...legal, extra: true }, "balance", { enumerable: false }),
    ]) expect(matches(malformed)).toBe(false);
    let reads = 0;
    const accessor = { get amount() { reads++; return 5; } };
    const getter = Object.getOwnPropertyDescriptor(accessor, "amount")!;
    expect(domain.parseEvent(Object.defineProperty({ ...raw, extra: true }, "amount", getter))).toEqual(event);
    expect(domain.parseState(Object.defineProperty({ ...wire }, "balance", getter))).toBeUndefined();
    expect(domain.parseState({ ...wire, meta: Object.defineProperty({}, "name", getter) })).toBeUndefined();
    expect(domain.parseState({ ...wire, meta: Object.create({ constructor: "inherited" }) })).toBeUndefined();
    expect(domain.parseState({ ...wire, meta: new Map() })).toBeUndefined();
    expect(reads).toBe(1);
    for (const bad of [{ balance: true }, { tags: ["init", "init"] }, { rogue: true }]) {
      expect(domain.parseState({ ...wire, ...bad })).toBeUndefined();
    }
    const credit = { event: { ...event, by: "Admin" }, state: { ...wire, wei: max, meta: Object.assign(Object.create(null), wire.meta) }, out };
    expect(model.canon(model.stateType, updated.state)).toStrictEqual(credit.state);
    const first = { state: domain.initial };
    const traces = [[first, credit]];
    const accepted = await run(traces);
    expect(accepted.ok, accepted.detail).toBe(true);
    const cached = decodeCachedValue(JSON.parse(JSON.stringify(encodeCachedValue(traces)))) as Step[][];
    expect(traceDigest(cached)).toBe(traceDigest(traces));
    const restored = await run(cached);
    expect(restored.ok, restored.detail).toBe(true);
    expect((await run([[first, { ...credit, out: [] }]])).ok).toBe(false);
    expect((await run([[first, { ...credit, event: { ...event, by: "Customer" } }]])).ok).toBe(false);
  });

  it("checks fee, guard, before/via/after/output and structured laws on the generated machine and Effect adapters", async () => {
    const { model, domain, run, genDir, spec, specs } = await generated("pricer", `
const fee: (int) => int
type Role = Customer | Admin
type Ledger = { total: int }
type Audit = Charged({ amount: int, total: int })
type StepOut = { state: Ledger, out: List[Audit] }
pure val initial: Ledger = { total: 0 }
pure val amountValues = Set(0, 10, 20)
pure val feeValues = Set(0, 1, 2)
pure def alwaysNonNeg(s: Ledger): bool = s.total >= 0
pure def canCharge(s: Ledger, amount: int, by: Role): bool = by == Admin and amount > 0 and amount <= 100 and fee(amount) >= 0
pure def charge(s: Ledger, amount: int, by: Role): StepOut =
  val nextTotal = s.total + amount + fee(amount)
  { state: { total: nextTotal }, out: List(Charged({ amount: amount, total: nextTotal })) }
pure def stepChargeAudit(before: Ledger, via: str, after: Ledger, out: List[Audit]): bool =
  if (via == "charge") after.total > before.total and out.length() == 1 else after.total == before.total
pure def sometimesCharged(s: Ledger): bool = s.total > 0
\`\`\`

### Structured notes

\`\`\`quint
type Note = { label: str, wei: int }
pure val noteValues = Set({ label: "a", wei: 1 })
pure def lawNote(note: Note): bool = note.wei > 0`);
    const first: Step = { state: { total: 0 }, tables: { fee: { rows: [[[10], 2]], otherwise: -1 } } };
    const event = { type: "charge", amount: 10 };
    const paid = { state: { total: 12 }, out: [{ tag: "Charged", amount: 10, total: 12 }] };
    const charge = { event: { ...event, by: "Admin" }, ...paid };
    const audit: Step = { evaluated: { name: "stepChargeAudit", picks: { via: "charge" }, result: true } };
    const law: Step = { law: { name: "lawNote", args: { note: { label: "x", wei: 3 } } }, lawsHold: true };
    const valid = await run([[first, charge, audit, law]]);
    expect(valid.ok, valid.detail).toBe(true);
    expect(domain.parseEvent(JSON.parse(JSON.stringify(event)))).toStrictEqual(event);
    expect(domain.parseEvent({ ...event, amount: "10" })).toBeUndefined();
    const memory = makeTestMemory(makeTempDir("vs-replay-pricer-"));
    const ambient = () => 41;
    domain.opaque.fee = ambient;
    const observed = await simulation(memory, spec, specs, model, domain, 1, true);
    expect.soft(domain.opaque.fee).toBe(ambient);
    expect(observed.said.filter((r) => !r.ok)).toEqual([]);
    expect(observed.said).toEqual(expect.arrayContaining(["always", "sometimes", "replay"].map((stage) => expect.objectContaining({ stage, ok: true }))));
    const sampled = observed.quintTraces!;
    expect(sampled.some((t) => t[0].tables?.fee && t.some((step) => step.event?.type === "charge" && step.out?.length === 1))).toBe(true);
    expect(sampled.flat().find((step) => step.law?.name === "lawNote")?.law?.args).toEqual({ note: { label: "a", wei: 1 } });
    const persisted = JSON.stringify(encodeCachedValue(sampled));
    const retained = await run(decodeCachedValue(JSON.parse(persisted)) as Step[][]);
    expect(retained.ok, retained.detail).toBe(true);
    expect(domain.sometimesCharged(first.state)).toBe(false);
    expect(domain.sometimesCharged(paid.state)).toBe(true);
    expect(domain.stepChargeAudit(first.state, "charge", paid.state, paid.out)).toBe(true);
    expect(domain.stepChargeAudit(paid.state, "charge", first.state, paid.out)).toBe(false);
    expect(domain.stepChargeAudit(first.state, "wrong", paid.state, paid.out)).toBe(false);
    expect(domain.stepChargeAudit(first.state, "charge", paid.state, [])).toBe(false);
    const altered = (fields: Record<string, unknown>) => ({ ...charge, event: { ...charge.event, ...fields } });
    const invalid: [Step[], RegExp][] = [
      [[altered({ by: "Customer" })], /allowed/],
      [[altered({ amount: 20 })], /allowed/],
      [[{ ...charge, state: { total: 13 } }], /reached/],
      [[{ event: charge.event, out: paid.out }], /step 2.*state/],
      [[altered({ spare: 1 })], /step 2.*argument/],
      [[altered({ type: "unknown" })], /step 2.*unknown/],
      [[{ ...charge, event }], /step 2.*missing.*by/],
      [[altered({ amount: "10" })], /step 2.*invalid.*amount/],
      [[charge, { ...audit, out: [] }], /step 3.*output/],
      [[{ ...charge, out: [{ ...paid.out[0], amount: 11 }] }], /outputs/],
      [[charge, { evaluated: { ...audit.evaluated!, picks: { via: "wrong" } } }], /stepChargeAudit/],
      [[charge, { ...law, lawsHold: false }], /lawNote/],
    ];
    for (const [steps, detail] of invalid) expect(await run([[first, ...steps]])).toMatchObject({ ok: false, detail: expect.stringMatching(detail) });
    fs.symlinkSync(path.resolve(import.meta.dirname, "../../../node_modules"), path.join(genDir, "node_modules"), "junction");
    fs.writeFileSync(path.join(genDir, "tsconfig.json"), JSON.stringify({
      compilerOptions: { target: "es2023", module: "nodenext", strict: true, noEmit: true, rewriteRelativeImportExtensions: true, skipLibCheck: true },
      include: ["*.ts", "*.vibe"],
    }));
    fs.writeFileSync(path.join(genDir, "pricer.effect-ts.ts"), effectAdapterTs("pricer", model.source, model.declarations, "pricer-test"));
    fs.writeFileSync(path.join(genDir, "pricer.effect.vibe"), effectAdapterVibe("pricer", model.source, model.declarations, "pricer-test"));
    const result = spawnSync(process.execPath, ["--import", "vibelang/register", "--input-type=module", "-e", `
import assert from "node:assert/strict";
import { Effect } from "effect";
import { initial, opaque } from "./pricer.ts";
import { authenticated } from "./_machine.ts";
const admin = authenticated("Admin");
opaque.fee = (n) => n === 10 ? 2 : -1;
for (const entry of ["./pricer.effect-ts.ts", "./pricer.effect.vibe"]) {
  const { apply } = await import(entry);
  assert.deepEqual(await Effect.runPromise(apply(initial, ${JSON.stringify(event)}, admin)), ${JSON.stringify(paid)});
  await assert.rejects(Effect.runPromise(apply(initial, ${JSON.stringify(event)}, authenticated("Customer"))), { _tag: "Rejected" });
  for (const amount of [0, 20, 101]) {
    await assert.rejects(Effect.runPromise(apply(initial, { type: "charge", amount }, admin)), { _tag: "Rejected" });
  }
  assert.deepEqual(initial, { total: 0 });
}
`], { cwd: genDir, encoding: "utf8" });
    expect(result.status, result.stderr).toBe(0);
  });

  it("refuses implicit disclosure and redacts secret state, event arguments and output on replay mismatches", async () => {
    const rules = `
type SecretCard = str
type SecretPin = int
type Vault = { card: SecretCard, pin: SecretPin }
type Audit = Logged({ pin: SecretPin })
type StepOut = { state: Vault, out: List[Audit] }
pure val initial: Vault = { card: "", pin: 0 }
pure def save(s: Vault, card: SecretCard, pin: SecretPin): StepOut =
  { state: { card: card, pin: pin }, out: List(Logged({ pin: pin })) }
pure def declassifyToGateway(c: SecretCard): str = c`;
    await expect(generated("leak", rules.replace("declassifyToGateway", "publishCard"))).rejects.toThrow(/publishCard.*depends on a secret/);
    const { domain, run, genDir } = await generated("vault", rules);
    const secret = { card: "card-canary-587", pin: 987656789 };
    const event = { type: "save", ...secret };
    const out = [{ tag: "Logged", pin: secret.pin }];
    const save = { event, state: secret, out };
    const first = { state: { card: "", pin: 0 } };
    const egress = path.join(genDir, "gateway.egress.ts");
    fs.writeFileSync(egress, `
import { declassifyToGateway, type SecretCard } from "./vault.ts";
export function deliver(card: SecretCard, gateway: (value: string) => void) { gateway(declassifyToGateway(card)); }
`);
    const sink: string[] = [];
    const { deliver } = await import(pathToFileURL(egress).href);
    deliver(domain.step(first.state, event).state.card, (value: string) => sink.push(value));
    expect(sink).toEqual([secret.card]);
    expect((await run([[first, save]])).ok).toBe(true);
    expect(await run([])).toMatchObject({ ok: false, cacheable: false });
    expect(await run([[{}], [first, save]])).toMatchObject({ ok: false, detail: expect.stringMatching(/step 1.*state/) });
    const malformed = { ...event, pin: secret.card };
    const rejected = await run([[first, { ...save, event: malformed }]], vibelangTarget);
    expect(rejected).toMatchObject({ ok: false, where: "spec/vault.md", detail: expect.stringMatching(/step 2.*invalid argument pin/) });
    expect(JSON.stringify(rejected)).not.toMatch(/card-canary-587|987656789/);
    for (const wrong of [{ ...save, state: first.state }, { ...save, out: [] }]) {
      const failure = await run([[first, wrong]]);
      expect(failure.ok).toBe(false);
      expect.soft(JSON.stringify(failure)).not.toMatch(/card-canary-587|987656789/);
      expect.soft(failure.detail).toMatch(/step 2.*save.*redacted/);
    }
  });

  it("redacts generated helper errors for local, imported and opaque secret operands", async () => {
    const { domain, run } = await generated("locked", `
import num.* from "./num"
import keys as K from "./keys"
import arithmetic.* from "./arithmetic"
type SecretWide = U256
const keyAt: (int) => K::SecretCode
pure def split(n: K::SecretCode): K::SecretCode = n / 0
pure def expand(n: K::SecretCode): K::SecretCode = n + 1
pure def atIndex(n: K::SecretCode): K::SecretCode = List(0).nth(n + 0)
pure def atKey(n: K::SecretCode): K::SecretCode = Map(0 -> 0).get(n + 0)
pure def external(n: K::SecretCode): K::SecretCode = ratio(n + 1, 0)
pure def wideDiv(n: SecretWide): SecretWide = n / 0
pure def wideMod(n: SecretWide): SecretWide = n % 0
pure def opaqueKey(n: int): K::SecretCode = Map(0 -> 0).get(keyAt(n) + 0)`, {
      keys: "type SecretCode = int",
      arithmetic: "pure def ratio(x: int, y: int): int = x / y",
    });
    const code = 7151228;
    const wide = 1n << 200n;
    const tables = { keyAt: { rows: [[[1], code]], otherwise: 0 } } satisfies NonNullable<Step["tables"]>;
    const cases = [
      ["split", code, /divided by zero/], ["expand", Number.MAX_SAFE_INTEGER, /beyond/],
      ["atIndex", code, /list/], ["atKey", code, /map/], ["external", code, /divided by zero/],
      ["wideDiv", wide, /divided by zero/], ["wideMod", wide, /divided by zero/], ["opaqueKey", 1, /map/],
    ] as const;
    for (const [name, n, reason] of cases) {
      const result = typeof n === "bigint" ? 0n : 0;
      if (name !== "opaqueKey") expect.soft(() => domain[name](n), name).toThrow(reason);
      const failure = await run([[{ tables, evaluated: { name, picks: { n }, result } }]], vibelangTarget);
      expect.soft(failure, name).toMatchObject({ ok: false, detail: expect.stringMatching(reason) });
      for (const value of [code, code + 1, wide, 2 ** 53]) expect.soft(JSON.stringify(failure), name).not.toContain(String(value));
    }
    expect(domain.opaque).toEqual({});
  });

  it("leaves public helper errors informative", async () => {
    const { domain, run } = await generated("open", "pure def ratio(n: int): int = n / 0\npure def echo(n: int): int = n");
    expect(() => domain.ratio(7321)).toThrow("an integer cannot be divided by zero");
    expect(await run([[{ evaluated: { name: "ratio", picks: { n: 7321 }, result: 0 } }]]))
      .toMatchObject({ ok: false, detail: "an integer cannot be divided by zero" });
    expect(await run([[{ evaluated: { name: "echo", picks: { n: 7321 }, result: 2876 } }]]))
      .toMatchObject({ ok: false, detail: expect.stringMatching(/echo.*7321.*2876/) });
  });

  it("rejects malformed secret trace labels without printing their contents", async () => {
    const { model, run } = await generated("privatevault", 'import keys as K from "./keys"\npure def echo(n: K::Token): K::Token = n\npure def lawSame(n: K::Token): bool = n == n', {
      keys: "type SecretKey = str\ntype Token = SecretKey",
    });
    const name = "secret-label-586";
    const echo = { evaluated: { name: "echo", picks: { n: name }, result: name } };
    expect((await run([[echo]])).ok).toBe(true);
    const law = { name: "lawSame", args: { n: name } };
    expect((await run([[{ law, lawsHold: true }]])).ok).toBe(true);
    expect(await run([[{ law, lawsHold: false }]])).toMatchObject({ ok: false, detail: expect.stringMatching(/lawSame.*Quint says false/) });
    for (const lawsHold of [name, 0, null]) {
      const step = { law, lawsHold };
      const failure = await run([[JSON.parse(JSON.stringify(step))]]);
      expect.soft(failure).toMatchObject({ ok: false, detail: expect.stringMatching(/step 1.*lawSame.*invalid law verdict/) });
      expect.soft(JSON.stringify(failure)).not.toContain(name);
      const states = [{ "mbt::actionTaken": law.name, "mbt::nondetPicks": { n: { value: name } }, lawsHold }];
      expect.soft(() => readTrace(JSON.stringify({ states }), model, false, false)).toThrow(/invalid law verdict/);
    }
    const wrong = await run([[{ evaluated: { ...echo.evaluated, result: "" } }]]);
    expect(wrong).toMatchObject({ ok: false, detail: expect.stringMatching(/echo.*redacted/) });
    expect(JSON.stringify(wrong)).not.toContain(name);
    for (const step of [{ event: { type: name } }, { law: { name, args: {} } }, { evaluated: { name, picks: {}, result: name } }]) {
      const failure = await run([[echo, step]]);
      expect.soft(failure).toMatchObject({ ok: false, detail: expect.stringMatching(/step 2.*unknown/) });
      expect.soft(JSON.stringify(failure)).not.toContain(name);
    }
  });

  it("reports a secret-bearing counterexample with its rule citation and replay seed intact", async () => {
    const { spec, specs, model, domain } = await generated("sealed", `
const gate: (int) => int
type SecretKey = str
type Box = { key: SecretKey, count: int }
pure val initial: Box = { key: "key-canary-742", count: 1 }
pure def alwaysZero(s: Box): bool = s.count == 0 and gate(0) >= 0
pure def clear(s: Box): Box = { ...s, count: 0 }`);
    const memory = makeTestMemory(makeTempDir("vs-replay-sealed-"));
    const { said } = await simulation(memory, spec, specs, model, domain, 1);
    expect(said).toMatchObject([{
      ok: false, stage: "always", where: spec.file, rules: [{ file: spec.file, key: spec.rules[0].key }],
      summary: expect.stringContaining(`${spec.file}:${spec.rules[0].line}`), detail: expect.stringMatching(/initial.*redacted[\s\S]*seed /),
    }]);
    expect(JSON.stringify(said)).not.toContain("key-canary-742");
    expect(domain.opaque).toEqual({});
  });
});
