# ledger.ts

*Source: [examples/order/src/ledger.ts](../../../../examples/order/src/ledger.ts) · TypeScript · rev `973e1bc133ec`*

## Types & Contracts

- **`Sent`** *(interface)* — An event and who sent it, as the order's log keeps them. (`event: Event`, `by: Role`) · [ledger.ts:6](../../../../examples/order/src/ledger.ts#L6)

## Behavior

### `replay(log)`

Rebuild an order from its log. Events the rules reject are skipped.

*Takes `log: Sent[]`; returns `Order`.*

- Computes `order` as `initial`.
- Computes `i` as `0`.
- **For i < log.length:**
  - Updates `order = step(order, log[i].event, log[i].by)`.
  - Updates `i = i + 1`.
- Returns `order`.

*Source: [ledger.ts:9–20](../../../../examples/order/src/ledger.ts#L9-L20)*

### `balance(order)`

@ pure

*Takes `order: Order`; returns `number`.*

Returns `order.due - order.paid`.

*Source: [ledger.ts:24–30](../../../../examples/order/src/ledger.ts#L24-L30)*
