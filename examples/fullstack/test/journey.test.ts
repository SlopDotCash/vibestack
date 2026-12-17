import { Effect, ManagedRuntime } from "effect";
import { HttpServer } from "effect/http/HttpServer";
import { chromium, type Locator } from "playwright";
import { expect, it } from "vitest";
import { Served } from "./served.vibe";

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
  const app = ManagedRuntime.make(Served);
  const browser = await chromium.launch({ channel: "chromium" });
  try {
    const { address } = await app.runPromise(Effect.service(HttpServer));
    if (!("port" in address)) throw new Error("Expected an HTTP listener");
    const url = `http://127.0.0.1:${address.port}`;
    const a = await browser.newPage();
    const b = await browser.newPage();
    await Promise.all([a.goto(url), b.goto(url)]);
    const online = a.getByRole("button", { name: "Online" });
    const setOnline = async (next: boolean) => {
      await binding(online, edit, next ? "goOnline" : "goOffline");
      await online.click();
      await expect.poll(() => online.getAttribute("aria-pressed")).toBe(String(next));
    };
    const title = a.getByRole("textbox", { name: "New to-do" });
    const add = a.getByRole("button", { name: "Add" });
    await binding(add, edit, "queue");
    await title.fill("   ");
    expect(await add.isDisabled()).toBe(true);
    await setOnline(false);
    await title.fill("Buy apples");
    await add.click();
    const todos = a.getByRole("list");
    const row = todos.getByRole("listitem");
    await binding(todos, edit, "visible");
    await binding(row, hear, "receiveAck");
    expect(await row.innerText()).toContain("Buy apples");
    expect(await row.getAttribute("aria-busy")).toBe("true");
    const snapshot = async () => (await a.request.get(url + "/api/snapshot")).json() as Promise<unknown>;
    expect(await snapshot()).toMatchObject({ version: 0, todos: [] });

    const reconnect = async () => {
      const [response] = await Promise.all([
        a.waitForResponse((r) => r.url() === url + "/api/events" && r.request().method() === "POST"),
        setOnline(true),
      ]);
      expect(response.status()).toBe(200);
      return response.json() as Promise<unknown>;
    };
    expect(await reconnect()).toMatchObject({ ok: true, seq: 1, version: 1, todos: [{ title: "Buy apples", done: false }] });
    await expect.poll(() => row.getAttribute("aria-busy")).toBe("false");
    const tick = b.getByRole("checkbox", { name: "Mark Buy apples done" });
    await binding(tick, list, "edit");
    await tick.click();
    await a.getByRole("checkbox", { name: "Mark Buy apples not done", checked: true }).waitFor();
    const rename = async (from: string, to: string) => {
      const button = a.getByRole("button", { name: `Rename ${from}` });
      await binding(button, list, "edit");
      await button.click();
      const input = a.getByRole("textbox", { name: `New title of ${from}` });
      await binding(input, list, "edit");
      await input.fill(to);
      await input.press("Enter");
      await a.getByRole("button", { name: `Rename ${to}` }).waitFor();
    };
    await rename("Buy apples", "Buy pears");
    const remove = b.getByRole("button", { name: "Remove Buy pears" });
    await binding(remove, list, "edit");
    await expect.poll(() => row.getAttribute("aria-busy")).toBe("false");

    // spec/client.md, "A client can catch up after editing, and can be told of a refusal"
    await setOnline(false);
    await rename("Buy pears", "Buy plums");
    expect(await row.getAttribute("aria-busy")).toBe("true");
    await remove.click();
    await expect.poll(snapshot).toMatchObject({ version: 4, todos: [{ title: "Buy pears", done: true, deleted: true }] });
    expect(await row.innerText()).toContain("Buy plums");
    expect(await reconnect()).toMatchObject({ ok: false, seq: 3, version: 4, todos: [{ title: "Buy pears", done: true, deleted: true }] });
    const refusal = a.getByRole("status", { name: "1 edit refused" });
    await binding(refusal, hear, "receiveRefusal");
    expect(await refusal.innerText()).toContain("1");
    expect(await row.count()).toBe(0);
    expect(await b.getByRole("listitem").count()).toBe(0);
    expect(await snapshot()).toMatchObject({ version: 4, todos: [{ title: "Buy pears", done: true, deleted: true }] });
  } finally {
    await browser.close();
    await app.dispose();
  }
});
