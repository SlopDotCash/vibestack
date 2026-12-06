// spec/counter/index.md, "Story: Manage verified plugin counter"
import { Context, Effect, Layer } from "effect";
import { effectDriver } from "vibestack/testing";
import type { Event, State } from "../../gen/counter.ts";
import type { PluginAuthContext } from "../../src/auth.ts";
import { createCounterService } from "../../src/service.ts";
import { createPgliteStateStore } from "../../src/storage.ts";

const sharedStore = createPgliteStateStore();
let traceSeq = 0;

type CounterServiceInstance = ReturnType<typeof createCounterService>;

class TraceScope extends Context.Service<TraceScope, {
  readonly prefix: string;
  readonly serviceFor: (key: string) => CounterServiceInstance;
}>()("TraceScope") {}

const traceScopeLayer = Layer.sync(TraceScope, () => {
  const prefix = `t${++traceSeq}`;
  const services = new Map<string, CounterServiceInstance>();
  return {
    prefix,
    serviceFor: (key: string) => {
      let svc = services.get(key);
      if (!svc) {
        svc = createCounterService({ key: `counter:${prefix}:${key}`, store: sharedStore });
        services.set(key, svc);
      }
      return svc;
    },
  };
});

function authForRole(by: unknown): PluginAuthContext {
  if (by === "Admin") {
    return { session: { user: { id: "u-admin" }, activeOrganizationRole: "admin" } };
  }
  if (by === "Member") {
    return { session: { user: { id: "u-member" }, activeOrganizationRole: "member" } };
  }
  return { session: null };
}

const receive = (key: string, input: unknown, by?: unknown) =>
  Effect.gen(function* () {
    const scope = yield* TraceScope;
    const service = scope.serviceFor(key);
    const context = authForRole(by);
    const kind = typeof input === "object" && input !== null ? (input as { readonly type?: unknown }).type : undefined;
    return yield* Effect.promise(async () => {
      try {
        if (kind === "increment") {
          await service.rpc.increment(input, context);
        } else if (kind === "decrement") {
          await service.rpc.decrement(input, context);
        } else if (kind === "reset") {
          await service.rpc.reset(context);
        } else {
          await service.rpc.increment(input, context);
        }
        return "accepted" as const;
      } catch {
        return "refused" as const;
      }
    });
  });

const observe = (key: string) =>
  Effect.gen(function* () {
    const scope = yield* TraceScope;
    const service = scope.serviceFor(key);
    return yield* Effect.promise(() => service.rpc.get({ session: null }));
  });

export const driver = effectDriver<Event, State, TraceScope, never>(
  traceScopeLayer,
  { dispatch: receive, receive, observe },
);
