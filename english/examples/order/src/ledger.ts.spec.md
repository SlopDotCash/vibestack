# ledger.ts

*Source: [examples/order/src/ledger.ts](../../../../examples/order/src/ledger.ts) · TypeScript · rev `973e1bc133ec`*

## Types & Contracts

- **`Sent`** *(interface)* — An event and who sent it, as the order's log keeps them. (`event: Event`, `by: Role`) · [ledger.ts:6](../../../../examples/order/src/ledger.ts#L6)

## Behavior

### `replay(log)`

Rebuild an order from its log. Events the rules reject are skipped.

*Takes `log` (`Sent[]`); returns `Order`.*

- Sets the order to the initial.
- Sets the i to 0.
- While the i is below the log's length:
  - Updates the order to `step(order, log[i].event, log[i].by)`.
  - Updates the i to `i + 1`.
- Returns the order.

*Source: [ledger.ts:9–20](../../../../examples/order/src/ledger.ts#L9-L20)*

### `balance(order)`

@ pure

*Takes `order` (`Order`); returns `number`.*

Returns the order's due minus the order's paid.

*Source: [ledger.ts:24–30](../../../../examples/order/src/ledger.ts#L24-L30)*
