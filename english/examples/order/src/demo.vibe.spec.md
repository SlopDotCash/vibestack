# demo.vibe

*Source: [examples/order/src/demo.vibe](../../../../examples/order/src/demo.vibe) · VibeLang · rev `b810d4cd3e97`*

## Behavior

### `events`

| type | qty | amount |
| :--- | :--- | :--- |
| "submit" | — | — |
| "addItem" | 2 | — |
| "submit" | — | — |
| "pay" | — | 4 |
| "pay" | — | 7 |
| "pay" | — | 6 |
| "cancel" | — | — |

*Source: [demo.vibe:8–16](../../../../examples/order/src/demo.vibe#L8-L16)*

### `repeatText(s, n)`

*Takes `s` (text) and `n` (number); returns text.*

- Tries to delegates to `s.repeat(n)`; if that fails, returns "".

*Source: [demo.vibe:18](../../../../examples/order/src/demo.vibe#L18)*

### `paidBar(o)`

*Takes `o` (`Order`); returns text.*

Sets the filled to `Math.round((10 * o.paid) / o.due)` when `o.due`, otherwise 0, then returns ``${repeatText("█", filled)}${repeatText("░", 10 - filled)} ${o.paid}/${o.due}``.

*Source: [demo.vibe:20–23](../../../../examples/order/src/demo.vibe#L20-L23)*

### `main()`

Runs `Effect.provide(OrderBookMemory)($gen(function* () { for (const { type, ...carried } of …`.

*Source: [demo.vibe:1–42](../../../../examples/order/src/demo.vibe#L1-L42)*

### `(module top-level)`

Calls `NodeRuntime.runMain(main())`.

*Source: [demo.vibe:42](../../../../examples/order/src/demo.vibe#L42)*
