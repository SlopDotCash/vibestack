# plan.ts

*Source: [packages/create-vibestack/src/plan.ts](../../../../packages/create-vibestack/src/plan.ts) · TypeScript · rev `7f9e153685f3`*

## Overview

```mermaid
flowchart LR
    hasTargetManifest["hasTargetManifest"]
    TARGET_MANIFEST_FILES["TARGET_MANIFEST_FILES"]
    formatUsage["formatUsage"]
    availableTargetNames["availableTargetNames"]
    EXAMPLES["EXAMPLES"]
    MODES["MODES"]
    LANGS["LANGS"]
    RUNTIMES["RUNTIMES"]
    MODULES["MODULES"]
    isValidNpmSpecifier["isValidNpmSpecifier"]
    NPM_SPECIFIER_RE["NPM_SPECIFIER_RE"]
    resolvePlan["resolvePlan"]
    LANG_DEFAULT_TARGET["LANG_DEFAULT_TARGET"]
    resolveModules["resolveModules"]
    sanitizeProjectName["sanitizeProjectName"]
    parseArgs["parseArgs"]
    discoverDirectoryTargets["discoverDirectoryTargets"]
    takeFlagValue["takeFlagValue"]
    parseModuleList["parseModuleList"]
    normalizeVersionSpec["normalizeVersionSpec"]
    hasTargetManifest --> TARGET_MANIFEST_FILES
    formatUsage --> availableTargetNames
    formatUsage --> EXAMPLES
    formatUsage --> MODES
    formatUsage --> LANGS
    formatUsage --> RUNTIMES
    formatUsage --> MODULES
    isValidNpmSpecifier --> NPM_SPECIFIER_RE
    resolvePlan --> LANG_DEFAULT_TARGET
    resolvePlan --> resolveModules
    resolvePlan --> sanitizeProjectName
    parseArgs --> discoverDirectoryTargets
    parseArgs --> availableTargetNames
    parseArgs --> takeFlagValue
    parseArgs --> parseModuleList
    parseArgs --> normalizeVersionSpec
    parseArgs --> resolvePlan
```

## Data Shapes & Contracts

### `ParseArgsOptions` *(Data Shape)* · [plan.ts:55–58](../../../../packages/create-vibestack/src/plan.ts#L55-L58)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **packageRoot** | text | optional, read-only |
| **targetsRoot** | text | optional, read-only |

### `ScaffoldPlan` *(Data Shape)* · [plan.ts:60–77](../../../../packages/create-vibestack/src/plan.ts#L60-L77)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **targetArg** | text | required, read-only |
| **targetDir** | text | required, read-only |
| **projectName** | text | required, read-only |
| **source** | `ProjectSource` | required, read-only |
| **target** | `ScaffoldTarget` | required, read-only |
| **lang** | `ScaffoldLang` | required, read-only |
| **runtime** | `ScaffoldRuntime` | required, read-only |
| **mode** | optional `ProjectMode` | required, read-only |
| **modules** | list of `ScaffoldModule` | required, read-only |
| **withoutModules** | list of `ScaffoldModule` | required, read-only |
| **allowExternal** | yes/no flag | required, read-only |
| **install** | yes/no flag | required, read-only |
| **dev** | `DevStart` | required, read-only |
| **explicitVibestackVersion** | optional text | required, read-only |
| **vibestackVersion** | text | required, read-only |
| **usesDefaultOmakase** | yes/no flag | required, read-only |

