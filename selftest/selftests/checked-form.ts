import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { chromium, type Page } from "playwright";
import { createServer } from "vite";
import { buildTokenProject } from "../../packages/vibestack/src/design/project.ts";
import type { prepareRegions, renderRegions } from "./checked-regions.ts";
import type { checkedForms, checkedRegistry, checkedRegion, FormPlan } from "../../packages/vibestack/src/stories/controls.ts";
import { generator } from "../../packages/vibestack/src/stories/emit.ts";
import { readStoryMarkup } from "../../packages/vibestack/src/qa/markup.ts";
import { tsApi } from "../../packages/vibestack/src/util.ts";

// spec/index.md, "Story: Check out"
const guard = "A payment never exceeds the balance";
const submission = "A signed-in shopper sends a payment once";
const plan: FormPlan = {
  spec: "spec/index.md",
  story: "Story: Check out",
  controls: {
    Button: { name: "Pay", quint: "pay", rule: guard },
    Dialog: { name: "Payment details", quint: "canPay", rule: guard },
    LabeledField: { name: "Amount in cents", quint: "paymentReady", rule: submission },
    Form: { name: "Payment", quint: "beginPayment", rule: submission },
    Status: { name: "Payment status", quint: "finishPayment", rule: "Late replies never roll the order back" },
  },
  retry: "retryReady",
  retryLabel: "Retry payment",
  details: "Pay part or all of the balance in whole cents.",
  pending: "Sending",
  uncertain: "Uncertain",
  messages: { Editing: "Enter whole cents", Sending: "Sending payment", Uncertain: "Check payment", Declined: "Payment declined", Confirmed: "Payment confirmed" },
};
type Compile = Awaited<ReturnType<typeof checkedForms>>;
type Journey = ReturnType<Compile>["journey"];

const entry = `
import { createRoot } from "react-dom/client";
import { createForm } from "./model/presenter.ts";
import { emptyPaymentForm } from "./model/index.ts";
const sent: number[] = [];
const reentrant = () => { if (sent.length === 1) payment.submit(); };
const commits: Record<string, number> = {};
const payment = createForm({
  form: emptyPaymentForm, value: "5",
  target: { status: "Pending", units: 2, due: 10, paid: 0 },
  access: { available: true, authenticated: true, role: "Shopper", principal: 1 },
}, ({form}) => { sent.push(form.ticket); reentrant(); }, id => { commits[id] = (commits[id] ?? 0) + 1; });
const Form = payment.Form;
Object.assign(window, { payment, commits, sent });
createRoot(document.querySelector("main")!).render(<Form />);
`;

function fixture(base: string, project: string) {
  const ui = path.join(base, "packages/ui");
  const original = path.join(project, "template/packages/ui");
  const design = path.join(base, "packages/design-system");
  for (const file of ["src", "styles.css", "package.json", "tsconfig.json", "vite.config.ts"]) {
    fs.cpSync(path.join(original, file), path.join(ui, file), { recursive: true });
  }
  fs.symlinkSync(path.join(original, "node_modules"), path.join(ui, "node_modules"), "dir");
  fs.copyFileSync(path.join(project, "template/tsconfig.base.json"), path.join(base, "tsconfig.base.json"));
  fs.cpSync(path.join(project, "examples/order/spec"), path.join(base, "spec"), { recursive: true });
  fs.mkdirSync(design);
  fs.copyFileSync(path.join(project, "template/packages/design-system/tokens.json"), path.join(design, "tokens.json"));
  buildTokenProject(design);
  fs.symlinkSync(path.join(original, "node_modules"), path.join(design, "node_modules"), "dir");
  return { ui, design };
}

function typecheck(...files: string[]) {
  const ts = tsApi();
  const program = ts.createProgram(files, {
    strict: true, noEmit: true, skipLibCheck: true, allowImportingTsExtensions: true, resolveJsonModule: true,
    module: ts.ModuleKind.NodeNext, target: ts.ScriptTarget.ES2023, jsx: ts.JsxEmit.ReactJSX, types: [],
  });
  const errors = ts.getPreEmitDiagnostics(program);
  assert.equal(errors.length, 0, errors.map((error) => ts.flattenDiagnosticMessageText(error.messageText, "\n")).join("\n"));
}

