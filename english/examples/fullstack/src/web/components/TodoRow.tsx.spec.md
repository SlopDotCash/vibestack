# TodoRow.tsx

*Source: [examples/fullstack/src/web/components/TodoRow.tsx](../../../../../../examples/fullstack/src/web/components/TodoRow.tsx) · TypeScript · rev `bc4707875c30`*

## Types & Contracts

- **`TodoRowProps`** *(interface)* — `client?: Client`, `todos?: Todo[]`, `todo: Todo`, `isPending?: boolean`, `canTick?: boolean`, `canRename?: boolean`, `canRemove?: boolean`, `onEdit: (edit: Op) => void` · [TodoRow.tsx:10–19](../../../../../../examples/fullstack/src/web/components/TodoRow.tsx#L10-L19)

## Behavior

### `TodoRow`

One to-do: tick it, rename it in place by its title, or remove it. Faint while the server has not answered an edit of it.

Calls `memo(function TodoRow({ client, todos: providedTodos, isPending, canTick: providedCanTi…` (as `TodoRow`).

*Source: [TodoRow.tsx:25–101](../../../../../../examples/fullstack/src/web/components/TodoRow.tsx#L25-L101)*
