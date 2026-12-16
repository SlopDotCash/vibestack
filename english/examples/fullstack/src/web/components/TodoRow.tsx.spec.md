# Module Specification: `TodoRow.tsx`

- **Source:** `examples/fullstack/src/web/components/TodoRow.tsx` (TypeScript, rev `bc4707875c30`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `TodoRowProps` | `client?: Client`, `todos?: Todo[]`, `todo: Todo`, `isPending?: boolean`, `canTick?: boolean`, `canRename?: boolean`, `canRemove?: boolean`, `onEdit: (edit: Op) => void` | `TodoRow.tsx:L10-L19` |

## Behaviors

### `TodoRow` (exported value)

- **Author intent (jsdoc):** One to-do: tick it, rename it in place by its title, or remove it. Faint while the server has not answered an edit of it.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `TodoRow`: Calls `memo(function TodoRow({ client, todos: providedTodos, isPending, canTick: providedCanTi…`.

<details>
<summary>Details & Provenance (`TodoRow.tsx:L25-L101`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/src/web/components/TodoRow.tsx:25-101` (offsets `828..4273`, hash `27cbcd6b9c46`)

</details>
