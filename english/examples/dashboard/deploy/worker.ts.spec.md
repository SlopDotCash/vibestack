# worker.ts

*Source: [examples/dashboard/deploy/worker.ts](../../../../examples/dashboard/deploy/worker.ts) · TypeScript · rev `81ede11aee17`*

## Types & Contracts

- **`DashboardState`** *(interface)* — readonly `tracker: TrackerModel.Tracker`, readonly `projects: Projects.Registry` · [worker.ts:22–25](../../../../examples/dashboard/deploy/worker.ts#L22-L25)
- **`EventResult`** *(type)* — { readonly ok: true; readonly target: "tracker"; readonly tracker: TrackerModel.Tracker… | { readonly ok: true; readonly target: "projects"; readonly projects: Projects.Registry;… | { readonly ok: false; readonly status: 400 | 403 | 409; readonly error: string; } · [worker.ts:27–43](../../../../examples/dashboard/deploy/worker.ts#L27-L43)
- **`TrackerDO`** *(class)* — extends DurableObject · [worker.ts:136–337](../../../../examples/dashboard/deploy/worker.ts#L136-L337)

## Behavior

### `jsonResponse(body, status?)`

*Takes `body` and optional `status` (`number`); returns `Response`.*

Returns `new Response(JSON.stringify(body), { status, headers: jsonHeaders })`.

*Source: [worker.ts:65–66](../../../../examples/dashboard/deploy/worker.ts#L65-L66)*

### `readJsonBounded(request, maxBytes)`

*Takes `request` (`Request`) and `maxBytes` (`number`); asynchronously returns `Promise<{ readonly ok: true; readonly data: unknown; } | { readonly ok: false; readonly status: 400 | 413; readonly error: string; }>`.*

- Calls `request.headers.get("content-length")` (as `contentLength`).
- **If** `contentLength` is not null:
  - Calls `Number(contentLength)` (as `parsedLength`).
  - Returns `{ ok: false, status: 413, error: "request body too large" }` if `parsedLength` is a finite number and `parsedLength` exceeds `maxBytes`.
- Returns `{ ok: false, status: 400, error: "invalid JSON body" }` if `request.body` is missing or false.
- Calls `request.body.getReader()` (as `reader`).
- Sets `chunks` to `[]`.
- Sets `total` to `0`.
- **Tries the following:**
  - **For ; ; :**
    - Awaits `reader.read()` (as `{ done, value }`).
    - If `done`, exits the loop.
    - Updates `total += value.byteLength`.
    - **If** `total` exceeds `maxBytes`:
      - Awaits `reader.cancel().catch(() => undefined)`.
      - Returns `{ ok: false, status: 413, error: "request body too large" }`.
    - Appends `value` to `chunks`.
  **On failure:**
    - Returns `{ ok: false, status: 400, error: "invalid JSON body" }`.
- Sets `merged` to `new Uint8Array(total)`.
- Sets `offset` to `0`.
- **For each `chunk` in `chunks`:**
  - Saves `chunk` in `merged`.
  - Updates `offset += chunk.byteLength`.
- Tries to returns `{ ok: true, data: JSON.parse(new TextDecoder().decode(merged)) as unknown }`; if that fails, returns `{ ok: false, status: 400, error: "invalid JSON body" }`.

*Source: [worker.ts:92–134](../../../../examples/dashboard/deploy/worker.ts#L92-L134)*

### `TrackerDO.hasTables()`

*Returns `boolean`.*

- Returns `true` if `this.tablesReady`.
- Calls `this.ctx.storage.sql .exec<{ name: string }>( "SELECT name FROM sqlite_master WHERE typ…` (as `found`).
- **If** `found.length` is `3`:
  - Updates `this.tablesReady = true`.
  - Returns `true`.
- Returns `false`.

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

*Takes `createIfMissing` (`boolean`); returns `DashboardState`.*

- Returns `this.cache` if `this.cache`.
- Calls `this.hasTables()` (as `tablesExist`).
- Calls `this.ctx.storage.kv.get<unknown>("tracker")` (as `rawLegacyTracker`).
- Calls `this.ctx.storage.kv.get<unknown>("projects")` (as `rawLegacyProjects`).
- Sets `hasLegacy` to `rawLegacyTracker !== undefined || rawLegacyProjects !== undefined`.
- **If** `tablesExist` is missing or false and `hasLegacy` is missing or false:
  - Returns `{ tracker: TrackerModel.initial, projects: Projects.initial }` if `createIfMissing` is missing or false.
  - Calls `this.ensureTables()`.
  - Updates `this.cache = { tracker: TrackerModel.initial, projects: Projects.initial…`.
  - Returns `this.cache`.
- If `createIfMissing` or `hasLegacy`, calls `this.ensureTables()`.
- Sets `metaRow` to `tablesExist ? this.ctx.storage.sql .exec<TrackerMetaRow>("SELECT tasks, owners, las…`.
- Sets `sentRows` to `tablesExist ? this.ctx.storage.sql .exec<{ note: string }>("SELECT note FROM tracke…`.
- Sets `projectsRow` to `tablesExist ? this.ctx.storage.sql .exec<{ state: string }>("SELECT state FROM proj…`.
- Calls `parseTrackerSqlStrict(metaRow, sentRows)` (as `tracker`).
- Calls `parseProjectsSqlStrict(projectsRow)` (as `projects`).
- **If** `hasLegacy`:
  - Calls `parseLegacyDashboardStrict(rawLegacyTracker, rawLegacyProjects)` (as `legacy`).
  - Calls `this.ctx.storage.transactionSync(() => { if (tracker === undefined && legacy.tracker !=…`.
- Updates `this.cache = { tracker: tracker ?? TrackerModel.initial, projects: proje…`.
- Returns `this.cache`.

*Source: [worker.ts:187–247](../../../../examples/dashboard/deploy/worker.ts#L187-L247)*

### `TrackerDO.getState()`

*Asynchronously returns `Promise<DashboardState>`.*

Returns the result of `this.ensureLoaded(false)`.

*Source: [worker.ts:249–251](../../../../examples/dashboard/deploy/worker.ts#L249-L251)*

### `TrackerDO.chatTasks(by, page)`

spec/kernel.md, "Story: A list page never comes up empty"

*Takes `by` (`string`) and `page` (`number`); asynchronously returns `Promise<{ readonly ok: false; readonly status: 403; readonly error: "only project members can list tasks"; readonly page?: undefined; readonly hasNext?: undefined; readonly tasks?…`.*

Returns the result of `listChatTasks(this.ensureLoaded(false).tracker, by, page)`.

*Source: [worker.ts:254–256](../../../../examples/dashboard/deploy/worker.ts#L254-L256)*

### `TrackerDO.purgeSmoke()`

Updates `this.cache = undefined`, updates `this.tablesReady = false`, and awaits `this.ctx.storage.deleteAll()`.

*Source: [worker.ts:258–262](../../../../examples/dashboard/deploy/worker.ts#L258-L262)*

### `TrackerDO.alarm()`

Updates `this.cache = undefined`, updates `this.tablesReady = false`, and awaits `this.ctx.storage.deleteAll()`.

*Source: [worker.ts:264–268](../../../../examples/dashboard/deploy/worker.ts#L264-L268)*

### `TrackerDO.applyEvent(room, payload, by)`

*Takes `room` (`string`), `payload`, and `by` (`string`); asynchronously returns `Promise<EventResult>`.*

- Returns `{ ok: false, status: 400, error: "body must be a JSON object" }` if `!isRecord(payload)`.
- Sets `target` to `"tracker"` when `payload.target` is missing, otherwise `payload.target`.
- Calls `this.ensureLoaded(true)` (as `current`).
- **If** `target` is "projects":
  - Calls `Projects.parseEvent(payload.event)` (as `event`).
  - Returns `{ ok: false, status: 400, error: "not a well-formed projects event" }` if `event` is missing.
  - Calls `authorizeProjectsEvent(current.tracker, event, by)` (as `forbidden`).
  - Returns `{ ok: false, status: 403, error: forbidden }` if `forbidden` is present.
  - Returns `{ ok: false, status: 409, error: `${event.type} is not allowed for projects` }` if `!Projects.enabled(current.projects, event)`.
  - Calls `Projects.step(current.projects, event)` (as `next`).
  - **Tries the following:**
    - Calls `this.ctx.storage.transactionSync(() => { this.writeProjectsMeta(next); })`.
    - If `room` starts with `"smoke-"`, awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
    **If `error (error)` occurs:**
      - Updates `this.cache = undefined`.
      - Throws `error`.
  - Updates `this.cache = { tracker: current.tracker, projects: next }`.
  - Returns `{ ok: true, target: "projects", projects: next }`.
- Returns `{ ok: false, status: 400, error: "target must be tracker or projects" }` if `target` is not "tracker".
- Calls `TrackerModel.parseEvent(payload.event)` (as `event`).
- Returns `{ ok: false, status: 400, error: "not a well-formed tracker event" }` if `event` is missing.
- Calls `authorizeTrackerEvent(event, by)` (as `forbidden`).
- Returns `{ ok: false, status: 403, error: forbidden }` if `forbidden` is present.
- Returns `{ ok: false, status: 409, error: `${event.type} is not allowed` }` if `!TrackerModel.enabled(current.tracker, event, by)`.
- Calls `TrackerModel.step(current.tracker, event, by)` (as `notified`).
- **Tries the following:**
  - Calls `this.ctx.storage.transactionSync(() => { this.writeTrackerMeta(notified.state); for (co…`.
  - If `room` starts with `"smoke-"`, awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
  **If `error (error)` occurs:**
    - Updates `this.cache = undefined`.
    - Throws `error`.
- Updates `this.cache = { tracker: notified.state, projects: current.projects }`.
- Returns `{ ok: true, target: "tracker", tracker: notified.state, out: notified.out }`.

*Source: [worker.ts:270–336](../../../../examples/dashboard/deploy/worker.ts#L270-L336)*
