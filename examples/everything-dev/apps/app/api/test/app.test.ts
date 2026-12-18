// spec/counter/index.md, "Story: Manage verified plugin counter"
import { execFileSync } from "node:child_process";
import { mkdtempDisposableSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { it } from "@effect/vitest";
import { chromium, type Locator } from "playwright";
import { Effect } from "effect";
import { afterAll, beforeAll, beforeEach, describe, expect } from "vitest";
import { startWebhookEmulator } from "../../../../emulators/webhook-emulator.mjs";
import { bosApp } from "../../bos.app.ts";
import { StandardSchemas } from "../gen/counter.effect.ts";
import { EVERY_ENDPOINTS, EVERY_MOUNTS } from "../gen/counter.kinds.ts";
import { decodeWebhookToken } from "../src/audit.egress.ts";
import { AuthorizationError, type PluginAuthContext } from "../src/auth.ts";
import { counterProcedures } from "../src/contract.ts";
import { createCounterService, StorageCorruptionError } from "../src/service.ts";
import { isAllowedAppDirRequest, startCounterServer } from "../src/server.ts";
import { createPgliteStateStore, type PgliteStateStore } from "../src/storage.ts";

const anonymousAuth: PluginAuthContext = { session: null };
const memberAuth: PluginAuthContext = {
  session: { user: { id: "u-member" }, activeOrganizationRole: "member" },
};
const adminAuth: PluginAuthContext = {
  session: { user: { id: "u-admin" }, activeOrganizationRole: "admin" },
};

describe("everything.dev verified counter plugin", () => {
  let sharedStore: PgliteStateStore;

  beforeAll(async () => {
    sharedStore = createPgliteStateStore();
    await sharedStore.ready;
  });

  beforeEach(async () => {
    await sharedStore.db.query("DELETE FROM machine_state");
  });

  afterAll(async () => {
    await sharedStore.close();
  });

  // spec/counter/index.md, "Members and admins can increment or decrement by 1 to 5 without going negative, and only admins can reset a positive counter"
  it.effect("runs increment, decrement, and admin reset end-to-end through oRPC and PGlite", () =>
    Effect.promise(async () => {
      const service = createCounterService({ key: "happy", store: sharedStore });
      expect(await service.rpc.get(anonymousAuth)).toEqual({ value: 0, totalUpdates: 0 });
      expect(await service.rpc.increment({ type: "increment", amount: 3 }, memberAuth)).toEqual({
        value: 3,
        totalUpdates: 1,
      });
      expect(await service.rpc.decrement({ type: "decrement", amount: 1 }, memberAuth)).toEqual({
        value: 2,
        totalUpdates: 2,
      });
      expect(await service.rpc.reset(adminAuth)).toEqual({ value: 0, totalUpdates: 3 });
    }),
  );

  // spec/counter/index.md, "The counter tracks its non-negative value, update count, and caller roles"
  it.effect("enforces Better Auth RBAC and rejects anonymous increments, member resets, and negative decrements", () =>
    Effect.promise(async () => {
      const service = createCounterService({ key: "rbac", store: sharedStore });
      await expect(service.rpc.increment({ type: "increment", amount: 1 }, anonymousAuth)).rejects.toThrow(
        AuthorizationError,
      );
      await service.rpc.increment({ type: "increment", amount: 2 }, memberAuth);
      await expect(service.rpc.reset(memberAuth)).rejects.toThrow(AuthorizationError);
      await expect(service.rpc.decrement({ type: "decrement", amount: 5 }, memberAuth)).rejects.toThrow();
      expect(await service.rpc.get(anonymousAuth)).toEqual({ value: 2, totalUpdates: 1 });
    }),
  );

  // spec/counter/index.md, "Story: Manage verified plugin counter"; spec/counter/index.md, "Total updates are never negative and increase monotonically across every transition"
  it.live("keeps each counter control, its displayed result and the saved row aligned across accepted and refused changes", () =>
    Effect.promise(async () => {
      using assets = mkdtempDisposableSync(path.join(tmpdir(), "counter-ui-"));
      const windows = process.platform === "win32";
      execFileSync(windows ? "pnpm.cmd" : "pnpm", ["exec", "vite", "build", "--outDir", assets.path, "--logLevel", "error"], {
        cwd: path.resolve(import.meta.dirname, "../../ui"),
        shell: windows,
        env: { ...process.env, NODE_ENV: "production" },
      });
      const server = await startCounterServer({ port: 0, store: sharedStore, uiDistDir: assets.path });
      try {
        await using browser = await chromium.launch({ channel: "chromium" });
        const page = await browser.newPage();
        const recorded: unknown[] = readFileSync(new URL("./traces/counter.jsonl", import.meta.url), "utf8")
          .trim().split("\n").map((line) => JSON.parse(line) as unknown);
        const observed: unknown[] = [];
        const capture = async (action: string, perform: () => Promise<unknown>) => {
          const [response] = await Promise.all([page.waitForResponse(server.url + "/rpc/counter." + action), perform()]);
          const reply: unknown = await response.json();
          if (!reply || typeof reply !== "object" || !("state" in reply)) throw new Error("Counter response missing state");
          const request = response.request();
          const role = request.headers()["x-demo-role"];
          const by = role[0].toUpperCase() + role.slice(1);
          const event: unknown = request.postDataJSON() ?? { type: action };
          observed.push(action === "get" ? { state: reply.state } : { event, by, state: reply.state });
        };
        await capture("get", () => page.goto(server.url + "/counter"));
        const button = (name: string) => page.getByRole("button", { name, exact: true });
        const binding = async (element: Locator, action: string) => {
          await element.waitFor({ state: "visible" });
          expect(await element.getAttribute("data-story")).toBe('spec/counter/index.md, "Story: Manage verified plugin counter"');
          expect(await element.getAttribute("data-quint")).toBe(action);
        };
        const value = page.getByRole("status", { name: "Counter Value" });
        const updates = page.getByRole("status", { name: "Total Updates" });
        const refusal = page.getByRole("alert", { name: "Counter Refusal" });
        await binding(value, "alwaysNonNegative");
        await binding(updates, "stepUpdatesMonotonic");
        const verify = async (expected: number, total: number) => {
          await expect.poll(() => value.innerText()).toBe(String(expected));
          await expect.poll(() => updates.innerText()).toBe(String(total));
          const row = await Effect.runPromise(sharedStore.readRaw("counter:default"));
          expect(row === undefined ? null : JSON.parse(row)).toEqual(total === 0 ? null : { value: expected, totalUpdates: total });
        };
        const change = async (label: string, action: string, expected: number, total: number, error?: string) => {
          const control = button(label);
          await binding(control, action);
          await capture(action, () => control.click());
          if (error) await expect.poll(() => refusal.innerText()).toContain(error);
          await verify(expected, total);
          expect(await refusal.isVisible()).toBe(Boolean(error));
        };
        await verify(0, 0);
        await button("Anonymous").click();
        await change("Increment by 1", "increment", 0, 0, "UNAUTHORIZED");
        await button("Member").click();
        await change("Decrement by 1", "decrement", 0, 0, "REJECTED: Counter transition refused by verified guard.");
        await change("Increment by 2", "increment", 2, 1);
        await change("Increment by 1", "increment", 3, 2);
        await change("Decrement by 1", "decrement", 2, 3);
        await change("Reset Counter", "reset", 2, 3, "FORBIDDEN");
        await button("Admin").click();
        await change("Reset Counter", "reset", 0, 4);
        expect(observed).toEqual(recorded);
        await page.reload();
        await verify(0, 4);
      } finally {
        await server.close();
      }
    }),
  );

  // spec/counter/index.md, "The counter value is never negative"
  it.effect("propagates NotAState as StorageCorruptionError without wiping corrupted PGlite rows", () =>
    Effect.gen(function* () {
      yield* Effect.promise(async () => {
        await sharedStore.db.query(
          "INSERT INTO machine_state (key, payload) VALUES ($1, $2)",
          ["corrupted", "{not valid json"],
        );
      });
      const service = createCounterService({ key: "corrupted", store: sharedStore });
      const exit = yield* Effect.exit(service.handlers.get());
      expect(exit._tag).toBe("Failure");
      yield* Effect.promise(async () => {
        await expect(service.rpc.get(anonymousAuth)).rejects.toThrow(StorageCorruptionError);
        const remaining = await sharedStore.db.query<{ readonly payload: string }>(
          "SELECT payload FROM machine_state WHERE key = $1",
          ["corrupted"],
        );
        expect(remaining.rows[0]?.payload).toBe("{not valid json");
      });
    }),
  );

  // spec/counter/index.md, "oRPC procedures and UI mount route"
  it.effect("validates payloads with Standard Schema v1 and serves live RPC routes", () =>
    Effect.promise(async () => {
      const validResult = await StandardSchemas.Event["~standard"].validate({ type: "increment", amount: 2 });
      expect("issues" in validResult && validResult.issues).toBeFalsy();
      const invalidResult = await StandardSchemas.Event["~standard"].validate({ type: "increment", amount: "bad" });
      expect("issues" in invalidResult && Boolean(invalidResult.issues?.length)).toBe(true);

      const server = await startCounterServer({ port: 0, store: sharedStore });
      try {
        const incRes = await fetch(`${server.url}/rpc/counter.increment`, {
          method: "POST",
          headers: { "content-type": "application/json", "x-demo-role": "member" },
          body: JSON.stringify({ type: "increment", amount: 2 }),
        });
        expect(incRes.status).toBe(200);
        expect(await incRes.json()).toEqual({ ok: true, state: { value: 2, totalUpdates: 1 } });

        const refusedReset = await fetch(`${server.url}/rpc/counter.reset`, {
          method: "POST",
          headers: { "content-type": "application/json", "x-demo-role": "member" },
        });
        expect(refusedReset.status).toBe(200);
        const refusedJson = (await refusedReset.json()) as { readonly ok: boolean; readonly error?: { readonly code: string } };
        expect(refusedJson.ok).toBe(false);
        expect(refusedJson.error?.code).toBe("FORBIDDEN");

        expect(Object.keys(counterProcedures).toSorted()).toEqual(
          EVERY_ENDPOINTS.map((endpoint) => endpoint.procedure).toSorted(),
        );
        expect(bosApp.mounts.map((mount) => mount.route)).toEqual(EVERY_MOUNTS.map((mount) => mount.route));

        const appDirRes = await fetch(`${server.url}/__vibestack/app-dir`);
        expect(appDirRes.status).toBe(200);
        const appDirJson = (await appDirRes.json()) as {
          readonly root: string;
          readonly name: string;
          readonly lang: string;
        };
        expect(appDirJson.root).toMatch(/apps\/app\/api$/);
        expect(appDirJson.name).toBe("everything-dev");
        expect(appDirJson.lang).toBe("ts");

        const withOrigin = await fetch(`${server.url}/__vibestack/app-dir`, {
          headers: { origin: "http://evil.example" },
        });
        expect(withOrigin.status).toBe(404);

        const crossSite = await fetch(`${server.url}/__vibestack/app-dir`, {
          headers: { "sec-fetch-site": "cross-site" },
        });
        expect(crossSite.status).toBe(404);

        const request = { method: "GET", headers: { host: "127.0.0.1:5173" } };
        expect(isAllowedAppDirRequest(request, "::ffff:127.0.0.1")).toBe(true);
        for (const peer of ["198.51.100.1", "::ffff:198.51.100.1", undefined]) {
          expect(isAllowedAppDirRequest(request, peer)).toBe(false);
        }
      } finally {
        await server.close();
      }
    }),
  );

  // spec/counter/index.md, "Webhook delivery credentials are secret and declassified only at the webhook egress sink"
  it.effect("delivers redacted audit webhooks to the loopback emulator using the secret token", () =>
    Effect.promise(async () => {
      const emulator = await startWebhookEmulator();
      try {
        const token = decodeWebhookToken("whsec_test_redacted_token");
        const service = createCounterService({
          key: "webhook",
          store: sharedStore,
          webhook: { baseUrl: emulator.origin, token },
        });
        await service.rpc.increment({ type: "increment", amount: 3 }, memberAuth);
        await service.rpc.reset(adminAuth);

        const stateRes = await fetch(`${emulator.origin}/__control/state`);
        expect(stateRes.status).toBe(200);
        const body = (await stateRes.json()) as {
          readonly state: {
            readonly deliveries: readonly {
              readonly event: string;
              readonly value: number;
              readonly totalUpdates: number;
              readonly hasBearerAuth: boolean;
            }[];
          };
        };
        expect(body.state.deliveries).toEqual([
          { event: "increment", value: 3, totalUpdates: 1, hasBearerAuth: true },
          { event: "reset", value: 0, totalUpdates: 2, hasBearerAuth: true },
        ]);
      } finally {
        await emulator.stop();
      }
    }),
  );
});
