# runner.ts

*Source: [template/packages/cli/src/runner.ts](../../../../../template/packages/cli/src/runner.ts) · TypeScript · rev `d6ca84f9b44b`*

## Overview

```mermaid
flowchart LR
    registerCommand["registerCommand"]
    validateFlagSpecs["validateFlagSpecs"]
    buildParseConfig["buildParseConfig"]
    extractFlags["extractFlags"]
    defineCommand["defineCommand"]
    defineLazyCommand["defineLazyCommand"]
    emitHelp["emitHelp"]
    commandManifest["commandManifest"]
    emitJson["emitJson"]
    formatGlobalHelp["formatGlobalHelp"]
    formatCommandHelp["formatCommandHelp"]
    emitFailure["emitFailure"]
    detectCommandGlobalFlags["detectCommandGlobalFlags"]
    runCli["runCli"]
    indexCommands["indexCommands"]
    extractLeadingGlobalFlags["extractLeadingGlobalFlags"]
    registerCommand --> validateFlagSpecs
    registerCommand --> buildParseConfig
    registerCommand --> extractFlags
    defineCommand --> registerCommand
    defineLazyCommand --> registerCommand
    emitHelp --> commandManifest
    emitHelp --> emitJson
    emitHelp --> formatGlobalHelp
    emitHelp --> formatCommandHelp
    emitFailure --> emitJson
    detectCommandGlobalFlags --> buildParseConfig
    runCli --> indexCommands
    runCli --> extractLeadingGlobalFlags
    runCli --> emitHelp
    runCli --> detectCommandGlobalFlags
    runCli --> emitFailure
    runCli --> emitJson
```

## Data Shapes & Contracts

### `FlagSpec` *(Data Shape)* · [runner.ts:5–10](../../../../../template/packages/cli/src/runner.ts#L5-L10)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | `FlagKind` | required, read-only |
| **short** | text | optional, read-only |
| **multiple** | yes/no flag | optional, read-only |
| **description** | text | required, read-only |

### `CliIo` *(Data Shape)* · [runner.ts:24–27](../../../../../template/packages/cli/src/runner.ts#L24-L27)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **writeOut** | function returning nothing | required, read-only |
| **writeErr** | function returning nothing | required, read-only |

### `CliContext` *(Data Shape)* · [runner.ts:29–34](../../../../../template/packages/cli/src/runner.ts#L29-L34)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **rootDir** | text | required, read-only |
| **cwd** | text | required, read-only |
| **json** | yes/no flag | required, read-only |
| **io** | `CliIo` | required, read-only |

### `CommandSpec` *(Data Shape)* · [runner.ts:40–49](../../../../../template/packages/cli/src/runner.ts#L40-L49)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **summary** | text | required, read-only |
| **usage** | text | optional, read-only |
| **flags** | `F` | optional, read-only |
| **run** | `( args: { readonly flags: FlagValues<F>; readonly positionals: readonly…` | required, read-only |

### `LazyCommandSpec` *(Data Shape)* · [runner.ts:51–57](../../../../../template/packages/cli/src/runner.ts#L51-L57)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **summary** | text | required, read-only |
| **usage** | text | optional, read-only |
| **flags** | `F` | optional, read-only |
| **load** | function returning async `CommandSpec<F>["run"]` | required, read-only |

### `RegisteredCommand` *(Data Shape)* · [runner.ts:59–68](../../../../../template/packages/cli/src/runner.ts#L59-L68)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **summary** | text | required, read-only |
| **usage** | text | optional, read-only |
| **flags** | `FlagSpecs` | required, read-only |
| **execute** | function returning async `CommandResult` | required, read-only |
| **parse** | function returning `\| { readonly kind: "ok"; readonly json: bo…` | optional, read-only |

