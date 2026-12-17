import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { compileScratchSpecs } from "../../compare.ts";
import { compareContract, type ContractQuery } from "../../contract.ts";
import { checkContracts, contractCommand } from "../../contract-cli.ts";
import { readContract } from "../../contract-terms.ts";
import { readSpecs } from "../../parse.ts";
import { proofUnits } from "../../units.ts";
import { readSrc } from "../../util.ts";

const order = path.resolve(import.meta.dirname, "../../../../../examples/order");
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-contract-suite-"));
const given = { status: "Pending", units: 2, due: 10, paid: 4, amount: 6, by: "Shopper" };
const declaration = "//@ pure\nexport function paymentAllowed(order: Order, amount: number, by: Role): boolean {\n  //@ requires inv(order)\n  //@ ensures \\result === (by === \"Shopper\" && order.status === \"Pending\" && amount > 0 && amount <= order.due - order.paid)\n  return canPay(order, amount, by);\n}";
const original = fs.readFileSync(path.join(order, "spec/index.md"), "utf8");
const file = "src/ledger.ts";
const code = fs.readFileSync(path.join(order, file), "utf8");
const guard = code.replace("initial, step", "initial, step, canPay") + "\n" + declaration + "\n";

async function query(source: string): Promise<ContractQuery> {
  const root = fs.mkdtempSync(path.join(scratch, "source-"));
  fs.cpSync(path.join(order, "spec"), path.join(root, "spec"), { recursive: true });
  fs.writeFileSync(path.join(root, "spec/index.md"), source);
  fs.mkdirSync(path.join(root, "src"));
  fs.writeFileSync(path.join(root, file), guard);
  const { models, specs } = await compileScratchSpecs(root);
  const rule = specs.find((s) => s.name === "index")!.rules.find((r) => r.formal?.id === "checkout.payment")!.formal!;
  return { root, source, models, rule, src: readSrc(root)[0], selector: "guard", declaration: "paymentAllowed", given };
}

let current: ContractQuery;
let balance: ContractQuery;
const source = (q: ContractQuery, code: string): ContractQuery => ({ ...q, src: { ...q.src, code } });
function inspect(q: ContractQuery) {
  const unit = proofUnits(q.root, [...q.models.values()], [q.src]).find((u) => u.src)!;
  return readContract(q.src, unit, q.rule, q.declaration, q.selector === "guard");
}
beforeAll(async () => {
  current = await query(original);
  balance = { ...source(current, code), declaration: "balance", selector: "guard.right.right", given: undefined };
}, 90_000);
afterAll(() => fs.rmSync(scratch, { recursive: true, force: true }));

