import { mkdtempDisposable } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { Effect, Layer, ManagedRuntime } from "effect";
import { HttpServer } from "effect/http/HttpServer";
import { chromium, type Locator } from "playwright";
import { expect, it } from "vitest";
import { savedIn, served } from "./served.vibe";

const edit = 'spec/client.md, "Story: Edit the list in the browser"';
const hear = 'spec/client.md, "Story: Hear back from the server"';
const list = 'spec/todo.md, "Story: Keep a shared list of things to do"';

async function binding(control: Locator, story: string, action: string) {
  await control.waitFor({ state: "visible" });
  expect(await control.getAttribute("data-story")).toBe(story);
  expect(await control.getAttribute("data-quint")).toBe(action);
}

// spec/client.md, "Story: Edit the list in the browser"; spec/client.md, "Story: Hear back from the server"
// spec/todo.md, "Story: Keep a shared list of things to do"; spec/system.md, "Story: Edit together, online or not"
it("queues edits offline, announces a refused rename, and converges with another browser", async () => {
  await using folder = await mkdtempDisposable(join(tmpdir(), "todo-journey-"));
  const file = join(folder.path, "todos.json");
  const app = ManagedRuntime.make(Layer.provideMerge(served(file), NodeServices.layer));
  const saved = () => app.runPromise(savedIn(file));
  const browser = await chromium.launch({ channel: "chromium" });
  try {
    const { address } = await app.runPromise(Effect.service(HttpServer));
    if (!("port" in address)) throw new Error("Expected an HTTP listener");
    const url = `http://127.0.0.1:${address.port}`;
    const a = await browser.newPage({ viewport: { width: 375, height: 812 } });
    const b = await browser.newPage();
    await Promise.all([a.goto(url), b.goto(url)]);
    const online = a.getByRole("button", { name: "Online" });
    const setOnline = async (next: boolean) => {
      await binding(online, edit, next ? "goOnline" : "goOffline");
      await online.press("Space");
      await expect.poll(() => online.getAttribute("aria-pressed")).toBe(String(next));
    };
    const title = a.getByRole("textbox", { name: "New to-do" });
    const add = a.getByRole("button", { name: "Add" });
    await binding(title, edit, "queue");
    await binding(add, edit, "queue");
    for (const blank of ["   ", "\u00a0", " \t\u00a0 "]) {
      await title.fill(blank);
      expect(await add.isDisabled()).toBe(true);
      expect(await title.getAttribute("aria-invalid")).toBe("true");
      await title.press("Enter");
      expect(await a.getByRole("listitem").count()).toBe(0);
    }
    await setOnline(false);
    await title.fill("\u00a0 Buy apples \u00a0");
    expect(await add.isEnabled()).toBe(true);
    await add.press("Enter");
    const todos = a.getByRole("list", { name: "To-dos", exact: true });
    const row = todos.getByRole("listitem");
    await binding(todos, edit, "visible");
    await binding(row, hear, "receiveAck");
    expect(await row.getAttribute("aria-label")).toBe("Task Buy apples");
    expect(await row.innerText()).toContain("Buy apples");
    expect(await row.innerText()).toContain("Pending");
    expect(await row.getAttribute("aria-busy")).toBe("true");
    const snapshot = async () => (await a.request.get(url + "/api/snapshot")).json() as Promise<unknown>;
    expect(await snapshot()).toMatchObject({ version: 0, todos: [] });
    expect(await saved()).toEqual({ version: 0, todos: [], log: [] });
    expect(await b.getByRole("listitem").count()).toBe(0);

    const dispatch = async (page: typeof a, act: () => Promise<void>) => {
      const [response] = await Promise.all([
        page.waitForResponse((r) => r.url() === url + "/api/events" && r.request().method() === "POST"),
        act(),
      ]);
      expect(response.status()).toBe(200);
      return { body: await response.json() as unknown, request: response.request().postDataJSON() as unknown };
    };
    const reconnect = () => dispatch(a, () => setOnline(true));
    const created = await reconnect();
    expect(created.body).toMatchObject({ ok: true, seq: 1, version: 1, todos: [{ title: "Buy apples", done: false }] });
    await expect.poll(() => row.getAttribute("aria-busy")).toBe("false");
    expect(await row.innerText()).not.toContain("Pending");
    // spec/server.md, "No request is answered twice"
    const first = await saved();
    expect(first.log).toEqual([{ client: expect.any(String), seq: 1, ok: true, op: { tag: "Create", id: expect.any(String), title: "Buy apples" } }]);
    const [{ client, op }] = first.log;
    const request = { type: "request", client, seq: 1, op };
    expect(created.request).toEqual(request);
    const replay = async (data: object) => {
      const reply = await a.request.post(url + "/api/events", { data });
      expect(reply.status()).toBe(200);
      return reply.json() as Promise<unknown>;
    };
    expect(await replay(request)).toEqual(created.body);
    expect(await replay({ ...request, op: { ...op, title: "Buy tea" } })).toMatchObject({ ok: false, seq: 1, version: 1, todos: first.todos });
    expect(await saved()).toEqual(first);
    const tick = b.getByRole("checkbox", { name: "Mark Buy apples done" });
    await binding(tick, list, "edit");
    await tick.click();
    await a.getByRole("checkbox", { name: "Mark Buy apples not done", checked: true }).waitFor();
    const rename = async (from: string, to: string) => {
      const button = a.getByRole("button", { name: `Rename ${from}` });
      await binding(button, list, "edit");
      await button.press("Enter");
      const input = a.getByRole("textbox", { name: `New title of ${from}` });
      await binding(input, list, "edit");
      await input.fill("\u00a0 ");
      expect(await input.getAttribute("aria-invalid")).toBe("true");
      await input.press("Enter");
      await button.waitFor();
      expect(await button.evaluate((node) => node === document.activeElement)).toBe(true);
      await button.press("Enter");
      await input.fill(` \u00a0${to}\u00a0 `);
      await input.press("Enter");
      await a.getByRole("button", { name: `Rename ${to}` }).waitFor();
    };
    await rename("Buy apples", "Buy pears");
    const remove = b.getByRole("button", { name: "Remove Buy pears" });
    await binding(remove, list, "edit");
    await expect.poll(() => row.getAttribute("aria-busy")).toBe("false");

    // spec/client.md, "A client can catch up after editing, and can be told of a refusal"
    await setOnline(false);
    const deletion = await dispatch(b, () => remove.click());
    expect(deletion.request).toMatchObject({ type: "request", seq: 2, op: { tag: "Remove", id: op.id } });
    expect(deletion.body).toMatchObject({ ok: true, seq: 2, version: 4 });
    await expect.poll(snapshot).toMatchObject({ version: 4, todos: [{ title: "Buy pears", done: true, deleted: true }] });
    const removed = await saved();
    expect(removed.log).toHaveLength(4);
    expect(removed.log.every((answer) => answer.ok)).toBe(true);
    await rename("Buy pears", "Buy plums");
    expect(await row.getAttribute("aria-busy")).toBe("true");
    expect(await row.innerText()).toContain("Pending");
    expect(await saved()).toEqual(removed);
    expect(await row.innerText()).toContain("Buy plums");
    const refused = await reconnect();
    expect(refused.body).toMatchObject({ ok: false, seq: 3, version: 4, todos: [{ title: "Buy pears", done: true, deleted: true }] });
    const refusal = a.getByRole("status", { name: "1 edit refused" });
    await binding(refusal, hear, "receiveRefusal");
    expect(await refusal.innerText()).toBe("1 edit refused.");
    // spec/server.md, "A new request whose edit does not make sense is refused, which is logged with its edit and changes nothing else"
    const conflict = { client, seq: 3, op: { tag: "Rename", id: op.id, title: "Buy plums" } };
    expect(refused.request).toEqual({ type: "request", ...conflict });
    const after = await saved();
    expect(after).toEqual({ ...removed, log: [...removed.log, { ...conflict, ok: false }] });
    expect(await replay({ type: "request", ...conflict })).toEqual(refused.body);
    expect(await saved()).toEqual(after);
    expect(await a.getByRole("status").allInnerTexts()).toEqual(["1 edit refused."]);
    expect(await row.count()).toBe(0);
    expect(await b.getByRole("listitem").count()).toBe(0);
    expect(await snapshot()).toMatchObject({ version: 4, todos: [{ title: "Buy pears", done: true, deleted: true }] });
  } finally {
    await browser.close();
    await app.dispose();
  }
});
