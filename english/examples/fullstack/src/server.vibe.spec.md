# server.vibe

*Source: [examples/fullstack/src/server.vibe](../../../../examples/fullstack/src/server.vibe) · VibeLang · rev `6b3c0c307bb3`*

## Types & Contracts

- **`NotAStateFile`** *(error)* — payload `{ file: string; cause: unknown }` · [server.vibe:78](../../../../examples/fullstack/src/server.vibe#L78)

## Behavior

### `node.listening(port, create?)`

*Takes `port` (`number`) and optional `create`.*

Returns the result of `NodeHttpServer.layer(create, { port, host: "127.0.0.1", gracefulShutdownTimeout: 0 })`.

*Source: [server.vibe:10–12](../../../../examples/fullstack/src/server.vibe#L10-L12)*

### `isJsonContentType(header)`

*Takes `header` (`string | undefined`); returns `boolean`.*

Calls `(header ?? "").trim().toLowerCase()` (as `normalized`), then returns `normalized === "application/json" || normalized.startsWith("application/json;")`.

*Source: [server.vibe:27–30](../../../../examples/fullstack/src/server.vibe#L27-L30)*

### `snapshot(s)`

*Takes `s` (`Server`); returns `Snapshot`.*

Returns `{ version: s.version, todos: s.todos }`.

*Source: [server.vibe:32–34](../../../../examples/fullstack/src/server.vibe#L32-L34)*

### `answer(request)`

spec/system.md, "Story: The server answers every request once"; spec/system.md, "Story: Nobody can answer for my edits" spec/todo.md, "Story: Edits survive being sent twice"

*Takes `request` (`Request`); returns `Answer`.*

- Sets `{ client, seq, op }` to `request`.
- Tries to call `Machine.send(request)` on the `Machine` service (as `s`); if that fails, returns `rejected.state`.
- Returns `{ ok: acceptedAs(s, client, seq, op), seq, ...snapshot(s) }`.

*Source: [server.vibe:38–42](../../../../examples/fullstack/src/server.vibe#L38-L42)*

### `postEvent()`

- **Tries the following:**
  - Gets the `HttpServerRequest.HttpServerRequest` service (as `request`).
  - If `!isJsonContentType(request.headers["content-type"])`, Responds with JSON `{ error: "send application/json" }` ({ status: 415, headers: noStore }).
  - Runs `decodeEvent((yield* $run($catch(request.json, ($catchError => Effect.succeed((<$catchRe…` (as `event`).
  - Responds with JSON `try answer(event)` ({ headers: noStore }).
  **On failure:**
    - Runs `$gen(function* () { void error; { if (error is NotAnEvent) { return try HttpServerRespo…`.

*Source: [server.vibe:44–56](../../../../examples/fullstack/src/server.vibe#L44-L56)*

### `getSnapshot()`

Responds with JSON `snapshot( (yield* $run($try((try Machine).get()))…` ({ headers: noStore }).

*Source: [server.vibe:58–60](../../../../examples/fullstack/src/server.vibe#L58-L60)*

### `toJson(value)`

*Takes `value`; returns `string`.*

- Tries to returns the result of `JSON.stringify(value)`; if that fails, returns `"null"`.

*Source: [server.vibe:62](../../../../examples/fullstack/src/server.vibe#L62)*

### `getStream()`

Calls `Stream.changesWith(Stream.map((try Machine).changes, snapshot), (a, b) => a.version ===…` (as `pushes`), then returns the result of `HttpServerResponse.stream(Stream.encodeText(Stream.map(pushes, (s) => `data: ${toJson(s…`.

*Source: [server.vibe:64–70](../../../../examples/fullstack/src/server.vibe#L64-L70)*

### `Api`

Calls `Layer.mergeAll( HttpRouter.add("POST", eventsRoute.instance.path, provideService(postEv…`.

*Source: [server.vibe:72–76](../../../../examples/fullstack/src/server.vibe#L72-L76)*

### `randomHex16()`

- Runs `Effect.serviceOption(SecureRandom.SecureRandom)` (as `secure`).
- If `Option.isSome(secure)`, runs `secure.value.uuidV4()`.
- Sets `parts` to `[]`.
- **For let i = 0; i < 4; i += 1:**
  - Appends `( try Random.nextIntBetween(0, 0x100000000)).toString(16).p…` to `parts`.
- Returns the result of `parts.join("")`.

*Source: [server.vibe:80–88](../../../../examples/fullstack/src/server.vibe#L80-L88)*

### `kept(file)`

spec/server.md, "Story: A to-do keeps its id for ever"

*Takes `file` (`string`).*

Returns the result of `Layer.effect(Machine, ()=> { return $gen(function* () { const fs = try FileSystem.FileS…`.

*Source: [server.vibe:91–150](../../../../examples/fullstack/src/server.vibe#L91-L150)*

### `server(web, listener, file)`

*Takes `web` (`string`), `listener` (`ReturnType<typeof listening>`), and `file` (`string`).*

Calls `Layer.mergeAll(Api, HttpStaticServer.layer({ root: web }))` (as `app`), then returns the result of `Layer.provideMerge(HttpRouter.serve(app, { disableLogger: true, disableListenLog: true …`.

*Source: [server.vibe:152–155](../../../../examples/fullstack/src/server.vibe#L152-L155)*
