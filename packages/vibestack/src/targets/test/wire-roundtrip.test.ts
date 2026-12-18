import fs from "node:fs";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import * as quintHelpers from "@informalsystems/quint/dist/src/cliHelpers.js";
import { toItf } from "@informalsystems/quint/dist/src/itf.js";
import { newRng } from "@informalsystems/quint/dist/src/rng.js";
import { Evaluator } from "@informalsystems/quint/dist/src/runtime/impl/evaluator.js";
import { newTraceRecorder } from "@informalsystems/quint/dist/src/runtime/trace.js";
import type { Model } from "../../gen.ts";
import { readWireJson } from "../../machine.ts";
import type { Json } from "../../gen/types.ts";
import { readSpecs } from "../../parse.ts";
import * as helpers from "./_helpers.ts";
import { buildMachine, compileReference, referenceValue } from "./_reference.ts";
import { mulberry32, roundtrip, type StateCodec } from "./_wire.ts";

const temps = helpers.createTempTracker();
const makeTempDir = temps.makeTempDir;
const canonicalJson = helpers.canonicalWireJson;
const { compileSpecsWithQuint, loadGeneratedTsModule } = helpers;

afterAll(() => temps.cleanup());

function wireStringify(value: unknown): string {
  return JSON.stringify(value, (_k, v) => (typeof v === "bigint" ? v.toString() : v));
}

const WIRE_SPEC_MD = `# Cross-Target Wire Protocol

## Types

### Wire types across all primitives, collections, maps, records, and sums

\`\`\`quint
import num.* from "./num"

type Priority = Low | Medium | High

type Attachment =
  | Empty
  | Token({ wei: U256, label: str })
  | Bundle({ ids: List[int], tags: Set[str] })

type Meta = {
  owner: str,
  rev: SafeInt,
}

type State = {
  safeCount: SafeInt,
  i64Val: I64,
  u64Val: U64,
  i128Val: I128,
  u128Val: U128,
  i256Val: I256,
  u256Val: U256,
  tags: Set[str],
  nums: Set[int],
  history: List[int],
  attachments: List[Attachment],
  scores: str -> int,
  balances: str -> U256,
  priority: Priority,
  meta: Meta,
}
\`\`\`

## State Machine

### Initial state and update transition

\`\`\`quint
pure val initial: State = {
  safeCount: 9007199254740991,
  i64Val: MIN_I64,
  u64Val: MAX_U64,
  i128Val: MIN_I128,
  u128Val: MAX_U128,
  i256Val: MIN_I256,
  u256Val: MAX_U256,
  tags: Set("alpha", "beta"),
  nums: Set(-10, 0, 42),
  history: List(-5, 0, 7),
  attachments: List(
    Empty,
    Token({ wei: 1000000000000000000, label: "eth" }),
    Bundle({ ids: List(1, 2, 3), tags: Set("x", "y") }),
  ),
  scores: Map()
    .put("", 1)
    .put("__proto__", 2)
    .put("constructor", 3)
    .put("toString", 4)
    .put("$prefixed", 5)
    .put("0", 6)
    .put("-1", 7),
  balances: Map()
    .put("__proto__", MAX_U256)
    .put("constructor", 1000000000000000000)
    .put("$prefixed", 0),
  priority: Medium,
  meta: { owner: "alice", rev: 1 },
}

pure val attachmentValues: Set[Attachment] = Set(
  Empty,
  Token({ wei: 1, label: "a" }),
  Bundle({ ids: List(1), tags: Set("t") }),
)

pure def alwaysValid(s: State): bool =
  isSafeInt(s.safeCount) and isU256(s.u256Val) and isSafeInt(s.meta.rev)

pure def canUpdate(
  s: State,
  delta: SafeInt,
  amount: U256,
  key: str,
  tag: str,
  priority: Priority,
  attachment: Attachment,
): bool =
  isSafeInt(s.safeCount - delta) and isU256(amount) and key != "forbidden" and tag != ""

pure def update(
  s: State,
  delta: SafeInt,
  amount: U256,
  key: str,
  tag: str,
  priority: Priority,
  attachment: Attachment,
): State = {
  ...s,
  safeCount: s.safeCount - delta,
  u256Val: amount,
  tags: s.tags.union(Set(tag)),
  history: s.history.append(delta),
  attachments: s.attachments.append(attachment),
  scores: s.scores.put(key, delta),
  balances: s.balances.put(key, amount),
  priority: priority,
  meta: { ...s.meta, rev: s.meta.rev + 1 },
}
\`\`\`
`;

