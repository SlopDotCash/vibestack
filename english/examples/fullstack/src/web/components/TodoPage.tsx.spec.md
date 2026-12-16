# TodoPage.tsx

*Source: [examples/fullstack/src/web/components/TodoPage.tsx](../../../../../../examples/fullstack/src/web/components/TodoPage.tsx) · TypeScript · rev `8d2eb7169a3e`*

## Types & Contracts

- **`TodoPageProps`** *(type)* — AddTodoProps & SyncStatusProps · [TodoPage.tsx:8](../../../../../../examples/fullstack/src/web/components/TodoPage.tsx#L8)

## Behavior

### `TodoPage({ client, id, onEdit, onOnline })`

The page: one tab's view of the shared list.

*Takes `{ client, id, onEdit, onOnline }: TodoPageProps`.*

Calls `useMemo(() => view(client), [client])` (as `todos`), calls `useMemo(() => new Set(client.pending.map((p) => p.op.id)), [client.pending])` (as `pendingIds`), and returns `<main data-story='spec/client.md, "Story: Edit the list in the browser"' data-quint="queu…`.

*Source: [TodoPage.tsx:15–28](../../../../../../examples/fullstack/src/web/components/TodoPage.tsx#L15-L28)*