### `RawFlags` *(Data Shape)* · [plan.ts:315–329](../../../../packages/create-vibestack/src/plan.ts#L315-L329)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **targetArg** | optional text | required |
| **source** | `ProjectSource` | required |
| **explicitTarget** | optional `ScaffoldTarget` | required |
| **explicitLang** | optional `ScaffoldLang` | required |
| **explicitRuntime** | optional `ScaffoldRuntime` | required |
| **explicitMode** | optional `ProjectMode` | required |
| **withModules** | list of `ScaffoldModule` | required |
| **withoutModules** | list of `ScaffoldModule` | required |
| **allowExternal** | yes/no flag | required |
| **install** | yes/no flag | required |
| **dev** | `DevStart` | required |
| **explicitVibestackVersion** | optional text | required |
| **vibestackVersion** | text | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`ExampleName`** | type | `(typeof EXAMPLES)[number]` | [plan.ts:38](../../../../packages/create-vibestack/src/plan.ts#L38) |
| **`ProjectMode`** | type | `(typeof MODES)[number]` | [plan.ts:39](../../../../packages/create-vibestack/src/plan.ts#L39) |
| **`BuiltinTarget`** | type | `(typeof BUILTIN_TARGETS)[number]` | [plan.ts:40](../../../../packages/create-vibestack/src/plan.ts#L40) |
| **`ScaffoldLang`** | type | `(typeof LANGS)[number]` | [plan.ts:41](../../../../packages/create-vibestack/src/plan.ts#L41) |
| **`ScaffoldRuntime`** | type | `(typeof RUNTIMES)[number]` | [plan.ts:42](../../../../packages/create-vibestack/src/plan.ts#L42) |
| **`ScaffoldModule`** | type | `(typeof MODULES)[number]` | [plan.ts:43](../../../../packages/create-vibestack/src/plan.ts#L43) |
| **`DevStart`** | type | "ask", "start", or "skip" | [plan.ts:44](../../../../packages/create-vibestack/src/plan.ts#L44) |
| **`ProjectSource`** | type | `{ readonly kind: "template" } \| { readonly kind: "example"; readonly name: ExampleName }` | [plan.ts:46–48](../../../../packages/create-vibestack/src/plan.ts#L46-L48) |
| **`ScaffoldTarget`** | type | `{ readonly kind: "builtin"; readonly name: BuiltinTarget } \| { readonly kind: "directory"; readonly name: string; readonly dir: string } \| { readonly kind: "external"; readonly specifier: string }` | [plan.ts:50–53](../../../../packages/create-vibestack/src/plan.ts#L50-L53) |
| **`CliCommand`** | type | `{ readonly kind: "help" } \| { readonly kind: "version" } \| { readonly kind: "error"; readonly message: string } \| ({ readonly kind: "create" } & ScaffoldPlan)` | [plan.ts:79–83](../../../../packages/create-vibestack/src/plan.ts#L79-L83) |
| **`CreateCommand`** | type | `Extract<CliCommand, { kind: "create" }>` | [plan.ts:85](../../../../packages/create-vibestack/src/plan.ts#L85) |

## Behavior

### `EXAMPLES`

*Returns `["order", "dashboard", "fullstack", "assistant", "everything-dev", "python-llm", "rust-game"]`.*

Sets the examples (`EXAMPLES`) to `["order", "dashboard", "fullstack", "assistant", "everything-dev", "python-llm", "r…`.

*Source: [plan.ts:6](../../../../packages/create-vibestack/src/plan.ts#L6)*

### `MODES`

*Returns `["vibelang", "typescript", "specs-only"]`.*

Sets the modes (`MODES`) to `["vibelang", "typescript", "specs-only"]`.

*Source: [plan.ts:7](../../../../packages/create-vibestack/src/plan.ts#L7)*

### `BUILTIN_TARGETS`

*Returns `["standard", "everything-dev", "ts-web", "ts-api", "rust", "python", "hybrid-rust-ts", "hybrid-python-ts", "evm", "solana", "tauri", "native-uniffi", "specs-only"]`.*

Sets the builtin targets (`BUILTIN_TARGETS`) to `[ "standard", "everything-dev", "ts-web", "ts-api", "rust", "python", "hybrid-rust-…`.

*Source: [plan.ts:8–22](../../../../packages/create-vibestack/src/plan.ts#L8-L22)*

### `LANGS`

*Returns `["vibelang", "ts", "rust", "python", "solidity", "solana", "specs-only"]`.*

Sets the langs (`LANGS`) to `["vibelang", "ts", "rust", "python", "solidity", "solana", "specs-only"]`.

*Source: [plan.ts:23](../../../../packages/create-vibestack/src/plan.ts#L23)*

### `RUNTIMES`

*Returns `["effect", "plain"]`.*

Sets the runtimes (`RUNTIMES`) to `["effect", "plain"]`.

*Source: [plan.ts:24](../../../../packages/create-vibestack/src/plan.ts#L24)*

### `MODULES`

*Returns `["capacitor", "alchemy", "design-system", "halmos", "revm", "trident"]`.*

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

*Returns `["package.json", "Cargo.toml", "pyproject.toml", "vibestack.json"]`.*

Sets the target manifest files (`TARGET_MANIFEST_FILES`) to `["package.json", "Cargo.toml", "pyproject.toml", "vibestack.json"]`.

*Source: [plan.ts:31](../../../../packages/create-vibestack/src/plan.ts#L31)*

### `TARGETS_DIR_ENV`

*Returns `"CREATE_VIBESTACK_TARGETS_DIR"`.*

Sets the targets directory environment (`TARGETS_DIR_ENV`) to "CREATE_VIBESTACK_TARGETS_DIR".

*Source: [plan.ts:32](../../../../packages/create-vibestack/src/plan.ts#L32)*

### `DEFAULT_PACKAGE_ROOT`

Gets the parent directory of `path.dirname(fileURLToPath(import.meta.url))`.

*Source: [plan.ts:34](../../../../packages/create-vibestack/src/plan.ts#L34)*

### `TEMPLATE_PACKAGE_PREFIX`

*Returns `"@repo/"`.*

Sets the template package prefix (`TEMPLATE_PACKAGE_PREFIX`) to "@repo/".

*Source: [plan.ts:36](../../../../packages/create-vibestack/src/plan.ts#L36)*

### `workspacePackagePrefix(plan)`

*Takes `plan` (`ScaffoldPlan`); returns text.*

Returns whether the plan's source kind is "template" and the plan's target kind is `"builtin" ? `@${plan.projectName}…`.

*Source: [plan.ts:87–91](../../../../packages/create-vibestack/src/plan.ts#L87-L91)*

### `hasTargetManifest(dir)`

*Takes `dir` (text); returns yes/no flag.*

Checks whether any item in the target manifest files (`TARGET_MANIFEST_FILES`) satisfies `{ const stat = fs.statSync(path.join(dir, file), …`.

*Source: [plan.ts:93–98](../../../../packages/create-vibestack/src/plan.ts#L93-L98)*

### `discoverDirectoryTargets(options?)`

*Takes optional `options` (`ParseArgsOptions`); returns `ReadonlyMap<string, string>`.*

```mermaid
flowchart TD
    s1(["discoverDirectoryTargets"])
    s2["Set roots"]
    s1 --> s2
    s3["Set discovered"]
    s2 --> s3
    s4["For each root in roots"]
    s3 --> s4
    s5(["Return discovered"])
    s4 --> s5
```

- Sets the roots to `[options.targetsRoot]` when the options' targets root is not undefined, otherwise `[ path.join(options?.p…`.
- Sets the discovered to `new Map<string, string>()`.
- Walks through each root in the roots:
  - Calls `fs.statSync(root, { throwIfNoEntry: false })`.
  - When `stat?.isDirectory()`:
    - Sorts `fs.readdirSync(root, { withFileTypes: true })`.
    - Walks through each entry in the entries:
      - When `entry.isDirectory()` or `!TARGET_NAME_RE.test(entry.name)` or the discovered already contains its name:
        - Builds a temporary path alongside the destination.
        - If the candidate directory has target manifest, saves its name in the discovered.
- Returns the discovered.

*Source: [plan.ts:100–124](../../../../packages/create-vibestack/src/plan.ts#L100-L124)*

### `availableTargetNames(discovered)`

*Takes `discovered` (`ReadonlyMap<string, string>`); returns list of text.*

- Sets the names to `new Set<string>(BUILTIN_TARGETS)`.
- Walks through each name in `[...discovered.keys()].sort()`:
  - Adds the name to the names.
- Returns `[...names]`.

*Source: [plan.ts:126–132](../../../../packages/create-vibestack/src/plan.ts#L126-L132)*

### `formatUsage(discovered?)`

*Takes optional `discovered` (`ReadonlyMap<string, string>`); returns text.*

Calls `availableTargetNames(discovered)`, then joins `[
    "Usage: create-vibestack <project-directory> [options]",
    "Built-in workspaces take their package scope from the project directory name.",
    "",
    "Options:",
    `  --target <${targetNames.join("|")}|npm:<pkg>>`,
    "                                                   Select project target skeleton, bundled directory, or external kit",
    `  --lang <${LANGS.join("|")}>`,
    "                                                   Select primary implementation language",
    `  --runtime <${RUNTIMES.join("|")}>                                Select TypeScript runtime (default: effect)`,
    `  --with <${MODULES.join(",")}>`,
    "                                                   Add composable feature modules (comma-separated or repeatable)",
    `  --without <${MODULES.join(",")}>`,
    "                                                   Omit default feature modules (comma-separated or repeatable)",
    "  --allow-external                                 Allow non-@vibestack/ external npm:<pkg> target kits",
    `  --example <${EXAMPLES.join("|")}>`,
    "                                                   Scaffold an official example",
    `  --mode <${MODES.join("|")}>          Set project mode (legacy alias for --lang)`,
    "  --no-install                                     Skip pnpm install, init, and doctor --install",
    "  --dev                                            Start pnpm dev (Studio and the app) when done",
    "  --no-dev                                         Do not offer to start pnpm dev",
    "  --vibestack-version <ver|path>                   Pin a GitHub release, URL or local path",
    "  -v, --version                                    Show CLI version",
    "  -h, --help                                       Show this help message",
    "",
  ]` with "\n".

*Source: [plan.ts:134–162](../../../../packages/create-vibestack/src/plan.ts#L134-L162)*

### `releaseTarball(pkg, version)`

*Takes `pkg` ("vibestack" or "vibestack-studio") and `version` (text); returns text.*

Returns ``${GITHUB_RELEASES_BASE}/download/v${version}/${pkg}-${version}.tgz``.

*Source: [plan.ts:164–166](../../../../packages/create-vibestack/src/plan.ts#L164-L166)*

### `vibestackPackageSpec(version)`

*Takes `version` (text); returns text.*

Returns `/^(?:vibestack@|[a-z][\w+.-]*:)/i.test(version) ? version : `vibestack@${version}``.

*Source: [plan.ts:168–170](../../../../packages/create-vibestack/src/plan.ts#L168-L170)*

### `isValidNpmSpecifier(specifier)`

*Takes `specifier` (text); returns yes/no flag.*

Delegates to `NPM_SPECIFIER_RE.test(specifier)`.

*Source: [plan.ts:172–174](../../../../packages/create-vibestack/src/plan.ts#L172-L174)*

### `sanitizeProjectName(raw)`

*Takes `raw` (text); returns text.*

Calls `raw .trim() .toLowerCase() .replace(/[^a-z0-9._-]+/g, "-") .replace(/-+/g, "-") .replac…`, returns "my-vibestack-app" if the cleaned is missing, and returns ``${cleaned}-app`` when the cleaned is "node_modules" or the cleaned is "favicon.ico" or the cleaned is a builtin, otherwise returns the cleaned.

*Source: [plan.ts:176–188](../../../../packages/create-vibestack/src/plan.ts#L176-L188)*

### `normalizeVersionSpec(raw, cwd)`

*Takes `raw` (text) and `cwd` (text); returns text.*

```mermaid
flowchart TD
    s1(["normalizeVersionSpec"])
    s2{"the raw is latest?"}
    s1 --> s2
    s3["Return VIBESTACK_LATEST_URL"]
    s2 -- "Yes" --> s3
    s4{"the raw starts with file:?"}
    s2 --> s4
    s5["raw.slice(file:.length)"]
    s4 -- "Yes" --> s5
    s6["Set looks local"]
    s4 --> s6
    s7["Resolves path from cwd / raw"]
    s6 --> s7
    s8{"the looks local exists or fs.existsSync(res…?"}
    s7 --> s8
    s9["Return file:${resolved}"]
    s8 -- "Yes" --> s9
    s10["Set version"]
    s8 --> s10
    s11(["Return version ? releaseTarball(vibestack,…"])
    s10 --> s11
```

- Returns the vibestack latest URL (`VIBESTACK_LATEST_URL`) if the raw is "latest".
- When the raw starts with "file:":
  - Calls `raw.slice("file:".length)`.
  - Returns `path.isAbsolute(rest) ? raw : `file:${path.resolve(cwd, rest)}``.
- Sets the looks local to whether the raw starts with "." or the raw starts with "/" or the raw is absolute.
- Resolves path from `cwd` / `raw`.
- Returns ``file:${resolved}`` if the looks local exists or `fs.existsSync(resolved)`.
- Sets the version to `/^v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?)$/.exec(raw)?.[1]`.
- Returns `version ? releaseTarball("vibestack", version) : raw`.

*Source: [plan.ts:190–205](../../../../packages/create-vibestack/src/plan.ts#L190-L205)*

### `TARGET_DEFAULT_LANG`

| Key | Value |
| :--- | :--- |
| `standard` | "vibelang" |
| `everything-dev` | "ts" |
| `ts-web` | "ts" |
| `ts-api` | "ts" |
| `rust` | "rust" |
| `python` | "python" |
| `hybrid-rust-ts` | "rust" |
| `hybrid-python-ts` | "python" |
| `evm` | "solidity" |
| `solana` | "solana" |
| `tauri` | "rust" |
| `native-uniffi` | "rust" |
| `specs-only` | "specs-only" |

*Source: [plan.ts:207–221](../../../../packages/create-vibestack/src/plan.ts#L207-L221)*

### `TARGET_ALLOWED_LANGS`

| Key | Value |
| :--- | :--- |
| `standard` | ["vibelang", "ts"] |
| `everything-dev` | ["ts"] |
| `ts-web` | ["ts"] |
| `ts-api` | ["ts"] |
| `rust` | ["rust"] |
| `python` | ["python"] |
| `hybrid-rust-ts` | ["rust", "ts"] |
| `hybrid-python-ts` | ["python", "ts"] |
| `evm` | ["solidity"] |
| `solana` | ["solana"] |
| `tauri` | ["rust"] |
| `native-uniffi` | ["rust"] |
| `specs-only` | ["specs-only"] |

*Source: [plan.ts:223–237](../../../../packages/create-vibestack/src/plan.ts#L223-L237)*

### `LANG_DEFAULT_TARGET`

| Key | Value |
| :--- | :--- |
| `vibelang` | "standard" |
| `ts` | "ts-web" |
| `rust` | "rust" |
| `python` | "python" |
| `solidity` | "evm" |
| `solana` | "solana" |
| `specs-only` | "specs-only" |

*Source: [plan.ts:239–247](../../../../packages/create-vibestack/src/plan.ts#L239-L247)*

### `isOneOf(list, value)`

*Takes `list` (`T`) and `value` (text); returns yes/no flag.*

Checks whether any item in the list satisfies the item is the value.

*Source: [plan.ts:280–282](../../../../packages/create-vibestack/src/plan.ts#L280-L282)*

### `takeFlagValue(argv, index, flag)`

*Takes `argv` (list of text), `index` (number), and `flag` (text); returns optional `{ value: string; nextIndex: number; }`.*

```mermaid
flowchart TD
    s1(["takeFlagValue"])
    s2["Set token"]
    s1 --> s2
    s3{"the token is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["token.indexOf(=)"]
    s3 --> s5
    s6{"the eq is at least 0?"}
    s5 --> s6
    s7["token.slice(eq + 1)"]
    s6 -- "Yes" --> s7
    s8["Set next"]
    s6 --> s8
    s9{"the next is missing or the next starts with…?"}
    s8 --> s9
    s10["Return undefined"]
    s9 -- "Yes" --> s10
    s11{"the token is not the flag?"}
    s9 --> s11
    s12["Return undefined"]
    s11 -- "Yes" --> s12
    s13(["Return { value: next, nextIndex: index + 1…"])
    s11 --> s13
```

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

*Takes `raw` (text) and `flag` (text); returns `{ ok: true; values: ScaffoldModule[]; } | { ok: false; message: string; }`.*

```mermaid
flowchart TD
    s1(["parseModuleList"])
    s2["Filters raw.split(,).map((part) = part.trim()…"]
    s1 --> s2
    s3{"the parts is empty?"}
    s2 --> s3
    s4["Return { ok: false, message: Missing value …"]
    s3 -- "Yes" --> s4
    s5["Set values"]
    s3 --> s5
    s6["For each part in parts"]
    s5 --> s6
    s7(["Return { ok: true, values }"])
    s6 --> s7
```

- Filters `raw.split(",").map((part) => part.trim())` to items where the part is non-empty.
- Returns an object containing `ok`, `message`, and `flag` if the parts is empty.
- Sets the values to an empty list.
- Walks through each part in the parts:
  - Returns an object containing `ok`, `message`, `part`, and `flag` if `!isOneOf(MODULES, part)`.
  - Appends the part to the values.
- Returns `{ ok: true, values }`.

*Source: [plan.ts:300–313](../../../../packages/create-vibestack/src/plan.ts#L300-L313)*

### `resolveModules(target, usesDefaultOmakase, withModules, withoutModules)`

*Takes `target` (`ScaffoldTarget`), `usesDefaultOmakase` (yes/no flag), `withModules` (list of `ScaffoldModule`), and `withoutModules` (list of `ScaffoldModule`); returns `{ ok: true; modules: readonly ScaffoldModule[]; without: readonly ScaffoldModule[]; } | { ok: false; message: string; }`.*

```mermaid
flowchart TD
    s1(["resolveModules"])
    s2["Set with set"]
    s1 --> s2
    s3["Set without set"]
    s2 --> s3
    s4["For each mod in withSet"]
    s3 --> s4
    s5{"the target is a builtin and the target's na…?"}
    s4 --> s5
    s6["Finds the matching item in [...withSet, ...…"]
    s5 -- "Yes" --> s6
    s7{"the target is a builtin?"}
    s5 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9["Set base modules"]
    s7 --> s9
    s10["Set resolved"]
    s9 --> s10
    s11["For each mod in withoutSet"]
    s10 --> s11
    s12["For each mod in withSet"]
    s11 --> s12
    s13(["Return { ok: true, modules: [...resolved],…"])
    s12 --> s13
```

- Sets the with set to `new Set(withModules)`.
- Sets the without set to `new Set(withoutModules)`.
- Walks through each mod in the with set:
  - Returns an object containing `ok`, `message`, and `mod` if the without set already contains the mod.
- When the target is a builtin and the target's name is "everything-dev":
  - Finds the entry in `[...withSet, ...withoutSet]` where the mod is "alchemy" or the mod is "design-system".
  - Returns an object containing `ok`, `message`, and `framework` if the framework is present.
- When the target is a builtin:
  - Walks through each mod in the with set:
    - Returns an object containing `ok`, `message`, and `mod` if the mod is "halmos" or the mod is "revm" and the target's name is not "evm".
    - Returns an object containing `ok` and `message` if the mod is "trident" and the target's name is not "solana".
    - Returns an object containing `ok` and `message` if the mod is "capacitor" and the capacitor targets (`CAPACITOR_TARGETS`) does not contain the target's name.
    - Returns an object containing `ok`, `message`, and `mod` if the mod is "alchemy" or the mod is "design-system" and the node overlay targets (`NODE_OVERLAY_TARGETS`) does not contain the target's name.
- Sets the base modules to `["alchemy", "design-system"]` when the uses default omakase exists, otherwise an empty list.
- Sets the resolved to `new Set<ScaffoldModule>(baseModules)`.
- Walks through each mod in the without set:
  - Removes the mod from the resolved.
- Walks through each mod in the with set:
  - Adds the mod to the resolved.
- Returns an object containing `ok`, `modules`, and `without`.

*Source: [plan.ts:331–374](../../../../packages/create-vibestack/src/plan.ts#L331-L374)*

### `resolvePlan(raw, cwd)`

*Takes `raw` (`RawFlags`) and `cwd` (text); returns `CliCommand`.*

```mermaid
flowchart TD
    s1(["resolvePlan"])
    s2{"the raw's target argument is missing?"}
    s1 --> s2
    s3["Return { kind: error, message: Missing proj…"]
    s2 -- "Yes" --> s3
    s4{"the raw's dev is start and the raw's instal…?"}
    s2 --> s4
    s5["Return { kind: error, message: --dev starts…"]
    s4 -- "Yes" --> s5
    s6{"the raw's source kind is example and (raw.e…?"}
    s4 --> s6
    s7["Return { kind: error, message: --example ca…"]
    s6 -- "Yes" --> s7
    s8["Set mode language"]
    s6 --> s8
    s9{"the mode language is present and the raw's …?"}
    s8 --> s9
    s10["Return { kind: error, message: --mode ${raw…"]
    s9 -- "Yes" --> s10
    s11["Set requested language"]
    s9 --> s11
    s12["Set target"]
    s11 --> s12
    s13{"the raw's explicit target is present?"}
    s12 --> s13
    s14["target = raw.explicitTarget"]
    s13 -- "Yes" --> s14
    s15{"the target is a builtin and the requested l…?"}
    s13 --> s15
    s16["Handle branch"]
    s15 -- "Yes" --> s16
    s17["Set language"]
    s15 --> s17
    s18{"the raw's explicit runtime is plain?"}
    s17 --> s18
    s19["Handle branch"]
    s18 -- "Yes" --> s19
    s20["Set runtime"]
    s18 --> s20
    s21["Set uses default omakase"]
    s20 --> s21
    s22["resolveModules(target, usesDefaultOmakase, ra…"]
    s21 --> s22
    s23{"the resolved modules' ok is missing?"}
    s22 --> s23
    s24["Return { kind: error, message: resolvedModu…"]
    s23 -- "Yes" --> s24
    s25["Resolves path from cwd / raw.targetArg"]
    s23 --> s25
```

- Returns a `"error"` record with `message` if the raw's target argument is missing.
- Returns a `"error"` record with `message` if the raw's dev is "start" and the raw's install is missing.
- Returns a `"error"` record with `message` if the raw's source kind is "example" and `(raw.explicitTarget !== undefined || raw.explicitLang !== undefined || raw.explicitRuntime !== undefined |…`.
- Sets the mode language to "ts" when the raw's explicit mode is "typescript", otherwise whether the raw's explicit mode is `"vibelang" ? "vibel…`.
- Returns a `"error"` record with `message` if the mode language is present and the raw's explicit language is present and the mode language is not the raw's explicit language.
- Sets the requested language to the raw's explicit language (falling back to the mode language).
- Sets the target to nothing (`undefined`).
- When the raw's explicit target is present:
  - Updates the target to the raw's explicit target.
- Otherwise:
  - When the requested language is present:
    - Updates the target to a `"builtin"` record with `name`.
  - Otherwise:
    - Updates the target to a `"builtin"` record with `name`.
- When the target is a builtin and the requested language is present:
  - Sets the allowed to `TARGET_ALLOWED_LANGS[target.name]`.
  - Returns a `"error"` record with `message` and `requestedLang` if `!allowed.includes(requestedLang)`.
  - If the target's name is "standard" and the requested language is "ts", updates the target to a `"builtin"` record with `name`.
- Sets the language to `(requestedLang ?? TARGET_DEFAULT_LANG[target.name])` when the target is a builtin, otherwise `(…`.
- When the raw's explicit runtime is "plain":
  - Returns a `"error"` record with `message` if the language is "vibelang" or the raw's explicit mode is "vibelang".
  - Returns a `"error"` record with `message` if the target is a builtin and the plain runtime targets (`PLAIN_RUNTIME_TARGETS`) does not contain the target's name.
- Sets the runtime to raw.explicitRuntime ?? "effect.
- Sets the uses default omakase to whether the raw's source kind is "template" and the target is a builtin and the target's name is `"sta…`.
- Calls `resolveModules(target, usesDefaultOmakase, raw.withModules, raw.withoutModules)`.
- Returns a `"error"` record with `message` if the resolved modules' ok is missing.
- Resolves path from `cwd` / `raw.targetArg`.
- Calls `sanitizeProjectName(path.basename(targetDir))`.
- Returns a `"create"` record with `targetArg`, `targetDir` and `source`.

*Source: [plan.ts:376–473](../../../../packages/create-vibestack/src/plan.ts#L376-L473)*

### `parseArgs(argv, cwd, defaultVersion, options?)`

*Takes `argv` (list of text), `cwd` (text), `defaultVersion` (text), and optional `options` (`ParseArgsOptions`); returns `CliCommand`.*

- Calls `discoverDirectoryTargets(options)`.
- Calls `availableTargetNames(discoveredTargets)`.
- Sets the raw to an object containing `targetArg`, `source`, and `explicitTarget`.
- For let i = 0; i < argv.length; i += 1:
  - Sets the argument to the entry for `i` in argv.
  - When the argument is present:
    - Returns a `"help"` record if the argument is "-h" or the argument is "--help".
    - Returns a `"version"` record if the argument is "-v" or the argument is "--version".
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
      - Returns a `"error"` record with `message` if the taken is missing.
      - When the taken's value starts with "npm:":
        - Calls `taken.value.slice("npm:".length)`.
        - Returns a `"error"` record with `message` and `specifier` if the specifier is not valid npm specifier.
        - Updates `raw.explicitTarget = { kind: "external", specifier }`.
      - Otherwise:
        - Looks up the taken's value in the discovered targets.
        - When the discovered directory is present:
          - Updates `raw.explicitTarget = { kind: "directory", name: taken.value, dir: discoveredDir }`.
        - Otherwise:
          - When `isOneOf(BUILTIN_TARGETS, taken.value)`:
            - Updates `raw.explicitTarget = { kind: "builtin", name: taken.value }`.
          - Otherwise:
            - Returns a `"error"` record with `message`.
      - Updates `i` to the taken's next index.
      - Skips to the next iteration.
    - When the argument is "--lang" or the argument starts with "--lang=":
      - Calls `takeFlagValue(argv, i, "--lang")`.
      - Returns a `"error"` record with `message` if the taken is missing.
      - Returns a `"error"` record with `message` if `!isOneOf(LANGS, taken.value)`.
      - Updates `raw.explicitLang = taken.value`.
      - Updates `i` to the taken's next index.
      - Skips to the next iteration.
    - When the argument is "--runtime" or the argument starts with "--runtime=":
      - Calls `takeFlagValue(argv, i, "--runtime")`.
      - Returns a `"error"` record with `message` if the taken is missing.
      - Returns a `"error"` record with `message` if `!isOneOf(RUNTIMES, taken.value)`.
      - Updates `raw.explicitRuntime = taken.value`.
      - Updates `i` to the taken's next index.
      - Skips to the next iteration.
    - When the argument is "--with" or the argument starts with "--with=":
      - Calls `takeFlagValue(argv, i, "--with")`.
      - Returns a `"error"` record with `message` if the taken is missing.
      - Calls `parseModuleList(taken.value, "--with")`.
      - Returns a `"error"` record with `message` if the parsed's ok is missing.
      - Appends `...parsed.values` to the raw's with modules.
      - Updates `i` to the taken's next index.
      - Skips to the next iteration.
    - When the argument is "--without" or the argument starts with "--without=":
      - Calls `takeFlagValue(argv, i, "--without")`.
      - Returns a `"error"` record with `message` if the taken is missing.
      - Calls `parseModuleList(taken.value, "--without")`.
      - Returns a `"error"` record with `message` if the parsed's ok is missing.
      - Appends `...parsed.values` to the raw's without modules.
      - Updates `i` to the taken's next index.
      - Skips to the next iteration.
    - When the argument is "--example" or the argument starts with "--example=":
      - Calls `takeFlagValue(argv, i, "--example")`.
      - Returns a `"error"` record with `message` if the taken is missing.
      - Returns a `"error"` record with `message` if `!isOneOf(EXAMPLES, taken.value)`.
      - Updates `raw.source = { kind: "example", name: taken.value }`.
      - Updates `i` to the taken's next index.
      - Skips to the next iteration.
    - When the argument is "--mode" or the argument starts with "--mode=":
      - Calls `takeFlagValue(argv, i, "--mode")`.
      - Returns a `"error"` record with `message` if the taken is missing.
      - Returns a `"error"` record with `message` if `!isOneOf(MODES, taken.value)`.
      - Updates `raw.explicitMode = taken.value`.
      - Updates `i` to the taken's next index.
      - Skips to the next iteration.
    - When the argument is "--vibestack-version" or the argument starts with "--vibestack-version=":
      - Calls `takeFlagValue(argv, i, "--vibestack-version")`.
      - Returns a `"error"` record with `message` if the taken is missing.
      - Calls `normalizeVersionSpec(taken.value, cwd)`.
      - Updates `raw.explicitVibestackVersion = normalized`.
      - Updates `raw.vibestackVersion = normalized`.
      - Updates `i` to the taken's next index.
      - Skips to the next iteration.
    - Returns a `"error"` record with `message` and `arg` if the argument starts with "-".
    - Returns a `"error"` record with `message` and `arg` if the raw's target argument is present.
    - Updates `raw.targetArg = arg`.
- Delegates to `resolvePlan(raw, cwd)`.

*Source: [plan.ts:475–615](../../../../packages/create-vibestack/src/plan.ts#L475-L615)*
