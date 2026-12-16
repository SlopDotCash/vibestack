# Module Specification: `hybrid.ts`

- **Source:** `packages/create-vibestack/src/skeletons/hybrid.ts` (TypeScript, rev `3ecbd5d1b6e5`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `scaffoldHybrid` (exported function)

- **Inputs:** `plan: ScaffoldPlan`, `backend: "rust" | "python"`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `apiIdent`: Calls `toIdent(plan.projectName)`.
2. Sets `apiPkg` to ``${apiIdent}_api``.
3. Sets `apiOwner` to `backend === "rust" ? { dir: "apps/api", lang: "rust" as const, targets: ["rust" as …`.
4. Sets `backendIgnore` to `backend === "rust" ? "target/\n" : PYTHON_GITIGNORE`.
5. Sets `files` to `{ ".gitignore": `${DEFAULT_GITIGNORE}${backendIgnore}`, ".nvmrc": "26.13.0\n", ".gi…`.
6. **If** `backend === "rust"`:
   1. Sets `genCrateName` to `"apps_api_gen"`.
   2. Mutates state: files["rust-toolchain.toml"] = RUST_TOOLCHAIN_TOML.
   3. Mutates state: files["apps/api/deny.toml"] = RUST_DENY_TOML.
   4. Mutates state: files["apps/api/Cargo.toml"] = buildRustCounterCargoToml({ packageName: apiPkg, genCrateNa….
   5. Mutates state: files["apps/api/src/lib.rs"] = buildRustCounterLibRs(genCrateName).
   6. Mutates state: files["apps/api/src/bin/driver.rs"] = buildRustCounterDriverRs(apiPkg, genCrateName).
   7. Mutates state: files["apps/api/tests/counter.rs"] = buildRustCounterTestRs(apiPkg).
   **Otherwise:**
      1. Mutates state: files["apps/api/pyproject.toml"] = buildPythonPyproject(`${plan.projectName}-api`, apiPkg).
      2. Mutates state: files[`apps/api/src/${apiPkg}/__init__.… = buildPythonCounterInit().
      3. Mutates state: files[`apps/api/src/${apiPkg}/service.p… = buildPythonCounterService().
      4. Mutates state: files["apps/api/tests/test_counter.py"] = buildPythonCounterTest(apiPkg).
      5. Mutates state: files["apps/api/tests/drivers/counter.p… = buildPythonCounterDriver(apiPkg).
7. Calls `writeFiles(plan.targetDir, files)`.

<details>
<summary>Details & Provenance (`hybrid.ts:L34-L171`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/skeletons/hybrid.ts:34-171` (offsets `684..5817`, hash `69e605c9ac8d`)

</details>
