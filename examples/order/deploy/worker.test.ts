import path from "node:path";
import type { Providers } from "@alchemy.run/cloudflare/Providers";
import * as Test from "@alchemy.run/test/Vitest";
import { expect } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as HttpBody from "effect/http/HttpBody";
import * as HttpClient from "effect/http/HttpClient";
import * as Redacted from "effect/Redacted";
import { chromium } from "playwright";
import { resolveStage, workerOnlyProviders } from "vibestack/alchemy";
import Stack from "../alchemy.run.ts";
import {
  CorruptStateError,
  authenticateOrderSender,
  parseOrderEventRowsStrict,
  parseStoredOrderLogStrict,
} from "./lib.ts";

const stage = resolveStage({ mode: "test", cwd: path.resolve(import.meta.dirname, "..") }).stage;
const providers = await workerOnlyProviders<Providers>({ from: import.meta.url });

const { test, beforeAll, afterAll, deploy, destroy } = Test.make({
  providers,
  dev: true,
  sidecar: false,
  stage,
});

const stack = beforeAll(deploy(Stack));
afterAll(destroy(Stack));

// spec/index.md, "Story: Reach the shop over HTTP"
test(
  "serves inspector page and health check with security headers in local workerd",
  Effect.gen(function* () {
    const { url } = yield* stack;
    expect(url).toMatch(/^http:\/\/(?:localhost|127\.0\.0\.1):/);
    const page = yield* HttpClient.get(url);
    expect(page.status).toBe(200);
    expect(page.headers["x-content-type-options"]).toBe("nosniff");
    expect(page.headers["x-frame-options"]).toBe("DENY");
    expect(yield* page.text).toContain("Vibestack Order Example");
    const checkout = yield* HttpClient.get(`${url.replace(/\/$/, "")}/checkout/`);
    expect(checkout.status).toBe(200);
    expect(yield* checkout.text).toContain("Order checkout");
    const health = yield* HttpClient.get(`${url}/api/health`);
    expect(health.status).toBe(200);
    expect(health.headers["x-content-type-options"]).toBe("nosniff");
    expect(yield* health.json).toEqual({ ok: true, example: "order" });
    const badEncoded = yield* HttpClient.get(`${url}/api/orders/%E0%A4%A`);
    expect(badEncoded.status).toBe(400);
    yield* badEncoded.text;
  }),
);

