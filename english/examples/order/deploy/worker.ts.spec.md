# worker.ts

*Source: [examples/order/deploy/worker.ts](../../../../examples/order/deploy/worker.ts) · TypeScript · rev `aa6c753903c5`*

## Data Shapes & Contracts

### `OrderSnapshot` *(Data Shape)* · [worker.ts:25–30](../../../../examples/order/deploy/worker.ts#L25-L30)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required, read-only |
| **order** | `Order` | required, read-only |
| **balance** | number | required, read-only |
| **log** | list of `Sent` | required, read-only |

### `OrderBookDO` *(Class)* · [worker.ts:126–241](../../../../examples/order/deploy/worker.ts#L126-L241)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **cache** | `{ order: Order; log: Sent[] }` | optional |
| **tableReady** | yes/no flag | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`DispatchResult`** | type | `{ readonly ok: true; readonly snapshot: OrderSnapshot } \| { readonly ok: false; readonly error: string; readonly snapshot: OrderSnapshot }` | [worker.ts:32–34](../../../../examples/order/deploy/worker.ts#L32-L34) |

## Behavior

### `securityHeaders`

| Key | Value |
| :--- | :--- |
| `x-content-type-options` | "nosniff" |
| `x-frame-options` | "DENY" |
| `referrer-policy` | "strict-origin-when-cross-origin" |

*Source: [worker.ts:38–42](../../../../examples/order/deploy/worker.ts#L38-L42)*

### `jsonResponse(body, status?, extraHeaders?)`

*Takes `body`, optional `status` (number), and optional `extraHeaders` (map from text to text); returns `Response`.*

Returns `new Response(JSON.stringify(body), { status, headers: { ...jsonHeaders, ...extraHeaders }…`.

*Source: [worker.ts:56–57](../../../../examples/order/deploy/worker.ts#L56-L57)*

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

*Source: [worker.ts:82–124](../../../../examples/order/deploy/worker.ts#L82-L124)*

### `OrderBookDO.hasEventsTable()`

*Returns yes/no flag.*

- Returns true if `this.tableReady`.
- Calls `this.ctx.storage.sql .exec<{ name: string }>("SELECT name FROM sqlite_master WHERE type…`.
- When the found is non-empty:
  - Updates `this.tableReady = true`.
  - Returns true.
- Returns false.

*Source: [worker.ts:130–140](../../../../examples/order/deploy/worker.ts#L130-L140)*

### `OrderBookDO.ensureTable()`

Returns if `this.tableReady`, calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS order_events (seq INTEGER PRIMAR…`, and updates `this.tableReady = true`.

*Source: [worker.ts:142–148](../../../../examples/order/deploy/worker.ts#L142-L148)*

### `OrderBookDO.ensureLoaded(createIfMissing)`

*Takes `createIfMissing` (yes/no flag); returns `{ order: Order; log: Sent[]; }`.*

```mermaid
flowchart TD
    s1(["OrderBookDO.ensureLoaded"])
    s2{"this.cache?"}
    s1 --> s2
    s3["Return this.cache"]
    s2 -- "Yes" --> s3
    s4["this.hasEventsTable()"]
    s2 --> s4
    s5["this.ctx.storage.kv.getunknown(log)"]
    s4 --> s5
    s6{"the table exists is missing and the raw leg…?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8{"the create if missing exists or the raw leg…?"}
    s6 --> s8
    s9["this.ensureTable()"]
    s8 -- "Yes" --> s9
    s10["Set rows"]
    s8 --> s10
    s11["parseOrderEventRowsStrict(rows)"]
    s10 --> s11
    s12{"the raw legacy is present?"}
    s11 --> s12
    s13["parseStoredOrderLogStrict(rawLegacy)"]
    s12 -- "Yes" --> s13
    s14["this.cache = { order: replay(log), log }"]
    s12 --> s14
    s15(["Return this.cache"])
    s14 --> s15
```

- Returns its cache if `this.cache`.
- Calls `this.hasEventsTable()`.
- Calls `this.ctx.storage.kv.get<unknown>("log")`.
- When the table exists is missing and the raw legacy is missing:
  - Returns `{ order: initial, log: [] }` if the create if missing is missing.
  - Calls `this.ensureTable()`.
  - Updates `this.cache = { order: initial, log: [] }`.
  - Returns its cache.
- If the create if missing exists or the raw legacy is present, calls `this.ensureTable()`.
- Sets the rows to whether `tableExists ? this.ctx.storage.sql .exec<{ event: string; by_role: string }>("SELEC…`.
- Calls `parseOrderEventRowsStrict(rows)`.
- When the raw legacy is present:
  - Calls `parseStoredOrderLogStrict(rawLegacy)`.
  - Calls `this.ctx.storage.transactionSync(() => { if (log.length === 0) { for (const entry of le…`.
  - If the log is empty, appends `...legacy` to the log.
- Updates `this.cache = { order: replay(log), log }`.
- Returns its cache.

*Source: [worker.ts:150–191](../../../../examples/order/deploy/worker.ts#L150-L191)*

### `OrderBookDO.snapshotOf(id, order, log)`

*Takes `id` (text), `order` (`Order`), and `log` (list of `Sent`); returns `OrderSnapshot`.*

Returns `{ id, order, balance: balance(order), log }`.

*Source: [worker.ts:193–195](../../../../examples/order/deploy/worker.ts#L193-L195)*

### `OrderBookDO.getSnapshot(id)`

*Takes `id` (text); asynchronously returns `OrderSnapshot`.*

Calls `this.ensureLoaded(false)`, then delegates to `this.snapshotOf(id, current.order, current.log)`.

*Source: [worker.ts:197–200](../../../../examples/order/deploy/worker.ts#L197-L200)*

### `OrderBookDO.purgeSmoke()`

Updates `this.cache = undefined`, updates `this.tableReady = false`, and awaits `this.ctx.storage.deleteAll()`.

*Source: [worker.ts:202–206](../../../../examples/order/deploy/worker.ts#L202-L206)*

### `OrderBookDO.alarm()`

Updates `this.cache = undefined`, updates `this.tableReady = false`, and awaits `this.ctx.storage.deleteAll()`.

*Source: [worker.ts:208–212](../../../../examples/order/deploy/worker.ts#L208-L212)*

### `OrderBookDO.dispatch(id, event, by)`

*Takes `id` (text), `event` (`Event`), and `by` (`Role`); asynchronously returns `DispatchResult`.*

```mermaid
flowchart TD
    s1(["OrderBookDO.dispatch"])
    s2["this.ensureLoaded(true)"]
    s1 --> s2
    s3{"!enabled(current.order, event, by)?"}
    s2 --> s3
    s4["Return { ok: false, error: ${event.type} is…"]
    s3 -- "Yes" --> s4
    s5["step(current.order, event, by)"]
    s3 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
    s7["Set next log"]
    s6 --> s7
    s8["this.cache = { order: nextOrder, log: nextLog…"]
    s7 --> s8
    s9(["Return { ok: true, snapshot: this.snapshot…"])
    s8 --> s9
```

- Calls `this.ensureLoaded(true)`.
- Returns an object containing `ok` and `error` if `!enabled(current.order, event, by)`.
- Calls `step(current.order, event, by)`.
- Tries the following:
  - Calls `this.ctx.storage.sql.exec( "INSERT INTO order_events (event, by_role) VALUES (?, ?)", J…`.
  - If the ID starts with "smoke-", awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
  If `error (error)` occurs:
    - Updates `this.cache = undefined`.
    - Throws `error`.
- Sets the next log to `[...current.log, { event, by }]`.
- Updates `this.cache = { order: nextOrder, log: nextLog }`.
- Returns an object containing `ok`, `snapshot`, and `nextOrder`.

*Source: [worker.ts:214–240](../../../../examples/order/deploy/worker.ts#L214-L240)*
