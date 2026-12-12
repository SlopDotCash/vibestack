import fs from "node:fs";
import path from "node:path";
import type { Providers } from "@alchemy.run/cloudflare/Providers";
import * as Test from "@alchemy.run/test/Vitest";
import { expect } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as HttpBody from "effect/http/HttpBody";
import * as HttpClient from "effect/http/HttpClient";
import * as Redacted from "effect/Redacted";
import { resolveStage, workerOnlyProviders } from "vibestack/alchemy";
import Stack from "../alchemy.run.ts";
import {
  CorruptStateError,
  authenticateDashboardSender,
  parseLegacyDashboardStrict,
  parseProjectsSqlStrict,
  parseTrackerSqlStrict,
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

// spec/tracker.md, "Story: Edit through the dashboard"
test(
  "serves inspector page, health check, validates room input, and requires auth on /api/state in local workerd",
  Effect.gen(function* () {
    const { url, senderTokens } = yield* stack;
    expect(url).toMatch(/^http:\/\/(?:localhost|127\.0\.0\.1):/);
    const page = yield* HttpClient.get(url);
    expect(page.status).toBe(200);
    expect(page.headers["x-content-type-options"]).toBe("nosniff");
    expect(page.headers["x-frame-options"]).toBe("DENY");
    expect(yield* page.text).toContain("Vibestack Dashboard Example");
    const health = yield* HttpClient.get(`${url}/api/health`);
    expect(health.status).toBe(200);
    expect(yield* health.json).toEqual({ ok: true, example: "dashboard" });
    const badRoom = yield* HttpClient.get(`${url}/api/state?room=${encodeURIComponent("../bad room")}`, {
      headers: { authorization: `Bearer ${Redacted.value(senderTokens.ana)}` },
    });
    expect(badRoom.status).toBe(400);
    yield* badRoom.text;
    const unauthState = yield* HttpClient.get(`${url}/api/state`);
    expect(unauthState.status).toBe(401);
    yield* unauthState.text;
  }),
);

test(
  'persists signed-in tracker and project transitions with strict per-role authorization and at-most-once notify dedupe (spec/tracker.md, "Only a project member can edit through the dashboard")',
  Effect.gen(function* () {
    const { url, senderTokens } = yield* stack;
    const base = url.replace(/\/$/, "");
    const room = `test-${Date.now()}`;
    const eventsUrl = `${base}/api/events?room=${encodeURIComponent(room)}`;
    const authHeader = (by: keyof typeof senderTokens) => ({
      authorization: `Bearer ${Redacted.value(senderTokens[by])}`,
    });
    const post = (body: unknown, headers: Record<string, string> = {}) =>
      HttpClient.post(eventsUrl, { body: HttpBody.jsonUnsafe(body), headers });
    const send = (by: keyof typeof senderTokens, body: unknown) =>
      post(body, authHeader(by));

    const wrongContentType = yield* HttpClient.post(eventsUrl, {
      body: HttpBody.text("plain"),
      headers: authHeader("ana"),
    });
    expect(wrongContentType.status).toBe(415);
    yield* wrongContentType.text;

    const clockProjectConnect = yield* send("clock", {
      target: "projects",
      event: { type: "connect", key: "hijack", sheet: "s-hijack", channel: "#hijack" },
    });
    expect(clockProjectConnect.status).toBe(403);
    yield* clockProjectConnect.text;

    const notifierProjectConnect = yield* send("notifier", {
      target: "projects",
      event: { type: "connect", key: "hijack", sheet: "s-hijack", channel: "#hijack" },
    });
    expect(notifierProjectConnect.status).toBe(403);
    yield* notifierProjectConnect.text;

    const sheetProjectConnect = yield* send("sheet", {
      target: "projects",
      event: { type: "connect", key: "hijack", sheet: "s-hijack", channel: "#hijack" },
    });
    expect(sheetProjectConnect.status).toBe(403);
    yield* sheetProjectConnect.text;

    // spec/projects.md, "Story: Connect a sheet as a project"
    const connect1 = yield* send("ana", {
      target: "projects",
      event: { type: "connect", key: "alpha", sheet: "sheet-1", channel: "#alpha" },
    });
    expect(connect1.status).toBe(200);
    yield* connect1.text;

    const clockDisconnect = yield* send("clock", {
      target: "projects",
      event: { type: "disconnect", key: "alpha" },
    });
    expect(clockDisconnect.status).toBe(403);
    yield* clockDisconnect.text;

    // spec/projects.md, "The admin screen never gives two projects the same channel"
    const conflict = yield* send("ana", {
      target: "projects",
      event: { type: "connect", key: "beta", sheet: "sheet-2", channel: "#alpha" },
    });
    expect(conflict.status).toBe(409);
    yield* conflict.text;

    const unsigned = yield* post({ event: { type: "create" } });
    expect(unsigned.status).toBe(401);
    yield* unsigned.text;
    const forged = yield* post({ event: { type: "create" } }, { authorization: "Bearer forged" });
    expect(forged.status).toBe(401);
    yield* forged.text;

    const impersonated = yield* send("clock", { event: { type: "create" }, by: "ana" });
    expect(impersonated.status).toBe(400);
    expect(yield* impersonated.json).toEqual({ ok: false, error: "the sender comes from sign-in, not from the body" });

    const clockCreate = yield* send("clock", { event: { type: "create" } });
    expect(clockCreate.status).toBe(409);
    yield* clockCreate.text;

    const create = yield* post(
      { event: { type: "create" } },
      { authorization: `bearer ${Redacted.value(senderTokens.ana)}` },
    );
    expect(create.status).toBe(200);
    yield* create.text;

    const clockHandDelete = yield* send("clock", { event: { type: "handDeleteTask", id: 1 } });
    expect(clockHandDelete.status).toBe(403);
    yield* clockHandDelete.text;

    const notifierHandDeleteOwner = yield* send("notifier", { event: { type: "handDeleteOwner", owner: "ana" } });
    expect(notifierHandDeleteOwner.status).toBe(403);
    yield* notifierHandDeleteOwner.text;

    const anaTick = yield* send("ana", { event: { type: "tick" } });
    expect(anaTick.status).toBe(403);
    yield* anaTick.text;

    const anaNotify = yield* send("ana", { event: { type: "notify" } });
    expect(anaNotify.status).toBe(403);
    yield* anaNotify.text;

    const assign = yield* send("ana", { event: { type: "addOwner", id: 1, owner: "ben" } });
    expect(assign.status).toBe(200);
    yield* assign.text;

    const status = yield* send("ana", { event: { type: "setStatus", id: 1, status: "Doing" } });
    expect(status.status).toBe(200);
    yield* status.text;

    for (let i = 0; i < 3; i += 1) {
      const tick = yield* send("clock", { event: { type: "tick" } });
      expect(tick.status).toBe(200);
      yield* tick.text;
    }

    const first = yield* send("notifier", { event: { type: "notify" } });
    expect(first.status).toBe(200);
    const firstJson = (yield* first.json) as { readonly out: readonly { readonly to: string; readonly by: string }[] };
    expect(firstJson.out.length).toBeGreaterThan(0);
    expect(firstJson.out.every((note) => note.to !== "ana" && note.by === "ana")).toBe(true);

    const second = yield* send("notifier", { event: { type: "notify" } });
    expect(second.status).toBe(200);
    const secondJson = (yield* second.json) as { readonly out: readonly unknown[] };
    expect(secondJson.out).toEqual([]);

    const stateRes = yield* HttpClient.get(`${base}/api/state?room=${encodeURIComponent(room)}`, {
      headers: authHeader("ana"),
    });
    expect(stateRes.status).toBe(200);
    const stateJson = (yield* stateRes.json) as {
      readonly tracker: {
        readonly tasks: readonly { readonly id: number; readonly status: string; readonly updatedBy: string }[];
        readonly sent: readonly unknown[];
      };
      readonly projects: { readonly entries: readonly { readonly key: string }[] };
    };
    expect(stateJson.tracker.tasks.map(({ id, status, updatedBy }) => ({ id, status, updatedBy }))).toEqual([
      { id: 1, status: "Doing", updatedBy: "ana" },
    ]);
    expect(stateJson.tracker.sent.length).toBe(firstJson.out.length);
    expect(stateJson.projects.entries.map((entry) => entry.key)).toEqual(["alpha"]);

    // spec/kernel.md, "Story: An ID is never issued twice"
    const broken = yield* send("sheet", { event: { type: "handAddParent", id: 1, other: 4 } });
    expect(broken.status).toBe(200);
    expect(yield* broken.json).toMatchObject({ ok: true, tracker: { tasks: [{ id: 1, parents: [4] }] } });
    const allocated = yield* send("ana", { event: { type: "create" } });
    expect(yield* allocated.json).toMatchObject({ ok: true, tracker: { lastId: 5 } });

    // spec/tracker.md, "Story: See what is wrong with the data"
    const fixed = yield* send("ana", { event: { type: "fix", index: 0 } });
    expect(yield* fixed.json).toMatchObject({ ok: true, tracker: { tasks: [{ id: 1, parents: [] }, { id: 5 }] } });
    const alreadyFixed = yield* send("ana", { event: { type: "fix", index: 0 } });
    expect(alreadyFixed.status).toBe(409);
    yield* alreadyFixed.text;

    const deleteNormal = yield* HttpClient.del(`${base}/api/state?room=${encodeURIComponent(room)}`, {
      headers: authHeader("ana"),
    });
    expect(deleteNormal.status).toBe(403);
    yield* deleteNormal.text;

    const smokeRoom = `smoke-${Date.now()}`;
    const smokeCreate = yield* HttpClient.post(`${base}/api/events?room=${encodeURIComponent(smokeRoom)}`, {
      body: HttpBody.jsonUnsafe({ event: { type: "create" } }),
      headers: authHeader("ana"),
    });
    expect(smokeCreate.status).toBe(200);
    yield* smokeCreate.text;
    const smokeDelete = yield* HttpClient.del(`${base}/api/state?room=${encodeURIComponent(smokeRoom)}`, {
      headers: authHeader("ana"),
    });
    expect(smokeDelete.status).toBe(200);
    yield* smokeDelete.text;
  }),
);

test(
  'fails closed on corrupt SQLite/KV tracker state and refreshes rotated SENDER_TOKENS (spec/tracker.md, "Story: Edit through the dashboard")',
  Effect.gen(function* () {
    expect(() =>
      parseTrackerSqlStrict(
        { tasks: "{bad", owners: "[]", last_id: 0, now: 0, last: "Clock" },
        [],
      ),
    ).toThrow(CorruptStateError);
    expect(() =>
      parseTrackerSqlStrict(undefined, [{ note: "{}" }]),
    ).toThrow(CorruptStateError);
    expect(() => parseProjectsSqlStrict({ state: "{}" })).toThrow(CorruptStateError);
    expect(() => parseLegacyDashboardStrict({ bogus: true }, undefined)).toThrow(CorruptStateError);

    const malformed = yield* Effect.promise(() => authenticateDashboardSender("{bad", "Bearer x"));
    expect(malformed).toMatchObject({ ok: false, status: 500 });

    const first = yield* Effect.promise(() =>
      authenticateDashboardSender(JSON.stringify({ "tok-1": "ana" }), "Bearer tok-1"),
    );
    expect(first).toEqual({ ok: true, by: "ana" });

    const rotatedOld = yield* Effect.promise(() =>
      authenticateDashboardSender(JSON.stringify({ "tok-2": "clock" }), "Bearer tok-1"),
    );
    expect(rotatedOld).toMatchObject({ ok: false, status: 401 });

    const rotatedNew = yield* Effect.promise(() =>
      authenticateDashboardSender(JSON.stringify({ "tok-2": "clock" }), "Bearer tok-2"),
    );
    expect(rotatedNew).toEqual({ ok: true, by: "clock" });
  }),
);

// spec/kernel.md, "Story: Only recent requests are accepted"; spec/kernel.md, "Story: A list page never comes up empty"
test(
  "serves authenticated, fresh chat task pages from the room in local workerd",
  Effect.gen(function* () {
    const { url, senderTokens } = yield* stack;
    const base = url.replace(/\/$/, "");
    const room = `chat-${Date.now()}`;
    const member = { authorization: `Bearer ${Redacted.value(senderTokens.ana)}` };
    const stamp = Math.floor(Date.now() / 1000);
    const get = (query: string, headers: Record<string, string> = member) =>
      HttpClient.get(`${base}/api/chat/tasks?room=${room}&${query}`, { headers });
    const fresh = `stamp=${stamp}`;
    const unsigned = yield* get(fresh, {});
    expect(unsigned.status).toBe(401);
    yield* unsigned.text;
    const service = yield* get(fresh, { authorization: `Bearer ${Redacted.value(senderTokens.clock)}` });
    expect(service.status).toBe(403);
    yield* service.text;
    for (const query of [
      "page=0", "stamp=", "stamp=1e9", "stamp=-9007199254740991", `${fresh}&stamp=1`,
      `${fresh}&page=1.5`, `${fresh}&page=0&page=1`, `${fresh}&page=9007199254740991`,
    ]) {
      const response = yield* get(query);
      expect(response.status).toBe(400);
      yield* response.text;
    }
    for (const offset of [-600, 600]) {
      const rejected = yield* get(`stamp=${stamp + offset}`);
      expect(rejected.status).toBe(403);
      expect(yield* rejected.json).toEqual({ ok: false, error: "request outside the chat time window" });
    }
    const empty = yield* get(fresh);
    expect(empty.status).toBe(200);
    expect(yield* empty.json).toEqual({ ok: true, page: 0, hasNext: false, tasks: [] });
    for (let i = 0; i < 4; i++) {
      const created = yield* HttpClient.post(`${base}/api/events?room=${room}`, {
        headers: member, body: HttpBody.jsonUnsafe({ event: { type: "create" } }),
      });
      expect(created.status).toBe(200);
      yield* created.text;
    }
    const first = yield* get(fresh);
    expect(yield* first.json).toEqual({
      ok: true, page: 0, hasNext: true, tasks: [1, 2, 3].map((id) => ({ id, status: "Todo" })),
    });
    const last = yield* get(`${fresh}&page=99`);
    expect(yield* last.json).toEqual({ ok: true, page: 1, hasNext: false, tasks: [{ id: 4, status: "Todo" }] });
  }),
);

// spec/projects.md, "Story: Connect a sheet as a project"; spec/projects.md, "Story: Know which project a channel means"
// spec/tracker.md, "Story: Edit through the dashboard"; spec/tracker.md, "Story: Be told what changed and what is due"
test(
  "replays signed project changes and a settled reminder against recorded states in workerd",
  Effect.gen(function* () {
    const { url, senderTokens } = yield* stack;
    const base = url.replace(/\/$/, "");
    const room = `recording-${Date.now()}`;
    const headers = (by: keyof typeof senderTokens) => ({ authorization: `Bearer ${Redacted.value(senderTokens[by])}` });
    const initial = yield* HttpClient.get(`${base}/api/state?room=${room}`, { headers: headers("ana") });
    expect(initial.status).toBe(200);
    const start = (yield* initial.json) as Record<string, unknown>;
    for (const target of ["projects", "tracker"] as const) {
      type Row = { event: { type: string }; by?: keyof typeof senderTokens; state: unknown; out?: unknown };
      const lines = fs.readFileSync(path.join(import.meta.dirname, "../test/traces", target + ".jsonl"), "utf8").trim().split("\n");
      const first = JSON.parse(lines.shift()!) as Pick<Row, "state">;
      expect(start[target]).toEqual(first.state);
      const steps = lines.map((line) => JSON.parse(line) as Row);
      expect(steps.map(({ event }) => event.type)).toEqual(target === "projects"
        ? ["connect", "setChannel", "disconnect"]
        : ["create", "addOwner", "setStatus", "tick", "tick", "tick", "notify", "notify"]);
      for (const { event, by, state, out } of steps) {
        const response = yield* HttpClient.post(`${base}/api/events?room=${room}`, {
          headers: headers(by ?? "ana"), body: HttpBody.jsonUnsafe({ target, event }),
        });
        expect(response.status).toBe(200);
        const result = (yield* response.json) as Record<string, unknown>;
        expect(result[target]).toEqual(state);
        expect(result.out).toEqual(out);
      }
      const persisted = yield* HttpClient.get(`${base}/api/state?room=${room}`, { headers: headers("ana") });
      expect(persisted.status).toBe(200);
      expect(((yield* persisted.json) as Record<string, unknown>)[target]).toEqual(steps.at(-1)?.state);
    }
  }),
);
