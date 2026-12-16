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

- Sets `config` to `{ json: { type: "boolean" }, help: { type: "boolean", short: "h" }, }`.
- **For each `[name, spec]` in `Object.entries(flags)`:**
  - Updates `config[name] = { type: spec.kind, ...(spec.short !== undefined ? { short: …`.
- Returns `config`.

*Source: [runner.ts:78–91](../../../../../template/packages/cli/src/runner.ts#L78-L91)*

### `validateFlagSpecs(flags)`

*Takes `flags` (`FlagSpecs`).*

- Sets `shorts` to `new Set<string>(["h"])`.
- **For each `[name, spec]` in `Object.entries(flags)`:**
  - Throws `Error` if `name` is "help" or `name` is "json".
  - **If** `spec.short` is present:
    - Throws `Error` if `shorts` already contains `spec.short`.
    - Calls `shorts.add(spec.short)`.

*Source: [runner.ts:93–106](../../../../../template/packages/cli/src/runner.ts#L93-L106)*

### `extractFlags(specs, values)`

*Takes `specs` (`F`) and `values` (`Record<string, string | boolean | (string | boolean)[] | un…`); returns `FlagValues<F>`.*

- Sets `parsed` to `{}`.
- **For each `[name, spec]` in `Object.entries(specs)`:**
  - Sets `raw` to `values[name]`.
  - **If** `spec.multiple` is `true`:
    - **If** `spec.kind` is "boolean":
      - Updates `parsed[name] = Array.isArray(raw) ? raw.filter((item): item is boolean => …`.
    - **Otherwise:**
      - Updates `parsed[name] = Array.isArray(raw) ? raw.filter((item): item is string => t…`.
  - **Otherwise:**
    - **If** `spec.kind` is "boolean":
      - Updates `parsed[name] = raw === true`.
    - **Otherwise:**
      - Updates `parsed[name] = typeof raw === "string" ? raw : undefined`.
- Returns `parsed`.

*Source: [runner.ts:108–128](../../../../../template/packages/cli/src/runner.ts#L108-L128)*

### `registerCommand(meta, invoke)`

*Takes `meta` (`{ readonly name: string; readonly summary: string; readonly…`) and `invoke` (`(args: { readonly flags: FlagValues<F>; readonly positional…`); returns `RegisteredCommand`.*

- Throws `Error` (`'Command name "help" is reserved.'`) if `meta.name` is "help".
- Sets `flags` to `meta.flags ?? {}`.
- Calls `validateFlagSpecs(flags)`.
- Calls `buildParseConfig(flags)` (as `parseConfig`).
- Sets `runParsed` to `async ( parsed: ReturnType<typeof parseArgs>, ctx: CliContext, ): Promise<CommandRe…`.
- **`parse(argv)`:**
  - **Tries the following:**
    - Calls `parseArgs({ args: [...argv], options: parseConfig, allowPositionals: true, strict: true…` (as `parsed`).
    - **`run(ctx)`** — Returns the result of `runParsed(parsed, ctx)`.
    **If `error (error)` occurs:**
      - Calls `parseArgs({ args: [...argv], options: parseConfig, allowPositionals: true, strict: fals…` (as `loose`).
      - Sets `message` to `error.message` when `error instanceof Error`, otherwise `String(error)`.
      - Returns `{ kind: "error", json: loose.values.json === true, help: loose.values.help === true, mess…`.
- **`execute(argv, ctx)`:**
  - Sets `parsed` to `undefined`.
  - **Tries the following:**
    - Updates `parsed = parseArgs({ args: [...argv], options: parseConfig, allowPos…`.
    **If `error (error)` occurs:**
      - Sets `message` to `error.message` when `error instanceof Error`, otherwise `String(error)`.
      - Returns `{ ok: false, message, exitCode: 2 }`.
  - Returns the result of `runParsed(parsed, ctx)`.

*Source: [runner.ts:130–210](../../../../../template/packages/cli/src/runner.ts#L130-L210)*

### `defineCommand(spec)`

*Takes `spec` (`CommandSpec<F>`); returns `RegisteredCommand`.*

Returns the result of `registerCommand(spec, spec.run)`.

*Source: [runner.ts:212–216](../../../../../template/packages/cli/src/runner.ts#L212-L216)*

### `defineLazyCommand(spec)`

*Takes `spec` (`LazyCommandSpec<F>`); returns `RegisteredCommand`.*

Returns the result of `registerCommand(spec, async (args, ctx) => { const run = await spec.load(); return run(…`.

*Source: [runner.ts:218–225](../../../../../template/packages/cli/src/runner.ts#L218-L225)*

### `describeFlag(name, spec)`

*Takes `name` (`string`) and `spec` (`FlagSpec`); returns `string`.*

Sets `shortPrefix` to ``-${spec.short}, `` when `spec.short`, otherwise `" "`, sets `valueSuffix` to `" <value>"` when `spec.kind` is "string", otherwise `""`, and returns `` ${shortPrefix}--${name}${valueSuffix}``.

*Source: [runner.ts:227–231](../../../../../template/packages/cli/src/runner.ts#L227-L231)*

### `formatGlobalHelp(commands)`

*Takes `commands` (`readonly RegisteredCommand[]`); returns `string`.*

Sets `width` to `Math.max(4, ...commands.map((cmd) => cmd.name.length)) + 2`, sets `lines` to `[ "Usage: pnpm cli <command> [options]", "", "Commands:", ` ${"help".padEnd(width)}…`, and returns the result of `lines.join("\n")`.

*Source: [runner.ts:233–248](../../../../../template/packages/cli/src/runner.ts#L233-L248)*

### `formatCommandHelp(command)`

*Takes `command` (`RegisteredCommand`); returns `string`.*

- Calls `Object.entries(command.flags)` (as `flagEntries`).
- Sets `flagRows` to `[ ...flagEntries.map(([name, spec]): [string, string] => [describeFlag(name, spec),…`.
- Sets `width` to `Math.max(...flagRows.map(([label]) => label.length)) + 2`.
- Sets `lines` to `[ `Usage: ${command.usage ?? `pnpm cli ${command.name} [options]`}`, "", command.su…`.
- Returns the result of `lines.join("\n")`.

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

- **If** `json`:
  - Calls `emitJson(io, { ok: true, command: "help", data: target ? commandManifest(target) : { co…`.
  - Returns.
- Calls `io.writeOut(target ? formatCommandHelp(target) : formatGlobalHelp(commands))`.

*Source: [runner.ts:283–298](../../../../../template/packages/cli/src/runner.ts#L283-L298)*

### `emitFailure(io, json, command, message, data?)`

*Takes `io` (`CliIo`), `json` (`boolean`), `command` (`string | undefined`), `message` (`string`), and optional `data`.*

- **If** `json`:
  - Calls `emitJson(io, { ok: false, ...(command !== undefined ? { command } : {}), error: message…`.
  - Returns.
- Calls `io.writeErr(`error: ${message}\n`)`.

*Source: [runner.ts:300–311](../../../../../template/packages/cli/src/runner.ts#L300-L311)*

### `indexCommands(commands)`

*Takes `commands` (`readonly RegisteredCommand[]`); returns `ReadonlyMap<string, RegisteredCommand>`.*

- Sets `byName` to `new Map<string, RegisteredCommand>()`.
- **For each `cmd` in `commands`:**
  - Throws `Error` (`'Command name "help" is reserved.'`) if `cmd.name` is "help".
  - Throws `Error` (``Duplicate CLI command "${cmd.name}".``) if `byName` already contains `cmd.name`.
  - Saves `cmd.name` in `byName`.
- Returns `byName`.

*Source: [runner.ts:313–325](../../../../../template/packages/cli/src/runner.ts#L313-L325)*

### `extractLeadingGlobalFlags(argv)`

*Takes `argv` (`readonly string[]`); returns `{ readonly json: boolean; readonly help: boolean; readonly rest: readonly string[]; }`.*

- Sets `json` to `false`.
- Sets `help` to `false`.
- Sets `index` to `0`.
- **For index < argv.length:**
  - Sets `token` to `argv[index]`.
  - **If** `token` is "--json":
    - Updates `json = true`.
    - Updates `index += 1`.
    - Skips to the next iteration.
  - **If** `token` is "-h" or `token` is "--help":
    - Updates `help = true`.
    - Updates `index += 1`.
    - Skips to the next iteration.
  - Exits the loop.
- Returns `{ json, help, rest: argv.slice(index) }`.

*Source: [runner.ts:327–350](../../../../../template/packages/cli/src/runner.ts#L327-L350)*

### `detectCommandGlobalFlags(flags, argv)`

*Takes `flags` (`FlagSpecs`) and `argv` (`readonly string[]`); returns `{ readonly json: boolean; readonly help: boolean; readonly positionals: readonly string[]; }`.*

Calls `parseArgs({ args: [...argv], options: buildParseConfig(flags), allowPositionals: true, …` (as `parsed`), then returns `{ json: parsed.values.json === true, help: parsed.values.help === true, positionals: pars…`.

*Source: [runner.ts:352–367](../../../../../template/packages/cli/src/runner.ts#L352-L367)*

### `runCli(options)`

*Takes `options` (`RunCliOptions`); asynchronously returns `Promise<number>`.*

- Calls `indexCommands(options.commands)` (as `byName`).
- Calls `extractLeadingGlobalFlags(options.argv)` (as `leading`).
- Sets `[first, ...tail]` to `leading.rest`.
- **If** `first` is missing:
  - Calls `emitHelp(options.io, leading.json, options.commands)`.
  - Returns `0`.
- **If** `first` is "help":
  - Calls `detectCommandGlobalFlags({}, tail)` (as `helpArgs`).
  - Sets `json` to `leading.json || helpArgs.json`.
  - Sets `targetName` to `helpArgs.positionals[0]`.
  - **If** `leading.help` or `helpArgs.help` or `targetName` is missing:
    - Calls `emitHelp(options.io, json, options.commands)`.
    - Returns `0`.
  - Calls `byName.get(targetName)` (as `target`).
  - **If** `target` is missing or false:
    - Calls `emitFailure(options.io, json, "help", `Unknown command "${targetName}". Run "pnpm cli -…`.
    - Returns `2`.
  - Calls `emitHelp(options.io, json, options.commands, target)`.
  - Returns `0`.
- Calls `byName.get(first)` (as `command`).
- **If** `command` is missing or false:
  - Calls `detectCommandGlobalFlags({}, tail)` (as `tailFlags`).
  - Calls `emitFailure( options.io, leading.json || tailFlags.json, undefined, `Unknown command "$…`.
  - Returns `2`.
- Sets `json` to `undefined`.
- Sets `result` to `undefined`.
- **If** `command.parse`:
  - Calls `command.parse(tail)` (as `parsed`).
  - Updates `json = leading.json || parsed.json`.
  - **If** `parsed.kind` is "error":
    - **If** `leading.help` or `parsed.help`:
      - Calls `emitHelp(options.io, json, options.commands, command)`.
      - Returns `0`.
    - Calls `emitFailure(options.io, json, command.name, parsed.message)`.
    - Returns `2`.
  - **If** `leading.help` or `parsed.help`:
    - Calls `emitHelp(options.io, json, options.commands, command)`.
    - Returns `0`.
  - Updates `result = await parsed.run({ rootDir: options.rootDir, cwd: options.c…`.
- **Otherwise:**
  - Calls `detectCommandGlobalFlags(command.flags, tail)` (as `cmdFlags`).
  - Updates `json = leading.json || cmdFlags.json`.
  - **If** `leading.help` or `cmdFlags.help`:
    - Calls `emitHelp(options.io, json, options.commands, command)`.
    - Returns `0`.
  - Updates `result = await command.execute(tail, { rootDir: options.rootDir, cwd…`.
- **If** `result.ok` is missing or false:
  - Calls `emitFailure(options.io, json, command.name, result.message, result.data)`.
  - Returns `result.exitCode ?? 1`.
- **If** `json`:
  - Calls `emitJson(options.io, { ok: true, command: command.name, data: result.data })`.
- **Otherwise:**
  - If `result.lines`, calls `options.io.writeOut(`${result.lines.join("\n")}\n`)`.
- Returns `0`.

*Source: [runner.ts:369–445](../../../../../template/packages/cli/src/runner.ts#L369-L445)*
