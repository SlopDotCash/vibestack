# index.ts

*Source: [examples/order/test/drivers/index.ts](../../../../../examples/order/test/drivers/index.ts) · TypeScript · rev `5a9c834c5795`*

## Behavior

### `book`

Calls `ManagedRuntime.make(OrderBookMemory)` (as `book`).

*Source: [index.ts:9](../../../../../examples/order/test/drivers/index.ts#L9)*

### `refused()`

*Returns `"refused"`.*

Returns the result of `Effect.succeed("refused" as const)`.

*Source: [index.ts:10](../../../../../examples/order/test/drivers/index.ts#L10)*

### `receive(id, input, by)`

What the book did with `input` from `by`, as the network would send it: any failure but a refusal stays a failure.

*Takes `id` (`string`), `input`, and `by`; returns `Promise<unknown>`.*

Returns the result of `book.runPromise(OrderBook.use((b) => b.dispatch(id, input, signedIn(by as Role))).pipe(…`.

*Source: [index.ts:13–14](../../../../../examples/order/test/drivers/index.ts#L13-L14)*

### `driver`

Sets `driver` to `{ reset: async () => { await book.dispose(); book = ManagedRuntime.make(OrderBookMe…`.

*Source: [index.ts:16–25](../../../../../examples/order/test/drivers/index.ts#L16-L25)*
