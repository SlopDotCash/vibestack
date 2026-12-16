# greeter.vibe

*Source: [template/apps/app/src/greeter.vibe](../../../../../template/apps/app/src/greeter.vibe) · VibeLang · rev `091ae4b167c4`*

## Behavior

### `greeter`

The greeter, kept under "greeter".

Calls `stored("greeter")` (as `greeter`).

*Source: [greeter.vibe:8](../../../../../template/apps/app/src/greeter.vibe#L8)*

### `typed(input)`

An event typed into the page; like any input, it is decoded before the rules see it.

*Takes `input`.*

Gets the `Machine` service (as `machine`), then runs `machine.receive(input, arrived("Typed"))`.

*Source: [greeter.vibe:11–14](../../../../../template/apps/app/src/greeter.vibe#L11-L14)*

### `linked(input)`

An event from the link the page was opened with (link.ts).

*Takes `input`.*

Gets the `Machine` service (as `machine`), then runs `machine.receive(input, arrived("Linked"))`.

*Source: [greeter.vibe:17–20](../../../../../template/apps/app/src/greeter.vibe#L17-L20)*
