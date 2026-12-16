# Module Specification: `lib.ts`

- **Source:** `examples/fullstack/deploy/lib.ts` (TypeScript, rev `e66ab8a5172e`)
- **Coverage:** 9 explained · 0 partial · 0 opaque (9 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export class | `CorruptStateError` | extends Error | `lib.ts:L7-L12` |
| export interface | `TodoMetaRow` | readonly `version: number`, readonly `todos: string` | `lib.ts:L19-L22` |
| export interface | `TodoLogRow` | readonly `client: string`, readonly `seq: number`, readonly `op: string`, readonly `ok: number` | `lib.ts:L24-L29` |

## Behaviors

### `MAX_EVENT_BODY_BYTES` (exported value)

- **Contract (declared/inferred):** Returns `65536`

**Execution sequence:**
1. Sets `MAX_EVENT_BODY_BYTES` to `65_536`.

<details>
<summary>Details & Provenance (`lib.ts:L3`, status: explained)</summary>

- Raw return type: `65536`
- Source span: `examples/fullstack/deploy/lib.ts:3-3` (offsets `61..104`, hash `2758bc4f10e6`)

</details>

### `MAX_SUBSCRIBERS` (exported value)

- **Contract (declared/inferred):** Returns `128`

**Execution sequence:**
1. Sets `MAX_SUBSCRIBERS` to `128`.

<details>
<summary>Details & Provenance (`lib.ts:L4`, status: explained)</summary>

- Raw return type: `128`
- Source span: `examples/fullstack/deploy/lib.ts:4-4` (offsets `105..140`, hash `0f88bb1556c7`)

</details>

### `SAFE_ROOM` (exported value)

- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Sets `SAFE_ROOM` to `/^[a-zA-Z0-9._-]{1,64}$/`.

<details>
<summary>Details & Provenance (`lib.ts:L5`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `examples/fullstack/deploy/lib.ts:5-5` (offsets `141..191`, hash `68742786dfaa`)

</details>

### `isJsonContentType` (exported function)

- **Inputs:** `header: string | null`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `normalized`: Calls `(header ?? "").trim().toLowerCase()`.
2. Returns `normalized === "application/json" || normalized.startsWith("application/json;")`.

<details>
<summary>Details & Provenance (`lib.ts:L14-L17`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/fullstack/deploy/lib.ts:14-17` (offsets `337..558`, hash `8120e5250984`)

</details>

### `parseTodoSqlStrict` (exported function)

- **Inputs:** `meta: TodoMetaRow | undefined`, `logRows: readonly TodoLogRow[]`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `!meta`:
   1. **If** `logRows.length > 0`:
      1. **Throws** `new CorruptStateError("persisted todo_log rows exist without todo_meta")`.
   2. Returns `undefined`.
2. Sets `raw` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: raw = { version: meta.version, todos: JSON.parse(meta.todos) as u….
   **On failure** (`any exception`):
      1. **Throws** `new CorruptStateError("persisted todo SQLite row contains invalid JSON")`.
4. Stores as `parsed`: Calls `parseState(raw)`.
5. **If** `parsed === undefined`:
   1. **Throws** `new CorruptStateError("persisted todo SQLite state failed validation")`.
6. Returns `parsed`.

<details>
<summary>Details & Provenance (`lib.ts:L31-L61`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/deploy/lib.ts:31-61` (offsets `778..1629`, hash `80e6707e1176`)

</details>

### `parseLegacyTodoStrict` (exported function)

- **Inputs:** `rawLegacy: unknown`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `rawLegacy === undefined`:
   1. Returns `undefined`.
2. Stores as `parsed`: Calls `parseState(rawLegacy)`.
3. **If** `parsed === undefined`:
   1. **Throws** `new CorruptStateError("persisted legacy todo KV state failed validation")`.
4. Returns `parsed`.

<details>
<summary>Details & Provenance (`lib.ts:L63-L70`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/deploy/lib.ts:63-70` (offsets `1631..1941`, hash `cf5a48312a3f`)

</details>
