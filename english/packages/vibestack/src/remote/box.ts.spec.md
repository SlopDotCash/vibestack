# Module Specification: `box.ts`

- **Source:** `packages/vibestack/src/remote/box.ts` (TypeScript, rev `e7013be00c11`)
- **Coverage:** 116 explained · 4 partial · 1 opaque (121 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `FollowerLink` | readonly `socket: net.Socket`, `cursor: number`, `tail: number \| undefined`, `draining: boolean`, `lastDrain: number` — *Intent: One ssh link of a client: where it is in the journal, and whether it takes what it is sent.* | `box.ts:L129-L138` |
| interface | `Follower` | readonly `client: string`, `heard: number`, `acked: number`, `confirmed: boolean`, `done: "bye" \| "detach" \| "cancel" \| null`, `link: FollowerLink \| null`, `lastSeenAt: number`, `tookExit?: boolean` — *Intent: One client of a job, across its links. Several follow one job, each from its own place in the journal.* | `box.ts:L141-L156` |
| class | `Session` | readonly `runId: string`, readonly `startedAt: number`, readonly `journal: Journal`, `run: RunRequest \| null`, `cancelled: boolean`, `discard: boolean`, `epitaph: string \| null`, `stayedOn: Promise<void>`, `needsClient: boolean`, `listening: boolean`, `pendingSignals: NodeJS.Signals[]`, `stdin: Buffer[]`, `stdinEnded: boolean`, `child: ChildProcess \| null`, readonly `children: Set<number>`, `onPushed: (state: Sha, ref: string) => void`, `originToken: string \| null`, `onToken: (token: string \| null) => void`, readonly `whenCancelled: Promise<void>`, readonly `confirmed: Promise<void>`, readonly `released: Promise<void>`, readonly `tick: NodeJS.Timeout`, `startWaiter: ((run: RunRequest \| null) => void) \| null`, `markCancelled: () => void`, `markConfirmed: () => void`, `markReleased: () => void`, `isConfirmed: boolean`, `phase: "preparing" \| "running"`, `commandAt: number \| null`, `exitCode: number \| null`, `servedAt: number \| null`, `collectedAt: number \| null`, `exitN: number \| null`, `owed: number`, `closed: boolean`, `movedTold: boolean`, `starter: string \| null`, readonly `followers: Map<string, Follower>`, `lastProgressAt: number`, `lastCheckAt: number`, `suspendedMs: number`, `cpu: number`, `cpuGained: number` — *Intent: One job, whichever clients and ssh links currently carry it. A signal or a cancel that arrives during seeding, setup or admission is never lost, and nothing that runs the user's commands starts before a client has acknowledged the job. Only a client that has acknowledged the job stops it, and only when no other client follows it: one that joined another client's job and left before it heard so changes nothing. Its frames go to the journal; each linked client reads them from its own cursor.* | `box.ts:L167-L610` |
| interface | `Reservation` | `pid: number`, `group?: number`, `boot?: string`, `bytes: number`, `asked?: number`, `worktree: string`, `argv: readonly string[]`, `started: number` — *Intent: A run admitted on the box: what it reserved (`bytes`) and, from newer boxes, the limit it asked for (`asked`).* | `box.ts:L817` |
| interface | `ProcessInfo` | readonly `ppid: number`, readonly `pgrp: number`, readonly `sid: number`, readonly `rss: number`, readonly `cpu: number` — *Intent: `cpu`: clock ticks the process and its reaped children used.* | `box.ts:L958` |
| interface | `ScopeMemory` | readonly `peak: number`, readonly `swapped: number`, readonly `oomKills: number`, readonly `limitHits: number`, readonly `maxHits: number` — *Intent: `peak`: the most the run wanted, what it held in RAM at most and what it had swapped (compressed) at most, which may count a little twice; `swapped` that second part alone. `maxHits`: times the cgroup's use reached its own limit and was pressed back under it, into swap when there is swap. `limitHits`: times that failed and the cgroup's own limit killed; kills beyond those came from the slice above it filling.* | `box.ts:L1031` |

## Behaviors

### `HOME` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `HOME`: Calls `os.homedir()`.

<details>
<summary>Details & Provenance (`box.ts:L41`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/box.ts:41-41` (offsets `2829..2855`, hash `39221ffff0b9`)

</details>

### `ROOT` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `ROOT`: Calls `path.join(HOME, ".vibestack")`.

<details>
<summary>Details & Provenance (`box.ts:L42`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/box.ts:42-42` (offsets `2856..2899`, hash `9f37ad11f3bd`)

</details>

### `MEMORY_WAIT_MS` (value)

- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `MEMORY_WAIT_MS`: Calls `Number(process.env.VS_MEMORY_WAIT_MS ?? 10 * 60_000)`.

<details>
<summary>Details & Provenance (`box.ts:L44`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/box.ts:44-44` (offsets `2941..3017`, hash `63d85f353097`)

</details>

### `PATH` (value)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `PATH`: Calls `[path.join(ROOT, "node", "bin"), path.join(HOME, ".local", "bin"), process.env.PATH ?? …`.

<details>
<summary>Details & Provenance (`box.ts:L46`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/box.ts:46-46` (offsets `3059..3201`, hash `886d050b2d17`)

</details>

### `lingering` (value)

- **Author intent (jsdoc):** What a finished run still does for later ones (sharing spec results, trimming the depot); the owner outlives its client by this.
- **Contract (declared/inferred):** Returns `Promise<unknown>`

**Execution sequence:**
1. Stores as `lingering`: Calls `Promise.resolve()`.

<details>
<summary>Details & Provenance (`box.ts:L52`, status: explained)</summary>

- Raw return type: `Promise<unknown>`
- Source span: `packages/vibestack/src/remote/box.ts:52-52` (offsets `3511..3563`, hash `a1553d10bf83`)

</details>

### `send` (function)

- **Inputs:** `frame: FromBox`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `active?.send(frame)`.

<details>
<summary>Details & Provenance (`box.ts:L53`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:53-53` (offsets `3564..3628`, hash `f45901f8f130`)

</details>

### `say` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `active?.say(text)`.

<details>
<summary>Details & Provenance (`box.ts:L54`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:54-54` (offsets `3629..3688`, hash `d7bdb66ce123`)

</details>

### `sleep` (function)

- **Inputs:** `ms: number`
- **Contract (declared/inferred):** Returns `Promise<unknown>`

**Execution sequence:**
1. Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

<details>
<summary>Details & Provenance (`box.ts:L55`, status: explained)</summary>

- Raw return type: `Promise<unknown>`
- Source span: `packages/vibestack/src/remote/box.ts:55-55` (offsets `3689..3769`, hash `7bcc1f462d5e`)

</details>

### `readTrimmed` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.readFileSync(file, "utf8").trim()`.
   **On failure** (`any exception`):
      1. Returns `""`.

<details>
<summary>Details & Provenance (`box.ts:L56`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/box.ts:56-56` (offsets `3770..3886`, hash `5d10311b7604`)

</details>

### `members` (function)

- **Author intent (jsdoc):** Everything a command started, by the session the box gave it: its session, which spans the process groups task runners such as turbo give each task, plus descendants that started sessions of their own (detached servers).
- **Inputs:** `sid: number`, `table: Map<number, ProcessInfo>`
- **Contract (declared/inferred):** Returns `Map<number, ProcessInfo>`

**Execution sequence:**
1. Sets `out` to `new Map([...table].filter(([pid, p]) => p.sid === sid || pid === sid))`.
2. **Loops (for)** over `let grew = true; grew; `:
   1. Mutates state: grew = false.
   2. **Loops (for-of)** over `const [pid, p] of table`:
      1. **If** `!out.has(pid) && out.has(p.ppid)`:
         1. Mutates state: Stores `pid` → `p` in `out`.
         2. Mutates state: grew = true.
3. Returns `out`.

<details>
<summary>Details & Provenance (`box.ts:L62-L69`, status: explained)</summary>

- Raw return type: `Map<number, ProcessInfo>`
- Source span: `packages/vibestack/src/remote/box.ts:62-69` (offsets `4125..4466`, hash `8143fa5a28bc`)

</details>

### `killGroup` (function)

- **Inputs:** `sid: number`, `signal: NodeJS.Signals`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `groups` to `new Set([sid, ...[...members(sid).values()].map((p) => p.pgrp)])`.
2. **Loops (for-of)** over `const pgid of groups`:
   1. **Runs protected scope** with failure handling:
      1. Calls `process.kill(-pgid, signal)`.
      **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`box.ts:L71-L74`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:71-74` (offsets `4468..4705`, hash `066170ae3b41`)

</details>

### `CHECK_MS` (value)

- **Author intent (jsdoc):** How often an owner judges its job.
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `CHECK_MS`: Calls `Math.min(5000, Math.max(50, LEASE_MS / 4))`.

<details>
<summary>Details & Provenance (`box.ts:L91`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/box.ts:91-91` (offsets `5570..5630`, hash `e7a320095c14`)

</details>

### `minutes` (function)

- **Inputs:** `ms: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `Math.round(ms / 60_000)`.

<details>
<summary>Details & Provenance (`box.ts:L99`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/box.ts:99-99` (offsets `6118..6174`, hash `34d6ea6c0b08`)

</details>

### `settingOf` (function)

- **Author intent (jsdoc):** The vibestack.json key that sets `name` for this run's command, and the one for every command.
- **Inputs:** `run: RunRequest | null`, `name: "timeoutMinutes" | "stallMinutes" | "memoryGb"`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `run?.script ? `remote.commands.${run.script}.${name}, or remote.${name} for every command…`.

<details>
<summary>Details & Provenance (`box.ts:L102-L103`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/box.ts:102-103` (offsets `6278..6493`, hash `c83bc2a546c2`)

</details>

### `oomNote` (function)

- **Author intent (jsdoc):** What to say when the kernel killed a process of `run` for memory, at its own `limit` or because the slice filled.
- **Inputs:** `run: RunRequest`, `cause: "limit" | "slice"`, `limit: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `oomAdvice({ command: `\`${run.argv.join(" ")}\``, cause, limitBytes: limit, requestedBy…`.

<details>
<summary>Details & Provenance (`box.ts:L106-L107`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/box.ts:106-107` (offsets `6616..6868`, hash `d9353c430a2e`)

</details>

### `stopLine` (exported function)

- **Author intent (jsdoc):** The line a stopped run prints, for each reason the box stops one.
- **Inputs:** `reason: StopReason | Exclude<StopWhy, "moved">`, `run: RunRequest | null`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `lifetime` to `run?.needs.lifetime ?? STARTING`.
2. Sets `stallMs` to `lifetime.kind === "result" ? lifetime.stallMs : Infinity`.
3. **Matches** `reason`:
   **When** `"orphaned"`:
      1. Returns `lifetime.kind === "service" ? `no client for ${Math.round(lifetime.orphanMs / 3_600_000)}…`.
   **When** `"unclaimed"`:
      1. Returns ``stopped before anything ran: it waited ${Math.round(LEASE_MS / 1000)}s for this worktree…`.
   **When** `"preparing"`:
      1. Returns ``stopped: the box was still preparing after ${minutes(PREPARE_MS)} minutes (setup, provis…`.
   **When** `"ceiling"`:
      1. Returns ``timed out after ${lifetime.kind === "result" ? minutes(lifetime.ceilingMs) : "?"} minute…`.
   **When** `"stalled"`:
      1. Returns ``stopped: nothing written and under ${Math.round(stallCpuMs(stallMs) / 1000)} s of CPU us…`.
   **When** `"listening"`:
      1. Returns ``stopped: it listened on a port with no client connected and did nothing for ${minutes(Ma…`.
   **When** `"cancelled"`:
      1. Returns `"cancelled by `vibestack-remote cancel`"`.
   **When** `"superseded"`:
      1. Returns ``stopped: a newer start of \`${run?.argv.join(" ") ?? ""}\` in this worktree replaced it``.

<details>
<summary>Details & Provenance (`box.ts:L110-L126`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/box.ts:110-126` (offsets `6943..8777`, hash `63c98d1219e0`)

</details>

### `Session.send` (method)

- **Inputs:** `frame: FromBox`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `this.closed`:
   1. Returns `void`.
2. Stores as `n`: Calls `this.journal.append(frame)`.
3. **If** `frame.t === "exit"`:
   1. Mutates state: this.exitCode = frame.record.exitCode.
   2. Mutates state: this.exitN = n.
4. **Loops (for-of)** over `const follower of this.followers.values()`:
   1. Calls `this.pump(follower)`.

<details>
<summary>Details & Provenance (`box.ts:L241-L249`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:241-249` (offsets `14274..14547`, hash `b60b76f31bd5`)

</details>

### `Session.say` (method)

- **Author intent (jsdoc):** A line of the runner's own: never the job's progress.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `this.send({ t: "err", data: Buffer.from(text).toString("base64") })`.

<details>
<summary>Details & Provenance (`box.ts:L252`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:252-252` (offsets `14614..14704`, hash `a62702f49c60`)

</details>

### `Session.output` (method)

- **Author intent (jsdoc):** What the job's own processes wrote, on either stream: with CPU time, its only progress.
- **Inputs:** `stream: "out" | "err"`, `chunk: Buffer`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `this.progressed()`.
2. Calls `this.send({ t: stream, data: chunk.toString("base64") })`.

<details>
<summary>Details & Provenance (`box.ts:L255-L258`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:255-258` (offsets `14805..14940`, hash `ab214d166df0`)

</details>

### `Session.attach` (method)

- **Author intent (jsdoc):** Takes a new connection from a relay; it carries the job for the client that says hello on it.
- **Inputs:** `socket: net.Socket`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `follower` to `null`.
2. Calls `socket.on("error", () => undefined)`.
3. Calls `socket.on("end", () => socket.destroy())`.
4. Calls `socket.on("close", () => { if (follower?.link?.socket === socket) this.unlink(follower)…`.
5. Calls `socket.on("data", lineReader((line) => { if (socket.destroyed) return; let message: Ret…`.

<details>
<summary>Details & Provenance (`box.ts:L261-L296`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:261-296` (offsets `15047..16727`, hash `021569417fa1`)

</details>

### `Session.askToken` (method)

- **Author intent (jsdoc):** Asks the client for a token to fetch origin with; null when it has none, or says nothing for TOKEN_WAIT_MS.
- **Contract (declared/inferred):** Returns `Promise<string | null>`

**Execution sequence:**
1. Sets `answered` to `new Promise<string | null>((resolve) => { this.onToken = resolve; })`.
2. Calls `this.send({ t: "ask-token" })`.
3. Returns result of: **Races concurrently (first completion wins)**: `[answered, this.whenCancelled.then(() => null), sleep(TOKEN…`

<details>
<summary>Details & Provenance (`box.ts:L299-L303`, status: explained)</summary>

- Raw return type: `Promise<string | null>`
- Source span: `packages/vibestack/src/remote/box.ts:299-303` (offsets `16848..17127`, hash `565c24bf6c31`)

</details>

### `Session.firstRun` (method)

- **Contract (declared/inferred):** Returns `Promise<RunRequest | null>`

**Execution sequence:**
1. **If** `this.run || this.cancelled`:
   1. Returns result of: Calls `Promise.resolve(this.run)`.
2. Returns `new Promise((resolve) => { this.startWaiter = resolve; })`.

<details>
<summary>Details & Provenance (`box.ts:L305-L308`, status: explained)</summary>

- Raw return type: `Promise<RunRequest | null>`
- Source span: `packages/vibestack/src/remote/box.ts:305-308` (offsets `17131..17315`, hash `02a173015d55`)

</details>

### `Session.stop` (method)

- **Author intent (jsdoc):** Stops the job by its Lifetime, a cancel or a newer start, saying why. A check stopped for what it did itself (too long, nothing, a server nobody reaches) is kept for the next client: that explains why there is no result. Any other is forgotten, and its line left for a client that comes back for it.
- **Inputs:** `reason: StopReason | Exclude<StopWhy, "moved">`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `this.cancelled || this.servedAt !== null`:
   1. Returns `void`.
2. Stores as `line`: Calls `stopLine(reason, this.run)`. *(callee intent: The line a stopped run prints, for each reason the box stops one.)*
3. **If** `reason !== "ceiling" && reason !== "stalled" && reason !== "preparing" && reaso…`:
   1. Mutates state: this.discard = true.
   2. Mutates state: this.epitaph = line.
4. Calls `this.say(`[remote] ${line}\n`)`.
5. Calls `this.cancel()`.

<details>
<summary>Details & Provenance (`box.ts:L315-L324`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:315-324` (offsets `17646..18030`, hash `268f128cb5c9`)

</details>

### `Session.moved` (method)

- **Author intent (jsdoc):** Another command moved the worktree to other files: the job says so once and goes on, followed or not.
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `this.movedTold || this.cancelled || this.servedAt !== null`:
   1. Returns `void`.
2. Mutates state: this.movedTold = true.
3. Calls `this.say("[remote] another command moved this worktree to other files on the box: this …`.

<details>
<summary>Details & Provenance (`box.ts:L327-L331`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:327-331` (offsets `18145..18433`, hash `62c682a5afd0`)

</details>

### `Session.down` (method)

- **Author intent (jsdoc):** The box is shutting down under the job: every client is told so, in place of a result, and nothing is kept.
- **Inputs:** `detail: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: this.discard = true.
2. Calls `this.cancel()`.
3. **Loops (for-of)** over `const follower of this.followers.values()`:
   1. Calls `follower.link?.socket.end(encode({ t: "down", detail }))`.

<details>
<summary>Details & Provenance (`box.ts:L334-L338`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:334-338` (offsets `18554..18734`, hash `cddabe8f4be2`)

</details>

### `Session.cancel` (method)

- **Author intent (jsdoc):** Stops whatever runs for this session; later steps see `cancelled` and do not start.
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `this.cancelled`:
   1. Returns `void`.
2. Mutates state: this.cancelled = true.
3. Calls `this.markCancelled()`.
4. Calls `this.startWaiter?.(null)`.
5. Sets `groups` to `[...this.children]`.
6. **Loops (for-of)** over `const pgid of groups`:
   1. Calls `killGroup(pgid, "SIGTERM")`.
7. Calls `setTimeout(() => { for (const pgid of groups) killGroup(pgid, "SIGKILL"); }, 5000).unre…`.

<details>
<summary>Details & Provenance (`box.ts:L341-L350`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:341-350` (offsets `18831..19227`, hash `8241a5841c1e`)

</details>

### `Session.signal` (method)

- **Inputs:** `name: NodeJS.Signals`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `this.children.size === 0`:
   1. Calls `this.pendingSignals.push(name)`.
   2. Calls `this.cancel()`.
   3. Returns `void`.
2. **Loops (for-of)** over `const pgid of this.children`:
   1. Calls `killGroup(pgid, name)`.

<details>
<summary>Details & Provenance (`box.ts:L352-L355`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:352-355` (offsets `19231..19419`, hash `7a7238b2bdd0`)

</details>

### `Session.running` (method)

- **Author intent (jsdoc):** The command runs: what `vibestack-remote runs` and an attaching client are told, and where its `timeoutMinutes` start.
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: this.phase = "running".
2. Mutates state: this.commandAt = Date.now().
3. Calls `this.progressed()`.
4. Calls `this.save()`.

<details>
<summary>Details & Provenance (`box.ts:L358-L363`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:358-363` (offsets `19551..19667`, hash `90edc6b6090a`)

</details>

### `Session.finished` (method)

- **Author intent (jsdoc):** The job is over on this side; the owner leaves once its clients are done or gone, keeping a check's result on disk. A dev server that ended leaves nothing to collect: the next start runs it.
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: this.servedAt = Date.now().
2. Mutates state: this.discard ||= this.run?.needs.lifetime.kind === "service".
3. Calls `this.save()`.
4. Calls `this.maybeRelease()`.

<details>
<summary>Details & Provenance (`box.ts:L369-L374`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:369-374` (offsets `19884..20040`, hash `0c8c7d354a0d`)

</details>

### `Session.close` (method)

- **Author intent (jsdoc):** Flushes the last frames to every link, then closes them.
- **Contract (declared/inferred):** Returns `Promise<void>`

**Execution sequence:**
1. Calls `clearInterval(this.tick)`.
2. Mutates state: this.closed = true.
3. Stores as `links`: Calls `[...this.followers.values()].flatMap((follower) => (follower.link ? [follower.link.sock…`.
4. Returns result of: Calls `Promise.all(links.map((link) => new Promise<void>((resolve) => { link.end(resolve); set…`.

<details>
<summary>Details & Provenance (`box.ts:L377-L382`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/box.ts:377-382` (offsets `20110..20467`, hash `449e25dcb1ff`)

</details>

### `Session.spawnTracked` (method)

- **Author intent (jsdoc):** Spawns in its own process group, tracked so cancel reaches it.
- **Inputs:** `command: string`, `args: readonly string[]`, `options: { cwd: string; env: NodeJS.ProcessEnv; stdin: b…`
- **Contract (declared/inferred):** Returns `ChildProcess`

**Execution sequence:**
1. Stores as `child`: Calls `spawn(command, args, { cwd: options.cwd, env: options.env, detached: true, stdio: [opti…`.
2. Calls `child.on("error", () => undefined)`.
3. Sets `pgid` to `child.pid`.
4. **If** `pgid`:
   1. Calls `this.children.add(pgid)`.
   2. Calls `child.on("exit", () => this.children.delete(pgid))`.
5. **If** `options.stdin`:
   1. Calls `child.stdin!.on("error", () => undefined)`.
   2. Mutates state: this.child = child.
   3. **Loops (for-of)** over `const chunk of this.stdin.splice(0)`:
      1. Calls `child.stdin!.write(chunk)`.
   4. **If** `this.stdinEnded`:
      1. Calls `child.stdin!.end()`.
6. Returns `child`.

<details>
<summary>Details & Provenance (`box.ts:L385-L401`, status: explained)</summary>

- Raw return type: `ChildProcess`
- Source span: `packages/vibestack/src/remote/box.ts:385-401` (offsets `20543..21372`, hash `1c344b85f5f9`)

</details>

### `Session.hello` (method)

- **Author intent (jsdoc):** A client opens a link: its newer link retires its older one, and a client that did not start the job joins it beside the others, from the frame it saw last, or from the newest `tail` lines of what was written before it came.
- **Inputs:** `socket: net.Socket`, `{ seen, client, tail }: Extract<Link, { t: "hello" }>`
- **Contract (declared/inferred):** Returns `Follower`

**Execution sequence:**
1. Mutates state: this.starter ??= client.
2. Sets `follower` to `this.followers.get(client) ?? { client, heard: 0, acked: 0, confirmed: false, done:…`.
3. Mutates state: Stores `client` → `follower` in `this.followers`.
4. **If** `follower.link && follower.link.socket !== socket`:
   1. Calls `follower.link.socket.destroy()`.
5. Sets `joined` to `client !== this.starter`.
6. Sets `cut` to `joined ? tail : undefined`.
7. Mutates state: follower.link = { socket, cursor: seen, tail: cut, draining: false, lastDra….
8. Mutates state: follower.lastSeenAt = Date.now().
9. **If** `follower.done === "detach"`:
   1. Mutates state: follower.done = null.
10. **If** `joined`:
   1. Sets `phase` to `this.servedAt === null ? this.phase : "finished"`.
   2. Calls `socket.write(encode({ t: "attached", run: this.runId, startedAt: this.startedAt, phase,…`.
11. Mutates state: follower.acked = follower.heard.
12. Calls `socket.write(encode({ t: "ack", n: follower.heard, run: this.runId }))`.
13. Calls `this.save()`.
14. Calls `this.pump(follower)`.
15. Returns `follower`.

<details>
<summary>Details & Provenance (`box.ts:L407-L426`, status: explained)</summary>

- Raw return type: `Follower`
- Source span: `packages/vibestack/src/remote/box.ts:407-426` (offsets `21623..22753`, hash `0d96f07867b7`)

</details>

### `Session.apply` (method)

- **Inputs:** `follower: Follower`, `frame: ToBox`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Matches** `frame.t`:
   **When** `"start"`:
      1. **If** `this.run`:
         1. **[Opaque expression]** `break;` (`box.ts:L431`).
      2. Mutates state: this.run = frame.run.
      3. Calls `this.save()`.
      4. **If** `frame.run.stayOn`:
         1. Stores as `sandbox`: Calls `sandboxOf(frame.run.stayOn)`. *(callee intent: Pure. The sandbox a stay-on command renews by name (`boat extend <id>`), if it names one.)*
         2. **If** `sandbox && !process.env.BOAT_ID`:
            1. Mutates state: process.env.BOAT_ID = sandbox.
         3. Mutates state: this.stayedOn = keepOn(frame.run.stayOn, this.released, (by, why) => this.s….
      5. Calls `this.startWaiter?.(frame.run)`.
   **When** `"pushed"`:
      1. Calls `this.onPushed(frame.state, frame.ref)`.
   **When** `"signal"`:
      1. **If** `!follower.confirmed`:
         1. **[Opaque expression]** `break;` (`box.ts:L445`).
      2. **If** `this.followedBeside(follower)`:
         1. Calls `this.leave(follower)`.
         **Otherwise:**
            1. Calls `this.signal(frame.name)`.
   **When** `"stdin"`:
      1. **If** `follower.client === this.starter`:
         1. Calls `this.toChild(Buffer.from(frame.data, "base64"))`.
   **When** `"stdin-end"`:
      1. **If** `follower.client === this.starter`:
         1. Calls `this.endStdin()`.
   **When** `"token"`:
      1. Mutates state: this.originToken = frame.token.
      2. Calls `this.onToken(frame.token)`.
   **When** `"detach"`:
      1. Mutates state: follower.done = "detach".
      2. Calls `follower.link?.socket.end()`.
   **When** `"bye"`:
      1. **If** `!follower.confirmed`:
         1. **[Opaque expression]** `break;` (`box.ts:L461`).
      2. **If** `this.servedAt !== null`:
         1. Mutates state: follower.done = "bye".
         2. Mutates state: this.collectedAt ??= Date.now().
         3. Calls `this.save()`.
         4. Calls `follower.link?.socket.end()`.
         **Otherwise:**
            1. **If** `this.followedBeside(follower)`:
               1. Calls `this.leave(follower)`.
               **Otherwise:**
                  1. Mutates state: follower.done = "bye".
                  2. Mutates state: this.discard = true.
                  3. Calls `this.cancel()`.
      3. Calls `this.maybeRelease()`.

<details>
<summary>Details & Provenance (`box.ts:L428-L476`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:428-476` (offsets `22757..24703`, hash `d7695ce1daea`)

</details>

### `Session.followedBeside` (method)

- **Author intent (jsdoc):** How many other clients are linked to the job and mean to stay.
- **Inputs:** `follower: Follower`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `[...this.followers.values()].filter((other) => other !== follower && other.link && other.…`.

<details>
<summary>Details & Provenance (`box.ts:L479-L481`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/box.ts:479-481` (offsets `24779..24958`, hash `dc8e4f0d04c9`)

</details>

### `Session.leave` (method)

- **Author intent (jsdoc):** A client that cancels a job others follow only leaves it.
- **Inputs:** `follower: Follower`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: follower.done = "cancel".
2. Calls `follower.link?.socket.end(encode({ t: "left", followers: this.followedBeside(follower) …`.

<details>
<summary>Details & Provenance (`box.ts:L484-L487`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:484-487` (offsets `25029..25194`, hash `586800b7acb7`)

</details>

### `Session.check` (method)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `now`: Calls `Date.now()`.
2. Sets `late` to `now - this.lastCheckAt - CHECK_MS`.
3. Mutates state: this.lastCheckAt = now.
4. **If** `late > SUSPENDED_MS`:
   1. Calls `this.resumed(late)`.
5. **Loops (for-of)** over `const { link, lastSeenAt } of this.followers.values()`:
   1. **If** `link && ((link.draining && performance.now() - link.lastDrain > STALL_MS) || no…`:
      1. Calls `link.socket.destroy()`.
6. **If** `this.servedAt !== null`:
   1. **If** `now - this.servedAt > LINGER_MS`:
      1. Calls `this.markReleased()`.
   2. Returns `void`.
7. **If** `this.cancelled`:
   1. Returns `void`.
8. Calls `this.sampleProgress()`.
9. Sets `lifetime` to `this.run?.needs.lifetime ?? STARTING`.
10. Stores as `verdict`: Calls `judge({ startedAt: this.startedAt + this.suspendedMs, commandAt: this.commandAt, lastPr…`.
11. **If** `verdict.kind === "stop"`:
   1. Calls `this.stop(verdict.reason)`.

<details>
<summary>Details & Provenance (`box.ts:L489-L510`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:489-510` (offsets `25198..26303`, hash `84e8c6d821f0`)

</details>

### `Session.resumed` (method)

- **Author intent (jsdoc):** The box was suspended for `ms`: the job's clocks skip that time, so the first check after a resume finds it neither idle, stalled nor over its ceiling for it.
- **Inputs:** `ms: number`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: this.suspendedMs += ms.
2. **If** `this.commandAt !== null`:
   1. Mutates state: this.commandAt += ms.
3. Mutates state: this.lastProgressAt += ms.
4. **Loops (for-of)** over `const follower of this.followers.values()`:
   1. Mutates state: follower.lastSeenAt += ms.

<details>
<summary>Details & Provenance (`box.ts:L513-L518`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:513-518` (offsets `26475..26701`, hash `31063b45ec12`)

</details>

### `Session.progressed` (method)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: this.lastProgressAt = Date.now().
2. Mutates state: this.cpuGained = 0.

<details>
<summary>Details & Provenance (`box.ts:L520-L523`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:520-523` (offsets `26705..26793`, hash `6095a5f13c5b`)

</details>

### `Session.sampleProgress` (method)

- **Author intent (jsdoc):** Progress is what the job's own processes write (see output) and the CPU time they use, once it adds up to `stallCpuMs` of the stall window: a hung process still ticks. A job with no process of its own waits on the box or on its client, which is not a stall.
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `lifetime` to `this.run?.needs.lifetime ?? STARTING`.
2. Stores as `table`: Calls `processes()`. *(callee intent: Every process by pid.)*
3. Sets `cpu` to `0`.
4. **Loops (for-of)** over `const sid of this.children`:
   1. **Loops (for-of)** over `const p of members(sid, table).values()`:
      1. Mutates state: cpu += p.cpu.
5. Mutates state: this.cpuGained += Math.max(0, cpu - this.cpu).
6. Mutates state: this.cpu = cpu.
7. **If** `this.children.size === 0 || (lifetime.kind === "result" && this.cpuGained * TIC…`:
   1. Calls `this.progressed()`.

<details>
<summary>Details & Provenance (`box.ts:L530-L538`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:530-538` (offsets `27082..27532`, hash `d8516690b87a`)

</details>

### `Session.unlink` (method)

- **Inputs:** `follower: Follower`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: follower.link = null.
2. Mutates state: follower.lastSeenAt = Date.now().
3. **If** `follower.tookExit && follower.confirmed && follower.done === null`:
   1. Mutates state: follower.done = "bye".
   2. Mutates state: this.collectedAt ??= Date.now().
4. Calls `this.save()`.
5. Calls `this.maybeRelease()`.

<details>
<summary>Details & Provenance (`box.ts:L540-L549`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:540-549` (offsets `27536..27833`, hash `4eca66064e1e`)

</details>

### `Session.maybeRelease` (method)

- **Author intent (jsdoc):** The owner leaves a finished job once no linked client still waits for its exit. The job is forgotten when a client took the exit and no other is owed it: one whose link dropped, or that detached, less than OWED_MS ago comes back for it by its id and finds it on disk; the same command run again runs anew.
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `this.servedAt === null`:
   1. Returns `void`.
2. Sets `followers` to `[...this.followers.values()]`.
3. **If** `followers.some((follower) => follower.link && follower.done !== "bye")`:
   1. Returns `void`.
4. Mutates state: this.owed = followers.filter((follower) => follower.confirmed && (follo….
5. Mutates state: this.discard ||= this.collectedAt !== null && this.owed === 0.
6. Calls `this.save()`.
7. Calls `this.markReleased()`.

<details>
<summary>Details & Provenance (`box.ts:L556-L564`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:556-564` (offsets `28170..28666`, hash `09e63c7e09e6`)

</details>

### `Session.save` (method)

- **Author intent (jsdoc):** Records the job for other processes, unless one of them has forgotten it (`vibestack-remote cancel` of a finished job).
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `this.closed || !fs.existsSync(jobDir(this.runId))`:
   1. Returns `void`.
2. Sets `run` to `this.run`.
3. Sets `info` to `run && this.starter ? { job: run.job, key: run.key, cwd: run.cwd, script: run.scrip…`.
4. Calls `writeJob(this.runId, this.servedAt === null ? { s: "live", startedAt: this.startedAt, p…`.

<details>
<summary>Details & Provenance (`box.ts:L567-L576`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:567-576` (offsets `28799..29467`, hash `daf936ccb1b1`)

</details>

### `Session.pump` (method)

- **Author intent (jsdoc):** Hands a client's link the journal frames after its cursor, as fast as it takes them.
- **Inputs:** `follower: Follower`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `link` to `follower.link`.
2. **If** `!link || link.draining`:
   1. Returns `void`.
3. Stores as `entries`: Calls `this.journal.read(link.cursor, link.tail)`.
4. Mutates state: link.tail = undefined.
5. **Loops (for-of)** over `const entry of entries`:
   1. Mutates state: link.cursor = entry.n.
   2. **If** `!link.socket.write(entry.line)`:
      1. Mutates state: link.draining = true.
      2. Calls `link.socket.once("drain", () => { if (follower.link !== link) return; link.draining = f…`.
      3. Returns `void`.
6. Mutates state: link.lastDrain = performance.now().

<details>
<summary>Details & Provenance (`box.ts:L579-L599`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:579-599` (offsets `29565..30292`, hash `1804dab0a538`)

</details>

### `Session.toChild` (method)

- **Inputs:** `data: Buffer`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `this.child?.stdin && !this.child.stdin.destroyed`:
   1. Calls `this.child.stdin.write(data)`.
   **Otherwise:**
      1. Calls `this.stdin.push(data)`.

<details>
<summary>Details & Provenance (`box.ts:L601-L604`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:601-604` (offsets `30296..30451`, hash `f42f5b4e9fee`)

</details>

### `Session.endStdin` (method)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: this.stdinEnded = true.
2. **If** `this.child?.stdin && !this.child.stdin.destroyed`:
   1. Calls `this.child.stdin.end()`.

<details>
<summary>Details & Provenance (`box.ts:L606-L609`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:606-609` (offsets `30455..30589`, hash `983162e7099d`)

</details>

### `withLock` (function)

- **Author intent (jsdoc):** Locks `<dir>/lock` for one machine's processes.
- **Inputs:** `dir: string`, `body: () => T | Promise<T>`
- **Contract (declared/inferred):** Returns `Promise<T>`

**Execution sequence:**
1. Returns result of: Calls `lockAt(path.join(dir, "lock"), body)`.

<details>
<summary>Details & Provenance (`box.ts:L615`, status: explained)</summary>

- Raw return type: `Promise<T>`
- Source span: `packages/vibestack/src/remote/box.ts:615-615` (offsets `30722..30824`, hash `a5c4e86f2239`)

</details>

### `hasCommit` (function)

- **Author intent (comment):** ------------------------------------------------------------- repository
- **Inputs:** `bare: string`, `sha: Sha`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `spawnSync("git", ["cat-file", "-e", `${sha}^{commit}`], { cwd: bare }).status === 0`.

<details>
<summary>Details & Provenance (`box.ts:L619`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/box.ts:619-619` (offsets `30903..31033`, hash `7713c682424c`)

</details>

### `refValue` (function)

- **Inputs:** `cwd: string`, `ref: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `out`: Calls `spawnSync("git", ["rev-parse", "--verify", "-q", ref], { cwd, encoding: "utf8" })`.
2. Returns `out.status === 0 ? out.stdout.trim() : null`.

<details>
<summary>Details & Provenance (`box.ts:L620-L623`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/box.ts:620-623` (offsets `31034..31236`, hash `3d39880a6a01`)

</details>

### `ensureRepo` (function)

- **Author intent (jsdoc):** Makes the box's repository for `run` when it has none; true when this process did. It is made aside and renamed into place, so two first runs at once never both write its config, and none sees it half made.
- **Inputs:** `bare: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. **If** `fs.existsSync(path.join(bare, "HEAD"))`:
   1. Returns `false`.
2. Sets `init` to `async (dir: string) => { await git(dir, ["init", "-q", "--bare"]); await git(dir, […`.
3. Sets `aside` to ``${bare}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.new``.
4. Calls `fs.mkdirSync(aside, { recursive: true })`.
5. **Runs protected scope** with failure handling:
   1. Awaits `init(aside)`.
   2. Calls `fs.renameSync(aside, bare)`.
   3. Returns `true`.
   **On failure** (`any exception`):
      1. **If** `fs.existsSync(path.join(bare, "HEAD"))`:
         1. Returns `false`.
      2. Awaits `init(bare)`.
      3. Returns `true`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(aside, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`box.ts:L629-L650`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/remote/box.ts:629-650` (offsets `31459..32271`, hash `841393e1be28`)

</details>

### `fetchOrigin` (function)

- **Author intent (jsdoc):** Fetches origin's branches into the box's repository with a token the client sends for it, so history that origin has reaches the box from origin and never over the laptop's link.
- **Inputs:** `session: Session`, `run: RunRequest`, `bare: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **If** `!run.origin || !/^https:\/\/[A-Za-z0-9.-]+\/[A-Za-z0-9._/-]+$/.test(run.origin)`:
   1. Returns `void`.
2. Calls `send({ t: "phase", phase: "seeding", detail: `fetching history from ${run.origin}` })`.
3. Stores as `token`: Awaits `session.askToken()`.
4. Sets `cancel` to `new AbortController()`.
5. **[Opaque expression]** `void session.whenCancelled.then(() => cancel.abort())` (`box.ts:L664`).
6. Stores as `started`: Calls `Date.now()`.
7. **Runs protected scope** with failure handling:
   1. Stores as `auth`: Calls `githubCredConfig(token)`. *(callee intent: Scopes the client's GitHub token strictly to https://github.com via an atomically-installed credential helper.)*
   2. Awaits `git(bare, [...auth.args, "fetch", "-q", "--no-tags", run.origin, "+refs/heads/*:refs/re…`.
   **On failure** (`error (error)`):
      1. **If** `session.cancelled`:
         1. Returns `void`.
      2. Sets `why` to `Date.now() - started >= FETCH_ORIGIN_MS ? `no end in ${FETCH_ORIGIN_MS / 60_000} mi…`.
      3. Calls `say(`[remote] could not fetch ${run.origin} (${why}); this machine uploads what the box…`.

<details>
<summary>Details & Provenance (`box.ts:L659-L677`, status: partial)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/box.ts:659-677` (offsets `32619..33721`, hash `93141f94258d`)

</details>

### `worktreeDir` (function)

- **Author intent (jsdoc):** The laptop's path when the box can host it, so error output names real local files. A directory the agent did not create is never taken over.
- **Inputs:** `run: RunRequest`, `stateDir: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `fallback`: Calls `path.join(HOME, "vs", run.key)`.
2. Stores as `wanted`: Calls `path.resolve(run.worktree)`.
3. Stores as `ownedFile`: Calls `path.join(stateDir, "owned")`.
4. Sets `owned` to `fs.existsSync(ownedFile) ? fs.readFileSync(ownedFile, "utf8") : null`.
5. **If** `owned`:
   1. Returns `owned`.
6. Sets `chosen` to `fallback`.
7. **If** `wanted === run.worktree && wanted !== "/" && wanted !== HOME`:
   1. **Runs protected scope** with failure handling:
      1. Calls `fs.mkdirSync(path.dirname(wanted), { recursive: true })`.
      2. **If** `!fs.existsSync(wanted) || fs.readdirSync(wanted).length === 0`:
         1. Mutates state: chosen = wanted.
      **On failure** (`any exception`): handles via `undefined`.
8. Calls `fs.writeFileSync(ownedFile, chosen)`.
9. Returns `chosen`.

<details>
<summary>Details & Provenance (`box.ts:L683-L698`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/box.ts:683-698` (offsets `33879..34569`, hash `b47112a1e831`)

</details>

### `bootedAt` (function)

- **Author intent (jsdoc):** When this boot of the box began (epoch ms); 0 where the kernel does not say.
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `Number(/^btime (\d+)$/m.exec(readText("/proc/stat"))?.[1] ?? 0) * 1000`.

<details>
<summary>Details & Provenance (`box.ts:L704`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/box.ts:704-704` (offsets `34819..34913`, hash `034ec6abba28`)

</details>

### `heldOpen` (function)

- **Author intent (jsdoc):** Whether a process has `file` open; false where there is no /proc to ask.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `pids` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: pids = fs.readdirSync("/proc").filter((name) => /^\d+$/.test(name)).
   **On failure** (`any exception`):
      1. Returns `false`.
3. Returns result of: Calls `pids.some((pid) => { try { return fs.readdirSync(`/proc/${pid}/fd`).some((fd) => fs.rea…`.

<details>
<summary>Details & Provenance (`box.ts:L707-L713`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/box.ts:707-713` (offsets `34995..35342`, hash `c32fc9a837b2`)

</details>

### `clearStaleGitLocks` (function)

- **Author intent (jsdoc):** Removes the git locks a run of this worktree could trip on, when they are stale: the box worktree's index.lock, and the ref locks of its refs and packed-refs in the repository. A lock from before this boot is stale; a newer one only when it is old and no process has it open, as a git that a stop and resume kept alive still has. Called under the worktree's lock, so no git of the runner's for this worktree holds one.
- **Inputs:** `bare: string`, `wt: string`, `key: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `locks` to `[path.join(bare, "packed-refs.lock")]`.
2. **Runs protected scope** with failure handling:
   1. Stores as `dotGit`: Calls `path.join(wt, ".git")`.
   2. Calls `locks.push(path.join(fs.statSync(dotGit).isFile() ? path.resolve(wt, fs.readFileSync(do…`.
   **On failure** (`any exception`): handles via `undefined`.
3. **Runs protected scope** with failure handling:
   1. Stores as `refs`: Calls `path.join(bare, "refs", "vs", key)`.
   2. **Loops (for-of)** over `const name of fs.readdirSync(refs, { recursive: true, encoding:…`:
      1. **If** `name.endsWith(".lock")`:
         1. Calls `locks.push(path.join(refs, name))`.
   **On failure** (`any exception`): handles via `undefined`.
4. Stores as `booted`: Calls `bootedAt()`. *(callee intent: When this boot of the box began (epoch ms); 0 where the kernel does not say.)*
5. **Loops (for-of)** over `const lock of locks`:
   1. Sets `mtimeMs` to `fs.statSync(lock, { throwIfNoEntry: false })?.mtimeMs`.
   2. **If** `mtimeMs !== undefined && (mtimeMs < booted || (Date.now() - mtimeMs > STALE_GIT…`:
      1. Calls `fs.rmSync(lock, { force: true })`.

<details>
<summary>Details & Provenance (`box.ts:L721-L736`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:721-736` (offsets `35783..36700`, hash `5d58a0e78d77`)

</details>

### `materialize` (function)

- **Author intent (jsdoc):** Moves the box worktree to `state`, rewriting only the laptop's news.
- **Inputs:** `run: RunRequest`, `bare: string`, `wt: string`, `state: Sha`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `inRef` to ``refs/vs/${run.key}/in``.
2. Calls `clearStaleGitLocks(bare, wt, run.key)`. *(callee intent: Removes the git locks a run of this worktree could trip on, when they are stale: the box worktree's index.lock, and the ref locks of its refs and packed-refs in the repository. A lock from before this boot is stale; a newer one only when it is old and no process has it open, as a git that a stop and resume kept alive still has. Called under the worktree's lock, so no git of the runner's for this worktree holds one.)*
3. **If** `!fs.existsSync(path.join(wt, ".git"))`:
   1. Calls `send({ t: "phase", phase: "worktree", detail: `checking out ${wt}` })`.
   2. Awaits `git(bare, ["worktree", "prune"])`.
   3. Calls `fs.rmSync(wt, { recursive: true, force: true })`.
   4. Awaits `git(bare, ["worktree", "add", "-q", "--detach", "--force", wt, state])`.
   **Otherwise:**
      1. Stores as `base`: Calls `refValue(bare, inRef)`.
      2. **If** `base`:
         1. Awaits `applyDelta(wt, base, state, "target-wins", undefined, (file) => run.needs.outputs.some(…`.
         **Otherwise:**
            1. Awaits `git(wt, ["checkout", "-q", "-f", "--detach", state])`.
4. Awaits `git(bare, ["update-ref", inRef, state])`.
5. Stores as `headFile`: Calls `path.join(ROOT, "state", run.key, "head")`.
6. **If** `run.head && hasCommit(bare, run.head) && readTrimmed(headFile) !== run.head`:
   1. Awaits `git(wt, ["update-ref", "--no-deref", "HEAD", run.head])`.
   2. Awaits `git(wt, ["reset", "-q", run.head])`.
   3. **If** `fs.existsSync(path.join(wt, ".gitmodules"))`:
      1. Calls `send({ t: "phase", phase: "worktree", detail: "updating submodules" })`.
      2. Stores as `auth`: Calls `githubCredConfig(active?.originToken ?? null)`. *(callee intent: Scopes the client's GitHub token strictly to https://github.com via an atomically-installed credential helper.)*
      3. Sets `update` to `(depth: string[]) => git(wt, [...auth.args, "submodule", "update", "--init", "--rec…`.
      4. Stores as `failure`: Awaits `update(["--depth", "1"]).then(() => null, () => update([]).then(() => null, (error: unk…`.
      5. **If** `failure`:
         1. Stores as `lines`: Calls `failure.message.split("\n").filter((line) => line.trim())`.
         2. Calls `say(`[remote] submodules not updated; the next run retries: ${lines.find((line) => /fat…`.
         3. Returns `void`.
   4. Calls `fs.writeFileSync(headFile, run.head)`.

<details>
<summary>Details & Provenance (`box.ts:L739-L772`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/box.ts:739-772` (offsets `36778..38833`, hash `d704936511e3`)

</details>

### `githubCredConfig` (exported function)

- **Author intent (jsdoc):** Scopes the client's GitHub token strictly to https://github.com via an atomically-installed credential helper.
- **Inputs:** `token: string | null`, `rootDir: any`
- **Contract (declared/inferred):** Returns `{ readonly args: readonly string[]; readonly env: Readonly<Record<string, string>>; }`

**Execution sequence:**
1. **If** `!token`:
   1. Returns `{ args: [], env: {} }`.
2. Stores as `helper`: Calls `path.join(rootDir, "github-cred.sh")`.
3. Stores as `existing`: Calls `(() => { try { return fs.readFileSync(helper, "utf8"); } catch { return ""; } })()`.
4. **If** `existing !== GITHUB_CRED_SCRIPT`:
   1. Calls `writeAtomically(helper, GITHUB_CRED_SCRIPT, { mode: 0o700 })`.
5. Sets `quoted` to ``'${helper.replaceAll("'", `'\\''`)}'``.
6. Returns `{ args: ["-c", `credential.https://github.com.helper=!${quoted}`], env: { VS_GIT_TOKEN: t…`.

<details>
<summary>Details & Provenance (`box.ts:L777-L784`, status: explained)</summary>

- Raw return type: `{ readonly args: readonly string[]; readonly env: Readonly<Record<string, string>>; }`
- Source span: `packages/vibestack/src/remote/box.ts:777-784` (offsets `39093..39721`, hash `2206c3f299e0`)

</details>

### `runShell` (function)

- **Author intent (jsdoc):** Setup, provision and start commands get the run's limit, so an install cannot take the box down either.
- **Inputs:** `session: Session`, `command: string`, `cwd: string`, `env: NodeJS.ProcessEnv`, `limit: number`
- **Contract (declared/inferred):** Returns `Promise<number>`

**Execution sequence:**
1. Returns `new Promise((resolve) => { if (session.cancelled) { resolve(130); return; } const argv = …`.

<details>
<summary>Details & Provenance (`box.ts:L789-L800`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/box.ts:789-800` (offsets `39906..40559`, hash `db2e77589a69`)

</details>

### `readNumber` (function)

- **Author intent (comment):** ------------------------------------------------------------- memory
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `number | null`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `value`: Calls `fs.readFileSync(file, "utf8").trim()`.
   2. Returns `value === "max" ? null : Number(value)`.
   **On failure** (`any exception`):
      1. Returns `null`.

<details>
<summary>Details & Provenance (`box.ts:L804-L809`, status: explained)</summary>

- Raw return type: `number | null`
- Source span: `packages/vibestack/src/remote/box.ts:804-809` (offsets `40634..40828`, hash `d48aa59876c0`)

</details>

### `capacity` (exported function)

- **Author intent (jsdoc):** Total memory this box may use: RAM, or the box's own cgroup limit when lower.
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `Math.min(os.totalmem(), readNumber("/sys/fs/cgroup/memory.max") ?? Infinity)`.

<details>
<summary>Details & Provenance (`box.ts:L812-L814`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/box.ts:812-814` (offsets `40915..41040`, hash `b933bb0b8379`)

</details>

### `reservations` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(ROOT, "reservations")`.

<details>
<summary>Details & Provenance (`box.ts:L819`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/box.ts:819-819` (offsets `41321..41380`, hash `f7831fced343`)

</details>

### `waitingRuns` (function)

- **Author intent (jsdoc):** Runs waiting to be admitted, each `<run>.json` with what it would reserve and when it asked.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(ROOT, "waiting")`.

<details>
<summary>Details & Provenance (`box.ts:L821`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/box.ts:821-821` (offsets `41481..41534`, hash `6981ac4ed934`)

</details>

### `liveWaiters` (function)

- **Author intent (jsdoc):** The runs still waiting whose agents still run, oldest first; the others' files are removed.
- **Contract (declared/inferred):** Returns `{ runId: string; pid: number; bytes: number; started: number; }[]`

**Execution sequence:**
1. Calls `fs.mkdirSync(waitingRuns(), { recursive: true })`.
2. Returns result of: Calls `fs.readdirSync(waitingRuns()).flatMap((name) => { const file = path.join(waitingRuns(),…`.

<details>
<summary>Details & Provenance (`box.ts:L824-L836`, status: explained)</summary>

- Raw return type: `{ runId: string; pid: number; bytes: number; started: number; }[]`
- Source span: `packages/vibestack/src/remote/box.ts:824-836` (offsets `41635..42300`, hash `d7ef204c7992`)

</details>

### `liveReservations` (function)

- **Contract (declared/inferred):** Returns `(Reservation & { runId: string; })[]`

**Execution sequence:**
1. Calls `fs.mkdirSync(reservations(), { recursive: true })`.
2. Returns result of: Calls `fs.readdirSync(reservations()).flatMap((name) => { const file = path.join(reservations(…`.

<details>
<summary>Details & Provenance (`box.ts:L838-L851`, status: explained)</summary>

- Raw return type: `(Reservation & { runId: string; })[]`
- Source span: `packages/vibestack/src/remote/box.ts:838-851` (offsets `42302..43089`, hash `d0a6aa59df56`)

</details>

### `gb` (function)

- **Inputs:** `bytes: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `(bytes / 1024 ** 3).toFixed(1)`.

<details>
<summary>Details & Provenance (`box.ts:L853`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/box.ts:853-853` (offsets `43091..43152`, hash `40ba5b62c306`)

</details>

### `sliceDir` (function)

- **Author intent (jsdoc):** The cgroup every run's scope sits in, and one run's scope.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `user`: Calls `os.userInfo()`.
2. Returns result of: Calls `path.join("/sys/fs/cgroup/user.slice", `user-${user.uid}.slice`, `user@${user.uid}.serv…`.

<details>
<summary>Details & Provenance (`box.ts:L856-L859`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/box.ts:856-859` (offsets `43220..43395`, hash `a2bcdd239dde`)

</details>

### `scopeDirOf` (function)

- **Inputs:** `runId: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(sliceDir(), `vs-${runId}.scope`)`.

<details>
<summary>Details & Provenance (`box.ts:L860`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/box.ts:860-860` (offsets `43396..43477`, hash `acc4964e9099`)

</details>

### `othersInSlice` (function)

- **Author intent (jsdoc):** Whether anything but the cgroup at `own` has processes in the slice the runs share: another run, a setup, a test's agent.
- **Inputs:** `own: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `shared`: Calls `path.join("/sys/fs/cgroup/user.slice", `user-${os.userInfo().uid}.slice`, `user@${os.us…`.
2. Sets `inside` to `(dir: string): boolean => { let names: string[]; try { names = fs.readdirSync(dir, …`.
3. Returns result of: Calls `inside(shared)`.

<details>
<summary>Details & Provenance (`box.ts:L863-L876`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/box.ts:863-876` (offsets `43608..44332`, hash `2bea4c8f656b`)

</details>

### `holdsIn` (function)

- **Author intent (jsdoc):** What a cgroup holds that the kernel cannot take back; 0 where there is no such cgroup.
- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `current`: Calls `readNumber(path.join(dir, "memory.current"))`. *(callee intent: ------------------------------------------------------------- memory)*
2. Returns `current === null || !Number.isFinite(current) ? 0 : workingSet(current, readText(path.joi…`.

<details>
<summary>Details & Provenance (`box.ts:L879-L882`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/box.ts:879-882` (offsets `44428..44652`, hash `de19aab87f27`)

</details>

### `heldBy` (function)

- **Author intent (jsdoc):** What `live` runs take of the share runs have, each its reservation or what its scope holds, with the slice's holding when `slice`.
- **Inputs:** `live: readonly (Reservation & { runId: string })[]`, `slice: boolean`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `heldByRuns(live.map((r) => ({ reserved: r.bytes, holds: holdsIn(scopeDirOf(r.runId)) })…`.

<details>
<summary>Details & Provenance (`box.ts:L885-L886`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/box.ts:885-886` (offsets `44792..45004`, hash `38e39e25fc3f`)

</details>

### `raiseLimits` (function)

- **Author intent (jsdoc):** Once a run ended, gives each run still going what the box can now spare it. Limits only rise here, so no run is cut below what it holds; a run's own monitor sees its new limit.
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **If** `!canScope()`:
   1. Returns `void`.
2. Awaits `withLock(ROOT, () => { const live = liveReservations(); for (const run of live) { if (r…`. *(callee intent: Locks `<dir>/lock` for one machine's processes.)*

<details>
<summary>Details & Provenance (`box.ts:L892-L904`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/box.ts:892-904` (offsets `45197..45824`, hash `b92100650d83`)

</details>

### `admit` (function)

- **Author intent (jsdoc):** Waits its turn, until what the live runs take (each its reservation or what it holds, whichever is more) plus this reservation, and that of the run that has waited longest, fits. A run alone with none ahead of it always starts. After MEMORY_WAIT_MS a run starts anyway, limited to the room left (at least 1 GB), so it cannot push the runs already going out of memory. Resolves with the time waited and the limit the run starts with.
- **Inputs:** `session: Session`, `runId: string`, `reservation: Reservation`, `limit: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ waitedMs: number; limit: number; }>`

**Execution sequence:**
1. Stores as `started`: Calls `Date.now()`.
2. Stores as `total`: Calls `ceiling()`. *(callee intent: Most a single run may use, and all runs together: the rest stays for sshd and the agent.)*
3. Sets `granted` to `limit`.
4. Sets `told` to `""`.
5. Stores as `waiting`: Calls `path.join(waitingRuns(), `${runId}.json`)`.
6. **Ensures cleanup afterwards** around:
   1. **Loops (for)** over `; ; `:
      1. **If** `session.cancelled`:
         1. Returns `{ waitedMs: Date.now() - started, limit }`.
      2. Stores as `admitted`: Awaits `withLock(ROOT, () => { const live = liveReservations(); const reserved = heldBy(live, t…`. *(callee intent: Locks `<dir>/lock` for one machine's processes.)*
      3. **If** `admitted`:
         1. Returns `{ waitedMs: Date.now() - started, limit: granted }`.
      4. Awaits `sleep(1000)`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(waiting, { force: true })`.

<details>
<summary>Details & Provenance (`box.ts:L913-L949`, status: explained)</summary>

- Raw return type: `Promise<{ waitedMs: number; limit: number; }>`
- Source span: `packages/vibestack/src/remote/box.ts:913-949` (offsets `46282..48253`, hash `49e7989eeacd`)

</details>

### `PAGE` (value)

- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `PAGE`: Calls `(() => { const out = spawnSync("getconf", ["PAGESIZE"], { encoding: "utf8" }); const pa…`.

<details>
<summary>Details & Provenance (`box.ts:L951-L955`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/box.ts:951-955` (offsets `48255..48492`, hash `47ff763cfc48`)

</details>

### `processes` (function)

- **Author intent (jsdoc):** Every process by pid.
- **Contract (declared/inferred):** Returns `Map<number, ProcessInfo>`

**Execution sequence:**
1. Sets `out` to `new Map<number, ProcessInfo>()`.
2. Sets `names` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: names = fs.readdirSync("/proc").
   **On failure** (`any exception`):
      1. Returns `out`.
4. **Loops (for-of)** over `const name of names`:
   1. **If** `!/^\d+$/.test(name)`:
      1. **[Opaque expression]** `continue;` (`box.ts:L966`).
   2. **Runs protected scope** with failure handling:
      1. Stores as `stat`: Calls `fs.readFileSync(`/proc/${name}/stat`, "utf8")`.
      2. Stores as `fields`: Calls `stat.slice(stat.lastIndexOf(")") + 2).split(" ")`.
      3. Sets `cpu` to `Number(fields[11]) + Number(fields[12]) + Number(fields[13]) + Number(fields[14])`.
      4. Mutates state: Stores `Number(name)` → `{ ppid: Number(fields[1]), pgrp: Number(fields[…` in `out`.
      **On failure** (`any exception`): handles via `undefined`.
5. Returns `out`.

<details>
<summary>Details & Provenance (`box.ts:L961-L975`, status: explained)</summary>

- Raw return type: `Map<number, ProcessInfo>`
- Source span: `packages/vibestack/src/remote/box.ts:961-975` (offsets `48729..49421`, hash `03573e97d03b`)

</details>

### `listeningPorts` (function)

- **Author intent (jsdoc):** TCP ports in LISTEN state owned by processes of the group.
- **Inputs:** `pids: readonly number[]`
- **Contract (declared/inferred):** Returns `Set<number>`

**Execution sequence:**
1. Sets `inodes` to `new Map<string, number>()`.
2. **Loops (for-of)** over `const file of ["/proc/net/tcp", "/proc/net/tcp6"]`:
   1. Sets `table` to `undefined`.
   2. **Runs protected scope** with failure handling:
      1. Mutates state: table = fs.readFileSync(file, "utf8").
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`box.ts:L982`).
   3. **Loops (for-of)** over `const line of table.split("\n").slice(1)`:
      1. Stores as `cols`: Calls `line.trim().split(/\s+/)`.
      2. **If** `cols[3] !== "0A"`:
         1. **[Opaque expression]** `continue;` (`box.ts:L985`).
      3. Mutates state: Stores `cols[9]!` → `parseInt(cols[1]!.split(":")[1]!, 16)` in `inodes`.
3. Sets `ports` to `new Set<number>()`.
4. **Loops (for-of)** over `const pid of pids`:
   1. Sets `fds` to `undefined`.
   2. **Runs protected scope** with failure handling:
      1. Mutates state: fds = fs.readdirSync(`/proc/${pid}/fd`).
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`box.ts:L992`).
   3. **Loops (for-of)** over `const fd of fds`:
      1. **Runs protected scope** with failure handling:
         1. Sets `inode` to `fs.readlinkSync(`/proc/${pid}/fd/${fd}`).match(/^socket:\[(\d+)\]$/)?.[1]`.
         2. **If** `inode && inodes.has(inode)`:
            1. Calls `ports.add(inodes.get(inode)!)`.
         **On failure** (`any exception`): handles via `undefined`.
5. Returns `ports`.

<details>
<summary>Details & Provenance (`box.ts:L978-L1001`, status: explained)</summary>

- Raw return type: `Set<number>`
- Source span: `packages/vibestack/src/remote/box.ts:978-1001` (offsets `49489..50389`, hash `2190cc66c3aa`)

</details>

### `readProcRss` (function)

- **Inputs:** `pid: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `stat`: Calls `fs.readFileSync(`/proc/${pid}/stat`, "utf8")`.
   2. Stores as `fields`: Calls `stat.slice(stat.lastIndexOf(")") + 2).split(" ")`.
   3. Returns `Number(fields[21]) * PAGE || 0`.
   **On failure** (`any exception`):
      1. Returns `0`.

<details>
<summary>Details & Provenance (`box.ts:L1003-L1009`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/box.ts:1003-1009` (offsets `50391..50643`, hash `1d3581c9367f`)

</details>

### `cgroupSample` (function)

- **Inputs:** `cgDir: string`
- **Contract (declared/inferred):** Returns `{ pids: number[]; rss: number; } | null`

**Execution sequence:**
1. Sets `raw` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: raw = fs.readFileSync(path.join(cgDir, "cgroup.procs"), "utf8").
   **On failure** (`any exception`):
      1. Returns `null`.
3. Stores as `pids`: Calls `raw.trim().split("\n").map(Number).filter((pid) => Number.isSafeInteger(pid) && pid > 0)`.
4. Sets `rss` to `0`.
5. **Loops (for-of)** over `const pid of pids`:
   1. Mutates state: rss += readProcRss(pid).
6. Returns `{ pids, rss }`.

<details>
<summary>Details & Provenance (`box.ts:L1011-L1018`, status: explained)</summary>

- Raw return type: `{ pids: number[]; rss: number; } | null`
- Source span: `packages/vibestack/src/remote/box.ts:1011-1018` (offsets `50645..51037`, hash `7844e605cc5c`)

</details>

### `mostOf` (function)

- **Author intent (jsdoc):** Each count at the most any of `seen` read.
- **Inputs:** `seen: readonly ScopeMemory[]`
- **Contract (declared/inferred):** Returns `ScopeMemory`

**Execution sequence:**
1. Returns `{ peak: Math.max(...seen.map((m) => m.peak)), swapped: Math.max(...seen.map((m) => m.swap…`.

<details>
<summary>Details & Provenance (`box.ts:L1034-L1037`, status: explained)</summary>

- Raw return type: `ScopeMemory`
- Source span: `packages/vibestack/src/remote/box.ts:1034-1037` (offsets `52249..52574`, hash `d929c76eec15`)

</details>

### `readText` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.readFileSync(file, "utf8")`.
   **On failure** (`any exception`):
      1. Returns `""`.

<details>
<summary>Details & Provenance (`box.ts:L1039`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/box.ts:1039-1039` (offsets `52576..52682`, hash `1f7319ee8ca5`)

</details>

### `scopeMemory` (exported function)

- **Author intent (jsdoc):** Pure. A cgroup's memory.peak, memory.events and memory.swap.peak as numbers (ScopeMemory).
- **Inputs:** `peak: string`, `events: string`, `swapPeak: string`
- **Contract (declared/inferred):** Returns `ScopeMemory`

**Execution sequence:**
1. Sets `swapped` to `Number(swapPeak.trim()) || 0`.
2. Returns `{ peak: (Number(peak.trim()) || 0) + swapped, swapped, oomKills: Number(events.match(/^oo…`.

<details>
<summary>Details & Provenance (`box.ts:L1042-L1045`, status: explained)</summary>

- Raw return type: `ScopeMemory`
- Source span: `packages/vibestack/src/remote/box.ts:1042-1045` (offsets `52782..53161`, hash `fa1b2c5d25b2`)

</details>

### `readScopeMemory` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `ScopeMemory`

**Execution sequence:**
1. Returns result of: Calls `scopeMemory(readText(path.join(dir, "memory.peak")), readText(path.join(dir, "memory.ev…`. *(callee intent: Pure. A cgroup's memory.peak, memory.events and memory.swap.peak as numbers (ScopeMemory).)*

<details>
<summary>Details & Provenance (`box.ts:L1047`, status: explained)</summary>

- Raw return type: `ScopeMemory`
- Source span: `packages/vibestack/src/remote/box.ts:1047-1047` (offsets `53163..53346`, hash `83f53280dc5f`)

</details>

### `readAccounting` (function)

- **Inputs:** `prefix: string`
- **Contract (declared/inferred):** Returns `ScopeMemory`

**Execution sequence:**
1. Stores as `measured`: Calls `scopeMemory(readText(`${prefix}.peak`), readText(`${prefix}.events`), readText(`${prefi…`. *(callee intent: Pure. A cgroup's memory.peak, memory.events and memory.swap.peak as numbers (ScopeMemory).)*
2. Calls `fs.rmSync(`${prefix}.peak`, { force: true })`.
3. Calls `fs.rmSync(`${prefix}.swap`, { force: true })`.
4. Calls `fs.rmSync(`${prefix}.events`, { force: true })`.
5. Calls `fs.rmSync(`${prefix}.cg`, { force: true })`.
6. Returns `measured`.

<details>
<summary>Details & Provenance (`box.ts:L1049-L1056`, status: explained)</summary>

- Raw return type: `ScopeMemory`
- Source span: `packages/vibestack/src/remote/box.ts:1049-1056` (offsets `53348..53733`, hash `2899d96d23b7`)

</details>

### `freshSelfInfo` (function)

- **Contract (declared/inferred):** Returns `string | null`

**Execution sequence:**
1. Returns `selfInfo && Date.now() - selfInfo.at < SELF_INFO_MS ? selfInfo.stdout : null`.

<details>
<summary>Details & Provenance (`box.ts:L1072`, status: explained)</summary>

- Raw return type: `string | null`
- Source span: `packages/vibestack/src/remote/box.ts:1072-1072` (offsets `54680..54787`, hash `eb284de7bf98`)

</details>

### `shuttingDown` (function)

- **Contract (declared/inferred):** Returns `string | null`

**Execution sequence:**
1. **If** `!process.env.BOAT_ID`:
   1. Returns `null`.
2. Stores as `stdout`: Calls `freshSelfInfo()`.
3. **If** `stdout === null`:
   1. Stores as `asked`: Calls `spawnSync("boat", ["info", "self", "--json"], { encoding: "utf8", timeout: 10_000, env:…`.
   2. Mutates state: stdout = asked.status === 0 ? asked.stdout : "".
   3. **If** `stdout`:
      1. Mutates state: selfInfo = { at: Date.now(), stdout }.
4. Sets `state` to `""`.
5. **Runs protected scope** with failure handling:
   1. Mutates state: state = String((JSON.parse(stdout) as { sandbox?: { state?: unknown….
   **On failure** (`any exception`): handles via `undefined`.
6. **If** `state && !BOAT_ON.test(state)`:
   1. Returns ``the box is shutting down: boat reports it ${state}``.
7. Stores as `user`: Calls `os.userInfo()`.
8. **If** `!fs.existsSync(path.join(LINGER_DIR, user.username))`:
   1. Returns `null`.
9. Sets `runtime` to `process.env.XDG_RUNTIME_DIR || `/run/user/${user.uid}``.
10. Returns `fs.existsSync(path.join(runtime, "systemd", "private")) || fs.existsSync(path.join(runtim…`.

<details>
<summary>Details & Provenance (`box.ts:L1074-L1089`, status: explained)</summary>

- Raw return type: `string | null`
- Source span: `packages/vibestack/src/remote/box.ts:1074-1089` (offsets `54789..55822`, hash `6bb7fb11fafe`)

</details>

### `sandboxOf` (exported function)

- **Author intent (jsdoc):** Pure. The sandbox a stay-on command renews by name (`boat extend <id>`), if it names one.
- **Inputs:** `stayOn: StayOn`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `[command, verb, sandbox]` to `stayOn.argv`.
2. **If** `command && path.basename(command) === "boat" && verb === "extend" && sandbox &&…`:
   1. Returns `sandbox`.

<details>
<summary>Details & Provenance (`box.ts:L1099-L1102`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/remote/box.ts:1099-1102` (offsets `56375..56640`, hash `b40c64ec4ab8`)

</details>

### `sliceOomKills` (function)

- **Author intent (jsdoc):** Processes the kernel has killed for memory in the slice every run's scope sits in; 0 where there is no slice.
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `user`: Calls `os.userInfo()`.
2. Stores as `file`: Calls `path.join("/sys/fs/cgroup/user.slice", `user-${user.uid}.slice`, `user@${user.uid}.serv…`.
3. Returns result of: Calls `Number(readText(file).match(/^oom_kill (\d+)/m)?.[1] ?? 0)`.

<details>
<summary>Details & Provenance (`box.ts:L1104-L1108`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/box.ts:1104-1108` (offsets `56758..57030`, hash `a1fcbcf953c3`)

</details>

### `ceiling` (function)

- **Author intent (jsdoc):** Most a single run may use, and all runs together: the rest stays for sshd and the agent.
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `Math.floor(capacity() * BOX_SHARE)`.

<details>
<summary>Details & Provenance (`box.ts:L1110`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/box.ts:1110-1110` (offsets `57127..57184`, hash `463717fe10fd`)

</details>

### `canScope` (function)

- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `scopes !== null`:
   1. Returns `scopes`.
2. Stores as `boot`: Calls `bootId()`.
3. Stores as `limit`: Calls `ceiling()`. *(callee intent: Most a single run may use, and all runs together: the rest stays for sshd and the agent.)*
4. Sets `cacheFile` to `boot ? path.join(ROOT, `scoped-${boot}-${limit}`) : ""`.
5. **If** `cacheFile`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `cached`: Calls `fs.readFileSync(cacheFile, "utf8").trim()`.
      2. **If** `cached === "1" || cached === "0"`:
         1. Returns `scopes = cached === "1"`.
      3. **If** `Date.now() - Number(/^0:(\d+)$/.exec(cached)?.[1] ?? 0) < SCOPE_RETRY_MS`:
         1. Returns `scopes = false`.
      **On failure** (`any exception`): handles via `undefined`.
6. Stores as `lingers`: Calls `fs.existsSync(path.join(LINGER_DIR, os.userInfo().username))`.
7. Mutates state: scopes = lingers && spawnSync("systemd-run", ["--user", "--scope", "….
8. **If** `cacheFile`:
   1. **Runs protected scope** with failure handling:
      1. Calls `fs.mkdirSync(ROOT, { recursive: true })`.
      2. **Loops (for-of)** over `const name of fs.readdirSync(ROOT)`:
         1. **If** `name.startsWith("scoped-") && path.join(ROOT, name) !== cacheFile`:
            1. Calls `fs.rmSync(path.join(ROOT, name), { force: true })`.
      3. Calls `fs.writeFileSync(cacheFile, scopes ? "1\n" : lingers ? `0:${Date.now()}\n` : "0\n")`.
      **On failure** (`any exception`): handles via `undefined`.
9. Returns `scopes`.

<details>
<summary>Details & Provenance (`box.ts:L1121-L1146`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/box.ts:1121-1146` (offsets `57575..58902`, hash `55b41fd206c1`)

</details>

### `appendRunsLog` (function)

- **Inputs:** `file: string`, `entry: unknown`
- **Contract (declared/inferred):** Returns `Promise<void>`

**Execution sequence:**
1. Returns result of: Calls `appendJsonlRotated(file, entry, path.join(path.dirname(file), "runs-log.lock"))`.

<details>
<summary>Details & Provenance (`box.ts:L1148`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/box.ts:1148-1148` (offsets `58904..59040`, hash `6df951d2c19c`)

</details>

### `runBoxMaintenance` (function)

- **Inputs:** `bare: string`, `currentRunId: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `now`: Calls `Date.now()`.
2. **Runs protected scope** with failure handling:
   1. Stores as `gcStamp`: Calls `path.join(bare, ".vs-last-gc")`.
   2. Stores as `gcStat`: Calls `fs.statSync(gcStamp, { throwIfNoEntry: false })`.
   3. Sets `refStat` to `gcStat ?? fs.statSync(path.join(bare, "config"), { throwIfNoEntry: false })`.
   4. **If** `refStat && now - refStat.mtimeMs > MAINTENANCE_INTERVAL_MS`:
      1. Calls `fs.writeFileSync(gcStamp, `${now}\n`)`.
      2. Calls `spawn("git", ["gc", "--prune=7.days.ago", "--quiet"], { cwd: bare, detached: true, stdi…`.
      **Otherwise:**
         1. **If** `!gcStat`:
            1. Calls `fs.writeFileSync(gcStamp, `${now}\n`)`.
   **On failure** (`any exception`): handles via `undefined`.
3. **Runs protected scope** with failure handling:
   1. Stores as `agentStamp`: Calls `path.join(ROOT, ".last-agent-prune")`.
   2. Stores as `agentStat`: Calls `fs.statSync(agentStamp, { throwIfNoEntry: false })`.
   3. **If** `agentStat && now - agentStat.mtimeMs <= MAINTENANCE_INTERVAL_MS`:
      1. Returns `void`.
   4. Calls `fs.writeFileSync(agentStamp, `${now}\n`)`.
   5. Stores as `agentsDir`: Calls `path.join(ROOT, "agent")`.
   6. **If** `fs.existsSync(agentsDir)`:
      1. Stores as `currentAgent`: Calls `path.basename(import.meta.dirname)`.
      2. **Loops (for-of)** over `const entry of fs.readdirSync(agentsDir, { withFileTypes: true })`:
         1. **If** `entry.name === currentAgent`:
            1. **[Opaque expression]** `continue;` (`box.ts:L1175`).
         2. Stores as `full`: Calls `path.join(agentsDir, entry.name)`.
         3. Stores as `stat`: Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
         4. **If** `stat && now - stat.mtimeMs > AGENT_RETENTION_MS`:
            1. Calls `fs.rmSync(full, { recursive: true, force: true })`.
   7. Stores as `rDir`: Calls `runsDir()`.
   8. Sets `liveRuns` to `new Set<string>([currentRunId])`.
   9. **If** `fs.existsSync(rDir)`:
      1. Stores as `entries`: Calls `fs.readdirSync(rDir)`.
      2. **Loops (for-of)** over `const name of entries`:
         1. **If** `!name.endsWith(".sock")`:
            1. **[Opaque expression]** `continue;` (`box.ts:L1186`).
         2. Stores as `id`: Calls `name.slice(0, -5)`.
         3. **If** `id === currentRunId`:
            1. **[Opaque expression]** `continue;` (`box.ts:L1188`).
         4. Stores as `full`: Calls `path.join(rDir, name)`.
         5. Stores as `probe`: Awaits `connectTo(full)`.
         6. **If** `probe`:
            1. Calls `probe.destroy()`.
            2. Calls `liveRuns.add(id)`.
            **Otherwise:**
               1. Stores as `stat`: Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
               2. **If** `stat && now - stat.mtimeMs > ORPHAN_RUN_AGE_MS`:
                  1. Calls `fs.rmSync(full, { force: true })`.
      3. **Loops (for-of)** over `const name of entries`:
         1. **If** `!name.endsWith(".log")`:
            1. **[Opaque expression]** `continue;` (`box.ts:L1200`).
         2. Stores as `id`: Calls `name.slice(0, -4)`.
         3. **If** `liveRuns.has(id)`:
            1. **[Opaque expression]** `continue;` (`box.ts:L1202`).
         4. Stores as `full`: Calls `path.join(rDir, name)`.
         5. Stores as `stat`: Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
         6. **If** `stat && now - stat.mtimeMs > ORPHAN_RUN_AGE_MS`:
            1. Calls `fs.rmSync(full, { force: true })`.
   10. Stores as `statesDir`: Calls `path.join(ROOT, "state")`.
   11. **If** `fs.existsSync(statesDir)`:
      1. **Loops (for-of)** over `const wtEntry of fs.readdirSync(statesDir, { withFileTypes: true })`:
         1. **If** `!wtEntry.isDirectory()`:
            1. **[Opaque expression]** `continue;` (`box.ts:L1211`).
         2. Stores as `wtState`: Calls `path.join(statesDir, wtEntry.name)`.
         3. **Loops (for-of)** over `const name of fs.readdirSync(wtState)`:
            1. Stores as `match`: Calls `name.match(/^run-(.+)\.(?:peak|swap|events|cg)$/)`.
            2. **If** `!match || liveRuns.has(match[1]!)`:
               1. **[Opaque expression]** `continue;` (`box.ts:L1215`).
            3. Stores as `full`: Calls `path.join(wtState, name)`.
            4. Stores as `stat`: Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
            5. **If** `stat && now - stat.mtimeMs > ORPHAN_RUN_AGE_MS`:
               1. Calls `fs.rmSync(full, { force: true })`.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`box.ts:L1153-L1223`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/box.ts:1153-1223` (offsets `59189..62463`, hash `f2efdd3e052e`)

</details>

### `keepZswap` (function)

- **Author intent (jsdoc):** Turns zswap on again where bootstrap set it up and the box came up without it. Boat boxes resumed from a stop came up with zswap off though systemd-tmpfiles-setup had run, and their runs past a limit were killed rather than compressed.
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `readTrimmed("/sys/module/zswap/parameters/enabled") === "Y" || !fs.existsSync(Z…`:
   1. Returns `void`.
2. Calls `spawnSync("sudo", ["-n", "systemd-tmpfiles", "--create", ZSWAP_CONF], { stdio: "ignore"…`.

<details>
<summary>Details & Provenance (`box.ts:L1241-L1244`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:1241-1244` (offsets `63439..63679`, hash `684998ba9020`)

</details>

### `inScope` (function)

- **Author intent (jsdoc):** OOMPolicy=continue keeps systemd from SIGTERMing the rest of the scope when the kernel kills a process.
- **Inputs:** `limit: number`, `argv: readonly string[]`, `unit?: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Calls `keepZswap()`. *(callee intent: Turns zswap on again where bootstrap set it up and the box came up without it. Boat boxes resumed from a stop came up with zswap off though systemd-tmpfiles-setup had run, and their runs past a limit were killed rather than compressed.)*
2. Calls `spawnSync("systemctl", ["--user", "set-property", "--runtime", SLICE, `MemoryMax=${ceil…`.
3. Mutates state: supportsLiteralScopeArgs ??= spawnSync("systemd-run", ["--help"], { encoding: "utf8", ti….
4. Returns `[ "systemd-run", "--user", "--scope", "--quiet", "--collect", `--slice=${SLICE}`, ...(sup…`.

<details>
<summary>Details & Provenance (`box.ts:L1247-L1259`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/box.ts:1247-1259` (offsets `63792..64801`, hash `0e816dec0cc9`)

</details>

### `pruneRefs` (function)

- **Author intent (jsdoc):** Keeps `current` and the newest refs under a prefix, `keep` in all: ref names lead with their run's time, and snapshot commits all share one date.
- **Inputs:** `bare: string`, `prefix: string`, `keep: number`, `current: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `refs`: Calls `(await git(bare, ["for-each-ref", "--sort=-refname", "--format=%(refname)", prefix])).t…`.
2. Stores as `obsolete`: Calls `refs.slice(keep - 1)`.
3. **If** `!obsolete.length`:
   1. Returns `void`.
4. Awaits `git(bare, ["update-ref", "--stdin"], { input: obsolete.map((ref) => `delete ${ref}\n`).…`.

<details>
<summary>Details & Provenance (`box.ts:L1262-L1267`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/box.ts:1262-1267` (offsets `64956..65391`, hash `2e81e4a89ec1`)

</details>

### `sharedCache` (function)

- **Author intent (jsdoc):** What a run uses of the machine's shared cache. `turbo`: the credentials for every turbo run on the box, not only the ones vibestack's task runner wraps (`turbo run dev` directly), when any turbo.json in the worktree names the same cache; the box token, when the machine has one, so box artifacts stay in the box namespace. `packs`: the shared spec results the client granted. A box token the cache worker turns away (asked once per run) is one line and neither, so nothing fails against it all run long.
- **Inputs:** `run: RunRequest`, `wt: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ turbo: NodeJS.ProcessEnv; packs: PackRemote | null; }>`

**Execution sequence:**
1. Stores as `turbo`: Calls `turboCache(wt, HOME)`.
2. Sets `box` to `run.packs ?? (turbo?.role === "box" ? turbo : null)`.
3. Sets `off` to `box !== null && await refused(box)`.
4. **If** `off`:
   1. Calls `say(`[remote] the shared cache at ${box.apiUrl} does not accept this machine's boxToken…`.
5. Returns `{ turbo: turbo && !(off && turbo.role === "box") ? { TURBO_API: turbo.apiUrl, TURBO_TOKEN…`.

<details>
<summary>Details & Provenance (`box.ts:L1278-L1284`, status: explained)</summary>

- Raw return type: `Promise<{ turbo: NodeJS.ProcessEnv; packs: PackRemote | null; }>`
- Source span: `packages/vibestack/src/remote/box.ts:1278-1284` (offsets `65926..66591`, hash `ae18c2773aa9`)

</details>

### `cannotStart` (function)

- **Author intent (jsdoc):** Why a command cannot start (missing directory or program), checked before spawning, so a scope wrapper's shell cannot turn it into an ordinary exit.
- **Inputs:** `program: string`, `cwd: string`, `searchPath: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `missing` to `(message: string) => Object.assign(new Error(message), { code: "ENOENT" })`.
2. **If** `!fs.statSync(cwd, { throwIfNoEntry: false })?.isDirectory()`:
   1. Returns result of: Calls `missing(`no directory ${cwd}`)`.
3. Sets `candidates` to `program.includes("/") ? [path.resolve(cwd, program)] : searchPath.split(":").filter…`.
4. Sets `runnable` to `(file: string) => { try { fs.accessSync(file, fs.constants.X_OK); return fs.statSyn…`.
5. Returns `candidates.some(runnable) ? null : missing(`${program}: command not found`)`.

<details>
<summary>Details & Provenance (`box.ts:L1290-L1298`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/box.ts:1290-1298` (offsets `66756..67454`, hash `22acbec2cb98`)

</details>

### `systemChrome` (function)

- **Author intent (jsdoc):** The box's own Chrome for Bombadil (CHROME), when the box ships one: on boat sandboxes Bombadil's navigations time out in Playwright's Chromium and pass in the system Chrome. Playwright's browser tests keep their own Chromium.
- **Contract (declared/inferred):** Returns `NodeJS.ProcessEnv`

**Execution sequence:**
1. **If** `process.env.CHROME`:
   1. Returns `{}`.
2. Stores as `chrome`: Calls `["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable"].find((file) => fs.existsSyn…`.
3. Returns `chrome ? { CHROME: chrome } : {}`.

<details>
<summary>Details & Provenance (`box.ts:L1305-L1309`, status: explained)</summary>

- Raw return type: `NodeJS.ProcessEnv`
- Source span: `packages/vibestack/src/remote/box.ts:1305-1309` (offsets `67699..67939`, hash `86f5c7e8455f`)

</details>

### `size` (function)

- **Author intent (comment):** ------------------------------------------------------------- lazy outputs
- **Inputs:** `bytes: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `bytes >= 1024 ** 3 ? `${gb(bytes)} GB` : bytes >= 1024 ** 2 ? `${(bytes / 1024 ** 2).toFi…`.

<details>
<summary>Details & Provenance (`box.ts:L1313`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/box.ts:1313-1313` (offsets `68020..68189`, hash `afc9e4f4995e`)

</details>

### `bytesOf` (function)

- **Inputs:** `wt: string`, `files: readonly PathDelta[]`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `files.reduce((sum, file) => sum + (fs.lstatSync(path.join(wt, file.path), { throwIfNoEn…`.

<details>
<summary>Details & Provenance (`box.ts:L1314`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/box.ts:1314-1314` (offsets `68190..68368`, hash `757dcf56fc88`)

</details>

### `sayStayed` (function)

- **Author intent (jsdoc):** Says in one line what a run left on the box (`left`: the lazy outputs that differ from what the laptop holds) and how to get it, when that changed since the worktree's last run said so.
- **Inputs:** `needs: Requirements`, `bare: string`, `wt: string`, `stateDir: string`, `left: readonly PathDelta[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `stayed`: Calls `left.filter((file) => file.target !== null)`.
2. Stores as `mark`: Calls `path.join(stateDir, "stayed")`.
3. Sets `now` to `stayed.length ? (await git(bare, ["hash-object", "--stdin"], { input: stayed.map((f…`.
4. **If** `now === fs.readFileSync(mark, { encoding: "utf8", flag: "a+" })`:
   1. Returns `void`.
5. Calls `fs.writeFileSync(mark, now)`.
6. **If** `!stayed.length`:
   1. Returns `void`.
7. Sets `globs` to `new Set(stayed.map((file) => needs.lazyOutputs.find((glob) => path.matchesGlob(file…`.
8. Calls `say(`[remote] ${stayed.length} file${stayed.length === 1 ? "" : "s"} (${size(bytesOf(wt…`.

<details>
<summary>Details & Provenance (`box.ts:L1320-L1329`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/box.ts:1320-1329` (offsets `68570..69473`, hash `22b1e1f48057`)

</details>

### `pull` (function)

- **Author intent (jsdoc):** `box.ts pull <repoKey> <worktreeKey>`, with `{ globs, needs }` on stdin: commits the lazy outputs the worktree holds now (those matching `globs`, when there are any) on an empty commit and prints the pair for the client to fetch.
- **Inputs:** `repoKey: string`, `key: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `{ globs, needs }`: Calls `JSON.parse(fs.readFileSync(0, "utf8"))`.
2. Stores as `bare`: Calls `path.join(ROOT, "repos", `${repoKey}.git`)`.
3. Stores as `stateDir`: Calls `path.join(ROOT, "state", key)`.
4. Stores as `owned`: Calls `path.join(stateDir, "owned")`.
5. Sets `wt` to `fs.existsSync(owned) ? fs.readFileSync(owned, "utf8") : ""`.
6. **If** `!wt || !fs.existsSync(path.join(wt, ".git"))`:
   1. Calls `process.stdout.write(JSON.stringify({ files: 0 }) + "\n")`.
   2. Returns `void`.
7. Awaits `withLock(stateDir, async () => { const held = await snapshot({ worktree: wt, indexFile:…`. *(callee intent: Locks `<dir>/lock` for one machine's processes.)*

<details>
<summary>Details & Provenance (`box.ts:L1335-L1355`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/box.ts:1335-1355` (offsets `69719..71481`, hash `02e4152c45b6`)

</details>

### `attachStreamCoalescer` (function)

- **Inputs:** `session: Session`, `child: ChildProcess`
- **Contract (declared/inferred):** Returns `() => void`

**Execution sequence:**
1. Sets `closed` to `false`.
2. Sets `pendingOut` to `{ out: { chunks: [], bytes: 0, timer: null }, err: { chunks: [], bytes: 0, timer: n…`.
3. Sets `flushStream` to `(stream: "out" | "err") => { const buf = pendingOut[stream]; if (buf.timer) { clear…`.
4. Sets `enqueueStream` to `(stream: "out" | "err", chunk: Buffer) => { if (closed) return; const buf = pending…`.
5. Sets `onOut` to `(chunk: Buffer) => enqueueStream("out", chunk)`.
6. Sets `onErr` to `(chunk: Buffer) => enqueueStream("err", chunk)`.
7. Calls `child.stdout!.on("data", onOut)`.
8. Calls `child.stderr!.on("data", onErr)`.
9. Calls `child.stdout!.off("data", onOut)`.
10. Calls `child.stderr!.off("data", onErr)`.
11. Calls `flushStream("out")`.
12. Calls `flushStream("err")`.
13. Mutates state: closed = true.

<details>
<summary>Details & Provenance (`box.ts:L1359-L1393`, status: explained)</summary>

- Raw return type: `() => void`
- Source span: `packages/vibestack/src/remote/box.ts:1359-1393` (offsets `71524..72912`, hash `c10e4fea2b11`)

</details>

### `serve` (function)

- **Author intent (comment):** ------------------------------------------------------------- serve
- **Inputs:** `session: Session`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `run`: Awaits `session.firstRun()`.
2. **If** `!run`:
   1. Returns `void`.
3. **If** `!NAME.test(run.repoKey) || !NAME.test(run.key)`:
   1. **Throws** `new Error("invalid repository key")`.
4. Sets `{ runId }` to `session`.
5. Stores as `bare`: Calls `path.join(ROOT, "repos", `${run.repoKey}.git`)`.
6. Stores as `stateDir`: Calls `path.join(ROOT, "state", run.key)`.
7. Calls `fs.mkdirSync(stateDir, { recursive: true })`.
8. Stores as `began`: Calls `Date.now()`.
9. Stores as `limit`: Calls `Math.min(run.needs.memoryBytes, ceiling())`.
10. Sets `record` to `(outcome: Outcome, exitCode: number, extra: Partial<RunRecord> = {}): RunRecord => …`.
11. Sets `stop` to `() => send({ t: "exit", record: record("cancelled", 130) })`.
12. Sets `down` to `() => { const why = shuttingDown(); if (why) session.down(why); return why !== null…`.
13. **If** `down()`:
   1. Returns `void`.
14. Sets `awaited` to `null`.
15. Sets `live` to `null`.
16. Sets `applyLive` to `() => undefined`.
17. Mutates state: session.onPushed = (state, ref) => { if (awaited?.state === state) { awaited.r….
18. **If** `run.stayOn`:
   1. Awaits `restored({ cli: run.stayOn.argv[0]!, say, stop: session.whenCancelled, known: freshSelf…`.
19. **If** `session.cancelled`:
   1. Returns result of: Calls `stop()`.
20. Stores as `created`: Awaits `ensureRepo(bare)`. *(callee intent: Makes the box's repository for `run` when it has none; true when this process did. It is made aside and renamed into place, so two first runs at once never both write its config, and none sees it half made.)*
21. **If** `!hasCommit(bare, run.state) && (created || (run.upstream !== null && !hasCommit…`:
   1. Awaits `fetchOrigin(session, run, bare)`. *(callee intent: Fetches origin's branches into the box's repository with a token the client sends for it, so history that origin has reaches the box from origin and never over the laptop's link.)*
22. **If** `session.cancelled`:
   1. Returns result of: Calls `stop()`.
23. **If** `run.upstream !== null && hasCommit(bare, run.upstream)`:
   1. Awaits `git(bare, ["update-ref", `refs/vs/${run.key}/upstream`, run.upstream])`.
24. **If** `!hasCommit(bare, run.state)`:
   1. Sets `arrived` to `new Promise<void>((resolve) => { awaited = { state: run.state, resolve }; })`.
   2. Mutates state: session.needsClient = true.
   3. Calls `send({ t: "need", state: run.state, repo: `~/.vibestack/repos/${run.repoKey}.git` })`.
   4. **Races concurrently (first completion wins)**: `[arrived, session.whenCancelled]`
   5. Mutates state: session.needsClient = false.
   6. **If** `session.cancelled`:
      1. Returns result of: Calls `stop()`.
   7. **If** `!hasCommit(bare, run.state)`:
      1. **Throws** `new Error("the client did not push the worktree state")`.
25. Stores as `wt`: Calls `worktreeDir(run, stateDir)`. *(callee intent: The laptop's path when the box can host it, so error output names real local files. A directory the agent did not create is never taken over.)*
26. Sets `current` to `run.state`.
27. Sets `starting` to `{ key: run.key, cwd: run.cwd, script: run.script, argv: run.argv, tree: run.tree, k…`.
28. Sets `startedAgo` to `(older: { readonly startedAt: number }) => `started ${minutes(Date.now() - older.st…`.
29. Sets `moveTo` to `(state: Sha) => withLock(stateDir, async () => { await materialize(run, bare, wt, s…`.
30. Awaits `moveTo(current)`.
31. Calls `send({ t: "synced", state: current })`.
32. **Races concurrently (first completion wins)**: `[session.confirmed, session.whenCancelled]`
33. **If** `session.cancelled`:
   1. Returns result of: Calls `stop()`.
34. Stores as `replaced`: Calls `superseded(runId, starting).filter((older) => stopJob(older.runId, "superseded"))`.
35. **Loops (for-of)** over `const older of replaced`:
   1. Calls `say(`[remote] replaced run ${older.runId} (${startedAgo(older)})\n`)`.
36. **Loops (for)** over `const deadline = Date.now() +…; Date.now() < deadline && !ses…; `:
   1. Awaits `sleep(200)`.
37. **If** `session.cancelled`:
   1. Returns result of: Calls `stop()`.
38. **If** `down()`:
   1. Returns `void`.
39. **If** `run.needs.memoryBytes > limit`:
   1. Calls `say(`[remote] ${run.script ?? run.argv[0]} asks for ${gb(run.needs.memoryBytes)} GB but…`.
40. Stores as `depot`: Calls `openDepot(run.home, wt)`.
41. Stores as `turboLinked`: Calls `linkTurboCache(wt, depotPaths(depot, run.repoKey).turbo)`.
42. Stores as `[shared, nodeBin]`: **Runs concurrently**: `sharedCache(run, wt)`, `ensureNode(run.needs.node)`
43. **If** `session.cancelled`:
   1. Returns result of: Calls `stop()`.
44. Stores as `tools`: Calls `depotEnv({ depot, repoKey: run.repoKey, nodeBin, path: PATH, turboLinked })`.
45. Sets `compileCache` to `process.env.NODE_COMPILE_CACHE || path.join(ROOT, "node-compile-cache")`.
46. Sets `env` to `{ ...process.env, NODE_COMPILE_CACHE: compileCache, ...tools, ...shared.turbo, ...s…`.
47. Stores as `initial`: Awaits `pullPool({ depot, repoKey: run.repoKey, node: run.needs.node, packs: shared.packs }, se…`.
48. **If** `session.cancelled`:
   1. Returns result of: Calls `stop()`.
49. Stores as `seeded`: Calls `seedPool(depotPaths(depot, run.repoKey).pool, wt, depot.store)`.
50. Sets `setupEnv` to `{ ...env, CI: env.CI ?? "true" }`.
51. Stores as `setupLimit`: Calls `Math.max(limit, Math.min(ceiling(), run.needs.setupMemoryBytes ?? limit))`.
52. Stores as `killedBefore`: Calls `sliceOomKills()`. *(callee intent: Processes the kernel has killed for memory in the slice every run's scope sits in; 0 where there is no slice.)*
53. Stores as `unprepared`: Awaits `prepare({ run, worktree: wt, stateDir, depot, boot: bootId(), say, stopped: () => sessi…`.
54. **If** `session.cancelled`:
   1. Returns result of: Calls `stop()`.
55. **If** `unprepared`:
   1. **If** `down()`:
      1. Returns `void`.
   2. Sets `outOfMemory` to `sliceOomKills() > killedBefore`.
   3. Sets `crowded` to `heldBy(liveReservations().filter((r) => r.runId !== runId), false) + setupLimit > c…`.
   4. Calls `say(outOfMemory ? crowded ? `[remote] ${unprepared.phase} ran out of memory (exit ${unp…`.
   5. Calls `send({ t: "exit", record: record("failed", unprepared.code) })`.
   6. Returns `void`.
56. Sets `setupMs` to `Date.now() - began`.
57. Stores as `wanted`: Calls `Math.min(limit, run.needs.watch ? WATCH_RESERVATION : run.needs.reserveBytes)`.
58. Stores as `admission`: Awaits `admit(session, runId, { pid: process.pid, boot: bootId(), bytes: wanted, worktree: run.…`. *(callee intent: Waits its turn, until what the live runs take (each its reservation or what it holds, whichever is more) plus this reservation, and that of the run that has waited longest, fits. A run alone with none ahead of it always starts. After MEMORY_WAIT_MS a run starts anyway, limited to the room left (at least 1 GB), so it cannot push the runs already going out of memory. Resolves with the time waited and the limit the run starts with.)*
59. Sets `{ waitedMs }` to `admission`.
60. Stores as `reserve`: Calls `Math.min(wanted, admission.limit)`.
61. Mutates state: limit = Math.floor(spareLimit(admission.limit, ceiling(), heldBy(li….
62. Stores as `reservationFile`: Calls `path.join(reservations(), `${runId}.json`)`.
63. **If** `session.cancelled`:
   1. Calls `fs.rmSync(reservationFile, { force: true })`.
   2. Returns result of: Calls `stop()`.
64. **If** `down()`:
   1. Calls `fs.rmSync(reservationFile, { force: true })`.
   2. Returns `void`.
65. Sets `scopeUnit` to `canScope() ? `vs-${runId}.scope` : null`.
66. Sets `scoped` to `scopeUnit !== null`.
67. Stores as `accounting`: Calls `path.join(stateDir, `run-${runId}`)`.
68. Sets `argv` to `scopeUnit ? inScope(limit, ["/bin/sh", "-c", SCOPE_WRAPPER, "vs-run", accounting, .…`.
69. Stores as `startedRun`: Calls `Date.now()`.
70. **If** `run.cwd !== "" && !safePath(run.cwd)`:
   1. **Throws** `new Error(`invalid working directory ${JSON.stringify(run.cwd)}`)`.
71. Stores as `runCwd`: Calls `path.resolve(wt, run.cwd)`.
72. Stores as `resolvedWt`: Calls `path.resolve(wt)`.
73. **If** `runCwd !== resolvedWt && !runCwd.startsWith(resolvedWt + path.sep)`:
   1. **Throws** `new Error(`working directory escapes worktree: ${JSON.stringify(run.cwd)}`)`.
74. Stores as `missing`: Calls `cannotStart(run.argv[0]!, runCwd, env.PATH ?? "")`. *(callee intent: Why a command cannot start (missing directory or program), checked before spawning, so a scope wrapper's shell cannot turn it into an ordinary exit.)*
75. Sets `child` to `missing ? null : session.spawnTracked(argv[0]!, argv.slice(1), { cwd: runCwd, env, …`.
76. Sets `spawnError` to `missing ?? (child && await new Promise<NodeJS.ErrnoException | null>((resolve) => {…`.
77. **If** `!child || spawnError || !child.pid`:
   1. Calls `fs.rmSync(reservationFile, { force: true })`.
   2. Calls `say(`[remote] cannot run ${run.argv[0]} in ${run.cwd || "."}: ${spawnError?.message ?? …`.
   3. Stores as `failed`: Calls `record("failed", spawnError?.code === "ENOENT" ? 127 : 126, { waitedMs, setupMs })`.
   4. Awaits `appendRunsLog(path.join(ROOT, "runs.jsonl"), { ...failed, scoped })`.
   5. Calls `send({ t: "exit", record: failed })`.
   6. Returns `void`.
78. Sets `pgid` to `child.pid`.
79. Calls `session.running()`.
80. Calls `writeAtomically(reservationFile, JSON.stringify({ pid: process.pid, group: pgid, boot: …`.
81. **Loops (for-of)** over `const name of session.pendingSignals.splice(0)`:
   1. Calls `killGroup(pgid, name)`.
82. Stores as `closeStreams`: Calls `attachStreamCoalescer(session, child)`.
83. Stores as `syncing`: Calls `Promise.resolve()`.
84. Mutates state: applyLive = () => { syncing = syncing.then(async () => { const next = l….
85. Calls `applyLive()`.
86. Sets `peak` to `0`.
87. Sets `open` to `new Set<number>()`.
88. Sets `cachedCgDir` to `""`.
89. Sets `polled` to `{ peak: 0, swapped: 0, oomKills: 0, limitHits: 0, maxHits: 0 }`.
90. Sets `crowded` to `false`.
91. Sets `swapNoted` to `false`.
92. Sets `sharesSlice` to `() => liveReservations().some((r) => r.runId !== runId && r.group !== undefined) ||…`.
93. Sets `noteSwap` to `(m: ScopeMemory) => { if (swapNoted || m.swapped === 0 || m.maxHits === 0) return; …`.
94. Sets `watchPorts` to `run.needs.watch`.
95. Sets `pollMs` to `watchPorts || !scoped ? 1000 : 3000`.
96. Stores as `monitor`: Calls `setInterval(() => { if (scoped && !cachedCgDir) cachedCgDir = readTrimmed(`${accounting…`.
97. Sets `settled` to `() => undefined`.
98. Stores as `warming`: Calls `around({ depot, repoKey: run.repoKey, worktree: wt, node: run.needs.node, packs: shared…`.
99. Sets `[code, signal]` to `new Promise<[number | null, NodeJS.Signals | null]>((resolve) => { child.on("exit",…`.
100. Calls `closeStreams()`.
101. Calls `clearInterval(monitor)`.
102. Sets `cgDir` to `cachedCgDir || (scoped ? readTrimmed(`${accounting}.cg`) : "")`.
103. Sets `atExit` to `cgDir ? readScopeMemory(cgDir) : polled`.
104. Stores as `written`: Calls `readAccounting(accounting)`.
105. Stores as `measured`: Calls `mostOf(written, polled, atExit)`. *(callee intent: Each count at the most any of `seen` read.)*
106. **If** `measured.oomKills > polled.oomKills && measured.limitHits === 0 && sharesSlice()`:
   1. Mutates state: crowded = true.
107. Calls `noteSwap(measured)`.
108. **If** `scopeUnit`:
   1. Sets `failure` to `new Promise<Error | null>((resolve) => { execFile("systemctl", ["--user", "stop", s…`.
   2. **If** `failure && cgDir && /^populated 1$/m.test(readText(path.join(cgDir, "cgroup.eve…`:
      1. Calls `say(`[remote] could not stop ${scopeUnit}: ${failure.message.trim()}\n`)`.
109. **Loops (for)** over `let tries = 0; tries < 30 && members(pgid).s…; tries++`:
   1. Awaits `sleep(100)`.
110. **If** `members(pgid).size`:
   1. Calls `killGroup(pgid, "SIGKILL")`.
111. Calls `fs.rmSync(reservationFile, { force: true })`.
112. Awaits `raiseLimits().catch(() => undefined)`.
113. Calls `settled()`.
114. **[Opaque expression]** `syncing` (`box.ts:L1636`).
115. Sets `warm` to `warming.report`.
116. Sets `exitCode` to `code ?? 128 + (signal ? os.constants.signals[signal] : 0)`.
117. **If** `scoped && exitCode !== 0 && !session.cancelled && Date.now() - startedRun < SCO…`:
   1. Returns `void`.
118. Sets `outcome` to `session.cancelled ? "cancelled" : measured.oomKills > 0 || (!scoped && exitCode ===…`.
119. Awaits `withLock(stateDir, async () => { const result = await snapshot({ worktree: wt, indexFil…`. *(callee intent: Locks `<dir>/lock` for one machine's processes.)*
120. Stores as `final`: Calls `record(outcome, outcome === "cancelled" ? 130 : exitCode, { waitedMs, setupMs, duration…`.
121. Awaits `appendRunsLog(path.join(ROOT, "runs.jsonl"), { ...final, scoped })`.
122. Awaits `runBoxMaintenance(bare, runId)`.
123. Calls `send({ t: "exit", record: final })`.
124. Sets `alone` to `() => fs.readdirSync(runsDir()).every((name) => name === runId || !isLive(name, rea…`.
125. Mutates state: lingering = Promise.allSettled([warming.shared, upkeep({ depot, repoKey….

<details>
<summary>Details & Provenance (`box.ts:L1397-L1677`, status: partial)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/box.ts:1397-1677` (offsets `72986..91554`, hash `cb5227c5b0ab`)

</details>

### `status` (function)

- **Author intent (jsdoc):** `box.ts status`: one JSON object about the box, for `vibestack remote status`.
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `table`: Calls `processes()`. *(callee intent: Every process by pid.)*
2. Stores as `runs`: Calls `liveReservations().map((r) => ({ worktree: r.worktree, argv: r.argv, reservedBytes: r.b…`.
3. Sets `available` to `Number(fs.readFileSync("/proc/meminfo", "utf8").match(/MemAvailable:\s+(\d+)/)?.[1]…`.
4. Sets `diskFree` to `0`.
5. **Runs protected scope** with failure handling:
   1. Stores as `s`: Calls `fs.statfsSync(HOME)`.
   2. Mutates state: diskFree = s.bavail * s.bsize.
   **On failure** (`any exception`): handles via `undefined`.
6. Calls `process.stdout.write(JSON.stringify({ hostname: os.hostname(), arch: os.arch(), cpus: o…`.

<details>
<summary>Details & Provenance (`box.ts:L1680-L1693`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:1680-1693` (offsets `91642..92402`, hash `47cb8ff1f4ac`)

</details>

### `socketOf` (function)

- **Inputs:** `runId: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(runsDir(), `${runId}.sock`)`.

<details>
<summary>Details & Provenance (`box.ts:L1695`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/box.ts:1695-1695` (offsets `92404..92478`, hash `822e25e4a1da`)

</details>

### `logOf` (function)

- **Inputs:** `runId: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(runsDir(), `${runId}.log`)`.

<details>
<summary>Details & Provenance (`box.ts:L1696`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/box.ts:1696-1696` (offsets `92479..92549`, hash `fa1e9d4780b4`)

</details>

### `connectTo` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `Promise<any>`

**Execution sequence:**
1. Returns `new Promise<net.Socket | null>((resolve) => { const socket = net.connect(file); socket.on…`.

<details>
<summary>Details & Provenance (`box.ts:L1698-L1702`, status: explained)</summary>

- Raw return type: `Promise<any>`
- Source span: `packages/vibestack/src/remote/box.ts:1698-1702` (offsets `92551..92807`, hash `4931b720ab53`)

</details>

### `listen` (function)

- **Author intent (jsdoc):** Listens on the run's socket; false when a live owner already holds it.
- **Inputs:** `server: net.Server`, `file: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. **Loops (for)** over `let tries = 0; tries < 2; tries++`:
   1. Sets `error` to `new Promise<NodeJS.ErrnoException | null>((resolve) => { server.once("error", resol…`.
   2. **If** `!error`:
      1. Returns `true`.
   3. **If** `error.code !== "EADDRINUSE"`:
      1. **Throws** `error`.
   4. Stores as `probe`: Awaits `connectTo(file)`.
   5. **If** `probe`:
      1. Calls `probe.destroy()`.
      2. Returns `false`.
   6. Calls `fs.rmSync(file, { force: true })`.
2. Returns `false`.

<details>
<summary>Details & Provenance (`box.ts:L1705-L1718`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/remote/box.ts:1705-1718` (offsets `92887..93445`, hash `a8a46da99157`)

</details>

### `own` (function)

- **Author intent (jsdoc):** `box.ts own <runId>`: owns one job from start to release, detached from every ssh link and client.
- **Inputs:** `runId: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Calls `fs.mkdirSync(runsDir(), { recursive: true, mode: 0o700 })`.
2. Sets `session` to `null`.
3. Stores as `server`: Calls `net.createServer({ allowHalfOpen: true }, (socket) => { if (session) session.attach(soc…`.
4. **If** `!await listen(server, socketOf(runId))`:
   1. Calls `flushCompileCache()`.
   2. Calls `process.exit(0)`.
5. Sets `job` to `new Session(runId)`.
6. Mutates state: session = active = job.
7. Sets `crashing` to `false`.
8. Calls `process.on("uncaughtException", (error) => { if (crashing) return; crashing = true; job…`.
9. Calls `process.on("SIGUSR2", () => { const why = stopWhy(runId); if (why === "moved") job.move…`.
10. Calls `sweepJobs()`.
11. **Runs protected scope** with failure handling:
   1. Awaits `serve(job)`. *(callee intent: ------------------------------------------------------------- serve)*
   **On failure** (`error (error)`):
      1. Calls `job.cancel()`.
      2. Calls `send({ t: "fatal", message: (error as Error).message })`.
12. Calls `job.finished()`.
13. **[Opaque expression]** `job.released` (`box.ts:L1757`).
14. Closes `server`.
15. Closes `job`.
16. Mutates state: active = null.
17. Closes `job.journal`.
18. **If** `job.discard && job.epitaph !== null`:
   1. Calls `buryJob(runId, job.epitaph)`.
   **Otherwise:**
      1. **If** `job.discard`:
         1. Calls `forgetJob(runId)`.
19. Calls `fs.rmSync(socketOf(runId), { force: true })`.
20. **Runs concurrently**: `lingering`, `job.stayedOn`
21. Calls `flushCompileCache()`.
22. Calls `fs.rmSync(logOf(runId), { force: true })`.
23. Calls `process.exit(0)`.

<details>
<summary>Details & Provenance (`box.ts:L1721-L1770`, status: partial)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/box.ts:1721-1770` (offsets `93553..95295`, hash `8b5d1b26db55`)

</details>

### `join` (function)

- **Author intent (jsdoc):** The job a fresh start runs as: the live or uncollected job with the same key when there is one, else `runId`, claimed for the key so that two starts at once make one job. Null: start `runId`'s owner.
- **Inputs:** `runId: string`, `job: JobKey | null`
- **Contract (declared/inferred):** Returns `string | null`

**Execution sequence:**
1. **Loops (for)** over `; ; `:
   1. Sets `found` to `job && findJob(job)`.
   2. **If** `found`:
      1. Returns `found.runId`.
   3. Calls `writeJob(runId, { s: "live", startedAt: Date.now(), pid: process.pid, boot: bootId(), p…`.
   4. **If** `!job || claimJob(job, runId)`:
      1. Returns `null`.
   5. Calls `forgetJob(runId)`.

<details>
<summary>Details & Provenance (`box.ts:L1777-L1785`, status: explained)</summary>

- Raw return type: `string | null`
- Source span: `packages/vibestack/src/remote/box.ts:1777-1785` (offsets `95514..95885`, hash `0e7d37c3c38e`)

</details>

### `collect` (function)

- **Author intent (jsdoc):** Serves a finished job whose owner has left, from its journal: the client gets what it missed, then says bye (the job is forgotten once no other client that followed it may come back for it) or leaves.
- **Inputs:** `runId: string`, `startedAt: number`, `info: JobInfo`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `journal`: Calls `openJournal(jobDir(runId))`.
2. Sets `heard` to `0`.
3. Sets `finishing` to `false`.
4. Sets `out` to `(line: string) => process.stdout.write(line)`.
5. Calls `process.stdout.on("error", () => process.exit(0))`.
6. Calls `process.stdin.on("end", () => { if (!finishing) process.exit(0); })`.
7. Calls `process.stdin.on("data", lineReader((line) => { let message: ReturnType<typeof decodeTo…`.

<details>
<summary>Details & Provenance (`box.ts:L1792-L1820`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/box.ts:1792-1820` (offsets `96105..97509`, hash `ea9a5875da25`)

</details>

### `relay` (function)

- **Author intent (jsdoc):** `box.ts run <runId> [new [jobKey]]`: what each ssh link runs. Relays bytes between its stdio and the job's owner. `new` starts the job, or joins the live or uncollected job with the same key; a finished job whose owner has left is served from its journal.
- **Inputs:** `requested: string`, `fresh: boolean`, `key: JobKey | null`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `down`: Calls `shuttingDown()`.
2. **If** `down`:
   1. Calls `process.stdout.write(encode({ t: "down", detail: down }), () => process.exit(0))`.
   2. Returns `void`.
3. Sets `found` to `fresh ? join(requested, key) : requested`.
4. Sets `runId` to `found ?? requested`.
5. Stores as `socket`: Awaits `connectTo(socketOf(runId))`.
6. Sets `exited` to `false`.
7. **If** `!socket && found === null`:
   1. Calls `fs.mkdirSync(runsDir(), { recursive: true, mode: 0o700 })`.
   2. Stores as `log`: Calls `fs.openSync(logOf(runId), "a")`.
   3. Sets `compileCache` to `process.env.NODE_COMPILE_CACHE || path.join(ROOT, "node-compile-cache")`.
   4. Sets `owner` to `undefined`.
   5. **Ensures cleanup afterwards** around:
      1. Mutates state: owner = spawn(process.execPath, [import.meta.filename, "own", runId….
      **Always afterwards (finally):**
         1. Calls `fs.closeSync(log)`.
   6. Calls `owner.unref()`.
   7. Calls `owner.on("exit", () => { exited = true; })`.
8. **Loops (for)** over `let deadline = Date.now() + 6…; !socket && !exited && Date.no…; delay = Math.min(100, Math.ro…`:
   1. Awaits `sleep(delay)`.
   2. Mutates state: socket = await connectTo(socketOf(runId)).
9. **If** `!socket && found === null`:
   1. Calls `forgetJob(runId)`.
   2. Calls `process.stderr.write(`the run owner did not start; see ${logOf(runId)}\n`)`.
   3. Calls `process.exit(198)`.
10. **If** `!socket`:
   1. Stores as `state`: Calls `readJob(runId)`.
   2. **If** `state?.s === "finished" && state.info`:
      1. Returns result of: Calls `collect(runId, state.startedAt, state.info)`. *(callee intent: Serves a finished job whose owner has left, from its journal: the client gets what it missed, then says bye (the job is forgotten once no other client that followed it may come back for it) or leaves.)*
   3. Stores as `stopped`: Calls `epitaph(runId)`.
   4. Calls `process.stdout.write(encode(stopped === null ? { t: "gone", why: state ? "restarted" : …`.
   5. Calls `process.exit(0)`.
11. Calls `socket.on("error", () => process.exit(0))`.
12. Calls `socket.on("close", () => process.exit(0))`.
13. Calls `process.stdout.on("error", () => process.exit(0))`.
14. Calls `process.stdin.on("end", () => { socket.destroy(); process.exit(0); })`.
15. Runs process.stdin then applies socket → { end: false }.
16. Runs socket then applies process.stdout.

<details>
<summary>Details & Provenance (`box.ts:L1828-L1875`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/box.ts:1828-1875` (offsets `97787..100062`, hash `02a53555569e`)

</details>

### `answer` (function)

- **Author intent (jsdoc):** Prints what a one-shot command found as one JSON line; a failure is its message and exit 1.
- **Inputs:** `result: Promise<unknown>`
- **Contract (declared/inferred):** Returns `Promise<void>`

**Execution sequence:**
1. Returns result of: Calls `result.then( (value) => { process.stdout.write(JSON.stringify(value) + "\n"); }, (error…`.

<details>
<summary>Details & Provenance (`box.ts:L1878-L1881`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/box.ts:1878-1881` (offsets `100163..100392`, hash `b8588c169ca7`)

</details>

### `unlessDown` (function)

- **Author intent (jsdoc):** A one-shot command that writes what a snapshot or the next run keeps (adopt, seal): refused on a box that is shutting down, where it would be lost at the next resume, so the client wakes the box (or saves later) instead.
- **Inputs:** `work: () => Promise<unknown>`
- **Contract (declared/inferred):** Returns `Promise<void>`

**Execution sequence:**
1. Stores as `down`: Calls `shuttingDown()`.
2. Returns result of: Calls `answer(down ? Promise.reject(new Error(down)) : work())`. *(callee intent: Prints what a one-shot command found as one JSON line; a failure is its message and exit 1.)*

<details>
<summary>Details & Provenance (`box.ts:L1887-L1890`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/box.ts:1887-1890` (offsets `100629..100783`, hash `4cde0e7a4316`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (import.meta.main) { const [command, id, flag, key] = process.argv.slice(2); const named = id !=…` (`box.ts:L1892-L1907`).

<details>
<summary>Details & Provenance (`box.ts:L1892-L1907`, status: opaque)</summary>

- Source span: `packages/vibestack/src/remote/box.ts:1892-1907` (offsets `100785..102048`, hash `d76b358cee9b`)

</details>
