# cli.ts

*Source: [packages/vibestack/src/design/cli.ts](../../../../../packages/vibestack/src/design/cli.ts) · TypeScript · rev `b307da9b5a6e`*

## Behavior

### `read(file)`

*Takes `file` (text).*

Reads file `file`.

*Source: [cli.ts:8](../../../../../packages/vibestack/src/design/cli.ts#L8)*

### `directory`

Calls `process.cwd()`.

*Source: [cli.ts:9](../../../../../packages/vibestack/src/design/cli.ts#L9)*

### `file`

Finds the entry in the rest where the word does not start with "--".

*Source: [cli.ts:11](../../../../../packages/vibestack/src/design/cli.ts#L11)*

### `(module top-level)`

- Tries the following:
  - When the command is "build":
    - Calls `buildTokenProject(directory)`.
  - Otherwise:
    - When the command is "check":
      - Calls `checkTokenProject(directory)`.
      - Throws an error if `issues.length`.
    - Otherwise:
      - When the command is "apply" and the file exists:
        - Calls `applyChanges(loadTokens(directory), JSON.parse(read(file)))`.
        - Calls `console.log(diff)`.
        - When `rest.includes("--write")`:
          - Calls `writeWhole("tokens.json", `${JSON.stringify(tokens, null, 2)}\n`)`.
          - Calls `buildTokenProject(directory, tokens)`.
        - Otherwise:
          - Calls `console.log("Not written. Pass --write to apply.")`.
      - Otherwise:
        - Throws an error ("usage: cli.ts build | check | apply <changes.json> [--write]").
  If `error (error)` occurs:
    - Calls `console.error(error instanceof Error ? error.message : error)`.
    - Updates `process.exitCode = 1`.

*Source: [cli.ts:12–28](../../../../../packages/vibestack/src/design/cli.ts#L12-L28)*
