# delegate.ts

*Source: [template/packages/cli/src/commands/delegate.ts](../../../../../../template/packages/cli/src/commands/delegate.ts) · TypeScript · rev `d6f0996435bf`*

## Types & Contracts

- **`DelegatedIo`** *(interface)* — readonly `stdout: (chunk: string) => void`, readonly `stderr: (chunk: string) => void` · [delegate.ts:3–6](../../../../../../template/packages/cli/src/commands/delegate.ts#L3-L6)
- **`DelegatedArgsSpec`** *(interface)* — readonly `positionals: readonly string[]`, readonly `strings?: readonly (readonly [string, string | undefined])[]`, readonly `multiStrings?: readonly (readonly [string, readonly string[]])[]`, readonly `booleans?: readonly (readonly [string, boolean])[]`, readonly `json: boolean` · [delegate.ts:8–14](../../../../../../template/packages/cli/src/commands/delegate.ts#L8-L14)

## Behavior

### `buildDelegatedArgs(spec)`

*Takes `spec` (`DelegatedArgsSpec`); returns `string[]`.*

- Sets `args` to `[...spec.positionals]`.
- **For each `[flag, value]` in `spec.strings ?? []`:**
  - If `value` is present, appends `flag` to `args`.
- **For each `[flag, values]` in `spec.multiStrings ?? []`:**
  - **For each `value` in `values`:**
    - Appends `flag` to `args`.
- **For each `[flag, enabled]` in `spec.booleans ?? []`:**
  - If `enabled`, appends `flag` to `args`.
- If `spec.json`, appends `"--json"` to `args`.
- Returns `args`.

*Source: [delegate.ts:16–29](../../../../../../template/packages/cli/src/commands/delegate.ts#L16-L29)*

### `parseJsonOrUndefined(text)`

*Takes `text` (`string`).*

- Calls `text.trim()` (as `trimmed`).
- Returns `undefined` if `trimmed` is missing or false.
- Tries to returns the result of `JSON.parse(trimmed)`; if that fails, returns `undefined`.

*Source: [delegate.ts:31–39](../../../../../../template/packages/cli/src/commands/delegate.ts#L31-L39)*

### `runDelegatedTool(toolName, positionals, args, ctx, invoke)`

*Takes `toolName` (`string`), `positionals` (`readonly string[]`), `args` (`readonly string[]`), `ctx` (`CliContext`), and `invoke` (`(argv: readonly string[], rootDir: string, io: DelegatedIo)…`); asynchronously returns `Promise<CommandResult>`.*

- Sets `outChunks` to `[]`.
- Sets `errChunks` to `[]`.
- Awaits `invoke(args, ctx.rootDir, { stdout: (chunk) => { outChunks.push(chunk); }, stderr: (chu…` (as `exitCode`).
- Calls `outChunks.join("")` (as `outText`).
- Calls `errChunks.join("").trim()` (as `errText`).
- Sets `parsed` to `parseJsonOrUndefined(outText)` when `ctx.json`, otherwise `undefined`.
- Calls `outText.replace(/\n$/, "")` (as `trimmedOut`).
- **If** `exitCode` is not `0`:
  - If `ctx.json` is missing or false and `trimmedOut` is non-empty, calls `ctx.io.writeOut(`${trimmedOut}\n`)`.
  - Sets `parsedError` to `typeof parsed === "object" && parsed !== null && "error" in parsed && typeof parsed…`.
  - Sets `message` to `parsedError ?? (errText || `${toolName} ${positionals[0] ?? ""} exited with code ${…`.
  - Returns `{ ok: false, message, exitCode, ...(parsed !== undefined ? { data: parsed } : {}) }`.
- Returns `{ ok: true, data: parsed ?? { exitCode, output: trimmedOut }, lines: trimmedOut.length > …`.

*Source: [delegate.ts:41–76](../../../../../../template/packages/cli/src/commands/delegate.ts#L41-L76)*
