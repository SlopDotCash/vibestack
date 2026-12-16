# lib.ts

*Source: [examples/assistant/deploy/lib.ts](../../../../examples/assistant/deploy/lib.ts) · TypeScript · rev `85f067f61411`*

## Overview

```mermaid
flowchart LR
    authenticateAssistantSender["authenticateAssistantSender"]
    sha256["sha256"]
    loadAssistantColdStateStrict["loadAssistantColdStateStrict"]
    CorruptStateError["CorruptStateError"]
    parseRedactedEffect["parseRedactedEffect"]
    authenticateAssistantSender --> sha256
    loadAssistantColdStateStrict --> CorruptStateError
    loadAssistantColdStateStrict --> parseRedactedEffect
```

## Data Shapes & Contracts

### `PublicAssistantState` *(Data Shape)* · [lib.ts:8–22](../../../../examples/assistant/deploy/lib.ts#L8-L22)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **seen** | `Model.Seen` | required, read-only |
| **phase** | `Model.Phase` | required, read-only |
| **budget** | number | required, read-only |
| **page** | `Model.Page` | required, read-only |
| **waiting** | yes/no flag | required, read-only |
| **bill** | `Model.Bill` | required, read-only |
| **charged** | number | required, read-only |
| **request** | number | required, read-only |
| **answered** | number | required, read-only |
| **pendingCount** | number | required, read-only |
| **delivered** | number | required, read-only |
| **cardSaved** | yes/no flag | required, read-only |
| **done** | list of `RedactedEffect` | required, read-only |

### `ValidatedHearInput` *(Data Shape)* · [lib.ts:24–28](../../../../examples/assistant/deploy/lib.ts#L24-L28)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **event** | `Model.Event` | optional, read-only |
| **saveCard** | text | optional, read-only |
| **said** | "begin", "confirm", "decline", or "restart" | optional, read-only |

