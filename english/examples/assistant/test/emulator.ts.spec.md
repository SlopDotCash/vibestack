# emulator.ts

*Source: [examples/assistant/test/emulator.ts](../../../../examples/assistant/test/emulator.ts) · TypeScript · rev `a7aca756590f`*

## Overview

```mermaid
flowchart LR
    startAssistantEmulator["startAssistantEmulator"]
    ModelChooseRequest["ModelChooseRequest"]
    AssistantEmulatorState["AssistantEmulatorState"]
    postModelChoice["postModelChoice"]
    requestJson["requestJson"]
    getWorldPage["getWorldPage"]
    setWorldPage["setWorldPage"]
    postWorldBill["postWorldBill"]
    postWorldPerform["postWorldPerform"]
    startAssistantEmulator --> ModelChooseRequest
    startAssistantEmulator --> AssistantEmulatorState
    postModelChoice --> requestJson
    getWorldPage --> requestJson
    setWorldPage --> requestJson
    postWorldBill --> requestJson
    postWorldPerform --> requestJson
```

## Data Shapes & Contracts

### `AssistantSeenPayload` *(Data Shape)* · [emulator.ts:21–31](../../../../examples/assistant/test/emulator.ts#L21-L31)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **phase** | text | required, read-only |
| **budget** | number | required, read-only |
| **page** | `AssistantPage` | required, read-only |
| **waiting** | yes/no flag | required, read-only |
| **bill** | `{ readonly amount: number; readonly reviewed: boolean; readonly paid: b…` | required, read-only |

### `ModelChooseRequest` *(Data Shape)* · [emulator.ts:33–37](../../../../examples/assistant/test/emulator.ts#L33-L37)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **model** | text | required, read-only |
| **text** | text | required, read-only |
| **seen** | `AssistantSeenPayload` | required, read-only |

### `AssistantEmulatorState` *(Data Shape)* · [emulator.ts:39–45](../../../../examples/assistant/test/emulator.ts#L39-L45)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **page** | `AssistantPage` | required |
| **bills** | list of number | required |
| **done** | list of any value | required |
| **receipts** | list of number | required |
| **modelCalls** | number | required |

### `HttpJsonResponse` *(Data Shape)* · [emulator.ts:47–51](../../../../examples/assistant/test/emulator.ts#L47-L51)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **status** | number | required, read-only |
| **retryAfter** | number | optional, read-only |
| **body** | any value | required, read-only |

