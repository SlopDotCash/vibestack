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

- Calls `request.headers.get("content-length")`.
- When the content length is set:
  - Parses the content length as a number.
  - Returns `{ ok: false, status: 413, error: "request body too large" }` if the parsed length is a valid number exceeding the maximum bytes.
- Returns `{ ok: false, status: 400, error: "invalid JSON body" }` if the request's body is missing.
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
      - Returns `{ ok: false, status: 413, error: "request body too large" }`.
    - Appends the value to the chunks.
  On failure:
    - Returns `{ ok: false, status: 400, error: "invalid JSON body" }`.
- Sets the merged to `new Uint8Array(total)`.
- Sets the offset to 0.
- Walks through each chunk in the chunks:
  - Saves the chunk in the merged.
  - Updates `offset += chunk.byteLength`.
- Tries to returns `{ ok: true, data: JSON.parse(new TextDecoder().decode(merged)) as unknown }`; if that fails, returns `{ ok: false, status: 400, error: "invalid JSON body" }`.

*Source: [worker.ts:82–124](../../../../examples/assistant/deploy/worker.ts#L82-L124)*

### `AssistantDO.hasTables()`

*Returns `boolean`.*

- Returns true if `this.tablesReady`.
- Calls `this.ctx.storage.sql .exec<{ name: string }>( "SELECT name FROM sqlite_master WHERE typ…`.
- When the found's length is 2:
  - Updates `this.tablesReady = true`.
  - Returns true.
- Returns false.

*Source: [worker.ts:130–142](../../../../examples/assistant/deploy/worker.ts#L130-L142)*

### `AssistantDO.ensureTables()`

Returns if `this.tablesReady`, calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS assistant_done (seq INTEGER PRIM…`, calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS assistant_receipts (delivery INT…`, and updates `this.tablesReady = true`.

*Source: [worker.ts:144–153](../../../../examples/assistant/deploy/worker.ts#L144-L153)*

### `AssistantDO.ensureLoaded(createIfMissing)`

*Takes `createIfMissing` (`boolean`); returns `{ state: Model.Assistant; done: RedactedEffect[]; receipts: Set<number>; }`.*

- Returns its cache if `this.cache`.
- Calls `this.hasTables()`.
- Calls `this.ctx.storage.kv.get<unknown>("state")`.
- Calls `this.ctx.storage.kv.get<unknown>("done")`.
- Calls `this.ctx.storage.kv.get<unknown>("receipts")`.
- Sets the has legacy to whether the legacy done is present or the legacy receipts is present.
- When the tables exist is missing and the raw state is missing and the has legacy is missing:
  - Returns `{ state: Model.initial, done: [], receipts: new Set() }` if the create if missing is missing.
  - Calls `this.ensureTables()`.
  - Updates `this.cache = { state: Model.initial, done: [], receipts: new Set() }`.
  - Returns its cache.
- If the create if missing exists or the has legacy exists, calls `this.ensureTables()`.
- Sets the done rows to whether `tablesExist ? this.ctx.storage.sql.exec<{ entry: string }>("SELECT entry FROM assis…`.
- Sets the receipt rows to whether `tablesExist ? this.ctx.storage.sql.exec<{ delivery: number }>("SELECT delivery FROM…`.
- Calls `loadAssistantColdStateStrict(rawState, doneRows, receiptRows, legacyDone, legacyReceipt…`.
- When the has legacy exists or `loaded.restarted`:
  - Calls `this.ensureTables()`.
  - Calls `this.ctx.storage.transactionSync(() => { if (loaded.restarted) { this.ctx.storage.kv.pu…`.
  - Appends `...loaded.migratedDone` to the loaded's done.
  - Walks through each delivery in the loaded's migrated receipts:
    - Calls `loaded.receipts.add(delivery)`.
- Updates `this.cache = { state: loaded.state, done: loaded.done, receipts: loaded.…`.
- Returns its cache.

*Source: [worker.ts:155–203](../../../../examples/assistant/deploy/worker.ts#L155-L203)*

### `AssistantDO.commit(nextState, addedDone, addedReceipts)`

*Takes `nextState` (`Model.Assistant`), `addedDone` (`readonly RedactedEffect[]`), and `addedReceipts` (`readonly number[]`).*

- Calls `this.ensureLoaded(true)`.
- Tries the following:
  - Calls `this.ctx.storage.transactionSync(() => { this.ctx.storage.kv.put("state", nextState); f…`.
  If `error (error)` occurs:
    - Updates `this.cache = undefined`.
    - Throws `error`.
- Sets the next done to `[...current.done, ...addedDone]` when the added done is non-empty, otherwise the current's done.
- Sets the next receipts to `new Set(current.receipts)`.
- Walks through each delivery in the added receipts:
  - Adds the delivery to the next receipts.
- Updates `this.cache = { state: nextState, done: nextDone, receipts: nextReceipts }`.

*Source: [worker.ts:205–229](../../../../examples/assistant/deploy/worker.ts#L205-L229)*

### `AssistantDO.getState()`

*Asynchronously returns `Promise<PublicAssistantState>`.*

Calls `this.ensureLoaded(false)`, then delegates to `toPublicState(current.state, current.done)`.

*Source: [worker.ts:231–234](../../../../examples/assistant/deploy/worker.ts#L231-L234)*

### `AssistantDO.purgeSmoke()`

Updates `this.cache = undefined`, updates `this.tablesReady = false`, and awaits `this.ctx.storage.deleteAll()`.

*Source: [worker.ts:236–240](../../../../examples/assistant/deploy/worker.ts#L236-L240)*

### `AssistantDO.alarm()`

Updates `this.cache = undefined`, updates `this.tablesReady = false`, and awaits `this.ctx.storage.deleteAll()`.

*Source: [worker.ts:242–246](../../../../examples/assistant/deploy/worker.ts#L242-L246)*

### `AssistantDO.hear(session, payload, by)`

*Takes `session` (`string`), `payload`, and `by` (`Model.Actor`); asynchronously returns `Promise<HearResult>`.*

- Calls `validateHearPayload(payload)`.
- Returns `{ ok: false, status: validated.status, error: validated.error }` if the validated's ok is missing.
- Sets `{ event, saveCard, said }` to the validated's input.
- Calls `this.ensureLoaded(true)`.
- Sets the state to the loaded's state.
- Sets the seen receipts to `new Set(loaded.receipts)`.
- Sets the added done to an empty list.
- Sets the added receipts to an empty list.
- When the event is present:
  - If `!Model.enabled(state, event, by)`, delegates to `refusal(state, event.type, by)`.
  - When the event is an acknowledge:
    - Sets the carried to `state.pending[0]`.
    - When the carried exists and the seen receipts does not contain the event's delivery:
      - Appends `redactEffect(carried)` to the added done.
      - Adds the event's delivery to the seen receipts.
      - Appends the event's delivery to the added receipts.
  - Updates the state to `Model.step(state, event, by).state`.
  - Calls `this.commit(state, addedDone, addedReceipts)`.
  - If the session starts with "smoke-", awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
  - Calls `this.ensureLoaded(true)`.
  - Returns `{ ok: true, state: toPublicState(committed.state, committed.done), refused: [] }`.
- When the save card is present:
  - Calls `Model.parseEvent({ type: "saveCard", card: saveCard })`.
  - Returns `{ ok: false, status: 400, error: "saveCard must be a non-empty string" }` if the save event is missing.
  - If `!Model.enabled(state, saveEvent, by)`, delegates to `refusal(state, saveEvent.type, by)`.
  - Updates the state to `Model.step(state, saveEvent, by).state`.
- When the said is present:
  - Sets the said event to `{ type: said }`.
  - If `!Model.enabled(state, saidEvent, by)`, delegates to `refusal(state, saidEvent.type, by)`.
  - Updates the state to `Model.step(state, saidEvent, by).state`.
- Calls `this.commit(state, addedDone, addedReceipts)`.
- If the session starts with "smoke-", awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
- Calls `this.ensureLoaded(true)`.
- Returns `{ ok: true, state: toPublicState(committed.state, committed.done), refused: [] }`.

*Source: [worker.ts:248–306](../../../../examples/assistant/deploy/worker.ts#L248-L306)*
