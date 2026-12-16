# Module Specification: `AddTodo.tsx`

- **Source:** `examples/fullstack/src/web/components/AddTodo.tsx` (TypeScript, rev `1ffef3d6b31e`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `AddTodoProps` | TodoListProps & { /** The id the next to-do of this tab gets: `newId` of sync.vibe. */ id: string; } | `AddTodo.tsx:L9-L12` |

## Behaviors

### `AddTodo` (exported function)

- **Author intent (jsdoc):** Adds a to-do with the title typed.
- **Inputs:** `{ client, todos: providedTodos,…: AddTodoProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[draft, setDraft]`: Calls `useState("")`.
2. Stores as `todos`: Calls `useMemo(() => providedTodos ?? view(client), [providedTodos, client])`.
3. Stores as `title`: Calls `draft.trim()`.
4. Sets `create` to `{ tag: "Create", id, title }`.
5. Stores as `allowed`: Calls `opAllowed(todos, create)`.
6. Returns `<form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); if (!allowed)…`.

<details>
<summary>Details & Provenance (`AddTodo.tsx:L18-L40`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/src/web/components/AddTodo.tsx:18-40` (offsets `582..1424`, hash `8d9f60732ef2`)

</details>
