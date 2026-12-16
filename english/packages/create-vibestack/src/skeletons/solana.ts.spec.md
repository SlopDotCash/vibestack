# solana.ts

*Source: [packages/create-vibestack/src/skeletons/solana.ts](../../../../../packages/create-vibestack/src/skeletons/solana.ts) · TypeScript · rev `9b269e0007ee`*

## Behavior

### `buildLiteSvmDriverTs(programName)`

*Takes `programName` (`string`); returns `string`.*

Returns ``// spec/vault/index.md, "Story: Deposit and withdraw lamports" import { createHash } fro…`.

*Source: [solana.ts:48–283](../../../../../packages/create-vibestack/src/skeletons/solana.ts#L48-L283)*

### `buildCodamaIdl(programName)`

*Takes `programName` (`string`); returns `string`.*

Returns the result of `json({ kind: "rootNode", standard: "codama", version: "1.0.0", program: { kind: "progra…`.

*Source: [solana.ts:285–329](../../../../../packages/create-vibestack/src/skeletons/solana.ts#L285-L329)*

### `buildProgramFiles(programName, programDir, genCrateName)`

*Takes `programName` (`string`), `programDir` (`string`), and `genCrateName` (`string`); returns `Record<string, string>`.*

Returns `{ [`${programDir}/Cargo.toml`]: `[package] name = "${programName}" version = "0.1.0" edit…`.

*Source: [solana.ts:331–455](../../../../../packages/create-vibestack/src/skeletons/solana.ts#L331-L455)*

### `scaffoldSolana(plan)`

*Takes `plan` (`ScaffoldPlan`).*

- Calls `toIdent(plan.projectName)` (as `programName`).
- Sets `programDir` to ``programs/${programName}``.
- Calls `plan.modules.includes("trident")` (as `hasTrident`).
- Sets `genCrateName` to ``programs_${programName}_gen``.
- Calls `writeFiles(plan.targetDir, { ".gitignore": `${DEFAULT_GITIGNORE}target/\n.anchor/\ntest…`.

*Source: [solana.ts:457–517](../../../../../packages/create-vibestack/src/skeletons/solana.ts#L457-L517)*
