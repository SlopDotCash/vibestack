# worker.ts

*Source: [examples/dashboard/deploy/worker.ts](../../../../examples/dashboard/deploy/worker.ts) · TypeScript · rev `81ede11aee17`*

## Data Shapes & Contracts

### `DashboardState` *(Data Shape)* · [worker.ts:22–25](../../../../examples/dashboard/deploy/worker.ts#L22-L25)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **tracker** | `TrackerModel.Tracker` | required, read-only |
| **projects** | `Projects.Registry` | required, read-only |

### `TrackerDO` *(Class)* · [worker.ts:136–337](../../../../examples/dashboard/deploy/worker.ts#L136-L337)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **cache** | `DashboardState` | optional |
| **tablesReady** | yes/no flag | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`EventResult`** | type | `{ readonly ok: true; readonly target: "tracker"; readonly tracker: TrackerModel.Tracker… \| { readonly ok: true; readonly target: "projects"; readonly projects: Projects.Registry;… \| { readonly ok: false; readonly status: 400 \| 403 \| 409; readonly error: string; }` | [worker.ts:27–43](../../../../examples/dashboard/deploy/worker.ts#L27-L43) |

## Behavior

### `securityHeaders`

| Key | Value |
| :--- | :--- |
| `x-content-type-options` | "nosniff" |
| `x-frame-options` | "DENY" |
| `referrer-policy` | "strict-origin-when-cross-origin" |

*Source: [worker.ts:47–51](../../../../examples/dashboard/deploy/worker.ts#L47-L51)*

### `jsonResponse(body, status?)`

*Takes `body` and optional `status` (number); returns `Response`.*

Returns `new Response(JSON.stringify(body), { status, headers: jsonHeaders })`.

*Source: [worker.ts:65–66](../../../../examples/dashboard/deploy/worker.ts#L65-L66)*

### `readJsonBounded(request, maxBytes)`

*Takes `request` (`Request`) and `maxBytes` (number); asynchronously returns `{ readonly ok: true; readonly data: unknown; } | { readonly ok: false; readonly status: 400 | 413; readonly error: string; }`.*

```mermaid
flowchart TD
    s1(["readJsonBounded"])
    s2["request.headers.get(content-length)"]
    s1 --> s2
    s3{"the content length is set?"}
    s2 --> s3
    s4["Number(contentLength)"]
    s3 -- "Yes" --> s4
    s5{"the request's body is missing?"}
    s3 --> s5
    s6["Return { ok: false, status: 400, error: inv…"]
    s5 -- "Yes" --> s6
    s7["request.body.getReader()"]
    s5 --> s7
    s8["Set chunks"]
    s7 --> s8
    s9["Set total"]
    s8 --> s9
    s10["Protected scope + error handlers"]
    s9 --> s10
    s11["Set merged"]
    s10 --> s11
    s12["Set offset"]
    s11 --> s12
    s13["For each chunk in chunks"]
    s12 --> s13
    s14["Protected scope + error handlers"]
    s13 --> s14
```

- Calls `request.headers.get("content-length")`.
- When the content length is set:
  - Parses the content length as a number.
  - Returns an object containing `ok`, `status`, and `error` if the parsed length is a valid number exceeding the maximum bytes.
- Returns an object containing `ok`, `status`, and `error` if the request's body is missing.
- Calls `request.body.getReader()`.
- Sets the chunks to an empty list.
- Sets the total to 0.
- Tries the following:
  - For ; ; :
    - Awaits `reader.read()`.
    - If the done exists, exits the loop.
    - Updates `total += value.byteLength`.
    - When the total exceeds the maximum bytes:
      - Awaits `reader.cancel().catch(() => undefined)`.
      - Returns an object containing `ok`, `status`, and `error`.
    - Appends the value to the chunks.
  On failure:
    - Returns an object containing `ok`, `status`, and `error`.
- Sets the merged to `new Uint8Array(total)`.
- Sets the offset to 0.
- Walks through each chunk in the chunks:
  - Saves the chunk in the merged.
  - Updates `offset += chunk.byteLength`.
- Tries to returns an object containing `ok` and `data`; if that fails, returns an object containing `ok`, `status`, and `error`.

*Source: [worker.ts:92–134](../../../../examples/dashboard/deploy/worker.ts#L92-L134)*

### `TrackerDO.hasTables()`

*Returns yes/no flag.*

- Returns true if `this.tablesReady`.
- Calls `this.ctx.storage.sql .exec<{ name: string }>( "SELECT name FROM sqlite_master WHERE typ…`.
- When the found's length is 3:
  - Updates `this.tablesReady = true`.
  - Returns true.
- Returns false.

*Source: [worker.ts:140–152](../../../../examples/dashboard/deploy/worker.ts#L140-L152)*

### `TrackerDO.ensureTables()`

- Returns if `this.tablesReady`.
- Calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS tracker_meta (id INTEGER PRIMARY…`.
- Calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS tracker_sent (idx INTEGER PRIMAR…`.
- Calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS projects_meta (id INTEGER PRIMAR…`.
- Updates `this.tablesReady = true`.

*Source: [worker.ts:154–166](../../../../examples/dashboard/deploy/worker.ts#L154-L166)*

### `TrackerDO.writeTrackerMeta(tracker)`

spec/kernel.md, "Story: An ID is never issued twice"

*Takes `tracker` (`TrackerModel.Tracker`).*

Calls `this.ctx.storage.sql.exec( "INSERT OR REPLACE INTO tracker_meta (id, tasks, owners, las…`.

*Source: [worker.ts:169–178](../../../../examples/dashboard/deploy/worker.ts#L169-L178)*

### `TrackerDO.writeProjectsMeta(projects)`

*Takes `projects` (`Projects.Registry`).*

Calls `this.ctx.storage.sql.exec( "INSERT OR REPLACE INTO projects_meta (id, state) VALUES (1,…`.

*Source: [worker.ts:180–185](../../../../examples/dashboard/deploy/worker.ts#L180-L185)*

### `TrackerDO.ensureLoaded(createIfMissing)`

*Takes `createIfMissing` (yes/no flag); returns `DashboardState`.*

```mermaid
flowchart TD
    s1(["TrackerDO.ensureLoaded"])
    s2{"this.cache?"}
    s1 --> s2
    s3["Return this.cache"]
    s2 -- "Yes" --> s3
    s4["this.hasTables()"]
    s2 --> s4
    s5["this.ctx.storage.kv.getunknown(tracker)"]
    s4 --> s5
    s6["this.ctx.storage.kv.getunknown(projects)"]
    s5 --> s6
    s7["Set has legacy"]
    s6 --> s7
    s8{"the tables exist is missing and the has leg…?"}
    s7 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10{"the create if missing exists or the has leg…?"}
    s8 --> s10
    s11["this.ensureTables()"]
    s10 -- "Yes" --> s11
    s12["Set metadata row"]
    s10 --> s12
    s13["Set sent rows"]
    s12 --> s13
    s14["Set projects row"]
    s13 --> s14
    s15["parseTrackerSqlStrict(metaRow, sentRows)"]
    s14 --> s15
    s16["parseProjectsSqlStrict(projectsRow)"]
    s15 --> s16
    s17{"the has legacy exists?"}
    s16 --> s17
    s18["parseLegacyDashboardStrict(rawLegacyTracker…"]
    s17 -- "Yes" --> s18
    s19["this.cache = { tracker: tracker ?? TrackerMod…"]
    s17 --> s19
    s20(["Return this.cache"])
    s19 --> s20
```

- Returns its cache if `this.cache`.
- Calls `this.hasTables()`.
- Calls `this.ctx.storage.kv.get<unknown>("tracker")`.
- Calls `this.ctx.storage.kv.get<unknown>("projects")`.
- Sets the has legacy to whether the raw legacy tracker is present or the raw legacy projects is present.
- When the tables exist is missing and the has legacy is missing:
  - Returns an object containing `tracker` and `projects` if the create if missing is missing.
  - Calls `this.ensureTables()`.
  - Updates `this.cache = { tracker: TrackerModel.initial, projects: Projects.initial…`.
  - Returns its cache.
- If the create if missing exists or the has legacy exists, calls `this.ensureTables()`.
- Sets the metadata row to `tablesExist ? this.ctx.storage.sql .exec<TrackerMetaRow>("SELECT tasks, owners, las…`.
- Sets the sent rows to whether `tablesExist ? this.ctx.storage.sql .exec<{ note: string }>("SELECT note FROM tracke…`.
- Sets the projects row to whether `tablesExist ? this.ctx.storage.sql .exec<{ state: string }>("SELECT state FROM proj…`.
- Calls `parseTrackerSqlStrict(metaRow, sentRows)`.
- Calls `parseProjectsSqlStrict(projectsRow)`.
- When the has legacy exists:
  - Calls `parseLegacyDashboardStrict(rawLegacyTracker, rawLegacyProjects)`.
  - Calls `this.ctx.storage.transactionSync(() => { if (tracker === undefined && legacy.tracker !=…`.
- Updates `this.cache = { tracker: tracker ?? TrackerModel.initial, projects: proje…`.
- Returns its cache.

*Source: [worker.ts:187–247](../../../../examples/dashboard/deploy/worker.ts#L187-L247)*

### `TrackerDO.getState()`

*Asynchronously returns `DashboardState`.*

Delegates to `this.ensureLoaded(false)`.

*Source: [worker.ts:249–251](../../../../examples/dashboard/deploy/worker.ts#L249-L251)*

### `TrackerDO.chatTasks(by, page)`

spec/kernel.md, "Story: A list page never comes up empty"

*Takes `by` (text) and `page` (number); asynchronously returns `Promise<{ readonly ok: false; readonly status: 403; readonly error: "only project members can list tasks"; readonly page?: undefined; readonly hasNext?: undefined; readonly tasks?…`.*

Delegates to `listChatTasks(this.ensureLoaded(false).tracker, by, page)`.

*Source: [worker.ts:254–256](../../../../examples/dashboard/deploy/worker.ts#L254-L256)*

### `TrackerDO.purgeSmoke()`

Updates `this.cache = undefined`, updates `this.tablesReady = false`, and awaits `this.ctx.storage.deleteAll()`.

*Source: [worker.ts:258–262](../../../../examples/dashboard/deploy/worker.ts#L258-L262)*

### `TrackerDO.alarm()`

Updates `this.cache = undefined`, updates `this.tablesReady = false`, and awaits `this.ctx.storage.deleteAll()`.

*Source: [worker.ts:264–268](../../../../examples/dashboard/deploy/worker.ts#L264-L268)*

### `TrackerDO.applyEvent(room, payload, by)`

*Takes `room` (text), `payload`, and `by` (text); asynchronously returns `EventResult`.*

```mermaid
flowchart TD
    s1(["TrackerDO.applyEvent"])
    s2{"the payload is not a record?"}
    s1 --> s2
    s3["Return { ok: false, status: 400, error: bod…"]
    s2 -- "Yes" --> s3
    s4["Set target"]
    s2 --> s4
    s5["this.ensureLoaded(true)"]
    s4 --> s5
    s6{"the target is projects?"}
    s5 --> s6
    s7["Projects.parseEvent(payload.event)"]
    s6 -- "Yes" --> s7
    s8{"the target is not tracker?"}
    s6 --> s8
    s9["Return { ok: false, status: 400, error: tar…"]
    s8 -- "Yes" --> s9
    s10["TrackerModel.parseEvent(payload.event)"]
    s8 --> s10
    s11{"the event is missing?"}
    s10 --> s11
    s12["Return { ok: false, status: 400, error: not…"]
    s11 -- "Yes" --> s12
    s13["authorizeTrackerEvent(event, by)"]
    s11 --> s13
    s14{"the forbidden is present?"}
    s13 --> s14
    s15["Return { ok: false, status: 403, error: for…"]
    s14 -- "Yes" --> s15
    s16{"!TrackerModel.enabled(current.tracker, even…?"}
    s14 --> s16
    s17["Return { ok: false, status: 409, error: ${e…"]
    s16 -- "Yes" --> s17
    s18["TrackerModel.step(current.tracker, event, by)"]
    s16 --> s18
    s19["Protected scope + error handlers"]
    s18 --> s19
    s20["this.cache = { tracker: notified.state, proje…"]
    s19 --> s20
    s21(["Return { ok: true, target: tracker, tracke…"])
    s20 --> s21
```

- Returns an object containing `ok`, `status`, and `error` if the payload is not a record.
- Sets the target to "tracker" when the payload's target is missing, otherwise the payload's target.
- Calls `this.ensureLoaded(true)`.
- When the target is "projects":
  - Calls `Projects.parseEvent(payload.event)`.
  - Returns an object containing `ok`, `status`, and `error` if the event is missing.
  - Calls `authorizeProjectsEvent(current.tracker, event, by)`.
  - Returns `{ ok: false, status: 403, error: forbidden }` if the forbidden is present.
  - Returns an object containing `ok`, `status`, and `error` if `!Projects.enabled(current.projects, event)`.
  - Calls `Projects.step(current.projects, event)`.
  - Tries the following:
    - Calls `this.ctx.storage.transactionSync(() => { this.writeProjectsMeta(next); })`.
    - If the room starts with "smoke-", awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
    If `error (error)` occurs:
      - Updates `this.cache = undefined`.
      - Throws `error`.
  - Updates `this.cache = { tracker: current.tracker, projects: next }`.
  - Returns `{ ok: true, target: "projects", projects: next }`.
- Returns an object containing `ok`, `status`, and `error` if the target is not "tracker".
- Calls `TrackerModel.parseEvent(payload.event)`.
- Returns an object containing `ok`, `status`, and `error` if the event is missing.
- Calls `authorizeTrackerEvent(event, by)`.
- Returns `{ ok: false, status: 403, error: forbidden }` if the forbidden is present.
- Returns an object containing `ok`, `status`, and `error` if `!TrackerModel.enabled(current.tracker, event, by)`.
- Calls `TrackerModel.step(current.tracker, event, by)`.
- Tries the following:
  - Calls `this.ctx.storage.transactionSync(() => { this.writeTrackerMeta(notified.state); for (co…`.
  - If the room starts with "smoke-", awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
  If `error (error)` occurs:
    - Updates `this.cache = undefined`.
    - Throws `error`.
- Updates `this.cache = { tracker: notified.state, projects: current.projects }`.
- Returns an object containing `ok`, `target`, `tracker`, and `out`.

*Source: [worker.ts:270–336](../../../../examples/dashboard/deploy/worker.ts#L270-L336)*
