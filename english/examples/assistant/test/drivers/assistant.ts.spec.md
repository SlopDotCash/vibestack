# assistant.ts

*Source: [examples/assistant/test/drivers/assistant.ts](../../../../../examples/assistant/test/drivers/assistant.ts) · TypeScript · rev `412eb358e1e4`*

## Behavior

### `directory`

Calls `mkdtempSync(join(tmpdir(), "assistant-"))`.

*Source: [assistant.ts:15](../../../../../examples/assistant/test/drivers/assistant.ts#L15)*

### `file`

Builds a temporary path alongside the destination.

*Source: [assistant.ts:16](../../../../../examples/assistant/test/drivers/assistant.ts#L16)*

### `node`

Calls `ManagedRuntime.make(NodeServices.layer)`.

*Source: [assistant.ts:17](../../../../../examples/assistant/test/drivers/assistant.ts#L17)*

### `open()`

*Returns `Promise<unknown>`.*

Delegates to `node.runPromise(opened(file))`.

*Source: [assistant.ts:18](../../../../../examples/assistant/test/drivers/assistant.ts#L18)*

### `outcome(send, restart)`

What the machine did with an event, and what it output; a refusal by the rules or the decoder outputs nothing.

*Takes `send` (`Effect.Effect<Chosen, { _tag: string }>`) and `restart` (`boolean`); asynchronously returns `Promise<"accepted" | "refused">`.*

- Sets the refused to `() => Effect.succeed({ did: "refused" as const, out: [] })`.
- Awaits `node.runPromise(send.pipe( Effect.map((chosen) => ({ did: "accepted" as const, out: cho…`.
- Updates the out to the done's out.
- If the done's did is "accepted" and the restart exists, updates the machine to `await open()`.
- Returns the done's did.

*Source: [assistant.ts:23–32](../../../../../examples/assistant/test/drivers/assistant.ts#L23-L32)*

### `driver`

`by` is one of the spec's senders: the check sends no other (vibestack's conformance.ts, `transition`).

Sets the driver to `{ reset: async () => { rmSync(file, { force: true }); machine = await open(); }, di…`.

*Source: [assistant.ts:35–48](../../../../../examples/assistant/test/drivers/assistant.ts#L35-L48)*

### `options`

One assistant, so one key; a write to disk per event keeps the walks few.

*Returns `Options`.*

Sets the options to `{ keys: ["assistant"], walks: 50 }`.

*Source: [assistant.ts:51](../../../../../examples/assistant/test/drivers/assistant.ts#L51)*
