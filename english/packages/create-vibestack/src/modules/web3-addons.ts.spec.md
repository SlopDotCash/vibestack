# web3-addons.ts

*Source: [packages/create-vibestack/src/modules/web3-addons.ts](../../../../../packages/create-vibestack/src/modules/web3-addons.ts) · TypeScript · rev `28e408a1a365`*

## Behavior

### `buildRevmDriverMainRs(contractName)`

*Takes `contractName` (text); returns text.*

Returns ``#![forbid(unsafe_code)] // spec/vault/index.md, "Story: Deposit and withdraw" use revm::…`.

*Source: [web3-addons.ts:263–279](../../../../../packages/create-vibestack/src/modules/web3-addons.ts#L263-L279)*

### `applyWeb3Addons(targetDir, plan)`

*Takes `targetDir` (text) and `plan` (`ScaffoldPlan`).*

```mermaid
flowchart TD
    s1(["applyWeb3Addons"])
    s2["toPascal(plan.projectName)"]
    s1 --> s2
    s3{"plan.modules.includes(halmos)?"}
    s2 --> s3
    s4["writeFiles(targetDir, { [contracts/test/${c…"]
    s3 -- "Yes" --> s4
    s5{"plan.modules.includes(revm)?"}
    s3 --> s5
    s6["writeFiles(targetDir, { crates/driver-revm/…"]
    s5 -- "Yes" --> s6
    s7{"plan.modules.includes(trident)?"}
    s5 --> s7
    s8["toIdent(plan.projectName)"]
    s7 -- "Yes" --> s8
```

- Calls `toPascal(plan.projectName)`.
- If `plan.modules.includes("halmos")`, calls `writeFiles(targetDir, { [`contracts/test/${contractName}.halmos.t.sol`]: `// SPDX-Licen…`.
- If `plan.modules.includes("revm")`, calls `writeFiles(targetDir, { "crates/driver-revm/Cargo.toml": `[package] name = "${toIdent(p…`.
- When `plan.modules.includes("trident")`:
  - Calls `toIdent(plan.projectName)`.
  - Calls `writeFiles(targetDir, { "trident-tests/Cargo.toml": `[package] name = "${programName}_t…`.

*Source: [web3-addons.ts:281–343](../../../../../packages/create-vibestack/src/modules/web3-addons.ts#L281-L343)*
