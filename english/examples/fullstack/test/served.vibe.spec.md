# served.vibe

*Source: [examples/fullstack/test/served.vibe](../../../../examples/fullstack/test/served.vibe) · VibeLang · rev `4b310d095fcd`*

## Types & Contracts

- **`ServerControl`** *(service)* — `stallNextEvent(): void!!`; `dropConnections(): void!!` · [served.vibe:39–42](../../../../examples/fullstack/test/served.vibe#L39-L42)

## Behavior

### `node.makeControl(eventsPath)`

*Takes `eventsPath` (`string`); returns `ControlHandle`.*

- Sets `instance` to `undefined`.
- Sets `stallEvent` to `false`.
- **`create()`:**
  - Updates `stallEvent = false`.
  - Updates `instance = createServer()`.
  - Calls `instance.emit.bind(instance)` (as `emit`).
  - Updates `instance.emit = ((event: string, ...args: unknown[]) => { if (event === "re…`.
  - Returns `instance`.
- **`stallNextEvent()`** — Updates `stallEvent = true`.
- **`dropConnections()`** — Calls `instance?.closeAllConnections()`.

*Source: [served.vibe:15–35](../../../../examples/fullstack/test/served.vibe#L15-L35)*

### `stallNextEvent()`

Calls `ServerControl.stallNextEvent()` on the `ServerControl` service.

*Source: [served.vibe:44–46](../../../../examples/fullstack/test/served.vibe#L44-L46)*

### `dropConnections()`

Calls `ServerControl.dropConnections()` on the `ServerControl` service.

*Source: [served.vibe:48–50](../../../../examples/fullstack/test/served.vibe#L48-L50)*

### `served(file)`

*Takes `file` (`string`).*

Returns the result of `Layer.fresh(Layer.unwrap(()=> { return $gen(function* () { const handle = makeControl(e…`.

*Source: [served.vibe:52–65](../../../../examples/fullstack/test/served.vibe#L52-L65)*

### `Served`

- **Provides `NodeServices.layer` to:**
  - Calls `Layer.unwrap(()=> { return $gen(function* () { const dir = (yield* $run($try((try FileS…`.

*Source: [served.vibe:67–70](../../../../examples/fullstack/test/served.vibe#L67-L70)*

### `send(body, type?)`

*Takes `body` (`string`) and optional `type` (`string`).*

Runs `HttpClient.execute(HttpClientRequest.bodyText(HttpClientRequest.post(eventsRoute.instan…`.

*Source: [served.vibe:72–74](../../../../examples/fullstack/test/served.vibe#L72-L74)*

### `post(body)`

*Takes `body`; returns `{ status: any; body: Answer; }`.*

Runs `send( (yield* $run($try(Effect.try(() => JSON.stringify(body))))))` (as `response`), then returns `{ status: response.status, body: (try response.json) as unknown as Answer }`.

*Source: [served.vibe:76–79](../../../../examples/fullstack/test/served.vibe#L76-L79)*

### `savedIn(file)`

*Takes `file` (`string`); returns `Server`.*

Gets the `FileSystem.FileSystem` service (as `fs`), returns `{ todos: [], version: 0, log: [] }` if `!( try fs.exists(file))`, runs `fs.readFileString(file)` (as `text`), and runs `Effect.try(() => JSON.parse(text))`.

*Source: [served.vibe:81–86](../../../../examples/fullstack/test/served.vibe#L81-L86)*

### `outcome(file, raw)`

*Takes `file` (`string`) and `raw`.*

- Runs `Effect.try(() => JSON.stringify(raw))` (as `body`).
- Sets `before` to `( try savedIn(file)).log.length`.
- Runs `send(body)` (as `response`).
- Returns `"refused"` if `response.status` is `400`.
- If `response.status` is not `200`, runs `die(new Error(`POST ${eventsRoute.instance.path} answered ${response.status}`))`.
- Runs `response.json` (as `{ ok }`).
- Runs `orDie(decodeEvent( (yield* $run($try(Effect.try(() => JSON.parse(body)))))))` (as `{ client, seq, op }`).
- Runs `savedIn(file)` (as `saved`).
- Calls `acceptedAs(saved, client, seq, op)` (as `logged`).
- If `ok` is not `logged`, runs `die(new Error(`POST ${eventsRoute.instance.path} answered ok: ${ok}, but the log says $…`.
- Returns `saved.log.length > before ? "accepted" as const : "refused" as const`.

*Source: [served.vibe:88–100](../../../../examples/fullstack/test/served.vibe#L88-L100)*
