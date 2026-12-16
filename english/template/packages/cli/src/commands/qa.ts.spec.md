# qa.ts

*Source: [template/packages/cli/src/commands/qa.ts](../../../../../../template/packages/cli/src/commands/qa.ts) · TypeScript · rev `743296a865a2`*

## Types & Contracts

- **`QaFlags`** *(interface)* — readonly `changed: boolean`, readonly `base: string | undefined`, readonly `story: string | undefined`, readonly `all: boolean`, readonly `"no-cache": boolean`, readonly `summary: boolean`, readonly `status: string | undefined`, readonly `evidence: string | undefined`, readonly `note: string | undefined`, readonly `branch: string | undefined` · [qa.ts:4–15](../../../../../../template/packages/cli/src/commands/qa.ts#L4-L15)

## Behavior

### `runQa({ flags, positionals }, ctx)`

*Takes `{ flags, positionals }: { readonly flags: QaFlags; readonly positionals…`, `ctx: CliContext`; asynchronously returns `Promise<CommandResult>`.*

Awaits `import("vibestack/qa")` (as `{ runQaCommand }`), calls `buildDelegatedArgs({ positionals, strings: [ ["--base", flags.base], ["--story", flags.…` (as `args`), and returns the result of `runDelegatedTool("qa", positionals, args, ctx, runQaCommand)`.

*Source: [qa.ts:17–41](../../../../../../template/packages/cli/src/commands/qa.ts#L17-L41)*
