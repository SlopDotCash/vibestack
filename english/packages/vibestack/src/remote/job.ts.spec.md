# Module Specification: `job.ts`

- **Source:** `packages/vibestack/src/remote/job.ts` (TypeScript, rev `86fa3e796e4c`)
- **Coverage:** 66 explained · 0 partial · 0 opaque (66 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `Lifetime` | \| { readonly kind: "result"; readonly ceilingMs: number; readonly stallMs: number } /** A dev server: its value is bein… — *Intent: How a job ends when nobody ends it. Derived from `watch`.* | `job.ts:L25-L29` |
| export interface | `JobClock` | readonly `startedAt: number`, readonly `commandAt: number \| null`, readonly `lastClientAt: number`, readonly `lastProgressAt: number`, readonly `confirmed: boolean`, readonly `linked: boolean`, readonly `needsClient: boolean`, readonly `listening: boolean` — *Intent: Everything `judge` reads, from the owner's counters.* | `job.ts:L32-L48` |
| export type | `StopReason` | "orphaned" \| "unclaimed" \| "preparing" \| "ceiling" \| "stalled" \| "listening" — *Intent: `orphaned`: no client confirmed the job, or a dev server's client stayed away. `unclaimed`: it waited for a client's files with no client there. `preparing`: the box did not get to the command in PREPARE_MS. `ceiling`, `stalled`: the command ran too long, or did nothing. `listening`: a server nobody can reach.* | `job.ts:L55` |
| export type | `Verdict` | { readonly kind: "go" } \| { readonly kind: "stop"; readonly reason: StopReason } | `job.ts:L56` |
| export interface | `JournalEntry` | readonly `n: number`, readonly `line: string` | `job.ts:L91` |
| export interface | `Journal` | readonly `last: number`, `append: number`, `read: Iterable<JournalEntry>`, `trims: boolean`, `close: void` — *Intent: The frames of one job on disk, numbered as on the wire: the only replay store. Output frames beyond `limit` bytes are dropped from the middle, keeping the first eighth and the newest; every other frame is kept.* | `job.ts:L98-L107` |
| interface | `Slot` | readonly `n: number`, readonly `offset: number`, readonly `bytes: number`, readonly `output: boolean` | `job.ts:L109` |
| export interface | `JobInfo` | readonly `job: JobKey`, readonly `key: string`, readonly `cwd: string`, readonly `script: string \| null`, readonly `argv: readonly string[]`, readonly `tree: Sha`, readonly `kind: Lifetime["kind"]`, readonly `client: string` — *Intent: What a job is, fixed by its start. `client` is the client that started it.* | `job.ts:L258-L267` |
| export type | `JobState` | \| { readonly s: "live"; readonly startedAt: number; readonly pid: number; readonly boot: string; readonly phase: Exclud… — *Intent: `info` is null until the start frame arrives.* | `job.ts:L270-L279` |
| export interface | `JobListing` | readonly `runId: string`, readonly `argv: readonly string[]`, readonly `script: string \| null`, readonly `phase: JobPhase`, readonly `startedAt: number`, readonly `exitCode: number \| null` — *Intent: One line of `vibestack-remote runs`.* | `job.ts:L282-L289` |
| export type | `StopWhy` | "cancelled" \| "superseded" \| "moved" — *Intent: Why another process signals a job's owner: to stop it, or (`moved`) to tell it a start moved its worktree to other files.* | `job.ts:L292` |
| export type | `Replacing` | Pick<JobInfo, "key" \| "cwd" \| "script" \| "argv" \| "tree" \| "kind"> — *Intent: What of a start decides which older jobs it replaces.* | `job.ts:L425` |
| export interface | `WorktreeAt` | readonly `state: Sha`, readonly `tree: Sha`, readonly `delivered: Sha \| null`, readonly `runs: readonly string[]` — *Intent: What a box worktree holds: the laptop state last moved into it (`tree` is its files), the result that laptop said it had applied (`delivered`), and the jobs that took these files and run on them (`runs`).* | `job.ts:L503` |
| export type | `StayedOnBy` | "self" \| "laptop" — *Intent: Who keeps the box on: the box itself, or only the heartbeat of a connected client.* | `job.ts:L544` |

## Behaviors

### `PREPARE_MS` (exported value)

- **Author intent (jsdoc):** What a check may spend before its command starts: history, setup, provision, the wait for the worktree and for memory. Its `timeoutMinutes` count from the command's start.
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `PREPARE_MS` to `3 * 60 * 60_000`.

<details>
<summary>Details & Provenance (`job.ts:L59`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/job.ts:59-59` (offsets `3474..3516`, hash `d0108c4570d6`)

</details>

### `LISTENER_MS` (exported value)

- **Author intent (jsdoc):** A command that is not watched, listens on a port and has no client is a server nobody can reach: it gets this long to do something, when its stall window is longer.
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `LISTENER_MS` to `10 * 60_000`.

<details>
<summary>Details & Provenance (`job.ts:L61`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/job.ts:61-61` (offsets `3689..3728`, hash `7698e0b6644f`)

</details>

### `stallCpuMs` (exported function)

- **Author intent (jsdoc):** The CPU time a job's processes must use within its stall window to count as working: 2% of one core, so the timers of a hung process never do.
- **Inputs:** `stallMs: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `Math.max(1000, stallMs / 50)`.

<details>
<summary>Details & Provenance (`job.ts:L63`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/job.ts:63-63` (offsets `3879..3955`, hash `feedbc2221b4`)

</details>

### `stop` (function)

- **Inputs:** `reason: StopReason`
- **Contract (declared/inferred):** Returns `Verdict`

**Execution sequence:**
1. Returns `{ kind: "stop", reason }`.

<details>
<summary>Details & Provenance (`job.ts:L66`, status: explained)</summary>

- Raw return type: `Verdict`
- Source span: `packages/vibestack/src/remote/job.ts:66-66` (offsets `3993..4066`, hash `2523366e148e`)

</details>

### `judge` (exported function)

- **Author intent (jsdoc):** Pure. The whole policy for when a job is stopped without being asked.
- **Inputs:** `clock: JobClock`, `lifetime: Lifetime`, `now: number`
- **Contract (declared/inferred):** Returns `Verdict`

**Execution sequence:**
1. **If** `!clock.confirmed`:
   1. Returns `now - clock.startedAt > LEASE_MS ? stop("orphaned") : GO`.
2. **If** `clock.needsClient && !clock.linked`:
   1. Returns `now - clock.lastClientAt > LEASE_MS ? stop("unclaimed") : GO`.
3. **Matches** `lifetime.kind`:
   **When** `"result"`:
      1. **If** `clock.commandAt === null`:
         1. **If** `now - clock.startedAt > PREPARE_MS`:
            1. Returns result of: Calls `stop("preparing")`.
         **Otherwise:**
            1. **If** `now - clock.commandAt > lifetime.ceilingMs`:
               1. Returns result of: Calls `stop("ceiling")`.
      2. Sets `idle` to `now - clock.lastProgressAt`.
      3. **If** `idle > lifetime.stallMs`:
         1. Returns result of: Calls `stop("stalled")`.
      4. Returns `clock.commandAt !== null && clock.listening && !clock.linked && idle > LISTENER_MS ? stop…`.
   **When** `"service"`:
      1. Returns `now - clock.lastClientAt > lifetime.orphanMs ? stop("orphaned") : GO`.

<details>
<summary>Details & Provenance (`job.ts:L69-L84`, status: explained)</summary>

- Raw return type: `Verdict`
- Source span: `packages/vibestack/src/remote/job.ts:69-84` (offsets `4145..5015`, hash `974cae6fff7c`)

</details>

### `openJournal` (exported function)

- **Author intent (jsdoc):** Opens (or creates) the journal in `dir`; a torn last line from a crash is cut off.
- **Inputs:** `dir: string`, `limit: number`
- **Contract (declared/inferred):** Returns `Journal`

**Execution sequence:**
1. Stores as `file`: Calls `path.join(dir, "journal")`.
2. Calls `fs.mkdirSync(dir, { recursive: true })`.
3. Stores as `slots`: Calls `index(fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "")`.
4. Sets `end` to `() => (slots.length ? slots.at(-1)!.offset + slots.at(-1)!.bytes : 0)`.
5. Calls `fs.writeFileSync(file, "", { flag: "a" })`.
6. Calls `fs.truncateSync(file, end())`.
7. Stores as `fd`: Calls `fs.openSync(file, "a+")`.
8. Stores as `outputBytes`: Calls `slots.reduce((sum, slot) => sum + (slot.output ? slot.bytes : 0), 0)`.
9. Sets `last` to `slots.at(-1)?.n ?? 0`.
10. Sets `lineOf` to `(slot: Slot) => { const buffer = Buffer.alloc(slot.bytes); fs.readSync(fd, buffer, …`.
11. Sets `trim` to `() => { const outputs = slots.filter((slot) => slot.output); const keep = new Set<S…`.
12. Sets `select` to `(seen: number, tail: number | undefined) => { let first = 0; for (let hi = slots.le…`.
13. **Implements service methods:**
   **Method** `append(frame)`:
      1. Stores as `line`: Calls `encode(frame, ++last)`.
      2. Stores as `bytes`: Calls `Buffer.byteLength(line)`.
      3. Sets `output` to `frame.t === "out" || frame.t === "err"`.
      4. Calls `fs.writeSync(fd, line)`.
      5. Calls `slots.push({ n: last, offset: end(), bytes, output })`.
      6. **If** `output && (outputBytes += bytes) > limit`:
         1. Calls `trim()`.
      7. Returns `last`.
   **Method** `read(seen, tail)`:
      1. Stores as `{ shown, skip }`: Calls `select(seen, tail)`.
      2. **Loops (for-of)** over `const slot of shown`:
         1. **If** `!skip.has(slot)`:
            1. **[Opaque expression]** `yield { n: slot.n, line: lineOf(slot) }` (`job.ts:L210`).
   **Method** `trims(seen, tail)`:
      1. Returns `select(seen, tail).skip.size > 0`.
   **Method** `close()`:
      1. Calls `fs.closeSync(fd)`.

<details>
<summary>Details & Provenance (`job.ts:L114-L215`, status: explained)</summary>

- Raw return type: `Journal`
- Source span: `packages/vibestack/src/remote/job.ts:114-215` (offsets `6172..10044`, hash `4d9a7978983d`)

</details>

### `index` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `Slot[]`

**Execution sequence:**
1. Sets `slots` to `[]`.
2. Sets `bytesBefore` to `0`.
3. **Loops (for)** over `let start = 0, newline = text…; newline >= 0; start = newline + 1, newline …`:
   1. Stores as `line`: Calls `text.slice(start, newline + 1)`.
   2. Stores as `head`: Calls `FRAME_HEAD.exec(line)`.
   3. **If** `!head`:
      1. **[Opaque expression]** `break;` (`job.ts:L223`).
   4. Stores as `bytes`: Calls `Buffer.byteLength(line)`.
   5. Calls `slots.push({ n: Number(head[1]), offset: bytesBefore, bytes, output: head[2] === "out" …`.
   6. Mutates state: bytesBefore += bytes.
4. Returns `slots`.

<details>
<summary>Details & Provenance (`job.ts:L217-L229`, status: explained)</summary>

- Raw return type: `Slot[]`
- Source span: `packages/vibestack/src/remote/job.ts:217-229` (offsets `10046..10579`, hash `ba332a57aaa2`)

</details>

### `newlines` (function)

- **Inputs:** `line: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `data` to `(JSON.parse(line) as { data?: unknown }).data`.
2. Returns `typeof data === "string" ? Buffer.from(data, "base64").toString().split("\n").length - 1 …`.

<details>
<summary>Details & Provenance (`job.ts:L231-L234`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/job.ts:231-234` (offsets `10581..10785`, hash `83d12b3984a5`)

</details>

### `bootId` (exported function)

- **Author intent (comment):** ------------------------------------------------------------- jobs on disk
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.readFileSync("/proc/sys/kernel/random/boot_id", "utf8").trim()`.
   **On failure** (`any exception`):
      1. Returns `""`.

<details>
<summary>Details & Provenance (`job.ts:L238`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/job.ts:238-238` (offsets `10866..11001`, hash `6adb21a2b061`)

</details>

### `PROC` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `PROC`: Calls `fs.existsSync("/proc/self/cmdline")`.

<details>
<summary>Details & Provenance (`job.ts:L240`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/job.ts:240-240` (offsets `11003..11052`, hash `45ff411e26ff`)

</details>

### `argvOf` (function)

- **Author intent (jsdoc):** The arguments a running process was started with, none when it is gone; from `ps` where there is no /proc (a test on macOS).
- **Inputs:** `pid: number`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `PROC`:
   1. **Runs protected scope** with failure handling:
      1. Returns result of: Calls `fs.readFileSync(`/proc/${pid}/cmdline`, "utf8").split("\0")`.
      **On failure** (`any exception`):
         1. Returns `[]`.
2. Stores as `ps`: Calls `spawnSync("ps", ["-o", "args=", "-p", String(pid)], { encoding: "utf8" })`.
3. Returns `ps.status === 0 ? ps.stdout.trim().split(/\s+/) : []`.

<details>
<summary>Details & Provenance (`job.ts:L243-L247`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/job.ts:243-247` (offsets `11186..11492`, hash `bbc0f4d6c2c5`)

</details>

### `runs` (exported function)

- **Author intent (jsdoc):** Whether `pid` is a process of the run `runId`: its owner, or the relay that starts it. Another process that got the pid later is not.
- **Inputs:** `pid: number`, `runId: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `argvOf(pid).includes(runId)`.

<details>
<summary>Details & Provenance (`job.ts:L250`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/job.ts:250-250` (offsets `11635..11715`, hash `e4c320017c76`)

</details>

### `JOIN_FINISHED_MS` (exported value)

- **Author intent (jsdoc):** A finished job no client took is joined by a start of the same command on the same files for this long; later that start runs anew.
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `JOIN_FINISHED_MS` to `60 * 60_000`.

<details>
<summary>Details & Provenance (`job.ts:L255`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/job.ts:255-255` (offsets `11970..12014`, hash `c2cc004726b0`)

</details>

### `root` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(os.homedir(), ".vibestack")`.

<details>
<summary>Details & Provenance (`job.ts:L295`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/job.ts:295-295` (offsets `13604..13661`, hash `556c384112d2`)

</details>

### `runsDir` (exported function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(root(), "runs")`.

<details>
<summary>Details & Provenance (`job.ts:L296`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/job.ts:296-296` (offsets `13662..13717`, hash `a114ad109535`)

</details>

### `jobDir` (exported function)

- **Inputs:** `runId: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(runsDir(), runId)`.

<details>
<summary>Details & Provenance (`job.ts:L297`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/job.ts:297-297` (offsets `13718..13787`, hash `4734f1937cf7`)

</details>

### `byJob` (function)

- **Inputs:** `job: JobKey`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(runsDir(), "by-job", job)`.

<details>
<summary>Details & Provenance (`job.ts:L298`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/job.ts:298-298` (offsets `13788..13855`, hash `dbdc17ae0de2`)

</details>

### `movedMark` (function)

- **Inputs:** `runId: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(jobDir(runId), "moved")`.

<details>
<summary>Details & Provenance (`job.ts:L299`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/job.ts:299-299` (offsets `13856..13927`, hash `4b064e5450aa`)

</details>

### `stoppedDir` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(root(), "stopped")`.

<details>
<summary>Details & Provenance (`job.ts:L300`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/job.ts:300-300` (offsets `13928..13982`, hash `aa02e77cfc50`)

</details>

### `writeAtomically` (function)

- **Inputs:** `file: string`, `body: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Returns result of: Calls `writeFileAtomically(file, body, { dirMode: 0o700 })`.

<details>
<summary>Details & Provenance (`job.ts:L302`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/job.ts:302-302` (offsets `13984..14092`, hash `437180c5b17e`)

</details>

### `readJob` (exported function)

- **Inputs:** `runId: string`
- **Contract (declared/inferred):** Returns `JobState | null`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `value`: Calls `JSON.parse(fs.readFileSync(path.join(jobDir(runId), "job.json"), "utf8"))`.
   2. Returns `value.s === "live" || value.s === "finished" ? value as JobState : null`.
   **On failure** (`any exception`):
      1. Returns `null`.

<details>
<summary>Details & Provenance (`job.ts:L304-L309`, status: explained)</summary>

- Raw return type: `JobState | null`
- Source span: `packages/vibestack/src/remote/job.ts:304-309` (offsets `14094..14384`, hash `11829137975e`)

</details>

### `writeJob` (exported function)

- **Inputs:** `runId: string`, `state: JobState`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `writeAtomically(path.join(jobDir(runId), "job.json"), JSON.stringify(state))`.

<details>
<summary>Details & Provenance (`job.ts:L311-L313`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/job.ts:311-313` (offsets `14386..14526`, hash `33b7e5b992df`)

</details>

### `OWED_MS` (exported value)

- **Author intent (jsdoc):** A client that followed a job and left it, or lost its link, is expected back for this long: until then another client taking the exit does not forget the job, and such a client still collects it by its id.
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `OWED_MS` to `10 * 60_000`.

<details>
<summary>Details & Provenance (`job.ts:L320`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/job.ts:320-320` (offsets `14809..14844`, hash `66fbb9bf0e51`)

</details>

### `expired` (function)

- **Author intent (jsdoc):** A finished job whose exit a client took more than OWED_MS ago: nobody is owed it any more.
- **Inputs:** `state: JobState`, `now: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `state.s === "finished" && typeof state.collectedAt === "number" && now - state.collectedA…`.

<details>
<summary>Details & Provenance (`job.ts:L323`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/job.ts:323-323` (offsets `14944..15095`, hash `1b72b4e723f4`)

</details>

### `isLive` (exported function)

- **Inputs:** `runId: string`, `state: JobState | null`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `state?.s === "live" && state.boot === bootId() && runs(state.pid, runId)`.

<details>
<summary>Details & Provenance (`job.ts:L325`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/job.ts:325-325` (offsets `15097..15244`, hash `c1d86c1d68a2`)

</details>

### `onItsFiles` (function)

- **Author intent (jsdoc):** Whether a job still stands for its key: the box worktree holds the files it started on and has held them since. A job that has not moved the worktree to its files yet stands for them until it does, and so does a live one whose start frame has not arrived: the key it was claimed for names those files.
- **Inputs:** `runId: string`, `state: JobState`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `fs.existsSync(movedMark(runId))`:
   1. Returns `false`.
2. **If** `!state.info`:
   1. Returns `state.s === "live"`.
3. Stores as `at`: Calls `worktreeAt(state.info.key)`.
4. Returns `at === null || at.tree === state.info.tree || (state.s === "live" && state.phase === "pre…`.

<details>
<summary>Details & Provenance (`job.ts:L332-L337`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/job.ts:332-337` (offsets `15565..15905`, hash `dbf7e2571088`)

</details>

### `findJob` (exported function)

- **Author intent (jsdoc):** The job a start with `job` joins: one that is live, or finished within JOIN_FINISHED_MS with a result no client has taken, on the files the worktree holds now. Null: start a new job. Once a client took the exit, a start runs anew: every retry is a new client, so one agent that detached and came back would otherwise be served the same result again; the clients still owed it collect it by its id.
- **Inputs:** `job: JobKey`
- **Contract (declared/inferred):** Returns `{ readonly runId: string; readonly state: JobState; } | null`

**Execution sequence:**
1. Sets `runId` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: runId = fs.readFileSync(byJob(job), "utf8").
   **On failure** (`any exception`):
      1. Returns `null`.
3. Stores as `state`: Calls `readJob(runId)`.
4. **If** `state && ((state.s === "finished" && (state.collectedAt ?? null) === null && Da…`:
   1. Returns `{ runId, state }`.
5. Calls `forgetKey(job, runId)`.
6. Returns `null`.

<details>
<summary>Details & Provenance (`job.ts:L345-L352`, status: explained)</summary>

- Raw return type: `{ readonly runId: string; readonly state: JobState; } | null`
- Source span: `packages/vibestack/src/remote/job.ts:345-352` (offsets `16325..16801`, hash `aca1720576e0`)

</details>

### `claimJob` (exported function)

- **Author intent (jsdoc):** Names `runId` as the job for `job`; false when another start named one first.
- **Inputs:** `job: JobKey`, `runId: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `entry`: Calls `byJob(job)`.
2. Calls `fs.mkdirSync(path.dirname(entry), { recursive: true, mode: 0o700 })`.
3. Sets `scratch` to ``${entry}.${process.pid}.${randomBytes(4).toString("hex")}``.
4. Calls `fs.writeFileSync(scratch, runId)`.
5. **Runs protected scope** with failure handling:
   1. Calls `fs.linkSync(scratch, entry)`.
   2. Returns `true`.
   **On failure** (`error (error)`):
      1. **If** `(error as NodeJS.ErrnoException).code === "EEXIST"`:
         1. Returns `false`.
      2. **Throws** `error`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(scratch, { force: true })`.

<details>
<summary>Details & Provenance (`job.ts:L355-L369`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/job.ts:355-369` (offsets `16888..17395`, hash `58c853a11e3f`)

</details>

### `forgetKey` (function)

- **Inputs:** `job: JobKey`, `runId: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. **If** `fs.readFileSync(byJob(job), "utf8") === runId`:
      1. Calls `fs.rmSync(byJob(job), { force: true })`.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`job.ts:L371-L373`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/job.ts:371-373` (offsets `17397..17581`, hash `ff538539fbff`)

</details>

### `collected` (exported function)

- **Author intent (jsdoc):** A client took a finished job's exit: forgets the job unless other clients that followed it may still come back for it.
- **Inputs:** `runId: string`
- **Contract (declared/inferred):** Returns `Promise<void>`

**Execution sequence:**
1. Returns result of: Calls `withLock(`${jobDir(runId)}.collect.lock`, () => { const state = readJob(runId); if (sta…`.

<details>
<summary>Details & Provenance (`job.ts:L376-L384`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/job.ts:376-384` (offsets `17709..18076`, hash `1c33dae31258`)

</details>

### `forgetJob` (exported function)

- **Author intent (jsdoc):** Removes a job and its key: a client took its result, or nobody can want it.
- **Inputs:** `runId: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `job` to `readJob(runId)?.info?.job`.
2. **If** `job`:
   1. Calls `forgetKey(job, runId)`.
3. Calls `fs.rmSync(jobDir(runId), { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`job.ts:L387-L391`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/job.ts:387-391` (offsets `18161..18342`, hash `478b9397120a`)

</details>

### `buryJob` (exported function)

- **Author intent (jsdoc):** Forgets a job the box stopped, leaving one line for a client that comes back for it by its id.
- **Inputs:** `runId: string`, `why: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `forgetJob(runId)`. *(callee intent: Removes a job and its key: a client took its result, or nobody can want it.)*
2. Calls `writeAtomically(path.join(stoppedDir(), runId), why)`.

<details>
<summary>Details & Provenance (`job.ts:L394-L397`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/job.ts:394-397` (offsets `18446..18577`, hash `fe66417f3c47`)

</details>

### `epitaph` (exported function)

- **Author intent (jsdoc):** Why the box stopped and forgot the job `runId`; null when it did not.
- **Inputs:** `runId: string`
- **Contract (declared/inferred):** Returns `string | null`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.readFileSync(path.join(stoppedDir(), runId), "utf8")`.
   **On failure** (`any exception`):
      1. Returns `null`.

<details>
<summary>Details & Provenance (`job.ts:L400-L402`, status: explained)</summary>

- Raw return type: `string | null`
- Source span: `packages/vibestack/src/remote/job.ts:400-402` (offsets `18656..18810`, hash `6289b9a7ed9b`)

</details>

### `listJobs` (function)

- **Contract (declared/inferred):** Returns `{ readonly runId: string; readonly state: JobState; }[]`

**Execution sequence:**
1. Sets `names` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: names = fs.readdirSync(runsDir(), { withFileTypes: true }).filter((….
   **On failure** (`any exception`):
      1. Returns `[]`.
3. Returns result of: Calls `names.flatMap((runId) => { const state = readJob(runId); return state ? [{ runId, state…`.

<details>
<summary>Details & Provenance (`job.ts:L404-L411`, status: explained)</summary>

- Raw return type: `{ readonly runId: string; readonly state: JobState; }[]`
- Source span: `packages/vibestack/src/remote/job.ts:404-411` (offsets `18812..19218`, hash `eb0f10f6dce8`)

</details>

### `jobsOf` (exported function)

- **Author intent (jsdoc):** This worktree's live jobs and the finished ones no client has collected, oldest first.
- **Inputs:** `key: string`
- **Contract (declared/inferred):** Returns `JobListing[]`

**Execution sequence:**
1. Returns result of: Calls `listJobs() .filter(({ runId, state }) => state.info?.key === key && (state.s === "finis…`.

<details>
<summary>Details & Provenance (`job.ts:L414-L422`, status: explained)</summary>

- Raw return type: `JobListing[]`
- Source span: `packages/vibestack/src/remote/job.ts:414-422` (offsets `19314..19815`, hash `f00723f0a026`)

</details>

### `sameArgv` (function)

- **Inputs:** `a: readonly string[]`, `b: readonly string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `a.length === b.length && a.every((arg, i) => arg === b[i])`.

<details>
<summary>Details & Provenance (`job.ts:L427`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/job.ts:427-427` (offsets `19971..20095`, hash `65130dc26dac`)

</details>

### `replaces` (exported function)

- **Author intent (jsdoc):** Pure. Whether the start `next` replaces the live job `job`, which has no linked client: never unless both are of one worktree, directory and kind. A check replaces the same command on other files: its result would describe files that have changed. A dev server replaces every server of its script, whatever its files and arguments: the ports and memory an abandoned one holds are the new one's.
- **Inputs:** `next: Replacing`, `job: Replacing`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `job.key !== next.key || job.cwd !== next.cwd || job.kind !== next.kind`:
   1. Returns `false`.
2. **If** `next.kind === "service" && next.script !== null`:
   1. Returns `job.script === next.script`.
3. Returns `sameArgv(job.argv, next.argv) && (next.kind === "service" || job.tree !== next.tree)`.

<details>
<summary>Details & Provenance (`job.ts:L435-L439`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/job.ts:435-439` (offsets `20512..20859`, hash `36192814e8af`)

</details>

### `superseded` (exported function)

- **Author intent (jsdoc):** The live jobs with no linked client that the start `next`, running as `self`, replaces. A job whose worktree another start moved runs on a mix of files, which no start's tree names: the same command replaces it whatever its files.
- **Inputs:** `self: string`, `next: Replacing`
- **Contract (declared/inferred):** Returns `{ readonly runId: string; readonly startedAt: number; }[]`

**Execution sequence:**
1. Returns result of: Calls `listJobs().flatMap(({ runId, state }) => { if (runId === self || state.s !== "live" || …`.

<details>
<summary>Details & Provenance (`job.ts:L445-L451`, status: explained)</summary>

- Raw return type: `{ readonly runId: string; readonly startedAt: number; }[]`
- Source span: `packages/vibestack/src/remote/job.ts:445-451` (offsets `21106..21576`, hash `97b7297efd63`)

</details>

### `stopJob` (exported function)

- **Author intent (jsdoc):** Asks a live job's owner to stop, saying why; a finished job is forgotten. False: no such job.
- **Inputs:** `runId: string`, `why: StopWhy`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `state`: Calls `readJob(runId)`.
2. **If** `state?.s === "finished"`:
   1. Calls `forgetJob(runId)`. *(callee intent: Removes a job and its key: a client took its result, or nobody can want it.)*
   2. Returns `true`.
3. **If** `!isLive(runId, state) || state?.s !== "live"`:
   1. Returns `false`.
4. Stores as `dir`: Calls `jobDir(runId)`.
5. **If** `!fs.existsSync(dir)`:
   1. Returns `false`.
6. Stores as `stopFile`: Calls `path.join(dir, "stop")`.
7. **If** `why === "moved"`:
   1. Stores as `existing`: Calls `(() => { try { return fs.readFileSync(stopFile, "utf8"); } catch { return ""; } })()`.
   2. **If** `existing === "cancelled" || existing === "superseded"`:
      1. **Runs protected scope** with failure handling:
         1. Calls `process.kill(state.pid, "SIGUSR2")`.
         2. Returns `true`.
         **On failure** (`any exception`):
            1. Returns `false`.
8. **Runs protected scope** with failure handling:
   1. Calls `writeAtomically(stopFile, why)`.
   **On failure** (`error (error)`):
      1. **If** `(error as NodeJS.ErrnoException).code === "ENOENT"`:
         1. Returns `false`.
      2. **Throws** `error`.
9. **Runs protected scope** with failure handling:
   1. Calls `process.kill(state.pid, "SIGUSR2")`.
   2. Returns `true`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`job.ts:L454-L474`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/job.ts:454-474` (offsets `21679..22557`, hash `f098b0c6f12a`)

</details>

### `stopWhy` (exported function)

- **Inputs:** `runId: string`
- **Contract (declared/inferred):** Returns `StopWhy`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `why`: Calls `fs.readFileSync(path.join(jobDir(runId), "stop"), "utf8")`.
   2. Returns `STOP_WHYS.find((known) => known === why) ?? "cancelled"`.
   **On failure** (`any exception`):
      1. Returns `"cancelled"`.

<details>
<summary>Details & Provenance (`job.ts:L476-L481`, status: explained)</summary>

- Raw return type: `StopWhy`
- Source span: `packages/vibestack/src/remote/job.ts:476-481` (offsets `22559..22795`, hash `d1b437c7cca8`)

</details>

### `sweepJobs` (exported function)

- **Author intent (jsdoc):** Forgets finished jobs nobody collected, jobs a restart ended and the lines stopped jobs left, after KEEP_MS.
- **Inputs:** `now: number`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const { runId, state } of listJobs()`:
   1. Sets `since` to `state.s === "finished" ? state.at : state.startedAt`.
   2. **If** `expired(state, now) || (now - since > KEEP_MS && (state.s === "finished" || !is…`:
      1. Calls `forgetJob(runId)`. *(callee intent: Removes a job and its key: a client took its result, or nobody can want it.)*
2. Sets `left` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: left = fs.readdirSync(stoppedDir()).
   **On failure** (`any exception`):
      1. Returns `void`.
4. **Loops (for-of)** over `const name of left`:
   1. Stores as `file`: Calls `path.join(stoppedDir(), name)`.
   2. **Runs protected scope** with failure handling:
      1. **If** `now - fs.statSync(file).mtimeMs > KEEP_MS`:
         1. Calls `fs.rmSync(file, { force: true })`.
      **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`job.ts:L484-L495`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/job.ts:484-495` (offsets `22913..23509`, hash `12c73c177b3e`)

</details>

### `atFile` (function)

- **Inputs:** `key: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(root(), "state", key, "at.json")`.

<details>
<summary>Details & Provenance (`job.ts:L505`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/job.ts:505-505` (offsets `23956..24031`, hash `1d63b0a37ff6`)

</details>

### `worktreeAt` (exported function)

- **Inputs:** `key: string`
- **Contract (declared/inferred):** Returns `WorktreeAt | null`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `value`: Calls `JSON.parse(fs.readFileSync(atFile(key), "utf8"))`.
   2. Returns `typeof value.state === "string" && typeof value.tree === "string" && Array.isArray(value.…`.
   **On failure** (`any exception`):
      1. Returns `null`.

<details>
<summary>Details & Provenance (`job.ts:L507-L514`, status: explained)</summary>

- Raw return type: `WorktreeAt | null`
- Source span: `packages/vibestack/src/remote/job.ts:507-514` (offsets `24033..24522`, hash `64e0691eba51`)

</details>

### `moveWorktree` (exported function)

- **Author intent (jsdoc):** Records that the job `runId` moved the worktree `key` to `to`; call it under the worktree's lock, with the move. When these are other files than the worktree held, the jobs that ran on those lose their key, so no start joins a job whose result would describe files it did not start on, and each live check is told (`moved`): it goes on, on a mix of both, and its files are not brought back. Only a newer start of the same command stops it (`superseded`).
- **Inputs:** `key: string`, `to: Omit<WorktreeAt, "runs">`, `runId: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `before`: Calls `worktreeAt(key)`.
2. Sets `same` to `before?.tree === to.tree`.
3. **Loops (for-of)** over `const other of same ? [] : before?.runs ?? []`:
   1. Stores as `state`: Calls `readJob(other)`.
   2. **If** `!state?.info`:
      1. **[Opaque expression]** `continue;` (`job.ts:L528`).
   3. Calls `forgetKey(state.info.job, other)`.
   4. **If** `other === runId`:
      1. **[Opaque expression]** `continue;` (`job.ts:L530`).
   5. **Runs protected scope** with failure handling:
      1. Calls `fs.writeFileSync(movedMark(other), "")`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`job.ts:L531`).
   6. **If** `state.s === "live" && state.info.kind === "result"`:
      1. Calls `stopJob(other, "moved")`. *(callee intent: Asks a live job's owner to stop, saying why; a finished job is forgotten. False: no such job.)*
4. Sets `riding` to `same ? before.runs.filter((other) => other !== runId && fs.existsSync(jobDir(other)…`.
5. Calls `writeAtomically(atFile(key), JSON.stringify({ ...to, runs: [...riding, runId] } satisfi…`.

<details>
<summary>Details & Provenance (`job.ts:L523-L536`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/job.ts:523-536` (offsets `25002..25738`, hash `4d8799340642`)

</details>

### `BOAT_ON` (exported value)

- **Author intent (jsdoc):** The states in which boat reports a sandbox on: asked by the laptop, and by the sandbox about itself.
- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Sets `BOAT_ON` to `/running|ready|idle|provisioned/i`.

<details>
<summary>Details & Provenance (`job.ts:L541`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `packages/vibestack/src/remote/job.ts:541-541` (offsets `25925..25982`, hash `16223e93205b`)

</details>

### `renew` (function)

- **Author intent (jsdoc):** One run of the stay-on command, stopped after `timeoutMs`: null when it worked, else why it did not.
- **Inputs:** `stayOn: StayOn`, `timeoutMs: number`
- **Contract (declared/inferred):** Returns `Promise<string | null>`

**Execution sequence:**
1. Returns `new Promise((resolve) => { const child = spawn(stayOn.argv[0]!, stayOn.argv.slice(1), { s…`.

<details>
<summary>Details & Provenance (`job.ts:L547-L558`, status: explained)</summary>

- Raw return type: `Promise<string | null>`
- Source span: `packages/vibestack/src/remote/job.ts:547-558` (offsets `26227..26943`, hash `ed76109ebf92`)

</details>

### `keepOn` (exported function)

- **Author intent (jsdoc):** Runs `stayOn.argv` every `everyMs` until `ended` resolves, and once more then, so the box stops `idleMs` after its last job ended. A renewal that fails, or does not answer within `timeoutMs`, is tried again after a tenth of `everyMs`, for as long as the job lives. `report` hears "laptop" and why when renewals start to fail (a connected client's heartbeat is then all that keeps the box on) and "self" when they work again. Resolves when the last renewal is over. Many owners running it at once is harmless: it sets a remaining lifetime, it does not add to one. The command runs with BOAT_NO_UPDATE=1, so boat's CLI never stops to update itself.
- **Inputs:** `stayOn: StayOn`, `ended: Promise<void>`, `report: (by: StayedOnBy, why: string) => void`, `timeoutMs: number`
- **Contract (declared/inferred):** Returns `Promise<void>`

**Execution sequence:**
1. Returns `new Promise((resolve) => { let over = false; let failing = false; let timer: NodeJS.Timeo…`.

<details>
<summary>Details & Provenance (`job.ts:L571-L593`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/job.ts:571-593` (offsets `27627..28425`, hash `1ffe51fe0cc7`)

</details>
