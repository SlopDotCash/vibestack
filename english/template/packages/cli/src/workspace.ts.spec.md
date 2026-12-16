# workspace.ts

*Source: [template/packages/cli/src/workspace.ts](../../../../../template/packages/cli/src/workspace.ts) · TypeScript · rev `05ee8f97a49b`*

## Types & Contracts

- **`ResolvedBin`** *(interface)* — readonly `command: string`, readonly `prefixArgs: readonly string[]`, readonly `shell?: boolean` · [workspace.ts:5–9](../../../../../template/packages/cli/src/workspace.ts#L5-L9)

## Behavior

### `findBin(rootDir, name)`

*Takes `rootDir` (`string`) and `name` (`string`); returns `string | undefined`.*

- Sets the file to ``${name}.cmd`` when the process' platform is "win32", otherwise the name.
- For let dir = path.resolve(rootDi…; ; :
  - Calls `path.join(dir, "node_modules", ".bin", file)`.
  - Returns the candidate if `fs.existsSync(candidate)`.
  - Calls `path.dirname(dir)`.
  - Returns nothing (`undefined`) if the parent is the directory.
  - Updates the directory to the parent.

*Source: [workspace.ts:14–23](../../../../../template/packages/cli/src/workspace.ts#L14-L23)*

### `readPackageBin(manifestPath, pkgName, binName)`

*Takes `manifestPath` (`string`), `pkgName` (`string`), and `binName` (`string`); returns `string | undefined`.*

- Tries the following:
  - Calls `createRequire(manifestPath)`.
  - Calls `req.resolve(`${pkgName}/package.json`)`.
  - Calls `readJsonRecord(pkgJsonPath)`.
  - Sets the bin to `pkg?.bin`.
  - Sets the direction to the bin when the bin is a string, otherwise whether the bin is an object and the bin is set and `!Array.i…`.
  - When the direction is a string and the direction is non-empty:
    - Calls `path.resolve(path.dirname(pkgJsonPath), rel)`.
    - Returns the entry if `fs.existsSync(entry)`.
  On failure:
    - Returns nothing (`undefined`).
- Returns nothing (`undefined`).

*Source: [workspace.ts:25–44](../../../../../template/packages/cli/src/workspace.ts#L25-L44)*

### `resolvePackageBin(rootDir, pkgName, binName)`

*Takes `rootDir` (`string`), `pkgName` (`string`), and `binName` (`string`); returns `string | undefined`.*

- For let dir = path.resolve(rootDi…; ; :
  - Calls `path.join(dir, "package.json")`.
  - When `fs.existsSync(manifestPath)`:
    - Calls `readPackageBin(manifestPath, pkgName, binName)`.
    - Returns the entry if the entry is present.
  - Calls `path.dirname(dir)`.
  - Returns nothing (`undefined`) if the parent is the directory.
  - Updates the directory to the parent.

*Source: [workspace.ts:46–57](../../../../../template/packages/cli/src/workspace.ts#L46-L57)*

### `resolveBinCommand(rootDir, name, pkgName?)`

*Takes `rootDir` (`string`), `name` (`string`), and optional `pkgName` (`string`); returns `ResolvedBin | undefined`.*

- Calls `findBin(rootDir, name)`.
- When the bin is set and `!WIN_SHIM_EXT.test(bin)`:
  - Tries the following:
    - Calls `fs.realpathSync(bin)`.
    - Returns `{ command: process.execPath, prefixArgs: [real] }` if `JS_BIN_EXT.test(real)`.
    On failure:
      - Returns `{ command: bin, prefixArgs: [] }`.
  - Returns `{ command: bin, prefixArgs: [] }`.
- When the package name is present:
  - Calls `resolvePackageBin(rootDir, pkgName, name)`.
  - Returns `{ command: process.execPath, prefixArgs: [entry] }` if the entry is present.
- Returns `{ command: bin, prefixArgs: [], shell: true }` when the bin is present, otherwise returns nothing (`undefined`).

*Source: [workspace.ts:59–76](../../../../../template/packages/cli/src/workspace.ts#L59-L76)*

### `readJsonRecord(filePath)`

*Takes `filePath` (`string`); returns `Record<string, unknown> | undefined`.*

- Returns nothing (`undefined`) if `!fs.existsSync(filePath)`.
- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(filePath, "utf8"))`.
  - Returns nothing (`undefined`) when the parsed is not an object or the parsed is not set or `Array.isArray(parsed)`, otherwise returns the parsed.
  On failure:
    - Returns nothing (`undefined`).

*Source: [workspace.ts:78–87](../../../../../template/packages/cli/src/workspace.ts#L78-L87)*