interface CompiledWire {
  readonly models: Map<string, Model>;
  readonly itfInitialWireJson: string;
  readonly raw: unknown;
}

interface TsWireModule extends StateCodec {
  inv: (state: unknown) => boolean;
  enabled: (state: unknown, event: unknown) => boolean;
  parseEvent: (x: unknown) => unknown;
  toWireJson: (v: unknown) => string;
  step: (s: unknown, e: unknown) => unknown;
}

function wireState(mainTyped: Parameters<typeof quintHelpers.toExpr>[0], expression: string) {
  const rng = newRng(1n);
  const evaluator = new Evaluator(mainTyped.resolver.table, newTraceRecorder(0, rng, 1), rng);
  const asked = quintHelpers.toExpr(mainTyped, expression).unwrap();
  const evaluated = evaluator.evaluate(asked);
  if (evaluated.isLeft()) {
    throw new Error(`Quint evaluation failed: ${String(evaluated.value.message ?? evaluated.value.code)}`);
  }
  const itfRes = toItf(["initial"], [evaluated.value]);
  if (itfRes.isLeft()) throw new Error(`Quint toItf failed: ${String(itfRes.value)}`);
  return itfRes.value.states[0] as Record<string, unknown>;
}

async function compileWireSpec(observe = false): Promise<CompiledWire> {
  const root = makeTempDir("vs-wire-qnt-");
  const observations = [
    "", "### Compare one accepted update", "",
    "```quint",
    'pure val observations: State = update(initial, 100, 1234567890123456789012345678901234567890, "__proto__", "gamma", High, Token({ wei: 42000000000000000000, label: "tip" }))',
    "```", "",
  ].join("\n");
  const specs = readSpecs(root, { "spec/wire.md": WIRE_SPEC_MD + (observe ? observations : "") });
  const { models, mainTyped } = await compileSpecsWithQuint(specs, root, { mainModule: "wire", passMain: true });

  const state = wireState(mainTyped, observe ? "{ initial: initial, observations: observations }" : "{ initial: initial }");
  const itfState = state.initial;
  const wireModel = models.get("wire")!;
  const stateVal = wireModel.ir.vals.find((v) => v.name === "initial")!;
  const stateType: Json = stateVal.typeAnnotation ?? wireModel.ir.typeOf(stateVal.id);
  const decoded = wireModel.decode(stateType, itfState);
  const canon = wireModel.holdsSet(stateType) ? wireModel.canon(stateType, decoded) : decoded;
  return { models, itfInitialWireJson: wireStringify(canon), raw: state.observations };
}

async function loadTsWireModule(models: Map<string, Model>): Promise<TsWireModule> {
  return await loadGeneratedTsModule(makeTempDir("vs-wire-ts-"), models, "wire") as unknown as TsWireModule;
}

