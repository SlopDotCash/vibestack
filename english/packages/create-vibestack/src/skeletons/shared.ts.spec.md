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

*Takes `value`; returns `boolean`.*

Returns whether the value is an object and the value is set and `!Array.isArray(value)`.

*Source: [shared.ts:6–8](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L6-L8)*

### `updateTextFile(filePath, transform)`

*Takes `filePath` (`string`) and `transform` (`(content: string) => string`).*

Returns if `!fs.existsSync(filePath)`, calls `fs.readFileSync(filePath, "utf8")`, calls `transform(current)`, and if the updated is not the current, calls `fs.writeFileSync(filePath, updated)`.

*Source: [shared.ts:10–15](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L10-L15)*

### `stripWorkspaceCatalogKeys(workspacePath, keys)`

*Takes `workspacePath` (`string`) and `keys` (`readonly string[]`).*

Sets the key set to `new Set(keys)`, then calls `updateTextFile(workspacePath, (current) => { let inCatalog = false; return current .spl…`.

*Source: [shared.ts:17–40](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L17-L40)*

### `stripTurboReferences(turboPath, options)`

*Takes `turboPath` (`string`) and `options` (`{ readonly removeTasks?: readonly string[]; readonly remove…`).*

- Returns if `!fs.existsSync(turboPath)`.
- Calls `JSON.parse(fs.readFileSync(turboPath, "utf8"))`.
- Returns if `!isPlainRecord(parsed)`.
- When `options.removeGlobalEnv` and `Array.isArray(parsed.globalPassThroughEnv)`:
  - Sets the drop environment to `new Set(options.removeGlobalEnv)`.
  - Updates `parsed.globalPassThroughEnv = parsed.globalPassThroughEnv.filter( (entry) => typeof entry…`.
- When `isPlainRecord(parsed.tasks)`:
  - Walks through each task name in `options.removeTasks ?? []`:
    - Reads `delete parsed.tasks[taskName]`.
  - Sets the drop inputs to `new Set(options.removeInputs ?? [])`.
  - Sets the drop deps to `new Set(options.removeDependsOn ?? [])`.
  - Walks through each task in `Object.values(parsed.tasks)`:
    - When `isPlainRecord(task)`:
      - If the drop inputs' size exceeds 0 and `Array.isArray(task.inputs)`, updates `task.inputs = task.inputs.filter((entry) => typeof entry !== "string" || …`.
      - If the drop deps' size exceeds 0 and `Array.isArray(task.dependsOn)`, updates `task.dependsOn = task.dependsOn.filter((entry) => typeof entry !== "string" …`.
- Calls `fs.writeFileSync(turboPath, `${JSON.stringify(parsed, null, 2)}\n`)`.

*Source: [shared.ts:42–75](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L42-L75)*

### `stripPackageJsonEntries(pkgPath, depKeys, scriptKeys?)`

*Takes `pkgPath` (`string`), `depKeys` (`readonly string[]`), and optional `scriptKeys` (`readonly string[]`).*

- Returns if `!fs.existsSync(pkgPath)`.
- Calls `JSON.parse(fs.readFileSync(pkgPath, "utf8"))`.
- Returns if `!isPlainRecord(parsed)`.
- Walks through each field in `["dependencies", "devDependencies"] as const`:
  - Sets the group to the entry for the field in parsed.
  - When `isPlainRecord(group)`:
    - Walks through each key in the dep keys:
      - Reads `delete group[key]`.
- When the script keys is non-empty and `isPlainRecord(parsed.scripts)`:
  - Walks through each key in the script keys:
    - Reads `delete parsed.scripts[key]`.
