# Module Specification: `alchemy.run.ts`

- **Source:** `examples/dashboard/alchemy.run.ts` (TypeScript, rev `ecb18722acf9`)
- **Coverage:** 9 explained · 0 partial · 0 opaque (9 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `SenderTokens` | Effect.Success<typeof SenderTokens> | `alchemy.run.ts:L27` |
| export type | `DashboardWorkerEnv` | Workers.InferEnv<ReturnType<typeof DashboardWorker>> | `alchemy.run.ts:L52` |

## Behaviors

### `SenderTokens` (value)

- **Contract (declared/inferred):** Returns `{ ana: unknown; clock: unknown; notifier: unknown; sheet: unknown; }`; may fail with `any`; requires `any`

**Execution sequence:**
1. Stores as `SenderTokens`: **Runs concurrently**: `{ ana: Alchemy.makeRandom("AnaToken"), clock: Alchemy.makeR…`

<details>
<summary>Details & Provenance (`alchemy.run.ts:L20-L25`, status: explained)</summary>

- Raw Effect type: `Effect.Effect<{ ana: unknown; clock: unknown; notifier: unknown; sheet: unknown; }, any, any>`
- Source span: `examples/dashboard/alchemy.run.ts:20-25` (offsets `733..944`, hash `80da32c4cfee`)

</details>

### `DashboardWorker` (function)

- **Inputs:** `tokens: SenderTokens`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `Workers.Worker("DashboardWorker", { main: "./deploy/worker.ts", workersDev: true, env: …`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L29-L50`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/dashboard/alchemy.run.ts:29-50` (offsets `1004..1713`, hash `4c6bb347c610`)

</details>

### `requestJson` (effect_function)

- **Inputs:** `url: string`, `options?: { readonly method?: "GET" | "POST" | "DELETE"; …`
- **Contract (declared/inferred):** Returns `{ status: number; data: Json; }`; may fail with `HttpClientError`; requires `HttpClient.HttpClient`

**Execution sequence:**
1. Sets `method` to `options?.method ?? (options?.body !== undefined ? "POST" : "GET")`.
2. Sets `headers` to `options?.token === undefined ? {} : { authorization: `Bearer ${Redacted.value(optio…`.
3. Sets `response` to `method === "GET" ? yield* HttpClient.get(url, { headers }) : method === "DELETE" ? …`.
4. Stores as `data`: Runs `response.json`.
5. Returns `{ status: response.status, data }`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L54-L76`, status: explained)</summary>

- Raw Effect type: `Effect.Effect<{ status: number; data: Json; }, HttpClientError, HttpClient.HttpClient>`
- Source span: `examples/dashboard/alchemy.run.ts:54-76` (offsets `1803..2625`, hash `c80b9b0e18f8`)

</details>

### `VerifyDashboardDeploy` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `VerifyDashboardDeploy`: Calls `Alchemy.Action( "VerifyDashboardDeploy", (input: { url: string; workerName: string; tok…`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L78-L147`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/dashboard/alchemy.run.ts:78-147` (offsets `2627..5924`, hash `137e8892be2e`)

</details>