// spec/index.md, "Story: Check out"
test(
  "the primary Pay button refuses 0 and 7 cents and accepts a 5 cent partial payment with 6 cents due",
  Effect.gen(function* () {
    const { url, senderTokens } = yield* stack;
    const base = url.replace(/\/$/, "");
    expect(base).toMatch(/^http:\/\/(?:localhost|127\.0\.0\.1):\d+$/);
    const id = `checkout-${crypto.randomUUID()}`;
    const endpoint = `${base}/api/orders/${id}`;
    yield* Effect.promise(async () => {
      const browser = await chromium.launch();
      try {
        const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
        const story = (quint: string, name = "Check out") =>
          page.locator(`[data-story='spec/index.md, "Story: ${name}"'][data-quint="${quint}"]`);
        const button = (quint: string, label: string, name?: string) =>
          page.getByRole("button", { name: label, exact: true }).and(story(quint, name));
        const summary = (paid: number) => page.getByText(`Payment pending · ${paid}¢ paid · ${10 - paid}¢ due`, { exact: true })
          .and(story("readRoute", "Reach the shop over HTTP")).waitFor();
        const amounts: unknown[] = [];
        page.on("request", (request) => {
          if (request.url() === endpoint + "/pay") amounts.push(request.postDataJSON());
        });
        await page.goto(`${base}/checkout/?order=${id}`);
        const signIn = story("paymentAccessAllowed");
        await signIn.getByLabel("Sign-in token", { exact: true }).fill(Redacted.value(senderTokens.Shopper));
        await signIn.getByRole("button", { name: "Sign in", exact: true }).click();
        // spec/index.md, "Story: Fill a draft"
        const add = button("addItem", "Add one", "Fill a draft");
        for (const units of [1, 2]) {
          await add.click();
          await page.getByText(`${units} ${units === 1 ? "item" : "items"} × 5¢`, { exact: true }).waitFor();
        }
        await button("submit", "Submit order").click();
        await summary(0);
        const field = page.getByRole("textbox", { name: "Amount in cents", exact: true }).and(story("paymentReady"));
        const pay = button("pay", "Pay");
        const form = page.getByRole("form", { name: "Payment", exact: true }).and(story("beginPayment"));
        const status = page.getByRole("status", { name: "Payment status", exact: true }).and(story("finishPayment"));
        await form.waitFor();
        await button("canPay", "Payment details").press("Enter");
        const help = page.getByRole("dialog", { name: "Payment details", exact: true }).and(story("canPay"));
        await help.waitFor();
        await page.keyboard.press("Escape");
        await help.waitFor({ state: "hidden" });
        await field.fill("4");
        await field.press("Enter");
        await summary(4);
        for (const refused of ["0", "7"]) {
          await field.fill(refused);
          expect(await pay.isDisabled()).toBe(true);
          await field.press("Enter");
        }
        await field.fill("5");
        const classes = await pay.evaluate((element) => Array.from(element.classList));
        expect(classes).toEqual(expect.arrayContaining(["bg-primary", "text-primary-foreground"]));
        expect(classes).not.toContain("bg-background");
        await pay.click();
        await summary(9);
        expect(await status.innerText()).toBe("Payment confirmed");
        expect(amounts).toEqual([{ amount: 4 }, { amount: 5 }]);
      } finally {
        await browser.close();
      }
    });
    const observed = yield* HttpClient.get(endpoint);
    expect(observed.status).toBe(200);
    expect(yield* observed.json).toMatchObject({
      order: { status: "Pending", units: 2, due: 10, paid: 9 },
      balance: 1,
      log: [
        { event: { type: "addItem", qty: 1 } },
        { event: { type: "addItem", qty: 1 } },
        { event: { type: "submit" } },
        { event: { type: "pay", amount: 4 } },
        { event: { type: "pay", amount: 5 } },
      ],
    });
  }),
);

// spec/index.md, "Story: Check out"
test(
  "two concurrent retries after a lost partial payment leave one payment in the durable log",
  Effect.gen(function* () {
    const { url, senderTokens } = yield* stack;
    const order = `${url.replace(/\/$/, "")}/api/orders/retry-${crypto.randomUUID()}`;
    const send = (step: string, body: unknown, key: string = crypto.randomUUID()) =>
      HttpClient.post(`${order}/${step}`, {
        headers: { authorization: `Bearer ${Redacted.value(senderTokens.Shopper)}`, "idempotency-key": key },
        body: HttpBody.jsonUnsafe(body),
      });
    for (const response of [yield* send("addItem", { qty: 2 }), yield* send("submit", {}), yield* send("pay", { amount: 4 })]) {
      expect(response.status).toBe(200);
      yield* response.text;
    }
    const key = crypto.randomUUID();
    const pay = send("pay", { amount: 2 }, key);
    const lost = yield* pay;
    expect(lost.status).toBe(200);
    yield* lost.text;
    const retries = yield* Effect.all([pay, pay], { concurrency: "unbounded" });
    for (const reply of [...retries, yield* HttpClient.get(order)]) {
      expect(reply.status).toBe(200);
      expect(yield* reply.json).toMatchObject({
        order: { units: 2, due: 10, paid: 6, status: "Pending" },
        balance: 4,
        log: [
          { event: { type: "addItem", qty: 2 } },
          { event: { type: "submit" } },
          { event: { type: "pay", amount: 4 } },
          { event: { type: "pay", amount: 2 } },
        ],
      });
    }
  }),
);

