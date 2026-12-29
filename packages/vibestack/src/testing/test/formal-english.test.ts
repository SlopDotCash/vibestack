import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { afterEach, describe, expect, it } from "vitest";
import { scratchTypecheck } from "../../compare.ts";
import { printAction } from "../../formal-action.ts";
import { formalSymbols, lowerFormal, printFormal, readFormal } from "../../formal-english.ts";
import { parseSpec, readSpecs } from "../../parse.ts";
import { dependencies, pending, ruleMeaning } from "../../review.ts";
import { prepareProofReceipts } from "../../pipeline.ts";
import { generated, typecheckAll } from "../../units.ts";
import { loadGeneratedTsModule } from "../../targets/test/_helpers.ts";
import { quintModule } from "../../simulator.ts";
import { checkout, orderTypes, payment } from "./fixture/payment.ts";

const file = "spec/index.md";
const symbols = formalSymbols(orderTypes);
const parse = (text: string) => parseSpec("", file, text);
const temps: string[] = [];
afterEach(() => { for (const dir of temps.splice(0)) fs.rmSync(dir, { recursive: true, force: true }); });

describe("controlled English version 1", () => {
  it("keeps stable clause and declaration identities across round trips, moves and heading edits", () => {
    const original = readFormal(payment, file, 32, "index", symbols);
    const printed = printFormal(original);
    const again = readFormal(printed, file, 62, "index", symbols);
    expect(printFormal(again)).toBe(printed);
    expect(lowerFormal(again)).toEqual(lowerFormal(original));
    expect(again.clauses.map((c) => c.id)).toEqual(original.clauses.map((c) => c.id));
    expect(again.clauses.find((c) => c.role === "guard")).toMatchObject({
      id: "checkout.payment#guard", references: ["checkout.payment/actor", "index.Role.Shopper", "index.Order.status", "index.Status.Pending", "checkout.payment/input/amount", "index.Order.due", "index.Order.paid"],
      span: { file, line: 69, column: 1 },
    });
    expect(original.updates[0].field.id).toBe("index.Order.paid");
    expect(original.kept.map((f) => f.name)).toEqual(["units", "due"]);
    const changed = parse(checkout().replace("A payment never exceeds the balance", "Pay what is due"));
    expect(changed.rules[1].formal?.id).toBe(original.id);
    expect(changed.rules[1].key).toBe("Story: Check out / Pay what is due");
  });

  it("keeps a field named none, and still reads Keep none as keep-nothing when nothing is left", () => {
    const types = `type Order = { none: int, total: int }
type Role = Shopper | Staff
pure val initial: Order = { none: 0, total: 0 }`;
    const rule = (frame: string) => `Rule checkout.payment version 1.
Action pay changes Order as o with actor by of Role.
Field none uses cents from 0 to 300.
Field total uses cents from 0 to 300.
Allow exactly when by is Shopper.
${frame}
Emit nothing.
On refusal keep all and emit nothing.`;
    const kept = readFormal(rule("Set total to old.total.\nKeep none."), file, 1, "index", formalSymbols(types));
    expect(kept.kept.map((f) => f.name)).toEqual(["none"]);
    expect(readFormal(printFormal(kept), file, 1, "index", formalSymbols(types)).kept.map((f) => f.name)).toEqual(["none"]);
    const nothing = readFormal(rule("Set none to old.none.\nSet total to old.total.\nKeep none."), file, 1, "index", formalSymbols(types));
    expect(nothing.kept).toEqual([]);
  });

  it("lets a field named none be kept, and still reads Keep none as keep-nothing when it was set", () => {
    const noneSymbols = formalSymbols(orderTypes.replaceAll("units", "none"));
    const base = payment.replace("Field units uses units", "Field none uses units");
    const keeping = base
      .replace("Keep units, due.", "Set due to old.due.\nKeep none.");
    const kept = readFormal(keeping, file, 32, "index", noneSymbols);
    expect(kept.kept.map((f) => f.name)).toEqual(["none"]);
    expect(readFormal(printFormal(kept), file, 32, "index", noneSymbols).kept.map((f) => f.name)).toEqual(["none"]);
    const setting = base
      .replace("Keep units, due.", "Set due to old.due.\nSet none to old.none.\nKeep none.");
    expect(readFormal(setting, file, 32, "index", noneSymbols).kept).toEqual([]);
  });

  it("distinguishes an ownership migration from a legacy prose edit and keeps the Quint location", () => {
    const spec = parse(checkout());
    const r = spec.rules[1];
    expect(r.defs).toEqual(["canPay", "pay"]);
    expect(spec.rules[0].formal).toBeUndefined();
    expect(spec.rules[0].code.trim()).toBe(orderTypes);
    expect(spec.qnt.split("\n")[r.formal!.condition.span.line - 1]).toContain("pure def canPay");
    expect(dependencies(spec, r, [spec]).map((d) => d.rule.key)).toContain("Domain / Meaning");
    const before = { [r.key]: ["previous text", "previous Quint"] };
    const review = pending("", spec, [spec], new Map([[file, before]]), () => []);
    expect(review.find((p) => p.rule === r)).toMatchObject({ status: "prose and model both changed", note: expect.stringContaining("checkout.payment owns canPay, pay") });
    expect(before[r.key]).toEqual(["previous text", "previous Quint"]);
  });

  it("validates the projected declaration and ordered output with the installed Quint checker", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "formal-golden-"));
    temps.push(dir);
    const name = path.join(dir, "index.qnt");
    for (const block of [payment, payment.replace("Emit nothing.", "Emit amount.")]) {
      const spec = parse(checkout(block));
      fs.writeFileSync(name, spec.qnt);
      const { module } = await quintModule(name, "index");
      expect(module.declarations.flatMap((d) => "name" in d ? [d.name] : [])).toContain("pay");
    }
  });

  it.each([
    ["version 1", "version 2", "version 1"],
    ["is Shopper", "is Guest", "unbound"],
    ["is Shopper", "is always Shopper", "unbound"],
    ["amount is greater than 0 cents", "amount is greater than 0", "explicit declared unit"],
    ["0 cents and", "0 units and", "incompatible units"],
    ["0 to 300", "301 to 300", "contradictory"],
    ["0 to 300", "0 to 9007199254740992", "bounds"],
    ["old.status", "new.status", "unbound"],
    ["old.due", "old.balance", "unbound"],
    ["old.due", "balance(o)", "unbound"],
    ["Input amount", "Input o", "shadowed"],
    ["Input amount", "Input due", "shadowed"],
    ["uses Status", "uses Role", "domain disagrees"],
    ["Set paid to", "Set status to", "wrong unit"],
    ["Keep units, due.", "Keep units.", "incomplete frame"],
    ["Keep units, due.", "Keep units, due, paid.", "repeated field"],
    ["On refusal keep all", "On refusal change all", "refusal frame"],
    ["Allow exactly when", "Allow only when", "Allow exactly when"],
    ["and amount is greater", "or amount is greater", "parentheses"],
    ["Emit nothing.", "Eventually always.", "Emit"],
    ["is at most old.due", "is at most old.due or true", "parentheses"],
    ["is at most old.due", "is at most old.due; runNow", "unsupported"],
  ])("refuses the invalid clause %s replaced by %s", (a, b, reason) => {
    expect(() => parse(checkout(payment.replace(a, b)))).toThrow(reason);
  });

  it("refuses two sources of truth, a second definition, duplicate IDs and unclosed fences", () => {
    expect(() => parse(checkout() + "```quint\npure val other = 5\n```")).toThrow("one formal");
    expect(() => parse(checkout().replace("type Role", "pure val pay = 1\ntype Role"))).toThrow("shadowed");
    expect(() => parse(checkout() + "### Next\n```formal\n" + payment + "\n```")).toThrow("duplicate formal");
    expect(() => readSpecs("", { [file]: checkout(), "spec/other.md": checkout() })).toThrow("duplicate formal");
    expect(() => parse(checkout().slice(0, -4))).toThrow("close the formal");
    expect(() => parse(checkout().replace("```formal", "```formal unchecked"))).toThrow("bare formal");
    expect(() => parse(checkout().replace("old.paid plus amount", "old.paid" + " plus amount".repeat(50)))).toThrow("too deeply");
  });
});

