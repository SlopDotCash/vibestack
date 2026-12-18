import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempDisposableSync, readFileSync, readdirSync, renameSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { checkoutReference, prepareCheckout } from "../src/docs/checkout.ts";
import { checkoutPage } from "../src/docs/checkout-page.ts";
import { manifest, order } from "../src/docs/checkout-context.ts";
import { attestation, checkoutMeasurements, checksum, verifiedCheckout } from "../src/docs/checkout-observations.ts";

const repo = path.resolve(import.meta.dirname, "../../..");
const revision = "a".repeat(40);

const scope = {
  model: "bounded simulation separately checks leadsToReleased with fairness release=weak",
  ledger: "JavaScript array inputs have length at most 4294967295",
};

it("binds the checkout proof to the actual bounded release check and the ledger input limit", () => {
  const results = [
    { stage: "always", where: "spec/index.md", summary: "no rule broken in 12000 simulated traces, and no fair run that stops or loops in 2000 of them breaks a `leadsTo` rule (152585 loops found) · bounded simulation, up to 21 steps, seed 1 · fairness release=weak · deadlines leadsToReleased=1 · sampled choices accessValues, formValues" },
    { stage: "replay", where: "spec/index.md", summary: "generated TypeScript agrees with Quint on 2208 traces: every state, every law, and 51 definitions evaluated on them" },
    { stage: "proof", where: "index.ts", summary: "index.ts: all 106 obligations proved for all states and inputs · " + scope.model },
    { stage: "proof", where: "src-ledger.ts", summary: "src-ledger.ts: all 4 obligations proved for all states and inputs, under 1 //@ requires that its unverified callers must meet · " + scope.ledger },
  ].map((row) => ({ ...row, ok: true }));
  const check = (rows: typeof results) => checkoutMeasurements({ ok: true, next: "all green", results: rows }, ["balance requires inv(order)"]);
  expect(check(results)).toEqual({ traces: 2208, definitions: 51, model: 106, ledger: 4, scope });
  for (const [i, original, replacement] of [
    [0, "release=weak", "release=strong"], [0, "leadsToReleased=1", "leadsToReleased=2"],
    [2, " · " + scope.model, ""], [2, "all 106 obligations proved", "106 obligations, of which 1 are simulated only (accepted) and the rest proved"],
    [2, "release=weak", "release=strong"], [2, scope.model, scope.model + " · assumed laws other"],
    [3, "under 1", "under 2"], [3, " · " + scope.ledger, ""], [3, "4294967295", "4096"],
  ] as const) {
    const changed = structuredClone(results);
    changed[i].summary = changed[i].summary.replace(original, replacement);
    expect(() => check(changed)).toThrow(/Invalid checkout evidence/);
  }
  expect(() => check(results.slice(1))).toThrow(/spec\/index/);
  expect(() => check([...results, results[2]])).toThrow(/index.ts/);
});

