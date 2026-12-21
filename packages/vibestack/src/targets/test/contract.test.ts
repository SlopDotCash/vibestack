import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { loadGeneratedTsModule } from "./_helpers.ts";
import { steady } from "../../cache.ts";
import { compileScratchSpecs } from "../../compare.ts";
import { checkContracts, compareContract, contractBindings, type ContractQuery } from "../../contract.ts";
import { contractCommand } from "../../contract-cli.ts";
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
  if (rule.version !== 1) throw new Error("expected the version 1 payment contract");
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
  it("proves the balance body and exhibits an answer admitted by the weaker postconditions", async ({ onTestFinished }) => {
    const tmp = fs.mkdtempSync(path.join(scratch, "proof-"));
    onTestFinished(() => { vi.unstubAllEnvs(); });
    vi.stubEnv("TMPDIR", tmp).stubEnv("TEMP", tmp).stubEnv("TMP", tmp);
    expect(os.tmpdir()).toBe(tmp);
    const r = await steady(() => compareContract(balance));
    expect(fs.readdirSync(tmp).filter((name) => name.startsWith("vibestack-contract-"))).toEqual([]);
    expect(r.contract.clauses.filter((c) => c.term).map(({ role, line }) => [role, code.split("\n")[line - 1].trim()])).toEqual([
      ["requires", "//@ requires inv(order)"],
      ["ensures", "//@ ensures \\result >= 0"],
      ["ensures", '//@ ensures order.status === "Paid" ==> \\result === 0'],
      ["ensures", '//@ ensures (order.status === "Pending" || order.status === "OnHold") ==> \\result > 0'],
    ]);
    expect(r).toMatchObject({ verdict: "weaker", equivalent: false, refinement: false, body: { proved: true }, relation: { complete: true, total: 6 }, witness: { proved: true } });
    expect("relation" in r && r.relation.unproved).toEqual([expect.stringMatching(/^contract_sufficient: /)]);
  }, 120_000);

  it("checks authored number tokens before the typed tree can round a fraction", async () => {
    for (const token of ["1.0000000000000001", "9007199254740991.25", "9e-400"]) {
      await expect(inspect(source(balance, code.replace("return order.due - order.paid;", "return " + token + ";")))).rejects.toThrow(/exact safe integer at .*:\d+/);
      await expect(inspect(source(balance, code.replace("\\result >= 0", "\\result >= " + token)))).rejects.toThrow(/exact safe integer at .*:\d+/);
    }
    const withTemplate = code.replace("return order.due - order.paid;", 'const text = `v${order.paid}`; return 1.0000000000000001;');
    await expect(inspect(source(balance, withTemplate))).rejects.toThrow(/exact safe integer at .*:\d+/);
    await inspect(source(balance, code.replace("return order.due - order.paid;", "return 1e2 + 0x10 + 1_000;")));
  }, 60_000);

  it("refuses equality when intermediate TypeScript arithmetic rounds before cancellation", async () => {
    const exact = code.replace("  return order.due", "  //@ ensures \\result === order.due - order.paid\n  return order.due");
    const unsafe = exact.replace("return order.due", "return order.due + 9007199254740991 - 9007199254740991");
    const dir = fs.mkdtempSync(path.join(scratch, "rounding-"));
    const generated = await loadGeneratedTsModule(dir, current.models, current.rule.module);
    const module = path.join(dir, "balance.ts");
    fs.writeFileSync(module, unsafe.replace("../gen/index.ts", "./index.ts"));
    const { balance: rounded } = await import(pathToFileURL(module).href);
    const { due, paid, status, units } = given;
    const order = { due, paid, status, units };
    if (typeof generated.inv !== "function" || typeof rounded !== "function") throw new Error("missing payment model");
    expect(generated.inv(order)).toBe(true);
    expect(rounded(order)).toBe(5);
    expect(due - paid).toBe(6);
    const result = await compareContract(source(balance, unsafe));
    expect(result.equivalent).toBe(false);
    expect(result.refinement).toBe(false);
    expect("relation" in result && result.relation.unproved.join("\n")).toContain("contract_body");
  }, 120_000);

  it("checks executable preconditions and postconditions while respecting short-circuit arithmetic", async () => {
    const clause = "order.due + 9007199254740991 - 9007199254740991 === order.due";
    for (const role of ["requires", "ensures"]) {
      const annotated = guard.replace("  //@ ensures \\result === (by", "  //@ " + role + " " + clause + "\n  //@ ensures \\result === (by");
      const result = await compareContract(source(current, annotated));
      expect(result).toMatchObject({ equivalent: false, refinement: false });
      expect("relation" in result && result.relation.unproved.join("\n")).toContain("contract_body");
    }
    const guarded = guard.replace("return canPay", "return (order.due >= 0 || " + clause + ") && canPay");
    expect(await compareContract(source(current, guarded))).toMatchObject({ equivalent: true, refinement: true });
  }, 120_000);

  it("compares the payment reply record by value in the live guard law and the proof", async () => {
    const draft = { phase: "Sending", principal: 1, ticket: 4, amount: 5, revision: 9 };
    for (const [result, matches] of [["form", true], ["{ copy of form, ticket set to form.ticket }", true], ["{ copy of form, ticket set to ticket }", false]] as const) {
      const spec = original.replace("not(currentPayment(form, principal, ticket))) form", "not(currentPayment(form, principal, ticket))) " + result);
      const q = result === "form" ? current : await query(spec);
      const m = q.models.get("index")!;
      const runtime = await loadGeneratedTsModule(fs.mkdtempSync(path.join(scratch, "reply-")), q.models, m.name);
      const { finishPayment, lawStaleRepliesAreIgnored } = runtime;
      if (typeof finishPayment !== "function" || typeof lawStaleRepliesAreIgnored !== "function") throw new Error("missing payment law");
      for (const reply of ["Acknowledged", "Denied", "Lost"]) {
        const args = [draft, 1, 3, 10, reply];
        const actual = finishPayment(...args);
        if (result !== "form") expect(actual).not.toBe(draft);
        expect(actual).toEqual(matches ? draft : { ...draft, ticket: 3 });
        expect(lawStaleRepliesAreIgnored(...args)).toBe(matches);
      }
      const bridge = m.render("");
      expect(bridge).toContain("equal_0_index(finishPayment(form, principal, ticket, revision, reply), form)");
      expect(bridge).not.toContain("finishPayment(form, principal, ticket, revision, reply) === form");
      for (const field of Object.keys(draft)) expect(bridge).toContain(`a.${field} === b.${field}`);
      expect(m.ts).not.toContain("equal_0_index");
      expect(m.ts).not.toContain("finishPayment(form, principal, ticket, revision, reply) === form");
      expect(proofUnits(q.root, [...q.models.values()], []).find((unit) => unit.unit === "index.ts")!.dfy)
        .toMatch(/finishPayment\(form, principal, ticket, revision, reply\) == form/);
    }
  }, 90_000);

  it("proves the full guard in both directions with a concrete live boundary case", async () => {
    const r = await compareContract(current);
    expect(r).toMatchObject({ verdict: "equivalent", equivalent: true, refinement: true, body: { proved: true }, relation: { proved: true, total: 6 } });
    expect(r.delta).toBeUndefined();
    expect(r.assumptions).toHaveLength(0);
  }, 120_000);

  it("checks imports in executable contract bodies before bundling the generated module", async () => {
    const missing = guard.replace("step, canPay", "step");
    const unit = (text: string) => () => proofUnits(current.root, [...current.models.values()], [source(current, text).src]);
    await expect(compareContract(source(current, missing))).rejects.toThrow(/src\/ledger.ts:\d+: .*canPay/);
    expect(unit(guard.replace("step, canPay", "step, type canPay"))).toThrow(/canPay.*import type/);
    expect(unit(guard.replace("return canPay", "return inv(order) && canPay"))).toThrow(/Cannot find name 'inv'/);
    expect(unit(guard.replace("type Order,", "Order,"))).toThrow(/Order.*type-only import/);
    expect(unit(missing.replace("return canPay", "// @ts-ignore\n  return canPay"))).toThrow(/suppressed TypeScript/);
    expect(unit(guard.replace("initial, step", "step"))).toThrow(/Cannot find name 'initial'/);
    expect(unit(guard.replace("step, canPay", "step, canPay as allowed"))).toThrow(/may not rename/);
    expect(unit(guard.replace("return canPay", "const canPay = order; return canPay"))).toThrow(/not callable/);
    expect(unit(guard.replace("step, canPay", "step, inv, canPay").replace("return canPay", "return inv(order) && canPay"))).not.toThrow();
    const root = fs.mkdtempSync(path.join(scratch, "modules-"));
    fs.mkdirSync(path.join(root, "spec"));
    for (const [name, text] of [
      ["limits", "pure def positive(amount: int): bool = amount > 0"],
      ["quote", 'import limits.* from "./limits"\npure def chargeable(amount: int): bool = positive(amount)'],
    ]) {
      fs.writeFileSync(path.join(root, "spec", name + ".md"), ["# Charges", "", "### Only positive charges", "", "```quint", text, "```"].join("\n"));
    }
    const { models } = await compileScratchSpecs(root);
    const check = (name: string, symbol: string) => () => {
      const code = `import { ${symbol} } from "../gen/${name}.ts";\nexport function valid(amount: number): boolean {\n  //@ ensures \\result === (amount > 0)\n  return ${symbol}(amount);\n}`;
      proofUnits(root, [...models.values()], [source(current, code).src]);
    };
    expect(check("quote", "limits_positive")).toThrow(/limits_positive.*not exported|no exported member.*limits_positive/);
    expect(check("limits", "positive")).not.toThrow();
    expect(check("quote", "chargeable")).not.toThrow();
  }, 120_000);

  it("refuses a stale checked rule body even when the copied sentences have the original IDs", async () => {
    const altered = structuredClone(current.rule);
    altered.condition = { kind: "literal", type: "bool", value: false, span: altered.condition.span };
    await expect(compareContract({ ...current, rule: altered })).rejects.toThrow("checked rule");
    await expect(compareContract({ ...current, models: new Map() })).rejects.toThrow("checked rule");
    const orphan = source(current, guard.replace(/^import .*$/m, ""));
    await expect(compareContract(orphan)).rejects.toThrow("must import");
  });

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
    const modified = await query(original.replace("0 is at most o.units and o.units is at most maxUnits", "1 is at most o.units and o.units is at most maxUnits"));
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
    expect(contractBindings(specs)).toMatchObject([{ rule: rule.formal, file: "src/ledger.ts", declaration: "paymentAllowed", mode: "equals", selector: "guard" }]);
    rule.prose = "Bind LemmaScript src/ledger.ts#paymentAllowed refines guard.right.";
    expect(contractBindings(specs)).toMatchObject([{ mode: "refines", selector: "guard.right" }]);
    rule.prose = "Bind LemmaScript src/ledger.ts#paymentAllowed equals guard.bogus.";
    expect(() => contractBindings(specs)).toThrow(/expected Bind LemmaScript/);
    rule.prose = "Bind LemmaScript src/ledger.ts#paymentAllowed equals guard.\nBind LemmaScript src/ledger.ts#paymentAllowed equals guard.";
    await expect(check()).rejects.toThrow(/duplicate binding/);
    const args = [bound.root, "checkout.payment#guard", file + "#paymentAllowed"];
    await expect(contractCommand(args)).rejects.toThrow(/stale or edited/);
    await expect(contractCommand([...args, "--given", '{"amount":6.0000000000000001}'])).rejects.toThrow(/safe integer/);
  }, 180_000);
});
