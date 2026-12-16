# durable.vibe

*Source: [examples/assistant/src/durable.vibe](../../../../examples/assistant/src/durable.vibe) · VibeLang · rev `1eca63c55776`*

## Behavior

### `randomHex16()`

- Runs `Effect.serviceOption(SecureRandom.SecureRandom)`.
- If `Option.isSome(secure)`, runs `secure.value.uuidV4()`.
- Sets the parts to an empty list.
- For let i = 0; i < 4; i += 1:
  - Appends `( try Random.nextIntBetween(0, 0x100000000)).toString(16).p…` to the parts.
- Delegates to `parts.join("")`.

*Source: [durable.vibe:23–31](../../../../examples/assistant/src/durable.vibe#L23-L31)*

### `opened(file)`

*Takes `file` (`string`).*

- Obtains the `FileSystem.FileSystem` service.
- Obtains the `Path.Path` service.
- Calls `path.dirname(file)`.
- Calls `path.basename(file)`.
- Sets the cached to nothing (`undefined`).
- Helper **`save(state)`:**
  - Runs `Effect.try(() => JSON.stringify(state))`.
  - Returns if the cached is set and the cached's raw is the raw.
  - Calls `encoder.encode(raw)`.
  - For let attempt = 0; attempt < 8; attempt += 1:
    - Calls `path.join(dir, `.${base}.${ try randomHex16()}.tmp`)`.
    - Sets the created to false.
    - Sets the renamed to false.
    - Tries the following:
      - Within a managed resource scope (scoped resource lifetime):
        - Runs `Effect.addFinalizer(() => created && !renamed ? Effect.ignore(fs.remove(temporary)) : E…`.
        - Within a managed resource scope (scoped resource lifetime):
          - Runs `fs.open(temporary, { flag: "wx", mode: 0o600 })`.
          - Updates the created to true.
          - Runs `temp.writeAll(encoded)`.
          - Runs `temp.sync`.
        - Runs `fs.rename(temporary, file)`.
        - Updates the renamed to true.
        - Tries the following:
          - Within a managed resource scope (scoped resource lifetime):
            - Runs `( try fs.open(dir)).sync`.
          On failure: returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.
        - Returns true.
      If `PlatformError` occurs: returns `error.reason._tag === "AlreadyExists" && attempt < 7 ? Effect.succee…`.
    - When the done exists:
      - Updates the cached to `raw` and `state`.
      - Returns.
- Helper **`load()`:**
  - When `!( try fs.exists(file))`:
    - Updates the cached to nothing (`undefined`).
    - Returns the initial.
  - Runs `fs.readFileString(file)`.
  - Returns the cached's state if the cached is set and the cached's raw is the text.
  - Runs `mapError(flatMap(Effect.try(() => JSON.parse(text)), decodeState), () => new NotAState(…`.
  - Updates the cached to `{ raw: text, state }`.
  - Returns the state.
- Runs `save(( (yield* $run($try(apply( try load(), { type: "restart" }, sentBy("World")))))).s…`.
- Runs `machineOver(load, (next) => orDie(save(next)))`.

*Source: [durable.vibe:33–83](../../../../examples/assistant/src/durable.vibe#L33-L83)*

### `durable(file)`

`opened(file)` as the Machine service.

*Takes `file` (`string`).*

Delegates to `Layer.effect(Machine, opened(file))`.

*Source: [durable.vibe:86–88](../../../../examples/assistant/src/durable.vibe#L86-L88)*
