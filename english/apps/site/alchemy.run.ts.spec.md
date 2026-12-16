# Module Specification: `alchemy.run.ts`

- **Source:** `apps/site/alchemy.run.ts` (TypeScript, rev `6446b9dc2d42`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Behaviors

### `distDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `distDir`: Calls `path.resolve(import.meta.dirname, "dist")`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L17`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/alchemy.run.ts:17-17` (offsets `511..569`, hash `448026bb6174`)

</details>

### `VerifySite` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `VerifySite`: Calls `Alchemy.Action( "VerifySite", (input: { readonly url: string | undefined; readonly asse…`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L19-L26`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/alchemy.run.ts:19-26` (offsets `571..927`, hash `7a9080fe03ac`)

</details>