// spec/index.md, "Story: Check out"
test(
  "persists verified order transitions and rejects overpayment in SQLite DO",
  Effect.gen(function* () {
    const { url, senderTokens } = yield* stack;
    const base = url.replace(/\/$/, "");
    const id = `order-${Date.now()}`;

    const post = (step: string, body: unknown, headers: Record<string, string> = {}) =>
      HttpClient.post(`${base}/api/orders/${id}/${step}`, { body: HttpBody.jsonUnsafe(body), headers });
    const send = ({ type, ...carried }: { type: string; [field: string]: unknown }, by: keyof typeof senderTokens, key: string = crypto.randomUUID()) =>
      post(type, carried, { authorization: `Bearer ${Redacted.value(senderTokens[by])}`, ...(type === "pay" ? { "idempotency-key": key } : {}) });

    const unsigned = yield* post("addItem", { qty: 3 });
    expect(unsigned.status).toBe(401);
    yield* unsigned.text;
    const existing = `${base}/api/orders/${id}`;
    const anonymous = yield* HttpClient.get(existing);
    expect(anonymous.status).toBe(200);
    expect(anonymous.headers["x-order-role"]).toBeUndefined();
    yield* anonymous.text;
    const signed = yield* HttpClient.get(existing, { headers: { authorization: `Bearer ${Redacted.value(senderTokens.Shopper)}` } });
    expect(signed.headers["x-order-role"]).toBe("Shopper");
    yield* signed.text;
    const forged = yield* post("addItem", { qty: 3 }, { authorization: "Bearer forged" });
    expect(forged.status).toBe(401);
    yield* forged.text;
    const noRoute = yield* send({ type: "events" }, "Shopper");
    expect(noRoute.status).toBe(404);
    yield* noRoute.text;
    const otherMethod = yield* HttpClient.get(`${base}/api/orders/${id}/addItem`);
    expect(otherMethod.status).toBe(405);
    expect(otherMethod.headers.allow).toBe("POST");
    yield* otherMethod.text;
    const wrongContentType = yield* HttpClient.post(`${base}/api/orders/${id}/addItem`, {
      body: HttpBody.text("plain"),
      headers: { authorization: `Bearer ${Redacted.value(senderTokens.Shopper)}` },
    });
    expect(wrongContentType.status).toBe(415);
    yield* wrongContentType.text;
    const bodySender = yield* post(
      "addItem",
      { qty: 3, by: "Staff" },
      { authorization: `Bearer ${Redacted.value(senderTokens.Shopper)}` },
    );
    expect(bodySender.status).toBe(400);
    expect(yield* bodySender.json).toMatchObject({ ok: false, error: "the sender comes from sign-in, not from the body" });

    const raw = (step: string, text: string, by: keyof typeof senderTokens = "Shopper", key: string = crypto.randomUUID()) =>
      HttpClient.post(`${base}/api/orders/${id}/${step}`, {
        body: HttpBody.text(text, "application/json"),
        headers: { authorization: `Bearer ${Redacted.value(senderTokens[by])}`, "idempotency-key": key },
      });
    for (const text of ['{"qty":3.0000000000000001}', '{"qty":3,"qty":3}', '{"qty":3,"type":"addItem"}', '{"qty":3,"ignored":0}']) {
      const bad = yield* raw("addItem", text);
      expect(bad.status).toBe(400);
      yield* bad.text;
    }

    const add = yield* send({ type: "addItem", qty: 3 }, "Shopper");
    expect(add.status).toBe(200);
    expect(yield* add.json).toMatchObject({
      ok: true,
      order: { status: "Draft", units: 3, due: 15, paid: 0 },
      balance: 15,
    });

    const overflow = yield* raw("addItem", '{"qty":9007199254740991}');
    expect(overflow.status).toBe(409);
    expect(yield* overflow.json).toMatchObject({ order: { units: 3, due: 15 } });
    const submit = yield* send({ type: "submit" }, "Shopper");
    expect(submit.status).toBe(200);
    yield* submit.text;

    // spec/index.md, "Story: Check out"
    for (const text of ['{"amount":5.99999999999999999}', '{"amount":6,"amount":6}', '{"amount":6,"\\u0061mount":6}',
      '{"amount":6.5}', '{"amount":9007199254740992}', '{"amount":1e500}', '{"amount":"6"}', '{"amount":6',
      '{"amount":6,"by":"Shopper"}', '{"amount":6,"extra":0}', '{"amount":6,"type":"pay"}', '[]', 'null', '\uFEFF{"amount":6}']) {
      const bad = yield* raw("pay", text);
      expect(bad.status).toBe(400);
      yield* bad.text;
    }
    for (const [text, status] of [['{"amount":0}', 409], ['{"amount":9007199254740991}', 409], [" ".repeat(16384) + '{"amount":6}', 413]] as const) {
      const bad = yield* raw("pay", text);
      expect(bad.status).toBe(status);
      yield* bad.text;
    }
    const denied = yield* raw("pay", '{"amount":6}', "Staff");
    expect(denied.status).toBe(403);
    yield* denied.text;

    const shopperHold = yield* send({ type: "hold" }, "Shopper");
    expect(shopperHold.status).toBe(403);
    expect(yield* shopperHold.json).toMatchObject({ ok: false, error: "/api/orders/:id/hold is sent as Staff" });

    const hold = yield* send({ type: "hold" }, "Staff");
    expect(hold.status).toBe(200);
    expect(yield* hold.json).toMatchObject({
      ok: true,
      order: { status: "OnHold", units: 3, due: 15, paid: 0 },
      balance: 15,
    });

    const deniedKey = crypto.randomUUID();
    const payWhileHeld = yield* send({ type: "pay", amount: 5 }, "Shopper", deniedKey);
    expect(payWhileHeld.status).toBe(409);
    yield* payWhileHeld.text;

    const release = yield* send({ type: "release" }, "Staff");
    expect(release.status).toBe(200);
    yield* release.text;
    const replayDenied = yield* send({ type: "pay", amount: 5 }, "Shopper", deniedKey);
    expect(replayDenied.status).toBe(409);
    expect(yield* replayDenied.json).toMatchObject({ order: { status: "Pending", paid: 0 } });
    const noKey = yield* post("pay", { amount: 5 }, { authorization: `Bearer ${Redacted.value(senderTokens.Shopper)}` });
    expect(noKey.status).toBe(400);
    yield* noKey.text;
    for (const invalid of ["short", "too long".repeat(20), "bad!character.000"]) {
      const badKey = yield* send({ type: "pay", amount: 5 }, "Shopper", invalid);
      expect(badKey.status).toBe(400);
      yield* badKey.text;
    }

    const overpay = yield* send({ type: "pay", amount: 20 }, "Shopper");
    expect(overpay.status).toBe(409);
    yield* overpay.text;

    const completedKey = crypto.randomUUID();
    const payFull = yield* raw("pay", '{"amount":150.00e-1}', "Shopper", completedKey);
    expect(payFull.status).toBe(200);
    expect(yield* payFull.json).toMatchObject({
      ok: true,
      order: { status: "Paid", units: 3, due: 15, paid: 15 },
      balance: 0,
    });

    const repeated = yield* send({ type: "pay", amount: 15 }, "Shopper", completedKey);
    expect(repeated.status).toBe(200);
    const receipt = yield* repeated.text;
    expect(receipt).not.toContain(completedKey);
    expect(receipt).not.toContain(Redacted.value(senderTokens.Shopper));
    expect(JSON.parse(receipt).log.filter((sent: { event: { type: string } }) => sent.event.type === "pay")).toHaveLength(1);
    const conflict = yield* send({ type: "pay", amount: 14 }, "Shopper", completedKey);
    expect(conflict.status).toBe(409);
    yield* conflict.text;
    const persisted = yield* HttpClient.get(`${base}/api/orders/${id}`);
    expect(persisted.status).toBe(200);
    expect(yield* persisted.json).toMatchObject({
      id,
      order: { status: "Paid", units: 3, due: 15, paid: 15 },
      balance: 0,
    });

    const deleteNormal = yield* HttpClient.del(`${base}/api/orders/${id}`, {
      headers: { authorization: `Bearer ${Redacted.value(senderTokens.Staff)}` },
    });
    expect(deleteNormal.status).toBe(403);
    yield* deleteNormal.text;

    const smokeId = `smoke-${Date.now()}`;
    const smokeAdd = yield* HttpClient.post(`${base}/api/orders/${smokeId}/addItem`, {
      body: HttpBody.jsonUnsafe({ qty: 1 }),
      headers: { authorization: `Bearer ${Redacted.value(senderTokens.Shopper)}` },
    });
    expect(smokeAdd.status).toBe(200);
    yield* smokeAdd.text;
    const purged = yield* HttpClient.del(`${base}/api/orders/${smokeId}`, {
      headers: { authorization: `Bearer ${Redacted.value(senderTokens.Shopper)}` },
    });
    expect(purged.status).toBe(200);
    yield* purged.text;
    const afterPurge = yield* HttpClient.get(`${base}/api/orders/${smokeId}`);
    expect(afterPurge.status).toBe(200);
    expect(yield* afterPurge.json).toMatchObject({
      id: smokeId,
      order: { status: "Draft", units: 0, due: 0, paid: 0 },
      balance: 0,
      log: [],
    });
  }),
);

