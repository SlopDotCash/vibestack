# Module Specification: `abs.contract.ts`

- **Source:** `packages/vibestack/src/testing/test/fixture/broken/src/abs.contract.ts` (TypeScript, rev `33734f3e43f4`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `absolute` (exported value)

- **Contract (declared/inferred):** Returns `Contract<number, number>`

**Execution sequence:**
1. Stores as `absolute`: Calls `contract({ input: Schema.Int, run: (n) => n, invariant: (_, out) => out >= 0 })`.

<details>
<summary>Details & Provenance (`abs.contract.ts:L5`, status: explained)</summary>

- Raw return type: `Contract<number, number>`
- Source span: `packages/vibestack/src/testing/test/fixture/broken/src/abs.contract.ts:5-5` (offsets `191..295`, hash `1103ee413105`)

</details>
