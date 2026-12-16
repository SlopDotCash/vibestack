# Module Specification: `storage.ts`

- **Source:** `examples/everything-dev/apps/app/api/src/storage.ts` (TypeScript, rev `93853c328667`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `PluginStateStore` | readonly `readRaw: (key: string) => Effect.Effect<string \| undefined>`, readonly `writeRaw: (key: string, serialized: string) => Effect.Effect<void>`, readonly `deleteRaw?: (key: string) => Effect.Effect<void>` | `storage.ts:L5-L9` |
| export interface | `PgliteStateStore` | readonly `db: PGlite`, readonly `ready: Promise<void>`, readonly `close: () => Promise<void>` | `storage.ts:L11-L15` |

## Behaviors

### `createPgliteStateStore` (exported function)

- **Inputs:** `dataDir?: string`
- **Contract (declared/inferred):** Returns `PgliteStateStore`

**Execution sequence:**
1. Sets `db` to `dataDir ? new PGlite(dataDir) : new PGlite()`.
2. Stores as `ready`: Calls `db.exec(CREATE_TABLE_SQL).then(() => undefined)`.
3. **Implements service methods:**
   **Method** `readRaw(key)`:
      1. Returns result of: Calls `Effect.promise(async () => { await ready; const result = await db.query<{ readonly payl…`.
   **Method** `writeRaw(key, serialized)`:
      1. Returns result of: Calls `Effect.promise(async () => { await ready; await db.query( "INSERT INTO machine_state (k…`.
   **Method** `deleteRaw(key)`:
      1. Returns result of: Calls `Effect.promise(async () => { await ready; await db.query("DELETE FROM machine_state WHE…`.
   **Method** `close()`:
      1. Returns result of: Closes `db`.

<details>
<summary>Details & Provenance (`storage.ts:L24-L55`, status: explained)</summary>

- Raw return type: `PgliteStateStore`
- Source span: `examples/everything-dev/apps/app/api/src/storage.ts:24-55` (offsets `689..1702`, hash `a3f5cb6dd356`)

</details>
