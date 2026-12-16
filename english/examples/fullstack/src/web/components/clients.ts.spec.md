# clients.ts

*Source: [examples/fullstack/src/web/components/clients.ts](../../../../../../examples/fullstack/src/web/components/clients.ts) · TypeScript · rev `507c6bdae099`*

## Behavior

### `synced`

Online and in step with the server.

*Returns `Client`.*

Computes `synced` as `{ confirmed: [{ id: "a-1", title: "milk", done: true, deleted: false }, { id: "a-2"…`.

*Source: [clients.ts:5–8](../../../../../../examples/fullstack/src/web/components/clients.ts#L5-L8)*

### `offline`

Offline, with a to-do the server has not heard of, after the server refused an edit.

*Returns `Client`.*

Computes `offline` as `{ ...synced, online: false, made: 3, refusals: 1, pending: [{ seq: 3, op: { tag: "C…`.

*Source: [clients.ts:11](../../../../../../examples/fullstack/src/web/components/clients.ts#L11)*