test(
  'fails closed on corrupt persisted order logs and refreshes rotated SENDER_TOKENS (spec/index.md, "Story: Check out")',
  Effect.gen(function* () {
    expect(() => parseOrderEventRowsStrict([{ event: "{not-json", by_role: "Shopper" }])).toThrow(CorruptStateError);
    for (const event of ['{"type":"pay","amount":5.0000000000000001}', '{"type":"pay","amount":5,"amount":4}']) {
      expect(() => parseOrderEventRowsStrict([{ event, by_role: "Shopper" }])).toThrow(CorruptStateError);
    }
    expect(() => parseOrderEventRowsStrict([{ event: JSON.stringify({ type: "bogus" }), by_role: "Shopper" }])).toThrow(
      CorruptStateError,
    );
    expect(() => parseStoredOrderLogStrict({ not: "an array" })).toThrow(CorruptStateError);
    expect(() => parseStoredOrderLogStrict([{ event: { type: "submit" }, by: "Stranger" }])).toThrow(CorruptStateError);

    const malformed = yield* Effect.promise(() => authenticateOrderSender("{bad", "Bearer x"));
    expect(malformed).toMatchObject({ ok: false, status: 500 });
    const duplicate = yield* Effect.promise(() => authenticateOrderSender('{"x":"Shopper","x":"Staff"}', "Bearer x"));
    expect(duplicate).toMatchObject({ ok: false, status: 500 });

    const first = yield* Effect.promise(() =>
      authenticateOrderSender(JSON.stringify({ "tok-a": "Shopper" }), "Bearer tok-a"),
    );
    expect(first).toEqual({ ok: true, role: "Shopper" });

    const rotatedOld = yield* Effect.promise(() =>
      authenticateOrderSender(JSON.stringify({ "tok-b": "Staff" }), "Bearer tok-a"),
    );
    expect(rotatedOld).toMatchObject({ ok: false, status: 401 });

    const rotatedNew = yield* Effect.promise(() =>
      authenticateOrderSender(JSON.stringify({ "tok-b": "Staff" }), "Bearer tok-b"),
    );
    expect(rotatedNew).toEqual({ ok: true, role: "Staff" });
  }),
);
