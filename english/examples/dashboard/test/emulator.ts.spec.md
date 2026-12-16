# emulator.ts

*Source: [examples/dashboard/test/emulator.ts](../../../../examples/dashboard/test/emulator.ts) · TypeScript · rev `e89806d547ba`*

## Data Shapes & Contracts

### `PostedChatMessage` *(Data Shape)* · [emulator.ts:12–17](../../../../examples/dashboard/test/emulator.ts#L12-L17)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required, read-only |
| **handle** | text | required, read-only |
| **text** | text | required, read-only |
| **namespace** | text | required, read-only |

### `ChatEmulatorState` *(Data Shape)* · [emulator.ts:19–22](../../../../examples/dashboard/test/emulator.ts#L19-L22)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **messages** | list of `PostedChatMessage` | required |
| **nextId** | number | required |

### `ChatHttpResponse` *(Data Shape)* · [emulator.ts:24–28](../../../../examples/dashboard/test/emulator.ts#L24-L28)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **status** | number | required, read-only |
| **retryAfter** | number | optional, read-only |
| **body** | any value | required, read-only |

## Behavior

### `startChatEmulator()`

*Asynchronously returns `RunningEmulator<ChatEmulatorState>`.*

Delegates to `createEmulatorServer<ChatEmulatorState>({ createInitial: () => ({ messages: [], nextId:…`.

*Source: [emulator.ts:30–67](../../../../examples/dashboard/test/emulator.ts#L30-L67)*

### `postChatWebhook(origin, handle, text, namespace?)`

*Takes `origin` (text), `handle` (text), `text` (text), and optional `namespace` (text); asynchronously returns `ChatHttpResponse`.*

Awaits `fetch(`${origin}/v1/chat/messages`, { method: "POST", headers: { "content-type": "appli…`, calls `res.headers.get("retry-after")`, sets the retry after to `Number(retryAfterHeader)` when the retry after header exists, otherwise nothing (`undefined`), and returns `{ status: res.status, ...(retryAfter !== undefined && Number.isFinite(retryAfter) ? { ret…`.

*Source: [emulator.ts:69–90](../../../../examples/dashboard/test/emulator.ts#L69-L90)*

### `armChatFault(origin, fault)`

*Takes `origin` (text) and `fault` (`FaultRuleInput`).*

Awaits `createEmulatorControlClient(origin, fault.namespace).armFault(fault)`.

*Source: [emulator.ts:92–94](../../../../examples/dashboard/test/emulator.ts#L92-L94)*

### `listChatControlRequests(origin, query?)`

*Takes `origin` (text) and optional `query` (text); asynchronously returns list of `RecordedRequest`.*

- Sets the search to `new URLSearchParams(query)`.
- Sets the namespace to `search.get("namespace")` (falling back to nothing (`undefined`)).
- Sets the path filter to `search.get("path")` (falling back to nothing (`undefined`)).
- Sets the method filter to `search.get("method")` (falling back to nothing (`undefined`)).
- Delegates to `createEmulatorControlClient(origin).requests({ ...(pathFilter ? { path: pathFilter } : …`.

*Source: [emulator.ts:96–109](../../../../examples/dashboard/test/emulator.ts#L96-L109)*

### `listPostedChatMessages(origin, namespace?)`

*Takes `origin` (text) and optional `namespace` (text); asynchronously returns list of `PostedChatMessage`.*

- Awaits `fetch(`${origin}/v1/chat/messages`, { headers: namespace ? { "x-vibestack-namespace": n…`.
- Awaits `res.json()`.
- Sets the messages to `asRecord(payload)?.messages`.
- Throws an error (`failed to read posted chat messages (${res.status})`) if the response's status is not 200 or the messages is not an array.
- Returns the messages.

*Source: [emulator.ts:111–124](../../../../examples/dashboard/test/emulator.ts#L111-L124)*
