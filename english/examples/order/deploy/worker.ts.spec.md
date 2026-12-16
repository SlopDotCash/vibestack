# worker.ts

*Source: [examples/order/deploy/worker.ts](../../../../examples/order/deploy/worker.ts) · TypeScript · rev `aa6c753903c5`*

## Types & Contracts

- **`OrderSnapshot`** *(interface)* — readonly `id: string`, readonly `order: Order`, readonly `balance: number`, readonly `log: readonly Sent[]` · [worker.ts:25–30](../../../../examples/order/deploy/worker.ts#L25-L30)
- **`DispatchResult`** *(type)* — { readonly ok: true; readonly snapshot: OrderSnapshot } | { readonly ok: false; readonly error: string; readonly snapshot: OrderSnapshot } · [worker.ts:32–34](../../../../examples/order/deploy/worker.ts#L32-L34)
- **`OrderBookDO`** *(class)* — extends DurableObject · [worker.ts:126–241](../../../../examples/order/deploy/worker.ts#L126-L241)

## Behavior

### `jsonResponse(body, status?, extraHeaders?)`

*Takes `body`, optional `status` (`number`), and optional `extraHeaders` (`Record<string, string>`); returns `Response`.*

Returns `new Response(JSON.stringify(body), { status, headers: { ...jsonHeaders, ...extraHeaders }…`.

*Source: [worker.ts:56–57](../../../../examples/order/deploy/worker.ts#L56-L57)*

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

*Source: [worker.ts:82–124](../../../../examples/order/deploy/worker.ts#L82-L124)*

### `OrderBookDO.hasEventsTable()`

*Returns `boolean`.*

- Returns `true` if `this.tableReady`.
- Calls `this.ctx.storage.sql .exec<{ name: string }>("SELECT name FROM sqlite_master WHERE type…` (as `found`).
- **If** `found` is non-empty:
  - Updates `this.tableReady = true`.
  - Returns `true`.
- Returns `false`.

*Source: [worker.ts:130–140](../../../../examples/order/deploy/worker.ts#L130-L140)*

### `OrderBookDO.ensureTable()`

Returns if `this.tableReady`, calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS order_events (seq INTEGER PRIMAR…`, and updates `this.tableReady = true`.

*Source: [worker.ts:142–148](../../../../examples/order/deploy/worker.ts#L142-L148)*

### `OrderBookDO.ensureLoaded(createIfMissing)`

*Takes `createIfMissing` (`boolean`); returns `{ order: Order; log: Sent[]; }`.*

- Returns `this.cache` if `this.cache`.
- Calls `this.hasEventsTable()` (as `tableExists`).
- Calls `this.ctx.storage.kv.get<unknown>("log")` (as `rawLegacy`).
- **If** `tableExists` is missing or false and `rawLegacy` is missing:
  - Returns `{ order: initial, log: [] }` if `createIfMissing` is missing or false.
  - Calls `this.ensureTable()`.
  - Updates `this.cache = { order: initial, log: [] }`.
  - Returns `this.cache`.
- If `createIfMissing` or `rawLegacy` is present, calls `this.ensureTable()`.
- Sets `rows` to `tableExists ? this.ctx.storage.sql .exec<{ event: string; by_role: string }>("SELEC…`.
- Calls `parseOrderEventRowsStrict(rows)` (as `log`).
- **If** `rawLegacy` is present:
  - Calls `parseStoredOrderLogStrict(rawLegacy)` (as `legacy`).
  - Calls `this.ctx.storage.transactionSync(() => { if (log.length === 0) { for (const entry of le…`.
  - If `log` is empty, appends `...legacy` to `log`.
- Updates `this.cache = { order: replay(log), log }`.
- Returns `this.cache`.

*Source: [worker.ts:150–191](../../../../examples/order/deploy/worker.ts#L150-L191)*

### `OrderBookDO.snapshotOf(id, order, log)`

*Takes `id` (`string`), `order` (`Order`), and `log` (`readonly Sent[]`); returns `OrderSnapshot`.*

Returns `{ id, order, balance: balance(order), log }`.

*Source: [worker.ts:193–195](../../../../examples/order/deploy/worker.ts#L193-L195)*

### `OrderBookDO.getSnapshot(id)`

*Takes `id` (`string`); asynchronously returns `Promise<OrderSnapshot>`.*

Calls `this.ensureLoaded(false)` (as `current`), then returns the result of `this.snapshotOf(id, current.order, current.log)`.

*Source: [worker.ts:197–200](../../../../examples/order/deploy/worker.ts#L197-L200)*

### `OrderBookDO.purgeSmoke()`

Updates `this.cache = undefined`, updates `this.tableReady = false`, and awaits `this.ctx.storage.deleteAll()`.

*Source: [worker.ts:202–206](../../../../examples/order/deploy/worker.ts#L202-L206)*

### `OrderBookDO.alarm()`

Updates `this.cache = undefined`, updates `this.tableReady = false`, and awaits `this.ctx.storage.deleteAll()`.

*Source: [worker.ts:208–212](../../../../examples/order/deploy/worker.ts#L208-L212)*

### `OrderBookDO.dispatch(id, event, by)`

*Takes `id` (`string`), `event` (`Event`), and `by` (`Role`); asynchronously returns `Promise<DispatchResult>`.*

- Calls `this.ensureLoaded(true)` (as `current`).
- Returns `{ ok: false, error: `${event.type} is not allowed for a ${current.order.status} order`, s…` if `!enabled(current.order, event, by)`.
- Calls `step(current.order, event, by)` (as `nextOrder`).
- **Tries the following:**
  - Calls `this.ctx.storage.sql.exec( "INSERT INTO order_events (event, by_role) VALUES (?, ?)", J…`.
  - If `id` starts with `"smoke-"`, awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
  **If `error (error)` occurs:**
    - Updates `this.cache = undefined`.
    - Throws `error`.
- Sets `nextLog` to `[...current.log, { event, by }]`.
- Updates `this.cache = { order: nextOrder, log: nextLog }`.
- Returns `{ ok: true, snapshot: this.snapshotOf(id, nextOrder, nextLog) }`.

*Source: [worker.ts:214–240](../../../../examples/order/deploy/worker.ts#L214-L240)*
