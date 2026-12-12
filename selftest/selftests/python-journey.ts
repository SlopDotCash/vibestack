import assert from "node:assert/strict";
import type { Page } from "playwright";

const actions = {
  startTraining: 'spec/model.md, "Story: Train the micro-transformer"',
  saveCheckpoint: 'spec/model.md, "Story: Save and load verified checkpoints"',
  startGeneration: 'spec/chat.md, "Story: Stream a bounded chat generation"',
  resetChat: 'spec/chat.md, "Story: Cancel generation or reset the chat session"',
};

async function controls(page: Page) {
  const action = (name: keyof typeof actions) => page.locator(`[data-quint="${name}"]`);
  for (const [name, story] of Object.entries(actions)) {
    const control = page.locator(`[data-quint="${name}"]`);
    await control.waitFor();
    assert.equal(await control.getAttribute("data-story"), story);
  }
  const train = action("startTraining");
  const save = action("saveCheckpoint");
  const reset = action("resetChat");
  const chat = action("startGeneration");
  const prompt = chat.getByRole("textbox");
  const send = chat.getByRole("button", { name: /^Send/ });
  assert.match(await train.innerText(), /train 5 steps/i);
  assert.match(await save.innerText(), /save checkpoint/i);
  assert.equal(await reset.innerText(), "Reset");
  assert.ok(await train.isEnabled());
  assert.ok(await save.isDisabled());
  assert.ok(await send.isDisabled());
  return { train, save, prompt, send, reset };
}

export async function pythonPrototype(page: Page) {
  const { train, save, prompt, send, reset } = await controls(page);
  assert.equal(await page.locator("#phase").innerText(), "Untrained");
  await train.click();
  assert.equal(await page.locator("#phase").innerText(), "Ready");
  assert.match(await page.locator("#loss").innerText(), /^5 steps/);
  assert.ok(await train.isDisabled());
  await save.click();
  assert.match(await page.locator("#checkpoint").innerText(), /Step 5/);
  assert.ok(await save.isDisabled());
  await send.click();
  const messages = page.locator("#messages");
  assert.ok((await messages.innerText()).includes(await prompt.inputValue()));
  assert.match(await messages.innerText(), /NanoLoom · .+/);
  assert.ok(await send.isDisabled());
  await reset.click();
  assert.match(await messages.innerText(), /Model ready/);
  assert.match(await page.locator("output").innerText(), /0\/32/);
  assert.ok(await send.isEnabled());
}

export async function pythonJourney(page: Page) {
  const { train, save, prompt, send, reset } = await controls(page);
  const post = (path: string, data?: object) => page.request.post(new URL(path, page.url()).href, { data });
  const status = page.getByRole("status");
  const phase = page.locator("#model-phase");
  const chat = page.locator("#transcript");
  const kv = page.locator("#kv-cache");
  await chat.getByText(/Train the model first/).waitFor();
  assert.equal(await phase.innerText(), "Untrained");
  await prompt.fill("what proves safety");
  assert.ok(await send.isDisabled());
  assert.equal((await post("/api/checkpoints/save")).status(), 403);
  const blocked = await page.request.post(new URL("/api/checkpoints/save", page.url()).href, {
    headers: { "X-Actor-Role": "Trainer" },
  });
  assert.equal(blocked.status(), 409);
  assert.equal((await post("/api/chat/stream", { prompt: "not ready" })).status(), 409);

  await train.click();
  await status.filter({ hasText: "Training complete at step 5." }).waitFor();
  await page.locator('#model-phase[data-phase="Ready"]').waitFor();
  assert.equal(await page.locator("#step-count").innerText(), "Steps: 5");
  assert.equal((await page.locator("#loss-line").getAttribute("points"))?.split(" ").length, 5);
  await save.click();
  await page.getByText("Step 5 (verified SHA-256)").waitFor();
  assert.match(await status.innerText(), /^Saved step 5 \([a-f0-9]{12}/);

  await prompt.fill("   ");
  assert.ok(await send.isDisabled());
  await prompt.fill("what proves safety");
  const [response] = await Promise.all([page.waitForResponse("**/api/chat/stream"), send.click()]);
  assert.equal(response.status(), 200);
  const events = await response.text();
  const tokens = events.match(/^event: token$/gm)?.length ?? 0;
  assert.ok(tokens > 0 && tokens <= 16);
  assert.equal(events.match(/^event: done$/gm)?.length, 1);
  await chat.locator(".assistant").waitFor();
  assert.equal(await chat.locator(".user").innerText(), "what proves safety");
  assert.ok((await chat.locator(".assistant").innerText()).trim());
  assert.match(await kv.innerText(), /^KV: (?:[1-9]|[12]\d|3[0-2])\/32$/);
  assert.equal(await status.innerText(), "Stream complete.");

  const active = await post("/api/chat/events", { type: "startGeneration", promptTokens: 2, maxTokens: 4 });
  assert.equal(active.status(), 200);
  await prompt.fill("second stream");
  await send.click();
  await status.filter({ hasText: /Chat refused/ }).waitFor();
  assert.equal(await chat.locator(".user").count(), 1);
  await reset.click();
  await status.filter({ hasText: "Reset refused (409)" }).waitFor();
  assert.equal((await post("/api/chat/cancel")).status(), 200);
  assert.equal((await post("/api/chat/cancel")).status(), 409);
  await reset.click();
  await chat.getByText(/Model ready/).waitFor();
  assert.equal(await chat.locator(".msg").count(), 0);
  assert.equal(await kv.innerText(), "KV: 0/32");
  assert.equal(await status.innerText(), "Chat session reset.");
}
