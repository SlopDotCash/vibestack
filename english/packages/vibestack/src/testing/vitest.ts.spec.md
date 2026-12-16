# vitest.ts

*Source: [packages/vibestack/src/testing/vitest.ts](../../../../../packages/vibestack/src/testing/vitest.ts) · TypeScript · rev `5ef66b6a5de9`*

## Overview

```mermaid
flowchart LR
    built["built"]
    entries["entries"]
    builtDependencies["builtDependencies"]
    project["project"]
    wantsBrowserProject["wantsBrowserProject"]
    built --> entries
    builtDependencies --> built
    project --> wantsBrowserProject
```

## Data Shapes & Contracts

### `Project` *(Data Shape)* · [vitest.ts:11–15](../../../../../packages/vibestack/src/testing/vitest.ts#L11-L15)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | text | required |
| **tests** | list of text | optional |
| **plugins** | list of `PluginOption` | optional |

## Behavior

### `wantsBrowserProject(argv)`

*Takes `argv` (list of text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["wantsBrowserProject"])
    s2{"!argv.some((arg) = /vitest/i.test(arg))?"}
    s1 --> s2
    s3["Return true"]
    s2 -- "Yes" --> s3
    s4["For let i = 0; i argv.length; i++"]
    s2 --> s4
    s5(["Return false"])
    s4 --> s5
```

- Returns true if `!argv.some((arg) => /vitest/i.test(arg))`.
- For let i = 0; i < argv.length; i++:
  - Sets the argument to the entry for `i` in argv.
  - Returns true if the argument is "--browser" or the argument starts with "--browser=" or the argument starts with "--browser.".
  - When the argument is "--project" or the argument is "-p":
    - Sets the value to `argv[++i]`.
    - Returns true if the value exists and the value is not "node" and `value !== "!browser"`.
  - Otherwise:
    - When the argument starts with "--project=" or the argument starts with "-p=":
      - Calls `arg.slice(arg.indexOf("=") + 1)`.
      - Returns true if the value exists and the value is not "node" and `value !== "!browser"`.
- Returns false.

*Source: [vitest.ts:22–36](../../../../../packages/vibestack/src/testing/vitest.ts#L22-L36)*

### `entries(route)`

The files a package's `exports`, or its `main` and `module`, name under the conditions Node and Vite resolve a test's imports by.

*Takes `route`; returns list of text.*

Returns whether `typeof route` is `"string" ? [route] : Object.entries(route ?? {}).flatMap(([key, target])…`.

*Source: [vitest.ts:40–41](../../../../../packages/vibestack/src/testing/vitest.ts#L40-L41)*

### `built(directory)`

Whether every entry of a workspace package, but its static assets, is JavaScript built into its `dist/`.

*Takes `directory` (text); returns yes/no flag.*

Calls `manifest(directory)`, calls `entries(pkg.exports ?? [pkg.main ?? "index.js", pkg.module])` (The files a package's `exports`, or its `main` and `module`, name under the conditions Node and Vite resolve a test's imports by.), and returns `files.length > 0 && files.every((file) => /^(?:\.\/)?dist\/.*\.[cm]?js$|\.(?!(?:[cm]?[jt]…`.

*Source: [vitest.ts:43–47](../../../../../packages/vibestack/src/testing/vitest.ts#L43-L47)*

### `builtDependencies(root)`

The built JavaScript of each workspace package `root` depends on, for Node to load as it does an installed package's. None of a package that reaches, by the dependencies its built code may import, a workspace package not `built`: Node would load that one's source beside the copy Vite loads for the tests.

*Takes `root` (text); returns list of `RegExp`.*

Transforms each item of `workspacePackages(root).slice(1)
  .filter(({ directory }) => workspacePackages(directory, undefined, ["peerDependencies", "dependencies", "optionalDependencies"]).every((loaded) => built(loaded.directory)))`.

*Source: [vitest.ts:54–56](../../../../../packages/vibestack/src/testing/vitest.ts#L54-L56)*

### `usesVibe(root)`

*Takes `root` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["usesVibe"])
    s2["Set isVibe(file)"]
    s1 --> s2
    s3["For each { directory } in workspacePackages(r…"]
    s2 --> s3
    s4(["Return false"])
    s3 --> s4
```

- Helper **`isVibe(file)`** — Delegates to `/\.vibex?$/.test(file)`.
- Walks through each item in `workspacePackages(root)`:
  - Returns true if `packageFiles(directory, isVibe).length` exceeds 0.
  - Builds a temporary path alongside the destination.
  - Returns true if `fs.existsSync(genDir)` and `fs.readdirSync(genDir).some(isVibe)`.
- Returns false.

*Source: [vitest.ts:58–66](../../../../../packages/vibestack/src/testing/vitest.ts#L58-L66)*

### `project(root, tests?, plugins?)`

*Accepts props `root`, optional `tests`, and optional `plugins`.*

Delegates to `defineConfig(async ({ mode }) => { const browser = wantsBrowserProject(process.argv) &&…`.

*Source: [vitest.ts:68–179](../../../../../packages/vibestack/src/testing/vitest.ts#L68-L179)*
