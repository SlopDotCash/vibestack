import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import type { Locator, Page } from "playwright";
import { checkedJourney } from "./checked-form.ts";
import type { checkedRegistry, checkedRegion } from "../../packages/vibestack/src/stories/controls.ts";

// spec/client.md, "Story: Edit the list in the browser"
// "Story: Keep a shared list of things to do"
// spec/client.md, "Story: Hear back from the server"
const server = {
  spec: "spec/client.md", story: "Story: Hear back from the server",
  rule: "The client hears answers and other people's changes only while online",
};
const list = {
  region: "list",
  controls: {
    List: {
      name: "To-dos", spec: "spec/client.md", story: "Story: Edit the list in the browser", quint: "visible",
      rule: "The user sees the queued edits applied over the confirmed copy, in order",
    },
    ListItem: { ...server, name: "Task", quint: "receiveAck" },
    Checkbox: {
      name: "Mark", spec: "spec/todo.md", story: "Story: Keep a shared list of things to do", quint: "edit",
      rule: "Applying an edit changes only the to-do it names",
    },
    Alert: { ...server, name: "Sync", quint: "receiveRefusal" },
  },
} as const;

// spec/app/echo.md, "Story: Hear back"
const echo = {
  spec: "spec/app/echo.md", story: "Story: Hear back",
  rule: "The network loses or repeats a copy, or delivers it and the page hears the server's answer",
};
const reply = {
  region: "reply",
  controls: {
    Card: { ...echo, name: "Reply", quint: "deliver" },
    Progress: {
      ...echo, name: "Waiting for a reply", quint: "ask",
      rule: "The page says hello once a name is typed, and again while nothing is in flight and nothing was heard",
    },
    ErrorMessage: { ...echo, name: "Reply failed", quint: "lose" },
  },
} as const;

const rows = Array.from({ length: 8 }, (_, i) => ({
  id: String(i), title: "Task " + i, action: "Task " + i + (i % 2 ? " not done" : " done"),
  checked: !!(i & 1), pending: !!(i & 2), allowed: !!(i & 4),
}));

