# demo.vibe

*Source: [examples/assistant/src/demo.vibe](../../../../examples/assistant/src/demo.vibe) · VibeLang · rev `3b916299fd18`*

## Overview

```mermaid
flowchart LR
    say["say"]
    why["why"]
    main["main"]
    shown["shown"]
    say --> why
    main --> shown
```

## Behavior

### `toJson(value)`

*Takes `value`; returns text.*

- Tries to serializes `value` to JSON; if that fails, returns "null".

*Source: [demo.vibe:8](../../../../examples/assistant/src/demo.vibe#L8)*

### `why(refusal)`

*Takes `refusal` (`Refusal`).*

```mermaid
flowchart TD
    s1(["why"])
    s2["void refusal"]
    s1 --> s2
    s3{"the refusal is a Rejected?"}
    s2 --> s3
    s4["Return the rules refuse ${toJson(refusal.ev…"]
    s3 -- "Yes" --> s4
    s5{"the refusal is a NotAnEvent?"}
    s3 --> s5
    s6["Return ${toJson(refusal.input)} is not an e…"]
    s5 -- "Yes" --> s6
    s7{"the refusal is a NoAnswer?"}
    s5 --> s7
    s8["Return no answer from the ${refusal.from}"]
    s7 -- "Yes" --> s8
```

- When the refusal is `Rejected`, returns ``the rules refuse ${toJson(refusal.event)} from the ${refusal.by}``.
- When the refusal is `NotAnEvent`, returns ``${toJson(refusal.input)} is not an event``.
- When the refusal is `NoAnswer`, returns ``no answer from the ${refusal.from}``.

*Source: [demo.vibe:10–16](../../../../examples/assistant/src/demo.vibe#L10-L16)*

### `shown(carried)`

*Takes `carried` (`T.Effect`).*

```mermaid
flowchart TD
    s1(["shown"])
    s2["void carried.tag"]
    s1 --> s2
    s3{"the carried's tag is Said?"}
    s2 --> s3
    s4["Return said ${carried.text}"]
    s3 -- "Yes" --> s4
    s5{"the carried's tag is Filled?"}
    s3 --> s5
    s6["Return typed the card into the ${carried.pa…"]
    s5 -- "Yes" --> s6
    s7{"the carried's tag is Submitted?"}
    s5 --> s7
    s8["Return paid ${carried.amount} on the ${carr…"]
    s7 -- "Yes" --> s8
```

Returns ``said "${carried.text}"`` if the carried's tag is "Said", returns ``typed the card into the ${carried.page} page`` if the carried's tag is "Filled", and returns ``paid ${carried.amount} on the ${carried.page} page`` if the carried's tag is "Submitted".

*Source: [demo.vibe:18–24](../../../../examples/assistant/src/demo.vibe#L18-L24)*

### `say(said)`

*Takes `said` (`Said`).*

- Tries the following:
  - Runs `hear(said)`.
  - Returns `[`✓ ${said.padEnd(8)} ${state.phase}, bill ${toJson(state.bill)}`, ...refused.map((refusa…`.
  On failure: returns `[`✗ ${said.padEnd(8)} ${why(error)}`]`.
- Logs `lines.join("\n")`.

*Source: [demo.vibe:26–34](../../../../examples/assistant/src/demo.vibe#L26-L34)*

### `main()`

Sets the scene to an object containing `page`, `bills`, `done`, and `receipts`, runs `Effect.provide([machine(), scriptedWorld(scene), scriptedModel(["Lookup", "Review", "Fi…`, and logs ``the program ${scene.done.map(shown).jo…`.

*Source: [demo.vibe:34–43](../../../../examples/assistant/src/demo.vibe#L34-L43)*

### `(module top-level)`

Calls `NodeRuntime.runMain(main())`.

*Source: [demo.vibe:43](../../../../examples/assistant/src/demo.vibe#L43)*
