# Module Specification: `python-contracts.ts`

- **Source:** `packages/vibestack/src/python-contracts.ts` (TypeScript, rev `7c148d78f53d`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `PythonContract` | `dfy: string`, `lines: string[]`, `requires: number`, `crosshair: string`, `clauses: [number, number, boolean][]` | `python-contracts.ts:L6-L12` |

## Behaviors

### `hasPythonDirective` (exported function)

- **Inputs:** `bytes: Buffer`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `bytes.includes("#@") || bytes.includes("# @")`.

<details>
<summary>Details & Provenance (`python-contracts.ts:L14-L16`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/python-contracts.ts:14-16` (offsets `292..410`, hash `101da46553c6`)

</details>

### `pythonContract` (exported function)

- **Inputs:** `root: string`, `owner: string`, `file: string`, `code: string`
- **Contract (declared/inferred):** Returns `PythonContract | undefined`

**Execution sequence:**
1. Sets `win` to `process.platform === "win32"`.
2. Stores as `local`: Calls `[owner, root].flatMap((dir) => ["python3", "python"].map((name) => path.join(dir, ".ven…`.
3. Sets `python` to `local.find((exe) => fs.existsSync(exe)) ?? onPath("python3") ?? onPath("python")`.
4. **If** `!python`:
   1. **Throws** `new Error(`${file}: Python 3 is required to parse #@ contracts`)`.
5. Stores as `run`: Calls `spawnSync(python, ["-I", "-B", "-S", "-c", lower, path.resolve(root, file)], { cwd: own…`.
6. **If** `run.status !== 0`:
   1. **Throws** `new Error(`${file}:${run.error?.message ?? run.stderr.trim()}`)`.
7. Stores as `data`: Calls `JSON.parse(run.stdout)`.
8. **If** `data === null`:
   1. Returns `undefined`.
9. **If** `!data || typeof data.dfy !== "string" || !data.dfy || !Array.isArray(data.lines…`:
   1. **Throws** `new Error(`${file}: invalid Python contract translation`)`.
10. Returns `{ dfy: data.dfy, lines: data.lines, requires: data.requires, crosshair: data.crosshair, c…`.

<details>
<summary>Details & Provenance (`python-contracts.ts:L186-L205`, status: explained)</summary>

- Raw return type: `PythonContract | undefined`
- Source span: `packages/vibestack/src/python-contracts.ts:186-205` (offsets `9043..10553`, hash `3f8bd252db62`)

</details>
