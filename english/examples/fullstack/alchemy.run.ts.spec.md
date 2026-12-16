# Module Specification: `alchemy.run.ts`

- **Source:** `examples/fullstack/alchemy.run.ts` (TypeScript, rev `1479c37de382`)
- **Coverage:** 10 explained · 0 partial · 0 opaque (10 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `FullstackWorkerEnv` | Workers.InferEnv<ReturnType<typeof makeFullstackWorker>> | `alchemy.run.ts:L42` |

## Behaviors

### `webDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `webDir`: Calls `path.resolve(import.meta.dirname, "dist/web")`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L22`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/alchemy.run.ts:22-22` (offsets `784..845`, hash `7b5f42641663`)

</details>

### `makeFullstackWorker` (function)

- **Inputs:** `webAssets: HashedAssetDirectory`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `Workers.Worker("FullstackTodoWorker", { main: "./deploy/worker.ts", workersDev: true, a…`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L25-L40`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/alchemy.run.ts:25-40` (offsets `931..1455`, hash `c6f558720217`)

</details>

### `requestJson` (effect_function)

- **Inputs:** `url: string`, `method: "GET" | "POST" | "DELETE"`, `body?: unknown`
- **Contract (declared/inferred):** Returns `{ status: number; data: Json; }`; may fail with `HttpClientError`; requires `HttpClient.HttpClient`

**Execution sequence:**
1. Sets `response` to `method === "GET" ? yield* HttpClient.get(url) : method === "DELETE" ? yield* HttpCl…`.
2. Stores as `data`: Runs `response.json`.
3. Returns `{ status: response.status, data }`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L44-L54`, status: explained)</summary>

- Raw Effect type: `Effect.Effect<{ status: number; data: Json; }, HttpClientError, HttpClient.HttpClient>`
- Source span: `examples/fullstack/alchemy.run.ts:44-54` (offsets `1549..1983`, hash `1d8b33c3ff8d`)

</details>

### `requestText` (effect_function)

- **Inputs:** `url: string`
- **Contract (declared/inferred):** Returns `{ status: number; text: string; }`; may fail with `HttpClientError`; requires `HttpClient.HttpClient`

**Execution sequence:**
1. Stores as `response`: Runs `HttpClient.get(url)`.
2. Returns `{ status: response.status, text: yield* response.text }`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L56-L60`, status: explained)</summary>

- Raw Effect type: `Effect.Effect<{ status: number; text: string; }, HttpClientError, HttpClient.HttpClient>`
- Source span: `examples/fullstack/alchemy.run.ts:56-60` (offsets `1985..2172`, hash `05cbf64782dd`)

</details>

### `VerifyFullstackDeploy` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `VerifyFullstackDeploy`: Calls `Alchemy.Action( "VerifyFullstackDeploy", (input: { url: string; workerName: string }) =…`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L62-L125`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/alchemy.run.ts:62-125` (offsets `2174..4744`, hash `02bb05824268`)

</details>
