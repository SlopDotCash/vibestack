# runner.ts

*Source: [template/packages/cli/src/runner.ts](../../../../../template/packages/cli/src/runner.ts) · TypeScript · rev `d6ca84f9b44b`*

## Types & Contracts

- **`FlagKind`** *(type)* — "boolean" | "string" · [runner.ts:3](../../../../../template/packages/cli/src/runner.ts#L3)
- **`FlagSpec`** *(interface)* — readonly `kind: FlagKind`, readonly `short?: string`, readonly `multiple?: boolean`, readonly `description: string` · [runner.ts:5–10](../../../../../template/packages/cli/src/runner.ts#L5-L10)
- **`FlagSpecs`** *(type)* — Readonly<Record<string, FlagSpec>> · [runner.ts:12](../../../../../template/packages/cli/src/runner.ts#L12)
- **`FlagValues`** *(type)* — { readonly [K in keyof F]: F[K]["multiple"] extends true ? F[K]["kind"] extends "boolean" ? readonly boolean[] : readonly string[] : F[K]["kind"] extends "bool… · [runner.ts:14–22](../../../../../template/packages/cli/src/runner.ts#L14-L22)
- **`CliIo`** *(interface)* — readonly `writeOut: (text: string) => void`, readonly `writeErr: (text: string) => void` · [runner.ts:24–27](../../../../../template/packages/cli/src/runner.ts#L24-L27)
- **`CliContext`** *(interface)* — readonly `rootDir: string`, readonly `cwd: string`, readonly `json: boolean`, readonly `io: CliIo` · [runner.ts:29–34](../../../../../template/packages/cli/src/runner.ts#L29-L34)
- **`CommandResult`** *(type)* — { readonly ok: true; readonly data: T; readonly lines?: readonly string[] } | { readonly ok: false; readonly message: string; readonly exitCode?: number; readonly da… · [runner.ts:36–38](../../../../../template/packages/cli/src/runner.ts#L36-L38)
- **`CommandSpec`** *(interface)* — readonly `name: string`, readonly `summary: string`, readonly `usage?: string`, readonly `flags?: F`, readonly `run: ( args: { readonly flags: FlagValues<F>; readonly positionals: readonly…` · [runner.ts:40–49](../../../../../template/packages/cli/src/runner.ts#L40-L49)
- **`LazyCommandSpec`** *(interface)* — readonly `name: string`, readonly `summary: string`, readonly `usage?: string`, readonly `flags?: F`, readonly `load: () => Promise<CommandSpec<F>["run"]>` · [runner.ts:51–57](../../../../../template/packages/cli/src/runner.ts#L51-L57)
- **`RegisteredCommand`** *(interface)* — readonly `name: string`, readonly `summary: string`, readonly `usage?: string`, readonly `flags: FlagSpecs`, readonly `execute: (argv: readonly string[], ctx: CliContext) => Promise<CommandResult>`, readonly `parse?: (argv: readonly string[]) => | { readonly kind: "ok"; readonly json: bo…` · [runner.ts:59–68](../../../../../template/packages/cli/src/runner.ts#L59-L68)
- **`RunCliOptions`** *(interface)* — readonly `argv: readonly string[]`, readonly `commands: readonly RegisteredCommand[]`, readonly `rootDir: string`, readonly `cwd: string`, readonly `io: CliIo` · [runner.ts:70–76](../../../../../template/packages/cli/src/runner.ts#L70-L76)

## Behavior

### `buildParseConfig(flags)`

*Takes `flags` (`FlagSpecs`); returns `ParseArgsOptionsConfig`.*

- Sets the config to `{ json: { type: "boolean" }, help: { type: "boolean", short: "h" }, }`.
- For each `[name, spec]` in `Object.entries(flags)`:
  - Updates `config[name] = { type: spec.kind, ...(spec.short !== undefined ? { short: …`.
- Returns the config.

*Source: [runner.ts:78–91](../../../../../template/packages/cli/src/runner.ts#L78-L91)*

### `validateFlagSpecs(flags)`

*Takes `flags` (`FlagSpecs`).*

- Sets the shorts to whether `new Set<string>(["h"])`.
- For each `[name, spec]` in `Object.entries(flags)`:
  - Throws an error (`Flag "--${name}" is reserved by the CLI runner.`) if the name is "help" or the name is "json".
  - When the spec's short is present:
    - Throws an error (`Short flag "-${spec.short}" is duplicated or reserved.`) if the shorts already contains the spec's short.
    - Adds the spec's short to the shorts.

*Source: [runner.ts:93–106](../../../../../template/packages/cli/src/runner.ts#L93-L106)*

### `extractFlags(specs, values)`

*Takes `specs` (`F`) and `values` (`Record<string, string | boolean | (string | boolean)[] | un…`); returns `FlagValues<F>`.*

- Sets the parsed to an empty object.
- For each `[name, spec]` in `Object.entries(specs)`:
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
- Sets the flags to `meta.flags ?? {}`.
- Calls `validateFlagSpecs(flags)`.
- Calls `buildParseConfig(flags)`.
- Sets the run parsed to whether `async ( parsed: ReturnType<typeof parseArgs>, ctx: CliContext, ): Promise<CommandRe…`.
- **`parse(argv)`:**
  - Tries the following:
    - Calls `parseArgs({ args: [...argv], options: parseConfig, allowPositionals: true, strict: true…`.
    - **`run(ctx)`** — Delegates to `runParsed(parsed, ctx)`.
    If `error (error)` occurs:
      - Calls `parseArgs({ args: [...argv], options: parseConfig, allowPositionals: true, strict: fals…`.
      - Sets the message to the error's message when `error instanceof Error`, otherwise `String(error)`.
      - Returns whether `{ kind: "error", json: loose.values.json === true, help: loose.values.help === true, mess…`.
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

*Takes `name` (`string`) and `spec` (`FlagSpec`); returns `string`.*

Sets the short prefix to ``-${spec.short}, `` when `spec.short`, otherwise " ", sets the value suffix to " <value>" when the spec is a string, otherwise "", and returns `` ${shortPrefix}--${name}${valueSuffix}``.

*Source: [runner.ts:227–231](../../../../../template/packages/cli/src/runner.ts#L227-L231)*

### `formatGlobalHelp(commands)`

*Takes `commands` (`readonly RegisteredCommand[]`); returns `string`.*

Sets the width to `Math.max(4, ...commands.map((cmd) => cmd.name.length)) + 2`, sets the lines to whether `[ "Usage: pnpm cli <command> [options]", "", "Commands:", ` ${"help".padEnd(width)}…`, and delegates to `lines.join("\n")`.

*Source: [runner.ts:233–248](../../../../../template/packages/cli/src/runner.ts#L233-L248)*

### `formatCommandHelp(command)`

*Takes `command` (`RegisteredCommand`); returns `string`.*

- Calls `Object.entries(command.flags)`.
- Sets the flag rows to `[ ...flagEntries.map(([name, spec]): [string, string] => [describeFlag(name, spec),…`.
- Sets the width to `Math.max(...flagRows.map(([label]) => label.length)) + 2`.
- Sets the lines to `[ `Usage: ${command.usage ?? `pnpm cli ${command.name} [options]`}`, "", command.su…`.
- Delegates to `lines.join("\n")`.

*Source: [runner.ts:250–268](../../../../../template/packages/cli/src/runner.ts#L250-L268)*

### `commandManifest(command)`

*Takes `command` (`RegisteredCommand`); returns `{ name: string; summary: string; usage: string; flags: Readonly<Record<string, FlagSpec>>; }`.*

Returns `{ name: command.name, summary: command.summary, usage: command.usage ?? `pnpm cli ${comma…`.

*Source: [runner.ts:270–277](../../../../../template/packages/cli/src/runner.ts#L270-L277)*

### `emitJson(io, payload)`

*Takes `io` (`CliIo`) and `payload`.*

Calls `io.writeOut(`${JSON.stringify(payload, null, 2)}\n`)`.

*Source: [runner.ts:279–281](../../../../../template/packages/cli/src/runner.ts#L279-L281)*

### `emitHelp(io, json, commands, target?)`

*Takes `io` (`CliIo`), `json` (`boolean`), `commands` (`readonly RegisteredCommand[]`), and optional `target` (`RegisteredCommand`).*

- When the JSON exists:
  - Calls `emitJson(io, { ok: true, command: "help", data: target ? commandManifest(target) : { co…`.
  - Returns.
- Calls `io.writeOut(target ? formatCommandHelp(target) : formatGlobalHelp(commands))`.

*Source: [runner.ts:283–298](../../../../../template/packages/cli/src/runner.ts#L283-L298)*

### `emitFailure(io, json, command, message, data?)`

*Takes `io` (`CliIo`), `json` (`boolean`), `command` (`string | undefined`), `message` (`string`), and optional `data`.*

- When the JSON exists:
  - Calls `emitJson(io, { ok: false, ...(command !== undefined ? { command } : {}), error: message…`.
  - Returns.
- Calls `io.writeErr(`error: ${message}\n`)`.

*Source: [runner.ts:300–311](../../../../../template/packages/cli/src/runner.ts#L300-L311)*

### `indexCommands(commands)`

*Takes `commands` (`readonly RegisteredCommand[]`); returns `ReadonlyMap<string, RegisteredCommand>`.*

- Sets the by name to whether `new Map<string, RegisteredCommand>()`.
- Walks through each cmd in the commands:
  - Throws an error ('Command name "help" is reserved.') if its name is "help".
  - Throws an error (`Duplicate CLI command "${cmd.name}".`) if the by name already contains its name.
  - Saves its name in the by name.
- Returns the by name.

*Source: [runner.ts:313–325](../../../../../template/packages/cli/src/runner.ts#L313-L325)*

### `extractLeadingGlobalFlags(argv)`

*Takes `argv` (`readonly string[]`); returns `{ readonly json: boolean; readonly help: boolean; readonly rest: readonly string[]; }`.*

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

*Takes `flags` (`FlagSpecs`) and `argv` (`readonly string[]`); returns `{ readonly json: boolean; readonly help: boolean; readonly positionals: readonly string[]; }`.*

Calls `parseArgs({ args: [...argv], options: buildParseConfig(flags), allowPositionals: true, …`, then returns whether `{ json: parsed.values.json === true, help: parsed.values.help === true, positionals: pars…`.

*Source: [runner.ts:352–367](../../../../../template/packages/cli/src/runner.ts#L352-L367)*

### `runCli(options)`

*Takes `options` (`RunCliOptions`); asynchronously returns `Promise<number>`.*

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
  - Returns `result.exitCode ?? 1`.
- When the JSON exists:
  - Calls `emitJson(options.io, { ok: true, command: command.name, data: result.data })`.
- Otherwise:
  - If `result.lines`, calls `options.io.writeOut(`${result.lines.join("\n")}\n`)`.
- Returns 0.

*Source: [runner.ts:369–445](../../../../../template/packages/cli/src/runner.ts#L369-L445)*
