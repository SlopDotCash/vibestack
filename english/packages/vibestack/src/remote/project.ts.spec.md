# Module Specification: `project.ts`

- **Source:** `packages/vibestack/src/remote/project.ts` (TypeScript, rev `73cbb07833b1`)
- **Coverage:** 45 explained · 0 partial · 0 opaque (45 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `CommandOverride` | `memoryGb?: number`, `cpus?: number`, `watch?: boolean`, `local?: boolean`, `timeoutMinutes?: number`, `stallMinutes?: number` | `project.ts:L7-L17` |
| export interface | `RemoteProject` | `memoryGb?: number`, `cpus?: number`, `commands?: Record<string, CommandOverride>`, `include?: string[]`, `outputs?: string[]`, `lazyOutputs?: string[]`, `env?: string[]`, `setup?: string[]`, `setupInputs?: string[]`, `provision?: string[]`, `provisionInputs?: string[]`, `start?: string[]`, `timeoutMinutes?: number`, `stallMinutes?: number`, `detachHours?: number`, `node?: string` | `project.ts:L19-L50` |
| export interface | `Requirements` | readonly `memoryBytes: number`, readonly `reserveBytes: number`, readonly `setupMemoryBytes: number`, readonly `cpus: number`, readonly `watch: boolean`, readonly `local: boolean`, readonly `lifetime: Lifetime`, readonly `include: readonly string[]`, readonly `outputs: readonly string[]`, readonly `lazyOutputs: readonly string[]`, readonly `envNames: readonly string[]`, readonly `envValues: Readonly<Record<string, string>>`, readonly `setup: readonly string[]`, readonly `setupInputs: readonly string[]`, readonly `provision: readonly string[]`, readonly `provisionInputs: readonly string[]`, readonly `start: readonly string[]`, readonly `node: string` | `project.ts:L52-L78` |
| export type | `Tool` | (typeof SHIMMED)[number] | `project.ts:L287` |
| type | `RunnerCommand` | (typeof RUNNER_COMMANDS)[number] | `project.ts:L291` |
| export type | `Route` | \| { readonly where: "local" } \| { readonly where: "runner"; readonly command: RunnerCommand; readonly args: readonly st… | `project.ts:L294-L297` |

## Behaviors

### `DEFAULTS` (exported value)

- **Contract (declared/inferred):** Returns `{ readonly memoryGb: 6; readonly cpus: 4; readonly include: readonly ["**/.env", "**/.env.*", "**/.dev.vars", "**/.dev.vars.*"]; readonly outputs: readonly ["gen/**", "**/gen/**"]…`

**Execution sequence:**
1. Sets `DEFAULTS` to `{ memoryGb: 6, cpus: 4, include: ["**/.env", "**/.env.*", "**/.dev.vars", "**/.dev.…`.

<details>
<summary>Details & Provenance (`project.ts:L80-L93`, status: explained)</summary>

- Raw return type: `{ readonly memoryGb: 6; readonly cpus: 4; readonly include: readonly ["**/.env", "**/.env.*", "**/.dev.vars", "**/.dev.vars.*"]; readonly outputs: readonly ["gen/**", "**/gen/**"]…`
- Source span: `packages/vibestack/src/remote/project.ts:80-93` (offsets `3701..4303`, hash `bc7a9db6f01b`)

</details>

### `BOX_NODE` (exported value)

- **Author intent (jsdoc):** The box's Node unless the project names one: exact, so every box of a repository computes the same cache keys.
- **Contract (declared/inferred):** Returns `"26.13.1"`

**Execution sequence:**
1. Sets `BOX_NODE` to `"26.13.1"`.

<details>
<summary>Details & Provenance (`project.ts:L96`, status: explained)</summary>

- Raw return type: `"26.13.1"`
- Source span: `packages/vibestack/src/remote/project.ts:96-96` (offsets `4423..4457`, hash `ff78a89afb87`)

</details>

### `isRecord` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`project.ts:L102`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/project.ts:102-102` (offsets `4606..4746`, hash `dab8b865f3b9`)

</details>

### `KEYS` (exported value)

- **Author intent (jsdoc):** The keys of `remote` in vibestack.json.
- **Contract (declared/inferred):** Returns `Set<string>`

**Execution sequence:**
1. Sets `KEYS` to `new Set(["memoryGb", "cpus", "commands", "include", "outputs", "lazyOutputs", "env"…`.

<details>
<summary>Details & Provenance (`project.ts:L104`, status: explained)</summary>

- Raw return type: `Set<string>`
- Source span: `packages/vibestack/src/remote/project.ts:104-104` (offsets `4794..5022`, hash `0c02c6a45600`)

</details>

### `LIMITS` (exported value)

- **Author intent (jsdoc):** The numbers a project sets, for every command or for one, and the most each may be.
- **Contract (declared/inferred):** Returns `{ readonly memoryGb: 4096; readonly cpus: 512; readonly timeoutMinutes: number; readonly stallMinutes: number; }`

**Execution sequence:**
1. Sets `LIMITS` to `{ memoryGb: 4096, cpus: 512, timeoutMinutes: 7 * 24 * 60, stallMinutes: 7 * 24 * 60…`.

<details>
<summary>Details & Provenance (`project.ts:L106`, status: explained)</summary>

- Raw return type: `{ readonly memoryGb: 4096; readonly cpus: 512; readonly timeoutMinutes: number; readonly stallMinutes: number; }`
- Source span: `packages/vibestack/src/remote/project.ts:106-106` (offsets `5114..5231`, hash `1867eaba5b07`)

</details>

### `isLimit` (function)

- **Inputs:** `key: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `Object.hasOwn(LIMITS, key)`.

<details>
<summary>Details & Provenance (`project.ts:L107`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/project.ts:107-107` (offsets `5232..5320`, hash `91bc0198e171`)

</details>

### `positive` (function)

- **Inputs:** `value: unknown`, `field: string`, `source: string`, `max: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. **If** `typeof value !== "number" || !Number.isFinite(value) || value <= 0 || value > m…`:
   1. **Throws** `new Error(`${source}.${field} must be a number between 0 and ${max}`)`.
2. Returns `value`.

<details>
<summary>Details & Provenance (`project.ts:L111-L114`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/project.ts:111-114` (offsets `5424..5695`, hash `fdb2f17cddd1`)

</details>

### `strings` (function)

- **Inputs:** `value: unknown`, `field: string`, `source: string`, `check?: (item: string) => boolean`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `!Array.isArray(value) || !value.every((item) => typeof item === "string" && ite…`:
   1. **Throws** `new Error(`${source}.${field} must be a list of ${check ? "valid " : ""}non-emp…`.
2. Returns `value`.

<details>
<summary>Details & Provenance (`project.ts:L116-L121`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/project.ts:116-121` (offsets `5697..6073`, hash `eae090378937`)

</details>

### `relativeGlob` (function)

- **Inputs:** `item: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `!item.startsWith("/") && !item.split("/").includes("..")`.

<details>
<summary>Details & Provenance (`project.ts:L123`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/project.ts:123-123` (offsets `6075..6171`, hash `274527cdae6f`)

</details>

### `parseRemoteProject` (exported function)

- **Author intent (jsdoc):** "strict" rejects unknown keys (the repo's own config check); "lenient" ignores them (the machine-installed client reading an older or newer branch).
- **Inputs:** `raw: unknown`, `source: string`, `mode: "strict" | "lenient"`
- **Contract (declared/inferred):** Returns `RemoteProject`

**Execution sequence:**
1. **If** `!isRecord(raw)`:
   1. **Throws** `new Error(`${source} must be an object`)`.
2. Sets `out` to `{}`.
3. **Loops (for-of)** over `const [key, value] of Object.entries(raw)`:
   1. **If** `!KEYS.has(key)`:
      1. **If** `mode === "strict"`:
         1. **Throws** `new Error(`${source}: unknown key "${key}"`)`.
      2. **[Opaque expression]** `continue;` (`project.ts:L135`).
   2. **Matches** `key`:
      **When** `"memoryGb"`:
      **When** `"cpus"`:
      **When** `"timeoutMinutes"`:
      **When** `"stallMinutes"`:
         1. Mutates state: out[key] = positive(value, key, source, LIMITS[key]).
      **When** `"detachHours"`:
         1. Mutates state: out.detachHours = positive(value, key, source, 7 * 24).
      **When** `"include"`:
      **When** `"outputs"`:
      **When** `"lazyOutputs"`:
      **When** `"setupInputs"`:
      **When** `"provisionInputs"`:
         1. Mutates state: out[key] = strings(value, key, source, relativeGlob).
      **When** `"env"`:
         1. Mutates state: out.env = strings(value, key, source, (entry) => ENV_ENTRY.test(entry….
      **When** `"setup"`:
      **When** `"provision"`:
      **When** `"start"`:
         1. Mutates state: out[key] = strings(value, key, source).
      **When** `"node"`:
         1. **If** `typeof value !== "string" || !NODE_VERSION.test(value)`:
            1. **Throws** `new Error(`${source}.node must be an exact version such as "${BOX_NODE}"`)`.
         2. Mutates state: out.node = value.
      **When** `"commands"`:
         1. **If** `!isRecord(value)`:
            1. **Throws** `new Error(`${source}.commands must map script names to overrides`)`.
         2. Mutates state: out.commands = {}.
         3. **Loops (for-of)** over `const [name, override] of Object.entries(value)`:
            1. **If** `!isRecord(override)`:
               1. **Throws** `new Error(`${source}.commands.${name} must be an object`)`.
            2. Sets `parsed` to `{}`.
            3. **Loops (for-of)** over `const [field, item] of Object.entries(override)`:
               1. **If** `field === "watch" || field === "local"`:
                  1. **If** `typeof item !== "boolean"`:
                     1. **Throws** `new Error(`${source}.commands.${name}.${field} must be true or false`)`.
                  2. Mutates state: parsed[field] = item.
                  **Otherwise:**
                     1. **If** `isLimit(field)`:
                        1. Mutates state: parsed[field] = positive(item, `commands.${name}.${field}`, source, LIMITS[….
                        **Otherwise:**
                           1. **If** `mode === "strict"`:
                              1. **Throws** `new Error(`${source}.commands.${name}: unknown key "${field}"`)`.
            4. Mutates state: out.commands[name] = parsed.
         4. **[Opaque expression]** `break;` (`project.ts:L162`).
4. Returns `out`.

<details>
<summary>Details & Provenance (`project.ts:L129-L167`, status: explained)</summary>

- Raw return type: `RemoteProject`
- Source span: `packages/vibestack/src/remote/project.ts:129-167` (offsets `6336..8541`, hash `8c98eedc1580`)

</details>

### `requirementsFor` (exported function)

- **Author intent (jsdoc):** Later layers win. `script` is the pnpm script or subcommand, or null.
- **Inputs:** `layers: readonly RemoteProject[]`, `script: string | null`
- **Contract (declared/inferred):** Returns `Requirements`

**Execution sequence:**
1. Stores as `merged`: Calls `Object.assign({}, ...layers)`.
2. Stores as `overrides`: Calls `layers.map((layer) => ({ ...layer.commands?.["*"], ...(script ? layer.commands?.[script…`.
3. Stores as `override`: Calls `Object.assign({}, ...overrides)`.
4. Stores as `memoryBytes`: Calls `Math.round((override.memoryGb ?? merged.memoryGb ?? DEFAULTS.memoryGb) * GB)`.
5. Sets `watch` to `override.watch ?? (script !== null && WATCHED.test(script))`.
6. Stores as `env`: Calls `(merged.env ?? []).map((entry) => ENV_ENTRY.exec(entry)!)`.
7. Sets `commandNames` to `new Set(layers.flatMap((layer) => Object.keys(layer.commands ?? {})))`.
8. Stores as `mergedCommands`: Calls `[...commandNames].map((name) => Object.assign({}, ...layers.map((layer) => ({ ...layer.…`.
9. Stores as `largestGb`: Calls `Math.max(merged.memoryGb ?? DEFAULTS.memoryGb, ...mergedCommands.flatMap((command) => (…`.
10. Returns `{ memoryBytes, setupMemoryBytes: Math.max(memoryBytes, Math.round(largestGb * GB)), // Mo…`.

<details>
<summary>Details & Provenance (`project.ts:L170-L207`, status: explained)</summary>

- Raw return type: `Requirements`
- Source span: `packages/vibestack/src/remote/project.ts:170-207` (offsets `8620..11073`, hash `02d09d2e3139`)

</details>

### `matches` (function)

- **Inputs:** `globs: readonly string[]`, `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `globs.some((glob) => path.matchesGlob(file, glob))`.

<details>
<summary>Details & Provenance (`project.ts:L209`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/project.ts:209-209` (offsets `11075..11186`, hash `be7383fa29e6`)

</details>

### `isOutput` (exported function)

- **Author intent (jsdoc):** Pure. Whether the laptop never sends `file` and only takes it back: an ignored file among `outputs`.
- **Inputs:** `needs: Pick<Requirements, "outputs">`, `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `matches(needs.outputs, file)`.

<details>
<summary>Details & Provenance (`project.ts:L212`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/project.ts:212-212` (offsets `11296..11414`, hash `9e6d95f8e9c1`)

</details>

### `returnsToLaptop` (exported function)

- **Author intent (jsdoc):** Pure. Whether a file a run left on the box comes back to the laptop when the run ends: every file but a lazy output, which stays on the box until `vsr pull` asks for it. The box's result tree and the state it takes the laptop to hold are both built with it.
- **Inputs:** `needs: Pick<Requirements, "lazyOutputs">`, `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `!matches(needs.lazyOutputs, file)`.

<details>
<summary>Details & Provenance (`project.ts:L219`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/project.ts:219-219` (offsets `11691..11825`, hash `6e55f8596a06`)

</details>

### `boxRequirements` (exported function)

- **Author intent (jsdoc):** The box this project needs: room for its largest remote command, so the box is sized once, not per command.
- **Inputs:** `layers: readonly RemoteProject[]`
- **Contract (declared/inferred):** Returns `{ memoryBytes: number; cpus: number; }`

**Execution sequence:**
1. Stores as `merged`: Calls `Object.assign({}, ...layers)`.
2. Sets `names` to `new Set(layers.flatMap((layer) => Object.keys(layer.commands ?? {})))`.
3. Stores as `needs`: Calls `[...names].map((name) => requirementsFor(layers, name)).filter((need) => !need.local)`.
4. Returns `{ memoryBytes: Math.max(Math.round((merged.memoryGb ?? DEFAULTS.memoryGb) * GB), ...needs…`.

<details>
<summary>Details & Provenance (`project.ts:L222-L230`, status: explained)</summary>

- Raw return type: `{ memoryBytes: number; cpus: number; }`
- Source span: `packages/vibestack/src/remote/project.ts:222-230` (offsets `11942..12529`, hash `a88dc66bb3d3`)

</details>

### `BOX_SHARE` (exported value)

- **Author intent (jsdoc):** The share of a box's memory its runs may use together: the rest is the system's, and what a run's own limit grows into.
- **Contract (declared/inferred):** Returns `0.9`

**Execution sequence:**
1. Sets `BOX_SHARE` to `0.9`.

<details>
<summary>Details & Provenance (`project.ts:L233`, status: explained)</summary>

- Raw return type: `0.9`
- Source span: `packages/vibestack/src/remote/project.ts:233-233` (offsets `12658..12687`, hash `1729c778e2f9`)

</details>

### `spareLimit` (exported function)

- **Author intent (jsdoc):** Pure. The memory limit a run starts with: what the box can spare it, its ceiling less what the other runs reserved, and never less than the limit its command asked for (capped at the ceiling). A run alone on a box grows into all of it, on a bigger box into more; the reservation, not the limit, is what keeps runs from crowding each other.
- **Inputs:** `asked: number`, `ceiling: number`, `othersReserved: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `Math.max(Math.min(asked, ceiling), ceiling - othersReserved)`.

<details>
<summary>Details & Provenance (`project.ts:L240-L242`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/project.ts:240-242` (offsets `13046..13211`, hash `d577cbe030f9`)

</details>

### `workingSet` (exported function)

- **Author intent (jsdoc):** Pure. What a cgroup holds that the kernel cannot take back: memory.current less its page cache, shared memory kept.
- **Inputs:** `current: number`, `stat: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `field` to `(name: string) => Number(new RegExp(`^${name} (\\d+)$`, "m").exec(stat)?.[1] ?? 0)`.
2. Returns result of: Calls `Math.max(0, current - field("file") + field("shmem"))`.

<details>
<summary>Details & Provenance (`project.ts:L245-L248`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/project.ts:245-248` (offsets `13336..13569`, hash `19bcd626c4d7`)

</details>

### `oomAdvice` (exported function)

- **Author intent (jsdoc):** Pure. What to say when the kernel killed a process of `command` for memory. A kill from the slice (the runs together filled what they share, this one under its own limit) asks nothing of the command. One at a limit near all a run may have on the box (85% of it, beside the 90% runs share) means it used the whole box, so it must run fewer things at once: no larger reservation or plan helps. One at any smaller limit means other runs held the rest, so a larger reservation makes it wait until that much is free.
- **Inputs:** `o: { command: string; cause?: "limit" | "slice"; l…`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `gb` to `(bytes: number) => (bytes / 1024 ** 3).toFixed(1)`.
2. **If** `o.cause === "slice"`:
   1. Returns ``out of memory: the runs on this box together filled the memory they share (${gb(o.boxByt…`.
3. Returns `o.limitBytes >= 0.85 * o.boxBytes ? `out of memory: ${o.command} used all ${gb(o.limitByt…`.

<details>
<summary>Details & Provenance (`project.ts:L257-L265`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/project.ts:257-265` (offsets `14106..15058`, hash `b3c48daac05d`)

</details>

### `admitsRun` (exported function)

- **Author intent (jsdoc):** Pure. Whether a run reserving `bytes` may start: at once when nothing runs and no run asked before it; else when what runs take, its reservation and the reservation of the run that has waited longest fit the share runs have, so a large run is not passed over forever; and when it has waited past the box's bound with no run ahead of it.
- **Inputs:** `o: { held: number; total: number; bytes: number; r…`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `o.ahead === undefined && (o.running === 0 || o.overdue)`:
   1. Returns `true`.
2. Returns `o.held + o.bytes + (o.ahead ?? 0) <= o.total`.

<details>
<summary>Details & Provenance (`project.ts:L272-L275`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/project.ts:272-275` (offsets `15414..15696`, hash `a9762aa5aa5e`)

</details>

### `heldByRuns` (exported function)

- **Author intent (jsdoc):** Pure. What runs take of the share they have between them: each run what it reserved or what it holds, whichever is more, since a run that grew past its reservation cannot give that back to a newcomer; and never less than the slice they all sit in holds, setups and what no reservation names included.
- **Inputs:** `runs: readonly { readonly reserved: number; readonly …`, `sliceHolds: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `Math.max(sliceHolds, runs.reduce((sum, run) => sum + Math.max(run.reserved, run.holds),…`.

<details>
<summary>Details & Provenance (`project.ts:L282-L284`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/project.ts:282-284` (offsets `16016..16248`, hash `4869f29c8519`)

</details>

### `SHIMMED` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["pnpm", "npx", "pnpx", "vsr"]`

**Execution sequence:**
1. Sets `SHIMMED` to `["pnpm", "npx", "pnpx", "vsr"]`.

<details>
<summary>Details & Provenance (`project.ts:L286`, status: explained)</summary>

- Raw return type: `readonly ["pnpm", "npx", "pnpx", "vsr"]`
- Source span: `packages/vibestack/src/remote/project.ts:286-286` (offsets `16250..16313`, hash `cc4e87b482e9`)

</details>

### `isRunnerCommand` (function)

- **Inputs:** `name: string | undefined`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `RUNNER_COMMANDS.some((command) => command === name)`.

<details>
<summary>Details & Provenance (`project.ts:L292`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/project.ts:292-292` (offsets `16640..16769`, hash `b0358571dceb`)

</details>

### `pnpmSubcommand` (exported function)

- **Author intent (jsdoc):** The first positional argument of a pnpm command line.
- **Inputs:** `args: readonly string[]`
- **Contract (declared/inferred):** Returns `{ name: string | null; index: number; }`

**Execution sequence:**
1. **Loops (for)** over `let i = 0; i < args.length; i++`:
   1. Sets `arg` to `args[i]`.
   2. **If** `PNPM_VALUE_FLAGS.has(arg)`:
      1. Mutates state: Increments `i`.
      2. **[Opaque expression]** `continue;` (`project.ts:L314`).
   3. **If** `arg === "-v" || arg === "--version" || arg === "-h" || arg === "--help"`:
      1. Returns `{ name: arg, index: i }`.
   4. **If** `arg.startsWith("-")`:
      1. **[Opaque expression]** `continue;` (`project.ts:L316`).
   5. Returns `{ name: arg, index: i }`.
2. Returns `{ name: null, index: -1 }`.

<details>
<summary>Details & Provenance (`project.ts:L311-L320`, status: explained)</summary>

- Raw return type: `{ name: string | null; index: number; }`
- Source span: `packages/vibestack/src/remote/project.ts:311-320` (offsets `18007..18456`, hash `3d745d7ce196`)

</details>

### `pnpmScript` (function)

- **Author intent (jsdoc):** The script a pnpm command line runs, by name or through `run`, and its position.
- **Inputs:** `args: readonly string[]`
- **Contract (declared/inferred):** Returns `{ name: string | null; index: number; }`

**Execution sequence:**
1. Stores as `command`: Calls `pnpmSubcommand(args)`. *(callee intent: The first positional argument of a pnpm command line.)*
2. **If** `command.name !== "run" && command.name !== "run-script"`:
   1. Returns `command`.
3. Stores as `script`: Calls `pnpmSubcommand(args.slice(command.index + 1))`. *(callee intent: The first positional argument of a pnpm command line.)*
4. Returns `{ name: script.name, index: command.index + 1 + script.index }`.

<details>
<summary>Details & Provenance (`project.ts:L323-L328`, status: explained)</summary>

- Raw return type: `{ name: string | null; index: number; }`
- Source span: `packages/vibestack/src/remote/project.ts:323-328` (offsets `18546..18890`, hash `963d31e1b039`)

</details>

### `afterEnv` (function)

- **Author intent (jsdoc):** The command line `env [options] [NAME=value]... command...` runs; `-S "a b"` splits its value into words of it.
- **Inputs:** `args: readonly string[]`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. **Loops (for)** over `let i = 0; i < args.length; i++`:
   1. Sets `arg` to `args[i]`.
   2. **If** `arg === "-S" || arg === "--split-string"`:
      1. Returns result of: Calls `afterEnv([...(args[i + 1] ?? "").split(/\s+/).filter(Boolean), ...args.slice(i + 2)])`. *(callee intent: The command line `env [options] [NAME=value]... command...` runs; `-S "a b"` splits its value into words of it.)*
   3. **If** `arg.startsWith("--split-string=")`:
      1. Returns result of: Calls `afterEnv([...arg.slice(15).split(/\s+/).filter(Boolean), ...args.slice(i + 1)])`. *(callee intent: The command line `env [options] [NAME=value]... command...` runs; `-S "a b"` splits its value into words of it.)*
   4. **If** `ENV_VALUE_FLAGS.has(arg)`:
      1. Mutates state: Increments `i`.
      **Otherwise:**
         1. **If** `arg === "--"`:
            1. Returns result of: Calls `args.slice(i + 1)`.
            **Otherwise:**
               1. **If** `!arg.startsWith("-") && !/^[A-Za-z_][A-Za-z0-9_]*=/.test(arg)`:
                  1. Returns result of: Calls `args.slice(i)`.
2. Returns `[]`.

<details>
<summary>Details & Provenance (`project.ts:L334-L344`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `packages/vibestack/src/remote/project.ts:334-344` (offsets `19144..19759`, hash `35dfbb2947dd`)

</details>

### `programScript` (function)

- **Author intent (jsdoc):** The name of a program's command line, through `env` and into the shimmed tools it runs: `env -u X pnpm verify` is `verify`.
- **Inputs:** `argv: readonly string[]`
- **Contract (declared/inferred):** Returns `string | null`

**Execution sequence:**
1. Stores as `name`: Calls `argv[0]?.split("/").at(-1)`.
2. **If** `name === "env"`:
   1. Returns result of: Calls `programScript(afterEnv(argv.slice(1)))`. *(callee intent: The name of a program's command line, through `env` and into the shimmed tools it runs: `env -u X pnpm verify` is `verify`.)*
3. **If** `name === "npm"`:
   1. Returns `pnpmScript(argv.slice(1)).name`.
4. Returns `SHIMMED.some((tool) => tool === name) ? scriptOf(name as Tool, argv.slice(1)) : name ?? n…`.

<details>
<summary>Details & Provenance (`project.ts:L347-L352`, status: explained)</summary>

- Raw return type: `string | null`
- Source span: `packages/vibestack/src/remote/project.ts:347-352` (offsets `19892..20234`, hash `57bea74e6b1c`)

</details>

### `scriptOf` (exported function)

- **Author intent (jsdoc):** The name `commands` overrides are looked up by.
- **Inputs:** `tool: Tool`, `args: readonly string[]`
- **Contract (declared/inferred):** Returns `string | null`

**Execution sequence:**
1. **If** `tool === "vsr"`:
   1. Returns result of: Calls `programScript(args)`. *(callee intent: The name of a program's command line, through `env` and into the shimmed tools it runs: `env -u X pnpm verify` is `verify`.)*
2. **If** `tool !== "pnpm"`:
   1. Returns `args.find((arg) => !arg.startsWith("-")) ?? null`.
3. Stores as `{ name, index }`: Calls `pnpmSubcommand(args)`. *(callee intent: The first positional argument of a pnpm command line.)*
4. **If** `name === "exec" || name === "dlx"`:
   1. Stores as `rest`: Calls `args.slice(index + 1)`.
   2. Stores as `program`: Calls `rest.findIndex((arg) => !arg.startsWith("-"))`.
   3. Returns `program < 0 ? null : programScript(rest.slice(program))`.
5. Returns `pnpmScript(args).name`.

<details>
<summary>Details & Provenance (`project.ts:L355-L365`, status: explained)</summary>

- Raw return type: `string | null`
- Source span: `packages/vibestack/src/remote/project.ts:355-365` (offsets `20291..20803`, hash `4352373aea10`)

</details>

### `route` (exported function)

- **Author intent (jsdoc):** Pure. Decides where one shimmed invocation runs, given the project's requirements lookup.
- **Inputs:** `tool: Tool`, `args: readonly string[]`, `needsFor: (script: string | null) => Requirements`
- **Contract (declared/inferred):** Returns `Route`

**Execution sequence:**
1. **If** `tool === "pnpm"`:
   1. Stores as `{ name }`: Calls `pnpmSubcommand(args)`. *(callee intent: The first positional argument of a pnpm command line.)*
   2. **If** `name === null || PNPM_LOCAL.has(name)`:
      1. Returns `{ where: "local" }`.
   3. Stores as `script`: Calls `pnpmScript(args)`. *(callee intent: The script a pnpm command line runs, by name or through `run`, and its position.)*
   4. **If** `LOCAL_SCRIPTS.has(`${script.name} ${pnpmSubcommand(args.slice(script.index + 1)…`:
      1. Returns `{ where: "local" }`.
2. **If** `tool === "vsr" && (args.length === 0 || args[0] === "--help" || args[0] === "-h…`:
   1. Returns `{ where: "runner", command: "help", args: [] }`.
3. **If** `tool === "vsr" && isRunnerCommand(args[0])`:
   1. Returns `{ where: "runner", command: args[0], args: args.slice(1) }`.
4. **If** `args.some((arg, i) => /(?:^|\/)(?:vibestack|spec)(?:\.ts|\.js)?$/.test(arg) && …`:
   1. Returns `{ where: "local" }`.
5. Stores as `script`: Calls `scriptOf(tool, args)`. *(callee intent: The name `commands` overrides are looked up by.)*
6. **If** `needsFor(script).local`:
   1. Returns `{ where: "local" }`.
7. Sets `argv` to `tool === "pnpx" ? ["pnpm", "dlx", ...args] : tool === "vsr" ? [...args] : [tool, ..…`.
8. Returns `{ where: "remote", argv, script }`.

<details>
<summary>Details & Provenance (`project.ts:L368-L383`, status: explained)</summary>

- Raw return type: `Route`
- Source span: `packages/vibestack/src/remote/project.ts:368-383` (offsets `20902..22126`, hash `1f5f720b14f0`)

</details>
