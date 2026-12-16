# shared.ts

*Source: [packages/create-vibestack/src/skeletons/shared.ts](../../../../../packages/create-vibestack/src/skeletons/shared.ts) · TypeScript · rev `ba97e0286b06`*

## Types & Contracts

- **`RustWorkflowConfig`** *(interface)* — readonly `targetDirs: readonly string[]`, readonly `modelDir?: "apps/api"` · [shared.ts:312–315](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L312-L315)
- **`PythonWorkflowConfig`** *(interface)* — readonly `dir: string` · [shared.ts:317–319](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L317-L319)
- **`EvmWorkflowConfig`** *(interface)* — readonly `contractsDir: string`, readonly `halmos?: boolean` · [shared.ts:321–324](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L321-L324)
- **`SolanaWorkflowConfig`** *(interface)* — readonly `anchorToml: string` · [shared.ts:326–328](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L326-L328)
- **`CheckWorkflowOptions`** *(interface)* — readonly `node: boolean`, readonly `vibestackVersion?: string`, readonly `bombadil?: boolean`, readonly `ignoreScripts?: boolean`, readonly `rust?: RustWorkflowConfig`, readonly `python?: PythonWorkflowConfig`, readonly `evm?: EvmWorkflowConfig`, readonly `solana?: SolanaWorkflowConfig`, readonly `extraSpecCachePaths?: readonly string[]`, readonly `runCommand?: string`, readonly `beforeCheck?: readonly string[]`, readonly `afterCheck?: readonly string[]` · [shared.ts:330–344](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L330-L344)

## Behavior

### `isPlainRecord(value)`

*Returns `boolean`.*

Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

*Source: [shared.ts:6–8](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L6-L8)*

### `updateTextFile(filePath, transform)`

*Takes `filePath: string`, `transform: (content: string) => string`.*

Returns if `!fs.existsSync(filePath)`, calls `fs.readFileSync(filePath, "utf8")` (as `current`), calls `transform(current)` (as `updated`), and if `updated` is not `current`, calls `fs.writeFileSync(filePath, updated)`.

*Source: [shared.ts:10–15](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L10-L15)*

### `stripWorkspaceCatalogKeys(workspacePath, keys)`

*Takes `workspacePath: string`, `keys: readonly string[]`.*

Computes `keySet` as `new Set(keys)`, then calls `updateTextFile(workspacePath, (current) => { let inCatalog = false; return current .spl…`.

*Source: [shared.ts:17–40](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L17-L40)*

### `stripTurboReferences(turboPath, options)`

*Takes `turboPath: string`, `options: { readonly removeTasks?: readonly string[]; rea…`.*

- Returns if `!fs.existsSync(turboPath)`.
- Calls `JSON.parse(fs.readFileSync(turboPath, "utf8"))` (as `parsed`).
- Returns if `!isPlainRecord(parsed)`.
- **If** `options.removeGlobalEnv` and `Array.isArray(parsed.globalPassThroughEnv)`:
  - Computes `dropEnv` as `new Set(options.removeGlobalEnv)`.
  - Updates `parsed.globalPassThroughEnv = parsed.globalPassThroughEnv.filter( (entry) => typeof entry…`.
- **If** `isPlainRecord(parsed.tasks)`:
  - **For const taskName of options.removeTasks ?? []:**
    - Reads `delete parsed.tasks[taskName]`.
  - Computes `dropInputs` as `new Set(options.removeInputs ?? [])`.
  - Computes `dropDeps` as `new Set(options.removeDependsOn ?? [])`.
  - **For const task of Object.values(parsed.tasks):**
    - If `!isPlainRecord(task)`, reads `continue;`.
    - If `dropInputs.size` exceeds `0` and `Array.isArray(task.inputs)`, updates `task.inputs = task.inputs.filter((entry) => typeof entry !== "string" || …`.
    - If `dropDeps.size` exceeds `0` and `Array.isArray(task.dependsOn)`, updates `task.dependsOn = task.dependsOn.filter((entry) => typeof entry !== "string" …`.
