# ledger.ts

*Source: [examples/order/src/ledger.ts](../../../../examples/order/src/ledger.ts) · TypeScript · rev `973e1bc133ec`*

## Data Shapes & Contracts

### `Sent` *(Data Shape)* · [ledger.ts:6](../../../../examples/order/src/ledger.ts#L6)

An event and who sent it, as the order's log keeps them.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **event** | `Event` | required |
| **by** | `Role` | required |

## Behavior

### `replay(log)`

Rebuild an order from its log. Events the rules reject are skipped.

*Takes `log` (list of `Sent`); returns `Order`.*

- Sets the order to the initial.
- Sets `i` to 0.
- While `i` is below the log's length:
  - Updates the order to `step(order, log[i].event, log[i].by)`.
  - Updates `i` to `i + 1`.
- Returns the order.

*Source: [ledger.ts:9–20](../../../../examples/order/src/ledger.ts#L9-L20)*

### `balance(order)`

@ pure

*Takes `order` (`Order`); returns number.*

Returns the order's due minus the order's paid.

*Source: [ledger.ts:24–30](../../../../examples/order/src/ledger.ts#L24-L30)*
