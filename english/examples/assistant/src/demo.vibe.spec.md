# demo.vibe

*Source: [examples/assistant/src/demo.vibe](../../../../examples/assistant/src/demo.vibe) · VibeLang · rev `3b916299fd18`*

## Behavior

### `toJson(value)`

*Takes `value`; returns `string`.*

- Tries to returns the result of `JSON.stringify(value)`; if that fails, returns `"null"`.

*Source: [demo.vibe:8](../../../../examples/assistant/src/demo.vibe#L8)*

### `why(refusal)`

*Takes `refusal` (`Refusal`).*

- **When `refusal` is `Rejected`**, returns ``the rules refuse ${toJson(refusal.event)} from the ${refusal.by}``.
- **When `refusal` is `NotAnEvent`**, returns ``${toJson(refusal.input)} is not an event``.
- **When `refusal` is `NoAnswer`**, returns ``no answer from the ${refusal.from}``.

*Source: [demo.vibe:10–16](../../../../examples/assistant/src/demo.vibe#L10-L16)*

### `shown(carried)`

*Takes `carried` (`T.Effect`).*

Reads `void carried.tag`, returns ``said "${carried.text}"`` if `carried.tag` is "Said", returns ``typed the card into the ${carried.page} page`` if `carried.tag` is "Filled", and returns ``paid ${carried.amount} on the ${carried.page} page`` if `carried.tag` is "Submitted".

*Source: [demo.vibe:18–24](../../../../examples/assistant/src/demo.vibe#L18-L24)*

### `say(said)`

*Takes `said` (`Said`).*

- **Tries the following:**
  - Runs `hear(said)` (as `{ state, refused }`).
  - Returns `[`✓ ${said.padEnd(8)} ${state.phase}, bill ${toJson(state.bill)}`, ...refused.map((refusa…`.
  **On failure:** returns `[`✗ ${said.padEnd(8)} ${why(error)}`]`.
- Logs `lines.join("\n")`.

*Source: [demo.vibe:26–34](../../../../examples/assistant/src/demo.vibe#L26-L34)*

### `main()`

Sets `scene` to `{ page: "Genuine", bills: [5], done: [], receipts: new Set() }`, runs `Effect.provide([machine(), scriptedWorld(scene), scriptedModel(["Lookup", "Review", "Fi…`, and logs ``the program ${scene.done.map(shown).jo…`.

*Source: [demo.vibe:34–43](../../../../examples/assistant/src/demo.vibe#L34-L43)*

### `(module top-level)`

Calls `NodeRuntime.runMain(main())`.

*Source: [demo.vibe:43](../../../../examples/assistant/src/demo.vibe#L43)*
