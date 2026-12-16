# Module Specification: `service.ts`

- **Source:** `examples/everything-dev/apps/app/api/src/service.ts` (TypeScript, rev `9d51d3100de2`)
- **Coverage:** 6 explained · 0 partial · 0 opaque (6 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export error | `StorageCorruptionError` | { readonly key: string; readonly cause: NotAState; } | `service.ts:L18-L21` |
| export class | `CounterRefusalError` | extends Error | `service.ts:L23-L31` |
| export interface | `CounterServiceOptions` | readonly `key?: string`, readonly `store: PluginStateStore`, readonly `webhook?: AuditWebhookConfig` | `service.ts:L33-L37` |

## Behaviors

### `makeSerializedMachineLayer` (exported effect_function)

- **Inputs:** `key: string`, `store: PluginStateStore`
- **Contract (declared/inferred):** Provides `Machine`; may fail with `StorageCorruptionError`

**Execution sequence:**
1. Sets `load` to `(): Effect.Effect<State, StorageCorruptionError> => Effect.gen(function* () { const…`.
2. Sets `keep` to `(next: State): Effect.Effect<void> => store.writeRaw(key, JSON.stringify(next))`.
3. Returns result of: Calls `Layer.effect(Machine, machineOver(load, keep))`.

<details>
<summary>Details & Provenance (`service.ts:L39-L60`, status: explained)</summary>

- Raw Effect type: `Layer.Layer<Machine, StorageCorruptionError, never>`
- Source span: `examples/everything-dev/apps/app/api/src/service.ts:39-60` (offsets `1183..2011`, hash `492be5d7ca77`)

</details>

### `runOrThrow` (function)

- **Inputs:** `effect: Effect.Effect<A, E>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<A>`

**Execution sequence:**
1. Stores as `exit`: Awaits `Effect.runPromiseExit(effect)`.
2. **If** `Exit.isSuccess(exit)`:
   1. Returns `exit.value`.
3. Stores as `failure`: Calls `Cause.squash(exit.cause)`.
4. **If** `typeof failure === "object" && failure !== null && "_tag" in failure`:
   1. **If** `failure._tag === "Rejected"`:
      1. **Throws** `new CounterRefusalError("REJECTED", "Counter transition refused by verified gua…`.
   2. **If** `failure._tag === "NotAnEvent"`:
      1. **Throws** `new CounterRefusalError("NOT_AN_EVENT", "Malformed counter event input.")`.
5. **If** `failure instanceof Error`:
   1. **Throws** `failure`.
6. **Throws** `new Error("Unexpected counter machine failure.")`.

<details>
<summary>Details & Provenance (`service.ts:L62-L78`, status: explained)</summary>

- Raw return type: `Promise<A>`
- Source span: `examples/everything-dev/apps/app/api/src/service.ts:62-78` (offsets `2013..2706`, hash `09b51de9218f`)

</details>

### `createCounterService` (exported function)

- **Inputs:** `options: CounterServiceOptions`
- **Contract (declared/inferred):** Returns `{ name: string; contract: { readonly counter: { readonly get: any; readonly increment: any; readonly decrement: any; readonly reset: any; }; }; openApiSchemas: any; layer: Layer.L…`

**Execution sequence:**
1. Sets `key` to `options.key ?? "counter:default"`.
2. Stores as `layer`: Calls `makeSerializedMachineLayer(key, options.store)`.
3. Sets `run` to `<A, E>(effect: Effect.Effect<A, E, Machine>) => Effect.provide(effect, layer)`.
4. Sets `handlers` to `{ get: () => run( Effect.gen(function* () { const machine = yield* Machine; return …`.
5. Stores as `os`: Calls `implement(counterContract).$context<PluginAuthContext>()`.
6. Stores as `router`: Calls `os.router({ counter: { get: os.counter.get.handler(() => runOrThrow(handlers.get())), i…`.
7. Sets `rpc` to `{ get: (context: PluginAuthContext = { session: null }): Promise<State> => call(rou…`.
8. Returns `{ name: "everything-dev", contract: counterContract, openApiSchemas, layer, handlers, rou…`.

<details>
<summary>Details & Provenance (`service.ts:L80-L168`, status: explained)</summary>

- Raw return type: `{ name: string; contract: { readonly counter: { readonly get: any; readonly increment: any; readonly decrement: any; readonly reset: any; }; }; openApiSchemas: any; layer: Layer.L…`
- Source span: `examples/everything-dev/apps/app/api/src/service.ts:80-168` (offsets `2708..6072`, hash `e74fbe83bc54`)

</details>
