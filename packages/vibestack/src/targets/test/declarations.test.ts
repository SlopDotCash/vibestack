import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { compileScratchSpecs } from "../../compare.ts";
import type { Model } from "../../gen.ts";
import { emitDafnyDefinitions } from "../../gen/dafny.ts";
import { declarations, declareType, value, type Declared } from "../../gen/declarations.ts";
import { effectAdapterTs } from "../../gen/effect-ts.ts";
import { effectAdapterVibe } from "../../gen/vibe.ts";
import { eventBody, readWireJson, wireInteger } from "../../machine.ts";
import { LIB_FILE, prove, type Unit } from "../../prove.ts";
import { createTempTracker, makeTestMemory } from "./_helpers.ts";
import { buildMachine } from "./_reference.ts";

type Order = { status: string; units: number; due: number; paid: number };
type Action = { type: "pay"; amount: number } | { type: "submit" };
type Role = "Shopper" | "Staff";
type Machine = {
  step: (state: Order, event: Action, role: Role) => Order;
  enabled: (state: Order, event: Action, role: Role) => boolean;
  inv: (state: Order) => boolean;
  sameOrder: (a: Order, b: Order) => boolean;
  parseEvent: (raw: unknown) => Action | undefined;
  parseSender: (raw: unknown) => Role | undefined;
};

const temps = createTempTracker();
const checkout = { status: "Pending", units: 2, due: 10, paid: 4 };
let order: Model;
let api: Machine;
beforeAll(async () => {
  const root = temps.makeTempDir("declaration-order-");
  fs.cpSync(path.resolve(import.meta.dirname, "../../../../../examples/order/spec"), path.join(root, "spec"), { recursive: true });
  fs.appendFileSync(path.join(root, "spec/index.md"), "\n### Equality includes every field\n\n\x60\x60\x60quint\npure def sameOrder(first: Order, second: Order): bool = first == second\n\x60\x60\x60\n");
  const { models } = await compileScratchSpecs(root);
  order = models.get("index")!;
  api = await buildMachine(temps.makeTempDir("compiled-order-"), models, "index") as Machine;
}, 120_000);
afterAll(() => temps.cleanup());

