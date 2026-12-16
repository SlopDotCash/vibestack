# clients.ts

*Source: [examples/fullstack/src/web/components/clients.ts](../../../../../../examples/fullstack/src/web/components/clients.ts) · TypeScript · rev `507c6bdae099`*

## Behavior

### `synced`

Online and in step with the server.

| Key | Value |
| :--- | :--- |
| `confirmed` | [{ id: "a-1", title: "milk", done: true, deleted: false }, { id: "a… |
| `seen` | 2 |
| `pending` | [] |
| `online` | true |
| `made` | 2 |
| `refusals` | 0 |

*Source: [clients.ts:5–8](../../../../../../examples/fullstack/src/web/components/clients.ts#L5-L8)*

### `offline`

Offline, with a to-do the server has not heard of, after the server refused an edit.

*Returns `Client`.*

Sets the offline to an object containing `online`, `made`, `refusals`, `pending`, and `seq`.

*Source: [clients.ts:11](../../../../../../examples/fullstack/src/web/components/clients.ts#L11)*
