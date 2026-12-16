# job.ts

*Source: [packages/vibestack/src/remote/job.ts](../../../../../packages/vibestack/src/remote/job.ts) · TypeScript · rev `86fa3e796e4c`*

## Data Shapes & Contracts

### `JobClock` *(Data Shape)* · [job.ts:32–48](../../../../../packages/vibestack/src/remote/job.ts#L32-L48)

Everything `judge` reads, from the owner's counters.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **startedAt** | number | required, read-only |
| **commandAt** | number or none | required, read-only |
| **lastClientAt** | number | required, read-only |
| **lastProgressAt** | number | required, read-only |
| **confirmed** | yes/no flag | required, read-only |
| **linked** | yes/no flag | required, read-only |
| **needsClient** | yes/no flag | required, read-only |
| **listening** | yes/no flag | required, read-only |

### `JournalEntry` *(Data Shape)* · [job.ts:91](../../../../../packages/vibestack/src/remote/job.ts#L91)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **n** | number | required, read-only |
| **line** | text | required, read-only |

### `Journal` *(Data Shape)* · [job.ts:98–107](../../../../../packages/vibestack/src/remote/job.ts#L98-L107)

The frames of one job on disk, numbered as on the wire: the only replay store. Output frames beyond `limit` bytes are dropped from the middle, keeping the first eighth and the newest; every other frame is kept.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **last** | number | required, read-only |
| **append** | number | required |
| **read** | `Iterable<JournalEntry>` | required |
| **trims** | yes/no flag | required |
| **close** | nothing | required |

### `Slot` *(Data Shape)* · [job.ts:109](../../../../../packages/vibestack/src/remote/job.ts#L109)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **n** | number | required, read-only |
| **offset** | number | required, read-only |
| **bytes** | number | required, read-only |
| **output** | yes/no flag | required, read-only |

### `JobInfo` *(Data Shape)* · [job.ts:258–267](../../../../../packages/vibestack/src/remote/job.ts#L258-L267)

What a job is, fixed by its start. `client` is the client that started it.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **job** | `JobKey` | required, read-only |
| **key** | text | required, read-only |
| **cwd** | text | required, read-only |
| **script** | text or none | required, read-only |
| **argv** | list of text | required, read-only |
| **tree** | `Sha` | required, read-only |
| **kind** | `Lifetime["kind"]` | required, read-only |
| **client** | text | required, read-only |

### `JobListing` *(Data Shape)* · [job.ts:282–289](../../../../../packages/vibestack/src/remote/job.ts#L282-L289)

One line of `vibestack-remote runs`.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **runId** | text | required, read-only |
| **argv** | list of text | required, read-only |
| **script** | text or none | required, read-only |
| **phase** | `JobPhase` | required, read-only |
| **startedAt** | number | required, read-only |
| **exitCode** | number or none | required, read-only |

### `WorktreeAt` *(Data Shape)* · [job.ts:503](../../../../../packages/vibestack/src/remote/job.ts#L503)

What a box worktree holds: the laptop state last moved into it (`tree` is its files), the result that laptop said it had applied (`delivered`), and the jobs that took these files and run on them (`runs`).

