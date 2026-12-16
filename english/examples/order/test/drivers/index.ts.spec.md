# Module Specification: `index.ts`

- **Source:** `examples/order/test/drivers/index.ts` (TypeScript, rev `5a9c834c5795`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Behaviors

### `book` (value)

- **Contract (declared/inferred):** Returns `ManagedRuntime.ManagedRuntime<unknown, unknown>`

**Execution sequence:**
1. Stores as `book`: Calls `ManagedRuntime.make(OrderBookMemory)`.

<details>
<summary>Details & Provenance (`index.ts:L9`, status: explained)</summary>

- Raw return type: `ManagedRuntime.ManagedRuntime<unknown, unknown>`
- Source span: `examples/order/test/drivers/index.ts:9-9` (offsets `490..538`, hash `34a7c8ee81e2`)

</details>

### `refused` (effect_function)

- **Contract (declared/inferred):** Returns `"refused"`; no typed Effect failures

**Execution sequence:**
1. Returns result of: Calls `Effect.succeed("refused" as const)`.

<details>
<summary>Details & Provenance (`index.ts:L10`, status: explained)</summary>

- Raw Effect type: `Effect.Effect<"refused", never, never>`
- Source span: `examples/order/test/drivers/index.ts:10-10` (offsets `539..596`, hash `fd1e6397afef`)

</details>

### `receive` (function)

- **Author intent (jsdoc):** What the book did with `input` from `by`, as the network would send it: any failure but a refusal stays a failure.
- **Inputs:** `id: string`, `input: unknown`, `by: unknown`
- **Contract (declared/inferred):** Returns `Promise<unknown>`

**Execution sequence:**
1. Returns result of: Calls `book.runPromise(OrderBook.use((b) => b.dispatch(id, input, signedIn(by as Role))).pipe(…`.

<details>
<summary>Details & Provenance (`index.ts:L13-L14`, status: explained)</summary>

- Raw return type: `Promise<unknown>`
- Source span: `examples/order/test/drivers/index.ts:13-14` (offsets `720..965`, hash `e97bf4bd26b4`)

</details>

### `driver` (exported value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `driver` to `{ reset: async () => { await book.dispose(); book = ManagedRuntime.make(OrderBookMe…`.

<details>
<summary>Details & Provenance (`index.ts:L16-L25`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/order/test/drivers/index.ts:16-25` (offsets `967..1270`, hash `e569f49970ab`)

</details>
