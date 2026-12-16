# worker.ts

*Source: [examples/assistant/deploy/worker.ts](../../../../examples/assistant/deploy/worker.ts) · TypeScript · rev `5b149304839a`*

## Data Shapes & Contracts

### `AssistantDO` *(Class)* · [worker.ts:126–307](../../../../examples/assistant/deploy/worker.ts#L126-L307)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **cache** | `{ state: Model.Assistant; done: RedactedEffect[]; receipts: Set…` | optional |
| **tablesReady** | yes/no flag | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`HearResult`** | type | `{ readonly ok: true; readonly state: PublicAssistantState; readonly refused: readonly s… \| { readonly ok: false; readonly status: 400 \| 403 \| 409; readonly error: string; }` | [worker.ts:18–28](../../../../examples/assistant/deploy/worker.ts#L18-L28) |

## Behavior

### `securityHeaders`

| Key | Value |
| :--- | :--- |
| `x-content-type-options` | "nosniff" |
| `x-frame-options` | "DENY" |
| `referrer-policy` | "strict-origin-when-cross-origin" |

*Source: [worker.ts:32–36](../../../../examples/assistant/deploy/worker.ts#L32-L36)*

### `jsonResponse(body, status?)`

*Takes `body` and optional `status` (number); returns `Response`.*

Returns `new Response(JSON.stringify(body), { status, headers: jsonHeaders })`.

*Source: [worker.ts:50–51](../../../../examples/assistant/deploy/worker.ts#L50-L51)*

### `refusal(state, type, by)`

*Takes `state` (`Model.Assistant`), `type` (`Model.Event["type"]`), and `by` (`Model.Actor`); returns `HearResult`.*

Returns an object containing `ok`, `status`, `error`, and `by`.

*Source: [worker.ts:76–80](../../../../examples/assistant/deploy/worker.ts#L76-L80)*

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

*Source: [worker.ts:82–124](../../../../examples/assistant/deploy/worker.ts#L82-L124)*

### `AssistantDO.hasTables()`

*Returns yes/no flag.*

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

*Takes `createIfMissing` (yes/no flag); returns `{ state: Model.Assistant; done: RedactedEffect[]; receipts: Set<number>; }`.*

```mermaid
flowchart TD
    s1(["AssistantDO.ensureLoaded"])
    s2{"this.cache?"}
    s1 --> s2
    s3["Return this.cache"]
    s2 -- "Yes" --> s3
    s4["this.hasTables()"]
    s2 --> s4
    s5["this.ctx.storage.kv.getunknown(state)"]
    s4 --> s5
    s6["this.ctx.storage.kv.getunknown(done)"]
    s5 --> s6
    s7["this.ctx.storage.kv.getunknown(receipts)"]
    s6 --> s7
    s8["Set has legacy"]
    s7 --> s8
    s9{"the tables exist is missing and the raw sta…?"}
    s8 --> s9
    s10["Handle branch"]
    s9 -- "Yes" --> s10
    s11{"the create if missing exists or the has leg…?"}
    s9 --> s11
    s12["this.ensureTables()"]
    s11 -- "Yes" --> s12
    s13["Set done rows"]
    s11 --> s13
    s14["Set receipt rows"]
    s13 --> s14
    s15["loadAssistantColdStateStrict(rawState, doneRo…"]
    s14 --> s15
    s16{"the has legacy exists or loaded.restarted?"}
    s15 --> s16
    s17["this.ensureTables()"]
    s16 -- "Yes" --> s17
    s18["this.cache = { state: loaded.state, done: loa…"]
    s16 --> s18
    s19(["Return this.cache"])
    s18 --> s19
```

- Returns its cache if `this.cache`.
- Calls `this.hasTables()`.
- Calls `this.ctx.storage.kv.get<unknown>("state")`.
- Calls `this.ctx.storage.kv.get<unknown>("done")`.
- Calls `this.ctx.storage.kv.get<unknown>("receipts")`.
- Sets the has legacy to whether the legacy done is present or the legacy receipts is present.
- When the tables exist is missing and the raw state is missing and the has legacy is missing:
  - Returns an object containing `state`, `done`, and `receipts` if the create if missing is missing.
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

*Takes `nextState` (`Model.Assistant`), `addedDone` (list of `RedactedEffect`), and `addedReceipts` (list of number).*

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

*Asynchronously returns `PublicAssistantState`.*

Calls `this.ensureLoaded(false)`, then delegates to `toPublicState(current.state, current.done)`.

*Source: [worker.ts:231–234](../../../../examples/assistant/deploy/worker.ts#L231-L234)*

### `AssistantDO.purgeSmoke()`

Updates `this.cache = undefined`, updates `this.tablesReady = false`, and awaits `this.ctx.storage.deleteAll()`.

*Source: [worker.ts:236–240](../../../../examples/assistant/deploy/worker.ts#L236-L240)*

### `AssistantDO.alarm()`

Updates `this.cache = undefined`, updates `this.tablesReady = false`, and awaits `this.ctx.storage.deleteAll()`.

*Source: [worker.ts:242–246](../../../../examples/assistant/deploy/worker.ts#L242-L246)*

### `AssistantDO.hear(session, payload, by)`

*Takes `session` (text), `payload`, and `by` (`Model.Actor`); asynchronously returns `HearResult`.*

```mermaid
flowchart TD
    s1(["AssistantDO.hear"])
    s2["validateHearPayload(payload)"]
    s1 --> s2
    s3{"the validated's ok is missing?"}
    s2 --> s3
    s4["Return { ok: false, status: validated.statu…"]
    s3 -- "Yes" --> s4
    s5["Set { event, saveCard, said }"]
    s3 --> s5
    s6["this.ensureLoaded(true)"]
    s5 --> s6
    s7["Set state"]
    s6 --> s7
    s8["Set seen receipts"]
    s7 --> s8
    s9["Set added done"]
    s8 --> s9
    s10["Set added receipts"]
    s9 --> s10
    s11{"the event is present?"}
    s10 --> s11
    s12["Handle branch"]
    s11 -- "Yes" --> s12
    s13{"the save card is present?"}
    s11 --> s13
    s14["Model.parseEvent({ type: saveCard, card: sa…"]
    s13 -- "Yes" --> s14
    s15{"the said is present?"}
    s13 --> s15
    s16["Handle branch"]
    s15 -- "Yes" --> s16
    s17["this.commit(state, addedDone, addedReceipts)"]
    s15 --> s17
    s18{"the session starts with smoke-?"}
    s17 --> s18
    s19["this.ctx.storage.setAlarm(Date.now() + SMOK…"]
    s18 -- "Yes" --> s19
    s20["this.ensureLoaded(true)"]
    s18 --> s20
    s21(["Return { ok: true, state: toPublicState(co…"])
    s20 --> s21
```

- Calls `validateHearPayload(payload)`.
- Returns an object containing `ok`, `status`, and `error` if the validated's ok is missing.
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
  - Returns an object containing `ok`, `state`, and `refused`.
- When the save card is present:
  - Calls `Model.parseEvent({ type: "saveCard", card: saveCard })`.
  - Returns an object containing `ok`, `status`, and `error` if the save event is missing.
  - If `!Model.enabled(state, saveEvent, by)`, delegates to `refusal(state, saveEvent.type, by)`.
  - Updates the state to `Model.step(state, saveEvent, by).state`.
- When the said is present:
  - Sets the said event to `{ type: said }`.
  - If `!Model.enabled(state, saidEvent, by)`, delegates to `refusal(state, saidEvent.type, by)`.
  - Updates the state to `Model.step(state, saidEvent, by).state`.
- Calls `this.commit(state, addedDone, addedReceipts)`.
- If the session starts with "smoke-", awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
- Calls `this.ensureLoaded(true)`.
- Returns an object containing `ok`, `state`, and `refused`.

*Source: [worker.ts:248–306](../../../../examples/assistant/deploy/worker.ts#L248-L306)*
