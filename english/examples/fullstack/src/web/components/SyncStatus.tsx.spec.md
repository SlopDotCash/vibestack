# SyncStatus.tsx

*Source: [examples/fullstack/src/web/components/SyncStatus.tsx](../../../../../../examples/fullstack/src/web/components/SyncStatus.tsx) · TypeScript · rev `38f9a575a0cd`*

## Types & Contracts

- **`SyncStatusProps`** *(interface)* — `client: Client`, `onOnline: (online: boolean) => void` · [SyncStatus.tsx:5–9](../../../../../../examples/fullstack/src/web/components/SyncStatus.tsx#L5-L9)

## Behavior

### `SyncStatus({ client, onOnline })`

The tab's connection, a dot that is filled while online and switches it, beside the number of edits the server refused.

*Takes `{ client, onOnline }: SyncStatusProps`.*

Computes `{ online, refusals }` as `client`, computes `toggle` as `{ type: "button", title: online ? "Online" : "Offline", "aria-label": "Online", "ar…`, and returns `<div className="flex items-center gap-2"> {refusals > 0 && ( <span data-story='spec/clien…`.

*Source: [SyncStatus.tsx:15–44](../../../../../../examples/fullstack/src/web/components/SyncStatus.tsx#L15-L44)*
