# assistant.ts

*Source: [examples/assistant/test/drivers/assistant.ts](../../../../../examples/assistant/test/drivers/assistant.ts) · TypeScript · rev `412eb358e1e4`*

## Behavior

### `directory`

Calls `mkdtempSync(join(tmpdir(), "assistant-"))` (as `directory`).

*Source: [assistant.ts:15](../../../../../examples/assistant/test/drivers/assistant.ts#L15)*

### `file`

Builds path from `directory` / `"assistant.json"` (as `file`).

*Source: [assistant.ts:16](../../../../../examples/assistant/test/drivers/assistant.ts#L16)*

### `node`

Calls `ManagedRuntime.make(NodeServices.layer)` (as `node`).

*Source: [assistant.ts:17](../../../../../examples/assistant/test/drivers/assistant.ts#L17)*

### `open()`

*Returns `Promise<unknown>`.*

Returns the result of `node.runPromise(opened(file))`.

*Source: [assistant.ts:18](../../../../../examples/assistant/test/drivers/assistant.ts#L18)*

### `outcome(send, restart)`

What the machine did with an event, and what it output; a refusal by the rules or the decoder outputs nothing.

*Takes `send: Effect.Effect<Chosen, { _tag: string }>`, `restart: boolean`; asynchronously returns `Promise<"accepted" | "refused">`.*

- Computes `refused` as `() => Effect.succeed({ did: "refused" as const, out: [] })`.
- Awaits `node.runPromise(send.pipe( Effect.map((chosen) => ({ did: "accepted" as const, out: cho…` (as `done`).
- Updates `out = done.out`.
- If `done.did` is "accepted" and `restart`, updates `machine = await open()`.
- Returns `done.did`.

*Source: [assistant.ts:23–32](../../../../../examples/assistant/test/drivers/assistant.ts#L23-L32)*

### `driver`

`by` is one of the spec's senders: the check sends no other (vibestack's conformance.ts, `transition`).

Computes `driver` as `{ reset: async () => { rmSync(file, { force: true }); machine = await open(); }, di…`.

*Source: [assistant.ts:35–48](../../../../../examples/assistant/test/drivers/assistant.ts#L35-L48)*

### `options`

One assistant, so one key; a write to disk per event keeps the walks few.

*Returns `Options`.*

Computes `options` as `{ keys: ["assistant"], walks: 50 }`.

*Source: [assistant.ts:51](../../../../../examples/assistant/test/drivers/assistant.ts#L51)*
