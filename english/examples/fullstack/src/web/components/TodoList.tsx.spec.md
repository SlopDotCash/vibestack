# TodoList.tsx

*Source: [examples/fullstack/src/web/components/TodoList.tsx](../../../../../../examples/fullstack/src/web/components/TodoList.tsx) · TypeScript · rev `5214b1b41baa`*

## Data Shapes & Contracts

### `TodoListProps` *(Data Shape)* · [TodoList.tsx:8–17](../../../../../../examples/fullstack/src/web/components/TodoList.tsx#L8-L17)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **client** | `Client` | required |
| **todos** | list of `Todo` | optional |
| **pendingIds** | set of text | optional |
| **onEdit** | function returning nothing | required |

## Behavior

### `TodoList(client, providedTodos, providedPending, onEdit)`

The to-dos the user sees.

*Accepts props `client`, `providedTodos`, `providedPending`, and `onEdit`.*

Memoizes `todos` when [providedTodos, client] changes, memoizes `pendingIds` when [providedPending, client.pending] changes, memoizes `liveTodos` when [todos] changes, and renders a layout, composed of `TodoRow`, iterating over `liveTodos`.

*Source: [TodoList.tsx:23–45](../../../../../../examples/fullstack/src/web/components/TodoList.tsx#L23-L45)*
