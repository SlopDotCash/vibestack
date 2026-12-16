# client.ts

*Source: [examples/fullstack/test/drivers/client.ts](../../../../../examples/fullstack/test/drivers/client.ts) · TypeScript · rev `a6e108f5f548`*

## Behavior

### `fresh()`

Delegates to `ManagedRuntime.make(browser("http://localhost", "ann"))`.

*Source: [client.ts:8](../../../../../examples/fullstack/test/drivers/client.ts#L8)*

### `tab`

Calls `fresh()`.

*Source: [client.ts:9](../../../../../examples/fullstack/test/drivers/client.ts#L9)*

### `driver`

| Key | Value |
| :--- | :--- |
| `reset` | async () => { await tab.dispose(); tab = fresh(); } |
| `dispatch` | async (_key, event) => ((await tab.runPromise(Tab.use((t) => t.disp… |
| `observe` | () => tab.runPromise(Tab.use((t) => t.get())) |
| `[Symbol.asyncDispose]` | () => tab.dispose() |

*Source: [client.ts:11–20](../../../../../examples/fullstack/test/drivers/client.ts#L11-L20)*

### `options`

One tab, so one key.

*Returns `Options`.*

Sets the options to `{ keys: ["tab"] }`.

*Source: [client.ts:23](../../../../../examples/fullstack/test/drivers/client.ts#L23)*
