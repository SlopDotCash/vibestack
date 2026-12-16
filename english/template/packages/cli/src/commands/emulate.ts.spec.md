# emulate.ts

*Source: [template/packages/cli/src/commands/emulate.ts](../../../../../../template/packages/cli/src/commands/emulate.ts) · TypeScript · rev `e7b80552d8ed`*

## Types & Contracts

- **`EmulateFlags`** *(interface)* — readonly `manifest: string | undefined`, readonly `"strict-verified": boolean`, readonly `service: string | undefined`, readonly `url: string | undefined`, readonly `run: string | undefined`, readonly `method: string | undefined`, readonly `header: readonly string[]`, readonly `body: string | undefined`, readonly `out: string | undefined`, readonly `capture: string | undefined`, readonly `"emulator-url": string | undefined`, readonly `path: string | undefined`, readonly `"allow-extra-keys": boolean`, readonly `"ignore-key": readonly string[]` · [emulate.ts:4–19](../../../../../../template/packages/cli/src/commands/emulate.ts#L4-L19)

## Behavior

### `runEmulate({ flags, positionals }, ctx)`

*Takes `{ flags, positionals }: { readonly flags: EmulateFlags; readonly positi…`, `ctx: CliContext`; asynchronously returns `Promise<CommandResult>`.*

Awaits `import("vibestack/emulate")` (as `{ runEmulateCommand }`), calls `buildDelegatedArgs({ positionals, strings: [ ["--manifest", flags.manifest], ["--servic…` (as `args`), and returns the result of `runDelegatedTool("emulate", positionals, args, ctx, runEmulateCommand)`.

*Source: [emulate.ts:21–51](../../../../../../template/packages/cli/src/commands/emulate.ts#L21-L51)*
