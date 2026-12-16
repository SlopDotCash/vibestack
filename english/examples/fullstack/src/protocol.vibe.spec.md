# protocol.vibe

*Source: [examples/fullstack/src/protocol.vibe](../../../../examples/fullstack/src/protocol.vibe) · VibeLang · rev `7b0e15d14099`*

## Types & Contracts

- **`Request`** *(type)* — What a client asks the server to do: one queued edit, under the client's name and number for it. (Event) · [protocol.vibe:7](../../../../examples/fullstack/src/protocol.vibe#L7)
- **`Answer`** *(interface)* — The server's answer to one request: was it applied, and the list as it now is. (`ok: boolean`, `seq: number`, `version: number`, `todos: Todo[]`) · [protocol.vibe:10](../../../../examples/fullstack/src/protocol.vibe#L10)
- **`Snapshot`** *(interface)* — The list at a version, as `GET /api/snapshot` returns it and `GET /api/stream` pushes it. (`version: number`, `todos: Todo[]`) · [protocol.vibe:13](../../../../examples/fullstack/src/protocol.vibe#L13)
