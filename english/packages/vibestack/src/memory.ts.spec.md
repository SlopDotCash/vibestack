# memory.ts

*Source: [packages/vibestack/src/memory.ts](../../../../packages/vibestack/src/memory.ts) · TypeScript · rev `039e505e9730`*

## Types & Contracts

- **`Level`** *(interface)* — A cgroup level that limits memory: its directory and the smaller of its memory.max and memory.high. (readonly `dir: string`, readonly `limit: number`) · [memory.ts:25](../../../../packages/vibestack/src/memory.ts#L25)
- **`ProcStatus`** *(interface)* — `ppid: number`, `rss: number`, `swap: number` · [memory.ts:160](../../../../packages/vibestack/src/memory.ts#L160)
- **`LeaseRecord`** *(interface)* — A program admitted or asking, as every other program that asks sees it. `owner` took it, and `started` and `boot` name that process so a reused process id is not mistaken for it; `chain` is the owner and every process above it, so a lease whose program is above another's owner holds that lease within it; `cgroup` is the owner's innermost limiting cgroup. A lease `waiting` is not admitted yet, and `seen` says when it last asked. Once its program started, `pid` is that program, `rss` what its tree holds resident now, and `peak` what it held at most outside separately leased trees. (readonly `owner: number`, readonly `started: string`, readonly `boot: string`, readonly `key: string`, readonly `estimate: number`, readonly `cgroup: string`, readonly `chain: readonly number[]`, readonly `since: number`, readonly `waiting?: true`, readonly `seen?: number`, readonly `pid?: number`, readonly `rss?: number`, readonly `peak?: number`) · [memory.ts:265–279](../../../../packages/vibestack/src/memory.ts#L265-L279)
- **`Asking`** *(interface)* — A lease asking for room: its estimate, its owner's chain, when it first asked and its file, which breaks ties in that order. (readonly `estimate: number`, readonly `chain: readonly number[]`, readonly `since: number`, readonly `file: string`) · [memory.ts:282](../../../../packages/vibestack/src/memory.ts#L282)
- **`Domain`** *(interface)* — readonly `levels: readonly Level[]`, readonly `leases: string`, readonly `peaks: string` · [memory.ts:331](../../../../packages/vibestack/src/memory.ts#L331)
- **`Lease`** *(interface)* — `track: void`, `release: void` · [memory.ts:444–449](../../../../packages/vibestack/src/memory.ts#L444-L449)
- **`Holding`** *(interface)* — A lease this process holds on a started program, with what it measured. (readonly `file: string`, `record: LeaseRecord`, `peak: number`, `written: number`) · [memory.ts:454](../../../../packages/vibestack/src/memory.ts#L454)
- **`MemoryRequest`** *(interface)* — `tryAcquire: Lease | undefined`, `park: void`, `retry: Promise<void>` · [memory.ts:514–518](../../../../packages/vibestack/src/memory.ts#L514-L518)

## Behavior

### `PRIOR_BYTES`

What a program no run has measured yet is expected to take at its peak.

*Returns `number`.*

Sets `PRIOR_BYTES` to `2.5 * GB`.

*Source: [memory.ts:18](../../../../packages/vibestack/src/memory.ts#L18)*

### `read(file)`

*Takes `file` (`string`); returns `string | undefined`.*

- Tries to returns the result of `fs.readFileSync(file, "utf8")`; if that fails, returns `undefined`.

*Source: [memory.ts:28](../../../../packages/vibestack/src/memory.ts#L28)*

### `writeWhole(file, text, options?)`

Write a file whole or not at all: to a file of its own beside it, then renamed into place.

*Takes `file` (`string`), `text` (`string | Uint8Array`), and optional `options` (`{ mode?: number }`).*

- Calls `fs.mkdirSync(path.dirname(file), { recursive: true })`.
- Sets `temporary` to ``${file}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp``.
- **Runs with guaranteed cleanup:**
  - Calls `fs.writeFileSync(temporary, text, options?.mode !== undefined ? { mode: options.mode } …`.
  - **If** `options?.mode` is not `undefined`:
    - Tries to call `fs.chmodSync(temporary, options.mode)`; if that fails, handles it with ``.
  - Calls `fs.renameSync(temporary, file)`.
  **Always afterwards:** calls `fs.rmSync(temporary, { force: true })`.

*Source: [memory.ts:31–43](../../../../packages/vibestack/src/memory.ts#L31-L43)*

### `isPidAlive(pid)`

Whether a process with id `pid` is still running (`EPERM` counts as alive: another user's live process).

*Takes `pid` (`number`); returns `boolean`.*

- Returns `false` if `!Number.isSafeInteger(pid)` or `pid` is at most `0`.
- **Tries the following:**
  - Calls `process.kill(pid, 0)`.
  - Returns `true`.
  **If `error (e)` occurs:**
    - Returns `(e as NodeJS.ErrnoException).code === "EPERM"`.

*Source: [memory.ts:46–54](../../../../packages/vibestack/src/memory.ts#L46-L54)*

### `tryLock(file)`

Take `file` as a lock held by this process, taking over one whose holder has ended; returns what releases it, or the holder's process id when a running process holds it.

*Takes `file` (`string`); returns `number | (() => void)`.*

- Sets `holderOf` to `(lock: string) => { try { return parseInt(fs.readFileSync(lock, "utf8"), 10); } cat…`.
- Sets `releaseOwned` to `(ino?: bigint) => () => { try { if (ino !== undefined) { const cur = fs.lstatSync(f…`.
- Sets `useOpenExcl` to `false`.
- **For let attempt = 0; attempt < 8; attempt++:**
  - **If** `useOpenExcl` is missing or false:
    - Sets `tmp` to ``${file}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp``.
    - **Tries the following:**
      - Calls `fs.writeFileSync(tmp, `${process.pid}\n`)`.
      - Sets `ino` to `fs.lstatSync(tmp, { bigint: true }).ino`.
      - Calls `fs.linkSync(tmp, file)`.
      - Returns the result of `releaseOwned(ino)`.
      **If `error (e)` occurs:**
        - Sets `code` to `(e as NodeJS.ErrnoException).code`.
        - **If** `code` is "EPERM" or `code` is "ENOTSUP" or `code` is "EXDEV":
          - Updates `useOpenExcl = true`.
          - Skips to the next iteration.
        - Throws `e` if `code` is not "EEXIST".
      **Always afterwards:** calls `fs.rmSync(tmp, { force: true })`.
  - **Otherwise:**
    - **Tries the following:**
      - Calls `fs.openSync(file, fs.constants.O_CREAT | fs.constants.O_EXCL | fs.constants.O_WRONLY, 0…` (as `fd`).
      - Sets `ino` to `undefined`.
      - **Runs with guaranteed cleanup:**
        - Calls `fs.writeSync(fd, `${process.pid}\n`)`.
        - Updates `ino = fs.fstatSync(fd, { bigint: true }).ino`.
        **Always afterwards:** calls `fs.closeSync(fd)`.
      - Returns the result of `releaseOwned(ino)`.
      **If `error (e)` occurs:**
        - Throws `e` if `(e as NodeJS.ErrnoException).code` is not "EEXIST".
  - Calls `holderOf(file)` (as `holder`).
  - Returns `holder` if `isPidAlive(holder)`.
  - **If** `Number.isNaN(holder)`:
    - Calls `fs.lstatSync(file, { throwIfNoEntry: false })` (as `stat`).
    - If `stat` is missing or false, skips to the next iteration.
    - Returns `process.pid` if `Date.now() - stat.mtimeMs` is below `2000`.
  - Sets `stale` to ``${file}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.stale``.
  - Tries to call `fs.renameSync(file, stale)`; if that fails, skips to the next iteration.
  - Calls `holderOf(stale)` (as `moved`).
  - **If** `isPidAlive(moved)`:
    - Tries to call `fs.linkSync(stale, file)`; if that fails, handles it with ``.
    - Calls `fs.rmSync(stale, { force: true })`.
    - Returns `moved`.
  - Calls `fs.rmSync(stale, { force: true })`.
- Calls `holderOf(file)` (as `finalHolder`).
- Returns `isPidAlive(finalHolder) ? finalHolder : -1`.

*Source: [memory.ts:60–124](../../../../packages/vibestack/src/memory.ts#L60-L124)*

### `stripTrailingSlash(dir)`

*Takes `dir` (`string`); returns `string`.*

Returns `dir.length > 1 ? dir.replace(/\/+$/, "") : dir`.

*Source: [memory.ts:126](../../../../packages/vibestack/src/memory.ts#L126)*

### `limitedLevels(selfCgroup, readFile, root?)`

Pure. The levels of the cgroup `/proc/self/cgroup` names that limit memory, innermost first; none outside cgroup v2.

*Takes `selfCgroup` (`string`), `readFile` (`(file: string) => string | undefined`), and optional `root` (`string`); returns `Level[]`.*

- Sets `relative` to `/^0::(\/.*)$/m.exec(selfCgroup)?.[1]`.
- Returns `[]` if `relative` is missing.
- Calls `stripTrailingSlash(root)` (as `normRoot`).
- Calls `stripTrailingSlash(path.join(normRoot, relative))` (as `start`).
- Sets `levels` to `[]`.
- **For let dir = start; dir === normRoot || dir.start…; dir = path.dirname(dir):**
  - Calls `limitOf(dir, readFile)` — Pure. The smaller of a cgroup's memory.max and memory.high, or none where both are "max" or missing. (as `limit`).
  - If `limit` is present, appends `{ dir, limit }` to `levels`.
  - If `dir` is `normRoot`, exits the loop.
- Returns `levels`.

*Source: [memory.ts:129–141](../../../../packages/vibestack/src/memory.ts#L129-L141)*

### `limitOf(dir, readFile)`

Pure. The smaller of a cgroup's memory.max and memory.high, or none where both are "max" or missing.

*Takes `dir` (`string`) and `readFile` (`(file: string) => string | undefined`); returns `number | undefined`.*

Calls `["memory.max", "memory.high"].map((name) => Number(readFile(path.join(dir, name))?.trim…` (as `limits`), then returns `limits.length ? Math.min(...limits) : undefined`.

*Source: [memory.ts:144–147](../../../../packages/vibestack/src/memory.ts#L144-L147)*

### `estimateFor(learned, limit)`

Pure. What a program that peaked at `peaks` before is expected to take: a fifth more, never past the limit; the prior when it never ran.

*Takes `learned` (`number | undefined`) and `limit` (`number`); returns `number`.*

Returns the result of `Math.min(limit, learned === undefined ? PRIOR_BYTES : learned * 1.2)`.

*Source: [memory.ts:151–153](../../../../packages/vibestack/src/memory.ts#L151-L153)*

### `learnedAfter(previous, peak)`

Pure. A program's learned peak after a run that peaked at `peak`: up at once, down a little at a time.

*Takes `previous` (`number | undefined`) and `peak` (`number`); returns `number`.*

Returns the result of `Math.round(Math.max(peak, (previous ?? 0) * 0.85))`.

*Source: [memory.ts:156–158](../../../../packages/vibestack/src/memory.ts#L156-L158)*

### `parseProcStatus(status)`

Pure. Parse the parent PID, resident bytes and swapped bytes from `/proc/<pid>/status`.

*Takes `status` (`string`); returns `ProcStatus | undefined`.*

- Calls `/^PPid:\s+(\d+)/m.exec(status)` (as `ppidMatch`).
- Returns `undefined` if `ppidMatch` is missing or false.
- Sets `rss` to `Number(/^VmRSS:\s+(\d+)\s+kB/m.exec(status)?.[1] ?? 0) * 1024`.
- Sets `swap` to `Number(/^VmSwap:\s+(\d+)\s+kB/m.exec(status)?.[1] ?? 0) * 1024`.
- Returns `{ ppid: Number(ppidMatch[1]), rss, swap }`.

*Source: [memory.ts:163–169](../../../../packages/vibestack/src/memory.ts#L163-L169)*

### `processTable()`

Every process's parent and memory, from /proc.

*Returns `Map<number, ProcStatus>`.*

- Sets `table` to `new Map<number, ProcStatus>()`.
- Sets `names` to `undefined`.
- Tries to updates `names = fs.readdirSync("/proc")`; if that fails, returns `table`.
- **For each `name` in `names`:**
  - If `!/^\d+$/.test(name)`, skips to the next iteration.
  - Calls `parseProcStatus(read(`/proc/${name}/status`) ?? "")` — Pure. Parse the parent PID, resident bytes and swapped bytes from `/proc/<pid>/status`. (as `parsed`).
  - If `parsed`, saves `Number(name)` in `table`.
- Returns `table`.

*Source: [memory.ts:172–182](../../../../packages/vibestack/src/memory.ts#L172-L182)*

### `sumTree(pid, leased, visit)`

Pure. Resident bytes for admission, and the task's resident and swapped bytes for peak learning, from one sample.

*Takes `pid` (`number`), `leased` (`ReadonlySet<number>`), and `visit` (`(pid: number) => { rss: number; swap: number; children: rea…`); returns `{ resident: number; own: number; }`.*

- Sets `resident` to `0`.
- Sets `own` to `0`.
- Sets `visited` to `new Set<number>()`.
- Sets `pending` to `[{ pid, own: true }]`.
- **For let next = pending.pop(); next !== undefined; next = pending.pop():**
  - If `visited` already contains `next.pid`, skips to the next iteration.
  - Calls `visited.add(next.pid)`.
  - Calls `visit(next.pid)` (as `{ rss, swap, children }`).
  - Updates `resident += rss`.
  - If `next.own`, updates `own += rss + swap`.
  - **For each `child` in `children`:**
    - Appends `{ pid: child, own: next.own && !leased.has(child) }` to `pending`.
- Returns `{ resident, own }`.

*Source: [memory.ts:185–199](../../../../packages/vibestack/src/memory.ts#L185-L199)*

### `treeMemory(pid, table, leased)`

Pure. The memory of `pid` and everything under it.

*Takes `pid` (`number`), `table` (`ReadonlyMap<number, ProcStatus>`), and `leased` (`ReadonlySet<number>`); returns `{ resident: number; own: number; }`.*

- Sets `children` to `new Map<number, number[]>()`.
- **For each `[child, info]` in `table`:**
  - Calls `children.get(info.ppid)` (as `list`).
  - **If** `list`:
    - Appends `child` to `list`.
  - **Otherwise:**
    - Saves `info.ppid` in `children`.
- Returns the result of `sumTree(pid, leased, (next) => { const status = table.get(next); return { rss: status?.…` — Pure. Resident bytes for admission, and the task's resident and swapped bytes for peak learning, from one sample..

*Source: [memory.ts:202–213](../../../../packages/vibestack/src/memory.ts#L202-L213)*

### `subtreeMemory(pid, readFile, list, leased)`

Pure. The memory of `pid` and everything under it, read only along its tree: each process's children from `/proc/<pid>/task/<tid>/children`.

*Takes `pid` (`number`), `readFile` (`(file: string) => string | undefined`), `list` (`(dir: string) => string[] | undefined`), and `leased` (`ReadonlySet<number>`); returns `{ resident: number; own: number; }`.*

Returns the result of `sumTree(pid, leased, (next) => { const status = parseProcStatus(readFile(`/proc/${next}…` — Pure. Resident bytes for admission, and the task's resident and swapped bytes for peak learning, from one sample.

*Source: [memory.ts:219–227](../../../../packages/vibestack/src/memory.ts#L219-L227)*

### `listDir(dir)`

*Takes `dir` (`string`); returns `string[] | undefined`.*

- Tries to returns the result of `fs.readdirSync(dir)`; if that fails, returns `undefined`.

*Source: [memory.ts:229](../../../../packages/vibestack/src/memory.ts#L229)*

### `measureTree(pid, leased)`

What `pid`'s tree holds now.

*Takes `pid` (`number`) and `leased` (`ReadonlySet<number>`); returns `{ resident: number; own: number; }`.*

Returns `LISTS_CHILDREN ? subtreeMemory(pid, read, listDir, leased) : treeMemory(pid, processTable…`.

*Source: [memory.ts:235–236](../../../../packages/vibestack/src/memory.ts#L235-L236)*

### `startTimeOf(stat)`

Pure. A process's start time, in clock ticks since boot, from its `/proc/<pid>/stat`; with the boot, it names one process for good.

*Takes `stat` (`string | undefined`); returns `string | undefined`.*

Returns `undefined` if `stat` is missing or false, then returns `stat.slice(stat.lastIndexOf(")") + 2).split(" ")[19]`.

*Source: [memory.ts:239–242](../../../../packages/vibestack/src/memory.ts#L239-L242)*

### `chainOf(pid)`

The process and every process above it.

*Takes `pid` (`number`); returns `number[]`.*

- Sets `chain` to `[]`.
- **For let at = pid, hops = 0; at > 0 && hops < 512; hops++:**
  - Appends `at` to `chain`.
  - Sets `parent` to `parseProcStatus(read(`/proc/${at}/status`) ?? "")?.ppid`.
  - If `parent` is missing or false, exits the loop.
  - Updates `at = parent`.
- Returns `chain`.

*Source: [memory.ts:245–254](../../../../packages/vibestack/src/memory.ts#L245-L254)*

### `BOOT`

*Returns `string`.*

Calls `(read("/proc/sys/kernel/random/boot_id") ?? "").trim()` (as `BOOT`).

*Source: [memory.ts:256](../../../../packages/vibestack/src/memory.ts#L256)*

### `STALE_WAITER_MS`

A waiting lease that has not asked again for this long has stopped asking: its owner is stuck or about to end.

*Returns `10000`.*

Sets `STALE_WAITER_MS` to `10_000`.

*Source: [memory.ts:285](../../../../packages/vibestack/src/memory.ts#L285)*

### `marginAt(limit)`

Pure. The margin kept free at a level: a twentieth of its limit, at least half a gigabyte.

*Takes `limit` (`number`); returns `number`.*

Returns the result of `Math.max(512 * 1024 ** 2, limit * 0.05)`.

*Source: [memory.ts:288](../../../../packages/vibestack/src/memory.ts#L288)*

### `admitsNow(me, leases, levels, now)`

Pure. Whether `me` may start now, beside `leases` (mine among them or not), given what each of my limiting cgroup levels has left (`room`, innermost first). A lease whose program holds another lease within its tree (a turbo task whose `vibestack check` asks for each program) is accounted by those leases, the finer ones, and one whose only leases within wait is not growing. A lease above me is mine to be within. Every other admitted lease is expected to grow by what it was estimated beyond what its tree holds. Programs ask in turn, level by level. A program inside admitted ones (a test's own run inside a turbo task) asks before every program that is not, since what is admitted cannot finish without it; among each kind the one that asked first goes first. At a level where nothing admitted runs and no one is ahead of me, I fit, whatever I am expected to take, so a program that never fits still runs once it is alone. At every other level the room left must cover me, what the leases there may still grow by, the first program ahead of me there inside admitted ones and the first that is not (so a large program is not passed over forever), and the margin. Another run's leases count only at the levels it shares with mine, such as the slice every run on a box sits in.

*Takes `me` (`Asking`), `leases` (`readonly (LeaseRecord & { file: string })[]`), `levels` (`readonly (Level & { room: number })[]`), and `now` (`number`); returns `boolean`.*

- Calls `leases.filter((lease) => lease.file !== me.file && !(lease.pid !== undefined && me.chai…` (as `others`).
- Sets `within` to `(outer: LeaseRecord & { file: string }) => outer.pid !== undefined && leases.some((…`.
- Calls `others.filter((lease) => !lease.waiting && !within(lease))` (as `running`).
- Sets `admitted` to `new Set(leases.flatMap((lease) => (!lease.waiting && lease.pid !== undefined ? [lea…`.
- Sets `inside` to `(asking: Asking) => asking.chain.some((pid) => admitted.has(pid))`.
- Sets `turn` to `(a: Asking, b: Asking) => Number(inside(b)) - Number(inside(a)) || a.since - b.sinc…`.
- Calls `others .filter((lease) => lease.waiting && now - (lease.seen ?? lease.since) < STALE_WA…` (as `ahead`).
- Sets `under` to `(lease: LeaseRecord, level: Level) => lease.cgroup === level.dir || lease.cgroup.st…`.
- Returns the result of `levels.every((level) => { const there = running.filter((lease) => under(lease, level));…`.

*Source: [memory.ts:306–326](../../../../packages/vibestack/src/memory.ts#L306-L326)*

### `pollDelay(waiting)`

Pure. How long a waiting lease sleeps before asking again: longer the more wait, so many waiters do not crowd /proc and the lease files.

*Takes `waiting` (`number`); returns `number`.*

Returns the result of `Math.min(5_000, 500 + 50 * waiting)`.

*Source: [memory.ts:329](../../../../packages/vibestack/src/memory.ts#L329)*

### `MEMORY_DIR`

The variable that says where learned peaks and leases are kept, which a turbo task's preload sets from its address.

*Returns `"VIBESTACK_MEMORY_DIR"`.*

Sets `MEMORY_DIR` to `"VIBESTACK_MEMORY_DIR"`.

*Source: [memory.ts:334](../../../../packages/vibestack/src/memory.ts#L334)*

### `memoryDir()`

Where learned peaks and leases are kept: `VIBESTACK_MEMORY_DIR`, or vibestack's part of the cache.

*Returns `string`.*

Returns `process.env[MEMORY_DIR] || path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir()…`.

*Source: [memory.ts:337–338](../../../../packages/vibestack/src/memory.ts#L337-L338)*

### `domain()`

*Returns `Domain | null`.*

- Returns `cachedDomain` if `cachedDomain` is present.
- Sets `levels` to `process.platform === "linux" ? limitedLevels(read("/proc/self/cgroup") ?? "", read)…`.
- Returns `cachedDomain = null` if `levels.length` is missing or false.
- Calls `memoryDir()` — Where learned peaks and leases are kept: `VIBESTACK_MEMORY_DIR`, or vibestack's part of the cache. (as `base`).
- Sets `boot` to ``boot-${createHash("sha256").update(BOOT).digest("hex").slice(0, 12)}``.
- **For each `name` in `listDir(path.join(base, "leases")) ?? []`:**
  - Calls `path.join(base, "leases", name)` (as `dir`).
  - If `name` is not `boot` and `Date.now() - (fs.statSync(dir, { throwIfNoEntry: false })?.mtimeMs ?? 0)` exceeds `86_400_000`, calls `fs.rmSync(dir, { recursive: true, force: true })`.
- Sets `namespace` to `""`.
- Tries to updates `namespace = fs.readlinkSync("/proc/self/ns/pid")`; if that fails, handles it with ``.
- Calls `createHash("sha256").update(`${levels.at(-1)!.dir}\0${namespace}`).digest("hex").slice(…` (as `outermost`).
- Returns `cachedDomain = { levels, leases: path.join(base, "leases", boot, outermost), peaks: path.…`.

*Source: [memory.ts:341–358](../../../../packages/vibestack/src/memory.ts#L341-L358)*

### `levelNow(level)`

A level as it is now: its limit, which a box raises as other runs end, and what it has left below it.

*Takes `level` (`Level`); returns `Level & { room: number; }`.*

Sets `limit` to `limitOf(level.dir, read) ?? level.limit`, calls `Number(read(path.join(level.dir, "memory.current"))?.trim())` (as `current`), and returns `{ dir: level.dir, limit, room: Number.isFinite(current) ? limit - workingSet(current, rea…`.

*Source: [memory.ts:361–365](../../../../packages/vibestack/src/memory.ts#L361-L365)*

### `holds(record)`

Whether the process a lease names is the one that took it.

*Takes `record` (`LeaseRecord`); returns `boolean`.*

Returns `record.boot === BOOT && record.started !== undefined && startTimeOf(read(`/proc/${record.…`.

*Source: [memory.ts:368–369](../../../../packages/vibestack/src/memory.ts#L368-L369)*

### `liveLeases(where)`

The leases whose owners still run; those of ended owners are removed, and the peak their program reached is learned.

*Takes `where` (`Domain`); returns `(LeaseRecord & { file: string; })[]`.*

Returns the result of `(listDir(where.leases) ?? []).filter((name) => name.endsWith(".json")).flatMap((name) =…`.

*Source: [memory.ts:372–383](../../../../packages/vibestack/src/memory.ts#L372-L383)*

### `memoryLimited()`

Whether something limits this process's memory, so leases are taken at all.

*Returns `boolean`.*

Returns `domain() !== null`.

*Source: [memory.ts:386](../../../../packages/vibestack/src/memory.ts#L386)*

### `withPreload(env, preload)`

Pure. The environment a turbo run's tasks start with where memory is limited: `preload` imported into each task's first Node process.

*Takes `env` (`NodeJS.ProcessEnv`) and `preload` (`string`); returns `NodeJS.ProcessEnv`.*

Returns `{ ...env, NODE_OPTIONS: [env.NODE_OPTIONS, `--import=${preload}`].filter(Boolean).join(" …`.

*Source: [memory.ts:389–391](../../../../packages/vibestack/src/memory.ts#L389-L391)*

### `withoutPreload(options, url)`

Pure. `NODE_OPTIONS` without the import of the module at `url`, so the processes a task starts do not load it again.

*Takes `options` (`string | undefined`) and `url` (`string`); returns `string | undefined`.*

Sets `path` to `(specifier: string) => { try { return new URL(specifier).pathname; } catch { return…`, calls `(options ?? "").replace(/(^|\s+)--import=(\S+)(?=\s|$)/g, (whole, _space: string, speci…` (as `kept`), and returns `kept || undefined`.

*Source: [memory.ts:394–399](../../../../packages/vibestack/src/memory.ts#L394-L399)*

### `keyWord(word)`

Pure. A word of a key: a script, subcommand or file name, and nothing else (inline code, a message), which would make every run's key new.

*Takes `word` (`string`); returns `string`.*

Returns `/^[\w@.:+/-]{1,80}$/.test(word) ? word : ""`.

*Source: [memory.ts:405](../../../../packages/vibestack/src/memory.ts#L405)*

### `placeOf(dir, readFile, exists)`

Pure. Where `dir` is: the repository it belongs to, named by its main checkout so that every worktree of it is the same repository, and its path within its own checkout. Directories in no repository are one place.

*Takes `dir` (`string`), `readFile` (`(file: string) => string | undefined`), and `exists` (`(file: string) => boolean`); returns `{ repo: string; within: string; }`.*

- **For let at = dir; ; at = path.dirname(at):**
  - Calls `path.join(at, ".git")` (as `dotGit`).
  - **If** `exists(dotGit)`:
    - Calls `/^gitdir:\s*(.+)$/m.exec(readFile(dotGit) ?? "")?.[1]?.trim()` (as `gitdir`).
    - Sets `linked` to `path.resolve(at, gitdir)` when `gitdir`, otherwise `undefined`.
    - Sets `common` to `linked ? path.resolve(linked, readFile(path.join(linked, "commondir"))?.trim() || "…`.
    - Sets `repo` to `(path.basename(common) === ".git" ? path.dirname(common) : common)` when `common`, otherwise `at`.
    - Returns `{ repo, within: path.relative(at, dir) || "." }`.
  - Returns `{ repo: LOOSE, within: "." }` if `path.dirname(at)` is `at`.

*Source: [memory.ts:411–423](../../../../packages/vibestack/src/memory.ts#L411-L423)*

### `placeHere(dir)`

*Takes `dir` (`string`); returns `{ repo: string; within: string; }`.*

Returns `places.get(dir) ?? places.set(dir, placeOf(dir, read, fs.existsSync)).get(dir)!`.

*Source: [memory.ts:426](../../../../packages/vibestack/src/memory.ts#L426)*

### `taskKey(place, argv)`

Pure. The name a turbo task's memory is learned under: its place and its script, as `pnpm run <script>` there runs it.

*Takes `place` (`{ repo: string; within: string }`) and `argv` (`readonly string[]`); returns `string`.*

Calls `argv.indexOf("run")` (as `run`), sets `script` to `argv.slice(run < 0 ? 2 : run + 1).find((arg) => !arg.startsWith("-")) ?? ""`, and returns ``${place.repo}:${place.within}#${keyWord(script)}``.

*Source: [memory.ts:429–433](../../../../packages/vibestack/src/memory.ts#L429-L433)*

### `taskKeyHere(cwd, argv)`

The name a turbo task running in `cwd` is learned under.

*Takes `cwd` (`string`) and `argv` (`readonly string[]`); returns `string`.*

Returns the result of `taskKey(placeHere(cwd), argv)` — Pure. The name a turbo task's memory is learned under: its place and its script, as `pnpm run <script>` there runs it.

*Source: [memory.ts:436](../../../../packages/vibestack/src/memory.ts#L436)*

### `programKey(tool, sub, dir?)`

The name a program is learned under: the place it is run for (the check's own directory by default), the program and what it is asked to do.

*Takes `tool` (`string`), `sub` (`string`), and optional `dir`; returns `string`.*

Calls `placeHere(dir)` (as `place`), then returns the result of `[`${place.repo}:${place.within}`, keyWord(tool), keyWord(sub)].filter(Boolean).join(" ")`.

*Source: [memory.ts:439–442](../../../../packages/vibestack/src/memory.ts#L439-L442)*

### `leasedPrograms(dir)`

The programs admitted and tracked under leases in `dir`.

*Takes `dir` (`string`); returns `ReadonlySet<number>`.*

- Sets `programs` to `new Set<number>()`.
- **For each `name` in `listDir(dir) ?? []`:**
  - If `name` does not end with `".json"`, skips to the next iteration.
  - **Tries the following:**
    - Calls `JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"))` (as `record`).
    - If `!record?.waiting` and `record?.pid` is not `undefined` and `holds(record)`, calls `programs.add(record.pid)`.
    **On failure:** handles it with ``.
- Returns `programs`.

*Source: [memory.ts:459–469](../../../../packages/vibestack/src/memory.ts#L459-L469)*

### `sample(holding, leased)`

Measures one program's tree, and writes what it holds where the others read it when that moved or a while passed. Its peak includes swap and excludes programs admitted under their own leases.

*Takes `holding` (`Holding`) and `leased` (`ReadonlySet<number>`).*

- Returns if `holding.record.pid` is missing.
- Calls `measureTree(holding.record.pid, leased)` — What `pid`'s tree holds now. (as `{ resident: rss, own }`).
- Updates `holding.peak = Math.max(holding.peak, own)`.
- Calls `Date.now()` (as `now`).
- Calls `Math.max(Math.abs(rss - (holding.record.rss ?? 0)), holding.peak - (holding.record.peak…` (as `change`).
- Returns if `change` is below `64 * 1024 ** 2` and `now - holding.written` is below `5_000`.
- Sets `record` to `{ ...holding.record, rss, peak: holding.peak }`.
- **Tries the following:**
  - Calls `writeWhole(holding.file, JSON.stringify(record))` — Write a file whole or not at all: to a file of its own beside it, then renamed into place..
  - Updates `holding.record = record`.
  - Updates `holding.written = now`.
  **On failure:** handles it with ``.

*Source: [memory.ts:475–488](../../../../packages/vibestack/src/memory.ts#L475-L488)*

### `sampleAll(dir)`

Samples every lease this process holds, reading the lease files at most once.

*Takes `dir` (`string`).*

- Calls `leasedPrograms(dir)` — The programs admitted and tracked under leases in `dir`. (as `leased`).
- **For each `held` in `holdings`:**
  - Calls `sample(held, leased)` — Measures one program's tree, and writes what it holds where the others read it when that moved or a while passed. Its peak includes swap and excludes programs admitted under their own leases..

*Source: [memory.ts:491–494](../../../../packages/vibestack/src/memory.ts#L491-L494)*

### `lease(key, signal?)`

Waits until a program known as `key` may start where memory is limited, then holds its place until `release`. Resolves at once where nothing limits memory, or when `signal` aborts.

*Takes `key` (`string`) and optional `signal` (`AbortSignal`); asynchronously returns `Promise<Lease>`.*

- Calls `requestMemory(key)` — One place in memory admission order, advertised only while the program can start. (as `request`).
- **Runs with guaranteed cleanup:**
  - **For !signal?.aborted:**
    - Calls `request.tryAcquire()` (as `held`).
    - Returns `held` if `held`.
    - Awaits `request.retry(signal)`.
  - Returns `GRANTED`.
  **Always afterwards:** calls `request.park()`.

*Source: [memory.ts:500–512](../../../../packages/vibestack/src/memory.ts#L500-L512)*

### `requestMemory(key)`

One place in memory admission order, advertised only while the program can start.

*Takes `key` (`string`); returns `MemoryRequest`.*

- Calls `domain()` (as `where`).
- Returns `UNLIMITED` if `where` is missing or false.
- Sets `learned` to `readPeaks(where.peaks)[key]`.
- Calls `path.join(where.leases, `${process.pid}-${Math.random().toString(36).slice(2, 10)}.json…` (as `file`).
- Calls `Date.now()` (as `since`).
- Calls `chainOf(process.pid)` — The process and every process above it. (as `chain`).
- Sets `record` to `{ owner: process.pid, started: startTimeOf(read(`/proc/${process.pid}/stat`)) ?? ""…`.
- Sets `advertised` to `false`.
- Sets `retryMs` to `ADMIT_LOCK_WAIT_MS`.
- **`tryAcquire()`:**
  - Calls `tryAdmitLock(where.leases)` (as `unlock`).
  - **If** `unlock` is missing or false:
    - Updates `retryMs = ADMIT_LOCK_WAIT_MS + Math.floor(Math.random() * 15)`.
    - Returns `undefined`.
  - **Runs with guaranteed cleanup:**
    - Calls `Date.now()` (as `now`).
    - Calls `liveLeases(where)` — The leases whose owners still run; those of ended owners are removed, and the peak their program reached is learned. (as `leases`).
    - Calls `where.levels.map(levelNow)` (as `levels`).
    - Calls `estimateFor(learned, Math.min(...levels.map((level) => level.limit)))` — Pure. What a program that peaked at `peaks` before is expected to take: a fifth more, never past the limit; the prior when it never ran. (as `estimate`).
    - **If** `!admitsNow({ estimate, chain, since, file }, leases, levels, now)`:
      - Updates `record = { ...record, estimate, seen: now }`.
      - Calls `writeWhole(file, JSON.stringify(record))` — Write a file whole or not at all: to a file of its own beside it, then renamed into place..
      - Updates `advertised = true`.
      - Updates `retryMs = pollDelay(leases.filter((other) => other.waiting).length)`.
      - Returns `undefined`.
    - Sets `{ waiting: _, seen: __, ...admitted }` to `record`.
    - Sets `granted` to `{ ...admitted, estimate }`.
    - Calls `writeWhole(file, JSON.stringify(granted))` — Write a file whole or not at all: to a file of its own beside it, then renamed into place..
    - Updates `advertised = false`.
    - Returns the result of `holdLease(where, file, granted)`.
    **Always afterwards:** calls `unlock()`.
- **`park()`** — If `advertised`, calls `fs.rmSync(file, { force: true })`, then updates `advertised = false`.
- **`retry(signal)`** — Returns the result of `sleepAbortable(retryMs, signal)`.

*Source: [memory.ts:523–569](../../../../packages/vibestack/src/memory.ts#L523-L569)*

### `holdLease(where, file, record)`

*Takes `where` (`Domain`), `file` (`string`), and `record` (`LeaseRecord`); returns `Lease`.*

- Sets `holding` to `{ file, record, peak: 0, written: Date.now() }`.
- Sets `released` to `false`.
- **`track(pid)`:**
  - Returns if `pid` is missing or false or `released`.
  - Updates `holding.record = { ...holding.record, pid }`.
  - Updates `holding.written = 0`.
  - Calls `holdings.add(holding)`.
  - Calls `sample(holding, leasedPrograms(where.leases))` — Measures one program's tree, and writes what it holds where the others read it when that moved or a while passed. Its peak includes swap and excludes programs admitted under their own leases..
  - Updates `sampler ??= setInterval(sampleAll, SAMPLE_MS, where.leases).unref()`.
- **`release()`:**
  - Returns if `released`.
  - Updates `released = true`.
  - Removes `holding` from `holdings`.
  - **If** `holdings.size` is missing or false and `sampler`:
    - Calls `clearInterval(sampler)`.
    - Updates `sampler = undefined`.
  - Calls `fs.rmSync(file, { force: true })`.
  - Returns if `holding.peak` is missing or false.
  - Tries to call `writePeakLocked(where.peaks, record.key, holding.peak)`; if that fails, handles it with ``.

*Source: [memory.ts:571–593](../../../../packages/vibestack/src/memory.ts#L571-L593)*

### `readPeaks(file)`

*Takes `file` (`string`); returns `Record<string, number>`.*

- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(file, "utf8"))` (as `parsed`).
  - Returns `{}` if `parsed` is missing or false or `parsed` is not an object or `Array.isArray(parsed)`.
  - Calls `Object.create(null)` (as `out`).
  - **For each `[k, v]` in `Object.entries(parsed)`:**
    - If `v` is a number and `v` is a finite number and `v` exceeds `0`, updates `out[k] = v`.
  - Returns `out`.
  **On failure:**
    - Returns the result of `Object.create(null)`.

*Source: [memory.ts:595–607](../../../../packages/vibestack/src/memory.ts#L595-L607)*

### `sleepAbortable(ms, signal?)`

*Takes `ms` (`number`) and optional `signal` (`AbortSignal`).*

If `signal?.aborted`, returns the result of `Promise.resolve()`, then returns `new Promise((resolve) => { const timer = setTimeout(() => { sub?.[Symbol.dispose](); reso…`.

*Source: [memory.ts:609–621](../../../../packages/vibestack/src/memory.ts#L609-L621)*

### `tryAdmitLock(dir)`

*Takes `dir` (`string`); returns `(() => void) | undefined`.*

- Calls `fs.mkdirSync(dir, { recursive: true })`.
- Calls `path.join(dir, ".admit.lock")` (as `lockFile`).
- Calls `fs.statSync(lockFile, { throwIfNoEntry: false })` (as `held`).
- If `held` and `Date.now() - held.mtimeMs` exceeds `ADMIT_LOCK_STALE_MS`, calls `fs.rmSync(lockFile, { force: true })`.
- Calls `tryLock(lockFile)` — Take `file` as a lock held by this process, taking over one whose holder has ended; returns what releases it, or the holder's process id when a running process holds it. (as `taken`).
- Returns `typeof taken === "function" ? taken : undefined`.

*Source: [memory.ts:623–630](../../../../packages/vibestack/src/memory.ts#L623-L630)*

### `sleepBrief(ms)`

*Takes `ms` (`number`).*

Calls `Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)`.

*Source: [memory.ts:632–634](../../../../packages/vibestack/src/memory.ts#L632-L634)*

### `writePeakLocked(peaksFile, key, peak)`

*Takes `peaksFile` (`string`), `key` (`string`), and `peak` (`number`).*

- Calls `fs.mkdirSync(path.dirname(peaksFile), { recursive: true })`.
- Sets `lockFile` to ``${peaksFile}.lock``.
- Sets `release` to `undefined`.
- **For each `delay` in `[0, 5, 10, 20, 40]`:**
  - If `delay` exceeds `0`, calls `sleepBrief(delay)`.
  - Calls `tryLock(lockFile)` — Take `file` as a lock held by this process, taking over one whose holder has ended; returns what releases it, or the holder's process id when a running process holds it. (as `taken`).
  - **If** `taken` is a function:
    - Updates `release = taken`.
    - Exits the loop.
- Returns if `release` is missing or false.
- **Runs with guaranteed cleanup:**
  - Calls `readPeaks(peaksFile)` (as `peaks`).
  - Calls `learnedAfter(peaks[key], peak)` — Pure. A program's learned peak after a run that peaked at `peak`: up at once, down a little at a time. (as `learned`).
  - Reads `delete peaks[key]`.
  - Sets `updated` to `{ ...peaks, [key]: learned }`.
  - Calls `Object.keys(updated)` (as `keys`).
  - **If** `keys.length` exceeds `MAX_PEAK_ENTRIES`:
    - **For each `staleKey` in `keys.slice(0, keys.length - MAX_PEAK_ENTRIES)`:**
      - If `staleKey` is not `key`, reads `delete updated[staleKey]`.
  - Calls `writeWhole(peaksFile, JSON.stringify(updated))` — Write a file whole or not at all: to a file of its own beside it, then renamed into place..
  **Always afterwards:** calls `release()`.

*Source: [memory.ts:637–665](../../../../packages/vibestack/src/memory.ts#L637-L665)*
