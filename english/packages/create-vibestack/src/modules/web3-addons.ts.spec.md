# web3-addons.ts

*Source: [packages/create-vibestack/src/modules/web3-addons.ts](../../../../../packages/create-vibestack/src/modules/web3-addons.ts) · TypeScript · rev `28e408a1a365`*

## Behavior

### `buildRevmDriverMainRs(contractName)`

*Takes `contractName` (`string`); returns `string`.*

Returns ``#![forbid(unsafe_code)] // spec/vault/index.md, "Story: Deposit and withdraw" use revm::…`.

*Source: [web3-addons.ts:263–279](../../../../../packages/create-vibestack/src/modules/web3-addons.ts#L263-L279)*

### `applyWeb3Addons(targetDir, plan)`

*Takes `targetDir` (`string`) and `plan` (`ScaffoldPlan`).*

- Calls `toPascal(plan.projectName)` (as `contractName`).
- If `plan.modules.includes("halmos")`, calls `writeFiles(targetDir, { [`contracts/test/${contractName}.halmos.t.sol`]: `// SPDX-Licen…`.
- If `plan.modules.includes("revm")`, calls `writeFiles(targetDir, { "crates/driver-revm/Cargo.toml": `[package] name = "${toIdent(p…`.
- **If** `plan.modules.includes("trident")`:
  - Calls `toIdent(plan.projectName)` (as `programName`).
  - Calls `writeFiles(targetDir, { "trident-tests/Cargo.toml": `[package] name = "${programName}_t…`.

*Source: [web3-addons.ts:281–343](../../../../../packages/create-vibestack/src/modules/web3-addons.ts#L281-L343)*