async function render(page: Page, journey: Journey) {
  const byName = (control: keyof FormPlan["controls"], role?: "button", label?: string) => {
    const step = journey.find((item) => item.control === control)!;
    return page.getByRole(role ?? step.role, { name: label ?? step.name, exact: true })
      .and(page.locator("[data-story='" + step.story + "'][data-quint='" + step.quint + "']"));
  };
  const form = byName("Form");
  const input = byName("LabeledField");
  const action = byName("Button");
  const details = byName("Dialog", "button");
  const status = byName("Status");
  const calls = () => page.evaluate<number[]>("window.sent");
  const counts = () => page.evaluate<Record<string, number>>("window.commits");
  const focus = (item: typeof input) => item.evaluate((element) => element === document.activeElement);
  const update = (change: string) => page.evaluate("(() => {const p = window.payment, s = p.get(); " + change + "})()");
  await form.waitFor({ state: "visible" });
  for (const element of [form, input, details, action, status]) {
    assert.equal(await element.count(), 1);
    assert.ok(await element.evaluate((node) => node.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && node.getBoundingClientRect().width > 0));
  }
  assert.equal(await form.evaluate((node) => getComputedStyle(node).display), "grid");
  assert.equal(await status.getAttribute("aria-live"), "polite");
  assert.equal(await status.getAttribute("aria-atomic"), "true");
  await page.keyboard.press("Tab");
  assert.ok(await focus(input));
  await page.keyboard.press("Tab");
  assert.ok(await focus(details));
  await page.keyboard.press("Enter");
  const dialog = byName("Dialog");
  await dialog.waitFor({ state: "visible" });
  assert.ok(await dialog.evaluate((node) => node.contains(document.activeElement)));
  await page.keyboard.press("Tab");
  assert.ok(await dialog.evaluate((node) => node.contains(document.activeElement)));
  await page.keyboard.press("Shift+Tab");
  assert.ok(await dialog.evaluate((node) => node.contains(document.activeElement)));
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await page.waitForFunction(() => document.activeElement?.getAttribute("aria-haspopup") === "dialog");
  assert.ok(await focus(details));
  await page.keyboard.press("Tab");
  assert.ok(await focus(action));
  const initial = await counts();
  await update("p.update({...s, target: {...s.target}})");
  assert.deepEqual(await counts(), initial);
  await update("p.update({...s, access:{...s.access,role:'Staff'}}); document.querySelector('form').requestSubmit()");
  assert.ok(await action.isDisabled());
  assert.deepEqual(await calls(), []);
  const denied = await counts();
  assert.equal(denied.Button, initial.Button + 1);
  for (const key of ["LabeledField", "Dialog", "Status"]) assert.equal(denied[key], initial[key]);
  await update("p.update({...s, access:{...s.access,role:'Shopper'}})");
  assert.ok(await action.isEnabled());
  const enabled = await counts();
  await update("p.update({...s,form:{...s.form,phase:'Sending'}})");
  assert.equal(await action.getAttribute("aria-busy"), "true");
  assert.equal(await form.getAttribute("aria-busy"), "true");
  assert.ok(await action.isDisabled() && await input.isDisabled());
  assert.equal(await status.innerText(), "Sending payment");
  const pending = await counts();
  for (const key of ["LabeledField", "Button", "Status"]) assert.equal(pending[key], enabled[key] + 1);
  assert.equal(pending.Dialog, enabled.Dialog);
  await update("p.update({...s,form:{...s.form,phase:'Editing'}})");
  for (const value of ["", "0", "11", "1.1", "-5", "1e1", "06", "00", " 5", "5 ", "9007199254740992"]) {
    await input.fill(value);
    assert.ok(await action.isDisabled(), value);
    await input.press("Enter");
  }
  assert.deepEqual(await calls(), []);
  await input.fill("5");
  await input.press("Enter");
  assert.deepEqual(await calls(), [1]);
  await update("p.finish(1,1,0,'Lost')");
  const retry = byName("Button", "button", "Retry payment");
  assert.equal(await status.innerText(), "Check payment");
  await retry.click();
  await update("p.finish(1,1,1,'Acknowledged')");
  assert.equal(await status.innerText(), "Sending payment");
  await update("p.finish(1,2,1,'Denied')");
  assert.equal(await status.innerText(), "Payment declined");
  await action.evaluate((button) => { if (!(button instanceof HTMLButtonElement)) throw new Error("Expected submit button"); button.click(); button.click(); });
  assert.deepEqual(await calls(), [1, 2, 3]);
  await update("p.finish(1,3,2,'Acknowledged')");
  assert.equal(await status.innerText(), "Payment confirmed");
  await update("p.update({...s,target:{...s.target,paid:10}}); document.querySelector('form').requestSubmit()");
  assert.deepEqual(await calls(), [1, 2, 3]);
  assert.ok(await action.isDisabled());
  return { commits: { initial, denied, enabled, pending, final: await counts() }, tickets: await calls() };
}