describe("controlled English compilation", () => {
  function temporary() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "formal-compile-"));
    temps.push(dir);
    return dir;
  }

  async function build(spec: ReturnType<typeof parse>, compiled = spec) {
    const root = temporary();
    fs.writeFileSync(path.join(root, "package.json"), '{"name":"checked-shop","type":"module"}');
    const staged = new Map<string, string>();
    const models = new Map();
    const ir = await typecheckAll({ root, fresh: true, used: new Set() }, [compiled], root, staged, compiled === spec ? undefined : scratchTypecheck).get(spec.name);
    const model = generated(root, spec, ir, models, staged);
    const code = await loadGeneratedTsModule(temporary(), models, spec.name);
    return { code, model, emitted: [...staged].map(([name, text]) => [path.relative(root, name), text]) };
  }

  it("keeps paths out of artifacts and maps every sentence into the typed transition", async () => {
    const a = await build(parse(checkout()));
    const b = await build(parse(checkout()));
    expect(a.emitted.length).toBeGreaterThan(2);
    expect(a.emitted).toEqual(b.emitted);
    expect(a.model.formal).toEqual(b.model.formal);
    expect(a.model.formal?.length).toBe(payment.split("\n").length);
    for (const c of a.model.formal!) {
      expect(c.declaration).toMatch(/^index\.(?:canPay|pay)$/);
      expect(c.generated.end).toBeGreaterThan(c.generated.column);
      expect(checkout().split("\n")[c.span.line - 1]).toEqual(c.sentence);
    }
    expect(a.model.ir.origin("pay")?.formal?.id).toBe("checkout.payment");
    expect(a.model.transitions.find((t) => t.name === "pay")?.guard).toBe("canPay");
    const checked = a.model.ir;
    const alternative = readFormal(payment.replace(/Allow exactly when .+/, "Allow exactly when false.")
      .replace("old.paid plus amount", "old.paid minus amount").replace("then Paid", "then OnHold"), file, 1, "index", symbols);
    const projected = printAction(alternative, checked);
    expect(projected).toBe(printAction(checked.origin("pay")!.formal!));
    expect(projected).not.toBe(printAction(alternative));
    const changedUnits = readFormal(payment.replaceAll("cents", "dollars"), file, 1, "index", symbols);
    expect(() => printAction(changedUnits, checked)).toThrow("typed domain disagrees");
    const again = parse(checkout(projected));
    expect(again.rules[1].code).toBe(parse(checkout()).rules[1].code);
    expect(again.rules[1].formal?.clauses.map((c) => c.id)).toEqual(alternative.clauses.map((c) => c.id));
    const receipt = (output: string) => parse(checkout(payment.replace("Emit nothing.", "Emit " + output + "."))
      .replace("type Role", "type Receipt = { state: Order, out: List[int] }\ntype Role"));
    const emitting = receipt("if old.due is 1 cents then amount plus -2 cents else 0 cents");
    const { model, code } = await build(emitting);
    const readback = printAction(receipt("amount").rules[1].formal!, model.ir);
    expect(readback).toBe(printAction(emitting.rules[1].formal!));
    expect(readback).toContain("Emit (if (old.due is 1 cents) then (amount plus -2 cents) else 0 cents).");
    const order = { status: "Pending", units: 1, due: 1, paid: 0 };
    if (typeof code.step !== "function") throw new Error("missing typed dispatch");
    const pay = { type: "pay", amount: 1 };
    expect(code.step(order, pay, "Shopper")).toEqual({ state: { ...order, paid: 1, status: "Paid" }, out: [-1] });
    expect(code.step(order, pay, "Staff")).toEqual({ state: order, out: [] });
    const extra = receipt("amount");
    extra.qnt = extra.qnt.replace("out: List(amount)", "out: List(amount, amount)");
    await expect(build(receipt("amount"), extra)).rejects.toThrow("unsupported Quint expression or changed frame");
  }, 60_000);

  it("agrees with the hand-authored guard on the valid domain including the last cent and wrong sender", async () => {
    const existing = [
      "pure def canPay(o: Order, amount: int, by: Role): bool =",
      "  by == Shopper and o.status == Pending and amount > 0 and o.paid + amount <= o.due",
      "pure def pay(o: Order, amount: int, by: Role): Order =",
      "  val paid = o.paid + amount",
      "  { ...o, paid: paid, status: if (paid == o.due) Paid else Pending }",
    ].join("\n");
    const original = await build(parse(checkout(existing).replace("```formal", "```quint")));
    const projected = await build(parse(checkout()));
    type Check = (o: object, amount: number, role: string) => boolean;
    const before = original.code.canPay as Check;
    const after = projected.code.canPay as Check;
    let checked = 0;
    for (let units = 1; units <= 60; units++) for (let paid = 0; paid < units * 5; paid++) {
      const due = units * 5;
      const order = { status: "Pending", units, due, paid };
      for (const n of [-1, 0, 1, due - paid, due - paid + 1]) for (const role of ["Shopper", "Staff"]) {
        const allowed = role === "Shopper" && n > 0 && BigInt(paid) + BigInt(n) <= BigInt(due);
        if (before(order, n, role) !== allowed || after(order, n, role) !== allowed) throw new Error(JSON.stringify({ order, n, role }));
        checked++;
      }
    }
    expect(checked).toBe(91500);
    const pending = { status: "Pending", units: 2, due: 10, paid: 4 };
    const { enabled, step } = projected.code;
    if (typeof enabled !== "function" || typeof step !== "function") throw new Error("missing typed dispatch");
    const limit = Number.MAX_SAFE_INTEGER - pending.paid;
    for (const amount of [Number.MIN_SAFE_INTEGER, limit, limit + 1, Number.MAX_SAFE_INTEGER]) {
      const event = { type: "pay", amount };
      expect(after(pending, amount, "Shopper")).toBe(false);
      expect(enabled(pending, event, "Shopper")).toBe(false);
      expect(step(pending, event, "Shopper")).toEqual(pending);
    }
    for (const status of ["Draft", "Paid", "Cancelled", "OnHold"]) expect(after({ status, units: 2, due: 10, paid: 4 }, 1, "Shopper")).toBe(false);
  }, 60_000);

  it("locates a projection error on the original English sentence", async () => {
    const broken = parse(checkout());
    broken.qnt = broken.qnt.replace("amount > 0", "amount > false");
    const guard = broken.rules[1].formal!.clauses.find((c) => c.role === "guard")!;
    await expect(build(broken)).rejects.toThrow(file + ":" + guard.span.line + ":1  " + guard.id + "  " + guard.sentence);
  }, 60_000);

  it("refuses a changed typed payment amount or sender under the same reviewed sentences", async () => {
    for (const [before, after, id] of [["o.paid + amount", "o.paid - amount", "update/paid"], ["by == Shopper", "by == Staff", "guard"]]) {
      const broken = parse(checkout());
      expect(broken.qnt).toContain(before);
      broken.qnt = broken.qnt.replace(before, after);
      await expect(build(broken)).rejects.toThrow("checkout.payment#" + id + "  generated Quint differs");
      await expect(build(parse(checkout()), broken)).rejects.toThrow("typed projection disagrees");
    }
    for (const [from, to, why] of [
      ["o.paid <= 300", "o.paid <= 301", "typed bounds"],
      ["o.due <= 300", "o.paid <= 300", "typed bounds"],
      ["o.paid + amount", "o.paid * amount", "unsupported Quint expression"],
      ["paid: (o.paid", "due: (o.paid", "changed frame"],
      ["Paid | Cancelled", "Paid", "typed enumeration"],
    ]) {
      const broken = parse(checkout());
      expect(broken.qnt).toContain(from);
      broken.qnt = broken.qnt.replace(from, to);
      await expect(build(parse(checkout()), broken)).rejects.toThrow(why);
    }
  }, 60_000);

  it("maps failed obligations to the actual controlled action and labels the scope of opaque and temporal rules", async () => {
    const root = temporary();
    const document = checkout() + "\n### Rejecting payment\n```quint\npure def alwaysNoPayment(o: Order): bool = o.paid == 0\n```";
    fs.mkdirSync(path.join(root, "spec"));
    fs.writeFileSync(path.join(root, file), document);
    const specs = readSpecs(root);
    const { results } = await prepareProofReceipts(root, specs, ["index"], temporary());
    const failed = results.find((row) => row.where === "index.ts")!;
    expect(failed.ok).toBe(false);
    expect(failed.detail).toContain("alwaysNoPayment");
    const line = document.split("\n").findIndex((s) => s.startsWith("Set paid")) + 1;
    expect(failed.detail).toContain("checkout.payment#update/paid spec/index.md:" + line + ":1 → index.qnt:" + line + ":1");
    const echoHome = temporary();
    fs.cpSync(path.resolve(import.meta.dirname, "../../../../../template/spec"), path.join(echoHome, "spec"), { recursive: true });
    const receipt = await prepareProofReceipts(echoHome, readSpecs(echoHome), ["app__echo"], temporary());
    const echo = receipt.results.find((row) => row.where === "app__echo.ts")!;
    expect(echo.ok).toBe(true);
    expect(echo.summary).toContain("opaque functions reply");
    expect(echo.summary).toContain("assumed laws lawTheServerSaysSomething");
    expect(echo.summary).toContain("bounded simulation separately checks leadsToHeard with fairness deliver=strong, resend=weak");
  }, 90_000);

  it("hashes helper bodies, transitive imports, assumptions and invariants independently of prose", () => {
    const inspect = (value = 5, note = "", comparison = "<=", assumptions: string[] = []) => {
      const helper = "# Price\n\n## Pricing\n### Tax\n" + note + "\n```quint\npure def cost(n: int): int = n * " + value + "\n```";
      const spec = checkout().replace("type Status", 'import price as P from "./price"\ntype Status')
        + '\n### The order fits\n```quint\npure def alwaysFits(o: Order): bool = o.due ' + comparison + ' P::cost(o.units)\n```';
      const specs = readSpecs("", { [file]: spec, "spec/price.md": helper });
      const main = specs.find((s) => s.name === "index")!;
      return ruleMeaning(main, main.rules[1], specs, assumptions);
    };
    expect(inspect().references).toContain("price::cost");
    expect(inspect(5, "reworded")).toEqual(inspect());
    expect(inspect(6).hash).not.toEqual(inspect().hash);
    expect(inspect(5, "", "<").hash).not.toEqual(inspect().hash);
    expect(inspect(5, "", "<=", ["external price"]).hash).not.toEqual(inspect().hash);
  });
});
