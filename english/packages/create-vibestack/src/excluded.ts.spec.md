# Module Specification: `excluded.ts`

- **Source:** `packages/create-vibestack/src/excluded.ts` (TypeScript, rev `08e0c8da719c`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Behaviors

### `excludedEntry` (exported function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `EXCLUDED_ENTRIES.has(name) || name.startsWith(".coverage.") || name.endsWith(".egg-info")…`.

<details>
<summary>Details & Provenance (`excluded.ts:L31-L38`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/excluded.ts:31-38` (offsets `440..770`, hash `460323b7fbe9`)

</details>
