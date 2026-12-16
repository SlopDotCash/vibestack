# Module Specification: `link.ts`

- **Source:** `template/apps/app/src/link.ts` (TypeScript, rev `ba9eb68a50e1`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)
- **Author intent (jsdoc):** The address, relative to the page, of a link that greets `name`.

## Behaviors

### `linkTo` (exported function)

- **Author intent (jsdoc):** The address, relative to the page, of a link that greets `name`.
- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``?${new URLSearchParams({ name })}``.

<details>
<summary>Details & Provenance (`link.ts:L5`, status: explained)</summary>

- Raw return type: `string`
- Source span: `template/apps/app/src/link.ts:5-5` (offsets `245..321`, hash `5c3a54310f85`)

</details>

### `nameIn` (exported function)

- **Author intent (jsdoc):** The name a link carries, or "" where it carries none.
- **Inputs:** `search: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `new URLSearchParams(search).get("name") ?? ""`.

<details>
<summary>Details & Provenance (`link.ts:L8`, status: explained)</summary>

- Raw return type: `string`
- Source span: `template/apps/app/src/link.ts:8-8` (offsets `384..472`, hash `0906bffe7d17`)

</details>
