# TodoPage.tsx

*Source: [examples/fullstack/src/web/components/TodoPage.tsx](../../../../../../examples/fullstack/src/web/components/TodoPage.tsx) · TypeScript · rev `8d2eb7169a3e`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`TodoPageProps`** | type | `AddTodoProps & SyncStatusProps` | [TodoPage.tsx:8](../../../../../../examples/fullstack/src/web/components/TodoPage.tsx#L8) |

## Behavior

### `TodoPage(client, id, onEdit, onOnline)`

The page: one tab's view of the shared list.

*Accepts props `client`, `id`, `onEdit`, and `onOnline`.*

Memoizes `todos` when [client] changes, memoizes `pendingIds` when [client.pending] changes, and renders a "To-do" view, composed of `SyncStatus`, `AddTodo`, `TodoList`.

*Source: [TodoPage.tsx:15–28](../../../../../../examples/fullstack/src/web/components/TodoPage.tsx#L15-L28)*
