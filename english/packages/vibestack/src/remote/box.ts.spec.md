# box.ts

*Source: [packages/vibestack/src/remote/box.ts](../../../../../packages/vibestack/src/remote/box.ts) · TypeScript · rev `e7013be00c11`*

## Data Shapes & Contracts

### `FollowerLink` *(Data Shape)* · [box.ts:129–138](../../../../../packages/vibestack/src/remote/box.ts#L129-L138)

One ssh link of a client: where it is in the journal, and whether it takes what it is sent.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **socket** | `net.Socket` | required, read-only |
| **cursor** | number | required |
| **tail** | optional number | required |
| **draining** | yes/no flag | required |
| **lastDrain** | number | required |

### `Follower` *(Data Shape)* · [box.ts:141–156](../../../../../packages/vibestack/src/remote/box.ts#L141-L156)

One client of a job, across its links. Several follow one job, each from its own place in the journal.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **client** | text | required, read-only |
| **heard** | number | required |
| **acked** | number | required |
| **confirmed** | yes/no flag | required |
| **done** | "bye", "detach", or "cancel" | required |
| **link** | `FollowerLink` or none | required |
| **lastSeenAt** | number | required |
| **tookExit** | yes/no flag | optional |

### `Session` *(Class)* · [box.ts:167–610](../../../../../packages/vibestack/src/remote/box.ts#L167-L610)

One job, whichever clients and ssh links currently carry it. A signal or a cancel that arrives during seeding, setup or admission is never lost, and nothing that runs the user's commands starts before a client has acknowledged the job. Only a client that has acknowledged the job stops it, and only when no other client follows it: one that joined another client's job and left before it heard so changes nothing. Its frames go to the journal; each linked client reads them from its own cursor.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **runId** | text | required, read-only |
| **startedAt** | number | required, read-only |
| **journal** | `Journal` | required, read-only |
| **run** | `RunRequest` or none | required |
| **cancelled** | yes/no flag | required |
| **discard** | yes/no flag | required |
| **epitaph** | text or none | required |
| **stayedOn** | async completion | required |
| **needsClient** | yes/no flag | required |
| **listening** | yes/no flag | required |
| **pendingSignals** | list of `NodeJS.Signals` | required |
| **stdin** | list of `Buffer` | required |
| **stdinEnded** | yes/no flag | required |
| **child** | `ChildProcess` or none | required |
| **children** | set of number | required, read-only |
| **onPushed** | function returning nothing | required |
| **originToken** | text or none | required |
| **onToken** | function returning nothing | required |
| **whenCancelled** | async completion | required, read-only |
| **confirmed** | async completion | required, read-only |
| **released** | async completion | required, read-only |
| **tick** | `NodeJS.Timeout` | required, read-only |
| **startWaiter** | function returning `void)` or none | required |
| **markCancelled** | function returning nothing | required |
| **markConfirmed** | function returning nothing | required |
| **markReleased** | function returning nothing | required |
| **isConfirmed** | yes/no flag | required |
| **phase** | "preparing" or "running" | required |
| **commandAt** | number or none | required |
| **exitCode** | number or none | required |
| **servedAt** | number or none | required |
| **collectedAt** | number or none | required |
| **exitN** | number or none | required |
| **owed** | number | required |
| **closed** | yes/no flag | required |
| **movedTold** | yes/no flag | required |
| **starter** | text or none | required |
| **followers** | map from text to `Follower` | required, read-only |
| **lastProgressAt** | number | required |
| **lastCheckAt** | number | required |
| **suspendedMs** | number | required |
| **cpu** | number | required |
| **cpuGained** | number | required |

### `Reservation` *(Data Shape)* · [box.ts:817](../../../../../packages/vibestack/src/remote/box.ts#L817)

A run admitted on the box: what it reserved (`bytes`) and, from newer boxes, the limit it asked for (`asked`).

| Field | Type | Notes |
| :--- | :--- | :--- |
| **pid** | number | required |
| **group** | number | optional |
| **boot** | text | optional |
| **bytes** | number | required |
| **asked** | number | optional |
| **worktree** | text | required |
| **argv** | list of text | required |
| **started** | number | required |

### `ProcessInfo` *(Data Shape)* · [box.ts:958](../../../../../packages/vibestack/src/remote/box.ts#L958)

`cpu`: clock ticks the process and its reaped children used.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ppid** | number | required, read-only |
| **pgrp** | number | required, read-only |
| **sid** | number | required, read-only |
| **rss** | number | required, read-only |
| **cpu** | number | required, read-only |

### `ScopeMemory` *(Data Shape)* · [box.ts:1031](../../../../../packages/vibestack/src/remote/box.ts#L1031)

`peak`: the most the run wanted, what it held in RAM at most and what it had swapped (compressed) at most, which may count a little twice; `swapped` that second part alone. `maxHits`: times the cgroup's use reached its own limit and was pressed back under it, into swap when there is swap. `limitHits`: times that failed and the cgroup's own limit killed; kills beyond those came from the slice above it filling.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **peak** | number | required, read-only |
| **swapped** | number | required, read-only |
| **oomKills** | number | required, read-only |
| **limitHits** | number | required, read-only |
| **maxHits** | number | required, read-only |

## Behavior

### `HOME`

Calls `os.homedir()`.

