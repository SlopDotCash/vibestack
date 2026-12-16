# run.ts

*Source: [packages/vibestack/src/run.ts](../../../../packages/vibestack/src/run.ts) · TypeScript · rev `ab7af308f1ce`*

## Data Shapes & Contracts

### `SlotOptions` *(Data Shape)* · [run.ts:329](../../../../packages/vibestack/src/run.ts#L329)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **global** | yes/no flag | optional |
| **slots** | number | optional |
| **memoryKey** | text | optional |

### `SlotWaiter` *(Data Shape)* · [run.ts:330](../../../../packages/vibestack/src/run.ts#L330)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **global** | yes/no flag | required |
| **want** | number | required |
| **ready** | function returning yes/no flag | required |
| **grant** | function returning nothing | required |

### `Outcome` *(Data Shape)* · [run.ts:766](../../../../packages/vibestack/src/run.ts#L766)

What a program said: its exit status, all it wrote, and why it was stopped, if it was.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **status** | number | required |
| **stdout** | text | required |
| **stderr** | text | required |
| **stopped** | text | optional |

### `Worker` *(Data Shape)* · [run.ts:970](../../../../packages/vibestack/src/run.ts#L970)

A Node process that runs one job after another (simulator.ts), for the program it was started for, as that program was when it loaded it: the same `owner`, the object that names one inventory of an installation (cache.ts), and the same script, as its stamp was then, flags and environment. While it waits for a job it keeps nothing of the check's alive. A job ends when the worker says how, or as stopped when the worker ends first.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **child** | `ChildProcess` | required |
| **owner** | `object` | required |
| **key** | text | required |
| **ready** | yes/no flag | required |
| **heavy** | yes/no flag | required |
| **idleSince** | number | required |
| **queued** | `Job` | optional |
| **job** | `{ take: (stream: "stdout" \| "stderr", chunk: string) => void; end: (sta…` | optional |

