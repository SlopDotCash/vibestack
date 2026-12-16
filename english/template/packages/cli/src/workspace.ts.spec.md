# workspace.ts

*Source: [template/packages/cli/src/workspace.ts](../../../../../template/packages/cli/src/workspace.ts) · TypeScript · rev `05ee8f97a49b`*

## Overview

```mermaid
flowchart LR
    readPackageBin["readPackageBin"]
    readJsonRecord["readJsonRecord"]
    resolvePackageBin["resolvePackageBin"]
    resolveBinCommand["resolveBinCommand"]
    findBin["findBin"]
    readPackageBin --> readJsonRecord
    resolvePackageBin --> readPackageBin
    resolveBinCommand --> findBin
    resolveBinCommand --> resolvePackageBin
```

## Data Shapes & Contracts

### `ResolvedBin` *(Data Shape)* · [workspace.ts:5–9](../../../../../template/packages/cli/src/workspace.ts#L5-L9)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **command** | text | required, read-only |
| **prefixArgs** | list of text | required, read-only |
| **shell** | yes/no flag | optional, read-only |

## Behavior

### `findBin(rootDir, name)`

*Takes `rootDir` (text) and `name` (text); returns optional text.*

- Sets the file to ``${name}.cmd`` when the process' platform is "win32", otherwise the name.
- For let dir = path.resolve(rootDi…; ; :
  - Builds a temporary path alongside the destination.
  - Returns the candidate if `fs.existsSync(candidate)`.
  - Gets the parent directory of `dir`.
  - Returns nothing (`undefined`) if the parent is the directory.
  - Updates the directory to the parent.

*Source: [workspace.ts:14–23](../../../../../template/packages/cli/src/workspace.ts#L14-L23)*

### `readPackageBin(manifestPath, pkgName, binName)`

*Takes `manifestPath` (text), `pkgName` (text), and `binName` (text); returns optional text.*

- Tries the following:
  - Calls `createRequire(manifestPath)`.
  - Calls `req.resolve(`${pkgName}/package.json`)`.
  - Calls `readJsonRecord(pkgJsonPath)`.
  - Sets the bin to `pkg?.bin`.
  - Sets the direction to the bin when the bin is a string, otherwise whether the bin is an object and the bin is set and `!Array.i…`.
  - When the direction is a string and the direction is non-empty:
    - Resolves path from `path.dirname(pkgJsonPath)` / `rel`.
    - Returns the entry if `fs.existsSync(entry)`.
  On failure:
    - Returns nothing (`undefined`).
- Returns nothing (`undefined`).

*Source: [workspace.ts:25–44](../../../../../template/packages/cli/src/workspace.ts#L25-L44)*

### `resolvePackageBin(rootDir, pkgName, binName)`

*Takes `rootDir` (text), `pkgName` (text), and `binName` (text); returns optional text.*

- For let dir = path.resolve(rootDi…; ; :
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(manifestPath)`:
    - Calls `readPackageBin(manifestPath, pkgName, binName)`.
    - Returns the entry if the entry is present.
  - Gets the parent directory of `dir`.
  - Returns nothing (`undefined`) if the parent is the directory.
  - Updates the directory to the parent.

*Source: [workspace.ts:46–57](../../../../../template/packages/cli/src/workspace.ts#L46-L57)*

### `resolveBinCommand(rootDir, name, pkgName?)`

*Takes `rootDir` (text), `name` (text), and optional `pkgName` (text); returns optional `ResolvedBin`.*

```mermaid
flowchart TD
    s1(["resolveBinCommand"])
    s2["findBin(rootDir, name)"]
    s1 --> s2
    s3{"the bin is set and !WIN_SHIM_EXT.test(bin)?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5{"the package name is present?"}
    s3 --> s5
    s6["resolvePackageBin(rootDir, pkgName, name)"]
    s5 -- "Yes" --> s6
    s7{"the bin is present?"}
    s5 --> s7
    s8["Return { command: bin, prefixArgs: [], shel…"]
    s7 -- "Yes" --> s8
    s9(["Return undefined"])
    s7 --> s9
```

- Calls `findBin(rootDir, name)`.
- When the bin is set and `!WIN_SHIM_EXT.test(bin)`:
  - Tries the following:
    - Calls `fs.realpathSync(bin)`.
    - Returns an object containing `command` and `prefixArgs` if `JS_BIN_EXT.test(real)`.
    On failure:
      - Returns `{ command: bin, prefixArgs: [] }`.
  - Returns `{ command: bin, prefixArgs: [] }`.
- When the package name is present:
  - Calls `resolvePackageBin(rootDir, pkgName, name)`.
  - Returns an object containing `command` and `prefixArgs` if the entry is present.
- Returns `{ command: bin, prefixArgs: [], shell: true }` when the bin is present, otherwise returns nothing (`undefined`).

*Source: [workspace.ts:59–76](../../../../../template/packages/cli/src/workspace.ts#L59-L76)*

### `readJsonRecord(filePath)`

*Takes `filePath` (text); returns optional map from text to any value.*

```mermaid
flowchart TD
    s1(["readJsonRecord"])
    s2{"!fs.existsSync(filePath)?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Protected scope + error handlers"]
    s2 --> s4
```

- Returns nothing (`undefined`) if `!fs.existsSync(filePath)`.
- Tries the following:
  - Parses `fs.readFileSync(filePath, "utf8")` as JSON.
  - Returns nothing (`undefined`) when the parsed is not an object or the parsed is not set or the parsed is an array, otherwise returns the parsed.
  On failure:
    - Returns nothing (`undefined`).

*Source: [workspace.ts:78–87](../../../../../template/packages/cli/src/workspace.ts#L78-L87)*
