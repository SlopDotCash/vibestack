# cli.ts

*Source: [packages/vibestack/src/design/cli.ts](../../../../../packages/vibestack/src/design/cli.ts) · TypeScript · rev `b307da9b5a6e`*

## Behavior

### `read(file)`

*Takes `file` (`string`).*

Delegates to `readFileSync(file, "utf8")`.

*Source: [cli.ts:8](../../../../../packages/vibestack/src/design/cli.ts#L8)*

### `directory`

Calls `process.cwd()`.

*Source: [cli.ts:9](../../../../../packages/vibestack/src/design/cli.ts#L9)*

### `file`

Finds the entry in the rest where the word does not start with "--".

*Source: [cli.ts:11](../../../../../packages/vibestack/src/design/cli.ts#L11)*

### `(TryStatement)()`

Reads `try { if (command === "build") buildTokenProject(directory) else if (command === "check") { const i…`.

*Source: [cli.ts:12–28](../../../../../packages/vibestack/src/design/cli.ts#L12-L28)*
