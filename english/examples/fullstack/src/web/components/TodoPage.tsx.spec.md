# Module Specification: `TodoPage.tsx`

- **Source:** `examples/fullstack/src/web/components/TodoPage.tsx` (TypeScript, rev `8d2eb7169a3e`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `TodoPageProps` | AddTodoProps & SyncStatusProps | `TodoPage.tsx:L8` |

## Behaviors

### `TodoPage` (exported function)

- **Author intent (jsdoc):** The page: one tab's view of the shared list.
- **Inputs:** `{ client, id, onEdit, onOnline }: TodoPageProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `todos`: Calls `useMemo(() => view(client), [client])`.
2. Stores as `pendingIds`: Calls `useMemo(() => new Set(client.pending.map((p) => p.op.id)), [client.pending])`.
3. Returns `<main data-story='spec/client.md, "Story: Edit the list in the browser"' data-quint="queu…`.

<details>
<summary>Details & Provenance (`TodoPage.tsx:L15-L28`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/src/web/components/TodoPage.tsx:15-28` (offsets `525..1314`, hash `76fd6703f9dd`)

</details>
