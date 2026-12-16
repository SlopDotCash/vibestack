# alchemy.run.ts

*Source: [examples/assistant/alchemy.run.ts](../../../examples/assistant/alchemy.run.ts) · TypeScript · rev `179666935cf8`*

## Types & Contracts

- **`SenderTokens`** *(type)* — Effect.Success<typeof makeSenderTokens> · [alchemy.run.ts:27](../../../examples/assistant/alchemy.run.ts#L27)
- **`AssistantWorkerEnv`** *(type)* — Workers.InferEnv<ReturnType<typeof assistantWorker>> · [alchemy.run.ts:51](../../../examples/assistant/alchemy.run.ts#L51)

## Behavior

### `makeSenderTokens`

*Returns `{ Person: unknown; Agent: unknown; World: unknown; }`.*

Runs `{ Person: Alchemy.makeRandom("PersonToken"), Agent: Alchemy…` concurrently (as `makeSenderTokens`).

*Source: [alchemy.run.ts:21–25](../../../examples/assistant/alchemy.run.ts#L21-L25)*

### `assistantWorker(tokens)`

*Takes `tokens` (`SenderTokens`).*

Returns the result of `Workers.Worker("AssistantWorker", { main: "./deploy/worker.ts", workersDev: true, env: …`.

*Source: [alchemy.run.ts:29–49](../../../examples/assistant/alchemy.run.ts#L29-L49)*

### `requestTextAndJson(url, method, options?)`

*Takes `url` (`string`), `method` (`"GET" | "POST" | "DELETE"`), and optional `options` (`{ readonly body?: unknown; readonly token?: Redacted.Redact…`); returns `{ status: number; text: string; data: unknown; }`; can fail with `HttpClientError`; requires `HttpClient.HttpClient`.*

Sets `headers` to `{ authorization: `Bearer ${Redacted.value(options.token)}` }` when `options.token`, otherwise `{}`, sets `response` to `yield* HttpClient.get(url, { headers })` when `method` is "GET", otherwise `method === "DELETE" ? …`, runs `response.text` (as `text`), and returns `{ status: response.status, text, data: JSON.parse(text) as unknown }`.

*Source: [alchemy.run.ts:53–71](../../../examples/assistant/alchemy.run.ts#L53-L71)*

### `VerifyAssistantDeploy`

Calls `Alchemy.Action( "VerifyAssistantDeploy", (input: { url: string; workerName: string; per…` (as `VerifyAssistantDeploy`).

*Source: [alchemy.run.ts:73–179](../../../examples/assistant/alchemy.run.ts#L73-L179)*