| Field | Type | Notes |
| :--- | :--- | :--- |
| **state** | `Sha` | required, read-only |
| **tree** | `Sha` | required, read-only |
| **delivered** | `Sha` or none | required, read-only |
| **runs** | list of text | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Lifetime`** | type | How a job ends when nobody ends it. Derived from `watch`. (`{ readonly kind: "result"; readonly ceilingMs: number; readonly stallMs: number } \| { readonly kind: "service"; readonly orphanMs: number }`) | [job.ts:25–29](../../../../../packages/vibestack/src/remote/job.ts#L25-L29) |
| **`StopReason`** | type | `orphaned`: no client confirmed the job, or a dev server's client stayed away. `unclaimed`: it waited for a client's files with no client there. `preparing`: the box did not get to the command in PREPARE_MS. `ceiling`, `stalled`: the command ran too long, or did nothing. `listening`: a server nobody can reach. (`"orphaned" \| "unclaimed" \| "preparing" \| "ceiling" \| "stalled" \| "listening"`) | [job.ts:55](../../../../../packages/vibestack/src/remote/job.ts#L55) |
| **`Verdict`** | type | `{ readonly kind: "go" } \| { readonly kind: "stop"; readonly reason: StopReason }` | [job.ts:56](../../../../../packages/vibestack/src/remote/job.ts#L56) |
| **`JobState`** | type | `info` is null until the start frame arrives. (`{ readonly s: "live"; readonly startedAt: number; readonly pid: number; readonly boot: … \| { readonly s: "finished"; readonly startedAt: number; readonly at: number; readonly exi…`) | [job.ts:270–279](../../../../../packages/vibestack/src/remote/job.ts#L270-L279) |
| **`StopWhy`** | type | Why another process signals a job's owner: to stop it, or (`moved`) to tell it a start moved its worktree to other files. ("cancelled", "superseded", or "moved") | [job.ts:292](../../../../../packages/vibestack/src/remote/job.ts#L292) |
| **`Replacing`** | type | What of a start decides which older jobs it replaces. (`Pick<JobInfo, "key" \| "cwd" \| "script" \| "argv" \| "tree" \| "kind">`) | [job.ts:425](../../../../../packages/vibestack/src/remote/job.ts#L425) |
| **`StayedOnBy`** | type | Who keeps the box on: the box itself, or only the heartbeat of a connected client. ("self" or "laptop") | [job.ts:544](../../../../../packages/vibestack/src/remote/job.ts#L544) |

## Behavior

### `PREPARE_MS`

What a check may spend before its command starts: history, setup, provision, the wait for the worktree and for memory. Its `timeoutMinutes` count from the command's start.

*Returns number.*

Sets the prepare milliseconds (`PREPARE_MS`) to `3 * 60 * 60_000`.

*Source: [job.ts:59](../../../../../packages/vibestack/src/remote/job.ts#L59)*

### `LISTENER_MS`

A command that is not watched, listens on a port and has no client is a server nobody can reach: it gets this long to do something, when its stall window is longer.

*Returns number.*

Sets the listener milliseconds (`LISTENER_MS`) to `10 * 60_000`.

*Source: [job.ts:61](../../../../../packages/vibestack/src/remote/job.ts#L61)*

### `stallCpuMs(stallMs)`

The CPU time a job's processes must use within its stall window to count as working: 2% of one core, so the timers of a hung process never do.

*Takes `stallMs` (number); returns number.*

Takes the larger of `1000` and `stallMs / 50`.

*Source: [job.ts:63](../../../../../packages/vibestack/src/remote/job.ts#L63)*

### `stop(reason)`

*Takes `reason` (`StopReason`); returns `Verdict`.*

Returns a `"stop"` record with `reason`.

*Source: [job.ts:66](../../../../../packages/vibestack/src/remote/job.ts#L66)*

### `judge(clock, lifetime, now)`

Pure. The whole policy for when a job is stopped without being asked.

*Takes `clock` (`JobClock`), `lifetime` (`Lifetime`), and `now` (number); returns `Verdict`.*

```mermaid
flowchart TD
    s1(["judge"])
    s2{"the clock's confirmed is missing?"}
    s1 --> s2
    s3["Return now - clock.startedAt LEASE_MS ? sto…"]
    s2 -- "Yes" --> s3
    s4{"clock.needsClient and the clock's linked is…?"}
    s2 --> s4
    s5["Return now - clock.lastClientAt LEASE_MS ? …"]
    s4 -- "Yes" --> s5
    s6["match"]
    s4 --> s6
```

- Returns whether the now minus the clock's started at exceeds `LEASE_MS ? stop("orphaned") : GO` if the clock's confirmed is missing.
- Returns whether the now minus the clock's last client at exceeds `LEASE_MS ? stop("unclaimed") : GO` if `clock.needsClient` and the clock's linked is missing.
- Branches on the lifetime's kind:
  When `"result"`:
    - When the clock's command at is not set:
      - If the now minus the clock's started at exceeds the prepare milliseconds (`PREPARE_MS`), delegates to `stop("preparing")`.
    - Otherwise:
      - If the now minus the clock's command at exceeds the lifetime's ceiling milliseconds, delegates to `stop("ceiling")`.
    - Sets the idle to the now minus the clock's last progress at.
    - If the idle exceeds the lifetime's stall milliseconds, delegates to `stop("stalled")`.
    - Returns whether the clock's command at is set and `clock.listening` and the clock's linked is missing and the idle exceeds `LISTENER_MS ? stop…`.
  When `"service"`:
    - Returns whether the now minus the clock's last client at exceeds `lifetime.orphanMs ? stop("orphaned") : GO`.

*Source: [job.ts:69–84](../../../../../packages/vibestack/src/remote/job.ts#L69-L84)*

### `openJournal(dir, limit?)`

Opens (or creates) the journal in `dir`; a torn last line from a crash is cut off.

*Takes `dir` (text) and optional `limit` (number); returns `Journal`.*

```mermaid
flowchart TD
    s1(["openJournal"])
    s2["Builds path from dir / journal"]
    s1 --> s2
    s3["Creates directory dir"]
    s2 --> s3
    s4["index(fs.existsSync(file) ? fs.readFileSync(f…"]
    s3 --> s4
    s5["Set end()"]
    s4 --> s5
    s6["Writes file file"]
    s5 --> s6
    s7["fs.truncateSync(file, end())"]
    s6 --> s7
    s8["fs.openSync(file, a+)"]
    s7 --> s8
    s9["slots.reduce((sum, slot) = sum + (slot.output…"]
    s8 --> s9
    s10["Set last"]
    s9 --> s10
    s11["Set lineOf(slot)"]
    s10 --> s11
    s12["Set trim()"]
    s11 --> s12
    s13["Set select(seen, tail)"]
    s12 --> s13
    s14["service_impl"]
    s13 --> s14
```

- Builds a temporary path alongside the destination.
- Creates directory `dir`.
- Calls `index(fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "")`.
- Helper **`end()`** — Returns `slots.length ? slots.at(-1)!.offset + slots.at(-1)!.bytes : 0`.
- Writes file `file`.
- Calls `fs.truncateSync(file, end())`.
- Calls `fs.openSync(file, "a+")`.
- Calls `slots.reduce((sum, slot) => sum + (slot.output ? slot.bytes : 0), 0)`.
- Sets the last to `slots.at(-1)?.n` (falling back to 0).
- Helper **`lineOf(slot)`:**
  - Calls `Buffer.alloc(slot.bytes)`.
  - Calls `fs.readSync(fd, buffer, 0, slot.bytes, slot.offset)`.
  - Delegates to `buffer.toString("utf8")`.
- Helper **`trim()`:**
  - Filters the slots to items where `slot.output`.
  - Sets the keep to `new Set<Slot>()`.
  - Sets the kept to 0.
  - Walks through each slot in the outputs:
    - If `kept + slot.bytes` exceeds `limit / 8`, exits the loop.
    - Updates `kept += slot.bytes`.
    - Adds the slot to the keep.
  - For let i = outputs.length - 1; i >= 0 && !keep.has(outputs[i…; i--:
    - Updates `kept += outputs[i]!.bytes`.
    - Adds `outputs[i]!` to the keep.
  - Sets the temporary to ``${file}.trim.${process.pid}.${randomBytes(4).toString("hex")}``.
  - Calls `Buffer.allocUnsafe(64 * 1024)`.
  - Sets the next slots to an empty list.
  - Sets the offset to 0.
  - Calls `fs.openSync(tmp, "w")`.
  - Tries the following:
    - Walks through each slot in the slots:
      - When `!(slot.output && !keep.has(slot))`:
        - Sets the left to its bytes.
        - Sets the read at to its offset.
        - While the left exceeds 0:
          - Takes the smaller of `left` and `copyBuf.length`.
          - Calls `fs.readSync(fd, copyBuf, 0, want, readAt)`.
          - If the got is at most 0, exits the loop.
          - Sets the wrote to 0.
          - While the wrote is below the got:
            - Updates `wrote += fs.writeSync(outFd, copyBuf, wrote, got - wrote)`.
          - Updates `readAt += got`.
          - Updates `left -= got`.
        - Appends an object containing `n`, `offset`, and `output` to the next slots.
        - Updates `offset += slot.bytes - left`.
    - Calls `fs.closeSync(outFd)`.
    - Calls `fs.renameSync(tmp, file)`.
    If `error (error)` occurs:
      - Tries to call `fs.closeSync(outFd)`; if that fails, handles it with ``.
      - Calls `fs.rmSync(tmp, { force: true })`.
      - Throws `error`.
  - Calls `fs.closeSync(fd)`.
  - Updates the fd to `fs.openSync(file, "a+")`.
  - Updates the slots to the next slots.
  - Updates the output bytes to the kept.
- Helper **`select(seen, tail)`:**
  - Sets the first to 0.
  - For let hi = slots.length; first < hi; :
    - Sets the mid to whether `(first + hi) >> 1`.
    - When `slots[mid]!.n <= seen`:
      - Updates the first to `mid + 1`.
    - Otherwise:
      - Updates the hi to the mid.
  - Calls `slots.slice(first)`.
  - Returns `{ shown, skip: new Set<Slot>() }` if the tail is missing.
  - Filters the shown to items where `slot.output`.
  - Sets the lines to 0.
  - Sets the from to the outputs' length.
  - While the from exceeds 0 and the lines is below the tail:
    - Updates `lines += newlines(lineOf(outputs[--from]!))`.
  - Returns `{ shown, skip: new Set(outputs.slice(0, from)) }`.
- **`append(frame)`:**
  - Calls `encode(frame, ++last)`.
  - Calls `Buffer.byteLength(line)`.
  - Sets the output to frame.t === "out" || frame.t === "err.
  - Calls `fs.writeSync(fd, line)`.
  - Appends `{ n: last, offset: end(), bytes, output }` to the slots.
  - If the output exists and `(outputBytes += bytes) > limit`, calls `trim()`.
  - Returns the last.
- **`read(seen, tail)`:**
  - Calls `select(seen, tail)`.
  - Walks through each slot in the shown:
    - If the skip does not contain the slot, reads `yield { n: slot.n, line: lineOf(slot) }`.
- **`trims(seen, tail)`** — Returns whether `select(seen, tail).skip.size` exceeds 0.
- **`close()`** — Calls `fs.closeSync(fd)`.

*Source: [job.ts:114–215](../../../../../packages/vibestack/src/remote/job.ts#L114-L215)*

### `index(text)`

*Takes `text` (text); returns list of `Slot`.*

- Sets the slots to an empty list.
- Sets the bytes before to 0.
- For let start = 0, newline = text…; newline >= 0; start = newline + 1, newline …:
  - Calls `text.slice(start, newline + 1)`.
  - Calls `FRAME_HEAD.exec(line)`.
  - If the head is missing, exits the loop.
  - Calls `Buffer.byteLength(line)`.
  - Appends an object containing `n`, `offset`, and `bytes` to the slots.
  - Updates `bytesBefore += bytes`.
- Returns the slots.

*Source: [job.ts:217–229](../../../../../packages/vibestack/src/remote/job.ts#L217-L229)*

### `newlines(line)`

*Takes `line` (text); returns number.*

Sets the data to `(JSON.parse(line) as { data?: unknown }).data`, then returns whether `typeof data` is `"string" ? Buffer.from(data, "base64").toString().split("\n").length - 1 …`.

*Source: [job.ts:231–234](../../../../../packages/vibestack/src/remote/job.ts#L231-L234)*

### `bootId()`

------------------------------------------------------------- jobs on disk

- Tries to trims whitespace from `fs.readFileSync("/proc/sys/kernel/random/boot_id", "utf8")`; if that fails, returns "".

*Source: [job.ts:238](../../../../../packages/vibestack/src/remote/job.ts#L238)*

### `PROC`

Checks whether `"/proc/self/cmdline"` exists.

*Source: [job.ts:240](../../../../../packages/vibestack/src/remote/job.ts#L240)*

### `argvOf(pid)`

The arguments a running process was started with, none when it is gone; from `ps` where there is no /proc (a test on macOS).

*Takes `pid` (number); returns list of text.*

- When the proc (`PROC`) exists:
  - Tries to splits `fs.readFileSync(`/proc/${pid}/cmdline`, "utf8")` on "\0"; if that fails, returns an empty list.
- Calls `spawnSync("ps", ["-o", "args=", "-p", String(pid)], { encoding: "utf8" })`.
- Returns whether the ps' status is `0 ? ps.stdout.trim().split(/\s+/) : []`.

*Source: [job.ts:243–247](../../../../../packages/vibestack/src/remote/job.ts#L243-L247)*

### `runs(pid, runId)`

Whether `pid` is a process of the run `runId`: its owner, or the relay that starts it. Another process that got the pid later is not.

*Takes `pid` (number) and `runId` (text); returns yes/no flag.*

Delegates to `argvOf(pid).includes(runId)`.

*Source: [job.ts:250](../../../../../packages/vibestack/src/remote/job.ts#L250)*

### `JOIN_FINISHED_MS`

A finished job no client took is joined by a start of the same command on the same files for this long; later that start runs anew.

*Returns number.*

Sets the join finished milliseconds (`JOIN_FINISHED_MS`) to `60 * 60_000`.

*Source: [job.ts:255](../../../../../packages/vibestack/src/remote/job.ts#L255)*

### `root()`

Builds a temporary path alongside the destination.

*Source: [job.ts:295](../../../../../packages/vibestack/src/remote/job.ts#L295)*

### `runsDir()`

Builds a temporary path alongside the destination.

*Source: [job.ts:296](../../../../../packages/vibestack/src/remote/job.ts#L296)*

### `jobDir(runId)`

*Takes `runId` (text).*

Builds a temporary path alongside the destination.

*Source: [job.ts:297](../../../../../packages/vibestack/src/remote/job.ts#L297)*

### `byJob(job)`

*Takes `job` (`JobKey`).*

Builds a temporary path alongside the destination.

*Source: [job.ts:298](../../../../../packages/vibestack/src/remote/job.ts#L298)*

### `movedMark(runId)`

*Takes `runId` (text).*

Builds a temporary path alongside the destination.

*Source: [job.ts:299](../../../../../packages/vibestack/src/remote/job.ts#L299)*

### `stoppedDir()`

Builds a temporary path alongside the destination.

*Source: [job.ts:300](../../../../../packages/vibestack/src/remote/job.ts#L300)*

### `writeAtomically(file, body)`

*Takes `file` (text) and `body` (text).*

Delegates to `writeFileAtomically(file, body, { dirMode: 0o700 })`.

*Source: [job.ts:302](../../../../../packages/vibestack/src/remote/job.ts#L302)*

### `readJob(runId)`

*Takes `runId` (text); returns `JobState` or none.*

- Tries the following:
  - Parses `fs.readFileSync(path.join(jobDir(runId), "job.json"), "utf8…` as JSON.
  - Returns whether the value's s is "live" or the value's s is `"finished" ? value as JobState : null`.
  On failure:
    - Returns nothing (`null`).

*Source: [job.ts:304–309](../../../../../packages/vibestack/src/remote/job.ts#L304-L309)*

### `writeJob(runId, state)`

*Takes `runId` (text) and `state` (`JobState`).*

Calls `writeAtomically(path.join(jobDir(runId), "job.json"), JSON.stringify(state))`.

*Source: [job.ts:311–313](../../../../../packages/vibestack/src/remote/job.ts#L311-L313)*

### `OWED_MS`

A client that followed a job and left it, or lost its link, is expected back for this long: until then another client taking the exit does not forget the job, and such a client still collects it by its id.

*Returns number.*

Sets the owed milliseconds (`OWED_MS`) to `10 * 60_000`.

*Source: [job.ts:320](../../../../../packages/vibestack/src/remote/job.ts#L320)*

### `expired(state, now)`

A finished job whose exit a client took more than OWED_MS ago: nobody is owed it any more.

*Takes `state` (`JobState`) and `now` (number); returns yes/no flag.*

Returns whether the state's s is "finished" and the state's collected at is a number and `now - state.collectedA…`.

*Source: [job.ts:323](../../../../../packages/vibestack/src/remote/job.ts#L323)*

### `isLive(runId, state)`

*Takes `runId` (text) and `state` (`JobState` or none); returns yes/no flag.*

Returns whether the state's s is "live" and the state's boot is `bootId()` and `runs(state.pid, runId)`.

*Source: [job.ts:325](../../../../../packages/vibestack/src/remote/job.ts#L325)*

### `onItsFiles(runId, state)`

Whether a job still stands for its key: the box worktree holds the files it started on and has held them since. A job that has not moved the worktree to its files yet stands for them until it does, and so does a live one whose start frame has not arrived: the key it was claimed for names those files.

*Takes `runId` (text) and `state` (`JobState`); returns yes/no flag.*

Returns false if `fs.existsSync(movedMark(runId))`, returns state.s === "live if the state's info is missing, calls `worktreeAt(state.info.key)`, and returns whether the at is not set or the at's tree is the state's info tree or `(state.s === "live" && state.phase === "pre…`.

*Source: [job.ts:332–337](../../../../../packages/vibestack/src/remote/job.ts#L332-L337)*

### `findJob(job)`

The job a start with `job` joins: one that is live, or finished within JOIN_FINISHED_MS with a result no client has taken, on the files the worktree holds now. Null: start a new job. Once a client took the exit, a start runs anew: every retry is a new client, so one agent that detached and came back would otherwise be served the same result again; the clients still owed it collect it by its id.

*Takes `job` (`JobKey`); returns `{ readonly runId: string; readonly state: JobState; }` or none.*

- Sets the run ID to nothing (`undefined`).
- Tries to updates the run ID to `fs.readFileSync(byJob(job), "utf8")`; if that fails, returns nothing (`null`).
- Calls `readJob(runId)`.
- Returns `runId` and `state` if the state exists and `((state.s === "finished" && (state.collectedAt ?? null) === null && Date.now() - state.at < JOIN_FINISHED_MS) || isLive(runId, sta…`.
- Calls `forgetKey(job, runId)`.
- Returns nothing (`null`).

*Source: [job.ts:345–352](../../../../../packages/vibestack/src/remote/job.ts#L345-L352)*

### `claimJob(job, runId)`

Names `runId` as the job for `job`; false when another start named one first.

*Takes `job` (`JobKey`) and `runId` (text); returns yes/no flag.*

- Calls `byJob(job)`.
- Creates directory `path.dirname(entry)`.
- Sets the scratch to ``${entry}.${process.pid}.${randomBytes(4).toString("hex")}``.
- Writes file `scratch`.
- Tries the following:
  - Calls `fs.linkSync(scratch, entry)`.
  - Returns true.
  If `error (error)` occurs:
    - Returns false if `(error as NodeJS.ErrnoException).code` is "EEXIST".
    - Throws `error`.
  Always afterwards: calls `fs.rmSync(scratch, { force: true })`.

*Source: [job.ts:355–369](../../../../../packages/vibestack/src/remote/job.ts#L355-L369)*

### `forgetKey(job, runId)`

*Takes `job` (`JobKey`) and `runId` (text).*

- Tries to if `fs.readFileSync(byJob(job), "utf8")` is the run ID, calls `fs.rmSync(byJob(job), { force: true })`; if that fails, handles it with ``.

*Source: [job.ts:371–373](../../../../../packages/vibestack/src/remote/job.ts#L371-L373)*

### `collected(runId)`

A client took a finished job's exit: forgets the job unless other clients that followed it may still come back for it.

*Takes `runId` (text).*

Delegates to `withLock(`${jobDir(runId)}.collect.lock`, () => { const state = readJob(runId); if (sta…`.

*Source: [job.ts:376–384](../../../../../packages/vibestack/src/remote/job.ts#L376-L384)*

### `forgetJob(runId)`

Removes a job and its key: a client took its result, or nobody can want it.

*Takes `runId` (text).*

Sets the job to `readJob(runId)?.info?.job`, if the job exists, calls `forgetKey(job, runId)`, and calls `fs.rmSync(jobDir(runId), { recursive: true, force: true })`.

*Source: [job.ts:387–391](../../../../../packages/vibestack/src/remote/job.ts#L387-L391)*

### `buryJob(runId, why)`

Forgets a job the box stopped, leaving one line for a client that comes back for it by its id.

*Takes `runId` (text) and `why` (text).*

Calls `forgetJob(runId)` (Removes a job and its key: a client took its result, or nobody can want it.), then calls `writeAtomically(path.join(stoppedDir(), runId), why)`.

*Source: [job.ts:394–397](../../../../../packages/vibestack/src/remote/job.ts#L394-L397)*

### `epitaph(runId)`

Why the box stopped and forgot the job `runId`; null when it did not.

*Takes `runId` (text); returns text or none.*

- Tries to read file `path.join(stoppedDir(), runId)`; if that fails, returns nothing (`null`).

*Source: [job.ts:400–402](../../../../../packages/vibestack/src/remote/job.ts#L400-L402)*

### `listJobs()`

*Returns list of `{ readonly runId: string; readonly state: JobState; }`.*

- Sets the names to nothing (`undefined`).
- Tries to updates the names to `fs.readdirSync(runsDir(), { withFileTypes: true }).filter((…`; if that fails, returns an empty list.
- Delegates to `names.flatMap((runId) => { const state = readJob(runId); return state ? [{ runId, state…`.

*Source: [job.ts:404–411](../../../../../packages/vibestack/src/remote/job.ts#L404-L411)*

### `jobsOf(key)`

This worktree's live jobs and the finished ones no client has collected, oldest first.

*Takes `key` (text); returns list of `JobListing`.*

Sorts `listJobs()
    .filter(({ runId, state }) => state.info?.key === key && (state.s === "finished" || isLive(runId, state)))
    .map(({ runId, state }): JobListing => ({
      runId, argv: state.info!.argv, script: state.info!.script, startedAt: state.startedAt,
      phase: state.s === "finished" ? "finished" : state.phase, exitCode: state.s === "finished" ? state.exitCode : null,
    }))`.

*Source: [job.ts:414–422](../../../../../packages/vibestack/src/remote/job.ts#L414-L422)*

### `sameArgv(a, b)`

*Takes `a` (list of text) and `b` (list of text); returns yes/no flag.*

Returns `a.length === b.length && a.every((arg, i) => arg === b[i])`.

*Source: [job.ts:427](../../../../../packages/vibestack/src/remote/job.ts#L427)*

### `replaces(next, job)`

Pure. Whether the start `next` replaces the live job `job`, which has no linked client: never unless both are of one worktree, directory and kind. A check replaces the same command on other files: its result would describe files that have changed. A dev server replaces every server of its script, whatever its files and arguments: the ports and memory an abandoned one holds are the new one's.

*Takes `next` (`Replacing`) and `job` (`Replacing`); returns yes/no flag.*

Returns false if the job's key is not the next's key or the job's working directory is not the next's working directory or the job's kind is not the next's kind, then returns whether the job's script is the next's script when the next is a service and the next's script is set, otherwise returns whether `sameArgv(job.argv, next.argv)` and the next is a service or the job's tree is not the next's tree.

*Source: [job.ts:435–439](../../../../../packages/vibestack/src/remote/job.ts#L435-L439)*

### `superseded(self, next)`

The live jobs with no linked client that the start `next`, running as `self`, replaces. A job whose worktree another start moved runs on a mix of files, which no start's tree names: the same command replaces it whatever its files.

*Takes `self` (text) and `next` (`Replacing`); returns list of `{ readonly runId: string; readonly startedAt: number; }`.*

Delegates to `listJobs().flatMap(({ runId, state }) => { if (runId === self || state.s !== "live" || …`.

*Source: [job.ts:445–451](../../../../../packages/vibestack/src/remote/job.ts#L445-L451)*

### `stopJob(runId, why)`

Asks a live job's owner to stop, saying why; a finished job is forgotten. False: no such job.

*Takes `runId` (text) and `why` (`StopWhy`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["stopJob"])
    s2["readJob(runId)"]
    s1 --> s2
    s3{"the state's s is finished?"}
    s2 --> s3
    s4["forgetJob(runId)"]
    s3 -- "Yes" --> s4
    s5{"!isLive(runId, state) or the state's s is n…?"}
    s3 --> s5
    s6["Return false"]
    s5 -- "Yes" --> s6
    s7["jobDir(runId)"]
    s5 --> s7
    s8{"!fs.existsSync(dir)?"}
    s7 --> s8
    s9["Return false"]
    s8 -- "Yes" --> s9
    s10["Builds path from dir / stop"]
    s8 --> s10
    s11{"the why is moved?"}
    s10 --> s11
    s12["(() = { try { return fs.readFileSync(stopFi…"]
    s11 -- "Yes" --> s12
    s13["Protected scope + error handlers"]
    s11 --> s13
    s14["Protected scope + error handlers"]
    s13 --> s14
```

- Calls `readJob(runId)`.
- When the state's s is "finished":
  - Calls `forgetJob(runId)` (Removes a job and its key: a client took its result, or nobody can want it.).
  - Returns true.
- Returns false if `!isLive(runId, state)` or the state's s is not "live".
- Calls `jobDir(runId)`.
- Returns false if `!fs.existsSync(dir)`.
- Builds a temporary path alongside the destination.
- When the why is "moved":
  - Calls `(() => { try { return fs.readFileSync(stopFile, "utf8"); } catch { return ""; } })()`.
  - When the existing is "cancelled" or the existing is "superseded":
    - Tries the following:
      - Calls `process.kill(state.pid, "SIGUSR2")`.
      - Returns true.
      On failure:
        - Returns false.
- Tries the following:
  - Calls `writeAtomically(stopFile, why)`.
  If `error (error)` occurs:
    - Returns false if `(error as NodeJS.ErrnoException).code` is "ENOENT".
    - Throws `error`.
- Tries the following:
  - Calls `process.kill(state.pid, "SIGUSR2")`.
  - Returns true.
  On failure:
    - Returns false.

*Source: [job.ts:454–474](../../../../../packages/vibestack/src/remote/job.ts#L454-L474)*

### `stopWhy(runId)`

*Takes `runId` (text); returns `StopWhy`.*

- Tries the following:
  - Reads file `path.join(jobDir(runId), "stop")`.
  - Returns STOP_WHYS.find((known) => known === why) ?? "cancelled.
  On failure:
    - Returns "cancelled".

*Source: [job.ts:476–481](../../../../../packages/vibestack/src/remote/job.ts#L476-L481)*

### `sweepJobs(now?)`

Forgets finished jobs nobody collected, jobs a restart ended and the lines stopped jobs left, after KEEP_MS.

*Takes optional `now` (number).*

```mermaid
flowchart TD
    s1(["sweepJobs"])
    s2["For each { runId, state } in listJobs()"]
    s1 --> s2
    s3["Set left"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
    s5["For each name in left"]
    s4 --> s5
```

- Walks through each item in `listJobs()`:
  - Sets the since to the state's at when the state's s is "finished", otherwise the state's started at.
  - If `expired(state, now)` or the now minus the since exceeds the keep milliseconds (`KEEP_MS`) and the state's s is "finished" or `!isLive(runId, state)`, calls `forgetJob(runId)` (Removes a job and its key: a client took its result, or nobody can want it.).
- Sets the left to nothing (`undefined`).
- Tries to updates the left to `fs.readdirSync(stoppedDir())`; if that fails, returns.
- Walks through each name in the left:
  - Builds a temporary path alongside the destination.
  - Tries to if the now minus `fs.statSync(file).mtimeMs` exceeds the keep milliseconds (`KEEP_MS`), calls `fs.rmSync(file, { force: true })`; if that fails, handles it with ``.

*Source: [job.ts:484–495](../../../../../packages/vibestack/src/remote/job.ts#L484-L495)*

### `atFile(key)`

*Takes `key` (text).*

Builds a temporary path alongside the destination.

*Source: [job.ts:505](../../../../../packages/vibestack/src/remote/job.ts#L505)*

### `worktreeAt(key)`

*Takes `key` (text); returns `WorktreeAt` or none.*

- Tries the following:
  - Parses `fs.readFileSync(atFile(key), "utf8")` as JSON.
  - Returns whether the value's state is a string and the value's tree is a string and `Array.isArray(value.…`.
  On failure:
    - Returns nothing (`null`).

*Source: [job.ts:507–514](../../../../../packages/vibestack/src/remote/job.ts#L507-L514)*

### `moveWorktree(key, to, runId)`

Records that the job `runId` moved the worktree `key` to `to`; call it under the worktree's lock, with the move. When these are other files than the worktree held, the jobs that ran on those lose their key, so no start joins a job whose result would describe files it did not start on, and each live check is told (`moved`): it goes on, on a mix of both, and its files are not brought back. Only a newer start of the same command stops it (`superseded`).

*Takes `key` (text), `to` (`Omit<WorktreeAt, "runs">`), and `runId` (text).*

```mermaid
flowchart TD
    s1(["moveWorktree"])
    s2["worktreeAt(key)"]
    s1 --> s2
    s3["Set same"]
    s2 --> s3
    s4["For each other in same ? [] : before?.runs ??…"]
    s3 --> s4
    s5["Set riding"]
    s4 --> s5
    s6["writeAtomically(atFile(key), JSON.stringify({…"]
    s5 --> s6
```

- Calls `worktreeAt(key)`.
- Sets the same to whether the before's tree is the to's tree.
- Walks through each other in `same ? [] : before?.runs ?? []`:
  - Calls `readJob(other)`.
  - When `state?.info`:
    - Calls `forgetKey(state.info.job, other)`.
    - When the other is not the run ID:
      - Tries to writes file `movedMark(other)`; if that fails, skips to the next iteration.
      - If the state's s is "live" and the state's info kind is "result", calls `stopJob(other, "moved")` (Asks a live job's owner to stop, saying why; a finished job is forgotten. False: no such job.).
- Sets the riding to `same ? before.runs.filter((other) => other !== runId && fs.existsSync(jobDir(other)…`.
- Calls `writeAtomically(atFile(key), JSON.stringify({ ...to, runs: [...riding, runId] } satisfi…`.

*Source: [job.ts:523–536](../../../../../packages/vibestack/src/remote/job.ts#L523-L536)*

### `BOAT_ON`

The states in which boat reports a sandbox on: asked by the laptop, and by the sandbox about itself.

*Returns `RegExp`.*

Sets the boat on (`BOAT_ON`) to `/running|ready|idle|provisioned/i`.

*Source: [job.ts:541](../../../../../packages/vibestack/src/remote/job.ts#L541)*

### `renew(stayOn, timeoutMs)`

One run of the stay-on command, stopped after `timeoutMs`: null when it worked, else why it did not.

*Takes `stayOn` (`StayOn`) and `timeoutMs` (number); asynchronously returns text or none.*

Returns `new Promise((resolve) => { const child = spawn(stayOn.argv[0]!, stayOn.argv.slice(1), { s…`.

*Source: [job.ts:547–558](../../../../../packages/vibestack/src/remote/job.ts#L547-L558)*

### `keepOn(stayOn, ended, report, timeoutMs?)`

Runs `stayOn.argv` every `everyMs` until `ended` resolves, and once more then, so the box stops `idleMs` after its last job ended. A renewal that fails, or does not answer within `timeoutMs`, is tried again after a tenth of `everyMs`, for as long as the job lives. `report` hears "laptop" and why when renewals start to fail (a connected client's heartbeat is then all that keeps the box on) and "self" when they work again. Resolves when the last renewal is over. Many owners running it at once is harmless: it sets a remaining lifetime, it does not add to one. The command runs with BOAT_NO_UPDATE=1, so boat's CLI never stops to update itself.

*Takes `stayOn` (`StayOn`), `ended`, `report` (function returning nothing), and optional `timeoutMs` (number).*

Returns `new Promise((resolve) => { let over = false; let failing = false; let timer: NodeJS.Timeo…`.

*Source: [job.ts:571–593](../../../../../packages/vibestack/src/remote/job.ts#L571-L593)*
