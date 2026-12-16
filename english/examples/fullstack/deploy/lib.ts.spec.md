# lib.ts

*Source: [examples/fullstack/deploy/lib.ts](../../../../examples/fullstack/deploy/lib.ts) · TypeScript · rev `e66ab8a5172e`*

## Types & Contracts

- **`CorruptStateError`** *(class)* — extends Error · [lib.ts:7–12](../../../../examples/fullstack/deploy/lib.ts#L7-L12)
- **`TodoMetaRow`** *(interface)* — readonly `version: number`, readonly `todos: string` · [lib.ts:19–22](../../../../examples/fullstack/deploy/lib.ts#L19-L22)
- **`TodoLogRow`** *(interface)* — readonly `client: string`, readonly `seq: number`, readonly `op: string`, readonly `ok: number` · [lib.ts:24–29](../../../../examples/fullstack/deploy/lib.ts#L24-L29)

## Behavior

### `MAX_EVENT_BODY_BYTES`

*Returns `65536`.*

Sets the maximum event body bytes (`MAX_EVENT_BODY_BYTES`) to `65_536`.

*Source: [lib.ts:3](../../../../examples/fullstack/deploy/lib.ts#L3)*

### `MAX_SUBSCRIBERS`

*Returns `128`.*

Sets the maximum subscribers (`MAX_SUBSCRIBERS`) to 128.

*Source: [lib.ts:4](../../../../examples/fullstack/deploy/lib.ts#L4)*

### `SAFE_ROOM`

*Returns `RegExp`.*

Sets the safe room (`SAFE_ROOM`) to `/^[a-zA-Z0-9._-]{1,64}$/`.

*Source: [lib.ts:5](../../../../examples/fullstack/deploy/lib.ts#L5)*

### `isJsonContentType(header)`

*Takes `header` (`string | null`); returns `boolean`.*

Calls `(header ?? "").trim().toLowerCase()`, then returns whether the normalized is "application/json" or the normalized starts with "application/json;".

*Source: [lib.ts:14–17](../../../../examples/fullstack/deploy/lib.ts#L14-L17)*

### `parseTodoSqlStrict(meta, logRows)`

*Takes `meta` (`TodoMetaRow | undefined`) and `logRows` (`readonly TodoLogRow[]`).*

- When the metadata is missing:
  - Throws an error ("persisted todo_log rows exist without todo_meta") if the log rows is non-empty.
  - Returns nothing (`undefined`).
- Sets the raw to nothing (`undefined`).
- Tries to updates the raw to `{ version: meta.version, todos: JSON.parse(meta.todos) as u…`; if that fails, throws an error ("persisted todo SQLite row contains invalid JSON").
- Calls `parseState(raw)`.
- Throws an error ("persisted todo SQLite state failed validation") if the parsed is missing.
- Returns the parsed.

*Source: [lib.ts:31–61](../../../../examples/fullstack/deploy/lib.ts#L31-L61)*

### `parseLegacyTodoStrict(rawLegacy)`

*Takes `rawLegacy`.*

Returns nothing (`undefined`) if the raw legacy is missing, calls `parseState(rawLegacy)`, throws an error ("persisted legacy todo KV state failed validation") if the parsed is missing, and returns the parsed.

*Source: [lib.ts:63–70](../../../../examples/fullstack/deploy/lib.ts#L63-L70)*
