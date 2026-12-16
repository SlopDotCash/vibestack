# Module Specification: `lib.ts`

- **Source:** `examples/assistant/deploy/lib.ts` (TypeScript, rev `85f067f61411`)
- **Coverage:** 21 explained · 1 partial · 0 opaque (22 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `RedactedEffect` | \| { readonly tag: "Said"; readonly text: string } \| { readonly tag: "Filled"; readonly page: Model.Page; readonly cardR… | `lib.ts:L3-L6` |
| export interface | `PublicAssistantState` | readonly `seen: Model.Seen`, readonly `phase: Model.Phase`, readonly `budget: number`, readonly `page: Model.Page`, readonly `waiting: boolean`, readonly `bill: Model.Bill`, readonly `charged: number`, readonly `request: number`, readonly `answered: number`, readonly `pendingCount: number`, readonly `delivered: number`, readonly `cardSaved: boolean`, readonly `done: readonly RedactedEffect[]` | `lib.ts:L8-L22` |
| export interface | `ValidatedHearInput` | readonly `event?: Model.Event`, readonly `saveCard?: string`, readonly `said?: "begin" \| "confirm" \| "decline" \| "restart"` | `lib.ts:L24-L28` |
| export class | `CorruptStateError` | extends Error | `lib.ts:L34-L39` |
| interface | `ParsedTokenTable` | readonly `raw: string`, readonly `entries: readonly { readonly digest: Uint8Array; readonly actor: Model.Actor }[]` | `lib.ts:L118-L121` |

## Behaviors

### `MAX_BODY_BYTES` (exported value)

- **Contract (declared/inferred):** Returns `16384`

**Execution sequence:**
1. Sets `MAX_BODY_BYTES` to `16_384`.

<details>
<summary>Details & Provenance (`lib.ts:L30`, status: explained)</summary>

- Raw return type: `16384`
- Source span: `examples/assistant/deploy/lib.ts:30-30` (offsets `909..946`, hash `e1bd1178e54e`)

</details>

### `MAX_CARD_LENGTH` (exported value)

- **Contract (declared/inferred):** Returns `128`

**Execution sequence:**
1. Sets `MAX_CARD_LENGTH` to `128`.

<details>
<summary>Details & Provenance (`lib.ts:L31`, status: explained)</summary>

- Raw return type: `128`
- Source span: `examples/assistant/deploy/lib.ts:31-31` (offsets `947..982`, hash `7684d556088f`)

</details>

### `SAFE_SESSION` (exported value)

- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Sets `SAFE_SESSION` to `/^[a-zA-Z0-9._-]{1,64}$/`.

<details>
<summary>Details & Provenance (`lib.ts:L32`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `examples/assistant/deploy/lib.ts:32-32` (offsets `983..1036`, hash `da6860b8a0e7`)

</details>

### `isRecord` (exported function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`lib.ts:L41-L42`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/assistant/deploy/lib.ts:41-42` (offsets `1182..1331`, hash `6aca91f7bce7`)

</details>

### `isJsonContentType` (exported function)

- **Inputs:** `header: string | null`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `normalized`: Calls `(header ?? "").trim().toLowerCase()`.
2. Returns `normalized === "application/json" || normalized.startsWith("application/json;")`.

<details>
<summary>Details & Provenance (`lib.ts:L44-L47`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/assistant/deploy/lib.ts:44-47` (offsets `1333..1554`, hash `8120e5250984`)

</details>

### `isPage` (exported function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `value === "Unknown" || value === "Genuine" || value === "Lookalike"`.

<details>
<summary>Details & Provenance (`lib.ts:L49-L50`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/assistant/deploy/lib.ts:49-50` (offsets `1556..1689`, hash `680616e6c16a`)

</details>

### `isSaid` (exported function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `value === "begin" || value === "confirm" || value === "decline" || value === "restart"`.

<details>
<summary>Details & Provenance (`lib.ts:L52-L53`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/assistant/deploy/lib.ts:52-53` (offsets `1691..1876`, hash `68a474045be4`)

</details>

### `redactEffect` (exported function)

- **Inputs:** `effect: Model.Effect`
- **Contract (declared/inferred):** Returns `RedactedEffect`

**Execution sequence:**
1. **Matches** `effect.tag`:
   **When** `"Said"`:
      1. Returns `{ tag: "Said", text: effect.text }`.
   **When** `"Filled"`:
      1. Returns `{ tag: "Filled", page: effect.page, cardRedacted: true }`.
   **When** `"Submitted"`:
      1. Returns `{ tag: "Submitted", page: effect.page, amount: effect.amount }`.

<details>
<summary>Details & Provenance (`lib.ts:L55-L64`, status: explained)</summary>

- Raw return type: `RedactedEffect`
- Source span: `examples/assistant/deploy/lib.ts:55-64` (offsets `1878..2235`, hash `cbc6b6ff1f5c`)

</details>

### `parseRedactedEffect` (exported function)

- **Inputs:** `raw: unknown`
- **Contract (declared/inferred):** Returns `RedactedEffect | undefined`

**Execution sequence:**
1. **If** `!isRecord(raw)`:
   1. Returns `undefined`.
2. **If** `raw.tag === "Said" && typeof raw.text === "string"`:
   1. Returns `{ tag: "Said", text: raw.text }`.
3. **If** `raw.tag === "Filled" && isPage(raw.page)`:
   1. Returns `{ tag: "Filled", page: raw.page, cardRedacted: true }`.
4. **If** `raw.tag === "Submitted" && isPage(raw.page) && typeof raw.amount === "number" &…`:
   1. Returns `{ tag: "Submitted", page: raw.page, amount: raw.amount }`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`lib.ts:L66-L83`, status: explained)</summary>

- Raw return type: `RedactedEffect | undefined`
- Source span: `examples/assistant/deploy/lib.ts:66-83` (offsets `2237..2826`, hash `4578dc7b0a2a`)

</details>

### `toPublicState` (exported function)

- **Inputs:** `state: Model.Assistant`, `done: readonly RedactedEffect[]`
- **Contract (declared/inferred):** Returns `PublicAssistantState`

**Execution sequence:**
1. Returns `{ seen: Model.seen(state), phase: state.phase, budget: state.budget, page: state.page, wa…`.

<details>
<summary>Details & Provenance (`lib.ts:L85-L102`, status: explained)</summary>

- Raw return type: `PublicAssistantState`
- Source span: `examples/assistant/deploy/lib.ts:85-102` (offsets `2828..3300`, hash `a12ddb9e9882`)

</details>

### `sha256` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Uint8Array<ArrayBufferLike>>`

**Execution sequence:**
1. Returns `new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(text)))`.

<details>
<summary>Details & Provenance (`lib.ts:L106-L107`, status: explained)</summary>

- Raw return type: `Promise<Uint8Array<ArrayBufferLike>>`
- Source span: `examples/assistant/deploy/lib.ts:106-107` (offsets `3338..3476`, hash `bb440f8a8d48`)

</details>

### `equalDigest` (function)

- **Inputs:** `a: Uint8Array`, `b: Uint8Array`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `a.byteLength !== b.byteLength`:
   1. Returns `false`.
2. Sets `diff` to `0`.
3. **Loops (for)** over `let i = 0; i < a.byteLength; i += 1`:
   1. Mutates state: diff |= a[i]! ^ b[i]!.
4. Returns `diff === 0`.

<details>
<summary>Details & Provenance (`lib.ts:L109-L116`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/assistant/deploy/lib.ts:109-116` (offsets `3478..3710`, hash `911ec2313c4f`)

</details>

### `authenticateAssistantSender` (exported function)

- **Inputs:** `rawTokens: string | undefined`, `authHeader: string | null`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ readonly ok: true; readonly by: Model.Actor; } | { readonly ok: false; readonly status: 401 | 500; readonly error: string; }>`

**Execution sequence:**
1. **If** `typeof rawTokens !== "string"`:
   1. Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not configured" }`.
2. Sets `table` to `cachedTokens?.raw === rawTokens ? cachedTokens : undefined`.
3. **If** `!table`:
   1. Sets `parsed` to `undefined`.
   2. **Runs protected scope** with failure handling:
      1. Mutates state: parsed = JSON.parse(rawTokens).
      **On failure** (`any exception`):
         1. Returns `{ ok: false, status: 500, error: "SENDER_TOKENS is not valid JSON" }`.
   3. **If** `!isRecord(parsed)`:
      1. Returns `{ ok: false, status: 500, error: "SENDER_TOKENS must be a JSON object" }`.
   4. Sets `entries` to `[]`.
   5. **Loops (for-of)** over `const [token, name] of Object.entries(parsed)`:
      1. Stores as `actor`: Calls `Model.parseSender(name)`.
      2. **If** `actor === undefined || token.length === 0`:
         1. Returns `{ ok: false, status: 500, error: "SENDER_TOKENS contains an invalid entry" }`.
      3. Calls `entries.push({ digest: await sha256(token), actor })`.
   6. Mutates state: table = { raw: rawTokens, entries }.
   7. Mutates state: cachedTokens = table.
4. Sets `token` to `/^Bearer (\S+)$/i.exec(authHeader ?? "")?.[1]`.
5. **If** `token === undefined`:
   1. Returns `{ ok: false, status: 401, error: "sign in with a sender token" }`.
6. Stores as `candidate`: Awaits `sha256(token)`.
7. Sets `matched` to `undefined`.
8. **Loops (for-of)** over `const entry of table.entries`:
   1. **If** `equalDigest(entry.digest, candidate)`:
      1. Mutates state: matched = entry.actor.
9. **If** `matched === undefined`:
   1. Returns `{ ok: false, status: 401, error: "sign in with a sender token" }`.
10. Returns `{ ok: true, by: matched }`.

<details>
<summary>Details & Provenance (`lib.ts:L125-L172`, status: explained)</summary>

- Raw return type: `Promise<{ readonly ok: true; readonly by: Model.Actor; } | { readonly ok: false; readonly status: 401 | 500; readonly error: string; }>`
- Source span: `examples/assistant/deploy/lib.ts:125-172` (offsets `3910..5699`, hash `5682fd05031a`)

</details>

### `validateHearPayload` (exported function)

- **Inputs:** `payload: unknown`
- **Contract (declared/inferred):** Returns `{ readonly ok: true; readonly input: ValidatedHearInput; } | { readonly ok: false; readonly status: 400 | 403; readonly error: string; }`

**Execution sequence:**
1. **If** `!isRecord(payload)`:
   1. Returns `{ ok: false, status: 400, error: "body must be a JSON object" }`.
2. **If** `Object.hasOwn(payload, "by")`:
   1. Returns `{ ok: false, status: 400, error: "the sender comes from sign-in, never from the body" }`.
3. **If** `Object.hasOwn(payload, "page") || Object.hasOwn(payload, "bills") || Object.has…`:
   1. Returns `{ ok: false, status: 403, error: "cannot forge World or Agent inputs; send signed events …`.
4. **If** `payload.event !== undefined`:
   1. **If** `payload.saveCard !== undefined || payload.said !== undefined`:
      1. Returns `{ ok: false, status: 400, error: "send either event or saveCard/said, not both" }`.
   2. Stores as `event`: Calls `Model.parseEvent(payload.event)`.
   3. **If** `event === undefined`:
      1. Returns `{ ok: false, status: 400, error: "not a well-formed event" }`.
   4. Returns `{ ok: true, input: { event } }`.
5. Sets `saveCard` to `undefined`.
6. **If** `payload.saveCard !== undefined`:
   1. **If** `typeof payload.saveCard !== "string" || payload.saveCard.length === 0 || payloa…`:
      1. Returns `{ ok: false, status: 400, error: "saveCard must be a non-empty string" }`.
   2. Mutates state: saveCard = payload.saveCard.
7. Sets `said` to `undefined`.
8. **If** `payload.said !== undefined`:
   1. **If** `!isSaid(payload.said)`:
      1. Returns `{ ok: false, status: 400, error: "said must be begin, confirm, decline, or restart" }`.
   2. Mutates state: said = payload.said.
9. **If** `saveCard === undefined && said === undefined`:
   1. Returns `{ ok: false, status: 400, error: "body must contain event, saveCard, or said" }`.
10. Returns `{ ok: true, input: { saveCard, said } }`.

<details>
<summary>Details & Provenance (`lib.ts:L174-L224`, status: explained)</summary>

- Raw return type: `{ readonly ok: true; readonly input: ValidatedHearInput; } | { readonly ok: false; readonly status: 400 | 403; readonly error: string; }`
- Source span: `examples/assistant/deploy/lib.ts:174-224` (offsets `5701..7658`, hash `035dbfcc7705`)

</details>

### `loadAssistantColdStateStrict` (exported function)

- **Inputs:** `rawState: unknown`, `doneRows: readonly { readonly entry: string }[]`, `receiptRows: readonly { readonly delivery: number }[]`, `legacyDone: unknown`, `legacyReceipts: unknown`
- **Contract (declared/inferred):** Returns `{ readonly state: Model.Assistant; readonly restarted: boolean; readonly done: RedactedEffect[]; readonly receipts: Set<number>; readonly migratedDone: RedactedEffect[]; readonly …`

**Execution sequence:**
1. Sets `done` to `[]`.
2. **Loops (for-of)** over `const row of doneRows`:
   1. Sets `rawEntry` to `undefined`.
   2. **Runs protected scope** with failure handling:
      1. Mutates state: rawEntry = JSON.parse(row.entry).
      **On failure** (`any exception`):
         1. **Throws** `new CorruptStateError("persisted assistant_done row contains invalid JSON")`.
   3. Stores as `parsed`: Calls `parseRedactedEffect(rawEntry)`.
   4. **If** `!parsed`:
      1. **Throws** `new CorruptStateError("persisted assistant_done row failed validation")`.
   5. Calls `done.push(parsed)`.
3. Sets `receipts` to `new Set<number>()`.
4. **Loops (for-of)** over `const row of receiptRows`:
   1. **If** `typeof row.delivery !== "number" || !Number.isSafeInteger(row.delivery) || row.…`:
      1. **Throws** `new CorruptStateError("persisted assistant_receipts row failed validation")`.
   2. Calls `receipts.add(row.delivery)`.
5. Sets `migratedDone` to `[]`.
6. **If** `legacyDone !== undefined`:
   1. **If** `!Array.isArray(legacyDone)`:
      1. **Throws** `new CorruptStateError("persisted legacy assistant done log is not an array")`.
   2. **Loops (for-of)** over `const item of legacyDone`:
      1. Stores as `parsed`: Calls `parseRedactedEffect(item)`.
      2. **If** `!parsed`:
         1. **Throws** `new CorruptStateError("persisted legacy assistant done entry failed validation")`.
      3. **If** `done.length === 0`:
         1. Calls `migratedDone.push(parsed)`.
7. Sets `migratedReceipts` to `[]`.
8. **If** `legacyReceipts !== undefined`:
   1. **If** `!Array.isArray(legacyReceipts)`:
      1. **Throws** `new CorruptStateError("persisted legacy assistant receipts is not an array")`.
   2. **Loops (for-of)** over `const item of legacyReceipts`:
      1. **If** `typeof item !== "number" || !Number.isSafeInteger(item) || item < 1`:
         1. **Throws** `new CorruptStateError("persisted legacy assistant receipt failed validation")`.
      2. **If** `!receipts.has(item)`:
         1. Calls `migratedReceipts.push(item)`.
9. **If** `rawState === undefined`:
   1. **If** `done.length > 0 || receipts.size > 0 || migratedDone.length > 0 || migratedRece…`:
      1. **Throws** `new CorruptStateError("persisted assistant logs exist without assistant state")`.
   2. Returns `{ state: Model.initial, restarted: false, done, receipts, migratedDone, migratedReceipts,…`.
10. Stores as `parsedState`: Calls `Model.parseState(rawState)`.
11. **If** `parsedState === undefined`:
   1. **Throws** `new CorruptStateError("persisted assistant state failed validation")`.
12. Sets `restartedState` to `Model.step(parsedState, { type: "restart" }, "World").state`.
13. Sets `restarted` to `restartedState.phase !== parsedState.phase || restartedState.budget !== parsedState…`.
14. Returns `{ state: restartedState, restarted, done, receipts, migratedDone, migratedReceipts, }`.

<details>
<summary>Details & Provenance (`lib.ts:L226-L317`, status: explained)</summary>

- Raw return type: `{ readonly state: Model.Assistant; readonly restarted: boolean; readonly done: RedactedEffect[]; readonly receipts: Set<number>; readonly migratedDone: RedactedEffect[]; readonly …`
- Source span: `examples/assistant/deploy/lib.ts:226-317` (offsets `7660..10848`, hash `9bfdd7661142`)

</details>
