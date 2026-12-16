# Module Specification: `tauri.ts`

- **Source:** `packages/create-vibestack/src/skeletons/tauri.ts` (TypeScript, rev `5d8512bec033`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `scaffoldTauri` (exported function)

- **Inputs:** `plan: ScaffoldPlan`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `ident`: Calls `toIdent(plan.projectName)`.
2. Sets `coreName` to ``${ident}_core``.
3. Sets `tauriName` to ``${ident}_tauri``.
4. Sets `genCrateName` to `"crates_core_gen"`.
5. Calls `writeFiles(plan.targetDir, { ".gitignore": `${DEFAULT_GITIGNORE}target/\nsrc-tauri/targ…`.

<details>
<summary>Details & Provenance (`tauri.ts:L26-L259`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/skeletons/tauri.ts:26-259` (offsets `504..7377`, hash `0109f107afd8`)

</details>
