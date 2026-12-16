# Module Specification: `memory.ts`

- **Source:** `packages/vibestack/src/memory.ts` (TypeScript, rev `039e505e9730`)
- **Coverage:** 70 explained · 2 partial · 0 opaque (72 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Level` | readonly `dir: string`, readonly `limit: number` — *Intent: A cgroup level that limits memory: its directory and the smaller of its memory.max and memory.high.* | `memory.ts:L25` |
| interface | `ProcStatus` | `ppid: number`, `rss: number`, `swap: number` | `memory.ts:L160` |
| export interface | `LeaseRecord` | readonly `owner: number`, readonly `started: string`, readonly `boot: string`, readonly `key: string`, readonly `estimate: number`, readonly `cgroup: string`, readonly `chain: readonly number[]`, readonly `since: number`, readonly `waiting?: true`, readonly `seen?: number`, readonly `pid?: number`, readonly `rss?: number`, readonly `peak?: number` — *Intent: A program admitted or asking, as every other program that asks sees it. `owner` took it, and `started` and `boot` name that process so a reused process id is not mistaken for it; `chain` is the owner and every process above it, so a lease whose program is above another's owner holds that lease within it; `cgroup` is the owner's innermost limiting cgroup. A lease `waiting` is not admitted yet, and `seen` says when it last asked. Once its program started, `pid` is that program, `rss` what its tree holds resident now, and `peak` what it held at most outside separately leased trees.* | `memory.ts:L265-L279` |
| export interface | `Asking` | readonly `estimate: number`, readonly `chain: readonly number[]`, readonly `since: number`, readonly `file: string` — *Intent: A lease asking for room: its estimate, its owner's chain, when it first asked and its file, which breaks ties in that order.* | `memory.ts:L282` |
| interface | `Domain` | readonly `levels: readonly Level[]`, readonly `leases: string`, readonly `peaks: string` | `memory.ts:L331` |
| export interface | `Lease` | `track: void`, `release: void` | `memory.ts:L444-L449` |
| interface | `Holding` | readonly `file: string`, `record: LeaseRecord`, `peak: number`, `written: number` — *Intent: A lease this process holds on a started program, with what it measured.* | `memory.ts:L454` |
| interface | `MemoryRequest` | `tryAcquire: Lease \| undefined`, `park: void`, `retry: Promise<void>` | `memory.ts:L514-L518` |

## Behaviors

### `PRIOR_BYTES` (exported value)

- **Author intent (jsdoc):** What a program no run has measured yet is expected to take at its peak.
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `PRIOR_BYTES` to `2.5 * GB`.

<details>
<summary>Details & Provenance (`memory.ts:L18`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/memory.ts:18-18` (offsets `972..1008`, hash `cfdb284f3d91`)

</details>

### `read` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.readFileSync(file, "utf8")`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`memory.ts:L28`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/memory.ts:28-28` (offsets `1312..1441`, hash `e3198037b009`)

</details>

### `writeWhole` (exported function)

- **Author intent (jsdoc):** Write a file whole or not at all: to a file of its own beside it, then renamed into place.
- **Inputs:** `file: string`, `text: string | Uint8Array`, `options?: { mode?: number }`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `fs.mkdirSync(path.dirname(file), { recursive: true })`.
2. Sets `temporary` to ``${file}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp``.
3. **Ensures cleanup afterwards** around:
   1. Calls `fs.writeFileSync(temporary, text, options?.mode !== undefined ? { mode: options.mode } …`.
   2. **If** `options?.mode !== undefined`:
      1. **Runs protected scope** with failure handling:
         1. Calls `fs.chmodSync(temporary, options.mode)`.
         **On failure** (`any exception`): handles via `undefined`.
   3. Calls `fs.renameSync(temporary, file)`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(temporary, { force: true })`.

<details>
<summary>Details & Provenance (`memory.ts:L31-L43`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/memory.ts:31-43` (offsets `1541..2151`, hash `80eb098d0df9`)

</details>

### `isPidAlive` (exported function)

- **Author intent (jsdoc):** Whether a process with id `pid` is still running (`EPERM` counts as alive: another user's live process).
- **Inputs:** `pid: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!Number.isSafeInteger(pid) || pid <= 0`:
   1. Returns `false`.
2. **Runs protected scope** with failure handling:
   1. Calls `process.kill(pid, 0)`.
   2. Returns `true`.
   **On failure** (`error (e)`):
      1. Returns `(e as NodeJS.ErrnoException).code === "EPERM"`.

<details>
<summary>Details & Provenance (`memory.ts:L46-L54`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/memory.ts:46-54` (offsets `2265..2506`, hash `1200670208c4`)

</details>

### `tryLock` (exported function)

- **Author intent (jsdoc):** Take `file` as a lock held by this process, taking over one whose holder has ended; returns what releases it, or the holder's process id when a running process holds it.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `number | (() => void)`

**Execution sequence:**
1. Sets `holderOf` to `(lock: string) => { try { return parseInt(fs.readFileSync(lock, "utf8"), 10); } cat…`.
2. Sets `releaseOwned` to `(ino?: bigint) => () => { try { if (ino !== undefined) { const cur = fs.lstatSync(f…`.
3. Sets `useOpenExcl` to `false`.
4. **Loops (for)** over `let attempt = 0; attempt < 8; attempt++`:
   1. **If** `!useOpenExcl`:
      1. Sets `tmp` to ``${file}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp``.
      2. **Runs protected scope** with failure handling:
         1. Calls `fs.writeFileSync(tmp, `${process.pid}\n`)`.
         2. Sets `ino` to `fs.lstatSync(tmp, { bigint: true }).ino`.
         3. Calls `fs.linkSync(tmp, file)`.
         4. Returns result of: Calls `releaseOwned(ino)`.
         **On failure** (`error (e)`):
            1. Sets `code` to `(e as NodeJS.ErrnoException).code`.
            2. **If** `code === "EPERM" || code === "ENOTSUP" || code === "EXDEV"`:
               1. Mutates state: useOpenExcl = true.
               2. **[Opaque expression]** `continue;` (`memory.ts:L84`).
            3. **If** `code !== "EEXIST"`:
               1. **Throws** `e`.
         **Always afterwards (finally):**
            1. Calls `fs.rmSync(tmp, { force: true })`.
      **Otherwise:**
         1. **Runs protected scope** with failure handling:
            1. Stores as `fd`: Calls `fs.openSync(file, fs.constants.O_CREAT | fs.constants.O_EXCL | fs.constants.O_WRONLY, 0…`.
            2. Sets `ino` to `undefined`.
            3. **Ensures cleanup afterwards** around:
               1. Calls `fs.writeSync(fd, `${process.pid}\n`)`.
               2. Mutates state: ino = fs.fstatSync(fd, { bigint: true }).ino.
               **Always afterwards (finally):**
                  1. Calls `fs.closeSync(fd)`.
            4. Returns result of: Calls `releaseOwned(ino)`.
            **On failure** (`error (e)`):
               1. **If** `(e as NodeJS.ErrnoException).code !== "EEXIST"`:
                  1. **Throws** `e`.
   2. Stores as `holder`: Calls `holderOf(file)`.
   3. **If** `isPidAlive(holder)`:
      1. Returns `holder`.
   4. **If** `Number.isNaN(holder)`:
      1. Stores as `stat`: Calls `fs.lstatSync(file, { throwIfNoEntry: false })`.
      2. **If** `!stat`:
         1. **[Opaque expression]** `continue;` (`memory.ts:L109`).
      3. **If** `Date.now() - stat.mtimeMs < 2000`:
         1. Returns `process.pid`.
   5. Sets `stale` to ``${file}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.stale``.
   6. **Runs protected scope** with failure handling:
      1. Calls `fs.renameSync(file, stale)`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`memory.ts:L113`).
   7. Stores as `moved`: Calls `holderOf(stale)`.
   8. **If** `isPidAlive(moved)`:
      1. **Runs protected scope** with failure handling:
         1. Calls `fs.linkSync(stale, file)`.
         **On failure** (`any exception`): handles via `undefined`.
      2. Calls `fs.rmSync(stale, { force: true })`.
      3. Returns `moved`.
   9. Calls `fs.rmSync(stale, { force: true })`.
5. Stores as `finalHolder`: Calls `holderOf(file)`.
6. Returns `isPidAlive(finalHolder) ? finalHolder : -1`.

<details>
<summary>Details & Provenance (`memory.ts:L60-L124`, status: explained)</summary>

- Raw return type: `number | (() => void)`
- Source span: `packages/vibestack/src/memory.ts:60-124` (offsets `2692..5135`, hash `c7031ff8b932`)

</details>

### `stripTrailingSlash` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `dir.length > 1 ? dir.replace(/\/+$/, "") : dir`.

<details>
<summary>Details & Provenance (`memory.ts:L126`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/memory.ts:126-126` (offsets `5137..5230`, hash `8935fcdb16ff`)

</details>

### `limitedLevels` (exported function)

- **Author intent (jsdoc):** Pure. The levels of the cgroup `/proc/self/cgroup` names that limit memory, innermost first; none outside cgroup v2.
- **Inputs:** `selfCgroup: string`, `readFile: (file: string) => string | undefined`, `root: string`
- **Contract (declared/inferred):** Returns `Level[]`

**Execution sequence:**
1. Sets `relative` to `/^0::(\/.*)$/m.exec(selfCgroup)?.[1]`.
2. **If** `relative === undefined`:
   1. Returns `[]`.
3. Stores as `normRoot`: Calls `stripTrailingSlash(root)`.
4. Stores as `start`: Calls `stripTrailingSlash(path.join(normRoot, relative))`.
5. Sets `levels` to `[]`.
6. **Loops (for)** over `let dir = start; dir === normRoot || dir.start…; dir = path.dirname(dir)`:
   1. Stores as `limit`: Calls `limitOf(dir, readFile)`. *(callee intent: Pure. The smaller of a cgroup's memory.max and memory.high, or none where both are "max" or missing.)*
   2. **If** `limit !== undefined`:
      1. Calls `levels.push({ dir, limit })`.
   3. **If** `dir === normRoot`:
      1. **[Opaque expression]** `break;` (`memory.ts:L138`).
7. Returns `levels`.

<details>
<summary>Details & Provenance (`memory.ts:L129-L141`, status: explained)</summary>

- Raw return type: `Level[]`
- Source span: `packages/vibestack/src/memory.ts:129-141` (offsets `5356..6013`, hash `50c40298ee38`)

</details>

### `limitOf` (exported function)

- **Author intent (jsdoc):** Pure. The smaller of a cgroup's memory.max and memory.high, or none where both are "max" or missing.
- **Inputs:** `dir: string`, `readFile: (file: string) => string | undefined`
- **Contract (declared/inferred):** Returns `number | undefined`

**Execution sequence:**
1. Stores as `limits`: Calls `["memory.max", "memory.high"].map((name) => Number(readFile(path.join(dir, name))?.trim…`.
2. Returns `limits.length ? Math.min(...limits) : undefined`.

<details>
<summary>Details & Provenance (`memory.ts:L144-L147`, status: explained)</summary>

- Raw return type: `number | undefined`
- Source span: `packages/vibestack/src/memory.ts:144-147` (offsets `6123..6423`, hash `dade8603168d`)

</details>

### `estimateFor` (exported function)

- **Author intent (jsdoc):** Pure. What a program that peaked at `peaks` before is expected to take: a fifth more, never past the limit; the prior when it never ran.
- **Inputs:** `learned: number | undefined`, `limit: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `Math.min(limit, learned === undefined ? PRIOR_BYTES : learned * 1.2)`.

<details>
<summary>Details & Provenance (`memory.ts:L151-L153`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/memory.ts:151-153` (offsets `6570..6732`, hash `d7ec036d7800`)

</details>

### `learnedAfter` (exported function)

- **Author intent (jsdoc):** Pure. A program's learned peak after a run that peaked at `peak`: up at once, down a little at a time.
- **Inputs:** `previous: number | undefined`, `peak: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `Math.round(Math.max(peak, (previous ?? 0) * 0.85))`.

<details>
<summary>Details & Provenance (`memory.ts:L156-L158`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/memory.ts:156-158` (offsets `6844..6989`, hash `b93192337785`)

</details>

### `parseProcStatus` (exported function)

- **Author intent (jsdoc):** Pure. Parse the parent PID, resident bytes and swapped bytes from `/proc/<pid>/status`.
- **Inputs:** `status: string`
- **Contract (declared/inferred):** Returns `ProcStatus | undefined`

**Execution sequence:**
1. Stores as `ppidMatch`: Calls `/^PPid:\s+(\d+)/m.exec(status)`.
2. **If** `!ppidMatch`:
   1. Returns `undefined`.
3. Sets `rss` to `Number(/^VmRSS:\s+(\d+)\s+kB/m.exec(status)?.[1] ?? 0) * 1024`.
4. Sets `swap` to `Number(/^VmSwap:\s+(\d+)\s+kB/m.exec(status)?.[1] ?? 0) * 1024`.
5. Returns `{ ppid: Number(ppidMatch[1]), rss, swap }`.

<details>
<summary>Details & Provenance (`memory.ts:L163-L169`, status: explained)</summary>

- Raw return type: `ProcStatus | undefined`
- Source span: `packages/vibestack/src/memory.ts:163-169` (offsets `7152..7523`, hash `4661170edb5e`)

</details>

### `processTable` (function)

- **Author intent (jsdoc):** Every process's parent and memory, from /proc.
- **Contract (declared/inferred):** Returns `Map<number, ProcStatus>`

**Execution sequence:**
1. Sets `table` to `new Map<number, ProcStatus>()`.
2. Sets `names` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: names = fs.readdirSync("/proc").
   **On failure** (`any exception`):
      1. Returns `table`.
4. **Loops (for-of)** over `const name of names`:
   1. **If** `!/^\d+$/.test(name)`:
      1. **[Opaque expression]** `continue;` (`memory.ts:L177`).
   2. Stores as `parsed`: Calls `parseProcStatus(read(`/proc/${name}/status`) ?? "")`. *(callee intent: Pure. Parse the parent PID, resident bytes and swapped bytes from `/proc/<pid>/status`.)*
   3. **If** `parsed`:
      1. Mutates state: Stores `Number(name)` → `parsed` in `table`.
5. Returns `table`.

<details>
<summary>Details & Provenance (`memory.ts:L172-L182`, status: explained)</summary>

- Raw return type: `Map<number, ProcStatus>`
- Source span: `packages/vibestack/src/memory.ts:172-182` (offsets `7579..7978`, hash `a00e804e6241`)

</details>

### `sumTree` (function)

- **Author intent (jsdoc):** Pure. Resident bytes for admission, and the task's resident and swapped bytes for peak learning, from one sample.
- **Inputs:** `pid: number`, `leased: ReadonlySet<number>`, `visit: (pid: number) => { rss: number; swap: number; c…`
- **Contract (declared/inferred):** Returns `{ resident: number; own: number; }`

**Execution sequence:**
1. Sets `resident` to `0`.
2. Sets `own` to `0`.
3. Sets `visited` to `new Set<number>()`.
4. Sets `pending` to `[{ pid, own: true }]`.
5. **Loops (for)** over `let next = pending.pop(); next !== undefined; next = pending.pop()`:
   1. **If** `visited.has(next.pid)`:
      1. **[Opaque expression]** `continue;` (`memory.ts:L191`).
   2. Calls `visited.add(next.pid)`.
   3. Stores as `{ rss, swap, children }`: Calls `visit(next.pid)`.
   4. Mutates state: resident += rss.
   5. **If** `next.own`:
      1. Mutates state: own += rss + swap.
   6. **Loops (for-of)** over `const child of children`:
      1. Calls `pending.push({ pid: child, own: next.own && !leased.has(child) })`.
6. Returns `{ resident, own }`.

<details>
<summary>Details & Provenance (`memory.ts:L185-L199`, status: explained)</summary>

- Raw return type: `{ resident: number; own: number; }`
- Source span: `packages/vibestack/src/memory.ts:185-199` (offsets `8101..8748`, hash `d83e23afccdd`)

</details>

### `treeMemory` (exported function)

- **Author intent (jsdoc):** Pure. The memory of `pid` and everything under it.
- **Inputs:** `pid: number`, `table: ReadonlyMap<number, ProcStatus>`, `leased: ReadonlySet<number>`
- **Contract (declared/inferred):** Returns `{ resident: number; own: number; }`

**Execution sequence:**
1. Sets `children` to `new Map<number, number[]>()`.
2. **Loops (for-of)** over `const [child, info] of table`:
   1. Stores as `list`: Calls `children.get(info.ppid)`.
   2. **If** `list`:
      1. Calls `list.push(child)`.
      **Otherwise:**
         1. Mutates state: Stores `info.ppid` → `[child]` in `children`.
3. Returns result of: Calls `sumTree(pid, leased, (next) => { const status = table.get(next); return { rss: status?.…`. *(callee intent: Pure. Resident bytes for admission, and the task's resident and swapped bytes for peak learning, from one sample.)*

<details>
<summary>Details & Provenance (`memory.ts:L202-L213`, status: explained)</summary>

- Raw return type: `{ resident: number; own: number; }`
- Source span: `packages/vibestack/src/memory.ts:202-213` (offsets `8808..9311`, hash `3c62814ca427`)

</details>

### `subtreeMemory` (exported function)

- **Author intent (jsdoc):** Pure. The memory of `pid` and everything under it, read only along its tree: each process's children from `/proc/<pid>/task/<tid>/children`.
- **Inputs:** `pid: number`, `readFile: (file: string) => string | undefined`, `list: (dir: string) => string[] | undefined`, `leased: ReadonlySet<number>`
- **Contract (declared/inferred):** Returns `{ resident: number; own: number; }`

**Execution sequence:**
1. Returns result of: Calls `sumTree(pid, leased, (next) => { const status = parseProcStatus(readFile(`/proc/${next}…`. *(callee intent: Pure. Resident bytes for admission, and the task's resident and swapped bytes for peak learning, from one sample.)*

<details>
<summary>Details & Provenance (`memory.ts:L219-L227`, status: explained)</summary>

- Raw return type: `{ resident: number; own: number; }`
- Source span: `packages/vibestack/src/memory.ts:219-227` (offsets `9468..10064`, hash `51fd5995ab8b`)

</details>

### `listDir` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.readdirSync(dir)`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`memory.ts:L229`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/memory.ts:229-229` (offsets `10066..10189`, hash `c1e241366978`)

</details>

### `measureTree` (function)

- **Author intent (jsdoc):** What `pid`'s tree holds now.
- **Inputs:** `pid: number`, `leased: ReadonlySet<number>`
- **Contract (declared/inferred):** Returns `{ resident: number; own: number; }`

**Execution sequence:**
1. Returns `LISTS_CHILDREN ? subtreeMemory(pid, read, listDir, leased) : treeMemory(pid, processTable…`.

<details>
<summary>Details & Provenance (`memory.ts:L235-L236`, status: explained)</summary>

- Raw return type: `{ resident: number; own: number; }`
- Source span: `packages/vibestack/src/memory.ts:235-236` (offsets `10465..10634`, hash `889f0bf70df5`)

</details>

### `startTimeOf` (exported function)

- **Author intent (jsdoc):** Pure. A process's start time, in clock ticks since boot, from its `/proc/<pid>/stat`; with the boot, it names one process for good.
- **Inputs:** `stat: string | undefined`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!stat`:
   1. Returns `undefined`.
2. Returns `stat.slice(stat.lastIndexOf(")") + 2).split(" ")[19]`.

<details>
<summary>Details & Provenance (`memory.ts:L239-L242`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/memory.ts:239-242` (offsets `10775..10946`, hash `3e5903ea30d3`)

</details>

### `chainOf` (function)

- **Author intent (jsdoc):** The process and every process above it.
- **Inputs:** `pid: number`
- **Contract (declared/inferred):** Returns `number[]`

**Execution sequence:**
1. Sets `chain` to `[]`.
2. **Loops (for)** over `let at = pid, hops = 0; at > 0 && hops < 512; hops++`:
   1. Calls `chain.push(at)`.
   2. Sets `parent` to `parseProcStatus(read(`/proc/${at}/status`) ?? "")?.ppid`.
   3. **If** `!parent`:
      1. **[Opaque expression]** `break;` (`memory.ts:L250`).
   4. Mutates state: at = parent.
3. Returns `chain`.

<details>
<summary>Details & Provenance (`memory.ts:L245-L254`, status: explained)</summary>

- Raw return type: `number[]`
- Source span: `packages/vibestack/src/memory.ts:245-254` (offsets `10995..11288`, hash `fb19146bfa0f`)

</details>

### `BOOT` (value)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `BOOT`: Calls `(read("/proc/sys/kernel/random/boot_id") ?? "").trim()`.

<details>
<summary>Details & Provenance (`memory.ts:L256`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/memory.ts:256-256` (offsets `11290..11358`, hash `2ccae25f33b7`)

</details>

### `STALE_WAITER_MS` (exported value)

- **Author intent (jsdoc):** A waiting lease that has not asked again for this long has stopped asking: its owner is stuck or about to end.
- **Contract (declared/inferred):** Returns `10000`

**Execution sequence:**
1. Sets `STALE_WAITER_MS` to `10_000`.

<details>
<summary>Details & Provenance (`memory.ts:L285`, status: explained)</summary>

- Raw return type: `10000`
- Source span: `packages/vibestack/src/memory.ts:285-285` (offsets `12741..12779`, hash `047885693248`)

</details>

### `marginAt` (exported function)

- **Author intent (jsdoc):** Pure. The margin kept free at a level: a twentieth of its limit, at least half a gigabyte.
- **Inputs:** `limit: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `Math.max(512 * 1024 ** 2, limit * 0.05)`.

<details>
<summary>Details & Provenance (`memory.ts:L288`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/memory.ts:288-288` (offsets `12879..12962`, hash `e820c374d65b`)

</details>

### `admitsNow` (exported function)

- **Author intent (jsdoc):** Pure. Whether `me` may start now, beside `leases` (mine among them or not), given what each of my limiting cgroup levels has left (`room`, innermost first). A lease whose program holds another lease within its tree (a turbo task whose `vibestack check` asks for each program) is accounted by those leases, the finer ones, and one whose only leases within wait is not growing. A lease above me is mine to be within. Every other admitted lease is expected to grow by what it was estimated beyond what its tree holds. Programs ask in turn, level by level. A program inside admitted ones (a test's own run inside a turbo task) asks before every program that is not, since what is admitted cannot finish without it; among each kind the one that asked first goes first. At a level where nothing admitted runs and no one is ahead of me, I fit, whatever I am expected to take, so a program that never fits still runs once it is alone. At every other level the room left must cover me, what the leases there may still grow by, the first program ahead of me there inside admitted ones and the first that is not (so a large program is not passed over forever), and the margin. Another run's leases count only at the levels it shares with mine, such as the slice every run on a box sits in.
- **Inputs:** `me: Asking`, `leases: readonly (LeaseRecord & { file: string })[]`, `levels: readonly (Level & { room: number })[]`, `now: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `others`: Calls `leases.filter((lease) => lease.file !== me.file && !(lease.pid !== undefined && me.chai…`.
2. Sets `within` to `(outer: LeaseRecord & { file: string }) => outer.pid !== undefined && leases.some((…`.
3. Stores as `running`: Calls `others.filter((lease) => !lease.waiting && !within(lease))`.
4. Sets `admitted` to `new Set(leases.flatMap((lease) => (!lease.waiting && lease.pid !== undefined ? [lea…`.
5. Sets `inside` to `(asking: Asking) => asking.chain.some((pid) => admitted.has(pid))`.
6. Sets `turn` to `(a: Asking, b: Asking) => Number(inside(b)) - Number(inside(a)) || a.since - b.sinc…`.
7. Stores as `ahead`: Calls `others .filter((lease) => lease.waiting && now - (lease.seen ?? lease.since) < STALE_WA…`.
8. Sets `under` to `(lease: LeaseRecord, level: Level) => lease.cgroup === level.dir || lease.cgroup.st…`.
9. Returns result of: Calls `levels.every((level) => { const there = running.filter((lease) => under(lease, level));…`.

<details>
<summary>Details & Provenance (`memory.ts:L306-L326`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/memory.ts:306-326` (offsets `14293..16044`, hash `12d9c7378ac2`)

</details>

### `pollDelay` (exported function)

- **Author intent (jsdoc):** Pure. How long a waiting lease sleeps before asking again: longer the more wait, so many waiters do not crowd /proc and the lease files.
- **Inputs:** `waiting: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `Math.min(5_000, 500 + 50 * waiting)`.

<details>
<summary>Details & Provenance (`memory.ts:L329`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/memory.ts:329-329` (offsets `16190..16272`, hash `dd284420fc09`)

</details>

### `MEMORY_DIR` (exported value)

- **Author intent (jsdoc):** The variable that says where learned peaks and leases are kept, which a turbo task's preload sets from its address.
- **Contract (declared/inferred):** Returns `"VIBESTACK_MEMORY_DIR"`

**Execution sequence:**
1. Sets `MEMORY_DIR` to `"VIBESTACK_MEMORY_DIR"`.

<details>
<summary>Details & Provenance (`memory.ts:L334`, status: explained)</summary>

- Raw return type: `"VIBESTACK_MEMORY_DIR"`
- Source span: `packages/vibestack/src/memory.ts:334-334` (offsets `16502..16551`, hash `61c5c63358b5`)

</details>

### `memoryDir` (exported function)

- **Author intent (jsdoc):** Where learned peaks and leases are kept: `VIBESTACK_MEMORY_DIR`, or vibestack's part of the cache.
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `process.env[MEMORY_DIR] || path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir()…`.

<details>
<summary>Details & Provenance (`memory.ts:L337-L338`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/memory.ts:337-338` (offsets `16659..16825`, hash `8847d0cf9aa6`)

</details>

### `domain` (function)

- **Contract (declared/inferred):** Returns `Domain | null`

**Execution sequence:**
1. **If** `cachedDomain !== undefined`:
   1. Returns `cachedDomain`.
2. Sets `levels` to `process.platform === "linux" ? limitedLevels(read("/proc/self/cgroup") ?? "", read)…`.
3. **If** `!levels.length`:
   1. Returns `cachedDomain = null`.
4. Stores as `base`: Calls `memoryDir()`. *(callee intent: Where learned peaks and leases are kept: `VIBESTACK_MEMORY_DIR`, or vibestack's part of the cache.)*
5. Sets `boot` to ``boot-${createHash("sha256").update(BOOT).digest("hex").slice(0, 12)}``.
6. **Loops (for-of)** over `const name of listDir(path.join(base, "leases")) ?? []`:
   1. Stores as `dir`: Calls `path.join(base, "leases", name)`.
   2. **If** `name !== boot && Date.now() - (fs.statSync(dir, { throwIfNoEntry: false })?.mti…`:
      1. Calls `fs.rmSync(dir, { recursive: true, force: true })`.
7. Sets `namespace` to `""`.
8. **Runs protected scope** with failure handling:
   1. Mutates state: namespace = fs.readlinkSync("/proc/self/ns/pid").
   **On failure** (`any exception`): handles via `undefined`.
9. Stores as `outermost`: Calls `createHash("sha256").update(`${levels.at(-1)!.dir}\0${namespace}`).digest("hex").slice(…`.
10. Returns `cachedDomain = { levels, leases: path.join(base, "leases", boot, outermost), peaks: path.…`.

<details>
<summary>Details & Provenance (`memory.ts:L341-L358`, status: explained)</summary>

- Raw return type: `Domain | null`
- Source span: `packages/vibestack/src/memory.ts:341-358` (offsets `16872..18217`, hash `69c8a77810ca`)

</details>

### `levelNow` (function)

- **Author intent (jsdoc):** A level as it is now: its limit, which a box raises as other runs end, and what it has left below it.
- **Inputs:** `level: Level`
- **Contract (declared/inferred):** Returns `Level & { room: number; }`

**Execution sequence:**
1. Sets `limit` to `limitOf(level.dir, read) ?? level.limit`.
2. Stores as `current`: Calls `Number(read(path.join(level.dir, "memory.current"))?.trim())`.
3. Returns `{ dir: level.dir, limit, room: Number.isFinite(current) ? limit - workingSet(current, rea…`.

<details>
<summary>Details & Provenance (`memory.ts:L361-L365`, status: explained)</summary>

- Raw return type: `Level & { room: number; }`
- Source span: `packages/vibestack/src/memory.ts:361-365` (offsets `18328..18681`, hash `814b4dd49d22`)

</details>

### `holds` (function)

- **Author intent (jsdoc):** Whether the process a lease names is the one that took it.
- **Inputs:** `record: LeaseRecord`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `record.boot === BOOT && record.started !== undefined && startTimeOf(read(`/proc/${record.…`.

<details>
<summary>Details & Provenance (`memory.ts:L368-L369`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/memory.ts:368-369` (offsets `18749..18913`, hash `2c107fe9db66`)

</details>

### `liveLeases` (function)

- **Author intent (jsdoc):** The leases whose owners still run; those of ended owners are removed, and the peak their program reached is learned.
- **Inputs:** `where: Domain`
- **Contract (declared/inferred):** Returns `(LeaseRecord & { file: string; })[]`

**Execution sequence:**
1. Returns result of: Calls `(listDir(where.leases) ?? []).filter((name) => name.endsWith(".json")).flatMap((name) =…`.

<details>
<summary>Details & Provenance (`memory.ts:L372-L383`, status: explained)</summary>

- Raw return type: `(LeaseRecord & { file: string; })[]`
- Source span: `packages/vibestack/src/memory.ts:372-383` (offsets `19039..19815`, hash `61507c35cdf3`)

</details>

### `memoryLimited` (exported function)

- **Author intent (jsdoc):** Whether something limits this process's memory, so leases are taken at all.
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `domain() !== null`.

<details>
<summary>Details & Provenance (`memory.ts:L386`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/memory.ts:386-386` (offsets `19900..19962`, hash `9206c584136b`)

</details>

### `withPreload` (exported function)

- **Author intent (jsdoc):** Pure. The environment a turbo run's tasks start with where memory is limited: `preload` imported into each task's first Node process.
- **Inputs:** `env: NodeJS.ProcessEnv`, `preload: string`
- **Contract (declared/inferred):** Returns `NodeJS.ProcessEnv`

**Execution sequence:**
1. Returns `{ ...env, NODE_OPTIONS: [env.NODE_OPTIONS, `--import=${preload}`].filter(Boolean).join(" …`.

<details>
<summary>Details & Provenance (`memory.ts:L389-L391`, status: explained)</summary>

- Raw return type: `NodeJS.ProcessEnv`
- Source span: `packages/vibestack/src/memory.ts:389-391` (offsets `20105..20300`, hash `d29024e2bfaf`)

</details>

### `withoutPreload` (exported function)

- **Author intent (jsdoc):** Pure. `NODE_OPTIONS` without the import of the module at `url`, so the processes a task starts do not load it again.
- **Inputs:** `options: string | undefined`, `url: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `path` to `(specifier: string) => { try { return new URL(specifier).pathname; } catch { return…`.
2. Stores as `kept`: Calls `(options ?? "").replace(/(^|\s+)--import=(\S+)(?=\s|$)/g, (whole, _space: string, speci…`.
3. Returns `kept || undefined`.

<details>
<summary>Details & Provenance (`memory.ts:L394-L399`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/memory.ts:394-399` (offsets `20426..20943`, hash `8bf311b57557`)

</details>

### `keyWord` (function)

- **Author intent (jsdoc):** Pure. A word of a key: a script, subcommand or file name, and nothing else (inline code, a message), which would make every run's key new.
- **Inputs:** `word: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `/^[\w@.:+/-]{1,80}$/.test(word) ? word : ""`.

<details>
<summary>Details & Provenance (`memory.ts:L405`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/memory.ts:405-405` (offsets `21235..21315`, hash `abd0dcf9b297`)

</details>

### `placeOf` (exported function)

- **Author intent (jsdoc):** Pure. Where `dir` is: the repository it belongs to, named by its main checkout so that every worktree of it is the same repository, and its path within its own checkout. Directories in no repository are one place.
- **Inputs:** `dir: string`, `readFile: (file: string) => string | undefined`, `exists: (file: string) => boolean`
- **Contract (declared/inferred):** Returns `{ repo: string; within: string; }`

**Execution sequence:**
1. **Loops (for)** over `let at = dir; ; at = path.dirname(at)`:
   1. Stores as `dotGit`: Calls `path.join(at, ".git")`.
   2. **If** `exists(dotGit)`:
      1. Stores as `gitdir`: Calls `/^gitdir:\s*(.+)$/m.exec(readFile(dotGit) ?? "")?.[1]?.trim()`.
      2. Sets `linked` to `gitdir ? path.resolve(at, gitdir) : undefined`.
      3. Sets `common` to `linked ? path.resolve(linked, readFile(path.join(linked, "commondir"))?.trim() || "…`.
      4. Sets `repo` to `common ? (path.basename(common) === ".git" ? path.dirname(common) : common) : at`.
      5. Returns `{ repo, within: path.relative(at, dir) || "." }`.
   3. **If** `path.dirname(at) === at`:
      1. Returns `{ repo: LOOSE, within: "." }`.

<details>
<summary>Details & Provenance (`memory.ts:L411-L423`, status: explained)</summary>

- Raw return type: `{ repo: string; within: string; }`
- Source span: `packages/vibestack/src/memory.ts:411-423` (offsets `21545..22334`, hash `fb6ae0bbeeb8`)

</details>

### `placeHere` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `{ repo: string; within: string; }`

**Execution sequence:**
1. Returns `places.get(dir) ?? places.set(dir, placeOf(dir, read, fs.existsSync)).get(dir)!`.

<details>
<summary>Details & Provenance (`memory.ts:L426`, status: explained)</summary>

- Raw return type: `{ repo: string; within: string; }`
- Source span: `packages/vibestack/src/memory.ts:426-426` (offsets `22404..22519`, hash `6079dc8948f3`)

</details>

### `taskKey` (exported function)

- **Author intent (jsdoc):** Pure. The name a turbo task's memory is learned under: its place and its script, as `pnpm run <script>` there runs it.
- **Inputs:** `place: { repo: string; within: string }`, `argv: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `run`: Calls `argv.indexOf("run")`.
2. Sets `script` to `argv.slice(run < 0 ? 2 : run + 1).find((arg) => !arg.startsWith("-")) ?? ""`.
3. Returns ``${place.repo}:${place.within}#${keyWord(script)}``.

<details>
<summary>Details & Provenance (`memory.ts:L429-L433`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/memory.ts:429-433` (offsets `22647..22938`, hash `23f3a551844a`)

</details>

### `taskKeyHere` (exported function)

- **Author intent (jsdoc):** The name a turbo task running in `cwd` is learned under.
- **Inputs:** `cwd: string`, `argv: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `taskKey(placeHere(cwd), argv)`. *(callee intent: Pure. The name a turbo task's memory is learned under: its place and its script, as `pnpm run <script>` there runs it.)*

<details>
<summary>Details & Provenance (`memory.ts:L436`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/memory.ts:436-436` (offsets `23004..23103`, hash `b6d8182be670`)

</details>

### `programKey` (exported function)

- **Author intent (jsdoc):** The name a program is learned under: the place it is run for (the check's own directory by default), the program and what it is asked to do.
- **Inputs:** `tool: string`, `sub: string`, `dir: any`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `place`: Calls `placeHere(dir)`.
2. Returns result of: Calls `[`${place.repo}:${place.within}`, keyWord(tool), keyWord(sub)].filter(Boolean).join(" ")`.

<details>
<summary>Details & Provenance (`memory.ts:L439-L442`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/memory.ts:439-442` (offsets `23253..23470`, hash `f9a5435d6ebd`)

</details>

### `leasedPrograms` (function)

- **Author intent (jsdoc):** The programs admitted and tracked under leases in `dir`.
- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `ReadonlySet<number>`

**Execution sequence:**
1. Sets `programs` to `new Set<number>()`.
2. **Loops (for-of)** over `const name of listDir(dir) ?? []`:
   1. **If** `!name.endsWith(".json")`:
      1. **[Opaque expression]** `continue;` (`memory.ts:L462`).
   2. **Runs protected scope** with failure handling:
      1. Stores as `record`: Calls `JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"))`.
      2. **If** `!record?.waiting && record?.pid !== undefined && holds(record)`:
         1. Calls `programs.add(record.pid)`.
      **On failure** (`any exception`): handles via `undefined`.
3. Returns `programs`.

<details>
<summary>Details & Provenance (`memory.ts:L459-L469`, status: explained)</summary>

- Raw return type: `ReadonlySet<number>`
- Source span: `packages/vibestack/src/memory.ts:459-469` (offsets `24069..24529`, hash `5b3e10c46f8b`)

</details>

### `sample` (function)

- **Author intent (jsdoc):** Measures one program's tree, and writes what it holds where the others read it when that moved or a while passed. Its peak includes swap and excludes programs admitted under their own leases.
- **Inputs:** `holding: Holding`, `leased: ReadonlySet<number>`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `holding.record.pid === undefined`:
   1. Returns `void`.
2. Stores as `{ resident: rss, own }`: Calls `measureTree(holding.record.pid, leased)`. *(callee intent: What `pid`'s tree holds now.)*
3. Mutates state: holding.peak = Math.max(holding.peak, own).
4. Stores as `now`: Calls `Date.now()`.
5. Stores as `change`: Calls `Math.max(Math.abs(rss - (holding.record.rss ?? 0)), holding.peak - (holding.record.peak…`.
6. **If** `change < 64 * 1024 ** 2 && now - holding.written < 5_000`:
   1. Returns `void`.
7. Sets `record` to `{ ...holding.record, rss, peak: holding.peak }`.
8. **Runs protected scope** with failure handling:
   1. Calls `writeWhole(holding.file, JSON.stringify(record))`. *(callee intent: Write a file whole or not at all: to a file of its own beside it, then renamed into place.)*
   2. Mutates state: holding.record = record.
   3. Mutates state: holding.written = now.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`memory.ts:L475-L488`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/memory.ts:475-488` (offsets `24737..25407`, hash `7192cb02ac0e`)

</details>

### `sampleAll` (function)

- **Author intent (jsdoc):** Samples every lease this process holds, reading the lease files at most once.
- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `leased`: Calls `leasedPrograms(dir)`. *(callee intent: The programs admitted and tracked under leases in `dir`.)*
2. **Loops (for-of)** over `const held of holdings`:
   1. Calls `sample(held, leased)`. *(callee intent: Measures one program's tree, and writes what it holds where the others read it when that moved or a while passed. Its peak includes swap and excludes programs admitted under their own leases.)*

<details>
<summary>Details & Provenance (`memory.ts:L491-L494`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/memory.ts:491-494` (offsets `25494..25620`, hash `99dd1ac91b4a`)

</details>

### `lease` (exported function)

- **Author intent (jsdoc):** Waits until a program known as `key` may start where memory is limited, then holds its place until `release`. Resolves at once where nothing limits memory, or when `signal` aborts.
- **Inputs:** `key: string`, `signal?: AbortSignal`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Lease>`

**Execution sequence:**
1. Stores as `request`: Calls `requestMemory(key)`. *(callee intent: One place in memory admission order, advertised only while the program can start.)*
2. **Ensures cleanup afterwards** around:
   1. **Loops (while)** over `!signal?.aborted`:
      1. Stores as `held`: Calls `request.tryAcquire()`.
      2. **If** `held`:
         1. Returns `held`.
      3. Awaits `request.retry(signal)`.
   2. Returns `GRANTED`.
   **Always afterwards (finally):**
      1. Calls `request.park()`.

<details>
<summary>Details & Provenance (`memory.ts:L500-L512`, status: explained)</summary>

- Raw return type: `Promise<Lease>`
- Source span: `packages/vibestack/src/memory.ts:500-512` (offsets `25817..26145`, hash `77da04509539`)

</details>

### `requestMemory` (exported function)

- **Author intent (jsdoc):** One place in memory admission order, advertised only while the program can start.
- **Inputs:** `key: string`
- **Contract (declared/inferred):** Returns `MemoryRequest`

**Execution sequence:**
1. Stores as `where`: Calls `domain()`.
2. **If** `!where`:
   1. Returns `UNLIMITED`.
3. Sets `learned` to `readPeaks(where.peaks)[key]`.
4. Stores as `file`: Calls `path.join(where.leases, `${process.pid}-${Math.random().toString(36).slice(2, 10)}.json…`.
5. Stores as `since`: Calls `Date.now()`.
6. Stores as `chain`: Calls `chainOf(process.pid)`. *(callee intent: The process and every process above it.)*
7. Sets `record` to `{ owner: process.pid, started: startTimeOf(read(`/proc/${process.pid}/stat`)) ?? ""…`.
8. Sets `advertised` to `false`.
9. Sets `retryMs` to `ADMIT_LOCK_WAIT_MS`.
10. **Implements service methods:**
   **Method** `tryAcquire()`:
      1. Stores as `unlock`: Calls `tryAdmitLock(where.leases)`.
      2. **If** `!unlock`:
         1. Mutates state: retryMs = ADMIT_LOCK_WAIT_MS + Math.floor(Math.random() * 15).
         2. Returns `undefined`.
      3. **Ensures cleanup afterwards** around:
         1. Stores as `now`: Calls `Date.now()`.
         2. Stores as `leases`: Calls `liveLeases(where)`. *(callee intent: The leases whose owners still run; those of ended owners are removed, and the peak their program reached is learned.)*
         3. Stores as `levels`: Calls `where.levels.map(levelNow)`.
         4. Stores as `estimate`: Calls `estimateFor(learned, Math.min(...levels.map((level) => level.limit)))`. *(callee intent: Pure. What a program that peaked at `peaks` before is expected to take: a fifth more, never past the limit; the prior when it never ran.)*
         5. **If** `!admitsNow({ estimate, chain, since, file }, leases, levels, now)`:
            1. Mutates state: record = { ...record, estimate, seen: now }.
            2. Calls `writeWhole(file, JSON.stringify(record))`. *(callee intent: Write a file whole or not at all: to a file of its own beside it, then renamed into place.)*
            3. Mutates state: advertised = true.
            4. Mutates state: retryMs = pollDelay(leases.filter((other) => other.waiting).length).
            5. Returns `undefined`.
         6. Sets `{ waiting: _, seen: __, ...admitted }` to `record`.
         7. Sets `granted` to `{ ...admitted, estimate }`.
         8. Calls `writeWhole(file, JSON.stringify(granted))`. *(callee intent: Write a file whole or not at all: to a file of its own beside it, then renamed into place.)*
         9. Mutates state: advertised = false.
         10. Returns result of: Calls `holdLease(where, file, granted)`.
         **Always afterwards (finally):**
            1. Calls `unlock()`.
   **Method** `park()`:
      1. **If** `advertised`:
         1. Calls `fs.rmSync(file, { force: true })`.
      2. Mutates state: advertised = false.
   **Method** `retry(signal)`:
      1. Returns result of: Calls `sleepAbortable(retryMs, signal)`.

<details>
<summary>Details & Provenance (`memory.ts:L523-L569`, status: explained)</summary>

- Raw return type: `MemoryRequest`
- Source span: `packages/vibestack/src/memory.ts:523-569` (offsets `26456..28374`, hash `49e43bc2077d`)

</details>

### `holdLease` (function)

- **Inputs:** `where: Domain`, `file: string`, `record: LeaseRecord`
- **Contract (declared/inferred):** Returns `Lease`

**Execution sequence:**
1. Sets `holding` to `{ file, record, peak: 0, written: Date.now() }`.
2. Sets `released` to `false`.
3. **Implements service methods:**
   **Method** `track(pid)`:
      1. **If** `!pid || released`:
         1. Returns `void`.
      2. Mutates state: holding.record = { ...holding.record, pid }.
      3. Mutates state: holding.written = 0.
      4. Calls `holdings.add(holding)`.
      5. Calls `sample(holding, leasedPrograms(where.leases))`. *(callee intent: Measures one program's tree, and writes what it holds where the others read it when that moved or a while passed. Its peak includes swap and excludes programs admitted under their own leases.)*
      6. Mutates state: sampler ??= setInterval(sampleAll, SAMPLE_MS, where.leases).unref().
   **Method** `release()`:
      1. **If** `released`:
         1. Returns `void`.
      2. Mutates state: released = true.
      3. Mutates state: Removes `holding` from `holdings`.
      4. **If** `!holdings.size && sampler`:
         1. Calls `clearInterval(sampler)`.
         2. Mutates state: sampler = undefined.
      5. Calls `fs.rmSync(file, { force: true })`.
      6. **If** `!holding.peak`:
         1. Returns `void`.
      7. **Runs protected scope** with failure handling:
         1. Calls `writePeakLocked(where.peaks, record.key, holding.peak)`.
         **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`memory.ts:L571-L593`, status: explained)</summary>

- Raw return type: `Lease`
- Source span: `packages/vibestack/src/memory.ts:571-593` (offsets `28376..29256`, hash `9df3daa47043`)

</details>

### `readPeaks` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `Record<string, number>`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
   2. **If** `!parsed || typeof parsed !== "object" || Array.isArray(parsed)`:
      1. Returns `{}`.
   3. Stores as `out`: Calls `Object.create(null)`.
   4. **Loops (for-of)** over `const [k, v] of Object.entries(parsed)`:
      1. **If** `typeof v === "number" && Number.isFinite(v) && v > 0`:
         1. Mutates state: out[k] = v.
   5. Returns `out`.
   **On failure** (`any exception`):
      1. Returns result of: Calls `Object.create(null)`.

<details>
<summary>Details & Provenance (`memory.ts:L595-L607`, status: explained)</summary>

- Raw return type: `Record<string, number>`
- Source span: `packages/vibestack/src/memory.ts:595-607` (offsets `29258..29790`, hash `8c7f0700948c`)

</details>

### `sleepAbortable` (function)

- **Inputs:** `ms: number`, `signal?: AbortSignal`
- **Contract (declared/inferred):** Returns `Promise<void>`

**Execution sequence:**
1. **If** `signal?.aborted`:
   1. Returns result of: Calls `Promise.resolve()`.
2. Returns `new Promise((resolve) => { const timer = setTimeout(() => { sub?.[Symbol.dispose](); reso…`.

<details>
<summary>Details & Provenance (`memory.ts:L609-L621`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/memory.ts:609-621` (offsets `29792..30167`, hash `70ed18d4c213`)

</details>

### `tryAdmitLock` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `(() => void) | undefined`

**Execution sequence:**
1. Calls `fs.mkdirSync(dir, { recursive: true })`.
2. Stores as `lockFile`: Calls `path.join(dir, ".admit.lock")`.
3. Stores as `held`: Calls `fs.statSync(lockFile, { throwIfNoEntry: false })`.
4. **If** `held && Date.now() - held.mtimeMs > ADMIT_LOCK_STALE_MS`:
   1. Calls `fs.rmSync(lockFile, { force: true })`.
5. Stores as `taken`: Calls `tryLock(lockFile)`. *(callee intent: Take `file` as a lock held by this process, taking over one whose holder has ended; returns what releases it, or the holder's process id when a running process holds it.)*
6. Returns `typeof taken === "function" ? taken : undefined`.

<details>
<summary>Details & Provenance (`memory.ts:L623-L630`, status: explained)</summary>

- Raw return type: `(() => void) | undefined`
- Source span: `packages/vibestack/src/memory.ts:623-630` (offsets `30169..30584`, hash `b75adaca9d6f`)

</details>

### `sleepBrief` (function)

- **Inputs:** `ms: number`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)`.

<details>
<summary>Details & Provenance (`memory.ts:L632-L634`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/memory.ts:632-634` (offsets `30586..30689`, hash `b2791914b43b`)

</details>

### `writePeakLocked` (function)

- **Inputs:** `peaksFile: string`, `key: string`, `peak: number`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `fs.mkdirSync(path.dirname(peaksFile), { recursive: true })`.
2. Sets `lockFile` to ``${peaksFile}.lock``.
3. Sets `release` to `undefined`.
4. **Loops (for-of)** over `const delay of [0, 5, 10, 20, 40]`:
   1. **If** `delay > 0`:
      1. Calls `sleepBrief(delay)`.
   2. Stores as `taken`: Calls `tryLock(lockFile)`. *(callee intent: Take `file` as a lock held by this process, taking over one whose holder has ended; returns what releases it, or the holder's process id when a running process holds it.)*
   3. **If** `typeof taken === "function"`:
      1. Mutates state: release = taken.
      2. **[Opaque expression]** `break;` (`memory.ts:L646`).
5. **If** `!release`:
   1. Returns `void`.
6. **Ensures cleanup afterwards** around:
   1. Stores as `peaks`: Calls `readPeaks(peaksFile)`.
   2. Stores as `learned`: Calls `learnedAfter(peaks[key], peak)`. *(callee intent: Pure. A program's learned peak after a run that peaked at `peak`: up at once, down a little at a time.)*
   3. **[Opaque expression]** `delete peaks[key]` (`memory.ts:L653`).
   4. Sets `updated` to `{ ...peaks, [key]: learned }`.
   5. Stores as `keys`: Calls `Object.keys(updated)`.
   6. **If** `keys.length > MAX_PEAK_ENTRIES`:
      1. **Loops (for-of)** over `const staleKey of keys.slice(0, keys.length - MAX_PEAK_ENTRIES)`:
         1. **If** `staleKey !== key`:
            1. **[Opaque expression]** `delete updated[staleKey]` (`memory.ts:L658`).
   7. Calls `writeWhole(peaksFile, JSON.stringify(updated))`. *(callee intent: Write a file whole or not at all: to a file of its own beside it, then renamed into place.)*
   **Always afterwards (finally):**
      1. Calls `release()`.

<details>
<summary>Details & Provenance (`memory.ts:L637-L665`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/memory.ts:637-665` (offsets `30692..31648`, hash `8458fbf06836`)

</details>
