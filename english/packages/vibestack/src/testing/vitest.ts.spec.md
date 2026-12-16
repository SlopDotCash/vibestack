# Module Specification: `vitest.ts`

- **Source:** `packages/vibestack/src/testing/vitest.ts` (TypeScript, rev `5ef66b6a5de9`)
- **Coverage:** 12 explained · 0 partial · 0 opaque (12 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Project` | `root: string`, `tests?: string[]`, `plugins?: PluginOption[]` | `vitest.ts:L11-L15` |

## Behaviors

### `wantsBrowserProject` (function)

- **Inputs:** `argv: readonly string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!argv.some((arg) => /vitest/i.test(arg))`:
   1. Returns `true`.
2. **Loops (for)** over `let i = 0; i < argv.length; i++`:
   1. Sets `arg` to `argv[i]`.
   2. **If** `arg === "--browser" || arg.startsWith("--browser=") || arg.startsWith("--browse…`:
      1. Returns `true`.
   3. **If** `arg === "--project" || arg === "-p"`:
      1. Sets `value` to `argv[++i]`.
      2. **If** `value && value !== "node" && value !== "!browser"`:
         1. Returns `true`.
      **Otherwise:**
         1. **If** `arg.startsWith("--project=") || arg.startsWith("-p=")`:
            1. Stores as `value`: Calls `arg.slice(arg.indexOf("=") + 1)`.
            2. **If** `value && value !== "node" && value !== "!browser"`:
               1. Returns `true`.
3. Returns `false`.

<details>
<summary>Details & Provenance (`vitest.ts:L22-L36`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/testing/vitest.ts:22-36` (offsets `940..1617`, hash `997100d66ab7`)

</details>

### `entries` (function)

- **Author intent (jsdoc):** The files a package's `exports`, or its `main` and `module`, name under the conditions Node and Vite resolve a test's imports by.
- **Inputs:** `route: unknown`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `typeof route === "string" ? [route] : Object.entries(route ?? {}).flatMap(([key, target])…`.

<details>
<summary>Details & Provenance (`vitest.ts:L40-L41`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/testing/vitest.ts:40-41` (offsets `1866..2098`, hash `9312fba5e1f2`)

</details>

### `built` (function)

- **Author intent (jsdoc):** Whether every entry of a workspace package, but its static assets, is JavaScript built into its `dist/`.
- **Inputs:** `directory: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `pkg`: Calls `manifest(directory)`.
2. Stores as `files`: Calls `entries(pkg.exports ?? [pkg.main ?? "index.js", pkg.module])`. *(callee intent: The files a package's `exports`, or its `main` and `module`, name under the conditions Node and Vite resolve a test's imports by.)*
3. Returns `files.length > 0 && files.every((file) => /^(?:\.\/)?dist\/.*\.[cm]?js$|\.(?!(?:[cm]?[jt]…`.

<details>
<summary>Details & Provenance (`vitest.ts:L43-L47`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/testing/vitest.ts:43-47` (offsets `2211..2495`, hash `c22a74f3b8e9`)

</details>

### `builtDependencies` (function)

- **Author intent (jsdoc):** The built JavaScript of each workspace package `root` depends on, for Node to load as it does an installed package's. None of a package that reaches, by the dependencies its built code may import, a workspace package not `built`: Node would load that one's source beside the copy Vite loads for the tests.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `RegExp[]`

**Execution sequence:**
1. Returns result of: Calls `workspacePackages(root).slice(1) .filter(({ directory }) => workspacePackages(directory…`.

<details>
<summary>Details & Provenance (`vitest.ts:L54-L56`, status: explained)</summary>

- Raw return type: `RegExp[]`
- Source span: `packages/vibestack/src/testing/vitest.ts:54-56` (offsets `2820..3185`, hash `ba1fc867bbbf`)

</details>

### `usesVibe` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `isVibe` to `(file: string) => /\.vibex?$/.test(file)`.
2. **Loops (for-of)** over `const { directory } of workspacePackages(root)`:
   1. **If** `packageFiles(directory, isVibe).length > 0`:
      1. Returns `true`.
   2. Stores as `genDir`: Calls `path.join(directory, "gen")`.
   3. **If** `fs.existsSync(genDir) && fs.readdirSync(genDir).some(isVibe)`:
      1. Returns `true`.
3. Returns `false`.

<details>
<summary>Details & Provenance (`vitest.ts:L58-L66`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/testing/vitest.ts:58-66` (offsets `3187..3563`, hash `938c2465bb34`)

</details>

### `project` (exported function)

- **Inputs:** `{ root, tests = TESTS, plugins …: Project`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `defineConfig(async ({ mode }) => { const browser = wantsBrowserProject(process.argv) &&…`.

<details>
<summary>Details & Provenance (`vitest.ts:L68-L179`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/testing/vitest.ts:68-179` (offsets `3565..9829`, hash `1532418f1f6c`)

</details>
