# Module Specification: `alchemy.run.ts`

- **Source:** `examples/assistant/alchemy.run.ts` (TypeScript, rev `179666935cf8`)
- **Coverage:** 9 explained · 0 partial · 0 opaque (9 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `SenderTokens` | Effect.Success<typeof makeSenderTokens> | `alchemy.run.ts:L27` |
| export type | `AssistantWorkerEnv` | Workers.InferEnv<ReturnType<typeof assistantWorker>> | `alchemy.run.ts:L51` |

## Behaviors

### `makeSenderTokens` (value)

- **Contract (declared/inferred):** Returns `{ Person: unknown; Agent: unknown; World: unknown; }`; may fail with `any`; requires `any`

**Execution sequence:**
1. Stores as `makeSenderTokens`: **Runs concurrently**: `{ Person: Alchemy.makeRandom("PersonToken"), Agent: Alchemy…`

<details>
<summary>Details & Provenance (`alchemy.run.ts:L21-L25`, status: explained)</summary>

- Raw Effect type: `Effect.Effect<{ Person: unknown; Agent: unknown; World: unknown; }, any, any>`
- Source span: `examples/assistant/alchemy.run.ts:21-25` (offsets `796..1001`, hash `dbe7e58fbb47`)

</details>

### `assistantWorker` (function)

- **Inputs:** `tokens: SenderTokens`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `Workers.Worker("AssistantWorker", { main: "./deploy/worker.ts", workersDev: true, env: …`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L29-L49`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/assistant/alchemy.run.ts:29-49` (offsets `1065..1720`, hash `d71d4e93c1ad`)

</details>

### `requestTextAndJson` (effect_function)

- **Inputs:** `url: string`, `method: "GET" | "POST" | "DELETE"`, `options: { readonly body?: unknown; readonly token?: Red…`
- **Contract (declared/inferred):** Returns `{ status: number; text: string; data: unknown; }`; may fail with `HttpClientError`; requires `HttpClient.HttpClient`

**Execution sequence:**
1. Sets `headers` to `options.token ? { authorization: `Bearer ${Redacted.value(options.token)}` } : {}`.
2. Sets `response` to `method === "GET" ? yield* HttpClient.get(url, { headers }) : method === "DELETE" ? …`.
3. Stores as `text`: Runs `response.text`.
4. Returns `{ status: response.status, text, data: JSON.parse(text) as unknown }`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L53-L71`, status: explained)</summary>

- Raw Effect type: `Effect.Effect<{ status: number; text: string; data: unknown; }, HttpClientError, HttpClient.HttpClient>`
- Source span: `examples/assistant/alchemy.run.ts:53-71` (offsets `1810..2553`, hash `90231af6a3e6`)

</details>

### `VerifyAssistantDeploy` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `VerifyAssistantDeploy`: Calls `Alchemy.Action( "VerifyAssistantDeploy", (input: { url: string; workerName: string; per…`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L73-L179`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/assistant/alchemy.run.ts:73-179` (offsets `2555..6952`, hash `54de1d88480b`)

</details>