- Calls `fs.writeFileSync(turboPath, `${JSON.stringify(parsed, null, 2)}\n`)`.

*Source: [shared.ts:42–75](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L42-L75)*

### `stripPackageJsonEntries(pkgPath, depKeys, scriptKeys)`

*Takes `pkgPath: string`, `depKeys: readonly string[]`, `scriptKeys: readonly string[]`.*

- Returns if `!fs.existsSync(pkgPath)`.
- Calls `JSON.parse(fs.readFileSync(pkgPath, "utf8"))` (as `parsed`).
- Returns if `!isPlainRecord(parsed)`.
- **For const field of ["dependencies", "devDependencies"] as const:**
  - Computes `group` as `parsed[field]`.
  - If `!isPlainRecord(group)`, reads `continue;`.
  - **For const key of depKeys:**
    - Reads `delete group[key]`.
- **If** `scriptKeys` is non-empty and `isPlainRecord(parsed.scripts)`:
  - **For const key of scriptKeys:**
    - Reads `delete parsed.scripts[key]`.
- Calls `fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`)`.

*Source: [shared.ts:77–94](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L77-L94)*

### `webOwnerEntry(runtime)`

*Takes `runtime: ScaffoldPlan["runtime"]`; returns `{ dir: string; lang: "ts"; runtime: "effect" | "plain"; faces: { effect: boolean; store: boolean; react: boolean; }; }`.*

Returns `{ dir: "apps/web", lang: "ts" as const, runtime, faces: { effect: runtime === "effect", s…`.

*Source: [shared.ts:96–103](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L96-L103)*

### `webPackageName(plan)`

*Takes `plan: ScaffoldPlan`; returns `string`.*

Returns ``${workspacePackagePrefix(plan)}web``.

*Source: [shared.ts:105–107](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L105-L107)*

### `polyglotRootPackageJson(plan, extraDevDependencies, extraScripts)`

*Takes `plan: ScaffoldPlan`, `extraDevDependencies: Readonly<Record<string, string>>`, `extraScripts: Readonly<Record<string, string>>`; returns `string`.*

Returns the result of `json({ name: plan.projectName, private: true, type: "module", engines: { node: ">=26" }…`.

*Source: [shared.ts:109–135](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L109-L135)*

### `REACT_VITE_CONFIG`

*Returns `"import react from \"@vitejs/plugin-react\";\nimport { vibestackVite } from \"vibestack/vite\";\nimport { defineConfig } from \"vite\";\n\nexport default defineConfig({\n plugins:…`.*

Computes `REACT_VITE_CONFIG` as ``import react from "@vitejs/plugin-react"; import { vibestackVite } from "vibestack…`.

*Source: [shared.ts:137–144](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L137-L144)*

### `reactWebPackageJson(plan, extraDependencies)`

*Takes `plan: ScaffoldPlan`, `extraDependencies: Readonly<Record<string, string>>`; returns `string`.*

Returns the result of `json({ name: webPackageName(plan), version: "0.1.0", private: true, type: "module", scr…`.

*Source: [shared.ts:146–177](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L146-L177)*

### `writeFiles(root, files)`

*Takes `root: string`, `files: Readonly<Record<string, string>>`.*

- **For const [rel, content] of Object.entries(files):**
  - Calls `path.join(root, rel)` (as `abs`).
  - Calls `fs.mkdirSync(path.dirname(abs), { recursive: true })`.
  - Calls `fs.writeFileSync(abs, content)`.

*Source: [shared.ts:179–185](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L179-L185)*

### `json(value)`

*Returns `string`.*

Returns ``${JSON.stringify(value, null, 2)}\n``.

*Source: [shared.ts:187–189](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L187-L189)*

### `toIdent(projectName)`

*Takes `projectName: string`; returns `string`.*

Calls `projectName.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").toLowerCase()` (as `cleaned`), returns `"app"` if `cleaned` is missing or false, and returns `/^[a-z]/.test(cleaned) ? cleaned : `app_${cleaned}``.

*Source: [shared.ts:191–195](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L191-L195)*

### `toPascal(name)`

*Takes `name: string`; returns `string`.*

Calls `name.split(/[^a-zA-Z0-9]+/).filter((part) => part.length > 0)` (as `parts`), returns `"App"` if `parts` is empty, calls `parts.map((p) => p[0]!.toUpperCase() + p.slice(1)).join("")` (as `joined`), and returns `/^[A-Za-z]/.test(joined) ? joined : `App${joined}``.

*Source: [shared.ts:197–202](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L197-L202)*

### `COUNTER_SPEC_MD`

*Returns `"# Counter\n\nA minimal verified counter machine.\n\n## Story: Count up\n\n> As a user, I want to increment a counter and reset it back to zero so I can track a total reliably.\n\…`.*

Computes `COUNTER_SPEC_MD` as ``# Counter A minimal verified counter machine. ## Story: Count up > As a user, I wa…`.

*Source: [shared.ts:204–241](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L204-L241)*

### `COUNTER_SPEC_INDEX_MD`

*Returns `"# Product\n\nWhat this product must do, area by area.\n\n- [Counter](./counter/)\n"`.*

Computes `COUNTER_SPEC_INDEX_MD` as ``# Product What this product must do, area by area. - [Counter](./counter/) ``.

*Source: [shared.ts:243–248](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L243-L248)*

### `DEFAULT_GITIGNORE`

*Returns `"node_modules/\ndist/\ngen/\n.cache/\n.spec-cache/\n.studio/\n.lemmascript/\n_apalache-out/\ncoverage/\n**/__traces__/bombadil/\n.env\n.env.*\n!.env.example\n.DS_Store\n"`.*

Computes `DEFAULT_GITIGNORE` as ``node_modules/ dist/ gen/ .cache/ .spec-cache/ .studio/ .lemmascript/ _apalache-out…`.

*Source: [shared.ts:250–264](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L250-L264)*

### `PYTHON_GITIGNORE`

*Returns `".venv/\n__pycache__/\n*.pyc\n*.pyo\n*.egg-info/\n.pytest_cache/\n.ruff_cache/\n.mypy_cache/\n.ty_cache/\n.hypothesis/\n.coverage\n.coverage.*\nbuild/\n"`.*

Computes `PYTHON_GITIGNORE` as ``.venv/ __pycache__/ *.pyc *.pyo *.egg-info/ .pytest_cache/ .ruff_cache/ .mypy_cach…`.

*Source: [shared.ts:266–279](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L266-L279)*

### `TS_ESLINT_CONFIG_JS`

*Returns `"import js from \"@eslint/js\";\nimport tseslint from \"typescript-eslint\";\nimport { vibestackConfig } from \"vibestack/eslint\";\n\nexport default vibestackConfig({\n root: imp…`.*

Computes `TS_ESLINT_CONFIG_JS` as ``import js from "@eslint/js"; import tseslint from "typescript-eslint"; import { vi…`.

*Source: [shared.ts:281–290](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L281-L290)*

### `buildBaseTsconfig(options)`

*Takes `options: { readonly jsx?: boolean; readonly include?: re…`; returns `string`.*

Returns the result of `json({ compilerOptions: { target: "es2023", module: "esnext", moduleResolution: "bundle…`.

*Source: [shared.ts:292–308](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L292-L308)*

### `BASE_TSCONFIG`

*Returns `string`.*

Calls `buildBaseTsconfig({ jsx: true })` (as `BASE_TSCONFIG`).

*Source: [shared.ts:310](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L310)*

### `resolveCiVibestackSpec(version)`

*Takes `version: string | undefined`; returns `{ readonly spec: string; readonly cacheTag: string; }`.*

- Computes `raw` as `version?.trim() ?? ""`.
- Returns `{ spec: VIBESTACK_LATEST_TARBALL, cacheTag: "latest" }` if `raw` is empty or `/^(?:file|link|workspace):/i.test(raw)` or `raw.startsWith(".")` or `raw.startsWith("/")`.
- **If** `/^https?:\/\//i.test(raw)`:
  - Calls `/\/v(\d+[0-9A-Za-z._-]*)\//.exec(raw)` (as `versionMatch`).
  - Computes `cacheTag` as `versionMatch?.[1] ? `v${versionMatch[1]}` : "tarball"`.
  - Returns `{ spec: raw, cacheTag }`.
- Calls `vibestackPackageSpec(raw)` (as `spec`).
- Computes `cacheTag` as `raw.replace(/[^0-9A-Za-z._-]+/g, "-") || "latest"`.
- Returns `{ spec, cacheTag }`.

*Source: [shared.ts:348–361](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L348-L361)*

### `formatIndentedPaths(paths, indent)`

*Takes `paths: readonly string[]`, `indent: string`; returns `string`.*

Returns the result of `paths.map((entry) => `${indent}${entry}`).join("\n")`.

*Source: [shared.ts:363–365](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L363-L365)*

### `formatHashFiles(patterns)`

*Takes `patterns: readonly string[]`; returns `string`.*

Returns the result of `patterns.map((pattern) => `'${pattern}'`).join(", ")`.

*Source: [shared.ts:367–369](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L367-L369)*

### `formatRustSetupSteps(rust)`

*Takes `rust: RustWorkflowConfig`; returns `string[]`.*

Computes `cargoPaths` as `[ "~/.cargo/registry/index", "~/.cargo/registry/cache", "~/.cargo/git/db", ...rust.…`, then returns `[ ` - uses: dtolnay/rust-toolchain@stable with: components: clippy, rustfmt`, ` - uses: t…`.

*Source: [shared.ts:371–434](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L371-L434)*

### `formatPythonSyncStep(python)`

*Takes `python: PythonWorkflowConfig`; returns `string`.*

Computes `lockPath` as `python.dir === "." ? "uv.lock" : `${python.dir}/uv.lock``, computes `bin` as ``${python.dir}/.venv/bin``, computes `syncPrefix` as `python.dir === "." ? "uv sync" : `uv sync --directory ${python.dir}``, and returns `` - name: Sync Python dependencies run: | if [ -f ${lockPath} ]; then ${syncPrefix} --fro…`.

*Source: [shared.ts:436–450](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L436-L450)*

### `formatBrowserSetupSteps()`

*Returns `string[]`.*

Computes `version` as `"0.7.10"`, then returns `[ ` - uses: actions/cache@v6 continue-on-error: true with: path: | node_modules/@antithes…`.

*Source: [shared.ts:452–473](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L452-L473)*

### `baseCheckWorkflow(optionsOrCommand?)`

*Takes `optionsOrCommand: string | CheckWorkflowOptions`; returns `string`.*

- Computes `options` as `typeof optionsOrCommand === "string" ? { node: true, ignoreScripts: true, runComman…`.
- Computes `cliInfo` as `options.node ? undefined : resolveCiVibestackSpec(options.vibestackVersion)`.
- Computes `envLines` as `[]`.
- **If** `options.rust`:
  - Calls `envLines.push(' CARGO_INCREMENTAL: "0"')`.
  - Calls `envLines.push(" CARGO_TERM_COLOR: always")`.
  - Calls `envLines.push(" RUSTC_WRAPPER: sccache")`.
  - Calls `envLines.push(' CARGO_PROFILE_DEV_DEBUG: "0"')`.
- **If** `options.python`:
  - Computes `pycache` as `options.python.dir === "." ? ".spec-cache/pycache" : "${{ github.workspace }}/.spec…`.
  - Calls `envLines.push(` PYTHONPYCACHEPREFIX: ${pycache}`)`.
- Computes `specCachePaths` as `[ ...[".spec-cache", ...(options.extraSpecCachePaths ?? [])].flatMap((dir) => dir.e…`.
- Computes `specKeyPatterns` as `[]`.
- If `options.node`, calls `specKeyPatterns.push("pnpm-lock.yaml", ".nvmrc")`.
- If `options.rust`, calls `specKeyPatterns.push("**/Cargo.lock", "**/Cargo.toml", "**/rust-toolchain.toml")`.
- If `options.python`, calls `specKeyPatterns.push("**/uv.lock", "**/pyproject.toml")`.
- If `options.evm`, calls `specKeyPatterns.push(`${options.evm.contractsDir}/foundry.toml`)`.
- If `options.solana`, calls `specKeyPatterns.push(options.solana.anchorToml)`.
- Calls `specKeyPatterns.push("vibestack.json")`.
- Computes `specHashExpr` as ``\${{ hashFiles(${formatHashFiles(specKeyPatterns)}) }}``.
- Computes `steps` as `[ " - uses: actions/checkout@v7", ]`.
- **If** `options.node`:
  - Calls `steps.push( " - uses: pnpm/action-setup@v6", ` - uses: actions/setup-node@v7 with: node…`.
- **Otherwise:**
  - Computes `{ spec, cacheTag }` as `cliInfo`.
  - Calls `/^v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(cacheTag)` (as `pinned`).
  - Calls `createHash("sha256").update(spec).digest("hex").slice(0, 20)` (as `source`).
  - Calls `steps.push( ` - uses: actions/setup-node@v7 with: node-version: "26"`, ` - id: vibestac…`.
  - If `options.bombadil`, calls `steps.push(...formatBrowserSetupSteps())`.
- If `options.rust`, calls `steps.push(...formatRustSetupSteps(options.rust))`.
- **If** `options.python`:
  - Calls `steps.push( ` - uses: astral-sh/setup-uv@v6 with: enable-cache: true cache-dependency-g…`.
- **Otherwise:**
  - If `options.evm?.halmos`, calls `steps.push( ` - uses: astral-sh/setup-uv@v6 with: enable-cache: true`, ` - name: Instal…`.
- **If** `options.evm`:
  - Computes `foundryToml` as ``${options.evm.contractsDir}/foundry.toml``.
  - Calls `steps.push( ` - id: foundry-cache continue-on-error: true uses: actions/cache@v6 with: …`.
- If `options.solana`, calls `steps.push( ` - uses: actions/cache@v6 continue-on-error: true with: path: | ~/.local/s…`.
- Computes `formalKey` as `options.node ? "vibestack-formal-${{ runner.os }}-${{ runner.arch }}-${{ hashFiles(…`.
- Calls `steps.push( ` - uses: actions/cache@v6 continue-on-error: true with: path: | ~/.cache/v…`.
- **If** `options.node`:
  - **If** `options.runCommand`:
    - Calls `steps.push(` - run: ${options.runCommand}`)`.
  - **Otherwise:**
    - Computes `installCmd` as `options.ignoreScripts === false ? "pnpm install --frozen-lockfile" : "pnpm install …`.
    - Calls `steps.push(` - run: ${installCmd} --prefer-offline`)`.
    - If `options.python`, calls `steps.push(formatPythonSyncStep(options.python))`.
    - Calls `steps.push( " - run: pnpm exec vibestack doctor --install", ...(options.beforeCheck ?? …`.
- **Otherwise:**
  - If `options.python`, calls `steps.push(formatPythonSyncStep(options.python))`.
  - Calls `steps.push( " - run: vibestack doctor --install", " - run: vibestack check --frozen", )`.
- If `options.runCommand` is missing or false, calls `steps.push(` - run: ${options.node ? "pnpm exec " : ""}vibestack qa run --summary`)`.
- If `options.rust`, calls `steps.push(` - name: Prove the generated Rust model if: steps.rust-cache.outputs.kani =…`.
- Calls `steps.push( ` - if: >- success() && steps.spec-cache.outputs.cache-primary-key != '' &&…`.
- Computes `envBlock` as `envLines.length > 0 ? ` env:\n${envLines.join("\n")}\n` : ""`.
- Returns ``name: check on: push: branches: [main] pull_request: concurrency: group: check-\${{ gith…`.

*Source: [shared.ts:475–732](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L475-L732)*
