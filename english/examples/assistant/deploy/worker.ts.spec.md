# Module Specification: `worker.ts`

- **Source:** `examples/assistant/deploy/worker.ts` (TypeScript, rev `5b149304839a`)
- **Coverage:** 11 explained · 0 partial · 0 opaque (11 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `HearResult` | \| { readonly ok: true; readonly state: PublicAssistantState; readonly refused: readonly string[]; } \| { readonly ok: fa… | `worker.ts:L18-L28` |
| export class | `AssistantDO` | extends DurableObject | `worker.ts:L126-L307` |

## Behaviors

### `jsonResponse` (function)

- **Inputs:** `body: unknown`, `status: number`
- **Contract (declared/inferred):** Returns `Response`

**Execution sequence:**
1. Returns `new Response(JSON.stringify(body), { status, headers: jsonHeaders })`.

<details>
<summary>Details & Provenance (`worker.ts:L50-L51`, status: explained)</summary>

- Raw return type: `Response`
- Source span: `examples/assistant/deploy/worker.ts:50-51` (offsets `1139..1264`, hash `a7f4b89dddaf`)

</details>

### `refusal` (function)

- **Inputs:** `state: Model.Assistant`, `type: Model.Event["type"]`, `by: Model.Actor`
- **Contract (declared/inferred):** Returns `HearResult`

**Execution sequence:**
1. Returns `{ ok: false, status: 409, error: `${by} may not ${type} in phase ${state.phase}`, }`.

<details>
<summary>Details & Provenance (`worker.ts:L76-L80`, status: explained)</summary>

- Raw return type: `HearResult`
- Source span: `examples/assistant/deploy/worker.ts:76-80` (offsets `2353..2545`, hash `8ad7880be2c5`)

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
- Source span: `examples/assistant/deploy/worker.ts:82-124` (offsets `2547..3994`, hash `a39c3ec9c0ca`)

</details>

### `AssistantDO.hasTables` (exported method)

- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `this.tablesReady`:
   1. Returns `true`.
2. Stores as `found`: Calls `this.ctx.storage.sql .exec<{ name: string }>( "SELECT name FROM sqlite_master WHERE typ…`.
3. **If** `found.length === 2`:
   1. Mutates state: this.tablesReady = true.
   2. Returns `true`.
4. Returns `false`.

<details>
<summary>Details & Provenance (`worker.ts:L130-L142`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/assistant/deploy/worker.ts:130-142` (offsets `4172..4561`, hash `111fc683b0c2`)

</details>

### `AssistantDO.ensureTables` (exported method)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `this.tablesReady`:
   1. Returns `void`.
2. Calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS assistant_done (seq INTEGER PRIM…`.
3. Calls `this.ctx.storage.sql.exec( "CREATE TABLE IF NOT EXISTS assistant_receipts (delivery INT…`.
4. Mutates state: this.tablesReady = true.

<details>
<summary>Details & Provenance (`worker.ts:L144-L153`, status: explained)</summary>

- Raw return type: `void`
- Source span: `examples/assistant/deploy/worker.ts:144-153` (offsets `4565..4936`, hash `9148ea747a0f`)

</details>

### `AssistantDO.ensureLoaded` (exported method)

- **Inputs:** `createIfMissing: boolean`
- **Contract (declared/inferred):** Returns `{ state: Model.Assistant; done: RedactedEffect[]; receipts: Set<number>; }`

**Execution sequence:**
1. **If** `this.cache`:
   1. Returns `this.cache`.
2. Stores as `tablesExist`: Calls `this.hasTables()`.
3. Stores as `rawState`: Calls `this.ctx.storage.kv.get<unknown>("state")`.
4. Stores as `legacyDone`: Calls `this.ctx.storage.kv.get<unknown>("done")`.
5. Stores as `legacyReceipts`: Calls `this.ctx.storage.kv.get<unknown>("receipts")`.
6. Sets `hasLegacy` to `legacyDone !== undefined || legacyReceipts !== undefined`.
7. **If** `!tablesExist && rawState === undefined && !hasLegacy`:
   1. **If** `!createIfMissing`:
      1. Returns `{ state: Model.initial, done: [], receipts: new Set() }`.
   2. Calls `this.ensureTables()`.
   3. Mutates state: this.cache = { state: Model.initial, done: [], receipts: new Set() }.
   4. Returns `this.cache`.
8. **If** `createIfMissing || hasLegacy`:
   1. Calls `this.ensureTables()`.
9. Sets `doneRows` to `tablesExist ? this.ctx.storage.sql.exec<{ entry: string }>("SELECT entry FROM assis…`.
10. Sets `receiptRows` to `tablesExist ? this.ctx.storage.sql.exec<{ delivery: number }>("SELECT delivery FROM…`.
11. Stores as `loaded`: Calls `loadAssistantColdStateStrict(rawState, doneRows, receiptRows, legacyDone, legacyReceipt…`.
12. **If** `hasLegacy || loaded.restarted`:
   1. Calls `this.ensureTables()`.
   2. Calls `this.ctx.storage.transactionSync(() => { if (loaded.restarted) { this.ctx.storage.kv.pu…`.
   3. Calls `loaded.done.push(...loaded.migratedDone)`.
   4. **Loops (for-of)** over `const delivery of loaded.migratedReceipts`:
      1. Calls `loaded.receipts.add(delivery)`.
13. Mutates state: this.cache = { state: loaded.state, done: loaded.done, receipts: loaded.….
14. Returns `this.cache`.

<details>
<summary>Details & Provenance (`worker.ts:L155-L203`, status: explained)</summary>

- Raw return type: `{ state: Model.Assistant; done: RedactedEffect[]; receipts: Set<number>; }`
- Source span: `examples/assistant/deploy/worker.ts:155-203` (offsets `4940..7224`, hash `f257b87159ae`)

</details>

### `AssistantDO.commit` (exported method)

- **Inputs:** `nextState: Model.Assistant`, `addedDone: readonly RedactedEffect[]`, `addedReceipts: readonly number[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `current`: Calls `this.ensureLoaded(true)`.
2. **Runs protected scope** with failure handling:
   1. Calls `this.ctx.storage.transactionSync(() => { this.ctx.storage.kv.put("state", nextState); f…`.
   **On failure** (`error (error)`):
      1. Mutates state: this.cache = undefined.
      2. **Throws** `error`.
3. Sets `nextDone` to `addedDone.length > 0 ? [...current.done, ...addedDone] : current.done`.
4. Sets `nextReceipts` to `new Set(current.receipts)`.
5. **Loops (for-of)** over `const delivery of addedReceipts`:
   1. Calls `nextReceipts.add(delivery)`.
6. Mutates state: this.cache = { state: nextState, done: nextDone, receipts: nextReceipts }.

<details>
<summary>Details & Provenance (`worker.ts:L205-L229`, status: explained)</summary>

- Raw return type: `void`
- Source span: `examples/assistant/deploy/worker.ts:205-229` (offsets `7228..8237`, hash `39cc03bd8eb2`)

</details>

### `AssistantDO.getState` (exported method)

- **Contract (declared/inferred):** Asynchronously returns `Promise<PublicAssistantState>`

**Execution sequence:**
1. Stores as `current`: Calls `this.ensureLoaded(false)`.
2. Returns result of: Calls `toPublicState(current.state, current.done)`.

<details>
<summary>Details & Provenance (`worker.ts:L231-L234`, status: explained)</summary>

- Raw return type: `Promise<PublicAssistantState>`
- Source span: `examples/assistant/deploy/worker.ts:231-234` (offsets `8241..8395`, hash `2b2036fbb876`)

</details>

### `AssistantDO.purgeSmoke` (exported method)

- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Mutates state: this.cache = undefined.
2. Mutates state: this.tablesReady = false.
3. Awaits `this.ctx.storage.deleteAll()`.

<details>
<summary>Details & Provenance (`worker.ts:L236-L240`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `examples/assistant/deploy/worker.ts:236-240` (offsets `8399..8536`, hash `520595b2d63b`)

</details>

### `AssistantDO.alarm` (exported method)

- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Mutates state: this.cache = undefined.
2. Mutates state: this.tablesReady = false.
3. Awaits `this.ctx.storage.deleteAll()`.

<details>
<summary>Details & Provenance (`worker.ts:L242-L246`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `examples/assistant/deploy/worker.ts:242-246` (offsets `8540..8672`, hash `4436ff7e6e8e`)

</details>

### `AssistantDO.hear` (exported method)

- **Inputs:** `session: string`, `payload: unknown`, `by: Model.Actor`
- **Contract (declared/inferred):** Asynchronously returns `Promise<HearResult>`

**Execution sequence:**
1. Stores as `validated`: Calls `validateHearPayload(payload)`.
2. **If** `!validated.ok`:
   1. Returns `{ ok: false, status: validated.status, error: validated.error }`.
3. Sets `{ event, saveCard, said }` to `validated.input`.
4. Stores as `loaded`: Calls `this.ensureLoaded(true)`.
5. Sets `state` to `loaded.state`.
6. Sets `seenReceipts` to `new Set(loaded.receipts)`.
7. Sets `addedDone` to `[]`.
8. Sets `addedReceipts` to `[]`.
9. **If** `event !== undefined`:
   1. **If** `!Model.enabled(state, event, by)`:
      1. Returns result of: Calls `refusal(state, event.type, by)`.
   2. **If** `event.type === "acknowledge"`:
      1. Sets `carried` to `state.pending[0]`.
      2. **If** `carried && !seenReceipts.has(event.delivery)`:
         1. Calls `addedDone.push(redactEffect(carried))`.
         2. Calls `seenReceipts.add(event.delivery)`.
         3. Calls `addedReceipts.push(event.delivery)`.
   3. Mutates state: state = Model.step(state, event, by).state.
   4. Calls `this.commit(state, addedDone, addedReceipts)`.
   5. **If** `session.startsWith("smoke-")`:
      1. Awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
   6. Stores as `committed`: Calls `this.ensureLoaded(true)`.
   7. Returns `{ ok: true, state: toPublicState(committed.state, committed.done), refused: [] }`.
10. **If** `saveCard !== undefined`:
   1. Stores as `saveEvent`: Calls `Model.parseEvent({ type: "saveCard", card: saveCard })`.
   2. **If** `saveEvent === undefined`:
      1. Returns `{ ok: false, status: 400, error: "saveCard must be a non-empty string" }`.
   3. **If** `!Model.enabled(state, saveEvent, by)`:
      1. Returns result of: Calls `refusal(state, saveEvent.type, by)`.
   4. Mutates state: state = Model.step(state, saveEvent, by).state.
11. **If** `said !== undefined`:
   1. Sets `saidEvent` to `{ type: said }`.
   2. **If** `!Model.enabled(state, saidEvent, by)`:
      1. Returns result of: Calls `refusal(state, saidEvent.type, by)`.
   3. Mutates state: state = Model.step(state, saidEvent, by).state.
12. Calls `this.commit(state, addedDone, addedReceipts)`.
13. **If** `session.startsWith("smoke-")`:
   1. Awaits `this.ctx.storage.setAlarm(Date.now() + SMOKE_TTL_MS)`.
14. Stores as `committed`: Calls `this.ensureLoaded(true)`.
15. Returns `{ ok: true, state: toPublicState(committed.state, committed.done), refused: [] }`.

<details>
<summary>Details & Provenance (`worker.ts:L248-L306`, status: explained)</summary>

- Raw return type: `Promise<HearResult>`
- Source span: `examples/assistant/deploy/worker.ts:248-306` (offsets `8676..10968`, hash `d8126ee0f4df`)

</details>
