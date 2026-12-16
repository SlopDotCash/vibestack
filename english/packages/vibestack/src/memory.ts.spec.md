# memory.ts

*Source: [packages/vibestack/src/memory.ts](../../../../packages/vibestack/src/memory.ts) · TypeScript · rev `039e505e9730`*

## Data Shapes & Contracts

### `Level` *(Data Shape)* · [memory.ts:25](../../../../packages/vibestack/src/memory.ts#L25)

A cgroup level that limits memory: its directory and the smaller of its memory.max and memory.high.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **dir** | text | required, read-only |
| **limit** | number | required, read-only |

### `ProcStatus` *(Data Shape)* · [memory.ts:160](../../../../packages/vibestack/src/memory.ts#L160)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ppid** | number | required |
| **rss** | number | required |
| **swap** | number | required |

### `LeaseRecord` *(Data Shape)* · [memory.ts:265–279](../../../../packages/vibestack/src/memory.ts#L265-L279)

A program admitted or asking, as every other program that asks sees it. `owner` took it, and `started` and `boot` name that process so a reused process id is not mistaken for it; `chain` is the owner and every process above it, so a lease whose program is above another's owner holds that lease within it; `cgroup` is the owner's innermost limiting cgroup. A lease `waiting` is not admitted yet, and `seen` says when it last asked. Once its program started, `pid` is that program, `rss` what its tree holds resident now, and `peak` what it held at most outside separately leased trees.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **owner** | number | required, read-only |
| **started** | text | required, read-only |
| **boot** | text | required, read-only |
| **key** | text | required, read-only |
| **estimate** | number | required, read-only |
| **cgroup** | text | required, read-only |
| **chain** | list of number | required, read-only |
| **since** | number | required, read-only |
| **waiting** | `true` | optional, read-only |
| **seen** | number | optional, read-only |
| **pid** | number | optional, read-only |
| **rss** | number | optional, read-only |
| **peak** | number | optional, read-only |

### `Asking` *(Data Shape)* · [memory.ts:282](../../../../packages/vibestack/src/memory.ts#L282)

A lease asking for room: its estimate, its owner's chain, when it first asked and its file, which breaks ties in that order.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **estimate** | number | required, read-only |
| **chain** | list of number | required, read-only |
| **since** | number | required, read-only |
| **file** | text | required, read-only |

### `Domain` *(Data Shape)* · [memory.ts:331](../../../../packages/vibestack/src/memory.ts#L331)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **levels** | list of `Level` | required, read-only |
| **leases** | text | required, read-only |
| **peaks** | text | required, read-only |

### `Lease` *(Data Shape)* · [memory.ts:444–449](../../../../packages/vibestack/src/memory.ts#L444-L449)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **track** | nothing | required |
| **release** | nothing | required |

### `Holding` *(Data Shape)* · [memory.ts:454](../../../../packages/vibestack/src/memory.ts#L454)

A lease this process holds on a started program, with what it measured.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required, read-only |
| **record** | `LeaseRecord` | required |
| **peak** | number | required |
| **written** | number | required |

### `MemoryRequest` *(Data Shape)* · [memory.ts:514–518](../../../../packages/vibestack/src/memory.ts#L514-L518)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **tryAcquire** | optional `Lease` | required |
| **park** | nothing | required |
| **retry** | async completion | required |

## Behavior

### `PRIOR_BYTES`

What a program no run has measured yet is expected to take at its peak.

*Returns number.*

Sets the prior bytes (`PRIOR_BYTES`) to `2.5 * GB`.

