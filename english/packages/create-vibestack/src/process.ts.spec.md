# Module Specification: `process.ts`

- **Source:** `packages/create-vibestack/src/process.ts` (TypeScript, rev `5ed6801eacee`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Behaviors

### `THROUGH_SHELL` (exported value)

- **Author intent (jsdoc):** Windows runs pnpm, npx and friends as .cmd shims, which only a shell starts.
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `THROUGH_SHELL` to `process.platform === "win32"`.

<details>
<summary>Details & Provenance (`process.ts:L5`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/process.ts:5-5` (offsets `141..199`, hash `e2f96014a948`)

</details>

### `quoteWinArg` (function)

- **Inputs:** `arg: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `arg.length > 0 && !/[\s"&|<>^%]/.test(arg)`:
   1. Returns `arg`.
2. Returns ``"${arg.replace(/"/g, '""')}"``.

<details>
<summary>Details & Provenance (`process.ts:L7-L10`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/process.ts:7-10` (offsets `201..349`, hash `acfe15d0516c`)

</details>

### `commandSpec` (exported function)

- **Author intent (jsdoc):** The file and arguments to spawn `bin args` with: one quoted command line through the shell on Windows.
- **Inputs:** `bin: string`, `args: readonly string[]`
- **Contract (declared/inferred):** Returns `readonly [file: string, args: readonly string[]]`

**Execution sequence:**
1. Returns `THROUGH_SHELL ? [[bin, ...args].map(quoteWinArg).join(" "), []] : [bin, args]`.

<details>
<summary>Details & Provenance (`process.ts:L13-L15`, status: explained)</summary>

- Raw return type: `readonly [file: string, args: readonly string[]]`
- Source span: `packages/create-vibestack/src/process.ts:13-15` (offsets `461..668`, hash `2e69c24329f2`)

</details>

### `commandExists` (exported function)

- **Author intent (jsdoc):** Whether `bin` is an executable file in one of PATH's directories (with PATHEXT's extensions on Windows).
- **Inputs:** `bin: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `pathEnv` to `process.env.PATH ?? ""`.
2. Stores as `dirs`: Calls `pathEnv.split(path.delimiter).filter((dir) => dir.length > 0)`.
3. Sets `exts` to `process.platform === "win32" ? (process.env.PATHEXT ?? ".EXE;.CMD;.BAT").split(";")…`.
4. **Loops (for-of)** over `const dir of dirs`:
   1. **Loops (for-of)** over `const ext of exts`:
      1. Stores as `candidate`: Calls `path.join(dir, `${bin}${ext}`)`.
      2. **Runs protected scope** with failure handling:
         1. Stores as `stat`: Calls `fs.statSync(candidate)`.
         2. **If** `!stat.isFile()`:
            1. **[Opaque expression]** `continue;` (`process.ts:L29`).
         3. **If** `process.platform !== "win32"`:
            1. Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
         4. Returns `true`.
         **On failure** (`any exception`):
            1. **[Opaque expression]** `continue;` (`process.ts:L33`).
5. Returns `false`.

<details>
<summary>Details & Provenance (`process.ts:L18-L38`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/process.ts:18-38` (offsets `782..1489`, hash `71d2b3d87376`)

</details>
