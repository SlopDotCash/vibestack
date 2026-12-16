# lib.ts

*Source: [examples/dashboard/deploy/lib.ts](../../../../examples/dashboard/deploy/lib.ts) · TypeScript · rev `a5add9c0b0ad`*

## Types & Contracts

- **`CorruptStateError`** *(class)* — extends Error · [lib.ts:8–13](../../../../examples/dashboard/deploy/lib.ts#L8-L13)
- **`ParsedTokenTable`** *(interface)* — readonly `raw: string`, readonly `entries: readonly { readonly digest: Uint8Array; readonly sender: string }[]` · [lib.ts:37–40](../../../../examples/dashboard/deploy/lib.ts#L37-L40)
- **`TrackerMetaRow`** *(type)* — { readonly tasks: string; readonly owners: string; readonly last_id: number; readonly now: number; readonly last: string; } · [lib.ts:166–172](../../../../examples/dashboard/deploy/lib.ts#L166-L172)

## Behavior

### `MAX_BODY_BYTES`

*Returns `16384`.*

Sets `MAX_BODY_BYTES` to `16_384`.

*Source: [lib.ts:5](../../../../examples/dashboard/deploy/lib.ts#L5)*

### `SAFE_ROOM`

*Returns `RegExp`.*

Sets `SAFE_ROOM` to `/^[a-zA-Z0-9._-]{1,64}$/`.

*Source: [lib.ts:6](../../../../examples/dashboard/deploy/lib.ts#L6)*

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

*Source: [lib.ts:15–16](../../../../examples/dashboard/deploy/lib.ts#L15-L16)*

### `isJsonContentType(header)`

*Takes `header` (`string | null`); returns `boolean`.*

Calls `(header ?? "").trim().toLowerCase()` (as `normalized`), then returns `normalized === "application/json" || normalized.startsWith("application/json;")`.

*Source: [lib.ts:18–21](../../../../examples/dashboard/deploy/lib.ts#L18-L21)*

### `sha256(text)`

*Takes `text` (`string`); asynchronously returns `Promise<Uint8Array<ArrayBufferLike>>`.*

Returns `new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(text)))`.

*Source: [lib.ts:25–26](../../../../examples/dashboard/deploy/lib.ts#L25-L26)*

### `equalDigest(a, b)`

*Takes `a` (`Uint8Array`) and `b` (`Uint8Array`); returns `boolean`.*

- Returns `false` if `a.byteLength` is not `b.byteLength`.
- Sets `diff` to `0`.
- **For let i = 0; i < a.byteLength; i += 1:**
  - Updates `diff |= a[i]! ^ b[i]!`.
- Returns `diff === 0`.

*Source: [lib.ts:28–35](../../../../examples/dashboard/deploy/lib.ts#L28-L35)*

### `authenticateDashboardSender(rawTokens, authHeader)`

*Takes `rawTokens` (`string | undefined`) and `authHeader` (`string | null`); asynchronously returns `Promise<{ readonly ok: true; readonly by: string; } | { readonly ok: false; readonly status: 401 | 500; readonly error: string; }>`.*

- Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not configured" }` if `rawTokens` is not a string.
- Sets `table` to `cachedTokens` when `cachedTokens?.raw` is `rawTokens`, otherwise `undefined`.
- **If** `table` is missing or false:
  - Sets `parsed` to `undefined`.
  - Tries to updates `parsed = JSON.parse(rawTokens)`; if that fails, returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not a JSON object from token to sender…`.
  - Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not a JSON object from token to sender…` if `!isRecord(parsed)`.
  - Sets `entries` to `[]`.
  - **For each `[token, name]` in `Object.entries(parsed)`:**
    - Calls `TrackerModel.parseSender(name)` (as `by`).
    - Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not a JSON object from token to sender…` if `by` is missing or `token` is empty.
    - Appends `{ digest: await sha256(token), sender: by }` to `entries`.
  - Updates `table = { raw: rawTokens, entries }`.
  - Updates `cachedTokens = table`.
- Sets `token` to `/^Bearer (\S+)$/i.exec(authHeader ?? "")?.[1]`.
- Returns `{ ok: false, status: 401, error: "sign in with Authorization: Bearer <token>" }` if `token` is missing.
- Awaits `sha256(token)` (as `candidate`).
- Sets `matched` to `undefined`.
- **For each `entry` in `table.entries`:**
  - If `equalDigest(entry.digest, candidate)`, updates `matched = entry.sender`.
- Returns `{ ok: false, status: 401, error: "sign in with Authorization: Bearer <token>" }` if `matched` is missing.
- Returns `{ ok: true, by: matched }`.

*Source: [lib.ts:44–91](../../../../examples/dashboard/deploy/lib.ts#L44-L91)*

### `queryInteger(params, key, fallback?)`

*Takes `params` (`URLSearchParams`), `key` (`string`), and optional `fallback` (`number`); returns `number | undefined`.*

- Calls `params.getAll(key)` (as `values`).
- Returns `fallback` if `values.length` is missing or false.
- Returns `undefined` if `values.length` is not `1` or `!/^-?[0-9]+$/.test(values[0]!)`.
- Calls `Number(values[0])` (as `value`).
- Returns `Number.isSafeInteger(value) ? value : undefined`.

*Source: [lib.ts:96–102](../../../../examples/dashboard/deploy/lib.ts#L96-L102)*

### `readChatRequest(params, nowSeconds)`

spec/kernel.md, "Story: Only recent requests are accepted"

*Takes `params` (`URLSearchParams`) and `nowSeconds` (`number`); returns `{ readonly ok: false; readonly status: 400; readonly error: "send stamp in Unix seconds and an optional integer page"; readonly page?: undefined; } | { readonly ok: false; readonl…`.*

- Calls `queryInteger(params, "stamp")` (as `stamp`).
- Calls `queryInteger(params, "page", 0)` (as `page`).
- Returns `{ ok: false, status: 400, error: "send stamp in Unix seconds and an optional integer page…` if `stamp` is missing or `stamp` is below `0` or `page` is missing or `!Number.isSafeInteger(page * CHAT_PAGE_SIZE)`.
- Returns `{ ok: false, status: 403, error: "request outside the chat time window" }` if `!isFresh(nowSeconds, stamp, CHAT_WINDOW_SECONDS)`.
- Returns `{ ok: true, page }`.

*Source: [lib.ts:105–115](../../../../examples/dashboard/deploy/lib.ts#L105-L115)*

### `listChatTasks(tracker, by, page)`

spec/kernel.md, "Story: A list page never comes up empty"

*Takes `tracker` (`TrackerModel.Tracker`), `by` (`string`), and `page` (`number`); returns `{ readonly ok: false; readonly status: 403; readonly error: "only project members can list tasks"; readonly page?: undefined; readonly hasNext?: undefined; readonly tasks?: undefi…`.*

- Returns `{ ok: false, status: 403, error: "only project members can list tasks" }` if `!TrackerModel.isMember(tracker, by)`.
- Calls `pageStart(tracker.tasks.length, page, CHAT_PAGE_SIZE)` (as `start`).
- Sets `end` to `start + CHAT_PAGE_SIZE`.
- Calls `tracker.tasks.slice(start, end).map(({ id, status }) => ({ id, status }))` (as `tasks`).
- Returns `{ ok: true, page: start / CHAT_PAGE_SIZE, hasNext: end < tracker.tasks.length, tasks }`.

*Source: [lib.ts:118–126](../../../../examples/dashboard/deploy/lib.ts#L118-L126)*

### `authorizeProjectsEvent(tracker, event, by)`

*Takes `tracker` (`TrackerModel.Tracker`), `event` (`Projects.Event`), and `by` (`string`); returns `string | undefined`.*

Returns `by === "sheet" ? undefined : `${by} may not ${event.type} on projects`` if `event.type` is "handSetChannel", returns ``${by} may not ${event.type} on projects`` if `!TrackerModel.isMember(tracker, by)`, and returns `undefined`.

*Source: [lib.ts:136–148](../../../../examples/dashboard/deploy/lib.ts#L136-L148)*

### `authorizeTrackerEvent(event, by)`

*Takes `event` (`TrackerModel.Event`) and `by` (`string`); returns `string | undefined`.*

Returns `by === "clock" ? undefined : `${by} may not tick`` if `event.type` is "tick", returns `by === "notifier" ? undefined : `${by} may not notify`` if `event.type` is "notify", returns `by === "sheet" ? undefined : `${by} may not ${event.type}`` if `SHEET_TRACKER_EVENTS` already contains `event.type`, and returns `undefined`.

*Source: [lib.ts:150–164](../../../../examples/dashboard/deploy/lib.ts#L150-L164)*

### `parseTrackerSqlStrict(meta, sentRows)`

*Takes `meta` (`TrackerMetaRow | undefined`) and `sentRows` (`readonly { readonly note: string }[]`).*

- **If** `meta` is missing or false:
  - Throws `CorruptStateError` ("persisted tracker_sent rows exist without tracker_meta") if `sentRows` is non-empty.
  - Returns `undefined`.
- Sets `tasks` to `undefined`.
- Sets `owners` to `undefined`.
- Sets `sent` to `[]`.
- **Tries the following:**
  - Updates `tasks = JSON.parse(meta.tasks)`.
  - Updates `owners = JSON.parse(meta.owners)`.
  - **For each `row` in `sentRows`:**
    - Appends `JSON.parse(row.note)` to `sent`.
  **On failure:**
    - Throws `CorruptStateError` ("persisted tracker SQLite row contains invalid JSON").
- Calls `TrackerModel.parseState({ tasks, owners, lastId: meta.last_id, now: meta.now, sent, las…` (as `parsed`).
- Throws `CorruptStateError` ("persisted tracker SQLite state failed validation") if `parsed` is missing.
- Returns `parsed`.

*Source: [lib.ts:174–208](../../../../examples/dashboard/deploy/lib.ts#L174-L208)*

### `parseProjectsSqlStrict(row)`

*Takes `row` (`{ readonly state: string } | undefined`).*

- Returns `undefined` if `row` is missing or false.
- Sets `raw` to `undefined`.
- Tries to updates `raw = JSON.parse(row.state)`; if that fails, throws `CorruptStateError` ("persisted projects SQLite row contains invalid JSON").
- Calls `Projects.parseState(raw)` (as `parsed`).
- Throws `CorruptStateError` ("persisted projects SQLite state failed validation") if `parsed` is missing.
- Returns `parsed`.

*Source: [lib.ts:210–225](../../../../examples/dashboard/deploy/lib.ts#L210-L225)*

### `parseLegacyDashboardStrict(rawTracker, rawProjects)`

*Takes `rawTracker` and `rawProjects`; returns `{ readonly tracker?: TrackerModel.Tracker; readonly projects?: Projects.Registry; }`.*

- Sets `tracker` to `undefined`.
- **If** `rawTracker` is present:
  - Updates `tracker = TrackerModel.parseState(rawTracker)`.
  - Throws `CorruptStateError` ("persisted legacy tracker KV state failed validation") if `tracker` is missing.
- Sets `projects` to `undefined`.
- **If** `rawProjects` is present:
  - Updates `projects = Projects.parseState(rawProjects)`.
  - Throws `CorruptStateError` ("persisted legacy projects KV state failed validation") if `projects` is missing.
- Returns `{ tracker, projects }`.

*Source: [lib.ts:227–246](../../../../examples/dashboard/deploy/lib.ts#L227-L246)*