describe("bidirectional checked contracts", () => {
  it("proves the balance body and exhibits an answer admitted by the weaker postconditions", async () => {
    const r = await compareContract(balance);
    expect(r.contract.clauses.filter((c) => c.term).map(({ role, line }) => [role, code.split("\n")[line - 1].trim()])).toEqual([
      ["requires", "//@ requires inv(order)"],
      ["ensures", "//@ ensures \\result >= 0"],
      ["ensures", '//@ ensures order.status === "Paid" ==> \\result === 0'],
      ["ensures", '//@ ensures (order.status === "Pending" || order.status === "OnHold") ==> \\result > 0'],
    ]);
    expect(r).toMatchObject({ verdict: "weaker", equivalent: false, refinement: false, body: { proved: true }, relation: { complete: true, total: 6 }, witness: { proved: true } });
    expect("relation" in r && r.relation.unproved).toEqual([expect.stringMatching(/^contract_sufficient: /)]);
  }, 120_000);

  it("proves the full guard in both directions with a concrete live boundary case", async () => {
    const r = await compareContract(current);
    expect(r).toMatchObject({ verdict: "equivalent", equivalent: true, refinement: true, body: { proved: true }, relation: { proved: true, total: 6 } });
    expect(r.delta).toBeUndefined();
    expect(r.assumptions).toHaveLength(0);
  }, 120_000);

  it("returns one review delta when either surface loses exact payment, without writing the source", async () => {
    const changed = original.replace("amount is at most old.due", "amount is less than old.due");
    const a = await compareContract(await query(changed));
    const b = await compareContract(source(current, guard.replace("amount <= order", "amount < order")));
    for (const r of [a, b]) expect(r).toMatchObject({ equivalent: false, verdict: "different", body: { proved: false }, witness: { proved: true }, delta: { accepted: false } });
    expect(a.delta?.delta).toEqual(b.delta?.delta);
    expect(a.delta?.toContract.after).toContain("(amount < ");
    expect(b.delta?.toRule.after).toContain("amount is less than");
    expect(fs.readFileSync(path.join(current.root, file), "utf8")).toBe(guard);
    expect(fs.readFileSync(path.join(current.root, "spec/index.md"), "utf8")).toBe(original);
  }, 180_000);

  it("requires a live precondition and rejects a contradictory postcondition", async () => {
    const q = source(current, guard.replace("  return canPay", "  //@ ensures false\n  return canPay"));
    const r = await compareContract(q);
    expect(r.equivalent).toBe(false);
    expect("relation" in r && r.relation.unproved.join("\n")).toContain("contract_inhabited");
    const vacuous = await compareContract(source(current, guard.replace("  //@ ensures \\result === (by", "  //@ requires false\n  //@ ensures \\result === (by")));
    expect(vacuous.refinement).toBe(false);
    expect("relation" in vacuous && vacuous.relation.unproved.join("\n")).toContain("contract_callable");
  }, 180_000);

  it("rejects missing, duplicate, shifted and unsupported clauses and mismatched binding scopes", async () => {
    const clause = "  //@ requires inv(order)\n";
    await expect(inspect(source(balance, code.replace(clause, "")))).rejects.toThrow(/missing|requires/);
    await expect(inspect(source(balance, code.replace(clause, clause.repeat(2))))).rejects.toThrow(/duplicate|requires/);
    await expect(inspect(source(balance, code.replace(clause, "").replace("return order.due - order.paid;", "return order.due - order.paid;\n" + clause)))).rejects.toThrow(/shifted/);
    await expect(inspect(source(balance, code.replace("return order.due - order.paid;", "return order.due * order.paid;")))).rejects.toThrow(/unsupported/);
    await expect(inspect({ ...balance, declaration: "replay" })).rejects.toThrow(/signature|unsupported/);
    const c = await inspect(balance);
    const baseline = { dependencies: c.dependencies, digest: c.digest, roles: c.clauses.map((d) => d.role) };
    await expect(compareContract({ ...source(balance, code.replace("  //@ ensures \\result >= 0\n", "")), baseline })).rejects.toThrow(/missing|changed/);
    await expect(compareContract({ ...balance, selector: "guard.invalid" })).rejects.toThrow(/selector/);
  }, 120_000);

  it("changes the dependency digest for a different inv implementation at identical signatures", async () => {
    const c = await inspect(current);
    const modified = await query(original.replace("0 <= o.units and o.units <= maxUnits", "1 <= o.units and o.units <= maxUnits"));
    const baseline = { dependencies: c.dependencies, digest: c.digest, roles: c.clauses.map((d) => d.role) };
    await expect(compareContract({ ...modified, baseline })).rejects.toThrow(/changed generated dependencies, including inv/);
    const conditional = await query(original + "\n### A positive opaque bound\n\n\x60\x60\x60quint\nconst ceiling: (int) => int\npure def lawCeiling(n: int): bool = 0 <= ceiling(n)\n\x60\x60\x60\n");
    expect(await compareContract(conditional)).toMatchObject({ equivalent: false, verdict: "conditional" });
  }, 120_000);

  it("checks required bindings and forbids missing, duplicate or stale generated inputs", async () => {
    const bound = await query(original.replace("\x60\x60\x60formal", "Bind LemmaScript src/ledger.ts#paymentAllowed equals guard.\n\n\x60\x60\x60formal"));
    const specs = readSpecs(bound.root);
    const check = (files = [bound.src]) => checkContracts(bound.root, specs, [...bound.models.values()], files, new AbortController().signal);
    await expect(check()).resolves.toMatchObject([{ ok: true, summary: expect.stringContaining("equivalent") }]);
    await expect(check([])).rejects.toThrow(/verified file/);
    const rule = specs.find((s) => s.name === "index")!.rules.find((r) => r.formal?.id === current.rule.id)!;
    rule.prose = "Bind LemmaScript src/ledger.ts#paymentAllowed equals guard.\nBind LemmaScript src/ledger.ts#paymentAllowed equals guard.";
    await expect(check()).rejects.toThrow(/duplicate binding/);
    const args = [bound.root, "checkout.payment#guard", file + "#paymentAllowed"];
    await expect(contractCommand(args)).rejects.toThrow(/stale or edited/);
    await expect(contractCommand([...args, "--given", '{"amount":6.0000000000000001}'])).rejects.toThrow(/safe integer/);
  }, 180_000);
});
