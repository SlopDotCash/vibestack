# alchemy.run.ts

*Source: [examples/dashboard/alchemy.run.ts](../../../examples/dashboard/alchemy.run.ts) · TypeScript · rev `ecb18722acf9`*

## Types & Contracts

- **`SenderTokens`** *(type)* — Effect.Success<typeof SenderTokens> · [alchemy.run.ts:27](../../../examples/dashboard/alchemy.run.ts#L27)
- **`DashboardWorkerEnv`** *(type)* — Workers.InferEnv<ReturnType<typeof DashboardWorker>> · [alchemy.run.ts:52](../../../examples/dashboard/alchemy.run.ts#L52)

## Behavior

### `SenderTokens`

*Returns `{ ana: unknown; clock: unknown; notifier: unknown; sheet: unknown; }`.*

Runs `{ ana: Alchemy.makeRandom("AnaToken"), clock: Alchemy.makeR…` concurrently (as `SenderTokens`).

*Source: [alchemy.run.ts:20–25](../../../examples/dashboard/alchemy.run.ts#L20-L25)*

### `DashboardWorker(tokens)`

*Takes `tokens: SenderTokens`.*

Returns the result of `Workers.Worker("DashboardWorker", { main: "./deploy/worker.ts", workersDev: true, env: …`.

*Source: [alchemy.run.ts:29–50](../../../examples/dashboard/alchemy.run.ts#L29-L50)*

### `requestJson(url, options?)`

*Takes `url: string`, `options: { readonly method?: "GET" | "POST" | "DELETE"; …`; returns `{ status: number; data: Json; }`; can fail with `HttpClientError`; requires `HttpClient.HttpClient`.*

- Computes `method` as `options?.method ?? (options?.body !== undefined ? "POST" : "GET")`.
- Computes `headers` as `options?.token === undefined ? {} : { authorization: `Bearer ${Redacted.value(optio…`.
- Computes `response` as `method === "GET" ? yield* HttpClient.get(url, { headers }) : method === "DELETE" ? …`.
- Runs `response.json` (as `data`).
- Returns `{ status: response.status, data }`.

*Source: [alchemy.run.ts:54–76](../../../examples/dashboard/alchemy.run.ts#L54-L76)*

### `VerifyDashboardDeploy`

Calls `Alchemy.Action( "VerifyDashboardDeploy", (input: { url: string; workerName: string; tok…` (as `VerifyDashboardDeploy`).

*Source: [alchemy.run.ts:78–147](../../../examples/dashboard/alchemy.run.ts#L78-L147)*
