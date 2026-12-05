// spec/counter/index.md, "Story: Manage verified plugin counter"
import { it } from "@effect/vitest";
import { Effect } from "effect";
import { describe, expect } from "vitest";
import { startWebhookEmulator } from "../../../../emulators/webhook-emulator.mjs";
import { StandardSchemas } from "../gen/counter.effect.ts";
import { decodeWebhookToken } from "../src/audit.egress.ts";
import { AuthorizationError, type PluginAuthContext } from "../src/auth.ts";
import { createCounterService, StorageCorruptionError } from "../src/service.ts";
import { startCounterServer } from "../src/server.ts";
import { createPgliteStateStore } from "../src/storage.ts";

const anonymousAuth: PluginAuthContext = { session: null };
const memberAuth: PluginAuthContext = {
  session: { user: { id: "u-member" }, activeOrganizationRole: "member" },
};
const adminAuth: PluginAuthContext = {
  session: { user: { id: "u-admin" }, activeOrganizationRole: "admin" },
};

describe("everything.dev verified counter plugin", () => {
  // spec/counter/index.md, "Members and admins can increment or decrement by 1 to 5 without going negative, and only admins can reset a positive counter"
  it.effect("runs increment, decrement, and admin reset end-to-end through oRPC and PGlite", () =>
    Effect.promise(async () => {
      const store = createPgliteStateStore();
      try {
        const service = createCounterService({ key: "happy", store });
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
      } finally {
        await store.close();
      }
    }),
  );

  // spec/counter/index.md, "The counter tracks its non-negative value, update count, and caller roles"
  it.effect("enforces Better Auth RBAC and rejects anonymous increments, member resets, and negative decrements", () =>
    Effect.promise(async () => {
      const store = createPgliteStateStore();
      try {
        const service = createCounterService({ key: "rbac", store });
        await expect(service.rpc.increment({ type: "increment", amount: 1 }, anonymousAuth)).rejects.toThrow(
          AuthorizationError,
        );
        await service.rpc.increment({ type: "increment", amount: 2 }, memberAuth);
        await expect(service.rpc.reset(memberAuth)).rejects.toThrow(AuthorizationError);
        await expect(service.rpc.decrement({ type: "decrement", amount: 5 }, memberAuth)).rejects.toThrow();
        expect(await service.rpc.get(anonymousAuth)).toEqual({ value: 2, totalUpdates: 1 });
      } finally {
        await store.close();
      }
    }),
  );

  // spec/counter/index.md, "The counter value is never negative"
  it.effect("propagates NotAState as StorageCorruptionError without wiping corrupted PGlite rows", () =>
    Effect.gen(function* () {
      const store = createPgliteStateStore();
      try {
        yield* Effect.promise(async () => {
          await store.ready;
          await store.db.query(
            "INSERT INTO machine_state (key, payload) VALUES ($1, $2)",
            ["corrupted", "{not valid json"],
          );
        });
        const service = createCounterService({ key: "corrupted", store });
        const exit = yield* Effect.exit(service.handlers.get());
        expect(exit._tag).toBe("Failure");
        yield* Effect.promise(async () => {
          await expect(service.rpc.get(anonymousAuth)).rejects.toThrow(StorageCorruptionError);
          const remaining = await store.db.query<{ readonly payload: string }>(
            "SELECT payload FROM machine_state WHERE key = $1",
            ["corrupted"],
          );
          expect(remaining.rows[0]?.payload).toBe("{not valid json");
        });
      } finally {
        yield* Effect.promise(() => store.close());
      }
    }),
  );

  // spec/counter/index.md, "oRPC procedures and UI mount route"
  it.effect("validates payloads with Standard Schema v1 and serves live RPC routes", () =>
    Effect.promise(async () => {
      const validResult = await StandardSchemas.Event["~standard"].validate({ type: "increment", amount: 2 });
      expect("issues" in validResult && validResult.issues).toBeFalsy();
      const invalidResult = await StandardSchemas.Event["~standard"].validate({ type: "increment", amount: "bad" });
      expect("issues" in invalidResult && Boolean(invalidResult.issues?.length)).toBe(true);

      const server = await startCounterServer({ port: 0 });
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
      } finally {
        await server.close();
      }
    }),
  );

  // spec/counter/index.md, "Webhook delivery credentials are secret and declassified only at the webhook egress sink"
  it.effect("delivers redacted audit webhooks to the loopback emulator using the secret token", () =>
    Effect.promise(async () => {
      const emulator = await startWebhookEmulator();
      const store = createPgliteStateStore();
      try {
        const token = decodeWebhookToken("whsec_test_redacted_token");
        const service = createCounterService({
          key: "webhook",
          store,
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
        await store.close();
        await emulator.stop();
      }
    }),
  );
});
