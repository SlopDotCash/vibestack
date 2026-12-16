# Module Specification: `runner.ts`

- **Source:** `template/packages/cli/src/runner.ts` (TypeScript, rev `d6ca84f9b44b`)
- **Coverage:** 28 explained · 0 partial · 0 opaque (28 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `FlagKind` | "boolean" \| "string" | `runner.ts:L3` |
| export interface | `FlagSpec` | readonly `kind: FlagKind`, readonly `short?: string`, readonly `multiple?: boolean`, readonly `description: string` | `runner.ts:L5-L10` |
| export type | `FlagSpecs` | Readonly<Record<string, FlagSpec>> | `runner.ts:L12` |
| export type | `FlagValues` | { readonly [K in keyof F]: F[K]["multiple"] extends true ? F[K]["kind"] extends "boolean" ? readonly boolean[] : readon… | `runner.ts:L14-L22` |
| export interface | `CliIo` | readonly `writeOut: (text: string) => void`, readonly `writeErr: (text: string) => void` | `runner.ts:L24-L27` |
| export interface | `CliContext` | readonly `rootDir: string`, readonly `cwd: string`, readonly `json: boolean`, readonly `io: CliIo` | `runner.ts:L29-L34` |
| export type | `CommandResult` | \| { readonly ok: true; readonly data: T; readonly lines?: readonly string[] } \| { readonly ok: false; readonly message:… | `runner.ts:L36-L38` |
| export interface | `CommandSpec` | readonly `name: string`, readonly `summary: string`, readonly `usage?: string`, readonly `flags?: F`, readonly `run: ( args: { readonly flags: FlagValues<F>; readonly positionals: readonly…` | `runner.ts:L40-L49` |
| export interface | `LazyCommandSpec` | readonly `name: string`, readonly `summary: string`, readonly `usage?: string`, readonly `flags?: F`, readonly `load: () => Promise<CommandSpec<F>["run"]>` | `runner.ts:L51-L57` |
| export interface | `RegisteredCommand` | readonly `name: string`, readonly `summary: string`, readonly `usage?: string`, readonly `flags: FlagSpecs`, readonly `execute: (argv: readonly string[], ctx: CliContext) => Promise<CommandResult>`, readonly `parse?: (argv: readonly string[]) => \| { readonly kind: "ok"; readonly json: bo…` | `runner.ts:L59-L68` |
| export interface | `RunCliOptions` | readonly `argv: readonly string[]`, readonly `commands: readonly RegisteredCommand[]`, readonly `rootDir: string`, readonly `cwd: string`, readonly `io: CliIo` | `runner.ts:L70-L76` |

## Behaviors

### `buildParseConfig` (function)

- **Inputs:** `flags: FlagSpecs`
- **Contract (declared/inferred):** Returns `ParseArgsOptionsConfig`

**Execution sequence:**
1. Sets `config` to `{ json: { type: "boolean" }, help: { type: "boolean", short: "h" }, }`.
2. **Loops (for-of)** over `const [name, spec] of Object.entries(flags)`:
   1. Mutates state: config[name] = { type: spec.kind, ...(spec.short !== undefined ? { short: ….
3. Returns `config`.

<details>
<summary>Details & Provenance (`runner.ts:L78-L91`, status: explained)</summary>

- Raw return type: `ParseArgsOptionsConfig`
- Source span: `template/packages/cli/src/runner.ts:78-91` (offsets `2376..2822`, hash `5b1a600630a3`)

</details>

### `validateFlagSpecs` (function)

- **Inputs:** `flags: FlagSpecs`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `shorts` to `new Set<string>(["h"])`.
2. **Loops (for-of)** over `const [name, spec] of Object.entries(flags)`:
   1. **If** `name === "help" || name === "json"`:
      1. **Throws** `new Error(`Flag "--${name}" is reserved by the CLI runner.`)`.
   2. **If** `spec.short !== undefined`:
      1. **If** `shorts.has(spec.short)`:
         1. **Throws** `new Error(`Short flag "-${spec.short}" is duplicated or reserved.`)`.
      2. Calls `shorts.add(spec.short)`.

<details>
<summary>Details & Provenance (`runner.ts:L93-L106`, status: explained)</summary>

- Raw return type: `void`
- Source span: `template/packages/cli/src/runner.ts:93-106` (offsets `2824..3302`, hash `ba910822efc9`)

</details>

### `extractFlags` (function)

- **Inputs:** `specs: F`, `values: Record<string, string | boolean | (string | boo…`
- **Contract (declared/inferred):** Returns `FlagValues<F>`

**Execution sequence:**
1. Sets `parsed` to `{}`.
2. **Loops (for-of)** over `const [name, spec] of Object.entries(specs)`:
   1. Sets `raw` to `values[name]`.
   2. **If** `spec.multiple === true`:
      1. **If** `spec.kind === "boolean"`:
         1. Mutates state: parsed[name] = Array.isArray(raw) ? raw.filter((item): item is boolean => ….
         **Otherwise:**
            1. Mutates state: parsed[name] = Array.isArray(raw) ? raw.filter((item): item is string => t….
      **Otherwise:**
         1. **If** `spec.kind === "boolean"`:
            1. Mutates state: parsed[name] = raw === true.
            **Otherwise:**
               1. Mutates state: parsed[name] = typeof raw === "string" ? raw : undefined.
3. Returns `parsed`.

<details>
<summary>Details & Provenance (`runner.ts:L108-L128`, status: explained)</summary>

- Raw return type: `FlagValues<F>`
- Source span: `template/packages/cli/src/runner.ts:108-128` (offsets `3304..4171`, hash `61caf402c136`)

</details>

### `registerCommand` (function)

- **Inputs:** `meta: { readonly name: string; readonly summary: stri…`, `invoke: (args: { readonly flags: FlagValues<F>; readonl…`
- **Contract (declared/inferred):** Returns `RegisteredCommand`

**Execution sequence:**
1. **If** `meta.name === "help"`:
   1. **Throws** `new Error('Command name "help" is reserved.')`.
2. Sets `flags` to `meta.flags ?? {}`.
3. Calls `validateFlagSpecs(flags)`.
4. Stores as `parseConfig`: Calls `buildParseConfig(flags)`.
5. Sets `runParsed` to `async ( parsed: ReturnType<typeof parseArgs>, ctx: CliContext, ): Promise<CommandRe…`.
6. **Implements service methods:**
   **Method** `parse(argv)`:
      1. **Runs protected scope** with failure handling:
         1. Stores as `parsed`: Calls `parseArgs({ args: [...argv], options: parseConfig, allowPositionals: true, strict: true…`.
         2. **Implements service methods:**
            **Method** `run(ctx)`:
               1. Returns result of: Calls `runParsed(parsed, ctx)`.
         **On failure** (`error (error)`):
            1. Stores as `loose`: Calls `parseArgs({ args: [...argv], options: parseConfig, allowPositionals: true, strict: fals…`.
            2. Sets `message` to `error instanceof Error ? error.message : String(error)`.
            3. Returns `{ kind: "error", json: loose.values.json === true, help: loose.values.help === true, mess…`.
   **Method** `execute(argv, ctx)`:
      1. Sets `parsed` to `undefined`.
      2. **Runs protected scope** with failure handling:
         1. Mutates state: parsed = parseArgs({ args: [...argv], options: parseConfig, allowPos….
         **On failure** (`error (error)`):
            1. Sets `message` to `error instanceof Error ? error.message : String(error)`.
            2. Returns `{ ok: false, message, exitCode: 2 }`.
      3. Returns result of: Calls `runParsed(parsed, ctx)`.

<details>
<summary>Details & Provenance (`runner.ts:L130-L210`, status: explained)</summary>

- Raw return type: `RegisteredCommand`
- Source span: `template/packages/cli/src/runner.ts:130-210` (offsets `4173..6631`, hash `c991a2242de3`)

</details>

### `defineCommand` (exported function)

- **Inputs:** `spec: CommandSpec<F>`
- **Contract (declared/inferred):** Returns `RegisteredCommand`

**Execution sequence:**
1. Returns result of: Calls `registerCommand(spec, spec.run)`.

<details>
<summary>Details & Provenance (`runner.ts:L212-L216`, status: explained)</summary>

- Raw return type: `RegisteredCommand`
- Source span: `template/packages/cli/src/runner.ts:212-216` (offsets `6633..6804`, hash `9d5f8e989aef`)

</details>

### `defineLazyCommand` (exported function)

- **Inputs:** `spec: LazyCommandSpec<F>`
- **Contract (declared/inferred):** Returns `RegisteredCommand`

**Execution sequence:**
1. Returns result of: Calls `registerCommand(spec, async (args, ctx) => { const run = await spec.load(); return run(…`.

<details>
<summary>Details & Provenance (`runner.ts:L218-L225`, status: explained)</summary>

- Raw return type: `RegisteredCommand`
- Source span: `template/packages/cli/src/runner.ts:218-225` (offsets `6806..7065`, hash `7d7c5d17f989`)

</details>

### `describeFlag` (function)

- **Inputs:** `name: string`, `spec: FlagSpec`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `shortPrefix` to `spec.short ? `-${spec.short}, ` : " "`.
2. Sets `valueSuffix` to `spec.kind === "string" ? " <value>" : ""`.
3. Returns `` ${shortPrefix}--${name}${valueSuffix}``.

<details>
<summary>Details & Provenance (`runner.ts:L227-L231`, status: explained)</summary>

- Raw return type: `string`
- Source span: `template/packages/cli/src/runner.ts:227-231` (offsets `7067..7310`, hash `d70d7e213d16`)

</details>

### `formatGlobalHelp` (function)

- **Inputs:** `commands: readonly RegisteredCommand[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `width` to `Math.max(4, ...commands.map((cmd) => cmd.name.length)) + 2`.
2. Sets `lines` to `[ "Usage: pnpm cli <command> [options]", "", "Commands:", ` ${"help".padEnd(width)}…`.
3. Returns result of: Calls `lines.join("\n")`.

<details>
<summary>Details & Provenance (`runner.ts:L233-L248`, status: explained)</summary>

- Raw return type: `string`
- Source span: `template/packages/cli/src/runner.ts:233-248` (offsets `7312..7874`, hash `ec5b32dcee88`)

</details>

### `formatCommandHelp` (function)

- **Inputs:** `command: RegisteredCommand`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `flagEntries`: Calls `Object.entries(command.flags)`.
2. Sets `flagRows` to `[ ...flagEntries.map(([name, spec]): [string, string] => [describeFlag(name, spec),…`.
3. Sets `width` to `Math.max(...flagRows.map(([label]) => label.length)) + 2`.
4. Sets `lines` to `[ `Usage: ${command.usage ?? `pnpm cli ${command.name} [options]`}`, "", command.su…`.
5. Returns result of: Calls `lines.join("\n")`.

<details>
<summary>Details & Provenance (`runner.ts:L250-L268`, status: explained)</summary>

- Raw return type: `string`
- Source span: `template/packages/cli/src/runner.ts:250-268` (offsets `7876..8573`, hash `2164390a33a0`)

</details>

### `commandManifest` (function)

- **Inputs:** `command: RegisteredCommand`
- **Contract (declared/inferred):** Returns `{ name: string; summary: string; usage: string; flags: Readonly<Record<string, FlagSpec>>; }`

**Execution sequence:**
1. Returns `{ name: command.name, summary: command.summary, usage: command.usage ?? `pnpm cli ${comma…`.

<details>
<summary>Details & Provenance (`runner.ts:L270-L277`, status: explained)</summary>

- Raw return type: `{ name: string; summary: string; usage: string; flags: Readonly<Record<string, FlagSpec>>; }`
- Source span: `template/packages/cli/src/runner.ts:270-277` (offsets `8575..8793`, hash `bbb5d814a57e`)

</details>

### `emitJson` (function)

- **Inputs:** `io: CliIo`, `payload: unknown`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `io.writeOut(`${JSON.stringify(payload, null, 2)}\n`)`.

<details>
<summary>Details & Provenance (`runner.ts:L279-L281`, status: explained)</summary>

- Raw return type: `void`
- Source span: `template/packages/cli/src/runner.ts:279-281` (offsets `8795..8907`, hash `e3a278ca24ec`)

</details>

### `emitHelp` (function)

- **Inputs:** `io: CliIo`, `json: boolean`, `commands: readonly RegisteredCommand[]`, `target?: RegisteredCommand`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `json`:
   1. Calls `emitJson(io, { ok: true, command: "help", data: target ? commandManifest(target) : { co…`.
   2. Returns `void`.
2. Calls `io.writeOut(target ? formatCommandHelp(target) : formatGlobalHelp(commands))`.

<details>
<summary>Details & Provenance (`runner.ts:L283-L298`, status: explained)</summary>

- Raw return type: `void`
- Source span: `template/packages/cli/src/runner.ts:283-298` (offsets `8909..9309`, hash `c07e59fd98cf`)

</details>

### `emitFailure` (function)

- **Inputs:** `io: CliIo`, `json: boolean`, `command: string | undefined`, `message: string`, `data?: unknown`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `json`:
   1. Calls `emitJson(io, { ok: false, ...(command !== undefined ? { command } : {}), error: message…`.
   2. Returns `void`.
2. Calls `io.writeErr(`error: ${message}\n`)`.

<details>
<summary>Details & Provenance (`runner.ts:L300-L311`, status: explained)</summary>

- Raw return type: `void`
- Source span: `template/packages/cli/src/runner.ts:300-311` (offsets `9311..9663`, hash `93762d6b491b`)

</details>

### `indexCommands` (function)

- **Inputs:** `commands: readonly RegisteredCommand[]`
- **Contract (declared/inferred):** Returns `ReadonlyMap<string, RegisteredCommand>`

**Execution sequence:**
1. Sets `byName` to `new Map<string, RegisteredCommand>()`.
2. **Loops (for-of)** over `const cmd of commands`:
   1. **If** `cmd.name === "help"`:
      1. **Throws** `new Error('Command name "help" is reserved.')`.
   2. **If** `byName.has(cmd.name)`:
      1. **Throws** `new Error(`Duplicate CLI command "${cmd.name}".`)`.
   3. Mutates state: Stores `cmd.name` → `cmd` in `byName`.
3. Returns `byName`.

<details>
<summary>Details & Provenance (`runner.ts:L313-L325`, status: explained)</summary>

- Raw return type: `ReadonlyMap<string, RegisteredCommand>`
- Source span: `template/packages/cli/src/runner.ts:313-325` (offsets `9665..10107`, hash `27c7fa80d266`)

</details>

### `extractLeadingGlobalFlags` (function)

- **Inputs:** `argv: readonly string[]`
- **Contract (declared/inferred):** Returns `{ readonly json: boolean; readonly help: boolean; readonly rest: readonly string[]; }`

**Execution sequence:**
1. Sets `json` to `false`.
2. Sets `help` to `false`.
3. Sets `index` to `0`.
4. **Loops (while)** over `index < argv.length`:
   1. Sets `token` to `argv[index]`.
   2. **If** `token === "--json"`:
      1. Mutates state: json = true.
      2. Mutates state: index += 1.
      3. **[Opaque expression]** `continue;` (`runner.ts:L340`).
   3. **If** `token === "-h" || token === "--help"`:
      1. Mutates state: help = true.
      2. Mutates state: index += 1.
      3. **[Opaque expression]** `continue;` (`runner.ts:L345`).
   4. **[Opaque expression]** `break;` (`runner.ts:L347`).
5. Returns `{ json, help, rest: argv.slice(index) }`.

<details>
<summary>Details & Provenance (`runner.ts:L327-L350`, status: explained)</summary>

- Raw return type: `{ readonly json: boolean; readonly help: boolean; readonly rest: readonly string[]; }`
- Source span: `template/packages/cli/src/runner.ts:327-350` (offsets `10109..10646`, hash `6ea6d2fc07f2`)

</details>

### `detectCommandGlobalFlags` (function)

- **Inputs:** `flags: FlagSpecs`, `argv: readonly string[]`
- **Contract (declared/inferred):** Returns `{ readonly json: boolean; readonly help: boolean; readonly positionals: readonly string[]; }`

**Execution sequence:**
1. Stores as `parsed`: Calls `parseArgs({ args: [...argv], options: buildParseConfig(flags), allowPositionals: true, …`.
2. Returns `{ json: parsed.values.json === true, help: parsed.values.help === true, positionals: pars…`.

<details>
<summary>Details & Provenance (`runner.ts:L352-L367`, status: explained)</summary>

- Raw return type: `{ readonly json: boolean; readonly help: boolean; readonly positionals: readonly string[]; }`
- Source span: `template/packages/cli/src/runner.ts:352-367` (offsets `10648..11100`, hash `6405465b1a98`)

</details>

### `runCli` (exported function)

- **Inputs:** `options: RunCliOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `byName`: Calls `indexCommands(options.commands)`.
2. Stores as `leading`: Calls `extractLeadingGlobalFlags(options.argv)`.
3. Sets `[first, ...tail]` to `leading.rest`.
4. **If** `first === undefined`:
   1. Calls `emitHelp(options.io, leading.json, options.commands)`.
   2. Returns `0`.
5. **If** `first === "help"`:
   1. Stores as `helpArgs`: Calls `detectCommandGlobalFlags({}, tail)`.
   2. Sets `json` to `leading.json || helpArgs.json`.
   3. Sets `targetName` to `helpArgs.positionals[0]`.
   4. **If** `leading.help || helpArgs.help || targetName === undefined`:
      1. Calls `emitHelp(options.io, json, options.commands)`.
      2. Returns `0`.
   5. Stores as `target`: Calls `byName.get(targetName)`.
   6. **If** `!target`:
      1. Calls `emitFailure(options.io, json, "help", `Unknown command "${targetName}". Run "pnpm cli -…`.
      2. Returns `2`.
   7. Calls `emitHelp(options.io, json, options.commands, target)`.
   8. Returns `0`.
6. Stores as `command`: Calls `byName.get(first)`.
7. **If** `!command`:
   1. Stores as `tailFlags`: Calls `detectCommandGlobalFlags({}, tail)`.
   2. Calls `emitFailure( options.io, leading.json || tailFlags.json, undefined, `Unknown command "$…`.
   3. Returns `2`.
8. Sets `json` to `undefined`.
9. Sets `result` to `undefined`.
10. **If** `command.parse`:
   1. Stores as `parsed`: Calls `command.parse(tail)`.
   2. Mutates state: json = leading.json || parsed.json.
   3. **If** `parsed.kind === "error"`:
      1. **If** `leading.help || parsed.help`:
         1. Calls `emitHelp(options.io, json, options.commands, command)`.
         2. Returns `0`.
      2. Calls `emitFailure(options.io, json, command.name, parsed.message)`.
      3. Returns `2`.
   4. **If** `leading.help || parsed.help`:
      1. Calls `emitHelp(options.io, json, options.commands, command)`.
      2. Returns `0`.
   5. Mutates state: result = await parsed.run({ rootDir: options.rootDir, cwd: options.c….
   **Otherwise:**
      1. Stores as `cmdFlags`: Calls `detectCommandGlobalFlags(command.flags, tail)`.
      2. Mutates state: json = leading.json || cmdFlags.json.
      3. **If** `leading.help || cmdFlags.help`:
         1. Calls `emitHelp(options.io, json, options.commands, command)`.
         2. Returns `0`.
      4. Mutates state: result = await command.execute(tail, { rootDir: options.rootDir, cwd….
11. **If** `!result.ok`:
   1. Calls `emitFailure(options.io, json, command.name, result.message, result.data)`.
   2. Returns `result.exitCode ?? 1`.
12. **If** `json`:
   1. Calls `emitJson(options.io, { ok: true, command: command.name, data: result.data })`.
   **Otherwise:**
      1. **If** `result.lines`:
         1. Calls `options.io.writeOut(`${result.lines.join("\n")}\n`)`.
13. Returns `0`.

<details>
<summary>Details & Provenance (`runner.ts:L369-L445`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `template/packages/cli/src/runner.ts:369-445` (offsets `11102..13666`, hash `5ba0088ba6e5`)

</details>
