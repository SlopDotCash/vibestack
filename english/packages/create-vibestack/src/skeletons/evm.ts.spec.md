# Module Specification: `evm.ts`

- **Source:** `packages/create-vibestack/src/skeletons/evm.ts` (TypeScript, rev `c45afedfa378`)
- **Coverage:** 6 explained · 0 partial · 0 opaque (6 declarations)

## Behaviors

### `buildAnvilDriverTs` (function)

- **Inputs:** `contractName: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${ANVIL_DRIVER_TYPES_AND_BOOTSTRAP}const CONTRACT_NAME = ${JSON.stringify(contractName)}…`.

<details>
<summary>Details & Provenance (`evm.ts:L329-L331`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/evm.ts:329-331` (offsets `11518..11811`, hash `82a16cb217e8`)

</details>

### `buildContractFiles` (function)

- **Inputs:** `contractName: string`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Returns `{ "contracts/foundry.toml": `[profile.default] src = "src" test = "test" script = "script…`.

<details>
<summary>Details & Provenance (`evm.ts:L333-L473`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/create-vibestack/src/skeletons/evm.ts:333-473` (offsets `11813..16134`, hash `893fbdc5481e`)

</details>

### `scaffoldEvm` (exported function)

- **Inputs:** `plan: ScaffoldPlan`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `contractName`: Calls `toPascal(plan.projectName)`.
2. Stores as `hasHalmos`: Calls `plan.modules.includes("halmos")`.
3. Stores as `hasRevm`: Calls `plan.modules.includes("revm")`.
4. Calls `writeFiles(plan.targetDir, { ".gitignore": `${DEFAULT_GITIGNORE}contracts/out/\ncontrac…`.

<details>
<summary>Details & Provenance (`evm.ts:L475-L573`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/skeletons/evm.ts:475-573` (offsets `16136..20235`, hash `61d795df55d0`)

</details>
