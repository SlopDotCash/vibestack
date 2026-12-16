# Module Specification: `lib.ts`

- **Source:** `examples/dashboard/deploy/lib.ts` (TypeScript, rev `a5add9c0b0ad`)
- **Coverage:** 22 explained · 1 partial · 0 opaque (23 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export class | `CorruptStateError` | extends Error | `lib.ts:L8-L13` |
| interface | `ParsedTokenTable` | readonly `raw: string`, readonly `entries: readonly { readonly digest: Uint8Array; readonly sender: string }[]` | `lib.ts:L37-L40` |
| export type | `TrackerMetaRow` | { readonly tasks: string; readonly owners: string; readonly last_id: number; readonly now: number; readonly last: strin… | `lib.ts:L166-L172` |

## Behaviors

### `MAX_BODY_BYTES` (exported value)

- **Contract (declared/inferred):** Returns `16384`

**Execution sequence:**
1. Sets `MAX_BODY_BYTES` to `16_384`.

<details>
<summary>Details & Provenance (`lib.ts:L5`, status: explained)</summary>

- Raw return type: `16384`
- Source span: `examples/dashboard/deploy/lib.ts:5-5` (offsets `155..192`, hash `e1bd1178e54e`)

</details>

### `SAFE_ROOM` (exported value)

- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Sets `SAFE_ROOM` to `/^[a-zA-Z0-9._-]{1,64}$/`.

<details>
<summary>Details & Provenance (`lib.ts:L6`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `examples/dashboard/deploy/lib.ts:6-6` (offsets `193..243`, hash `68742786dfaa`)

</details>

### `isRecord` (exported function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`lib.ts:L15-L16`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/dashboard/deploy/lib.ts:15-16` (offsets `389..538`, hash `6aca91f7bce7`)

</details>

### `isJsonContentType` (exported function)

- **Inputs:** `header: string | null`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `normalized`: Calls `(header ?? "").trim().toLowerCase()`.
2. Returns `normalized === "application/json" || normalized.startsWith("application/json;")`.

<details>
<summary>Details & Provenance (`lib.ts:L18-L21`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/dashboard/deploy/lib.ts:18-21` (offsets `540..761`, hash `8120e5250984`)

</details>

### `sha256` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Uint8Array<ArrayBufferLike>>`

**Execution sequence:**
1. Returns `new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(text)))`.

<details>
<summary>Details & Provenance (`lib.ts:L25-L26`, status: explained)</summary>

- Raw return type: `Promise<Uint8Array<ArrayBufferLike>>`
- Source span: `examples/dashboard/deploy/lib.ts:25-26` (offsets `799..937`, hash `bb440f8a8d48`)

</details>

### `equalDigest` (function)

- **Inputs:** `a: Uint8Array`, `b: Uint8Array`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `a.byteLength !== b.byteLength`:
   1. Returns `false`.
2. Sets `diff` to `0`.
3. **Loops (for)** over `let i = 0; i < a.byteLength; i += 1`:
   1. Mutates state: diff |= a[i]! ^ b[i]!.
4. Returns `diff === 0`.

<details>
<summary>Details & Provenance (`lib.ts:L28-L35`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/dashboard/deploy/lib.ts:28-35` (offsets `939..1171`, hash `911ec2313c4f`)

</details>

### `authenticateDashboardSender` (exported function)

- **Inputs:** `rawTokens: string | undefined`, `authHeader: string | null`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ readonly ok: true; readonly by: string; } | { readonly ok: false; readonly status: 401 | 500; readonly error: string; }>`

**Execution sequence:**
1. **If** `typeof rawTokens !== "string"`:
   1. Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not configured" }`.
2. Sets `table` to `cachedTokens?.raw === rawTokens ? cachedTokens : undefined`.
3. **If** `!table`:
   1. Sets `parsed` to `undefined`.
   2. **Runs protected scope** with failure handling:
      1. Mutates state: parsed = JSON.parse(rawTokens).
      **On failure** (`any exception`):
         1. Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not a JSON object from token to sender…`.
   3. **If** `!isRecord(parsed)`:
      1. Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not a JSON object from token to sender…`.
   4. Sets `entries` to `[]`.
   5. **Loops (for-of)** over `const [token, name] of Object.entries(parsed)`:
      1. Stores as `by`: Calls `TrackerModel.parseSender(name)`.
      2. **If** `by === undefined || token.length === 0`:
         1. Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not a JSON object from token to sender…`.
      3. Calls `entries.push({ digest: await sha256(token), sender: by })`.
   6. Mutates state: table = { raw: rawTokens, entries }.
   7. Mutates state: cachedTokens = table.
4. Sets `token` to `/^Bearer (\S+)$/i.exec(authHeader ?? "")?.[1]`.
5. **If** `token === undefined`:
   1. Returns `{ ok: false, status: 401, error: "sign in with Authorization: Bearer <token>" }`.
6. Stores as `candidate`: Awaits `sha256(token)`.
7. Sets `matched` to `undefined`.
8. **Loops (for-of)** over `const entry of table.entries`:
   1. **If** `equalDigest(entry.digest, candidate)`:
      1. Mutates state: matched = entry.sender.
9. **If** `matched === undefined`:
   1. Returns `{ ok: false, status: 401, error: "sign in with Authorization: Bearer <token>" }`.
10. Returns `{ ok: true, by: matched }`.

<details>
<summary>Details & Provenance (`lib.ts:L44-L91`, status: explained)</summary>

- Raw return type: `Promise<{ readonly ok: true; readonly by: string; } | { readonly ok: false; readonly status: 401 | 500; readonly error: string; }>`
- Source span: `examples/dashboard/deploy/lib.ts:44-91` (offsets `1367..3239`, hash `426c5c17c4cb`)

</details>

### `queryInteger` (function)

- **Inputs:** `params: URLSearchParams`, `key: string`, `fallback?: number`
- **Contract (declared/inferred):** Returns `number | undefined`

**Execution sequence:**
1. Stores as `values`: Calls `params.getAll(key)`.
2. **If** `!values.length`:
   1. Returns `fallback`.
3. **If** `values.length !== 1 || !/^-?[0-9]+$/.test(values[0]!)`:
   1. Returns `undefined`.
4. Stores as `value`: Calls `Number(values[0])`.
5. Returns `Number.isSafeInteger(value) ? value : undefined`.

<details>
<summary>Details & Provenance (`lib.ts:L96-L102`, status: explained)</summary>

- Raw return type: `number | undefined`
- Source span: `examples/dashboard/deploy/lib.ts:96-102` (offsets `3304..3658`, hash `471dcaa81765`)

</details>

### `readChatRequest` (exported function)

- **Author intent (comment):** spec/kernel.md, "Story: Only recent requests are accepted"
- **Inputs:** `params: URLSearchParams`, `nowSeconds: number`
- **Contract (declared/inferred):** Returns `{ readonly ok: false; readonly status: 400; readonly error: "send stamp in Unix seconds and an optional integer page"; readonly page?: undefined; } | { readonly ok: false; readonl…`

**Execution sequence:**
1. Stores as `stamp`: Calls `queryInteger(params, "stamp")`.
2. Stores as `page`: Calls `queryInteger(params, "page", 0)`.
3. **If** `stamp === undefined || stamp < 0 || page === undefined || !Number.isSafeInteger…`:
   1. Returns `{ ok: false, status: 400, error: "send stamp in Unix seconds and an optional integer page…`.
4. **If** `!isFresh(nowSeconds, stamp, CHAT_WINDOW_SECONDS)`:
   1. Returns `{ ok: false, status: 403, error: "request outside the chat time window" }`.
5. Returns `{ ok: true, page }`.

<details>
<summary>Details & Provenance (`lib.ts:L105-L115`, status: explained)</summary>

- Raw return type: `{ readonly ok: false; readonly status: 400; readonly error: "send stamp in Unix seconds and an optional integer page"; readonly page?: undefined; } | { readonly ok: false; readonl…`
- Source span: `examples/dashboard/deploy/lib.ts:105-115` (offsets `3722..4326`, hash `0350f80bdcdd`)

</details>

### `listChatTasks` (exported function)

- **Author intent (comment):** spec/kernel.md, "Story: A list page never comes up empty"
- **Inputs:** `tracker: TrackerModel.Tracker`, `by: string`, `page: number`
- **Contract (declared/inferred):** Returns `{ readonly ok: false; readonly status: 403; readonly error: "only project members can list tasks"; readonly page?: undefined; readonly hasNext?: undefined; readonly tasks?: undefi…`

**Execution sequence:**
1. **If** `!TrackerModel.isMember(tracker, by)`:
   1. Returns `{ ok: false, status: 403, error: "only project members can list tasks" }`.
2. Stores as `start`: Calls `pageStart(tracker.tasks.length, page, CHAT_PAGE_SIZE)`.
3. Sets `end` to `start + CHAT_PAGE_SIZE`.
4. Stores as `tasks`: Calls `tracker.tasks.slice(start, end).map(({ id, status }) => ({ id, status }))`.
5. Returns `{ ok: true, page: start / CHAT_PAGE_SIZE, hasNext: end < tracker.tasks.length, tasks }`.

<details>
<summary>Details & Provenance (`lib.ts:L118-L126`, status: explained)</summary>

- Raw return type: `{ readonly ok: false; readonly status: 403; readonly error: "only project members can list tasks"; readonly page?: undefined; readonly hasNext?: undefined; readonly tasks?: undefi…`
- Source span: `examples/dashboard/deploy/lib.ts:118-126` (offsets `4389..4932`, hash `b4eb0ce735ae`)

</details>

### `authorizeProjectsEvent` (exported function)

- **Inputs:** `tracker: TrackerModel.Tracker`, `event: Projects.Event`, `by: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `event.type === "handSetChannel"`:
   1. Returns `by === "sheet" ? undefined : `${by} may not ${event.type} on projects``.
2. **If** `!TrackerModel.isMember(tracker, by)`:
   1. Returns ``${by} may not ${event.type} on projects``.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`lib.ts:L136-L148`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `examples/dashboard/deploy/lib.ts:136-148` (offsets `5104..5496`, hash `6768ddcafb54`)

</details>

### `authorizeTrackerEvent` (exported function)

- **Inputs:** `event: TrackerModel.Event`, `by: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `event.type === "tick"`:
   1. Returns `by === "clock" ? undefined : `${by} may not tick``.
2. **If** `event.type === "notify"`:
   1. Returns `by === "notifier" ? undefined : `${by} may not notify``.
3. **If** `SHEET_TRACKER_EVENTS.has(event.type)`:
   1. Returns `by === "sheet" ? undefined : `${by} may not ${event.type}``.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`lib.ts:L150-L164`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `examples/dashboard/deploy/lib.ts:150-164` (offsets `5498..5951`, hash `2f0cea44269e`)

</details>

### `parseTrackerSqlStrict` (exported function)

- **Inputs:** `meta: TrackerMetaRow | undefined`, `sentRows: readonly { readonly note: string }[]`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `!meta`:
   1. **If** `sentRows.length > 0`:
      1. **Throws** `new CorruptStateError("persisted tracker_sent rows exist without tracker_meta")`.
   2. Returns `undefined`.
2. Sets `tasks` to `undefined`.
3. Sets `owners` to `undefined`.
4. Sets `sent` to `[]`.
5. **Runs protected scope** with failure handling:
   1. Mutates state: tasks = JSON.parse(meta.tasks).
   2. Mutates state: owners = JSON.parse(meta.owners).
   3. **Loops (for-of)** over `const row of sentRows`:
      1. Calls `sent.push(JSON.parse(row.note))`.
   **On failure** (`any exception`):
      1. **Throws** `new CorruptStateError("persisted tracker SQLite row contains invalid JSON")`.
6. Stores as `parsed`: Calls `TrackerModel.parseState({ tasks, owners, lastId: meta.last_id, now: meta.now, sent, las…`.
7. **If** `parsed === undefined`:
   1. **Throws** `new CorruptStateError("persisted tracker SQLite state failed validation")`.
8. Returns `parsed`.

<details>
<summary>Details & Provenance (`lib.ts:L174-L208`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/dashboard/deploy/lib.ts:174-208` (offsets `6118..7080`, hash `cf7b4952263f`)

</details>

### `parseProjectsSqlStrict` (exported function)

- **Inputs:** `row: { readonly state: string } | undefined`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `!row`:
   1. Returns `undefined`.
2. Sets `raw` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: raw = JSON.parse(row.state).
   **On failure** (`any exception`):
      1. **Throws** `new CorruptStateError("persisted projects SQLite row contains invalid JSON")`.
4. Stores as `parsed`: Calls `Projects.parseState(raw)`.
5. **If** `parsed === undefined`:
   1. **Throws** `new CorruptStateError("persisted projects SQLite state failed validation")`.
6. Returns `parsed`.

<details>
<summary>Details & Provenance (`lib.ts:L210-L225`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/dashboard/deploy/lib.ts:210-225` (offsets `7082..7584`, hash `a52dd6034181`)

</details>

### `parseLegacyDashboardStrict` (exported function)

- **Inputs:** `rawTracker: unknown`, `rawProjects: unknown`
- **Contract (declared/inferred):** Returns `{ readonly tracker?: TrackerModel.Tracker; readonly projects?: Projects.Registry; }`

**Execution sequence:**
1. Sets `tracker` to `undefined`.
2. **If** `rawTracker !== undefined`:
   1. Mutates state: tracker = TrackerModel.parseState(rawTracker).
   2. **If** `tracker === undefined`:
      1. **Throws** `new CorruptStateError("persisted legacy tracker KV state failed validation")`.
3. Sets `projects` to `undefined`.
4. **If** `rawProjects !== undefined`:
   1. Mutates state: projects = Projects.parseState(rawProjects).
   2. **If** `projects === undefined`:
      1. **Throws** `new CorruptStateError("persisted legacy projects KV state failed validation")`.
5. Returns `{ tracker, projects }`.

<details>
<summary>Details & Provenance (`lib.ts:L227-L246`, status: explained)</summary>

- Raw return type: `{ readonly tracker?: TrackerModel.Tracker; readonly projects?: Projects.Registry; }`
- Source span: `examples/dashboard/deploy/lib.ts:227-246` (offsets `7586..8335`, hash `1a717cfe9579`)

</details>
