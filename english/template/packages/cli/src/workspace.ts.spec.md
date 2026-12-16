# Module Specification: `workspace.ts`

- **Source:** `template/packages/cli/src/workspace.ts` (TypeScript, rev `05ee8f97a49b`)
- **Coverage:** 8 explained · 0 partial · 0 opaque (8 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `ResolvedBin` | readonly `command: string`, readonly `prefixArgs: readonly string[]`, readonly `shell?: boolean` | `workspace.ts:L5-L9` |

## Behaviors

### `findBin` (exported function)

- **Inputs:** `rootDir: string`, `name: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `file` to `process.platform === "win32" ? `${name}.cmd` : name`.
2. **Loops (for)** over `let dir = path.resolve(rootDi…; ; `:
   1. Stores as `candidate`: Calls `path.join(dir, "node_modules", ".bin", file)`.
   2. **If** `fs.existsSync(candidate)`:
      1. Returns `candidate`.
   3. Stores as `parent`: Calls `path.dirname(dir)`.
   4. **If** `parent === dir`:
      1. Returns `undefined`.
   5. Mutates state: dir = parent.

<details>
<summary>Details & Provenance (`workspace.ts:L14-L23`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `template/packages/cli/src/workspace.ts:14-23` (offsets `315..729`, hash `cbb3665fbc47`)

</details>

### `readPackageBin` (function)

- **Inputs:** `manifestPath: string`, `pkgName: string`, `binName: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `req`: Calls `createRequire(manifestPath)`.
   2. Stores as `pkgJsonPath`: Calls `req.resolve(`${pkgName}/package.json`)`.
   3. Stores as `pkg`: Calls `readJsonRecord(pkgJsonPath)`.
   4. Sets `bin` to `pkg?.bin`.
   5. Sets `rel` to `typeof bin === "string" ? bin : typeof bin === "object" && bin !== null && !Array.i…`.
   6. **If** `typeof rel === "string" && rel.length > 0`:
      1. Stores as `entry`: Calls `path.resolve(path.dirname(pkgJsonPath), rel)`.
      2. **If** `fs.existsSync(entry)`:
         1. Returns `entry`.
   **On failure** (`any exception`):
      1. Returns `undefined`.
2. Returns `undefined`.

<details>
<summary>Details & Provenance (`workspace.ts:L25-L44`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `template/packages/cli/src/workspace.ts:25-44` (offsets `731..1447`, hash `a570a79de756`)

</details>

### `resolvePackageBin` (function)

- **Inputs:** `rootDir: string`, `pkgName: string`, `binName: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Loops (for)** over `let dir = path.resolve(rootDi…; ; `:
   1. Stores as `manifestPath`: Calls `path.join(dir, "package.json")`.
   2. **If** `fs.existsSync(manifestPath)`:
      1. Stores as `entry`: Calls `readPackageBin(manifestPath, pkgName, binName)`.
      2. **If** `entry !== undefined`:
         1. Returns `entry`.
   3. Stores as `parent`: Calls `path.dirname(dir)`.
   4. **If** `parent === dir`:
      1. Returns `undefined`.
   5. Mutates state: dir = parent.

<details>
<summary>Details & Provenance (`workspace.ts:L46-L57`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `template/packages/cli/src/workspace.ts:46-57` (offsets `1449..1913`, hash `35bff2df6da7`)

</details>

### `resolveBinCommand` (exported function)

- **Inputs:** `rootDir: string`, `name: string`, `pkgName?: string`
- **Contract (declared/inferred):** Returns `ResolvedBin | undefined`

**Execution sequence:**
1. Stores as `bin`: Calls `findBin(rootDir, name)`.
2. **If** `bin !== undefined && !WIN_SHIM_EXT.test(bin)`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `real`: Calls `fs.realpathSync(bin)`.
      2. **If** `JS_BIN_EXT.test(real)`:
         1. Returns `{ command: process.execPath, prefixArgs: [real] }`.
      **On failure** (`any exception`):
         1. Returns `{ command: bin, prefixArgs: [] }`.
   2. Returns `{ command: bin, prefixArgs: [] }`.
3. **If** `pkgName !== undefined`:
   1. Stores as `entry`: Calls `resolvePackageBin(rootDir, pkgName, name)`.
   2. **If** `entry !== undefined`:
      1. Returns `{ command: process.execPath, prefixArgs: [entry] }`.
4. **If** `bin !== undefined`:
   1. Returns `{ command: bin, prefixArgs: [], shell: true }`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`workspace.ts:L59-L76`, status: explained)</summary>

- Raw return type: `ResolvedBin | undefined`
- Source span: `template/packages/cli/src/workspace.ts:59-76` (offsets `1915..2659`, hash `482bd8833dcd`)

</details>

### `readJsonRecord` (exported function)

- **Inputs:** `filePath: string`
- **Contract (declared/inferred):** Returns `Record<string, unknown> | undefined`

**Execution sequence:**
1. **If** `!fs.existsSync(filePath)`:
   1. Returns `undefined`.
2. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(filePath, "utf8"))`.
   2. **If** `typeof parsed !== "object" || parsed === null || Array.isArray(parsed)`:
      1. Returns `undefined`.
   3. Returns `parsed`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`workspace.ts:L78-L87`, status: explained)</summary>

- Raw return type: `Record<string, unknown> | undefined`
- Source span: `template/packages/cli/src/workspace.ts:78-87` (offsets `2661..3065`, hash `a6e66d3c77e2`)

</details>
