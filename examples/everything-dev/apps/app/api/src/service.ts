// spec/counter/index.md, "Story: Manage verified plugin counter"
import { call, implement } from "@orpc/server";
import { Cause, Data, Effect, Exit, Layer } from "effect";
import {
  Machine,
  NotAState,
  decodeState,
  initial,
  machineOver,
  type Event,
  type State,
} from "../gen/counter.effect.ts";
import { sendAuditWebhook, type AuditWebhookConfig } from "./audit.egress.ts";
import { requireAdmin, requireMember, type PluginAuthContext } from "./auth.ts";
import { counterContract, openApiSchemas } from "./contract.ts";
import type { PluginStateStore } from "./storage.ts";

export class StorageCorruptionError extends Data.TaggedError("StorageCorruptionError")<{
  readonly key: string;
  readonly cause: NotAState;
}> {}

export class CounterRefusalError extends Error {
  readonly code: "REJECTED" | "NOT_AN_EVENT" | "PROCEDURE_MISMATCH";

  constructor(code: "REJECTED" | "NOT_AN_EVENT" | "PROCEDURE_MISMATCH", message: string) {
    super(message);
    this.name = "CounterRefusalError";
    this.code = code;
  }
}

export interface CounterServiceOptions {
  readonly key?: string;
  readonly store: PluginStateStore;
  readonly webhook?: AuditWebhookConfig;
}

export function makeSerializedMachineLayer(
  key: string,
  store: PluginStateStore,
): Layer.Layer<Machine, StorageCorruptionError> {
  const load = (): Effect.Effect<State, StorageCorruptionError> =>
    Effect.gen(function* () {
      const raw = yield* store.readRaw(key);
      if (raw === undefined) return initial;
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return yield* Effect.fail(new StorageCorruptionError({ key, cause: new NotAState({ input: raw }) }));
      }
      return yield* decodeState(parsed).pipe(
        Effect.mapError((cause) => new StorageCorruptionError({ key, cause })),
      );
    });

  const keep = (next: State): Effect.Effect<void> => store.writeRaw(key, JSON.stringify(next));
  return Layer.effect(Machine, machineOver(load, keep));
}

async function runOrThrow<A, E>(effect: Effect.Effect<A, E>): Promise<A> {
  const exit = await Effect.runPromiseExit(effect);
  if (Exit.isSuccess(exit)) {
    return exit.value;
  }
  const failure = Cause.squash(exit.cause);
  if (failure instanceof Error) {
    throw failure;
  }
  if (typeof failure === "object" && failure !== null && "_tag" in failure) {
    const tag = String((failure as { readonly _tag: unknown })._tag);
    if (tag === "Rejected") {
      throw new CounterRefusalError("REJECTED", "Counter transition refused by verified guard.");
    }
    if (tag === "NotAnEvent") {
      throw new CounterRefusalError("NOT_AN_EVENT", "Malformed counter event input.");
    }
  }
  throw new Error("Unexpected counter machine failure.");
}

export function createCounterService(options: CounterServiceOptions) {
  const key = options.key ?? "counter:default";
  const layer = makeSerializedMachineLayer(key, options.store);
  const run = <A, E>(effect: Effect.Effect<A, E, Machine>) => Effect.provide(effect, layer);

  const handlers = {
    get: () =>
      run(
        Effect.gen(function* () {
          const machine = yield* Machine;
          return yield* machine.get();
        }),
      ),
    increment: (input: unknown, context: PluginAuthContext) =>
      run(
        Effect.gen(function* () {
          const sender = requireMember(context);
          if (typeof input === "object" && input !== null && (input as { readonly type?: unknown }).type !== "increment") {
            return yield* Effect.fail(new CounterRefusalError("PROCEDURE_MISMATCH", "Expected increment event."));
          }
          const machine = yield* Machine;
          const next = yield* machine.receive(input, sender);
          yield* sendAuditWebhook("increment", next, options.webhook);
          return next;
        }),
      ),
    decrement: (input: unknown, context: PluginAuthContext) =>
      run(
        Effect.gen(function* () {
          const sender = requireMember(context);
          if (typeof input === "object" && input !== null && (input as { readonly type?: unknown }).type !== "decrement") {
            return yield* Effect.fail(new CounterRefusalError("PROCEDURE_MISMATCH", "Expected decrement event."));
          }
          const machine = yield* Machine;
          const next = yield* machine.receive(input, sender);
          yield* sendAuditWebhook("decrement", next, options.webhook);
          return next;
        }),
      ),
    reset: (context: PluginAuthContext) =>
      run(
        Effect.gen(function* () {
          const sender = requireAdmin(context);
          const machine = yield* Machine;
          const next = yield* machine.send({ type: "reset" }, sender);
          yield* sendAuditWebhook("reset", next, options.webhook);
          return next;
        }),
      ),
  };

  const os = implement(counterContract).$context<PluginAuthContext>();

  const router = os.router({
    counter: {
      get: os.counter.get.handler(() => runOrThrow(handlers.get())),
      increment: os.counter.increment.handler(({ input, context }) =>
        runOrThrow(handlers.increment(input, context)),
      ),
      decrement: os.counter.decrement.handler(({ input, context }) =>
        runOrThrow(handlers.decrement(input, context)),
      ),
      reset: os.counter.reset.handler(({ context }) =>
        runOrThrow(handlers.reset(context)),
      ),
    },
  });

  const rpc = {
    get: (context: PluginAuthContext = { session: null }): Promise<State> =>
      call(router.counter.get, undefined, { context }),
    increment: (input: unknown, context: PluginAuthContext): Promise<State> =>
      call(router.counter.increment, input as Event, { context }),
    decrement: (input: unknown, context: PluginAuthContext): Promise<State> =>
      call(router.counter.decrement, input as Event, { context }),
    reset: (context: PluginAuthContext): Promise<State> =>
      call(router.counter.reset, undefined, { context }),
  };

  return {
    name: "everything-dev",
    contract: counterContract,
    openApiSchemas,
    layer,
    handlers,
    router,
    rpc,
  };
}
