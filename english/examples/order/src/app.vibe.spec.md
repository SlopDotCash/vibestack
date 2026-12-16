# app.vibe

*Source: [examples/order/src/app.vibe](../../../../examples/order/src/app.vibe) · VibeLang · rev `74208954e8a0`*

## Data Shapes & Contracts

### Services

| Service | Purpose / Operations | Source |
| :--- | :--- | :--- |
| **`OrderBook`** | An event-sourced order book. Only events the rules allow are ever stored. — `get(id: string): Order!!`; `dispatch(id: string, input: unknown, by: Sender<Role>): Order!(NotAnEvent \| Rejected)`; `send<E extends Event>(id: string, event: E, by: Sender<(typeof admits)[E["type"]][numbe…`; `balance(id: string): number!!` | [app.vibe:19–30](../../../../examples/order/src/app.vibe#L19-L30) |

## Behavior

### `ledger.replay(log)`

src/ledger.ts stays TypeScript, where `pnpm check` proves its contracts. What it throws is said here, as gen/index.effect.vibe says it of the generated module: nothing but the defect of a number past 2^53.

*Takes `log` (list of `L.Sent`); returns `Order`.*

Delegates to `L.replay(log)`.

*Source: [app.vibe:11](../../../../examples/order/src/app.vibe#L11)*

### `ledger.balance(order)`

src/ledger.ts stays TypeScript, where `pnpm check` proves its contracts. What it throws is said here, as gen/index.effect.vibe says it of the generated module: nothing but the defect of a number past 2^53.

*Takes `order` (`Order`); returns number.*

Delegates to `L.balance(order)`.

*Source: [app.vibe:13](../../../../examples/order/src/app.vibe#L13)*

### `OrderBookMemory`

- Calls `replay([])`.
- Runs `SynchronizedRef.make(HashMap.empty<string, { readonly order: Order; readonly log: Sent[…`.
- Helper **`entry(all, id)`** — Delegates to `Option.getOrElse(HashMap.get(all, id), () => ({ order: empty, log: [] as Sent[] }))`.
- Helper **`get(id)`** — Returns `entry( try SynchronizedRef.get(orders), id).order`.
- Helper **`send(id, event, by)`:**
  - Atomically updates `orders`:
    - Calls `entry(all, id)`.
    - Runs `apply(current.order, event, by)`.
    - Returns `[order, HashMap.set(all, id, { order, log: [...current.log, { event, by }] })]`.
- **`dispatch(id, input, by)`** — Runs `send(id, try decodeEvent(input), by)`.
- **`balance(id)`** — Delegates to `balance( try get(id))`.

*Source: [app.vibe:32–51](../../../../examples/order/src/app.vibe#L32-L51)*

### `reason(error)`

Why the book did not take an input, for the person who sent it.

*Takes `error` (`NotAnEvent` or `Rejected`); returns text.*

- When the error is `NotAnEvent`, returns "not a well-formed event".
- When the error is `Rejected`, returns ``${error.event.type} is not allowed for a ${error.state.status} order``.

*Source: [app.vibe:54–59](../../../../examples/order/src/app.vibe#L54-L59)*
