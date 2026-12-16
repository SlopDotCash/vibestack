# project.ts

*Source: [packages/vibestack/src/remote/project.ts](../../../../../packages/vibestack/src/remote/project.ts) · TypeScript · rev `73cbb07833b1`*

## Overview

```mermaid
flowchart LR
    isLimit["isLimit"]
    LIMITS["LIMITS"]
    parseRemoteProject["parseRemoteProject"]
    positive["positive"]
    strings["strings"]
    relativeGlob["relativeGlob"]
    BOX_NODE["BOX_NODE"]
    requirementsFor["requirementsFor"]
    DEFAULTS["DEFAULTS"]
    isOutput["isOutput"]
    matches["matches"]
    boxRequirements["boxRequirements"]
    isRunnerCommand["isRunnerCommand"]
    pnpmScript["pnpmScript"]
    pnpmSubcommand["pnpmSubcommand"]
    programScript["programScript"]
    afterEnv["afterEnv"]
    scriptOf["scriptOf"]
    route["route"]
    isLimit --> LIMITS
    parseRemoteProject --> LIMITS
    parseRemoteProject --> positive
    parseRemoteProject --> strings
    parseRemoteProject --> relativeGlob
    parseRemoteProject --> BOX_NODE
    requirementsFor --> DEFAULTS
    isOutput --> matches
    boxRequirements --> requirementsFor
    isRunnerCommand --> matches
    pnpmScript --> pnpmSubcommand
    programScript --> afterEnv
    scriptOf --> programScript
    scriptOf --> pnpmSubcommand
    route --> pnpmSubcommand
    route --> pnpmScript
    route --> scriptOf
```

## Data Shapes & Contracts

### `CommandOverride` *(Data Shape)* · [project.ts:7–17](../../../../../packages/vibestack/src/remote/project.ts#L7-L17)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **memoryGb** | number | optional |
| **cpus** | number | optional |
| **watch** | yes/no flag | optional |
| **local** | yes/no flag | optional |
| **timeoutMinutes** | number | optional |
| **stallMinutes** | number | optional |

### `RemoteProject` *(Data Shape)* · [project.ts:19–50](../../../../../packages/vibestack/src/remote/project.ts#L19-L50)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **memoryGb** | number | optional |
| **cpus** | number | optional |
| **commands** | map from text to `CommandOverride` | optional |
| **include** | list of text | optional |
| **outputs** | list of text | optional |
| **lazyOutputs** | list of text | optional |
| **env** | list of text | optional |
| **setup** | list of text | optional |
| **setupInputs** | list of text | optional |
| **provision** | list of text | optional |
| **provisionInputs** | list of text | optional |
| **start** | list of text | optional |
| **timeoutMinutes** | number | optional |
| **stallMinutes** | number | optional |
| **detachHours** | number | optional |
| **node** | text | optional |

