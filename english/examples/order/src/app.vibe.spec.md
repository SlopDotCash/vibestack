# app.vibe

*Source: [examples/order/src/app.vibe](../../../../examples/order/src/app.vibe) · VibeLang · rev `74208954e8a0`*

## Types & Contracts

- **`OrderBook`** *(service)*: an event-sourced order book that stores only the events the rules allow. · [app.vibe:19–30](../../../../examples/order/src/app.vibe#L19-L30)
  - `get(id: string): Order!!` returns the current state of an order. It has no expected failure.
  - `dispatch(id: string, input: unknown, by: Sender<Role>): Order!(NotAnEvent | Rejected)` accepts raw input, which may come straight from the network. The input is decoded into an event before the rules see it. `by` identifies the sender from how they signed in (`src/sign-in.auth.vibe`). It never comes from the input itself (see spec/index.md, "Staff can put a pending order on hold and release it again"). The call fails with `NotAnEvent` if the input can't be decoded, or with `Rejected` if the rules refuse the event.
  - `send<E extends Event>(id: string, event: E, by: Sender<(typeof admits)[E["type"]][number]>): Proven<Order, "index", E>!Rejected` accepts an event that is already decoded. The sender's type must be one that the event's guard can admit. The returned `Proven` order is evidence that the order accepted the event. The call fails with `Rejected` otherwise.
  - `balance(id: string): number!!` returns the order's outstanding balance. It has no expected failure.

## Behavior

### `ledger.replay(log)`

`src/ledger.ts` remains TypeScript so that `pnpm check` can prove its contracts. This wrapper declares the module's error surface, the same way `gen/index.effect.vibe` does for the generated module. Its only failure is a defect, raised when a number exceeds 2^53.

*Takes `log` (`L.Sent[]`); returns `Order`.*

It rebuilds an order by replaying its log through `L.replay`.

*Source: [app.vibe:11](../../../../examples/order/src/app.vibe#L11)*

### `ledger.balance(order)`

This wrapper has the same contract as `replay`. Its only failure is a defect, raised when a number exceeds 2^53.

*Takes `order` (`Order`); returns `number`.*

It computes the order's balance through `L.balance`.

*Source: [app.vibe:13](../../../../examples/order/src/app.vibe#L13)*

### `OrderBookMemory`

`OrderBookMemory` is an in-memory `OrderBook` layer. Each order ID maps to its current `order` state and to the `log` of accepted `{ event, by }` entries that produced it. All of these entries live in one `HashMap` held in a `SynchronizedRef`.

- **Unknown IDs:** An ID that has never been written to resolves to a fresh entry. That entry holds `replay([])`, the state of an empty log, and an empty log. Lookups therefore never fail; a new order simply starts in its initial state.
- **`get(id)`** reads a snapshot of the map and returns the order's current state.
- **`send(id, event, by)`** runs entirely inside `SynchronizedRef.modifyEffect`, so concurrent sends are serialized and never interleave. Within that critical section it:
  1. Looks up the current entry, falling back to the empty one.
  2. Applies the event to the current order with `apply`, which checks the rules against the event and the sender.
  3. If the event is accepted, stores the new order and appends `{ event, by }` to the log. The new order is then returned.

  If `apply` fails with `Rejected`, the error propagates and the map is left untouched. Neither the order nor the log changes.
- **`dispatch(id, input, by)`** first decodes `input` with `decodeEvent`, which fails with `NotAnEvent` on malformed input. It then passes the decoded event to `send`, which can fail with `Rejected`.
- **`balance(id)`** reads the order with `get` and returns its balance from `ledger.balance`.

*Source: [app.vibe:32–51](../../../../examples/order/src/app.vibe#L32-L51)*

### `reason(error)`

`reason` explains to the sender why the book did not accept their input.

*Takes `error` (`NotAnEvent | Rejected`); returns `string`.*

- **`NotAnEvent`:** returns `"not a well-formed event"`.
- **`Rejected`:** names the event type and the order's status, as in `` `${error.event.type} is not allowed for a ${error.state.status} order` ``.

*Source: [app.vibe:54–59](../../../../examples/order/src/app.vibe#L54-L59)*
