# worker.ts

*Source: [examples/fullstack/deploy/worker.ts](../../../../examples/fullstack/deploy/worker.ts) · TypeScript · rev `2de9754960c8`*

## Types & Contracts

- **`Snapshot`** *(interface)* — readonly `version: number`, readonly `todos: readonly Todo[]` · [worker.ts:29–32](../../../../examples/fullstack/deploy/worker.ts#L29-L32)
- **`Answer`** *(interface)* — readonly `ok: boolean`, readonly `seq: number`, readonly `version: number`, readonly `todos: readonly Todo[]` · [worker.ts:34–39](../../../../examples/fullstack/deploy/worker.ts#L34-L39)
- **`TodoRoom`** *(class)* — extends DurableObject · [worker.ts:105–338](../../../../examples/fullstack/deploy/worker.ts#L105-L338)

## Behavior

### `jsonResponse(body, status?)`

*Takes `body` and optional `status` (`number`); returns `Response`.*

Returns `new Response(JSON.stringify(body), { status, headers: jsonHeaders })`.

*Source: [worker.ts:56–57](../../../../examples/fullstack/deploy/worker.ts#L56-L57)*

### `snapshotOf(state)`

*Takes `state` (`Server`); returns `Snapshot`.*

Returns `{ version: state.version, todos: state.todos, }`.

*Source: [worker.ts:59–62](../../../../examples/fullstack/deploy/worker.ts#L59-L62)*

### `sseFrame(snapshot)`

*Takes `snapshot` (`Snapshot`); returns `Uint8Array<ArrayBufferLike>`.*

Returns the result of `encoder.encode(`data: ${JSON.stringify(snapshot)}\n\n`)`.

*Source: [worker.ts:64–65](../../../../examples/fullstack/deploy/worker.ts#L64-L65)*

### `readTextBounded(request, maxBytes)`

*Takes `request` (`Request`) and `maxBytes` (`number`); asynchronously returns `Promise<{ readonly ok: true; readonly text: string; } | { readonly ok: false; readonly status: 400 | 413; }>`.*

- Calls `request.headers.get("content-length")` (as `contentLength`).
- **If** `contentLength` is not null:
  - Calls `Number(contentLength)` (as `parsedLength`).
  - Returns `{ ok: false, status: 413 }` if `parsedLength` is a finite number and `parsedLength` exceeds `maxBytes`.
- Returns `{ ok: false, status: 400 }` if `request.body` is missing or false.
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
      - Returns `{ ok: false, status: 413 }`.
    - Appends `value` to `chunks`.
  **On failure:**
    - Returns `{ ok: false, status: 400 }`.
- Sets `merged` to `new Uint8Array(total)`.
- Sets `offset` to `0`.
- **For each `chunk` in `chunks`:**
  - Saves `chunk` in `merged`.
  - Updates `offset += chunk.byteLength`.
- Returns `{ ok: true, text: new TextDecoder().decode(merged) }`.

*Source: [worker.ts:67–103](../../../../examples/fullstack/deploy/worker.ts#L67-L103)*

### `TodoRoom.hasTables()`

*Returns `boolean`.*

- Returns `true` if `this.tablesReady`.
- Calls `this.ctx.storage.sql .exec<{ name: string }>("SELECT name FROM sqlite_master WHERE type…` (as `found`).
- **If** `found.length` is `2`:
  - Updates `this.tablesReady = true`.
  - Returns `true`.
- Returns `false`.

*Source: [worker.ts:110–120](../../../../examples/fullstack/deploy/worker.ts#L110-L120)*

### `TodoRoom.ensureTables()`

Returns if `this.tablesReady`, calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS todo_meta (id INTEGER PRIMARY KE…`, calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS todo_log (idx INTEGER PRIMARY KE…`, and updates `this.tablesReady = true`.

*Source: [worker.ts:122–131](../../../../examples/fullstack/deploy/worker.ts#L122-L131)*

### `TodoRoom.ensureLoaded(createIfMissing)`

*Takes `createIfMissing` (`boolean`); returns `Server`.*

- Returns `this.cache` if `this.cache`.
- Calls `this.hasTables()` (as `tablesExist`).
- Calls `this.ctx.storage.kv.get<unknown>("server")` (as `rawLegacy`).
- **If** `tablesExist` is missing or false and `rawLegacy` is missing:
  - Returns `initial` if `createIfMissing` is missing or false.
  - Calls `this.ensureTables()`.
  - Updates `this.cache = initial`.
  - Returns `initial`.
- If `createIfMissing` or `rawLegacy` is present, calls `this.ensureTables()`.
- Sets `meta` to `tablesExist ? this.ctx.storage.sql .exec<TodoMetaRow>("SELECT version, todos FROM t…`.
- Sets `logRows` to `tablesExist ? this.ctx.storage.sql .exec<TodoLogRow>("SELECT client, seq, op, ok FR…`.
- Calls `parseTodoSqlStrict(meta, logRows)` (as `loaded`).
- **If** `rawLegacy` is present:
  - Calls `parseLegacyTodoStrict(rawLegacy)` (as `legacy`).
  - Calls `this.ctx.storage.transactionSync(() => { if (loaded === undefined && legacy !== undefin…`.
  - **If** `loaded` is missing and `legacy` is present:
    - Updates `this.cache = legacy`.
    - Returns `legacy`.
- Updates `this.cache = loaded ?? initial`.
- Returns `this.cache`.

*Source: [worker.ts:133–185](../../../../examples/fullstack/deploy/worker.ts#L133-L185)*

### `TodoRoom.broadcast(snapshot)`

*Takes `snapshot` (`Snapshot`).*

- Calls `sseFrame(snapshot)` (as `frame`).
- **For each `writer` in `[...this.subscribers]`:**
  - **If** `(writer.desiredSize ?? 0)` is at most `0`:
    - Removes `writer` from `this.subscribers`.
    - Reads `void writer.abort().catch(() => undefined)`.
    - Skips to the next iteration.
  - Reads `void writer.write(frame).catch(() => { this.subscribers.delete(writer); })`.

*Source: [worker.ts:187–199](../../../../examples/fullstack/deploy/worker.ts#L187-L199)*

### `TodoRoom.alarm()`

- Updates `this.cache = undefined`.
- Updates `this.tablesReady = false`.
- **For each `writer` in `[...this.subscribers]`:**
  - Removes `writer` from `this.subscribers`.
  - Reads `void writer.close().catch(() => undefined)`.
- Awaits `this.ctx.storage.deleteAll()`.

*Source: [worker.ts:201–209](../../../../examples/fullstack/deploy/worker.ts#L201-L209)*

### `TodoRoom.handleEvent(room, event)`

*Takes `room` (`string`) and `event` (`Event`); asynchronously returns `Promise<Answer>`.*

- Calls `this.ensureLoaded(true)` (as `current`).
- Sets `next` to `step(current, event)` when `enabled(current, event)`, otherwise `current`.
- **If** `next` is not `current`:
  - Calls `next.log.slice(current.log.length)` (as `appended`).
  - Sets `shouldWriteMeta` to `next.version !== current.version || current.log.length === 0`.
  - **Tries the following:**
    - Calls `this.ctx.storage.transactionSync(() => { if (shouldWriteMeta) { this.ctx.storage.sql.ex…`.
    - If `room` starts with `"smoke-"`, awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
    **If `error (error)` occurs:**
      - Updates `this.cache = undefined`.
      - Throws `error`.
  - Updates `this.cache = next`.
- Calls `snapshotOf(next)` (as `snap`).
- If `next.version` is not `current.version`, calls `this.broadcast(snap)`.
- Returns `{ ok: acceptedAs(next, event.client, event.seq, event.op), seq: event.seq, version: snap.…`.

*Source: [worker.ts:211–255](../../../../examples/fullstack/deploy/worker.ts#L211-L255)*

### `TodoRoom.fetch(request)`

*Takes `request` (`Request`); asynchronously returns `Promise<Response>`.*

- **Tries the following:**
  - Sets `url` to `new URL(request.url)`.
  - Sets `room` to `url.searchParams.get("room") ?? "default"`.
  - **If** `request.method` is "DELETE" and `url.pathname` is "/api/smoke":
    - If `room` does not start with `"smoke-"`, returns the result of `jsonResponse({ error: "only smoke rooms may be deleted" }, 403)`.
    - Awaits `this.alarm()`.
    - Returns the result of `jsonResponse({ ok: true, purged: room })`.
  - **If** `request.method` is "GET" and `url.pathname` is "/api/health":
    - Calls `this.ensureLoaded(false)` (as `state`).
    - Returns the result of `jsonResponse({ ok: true, example: "fullstack", version: state.version })`.
  - If `request.method` is "GET" and `url.pathname` is `snapshotRoute.path`, returns the result of `jsonResponse(snapshotOf(this.ensureLoaded(false)))`.
  - **If** `request.method` is "GET" and `url.pathname` is `streamRoute.path`:
    - If `this.subscribers.size` is at least `MAX_SUBSCRIBERS`, returns the result of `jsonResponse({ error: "too many subscribers" }, 503)`.
    - Calls `snapshotOf(this.ensureLoaded(false))` (as `initialSnap`).
    - Sets `{ readable, writable }` to `new TransformStream<Uint8Array, Uint8Array>( undefined, { highWaterMark: 16 }, { hi…`.
    - Calls `writable.getWriter()` (as `writer`).
    - Calls `this.subscribers.add(writer)`.
    - Reads `void writer.closed.catch(() => undefined).finally(() => { this.subscribers.delete(w…`.
    - Reads `void writer.write(sseFrame(initialSnap)).catch(() => { this.subscribers.delete(writ…`.
    - Calls `request.signal.addEventListener( "abort", () => { this.subscribers.delete(writer); void…`.
    - Returns `new Response(readable, { headers: { "content-type": "text/event-stream; charset=utf-8", "…`.
  - **If** `request.method` is "POST" and `url.pathname` is `eventsRoute.path`:
    - If `!isJsonContentType(request.headers.get("content-type"))`, returns the result of `jsonResponse({ error: "send application/json" }, 415)`.
    - Awaits `readTextBounded(request, MAX_EVENT_BODY_BYTES)` (as `raw`).
    - If `raw.ok` is missing or false, returns the result of `jsonResponse({ error: "not a well-formed request" }, raw.status === 413 ? 413 : 400)`.
    - Sets `parsedJson` to `undefined`.
    - Tries to updates `parsedJson = JSON.parse(raw.text)`; if that fails, returns the result of `jsonResponse({ error: "not a well-formed request" }, 400)`.
    - Calls `parseEvent(parsedJson)` (as `event`).
    - If `event` is missing, returns the result of `jsonResponse({ error: "not a well-formed request" }, 400)`.
    - Returns the result of `jsonResponse(await this.handleEvent(room, event))`.
  - Returns the result of `jsonResponse({ error: "not found" }, 404)`.
  **If `error (error)` occurs:**
    - If `error instanceof CorruptStateError`, returns the result of `jsonResponse({ error: "corrupt persisted state" }, 500)`.
    - Returns the result of `jsonResponse({ error: "internal server error" }, 500)`.

*Source: [worker.ts:257–337](../../../../examples/fullstack/deploy/worker.ts#L257-L337)*