### `ParsedTokenTable` *(Data Shape)* · [lib.ts:118–121](../../../../examples/assistant/deploy/lib.ts#L118-L121)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **raw** | text | required, read-only |
| **entries** | list of `{ readonly digest: Uint8Array; readonly actor: Model.Actor }` | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`RedactedEffect`** | type | `{ readonly tag: "Said"; readonly text: string } \| { readonly tag: "Filled"; readonly page: Model.Page; readonly cardRedacted: true } \| { readonly tag: "Submitted"; readonly page: Model.Page; readonly amount: number }` | [lib.ts:3–6](../../../../examples/assistant/deploy/lib.ts#L3-L6) |
| **`CorruptStateError`** | class | `extends Error` | [lib.ts:34–39](../../../../examples/assistant/deploy/lib.ts#L34-L39) |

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

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [lib.ts:41–42](../../../../examples/assistant/deploy/lib.ts#L41-L42)*

### `isJsonContentType(header)`

*Takes `header` (text or none); returns yes/no flag.*

Calls `(header ?? "").trim().toLowerCase()`, then returns whether the normalized is "application/json" or the normalized starts with "application/json;".

*Source: [lib.ts:44–47](../../../../examples/assistant/deploy/lib.ts#L44-L47)*

### `isPage(value)`

*Takes `value`; returns yes/no flag.*

Returns value === "Unknown" || value === "Genuine" || value === "Lookalike.

*Source: [lib.ts:49–50](../../../../examples/assistant/deploy/lib.ts#L49-L50)*

### `isSaid(value)`

*Takes `value`; returns yes/no flag.*

Returns value === "begin" || value === "confirm" || value === "decline" || value === "restart.

*Source: [lib.ts:52–53](../../../../examples/assistant/deploy/lib.ts#L52-L53)*

### `redactEffect(effect)`

*Takes `effect` (`Model.Effect`); returns `RedactedEffect`.*

- When the effect's tag is `"Said"`, returns `{ tag: "Said", text: effect.text }`.
- When the effect's tag is `"Filled"`, returns an object containing `tag`, `page`, and `cardRedacted`.
- When the effect's tag is `"Submitted"`, returns an object containing `tag`, `page`, and `amount`.

*Source: [lib.ts:55–64](../../../../examples/assistant/deploy/lib.ts#L55-L64)*

### `parseRedactedEffect(raw)`

*Takes `raw`; returns optional `RedactedEffect`.*

```mermaid
flowchart TD
    s1(["parseRedactedEffect"])
    s2{"the raw is not a record?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4{"the raw's tag is Said and the raw's text is…?"}
    s2 --> s4
    s5["Return { tag: Said, text: raw.text }"]
    s4 -- "Yes" --> s5
    s6{"the raw's tag is Filled and the raw's page …?"}
    s4 --> s6
    s7["Return { tag: Filled, page: raw.page, cardR…"]
    s6 -- "Yes" --> s7
    s8{"the raw's tag is Submitted and the raw's pa…?"}
    s6 --> s8
    s9["Return { tag: Submitted, page: raw.page, am…"]
    s8 -- "Yes" --> s9
    s10(["Return undefined"])
    s8 --> s10
```

Returns nothing (`undefined`) if the raw is not a record, returns `{ tag: "Said", text: raw.text }` if the raw's tag is "Said" and the raw's text is a string, returns an object containing `tag`, `page`, and `cardRedacted` if the raw's tag is "Filled" and the raw's page is a page, and returns an object containing `tag`, `page`, and `amount` when the raw's tag is "Submitted" and the raw's page is a page and the raw's amount is a number and the raw's amount is safe integer, otherwise returns nothing (`undefined`).

*Source: [lib.ts:66–83](../../../../examples/assistant/deploy/lib.ts#L66-L83)*

### `toPublicState(state, done)`

*Takes `state` (`Model.Assistant`) and `done` (list of `RedactedEffect`); returns `PublicAssistantState`.*

Returns an object containing `seen`, `phase`, `budget`, and `page`.

*Source: [lib.ts:85–102](../../../../examples/assistant/deploy/lib.ts#L85-L102)*

### `sha256(text)`

*Takes `text` (text); asynchronously returns `Uint8Array<ArrayBufferLike>`.*

Returns `new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(text)))`.

*Source: [lib.ts:106–107](../../../../examples/assistant/deploy/lib.ts#L106-L107)*

### `equalDigest(a, b)`

*Takes `a` (`Uint8Array`) and `b` (`Uint8Array`); returns yes/no flag.*

- Returns false if the a's byte length is not the b's byte length.
- Sets the diff to 0.
- For let i = 0; i < a.byteLength; i += 1:
  - Updates `diff |= a[i]! ^ b[i]!`.
- Returns whether the diff is 0.

*Source: [lib.ts:109–116](../../../../examples/assistant/deploy/lib.ts#L109-L116)*

### `authenticateAssistantSender(rawTokens, authHeader)`

*Takes `rawTokens` (optional text) and `authHeader` (text or none); asynchronously returns `{ readonly ok: true; readonly by: Model.Actor; } | { readonly ok: false; readonly status: 401 | 500; readonly error: string; }`.*

```mermaid
flowchart TD
    s1(["authenticateAssistantSender"])
    s2{"the raw tokens is not a string?"}
    s1 --> s2
    s3["Return { ok: false, status: 500, error: SEN…"]
    s2 -- "Yes" --> s3
    s4["Set table"]
    s2 --> s4
    s5{"the table is missing?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["Set token"]
    s5 --> s7
    s8{"the token is missing?"}
    s7 --> s8
    s9["Return { ok: false, status: 401, error: sig…"]
    s8 -- "Yes" --> s9
    s10["sha256(token)"]
    s8 --> s10
    s11["Set matched"]
    s10 --> s11
    s12["For each entry in table.entries"]
    s11 --> s12
    s13{"the matched is missing?"}
    s12 --> s13
    s14["Return { ok: false, status: 401, error: sig…"]
    s13 -- "Yes" --> s14
    s15(["Return { ok: true, by: matched }"])
    s13 --> s15
```

- Returns an object containing `ok`, `status`, and `error` if the raw tokens is not a string.
- Sets the table to the cached tokens when the cached tokens' raw is the raw tokens, otherwise nothing (`undefined`).
- When the table is missing:
  - Sets the parsed to nothing (`undefined`).
  - Tries to updates the parsed to `JSON.parse(rawTokens)`; if that fails, returns an object containing `ok`, `status`, and `error`.
  - Returns an object containing `ok`, `status`, and `error` if the parsed is not a record.
  - Sets the entries to an empty list.
  - Walks through each entry (`token` and `name`) in `Object.entries(parsed)`:
    - Calls `Model.parseSender(name)`.
    - Returns an object containing `ok`, `status`, and `error` if the actor is missing or the token is empty.
    - Appends `{ digest: await sha256(token), actor }` to the entries.
  - Updates the table to `{ raw: rawTokens, entries }`.
  - Updates the cached tokens to the table.
- Sets the token to `/^Bearer (\S+)$/i.exec(authHeader ?? "")?.[1]`.
- Returns an object containing `ok`, `status`, and `error` if the token is missing.
- Awaits `sha256(token)`.
- Sets the matched to nothing (`undefined`).
- Walks through each entry in the table's entries:
  - If `equalDigest(entry.digest, candidate)`, updates the matched to its actor.
- Returns an object containing `ok`, `status`, and `error` when the matched is missing, otherwise returns `{ ok: true, by: matched }`.

*Source: [lib.ts:125–172](../../../../examples/assistant/deploy/lib.ts#L125-L172)*

### `validateHearPayload(payload)`

*Takes `payload`; returns `{ readonly ok: true; readonly input: ValidatedHearInput; } | { readonly ok: false; readonly status: 400 | 403; readonly error: string; }`.*

```mermaid
flowchart TD
    s1(["validateHearPayload"])
    s2{"the payload is not a record?"}
    s1 --> s2
    s3["Return { ok: false, status: 400, error: bod…"]
    s2 -- "Yes" --> s3
    s4{"Object.hasOwn(payload, by)?"}
    s2 --> s4
    s5["Return { ok: false, status: 400, error: the…"]
    s4 -- "Yes" --> s5
    s6{"Object.hasOwn(payload, page) or Object.hasO…?"}
    s4 --> s6
    s7["Return { ok: false, status: 403, error: can…"]
    s6 -- "Yes" --> s7
    s8{"the payload's event is present?"}
    s6 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10["Set save card"]
    s8 --> s10
    s11{"the payload's save card is present?"}
    s10 --> s11
    s12["Handle branch"]
    s11 -- "Yes" --> s12
    s13["Set said"]
    s11 --> s13
    s14{"the payload's said is present?"}
    s13 --> s14
    s15["Handle branch"]
    s14 -- "Yes" --> s15
    s16{"the save card is missing and the said is mi…?"}
    s14 --> s16
    s17["Return { ok: false, status: 400, error: bod…"]
    s16 -- "Yes" --> s17
    s18(["Return { ok: true, input: { saveCard, said…"])
    s16 --> s18
```

- Returns an object containing `ok`, `status`, and `error` if the payload is not a record.
- Returns an object containing `ok`, `status`, and `error` if `Object.hasOwn(payload, "by")`.
- Returns an object containing `ok`, `status`, and `error` if `Object.hasOwn(payload, "page")` or `Object.hasOwn(payload, "bills")` or `Object.hasOwn(payload, "choices")`.
- When the payload's event is present:
  - Returns an object containing `ok`, `status`, and `error` if the payload's save card is present or the payload's said is present.
  - Calls `Model.parseEvent(payload.event)`.
  - Returns an object containing `ok`, `status`, and `error` when the event is missing, otherwise returns `{ ok: true, input: { event } }`.
- Sets the save card to nothing (`undefined`).
- When the payload's save card is present:
  - Returns an object containing `ok`, `status`, and `error` if the payload's save card is not a string or the payload's save card is empty or the payload's save card length exceeds the maximum card length (`MAX_CARD_LENGTH`).
  - Updates the save card to the payload's save card.
- Sets the said to nothing (`undefined`).
- When the payload's said is present:
  - Returns an object containing `ok`, `status`, `error`, and `confirm` if the payload's said is not a said.
  - Updates the said to the payload's said.
- Returns an object containing `ok`, `status`, `error`, and `saveCard` when the save card is missing and the said is missing, otherwise returns `{ ok: true, input: { saveCard, said } }`.

*Source: [lib.ts:174–224](../../../../examples/assistant/deploy/lib.ts#L174-L224)*

### `loadAssistantColdStateStrict(rawState, doneRows, receiptRows, legacyDone, legacyReceipts)`

*Takes `rawState`, `doneRows` (list of `{ readonly entry: string }`), `receiptRows` (list of `{ readonly delivery: number }`), `legacyDone`, and `legacyReceipts`; returns `{ readonly state: Model.Assistant; readonly restarted: boolean; readonly done: RedactedEffect[]; readonly receipts: Set<number>; readonly migratedDone: RedactedEffect[]; readonly …`.*

- Sets the done to an empty list.
- Walks through each row in the done rows:
  - Sets the raw entry to nothing (`undefined`).
  - Tries to updates the raw entry to `JSON.parse(row.entry)`; if that fails, throws an error ("persisted assistant_done row contains invalid JSON").
  - Calls `parseRedactedEffect(rawEntry)`.
  - Throws an error ("persisted assistant_done row failed validation") if the parsed is missing.
  - Appends the parsed to the done.
- Sets the receipts to `new Set<number>()`.
- Walks through each row in the receipt rows:
  - Throws an error ("persisted assistant_receipts row failed validation") if its delivery is not a number or its delivery is not safe integer or its delivery is below 1.
  - Adds its delivery to the receipts.
- Sets the migrated done to an empty list.
- When the legacy done is present:
  - Throws an error ("persisted legacy assistant done log is not an array") if the legacy done is not an array.
  - Walks through each item in the legacy done:
    - Calls `parseRedactedEffect(item)`.
    - Throws an error ("persisted legacy assistant done entry failed validation") if the parsed is missing.
    - If the done is empty, appends the parsed to the migrated done.
- Sets the migrated receipts to an empty list.
- When the legacy receipts is present:
  - Throws an error ("persisted legacy assistant receipts is not an array") if the legacy receipts is not an array.
  - Walks through each item in the legacy receipts:
    - Throws an error ("persisted legacy assistant receipt failed validation") if the item is not a number or the item is not safe integer or the item is below 1.
    - If the receipts does not contain the item, appends the item to the migrated receipts.
- When the raw state is missing:
  - Throws an error ("persisted assistant logs exist without assistant state") if the done is non-empty or the receipts' size exceeds 0 or the migrated done is non-empty or the migrated receipts is non-empty.
  - Returns an object containing `state`, `restarted`, `done`, and `migratedDone`.
- Calls `Model.parseState(rawState)`.
- Throws an error ("persisted assistant state failed validation") if the parsed state is missing.
- Sets the restarted state to `Model.step(parsedState, { type: "restart" }, "World").state`.
- Sets the restarted to whether the restarted state's phase is not the parsed state's phase or the restarted state's budget is not `parsedState…`.
- Returns an object containing `state`, `restarted`, `receipts`, and `migratedReceipts`.

*Source: [lib.ts:226–317](../../../../examples/assistant/deploy/lib.ts#L226-L317)*
