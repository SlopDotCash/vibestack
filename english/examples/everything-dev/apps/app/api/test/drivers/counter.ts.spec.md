# counter.ts

*Source: [examples/everything-dev/apps/app/api/test/drivers/counter.ts](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts) · TypeScript · rev `b5328fa46411`*

## Overview

```mermaid
flowchart LR
    traceScopeLayer["traceScopeLayer"]
    TraceScope[("TraceScope")]
    receive["receive"]
    authForRole["authForRole"]
    observe["observe"]
    sharedStore["sharedStore"]
    driver["driver"]
    traceScopeLayer --> TraceScope
    receive --> TraceScope
    receive --> authForRole
    observe --> TraceScope
    observe --> sharedStore
    driver --> TraceScope
    driver --> traceScopeLayer
    driver --> receive
```

## Data Shapes & Contracts

### Services

| Service | Purpose / Operations | Source |
| :--- | :--- | :--- |
| **`TraceScope`** | extends Context.Service<TraceScope, { readonly prefix: string; readonly serviceFor: (key: string) => CounterServiceInst… | [counter.ts:16–19](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts#L16-L19) |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`CounterServiceInstance`** | type | `ReturnType<typeof createCounterService>` | [counter.ts:14](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts#L14) |

## Behavior

### `sharedStore`

*Returns `PgliteStateStore`.*

Calls `createPgliteStateStore()`.

*Source: [counter.ts:11](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts#L11)*

### `traceScopeLayer`

*Provides `TraceScope`.*

Calls `Layer.sync(TraceScope, () => { const prefix = `t${++traceSeq}`; const services = new Ma…`.

*Source: [counter.ts:21–35](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts#L21-L35)*

### `authForRole(by)`

*Takes `by`; returns `PluginAuthContext`.*

Returns an object containing `session`, `user`, `id`, and `activeOrganizationRole` if the by is "Admin", then returns an object containing `session`, `user`, `id`, and `activeOrganizationRole` when the by is "Member", otherwise returns `{ session: null }`.

*Source: [counter.ts:37–45](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts#L37-L45)*

### `receive(key, input, by?)`

*Takes `key` (text), `input`, and optional `by`; returns "accepted" or "refused"; requires `TraceScope`.*

- Obtains the `TraceScope` service.
- Calls `scope.serviceFor(key)`.
- Calls `authForRole(by)`.
- Sets the kind to whether the input is an object and the input is not `null ? (input as { readonly type?: unknown }…`.
- Runs `Effect.promise(async () => { try { if (kind === "increment") { await service.rpc.increm…`.

*Source: [counter.ts:47–71](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts#L47-L71)*

### `observe(key)`

*Takes `key` (text); returns `State`; requires `TraceScope`.*

- Obtains the `TraceScope` service.
- Runs `Effect.promise(() => scope.serviceFor(key).rpc.get())`.
- Runs `sharedStore.readRaw(`counter:${scope.prefix}:${key}`)`.
- Throws an error ("The public counter and its persisted state disagree") if `raw === undefined ? state.totalUpdates !== 0 : !isDeepStrictEqual(JSON.parse(raw), state)`.
- Returns the state.

*Source: [counter.ts:73–82](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts#L73-L82)*

### `driver`

Calls `effectDriver<Event, State, TraceScope, never>( traceScopeLayer, { dispatch: receive, re…`.

*Source: [counter.ts:84–87](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts#L84-L87)*
