# service.ts

*Source: [examples/everything-dev/apps/app/api/src/service.ts](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts) · TypeScript · rev `9d51d3100de2`*

## Types & Contracts

- **`StorageCorruptionError`** *(error)* — { readonly key: string; readonly cause: NotAState; } · [service.ts:18–21](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts#L18-L21)
- **`CounterRefusalError`** *(class)* — extends Error · [service.ts:23–31](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts#L23-L31)
- **`CounterServiceOptions`** *(interface)* — readonly `key?: string`, readonly `store: PluginStateStore`, readonly `webhook?: AuditWebhookConfig` · [service.ts:33–37](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts#L33-L37)

## Behavior

### `makeSerializedMachineLayer(key, store)`

*Takes `key` (`string`) and `store` (`PluginStateStore`); provides `Machine`; can fail with `StorageCorruptionError`.*

Sets the load to `(): Effect.Effect<State, StorageCorruptionError> => Effect.gen(function* () { const…`, sets the keep to `(next: State): Effect.Effect<void> => store.writeRaw(key, JSON.stringify(next))`, and delegates to `Layer.effect(Machine, machineOver(load, keep))`.

*Source: [service.ts:39–60](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts#L39-L60)*

### `runOrThrow(effect)`

*Takes `effect` (`Effect.Effect<A, E>`); asynchronously returns `Promise<A>`.*

- Awaits `Effect.runPromiseExit(effect)`.
- Returns the exit's value if `Exit.isSuccess(exit)`.
- Calls `Cause.squash(exit.cause)`.
- When the failure is an object and the failure is set and `"_tag" in failure`:
  - Throws `CounterRefusalError` if the failure is `Rejected`.
  - Throws `CounterRefusalError` if the failure is `NotAnEvent`.
- Throws `failure` if `failure instanceof Error`.
- Throws an error ("Unexpected counter machine failure.").

*Source: [service.ts:62–78](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts#L62-L78)*

### `createCounterService(options)`

*Takes `options` (`CounterServiceOptions`); returns `{ name: string; contract: { readonly counter: { readonly get: any; readonly increment: any; readonly decrement: any; readonly reset: any; }; }; openApiSchemas: any; layer: Layer.L…`.*

- Sets the key to options.key ?? "counter:default.
- Calls `makeSerializedMachineLayer(key, options.store)`.
- Sets the run to `<A, E>(effect: Effect.Effect<A, E, Machine>) => Effect.provide(effect, layer)`.
- Sets the handlers to `{ get: () => run( Effect.gen(function* () { const machine = yield* Machine; return …`.
- Calls `implement(counterContract).$context<PluginAuthContext>()`.
- Calls `os.router({ counter: { get: os.counter.get.handler(() => runOrThrow(handlers.get())), i…`.
- Sets the rpc to `{ get: (context: PluginAuthContext = { session: null }): Promise<State> => call(rou…`.
- Returns `{ name: "everything-dev", contract: counterContract, openApiSchemas, layer, handlers, rou…`.

*Source: [service.ts:80–168](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts#L80-L168)*
