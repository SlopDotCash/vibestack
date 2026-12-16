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

Sets the examples (`EXAMPLES`) to `["order", "dashboard", "fullstack", "assistant", "everything-dev", "python-llm", "r…`.

*Source: [plan.ts:6](../../../../packages/create-vibestack/src/plan.ts#L6)*

### `MODES`

*Returns `readonly ["vibelang", "typescript", "specs-only"]`.*

Sets the modes (`MODES`) to `["vibelang", "typescript", "specs-only"]`.

*Source: [plan.ts:7](../../../../packages/create-vibestack/src/plan.ts#L7)*

### `BUILTIN_TARGETS`

*Returns `readonly ["standard", "everything-dev", "ts-web", "ts-api", "rust", "python", "hybrid-rust-ts", "hybrid-python-ts", "evm", "solana", "tauri", "native-uniffi", "specs-only"]`.*

Sets the builtin targets (`BUILTIN_TARGETS`) to `[ "standard", "everything-dev", "ts-web", "ts-api", "rust", "python", "hybrid-rust-…`.

*Source: [plan.ts:8–22](../../../../packages/create-vibestack/src/plan.ts#L8-L22)*

### `LANGS`

*Returns `readonly ["vibelang", "ts", "rust", "python", "solidity", "solana", "specs-only"]`.*

Sets the langs (`LANGS`) to `["vibelang", "ts", "rust", "python", "solidity", "solana", "specs-only"]`.

*Source: [plan.ts:23](../../../../packages/create-vibestack/src/plan.ts#L23)*

### `RUNTIMES`

*Returns `readonly ["effect", "plain"]`.*

Sets the runtimes (`RUNTIMES`) to `["effect", "plain"]`.

*Source: [plan.ts:24](../../../../packages/create-vibestack/src/plan.ts#L24)*

### `MODULES`

*Returns `readonly ["capacitor", "alchemy", "design-system", "halmos", "revm", "trident"]`.*

Sets the modules (`MODULES`) to `["capacitor", "alchemy", "design-system", "halmos", "revm", "trident"]`.

*Source: [plan.ts:25](../../../../packages/create-vibestack/src/plan.ts#L25)*

### `GITHUB_RELEASES_BASE`

*Returns `"https://github.com/lalalune/vibestack/releases"`.*

Sets the github releases base (`GITHUB_RELEASES_BASE`) to "https://github.com/lalalune/vibestack/releases".

*Source: [plan.ts:27](../../../../packages/create-vibestack/src/plan.ts#L27)*

### `VIBESTACK_LATEST_URL`

*Returns `"https://github.com/lalalune/vibestack/releases/latest/download/vibestack.tgz"`.*

Sets the vibestack latest URL (`VIBESTACK_LATEST_URL`) to ``${GITHUB_RELEASES_BASE}/latest/download/vibestack.tgz``.

*Source: [plan.ts:28](../../../../packages/create-vibestack/src/plan.ts#L28)*

### `NPM_SPECIFIER_RE`

*Returns `RegExp`.*

Sets the npm specifier re (`NPM_SPECIFIER_RE`) to `/^(?:@[a-z0-9~][a-z0-9-._~]*\/)?[a-z0-9~][a-z0-9-._~]*(?:@[0-9A-Za-z._+-]+)?$/`.

*Source: [plan.ts:29](../../../../packages/create-vibestack/src/plan.ts#L29)*

### `TARGET_NAME_RE`

*Returns `RegExp`.*

Sets the target name re (`TARGET_NAME_RE`) to `/^[a-z0-9][a-z0-9-]*$/`.

*Source: [plan.ts:30](../../../../packages/create-vibestack/src/plan.ts#L30)*

### `TARGET_MANIFEST_FILES`

*Returns `readonly ["package.json", "Cargo.toml", "pyproject.toml", "vibestack.json"]`.*

Sets the target manifest files (`TARGET_MANIFEST_FILES`) to `["package.json", "Cargo.toml", "pyproject.toml", "vibestack.json"]`.

*Source: [plan.ts:31](../../../../packages/create-vibestack/src/plan.ts#L31)*

### `TARGETS_DIR_ENV`

*Returns `"CREATE_VIBESTACK_TARGETS_DIR"`.*

Sets the targets directory environment (`TARGETS_DIR_ENV`) to "CREATE_VIBESTACK_TARGETS_DIR".

*Source: [plan.ts:32](../../../../packages/create-vibestack/src/plan.ts#L32)*

### `DEFAULT_PACKAGE_ROOT`

Calls `path.dirname(path.dirname(fileURLToPath(import.meta.url)))`.

*Source: [plan.ts:34](../../../../packages/create-vibestack/src/plan.ts#L34)*

### `TEMPLATE_PACKAGE_PREFIX`

*Returns `"@repo/"`.*

Sets the template package prefix (`TEMPLATE_PACKAGE_PREFIX`) to "@repo/".

*Source: [plan.ts:36](../../../../packages/create-vibestack/src/plan.ts#L36)*

### `workspacePackagePrefix(plan)`

*Takes `plan` (`ScaffoldPlan`); returns `string`.*

Returns whether the plan's source kind is "template" and the plan's target kind is `"builtin" ? `@${plan.projectName}…`.

*Source: [plan.ts:87–91](../../../../packages/create-vibestack/src/plan.ts#L87-L91)*

### `hasTargetManifest(dir)`

*Takes `dir` (`string`); returns `boolean`.*

Delegates to `TARGET_MANIFEST_FILES.some((file) => { const stat = fs.statSync(path.join(dir, file), {…`.

*Source: [plan.ts:93–98](../../../../packages/create-vibestack/src/plan.ts#L93-L98)*

### `discoverDirectoryTargets(options?)`

*Takes optional `options` (`ParseArgsOptions`); returns `ReadonlyMap<string, string>`.*

- Sets the roots to `[options.targetsRoot]` when the options' targets root is not undefined, otherwise `[ path.join(options?.p…`.
- Sets the discovered to whether `new Map<string, string>()`.
- Walks through each root in the roots:
  - Calls `fs.statSync(root, { throwIfNoEntry: false })`.
  - When `stat?.isDirectory()`:
    - Calls `fs.readdirSync(root, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.nam…`.
    - Walks through each entry in the entries:
      - When `entry.isDirectory()` or `!TARGET_NAME_RE.test(entry.name)` or the discovered already contains its name:
        - Calls `path.join(root, entry.name)`.
        - If `hasTargetManifest(candidateDir)`, saves its name in the discovered.
- Returns the discovered.

*Source: [plan.ts:100–124](../../../../packages/create-vibestack/src/plan.ts#L100-L124)*

### `availableTargetNames(discovered)`

*Takes `discovered` (`ReadonlyMap<string, string>`); returns `readonly string[]`.*

- Sets the names to whether `new Set<string>(BUILTIN_TARGETS)`.
- Walks through each name in `[...discovered.keys()].sort()`:
  - Adds the name to the names.
- Returns `[...names]`.

*Source: [plan.ts:126–132](../../../../packages/create-vibestack/src/plan.ts#L126-L132)*

### `formatUsage(discovered?)`

*Takes optional `discovered` (`ReadonlyMap<string, string>`); returns `string`.*

Calls `availableTargetNames(discovered)`, then delegates to `[ "Usage: create-vibestack <project-directory> [options]", "Built-in workspaces take th…`.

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

Delegates to `NPM_SPECIFIER_RE.test(specifier)`.

*Source: [plan.ts:172–174](../../../../packages/create-vibestack/src/plan.ts#L172-L174)*

### `sanitizeProjectName(raw)`

*Takes `raw` (`string`); returns `string`.*

Calls `raw .trim() .toLowerCase() .replace(/[^a-z0-9._-]+/g, "-") .replace(/-+/g, "-") .replac…`, returns "my-vibestack-app" if the cleaned is missing, and returns ``${cleaned}-app`` when the cleaned is "node_modules" or the cleaned is "favicon.ico" or `isBuiltin(cleaned)`, otherwise returns the cleaned.

*Source: [plan.ts:176–188](../../../../packages/create-vibestack/src/plan.ts#L176-L188)*

### `normalizeVersionSpec(raw, cwd)`

*Takes `raw` (`string`) and `cwd` (`string`); returns `string`.*

- Returns the vibestack latest URL (`VIBESTACK_LATEST_URL`) if the raw is "latest".
- When the raw starts with "file:":
  - Calls `raw.slice("file:".length)`.
  - Returns `path.isAbsolute(rest) ? raw : `file:${path.resolve(cwd, rest)}``.
- Sets the looks local to whether the raw starts with "." or the raw starts with "/" or `path.isAbsolute(raw)`.
- Calls `path.resolve(cwd, raw)`.
- Returns ``file:${resolved}`` if the looks local exists or `fs.existsSync(resolved)`.
- Sets the version to `/^v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?)$/.exec(raw)?.[1]`.
- Returns `version ? releaseTarball("vibestack", version) : raw`.

*Source: [plan.ts:190–205](../../../../packages/create-vibestack/src/plan.ts#L190-L205)*

### `isOneOf(list, value)`

*Takes `list` (`T`) and `value` (`string`); returns `boolean`.*

Delegates to `list.some((item) => item === value)`.

*Source: [plan.ts:280–282](../../../../packages/create-vibestack/src/plan.ts#L280-L282)*

### `takeFlagValue(argv, index, flag)`

*Takes `argv` (`readonly string[]`), `index` (`number`), and `flag` (`string`); returns `{ value: string; nextIndex: number; } | undefined`.*

- Sets the token to the entry for the index in argv.
- Returns nothing (`undefined`) if the token is missing.
- Calls `token.indexOf("=")`.
- When the eq is at least 0:
  - Calls `token.slice(eq + 1)`.
  - Returns whether the value's length exceeds `0 ? { value, nextIndex: index } : undefined`.
- Sets the next to the next entry in the argv.
- Returns nothing (`undefined`) if the next is missing or the next starts with "-".
- Returns nothing (`undefined`) when the token is not the flag, otherwise returns `{ value: next, nextIndex: index + 1 }`.

*Source: [plan.ts:284–298](../../../../packages/create-vibestack/src/plan.ts#L284-L298)*

### `parseModuleList(raw, flag)`

*Takes `raw` (`string`) and `flag` (`string`); returns `{ ok: true; values: ScaffoldModule[]; } | { ok: false; message: string; }`.*

- Calls `raw.split(",").map((part) => part.trim()).filter((part) => part.length > 0)`.
- Returns `{ ok: false, message: `Missing value for ${flag}. Choose from: ${MODULES.join(", ")}.` }` if the parts is empty.
- Sets the values to an empty list.
- Walks through each part in the parts:
  - Returns `{ ok: false, message: `Unknown module "${part}" for ${flag}. Choose from: ${MODULES.join(…` if `!isOneOf(MODULES, part)`.
  - Appends the part to the values.
- Returns `{ ok: true, values }`.

*Source: [plan.ts:300–313](../../../../packages/create-vibestack/src/plan.ts#L300-L313)*

### `resolveModules(target, usesDefaultOmakase, withModules, withoutModules)`

*Takes `target` (`ScaffoldTarget`), `usesDefaultOmakase` (`boolean`), `withModules` (`readonly ScaffoldModule[]`), and `withoutModules` (`readonly ScaffoldModule[]`); returns `{ ok: true; modules: readonly ScaffoldModule[]; without: readonly ScaffoldModule[]; } | { ok: false; message: string; }`.*

- Sets the with set to `new Set(withModules)`.
- Sets the without set to `new Set(withoutModules)`.
- Walks through each mod in the with set:
  - Returns `{ ok: false, message: `Module "${mod}" cannot be passed to both --with and --without.` }` if the without set already contains the mod.
- When the target is a builtin and the target's name is "everything-dev":
  - Finds the entry in `[...withSet, ...withoutSet]` where the mod is "alchemy" or the mod is "design-system".
  - Returns `{ ok: false, message: `--${withSet.has(framework) ? "with" : "without"} ${framework} does…` if the framework is present.
- When the target is a builtin:
  - Walks through each mod in the with set:
    - Returns `{ ok: false, message: `--with ${mod} is only valid with --target evm.` }` if the mod is "halmos" or the mod is "revm" and the target's name is not "evm".
    - Returns `{ ok: false, message: `--with trident is only valid with --target solana.` }` if the mod is "trident" and the target's name is not "solana".
    - Returns `{ ok: false, message: `--with capacitor requires a web UI target; incompatible with --tar…` if the mod is "capacitor" and the capacitor targets (`CAPACITOR_TARGETS`) does not contain the target's name.
    - Returns `{ ok: false, message: `--with ${mod} is incompatible with --target ${target.name}.` }` if the mod is "alchemy" or the mod is "design-system" and the node overlay targets (`NODE_OVERLAY_TARGETS`) does not contain the target's name.
- Sets the base modules to `["alchemy", "design-system"]` when the uses default omakase exists, otherwise an empty list.
- Sets the resolved to whether `new Set<ScaffoldModule>(baseModules)`.
- Walks through each mod in the without set:
  - Removes the mod from the resolved.
- Walks through each mod in the with set:
  - Adds the mod to the resolved.
- Returns `{ ok: true, modules: [...resolved], without: [...withoutSet] }`.

*Source: [plan.ts:331–374](../../../../packages/create-vibestack/src/plan.ts#L331-L374)*

### `resolvePlan(raw, cwd)`

*Takes `raw` (`RawFlags`) and `cwd` (`string`); returns `CliCommand`.*

- Returns `{ kind: "error", message: "Missing project name." }` if the raw's target argument is missing.
- Returns `{ kind: "error", message: "--dev starts the project, which needs its install: drop --no-i…` if the raw's dev is "start" and the raw's install is missing.
- Returns `{ kind: "error", message: "--example cannot be combined with --target, --lang, --runtime,…` if the raw's source kind is "example" and `(raw.explicitTarget !== undefined || raw.explicitLang !== undefined || raw.explicitRuntime !== undefined |…`.
- Sets the mode language to "ts" when the raw's explicit mode is "typescript", otherwise whether the raw's explicit mode is `"vibelang" ? "vibel…`.
- Returns `{ kind: "error", message: `--mode ${raw.explicitMode} conflicts with --lang ${raw.explici…` if the mode language is present and the raw's explicit language is present and the mode language is not the raw's explicit language.
- Sets the requested language to `raw.explicitLang ?? modeLang`.
- Sets the target to nothing (`undefined`).
- When the raw's explicit target is present:
  - Updates the target to the raw's explicit target.
- Otherwise:
  - When the requested language is present:
    - Updates the target to `{ kind: "builtin", name: LANG_DEFAULT_TARGET[requestedLang]…`.
  - Otherwise:
    - Updates the target to `{ kind: "builtin", name: "standard" }`.
- When the target is a builtin and the requested language is present:
  - Sets the allowed to `TARGET_ALLOWED_LANGS[target.name]`.
  - Returns `{ kind: "error", message: `--lang ${requestedLang} is incompatible with --target ${target…` if `!allowed.includes(requestedLang)`.
  - If the target's name is "standard" and the requested language is "ts", updates the target to `{ kind: "builtin", name: "ts-web" }`.
- Sets the language to `(requestedLang ?? TARGET_DEFAULT_LANG[target.name])` when the target is a builtin, otherwise `(…`.
- When the raw's explicit runtime is "plain":
  - Returns `{ kind: "error", message: "--runtime plain is only valid for TypeScript targets, not vibe…` if the language is "vibelang" or the raw's explicit mode is "vibelang".
  - Returns `{ kind: "error", message: `--runtime plain is not supported for --target ${target.name}.`…` if the target is a builtin and the plain runtime targets (`PLAIN_RUNTIME_TARGETS`) does not contain the target's name.
- Sets the runtime to raw.explicitRuntime ?? "effect.
- Sets the uses default omakase to whether the raw's source kind is "template" and the target is a builtin and the target's name is `"sta…`.
- Calls `resolveModules(target, usesDefaultOmakase, raw.withModules, raw.withoutModules)`.
- Returns `{ kind: "error", message: resolvedModules.message }` if the resolved modules' ok is missing.
- Calls `path.resolve(cwd, raw.targetArg)`.
- Calls `sanitizeProjectName(path.basename(targetDir))`.
- Returns `{ kind: "create", targetArg: raw.targetArg, targetDir, projectName, source: raw.source, t…`.

*Source: [plan.ts:376–473](../../../../packages/create-vibestack/src/plan.ts#L376-L473)*

### `parseArgs(argv, cwd, defaultVersion, options?)`

*Takes `argv` (`readonly string[]`), `cwd` (`string`), `defaultVersion` (`string`), and optional `options` (`ParseArgsOptions`); returns `CliCommand`.*

- Calls `discoverDirectoryTargets(options)`.
- Calls `availableTargetNames(discoveredTargets)`.
- Sets the raw to `{ targetArg: undefined, source: { kind: "template" }, explicitTarget: undefined, ex…`.
- For let i = 0; i < argv.length; i += 1:
  - Sets the argument to the entry for the i in argv.
  - When the argument is present:
    - Returns `{ kind: "help" }` if the argument is "-h" or the argument is "--help".
    - Returns `{ kind: "version" }` if the argument is "-v" or the argument is "--version".
    - When the argument is "--no-install":
      - Updates `raw.install = false`.
      - Skips to the next iteration.
    - When the argument is "--allow-external":
      - Updates `raw.allowExternal = true`.
      - Skips to the next iteration.
    - When the argument is "--dev" or the argument is "--no-dev":
      - Updates `raw.dev = arg === "--dev" ? "start" : "skip"`.
      - Skips to the next iteration.
    - When the argument is "--target" or the argument starts with "--target=":
      - Calls `takeFlagValue(argv, i, "--target")`.
      - Returns `{ kind: "error", message: `Missing value for --target. Choose one of: ${availableTargets.…` if the taken is missing.
      - When the taken's value starts with "npm:":
        - Calls `taken.value.slice("npm:".length)`.
        - Returns `{ kind: "error", message: `Invalid external npm package specifier "${specifier}".` }` if `!isValidNpmSpecifier(specifier)`.
        - Updates `raw.explicitTarget = { kind: "external", specifier }`.
      - Otherwise:
        - Looks up the taken's value in the discovered targets.
        - When the discovered directory is present:
          - Updates `raw.explicitTarget = { kind: "directory", name: taken.value, dir: discoveredDir }`.
        - Otherwise:
          - When `isOneOf(BUILTIN_TARGETS, taken.value)`:
            - Updates `raw.explicitTarget = { kind: "builtin", name: taken.value }`.
          - Otherwise:
            - Returns `{ kind: "error", message: `Unknown target "${taken.value}". Choose one of: ${availableTar…`.
      - Updates the i to the taken's next index.
      - Skips to the next iteration.
    - When the argument is "--lang" or the argument starts with "--lang=":
      - Calls `takeFlagValue(argv, i, "--lang")`.
      - Returns `{ kind: "error", message: `Missing value for --lang. Choose one of: ${LANGS.join(", ")}.`…` if the taken is missing.
      - Returns `{ kind: "error", message: `Unknown lang "${taken.value}". Choose one of: ${LANGS.join(", …` if `!isOneOf(LANGS, taken.value)`.
      - Updates `raw.explicitLang = taken.value`.
      - Updates the i to the taken's next index.
      - Skips to the next iteration.
    - When the argument is "--runtime" or the argument starts with "--runtime=":
      - Calls `takeFlagValue(argv, i, "--runtime")`.
      - Returns `{ kind: "error", message: `Missing value for --runtime. Choose one of: ${RUNTIMES.join(",…` if the taken is missing.
      - Returns `{ kind: "error", message: `Unknown runtime "${taken.value}". Choose one of: ${RUNTIMES.jo…` if `!isOneOf(RUNTIMES, taken.value)`.
      - Updates `raw.explicitRuntime = taken.value`.
      - Updates the i to the taken's next index.
      - Skips to the next iteration.
    - When the argument is "--with" or the argument starts with "--with=":
      - Calls `takeFlagValue(argv, i, "--with")`.
      - Returns `{ kind: "error", message: `Missing value for --with. Choose from: ${MODULES.join(", ")}.`…` if the taken is missing.
      - Calls `parseModuleList(taken.value, "--with")`.
      - Returns `{ kind: "error", message: parsed.message }` if the parsed's ok is missing.
      - Appends `...parsed.values` to the raw's with modules.
      - Updates the i to the taken's next index.
      - Skips to the next iteration.
    - When the argument is "--without" or the argument starts with "--without=":
      - Calls `takeFlagValue(argv, i, "--without")`.
      - Returns `{ kind: "error", message: `Missing value for --without. Choose from: ${MODULES.join(", ")…` if the taken is missing.
      - Calls `parseModuleList(taken.value, "--without")`.
      - Returns `{ kind: "error", message: parsed.message }` if the parsed's ok is missing.
      - Appends `...parsed.values` to the raw's without modules.
      - Updates the i to the taken's next index.
      - Skips to the next iteration.
    - When the argument is "--example" or the argument starts with "--example=":
      - Calls `takeFlagValue(argv, i, "--example")`.
      - Returns `{ kind: "error", message: `Missing value for --example. Choose one of: ${EXAMPLES.join(",…` if the taken is missing.
      - Returns `{ kind: "error", message: `Unknown example "${taken.value}". Choose one of: ${EXAMPLES.jo…` if `!isOneOf(EXAMPLES, taken.value)`.
      - Updates `raw.source = { kind: "example", name: taken.value }`.
      - Updates the i to the taken's next index.
      - Skips to the next iteration.
    - When the argument is "--mode" or the argument starts with "--mode=":
      - Calls `takeFlagValue(argv, i, "--mode")`.
      - Returns `{ kind: "error", message: `Missing value for --mode. Choose one of: ${MODES.join(", ")}.`…` if the taken is missing.
      - Returns `{ kind: "error", message: `Unknown mode "${taken.value}". Choose one of: ${MODES.join(", …` if `!isOneOf(MODES, taken.value)`.
      - Updates `raw.explicitMode = taken.value`.
      - Updates the i to the taken's next index.
      - Skips to the next iteration.
    - When the argument is "--vibestack-version" or the argument starts with "--vibestack-version=":
      - Calls `takeFlagValue(argv, i, "--vibestack-version")`.
      - Returns `{ kind: "error", message: "Missing value for --vibestack-version." }` if the taken is missing.
      - Calls `normalizeVersionSpec(taken.value, cwd)`.
      - Updates `raw.explicitVibestackVersion = normalized`.
      - Updates `raw.vibestackVersion = normalized`.
      - Updates the i to the taken's next index.
      - Skips to the next iteration.
    - Returns `{ kind: "error", message: `Unknown option "${arg}".` }` if the argument starts with "-".
    - Returns `{ kind: "error", message: `Unexpected extra argument "${arg}".` }` if the raw's target argument is present.
    - Updates `raw.targetArg = arg`.
- Delegates to `resolvePlan(raw, cwd)`.

*Source: [plan.ts:475–615](../../../../packages/create-vibestack/src/plan.ts#L475-L615)*
