# Module Specification: `plan.ts`

- **Source:** `packages/create-vibestack/src/plan.ts` (TypeScript, rev `7f9e153685f3`)
- **Coverage:** 51 explained · 0 partial · 0 opaque (51 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `ExampleName` | (typeof EXAMPLES)[number] | `plan.ts:L38` |
| export type | `ProjectMode` | (typeof MODES)[number] | `plan.ts:L39` |
| export type | `BuiltinTarget` | (typeof BUILTIN_TARGETS)[number] | `plan.ts:L40` |
| export type | `ScaffoldLang` | (typeof LANGS)[number] | `plan.ts:L41` |
| export type | `ScaffoldRuntime` | (typeof RUNTIMES)[number] | `plan.ts:L42` |
| export type | `ScaffoldModule` | (typeof MODULES)[number] | `plan.ts:L43` |
| export type | `DevStart` | "ask" \| "start" \| "skip" | `plan.ts:L44` |
| export type | `ProjectSource` | \| { readonly kind: "template" } \| { readonly kind: "example"; readonly name: ExampleName } | `plan.ts:L46-L48` |
| export type | `ScaffoldTarget` | \| { readonly kind: "builtin"; readonly name: BuiltinTarget } \| { readonly kind: "directory"; readonly name: string; rea… | `plan.ts:L50-L53` |
| export interface | `ParseArgsOptions` | readonly `packageRoot?: string`, readonly `targetsRoot?: string` | `plan.ts:L55-L58` |
| export interface | `ScaffoldPlan` | readonly `targetArg: string`, readonly `targetDir: string`, readonly `projectName: string`, readonly `source: ProjectSource`, readonly `target: ScaffoldTarget`, readonly `lang: ScaffoldLang`, readonly `runtime: ScaffoldRuntime`, readonly `mode: ProjectMode \| undefined`, readonly `modules: readonly ScaffoldModule[]`, readonly `withoutModules: readonly ScaffoldModule[]`, readonly `allowExternal: boolean`, readonly `install: boolean`, readonly `dev: DevStart`, readonly `explicitVibestackVersion: string \| undefined`, readonly `vibestackVersion: string`, readonly `usesDefaultOmakase: boolean` | `plan.ts:L60-L77` |
| export type | `CliCommand` | \| { readonly kind: "help" } \| { readonly kind: "version" } \| { readonly kind: "error"; readonly message: string } \| ({ … | `plan.ts:L79-L83` |
| export type | `CreateCommand` | Extract<CliCommand, { kind: "create" }> | `plan.ts:L85` |
| interface | `RawFlags` | `targetArg: string \| undefined`, `source: ProjectSource`, `explicitTarget: ScaffoldTarget \| undefined`, `explicitLang: ScaffoldLang \| undefined`, `explicitRuntime: ScaffoldRuntime \| undefined`, `explicitMode: ProjectMode \| undefined`, `withModules: ScaffoldModule[]`, `withoutModules: ScaffoldModule[]`, `allowExternal: boolean`, `install: boolean`, `dev: DevStart`, `explicitVibestackVersion: string \| undefined`, `vibestackVersion: string` | `plan.ts:L315-L329` |

## Behaviors

### `EXAMPLES` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["order", "dashboard", "fullstack", "assistant", "everything-dev", "python-llm", "rust-game"]`

**Execution sequence:**
1. Sets `EXAMPLES` to `["order", "dashboard", "fullstack", "assistant", "everything-dev", "python-llm", "r…`.

<details>
<summary>Details & Provenance (`plan.ts:L6`, status: explained)</summary>

- Raw return type: `readonly ["order", "dashboard", "fullstack", "assistant", "everything-dev", "python-llm", "rust-game"]`
- Source span: `packages/create-vibestack/src/plan.ts:6-6` (offsets `140..267`, hash `5e31e4fe2ac5`)

</details>

### `MODES` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["vibelang", "typescript", "specs-only"]`

**Execution sequence:**
1. Sets `MODES` to `["vibelang", "typescript", "specs-only"]`.

<details>
<summary>Details & Provenance (`plan.ts:L7`, status: explained)</summary>

- Raw return type: `readonly ["vibelang", "typescript", "specs-only"]`
- Source span: `packages/create-vibestack/src/plan.ts:7-7` (offsets `268..339`, hash `b16620147bb6`)

</details>

### `BUILTIN_TARGETS` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["standard", "everything-dev", "ts-web", "ts-api", "rust", "python", "hybrid-rust-ts", "hybrid-python-ts", "evm", "solana", "tauri", "native-uniffi", "specs-only"]`

**Execution sequence:**
1. Sets `BUILTIN_TARGETS` to `[ "standard", "everything-dev", "ts-web", "ts-api", "rust", "python", "hybrid-rust-…`.

<details>
<summary>Details & Provenance (`plan.ts:L8-L22`, status: explained)</summary>

- Raw return type: `readonly ["standard", "everything-dev", "ts-web", "ts-api", "rust", "python", "hybrid-rust-ts", "hybrid-python-ts", "evm", "solana", "tauri", "native-uniffi", "specs-only"]`
- Source span: `packages/create-vibestack/src/plan.ts:8-22` (offsets `340..573`, hash `b7f49f2852eb`)

</details>

### `LANGS` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["vibelang", "ts", "rust", "python", "solidity", "solana", "specs-only"]`

**Execution sequence:**
1. Sets `LANGS` to `["vibelang", "ts", "rust", "python", "solidity", "solana", "specs-only"]`.

<details>
<summary>Details & Provenance (`plan.ts:L23`, status: explained)</summary>

- Raw return type: `readonly ["vibelang", "ts", "rust", "python", "solidity", "solana", "specs-only"]`
- Source span: `packages/create-vibestack/src/plan.ts:23-23` (offsets `574..677`, hash `13e2bd6ad0d9`)

</details>

### `RUNTIMES` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["effect", "plain"]`

**Execution sequence:**
1. Sets `RUNTIMES` to `["effect", "plain"]`.

<details>
<summary>Details & Provenance (`plan.ts:L24`, status: explained)</summary>

- Raw return type: `readonly ["effect", "plain"]`
- Source span: `packages/create-vibestack/src/plan.ts:24-24` (offsets `678..731`, hash `e9a764c189d5`)

</details>

### `MODULES` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["capacitor", "alchemy", "design-system", "halmos", "revm", "trident"]`

**Execution sequence:**
1. Sets `MODULES` to `["capacitor", "alchemy", "design-system", "halmos", "revm", "trident"]`.

<details>
<summary>Details & Provenance (`plan.ts:L25`, status: explained)</summary>

- Raw return type: `readonly ["capacitor", "alchemy", "design-system", "halmos", "revm", "trident"]`
- Source span: `packages/create-vibestack/src/plan.ts:25-25` (offsets `732..835`, hash `e777895eecd1`)

</details>

### `GITHUB_RELEASES_BASE` (exported value)

- **Contract (declared/inferred):** Returns `"https://github.com/lalalune/vibestack/releases"`

**Execution sequence:**
1. Sets `GITHUB_RELEASES_BASE` to `"https://github.com/lalalune/vibestack/releases"`.

<details>
<summary>Details & Provenance (`plan.ts:L27`, status: explained)</summary>

- Raw return type: `"https://github.com/lalalune/vibestack/releases"`
- Source span: `packages/create-vibestack/src/plan.ts:27-27` (offsets `837..922`, hash `48b7991b44a3`)

</details>

### `VIBESTACK_LATEST_URL` (exported value)

- **Contract (declared/inferred):** Returns `"https://github.com/lalalune/vibestack/releases/latest/download/vibestack.tgz"`

**Execution sequence:**
1. Sets `VIBESTACK_LATEST_URL` to ``${GITHUB_RELEASES_BASE}/latest/download/vibestack.tgz``.

<details>
<summary>Details & Provenance (`plan.ts:L28`, status: explained)</summary>

- Raw return type: `"https://github.com/lalalune/vibestack/releases/latest/download/vibestack.tgz"`
- Source span: `packages/create-vibestack/src/plan.ts:28-28` (offsets `923..1015`, hash `edb159163d05`)

</details>

### `NPM_SPECIFIER_RE` (exported value)

- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Sets `NPM_SPECIFIER_RE` to `/^(?:@[a-z0-9~][a-z0-9-._~]*\/)?[a-z0-9~][a-z0-9-._~]*(?:@[0-9A-Za-z._+-]+)?$/`.

<details>
<summary>Details & Provenance (`plan.ts:L29`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `packages/create-vibestack/src/plan.ts:29-29` (offsets `1016..1127`, hash `7a00f964c3c0`)

</details>

### `TARGET_NAME_RE` (exported value)

- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Sets `TARGET_NAME_RE` to `/^[a-z0-9][a-z0-9-]*$/`.

<details>
<summary>Details & Provenance (`plan.ts:L30`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `packages/create-vibestack/src/plan.ts:30-30` (offsets `1128..1181`, hash `75dea8f80e12`)

</details>

### `TARGET_MANIFEST_FILES` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["package.json", "Cargo.toml", "pyproject.toml", "vibestack.json"]`

**Execution sequence:**
1. Sets `TARGET_MANIFEST_FILES` to `["package.json", "Cargo.toml", "pyproject.toml", "vibestack.json"]`.

<details>
<summary>Details & Provenance (`plan.ts:L31`, status: explained)</summary>

- Raw return type: `readonly ["package.json", "Cargo.toml", "pyproject.toml", "vibestack.json"]`
- Source span: `packages/create-vibestack/src/plan.ts:31-31` (offsets `1182..1295`, hash `c4503529b5c5`)

</details>

### `TARGETS_DIR_ENV` (exported value)

- **Contract (declared/inferred):** Returns `"CREATE_VIBESTACK_TARGETS_DIR"`

**Execution sequence:**
1. Sets `TARGETS_DIR_ENV` to `"CREATE_VIBESTACK_TARGETS_DIR"`.

<details>
<summary>Details & Provenance (`plan.ts:L32`, status: explained)</summary>

- Raw return type: `"CREATE_VIBESTACK_TARGETS_DIR"`
- Source span: `packages/create-vibestack/src/plan.ts:32-32` (offsets `1296..1358`, hash `612ab54317fe`)

</details>

### `DEFAULT_PACKAGE_ROOT` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `DEFAULT_PACKAGE_ROOT`: Calls `path.dirname(path.dirname(fileURLToPath(import.meta.url)))`.

<details>
<summary>Details & Provenance (`plan.ts:L34`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/create-vibestack/src/plan.ts:34-34` (offsets `1360..1448`, hash `eb65f5a343b7`)

</details>

### `TEMPLATE_PACKAGE_PREFIX` (exported value)

- **Contract (declared/inferred):** Returns `"@repo/"`

**Execution sequence:**
1. Sets `TEMPLATE_PACKAGE_PREFIX` to `"@repo/"`.

<details>
<summary>Details & Provenance (`plan.ts:L36`, status: explained)</summary>

- Raw return type: `"@repo/"`
- Source span: `packages/create-vibestack/src/plan.ts:36-36` (offsets `1513..1561`, hash `cd7c2eeeb2e6`)

</details>

### `workspacePackagePrefix` (exported function)

- **Inputs:** `plan: ScaffoldPlan`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `plan.source.kind === "template" && plan.target.kind === "builtin" ? `@${plan.projectName}…`.

<details>
<summary>Details & Provenance (`plan.ts:L87-L91`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/plan.ts:87-91` (offsets `3304..3510`, hash `98d39e159778`)

</details>

### `hasTargetManifest` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `TARGET_MANIFEST_FILES.some((file) => { const stat = fs.statSync(path.join(dir, file), {…`.

<details>
<summary>Details & Provenance (`plan.ts:L93-L98`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/plan.ts:93-98` (offsets `3512..3733`, hash `75a7979fbb54`)

</details>

### `discoverDirectoryTargets` (exported function)

- **Inputs:** `options?: ParseArgsOptions`
- **Contract (declared/inferred):** Returns `ReadonlyMap<string, string>`

**Execution sequence:**
1. Sets `roots` to `options?.targetsRoot !== undefined ? [options.targetsRoot] : [ path.join(options?.p…`.
2. Sets `discovered` to `new Map<string, string>()`.
3. **Loops (for-of)** over `const root of roots`:
   1. Stores as `stat`: Calls `fs.statSync(root, { throwIfNoEntry: false })`.
   2. **If** `!stat?.isDirectory()`:
      1. **[Opaque expression]** `continue;` (`plan.ts:L111`).
   3. Stores as `entries`: Calls `fs.readdirSync(root, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.nam…`.
   4. **Loops (for-of)** over `const entry of entries`:
      1. **If** `!entry.isDirectory() || !TARGET_NAME_RE.test(entry.name) || discovered.has(entr…`:
         1. **[Opaque expression]** `continue;` (`plan.ts:L115`).
      2. Stores as `candidateDir`: Calls `path.join(root, entry.name)`.
      3. **If** `hasTargetManifest(candidateDir)`:
         1. Mutates state: Stores `entry.name` → `candidateDir` in `discovered`.
4. Returns `discovered`.

<details>
<summary>Details & Provenance (`plan.ts:L100-L124`, status: explained)</summary>

- Raw return type: `ReadonlyMap<string, string>`
- Source span: `packages/create-vibestack/src/plan.ts:100-124` (offsets `3735..4744`, hash `b85b38e76351`)

</details>

### `availableTargetNames` (exported function)

- **Inputs:** `discovered: ReadonlyMap<string, string>`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Sets `names` to `new Set<string>(BUILTIN_TARGETS)`.
2. **Loops (for-of)** over `const name of [...discovered.keys()].sort()`:
   1. Calls `names.add(name)`.
3. Returns `[...names]`.

<details>
<summary>Details & Provenance (`plan.ts:L126-L132`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `packages/create-vibestack/src/plan.ts:126-132` (offsets `4746..4996`, hash `c8c00b3d9062`)

</details>

### `formatUsage` (exported function)

- **Inputs:** `discovered: ReadonlyMap<string, string>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `targetNames`: Calls `availableTargetNames(discovered)`.
2. Returns result of: Calls `[ "Usage: create-vibestack <project-directory> [options]", "Built-in workspaces take th…`.

<details>
<summary>Details & Provenance (`plan.ts:L134-L162`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/plan.ts:134-162` (offsets `4998..6985`, hash `b3019a679bed`)

</details>

### `releaseTarball` (exported function)

- **Inputs:** `pkg: "vibestack" | "vibestack-studio"`, `version: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${GITHUB_RELEASES_BASE}/download/v${version}/${pkg}-${version}.tgz``.

<details>
<summary>Details & Provenance (`plan.ts:L164-L166`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/plan.ts:164-166` (offsets `6987..7164`, hash `3495ae41cb08`)

</details>

### `vibestackPackageSpec` (exported function)

- **Inputs:** `version: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `/^(?:vibestack@|[a-z][\w+.-]*:)/i.test(version) ? version : `vibestack@${version}``.

<details>
<summary>Details & Provenance (`plan.ts:L168-L170`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/plan.ts:168-170` (offsets `7166..7324`, hash `0a6789fcb705`)

</details>

### `isValidNpmSpecifier` (exported function)

- **Inputs:** `specifier: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `NPM_SPECIFIER_RE.test(specifier)`.

<details>
<summary>Details & Provenance (`plan.ts:L172-L174`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/plan.ts:172-174` (offsets `7326..7436`, hash `0fe6971f9bb5`)

</details>

### `sanitizeProjectName` (exported function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `cleaned`: Calls `raw .trim() .toLowerCase() .replace(/[^a-z0-9._-]+/g, "-") .replace(/-+/g, "-") .replac…`.
2. **If** `!cleaned`:
   1. Returns `"my-vibestack-app"`.
3. **If** `cleaned === "node_modules" || cleaned === "favicon.ico" || isBuiltin(cleaned)`:
   1. Returns ``${cleaned}-app``.
4. Returns `cleaned`.

<details>
<summary>Details & Provenance (`plan.ts:L176-L188`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/plan.ts:176-188` (offsets `7438..7878`, hash `393c587115d5`)

</details>

### `normalizeVersionSpec` (exported function)

- **Inputs:** `raw: string`, `cwd: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `raw === "latest"`:
   1. Returns `VIBESTACK_LATEST_URL`.
2. **If** `raw.startsWith("file:")`:
   1. Stores as `rest`: Calls `raw.slice("file:".length)`.
   2. Returns `path.isAbsolute(rest) ? raw : `file:${path.resolve(cwd, rest)}``.
3. Sets `looksLocal` to `raw.startsWith(".") || raw.startsWith("/") || path.isAbsolute(raw)`.
4. Stores as `resolved`: Calls `path.resolve(cwd, raw)`.
5. **If** `looksLocal || fs.existsSync(resolved)`:
   1. Returns ``file:${resolved}``.
6. Sets `version` to `/^v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?)$/.exec(raw)?.[1]`.
7. Returns `version ? releaseTarball("vibestack", version) : raw`.

<details>
<summary>Details & Provenance (`plan.ts:L190-L205`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/plan.ts:190-205` (offsets `7880..8546`, hash `984891725b55`)

</details>

### `isOneOf` (function)

- **Inputs:** `list: T`, `value: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `list.some((item) => item === value)`.

<details>
<summary>Details & Provenance (`plan.ts:L280-L282`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/plan.ts:280-282` (offsets `10046..10191`, hash `d14d8a6b2818`)

</details>

### `takeFlagValue` (function)

- **Inputs:** `argv: readonly string[]`, `index: number`, `flag: string`
- **Contract (declared/inferred):** Returns `{ value: string; nextIndex: number; } | undefined`

**Execution sequence:**
1. Sets `token` to `argv[index]`.
2. **If** `token === undefined`:
   1. Returns `undefined`.
3. Stores as `eq`: Calls `token.indexOf("=")`.
4. **If** `eq >= 0`:
   1. Stores as `value`: Calls `token.slice(eq + 1)`.
   2. Returns `value.length > 0 ? { value, nextIndex: index } : undefined`.
5. Sets `next` to `argv[index + 1]`.
6. **If** `next === undefined || next.startsWith("-")`:
   1. Returns `undefined`.
7. **If** `token !== flag`:
   1. Returns `undefined`.
8. Returns `{ value: next, nextIndex: index + 1 }`.

<details>
<summary>Details & Provenance (`plan.ts:L284-L298`, status: explained)</summary>

- Raw return type: `{ value: string; nextIndex: number; } | undefined`
- Source span: `packages/create-vibestack/src/plan.ts:284-298` (offsets `10193..10759`, hash `77295d478415`)

</details>

### `parseModuleList` (function)

- **Inputs:** `raw: string`, `flag: string`
- **Contract (declared/inferred):** Returns `{ ok: true; values: ScaffoldModule[]; } | { ok: false; message: string; }`

**Execution sequence:**
1. Stores as `parts`: Calls `raw.split(",").map((part) => part.trim()).filter((part) => part.length > 0)`.
2. **If** `parts.length === 0`:
   1. Returns `{ ok: false, message: `Missing value for ${flag}. Choose from: ${MODULES.join(", ")}.` }`.
3. Sets `values` to `[]`.
4. **Loops (for-of)** over `const part of parts`:
   1. **If** `!isOneOf(MODULES, part)`:
      1. Returns `{ ok: false, message: `Unknown module "${part}" for ${flag}. Choose from: ${MODULES.join(…`.
   2. Calls `values.push(part)`.
5. Returns `{ ok: true, values }`.

<details>
<summary>Details & Provenance (`plan.ts:L300-L313`, status: explained)</summary>

- Raw return type: `{ ok: true; values: ScaffoldModule[]; } | { ok: false; message: string; }`
- Source span: `packages/create-vibestack/src/plan.ts:300-313` (offsets `10761..11397`, hash `4b39b1728f04`)

</details>

### `resolveModules` (function)

- **Inputs:** `target: ScaffoldTarget`, `usesDefaultOmakase: boolean`, `withModules: readonly ScaffoldModule[]`, `withoutModules: readonly ScaffoldModule[]`
- **Contract (declared/inferred):** Returns `{ ok: true; modules: readonly ScaffoldModule[]; without: readonly ScaffoldModule[]; } | { ok: false; message: string; }`

**Execution sequence:**
1. Sets `withSet` to `new Set(withModules)`.
2. Sets `withoutSet` to `new Set(withoutModules)`.
3. **Loops (for-of)** over `const mod of withSet`:
   1. **If** `withoutSet.has(mod)`:
      1. Returns `{ ok: false, message: `Module "${mod}" cannot be passed to both --with and --without.` }`.
4. **If** `target.kind === "builtin" && target.name === "everything-dev"`:
   1. Stores as `framework`: Calls `[...withSet, ...withoutSet].find((mod) => mod === "alchemy" || mod === "design-system")`.
   2. **If** `framework !== undefined`:
      1. Returns `{ ok: false, message: `--${withSet.has(framework) ? "with" : "without"} ${framework} does…`.
5. **If** `target.kind === "builtin"`:
   1. **Loops (for-of)** over `const mod of withSet`:
      1. **If** `(mod === "halmos" || mod === "revm") && target.name !== "evm"`:
         1. Returns `{ ok: false, message: `--with ${mod} is only valid with --target evm.` }`.
      2. **If** `mod === "trident" && target.name !== "solana"`:
         1. Returns `{ ok: false, message: `--with trident is only valid with --target solana.` }`.
      3. **If** `mod === "capacitor" && !CAPACITOR_TARGETS.has(target.name)`:
         1. Returns `{ ok: false, message: `--with capacitor requires a web UI target; incompatible with --tar…`.
      4. **If** `(mod === "alchemy" || mod === "design-system") && !NODE_OVERLAY_TARGETS.has(tar…`:
         1. Returns `{ ok: false, message: `--with ${mod} is incompatible with --target ${target.name}.` }`.
6. Sets `baseModules` to `usesDefaultOmakase ? ["alchemy", "design-system"] : []`.
7. Sets `resolved` to `new Set<ScaffoldModule>(baseModules)`.
8. **Loops (for-of)** over `const mod of withoutSet`:
   1. Mutates state: Removes `mod` from `resolved`.
9. **Loops (for-of)** over `const mod of withSet`:
   1. Calls `resolved.add(mod)`.
10. Returns `{ ok: true, modules: [...resolved], without: [...withoutSet] }`.

<details>
<summary>Details & Provenance (`plan.ts:L331-L374`, status: explained)</summary>

- Raw return type: `{ ok: true; modules: readonly ScaffoldModule[]; without: readonly ScaffoldModule[]; } | { ok: false; message: string; }`
- Source span: `packages/create-vibestack/src/plan.ts:331-374` (offsets `11866..14249`, hash `93f854cfe0dd`)

</details>

### `resolvePlan` (function)

- **Inputs:** `raw: RawFlags`, `cwd: string`
- **Contract (declared/inferred):** Returns `CliCommand`

**Execution sequence:**
1. **If** `raw.targetArg === undefined`:
   1. Returns `{ kind: "error", message: "Missing project name." }`.
2. **If** `raw.dev === "start" && !raw.install`:
   1. Returns `{ kind: "error", message: "--dev starts the project, which needs its install: drop --no-i…`.
3. **If** `raw.source.kind === "example" && (raw.explicitTarget !== undefined || raw.expli…`:
   1. Returns `{ kind: "error", message: "--example cannot be combined with --target, --lang, --runtime,…`.
4. Sets `modeLang` to `raw.explicitMode === "typescript" ? "ts" : raw.explicitMode === "vibelang" ? "vibel…`.
5. **If** `modeLang !== undefined && raw.explicitLang !== undefined && modeLang !== raw.ex…`:
   1. Returns `{ kind: "error", message: `--mode ${raw.explicitMode} conflicts with --lang ${raw.explici…`.
6. Sets `requestedLang` to `raw.explicitLang ?? modeLang`.
7. Sets `target` to `undefined`.
8. **If** `raw.explicitTarget !== undefined`:
   1. Mutates state: target = raw.explicitTarget.
   **Otherwise:**
      1. **If** `requestedLang !== undefined`:
         1. Mutates state: target = { kind: "builtin", name: LANG_DEFAULT_TARGET[requestedLang]….
         **Otherwise:**
            1. Mutates state: target = { kind: "builtin", name: "standard" }.
9. **If** `target.kind === "builtin" && requestedLang !== undefined`:
   1. Sets `allowed` to `TARGET_ALLOWED_LANGS[target.name]`.
   2. **If** `!allowed.includes(requestedLang)`:
      1. Returns `{ kind: "error", message: `--lang ${requestedLang} is incompatible with --target ${target…`.
   3. **If** `target.name === "standard" && requestedLang === "ts"`:
      1. Mutates state: target = { kind: "builtin", name: "ts-web" }.
10. Sets `lang` to `target.kind === "builtin" ? (requestedLang ?? TARGET_DEFAULT_LANG[target.name]) : (…`.
11. **If** `raw.explicitRuntime === "plain"`:
   1. **If** `lang === "vibelang" || raw.explicitMode === "vibelang"`:
      1. Returns `{ kind: "error", message: "--runtime plain is only valid for TypeScript targets, not vibe…`.
   2. **If** `target.kind === "builtin" && !PLAIN_RUNTIME_TARGETS.has(target.name)`:
      1. Returns `{ kind: "error", message: `--runtime plain is not supported for --target ${target.name}.`…`.
12. Sets `runtime` to `raw.explicitRuntime ?? "effect"`.
13. Sets `usesDefaultOmakase` to `raw.source.kind === "template" && target.kind === "builtin" && target.name === "sta…`.
14. Stores as `resolvedModules`: Calls `resolveModules(target, usesDefaultOmakase, raw.withModules, raw.withoutModules)`.
15. **If** `!resolvedModules.ok`:
   1. Returns `{ kind: "error", message: resolvedModules.message }`.
16. Stores as `targetDir`: Calls `path.resolve(cwd, raw.targetArg)`.
17. Stores as `projectName`: Calls `sanitizeProjectName(path.basename(targetDir))`.
18. Returns `{ kind: "create", targetArg: raw.targetArg, targetDir, projectName, source: raw.source, t…`.

<details>
<summary>Details & Provenance (`plan.ts:L376-L473`, status: explained)</summary>

- Raw return type: `CliCommand`
- Source span: `packages/create-vibestack/src/plan.ts:376-473` (offsets `14251..17869`, hash `a3726cb06648`)

</details>

### `parseArgs` (exported function)

- **Inputs:** `argv: readonly string[]`, `cwd: string`, `defaultVersion: string`, `options?: ParseArgsOptions`
- **Contract (declared/inferred):** Returns `CliCommand`

**Execution sequence:**
1. Stores as `discoveredTargets`: Calls `discoverDirectoryTargets(options)`.
2. Stores as `availableTargets`: Calls `availableTargetNames(discoveredTargets)`.
3. Sets `raw` to `{ targetArg: undefined, source: { kind: "template" }, explicitTarget: undefined, ex…`.
4. **Loops (for)** over `let i = 0; i < argv.length; i += 1`:
   1. Sets `arg` to `argv[i]`.
   2. **If** `arg === undefined`:
      1. **[Opaque expression]** `continue;` (`plan.ts:L501`).
   3. **If** `arg === "-h" || arg === "--help"`:
      1. Returns `{ kind: "help" }`.
   4. **If** `arg === "-v" || arg === "--version"`:
      1. Returns `{ kind: "version" }`.
   5. **If** `arg === "--no-install"`:
      1. Mutates state: raw.install = false.
      2. **[Opaque expression]** `continue;` (`plan.ts:L506`).
   6. **If** `arg === "--allow-external"`:
      1. Mutates state: raw.allowExternal = true.
      2. **[Opaque expression]** `continue;` (`plan.ts:L510`).
   7. **If** `arg === "--dev" || arg === "--no-dev"`:
      1. Mutates state: raw.dev = arg === "--dev" ? "start" : "skip".
      2. **[Opaque expression]** `continue;` (`plan.ts:L514`).
   8. **If** `arg === "--target" || arg.startsWith("--target=")`:
      1. Stores as `taken`: Calls `takeFlagValue(argv, i, "--target")`.
      2. **If** `!taken`:
         1. Returns `{ kind: "error", message: `Missing value for --target. Choose one of: ${availableTargets.…`.
      3. **If** `taken.value.startsWith("npm:")`:
         1. Stores as `specifier`: Calls `taken.value.slice("npm:".length)`.
         2. **If** `!isValidNpmSpecifier(specifier)`:
            1. Returns `{ kind: "error", message: `Invalid external npm package specifier "${specifier}".` }`.
         3. Mutates state: raw.explicitTarget = { kind: "external", specifier }.
         **Otherwise:**
            1. Stores as `discoveredDir`: Calls `discoveredTargets.get(taken.value)`.
            2. **If** `discoveredDir !== undefined`:
               1. Mutates state: raw.explicitTarget = { kind: "directory", name: taken.value, dir: discoveredDir }.
               **Otherwise:**
                  1. **If** `isOneOf(BUILTIN_TARGETS, taken.value)`:
                     1. Mutates state: raw.explicitTarget = { kind: "builtin", name: taken.value }.
                     **Otherwise:**
                        1. Returns `{ kind: "error", message: `Unknown target "${taken.value}". Choose one of: ${availableTar…`.
      4. Mutates state: i = taken.nextIndex.
      5. **[Opaque expression]** `continue;` (`plan.ts:L536`).
   9. **If** `arg === "--lang" || arg.startsWith("--lang=")`:
      1. Stores as `taken`: Calls `takeFlagValue(argv, i, "--lang")`.
      2. **If** `!taken`:
         1. Returns `{ kind: "error", message: `Missing value for --lang. Choose one of: ${LANGS.join(", ")}.`…`.
      3. **If** `!isOneOf(LANGS, taken.value)`:
         1. Returns `{ kind: "error", message: `Unknown lang "${taken.value}". Choose one of: ${LANGS.join(", …`.
      4. Mutates state: raw.explicitLang = taken.value.
      5. Mutates state: i = taken.nextIndex.
      6. **[Opaque expression]** `continue;` (`plan.ts:L546`).
   10. **If** `arg === "--runtime" || arg.startsWith("--runtime=")`:
      1. Stores as `taken`: Calls `takeFlagValue(argv, i, "--runtime")`.
      2. **If** `!taken`:
         1. Returns `{ kind: "error", message: `Missing value for --runtime. Choose one of: ${RUNTIMES.join(",…`.
      3. **If** `!isOneOf(RUNTIMES, taken.value)`:
         1. Returns `{ kind: "error", message: `Unknown runtime "${taken.value}". Choose one of: ${RUNTIMES.jo…`.
      4. Mutates state: raw.explicitRuntime = taken.value.
      5. Mutates state: i = taken.nextIndex.
      6. **[Opaque expression]** `continue;` (`plan.ts:L556`).
   11. **If** `arg === "--with" || arg.startsWith("--with=")`:
      1. Stores as `taken`: Calls `takeFlagValue(argv, i, "--with")`.
      2. **If** `!taken`:
         1. Returns `{ kind: "error", message: `Missing value for --with. Choose from: ${MODULES.join(", ")}.`…`.
      3. Stores as `parsed`: Calls `parseModuleList(taken.value, "--with")`.
      4. **If** `!parsed.ok`:
         1. Returns `{ kind: "error", message: parsed.message }`.
      5. Calls `raw.withModules.push(...parsed.values)`.
      6. Mutates state: i = taken.nextIndex.
      7. **[Opaque expression]** `continue;` (`plan.ts:L565`).
   12. **If** `arg === "--without" || arg.startsWith("--without=")`:
      1. Stores as `taken`: Calls `takeFlagValue(argv, i, "--without")`.
      2. **If** `!taken`:
         1. Returns `{ kind: "error", message: `Missing value for --without. Choose from: ${MODULES.join(", ")…`.
      3. Stores as `parsed`: Calls `parseModuleList(taken.value, "--without")`.
      4. **If** `!parsed.ok`:
         1. Returns `{ kind: "error", message: parsed.message }`.
      5. Calls `raw.withoutModules.push(...parsed.values)`.
      6. Mutates state: i = taken.nextIndex.
      7. **[Opaque expression]** `continue;` (`plan.ts:L574`).
   13. **If** `arg === "--example" || arg.startsWith("--example=")`:
      1. Stores as `taken`: Calls `takeFlagValue(argv, i, "--example")`.
      2. **If** `!taken`:
         1. Returns `{ kind: "error", message: `Missing value for --example. Choose one of: ${EXAMPLES.join(",…`.
      3. **If** `!isOneOf(EXAMPLES, taken.value)`:
         1. Returns `{ kind: "error", message: `Unknown example "${taken.value}". Choose one of: ${EXAMPLES.jo…`.
      4. Mutates state: raw.source = { kind: "example", name: taken.value }.
      5. Mutates state: i = taken.nextIndex.
      6. **[Opaque expression]** `continue;` (`plan.ts:L584`).
   14. **If** `arg === "--mode" || arg.startsWith("--mode=")`:
      1. Stores as `taken`: Calls `takeFlagValue(argv, i, "--mode")`.
      2. **If** `!taken`:
         1. Returns `{ kind: "error", message: `Missing value for --mode. Choose one of: ${MODES.join(", ")}.`…`.
      3. **If** `!isOneOf(MODES, taken.value)`:
         1. Returns `{ kind: "error", message: `Unknown mode "${taken.value}". Choose one of: ${MODES.join(", …`.
      4. Mutates state: raw.explicitMode = taken.value.
      5. Mutates state: i = taken.nextIndex.
      6. **[Opaque expression]** `continue;` (`plan.ts:L594`).
   15. **If** `arg === "--vibestack-version" || arg.startsWith("--vibestack-version=")`:
      1. Stores as `taken`: Calls `takeFlagValue(argv, i, "--vibestack-version")`.
      2. **If** `!taken`:
         1. Returns `{ kind: "error", message: "Missing value for --vibestack-version." }`.
      3. Stores as `normalized`: Calls `normalizeVersionSpec(taken.value, cwd)`.
      4. Mutates state: raw.explicitVibestackVersion = normalized.
      5. Mutates state: raw.vibestackVersion = normalized.
      6. Mutates state: i = taken.nextIndex.
      7. **[Opaque expression]** `continue;` (`plan.ts:L603`).
   16. **If** `arg.startsWith("-")`:
      1. Returns `{ kind: "error", message: `Unknown option "${arg}".` }`.
   17. **If** `raw.targetArg !== undefined`:
      1. Returns `{ kind: "error", message: `Unexpected extra argument "${arg}".` }`.
   18. Mutates state: raw.targetArg = arg.
5. Returns result of: Calls `resolvePlan(raw, cwd)`.

<details>
<summary>Details & Provenance (`plan.ts:L475-L615`, status: explained)</summary>

- Raw return type: `CliCommand`
- Source span: `packages/create-vibestack/src/plan.ts:475-615` (offsets `17871..23942`, hash `209ed1f69a43`)

</details>
