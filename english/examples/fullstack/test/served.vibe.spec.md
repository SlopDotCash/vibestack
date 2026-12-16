# Module Specification: `served.vibe`

- **Source:** `examples/fullstack/test/served.vibe` (VibeLang (`.vibe` pre-lowering), rev `4b310d095fcd`)
- **Coverage:** 10 explained · 0 partial · 0 opaque (10 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export service | `ServerControl` | `stallNextEvent(): void!!`; `dropConnections(): void!!` | `served.vibe:L39-L42` |

## Behaviors

### `node.makeControl` (exported module_function)

- **Inputs:** `eventsPath: string`
- **Contract (declared/inferred):** Returns `ControlHandle`

**Execution sequence:**
1. Sets `instance` to `undefined`.
2. Sets `stallEvent` to `false`.
3. **Implements service methods:**
   **Method** `create()`:
      1. Mutates state: stallEvent = false.
      2. Mutates state: instance = createServer().
      3. Stores as `emit`: Calls `instance.emit.bind(instance)`.
      4. Mutates state: instance.emit = ((event: string, ...args: unknown[]) => { if (event === "re….
      5. Returns `instance`.
   **Method** `stallNextEvent()`:
      1. Mutates state: stallEvent = true.
   **Method** `dropConnections()`:
      1. Calls `instance?.closeAllConnections()`.

<details>
<summary>Details & Provenance (`served.vibe:L15-L35`, status: explained)</summary>

- Raw return type: `ControlHandle`
- Source span: `examples/fullstack/test/served.vibe:15-35` (offsets `595..1316`, hash `5662e6afd804`)

</details>

### `stallNextEvent` (exported effect_function)

- **Contract (declared/inferred):** Returns `any`; no typed Effect failures

**Execution sequence:**
1. Returns result of: Acquires service `ServerControl` and runs `ServerControl.stallNextEvent()`.

<details>
<summary>Details & Provenance (`served.vibe:L44-L46`, status: explained)</summary>

- Raw Effect type: `Effect<any, never, never>`
- Source span: `examples/fullstack/test/served.vibe:44-46` (offsets `1442..1535`, hash `a79c91e23c8c`)

</details>

### `dropConnections` (exported effect_function)

- **Contract (declared/inferred):** Returns `any`; no typed Effect failures

**Execution sequence:**
1. Returns result of: Acquires service `ServerControl` and runs `ServerControl.dropConnections()`.

<details>
<summary>Details & Provenance (`served.vibe:L48-L50`, status: explained)</summary>

- Raw Effect type: `Effect<any, never, never>`
- Source span: `examples/fullstack/test/served.vibe:48-50` (offsets `1537..1632`, hash `06dea85c7e28`)

</details>

### `served` (exported effect_function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Provides `unknown` (requires `unknown`); may fail with `unknown`

**Execution sequence:**
1. Returns result of: Calls `Layer.fresh(Layer.unwrap(()=> { return $gen(function* () { const handle = makeControl(e…`.

<details>
<summary>Details & Provenance (`served.vibe:L52-L65`, status: explained)</summary>

- Raw Effect type: `Layer.Layer<unknown, unknown, unknown>`
- Source span: `examples/fullstack/test/served.vibe:52-65` (offsets `1634..2174`, hash `d200b9fd0e1a`)

</details>

### `Served` (exported layer)

- **Contract (declared/inferred):** Provides `unknown` (requires `any`); may fail with `any`

**Execution sequence:**
1. **Provides dependencies** `NodeServices.layer` to:
   1. Calls `Layer.unwrap(()=> { return $gen(function* () { const dir = (yield* $run($try((try FileS…`.

<details>
<summary>Details & Provenance (`served.vibe:L67-L70`, status: explained)</summary>

- Raw Effect type: `Layer.Layer<unknown, any, any>`
- Source span: `examples/fullstack/test/served.vibe:67-70` (offsets `2176..2386`, hash `66018db8ffcc`)

</details>

### `send` (exported effect_function)

- **Inputs:** `body: string`, `type: string`
- **Contract (declared/inferred):** Returns `any`; no typed Effect failures

**Execution sequence:**
1. Returns result of: Runs `HttpClient.execute(HttpClientRequest.bodyText(HttpClientRequest.post(eventsRoute.instan…`.

<details>
<summary>Details & Provenance (`served.vibe:L72-L74`, status: explained)</summary>

- Raw Effect type: `Effect<any, never, never>`
- Source span: `examples/fullstack/test/served.vibe:72-74` (offsets `2388..2583`, hash `015e1145156e`)

</details>

### `post` (exported effect_function)

- **Inputs:** `body: unknown`
- **Contract (declared/inferred):** Returns `{ status: any; body: Answer; }`; no typed Effect failures

**Execution sequence:**
1. Stores as `response`: Runs `send( (yield* $run($try(Effect.try(() => JSON.stringify(body))))))`.
2. Returns `{ status: response.status, body: (try response.json) as unknown as Answer }`.

<details>
<summary>Details & Provenance (`served.vibe:L76-L79`, status: explained)</summary>

- Raw Effect type: `Effect<{ status: any; body: Answer; }, never, never>`
- Source span: `examples/fullstack/test/served.vibe:76-79` (offsets `2585..2788`, hash `c702c4212b2d`)

</details>

### `savedIn` (exported effect_function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `Server`; no typed Effect failures

**Execution sequence:**
1. Stores as `fs`: Acquires service `FileSystem.FileSystem`.
2. **If** `!( try fs.exists(file))`:
   1. Returns `{ todos: [], version: 0, log: [] }`.
3. Stores as `text`: Runs `fs.readFileString(file)`.
4. Returns result of: Runs `Effect.try(() => JSON.parse(text))`.

<details>
<summary>Details & Provenance (`served.vibe:L81-L86`, status: explained)</summary>

- Raw Effect type: `Effect<Server, never, never>`
- Source span: `examples/fullstack/test/served.vibe:81-86` (offsets `2790..3062`, hash `0e652dff772a`)

</details>

### `outcome` (exported effect_function)

- **Inputs:** `file: string`, `raw: unknown`
- **Contract (declared/inferred):** Returns `any`; no typed Effect failures

**Execution sequence:**
1. Stores as `body`: Runs `Effect.try(() => JSON.stringify(raw))`.
2. Sets `before` to `( try savedIn(file)).log.length`.
3. Stores as `response`: Runs `send(body)`.
4. **If** `response.status === 400`:
   1. Returns `"refused"`.
5. **If** `response.status !== 200`:
   1. Returns result of: Runs `die(new Error(`POST ${eventsRoute.instance.path} answered ${response.status}`))`.
6. Stores as `{ ok }`: Runs `response.json`.
7. Stores as `{ client, seq, op }`: Runs `orDie(decodeEvent( (yield* $run($try(Effect.try(() => JSON.parse(body)))))))`.
8. Stores as `saved`: Runs `savedIn(file)`.
9. Stores as `logged`: Calls `acceptedAs(saved, client, seq, op)`.
10. **If** `ok !== logged`:
   1. Returns result of: Runs `die(new Error(`POST ${eventsRoute.instance.path} answered ok: ${ok}, but the log says $…`.
11. Returns `saved.log.length > before ? "accepted" as const : "refused" as const`.

<details>
<summary>Details & Provenance (`served.vibe:L88-L100`, status: explained)</summary>

- Raw Effect type: `Effect<any, never, never>`
- Source span: `examples/fullstack/test/served.vibe:88-100` (offsets `3064..3890`, hash `b0b98231a20d`)

</details>
