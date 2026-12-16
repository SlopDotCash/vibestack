# service.ts

*Source: [examples/everything-dev/apps/app/api/src/service.ts](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts) · TypeScript · rev `9d51d3100de2`*

## Overview

```mermaid
flowchart LR
    makeSerializedMachineLayer["makeSerializedMachineLayer"]
    StorageCorruptionError["StorageCorruptionError (error)"]
    runOrThrow["runOrThrow"]
    CounterRefusalError["CounterRefusalError"]
    createCounterService["createCounterService"]
    makeSerializedMachineLayer --> StorageCorruptionError
    runOrThrow --> CounterRefusalError
    createCounterService --> makeSerializedMachineLayer
    createCounterService --> runOrThrow
```

## Data Shapes & Contracts

### `CounterRefusalError` *(Class)* · [service.ts:23–31](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts#L23-L31)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **code** | "REJECTED", "NOT_AN_EVENT", or "PROCEDURE_MISMATCH" | required, read-only |

### `CounterServiceOptions` *(Data Shape)* · [service.ts:33–37](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts#L33-L37)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **key** | text | optional, read-only |
| **store** | `PluginStateStore` | required, read-only |
| **webhook** | `AuditWebhookConfig` | optional, read-only |

### Errors

| Error | Details / Payload | Source |
| :--- | :--- | :--- |
| **`StorageCorruptionError`** | { readonly key: string; readonly cause: NotAState; } | [service.ts:18–21](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts#L18-L21) |

## Behavior

### `makeSerializedMachineLayer(key, store)`

*Takes `key` (text) and `store` (`PluginStateStore`); provides `Machine`; can fail with `StorageCorruptionError`.*

- Helper **`load()`** — Delegates to `Effect.gen(function* () { const raw = yield* store.readRaw(key); if (raw === undefined)…`.
- Helper **`keep(next)`** — Delegates to `store.writeRaw(key, JSON.stringify(next))`.
- Delegates to `Layer.effect(Machine, machineOver(load, keep))`.

*Source: [service.ts:39–60](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts#L39-L60)*

### `runOrThrow(effect)`

*Takes `effect` (`Effect.Effect<A, E>`); asynchronously returns `A`.*

```mermaid
flowchart TD
    s1(["runOrThrow"])
    s2["Effect.runPromiseExit(effect)"]
    s1 --> s2
    s3{"the exit is a success?"}
    s2 --> s3
    s4["Return exit.value"]
    s3 -- "Yes" --> s4
    s5["Cause.squash(exit.cause)"]
    s3 --> s5
    s6{"the failure is an object and the failure is…?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8{"failure instanceof Error?"}
    s6 --> s8
    s9["Fail: failure"]
    s8 -- "Yes" --> s9
    s10["Fail: an error (Unexpected counter machine fail…"]
    s8 --> s10
```

- Awaits `Effect.runPromiseExit(effect)`.
- Returns the exit's value if the exit is a success.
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
- Helper **`run(effect)`:**
  - Provides `layer` to:
    - Reads `effect`.
- Sets the handlers to `{ get: () => run( Effect.gen(function* () { const machine = yield* Machine; return …`.
- Calls `implement(counterContract).$context<PluginAuthContext>()`.
- Calls `os.router({ counter: { get: os.counter.get.handler(() => runOrThrow(handlers.get())), i…`.
- Sets the rpc to an object containing `get` and `session`.
- Returns an object containing `name`, `contract`, `openApiSchemas`, and `handlers`.

*Source: [service.ts:80–168](../../../../../../../examples/everything-dev/apps/app/api/src/service.ts#L80-L168)*
