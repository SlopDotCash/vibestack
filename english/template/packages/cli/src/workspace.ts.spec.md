# workspace.ts

*Source: [template/packages/cli/src/workspace.ts](../../../../../template/packages/cli/src/workspace.ts) · TypeScript · rev `05ee8f97a49b`*

## Types & Contracts

- **`ResolvedBin`** *(interface)* — readonly `command: string`, readonly `prefixArgs: readonly string[]`, readonly `shell?: boolean` · [workspace.ts:5–9](../../../../../template/packages/cli/src/workspace.ts#L5-L9)

## Behavior

### `findBin(rootDir, name)`

*Takes `rootDir` (`string`) and `name` (`string`); returns `string | undefined`.*

- Sets `file` to ``${name}.cmd`` when `process.platform` is "win32", otherwise `name`.
- **For let dir = path.resolve(rootDi…; ; :**
  - Calls `path.join(dir, "node_modules", ".bin", file)` (as `candidate`).
  - Returns `candidate` if `fs.existsSync(candidate)`.
  - Calls `path.dirname(dir)` (as `parent`).
  - Returns `undefined` if `parent` is `dir`.
  - Updates `dir = parent`.

*Source: [workspace.ts:14–23](../../../../../template/packages/cli/src/workspace.ts#L14-L23)*

### `readPackageBin(manifestPath, pkgName, binName)`

*Takes `manifestPath` (`string`), `pkgName` (`string`), and `binName` (`string`); returns `string | undefined`.*

- **Tries the following:**
  - Calls `createRequire(manifestPath)` (as `req`).
  - Calls `req.resolve(`${pkgName}/package.json`)` (as `pkgJsonPath`).
  - Calls `readJsonRecord(pkgJsonPath)` (as `pkg`).
  - Sets `bin` to `pkg?.bin`.
  - Sets `rel` to `bin` when `bin` is a string, otherwise `typeof bin === "object" && bin !== null && !Array.i…`.
  - **If** `rel` is a string and `rel` is non-empty:
    - Calls `path.resolve(path.dirname(pkgJsonPath), rel)` (as `entry`).
    - Returns `entry` if `fs.existsSync(entry)`.
  **On failure:**
    - Returns `undefined`.
- Returns `undefined`.

*Source: [workspace.ts:25–44](../../../../../template/packages/cli/src/workspace.ts#L25-L44)*

### `resolvePackageBin(rootDir, pkgName, binName)`

*Takes `rootDir` (`string`), `pkgName` (`string`), and `binName` (`string`); returns `string | undefined`.*

- **For let dir = path.resolve(rootDi…; ; :**
  - Calls `path.join(dir, "package.json")` (as `manifestPath`).
  - **If** `fs.existsSync(manifestPath)`:
    - Calls `readPackageBin(manifestPath, pkgName, binName)` (as `entry`).
    - Returns `entry` if `entry` is present.
  - Calls `path.dirname(dir)` (as `parent`).
  - Returns `undefined` if `parent` is `dir`.
  - Updates `dir = parent`.

*Source: [workspace.ts:46–57](../../../../../template/packages/cli/src/workspace.ts#L46-L57)*

### `resolveBinCommand(rootDir, name, pkgName?)`

*Takes `rootDir` (`string`), `name` (`string`), and optional `pkgName` (`string`); returns `ResolvedBin | undefined`.*

- Calls `findBin(rootDir, name)` (as `bin`).
- **If** `bin` is present and `!WIN_SHIM_EXT.test(bin)`:
  - **Tries the following:**
    - Calls `fs.realpathSync(bin)` (as `real`).
    - Returns `{ command: process.execPath, prefixArgs: [real] }` if `JS_BIN_EXT.test(real)`.
    **On failure:**
      - Returns `{ command: bin, prefixArgs: [] }`.
  - Returns `{ command: bin, prefixArgs: [] }`.
- **If** `pkgName` is present:
  - Calls `resolvePackageBin(rootDir, pkgName, name)` (as `entry`).
  - Returns `{ command: process.execPath, prefixArgs: [entry] }` if `entry` is present.
- Returns `{ command: bin, prefixArgs: [], shell: true }` if `bin` is present.
- Returns `undefined`.

*Source: [workspace.ts:59–76](../../../../../template/packages/cli/src/workspace.ts#L59-L76)*

### `readJsonRecord(filePath)`

*Takes `filePath` (`string`); returns `Record<string, unknown> | undefined`.*

- Returns `undefined` if `!fs.existsSync(filePath)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(filePath, "utf8"))` (as `parsed`).
  - Returns `undefined` if `parsed` is not an object or `parsed` is null or `Array.isArray(parsed)`.
  - Returns `parsed`.
  **On failure:**
    - Returns `undefined`.

*Source: [workspace.ts:78–87](../../../../../template/packages/cli/src/workspace.ts#L78-L87)*
