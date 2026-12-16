# Module Specification: `alchemy.run.ts`

- **Source:** `examples/order/alchemy.run.ts` (TypeScript, rev `4509b17bffb7`)
- **Coverage:** 8 explained · 0 partial · 0 opaque (8 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `OrderWorkerEnv` | Workers.InferEnv<ReturnType<typeof OrderWorker>> | `alchemy.run.ts:L39` |

## Behaviors

### `SenderTokens` (value)

- **Contract (declared/inferred):** Returns `{ Shopper: unknown; Staff: unknown; }`; may fail with `any`; requires `any`

**Execution sequence:**
1. Stores as `SenderTokens`: **Runs concurrently**: `{ Shopper: Alchemy.makeRandom("ShopperToken"), Staff: Alche…`

<details>
<summary>Details & Provenance (`alchemy.run.ts:L20-L23`, status: explained)</summary>

- Raw Effect type: `Effect.Effect<{ Shopper: unknown; Staff: unknown; }, any, any>`
- Source span: `examples/order/alchemy.run.ts:20-23` (offsets `735..862`, hash `5afb8a2e505a`)

</details>

### `OrderWorker` (function)

- **Inputs:** `tokens: Effect.Success<typeof SenderTokens>`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `Workers.Worker("OrderWorker", { main: "./deploy/worker.ts", workersDev: true, env: { OR…`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L25-L37`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/order/alchemy.run.ts:25-37` (offsets `864..1378`, hash `c95fa42d7ae8`)

</details>

### `requestJson` (effect_function)

- **Inputs:** `url: string`, `method: "GET" | "POST" | "DELETE"`, `body?: unknown`, `token?: Redacted.Redacted<string>`
- **Contract (declared/inferred):** Returns `{ status: number; data: Json; }`; may fail with `HttpClientError`; requires `HttpClient.HttpClient`

**Execution sequence:**
1. Sets `headers` to `token === undefined ? {} : { authorization: `Bearer ${Redacted.value(token)}` }`.
2. Sets `response` to `method === "GET" ? yield* HttpClient.get(url, { headers }) : method === "DELETE" ? …`.
3. Stores as `data`: Runs `response.json`.
4. Returns `{ status: response.status, data }`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L41-L60`, status: explained)</summary>

- Raw Effect type: `Effect.Effect<{ status: number; data: Json; }, HttpClientError, HttpClient.HttpClient>`
- Source span: `examples/order/alchemy.run.ts:41-60` (offsets `1460..2117`, hash `d0c28d0fb450`)

</details>

### `VerifyOrderDeploy` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `VerifyOrderDeploy`: Calls `Alchemy.Action( "VerifyOrderDeploy", (input: { url: string; workerName: string; shopper…`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L62-L119`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/order/alchemy.run.ts:62-119` (offsets `2119..4739`, hash `f4c776b6718f`)

</details>
