# process.ts

*Source: [packages/create-vibestack/src/process.ts](../../../../packages/create-vibestack/src/process.ts) · TypeScript · rev `5ed6801eacee`*

## Behavior

### `THROUGH_SHELL`

Windows runs pnpm, npx and friends as .cmd shims, which only a shell starts.

*Returns `boolean`.*

Sets the through shell (`THROUGH_SHELL`) to process.platform === "win32.

*Source: [process.ts:5](../../../../packages/create-vibestack/src/process.ts#L5)*

### `quoteWinArg(arg)`

*Takes `arg` (`string`); returns `string`.*

Returns the argument when the argument is non-empty and `!/[\s"&|<>^%]/.test(arg)`, otherwise returns ``"${arg.replace(/"/g, '""')}"``.

*Source: [process.ts:7–10](../../../../packages/create-vibestack/src/process.ts#L7-L10)*

### `commandSpec(bin, args)`

The file and arguments to spawn `bin args` with: one quoted command line through the shell on Windows.

*Takes `bin` (`string`) and `args` (`readonly string[]`); returns `readonly [file: string, args: readonly string[]]`.*

Returns `THROUGH_SHELL ? [[bin, ...args].map(quoteWinArg).join(" "), []] : [bin, args]`.

*Source: [process.ts:13–15](../../../../packages/create-vibestack/src/process.ts#L13-L15)*

### `commandExists(bin)`

Whether `bin` is an executable file in one of PATH's directories (with PATHEXT's extensions on Windows).

*Takes `bin` (`string`); returns `boolean`.*

- Sets the path environment to process.env.PATH ?? ".
- Calls `pathEnv.split(path.delimiter).filter((dir) => dir.length > 0)`.
- Sets the exts to whether the process' platform is `"win32" ? (process.env.PATHEXT ?? ".EXE;.CMD;.BAT").split(";")…`.
- Walks through each directory in the dirs:
  - Walks through each ext in the exts:
    - Calls `path.join(dir, `${bin}${ext}`)`.
    - Tries the following:
      - Calls `fs.statSync(candidate)`.
      - If `!stat.isFile()`, skips to the next iteration.
      - If the process' platform is not "win32", calls `fs.accessSync(candidate, fs.constants.X_OK)`.
      - Returns true.
      On failure:
        - Skips to the next iteration.
- Returns false.

*Source: [process.ts:18–38](../../../../packages/create-vibestack/src/process.ts#L18-L38)*
