# main.vibe

*Source: [examples/fullstack/src/main.vibe](../../../../examples/fullstack/src/main.vibe) · VibeLang · rev `60e09e57f35d`*

## Behavior

### `env.requestedPort()`

*Returns `number | undefined`.*

Computes `raw` as `process.env.PORT`, returns `undefined` if `raw` is missing or `raw` is "", calls `Number(raw)` (as `parsed`), and returns `Number.isInteger(parsed) && parsed >= 0 && parsed <= 65535 ? parsed : undefined`.

*Source: [main.vibe:8–13](../../../../examples/fullstack/src/main.vibe#L8-L13)*

### `main()`

- Gets the `Path.Path` service (as `path`).
- Runs `path.fromFileUrl(new URL("../web", import.meta.url))` (as `web`).
- Runs `path.fromFileUrl(new URL("../todos.json", import.meta.url))` (as `list`).
- Calls `requestedPort()` (as `port`).
- Computes `listener` as `port !== undefined ? listening(port) : Layer.catchTag(listening(3000), "ServeError"…`.
- Runs `Effect.provide(server(web, listener, list))($gen(function* () { const { address } = try…`.

*Source: [main.vibe:17–28](../../../../examples/fullstack/src/main.vibe#L17-L28)*

### `(module top-level)`

Calls `NodeRuntime.runMain(Effect.provide(main(), NodeServices.layer))`.

*Source: [main.vibe:30](../../../../examples/fullstack/src/main.vibe#L30)*
