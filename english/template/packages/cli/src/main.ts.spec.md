# main.ts

*Source: [template/packages/cli/src/main.ts](../../../../../template/packages/cli/src/main.ts) · TypeScript · rev `6fc11bf78864`*

## Behavior

### `rootDir`

Calls `path.resolve(import.meta.dirname, "../../..")` (as `rootDir`).

*Source: [main.ts:4](../../../../../template/packages/cli/src/main.ts#L4)*

### `(module top-level)`

Reads `process.exitCode = await runCli({ argv: process.argv.slice(2), commands, rootDir, c…`.

*Source: [main.ts:6–19](../../../../../template/packages/cli/src/main.ts#L6-L19)*
