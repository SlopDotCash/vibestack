# status.ts

*Source: [template/packages/cli/src/commands/status.ts](../../../../../../template/packages/cli/src/commands/status.ts) · TypeScript · rev `d43fa6e57dce`*

## Types & Contracts

- **`PackageSummary`** *(interface)* — readonly `name: string`, readonly `path: string`, readonly `scripts: readonly string[]`, readonly `hasGen: boolean` · [status.ts:6–11](../../../../../../template/packages/cli/src/commands/status.ts#L6-L11)
- **`WorkspaceStatus`** *(interface)* — readonly `project: string`, readonly `rootGen: boolean`, readonly `specs: readonly string[]`, readonly `packages: readonly PackageSummary[]` · [status.ts:13–18](../../../../../../template/packages/cli/src/commands/status.ts#L13-L18)

## Behavior

### `readScriptNames(manifest)`

*Takes `manifest` (`Record<string, unknown>`); returns `readonly string[]`.*

Sets `scripts` to `manifest.scripts`, returns `[]` if `scripts` is not an object or `scripts` is null or `Array.isArray(scripts)`, and returns the result of `Object.keys(scripts).sort()`.

*Source: [status.ts:20–24](../../../../../../template/packages/cli/src/commands/status.ts#L20-L24)*

### `listSpecs(rootDir)`

*Takes `rootDir` (`string`); returns `readonly string[]`.*

Calls `path.join(rootDir, "spec")` (as `specDir`), returns `[]` if `!fs.existsSync(specDir)`, and returns the result of `fs .globSync("**/*.md", { cwd: specDir }) .map((rel) => `spec/${rel.split(path.sep).joi…`.

*Source: [status.ts:26–33](../../../../../../template/packages/cli/src/commands/status.ts#L26-L33)*

### `readWorkspacePatterns(rootDir)`

*Takes `rootDir` (`string`); returns `readonly string[]`.*

- Calls `path.join(rootDir, "pnpm-workspace.yaml")` (as `workspaceFile`).
- Returns `["apps/*", "packages/*"]` if `!fs.existsSync(workspaceFile)`.
- Calls `fs.readFileSync(workspaceFile, "utf8")` (as `content`).
- Sets `patterns` to `[]`.
- Sets `inPackages` to `false`.
- **For each `rawLine` in `content.split(/\r?\n/)`:**
  - Calls `rawLine.replace(/#.*$/, "")` (as `stripped`).
  - **If** `inPackages` is missing or false:
    - If `/^packages\s*:\s*$/.test(stripped)`, updates `inPackages = true`.
    - Skips to the next iteration.
  - If `/^\S/.test(stripped)`, exits the loop.
  - Calls `/^\s*-\s+(.+?)\s*$/.exec(stripped)` (as `item`).
  - If `item` is missing or false, skips to the next iteration.
  - Calls `item[1].replace(/^["']|["']$/g, "")` (as `value`).
  - If `value` is non-empty, appends `value` to `patterns`.
- Returns `patterns.length > 0 ? patterns : ["apps/*", "packages/*"]`.

*Source: [status.ts:35–54](../../../../../../template/packages/cli/src/commands/status.ts#L35-L54)*

### `listWorkspacePackages(rootDir)`

*Takes `rootDir` (`string`); returns `readonly PackageSummary[]`.*

- Calls `readWorkspacePatterns(rootDir)` (as `patterns`).
- Calls `patterns.filter((pattern) => !pattern.startsWith("!"))` (as `includes`).
- Calls `patterns.filter((pattern) => pattern.startsWith("!")).map((pattern) => pattern.slice(1))` (as `excludes`).
- Sets `matched` to `new Set<string>()`.
- **For each `pattern` in `includes`:**
  - **For each `rel` in `fs.globSync(pattern, { cwd: rootDir, exclude: excludes })`:**
    - Calls `rel.split(path.sep).join("/").replace(/\/+$/, "")` (as `normalized`).
    - If `normalized` is non-empty and `normalized` is not ".", calls `matched.add(normalized)`.
- Sets `results` to `[]`.
- **For each `relPath` in `[...matched].sort((a, b) => a.localeCompare(b))`:**
  - Calls `path.join(rootDir, relPath)` (as `pkgDir`).
  - If `!fs.statSync(pkgDir, { throwIfNoEntry: false })?.isDirectory()`, skips to the next iteration.
  - Calls `readJsonRecord(path.join(pkgDir, "package.json"))` (as `manifest`).
  - If `manifest` is missing or false, skips to the next iteration.
  - Sets `name` to `manifest.name` when `manifest.name` is a string and `manifest.name` is non-empty, otherwise `rel…`.
  - Appends `{ name, path: relPath, scripts: readScriptNames(manifest), …` to `results`.
- Returns `results`.

*Source: [status.ts:56–82](../../../../../../template/packages/cli/src/commands/status.ts#L56-L82)*

### `formatStatus(status)`

*Takes `status` (`WorkspaceStatus`); returns `readonly string[]`.*

- Sets `nameWidth` to `Math.max(7, ...status.packages.map((pkg) => pkg.name.length)) + 2`.
- Sets `pathWidth` to `Math.max(4, ...status.packages.map((pkg) => pkg.path.length)) + 2`.
- Sets `lines` to `[ `${status.project} specs:${String(status.specs.length)} packages:${String(status.…`.
- **For each `pkg` in `status.packages`:**
  - Sets `scripts` to `pkg.scripts.join(", ")` when `pkg.scripts` is non-empty, otherwise `"-"`.
  - Appends `` ${pkg.name.padEnd(nameWidth)}${pkg.path.padEnd(pathWidth)…` to `lines`.
- Returns `lines`.

*Source: [status.ts:84–95](../../../../../../template/packages/cli/src/commands/status.ts#L84-L95)*

### `statusCommand`

*Returns `RegisteredCommand`.*

Calls `defineCommand({ name: "status", summary: "Inspect workspace packages, specs, and genera…` (as `statusCommand`).

*Source: [status.ts:97–132](../../../../../../template/packages/cli/src/commands/status.ts#L97-L132)*
