# delegate.ts

*Source: [template/packages/cli/src/commands/delegate.ts](../../../../../../template/packages/cli/src/commands/delegate.ts) · TypeScript · rev `d6f0996435bf`*

## Data Shapes & Contracts

### `DelegatedIo` *(Data Shape)* · [delegate.ts:3–6](../../../../../../template/packages/cli/src/commands/delegate.ts#L3-L6)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **stdout** | function returning nothing | required, read-only |
| **stderr** | function returning nothing | required, read-only |

### `DelegatedArgsSpec` *(Data Shape)* · [delegate.ts:8–14](../../../../../../template/packages/cli/src/commands/delegate.ts#L8-L14)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **positionals** | list of text | required, read-only |
| **strings** | `(readonly [string, string \| undefined])[]` | optional, read-only |
| **multiStrings** | list of `(readonly [string, readonly string[]])` | optional, read-only |
| **booleans** | list of `(readonly [string, boolean])` | optional, read-only |
| **json** | yes/no flag | required, read-only |

## Behavior

### `buildDelegatedArgs(spec)`

*Takes `spec` (`DelegatedArgsSpec`); returns list of text.*

```mermaid
flowchart TD
    s1(["buildDelegatedArgs"])
    s2["Set arguments"]
    s1 --> s2
    s3["For each [flag, value] in spec.strings ?? []"]
    s2 --> s3
    s4["For each [flag, values] in spec.multiStrings …"]
    s3 --> s4
    s5["For each [flag, enabled] in spec.booleans ?? …"]
    s4 --> s5
    s6{"spec.json?"}
    s5 --> s6
    s7["Appends --json to args"]
    s6 -- "Yes" --> s7
    s8(["Return args"])
    s6 --> s8
```

- Sets the arguments to `[...spec.positionals]`.
- Walks through each entry (`flag` and `value`) in `spec.strings ?? []`:
  - If the value is present, appends the flag to the arguments.
- Walks through each entry (`flag` and `values`) in `spec.multiStrings ?? []`:
  - Walks through each value in the values:
    - Appends the flag to the arguments.
- Walks through each entry (`flag` and `enabled`) in `spec.booleans ?? []`:
  - If the enabled exists, appends the flag to the arguments.
- If `spec.json`, appends "--json" to the arguments.
- Returns the arguments.

*Source: [delegate.ts:16–29](../../../../../../template/packages/cli/src/commands/delegate.ts#L16-L29)*

### `parseJsonOrUndefined(text)`

*Takes `text` (text).*

- Trims whitespace from `text`.
- Returns nothing (`undefined`) if the trimmed is missing.
- Tries to parses `trimmed` as JSON; if that fails, returns nothing (`undefined`).

*Source: [delegate.ts:31–39](../../../../../../template/packages/cli/src/commands/delegate.ts#L31-L39)*

### `runDelegatedTool(toolName, positionals, args, ctx, invoke)`

*Takes `toolName` (text), `positionals` (list of text), `args` (list of text), `ctx` (`CliContext`), and `invoke` (`(argv: readonly string[], rootDir: string, io: DelegatedIo)…`); asynchronously returns `CommandResult`.*

- Sets the out chunks to an empty list.
- Sets the error chunks to an empty list.
- Awaits `invoke(args, ctx.rootDir, { stdout: (chunk) => { outChunks.push(chunk); }, stderr: (chu…`.
- Joins `outChunks` with "".
- Trims whitespace from `errChunks.join("")`.
- Sets the parsed to `parseJsonOrUndefined(outText)` when `ctx.json`, otherwise nothing (`undefined`).
- Calls `outText.replace(/\n$/, "")`.
- When the exit code is not 0:
  - If the ctx's JSON is missing and the trimmed out is non-empty, calls `ctx.io.writeOut(`${trimmedOut}\n`)`.
  - Sets the parsed error to whether the parsed is an object and the parsed is set and `"error" in parsed` and `typeof parsed…`.
  - Sets the message to the parsed error (falling back to whether `(errText || `${toolName} ${positionals[0] ?? ""} exited with code ${…`).
  - Returns an object containing `ok`, `message`, and `data`.
- Returns an object containing `ok`, `data`, `exitCode`, and `lines`.

*Source: [delegate.ts:41–76](../../../../../../template/packages/cli/src/commands/delegate.ts#L41-L76)*
