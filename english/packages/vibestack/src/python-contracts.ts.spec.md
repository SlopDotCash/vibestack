# python-contracts.ts

*Source: [packages/vibestack/src/python-contracts.ts](../../../../packages/vibestack/src/python-contracts.ts) · TypeScript · rev `7c148d78f53d`*

## Types & Contracts

- **`PythonContract`** *(interface)* — `dfy: string`, `lines: string[]`, `requires: number`, `crosshair: string`, `clauses: [number, number, boolean][]` · [python-contracts.ts:6–12](../../../../packages/vibestack/src/python-contracts.ts#L6-L12)

## Behavior

### `hasPythonDirective(bytes)`

*Takes `bytes` (`Buffer`); returns `boolean`.*

Returns `bytes.includes("#@") || bytes.includes("# @")`.

*Source: [python-contracts.ts:14–16](../../../../packages/vibestack/src/python-contracts.ts#L14-L16)*

### `pythonContract(root, owner, file, code)`

*Takes `root` (`string`), `owner` (`string`), `file` (`string`), and `code` (`string`); returns `PythonContract | undefined`.*

- Sets `win` to `process.platform === "win32"`.
- Calls `[owner, root].flatMap((dir) => ["python3", "python"].map((name) => path.join(dir, ".ven…` (as `local`).
- Sets `python` to `local.find((exe) => fs.existsSync(exe)) ?? onPath("python3") ?? onPath("python")`.
- Throws `Error` if `python` is missing or false.
- Calls `spawnSync(python, ["-I", "-B", "-S", "-c", lower, path.resolve(root, file)], { cwd: own…` (as `run`).
- Throws `Error` if `run.status` is not `0`.
- Calls `JSON.parse(run.stdout)` (as `data`).
- Returns `undefined` if `data` is null.
- Throws `Error` if `data` is missing or false or `data.dfy` is not a string or `data.dfy` is missing or false or `!Array.isArray(data.lines)` or `!data.lines.every((line) => typeof line === "string") |…`.
- Returns `{ dfy: data.dfy, lines: data.lines, requires: data.requires, crosshair: data.crosshair, c…`.

*Source: [python-contracts.ts:186–205](../../../../packages/vibestack/src/python-contracts.ts#L186-L205)*
