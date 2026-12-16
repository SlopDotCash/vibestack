# protocol.vibe

*Source: [examples/fullstack/src/protocol.vibe](../../../../examples/fullstack/src/protocol.vibe) · VibeLang · rev `7b0e15d14099`*

## Data Shapes & Contracts

### `Answer` *(Data Shape)* · [protocol.vibe:10](../../../../examples/fullstack/src/protocol.vibe#L10)

The server's answer to one request: was it applied, and the list as it now is.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required |
| **seq** | number | required |
| **version** | number | required |
| **todos** | list of `Todo` | required |

### `Snapshot` *(Data Shape)* · [protocol.vibe:13](../../../../examples/fullstack/src/protocol.vibe#L13)

The list at a version, as `GET /api/snapshot` returns it and `GET /api/stream` pushes it.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **version** | number | required |
| **todos** | list of `Todo` | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Request`** | type | What a client asks the server to do: one queued edit, under the client's name and number for it. (`Event`) | [protocol.vibe:7](../../../../examples/fullstack/src/protocol.vibe#L7) |
