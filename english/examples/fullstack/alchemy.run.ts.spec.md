# alchemy.run.ts

*Source: [examples/fullstack/alchemy.run.ts](../../../examples/fullstack/alchemy.run.ts) · TypeScript · rev `1479c37de382`*

## Types & Contracts

- **`FullstackWorkerEnv`** *(type)* — Workers.InferEnv<ReturnType<typeof makeFullstackWorker>> · [alchemy.run.ts:42](../../../examples/fullstack/alchemy.run.ts#L42)

## Behavior

### `webDir`

Calls `path.resolve(import.meta.dirname, "dist/web")` (as `webDir`).

*Source: [alchemy.run.ts:22](../../../examples/fullstack/alchemy.run.ts#L22)*

### `makeFullstackWorker(webAssets)`

*Takes `webAssets` (`HashedAssetDirectory`).*

Returns the result of `Workers.Worker("FullstackTodoWorker", { main: "./deploy/worker.ts", workersDev: true, a…`.

*Source: [alchemy.run.ts:25–40](../../../examples/fullstack/alchemy.run.ts#L25-L40)*

### `requestJson(url, method, body?)`

*Takes `url` (`string`), `method` (`"GET" | "POST" | "DELETE"`), and optional `body`; returns `{ status: number; data: Json; }`; can fail with `HttpClientError`; requires `HttpClient.HttpClient`.*

Sets `response` to `yield* HttpClient.get(url)` when `method` is "GET", otherwise `method === "DELETE" ? yield* HttpCl…`, runs `response.json` (as `data`), and returns `{ status: response.status, data }`.

*Source: [alchemy.run.ts:44–54](../../../examples/fullstack/alchemy.run.ts#L44-L54)*

### `requestText(url)`

*Takes `url` (`string`); returns `{ status: number; text: string; }`; can fail with `HttpClientError`; requires `HttpClient.HttpClient`.*

Runs `HttpClient.get(url)` (as `response`), then returns `{ status: response.status, text: yield* response.text }`.

*Source: [alchemy.run.ts:56–60](../../../examples/fullstack/alchemy.run.ts#L56-L60)*

### `VerifyFullstackDeploy`

Calls `Alchemy.Action( "VerifyFullstackDeploy", (input: { url: string; workerName: string }) =…` (as `VerifyFullstackDeploy`).

*Source: [alchemy.run.ts:62–125](../../../examples/fullstack/alchemy.run.ts#L62-L125)*
