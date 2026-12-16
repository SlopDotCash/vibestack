# status.ts

*Source: [template/packages/cli/src/commands/status.ts](../../../../../../template/packages/cli/src/commands/status.ts) · TypeScript · rev `d43fa6e57dce`*

## Overview

```mermaid
flowchart LR
    listWorkspacePackages["listWorkspacePackages"]
    readWorkspacePatterns["readWorkspacePatterns"]
    readScriptNames["readScriptNames"]
    listWorkspacePackages --> readWorkspacePatterns
    listWorkspacePackages --> readScriptNames
```

## Data Shapes & Contracts

### `PackageSummary` *(Data Shape)* · [status.ts:6–11](../../../../../../template/packages/cli/src/commands/status.ts#L6-L11)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **path** | text | required, read-only |
| **scripts** | list of text | required, read-only |
| **hasGen** | yes/no flag | required, read-only |

### `WorkspaceStatus` *(Data Shape)* · [status.ts:13–18](../../../../../../template/packages/cli/src/commands/status.ts#L13-L18)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **project** | text | required, read-only |
| **rootGen** | yes/no flag | required, read-only |
| **specs** | list of text | required, read-only |
| **packages** | list of `PackageSummary` | required, read-only |

## Behavior

### `readScriptNames(manifest)`

*Takes `manifest` (map from text to any value); returns list of text.*

Sets the scripts to the manifest's scripts, returns an empty list if the scripts is not an object or the scripts is not set or the scripts is an array, and sorts `Object.keys(scripts)`.

*Source: [status.ts:20–24](../../../../../../template/packages/cli/src/commands/status.ts#L20-L24)*

### `listSpecs(rootDir)`

*Takes `rootDir` (text); returns list of text.*

Builds a temporary path alongside the destination, returns an empty list if `!fs.existsSync(specDir)`, and sorts `fs
    .globSync("**/*.md", { cwd: specDir })
    .map((rel) => `spec/${rel.split(path.sep).join("/")}`)`.

*Source: [status.ts:26–33](../../../../../../template/packages/cli/src/commands/status.ts#L26-L33)*

### `readWorkspacePatterns(rootDir)`

*Takes `rootDir` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["readWorkspacePatterns"])
    s2["Builds path from rootDir / pnpm-workspace.yaml"]
    s1 --> s2
    s3{"!fs.existsSync(workspaceFile)?"}
    s2 --> s3
    s4["Return [apps/*, packages/*]"]
    s3 -- "Yes" --> s4
    s5["Reads file workspaceFile"]
    s3 --> s5
    s6["Set patterns"]
    s5 --> s6
    s7["Set in packages"]
    s6 --> s7
    s8["For each rawLine in content.split(/\r?\n/)"]
    s7 --> s8
    s9(["Return patterns.length 0 ? patterns : [app…"])
    s8 --> s9
```

- Builds a temporary path alongside the destination.
- Returns `["apps/*", "packages/*"]` if `!fs.existsSync(workspaceFile)`.
- Reads file `workspaceFile`.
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

*Takes `rootDir` (text); returns list of `PackageSummary`.*

```mermaid
flowchart TD
    s1(["listWorkspacePackages"])
    s2["readWorkspacePatterns(rootDir)"]
    s1 --> s2
    s3["Filters patterns ((pattern) = !pattern.starts…"]
    s2 --> s3
    s4["Maps each item of patterns.filter((pattern) =…"]
    s3 --> s4
    s5["Set matched"]
    s4 --> s5
    s6["For each pattern in includes"]
    s5 --> s6
    s7["Set results"]
    s6 --> s7
    s8["For each relPath in [...matched].sort((a, b) …"]
    s7 --> s8
    s9(["Return results"])
    s8 --> s9
```

- Calls `readWorkspacePatterns(rootDir)`.
- Filters the patterns to items where the pattern does not start with "!".
- Transforms each item of `patterns.filter((pattern) => pattern.startsWith("!"))`.
- Sets the matched to `new Set<string>()`.
- Walks through each pattern in the includes:
  - Walks through each direction in `fs.globSync(pattern, { cwd: rootDir, exclude: excludes })`:
    - Calls `rel.split(path.sep).join("/").replace(/\/+$/, "")`.
    - If the normalized is non-empty and the normalized is not ".", adds the normalized to the matched.
- Sets the results to an empty list.
- Walks through each direction path in `[...matched].sort((a, b) => a.localeCompare(b))`:
  - Builds a temporary path alongside the destination.
  - When `fs.statSync(pkgDir, { throwIfNoEntry: false })?.isDirectory()`:
    - Calls `readJsonRecord(path.join(pkgDir, "package.json"))`.
    - When the manifest exists:
      - Sets the name to the manifest's name when the manifest's name is a string and the manifest's name is non-empty, otherwise `rel…`.
      - Appends an object containing `name` and `scripts` to the results.
- Returns the results.

*Source: [status.ts:56–82](../../../../../../template/packages/cli/src/commands/status.ts#L56-L82)*

### `formatStatus(status)`

*Takes `status` (`WorkspaceStatus`); returns list of text.*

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