describe("Cross-language JSON wire roundtrip and negative rejection matrix", () => {
  it("compares the actual parsed update with typed Quint and verified Dafny JS across the wire", async () => {
    const { models, itfInitialWireJson, raw } = await compileWireSpec(true);
    const machine = await buildMachine(makeTempDir("wire-build-"), models, "wire") as unknown as TsWireModule;
    const { jsonFromTs, eventJsonFromTs, tsNextJson } = checkWireValues(machine, itfInitialWireJson);
    expect(canonicalJson(JSON.parse(jsonFromTs))).toEqual(canonicalJson(JSON.parse(itfInitialWireJson)));
    const wire = JSON.parse(jsonFromTs) as Record<string, unknown>;
    for (const bits of [64n, 128n, 256n]) {
      const half = 1n << (bits - 1n);
      for (const [field, min, max] of [[`i${bits}Val`, -half, half - 1n], [`u${bits}Val`, 0n, 2n * half - 1n]] as const) {
        const parse = (n: bigint) => machine.parseState({ ...wire, [field]: String(n) });
        for (const n of [min, max]) expect(parse(n)).toMatchObject({ [field]: n });
        for (const n of [min - 1n, max + 1n]) expect(parse(n)).toBeUndefined();
      }
    }
    const initial = machine.parseState(JSON.parse(itfInitialWireJson));
    const event = machine.parseEvent({
      type: "update", delta: 100, amount: "1234567890123456789012345678901234567890",
      key: "__proto__", tag: "gamma", priority: "High", attachment: { tag: "Token", wei: "42000000000000000000", label: "tip" },
    });
    expect(initial).toBeDefined();
    expect(event).toBeDefined();
    expect(machine.parseEvent(JSON.parse(eventJsonFromTs))).toEqual(event);
    const request = JSON.parse(eventJsonFromTs) as Record<string, unknown>;
    for (const attachment of [null, {}, { tag: "Unknown" }, { tag: "Token", wei: "1" },
      { tag: "Token", wei: 1, label: "x" }, { tag: "Bundle", ids: [false], tags: [] }])
      expect(machine.parseEvent({ ...request, attachment })).toBeUndefined();
    const actual = machine.step(initial, event);
    const expected = referenceValue("quint", raw);
    expect(machine.parseState(JSON.parse(tsNextJson))).toEqual(actual);
    expect(referenceValue("machine", actual)).toEqual(expected);
    expect(machine.parseState(JSON.parse(machine.encodeState(actual)))).toEqual(actual);
    const checked = await compileReference(makeTempDir("wire-reference-"), models, "wire");
    expect(checked.verified).toBeGreaterThan(0);
    expect(checked.value).toEqual(expected);
  }, 120_000);

  function checkWireValues(tsMod: TsWireModule, itfInitialWireJson: string) {
    const tsState1 = tsMod.parseState(JSON.parse(itfInitialWireJson)) as Record<string, unknown> | undefined;
    expect(tsState1).toBeDefined();
    expect(Object.getPrototypeOf(tsState1!.scores)).toBeNull();
    expect(Object.getPrototypeOf(tsState1!.balances)).toBeNull();
    expect(tsState1!.u256Val).toBe((1n << 256n) - 1n);
    expect(tsState1!.i64Val).toBe(-(1n << 63n));
    expect((tsState1!.scores as Record<string, number>)["__proto__"]).toBe(2);
    expect((tsState1!.scores as Record<string, number>)["$prefixed"]).toBe(5);

    const jsonFromTs = tsMod.encodeState(tsState1);
    expect(jsonFromTs).not.toContain("$__proto__");
    expect(jsonFromTs).toContain('"$prefixed":5');

    const rawEventWithExtra = {
      type: "update",
      delta: 100,
      amount: "1234567890123456789012345678901234567890",
      key: "__proto__",
      tag: "gamma",
      priority: "High",
      attachment: { tag: "Token", wei: "42000000000000000000", label: "tip" },
      unknownExtraField: { shouldBeIgnored: true },
    };
    const tsEvent1 = tsMod.parseEvent(rawEventWithExtra) as Record<string, unknown> | undefined;
    expect(tsEvent1).toBeDefined();
    expect("unknownExtraField" in tsEvent1!).toBe(false);
    const eventJsonFromTs = tsMod.toWireJson(tsEvent1);
    const tsNextState = tsMod.step(tsState1, tsEvent1);
    const tsNextJson = tsMod.encodeState(tsNextState);

    const baseStateObj = JSON.parse(jsonFromTs) as Record<string, unknown>;
    const baseEventObj = JSON.parse(eventJsonFromTs) as Record<string, unknown>;
    const maxU256Plus1 = (1n << 256n).toString();
    const minI64Minus1 = (-(1n << 63n) - 1n).toString();
    const maxI64Plus1 = (1n << 63n).toString();

    const negativeStateCases: Record<string, Record<string, unknown>> = {
      safeIntAboveMax: { ...baseStateObj, safeCount: 9007199254740992 },
      safeIntBelowMin: { ...baseStateObj, safeCount: -9007199254740992 },
      boolTrueForInt: { ...baseStateObj, safeCount: true },
      boolFalseForInt: { ...baseStateObj, safeCount: false },
      floatForInt: { ...baseStateObj, safeCount: 1.5 },
      numberForU256: { ...baseStateObj, u256Val: 123 },
      boolForU256: { ...baseStateObj, u256Val: true },
      negativeForU256: { ...baseStateObj, u256Val: "-1" },
      leadingZeroForU256: { ...baseStateObj, u256Val: "01" },
      negZeroForU256: { ...baseStateObj, u256Val: "-0" },
      plusSignForU256: { ...baseStateObj, u256Val: "+1" },
      hexForU256: { ...baseStateObj, u256Val: "0x10" },
      overflowU256: { ...baseStateObj, u256Val: maxU256Plus1 },
      numberForI64: { ...baseStateObj, i64Val: 42 },
      underflowI64: { ...baseStateObj, i64Val: minI64Minus1 },
      overflowI64: { ...baseStateObj, i64Val: maxI64Plus1 },
      unknownTopFieldInState: { ...baseStateObj, rogueField: 1 },
      unknownNestedRecordField: { ...baseStateObj, meta: { owner: "alice", rev: 1, extra: "bad" } },
      unknownTaggedUnionField: {
        ...baseStateObj,
        attachments: [{ tag: "Token", wei: "1", label: "a", extra: 9 }],
      },
      duplicateStringSetElement: { ...baseStateObj, tags: ["dup", "dup"] },
      duplicateIntSetElement: { ...baseStateObj, nums: [7, 7] },
    };

    const negativeEventCases: Record<string, Record<string, unknown>> = {
      safeIntAboveMaxEvent: { ...baseEventObj, delta: 9007199254740992 },
      boolTrueForIntEvent: { ...baseEventObj, delta: true },
      numberForU256Event: { ...baseEventObj, amount: 123 },
      overflowU256Event: { ...baseEventObj, amount: maxU256Plus1 },
    };

    for (const [name, bad] of Object.entries(negativeStateCases)) {
      expect(tsMod.parseState(bad), `TS should reject state case: ${name}`).toBeUndefined();
    }
    for (const [name, bad] of Object.entries(negativeEventCases)) {
      expect(tsMod.parseEvent(bad), `TS should reject event case: ${name}`).toBeUndefined();
    }
    return { jsonFromTs, eventJsonFromTs, tsNextJson, rawEventWithExtra, negativeStateCases, negativeEventCases };
  }

  it("roundtrips Quint ITF through generated and compiled machines, rejecting malformed state and event JSON", async () => {
    const { models, itfInitialWireJson, raw } = await compileWireSpec(true);
    const tsMod = await loadTsWireModule(models);
    const built = await buildMachine(makeTempDir("wire-reload-"), models, "wire") as unknown as TsWireModule;
    const { jsonFromTs, eventJsonFromTs, tsNextJson, rawEventWithExtra, negativeStateCases, negativeEventCases } = checkWireValues(tsMod, itfInitialWireJson);
    for (const [name, bad] of Object.entries(negativeStateCases)) {
      expect(built.parseState(readWireJson(JSON.stringify(bad))), name).toBeUndefined();
    }
    for (const [name, bad] of Object.entries(negativeEventCases)) {
      expect(built.parseEvent(readWireJson(JSON.stringify(bad))), name).toBeUndefined();
    }
    expect(readWireJson(jsonFromTs.replace("{", '{"safeCount":1,'))).toBeUndefined();
    expect(readWireJson(eventJsonFromTs.replace("{", '{"delta":100,'))).toBeUndefined();
    const initial = built.parseState(readWireJson(jsonFromTs));
    const event = built.parseEvent(readWireJson(JSON.stringify(rawEventWithExtra)));
    expect(initial).toBeDefined();
    expect(event).toMatchObject({ type: "update" });
    expect(event).not.toHaveProperty("unknownExtraField");
    expect(built.parseEvent(readWireJson(eventJsonFromTs))).toEqual(event);
    expect(canonicalJson(readWireJson(built.toWireJson(event)))).toBe(canonicalJson(readWireJson(eventJsonFromTs)));
    const reopened = roundtrip(built.encodeStoredState, built.parseStoredState, initial);
    const next = roundtrip(built.encodeState, built.parseState, built.step(reopened, event));
    expect(canonicalJson(readWireJson(built.encodeState(next)))).toBe(canonicalJson(readWireJson(tsNextJson)));
    expect(referenceValue("machine", next)).toEqual(referenceValue("quint", raw));
    const jsonFinal = built.encodeState(initial);
    const tsStateFinal = tsMod.parseState(readWireJson(jsonFinal)) as Record<string, unknown> | undefined;
    expect(tsStateFinal).toBeDefined();
    expect(Object.getPrototypeOf(tsStateFinal!.scores)).toBeNull();
    expect(Object.getPrototypeOf(tsStateFinal!.balances)).toBeNull();
    expect(tsStateFinal!.u256Val).toBe((1n << 256n) - 1n);
    const cItf = canonicalJson(JSON.parse(itfInitialWireJson));
    for (const wire of [jsonFromTs, jsonFinal, tsMod.encodeState(tsStateFinal)]) {
      expect(canonicalJson(readWireJson(wire))).toBe(cItf);
    }
  }, 120_000);

  async function checkNonRecordStates() {
    const NON_RECORD_SPECS: Record<string, string> = {
      "spec/u64list.md": `# U64 List State

## Rules

### Top-level List[U64] state

\`\`\`quint
import num.* from "./num"

pure val initial: List[U64] = List(0, MAX_U64)
pure def alwaysValid(s: List[U64]): bool = s.length() >= 1
pure def canPush(s: List[U64], v: U64): bool = isU64(v) and s.length() < 10
pure def push(s: List[U64], v: U64): List[U64] = s.append(v)
\`\`\`
`,
      "spec/setstate.md": `# Set State

## Rules

### Top-level Set state

\`\`\`quint
pure val initial: Set[int] = Set(-1, 0, 42)
pure def alwaysNonEmpty(s: Set[int]): bool = s.size() >= 0
pure def canAdd(s: Set[int], x: int): bool = x >= -100 and x <= 100
pure def add(s: Set[int], x: int): Set[int] = s.union(Set(x))
\`\`\`
`,
      "spec/mapstate.md": `# Map State

## Rules

### Top-level Map state

\`\`\`quint
import num.* from "./num"

pure val initial: str -> U256 = Map().put("eth", MAX_U256).put("zero", 0)
pure def alwaysValid(s: str -> U256): bool = true
pure def canCredit(s: str -> U256, k: str, v: U256): bool = k != "" and isU256(v)
pure def credit(s: str -> U256, k: str, v: U256): str -> U256 = s.put(k, v)
\`\`\`
`,
    };

    const root = makeTempDir("vs-wire-nonrec-");
    const specs = readSpecs(root, NON_RECORD_SPECS);
    const { models } = await compileSpecsWithQuint(specs, root, {});
    const built = async (name: string) => await buildMachine(makeTempDir("wire-" + name + "-"), models, name) as unknown as TsWireModule & { initial: unknown };
    const tsList = await built("u64list");
    expect(tsList.initial).toEqual([0n, (1n << 64n) - 1n]);
    const u64Wire = '["0","18446744073709551615"]';
    expect(tsList.encodeState(tsList.initial)).toEqual(u64Wire);
    expect(tsList.parseState(JSON.parse(u64Wire))).toEqual(tsList.initial);
    expect(tsList.parseState([0, 123])).toBeUndefined();
    const next = tsList.step(tsList.initial, tsList.parseEvent({ type: "push", v: "42" }));
    expect(next).toEqual([0n, (1n << 64n) - 1n, 42n]);
    const saved = path.join(root, "account.json");
    fs.writeFileSync(saved, tsList.encodeState(next));
    const reopened = await built("u64list");
    expect(reopened.parseState(JSON.parse(fs.readFileSync(saved, "utf8")))).toEqual(next);
    const tsMap = await built("mapstate");
    const balances = JSON.parse(tsMap.encodeState(tsMap.initial));
    expect(balances).toEqual({ eth: ((1n << 256n) - 1n).toString(), zero: "0" });
    expect(tsMap.parseState(balances)).toEqual(tsMap.initial);
    expect(tsMap.parseState({ eth: (1n << 256n).toString() })).toBeUndefined();
    const tsSet = await built("setstate");
    expect(tsSet.parseState([1, 1])).toBeUndefined();
    expect(tsSet.parseState([9007199254740992])).toBeUndefined();
    const tsSetParsed = tsSet.parseState([-1, 0, 42]);
    expect(tsSetParsed).toBeDefined();
    const tsSetInit = typeof tsSet.encodeState === "function" ? tsSet.encodeState(tsSetParsed) : wireStringify(tsSetParsed);
    const credit = tsMap.parseEvent({ type: "credit", k: "__proto__", v: "9223372036854775808" });
    const add = tsSet.parseEvent({ type: "add", x: 6 });
    expect(credit).toBeDefined();
    expect(add).toBeDefined();
    const after = {
      amounts: next,
      members: tsSet.step(tsSetParsed, add),
      balances: tsMap.step(tsMap.initial, credit),
    };
    const before = { amounts: tsList.initial, members: tsSetParsed, balances: tsMap.initial };
    const setFile = path.join(root, "setstate.json");
    fs.writeFileSync(setFile, JSON.stringify(after.members));
    expect((await built("setstate")).parseState(JSON.parse(fs.readFileSync(setFile, "utf8")))).toEqual(after.members);
    const mapFile = path.join(root, "mapstate.json");
    fs.writeFileSync(mapFile, tsMap.encodeStoredState(after.balances));
    expect((await built("mapstate")).parseStoredState(JSON.parse(fs.readFileSync(mapFile, "utf8")))).toEqual(after.balances);
    expect(Object.hasOwn(after.balances as object, "__proto__")).toBe(true);
    return { tsList, tsSet, tsMap, tsSetInit, definitions: NON_RECORD_SPECS, observed: { before, after } };
  }

  it("preserves top-level list, set and map values across compiled machine reloads", async () => {
    const { tsSetInit, definitions, observed } = await checkNonRecordStates();
    expect(canonicalJson(JSON.parse(tsSetInit))).toBe(canonicalJson([-1, 0, 42]));
    const root = makeTempDir("vs-collection-reference-");
    const specs = readSpecs(root, {
      ...definitions,
      "spec/wire.md": `# Collection observations

## Rules

### Initial values and accepted steps

\`\`\`quint
import num.* from "./num"
import u64list as L from "./u64list"
import setstate as S from "./setstate"
import mapstate as M from "./mapstate"

type Snapshot = { amounts: List[U64], members: Set[int], balances: str -> U256 }
type Pair = { before: Snapshot, after: Snapshot }
pure val observations: Pair = {
  before: { amounts: L::initial, members: S::initial, balances: M::initial },
  after: {
    amounts: L::push(L::initial, 42),
    members: S::add(S::initial, 6),
    balances: M::credit(M::initial, "__proto__", 9223372036854775808),
  },
}
\`\`\`
`,
    });
    const { models, mainTyped } = await compileSpecsWithQuint(specs, root, { mainModule: "wire", passMain: true });
    const raw = wireState(mainTyped, "{ observations: observations }");
    const expected = referenceValue("quint", raw.observations);
    const checked = await compileReference(makeTempDir("wire-collections-"), models, "wire");
    expect(checked.verified).toBeGreaterThan(0);
    expect(checked.value).toEqual(expected);
    expect(referenceValue("machine", observed)).toEqual(expected);
    const reordered = { ...observed.after, amounts: [42n, (1n << 64n) - 1n, 0n] };
    expect(referenceValue("machine", { ...observed, after: reordered })).not.toEqual(expected);
  }, 120_000);

  it("roundtrips non-record list, set and map state and preserves invariants and refused steps on seeded runs", async () => {
    const { tsList, tsSet, tsMap, tsSetInit } = await checkNonRecordStates();
    expect(canonicalJson(JSON.parse(tsSetInit))).toBe(canonicalJson([-1, 0, 42]));
    const rng = mulberry32(Number(process.env.VIBESTACK_DIFF_FUZZ_SEED ?? "42"));
    const cases = Number(process.env.VIBESTACK_DIFF_FUZZ_COUNT ?? "64");
    expect(Number.isSafeInteger(cases) && cases > 0).toBe(true);
    const wide = () => BigInt(Math.trunc(rng() * 2 ** 32));
    const push = () => ({ type: "push", v: String(wide() << 32n | wide()) });
    const add = (at: number) => ({ type: "add", x: [100, 101][at] ?? Math.trunc(rng() * 401) - 200 });
    const credit = (at: number) => ({ type: "credit", k: ["__proto__", ""][at] ?? ["", "__proto__", "$", "x"][Math.trunc(rng() * 4)], v: String(wide() << 224n | wide()) });
    for (const [machine, request] of [[tsList, push], [tsSet, add], [tsMap, credit]] as const) {
      const encode = machine === tsSet ? JSON.stringify : machine.encodeState;
      const eventWire = machine === tsSet ? JSON.stringify : machine.toWireJson;
      const reload = (state: unknown) => {
        const parsed = roundtrip(encode, machine.parseState, state);
        return machine === tsMap ? roundtrip(machine.encodeStoredState, machine.parseStoredState, parsed) : parsed;
      };
      let accepted = 0;
      let refused = 0;
      for (let i = 0; i < cases; i++) {
        let state = reload(machine.initial);
        expect(machine.inv(state)).toBe(true);
        const steps = i === 0 ? 12 : Math.trunc(rng() * 8);
        for (let step = 0; step < steps; step++) {
          const event = machine.parseEvent(request(i === 0 ? step : -1));
          expect(event).toBeDefined();
          expect(machine.parseEvent(readWireJson(eventWire(event)))).toEqual(event);
          const enabled = machine.enabled(state, event);
          const before = encode(state);
          const next = machine.step(state, event);
          expect(encode(state)).toBe(before);
          expect(machine.inv(next)).toBe(true);
          if (enabled) accepted++;
          else {
            refused++;
            expect(next).toEqual(state);
          }
          state = reload(next);
        }
      }
      expect(accepted).toBeGreaterThan(0);
      expect(refused).toBeGreaterThan(0);
    }
  }, 150_000);
});
