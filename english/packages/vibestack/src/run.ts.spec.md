# Module Specification: `run.ts`

- **Source:** `packages/vibestack/src/run.ts` (TypeScript, rev `ab7af308f1ce`)
- **Coverage:** 80 explained · 6 partial · 1 opaque (87 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `CpuReading` | { seconds: number; complete: true } \| { seconds: number; complete: false; known: Map<number, number> } | `run.ts:L215` |
| type | `CpuRetry` | { confirm: () => Promise<CpuReading \| undefined>; cleanupTable: () => number[][] } | `run.ts:L244` |
| type | `CpuWatcher` | (reading: CpuReading \| undefined, retry: CpuRetry) => Promise<void> | `run.ts:L245` |
| type | `Priority` | 0 \| 1 \| 2 — *Intent: How many programs run at once; the others wait for one to end, higher priority first.* | `run.ts:L328` |
| export interface | `SlotOptions` | `global?: boolean`, `slots?: number`, `memoryKey?: string` | `run.ts:L329` |
| interface | `SlotWaiter` | `global: boolean`, `want: number`, `ready: () => boolean`, `grant: (owned: { count: number; slots: number[] }) => void` | `run.ts:L330` |
| export interface | `Outcome` | `status: number`, `stdout: string`, `stderr: string`, `stopped?: string` — *Intent: What a program said: its exit status, all it wrote, and why it was stopped, if it was.* | `run.ts:L766` |
| interface | `Worker` | `child: ChildProcess`, `owner: object`, `key: string`, `ready: boolean`, `heavy: boolean`, `idleSince: number`, `queued?: Job`, `job?: { take: (stream: "stdout" \| "stderr", chunk: string) => void; end: (sta…` — *Intent: A Node process that runs one job after another (simulator.ts), for the program it was started for, as that program was when it loaded it: the same `owner`, the object that names one inventory of an installation (cache.ts), and the same script, as its stamp was then, flags and environment. While it waits for a job it keeps nothing of the check's alive. A job ends when the worker says how, or as stopped when the worker ends first.* | `run.ts:L970` |
| export interface | `ParsedCommand` | readonly `command: string`, readonly `args: string[]`, readonly `env: Record<string, string>` | `run.ts:L1155-L1159` |

## Behaviors

### `onPath` (exported function)

- **Author intent (jsdoc):** The executable named `name` that the PATH finds first.
- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `(process.env.PATH ?? "").split(path.delimiter).filter(Boolean) .flatMap((dir) => (WINDO…`.

<details>
<summary>Details & Provenance (`run.ts:L28-L31`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/run.ts:28-31` (offsets `1252..1590`, hash `5c24f5d8c3af`)

</details>

### `cachedDafnyDir` (exported function)

- **Author intent (jsdoc):** The managed Dafny 4.11 cache directory (`~/.cache/vibestack/dafny/4.11`).
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"), "vibestack",…`.

<details>
<summary>Details & Provenance (`run.ts:L34`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/run.ts:34-34` (offsets `1673..1814`, hash `2e0dda16d7bc`)

</details>

### `findDafny` (exported function)

- **Author intent (jsdoc):** Locate Dafny in the managed vibestack cache first (respecting XDG_CACHE_HOME), then on PATH, then default ~/.cache.
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `binName` to `WINDOWS ? "dafny.exe" : "dafny"`.
2. Sets `executable` to `(candidate: string) => { try { fs.accessSync(candidate, fs.constants.X_OK); return …`.
3. Stores as `managed`: Calls `path.join(cachedDafnyDir(), binName)`.
4. **If** `executable(managed)`:
   1. Returns `managed`.
5. Stores as `fromPath`: Calls `onPath("dafny")`. *(callee intent: The executable named `name` that the PATH finds first.)*
6. **If** `fromPath`:
   1. Returns `fromPath`.
7. Stores as `fallback`: Calls `path.join(os.homedir(), ".cache", "vibestack", "dafny", "4.11", binName)`.
8. Returns `fallback !== managed && executable(fallback) ? fallback : undefined`.

<details>
<summary>Details & Provenance (`run.ts:L37-L51`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/run.ts:37-51` (offsets `1939..2568`, hash `663a8c7862b9`)

</details>

### `escapeRegex` (exported function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.

<details>
<summary>Details & Provenance (`run.ts:L53`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/run.ts:53-53` (offsets `2570..2659`, hash `645686db8ea6`)

</details>

### `relativeTo` (exported function)

- **Author intent (jsdoc):** What a tool printed, with each absolute path into `root`, as given or as resolved, written relative to it: the same text in every checkout, so that a result remembered in one is the result another computes (cache.ts, `openCache`).
- **Inputs:** `root: string`, `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `pattern`: Calls `checkoutPaths.get(root)`.
2. **If** `!pattern`:
   1. Stores as `spellings`: Calls `[...new Set([path.resolve(root), fs.realpathSync(root)])].sort((a, b) => b.length - a.l…`.
   2. Mutates state: Stores `root` → `pattern = new RegExp(`(?<![\\w.@+\\\\/-])(?:${s…` in `checkoutPaths`.
3. Returns result of: Calls `text.replace(pattern, (at) => /[\\/]$/.test(at) ? "" : ".")`.

<details>
<summary>Details & Provenance (`run.ts:L59-L66`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/run.ts:59-66` (offsets `2954..3417`, hash `4249ddb97773`)

</details>

### `formatStamp` (exported function)

- **Author intent (jsdoc):** Format stat fields that change whenever a file or link is written again.
- **Inputs:** `s: fs.BigIntStats`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${s.dev}:${s.ino}:${s.size}:${s.mtimeNs}:${s.ctimeNs}:${s.mode & 0o700n}``.

<details>
<summary>Details & Provenance (`run.ts:L68`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/run.ts:68-68` (offsets `3498..3623`, hash `3ec2bd1b5f90`)

</details>

### `stamp` (exported function)

- **Author intent (jsdoc):** Installed files as they are: a reinstall writes them again, at a new inode, size or modification or change time, which a copy or an archive cannot set back.
- **Inputs:** `files: string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `files.map((f) => formatStamp(fs.statSync(f, { bigint: true }))).join(" ")`.

<details>
<summary>Details & Provenance (`run.ts:L71`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/run.ts:71-71` (offsets `3789..3905`, hash `7d6d4b47d4db`)

</details>

### `findBin` (exported function)

- **Author intent (jsdoc):** An executable from the toolchain's dependencies, wherever npm put it: beside the tools, or in the project.
- **Inputs:** `cmd: string`, `root: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns `localBin(cmd, path.join(import.meta.dirname, "..")) ?? localBin(cmd, root)`.

<details>
<summary>Details & Provenance (`run.ts:L74-L76`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/run.ts:74-76` (offsets `4021..4180`, hash `add00d48d23b`)

</details>

### `localBin` (exported function)

- **Inputs:** `cmd: string`, `root: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `name` to `WINDOWS ? `${cmd}.cmd` : cmd`.
2. **Loops (for)** over `let dir = root; ; dir = path.dirname(dir)`:
   1. Stores as `candidate`: Calls `path.join(dir, "node_modules/.bin", name)`.
   2. **If** `fs.existsSync(candidate)`:
      1. Returns `candidate`.
   3. **If** `dir === path.dirname(dir)`:
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`run.ts:L78-L86`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/run.ts:78-86` (offsets `4182..4641`, hash `631b59163c78`)

</details>

### `bin` (exported function)

- **Inputs:** `cmd: string`, `root: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `exe`: Calls `findBin(cmd, root)`. *(callee intent: An executable from the toolchain's dependencies, wherever npm put it: beside the tools, or in the project.)*
2. **If** `exe`:
   1. Returns `exe`.
3. **Throws** `new Error(`${cmd} is not installed; run pnpm install`)`.

<details>
<summary>Details & Provenance (`run.ts:L87-L91`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/run.ts:87-91` (offsets `4642..4821`, hash `3851a9a393eb`)

</details>

### `seconds` (function)

- **Author intent (jsdoc):** `[[days-]hours:]minutes:seconds` as seconds.
- **Inputs:** `time: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `[days, clock]` to `time.includes("-") ? time.split("-") : ["0", time]`.
2. Returns `Number(days) * 86400 + clock.split(":").reduce((sum, part) => sum * 60 + Number(part), 0)`.

<details>
<summary>Details & Provenance (`run.ts:L94`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/run.ts:94-94` (offsets `4875..5083`, hash `5b83f4931b0c`)

</details>

### `processTable` (function)

- **Inputs:** `output: string`
- **Contract (declared/inferred):** Returns `number[][]`

**Execution sequence:**
1. Returns result of: Calls `output.trim().split("\n").filter(Boolean).map((line) => { const [pid, parent, group, ti…`.

<details>
<summary>Details & Provenance (`run.ts:L98-L101`, status: explained)</summary>

- Raw return type: `number[][]`
- Source span: `packages/vibestack/src/run.ts:98-101` (offsets `5232..5467`, hash `d48c046391c7`)

</details>

### `processes` (function)

- **Contract (declared/inferred):** Returns `number[][]`

**Execution sequence:**
1. **If** `WINDOWS`:
   1. Returns `[]`.
2. Stores as `snapshot`: Calls `spawnSync("ps", psArgs, { encoding: "utf8", timeout: ACCOUNTING_TIMEOUT, killSignal: "S…`.
3. Returns `snapshot.status === 0 && !snapshot.error ? processTable(snapshot.stdout) : []`.

<details>
<summary>Details & Provenance (`run.ts:L102-L106`, status: explained)</summary>

- Raw return type: `number[][]`
- Source span: `packages/vibestack/src/run.ts:102-106` (offsets `5468..5724`, hash `c3e01fb7bc86`)

</details>

### `readCounters` (function)

- **Inputs:** `command: string`, `args: string[]`, `stopSignal: AbortSignal`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string>`

**Execution sequence:**
1. **If** `stopSignal.aborted`:
   1. Returns `""`.
2. Returns `new Promise<string>((resolve) => { let child: ChildProcess; try { child = spawn(command, …`.

<details>
<summary>Details & Provenance (`run.ts:L108-L147`, status: explained)</summary>

- Raw return type: `Promise<string>`
- Source span: `packages/vibestack/src/run.ts:108-147` (offsets `5726..7122`, hash `da021f6417f4`)

</details>

### `startedBy` (function)

- **Author intent (jsdoc):** The processes in `table` that `child` started, itself included.
- **Inputs:** `child: ChildProcess`, `table: number[][]`
- **Contract (declared/inferred):** Returns `number[][]`

**Execution sequence:**
1. Sets `started` to `new Set([child.pid])`.
2. Stores as `ordered`: Calls `table.filter(([pid]) => pid === child.pid)`.
3. **Loops (for)** over `let grew = true; grew; `:
   1. Mutates state: grew = false.
   2. **Loops (for-of)** over `const row of table`:
      1. Sets `[pid, parent]` to `row`.
      2. **If** `!started.has(parent) || started.has(pid)`:
         1. **[Opaque expression]** `continue;` (`run.ts:L157`).
      3. Calls `started.add(pid)`.
      4. Calls `ordered.push(row)`.
      5. Mutates state: grew = true.
4. Returns `ordered`.

<details>
<summary>Details & Provenance (`run.ts:L150-L164`, status: explained)</summary>

- Raw return type: `number[][]`
- Source span: `packages/vibestack/src/run.ts:150-164` (offsets `7195..7633`, hash `7761da8379c8`)

</details>

### `cpuCounters` (function)

- **Inputs:** `pids: number[]`, `table: number[][]`, `signal: AbortSignal`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Map<number, number>>`

**Execution sequence:**
1. Sets `readings` to `new Map<number, number>()`.
2. **If** `!pids.length`:
   1. Returns `readings`.
3. **If** `process.platform === "darwin"`:
   1. Stores as `output`: Awaits `readCounters("/usr/bin/osascript", ["-l", "JavaScript", "-e", darwinCpu, ...pids.map(St…`.
   2. Stores as `[first, ...rows]`: Calls `output.trim().split("\n")`.
   3. Stores as `clock`: Calls `Buffer.from(first, "base64")`.
   4. **If** `clock.length !== 8 || !clock.readUInt32LE(4) || rows.length !== pids.length`:
      1. Returns `readings`.
   5. Sets `secondsPerTick` to `clock.readUInt32LE(0) / clock.readUInt32LE(4) / 1e9`.
   6. **Loops (for-of)** over `const [index, row] of rows.entries()`:
      1. Stores as `usage`: Calls `Buffer.from(row, "base64")`.
      2. **If** `usage.length !== 144`:
         1. **[Opaque expression]** `continue;` (`run.ts:L189`).
      3. Sets `own` to `usage.readBigUInt64LE(16) + usage.readBigUInt64LE(24)`.
      4. Sets `reaped` to `usage.readBigUInt64LE(96) + usage.readBigUInt64LE(104)`.
      5. Mutates state: Stores `pids[index]` → `Number(own + reaped) * secondsPerTick` in `readings`.
   **Otherwise:**
      1. **If** `process.platform === "linux"`:
         1. **If** `linuxTicksPerSecond === undefined`:
            1. Stores as `rate`: Calls `Number(await readCounters("getconf", ["CLK_TCK"], signal))`.
            2. **If** `!(rate > 0)`:
               1. Returns `readings`.
            3. Mutates state: linuxTicksPerSecond = rate.
         2. Sets `rate` to `linuxTicksPerSecond`.
         3. **Loops (for-of)** over `const pid of pids`:
            1. **Runs protected scope** with failure handling:
               1. Stores as `stat`: Awaits `fs.promises.readFile(`/proc/${pid}/stat`, { encoding: "utf8", signal })`.
               2. Stores as `fields`: Calls `stat.slice(stat.lastIndexOf(")") + 2).split(" ")`.
               3. Stores as `ticks`: Calls `fields.slice(11, 15).map(Number)`.
               4. **If** `ticks.length === 4 && ticks.every(Number.isFinite)`:
                  1. Mutates state: Stores `pid` → `ticks.reduce((sum, n) => sum + n, 0) / rate` in `readings`.
               **On failure** (`any exception`):
                  1. **[Opaque expression]** `continue;` (`run.ts:L207`).
         **Otherwise:**
            1. **Loops (for-of)** over `const [pid, , , time] of table`:
               1. Mutates state: Stores `pid` → `time` in `readings`.
4. Returns `readings`.

<details>
<summary>Details & Provenance (`run.ts:L178-L213`, status: explained)</summary>

- Raw return type: `Promise<Map<number, number>>`
- Source span: `packages/vibestack/src/run.ts:178-213` (offsets `8305..10115`, hash `fbfa020e6745`)

</details>

### `toolCpuSeconds` (exported function)

- **Inputs:** `children: ChildProcess[]`, `signal?: AbortSignal`
- **Contract (declared/inferred):** Asynchronously returns `Promise<(CpuReading | undefined)[]>`

**Execution sequence:**
1. Stores as `deadline`: Calls `AbortSignal.timeout(WATCH)`.
2. Sets `observation` to `signal ? AbortSignal.any([signal, deadline]) : deadline`.
3. Stores as `table`: Calls `processTable(await readCounters("ps", psArgs, observation))`.
4. Stores as `trees`: Calls `children.map(child => { const leader = child.exitCode === null && child.signalCode === …`.
5. Stores as `counters`: Awaits `cpuCounters([...new Set(trees.flatMap(tree => tree.pids))], table, observation)`.
6. Returns result of: Calls `trees.map(({ leader, pids }) => { if (leader !== undefined && !counters.has(leader)) re…`.

<details>
<summary>Details & Provenance (`run.ts:L217-L242`, status: explained)</summary>

- Raw return type: `Promise<(CpuReading | undefined)[]>`
- Source span: `packages/vibestack/src/run.ts:217-242` (offsets `10240..11601`, hash `120b2fde4581`)

</details>

### `watchCpu` (function)

- **Inputs:** `child: ChildProcess`, `check: CpuWatcher`
- **Contract (declared/inferred):** Returns `() => void`

**Execution sequence:**
1. Mutates state: Stores `child` → `check` in `watched`.
2. Mutates state: watchTimer ??= setInterval(async () => { if (polling) return; const cycle ….
3. Mutates state: Removes `child` from `watched`.
4. **If** `!watched.size`:
   1. Calls `polling?.abort()`.
   2. Calls `clearInterval(watchTimer)`.
   3. Mutates state: watchTimer = undefined.

<details>
<summary>Details & Provenance (`run.ts:L249-L276`, status: explained)</summary>

- Raw return type: `() => void`
- Source span: `packages/vibestack/src/run.ts:249-276` (offsets `11929..13028`, hash `fc91770b196d`)

</details>

### `signal` (function)

- **Author intent (jsdoc):** Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it.
- **Inputs:** `child: ChildProcess`, `name: NodeJS.Signals`, `table: number[][]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `own` to `table.find(([pid]) => pid === process.pid)?.[2]`.
2. Sets `groups` to `new Set([child.pid, ...startedBy(child, table).flatMap(([, , group]) => group === o…`.
3. **Loops (for-of)** over `const group of groups`:
   1. **Runs protected scope** with failure handling:
      1. **If** `!WINDOWS && group`:
         1. Calls `process.kill(-group, name)`.
         **Otherwise:**
            1. Calls `child.kill(name)`.
      **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`run.ts:L279-L285`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/run.ts:279-285` (offsets `13178..13602`, hash `350990dd0a4f`)

</details>

### `endAll` (function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `polling?.abort()`.
2. Calls `globalSlots.cleanup()`.
3. Sets `table` to `ending.size ? processes() : []`.
4. **Loops (for-of)** over `const [child, name] of ending`:
   1. Calls `signal(child, name, table)`. *(callee intent: Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it.)*

<details>
<summary>Details & Provenance (`run.ts:L289-L294`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/run.ts:289-294` (offsets `13908..14092`, hash `f9049a60cc90`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `process.once("exit", endAll)`.

<details>
<summary>Details & Provenance (`run.ts:L295`, status: explained)</summary>

- Source span: `packages/vibestack/src/run.ts:295-295` (offsets `14093..14122`, hash `5d494703d575`)

</details>

### `(ForOfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `for (const name of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.once(name, () => { endAll(); p…` (`run.ts:L296`).

<details>
<summary>Details & Provenance (`run.ts:L296`, status: opaque)</summary>

- Source span: `packages/vibestack/src/run.ts:296-296` (offsets `14123..14257`, hash `4af469fe68cc`)

</details>

### `endsWithTheCheck` (function)

- **Inputs:** `child: ChildProcess`, `name: NodeJS.Signals`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: Stores `child` → `name` in `ending`.
2. **Loops (for-of)** over `const over of ["close", "error"] as const`:
   1. Calls `child.once(over, () => ending.delete(child))`.

<details>
<summary>Details & Provenance (`run.ts:L298-L301`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/run.ts:298-301` (offsets `14259..14454`, hash `47006eb314d5`)

</details>

### `startAttached` (exported function)

- **Inputs:** `exe: string`, `args: string[]`, `cwd: string`, `stdio: StdioOptions`, `env?: NodeJS.ProcessEnv`, `endSignal: "SIGTERM" | "SIGKILL"`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `{ command, argv, shell }`: Calls `spawnable(exe, args)`. *(callee intent: On Windows anything but an .exe (an npm .cmd shim, or a name on the PATH) needs a shell, which reads each argument quoted for cmd.exe.)*
2. Stores as `child`: Calls `spawn(command, argv, { cwd, env, stdio, shell, detached: !WINDOWS })`.
3. Calls `endsWithTheCheck(child, endSignal)`.
4. Returns `child`.

<details>
<summary>Details & Provenance (`run.ts:L303-L308`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/run.ts:303-308` (offsets `14456..14832`, hash `0213b8eac744`)

</details>

### `stopAttached` (exported function)

- **Inputs:** `child: ChildProcess`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!ending.has(child) || !child.pid`:
   1. Returns `void`.
2. Stores as `table`: Calls `processes()`.
3. **If** `child.exitCode !== null || child.signalCode !== null`:
   1. Calls `signal(child, "SIGKILL", table)`. *(callee intent: Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it.)*
   2. Returns `void`.
4. Sets `finish` to `() => { clearTimeout(timer); child.off("exit", finish); signal(child, "SIGKILL", ta…`.
5. Stores as `timer`: Calls `setTimeout(finish, 5_000)`.
6. Calls `child.once("exit", finish)`.
7. Calls `signal(child, "SIGTERM", table)`. *(callee intent: Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it.)*

<details>
<summary>Details & Provenance (`run.ts:L310-L325`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/run.ts:310-325` (offsets `14834..15316`, hash `aec0853313dd`)

</details>

### `SLOTS` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `SLOTS`: Calls `availableParallelism()`.

<details>
<summary>Details & Provenance (`run.ts:L331`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/run.ts:331-331` (offsets `15661..15698`, hash `e459ebfedd9e`)

</details>

### `globalSlots` (value)

- **Contract (declared/inferred):** Returns `{ tryAcquireOne: () => number | undefined; releaseSlots: (slotIds: number[]) => void; hasForeignWaiter: () => boolean; updateWaiting: (isWaiting: boolean) => void; registerActive:…`

**Execution sequence:**
1. Stores as `globalSlots`: Calls `(() => { const dirOf = () => path.join(process.env.XDG_CACHE_HOME || path.join(os.homed…`.

<details>
<summary>Details & Provenance (`run.ts:L337-L599`, status: explained)</summary>

- Raw return type: `{ tryAcquireOne: () => number | undefined; releaseSlots: (slotIds: number[]) => void; hasForeignWaiter: () => boolean; updateWaiting: (isWaiting: boolean) => void; registerActive:…`
- Source span: `packages/vibestack/src/run.ts:337-599` (offsets `15966..25599`, hash `ce104009e633`)

</details>

### `registerActivePeer` (exported function)

- **Author intent (jsdoc):** Register this process as an active check peer for cross-process concurrency scaling.
- **Contract (declared/inferred):** Returns `() => void`

**Execution sequence:**
1. Returns result of: Calls `globalSlots.registerActive()`.

<details>
<summary>Details & Provenance (`run.ts:L602`, status: explained)</summary>

- Raw return type: `() => void`
- Source span: `packages/vibestack/src/run.ts:602-602` (offsets `25693..25762`, hash `241782942c36`)

</details>

### `activePeerCount` (exported function)

- **Author intent (jsdoc):** How many live vibestack checks/tools are currently active on this machine (at least 1).
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `globalSlots.activeCount()`.

<details>
<summary>Details & Provenance (`run.ts:L605`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/run.ts:605-605` (offsets `25859..25922`, hash `59bdf04b19d7`)

</details>

### `hasGlobalWaiter` (function)

- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Loops (for-of)** over `const queue of waiting`:
   1. **Loops (for-of)** over `const w of queue`:
      1. **If** `w.global && w.ready()`:
         1. Returns `true`.
2. Returns `false`.

<details>
<summary>Details & Provenance (`run.ts:L607-L610`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/run.ts:607-610` (offsets `25924..26073`, hash `9cb5384bd0cb`)

</details>

### `totalWaiting` (function)

- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `waiting[0].size + waiting[1].size + waiting[2].size`.

<details>
<summary>Details & Provenance (`run.ts:L612-L614`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/run.ts:612-614` (offsets `26075..26172`, hash `17ad0e0268b7`)

</details>

### `waitForSlot` (function)

- **Inputs:** `signal: AbortSignal | undefined`, `priority: Priority`, `global: boolean`, `want: number`, `ready: () => boolean`, `claim: () => void`
- **Contract (declared/inferred):** Returns `Promise<{ count: number; slots: number[]; } | undefined>`

**Execution sequence:**
1. Sets `queue` to `waiting[priority]`.
2. Returns `new Promise((settle) => { const waiter: SlotWaiter = { global, want, ready, grant: (owned…`.

<details>
<summary>Details & Provenance (`run.ts:L616-L638`, status: explained)</summary>

- Raw return type: `Promise<{ count: number; slots: number[]; } | undefined>`
- Source span: `packages/vibestack/src/run.ts:616-638` (offsets `26174..26948`, hash `9fd637c3cb2f`)

</details>

### `pumpWaiters` (function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `limit`: Calls `Math.max(1, SLOTS)`.
2. Sets `globalFull` to `false`.
3. **[Opaque expression]** `outer: while (busy < limit) { for (const queue of waiting) { for (const next of queue) …` (`run.ts:L643-L675`).
4. Calls `globalSlots.updateWaiting(hasGlobalWaiter())`.

<details>
<summary>Details & Provenance (`run.ts:L640-L677`, status: partial)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/run.ts:640-677` (offsets `26950..28177`, hash `19e81878012f`)

</details>

### `releaseSlot` (function)

- **Inputs:** `count: number`, `ownedSlots: number[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `limit`: Calls `Math.max(1, SLOTS)`.
2. **If** `ownedSlots.length > 0 && globalSlots.hasForeignWaiter()`:
   1. Calls `globalSlots.releaseSlots(ownedSlots)`.
   2. Mutates state: busy -= count.
   3. **[Opaque expression]** `outer: while (busy < limit) { for (const queue of waiting) { for (const next of queue) …` (`run.ts:L685-L697`).
   4. **If** `hasGlobalWaiter()`:
      1. Calls `setImmediate(pumpWaiters)`.
      **Otherwise:**
         1. Calls `globalSlots.updateWaiting(false)`.
   5. Returns `void`.
3. Sets `remaining` to `count`.
4. Sets `globalFull` to `false`.
5. **[Opaque expression]** `outer: while (remaining > 0) { for (const queue of waiting) { for (const next of queue)…` (`run.ts:L704-L758`).
6. **If** `ownedSlots.length > 0`:
   1. Calls `globalSlots.releaseSlots(ownedSlots)`.
7. Mutates state: busy -= remaining.
8. **If** `busy < limit && totalWaiting() > 0`:
   1. Calls `pumpWaiters()`.
   **Otherwise:**
      1. Calls `globalSlots.updateWaiting(hasGlobalWaiter())`.

<details>
<summary>Details & Provenance (`run.ts:L679-L763`, status: partial)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/run.ts:679-763` (offsets `28179..31401`, hash `5f6792f23619`)

</details>

### `inSlot` (function)

- **Author intent (jsdoc):** Do `work` once fewer than SLOTS programs are running, unless `cancellation` comes first.
- **Inputs:** `cancellation: AbortSignal | undefined`, `priority: Priority`, `work: (granted: number) => Promise<Outcome | undefine…`, `options: SlotOptions`, `heavy: string | undefined`, `park: () => void`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Outcome | undefined>`

**Execution sequence:**
1. Sets `canceled` to `{ status: -1, stdout: "", stderr: "", stopped: "proof work was canceled after simul…`.
2. **If** `cancellation?.aborted`:
   1. Returns `canceled`.
3. Stores as `limit`: Calls `Math.max(1, SLOTS)`.
4. Stores as `want`: Calls `Math.max(1, Math.min(limit, options?.slots ?? 1))`.
5. Sets `wantGlobal` to `options?.global ?? false`.
6. Sets `ready` to `() => heavy === undefined || (heavyJobs.get(heavy) ?? 0) < maxHeavy`.
7. Sets `claim` to `() => { if (heavy !== undefined) heavyJobs.set(heavy, (heavyJobs.get(heavy) ?? 0) +…`.
8. Sets `count` to `0`.
9. Sets `slots` to `[]`.
10. **If** `busy < limit && ready()`:
   1. **If** `!wantGlobal`:
      1. Mutates state: count = 1.
      2. Mutates state: Increments `busy`.
      **Otherwise:**
         1. Stores as `first`: Calls `globalSlots.tryAcquireOne()`.
         2. **If** `first !== undefined`:
            1. Mutates state: count = 1.
            2. Mutates state: Increments `busy`.
            3. **If** `first >= 0`:
               1. Calls `slots.push(first)`.
            4. Sets `maxGrant` to `want > 1 && !globalSlots.hasForeignWaiter() ? Math.min(want, 1 + Math.max(0, limit …`.
            5. **Loops (while)** over `count < maxGrant && busy < limit`:
               1. Stores as `extra`: Calls `globalSlots.tryAcquireOne()`.
               2. **If** `extra === undefined`:
                  1. **[Opaque expression]** `break;` (`run.ts:L794`).
               3. Mutates state: Increments `count`.
               4. Mutates state: Increments `busy`.
               5. **If** `extra >= 0`:
                  1. Calls `slots.push(extra)`.
11. **If** `count > 0`:
   1. Calls `claim()`.
   **Otherwise:**
      1. Calls `park()`.
      2. Stores as `acquired`: Awaits `waitForSlot(cancellation, priority, wantGlobal, want, ready, claim)`.
      3. **If** `!acquired`:
         1. Returns `canceled`.
      4. Mutates state: count = acquired.count.
      5. Mutates state: slots = acquired.slots.
12. **Ensures cleanup afterwards** around:
   1. Returns `cancellation?.aborted ? canceled : await work(count)`.
   **Always afterwards (finally):**
      1. **If** `heavy !== undefined`:
         1. Sets `active` to `heavyJobs.get(heavy)! - 1`.
         2. **If** `active === 0`:
            1. Mutates state: Removes `heavy` from `heavyJobs`.
            **Otherwise:**
               1. Mutates state: Stores `heavy` → `active` in `heavyJobs`.
      2. Calls `releaseSlot(count, slots)`.

<details>
<summary>Details & Provenance (`run.ts:L769-L820`, status: explained)</summary>

- Raw return type: `Promise<Outcome | undefined>`
- Source span: `packages/vibestack/src/run.ts:769-820` (offsets `31688..33688`, hash `4587207ae591`)

</details>

### `supervise` (function)

- **Author intent (jsdoc):** Watch `child` while it does one piece of work, and keep what it writes. Work that writes too much, runs too long or is canceled is stopped: `child`'s group is killed and `end` called. Its processor time counts from when it started, or, for a worker that did other work before (`serve`), from the first reading.
- **Inputs:** `child: ChildProcess`, `name: string`, `cancellation: AbortSignal | undefined`, `end: () => void`, `fromFirstReading: boolean`
- **Contract (declared/inferred):** Returns `{ take: (stream: "stdout" | "stderr", chunk: string) => void; close: () => void; outcome: (status: number, by?: NodeJS.Signals | null, ended?: string) => Outcome; }`

**Execution sequence:**
1. Stores as `started`: Calls `Date.now()`.
2. Sets `output` to `{ stdout: "", stderr: "" }`.
3. Sets `stopped` to `undefined`.
4. Sets `stop` to `(why: string, table = processes()) => { stopped ??= `${name} ${why} and was stopped…`.
5. Sets `unabort` to `cancellation && addAbortListener(cancellation, () => { let table = abortedTables.ge…`.
6. Sets `minutes` to `TOOL_TIMEOUT / 60_000`.
7. Sets `base` to `fromFirstReading ? undefined : 0`.
8. Sets `counted` to `(reading: CpuReading | undefined): CpuReading | undefined => reading && { ...readin…`.
9. Sets `lastComplete` to `undefined`.
10. Sets `observedAt` to `started`.
11. Sets `partialHigh` to `new Map<number, number>()`.
12. Sets `observe` to `(sample: CpuReading | undefined, now: number) => { if (!sample) return; if (sample.…`.
13. Stores as `unwatch`: Calls `watchCpu(child, async (reading, retry) => { const now = Date.now(), ran = now - started…`.
14. Sets `take` to `(stream: "stdout" | "stderr", chunk: string) => { if (output[stream].length > OUTPU…`.
15. Sets `watching` to `true`.
16. Sets `close` to `() => { if (!watching) return; watching = false; unabort?.[Symbol.dispose](); unwat…`.
17. Sets `outcome` to `(status: number, by?: NodeJS.Signals | null, ended?: string): Outcome => { close();…`.
18. Returns `{ take, close, outcome }`.

<details>
<summary>Details & Provenance (`run.ts:L827-L895`, status: explained)</summary>

- Raw return type: `{ take: (stream: "stdout" | "stderr", chunk: string) => void; close: () => void; outcome: (status: number, by?: NodeJS.Signals | null, ended?: string) => Outcome; }`
- Source span: `packages/vibestack/src/run.ts:827-895` (offsets `34018..37579`, hash `d9c92dccb7aa`)

</details>

### `spawnable` (exported function)

- **Author intent (jsdoc):** On Windows anything but an .exe (an npm .cmd shim, or a name on the PATH) needs a shell, which reads each argument quoted for cmd.exe.
- **Inputs:** `exe: string`, `args: readonly string[]`, `windows: boolean`
- **Contract (declared/inferred):** Returns `{ command: string; argv: string[]; shell: boolean; }`

**Execution sequence:**
1. Sets `shell` to `windows && !/\.exe$/i.test(exe)`.
2. Sets `quote` to `(a: string) => (shell ? quoteCmdArg(a) : a)`.
3. Returns `{ command: quote(exe), argv: args.map(quote), shell }`.

<details>
<summary>Details & Provenance (`run.ts:L898-L902`, status: explained)</summary>

- Raw return type: `{ command: string; argv: string[]; shell: boolean; }`
- Source span: `packages/vibestack/src/run.ts:898-902` (offsets `37723..38036`, hash `8e28423b1079`)

</details>

### `quoteCmdArg` (exported function)

- **Inputs:** `a: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `/[\r\n\0]/.test(a)`:
   1. **Throws** `new Error("command argument contains a control character that cannot be passed …`.
2. **If** `a === ""`:
   1. Returns `'""'`.
3. **If** `!/[\s"&|<>^%()!,;=]/.test(a)`:
   1. Returns `a`.
4. Stores as `escaped`: Calls `a.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\+)$/, "$1$1")`.
5. Returns ``"${escaped.replace(/%/g, '"^%"')}"``.

<details>
<summary>Details & Provenance (`run.ts:L904-L910`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/run.ts:904-910` (offsets `38038..38417`, hash `133fe2e9df2a`)

</details>

### `exec` (exported function)

- **Author intent (jsdoc):** Run a program to the end, once fewer than SLOTS are running, and return what it wrote. One that cannot be started is an error; one that writes too much, runs too long or is killed by a signal is stopped, and `stopped` says so.
- **Inputs:** `exe: string`, `args: string[] | ((slots: number) => string[])`, `cwd: string`, `env?: NodeJS.ProcessEnv`, `input?: string | Uint8Array`, `cancellation?: AbortSignal`, `priority: Priority`, `slotOptions?: SlotOptions`
- **Contract (declared/inferred):** Returns `Promise<Outcome>`

**Execution sequence:**
1. Stores as `leaf`: Calls `LEAF_TOOLS.has(path.basename(exe).replace(/\.(?:cmd|exe)$/i, "").toLowerCase())`.
2. Sets `options` to `{ global: slotOptions?.global ?? leaf, slots: slotOptions?.slots }`.
3. Sets `memKey` to `slotOptions?.memoryKey ?? memoryKey(exe, args)`.
4. Returns result of: Calls `withProgramCapacity(memKey, cancellation, priority, options, undefined, (held, granted)…`.

<details>
<summary>Details & Provenance (`run.ts:L916-L940`, status: explained)</summary>

- Raw return type: `Promise<Outcome>`
- Source span: `packages/vibestack/src/run.ts:916-940` (offsets `38660..40333`, hash `118e9bdfecb6`)

</details>

### `withProgramCapacity` (function)

- **Inputs:** `key: string`, `cancellation: AbortSignal | undefined`, `priority: Priority`, `slots: SlotOptions`, `heavy: string | undefined`, `start: (held: Lease, count: number) => Promise<Outcome>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Outcome>`

**Execution sequence:**
1. Stores as `memory`: Calls `requestMemory(key)`.
2. **Ensures cleanup afterwards** around:
   1. **Loops (for)** over `; ; `:
      1. Stores as `outcome`: Awaits `inSlot(cancellation, priority, async (count) => { const held = memory.tryAcquire(); if …`. *(callee intent: Do `work` once fewer than SLOTS programs are running, unless `cancellation` comes first.)*
      2. **If** `outcome`:
         1. Returns `outcome`.
      3. Awaits `memory.retry(cancellation)`.
   **Always afterwards (finally):**
      1. Calls `memory.park()`.

<details>
<summary>Details & Provenance (`run.ts:L942-L955`, status: explained)</summary>

- Raw return type: `Promise<Outcome>`
- Source span: `packages/vibestack/src/run.ts:942-955` (offsets `40335..41010`, hash `4f2961e91122`)

</details>

### `memoryKey` (function)

- **Author intent (jsdoc):** What a program's memory is learned under: the project it runs for, the program and what it was asked to do.
- **Inputs:** `exe: string`, `args: string[] | ((slots: number) => string[])`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `tool`: Calls `path.basename(exe).replace(/\.(?:cmd|exe)$/i, "")`.
2. Sets `sub` to `typeof args === "function" ? "" : args.find((arg) => !arg.startsWith("-")) ?? ""`.
3. Returns result of: Calls `programKey(tool, sub ? path.basename(sub) : "")`.

<details>
<summary>Details & Provenance (`run.ts:L958-L962`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/run.ts:958-962` (offsets `41127..41434`, hash `ec01678cd926`)

</details>

### `envKeyFor` (value)

- **Contract (declared/inferred):** Returns `(env: NodeJS.ProcessEnv | undefined) => string`

**Execution sequence:**
1. Stores as `envKeyFor`: Calls `(() => { const frozen = new WeakMap<NodeJS.ProcessEnv, string>(); let snapshot: [string…`.

<details>
<summary>Details & Provenance (`run.ts:L973-L993`, status: explained)</summary>

- Raw return type: `(env: NodeJS.ProcessEnv | undefined) => string`
- Source span: `packages/vibestack/src/run.ts:973-993` (offsets `42234..42993`, hash `fcc66379ac5e`)

</details>

### `hold` (function)

- **Inputs:** `{ child }: Worker`, `held: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const handle of [child, child.channel, child.stdout as Socket | n…`:
   1. **If** `held`:
      1. Calls `handle?.ref()`.
      **Otherwise:**
         1. Calls `handle?.unref()`.

<details>
<summary>Details & Provenance (`run.ts:L995-L1000`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/run.ts:995-1000` (offsets `42995..43220`, hash `651bdfa2b617`)

</details>

### `retire` (function)

- **Inputs:** `worker: Worker`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: Removes `worker` from `workers`.
2. Calls `signal(worker.child, "SIGKILL")`. *(callee intent: Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it.)*

<details>
<summary>Details & Provenance (`run.ts:L1001-L1004`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/run.ts:1001-1004` (offsets `43221..43321`, hash `e70500f41842`)

</details>

### `trimIdle` (function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: trimming = undefined.
2. Stores as `idle`: Calls `[...workers].filter((w) => !w.job).sort((a, b) => b.idleSince - a.idleSince).slice(KEPT…`.
3. **Loops (for-of)** over `const worker of idle`:
   1. **If** `performance.now() - worker.idleSince >= IDLE_GRACE`:
      1. Calls `retire(worker)`.
4. **If** `idle.some((w) => workers.has(w))`:
   1. Mutates state: trimming = setTimeout(trimIdle, IDLE_GRACE).unref().

<details>
<summary>Details & Provenance (`run.ts:L1014-L1019`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/run.ts:1014-1019` (offsets `43860..44211`, hash `5cd14cc05e82`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `process.on("beforeExit", () => { for (const worker of workers) { workers.delete(worker)…`.

<details>
<summary>Details & Provenance (`run.ts:L1020-L1026`, status: explained)</summary>

- Source span: `packages/vibestack/src/run.ts:1020-1026` (offsets `44212..44397`, hash `07775276614f`)

</details>

### `startWorker` (function)

- **Inputs:** `owner: object`, `key: string`, `script: string`, `flags: string[]`, `env: NodeJS.ProcessEnv | undefined`, `heavy: boolean`
- **Contract (declared/inferred):** Returns `Worker`

**Execution sequence:**
1. **If** `workers.size >= SLOTS`:
   1. Sets `idle` to `[...workers].filter((w) => !w.job).sort((a, b) => (Number(a.heavy) - Number(b.heavy…`.
   2. **If** `idle`:
      1. Calls `retire(idle)`.
2. Stores as `child`: Calls `spawn(process.execPath, [...flags, script], { cwd: path.dirname(script), env, stdio: ["…`.
3. Calls `endsWithTheCheck(child, "SIGKILL")`.
4. Sets `worker` to `{ child, owner, key, ready: false, heavy, idleSince: performance.now() }`.
5. Calls `workers.add(worker)`.
6. **Loops (for-of)** over `const stream of ["stdout", "stderr"] as const`:
   1. Calls `child[stream]!.setEncoding("utf8").on("data", (chunk: string) => worker.job?.take(strea…`.
7. Calls `child.on("message", (said: Said) => { if ("ready" in said) { worker.ready = true; const…`.
8. Calls `child.on("error", (error) => { if (child.pid !== undefined) return; workers.delete(work…`.
9. Calls `child.once("close", (code, by) => { workers.delete(worker); worker.job?.end(code ?? -1,…`.
10. Returns `worker`.

<details>
<summary>Details & Provenance (`run.ts:L1028-L1062`, status: explained)</summary>

- Raw return type: `Worker`
- Source span: `packages/vibestack/src/run.ts:1028-1062` (offsets `44399..45981`, hash `50ea7f61a328`)

</details>

### `maxHeavy` (value)

- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `maxHeavy`: Calls `Math.min(SLOTS, Math.max(2, Math.min(4, Math.ceil(SLOTS / 2))))`.

<details>
<summary>Details & Provenance (`run.ts:L1064`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/run.ts:1064-1064` (offsets `45983..46064`, hash `b8f1892aa2c8`)

</details>

### `serve` (exported function)

- **Author intent (jsdoc):** Run `job` on a worker started from `script` for `owner`, once fewer than SLOTS programs are running, and return what it wrote, as `exec` does for a program it starts. A worker that is stopped, or that ends during a job, is replaced by a new one for the next job.
- **Inputs:** `owner: object`, `script: string`, `flags: string[]`, `env: NodeJS.ProcessEnv | undefined`, `job: Job`, `cancellation?: AbortSignal`, `priority: Priority`, `scriptStamp?: string`, `memKey?: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Outcome>`

**Execution sequence:**
1. Sets `key` to ``${JSON.stringify([process.execPath, script, scriptStamp ?? stamp([script]), flags]…`.
2. Sets `wantsHeavy` to `job.args[0] !== "run"`.
3. Sets `workerMemKey` to `memKey ?? programKey(path.basename(script, path.extname(script)), job.args[0] ?? "")`.
4. Returns result of: Calls `withProgramCapacity(workerMemKey, cancellation, priority, { global: true, slots: 1 }, w…`.

<details>
<summary>Details & Provenance (`run.ts:L1072-L1112`, status: explained)</summary>

- Raw return type: `Promise<Outcome>`
- Source span: `packages/vibestack/src/run.ts:1072-1112` (offsets `46391..48484`, hash `20663c35daf3`)

</details>

### `startGroup` (exported function)

- **Author intent (jsdoc):** A shell command in a process group of its own, so that stopping it stops what it started too; `stop` waits until it has closed.
- **Inputs:** `command: string`, `cwd: string`, `env?: NodeJS.ProcessEnv`
- **Contract (declared/inferred):** Returns `{ child: any; closed: Promise<void>; stop: () => Promise<void>; }`

**Execution sequence:**
1. Stores as `child`: Calls `spawn(command, { cwd, env, shell: true, detached: !WINDOWS, stdio: ["pipe", "pipe", "pi…`.
2. Sets `closed` to `new Promise<void>((resolve) => { let settled = false; const done = () => { if (!set…`.
3. Calls `endsWithTheCheck(child, "SIGKILL")`.
4. Sets `stop` to `async () => { signal(child, "SIGTERM", processes()); const timer = setTimeout(() =>…`.
5. Returns `{ child, closed, stop }`.

<details>
<summary>Details & Provenance (`run.ts:L1115-L1126`, status: explained)</summary>

- Raw return type: `{ child: any; closed: Promise<void>; stop: () => Promise<void>; }`
- Source span: `packages/vibestack/src/run.ts:1115-1126` (offsets `48621..49289`, hash `c83b8efdc649`)

</details>

### `runDriver` (exported function)

- **Inputs:** `root: string`, `name: string`, `command: string`, `cwd: string`, `check: (child: ReturnType<typeof startGroup>["child"])…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. Stores as `outcome`: Awaits `withProgramCapacity(programKey("driver", name, root), undefined, 1, { global: false }, …`.
2. Returns `outcome.status === 0 ? undefined : outcome.stderr`.

<details>
<summary>Details & Provenance (`run.ts:L1128-L1141`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/run.ts:1128-1141` (offsets `49291..49979`, hash `86418ec00610`)

</details>

### `NEEDS_DAFNY` (exported value)

- **Author intent (jsdoc):** What the proof stage needs installed.
- **Contract (declared/inferred):** Returns `"the proof stage needs Dafny 4.11 on PATH or installed via `pnpm exec vibestack doctor --install-dafny`: https://github.com/dafny-lang/dafny/releases"`

**Execution sequence:**
1. Sets `NEEDS_DAFNY` to `"the proof stage needs Dafny 4.11 on PATH or installed via `pnpm exec vibestack doc…`.

<details>
<summary>Details & Provenance (`run.ts:L1144`, status: explained)</summary>

- Raw return type: `"the proof stage needs Dafny 4.11 on PATH or installed via `pnpm exec vibestack doctor --install-dafny`: https://github.com/dafny-lang/dafny/releases"`
- Source span: `packages/vibestack/src/run.ts:1144-1144` (offsets `50026..50204`, hash `3690e383c94e`)

</details>

### `run` (exported function)

- **Author intent (jsdoc):** Run a tool from the toolchain, or Dafny, and return whether it succeeded and all it wrote.
- **Inputs:** `cmd: string`, `args: string[]`, `cwd: string`, `input?: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ ok: boolean; out: string; status: number; stderr: string; }>`

**Execution sequence:**
1. Sets `exe` to `cmd === "dafny" ? (findDafny() ?? cmd) : bin(cmd, cwd)`.
2. Stores as `r`: Awaits `exec(exe, args, cwd, undefined, input, undefined, 1, { global: LEAF_TOOLS.has(cmd) }).c…`.
3. Returns `{ ok: r.status === 0 && !r.stopped, out: `${r.stdout}${r.stderr}${r.stopped ? `\n${r.stop…`.

<details>
<summary>Details & Provenance (`run.ts:L1147-L1153`, status: explained)</summary>

- Raw return type: `Promise<{ ok: boolean; out: string; status: number; stderr: string; }>`
- Source span: `packages/vibestack/src/run.ts:1147-1153` (offsets `50304..50949`, hash `87bd91609400`)

</details>

### `parseCommandString` (exported function)

- **Author intent (jsdoc):** Split a configured command string into `{ command, args, env }`, extracting leading `KEY=VALUE` assignments without invoking a shell.
- **Inputs:** `command: string`
- **Contract (declared/inferred):** Returns `ParsedCommand | undefined`

**Execution sequence:**
1. Sets `tokens` to `[]`.
2. Sets `current` to `""`.
3. Sets `quote` to `null`.
4. Sets `inToken` to `false`.
5. Sets `sawEq` to `false`.
6. Sets `quotedBeforeEq` to `false`.
7. **Loops (for)** over `let i = 0; i < command.length; i += 1`:
   1. Sets `ch` to `command[i]`.
   2. **If** `quote`:
      1. **If** `ch === "\\" && quote === '"' && i + 1 < command.length`:
         1. Mutates state: current += command[++i].
         **Otherwise:**
            1. **If** `ch === quote`:
               1. Mutates state: quote = null.
               **Otherwise:**
                  1. Mutates state: current += ch.
      **Otherwise:**
         1. **If** `ch === "'" || ch === '"'`:
            1. **If** `!sawEq`:
               1. Mutates state: quotedBeforeEq = true.
            2. Mutates state: quote = ch.
            3. Mutates state: inToken = true.
            **Otherwise:**
               1. **If** `/\s/.test(ch)`:
                  1. **If** `inToken`:
                     1. Calls `tokens.push({ value: current, quotedBeforeEq })`.
                     2. Mutates state: current = "".
                     3. Mutates state: inToken = false.
                     4. Mutates state: sawEq = false.
                     5. Mutates state: quotedBeforeEq = false.
                  **Otherwise:**
                     1. **If** `ch === "="`:
                        1. Mutates state: sawEq = true.
                     2. Mutates state: current += ch.
                     3. Mutates state: inToken = true.
8. **If** `inToken`:
   1. Calls `tokens.push({ value: current, quotedBeforeEq })`.
9. **If** `tokens.length === 0`:
   1. Returns `undefined`.
10. Sets `env` to `{}`.
11. Sets `idx` to `0`.
12. **Loops (while)** over `idx < tokens.length`:
   1. Sets `tok` to `tokens[idx]`.
   2. **If** `tok.quotedBeforeEq`:
      1. **[Opaque expression]** `break;` (`run.ts:L1206`).
   3. Stores as `match`: Calls `LEADING_ENV_ASSIGN_RE.exec(tok.value)`.
   4. **If** `!match`:
      1. **[Opaque expression]** `break;` (`run.ts:L1208`).
   5. Mutates state: env[match[1]!] = match[2]!.
   6. Mutates state: idx += 1.
13. **If** `idx >= tokens.length`:
   1. Returns `undefined`.
14. Returns `{ command: tokens[idx]!.value, args: tokens.slice(idx + 1).map((t) => t.value), env, }`.

<details>
<summary>Details & Provenance (`run.ts:L1164-L1218`, status: explained)</summary>

- Raw return type: `ParsedCommand | undefined`
- Source span: `packages/vibestack/src/run.ts:1164-1218` (offsets `51290..52886`, hash `6db81f9a084c`)

</details>
