# greeter.vibe

*Source: [template/apps/app/src/greeter.vibe](../../../../../template/apps/app/src/greeter.vibe) · VibeLang · rev `091ae4b167c4`*

This file is the shell for the "Say hello" story in `spec/app/index.md`. It holds the greeter's state in whatever `KeyValueStore` the program provides (in `main.tsx`, that is `localStorage`). It also exposes the two ways input reaches the greeter's `Machine`.

Each input is tagged with a sender that records where the page read it: typed into the page, or taken from the link. The sender never comes from the input's own contents, so a payload cannot claim to have come from somewhere else.

## Behavior

### `greeter`

The greeter's state, persisted under the key `"greeter"` with `stored("greeter")`.

*Source: [greeter.vibe:8](../../../../../template/apps/app/src/greeter.vibe#L8)*

### `typed(input)`

Handles an event typed into the page. It takes an untyped `input` and passes it to the `Machine` service with the sender `arrived("Typed")`. Like every input, the machine decodes it before any rule sees it.

The function returns whatever `machine.receive` returns. If the `Machine` service can't be obtained, or if `receive` fails (for example, because the input doesn't decode), the error goes straight to the caller.

*Source: [greeter.vibe:11–14](../../../../../template/apps/app/src/greeter.vibe#L11-L14)*

### `linked(input)`

Handles an event from the link the page was opened with (see `link.ts`). It works exactly like `typed`, except the input is tagged with the sender `arrived("Linked")`. The machine decodes it in the same way, returns the same result and passes failures to the caller in the same way.

*Source: [greeter.vibe:17–20](../../../../../template/apps/app/src/greeter.vibe#L17-L20)*
