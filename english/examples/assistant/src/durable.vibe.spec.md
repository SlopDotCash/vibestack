# Module Specification: `durable.vibe`

- **Source:** `examples/assistant/src/durable.vibe` (VibeLang (`.vibe` pre-lowering), rev `1eca63c55776`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Behaviors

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
<summary>Details & Provenance (`durable.vibe:L23-L31`, status: explained)</summary>

- Raw Effect type: `Effect<any, never, never>`
- Source span: `examples/assistant/src/durable.vibe:23-31` (offsets `1436..1775`, hash `736b53acf862`)

</details>

### `opened` (exported effect_function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `any`; no typed Effect failures

**Execution sequence:**
1. Stores as `fs`: Acquires service `FileSystem.FileSystem`.
2. Stores as `path`: Acquires service `Path.Path`.
3. Stores as `dir`: Calls `path.dirname(file)`.
4. Stores as `base`: Calls `path.basename(file)`.
5. Sets `cached` to `undefined`.
6. **Defines helper** `save(state)`:
   1. Stores as `raw`: Runs `Effect.try(() => JSON.stringify(state))`.
   2. **If** `cached !== undefined && cached.raw === raw`:
      1. Returns `void`.
   3. Stores as `encoded`: Calls `encoder.encode(raw)`.
   4. **Loops (for)** over `let attempt = 0; attempt < 8; attempt += 1`:
      1. Stores as `temporary`: Calls `path.join(dir, `.${base}.${ try randomHex16()}.tmp`)`.
      2. Sets `created` to `false`.
      3. Sets `renamed` to `false`.
      4. Stores as `done`: **Runs protected scope** with failure handling:
         1. **Resource scope (scoped)**: scoped resource lifetime.
            1. Runs `Effect.addFinalizer(() => created && !renamed ? Effect.ignore(fs.remove(temporary)) : E…`.
            2. **Resource scope (scoped)**: scoped resource lifetime.
               1. Stores as `temp`: Runs `fs.open(temporary, { flag: "wx", mode: 0o600 })`.
               2. Mutates state: created = true.
               3. Runs `temp.writeAll(encoded)`.
               4. Runs `temp.sync`.
            3. Runs `fs.rename(temporary, file)`.
            4. Mutates state: renamed = true.
            5. **Runs protected scope** with failure handling:
               1. **Resource scope (scoped)**: scoped resource lifetime.
                  1. Runs `( try fs.open(dir)).sync`.
               **On failure** (`any failure`): handles via `($catchError => Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
            6. Returns `true`.
         **On failure** (`PlatformError`): handles via `(error) => error.reason._tag === "AlreadyExists" && attempt < 7 ? Effect.succee…`.
      5. **If** `done`:
         1. Mutates state: cached = { raw, state }.
         2. Returns `void`.
7. **Defines helper** `load()`:
   1. **If** `!( try fs.exists(file))`:
      1. Mutates state: cached = undefined.
      2. Returns `initial`.
   2. Stores as `text`: Runs `fs.readFileString(file)`.
   3. **If** `cached !== undefined && cached.raw === text`:
      1. Returns `cached.state`.
   4. Stores as `state`: Runs `mapError(flatMap(Effect.try(() => JSON.parse(text)), decodeState), () => new NotAState(…`.
   5. Mutates state: cached = { raw: text, state }.
   6. Returns `state`.
8. Runs `save(( (yield* $run($try(apply( try load(), { type: "restart" }, sentBy("World")))))).s…`.
9. Returns result of: Runs `machineOver(load, (next) => orDie(save(next)))`.

<details>
<summary>Details & Provenance (`durable.vibe:L33-L83`, status: explained)</summary>

- Raw Effect type: `Effect<any, never, never>`
- Source span: `examples/assistant/src/durable.vibe:33-83` (offsets `1777..3772`, hash `349f379c0d86`)

</details>

### `durable` (exported effect_function)

- **Author intent (jsdoc):** `opened(file)` as the Machine service.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Provides `unknown`

**Execution sequence:**
1. Returns result of: Calls `Layer.effect(Machine, opened(file))`.

<details>
<summary>Details & Provenance (`durable.vibe:L86-L88`, status: explained)</summary>

- Raw Effect type: `Layer.Layer<unknown, never, never>`
- Source span: `examples/assistant/src/durable.vibe:86-88` (offsets `3820..3906`, hash `cc7d54e6c6cb`)

</details>
