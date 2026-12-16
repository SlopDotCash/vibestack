# Module Specification: `worker.ts`

- **Source:** `examples/order/deploy/worker.ts` (TypeScript, rev `aa6c753903c5`)
- **Coverage:** 11 explained · 0 partial · 0 opaque (11 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `OrderSnapshot` | readonly `id: string`, readonly `order: Order`, readonly `balance: number`, readonly `log: readonly Sent[]` | `worker.ts:L25-L30` |
| type | `DispatchResult` | \| { readonly ok: true; readonly snapshot: OrderSnapshot } \| { readonly ok: false; readonly error: string; readonly snap… | `worker.ts:L32-L34` |
| export class | `OrderBookDO` | extends DurableObject | `worker.ts:L126-L241` |

## Behaviors

### `jsonResponse` (function)

- **Inputs:** `body: unknown`, `status: number`, `extraHeaders?: Record<string, string>`
- **Contract (declared/inferred):** Returns `Response`

**Execution sequence:**
1. Returns `new Response(JSON.stringify(body), { status, headers: { ...jsonHeaders, ...extraHeaders }…`.

<details>
<summary>Details & Provenance (`worker.ts:L56-L57`, status: explained)</summary>

- Raw return type: `Response`
- Source span: `examples/order/deploy/worker.ts:56-57` (offsets `1266..1454`, hash `fdcdfb951c2f`)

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
         1. **[Opaque expression]** `break;` (`worker.ts:L102`).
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
<summary>Details & Provenance (`worker.ts:L82-L124`, status: explained)</summary>

- Raw return type: `Promise<{ readonly ok: true; readonly data: unknown; } | { readonly ok: false; readonly status: 400 | 413; readonly error: string; }>`
- Source span: `examples/order/deploy/worker.ts:82-124` (offsets `2464..3911`, hash `a39c3ec9c0ca`)

</details>

### `OrderBookDO.hasEventsTable` (exported method)

- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `this.tableReady`:
   1. Returns `true`.
2. Stores as `found`: Calls `this.ctx.storage.sql .exec<{ name: string }>("SELECT name FROM sqlite_master WHERE type…`.
3. **If** `found.length > 0`:
   1. Mutates state: this.tableReady = true.
   2. Returns `true`.
4. Returns `false`.

<details>
<summary>Details & Provenance (`worker.ts:L130-L140`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/order/deploy/worker.ts:130-140` (offsets `4044..4390`, hash `23e70f96008c`)

</details>

### `OrderBookDO.ensureTable` (exported method)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `this.tableReady`:
   1. Returns `void`.
2. Calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS order_events (seq INTEGER PRIMAR…`.
3. Mutates state: this.tableReady = true.

<details>
<summary>Details & Provenance (`worker.ts:L142-L148`, status: explained)</summary>

- Raw return type: `void`
- Source span: `examples/order/deploy/worker.ts:142-148` (offsets `4394..4659`, hash `2258156c8513`)

</details>

### `OrderBookDO.ensureLoaded` (exported method)

- **Inputs:** `createIfMissing: boolean`
- **Contract (declared/inferred):** Returns `{ order: Order; log: Sent[]; }`

**Execution sequence:**
1. **If** `this.cache`:
   1. Returns `this.cache`.
2. Stores as `tableExists`: Calls `this.hasEventsTable()`.
3. Stores as `rawLegacy`: Calls `this.ctx.storage.kv.get<unknown>("log")`.
4. **If** `!tableExists && rawLegacy === undefined`:
   1. **If** `!createIfMissing`:
      1. Returns `{ order: initial, log: [] }`.
   2. Calls `this.ensureTable()`.
   3. Mutates state: this.cache = { order: initial, log: [] }.
   4. Returns `this.cache`.
5. **If** `createIfMissing || rawLegacy !== undefined`:
   1. Calls `this.ensureTable()`.
6. Sets `rows` to `tableExists ? this.ctx.storage.sql .exec<{ event: string; by_role: string }>("SELEC…`.
7. Stores as `log`: Calls `parseOrderEventRowsStrict(rows)`.
8. **If** `rawLegacy !== undefined`:
   1. Stores as `legacy`: Calls `parseStoredOrderLogStrict(rawLegacy)`.
   2. Calls `this.ctx.storage.transactionSync(() => { if (log.length === 0) { for (const entry of le…`.
   3. **If** `log.length === 0`:
      1. Calls `log.push(...legacy)`.
9. Mutates state: this.cache = { order: replay(log), log }.
10. Returns `this.cache`.

<details>
<summary>Details & Provenance (`worker.ts:L150-L191`, status: explained)</summary>

- Raw return type: `{ order: Order; log: Sent[]; }`
- Source span: `examples/order/deploy/worker.ts:150-191` (offsets `4663..6095`, hash `3d94fcaabe66`)

</details>

### `OrderBookDO.snapshotOf` (exported method)

- **Inputs:** `id: string`, `order: Order`, `log: readonly Sent[]`
- **Contract (declared/inferred):** Returns `OrderSnapshot`

**Execution sequence:**
1. Returns `{ id, order, balance: balance(order), log }`.

<details>
<summary>Details & Provenance (`worker.ts:L193-L195`, status: explained)</summary>

- Raw return type: `OrderSnapshot`
- Source span: `examples/order/deploy/worker.ts:193-195` (offsets `6099..6242`, hash `e6f7c38a4c3d`)

</details>

### `OrderBookDO.getSnapshot` (exported method)

- **Inputs:** `id: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<OrderSnapshot>`

**Execution sequence:**
1. Stores as `current`: Calls `this.ensureLoaded(false)`.
2. Returns result of: Calls `this.snapshotOf(id, current.order, current.log)`.

<details>
<summary>Details & Provenance (`worker.ts:L197-L200`, status: explained)</summary>

- Raw return type: `Promise<OrderSnapshot>`
- Source span: `examples/order/deploy/worker.ts:197-200` (offsets `6246..6411`, hash `7022121ed1a2`)

</details>

### `OrderBookDO.purgeSmoke` (exported method)

- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Mutates state: this.cache = undefined.
2. Mutates state: this.tableReady = false.
3. Awaits `this.ctx.storage.deleteAll()`.

<details>
<summary>Details & Provenance (`worker.ts:L202-L206`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `examples/order/deploy/worker.ts:202-206` (offsets `6415..6551`, hash `8ab1f979284a`)

</details>

### `OrderBookDO.alarm` (exported method)

- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Mutates state: this.cache = undefined.
2. Mutates state: this.tableReady = false.
3. Awaits `this.ctx.storage.deleteAll()`.

<details>
<summary>Details & Provenance (`worker.ts:L208-L212`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `examples/order/deploy/worker.ts:208-212` (offsets `6555..6686`, hash `0a2e34cb4a77`)

</details>

### `OrderBookDO.dispatch` (exported method)

- **Inputs:** `id: string`, `event: Event`, `by: Role`
- **Contract (declared/inferred):** Asynchronously returns `Promise<DispatchResult>`

**Execution sequence:**
1. Stores as `current`: Calls `this.ensureLoaded(true)`.
2. **If** `!enabled(current.order, event, by)`:
   1. Returns `{ ok: false, error: `${event.type} is not allowed for a ${current.order.status} order`, s…`.
3. Stores as `nextOrder`: Calls `step(current.order, event, by)`.
4. **Runs protected scope** with failure handling:
   1. Calls `this.ctx.storage.sql.exec( "INSERT INTO order_events (event, by_role) VALUES (?, ?)", J…`.
   2. **If** `id.startsWith("smoke-")`:
      1. Awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
   **On failure** (`error (error)`):
      1. Mutates state: this.cache = undefined.
      2. **Throws** `error`.
5. Sets `nextLog` to `[...current.log, { event, by }]`.
6. Mutates state: this.cache = { order: nextOrder, log: nextLog }.
7. Returns `{ ok: true, snapshot: this.snapshotOf(id, nextOrder, nextLog) }`.

<details>
<summary>Details & Provenance (`worker.ts:L214-L240`, status: explained)</summary>

- Raw return type: `Promise<DispatchResult>`
- Source span: `examples/order/deploy/worker.ts:214-240` (offsets `6690..7657`, hash `f0fa221f8846`)

</details>
