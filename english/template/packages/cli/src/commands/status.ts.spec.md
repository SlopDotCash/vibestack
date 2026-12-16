# status.ts

*Source: [template/packages/cli/src/commands/status.ts](../../../../../../template/packages/cli/src/commands/status.ts) · TypeScript · rev `d43fa6e57dce`*

## Types & Contracts

- **`PackageSummary`** *(interface)* — readonly `name: string`, readonly `path: string`, readonly `scripts: readonly string[]`, readonly `hasGen: boolean` · [status.ts:6–11](../../../../../../template/packages/cli/src/commands/status.ts#L6-L11)
- **`WorkspaceStatus`** *(interface)* — readonly `project: string`, readonly `rootGen: boolean`, readonly `specs: readonly string[]`, readonly `packages: readonly PackageSummary[]` · [status.ts:13–18](../../../../../../template/packages/cli/src/commands/status.ts#L13-L18)

## Behavior

### `readScriptNames(manifest)`

*Takes `manifest` (`Record<string, unknown>`); returns `readonly string[]`.*

Sets the scripts to the manifest's scripts, returns an empty list if the scripts is not an object or the scripts is not set or `Array.isArray(scripts)`, and delegates to `Object.keys(scripts).sort()`.

*Source: [status.ts:20–24](../../../../../../template/packages/cli/src/commands/status.ts#L20-L24)*

### `listSpecs(rootDir)`

*Takes `rootDir` (`string`); returns `readonly string[]`.*

Calls `path.join(rootDir, "spec")`, returns an empty list if `!fs.existsSync(specDir)`, and delegates to `fs .globSync("**/*.md", { cwd: specDir }) .map((rel) => `spec/${rel.split(path.sep).joi…`.

*Source: [status.ts:26–33](../../../../../../template/packages/cli/src/commands/status.ts#L26-L33)*

### `readWorkspacePatterns(rootDir)`

*Takes `rootDir` (`string`); returns `readonly string[]`.*

- Calls `path.join(rootDir, "pnpm-workspace.yaml")`.
- Returns `["apps/*", "packages/*"]` if `!fs.existsSync(workspaceFile)`.
- Calls `fs.readFileSync(workspaceFile, "utf8")`.
- Sets the patterns to an empty list.
- Sets the in packages to false.
- Walks through each raw line in `content.split(/\r?\n/)`:
  - Calls `rawLine.replace(/#.*$/, "")`.
  - When the in packages is missing:
    - If `/^packages\s*:\s*$/.test(stripped)`, updates the in packages to true.
    - Skips to the next iteration.
  - If `/^\S/.test(stripped)`, exits the loop.
  - Calls `/^\s*-\s+(.+?)\s*$/.exec(stripped)`.
  - When the item exists:
    - Calls `item[1].replace(/^["']|["']$/g, "")`.
    - If the value is non-empty, appends the value to the patterns.
- Returns whether the patterns' length exceeds `0 ? patterns : ["apps/*", "packages/*"]`.

*Source: [status.ts:35–54](../../../../../../template/packages/cli/src/commands/status.ts#L35-L54)*

### `listWorkspacePackages(rootDir)`

*Takes `rootDir` (`string`); returns `readonly PackageSummary[]`.*

- Calls `readWorkspacePatterns(rootDir)`.
- Calls `patterns.filter((pattern) => !pattern.startsWith("!"))`.
- Calls `patterns.filter((pattern) => pattern.startsWith("!")).map((pattern) => pattern.slice(1))`.
- Sets the matched to whether `new Set<string>()`.
- Walks through each pattern in the includes:
  - Walks through each direction in `fs.globSync(pattern, { cwd: rootDir, exclude: excludes })`:
    - Calls `rel.split(path.sep).join("/").replace(/\/+$/, "")`.
    - If the normalized is non-empty and the normalized is not ".", adds the normalized to the matched.
- Sets the results to an empty list.
- Walks through each direction path in `[...matched].sort((a, b) => a.localeCompare(b))`:
  - Calls `path.join(rootDir, relPath)`.
  - When `fs.statSync(pkgDir, { throwIfNoEntry: false })?.isDirectory()`:
    - Calls `readJsonRecord(path.join(pkgDir, "package.json"))`.
    - When the manifest exists:
      - Sets the name to the manifest's name when the manifest's name is a string and the manifest's name is non-empty, otherwise `rel…`.
      - Appends `{ name, path: relPath, scripts: readScriptNames(manifest), …` to the results.
- Returns the results.

*Source: [status.ts:56–82](../../../../../../template/packages/cli/src/commands/status.ts#L56-L82)*

### `formatStatus(status)`

*Takes `status` (`WorkspaceStatus`); returns `readonly string[]`.*

- Sets the name width to `Math.max(7, ...status.packages.map((pkg) => pkg.name.length)) + 2`.
- Sets the path width to `Math.max(4, ...status.packages.map((pkg) => pkg.path.length)) + 2`.
- Sets the lines to `[ `${status.project} specs:${String(status.specs.length)} packages:${String(status.…`.
- Walks through each package in the status' packages:
  - Sets the scripts to `pkg.scripts.join(", ")` when its scripts is non-empty, otherwise "-".
  - Appends `` ${pkg.name.padEnd(nameWidth)}${pkg.path.padEnd(pathWidth)…` to the lines.
- Returns the lines.

*Source: [status.ts:84–95](../../../../../../template/packages/cli/src/commands/status.ts#L84-L95)*

### `statusCommand`

*Returns `RegisteredCommand`.*

Calls `defineCommand({ name: "status", summary: "Inspect workspace packages, specs, and genera…`.

*Source: [status.ts:97–132](../../../../../../template/packages/cli/src/commands/status.ts#L97-L132)*
