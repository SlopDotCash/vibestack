# server.ts

*Source: [examples/fullstack/test/drivers/server.ts](../../../../../examples/fullstack/test/drivers/server.ts) · TypeScript · rev `f5e7b98ee291`*

## Behavior

### `directory`

Calls `mkdtempSync(join(tmpdir(), "server-"))` (as `directory`).

*Source: [server.ts:12](../../../../../examples/fullstack/test/drivers/server.ts#L12)*

### `file()`

Builds path from `directory` / ``${runs}.json``.

*Source: [server.ts:14](../../../../../examples/fullstack/test/drivers/server.ts#L14)*

### `start()`

Returns the result of `ManagedRuntime.make(Layer.provideMerge(served(file()), NodeServices.layer))`.

*Source: [server.ts:15](../../../../../examples/fullstack/test/drivers/server.ts#L15)*

### `app`

Calls `start()` (as `app`).

*Source: [server.ts:16](../../../../../examples/fullstack/test/drivers/server.ts#L16)*

### `driver`

Computes `driver` as `{ reset: async () => { await app.dispose(); runs++; app = start(); }, dispatch: (_k…`.

*Source: [server.ts:18–31](../../../../../examples/fullstack/test/drivers/server.ts#L18-L31)*

### `options`

One server, so one key; a write to disk per request keeps the walks few.

*Returns `Options`.*

Computes `options` as `{ keys: ["server"], walks: 20, steps: 12 }`.

*Source: [server.ts:34](../../../../../examples/fullstack/test/drivers/server.ts#L34)*
