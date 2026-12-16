# main.vibe

*Source: [examples/fullstack/src/main.vibe](../../../../examples/fullstack/src/main.vibe) · VibeLang · rev `60e09e57f35d`*

## Behavior

### `env.requestedPort()`

*Returns `number | undefined`.*

Sets the raw to the process's environment port, returns nothing (`undefined`) if the raw is missing or the raw is "", parses the raw as a number, and returns whether `Number.isInteger(parsed)` and the parsed is at least 0 and the parsed is at most `65535 ? parsed : undefined`.

*Source: [main.vibe:8–13](../../../../examples/fullstack/src/main.vibe#L8-L13)*

### `main()`

- Obtains the `Path.Path` service.
- Runs `path.fromFileUrl(new URL("../web", import.meta.url))`.
- Runs `path.fromFileUrl(new URL("../todos.json", import.meta.url))`.
- Calls `requestedPort()`.
- Sets the listener to `listening(port)` when the port is present, otherwise `Layer.catchTag(listening(3000), "ServeError"…`.
- Runs `Effect.provide(server(web, listener, list))($gen(function* () { const { address } = try…`.

*Source: [main.vibe:17–28](../../../../examples/fullstack/src/main.vibe#L17-L28)*

### `(module top-level)`

Calls `NodeRuntime.runMain(Effect.provide(main(), NodeServices.layer))`.

*Source: [main.vibe:30](../../../../examples/fullstack/src/main.vibe#L30)*
