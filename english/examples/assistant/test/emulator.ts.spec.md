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

Returns value === "Unknown" || value === "Genuine" || value === "Lookalike.

*Source: [emulator.ts:58–60](../../../../examples/assistant/test/emulator.ts#L58-L60)*

### `parseSeen(raw)`

*Takes `raw`; returns `AssistantSeenPayload | undefined`.*

- Calls `asRecord(raw)`.
- Calls `asRecord(rec?.bill)`.
- Returns nothing (`undefined`) if the rec is missing or the bill is missing.
- Calls `asString(rec.phase)`.
- Calls `asNumber(rec.budget)`.
- Sets the page to the rec's page.
- Sets the waiting to the rec's waiting when the rec's waiting is a boolean, otherwise nothing (`undefined`).
- Calls `asNumber(bill.amount)`.
- Sets the reviewed to the bill's reviewed when the bill's reviewed is a boolean, otherwise nothing (`undefined`).
- Sets the paid to the bill's paid when the bill's paid is a boolean, otherwise nothing (`undefined`).
- Returns nothing (`undefined`) when the phase is missing or the budget is missing or `!isAssistantPage(page)` or the waiting is missing or the amount is missing or the reviewed is missing or `paid…`, otherwise returns `{ phase, budget, page, waiting, bill: { amount, reviewed, paid }, }`.

*Source: [emulator.ts:62–91](../../../../examples/assistant/test/emulator.ts#L62-L91)*

### `seenSummary(seen)`

*Takes `seen` (`AssistantSeenPayload`); returns `string`.*

Delegates to `[ `phase=${seen.phase}`, `budget=${seen.budget}`, `page=${seen.page}`, `waiting=${seen.…`.

*Source: [emulator.ts:93–103](../../../../examples/assistant/test/emulator.ts#L93-L103)*

### `startAssistantEmulator(rules, init?)`

*Takes `rules` (`readonly CannedRule<ModelChooseRequest, unknown>[]`) and optional `init` (`AssistantEmulatorInit`); asynchronously returns `Promise<RunningEmulator<AssistantEmulatorState>>`.*

Sets the matchers to whether `new Map<string, CannedMatcher<ModelChooseRequest, unknown>>()`, sets the matcher for to `(ns: string): CannedMatcher<ModelChooseRequest, unknown> => { let matcher = matcher…`, and delegates to `createEmulatorServer<AssistantEmulatorState>({ createInitial: () => ({ page: init.page …`.

*Source: [emulator.ts:105–226](../../../../examples/assistant/test/emulator.ts#L105-L226)*

### `requestJson(origin, method, pathname, body?, headers?)`

*Takes `origin` (`string`), `method` (`"GET" | "POST"`), `pathname` (`string`), optional `body`, and optional `headers` (`Readonly<Record<string, string>>`); asynchronously returns `Promise<HttpJsonResponse>`.*

- Awaits `fetch(`${origin}${pathname}`, { method, headers: { ...(body !== undefined ? { "content-…`.
- Calls `res.headers.get("retry-after")`.
- Sets the retry after to `Number(retryAfterHeader)` when the retry after header exists, otherwise nothing (`undefined`).
- Awaits `res.json()`.
- Returns whether `{ status: res.status, ...(retryAfter` is not `undefined && Number.isFinite(retryAfter) ? { ret…`.

*Source: [emulator.ts:228–251](../../../../examples/assistant/test/emulator.ts#L228-L251)*

### `postModelChoice(origin, seen, model?, namespace?)`

*Takes `origin` (`string`), `seen`, optional `model` (`string`), and optional `namespace` (`string`); asynchronously returns `Promise<HttpJsonResponse>`.*

Delegates to `requestJson( origin, "POST", "/v1/model/choose", { model, seen }, namespace ? { "x-vibe…`.

*Source: [emulator.ts:253–266](../../../../examples/assistant/test/emulator.ts#L253-L266)*

### `getWorldPage(origin, namespace?)`

*Takes `origin` (`string`) and optional `namespace` (`string`); asynchronously returns `Promise<AssistantPage>`.*

Awaits `requestJson( origin, "GET", "/v1/world/page", undefined, namespace ? { "x-vibestack-nam…`, sets the page to `asRecord(res.body)?.page`, throws an error (`unexpected world page response (${res.status})`) if the response's status is not 200 or `!isAssistantPage(page)`, and returns the page.

*Source: [emulator.ts:268–281](../../../../examples/assistant/test/emulator.ts#L268-L281)*

### `setWorldPage(origin, page, namespace?)`

*Takes `origin` (`string`), `page` (`AssistantPage`), and optional `namespace` (`string`).*

Awaits `requestJson( origin, "POST", "/v1/world/page", { page }, namespace ? { "x-vibestack-nam…`, then throws an error (`failed to set world page (${res.status})`) if the response's status is not 200.

*Source: [emulator.ts:283–298](../../../../examples/assistant/test/emulator.ts#L283-L298)*

### `postWorldBill(origin, request, namespace?)`

*Takes `origin` (`string`), `request` (`number`), and optional `namespace` (`string`); asynchronously returns `Promise<HttpJsonResponse>`.*

Delegates to `requestJson( origin, "POST", "/v1/world/bill", { request }, namespace ? { "x-vibestack-…`.

*Source: [emulator.ts:300–312](../../../../examples/assistant/test/emulator.ts#L300-L312)*

### `postWorldPerform(origin, delivery, carried, namespace?)`

*Takes `origin` (`string`), `delivery` (`number`), `carried`, and optional `namespace` (`string`); asynchronously returns `Promise<HttpJsonResponse>`.*

Delegates to `requestJson( origin, "POST", "/v1/world/perform", { delivery, carried }, namespace ? { …`.

*Source: [emulator.ts:314–327](../../../../examples/assistant/test/emulator.ts#L314-L327)*

### `armEmulatorFault(origin, fault)`

*Takes `origin` (`string`) and `fault` (`FaultRuleInput`).*

Awaits `createEmulatorControlClient(origin, fault.namespace).armFault(fault)`.

*Source: [emulator.ts:329–331](../../../../examples/assistant/test/emulator.ts#L329-L331)*

### `listControlRequests(origin, query?)`

*Takes `origin` (`string`) and optional `query` (`string`); asynchronously returns `Promise<readonly RecordedRequest[]>`.*

Sets the parameters to `new URLSearchParams(query)`, sets the filter to `{ ...(params.get("path") ? { path: params.get("path")! } : {}), ...(params.get("met…`, and delegates to `createEmulatorControlClient(origin).requests(filter)`.

*Source: [emulator.ts:333–344](../../../../examples/assistant/test/emulator.ts#L333-L344)*