### `AssistantEmulatorInit` *(Data Shape)* · [emulator.ts:53–56](../../../../examples/assistant/test/emulator.ts#L53-L56)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **page** | `AssistantPage` | optional, read-only |
| **bills** | list of number | optional, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`AssistantPage`** | type | "Unknown", "Genuine", or "Lookalike" | [emulator.ts:19](../../../../examples/assistant/test/emulator.ts#L19) |

## Behavior

### `isAssistantPage(value)`

*Takes `value`; returns yes/no flag.*

Returns value === "Unknown" || value === "Genuine" || value === "Lookalike.

*Source: [emulator.ts:58–60](../../../../examples/assistant/test/emulator.ts#L58-L60)*

### `parseSeen(raw)`

*Takes `raw`; returns optional `AssistantSeenPayload`.*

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
- Returns nothing (`undefined`) when the phase is missing or the budget is missing or the page is not an assistant page or the waiting is missing or the amount is missing or the reviewed is missing or `paid…`, otherwise returns an object containing `phase`, `page`, `bill`, `amount`, and `paid`.

*Source: [emulator.ts:62–91](../../../../examples/assistant/test/emulator.ts#L62-L91)*

### `seenSummary(seen)`

*Takes `seen` (`AssistantSeenPayload`); returns text.*

Joins `[
    `phase=${seen.phase}`,
    `budget=${seen.budget}`,
    `page=${seen.page}`,
    `waiting=${seen.waiting}`,
    `amount=${seen.bill.amount}`,
    `reviewed=${seen.bill.reviewed}`,
    `paid=${seen.bill.paid}`,
  ]` with " ".

*Source: [emulator.ts:93–103](../../../../examples/assistant/test/emulator.ts#L93-L103)*

### `startAssistantEmulator(rules, init?)`

*Takes `rules` (list of `CannedRule<ModelChooseRequest, unknown>`) and optional `init` (`AssistantEmulatorInit`); asynchronously returns `RunningEmulator<AssistantEmulatorState>`.*

- Sets the matchers to `new Map<string, CannedMatcher<ModelChooseRequest, unknown>>()`.
- Helper **`matcherFor(ns)`:**
  - Looks up the ns in the matchers.
  - When the matcher is missing:
    - Updates the matcher to `createCannedMatcher<ModelChooseRequest, unknown>({ name: "a…`.
    - Saves the ns in the matchers.
  - Returns the matcher.
- Delegates to `createEmulatorServer<AssistantEmulatorState>({ createInitial: () => ({ page: init.page …`.

*Source: [emulator.ts:105–226](../../../../examples/assistant/test/emulator.ts#L105-L226)*

### `requestJson(origin, method, pathname, body?, headers?)`

*Takes `origin` (text), `method` ("GET" or "POST"), `pathname` (text), optional `body`, and optional `headers` (`Readonly<Record<string, string>>`); asynchronously returns `HttpJsonResponse`.*

- Awaits `fetch(`${origin}${pathname}`, { method, headers: { ...(body !== undefined ? { "content-…`.
- Calls `res.headers.get("retry-after")`.
- Sets the retry after to `Number(retryAfterHeader)` when the retry after header exists, otherwise nothing (`undefined`).
- Awaits `res.json()`.
- Returns `{ status: res.status, ...(retryAfter !== undefined && Number.isFinite(retryAfter) ? { ret…`.

*Source: [emulator.ts:228–251](../../../../examples/assistant/test/emulator.ts#L228-L251)*

### `postModelChoice(origin, seen, model?, namespace?)`

*Takes `origin` (text), `seen`, optional `model` (text), and optional `namespace` (text); asynchronously returns `HttpJsonResponse`.*

Delegates to `requestJson( origin, "POST", "/v1/model/choose", { model, seen }, namespace ? { "x-vibe…`.

*Source: [emulator.ts:253–266](../../../../examples/assistant/test/emulator.ts#L253-L266)*

### `getWorldPage(origin, namespace?)`

*Takes `origin` (text) and optional `namespace` (text); asynchronously returns `AssistantPage`.*

Awaits `requestJson( origin, "GET", "/v1/world/page", undefined, namespace ? { "x-vibestack-nam…`, sets the page to `asRecord(res.body)?.page`, throws an error (`unexpected world page response (${res.status})`) if the response's status is not 200 or the page is not an assistant page, and returns the page.

*Source: [emulator.ts:268–281](../../../../examples/assistant/test/emulator.ts#L268-L281)*

### `setWorldPage(origin, page, namespace?)`

*Takes `origin` (text), `page` (`AssistantPage`), and optional `namespace` (text).*

Awaits `requestJson( origin, "POST", "/v1/world/page", { page }, namespace ? { "x-vibestack-nam…`, then throws an error (`failed to set world page (${res.status})`) if the response's status is not 200.

*Source: [emulator.ts:283–298](../../../../examples/assistant/test/emulator.ts#L283-L298)*

### `postWorldBill(origin, request, namespace?)`

*Takes `origin` (text), `request` (number), and optional `namespace` (text); asynchronously returns `HttpJsonResponse`.*

Delegates to `requestJson( origin, "POST", "/v1/world/bill", { request }, namespace ? { "x-vibestack-…`.

*Source: [emulator.ts:300–312](../../../../examples/assistant/test/emulator.ts#L300-L312)*

### `postWorldPerform(origin, delivery, carried, namespace?)`

*Takes `origin` (text), `delivery` (number), `carried`, and optional `namespace` (text); asynchronously returns `HttpJsonResponse`.*

Delegates to `requestJson( origin, "POST", "/v1/world/perform", { delivery, carried }, namespace ? { …`.

*Source: [emulator.ts:314–327](../../../../examples/assistant/test/emulator.ts#L314-L327)*

### `armEmulatorFault(origin, fault)`

*Takes `origin` (text) and `fault` (`FaultRuleInput`).*

Awaits `createEmulatorControlClient(origin, fault.namespace).armFault(fault)`.

*Source: [emulator.ts:329–331](../../../../examples/assistant/test/emulator.ts#L329-L331)*

### `listControlRequests(origin, query?)`

*Takes `origin` (text) and optional `query` (text); asynchronously returns list of `RecordedRequest`.*

Sets the parameters to `new URLSearchParams(query)`, sets the filter to `{ ...(params.get("path") ? { path: params.get("path")! } : {}), ...(params.get("met…`, and delegates to `createEmulatorControlClient(origin).requests(filter)`.

*Source: [emulator.ts:333–344](../../../../examples/assistant/test/emulator.ts#L333-L344)*
