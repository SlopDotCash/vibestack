# Module Specification: `delegate.ts`

- **Source:** `template/packages/cli/src/commands/delegate.ts` (TypeScript, rev `d6f0996435bf`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `DelegatedIo` | readonly `stdout: (chunk: string) => void`, readonly `stderr: (chunk: string) => void` | `delegate.ts:L3-L6` |
| export interface | `DelegatedArgsSpec` | readonly `positionals: readonly string[]`, readonly `strings?: readonly (readonly [string, string \| undefined])[]`, readonly `multiStrings?: readonly (readonly [string, readonly string[]])[]`, readonly `booleans?: readonly (readonly [string, boolean])[]`, readonly `json: boolean` | `delegate.ts:L8-L14` |

## Behaviors

### `buildDelegatedArgs` (exported function)

- **Inputs:** `spec: DelegatedArgsSpec`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `args` to `[...spec.positionals]`.
2. **Loops (for-of)** over `const [flag, value] of spec.strings ?? []`:
   1. **If** `value !== undefined`:
      1. Calls `args.push(flag, value)`.
3. **Loops (for-of)** over `const [flag, values] of spec.multiStrings ?? []`:
   1. **Loops (for-of)** over `const value of values`:
      1. Calls `args.push(flag, value)`.
4. **Loops (for-of)** over `const [flag, enabled] of spec.booleans ?? []`:
   1. **If** `enabled`:
      1. Calls `args.push(flag)`.
5. **If** `spec.json`:
   1. Calls `args.push("--json")`.
6. Returns `args`.

<details>
<summary>Details & Provenance (`delegate.ts:L16-L29`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `template/packages/cli/src/commands/delegate.ts:16-29` (offsets `508..992`, hash `241cd4b0b6e9`)

</details>

### `parseJsonOrUndefined` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `unknown`

**Execution sequence:**
1. Stores as `trimmed`: Calls `text.trim()`.
2. **If** `!trimmed`:
   1. Returns `undefined`.
3. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `JSON.parse(trimmed)`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`delegate.ts:L31-L39`, status: explained)</summary>

- Raw return type: `unknown`
- Source span: `template/packages/cli/src/commands/delegate.ts:31-39` (offsets `994..1204`, hash `a37ae7b3050c`)

</details>

### `runDelegatedTool` (exported function)

- **Inputs:** `toolName: string`, `positionals: readonly string[]`, `args: readonly string[]`, `ctx: CliContext`, `invoke: (argv: readonly string[], rootDir: string, io: …`
- **Contract (declared/inferred):** Asynchronously returns `Promise<CommandResult>`

**Execution sequence:**
1. Sets `outChunks` to `[]`.
2. Sets `errChunks` to `[]`.
3. Stores as `exitCode`: Awaits `invoke(args, ctx.rootDir, { stdout: (chunk) => { outChunks.push(chunk); }, stderr: (chu…`.
4. Stores as `outText`: Calls `outChunks.join("")`.
5. Stores as `errText`: Calls `errChunks.join("").trim()`.
6. Sets `parsed` to `ctx.json ? parseJsonOrUndefined(outText) : undefined`.
7. Stores as `trimmedOut`: Calls `outText.replace(/\n$/, "")`.
8. **If** `exitCode !== 0`:
   1. **If** `!ctx.json && trimmedOut.length > 0`:
      1. Calls `ctx.io.writeOut(`${trimmedOut}\n`)`.
   2. Sets `parsedError` to `typeof parsed === "object" && parsed !== null && "error" in parsed && typeof parsed…`.
   3. Sets `message` to `parsedError ?? (errText || `${toolName} ${positionals[0] ?? ""} exited with code ${…`.
   4. Returns `{ ok: false, message, exitCode, ...(parsed !== undefined ? { data: parsed } : {}) }`.
9. Returns `{ ok: true, data: parsed ?? { exitCode, output: trimmedOut }, lines: trimmedOut.length > …`.

<details>
<summary>Details & Provenance (`delegate.ts:L41-L76`, status: explained)</summary>

- Raw return type: `Promise<CommandResult>`
- Source span: `template/packages/cli/src/commands/delegate.ts:41-76` (offsets `1206..2577`, hash `4fd0c550c556`)

</details>
