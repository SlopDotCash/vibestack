# Module Specification: `emulator.ts`

- **Source:** `examples/dashboard/test/emulator.ts` (TypeScript, rev `e89806d547ba`)
- **Coverage:** 8 explained · 0 partial · 0 opaque (8 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `PostedChatMessage` | readonly `id: string`, readonly `handle: string`, readonly `text: string`, readonly `namespace: string` | `emulator.ts:L12-L17` |
| export interface | `ChatEmulatorState` | `messages: PostedChatMessage[]`, `nextId: number` | `emulator.ts:L19-L22` |
| export interface | `ChatHttpResponse` | readonly `status: number`, readonly `retryAfter?: number`, readonly `body: unknown` | `emulator.ts:L24-L28` |

## Behaviors

### `startChatEmulator` (exported function)

- **Contract (declared/inferred):** Asynchronously returns `Promise<RunningEmulator<ChatEmulatorState>>`

**Execution sequence:**
1. Returns result of: Calls `createEmulatorServer<ChatEmulatorState>({ createInitial: () => ({ messages: [], nextId:…`.

<details>
<summary>Details & Provenance (`emulator.ts:L30-L67`, status: explained)</summary>

- Raw return type: `Promise<RunningEmulator<ChatEmulatorState>>`
- Source span: `examples/dashboard/test/emulator.ts:30-67` (offsets `560..1725`, hash `fa1337c1cb96`)

</details>

### `postChatWebhook` (exported function)

- **Inputs:** `origin: string`, `handle: string`, `text: string`, `namespace?: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<ChatHttpResponse>`

**Execution sequence:**
1. Stores as `res`: Awaits `fetch(`${origin}/v1/chat/messages`, { method: "POST", headers: { "content-type": "appli…`.
2. Stores as `retryAfterHeader`: Calls `res.headers.get("retry-after")`.
3. Sets `retryAfter` to `retryAfterHeader ? Number(retryAfterHeader) : undefined`.
4. Returns `{ status: res.status, ...(retryAfter !== undefined && Number.isFinite(retryAfter) ? { ret…`.

<details>
<summary>Details & Provenance (`emulator.ts:L69-L90`, status: explained)</summary>

- Raw return type: `Promise<ChatHttpResponse>`
- Source span: `examples/dashboard/test/emulator.ts:69-90` (offsets `1727..2425`, hash `859f454a13d0`)

</details>

### `armChatFault` (exported function)

- **Inputs:** `origin: string`, `fault: FaultRuleInput`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Awaits `createEmulatorControlClient(origin, fault.namespace).armFault(fault)`.

<details>
<summary>Details & Provenance (`emulator.ts:L92-L94`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `examples/dashboard/test/emulator.ts:92-94` (offsets `2427..2597`, hash `e8e659ca32e6`)

</details>

### `listChatControlRequests` (exported function)

- **Inputs:** `origin: string`, `query: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<readonly RecordedRequest[]>`

**Execution sequence:**
1. Sets `search` to `new URLSearchParams(query)`.
2. Sets `namespace` to `search.get("namespace") ?? undefined`.
3. Sets `pathFilter` to `search.get("path") ?? undefined`.
4. Sets `methodFilter` to `search.get("method") ?? undefined`.
5. Returns result of: Calls `createEmulatorControlClient(origin).requests({ ...(pathFilter ? { path: pathFilter } : …`.

<details>
<summary>Details & Provenance (`emulator.ts:L96-L109`, status: explained)</summary>

- Raw return type: `Promise<readonly RecordedRequest[]>`
- Source span: `examples/dashboard/test/emulator.ts:96-109` (offsets `2599..3142`, hash `6bcabfa79ce9`)

</details>

### `listPostedChatMessages` (exported function)

- **Inputs:** `origin: string`, `namespace?: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<readonly PostedChatMessage[]>`

**Execution sequence:**
1. Stores as `res`: Awaits `fetch(`${origin}/v1/chat/messages`, { headers: namespace ? { "x-vibestack-namespace": n…`.
2. Stores as `payload`: Awaits `res.json()`.
3. Sets `messages` to `asRecord(payload)?.messages`.
4. **If** `res.status !== 200 || !Array.isArray(messages)`:
   1. **Throws** `new Error(`failed to read posted chat messages (${res.status})`)`.
5. Returns `messages`.

<details>
<summary>Details & Provenance (`emulator.ts:L111-L124`, status: explained)</summary>

- Raw return type: `Promise<readonly PostedChatMessage[]>`
- Source span: `examples/dashboard/test/emulator.ts:111-124` (offsets `3144..3686`, hash `1d5fc0035747`)

</details>
