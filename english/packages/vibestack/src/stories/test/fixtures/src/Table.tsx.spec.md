# Module Specification: `Table.tsx`

- **Source:** `packages/vibestack/src/stories/test/fixtures/src/Table.tsx` (TypeScript, rev `8f99f160535c`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Row` | `id: number` | `Table.tsx:L1` |

## Behaviors

### `Table` (exported function)

- **Inputs:** `{ rows, sort }: { rows: Row[]; sort: { by: string } }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<table data-sort={sort.by}>{rows.map((row) => <tr key={row.id} />)}</table>`.

<details>
<summary>Details & Provenance (`Table.tsx:L3-L5`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/stories/test/fixtures/src/Table.tsx:3-5` (offsets `37..203`, hash `287f67beae77`)

</details>
