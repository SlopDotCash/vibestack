# Module Specification: `_wire.ts`

- **Source:** `packages/vibestack/src/targets/test/_wire.ts` (TypeScript, rev `3fab640293bf`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Behaviors

### `emitAndPrepareRustRoot` (exported function)

- **Inputs:** `root: string`, `specs: Spec[]`, `models: Map<string, Model>`, `needed: readonly string[]`, `namespace: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `emitted`: Calls `emitRustOwner({ root, ownerDir: root, namespace, owner: makeTestOwnerConfig("rust", "ca…`.
2. Stores as `genDir`: Calls `path.join(root, "gen")`.
3. Calls `writeEmittedFiles(genDir, emitted.files)`.
4. Returns `genDir`.

<details>
<summary>Details & Provenance (`_wire.ts:L9-L28`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/test/_wire.ts:9-28` (offsets `344..790`, hash `c1d8fd88de59`)

</details>

### `emitAndRunPythonScript` (exported function)

- **Inputs:** `root: string`, `specs: Spec[]`, `models: Map<string, Model>`, `needed: readonly string[]`, `namespace: string`, `script: string`, `extraArgs: string[]`, `errorLabel: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `emitted`: Calls `emitPythonOwner({ root, ownerDir: root, namespace, owner: makeTestOwnerConfig("python",…`.
2. Calls `writeEmittedFiles(path.join(root, "gen"), emitted.files)`.
3. Stores as `r`: Calls `spawnSync("python3", ["-c", script, ...extraArgs], { cwd: root, encoding: "utf8", env: …`.
4. **If** `r.status !== 0`:
   1. **Throws** `new Error(`${errorLabel} (exit ${r.status}):\nSTDOUT:\n${r.stdout}\nSTDERR:\n${…`.
5. Returns `r.stdout`.

<details>
<summary>Details & Provenance (`_wire.ts:L30-L59`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/test/_wire.ts:30-59` (offsets `792..1600`, hash `82293ab2ea05`)

</details>
