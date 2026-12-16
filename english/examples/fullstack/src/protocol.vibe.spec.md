# Module Specification: `protocol.vibe`

- **Source:** `examples/fullstack/src/protocol.vibe` (VibeLang (`.vibe` pre-lowering), rev `7b0e15d14099`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `Request` | Event — *Intent: What a client asks the server to do: one queued edit, under the client's name and number for it.* | `protocol.vibe:L7` |
| export interface | `Answer` | `ok: boolean`, `seq: number`, `version: number`, `todos: Todo[]` — *Intent: The server's answer to one request: was it applied, and the list as it now is.* | `protocol.vibe:L10` |
| export interface | `Snapshot` | `version: number`, `todos: Todo[]` — *Intent: The list at a version, as `GET /api/snapshot` returns it and `GET /api/stream` pushes it.* | `protocol.vibe:L13` |
