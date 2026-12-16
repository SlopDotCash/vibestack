# lib.ts

*Source: [examples/dashboard/deploy/lib.ts](../../../../examples/dashboard/deploy/lib.ts) · TypeScript · rev `a5add9c0b0ad`*

## Types & Contracts

- **`CorruptStateError`** *(class)* — extends Error · [lib.ts:8–13](../../../../examples/dashboard/deploy/lib.ts#L8-L13)
- **`ParsedTokenTable`** *(interface)* — readonly `raw: string`, readonly `entries: readonly { readonly digest: Uint8Array; readonly sender: string }[]` · [lib.ts:37–40](../../../../examples/dashboard/deploy/lib.ts#L37-L40)
- **`TrackerMetaRow`** *(type)* — { readonly tasks: string; readonly owners: string; readonly last_id: number; readonly now: number; readonly last: string; } · [lib.ts:166–172](../../../../examples/dashboard/deploy/lib.ts#L166-L172)

## Behavior

### `MAX_BODY_BYTES`

*Returns `16384`.*

Sets the maximum body bytes (`MAX_BODY_BYTES`) to `16_384`.

*Source: [lib.ts:5](../../../../examples/dashboard/deploy/lib.ts#L5)*

### `SAFE_ROOM`

*Returns `RegExp`.*

Sets the safe room (`SAFE_ROOM`) to `/^[a-zA-Z0-9._-]{1,64}$/`.

*Source: [lib.ts:6](../../../../examples/dashboard/deploy/lib.ts#L6)*

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns whether the value is an object and the value is set and `!Array.isArray(value)`.

*Source: [lib.ts:15–16](../../../../examples/dashboard/deploy/lib.ts#L15-L16)*

### `isJsonContentType(header)`

*Takes `header` (`string | null`); returns `boolean`.*

Calls `(header ?? "").trim().toLowerCase()`, then returns whether the normalized is "application/json" or the normalized starts with "application/json;".

*Source: [lib.ts:18–21](../../../../examples/dashboard/deploy/lib.ts#L18-L21)*

### `sha256(text)`

*Takes `text` (`string`); asynchronously returns `Promise<Uint8Array<ArrayBufferLike>>`.*

Returns `new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(text)))`.

*Source: [lib.ts:25–26](../../../../examples/dashboard/deploy/lib.ts#L25-L26)*

### `equalDigest(a, b)`

*Takes `a` (`Uint8Array`) and `b` (`Uint8Array`); returns `boolean`.*

- Returns false if the a's byte length is not the b's byte length.
- Sets the diff to 0.
- For let i = 0; i < a.byteLength; i += 1:
  - Updates `diff |= a[i]! ^ b[i]!`.
- Returns whether the diff is 0.

*Source: [lib.ts:28–35](../../../../examples/dashboard/deploy/lib.ts#L28-L35)*

### `authenticateDashboardSender(rawTokens, authHeader)`

*Takes `rawTokens` (`string | undefined`) and `authHeader` (`string | null`); asynchronously returns `Promise<{ readonly ok: true; readonly by: string; } | { readonly ok: false; readonly status: 401 | 500; readonly error: string; }>`.*

- Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not configured" }` if the raw tokens is not a string.
- Sets the table to the cached tokens when the cached tokens' raw is the raw tokens, otherwise nothing (`undefined`).
- When the table is missing:
  - Sets the parsed to nothing (`undefined`).
  - Tries to updates the parsed to `JSON.parse(rawTokens)`; if that fails, returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not a JSON object from token to sender…`.
  - Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not a JSON object from token to sender…` if `!isRecord(parsed)`.
  - Sets the entries to an empty list.
  - For each `[token, name]` in `Object.entries(parsed)`:
    - Calls `TrackerModel.parseSender(name)`.
    - Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not a JSON object from token to sender…` if the by is missing or the token is empty.
    - Appends `{ digest: await sha256(token), sender: by }` to the entries.
  - Updates the table to `{ raw: rawTokens, entries }`.
  - Updates the cached tokens to the table.
- Sets the token to `/^Bearer (\S+)$/i.exec(authHeader ?? "")?.[1]`.
- Returns whether `{ ok: false, status: 401, error: "sign in with Authorization: Bearer <token>" }` if the token is missing.
- Awaits `sha256(token)`.
- Sets the matched to nothing (`undefined`).
- Walks through each entry in the table's entries:
  - If `equalDigest(entry.digest, candidate)`, updates the matched to its sender.
- Returns whether `{ ok: false, status: 401, error: "sign in with Authorization: Bearer <token>" }` when the matched is missing, otherwise returns `{ ok: true, by: matched }`.

*Source: [lib.ts:44–91](../../../../examples/dashboard/deploy/lib.ts#L44-L91)*

### `queryInteger(params, key, fallback?)`

*Takes `params` (`URLSearchParams`), `key` (`string`), and optional `fallback` (`number`); returns `number | undefined`.*

- Calls `params.getAll(key)`.
- Returns the fallback if the values' length is missing.
- Returns nothing (`undefined`) if the values' length is not 1 or `!/^-?[0-9]+$/.test(values[0]!)`.
- Parses the first item in the values as a number.
- Returns `Number.isSafeInteger(value) ? value : undefined`.

*Source: [lib.ts:96–102](../../../../examples/dashboard/deploy/lib.ts#L96-L102)*

### `readChatRequest(params, nowSeconds)`

spec/kernel.md, "Story: Only recent requests are accepted"

*Takes `params` (`URLSearchParams`) and `nowSeconds` (`number`); returns `{ readonly ok: false; readonly status: 400; readonly error: "send stamp in Unix seconds and an optional integer page"; readonly page?: undefined; } | { readonly ok: false; readonl…`.*

Calls `queryInteger(params, "stamp")`, calls `queryInteger(params, "page", 0)`, returns `{ ok: false, status: 400, error: "send stamp in Unix seconds and an optional integer page…` if the stamp is missing or the stamp is below 0 or the page is missing or `!Number.isSafeInteger(page * CHAT_PAGE_SIZE)`, and returns `{ ok: false, status: 403, error: "request outside the chat time window" }` when `!isFresh(nowSeconds, stamp, CHAT_WINDOW_SECONDS)`, otherwise returns `{ ok: true, page }`.

*Source: [lib.ts:105–115](../../../../examples/dashboard/deploy/lib.ts#L105-L115)*

### `listChatTasks(tracker, by, page)`

spec/kernel.md, "Story: A list page never comes up empty"

*Takes `tracker` (`TrackerModel.Tracker`), `by` (`string`), and `page` (`number`); returns `{ readonly ok: false; readonly status: 403; readonly error: "only project members can list tasks"; readonly page?: undefined; readonly hasNext?: undefined; readonly tasks?: undefi…`.*

- Returns `{ ok: false, status: 403, error: "only project members can list tasks" }` if `!TrackerModel.isMember(tracker, by)`.
- Calls `pageStart(tracker.tasks.length, page, CHAT_PAGE_SIZE)`.
- Sets the end to `start + CHAT_PAGE_SIZE`.
- Calls `tracker.tasks.slice(start, end).map(({ id, status }) => ({ id, status }))`.
- Returns whether `{ ok: true, page: start / CHAT_PAGE_SIZE, hasNext: end` is below `tracker.tasks.length, tasks }`.

*Source: [lib.ts:118–126](../../../../examples/dashboard/deploy/lib.ts#L118-L126)*

### `authorizeProjectsEvent(tracker, event, by)`

*Takes `tracker` (`TrackerModel.Tracker`), `event` (`Projects.Event`), and `by` (`string`); returns `string | undefined`.*

Returns whether the by is "sheet" ? undefined : `${by} may not ${event.type} on projects` if the event is a handSetChannel, then returns ``${by} may not ${event.type} on projects`` when `!TrackerModel.isMember(tracker, by)`, otherwise returns nothing (`undefined`).

*Source: [lib.ts:136–148](../../../../examples/dashboard/deploy/lib.ts#L136-L148)*

### `authorizeTrackerEvent(event, by)`

*Takes `event` (`TrackerModel.Event`) and `by` (`string`); returns `string | undefined`.*

Returns whether the by is "clock" ? undefined : `${by} may not tick` if the event is a tick, returns whether the by is "notifier" ? undefined : `${by} may not notify` if the event is a notify, and returns whether the by is "sheet" ? undefined : `${by} may not ${event.type}` when the sheet tracker events (`SHEET_TRACKER_EVENTS`) already contains the event's type, otherwise returns nothing (`undefined`).

*Source: [lib.ts:150–164](../../../../examples/dashboard/deploy/lib.ts#L150-L164)*

### `parseTrackerSqlStrict(meta, sentRows)`

*Takes `meta` (`TrackerMetaRow | undefined`) and `sentRows` (`readonly { readonly note: string }[]`).*

- When the metadata is missing:
  - Throws an error ("persisted tracker_sent rows exist without tracker_meta") if the sent rows is non-empty.
  - Returns nothing (`undefined`).
- Sets the tasks to nothing (`undefined`).
- Sets the owners to nothing (`undefined`).
- Sets the sent to an empty list.
- Tries the following:
  - Updates the tasks to `JSON.parse(meta.tasks)`.
  - Updates the owners to `JSON.parse(meta.owners)`.
  - Walks through each row in the sent rows:
    - Appends `JSON.parse(row.note)` to the sent.
  On failure:
    - Throws an error ("persisted tracker SQLite row contains invalid JSON").
- Calls `TrackerModel.parseState({ tasks, owners, lastId: meta.last_id, now: meta.now, sent, las…`.
- Throws an error ("persisted tracker SQLite state failed validation") if the parsed is missing.
- Returns the parsed.

*Source: [lib.ts:174–208](../../../../examples/dashboard/deploy/lib.ts#L174-L208)*

### `parseProjectsSqlStrict(row)`

*Takes `row` (`{ readonly state: string } | undefined`).*

- Returns nothing (`undefined`) if the row is missing.
- Sets the raw to nothing (`undefined`).
- Tries to updates the raw to `JSON.parse(row.state)`; if that fails, throws an error ("persisted projects SQLite row contains invalid JSON").
- Calls `Projects.parseState(raw)`.
- Throws an error ("persisted projects SQLite state failed validation") if the parsed is missing.
- Returns the parsed.

*Source: [lib.ts:210–225](../../../../examples/dashboard/deploy/lib.ts#L210-L225)*

### `parseLegacyDashboardStrict(rawTracker, rawProjects)`

*Takes `rawTracker` and `rawProjects`; returns `{ readonly tracker?: TrackerModel.Tracker; readonly projects?: Projects.Registry; }`.*

- Sets the tracker to nothing (`undefined`).
- When the raw tracker is present:
  - Updates the tracker to `TrackerModel.parseState(rawTracker)`.
  - Throws an error ("persisted legacy tracker KV state failed validation") if the tracker is missing.
- Sets the projects to nothing (`undefined`).
- When the raw projects is present:
  - Updates the projects to `Projects.parseState(rawProjects)`.
  - Throws an error ("persisted legacy projects KV state failed validation") if the projects is missing.
- Returns `tracker` and `projects`.

*Source: [lib.ts:227–246](../../../../examples/dashboard/deploy/lib.ts#L227-L246)*
