# plan.ts

*Source: [packages/create-vibestack/src/plan.ts](../../../../packages/create-vibestack/src/plan.ts) · TypeScript · rev `7f9e153685f3`*

## Types & Contracts

- **`ExampleName`** *(type)* — (typeof EXAMPLES)[number] · [plan.ts:38](../../../../packages/create-vibestack/src/plan.ts#L38)
- **`ProjectMode`** *(type)* — (typeof MODES)[number] · [plan.ts:39](../../../../packages/create-vibestack/src/plan.ts#L39)
- **`BuiltinTarget`** *(type)* — (typeof BUILTIN_TARGETS)[number] · [plan.ts:40](../../../../packages/create-vibestack/src/plan.ts#L40)
- **`ScaffoldLang`** *(type)* — (typeof LANGS)[number] · [plan.ts:41](../../../../packages/create-vibestack/src/plan.ts#L41)
- **`ScaffoldRuntime`** *(type)* — (typeof RUNTIMES)[number] · [plan.ts:42](../../../../packages/create-vibestack/src/plan.ts#L42)
- **`ScaffoldModule`** *(type)* — (typeof MODULES)[number] · [plan.ts:43](../../../../packages/create-vibestack/src/plan.ts#L43)
- **`DevStart`** *(type)* — "ask" | "start" | "skip" · [plan.ts:44](../../../../packages/create-vibestack/src/plan.ts#L44)
- **`ProjectSource`** *(type)* — { readonly kind: "template" } | { readonly kind: "example"; readonly name: ExampleName } · [plan.ts:46–48](../../../../packages/create-vibestack/src/plan.ts#L46-L48)
- **`ScaffoldTarget`** *(type)* — { readonly kind: "builtin"; readonly name: BuiltinTarget } | { readonly kind: "directory"; readonly name: string; readonly dir: string } | { readonly kind: "external"; readonly specifier: string } · [plan.ts:50–53](../../../../packages/create-vibestack/src/plan.ts#L50-L53)
- **`ParseArgsOptions`** *(interface)* — readonly `packageRoot?: string`, readonly `targetsRoot?: string` · [plan.ts:55–58](../../../../packages/create-vibestack/src/plan.ts#L55-L58)
- **`ScaffoldPlan`** *(interface)* — readonly `targetArg: string`, readonly `targetDir: string`, readonly `projectName: string`, readonly `source: ProjectSource`, readonly `target: ScaffoldTarget`, readonly `lang: ScaffoldLang`, readonly `runtime: ScaffoldRuntime`, readonly `mode: ProjectMode | undefined`, readonly `modules: readonly ScaffoldModule[]`, readonly `withoutModules: readonly ScaffoldModule[]`, readonly `allowExternal: boolean`, readonly `install: boolean`, readonly `dev: DevStart`, readonly `explicitVibestackVersion: string | undefined`, readonly `vibestackVersion: string`, readonly `usesDefaultOmakase: boolean` · [plan.ts:60–77](../../../../packages/create-vibestack/src/plan.ts#L60-L77)
- **`CliCommand`** *(type)* — { readonly kind: "help" } | { readonly kind: "version" } | { readonly kind: "error"; readonly message: string } | ({ readonly kind: "create" } & ScaffoldPlan) · [plan.ts:79–83](../../../../packages/create-vibestack/src/plan.ts#L79-L83)
- **`CreateCommand`** *(type)* — Extract<CliCommand, { kind: "create" }> · [plan.ts:85](../../../../packages/create-vibestack/src/plan.ts#L85)
- **`RawFlags`** *(interface)* — `targetArg: string | undefined`, `source: ProjectSource`, `explicitTarget: ScaffoldTarget | undefined`, `explicitLang: ScaffoldLang | undefined`, `explicitRuntime: ScaffoldRuntime | undefined`, `explicitMode: ProjectMode | undefined`, `withModules: ScaffoldModule[]`, `withoutModules: ScaffoldModule[]`, `allowExternal: boolean`, `install: boolean`, `dev: DevStart`, `explicitVibestackVersion: string | undefined`, `vibestackVersion: string` · [plan.ts:315–329](../../../../packages/create-vibestack/src/plan.ts#L315-L329)

## Behavior

### `EXAMPLES`

*Returns `readonly ["order", "dashboard", "fullstack", "assistant", "everything-dev", "python-llm", "rust-game"]`.*

Sets `EXAMPLES` to `["order", "dashboard", "fullstack", "assistant", "everything-dev", "python-llm", "r…`.

*Source: [plan.ts:6](../../../../packages/create-vibestack/src/plan.ts#L6)*

### `MODES`

*Returns `readonly ["vibelang", "typescript", "specs-only"]`.*

Sets `MODES` to `["vibelang", "typescript", "specs-only"]`.

*Source: [plan.ts:7](../../../../packages/create-vibestack/src/plan.ts#L7)*

### `BUILTIN_TARGETS`

*Returns `readonly ["standard", "everything-dev", "ts-web", "ts-api", "rust", "python", "hybrid-rust-ts", "hybrid-python-ts", "evm", "solana", "tauri", "native-uniffi", "specs-only"]`.*

Sets `BUILTIN_TARGETS` to `[ "standard", "everything-dev", "ts-web", "ts-api", "rust", "python", "hybrid-rust-…`.

*Source: [plan.ts:8–22](../../../../packages/create-vibestack/src/plan.ts#L8-L22)*

### `LANGS`

*Returns `readonly ["vibelang", "ts", "rust", "python", "solidity", "solana", "specs-only"]`.*

Sets `LANGS` to `["vibelang", "ts", "rust", "python", "solidity", "solana", "specs-only"]`.

*Source: [plan.ts:23](../../../../packages/create-vibestack/src/plan.ts#L23)*

### `RUNTIMES`

*Returns `readonly ["effect", "plain"]`.*

Sets `RUNTIMES` to `["effect", "plain"]`.

*Source: [plan.ts:24](../../../../packages/create-vibestack/src/plan.ts#L24)*

### `MODULES`

*Returns `readonly ["capacitor", "alchemy", "design-system", "halmos", "revm", "trident"]`.*

Sets `MODULES` to `["capacitor", "alchemy", "design-system", "halmos", "revm", "trident"]`.

*Source: [plan.ts:25](../../../../packages/create-vibestack/src/plan.ts#L25)*

### `GITHUB_RELEASES_BASE`

*Returns `"https://github.com/lalalune/vibestack/releases"`.*

Sets `GITHUB_RELEASES_BASE` to `"https://github.com/lalalune/vibestack/releases"`.

*Source: [plan.ts:27](../../../../packages/create-vibestack/src/plan.ts#L27)*

### `VIBESTACK_LATEST_URL`

*Returns `"https://github.com/lalalune/vibestack/releases/latest/download/vibestack.tgz"`.*

Sets `VIBESTACK_LATEST_URL` to ``${GITHUB_RELEASES_BASE}/latest/download/vibestack.tgz``.

*Source: [plan.ts:28](../../../../packages/create-vibestack/src/plan.ts#L28)*

### `NPM_SPECIFIER_RE`

*Returns `RegExp`.*

Sets `NPM_SPECIFIER_RE` to `/^(?:@[a-z0-9~][a-z0-9-._~]*\/)?[a-z0-9~][a-z0-9-._~]*(?:@[0-9A-Za-z._+-]+)?$/`.

*Source: [plan.ts:29](../../../../packages/create-vibestack/src/plan.ts#L29)*

### `TARGET_NAME_RE`

*Returns `RegExp`.*

Sets `TARGET_NAME_RE` to `/^[a-z0-9][a-z0-9-]*$/`.

*Source: [plan.ts:30](../../../../packages/create-vibestack/src/plan.ts#L30)*

### `TARGET_MANIFEST_FILES`

*Returns `readonly ["package.json", "Cargo.toml", "pyproject.toml", "vibestack.json"]`.*

Sets `TARGET_MANIFEST_FILES` to `["package.json", "Cargo.toml", "pyproject.toml", "vibestack.json"]`.

*Source: [plan.ts:31](../../../../packages/create-vibestack/src/plan.ts#L31)*

### `TARGETS_DIR_ENV`

*Returns `"CREATE_VIBESTACK_TARGETS_DIR"`.*

Sets `TARGETS_DIR_ENV` to `"CREATE_VIBESTACK_TARGETS_DIR"`.

*Source: [plan.ts:32](../../../../packages/create-vibestack/src/plan.ts#L32)*

### `DEFAULT_PACKAGE_ROOT`

Calls `path.dirname(path.dirname(fileURLToPath(import.meta.url)))` (as `DEFAULT_PACKAGE_ROOT`).

*Source: [plan.ts:34](../../../../packages/create-vibestack/src/plan.ts#L34)*

### `TEMPLATE_PACKAGE_PREFIX`

*Returns `"@repo/"`.*

Sets `TEMPLATE_PACKAGE_PREFIX` to `"@repo/"`.

*Source: [plan.ts:36](../../../../packages/create-vibestack/src/plan.ts#L36)*

### `workspacePackagePrefix(plan)`

*Takes `plan` (`ScaffoldPlan`); returns `string`.*

Returns `plan.source.kind === "template" && plan.target.kind === "builtin" ? `@${plan.projectName}…`.

*Source: [plan.ts:87–91](../../../../packages/create-vibestack/src/plan.ts#L87-L91)*

### `hasTargetManifest(dir)`

*Takes `dir` (`string`); returns `boolean`.*

Returns the result of `TARGET_MANIFEST_FILES.some((file) => { const stat = fs.statSync(path.join(dir, file), {…`.

*Source: [plan.ts:93–98](../../../../packages/create-vibestack/src/plan.ts#L93-L98)*

### `discoverDirectoryTargets(options?)`

*Takes optional `options` (`ParseArgsOptions`); returns `ReadonlyMap<string, string>`.*

- Sets `roots` to `[options.targetsRoot]` when `options?.targetsRoot` is not `undefined`, otherwise `[ path.join(options?.p…`.
- Sets `discovered` to `new Map<string, string>()`.
- **For each `root` in `roots`:**
  - Calls `fs.statSync(root, { throwIfNoEntry: false })` (as `stat`).
  - If `!stat?.isDirectory()`, skips to the next iteration.
  - Calls `fs.readdirSync(root, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.nam…` (as `entries`).
  - **For each `entry` in `entries`:**
    - If `!entry.isDirectory()` or `!TARGET_NAME_RE.test(entry.name)` or `discovered` already contains `entry.name`, skips to the next iteration.
    - Calls `path.join(root, entry.name)` (as `candidateDir`).
    - If `hasTargetManifest(candidateDir)`, saves `entry.name` in `discovered`.
- Returns `discovered`.

*Source: [plan.ts:100–124](../../../../packages/create-vibestack/src/plan.ts#L100-L124)*

### `availableTargetNames(discovered)`

*Takes `discovered` (`ReadonlyMap<string, string>`); returns `readonly string[]`.*

- Sets `names` to `new Set<string>(BUILTIN_TARGETS)`.
- **For each `name` in `[...discovered.keys()].sort()`:**
  - Calls `names.add(name)`.
- Returns `[...names]`.

*Source: [plan.ts:126–132](../../../../packages/create-vibestack/src/plan.ts#L126-L132)*

### `formatUsage(discovered?)`

*Takes optional `discovered` (`ReadonlyMap<string, string>`); returns `string`.*

Calls `availableTargetNames(discovered)` (as `targetNames`), then returns the result of `[ "Usage: create-vibestack <project-directory> [options]", "Built-in workspaces take th…`.

*Source: [plan.ts:134–162](../../../../packages/create-vibestack/src/plan.ts#L134-L162)*

### `releaseTarball(pkg, version)`

*Takes `pkg` (`"vibestack" | "vibestack-studio"`) and `version` (`string`); returns `string`.*

Returns ``${GITHUB_RELEASES_BASE}/download/v${version}/${pkg}-${version}.tgz``.

*Source: [plan.ts:164–166](../../../../packages/create-vibestack/src/plan.ts#L164-L166)*

### `vibestackPackageSpec(version)`

*Takes `version` (`string`); returns `string`.*

Returns `/^(?:vibestack@|[a-z][\w+.-]*:)/i.test(version) ? version : `vibestack@${version}``.

*Source: [plan.ts:168–170](../../../../packages/create-vibestack/src/plan.ts#L168-L170)*

### `isValidNpmSpecifier(specifier)`

*Takes `specifier` (`string`); returns `boolean`.*

Returns the result of `NPM_SPECIFIER_RE.test(specifier)`.

*Source: [plan.ts:172–174](../../../../packages/create-vibestack/src/plan.ts#L172-L174)*

### `sanitizeProjectName(raw)`

*Takes `raw` (`string`); returns `string`.*

Calls `raw .trim() .toLowerCase() .replace(/[^a-z0-9._-]+/g, "-") .replace(/-+/g, "-") .replac…` (as `cleaned`), returns `"my-vibestack-app"` if `cleaned` is missing or false, returns ``${cleaned}-app`` if `cleaned` is "node_modules" or `cleaned` is "favicon.ico" or `isBuiltin(cleaned)`, and returns `cleaned`.

*Source: [plan.ts:176–188](../../../../packages/create-vibestack/src/plan.ts#L176-L188)*

### `normalizeVersionSpec(raw, cwd)`

*Takes `raw` (`string`) and `cwd` (`string`); returns `string`.*

- Returns `VIBESTACK_LATEST_URL` if `raw` is "latest".
- **If** `raw` starts with `"file:"`:
  - Calls `raw.slice("file:".length)` (as `rest`).
  - Returns `path.isAbsolute(rest) ? raw : `file:${path.resolve(cwd, rest)}``.
- Sets `looksLocal` to `raw.startsWith(".") || raw.startsWith("/") || path.isAbsolute(raw)`.
- Calls `path.resolve(cwd, raw)` (as `resolved`).
- Returns ``file:${resolved}`` if `looksLocal` or `fs.existsSync(resolved)`.
- Sets `version` to `/^v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?)$/.exec(raw)?.[1]`.
- Returns `version ? releaseTarball("vibestack", version) : raw`.

*Source: [plan.ts:190–205](../../../../packages/create-vibestack/src/plan.ts#L190-L205)*

### `isOneOf(list, value)`

*Takes `list` (`T`) and `value` (`string`); returns `boolean`.*

Returns the result of `list.some((item) => item === value)`.

*Source: [plan.ts:280–282](../../../../packages/create-vibestack/src/plan.ts#L280-L282)*

### `takeFlagValue(argv, index, flag)`

*Takes `argv` (`readonly string[]`), `index` (`number`), and `flag` (`string`); returns `{ value: string; nextIndex: number; } | undefined`.*

- Sets `token` to `argv[index]`.
- Returns `undefined` if `token` is missing.
- Calls `token.indexOf("=")` (as `eq`).
- **If** `eq` is at least `0`:
  - Calls `token.slice(eq + 1)` (as `value`).
  - Returns `value.length > 0 ? { value, nextIndex: index } : undefined`.
- Sets `next` to `argv[index + 1]`.
- Returns `undefined` if `next` is missing or `next` starts with `"-"`.
- Returns `undefined` if `token` is not `flag`.
- Returns `{ value: next, nextIndex: index + 1 }`.

*Source: [plan.ts:284–298](../../../../packages/create-vibestack/src/plan.ts#L284-L298)*

### `parseModuleList(raw, flag)`

*Takes `raw` (`string`) and `flag` (`string`); returns `{ ok: true; values: ScaffoldModule[]; } | { ok: false; message: string; }`.*

- Calls `raw.split(",").map((part) => part.trim()).filter((part) => part.length > 0)` (as `parts`).
- Returns `{ ok: false, message: `Missing value for ${flag}. Choose from: ${MODULES.join(", ")}.` }` if `parts` is empty.
- Sets `values` to `[]`.
- **For each `part` in `parts`:**
  - Returns `{ ok: false, message: `Unknown module "${part}" for ${flag}. Choose from: ${MODULES.join(…` if `!isOneOf(MODULES, part)`.
  - Appends `part` to `values`.
- Returns `{ ok: true, values }`.

*Source: [plan.ts:300–313](../../../../packages/create-vibestack/src/plan.ts#L300-L313)*

### `resolveModules(target, usesDefaultOmakase, withModules, withoutModules)`

*Takes `target` (`ScaffoldTarget`), `usesDefaultOmakase` (`boolean`), `withModules` (`readonly ScaffoldModule[]`), and `withoutModules` (`readonly ScaffoldModule[]`); returns `{ ok: true; modules: readonly ScaffoldModule[]; without: readonly ScaffoldModule[]; } | { ok: false; message: string; }`.*

- Sets `withSet` to `new Set(withModules)`.
- Sets `withoutSet` to `new Set(withoutModules)`.
- **For each `mod` in `withSet`:**
  - Returns `{ ok: false, message: `Module "${mod}" cannot be passed to both --with and --without.` }` if `withoutSet` already contains `mod`.
- **If** `target.kind` is "builtin" and `target.name` is "everything-dev":
  - Finds the matching item in `[...withSet, ...withoutSet]` ((mod) => mod === "alchemy" || mod === "design-system") (as `framework`).
  - Returns `{ ok: false, message: `--${withSet.has(framework) ? "with" : "without"} ${framework} does…` if `framework` is present.
- **If** `target.kind` is "builtin":
  - **For each `mod` in `withSet`:**
    - Returns `{ ok: false, message: `--with ${mod} is only valid with --target evm.` }` if `mod` is "halmos" or `mod` is "revm" and `target.name` is not "evm".
    - Returns `{ ok: false, message: `--with trident is only valid with --target solana.` }` if `mod` is "trident" and `target.name` is not "solana".
    - Returns `{ ok: false, message: `--with capacitor requires a web UI target; incompatible with --tar…` if `mod` is "capacitor" and `CAPACITOR_TARGETS` does not contain `target.name`.
    - Returns `{ ok: false, message: `--with ${mod} is incompatible with --target ${target.name}.` }` if `mod` is "alchemy" or `mod` is "design-system" and `NODE_OVERLAY_TARGETS` does not contain `target.name`.
- Sets `baseModules` to `["alchemy", "design-system"]` when `usesDefaultOmakase`, otherwise `[]`.
- Sets `resolved` to `new Set<ScaffoldModule>(baseModules)`.
- **For each `mod` in `withoutSet`:**
  - Removes `mod` from `resolved`.
- **For each `mod` in `withSet`:**
  - Calls `resolved.add(mod)`.
- Returns `{ ok: true, modules: [...resolved], without: [...withoutSet] }`.

*Source: [plan.ts:331–374](../../../../packages/create-vibestack/src/plan.ts#L331-L374)*

### `resolvePlan(raw, cwd)`

*Takes `raw` (`RawFlags`) and `cwd` (`string`); returns `CliCommand`.*

- Returns `{ kind: "error", message: "Missing project name." }` if `raw.targetArg` is missing.
- Returns `{ kind: "error", message: "--dev starts the project, which needs its install: drop --no-i…` if `raw.dev` is "start" and `raw.install` is missing or false.
- Returns `{ kind: "error", message: "--example cannot be combined with --target, --lang, --runtime,…` if `raw.source.kind` is "example" and `(raw.explicitTarget !== undefined || raw.explicitLang !== undefined || raw.explicitRuntime !== undefined |…`.
- Sets `modeLang` to `"ts"` when `raw.explicitMode` is "typescript", otherwise `raw.explicitMode === "vibelang" ? "vibel…`.
- Returns `{ kind: "error", message: `--mode ${raw.explicitMode} conflicts with --lang ${raw.explici…` if `modeLang` is present and `raw.explicitLang` is present and `modeLang` is not `raw.explicitLang`.
- Sets `requestedLang` to `raw.explicitLang ?? modeLang`.
- Sets `target` to `undefined`.
- **If** `raw.explicitTarget` is present:
  - Updates `target = raw.explicitTarget`.
- **Otherwise:**
  - **If** `requestedLang` is present:
    - Updates `target = { kind: "builtin", name: LANG_DEFAULT_TARGET[requestedLang]…`.
  - **Otherwise:**
    - Updates `target = { kind: "builtin", name: "standard" }`.
- **If** `target.kind` is "builtin" and `requestedLang` is present:
  - Sets `allowed` to `TARGET_ALLOWED_LANGS[target.name]`.
  - Returns `{ kind: "error", message: `--lang ${requestedLang} is incompatible with --target ${target…` if `!allowed.includes(requestedLang)`.
  - If `target.name` is "standard" and `requestedLang` is "ts", updates `target = { kind: "builtin", name: "ts-web" }`.
- Sets `lang` to `(requestedLang ?? TARGET_DEFAULT_LANG[target.name])` when `target.kind` is "builtin", otherwise `(…`.
- **If** `raw.explicitRuntime` is "plain":
  - Returns `{ kind: "error", message: "--runtime plain is only valid for TypeScript targets, not vibe…` if `lang` is "vibelang" or `raw.explicitMode` is "vibelang".
  - Returns `{ kind: "error", message: `--runtime plain is not supported for --target ${target.name}.`…` if `target.kind` is "builtin" and `PLAIN_RUNTIME_TARGETS` does not contain `target.name`.
- Sets `runtime` to `raw.explicitRuntime ?? "effect"`.
- Sets `usesDefaultOmakase` to `raw.source.kind === "template" && target.kind === "builtin" && target.name === "sta…`.
- Calls `resolveModules(target, usesDefaultOmakase, raw.withModules, raw.withoutModules)` (as `resolvedModules`).
- Returns `{ kind: "error", message: resolvedModules.message }` if `resolvedModules.ok` is missing or false.
- Calls `path.resolve(cwd, raw.targetArg)` (as `targetDir`).
- Calls `sanitizeProjectName(path.basename(targetDir))` (as `projectName`).
- Returns `{ kind: "create", targetArg: raw.targetArg, targetDir, projectName, source: raw.source, t…`.

*Source: [plan.ts:376–473](../../../../packages/create-vibestack/src/plan.ts#L376-L473)*

### `parseArgs(argv, cwd, defaultVersion, options?)`

*Takes `argv` (`readonly string[]`), `cwd` (`string`), `defaultVersion` (`string`), and optional `options` (`ParseArgsOptions`); returns `CliCommand`.*

- Calls `discoverDirectoryTargets(options)` (as `discoveredTargets`).
- Calls `availableTargetNames(discoveredTargets)` (as `availableTargets`).
- Sets `raw` to `{ targetArg: undefined, source: { kind: "template" }, explicitTarget: undefined, ex…`.
- **For let i = 0; i < argv.length; i += 1:**
  - Sets `arg` to `argv[i]`.
  - If `arg` is missing, skips to the next iteration.
  - Returns `{ kind: "help" }` if `arg` is "-h" or `arg` is "--help".
  - Returns `{ kind: "version" }` if `arg` is "-v" or `arg` is "--version".
  - **If** `arg` is "--no-install":
    - Updates `raw.install = false`.
    - Skips to the next iteration.
  - **If** `arg` is "--allow-external":
    - Updates `raw.allowExternal = true`.
    - Skips to the next iteration.
  - **If** `arg` is "--dev" or `arg` is "--no-dev":
    - Updates `raw.dev = arg === "--dev" ? "start" : "skip"`.
    - Skips to the next iteration.
  - **If** `arg` is "--target" or `arg` starts with `"--target="`:
    - Calls `takeFlagValue(argv, i, "--target")` (as `taken`).
    - Returns `{ kind: "error", message: `Missing value for --target. Choose one of: ${availableTargets.…` if `taken` is missing or false.
    - **If** `taken.value` starts with `"npm:"`:
      - Calls `taken.value.slice("npm:".length)` (as `specifier`).
      - Returns `{ kind: "error", message: `Invalid external npm package specifier "${specifier}".` }` if `!isValidNpmSpecifier(specifier)`.
      - Updates `raw.explicitTarget = { kind: "external", specifier }`.
    - **Otherwise:**
      - Calls `discoveredTargets.get(taken.value)` (as `discoveredDir`).
      - **If** `discoveredDir` is present:
        - Updates `raw.explicitTarget = { kind: "directory", name: taken.value, dir: discoveredDir }`.
      - **Otherwise:**
        - **If** `isOneOf(BUILTIN_TARGETS, taken.value)`:
          - Updates `raw.explicitTarget = { kind: "builtin", name: taken.value }`.
        - **Otherwise:**
          - Returns `{ kind: "error", message: `Unknown target "${taken.value}". Choose one of: ${availableTar…`.
    - Updates `i = taken.nextIndex`.
    - Skips to the next iteration.
  - **If** `arg` is "--lang" or `arg` starts with `"--lang="`:
    - Calls `takeFlagValue(argv, i, "--lang")` (as `taken`).
    - Returns `{ kind: "error", message: `Missing value for --lang. Choose one of: ${LANGS.join(", ")}.`…` if `taken` is missing or false.
    - Returns `{ kind: "error", message: `Unknown lang "${taken.value}". Choose one of: ${LANGS.join(", …` if `!isOneOf(LANGS, taken.value)`.
    - Updates `raw.explicitLang = taken.value`.
    - Updates `i = taken.nextIndex`.
    - Skips to the next iteration.
  - **If** `arg` is "--runtime" or `arg` starts with `"--runtime="`:
    - Calls `takeFlagValue(argv, i, "--runtime")` (as `taken`).
    - Returns `{ kind: "error", message: `Missing value for --runtime. Choose one of: ${RUNTIMES.join(",…` if `taken` is missing or false.
    - Returns `{ kind: "error", message: `Unknown runtime "${taken.value}". Choose one of: ${RUNTIMES.jo…` if `!isOneOf(RUNTIMES, taken.value)`.
    - Updates `raw.explicitRuntime = taken.value`.
    - Updates `i = taken.nextIndex`.
    - Skips to the next iteration.
  - **If** `arg` is "--with" or `arg` starts with `"--with="`:
    - Calls `takeFlagValue(argv, i, "--with")` (as `taken`).
    - Returns `{ kind: "error", message: `Missing value for --with. Choose from: ${MODULES.join(", ")}.`…` if `taken` is missing or false.
    - Calls `parseModuleList(taken.value, "--with")` (as `parsed`).
    - Returns `{ kind: "error", message: parsed.message }` if `parsed.ok` is missing or false.
    - Appends `...parsed.values` to `raw.withModules`.
    - Updates `i = taken.nextIndex`.
    - Skips to the next iteration.
  - **If** `arg` is "--without" or `arg` starts with `"--without="`:
    - Calls `takeFlagValue(argv, i, "--without")` (as `taken`).
    - Returns `{ kind: "error", message: `Missing value for --without. Choose from: ${MODULES.join(", ")…` if `taken` is missing or false.
    - Calls `parseModuleList(taken.value, "--without")` (as `parsed`).
    - Returns `{ kind: "error", message: parsed.message }` if `parsed.ok` is missing or false.
    - Appends `...parsed.values` to `raw.withoutModules`.
    - Updates `i = taken.nextIndex`.
    - Skips to the next iteration.
  - **If** `arg` is "--example" or `arg` starts with `"--example="`:
    - Calls `takeFlagValue(argv, i, "--example")` (as `taken`).
    - Returns `{ kind: "error", message: `Missing value for --example. Choose one of: ${EXAMPLES.join(",…` if `taken` is missing or false.
    - Returns `{ kind: "error", message: `Unknown example "${taken.value}". Choose one of: ${EXAMPLES.jo…` if `!isOneOf(EXAMPLES, taken.value)`.
    - Updates `raw.source = { kind: "example", name: taken.value }`.
    - Updates `i = taken.nextIndex`.
    - Skips to the next iteration.
  - **If** `arg` is "--mode" or `arg` starts with `"--mode="`:
    - Calls `takeFlagValue(argv, i, "--mode")` (as `taken`).
    - Returns `{ kind: "error", message: `Missing value for --mode. Choose one of: ${MODES.join(", ")}.`…` if `taken` is missing or false.
    - Returns `{ kind: "error", message: `Unknown mode "${taken.value}". Choose one of: ${MODES.join(", …` if `!isOneOf(MODES, taken.value)`.
    - Updates `raw.explicitMode = taken.value`.
    - Updates `i = taken.nextIndex`.
    - Skips to the next iteration.
  - **If** `arg` is "--vibestack-version" or `arg` starts with `"--vibestack-version="`:
    - Calls `takeFlagValue(argv, i, "--vibestack-version")` (as `taken`).
    - Returns `{ kind: "error", message: "Missing value for --vibestack-version." }` if `taken` is missing or false.
    - Calls `normalizeVersionSpec(taken.value, cwd)` (as `normalized`).
    - Updates `raw.explicitVibestackVersion = normalized`.
    - Updates `raw.vibestackVersion = normalized`.
    - Updates `i = taken.nextIndex`.
    - Skips to the next iteration.
  - Returns `{ kind: "error", message: `Unknown option "${arg}".` }` if `arg` starts with `"-"`.
  - Returns `{ kind: "error", message: `Unexpected extra argument "${arg}".` }` if `raw.targetArg` is present.
  - Updates `raw.targetArg = arg`.
- Returns the result of `resolvePlan(raw, cwd)`.

*Source: [plan.ts:475–615](../../../../packages/create-vibestack/src/plan.ts#L475-L615)*
