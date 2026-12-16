# alchemy.run.ts

*Source: [examples/order/alchemy.run.ts](../../../examples/order/alchemy.run.ts) · TypeScript · rev `4509b17bffb7`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`OrderWorkerEnv`** | type | `Workers.InferEnv<ReturnType<typeof OrderWorker>>` | [alchemy.run.ts:39](../../../examples/order/alchemy.run.ts#L39) |

## Behavior

### `SenderTokens`

*Returns `{ Shopper: unknown; Staff: unknown; }`.*

Runs `{ Shopper: Alchemy.makeRandom("ShopperToken"), Staff: Alche…` concurrently.

*Source: [alchemy.run.ts:20–23](../../../examples/order/alchemy.run.ts#L20-L23)*

### `OrderWorker(tokens)`

*Takes `tokens` (`Effect.Success<typeof SenderTokens>`).*

Delegates to `Workers.Worker("OrderWorker", { main: "./deploy/worker.ts", workersDev: true, env: { OR…`.

*Source: [alchemy.run.ts:25–37](../../../examples/order/alchemy.run.ts#L25-L37)*

### `requestJson(url, method, body?, token?)`

*Takes `url` (text), `method` ("GET", "POST", or "DELETE"), optional `body`, and optional `token` (`Redacted.Redacted<string>`); returns `{ status: number; data: Json; }`; can fail with `HttpClientError`; requires `HttpClient.HttpClient`.*

Sets the headers to an empty object when the token is missing, otherwise `{ authorization: `Bearer ${Redacted.value(token)}` }`, sets the response to `yield* HttpClient.get(url, { headers })` when the method is "GET", otherwise whether the method is `"DELETE" ? …`, runs `response.json`, and returns `{ status: response.status, data }`.

*Source: [alchemy.run.ts:41–60](../../../examples/order/alchemy.run.ts#L41-L60)*

### `VerifyOrderDeploy`

Calls `Alchemy.Action( "VerifyOrderDeploy", (input: { url: string; workerName: string; shopper…`.

*Source: [alchemy.run.ts:62–119](../../../examples/order/alchemy.run.ts#L62-L119)*