function staleInputs(compile: Compile, ui: string, base: string) {
  const stale = /Checked form inputs changed/;
  const review = /checked source or dependency changed/;
  const replace = (file: string, edit: (text: string) => string, error: RegExp) => {
    const text = fs.readFileSync(file, "utf8");
    const changed = edit(text);
    assert.notEqual(text, changed);
    fs.writeFileSync(file, changed);
    assert.throws(() => compile(plan), error);
    fs.writeFileSync(file, text);
  };
  replace(path.join(base, plan.spec), (text) => text.replace("greater than 0 cents", "greater than 1 cents"), stale);
  replace(path.join(base, "spec/kinds/endpoint.md"), (text) => text.replace("e.method is Get", "e.method is Put"), stale);
  replace(path.join(ui, "tsconfig.json"), (text) => text.replace('"jsx":', '"paths":{"@repo/ui":["./src/checked.tsx"]},"jsx":'), /reviewed @repo/);
  replace(path.join(base, "tsconfig.base.json"), (text) => text.replace('"target":', '"paths":{"@repo/ui":["./packages/ui/src/checked.tsx"]},"target":'), /reviewed @repo/);
  replace(path.join(ui, "package.json"), (text) => text.replace("./src/index.ts", "./src/checked.tsx"), /reviewed @repo/);
  replace(path.join(ui, "src/index.ts"), (text) => text.replace('export * from "./checked.tsx";', "export const checkedForm = () => null;"), review);
  const renderer = path.join(ui, "src/checked.tsx");
  replace(renderer, (text) => text.replace('type="submit"', 'asChild type="submit"'), review);
  const dependency = path.join(ui, "src/lib/binding.ts");
  replace(dependency, (text) => text.replace("!story?.trim()", "false"), review);
  const external = path.join(base, "binding.ts");
  fs.renameSync(dependency, external);
  fs.symlinkSync(external, dependency);
  assert.throws(() => compile(plan), review);
  fs.unlinkSync(dependency);
  fs.renameSync(external, dependency);
  const duplicate = path.join(ui, "src/Other.tsx");
  fs.writeFileSync(duplicate, "export function Button() { return <button>Other</button>; }");
  assert.throws(() => compile(plan), /ambiguous/);
  fs.unlinkSync(duplicate);
  assert.equal(compile(plan).journey.length, 5);
}

function mutations(compile: Compile, ui: string) {
  const missing = structuredClone(plan);
  Reflect.deleteProperty(missing.controls, "Form");
  assert.throws(() => compile(missing), /Expected only/);
  for (const [key, value] of [["asChild", true], ["style", { opacity: 0 }], ["className", "hidden"], ["onClick", "submit"]]) {
    const bypass = structuredClone(plan);
    Object.assign(bypass.controls.Button, { [String(key)]: value });
    assert.throws(() => compile(bypass), /Expected only/);
  }
  const wrong = structuredClone(plan);
  wrong.controls.Form.rule = guard;
  assert.throws(() => compile(wrong), /exact story and rule/);
  const swapped = structuredClone(plan);
  swapped.controls.Form.quint = "paymentReady";
  assert.throws(() => compile(swapped), /Wrong generated signature/);
  const different = structuredClone(plan);
  different.controls.Button = { name: "Submit", quint: "submit", rule: "Only a non-empty draft can be submitted" };
  different.controls.Dialog = { name: "Details", quint: "canSubmit", rule: different.controls.Button.rule };
  assert.throws(() => compile(different), /ready rule must depend/);
  assert.throws(() => compile({ ...plan, story: "Story: Check out now" }), /exact story and rule/);
  assert.throws(() => compile({ ...plan, pending: "Unknown" }), /Invalid ticket/);
  const one = generator({ root: ui, cap: 1, out: path.join(ui, "generated", "limited") })();
  const required = one.index.components.filter((c) => c.checked);
  assert.deepEqual(required.map((c) => c.name).sort(), [
    "Alert", "Button", "Card", "Checkbox", "Dialog", "ErrorMessage", "Form", "LabeledField", "List", "ListItem", "Progress", "Status",
  ]);
  assert.deepEqual(Object.fromEntries(required.map((c) => [c.name, c.checked!.mandatory])), {
    Alert: ["Refused", "Refusal status"], Button: ["Disabled loading"], Card: ["Pending", "Failed", "Received"],
    Checkbox: ["Off", "On", "Off locked", "On locked"], Dialog: ["Open"], ErrorMessage: ["Failed"],
    Form: ["Busy locked"], LabeledField: ["Invalid locked"], List: ["Empty", "Populated"], ListItem: ["Pending", "Confirmed"],
    Progress: ["Unknown"], Status: ["Refused"],
  });
  for (const component of required) {
    for (const name of component.checked!.mandatory) {
      assert.ok(component.stories.some((story) => story.name.toLowerCase() === name.toLowerCase()), component.name + ": " + name);
    }
  }
}

