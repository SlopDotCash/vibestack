# Module Specification: `TodoList.tsx`

- **Source:** `examples/fullstack/src/web/components/TodoList.tsx` (TypeScript, rev `5214b1b41baa`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `TodoListProps` | `client: Client`, `todos?: Todo[]`, `pendingIds?: ReadonlySet<string>`, `onEdit: (edit: Op) => void` | `TodoList.tsx:L8-L17` |

## Behaviors

### `TodoList` (exported function)

- **Author intent (jsdoc):** The to-dos the user sees.
- **Inputs:** `{ client, todos: providedTodos,…: TodoListProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `todos`: Calls `useMemo(() => providedTodos ?? view(client), [providedTodos, client])`.
2. Stores as `pendingIds`: Calls `useMemo( () => providedPending ?? new Set(client.pending.map((p) => p.op.id)), [provide…`.
3. Stores as `liveTodos`: Calls `useMemo(() => todos.filter((todo) => !todo.deleted), [todos])`.
4. Returns `<ul data-story='spec/client.md, "Story: Edit the list in the browser"' data-quint="visibl…`.

<details>
<summary>Details & Provenance (`TodoList.tsx:L23-L45`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/src/web/components/TodoList.tsx:23-45` (offsets `779..1601`, hash `e8606107f9dd`)

</details>
