# Module Specification: `counter.ts`

- **Source:** `examples/everything-dev/apps/app/api/test/drivers/counter.ts` (TypeScript, rev `b5328fa46411`)
- **Coverage:** 9 explained · 0 partial · 0 opaque (9 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `CounterServiceInstance` | ReturnType<typeof createCounterService> | `counter.ts:L14` |
| service | `TraceScope` | extends Context.Service<TraceScope, { readonly prefix: string; readonly serviceFor: (key: string) => CounterServiceInst… | `counter.ts:L16-L19` |

## Behaviors

### `sharedStore` (value)

- **Contract (declared/inferred):** Returns `PgliteStateStore`

**Execution sequence:**
1. Stores as `sharedStore`: Calls `createPgliteStateStore()`.

<details>
<summary>Details & Provenance (`counter.ts:L11`, status: explained)</summary>

- Raw return type: `PgliteStateStore`
- Source span: `examples/everything-dev/apps/app/api/test/drivers/counter.ts:11-11` (offsets `538..583`, hash `38fd99e7175d`)

</details>

### `traceScopeLayer` (value)

- **Contract (declared/inferred):** Provides `TraceScope`

**Execution sequence:**
1. Stores as `traceScopeLayer`: Calls `Layer.sync(TraceScope, () => { const prefix = `t${++traceSeq}`; const services = new Ma…`.

<details>
<summary>Details & Provenance (`counter.ts:L21-L35`, status: explained)</summary>

- Raw Effect type: `Layer.Layer<TraceScope, never, never>`
- Source span: `examples/everything-dev/apps/app/api/test/drivers/counter.ts:21-35` (offsets `844..1273`, hash `a6d6c563420c`)

</details>

### `authForRole` (function)

- **Inputs:** `by: unknown`
- **Contract (declared/inferred):** Returns `PluginAuthContext`

**Execution sequence:**
1. **If** `by === "Admin"`:
   1. Returns `{ session: { user: { id: "u-admin" }, activeOrganizationRole: "admin" } }`.
2. **If** `by === "Member"`:
   1. Returns `{ session: { user: { id: "u-member" }, activeOrganizationRole: "member" } }`.
3. Returns `{ session: null }`.

<details>
<summary>Details & Provenance (`counter.ts:L37-L45`, status: explained)</summary>

- Raw return type: `PluginAuthContext`
- Source span: `examples/everything-dev/apps/app/api/test/drivers/counter.ts:37-45` (offsets `1275..1590`, hash `5ff260be4b77`)

</details>

### `receive` (effect_function)

- **Inputs:** `key: string`, `input: unknown`, `by?: unknown`
- **Contract (declared/inferred):** Returns `"accepted" | "refused"`; no typed Effect failures; requires `TraceScope`

**Execution sequence:**
1. Stores as `scope`: Acquires service `TraceScope`.
2. Stores as `service`: Calls `scope.serviceFor(key)`.
3. Stores as `context`: Calls `authForRole(by)`.
4. Sets `kind` to `typeof input === "object" && input !== null ? (input as { readonly type?: unknown }…`.
5. Returns result of: Runs `Effect.promise(async () => { try { if (kind === "increment") { await service.rpc.increm…`.

<details>
<summary>Details & Provenance (`counter.ts:L47-L71`, status: explained)</summary>

- Raw Effect type: `Effect.Effect<"accepted" | "refused", never, TraceScope>`
- Source span: `examples/everything-dev/apps/app/api/test/drivers/counter.ts:47-71` (offsets `1592..2625`, hash `d87d66bd06fd`)

</details>

### `observe` (effect_function)

- **Inputs:** `key: string`
- **Contract (declared/inferred):** Returns `State`; no typed Effect failures; requires `TraceScope`

**Execution sequence:**
1. Stores as `scope`: Acquires service `TraceScope`.
2. Stores as `state`: Runs `Effect.promise(() => scope.serviceFor(key).rpc.get())`.
3. Stores as `raw`: Runs `sharedStore.readRaw(`counter:${scope.prefix}:${key}`)`.
4. **If** `raw === undefined ? state.totalUpdates !== 0 : !isDeepStrictEqual(JSON.parse(ra…`:
   1. **Throws** `new Error("The public counter and its persisted state disagree")`.
5. Returns `state`.

<details>
<summary>Details & Provenance (`counter.ts:L73-L82`, status: explained)</summary>

- Raw Effect type: `Effect.Effect<State, never, TraceScope>`
- Source span: `examples/everything-dev/apps/app/api/test/drivers/counter.ts:73-82` (offsets `2627..3091`, hash `ec235b429a04`)

</details>

### `driver` (exported value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `driver`: Calls `effectDriver<Event, State, TraceScope, never>( traceScopeLayer, { dispatch: receive, re…`.

<details>
<summary>Details & Provenance (`counter.ts:L84-L87`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/everything-dev/apps/app/api/test/drivers/counter.ts:84-87` (offsets `3093..3226`, hash `1f20d7218d9d`)

</details>