*Source: [memory.ts:18](../../../../packages/vibestack/src/memory.ts#L18)*

### `read(file)`

*Takes `file` (text); returns optional text.*

- Tries to read file `file`; if that fails, returns nothing (`undefined`).

*Source: [memory.ts:28](../../../../packages/vibestack/src/memory.ts#L28)*

### `writeWhole(file, text, options?)`

Write a file whole or not at all: to a file of its own beside it, then renamed into place.

*Takes `file` (text), `text` (text or `Uint8Array`), and optional `options` (`{ mode?: number }`).*

```mermaid
flowchart TD
    s1(["writeWhole"])
    s2["Creates directory path.dirname(file)"]
    s1 --> s2
    s3["Set temporary"]
    s2 --> s3
    s4["Guaranteed cleanup block"]
    s3 --> s4
```

- Creates directory `path.dirname(file)`.
- Sets the temporary to ``${file}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp``.
- Runs with guaranteed cleanup:
  - Writes file `temporary`.
  - When the options' mode is not undefined:
    - Tries to call `fs.chmodSync(temporary, options.mode)`; if that fails, handles it with ``.
  - Calls `fs.renameSync(temporary, file)`.
  Always afterwards: calls `fs.rmSync(temporary, { force: true })`.

*Source: [memory.ts:31–43](../../../../packages/vibestack/src/memory.ts#L31-L43)*

### `isPidAlive(pid)`

Whether a process with id `pid` is still running (`EPERM` counts as alive: another user's live process).

*Takes `pid` (number); returns yes/no flag.*

- Returns false if the pid is not safe integer or the pid is at most 0.
- Tries the following:
  - Calls `process.kill(pid, 0)`.
  - Returns true.
  If `error (e)` occurs:
    - Returns (e as NodeJS.ErrnoException).code === "EPERM.

*Source: [memory.ts:46–54](../../../../packages/vibestack/src/memory.ts#L46-L54)*

### `tryLock(file)`

Take `file` as a lock held by this process, taking over one whose holder has ended; returns what releases it, or the holder's process id when a running process holds it.

*Takes `file` (text); returns number or function returning `void)`.*

- Helper **`holderOf(lock)`:**
  - Tries to delegates to `parseInt(fs.readFileSync(lock, "utf8"), 10)`; if that fails, returns `NaN`.
- Helper **`releaseOwned(ino)`** — Returns `() => { try { if (ino !== undefined) { const cur = fs.lstatSync(file, { bigint: true, thr…`.
- Sets the use open excl to false.
- For let attempt = 0; attempt < 8; attempt++:
  - When the use open excl is missing:
    - Sets the temporary to ``${file}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp``.
    - Tries the following:
      - Writes file `tmp`.
      - Sets the ino to `fs.lstatSync(tmp, { bigint: true }).ino`.
      - Calls `fs.linkSync(tmp, file)`.
      - Delegates to `releaseOwned(ino)`.
      If `error (e)` occurs:
        - Sets the code to `(e as NodeJS.ErrnoException).code`.
        - When the code is "EPERM" or the code is "ENOTSUP" or the code is "EXDEV":
          - Updates the use open excl to true.
          - Skips to the next iteration.
        - Throws `e` if the code is not "EEXIST".
      Always afterwards: calls `fs.rmSync(tmp, { force: true })`.
  - Otherwise:
    - Tries the following:
      - Calls `fs.openSync(file, fs.constants.O_CREAT | fs.constants.O_EXCL | fs.constants.O_WRONLY, 0…`.
      - Sets the ino to nothing (`undefined`).
      - Runs with guaranteed cleanup:
        - Calls `fs.writeSync(fd, `${process.pid}\n`)`.
        - Updates the ino to `fs.fstatSync(fd, { bigint: true }).ino`.
        Always afterwards: calls `fs.closeSync(fd)`.
      - Delegates to `releaseOwned(ino)`.
      If `error (e)` occurs:
        - Throws `e` if `(e as NodeJS.ErrnoException).code` is not "EEXIST".
  - Calls `holderOf(file)`.
  - Returns the holder if the holder is a pid alive.
  - When the holder is a na n:
    - Calls `fs.lstatSync(file, { throwIfNoEntry: false })`.
    - If the stat exists, returns the process' pid if the current time minus the stat's mtime milliseconds is below 2000.
  - Sets the stale to ``${file}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.stale``.
  - Tries to call `fs.renameSync(file, stale)`; if that fails, skips to the next iteration.
  - Calls `holderOf(stale)`.
  - When the moved is a pid alive:
    - Tries to call `fs.linkSync(stale, file)`; if that fails, handles it with ``.
    - Calls `fs.rmSync(stale, { force: true })`.
    - Returns the moved.
  - Calls `fs.rmSync(stale, { force: true })`.
- Calls `holderOf(file)`.
- Returns `isPidAlive(finalHolder) ? finalHolder : -1`.

*Source: [memory.ts:60–124](../../../../packages/vibestack/src/memory.ts#L60-L124)*

### `stripTrailingSlash(dir)`

*Takes `dir` (text); returns text.*

Returns whether the directory's length exceeds `1 ? dir.replace(/\/+$/, "") : dir`.

*Source: [memory.ts:126](../../../../packages/vibestack/src/memory.ts#L126)*

### `limitedLevels(selfCgroup, readFile, root?)`

Pure. The levels of the cgroup `/proc/self/cgroup` names that limit memory, innermost first; none outside cgroup v2.

*Takes `selfCgroup` (text), `readFile` (optional function returning text), and optional `root` (text); returns list of `Level`.*

```mermaid
flowchart TD
    s1(["limitedLevels"])
    s2["Set relative"]
    s1 --> s2
    s3{"the relative is missing?"}
    s2 --> s3
    s4["Return []"]
    s3 -- "Yes" --> s4
    s5["stripTrailingSlash(root)"]
    s3 --> s5
    s6["stripTrailingSlash(path.join(normRoot, relati…"]
    s5 --> s6
    s7["Set levels"]
    s6 --> s7
    s8["For let dir = start; dir === normRoot // dir.…"]
    s7 --> s8
    s9(["Return levels"])
    s8 --> s9
```

- Sets the relative to `/^0::(\/.*)$/m.exec(selfCgroup)?.[1]`.
- Returns an empty list if the relative is missing.
- Calls `stripTrailingSlash(root)`.
- Calls `stripTrailingSlash(path.join(normRoot, relative))`.
- Sets the levels to an empty list.
- For let dir = start; dir === normRoot || dir.start…; dir = path.dirname(dir):
  - Calls `limitOf(dir, readFile)` (Pure. The smaller of a cgroup's memory.max and memory.high, or none where both are "max" or missing.).
  - If the limit is present, appends `dir` and `limit` to the levels.
  - If the directory is the norm root, exits the loop.
- Returns the levels.

*Source: [memory.ts:129–141](../../../../packages/vibestack/src/memory.ts#L129-L141)*

### `limitOf(dir, readFile)`

Pure. The smaller of a cgroup's memory.max and memory.high, or none where both are "max" or missing.

*Takes `dir` (text) and `readFile` (optional function returning text); returns optional number.*

Filters `["memory.max", "memory.high"].map((name) => Number(readFile(path.join(dir, name))?.trim()))` to items `Number.isFinite`, then returns `limits.length ? Math.min(...limits) : undefined`.

*Source: [memory.ts:144–147](../../../../packages/vibestack/src/memory.ts#L144-L147)*

### `estimateFor(learned, limit)`

Pure. What a program that peaked at `peaks` before is expected to take: a fifth more, never past the limit; the prior when it never ran.

*Takes `learned` (optional number) and `limit` (number); returns number.*

Takes the smaller of `limit` and `learned === undefined ? PRIOR_BYTES : learned *…`.

*Source: [memory.ts:151–153](../../../../packages/vibestack/src/memory.ts#L151-L153)*

### `learnedAfter(previous, peak)`

Pure. A program's learned peak after a run that peaked at `peak`: up at once, down a little at a time.

*Takes `previous` (optional number) and `peak` (number); returns number.*

Delegates to `Math.round(Math.max(peak, (previous ?? 0) * 0.85))`.

*Source: [memory.ts:156–158](../../../../packages/vibestack/src/memory.ts#L156-L158)*

### `parseProcStatus(status)`

Pure. Parse the parent PID, resident bytes and swapped bytes from `/proc/<pid>/status`.

*Takes `status` (text); returns optional `ProcStatus`.*

- Calls `/^PPid:\s+(\d+)/m.exec(status)`.
- Returns nothing (`undefined`) if the ppid match is missing.
- Sets the rss to `Number(/^VmRSS:\s+(\d+)\s+kB/m.exec(status)?.[1] ?? 0) * 1024`.
- Sets the swap to `Number(/^VmSwap:\s+(\d+)\s+kB/m.exec(status)?.[1] ?? 0) * 1024`.
- Returns `{ ppid: Number(ppidMatch[1]), rss, swap }`.

*Source: [memory.ts:163–169](../../../../packages/vibestack/src/memory.ts#L163-L169)*

### `processTable()`

Every process's parent and memory, from /proc.

*Returns map from number to `ProcStatus`.*

```mermaid
flowchart TD
    s1(["processTable"])
    s2["Set table"]
    s1 --> s2
    s3["Set names"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
    s5["For each name in names"]
    s4 --> s5
    s6(["Return table"])
    s5 --> s6
```

- Sets the table to `new Map<number, ProcStatus>()`.
- Sets the names to nothing (`undefined`).
- Tries to updates the names to `fs.readdirSync("/proc")`; if that fails, returns the table.
- Walks through each name in the names:
  - When `/^\d+$/.test(name)`:
    - Calls `parseProcStatus(read(`/proc/${name}/status`) ?? "")` (Pure. Parse the parent PID, resident bytes and swapped bytes from `/proc/<pid>/status`.).
    - If the parsed exists, saves `Number(name)` in the table.
- Returns the table.

*Source: [memory.ts:172–182](../../../../packages/vibestack/src/memory.ts#L172-L182)*

### `sumTree(pid, leased, visit)`

Pure. Resident bytes for admission, and the task's resident and swapped bytes for peak learning, from one sample.

*Takes `pid` (number), `leased` (set of number), and `visit` (function returning `{ rss: number; swap: number; children: rea…`); returns `{ resident: number; own: number; }`.*

```mermaid
flowchart TD
    s1(["sumTree"])
    s2["Set resident"]
    s1 --> s2
    s3["Set own"]
    s2 --> s3
    s4["Set visited"]
    s3 --> s4
    s5["Set pending"]
    s4 --> s5
    s6["For let next = pending.pop(); next !== undefi…"]
    s5 --> s6
    s7(["Return { resident, own }"])
    s6 --> s7
```

- Sets the resident to 0.
- Sets the own to 0.
- Sets the visited to `new Set<number>()`.
- Sets the pending to `[{ pid, own: true }]`.
- For let next = pending.pop(); next !== undefined; next = pending.pop():
  - When `!(visited.has(next.pid))`:
    - Adds the next's pid to the visited.
    - Calls `visit(next.pid)`.
    - Updates `resident += rss`.
    - If `next.own`, updates `own += rss + swap`.
    - Walks through each child in the children:
      - Appends an object containing `pid` and `own` to the pending.
- Returns `resident` and `own`.

*Source: [memory.ts:185–199](../../../../packages/vibestack/src/memory.ts#L185-L199)*

### `treeMemory(pid, table, leased)`

Pure. The memory of `pid` and everything under it.

*Takes `pid` (number), `table` (`ReadonlyMap<number, ProcStatus>`), and `leased` (set of number); returns `{ resident: number; own: number; }`.*

- Sets the children to `new Map<number, number[]>()`.
- Walks through each entry (`child` and `info`) in the table:
  - Looks up the info's ppid in the children.
  - When the list exists:
    - Appends the child to the list.
  - Otherwise:
    - Saves the info's ppid in the children.
- Delegates to `sumTree(pid, leased, (next) => { const status = table.get(next); return { rss: status?.…` (Pure. Resident bytes for admission, and the task's resident and swapped bytes for peak learning, from one sample.).

*Source: [memory.ts:202–213](../../../../packages/vibestack/src/memory.ts#L202-L213)*

### `subtreeMemory(pid, readFile, list, leased)`

Pure. The memory of `pid` and everything under it, read only along its tree: each process's children from `/proc/<pid>/task/<tid>/children`.

*Takes `pid` (number), `readFile` (optional function returning text), `list` (optional function returning list of text), and `leased` (set of number); returns `{ resident: number; own: number; }`.*

Delegates to `sumTree(pid, leased, (next) => { const status = parseProcStatus(readFile(`/proc/${next}…` (Pure. Resident bytes for admission, and the task's resident and swapped bytes for peak learning, from one sample.).

*Source: [memory.ts:219–227](../../../../packages/vibestack/src/memory.ts#L219-L227)*

### `listDir(dir)`

*Takes `dir` (text); returns optional list of text.*

- Tries to lists entries in directory `dir`; if that fails, returns nothing (`undefined`).

*Source: [memory.ts:229](../../../../packages/vibestack/src/memory.ts#L229)*

### `measureTree(pid, leased)`

What `pid`'s tree holds now.

*Takes `pid` (number) and `leased` (set of number); returns `{ resident: number; own: number; }`.*

Returns `LISTS_CHILDREN ? subtreeMemory(pid, read, listDir, leased) : treeMemory(pid, processTable…`.

*Source: [memory.ts:235–236](../../../../packages/vibestack/src/memory.ts#L235-L236)*

### `startTimeOf(stat)`

Pure. A process's start time, in clock ticks since boot, from its `/proc/<pid>/stat`; with the boot, it names one process for good.

*Takes `stat` (optional text); returns optional text.*

Returns nothing (`undefined`) when the stat is missing, otherwise returns `stat.slice(stat.lastIndexOf(")") + 2).split(" ")[19]`.

*Source: [memory.ts:239–242](../../../../packages/vibestack/src/memory.ts#L239-L242)*

### `chainOf(pid)`

The process and every process above it.

*Takes `pid` (number); returns list of number.*

- Sets the chain to an empty list.
- For let at = pid, hops = 0; at > 0 && hops < 512; hops++:
  - Appends the at to the chain.
  - Sets the parent to `parseProcStatus(read(`/proc/${at}/status`) ?? "")?.ppid`.
  - If the parent is missing, exits the loop.
  - Updates the at to the parent.
- Returns the chain.

*Source: [memory.ts:245–254](../../../../packages/vibestack/src/memory.ts#L245-L254)*

### `BOOT`

*Returns text.*

Trims whitespace from `(read("/proc/sys/kernel/random/boot_id") ?? "")`.

*Source: [memory.ts:256](../../../../packages/vibestack/src/memory.ts#L256)*

### `STALE_WAITER_MS`

A waiting lease that has not asked again for this long has stopped asking: its owner is stuck or about to end.

*Returns `10000`.*

Sets the stale waiter milliseconds (`STALE_WAITER_MS`) to `10_000`.

*Source: [memory.ts:285](../../../../packages/vibestack/src/memory.ts#L285)*

### `marginAt(limit)`

Pure. The margin kept free at a level: a twentieth of its limit, at least half a gigabyte.

*Takes `limit` (number); returns number.*

Takes the larger of `512 * 1024 ** 2` and `limit * 0.05`.

*Source: [memory.ts:288](../../../../packages/vibestack/src/memory.ts#L288)*

### `admitsNow(me, leases, levels, now)`

Pure. Whether `me` may start now, beside `leases` (mine among them or not), given what each of my limiting cgroup levels has left (`room`, innermost first). A lease whose program holds another lease within its tree (a turbo task whose `vibestack check` asks for each program) is accounted by those leases, the finer ones, and one whose only leases within wait is not growing. A lease above me is mine to be within. Every other admitted lease is expected to grow by what it was estimated beyond what its tree holds. Programs ask in turn, level by level. A program inside admitted ones (a test's own run inside a turbo task) asks before every program that is not, since what is admitted cannot finish without it; among each kind the one that asked first goes first. At a level where nothing admitted runs and no one is ahead of me, I fit, whatever I am expected to take, so a program that never fits still runs once it is alone. At every other level the room left must cover me, what the leases there may still grow by, the first program ahead of me there inside admitted ones and the first that is not (so a large program is not passed over forever), and the margin. Another run's leases count only at the levels it shares with mine, such as the slice every run on a box sits in.

*Takes `me` (`Asking`), `leases` (list of `(LeaseRecord & { file: string })`), `levels` (list of `(Level & { room: number })`), and `now` (number); returns yes/no flag.*

- Filters the leases to items where its file is not the me's file and `!(lease.pid !== undefi…`.
- Helper **`within(outer)`** — Returns `outer.pid !== undefined && leases.some((inner) => inner.file !== outer.file && inner.file…`.
- Filters the others to items where its waiting is missing and `!within(lease)`.
- Sets the admitted to `new Set(leases.flatMap((lease) => (!lease.waiting && lease.pid !== undefined ? [lea…`.
- Helper **`inside(asking)`** — Checks whether any item in the asking's chain satisfies the admitted already contains the pid.
- Helper **`turn(a, b)`** — Returns whether `Number(inside(b)) - Number(inside(a))` or `a.since - b.since` or `(a.file` is below `b.file ? -1 : a.f…`.
- Sorts `others
    .filter((lease) => lease.waiting && now - (lease.seen ?? lease.since) < STALE_WAITER_MS && turn(lease, me) < 0)`.
- Helper **`under(lease, level)`** — Returns whether the lease's cgroup is the level's directory or the lease's cgroup starts with `${level.dir}/`.
- Checks whether every item in the levels satisfies `{ const there = running.filter((lease) => under(…`.

*Source: [memory.ts:306–326](../../../../packages/vibestack/src/memory.ts#L306-L326)*

### `pollDelay(waiting)`

Pure. How long a waiting lease sleeps before asking again: longer the more wait, so many waiters do not crowd /proc and the lease files.

*Takes `waiting` (number); returns number.*

Takes the smaller of `5_000` and `500 + 50 * waiting`.

*Source: [memory.ts:329](../../../../packages/vibestack/src/memory.ts#L329)*

### `MEMORY_DIR`

The variable that says where learned peaks and leases are kept, which a turbo task's preload sets from its address.

*Returns `"VIBESTACK_MEMORY_DIR"`.*

Sets the memory directory (`MEMORY_DIR`) to "VIBESTACK_MEMORY_DIR".

*Source: [memory.ts:334](../../../../packages/vibestack/src/memory.ts#L334)*

### `memoryDir()`

Where learned peaks and leases are kept: `VIBESTACK_MEMORY_DIR`, or vibestack's part of the cache.

*Returns text.*

Returns whether `process.env[MEMORY_DIR]` or `path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir()…`.

*Source: [memory.ts:337–338](../../../../packages/vibestack/src/memory.ts#L337-L338)*

### `domain()`

*Returns `Domain` or none.*

```mermaid
flowchart TD
    s1(["domain"])
    s2{"the cached domain is present?"}
    s1 --> s2
    s3["Return cachedDomain"]
    s2 -- "Yes" --> s3
    s4["Set levels"]
    s2 --> s4
    s5{"the levels' length is missing?"}
    s4 --> s5
    s6["Return cachedDomain = null"]
    s5 -- "Yes" --> s6
    s7["memoryDir()"]
    s5 --> s7
    s8["Set boot"]
    s7 --> s8
    s9["For each name in listDir(path.join(base, leas…"]
    s8 --> s9
    s10["Set namespace"]
    s9 --> s10
    s11["Protected scope + error handlers"]
    s10 --> s11
    s12["createHash(sha256).update(${levels.at(-1)!.di…"]
    s11 --> s12
    s13(["Return cachedDomain = { levels, leases: pa…"])
    s12 --> s13
```

- Returns the cached domain if the cached domain is present.
- Sets the levels to whether the process' platform is `"linux" ? limitedLevels(read("/proc/self/cgroup") ?? "", read)…`.
- Returns `cachedDomain = null` if the levels' length is missing.
- Calls `memoryDir()` (Where learned peaks and leases are kept: `VIBESTACK_MEMORY_DIR`, or vibestack's part of the cache.).
- Sets the boot to ``boot-${createHash("sha256").update(BOOT).digest("hex").slice(0, 12)}``.
- Walks through each name in `listDir(path.join(base, "leases")) ?? []`:
  - Builds a temporary path alongside the destination.
  - If the name is not the boot and `Date.now() - (fs.statSync(dir, { throwIfNoEntry: false })?.mtimeMs ?? 0)` exceeds `86_400_000`, calls `fs.rmSync(dir, { recursive: true, force: true })`.
- Sets the namespace to "".
- Tries to updates the namespace to `fs.readlinkSync("/proc/self/ns/pid")`; if that fails, handles it with ``.
- Calls `createHash("sha256").update(`${levels.at(-1)!.dir}\0${namespace}`).digest("hex").slice(…`.
- Returns `cachedDomain = { levels, leases: path.join(base, "leases", boot, outermost), peaks: path.…`.

*Source: [memory.ts:341–358](../../../../packages/vibestack/src/memory.ts#L341-L358)*

### `levelNow(level)`

A level as it is now: its limit, which a box raises as other runs end, and what it has left below it.

*Takes `level` (`Level`); returns `Level & { room: number; }`.*

Sets the limit to `limitOf(level.dir, read)` (falling back to the level's limit), parses `read(path.join(level.dir, "memory.current"))?.trim()` as a number, and returns an object containing `dir` and `limit`.

*Source: [memory.ts:361–365](../../../../packages/vibestack/src/memory.ts#L361-L365)*

### `holds(record)`

Whether the process a lease names is the one that took it.

*Takes `record` (`LeaseRecord`); returns yes/no flag.*

Returns whether the record's boot is the boot (`BOOT`) and the record's started is present and `startTimeOf(read(`/proc/${record.…`.

*Source: [memory.ts:368–369](../../../../packages/vibestack/src/memory.ts#L368-L369)*

### `liveLeases(where)`

The leases whose owners still run; those of ended owners are removed, and the peak their program reached is learned.

*Takes `where` (`Domain`); returns list of `(LeaseRecord & { file: string; })`.*

Delegates to `(listDir(where.leases) ?? []).filter((name) => name.endsWith(".json")).flatMap((name) =…`.

*Source: [memory.ts:372–383](../../../../packages/vibestack/src/memory.ts#L372-L383)*

### `memoryLimited()`

Whether something limits this process's memory, so leases are taken at all.

*Returns yes/no flag.*

Returns whether `domain()` is not null.

*Source: [memory.ts:386](../../../../packages/vibestack/src/memory.ts#L386)*

### `withPreload(env, preload)`

Pure. The environment a turbo run's tasks start with where memory is limited: `preload` imported into each task's first Node process.

*Takes `env` (`NodeJS.ProcessEnv`) and `preload` (text); returns `NodeJS.ProcessEnv`.*

Returns an object containing `NODE_OPTIONS` and `preload`.

*Source: [memory.ts:389–391](../../../../packages/vibestack/src/memory.ts#L389-L391)*

### `withoutPreload(options, url)`

Pure. `NODE_OPTIONS` without the import of the module at `url`, so the processes a task starts do not load it again.

*Takes `options` (optional text) and `url` (text); returns optional text.*

- Helper **`path(specifier)`:**
  - Tries to returns `new URL(specifier).pathname`; if that fails, returns the specifier.
- Trims whitespace from `(options ?? "").replace(/(^|\s+)--import=(\S+)(?=\s|$)/g, (whole, _space: string, specifier: string) => path(specifier) === path(url) ? "" : whole)`.
- Returns whether the kept exists or undefined exists.

*Source: [memory.ts:394–399](../../../../packages/vibestack/src/memory.ts#L394-L399)*

### `keyWord(word)`

Pure. A word of a key: a script, subcommand or file name, and nothing else (inline code, a message), which would make every run's key new.

*Takes `word` (text); returns text.*

Returns /^[\w@.:+/-]{1,80}$/.test(word) ? word : ".

*Source: [memory.ts:405](../../../../packages/vibestack/src/memory.ts#L405)*

### `placeOf(dir, readFile, exists)`

Pure. Where `dir` is: the repository it belongs to, named by its main checkout so that every worktree of it is the same repository, and its path within its own checkout. Directories in no repository are one place.

*Takes `dir` (text), `readFile` (optional function returning text), and `exists` (function returning yes/no flag); returns `{ repo: string; within: string; }`.*

- For let at = dir; ; at = path.dirname(at):
  - Builds a temporary path alongside the destination.
  - When `exists(dotGit)`:
    - Trims whitespace from `/^gitdir:\s*(.+)$/m.exec(readFile(dotGit) ?? "")?.[1]`.
    - Sets the linked to `path.resolve(at, gitdir)` when the gitdir exists, otherwise nothing (`undefined`).
    - Sets the common to whether `linked ? path.resolve(linked, readFile(path.join(linked, "commondir"))?.trim() || "…`.
    - Sets the repository to whether `path.basename(common)` is `".git" ? path.dirname(common) : common` when the common exists, otherwise the at.
    - Returns `{ repo, within: path.relative(at, dir) || "." }`.
  - Returns `{ repo: LOOSE, within: "." }` if `path.dirname(at)` is the at.

*Source: [memory.ts:411–423](../../../../packages/vibestack/src/memory.ts#L411-L423)*

### `placeHere(dir)`

*Takes `dir` (text); returns `{ repo: string; within: string; }`.*

Returns `places.get(dir)` (falling back to `places.set(dir, placeOf(dir, read, fs.existsSync)).get(dir)!`).

*Source: [memory.ts:426](../../../../packages/vibestack/src/memory.ts#L426)*

### `taskKey(place, argv)`

Pure. The name a turbo task's memory is learned under: its place and its script, as `pnpm run <script>` there runs it.

*Takes `place` (`{ repo: string; within: string }`) and `argv` (list of text); returns text.*

Calls `argv.indexOf("run")`, sets the script to argv.slice(run < 0 ? 2 : run + 1).find((arg) => !arg.startsWith("-")) ?? ", and returns ``${place.repo}:${place.within}#${keyWord(script)}``.

*Source: [memory.ts:429–433](../../../../packages/vibestack/src/memory.ts#L429-L433)*

### `taskKeyHere(cwd, argv)`

The name a turbo task running in `cwd` is learned under.

*Takes `cwd` (text) and `argv` (list of text); returns text.*

Delegates to `taskKey(placeHere(cwd), argv)` (Pure. The name a turbo task's memory is learned under: its place and its script, as `pnpm run <script>` there runs it.).

*Source: [memory.ts:436](../../../../packages/vibestack/src/memory.ts#L436)*

### `programKey(tool, sub, dir?)`

The name a program is learned under: the place it is run for (the check's own directory by default), the program and what it is asked to do.

*Takes `tool` (text), `sub` (text), and optional `dir`; returns text.*

Calls `placeHere(dir)`, then joins `[`${place.repo}:${place.within}`, keyWord(tool), keyWord(sub)].filter(Boolean)` with " ".

*Source: [memory.ts:439–442](../../../../packages/vibestack/src/memory.ts#L439-L442)*

### `leasedPrograms(dir)`

The programs admitted and tracked under leases in `dir`.

*Takes `dir` (text); returns set of number.*

```mermaid
flowchart TD
    s1(["leasedPrograms"])
    s2["Set programs"]
    s1 --> s2
    s3["For each name in listDir(dir) ?? []"]
    s2 --> s3
    s4(["Return programs"])
    s3 --> s4
```

- Sets the programs to `new Set<number>()`.
- Walks through each name in `listDir(dir) ?? []`:
  - When the name ends with ".json":
    - Tries the following:
      - Parses `fs.readFileSync(path.join(dir, name), "utf8")` as JSON.
      - If `!record?.waiting` and the record's pid is not undefined and `holds(record)`, adds the record's pid to the programs.
      On failure: handles it with ``.
- Returns the programs.

*Source: [memory.ts:459–469](../../../../packages/vibestack/src/memory.ts#L459-L469)*

### `sample(holding, leased)`

Measures one program's tree, and writes what it holds where the others read it when that moved or a while passed. Its peak includes swap and excludes programs admitted under their own leases.

*Takes `holding` (`Holding`) and `leased` (set of number).*

```mermaid
flowchart TD
    s1(["sample"])
    s2{"the holding's record pid is missing?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["measureTree(holding.record.pid, leased)"]
    s2 --> s4
    s5["holding.peak = Math.max(holding.peak, own)"]
    s4 --> s5
    s6["Date.now()"]
    s5 --> s6
    s7["takes the larger of Math.abs(rss - (holding.r…"]
    s6 --> s7
    s8{"the change is below 64 * 1024 ** 2 and the …?"}
    s7 --> s8
    s9["Return void"]
    s8 -- "Yes" --> s9
    s10["Set record"]
    s8 --> s10
    s11["Protected scope + error handlers"]
    s10 --> s11
```

- Returns if the holding's record pid is missing.
- Calls `measureTree(holding.record.pid, leased)` (What `pid`'s tree holds now.).
- Updates `holding.peak = Math.max(holding.peak, own)`.
- Calls `Date.now()`.
- Takes the larger of `Math.abs(rss - (holding.record.rss ?? 0))` and `holding.peak - (holding.record.peak ?? 0)`.
- Returns if the change is below `64 * 1024 ** 2` and the now minus the holding's written is below `5_000`.
- Sets the record to `{ ...holding.record, rss, peak: holding.peak }`.
- Tries the following:
  - Calls `writeWhole(holding.file, JSON.stringify(record))` (Write a file whole or not at all: to a file of its own beside it, then renamed into place.).
  - Updates `holding.record = record`.
  - Updates `holding.written = now`.
  On failure: handles it with ``.

*Source: [memory.ts:475–488](../../../../packages/vibestack/src/memory.ts#L475-L488)*

### `sampleAll(dir)`

Samples every lease this process holds, reading the lease files at most once.

*Takes `dir` (text).*

- Calls `leasedPrograms(dir)` (The programs admitted and tracked under leases in `dir`.).
- Walks through each held in the holdings:
  - Calls `sample(held, leased)` (Measures one program's tree, and writes what it holds where the others read it when that moved or a while passed. Its peak includes swap and excludes programs admitted under their own leases.).

*Source: [memory.ts:491–494](../../../../packages/vibestack/src/memory.ts#L491-L494)*

### `lease(key, signal?)`

Waits until a program known as `key` may start where memory is limited, then holds its place until `release`. Resolves at once where nothing limits memory, or when `signal` aborts.

*Takes `key` (text) and optional `signal` (`AbortSignal`); asynchronously returns `Lease`.*

- Calls `requestMemory(key)` (One place in memory admission order, advertised only while the program can start.).
- Runs with guaranteed cleanup:
  - While `!signal?.aborted`:
    - Calls `request.tryAcquire()`.
    - Returns the held if the held exists.
    - Awaits `request.retry(signal)`.
  - Returns the granted (`GRANTED`).
  Always afterwards: calls `request.park()`.

*Source: [memory.ts:500–512](../../../../packages/vibestack/src/memory.ts#L500-L512)*

### `requestMemory(key)`

One place in memory admission order, advertised only while the program can start.

*Takes `key` (text); returns `MemoryRequest`.*

- Calls `domain()`.
- Returns the unlimited (`UNLIMITED`) if the where is missing.
- Sets the learned to `readPeaks(where.peaks)[key]`.
- Builds a temporary path alongside the destination.
- Calls `Date.now()`.
- Calls `chainOf(process.pid)` (The process and every process above it.).
- Sets the record to an object containing `owner` and `started`.
- Sets the advertised to false.
- Sets the retry milliseconds to the admit lock wait milliseconds (`ADMIT_LOCK_WAIT_MS`).
- **`tryAcquire()`:**
  - Calls `tryAdmitLock(where.leases)`.
  - When the unlock is missing:
    - Updates the retry milliseconds to `ADMIT_LOCK_WAIT_MS + Math.floor(Math.random() * 15)`.
    - Returns nothing (`undefined`).
  - Runs with guaranteed cleanup:
    - Calls `Date.now()`.
    - Calls `liveLeases(where)` (The leases whose owners still run; those of ended owners are removed, and the peak their program reached is learned.).
    - Transforms each item of the where's levels.
    - Calls `estimateFor(learned, Math.min(...levels.map((level) => level.limit)))` (Pure. What a program that peaked at `peaks` before is expected to take: a fifth more, never past the limit; the prior when it never ran.).
    - When `!admitsNow({ estimate, chain, since, file }, leases, levels, now)`:
      - Updates the record to `{ ...record, estimate, seen: now }`.
      - Calls `writeWhole(file, JSON.stringify(record))` (Write a file whole or not at all: to a file of its own beside it, then renamed into place.).
      - Updates the advertised to true.
      - Updates the retry milliseconds to `pollDelay(leases.filter((other) => other.waiting).length)`.
      - Returns nothing (`undefined`).
    - Sets `{ waiting: _, seen: __, ...admitted }` to the record.
    - Sets the granted to `{ ...admitted, estimate }`.
    - Calls `writeWhole(file, JSON.stringify(granted))` (Write a file whole or not at all: to a file of its own beside it, then renamed into place.).
    - Updates the advertised to false.
    - Delegates to `holdLease(where, file, granted)`.
    Always afterwards: calls `unlock()`.
- **`park()`** — If the advertised exists, calls `fs.rmSync(file, { force: true })`, then updates the advertised to false.
- **`retry(signal)`** — Delegates to `sleepAbortable(retryMs, signal)`.

*Source: [memory.ts:523–569](../../../../packages/vibestack/src/memory.ts#L523-L569)*

### `holdLease(where, file, record)`

*Takes `where` (`Domain`), `file` (text), and `record` (`LeaseRecord`); returns `Lease`.*

- Sets the holding to `{ file, record, peak: 0, written: Date.now() }`.
- Sets the released to false.
- **`track(pid)`:**
  - Returns if the pid is missing or the released exists.
  - Updates `holding.record = { ...holding.record, pid }`.
  - Updates `holding.written = 0`.
  - Adds the holding to the holdings.
  - Calls `sample(holding, leasedPrograms(where.leases))` (Measures one program's tree, and writes what it holds where the others read it when that moved or a while passed. Its peak includes swap and excludes programs admitted under their own leases.).
  - Updates `sampler ??= setInterval(sampleAll, SAMPLE_MS, where.leases).unref()`.
- **`release()`:**
  - Returns if the released exists.
  - Updates the released to true.
  - Removes the holding from the holdings.
  - When the holdings' size is missing and the sampler exists:
    - Calls `clearInterval(sampler)`.
    - Updates the sampler to nothing (`undefined`).
  - Calls `fs.rmSync(file, { force: true })`.
  - Returns if the holding's peak is missing.
  - Tries to call `writePeakLocked(where.peaks, record.key, holding.peak)`; if that fails, handles it with ``.

*Source: [memory.ts:571–593](../../../../packages/vibestack/src/memory.ts#L571-L593)*

### `readPeaks(file)`

*Takes `file` (text); returns map from text to number.*

- Tries the following:
  - Parses `fs.readFileSync(file, "utf8")` as JSON.
  - Returns an empty object if the parsed is missing or the parsed is not an object or the parsed is an array.
  - Calls `Object.create(null)`.
  - Walks through each entry (`k` and `v`) in `Object.entries(parsed)`:
    - If `v` is a number and `v` is finite and `v` exceeds 0, updates `out[k] = v`.
  - Returns the out.
  On failure:
    - Delegates to `Object.create(null)`.

*Source: [memory.ts:595–607](../../../../packages/vibestack/src/memory.ts#L595-L607)*

### `sleepAbortable(ms, signal?)`

*Takes `ms` (number) and optional `signal` (`AbortSignal`).*

If `signal?.aborted`, delegates to `Promise.resolve()`, then returns `new Promise((resolve) => { const timer = setTimeout(() => { sub?.[Symbol.dispose](); reso…`.

*Source: [memory.ts:609–621](../../../../packages/vibestack/src/memory.ts#L609-L621)*

### `tryAdmitLock(dir)`

*Takes `dir` (text); returns optional function returning `void)`.*

- Creates directory `dir`.
- Builds a temporary path alongside the destination.
- Calls `fs.statSync(lockFile, { throwIfNoEntry: false })`.
- If the held exists and the current time minus the held's mtime milliseconds exceeds the admit lock stale milliseconds (`ADMIT_LOCK_STALE_MS`), calls `fs.rmSync(lockFile, { force: true })`.
- Calls `tryLock(lockFile)` (Take `file` as a lock held by this process, taking over one whose holder has ended; returns what releases it, or the holder's process id when a running process holds it.).
- Returns whether `typeof taken` is `"function" ? taken : undefined`.

*Source: [memory.ts:623–630](../../../../packages/vibestack/src/memory.ts#L623-L630)*

### `sleepBrief(ms)`

*Takes `ms` (number).*

Calls `Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)`.

*Source: [memory.ts:632–634](../../../../packages/vibestack/src/memory.ts#L632-L634)*

### `writePeakLocked(peaksFile, key, peak)`

*Takes `peaksFile` (text), `key` (text), and `peak` (number).*

```mermaid
flowchart TD
    s1(["writePeakLocked"])
    s2["Creates directory path.dirname(peaksFile)"]
    s1 --> s2
    s3["Set lock file"]
    s2 --> s3
    s4["Set release"]
    s3 --> s4
    s5["For each delay in [0, 5, 10, 20, 40]"]
    s4 --> s5
    s6{"the release is missing?"}
    s5 --> s6
    s7["Return void"]
    s6 -- "Yes" --> s7
    s8["Guaranteed cleanup block"]
    s6 --> s8
```

- Creates directory `path.dirname(peaksFile)`.
- Sets the lock file to ``${peaksFile}.lock``.
- Sets the release to nothing (`undefined`).
- Walks through each delay in `[0, 5, 10, 20, 40]`:
  - If the delay exceeds 0, calls `sleepBrief(delay)`.
  - Calls `tryLock(lockFile)` (Take `file` as a lock held by this process, taking over one whose holder has ended; returns what releases it, or the holder's process id when a running process holds it.).
  - When the taken is a function:
    - Updates the release to the taken.
    - Exits the loop.
- Returns if the release is missing.
- Runs with guaranteed cleanup:
  - Calls `readPeaks(peaksFile)`.
  - Calls `learnedAfter(peaks[key], peak)` (Pure. A program's learned peak after a run that peaked at `peak`: up at once, down a little at a time.).
  - Reads `delete peaks[key]`.
  - Sets the updated to `{ ...peaks, [key]: learned }`.
  - Lists the keys of `updated`.
  - When the keys' length exceeds the maximum peak entries (`MAX_PEAK_ENTRIES`):
    - Walks through each stale key in `keys.slice(0, keys.length - MAX_PEAK_ENTRIES)`:
      - If the stale key is not the key, reads `delete updated[staleKey]`.
  - Calls `writeWhole(peaksFile, JSON.stringify(updated))` (Write a file whole or not at all: to a file of its own beside it, then renamed into place.).
  Always afterwards: calls `release()`.

*Source: [memory.ts:637–665](../../../../packages/vibestack/src/memory.ts#L637-L665)*
