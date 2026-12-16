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

Delegates to `encoder.encode(`data: ${JSON.stringify(snapshot)}\n\n`)`.

*Source: [worker.ts:64–65](../../../../examples/fullstack/deploy/worker.ts#L64-L65)*

### `readTextBounded(request, maxBytes)`

*Takes `request` (`Request`) and `maxBytes` (`number`); asynchronously returns `Promise<{ readonly ok: true; readonly text: string; } | { readonly ok: false; readonly status: 400 | 413; }>`.*

- Calls `request.headers.get("content-length")`.
- When the content length is set:
  - Parses the content length as a number.
  - Returns `{ ok: false, status: 413 }` if the parsed length is a valid number exceeding the maximum bytes.
- Returns `{ ok: false, status: 400 }` if the request's body is missing.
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
      - Returns `{ ok: false, status: 413 }`.
    - Appends the value to the chunks.
  On failure:
    - Returns `{ ok: false, status: 400 }`.
- Sets the merged to `new Uint8Array(total)`.
- Sets the offset to 0.
- Walks through each chunk in the chunks:
  - Saves the chunk in the merged.
  - Updates `offset += chunk.byteLength`.
- Returns `{ ok: true, text: new TextDecoder().decode(merged) }`.

*Source: [worker.ts:67–103](../../../../examples/fullstack/deploy/worker.ts#L67-L103)*

### `TodoRoom.hasTables()`

*Returns `boolean`.*

- Returns true if `this.tablesReady`.
- Calls `this.ctx.storage.sql .exec<{ name: string }>("SELECT name FROM sqlite_master WHERE type…`.
- When the found's length is 2:
  - Updates `this.tablesReady = true`.
  - Returns true.
- Returns false.

*Source: [worker.ts:110–120](../../../../examples/fullstack/deploy/worker.ts#L110-L120)*

### `TodoRoom.ensureTables()`

Returns if `this.tablesReady`, calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS todo_meta (id INTEGER PRIMARY KE…`, calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS todo_log (idx INTEGER PRIMARY KE…`, and updates `this.tablesReady = true`.

*Source: [worker.ts:122–131](../../../../examples/fullstack/deploy/worker.ts#L122-L131)*

### `TodoRoom.ensureLoaded(createIfMissing)`

*Takes `createIfMissing` (`boolean`); returns `Server`.*

- Returns its cache if `this.cache`.
- Calls `this.hasTables()`.
- Calls `this.ctx.storage.kv.get<unknown>("server")`.
- When the tables exist is missing and the raw legacy is missing:
  - Returns the initial if the create if missing is missing.
  - Calls `this.ensureTables()`.
  - Updates `this.cache = initial`.
  - Returns the initial.
- If the create if missing exists or the raw legacy is present, calls `this.ensureTables()`.
- Sets the metadata to whether `tablesExist ? this.ctx.storage.sql .exec<TodoMetaRow>("SELECT version, todos FROM t…`.
- Sets the log rows to whether `tablesExist ? this.ctx.storage.sql .exec<TodoLogRow>("SELECT client, seq, op, ok FR…`.
- Calls `parseTodoSqlStrict(meta, logRows)`.
- When the raw legacy is present:
  - Calls `parseLegacyTodoStrict(rawLegacy)`.
  - Calls `this.ctx.storage.transactionSync(() => { if (loaded === undefined && legacy !== undefin…`.
  - When the loaded is missing and the legacy is present:
    - Updates `this.cache = legacy`.
    - Returns the legacy.
- Updates `this.cache = loaded ?? initial`.
- Returns its cache.

*Source: [worker.ts:133–185](../../../../examples/fullstack/deploy/worker.ts#L133-L185)*

### `TodoRoom.broadcast(snapshot)`

*Takes `snapshot` (`Snapshot`).*

- Calls `sseFrame(snapshot)`.
- Walks through each writer in `[...this.subscribers]`:
  - When `(writer.desiredSize ?? 0)` is at most 0:
    - Removes the writer from its subscribers.
    - Reads `void writer.abort().catch(() => undefined)`.
    - Skips to the next iteration.
  - Reads `void writer.write(frame).catch(() => { this.subscribers.delete(writer); })`.

*Source: [worker.ts:187–199](../../../../examples/fullstack/deploy/worker.ts#L187-L199)*

### `TodoRoom.alarm()`

- Updates `this.cache = undefined`.
- Updates `this.tablesReady = false`.
- Walks through each writer in `[...this.subscribers]`:
  - Removes the writer from its subscribers.
  - Reads `void writer.close().catch(() => undefined)`.
- Awaits `this.ctx.storage.deleteAll()`.

*Source: [worker.ts:201–209](../../../../examples/fullstack/deploy/worker.ts#L201-L209)*

### `TodoRoom.handleEvent(room, event)`

*Takes `room` (`string`) and `event` (`Event`); asynchronously returns `Promise<Answer>`.*

- Calls `this.ensureLoaded(true)`.
- Sets the next to `step(current, event)` when `enabled(current, event)`, otherwise the current.
- When the next is not the current:
  - Calls `next.log.slice(current.log.length)`.
  - Sets the should write metadata to whether the next's version is not the current's version or the current's log is empty.
  - Tries the following:
    - Calls `this.ctx.storage.transactionSync(() => { if (shouldWriteMeta) { this.ctx.storage.sql.ex…`.
    - If the room starts with "smoke-", awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
    If `error (error)` occurs:
      - Updates `this.cache = undefined`.
      - Throws `error`.
  - Updates `this.cache = next`.
- Calls `snapshotOf(next)`.
- If the next's version is not the current's version, calls `this.broadcast(snap)`.
- Returns `{ ok: acceptedAs(next, event.client, event.seq, event.op), seq: event.seq, version: snap.…`.

*Source: [worker.ts:211–255](../../../../examples/fullstack/deploy/worker.ts#L211-L255)*

### `TodoRoom.fetch(request)`

*Takes `request` (`Request`); asynchronously returns `Promise<Response>`.*

- Tries the following:
  - Sets the URL to `new URL(request.url)`.
  - Sets the room to url.searchParams.get("room") ?? "default.
  - When the request's method is "DELETE" and the URL's pathname is "/api/smoke":
    - If the room does not start with "smoke-", delegates to `jsonResponse({ error: "only smoke rooms may be deleted" }, 403)`.
    - Awaits `this.alarm()`.
    - Delegates to `jsonResponse({ ok: true, purged: room })`.
  - When the request's method is "GET" and the URL's pathname is "/api/health":
    - Calls `this.ensureLoaded(false)`.
    - Delegates to `jsonResponse({ ok: true, example: "fullstack", version: state.version })`.
  - If the request's method is "GET" and the URL's pathname is the snapshot route's path, delegates to `jsonResponse(snapshotOf(this.ensureLoaded(false)))`.
  - When the request's method is "GET" and the URL's pathname is the stream route's path:
    - If the this's subscribers size is at least the maximum subscribers (`MAX_SUBSCRIBERS`), delegates to `jsonResponse({ error: "too many subscribers" }, 503)`.
    - Calls `snapshotOf(this.ensureLoaded(false))`.
    - Sets `{ readable, writable }` to whether `new TransformStream<Uint8Array, Uint8Array>( undefined, { highWaterMark: 16 }, { hi…`.
    - Calls `writable.getWriter()`.
    - Calls `this.subscribers.add(writer)`.
    - Reads `void writer.closed.catch(() => undefined).finally(() => { this.subscribers.delete(w…`.
    - Reads `void writer.write(sseFrame(initialSnap)).catch(() => { this.subscribers.delete(writ…`.
    - Calls `request.signal.addEventListener( "abort", () => { this.subscribers.delete(writer); void…`.
    - Returns `new Response(readable, { headers: { "content-type": "text/event-stream; charset=utf-8", "…`.
  - When the request's method is "POST" and the URL's pathname is the events route's path:
    - If `!isJsonContentType(request.headers.get("content-type"))`, delegates to `jsonResponse({ error: "send application/json" }, 415)`.
    - Awaits `readTextBounded(request, MAX_EVENT_BODY_BYTES)`.
    - If the raw's ok is missing, delegates to `jsonResponse({ error: "not a well-formed request" }, raw.status === 413 ? 413 : 400)`.
    - Sets the parsed JSON to nothing (`undefined`).
    - Tries to updates the parsed JSON to `JSON.parse(raw.text)`; if that fails, delegates to `jsonResponse({ error: "not a well-formed request" }, 400)`.
    - Calls `parseEvent(parsedJson)`.
    - If the event is missing, delegates to `jsonResponse({ error: "not a well-formed request" }, 400)`.
    - Delegates to `jsonResponse(await this.handleEvent(room, event))`.
  - Delegates to `jsonResponse({ error: "not found" }, 404)`.
  If `error (error)` occurs:
    - If `error instanceof CorruptStateError`, delegates to `jsonResponse({ error: "corrupt persisted state" }, 500)`.
    - Delegates to `jsonResponse({ error: "internal server error" }, 500)`.

*Source: [worker.ts:257–337](../../../../examples/fullstack/deploy/worker.ts#L257-L337)*
