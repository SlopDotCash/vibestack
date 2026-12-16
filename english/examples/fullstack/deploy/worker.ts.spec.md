# Module Specification: `worker.ts`

- **Source:** `examples/fullstack/deploy/worker.ts` (TypeScript, rev `2de9754960c8`)
- **Coverage:** 12 explained · 0 partial · 0 opaque (12 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `Snapshot` | readonly `version: number`, readonly `todos: readonly Todo[]` | `worker.ts:L29-L32` |
| interface | `Answer` | readonly `ok: boolean`, readonly `seq: number`, readonly `version: number`, readonly `todos: readonly Todo[]` | `worker.ts:L34-L39` |
| export class | `TodoRoom` | extends DurableObject | `worker.ts:L105-L338` |

## Behaviors

### `jsonResponse` (function)

- **Inputs:** `body: unknown`, `status: number`
- **Contract (declared/inferred):** Returns `Response`

**Execution sequence:**
1. Returns `new Response(JSON.stringify(body), { status, headers: jsonHeaders })`.

<details>
<summary>Details & Provenance (`worker.ts:L56-L57`, status: explained)</summary>

- Raw return type: `Response`
- Source span: `examples/fullstack/deploy/worker.ts:56-57` (offsets `1124..1249`, hash `a7f4b89dddaf`)

</details>

### `snapshotOf` (function)

- **Inputs:** `state: Server`
- **Contract (declared/inferred):** Returns `Snapshot`

**Execution sequence:**
1. Returns `{ version: state.version, todos: state.todos, }`.

<details>
<summary>Details & Provenance (`worker.ts:L59-L62`, status: explained)</summary>

- Raw return type: `Snapshot`
- Source span: `examples/fullstack/deploy/worker.ts:59-62` (offsets `1251..1353`, hash `799f40e433b8`)

</details>

### `sseFrame` (function)

- **Inputs:** `snapshot: Snapshot`
- **Contract (declared/inferred):** Returns `Uint8Array<ArrayBufferLike>`

**Execution sequence:**
1. Returns result of: Calls `encoder.encode(`data: ${JSON.stringify(snapshot)}\n\n`)`.

<details>
<summary>Details & Provenance (`worker.ts:L64-L65`, status: explained)</summary>

- Raw return type: `Uint8Array<ArrayBufferLike>`
- Source span: `examples/fullstack/deploy/worker.ts:64-65` (offsets `1355..1466`, hash `fdaf8c9027ab`)

</details>

### `readTextBounded` (function)

- **Inputs:** `request: Request`, `maxBytes: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ readonly ok: true; readonly text: string; } | { readonly ok: false; readonly status: 400 | 413; }>`

**Execution sequence:**
1. Stores as `contentLength`: Calls `request.headers.get("content-length")`.
2. **If** `contentLength !== null`:
   1. Stores as `parsedLength`: Calls `Number(contentLength)`.
   2. **If** `Number.isFinite(parsedLength) && parsedLength > maxBytes`:
      1. Returns `{ ok: false, status: 413 }`.
3. **If** `!request.body`:
   1. Returns `{ ok: false, status: 400 }`.
4. Stores as `reader`: Calls `request.body.getReader()`.
5. Sets `chunks` to `[]`.
6. Sets `total` to `0`.
7. **Runs protected scope** with failure handling:
   1. **Loops (for)** over `; ; `:
      1. Stores as `{ done, value }`: Awaits `reader.read()`.
      2. **If** `done`:
         1. **[Opaque expression]** `break;` (`worker.ts:L85`).
      3. Mutates state: total += value.byteLength.
      4. **If** `total > maxBytes`:
         1. Awaits `reader.cancel().catch(() => undefined)`.
         2. Returns `{ ok: false, status: 413 }`.
      5. Calls `chunks.push(value)`.
   **On failure** (`any exception`):
      1. Returns `{ ok: false, status: 400 }`.
8. Sets `merged` to `new Uint8Array(total)`.
9. Sets `offset` to `0`.
10. **Loops (for-of)** over `const chunk of chunks`:
   1. Mutates state: Stores `chunk` → `offset` in `merged`.
   2. Mutates state: offset += chunk.byteLength.
11. Returns `{ ok: true, text: new TextDecoder().decode(merged) }`.

<details>
<summary>Details & Provenance (`worker.ts:L67-L103`, status: explained)</summary>

- Raw return type: `Promise<{ readonly ok: true; readonly text: string; } | { readonly ok: false; readonly status: 400 | 413; }>`
- Source span: `examples/fullstack/deploy/worker.ts:67-103` (offsets `1468..2642`, hash `dd48c6921203`)

</details>

### `TodoRoom.hasTables` (exported method)

- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `this.tablesReady`:
   1. Returns `true`.
2. Stores as `found`: Calls `this.ctx.storage.sql .exec<{ name: string }>("SELECT name FROM sqlite_master WHERE type…`.
3. **If** `found.length === 2`:
   1. Mutates state: this.tablesReady = true.
   2. Returns `true`.
4. Returns `false`.

<details>
<summary>Details & Provenance (`worker.ts:L110-L120`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/fullstack/deploy/worker.ts:110-120` (offsets `2835..3192`, hash `24e217c9501a`)

</details>

### `TodoRoom.ensureTables` (exported method)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `this.tablesReady`:
   1. Returns `void`.
2. Calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS todo_meta (id INTEGER PRIMARY KE…`.
3. Calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS todo_log (idx INTEGER PRIMARY KE…`.
4. Mutates state: this.tablesReady = true.

<details>
<summary>Details & Provenance (`worker.ts:L122-L131`, status: explained)</summary>

- Raw return type: `void`
- Source span: `examples/fullstack/deploy/worker.ts:122-131` (offsets `3196..3670`, hash `1411d537b7b7`)

</details>

### `TodoRoom.ensureLoaded` (exported method)

- **Inputs:** `createIfMissing: boolean`
- **Contract (declared/inferred):** Returns `Server`

**Execution sequence:**
1. **If** `this.cache`:
   1. Returns `this.cache`.
2. Stores as `tablesExist`: Calls `this.hasTables()`.
3. Stores as `rawLegacy`: Calls `this.ctx.storage.kv.get<unknown>("server")`.
4. **If** `!tablesExist && rawLegacy === undefined`:
   1. **If** `!createIfMissing`:
      1. Returns `initial`.
   2. Calls `this.ensureTables()`.
   3. Mutates state: this.cache = initial.
   4. Returns `initial`.
5. **If** `createIfMissing || rawLegacy !== undefined`:
   1. Calls `this.ensureTables()`.
6. Sets `meta` to `tablesExist ? this.ctx.storage.sql .exec<TodoMetaRow>("SELECT version, todos FROM t…`.
7. Sets `logRows` to `tablesExist ? this.ctx.storage.sql .exec<TodoLogRow>("SELECT client, seq, op, ok FR…`.
8. Stores as `loaded`: Calls `parseTodoSqlStrict(meta, logRows)`.
9. **If** `rawLegacy !== undefined`:
   1. Stores as `legacy`: Calls `parseLegacyTodoStrict(rawLegacy)`.
   2. Calls `this.ctx.storage.transactionSync(() => { if (loaded === undefined && legacy !== undefin…`.
   3. **If** `loaded === undefined && legacy !== undefined`:
      1. Mutates state: this.cache = legacy.
      2. Returns `legacy`.
10. Mutates state: this.cache = loaded ?? initial.
11. Returns `this.cache`.

<details>
<summary>Details & Provenance (`worker.ts:L133-L185`, status: explained)</summary>

- Raw return type: `Server`
- Source span: `examples/fullstack/deploy/worker.ts:133-185` (offsets `3674..5533`, hash `b23d703e7b56`)

</details>

### `TodoRoom.broadcast` (exported method)

- **Inputs:** `snapshot: Snapshot`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `frame`: Calls `sseFrame(snapshot)`.
2. **Loops (for-of)** over `const writer of [...this.subscribers]`:
   1. **If** `(writer.desiredSize ?? 0) <= 0`:
      1. Mutates state: Removes `writer` from `this.subscribers`.
      2. **[Opaque expression]** `void writer.abort().catch(() => undefined)` (`worker.ts:L192`).
      3. **[Opaque expression]** `continue;` (`worker.ts:L193`).
   2. **[Opaque expression]** `void writer.write(frame).catch(() => { this.subscribers.delete(writer); })` (`worker.ts:L195-L197`).

<details>
<summary>Details & Provenance (`worker.ts:L187-L199`, status: explained)</summary>

- Raw return type: `void`
- Source span: `examples/fullstack/deploy/worker.ts:187-199` (offsets `5537..5939`, hash `45f7937fd901`)

</details>

### `TodoRoom.alarm` (exported method)

- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Mutates state: this.cache = undefined.
2. Mutates state: this.tablesReady = false.
3. **Loops (for-of)** over `const writer of [...this.subscribers]`:
   1. Mutates state: Removes `writer` from `this.subscribers`.
   2. **[Opaque expression]** `void writer.close().catch(() => undefined)` (`worker.ts:L206`).
4. Awaits `this.ctx.storage.deleteAll()`.

<details>
<summary>Details & Provenance (`worker.ts:L201-L209`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `examples/fullstack/deploy/worker.ts:201-209` (offsets `5943..6220`, hash `d332a5f969b3`)

</details>

### `TodoRoom.handleEvent` (exported method)

- **Inputs:** `room: string`, `event: Event`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Answer>`

**Execution sequence:**
1. Stores as `current`: Calls `this.ensureLoaded(true)`.
2. Sets `next` to `enabled(current, event) ? step(current, event) : current`.
3. **If** `next !== current`:
   1. Stores as `appended`: Calls `next.log.slice(current.log.length)`.
   2. Sets `shouldWriteMeta` to `next.version !== current.version || current.log.length === 0`.
   3. **Runs protected scope** with failure handling:
      1. Calls `this.ctx.storage.transactionSync(() => { if (shouldWriteMeta) { this.ctx.storage.sql.ex…`.
      2. **If** `room.startsWith("smoke-")`:
         1. Awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
      **On failure** (`error (error)`):
         1. Mutates state: this.cache = undefined.
         2. **Throws** `error`.
   4. Mutates state: this.cache = next.
4. Stores as `snap`: Calls `snapshotOf(next)`.
5. **If** `next.version !== current.version`:
   1. Calls `this.broadcast(snap)`.
6. Returns `{ ok: acceptedAs(next, event.client, event.seq, event.op), seq: event.seq, version: snap.…`.

<details>
<summary>Details & Provenance (`worker.ts:L211-L255`, status: explained)</summary>

- Raw return type: `Promise<Answer>`
- Source span: `examples/fullstack/deploy/worker.ts:211-255` (offsets `6224..7751`, hash `9b1885558503`)

</details>

### `TodoRoom.fetch` (exported method)

- **Inputs:** `request: Request`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Response>`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Sets `url` to `new URL(request.url)`.
   2. Sets `room` to `url.searchParams.get("room") ?? "default"`.
   3. **If** `request.method === "DELETE" && url.pathname === "/api/smoke"`:
      1. **If** `!room.startsWith("smoke-")`:
         1. Returns result of: Calls `jsonResponse({ error: "only smoke rooms may be deleted" }, 403)`.
      2. Awaits `this.alarm()`.
      3. Returns result of: Calls `jsonResponse({ ok: true, purged: room })`.
   4. **If** `request.method === "GET" && url.pathname === "/api/health"`:
      1. Stores as `state`: Calls `this.ensureLoaded(false)`.
      2. Returns result of: Calls `jsonResponse({ ok: true, example: "fullstack", version: state.version })`.
   5. **If** `request.method === "GET" && url.pathname === snapshotRoute.path`:
      1. Returns result of: Calls `jsonResponse(snapshotOf(this.ensureLoaded(false)))`.
   6. **If** `request.method === "GET" && url.pathname === streamRoute.path`:
      1. **If** `this.subscribers.size >= MAX_SUBSCRIBERS`:
         1. Returns result of: Calls `jsonResponse({ error: "too many subscribers" }, 503)`.
      2. Stores as `initialSnap`: Calls `snapshotOf(this.ensureLoaded(false))`.
      3. Sets `{ readable, writable }` to `new TransformStream<Uint8Array, Uint8Array>( undefined, { highWaterMark: 16 }, { hi…`.
      4. Stores as `writer`: Calls `writable.getWriter()`.
      5. Calls `this.subscribers.add(writer)`.
      6. **[Opaque expression]** `void writer.closed.catch(() => undefined).finally(() => { this.subscribers.delete(w…` (`worker.ts:L287-L289`).
      7. **[Opaque expression]** `void writer.write(sseFrame(initialSnap)).catch(() => { this.subscribers.delete(writ…` (`worker.ts:L290-L292`).
      8. Calls `request.signal.addEventListener( "abort", () => { this.subscribers.delete(writer); void…`.
      9. Returns `new Response(readable, { headers: { "content-type": "text/event-stream; charset=utf-8", "…`.
   7. **If** `request.method === "POST" && url.pathname === eventsRoute.path`:
      1. **If** `!isJsonContentType(request.headers.get("content-type"))`:
         1. Returns result of: Calls `jsonResponse({ error: "send application/json" }, 415)`.
      2. Stores as `raw`: Awaits `readTextBounded(request, MAX_EVENT_BODY_BYTES)`.
      3. **If** `!raw.ok`:
         1. Returns result of: Calls `jsonResponse({ error: "not a well-formed request" }, raw.status === 413 ? 413 : 400)`.
      4. Sets `parsedJson` to `undefined`.
      5. **Runs protected scope** with failure handling:
         1. Mutates state: parsedJson = JSON.parse(raw.text).
         **On failure** (`any exception`):
            1. Returns result of: Calls `jsonResponse({ error: "not a well-formed request" }, 400)`.
      6. Stores as `event`: Calls `parseEvent(parsedJson)`.
      7. **If** `event === undefined`:
         1. Returns result of: Calls `jsonResponse({ error: "not a well-formed request" }, 400)`.
      8. Returns result of: Calls `jsonResponse(await this.handleEvent(room, event))`.
   8. Returns result of: Calls `jsonResponse({ error: "not found" }, 404)`.
   **On failure** (`error (error)`):
      1. **If** `error instanceof CorruptStateError`:
         1. Returns result of: Calls `jsonResponse({ error: "corrupt persisted state" }, 500)`.
      2. Returns result of: Calls `jsonResponse({ error: "internal server error" }, 500)`.

<details>
<summary>Details & Provenance (`worker.ts:L257-L337`, status: explained)</summary>

- Raw return type: `Promise<Response>`
- Source span: `examples/fullstack/deploy/worker.ts:257-337` (offsets `7755..11027`, hash `c27a95f2137e`)

</details>
