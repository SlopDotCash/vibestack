# client.ts

*Source: [examples/fullstack/test/drivers/client.ts](../../../../../examples/fullstack/test/drivers/client.ts) · TypeScript · rev `a6e108f5f548`*

## Behavior

### `fresh()`

Returns the result of `ManagedRuntime.make(browser("http://localhost", "ann"))`.

*Source: [client.ts:8](../../../../../examples/fullstack/test/drivers/client.ts#L8)*

### `tab`

Calls `fresh()` (as `tab`).

*Source: [client.ts:9](../../../../../examples/fullstack/test/drivers/client.ts#L9)*

### `driver`

Computes `driver` as `{ reset: async () => { await tab.dispose(); tab = fresh(); }, // `dispatch` says fa…`.

*Source: [client.ts:11–20](../../../../../examples/fullstack/test/drivers/client.ts#L11-L20)*

### `options`

One tab, so one key.

*Returns `Options`.*

Computes `options` as `{ keys: ["tab"] }`.

*Source: [client.ts:23](../../../../../examples/fullstack/test/drivers/client.ts#L23)*
