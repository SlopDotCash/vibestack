# TodoList.tsx

*Source: [examples/fullstack/src/web/components/TodoList.tsx](../../../../../../examples/fullstack/src/web/components/TodoList.tsx) · TypeScript · rev `5214b1b41baa`*

## Types & Contracts

- **`TodoListProps`** *(interface)* — `client: Client`, `todos?: Todo[]`, `pendingIds?: ReadonlySet<string>`, `onEdit: (edit: Op) => void` · [TodoList.tsx:8–17](../../../../../../examples/fullstack/src/web/components/TodoList.tsx#L8-L17)

## Behavior

### `TodoList({ client, todos: providedTodos,…)`

The to-dos the user sees.

*Takes `{ client, todos: providedTodos,…: TodoListProps`.*

Calls `useMemo(() => providedTodos ?? view(client), [providedTodos, client])` (as `todos`), calls `useMemo( () => providedPending ?? new Set(client.pending.map((p) => p.op.id)), [provide…` (as `pendingIds`), calls `useMemo(() => todos.filter((todo) => !todo.deleted), [todos])` (as `liveTodos`), and returns `<ul data-story='spec/client.md, "Story: Edit the list in the browser"' data-quint="visibl…`.

*Source: [TodoList.tsx:23–45](../../../../../../examples/fullstack/src/web/components/TodoList.tsx#L23-L45)*