- Calls `fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`)`.

*Source: [shared.ts:77–94](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L77-L94)*

### `webOwnerEntry(runtime)`

*Takes `runtime` (`ScaffoldPlan["runtime"]`); returns `{ dir: string; lang: "ts"; runtime: "effect" | "plain"; faces: { effect: boolean; store: boolean; react: boolean; }; }`.*

Returns whether `{ dir: "apps/web", lang: "ts" as const, runtime, faces: { effect: runtime` is `"effect", s…`.

*Source: [shared.ts:96–103](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L96-L103)*

### `webPackageName(plan)`

*Takes `plan` (`ScaffoldPlan`); returns `string`.*

Returns ``${workspacePackagePrefix(plan)}web``.

*Source: [shared.ts:105–107](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L105-L107)*

### `polyglotRootPackageJson(plan, extraDevDependencies?, extraScripts?)`

*Takes `plan` (`ScaffoldPlan`), optional `extraDevDependencies` (`Readonly<Record<string, string>>`), and optional `extraScripts` (`Readonly<Record<string, string>>`); returns `string`.*

Delegates to `json({ name: plan.projectName, private: true, type: "module", engines: { node: ">=26" }…`.

*Source: [shared.ts:109–135](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L109-L135)*

### `REACT_VITE_CONFIG`

*Returns `"import react from \"@vitejs/plugin-react\";\nimport { vibestackVite } from \"vibestack/vite\";\nimport { defineConfig } from \"vite\";\n\nexport default defineConfig({\n plugins:…`.*

Sets the react vite config (`REACT_VITE_CONFIG`) to ``import react from "@vitejs/plugin-react"; import { vibestackVite } from "vibestack…`.

*Source: [shared.ts:137–144](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L137-L144)*

### `reactWebPackageJson(plan, extraDependencies?)`

*Takes `plan` (`ScaffoldPlan`) and optional `extraDependencies` (`Readonly<Record<string, string>>`); returns `string`.*

Delegates to `json({ name: webPackageName(plan), version: "0.1.0", private: true, type: "module", scr…`.

*Source: [shared.ts:146–177](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L146-L177)*

### `writeFiles(root, files)`

*Takes `root` (`string`) and `files` (`Readonly<Record<string, string>>`).*

- For each `[rel, content]` in `Object.entries(files)`:
  - Calls `path.join(root, rel)`.
  - Calls `fs.mkdirSync(path.dirname(abs), { recursive: true })`.
  - Calls `fs.writeFileSync(abs, content)`.

*Source: [shared.ts:179–185](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L179-L185)*

### `json(value)`

*Takes `value`; returns `string`.*

Returns ``${JSON.stringify(value, null, 2)}\n``.

*Source: [shared.ts:187–189](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L187-L189)*

### `toIdent(projectName)`

*Takes `projectName` (`string`); returns `string`.*

Calls `projectName.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").toLowerCase()`, then returns "app" when the cleaned is missing, otherwise returns `/^[a-z]/.test(cleaned) ? cleaned : `app_${cleaned}``.

*Source: [shared.ts:191–195](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L191-L195)*

### `toPascal(name)`

*Takes `name` (`string`); returns `string`.*

Calls `name.split(/[^a-zA-Z0-9]+/).filter((part) => part.length > 0)`, returns "App" if the parts is empty, calls `parts.map((p) => p[0]!.toUpperCase() + p.slice(1)).join("")`, and returns `/^[A-Za-z]/.test(joined) ? joined : `App${joined}``.

*Source: [shared.ts:197–202](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L197-L202)*

### `COUNTER_SPEC_MD`

*Returns `"# Counter\n\nA minimal verified counter machine.\n\n## Story: Count up\n\n> As a user, I want to increment a counter and reset it back to zero so I can track a total reliably.\n\…`.*

Sets the counter spec md (`COUNTER_SPEC_MD`) to whether ``# Counter A minimal verified counter machine. ## Story: Count up` exceeds `As a user, I wa…`.

*Source: [shared.ts:204–241](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L204-L241)*

### `COUNTER_SPEC_INDEX_MD`

*Returns `"# Product\n\nWhat this product must do, area by area.\n\n- [Counter](./counter/)\n"`.*

Sets the counter spec index md (`COUNTER_SPEC_INDEX_MD`) to ``# Product What this product must do, area by area. - [Counter](./counter/) ``.

*Source: [shared.ts:243–248](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L243-L248)*

### `DEFAULT_GITIGNORE`

*Returns `"node_modules/\ndist/\ngen/\n.cache/\n.spec-cache/\n.studio/\n.lemmascript/\n_apalache-out/\ncoverage/\n**/__traces__/bombadil/\n.env\n.env.*\n!.env.example\n.DS_Store\n"`.*

Sets the default gitignore (`DEFAULT_GITIGNORE`) to ``node_modules/ dist/ gen/ .cache/ .spec-cache/ .studio/ .lemmascript/ _apalache-out…`.

*Source: [shared.ts:250–264](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L250-L264)*

### `PYTHON_GITIGNORE`

*Returns `".venv/\n__pycache__/\n*.pyc\n*.pyo\n*.egg-info/\n.pytest_cache/\n.ruff_cache/\n.mypy_cache/\n.ty_cache/\n.hypothesis/\n.coverage\n.coverage.*\nbuild/\n"`.*

Sets the python gitignore (`PYTHON_GITIGNORE`) to ``.venv/ __pycache__/ *.pyc *.pyo *.egg-info/ .pytest_cache/ .ruff_cache/ .mypy_cach…`.

*Source: [shared.ts:266–279](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L266-L279)*

### `TS_ESLINT_CONFIG_JS`

*Returns `"import js from \"@eslint/js\";\nimport tseslint from \"typescript-eslint\";\nimport { vibestackConfig } from \"vibestack/eslint\";\n\nexport default vibestackConfig({\n root: imp…`.*

Sets the ts eslint config js (`TS_ESLINT_CONFIG_JS`) to ``import js from "@eslint/js"; import tseslint from "typescript-eslint"; import { vi…`.

*Source: [shared.ts:281–290](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L281-L290)*

### `buildBaseTsconfig(options?)`

*Takes optional `options` (`{ readonly jsx?: boolean; readonly include?: readonly strin…`); returns `string`.*

Delegates to `json({ compilerOptions: { target: "es2023", module: "esnext", moduleResolution: "bundle…`.

*Source: [shared.ts:292–308](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L292-L308)*

### `BASE_TSCONFIG`

*Returns `string`.*

Calls `buildBaseTsconfig({ jsx: true })`.

*Source: [shared.ts:310](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L310)*

### `resolveCiVibestackSpec(version)`

*Takes `version` (`string | undefined`); returns `{ readonly spec: string; readonly cacheTag: string; }`.*

- Sets the raw to version?.trim() ?? ".
- Returns `{ spec: VIBESTACK_LATEST_TARBALL, cacheTag: "latest" }` if the raw is empty or `/^(?:file|link|workspace):/i.test(raw)` or the raw starts with "." or the raw starts with "/".
- When `/^https?:\/\//i.test(raw)`:
  - Calls `/\/v(\d+[0-9A-Za-z._-]*)\//.exec(raw)`.
  - Sets the cache tag to ``v${versionMatch[1]}`` when `versionMatch?.[1]`, otherwise "tarball".
  - Returns `{ spec: raw, cacheTag }`.
- Calls `vibestackPackageSpec(raw)`.
- Sets the cache tag to raw.replace(/[^0-9A-Za-z._-]+/g, "-") || "latest.
- Returns `spec` and `cacheTag`.

*Source: [shared.ts:348–361](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L348-L361)*

### `formatIndentedPaths(paths, indent)`

*Takes `paths` (`readonly string[]`) and `indent` (`string`); returns `string`.*

Delegates to `paths.map((entry) => `${indent}${entry}`).join("\n")`.

*Source: [shared.ts:363–365](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L363-L365)*

### `formatHashFiles(patterns)`

*Takes `patterns` (`readonly string[]`); returns `string`.*

Delegates to `patterns.map((pattern) => `'${pattern}'`).join(", ")`.

*Source: [shared.ts:367–369](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L367-L369)*

### `formatRustSetupSteps(rust)`

*Takes `rust` (`RustWorkflowConfig`); returns `string[]`.*

Sets the cargo paths to `[ "~/.cargo/registry/index", "~/.cargo/registry/cache", "~/.cargo/git/db", ...rust.…`, then returns `[ ` - uses: dtolnay/rust-toolchain@stable with: components: clippy, rustfmt`, ` - uses: t…`.

*Source: [shared.ts:371–434](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L371-L434)*

### `formatPythonSyncStep(python)`

*Takes `python` (`PythonWorkflowConfig`); returns `string`.*

Sets the lock path to "uv.lock" when the python's directory is ".", otherwise ``${python.dir}/uv.lock``, sets the bin to ``${python.dir}/.venv/bin``, sets the sync prefix to "uv sync" when the python's directory is ".", otherwise ``uv sync --directory ${python.dir}``, and returns `` - name: Sync Python dependencies run: | if [ -f ${lockPath} ]; then ${syncPrefix} --fro…`.

*Source: [shared.ts:436–450](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L436-L450)*

### `formatBrowserSetupSteps()`

*Returns `string[]`.*

Sets the version to "0.7.10", then returns `[ ` - uses: actions/cache@v6 continue-on-error: true with: path: | node_modules/@antithes…`.

*Source: [shared.ts:452–473](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L452-L473)*

### `baseCheckWorkflow(optionsOrCommand?)`

*Takes optional `optionsOrCommand` (`string | CheckWorkflowOptions`); returns `string`.*

- Sets the options to whether `typeof optionsOrCommand` is `"string" ? { node: true, ignoreScripts: true, runComman…`.
- Sets the CLI info to nothing (`undefined`) when `options.node`, otherwise `resolveCiVibestackSpec(options.vibestackVersion)`.
- Sets the environment lines to an empty list.
- When `options.rust`:
  - Appends ' CARGO_INCREMENTAL: "0"' to the environment lines.
  - Appends " CARGO_TERM_COLOR: always" to the environment lines.
  - Appends " RUSTC_WRAPPER: sccache" to the environment lines.
  - Appends ' CARGO_PROFILE_DEV_DEBUG: "0"' to the environment lines.
- When `options.python`:
  - Sets the pycache to ".spec-cache/pycache" when the options's python directory is ".", otherwise ${{ github.workspace }}/.spec….
  - Appends `` PYTHONPYCACHEPREFIX: ${pycache}`` to the environment lines.
- Sets the spec cache paths to `[ ...[".spec-cache", ...(options.extraSpecCachePaths ?? [])].flatMap((dir) => dir.e…`.
- Sets the spec key patterns to an empty list.
- If `options.node`, appends "pnpm-lock.yaml" to the spec key patterns.
- If `options.rust`, appends "**/Cargo.lock" to the spec key patterns.
- If `options.python`, appends "**/uv.lock" to the spec key patterns.
- If `options.evm`, appends ``${options.evm.contractsDir}/foundry.toml`` to the spec key patterns.
- If `options.solana`, appends the options's solana anchor toml to the spec key patterns.
- Appends "vibestack.json" to the spec key patterns.
- Sets the spec hash expr to ``\${{ hashFiles(${formatHashFiles(specKeyPatterns)}) }}``.
- Sets the steps to `[ " - uses: actions/checkout@v7", ]`.
- When `options.node`:
  - Appends " - uses: pnpm/action-setup@v6" to the steps.
- Otherwise:
  - Sets `{ spec, cacheTag }` to the CLI info.
  - Calls `/^v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(cacheTag)`.
  - Calls `createHash("sha256").update(spec).digest("hex").slice(0, 20)`.
  - Appends `` - uses: actions/setup-node@v7 with: node-version: "26"`` to the steps.
  - If `options.bombadil`, appends `...formatBrowserSetupSteps()` to the steps.
- If `options.rust`, appends `...formatRustSetupSteps(options.rust)` to the steps.
- When `options.python`:
  - Appends `` - uses: astral-sh/setup-uv@v6 with: enable-cache: true ca…` to the steps.
- Otherwise:
  - If `options.evm?.halmos`, appends `` - uses: astral-sh/setup-uv@v6 with: enable-cache: true`` to the steps.
- When `options.evm`:
  - Sets the foundry toml to ``${options.evm.contractsDir}/foundry.toml``.
  - Appends `` - id: foundry-cache continue-on-error: true uses: actions…` to the steps.
- If `options.solana`, appends `` - uses: actions/cache@v6 continue-on-error: true with: pa…` to the steps.
- Sets the formal key to `options.node ? "vibestack-formal-${{ runner.os }}-${{ runner.arch }}-${{ hashFiles(…`.
- Appends `` - uses: actions/cache@v6 continue-on-error: true with: pa…` to the steps.
- When `options.node`:
  - When `options.runCommand`:
    - Appends `` - run: ${options.runCommand}`` to the steps.
  - Otherwise:
    - Sets the install cmd to "pnpm install --frozen-lockfile" when the options' ignore scripts is false, otherwise pnpm install ….
    - Appends `` - run: ${installCmd} --prefer-offline`` to the steps.
    - If `options.python`, appends `formatPythonSyncStep(options.python)` to the steps.
    - Appends " - run: pnpm exec vibestack doctor --install" to the steps.
- Otherwise:
  - If `options.python`, appends `formatPythonSyncStep(options.python)` to the steps.
  - Appends " - run: vibestack doctor --install" to the steps.
- If the options' run command is missing, appends `` - run: ${options.node ? "pnpm exec " : ""}vibestack qa ru…` to the steps.
- If `options.rust`, appends `` - name: Prove the generated Rust model if: steps.rust-cac…` to the steps.
- Appends whether `` - if:` exceeds `- success() && steps.spec-cache.outputs.cache-prim…` to the steps.
- Sets the environment block to `` env:\n${envLines.join("\n")}\n`` when the environment lines is non-empty, otherwise "".
- Returns ``name: check on: push: branches: [main] pull_request: concurrency: group: check-\${{ gith…`.

*Source: [shared.ts:475–732](../../../../../packages/create-vibestack/src/skeletons/shared.ts#L475-L732)*
