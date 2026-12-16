# Module Specification: `app.vibe`

- **Source:** `examples/order/src/app.vibe` (VibeLang (`.vibe` pre-lowering), rev `74208954e8a0`)
- **Coverage:** 4 explained · 1 partial · 0 opaque (5 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export service | `OrderBook` | `get(id: string): Order!!`; `dispatch(id: string, input: unknown, by: Sender<Role>): Order!(NotAnEvent \| Rejected)`; `send<E extends Event>(id: string, event: E, by: Sender<(typeof admits)[E["type"]][numbe…`; `balance(id: string): number!!` — *Intent: An event-sourced order book. Only events the rules allow are ever stored.* | `app.vibe:L19-L30` |

## Behaviors

### `ledger.replay` (exported module_function)

- **Author intent (comment):** src/ledger.ts stays TypeScript, where `pnpm check` proves its contracts. What it throws is said here, as gen/index.effect.vibe says it of the generated module: nothing but the defect of a number past 2^53.
- **Inputs:** `log: L.Sent[]`
- **Contract (declared/inferred):** Returns `Order`

**Execution sequence:**
1. Returns result of: Calls `L.replay(log)`.

<details>
<summary>Details & Provenance (`app.vibe:L11`, status: explained)</summary>

- Raw return type: `Order`
- Source span: `examples/order/src/app.vibe:11-11` (offsets `564..633`, hash `d66a2f559dfe`)

</details>

### `ledger.balance` (exported module_function)

- **Author intent (comment):** src/ledger.ts stays TypeScript, where `pnpm check` proves its contracts. What it throws is said here, as gen/index.effect.vibe says it of the generated module: nothing but the defect of a number past 2^53.
- **Inputs:** `order: Order`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `L.balance(order)`.

<details>
<summary>Details & Provenance (`app.vibe:L13`, status: explained)</summary>

- Raw return type: `number`
- Source span: `examples/order/src/app.vibe:13-13` (offsets `661..734`, hash `1eea1e6ffed4`)

</details>

### `OrderBookMemory` (exported layer)

- **Contract (declared/inferred):** Provides `unknown` (requires `unknown`); may fail with `unknown`

**Execution sequence:**
1. Stores as `empty`: Calls `replay([])`.
2. Stores as `orders`: Runs `SynchronizedRef.make(HashMap.empty<string, { readonly order: Order; readonly log: Sent[…`.
3. Sets `entry` to `(all: HashMap.HashMap<string, { readonly order: Order; readonly log: Sent[] }>, id:…`.
4. **Defines helper** `get(id)`:
   1. Returns `entry( try SynchronizedRef.get(orders), id).order`.
5. **Defines helper** `send(id, event, by)`:
   1. Returns result of: Runs `SynchronizedRef.modifyEffect(orders, (all) => { return $gen(function* () { const curren…`.
6. **Implements service methods:**
   **Method** `dispatch(id, input, by)`:
      1. Returns result of: Runs `send(id, try decodeEvent(input), by)`.
   **Method** `balance(id)`:
      1. Returns result of: Calls `balance( try get(id))`.

<details>
<summary>Details & Provenance (`app.vibe:L32-L51`, status: explained)</summary>

- Raw Effect type: `Layer.Layer<unknown, unknown, unknown>`
- Source span: `examples/order/src/app.vibe:32-51` (offsets `1617..2719`, hash `788a0effa064`)

</details>

### `reason` (exported function)

- **Author intent (jsdoc):** Why the book did not take an input, for the person who sent it.
- **Inputs:** `error: NotAnEvent | Rejected`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **[Opaque expression]** `void error` (`app.vibe:L51-L55`).
2. **If** `error is NotAnEvent`:
   1. Returns `"not a well-formed event"`.
3. **If** `error is Rejected`:
   1. Returns ``${error.event.type} is not allowed for a ${error.state.status} order``.
4. Returns result of: Calls `$noMatch(error)`.

<details>
<summary>Details & Provenance (`app.vibe:L54-L59`, status: partial)</summary>

- Raw return type: `string`
- Source span: `examples/order/src/app.vibe:54-59` (offsets `2792..3024`, hash `86608cca1a4a`)

</details>