it("derives a pinned checkout from its own typed declarations and rejects stale context", { timeout: 90_000 }, () => {
  using scratch = mkdtempDisposableSync(path.join(tmpdir(), "site-checkout-"));
  const local = (file: string) => path.join(scratch.path, file);
  const project = (file: string) => local(order + "/" + file);
  for (const file of [order, "template/packages/ui/src", "template/packages/design-system/tokens.json", "packages/vibestack/src/std", "packages/vibestack/package.json"]) {
    cpSync(path.join(repo, file), local(file), {
      recursive: true,
      filter: (name) => !/^(?:node_modules|dist|gen|generated|__traces__|\..+)$/.test(path.basename(name)),
    });
  }
  const modules = path.join(repo, order, "node_modules");
  const tool = path.join(repo, "packages/vibestack");
  if (existsSync(path.join(modules, ".bin/vibestack")) && existsSync(path.join(tool, "dist/spec.js"))) {
    mkdirSync(project("node_modules/.bin"), { recursive: true });
    for (const name of readdirSync(modules)) {
      if (name !== ".bin" && name !== "vibestack") symlinkSync(path.join(modules, name), project("node_modules/" + name));
    }
    symlinkSync(tool, project("node_modules/vibestack"), "dir");
    for (const name of readdirSync(path.join(modules, ".bin"))) {
      const file = name === "spec" || name === "vibestack" ? path.join(tool, "bin/spec.js") : path.join(modules, ".bin", name);
      symlinkSync(file, project("node_modules/.bin/" + name));
    }
  } else {
    for (const dir of ["dist", "assets", "bin"]) {
      const source = path.join(repo, "packages/vibestack", dir);
      if (existsSync(source)) cpSync(source, local("packages/vibestack/" + dir), { recursive: true });
    }
    execFileSync("pnpm", ["install", "--ignore-workspace", "--frozen-lockfile", "--prefer-offline"], { cwd: project("."), stdio: "inherit" });
  }
  const discover = () => checkoutReference(scratch.path, revision);
  expect(discover).toThrow(/checkout input/);
  const digest = prepareCheckout(scratch.path);
  const before = statSync(local(manifest)).mtimeMs;
  const page = discover();
  expect(page.digest).toBe(digest);
  expect(page.roles).toEqual(["Shopper", "Staff"]);
  expect(page.ruleId).toBe("checkout.payment");
  expect(page.balanceLimit).toBe("is at most");
  const badReplay = {
    traces: 1, definitions: 1, model: 1, ledger: 1, scope, qa: "0".repeat(64),
    cases: page.tests.map((test) => checksum([test.source.file, test.name])),
    observations: [
      { cents: 0, decision: "Refused", paid: 4 },
      { cents: 5, decision: "Pending", paid: 9 },
      { cents: 6, decision: "Refused", paid: 4 },
      { cents: 7, decision: "Refused", paid: 4 },
    ],
  };
  const stale = attestation(page, revision, badReplay);
  expect(() => verifiedCheckout(page, "b".repeat(40), stale)).toThrow(/revision/);
  expect(() => verifiedCheckout({ ...page, roles: ["Staff"] }, revision, stale)).toThrow(/sources/);
  expect(() => verifiedCheckout({ ...page, control: { ...page.control, variant: "outline" } }, revision, stale)).toThrow(/sources/);
  expect(() => verifiedCheckout(page, revision, { ...stale, evidence: { ...badReplay, traces: 5 } })).toThrow(/receipts/);
  expect(() => verifiedCheckout(page, revision, stale)).toThrow(/payment replay/);
  badReplay.observations[2] = { cents: 6, decision: "Paid", paid: 10 };
  const unscoped = { ...badReplay, scope: { ...scope, model: "proved" } };
  expect(() => verifiedCheckout(page, revision, attestation(page, revision, unscoped))).toThrow(/release simulation scope/);
  const checked = verifiedCheckout(page, revision, attestation(page, revision, badReplay));
  const output = JSON.stringify(checkoutPage({ reference: page, revision, evidence: checked }));
  expect(output).toContain(scope.model);
  expect(output).toContain(scope.ledger);
  for (const i of [0, 1, 3]) {
    const mismatched = structuredClone(badReplay);
    mismatched.observations[i].decision = i === 1 ? "Refused" : "Pending";
    expect(() => verifiedCheckout(page, revision, attestation(page, revision, mismatched))).toThrow(/payment replay/);
  }
  expect(page.assumptions).toContain("balance requires inv(order)");
  expect(page.control).toMatchObject({ key: "Button", name: "Pay", quint: "pay", variant: "primary", variants: ["primary", "outline"] });
  const section = (id: string) => page.sections.find((entry) => entry.id === id)!;
  expect(section("service").text).toContain("Sender<Role>");
  expect(section("sender").text).toContain("extends Role");
  expect(section("role").text).toBe("type Role = Shopper | Staff");
  expect(section("rule").text).toContain("old.due minus old.paid");
  expect(section("quint").text).toContain("amount <= (o.due - o.paid)");
  expect(section("replay").text).toContain("//@ invariant inv(order)");
  expect(section("balance").text).toContain("//@ requires inv(order)");
  expect(section("balance").text.match(/\/\/@ ensures/g)).toHaveLength(3);
  expect(page.tests.filter((t) => t.source.file.endsWith("app.test.vibe"))).toHaveLength(2);
  expect(page.tests.some((t) => /overpayment/.test(t.name))).toBe(true);
  expect(page.tests.some((t) => t.name.startsWith("the primary Pay button refuses 0 and 7 cents"))).toBe(true);
  expect(page.tests.some((t) => t.name.startsWith("two concurrent retries after a lost partial payment"))).toBe(true);
  expect(page.tests.some((t) => /health check/.test(t.name))).toBe(false);
  for (const { source, related } of [...page.sections, ...page.tests]) {
    expect(source.url).toContain("/blob/" + revision + "/" + source.file + "#L" + source.line);
    expect(source.file).not.toMatch(/\/gen\/|\.vibe\/|dashboard/);
    for (const link of related) expect(section(link)).toBeDefined();
  }
  for (const { source, name } of page.tests) {
    expect(readFileSync(local(source.file), "utf8").split("\n").slice(source.line - 1, source.end).join("\n")).toContain(name);
  }
  expect(JSON.stringify(page)).not.toContain(scratch.path);
  const dashboard = local("examples/dashboard/test");
  mkdirSync(dashboard, { recursive: true });
  cpSync(project("test/app.test.vibe"), path.join(dashboard, "notify.test.vibe"));
  expect(prepareCheckout(scratch.path)).toBe(digest);
  expect(statSync(local(manifest)).mtimeMs).toBe(before);
  expect(discover()).toEqual(page);
  expect(() => checkoutReference(scratch.path, "main")).toThrow(/revision/);
  const stamp = local(manifest);
  renameSync(stamp, stamp + ".saved");
  expect(discover).toThrow(/checkout-reference/);
  writeFileSync(stamp, "0".repeat(64) + "\n");
  expect(discover).toThrow(/generation manifest/);
  renameSync(stamp + ".saved", stamp);
  const file = project("src/ledger.ts");
  const original = readFileSync(file);
  writeFileSync(file, original.toString().replace("inv(order)", "false"));
  expect(discover).toThrow(/generation manifest/);
  writeFileSync(file, original);
  const declaration = project(".vibe/declarations/src/app.d.vibe.ts");
  renameSync(declaration, declaration + ".saved");
  expect(discover).toThrow(/checkout input/);
  cpSync(project(".vibe/declarations/src/routes.d.vibe.ts"), declaration);
  expect(discover).toThrow(/generation manifest/);
  renameSync(declaration + ".saved", declaration);
  const spec = project("spec/index.md");
  writeFileSync(spec, readFileSync(spec, "utf8")
    .replace("```formal", "Bind LemmaScript src/ledger.ts#paymentAllowed equals guard.\n\n```formal")
    .replace("amount is at most old.due", "amount is less than old.due"));
  writeFileSync(file, original.toString().replace("initial, step", "initial, step, canPay") + [
    "", "//@ pure", "export function paymentAllowed(order: Order, amount: number, by: Role): boolean {",
    "  //@ requires inv(order)",
    '  //@ ensures \\result === (by === "Shopper" && order.status === "Pending" && amount > 0 && amount < order.due - order.paid)',
    "  return canPay(order, amount, by);", "}", "",
  ].join("\n"));
  prepareCheckout(scratch.path);
  const strict = discover();
  expect(readFileSync(project("generated/checkout/presenter.ts"), "utf8")).toContain("Pay less than the balance in whole cents.");
  expect(strict.balanceLimit).toBe("is less than");
  expect(strict.assumptions).toContain("paymentAllowed requires inv(order)");
  expect(strict.sections.find((s) => s.id === "paymentAllowed")?.title).toContain("equals checkout.payment#guard");
  const rendered = checkoutPage({ reference: strict, revision });
  expect(rendered.blocks).toContainEqual(expect.objectContaining({ kind: "heading", slug: "paymentAllowed" }));
  const code = rendered.blocks.flatMap((block) => block.kind === "code" ? [block.text] : []);
  expect(code.some((text) => text.includes("export function canPay(") && text.includes("amount < exact_index("))).toBe(true);
  expect(code.some((text) => text.includes("export function paymentAllowed(") && text.includes("amount < order.due - order.paid"))).toBe(true);
  const bound = readFileSync(spec, "utf8");
  writeFileSync(spec, bound.replace("src/ledger.ts#paymentAllowed", "src/missing.ts#paymentAllowed"));
  expect(() => prepareCheckout(scratch.path)).toThrow(/checkout ledger binding/);
  expect(readFileSync(stamp, "utf8")).toBe(strict.digest + "\n");
  expect(discover).toThrow(/checkout ledger binding/);
});
