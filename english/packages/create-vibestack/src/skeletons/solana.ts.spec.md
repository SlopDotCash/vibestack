# Module Specification: `solana.ts`

- **Source:** `packages/create-vibestack/src/skeletons/solana.ts` (TypeScript, rev `9b269e0007ee`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Behaviors

### `buildLiteSvmDriverTs` (function)

- **Inputs:** `programName: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``// spec/vault/index.md, "Story: Deposit and withdraw lamports" import { createHash } fro…`.

<details>
<summary>Details & Provenance (`solana.ts:L48-L283`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/solana.ts:48-283` (offsets `1596..10386`, hash `3a194b8bad51`)

</details>

### `buildCodamaIdl` (function)

- **Inputs:** `programName: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `json({ kind: "rootNode", standard: "codama", version: "1.0.0", program: { kind: "progra…`.

<details>
<summary>Details & Provenance (`solana.ts:L285-L329`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/solana.ts:285-329` (offsets `10388..11959`, hash `471937003d27`)

</details>

### `buildProgramFiles` (function)

- **Inputs:** `programName: string`, `programDir: string`, `genCrateName: string`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Returns `{ [`${programDir}/Cargo.toml`]: `[package] name = "${programName}" version = "0.1.0" edit…`.

<details>
<summary>Details & Provenance (`solana.ts:L331-L455`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/create-vibestack/src/skeletons/solana.ts:331-455` (offsets `11961..15891`, hash `66b2cb03998e`)

</details>

### `scaffoldSolana` (exported function)

- **Inputs:** `plan: ScaffoldPlan`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `programName`: Calls `toIdent(plan.projectName)`.
2. Sets `programDir` to ``programs/${programName}``.
3. Stores as `hasTrident`: Calls `plan.modules.includes("trident")`.
4. Sets `genCrateName` to ``programs_${programName}_gen``.
5. Calls `writeFiles(plan.targetDir, { ".gitignore": `${DEFAULT_GITIGNORE}target/\n.anchor/\ntest…`.

<details>
<summary>Details & Provenance (`solana.ts:L457-L517`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/skeletons/solana.ts:457-517` (offsets `15893..19219`, hash `fbb8d38afe49`)

</details>
