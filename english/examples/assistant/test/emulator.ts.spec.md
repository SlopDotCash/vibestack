# Module Specification: `emulator.ts`

- **Source:** `examples/assistant/test/emulator.ts` (TypeScript, rev `a7aca756590f`)
- **Coverage:** 18 explained · 0 partial · 0 opaque (18 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `AssistantPage` | "Unknown" \| "Genuine" \| "Lookalike" | `emulator.ts:L19` |
| export interface | `AssistantSeenPayload` | readonly `phase: string`, readonly `budget: number`, readonly `page: AssistantPage`, readonly `waiting: boolean`, readonly `bill: { readonly amount: number; readonly reviewed: boolean; readonly paid: b…` | `emulator.ts:L21-L31` |
| export interface | `ModelChooseRequest` | readonly `model: string`, readonly `text: string`, readonly `seen: AssistantSeenPayload` | `emulator.ts:L33-L37` |
| export interface | `AssistantEmulatorState` | `page: AssistantPage`, `bills: number[]`, `done: unknown[]`, `receipts: number[]`, `modelCalls: number` | `emulator.ts:L39-L45` |
| export interface | `HttpJsonResponse` | readonly `status: number`, readonly `retryAfter?: number`, readonly `body: unknown` | `emulator.ts:L47-L51` |
| export interface | `AssistantEmulatorInit` | readonly `page?: AssistantPage`, readonly `bills?: readonly number[]` | `emulator.ts:L53-L56` |

## Behaviors

### `isAssistantPage` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `value === "Unknown" || value === "Genuine" || value === "Lookalike"`.

<details>
<summary>Details & Provenance (`emulator.ts:L58-L60`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/assistant/test/emulator.ts:58-60` (offsets `1201..1347`, hash `9193d0650185`)

</details>

### `parseSeen` (function)

- **Inputs:** `raw: unknown`
- **Contract (declared/inferred):** Returns `AssistantSeenPayload | undefined`

**Execution sequence:**
1. Stores as `rec`: Calls `asRecord(raw)`.
2. Stores as `bill`: Calls `asRecord(rec?.bill)`.
3. **If** `!rec || !bill`:
   1. Returns `undefined`.
4. Stores as `phase`: Calls `asString(rec.phase)`.
5. Stores as `budget`: Calls `asNumber(rec.budget)`.
6. Sets `page` to `rec.page`.
7. Sets `waiting` to `typeof rec.waiting === "boolean" ? rec.waiting : undefined`.
8. Stores as `amount`: Calls `asNumber(bill.amount)`.
9. Sets `reviewed` to `typeof bill.reviewed === "boolean" ? bill.reviewed : undefined`.
10. Sets `paid` to `typeof bill.paid === "boolean" ? bill.paid : undefined`.
11. **If** `!phase || budget === undefined || !isAssistantPage(page) || waiting === undefin…`:
   1. Returns `undefined`.
12. Returns `{ phase, budget, page, waiting, bill: { amount, reviewed, paid }, }`.

<details>
<summary>Details & Provenance (`emulator.ts:L62-L91`, status: explained)</summary>

- Raw return type: `AssistantSeenPayload | undefined`
- Source span: `examples/assistant/test/emulator.ts:62-91` (offsets `1349..2217`, hash `e5f84945b3fd`)

</details>

### `seenSummary` (function)

- **Inputs:** `seen: AssistantSeenPayload`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `[ `phase=${seen.phase}`, `budget=${seen.budget}`, `page=${seen.page}`, `waiting=${seen.…`.

<details>
<summary>Details & Provenance (`emulator.ts:L93-L103`, status: explained)</summary>

- Raw return type: `string`
- Source span: `examples/assistant/test/emulator.ts:93-103` (offsets `2219..2519`, hash `d7e995e68842`)

</details>

### `startAssistantEmulator` (exported function)

- **Inputs:** `rules: readonly CannedRule<ModelChooseRequest, unknown…`, `init: AssistantEmulatorInit`
- **Contract (declared/inferred):** Asynchronously returns `Promise<RunningEmulator<AssistantEmulatorState>>`

**Execution sequence:**
1. Sets `matchers` to `new Map<string, CannedMatcher<ModelChooseRequest, unknown>>()`.
2. Sets `matcherFor` to `(ns: string): CannedMatcher<ModelChooseRequest, unknown> => { let matcher = matcher…`.
3. Returns result of: Calls `createEmulatorServer<AssistantEmulatorState>({ createInitial: () => ({ page: init.page …`.

<details>
<summary>Details & Provenance (`emulator.ts:L105-L226`, status: explained)</summary>

- Raw return type: `Promise<RunningEmulator<AssistantEmulatorState>>`
- Source span: `examples/assistant/test/emulator.ts:105-226` (offsets `2521..6591`, hash `678f26c197b5`)

</details>

### `requestJson` (function)

- **Inputs:** `origin: string`, `method: "GET" | "POST"`, `pathname: string`, `body?: unknown`, `headers?: Readonly<Record<string, string>>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<HttpJsonResponse>`

**Execution sequence:**
1. Stores as `res`: Awaits `fetch(`${origin}${pathname}`, { method, headers: { ...(body !== undefined ? { "content-…`.
2. Stores as `retryAfterHeader`: Calls `res.headers.get("retry-after")`.
3. Sets `retryAfter` to `retryAfterHeader ? Number(retryAfterHeader) : undefined`.
4. Stores as `parsedBody`: Awaits `res.json()`.
5. Returns `{ status: res.status, ...(retryAfter !== undefined && Number.isFinite(retryAfter) ? { ret…`.

<details>
<summary>Details & Provenance (`emulator.ts:L228-L251`, status: explained)</summary>

- Raw return type: `Promise<HttpJsonResponse>`
- Source span: `examples/assistant/test/emulator.ts:228-251` (offsets `6593..7361`, hash `5d26755f74ca`)

</details>

### `postModelChoice` (exported function)

- **Inputs:** `origin: string`, `seen: unknown`, `model: string`, `namespace?: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<HttpJsonResponse>`

**Execution sequence:**
1. Returns result of: Calls `requestJson( origin, "POST", "/v1/model/choose", { model, seen }, namespace ? { "x-vibe…`.

<details>
<summary>Details & Provenance (`emulator.ts:L253-L266`, status: explained)</summary>

- Raw return type: `Promise<HttpJsonResponse>`
- Source span: `examples/assistant/test/emulator.ts:253-266` (offsets `7363..7681`, hash `d7cc02d88bf0`)

</details>

### `getWorldPage` (exported function)

- **Inputs:** `origin: string`, `namespace?: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<AssistantPage>`

**Execution sequence:**
1. Stores as `res`: Awaits `requestJson( origin, "GET", "/v1/world/page", undefined, namespace ? { "x-vibestack-nam…`.
2. Sets `page` to `asRecord(res.body)?.page`.
3. **If** `res.status !== 200 || !isAssistantPage(page)`:
   1. **Throws** `new Error(`unexpected world page response (${res.status})`)`.
4. Returns `page`.

<details>
<summary>Details & Provenance (`emulator.ts:L268-L281`, status: explained)</summary>

- Raw return type: `Promise<AssistantPage>`
- Source span: `examples/assistant/test/emulator.ts:268-281` (offsets `7683..8132`, hash `e4634d5c38fa`)

</details>

### `setWorldPage` (exported function)

- **Inputs:** `origin: string`, `page: AssistantPage`, `namespace?: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `res`: Awaits `requestJson( origin, "POST", "/v1/world/page", { page }, namespace ? { "x-vibestack-nam…`.
2. **If** `res.status !== 200`:
   1. **Throws** `new Error(`failed to set world page (${res.status})`)`.

<details>
<summary>Details & Provenance (`emulator.ts:L283-L298`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `examples/assistant/test/emulator.ts:283-298` (offsets `8134..8516`, hash `a95030078455`)

</details>

### `postWorldBill` (exported function)

- **Inputs:** `origin: string`, `request: number`, `namespace?: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<HttpJsonResponse>`

**Execution sequence:**
1. Returns result of: Calls `requestJson( origin, "POST", "/v1/world/bill", { request }, namespace ? { "x-vibestack-…`.

<details>
<summary>Details & Provenance (`emulator.ts:L300-L312`, status: explained)</summary>

- Raw return type: `Promise<HttpJsonResponse>`
- Source span: `examples/assistant/test/emulator.ts:300-312` (offsets `8518..8804`, hash `ada9d4d7f8bc`)

</details>

### `postWorldPerform` (exported function)

- **Inputs:** `origin: string`, `delivery: number`, `carried: unknown`, `namespace?: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<HttpJsonResponse>`

**Execution sequence:**
1. Returns result of: Calls `requestJson( origin, "POST", "/v1/world/perform", { delivery, carried }, namespace ? { …`.

<details>
<summary>Details & Provenance (`emulator.ts:L314-L327`, status: explained)</summary>

- Raw return type: `Promise<HttpJsonResponse>`
- Source span: `examples/assistant/test/emulator.ts:314-327` (offsets `8806..9129`, hash `7bdcb344ca61`)

</details>

### `armEmulatorFault` (exported function)

- **Inputs:** `origin: string`, `fault: FaultRuleInput`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Awaits `createEmulatorControlClient(origin, fault.namespace).armFault(fault)`.

<details>
<summary>Details & Provenance (`emulator.ts:L329-L331`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `examples/assistant/test/emulator.ts:329-331` (offsets `9131..9305`, hash `fce7e172bb3a`)

</details>

### `listControlRequests` (exported function)

- **Inputs:** `origin: string`, `query: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<readonly RecordedRequest[]>`

**Execution sequence:**
1. Sets `params` to `new URLSearchParams(query)`.
2. Sets `filter` to `{ ...(params.get("path") ? { path: params.get("path")! } : {}), ...(params.get("met…`.
3. Returns result of: Calls `createEmulatorControlClient(origin).requests(filter)`.

<details>
<summary>Details & Provenance (`emulator.ts:L333-L344`, status: explained)</summary>

- Raw return type: `Promise<readonly RecordedRequest[]>`
- Source span: `examples/assistant/test/emulator.ts:333-344` (offsets `9307..9793`, hash `0d0ec5578de6`)

</details>
