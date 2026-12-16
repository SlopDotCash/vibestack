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

Sets the maximum body bytes (`MAX_BODY_BYTES`) to `16_384`.

*Source: [lib.ts:30](../../../../examples/assistant/deploy/lib.ts#L30)*

### `MAX_CARD_LENGTH`

*Returns `128`.*

Sets the maximum card length (`MAX_CARD_LENGTH`) to 128.

*Source: [lib.ts:31](../../../../examples/assistant/deploy/lib.ts#L31)*

### `SAFE_SESSION`

*Returns `RegExp`.*

Sets the safe session (`SAFE_SESSION`) to `/^[a-zA-Z0-9._-]{1,64}$/`.

*Source: [lib.ts:32](../../../../examples/assistant/deploy/lib.ts#L32)*

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns whether the value is an object and the value is set and `!Array.isArray(value)`.

*Source: [lib.ts:41–42](../../../../examples/assistant/deploy/lib.ts#L41-L42)*

### `isJsonContentType(header)`

*Takes `header` (`string | null`); returns `boolean`.*

Calls `(header ?? "").trim().toLowerCase()`, then returns whether the normalized is "application/json" or the normalized starts with "application/json;".

*Source: [lib.ts:44–47](../../../../examples/assistant/deploy/lib.ts#L44-L47)*

### `isPage(value)`

*Takes `value`; returns `boolean`.*

Returns value === "Unknown" || value === "Genuine" || value === "Lookalike.

*Source: [lib.ts:49–50](../../../../examples/assistant/deploy/lib.ts#L49-L50)*

### `isSaid(value)`

*Takes `value`; returns `boolean`.*

Returns value === "begin" || value === "confirm" || value === "decline" || value === "restart.

*Source: [lib.ts:52–53](../../../../examples/assistant/deploy/lib.ts#L52-L53)*

### `redactEffect(effect)`

*Takes `effect` (`Model.Effect`); returns `RedactedEffect`.*

- When the effect's tag is `"Said"`, returns `{ tag: "Said", text: effect.text }`.
- When the effect's tag is `"Filled"`, returns `{ tag: "Filled", page: effect.page, cardRedacted: true }`.
- When the effect's tag is `"Submitted"`, returns `{ tag: "Submitted", page: effect.page, amount: effect.amount }`.

*Source: [lib.ts:55–64](../../../../examples/assistant/deploy/lib.ts#L55-L64)*

### `parseRedactedEffect(raw)`

*Takes `raw`; returns `RedactedEffect | undefined`.*

Returns nothing (`undefined`) if `!isRecord(raw)`, returns `{ tag: "Said", text: raw.text }` if the raw's tag is "Said" and the raw's text is a string, returns `{ tag: "Filled", page: raw.page, cardRedacted: true }` if the raw's tag is "Filled" and `isPage(raw.page)`, and returns `{ tag: "Submitted", page: raw.page, amount: raw.amount }` when the raw's tag is "Submitted" and `isPage(raw.page)` and the raw's amount is a number and `Number.isSafeInteger(raw.amount)`, otherwise returns nothing (`undefined`).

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

- Returns false if the a's byte length is not the b's byte length.
- Sets the diff to 0.
- For let i = 0; i < a.byteLength; i += 1:
  - Updates `diff |= a[i]! ^ b[i]!`.
- Returns whether the diff is 0.

*Source: [lib.ts:109–116](../../../../examples/assistant/deploy/lib.ts#L109-L116)*

### `authenticateAssistantSender(rawTokens, authHeader)`

*Takes `rawTokens` (`string | undefined`) and `authHeader` (`string | null`); asynchronously returns `Promise<{ readonly ok: true; readonly by: Model.Actor; } | { readonly ok: false; readonly status: 401 | 500; readonly error: string; }>`.*

- Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not configured" }` if the raw tokens is not a string.
- Sets the table to the cached tokens when the cached tokens' raw is the raw tokens, otherwise nothing (`undefined`).
- When the table is missing:
  - Sets the parsed to nothing (`undefined`).
  - Tries to updates the parsed to `JSON.parse(rawTokens)`; if that fails, returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not valid JSON" }`.
  - Returns `{ ok: false, status: 500, error: "SENDER_TOKENS must be a JSON object" }` if `!isRecord(parsed)`.
  - Sets the entries to an empty list.
  - For each `[token, name]` in `Object.entries(parsed)`:
    - Calls `Model.parseSender(name)`.
    - Returns `{ ok: false, status: 500, error: "SENDER_TOKENS contains an invalid entry" }` if the actor is missing or the token is empty.
    - Appends `{ digest: await sha256(token), actor }` to the entries.
  - Updates the table to `{ raw: rawTokens, entries }`.
  - Updates the cached tokens to the table.
- Sets the token to `/^Bearer (\S+)$/i.exec(authHeader ?? "")?.[1]`.
- Returns `{ ok: false, status: 401, error: "sign in with a sender token" }` if the token is missing.
- Awaits `sha256(token)`.
- Sets the matched to nothing (`undefined`).
- Walks through each entry in the table's entries:
  - If `equalDigest(entry.digest, candidate)`, updates the matched to its actor.
- Returns `{ ok: false, status: 401, error: "sign in with a sender token" }` when the matched is missing, otherwise returns `{ ok: true, by: matched }`.

*Source: [lib.ts:125–172](../../../../examples/assistant/deploy/lib.ts#L125-L172)*

### `validateHearPayload(payload)`

*Takes `payload`; returns `{ readonly ok: true; readonly input: ValidatedHearInput; } | { readonly ok: false; readonly status: 400 | 403; readonly error: string; }`.*

- Returns `{ ok: false, status: 400, error: "body must be a JSON object" }` if `!isRecord(payload)`.
- Returns `{ ok: false, status: 400, error: "the sender comes from sign-in, never from the body" }` if `Object.hasOwn(payload, "by")`.
- Returns `{ ok: false, status: 403, error: "cannot forge World or Agent inputs; send signed events …` if `Object.hasOwn(payload, "page")` or `Object.hasOwn(payload, "bills")` or `Object.hasOwn(payload, "choices")`.
- When the payload's event is present:
  - Returns `{ ok: false, status: 400, error: "send either event or saveCard/said, not both" }` if the payload's save card is present or the payload's said is present.
  - Calls `Model.parseEvent(payload.event)`.
  - Returns `{ ok: false, status: 400, error: "not a well-formed event" }` when the event is missing, otherwise returns `{ ok: true, input: { event } }`.
- Sets the save card to nothing (`undefined`).
- When the payload's save card is present:
  - Returns `{ ok: false, status: 400, error: "saveCard must be a non-empty string" }` if the payload's save card is not a string or the payload's save card is empty or the payload's save card length exceeds the maximum card length (`MAX_CARD_LENGTH`).
  - Updates the save card to the payload's save card.
- Sets the said to nothing (`undefined`).
- When the payload's said is present:
  - Returns `{ ok: false, status: 400, error: "said must be begin, confirm, decline, or restart" }` if `!isSaid(payload.said)`.
  - Updates the said to the payload's said.
- Returns `{ ok: false, status: 400, error: "body must contain event, saveCard, or said" }` when the save card is missing and the said is missing, otherwise returns `{ ok: true, input: { saveCard, said } }`.

*Source: [lib.ts:174–224](../../../../examples/assistant/deploy/lib.ts#L174-L224)*

### `loadAssistantColdStateStrict(rawState, doneRows, receiptRows, legacyDone, legacyReceipts)`

*Takes `rawState`, `doneRows` (`readonly { readonly entry: string }[]`), `receiptRows` (`readonly { readonly delivery: number }[]`), `legacyDone`, and `legacyReceipts`; returns `{ readonly state: Model.Assistant; readonly restarted: boolean; readonly done: RedactedEffect[]; readonly receipts: Set<number>; readonly migratedDone: RedactedEffect[]; readonly …`.*

- Sets the done to an empty list.
- Walks through each row in the done rows:
  - Sets the raw entry to nothing (`undefined`).
  - Tries to updates the raw entry to `JSON.parse(row.entry)`; if that fails, throws an error ("persisted assistant_done row contains invalid JSON").
  - Calls `parseRedactedEffect(rawEntry)`.
  - Throws an error ("persisted assistant_done row failed validation") if the parsed is missing.
  - Appends the parsed to the done.
- Sets the receipts to whether `new Set<number>()`.
- Walks through each row in the receipt rows:
  - Throws an error ("persisted assistant_receipts row failed validation") if its delivery is not a number or `!Number.isSafeInteger(row.delivery)` or its delivery is below 1.
  - Adds its delivery to the receipts.
- Sets the migrated done to an empty list.
- When the legacy done is present:
  - Throws an error ("persisted legacy assistant done log is not an array") if `!Array.isArray(legacyDone)`.
  - Walks through each item in the legacy done:
    - Calls `parseRedactedEffect(item)`.
    - Throws an error ("persisted legacy assistant done entry failed validation") if the parsed is missing.
    - If the done is empty, appends the parsed to the migrated done.
- Sets the migrated receipts to an empty list.
- When the legacy receipts is present:
  - Throws an error ("persisted legacy assistant receipts is not an array") if `!Array.isArray(legacyReceipts)`.
  - Walks through each item in the legacy receipts:
    - Throws an error ("persisted legacy assistant receipt failed validation") if the item is not a number or `!Number.isSafeInteger(item)` or the item is below 1.
    - If the receipts does not contain the item, appends the item to the migrated receipts.
- When the raw state is missing:
  - Throws an error ("persisted assistant logs exist without assistant state") if the done is non-empty or the receipts' size exceeds 0 or the migrated done is non-empty or the migrated receipts is non-empty.
  - Returns `{ state: Model.initial, restarted: false, done, receipts, migratedDone, migratedReceipts,…`.
- Calls `Model.parseState(rawState)`.
- Throws an error ("persisted assistant state failed validation") if the parsed state is missing.
- Sets the restarted state to `Model.step(parsedState, { type: "restart" }, "World").state`.
- Sets the restarted to whether the restarted state's phase is not the parsed state's phase or the restarted state's budget is not `parsedState…`.
- Returns `{ state: restartedState, restarted, done, receipts, migratedDone, migratedReceipts, }`.

*Source: [lib.ts:226–317](../../../../examples/assistant/deploy/lib.ts#L226-L317)*
