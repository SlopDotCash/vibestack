# emulator.ts

*Source: [examples/dashboard/test/emulator.ts](../../../../examples/dashboard/test/emulator.ts) · TypeScript · rev `e89806d547ba`*

## Types & Contracts

- **`PostedChatMessage`** *(interface)* — readonly `id: string`, readonly `handle: string`, readonly `text: string`, readonly `namespace: string` · [emulator.ts:12–17](../../../../examples/dashboard/test/emulator.ts#L12-L17)
- **`ChatEmulatorState`** *(interface)* — `messages: PostedChatMessage[]`, `nextId: number` · [emulator.ts:19–22](../../../../examples/dashboard/test/emulator.ts#L19-L22)
- **`ChatHttpResponse`** *(interface)* — readonly `status: number`, readonly `retryAfter?: number`, readonly `body: unknown` · [emulator.ts:24–28](../../../../examples/dashboard/test/emulator.ts#L24-L28)

## Behavior

### `startChatEmulator()`

*Asynchronously returns `Promise<RunningEmulator<ChatEmulatorState>>`.*

Returns the result of `createEmulatorServer<ChatEmulatorState>({ createInitial: () => ({ messages: [], nextId:…`.

*Source: [emulator.ts:30–67](../../../../examples/dashboard/test/emulator.ts#L30-L67)*

### `postChatWebhook(origin, handle, text, namespace?)`

*Takes `origin` (`string`), `handle` (`string`), `text` (`string`), and optional `namespace` (`string`); asynchronously returns `Promise<ChatHttpResponse>`.*

Awaits `fetch(`${origin}/v1/chat/messages`, { method: "POST", headers: { "content-type": "appli…` (as `res`), calls `res.headers.get("retry-after")` (as `retryAfterHeader`), sets `retryAfter` to `Number(retryAfterHeader)` when `retryAfterHeader`, otherwise `undefined`, and returns `{ status: res.status, ...(retryAfter !== undefined && Number.isFinite(retryAfter) ? { ret…`.

*Source: [emulator.ts:69–90](../../../../examples/dashboard/test/emulator.ts#L69-L90)*

### `armChatFault(origin, fault)`

*Takes `origin` (`string`) and `fault` (`FaultRuleInput`).*

Awaits `createEmulatorControlClient(origin, fault.namespace).armFault(fault)`.

*Source: [emulator.ts:92–94](../../../../examples/dashboard/test/emulator.ts#L92-L94)*

### `listChatControlRequests(origin, query?)`

*Takes `origin` (`string`) and optional `query` (`string`); asynchronously returns `Promise<readonly RecordedRequest[]>`.*

- Sets `search` to `new URLSearchParams(query)`.
- Sets `namespace` to `search.get("namespace") ?? undefined`.
- Sets `pathFilter` to `search.get("path") ?? undefined`.
- Sets `methodFilter` to `search.get("method") ?? undefined`.
- Returns the result of `createEmulatorControlClient(origin).requests({ ...(pathFilter ? { path: pathFilter } : …`.

*Source: [emulator.ts:96–109](../../../../examples/dashboard/test/emulator.ts#L96-L109)*

### `listPostedChatMessages(origin, namespace?)`

*Takes `origin` (`string`) and optional `namespace` (`string`); asynchronously returns `Promise<readonly PostedChatMessage[]>`.*

- Awaits `fetch(`${origin}/v1/chat/messages`, { headers: namespace ? { "x-vibestack-namespace": n…` (as `res`).
- Awaits `res.json()` (as `payload`).
- Sets `messages` to `asRecord(payload)?.messages`.
- Throws `Error` if `res.status` is not `200` or `!Array.isArray(messages)`.
- Returns `messages`.

*Source: [emulator.ts:111–124](../../../../examples/dashboard/test/emulator.ts#L111-L124)*
