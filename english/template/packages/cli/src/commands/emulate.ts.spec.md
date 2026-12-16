# emulate.ts

*Source: [template/packages/cli/src/commands/emulate.ts](../../../../../../template/packages/cli/src/commands/emulate.ts) · TypeScript · rev `e7b80552d8ed`*

## Data Shapes & Contracts

### `EmulateFlags` *(Data Shape)* · [emulate.ts:4–19](../../../../../../template/packages/cli/src/commands/emulate.ts#L4-L19)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **manifest** | optional text | required, read-only |
| **"strict-verified"** | yes/no flag | required, read-only |
| **service** | optional text | required, read-only |
| **url** | optional text | required, read-only |
| **run** | optional text | required, read-only |
| **method** | optional text | required, read-only |
| **header** | list of text | required, read-only |
| **body** | optional text | required, read-only |
| **out** | optional text | required, read-only |
| **capture** | optional text | required, read-only |
| **"emulator-url"** | optional text | required, read-only |
| **path** | optional text | required, read-only |
| **"allow-extra-keys"** | yes/no flag | required, read-only |
| **"ignore-key"** | list of text | required, read-only |

## Behavior

### `runEmulate(flags, positionals, ctx)`

*Accepts props `flags` (`EmulateFlags`), `positionals` (list of text), and `ctx` (`CliContext`); asynchronously returns `CommandResult`.*

Awaits `import("vibestack/emulate")`, calls `buildDelegatedArgs({ positionals, strings: [ ["--manifest", flags.manifest], ["--servic…`, and delegates to `runDelegatedTool("emulate", positionals, args, ctx, runEmulateCommand)`.

*Source: [emulate.ts:21–51](../../../../../../template/packages/cli/src/commands/emulate.ts#L21-L51)*
