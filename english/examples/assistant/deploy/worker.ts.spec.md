# worker.ts

*Source: [examples/assistant/deploy/worker.ts](../../../../examples/assistant/deploy/worker.ts) · TypeScript · rev `5b149304839a`*

## Types & Contracts

- **`HearResult`** *(type)* — { readonly ok: true; readonly state: PublicAssistantState; readonly refused: readonly s… | { readonly ok: false; readonly status: 400 | 403 | 409; readonly error: string; } · [worker.ts:18–28](../../../../examples/assistant/deploy/worker.ts#L18-L28)
- **`AssistantDO`** *(class)* — extends DurableObject · [worker.ts:126–307](../../../../examples/assistant/deploy/worker.ts#L126-L307)

## Behavior

### `jsonResponse(body, status?)`

*Takes `body` and optional `status` (`number`); returns `Response`.*

Returns `new Response(JSON.stringify(body), { status, headers: jsonHeaders })`.

*Source: [worker.ts:50–51](../../../../examples/assistant/deploy/worker.ts#L50-L51)*

### `refusal(state, type, by)`

*Takes `state` (`Model.Assistant`), `type` (`Model.Event["type"]`), and `by` (`Model.Actor`); returns `HearResult`.*

Returns `{ ok: false, status: 409, error: `${by} may not ${type} in phase ${state.phase}`, }`.

*Source: [worker.ts:76–80](../../../../examples/assistant/deploy/worker.ts#L76-L80)*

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

*Source: [worker.ts:82–124](../../../../examples/assistant/deploy/worker.ts#L82-L124)*

### `AssistantDO.hasTables()`

*Returns `boolean`.*

- Returns `true` if `this.tablesReady`.
- Calls `this.ctx.storage.sql .exec<{ name: string }>( "SELECT name FROM sqlite_master WHERE typ…` (as `found`).
- **If** `found.length` is `2`:
  - Updates `this.tablesReady = true`.
  - Returns `true`.
- Returns `false`.

*Source: [worker.ts:130–142](../../../../examples/assistant/deploy/worker.ts#L130-L142)*

### `AssistantDO.ensureTables()`

Returns if `this.tablesReady`, calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS assistant_done (seq INTEGER PRIM…`, calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS assistant_receipts (delivery INT…`, and updates `this.tablesReady = true`.

*Source: [worker.ts:144–153](../../../../examples/assistant/deploy/worker.ts#L144-L153)*

### `AssistantDO.ensureLoaded(createIfMissing)`

*Takes `createIfMissing` (`boolean`); returns `{ state: Model.Assistant; done: RedactedEffect[]; receipts: Set<number>; }`.*

- Returns `this.cache` if `this.cache`.
- Calls `this.hasTables()` (as `tablesExist`).
- Calls `this.ctx.storage.kv.get<unknown>("state")` (as `rawState`).
- Calls `this.ctx.storage.kv.get<unknown>("done")` (as `legacyDone`).
- Calls `this.ctx.storage.kv.get<unknown>("receipts")` (as `legacyReceipts`).
- Sets `hasLegacy` to `legacyDone !== undefined || legacyReceipts !== undefined`.
- **If** `tablesExist` is missing or false and `rawState` is missing and `hasLegacy` is missing or false:
  - Returns `{ state: Model.initial, done: [], receipts: new Set() }` if `createIfMissing` is missing or false.
  - Calls `this.ensureTables()`.
  - Updates `this.cache = { state: Model.initial, done: [], receipts: new Set() }`.
  - Returns `this.cache`.
- If `createIfMissing` or `hasLegacy`, calls `this.ensureTables()`.
- Sets `doneRows` to `tablesExist ? this.ctx.storage.sql.exec<{ entry: string }>("SELECT entry FROM assis…`.
- Sets `receiptRows` to `tablesExist ? this.ctx.storage.sql.exec<{ delivery: number }>("SELECT delivery FROM…`.
- Calls `loadAssistantColdStateStrict(rawState, doneRows, receiptRows, legacyDone, legacyReceipt…` (as `loaded`).
- **If** `hasLegacy` or `loaded.restarted`:
  - Calls `this.ensureTables()`.
  - Calls `this.ctx.storage.transactionSync(() => { if (loaded.restarted) { this.ctx.storage.kv.pu…`.
  - Appends `...loaded.migratedDone` to `loaded.done`.
  - **For each `delivery` in `loaded.migratedReceipts`:**
    - Calls `loaded.receipts.add(delivery)`.
- Updates `this.cache = { state: loaded.state, done: loaded.done, receipts: loaded.…`.
- Returns `this.cache`.

*Source: [worker.ts:155–203](../../../../examples/assistant/deploy/worker.ts#L155-L203)*

### `AssistantDO.commit(nextState, addedDone, addedReceipts)`

*Takes `nextState` (`Model.Assistant`), `addedDone` (`readonly RedactedEffect[]`), and `addedReceipts` (`readonly number[]`).*

- Calls `this.ensureLoaded(true)` (as `current`).
- **Tries the following:**
  - Calls `this.ctx.storage.transactionSync(() => { this.ctx.storage.kv.put("state", nextState); f…`.
  **If `error (error)` occurs:**
    - Updates `this.cache = undefined`.
    - Throws `error`.
- Sets `nextDone` to `[...current.done, ...addedDone]` when `addedDone` is non-empty, otherwise `current.done`.
- Sets `nextReceipts` to `new Set(current.receipts)`.
- **For each `delivery` in `addedReceipts`:**
  - Calls `nextReceipts.add(delivery)`.
- Updates `this.cache = { state: nextState, done: nextDone, receipts: nextReceipts }`.

*Source: [worker.ts:205–229](../../../../examples/assistant/deploy/worker.ts#L205-L229)*

### `AssistantDO.getState()`

*Asynchronously returns `Promise<PublicAssistantState>`.*

Calls `this.ensureLoaded(false)` (as `current`), then returns the result of `toPublicState(current.state, current.done)`.

*Source: [worker.ts:231–234](../../../../examples/assistant/deploy/worker.ts#L231-L234)*

### `AssistantDO.purgeSmoke()`

Updates `this.cache = undefined`, updates `this.tablesReady = false`, and awaits `this.ctx.storage.deleteAll()`.

*Source: [worker.ts:236–240](../../../../examples/assistant/deploy/worker.ts#L236-L240)*

### `AssistantDO.alarm()`

Updates `this.cache = undefined`, updates `this.tablesReady = false`, and awaits `this.ctx.storage.deleteAll()`.

*Source: [worker.ts:242–246](../../../../examples/assistant/deploy/worker.ts#L242-L246)*

### `AssistantDO.hear(session, payload, by)`

*Takes `session` (`string`), `payload`, and `by` (`Model.Actor`); asynchronously returns `Promise<HearResult>`.*

- Calls `validateHearPayload(payload)` (as `validated`).
- Returns `{ ok: false, status: validated.status, error: validated.error }` if `validated.ok` is missing or false.
- Sets `{ event, saveCard, said }` to `validated.input`.
- Calls `this.ensureLoaded(true)` (as `loaded`).
- Sets `state` to `loaded.state`.
- Sets `seenReceipts` to `new Set(loaded.receipts)`.
- Sets `addedDone` to `[]`.
- Sets `addedReceipts` to `[]`.
- **If** `event` is present:
  - If `!Model.enabled(state, event, by)`, returns the result of `refusal(state, event.type, by)`.
  - **If** `event.type` is "acknowledge":
    - Sets `carried` to `state.pending[0]`.
    - **If** `carried` and `seenReceipts` does not contain `event.delivery`:
      - Appends `redactEffect(carried)` to `addedDone`.
      - Calls `seenReceipts.add(event.delivery)`.
      - Appends `event.delivery` to `addedReceipts`.
  - Updates `state = Model.step(state, event, by).state`.
  - Calls `this.commit(state, addedDone, addedReceipts)`.
  - If `session` starts with `"smoke-"`, awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
  - Calls `this.ensureLoaded(true)` (as `committed`).
  - Returns `{ ok: true, state: toPublicState(committed.state, committed.done), refused: [] }`.
- **If** `saveCard` is present:
  - Calls `Model.parseEvent({ type: "saveCard", card: saveCard })` (as `saveEvent`).
  - Returns `{ ok: false, status: 400, error: "saveCard must be a non-empty string" }` if `saveEvent` is missing.
  - If `!Model.enabled(state, saveEvent, by)`, returns the result of `refusal(state, saveEvent.type, by)`.
  - Updates `state = Model.step(state, saveEvent, by).state`.
- **If** `said` is present:
  - Sets `saidEvent` to `{ type: said }`.
  - If `!Model.enabled(state, saidEvent, by)`, returns the result of `refusal(state, saidEvent.type, by)`.
  - Updates `state = Model.step(state, saidEvent, by).state`.
- Calls `this.commit(state, addedDone, addedReceipts)`.
- If `session` starts with `"smoke-"`, awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
- Calls `this.ensureLoaded(true)` (as `committed`).
- Returns `{ ok: true, state: toPublicState(committed.state, committed.done), refused: [] }`.

*Source: [worker.ts:248–306](../../../../examples/assistant/deploy/worker.ts#L248-L306)*
