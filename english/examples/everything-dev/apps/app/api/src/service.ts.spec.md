# service.ts

*Source: [examples/everything-dev/apps/app/api/src/service.ts](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts) · TypeScript · rev `9d51d3100de2`*

## Types & Contracts

- **`StorageCorruptionError`** *(error)* — { readonly key: string; readonly cause: NotAState; } · [service.ts:18–21](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts#L18-L21)
- **`CounterRefusalError`** *(class)* — extends Error · [service.ts:23–31](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts#L23-L31)
- **`CounterServiceOptions`** *(interface)* — readonly `key?: string`, readonly `store: PluginStateStore`, readonly `webhook?: AuditWebhookConfig` · [service.ts:33–37](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts#L33-L37)

## Behavior

### `makeSerializedMachineLayer(key, store)`

*Takes `key: string`, `store: PluginStateStore`; provides `Machine`; can fail with `StorageCorruptionError`.*

Computes `load` as `(): Effect.Effect<State, StorageCorruptionError> => Effect.gen(function* () { const…`, computes `keep` as `(next: State): Effect.Effect<void> => store.writeRaw(key, JSON.stringify(next))`, and returns the result of `Layer.effect(Machine, machineOver(load, keep))`.

*Source: [service.ts:39–60](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts#L39-L60)*

### `runOrThrow(effect)`

*Takes `effect: Effect.Effect<A, E>`; asynchronously returns `Promise<A>`.*

- Awaits `Effect.runPromiseExit(effect)` (as `exit`).
- Returns `exit.value` if `Exit.isSuccess(exit)`.
- Calls `Cause.squash(exit.cause)` (as `failure`).
- **If** `failure` is an object and `failure` is not null and `"_tag" in failure`:
  - Throws `CounterRefusalError` if `failure` is `Rejected`.
  - Throws `CounterRefusalError` if `failure` is `NotAnEvent`.
- Throws `failure` if `failure instanceof Error`.
- Throws `Error` (`"Unexpected counter machine failure."`).

*Source: [service.ts:62–78](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts#L62-L78)*

### `createCounterService(options)`

*Takes `options: CounterServiceOptions`; returns `{ name: string; contract: { readonly counter: { readonly get: any; readonly increment: any; readonly decrement: any; readonly reset: any; }; }; openApiSchemas: any; layer: Layer.L…`.*

- Computes `key` as `options.key ?? "counter:default"`.
- Calls `makeSerializedMachineLayer(key, options.store)` (as `layer`).
- Computes `run` as `<A, E>(effect: Effect.Effect<A, E, Machine>) => Effect.provide(effect, layer)`.
- Computes `handlers` as `{ get: () => run( Effect.gen(function* () { const machine = yield* Machine; return …`.
- Calls `implement(counterContract).$context<PluginAuthContext>()` (as `os`).
- Calls `os.router({ counter: { get: os.counter.get.handler(() => runOrThrow(handlers.get())), i…` (as `router`).
- Computes `rpc` as `{ get: (context: PluginAuthContext = { session: null }): Promise<State> => call(rou…`.
- Returns `{ name: "everything-dev", contract: counterContract, openApiSchemas, layer, handlers, rou…`.

*Source: [service.ts:80–168](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts#L80-L168)*
