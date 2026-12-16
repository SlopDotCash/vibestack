# Module Specification: `native-uniffi.ts`

- **Source:** `packages/create-vibestack/src/skeletons/native-uniffi.ts` (TypeScript, rev `930478ce7cf6`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Behaviors

### `buildPackageNativeSh` (function)

- **Inputs:** `coreName: string`, `appPascal: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``#!/usr/bin/env bash set -euo pipefail MODE="all" DRY_RUN=0 for arg in "$@"; do case "$ar…`.

<details>
<summary>Details & Provenance (`native-uniffi.ts:L31-L95`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/native-uniffi.ts:31-95` (offsets `897..2970`, hash `42a53ae496bd`)

</details>

### `buildUniffiReleaseWorkflow` (function)

- **Inputs:** `coreName: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``name: Release Native Artifacts on: push: tags: ["v*"] workflow_dispatch: jobs: ios-xcfra…`.

<details>
<summary>Details & Provenance (`native-uniffi.ts:L97-L125`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/native-uniffi.ts:97-125` (offsets `2972..3825`, hash `a1a1a3eb9aba`)

</details>

### `scaffoldNativeUniffi` (exported function)

- **Inputs:** `plan: ScaffoldPlan`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `ident`: Calls `toIdent(plan.projectName)`.
2. Sets `coreName` to ``${ident}_core``.
3. Stores as `appPascal`: Calls `toPascal(plan.projectName)`.
4. Sets `genCrateName` to `"crates_core_gen"`.
5. Calls `writeFiles(plan.targetDir, { ".gitignore": `${DEFAULT_GITIGNORE}target/\nios/.build/\ni…`.
6. Calls `fs.chmodSync(path.join(plan.targetDir, "scripts/package-native.sh"), 0o755)`.
7. Calls `fs.chmodSync(path.join(plan.targetDir, "android/gradlew"), 0o755)`.

<details>
<summary>Details & Provenance (`native-uniffi.ts:L127-L361`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/skeletons/native-uniffi.ts:127-361` (offsets `3827..10340`, hash `fa553f7302a3`)

</details>
