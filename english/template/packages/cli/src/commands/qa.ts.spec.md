# qa.ts

*Source: [template/packages/cli/src/commands/qa.ts](../../../../../../template/packages/cli/src/commands/qa.ts) · TypeScript · rev `743296a865a2`*

## Data Shapes & Contracts

### `QaFlags` *(Data Shape)* · [qa.ts:4–15](../../../../../../template/packages/cli/src/commands/qa.ts#L4-L15)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **changed** | yes/no flag | required, read-only |
| **base** | optional text | required, read-only |
| **story** | optional text | required, read-only |
| **all** | yes/no flag | required, read-only |
| **"no-cache"** | yes/no flag | required, read-only |
| **summary** | yes/no flag | required, read-only |
| **status** | optional text | required, read-only |
| **evidence** | optional text | required, read-only |
| **note** | optional text | required, read-only |
| **branch** | optional text | required, read-only |

## Behavior

### `runQa(flags, positionals, ctx)`

*Accepts props `flags` (`QaFlags`), `positionals` (list of text), and `ctx` (`CliContext`); asynchronously returns `CommandResult`.*

Awaits `import("vibestack/qa")`, calls `buildDelegatedArgs({ positionals, strings: [ ["--base", flags.base], ["--story", flags.…`, and delegates to `runDelegatedTool("qa", positionals, args, ctx, runQaCommand)`.

*Source: [qa.ts:17–41](../../../../../../template/packages/cli/src/commands/qa.ts#L17-L41)*
