# Module Specification: `server.vibe`

- **Source:** `examples/fullstack/src/server.vibe` (VibeLang (`.vibe` pre-lowering), rev `6b3c0c307bb3`)
- **Coverage:** 13 explained · 0 partial · 0 opaque (13 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export error | `NotAStateFile` | payload `{ file: string; cause: unknown }` | `server.vibe:L78` |

## Behaviors

### `node.listening` (exported module_function)

- **Inputs:** `port: number`, `create: any`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `NodeHttpServer.layer(create, { port, host: "127.0.0.1", gracefulShutdownTimeout: 0 })`.

<details>
<summary>Details & Provenance (`server.vibe:L10-L12`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/src/server.vibe:10-12` (offsets `778..943`, hash `50cb38aaa8bb`)

</details>

### `isJsonContentType` (function)

- **Inputs:** `header: string | undefined`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `normalized`: Calls `(header ?? "").trim().toLowerCase()`.
2. Returns `normalized === "application/json" || normalized.startsWith("application/json;")`.

<details>
<summary>Details & Provenance (`server.vibe:L27-L30`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/fullstack/src/server.vibe:27-30` (offsets `1256..1469`, hash `4c4258f73a5e`)

</details>

### `snapshot` (function)

- **Inputs:** `s: Server`
- **Contract (declared/inferred):** Returns `Snapshot`

**Execution sequence:**
1. Returns `{ version: s.version, todos: s.todos }`.

<details>
<summary>Details & Provenance (`server.vibe:L32-L34`, status: explained)</summary>

- Raw return type: `Snapshot`
- Source span: `examples/fullstack/src/server.vibe:32-34` (offsets `1471..1561`, hash `18d6c616e478`)

</details>

### `answer` (effect_function)

- **Author intent (comment):** spec/system.md, "Story: The server answers every request once"; spec/system.md, "Story: Nobody can answer for my edits" spec/todo.md, "Story: Edits survive being sent twice"
- **Inputs:** `request: Request`
- **Contract (declared/inferred):** Returns `Answer`; no typed Effect failures

**Execution sequence:**
1. Sets `{ client, seq, op }` to `request`.
2. Stores as `s`: **Runs protected scope** with failure handling:
   1. Acquires service `Machine` and runs `Machine.send(request)`.
   **On failure** (`any failure`): handles via `(rejected) => rejected.state`.
3. Returns `{ ok: acceptedAs(s, client, seq, op), seq, ...snapshot(s) }`.

<details>
<summary>Details & Provenance (`server.vibe:L38-L42`, status: explained)</summary>

- Raw Effect type: `Effect<Answer, never, never>`
- Source span: `examples/fullstack/src/server.vibe:38-42` (offsets `1750..1986`, hash `44db0d82cec1`)

</details>

### `postEvent` (effect_function)

- **Contract (declared/inferred):** Returns `any`; no typed Effect failures

**Execution sequence:**
1. Returns result of: **Runs protected scope** with failure handling:
   1. Stores as `request`: Acquires service `HttpServerRequest.HttpServerRequest`.
   2. **If** `!isJsonContentType(request.headers["content-type"])`:
      1. Returns result of: Responds with JSON `{ error: "send application/json" }` ({ status: 415, headers: noStore }).
   3. Stores as `event`: Runs `decodeEvent((yield* $run($catch(request.json, ($catchError => Effect.succeed((<$catchRe…`.
   4. Returns result of: Responds with JSON `try answer(event)` ({ headers: noStore }).
   **On failure** (`any failure`): handles via `(error) => $gen(function* () { return (yield* $run($gen(function* () { void error; { if (error is NotAnEvent) { return …`.

<details>
<summary>Details & Provenance (`server.vibe:L44-L56`, status: explained)</summary>

- Raw Effect type: `Effect<any, never, never>`
- Source span: `examples/fullstack/src/server.vibe:44-56` (offsets `1995..2627`, hash `5eaf11f8a4bb`)

</details>

### `getSnapshot` (effect_function)

- **Contract (declared/inferred):** Returns `any`; no typed Effect failures

**Execution sequence:**
1. Returns result of: Responds with JSON `snapshot( (yield* $run($try((try Machine).get()))…` ({ headers: noStore }).

<details>
<summary>Details & Provenance (`server.vibe:L58-L60`, status: explained)</summary>

- Raw Effect type: `Effect<any, never, never>`
- Source span: `examples/fullstack/src/server.vibe:58-60` (offsets `2636..2756`, hash `f2dac89a4d59`)

</details>

### `toJson` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `JSON.stringify(value)`.
   **On failure** (`any exception`):
      1. Returns `"null"`.

<details>
<summary>Details & Provenance (`server.vibe:L62`, status: explained)</summary>

- Raw return type: `string`
- Source span: `examples/fullstack/src/server.vibe:62-62` (offsets `2758..2865`, hash `8edfaaae9a11`)

</details>

### `getStream` (effect_function)

- **Contract (declared/inferred):** Returns `any`; no typed Effect failures

**Execution sequence:**
1. Stores as `pushes`: Calls `Stream.changesWith(Stream.map((try Machine).changes, snapshot), (a, b) => a.version ===…`.
2. Returns result of: Calls `HttpServerResponse.stream(Stream.encodeText(Stream.map(pushes, (s) => `data: ${toJson(s…`.

<details>
<summary>Details & Provenance (`server.vibe:L64-L70`, status: explained)</summary>

- Raw Effect type: `Effect<any, never, never>`
- Source span: `examples/fullstack/src/server.vibe:64-70` (offsets `2874..3220`, hash `59993e2c461e`)

</details>

### `Api` (layer)

- **Contract (declared/inferred):** Provides `any` (requires `any`); may fail with `any`

**Execution sequence:**
1. Calls `Layer.mergeAll( HttpRouter.add("POST", eventsRoute.instance.path, provideService(postEv…`.

<details>
<summary>Details & Provenance (`server.vibe:L72-L76`, status: explained)</summary>

- Raw Effect type: `Layer.Layer<any, any, any>`
- Source span: `examples/fullstack/src/server.vibe:72-76` (offsets `3222..3521`, hash `ef504fe78fe0`)

</details>

### `randomHex16` (effect_function)

- **Contract (declared/inferred):** Returns `any`; no typed Effect failures

**Execution sequence:**
1. Stores as `secure`: Runs `Effect.serviceOption(SecureRandom.SecureRandom)`.
2. **If** `Option.isSome(secure)`:
   1. Returns result of: Runs `secure.value.uuidV4()`.
3. Sets `parts` to `[]`.
4. **Loops (for)** over `let i = 0; i < 4; i += 1`:
   1. Calls `parts.push(( try Random.nextIntBetween(0, 0x100000000)).toString(16).padStart(8, "0"))`.
5. Returns result of: Calls `parts.join("")`.

<details>
<summary>Details & Provenance (`server.vibe:L80-L88`, status: explained)</summary>

- Raw Effect type: `Effect<any, never, never>`
- Source span: `examples/fullstack/src/server.vibe:80-88` (offsets `3591..3930`, hash `736b53acf862`)

</details>

### `kept` (effect_function)

- **Author intent (comment):** spec/server.md, "Story: A to-do keeps its id for ever"
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Provides `unknown` (requires `unknown`); may fail with `unknown`

**Execution sequence:**
1. Returns result of: Calls `Layer.effect(Machine, ()=> { return $gen(function* () { const fs = try FileSystem.FileS…`.

<details>
<summary>Details & Provenance (`server.vibe:L91-L150`, status: explained)</summary>

- Raw Effect type: `Layer.Layer<unknown, unknown, unknown>`
- Source span: `examples/fullstack/src/server.vibe:91-150` (offsets `3990..6143`, hash `8f595ca5bbab`)

</details>

### `server` (exported effect_function)

- **Inputs:** `web: string`, `listener: ReturnType<typeof listening>`, `file: string`
- **Contract (declared/inferred):** Provides `any` (requires `any`); may fail with `any`

**Execution sequence:**
1. Stores as `app`: Calls `Layer.mergeAll(Api, HttpStaticServer.layer({ root: web }))`.
2. Returns result of: Calls `Layer.provideMerge(HttpRouter.serve(app, { disableLogger: true, disableListenLog: true …`.

<details>
<summary>Details & Provenance (`server.vibe:L152-L155`, status: explained)</summary>

- Raw Effect type: `Layer.Layer<any, any, any>`
- Source span: `examples/fullstack/src/server.vibe:152-155` (offsets `6145..6453`, hash `eac700312c4a`)

</details>
