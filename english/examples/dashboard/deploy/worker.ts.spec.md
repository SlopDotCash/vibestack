# Module Specification: `worker.ts`

- **Source:** `examples/dashboard/deploy/worker.ts` (TypeScript, rev `81ede11aee17`)
- **Coverage:** 11 explained · 0 partial · 0 opaque (11 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `DashboardState` | readonly `tracker: TrackerModel.Tracker`, readonly `projects: Projects.Registry` | `worker.ts:L22-L25` |
| type | `EventResult` | \| { readonly ok: true; readonly target: "tracker"; readonly tracker: TrackerModel.Tracker; readonly out: readonly Track… | `worker.ts:L27-L43` |
| export class | `TrackerDO` | extends DurableObject | `worker.ts:L136-L337` |

## Behaviors

### `jsonResponse` (function)

- **Inputs:** `body: unknown`, `status: number`
- **Contract (declared/inferred):** Returns `Response`

**Execution sequence:**
1. Returns `new Response(JSON.stringify(body), { status, headers: jsonHeaders })`.

<details>
<summary>Details & Provenance (`worker.ts:L65-L66`, status: explained)</summary>

- Raw return type: `Response`
- Source span: `examples/dashboard/deploy/worker.ts:65-66` (offsets `1524..1649`, hash `a7f4b89dddaf`)

</details>

### `readJsonBounded` (function)

- **Inputs:** `request: Request`, `maxBytes: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ readonly ok: true; readonly data: unknown; } | { readonly ok: false; readonly status: 400 | 413; readonly error: string; }>`

**Execution sequence:**
1. Stores as `contentLength`: Calls `request.headers.get("content-length")`.
2. **If** `contentLength !== null`:
   1. Stores as `parsedLength`: Calls `Number(contentLength)`.
   2. **If** `Number.isFinite(parsedLength) && parsedLength > maxBytes`:
      1. Returns `{ ok: false, status: 413, error: "request body too large" }`.
3. **If** `!request.body`:
   1. Returns `{ ok: false, status: 400, error: "invalid JSON body" }`.
4. Stores as `reader`: Calls `request.body.getReader()`.
5. Sets `chunks` to `[]`.
6. Sets `total` to `0`.
7. **Runs protected scope** with failure handling:
   1. **Loops (for)** over `; ; `:
      1. Stores as `{ done, value }`: Awaits `reader.read()`.
      2. **If** `done`:
         1. **[Opaque expression]** `break;` (`worker.ts:L112`).
      3. Mutates state: total += value.byteLength.
      4. **If** `total > maxBytes`:
         1. Awaits `reader.cancel().catch(() => undefined)`.
         2. Returns `{ ok: false, status: 413, error: "request body too large" }`.
      5. Calls `chunks.push(value)`.
   **On failure** (`any exception`):
      1. Returns `{ ok: false, status: 400, error: "invalid JSON body" }`.
8. Sets `merged` to `new Uint8Array(total)`.
9. Sets `offset` to `0`.
10. **Loops (for-of)** over `const chunk of chunks`:
   1. Mutates state: Stores `chunk` → `offset` in `merged`.
   2. Mutates state: offset += chunk.byteLength.
11. **Runs protected scope** with failure handling:
   1. Returns `{ ok: true, data: JSON.parse(new TextDecoder().decode(merged)) as unknown }`.
   **On failure** (`any exception`):
      1. Returns `{ ok: false, status: 400, error: "invalid JSON body" }`.

<details>
<summary>Details & Provenance (`worker.ts:L92-L134`, status: explained)</summary>

- Raw return type: `Promise<{ readonly ok: true; readonly data: unknown; } | { readonly ok: false; readonly status: 400 | 413; readonly error: string; }>`
- Source span: `examples/dashboard/deploy/worker.ts:92-134` (offsets `2873..4320`, hash `a39c3ec9c0ca`)

</details>

### `TrackerDO.hasTables` (exported method)

- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `this.tablesReady`:
   1. Returns `true`.
2. Stores as `found`: Calls `this.ctx.storage.sql .exec<{ name: string }>( "SELECT name FROM sqlite_master WHERE typ…`.
3. **If** `found.length === 3`:
   1. Mutates state: this.tablesReady = true.
   2. Returns `true`.
4. Returns `false`.

<details>
<summary>Details & Provenance (`worker.ts:L140-L152`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/dashboard/deploy/worker.ts:140-152` (offsets `4437..4835`, hash `436fb933042a`)

</details>

### `TrackerDO.ensureTables` (exported method)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `this.tablesReady`:
   1. Returns `void`.
2. Calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS tracker_meta (id INTEGER PRIMARY…`.
3. Calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS tracker_sent (idx INTEGER PRIMAR…`.
4. Calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS projects_meta (id INTEGER PRIMAR…`.
5. Mutates state: this.tablesReady = true.

<details>
<summary>Details & Provenance (`worker.ts:L154-L166`, status: explained)</summary>

- Raw return type: `void`
- Source span: `examples/dashboard/deploy/worker.ts:154-166` (offsets `4839..5470`, hash `b899723932c4`)

</details>

### `TrackerDO.writeTrackerMeta` (exported method)

- **Author intent (comment):** spec/kernel.md, "Story: An ID is never issued twice"
- **Inputs:** `tracker: TrackerModel.Tracker`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `this.ctx.storage.sql.exec( "INSERT OR REPLACE INTO tracker_meta (id, tasks, owners, las…`.

<details>
<summary>Details & Provenance (`worker.ts:L169-L178`, status: explained)</summary>

- Raw return type: `void`
- Source span: `examples/dashboard/deploy/worker.ts:169-178` (offsets `5532..5884`, hash `6db6217a4ebb`)

</details>

### `TrackerDO.writeProjectsMeta` (exported method)

- **Inputs:** `projects: Projects.Registry`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `this.ctx.storage.sql.exec( "INSERT OR REPLACE INTO projects_meta (id, state) VALUES (1,…`.

<details>
<summary>Details & Provenance (`worker.ts:L180-L185`, status: explained)</summary>

- Raw return type: `void`
- Source span: `examples/dashboard/deploy/worker.ts:180-185` (offsets `5888..6096`, hash `d374e277f4e4`)

</details>

### `TrackerDO.ensureLoaded` (exported method)

- **Inputs:** `createIfMissing: boolean`
- **Contract (declared/inferred):** Returns `DashboardState`

**Execution sequence:**
1. **If** `this.cache`:
   1. Returns `this.cache`.
2. Stores as `tablesExist`: Calls `this.hasTables()`.
3. Stores as `rawLegacyTracker`: Calls `this.ctx.storage.kv.get<unknown>("tracker")`.
4. Stores as `rawLegacyProjects`: Calls `this.ctx.storage.kv.get<unknown>("projects")`.
5. Sets `hasLegacy` to `rawLegacyTracker !== undefined || rawLegacyProjects !== undefined`.
6. **If** `!tablesExist && !hasLegacy`:
   1. **If** `!createIfMissing`:
      1. Returns `{ tracker: TrackerModel.initial, projects: Projects.initial }`.
   2. Calls `this.ensureTables()`.
   3. Mutates state: this.cache = { tracker: TrackerModel.initial, projects: Projects.initial….
   4. Returns `this.cache`.
7. **If** `createIfMissing || hasLegacy`:
   1. Calls `this.ensureTables()`.
8. Sets `metaRow` to `tablesExist ? this.ctx.storage.sql .exec<TrackerMetaRow>("SELECT tasks, owners, las…`.
9. Sets `sentRows` to `tablesExist ? this.ctx.storage.sql .exec<{ note: string }>("SELECT note FROM tracke…`.
10. Sets `projectsRow` to `tablesExist ? this.ctx.storage.sql .exec<{ state: string }>("SELECT state FROM proj…`.
11. Stores as `tracker`: Calls `parseTrackerSqlStrict(metaRow, sentRows)`.
12. Stores as `projects`: Calls `parseProjectsSqlStrict(projectsRow)`.
13. **If** `hasLegacy`:
   1. Stores as `legacy`: Calls `parseLegacyDashboardStrict(rawLegacyTracker, rawLegacyProjects)`.
   2. Calls `this.ctx.storage.transactionSync(() => { if (tracker === undefined && legacy.tracker !=…`.
14. Mutates state: this.cache = { tracker: tracker ?? TrackerModel.initial, projects: proje….
15. Returns `this.cache`.

<details>
<summary>Details & Provenance (`worker.ts:L187-L247`, status: explained)</summary>

- Raw return type: `DashboardState`
- Source span: `examples/dashboard/deploy/worker.ts:187-247` (offsets `6100..8541`, hash `99264fcf7c8f`)

</details>

### `TrackerDO.getState` (exported method)

- **Contract (declared/inferred):** Asynchronously returns `Promise<DashboardState>`

**Execution sequence:**
1. Returns result of: Calls `this.ensureLoaded(false)`.

<details>
<summary>Details & Provenance (`worker.ts:L249-L251`, status: explained)</summary>

- Raw return type: `Promise<DashboardState>`
- Source span: `examples/dashboard/deploy/worker.ts:249-251` (offsets `8545..8629`, hash `7c297d2f5da8`)

</details>

### `TrackerDO.chatTasks` (exported method)

- **Author intent (comment):** spec/kernel.md, "Story: A list page never comes up empty"
- **Inputs:** `by: string`, `page: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ readonly ok: false; readonly status: 403; readonly error: "only project members can list tasks"; readonly page?: undefined; readonly hasNext?: undefined; readonly tasks?…`

**Execution sequence:**
1. Returns result of: Calls `listChatTasks(this.ensureLoaded(false).tracker, by, page)`.

<details>
<summary>Details & Provenance (`worker.ts:L254-L256`, status: explained)</summary>

- Raw return type: `Promise<{ readonly ok: false; readonly status: 403; readonly error: "only project members can list tasks"; readonly page?: undefined; readonly hasNext?: undefined; readonly tasks?…`
- Source span: `examples/dashboard/deploy/worker.ts:254-256` (offsets `8696..8813`, hash `494e42ea0982`)

</details>

### `TrackerDO.purgeSmoke` (exported method)

- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Mutates state: this.cache = undefined.
2. Mutates state: this.tablesReady = false.
3. Awaits `this.ctx.storage.deleteAll()`.

<details>
<summary>Details & Provenance (`worker.ts:L258-L262`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `examples/dashboard/deploy/worker.ts:258-262` (offsets `8817..8954`, hash `520595b2d63b`)

</details>

### `TrackerDO.alarm` (exported method)

- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Mutates state: this.cache = undefined.
2. Mutates state: this.tablesReady = false.
3. Awaits `this.ctx.storage.deleteAll()`.

<details>
<summary>Details & Provenance (`worker.ts:L264-L268`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `examples/dashboard/deploy/worker.ts:264-268` (offsets `8958..9090`, hash `4436ff7e6e8e`)

</details>

### `TrackerDO.applyEvent` (exported method)

- **Inputs:** `room: string`, `payload: unknown`, `by: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<EventResult>`

**Execution sequence:**
1. **If** `!isRecord(payload)`:
   1. Returns `{ ok: false, status: 400, error: "body must be a JSON object" }`.
2. Sets `target` to `payload.target === undefined ? "tracker" : payload.target`.
3. Stores as `current`: Calls `this.ensureLoaded(true)`.
4. **If** `target === "projects"`:
   1. Stores as `event`: Calls `Projects.parseEvent(payload.event)`.
   2. **If** `event === undefined`:
      1. Returns `{ ok: false, status: 400, error: "not a well-formed projects event" }`.
   3. Stores as `forbidden`: Calls `authorizeProjectsEvent(current.tracker, event, by)`.
   4. **If** `forbidden !== undefined`:
      1. Returns `{ ok: false, status: 403, error: forbidden }`.
   5. **If** `!Projects.enabled(current.projects, event)`:
      1. Returns `{ ok: false, status: 409, error: `${event.type} is not allowed for projects` }`.
   6. Stores as `next`: Calls `Projects.step(current.projects, event)`.
   7. **Runs protected scope** with failure handling:
      1. Calls `this.ctx.storage.transactionSync(() => { this.writeProjectsMeta(next); })`.
      2. **If** `room.startsWith("smoke-")`:
         1. Awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
      **On failure** (`error (error)`):
         1. Mutates state: this.cache = undefined.
         2. **Throws** `error`.
   8. Mutates state: this.cache = { tracker: current.tracker, projects: next }.
   9. Returns `{ ok: true, target: "projects", projects: next }`.
5. **If** `target !== "tracker"`:
   1. Returns `{ ok: false, status: 400, error: "target must be tracker or projects" }`.
6. Stores as `event`: Calls `TrackerModel.parseEvent(payload.event)`.
7. **If** `event === undefined`:
   1. Returns `{ ok: false, status: 400, error: "not a well-formed tracker event" }`.
8. Stores as `forbidden`: Calls `authorizeTrackerEvent(event, by)`.
9. **If** `forbidden !== undefined`:
   1. Returns `{ ok: false, status: 403, error: forbidden }`.
10. **If** `!TrackerModel.enabled(current.tracker, event, by)`:
   1. Returns `{ ok: false, status: 409, error: `${event.type} is not allowed` }`.
11. Stores as `notified`: Calls `TrackerModel.step(current.tracker, event, by)`.
12. **Runs protected scope** with failure handling:
   1. Calls `this.ctx.storage.transactionSync(() => { this.writeTrackerMeta(notified.state); for (co…`.
   2. **If** `room.startsWith("smoke-")`:
      1. Awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
   **On failure** (`error (error)`):
      1. Mutates state: this.cache = undefined.
      2. **Throws** `error`.
13. Mutates state: this.cache = { tracker: notified.state, projects: current.projects }.
14. Returns `{ ok: true, target: "tracker", tracker: notified.state, out: notified.out }`.

<details>
<summary>Details & Provenance (`worker.ts:L270-L336`, status: explained)</summary>

- Raw return type: `Promise<EventResult>`
- Source span: `examples/dashboard/deploy/worker.ts:270-336` (offsets `9094..11995`, hash `a9af3a1cf9f2`)

</details>
