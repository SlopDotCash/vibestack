# box.ts

*Source: [packages/vibestack/src/remote/box.ts](../../../../../packages/vibestack/src/remote/box.ts) · TypeScript · rev `e7013be00c11`*

## Types & Contracts

- **`FollowerLink`** *(interface)* — One ssh link of a client: where it is in the journal, and whether it takes what it is sent. (readonly `socket: net.Socket`, `cursor: number`, `tail: number | undefined`, `draining: boolean`, `lastDrain: number`) · [box.ts:129–138](../../../../../packages/vibestack/src/remote/box.ts#L129-L138)
- **`Follower`** *(interface)* — One client of a job, across its links. Several follow one job, each from its own place in the journal. (readonly `client: string`, `heard: number`, `acked: number`, `confirmed: boolean`, `done: "bye" | "detach" | "cancel" | null`, `link: FollowerLink | null`, `lastSeenAt: number`, `tookExit?: boolean`) · [box.ts:141–156](../../../../../packages/vibestack/src/remote/box.ts#L141-L156)
- **`Session`** *(class)* — One job, whichever clients and ssh links currently carry it. A signal or a cancel that arrives during seeding, setup or admission is never lost, and nothing that runs the user's commands starts before a client has acknowledged the job. Only a client that has acknowledged the job stops it, and only when no other client follows it: one that joined another client's job and left before it heard so changes nothing. Its frames go to the journal; each linked client reads them from its own cursor. (readonly `runId: string`, readonly `startedAt: number`, readonly `journal: Journal`, `run: RunRequest | null`, `cancelled: boolean`, `discard: boolean`, `epitaph: string | null`, `stayedOn: Promise<void>`, `needsClient: boolean`, `listening: boolean`, `pendingSignals: NodeJS.Signals[]`, `stdin: Buffer[]`, `stdinEnded: boolean`, `child: ChildProcess | null`, readonly `children: Set<number>`, `onPushed: (state: Sha, ref: string) => void`, `originToken: string | null`, `onToken: (token: string | null) => void`, readonly `whenCancelled: Promise<void>`, readonly `confirmed: Promise<void>`, readonly `released: Promise<void>`, readonly `tick: NodeJS.Timeout`, `startWaiter: ((run: RunRequest | null) => void) | null`, `markCancelled: () => void`, `markConfirmed: () => void`, `markReleased: () => void`, `isConfirmed: boolean`, `phase: "preparing" | "running"`, `commandAt: number | null`, `exitCode: number | null`, `servedAt: number | null`, `collectedAt: number | null`, `exitN: number | null`, `owed: number`, `closed: boolean`, `movedTold: boolean`, `starter: string | null`, readonly `followers: Map<string, Follower>`, `lastProgressAt: number`, `lastCheckAt: number`, `suspendedMs: number`, `cpu: number`, `cpuGained: number`) · [box.ts:167–610](../../../../../packages/vibestack/src/remote/box.ts#L167-L610)
- **`Reservation`** *(interface)* — A run admitted on the box: what it reserved (`bytes`) and, from newer boxes, the limit it asked for (`asked`). (`pid: number`, `group?: number`, `boot?: string`, `bytes: number`, `asked?: number`, `worktree: string`, `argv: readonly string[]`, `started: number`) · [box.ts:817](../../../../../packages/vibestack/src/remote/box.ts#L817)
- **`ProcessInfo`** *(interface)* — `cpu`: clock ticks the process and its reaped children used. (readonly `ppid: number`, readonly `pgrp: number`, readonly `sid: number`, readonly `rss: number`, readonly `cpu: number`) · [box.ts:958](../../../../../packages/vibestack/src/remote/box.ts#L958)
- **`ScopeMemory`** *(interface)* — `peak`: the most the run wanted, what it held in RAM at most and what it had swapped (compressed) at most, which may count a little twice; `swapped` that second part alone. `maxHits`: times the cgroup's use reached its own limit and was pressed back under it, into swap when there is swap. `limitHits`: times that failed and the cgroup's own limit killed; kills beyond those came from the slice above it filling. (readonly `peak: number`, readonly `swapped: number`, readonly `oomKills: number`, readonly `limitHits: number`, readonly `maxHits: number`) · [box.ts:1031](../../../../../packages/vibestack/src/remote/box.ts#L1031)

## Behavior

### `HOME`

Calls `os.homedir()` (as `HOME`).

*Source: [box.ts:41](../../../../../packages/vibestack/src/remote/box.ts#L41)*

### `ROOT`

Calls `path.join(HOME, ".vibestack")` (as `ROOT`).

*Source: [box.ts:42](../../../../../packages/vibestack/src/remote/box.ts#L42)*

### `MEMORY_WAIT_MS`

*Returns `number`.*

Calls `Number(process.env.VS_MEMORY_WAIT_MS ?? 10 * 60_000)` (as `MEMORY_WAIT_MS`).

*Source: [box.ts:44](../../../../../packages/vibestack/src/remote/box.ts#L44)*

### `PATH`

*Returns `string`.*

Calls `[path.join(ROOT, "node", "bin"), path.join(HOME, ".local", "bin"), process.env.PATH ?? …` (as `PATH`).

*Source: [box.ts:46](../../../../../packages/vibestack/src/remote/box.ts#L46)*

### `lingering`

What a finished run still does for later ones (sharing spec results, trimming the depot); the owner outlives its client by this.

*Returns `Promise<unknown>`.*

Calls `Promise.resolve()` (as `lingering`).

*Source: [box.ts:52](../../../../../packages/vibestack/src/remote/box.ts#L52)*

### `send(frame)`

*Takes `frame` (`FromBox`).*

Calls `active?.send(frame)`.

*Source: [box.ts:53](../../../../../packages/vibestack/src/remote/box.ts#L53)*

### `say(text)`

*Takes `text` (`string`).*

Calls `active?.say(text)`.

*Source: [box.ts:54](../../../../../packages/vibestack/src/remote/box.ts#L54)*

### `sleep(ms)`

*Takes `ms` (`number`); returns `Promise<unknown>`.*

Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

*Source: [box.ts:55](../../../../../packages/vibestack/src/remote/box.ts#L55)*

### `readTrimmed(file)`

*Takes `file` (`string`).*

- Tries to returns the result of `fs.readFileSync(file, "utf8").trim()`; if that fails, returns `""`.

*Source: [box.ts:56](../../../../../packages/vibestack/src/remote/box.ts#L56)*

### `members(sid, table?)`

Everything a command started, by the session the box gave it: its session, which spans the process groups task runners such as turbo give each task, plus descendants that started sessions of their own (detached servers).

*Takes `sid` (`number`) and optional `table` (`Map<number, ProcessInfo>`); returns `Map<number, ProcessInfo>`.*

- Sets `out` to `new Map([...table].filter(([pid, p]) => p.sid === sid || pid === sid))`.
- **For let grew = true; grew; :**
  - Updates `grew = false`.
  - **For each `[pid, p]` in `table`:**
    - **If** `out` does not contain `pid` and `out` already contains `p.ppid`:
      - Saves `pid` in `out`.
      - Updates `grew = true`.
- Returns `out`.

*Source: [box.ts:62–69](../../../../../packages/vibestack/src/remote/box.ts#L62-L69)*

### `killGroup(sid, signal)`

*Takes `sid` (`number`) and `signal` (`NodeJS.Signals`).*

- Sets `groups` to `new Set([sid, ...[...members(sid).values()].map((p) => p.pgrp)])`.
- **For each `pgid` in `groups`:**
  - Tries to call `process.kill(-pgid, signal)`; if that fails, handles it with ``.

*Source: [box.ts:71–74](../../../../../packages/vibestack/src/remote/box.ts#L71-L74)*

### `CHECK_MS`

How often an owner judges its job.

*Returns `number`.*

Calls `Math.min(5000, Math.max(50, LEASE_MS / 4))` (as `CHECK_MS`).

*Source: [box.ts:91](../../../../../packages/vibestack/src/remote/box.ts#L91)*

### `minutes(ms)`

*Takes `ms` (`number`); returns `number`.*

Returns the result of `Math.round(ms / 60_000)`.

*Source: [box.ts:99](../../../../../packages/vibestack/src/remote/box.ts#L99)*

### `settingOf(run, name)`

The vibestack.json key that sets `name` for this run's command, and the one for every command.

*Takes `run` (`RunRequest | null`) and `name` (`"timeoutMinutes" | "stallMinutes" | "memoryGb"`); returns `string`.*

Returns `run?.script ? `remote.commands.${run.script}.${name}, or remote.${name} for every command…`.

*Source: [box.ts:102–103](../../../../../packages/vibestack/src/remote/box.ts#L102-L103)*

### `oomNote(run, cause, limit)`

What to say when the kernel killed a process of `run` for memory, at its own `limit` or because the slice filled.

*Takes `run` (`RunRequest`), `cause` (`"limit" | "slice"`), and `limit` (`number`); returns `string`.*

Returns the result of `oomAdvice({ command: `\`${run.argv.join(" ")}\``, cause, limitBytes: limit, requestedBy…`.

*Source: [box.ts:106–107](../../../../../packages/vibestack/src/remote/box.ts#L106-L107)*

### `stopLine(reason, run)`

The line a stopped run prints, for each reason the box stops one.

*Takes `reason` (`StopReason | Exclude<StopWhy, "moved">`) and `run` (`RunRequest | null`); returns `string`.*

- Sets `lifetime` to `run?.needs.lifetime ?? STARTING`.
- Sets `stallMs` to `lifetime.stallMs` when `lifetime.kind` is "result", otherwise `Infinity`.
- **When `reason` is `"orphaned"`**, returns `lifetime.kind === "service" ? `no client for ${Math.round(lifetime.orphanMs / 3_600_000)}…`.
- **When `reason` is `"unclaimed"`**, returns ``stopped before anything ran: it waited ${Math.round(LEASE_MS / 1000)}s for this worktree…`.
- **When `reason` is `"preparing"`**, returns ``stopped: the box was still preparing after ${minutes(PREPARE_MS)} minutes (setup, provis…`.
- **When `reason` is `"ceiling"`**, returns ``timed out after ${lifetime.kind === "result" ? minutes(lifetime.ceilingMs) : "?"} minute…`.
- **When `reason` is `"stalled"`**, returns ``stopped: nothing written and under ${Math.round(stallCpuMs(stallMs) / 1000)} s of CPU us…`.
- **When `reason` is `"listening"`**, returns ``stopped: it listened on a port with no client connected and did nothing for ${minutes(Ma…`.
- **When `reason` is `"cancelled"`**, returns `"cancelled by `vibestack-remote cancel`"`.
- **When `reason` is `"superseded"`**, returns ``stopped: a newer start of \`${run?.argv.join(" ") ?? ""}\` in this worktree replaced it``.

*Source: [box.ts:110–126](../../../../../packages/vibestack/src/remote/box.ts#L110-L126)*

### `Session.send(frame)`

*Takes `frame` (`FromBox`).*

- Returns if `this.closed`.
- Calls `this.journal.append(frame)` (as `n`).
- **If** `frame.t` is "exit":
  - Updates `this.exitCode = frame.record.exitCode`.
  - Updates `this.exitN = n`.
- **For each `follower` in `this.followers.values()`:**
  - Calls `this.pump(follower)`.

*Source: [box.ts:241–249](../../../../../packages/vibestack/src/remote/box.ts#L241-L249)*

### `Session.say(text)`

A line of the runner's own: never the job's progress.

*Takes `text` (`string`).*

Calls `this.send({ t: "err", data: Buffer.from(text).toString("base64") })`.

*Source: [box.ts:252](../../../../../packages/vibestack/src/remote/box.ts#L252)*

### `Session.output(stream, chunk)`

What the job's own processes wrote, on either stream: with CPU time, its only progress.

*Takes `stream` (`"out" | "err"`) and `chunk` (`Buffer`).*

Calls `this.progressed()`, then calls `this.send({ t: stream, data: chunk.toString("base64") })`.

*Source: [box.ts:255–258](../../../../../packages/vibestack/src/remote/box.ts#L255-L258)*

### `Session.attach(socket)`

Takes a new connection from a relay; it carries the job for the client that says hello on it.

*Takes `socket` (`net.Socket`).*

- Sets `follower` to `null`.
- Calls `socket.on("error", () => undefined)`.
- Calls `socket.on("end", () => socket.destroy())`.
- Calls `socket.on("close", () => { if (follower?.link?.socket === socket) this.unlink(follower)…`.
- Calls `socket.on("data", lineReader((line) => { if (socket.destroyed) return; let message: Ret…`.

*Source: [box.ts:261–296](../../../../../packages/vibestack/src/remote/box.ts#L261-L296)*

### `Session.askToken()`

Asks the client for a token to fetch origin with; null when it has none, or says nothing for TOKEN_WAIT_MS.

*Returns `Promise<string | null>`.*

Sets `answered` to `new Promise<string | null>((resolve) => { this.onToken = resolve; })`, calls `this.send({ t: "ask-token" })`, and races `[answered, this.whenCancelled.then(() => null), sleep(TOKEN…` and takes the first to finish.

*Source: [box.ts:299–303](../../../../../packages/vibestack/src/remote/box.ts#L299-L303)*

### `Session.firstRun()`

*Returns `Promise<RunRequest | null>`.*

If `this.run` or `this.cancelled`, returns the result of `Promise.resolve(this.run)`, then returns `new Promise((resolve) => { this.startWaiter = resolve; })`.

*Source: [box.ts:305–308](../../../../../packages/vibestack/src/remote/box.ts#L305-L308)*

### `Session.stop(reason)`

Stops the job by its Lifetime, a cancel or a newer start, saying why. A check stopped for what it did itself (too long, nothing, a server nobody reaches) is kept for the next client: that explains why there is no result. Any other is forgotten, and its line left for a client that comes back for it.

*Takes `reason` (`StopReason | Exclude<StopWhy, "moved">`).*

- Returns if `this.cancelled` or `this.servedAt` is not null.
- Calls `stopLine(reason, this.run)` — The line a stopped run prints, for each reason the box stops one. (as `line`).
- **If** `reason` is not "ceiling" and `reason` is not "stalled" and `reason` is not "preparing" and `reason` is not "listening":
  - Updates `this.discard = true`.
  - Updates `this.epitaph = line`.
- Calls `this.say(`[remote] ${line}\n`)`.
- Calls `this.cancel()`.

*Source: [box.ts:315–324](../../../../../packages/vibestack/src/remote/box.ts#L315-L324)*

### `Session.moved()`

Another command moved the worktree to other files: the job says so once and goes on, followed or not.

Returns if `this.movedTold` or `this.cancelled` or `this.servedAt` is not null, updates `this.movedTold = true`, and calls `this.say("[remote] another command moved this worktree to other files on the box: this …`.

*Source: [box.ts:327–331](../../../../../packages/vibestack/src/remote/box.ts#L327-L331)*

### `Session.down(detail)`

The box is shutting down under the job: every client is told so, in place of a result, and nothing is kept.

*Takes `detail` (`string`).*

- Updates `this.discard = true`.
- Calls `this.cancel()`.
- **For each `follower` in `this.followers.values()`:**
  - Calls `follower.link?.socket.end(encode({ t: "down", detail }))`.

*Source: [box.ts:334–338](../../../../../packages/vibestack/src/remote/box.ts#L334-L338)*

### `Session.cancel()`

Stops whatever runs for this session; later steps see `cancelled` and do not start.

- Returns if `this.cancelled`.
- Updates `this.cancelled = true`.
- Calls `this.markCancelled()`.
- Calls `this.startWaiter?.(null)`.
- Sets `groups` to `[...this.children]`.
- **For each `pgid` in `groups`:**
  - Calls `killGroup(pgid, "SIGTERM")`.
- Calls `setTimeout(() => { for (const pgid of groups) killGroup(pgid, "SIGKILL"); }, 5000).unre…`.

*Source: [box.ts:341–350](../../../../../packages/vibestack/src/remote/box.ts#L341-L350)*

### `Session.signal(name)`

*Takes `name` (`NodeJS.Signals`).*

- **If** `this.children.size` is `0`:
  - Appends `name` to `this.pendingSignals`.
  - Calls `this.cancel()`.
  - Returns.
- **For each `pgid` in `this.children`:**
  - Calls `killGroup(pgid, name)`.

*Source: [box.ts:352–355](../../../../../packages/vibestack/src/remote/box.ts#L352-L355)*

### `Session.running()`

The command runs: what `vibestack-remote runs` and an attaching client are told, and where its `timeoutMinutes` start.

Updates `this.phase = "running"`, updates `this.commandAt = Date.now()`, calls `this.progressed()`, and calls `this.save()`.

*Source: [box.ts:358–363](../../../../../packages/vibestack/src/remote/box.ts#L358-L363)*

### `Session.finished()`

The job is over on this side; the owner leaves once its clients are done or gone, keeping a check's result on disk. A dev server that ended leaves nothing to collect: the next start runs it.

Updates `this.servedAt = Date.now()`, updates `this.discard ||= this.run?.needs.lifetime.kind === "service"`, calls `this.save()`, and calls `this.maybeRelease()`.

*Source: [box.ts:369–374](../../../../../packages/vibestack/src/remote/box.ts#L369-L374)*

### `Session.close()`

Flushes the last frames to every link, then closes them.

Calls `clearInterval(this.tick)`, updates `this.closed = true`, calls `[...this.followers.values()].flatMap((follower) => (follower.link ? [follower.link.sock…` (as `links`), and returns the result of `Promise.all(links.map((link) => new Promise<void>((resolve) => { link.end(resolve); set…`.

*Source: [box.ts:377–382](../../../../../packages/vibestack/src/remote/box.ts#L377-L382)*

### `Session.spawnTracked(command, args, options)`

Spawns in its own process group, tracked so cancel reaches it.

*Takes `command` (`string`), `args` (`readonly string[]`), and `options` (`{ cwd: string; env: NodeJS.ProcessEnv; stdin: boolean }`); returns `ChildProcess`.*

- Calls `spawn(command, args, { cwd: options.cwd, env: options.env, detached: true, stdio: [opti…` (as `child`).
- Calls `child.on("error", () => undefined)`.
- Sets `pgid` to `child.pid`.
- **If** `pgid`:
  - Calls `this.children.add(pgid)`.
  - Calls `child.on("exit", () => this.children.delete(pgid))`.
- **If** `options.stdin`:
  - Calls `child.stdin!.on("error", () => undefined)`.
  - Updates `this.child = child`.
  - **For each `chunk` in `this.stdin.splice(0)`:**
    - Calls `child.stdin!.write(chunk)`.
  - If `this.stdinEnded`, calls `child.stdin!.end()`.
- Returns `child`.

*Source: [box.ts:385–401](../../../../../packages/vibestack/src/remote/box.ts#L385-L401)*

### `Session.hello(socket, seen, client, tail)`

A client opens a link: its newer link retires its older one, and a client that did not start the job joins it beside the others, from the frame it saw last, or from the newest `tail` lines of what was written before it came.

*Accepts props `socket` (`net.Socket`), `seen`, `client`, and `tail`; returns `Follower`.*

- Updates `this.starter ??= client`.
- Sets `follower` to `this.followers.get(client) ?? { client, heard: 0, acked: 0, confirmed: false, done:…`.
- Saves `client` in `this.followers`.
- If `follower.link` and `follower.link.socket` is not `socket`, calls `follower.link.socket.destroy()`.
- Sets `joined` to `client !== this.starter`.
- Sets `cut` to `tail` when `joined`, otherwise `undefined`.
- Updates `follower.link = { socket, cursor: seen, tail: cut, draining: false, lastDra…`.
- Updates `follower.lastSeenAt = Date.now()`.
- If `follower.done` is "detach", updates `follower.done = null`.
- **If** `joined`:
  - Sets `phase` to `this.phase` when `this.servedAt` is null, otherwise `"finished"`.
  - Calls `socket.write(encode({ t: "attached", run: this.runId, startedAt: this.startedAt, phase,…`.
- Updates `follower.acked = follower.heard`.
- Calls `socket.write(encode({ t: "ack", n: follower.heard, run: this.runId }))`.
- Calls `this.save()`.
- Calls `this.pump(follower)`.
- Returns `follower`.

*Source: [box.ts:407–426](../../../../../packages/vibestack/src/remote/box.ts#L407-L426)*

### `Session.apply(follower, frame)`

*Takes `follower` (`Follower`) and `frame` (`ToBox`).*

- **Branches on `frame.t`:**
  **When `"start"`:**
    - If `this.run`, exits the loop.
    - Updates `this.run = frame.run`.
    - Calls `this.save()`.
    - **If** `frame.run.stayOn`:
      - Calls `sandboxOf(frame.run.stayOn)` — Pure. The sandbox a stay-on command renews by name (`boat extend <id>`), if it names one. (as `sandbox`).
      - If `sandbox` and `process.env.BOAT_ID` is missing or false, updates `process.env.BOAT_ID = sandbox`.
      - Updates `this.stayedOn = keepOn(frame.run.stayOn, this.released, (by, why) => this.s…`.
    - Calls `this.startWaiter?.(frame.run)`.
  **When `"pushed"`:**
    - Calls `this.onPushed(frame.state, frame.ref)`.
  **When `"signal"`:**
    - If `follower.confirmed` is missing or false, exits the loop.
    - **If** `this.followedBeside(follower)`:
      - Calls `this.leave(follower)`.
    - **Otherwise:**
      - Calls `this.signal(frame.name)`.
  **When `"stdin"`:**
    - If `follower.client` is `this.starter`, calls `this.toChild(Buffer.from(frame.data, "base64"))`.
  **When `"stdin-end"`:**
    - If `follower.client` is `this.starter`, calls `this.endStdin()`.
  **When `"token"`:**
    - Updates `this.originToken = frame.token`.
    - Calls `this.onToken(frame.token)`.
  **When `"detach"`:**
    - Updates `follower.done = "detach"`.
    - Calls `follower.link?.socket.end()`.
  **When `"bye"`:**
    - If `follower.confirmed` is missing or false, exits the loop.
    - **If** `this.servedAt` is not null:
      - Updates `follower.done = "bye"`.
      - Updates `this.collectedAt ??= Date.now()`.
      - Calls `this.save()`.
      - Calls `follower.link?.socket.end()`.
    - **Otherwise:**
      - **If** `this.followedBeside(follower)`:
        - Calls `this.leave(follower)`.
      - **Otherwise:**
        - Updates `follower.done = "bye"`.
        - Updates `this.discard = true`.
        - Calls `this.cancel()`.
    - Calls `this.maybeRelease()`.

*Source: [box.ts:428–476](../../../../../packages/vibestack/src/remote/box.ts#L428-L476)*

### `Session.followedBeside(follower)`

How many other clients are linked to the job and mean to stay.

*Takes `follower` (`Follower`); returns `number`.*

Returns `[...this.followers.values()].filter((other) => other !== follower && other.link && other.…`.

*Source: [box.ts:479–481](../../../../../packages/vibestack/src/remote/box.ts#L479-L481)*

### `Session.leave(follower)`

A client that cancels a job others follow only leaves it.

*Takes `follower` (`Follower`).*

Updates `follower.done = "cancel"`, then calls `follower.link?.socket.end(encode({ t: "left", followers: this.followedBeside(follower) …`.

*Source: [box.ts:484–487](../../../../../packages/vibestack/src/remote/box.ts#L484-L487)*

### `Session.check()`

- Calls `Date.now()` (as `now`).
- Sets `late` to `now - this.lastCheckAt - CHECK_MS`.
- Updates `this.lastCheckAt = now`.
- If `late` exceeds `SUSPENDED_MS`, calls `this.resumed(late)`.
- **For each `{ link, lastSeenAt }` in `this.followers.values()`:**
  - If `link` and `link.draining` and `performance.now() - link.lastDrain` exceeds `STALL_MS` or `now - lastSeenAt` exceeds `SILENT_MS`, calls `link.socket.destroy()`.
- **If** `this.servedAt` is not null:
  - If `now - this.servedAt` exceeds `LINGER_MS`, calls `this.markReleased()`.
  - Returns.
- Returns if `this.cancelled`.
- Calls `this.sampleProgress()`.
- Sets `lifetime` to `this.run?.needs.lifetime ?? STARTING`.
- Calls `judge({ startedAt: this.startedAt + this.suspendedMs, commandAt: this.commandAt, lastPr…` (as `verdict`).
- If `verdict.kind` is "stop", calls `this.stop(verdict.reason)`.

*Source: [box.ts:489–510](../../../../../packages/vibestack/src/remote/box.ts#L489-L510)*

### `Session.resumed(ms)`

The box was suspended for `ms`: the job's clocks skip that time, so the first check after a resume finds it neither idle, stalled nor over its ceiling for it.

*Takes `ms` (`number`).*

- Updates `this.suspendedMs += ms`.
- If `this.commandAt` is not null, updates `this.commandAt += ms`.
- Updates `this.lastProgressAt += ms`.
- **For each `follower` in `this.followers.values()`:**
  - Updates `follower.lastSeenAt += ms`.

*Source: [box.ts:513–518](../../../../../packages/vibestack/src/remote/box.ts#L513-L518)*

### `Session.progressed()`

Updates `this.lastProgressAt = Date.now()`, then updates `this.cpuGained = 0`.

*Source: [box.ts:520–523](../../../../../packages/vibestack/src/remote/box.ts#L520-L523)*

### `Session.sampleProgress()`

Progress is what the job's own processes write (see output) and the CPU time they use, once it adds up to `stallCpuMs` of the stall window: a hung process still ticks. A job with no process of its own waits on the box or on its client, which is not a stall.

- Sets `lifetime` to `this.run?.needs.lifetime ?? STARTING`.
- Calls `processes()` — Every process by pid. (as `table`).
- Sets `cpu` to `0`.
- **For each `sid` in `this.children`:**
  - **For each `p` in `members(sid, table).values()`:**
    - Updates `cpu += p.cpu`.
- Updates `this.cpuGained += Math.max(0, cpu - this.cpu)`.
- Updates `this.cpu = cpu`.
- If `this.children.size` is `0` or `lifetime.kind` is "result" and `this.cpuGained * TICK_MS` is at least `stallCpuMs(lifetime.stallMs)`, calls `this.progressed()`.

*Source: [box.ts:530–538](../../../../../packages/vibestack/src/remote/box.ts#L530-L538)*

### `Session.unlink(follower)`

*Takes `follower` (`Follower`).*

- Updates `follower.link = null`.
- Updates `follower.lastSeenAt = Date.now()`.
- **If** `follower.tookExit` and `follower.confirmed` and `follower.done` is null:
  - Updates `follower.done = "bye"`.
  - Updates `this.collectedAt ??= Date.now()`.
- Calls `this.save()`.
- Calls `this.maybeRelease()`.

*Source: [box.ts:540–549](../../../../../packages/vibestack/src/remote/box.ts#L540-L549)*

### `Session.maybeRelease()`

The owner leaves a finished job once no linked client still waits for its exit. The job is forgotten when a client took the exit and no other is owed it: one whose link dropped, or that detached, less than OWED_MS ago comes back for it by its id and finds it on disk; the same command run again runs anew.

- Returns if `this.servedAt` is null.
- Sets `followers` to `[...this.followers.values()]`.
- Returns if `followers.some((follower) => follower.link && follower.done !== "bye")`.
- Updates `this.owed = followers.filter((follower) => follower.confirmed && (follo…`.
- Updates `this.discard ||= this.collectedAt !== null && this.owed === 0`.
- Calls `this.save()`.
- Calls `this.markReleased()`.

*Source: [box.ts:556–564](../../../../../packages/vibestack/src/remote/box.ts#L556-L564)*

### `Session.save()`

Records the job for other processes, unless one of them has forgotten it (`vibestack-remote cancel` of a finished job).

Returns if `this.closed` or `!fs.existsSync(jobDir(this.runId))`, sets `run` to `this.run`, sets `info` to `run && this.starter ? { job: run.job, key: run.key, cwd: run.cwd, script: run.scrip…`, and calls `writeJob(this.runId, this.servedAt === null ? { s: "live", startedAt: this.startedAt, p…`.

*Source: [box.ts:567–576](../../../../../packages/vibestack/src/remote/box.ts#L567-L576)*

### `Session.pump(follower)`

Hands a client's link the journal frames after its cursor, as fast as it takes them.

*Takes `follower` (`Follower`).*

- Sets `link` to `follower.link`.
- Returns if `link` is missing or false or `link.draining`.
- Calls `this.journal.read(link.cursor, link.tail)` (as `entries`).
- Updates `link.tail = undefined`.
- **For each `entry` in `entries`:**
  - Updates `link.cursor = entry.n`.
  - **If** `!link.socket.write(entry.line)`:
    - Updates `link.draining = true`.
    - Calls `link.socket.once("drain", () => { if (follower.link !== link) return; link.draining = f…`.
    - Returns.
- Updates `link.lastDrain = performance.now()`.

*Source: [box.ts:579–599](../../../../../packages/vibestack/src/remote/box.ts#L579-L599)*

### `Session.toChild(data)`

*Takes `data` (`Buffer`).*

- **If** `this.child?.stdin` and `this.child.stdin.destroyed` is missing or false:
  - Calls `this.child.stdin.write(data)`.
- **Otherwise:**
  - Appends `data` to `this.stdin`.

*Source: [box.ts:601–604](../../../../../packages/vibestack/src/remote/box.ts#L601-L604)*

### `Session.endStdin()`

Updates `this.stdinEnded = true`, then if `this.child?.stdin` and `this.child.stdin.destroyed` is missing or false, calls `this.child.stdin.end()`.

*Source: [box.ts:606–609](../../../../../packages/vibestack/src/remote/box.ts#L606-L609)*

### `withLock(dir, body)`

Locks `<dir>/lock` for one machine's processes.

*Takes `dir` (`string`) and `body` (`() => T | Promise<T>`); returns `Promise<T>`.*

Returns the result of `lockAt(path.join(dir, "lock"), body)`.

*Source: [box.ts:615](../../../../../packages/vibestack/src/remote/box.ts#L615)*

### `hasCommit(bare, sha)`

------------------------------------------------------------- repository

*Takes `bare` (`string`) and `sha` (`Sha`); returns `boolean`.*

Returns `spawnSync("git", ["cat-file", "-e", `${sha}^{commit}`], { cwd: bare }).status === 0`.

*Source: [box.ts:619](../../../../../packages/vibestack/src/remote/box.ts#L619)*

### `refValue(cwd, ref)`

*Takes `cwd` (`string`) and `ref` (`string`).*

Calls `spawnSync("git", ["rev-parse", "--verify", "-q", ref], { cwd, encoding: "utf8" })` (as `out`), then returns `out.status === 0 ? out.stdout.trim() : null`.

*Source: [box.ts:620–623](../../../../../packages/vibestack/src/remote/box.ts#L620-L623)*

### `ensureRepo(bare)`

Makes the box's repository for `run` when it has none; true when this process did. It is made aside and renamed into place, so two first runs at once never both write its config, and none sees it half made.

*Takes `bare` (`string`); asynchronously returns `Promise<boolean>`.*

- Returns `false` if `fs.existsSync(path.join(bare, "HEAD"))`.
- Sets `init` to `async (dir: string) => { await git(dir, ["init", "-q", "--bare"]); await git(dir, […`.
- Sets `aside` to ``${bare}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.new``.
- Calls `fs.mkdirSync(aside, { recursive: true })`.
- **Tries the following:**
  - Awaits `init(aside)`.
  - Calls `fs.renameSync(aside, bare)`.
  - Returns `true`.
  **On failure:**
    - Returns `false` if `fs.existsSync(path.join(bare, "HEAD"))`.
    - Awaits `init(bare)`.
    - Returns `true`.
  **Always afterwards:** calls `fs.rmSync(aside, { recursive: true, force: true })`.

*Source: [box.ts:629–650](../../../../../packages/vibestack/src/remote/box.ts#L629-L650)*

### `fetchOrigin(session, run, bare)`

Fetches origin's branches into the box's repository with a token the client sends for it, so history that origin has reaches the box from origin and never over the laptop's link.

*Takes `session` (`Session`), `run` (`RunRequest`), and `bare` (`string`).*

- Returns if `run.origin` is missing or false or `!/^https:\/\/[A-Za-z0-9.-]+\/[A-Za-z0-9._/-]+$/.test(run.origin)`.
- Calls `send({ t: "phase", phase: "seeding", detail: `fetching history from ${run.origin}` })`.
- Awaits `session.askToken()` (as `token`).
- Sets `cancel` to `new AbortController()`.
- Reads `void session.whenCancelled.then(() => cancel.abort())`.
- Calls `Date.now()` (as `started`).
- **Tries the following:**
  - Calls `githubCredConfig(token)` — Scopes the client's GitHub token strictly to https://github.com via an atomically-installed credential helper. (as `auth`).
  - Awaits `git(bare, [...auth.args, "fetch", "-q", "--no-tags", run.origin, "+refs/heads/*:refs/re…`.
  **If `error (error)` occurs:**
    - Returns if `session.cancelled`.
    - Sets `why` to `Date.now() - started >= FETCH_ORIGIN_MS ? `no end in ${FETCH_ORIGIN_MS / 60_000} mi…`.
    - Calls `say(`[remote] could not fetch ${run.origin} (${why}); this machine uploads what the box…`.

*Source: [box.ts:659–677](../../../../../packages/vibestack/src/remote/box.ts#L659-L677)*

### `worktreeDir(run, stateDir)`

The laptop's path when the box can host it, so error output names real local files. A directory the agent did not create is never taken over.

*Takes `run` (`RunRequest`) and `stateDir` (`string`); returns `string`.*

- Calls `path.join(HOME, "vs", run.key)` (as `fallback`).
- Calls `path.resolve(run.worktree)` (as `wanted`).
- Calls `path.join(stateDir, "owned")` (as `ownedFile`).
- Sets `owned` to `fs.readFileSync(ownedFile, "utf8")` when `fs.existsSync(ownedFile)`, otherwise `null`.
- Returns `owned` if `owned`.
- Sets `chosen` to `fallback`.
- **If** `wanted` is `run.worktree` and `wanted` is not "/" and `wanted` is not `HOME`:
  - **Tries the following:**
    - Calls `fs.mkdirSync(path.dirname(wanted), { recursive: true })`.
    - If `!fs.existsSync(wanted)` or `fs.readdirSync(wanted).length` is `0`, updates `chosen = wanted`.
    **On failure:** handles it with ``.
- Calls `fs.writeFileSync(ownedFile, chosen)`.
- Returns `chosen`.

*Source: [box.ts:683–698](../../../../../packages/vibestack/src/remote/box.ts#L683-L698)*

### `bootedAt()`

When this boot of the box began (epoch ms); 0 where the kernel does not say.

*Returns `number`.*

Returns `Number(/^btime (\d+)$/m.exec(readText("/proc/stat"))?.[1] ?? 0) * 1000`.

*Source: [box.ts:704](../../../../../packages/vibestack/src/remote/box.ts#L704)*

### `heldOpen(file)`

Whether a process has `file` open; false where there is no /proc to ask.

*Takes `file` (`string`); returns `boolean`.*

- Sets `pids` to `undefined`.
- Tries to updates `pids = fs.readdirSync("/proc").filter((name) => /^\d+$/.test(name))`; if that fails, returns `false`.
- Returns the result of `pids.some((pid) => { try { return fs.readdirSync(`/proc/${pid}/fd`).some((fd) => fs.rea…`.

*Source: [box.ts:707–713](../../../../../packages/vibestack/src/remote/box.ts#L707-L713)*

### `clearStaleGitLocks(bare, wt, key)`

Removes the git locks a run of this worktree could trip on, when they are stale: the box worktree's index.lock, and the ref locks of its refs and packed-refs in the repository. A lock from before this boot is stale; a newer one only when it is old and no process has it open, as a git that a stop and resume kept alive still has. Called under the worktree's lock, so no git of the runner's for this worktree holds one.

*Takes `bare` (`string`), `wt` (`string`), and `key` (`string`).*

- Sets `locks` to `[path.join(bare, "packed-refs.lock")]`.
- **Tries the following:**
  - Calls `path.join(wt, ".git")` (as `dotGit`).
  - Appends `path.join(fs.statSync(dotGit).isFile() ? path.resolve(wt, f…` to `locks`.
  **On failure:** handles it with ``.
- **Tries the following:**
  - Calls `path.join(bare, "refs", "vs", key)` (as `refs`).
  - **For each `name` in `fs.readdirSync(refs, { recursive: true, encoding: "utf8" })`:**
    - If `name` ends with `".lock"`, appends `path.join(refs, name)` to `locks`.
  **On failure:** handles it with ``.
- Calls `bootedAt()` — When this boot of the box began (epoch ms); 0 where the kernel does not say. (as `booted`).
- **For each `lock` in `locks`:**
  - Sets `mtimeMs` to `fs.statSync(lock, { throwIfNoEntry: false })?.mtimeMs`.
  - If `mtimeMs` is present and `mtimeMs` is below `booted` or `Date.now() - mtimeMs` exceeds `STALE_GIT_LOCK_MS` and `!heldOpen(lock)`, calls `fs.rmSync(lock, { force: true })`.

*Source: [box.ts:721–736](../../../../../packages/vibestack/src/remote/box.ts#L721-L736)*

### `materialize(run, bare, wt, state)`

Moves the box worktree to `state`, rewriting only the laptop's news.

*Takes `run` (`RunRequest`), `bare` (`string`), `wt` (`string`), and `state` (`Sha`).*

- Sets `inRef` to ``refs/vs/${run.key}/in``.
- Calls `clearStaleGitLocks(bare, wt, run.key)` — Removes the git locks a run of this worktree could trip on, when they are stale: the box worktree's index.lock, and the ref locks of its refs and packed-refs in the repository. A lock from before this boot is stale; a newer one only when it is old and no process has it open, as a git that a stop and resume kept alive still has. Called under the worktree's lock, so no git of the runner's for this worktree holds one..
- **If** `!fs.existsSync(path.join(wt, ".git"))`:
  - Calls `send({ t: "phase", phase: "worktree", detail: `checking out ${wt}` })`.
  - Awaits `git(bare, ["worktree", "prune"])`.
  - Calls `fs.rmSync(wt, { recursive: true, force: true })`.
  - Awaits `git(bare, ["worktree", "add", "-q", "--detach", "--force", wt, state])`.
- **Otherwise:**
  - Calls `refValue(bare, inRef)` (as `base`).
  - **If** `base`:
    - Awaits `applyDelta(wt, base, state, "target-wins", undefined, (file) => run.needs.outputs.some(…`.
  - **Otherwise:**
    - Awaits `git(wt, ["checkout", "-q", "-f", "--detach", state])`.
- Awaits `git(bare, ["update-ref", inRef, state])`.
- Calls `path.join(ROOT, "state", run.key, "head")` (as `headFile`).
- **If** `run.head` and `hasCommit(bare, run.head)` and `readTrimmed(headFile)` is not `run.head`:
  - Awaits `git(wt, ["update-ref", "--no-deref", "HEAD", run.head])`.
  - Awaits `git(wt, ["reset", "-q", run.head])`.
  - **If** `fs.existsSync(path.join(wt, ".gitmodules"))`:
    - Calls `send({ t: "phase", phase: "worktree", detail: "updating submodules" })`.
    - Calls `githubCredConfig(active?.originToken ?? null)` — Scopes the client's GitHub token strictly to https://github.com via an atomically-installed credential helper. (as `auth`).
    - Sets `update` to `(depth: string[]) => git(wt, [...auth.args, "submodule", "update", "--init", "--rec…`.
    - Awaits `update(["--depth", "1"]).then(() => null, () => update([]).then(() => null, (error: unk…` (as `failure`).
    - **If** `failure`:
      - Calls `failure.message.split("\n").filter((line) => line.trim())` (as `lines`).
      - Calls `say(`[remote] submodules not updated; the next run retries: ${lines.find((line) => /fat…`.
      - Returns.
  - Calls `fs.writeFileSync(headFile, run.head)`.

*Source: [box.ts:739–772](../../../../../packages/vibestack/src/remote/box.ts#L739-L772)*

### `githubCredConfig(token, rootDir?)`

Scopes the client's GitHub token strictly to https://github.com via an atomically-installed credential helper.

*Takes `token` (`string | null`) and optional `rootDir`; returns `{ readonly args: readonly string[]; readonly env: Readonly<Record<string, string>>; }`.*

- Returns `{ args: [], env: {} }` if `token` is missing or false.
- Calls `path.join(rootDir, "github-cred.sh")` (as `helper`).
- Calls `(() => { try { return fs.readFileSync(helper, "utf8"); } catch { return ""; } })()` (as `existing`).
- If `existing` is not `GITHUB_CRED_SCRIPT`, calls `writeAtomically(helper, GITHUB_CRED_SCRIPT, { mode: 0o700 })`.
- Sets `quoted` to ``'${helper.replaceAll("'", `'\\''`)}'``.
- Returns `{ args: ["-c", `credential.https://github.com.helper=!${quoted}`], env: { VS_GIT_TOKEN: t…`.

*Source: [box.ts:777–784](../../../../../packages/vibestack/src/remote/box.ts#L777-L784)*

### `runShell(session, command, cwd, env, limit)`

Setup, provision and start commands get the run's limit, so an install cannot take the box down either.

*Takes `session` (`Session`), `command` (`string`), `cwd` (`string`), `env` (`NodeJS.ProcessEnv`), and `limit` (`number`); returns `Promise<number>`.*

Returns `new Promise((resolve) => { if (session.cancelled) { resolve(130); return; } const argv = …`.

*Source: [box.ts:789–800](../../../../../packages/vibestack/src/remote/box.ts#L789-L800)*

### `readNumber(file)`

------------------------------------------------------------- memory

*Takes `file` (`string`); returns `number | null`.*

- **Tries the following:**
  - Calls `fs.readFileSync(file, "utf8").trim()` (as `value`).
  - Returns `value === "max" ? null : Number(value)`.
  **On failure:**
    - Returns `null`.

*Source: [box.ts:804–809](../../../../../packages/vibestack/src/remote/box.ts#L804-L809)*

### `capacity()`

Total memory this box may use: RAM, or the box's own cgroup limit when lower.

*Returns `number`.*

Returns the result of `Math.min(os.totalmem(), readNumber("/sys/fs/cgroup/memory.max") ?? Infinity)`.

*Source: [box.ts:812–814](../../../../../packages/vibestack/src/remote/box.ts#L812-L814)*

### `reservations()`

Returns the result of `path.join(ROOT, "reservations")`.

*Source: [box.ts:819](../../../../../packages/vibestack/src/remote/box.ts#L819)*

### `waitingRuns()`

Runs waiting to be admitted, each `<run>.json` with what it would reserve and when it asked.

Returns the result of `path.join(ROOT, "waiting")`.

*Source: [box.ts:821](../../../../../packages/vibestack/src/remote/box.ts#L821)*

### `liveWaiters()`

The runs still waiting whose agents still run, oldest first; the others' files are removed.

*Returns `{ runId: string; pid: number; bytes: number; started: number; }[]`.*

Calls `fs.mkdirSync(waitingRuns(), { recursive: true })`, then returns the result of `fs.readdirSync(waitingRuns()).flatMap((name) => { const file = path.join(waitingRuns(),…`.

*Source: [box.ts:824–836](../../../../../packages/vibestack/src/remote/box.ts#L824-L836)*

### `liveReservations()`

*Returns `(Reservation & { runId: string; })[]`.*

Calls `fs.mkdirSync(reservations(), { recursive: true })`, then returns the result of `fs.readdirSync(reservations()).flatMap((name) => { const file = path.join(reservations(…`.

*Source: [box.ts:838–851](../../../../../packages/vibestack/src/remote/box.ts#L838-L851)*

### `gb(bytes)`

*Takes `bytes` (`number`); returns `string`.*

Returns the result of `(bytes / 1024 ** 3).toFixed(1)`.

*Source: [box.ts:853](../../../../../packages/vibestack/src/remote/box.ts#L853)*

### `sliceDir()`

The cgroup every run's scope sits in, and one run's scope.

Calls `os.userInfo()` (as `user`), then returns the result of `path.join("/sys/fs/cgroup/user.slice", `user-${user.uid}.slice`, `user@${user.uid}.serv…`.

*Source: [box.ts:856–859](../../../../../packages/vibestack/src/remote/box.ts#L856-L859)*

### `scopeDirOf(runId)`

*Takes `runId` (`string`).*

Returns the result of `path.join(sliceDir(), `vs-${runId}.scope`)`.

*Source: [box.ts:860](../../../../../packages/vibestack/src/remote/box.ts#L860)*

### `othersInSlice(own)`

Whether anything but the cgroup at `own` has processes in the slice the runs share: another run, a setup, a test's agent.

*Takes `own` (`string`); returns `boolean`.*

Calls `path.join("/sys/fs/cgroup/user.slice", `user-${os.userInfo().uid}.slice`, `user@${os.us…` (as `shared`), sets `inside` to `(dir: string): boolean => { let names: string[]; try { names = fs.readdirSync(dir, …`, and returns the result of `inside(shared)`.

*Source: [box.ts:863–876](../../../../../packages/vibestack/src/remote/box.ts#L863-L876)*

### `holdsIn(dir)`

What a cgroup holds that the kernel cannot take back; 0 where there is no such cgroup.

*Takes `dir` (`string`); returns `number`.*

Calls `readNumber(path.join(dir, "memory.current"))` — ------------------------------------------------------------- memory (as `current`), then returns `current === null || !Number.isFinite(current) ? 0 : workingSet(current, readText(path.joi…`.

*Source: [box.ts:879–882](../../../../../packages/vibestack/src/remote/box.ts#L879-L882)*

### `heldBy(live, slice)`

What `live` runs take of the share runs have, each its reservation or what its scope holds, with the slice's holding when `slice`.

*Takes `live` (`readonly (Reservation & { runId: string })[]`) and `slice` (`boolean`); returns `number`.*

Returns the result of `heldByRuns(live.map((r) => ({ reserved: r.bytes, holds: holdsIn(scopeDirOf(r.runId)) })…`.

*Source: [box.ts:885–886](../../../../../packages/vibestack/src/remote/box.ts#L885-L886)*

### `raiseLimits()`

Once a run ended, gives each run still going what the box can now spare it. Limits only rise here, so no run is cut below what it holds; a run's own monitor sees its new limit.

Returns if `!canScope()`, then awaits `withLock(ROOT, () => { const live = liveReservations(); for (const run of live) { if (r…` — Locks `<dir>/lock` for one machine's processes.

*Source: [box.ts:892–904](../../../../../packages/vibestack/src/remote/box.ts#L892-L904)*

### `admit(session, runId, reservation, limit)`

Waits its turn, until what the live runs take (each its reservation or what it holds, whichever is more) plus this reservation, and that of the run that has waited longest, fits. A run alone with none ahead of it always starts. After MEMORY_WAIT_MS a run starts anyway, limited to the room left (at least 1 GB), so it cannot push the runs already going out of memory. Resolves with the time waited and the limit the run starts with.

*Takes `session` (`Session`), `runId` (`string`), `reservation` (`Reservation`), and `limit` (`number`); asynchronously returns `Promise<{ waitedMs: number; limit: number; }>`.*

- Calls `Date.now()` (as `started`).
- Calls `ceiling()` — Most a single run may use, and all runs together: the rest stays for sshd and the agent. (as `total`).
- Sets `granted` to `limit`.
- Sets `told` to `""`.
- Calls `path.join(waitingRuns(), `${runId}.json`)` (as `waiting`).
- **Runs with guaranteed cleanup:**
  - **For ; ; :**
    - Returns `{ waitedMs: Date.now() - started, limit }` if `session.cancelled`.
    - Awaits `withLock(ROOT, () => { const live = liveReservations(); const reserved = heldBy(live, t…` — Locks `<dir>/lock` for one machine's processes. (as `admitted`).
    - Returns `{ waitedMs: Date.now() - started, limit: granted }` if `admitted`.
    - Awaits `sleep(1000)`.
  **Always afterwards:** calls `fs.rmSync(waiting, { force: true })`.

*Source: [box.ts:913–949](../../../../../packages/vibestack/src/remote/box.ts#L913-L949)*

### `PAGE`

*Returns `number`.*

Calls `(() => { const out = spawnSync("getconf", ["PAGESIZE"], { encoding: "utf8" }); const pa…` (as `PAGE`).

*Source: [box.ts:951–955](../../../../../packages/vibestack/src/remote/box.ts#L951-L955)*

### `processes()`

Every process by pid.

*Returns `Map<number, ProcessInfo>`.*

- Sets `out` to `new Map<number, ProcessInfo>()`.
- Sets `names` to `undefined`.
- Tries to updates `names = fs.readdirSync("/proc")`; if that fails, returns `out`.
- **For each `name` in `names`:**
  - If `!/^\d+$/.test(name)`, skips to the next iteration.
  - **Tries the following:**
    - Calls `fs.readFileSync(`/proc/${name}/stat`, "utf8")` (as `stat`).
    - Calls `stat.slice(stat.lastIndexOf(")") + 2).split(" ")` (as `fields`).
    - Sets `cpu` to `Number(fields[11]) + Number(fields[12]) + Number(fields[13]) + Number(fields[14])`.
    - Saves `Number(name)` in `out`.
    **On failure:** handles it with ``.
- Returns `out`.

*Source: [box.ts:961–975](../../../../../packages/vibestack/src/remote/box.ts#L961-L975)*

### `listeningPorts(pids)`

TCP ports in LISTEN state owned by processes of the group.

*Takes `pids` (`readonly number[]`); returns `Set<number>`.*

- Sets `inodes` to `new Map<string, number>()`.
- **For each `file` in `["/proc/net/tcp", "/proc/net/tcp6"]`:**
  - Sets `table` to `undefined`.
  - Tries to updates `table = fs.readFileSync(file, "utf8")`; if that fails, skips to the next iteration.
  - **For each `line` in `table.split("\n").slice(1)`:**
    - Calls `line.trim().split(/\s+/)` (as `cols`).
    - If `cols[3]` is not "0A", skips to the next iteration.
    - Saves `cols[9]!` in `inodes`.
- Sets `ports` to `new Set<number>()`.
- **For each `pid` in `pids`:**
  - Sets `fds` to `undefined`.
  - Tries to updates `fds = fs.readdirSync(`/proc/${pid}/fd`)`; if that fails, skips to the next iteration.
  - **For each `fd` in `fds`:**
    - **Tries the following:**
      - Sets `inode` to `fs.readlinkSync(`/proc/${pid}/fd/${fd}`).match(/^socket:\[(\d+)\]$/)?.[1]`.
      - If `inode` and `inodes` already contains `inode`, calls `ports.add(inodes.get(inode)!)`.
      **On failure:** handles it with ``.
- Returns `ports`.

*Source: [box.ts:978–1001](../../../../../packages/vibestack/src/remote/box.ts#L978-L1001)*

### `readProcRss(pid)`

*Takes `pid` (`number`); returns `number`.*

- **Tries the following:**
  - Calls `fs.readFileSync(`/proc/${pid}/stat`, "utf8")` (as `stat`).
  - Calls `stat.slice(stat.lastIndexOf(")") + 2).split(" ")` (as `fields`).
  - Returns `Number(fields[21]) * PAGE || 0`.
  **On failure:**
    - Returns `0`.

*Source: [box.ts:1003–1009](../../../../../packages/vibestack/src/remote/box.ts#L1003-L1009)*

### `cgroupSample(cgDir)`

*Takes `cgDir` (`string`); returns `{ pids: number[]; rss: number; } | null`.*

- Sets `raw` to `undefined`.
- Tries to updates `raw = fs.readFileSync(path.join(cgDir, "cgroup.procs"), "utf8")`; if that fails, returns `null`.
- Calls `raw.trim().split("\n").map(Number).filter((pid) => Number.isSafeInteger(pid) && pid > 0)` (as `pids`).
- Sets `rss` to `0`.
- **For each `pid` in `pids`:**
  - Updates `rss += readProcRss(pid)`.
- Returns `{ pids, rss }`.

*Source: [box.ts:1011–1018](../../../../../packages/vibestack/src/remote/box.ts#L1011-L1018)*

### `mostOf(seen)`

Each count at the most any of `seen` read.

*Takes `seen` (`readonly ScopeMemory[]`); returns `ScopeMemory`.*

Returns `{ peak: Math.max(...seen.map((m) => m.peak)), swapped: Math.max(...seen.map((m) => m.swap…`.

*Source: [box.ts:1034–1037](../../../../../packages/vibestack/src/remote/box.ts#L1034-L1037)*

### `readText(file)`

*Takes `file` (`string`).*

- Tries to returns the result of `fs.readFileSync(file, "utf8")`; if that fails, returns `""`.

*Source: [box.ts:1039](../../../../../packages/vibestack/src/remote/box.ts#L1039)*

### `scopeMemory(peak, events, swapPeak?)`

Pure. A cgroup's memory.peak, memory.events and memory.swap.peak as numbers (ScopeMemory).

*Takes `peak` (`string`), `events` (`string`), and optional `swapPeak` (`string`); returns `ScopeMemory`.*

Sets `swapped` to `Number(swapPeak.trim()) || 0`, then returns `{ peak: (Number(peak.trim()) || 0) + swapped, swapped, oomKills: Number(events.match(/^oo…`.

*Source: [box.ts:1042–1045](../../../../../packages/vibestack/src/remote/box.ts#L1042-L1045)*

### `readScopeMemory(dir)`

*Takes `dir` (`string`); returns `ScopeMemory`.*

Returns the result of `scopeMemory(readText(path.join(dir, "memory.peak")), readText(path.join(dir, "memory.ev…` — Pure. A cgroup's memory.peak, memory.events and memory.swap.peak as numbers (ScopeMemory).

*Source: [box.ts:1047](../../../../../packages/vibestack/src/remote/box.ts#L1047)*

### `readAccounting(prefix)`

*Takes `prefix` (`string`); returns `ScopeMemory`.*

- Calls `scopeMemory(readText(`${prefix}.peak`), readText(`${prefix}.events`), readText(`${prefi…` — Pure. A cgroup's memory.peak, memory.events and memory.swap.peak as numbers (ScopeMemory). (as `measured`).
- Calls `fs.rmSync(`${prefix}.peak`, { force: true })`.
- Calls `fs.rmSync(`${prefix}.swap`, { force: true })`.
- Calls `fs.rmSync(`${prefix}.events`, { force: true })`.
- Calls `fs.rmSync(`${prefix}.cg`, { force: true })`.
- Returns `measured`.

*Source: [box.ts:1049–1056](../../../../../packages/vibestack/src/remote/box.ts#L1049-L1056)*

### `freshSelfInfo()`

*Returns `string | null`.*

Returns `selfInfo && Date.now() - selfInfo.at < SELF_INFO_MS ? selfInfo.stdout : null`.

*Source: [box.ts:1072](../../../../../packages/vibestack/src/remote/box.ts#L1072)*

### `shuttingDown()`

*Returns `string | null`.*

- Returns `null` if `process.env.BOAT_ID` is missing or false.
- Calls `freshSelfInfo()` (as `stdout`).
- **If** `stdout` is null:
  - Calls `spawnSync("boat", ["info", "self", "--json"], { encoding: "utf8", timeout: 10_000, env:…` (as `asked`).
  - Updates `stdout = asked.status === 0 ? asked.stdout : ""`.
  - If `stdout`, updates `selfInfo = { at: Date.now(), stdout }`.
- Sets `state` to `""`.
- Tries to updates `state = String((JSON.parse(stdout) as { sandbox?: { state?: unknown…`; if that fails, handles it with ``.
- Returns ``the box is shutting down: boat reports it ${state}`` if `state` and `!BOAT_ON.test(state)`.
- Calls `os.userInfo()` (as `user`).
- Returns `null` if `!fs.existsSync(path.join(LINGER_DIR, user.username))`.
- Sets `runtime` to `process.env.XDG_RUNTIME_DIR || `/run/user/${user.uid}``.
- Returns `fs.existsSync(path.join(runtime, "systemd", "private")) || fs.existsSync(path.join(runtim…`.

*Source: [box.ts:1074–1089](../../../../../packages/vibestack/src/remote/box.ts#L1074-L1089)*

### `sandboxOf(stayOn)`

Pure. The sandbox a stay-on command renews by name (`boat extend <id>`), if it names one.

*Takes `stayOn` (`StayOn`); returns `string | undefined`.*

Sets `[command, verb, sandbox]` to `stayOn.argv`, then returns `sandbox` if `command` and `path.basename(command)` is "boat" and `verb` is "extend" and `sandbox` and `sandbox` is not "self" and `/^\w[\w-]*$/.test(sandbox)`.

*Source: [box.ts:1099–1102](../../../../../packages/vibestack/src/remote/box.ts#L1099-L1102)*

### `sliceOomKills()`

Processes the kernel has killed for memory in the slice every run's scope sits in; 0 where there is no slice.

*Returns `number`.*

Calls `os.userInfo()` (as `user`), calls `path.join("/sys/fs/cgroup/user.slice", `user-${user.uid}.slice`, `user@${user.uid}.serv…` (as `file`), and returns the result of `Number(readText(file).match(/^oom_kill (\d+)/m)?.[1] ?? 0)`.

*Source: [box.ts:1104–1108](../../../../../packages/vibestack/src/remote/box.ts#L1104-L1108)*

### `ceiling()`

Most a single run may use, and all runs together: the rest stays for sshd and the agent.

*Returns `number`.*

Returns the result of `Math.floor(capacity() * BOX_SHARE)`.

*Source: [box.ts:1110](../../../../../packages/vibestack/src/remote/box.ts#L1110)*

### `canScope()`

*Returns `boolean`.*

- Returns `scopes` if `scopes` is not null.
- Calls `bootId()` (as `boot`).
- Calls `ceiling()` — Most a single run may use, and all runs together: the rest stays for sshd and the agent. (as `limit`).
- Sets `cacheFile` to `path.join(ROOT, `scoped-${boot}-${limit}`)` when `boot`, otherwise `""`.
- **If** `cacheFile`:
  - **Tries the following:**
    - Calls `fs.readFileSync(cacheFile, "utf8").trim()` (as `cached`).
    - Returns `scopes = cached === "1"` if `cached` is "1" or `cached` is "0".
    - Returns `scopes = false` if `Date.now() - Number(/^0:(\d+)$/.exec(cached)?.[1] ?? 0)` is below `SCOPE_RETRY_MS`.
    **On failure:** handles it with ``.
- Calls `fs.existsSync(path.join(LINGER_DIR, os.userInfo().username))` (as `lingers`).
- Updates `scopes = lingers && spawnSync("systemd-run", ["--user", "--scope", "…`.
- **If** `cacheFile`:
  - **Tries the following:**
    - Calls `fs.mkdirSync(ROOT, { recursive: true })`.
    - **For each `name` in `fs.readdirSync(ROOT)`:**
      - If `name` starts with `"scoped-"` and `path.join(ROOT, name)` is not `cacheFile`, calls `fs.rmSync(path.join(ROOT, name), { force: true })`.
    - Calls `fs.writeFileSync(cacheFile, scopes ? "1\n" : lingers ? `0:${Date.now()}\n` : "0\n")`.
    **On failure:** handles it with ``.
- Returns `scopes`.

*Source: [box.ts:1121–1146](../../../../../packages/vibestack/src/remote/box.ts#L1121-L1146)*

### `appendRunsLog(file, entry)`

*Takes `file` (`string`) and `entry`.*

Returns the result of `appendJsonlRotated(file, entry, path.join(path.dirname(file), "runs-log.lock"))`.

*Source: [box.ts:1148](../../../../../packages/vibestack/src/remote/box.ts#L1148)*

### `runBoxMaintenance(bare, currentRunId)`

*Takes `bare` (`string`) and `currentRunId` (`string`).*

- Calls `Date.now()` (as `now`).
- **Tries the following:**
  - Calls `path.join(bare, ".vs-last-gc")` (as `gcStamp`).
  - Calls `fs.statSync(gcStamp, { throwIfNoEntry: false })` (as `gcStat`).
  - Sets `refStat` to `gcStat ?? fs.statSync(path.join(bare, "config"), { throwIfNoEntry: false })`.
  - **If** `refStat` and `now - refStat.mtimeMs` exceeds `MAINTENANCE_INTERVAL_MS`:
    - Calls `fs.writeFileSync(gcStamp, `${now}\n`)`.
    - Calls `spawn("git", ["gc", "--prune=7.days.ago", "--quiet"], { cwd: bare, detached: true, stdi…`.
  - **Otherwise:**
    - If `gcStat` is missing or false, calls `fs.writeFileSync(gcStamp, `${now}\n`)`.
  **On failure:** handles it with ``.
- **Tries the following:**
  - Calls `path.join(ROOT, ".last-agent-prune")` (as `agentStamp`).
  - Calls `fs.statSync(agentStamp, { throwIfNoEntry: false })` (as `agentStat`).
  - Returns if `agentStat` and `now - agentStat.mtimeMs` is at most `MAINTENANCE_INTERVAL_MS`.
  - Calls `fs.writeFileSync(agentStamp, `${now}\n`)`.
  - Calls `path.join(ROOT, "agent")` (as `agentsDir`).
  - **If** `fs.existsSync(agentsDir)`:
    - Calls `path.basename(import.meta.dirname)` (as `currentAgent`).
    - **For each `entry` in `fs.readdirSync(agentsDir, { withFileTypes: true })`:**
      - If `entry.name` is `currentAgent`, skips to the next iteration.
      - Calls `path.join(agentsDir, entry.name)` (as `full`).
      - Calls `fs.lstatSync(full, { throwIfNoEntry: false })` (as `stat`).
      - If `stat` and `now - stat.mtimeMs` exceeds `AGENT_RETENTION_MS`, calls `fs.rmSync(full, { recursive: true, force: true })`.
  - Calls `runsDir()` (as `rDir`).
  - Sets `liveRuns` to `new Set<string>([currentRunId])`.
  - **If** `fs.existsSync(rDir)`:
    - Calls `fs.readdirSync(rDir)` (as `entries`).
    - **For each `name` in `entries`:**
      - If `name` does not end with `".sock"`, skips to the next iteration.
      - Calls `name.slice(0, -5)` (as `id`).
      - If `id` is `currentRunId`, skips to the next iteration.
      - Calls `path.join(rDir, name)` (as `full`).
      - Awaits `connectTo(full)` (as `probe`).
      - **If** `probe`:
        - Calls `probe.destroy()`.
        - Calls `liveRuns.add(id)`.
      - **Otherwise:**
        - Calls `fs.lstatSync(full, { throwIfNoEntry: false })` (as `stat`).
        - If `stat` and `now - stat.mtimeMs` exceeds `ORPHAN_RUN_AGE_MS`, calls `fs.rmSync(full, { force: true })`.
    - **For each `name` in `entries`:**
      - If `name` does not end with `".log"`, skips to the next iteration.
      - Calls `name.slice(0, -4)` (as `id`).
      - If `liveRuns` already contains `id`, skips to the next iteration.
      - Calls `path.join(rDir, name)` (as `full`).
      - Calls `fs.lstatSync(full, { throwIfNoEntry: false })` (as `stat`).
      - If `stat` and `now - stat.mtimeMs` exceeds `ORPHAN_RUN_AGE_MS`, calls `fs.rmSync(full, { force: true })`.
  - Calls `path.join(ROOT, "state")` (as `statesDir`).
  - **If** `fs.existsSync(statesDir)`:
    - **For each `wtEntry` in `fs.readdirSync(statesDir, { withFileTypes: true })`:**
      - If `!wtEntry.isDirectory()`, skips to the next iteration.
      - Calls `path.join(statesDir, wtEntry.name)` (as `wtState`).
      - **For each `name` in `fs.readdirSync(wtState)`:**
        - Calls `name.match(/^run-(.+)\.(?:peak|swap|events|cg)$/)` (as `match`).
        - If `match` is missing or false or `liveRuns` already contains `match[1]!`, skips to the next iteration.
        - Calls `path.join(wtState, name)` (as `full`).
        - Calls `fs.lstatSync(full, { throwIfNoEntry: false })` (as `stat`).
        - If `stat` and `now - stat.mtimeMs` exceeds `ORPHAN_RUN_AGE_MS`, calls `fs.rmSync(full, { force: true })`.
  **On failure:** handles it with ``.

*Source: [box.ts:1153–1223](../../../../../packages/vibestack/src/remote/box.ts#L1153-L1223)*

### `keepZswap()`

Turns zswap on again where bootstrap set it up and the box came up without it. Boat boxes resumed from a stop came up with zswap off though systemd-tmpfiles-setup had run, and their runs past a limit were killed rather than compressed.

Returns if `readTrimmed("/sys/module/zswap/parameters/enabled")` is "Y" or `!fs.existsSync(ZSWAP_CONF)`, then calls `spawnSync("sudo", ["-n", "systemd-tmpfiles", "--create", ZSWAP_CONF], { stdio: "ignore"…`.

*Source: [box.ts:1241–1244](../../../../../packages/vibestack/src/remote/box.ts#L1241-L1244)*

### `inScope(limit, argv, unit?)`

OOMPolicy=continue keeps systemd from SIGTERMing the rest of the scope when the kernel kills a process.

*Takes `limit` (`number`), `argv` (`readonly string[]`), and optional `unit` (`string`); returns `string[]`.*

Calls `keepZswap()` — Turns zswap on again where bootstrap set it up and the box came up without it. Boat boxes resumed from a stop came up with zswap off though systemd-tmpfiles-setup had run, and their runs past a limit were killed rather than compressed, calls `spawnSync("systemctl", ["--user", "set-property", "--runtime", SLICE, `MemoryMax=${ceil…`, updates `supportsLiteralScopeArgs ??= spawnSync("systemd-run", ["--help"], { encoding: "utf8", ti…`, and returns `[ "systemd-run", "--user", "--scope", "--quiet", "--collect", `--slice=${SLICE}`, ...(sup…`.

*Source: [box.ts:1247–1259](../../../../../packages/vibestack/src/remote/box.ts#L1247-L1259)*

### `pruneRefs(bare, prefix, keep, current)`

Keeps `current` and the newest refs under a prefix, `keep` in all: ref names lead with their run's time, and snapshot commits all share one date.

*Takes `bare` (`string`), `prefix` (`string`), `keep` (`number`), and `current` (`string`).*

Calls `(await git(bare, ["for-each-ref", "--sort=-refname", "--format=%(refname)", prefix])).t…` (as `refs`), calls `refs.slice(keep - 1)` (as `obsolete`), returns if `obsolete.length` is missing or false, and awaits `git(bare, ["update-ref", "--stdin"], { input: obsolete.map((ref) => `delete ${ref}\n`).…`.

*Source: [box.ts:1262–1267](../../../../../packages/vibestack/src/remote/box.ts#L1262-L1267)*

### `sharedCache(run, wt)`

What a run uses of the machine's shared cache. `turbo`: the credentials for every turbo run on the box, not only the ones vibestack's task runner wraps (`turbo run dev` directly), when any turbo.json in the worktree names the same cache; the box token, when the machine has one, so box artifacts stay in the box namespace. `packs`: the shared spec results the client granted. A box token the cache worker turns away (asked once per run) is one line and neither, so nothing fails against it all run long.

*Takes `run` (`RunRequest`) and `wt` (`string`); asynchronously returns `Promise<{ turbo: NodeJS.ProcessEnv; packs: PackRemote | null; }>`.*

- Calls `turboCache(wt, HOME)` (as `turbo`).
- Sets `box` to `run.packs ?? (turbo?.role === "box" ? turbo : null)`.
- Sets `off` to `box !== null && await refused(box)`.
- If `off`, calls `say(`[remote] the shared cache at ${box.apiUrl} does not accept this machine's boxToken…`.
- Returns `{ turbo: turbo && !(off && turbo.role === "box") ? { TURBO_API: turbo.apiUrl, TURBO_TOKEN…`.

*Source: [box.ts:1278–1284](../../../../../packages/vibestack/src/remote/box.ts#L1278-L1284)*

### `cannotStart(program, cwd, searchPath)`

Why a command cannot start (missing directory or program), checked before spawning, so a scope wrapper's shell cannot turn it into an ordinary exit.

*Takes `program` (`string`), `cwd` (`string`), and `searchPath` (`string`).*

- Sets `missing` to `(message: string) => Object.assign(new Error(message), { code: "ENOENT" })`.
- If `!fs.statSync(cwd, { throwIfNoEntry: false })?.isDirectory()`, returns the result of `missing(`no directory ${cwd}`)`.
- Sets `candidates` to `[path.resolve(cwd, program)]` when `program.includes("/")`, otherwise `searchPath.split(":").filter…`.
- Sets `runnable` to `(file: string) => { try { fs.accessSync(file, fs.constants.X_OK); return fs.statSyn…`.
- Returns `candidates.some(runnable) ? null : missing(`${program}: command not found`)`.

*Source: [box.ts:1290–1298](../../../../../packages/vibestack/src/remote/box.ts#L1290-L1298)*

### `systemChrome()`

The box's own Chrome for Bombadil (CHROME), when the box ships one: on boat sandboxes Bombadil's navigations time out in Playwright's Chromium and pass in the system Chrome. Playwright's browser tests keep their own Chromium.

*Returns `NodeJS.ProcessEnv`.*

Returns `{}` if `process.env.CHROME`, finds the matching item in `["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable"]` ((file) => fs.existsSync(file)) (as `chrome`), and returns `chrome ? { CHROME: chrome } : {}`.

*Source: [box.ts:1305–1309](../../../../../packages/vibestack/src/remote/box.ts#L1305-L1309)*

### `size(bytes)`

------------------------------------------------------------- lazy outputs

*Takes `bytes` (`number`); returns `string`.*

Returns `bytes >= 1024 ** 3 ? `${gb(bytes)} GB` : bytes >= 1024 ** 2 ? `${(bytes / 1024 ** 2).toFi…`.

*Source: [box.ts:1313](../../../../../packages/vibestack/src/remote/box.ts#L1313)*

### `bytesOf(wt, files)`

*Takes `wt` (`string`) and `files` (`readonly PathDelta[]`); returns `number`.*

Returns the result of `files.reduce((sum, file) => sum + (fs.lstatSync(path.join(wt, file.path), { throwIfNoEn…`.

*Source: [box.ts:1314](../../../../../packages/vibestack/src/remote/box.ts#L1314)*

### `sayStayed(needs, bare, wt, stateDir, left)`

Says in one line what a run left on the box (`left`: the lazy outputs that differ from what the laptop holds) and how to get it, when that changed since the worktree's last run said so.

*Takes `needs` (`Requirements`), `bare` (`string`), `wt` (`string`), `stateDir` (`string`), and `left` (`readonly PathDelta[]`).*

- Calls `left.filter((file) => file.target !== null)` (as `stayed`).
- Calls `path.join(stateDir, "stayed")` (as `mark`).
- Sets `now` to `stayed.length ? (await git(bare, ["hash-object", "--stdin"], { input: stayed.map((f…`.
- Returns if `now` is `fs.readFileSync(mark, { encoding: "utf8", flag: "a+" })`.
- Calls `fs.writeFileSync(mark, now)`.
- Returns if `stayed.length` is missing or false.
- Sets `globs` to `new Set(stayed.map((file) => needs.lazyOutputs.find((glob) => path.matchesGlob(file…`.
- Calls `say(`[remote] ${stayed.length} file${stayed.length === 1 ? "" : "s"} (${size(bytesOf(wt…`.

*Source: [box.ts:1320–1329](../../../../../packages/vibestack/src/remote/box.ts#L1320-L1329)*

### `pull(repoKey, key)`

`box.ts pull <repoKey> <worktreeKey>`, with `{ globs, needs }` on stdin: commits the lazy outputs the worktree holds now (those matching `globs`, when there are any) on an empty commit and prints the pair for the client to fetch.

*Takes `repoKey` (`string`) and `key` (`string`).*

- Calls `JSON.parse(fs.readFileSync(0, "utf8"))` (as `{ globs, needs }`).
- Calls `path.join(ROOT, "repos", `${repoKey}.git`)` (as `bare`).
- Calls `path.join(ROOT, "state", key)` (as `stateDir`).
- Calls `path.join(stateDir, "owned")` (as `owned`).
- Sets `wt` to `fs.readFileSync(owned, "utf8")` when `fs.existsSync(owned)`, otherwise `""`.
- **If** `wt` is missing or false or `!fs.existsSync(path.join(wt, ".git"))`:
  - Calls `process.stdout.write(JSON.stringify({ files: 0 }) + "\n")`.
  - Returns.
- Awaits `withLock(stateDir, async () => { const held = await snapshot({ worktree: wt, indexFile:…` — Locks `<dir>/lock` for one machine's processes..

*Source: [box.ts:1335–1355](../../../../../packages/vibestack/src/remote/box.ts#L1335-L1355)*

### `attachStreamCoalescer(session, child)`

*Takes `session` (`Session`) and `child` (`ChildProcess`); returns `() => void`.*

- Sets `closed` to `false`.
- Sets `pendingOut` to `{ out: { chunks: [], bytes: 0, timer: null }, err: { chunks: [], bytes: 0, timer: n…`.
- Sets `flushStream` to `(stream: "out" | "err") => { const buf = pendingOut[stream]; if (buf.timer) { clear…`.
- Sets `enqueueStream` to `(stream: "out" | "err", chunk: Buffer) => { if (closed) return; const buf = pending…`.
- Sets `onOut` to `(chunk: Buffer) => enqueueStream("out", chunk)`.
- Sets `onErr` to `(chunk: Buffer) => enqueueStream("err", chunk)`.
- Calls `child.stdout!.on("data", onOut)`.
- Calls `child.stderr!.on("data", onErr)`.
- Calls `child.stdout!.off("data", onOut)`.
- Calls `child.stderr!.off("data", onErr)`.
- Calls `flushStream("out")`.
- Calls `flushStream("err")`.
- Updates `closed = true`.

*Source: [box.ts:1359–1393](../../../../../packages/vibestack/src/remote/box.ts#L1359-L1393)*

### `serve(session)`

------------------------------------------------------------- serve

*Takes `session` (`Session`).*

- Awaits `session.firstRun()` (as `run`).
- Returns if `run` is missing or false.
- Throws `Error` (`"invalid repository key"`) if `!NAME.test(run.repoKey)` or `!NAME.test(run.key)`.
- Sets `{ runId }` to `session`.
- Calls `path.join(ROOT, "repos", `${run.repoKey}.git`)` (as `bare`).
- Calls `path.join(ROOT, "state", run.key)` (as `stateDir`).
- Calls `fs.mkdirSync(stateDir, { recursive: true })`.
- Calls `Date.now()` (as `began`).
- Calls `Math.min(run.needs.memoryBytes, ceiling())` (as `limit`).
- Sets `record` to `(outcome: Outcome, exitCode: number, extra: Partial<RunRecord> = {}): RunRecord => …`.
- Sets `stop` to `() => send({ t: "exit", record: record("cancelled", 130) })`.
- Sets `down` to `() => { const why = shuttingDown(); if (why) session.down(why); return why !== null…`.
- Returns if `down()`.
- Sets `awaited` to `null`.
- Sets `live` to `null`.
- Sets `applyLive` to `() => undefined`.
- Updates `session.onPushed = (state, ref) => { if (awaited?.state === state) { awaited.r…`.
- If `run.stayOn`, awaits `restored({ cli: run.stayOn.argv[0]!, say, stop: session.whenCancelled, known: freshSelf…`.
- If `session.cancelled`, returns the result of `stop()`.
- Awaits `ensureRepo(bare)` — Makes the box's repository for `run` when it has none; true when this process did. It is made aside and renamed into place, so two first runs at once never both write its config, and none sees it half made. (as `created`).
- If `!hasCommit(bare, run.state)` and `created` or `run.upstream` is not null and `!hasCommit(bare, run.upstream)`, awaits `fetchOrigin(session, run, bare)` — Fetches origin's branches into the box's repository with a token the client sends for it, so history that origin has reaches the box from origin and never over the laptop's link..
- If `session.cancelled`, returns the result of `stop()`.
- If `run.upstream` is not null and `hasCommit(bare, run.upstream)`, awaits `git(bare, ["update-ref", `refs/vs/${run.key}/upstream`, run.upstream])`.
- **If** `!hasCommit(bare, run.state)`:
  - Sets `arrived` to `new Promise<void>((resolve) => { awaited = { state: run.state, resolve }; })`.
  - Updates `session.needsClient = true`.
  - Calls `send({ t: "need", state: run.state, repo: `~/.vibestack/repos/${run.repoKey}.git` })`.
  - Races `[arrived, session.whenCancelled]` and takes the first to finish.
  - Updates `session.needsClient = false`.
  - If `session.cancelled`, returns the result of `stop()`.
  - Throws `Error` if `!hasCommit(bare, run.state)`.
- Calls `worktreeDir(run, stateDir)` — The laptop's path when the box can host it, so error output names real local files. A directory the agent did not create is never taken over. (as `wt`).
- Sets `current` to `run.state`.
- Sets `starting` to `{ key: run.key, cwd: run.cwd, script: run.script, argv: run.argv, tree: run.tree, k…`.
- Sets `startedAgo` to `(older: { readonly startedAt: number }) => `started ${minutes(Date.now() - older.st…`.
- Sets `moveTo` to `(state: Sha) => withLock(stateDir, async () => { await materialize(run, bare, wt, s…`.
- Awaits `moveTo(current)`.
- Calls `send({ t: "synced", state: current })`.
- Races `[session.confirmed, session.whenCancelled]` and takes the first to finish.
- If `session.cancelled`, returns the result of `stop()`.
- Calls `superseded(runId, starting).filter((older) => stopJob(older.runId, "superseded"))` (as `replaced`).
- **For each `older` in `replaced`:**
  - Calls `say(`[remote] replaced run ${older.runId} (${startedAgo(older)})\n`)`.
- **For const deadline = Date.now() +…; Date.now() < deadline && !ses…; :**
  - Awaits `sleep(200)`.
- If `session.cancelled`, returns the result of `stop()`.
- Returns if `down()`.
- If `run.needs.memoryBytes` exceeds `limit`, calls `say(`[remote] ${run.script ?? run.argv[0]} asks for ${gb(run.needs.memoryBytes)} GB but…`.
- Calls `openDepot(run.home, wt)` (as `depot`).
- Calls `linkTurboCache(wt, depotPaths(depot, run.repoKey).turbo)` (as `turboLinked`).
- Runs `sharedCache(run, wt)` and `ensureNode(run.needs.node)` concurrently (as `[shared, nodeBin]`).
- If `session.cancelled`, returns the result of `stop()`.
- Calls `depotEnv({ depot, repoKey: run.repoKey, nodeBin, path: PATH, turboLinked })` (as `tools`).
- Sets `compileCache` to `process.env.NODE_COMPILE_CACHE || path.join(ROOT, "node-compile-cache")`.
- Sets `env` to `{ ...process.env, NODE_COMPILE_CACHE: compileCache, ...tools, ...shared.turbo, ...s…`.
- Awaits `pullPool({ depot, repoKey: run.repoKey, node: run.needs.node, packs: shared.packs }, se…` (as `initial`).
- If `session.cancelled`, returns the result of `stop()`.
- Calls `seedPool(depotPaths(depot, run.repoKey).pool, wt, depot.store)` (as `seeded`).
- Sets `setupEnv` to `{ ...env, CI: env.CI ?? "true" }`.
- Calls `Math.max(limit, Math.min(ceiling(), run.needs.setupMemoryBytes ?? limit))` (as `setupLimit`).
- Calls `sliceOomKills()` — Processes the kernel has killed for memory in the slice every run's scope sits in; 0 where there is no slice. (as `killedBefore`).
- Awaits `prepare({ run, worktree: wt, stateDir, depot, boot: bootId(), say, stopped: () => sessi…` (as `unprepared`).
- If `session.cancelled`, returns the result of `stop()`.
- **If** `unprepared`:
  - Returns if `down()`.
  - Sets `outOfMemory` to `sliceOomKills() > killedBefore`.
  - Sets `crowded` to `heldBy(liveReservations().filter((r) => r.runId !== runId), false) + setupLimit > c…`.
  - Calls `say(outOfMemory ? crowded ? `[remote] ${unprepared.phase} ran out of memory (exit ${unp…`.
  - Calls `send({ t: "exit", record: record("failed", unprepared.code) })`.
  - Returns.
- Sets `setupMs` to `Date.now() - began`.
- Calls `Math.min(limit, run.needs.watch ? WATCH_RESERVATION : run.needs.reserveBytes)` (as `wanted`).
- Awaits `admit(session, runId, { pid: process.pid, boot: bootId(), bytes: wanted, worktree: run.…` — Waits its turn, until what the live runs take (each its reservation or what it holds, whichever is more) plus this reservation, and that of the run that has waited longest, fits. A run alone with none ahead of it always starts. After MEMORY_WAIT_MS a run starts anyway, limited to the room left (at least 1 GB), so it cannot push the runs already going out of memory. Resolves with the time waited and the limit the run starts with. (as `admission`).
- Sets `{ waitedMs }` to `admission`.
- Calls `Math.min(wanted, admission.limit)` (as `reserve`).
- Updates `limit = Math.floor(spareLimit(admission.limit, ceiling(), heldBy(li…`.
- Calls `path.join(reservations(), `${runId}.json`)` (as `reservationFile`).
- **If** `session.cancelled`:
  - Calls `fs.rmSync(reservationFile, { force: true })`.
  - Returns the result of `stop()`.
- **If** `down()`:
  - Calls `fs.rmSync(reservationFile, { force: true })`.
  - Returns.
- Sets `scopeUnit` to ``vs-${runId}.scope`` when `canScope()`, otherwise `null`.
- Sets `scoped` to `scopeUnit !== null`.
- Calls `path.join(stateDir, `run-${runId}`)` (as `accounting`).
- Sets `argv` to `scopeUnit ? inScope(limit, ["/bin/sh", "-c", SCOPE_WRAPPER, "vs-run", accounting, .…`.
- Calls `Date.now()` (as `startedRun`).
- Throws `Error` if `run.cwd` is not "" and `!safePath(run.cwd)`.
- Calls `path.resolve(wt, run.cwd)` (as `runCwd`).
- Calls `path.resolve(wt)` (as `resolvedWt`).
- Throws `Error` if `runCwd` is not `resolvedWt` and `runCwd` does not start with `resolvedWt + path.sep`.
- Calls `cannotStart(run.argv[0]!, runCwd, env.PATH ?? "")` — Why a command cannot start (missing directory or program), checked before spawning, so a scope wrapper's shell cannot turn it into an ordinary exit. (as `missing`).
- Sets `child` to `null` when `missing`, otherwise `session.spawnTracked(argv[0]!, argv.slice(1), { cwd: runCwd, env, …`.
- Sets `spawnError` to `missing ?? (child && await new Promise<NodeJS.ErrnoException | null>((resolve) => {…`.
- **If** `child` is missing or false or `spawnError` or `child.pid` is missing or false:
  - Calls `fs.rmSync(reservationFile, { force: true })`.
  - Calls `say(`[remote] cannot run ${run.argv[0]} in ${run.cwd || "."}: ${spawnError?.message ?? …`.
  - Calls `record("failed", spawnError?.code === "ENOENT" ? 127 : 126, { waitedMs, setupMs })` (as `failed`).
  - Awaits `appendRunsLog(path.join(ROOT, "runs.jsonl"), { ...failed, scoped })`.
  - Calls `send({ t: "exit", record: failed })`.
  - Returns.
- Sets `pgid` to `child.pid`.
- Calls `session.running()`.
- Calls `writeAtomically(reservationFile, JSON.stringify({ pid: process.pid, group: pgid, boot: …`.
- **For each `name` in `session.pendingSignals.splice(0)`:**
  - Calls `killGroup(pgid, name)`.
- Calls `attachStreamCoalescer(session, child)` (as `closeStreams`).
- Calls `Promise.resolve()` (as `syncing`).
- Updates `applyLive = () => { syncing = syncing.then(async () => { const next = l…`.
- Calls `applyLive()`.
- Sets `peak` to `0`.
- Sets `open` to `new Set<number>()`.
- Sets `cachedCgDir` to `""`.
- Sets `polled` to `{ peak: 0, swapped: 0, oomKills: 0, limitHits: 0, maxHits: 0 }`.
- Sets `crowded` to `false`.
- Sets `swapNoted` to `false`.
- Sets `sharesSlice` to `() => liveReservations().some((r) => r.runId !== runId && r.group !== undefined) ||…`.
- Sets `noteSwap` to `(m: ScopeMemory) => { if (swapNoted || m.swapped === 0 || m.maxHits === 0) return; …`.
- Sets `watchPorts` to `run.needs.watch`.
- Sets `pollMs` to `1000` when `watchPorts` or `scoped` is missing or false, otherwise `3000`.
- Calls `setInterval(() => { if (scoped && !cachedCgDir) cachedCgDir = readTrimmed(`${accounting…` (as `monitor`).
- Sets `settled` to `() => undefined`.
- Calls `around({ depot, repoKey: run.repoKey, worktree: wt, node: run.needs.node, packs: shared…` (as `warming`).
- Sets `[code, signal]` to `new Promise<[number | null, NodeJS.Signals | null]>((resolve) => { child.on("exit",…`.
- Calls `closeStreams()`.
- Calls `clearInterval(monitor)`.
- Sets `cgDir` to `cachedCgDir || (scoped ? readTrimmed(`${accounting}.cg`) : "")`.
- Sets `atExit` to `readScopeMemory(cgDir)` when `cgDir`, otherwise `polled`.
- Calls `readAccounting(accounting)` (as `written`).
- Calls `mostOf(written, polled, atExit)` — Each count at the most any of `seen` read. (as `measured`).
- If `measured.oomKills` exceeds `polled.oomKills` and `measured.limitHits` is `0` and `sharesSlice()`, updates `crowded = true`.
- Calls `noteSwap(measured)`.
- **If** `scopeUnit`:
  - Sets `failure` to `new Promise<Error | null>((resolve) => { execFile("systemctl", ["--user", "stop", s…`.
  - If `failure` and `cgDir` and `/^populated 1$/m.test(readText(path.join(cgDir, "cgroup.events")))`, calls `say(`[remote] could not stop ${scopeUnit}: ${failure.message.trim()}\n`)`.
- **For let tries = 0; tries < 30 && members(pgid).s…; tries++:**
  - Awaits `sleep(100)`.
- If `members(pgid).size`, calls `killGroup(pgid, "SIGKILL")`.
- Calls `fs.rmSync(reservationFile, { force: true })`.
- Awaits `raiseLimits().catch(() => undefined)`.
- Calls `settled()`.
- Reads `syncing`.
- Sets `warm` to `warming.report`.
- Sets `exitCode` to `code ?? 128 + (signal ? os.constants.signals[signal] : 0)`.
- Returns if `scoped` and `exitCode` is not `0` and `session.cancelled` is missing or false and `Date.now() - startedRun` is below `SCOPE_FAILS_MS` and `down()`.
- Sets `outcome` to `"cancelled"` when `session.cancelled`, otherwise `measured.oomKills > 0 || (!scoped && exitCode ===…`.
- Awaits `withLock(stateDir, async () => { const result = await snapshot({ worktree: wt, indexFil…` — Locks `<dir>/lock` for one machine's processes..
- Calls `record(outcome, outcome === "cancelled" ? 130 : exitCode, { waitedMs, setupMs, duration…` (as `final`).
- Awaits `appendRunsLog(path.join(ROOT, "runs.jsonl"), { ...final, scoped })`.
- Awaits `runBoxMaintenance(bare, runId)`.
- Calls `send({ t: "exit", record: final })`.
- Sets `alone` to `() => fs.readdirSync(runsDir()).every((name) => name === runId || !isLive(name, rea…`.
- Updates `lingering = Promise.allSettled([warming.shared, upkeep({ depot, repoKey…`.

*Source: [box.ts:1397–1677](../../../../../packages/vibestack/src/remote/box.ts#L1397-L1677)*

### `status()`

`box.ts status`: one JSON object about the box, for `vibestack remote status`.

- Calls `processes()` — Every process by pid. (as `table`).
- Calls `liveReservations().map((r) => ({ worktree: r.worktree, argv: r.argv, reservedBytes: r.b…` (as `runs`).
- Sets `available` to `Number(fs.readFileSync("/proc/meminfo", "utf8").match(/MemAvailable:\s+(\d+)/)?.[1]…`.
- Sets `diskFree` to `0`.
- **Tries the following:**
  - Calls `fs.statfsSync(HOME)` (as `s`).
  - Updates `diskFree = s.bavail * s.bsize`.
  **On failure:** handles it with ``.
- Calls `process.stdout.write(JSON.stringify({ hostname: os.hostname(), arch: os.arch(), cpus: o…`.

*Source: [box.ts:1680–1693](../../../../../packages/vibestack/src/remote/box.ts#L1680-L1693)*

### `socketOf(runId)`

*Takes `runId` (`string`).*

Returns the result of `path.join(runsDir(), `${runId}.sock`)`.

*Source: [box.ts:1695](../../../../../packages/vibestack/src/remote/box.ts#L1695)*

### `logOf(runId)`

*Takes `runId` (`string`).*

Returns the result of `path.join(runsDir(), `${runId}.log`)`.

*Source: [box.ts:1696](../../../../../packages/vibestack/src/remote/box.ts#L1696)*

### `connectTo(file)`

*Takes `file` (`string`); returns `Promise<any>`.*

Returns `new Promise<net.Socket | null>((resolve) => { const socket = net.connect(file); socket.on…`.

*Source: [box.ts:1698–1702](../../../../../packages/vibestack/src/remote/box.ts#L1698-L1702)*

### `listen(server, file)`

Listens on the run's socket; false when a live owner already holds it.

*Takes `server` (`net.Server`) and `file` (`string`); asynchronously returns `Promise<boolean>`.*

- **For let tries = 0; tries < 2; tries++:**
  - Sets `error` to `new Promise<NodeJS.ErrnoException | null>((resolve) => { server.once("error", resol…`.
  - Returns `true` if `error` is missing or false.
  - Throws `error` if `error.code` is not "EADDRINUSE".
  - Awaits `connectTo(file)` (as `probe`).
  - **If** `probe`:
    - Calls `probe.destroy()`.
    - Returns `false`.
  - Calls `fs.rmSync(file, { force: true })`.
- Returns `false`.

*Source: [box.ts:1705–1718](../../../../../packages/vibestack/src/remote/box.ts#L1705-L1718)*

### `own(runId)`

`box.ts own <runId>`: owns one job from start to release, detached from every ssh link and client.

*Takes `runId` (`string`).*

- Calls `fs.mkdirSync(runsDir(), { recursive: true, mode: 0o700 })`.
- Sets `session` to `null`.
- Calls `net.createServer({ allowHalfOpen: true }, (socket) => { if (session) session.attach(soc…` (as `server`).
- **If** `!await listen(server, socketOf(runId))`:
  - Calls `flushCompileCache()`.
  - Calls `process.exit(0)`.
- Sets `job` to `new Session(runId)`.
- Updates `session = active = job`.
- Sets `crashing` to `false`.
- Calls `process.on("uncaughtException", (error) => { if (crashing) return; crashing = true; job…`.
- Calls `process.on("SIGUSR2", () => { const why = stopWhy(runId); if (why === "moved") job.move…`.
- Calls `sweepJobs()`.
- **Tries the following:**
  - Awaits `serve(job)` — ------------------------------------------------------------- serve.
  **If `error (error)` occurs:**
    - Calls `job.cancel()`.
    - Calls `send({ t: "fatal", message: (error as Error).message })`.
- Calls `job.finished()`.
- Reads `job.released`.
- Closes `server`.
- Closes `job`.
- Updates `active = null`.
- Closes `job.journal`.
- **If** `job.discard` and `job.epitaph` is not null:
  - Calls `buryJob(runId, job.epitaph)`.
- **Otherwise:**
  - If `job.discard`, calls `forgetJob(runId)`.
- Calls `fs.rmSync(socketOf(runId), { force: true })`.
- Runs `lingering` and `job.stayedOn` concurrently.
- Calls `flushCompileCache()`.
- Calls `fs.rmSync(logOf(runId), { force: true })`.
- Calls `process.exit(0)`.

*Source: [box.ts:1721–1770](../../../../../packages/vibestack/src/remote/box.ts#L1721-L1770)*

### `join(runId, job)`

The job a fresh start runs as: the live or uncollected job with the same key when there is one, else `runId`, claimed for the key so that two starts at once make one job. Null: start `runId`'s owner.

*Takes `runId` (`string`) and `job` (`JobKey | null`); returns `string | null`.*

- **For ; ; :**
  - Sets `found` to `job && findJob(job)`.
  - Returns `found.runId` if `found`.
  - Calls `writeJob(runId, { s: "live", startedAt: Date.now(), pid: process.pid, boot: bootId(), p…`.
  - Returns `null` if `job` is missing or false or `claimJob(job, runId)`.
  - Calls `forgetJob(runId)`.

*Source: [box.ts:1777–1785](../../../../../packages/vibestack/src/remote/box.ts#L1777-L1785)*

### `collect(runId, startedAt, info)`

Serves a finished job whose owner has left, from its journal: the client gets what it missed, then says bye (the job is forgotten once no other client that followed it may come back for it) or leaves.

*Takes `runId` (`string`), `startedAt` (`number`), and `info` (`JobInfo`).*

- Calls `openJournal(jobDir(runId))` (as `journal`).
- Sets `heard` to `0`.
- Sets `finishing` to `false`.
- Sets `out` to `(line: string) => process.stdout.write(line)`.
- Calls `process.stdout.on("error", () => process.exit(0))`.
- Calls `process.stdin.on("end", () => { if (!finishing) process.exit(0); })`.
- Calls `process.stdin.on("data", lineReader((line) => { let message: ReturnType<typeof decodeTo…`.

*Source: [box.ts:1792–1820](../../../../../packages/vibestack/src/remote/box.ts#L1792-L1820)*

### `relay(requested, fresh, key)`

`box.ts run <runId> [new [jobKey]]`: what each ssh link runs. Relays bytes between its stdio and the job's owner. `new` starts the job, or joins the live or uncollected job with the same key; a finished job whose owner has left is served from its journal.

*Takes `requested` (`string`), `fresh` (`boolean`), and `key` (`JobKey | null`).*

- Calls `shuttingDown()` (as `down`).
- **If** `down`:
  - Calls `process.stdout.write(encode({ t: "down", detail: down }), () => process.exit(0))`.
  - Returns.
- Sets `found` to `join(requested, key)` when `fresh`, otherwise `requested`.
- Sets `runId` to `found ?? requested`.
- Awaits `connectTo(socketOf(runId))` (as `socket`).
- Sets `exited` to `false`.
- **If** `socket` is missing or false and `found` is null:
  - Calls `fs.mkdirSync(runsDir(), { recursive: true, mode: 0o700 })`.
  - Calls `fs.openSync(logOf(runId), "a")` (as `log`).
  - Sets `compileCache` to `process.env.NODE_COMPILE_CACHE || path.join(ROOT, "node-compile-cache")`.
  - Sets `owner` to `undefined`.
  - **Runs with guaranteed cleanup:**
    - Updates `owner = spawn(process.execPath, [import.meta.filename, "own", runId…`.
    **Always afterwards:** calls `fs.closeSync(log)`.
  - Calls `owner.unref()`.
  - Calls `owner.on("exit", () => { exited = true; })`.
- **For let deadline = Date.now() + 6…; !socket && !exited && Date.no…; delay = Math.min(100, Math.ro…:**
  - Awaits `sleep(delay)`.
  - Updates `socket = await connectTo(socketOf(runId))`.
- **If** `socket` is missing or false and `found` is null:
  - Calls `forgetJob(runId)`.
  - Calls `process.stderr.write(`the run owner did not start; see ${logOf(runId)}\n`)`.
  - Calls `process.exit(198)`.
- **If** `socket` is missing or false:
  - Calls `readJob(runId)` (as `state`).
  - If `state?.s` is "finished" and `state.info`, returns the result of `collect(runId, state.startedAt, state.info)` — Serves a finished job whose owner has left, from its journal: the client gets what it missed, then says bye (the job is forgotten once no other client that followed it may come back for it) or leaves..
  - Calls `epitaph(runId)` (as `stopped`).
  - Calls `process.stdout.write(encode(stopped === null ? { t: "gone", why: state ? "restarted" : …`.
  - Calls `process.exit(0)`.
- Calls `socket.on("error", () => process.exit(0))`.
- Calls `socket.on("close", () => process.exit(0))`.
- Calls `process.stdout.on("error", () => process.exit(0))`.
- Calls `process.stdin.on("end", () => { socket.destroy(); process.exit(0); })`.
- Runs `process.stdin` through `socket → { end: false }`.
- Runs `socket` through `process.stdout`.

*Source: [box.ts:1828–1875](../../../../../packages/vibestack/src/remote/box.ts#L1828-L1875)*

### `answer(result)`

Prints what a one-shot command found as one JSON line; a failure is its message and exit 1.

*Takes `result` (`Promise<unknown>`).*

Returns the result of `result.then( (value) => { process.stdout.write(JSON.stringify(value) + "\n"); }, (error…`.

*Source: [box.ts:1878–1881](../../../../../packages/vibestack/src/remote/box.ts#L1878-L1881)*

### `unlessDown(work)`

A one-shot command that writes what a snapshot or the next run keeps (adopt, seal): refused on a box that is shutting down, where it would be lost at the next resume, so the client wakes the box (or saves later) instead.

*Takes `work` (`() => Promise<unknown>`).*

Calls `shuttingDown()` (as `down`), then returns the result of `answer(down ? Promise.reject(new Error(down)) : work())` — Prints what a one-shot command found as one JSON line; a failure is its message and exit 1.

*Source: [box.ts:1887–1890](../../../../../packages/vibestack/src/remote/box.ts#L1887-L1890)*

### `(IfStatement)()`

Reads `if (import.meta.main) { const [command, id, flag, key] = process.argv.slice(2); const named = id !=…`.

*Source: [box.ts:1892–1907](../../../../../packages/vibestack/src/remote/box.ts#L1892-L1907)*
