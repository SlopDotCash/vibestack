# storage.ts

*Source: [examples/everything-dev/apps/app/api/src/storage.ts](../../../../../../../examples/everything-dev/apps/app/api/src/storage.ts) · TypeScript · rev `93853c328667`*

## Data Shapes & Contracts

### `PluginStateStore` *(Data Shape)* · [storage.ts:5–9](../../../../../../../examples/everything-dev/apps/app/api/src/storage.ts#L5-L9)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **readRaw** | function returning `Effect.Effect<string` or `undefined>` | required, read-only |
| **writeRaw** | function returning `Effect.Effect<void>` | required, read-only |
| **deleteRaw** | function returning `Effect.Effect<void>` | optional, read-only |

### `PgliteStateStore` *(Data Shape)* · [storage.ts:11–15](../../../../../../../examples/everything-dev/apps/app/api/src/storage.ts#L11-L15)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **db** | `PGlite` | required, read-only |
| **ready** | async completion | required, read-only |
| **close** | function returning async completion | required, read-only |

## Behavior

### `createPgliteStateStore(dataDir?)`

*Takes optional `dataDir` (text); returns `PgliteStateStore`.*

- Sets the database to `new PGlite(dataDir)` when the data directory exists, otherwise `new PGlite()`.
- Calls `db.exec(CREATE_TABLE_SQL).then(() => undefined)`.
- **`readRaw(key)`** — Delegates to `Effect.promise(async () => { await ready; const result = await db.query<{ readonly payl…`.
- **`writeRaw(key, serialized)`** — Delegates to `Effect.promise(async () => { await ready; await db.query( "INSERT INTO machine_state (k…`.
- **`deleteRaw(key)`** — Delegates to `Effect.promise(async () => { await ready; await db.query("DELETE FROM machine_state WHE…`.
- **`close()`** — Closes the database.

*Source: [storage.ts:24–55](../../../../../../../examples/everything-dev/apps/app/api/src/storage.ts#L24-L55)*
