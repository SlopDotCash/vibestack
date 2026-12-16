# lib.ts

*Source: [examples/dashboard/deploy/lib.ts](../../../../examples/dashboard/deploy/lib.ts) · TypeScript · rev `a5add9c0b0ad`*

## Overview

```mermaid
flowchart LR
    authenticateDashboardSender["authenticateDashboardSender"]
    sha256["sha256"]
    readChatRequest["readChatRequest"]
    queryInteger["queryInteger"]
    parseTrackerSqlStrict["parseTrackerSqlStrict"]
    CorruptStateError["CorruptStateError"]
    parseProjectsSqlStrict["parseProjectsSqlStrict"]
    parseLegacyDashboardStrict["parseLegacyDashboardStrict"]
    authenticateDashboardSender --> sha256
    readChatRequest --> queryInteger
    parseTrackerSqlStrict --> CorruptStateError
    parseProjectsSqlStrict --> CorruptStateError
    parseLegacyDashboardStrict --> CorruptStateError
```

## Data Shapes & Contracts

### `ParsedTokenTable` *(Data Shape)* · [lib.ts:37–40](../../../../examples/dashboard/deploy/lib.ts#L37-L40)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **raw** | text | required, read-only |
| **entries** | list of `{ readonly digest: Uint8Array; readonly sender: string }` | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`CorruptStateError`** | class | `extends Error` | [lib.ts:8–13](../../../../examples/dashboard/deploy/lib.ts#L8-L13) |
| **`TrackerMetaRow`** | type | `{ readonly tasks: string; readonly owners: string; readonly last_id: number; readonly now: number; readonly last: string; }` | [lib.ts:166–172](../../../../examples/dashboard/deploy/lib.ts#L166-L172) |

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

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [lib.ts:15–16](../../../../examples/dashboard/deploy/lib.ts#L15-L16)*

### `isJsonContentType(header)`

*Takes `header` (text or none); returns yes/no flag.*

Calls `(header ?? "").trim().toLowerCase()`, then returns whether the normalized is "application/json" or the normalized starts with "application/json;".

*Source: [lib.ts:18–21](../../../../examples/dashboard/deploy/lib.ts#L18-L21)*

### `sha256(text)`

*Takes `text` (text); asynchronously returns `Uint8Array<ArrayBufferLike>`.*

Returns `new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(text)))`.

*Source: [lib.ts:25–26](../../../../examples/dashboard/deploy/lib.ts#L25-L26)*

### `equalDigest(a, b)`

*Takes `a` (`Uint8Array`) and `b` (`Uint8Array`); returns yes/no flag.*

- Returns false if the a's byte length is not the b's byte length.
- Sets the diff to 0.
- For let i = 0; i < a.byteLength; i += 1:
  - Updates `diff |= a[i]! ^ b[i]!`.
- Returns whether the diff is 0.

*Source: [lib.ts:28–35](../../../../examples/dashboard/deploy/lib.ts#L28-L35)*

### `authenticateDashboardSender(rawTokens, authHeader)`

*Takes `rawTokens` (optional text) and `authHeader` (text or none); asynchronously returns `{ readonly ok: true; readonly by: string; } | { readonly ok: false; readonly status: 401 | 500; readonly error: string; }`.*

```mermaid
flowchart TD
    s1(["authenticateDashboardSender"])
    s2{"the raw tokens is not a string?"}
    s1 --> s2
    s3["Return { ok: false, status: 500, error: SEN…"]
    s2 -- "Yes" --> s3
    s4["Set table"]
    s2 --> s4
    s5{"the table is missing?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["Set token"]
    s5 --> s7
    s8{"the token is missing?"}
    s7 --> s8
    s9["Return { ok: false, status: 401, error: sig…"]
    s8 -- "Yes" --> s9
    s10["sha256(token)"]
    s8 --> s10
    s11["Set matched"]
    s10 --> s11
    s12["For each entry in table.entries"]
    s11 --> s12
    s13{"the matched is missing?"}
    s12 --> s13
    s14["Return { ok: false, status: 401, error: sig…"]
    s13 -- "Yes" --> s14
    s15(["Return { ok: true, by: matched }"])
    s13 --> s15
```

- Returns an object containing `ok`, `status`, and `error` if the raw tokens is not a string.
- Sets the table to the cached tokens when the cached tokens' raw is the raw tokens, otherwise nothing (`undefined`).
- When the table is missing:
  - Sets the parsed to nothing (`undefined`).
  - Tries to updates the parsed to `JSON.parse(rawTokens)`; if that fails, returns an object containing `ok`, `status`, and `error`.
  - Returns an object containing `ok`, `status`, and `error` if the parsed is not a record.
  - Sets the entries to an empty list.
  - Walks through each entry (`token` and `name`) in `Object.entries(parsed)`:
    - Calls `TrackerModel.parseSender(name)`.
    - Returns an object containing `ok`, `status`, and `error` if the by is missing or the token is empty.
    - Appends `{ digest: await sha256(token), sender: by }` to the entries.
  - Updates the table to `{ raw: rawTokens, entries }`.
  - Updates the cached tokens to the table.
- Sets the token to `/^Bearer (\S+)$/i.exec(authHeader ?? "")?.[1]`.
- Returns an object containing `ok`, `status`, and `error` if the token is missing.
- Awaits `sha256(token)`.
- Sets the matched to nothing (`undefined`).
- Walks through each entry in the table's entries:
  - If `equalDigest(entry.digest, candidate)`, updates the matched to its sender.
- Returns an object containing `ok`, `status`, and `error` when the matched is missing, otherwise returns `{ ok: true, by: matched }`.

*Source: [lib.ts:44–91](../../../../examples/dashboard/deploy/lib.ts#L44-L91)*

### `queryInteger(params, key, fallback?)`

*Takes `params` (`URLSearchParams`), `key` (text), and optional `fallback` (number); returns optional number.*

- Calls `params.getAll(key)`.
- Returns the fallback if the values' length is missing.
- Returns nothing (`undefined`) if the values' length is not 1 or `!/^-?[0-9]+$/.test(values[0]!)`.
- Parses the first item in the values as a number.
- Returns `Number.isSafeInteger(value) ? value : undefined`.

*Source: [lib.ts:96–102](../../../../examples/dashboard/deploy/lib.ts#L96-L102)*

### `readChatRequest(params, nowSeconds)`

spec/kernel.md, "Story: Only recent requests are accepted"

*Takes `params` (`URLSearchParams`) and `nowSeconds` (number); returns `{ readonly ok: false; readonly status: 400; readonly error: "send stamp in Unix seconds and an optional integer page"; readonly page?: undefined; } | { readonly ok: false; readonl…`.*

Calls `queryInteger(params, "stamp")`, calls `queryInteger(params, "page", 0)`, returns an object containing `ok`, `status`, and `error` if the stamp is missing or the stamp is below 0 or the page is missing or `page * CHAT_PAGE_SIZE` is not safe integer, and returns an object containing `ok`, `status`, and `error` when `!isFresh(nowSeconds, stamp, CHAT_WINDOW_SECONDS)`, otherwise returns `{ ok: true, page }`.

*Source: [lib.ts:105–115](../../../../examples/dashboard/deploy/lib.ts#L105-L115)*

### `listChatTasks(tracker, by, page)`

spec/kernel.md, "Story: A list page never comes up empty"

*Takes `tracker` (`TrackerModel.Tracker`), `by` (text), and `page` (number); returns `{ readonly ok: false; readonly status: 403; readonly error: "only project members can list tasks"; readonly page?: undefined; readonly hasNext?: undefined; readonly tasks?: undefi…`.*

- Returns an object containing `ok`, `status`, and `error` if `!TrackerModel.isMember(tracker, by)`.
- Calls `pageStart(tracker.tasks.length, page, CHAT_PAGE_SIZE)`.
- Sets the end to `start + CHAT_PAGE_SIZE`.
- Transforms each item of `tracker.tasks.slice(start, end)`.
- Returns an object containing `ok`, `page`, `hasNext`, and `tasks`.

*Source: [lib.ts:118–126](../../../../examples/dashboard/deploy/lib.ts#L118-L126)*

### `authorizeProjectsEvent(tracker, event, by)`

*Takes `tracker` (`TrackerModel.Tracker`), `event` (`Projects.Event`), and `by` (text); returns optional text.*

Returns whether the by is "sheet" ? undefined : `${by} may not ${event.type} on projects` if the event is a handSetChannel, then returns ``${by} may not ${event.type} on projects`` when `!TrackerModel.isMember(tracker, by)`, otherwise returns nothing (`undefined`).

*Source: [lib.ts:136–148](../../../../examples/dashboard/deploy/lib.ts#L136-L148)*

### `authorizeTrackerEvent(event, by)`

*Takes `event` (`TrackerModel.Event`) and `by` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["authorizeTrackerEvent"])
    s2{"the event is a tick?"}
    s1 --> s2
    s3["Return by === clock ? undefined : ${by} may…"]
    s2 -- "Yes" --> s3
    s4{"the event is a notify?"}
    s2 --> s4
    s5["Return by === notifier ? undefined : ${by} …"]
    s4 -- "Yes" --> s5
    s6{"the sheet tracker events (SHEET_TRACKER_EVE…?"}
    s4 --> s6
    s7["Return by === sheet ? undefined : ${by} may…"]
    s6 -- "Yes" --> s7
    s8(["Return undefined"])
    s6 --> s8
```

Returns whether the by is "clock" ? undefined : `${by} may not tick` if the event is a tick, returns whether the by is "notifier" ? undefined : `${by} may not notify` if the event is a notify, and returns whether the by is "sheet" ? undefined : `${by} may not ${event.type}` when the sheet tracker events (`SHEET_TRACKER_EVENTS`) already contains the event's type, otherwise returns nothing (`undefined`).

*Source: [lib.ts:150–164](../../../../examples/dashboard/deploy/lib.ts#L150-L164)*

### `parseTrackerSqlStrict(meta, sentRows)`

*Takes `meta` (optional `TrackerMetaRow`) and `sentRows` (list of `{ readonly note: string }`).*

```mermaid
flowchart TD
    s1(["parseTrackerSqlStrict"])
    s2{"the metadata is missing?"}
    s1 --> s2
    s3["Handle branch"]
    s2 -- "Yes" --> s3
    s4["Set tasks"]
    s2 --> s4
    s5["Set owners"]
    s4 --> s5
    s6["Set sent"]
    s5 --> s6
    s7["Protected scope + error handlers"]
    s6 --> s7
    s8["TrackerModel.parseState({ tasks, owners, last…"]
    s7 --> s8
    s9{"the parsed is missing?"}
    s8 --> s9
    s10["Fail: an error (persisted tracker SQLite st…"]
    s9 -- "Yes" --> s10
    s11(["Return parsed"])
    s9 --> s11
```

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

*Takes `row` (optional `{ readonly state: string }`).*

```mermaid
flowchart TD
    s1(["parseProjectsSqlStrict"])
    s2{"the row is missing?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set raw"]
    s2 --> s4
    s5["Protected scope + error handlers"]
    s4 --> s5
    s6["Projects.parseState(raw)"]
    s5 --> s6
    s7{"the parsed is missing?"}
    s6 --> s7
    s8["Fail: an error (persisted projects SQLite s…"]
    s7 -- "Yes" --> s8
    s9(["Return parsed"])
    s7 --> s9
```

- Returns nothing (`undefined`) if the row is missing.
- Sets the raw to nothing (`undefined`).
- Tries to updates the raw to `JSON.parse(row.state)`; if that fails, throws an error ("persisted projects SQLite row contains invalid JSON").
- Calls `Projects.parseState(raw)`.
- Throws an error ("persisted projects SQLite state failed validation") if the parsed is missing.
- Returns the parsed.

*Source: [lib.ts:210–225](../../../../examples/dashboard/deploy/lib.ts#L210-L225)*

### `parseLegacyDashboardStrict(rawTracker, rawProjects)`

*Takes `rawTracker` and `rawProjects`; returns `{ readonly tracker?: TrackerModel.Tracker; readonly projects?: Projects.Registry; }`.*

```mermaid
flowchart TD
    s1(["parseLegacyDashboardStrict"])
    s2["Set tracker"]
    s1 --> s2
    s3{"the raw tracker is present?"}
    s2 --> s3
    s4["tracker = TrackerModel.parseState(rawTracke…"]
    s3 -- "Yes" --> s4
    s5["Set projects"]
    s3 --> s5
    s6{"the raw projects is present?"}
    s5 --> s6
    s7["projects = Projects.parseState(rawProjects)"]
    s6 -- "Yes" --> s7
    s8(["Return { tracker, projects }"])
    s6 --> s8
```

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
