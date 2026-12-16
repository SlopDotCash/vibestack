# SyncStatus.tsx

*Source: [examples/fullstack/src/web/components/SyncStatus.tsx](../../../../../../examples/fullstack/src/web/components/SyncStatus.tsx) · TypeScript · rev `38f9a575a0cd`*

## Types & Contracts

- **`SyncStatusProps`** *(interface)* — `client: Client`, `onOnline: (online: boolean) => void` · [SyncStatus.tsx:5–9](../../../../../../examples/fullstack/src/web/components/SyncStatus.tsx#L5-L9)

## Behavior

### `SyncStatus(client, onOnline)`

The tab's connection, a dot that is filled while online and switches it, beside the number of edits the server refused.

*Accepts props `client` and `onOnline`.*

Sets `{ online, refusals }` to `client`, sets `toggle` to `{ type: "button", title: online ? "Online" : "Offline", "aria-label": "Online", "ar…`, and renders a `<div>` view, with conditional content.

*Source: [SyncStatus.tsx:15–44](../../../../../../examples/fullstack/src/web/components/SyncStatus.tsx#L15-L44)*
