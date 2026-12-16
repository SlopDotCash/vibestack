# TodoRow.tsx

*Source: [examples/fullstack/src/web/components/TodoRow.tsx](../../../../../../examples/fullstack/src/web/components/TodoRow.tsx) · TypeScript · rev `bc4707875c30`*

## Data Shapes & Contracts

### `TodoRowProps` *(Data Shape)* · [TodoRow.tsx:10–19](../../../../../../examples/fullstack/src/web/components/TodoRow.tsx#L10-L19)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **client** | `Client` | optional |
| **todos** | list of `Todo` | optional |
| **todo** | `Todo` | required |
| **isPending** | yes/no flag | optional |
| **canTick** | yes/no flag | optional |
| **canRename** | yes/no flag | optional |
| **canRemove** | yes/no flag | optional |
| **onEdit** | function returning nothing | required |

## Behavior

### `TodoRow`

One to-do: tick it, rename it in place by its title, or remove it. Faint while the server has not answered an edit of it.

Calls `memo(function TodoRow({ client, todos: providedTodos, isPending, canTick: providedCanTi…`.

*Source: [TodoRow.tsx:25–101](../../../../../../examples/fullstack/src/web/components/TodoRow.tsx#L25-L101)*
