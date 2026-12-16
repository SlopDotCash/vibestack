# storage.ts

*Source: [examples/everything-dev/apps/app/api/src/storage.ts](../../../../../../../examples/everything-dev/apps/app/api/src/storage.ts) · TypeScript · rev `93853c328667`*

## Types & Contracts

- **`PluginStateStore`** *(interface)* — readonly `readRaw: (key: string) => Effect.Effect<string | undefined>`, readonly `writeRaw: (key: string, serialized: string) => Effect.Effect<void>`, readonly `deleteRaw?: (key: string) => Effect.Effect<void>` · [storage.ts:5–9](../../../../../../../examples/everything-dev/apps/app/api/src/storage.ts#L5-L9)
- **`PgliteStateStore`** *(interface)* — readonly `db: PGlite`, readonly `ready: Promise<void>`, readonly `close: () => Promise<void>` · [storage.ts:11–15](../../../../../../../examples/everything-dev/apps/app/api/src/storage.ts#L11-L15)

## Behavior

### `createPgliteStateStore(dataDir?)`

*Takes optional `dataDir` (`string`); returns `PgliteStateStore`.*

- Sets `db` to `new PGlite(dataDir)` when `dataDir`, otherwise `new PGlite()`.
- Calls `db.exec(CREATE_TABLE_SQL).then(() => undefined)` (as `ready`).
- **`readRaw(key)`** — Returns the result of `Effect.promise(async () => { await ready; const result = await db.query<{ readonly payl…`.
- **`writeRaw(key, serialized)`** — Returns the result of `Effect.promise(async () => { await ready; await db.query( "INSERT INTO machine_state (k…`.
- **`deleteRaw(key)`** — Returns the result of `Effect.promise(async () => { await ready; await db.query("DELETE FROM machine_state WHE…`.
- **`close()`** — Closes `db`.

*Source: [storage.ts:24–55](../../../../../../../examples/everything-dev/apps/app/api/src/storage.ts#L24-L55)*
