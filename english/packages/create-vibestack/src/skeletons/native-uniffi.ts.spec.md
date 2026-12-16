# native-uniffi.ts

*Source: [packages/create-vibestack/src/skeletons/native-uniffi.ts](../../../../../packages/create-vibestack/src/skeletons/native-uniffi.ts) · TypeScript · rev `930478ce7cf6`*

## Behavior

### `buildPackageNativeSh(coreName, appPascal)`

*Takes `coreName` (`string`) and `appPascal` (`string`); returns `string`.*

Returns ``#!/usr/bin/env bash set -euo pipefail MODE="all" DRY_RUN=0 for arg in "$@"; do case "$ar…`.

*Source: [native-uniffi.ts:31–95](../../../../../packages/create-vibestack/src/skeletons/native-uniffi.ts#L31-L95)*

### `buildUniffiReleaseWorkflow(coreName)`

*Takes `coreName` (`string`); returns `string`.*

Returns ``name: Release Native Artifacts on: push: tags: ["v*"] workflow_dispatch: jobs: ios-xcfra…`.

*Source: [native-uniffi.ts:97–125](../../../../../packages/create-vibestack/src/skeletons/native-uniffi.ts#L97-L125)*

### `scaffoldNativeUniffi(plan)`

*Takes `plan` (`ScaffoldPlan`).*

- Calls `toIdent(plan.projectName)` (as `ident`).
- Sets `coreName` to ``${ident}_core``.
- Calls `toPascal(plan.projectName)` (as `appPascal`).
- Sets `genCrateName` to `"crates_core_gen"`.
- Calls `writeFiles(plan.targetDir, { ".gitignore": `${DEFAULT_GITIGNORE}target/\nios/.build/\ni…`.
- Calls `fs.chmodSync(path.join(plan.targetDir, "scripts/package-native.sh"), 0o755)`.
- Calls `fs.chmodSync(path.join(plan.targetDir, "android/gradlew"), 0o755)`.

*Source: [native-uniffi.ts:127–361](../../../../../packages/create-vibestack/src/skeletons/native-uniffi.ts#L127-L361)*
