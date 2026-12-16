# Table.tsx

*Source: [packages/vibestack/src/stories/test/fixtures/src/Table.tsx](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Table.tsx) · TypeScript · rev `8f99f160535c`*

## Types & Contracts

- **`Row`** *(interface)* — `id: number` · [Table.tsx:1](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Table.tsx#L1)

## Behavior

### `Table({ rows, sort })`

*Takes `{ rows, sort }: { rows: Row[]; sort: { by: string } }`.*

Returns `<table data-sort={sort.by}>{rows.map((row) => <tr key={row.id} />)}</table>`.

*Source: [Table.tsx:3–5](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Table.tsx#L3-L5)*
