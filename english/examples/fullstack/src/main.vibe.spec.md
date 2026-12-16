# Module Specification: `main.vibe`

- **Source:** `examples/fullstack/src/main.vibe` (VibeLang (`.vibe` pre-lowering), rev `60e09e57f35d`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Behaviors

### `env.requestedPort` (exported module_function)

- **Contract (declared/inferred):** Returns `number | undefined`

**Execution sequence:**
1. Sets `raw` to `process.env.PORT`.
2. **If** `raw === undefined || raw === ""`:
   1. Returns `undefined`.
3. Stores as `parsed`: Calls `Number(raw)`.
4. Returns `Number.isInteger(parsed) && parsed >= 0 && parsed <= 65535 ? parsed : undefined`.

<details>
<summary>Details & Provenance (`main.vibe:L8-L13`, status: explained)</summary>

- Raw return type: `number | undefined`
- Source span: `examples/fullstack/src/main.vibe:8-13` (offsets `277..547`, hash `8fff7dfe6976`)

</details>

### `main` (effect_function)

- **Contract (declared/inferred):** Returns `void`; may fail with `any`; requires `any`

**Execution sequence:**
1. Stores as `path`: Acquires service `Path.Path`.
2. Stores as `web`: Runs `path.fromFileUrl(new URL("../web", import.meta.url))`.
3. Stores as `list`: Runs `path.fromFileUrl(new URL("../todos.json", import.meta.url))`.
4. Stores as `port`: Calls `requestedPort()`.
5. Sets `listener` to `port !== undefined ? listening(port) : Layer.catchTag(listening(3000), "ServeError"…`.
6. Runs `Effect.provide(server(web, listener, list))($gen(function* () { const { address } = try…`.

<details>
<summary>Details & Provenance (`main.vibe:L17-L28`, status: explained)</summary>

- Raw Effect type: `Effect<void, any, any>`
- Source span: `examples/fullstack/src/main.vibe:17-28` (offsets `592..1132`, hash `31bf144ca557`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `NodeRuntime.runMain(Effect.provide(main(), NodeServices.layer))`.

<details>
<summary>Details & Provenance (`main.vibe:L30`, status: explained)</summary>

- Source span: `examples/fullstack/src/main.vibe:30-30` (offsets `1134..1197`, hash `d3bf4df37e0d`)

</details>
