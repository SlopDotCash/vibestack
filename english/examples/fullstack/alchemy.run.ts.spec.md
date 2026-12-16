# alchemy.run.ts

*Source: [examples/fullstack/alchemy.run.ts](../../../examples/fullstack/alchemy.run.ts) · TypeScript · rev `1479c37de382`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`FullstackWorkerEnv`** | type | `Workers.InferEnv<ReturnType<typeof makeFullstackWorker>>` | [alchemy.run.ts:42](../../../examples/fullstack/alchemy.run.ts#L42) |

## Behavior

### `webDir`

Resolves path from `import.meta.dirname` / `"dist/web"`.

*Source: [alchemy.run.ts:22](../../../examples/fullstack/alchemy.run.ts#L22)*

### `makeFullstackWorker(webAssets)`

*Takes `webAssets` (`HashedAssetDirectory`).*

Delegates to `Workers.Worker("FullstackTodoWorker", { main: "./deploy/worker.ts", workersDev: true, a…`.

*Source: [alchemy.run.ts:25–40](../../../examples/fullstack/alchemy.run.ts#L25-L40)*

### `requestJson(url, method, body?)`

*Takes `url` (text), `method` ("GET", "POST", or "DELETE"), and optional `body`; returns `{ status: number; data: Json; }`; can fail with `HttpClientError`; requires `HttpClient.HttpClient`.*

Sets the response to `yield* HttpClient.get(url)` when the method is "GET", otherwise whether the method is `"DELETE" ? yield* HttpCl…`, runs `response.json`, and returns `{ status: response.status, data }`.

*Source: [alchemy.run.ts:44–54](../../../examples/fullstack/alchemy.run.ts#L44-L54)*

### `requestText(url)`

*Takes `url` (text); returns `{ status: number; text: string; }`; can fail with `HttpClientError`; requires `HttpClient.HttpClient`.*

Runs `HttpClient.get(url)`, then returns an object containing `status` and `text`.

*Source: [alchemy.run.ts:56–60](../../../examples/fullstack/alchemy.run.ts#L56-L60)*

### `VerifyFullstackDeploy`

Calls `Alchemy.Action( "VerifyFullstackDeploy", (input: { url: string; workerName: string }) =…`.

*Source: [alchemy.run.ts:62–125](../../../examples/fullstack/alchemy.run.ts#L62-L125)*
