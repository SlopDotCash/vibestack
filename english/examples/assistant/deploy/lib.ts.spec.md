# lib.ts

*Source: [examples/assistant/deploy/lib.ts](../../../../examples/assistant/deploy/lib.ts) · TypeScript · rev `85f067f61411`*

## Types & Contracts

- **`RedactedEffect`** *(type)* — { readonly tag: "Said"; readonly text: string } | { readonly tag: "Filled"; readonly page: Model.Page; readonly cardRedacted: true } | { readonly tag: "Submitted"; readonly page: Model.Page; readonly amount: number } · [lib.ts:3–6](../../../../examples/assistant/deploy/lib.ts#L3-L6)
- **`PublicAssistantState`** *(interface)* — readonly `seen: Model.Seen`, readonly `phase: Model.Phase`, readonly `budget: number`, readonly `page: Model.Page`, readonly `waiting: boolean`, readonly `bill: Model.Bill`, readonly `charged: number`, readonly `request: number`, readonly `answered: number`, readonly `pendingCount: number`, readonly `delivered: number`, readonly `cardSaved: boolean`, readonly `done: readonly RedactedEffect[]` · [lib.ts:8–22](../../../../examples/assistant/deploy/lib.ts#L8-L22)
- **`ValidatedHearInput`** *(interface)* — readonly `event?: Model.Event`, readonly `saveCard?: string`, readonly `said?: "begin" | "confirm" | "decline" | "restart"` · [lib.ts:24–28](../../../../examples/assistant/deploy/lib.ts#L24-L28)
- **`CorruptStateError`** *(class)* — extends Error · [lib.ts:34–39](../../../../examples/assistant/deploy/lib.ts#L34-L39)
- **`ParsedTokenTable`** *(interface)* — readonly `raw: string`, readonly `entries: readonly { readonly digest: Uint8Array; readonly actor: Model.Actor }[]` · [lib.ts:118–121](../../../../examples/assistant/deploy/lib.ts#L118-L121)

## Behavior

### `MAX_BODY_BYTES`

*Returns `16384`.*

Sets `MAX_BODY_BYTES` to `16_384`.

*Source: [lib.ts:30](../../../../examples/assistant/deploy/lib.ts#L30)*

### `MAX_CARD_LENGTH`

*Returns `128`.*

Sets `MAX_CARD_LENGTH` to `128`.

*Source: [lib.ts:31](../../../../examples/assistant/deploy/lib.ts#L31)*

### `SAFE_SESSION`

*Returns `RegExp`.*

Sets `SAFE_SESSION` to `/^[a-zA-Z0-9._-]{1,64}$/`.

*Source: [lib.ts:32](../../../../examples/assistant/deploy/lib.ts#L32)*

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

*Source: [lib.ts:41–42](../../../../examples/assistant/deploy/lib.ts#L41-L42)*

### `isJsonContentType(header)`

*Takes `header` (`string | null`); returns `boolean`.*

Calls `(header ?? "").trim().toLowerCase()` (as `normalized`), then returns `normalized === "application/json" || normalized.startsWith("application/json;")`.

*Source: [lib.ts:44–47](../../../../examples/assistant/deploy/lib.ts#L44-L47)*

### `isPage(value)`

*Takes `value`; returns `boolean`.*

Returns `value === "Unknown" || value === "Genuine" || value === "Lookalike"`.

*Source: [lib.ts:49–50](../../../../examples/assistant/deploy/lib.ts#L49-L50)*

### `isSaid(value)`

*Takes `value`; returns `boolean`.*

Returns `value === "begin" || value === "confirm" || value === "decline" || value === "restart"`.

*Source: [lib.ts:52–53](../../../../examples/assistant/deploy/lib.ts#L52-L53)*

### `redactEffect(effect)`

*Takes `effect` (`Model.Effect`); returns `RedactedEffect`.*

- **When `effect.tag` is `"Said"`**, returns `{ tag: "Said", text: effect.text }`.
- **When `effect.tag` is `"Filled"`**, returns `{ tag: "Filled", page: effect.page, cardRedacted: true }`.
- **When `effect.tag` is `"Submitted"`**, returns `{ tag: "Submitted", page: effect.page, amount: effect.amount }`.

*Source: [lib.ts:55–64](../../../../examples/assistant/deploy/lib.ts#L55-L64)*

### `parseRedactedEffect(raw)`

*Takes `raw`; returns `RedactedEffect | undefined`.*

- Returns `undefined` if `!isRecord(raw)`.
- Returns `{ tag: "Said", text: raw.text }` if `raw.tag` is "Said" and `raw.text` is a string.
- Returns `{ tag: "Filled", page: raw.page, cardRedacted: true }` if `raw.tag` is "Filled" and `isPage(raw.page)`.
- Returns `{ tag: "Submitted", page: raw.page, amount: raw.amount }` if `raw.tag` is "Submitted" and `isPage(raw.page)` and `raw.amount` is a number and `Number.isSafeInteger(raw.amount)`.
- Returns `undefined`.

*Source: [lib.ts:66–83](../../../../examples/assistant/deploy/lib.ts#L66-L83)*

### `toPublicState(state, done)`

*Takes `state` (`Model.Assistant`) and `done` (`readonly RedactedEffect[]`); returns `PublicAssistantState`.*

Returns `{ seen: Model.seen(state), phase: state.phase, budget: state.budget, page: state.page, wa…`.

*Source: [lib.ts:85–102](../../../../examples/assistant/deploy/lib.ts#L85-L102)*

### `sha256(text)`

*Takes `text` (`string`); asynchronously returns `Promise<Uint8Array<ArrayBufferLike>>`.*

Returns `new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(text)))`.

*Source: [lib.ts:106–107](../../../../examples/assistant/deploy/lib.ts#L106-L107)*

### `equalDigest(a, b)`

*Takes `a` (`Uint8Array`) and `b` (`Uint8Array`); returns `boolean`.*

- Returns `false` if `a.byteLength` is not `b.byteLength`.
- Sets `diff` to `0`.
- **For let i = 0; i < a.byteLength; i += 1:**
  - Updates `diff |= a[i]! ^ b[i]!`.
- Returns `diff === 0`.

*Source: [lib.ts:109–116](../../../../examples/assistant/deploy/lib.ts#L109-L116)*

### `authenticateAssistantSender(rawTokens, authHeader)`

*Takes `rawTokens` (`string | undefined`) and `authHeader` (`string | null`); asynchronously returns `Promise<{ readonly ok: true; readonly by: Model.Actor; } | { readonly ok: false; readonly status: 401 | 500; readonly error: string; }>`.*

- Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not configured" }` if `rawTokens` is not a string.
- Sets `table` to `cachedTokens` when `cachedTokens?.raw` is `rawTokens`, otherwise `undefined`.
- **If** `table` is missing or false:
  - Sets `parsed` to `undefined`.
  - Tries to updates `parsed = JSON.parse(rawTokens)`; if that fails, returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not valid JSON" }`.
  - Returns `{ ok: false, status: 500, error: "SENDER_TOKENS must be a JSON object" }` if `!isRecord(parsed)`.
  - Sets `entries` to `[]`.
  - **For each `[token, name]` in `Object.entries(parsed)`:**
    - Calls `Model.parseSender(name)` (as `actor`).
    - Returns `{ ok: false, status: 500, error: "SENDER_TOKENS contains an invalid entry" }` if `actor` is missing or `token` is empty.
    - Appends `{ digest: await sha256(token), actor }` to `entries`.
  - Updates `table = { raw: rawTokens, entries }`.
  - Updates `cachedTokens = table`.
- Sets `token` to `/^Bearer (\S+)$/i.exec(authHeader ?? "")?.[1]`.
- Returns `{ ok: false, status: 401, error: "sign in with a sender token" }` if `token` is missing.
- Awaits `sha256(token)` (as `candidate`).
- Sets `matched` to `undefined`.
- **For each `entry` in `table.entries`:**
  - If `equalDigest(entry.digest, candidate)`, updates `matched = entry.actor`.
- Returns `{ ok: false, status: 401, error: "sign in with a sender token" }` if `matched` is missing.
- Returns `{ ok: true, by: matched }`.

*Source: [lib.ts:125–172](../../../../examples/assistant/deploy/lib.ts#L125-L172)*

### `validateHearPayload(payload)`

*Takes `payload`; returns `{ readonly ok: true; readonly input: ValidatedHearInput; } | { readonly ok: false; readonly status: 400 | 403; readonly error: string; }`.*

- Returns `{ ok: false, status: 400, error: "body must be a JSON object" }` if `!isRecord(payload)`.
- Returns `{ ok: false, status: 400, error: "the sender comes from sign-in, never from the body" }` if `Object.hasOwn(payload, "by")`.
- Returns `{ ok: false, status: 403, error: "cannot forge World or Agent inputs; send signed events …` if `Object.hasOwn(payload, "page")` or `Object.hasOwn(payload, "bills")` or `Object.hasOwn(payload, "choices")`.
- **If** `payload.event` is present:
  - Returns `{ ok: false, status: 400, error: "send either event or saveCard/said, not both" }` if `payload.saveCard` is present or `payload.said` is present.
  - Calls `Model.parseEvent(payload.event)` (as `event`).
  - Returns `{ ok: false, status: 400, error: "not a well-formed event" }` if `event` is missing.
  - Returns `{ ok: true, input: { event } }`.
- Sets `saveCard` to `undefined`.
- **If** `payload.saveCard` is present:
  - Returns `{ ok: false, status: 400, error: "saveCard must be a non-empty string" }` if `payload.saveCard` is not a string or `payload.saveCard` is empty or `payload.saveCard.length` exceeds `MAX_CARD_LENGTH`.
  - Updates `saveCard = payload.saveCard`.
- Sets `said` to `undefined`.
- **If** `payload.said` is present:
  - Returns `{ ok: false, status: 400, error: "said must be begin, confirm, decline, or restart" }` if `!isSaid(payload.said)`.
  - Updates `said = payload.said`.
- Returns `{ ok: false, status: 400, error: "body must contain event, saveCard, or said" }` if `saveCard` is missing and `said` is missing.
- Returns `{ ok: true, input: { saveCard, said } }`.

*Source: [lib.ts:174–224](../../../../examples/assistant/deploy/lib.ts#L174-L224)*

### `loadAssistantColdStateStrict(rawState, doneRows, receiptRows, legacyDone, legacyReceipts)`

*Takes `rawState`, `doneRows` (`readonly { readonly entry: string }[]`), `receiptRows` (`readonly { readonly delivery: number }[]`), `legacyDone`, and `legacyReceipts`; returns `{ readonly state: Model.Assistant; readonly restarted: boolean; readonly done: RedactedEffect[]; readonly receipts: Set<number>; readonly migratedDone: RedactedEffect[]; readonly …`.*

- Sets `done` to `[]`.
- **For each `row` in `doneRows`:**
  - Sets `rawEntry` to `undefined`.
  - Tries to updates `rawEntry = JSON.parse(row.entry)`; if that fails, throws `CorruptStateError` ("persisted assistant_done row contains invalid JSON").
  - Calls `parseRedactedEffect(rawEntry)` (as `parsed`).
  - Throws `CorruptStateError` ("persisted assistant_done row failed validation") if `parsed` is missing or false.
  - Appends `parsed` to `done`.
- Sets `receipts` to `new Set<number>()`.
- **For each `row` in `receiptRows`:**
  - Throws `CorruptStateError` ("persisted assistant_receipts row failed validation") if `row.delivery` is not a number or `!Number.isSafeInteger(row.delivery)` or `row.delivery` is below `1`.
  - Calls `receipts.add(row.delivery)`.
- Sets `migratedDone` to `[]`.
- **If** `legacyDone` is present:
  - Throws `CorruptStateError` ("persisted legacy assistant done log is not an array") if `!Array.isArray(legacyDone)`.
  - **For each `item` in `legacyDone`:**
    - Calls `parseRedactedEffect(item)` (as `parsed`).
    - Throws `CorruptStateError` ("persisted legacy assistant done entry failed validation") if `parsed` is missing or false.
    - If `done` is empty, appends `parsed` to `migratedDone`.
- Sets `migratedReceipts` to `[]`.
- **If** `legacyReceipts` is present:
  - Throws `CorruptStateError` ("persisted legacy assistant receipts is not an array") if `!Array.isArray(legacyReceipts)`.
  - **For each `item` in `legacyReceipts`:**
    - Throws `CorruptStateError` ("persisted legacy assistant receipt failed validation") if `item` is not a number or `!Number.isSafeInteger(item)` or `item` is below `1`.
    - If `receipts` does not contain `item`, appends `item` to `migratedReceipts`.
- **If** `rawState` is missing:
  - Throws `CorruptStateError` ("persisted assistant logs exist without assistant state") if `done` is non-empty or `receipts.size` exceeds `0` or `migratedDone` is non-empty or `migratedReceipts` is non-empty.
  - Returns `{ state: Model.initial, restarted: false, done, receipts, migratedDone, migratedReceipts,…`.
- Calls `Model.parseState(rawState)` (as `parsedState`).
- Throws `CorruptStateError` ("persisted assistant state failed validation") if `parsedState` is missing.
- Sets `restartedState` to `Model.step(parsedState, { type: "restart" }, "World").state`.
- Sets `restarted` to `restartedState.phase !== parsedState.phase || restartedState.budget !== parsedState…`.
- Returns `{ state: restartedState, restarted, done, receipts, migratedDone, migratedReceipts, }`.

*Source: [lib.ts:226–317](../../../../examples/assistant/deploy/lib.ts#L226-L317)*
