# delegate.ts

*Source: [template/packages/cli/src/commands/delegate.ts](../../../../../../template/packages/cli/src/commands/delegate.ts) · TypeScript · rev `d6f0996435bf`*

## Types & Contracts

- **`DelegatedIo`** *(interface)* — readonly `stdout: (chunk: string) => void`, readonly `stderr: (chunk: string) => void` · [delegate.ts:3–6](../../../../../../template/packages/cli/src/commands/delegate.ts#L3-L6)
- **`DelegatedArgsSpec`** *(interface)* — readonly `positionals: readonly string[]`, readonly `strings?: readonly (readonly [string, string | undefined])[]`, readonly `multiStrings?: readonly (readonly [string, readonly string[]])[]`, readonly `booleans?: readonly (readonly [string, boolean])[]`, readonly `json: boolean` · [delegate.ts:8–14](../../../../../../template/packages/cli/src/commands/delegate.ts#L8-L14)

## Behavior

### `buildDelegatedArgs(spec)`

*Takes `spec` (`DelegatedArgsSpec`); returns `string[]`.*

- Sets the arguments to `[...spec.positionals]`.
- For each `[flag, value]` in `spec.strings ?? []`:
  - If the value is present, appends the flag to the arguments.
- For each `[flag, values]` in `spec.multiStrings ?? []`:
  - Walks through each value in the values:
    - Appends the flag to the arguments.
- For each `[flag, enabled]` in `spec.booleans ?? []`:
  - If the enabled exists, appends the flag to the arguments.
- If `spec.json`, appends "--json" to the arguments.
- Returns the arguments.

*Source: [delegate.ts:16–29](../../../../../../template/packages/cli/src/commands/delegate.ts#L16-L29)*

### `parseJsonOrUndefined(text)`

*Takes `text` (`string`).*

- Calls `text.trim()`.
- Returns nothing (`undefined`) if the trimmed is missing.
- Tries to delegates to `JSON.parse(trimmed)`; if that fails, returns nothing (`undefined`).

*Source: [delegate.ts:31–39](../../../../../../template/packages/cli/src/commands/delegate.ts#L31-L39)*

### `runDelegatedTool(toolName, positionals, args, ctx, invoke)`

*Takes `toolName` (`string`), `positionals` (`readonly string[]`), `args` (`readonly string[]`), `ctx` (`CliContext`), and `invoke` (`(argv: readonly string[], rootDir: string, io: DelegatedIo)…`); asynchronously returns `Promise<CommandResult>`.*

- Sets the out chunks to an empty list.
- Sets the error chunks to an empty list.
- Awaits `invoke(args, ctx.rootDir, { stdout: (chunk) => { outChunks.push(chunk); }, stderr: (chu…`.
- Calls `outChunks.join("")`.
- Calls `errChunks.join("").trim()`.
- Sets the parsed to `parseJsonOrUndefined(outText)` when `ctx.json`, otherwise nothing (`undefined`).
- Calls `outText.replace(/\n$/, "")`.
- When the exit code is not 0:
  - If the ctx's JSON is missing and the trimmed out is non-empty, calls `ctx.io.writeOut(`${trimmedOut}\n`)`.
  - Sets the parsed error to whether the parsed is an object and the parsed is set and `"error" in parsed` and `typeof parsed…`.
  - Sets the message to whether `parsedError ?? (errText || `${toolName} ${positionals[0] ?? ""} exited with code ${…`.
  - Returns whether `{ ok: false, message, exitCode, ...(parsed` is not `undefined ? { data: parsed } : {}) }`.
- Returns whether `{ ok: true, data: parsed ?? { exitCode, output: trimmedOut }, lines: trimmedOut.length` exceeds `…`.

*Source: [delegate.ts:41–76](../../../../../../template/packages/cli/src/commands/delegate.ts#L41-L76)*