*Source: [box.ts:41](../../../../../packages/vibestack/src/remote/box.ts#L41)*

### `ROOT`

Builds a temporary path alongside the destination.

*Source: [box.ts:42](../../../../../packages/vibestack/src/remote/box.ts#L42)*

### `MEMORY_WAIT_MS`

*Returns number.*

Parses `process.env.VS_MEMORY_WAIT_MS ?? 10 * 60_000` as a number.

*Source: [box.ts:44](../../../../../packages/vibestack/src/remote/box.ts#L44)*

### `PATH`

*Returns text.*

Joins `[path.join(ROOT, "node", "bin"), path.join(HOME, ".local", "bin"), process.env.PATH ?? "/usr/local/bin:/usr/bin:/bin"]` with ":".

*Source: [box.ts:46](../../../../../packages/vibestack/src/remote/box.ts#L46)*

### `lingering`

What a finished run still does for later ones (sharing spec results, trimming the depot); the owner outlives its client by this.

*Asynchronously returns any value.*

Calls `Promise.resolve()`.

*Source: [box.ts:52](../../../../../packages/vibestack/src/remote/box.ts#L52)*

### `send(frame)`

*Takes `frame` (`FromBox`).*

Calls `active?.send(frame)`.

*Source: [box.ts:53](../../../../../packages/vibestack/src/remote/box.ts#L53)*

### `say(text)`

*Takes `text` (text).*

Calls `active?.say(text)`.

*Source: [box.ts:54](../../../../../packages/vibestack/src/remote/box.ts#L54)*

### `sleep(ms)`

*Takes `ms` (number); asynchronously returns any value.*

Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

*Source: [box.ts:55](../../../../../packages/vibestack/src/remote/box.ts#L55)*

### `readTrimmed(file)`

*Takes `file` (text).*

- Tries to trims whitespace from `fs.readFileSync(file, "utf8")`; if that fails, returns "".

*Source: [box.ts:56](../../../../../packages/vibestack/src/remote/box.ts#L56)*

### `members(sid, table?)`

Everything a command started, by the session the box gave it: its session, which spans the process groups task runners such as turbo give each task, plus descendants that started sessions of their own (detached servers).

*Takes `sid` (number) and optional `table` (map from number to `ProcessInfo`); returns map from number to `ProcessInfo`.*

```mermaid
flowchart TD
    s1(["members"])
    s2["Set out"]
    s1 --> s2
    s3["For let grew = true; grew;"]
    s2 --> s3
    s4(["Return out"])
    s3 --> s4
```

- Sets the out to `new Map([...table].filter(([pid, p]) => p.sid === sid || pid === sid))`.
- For let grew = true; grew; :
  - Updates the grew to false.
  - Walks through each entry (`pid` and `p`) in the table:
    - When the out does not contain the pid and the out already contains the p's ppid:
      - Saves the pid in the out.
      - Updates the grew to true.
- Returns the out.

*Source: [box.ts:62–69](../../../../../packages/vibestack/src/remote/box.ts#L62-L69)*

### `killGroup(sid, signal)`

*Takes `sid` (number) and `signal` (`NodeJS.Signals`).*

- Sets the groups to `new Set([sid, ...[...members(sid).values()].map((p) => p.pgrp)])`.
- Walks through each pgid in the groups:
  - Tries to call `process.kill(-pgid, signal)`; if that fails, handles it with ``.

*Source: [box.ts:71–74](../../../../../packages/vibestack/src/remote/box.ts#L71-L74)*

### `CHECK_MS`

How often an owner judges its job.

*Returns number.*

Takes the smaller of `5000` and `Math.max(50, LEASE_MS / 4)`.

*Source: [box.ts:91](../../../../../packages/vibestack/src/remote/box.ts#L91)*

### `STARTING`

Until the start frame arrives only the unconfirmed rule and the bound on preparing apply.

| Key | Value |
| :--- | :--- |
| `kind` | "result" |
| `ceilingMs` | Infinity |
| `stallMs` | Infinity |

*Source: [box.ts:97](../../../../../packages/vibestack/src/remote/box.ts#L97)*

### `minutes(ms)`

*Takes `ms` (number); returns number.*

Delegates to `Math.round(ms / 60_000)`.

*Source: [box.ts:99](../../../../../packages/vibestack/src/remote/box.ts#L99)*

### `settingOf(run, name)`

The vibestack.json key that sets `name` for this run's command, and the one for every command.

*Takes `run` (`RunRequest` or none) and `name` ("timeoutMinutes", "stallMinutes", or "memoryGb"); returns text.*

Returns `run?.script ? `remote.commands.${run.script}.${name}, or remote.${name} for every command…`.

*Source: [box.ts:102–103](../../../../../packages/vibestack/src/remote/box.ts#L102-L103)*

### `oomNote(run, cause, limit)`

What to say when the kernel killed a process of `run` for memory, at its own `limit` or because the slice filled.

*Takes `run` (`RunRequest`), `cause` ("limit" or "slice"), and `limit` (number); returns text.*

Delegates to `oomAdvice({ command: `\`${run.argv.join(" ")}\``, cause, limitBytes: limit, requestedBy…`.

*Source: [box.ts:106–107](../../../../../packages/vibestack/src/remote/box.ts#L106-L107)*

### `stopLine(reason, run)`

The line a stopped run prints, for each reason the box stops one.

*Takes `reason` (`StopReason` or `Exclude<StopWhy, "moved">`) and `run` (`RunRequest` or none); returns text.*

- Sets the lifetime to `run?.needs.lifetime` (falling back to the starting (`STARTING`)).
- Sets the stall milliseconds to the lifetime's stall milliseconds when the lifetime is a result, otherwise `Infinity`.
- When the reason is `"orphaned"`, returns whether the lifetime's kind is `"service" ? `no client for ${Math.round(lifetime.orphanMs / 3_600_000)}…`.
- When the reason is `"unclaimed"`, returns ``stopped before anything ran: it waited ${Math.round(LEASE_MS / 1000)}s for this worktree…`.
- When the reason is `"preparing"`, returns ``stopped: the box was still preparing after ${minutes(PREPARE_MS)} minutes (setup, provis…`.
- When the reason is `"ceiling"`, returns whether ``timed out after ${lifetime.kind` is `"result" ? minutes(lifetime.ceilingMs) : "?"} minute…`.
- When the reason is `"stalled"`, returns ``stopped: nothing written and under ${Math.round(stallCpuMs(stallMs) / 1000)} s of CPU us…`.
- When the reason is `"listening"`, returns ``stopped: it listened on a port with no client connected and did nothing for ${minutes(Ma…`.
- When the reason is `"cancelled"`, returns "cancelled by `vibestack-remote cancel`".
- When the reason is `"superseded"`, returns ``stopped: a newer start of \`${run?.argv.join(" ") ?? ""}\` in this worktree replaced it``.

*Source: [box.ts:110–126](../../../../../packages/vibestack/src/remote/box.ts#L110-L126)*

### `Session.send(frame)`

*Takes `frame` (`FromBox`).*

```mermaid
flowchart TD
    s1(["Session.send"])
    s2{"this.closed?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["this.journal.append(frame)"]
    s2 --> s4
    s5{"the frame's t is exit?"}
    s4 --> s5
    s6["this.exitCode = frame.record.exitCode"]
    s5 -- "Yes" --> s6
    s7["For each follower in this.followers.values()"]
    s5 --> s7
```

- Returns if `this.closed`.
- Calls `this.journal.append(frame)`.
- When the frame's t is "exit":
  - Updates `this.exitCode = frame.record.exitCode`.
  - Updates `this.exitN = n`.
- Walks through each follower in `this.followers.values()`:
  - Calls `this.pump(follower)`.

*Source: [box.ts:241–249](../../../../../packages/vibestack/src/remote/box.ts#L241-L249)*

### `Session.say(text)`

A line of the runner's own: never the job's progress.

*Takes `text` (text).*

Calls `this.send({ t: "err", data: Buffer.from(text).toString("base64") })`.

*Source: [box.ts:252](../../../../../packages/vibestack/src/remote/box.ts#L252)*

### `Session.output(stream, chunk)`

What the job's own processes wrote, on either stream: with CPU time, its only progress.

*Takes `stream` ("out" or "err") and `chunk` (`Buffer`).*

Calls `this.progressed()`, then calls `this.send({ t: stream, data: chunk.toString("base64") })`.

*Source: [box.ts:255–258](../../../../../packages/vibestack/src/remote/box.ts#L255-L258)*

### `Session.attach(socket)`

Takes a new connection from a relay; it carries the job for the client that says hello on it.

*Takes `socket` (`net.Socket`).*

- Sets the follower to nothing (`null`).
- Calls `socket.on("error", () => undefined)`.
- Calls `socket.on("end", () => socket.destroy())`.
- Helper **`socket.on("close")`** — If the follower's link socket is the socket, calls `this.unlink(follower)`.
- Calls `socket.on("data", lineReader((line) => { if (socket.destroyed) return; let message: Ret…`.

*Source: [box.ts:261–296](../../../../../packages/vibestack/src/remote/box.ts#L261-L296)*

### `Session.askToken()`

Asks the client for a token to fetch origin with; null when it has none, or says nothing for TOKEN_WAIT_MS.

*Asynchronously returns text or none.*

Sets the answered to `new Promise<string | null>((resolve) => { this.onToken = resolve; })`, calls `this.send({ t: "ask-token" })`, and races `[answered, this.whenCancelled.then(() => null), sleep(TOKEN…` and takes whichever finishes first.

*Source: [box.ts:299–303](../../../../../packages/vibestack/src/remote/box.ts#L299-L303)*

### `Session.firstRun()`

*Asynchronously returns `RunRequest` or none.*

If `this.run` or `this.cancelled`, delegates to `Promise.resolve(this.run)`, then returns `new Promise((resolve) => { this.startWaiter = resolve; })`.

*Source: [box.ts:305–308](../../../../../packages/vibestack/src/remote/box.ts#L305-L308)*

### `Session.stop(reason)`

Stops the job by its Lifetime, a cancel or a newer start, saying why. A check stopped for what it did itself (too long, nothing, a server nobody reaches) is kept for the next client: that explains why there is no result. Any other is forgotten, and its line left for a client that comes back for it.

*Takes `reason` (`StopReason` or `Exclude<StopWhy, "moved">`).*

- Returns if `this.cancelled` or its served at is set.
- Calls `stopLine(reason, this.run)` (The line a stopped run prints, for each reason the box stops one.).
- When the reason is not "ceiling" and the reason is not "stalled" and the reason is not "preparing" and the reason is not "listening":
  - Updates `this.discard = true`.
  - Updates `this.epitaph = line`.
- Calls `this.say(`[remote] ${line}\n`)`.
- Calls `this.cancel()`.

*Source: [box.ts:315–324](../../../../../packages/vibestack/src/remote/box.ts#L315-L324)*

### `Session.moved()`

Another command moved the worktree to other files: the job says so once and goes on, followed or not.

Returns if `this.movedTold` or `this.cancelled` or its served at is set, updates `this.movedTold = true`, and calls `this.say("[remote] another command moved this worktree to other files on the box: this …`.

*Source: [box.ts:327–331](../../../../../packages/vibestack/src/remote/box.ts#L327-L331)*

### `Session.down(detail)`

The box is shutting down under the job: every client is told so, in place of a result, and nothing is kept.

*Takes `detail` (text).*

- Updates `this.discard = true`.
- Calls `this.cancel()`.
- Walks through each follower in `this.followers.values()`:
  - Calls `follower.link?.socket.end(encode({ t: "down", detail }))`.

*Source: [box.ts:334–338](../../../../../packages/vibestack/src/remote/box.ts#L334-L338)*

### `Session.cancel()`

Stops whatever runs for this session; later steps see `cancelled` and do not start.

- Returns if `this.cancelled`.
- Updates `this.cancelled = true`.
- Calls `this.markCancelled()`.
- Calls `this.startWaiter?.(null)`.
- Sets the groups to `[...this.children]`.
- Walks through each pgid in the groups:
  - Calls `killGroup(pgid, "SIGTERM")`.
- Calls `setTimeout(() => { for (const pgid of groups) killGroup(pgid, "SIGKILL"); }, 5000).unre…`.

*Source: [box.ts:341–350](../../../../../packages/vibestack/src/remote/box.ts#L341-L350)*

### `Session.signal(name)`

*Takes `name` (`NodeJS.Signals`).*

- When the this's children size is 0:
  - Appends the name to its pending signals.
  - Calls `this.cancel()`.
  - Returns.
- Walks through each pgid in its children:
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

Calls `clearInterval(this.tick)`, updates `this.closed = true`, calls `[...this.followers.values()].flatMap((follower) => (follower.link ? [follower.link.sock…`, and delegates to `Promise.all(links.map((link) => new Promise<void>((resolve) => { link.end(resolve); set…`.

*Source: [box.ts:377–382](../../../../../packages/vibestack/src/remote/box.ts#L377-L382)*

### `Session.spawnTracked(command, args, options)`

Spawns in its own process group, tracked so cancel reaches it.

*Takes `command` (text), `args` (list of text), and `options` (`{ cwd: string; env: NodeJS.ProcessEnv; stdin: boolean }`); returns `ChildProcess`.*

```mermaid
flowchart TD
    s1(["Session.spawnTracked"])
    s2["spawn(command, args, { cwd: options.cwd, env:…"]
    s1 --> s2
    s3["child.on(error, () = undefined)"]
    s2 --> s3
    s4["Set pgid"]
    s3 --> s4
    s5{"the pgid exists?"}
    s4 --> s5
    s6["this.children.add(pgid)"]
    s5 -- "Yes" --> s6
    s7{"options.stdin?"}
    s5 --> s7
    s8["child.stdin!.on(error, () = undefined)"]
    s7 -- "Yes" --> s8
    s9(["Return child"])
    s7 --> s9
```

- Calls `spawn(command, args, { cwd: options.cwd, env: options.env, detached: true, stdio: [opti…`.
- Calls `child.on("error", () => undefined)`.
- Sets the pgid to the child's pid.
- When the pgid exists:
  - Calls `this.children.add(pgid)`.
  - Calls `child.on("exit", () => this.children.delete(pgid))`.
- When `options.stdin`:
  - Calls `child.stdin!.on("error", () => undefined)`.
  - Updates `this.child = child`.
  - Walks through each chunk in `this.stdin.splice(0)`:
    - Calls `child.stdin!.write(chunk)`.
  - If `this.stdinEnded`, calls `child.stdin!.end()`.
- Returns the child.

*Source: [box.ts:385–401](../../../../../packages/vibestack/src/remote/box.ts#L385-L401)*

### `Session.hello(socket, seen, client, tail)`

A client opens a link: its newer link retires its older one, and a client that did not start the job joins it beside the others, from the frame it saw last, or from the newest `tail` lines of what was written before it came.

*Accepts props `socket` (`net.Socket`), `seen`, `client`, and `tail`; returns `Follower`.*

```mermaid
flowchart TD
    s1(["Session.hello"])
    s2["this.starter ??= client"]
    s1 --> s2
    s3["Set follower"]
    s2 --> s3
    s4["Stores client → follower in this.followers"]
    s3 --> s4
    s5{"follower.link and the follower's link socke…?"}
    s4 --> s5
    s6["follower.link.socket.destroy()"]
    s5 -- "Yes" --> s6
    s7["Set joined"]
    s5 --> s7
    s8["Set cut"]
    s7 --> s8
    s9["follower.link = { socket, cursor: seen, tail:…"]
    s8 --> s9
    s10["follower.lastSeenAt = Date.now()"]
    s9 --> s10
    s11{"the follower's done is detach?"}
    s10 --> s11
    s12["follower.done = null"]
    s11 -- "Yes" --> s12
    s13{"the joined exists?"}
    s11 --> s13
    s14["Handle branch"]
    s13 -- "Yes" --> s14
    s15["follower.acked = follower.heard"]
    s13 --> s15
    s16["socket.write(encode({ t: ack, n: follower.hea…"]
    s15 --> s16
    s17["this.save()"]
    s16 --> s17
    s18["this.pump(follower)"]
    s17 --> s18
    s19(["Return follower"])
    s18 --> s19
```

- Updates `this.starter ??= client`.
- Sets the follower to `this.followers.get(client)` (falling back to an object containing `client`, `acked`, `confirmed`, and `done`).
- Saves the client in its followers.
- If `follower.link` and the follower's link socket is not the socket, calls `follower.link.socket.destroy()`.
- Sets the joined to whether the client is not its starter.
- Sets the cut to the tail when the joined exists, otherwise nothing (`undefined`).
- Updates `follower.link = { socket, cursor: seen, tail: cut, draining: false, lastDra…`.
- Updates `follower.lastSeenAt = Date.now()`.
- If the follower's done is "detach", updates `follower.done = null`.
- When the joined exists:
  - Sets the phase to its phase when its served at is not set, otherwise "finished".
  - Calls `socket.write(encode({ t: "attached", run: this.runId, startedAt: this.startedAt, phase,…`.
- Updates `follower.acked = follower.heard`.
- Calls `socket.write(encode({ t: "ack", n: follower.heard, run: this.runId }))`.
- Calls `this.save()`.
- Calls `this.pump(follower)`.
- Returns the follower.

*Source: [box.ts:407–426](../../../../../packages/vibestack/src/remote/box.ts#L407-L426)*

### `Session.apply(follower, frame)`

*Takes `follower` (`Follower`) and `frame` (`ToBox`).*

- Branches on the frame's t:
  When `"start"`:
    - If `this.run`, exits the loop.
    - Updates `this.run = frame.run`.
    - Calls `this.save()`.
    - When `frame.run.stayOn`:
      - Calls `sandboxOf(frame.run.stayOn)` (Pure. The sandbox a stay-on command renews by name (`boat extend <id>`), if it names one.).
      - If the sandbox exists and the process's environment boat ID is missing, updates `process.env.BOAT_ID = sandbox`.
      - Updates `this.stayedOn = keepOn(frame.run.stayOn, this.released, (by, why) => this.s…`.
    - Calls `this.startWaiter?.(frame.run)`.
  When `"pushed"`:
    - Calls `this.onPushed(frame.state, frame.ref)`.
  When `"signal"`:
    - If the follower's confirmed is missing, exits the loop.
    - When `this.followedBeside(follower)`:
      - Calls `this.leave(follower)`.
    - Otherwise:
      - Calls `this.signal(frame.name)`.
  When `"stdin"`:
    - If the follower's client is its starter, calls `this.toChild(Buffer.from(frame.data, "base64"))`.
  When `"stdin-end"`:
    - If the follower's client is its starter, calls `this.endStdin()`.
  When `"token"`:
    - Updates `this.originToken = frame.token`.
    - Calls `this.onToken(frame.token)`.
  When `"detach"`:
    - Updates `follower.done = "detach"`.
    - Calls `follower.link?.socket.end()`.
  When `"bye"`:
    - If the follower's confirmed is missing, exits the loop.
    - When its served at is set:
      - Updates `follower.done = "bye"`.
      - Updates `this.collectedAt ??= Date.now()`.
      - Calls `this.save()`.
      - Calls `follower.link?.socket.end()`.
    - Otherwise:
      - When `this.followedBeside(follower)`:
        - Calls `this.leave(follower)`.
      - Otherwise:
        - Updates `follower.done = "bye"`.
        - Updates `this.discard = true`.
        - Calls `this.cancel()`.
    - Calls `this.maybeRelease()`.

*Source: [box.ts:428–476](../../../../../packages/vibestack/src/remote/box.ts#L428-L476)*

### `Session.followedBeside(follower)`

How many other clients are linked to the job and mean to stay.

*Takes `follower` (`Follower`); returns number.*

Returns `[...this.followers.values()].filter((other) => other !== follower && other.link && other.…`.

*Source: [box.ts:479–481](../../../../../packages/vibestack/src/remote/box.ts#L479-L481)*

### `Session.leave(follower)`

A client that cancels a job others follow only leaves it.

*Takes `follower` (`Follower`).*

Updates `follower.done = "cancel"`, then calls `follower.link?.socket.end(encode({ t: "left", followers: this.followedBeside(follower) …`.

*Source: [box.ts:484–487](../../../../../packages/vibestack/src/remote/box.ts#L484-L487)*

### `Session.check()`

```mermaid
flowchart TD
    s1(["Session.check"])
    s2["Date.now()"]
    s1 --> s2
    s3["Set late"]
    s2 --> s3
    s4["this.lastCheckAt = now"]
    s3 --> s4
    s5{"the late exceeds the suspended milliseconds…?"}
    s4 --> s5
    s6["this.resumed(late)"]
    s5 -- "Yes" --> s6
    s7["For each { link, lastSeenAt } in this.followe…"]
    s5 --> s7
    s8{"its served at is set?"}
    s7 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10{"this.cancelled?"}
    s8 --> s10
    s11["Return void"]
    s10 -- "Yes" --> s11
    s12["this.sampleProgress()"]
    s10 --> s12
    s13["Set lifetime"]
    s12 --> s13
    s14["judge({ startedAt: this.startedAt + this.susp…"]
    s13 --> s14
    s15{"the verdict is a stop?"}
    s14 --> s15
    s16["this.stop(verdict.reason)"]
    s15 -- "Yes" --> s16
```

- Calls `Date.now()`.
- Sets the late to `now - this.lastCheckAt - CHECK_MS`.
- Updates `this.lastCheckAt = now`.
- If the late exceeds the suspended milliseconds (`SUSPENDED_MS`), calls `this.resumed(late)`.
- Walks through each item in `this.followers.values()`:
  - If the link exists and `link.draining` and `performance.now()` minus the link's last drain exceeds the stall milliseconds (`STALL_MS`) or the now minus the last seen at exceeds the silent milliseconds (`SILENT_MS`), calls `link.socket.destroy()`.
- When its served at is set:
  - If the now minus its served at exceeds the linger milliseconds (`LINGER_MS`), calls `this.markReleased()`.
  - Returns.
- Returns if `this.cancelled`.
- Calls `this.sampleProgress()`.
- Sets the lifetime to `this.run?.needs.lifetime` (falling back to the starting (`STARTING`)).
- Calls `judge({ startedAt: this.startedAt + this.suspendedMs, commandAt: this.commandAt, lastPr…`.
- If the verdict is a stop, calls `this.stop(verdict.reason)`.

*Source: [box.ts:489–510](../../../../../packages/vibestack/src/remote/box.ts#L489-L510)*

### `Session.resumed(ms)`

The box was suspended for `ms`: the job's clocks skip that time, so the first check after a resume finds it neither idle, stalled nor over its ceiling for it.

*Takes `ms` (number).*

- Updates `this.suspendedMs += ms`.
- If its command at is set, updates `this.commandAt += ms`.
- Updates `this.lastProgressAt += ms`.
- Walks through each follower in `this.followers.values()`:
  - Updates `follower.lastSeenAt += ms`.

*Source: [box.ts:513–518](../../../../../packages/vibestack/src/remote/box.ts#L513-L518)*

### `Session.progressed()`

Updates `this.lastProgressAt = Date.now()`, then updates `this.cpuGained = 0`.

*Source: [box.ts:520–523](../../../../../packages/vibestack/src/remote/box.ts#L520-L523)*

### `Session.sampleProgress()`

Progress is what the job's own processes write (see output) and the CPU time they use, once it adds up to `stallCpuMs` of the stall window: a hung process still ticks. A job with no process of its own waits on the box or on its client, which is not a stall.

```mermaid
flowchart TD
    s1(["Session.sampleProgress"])
    s2["Set lifetime"]
    s1 --> s2
    s3["processes()"]
    s2 --> s3
    s4["Set cpu"]
    s3 --> s4
    s5["For each sid in this.children"]
    s4 --> s5
    s6["this.cpuGained += Math.max(0, cpu - this.cpu)"]
    s5 --> s6
    s7["this.cpu = cpu"]
    s6 --> s7
    s8{"the this's children size is 0 or the lifeti…?"}
    s7 --> s8
    s9["this.progressed()"]
    s8 -- "Yes" --> s9
```

- Sets the lifetime to `this.run?.needs.lifetime` (falling back to the starting (`STARTING`)).
- Calls `processes()` (Every process by pid.).
- Sets the cpu to 0.
- Walks through each sid in its children:
  - Walks through each `p` in `members(sid, table).values()`:
    - Updates `cpu += p.cpu`.
- Updates `this.cpuGained += Math.max(0, cpu - this.cpu)`.
- Updates `this.cpu = cpu`.
- If the this's children size is 0 or the lifetime is a result and `this.cpuGained * TICK_MS` is at least `stallCpuMs(lifetime.stallMs)`, calls `this.progressed()`.

*Source: [box.ts:530–538](../../../../../packages/vibestack/src/remote/box.ts#L530-L538)*

### `Session.unlink(follower)`

*Takes `follower` (`Follower`).*

- Updates `follower.link = null`.
- Updates `follower.lastSeenAt = Date.now()`.
- When `follower.tookExit` and `follower.confirmed` and the follower's done is not set:
  - Updates `follower.done = "bye"`.
  - Updates `this.collectedAt ??= Date.now()`.
- Calls `this.save()`.
- Calls `this.maybeRelease()`.

*Source: [box.ts:540–549](../../../../../packages/vibestack/src/remote/box.ts#L540-L549)*

### `Session.maybeRelease()`

The owner leaves a finished job once no linked client still waits for its exit. The job is forgotten when a client took the exit and no other is owed it: one whose link dropped, or that detached, less than OWED_MS ago comes back for it by its id and finds it on disk; the same command run again runs anew.

- Returns if its served at is not set.
- Sets the followers to `[...this.followers.values()]`.
- Returns if `followers.some((follower) => follower.link && follower.done !== "bye")`.
- Updates `this.owed = followers.filter((follower) => follower.confirmed && (follo…`.
- Updates `this.discard ||= this.collectedAt !== null && this.owed === 0`.
- Calls `this.save()`.
- Calls `this.markReleased()`.

*Source: [box.ts:556–564](../../../../../packages/vibestack/src/remote/box.ts#L556-L564)*

### `Session.save()`

Records the job for other processes, unless one of them has forgotten it (`vibestack-remote cancel` of a finished job).

Returns if `this.closed` or `!fs.existsSync(jobDir(this.runId))`, sets the run to its run, sets the info to whether the run exists and `this.starter ? { job: run.job, key: run.key, cwd: run.cwd, script: run.scrip…`, and calls `writeJob(this.runId, this.servedAt === null ? { s: "live", startedAt: this.startedAt, p…`.

*Source: [box.ts:567–576](../../../../../packages/vibestack/src/remote/box.ts#L567-L576)*

### `Session.pump(follower)`

Hands a client's link the journal frames after its cursor, as fast as it takes them.

*Takes `follower` (`Follower`).*

```mermaid
flowchart TD
    s1(["Session.pump"])
    s2["Set link"]
    s1 --> s2
    s3{"the link is missing or link.draining?"}
    s2 --> s3
    s4["Return void"]
    s3 -- "Yes" --> s4
    s5["this.journal.read(link.cursor, link.tail)"]
    s3 --> s5
    s6["link.tail = undefined"]
    s5 --> s6
    s7["For each entry in entries"]
    s6 --> s7
    s8["link.lastDrain = performance.now()"]
    s7 --> s8
```

- Sets the link to the follower's link.
- Returns if the link is missing or `link.draining`.
- Calls `this.journal.read(link.cursor, link.tail)`.
- Updates `link.tail = undefined`.
- Walks through each entry in the entries:
  - Updates `link.cursor = entry.n`.
  - When `!link.socket.write(entry.line)`:
    - Updates `link.draining = true`.
    - Helper **`link.socket.once("drain")`:**
      - Returns if the follower's link is not the link.
      - Updates `link.draining = false`.
      - Updates `link.lastDrain = performance.now()`.
      - Calls `this.pump(follower)`.
    - Returns.
- Updates `link.lastDrain = performance.now()`.

*Source: [box.ts:579–599](../../../../../packages/vibestack/src/remote/box.ts#L579-L599)*

### `Session.toChild(data)`

*Takes `data` (`Buffer`).*

- When `this.child?.stdin` and the this's child stdin destroyed is missing:
  - Calls `this.child.stdin.write(data)`.
- Otherwise:
  - Appends the data to its stdin.

*Source: [box.ts:601–604](../../../../../packages/vibestack/src/remote/box.ts#L601-L604)*

### `Session.endStdin()`

Updates `this.stdinEnded = true`, then if `this.child?.stdin` and the this's child stdin destroyed is missing, calls `this.child.stdin.end()`.

*Source: [box.ts:606–609](../../../../../packages/vibestack/src/remote/box.ts#L606-L609)*

### `withLock(dir, body)`

Locks `<dir>/lock` for one machine's processes.

*Takes `dir` (text) and `body` (function returning `T` or async `T`); asynchronously returns `T`.*

Delegates to `lockAt(path.join(dir, "lock"), body)`.

*Source: [box.ts:615](../../../../../packages/vibestack/src/remote/box.ts#L615)*

### `hasCommit(bare, sha)`

------------------------------------------------------------- repository

*Takes `bare` (text) and `sha` (`Sha`); returns yes/no flag.*

Returns whether `spawnSync("git", ["cat-file", "-e", `${sha}^{commit}`], { cwd: bare }).status` is 0.

*Source: [box.ts:619](../../../../../packages/vibestack/src/remote/box.ts#L619)*

### `refValue(cwd, ref)`

*Takes `cwd` (text) and `ref` (text).*

Calls `spawnSync("git", ["rev-parse", "--verify", "-q", ref], { cwd, encoding: "utf8" })`, then returns whether the out's status is `0 ? out.stdout.trim() : null`.

*Source: [box.ts:620–623](../../../../../packages/vibestack/src/remote/box.ts#L620-L623)*

### `ensureRepo(bare)`

Makes the box's repository for `run` when it has none; true when this process did. It is made aside and renamed into place, so two first runs at once never both write its config, and none sees it half made.

*Takes `bare` (text); asynchronously returns yes/no flag.*

```mermaid
flowchart TD
    s1(["ensureRepo"])
    s2{"fs.existsSync(path.join(bare, HEAD))?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["Set init(dir)"]
    s2 --> s4
    s5["Set aside"]
    s4 --> s5
    s6["Creates directory aside"]
    s5 --> s6
    s7["Protected scope + error handlers"]
    s6 --> s7
```

- Returns false if `fs.existsSync(path.join(bare, "HEAD"))`.
- Helper **`init(dir)`:**
  - Awaits `git(dir, ["init", "-q", "--bare"])`.
  - Awaits `git(dir, ["config", "gc.auto", "0"])`.
  - Awaits `git(dir, ["config", "uploadpack.allowAnySHA1InWant", "true"])`.
- Sets the aside to ``${bare}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.new``.
- Creates directory `aside`.
- Tries the following:
  - Awaits `init(aside)`.
  - Calls `fs.renameSync(aside, bare)`.
  - Returns true.
  On failure:
    - Returns false if `fs.existsSync(path.join(bare, "HEAD"))`.
    - Awaits `init(bare)`.
    - Returns true.
  Always afterwards: calls `fs.rmSync(aside, { recursive: true, force: true })`.

*Source: [box.ts:629–650](../../../../../packages/vibestack/src/remote/box.ts#L629-L650)*

### `fetchOrigin(session, run, bare)`

Fetches origin's branches into the box's repository with a token the client sends for it, so history that origin has reaches the box from origin and never over the laptop's link.

*Takes `session` (`Session`), `run` (`RunRequest`), and `bare` (text).*

```mermaid
flowchart TD
    s1(["fetchOrigin"])
    s2{"the run's origin is missing or !/^https:\/\…?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["send({ t: phase, phase: seeding, detail: fetc…"]
    s2 --> s4
    s5["session.askToken()"]
    s4 --> s5
    s6["Set cancel"]
    s5 --> s6
    s7["void session.whenCancelled.then(() = cancel.a…"]
    s6 --> s7
    s8["Date.now()"]
    s7 --> s8
    s9["Protected scope + error handlers"]
    s8 --> s9
```

- Returns if the run's origin is missing or `!/^https:\/\/[A-Za-z0-9.-]+\/[A-Za-z0-9._/-]+$/.test(run.origin)`.
- Calls `send({ t: "phase", phase: "seeding", detail: `fetching history from ${run.origin}` })`.
- Awaits `session.askToken()`.
- Sets the cancel to `new AbortController()`.
- Reads `void session.whenCancelled.then(() => cancel.abort())`.
- Calls `Date.now()`.
- Tries the following:
  - Calls `githubCredConfig(token)` (Scopes the client's GitHub token strictly to https://github.com via an atomically-installed credential helper.).
  - Awaits `git(bare, [...auth.args, "fetch", "-q", "--no-tags", run.origin, "+refs/heads/*:refs/re…`.
  If `error (error)` occurs:
    - Returns if `session.cancelled`.
    - Sets the why to whether the current time minus the started is at least `FETCH_ORIGIN_MS ? `no end in ${FETCH_ORIGIN_MS / 60_000} mi…`.
    - Calls `say(`[remote] could not fetch ${run.origin} (${why}); this machine uploads what the box…`.

*Source: [box.ts:659–677](../../../../../packages/vibestack/src/remote/box.ts#L659-L677)*

### `worktreeDir(run, stateDir)`

The laptop's path when the box can host it, so error output names real local files. A directory the agent did not create is never taken over.

*Takes `run` (`RunRequest`) and `stateDir` (text); returns text.*

```mermaid
flowchart TD
    s1(["worktreeDir"])
    s2["Builds path from HOME / vs / run.key"]
    s1 --> s2
    s3["Resolves path from run.worktree"]
    s2 --> s3
    s4["Builds path from stateDir / owned"]
    s3 --> s4
    s5["Set owned"]
    s4 --> s5
    s6{"the owned exists?"}
    s5 --> s6
    s7["Return owned"]
    s6 -- "Yes" --> s7
    s8["Set chosen"]
    s6 --> s8
    s9{"the wanted is the run's worktree and the wa…?"}
    s8 --> s9
    s10["Handle branch"]
    s9 -- "Yes" --> s10
    s11["Writes file ownedFile"]
    s9 --> s11
    s12(["Return chosen"])
    s11 --> s12
```

- Builds a temporary path alongside the destination.
- Resolves path from `run.worktree`.
- Builds a temporary path alongside the destination.
- Sets the owned to `fs.readFileSync(ownedFile, "utf8")` when `fs.existsSync(ownedFile)`, otherwise nothing (`null`).
- Returns the owned if the owned exists.
- Sets the chosen to the fallback.
- When the wanted is the run's worktree and the wanted is not "/" and the wanted is not the home (`HOME`):
  - Tries the following:
    - Creates directory `path.dirname(wanted)`.
    - If `!fs.existsSync(wanted)` or `fs.readdirSync(wanted).length` is 0, updates the chosen to the wanted.
    On failure: handles it with ``.
- Writes file `ownedFile`.
- Returns the chosen.

*Source: [box.ts:683–698](../../../../../packages/vibestack/src/remote/box.ts#L683-L698)*

### `bootedAt()`

When this boot of the box began (epoch ms); 0 where the kernel does not say.

*Returns number.*

Returns `Number(/^btime (\d+)$/m.exec(readText("/proc/stat"))?.[1] ?? 0) * 1000`.

*Source: [box.ts:704](../../../../../packages/vibestack/src/remote/box.ts#L704)*

### `heldOpen(file)`

Whether a process has `file` open; false where there is no /proc to ask.

*Takes `file` (text); returns yes/no flag.*

- Sets the pids to nothing (`undefined`).
- Tries to updates the pids to `fs.readdirSync("/proc").filter((name) => /^\d+$/.test(name))`; if that fails, returns false.
- Checks whether any item in the pids satisfies `{ try { return fs.readdirSync(`/proc/${pid}/fd`).s…`.

*Source: [box.ts:707–713](../../../../../packages/vibestack/src/remote/box.ts#L707-L713)*

### `clearStaleGitLocks(bare, wt, key)`

Removes the git locks a run of this worktree could trip on, when they are stale: the box worktree's index.lock, and the ref locks of its refs and packed-refs in the repository. A lock from before this boot is stale; a newer one only when it is old and no process has it open, as a git that a stop and resume kept alive still has. Called under the worktree's lock, so no git of the runner's for this worktree holds one.

*Takes `bare` (text), `wt` (text), and `key` (text).*

```mermaid
flowchart TD
    s1(["clearStaleGitLocks"])
    s2["Set locks"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
    s5["bootedAt()"]
    s4 --> s5
    s6["For each lock in locks"]
    s5 --> s6
```

- Sets the locks to `[path.join(bare, "packed-refs.lock")]`.
- Tries the following:
  - Builds a temporary path alongside the destination.
  - Appends `path.join(fs.statSync(dotGit).isFile() ? path.resolve(wt, f…` to the locks.
  On failure: handles it with ``.
- Tries the following:
  - Builds a temporary path alongside the destination.
  - Walks through each name in `fs.readdirSync(refs, { recursive: true, encoding: "utf8" })`:
    - If the name ends with ".lock", appends `path.join(refs, name)` to the locks.
  On failure: handles it with ``.
- Calls `bootedAt()` (When this boot of the box began (epoch ms); 0 where the kernel does not say.).
- Walks through each lock in the locks:
  - Sets the mtime milliseconds to `fs.statSync(lock, { throwIfNoEntry: false })?.mtimeMs`.
  - If the mtime milliseconds is set and the mtime milliseconds is below the booted or the current time minus the mtime milliseconds exceeds the stale git lock milliseconds (`STALE_GIT_LOCK_MS`) and `!heldOpen(lock)`, calls `fs.rmSync(lock, { force: true })`.

*Source: [box.ts:721–736](../../../../../packages/vibestack/src/remote/box.ts#L721-L736)*

### `materialize(run, bare, wt, state)`

Moves the box worktree to `state`, rewriting only the laptop's news.

*Takes `run` (`RunRequest`), `bare` (text), `wt` (text), and `state` (`Sha`).*

```mermaid
flowchart TD
    s1(["materialize"])
    s2["Set in reference"]
    s1 --> s2
    s3["clearStaleGitLocks(bare, wt, run.key)"]
    s2 --> s3
    s4{"!fs.existsSync(path.join(wt, .git))?"}
    s3 --> s4
    s5["send({ t: phase, phase: worktree, detail: c…"]
    s4 -- "Yes" --> s5
    s6["git(bare, [update-ref, inRef, state])"]
    s4 --> s6
    s7["Builds path from ROOT / state / run.key / head"]
    s6 --> s7
    s8{"run.head and hasCommit(bare, run.head) and …?"}
    s7 --> s8
    s9["git(wt, [update-ref, --no-deref, HEAD, run.…"]
    s8 -- "Yes" --> s9
```

- Sets the in reference to ``refs/vs/${run.key}/in``.
- Calls `clearStaleGitLocks(bare, wt, run.key)` (Removes the git locks a run of this worktree could trip on, when they are stale: the box worktree's index.lock, and the ref locks of its refs and packed-refs in the repository. A lock from before this boot is stale; a newer one only when it is old and no process has it open, as a git that a stop and resume kept alive still has. Called under the worktree's lock, so no git of the runner's for this worktree holds one.).
- When `!fs.existsSync(path.join(wt, ".git"))`:
  - Calls `send({ t: "phase", phase: "worktree", detail: `checking out ${wt}` })`.
  - Awaits `git(bare, ["worktree", "prune"])`.
  - Calls `fs.rmSync(wt, { recursive: true, force: true })`.
  - Awaits `git(bare, ["worktree", "add", "-q", "--detach", "--force", wt, state])`.
- Otherwise:
  - Calls `refValue(bare, inRef)`.
  - When the base exists:
    - Awaits `applyDelta(wt, base, state, "target-wins", undefined, (file) => run.needs.outputs.some(…`.
  - Otherwise:
    - Awaits `git(wt, ["checkout", "-q", "-f", "--detach", state])`.
- Awaits `git(bare, ["update-ref", inRef, state])`.
- Builds a temporary path alongside the destination.
- When `run.head` and `hasCommit(bare, run.head)` and `readTrimmed(headFile)` is not the run's head:
  - Awaits `git(wt, ["update-ref", "--no-deref", "HEAD", run.head])`.
  - Awaits `git(wt, ["reset", "-q", run.head])`.
  - When `fs.existsSync(path.join(wt, ".gitmodules"))`:
    - Calls `send({ t: "phase", phase: "worktree", detail: "updating submodules" })`.
    - Calls `githubCredConfig(active?.originToken ?? null)` (Scopes the client's GitHub token strictly to https://github.com via an atomically-installed credential helper.).
    - Helper **`update(depth)`** — Delegates to `git(wt, [...auth.args, "submodule", "update", "--init", "--recursive", ...depth], { env…`.
    - Awaits `update(["--depth", "1"]).then(() => null, () => update([]).then(() => null, (error: unk…`.
    - When the failure exists:
      - Filters `failure.message.split("\n")` to items where `line.trim()`.
      - Calls `say(`[remote] submodules not updated; the next run retries: ${lines.find((line) => /fat…`.
      - Returns.
  - Writes file `headFile`.

*Source: [box.ts:739–772](../../../../../packages/vibestack/src/remote/box.ts#L739-L772)*

### `githubCredConfig(token, rootDir?)`

Scopes the client's GitHub token strictly to https://github.com via an atomically-installed credential helper.

*Takes `token` (text or none) and optional `rootDir`; returns `{ readonly args: readonly string[]; readonly env: Readonly<Record<string, string>>; }`.*

- Returns `{ args: [], env: {} }` if the token is missing.
- Builds a temporary path alongside the destination.
- Calls `(() => { try { return fs.readFileSync(helper, "utf8"); } catch { return ""; } })()`.
- If the existing is not the github cred script (`GITHUB_CRED_SCRIPT`), calls `writeAtomically(helper, GITHUB_CRED_SCRIPT, { mode: 0o700 })`.
- Sets the quoted to ``'${helper.replaceAll("'", `'\\''`)}'``.
- Returns an object containing `args`, `quoted`, `env`, and `VS_GIT_TOKEN`.

*Source: [box.ts:777–784](../../../../../packages/vibestack/src/remote/box.ts#L777-L784)*

### `runShell(session, command, cwd, env, limit)`

Setup, provision and start commands get the run's limit, so an install cannot take the box down either.

*Takes `session` (`Session`), `command` (text), `cwd` (text), `env` (`NodeJS.ProcessEnv`), and `limit` (number); asynchronously returns number.*

Returns `new Promise((resolve) => { if (session.cancelled) { resolve(130); return; } const argv = …`.

*Source: [box.ts:789–800](../../../../../packages/vibestack/src/remote/box.ts#L789-L800)*

### `readNumber(file)`

------------------------------------------------------------- memory

*Takes `file` (text); returns number or none.*

- Tries the following:
  - Trims whitespace from `fs.readFileSync(file, "utf8")`.
  - Returns whether the value is `"max" ? null : Number(value)`.
  On failure:
    - Returns nothing (`null`).

*Source: [box.ts:804–809](../../../../../packages/vibestack/src/remote/box.ts#L804-L809)*

### `capacity()`

Total memory this box may use: RAM, or the box's own cgroup limit when lower.

*Returns number.*

Takes the smaller of `os.totalmem()` and `readNumber("/sys/fs/cgroup/memory.max") ?? Infi…`.

*Source: [box.ts:812–814](../../../../../packages/vibestack/src/remote/box.ts#L812-L814)*

### `reservations()`

Builds a temporary path alongside the destination.

*Source: [box.ts:819](../../../../../packages/vibestack/src/remote/box.ts#L819)*

### `waitingRuns()`

Runs waiting to be admitted, each `<run>.json` with what it would reserve and when it asked.

Builds a temporary path alongside the destination.

*Source: [box.ts:821](../../../../../packages/vibestack/src/remote/box.ts#L821)*

### `liveWaiters()`

The runs still waiting whose agents still run, oldest first; the others' files are removed.

*Returns list of `{ runId: string; pid: number; bytes: number; started: number; }`.*

Creates directory `waitingRuns()`, then sorts `fs.readdirSync(waitingRuns()).flatMap((name) => {
    const file = path.join(waitingRuns(), name);
    try {
      const waiter = JSON.parse(fs.readFileSync(file, "utf8")) as { pid: number; bytes: number; started: number };
      const runId = path.basename(name, ".json");
      if (runs(waiter.pid, runId)) return [{ ...waiter, runId }];
      fs.rmSync(file, { force: true });
    } catch { /* being written */ }
    return [];
  })`.

*Source: [box.ts:824–836](../../../../../packages/vibestack/src/remote/box.ts#L824-L836)*

### `liveReservations()`

*Returns list of `(Reservation & { runId: string; })`.*

Creates directory `reservations()`, then delegates to `fs.readdirSync(reservations()).flatMap((name) => { const file = path.join(reservations(…`.

*Source: [box.ts:838–851](../../../../../packages/vibestack/src/remote/box.ts#L838-L851)*

### `gb(bytes)`

*Takes `bytes` (number); returns text.*

Delegates to `(bytes / 1024 ** 3).toFixed(1)`.

*Source: [box.ts:853](../../../../../packages/vibestack/src/remote/box.ts#L853)*

### `sliceDir()`

The cgroup every run's scope sits in, and one run's scope.

Calls `os.userInfo()`, then builds a temporary path alongside the destination.

*Source: [box.ts:856–859](../../../../../packages/vibestack/src/remote/box.ts#L856-L859)*

### `scopeDirOf(runId)`

*Takes `runId` (text).*

Builds a temporary path alongside the destination.

*Source: [box.ts:860](../../../../../packages/vibestack/src/remote/box.ts#L860)*

### `othersInSlice(own)`

Whether anything but the cgroup at `own` has processes in the slice the runs share: another run, a setup, a test's agent.

*Takes `own` (text); returns yes/no flag.*

- Builds a temporary path alongside the destination.
- Helper **`inside(dir)`:**
  - Sets the names to nothing (`undefined`).
  - Tries to updates the names to `fs.readdirSync(dir, { withFileTypes: true }).filter((e) => …`; if that fails, returns false.
  - Checks whether any item in the names satisfies `{ const child = path.join(dir, name); if (child =…`.
- Delegates to `inside(shared)`.

*Source: [box.ts:863–876](../../../../../packages/vibestack/src/remote/box.ts#L863-L876)*

### `holdsIn(dir)`

What a cgroup holds that the kernel cannot take back; 0 where there is no such cgroup.

*Takes `dir` (text); returns number.*

Calls `readNumber(path.join(dir, "memory.current"))` (------------------------------------------------------------- memory), then returns whether the current is not set or `!Number.isFinite(current) ? 0 : workingSet(current, readText(path.joi…`.

*Source: [box.ts:879–882](../../../../../packages/vibestack/src/remote/box.ts#L879-L882)*

### `heldBy(live, slice)`

What `live` runs take of the share runs have, each its reservation or what its scope holds, with the slice's holding when `slice`.

*Takes `live` (list of `(Reservation & { runId: string })`) and `slice` (yes/no flag); returns number.*

Delegates to `heldByRuns(live.map((r) => ({ reserved: r.bytes, holds: holdsIn(scopeDirOf(r.runId)) })…`.

*Source: [box.ts:885–886](../../../../../packages/vibestack/src/remote/box.ts#L885-L886)*

### `raiseLimits()`

Once a run ended, gives each run still going what the box can now spare it. Limits only rise here, so no run is cut below what it holds; a run's own monitor sees its new limit.

Returns if `!canScope()`, then awaits `withLock(ROOT, () => { const live = liveReservations(); for (const run of live) { if (r…` (Locks `<dir>/lock` for one machine's processes.).

*Source: [box.ts:892–904](../../../../../packages/vibestack/src/remote/box.ts#L892-L904)*

### `admit(session, runId, reservation, limit)`

Waits its turn, until what the live runs take (each its reservation or what it holds, whichever is more) plus this reservation, and that of the run that has waited longest, fits. A run alone with none ahead of it always starts. After MEMORY_WAIT_MS a run starts anyway, limited to the room left (at least 1 GB), so it cannot push the runs already going out of memory. Resolves with the time waited and the limit the run starts with.

*Takes `session` (`Session`), `runId` (text), `reservation` (`Reservation`), and `limit` (number); asynchronously returns `{ waitedMs: number; limit: number; }`.*

```mermaid
flowchart TD
    s1(["admit"])
    s2["Date.now()"]
    s1 --> s2
    s3["ceiling()"]
    s2 --> s3
    s4["Set granted"]
    s3 --> s4
    s5["Set told"]
    s4 --> s5
    s6["Builds path from waitingRuns() / ${runId}.json"]
    s5 --> s6
    s7["Guaranteed cleanup block"]
    s6 --> s7
```

- Calls `Date.now()`.
- Calls `ceiling()` (Most a single run may use, and all runs together: the rest stays for sshd and the agent.).
- Sets the granted to the limit.
- Sets the told to "".
- Builds a temporary path alongside the destination.
- Runs with guaranteed cleanup:
  - For ; ; :
    - Returns `{ waitedMs: Date.now() - started, limit }` if `session.cancelled`.
    - Awaits `withLock(ROOT, () => { const live = liveReservations(); const reserved = heldBy(live, t…` (Locks `<dir>/lock` for one machine's processes.).
    - Returns an object containing `waitedMs` and `limit` if the admitted exists.
    - Awaits `sleep(1000)`.
  Always afterwards: calls `fs.rmSync(waiting, { force: true })`.

*Source: [box.ts:913–949](../../../../../packages/vibestack/src/remote/box.ts#L913-L949)*

### `PAGE`

*Returns number.*

Calls `(() => { const out = spawnSync("getconf", ["PAGESIZE"], { encoding: "utf8" }); const pa…`.

*Source: [box.ts:951–955](../../../../../packages/vibestack/src/remote/box.ts#L951-L955)*

### `processes()`

Every process by pid.

*Returns map from number to `ProcessInfo`.*

```mermaid
flowchart TD
    s1(["processes"])
    s2["Set out"]
    s1 --> s2
    s3["Set names"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
    s5["For each name in names"]
    s4 --> s5
    s6(["Return out"])
    s5 --> s6
```

- Sets the out to `new Map<number, ProcessInfo>()`.
- Sets the names to nothing (`undefined`).
- Tries to updates the names to `fs.readdirSync("/proc")`; if that fails, returns the out.
- Walks through each name in the names:
  - When `/^\d+$/.test(name)`:
    - Tries the following:
      - Reads file ``/proc/${name}/stat``.
      - Splits `stat.slice(stat.lastIndexOf(")") + 2)` on " ".
      - Sets the cpu to `Number(fields[11]) + Number(fields[12]) + Number(fields[13]) + Number(fields[14])`.
      - Saves `Number(name)` in the out.
      On failure: handles it with ``.
- Returns the out.

*Source: [box.ts:961–975](../../../../../packages/vibestack/src/remote/box.ts#L961-L975)*

### `listeningPorts(pids)`

TCP ports in LISTEN state owned by processes of the group.

*Takes `pids` (list of number); returns set of number.*

```mermaid
flowchart TD
    s1(["listeningPorts"])
    s2["Set inodes"]
    s1 --> s2
    s3["For each file in [/proc/net/tcp, /proc/net/tc…"]
    s2 --> s3
    s4["Set ports"]
    s3 --> s4
    s5["For each pid in pids"]
    s4 --> s5
    s6(["Return ports"])
    s5 --> s6
```

- Sets the inodes to `new Map<string, number>()`.
- Walks through each file in `["/proc/net/tcp", "/proc/net/tcp6"]`:
  - Sets the table to nothing (`undefined`).
  - Tries to updates the table to `fs.readFileSync(file, "utf8")`; if that fails, skips to the next iteration.
  - Walks through each line in `table.split("\n").slice(1)`:
    - Splits `line.trim()` on /\s+/.
    - If `cols[3]` is "0A", saves `cols[9]!` in the inodes.
- Sets the ports to `new Set<number>()`.
- Walks through each pid in the pids:
  - Sets the fds to nothing (`undefined`).
  - Tries to updates the fds to `fs.readdirSync(`/proc/${pid}/fd`)`; if that fails, skips to the next iteration.
  - Walks through each fd in the fds:
    - Tries the following:
      - Sets the inode to `fs.readlinkSync(`/proc/${pid}/fd/${fd}`).match(/^socket:\[(\d+)\]$/)?.[1]`.
      - If the inode exists and the inodes already contains the inode, calls `ports.add(inodes.get(inode)!)`.
      On failure: handles it with ``.
- Returns the ports.

*Source: [box.ts:978–1001](../../../../../packages/vibestack/src/remote/box.ts#L978-L1001)*

### `readProcRss(pid)`

*Takes `pid` (number); returns number.*

- Tries the following:
  - Reads file ``/proc/${pid}/stat``.
  - Splits `stat.slice(stat.lastIndexOf(")") + 2)` on " ".
  - Returns whether `Number(fields[21]) * PAGE` or `0`.
  On failure:
    - Returns 0.

*Source: [box.ts:1003–1009](../../../../../packages/vibestack/src/remote/box.ts#L1003-L1009)*

### `cgroupSample(cgDir)`

*Takes `cgDir` (text); returns `{ pids: number[]; rss: number; }` or none.*

- Sets the raw to nothing (`undefined`).
- Tries to updates the raw to `fs.readFileSync(path.join(cgDir, "cgroup.procs"), "utf8")`; if that fails, returns nothing (`null`).
- Filters `raw.trim().split("\n").map(Number)` to items where the pid is safe integer and the pid exceeds 0.
- Sets the rss to 0.
- Walks through each pid in the pids:
  - Updates `rss += readProcRss(pid)`.
- Returns `pids` and `rss`.

*Source: [box.ts:1011–1018](../../../../../packages/vibestack/src/remote/box.ts#L1011-L1018)*

### `mostOf(seen)`

Each count at the most any of `seen` read.

*Takes `seen` (list of `ScopeMemory`); returns `ScopeMemory`.*

Returns an object containing `peak` and `swapped`.

*Source: [box.ts:1034–1037](../../../../../packages/vibestack/src/remote/box.ts#L1034-L1037)*

### `readText(file)`

*Takes `file` (text).*

- Tries to read file `file`; if that fails, returns "".

*Source: [box.ts:1039](../../../../../packages/vibestack/src/remote/box.ts#L1039)*

### `scopeMemory(peak, events, swapPeak?)`

Pure. A cgroup's memory.peak, memory.events and memory.swap.peak as numbers (ScopeMemory).

*Takes `peak` (text), `events` (text), and optional `swapPeak` (text); returns `ScopeMemory`.*

Sets the swapped to whether `Number(swapPeak.trim())` or `0`, then returns an object containing `peak` and `swapped`.

*Source: [box.ts:1042–1045](../../../../../packages/vibestack/src/remote/box.ts#L1042-L1045)*

### `readScopeMemory(dir)`

*Takes `dir` (text); returns `ScopeMemory`.*

Delegates to `scopeMemory(readText(path.join(dir, "memory.peak")), readText(path.join(dir, "memory.ev…` (Pure. A cgroup's memory.peak, memory.events and memory.swap.peak as numbers (ScopeMemory).).

*Source: [box.ts:1047](../../../../../packages/vibestack/src/remote/box.ts#L1047)*

### `readAccounting(prefix)`

*Takes `prefix` (text); returns `ScopeMemory`.*

- Calls `scopeMemory(readText(`${prefix}.peak`), readText(`${prefix}.events`), readText(`${prefi…` (Pure. A cgroup's memory.peak, memory.events and memory.swap.peak as numbers (ScopeMemory).).
- Calls `fs.rmSync(`${prefix}.peak`, { force: true })`.
- Calls `fs.rmSync(`${prefix}.swap`, { force: true })`.
- Calls `fs.rmSync(`${prefix}.events`, { force: true })`.
- Calls `fs.rmSync(`${prefix}.cg`, { force: true })`.
- Returns the measured.

*Source: [box.ts:1049–1056](../../../../../packages/vibestack/src/remote/box.ts#L1049-L1056)*

### `freshSelfInfo()`

*Returns text or none.*

Returns whether the self info exists and the current time minus the self info's at is below `SELF_INFO_MS ? selfInfo.stdout : null`.

*Source: [box.ts:1072](../../../../../packages/vibestack/src/remote/box.ts#L1072)*

### `shuttingDown()`

*Returns text or none.*

```mermaid
flowchart TD
    s1(["shuttingDown"])
    s2{"the process's environment boat ID is missing?"}
    s1 --> s2
    s3["Return null"]
    s2 -- "Yes" --> s3
    s4["freshSelfInfo()"]
    s2 --> s4
    s5{"the stdout is not set?"}
    s4 --> s5
    s6["spawnSync(boat, [info, self, --json], { enc…"]
    s5 -- "Yes" --> s6
    s7["Set state"]
    s5 --> s7
    s8["Protected scope + error handlers"]
    s7 --> s8
    s9{"the state exists and !BOAT_ON.test(state)?"}
    s8 --> s9
    s10["Return the box is shutting down: boat repor…"]
    s9 -- "Yes" --> s10
    s11["os.userInfo()"]
    s9 --> s11
    s12{"!fs.existsSync(path.join(LINGER_DIR, user.u…?"}
    s11 --> s12
    s13["Return null"]
    s12 -- "Yes" --> s13
    s14["Set runtime"]
    s12 --> s14
    s15(["Return fs.existsSync(path.join(runtime, sy…"])
    s14 --> s15
```

- Returns nothing (`null`) if the process's environment boat ID is missing.
- Calls `freshSelfInfo()`.
- When the stdout is not set:
  - Calls `spawnSync("boat", ["info", "self", "--json"], { encoding: "utf8", timeout: 10_000, env:…`.
  - Updates the stdout to asked.status === 0 ? asked.stdout : ".
  - If the stdout exists, updates the self info to `{ at: Date.now(), stdout }`.
- Sets the state to "".
- Tries to updates the state to `String((JSON.parse(stdout) as { sandbox?: { state?: unknown…`; if that fails, handles it with ``.
- Returns ``the box is shutting down: boat reports it ${state}`` if the state exists and `!BOAT_ON.test(state)`.
- Calls `os.userInfo()`.
- Returns nothing (`null`) if `!fs.existsSync(path.join(LINGER_DIR, user.username))`.
- Sets the runtime to whether `process.env.XDG_RUNTIME_DIR` or ``/run/user/${user.uid}``.
- Returns whether `fs.existsSync(path.join(runtime, "systemd", "private"))` or `fs.existsSync(path.join(runtim…`.

*Source: [box.ts:1074–1089](../../../../../packages/vibestack/src/remote/box.ts#L1074-L1089)*

### `sandboxOf(stayOn)`

Pure. The sandbox a stay-on command renews by name (`boat extend <id>`), if it names one.

*Takes `stayOn` (`StayOn`); returns optional text.*

Sets `[command, verb, sandbox]` to the stay on's argv, then returns the sandbox if the command exists and `path.basename(command)` is "boat" and the verb is "extend" and the sandbox exists and the sandbox is not "self" and `/^\w[\w-]*$/.test(sandbox)`.

*Source: [box.ts:1099–1102](../../../../../packages/vibestack/src/remote/box.ts#L1099-L1102)*

### `sliceOomKills()`

Processes the kernel has killed for memory in the slice every run's scope sits in; 0 where there is no slice.

*Returns number.*

Calls `os.userInfo()`, builds a temporary path alongside the destination, and parses `readText(file).match(/^oom_kill (\d+)/m)?.[1] ?? 0` as a number.

*Source: [box.ts:1104–1108](../../../../../packages/vibestack/src/remote/box.ts#L1104-L1108)*

### `ceiling()`

Most a single run may use, and all runs together: the rest stays for sshd and the agent.

*Returns number.*

Delegates to `Math.floor(capacity() * BOX_SHARE)`.

*Source: [box.ts:1110](../../../../../packages/vibestack/src/remote/box.ts#L1110)*

### `canScope()`

*Returns yes/no flag.*

```mermaid
flowchart TD
    s1(["canScope"])
    s2{"the scopes is set?"}
    s1 --> s2
    s3["Return scopes"]
    s2 -- "Yes" --> s3
    s4["bootId()"]
    s2 --> s4
    s5["ceiling()"]
    s4 --> s5
    s6["Set cache file"]
    s5 --> s6
    s7{"the cache file exists?"}
    s6 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9["Checks whether path.join(LINGER_DIR, os.userI…"]
    s7 --> s9
    s10["scopes = lingers && spawnSync(systemd-run, [-…"]
    s9 --> s10
    s11{"the cache file exists?"}
    s10 --> s11
    s12["Handle branch"]
    s11 -- "Yes" --> s12
    s13(["Return scopes"])
    s11 --> s13
```

- Returns the scopes if the scopes is set.
- Calls `bootId()`.
- Calls `ceiling()` (Most a single run may use, and all runs together: the rest stays for sshd and the agent.).
- Sets the cache file to `path.join(ROOT, `scoped-${boot}-${limit}`)` when the boot exists, otherwise "".
- When the cache file exists:
  - Tries the following:
    - Trims whitespace from `fs.readFileSync(cacheFile, "utf8")`.
    - Returns scopes = cached === "1 if the cached is "1" or the cached is "0".
    - Returns `scopes = false` if `Date.now() - Number(/^0:(\d+)$/.exec(cached)?.[1] ?? 0)` is below the scope retry milliseconds (`SCOPE_RETRY_MS`).
    On failure: handles it with ``.
- Checks whether `path.join(LINGER_DIR, os.userInfo().username)` exists.
- Updates the scopes to whether the lingers exists and `spawnSync("systemd-run", ["--user", "--scope", "…`.
- When the cache file exists:
  - Tries the following:
    - Creates directory `ROOT`.
    - Walks through each name in `fs.readdirSync(ROOT)`:
      - If the name starts with "scoped-" and `path.join(ROOT, name)` is not the cache file, calls `fs.rmSync(path.join(ROOT, name), { force: true })`.
    - Writes file `cacheFile`.
    On failure: handles it with ``.
- Returns the scopes.

*Source: [box.ts:1121–1146](../../../../../packages/vibestack/src/remote/box.ts#L1121-L1146)*

### `appendRunsLog(file, entry)`

*Takes `file` (text) and `entry`.*

Delegates to `appendJsonlRotated(file, entry, path.join(path.dirname(file), "runs-log.lock"))`.

*Source: [box.ts:1148](../../../../../packages/vibestack/src/remote/box.ts#L1148)*

### `runBoxMaintenance(bare, currentRunId)`

*Takes `bare` (text) and `currentRunId` (text).*

- Calls `Date.now()`.
- Tries the following:
  - Builds a temporary path alongside the destination.
  - Calls `fs.statSync(gcStamp, { throwIfNoEntry: false })`.
  - Sets the reference stat to the gc stat (falling back to `fs.statSync(path.join(bare, "config"), { throwIfNoEntry: false })`).
  - When the reference stat exists and the now minus the reference stat's mtime milliseconds exceeds the maintenance interval milliseconds (`MAINTENANCE_INTERVAL_MS`):
    - Writes file `gcStamp`.
    - Calls `spawn("git", ["gc", "--prune=7.days.ago", "--quiet"], { cwd: bare, detached: true, stdi…`.
  - Otherwise:
    - If the gc stat is missing, writes file `gcStamp`.
  On failure: handles it with ``.
- Tries the following:
  - Builds a temporary path alongside the destination.
  - Calls `fs.statSync(agentStamp, { throwIfNoEntry: false })`.
  - Returns if the agent stat exists and the now minus the agent stat's mtime milliseconds is at most the maintenance interval milliseconds (`MAINTENANCE_INTERVAL_MS`).
  - Writes file `agentStamp`.
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(agentsDir)`:
    - Gets the file name of `import.meta.dirname`.
    - Walks through each entry in `fs.readdirSync(agentsDir, { withFileTypes: true })`:
      - When its name is not the current agent:
        - Builds a temporary path alongside the destination.
        - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
        - If the stat exists and the now minus the stat's mtime milliseconds exceeds the agent retention milliseconds (`AGENT_RETENTION_MS`), calls `fs.rmSync(full, { recursive: true, force: true })`.
  - Calls `runsDir()`.
  - Sets the live runs to `new Set<string>([currentRunId])`.
  - When `fs.existsSync(rDir)`:
    - Lists entries in directory `rDir`.
    - Walks through each name in the entries:
      - When the name ends with ".sock":
        - Calls `name.slice(0, -5)`.
        - When the ID is not the current run ID:
          - Builds a temporary path alongside the destination.
          - Awaits `connectTo(full)`.
          - When the probe exists:
            - Calls `probe.destroy()`.
            - Adds the ID to the live runs.
          - Otherwise:
            - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
            - If the stat exists and the now minus the stat's mtime milliseconds exceeds the orphan run age milliseconds (`ORPHAN_RUN_AGE_MS`), calls `fs.rmSync(full, { force: true })`.
    - Walks through each name in the entries:
      - When the name ends with ".log":
        - Calls `name.slice(0, -4)`.
        - When `!(liveRuns.has(id))`:
          - Builds a temporary path alongside the destination.
          - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
          - If the stat exists and the now minus the stat's mtime milliseconds exceeds the orphan run age milliseconds (`ORPHAN_RUN_AGE_MS`), calls `fs.rmSync(full, { force: true })`.
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(statesDir)`:
    - Walks through each wt entry in `fs.readdirSync(statesDir, { withFileTypes: true })`:
      - When `wtEntry.isDirectory()`:
        - Builds a temporary path alongside the destination.
        - Walks through each name in `fs.readdirSync(wtState)`:
          - Calls `name.match(/^run-(.+)\.(?:peak|swap|events|cg)$/)`.
          - When the match exists or the live runs already contains `match[1]!`:
            - Builds a temporary path alongside the destination.
            - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
            - If the stat exists and the now minus the stat's mtime milliseconds exceeds the orphan run age milliseconds (`ORPHAN_RUN_AGE_MS`), calls `fs.rmSync(full, { force: true })`.
  On failure: handles it with ``.

*Source: [box.ts:1153–1223](../../../../../packages/vibestack/src/remote/box.ts#L1153-L1223)*

### `keepZswap()`

Turns zswap on again where bootstrap set it up and the box came up without it. Boat boxes resumed from a stop came up with zswap off though systemd-tmpfiles-setup had run, and their runs past a limit were killed rather than compressed.

Returns if `readTrimmed("/sys/module/zswap/parameters/enabled")` is "Y" or `!fs.existsSync(ZSWAP_CONF)`, then calls `spawnSync("sudo", ["-n", "systemd-tmpfiles", "--create", ZSWAP_CONF], { stdio: "ignore"…`.

*Source: [box.ts:1241–1244](../../../../../packages/vibestack/src/remote/box.ts#L1241-L1244)*

### `inScope(limit, argv, unit?)`

OOMPolicy=continue keeps systemd from SIGTERMing the rest of the scope when the kernel kills a process.

*Takes `limit` (number), `argv` (list of text), and optional `unit` (text); returns list of text.*

Calls `keepZswap()` (Turns zswap on again where bootstrap set it up and the box came up without it. Boat boxes resumed from a stop came up with zswap off though systemd-tmpfiles-setup had run, and their runs past a limit were killed rather than compressed.), calls `spawnSync("systemctl", ["--user", "set-property", "--runtime", SLICE, `MemoryMax=${ceil…`, updates `supportsLiteralScopeArgs ??= spawnSync("systemd-run", ["--help"], { encoding: "utf8", ti…`, and returns `[ "systemd-run", "--user", "--scope", "--quiet", "--collect", `--slice=${SLICE}`, ...(sup…`.

*Source: [box.ts:1247–1259](../../../../../packages/vibestack/src/remote/box.ts#L1247-L1259)*

### `pruneRefs(bare, prefix, keep, current)`

Keeps `current` and the newest refs under a prefix, `keep` in all: ref names lead with their run's time, and snapshot commits all share one date.

*Takes `bare` (text), `prefix` (text), `keep` (number), and `current` (text).*

Filters `(await git(bare, ["for-each-ref", "--sort=-refname", "--format=%(refname)", prefix])).toString().split("\n")` to items where the reference exists and the reference is not the current, calls `refs.slice(keep - 1)`, returns if the obsolete's length is missing, and awaits `git(bare, ["update-ref", "--stdin"], { input: obsolete.map((ref) => `delete ${ref}\n`).…`.

*Source: [box.ts:1262–1267](../../../../../packages/vibestack/src/remote/box.ts#L1262-L1267)*

### `sharedCache(run, wt)`

What a run uses of the machine's shared cache. `turbo`: the credentials for every turbo run on the box, not only the ones vibestack's task runner wraps (`turbo run dev` directly), when any turbo.json in the worktree names the same cache; the box token, when the machine has one, so box artifacts stay in the box namespace. `packs`: the shared spec results the client granted. A box token the cache worker turns away (asked once per run) is one line and neither, so nothing fails against it all run long.

*Takes `run` (`RunRequest`) and `wt` (text); asynchronously returns `{ turbo: NodeJS.ProcessEnv; packs: PackRemote | null; }`.*

- Calls `turboCache(wt, HOME)`.
- Sets the box to the run's packs (falling back to whether the turbo's role is `"box" ? turbo : null`).
- Sets the off to whether the box is set and `await refused(box)`.
- If the off exists, calls `say(`[remote] the shared cache at ${box.apiUrl} does not accept this machine's boxToken…`.
- Returns an object containing `turbo` and `TURBO_API`.

*Source: [box.ts:1278–1284](../../../../../packages/vibestack/src/remote/box.ts#L1278-L1284)*

### `cannotStart(program, cwd, searchPath)`

Why a command cannot start (missing directory or program), checked before spawning, so a scope wrapper's shell cannot turn it into an ordinary exit.

*Takes `program` (text), `cwd` (text), and `searchPath` (text).*

- Helper **`missing(message)`** — Delegates to `Object.assign(new Error(message), { code: "ENOENT" })`.
- If `!fs.statSync(cwd, { throwIfNoEntry: false })?.isDirectory()`, delegates to `missing(`no directory ${cwd}`)`.
- Sets the candidates to `[path.resolve(cwd, program)]` when `program.includes("/")`, otherwise `searchPath.split(":").filter…`.
- Helper **`runnable(file)`:**
  - Tries the following:
    - Calls `fs.accessSync(file, fs.constants.X_OK)`.
    - Delegates to `fs.statSync(file).isFile()`.
    On failure:
      - Returns false.
- Returns `candidates.some(runnable) ? null : missing(`${program}: command not found`)`.

*Source: [box.ts:1290–1298](../../../../../packages/vibestack/src/remote/box.ts#L1290-L1298)*

### `systemChrome()`

The box's own Chrome for Bombadil (CHROME), when the box ships one: on boat sandboxes Bombadil's navigations time out in Playwright's Chromium and pass in the system Chrome. Playwright's browser tests keep their own Chromium.

*Returns `NodeJS.ProcessEnv`.*

Returns an empty object if `process.env.CHROME`, finds the entry in `["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable"]` where `fs.existsSync(file)`, and returns `chrome ? { CHROME: chrome } : {}`.

*Source: [box.ts:1305–1309](../../../../../packages/vibestack/src/remote/box.ts#L1305-L1309)*

### `size(bytes)`

------------------------------------------------------------- lazy outputs

*Takes `bytes` (number); returns text.*

Returns whether `bytes >= 1024 ** 3 ? `${gb(bytes)} GB` : bytes >= 1024 ** 2 ? `${(bytes / 1024 ** 2).toFi…`.

*Source: [box.ts:1313](../../../../../packages/vibestack/src/remote/box.ts#L1313)*

### `bytesOf(wt, files)`

*Takes `wt` (text) and `files` (list of `PathDelta`); returns number.*

Delegates to `files.reduce((sum, file) => sum + (fs.lstatSync(path.join(wt, file.path), { throwIfNoEn…`.

*Source: [box.ts:1314](../../../../../packages/vibestack/src/remote/box.ts#L1314)*

### `sayStayed(needs, bare, wt, stateDir, left)`

Says in one line what a run left on the box (`left`: the lazy outputs that differ from what the laptop holds) and how to get it, when that changed since the worktree's last run said so.

*Takes `needs` (`Requirements`), `bare` (text), `wt` (text), `stateDir` (text), and `left` (list of `PathDelta`).*

- Filters the left to items where its target is set.
- Builds a temporary path alongside the destination.
- Sets the now to `stayed.length ? (await git(bare, ["hash-object", "--stdin"], { input: stayed.map((f…`.
- Returns if the now is `fs.readFileSync(mark, { encoding: "utf8", flag: "a+" })`.
- Writes file `mark`.
- Returns if the stayed's length is missing.
- Sets the globs to `new Set(stayed.map((file) => needs.lazyOutputs.find((glob) => path.matchesGlob(file…`.
- Calls `say(`[remote] ${stayed.length} file${stayed.length === 1 ? "" : "s"} (${size(bytesOf(wt…`.

*Source: [box.ts:1320–1329](../../../../../packages/vibestack/src/remote/box.ts#L1320-L1329)*

### `pull(repoKey, key)`

`box.ts pull <repoKey> <worktreeKey>`, with `{ globs, needs }` on stdin: commits the lazy outputs the worktree holds now (those matching `globs`, when there are any) on an empty commit and prints the pair for the client to fetch.

*Takes `repoKey` (text) and `key` (text).*

- Parses `fs.readFileSync(0, "utf8")` as JSON.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Sets the wt to `fs.readFileSync(owned, "utf8")` when `fs.existsSync(owned)`, otherwise "".
- When the wt is missing or `!fs.existsSync(path.join(wt, ".git"))`:
  - Calls `process.stdout.write(JSON.stringify({ files: 0 }) + "\n")`.
  - Returns.
- Awaits `withLock(stateDir, async () => { const held = await snapshot({ worktree: wt, indexFile:…` (Locks `<dir>/lock` for one machine's processes.).

*Source: [box.ts:1335–1355](../../../../../packages/vibestack/src/remote/box.ts#L1335-L1355)*

### `attachStreamCoalescer(session, child)`

*Takes `session` (`Session`) and `child` (`ChildProcess`); returns function returning nothing.*

```mermaid
flowchart TD
    s1(["attachStreamCoalescer"])
    s2["Set closed"]
    s1 --> s2
    s3["Set pending out"]
    s2 --> s3
    s4["Set flushStream(stream)"]
    s3 --> s4
    s5["Set enqueueStream(stream, chunk)"]
    s4 --> s5
    s6["Set onOut(chunk)"]
    s5 --> s6
    s7["Set onErr(chunk)"]
    s6 --> s7
    s8["child.stdout!.on(data, onOut)"]
    s7 --> s8
    s9["child.stderr!.on(data, onErr)"]
    s8 --> s9
    s10["child.stdout!.off(data, onOut)"]
    s9 --> s10
    s11["child.stderr!.off(data, onErr)"]
    s10 --> s11
    s12["flushStream(out)"]
    s11 --> s12
    s13["flushStream(err)"]
    s12 --> s13
    s14["closed = true"]
    s13 --> s14
```

- Sets the closed to false.
- Sets the pending out to an object containing `out`, `chunks`, `bytes`, `timer`, and `err`.
- Helper **`flushStream(stream)`:**
  - Sets the buf to the entry for the stream in pendingOut.
  - When `buf.timer`:
    - Calls `clearTimeout(buf.timer)`.
    - Updates `buf.timer = null`.
  - Returns if the closed exists or the buf's chunks length is missing.
  - Sets the merged to `buf.chunks[0]!` when the buf's chunks length is 1, otherwise `Buffer.concat(buf.chunks)`.
  - Updates `buf.chunks = []`.
  - Updates `buf.bytes = 0`.
  - Calls `session.output(stream, merged)`.
- Helper **`enqueueStream(stream, chunk)`:**
  - Returns if the closed exists.
  - Sets the buf to the entry for the stream in pendingOut.
  - Appends the chunk to the buf's chunks.
  - Updates `buf.bytes += chunk.length`.
  - When the buf's bytes is at least the coalesce flush bytes (`COALESCE_FLUSH_BYTES`):
    - Calls `flushStream(stream)`.
  - Otherwise:
    - If the buf's timer is missing, updates `buf.timer = setTimeout(() => flushStream(stream), 4)`.
- Helper **`onOut(chunk)`** — Delegates to `enqueueStream("out", chunk)`.
- Helper **`onErr(chunk)`** — Delegates to `enqueueStream("err", chunk)`.
- Calls `child.stdout!.on("data", onOut)`.
- Calls `child.stderr!.on("data", onErr)`.
- Calls `child.stdout!.off("data", onOut)`.
- Calls `child.stderr!.off("data", onErr)`.
- Calls `flushStream("out")`.
- Calls `flushStream("err")`.
- Updates the closed to true.

*Source: [box.ts:1359–1393](../../../../../packages/vibestack/src/remote/box.ts#L1359-L1393)*

### `serve(session)`

------------------------------------------------------------- serve

*Takes `session` (`Session`).*

- Awaits `session.firstRun()`.
- Returns if the run is missing.
- Throws an error ("invalid repository key") if `!NAME.test(run.repoKey)` or `!NAME.test(run.key)`.
- Sets `{ runId }` to the session.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Creates directory `stateDir`.
- Calls `Date.now()`.
- Takes the smaller of `run.needs.memoryBytes` and `ceiling()`.
- Helper **`record(outcome, exitCode, extra)`** — Returns an object containing `runId`, `worktree`, `script`, and `argv`.
- Helper **`stop()`** — Delegates to `send({ t: "exit", record: record("cancelled", 130) })`.
- Helper **`down()`:**
  - Calls `shuttingDown()`.
  - If the why exists, calls `session.down(why)`.
  - Returns whether the why is set.
- Returns if `down()`.
- Sets the awaited to nothing (`null`).
- Sets the live to nothing (`null`).
- Helper **`applyLive()`** — Returns nothing (`undefined`).
- Updates `session.onPushed = (state, ref) => { if (awaited?.state === state) { awaited.r…`.
- If `run.stayOn`, awaits `restored({ cli: run.stayOn.argv[0]!, say, stop: session.whenCancelled, known: freshSelf…`.
- If `session.cancelled`, delegates to `stop()`.
- Awaits `ensureRepo(bare)` (Makes the box's repository for `run` when it has none; true when this process did. It is made aside and renamed into place, so two first runs at once never both write its config, and none sees it half made.).
- If `!hasCommit(bare, run.state)` and the created exists or the run's upstream is set and `!hasCommit(bare, run.upstream)`, awaits `fetchOrigin(session, run, bare)` (Fetches origin's branches into the box's repository with a token the client sends for it, so history that origin has reaches the box from origin and never over the laptop's link.).
- If `session.cancelled`, delegates to `stop()`.
- If the run's upstream is set and `hasCommit(bare, run.upstream)`, awaits `git(bare, ["update-ref", `refs/vs/${run.key}/upstream`, run.upstream])`.
- When `!hasCommit(bare, run.state)`:
  - Sets the arrived to `new Promise<void>((resolve) => { awaited = { state: run.state, resolve }; })`.
  - Updates `session.needsClient = true`.
  - Calls `send({ t: "need", state: run.state, repo: `~/.vibestack/repos/${run.repoKey}.git` })`.
  - Races `[arrived, session.whenCancelled]` and takes whichever finishes first.
  - Updates `session.needsClient = false`.
  - If `session.cancelled`, delegates to `stop()`.
  - Throws an error ("the client did not push the worktree state") if `!hasCommit(bare, run.state)`.
- Calls `worktreeDir(run, stateDir)` (The laptop's path when the box can host it, so error output names real local files. A directory the agent did not create is never taken over.).
- Sets the current to the run's state.
- Sets the starting to an object containing `key`, `cwd`, `script`, `argv`, and `tree`.
- Helper **`startedAgo(older)`** — Returns ``started ${minutes(Date.now() - older.startedAt)}m ago``.
- Helper **`moveTo(state)`** — Delegates to `withLock(stateDir, async () => { await materialize(run, bare, wt, state); moveWorktree(…` (Locks `<dir>/lock` for one machine's processes.).
- Awaits `moveTo(current)`.
- Calls `send({ t: "synced", state: current })`.
- Races `[session.confirmed, session.whenCancelled]` and takes whichever finishes first.
- If `session.cancelled`, delegates to `stop()`.
- Filters `superseded(runId, starting)` to items where `stopJob(older.runId, "superseded")`.
- Walks through each older in the replaced:
  - Calls `say(`[remote] replaced run ${older.runId} (${startedAgo(older)})\n`)`.
- For const deadline = Date.now() +…; Date.now() < deadline && !ses…; :
  - Awaits `sleep(200)`.
- If `session.cancelled`, delegates to `stop()`.
- Returns if `down()`.
- If the run's needs memory bytes exceeds the limit, calls `say(`[remote] ${run.script ?? run.argv[0]} asks for ${gb(run.needs.memoryBytes)} GB but…`.
- Calls `openDepot(run.home, wt)`.
- Calls `linkTurboCache(wt, depotPaths(depot, run.repoKey).turbo)`.
- Runs `sharedCache(run, wt)` and `ensureNode(run.needs.node)` concurrently.
- If `session.cancelled`, delegates to `stop()`.
- Calls `depotEnv({ depot, repoKey: run.repoKey, nodeBin, path: PATH, turboLinked })`.
- Sets the compile cache to whether `process.env.NODE_COMPILE_CACHE` or `path.join(ROOT, "node-compile-cache")`.
- Sets the environment to `{ ...process.env, NODE_COMPILE_CACHE: compileCache, ...tools, ...shared.turbo, ...s…`.
- Awaits `pullPool({ depot, repoKey: run.repoKey, node: run.needs.node, packs: shared.packs }, se…`.
- If `session.cancelled`, delegates to `stop()`.
- Calls `seedPool(depotPaths(depot, run.repoKey).pool, wt, depot.store)`.
- Sets the setup environment to `{ ...env, CI: env.CI ?? "true" }`.
- Takes the larger of `limit` and `Math.min(ceiling(), run.needs.setupMemoryBytes …`.
- Calls `sliceOomKills()` (Processes the kernel has killed for memory in the slice every run's scope sits in; 0 where there is no slice.).
- Awaits `prepare({ run, worktree: wt, stateDir, depot, boot: bootId(), say, stopped: () => sessi…`.
- If `session.cancelled`, delegates to `stop()`.
- When the unprepared exists:
  - Returns if `down()`.
  - Sets the out of memory to whether `sliceOomKills()` exceeds the killed before.
  - Sets the crowded to `heldBy(liveReservations().filter((r) => r.runId !== runId), false) + setupLimit > c…`.
  - Calls `say(outOfMemory ? crowded ? `[remote] ${unprepared.phase} ran out of memory (exit ${unp…`.
  - Calls `send({ t: "exit", record: record("failed", unprepared.code) })`.
  - Returns.
- Sets the setup milliseconds to `Date.now() - began`.
- Takes the smaller of `limit` and `run.needs.watch ? WATCH_RESERVATION : run.needs…`.
- Awaits `admit(session, runId, { pid: process.pid, boot: bootId(), bytes: wanted, worktree: run.…` (Waits its turn, until what the live runs take (each its reservation or what it holds, whichever is more) plus this reservation, and that of the run that has waited longest, fits. A run alone with none ahead of it always starts. After MEMORY_WAIT_MS a run starts anyway, limited to the room left (at least 1 GB), so it cannot push the runs already going out of memory. Resolves with the time waited and the limit the run starts with.).
- Sets `{ waitedMs }` to the admission.
- Takes the smaller of `wanted` and `admission.limit`.
- Updates the limit to `Math.floor(spareLimit(admission.limit, ceiling(), heldBy(li…`.
- Builds a temporary path alongside the destination.
- When `session.cancelled`:
  - Calls `fs.rmSync(reservationFile, { force: true })`.
  - Delegates to `stop()`.
- When `down()`:
  - Calls `fs.rmSync(reservationFile, { force: true })`.
  - Returns.
- Sets the scope unit to ``vs-${runId}.scope`` when `canScope()`, otherwise nothing (`null`).
- Sets the scoped to whether the scope unit is set.
- Builds a temporary path alongside the destination.
- Sets the argv to `scopeUnit ? inScope(limit, ["/bin/sh", "-c", SCOPE_WRAPPER, "vs-run", accounting, .…`.
- Calls `Date.now()`.
- Throws an error (`invalid working directory ${JSON.stringify(run.cwd)}`) if the run's working directory is not "" and `!safePath(run.cwd)`.
- Resolves path from `wt` / `run.cwd`.
- Resolves path from `wt`.
- Throws an error (`working directory escapes worktree: ${JSON.stringify(run.cwd)}`) if the run working directory is not the resolved wt and the run working directory does not start with resolvedWt + path.sep.
- Calls `cannotStart(run.argv[0]!, runCwd, env.PATH ?? "")` (Why a command cannot start (missing directory or program), checked before spawning, so a scope wrapper's shell cannot turn it into an ordinary exit.).
- Sets the child to nothing (`null`) when the missing exists, otherwise `session.spawnTracked(argv[0]!, argv.slice(1), { cwd: runCwd, env, …`.
- Sets the spawn error to the missing (falling back to `(child && await new Promise<NodeJS.ErrnoException | null>((resolve) => {…`).
- When the child is missing or the spawn error exists or the child's pid is missing:
  - Calls `fs.rmSync(reservationFile, { force: true })`.
  - Calls `say(`[remote] cannot run ${run.argv[0]} in ${run.cwd || "."}: ${spawnError?.message ?? …`.
  - Calls `record("failed", spawnError?.code === "ENOENT" ? 127 : 126, { waitedMs, setupMs })`.
  - Awaits `appendRunsLog(path.join(ROOT, "runs.jsonl"), { ...failed, scoped })`.
  - Calls `send({ t: "exit", record: failed })`.
  - Returns.
- Sets the pgid to the child's pid.
- Calls `session.running()`.
- Calls `writeAtomically(reservationFile, JSON.stringify({ pid: process.pid, group: pgid, boot: …`.
- Walks through each name in `session.pendingSignals.splice(0)`:
  - Calls `killGroup(pgid, name)`.
- Calls `attachStreamCoalescer(session, child)`.
- Calls `Promise.resolve()`.
- Updates the apply live to `() => { syncing = syncing.then(async () => { const next = l…`.
- Calls `applyLive()`.
- Sets the peak to 0.
- Sets the open to `new Set<number>()`.
- Sets the cached cg directory to "".
- Sets the polled to an object containing `peak`, `swapped`, `oomKills`, `limitHits`, and `maxHits`.
- Sets the crowded to false.
- Sets the swap noted to false.
- Helper **`sharesSlice()`** — Returns `liveReservations().some((r) => r.runId !== runId && r.group !== undefined) || othersInSli…`.
- Helper **`noteSwap(m)`:**
  - Returns if the swap noted exists or the m's swapped is 0 or the m's maximum hits is 0.
  - Updates the swap noted to true.
  - Calls `say(`[remote] ${run.script ?? run.argv[0]} outgrew its ${gb(limit)} GB limit: what it h…`.
- Sets the watch ports to the run's needs watch.
- Sets the poll milliseconds to 1000 when the watch ports exists or the scoped is missing, otherwise 3000.
- Calls `setInterval(() => { if (scoped && !cachedCgDir) cachedCgDir = readTrimmed(`${accounting…`.
- Helper **`settled()`** — Returns nothing (`undefined`).
- Calls `around({ depot, repoKey: run.repoKey, worktree: wt, node: run.needs.node, packs: shared…`.
- Sets `[code, signal]` to `new Promise<[number | null, NodeJS.Signals | null]>((resolve) => { child.on("exit",…`.
- Calls `closeStreams()`.
- Calls `clearInterval(monitor)`.
- Sets the cg directory to whether the cached cg directory exists or `scoped ? readTrimmed(`${accounting}.cg`) : ""`.
- Sets the at exit to `readScopeMemory(cgDir)` when the cg directory exists, otherwise the polled.
- Calls `readAccounting(accounting)`.
- Calls `mostOf(written, polled, atExit)` (Each count at the most any of `seen` read.).
- If the measured's oom kills exceeds the polled's oom kills and the measured's limit hits is 0 and `sharesSlice()`, updates the crowded to true.
- Calls `noteSwap(measured)`.
- When the scope unit exists:
  - Sets the failure to `new Promise<Error | null>((resolve) => { execFile("systemctl", ["--user", "stop", s…`.
  - If the failure exists and the cg directory exists and `/^populated 1$/m.test(readText(path.join(cgDir, "cgroup.events")))`, calls `say(`[remote] could not stop ${scopeUnit}: ${failure.message.trim()}\n`)`.
- For let tries = 0; tries < 30 && members(pgid).s…; tries++:
  - Awaits `sleep(100)`.
- If `members(pgid).size`, calls `killGroup(pgid, "SIGKILL")`.
- Calls `fs.rmSync(reservationFile, { force: true })`.
- Awaits `raiseLimits().catch(() => undefined)`.
- Calls `settled()`.
- Reads `syncing`.
- Sets the warm to the warming's report.
- Sets the exit code to the code (falling back to `128 + (signal ? os.constants.signals[signal] : 0)`).
- Returns if the scoped exists and the exit code is not 0 and the session's cancelled is missing and the current time minus the started run is below the scope fails milliseconds (`SCOPE_FAILS_MS`) and `down()`.
- Sets the outcome to "cancelled" when `session.cancelled`, otherwise whether the measured's oom kills exceeds 0 or `(!scoped && exitCode ===…`.
- Awaits `withLock(stateDir, async () => { const result = await snapshot({ worktree: wt, indexFil…` (Locks `<dir>/lock` for one machine's processes.).
- Calls `record(outcome, outcome === "cancelled" ? 130 : exitCode, { waitedMs, setupMs, duration…`.
- Awaits `appendRunsLog(path.join(ROOT, "runs.jsonl"), { ...final, scoped })`.
- Awaits `runBoxMaintenance(bare, runId)`.
- Calls `send({ t: "exit", record: final })`.
- Helper **`alone()`** — Checks whether every item in `fs.readdirSync(runsDir())` satisfies the name is the run ID or `!isLive(name, readJob(name))`.
- Updates the lingering to `Promise.allSettled([warming.shared, upkeep({ depot, repoKey…`.

*Source: [box.ts:1397–1677](../../../../../packages/vibestack/src/remote/box.ts#L1397-L1677)*

### `status()`

`box.ts status`: one JSON object about the box, for `vibestack remote status`.

- Calls `processes()` (Every process by pid.).
- Transforms each item of `liveReservations()`.
- Sets the available to `Number(fs.readFileSync("/proc/meminfo", "utf8").match(/MemAvailable:\s+(\d+)/)?.[1]…`.
- Sets the disk free to 0.
- Tries the following:
  - Calls `fs.statfsSync(HOME)`.
  - Updates the disk free to `s.bavail * s.bsize`.
  On failure: handles it with ``.
- Calls `process.stdout.write(JSON.stringify({ hostname: os.hostname(), arch: os.arch(), cpus: o…`.

*Source: [box.ts:1680–1693](../../../../../packages/vibestack/src/remote/box.ts#L1680-L1693)*

### `socketOf(runId)`

*Takes `runId` (text).*

Builds a temporary path alongside the destination.

*Source: [box.ts:1695](../../../../../packages/vibestack/src/remote/box.ts#L1695)*

### `logOf(runId)`

*Takes `runId` (text).*

Builds a temporary path alongside the destination.

*Source: [box.ts:1696](../../../../../packages/vibestack/src/remote/box.ts#L1696)*

### `connectTo(file)`

*Takes `file` (text); asynchronously returns any value.*

Returns `new Promise<net.Socket | null>((resolve) => { const socket = net.connect(file); socket.on…`.

*Source: [box.ts:1698–1702](../../../../../packages/vibestack/src/remote/box.ts#L1698-L1702)*

### `listen(server, file)`

Listens on the run's socket; false when a live owner already holds it.

*Takes `server` (`net.Server`) and `file` (text); asynchronously returns yes/no flag.*

- For let tries = 0; tries < 2; tries++:
  - Sets the error to `new Promise<NodeJS.ErrnoException | null>((resolve) => { server.once("error", resol…`.
  - Returns true if the error is missing.
  - Throws `error` if the error's code is not "EADDRINUSE".
  - Awaits `connectTo(file)`.
  - When the probe exists:
    - Calls `probe.destroy()`.
    - Returns false.
  - Calls `fs.rmSync(file, { force: true })`.
- Returns false.

*Source: [box.ts:1705–1718](../../../../../packages/vibestack/src/remote/box.ts#L1705-L1718)*

### `own(runId)`

`box.ts own <runId>`: owns one job from start to release, detached from every ssh link and client.

*Takes `runId` (text).*

```mermaid
flowchart TD
    s1(["own"])
    s2["Creates directory runsDir()"]
    s1 --> s2
    s3["Set session"]
    s2 --> s3
    s4["net.createServer({ allowHalfOpen: true }, (so…"]
    s3 --> s4
    s5{"!await listen(server, socketOf(runId))?"}
    s4 --> s5
    s6["flushCompileCache()"]
    s5 -- "Yes" --> s6
    s7["Set job"]
    s5 --> s7
    s8["session = active = job"]
    s7 --> s8
    s9["Set crashing"]
    s8 --> s9
    s10["Set process.on(uncaughtException)"]
    s9 --> s10
    s11["Set process.on(SIGUSR2)"]
    s10 --> s11
    s12["sweepJobs()"]
    s11 --> s12
    s13["Protected scope + error handlers"]
    s12 --> s13
    s14["job.finished()"]
    s13 --> s14
    s15["job.released"]
    s14 --> s15
    s16["Closes server"]
    s15 --> s16
    s17["Closes job"]
    s16 --> s17
    s18["active = null"]
    s17 --> s18
    s19["Closes job.journal"]
    s18 --> s19
    s20{"job.discard and the job's epitaph is set?"}
    s19 --> s20
    s21["buryJob(runId, job.epitaph)"]
    s20 -- "Yes" --> s21
    s22["fs.rmSync(socketOf(runId), { force: true })"]
    s20 --> s22
    s23["concurrent"]
    s22 --> s23
    s24["flushCompileCache()"]
    s23 --> s24
    s25["fs.rmSync(logOf(runId), { force: true })"]
    s24 --> s25
```

- Creates directory `runsDir()`.
- Sets the session to nothing (`null`).
- Calls `net.createServer({ allowHalfOpen: true }, (socket) => { if (session) session.attach(soc…`.
- When `!await listen(server, socketOf(runId))`:
  - Calls `flushCompileCache()`.
  - Calls `process.exit(0)`.
- Sets the job to `new Session(runId)`.
- Updates the session to `active = job`.
- Sets the crashing to false.
- Helper **`process.on("uncaughtException")`:**
  - Returns if the crashing exists.
  - Updates the crashing to true.
  - Calls `job.cancel()`.
  - Calls `send({ t: "fatal", message: error.message })`.
  - Calls `job.finished()`.
  - Reads `void Promise.race([job.released, sleep(5000)]).then(async () => { server.close(); a…`.
- Helper **`process.on("SIGUSR2")`:**
  - Calls `stopWhy(runId)`.
  - When the why is "moved":
    - Calls `job.moved()`.
  - Otherwise:
    - Calls `job.stop(why)`.
- Calls `sweepJobs()`.
- Tries the following:
  - Awaits `serve(job)` (------------------------------------------------------------- serve).
  If `error (error)` occurs:
    - Calls `job.cancel()`.
    - Calls `send({ t: "fatal", message: (error as Error).message })`.
- Calls `job.finished()`.
- Reads `job.released`.
- Closes the server.
- Closes the job.
- Clears the active.
- Closes the job's journal.
- When `job.discard` and the job's epitaph is set:
  - Calls `buryJob(runId, job.epitaph)`.
- Otherwise:
  - If `job.discard`, calls `forgetJob(runId)`.
- Calls `fs.rmSync(socketOf(runId), { force: true })`.
- Runs `lingering` and `job.stayedOn` concurrently.
- Calls `flushCompileCache()`.
- Calls `fs.rmSync(logOf(runId), { force: true })`.
- Calls `process.exit(0)`.

*Source: [box.ts:1721–1770](../../../../../packages/vibestack/src/remote/box.ts#L1721-L1770)*

### `join(runId, job)`

The job a fresh start runs as: the live or uncollected job with the same key when there is one, else `runId`, claimed for the key so that two starts at once make one job. Null: start `runId`'s owner.

*Takes `runId` (text) and `job` (`JobKey` or none); returns text or none.*

- For ; ; :
  - Sets the found to whether the job exists and `findJob(job)`.
  - Returns the found's run ID if the found exists.
  - Calls `writeJob(runId, { s: "live", startedAt: Date.now(), pid: process.pid, boot: bootId(), p…`.
  - Returns nothing (`null`) if the job is missing or `claimJob(job, runId)`.
  - Calls `forgetJob(runId)`.

*Source: [box.ts:1777–1785](../../../../../packages/vibestack/src/remote/box.ts#L1777-L1785)*

### `collect(runId, startedAt, info)`

Serves a finished job whose owner has left, from its journal: the client gets what it missed, then says bye (the job is forgotten once no other client that followed it may come back for it) or leaves.

*Takes `runId` (text), `startedAt` (number), and `info` (`JobInfo`).*

- Calls `openJournal(jobDir(runId))`.
- Sets the heard to 0.
- Sets the finishing to false.
- Helper **`out(line)`** — Delegates to `process.stdout.write(line)`.
- Calls `process.stdout.on("error", () => process.exit(0))`.
- Helper **`process.stdin.on("end")`** — If the finishing is missing, calls `process.exit(0)`.
- Calls `process.stdin.on("data", lineReader((line) => { let message: ReturnType<typeof decodeTo…`.

*Source: [box.ts:1792–1820](../../../../../packages/vibestack/src/remote/box.ts#L1792-L1820)*

### `relay(requested, fresh, key)`

`box.ts run <runId> [new [jobKey]]`: what each ssh link runs. Relays bytes between its stdio and the job's owner. `new` starts the job, or joins the live or uncollected job with the same key; a finished job whose owner has left is served from its journal.

*Takes `requested` (text), `fresh` (yes/no flag), and `key` (`JobKey` or none).*

```mermaid
flowchart TD
    s1(["relay"])
    s2["shuttingDown()"]
    s1 --> s2
    s3{"the down exists?"}
    s2 --> s3
    s4["process.stdout.write(encode({ t: down, deta…"]
    s3 -- "Yes" --> s4
    s5["Set found"]
    s3 --> s5
    s6["Set run ID"]
    s5 --> s6
    s7["connectTo(socketOf(runId))"]
    s6 --> s7
    s8["Set exited"]
    s7 --> s8
    s9{"the socket is missing and the found is not …?"}
    s8 --> s9
    s10["Creates directory runsDir()"]
    s9 -- "Yes" --> s10
    s11["For let deadline = Date.now() + 6…; !socket &…"]
    s9 --> s11
    s12{"the socket is missing and the found is not …?"}
    s11 --> s12
    s13["forgetJob(runId)"]
    s12 -- "Yes" --> s13
    s14{"the socket is missing?"}
    s12 --> s14
    s15["readJob(runId)"]
    s14 -- "Yes" --> s15
    s16["socket.on(error, () = process.exit(0))"]
    s14 --> s16
    s17["socket.on(close, () = process.exit(0))"]
    s16 --> s17
    s18["process.stdout.on(error, () = process.exit(0))"]
    s17 --> s18
    s19["Set process.stdin.on(end)"]
    s18 --> s19
    s20["Runs process.stdin then applies socket → { en…"]
    s19 --> s20
    s21["Runs socket then applies process.stdout"]
    s20 --> s21
```

- Calls `shuttingDown()`.
- When the down exists:
  - Calls `process.stdout.write(encode({ t: "down", detail: down }), () => process.exit(0))`.
  - Returns.
- Sets the found to `join(requested, key)` when the fresh exists, otherwise the requested.
- Sets the run ID to the found (falling back to the requested).
- Awaits `connectTo(socketOf(runId))`.
- Sets the exited to false.
- When the socket is missing and the found is not set:
  - Creates directory `runsDir()`.
  - Calls `fs.openSync(logOf(runId), "a")`.
  - Sets the compile cache to whether `process.env.NODE_COMPILE_CACHE` or `path.join(ROOT, "node-compile-cache")`.
  - Sets the owner to nothing (`undefined`).
  - Runs with guaranteed cleanup:
    - Updates the owner to `spawn(process.execPath, [import.meta.filename, "own", runId…`.
    Always afterwards: calls `fs.closeSync(log)`.
  - Calls `owner.unref()`.
  - Helper **`owner.on("exit")`** — Updates the exited to true.
- For let deadline = Date.now() + 6…; !socket && !exited && Date.no…; delay = Math.min(100, Math.ro…:
  - Awaits `sleep(delay)`.
  - Updates the socket to `await connectTo(socketOf(runId))`.
- When the socket is missing and the found is not set:
  - Calls `forgetJob(runId)`.
  - Calls `process.stderr.write(`the run owner did not start; see ${logOf(runId)}\n`)`.
  - Calls `process.exit(198)`.
- When the socket is missing:
  - Calls `readJob(runId)`.
  - If the state's s is "finished" and `state.info`, delegates to `collect(runId, state.startedAt, state.info)` (Serves a finished job whose owner has left, from its journal: the client gets what it missed, then says bye (the job is forgotten once no other client that followed it may come back for it) or leaves.).
  - Calls `epitaph(runId)`.
  - Calls `process.stdout.write(encode(stopped === null ? { t: "gone", why: state ? "restarted" : …`.
  - Calls `process.exit(0)`.
- Calls `socket.on("error", () => process.exit(0))`.
- Calls `socket.on("close", () => process.exit(0))`.
- Calls `process.stdout.on("error", () => process.exit(0))`.
- Helper **`process.stdin.on("end")`** — Calls `socket.destroy()`, then calls `process.exit(0)`.
- Runs `process.stdin` through `socket → { end: false }`.
- Runs `socket` through `process.stdout`.

*Source: [box.ts:1828–1875](../../../../../packages/vibestack/src/remote/box.ts#L1828-L1875)*

### `answer(result)`

Prints what a one-shot command found as one JSON line; a failure is its message and exit 1.

*Takes `result` (async any value).*

Delegates to `result.then( (value) => { process.stdout.write(JSON.stringify(value) + "\n"); }, (error…`.

*Source: [box.ts:1878–1881](../../../../../packages/vibestack/src/remote/box.ts#L1878-L1881)*

### `unlessDown(work)`

A one-shot command that writes what a snapshot or the next run keeps (adopt, seal): refused on a box that is shutting down, where it would be lost at the next resume, so the client wakes the box (or saves later) instead.

*Takes `work` (function returning async any value).*

Calls `shuttingDown()`, then delegates to `answer(down ? Promise.reject(new Error(down)) : work())` (Prints what a one-shot command found as one JSON line; a failure is its message and exit 1.).

*Source: [box.ts:1887–1890](../../../../../packages/vibestack/src/remote/box.ts#L1887-L1890)*

### `(module top-level)`

- When `import.meta.main`:
  - Calls `process.argv.slice(2)`.
  - Sets the named to whether the ID is set and `NAME.test(id)`.
  - When the command is "status":
    - Calls `status()` (`box.ts status`: one JSON object about the box, for `vibestack remote status`.).
  - Otherwise:
    - When the command is "jobs" and the named exists:
      - Calls `process.stdout.write(JSON.stringify(jobsOf(id)) + "\n")`.
    - Otherwise:
      - When the command is "cancel" and the named exists:
        - Calls `process.stdout.write(JSON.stringify({ stopped: stopJob(id, "cancelled") }) + "\n")`.
      - Otherwise:
        - When the command is "pull" and the named exists and the flag is present and `NAME.test(flag)`:
          - Reads `void pull(id, flag)`.
        - Otherwise:
          - When the command is "adopt" and the named exists and the flag is present and `NAME.test(flag)`:
            - Reads `void unlessDown(() => adoptImage(id, flag))`.
          - Otherwise:
            - When the command is "seal" and `sealRequest(process.argv.slice(3))`:
              - Reads `void unlessDown(() => seal(sealRequest(process.argv.slice(3))!))`.
            - Otherwise:
              - When the command is "own" and the named exists:
                - Reads `void own(id)`.
              - Otherwise:
                - When the command is "run" and the named exists and the flag is missing or the flag is "new" and the key is missing or the key is a job key:
                  - Reads `void relay(id, flag === "new", key ?? null)`.
                - Otherwise:
                  - Calls `process.stderr.write("usage: box.ts status | jobs <worktreeKey> | cancel <runId> | pull…`.
                  - Calls `process.exit(2)`.

*Source: [box.ts:1892–1907](../../../../../packages/vibestack/src/remote/box.ts#L1892-L1907)*
