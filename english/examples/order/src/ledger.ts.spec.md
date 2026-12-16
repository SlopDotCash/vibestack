# Module Specification: `ledger.ts`

- **Source:** `examples/order/src/ledger.ts` (TypeScript, rev `973e1bc133ec`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Sent` | `event: Event`, `by: Role` — *Intent: An event and who sent it, as the order's log keeps them.* | `ledger.ts:L6` |

## Behaviors

### `replay` (exported function)

- **Author intent (jsdoc):** Rebuild an order from its log. Events the rules reject are skipped.
- **Inputs:** `log: Sent[]`
- **Contract (declared/inferred):** Returns `Order`

**Execution sequence:**
1. Sets `order` to `initial`.
2. Sets `i` to `0`.
3. **Loops (while)** over `i < log.length`:
   1. Mutates state: order = step(order, log[i].event, log[i].by).
   2. Mutates state: i = i + 1.
4. Returns `order`.

<details>
<summary>Details & Provenance (`ledger.ts:L9-L20`, status: explained)</summary>

- Raw return type: `Order`
- Source span: `examples/order/src/ledger.ts:9-20` (offsets `450..751`, hash `1f8217e80458`)

</details>

### `balance` (exported function)

- **Author intent (comment):** @ pure
- **Inputs:** `order: Order`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `order.due - order.paid`.

<details>
<summary>Details & Provenance (`ledger.ts:L24-L30`, status: explained)</summary>

- Raw return type: `number`
- Source span: `examples/order/src/ledger.ts:24-30` (offsets `798..1077`, hash `cd3c7815cb8b`)

</details>