### `ParsedCommand` *(Data Shape)* · [run.ts:1155–1159](../../../../packages/vibestack/src/run.ts#L1155-L1159)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **command** | text | required, read-only |
| **args** | list of text | required, read-only |
| **env** | map from text to text | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`CpuReading`** | type | `{ seconds: number; complete: true } \| { seconds: number; complete: false; known: Map<number, number> }` | [run.ts:215](../../../../packages/vibestack/src/run.ts#L215) |
| **`CpuRetry`** | type | `{ confirm: () => Promise<CpuReading \| undefined>; cleanupTable: () => number[][] }` | [run.ts:244](../../../../packages/vibestack/src/run.ts#L244) |
| **`CpuWatcher`** | type | function returning async completion | [run.ts:245](../../../../packages/vibestack/src/run.ts#L245) |
| **`Priority`** | type | How many programs run at once; the others wait for one to end, higher priority first. (`0` or `1` or `2`) | [run.ts:328](../../../../packages/vibestack/src/run.ts#L328) |

## Behavior

### `onPath(name)`

The executable named `name` that the PATH finds first.

*Takes `name` (text).*

Finds the entry in `(process.env.PATH ?? "").split(path.delimiter).filter(Boolean)
  .flatMap((dir) => (WINDOWS ? [".exe", ".cmd", ""] : [""]).map((ext) => path.join(dir, name + ext)))` where `{ try { fs.accessSync(file, fs.constants.X_OK); r…`.

*Source: [run.ts:28–31](../../../../packages/vibestack/src/run.ts#L28-L31)*

### `cachedDafnyDir()`

The managed Dafny 4.11 cache directory (`~/.cache/vibestack/dafny/4.11`).

Builds a temporary path alongside the destination.

*Source: [run.ts:34](../../../../packages/vibestack/src/run.ts#L34)*

### `findDafny()`

Locate Dafny in the managed vibestack cache first (respecting XDG_CACHE_HOME), then on PATH, then default ~/.cache.

*Returns optional text.*

```mermaid
flowchart TD
    s1(["findDafny"])
    s2["Set bin name"]
    s1 --> s2
    s3["Set executable(candidate)"]
    s2 --> s3
    s4["Builds path from cachedDafnyDir() / binName"]
    s3 --> s4
    s5{"executable(managed)?"}
    s4 --> s5
    s6["Return managed"]
    s5 -- "Yes" --> s6
    s7["onPath(dafny)"]
    s5 --> s7
    s8{"the from path exists?"}
    s7 --> s8
    s9["Return fromPath"]
    s8 -- "Yes" --> s9
    s10["Builds path from os.homedir() / .cache / vibe…"]
    s8 --> s10
    s11(["Return fallback !== managed && executable(…"])
    s10 --> s11
```

- Sets the bin name to "dafny.exe" when the windows (`WINDOWS`) exists, otherwise "dafny".
- Helper **`executable(candidate)`:**
  - Tries the following:
    - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
    - Delegates to `fs.statSync(candidate).isFile()`.
    On failure:
      - Returns false.
- Builds a temporary path alongside the destination.
- Returns the managed if `executable(managed)`.
- Calls `onPath("dafny")` (The executable named `name` that the PATH finds first.).
- Returns the from path if the from path exists.
- Builds a temporary path alongside the destination.
- Returns whether the fallback is not the managed and `executable(fallback) ? fallback : undefined`.

*Source: [run.ts:37–51](../../../../packages/vibestack/src/run.ts#L37-L51)*

### `escapeRegex(text)`

*Takes `text` (text); returns text.*

Delegates to `text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.

*Source: [run.ts:53](../../../../packages/vibestack/src/run.ts#L53)*

### `relativeTo(root, text)`

What a tool printed, with each absolute path into `root`, as given or as resolved, written relative to it: the same text in every checkout, so that a result remembered in one is the result another computes (cache.ts, `openCache`).

*Takes `root` (text) and `text` (text); returns text.*

- Looks up the root in the checkout paths.
- When the pattern is missing:
  - Sorts `[...new Set([path.resolve(root), fs.realpathSync(root)])]`.
  - Updates `Stores `root` → `pattern = new RegExp(`(?<![\\w.@+\\\\/-])(?:${s…` in `checkoutPaths``.
- Delegates to `text.replace(pattern, (at) => /[\\/]$/.test(at) ? "" : ".")`.

*Source: [run.ts:59–66](../../../../packages/vibestack/src/run.ts#L59-L66)*

### `formatStamp(s)`

Format stat fields that change whenever a file or link is written again.

*Takes `s` (`fs.BigIntStats`); returns text.*

Returns ``${s.dev}:${s.ino}:${s.size}:${s.mtimeNs}:${s.ctimeNs}:${s.mode & 0o700n}``.

*Source: [run.ts:68](../../../../packages/vibestack/src/run.ts#L68)*

### `stamp(files)`

Installed files as they are: a reinstall writes them again, at a new inode, size or modification or change time, which a copy or an archive cannot set back.

*Takes `files` (list of text); returns text.*

Joins `files.map((f) => formatStamp(fs.statSync(f, { bigint: true })))` with " ".

*Source: [run.ts:71](../../../../packages/vibestack/src/run.ts#L71)*

### `findBin(cmd, root)`

An executable from the toolchain's dependencies, wherever npm put it: beside the tools, or in the project.

*Takes `cmd` (text) and `root` (text); returns optional text.*

Returns `localBin(cmd, path.join(import.meta.dirname, ".."))` (falling back to `localBin(cmd, root)`).

*Source: [run.ts:74–76](../../../../packages/vibestack/src/run.ts#L74-L76)*

### `localBin(cmd, root)`

*Takes `cmd` (text) and `root` (text); returns optional text.*

- Sets the name to ``${cmd}.cmd`` when the windows (`WINDOWS`) exists, otherwise the cmd.
- For let dir = root; ; dir = path.dirname(dir):
  - Builds a temporary path alongside the destination.
  - Returns the candidate if `fs.existsSync(candidate)`.
  - Returns nothing (`undefined`) if the directory is `path.dirname(dir)`.

*Source: [run.ts:78–86](../../../../packages/vibestack/src/run.ts#L78-L86)*

### `bin(cmd, root)`

*Takes `cmd` (text) and `root` (text); returns text.*

Calls `findBin(cmd, root)` (An executable from the toolchain's dependencies, wherever npm put it: beside the tools, or in the project.), returns the exe if the exe exists, and throws an error (`${cmd} is not installed; run pnpm install`).

*Source: [run.ts:87–91](../../../../packages/vibestack/src/run.ts#L87-L91)*

### `seconds(time?)`

`[[days-]hours:]minutes:seconds` as seconds.

*Takes optional `time` (text); returns number.*

Sets `[days, clock]` to `time.split("-")` when `time.includes("-")`, otherwise `["0", time]`, then returns `Number(days) * 86400 + clock.split(":").reduce((sum, part) => sum * 60 + Number(part), 0)`.

*Source: [run.ts:94](../../../../packages/vibestack/src/run.ts#L94)*

### `processTable(output)`

*Takes `output` (text); returns list of list of number.*

Transforms each item of `output.trim().split("\n").filter(Boolean)`.

*Source: [run.ts:98–101](../../../../packages/vibestack/src/run.ts#L98-L101)*

### `processes()`

*Returns list of list of number.*

Returns an empty list if the windows (`WINDOWS`) exists, calls `spawnSync("ps", psArgs, { encoding: "utf8", timeout: ACCOUNTING_TIMEOUT, killSignal: "S…`, and returns whether the snapshot's status is 0 and `!snapshot.error ? processTable(snapshot.stdout) : []`.

*Source: [run.ts:102–106](../../../../packages/vibestack/src/run.ts#L102-L106)*

### `readCounters(command, args, stopSignal)`

*Takes `command` (text), `args` (list of text), and `stopSignal` (`AbortSignal`); asynchronously returns text.*

Returns "" when `stopSignal.aborted`, otherwise returns `new Promise<string>((resolve) => { let child: ChildProcess; try { child = spawn(command, …`.

*Source: [run.ts:108–147](../../../../packages/vibestack/src/run.ts#L108-L147)*

### `startedBy(child, table)`

The processes in `table` that `child` started, itself included.

*Takes `child` (`ChildProcess`) and `table` (list of list of number); returns list of list of number.*

```mermaid
flowchart TD
    s1(["startedBy"])
    s2["Set started"]
    s1 --> s2
    s3["Filters table (([pid]) = pid === child.pid)"]
    s2 --> s3
    s4["For let grew = true; grew;"]
    s3 --> s4
    s5(["Return ordered"])
    s4 --> s5
```

- Sets the started to `new Set([child.pid])`.
- Filters the table to items `([pid]) => pid === child.pid`.
- For let grew = true; grew; :
  - Updates the grew to false.
  - Walks through each row in the table:
    - Sets `[pid, parent]` to the row.
    - When the started already contains the parent or the started already contains the pid:
      - Adds the pid to the started.
      - Appends the row to the ordered.
      - Updates the grew to true.
- Returns the ordered.

*Source: [run.ts:150–164](../../../../packages/vibestack/src/run.ts#L150-L164)*

### `cpuCounters(pids, table, signal)`

*Takes `pids` (list of number), `table` (list of list of number), and `signal` (`AbortSignal`); asynchronously returns map from number to number.*

```mermaid
flowchart TD
    s1(["cpuCounters"])
    s2["Set readings"]
    s1 --> s2
    s3{"the pids' length is missing?"}
    s2 --> s3
    s4["Return readings"]
    s3 -- "Yes" --> s4
    s5{"the process' platform is darwin?"}
    s3 --> s5
    s6["readCounters(/usr/bin/osascript, [-l, JavaS…"]
    s5 -- "Yes" --> s6
    s7(["Return readings"])
    s5 --> s7
```

- Sets the readings to `new Map<number, number>()`.
- Returns the readings if the pids' length is missing.
- When the process' platform is "darwin":
  - Awaits `readCounters("/usr/bin/osascript", ["-l", "JavaScript", "-e", darwinCpu, ...pids.map(St…`.
  - Splits `output.trim()` on "\n".
  - Calls `Buffer.from(first, "base64")`.
  - Returns the readings if the clock's length is not 8 or `!clock.readUInt32LE(4)` or the rows' length is not the pids' length.
  - Sets the seconds per tick to `clock.readUInt32LE(0) / clock.readUInt32LE(4) / 1e9`.
  - Walks through each entry (`index` and `row`) in `rows.entries()`:
    - Calls `Buffer.from(row, "base64")`.
    - When the usage's length is 144:
      - Sets the own to `usage.readBigUInt64LE(16) + usage.readBigUInt64LE(24)`.
      - Sets the reaped to `usage.readBigUInt64LE(96) + usage.readBigUInt64LE(104)`.
      - Saves the entry for the index in pids in the readings.
- Otherwise:
  - When the process' platform is "linux":
    - When the linux ticks per second is missing:
      - Parses `await readCounters("getconf", ["CLK_TCK"], signal)` as a number.
      - Returns the readings if `!(rate > 0)`.
      - Updates the linux ticks per second to the rate.
    - Sets the rate to the linux ticks per second.
    - Walks through each pid in the pids:
      - Tries the following:
        - Reads file ``/proc/${pid}/stat``.
        - Splits `stat.slice(stat.lastIndexOf(")") + 2)` on " ".
        - Transforms each item of `fields.slice(11, 15)`.
        - If the ticks' length is 4 and `ticks.every(Number.isFinite)`, saves the pid in the readings.
        On failure:
          - Skips to the next iteration.
  - Otherwise:
    - Walks through each entry (`pid`, ``, ``, and `time`) in the table:
      - Saves the pid in the readings.
- Returns the readings.

*Source: [run.ts:178–213](../../../../packages/vibestack/src/run.ts#L178-L213)*

### `toolCpuSeconds(children, signal?)`

*Takes `children` (list of `ChildProcess`) and optional `signal` (`AbortSignal`); asynchronously returns `(CpuReading | undefined)[]`.*

- Calls `AbortSignal.timeout(WATCH)`.
- Sets the observation to `AbortSignal.any([signal, deadline])` when the signal exists, otherwise the deadline.
- Calls `processTable(await readCounters("ps", psArgs, observation))`.
- Transforms each item of the children.
- Awaits `cpuCounters([...new Set(trees.flatMap(tree => tree.pids))], table, observation)`.
- Transforms each item of the trees.

*Source: [run.ts:217–242](../../../../packages/vibestack/src/run.ts#L217-L242)*

### `watchCpu(child, check)`

*Takes `child` (`ChildProcess`) and `check` (`CpuWatcher`); returns function returning nothing.*

- Saves the child in the watched.
- Updates `watchTimer ??= setInterval(async () => { if (polling) return; const cycle …`.
- Removes the child from the watched.
- When the watched's size is missing:
  - Calls `polling?.abort()`.
  - Calls `clearInterval(watchTimer)`.
  - Updates the watch timer to nothing (`undefined`).

*Source: [run.ts:249–276](../../../../packages/vibestack/src/run.ts#L249-L276)*

### `signal(child, name, table?)`

Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it.

*Takes `child` (`ChildProcess`), `name` (`NodeJS.Signals`), and optional `table` (list of list of number).*

```mermaid
flowchart TD
    s1(["signal"])
    s2["Set own"]
    s1 --> s2
    s3["Set groups"]
    s2 --> s3
    s4["For each group in groups"]
    s3 --> s4
```

- Sets the own to `table.find(([pid]) => pid === process.pid)?.[2]`.
- Sets the groups to `new Set([child.pid, ...startedBy(child, table).flatMap(([, , group]) => group === o…`.
- Walks through each group in the groups:
  - Tries the following:
    - When the windows (`WINDOWS`) is missing and the group exists:
      - Calls `process.kill(-group, name)`.
    - Otherwise:
      - Calls `child.kill(name)`.
    On failure: handles it with ``.

*Source: [run.ts:279–285](../../../../packages/vibestack/src/run.ts#L279-L285)*

### `endAll()`

- Calls `polling?.abort()`.
- Calls `globalSlots.cleanup()`.
- Sets the table to `processes()` when `ending.size`, otherwise an empty list.
- Walks through each entry (`child` and `name`) in the ending:
  - Calls `signal(child, name, table)` (Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it.).

*Source: [run.ts:289–294](../../../../packages/vibestack/src/run.ts#L289-L294)*

### `(module top-level)`

Calls `process.once("exit", endAll)`.

*Source: [run.ts:295](../../../../packages/vibestack/src/run.ts#L295)*

### `(module top-level)`

- Walks through each name in `["SIGINT", "SIGTERM", "SIGHUP"] as const`:
  - Calls `process.once(name, () => { endAll(); process.kill(process.pid, name); })`.

*Source: [run.ts:296](../../../../packages/vibestack/src/run.ts#L296)*

### `endsWithTheCheck(child, name)`

*Takes `child` (`ChildProcess`) and `name` (`NodeJS.Signals`).*

- Saves the child in the ending.
- Walks through each over in `["close", "error"] as const`:
  - Calls `child.once(over, () => ending.delete(child))`.

*Source: [run.ts:298–301](../../../../packages/vibestack/src/run.ts#L298-L301)*

### `startAttached(exe, args, cwd, stdio?, env?, endSignal?)`

*Takes `exe` (text), `args` (list of text), `cwd` (text), optional `stdio` (`StdioOptions`), optional `env` (`NodeJS.ProcessEnv`), and optional `endSignal` ("SIGTERM" or "SIGKILL").*

Calls `spawnable(exe, args)` (On Windows anything but an .exe (an npm .cmd shim, or a name on the PATH) needs a shell, which reads each argument quoted for cmd.exe.), calls `spawn(command, argv, { cwd, env, stdio, shell, detached: !WINDOWS })`, calls `endsWithTheCheck(child, endSignal)`, and returns the child.

*Source: [run.ts:303–308](../../../../packages/vibestack/src/run.ts#L303-L308)*

### `stopAttached(child)`

*Takes `child` (`ChildProcess`).*

- Returns if the ending does not contain the child or the child's pid is missing.
- Calls `processes()`.
- When the child's exit code is set or the child's signal code is set:
  - Calls `signal(child, "SIGKILL", table)` (Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it.).
  - Returns.
- Helper **`finish()`:**
  - Calls `clearTimeout(timer)`.
  - Calls `child.off("exit", finish)`.
  - Calls `signal(child, "SIGKILL", table)` (Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it.).
- Calls `setTimeout(finish, 5_000)`.
- Calls `child.once("exit", finish)`.
- Calls `signal(child, "SIGTERM", table)` (Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it.).

*Source: [run.ts:310–325](../../../../packages/vibestack/src/run.ts#L310-L325)*

### `SLOTS`

Calls `availableParallelism()`.

*Source: [run.ts:331](../../../../packages/vibestack/src/run.ts#L331)*

### `globalSlots`

*Returns `{ tryAcquireOne: () => number | undefined; releaseSlots: (slotIds: number[]) => void; hasForeignWaiter: () => boolean; updateWaiting: (isWaiting: boolean) => void; registerActive:…`.*

Calls `(() => { const dirOf = () => path.join(process.env.XDG_CACHE_HOME || path.join(os.homed…`.

*Source: [run.ts:337–599](../../../../packages/vibestack/src/run.ts#L337-L599)*

### `registerActivePeer()`

Register this process as an active check peer for cross-process concurrency scaling.

*Returns function returning nothing.*

Delegates to `globalSlots.registerActive()`.

*Source: [run.ts:602](../../../../packages/vibestack/src/run.ts#L602)*

### `activePeerCount()`

How many live vibestack checks/tools are currently active on this machine (at least 1).

*Returns number.*

Delegates to `globalSlots.activeCount()`.

*Source: [run.ts:605](../../../../packages/vibestack/src/run.ts#L605)*

### `hasGlobalWaiter()`

*Returns yes/no flag.*

- Walks through each queue in the waiting:
  - Walks through each `w` in the queue:
    - Returns true if `w.global` and `w.ready()`.
- Returns false.

*Source: [run.ts:607–610](../../../../packages/vibestack/src/run.ts#L607-L610)*

### `totalWaiting()`

*Returns number.*

Returns `waiting[0].size + waiting[1].size + waiting[2].size`.

*Source: [run.ts:612–614](../../../../packages/vibestack/src/run.ts#L612-L614)*

### `waitForSlot(signal, priority, global, want, ready, claim)`

*Takes `signal` (optional `AbortSignal`), `priority` (`Priority`), `global` (yes/no flag), `want` (number), `ready` (function returning yes/no flag), and `claim` (function returning nothing); asynchronously returns optional `{ count: number; slots: number[]; }`.*

Sets the queue to the entry for the priority in waiting, then returns `new Promise((settle) => { const waiter: SlotWaiter = { global, want, ready, grant: (owned…`.

*Source: [run.ts:616–638](../../../../packages/vibestack/src/run.ts#L616-L638)*

### `pumpWaiters()`

Takes the larger of `1` and `SLOTS`, sets the global full to false, reads `outer: while (busy < limit) { for (const queue of waiting) { for (const next of queue) …`, and calls `globalSlots.updateWaiting(hasGlobalWaiter())`.

*Source: [run.ts:640–677](../../../../packages/vibestack/src/run.ts#L640-L677)*

### `releaseSlot(count, ownedSlots)`

*Takes `count` (number) and `ownedSlots` (list of number).*

```mermaid
flowchart TD
    s1(["releaseSlot"])
    s2["takes the larger of 1 and SLOTS"]
    s1 --> s2
    s3{"the owned slots is non-empty and globalSlot…?"}
    s2 --> s3
    s4["globalSlots.releaseSlots(ownedSlots)"]
    s3 -- "Yes" --> s4
    s5["Set remaining"]
    s3 --> s5
    s6["Set global full"]
    s5 --> s6
    s7["outer: while (remaining 0) { for (const queue…"]
    s6 --> s7
    s8{"the owned slots is non-empty?"}
    s7 --> s8
    s9["globalSlots.releaseSlots(ownedSlots)"]
    s8 -- "Yes" --> s9
    s10["busy -= remaining"]
    s8 --> s10
    s11{"the busy is below the limit and totalWaitin…?"}
    s10 --> s11
    s12["pumpWaiters()"]
    s11 -- "Yes" --> s12
```

- Takes the larger of `1` and `SLOTS`.
- When the owned slots is non-empty and `globalSlots.hasForeignWaiter()`:
  - Calls `globalSlots.releaseSlots(ownedSlots)`.
  - Updates `busy -= count`.
  - Reads `outer: while (busy < limit) { for (const queue of waiting) { for (const next of queue) …`.
  - When `hasGlobalWaiter()`:
    - Calls `setImmediate(pumpWaiters)`.
  - Otherwise:
    - Calls `globalSlots.updateWaiting(false)`.
  - Returns.
- Sets the remaining to the count.
- Sets the global full to false.
- Reads `outer: while (remaining > 0) { for (const queue of waiting) { for (const next of queue)…`.
- If the owned slots is non-empty, calls `globalSlots.releaseSlots(ownedSlots)`.
- Updates `busy -= remaining`.
- When the busy is below the limit and `totalWaiting()` exceeds 0:
  - Calls `pumpWaiters()`.
- Otherwise:
  - Calls `globalSlots.updateWaiting(hasGlobalWaiter())`.

*Source: [run.ts:679–763](../../../../packages/vibestack/src/run.ts#L679-L763)*

### `inSlot(cancellation, priority, work, options, heavy, park)`

Do `work` once fewer than SLOTS programs are running, unless `cancellation` comes first.

*Takes `cancellation` (optional `AbortSignal`), `priority` (`Priority`), `work` (function returning `Promise<Outcome` or `undefined>`), `options` (`SlotOptions`), `heavy` (optional text), and `park` (function returning nothing); asynchronously returns optional `Outcome`.*

```mermaid
flowchart TD
    s1(["inSlot"])
    s2["Set canceled"]
    s1 --> s2
    s3{"cancellation?.aborted?"}
    s2 --> s3
    s4["Return canceled"]
    s3 -- "Yes" --> s4
    s5["takes the larger of 1 and SLOTS"]
    s3 --> s5
    s6["takes the larger of 1 and Math.min(limit, opt…"]
    s5 --> s6
    s7["Set want global"]
    s6 --> s7
    s8["Set ready()"]
    s7 --> s8
    s9["Set claim()"]
    s8 --> s9
    s10["Set count"]
    s9 --> s10
    s11["Set slots"]
    s10 --> s11
    s12{"the busy is below the limit and ready()?"}
    s11 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14{"the count exceeds 0?"}
    s12 --> s14
    s15["claim()"]
    s14 -- "Yes" --> s15
    s16["Guaranteed cleanup block"]
    s14 --> s16
```

- Sets the canceled to an object containing `status`, `stdout`, `stderr`, and `stopped`.
- Returns the canceled if `cancellation?.aborted`.
- Takes the larger of `1` and `SLOTS`.
- Takes the larger of `1` and `Math.min(limit, options?.slots ?? 1)`.
- Sets the want global to `options?.global` (falling back to false).
- Helper **`ready()`** — Returns whether the heavy is missing or `(heavyJobs.get(heavy) ?? 0)` is below the maximum heavy.
- Helper **`claim()`** — If the heavy is present, saves the heavy in the heavy jobs.
- Sets the count to 0.
- Sets the slots to an empty list.
- When the busy is below the limit and `ready()`:
  - When the want global is missing:
    - Updates the count to 1.
    - Increments the busy.
  - Otherwise:
    - Calls `globalSlots.tryAcquireOne()`.
    - When the first is present:
      - Updates the count to 1.
      - Increments the busy.
      - If the first is at least 0, appends the first to the slots.
      - Sets the maximum grant to whether the want exceeds 1 and `!globalSlots.hasForeignWaiter() ? Math.min(want, 1 + Math.max(0, limit …`.
      - While the count is below the maximum grant and the busy is below the limit:
        - Calls `globalSlots.tryAcquireOne()`.
        - If the extra is missing, exits the loop.
        - Increments the count.
        - Increments the busy.
        - If the extra is at least 0, appends the extra to the slots.
- When the count exceeds 0:
  - Calls `claim()`.
- Otherwise:
  - Calls `park()`.
  - Awaits `waitForSlot(cancellation, priority, wantGlobal, want, ready, claim)`.
  - Returns the canceled if the acquired is missing.
  - Updates the count to the acquired's count.
  - Updates the slots to the acquired's slots.
- Runs with guaranteed cleanup:
  - Returns `cancellation?.aborted ? canceled : await work(count)`.
  Always afterwards:
    - When the heavy is present:
      - Sets the active to `heavyJobs.get(heavy)! - 1`.
      - When the active is 0:
        - Removes the heavy from the heavy jobs.
      - Otherwise:
        - Saves the heavy in the heavy jobs.
    - Calls `releaseSlot(count, slots)`.

*Source: [run.ts:769–820](../../../../packages/vibestack/src/run.ts#L769-L820)*

### `supervise(child, name, cancellation, end, fromFirstReading?)`

Watch `child` while it does one piece of work, and keep what it writes. Work that writes too much, runs too long or is canceled is stopped: `child`'s group is killed and `end` called. Its processor time counts from when it started, or, for a worker that did other work before (`serve`), from the first reading.

*Takes `child` (`ChildProcess`), `name` (text), `cancellation` (optional `AbortSignal`), `end` (function returning nothing), and optional `fromFirstReading` (yes/no flag); returns `{ take: (stream: "stdout" | "stderr", chunk: string) => void; close: () => void; outcome: (status: number, by?: NodeJS.Signals | null, ended?: string) => Outcome; }`.*

```mermaid
flowchart TD
    s1(["supervise"])
    s2["Date.now()"]
    s1 --> s2
    s3["Set output"]
    s2 --> s3
    s4["Set stopped"]
    s3 --> s4
    s5["Set stop(why, table)"]
    s4 --> s5
    s6["Set unabort"]
    s5 --> s6
    s7["Set minutes"]
    s6 --> s7
    s8["Set base"]
    s7 --> s8
    s9["Set counted(reading)"]
    s8 --> s9
    s10["Set last complete"]
    s9 --> s10
    s11["Set observed at"]
    s10 --> s11
    s12["Set partial high"]
    s11 --> s12
    s13["Set observe(sample, now)"]
    s12 --> s13
    s14["watchCpu(child, async (reading, retry) = { co…"]
    s13 --> s14
    s15["Set take(stream, chunk)"]
    s14 --> s15
    s16["Set watching"]
    s15 --> s16
    s17["Set close()"]
    s16 --> s17
    s18["Set outcome(status, by, ended)"]
    s17 --> s18
    s19(["Return { take, close, outcome }"])
    s18 --> s19
```

- Calls `Date.now()`.
- Sets the output to `{ stdout: "", stderr: "" }`.
- Sets the stopped to nothing (`undefined`).
- Helper **`stop(why, table)`:**
  - Updates `stopped ??= `${name} ${why} and was stopped``.
  - Calls `signal(child, "SIGKILL", table)` (Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it.).
  - Calls `end()`.
- Sets the unabort to `cancellation && addAbortListener(cancellation, () => { let table = abortedTables.ge…`.
- Sets the minutes to `TOOL_TIMEOUT / 60_000`.
- Sets the base to nothing (`undefined`) when the from first reading exists, otherwise 0.
- Helper **`counted(reading)`** — Returns whether the reading exists and `{ ...reading, seconds: reading.seconds - (base ??= reading.seconds) }`.
- Sets the last complete to nothing (`undefined`).
- Sets the observed at to the started.
- Sets the partial high to `new Map<number, number>()`.
- Helper **`observe(sample, now)`:**
  - Returns if the sample is missing.
  - When `sample.complete`:
    - Updates the observed at to the now.
    - Calls `partialHigh.clear()`.
  - Otherwise:
    - Walks through each entry (`pid` and `used`) in the sample's known:
      - Looks up the pid in the partial high.
      - When the previous is missing or the used exceeds the previous:
        - Saves the pid in the partial high.
        - If the previous is present, updates the observed at to the now.
- Calls `watchCpu(child, async (reading, retry) => { const now = Date.now(), ran = now - started…`.
- Helper **`take(stream, chunk)`:**
  - Returns if `output[stream].length` exceeds the output limit (`OUTPUT_LIMIT`).
  - Updates `output[stream] += chunk`.
  - If `output[stream].length` exceeds the output limit (`OUTPUT_LIMIT`), calls `stop(`wrote more than ${OUTPUT_LIMIT / 2 ** 20} MB of output`)`.
- Sets the watching to true.
- Helper **`close()`:**
  - Returns if the watching is missing.
  - Updates the watching to false.
  - Calls `unabort?.[Symbol.dispose]()`.
  - Calls `unwatch()`.
- Helper **`outcome(status, by, ended)`** — Calls `close()`, then returns an object containing `status`, `stopped`, `name`, and `by`.
- Returns `take`, `close`, and `outcome`.

*Source: [run.ts:827–895](../../../../packages/vibestack/src/run.ts#L827-L895)*

### `spawnable(exe, args, windows?)`

On Windows anything but an .exe (an npm .cmd shim, or a name on the PATH) needs a shell, which reads each argument quoted for cmd.exe.

*Takes `exe` (text), `args` (list of text), and optional `windows` (yes/no flag); returns `{ command: string; argv: string[]; shell: boolean; }`.*

- Sets the shell to whether the windows exists and `!/\.exe$/i.test(exe)`.
- Helper **`quote(a)`** — Returns `shell ? quoteCmdArg(a) : a`.
- Returns an object containing `command`, `argv`, and `shell`.

*Source: [run.ts:898–902](../../../../packages/vibestack/src/run.ts#L898-L902)*

### `quoteCmdArg(a)`

*Takes `a` (text); returns text.*

```mermaid
flowchart TD
    s1(["quoteCmdArg"])
    s2{"/[\r\n\0]/.test(a)?"}
    s1 --> s2
    s3["Fail: an error"]
    s2 -- "Yes" --> s3
    s4{"a is?"}
    s2 --> s4
    s5["Return ''"]
    s4 -- "Yes" --> s5
    s6{"!/[\s&/^%()!,;=]/.test(a)?"}
    s4 --> s6
    s7["Return a"]
    s6 -- "Yes" --> s7
    s8["a.replace(/(\\*)/g, '$1$1\\').replace(/(\\+)$…"]
    s6 --> s8
    s9(["Return ${escaped.replace(/%/g, '^%')}"])
    s8 --> s9
```

- Throws an error if `/[\r\n\0]/.test(a)`.
- Returns '""' if `a` is "".
- Returns `a` if `!/[\s"&|<>^%()!,;=]/.test(a)`.
- Calls `a.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\+)$/, "$1$1")`.
- Returns ``"${escaped.replace(/%/g, '"^%"')}"``.

*Source: [run.ts:904–910](../../../../packages/vibestack/src/run.ts#L904-L910)*

### `exec(exe, args, cwd, env?, input?, cancellation?, priority?, slotOptions?)`

Run a program to the end, once fewer than SLOTS are running, and return what it wrote. One that cannot be started is an error; one that writes too much, runs too long or is killed by a signal is stopped, and `stopped` says so.

*Takes `exe` (text), `args` (list of text or function returning `string[])`), `cwd` (text), optional `env` (`NodeJS.ProcessEnv`), optional `input` (text or `Uint8Array`), optional `cancellation` (`AbortSignal`), optional `priority` (`Priority`), and optional `slotOptions` (`SlotOptions`); asynchronously returns `Outcome`.*

Calls `LEAF_TOOLS.has(path.basename(exe).replace(/\.(?:cmd|exe)$/i, "").toLowerCase())`, sets the options to an object containing `global` and `slots`, sets the mem key to `slotOptions?.memoryKey` (falling back to `memoryKey(exe, args)`), and delegates to `withProgramCapacity(memKey, cancellation, priority, options, undefined, (held, granted)…`.

*Source: [run.ts:916–940](../../../../packages/vibestack/src/run.ts#L916-L940)*

### `withProgramCapacity(key, cancellation, priority, slots, heavy, start)`

*Takes `key` (text), `cancellation` (optional `AbortSignal`), `priority` (`Priority`), `slots` (`SlotOptions`), `heavy` (optional text), and `start` (function returning async `Outcome`); asynchronously returns `Outcome`.*

- Calls `requestMemory(key)`.
- Runs with guaranteed cleanup:
  - For ; ; :
    - Awaits `inSlot(cancellation, priority, async (count) => { const held = memory.tryAcquire(); if …` (Do `work` once fewer than SLOTS programs are running, unless `cancellation` comes first.).
    - Returns the outcome if the outcome exists.
    - Awaits `memory.retry(cancellation)`.
  Always afterwards: calls `memory.park()`.

*Source: [run.ts:942–955](../../../../packages/vibestack/src/run.ts#L942-L955)*

### `memoryKey(exe, args)`

What a program's memory is learned under: the project it runs for, the program and what it was asked to do.

*Takes `exe` (text) and `args` (list of text or function returning `string[])`); returns text.*

Calls `path.basename(exe).replace(/\.(?:cmd|exe)$/i, "")`, sets the sub to "" when the arguments is a function, otherwise args.find((arg) => !arg.startsWith("-")) ?? ", and delegates to `programKey(tool, sub ? path.basename(sub) : "")`.

*Source: [run.ts:958–962](../../../../packages/vibestack/src/run.ts#L958-L962)*

### `envKeyFor`

*Returns function returning text.*

Calls `(() => { const frozen = new WeakMap<NodeJS.ProcessEnv, string>(); let snapshot: [string…`.

*Source: [run.ts:973–993](../../../../packages/vibestack/src/run.ts#L973-L993)*

### `hold(child, held)`

*Accepts props `child` and `held` (yes/no flag).*

- Walks through each handle in `[child, child.channel, child.stdout as Socket | null, child…`:
  - When the held exists:
    - Calls `handle?.ref()`.
  - Otherwise:
    - Calls `handle?.unref()`.

*Source: [run.ts:995–1000](../../../../packages/vibestack/src/run.ts#L995-L1000)*

### `retire(worker)`

*Takes `worker` (`Worker`).*

Removes the worker from the workers, then calls `signal(worker.child, "SIGKILL")` (Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it.).

*Source: [run.ts:1001–1004](../../../../packages/vibestack/src/run.ts#L1001-L1004)*

### `trimIdle()`

```mermaid
flowchart TD
    s1(["trimIdle"])
    s2["trimming = undefined"]
    s1 --> s2
    s3["[...workers].filter((w) = !w.job).sort((a, b)…"]
    s2 --> s3
    s4["For each worker in idle"]
    s3 --> s4
    s5{"idle.some((w) = workers.has(w))?"}
    s4 --> s5
    s6["trimming = setTimeout(trimIdle, IDLE_GRACE)…"]
    s5 -- "Yes" --> s6
```

- Updates the trimming to nothing (`undefined`).
- Calls `[...workers].filter((w) => !w.job).sort((a, b) => b.idleSince - a.idleSince).slice(KEPT…`.
- Walks through each worker in the idle:
  - If `performance.now()` minus its idle since is at least the idle grace (`IDLE_GRACE`), calls `retire(worker)`.
- If `idle.some((w) => workers.has(w))`, updates the trimming to `setTimeout(trimIdle, IDLE_GRACE).unref()`.

*Source: [run.ts:1014–1019](../../../../packages/vibestack/src/run.ts#L1014-L1019)*

### `(module top-level)`

- Helper **`process.on("beforeExit")`:**
  - Walks through each worker in the workers:
    - Removes the worker from the workers.
    - Calls `worker.child.ref()`.
    - If `worker.child.connected`, calls `worker.child.disconnect()`.

*Source: [run.ts:1020–1026](../../../../packages/vibestack/src/run.ts#L1020-L1026)*

### `startWorker(owner, key, script, flags, env, heavy)`

*Takes `owner` (`object`), `key` (text), `script` (text), `flags` (list of text), `env` (optional `NodeJS.ProcessEnv`), and `heavy` (yes/no flag); returns `Worker`.*

```mermaid
flowchart TD
    s1(["startWorker"])
    s2{"the workers' size is at least the slots (SL…?"}
    s1 --> s2
    s3["Handle branch"]
    s2 -- "Yes" --> s3
    s4["spawn(process.execPath, [...flags, script], {…"]
    s2 --> s4
    s5["endsWithTheCheck(child, SIGKILL)"]
    s4 --> s5
    s6["Set worker"]
    s5 --> s6
    s7["workers.add(worker)"]
    s6 --> s7
    s8["For each stream in [stdout, stderr] as const"]
    s7 --> s8
    s9["Set child.on(message)"]
    s8 --> s9
    s10["Set child.on(error)"]
    s9 --> s10
    s11["Set child.once(close)"]
    s10 --> s11
    s12(["Return worker"])
    s11 --> s12
```

- When the workers' size is at least the slots (`SLOTS`):
  - Sets the idle to `[...workers].filter((w) => !w.job).sort((a, b) => (Number(a.heavy) - Number(b.heavy…`.
  - If the idle exists, calls `retire(idle)`.
- Calls `spawn(process.execPath, [...flags, script], { cwd: path.dirname(script), env, stdio: ["…`.
- Calls `endsWithTheCheck(child, "SIGKILL")`.
- Sets the worker to an object containing `child`, `key`, and `heavy`.
- Adds the worker to the workers.
- Walks through each stream in `["stdout", "stderr"] as const`:
  - Calls `child[stream]!.setEncoding("utf8").on("data", (chunk: string) => worker.job?.take(strea…`.
- Helper **`child.on("message")`:**
  - When `"ready" in said`:
    - Updates `worker.ready = true`.
    - Sets the queued to the worker's queued.
    - Updates `worker.queued = undefined`.
    - When the queued exists:
      - Tries to call `child.send(queued)`; if that fails, calls `worker.job?.fail(error as Error)` (A Node process that runs one job after another (simulator.ts), for the program it was started for, as that program was when it loaded it: the same `owner`, the object that names one inventory of an installation (cache.ts), and the same script, as its stamp was then, flags and environment. While it waits for a job it keeps nothing of the check's alive. A job ends when the worker says how, or as stopped when the worker ends first.).
  - Otherwise:
    - When `"stream" in said`:
      - Calls `worker.job?.take(said.stream, said.chunk)`.
    - Otherwise:
      - If `said.retire`, calls `retire(worker)`.
      - Calls `worker.job?.end(said.status)`.
- Helper **`child.on("error")`:**
  - Returns if the child's pid is present.
  - Removes the worker from the workers.
  - Calls `worker.job?.fail(error)` (A Node process that runs one job after another (simulator.ts), for the program it was started for, as that program was when it loaded it: the same `owner`, the object that names one inventory of an installation (cache.ts), and the same script, as its stamp was then, flags and environment. While it waits for a job it keeps nothing of the check's alive. A job ends when the worker says how, or as stopped when the worker ends first.).
- Helper **`child.once("close")`** — Removes the worker from the workers, then calls `worker.job?.end(code ?? -1, by, `ended during its job with exit code ${code}`)`.
- Returns the worker.

*Source: [run.ts:1028–1062](../../../../packages/vibestack/src/run.ts#L1028-L1062)*

### `maxHeavy`

*Returns number.*

Takes the smaller of `SLOTS` and `Math.max(2, Math.min(4, Math.ceil(SLOTS / 2)))`.

*Source: [run.ts:1064](../../../../packages/vibestack/src/run.ts#L1064)*

### `serve(owner, script, flags, env, job, cancellation?, priority?, scriptStamp?, memKey?)`

Run `job` on a worker started from `script` for `owner`, once fewer than SLOTS programs are running, and return what it wrote, as `exec` does for a program it starts. A worker that is stopped, or that ends during a job, is replaced by a new one for the next job.

*Takes `owner` (`object`), `script` (text), `flags` (list of text), `env` (optional `NodeJS.ProcessEnv`), `job` (`Job`), optional `cancellation` (`AbortSignal`), optional `priority` (`Priority`), optional `scriptStamp` (text), and optional `memKey` (text); asynchronously returns `Outcome`.*

Sets the key to ``${JSON.stringify([process.execPath, script, scriptStamp ?? stamp([script]), flags]…`, sets the wants heavy to job.args[0] !== "run, sets the worker mem key to the mem key (falling back to `programKey(path.basename(script, path.extname(script)), job.args[0] ?? "")`), and delegates to `withProgramCapacity(workerMemKey, cancellation, priority, { global: true, slots: 1 }, w…`.

*Source: [run.ts:1072–1112](../../../../packages/vibestack/src/run.ts#L1072-L1112)*

### `startGroup(command, cwd, env?)`

A shell command in a process group of its own, so that stopping it stops what it started too; `stop` waits until it has closed.

*Takes `command` (text), `cwd` (text), and optional `env` (`NodeJS.ProcessEnv`); returns `{ child: any; closed: Promise<void>; stop: () => Promise<void>; }`.*

- Calls `spawn(command, { cwd, env, shell: true, detached: !WINDOWS, stdio: ["pipe", "pipe", "pi…`.
- Sets the closed to `new Promise<void>((resolve) => { let settled = false; const done = () => { if (!set…`.
- Calls `endsWithTheCheck(child, "SIGKILL")`.
- Helper **`stop()`:**
  - Calls `signal(child, "SIGTERM", processes())` (Signal the process group of `child`, and of each process in `table` that it started: a browser leaves the group of the tool that started it.).
  - Calls `setTimeout(() => signal(child, "SIGKILL", processes()), 5000)`.
  - Reads `closed`.
  - Calls `clearTimeout(timer)`.
- Returns `child`, `closed`, and `stop`.

*Source: [run.ts:1115–1126](../../../../packages/vibestack/src/run.ts#L1115-L1126)*

### `runDriver(root, name, command, cwd, check)`

*Takes `root` (text), `name` (text), `command` (text), `cwd` (text), and `check` (function returning `Promise<…`); asynchronously returns optional text.*

Awaits `withProgramCapacity(programKey("driver", name, root), undefined, 1, { global: false }, …`, then returns whether the outcome's status is `0 ? undefined : outcome.stderr`.

*Source: [run.ts:1128–1141](../../../../packages/vibestack/src/run.ts#L1128-L1141)*

### `NEEDS_DAFNY`

What the proof stage needs installed.

*Returns `"the proof stage needs Dafny 4.11 on PATH or installed via `pnpm exec vibestack doctor --install-dafny`: https://github.com/dafny-lang/dafny/releases"`.*

Sets the needs dafny (`NEEDS_DAFNY`) to the proof stage needs Dafny 4.11 on PATH or installed via `pnpm exec vibestack doc….

*Source: [run.ts:1144](../../../../packages/vibestack/src/run.ts#L1144)*

### `run(cmd, args, cwd, input?)`

Run a tool from the toolchain, or Dafny, and return whether it succeeded and all it wrote.

*Takes `cmd` (text), `args` (list of text), `cwd` (text), and optional `input` (text); asynchronously returns `{ ok: boolean; out: string; status: number; stderr: string; }`.*

Sets the exe to `(findDafny() ?? cmd)` when the cmd is "dafny", otherwise `bin(cmd, cwd)`, awaits `exec(exe, args, cwd, undefined, input, undefined, 1, { global: LEAF_TOOLS.has(cmd) }).c…`, and returns an object containing `ok` and `out`.

*Source: [run.ts:1147–1153](../../../../packages/vibestack/src/run.ts#L1147-L1153)*

### `parseCommandString(command)`

Split a configured command string into `{ command, args, env }`, extracting leading `KEY=VALUE` assignments without invoking a shell.

*Takes `command` (text); returns optional `ParsedCommand`.*

- Sets the tokens to an empty list.
- Sets the current to "".
- Sets the quote to nothing (`null`).
- Sets the in token to false.
- Sets the saw eq to false.
- Sets the quoted before eq to false.
- For let i = 0; i < command.length; i += 1:
  - Sets the ch to the entry for `i` in command.
  - When the quote exists:
    - When the ch is "\\" and the quote is '"' and `i + 1` is below the command's length:
      - Updates `current += command[++i]`.
    - Otherwise:
      - When the ch is the quote:
        - Clears the quote.
      - Otherwise:
        - Updates `current += ch`.
  - Otherwise:
    - When the ch is "'" or the ch is '"':
      - If the saw eq is missing, updates the quoted before eq to true.
      - Updates the quote to the ch.
      - Updates the in token to true.
    - Otherwise:
      - When `/\s/.test(ch)`:
        - When the in token exists:
          - Appends `{ value: current, quotedBeforeEq }` to the tokens.
          - Updates the current to "".
          - Updates the in token to false.
          - Updates the saw eq to false.
          - Updates the quoted before eq to false.
      - Otherwise:
        - If `ch === "="`, updates the saw eq to true.
        - Updates `current += ch`.
        - Updates the in token to true.
- If the in token exists, appends `{ value: current, quotedBeforeEq }` to the tokens.
- Returns nothing (`undefined`) if the tokens is empty.
- Sets the environment to an empty object.
- Sets the index to 0.
- While the index is below the tokens' length:
  - Sets the tok to the entry for the index in tokens.
  - If `tok.quotedBeforeEq`, exits the loop.
  - Calls `LEADING_ENV_ASSIGN_RE.exec(tok.value)`.
  - If the match is missing, exits the loop.
  - Updates `env[match[1]!] = match[2]!`.
  - Updates `idx += 1`.
- Returns nothing (`undefined`) when the index is at least the tokens' length, otherwise returns an object containing `command`, `args`, and `env`.

*Source: [run.ts:1164–1218](../../../../packages/vibestack/src/run.ts#L1164-L1218)*
