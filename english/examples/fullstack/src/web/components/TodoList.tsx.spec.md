# TodoList.tsx

*Source: [examples/fullstack/src/web/components/TodoList.tsx](../../../../../../examples/fullstack/src/web/components/TodoList.tsx) · TypeScript · rev `5214b1b41baa`*

## Types & Contracts

- **`TodoListProps`** *(interface)* — `client: Client`, `todos?: Todo[]`, `pendingIds?: ReadonlySet<string>`, `onEdit: (edit: Op) => void` · [TodoList.tsx:8–17](../../../../../../examples/fullstack/src/web/components/TodoList.tsx#L8-L17)

## Behavior

### `TodoList(client, providedTodos, providedPending, onEdit)`

The to-dos the user sees.

*Accepts props `client`, `providedTodos`, `providedPending`, and `onEdit`.*

Calls `useMemo(() => providedTodos ?? view(client), [providedTodos, client])`, calls `useMemo( () => providedPending ?? new Set(client.pending.map((p) => p.op.id)), [provide…`, calls `useMemo(() => todos.filter((todo) => !todo.deleted), [todos])`, and renders a layout, composed of `TodoRow`, iterating over `liveTodos`.

*Source: [TodoList.tsx:23–45](../../../../../../examples/fullstack/src/web/components/TodoList.tsx#L23-L45)*
