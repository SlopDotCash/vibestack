# SyncStatus.tsx

*Source: [examples/fullstack/src/web/components/SyncStatus.tsx](../../../../../../examples/fullstack/src/web/components/SyncStatus.tsx) · TypeScript · rev `38f9a575a0cd`*

## Data Shapes & Contracts

### `SyncStatusProps` *(Data Shape)* · [SyncStatus.tsx:5–9](../../../../../../examples/fullstack/src/web/components/SyncStatus.tsx#L5-L9)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **client** | `Client` | required |
| **onOnline** | function returning nothing | required |

## Behavior

### `SyncStatus(client, onOnline)`

The tab's connection, a dot that is filled while online and switches it, beside the number of edits the server refused.

*Accepts props `client` and `onOnline`.*

Sets `{ online, refusals }` to the client, sets the toggle to a `"button"` record with `title`, and renders a layout, with conditional content.

*Source: [SyncStatus.tsx:15–44](../../../../../../examples/fullstack/src/web/components/SyncStatus.tsx#L15-L44)*
