# cli.ts

*Source: [packages/vibestack/src/design/cli.ts](../../../../../packages/vibestack/src/design/cli.ts) · TypeScript · rev `b307da9b5a6e`*

## Behavior

### `read(file)`

*Takes `file` (`string`).*

Returns the result of `readFileSync(file, "utf8")`.

*Source: [cli.ts:8](../../../../../packages/vibestack/src/design/cli.ts#L8)*

### `directory`

Calls `process.cwd()` (as `directory`).

*Source: [cli.ts:9](../../../../../packages/vibestack/src/design/cli.ts#L9)*

### `file`

Finds the matching item in `rest` ((word) => !word.startsWith("--")) (as `file`).

*Source: [cli.ts:11](../../../../../packages/vibestack/src/design/cli.ts#L11)*

### `(TryStatement)()`

Reads `try { if (command === "build") buildTokenProject(directory) else if (command === "check") { const i…`.

*Source: [cli.ts:12–28](../../../../../packages/vibestack/src/design/cli.ts#L12-L28)*