export async function checkedJourney(project: string, extensions?: { prepareRegions: typeof prepareRegions; renderRegions: typeof renderRegions }) {
  const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "checked-controls-")));
  try {
    const { ui, design } = fixture(base, project);
    const api = createRequire(path.join(ui, "package.json")).resolve("vibestack/stories/controls");
    const installed: { checkedForms: typeof checkedForms; checkedRegistry: typeof checkedRegistry; checkedRegion: typeof checkedRegion } = await import(pathToFileURL(api).href);
    const endpoint = path.resolve(path.dirname(api), "../std/kinds/endpoint.md");
    fs.cpSync(endpoint, path.join(base, "spec/kinds/endpoint.md"));
    const model = path.join(ui, "model");
    const compile = await installed.checkedForms(base, ui, model);
    const { journey, source, modules } = compile(plan);
    const described = compile({ ...plan, details: (rule) => {
      assert.equal(rule.id, "checkout.payment");
      rule.guard = "mutated";
      return "Derived details";
    } });
    assert.match(described.source, /"Derived details"/);
    assert.equal(compile(plan).source, source);
    assert.throws(() => compile({ ...plan, details: () => " " }), /Missing form description/);
    assert.throws(() => compile({ ...plan, details: () => "test", story: "Story: Cancel" }), /one controlled rule/);
    mutations(compile, ui);
    staleInputs(compile, ui, base);
    assert.equal(journey.length, 5);
    fs.mkdirSync(model);
    for (const [file, text] of modules) fs.writeFileSync(path.join(model, file), text);
    fs.writeFileSync(path.join(model, "presenter.ts"), source);
    const mount = path.join(ui, "mount.tsx");
    const marks = () => readStoryMarkup(ui, []).bindings.filter((mark) => mark.file === "model/presenter.ts");
    for (const replacement of ["<div hidden><Form /></div>", "false && <Form />", "<div />", '<Form className="override" />']) {
      fs.writeFileSync(mount, entry.replace("<Form />", replacement));
      assert.deepEqual(marks(), []);
    }
    fs.writeFileSync(mount, entry.replace("const Form = payment.Form;", "const Form = () => <div />;"));
    assert.deepEqual(marks(), []);
    fs.writeFileSync(mount, entry);
    assert.deepEqual(marks().map(({ id, quint }) => [id, quint]), journey.map(({ story, quint }) => [story, quint]));
    fs.renameSync(path.join(model, "presenter.ts"), path.join(model, "detached.ts"));
    assert.deepEqual(marks(), []);
    fs.renameSync(path.join(model, "detached.ts"), path.join(model, "presenter.ts"));
    fs.writeFileSync(path.join(ui, "preview.css"), '@import "../design-system/generated/theme.css";\n@import "./styles.css";');
    fs.writeFileSync(path.join(ui, "index.html"), '<link rel="stylesheet" href="./preview.css"><main></main><script type="module" src="./mount.tsx"></script>');
    const regions = extensions?.prepareRegions(project, ui, installed);
    typecheck(path.join(ui, "mount.tsx"), ...(regions ? [regions.file] : []));
    const server = await createServer({
      root: ui, configFile: path.join(ui, "vite.config.ts"), logLevel: "error",
      resolve: { alias: { "@vibestack/design-system/tokens.json": path.join(design, "tokens.json") } },
      server: { host: "127.0.0.1", port: 0, fs: { allow: [base, project] } },
    });
    try {
      await server.listen();
      const browser = await chromium.launch({ executablePath: chromium.executablePath() });
      try {
        const page = await browser.newPage();
        page.setDefaultTimeout(8000);
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        await page.goto(server.resolvedUrls!.local[0]);
        const results = await render(page, journey);
        const observed = regions && extensions ? await extensions.renderRegions(page, regions) : undefined;
        assert.deepEqual(errors, []);
        return { journey, source, ...results, registry: regions?.registry, list: regions?.todos, reply: regions?.response, observed };
      } finally { await browser.close(); }
    } finally { await server.close(); }
  } finally { fs.rmSync(base, { recursive: true, force: true }); }
}
