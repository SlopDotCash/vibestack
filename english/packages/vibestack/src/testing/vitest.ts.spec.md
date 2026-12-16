# vitest.ts

*Source: [packages/vibestack/src/testing/vitest.ts](../../../../../packages/vibestack/src/testing/vitest.ts) · TypeScript · rev `5ef66b6a5de9`*

## Types & Contracts

- **`Project`** *(interface)* — `root: string`, `tests?: string[]`, `plugins?: PluginOption[]` · [vitest.ts:11–15](../../../../../packages/vibestack/src/testing/vitest.ts#L11-L15)

## Behavior

### `wantsBrowserProject(argv)`

*Takes `argv` (`readonly string[]`); returns `boolean`.*

- Returns `true` if `!argv.some((arg) => /vitest/i.test(arg))`.
- **For let i = 0; i < argv.length; i++:**
  - Sets `arg` to `argv[i]`.
  - Returns `true` if `arg` is "--browser" or `arg` starts with `"--browser="` or `arg` starts with `"--browser."`.
  - **If** `arg` is "--project" or `arg` is "-p":
    - Sets `value` to `argv[++i]`.
    - Returns `true` if `value` and `value` is not "node" and `value !== "!browser"`.
  - **Otherwise:**
    - **If** `arg` starts with `"--project="` or `arg` starts with `"-p="`:
      - Calls `arg.slice(arg.indexOf("=") + 1)` (as `value`).
      - Returns `true` if `value` and `value` is not "node" and `value !== "!browser"`.
- Returns `false`.

*Source: [vitest.ts:22–36](../../../../../packages/vibestack/src/testing/vitest.ts#L22-L36)*

### `entries(route)`

The files a package's `exports`, or its `main` and `module`, name under the conditions Node and Vite resolve a test's imports by.

*Takes `route`; returns `string[]`.*

Returns `typeof route === "string" ? [route] : Object.entries(route ?? {}).flatMap(([key, target])…`.

*Source: [vitest.ts:40–41](../../../../../packages/vibestack/src/testing/vitest.ts#L40-L41)*

### `built(directory)`

Whether every entry of a workspace package, but its static assets, is JavaScript built into its `dist/`.

*Takes `directory` (`string`); returns `boolean`.*

Calls `manifest(directory)` (as `pkg`), calls `entries(pkg.exports ?? [pkg.main ?? "index.js", pkg.module])` — The files a package's `exports`, or its `main` and `module`, name under the conditions Node and Vite resolve a test's imports by. (as `files`), and returns `files.length > 0 && files.every((file) => /^(?:\.\/)?dist\/.*\.[cm]?js$|\.(?!(?:[cm]?[jt]…`.

*Source: [vitest.ts:43–47](../../../../../packages/vibestack/src/testing/vitest.ts#L43-L47)*

### `builtDependencies(root)`

The built JavaScript of each workspace package `root` depends on, for Node to load as it does an installed package's. None of a package that reaches, by the dependencies its built code may import, a workspace package not `built`: Node would load that one's source beside the copy Vite loads for the tests.

*Takes `root` (`string`); returns `RegExp[]`.*

Returns the result of `workspacePackages(root).slice(1) .filter(({ directory }) => workspacePackages(directory…`.

*Source: [vitest.ts:54–56](../../../../../packages/vibestack/src/testing/vitest.ts#L54-L56)*

### `usesVibe(root)`

*Takes `root` (`string`); returns `boolean`.*

- Sets `isVibe` to `(file: string) => /\.vibex?$/.test(file)`.
- **For each `{ directory }` in `workspacePackages(root)`:**
  - Returns `true` if `packageFiles(directory, isVibe).length` exceeds `0`.
  - Calls `path.join(directory, "gen")` (as `genDir`).
  - Returns `true` if `fs.existsSync(genDir)` and `fs.readdirSync(genDir).some(isVibe)`.
- Returns `false`.

*Source: [vitest.ts:58–66](../../../../../packages/vibestack/src/testing/vitest.ts#L58-L66)*

### `project(root, tests?, plugins?)`

*Accepts props `root`, optional `tests`, and optional `plugins`.*

Returns the result of `defineConfig(async ({ mode }) => { const browser = wantsBrowserProject(process.argv) &&…`.

*Source: [vitest.ts:68–179](../../../../../packages/vibestack/src/testing/vitest.ts#L68-L179)*