### `RunCliOptions` *(Data Shape)* · [runner.ts:70–76](../../../../../template/packages/cli/src/runner.ts#L70-L76)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **argv** | list of text | required, read-only |
| **commands** | list of `RegisteredCommand` | required, read-only |
| **rootDir** | text | required, read-only |
| **cwd** | text | required, read-only |
| **io** | `CliIo` | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`FlagKind`** | type | "boolean" or "string" | [runner.ts:3](../../../../../template/packages/cli/src/runner.ts#L3) |
| **`FlagSpecs`** | type | `Readonly<Record<string, FlagSpec>>` | [runner.ts:12](../../../../../template/packages/cli/src/runner.ts#L12) |
| **`FlagValues`** | type | `{ readonly [K in keyof F]: F[K]["multiple"] extends true ? F[K]["kind"] extends "boolean" ? readonly boolean[] : readonly string[] : F[K]["kind"] extends "bool…` | [runner.ts:14–22](../../../../../template/packages/cli/src/runner.ts#L14-L22) |
| **`CommandResult`** | type | `{ readonly ok: true; readonly data: T; readonly lines?: readonly string[] } \| { readonly ok: false; readonly message: string; readonly exitCode?: number; readonly da…` | [runner.ts:36–38](../../../../../template/packages/cli/src/runner.ts#L36-L38) |

## Behavior

### `buildParseConfig(flags)`

*Takes `flags` (`FlagSpecs`); returns `ParseArgsOptionsConfig`.*

- Sets the config to an object containing `json`, `help`, and `short`.
- Walks through each entry (`name` and `spec`) in `Object.entries(flags)`:
  - Updates `config[name] = { type: spec.kind, ...(spec.short !== undefined ? { short: …`.
- Returns the config.

*Source: [runner.ts:78–91](../../../../../template/packages/cli/src/runner.ts#L78-L91)*

### `validateFlagSpecs(flags)`

*Takes `flags` (`FlagSpecs`).*

- Sets the shorts to `new Set<string>(["h"])`.
- Walks through each entry (`name` and `spec`) in `Object.entries(flags)`:
  - Throws an error (`Flag "--${name}" is reserved by the CLI runner.`) if the name is "help" or the name is "json".
  - When the spec's short is present:
    - Throws an error (`Short flag "-${spec.short}" is duplicated or reserved.`) if the shorts already contains the spec's short.
    - Adds the spec's short to the shorts.

*Source: [runner.ts:93–106](../../../../../template/packages/cli/src/runner.ts#L93-L106)*

### `extractFlags(specs, values)`

*Takes `specs` (`F`) and `values` (`Record<string, string | boolean | (string | boolean)[] | un…`); returns `FlagValues<F>`.*

```mermaid
flowchart TD
    s1(["extractFlags"])
    s2["Set parsed"]
    s1 --> s2
    s3["For each [name, spec] in Object.entries(specs)"]
    s2 --> s3
    s4(["Return parsed"])
    s3 --> s4
```

- Sets the parsed to an empty object.
- Walks through each entry (`name` and `spec`) in `Object.entries(specs)`:
  - Sets the raw to the entry for the name in values.
  - When the spec's multiple is true:
    - When the spec is a boolean:
      - Updates `parsed[name] = Array.isArray(raw) ? raw.filter((item): item is boolean => …`.
    - Otherwise:
      - Updates `parsed[name] = Array.isArray(raw) ? raw.filter((item): item is string => t…`.
  - Otherwise:
    - When the spec is a boolean:
      - Updates `parsed[name] = raw === true`.
    - Otherwise:
      - Updates `parsed[name] = typeof raw === "string" ? raw : undefined`.
- Returns the parsed.

*Source: [runner.ts:108–128](../../../../../template/packages/cli/src/runner.ts#L108-L128)*

### `registerCommand(meta, invoke)`

*Takes `meta` (`{ readonly name: string; readonly summary: string; readonly…`) and `invoke` (`(args: { readonly flags: FlagValues<F>; readonly positional…`); returns `RegisteredCommand`.*

- Throws an error ('Command name "help" is reserved.') if the metadata's name is "help".
- Sets the flags to the metadata's flags (falling back to an empty object).
- Calls `validateFlagSpecs(flags)`.
- Calls `buildParseConfig(flags)`.
- Helper **`runParsed(parsed, ctx)`:**
  - Tries the following:
    - Delegates to `invoke( { flags: extractFlags(flags, parsed.values), positionals: parsed.positionals, }…`.
    If `error (error)` occurs:
      - Sets the message to the error's message when `error instanceof Error`, otherwise `String(error)`.
      - Returns `{ ok: false, message, exitCode: 1 }`.
- **`parse(argv)`:**
  - Tries the following:
    - Calls `parseArgs({ args: [...argv], options: parseConfig, allowPositionals: true, strict: true…`.
    - **`run(ctx)`** — Delegates to `runParsed(parsed, ctx)`.
    If `error (error)` occurs:
      - Calls `parseArgs({ args: [...argv], options: parseConfig, allowPositionals: true, strict: fals…`.
      - Sets the message to the error's message when `error instanceof Error`, otherwise `String(error)`.
      - Returns a `"error"` record with `json` and `help`.
- **`execute(argv, ctx)`:**
  - Sets the parsed to nothing (`undefined`).
  - Tries the following:
    - Updates the parsed to `parseArgs({ args: [...argv], options: parseConfig, allowPos…`.
    If `error (error)` occurs:
      - Sets the message to the error's message when `error instanceof Error`, otherwise `String(error)`.
      - Returns `{ ok: false, message, exitCode: 2 }`.
  - Delegates to `runParsed(parsed, ctx)`.

*Source: [runner.ts:130–210](../../../../../template/packages/cli/src/runner.ts#L130-L210)*

### `defineCommand(spec)`

*Takes `spec` (`CommandSpec<F>`); returns `RegisteredCommand`.*

Delegates to `registerCommand(spec, spec.run)`.

*Source: [runner.ts:212–216](../../../../../template/packages/cli/src/runner.ts#L212-L216)*

### `defineLazyCommand(spec)`

*Takes `spec` (`LazyCommandSpec<F>`); returns `RegisteredCommand`.*

Delegates to `registerCommand(spec, async (args, ctx) => { const run = await spec.load(); return run(…`.

*Source: [runner.ts:218–225](../../../../../template/packages/cli/src/runner.ts#L218-L225)*

### `describeFlag(name, spec)`

*Takes `name` (text) and `spec` (`FlagSpec`); returns text.*

Sets the short prefix to ``-${spec.short}, `` when `spec.short`, otherwise " ", sets the value suffix to " <value>" when the spec is a string, otherwise "", and returns `` ${shortPrefix}--${name}${valueSuffix}``.

*Source: [runner.ts:227–231](../../../../../template/packages/cli/src/runner.ts#L227-L231)*

### `formatGlobalHelp(commands)`

*Takes `commands` (list of `RegisteredCommand`); returns text.*

Sets the width to `Math.max(4, ...commands.map((cmd) => cmd.name.length)) + 2`, sets the lines to `[ "Usage: pnpm cli <command> [options]", "", "Commands:", ` ${"help".padEnd(width)}…`, and joins `lines` with "\n".

*Source: [runner.ts:233–248](../../../../../template/packages/cli/src/runner.ts#L233-L248)*

### `formatCommandHelp(command)`

*Takes `command` (`RegisteredCommand`); returns text.*

- Lists the entries of `command.flags`.
- Sets the flag rows to `[ ...flagEntries.map(([name, spec]): [string, string] => [describeFlag(name, spec),…`.
- Sets the width to `Math.max(...flagRows.map(([label]) => label.length)) + 2`.
- Sets the lines to `[ `Usage: ${command.usage ?? `pnpm cli ${command.name} [options]`}`, "", command.su…`.
- Joins `lines` with "\n".

*Source: [runner.ts:250–268](../../../../../template/packages/cli/src/runner.ts#L250-L268)*

### `commandManifest(command)`

*Takes `command` (`RegisteredCommand`); returns `{ name: string; summary: string; usage: string; flags: Readonly<Record<string, FlagSpec>>; }`.*

Returns an object containing `name`, `summary`, and `usage`.

*Source: [runner.ts:270–277](../../../../../template/packages/cli/src/runner.ts#L270-L277)*

### `emitJson(io, payload)`

*Takes `io` (`CliIo`) and `payload`.*

Calls `io.writeOut(`${JSON.stringify(payload, null, 2)}\n`)`.

*Source: [runner.ts:279–281](../../../../../template/packages/cli/src/runner.ts#L279-L281)*

### `emitHelp(io, json, commands, target?)`

*Takes `io` (`CliIo`), `json` (yes/no flag), `commands` (list of `RegisteredCommand`), and optional `target` (`RegisteredCommand`).*

- When the JSON exists:
  - Calls `emitJson(io, { ok: true, command: "help", data: target ? commandManifest(target) : { co…`.
  - Returns.
- Calls `io.writeOut(target ? formatCommandHelp(target) : formatGlobalHelp(commands))`.

*Source: [runner.ts:283–298](../../../../../template/packages/cli/src/runner.ts#L283-L298)*

### `emitFailure(io, json, command, message, data?)`

*Takes `io` (`CliIo`), `json` (yes/no flag), `command` (optional text), `message` (text), and optional `data`.*

- When the JSON exists:
  - Calls `emitJson(io, { ok: false, ...(command !== undefined ? { command } : {}), error: message…`.
  - Returns.
- Calls `io.writeErr(`error: ${message}\n`)`.

*Source: [runner.ts:300–311](../../../../../template/packages/cli/src/runner.ts#L300-L311)*

### `indexCommands(commands)`

*Takes `commands` (list of `RegisteredCommand`); returns `ReadonlyMap<string, RegisteredCommand>`.*

```mermaid
flowchart TD
    s1(["indexCommands"])
    s2["Set by name"]
    s1 --> s2
    s3["For each cmd in commands"]
    s2 --> s3
    s4(["Return byName"])
    s3 --> s4
```

- Sets the by name to `new Map<string, RegisteredCommand>()`.
- Walks through each cmd in the commands:
  - Throws an error ('Command name "help" is reserved.') if its name is "help".
  - Throws an error (`Duplicate CLI command "${cmd.name}".`) if the by name already contains its name.
  - Saves its name in the by name.
- Returns the by name.

*Source: [runner.ts:313–325](../../../../../template/packages/cli/src/runner.ts#L313-L325)*

### `extractLeadingGlobalFlags(argv)`

*Takes `argv` (list of text); returns `{ readonly json: boolean; readonly help: boolean; readonly rest: readonly string[]; }`.*

```mermaid
flowchart TD
    s1(["extractLeadingGlobalFlags"])
    s2["Set JSON"]
    s1 --> s2
    s3["Set help"]
    s2 --> s3
    s4["Set index"]
    s3 --> s4
    s5["For index argv.length"]
    s4 --> s5
    s6(["Return { json, help, rest: argv.slice(inde…"])
    s5 --> s6
```

- Sets the JSON to false.
- Sets the help to false.
- Sets the index to 0.
- While the index is below the argv's length:
  - Sets the token to the entry for the index in argv.
  - When the token is "--json":
    - Updates the JSON to true.
    - Updates `index += 1`.
    - Skips to the next iteration.
  - When the token is "-h" or the token is "--help":
    - Updates the help to true.
    - Updates `index += 1`.
    - Skips to the next iteration.
  - Exits the loop.
- Returns `{ json, help, rest: argv.slice(index) }`.

*Source: [runner.ts:327–350](../../../../../template/packages/cli/src/runner.ts#L327-L350)*

### `detectCommandGlobalFlags(flags, argv)`

*Takes `flags` (`FlagSpecs`) and `argv` (list of text); returns `{ readonly json: boolean; readonly help: boolean; readonly positionals: readonly string[]; }`.*

Calls `parseArgs({ args: [...argv], options: buildParseConfig(flags), allowPositionals: true, …`, then returns an object containing `json`, `help`, and `positionals`.

*Source: [runner.ts:352–367](../../../../../template/packages/cli/src/runner.ts#L352-L367)*

### `runCli(options)`

*Takes `options` (`RunCliOptions`); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["runCli"])
    s2["indexCommands(options.commands)"]
    s1 --> s2
    s3["extractLeadingGlobalFlags(options.argv)"]
    s2 --> s3
    s4["Set [first, ...tail]"]
    s3 --> s4
    s5{"the first is missing?"}
    s4 --> s5
    s6["emitHelp(options.io, leading.json, options.…"]
    s5 -- "Yes" --> s6
    s7{"the first is help?"}
    s5 --> s7
    s8["detectCommandGlobalFlags({}, tail)"]
    s7 -- "Yes" --> s8
    s9["byName.get(first)"]
    s7 --> s9
    s10{"the command is missing?"}
    s9 --> s10
    s11["detectCommandGlobalFlags({}, tail)"]
    s10 -- "Yes" --> s11
    s12["Set JSON"]
    s10 --> s12
    s13["Set result"]
    s12 --> s13
    s14{"command.parse?"}
    s13 --> s14
    s15["command.parse(tail)"]
    s14 -- "Yes" --> s15
    s16{"the result's ok is missing?"}
    s14 --> s16
    s17["emitFailure(options.io, json, command.name,…"]
    s16 -- "Yes" --> s17
    s18{"the JSON exists?"}
    s16 --> s18
    s19["emitJson(options.io, { ok: true, command: c…"]
    s18 -- "Yes" --> s19
    s20(["Return 0"])
    s18 --> s20
```

- Calls `indexCommands(options.commands)`.
- Calls `extractLeadingGlobalFlags(options.argv)`.
- Sets `[first, ...tail]` to the leading's rest.
- When the first is missing:
  - Calls `emitHelp(options.io, leading.json, options.commands)`.
  - Returns 0.
- When the first is "help":
  - Calls `detectCommandGlobalFlags({}, tail)`.
  - Sets the JSON to whether `leading.json` or `helpArgs.json`.
  - Sets the target name to `helpArgs.positionals[0]`.
  - When `leading.help` or `helpArgs.help` or the target name is missing:
    - Calls `emitHelp(options.io, json, options.commands)`.
    - Returns 0.
  - Looks up the target name in the by name.
  - When the target is missing:
    - Calls `emitFailure(options.io, json, "help", `Unknown command "${targetName}". Run "pnpm cli -…`.
    - Returns 2.
  - Calls `emitHelp(options.io, json, options.commands, target)`.
  - Returns 0.
- Looks up the first in the by name.
- When the command is missing:
  - Calls `detectCommandGlobalFlags({}, tail)`.
  - Calls `emitFailure( options.io, leading.json || tailFlags.json, undefined, `Unknown command "$…`.
  - Returns 2.
- Sets the JSON to nothing (`undefined`).
- Sets the result to nothing (`undefined`).
- When `command.parse`:
  - Calls `command.parse(tail)`.
  - Updates the JSON to whether `leading.json` or `parsed.json`.
  - When the parsed is an error:
    - When `leading.help` or `parsed.help`:
      - Calls `emitHelp(options.io, json, options.commands, command)`.
      - Returns 0.
    - Calls `emitFailure(options.io, json, command.name, parsed.message)`.
    - Returns 2.
  - When `leading.help` or `parsed.help`:
    - Calls `emitHelp(options.io, json, options.commands, command)`.
    - Returns 0.
  - Updates the result to `await parsed.run({ rootDir: options.rootDir, cwd: options.c…`.
- Otherwise:
  - Calls `detectCommandGlobalFlags(command.flags, tail)`.
  - Updates the JSON to whether `leading.json` or `cmdFlags.json`.
  - When `leading.help` or `cmdFlags.help`:
    - Calls `emitHelp(options.io, json, options.commands, command)`.
    - Returns 0.
  - Updates the result to `await command.execute(tail, { rootDir: options.rootDir, cwd…`.
- When the result's ok is missing:
  - Calls `emitFailure(options.io, json, command.name, result.message, result.data)`.
  - Returns the result's exit code (falling back to 1).
- When the JSON exists:
  - Calls `emitJson(options.io, { ok: true, command: command.name, data: result.data })`.
- Otherwise:
  - If `result.lines`, calls `options.io.writeOut(`${result.lines.join("\n")}\n`)`.
- Returns 0.

*Source: [runner.ts:369–445](../../../../../template/packages/cli/src/runner.ts#L369-L445)*
