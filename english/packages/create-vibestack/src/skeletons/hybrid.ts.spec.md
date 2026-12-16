# hybrid.ts

*Source: [packages/create-vibestack/src/skeletons/hybrid.ts](../../../../../packages/create-vibestack/src/skeletons/hybrid.ts) · TypeScript · rev `3ecbd5d1b6e5`*

## Behavior

### `scaffoldHybrid(plan, backend)`

*Takes `plan` (`ScaffoldPlan`) and `backend` (`"rust" | "python"`).*

- Calls `toIdent(plan.projectName)` (as `apiIdent`).
- Sets `apiPkg` to ``${apiIdent}_api``.
- Sets `apiOwner` to `backend === "rust" ? { dir: "apps/api", lang: "rust" as const, targets: ["rust" as …`.
- Sets `backendIgnore` to `"target/\n"` when `backend` is "rust", otherwise `PYTHON_GITIGNORE`.
- Sets `files` to `{ ".gitignore": `${DEFAULT_GITIGNORE}${backendIgnore}`, ".nvmrc": "26.13.0\n", ".gi…`.
- **If** `backend` is "rust":
  - Sets `genCrateName` to `"apps_api_gen"`.
  - Updates `files["rust-toolchain.toml"] = RUST_TOOLCHAIN_TOML`.
  - Updates `files["apps/api/deny.toml"] = RUST_DENY_TOML`.
  - Updates `files["apps/api/Cargo.toml"] = buildRustCounterCargoToml({ packageName: apiPkg, genCrateNa…`.
  - Updates `files["apps/api/src/lib.rs"] = buildRustCounterLibRs(genCrateName)`.
  - Updates `files["apps/api/src/bin/driver.rs"] = buildRustCounterDriverRs(apiPkg, genCrateName)`.
  - Updates `files["apps/api/tests/counter.rs"] = buildRustCounterTestRs(apiPkg)`.
- **Otherwise:**
  - Updates `files["apps/api/pyproject.toml"] = buildPythonPyproject(`${plan.projectName}-api`, apiPkg)`.
  - Updates `files[`apps/api/src/${apiPkg}/__init__.… = buildPythonCounterInit()`.
  - Updates `files[`apps/api/src/${apiPkg}/service.p… = buildPythonCounterService()`.
  - Updates `files["apps/api/tests/test_counter.py"] = buildPythonCounterTest(apiPkg)`.
  - Updates `files["apps/api/tests/drivers/counter.p… = buildPythonCounterDriver(apiPkg)`.
- Calls `writeFiles(plan.targetDir, files)`.

*Source: [hybrid.ts:34–171](../../../../../packages/create-vibestack/src/skeletons/hybrid.ts#L34-L171)*
