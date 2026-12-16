# lib.ts

*Source: [examples/fullstack/deploy/lib.ts](../../../../examples/fullstack/deploy/lib.ts) · TypeScript · rev `e66ab8a5172e`*

## Types & Contracts

- **`CorruptStateError`** *(class)* — extends Error · [lib.ts:7–12](../../../../examples/fullstack/deploy/lib.ts#L7-L12)
- **`TodoMetaRow`** *(interface)* — readonly `version: number`, readonly `todos: string` · [lib.ts:19–22](../../../../examples/fullstack/deploy/lib.ts#L19-L22)
- **`TodoLogRow`** *(interface)* — readonly `client: string`, readonly `seq: number`, readonly `op: string`, readonly `ok: number` · [lib.ts:24–29](../../../../examples/fullstack/deploy/lib.ts#L24-L29)

## Behavior

### `MAX_EVENT_BODY_BYTES`

*Returns `65536`.*

Sets `MAX_EVENT_BODY_BYTES` to `65_536`.

*Source: [lib.ts:3](../../../../examples/fullstack/deploy/lib.ts#L3)*

### `MAX_SUBSCRIBERS`

*Returns `128`.*

Sets `MAX_SUBSCRIBERS` to `128`.

*Source: [lib.ts:4](../../../../examples/fullstack/deploy/lib.ts#L4)*

### `SAFE_ROOM`

*Returns `RegExp`.*

Sets `SAFE_ROOM` to `/^[a-zA-Z0-9._-]{1,64}$/`.

*Source: [lib.ts:5](../../../../examples/fullstack/deploy/lib.ts#L5)*

### `isJsonContentType(header)`

*Takes `header` (`string | null`); returns `boolean`.*

Calls `(header ?? "").trim().toLowerCase()` (as `normalized`), then returns `normalized === "application/json" || normalized.startsWith("application/json;")`.

*Source: [lib.ts:14–17](../../../../examples/fullstack/deploy/lib.ts#L14-L17)*

### `parseTodoSqlStrict(meta, logRows)`

*Takes `meta` (`TodoMetaRow | undefined`) and `logRows` (`readonly TodoLogRow[]`).*

- **If** `meta` is missing or false:
  - Throws `CorruptStateError` ("persisted todo_log rows exist without todo_meta") if `logRows` is non-empty.
  - Returns `undefined`.
- Sets `raw` to `undefined`.
- Tries to updates `raw = { version: meta.version, todos: JSON.parse(meta.todos) as u…`; if that fails, throws `CorruptStateError` ("persisted todo SQLite row contains invalid JSON").
- Calls `parseState(raw)` (as `parsed`).
- Throws `CorruptStateError` ("persisted todo SQLite state failed validation") if `parsed` is missing.
- Returns `parsed`.

*Source: [lib.ts:31–61](../../../../examples/fullstack/deploy/lib.ts#L31-L61)*

### `parseLegacyTodoStrict(rawLegacy)`

*Takes `rawLegacy`.*

Returns `undefined` if `rawLegacy` is missing, calls `parseState(rawLegacy)` (as `parsed`), throws `CorruptStateError` ("persisted legacy todo KV state failed validation") if `parsed` is missing, and returns `parsed`.

*Source: [lib.ts:63–70](../../../../examples/fullstack/deploy/lib.ts#L63-L70)*
