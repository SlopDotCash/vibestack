# project.ts

*Source: [packages/vibestack/src/remote/project.ts](../../../../../packages/vibestack/src/remote/project.ts) · TypeScript · rev `73cbb07833b1`*

## Types & Contracts

- **`CommandOverride`** *(interface)* — `memoryGb?: number`, `cpus?: number`, `watch?: boolean`, `local?: boolean`, `timeoutMinutes?: number`, `stallMinutes?: number` · [project.ts:7–17](../../../../../packages/vibestack/src/remote/project.ts#L7-L17)
- **`RemoteProject`** *(interface)* — `memoryGb?: number`, `cpus?: number`, `commands?: Record<string, CommandOverride>`, `include?: string[]`, `outputs?: string[]`, `lazyOutputs?: string[]`, `env?: string[]`, `setup?: string[]`, `setupInputs?: string[]`, `provision?: string[]`, `provisionInputs?: string[]`, `start?: string[]`, `timeoutMinutes?: number`, `stallMinutes?: number`, `detachHours?: number`, `node?: string` · [project.ts:19–50](../../../../../packages/vibestack/src/remote/project.ts#L19-L50)
- **`Requirements`** *(interface)* — readonly `memoryBytes: number`, readonly `reserveBytes: number`, readonly `setupMemoryBytes: number`, readonly `cpus: number`, readonly `watch: boolean`, readonly `local: boolean`, readonly `lifetime: Lifetime`, readonly `include: readonly string[]`, readonly `outputs: readonly string[]`, readonly `lazyOutputs: readonly string[]`, readonly `envNames: readonly string[]`, readonly `envValues: Readonly<Record<string, string>>`, readonly `setup: readonly string[]`, readonly `setupInputs: readonly string[]`, readonly `provision: readonly string[]`, readonly `provisionInputs: readonly string[]`, readonly `start: readonly string[]`, readonly `node: string` · [project.ts:52–78](../../../../../packages/vibestack/src/remote/project.ts#L52-L78)
- **`Tool`** *(type)* — (typeof SHIMMED)[number] · [project.ts:287](../../../../../packages/vibestack/src/remote/project.ts#L287)
- **`RunnerCommand`** *(type)* — (typeof RUNNER_COMMANDS)[number] · [project.ts:291](../../../../../packages/vibestack/src/remote/project.ts#L291)
- **`Route`** *(type)* — { readonly where: "local" } | { readonly where: "runner"; readonly command: RunnerCommand; readonly args: readonly st… | { readonly where: "remote"; readonly argv: readonly string[]; readonly script: string |… · [project.ts:294–297](../../../../../packages/vibestack/src/remote/project.ts#L294-L297)

## Behavior

### `DEFAULTS`

*Returns `{ readonly memoryGb: 6; readonly cpus: 4; readonly include: readonly ["**/.env", "**/.env.*", "**/.dev.vars", "**/.dev.vars.*"]; readonly outputs: readonly ["gen/**", "**/gen/**"]…`.*

Sets the defaults (`DEFAULTS`) to `{ memoryGb: 6, cpus: 4, include: ["**/.env", "**/.env.*", "**/.dev.vars", "**/.dev.…`.

*Source: [project.ts:80–93](../../../../../packages/vibestack/src/remote/project.ts#L80-L93)*

### `BOX_NODE`

The box's Node unless the project names one: exact, so every box of a repository computes the same cache keys.

*Returns `"26.13.1"`.*

Sets the box node (`BOX_NODE`) to "26.13.1".

*Source: [project.ts:96](../../../../../packages/vibestack/src/remote/project.ts#L96)*

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns whether the value is an object and the value is set and `!Array.isArray(value)`.

*Source: [project.ts:102](../../../../../packages/vibestack/src/remote/project.ts#L102)*

### `KEYS`

The keys of `remote` in vibestack.json.

*Returns `Set<string>`.*

Sets the keys (`KEYS`) to `new Set(["memoryGb", "cpus", "commands", "include", "outputs", "lazyOutputs", "env"…`.

*Source: [project.ts:104](../../../../../packages/vibestack/src/remote/project.ts#L104)*

### `LIMITS`

The numbers a project sets, for every command or for one, and the most each may be.

*Returns `{ readonly memoryGb: 4096; readonly cpus: 512; readonly timeoutMinutes: number; readonly stallMinutes: number; }`.*

Sets the limits (`LIMITS`) to `{ memoryGb: 4096, cpus: 512, timeoutMinutes: 7 * 24 * 60, stallMinutes: 7 * 24 * 60…`.

*Source: [project.ts:106](../../../../../packages/vibestack/src/remote/project.ts#L106)*

### `isLimit(key)`

*Takes `key` (`string`); returns `boolean`.*

Delegates to `Object.hasOwn(LIMITS, key)`.

*Source: [project.ts:107](../../../../../packages/vibestack/src/remote/project.ts#L107)*

### `positive(value, field, source, max)`

*Takes `value`, `field` (`string`), `source` (`string`), and `max` (`number`); returns `number`.*

Throws an error (`${source}.${field} must be a number between 0 and ${max}`) if the value is not a number or the value is not a valid number or the value is at most 0 or the value exceeds the maximum, then returns the value.

*Source: [project.ts:111–114](../../../../../packages/vibestack/src/remote/project.ts#L111-L114)*

### `strings(value, field, source, check?)`

*Takes `value`, `field` (`string`), `source` (`string`), and optional `check` (`(item: string) => boolean`); returns `string[]`.*

Throws an error if `!Array.isArray(value)` or `!value.every((item) => typeof item === "string" && item.length > 0 && (!check || check(item)))`, then returns the value.

*Source: [project.ts:116–121](../../../../../packages/vibestack/src/remote/project.ts#L116-L121)*

### `relativeGlob(item)`

*Takes `item` (`string`); returns `boolean`.*

Returns whether the item does not start with "/" and `!item.split("/").includes("..")`.

*Source: [project.ts:123](../../../../../packages/vibestack/src/remote/project.ts#L123)*

### `parseRemoteProject(raw, source, mode)`

"strict" rejects unknown keys (the repo's own config check); "lenient" ignores them (the machine-installed client reading an older or newer branch).

*Takes `raw`, `source` (`string`), and `mode` (`"strict" | "lenient"`); returns `RemoteProject`.*

- Throws an error (`${source} must be an object`) if `!isRecord(raw)`.
- Sets the out to an empty object.
- For each `[key, value]` in `Object.entries(raw)`:
  - When the keys (`KEYS`) does not contain the key:
    - Throws an error (`${source}: unknown key "${key}"`) if the mode is "strict".
    - Skips to the next iteration.
  - Branches on the key:
    When `"memoryGb"`:
    When `"cpus"`:
    When `"timeoutMinutes"`:
    When `"stallMinutes"`:
      - Updates `out[key] = positive(value, key, source, LIMITS[key])`.
    When `"detachHours"`:
      - Updates `out.detachHours = positive(value, key, source, 7 * 24)`.
    When `"include"`:
    When `"outputs"`:
    When `"lazyOutputs"`:
    When `"setupInputs"`:
    When `"provisionInputs"`:
      - Updates `out[key] = strings(value, key, source, relativeGlob)`.
    When `"env"`:
      - Updates `out.env = strings(value, key, source, (entry) => ENV_ENTRY.test(entry…`.
    When `"setup"`:
    When `"provision"`:
    When `"start"`:
      - Updates `out[key] = strings(value, key, source)`.
    When `"node"`:
      - Throws an error (`${source}.node must be an exact version such as "${BOX_NODE}"`) if the value is not a string or `!NODE_VERSION.test(value)`.
      - Updates `out.node = value`.
    When `"commands"`:
      - Throws an error (`${source}.commands must map script names to overrides`) if `!isRecord(value)`.
      - Updates `out.commands = {}`.
      - For each `[name, override]` in `Object.entries(value)`:
        - Throws an error (`${source}.commands.${name} must be an object`) if `!isRecord(override)`.
        - Sets the parsed to an empty object.
        - For each `[field, item]` in `Object.entries(override)`:
          - When the field is "watch" or the field is "local":
            - Throws an error (`${source}.commands.${name}.${field} must be true or false`) if the item is not a boolean.
            - Updates `parsed[field] = item`.
          - Otherwise:
            - When `isLimit(field)`:
              - Updates `parsed[field] = positive(item, `commands.${name}.${field}`, source, LIMITS[…`.
            - Otherwise:
              - Throws an error (`${source}.commands.${name}: unknown key "${field}"`) if the mode is "strict".
        - Updates `out.commands[name] = parsed`.
      - Exits the loop.
- Returns the out.

*Source: [project.ts:129–167](../../../../../packages/vibestack/src/remote/project.ts#L129-L167)*

### `requirementsFor(layers, script)`

Later layers win. `script` is the pnpm script or subcommand, or null.

*Takes `layers` (`readonly RemoteProject[]`) and `script` (`string | null`); returns `Requirements`.*

- Calls `Object.assign({}, ...layers)`.
- Calls `layers.map((layer) => ({ ...layer.commands?.["*"], ...(script ? layer.commands?.[script…`.
- Calls `Object.assign({}, ...overrides)`.
- Calls `Math.round((override.memoryGb ?? merged.memoryGb ?? DEFAULTS.memoryGb) * GB)`.
- Sets the watch to whether `override.watch ?? (script` is not `null && WATCHED.test(script))`.
- Calls `(merged.env ?? []).map((entry) => ENV_ENTRY.exec(entry)!)`.
- Sets the command names to `new Set(layers.flatMap((layer) => Object.keys(layer.commands ?? {})))`.
- Calls `[...commandNames].map((name) => Object.assign({}, ...layers.map((layer) => ({ ...layer.…`.
- Calls `Math.max(merged.memoryGb ?? DEFAULTS.memoryGb, ...mergedCommands.flatMap((command) => (…`.
- Returns `{ memoryBytes, setupMemoryBytes: Math.max(memoryBytes, Math.round(largestGb * GB)), // Mo…`.

*Source: [project.ts:170–207](../../../../../packages/vibestack/src/remote/project.ts#L170-L207)*

### `matches(globs, file)`

*Takes `globs` (`readonly string[]`) and `file` (`string`); returns `boolean`.*

Delegates to `globs.some((glob) => path.matchesGlob(file, glob))`.

*Source: [project.ts:209](../../../../../packages/vibestack/src/remote/project.ts#L209)*

### `isOutput(needs, file)`

Pure. Whether the laptop never sends `file` and only takes it back: an ignored file among `outputs`.

*Takes `needs` (`Pick<Requirements, "outputs">`) and `file` (`string`); returns `boolean`.*

Delegates to `matches(needs.outputs, file)`.

*Source: [project.ts:212](../../../../../packages/vibestack/src/remote/project.ts#L212)*

### `returnsToLaptop(needs, file)`

Pure. Whether a file a run left on the box comes back to the laptop when the run ends: every file but a lazy output, which stays on the box until `vsr pull` asks for it. The box's result tree and the state it takes the laptop to hold are both built with it.

*Takes `needs` (`Pick<Requirements, "lazyOutputs">`) and `file` (`string`); returns `boolean`.*

Returns `!matches(needs.lazyOutputs, file)`.

*Source: [project.ts:219](../../../../../packages/vibestack/src/remote/project.ts#L219)*

### `boxRequirements(layers)`

The box this project needs: room for its largest remote command, so the box is sized once, not per command.

*Takes `layers` (`readonly RemoteProject[]`); returns `{ memoryBytes: number; cpus: number; }`.*

Calls `Object.assign({}, ...layers)`, sets the names to `new Set(layers.flatMap((layer) => Object.keys(layer.commands ?? {})))`, calls `[...names].map((name) => requirementsFor(layers, name)).filter((need) => !need.local)`, and returns `{ memoryBytes: Math.max(Math.round((merged.memoryGb ?? DEFAULTS.memoryGb) * GB), ...needs…`.

*Source: [project.ts:222–230](../../../../../packages/vibestack/src/remote/project.ts#L222-L230)*

### `BOX_SHARE`

The share of a box's memory its runs may use together: the rest is the system's, and what a run's own limit grows into.

*Returns `0.9`.*

Sets the box share (`BOX_SHARE`) to 0.9.

*Source: [project.ts:233](../../../../../packages/vibestack/src/remote/project.ts#L233)*

### `spareLimit(asked, ceiling, othersReserved)`

Pure. The memory limit a run starts with: what the box can spare it, its ceiling less what the other runs reserved, and never less than the limit its command asked for (capped at the ceiling). A run alone on a box grows into all of it, on a bigger box into more; the reservation, not the limit, is what keeps runs from crowding each other.

*Takes `asked` (`number`), `ceiling` (`number`), and `othersReserved` (`number`); returns `number`.*

Delegates to `Math.max(Math.min(asked, ceiling), ceiling - othersReserved)`.

*Source: [project.ts:240–242](../../../../../packages/vibestack/src/remote/project.ts#L240-L242)*

### `workingSet(current, stat)`

Pure. What a cgroup holds that the kernel cannot take back: memory.current less its page cache, shared memory kept.

*Takes `current` (`number`) and `stat` (`string`); returns `number`.*

Sets the field to `(name: string) => Number(new RegExp(`^${name} (\\d+)$`, "m").exec(stat)?.[1] ?? 0)`, then delegates to `Math.max(0, current - field("file") + field("shmem"))`.

*Source: [project.ts:245–248](../../../../../packages/vibestack/src/remote/project.ts#L245-L248)*

### `oomAdvice(o)`

Pure. What to say when the kernel killed a process of `command` for memory. A kill from the slice (the runs together filled what they share, this one under its own limit) asks nothing of the command. One at a limit near all a run may have on the box (85% of it, beside the 90% runs share) means it used the whole box, so it must run fewer things at once: no larger reservation or plan helps. One at any smaller limit means other runs held the rest, so a larger reservation makes it wait until that much is free.

*Takes `o` (`{ command: string; cause?: "limit" | "slice"; limitBytes: n…`); returns `string`.*

Sets the gb to `(bytes: number) => (bytes / 1024 ** 3).toFixed(1)`, then returns ``out of memory: the runs on this box together filled the memory they share (${gb(o.boxByt…` when the o's cause is "slice", otherwise returns whether the o's limit bytes is at least `0.85 * o.boxBytes ? `out of memory: ${o.command} used all ${gb(o.limitByt…`.

*Source: [project.ts:257–265](../../../../../packages/vibestack/src/remote/project.ts#L257-L265)*

### `admitsRun(o)`

Pure. Whether a run reserving `bytes` may start: at once when nothing runs and no run asked before it; else when what runs take, its reservation and the reservation of the run that has waited longest fit the share runs have, so a large run is not passed over forever; and when it has waited past the box's bound with no run ahead of it.

*Takes `o` (`{ held: number; total: number; bytes: number; running: numb…`); returns `boolean`.*

Returns true when the o's ahead is missing and the o's running is 0 or `o.overdue`, otherwise returns whether `o.held + o.bytes + (o.ahead ?? 0)` is at most the o's total.

*Source: [project.ts:272–275](../../../../../packages/vibestack/src/remote/project.ts#L272-L275)*

### `heldByRuns(runs, sliceHolds)`

Pure. What runs take of the share they have between them: each run what it reserved or what it holds, whichever is more, since a run that grew past its reservation cannot give that back to a newcomer; and never less than the slice they all sit in holds, setups and what no reservation names included.

*Takes `runs` (`readonly { readonly reserved: number; readonly holds: numbe…`) and `sliceHolds` (`number`); returns `number`.*

Delegates to `Math.max(sliceHolds, runs.reduce((sum, run) => sum + Math.max(run.reserved, run.holds),…`.

*Source: [project.ts:282–284](../../../../../packages/vibestack/src/remote/project.ts#L282-L284)*

### `SHIMMED`

*Returns `readonly ["pnpm", "npx", "pnpx", "vsr"]`.*

Sets the shimmed (`SHIMMED`) to `["pnpm", "npx", "pnpx", "vsr"]`.

*Source: [project.ts:286](../../../../../packages/vibestack/src/remote/project.ts#L286)*

### `isRunnerCommand(name)`

*Takes `name` (`string | undefined`); returns `boolean`.*

Delegates to `RUNNER_COMMANDS.some((command) => command === name)`.

*Source: [project.ts:292](../../../../../packages/vibestack/src/remote/project.ts#L292)*

### `pnpmSubcommand(args)`

The first positional argument of a pnpm command line.

*Takes `args` (`readonly string[]`); returns `{ name: string | null; index: number; }`.*

- For let i = 0; i < args.length; i++:
  - Sets the argument to the entry for the i in args.
  - When the pnpm value flags (`PNPM_VALUE_FLAGS`) already contains the argument:
    - Increments the i.
    - Skips to the next iteration.
  - Returns `{ name: arg, index: i }` if the argument is "-v" or the argument is "--version" or the argument is "-h" or the argument is "--help".
  - Returns `{ name: arg, index: i }` if `!(arg.startsWith("-"))`.
- Returns `{ name: null, index: -1 }`.

*Source: [project.ts:311–320](../../../../../packages/vibestack/src/remote/project.ts#L311-L320)*

### `pnpmScript(args)`

The script a pnpm command line runs, by name or through `run`, and its position.

*Takes `args` (`readonly string[]`); returns `{ name: string | null; index: number; }`.*

Calls `pnpmSubcommand(args)` (The first positional argument of a pnpm command line.), returns the command if the command's name is neither "run" nor "run-script", calls `pnpmSubcommand(args.slice(command.index + 1))` (The first positional argument of a pnpm command line.), and returns `{ name: script.name, index: command.index + 1 + script.index }`.

*Source: [project.ts:323–328](../../../../../packages/vibestack/src/remote/project.ts#L323-L328)*

### `afterEnv(args)`

The command line `env [options] [NAME=value]... command...` runs; `-S "a b"` splits its value into words of it.

*Takes `args` (`readonly string[]`); returns `readonly string[]`.*

- For let i = 0; i < args.length; i++:
  - Sets the argument to the entry for the i in args.
  - If the argument is "-S" or the argument is "--split-string", delegates to `afterEnv([...(args[i + 1] ?? "").split(/\s+/).filter(Boolean), ...args.slice(i + 2)])` (The command line `env [options] [NAME=value]... command...` runs; `-S "a b"` splits its value into words of it.).
  - If the argument starts with "--split-string=", delegates to `afterEnv([...arg.slice(15).split(/\s+/).filter(Boolean), ...args.slice(i + 1)])` (The command line `env [options] [NAME=value]... command...` runs; `-S "a b"` splits its value into words of it.).
  - When the environment value flags (`ENV_VALUE_FLAGS`) already contains the argument:
    - Increments the i.
  - Otherwise:
    - When the argument is "--":
      - Delegates to `args.slice(i + 1)`.
    - Otherwise:
      - If the argument does not start with "-" and `!/^[A-Za-z_][A-Za-z0-9_]*=/.test(arg)`, delegates to `args.slice(i)`.
- Returns an empty list.

*Source: [project.ts:334–344](../../../../../packages/vibestack/src/remote/project.ts#L334-L344)*

### `programScript(argv)`

The name of a program's command line, through `env` and into the shimmed tools it runs: `env -u X pnpm verify` is `verify`.

*Takes `argv` (`readonly string[]`); returns `string | null`.*

Calls `argv[0]?.split("/").at(-1)`, if the name is "env", delegates to `programScript(afterEnv(argv.slice(1)))` (The name of a program's command line, through `env` and into the shimmed tools it runs: `env -u X pnpm verify` is `verify`.), and returns `pnpmScript(argv.slice(1)).name` when the name is "npm", otherwise returns `SHIMMED.some((tool) => tool === name) ? scriptOf(name as Tool, argv.slice(1)) : name ?? n…`.

*Source: [project.ts:347–352](../../../../../packages/vibestack/src/remote/project.ts#L347-L352)*

### `scriptOf(tool, args)`

The name `commands` overrides are looked up by.

*Takes `tool` (`Tool`) and `args` (`readonly string[]`); returns `string | null`.*

- If the tool is "vsr", delegates to `programScript(args)` (The name of a program's command line, through `env` and into the shimmed tools it runs: `env -u X pnpm verify` is `verify`.).
- Returns `args.find((arg) => !arg.startsWith("-")) ?? null` if the tool is not "pnpm".
- Calls `pnpmSubcommand(args)` (The first positional argument of a pnpm command line.).
- When the name is "exec" or the name is "dlx":
  - Calls `args.slice(index + 1)`.
  - Finds the position in the rest where the argument does not start with "-".
  - Returns whether the program is below `0 ? null : programScript(rest.slice(program))`.
- Returns `pnpmScript(args).name`.

*Source: [project.ts:355–365](../../../../../packages/vibestack/src/remote/project.ts#L355-L365)*

### `route(tool, args, needsFor)`

Pure. Decides where one shimmed invocation runs, given the project's requirements lookup.

*Takes `tool` (`Tool`), `args` (`readonly string[]`), and `needsFor` (`(script: string | null) => Requirements`); returns `Route`.*

- When the tool is "pnpm":
  - Calls `pnpmSubcommand(args)` (The first positional argument of a pnpm command line.).
  - Returns `{ where: "local" }` if the name is not set or the pnpm local (`PNPM_LOCAL`) already contains the name.
  - Calls `pnpmScript(args)` (The script a pnpm command line runs, by name or through `run`, and its position.).
  - Returns `{ where: "local" }` if `LOCAL_SCRIPTS.has(`${script.name} ${pnpmSubcommand(args.slice(script.index + 1)).name}`)`.
- Returns `{ where: "runner", command: "help", args: [] }` if the tool is "vsr" and the arguments is empty or the first item in the arguments is "--help" or the first item in the arguments is "-h".
- Returns `{ where: "runner", command: args[0], args: args.slice(1) }` if the tool is "vsr" and `isRunnerCommand(args[0])`.
- Returns `{ where: "local" }` if `args.some((arg, i) => /(?:^|\/)(?:vibestack|spec)(?:\.ts|\.js)?$/.test(arg) && LOCAL_COMMANDS.has(args[i + 1] ?? ""))`.
- Calls `scriptOf(tool, args)` (The name `commands` overrides are looked up by.).
- Returns `{ where: "local" }` if `needsFor(script).local`.
- Sets the argv to `["pnpm", "dlx", ...args]` when the tool is "pnpx", otherwise whether the tool is `"vsr" ? [...args] : [tool, ..…`.
- Returns `{ where: "remote", argv, script }`.

*Source: [project.ts:368–383](../../../../../packages/vibestack/src/remote/project.ts#L368-L383)*
