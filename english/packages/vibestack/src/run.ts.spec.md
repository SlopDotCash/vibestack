# run.ts

*Source: [packages/vibestack/src/run.ts](../../../../packages/vibestack/src/run.ts) · TypeScript · rev `ab7af308f1ce`*

## Types & Contracts

- **`CpuReading`** *(type)* — { seconds: number; complete: true } | { seconds: number; complete: false; known: Map<number, number> } · [run.ts:215](../../../../packages/vibestack/src/run.ts#L215)
- **`CpuRetry`** *(type)* — { confirm: () => Promise<CpuReading | undefined>; cleanupTable: () => number[][] } · [run.ts:244](../../../../packages/vibestack/src/run.ts#L244)
- **`CpuWatcher`** *(type)* — (reading: CpuReading | undefined, retry: CpuRetry) => Promise<void> · [run.ts:245](../../../../packages/vibestack/src/run.ts#L245)
- **`Priority`** *(type)* — How many programs run at once; the others wait for one to end, higher priority first. (0 | 1 | 2) · [run.ts:328](../../../../packages/vibestack/src/run.ts#L328)
- **`SlotOptions`** *(interface)* — `global?: boolean`, `slots?: number`, `memoryKey?: string` · [run.ts:329](../../../../packages/vibestack/src/run.ts#L329)
- **`SlotWaiter`** *(interface)* — `global: boolean`, `want: number`, `ready: () => boolean`, `grant: (owned: { count: number; slots: number[] }) => void` · [run.ts:330](../../../../packages/vibestack/src/run.ts#L330)
- **`Outcome`** *(interface)* — What a program said: its exit status, all it wrote, and why it was stopped, if it was. (`status: number`, `stdout: string`, `stderr: string`, `stopped?: string`) · [run.ts:766](../../../../packages/vibestack/src/run.ts#L766)
- **`Worker`** *(interface)* — A Node process that runs one job after another (simulator.ts), for the program it was started for, as that program was when it loaded it: the same `owner`, the object that names one inventory of an installation (cache.ts), and the same script, as its stamp was then, flags and environment. While it waits for a job it keeps nothing of the check's alive. A job ends when the worker says how, or as stopped when the worker ends first. (`child: ChildProcess`, `owner: object`, `key: string`, `ready: boolean`, `heavy: boolean`, `idleSince: number`, `queued?: Job`, `job?: { take: (stream: "stdout" | "stderr", chunk: string) => void; end: (sta…`) · [run.ts:970](../../../../packages/vibestack/src/run.ts#L970)
- **`ParsedCommand`** *(interface)* — readonly `command: string`, readonly `args: string[]`, readonly `env: Record<string, string>` · [run.ts:1155–1159](../../../../packages/vibestack/src/run.ts#L1155-L1159)

## Behavior

### `onPath(name)`

The executable named `name` that the PATH finds first.

*Takes `name` (`string`).*

Finds the matching item in `(process.env.PATH ?? "").split(path.delimiter).filter(Boolean)
  .flatMap((dir) => (WINDOWS ? [".exe", ".cmd", ""] : [""]).map((ext) => path.join(dir, name + ext)))` ((file) => { try { fs.accessSync(file, fs.constants.X_OK); r…).

*Source: [run.ts:28–31](../../../../packages/vibestack/src/run.ts#L28-L31)*

### `cachedDafnyDir()`

The managed Dafny 4.11 cache directory (`~/.cache/vibestack/dafny/4.11`).

Returns the result of `path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"), "vibestack",…`.

*Source: [run.ts:34](../../../../packages/vibestack/src/run.ts#L34)*

### `findDafny()`

Locate Dafny in the managed vibestack cache first (respecting XDG_CACHE_HOME), then on PATH, then default ~/.cache.

*Returns `string | undefined`.*

- Sets `binName` to `"dafny.exe"` when `WINDOWS`, otherwise `"dafny"`.
- Sets `executable` to `(candidate: string) => { try { fs.accessSync(candidate, fs.constants.X_OK); return …`.
- Calls `path.join(cachedDafnyDir(), binName)` (as `managed`).
- Returns `managed` if `executable(managed)`.
- Calls `onPath("dafny")` — The executable named `name` that the PATH finds first. (as `fromPath`).
- Returns `fromPath` if `fromPath`.
- Calls `path.join(os.homedir(), ".cache", "vibestack", "dafny", "4.11", binName)` (as `fallback`).
- Returns `fallback !== managed && executable(fallback) ? fallback : undefined`.

*Source: [run.ts:37–51](../../../../packages/vibestack/src/run.ts#L37-L51)*

### `escapeRegex(text)`

*Takes `text` (`string`); returns `string`.*

Returns the result of `text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.

*Source: [run.ts:53](../../../../packages/vibestack/src/run.ts#L53)*

### `relativeTo(root, text)`

What a tool printed, with each absolute path into `root`, as given or as resolved, written relative to it: the same text in every checkout, so that a result remembered in one is the result another computes (cache.ts, `openCache`).

*Takes `root` (`string`) and `text` (`string`); returns `string`.*

- Calls `checkoutPaths.get(root)` (as `pattern`).
- **If** `pattern` is missing or false:
  - Calls `[...new Set([path.resolve(root), fs.realpathSync(root)])].sort((a, b) => b.length - a.l…` (as `spellings`).
  - Updates `Stores `root` → `pattern = new RegExp(`(?<![\\w.@+\\\\/-])(?:${s…` in `checkoutPaths``.
- Returns the result of `text.replace(pattern, (at) => /[\\/]$/.test(at) ? "" : ".")`.

*Source: [run.ts:59–66](../../../../packages/vibestack/src/run.ts#L59-L66)*

### `formatStamp(s)`

Format stat fields that change whenever a file or link is written again.

*Takes `s` (`fs.BigIntStats`); returns `string`.*

Returns ``${s.dev}:${s.ino}:${s.size}:${s.mtimeNs}:${s.ctimeNs}:${s.mode & 0o700n}``.

*Source: [run.ts:68](../../../../packages/vibestack/src/run.ts#L68)*

### `stamp(files)`

Installed files as they are: a reinstall writes them again, at a new inode, size or modification or change time, which a copy or an archive cannot set back.

*Takes `files` (`string[]`); returns `string`.*

Returns the result of `files.map((f) => formatStamp(fs.statSync(f, { bigint: true }))).join(" ")`.

*Source: [run.ts:71](../../../../packages/vibestack/src/run.ts#L71)*

### `findBin(cmd, root)`

An executable from the toolchain's dependencies, wherever npm put it: beside the tools, or in the project.

*Takes `cmd` (`string`) and `root` (`string`); returns `string | undefined`.*

Returns `localBin(cmd, path.join(import.meta.dirname, "..")) ?? localBin(cmd, root)`.

*Source: [run.ts:74–76](../../../../packages/vibestack/src/run.ts#L74-L76)*

### `localBin(cmd, root)`

*Takes `cmd` (`string`) and `root` (`string`); returns `string | undefined`.*

- Sets `name` to ``${cmd}.cmd`` when `WINDOWS`, otherwise `cmd`.
- **For let dir = root; ; dir = path.dirname(dir):**
  - Calls `path.join(dir, "node_modules/.bin", name)` (as `candidate`).
  - Returns `candidate` if `fs.existsSync(candidate)`.
  - Returns `undefined` if `dir` is `path.dirname(dir)`.

*Source: [run.ts:78–86](../../../../packages/vibestack/src/run.ts#L78-L86)*

### `bin(cmd, root)`

*Takes `cmd` (`string`) and `root` (`string`); returns `string`.*

Calls `findBin(cmd, root)` — An executable from the toolchain's dependencies, wherever npm put it: beside the tools, or in the project. (as `exe`), returns `exe` if `exe`, and throws `Error`.

*Source: [run.ts:87–91](../../../../packages/vibestack/src/run.ts#L87-L91)*

### `seconds(time?)`

`[[days-]hours:]minutes:seconds` as seconds.

*Takes optional `time` (`string`); returns `number`.*

Sets `[days, clock]` to `time.split("-")` when `time.includes("-")`, otherwise `["0", time]`, then returns `Number(days) * 86400 + clock.split(":").reduce((sum, part) => sum * 60 + Number(part), 0)`.

*Source: [run.ts:94](../../../../packages/vibestack/src/run.ts#L94)*

### `processTable(output)`

*Takes `output` (`string`); returns `number[][]`.*

Returns the result of `output.trim().split("\n").filter(Boolean).map((line) => { const [pid, parent, group, ti…`.

*Source: [run.ts:98–101](../../../../packages/vibestack/src/run.ts#L98-L101)*

### `processes()`

*Returns `number[][]`.*

Returns `[]` if `WINDOWS`, calls `spawnSync("ps", psArgs, { encoding: "utf8", timeout: ACCOUNTING_TIMEOUT, killSignal: "S…` (as `snapshot`), and returns `snapshot.status === 0 && !snapshot.error ? processTable(snapshot.stdout) : []`.

*Source: [run.ts:102–106](../../../../packages/vibestack/src/run.ts#L102-L106)*

### `readCounters(command, args, stopSignal)`

*Takes `command` (`string`), `args` (`string[]`), and `stopSignal` (`AbortSignal`); asynchronously returns `Promise<string>`.*

Returns `""` if `stopSignal.aborted`, then returns `new Promise<string>((resolve) => { let child: ChildProcess; try { child = spawn(command, …`.

*Source: [run.ts:108–147](../../../../packages/vibestack/src/run.ts#L108-L147)*

### `startedBy(child, table)`

The processes in `table` that `child` started, itself included.

*Takes `child` (`ChildProcess`) and `table` (`number[][]`); returns `number[][]`.*

- Sets `started` to `new Set([child.pid])`.
- Calls `table.filter(([pid]) => pid === child.pid)` (as `ordered`).
- **For let grew = true; grew; :**
  - Updates `grew = false`.
  - **For each `row` in `table`:**
    - Sets `[pid, parent]` to `row`.
    - If `started` does not contain `parent` or `started` already contains `pid`, skips to the next iteration.
    - Calls `started.add(pid)`.
    - Appends `row` to `ordered`.
    - Updates `grew = true`.
- Returns `ordered`.

*Source: [run.ts:150–164](../../../../packages/vibestack/src/run.ts#L150-L164)*

### `cpuCounters(pids, table, signal)`

*Takes `pids` (`number[]`), `table` (`number[][]`), and `signal` (`AbortSignal`); asynchronously returns `Promise<Map<number, number>>`.*

- Sets `readings` to `new Map<number, number>()`.
- Returns `readings` if `pids.length` is missing or false.
- **If** `process.platform` is "darwin":
  - Awaits `readCounters("/usr/bin/osascript", ["-l", "JavaScript", "-e", darwinCpu, ...pids.map(St…` (as `output`).
  - Calls `output.trim().split("\n")` (as `[first, ...rows]`).
  - Calls `Buffer.from(first, "base64")` (as `clock`).
  - Returns `readings` if `clock.length` is not `8` or `!clock.readUInt32LE(4)` or `rows.length` is not `pids.length`.
  - Sets `secondsPerTick` to `clock.readUInt32LE(0) / clock.readUInt32LE(4) / 1e9`.
  - **For each `[index, row]` in `rows.entries()`:**
    - Calls `Buffer.from(row, "base64")` (as `usage`).
    - If `usage.length` is not `144`, skips to the next iteration.
    - Sets `own` to `usage.readBigUInt64LE(16) + usage.readBigUInt64LE(24)`.
    - Sets `reaped` to `usage.readBigUInt64LE(96) + usage.readBigUInt64LE(104)`.
    - Saves `pids[index]` in `readings`.
- **Otherwise:**
  - **If** `process.platform` is "linux":
    - **If** `linuxTicksPerSecond` is missing:
      - Calls `Number(await readCounters("getconf", ["CLK_TCK"], signal))` (as `rate`).
      - Returns `readings` if `!(rate > 0)`.
      - Updates `linuxTicksPerSecond = rate`.
    - Sets `rate` to `linuxTicksPerSecond`.
    - **For each `pid` in `pids`:**
      - **Tries the following:**
        - Awaits `fs.promises.readFile(`/proc/${pid}/stat`, { encoding: "utf8", signal })` (as `stat`).
        - Calls `stat.slice(stat.lastIndexOf(")") + 2).split(" ")` (as `fields`).
        - Calls `fields.slice(11, 15).map(Number)` (as `ticks`).
        - If `ticks.length` is `4` and `ticks.every(Number.isFinite)`, saves `pid` in `readings`.
        **On failure:**
          - Skips to the next iteration.
  - **Otherwise:**
    - **For each `[pid, , , time]` in `table`:**
      - Saves `pid` in `readings`.
- Returns `readings`.

*Source: [run.ts:178–213](../../../../packages/vibestack/src/run.ts#L178-L213)*

### `toolCpuSeconds(children, signal?)`

*Takes `children` (`ChildProcess[]`) and optional `signal` (`AbortSignal`); asynchronously returns `Promise<(CpuReading | undefined)[]>`.*

- Calls `AbortSignal.timeout(WATCH)` (as `deadline`).
- Sets `observation` to `AbortSignal.any([signal, deadline])` when `signal`, otherwise `deadline`.
- Calls `processTable(await readCounters("ps", psArgs, observation))` (as `table`).
- Calls `children.map(child => { const leader = child.exitCode === null && child.signalCode === …` (as `trees`).
- Awaits `cpuCounters([...new Set(trees.flatMap(tree => tree.pids))], table, observation)` (as `counters`).
- Returns the result of `trees.map(({ leader, pids }) => { if (leader !== undefined && !counters.has(leader)) re…`.

*Source: [run.ts:217–242](../../../../packages/vibestack/src/run.ts#L217-L242)*

### `watchCpu(child, check)`

*Takes `child` (`ChildProcess`) and `check` (`CpuWatcher`); returns `() => void`.*

- Saves `child` in `watched`.
- Updates `watchTimer ??= setInterval(async () => { if (polling) return; const cycle …`.
- Removes `child` from `watched`.
- **If** `watched.size` is missing or false:
  - Calls `polling?.abort()`.
  - Calls `clearInterval(watchTimer)`.
  - Updates `watchTimer = undefined`.

*Source: [run.ts:249–276](../../../../packages/vibestack/src/run.ts#L249-L276)*

### `signal(child, name, table?)`

Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it.

*Takes `child` (`ChildProcess`), `name` (`NodeJS.Signals`), and optional `table` (`number[][]`).*

- Sets `own` to `table.find(([pid]) => pid === process.pid)?.[2]`.
- Sets `groups` to `new Set([child.pid, ...startedBy(child, table).flatMap(([, , group]) => group === o…`.
- **For each `group` in `groups`:**
  - **Tries the following:**
    - **If** `WINDOWS` is missing or false and `group`:
      - Calls `process.kill(-group, name)`.
    - **Otherwise:**
      - Calls `child.kill(name)`.
    **On failure:** handles it with ``.

*Source: [run.ts:279–285](../../../../packages/vibestack/src/run.ts#L279-L285)*

### `endAll()`

- Calls `polling?.abort()`.
- Calls `globalSlots.cleanup()`.
- Sets `table` to `processes()` when `ending.size`, otherwise `[]`.
- **For each `[child, name]` in `ending`:**
  - Calls `signal(child, name, table)` — Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it..

*Source: [run.ts:289–294](../../../../packages/vibestack/src/run.ts#L289-L294)*

### `(module top-level)`

Calls `process.once("exit", endAll)`.

*Source: [run.ts:295](../../../../packages/vibestack/src/run.ts#L295)*

### `(ForOfStatement)()`

Reads `for (const name of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.once(name, () => { endAll(); p…`.

*Source: [run.ts:296](../../../../packages/vibestack/src/run.ts#L296)*

### `endsWithTheCheck(child, name)`

*Takes `child` (`ChildProcess`) and `name` (`NodeJS.Signals`).*

- Saves `child` in `ending`.
- **For each `over` in `["close", "error"] as const`:**
  - Calls `child.once(over, () => ending.delete(child))`.

*Source: [run.ts:298–301](../../../../packages/vibestack/src/run.ts#L298-L301)*

### `startAttached(exe, args, cwd, stdio?, env?, endSignal?)`

*Takes `exe` (`string`), `args` (`string[]`), `cwd` (`string`), optional `stdio` (`StdioOptions`), optional `env` (`NodeJS.ProcessEnv`), and optional `endSignal` (`"SIGTERM" | "SIGKILL"`).*

Calls `spawnable(exe, args)` — On Windows anything but an .exe (an npm .cmd shim, or a name on the PATH) needs a shell, which reads each argument quoted for cmd.exe. (as `{ command, argv, shell }`), calls `spawn(command, argv, { cwd, env, stdio, shell, detached: !WINDOWS })` (as `child`), calls `endsWithTheCheck(child, endSignal)`, and returns `child`.

*Source: [run.ts:303–308](../../../../packages/vibestack/src/run.ts#L303-L308)*

### `stopAttached(child)`

*Takes `child` (`ChildProcess`).*

- Returns if `ending` does not contain `child` or `child.pid` is missing or false.
- Calls `processes()` (as `table`).
- **If** `child.exitCode` is not null or `child.signalCode` is not null:
  - Calls `signal(child, "SIGKILL", table)` — Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it..
  - Returns.
- Sets `finish` to `() => { clearTimeout(timer); child.off("exit", finish); signal(child, "SIGKILL", ta…`.
- Calls `setTimeout(finish, 5_000)` (as `timer`).
- Calls `child.once("exit", finish)`.
- Calls `signal(child, "SIGTERM", table)` — Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it..

*Source: [run.ts:310–325](../../../../packages/vibestack/src/run.ts#L310-L325)*

### `SLOTS`

Calls `availableParallelism()` (as `SLOTS`).

*Source: [run.ts:331](../../../../packages/vibestack/src/run.ts#L331)*

### `globalSlots`

*Returns `{ tryAcquireOne: () => number | undefined; releaseSlots: (slotIds: number[]) => void; hasForeignWaiter: () => boolean; updateWaiting: (isWaiting: boolean) => void; registerActive:…`.*

Calls `(() => { const dirOf = () => path.join(process.env.XDG_CACHE_HOME || path.join(os.homed…` (as `globalSlots`).

*Source: [run.ts:337–599](../../../../packages/vibestack/src/run.ts#L337-L599)*

### `registerActivePeer()`

Register this process as an active check peer for cross-process concurrency scaling.

*Returns `() => void`.*

Returns the result of `globalSlots.registerActive()`.

*Source: [run.ts:602](../../../../packages/vibestack/src/run.ts#L602)*

### `activePeerCount()`

How many live vibestack checks/tools are currently active on this machine (at least 1).

*Returns `number`.*

Returns the result of `globalSlots.activeCount()`.

*Source: [run.ts:605](../../../../packages/vibestack/src/run.ts#L605)*

### `hasGlobalWaiter()`

*Returns `boolean`.*

- **For each `queue` in `waiting`:**
  - **For each `w` in `queue`:**
    - Returns `true` if `w.global` and `w.ready()`.
- Returns `false`.

*Source: [run.ts:607–610](../../../../packages/vibestack/src/run.ts#L607-L610)*

### `totalWaiting()`

*Returns `number`.*

Returns `waiting[0].size + waiting[1].size + waiting[2].size`.

*Source: [run.ts:612–614](../../../../packages/vibestack/src/run.ts#L612-L614)*

### `waitForSlot(signal, priority, global, want, ready, claim)`

*Takes `signal` (`AbortSignal | undefined`), `priority` (`Priority`), `global` (`boolean`), `want` (`number`), `ready` (`() => boolean`), and `claim` (`() => void`); returns `Promise<{ count: number; slots: number[]; } | undefined>`.*

Sets `queue` to `waiting[priority]`, then returns `new Promise((settle) => { const waiter: SlotWaiter = { global, want, ready, grant: (owned…`.

*Source: [run.ts:616–638](../../../../packages/vibestack/src/run.ts#L616-L638)*

### `pumpWaiters()`

Calls `Math.max(1, SLOTS)` (as `limit`), sets `globalFull` to `false`, reads `outer: while (busy < limit) { for (const queue of waiting) { for (const next of queue) …`, and calls `globalSlots.updateWaiting(hasGlobalWaiter())`.

*Source: [run.ts:640–677](../../../../packages/vibestack/src/run.ts#L640-L677)*

### `releaseSlot(count, ownedSlots)`

*Takes `count` (`number`) and `ownedSlots` (`number[]`).*

- Calls `Math.max(1, SLOTS)` (as `limit`).
- **If** `ownedSlots` is non-empty and `globalSlots.hasForeignWaiter()`:
  - Calls `globalSlots.releaseSlots(ownedSlots)`.
  - Updates `busy -= count`.
  - Reads `outer: while (busy < limit) { for (const queue of waiting) { for (const next of queue) …`.
  - **If** `hasGlobalWaiter()`:
    - Calls `setImmediate(pumpWaiters)`.
  - **Otherwise:**
    - Calls `globalSlots.updateWaiting(false)`.
  - Returns.
- Sets `remaining` to `count`.
- Sets `globalFull` to `false`.
- Reads `outer: while (remaining > 0) { for (const queue of waiting) { for (const next of queue)…`.
- If `ownedSlots` is non-empty, calls `globalSlots.releaseSlots(ownedSlots)`.
- Updates `busy -= remaining`.
- **If** `busy` is below `limit` and `totalWaiting()` exceeds `0`:
  - Calls `pumpWaiters()`.
- **Otherwise:**
  - Calls `globalSlots.updateWaiting(hasGlobalWaiter())`.

*Source: [run.ts:679–763](../../../../packages/vibestack/src/run.ts#L679-L763)*

### `inSlot(cancellation, priority, work, options, heavy, park)`

Do `work` once fewer than SLOTS programs are running, unless `cancellation` comes first.

*Takes `cancellation` (`AbortSignal | undefined`), `priority` (`Priority`), `work` (`(granted: number) => Promise<Outcome | undefined>`), `options` (`SlotOptions`), `heavy` (`string | undefined`), and `park` (`() => void`); asynchronously returns `Promise<Outcome | undefined>`.*

- Sets `canceled` to `{ status: -1, stdout: "", stderr: "", stopped: "proof work was canceled after simul…`.
- Returns `canceled` if `cancellation?.aborted`.
- Calls `Math.max(1, SLOTS)` (as `limit`).
- Calls `Math.max(1, Math.min(limit, options?.slots ?? 1))` (as `want`).
- Sets `wantGlobal` to `options?.global ?? false`.
- Sets `ready` to `() => heavy === undefined || (heavyJobs.get(heavy) ?? 0) < maxHeavy`.
- Sets `claim` to `() => { if (heavy !== undefined) heavyJobs.set(heavy, (heavyJobs.get(heavy) ?? 0) +…`.
- Sets `count` to `0`.
- Sets `slots` to `[]`.
- **If** `busy` is below `limit` and `ready()`:
  - **If** `wantGlobal` is missing or false:
    - Updates `count = 1`.
    - Increments `busy`.
  - **Otherwise:**
    - Calls `globalSlots.tryAcquireOne()` (as `first`).
    - **If** `first` is present:
      - Updates `count = 1`.
      - Increments `busy`.
      - If `first` is at least `0`, appends `first` to `slots`.
      - Sets `maxGrant` to `want > 1 && !globalSlots.hasForeignWaiter() ? Math.min(want, 1 + Math.max(0, limit …`.
      - **For count < maxGrant && busy < limit:**
        - Calls `globalSlots.tryAcquireOne()` (as `extra`).
        - If `extra` is missing, exits the loop.
        - Increments `count`.
        - Increments `busy`.
        - If `extra` is at least `0`, appends `extra` to `slots`.
- **If** `count` exceeds `0`:
  - Calls `claim()`.
- **Otherwise:**
  - Calls `park()`.
  - Awaits `waitForSlot(cancellation, priority, wantGlobal, want, ready, claim)` (as `acquired`).
  - Returns `canceled` if `acquired` is missing or false.
  - Updates `count = acquired.count`.
  - Updates `slots = acquired.slots`.
- **Runs with guaranteed cleanup:**
  - Returns `cancellation?.aborted ? canceled : await work(count)`.
  **Always afterwards:**
    - **If** `heavy` is present:
      - Sets `active` to `heavyJobs.get(heavy)! - 1`.
      - **If** `active` is `0`:
        - Removes `heavy` from `heavyJobs`.
      - **Otherwise:**
        - Saves `heavy` in `heavyJobs`.
    - Calls `releaseSlot(count, slots)`.

*Source: [run.ts:769–820](../../../../packages/vibestack/src/run.ts#L769-L820)*

### `supervise(child, name, cancellation, end, fromFirstReading?)`

Watch `child` while it does one piece of work, and keep what it writes. Work that writes too much, runs too long or is canceled is stopped: `child`'s group is killed and `end` called. Its processor time counts from when it started, or, for a worker that did other work before (`serve`), from the first reading.

*Takes `child` (`ChildProcess`), `name` (`string`), `cancellation` (`AbortSignal | undefined`), `end` (`() => void`), and optional `fromFirstReading` (`boolean`); returns `{ take: (stream: "stdout" | "stderr", chunk: string) => void; close: () => void; outcome: (status: number, by?: NodeJS.Signals | null, ended?: string) => Outcome; }`.*

- Calls `Date.now()` (as `started`).
- Sets `output` to `{ stdout: "", stderr: "" }`.
- Sets `stopped` to `undefined`.
- Sets `stop` to `(why: string, table = processes()) => { stopped ??= `${name} ${why} and was stopped…`.
- Sets `unabort` to `cancellation && addAbortListener(cancellation, () => { let table = abortedTables.ge…`.
- Sets `minutes` to `TOOL_TIMEOUT / 60_000`.
- Sets `base` to `undefined` when `fromFirstReading`, otherwise `0`.
- Sets `counted` to `(reading: CpuReading | undefined): CpuReading | undefined => reading && { ...readin…`.
- Sets `lastComplete` to `undefined`.
- Sets `observedAt` to `started`.
- Sets `partialHigh` to `new Map<number, number>()`.
- Sets `observe` to `(sample: CpuReading | undefined, now: number) => { if (!sample) return; if (sample.…`.
- Calls `watchCpu(child, async (reading, retry) => { const now = Date.now(), ran = now - started…` (as `unwatch`).
- Sets `take` to `(stream: "stdout" | "stderr", chunk: string) => { if (output[stream].length > OUTPU…`.
- Sets `watching` to `true`.
- Sets `close` to `() => { if (!watching) return; watching = false; unabort?.[Symbol.dispose](); unwat…`.
- Sets `outcome` to `(status: number, by?: NodeJS.Signals | null, ended?: string): Outcome => { close();…`.
- Returns `{ take, close, outcome }`.

*Source: [run.ts:827–895](../../../../packages/vibestack/src/run.ts#L827-L895)*

### `spawnable(exe, args, windows?)`

On Windows anything but an .exe (an npm .cmd shim, or a name on the PATH) needs a shell, which reads each argument quoted for cmd.exe.

*Takes `exe` (`string`), `args` (`readonly string[]`), and optional `windows` (`boolean`); returns `{ command: string; argv: string[]; shell: boolean; }`.*

Sets `shell` to `windows && !/\.exe$/i.test(exe)`, sets `quote` to `(a: string) => (shell ? quoteCmdArg(a) : a)`, and returns `{ command: quote(exe), argv: args.map(quote), shell }`.

*Source: [run.ts:898–902](../../../../packages/vibestack/src/run.ts#L898-L902)*

### `quoteCmdArg(a)`

*Takes `a` (`string`); returns `string`.*

- Throws `Error` if `/[\r\n\0]/.test(a)`.
- Returns `'""'` if `a` is "".
- Returns `a` if `!/[\s"&|<>^%()!,;=]/.test(a)`.
- Calls `a.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\+)$/, "$1$1")` (as `escaped`).
- Returns ``"${escaped.replace(/%/g, '"^%"')}"``.

*Source: [run.ts:904–910](../../../../packages/vibestack/src/run.ts#L904-L910)*

### `exec(exe, args, cwd, env?, input?, cancellation?, priority?, slotOptions?)`

Run a program to the end, once fewer than SLOTS are running, and return what it wrote. One that cannot be started is an error; one that writes too much, runs too long or is killed by a signal is stopped, and `stopped` says so.

*Takes `exe` (`string`), `args` (`string[] | ((slots: number) => string[])`), `cwd` (`string`), optional `env` (`NodeJS.ProcessEnv`), optional `input` (`string | Uint8Array`), optional `cancellation` (`AbortSignal`), optional `priority` (`Priority`), and optional `slotOptions` (`SlotOptions`); returns `Promise<Outcome>`.*

Calls `LEAF_TOOLS.has(path.basename(exe).replace(/\.(?:cmd|exe)$/i, "").toLowerCase())` (as `leaf`), sets `options` to `{ global: slotOptions?.global ?? leaf, slots: slotOptions?.slots }`, sets `memKey` to `slotOptions?.memoryKey ?? memoryKey(exe, args)`, and returns the result of `withProgramCapacity(memKey, cancellation, priority, options, undefined, (held, granted)…`.

*Source: [run.ts:916–940](../../../../packages/vibestack/src/run.ts#L916-L940)*

### `withProgramCapacity(key, cancellation, priority, slots, heavy, start)`

*Takes `key` (`string`), `cancellation` (`AbortSignal | undefined`), `priority` (`Priority`), `slots` (`SlotOptions`), `heavy` (`string | undefined`), and `start` (`(held: Lease, count: number) => Promise<Outcome>`); asynchronously returns `Promise<Outcome>`.*

- Calls `requestMemory(key)` (as `memory`).
- **Runs with guaranteed cleanup:**
  - **For ; ; :**
    - Awaits `inSlot(cancellation, priority, async (count) => { const held = memory.tryAcquire(); if …` — Do `work` once fewer than SLOTS programs are running, unless `cancellation` comes first. (as `outcome`).
    - Returns `outcome` if `outcome`.
    - Awaits `memory.retry(cancellation)`.
  **Always afterwards:** calls `memory.park()`.

*Source: [run.ts:942–955](../../../../packages/vibestack/src/run.ts#L942-L955)*

### `memoryKey(exe, args)`

What a program's memory is learned under: the project it runs for, the program and what it was asked to do.

*Takes `exe` (`string`) and `args` (`string[] | ((slots: number) => string[])`); returns `string`.*

Calls `path.basename(exe).replace(/\.(?:cmd|exe)$/i, "")` (as `tool`), sets `sub` to `""` when `args` is a function, otherwise `args.find((arg) => !arg.startsWith("-")) ?? ""`, and returns the result of `programKey(tool, sub ? path.basename(sub) : "")`.

*Source: [run.ts:958–962](../../../../packages/vibestack/src/run.ts#L958-L962)*

### `envKeyFor`

*Returns `(env: NodeJS.ProcessEnv | undefined) => string`.*

Calls `(() => { const frozen = new WeakMap<NodeJS.ProcessEnv, string>(); let snapshot: [string…` (as `envKeyFor`).

*Source: [run.ts:973–993](../../../../packages/vibestack/src/run.ts#L973-L993)*

### `hold(child, held)`

*Accepts props `child` and `held` (`boolean`).*

- **For each `handle` in `[child, child.channel, child.stdout as Socket | null, child…`:**
  - **If** `held`:
    - Calls `handle?.ref()`.
  - **Otherwise:**
    - Calls `handle?.unref()`.

*Source: [run.ts:995–1000](../../../../packages/vibestack/src/run.ts#L995-L1000)*

### `retire(worker)`

*Takes `worker` (`Worker`).*

Removes `worker` from `workers`, then calls `signal(worker.child, "SIGKILL")` — Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it.

*Source: [run.ts:1001–1004](../../../../packages/vibestack/src/run.ts#L1001-L1004)*

### `trimIdle()`

- Updates `trimming = undefined`.
- Calls `[...workers].filter((w) => !w.job).sort((a, b) => b.idleSince - a.idleSince).slice(KEPT…` (as `idle`).
- **For each `worker` in `idle`:**
  - If `performance.now() - worker.idleSince` is at least `IDLE_GRACE`, calls `retire(worker)`.
- If `idle.some((w) => workers.has(w))`, updates `trimming = setTimeout(trimIdle, IDLE_GRACE).unref()`.

*Source: [run.ts:1014–1019](../../../../packages/vibestack/src/run.ts#L1014-L1019)*

### `(module top-level)`

Calls `process.on("beforeExit", () => { for (const worker of workers) { workers.delete(worker)…`.

*Source: [run.ts:1020–1026](../../../../packages/vibestack/src/run.ts#L1020-L1026)*

### `startWorker(owner, key, script, flags, env, heavy)`

*Takes `owner` (`object`), `key` (`string`), `script` (`string`), `flags` (`string[]`), `env` (`NodeJS.ProcessEnv | undefined`), and `heavy` (`boolean`); returns `Worker`.*

- **If** `workers.size` is at least `SLOTS`:
  - Sets `idle` to `[...workers].filter((w) => !w.job).sort((a, b) => (Number(a.heavy) - Number(b.heavy…`.
  - If `idle`, calls `retire(idle)`.
- Calls `spawn(process.execPath, [...flags, script], { cwd: path.dirname(script), env, stdio: ["…` (as `child`).
- Calls `endsWithTheCheck(child, "SIGKILL")`.
- Sets `worker` to `{ child, owner, key, ready: false, heavy, idleSince: performance.now() }`.
- Calls `workers.add(worker)`.
- **For each `stream` in `["stdout", "stderr"] as const`:**
  - Calls `child[stream]!.setEncoding("utf8").on("data", (chunk: string) => worker.job?.take(strea…`.
- Calls `child.on("message", (said: Said) => { if ("ready" in said) { worker.ready = true; const…`.
- Calls `child.on("error", (error) => { if (child.pid !== undefined) return; workers.delete(work…`.
- Calls `child.once("close", (code, by) => { workers.delete(worker); worker.job?.end(code ?? -1,…`.
- Returns `worker`.

*Source: [run.ts:1028–1062](../../../../packages/vibestack/src/run.ts#L1028-L1062)*

### `maxHeavy`

*Returns `number`.*

Calls `Math.min(SLOTS, Math.max(2, Math.min(4, Math.ceil(SLOTS / 2))))` (as `maxHeavy`).

*Source: [run.ts:1064](../../../../packages/vibestack/src/run.ts#L1064)*

### `serve(owner, script, flags, env, job, cancellation?, priority?, scriptStamp?, memKey?)`

Run `job` on a worker started from `script` for `owner`, once fewer than SLOTS programs are running, and return what it wrote, as `exec` does for a program it starts. A worker that is stopped, or that ends during a job, is replaced by a new one for the next job.

*Takes `owner` (`object`), `script` (`string`), `flags` (`string[]`), `env` (`NodeJS.ProcessEnv | undefined`), `job` (`Job`), optional `cancellation` (`AbortSignal`), optional `priority` (`Priority`), optional `scriptStamp` (`string`), and optional `memKey` (`string`); asynchronously returns `Promise<Outcome>`.*

Sets `key` to ``${JSON.stringify([process.execPath, script, scriptStamp ?? stamp([script]), flags]…`, sets `wantsHeavy` to `job.args[0] !== "run"`, sets `workerMemKey` to `memKey ?? programKey(path.basename(script, path.extname(script)), job.args[0] ?? "")`, and returns the result of `withProgramCapacity(workerMemKey, cancellation, priority, { global: true, slots: 1 }, w…`.

*Source: [run.ts:1072–1112](../../../../packages/vibestack/src/run.ts#L1072-L1112)*

### `startGroup(command, cwd, env?)`

A shell command in a process group of its own, so that stopping it stops what it started too; `stop` waits until it has closed.

*Takes `command` (`string`), `cwd` (`string`), and optional `env` (`NodeJS.ProcessEnv`); returns `{ child: any; closed: Promise<void>; stop: () => Promise<void>; }`.*

- Calls `spawn(command, { cwd, env, shell: true, detached: !WINDOWS, stdio: ["pipe", "pipe", "pi…` (as `child`).
- Sets `closed` to `new Promise<void>((resolve) => { let settled = false; const done = () => { if (!set…`.
- Calls `endsWithTheCheck(child, "SIGKILL")`.
- Sets `stop` to `async () => { signal(child, "SIGTERM", processes()); const timer = setTimeout(() =>…`.
- Returns `{ child, closed, stop }`.

*Source: [run.ts:1115–1126](../../../../packages/vibestack/src/run.ts#L1115-L1126)*

### `runDriver(root, name, command, cwd, check)`

*Takes `root` (`string`), `name` (`string`), `command` (`string`), `cwd` (`string`), and `check` (`(child: ReturnType<typeof startGroup>["child"]) => Promise<…`); asynchronously returns `Promise<string | undefined>`.*

Awaits `withProgramCapacity(programKey("driver", name, root), undefined, 1, { global: false }, …` (as `outcome`), then returns `outcome.status === 0 ? undefined : outcome.stderr`.

*Source: [run.ts:1128–1141](../../../../packages/vibestack/src/run.ts#L1128-L1141)*

### `NEEDS_DAFNY`

What the proof stage needs installed.

*Returns `"the proof stage needs Dafny 4.11 on PATH or installed via `pnpm exec vibestack doctor --install-dafny`: https://github.com/dafny-lang/dafny/releases"`.*

Sets `NEEDS_DAFNY` to `"the proof stage needs Dafny 4.11 on PATH or installed via `pnpm exec vibestack doc…`.

*Source: [run.ts:1144](../../../../packages/vibestack/src/run.ts#L1144)*

### `run(cmd, args, cwd, input?)`

Run a tool from the toolchain, or Dafny, and return whether it succeeded and all it wrote.

*Takes `cmd` (`string`), `args` (`string[]`), `cwd` (`string`), and optional `input` (`string`); asynchronously returns `Promise<{ ok: boolean; out: string; status: number; stderr: string; }>`.*

Sets `exe` to `(findDafny() ?? cmd)` when `cmd` is "dafny", otherwise `bin(cmd, cwd)`, awaits `exec(exe, args, cwd, undefined, input, undefined, 1, { global: LEAF_TOOLS.has(cmd) }).c…` (as `r`), and returns `{ ok: r.status === 0 && !r.stopped, out: `${r.stdout}${r.stderr}${r.stopped ? `\n${r.stop…`.

*Source: [run.ts:1147–1153](../../../../packages/vibestack/src/run.ts#L1147-L1153)*

### `parseCommandString(command)`

Split a configured command string into `{ command, args, env }`, extracting leading `KEY=VALUE` assignments without invoking a shell.

*Takes `command` (`string`); returns `ParsedCommand | undefined`.*

- Sets `tokens` to `[]`.
- Sets `current` to `""`.
- Sets `quote` to `null`.
- Sets `inToken` to `false`.
- Sets `sawEq` to `false`.
- Sets `quotedBeforeEq` to `false`.
- **For let i = 0; i < command.length; i += 1:**
  - Sets `ch` to `command[i]`.
  - **If** `quote`:
    - **If** `ch` is "\\" and `quote` is '"' and `i + 1` is below `command.length`:
      - Updates `current += command[++i]`.
    - **Otherwise:**
      - **If** `ch` is `quote`:
        - Updates `quote = null`.
      - **Otherwise:**
        - Updates `current += ch`.
  - **Otherwise:**
    - **If** `ch` is "'" or `ch` is '"':
      - If `sawEq` is missing or false, updates `quotedBeforeEq = true`.
      - Updates `quote = ch`.
      - Updates `inToken = true`.
    - **Otherwise:**
      - **If** `/\s/.test(ch)`:
        - **If** `inToken`:
          - Appends `{ value: current, quotedBeforeEq }` to `tokens`.
          - Updates `current = ""`.
          - Updates `inToken = false`.
          - Updates `sawEq = false`.
          - Updates `quotedBeforeEq = false`.
      - **Otherwise:**
        - If `ch === "="`, updates `sawEq = true`.
        - Updates `current += ch`.
        - Updates `inToken = true`.
- If `inToken`, appends `{ value: current, quotedBeforeEq }` to `tokens`.
- Returns `undefined` if `tokens` is empty.
- Sets `env` to `{}`.
- Sets `idx` to `0`.
- **For idx < tokens.length:**
  - Sets `tok` to `tokens[idx]`.
  - If `tok.quotedBeforeEq`, exits the loop.
  - Calls `LEADING_ENV_ASSIGN_RE.exec(tok.value)` (as `match`).
  - If `match` is missing or false, exits the loop.
  - Updates `env[match[1]!] = match[2]!`.
  - Updates `idx += 1`.
- Returns `undefined` if `idx` is at least `tokens.length`.
- Returns `{ command: tokens[idx]!.value, args: tokens.slice(idx + 1).map((t) => t.value), env, }`.

*Source: [run.ts:1164–1218](../../../../packages/vibestack/src/run.ts#L1164-L1218)*