describe("declaration and integer boundaries", () => {
  it("emits the guard and event from one descriptor and compares records structurally", () => {
    const d = order.declarations;
    expect(d.version).toEqual(1);
    expect(d.funs.find((f) => f.name === "canPay")).toMatchObject({ paramsText: "o: Order, amount: number, by: Role", returnType: "boolean" });
    const event = d.types.find((t) => t.name === "Event")!;
    expect(order.ts).toContain(declareType(event));
    expect(order.ts.match(/export function canPay\(/g)).toHaveLength(1);
    expect(api.sameOrder(checkout, { ...checkout })).toBe(true);
    expect(api.sameOrder(checkout, { ...checkout, paid: 5 })).toBe(false);
    for (const adapter of [effectAdapterTs, effectAdapterVibe]) {
      const face = adapter("index", "spec/index.md", d, "checkout");
      expect(face).toContain("return M.canPay(o, amount, by)");
      expect(face).not.toMatch(/dafny|simulator|quint\/dist|lemmascript|contract-cli|_reference/);
    }
  });

  it("keeps nested set and map semantics without parsing TypeScript", () => {
    const descriptor = declarations();
    const graph: Declared = { name: "Teams", shape: { kind: "record", fields: [
      { name: "rosters", type: { kind: "map", key: "string", value: { kind: "list", item: { kind: "set", item: value("string") } } } },
    ] } };
    descriptor.types.push(graph);
    expect(declareType(graph)).toContain("Record<string, /* set */ string[][]>");
    for (const adapter of [effectAdapterTs, effectAdapterVibe]) {
      const face = adapter("teams", "spec/teams.md", descriptor, "teams");
      expect(face).toContain("adapter_codec.Array(adapter_codec.mutable(adapter_codec.UniqueArray(adapter_codec.String)))");
    }
  });

  it("proves the historical sum guard, bounded subtraction and guarded addition equivalent over valid orders", async () => {
    const { dfy, prelude } = emitDafnyDefinitions([], order);
    const text = dfy + [
      "lemma paymentLimit_ensures(o: Order, amount: int, who: Role)",
      "  ensures inv(o) ==> (canPay(o, amount, who) == (who == Shopper && o.status == Pending && amount > 0 && o.paid + amount <= o.due))",
      "  ensures (inv(o) && canPay(o, amount, who)) ==> (1 <= o.paid + amount <= o.due <= 300 && 0 <= o.due - o.paid <= 300)",
      "  ensures (inv(o) && canSubmit(o, who)) ==> (1 <= o.units <= 60 && o.due == o.units * 5)",
      "{", "}", "",
    ].join("\n");
    const unit: Unit = {
      unit: "paymentLimit.ts", backend: "direct-dafny", dfy: text, prelude, src: false, proofFile: "", text: "",
      meaning: text, imports: { text: "", lemmas: [] }, rests: [], externs: [], assumed: [],
    };
    const result = await prove(makeTestMemory(temps.makeTempDir("bound-")), unit, { lib: fs.readFileSync(LIB_FILE, "utf8"), axioms: [] });
    expect(result).toMatchObject({ total: 3, errors: [], unproved: [], exhausted: [], resting: {} });
  }, 120_000);

  it("refuses unsafe additions before evaluating them and respects the actual order size", () => {
    for (const [amount, role, paid] of [[0, "Shopper", 4], [5, "Shopper", 9], [6, "Shopper", 10], [7, "Shopper", 4], [6, "Staff", 4],
      [Number.MAX_SAFE_INTEGER, "Shopper", 4]] as const) {
      const event: Action = { type: "pay", amount };
      const next = api.step(checkout, event, role);
      expect(api.enabled(checkout, event, role)).toBe(paid !== 4);
      expect(next).toEqual({ ...checkout, status: paid === 10 ? "Paid" : "Pending", paid });
      if (paid === 4) expect(next).toBe(checkout);
    }
    for (let units = 0; units <= 61; units++) {
      const draft = { status: "Draft", units, due: units * 5, paid: 0 };
      expect(api.inv(draft)).toBe(units <= 60);
      if (units <= 60) expect(api.enabled(draft, { type: "submit" }, "Shopper")).toBe(units > 0);
    }
  });

  it("rejects rounded, duplicated, oversized and forged fields before dispatch", () => {
    const decode = (text: string) => api.parseEvent(eventBody("pay", readWireJson(text), ["amount"]));
    for (const token of ["6", "6.0", "6.00e+0", "0.06e2", "60e-1", "6e00000", "6." + "0".repeat(1000)])
      expect(decode('{"amount":' + token + "}")).toEqual({ type: "pay", amount: 6 });
    expect(wireInteger("0e9999999999999999999")).toBe(0);
    expect(wireInteger("-90071992547409910e-1")).toBe(Number.MIN_SAFE_INTEGER);
    expect(wireInteger("9007199254740991.000")).toBe(Number.MAX_SAFE_INTEGER);
    for (const token of ["0001", "+1", "6.", "1e-100000", "Infinity", "NaN", "1_0", "6.5", "6.00000000000000001", "5.99999999999999999",
      "9007199254740991.1", "-9007199254740992", "1e16", "1e9999999999", "1." + "0".repeat(1000) + "1", "1".repeat(4096)])
      expect(wireInteger(token)).toBeUndefined();
    for (const text of ["", "null", "{}", "[]", '{"amount":"6"}', '{"amount":6,"by":"Shopper"}', '{"amount":6,"type":"pay"}',
      '{"amount":6,"amount":5}', '{"amount":6,"\\u0061mount":6}', '{"amount":6,"__proto__":{}}', '{"amount":1e-10000}',
      '{"amount":-.1}', '{"amount":6.00000000000000001}', '{"amount":9007199254740992}', '{"amount":6}{}'])
      expect(decode(text)).toBeUndefined();
    expect(readWireJson('{"a":{"x":1,"x":2}}')).toBeUndefined();
    expect(readWireJson('[{"a":"\\"6.1"},{"a":0}]')).toEqual([{ a: '"6.1' }, { a: 0 }]);
    expect(api.parseSender({ by: "Shopper" })).toBeUndefined();
    expect(api.parseSender("Shopper")).toBe("Shopper");
    expect(eventBody("pay", { get amount() { throw new Error("untrusted accessor"); } }, ["amount"])).toBeUndefined();
  });
});
