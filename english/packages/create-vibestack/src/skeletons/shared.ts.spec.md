# Module Specification: `shared.ts`

- **Source:** `packages/create-vibestack/src/skeletons/shared.ts` (TypeScript, rev `ba97e0286b06`)
- **Coverage:** 34 explained · 0 partial · 0 opaque (34 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `RustWorkflowConfig` | readonly `targetDirs: readonly string[]`, readonly `modelDir?: "apps/api"` | `shared.ts:L312-L315` |
| export interface | `PythonWorkflowConfig` | readonly `dir: string` | `shared.ts:L317-L319` |
| export interface | `EvmWorkflowConfig` | readonly `contractsDir: string`, readonly `halmos?: boolean` | `shared.ts:L321-L324` |
| export interface | `SolanaWorkflowConfig` | readonly `anchorToml: string` | `shared.ts:L326-L328` |
| export interface | `CheckWorkflowOptions` | readonly `node: boolean`, readonly `vibestackVersion?: string`, readonly `bombadil?: boolean`, readonly `ignoreScripts?: boolean`, readonly `rust?: RustWorkflowConfig`, readonly `python?: PythonWorkflowConfig`, readonly `evm?: EvmWorkflowConfig`, readonly `solana?: SolanaWorkflowConfig`, readonly `extraSpecCachePaths?: readonly string[]`, readonly `runCommand?: string`, readonly `beforeCheck?: readonly string[]`, readonly `afterCheck?: readonly string[]` | `shared.ts:L330-L344` |

## Behaviors

### `isPlainRecord` (exported function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`shared.ts:L6-L8`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:6-8` (offsets `193..355`, hash `6e8e511a17cb`)

</details>

### `updateTextFile` (exported function)

- **Inputs:** `filePath: string`, `transform: (content: string) => string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!fs.existsSync(filePath)`:
   1. Returns `void`.
2. Stores as `current`: Calls `fs.readFileSync(filePath, "utf8")`.
3. Stores as `updated`: Calls `transform(current)`.
4. **If** `updated !== current`:
   1. Calls `fs.writeFileSync(filePath, updated)`.

<details>
<summary>Details & Provenance (`shared.ts:L10-L15`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:10-15` (offsets `357..650`, hash `f1b4f507c1d4`)

</details>

### `stripWorkspaceCatalogKeys` (exported function)

- **Inputs:** `workspacePath: string`, `keys: readonly string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `keySet` to `new Set(keys)`.
2. Calls `updateTextFile(workspacePath, (current) => { let inCatalog = false; return current .spl…`.

<details>
<summary>Details & Provenance (`shared.ts:L17-L40`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:17-40` (offsets `652..1445`, hash `cd5ddd0d74c7`)

</details>

### `stripTurboReferences` (exported function)

- **Inputs:** `turboPath: string`, `options: { readonly removeTasks?: readonly string[]; rea…`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!fs.existsSync(turboPath)`:
   1. Returns `void`.
2. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(turboPath, "utf8"))`.
3. **If** `!isPlainRecord(parsed)`:
   1. Returns `void`.
4. **If** `options.removeGlobalEnv && Array.isArray(parsed.globalPassThroughEnv)`:
   1. Sets `dropEnv` to `new Set(options.removeGlobalEnv)`.
   2. Mutates state: parsed.globalPassThroughEnv = parsed.globalPassThroughEnv.filter( (entry) => typeof entry….
5. **If** `isPlainRecord(parsed.tasks)`:
   1. **Loops (for-of)** over `const taskName of options.removeTasks ?? []`:
      1. **[Opaque expression]** `delete parsed.tasks[taskName]` (`shared.ts:L61`).
   2. Sets `dropInputs` to `new Set(options.removeInputs ?? [])`.
   3. Sets `dropDeps` to `new Set(options.removeDependsOn ?? [])`.
   4. **Loops (for-of)** over `const task of Object.values(parsed.tasks)`:
      1. **If** `!isPlainRecord(task)`:
         1. **[Opaque expression]** `continue;` (`shared.ts:L65`).
      2. **If** `dropInputs.size > 0 && Array.isArray(task.inputs)`:
         1. Mutates state: task.inputs = task.inputs.filter((entry) => typeof entry !== "string" || ….
      3. **If** `dropDeps.size > 0 && Array.isArray(task.dependsOn)`:
         1. Mutates state: task.dependsOn = task.dependsOn.filter((entry) => typeof entry !== "string" ….
6. Calls `fs.writeFileSync(turboPath, `${JSON.stringify(parsed, null, 2)}\n`)`.

<details>
<summary>Details & Provenance (`shared.ts:L42-L75`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:42-75` (offsets `1447..2941`, hash `9208c7c2f2f5`)

</details>

### `stripPackageJsonEntries` (exported function)

- **Inputs:** `pkgPath: string`, `depKeys: readonly string[]`, `scriptKeys: readonly string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!fs.existsSync(pkgPath)`:
   1. Returns `void`.
2. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(pkgPath, "utf8"))`.
3. **If** `!isPlainRecord(parsed)`:
   1. Returns `void`.
4. **Loops (for-of)** over `const field of ["dependencies", "devDependencies"] as const`:
   1. Sets `group` to `parsed[field]`.
   2. **If** `!isPlainRecord(group)`:
      1. **[Opaque expression]** `continue;` (`shared.ts:L87`).
   3. **Loops (for-of)** over `const key of depKeys`:
      1. **[Opaque expression]** `delete group[key]` (`shared.ts:L88`).
5. **If** `scriptKeys.length > 0 && isPlainRecord(parsed.scripts)`:
   1. **Loops (for-of)** over `const key of scriptKeys`:
      1. **[Opaque expression]** `delete parsed.scripts[key]` (`shared.ts:L91`).
6. Calls `fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`)`.

<details>
<summary>Details & Provenance (`shared.ts:L77-L94`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:77-94` (offsets `2943..3628`, hash `796171e16ffd`)

</details>

### `webOwnerEntry` (exported function)

- **Inputs:** `runtime: ScaffoldPlan["runtime"]`
- **Contract (declared/inferred):** Returns `{ dir: string; lang: "ts"; runtime: "effect" | "plain"; faces: { effect: boolean; store: boolean; react: boolean; }; }`

**Execution sequence:**
1. Returns `{ dir: "apps/web", lang: "ts" as const, runtime, faces: { effect: runtime === "effect", s…`.

<details>
<summary>Details & Provenance (`shared.ts:L96-L103`, status: explained)</summary>

- Raw return type: `{ dir: string; lang: "ts"; runtime: "effect" | "plain"; faces: { effect: boolean; store: boolean; react: boolean; }; }`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:96-103` (offsets `3630..3858`, hash `f3122799add5`)

</details>

### `webPackageName` (exported function)

- **Inputs:** `plan: ScaffoldPlan`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${workspacePackagePrefix(plan)}web``.

<details>
<summary>Details & Provenance (`shared.ts:L105-L107`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:105-107` (offsets `3860..3969`, hash `cdd840db403d`)

</details>

### `polyglotRootPackageJson` (exported function)

- **Inputs:** `plan: ScaffoldPlan`, `extraDevDependencies: Readonly<Record<string, string>>`, `extraScripts: Readonly<Record<string, string>>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `json({ name: plan.projectName, private: true, type: "module", engines: { node: ">=26" }…`.

<details>
<summary>Details & Provenance (`shared.ts:L109-L135`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:109-135` (offsets `3971..4703`, hash `7f42575cbf7e`)

</details>

### `REACT_VITE_CONFIG` (exported value)

- **Contract (declared/inferred):** Returns `"import react from \"@vitejs/plugin-react\";\nimport { vibestackVite } from \"vibestack/vite\";\nimport { defineConfig } from \"vite\";\n\nexport default defineConfig({\n plugins:…`

**Execution sequence:**
1. Sets `REACT_VITE_CONFIG` to ``import react from "@vitejs/plugin-react"; import { vibestackVite } from "vibestack…`.

<details>
<summary>Details & Provenance (`shared.ts:L137-L144`, status: explained)</summary>

- Raw return type: `"import react from \"@vitejs/plugin-react\";\nimport { vibestackVite } from \"vibestack/vite\";\nimport { defineConfig } from \"vite\";\n\nexport default defineConfig({\n plugins:…`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:137-144` (offsets `4705..4997`, hash `3000e2817a9f`)

</details>

### `reactWebPackageJson` (exported function)

- **Inputs:** `plan: ScaffoldPlan`, `extraDependencies: Readonly<Record<string, string>>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `json({ name: webPackageName(plan), version: "0.1.0", private: true, type: "module", scr…`.

<details>
<summary>Details & Provenance (`shared.ts:L146-L177`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:146-177` (offsets `4999..5783`, hash `33d068432cec`)

</details>

### `writeFiles` (exported function)

- **Inputs:** `root: string`, `files: Readonly<Record<string, string>>`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const [rel, content] of Object.entries(files)`:
   1. Stores as `abs`: Calls `path.join(root, rel)`.
   2. Calls `fs.mkdirSync(path.dirname(abs), { recursive: true })`.
   3. Calls `fs.writeFileSync(abs, content)`.

<details>
<summary>Details & Provenance (`shared.ts:L179-L185`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:179-185` (offsets `5785..6068`, hash `73bbc4662119`)

</details>

### `json` (exported function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${JSON.stringify(value, null, 2)}\n``.

<details>
<summary>Details & Provenance (`shared.ts:L187-L189`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:187-189` (offsets `6070..6166`, hash `ac3a13346dbc`)

</details>

### `toIdent` (exported function)

- **Inputs:** `projectName: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `cleaned`: Calls `projectName.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").toLowerCase()`.
2. **If** `!cleaned`:
   1. Returns `"app"`.
3. Returns `/^[a-z]/.test(cleaned) ? cleaned : `app_${cleaned}``.

<details>
<summary>Details & Provenance (`shared.ts:L191-L195`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:191-195` (offsets `6168..6416`, hash `db925b27c2f2`)

</details>

### `toPascal` (exported function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `parts`: Calls `name.split(/[^a-zA-Z0-9]+/).filter((part) => part.length > 0)`.
2. **If** `parts.length === 0`:
   1. Returns `"App"`.
3. Stores as `joined`: Calls `parts.map((p) => p[0]!.toUpperCase() + p.slice(1)).join("")`.
4. Returns `/^[A-Za-z]/.test(joined) ? joined : `App${joined}``.

<details>
<summary>Details & Provenance (`shared.ts:L197-L202`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:197-202` (offsets `6418..6726`, hash `2b321724b54f`)

</details>

### `COUNTER_SPEC_MD` (exported value)

- **Contract (declared/inferred):** Returns `"# Counter\n\nA minimal verified counter machine.\n\n## Story: Count up\n\n> As a user, I want to increment a counter and reset it back to zero so I can track a total reliably.\n\…`

**Execution sequence:**
1. Sets `COUNTER_SPEC_MD` to ``# Counter A minimal verified counter machine. ## Story: Count up > As a user, I wa…`.

<details>
<summary>Details & Provenance (`shared.ts:L204-L241`, status: explained)</summary>

- Raw return type: `"# Counter\n\nA minimal verified counter machine.\n\n## Story: Count up\n\n> As a user, I want to increment a counter and reset it back to zero so I can track a total reliably.\n\…`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:204-241` (offsets `6728..7783`, hash `3690f3833cd1`)

</details>

### `COUNTER_SPEC_INDEX_MD` (exported value)

- **Contract (declared/inferred):** Returns `"# Product\n\nWhat this product must do, area by area.\n\n- [Counter](./counter/)\n"`

**Execution sequence:**
1. Sets `COUNTER_SPEC_INDEX_MD` to ``# Product What this product must do, area by area. - [Counter](./counter/) ``.

<details>
<summary>Details & Provenance (`shared.ts:L243-L248`, status: explained)</summary>

- Raw return type: `"# Product\n\nWhat this product must do, area by area.\n\n- [Counter](./counter/)\n"`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:243-248` (offsets `7785..7902`, hash `a53ed02d0565`)

</details>

### `DEFAULT_GITIGNORE` (exported value)

- **Contract (declared/inferred):** Returns `"node_modules/\ndist/\ngen/\n.cache/\n.spec-cache/\n.studio/\n.lemmascript/\n_apalache-out/\ncoverage/\n**/__traces__/bombadil/\n.env\n.env.*\n!.env.example\n.DS_Store\n"`

**Execution sequence:**
1. Sets `DEFAULT_GITIGNORE` to ``node_modules/ dist/ gen/ .cache/ .spec-cache/ .studio/ .lemmascript/ _apalache-out…`.

<details>
<summary>Details & Provenance (`shared.ts:L250-L264`, status: explained)</summary>

- Raw return type: `"node_modules/\ndist/\ngen/\n.cache/\n.spec-cache/\n.studio/\n.lemmascript/\n_apalache-out/\ncoverage/\n**/__traces__/bombadil/\n.env\n.env.*\n!.env.example\n.DS_Store\n"`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:250-264` (offsets `7904..8094`, hash `1d1f7e33899d`)

</details>

### `PYTHON_GITIGNORE` (exported value)

- **Contract (declared/inferred):** Returns `".venv/\n__pycache__/\n*.pyc\n*.pyo\n*.egg-info/\n.pytest_cache/\n.ruff_cache/\n.mypy_cache/\n.ty_cache/\n.hypothesis/\n.coverage\n.coverage.*\nbuild/\n"`

**Execution sequence:**
1. Sets `PYTHON_GITIGNORE` to ``.venv/ __pycache__/ *.pyc *.pyo *.egg-info/ .pytest_cache/ .ruff_cache/ .mypy_cach…`.

<details>
<summary>Details & Provenance (`shared.ts:L266-L279`, status: explained)</summary>

- Raw return type: `".venv/\n__pycache__/\n*.pyc\n*.pyo\n*.egg-info/\n.pytest_cache/\n.ruff_cache/\n.mypy_cache/\n.ty_cache/\n.hypothesis/\n.coverage\n.coverage.*\nbuild/\n"`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:266-279` (offsets `8096..8269`, hash `bf49ed6c9873`)

</details>

### `TS_ESLINT_CONFIG_JS` (exported value)

- **Contract (declared/inferred):** Returns `"import js from \"@eslint/js\";\nimport tseslint from \"typescript-eslint\";\nimport { vibestackConfig } from \"vibestack/eslint\";\n\nexport default vibestackConfig({\n root: imp…`

**Execution sequence:**
1. Sets `TS_ESLINT_CONFIG_JS` to ``import js from "@eslint/js"; import tseslint from "typescript-eslint"; import { vi…`.

<details>
<summary>Details & Provenance (`shared.ts:L281-L290`, status: explained)</summary>

- Raw return type: `"import js from \"@eslint/js\";\nimport tseslint from \"typescript-eslint\";\nimport { vibestackConfig } from \"vibestack/eslint\";\n\nexport default vibestackConfig({\n root: imp…`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:281-290` (offsets `8271..8545`, hash `efb5aada8efb`)

</details>

### `buildBaseTsconfig` (exported function)

- **Inputs:** `options: { readonly jsx?: boolean; readonly include?: re…`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `json({ compilerOptions: { target: "es2023", module: "esnext", moduleResolution: "bundle…`.

<details>
<summary>Details & Provenance (`shared.ts:L292-L308`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:292-308` (offsets `8547..9092`, hash `25572020f120`)

</details>

### `BASE_TSCONFIG` (exported value)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `BASE_TSCONFIG`: Calls `buildBaseTsconfig({ jsx: true })`.

<details>
<summary>Details & Provenance (`shared.ts:L310`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:310-310` (offsets `9094..9156`, hash `b382da304b9c`)

</details>

### `resolveCiVibestackSpec` (function)

- **Inputs:** `version: string | undefined`
- **Contract (declared/inferred):** Returns `{ readonly spec: string; readonly cacheTag: string; }`

**Execution sequence:**
1. Sets `raw` to `version?.trim() ?? ""`.
2. **If** `raw.length === 0 || /^(?:file|link|workspace):/i.test(raw) || raw.startsWith(".…`:
   1. Returns `{ spec: VIBESTACK_LATEST_TARBALL, cacheTag: "latest" }`.
3. **If** `/^https?:\/\//i.test(raw)`:
   1. Stores as `versionMatch`: Calls `/\/v(\d+[0-9A-Za-z._-]*)\//.exec(raw)`.
   2. Sets `cacheTag` to `versionMatch?.[1] ? `v${versionMatch[1]}` : "tarball"`.
   3. Returns `{ spec: raw, cacheTag }`.
4. Stores as `spec`: Calls `vibestackPackageSpec(raw)`.
5. Sets `cacheTag` to `raw.replace(/[^0-9A-Za-z._-]+/g, "-") || "latest"`.
6. Returns `{ spec, cacheTag }`.

<details>
<summary>Details & Provenance (`shared.ts:L348-L361`, status: explained)</summary>

- Raw return type: `{ readonly spec: string; readonly cacheTag: string; }`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:348-361` (offsets `10221..10917`, hash `ca124b824828`)

</details>

### `formatIndentedPaths` (function)

- **Inputs:** `paths: readonly string[]`, `indent: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `paths.map((entry) => `${indent}${entry}`).join("\n")`.

<details>
<summary>Details & Provenance (`shared.ts:L363-L365`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:363-365` (offsets `10919..11064`, hash `ca527da8d2e1`)

</details>

### `formatHashFiles` (function)

- **Inputs:** `patterns: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `patterns.map((pattern) => `'${pattern}'`).join(", ")`.

<details>
<summary>Details & Provenance (`shared.ts:L367-L369`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:367-369` (offsets `11066..11194`, hash `ef2cc0e6822f`)

</details>

### `formatRustSetupSteps` (function)

- **Inputs:** `rust: RustWorkflowConfig`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `cargoPaths` to `[ "~/.cargo/registry/index", "~/.cargo/registry/cache", "~/.cargo/git/db", ...rust.…`.
2. Returns `[ ` - uses: dtolnay/rust-toolchain@stable with: components: clippy, rustfmt`, ` - uses: t…`.

<details>
<summary>Details & Provenance (`shared.ts:L371-L434`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:371-434` (offsets `11196..14045`, hash `6aa5cbddcf20`)

</details>

### `formatPythonSyncStep` (function)

- **Inputs:** `python: PythonWorkflowConfig`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `lockPath` to `python.dir === "." ? "uv.lock" : `${python.dir}/uv.lock``.
2. Sets `bin` to ``${python.dir}/.venv/bin``.
3. Sets `syncPrefix` to `python.dir === "." ? "uv sync" : `uv sync --directory ${python.dir}``.
4. Returns `` - name: Sync Python dependencies run: | if [ -f ${lockPath} ]; then ${syncPrefix} --fro…`.

<details>
<summary>Details & Provenance (`shared.ts:L436-L450`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:436-450` (offsets `14047..14733`, hash `455e1b21888e`)

</details>

### `formatBrowserSetupSteps` (function)

- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `version` to `"0.7.10"`.
2. Returns `[ ` - uses: actions/cache@v6 continue-on-error: true with: path: | node_modules/@antithes…`.

<details>
<summary>Details & Provenance (`shared.ts:L452-L473`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:452-473` (offsets `14735..15773`, hash `277dd2f0b66e`)

</details>

### `baseCheckWorkflow` (exported function)

- **Inputs:** `optionsOrCommand?: string | CheckWorkflowOptions`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `options` to `typeof optionsOrCommand === "string" ? { node: true, ignoreScripts: true, runComman…`.
2. Sets `cliInfo` to `options.node ? undefined : resolveCiVibestackSpec(options.vibestackVersion)`.
3. Sets `envLines` to `[]`.
4. **If** `options.rust`:
   1. Calls `envLines.push(' CARGO_INCREMENTAL: "0"')`.
   2. Calls `envLines.push(" CARGO_TERM_COLOR: always")`.
   3. Calls `envLines.push(" RUSTC_WRAPPER: sccache")`.
   4. Calls `envLines.push(' CARGO_PROFILE_DEV_DEBUG: "0"')`.
5. **If** `options.python`:
   1. Sets `pycache` to `options.python.dir === "." ? ".spec-cache/pycache" : "${{ github.workspace }}/.spec…`.
   2. Calls `envLines.push(` PYTHONPYCACHEPREFIX: ${pycache}`)`.
6. Sets `specCachePaths` to `[ ...[".spec-cache", ...(options.extraSpecCachePaths ?? [])].flatMap((dir) => dir.e…`.
7. Sets `specKeyPatterns` to `[]`.
8. **If** `options.node`:
   1. Calls `specKeyPatterns.push("pnpm-lock.yaml", ".nvmrc")`.
9. **If** `options.rust`:
   1. Calls `specKeyPatterns.push("**/Cargo.lock", "**/Cargo.toml", "**/rust-toolchain.toml")`.
10. **If** `options.python`:
   1. Calls `specKeyPatterns.push("**/uv.lock", "**/pyproject.toml")`.
11. **If** `options.evm`:
   1. Calls `specKeyPatterns.push(`${options.evm.contractsDir}/foundry.toml`)`.
12. **If** `options.solana`:
   1. Calls `specKeyPatterns.push(options.solana.anchorToml)`.
13. Calls `specKeyPatterns.push("vibestack.json")`.
14. Sets `specHashExpr` to ``\${{ hashFiles(${formatHashFiles(specKeyPatterns)}) }}``.
15. Sets `steps` to `[ " - uses: actions/checkout@v7", ]`.
16. **If** `options.node`:
   1. Calls `steps.push( " - uses: pnpm/action-setup@v6", ` - uses: actions/setup-node@v7 with: node…`.
   **Otherwise:**
      1. Sets `{ spec, cacheTag }` to `cliInfo`.
      2. Stores as `pinned`: Calls `/^v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(cacheTag)`.
      3. Stores as `source`: Calls `createHash("sha256").update(spec).digest("hex").slice(0, 20)`.
      4. Calls `steps.push( ` - uses: actions/setup-node@v7 with: node-version: "26"`, ` - id: vibestac…`.
      5. **If** `options.bombadil`:
         1. Calls `steps.push(...formatBrowserSetupSteps())`.
17. **If** `options.rust`:
   1. Calls `steps.push(...formatRustSetupSteps(options.rust))`.
18. **If** `options.python`:
   1. Calls `steps.push( ` - uses: astral-sh/setup-uv@v6 with: enable-cache: true cache-dependency-g…`.
   **Otherwise:**
      1. **If** `options.evm?.halmos`:
         1. Calls `steps.push( ` - uses: astral-sh/setup-uv@v6 with: enable-cache: true`, ` - name: Instal…`.
19. **If** `options.evm`:
   1. Sets `foundryToml` to ``${options.evm.contractsDir}/foundry.toml``.
   2. Calls `steps.push( ` - id: foundry-cache continue-on-error: true uses: actions/cache@v6 with: …`.
20. **If** `options.solana`:
   1. Calls `steps.push( ` - uses: actions/cache@v6 continue-on-error: true with: path: | ~/.local/s…`.
21. Sets `formalKey` to `options.node ? "vibestack-formal-${{ runner.os }}-${{ runner.arch }}-${{ hashFiles(…`.
22. Calls `steps.push( ` - uses: actions/cache@v6 continue-on-error: true with: path: | ~/.cache/v…`.
23. **If** `options.node`:
   1. **If** `options.runCommand`:
      1. Calls `steps.push(` - run: ${options.runCommand}`)`.
      **Otherwise:**
         1. Sets `installCmd` to `options.ignoreScripts === false ? "pnpm install --frozen-lockfile" : "pnpm install …`.
         2. Calls `steps.push(` - run: ${installCmd} --prefer-offline`)`.
         3. **If** `options.python`:
            1. Calls `steps.push(formatPythonSyncStep(options.python))`.
         4. Calls `steps.push( " - run: pnpm exec vibestack doctor --install", ...(options.beforeCheck ?? …`.
   **Otherwise:**
      1. **If** `options.python`:
         1. Calls `steps.push(formatPythonSyncStep(options.python))`.
      2. Calls `steps.push( " - run: vibestack doctor --install", " - run: vibestack check --frozen", )`.
24. **If** `!options.runCommand`:
   1. Calls `steps.push(` - run: ${options.node ? "pnpm exec " : ""}vibestack qa run --summary`)`.
25. **If** `options.rust`:
   1. Calls `steps.push(` - name: Prove the generated Rust model if: steps.rust-cache.outputs.kani =…`.
26. Calls `steps.push( ` - if: >- success() && steps.spec-cache.outputs.cache-primary-key != '' &&…`.
27. Sets `envBlock` to `envLines.length > 0 ? ` env:\n${envLines.join("\n")}\n` : ""`.
28. Returns ``name: check on: push: branches: [main] pull_request: concurrency: group: check-\${{ gith…`.

<details>
<summary>Details & Provenance (`shared.ts:L475-L732`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/shared.ts:475-732` (offsets `15775..25166`, hash `e61e268dcde8`)

</details>
