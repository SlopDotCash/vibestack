# app.vibe

*Source: [examples/order/src/app.vibe](../../../../examples/order/src/app.vibe) · VibeLang · rev `74208954e8a0`*

## Types & Contracts

- **`OrderBook`** *(service)* — An event-sourced order book. Only events the rules allow are ever stored. (`get(id: string): Order!!`; `dispatch(id: string, input: unknown, by: Sender<Role>): Order!(NotAnEvent | Rejected)`; `send<E extends Event>(id: string, event: E, by: Sender<(typeof admits)[E["type"]][numbe…`; `balance(id: string): number!!`) · [app.vibe:19–30](../../../../examples/order/src/app.vibe#L19-L30)

## Behavior

### `ledger.replay(log)`

src/ledger.ts stays TypeScript, where `pnpm check` proves its contracts. What it throws is said here, as gen/index.effect.vibe says it of the generated module: nothing but the defect of a number past 2^53.

*Takes `log` (`L.Sent[]`); returns `Order`.*

Returns the result of `L.replay(log)`.

*Source: [app.vibe:11](../../../../examples/order/src/app.vibe#L11)*

### `ledger.balance(order)`

src/ledger.ts stays TypeScript, where `pnpm check` proves its contracts. What it throws is said here, as gen/index.effect.vibe says it of the generated module: nothing but the defect of a number past 2^53.

*Takes `order` (`Order`); returns `number`.*

Returns the result of `L.balance(order)`.

*Source: [app.vibe:13](../../../../examples/order/src/app.vibe#L13)*

### `OrderBookMemory`

- Calls `replay([])` (as `empty`).
- Runs `SynchronizedRef.make(HashMap.empty<string, { readonly order: Order; readonly log: Sent[…` (as `orders`).
- Sets `entry` to `(all: HashMap.HashMap<string, { readonly order: Order; readonly log: Sent[] }>, id:…`.
- Helper **`get(id)`** — Returns `entry( try SynchronizedRef.get(orders), id).order`.
- Helper **`send(id, event, by)`:**
  - **Atomically updates `orders`:**
    - Calls `entry(all, id)` (as `current`).
    - Runs `apply(current.order, event, by)` (as `order`).
    - Returns `[order, HashMap.set(all, id, { order, log: [...current.log, { event, by }] })]`.
- **`dispatch(id, input, by)`** — Runs `send(id, try decodeEvent(input), by)`.
- **`balance(id)`** — Returns the result of `balance( try get(id))`.

*Source: [app.vibe:32–51](../../../../examples/order/src/app.vibe#L32-L51)*

### `reason(error)`

Why the book did not take an input, for the person who sent it.

*Takes `error` (`NotAnEvent | Rejected`); returns `string`.*

- **When `error` is `NotAnEvent`**, returns `"not a well-formed event"`.
- **When `error` is `Rejected`**, returns ``${error.event.type} is not allowed for a ${error.state.status} order``.

*Source: [app.vibe:54–59](../../../../examples/order/src/app.vibe#L54-L59)*
