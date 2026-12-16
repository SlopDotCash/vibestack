# durable.vibe

*Source: [examples/assistant/src/durable.vibe](../../../../examples/assistant/src/durable.vibe) · VibeLang · rev `1eca63c55776`*

## Behavior

### `randomHex16()`

- Runs `Effect.serviceOption(SecureRandom.SecureRandom)` (as `secure`).
- If `Option.isSome(secure)`, runs `secure.value.uuidV4()`.
- Computes `parts` as `[]`.
- **For let i = 0; i < 4; i += 1:**
  - Calls `parts.push(( try Random.nextIntBetween(0, 0x100000000)).toString(16).padStart(8, "0"))`.
- Returns the result of `parts.join("")`.

*Source: [durable.vibe:23–31](../../../../examples/assistant/src/durable.vibe#L23-L31)*

### `opened(file)`

*Takes `file: string`.*

- Gets the `FileSystem.FileSystem` service (as `fs`).
- Gets the `Path.Path` service (as `path`).
- Calls `path.dirname(file)` (as `dir`).
- Calls `path.basename(file)` (as `base`).
- Computes `cached` as `undefined`.
- Helper **`save(state)`:**
  - Runs `Effect.try(() => JSON.stringify(state))` (as `raw`).
  - Returns if `cached` is present and `cached.raw` is `raw`.
  - Calls `encoder.encode(raw)` (as `encoded`).
  - **For let attempt = 0; attempt < 8; attempt += 1:**
    - Calls `path.join(dir, `.${base}.${ try randomHex16()}.tmp`)` (as `temporary`).
    - Computes `created` as `false`.
    - Computes `renamed` as `false`.
    - **Tries the following:**
      - **Within a managed resource scope** (scoped resource lifetime):
        - Runs `Effect.addFinalizer(() => created && !renamed ? Effect.ignore(fs.remove(temporary)) : E…`.
        - **Within a managed resource scope** (scoped resource lifetime):
          - Runs `fs.open(temporary, { flag: "wx", mode: 0o600 })` (as `temp`).
          - Updates `created = true`.
          - Runs `temp.writeAll(encoded)`.
          - Runs `temp.sync`.
        - Runs `fs.rename(temporary, file)`.
        - Updates `renamed = true`.
        - **Tries the following:**
          - **Within a managed resource scope** (scoped resource lifetime):
            - Runs `( try fs.open(dir)).sync`.
          **On failure:** returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
        - Returns `true`.
      **If `PlatformError` occurs:** returns `error.reason._tag === "AlreadyExists" && attempt < 7 ? Effect.succee…`.
    - **If** `done`:
      - Updates `cached = { raw, state }`.
      - Returns.
- Helper **`load()`:**
  - **If** `!( try fs.exists(file))`:
    - Updates `cached = undefined`.
    - Returns `initial`.
  - Runs `fs.readFileString(file)` (as `text`).
  - Returns `cached.state` if `cached` is present and `cached.raw` is `text`.
  - Runs `mapError(flatMap(Effect.try(() => JSON.parse(text)), decodeState), () => new NotAState(…` (as `state`).
  - Updates `cached = { raw: text, state }`.
  - Returns `state`.
- Runs `save(( (yield* $run($try(apply( try load(), { type: "restart" }, sentBy("World")))))).s…`.
- Runs `machineOver(load, (next) => orDie(save(next)))`.

*Source: [durable.vibe:33–83](../../../../examples/assistant/src/durable.vibe#L33-L83)*

### `durable(file)`

`opened(file)` as the Machine service.

*Takes `file: string`.*

Returns the result of `Layer.effect(Machine, opened(file))`.

*Source: [durable.vibe:86–88](../../../../examples/assistant/src/durable.vibe#L86-L88)*