### `Requirements` *(Data Shape)* · [project.ts:52–78](../../../../../packages/vibestack/src/remote/project.ts#L52-L78)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **memoryBytes** | number | required, read-only |
| **reserveBytes** | number | required, read-only |
| **setupMemoryBytes** | number | required, read-only |
| **cpus** | number | required, read-only |
| **watch** | yes/no flag | required, read-only |
| **local** | yes/no flag | required, read-only |
| **lifetime** | `Lifetime` | required, read-only |
| **include** | list of text | required, read-only |
| **outputs** | list of text | required, read-only |
| **lazyOutputs** | list of text | required, read-only |
| **envNames** | list of text | required, read-only |
| **envValues** | `Readonly<Record<string, string>>` | required, read-only |
| **setup** | list of text | required, read-only |
| **setupInputs** | list of text | required, read-only |
| **provision** | list of text | required, read-only |
| **provisionInputs** | list of text | required, read-only |
| **start** | list of text | required, read-only |
| **node** | text | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Tool`** | type | `(typeof SHIMMED)[number]` | [project.ts:287](../../../../../packages/vibestack/src/remote/project.ts#L287) |
| **`RunnerCommand`** | type | `(typeof RUNNER_COMMANDS)[number]` | [project.ts:291](../../../../../packages/vibestack/src/remote/project.ts#L291) |
| **`Route`** | type | `{ readonly where: "local" } \| { readonly where: "runner"; readonly command: RunnerCommand; readonly args: readonly st… \| { readonly where: "remote"; readonly argv: readonly string[]; readonly script: string \|…` | [project.ts:294–297](../../../../../packages/vibestack/src/remote/project.ts#L294-L297) |

## Behavior

### `DEFAULTS`

| Key | Value |
| :--- | :--- |
| `memoryGb` | 6 |
| `cpus` | 4 |
| `include` | ["**/.env", "**/.env.*", "**/.dev.vars", "**/.dev.vars.*"] |
| `outputs` | ["gen/**", "**/gen/**"] |
| `lazyOutputs` | ["gen/traces/**", "**/gen/traces/**"] |
| `setup` | ["pnpm install --frozen-lockfile --prefer-offline"] |
| `setupInputs` | ["pnpm-lock.yaml", "pnpm-workspace.yaml", "package.json", ".npmrc",… |
| `provisionInputs` | ["**/vibestack/src/doctor.ts"] |
| `timeoutMinutes` | 1440 |
| `stallMinutes` | 45 |
| `detachHours` | 12 |

*Source: [project.ts:80–93](../../../../../packages/vibestack/src/remote/project.ts#L80-L93)*

### `BOX_NODE`

The box's Node unless the project names one: exact, so every box of a repository computes the same cache keys.

*Returns `"26.13.1"`.*

Sets the box node (`BOX_NODE`) to "26.13.1".

*Source: [project.ts:96](../../../../../packages/vibestack/src/remote/project.ts#L96)*

### `isRecord(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [project.ts:102](../../../../../packages/vibestack/src/remote/project.ts#L102)*

### `KEYS`

The keys of `remote` in vibestack.json.

*Returns set of text.*

Sets the keys (`KEYS`) to `new Set(["memoryGb", "cpus", "commands", "include", "outputs", "lazyOutputs", "env"…`.

*Source: [project.ts:104](../../../../../packages/vibestack/src/remote/project.ts#L104)*

### `LIMITS`

The numbers a project sets, for every command or for one, and the most each may be.

| Key | Value |
| :--- | :--- |
| `memoryGb` | 4096 |
| `cpus` | 512 |
| `timeoutMinutes` | 7 * 24 * 60 |
| `stallMinutes` | 7 * 24 * 60 |

*Source: [project.ts:106](../../../../../packages/vibestack/src/remote/project.ts#L106)*

### `isLimit(key)`

*Takes `key` (text); returns yes/no flag.*

Delegates to `Object.hasOwn(LIMITS, key)`.

*Source: [project.ts:107](../../../../../packages/vibestack/src/remote/project.ts#L107)*

### `positive(value, field, source, max)`

*Takes `value`, `field` (text), `source` (text), and `max` (number); returns number.*

Throws an error (`${source}.${field} must be a number between 0 and ${max}`) if the value is not a number or the value is not finite or the value is at most 0 or the value exceeds the maximum, then returns the value.

*Source: [project.ts:111–114](../../../../../packages/vibestack/src/remote/project.ts#L111-L114)*

### `strings(value, field, source, check?)`

*Takes `value`, `field` (text), `source` (text), and optional `check` (function returning yes/no flag); returns list of text.*

Throws an error if the value is not an array or `!value.every((item) => typeof item === "string" && item.length > 0 && (!check || check(item)))`, then returns the value.

*Source: [project.ts:116–121](../../../../../packages/vibestack/src/remote/project.ts#L116-L121)*

### `relativeGlob(item)`

*Takes `item` (text); returns yes/no flag.*

Returns whether the item does not start with "/" and `!item.split("/").includes("..")`.

*Source: [project.ts:123](../../../../../packages/vibestack/src/remote/project.ts#L123)*

### `parseRemoteProject(raw, source, mode)`

"strict" rejects unknown keys (the repo's own config check); "lenient" ignores them (the machine-installed client reading an older or newer branch).

*Takes `raw`, `source` (text), and `mode` ("strict" or "lenient"); returns `RemoteProject`.*

```mermaid
flowchart TD
    s1(["parseRemoteProject"])
    s2{"the raw is not a record?"}
    s1 --> s2
    s3["Fail: an error (${source} must be an object)"]
    s2 -- "Yes" --> s3
    s4["Set out"]
    s2 --> s4
    s5["For each [key, value] in Object.entries(raw)"]
    s4 --> s5
    s6(["Return out"])
    s5 --> s6
```

- Throws an error (`${source} must be an object`) if the raw is not a record.
- Sets the out to an empty object.
- Walks through each entry (`key` and `value`) in `Object.entries(raw)`:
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
      - Throws an error (`${source}.commands must map script names to overrides`) if the value is not a record.
      - Updates `out.commands = {}`.
      - Walks through each entry (`name` and `override`) in `Object.entries(value)`:
        - Throws an error (`${source}.commands.${name} must be an object`) if the override is not a record.
        - Sets the parsed to an empty object.
        - Walks through each entry (`field` and `item`) in `Object.entries(override)`:
          - When the field is "watch" or the field is "local":
            - Throws an error (`${source}.commands.${name}.${field} must be true or false`) if the item is not a boolean.
            - Updates `parsed[field] = item`.
          - Otherwise:
            - When the field is a limit:
              - Updates `parsed[field] = positive(item, `commands.${name}.${field}`, source, LIMITS[…`.
            - Otherwise:
              - Throws an error (`${source}.commands.${name}: unknown key "${field}"`) if the mode is "strict".
        - Updates `out.commands[name] = parsed`.
      - Exits the loop.
- Returns the out.

*Source: [project.ts:129–167](../../../../../packages/vibestack/src/remote/project.ts#L129-L167)*

### `requirementsFor(layers, script)`

Later layers win. `script` is the pnpm script or subcommand, or null.

*Takes `layers` (list of `RemoteProject`) and `script` (text or none); returns `Requirements`.*

- Calls `Object.assign({}, ...layers)`.
- Transforms each item of the layers.
- Calls `Object.assign({}, ...overrides)`.
- Calls `Math.round((override.memoryGb ?? merged.memoryGb ?? DEFAULTS.memoryGb) * GB)`.
- Sets the watch to the override's watch (falling back to whether the script is set and `WATCHED.test(script)`).
- Transforms each item of `(merged.env ?? [])`.
- Sets the command names to `new Set(layers.flatMap((layer) => Object.keys(layer.commands ?? {})))`.
- Transforms each item of `[...commandNames]`.
- Takes the larger of `merged.memoryGb ?? DEFAULTS.memoryGb` and `...mergedCommands.flatMap((command) => (command…`.
- Returns `{ memoryBytes, setupMemoryBytes: Math.max(memoryBytes, Math.round(largestGb * GB)), // Mo…`.

*Source: [project.ts:170–207](../../../../../packages/vibestack/src/remote/project.ts#L170-L207)*

### `matches(globs, file)`

*Takes `globs` (list of text) and `file` (text); returns yes/no flag.*

Checks whether any item in the globs satisfies `path.matchesGlob(file, glob)`.

*Source: [project.ts:209](../../../../../packages/vibestack/src/remote/project.ts#L209)*

### `isOutput(needs, file)`

Pure. Whether the laptop never sends `file` and only takes it back: an ignored file among `outputs`.

*Takes `needs` (`Pick<Requirements, "outputs">`) and `file` (text); returns yes/no flag.*

Delegates to `matches(needs.outputs, file)`.

*Source: [project.ts:212](../../../../../packages/vibestack/src/remote/project.ts#L212)*

### `returnsToLaptop(needs, file)`

Pure. Whether a file a run left on the box comes back to the laptop when the run ends: every file but a lazy output, which stays on the box until `vsr pull` asks for it. The box's result tree and the state it takes the laptop to hold are both built with it.

*Takes `needs` (`Pick<Requirements, "lazyOutputs">`) and `file` (text); returns yes/no flag.*

Returns `!matches(needs.lazyOutputs, file)`.

*Source: [project.ts:219](../../../../../packages/vibestack/src/remote/project.ts#L219)*

### `boxRequirements(layers)`

The box this project needs: room for its largest remote command, so the box is sized once, not per command.

*Takes `layers` (list of `RemoteProject`); returns `{ memoryBytes: number; cpus: number; }`.*

Calls `Object.assign({}, ...layers)`, sets the names to `new Set(layers.flatMap((layer) => Object.keys(layer.commands ?? {})))`, filters `[...names].map((name) => requirementsFor(layers, name))` to items where its local is missing, and returns `{ memoryBytes: Math.max(Math.round((merged.memoryGb ?? DEFAULTS.memoryGb) * GB), ...needs…`.

*Source: [project.ts:222–230](../../../../../packages/vibestack/src/remote/project.ts#L222-L230)*

### `BOX_SHARE`

The share of a box's memory its runs may use together: the rest is the system's, and what a run's own limit grows into.

*Returns `0.9`.*

Sets the box share (`BOX_SHARE`) to 0.9.

*Source: [project.ts:233](../../../../../packages/vibestack/src/remote/project.ts#L233)*

### `spareLimit(asked, ceiling, othersReserved)`

Pure. The memory limit a run starts with: what the box can spare it, its ceiling less what the other runs reserved, and never less than the limit its command asked for (capped at the ceiling). A run alone on a box grows into all of it, on a bigger box into more; the reservation, not the limit, is what keeps runs from crowding each other.

*Takes `asked` (number), `ceiling` (number), and `othersReserved` (number); returns number.*

Takes the larger of `Math.min(asked, ceiling)` and `ceiling - othersReserved`.

*Source: [project.ts:240–242](../../../../../packages/vibestack/src/remote/project.ts#L240-L242)*

### `workingSet(current, stat)`

Pure. What a cgroup holds that the kernel cannot take back: memory.current less its page cache, shared memory kept.

*Takes `current` (number) and `stat` (text); returns number.*

- Helper **`field(name)`** — Parses `new RegExp(`^${name} (\\d+)$`, "m").exec(stat)?.[1] ?? 0` as a number.
- Takes the larger of `0` and `current - field("file") + field("shmem")`.

*Source: [project.ts:245–248](../../../../../packages/vibestack/src/remote/project.ts#L245-L248)*

### `oomAdvice(o)`

Pure. What to say when the kernel killed a process of `command` for memory. A kill from the slice (the runs together filled what they share, this one under its own limit) asks nothing of the command. One at a limit near all a run may have on the box (85% of it, beside the 90% runs share) means it used the whole box, so it must run fewer things at once: no larger reservation or plan helps. One at any smaller limit means other runs held the rest, so a larger reservation makes it wait until that much is free.

*Takes `o` (`{ command: string; cause?: "limit" | "slice"; limitBytes: n…`); returns text.*

- Helper **`gb(bytes)`** — Delegates to `(bytes / 1024 ** 3).toFixed(1)`.
- Returns ``out of memory: the runs on this box together filled the memory they share (${gb(o.boxByt…` when the o's cause is "slice", otherwise returns whether the o's limit bytes is at least `0.85 * o.boxBytes ? `out of memory: ${o.command} used all ${gb(o.limitByt…`.

*Source: [project.ts:257–265](../../../../../packages/vibestack/src/remote/project.ts#L257-L265)*

### `admitsRun(o)`

Pure. Whether a run reserving `bytes` may start: at once when nothing runs and no run asked before it; else when what runs take, its reservation and the reservation of the run that has waited longest fit the share runs have, so a large run is not passed over forever; and when it has waited past the box's bound with no run ahead of it.

*Takes `o` (`{ held: number; total: number; bytes: number; running: numb…`); returns yes/no flag.*

Returns true when the o's ahead is missing and the o's running is 0 or `o.overdue`, otherwise returns whether `o.held + o.bytes + (o.ahead ?? 0)` is at most the o's total.

*Source: [project.ts:272–275](../../../../../packages/vibestack/src/remote/project.ts#L272-L275)*

### `heldByRuns(runs, sliceHolds)`

Pure. What runs take of the share they have between them: each run what it reserved or what it holds, whichever is more, since a run that grew past its reservation cannot give that back to a newcomer; and never less than the slice they all sit in holds, setups and what no reservation names included.

*Takes `runs` (`{ readonly reserved: number; readonly holds: numbe…`) and `sliceHolds` (number); returns number.*

Takes the larger of `sliceHolds` and `runs.reduce((sum, run) => sum + Math.max(run.re…`.

*Source: [project.ts:282–284](../../../../../packages/vibestack/src/remote/project.ts#L282-L284)*

### `SHIMMED`

*Returns `["pnpm", "npx", "pnpx", "vsr"]`.*

Sets the shimmed (`SHIMMED`) to `["pnpm", "npx", "pnpx", "vsr"]`.

*Source: [project.ts:286](../../../../../packages/vibestack/src/remote/project.ts#L286)*

### `isRunnerCommand(name)`

*Takes `name` (optional text); returns yes/no flag.*

Checks whether any item in the runner commands (`RUNNER_COMMANDS`) satisfies the command is the name.

*Source: [project.ts:292](../../../../../packages/vibestack/src/remote/project.ts#L292)*

### `pnpmSubcommand(args)`

The first positional argument of a pnpm command line.

*Takes `args` (list of text); returns `{ name: string | null; index: number; }`.*

- For let i = 0; i < args.length; i++:
  - Sets the argument to the entry for `i` in args.
  - When the pnpm value flags (`PNPM_VALUE_FLAGS`) already contains the argument:
    - Increments `i`.
    - Skips to the next iteration.
  - Returns `{ name: arg, index: i }` if the argument is "-v" or the argument is "--version" or the argument is "-h" or the argument is "--help".
  - Returns `{ name: arg, index: i }` if `!(arg.startsWith("-"))`.
- Returns `{ name: null, index: -1 }`.

*Source: [project.ts:311–320](../../../../../packages/vibestack/src/remote/project.ts#L311-L320)*

### `pnpmScript(args)`

The script a pnpm command line runs, by name or through `run`, and its position.

*Takes `args` (list of text); returns `{ name: string | null; index: number; }`.*

Calls `pnpmSubcommand(args)` (The first positional argument of a pnpm command line.), returns the command if the command's name is neither "run" nor "run-script", calls `pnpmSubcommand(args.slice(command.index + 1))` (The first positional argument of a pnpm command line.), and returns an object containing `name` and `index`.

*Source: [project.ts:323–328](../../../../../packages/vibestack/src/remote/project.ts#L323-L328)*

### `afterEnv(args)`

The command line `env [options] [NAME=value]... command...` runs; `-S "a b"` splits its value into words of it.

*Takes `args` (list of text); returns list of text.*

- For let i = 0; i < args.length; i++:
  - Sets the argument to the entry for `i` in args.
  - If the argument is "-S" or the argument is "--split-string", delegates to `afterEnv([...(args[i + 1] ?? "").split(/\s+/).filter(Boolean), ...args.slice(i + 2)])` (The command line `env [options] [NAME=value]... command...` runs; `-S "a b"` splits its value into words of it.).
  - If the argument starts with "--split-string=", delegates to `afterEnv([...arg.slice(15).split(/\s+/).filter(Boolean), ...args.slice(i + 1)])` (The command line `env [options] [NAME=value]... command...` runs; `-S "a b"` splits its value into words of it.).
  - When the environment value flags (`ENV_VALUE_FLAGS`) already contains the argument:
    - Increments `i`.
  - Otherwise:
    - When the argument is "--":
      - Delegates to `args.slice(i + 1)`.
    - Otherwise:
      - If the argument does not start with "-" and `!/^[A-Za-z_][A-Za-z0-9_]*=/.test(arg)`, delegates to `args.slice(i)`.
- Returns an empty list.

*Source: [project.ts:334–344](../../../../../packages/vibestack/src/remote/project.ts#L334-L344)*

### `programScript(argv)`

The name of a program's command line, through `env` and into the shimmed tools it runs: `env -u X pnpm verify` is `verify`.

*Takes `argv` (list of text); returns text or none.*

Calls `argv[0]?.split("/").at(-1)`, if the name is "env", delegates to `programScript(afterEnv(argv.slice(1)))` (The name of a program's command line, through `env` and into the shimmed tools it runs: `env -u X pnpm verify` is `verify`.), and returns `pnpmScript(argv.slice(1)).name` when the name is "npm", otherwise returns `SHIMMED.some((tool) => tool === name) ? scriptOf(name as Tool, argv.slice(1)) : name` (falling back to `n…`).

*Source: [project.ts:347–352](../../../../../packages/vibestack/src/remote/project.ts#L347-L352)*

### `scriptOf(tool, args)`

The name `commands` overrides are looked up by.

*Takes `tool` (`Tool`) and `args` (list of text); returns text or none.*

```mermaid
flowchart TD
    s1(["scriptOf"])
    s2{"the tool is vsr?"}
    s1 --> s2
    s3["programScript(args)"]
    s2 -- "Yes" --> s3
    s4{"the tool is not pnpm?"}
    s2 --> s4
    s5["Return args.find((arg) = !arg.startsWith(-)…"]
    s4 -- "Yes" --> s5
    s6["pnpmSubcommand(args)"]
    s4 --> s6
    s7{"the name is exec or the name is dlx?"}
    s6 --> s7
    s8["args.slice(index + 1)"]
    s7 -- "Yes" --> s8
    s9(["Return pnpmScript(args).name"])
    s7 --> s9
```

- If the tool is "vsr", delegates to `programScript(args)` (The name of a program's command line, through `env` and into the shimmed tools it runs: `env -u X pnpm verify` is `verify`.).
- Returns `args.find((arg) => !arg.startsWith("-"))` (falling back to nothing (`null`)) if the tool is not "pnpm".
- Calls `pnpmSubcommand(args)` (The first positional argument of a pnpm command line.).
- When the name is "exec" or the name is "dlx":
  - Calls `args.slice(index + 1)`.
  - Finds the position in the rest where the argument does not start with "-".
  - Returns whether the program is below `0 ? null : programScript(rest.slice(program))`.
- Returns `pnpmScript(args).name`.

*Source: [project.ts:355–365](../../../../../packages/vibestack/src/remote/project.ts#L355-L365)*

### `route(tool, args, needsFor)`

Pure. Decides where one shimmed invocation runs, given the project's requirements lookup.

*Takes `tool` (`Tool`), `args` (list of text), and `needsFor` (function returning `Requirements`); returns `Route`.*

```mermaid
flowchart TD
    s1(["route"])
    s2{"the tool is pnpm?"}
    s1 --> s2
    s3["pnpmSubcommand(args)"]
    s2 -- "Yes" --> s3
    s4{"the tool is vsr and the arguments is empty …?"}
    s2 --> s4
    s5["Return { where: runner, command: help, args…"]
    s4 -- "Yes" --> s5
    s6{"the tool is vsr and the first item in the a…?"}
    s4 --> s6
    s7["Return { where: runner, command: args[0], a…"]
    s6 -- "Yes" --> s7
    s8{"args.some((arg, i) = /(?:^/\/)(?:vibestack/…?"}
    s6 --> s8
    s9["Return { where: local }"]
    s8 -- "Yes" --> s9
    s10["scriptOf(tool, args)"]
    s8 --> s10
    s11{"needsFor(script).local?"}
    s10 --> s11
    s12["Return { where: local }"]
    s11 -- "Yes" --> s12
    s13["Set argv"]
    s11 --> s13
    s14(["Return { where: remote, argv, script }"])
    s13 --> s14
```

- When the tool is "pnpm":
  - Calls `pnpmSubcommand(args)` (The first positional argument of a pnpm command line.).
  - Returns `{ where: "local" }` if the name is not set or the pnpm local (`PNPM_LOCAL`) already contains the name.
  - Calls `pnpmScript(args)` (The script a pnpm command line runs, by name or through `run`, and its position.).
  - Returns `{ where: "local" }` if `LOCAL_SCRIPTS.has(`${script.name} ${pnpmSubcommand(args.slice(script.index + 1)).name}`)`.
- Returns `{ where: "runner", command: "help", args: [] }` if the tool is "vsr" and the arguments is empty or the first item in the arguments is "--help" or the first item in the arguments is "-h".
- Returns an object containing `where`, `command`, and `args` if the tool is "vsr" and the first item in the arguments is a runner command.
- Returns `{ where: "local" }` if `args.some((arg, i) => /(?:^|\/)(?:vibestack|spec)(?:\.ts|\.js)?$/.test(arg) && LOCAL_COMMANDS.has(args[i + 1] ?? ""))`.
- Calls `scriptOf(tool, args)` (The name `commands` overrides are looked up by.).
- Returns `{ where: "local" }` if `needsFor(script).local`.
- Sets the argv to `["pnpm", "dlx", ...args]` when the tool is "pnpx", otherwise whether the tool is `"vsr" ? [...args] : [tool, ..…`.
- Returns `{ where: "remote", argv, script }`.

*Source: [project.ts:368–383](../../../../../packages/vibestack/src/remote/project.ts#L368-L383)*
