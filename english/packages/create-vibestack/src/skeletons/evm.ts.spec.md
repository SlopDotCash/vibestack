# evm.ts

*Source: [packages/create-vibestack/src/skeletons/evm.ts](../../../../../packages/create-vibestack/src/skeletons/evm.ts) · TypeScript · rev `c45afedfa378`*

## Behavior

### `buildAnvilDriverTs(contractName)`

*Takes `contractName` (`string`); returns `string`.*

Returns ``${ANVIL_DRIVER_TYPES_AND_BOOTSTRAP}const CONTRACT_NAME = ${JSON.stringify(contractName)}…`.

*Source: [evm.ts:329–331](../../../../../packages/create-vibestack/src/skeletons/evm.ts#L329-L331)*

### `buildContractFiles(contractName)`

*Takes `contractName` (`string`); returns `Record<string, string>`.*

Returns `{ "contracts/foundry.toml": `[profile.default] src = "src" test = "test" script = "script…`.

*Source: [evm.ts:333–473](../../../../../packages/create-vibestack/src/skeletons/evm.ts#L333-L473)*

### `scaffoldEvm(plan)`

*Takes `plan` (`ScaffoldPlan`).*

Calls `toPascal(plan.projectName)` (as `contractName`), calls `plan.modules.includes("halmos")` (as `hasHalmos`), calls `plan.modules.includes("revm")` (as `hasRevm`), and calls `writeFiles(plan.targetDir, { ".gitignore": `${DEFAULT_GITIGNORE}contracts/out/\ncontrac…`.

*Source: [evm.ts:475–573](../../../../../packages/create-vibestack/src/skeletons/evm.ts#L475-L573)*
