# alchemy.run.ts

*Source: [examples/dashboard/alchemy.run.ts](../../../examples/dashboard/alchemy.run.ts) · TypeScript · rev `ecb18722acf9`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`SenderTokens`** | type | `Effect.Success<typeof SenderTokens>` | [alchemy.run.ts:27](../../../examples/dashboard/alchemy.run.ts#L27) |
| **`DashboardWorkerEnv`** | type | `Workers.InferEnv<ReturnType<typeof DashboardWorker>>` | [alchemy.run.ts:52](../../../examples/dashboard/alchemy.run.ts#L52) |

## Behavior

### `SenderTokens`

*Returns `{ ana: unknown; clock: unknown; notifier: unknown; sheet: unknown; }`.*

Runs `{ ana: Alchemy.makeRandom("AnaToken"), clock: Alchemy.makeR…` concurrently.

*Source: [alchemy.run.ts:20–25](../../../examples/dashboard/alchemy.run.ts#L20-L25)*

### `DashboardWorker(tokens)`

*Takes `tokens` (`SenderTokens`).*

Delegates to `Workers.Worker("DashboardWorker", { main: "./deploy/worker.ts", workersDev: true, env: …`.

*Source: [alchemy.run.ts:29–50](../../../examples/dashboard/alchemy.run.ts#L29-L50)*

### `requestJson(url, options?)`

*Takes `url` (text) and optional `options` (`{ readonly method?: "GET" | "POST" | "DELETE"; readonly tok…`); returns `{ status: number; data: Json; }`; can fail with `HttpClientError`; requires `HttpClient.HttpClient`.*

- Sets the method to `options?.method` (falling back to whether the options' body is not `undefined ? "POST" : "GET"`).
- Sets the headers to an empty object when the options' token is undefined, otherwise `{ authorization: `Bearer ${Redacted.value(optio…`.
- Sets the response to `yield* HttpClient.get(url, { headers })` when the method is "GET", otherwise whether the method is `"DELETE" ? …`.
- Runs `response.json`.
- Returns `{ status: response.status, data }`.

*Source: [alchemy.run.ts:54–76](../../../examples/dashboard/alchemy.run.ts#L54-L76)*

### `VerifyDashboardDeploy`

Calls `Alchemy.Action( "VerifyDashboardDeploy", (input: { url: string; workerName: string; tok…`.

*Source: [alchemy.run.ts:78–147](../../../examples/dashboard/alchemy.run.ts#L78-L147)*
