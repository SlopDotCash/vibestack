# emulator.ts

*Source: [examples/assistant/test/emulator.ts](../../../../examples/assistant/test/emulator.ts) · TypeScript · rev `a7aca756590f`*

## Types & Contracts

- **`AssistantPage`** *(type)* — "Unknown" | "Genuine" | "Lookalike" · [emulator.ts:19](../../../../examples/assistant/test/emulator.ts#L19)
- **`AssistantSeenPayload`** *(interface)* — readonly `phase: string`, readonly `budget: number`, readonly `page: AssistantPage`, readonly `waiting: boolean`, readonly `bill: { readonly amount: number; readonly reviewed: boolean; readonly paid: b…` · [emulator.ts:21–31](../../../../examples/assistant/test/emulator.ts#L21-L31)
- **`ModelChooseRequest`** *(interface)* — readonly `model: string`, readonly `text: string`, readonly `seen: AssistantSeenPayload` · [emulator.ts:33–37](../../../../examples/assistant/test/emulator.ts#L33-L37)
- **`AssistantEmulatorState`** *(interface)* — `page: AssistantPage`, `bills: number[]`, `done: unknown[]`, `receipts: number[]`, `modelCalls: number` · [emulator.ts:39–45](../../../../examples/assistant/test/emulator.ts#L39-L45)
- **`HttpJsonResponse`** *(interface)* — readonly `status: number`, readonly `retryAfter?: number`, readonly `body: unknown` · [emulator.ts:47–51](../../../../examples/assistant/test/emulator.ts#L47-L51)
- **`AssistantEmulatorInit`** *(interface)* — readonly `page?: AssistantPage`, readonly `bills?: readonly number[]` · [emulator.ts:53–56](../../../../examples/assistant/test/emulator.ts#L53-L56)

## Behavior

### `isAssistantPage(value)`

*Takes `value`; returns `boolean`.*

Returns `value === "Unknown" || value === "Genuine" || value === "Lookalike"`.

*Source: [emulator.ts:58–60](../../../../examples/assistant/test/emulator.ts#L58-L60)*

### `parseSeen(raw)`

*Takes `raw`; returns `AssistantSeenPayload | undefined`.*

- Calls `asRecord(raw)` (as `rec`).
- Calls `asRecord(rec?.bill)` (as `bill`).
- Returns `undefined` if `rec` is missing or false or `bill` is missing or false.
- Calls `asString(rec.phase)` (as `phase`).
- Calls `asNumber(rec.budget)` (as `budget`).
- Sets `page` to `rec.page`.
- Sets `waiting` to `rec.waiting` when `rec.waiting` is a boolean, otherwise `undefined`.
- Calls `asNumber(bill.amount)` (as `amount`).
- Sets `reviewed` to `bill.reviewed` when `bill.reviewed` is a boolean, otherwise `undefined`.
- Sets `paid` to `bill.paid` when `bill.paid` is a boolean, otherwise `undefined`.
- Returns `undefined` if `phase` is missing or false or `budget` is missing or `!isAssistantPage(page)` or `waiting` is missing or `amount` is missing or `reviewed` is missing or `paid…`.
- Returns `{ phase, budget, page, waiting, bill: { amount, reviewed, paid }, }`.

*Source: [emulator.ts:62–91](../../../../examples/assistant/test/emulator.ts#L62-L91)*

### `seenSummary(seen)`

*Takes `seen` (`AssistantSeenPayload`); returns `string`.*

Returns the result of `[ `phase=${seen.phase}`, `budget=${seen.budget}`, `page=${seen.page}`, `waiting=${seen.…`.

*Source: [emulator.ts:93–103](../../../../examples/assistant/test/emulator.ts#L93-L103)*

### `startAssistantEmulator(rules, init?)`

*Takes `rules` (`readonly CannedRule<ModelChooseRequest, unknown>[]`) and optional `init` (`AssistantEmulatorInit`); asynchronously returns `Promise<RunningEmulator<AssistantEmulatorState>>`.*

Sets `matchers` to `new Map<string, CannedMatcher<ModelChooseRequest, unknown>>()`, sets `matcherFor` to `(ns: string): CannedMatcher<ModelChooseRequest, unknown> => { let matcher = matcher…`, and returns the result of `createEmulatorServer<AssistantEmulatorState>({ createInitial: () => ({ page: init.page …`.

*Source: [emulator.ts:105–226](../../../../examples/assistant/test/emulator.ts#L105-L226)*

### `requestJson(origin, method, pathname, body?, headers?)`

*Takes `origin` (`string`), `method` (`"GET" | "POST"`), `pathname` (`string`), optional `body`, and optional `headers` (`Readonly<Record<string, string>>`); asynchronously returns `Promise<HttpJsonResponse>`.*

- Awaits `fetch(`${origin}${pathname}`, { method, headers: { ...(body !== undefined ? { "content-…` (as `res`).
- Calls `res.headers.get("retry-after")` (as `retryAfterHeader`).
- Sets `retryAfter` to `Number(retryAfterHeader)` when `retryAfterHeader`, otherwise `undefined`.
- Awaits `res.json()` (as `parsedBody`).
- Returns `{ status: res.status, ...(retryAfter !== undefined && Number.isFinite(retryAfter) ? { ret…`.

*Source: [emulator.ts:228–251](../../../../examples/assistant/test/emulator.ts#L228-L251)*

### `postModelChoice(origin, seen, model?, namespace?)`

*Takes `origin` (`string`), `seen`, optional `model` (`string`), and optional `namespace` (`string`); asynchronously returns `Promise<HttpJsonResponse>`.*

Returns the result of `requestJson( origin, "POST", "/v1/model/choose", { model, seen }, namespace ? { "x-vibe…`.

*Source: [emulator.ts:253–266](../../../../examples/assistant/test/emulator.ts#L253-L266)*

### `getWorldPage(origin, namespace?)`

*Takes `origin` (`string`) and optional `namespace` (`string`); asynchronously returns `Promise<AssistantPage>`.*

Awaits `requestJson( origin, "GET", "/v1/world/page", undefined, namespace ? { "x-vibestack-nam…` (as `res`), sets `page` to `asRecord(res.body)?.page`, throws `Error` if `res.status` is not `200` or `!isAssistantPage(page)`, and returns `page`.

*Source: [emulator.ts:268–281](../../../../examples/assistant/test/emulator.ts#L268-L281)*

### `setWorldPage(origin, page, namespace?)`

*Takes `origin` (`string`), `page` (`AssistantPage`), and optional `namespace` (`string`).*

Awaits `requestJson( origin, "POST", "/v1/world/page", { page }, namespace ? { "x-vibestack-nam…` (as `res`), then throws `Error` (``failed to set world page (${res.status})``) if `res.status` is not `200`.

*Source: [emulator.ts:283–298](../../../../examples/assistant/test/emulator.ts#L283-L298)*

### `postWorldBill(origin, request, namespace?)`

*Takes `origin` (`string`), `request` (`number`), and optional `namespace` (`string`); asynchronously returns `Promise<HttpJsonResponse>`.*

Returns the result of `requestJson( origin, "POST", "/v1/world/bill", { request }, namespace ? { "x-vibestack-…`.

*Source: [emulator.ts:300–312](../../../../examples/assistant/test/emulator.ts#L300-L312)*

### `postWorldPerform(origin, delivery, carried, namespace?)`

*Takes `origin` (`string`), `delivery` (`number`), `carried`, and optional `namespace` (`string`); asynchronously returns `Promise<HttpJsonResponse>`.*

Returns the result of `requestJson( origin, "POST", "/v1/world/perform", { delivery, carried }, namespace ? { …`.

*Source: [emulator.ts:314–327](../../../../examples/assistant/test/emulator.ts#L314-L327)*

### `armEmulatorFault(origin, fault)`

*Takes `origin` (`string`) and `fault` (`FaultRuleInput`).*

Awaits `createEmulatorControlClient(origin, fault.namespace).armFault(fault)`.

*Source: [emulator.ts:329–331](../../../../examples/assistant/test/emulator.ts#L329-L331)*

### `listControlRequests(origin, query?)`

*Takes `origin` (`string`) and optional `query` (`string`); asynchronously returns `Promise<readonly RecordedRequest[]>`.*

Sets `params` to `new URLSearchParams(query)`, sets `filter` to `{ ...(params.get("path") ? { path: params.get("path")! } : {}), ...(params.get("met…`, and returns the result of `createEmulatorControlClient(origin).requests(filter)`.

*Source: [emulator.ts:333–344](../../../../examples/assistant/test/emulator.ts#L333-L344)*
