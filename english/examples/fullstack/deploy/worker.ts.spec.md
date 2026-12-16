# worker.ts

*Source: [examples/fullstack/deploy/worker.ts](../../../../examples/fullstack/deploy/worker.ts) · TypeScript · rev `2de9754960c8`*

## Overview

```mermaid
flowchart LR
    TodoRoom_broadcast["TodoRoom.broadcast"]
    sseFrame["sseFrame"]
    TodoRoom_handleEvent["TodoRoom.handleEvent"]
    snapshotOf["snapshotOf"]
    TodoRoom_fetch["TodoRoom.fetch"]
    jsonResponse["jsonResponse"]
    readTextBounded["readTextBounded"]
    TodoRoom_broadcast --> sseFrame
    TodoRoom_handleEvent --> snapshotOf
    TodoRoom_fetch --> jsonResponse
    TodoRoom_fetch --> snapshotOf
    TodoRoom_fetch --> sseFrame
    TodoRoom_fetch --> readTextBounded
```

## Data Shapes & Contracts

### `Snapshot` *(Data Shape)* · [worker.ts:29–32](../../../../examples/fullstack/deploy/worker.ts#L29-L32)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **version** | number | required, read-only |
| **todos** | list of `Todo` | required, read-only |

### `Answer` *(Data Shape)* · [worker.ts:34–39](../../../../examples/fullstack/deploy/worker.ts#L34-L39)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required, read-only |
| **seq** | number | required, read-only |
| **version** | number | required, read-only |
| **todos** | list of `Todo` | required, read-only |

### `TodoRoom` *(Class)* · [worker.ts:105–338](../../../../examples/fullstack/deploy/worker.ts#L105-L338)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **subscribers** | set of `WritableStreamDefaultWriter<Uint8Array<ArrayBufferLike>>` | required, read-only |
| **cache** | `Server` | optional |
| **tablesReady** | yes/no flag | required |

## Behavior

### `securityHeaders`

| Key | Value |
| :--- | :--- |
| `x-content-type-options` | "nosniff" |
| `x-frame-options` | "DENY" |
| `referrer-policy` | "strict-origin-when-cross-origin" |

*Source: [worker.ts:44–48](../../../../examples/fullstack/deploy/worker.ts#L44-L48)*

### `jsonResponse(body, status?)`

*Takes `body` and optional `status` (number); returns `Response`.*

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

*Takes `request` (`Request`) and `maxBytes` (number); asynchronously returns `{ readonly ok: true; readonly text: string; } | { readonly ok: false; readonly status: 400 | 413; }`.*

```mermaid
flowchart TD
    s1(["readTextBounded"])
    s2["request.headers.get(content-length)"]
    s1 --> s2
    s3{"the content length is set?"}
    s2 --> s3
    s4["Number(contentLength)"]
    s3 -- "Yes" --> s4
    s5{"the request's body is missing?"}
    s3 --> s5
    s6["Return { ok: false, status: 400 }"]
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
    s14(["Return { ok: true, text: new TextDecoder()…"])
    s13 --> s14
```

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
- Returns an object containing `ok` and `text`.

*Source: [worker.ts:67–103](../../../../examples/fullstack/deploy/worker.ts#L67-L103)*

### `TodoRoom.hasTables()`

*Returns yes/no flag.*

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

*Takes `createIfMissing` (yes/no flag); returns `Server`.*

```mermaid
flowchart TD
    s1(["TodoRoom.ensureLoaded"])
    s2{"this.cache?"}
    s1 --> s2
    s3["Return this.cache"]
    s2 -- "Yes" --> s3
    s4["this.hasTables()"]
    s2 --> s4
    s5["this.ctx.storage.kv.getunknown(server)"]
    s4 --> s5
    s6{"the tables exist is missing and the raw leg…?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8{"the create if missing exists or the raw leg…?"}
    s6 --> s8
    s9["this.ensureTables()"]
    s8 -- "Yes" --> s9
    s10["Set metadata"]
    s8 --> s10
    s11["Set log rows"]
    s10 --> s11
    s12["parseTodoSqlStrict(meta, logRows)"]
    s11 --> s12
    s13{"the raw legacy is present?"}
    s12 --> s13
    s14["parseLegacyTodoStrict(rawLegacy)"]
    s13 -- "Yes" --> s14
    s15["this.cache = loaded ?? initial"]
    s13 --> s15
    s16(["Return this.cache"])
    s15 --> s16
```

- Returns its cache if `this.cache`.
- Calls `this.hasTables()`.
- Calls `this.ctx.storage.kv.get<unknown>("server")`.
- When the tables exist is missing and the raw legacy is missing:
  - Returns the initial if the create if missing is missing.
  - Calls `this.ensureTables()`.
  - Updates `this.cache = initial`.
  - Returns the initial.
- If the create if missing exists or the raw legacy is present, calls `this.ensureTables()`.
- Sets the metadata to `tablesExist ? this.ctx.storage.sql .exec<TodoMetaRow>("SELECT version, todos FROM t…`.
- Sets the log rows to `tablesExist ? this.ctx.storage.sql .exec<TodoLogRow>("SELECT client, seq, op, ok FR…`.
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

*Takes `room` (text) and `event` (`Event`); asynchronously returns `Answer`.*

```mermaid
flowchart TD
    s1(["TodoRoom.handleEvent"])
    s2["this.ensureLoaded(true)"]
    s1 --> s2
    s3["Set next"]
    s2 --> s3
    s4{"the next is not the current?"}
    s3 --> s4
    s5["next.log.slice(current.log.length)"]
    s4 -- "Yes" --> s5
    s6["snapshotOf(next)"]
    s4 --> s6
    s7{"the next's version is not the current's ver…?"}
    s6 --> s7
    s8["this.broadcast(snap)"]
    s7 -- "Yes" --> s8
    s9(["Return { ok: acceptedAs(next, event.client…"])
    s7 --> s9
```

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
- Returns an object containing `ok`, `seq`, and `version`.

*Source: [worker.ts:211–255](../../../../examples/fullstack/deploy/worker.ts#L211-L255)*

### `TodoRoom.fetch(request)`

*Takes `request` (`Request`); asynchronously returns `Response`.*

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
    - Sets `{ readable, writable }` to `new TransformStream<Uint8Array, Uint8Array>( undefined, { highWaterMark: 16 }, { hi…`.
    - Calls `writable.getWriter()`.
    - Calls `this.subscribers.add(writer)`.
    - Reads `void writer.closed.catch(() => undefined).finally(() => { this.subscribers.delete(w…`.
    - Reads `void writer.write(sseFrame(initialSnap)).catch(() => { this.subscribers.delete(writ…`.
    - Helper **`request.signal.addEventListener("abort")`** — Removes the writer from its subscribers, then reads `void writer.close().catch(() => undefined)`.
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
