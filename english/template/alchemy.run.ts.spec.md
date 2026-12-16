# Module Specification: `alchemy.run.ts`

- **Source:** `template/alchemy.run.ts` (TypeScript, rev `a0379b7493c1`)
- **Coverage:** 6 explained · 0 partial · 0 opaque (6 declarations)

## Behaviors

### `appDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `appDir`: Calls `path.resolve(import.meta.dirname, "apps/app")`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L17`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/alchemy.run.ts:17-17` (offsets `487..548`, hash `68848fc7fe14`)

</details>

### `distDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `distDir`: Calls `path.join(appDir, "dist")`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L18`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/alchemy.run.ts:18-18` (offsets `549..591`, hash `8bc65995d470`)

</details>

### `VerifyApp` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `VerifyApp`: Calls `Alchemy.Action( "VerifyApp", (input: { readonly url: string | undefined; readonly asset…`.

<details>
<summary>Details & Provenance (`alchemy.run.ts:L20-L31`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/alchemy.run.ts:20-31` (offsets `593..1029`, hash `5d128531dc1c`)

</details>
