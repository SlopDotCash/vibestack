# counter.ts

*Source: [examples/everything-dev/apps/app/api/test/drivers/counter.ts](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts) · TypeScript · rev `b5328fa46411`*

## Types & Contracts

- **`CounterServiceInstance`** *(type)* — ReturnType<typeof createCounterService> · [counter.ts:14](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts#L14)
- **`TraceScope`** *(service)* — extends Context.Service<TraceScope, { readonly prefix: string; readonly serviceFor: (key: string) => CounterServiceInst… · [counter.ts:16–19](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts#L16-L19)

## Behavior

### `sharedStore`

*Returns `PgliteStateStore`.*

Calls `createPgliteStateStore()` (as `sharedStore`).

*Source: [counter.ts:11](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts#L11)*

### `traceScopeLayer`

*Provides `TraceScope`.*

Calls `Layer.sync(TraceScope, () => { const prefix = `t${++traceSeq}`; const services = new Ma…` (as `traceScopeLayer`).

*Source: [counter.ts:21–35](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts#L21-L35)*

### `authForRole(by)`

*Takes `by`; returns `PluginAuthContext`.*

Returns `{ session: { user: { id: "u-admin" }, activeOrganizationRole: "admin" } }` if `by` is "Admin", returns `{ session: { user: { id: "u-member" }, activeOrganizationRole: "member" } }` if `by` is "Member", and returns `{ session: null }`.

*Source: [counter.ts:37–45](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts#L37-L45)*

### `receive(key, input, by?)`

*Takes `key` (`string`), `input`, and optional `by`; returns `"accepted" | "refused"`; requires `TraceScope`.*

- Gets the `TraceScope` service (as `scope`).
- Calls `scope.serviceFor(key)` (as `service`).
- Calls `authForRole(by)` (as `context`).
- Sets `kind` to `typeof input === "object" && input !== null ? (input as { readonly type?: unknown }…`.
- Runs `Effect.promise(async () => { try { if (kind === "increment") { await service.rpc.increm…`.

*Source: [counter.ts:47–71](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts#L47-L71)*

### `observe(key)`

*Takes `key` (`string`); returns `State`; requires `TraceScope`.*

- Gets the `TraceScope` service (as `scope`).
- Runs `Effect.promise(() => scope.serviceFor(key).rpc.get())` (as `state`).
- Runs `sharedStore.readRaw(`counter:${scope.prefix}:${key}`)` (as `raw`).
- Throws `Error` if `raw === undefined ? state.totalUpdates !== 0 : !isDeepStrictEqual(JSON.parse(raw), state)`.
- Returns `state`.

*Source: [counter.ts:73–82](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts#L73-L82)*

### `driver`

Calls `effectDriver<Event, State, TraceScope, never>( traceScopeLayer, { dispatch: receive, re…` (as `driver`).

*Source: [counter.ts:84–87](../../../../../../../../examples/everything-dev/apps/app/api/test/drivers/counter.ts#L84-L87)*
