# process.ts

*Source: [packages/create-vibestack/src/process.ts](../../../../packages/create-vibestack/src/process.ts) · TypeScript · rev `5ed6801eacee`*

## Behavior

### `THROUGH_SHELL`

Windows runs pnpm, npx and friends as .cmd shims, which only a shell starts.

*Returns yes/no flag.*

Sets the through shell (`THROUGH_SHELL`) to process.platform === "win32.

*Source: [process.ts:5](../../../../packages/create-vibestack/src/process.ts#L5)*

### `quoteWinArg(arg)`

*Takes `arg` (text); returns text.*

Returns the argument when the argument is non-empty and `!/[\s"&|<>^%]/.test(arg)`, otherwise returns ``"${arg.replace(/"/g, '""')}"``.

*Source: [process.ts:7–10](../../../../packages/create-vibestack/src/process.ts#L7-L10)*

### `commandSpec(bin, args)`

The file and arguments to spawn `bin args` with: one quoted command line through the shell on Windows.

*Takes `bin` (text) and `args` (list of text); returns `[file: string, args: readonly string[]]`.*

Returns `THROUGH_SHELL ? [[bin, ...args].map(quoteWinArg).join(" "), []] : [bin, args]`.

*Source: [process.ts:13–15](../../../../packages/create-vibestack/src/process.ts#L13-L15)*

### `commandExists(bin)`

Whether `bin` is an executable file in one of PATH's directories (with PATHEXT's extensions on Windows).

*Takes `bin` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["commandExists"])
    s2["Set path environment"]
    s1 --> s2
    s3["Filters pathEnv.split(path.delimiter) ((dir) …"]
    s2 --> s3
    s4["Set exts"]
    s3 --> s4
    s5["For each dir in dirs"]
    s4 --> s5
    s6(["Return false"])
    s5 --> s6
```

- Sets the path environment to process.env.PATH ?? ".
- Filters `pathEnv.split(path.delimiter)` to items where the directory is non-empty.
- Sets the exts to whether the process' platform is `"win32" ? (process.env.PATHEXT ?? ".EXE;.CMD;.BAT").split(";")…`.
- Walks through each directory in the dirs:
  - Walks through each ext in the exts:
    - Builds a temporary path alongside the destination.
    - Tries the following:
      - Calls `fs.statSync(candidate)`.
      - If `!stat.isFile()`, skips to the next iteration.
      - If the process' platform is not "win32", calls `fs.accessSync(candidate, fs.constants.X_OK)`.
      - Returns true.
      On failure:
        - Skips to the next iteration.
- Returns false.

*Source: [process.ts:18–38](../../../../packages/create-vibestack/src/process.ts#L18-L38)*
