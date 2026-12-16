# Module Specification: `web3-addons.ts`

- **Source:** `packages/create-vibestack/src/modules/web3-addons.ts` (TypeScript, rev `28e408a1a365`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Behaviors

### `buildRevmDriverMainRs` (function)

- **Inputs:** `contractName: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``#![forbid(unsafe_code)] // spec/vault/index.md, "Story: Deposit and withdraw" use revm::…`.

<details>
<summary>Details & Provenance (`web3-addons.ts:L263-L279`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/modules/web3-addons.ts:263-279` (offsets `9464..10058`, hash `0afa6f3c0e2d`)

</details>

### `applyWeb3Addons` (exported function)

- **Inputs:** `targetDir: string`, `plan: ScaffoldPlan`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `contractName`: Calls `toPascal(plan.projectName)`.
2. **If** `plan.modules.includes("halmos")`:
   1. Calls `writeFiles(targetDir, { [`contracts/test/${contractName}.halmos.t.sol`]: `// SPDX-Licen…`.
3. **If** `plan.modules.includes("revm")`:
   1. Calls `writeFiles(targetDir, { "crates/driver-revm/Cargo.toml": `[package] name = "${toIdent(p…`.
4. **If** `plan.modules.includes("trident")`:
   1. Stores as `programName`: Calls `toIdent(plan.projectName)`.
   2. Calls `writeFiles(targetDir, { "trident-tests/Cargo.toml": `[package] name = "${programName}_t…`.

<details>
<summary>Details & Provenance (`web3-addons.ts:L281-L343`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/modules/web3-addons.ts:281-343` (offsets `10060..11801`, hash `43b30209d8b8`)

</details>
