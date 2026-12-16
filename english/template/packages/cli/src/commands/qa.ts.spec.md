# Module Specification: `qa.ts`

- **Source:** `template/packages/cli/src/commands/qa.ts` (TypeScript, rev `743296a865a2`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `QaFlags` | readonly `changed: boolean`, readonly `base: string \| undefined`, readonly `story: string \| undefined`, readonly `all: boolean`, readonly `"no-cache": boolean`, readonly `summary: boolean`, readonly `status: string \| undefined`, readonly `evidence: string \| undefined`, readonly `note: string \| undefined`, readonly `branch: string \| undefined` | `qa.ts:L4-L15` |

## Behaviors

### `runQa` (exported function)

- **Inputs:** `{ flags, positionals }: { readonly flags: QaFlags; readonly positionals…`, `ctx: CliContext`
- **Contract (declared/inferred):** Asynchronously returns `Promise<CommandResult>`

**Execution sequence:**
1. Stores as `{ runQaCommand }`: Awaits `import("vibestack/qa")`.
2. Stores as `args`: Calls `buildDelegatedArgs({ positionals, strings: [ ["--base", flags.base], ["--story", flags.…`.
3. Returns result of: Calls `runDelegatedTool("qa", positionals, args, ctx, runQaCommand)`.

<details>
<summary>Details & Provenance (`qa.ts:L17-L41`, status: explained)</summary>

- Raw return type: `Promise<CommandResult>`
- Source span: `template/packages/cli/src/commands/qa.ts:17-41` (offsets `503..1267`, hash `38cd25883798`)

</details>
