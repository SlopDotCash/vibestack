# job.ts

*Source: [packages/vibestack/src/remote/job.ts](../../../../../packages/vibestack/src/remote/job.ts) · TypeScript · rev `86fa3e796e4c`*

## Types & Contracts

- **`Lifetime`** *(type)* — How a job ends when nobody ends it. Derived from `watch`. ({ readonly kind: "result"; readonly ceilingMs: number; readonly stallMs: number } | { readonly kind: "service"; readonly orphanMs: number }) · [job.ts:25–29](../../../../../packages/vibestack/src/remote/job.ts#L25-L29)
- **`JobClock`** *(interface)* — Everything `judge` reads, from the owner's counters. (readonly `startedAt: number`, readonly `commandAt: number | null`, readonly `lastClientAt: number`, readonly `lastProgressAt: number`, readonly `confirmed: boolean`, readonly `linked: boolean`, readonly `needsClient: boolean`, readonly `listening: boolean`) · [job.ts:32–48](../../../../../packages/vibestack/src/remote/job.ts#L32-L48)
- **`StopReason`** *(type)* — `orphaned`: no client confirmed the job, or a dev server's client stayed away. `unclaimed`: it waited for a client's files with no client there. `preparing`: the box did not get to the command in PREPARE_MS. `ceiling`, `stalled`: the command ran too long, or did nothing. `listening`: a server nobody can reach. ("orphaned" | "unclaimed" | "preparing" | "ceiling" | "stalled" | "listening") · [job.ts:55](../../../../../packages/vibestack/src/remote/job.ts#L55)
- **`Verdict`** *(type)* — { readonly kind: "go" } | { readonly kind: "stop"; readonly reason: StopReason } · [job.ts:56](../../../../../packages/vibestack/src/remote/job.ts#L56)
- **`JournalEntry`** *(interface)* — readonly `n: number`, readonly `line: string` · [job.ts:91](../../../../../packages/vibestack/src/remote/job.ts#L91)
- **`Journal`** *(interface)* — The frames of one job on disk, numbered as on the wire: the only replay store. Output frames beyond `limit` bytes are dropped from the middle, keeping the first eighth and the newest; every other frame is kept. (readonly `last: number`, `append: number`, `read: Iterable<JournalEntry>`, `trims: boolean`, `close: void`) · [job.ts:98–107](../../../../../packages/vibestack/src/remote/job.ts#L98-L107)
- **`Slot`** *(interface)* — readonly `n: number`, readonly `offset: number`, readonly `bytes: number`, readonly `output: boolean` · [job.ts:109](../../../../../packages/vibestack/src/remote/job.ts#L109)
- **`JobInfo`** *(interface)* — What a job is, fixed by its start. `client` is the client that started it. (readonly `job: JobKey`, readonly `key: string`, readonly `cwd: string`, readonly `script: string | null`, readonly `argv: readonly string[]`, readonly `tree: Sha`, readonly `kind: Lifetime["kind"]`, readonly `client: string`) · [job.ts:258–267](../../../../../packages/vibestack/src/remote/job.ts#L258-L267)
- **`JobState`** *(type)* — `info` is null until the start frame arrives. ({ readonly s: "live"; readonly startedAt: number; readonly pid: number; readonly boot: … | { readonly s: "finished"; readonly startedAt: number; readonly at: number; readonly exi…) · [job.ts:270–279](../../../../../packages/vibestack/src/remote/job.ts#L270-L279)
- **`JobListing`** *(interface)* — One line of `vibestack-remote runs`. (readonly `runId: string`, readonly `argv: readonly string[]`, readonly `script: string | null`, readonly `phase: JobPhase`, readonly `startedAt: number`, readonly `exitCode: number | null`) · [job.ts:282–289](../../../../../packages/vibestack/src/remote/job.ts#L282-L289)
- **`StopWhy`** *(type)* — Why another process signals a job's owner: to stop it, or (`moved`) to tell it a start moved its worktree to other files. ("cancelled" | "superseded" | "moved") · [job.ts:292](../../../../../packages/vibestack/src/remote/job.ts#L292)
- **`Replacing`** *(type)* — What of a start decides which older jobs it replaces. (Pick<JobInfo, "key" | "cwd" | "script" | "argv" | "tree" | "kind">) · [job.ts:425](../../../../../packages/vibestack/src/remote/job.ts#L425)
- **`WorktreeAt`** *(interface)* — What a box worktree holds: the laptop state last moved into it (`tree` is its files), the result that laptop said it had applied (`delivered`), and the jobs that took these files and run on them (`runs`). (readonly `state: Sha`, readonly `tree: Sha`, readonly `delivered: Sha | null`, readonly `runs: readonly string[]`) · [job.ts:503](../../../../../packages/vibestack/src/remote/job.ts#L503)
- **`StayedOnBy`** *(type)* — Who keeps the box on: the box itself, or only the heartbeat of a connected client. ("self" | "laptop") · [job.ts:544](../../../../../packages/vibestack/src/remote/job.ts#L544)

## Behavior

### `PREPARE_MS`

What a check may spend before its command starts: history, setup, provision, the wait for the worktree and for memory. Its `timeoutMinutes` count from the command's start.

*Returns `number`.*

Sets `PREPARE_MS` to `3 * 60 * 60_000`.

*Source: [job.ts:59](../../../../../packages/vibestack/src/remote/job.ts#L59)*

### `LISTENER_MS`

A command that is not watched, listens on a port and has no client is a server nobody can reach: it gets this long to do something, when its stall window is longer.

*Returns `number`.*

Sets `LISTENER_MS` to `10 * 60_000`.

*Source: [job.ts:61](../../../../../packages/vibestack/src/remote/job.ts#L61)*

### `stallCpuMs(stallMs)`

The CPU time a job's processes must use within its stall window to count as working: 2% of one core, so the timers of a hung process never do.

*Takes `stallMs` (`number`); returns `number`.*

Returns the result of `Math.max(1000, stallMs / 50)`.

*Source: [job.ts:63](../../../../../packages/vibestack/src/remote/job.ts#L63)*

### `stop(reason)`

*Takes `reason` (`StopReason`); returns `Verdict`.*

Returns `{ kind: "stop", reason }`.

*Source: [job.ts:66](../../../../../packages/vibestack/src/remote/job.ts#L66)*

### `judge(clock, lifetime, now)`

Pure. The whole policy for when a job is stopped without being asked.

*Takes `clock` (`JobClock`), `lifetime` (`Lifetime`), and `now` (`number`); returns `Verdict`.*

- Returns `now - clock.startedAt > LEASE_MS ? stop("orphaned") : GO` if `clock.confirmed` is missing or false.
- Returns `now - clock.lastClientAt > LEASE_MS ? stop("unclaimed") : GO` if `clock.needsClient` and `clock.linked` is missing or false.
- **Branches on `lifetime.kind`:**
  **When `"result"`:**
    - **If** `clock.commandAt` is null:
      - If `now - clock.startedAt` exceeds `PREPARE_MS`, returns the result of `stop("preparing")`.
    - **Otherwise:**
      - If `now - clock.commandAt` exceeds `lifetime.ceilingMs`, returns the result of `stop("ceiling")`.
    - Sets `idle` to `now - clock.lastProgressAt`.
    - If `idle` exceeds `lifetime.stallMs`, returns the result of `stop("stalled")`.
    - Returns `clock.commandAt !== null && clock.listening && !clock.linked && idle > LISTENER_MS ? stop…`.
  **When `"service"`:**
    - Returns `now - clock.lastClientAt > lifetime.orphanMs ? stop("orphaned") : GO`.

*Source: [job.ts:69–84](../../../../../packages/vibestack/src/remote/job.ts#L69-L84)*

### `openJournal(dir, limit?)`

Opens (or creates) the journal in `dir`; a torn last line from a crash is cut off.

*Takes `dir` (`string`) and optional `limit` (`number`); returns `Journal`.*

- Calls `path.join(dir, "journal")` (as `file`).
- Calls `fs.mkdirSync(dir, { recursive: true })`.
- Calls `index(fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "")` (as `slots`).
- Sets `end` to `() => (slots.length ? slots.at(-1)!.offset + slots.at(-1)!.bytes : 0)`.
- Calls `fs.writeFileSync(file, "", { flag: "a" })`.
- Calls `fs.truncateSync(file, end())`.
- Calls `fs.openSync(file, "a+")` (as `fd`).
- Calls `slots.reduce((sum, slot) => sum + (slot.output ? slot.bytes : 0), 0)` (as `outputBytes`).
- Sets `last` to `slots.at(-1)?.n ?? 0`.
- Sets `lineOf` to `(slot: Slot) => { const buffer = Buffer.alloc(slot.bytes); fs.readSync(fd, buffer, …`.
- Sets `trim` to `() => { const outputs = slots.filter((slot) => slot.output); const keep = new Set<S…`.
- Sets `select` to `(seen: number, tail: number | undefined) => { let first = 0; for (let hi = slots.le…`.
- **`append(frame)`:**
  - Calls `encode(frame, ++last)` (as `line`).
  - Calls `Buffer.byteLength(line)` (as `bytes`).
  - Sets `output` to `frame.t === "out" || frame.t === "err"`.
  - Calls `fs.writeSync(fd, line)`.
  - Appends `{ n: last, offset: end(), bytes, output }` to `slots`.
  - If `output` and `(outputBytes += bytes) > limit`, calls `trim()`.
  - Returns `last`.
- **`read(seen, tail)`:**
  - Calls `select(seen, tail)` (as `{ shown, skip }`).
  - **For each `slot` in `shown`:**
    - If `skip` does not contain `slot`, reads `yield { n: slot.n, line: lineOf(slot) }`.
- **`trims(seen, tail)`** — Returns `select(seen, tail).skip.size > 0`.
- **`close()`** — Calls `fs.closeSync(fd)`.

*Source: [job.ts:114–215](../../../../../packages/vibestack/src/remote/job.ts#L114-L215)*

### `index(text)`

*Takes `text` (`string`); returns `Slot[]`.*

- Sets `slots` to `[]`.
- Sets `bytesBefore` to `0`.
- **For let start = 0, newline = text…; newline >= 0; start = newline + 1, newline …:**
  - Calls `text.slice(start, newline + 1)` (as `line`).
  - Calls `FRAME_HEAD.exec(line)` (as `head`).
  - If `head` is missing or false, exits the loop.
  - Calls `Buffer.byteLength(line)` (as `bytes`).
  - Appends `{ n: Number(head[1]), offset: bytesBefore, bytes, output: h…` to `slots`.
  - Updates `bytesBefore += bytes`.
- Returns `slots`.

*Source: [job.ts:217–229](../../../../../packages/vibestack/src/remote/job.ts#L217-L229)*

### `newlines(line)`

*Takes `line` (`string`); returns `number`.*

Sets `data` to `(JSON.parse(line) as { data?: unknown }).data`, then returns `typeof data === "string" ? Buffer.from(data, "base64").toString().split("\n").length - 1 …`.

*Source: [job.ts:231–234](../../../../../packages/vibestack/src/remote/job.ts#L231-L234)*

### `bootId()`

------------------------------------------------------------- jobs on disk

- Tries to returns the result of `fs.readFileSync("/proc/sys/kernel/random/boot_id", "utf8").trim()`; if that fails, returns `""`.

*Source: [job.ts:238](../../../../../packages/vibestack/src/remote/job.ts#L238)*

### `PROC`

Calls `fs.existsSync("/proc/self/cmdline")` (as `PROC`).

*Source: [job.ts:240](../../../../../packages/vibestack/src/remote/job.ts#L240)*

### `argvOf(pid)`

The arguments a running process was started with, none when it is gone; from `ps` where there is no /proc (a test on macOS).

*Takes `pid` (`number`); returns `string[]`.*

- **If** `PROC`:
  - Tries to returns the result of `fs.readFileSync(`/proc/${pid}/cmdline`, "utf8").split("\0")`; if that fails, returns `[]`.
- Calls `spawnSync("ps", ["-o", "args=", "-p", String(pid)], { encoding: "utf8" })` (as `ps`).
- Returns `ps.status === 0 ? ps.stdout.trim().split(/\s+/) : []`.

*Source: [job.ts:243–247](../../../../../packages/vibestack/src/remote/job.ts#L243-L247)*

### `runs(pid, runId)`

Whether `pid` is a process of the run `runId`: its owner, or the relay that starts it. Another process that got the pid later is not.

*Takes `pid` (`number`) and `runId` (`string`); returns `boolean`.*

Returns the result of `argvOf(pid).includes(runId)`.

*Source: [job.ts:250](../../../../../packages/vibestack/src/remote/job.ts#L250)*

### `JOIN_FINISHED_MS`

A finished job no client took is joined by a start of the same command on the same files for this long; later that start runs anew.

*Returns `number`.*

Sets `JOIN_FINISHED_MS` to `60 * 60_000`.

*Source: [job.ts:255](../../../../../packages/vibestack/src/remote/job.ts#L255)*

### `root()`

Returns the result of `path.join(os.homedir(), ".vibestack")`.

*Source: [job.ts:295](../../../../../packages/vibestack/src/remote/job.ts#L295)*

### `runsDir()`

Returns the result of `path.join(root(), "runs")`.

*Source: [job.ts:296](../../../../../packages/vibestack/src/remote/job.ts#L296)*

### `jobDir(runId)`

*Takes `runId` (`string`).*

Returns the result of `path.join(runsDir(), runId)`.

*Source: [job.ts:297](../../../../../packages/vibestack/src/remote/job.ts#L297)*

### `byJob(job)`

*Takes `job` (`JobKey`).*

Returns the result of `path.join(runsDir(), "by-job", job)`.

*Source: [job.ts:298](../../../../../packages/vibestack/src/remote/job.ts#L298)*

### `movedMark(runId)`

*Takes `runId` (`string`).*

Returns the result of `path.join(jobDir(runId), "moved")`.

*Source: [job.ts:299](../../../../../packages/vibestack/src/remote/job.ts#L299)*

### `stoppedDir()`

Returns the result of `path.join(root(), "stopped")`.

*Source: [job.ts:300](../../../../../packages/vibestack/src/remote/job.ts#L300)*

### `writeAtomically(file, body)`

*Takes `file` (`string`) and `body` (`string`).*

Returns the result of `writeFileAtomically(file, body, { dirMode: 0o700 })`.

*Source: [job.ts:302](../../../../../packages/vibestack/src/remote/job.ts#L302)*

### `readJob(runId)`

*Takes `runId` (`string`); returns `JobState | null`.*

- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(path.join(jobDir(runId), "job.json"), "utf8"))` (as `value`).
  - Returns `value.s === "live" || value.s === "finished" ? value as JobState : null`.
  **On failure:**
    - Returns `null`.

*Source: [job.ts:304–309](../../../../../packages/vibestack/src/remote/job.ts#L304-L309)*

### `writeJob(runId, state)`

*Takes `runId` (`string`) and `state` (`JobState`).*

Calls `writeAtomically(path.join(jobDir(runId), "job.json"), JSON.stringify(state))`.

*Source: [job.ts:311–313](../../../../../packages/vibestack/src/remote/job.ts#L311-L313)*

### `OWED_MS`

A client that followed a job and left it, or lost its link, is expected back for this long: until then another client taking the exit does not forget the job, and such a client still collects it by its id.

*Returns `number`.*

Sets `OWED_MS` to `10 * 60_000`.

*Source: [job.ts:320](../../../../../packages/vibestack/src/remote/job.ts#L320)*

### `expired(state, now)`

A finished job whose exit a client took more than OWED_MS ago: nobody is owed it any more.

*Takes `state` (`JobState`) and `now` (`number`); returns `boolean`.*

Returns `state.s === "finished" && typeof state.collectedAt === "number" && now - state.collectedA…`.

*Source: [job.ts:323](../../../../../packages/vibestack/src/remote/job.ts#L323)*

### `isLive(runId, state)`

*Takes `runId` (`string`) and `state` (`JobState | null`); returns `boolean`.*

Returns `state?.s === "live" && state.boot === bootId() && runs(state.pid, runId)`.

*Source: [job.ts:325](../../../../../packages/vibestack/src/remote/job.ts#L325)*

### `onItsFiles(runId, state)`

Whether a job still stands for its key: the box worktree holds the files it started on and has held them since. A job that has not moved the worktree to its files yet stands for them until it does, and so does a live one whose start frame has not arrived: the key it was claimed for names those files.

*Takes `runId` (`string`) and `state` (`JobState`); returns `boolean`.*

Returns `false` if `fs.existsSync(movedMark(runId))`, returns `state.s === "live"` if `state.info` is missing or false, calls `worktreeAt(state.info.key)` (as `at`), and returns `at === null || at.tree === state.info.tree || (state.s === "live" && state.phase === "pre…`.

*Source: [job.ts:332–337](../../../../../packages/vibestack/src/remote/job.ts#L332-L337)*

### `findJob(job)`

The job a start with `job` joins: one that is live, or finished within JOIN_FINISHED_MS with a result no client has taken, on the files the worktree holds now. Null: start a new job. Once a client took the exit, a start runs anew: every retry is a new client, so one agent that detached and came back would otherwise be served the same result again; the clients still owed it collect it by its id.

*Takes `job` (`JobKey`); returns `{ readonly runId: string; readonly state: JobState; } | null`.*

- Sets `runId` to `undefined`.
- Tries to updates `runId = fs.readFileSync(byJob(job), "utf8")`; if that fails, returns `null`.
- Calls `readJob(runId)` (as `state`).
- Returns `{ runId, state }` if `state` and `((state.s === "finished" && (state.collectedAt ?? null) === null && Date.now() - state.at < JOIN_FINISHED_MS) || isLive(runId, sta…`.
- Calls `forgetKey(job, runId)`.
- Returns `null`.

*Source: [job.ts:345–352](../../../../../packages/vibestack/src/remote/job.ts#L345-L352)*

### `claimJob(job, runId)`

Names `runId` as the job for `job`; false when another start named one first.

*Takes `job` (`JobKey`) and `runId` (`string`); returns `boolean`.*

- Calls `byJob(job)` (as `entry`).
- Calls `fs.mkdirSync(path.dirname(entry), { recursive: true, mode: 0o700 })`.
- Sets `scratch` to ``${entry}.${process.pid}.${randomBytes(4).toString("hex")}``.
- Calls `fs.writeFileSync(scratch, runId)`.
- **Tries the following:**
  - Calls `fs.linkSync(scratch, entry)`.
  - Returns `true`.
  **If `error (error)` occurs:**
    - Returns `false` if `(error as NodeJS.ErrnoException).code` is "EEXIST".
    - Throws `error`.
  **Always afterwards:** calls `fs.rmSync(scratch, { force: true })`.

*Source: [job.ts:355–369](../../../../../packages/vibestack/src/remote/job.ts#L355-L369)*

### `forgetKey(job, runId)`

*Takes `job` (`JobKey`) and `runId` (`string`).*

- Tries to if `fs.readFileSync(byJob(job), "utf8")` is `runId`, calls `fs.rmSync(byJob(job), { force: true })`; if that fails, handles it with ``.

*Source: [job.ts:371–373](../../../../../packages/vibestack/src/remote/job.ts#L371-L373)*

### `collected(runId)`

A client took a finished job's exit: forgets the job unless other clients that followed it may still come back for it.

*Takes `runId` (`string`).*

Returns the result of `withLock(`${jobDir(runId)}.collect.lock`, () => { const state = readJob(runId); if (sta…`.

*Source: [job.ts:376–384](../../../../../packages/vibestack/src/remote/job.ts#L376-L384)*

### `forgetJob(runId)`

Removes a job and its key: a client took its result, or nobody can want it.

*Takes `runId` (`string`).*

Sets `job` to `readJob(runId)?.info?.job`, if `job`, calls `forgetKey(job, runId)`, and calls `fs.rmSync(jobDir(runId), { recursive: true, force: true })`.

*Source: [job.ts:387–391](../../../../../packages/vibestack/src/remote/job.ts#L387-L391)*

### `buryJob(runId, why)`

Forgets a job the box stopped, leaving one line for a client that comes back for it by its id.

*Takes `runId` (`string`) and `why` (`string`).*

Calls `forgetJob(runId)` — Removes a job and its key: a client took its result, or nobody can want it, then calls `writeAtomically(path.join(stoppedDir(), runId), why)`.

*Source: [job.ts:394–397](../../../../../packages/vibestack/src/remote/job.ts#L394-L397)*

### `epitaph(runId)`

Why the box stopped and forgot the job `runId`; null when it did not.

*Takes `runId` (`string`); returns `string | null`.*

- Tries to returns the result of `fs.readFileSync(path.join(stoppedDir(), runId), "utf8")`; if that fails, returns `null`.

*Source: [job.ts:400–402](../../../../../packages/vibestack/src/remote/job.ts#L400-L402)*

### `listJobs()`

*Returns `{ readonly runId: string; readonly state: JobState; }[]`.*

- Sets `names` to `undefined`.
- Tries to updates `names = fs.readdirSync(runsDir(), { withFileTypes: true }).filter((…`; if that fails, returns `[]`.
- Returns the result of `names.flatMap((runId) => { const state = readJob(runId); return state ? [{ runId, state…`.

*Source: [job.ts:404–411](../../../../../packages/vibestack/src/remote/job.ts#L404-L411)*

### `jobsOf(key)`

This worktree's live jobs and the finished ones no client has collected, oldest first.

*Takes `key` (`string`); returns `JobListing[]`.*

Returns the result of `listJobs() .filter(({ runId, state }) => state.info?.key === key && (state.s === "finis…`.

*Source: [job.ts:414–422](../../../../../packages/vibestack/src/remote/job.ts#L414-L422)*

### `sameArgv(a, b)`

*Takes `a` (`readonly string[]`) and `b` (`readonly string[]`); returns `boolean`.*

Returns `a.length === b.length && a.every((arg, i) => arg === b[i])`.

*Source: [job.ts:427](../../../../../packages/vibestack/src/remote/job.ts#L427)*

### `replaces(next, job)`

Pure. Whether the start `next` replaces the live job `job`, which has no linked client: never unless both are of one worktree, directory and kind. A check replaces the same command on other files: its result would describe files that have changed. A dev server replaces every server of its script, whatever its files and arguments: the ports and memory an abandoned one holds are the new one's.

*Takes `next` (`Replacing`) and `job` (`Replacing`); returns `boolean`.*

Returns `false` if `job.key` is not `next.key` or `job.cwd` is not `next.cwd` or `job.kind` is not `next.kind`, returns `job.script === next.script` if `next.kind` is "service" and `next.script` is not null, and returns `sameArgv(job.argv, next.argv) && (next.kind === "service" || job.tree !== next.tree)`.

*Source: [job.ts:435–439](../../../../../packages/vibestack/src/remote/job.ts#L435-L439)*

### `superseded(self, next)`

The live jobs with no linked client that the start `next`, running as `self`, replaces. A job whose worktree another start moved runs on a mix of files, which no start's tree names: the same command replaces it whatever its files.

*Takes `self` (`string`) and `next` (`Replacing`); returns `{ readonly runId: string; readonly startedAt: number; }[]`.*

Returns the result of `listJobs().flatMap(({ runId, state }) => { if (runId === self || state.s !== "live" || …`.

*Source: [job.ts:445–451](../../../../../packages/vibestack/src/remote/job.ts#L445-L451)*

### `stopJob(runId, why)`

Asks a live job's owner to stop, saying why; a finished job is forgotten. False: no such job.

*Takes `runId` (`string`) and `why` (`StopWhy`); returns `boolean`.*

- Calls `readJob(runId)` (as `state`).
- **If** `state?.s` is "finished":
  - Calls `forgetJob(runId)` — Removes a job and its key: a client took its result, or nobody can want it..
  - Returns `true`.
- Returns `false` if `!isLive(runId, state)` or `state?.s` is not "live".
- Calls `jobDir(runId)` (as `dir`).
- Returns `false` if `!fs.existsSync(dir)`.
- Calls `path.join(dir, "stop")` (as `stopFile`).
- **If** `why` is "moved":
  - Calls `(() => { try { return fs.readFileSync(stopFile, "utf8"); } catch { return ""; } })()` (as `existing`).
  - **If** `existing` is "cancelled" or `existing` is "superseded":
    - **Tries the following:**
      - Calls `process.kill(state.pid, "SIGUSR2")`.
      - Returns `true`.
      **On failure:**
        - Returns `false`.
- **Tries the following:**
  - Calls `writeAtomically(stopFile, why)`.
  **If `error (error)` occurs:**
    - Returns `false` if `(error as NodeJS.ErrnoException).code` is "ENOENT".
    - Throws `error`.
- **Tries the following:**
  - Calls `process.kill(state.pid, "SIGUSR2")`.
  - Returns `true`.
  **On failure:**
    - Returns `false`.

*Source: [job.ts:454–474](../../../../../packages/vibestack/src/remote/job.ts#L454-L474)*

### `stopWhy(runId)`

*Takes `runId` (`string`); returns `StopWhy`.*

- **Tries the following:**
  - Calls `fs.readFileSync(path.join(jobDir(runId), "stop"), "utf8")` (as `why`).
  - Returns `STOP_WHYS.find((known) => known === why) ?? "cancelled"`.
  **On failure:**
    - Returns `"cancelled"`.

*Source: [job.ts:476–481](../../../../../packages/vibestack/src/remote/job.ts#L476-L481)*

### `sweepJobs(now?)`

Forgets finished jobs nobody collected, jobs a restart ended and the lines stopped jobs left, after KEEP_MS.

*Takes optional `now` (`number`).*

- **For each `{ runId, state }` in `listJobs()`:**
  - Sets `since` to `state.at` when `state.s` is "finished", otherwise `state.startedAt`.
  - If `expired(state, now)` or `now - since` exceeds `KEEP_MS` and `state.s` is "finished" or `!isLive(runId, state)`, calls `forgetJob(runId)` — Removes a job and its key: a client took its result, or nobody can want it..
- Sets `left` to `undefined`.
- Tries to updates `left = fs.readdirSync(stoppedDir())`; if that fails, returns.
- **For each `name` in `left`:**
  - Calls `path.join(stoppedDir(), name)` (as `file`).
  - Tries to if `now - fs.statSync(file).mtimeMs` exceeds `KEEP_MS`, calls `fs.rmSync(file, { force: true })`; if that fails, handles it with ``.

*Source: [job.ts:484–495](../../../../../packages/vibestack/src/remote/job.ts#L484-L495)*

### `atFile(key)`

*Takes `key` (`string`).*

Returns the result of `path.join(root(), "state", key, "at.json")`.

*Source: [job.ts:505](../../../../../packages/vibestack/src/remote/job.ts#L505)*

### `worktreeAt(key)`

*Takes `key` (`string`); returns `WorktreeAt | null`.*

- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(atFile(key), "utf8"))` (as `value`).
  - Returns `typeof value.state === "string" && typeof value.tree === "string" && Array.isArray(value.…`.
  **On failure:**
    - Returns `null`.

*Source: [job.ts:507–514](../../../../../packages/vibestack/src/remote/job.ts#L507-L514)*

### `moveWorktree(key, to, runId)`

Records that the job `runId` moved the worktree `key` to `to`; call it under the worktree's lock, with the move. When these are other files than the worktree held, the jobs that ran on those lose their key, so no start joins a job whose result would describe files it did not start on, and each live check is told (`moved`): it goes on, on a mix of both, and its files are not brought back. Only a newer start of the same command stops it (`superseded`).

*Takes `key` (`string`), `to` (`Omit<WorktreeAt, "runs">`), and `runId` (`string`).*

- Calls `worktreeAt(key)` (as `before`).
- Sets `same` to `before?.tree === to.tree`.
- **For each `other` in `same ? [] : before?.runs ?? []`:**
  - Calls `readJob(other)` (as `state`).
  - If `!state?.info`, skips to the next iteration.
  - Calls `forgetKey(state.info.job, other)`.
  - If `other` is `runId`, skips to the next iteration.
  - Tries to call `fs.writeFileSync(movedMark(other), "")`; if that fails, skips to the next iteration.
  - If `state.s` is "live" and `state.info.kind` is "result", calls `stopJob(other, "moved")` — Asks a live job's owner to stop, saying why; a finished job is forgotten. False: no such job..
- Sets `riding` to `same ? before.runs.filter((other) => other !== runId && fs.existsSync(jobDir(other)…`.
- Calls `writeAtomically(atFile(key), JSON.stringify({ ...to, runs: [...riding, runId] } satisfi…`.

*Source: [job.ts:523–536](../../../../../packages/vibestack/src/remote/job.ts#L523-L536)*

### `BOAT_ON`

The states in which boat reports a sandbox on: asked by the laptop, and by the sandbox about itself.

*Returns `RegExp`.*

Sets `BOAT_ON` to `/running|ready|idle|provisioned/i`.

*Source: [job.ts:541](../../../../../packages/vibestack/src/remote/job.ts#L541)*

### `renew(stayOn, timeoutMs)`

One run of the stay-on command, stopped after `timeoutMs`: null when it worked, else why it did not.

*Takes `stayOn` (`StayOn`) and `timeoutMs` (`number`); returns `Promise<string | null>`.*

Returns `new Promise((resolve) => { const child = spawn(stayOn.argv[0]!, stayOn.argv.slice(1), { s…`.

*Source: [job.ts:547–558](../../../../../packages/vibestack/src/remote/job.ts#L547-L558)*

### `keepOn(stayOn, ended, report, timeoutMs?)`

Runs `stayOn.argv` every `everyMs` until `ended` resolves, and once more then, so the box stops `idleMs` after its last job ended. A renewal that fails, or does not answer within `timeoutMs`, is tried again after a tenth of `everyMs`, for as long as the job lives. `report` hears "laptop" and why when renewals start to fail (a connected client's heartbeat is then all that keeps the box on) and "self" when they work again. Resolves when the last renewal is over. Many owners running it at once is harmless: it sets a remaining lifetime, it does not add to one. The command runs with BOAT_NO_UPDATE=1, so boat's CLI never stops to update itself.

*Takes `stayOn` (`StayOn`), `ended`, `report` (`(by: StayedOnBy, why: string) => void`), and optional `timeoutMs` (`number`).*

Returns `new Promise((resolve) => { let over = false; let failing = false; let timer: NodeJS.Timeo…`.

*Source: [job.ts:571–593](../../../../../packages/vibestack/src/remote/job.ts#L571-L593)*
