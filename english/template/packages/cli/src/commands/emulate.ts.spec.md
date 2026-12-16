# Module Specification: `emulate.ts`

- **Source:** `template/packages/cli/src/commands/emulate.ts` (TypeScript, rev `e7b80552d8ed`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `EmulateFlags` | readonly `manifest: string \| undefined`, readonly `"strict-verified": boolean`, readonly `service: string \| undefined`, readonly `url: string \| undefined`, readonly `run: string \| undefined`, readonly `method: string \| undefined`, readonly `header: readonly string[]`, readonly `body: string \| undefined`, readonly `out: string \| undefined`, readonly `capture: string \| undefined`, readonly `"emulator-url": string \| undefined`, readonly `path: string \| undefined`, readonly `"allow-extra-keys": boolean`, readonly `"ignore-key": readonly string[]` | `emulate.ts:L4-L19` |

## Behaviors

### `runEmulate` (exported function)

- **Inputs:** `{ flags, positionals }: { readonly flags: EmulateFlags; readonly positi…`, `ctx: CliContext`
- **Contract (declared/inferred):** Asynchronously returns `Promise<CommandResult>`

**Execution sequence:**
1. Stores as `{ runEmulateCommand }`: Awaits `import("vibestack/emulate")`.
2. Stores as `args`: Calls `buildDelegatedArgs({ positionals, strings: [ ["--manifest", flags.manifest], ["--servic…`.
3. Returns result of: Calls `runDelegatedTool("emulate", positionals, args, ctx, runEmulateCommand)`.

<details>
<summary>Details & Provenance (`emulate.ts:L21-L51`, status: explained)</summary>

- Raw return type: `Promise<CommandResult>`
- Source span: `template/packages/cli/src/commands/emulate.ts:21-51` (offsets `712..1722`, hash `bfda8b1dce04`)

</details>