export function prepareRegions(project: string, ui: string, api: { checkedRegistry: typeof checkedRegistry; checkedRegion: typeof checkedRegion }) {
  const registry = api.checkedRegistry(ui);
  const owner = path.join(project, "examples/fullstack");
  const local = (file: string) => {
    const source = path.join(owner, file);
    assert.equal(fs.realpathSync(source), source);
    return fs.readFileSync(source, "utf8");
  };
  for (const file of ["lib/binding.ts", ...Object.keys(list.controls).map((name) => "components/" + name + ".tsx")]) {
    assert.equal(local("src/web/" + file), fs.readFileSync(path.join(ui, "src", file), "utf8"), file);
  }
  const digest = (file: string) => createHash("sha256").update(local(file)).digest("hex");
  assert.equal(digest("src/web/lib/cn.ts"), "e4f514c3ffc42279f08f4abf65556ca4f403935a48037370b279e9a6e61cb373");
  assert.equal(digest("tokens.json"), "279b2605bc2673286304e6a256bfb9658d7de36f33869dc2233f5c957f244f75");
  const pkg: { dependencies: Record<string, string> } = JSON.parse(local("package.json"));
  for (const name of ["@radix-ui/react-checkbox", "class-variance-authority", "clsx", "react", "react-dom", "tailwind-merge"]) {
    const versions = new Set(registry.versions.filter((dep) => dep.name === name).map((dep) => dep.version));
    assert.deepEqual([...versions], [pkg.dependencies[name]], name);
  }
  assert.deepEqual(registry.controls.find(({ control }) => control === "Alert")?.storyRoles, ["alert", "status"]);
  const todos = api.checkedRegion(owner, ui, list, registry.hash);
  const response = api.checkedRegion(path.join(project, "template"), ui, reply, registry.hash);
  const bad = (change: (plan: typeof list) => void, error: RegExp) => {
    const plan = structuredClone(list);
    change(plan);
    assert.throws(() => api.checkedRegion(owner, ui, plan, registry.hash), error);
  };
  bad((plan) => Reflect.deleteProperty(plan.controls, "Checkbox"), /Expected only/);
  for (const key of ["style", "className", "asChild", "onClick", "aria-disabled"]) {
    bad((plan) => Reflect.set(plan.controls.Checkbox, key, "hidden"), /Expected only/);
  }
  bad((plan) => Reflect.set(plan.controls.Checkbox, "name", "  "), /named story/);
  bad((plan) => Reflect.set(plan.controls.Checkbox, "quint", "visible"), /named story/);
  bad((plan) => Reflect.set(plan.controls.List, "story", server.story), /named story/);
  const changed = (file: string, edit: (source: string) => string, error: RegExp) => {
    const target = path.join(ui, file);
    const source = fs.readFileSync(target, "utf8");
    const update = edit(source);
    assert.notEqual(source, update);
    fs.writeFileSync(target, update);
    try { assert.throws(() => api.checkedRegion(owner, ui, list, registry.hash), error); }
    finally { fs.writeFileSync(target, source); }
  };
  changed("src/components/Checkbox.tsx", (s) => s.replace("size-4", "size-5"), /checked source or dependency changed/);
  changed("src/regions.tsx", (s) => s.replace("disabled={!allowed}", 'className="pointer-events-none"'), /checked source or dependency changed/);
  changed("styles.css", (s) => s + "\nbutton { opacity: 0; }\n", /registry changed/);
  const modules = path.join(ui, "node_modules");
  const original = fs.realpathSync(modules);
  assert.ok(fs.lstatSync(modules).isSymbolicLink());
  fs.unlinkSync(modules);
  fs.mkdirSync(modules);
  try {
    for (const name of fs.readdirSync(original)) {
      if (name.startsWith(".")) continue;
      const target = fs.realpathSync(path.join(original, name));
      if (name === "tailwind-merge") fs.cpSync(target, path.join(modules, name), { recursive: true });
      else fs.symlinkSync(target, path.join(modules, name), "dir");
    }
    assert.equal(api.checkedRegistry(ui).hash, registry.hash);
    changed("node_modules/tailwind-merge/package.json", (s) => s.replace(/"version":\s*"[^"]+"/, '"version":"0.0.0"'), /registry changed/);
    const pkg = path.join(modules, "tailwind-merge");
    const entry: { main: string } = JSON.parse(fs.readFileSync(path.join(pkg, "package.json"), "utf8"));
    const implementation = path.join(pkg, entry.main);
    assert.ok(fs.realpathSync(implementation).startsWith(pkg + path.sep));
    changed(path.relative(ui, implementation), (s) => s + "\n", /registry changed/);
  } finally {
    fs.rmSync(modules, { recursive: true });
    fs.symlinkSync(original, modules, "dir");
  }
  assert.equal(api.checkedRegistry(ui).hash, registry.hash);
  const file = path.join(ui, "regions.tsx");
  fs.writeFileSync(file, `
import { createRoot } from "react-dom/client";
import { checkedList, checkedReply } from "@repo/ui";
const calls: [string, boolean][] = [];
const list = ${JSON.stringify(todos.controls)};
const reply = ${JSON.stringify(response.controls)};
const Tasks = checkedList(list, (id, checked) => calls.push([id, checked]));
const Response = checkedReply(reply);
const rows = ${JSON.stringify(rows)};
let refused = 0;
for (const attempt of [
  () => checkedReply({ ...reply, Progress: { ...reply.Progress, name: " " } }),
  () => checkedList({ ...list, ListItem: { ...list.ListItem, requirement: "" } }, () => {}),
  () => Tasks({ ...{ className: "hidden" }, rows, refusal: null }),
  () => Tasks({ rows: [{ ...rows[0], ...{ allowed: "false" as unknown as boolean } }], refusal: null }),
  () => Response({ ...{ style: { display: "none" } }, state: "pending" }),
]) {
  try { attempt(); } catch { refused++; }
}
const root = createRoot(document.querySelector("main")!);
function show(state: "pending" | "failed" | "received") {
  root.render(<>
    <Tasks rows={state === "pending" ? [] : rows} refusal={state === "failed" ? "Change refused" : null} />
    {state === "pending" ? <Response state="pending" /> : <Response state={state} message={state === "failed" ? "Try again" : "Hello"} />}
  </>);
}
Object.assign(window, { show, calls, refused });
show("pending");
`);
  fs.writeFileSync(path.join(ui, "regions.html"), '<link rel="stylesheet" href="./preview.css"><main></main><script type="module" src="./regions.tsx"></script>');
  return { registry, todos, response, file };
}

async function visible(locator: Locator) {
  await locator.waitFor({ state: "visible" });
  return locator.evaluate((node) => {
    const box = node.getBoundingClientRect();
    return node.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && box.width > 0 && box.height > 0;
  });
}

export async function renderRegions(page: Page, evidence: ReturnType<typeof prepareRegions>) {
  await page.goto(new URL("/regions.html", page.url()).href);
  const bindings = { ...evidence.todos.controls, ...evidence.response.controls };
  function byName(control: keyof typeof bindings, suffix = "") {
    const { name, story, quint } = bindings[control];
    const role = evidence.registry.controls.find((c) => c.control === control)!.role;
    return page.getByRole(role, { name: name + suffix, exact: true })
      .and(page.locator("[data-story='" + story + "'][data-quint='" + quint + "']"));
  }
  const progress = byName("Progress");
  const tasks = byName("List");
  assert.ok(await visible(tasks));
  assert.equal(await tasks.getByRole("listitem").count(), 0);
  assert.equal(await page.evaluate("window.refused"), 5);
  assert.ok(await visible(byName("Card")));
  assert.ok(await visible(progress));
  assert.equal(await progress.getAttribute("aria-valuenow"), null);
  const animation = () => progress.locator(":scope > div").evaluate((node) => getComputedStyle(node).animationName);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  assert.notEqual(await animation(), "none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await animation(), "none");
  await page.evaluate("window.show('failed')");
  assert.ok(await visible(byName("ErrorMessage")));
  assert.equal(await byName("ErrorMessage").innerText(), "Try again");
  assert.equal(await progress.count(), 0);
  assert.ok(await visible(byName("Alert")));
  assert.equal(await byName("Alert").innerText(), "Change refused");
  assert.equal(await tasks.getByRole("listitem").count(), rows.length);
  const requests: [string, boolean][] = [];
  for (const row of rows) {
    const item = byName("ListItem", " " + row.title);
    const box = byName("Checkbox", " " + row.action);
    assert.ok(await visible(item));
    assert.equal(await item.getAttribute("aria-busy"), String(row.pending));
    assert.ok(await visible(box));
    assert.equal(await box.isChecked(), row.checked);
    assert.equal(await box.isDisabled(), !row.allowed);
    if (row.allowed) {
      await page.keyboard.press("Tab");
      assert.ok(await box.evaluate((node) => node === document.activeElement));
      await page.keyboard.press("Space");
      requests.push([row.id, !row.checked]);
    } else {
      assert.ok(await box.evaluate((node) => node instanceof HTMLButtonElement && node.disabled));
      await box.evaluate((node) => (node as HTMLElement).click());
    }
    assert.deepEqual(await page.evaluate("window.calls"), requests);
  }
  const style = await page.addStyleTag({ content: '[role="checkbox"] { opacity: 0 !important; }' });
  assert.equal(await visible(byName("Checkbox", " " + rows[0].action)), false);
  await style.evaluate((node) => node.parentNode!.removeChild(node));
  await page.evaluate("window.show('received')");
  await byName("ErrorMessage").waitFor({ state: "detached" });
  assert.equal(await byName("Alert").count(), 0);
  assert.equal(await byName("Card").innerText(), "Hello");
  return { requests, rows: rows.length };
}

export function checkedRegistryJourney(project: string) {
  return checkedJourney(project, { prepareRegions, renderRegions });
}

if (import.meta.main) test("the checked component registry binds each region in a browser", async () => {
  const result = await checkedRegistryJourney(path.resolve(import.meta.dirname, "../.."));
  assert.ok(result.registry);
  assert.equal(result.registry.controls.length, 12);
  assert.equal(result.registry.controls.flatMap((component) => component.stories).length, 20);
  assert.deepEqual(result.observed, { rows: 8, requests: [["4", true], ["5", false], ["6", true], ["7", false]] });
  assert.deepEqual(result.tickets, [1, 2, 3]);
});
