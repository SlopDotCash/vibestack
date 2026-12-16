# Module Specification: `SyncStatus.tsx`

- **Source:** `examples/fullstack/src/web/components/SyncStatus.tsx` (TypeScript, rev `38f9a575a0cd`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `SyncStatusProps` | `client: Client`, `onOnline: (online: boolean) => void` | `SyncStatus.tsx:L5-L9` |

## Behaviors

### `SyncStatus` (exported function)

- **Author intent (jsdoc):** The tab's connection, a dot that is filled while online and switches it, beside the number of edits the server refused.
- **Inputs:** `{ client, onOnline }: SyncStatusProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `{ online, refusals }` to `client`.
2. Sets `toggle` to `{ type: "button", title: online ? "Online" : "Offline", "aria-label": "Online", "ar…`.
3. Returns `<div className="flex items-center gap-2"> {refusals > 0 && ( <span data-story='spec/clien…`.

<details>
<summary>Details & Provenance (`SyncStatus.tsx:L15-L44`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/src/web/components/SyncStatus.tsx:15-44` (offsets `604..1911`, hash `acd4a8126ede`)

</details>
