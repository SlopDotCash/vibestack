# Module Specification: `link.contract.ts`

- **Source:** `template/apps/app/src/link.contract.ts` (TypeScript, rev `2b4f27336095`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Behaviors

### `typable` (value)

- **Contract (declared/inferred):** Returns `Arbitrary.Arbitrary<string>`

**Execution sequence:**
1. Stores as `typable`: Runs Arbitrary.schema(Schema.String) then applies Arbitrary.map((s) => s.toWellFormed()).

<details>
<summary>Details & Provenance (`link.contract.ts:L7`, status: explained)</summary>

- Raw return type: `Arbitrary.Arbitrary<string>`
- Source span: `template/apps/app/src/link.contract.ts:7-7` (offsets `287..380`, hash `7bcf0a60324a`)

</details>

### `aLinkCarriesItsName` (exported value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `aLinkCarriesItsName`: Calls `contract({ input: typable, run: linkTo, inverse: nameIn, deterministic: true })`.

<details>
<summary>Details & Provenance (`link.contract.ts:L9`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/apps/app/src/link.contract.ts:9-9` (offsets `382..497`, hash `71bfc2607b56`)

</details>
