# AddTodo.tsx

*Source: [examples/fullstack/src/web/components/AddTodo.tsx](../../../../../../examples/fullstack/src/web/components/AddTodo.tsx) · TypeScript · rev `1ffef3d6b31e`*

## Types & Contracts

- **`AddTodoProps`** *(type)* — TodoListProps & { /** The id the next to-do of this tab gets: `newId` of sync.vibe. */ id: string; } · [AddTodo.tsx:9–12](../../../../../../examples/fullstack/src/web/components/AddTodo.tsx#L9-L12)

## Behavior

### `AddTodo(client, providedTodos, id, onEdit)`

Adds a to-do with the title typed.

*Accepts props `client`, `providedTodos`, `id`, and `onEdit`.*

- Tracks UI state `draft` (initially `""`).
- Calls `useMemo(() => providedTodos ?? view(client), [providedTodos, client])`.
- Calls `draft.trim()`.
- Sets the create to `{ tag: "Create", id, title }`.
- Calls `opAllowed(todos, create)`.
- Renders a "New to-do" layout, composed of `Input`, `Button`.

*Source: [AddTodo.tsx:18–40](../../../../../../examples/fullstack/src/web/components/AddTodo.tsx#L18-L40)*
