# client.ts

*Source: [packages/vibestack/src/remote/client.ts](../../../../../packages/vibestack/src/remote/client.ts) · TypeScript · rev `b09ea5574944`*

## Types & Contracts

- **`Invocation`** *(interface)* — readonly `argv: readonly string[]`, readonly `script: string | null`, readonly `worktree: Worktree`, readonly `cwd: string`, readonly `env: NodeJS.ProcessEnv` · [client.ts:24–30](../../../../../packages/vibestack/src/remote/client.ts#L24-L30)
- **`BoxInstall`** *(interface)* — What a box holds, keyed by its name: a boat sandbox keeps its disk across a stop, not its address. (`bootstrap?: string`, `agent: string`, `homeFiles: string`) · [client.ts:60](../../../../../packages/vibestack/src/remote/client.ts#L60)
- **`Forwards`** *(class)* — Forwards box ports to this machine. The box side is `localhost`, so sshd reaches a server bound to ::1 or 127.0.0.1. Only dev servers announce their URL: test runs start throwaway servers whose addresses are noise. (readonly `open: Map<number, number>`, readonly `announce: boolean`, `box: Box`) · [client.ts:178–210](../../../../../packages/vibestack/src/remote/client.ts#L178-L210)
- **`Gone`** *(type)* — ------------------------------------------------------------- run (Extract<Link, { t: "gone" }>) · [client.ts:214](../../../../../packages/vibestack/src/remote/client.ts#L214)
- **`Attempt`** *(type)* — How a run ended for this client. `unreachable`: no link ever reached the job, so the box ran nothing for it. `down`: the box answered, but is shutting down and ran nothing for it. `left`: this client left the job, which goes on or still waits for this worktree's files; the same command again picks it up. `gone`: the box no longer has the job. ({ kind: "done"; code: number; facts?: BoxFacts } | { kind: "no-agent" } | { kind: "unreachable"; detail: string } | { kind: "down"; detail: string } | { kind: "left"; message: string } | { kind: "gone"; gone: Gone }) · [client.ts:223–230](../../../../../packages/vibestack/src/remote/client.ts#L223-L230)
- **`Applied`** *(type)* — Contents this machine last received from a box, per path: a file still holding one was not edited here. (Record<string, string>) · [client.ts:324](../../../../../packages/vibestack/src/remote/client.ts#L324)
- **`Sent`** *(interface)* — What a run's result is applied to: the tree this client last sent the box, and the project's output globs. (readonly `tree: string`, readonly `needs: Pick<Requirements, "outputs" | "lazyOutputs">`) · [client.ts:340](../../../../../packages/vibestack/src/remote/client.ts#L340)
- **`Offer`** *(type)* — What the box offers this worktree: the commits `base` and `result` under `ref`, whose difference is the files to bring. (Pick<Extract<FromBox, { t: "result" }>, "base" | "result" | "ref">) · [client.ts:343](../../../../../packages/vibestack/src/remote/client.ts#L343)
- **`Session`** *(interface)* — readonly `worktree: Worktree`, readonly `agent: string`, readonly `box: Box`, readonly `needs: Requirements`, readonly `argv: readonly string[]`, readonly `target: | { readonly start: RunRequest; readonly early: Promise<{ box: Box; ref…`, readonly `snap: Snapshot`, readonly `keepAlive: (box: Box) => Promise<void>`, readonly `recover: (box: Box) => Promise<Box>`, readonly `input: Input | null` · [client.ts:459–475](../../../../../packages/vibestack/src/remote/client.ts#L459-L475)
- **`Input`** *(interface)* — Piped stdin, read once for the whole run so a retried attempt still gets all of it; discarded once the box accepts the run. (readonly `chunks: Buffer[]`, `bufferedBytes: number`, `overflowed: boolean`, `accepted: boolean`, `ended: boolean`, `sink: ((frame: ToBox) => void) | null`) · [client.ts:478](../../../../../packages/vibestack/src/remote/client.ts#L478)
- **`LinkEnd`** *(interface)* — How one ssh link ended: `gone`, `left` and `down` are the box's own last word on it. (readonly `code: number`, readonly `stderr: string`, readonly `gone: Gone | null`, readonly `left: number | null`, readonly `down: string | null`, readonly `sawLine: boolean`) · [client.ts:483](../../../../../packages/vibestack/src/remote/client.ts#L483)
- **`Outage`** *(class)* — How long the box has been out of reach, in awake time, and how often it failed since this machine last woke. (`began: number | null`, `tries: number`, `clocks: { wall: number; awake: number; }`) · [client.ts:522–538](../../../../../packages/vibestack/src/remote/client.ts#L522-L538)
- **`Seeded`** *(interface)* — A box that has finished a run of a repository, and the upstream commits its runs were based on: the box holds those. (readonly `at: string`, readonly `upstreams?: readonly string[]`) · [client.ts:975](../../../../../packages/vibestack/src/remote/client.ts#L975)
- **`NoBox`** *(class)* — Why a question about a worktree's box has no box to ask: the worktree has none yet, or its sandbox is stopped. (extends Error) · [client.ts:1141–1147](../../../../../packages/vibestack/src/remote/client.ts#L1141-L1147)

## Behavior

### `dim(text)`

*Takes `text` (`string`); returns `string`.*

Returns `process.stderr.isTTY ? `\u001b[2m${text}\u001b[0m` : text`.

*Source: [client.ts:33](../../../../../packages/vibestack/src/remote/client.ts#L33)*

### `note(text)`

*Takes `text` (`string`).*

Calls `process.stderr.write(dim(`[remote] ${text}`) + "\n")`.

*Source: [client.ts:34](../../../../../packages/vibestack/src/remote/client.ts#L34)*

### `debug`

VIBESTACK_REMOTE_DEBUG=1 traces frames and phases with milliseconds since start.

*Returns `(text: string) => void`.*

Sets the debug to `process.env.VIBESTACK_REMOTE_DEBUG ? (text: string) => note(`+${Math.round(performa…`.

*Source: [client.ts:36](../../../../../packages/vibestack/src/remote/client.ts#L36)*

### `runEnv(env, needs)`

Environment the run inherits: the project's named variables and terminal hints from the shell, then the values the project sets itself.

*Takes `env` (`NodeJS.ProcessEnv`) and `needs` (`Requirements`); returns `Record<string, string>`.*

- Sets the out to an empty object.
- Walks through each name in `[...needs.envNames, "FORCE_COLOR", "NO_COLOR", "TERM", "CI"…`:
  - Sets the value to the entry for the name in env.
  - If the value is present, updates `out[name] = value`.
- If `process.stdout.isTTY` and the out's force color is missing and the out's no color is missing, updates `out.FORCE_COLOR = "1"`.
- Returns `{ ...out, ...needs.envValues }`.

*Source: [client.ts:39–47](../../../../../packages/vibestack/src/remote/client.ts#L39-L47)*

### `githubToken(origin)`

*Takes `origin` (`string | null`); returns `Promise<string | null>`.*

If the origin is missing or `!/^https:\/\/github\.com\//.test(origin)`, delegates to `Promise.resolve(null)`, then returns `new Promise((resolve) => execFile("gh", ["auth", "token"], { timeout: 10_000 }, (error, s…`.

*Source: [client.ts:49–52](../../../../../packages/vibestack/src/remote/client.ts#L49-L52)*

### `originOf(worktree)`

The repository's origin as https, for the box to fetch from and for keys.

*Takes `worktree` (`Worktree`); returns `string | null`.*

Returns `worktree.origin ? normalizeOrigin(worktree.origin)?.https ?? null : null`.

*Source: [client.ts:55](../../../../../packages/vibestack/src/remote/client.ts#L55)*

### `agentCommand(agent, args)`

*Takes `agent` (`string`) and `args` (`readonly string[]`); returns `string`.*

Returns ``.vibestack/node/bin/node .vibestack/agent/${agent}/${AGENT_ENTRY} ${shellQuote(args)}``.

*Source: [client.ts:62](../../../../../packages/vibestack/src/remote/client.ts#L62)*

### `keptBy(provider, worktree)`

The worktree a box of this provider keeps when it turns out to be a copy of an image; null where no box is one.

*Takes `provider` (`Provider`) and `worktree` (`Worktree`); returns `string | null`.*

Returns `provider.images ? worktree.key : null`.

*Source: [client.ts:65](../../../../../packages/vibestack/src/remote/client.ts#L65)*

### `installAgent(box, machine, force, keep, files?, agent?)`

Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.

*Takes `box` (`Box`), `machine` (`MachineConfig`), `force` (`boolean`), `keep` (`string | null`), optional `files` (`string[]`), and optional `agent` (`string`).*

- Calls `boxHomeFiles(machine)`.
- Calls `digest(homeFiles.map(([file, bytes]) => file + bytes.toString("utf8")).join("\0"))`.
- Calls `digest(`${bootstrapDigest(files)}\0${BOX_NODE}`)`.
- Sets the due to `() => { const known = readState<BoxInstall>("box", digest(box.name)); const bootstr…`.
- Returns if `!due()`.
- Awaits `withLocalLock(`box-${digest(box.name)}`, async () => { const needs = due(); if (!needs)…`.

*Source: [client.ts:73–121](../../../../../packages/vibestack/src/remote/client.ts#L73-L121)*

### `tarFiles(entries)`

A gzipped tar stream of [source file or contents, name-in-archive] pairs, built with the system tar.

*Takes `entries` (`readonly (readonly [string | Buffer, string])[]`); returns `Promise<Buffer>`.*

- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-"))`.
- Calls `path.resolve(staging)`.
- Tries the following:
  - For each `[source, rawName]` in `entries`:
    - Calls `rawName.replaceAll("\\", "/")`.
    - Throws an error (`refusing to pack unsafe path ${JSON.stringify(rawName)}`) if `!safePath(name)`.
    - Calls `path.resolve(resolvedStaging, name)`.
    - Throws an error (`refusing to pack path outside staging: ${JSON.stringify(rawName)}`) if the dest does not start with resolvedStaging + path.sep.
    - Calls `fs.mkdirSync(path.dirname(dest), { recursive: true })`.
    - When the source is a string:
      - Calls `fs.copyFileSync(source, dest)`.
    - Otherwise:
      - Calls `fs.writeFileSync(dest, source, { mode: 0o600 })`.
  If `error (error)` occurs:
    - Calls `fs.rmSync(staging, { recursive: true, force: true })`.
    - Delegates to `Promise.reject(error)`.
- Returns `new Promise((resolve, reject) => { execFile("tar", ["-cz", "-C", staging, "--no-xattrs", …`.

*Source: [client.ts:124–148](../../../../../packages/vibestack/src/remote/client.ts#L124-L148)*

### `listenable(port, host)`

------------------------------------------------------------- ports

*Takes `port` (`number`) and `host` (`string`); returns `Promise<number | null>`.*

Returns `new Promise<number | null>((resolve) => { const server = net.createServer(); server.once(…`.

*Source: [client.ts:152–159](../../../../../packages/vibestack/src/remote/client.ts#L152-L159)*

### `freePort(preferred)`

A port free on both 127.0.0.1 and ::1, so `localhost` cannot reach some other local server.

*Takes `preferred` (`number`); asynchronously returns `Promise<number>`.*

- Sets the both to `async (port: number) => { const v4 = await listenable(port, "127.0.0.1"); return v4…`.
- Walks through each candidate in `[preferred, preferred + 1000, 0, 0, 0].filter((port) => por…`:
  - Awaits `both(candidate)`.
  - Returns the port if the port is set.
- Throws an error (`no free local port for box port ${preferred}`).

*Source: [client.ts:162–172](../../../../../packages/vibestack/src/remote/client.ts#L162-L172)*

### `Forwards.add(remote)`

*Takes `remote` (`number`).*

- Returns if its open already contains the remote.
- Awaits `freePort(remote).catch(() => null)`.
- If the local is not set, delegates to `note(`no free local port for box port ${remote}`)`.
- Sets the spec to ``localhost:${local}:localhost:${remote}``.
- If `!(await sshControl(this.box.ssh, "forward", ["-L", spec]))`, delegates to `note(`could not forward port ${remote}`)`.
- Saves the remote in its open.
- If `this.announce`, calls `note(`http://localhost:${local}${local === remote ? "" : ` (box port ${remote})`}`)`.

*Source: [client.ts:184–192](../../../../../packages/vibestack/src/remote/client.ts#L184-L192)*

### `Forwards.remove(remote)`

*Takes `remote` (`number`).*

Calls `this.open.get(remote)`, returns if the local is missing, removes the remote from its open, and awaits `sshControl(this.box.ssh, "cancel", ["-L", `localhost:${local}:localhost:${remote}`])`.

*Source: [client.ts:193–198](../../../../../packages/vibestack/src/remote/client.ts#L193-L198)*

### `Forwards.reopen(box)`

A new ssh master after a reconnect: forward the same local ports again.

*Takes `box` (`Box`).*

- Updates `this.box = box`.
- For each `[remote, local]` in `[...this.open]`:
  - Sets the spec to ``localhost:${local}:localhost:${remote}``.
  - When `!(await sshControl(box.ssh, "forward", ["-L", spec]))`:
    - Removes the remote from its open.
    - Adds the remote to the this.

*Source: [client.ts:200–208](../../../../../packages/vibestack/src/remote/client.ts#L200-L208)*

### `Forwards.closeAll()`

Runs `[...this.open.keys()].map((port) => this.remove(port))` concurrently.

*Source: [client.ts:209](../../../../../packages/vibestack/src/remote/client.ts#L209)*

### `gitEnv(box)`

*Takes `box` (`Box`); returns `{ GIT_SSH_COMMAND: string; GIT_TERMINAL_PROMPT: string; }`.*

Returns `{ GIT_SSH_COMMAND: gitSshCommand(box.ssh), GIT_TERMINAL_PROMPT: "0" }`.

*Source: [client.ts:232](../../../../../packages/vibestack/src/remote/client.ts#L232)*

### `sleep(ms)`

*Takes `ms` (`number`); returns `Promise<unknown>`.*

Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

*Source: [client.ts:233](../../../../../packages/vibestack/src/remote/client.ts#L233)*

### `retrying(task, deadline)`

Retries a transfer through an outage, every 3 s, until `deadline()`; always at least twice.

*Takes `task` (`() => Promise<T>`) and `deadline` (`() => number`); asynchronously returns `Promise<T>`.*

- For let tries = 1; ; tries++:
  - Tries the following:
    - Delegates to `task()`.
    If `error (error)` occurs:
      - Throws `error` if `PERMANENT.test((error as Error).message)` or the tries is at least 2 and the current time exceeds `deadline()`.
      - Awaits `sleep(3000)`.

*Source: [client.ts:242–251](../../../../../packages/vibestack/src/remote/client.ts#L242-L251)*

### `pushedKey(box, worktree)`

*Takes `box` (`Box`) and `worktree` (`Worktree`).*

Delegates to `digest(`${box.name} ${worktree.repoKey}`)`.

*Source: [client.ts:253](../../../../../packages/vibestack/src/remote/client.ts#L253)*

### `push(box, worktree, sha, ref?)`

Pushes a state under a ref of its own, so concurrent runs never contend for a ref lock.

*Takes `box` (`Box`), `worktree` (`Worktree`), `sha` (`string`), and optional `ref` (`string`); asynchronously returns `Promise<string>`.*

Awaits `git(worktree.path, ["push", "-q", "--no-verify", repoUrl(box.ssh, worktree.repoKey), `+…`, sets the pushed to whether `readState<string[]>("pushed", pushedKey(box, worktree)) ?? []`, calls `writeState("pushed", pushedKey(box, worktree), [...pushed.filter((known) => known !== s…`, and returns the reference.

*Source: [client.ts:256–261](../../../../../packages/vibestack/src/remote/client.ts#L256-L261)*

### `pushEarly(box, worktree, sha, upstream)`

Sends the snapshot while the agent installs, so a box that already has the repository rarely asks for it. One ref per worktree keeps the box's refs bounded; a push that loses a race for it only means the box asks again. Only what this machine knows the box holds is left out, and a push past the history limit waits for the box to ask, which measures it exactly.

*Takes `box` (`Box`), `worktree` (`Worktree`), `sha` (`string`), and `upstream` (`string | null`); asynchronously returns `Promise<{ box: Box; ref: string; } | null>`.*

Sets the pushed to whether `readState<string[]>("pushed", pushedKey(box, worktree)) ?? []`, then returns nothing (`null`) when `pushed.includes(sha)` or `refusesUpload(await uploadBytes(worktree, sha, [...pushed, ...(upstream ? [upstream] : [])]), process.env)`, otherwise returns `{ box, ref: await push(box, worktree, sha, `refs/vs/${worktree.key}/early`) }`.

*Source: [client.ts:270–274](../../../../../packages/vibestack/src/remote/client.ts#L270-L274)*

### `refusesUpload(bytes, env)`

Pure. Whether an upload of `bytes` of history the box lacks is refused: past the limit, and not when the user asked for it.

*Takes `bytes` (`number`) and `env` (`NodeJS.ProcessEnv`); returns `boolean`.*

Returns whether the bytes exceeds the history bytes (`HISTORY_BYTES`) and `!/^(?:1|true|yes)$/.test(env.VSR_UPLOAD_HISTORY ?? "")`.

*Source: [client.ts:280–281](../../../../../packages/vibestack/src/remote/client.ts#L280-L281)*

### `uploadBytes(worktree, sha, held)`

What a push of `sha` takes on disk beyond the commits of `held` this clone has: the history a box holding `held` lacks.

*Takes `worktree` (`Worktree`), `sha` (`string`), and `held` (`readonly string[]`); asynchronously returns `Promise<number>`.*

Sets the types to `held.length ? (await git(worktree.path, ["cat-file", "--batch-check=%(objecttype)"]…`, calls `held.filter((_, i) => types[i] === "commit")`, and delegates to `Number((await git(worktree.path, ["rev-list", "--objects", "--disk-usage", "--stdin"], …`.

*Source: [client.ts:284–288](../../../../../packages/vibestack/src/remote/client.ts#L284-L288)*

### `historyRefusal(box, worktree, sha)`

Why `sha` is not pushed to a box, or null when it may be: the history the box lacks is past the limit, as for a box that could not fetch origin, or one made from an old image whose origin it cannot reach.

*Takes `box` (`Box`), `worktree` (`Worktree`), and `sha` (`string`); asynchronously returns `Promise<string | null>`.*

- Calls `(await git(worktree.path, ["ls-remote", repoUrl(box.ssh, worktree.repoKey)], { env: git…`.
- Awaits `uploadBytes(worktree, sha, theirs)` (What a push of `sha` takes on disk beyond the commits of `held` this clone has: the history a box holding `held` lacks.).
- Returns nothing (`null`) if `!refusesUpload(bytes, process.env)`.
- Sets the mb to `(n: number) => `${(n / 1024 ** 2).toFixed(0)} MB``.
- Awaits `uploadBytes(worktree, `${sha}^`, theirs).catch(() => bytes)`.
- Sets the files to the bytes minus the history.
- Calls `originOf(worktree)` (The repository's origin as https, for the box to fetch from and for keys.).
- Calls `[ files > HISTORY_BYTES / 2 ? `${mb(files)} of this worktree's untracked files${(await …`.
- Returns ``not uploading ${mb(bytes)} to the box, and nothing has run: ${why}. VSR_UPLOAD_HISTORY=1…`.

*Source: [client.ts:294–308](../../../../../packages/vibestack/src/remote/client.ts#L294-L308)*

### `largestUntracked(worktree, sha)`

The top-level directory holding most of what the snapshot `sha` adds to its parent, by bytes; none when it is spread out.

*Takes `worktree` (`Worktree`) and `sha` (`string`); asynchronously returns `Promise<string[]>`.*

- Calls `(await git(worktree.path, ["diff-tree", "-r", "-z", "--no-renames", "--diff-filter=A", …`.
- Sets the entries to an empty list.
- For let i = 0; i + 1 < added.length; i += 2:
  - Appends `{ blob: added[i]!.split(" ")[3]!, dir: added[i + 1]!.split(…` to the entries.
- Returns an empty list if the entries' length is missing.
- Calls `(await git(worktree.path, ["cat-file", "--batch-check=%(objectsize)"], { input: entries…`.
- Sets the by directory to whether `new Map<string, number>()`.
- Calls `entries.forEach((e, i) => byDir.set(e.dir, (byDir.get(e.dir) ?? 0) + Number(sizes[i] ??…`.
- Sets `[dir, size]` to `[...byDir].sort((a, b) => b[1] - a[1])[0]`.
- Returns `size * 2 > [...byDir.values()].reduce((sum, n) => sum + n, 0) ? [dir] : []`.

*Source: [client.ts:311–321](../../../../../packages/vibestack/src/remote/client.ts#L311-L321)*

### `basedOn(worktree, base, tree, needs)`

Whether a result's `base` stands for the files this client sent (`tree`): the same files, plus only outputs of earlier runs that came back here, which the laptop holds though it never sends them. The box builds that base with the same predicates (isOutput, returnsToLaptop). A result on any other base would land the difference between two laptop states as if a command had written it.

*Takes `worktree` (`Worktree`), `base` (`string`), `tree` (`string`), and `needs` (`Sent["needs"]`); asynchronously returns `Promise<boolean>`.*

Awaits `diffTrees(worktree.path, tree, base)`, then delegates to `added.every((file) => file.base === null && isOutput(needs, file.path) && returnsToLapt…`.

*Source: [client.ts:334–337](../../../../../packages/vibestack/src/remote/client.ts#L334-L337)*

### `sharedTips(box, worktree)`

Commits this machine holds that the box holds too: the snapshots it pushed there, what it was last delivered, and HEAD. A fetch offers only their history, so a repository whose other worktrees hold many commits the box never saw still agrees with the box in one round, instead of giving up and fetching nearly all of history.

*Takes `box` (`Box`) and `worktree` (`Worktree`); asynchronously returns `Promise<string[]>`.*

Sets the known to whether `[...(readState<string[]>("pushed", pushedKey(box, worktree)) ?? []).slice(-8), read…`, runs `known.map(async (tip) => tip && (await git(worktree.path, […` concurrently, and delegates to `[...new Set(held.filter((sha): sha is string => Boolean(sha)))].map((sha) => `--negotia…`.

*Source: [client.ts:357–361](../../../../../packages/vibestack/src/remote/client.ts#L357-L361)*

### `fetchAndApply(boxOf, worktree, frame, runId, sent)`

*Takes `boxOf` (`() => Box`), `worktree` (`Worktree`), `frame` (`Offer`), `runId` (`string`), and `sent` (`Sent | null`); asynchronously returns `Promise<boolean>`.*

- Sets the local to ``refs/vibestack-remote/${worktree.key}/${runId}``.
- Sets the until to `Date.now() + 180_000`.
- Awaits `sharedTips(boxOf(), worktree)` (Commits this machine holds that the box holds too: the snapshots it pushed there, what it was last delivered, and HEAD. A fetch offers only their history, so a repository whose other worktrees hold many commits the box never saw still agrees with the box in one round, instead of giving up and fetching nearly all of history.).
- Awaits `retrying(() => git(worktree.path, ["fetch", "-q", "--no-tags", "--no-write-fetch-head",…` (Retries a transfer through an outage, every 3 s, until `deadline()`; always at least twice.).
- Runs with guaranteed cleanup:
  - Returns false if the sent exists and `!(await basedOn(worktree, frame.base, sent.tree, sent.needs))`.
  - Sets the records to whether `{ applied: readState<Applied>("applied", worktree.key) ?? {}, pulled: readState<App…`.
  - Sets `[mine, other]` to `[records.applied, records.pulled]` when the sent exists, otherwise `[records.pulled, records.applied]`.
  - Awaits `applyDelta(worktree.path, frame.base, frame.result, "keep-if-edited", (file, entry) => …`.
  - Walks through each step in the steps:
    - When `!(step.kind !== "write" && step.kind !== "delete")`:
      - Reads `delete other[step.path]`.
      - When it is a write:
        - Updates `mine[step.path] = step.entry.blob`.
      - Otherwise:
        - Reads `delete mine[step.path]`.
  - For each `[kind, record]` in `Object.entries(records)`:
    - Calls `Object.keys(record)`.
    - Walks through each name in `names.slice(0, Math.max(0, names.length - APPLIED_PATHS))`:
      - Reads `delete record[name]`.
    - Calls `writeState(kind, worktree.key, record)`.
  - If the sent exists, calls `writeState("delivered", worktree.key, frame.result)`.
  - Calls `steps.filter((step) => step.kind === "write" || step.kind === "delete")`.
  - If `changed.length`, calls `note(`${changed.length} file${changed.length === 1 ? "" : "s"} updated from the box${ch…`.
  - When `keptContent.size`:
    - Calls `path.join(worktree.gitDir, "vibestack-remote", "kept")`.
    - Calls `path.join(keptRoot, runId)`.
    - For each `[file, body]` in `keptContent`:
      - Calls `fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })`.
      - Calls `fs.writeFileSync(path.join(dir, file), body)`.
    - Sets the cutoff to `Date.now() - 30 * 24 * 60 * 60 * 1000`.
    - Tries the following:
      - Walks through each entry in `fs.readdirSync(keptRoot)`:
        - When the entry is not the run ID:
          - Calls `path.join(keptRoot, entry)`.
          - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
          - If the stat exists and the stat's mtime milliseconds is below the cutoff, calls `fs.rmSync(full, { recursive: true, force: true })`.
      On failure: handles it with ``.
    - Sets the kept to `[...keptContent.keys()]`.
    - Calls `note(`kept your local edits to ${kept.slice(0, 5).join(", ")}${kept.length > 5 ? ` and …`.
  - Returns true.
  Always afterwards: awaits `git(worktree.path, ["update-ref", "-d", local]).catch(() => undefined)`.

*Source: [client.ts:363–413](../../../../../packages/vibestack/src/remote/client.ts#L363-L413)*

### `liveSync(worktree, include, linked, queue, onSnapshot)`

Live sync for dev servers: hands `onSnapshot` the worktree's files again and again while `linked()`, through `queue`, until the returned function is called. Polling is the floor (fseventsd drops events on a loaded Mac); fs.watch only speeds it up.

*Takes `worktree` (`Worktree`), `include` (`readonly string[]`), `linked` (`() => boolean`), `queue` (`(task: () => Promise<void>) => void`), and `onSnapshot` (`(next: Snapshot) => Promise<boolean>`); returns `() => void`.*

- Sets the busy to false.
- Sets the interval to 2000.
- Sets the poller to nothing (`null`).
- Sets the debounce to nothing (`null`).
- Sets the watcher to nothing (`null`).
- Sets the tick to `() => { if (busy || !linked()) return; busy = true; queue(async () => { const start…`.
- Sets the schedule to `() => { poller = setTimeout(() => { tick(); schedule(); }, interval); }`.
- Calls `schedule()`.
- Tries to updates the watcher to `fs.watch(worktree.path, { recursive: true }, (_event, file)…`; if that fails, handles it with ``.
- Closes the watcher.
- If the debounce exists, calls `clearTimeout(debounce)`.
- If the poller exists, calls `clearTimeout(poller)`.

*Source: [client.ts:421–457](../../../../../packages/vibestack/src/remote/client.ts#L421-L457)*

### `feedInput(input, toBox)`

Hands piped stdin to the box: what was read before the run started, then each chunk as it comes.

*Takes `input` (`Input`) and `toBox` (`(frame: ToBox) => void`).*

- Walks through each chunk in the input's chunks:
  - Calls `toBox({ t: "stdin", data: chunk.toString("base64") })`.
- If `input.ended`, calls `toBox({ t: "stdin-end" })`.
- Updates `input.sink = toBox`.
- If the input's ended is missing, calls `process.stdin.resume()`.

*Source: [client.ts:486–491](../../../../../packages/vibestack/src/remote/client.ts#L486-L491)*

### `accepted(input)`

The box has the input sent so far: a retried attempt need not send it again.

*Takes `input` (`Input`).*

Updates `input.accepted = true`, updates `input.chunks.length = 0`, and updates `input.bufferedBytes = 0`.

*Source: [client.ts:494–498](../../../../../packages/vibestack/src/remote/client.ts#L494-L498)*

### `bringBack(boxOf, worktree, frame, runId, sent, label)`

Brings a run's result back, and says why when it did not.

*Takes `boxOf` (`() => Box`), `worktree` (`Worktree`), `frame` (`Offer`), `runId` (`string`), `sent` (`Sent`), and `label` (`string`).*

- Tries the following:
  - Returns if `await fetchAndApply(boxOf, worktree, frame, runId, sent)`.
  - Calls `note(`the files \`${label}\` wrote are not brought back: the box ran it on other files …`.
  If `error (error)` occurs:
    - Calls `note(`the files \`${label}\` wrote could not be brought back (${(error as Error).messag…`.

*Source: [client.ts:501–508](../../../../../packages/vibestack/src/remote/client.ts#L501-L508)*

### `ago(since, now?)`

*Takes `since` (`number`) and optional `now` (`number`); returns `string`.*

Returns ``${Math.max(0, Math.round((now - since) / 60_000))}m``.

*Source: [client.ts:515](../../../../../packages/vibestack/src/remote/client.ts#L515)*

### `awake()`

Time this machine was awake: it stands still while the laptop sleeps, so an outage is never counted through a sleep.

*Returns `number`.*

Delegates to `performance.now()`.

*Source: [client.ts:517](../../../../../packages/vibestack/src/remote/client.ts#L517)*

### `Outage.failed()`

Sets the slept to whether `Date.now() - this.clocks.wall - (awake() - this.clocks.awake)` exceeds `60_000`, updates `this.clocks = { wall: Date.now(), awake: awake() }`, updates `this.tries = slept ? 1 : this.tries + 1`, and updates `this.began ??= awake()`.

*Source: [client.ts:527–532](../../../../../packages/vibestack/src/remote/client.ts#L527-L532)*

### `Outage.over()`

Updates `this.began = null`, then updates `this.tries = 0`.

*Source: [client.ts:534](../../../../../packages/vibestack/src/remote/client.ts#L534)*

### `Outage.lasted(ms)`

*Takes `ms` (`number`); returns `boolean`.*

Returns whether its began is set and `awake()` exceeds `this.began + ms`.

*Source: [client.ts:535](../../../../../packages/vibestack/src/remote/client.ts#L535)*

### `Outage.hopeless()`

*Returns `boolean`.*

Returns whether `this.lasted(GIVE_UP_MS)` and its tries is at least the give up tries (`GIVE_UP_TRIES`).

*Source: [client.ts:536](../../../../../packages/vibestack/src/remote/client.ts#L536)*

### `createOutbox(getLink, input)`

*Takes `getLink` (`() => ChildProcess | null`) and `input` (`Input | null`); returns `{ writeLink: (line: string) => void; toBox(frame: ToBox): void; ack(n: number): void; replay(): void; linkClosed(): void; }`.*

- Sets the entries to an empty list.
- Sets the outbox bytes to 0.
- Sets the link paused to false.
- Sets the stdin backpressured to false.
- Sets the sent n to 0.
- Sets the update stdin flow to `() => { if (!input || input.ended) return; const congested = linkPaused || outboxBy…`.
- Sets the write link to `(line: string) => { const activeLink = getLink(); if (!activeLink || activeLink.std…`.
- **`toBox(frame)`:**
  - If the frame's t is not "stdin", calls `debug(`→ ${frame.t}`)` (VIBESTACK_REMOTE_DEBUG=1 traces frames and phases with milliseconds since start.).
  - Calls `encode(frame, ++sentN)`.
  - Calls `Buffer.byteLength(line)`.
  - Appends `{ n: sentN, line, bytes }` to the entries.
  - Updates `outboxBytes += bytes`.
  - Calls `writeLink(line)`.
  - Calls `updateStdinFlow()`.
- **`ack(n)`:**
  - Updates the entries to `entries.filter((entry) => entry.n > n)`.
  - Updates the outbox bytes to `entries.reduce((sum, entry) => sum + entry.bytes, 0)`.
  - Calls `updateStdinFlow()`.
- **`replay()`:**
  - Walks through each entry in the entries:
    - Calls `writeLink(entry.line)`.
- **`linkClosed()`** — Updates the link paused to false.

*Source: [client.ts:543–592](../../../../../packages/vibestack/src/remote/client.ts#L543-L592)*

### `attempt(worktree, agent, firstBox, needs, argv, target, snap, keepAlive, recover, input)`

One run, over as many ssh links as it takes. Frames to the box are numbered and kept until it acknowledges them; a new link says which box frame it saw last, so nothing is lost or repeated. The run is a job on the box that outlives every link and this client: this side reconnects through any outage, and leaves the job only on a signal or once it has the result.

*Accepts props `worktree`, `agent`, `firstBox`, `needs`, `argv`, `target`, `snap`, `keepAlive`, `recover`, and `input`; asynchronously returns `Promise<Attempt>`.*

- Sets the start to the target when `"start" in target`, otherwise nothing (`null`).
- Sets the tail to the target's tail when `"attach" in target`, otherwise the join tail (`JOIN_TAIL`).
- Calls `randomBytes(8).toString("hex")`.
- Sets the run ID to the target's attach when `"attach" in target`, otherwise ``${Date.now().toString(36)}-${randomBytes(6).t…`.
- Calls `argv.join(" ")`.
- Sets the box to the first box.
- Sets the forwards to whether `new Forwards(box, needs.watch || Boolean(process.env.VIBESTACK_REMOTE_DEBUG))`.
- Sets the ending to `{ record: null, fatal: null, unsent: null, refused: null }`.
- Sets the over to `() => Boolean(ending.record || ending.fatal)`.
- Sets the only heartbeat to false.
- Sets the last tree to the snap's tree.
- Calls `Promise.resolve()`.
- Sets the queue to `(task: () => Promise<void>) => { work = work.then(task).catch((error: unknown) => n…`.
- Sets the seen to 0.
- Sets the welcomed to false.
- Sets the attached to nothing (`null`).
- Sets the trimmed to false.
- Sets the link to nothing (`null`).
- Sets the acked to 0.
- Calls `createOutbox(() => link, input)`.
- Sets `{ writeLink, toBox }` to the sender.
- Sets the bye sent to false.
- Sets the bye to `() => { if (!byeSent) { byeSent = true; toBox({ t: "bye" }); } }`.
- Sets the leaving to nothing (`null`).
- Sets the interrupted to false.
- Sets the interrupt to `() => undefined`.
- Sets the when interrupted to `new Promise<void>((resolve) => { interrupt = () => { interrupted = true; link?.kill…`.
- Sets the outage to `new Outage()`.
- Sets the reconnects to 0.
- Sets the told at to 0.
- Sets the recovered at to 0.
- Sets the on frame to `(frame: FromBox) => { if (frame.t !== "out" && frame.t !== "err") debug(`← ${frame.…`.
- Sets the connect to `() => new Promise<LinkEnd>((resolve) => { const fresh = start && !welcomed ? ` new …`.
- Sets the on signal to `(name: "SIGINT" | "SIGTERM") => { if (leaving) { if (leaving === "cancel" && welcom…`.
- Sets the sigint to `() => onSignal("SIGINT")`.
- Sets the sigterm to `() => onSignal("SIGTERM")`.
- Calls `process.on("SIGINT", sigint)`.
- Calls `process.on("SIGTERM", sigterm)`.
- Calls `process.on("SIGHUP", sigterm)`.
- Calls `setInterval(() => { void keepAlive(box).catch(() => undefined); }, 60_000)`.
- Sets the stop sync to `needs.watch ? liveSync(worktree, needs.include, () => link !== null, queue, async (…`.
- Sets the outcome to `{ kind: "unreachable", detail: STDIN_OVERFLOW }` when `input?.overflowed`, otherwise nothing (`null`).
- When the outcome is missing:
  - If the start exists, calls `toBox({ t: "start", run: start.start })`.
  - If the input exists, calls `feedInput(input, toBox)` (Hands piped stdin to the box: what was read before the run started, then each chunk as it comes.).
- While the outcome is missing:
  - Sets the end to nothing (`null`) when the interrupted exists, otherwise `await Promise.race([connect(), whenInterrupted.then(() => null…`.
  - When `ending.refused`:
    - Updates the outcome to `{ kind: "left", message: ending.refused }`.
    - Exits the loop.
  - If `over()` and the interrupted exists or `end?.gone` or the leaving is "detach" or the bye sent exists and the end's code is 0, exits the loop.
  - When `ending.unsent`:
    - Updates the outcome to `{ kind: "left", message: `could not send this worktree's fi…`.
    - Exits the loop.
  - When the end exists and the end's left is set:
    - Calls `note(`left run ${runId}: \`${label}\` keeps running on the box for ${end.left} other cl…`.
    - Updates the outcome to `{ kind: "done", code: 130 }`.
    - Exits the loop.
  - When the leaving is "detach":
    - Sets the warning to `onlyHeartbeat ? " The box cannot keep itself on and may stop at its idle limit befo…`.
    - Updates the outcome to `{ kind: "left", message: `detached: \`${label}\` keeps runn…`.
    - Exits the loop.
  - When the leaving is "cancel" and the interrupted exists or the welcomed is missing or `end?.gone` or `end?.down`:
    - Updates the outcome to `{ kind: "done", code: 130 }`.
    - Exits the loop.
  - When the end exists:
    - When `end.down`:
      - Updates the outcome to `{ kind: "down", detail: end.down }`.
      - Exits the loop.
    - When `end.gone`:
      - Updates the outcome to `{ kind: "gone", gone: end.gone }`.
      - Exits the loop.
    - When the welcomed is missing and the end's code is 199 and the end's saw line is missing:
      - Updates the outcome to `{ kind: "no-agent" }`.
      - Exits the loop.
    - Sets the detail to whether `end.stderr.trim().split("\n").at(-1)` or ``ssh exited ${end.code}``.
    - Calls `outage.failed()`.
    - When the welcomed is missing and `outage.lasted(20_000)`:
      - Updates the outcome to `{ kind: "unreachable", detail }`.
      - Exits the loop.
    - When the welcomed exists and `!over()` and the only heartbeat is missing and `outage.hopeless()`:
      - Updates the outcome to `{ kind: "left", message: `detached: could not reach the box…`.
      - Exits the loop.
    - If `over()` and `outage.lasted(60_000)`, exits the loop.
    - When `over()`:
      - Calls `debug("the link closed before bye; reconnecting to release the run")` (VIBESTACK_REMOTE_DEBUG=1 traces frames and phases with milliseconds since start.).
    - Otherwise:
      - When the reconnects is 0:
        - Calls `note(welcomed ? `connection to the box dropped (${detail}); \`${label}\` keeps running …`.
        - Updates the told at to `Date.now()`.
      - Otherwise:
        - When the current time minus the told at is at least `5 * 60_000`:
          - Calls `note(`still disconnected after ${outage.length}; nothing is lost`)`.
          - Updates the told at to `Date.now()`.
    - Races `[sleep(Math.min(10_000, 1000 * 2 ** reconnects++)), whenInt…` and takes whichever finishes first.
    - When the end's saw line is missing and the interrupted is missing and the current time minus the recovered at exceeds `60_000`:
      - Updates the recovered at to `Date.now()`.
      - Updates the box to `await Promise.race([recover(box).catch(() => box), whenInte…`.
      - Updates `forwards.box = box`.
- When the input exists:
  - Updates `input.sink = null`.
  - If the input's accepted is missing and the input's ended is missing and the input's buffered bytes is at least the maximum pre welcome stdin bytes (`MAX_PRE_WELCOME_STDIN_BYTES`), calls `process.stdin.pause()`.
- Calls `stopSync()`.
- For each `[sig, fn]` in `[["SIGINT", sigint], ["SIGTERM", sigterm], ["SIGHUP", sigte…`:
  - Calls `process.off(sig, fn)`.
- Reads `work`.
- Calls `clearInterval(heartbeat)`.
- Awaits `forwards.closeAll()`.
- Returns the outcome if the outcome exists.
- Sets `{ record, fatal }` to the ending.
- When the record exists:
  - Awaits `appendRun(record, box, worktree)`.
  - Calls `explain(record)`.
  - Returns `{ kind: "done", code: record.exitCode, ...(record.facts ? { facts: record.facts } : {}) }`.
- Calls `note(`box error: ${fatal}`)`.
- Returns `{ kind: "done", code: 1 }`.

*Source: [client.ts:601–875](../../../../../packages/vibestack/src/remote/client.ts#L601-L875)*

### `appendRun(record, box, worktree)`

*Takes `record` (`RunRecord`), `box` (`Box`), and `worktree` (`Worktree`).*

Calls `path.join(ensureDir(cacheDir()), "runs.jsonl")`, then awaits `appendJsonlRotated(file, { ...record, box: box.name, repo: worktree.repoKey }, path.joi…`.

*Source: [client.ts:877–880](../../../../../packages/vibestack/src/remote/client.ts#L877-L880)*

### `explain(record)`

*Takes `record` (`RunRecord`).*

- When the record's outcome is "oom":
  - Sets the command to `record.script ?? record.argv.join(" ")`.
  - Sets the key to ``remote.${record.script ? `commands.${record.script}.` : ""}memoryGb``.
  - Calls `note(`${oomAdvice({ command, cause: record.oomCause, limitBytes: record.limitBytes, req…`.
- If the record's waited milliseconds exceeds 5000, calls `note(`waited ${(record.waitedMs / 1000).toFixed(0)}s for memory on the box`)`.

*Source: [client.ts:882–889](../../../../../packages/vibestack/src/remote/client.ts#L882-L889)*

### `indexFileOf(worktree)`

*Takes `worktree` (`Worktree`).*

Delegates to `path.join(worktree.gitDir, "vibestack-remote.index")`.

*Source: [client.ts:891](../../../../../packages/vibestack/src/remote/client.ts#L891)*

### `boxContext(worktree)`

*Takes `worktree` (`Worktree`); returns `{ provider: Provider; want: BoxWant; machine: MachineConfig; }`.*

- Calls `loadMachine()`.
- Calls `readMarker(worktree)`.
- Calls `providerFor(machine, marker)`.
- Sets the want to `{ worktree, ...boxRequirements(readProjectLayers(worktree)), pinned: marker?.box ??…`.
- Returns `provider`, `want`, and `machine`.

*Source: [client.ts:893–899](../../../../../packages/vibestack/src/remote/client.ts#L893-L899)*

### `acquireBox(worktree)`

Resolves the box this worktree runs on, sized for the project's largest remote command: a worktree keeps one box, so sizing it for whichever command happened to run first would leave later, larger ones without room.

*Takes `worktree` (`Worktree`); asynchronously returns `Promise<{ box: Box; provider: Provider; want: BoxWant; machine: MachineConfig; }>`.*

Calls `boxContext(worktree)`, then returns `{ box: await provider.acquire(want), provider, want, machine }`.

*Source: [client.ts:906–909](../../../../../packages/vibestack/src/remote/client.ts#L906-L909)*

### `exists(root, file)`

*Takes `root` (`string`) and `file` (`string`).*

Delegates to `fs.existsSync(path.join(root, file))`.

*Source: [client.ts:911](../../../../../packages/vibestack/src/remote/client.ts#L911)*

### `readText(file)`

*Takes `file` (`string`).*

- Tries to delegates to `fs.readFileSync(file, "utf8")`; if that fails, returns "".

*Source: [client.ts:912](../../../../../packages/vibestack/src/remote/client.ts#L912)*

### `remoteNeedsChromium(root)`

*Takes `root` (`string`); returns `boolean`.*

- Calls `readText(path.join(root, "vibestack.json"))`.
- Returns true if the raw is missing.
- Sets the config to nothing (`undefined`).
- Tries the following:
  - Calls `JSON.parse(raw)`.
  - Returns true if the parsed is missing or the parsed is not an object or `Array.isArray(parsed)`.
  - Updates the config to whether `parsed as Record<string, unknown>`.
  On failure:
    - Returns true.
- Sets the stages to the config's stages.
- Sets the defaults to the config's defaults.
- Sets the default stages to `defaults?.stages`.
- Returns false if the stages' explore is "skip" or the default stages' explore is "skip".
- Sets the explore to the config's explore.
- Returns true if `explore?.command` or `explore?.url`.
- Sets the language to the defaults' language when `typeof defaults?.lang` is "string", otherwise nothing (`undefined`).
- Sets the non web langs to `new Set(["rust", "python", "solidity", "solana", "swift", "kotlin", "specs-only"])`.
- When the language exists and the non web langs already contains the language:
  - Sets the owners to whether `(config.spec as Record<string, unknown> | undefined)?.owners ?? {}`.
  - Delegates to `Object.values(owners).some((entry) => { if (!entry || typeof entry !== "object") return…`.
- Returns true.

*Source: [client.ts:920–952](../../../../../packages/vibestack/src/remote/client.ts#L920-L952)*

### `defaultProvision(root)`

Provisioning for a project that names none. A project on vibestack, and vibestack's own checkout, run `doctor --install`, which installs every tool `pnpm check` runs through vibestack's own Playwright and Quint. Non-Node repos with `vibestack.json` or `spec/` use global `vibestack doctor --install` instead of pnpm. Any other project gets Playwright's Chromium when its root declares Playwright and explore is not skipped, and Quint's evaluator where its lockfile has Quint.

*Takes `root` (`string`); returns `string[]`.*

- Calls `exists(root, "package.json")`.
- Sets the manifest to whether `hasPkg ? JSON.parse(readText(path.join(root, "package.json")) || "{}") as Record` is below `st…`.
- Sets the declares to `(name: string) => ["dependencies", "devDependencies"].some((field) => manifest[fiel…`.
- Returns `["node packages/vibestack/src/spec.ts doctor --install"]` if `exists(root, "packages/vibestack/src/spec.ts")`.
- Returns `["pnpm exec vibestack doctor --install"]` if `declares("vibestack")`.
- Returns `["vibestack doctor --install"]` when the has package is missing and `exists(root, "vibestack.json")` or `exists(root, "spec")`, otherwise returns whether `[ ...((declares("playwright") || declares("@playwright/test")) && remoteNeedsChromium(roo…`.

*Source: [client.ts:961–972](../../../../../packages/vibestack/src/remote/client.ts#L961-L972)*

### `upstreamOf(worktree)`

The newest commit of HEAD's history that origin has, as far as this clone's remote-tracking branches say; null when they say nothing. A box fetches it, and everything before it, from origin itself.

*Takes `worktree` (`Worktree`); asynchronously returns `Promise<string | null>`.*

Awaits `git(worktree.path, ["rev-list", "--boundary", "HEAD", "--not", "--remotes=origin"]).the…`, returns nothing (`null`) if the listed is not set, and returns `(await git(worktree.path, ["rev-parse", "--verify", "-q", "HEAD"]).then((out) => out.toSt…` when the listed is "", otherwise returns `listed.split("\n").find((line) => line.startsWith("-"))?.slice(1) ?? null`.

*Source: [client.ts:981–986](../../../../../packages/vibestack/src/remote/client.ts#L981-L986)*

### `noteSubmodules(worktree)`

Says which submodules hold changes the box will not see: it checks out their committed state.

*Takes `worktree` (`Worktree`).*

- Returns if `!exists(worktree.path, ".gitmodules")`.
- Calls `(await git(worktree.path, ["submodule", "status"])).toString().split("\n").flatMap((lin…`.
- Returns if the paths' length is missing.
- Calls `(await git(worktree.path, ["diff", "--name-only", "--ignore-submodules=none", "HEAD", "…`.
- If the changed exists, calls `note(`uncommitted changes in ${changed.split("\n").join(", ")} are not sent to the box`)`.

*Source: [client.ts:989–996](../../../../../packages/vibestack/src/remote/client.ts#L989-L996)*

### `sweepLater()`

`gc --stopped` in a process of its own, at most every six hours: deleting long-stopped sandboxes is no command's to wait on.

Returns if `Date.now() - (readState<{ at?: number }>("sweep", "boat")?.at ?? 0) < SWEEP_EVERY_MS`, calls `writeState("sweep", "boat", { at: Date.now() })`, calls `path.join(import.meta.dirname, import.meta.filename.endsWith(".js") ? "cli.js" : "cli.t…`, and calls `spawn(process.execPath, [cli, "gc", "--stopped"], { detached: true, stdio: "ignore" }).…`.

*Source: [client.ts:1001–1006](../../../../../packages/vibestack/src/remote/client.ts#L1001-L1006)*

### `runRemote(inv)`

*Takes `inv` (`Invocation`); asynchronously returns `Promise<number>`.*

- Calls `readProjectLayers(inv.worktree, defaultProvision)`.
- Calls `requirementsFor(layers, inv.script)`.
- Calls `indexFileOf(inv.worktree)`.
- Runs `snapshot({ worktree: inv.worktree.path, indexFile }, { incl…` and `acquireBox(inv.worktree).then((value) => ({ ok: true as con…` and `upstreamOf(inv.worktree)` and `noteSubmodules(inv.worktree).catch(() => undefined)` concurrently.
- Calls `debug(`snapshot ${snap.commit.slice(0, 8)}, box ${acquired.ok ? acquired.value.box.name…` (VIBESTACK_REMOTE_DEBUG=1 traces frames and phases with milliseconds since start.).
- If `snap.skipped.length`, calls `note(`not sent (over 50 MB): ${snap.skipped.join(", ")}`)`.
- If the acquired's ok is missing, delegates to `unavailable(inv, acquired.error.message)`.
- Sets `{ box }` to the acquired's value.
- Sets `{ provider, want, machine }` to the acquired's value.
- Calls `digest(`${box.name} ${inv.worktree.repoKey}`)`.
- Calls `readState<Seeded>("seeded", seededKey)`.
- Calls `agentFiles()`.
- Calls `agentDigest(files)`.
- Sets the early to whether the seeded exists and `(upstream` is `null || seeded.upstreams?.includes(upstream)) ? pushEarly(b…`.
- Reads `void provider.keepAlive(box, want).catch(() => undefined)`.
- Tries the following:
  - Awaits `installAgent(box, machine, false, keptBy(provider, inv.worktree), files, agent)` (Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.).
  On failure:
    - Updates the box to `await provider.recover(want, box).catch(() => box)`.
    - Tries to await `installAgent(box, machine, true, keptBy(provider, inv.worktree), files, agent)` (Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.); if that fails, delegates to `unavailable(inv, (retryError as Error).message)`.
- Calls `debug("agent ready")` (VIBESTACK_REMOTE_DEBUG=1 traces frames and phases with milliseconds since start.).
- Sets the input to nothing (`null`) when `process.stdin.isTTY`, otherwise `{ chunks: [], bufferedBytes: 0, overflowed: false, acc…`.
- When the input exists:
  - Calls `process.stdin.on("data", (chunk: Buffer) => { if (input.sink) { if (!input.accepted && …`.
  - Calls `process.stdin.once("end", () => { input.ended = true; input.sink?.({ t: "stdin-end" });…`.
- Calls `runEnv(inv.env, needs)` (Environment the run inherits: the project's named variables and terminal hints from the shell, then the values the project sets itself.).
- Sets the request to `{ agent, repoKey: inv.worktree.repoKey, key: inv.worktree.key, worktree: inv.worktr…`.
- Runs with guaranteed cleanup:
  - Sets the tried to whether `new Set<Attempt["kind"]>()`.
  - For ; ; :
    - Awaits `attempt({ worktree: inv.worktree, agent, box, needs, argv: inv.argv, target: { start: r…` (One run, over as many ssh links as it takes. Frames to the box are numbered and kept until it acknowledges them; a new link says which box frame it saw last, so nothing is lost or repeated. The run is a job on the box that outlives every link and this client: this side reconnects through any outage, and leaves the job only on a signal or once it has the result.).
    - When the result is a done:
      - Calls `writeState("seeded", seededKey, { at: new Date().toISOString(), upstreams: [...(seeded?…`.
      - Tries the following:
        - If the result's code is 0 and `result.facts`, calls `afterRun({ provider, worktree: inv.worktree, facts: result.facts, say: note })`.
        - If `loadMachine().providers[provider.name]?.kind` is "boat", calls `sweepLater()` (`gc --stopped` in a process of its own, at most every six hours: deleting long-stopped sandboxes is no command's to wait on.).
        If `error (error)` occurs:
          - Calls `note(`the repository's image was not checked: ${(error as Error).message.split("\n")[0]…`.
      - Returns the result's code.
    - If the result is an unreachable, delegates to `unavailable(inv, result.detail)`.
    - If the result is a left or the result is a gone, delegates to `leave(result)` (A run this client left, or the box lost: the code says "run the same command again".).
    - If the tried already contains the result's kind, delegates to `unavailable(inv, result.kind === "down" ? result.detail : "the box agent did not start")`.
    - If `input?.overflowed` and the input's accepted is missing, delegates to `unavailable(inv, STDIN_OVERFLOW)`.
    - Adds the result's kind to the tried.
    - Tries the following:
      - If the result is a down, updates the box to `await wake(provider, want, box, result.detail)`.
      - Awaits `installAgent(box, machine, result.kind === "no-agent", keptBy(provider, inv.worktree), …` (Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.).
      If `error (error)` occurs:
        - If the result is a down, delegates to `unavailable(inv, (error as Error).message)`.
        - Calls `note((error as Error).message)`.
  Always afterwards:
    - When the input exists:
      - Calls `process.stdin.removeAllListeners("data")`.
      - Calls `process.stdin.pause()`.

*Source: [client.ts:1008–1106](../../../../../packages/vibestack/src/remote/client.ts#L1008-L1106)*

### `leave(result)`

A run this client left, or the box lost: the code says "run the same command again".

*Takes `result` (`Extract<Attempt, { kind: "left" | "gone" }>`); returns `number`.*

- When the result is a left:
  - Calls `note(result.message)`.
- Otherwise:
  - Sets `{ gone }` to the result.
  - Sets the why to the gone's detail when the gone's why is "stopped", otherwise whether the gone's why is `"restarted" ? "it restarted und…`.
  - Calls `note(`the box no longer has this run (${why}); run the command again`)`.
- Returns the exit unavailable (`EXIT_UNAVAILABLE`).

*Source: [client.ts:1109–1117](../../../../../packages/vibestack/src/remote/client.ts#L1109-L1117)*

### `wake(provider, want, box, detail)`

The box said it is shutting down: a stopped sandbox answers ssh for minutes, over the connection this client held open and over a new one. Drops that connection and has the provider bring the box back.

*Takes `provider` (`Provider`), `want` (`BoxWant`), `box` (`Box`), and `detail` (`string`); asynchronously returns `Promise<Box>`.*

Calls `note(`${detail}; waking it and starting over`)`, then delegates to `provider.recover(want, box)`.

*Source: [client.ts:1123–1126](../../../../../packages/vibestack/src/remote/client.ts#L1123-L1126)*

### `cwdOf(inv)`

*Takes `inv` (`Invocation`).*

Delegates to `path.relative(inv.worktree.path, inv.cwd).split(path.sep).join("/")`.

*Source: [client.ts:1128](../../../../../packages/vibestack/src/remote/client.ts#L1128)*

### `jobKey(inv, snap, env)`

Pure. The job a run is: the same worktree, directory, command, script, files and environment make the same job. The files are the snapshot's tree, not its commit, so a `git commit` of them between two runs keeps the job.

*Takes `inv` (`Invocation`), `snap` (`Pick<Snapshot, "tree">`), and `env` (`Readonly<Record<string, string>>`); returns `JobKey`.*

Calls `digest(JSON.stringify([inv.worktree.key, cwdOf(inv), inv.argv, inv.script, snap.tree, O…`, throws an error (`not a job key: ${key}`) if `!isJobKey(key)`, and returns the key.

*Source: [client.ts:1134–1138](../../../../../packages/vibestack/src/remote/client.ts#L1134-L1138)*

### `existingBox(worktree, resume)`

The box this worktree already has, for a question about its runs or files. Never creates a sandbox, and resumes a stopped one only when `resume`: otherwise it throws NoBox, which is the answer.

*Takes `worktree` (`Worktree`) and `resume` (`boolean`); asynchronously returns `Promise<{ box: Box; provider: Provider; want: BoxWant; machine: MachineConfig; }>`.*

Calls `boxContext(worktree)`, awaits `provider.existing(want, resume)`, throws `NoBox` if the found is not a box, and returns `{ box: found.box, provider, want, machine }`.

*Source: [client.ts:1153–1158](../../../../../packages/vibestack/src/remote/client.ts#L1153-L1158)*

### `onBox(worktree, args, options?)`

Runs `box.ts <args>` on the box this worktree already has, installing the agent first when the box lacks this version. `args` may be made from the box, which a command that names it needs.

*Takes `worktree` (`Worktree`), `args` (`readonly string[] | ((box: Box) => readonly string[])`), and optional `options` (`{ resume?: boolean; input?: string; timeoutMs?: number }`); asynchronously returns `Promise<{ stdout: any; box: Box; provider: Provider; want: BoxWant; machine: MachineConfig; }>`.*

- Awaits `existingBox(worktree, options.resume ?? false)` (The box this worktree already has, for a question about its runs or files. Never creates a sandbox, and resumes a stopped one only when `resume`: otherwise it throws NoBox, which is the answer.).
- Calls `agentFiles()`.
- Calls `agentDigest(files)`.
- Sets the run once to `() => sshRun(found.box.ssh, agentCommand(agent, typeof args === "function" ? args(f…`.
- Awaits `installAgent(found.box, found.machine, false, keptBy(found.provider, worktree), files, …` (Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.).
- Awaits `runOnce()`.
- When the result's code is not 0 and the result's code is 127 or `/No such file or directory|Cannot find module|MODULE_NOT_FOUND/.test(result.stderr)`:
  - Awaits `installAgent(found.box, found.machine, true, keptBy(found.provider, worktree), files, a…` (Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.).
  - Updates the result to `await runOnce()`.
- Throws an error if the result's code is not 0.
- Returns `{ ...found, stdout: result.stdout.toString() }`.

*Source: [client.ts:1164–1177](../../../../../packages/vibestack/src/remote/client.ts#L1164-L1177)*

### `isJobListing(value)`

*Takes `value`; returns `boolean`.*

Returns whether the value is an object and the value is set and `typeof (value as JobListing).runId` is `"st…`.

*Source: [client.ts:1179–1181](../../../../../packages/vibestack/src/remote/client.ts#L1179-L1181)*

### `boxJobs(worktree, resume?)`

This worktree's jobs on its box: the live ones and the finished ones no client collected, oldest first. `resume`: wake a stopped sandbox to ask.

*Takes `worktree` (`Worktree`) and optional `resume` (`boolean`); asynchronously returns `Promise<JobListing[]>`.*

Calls `JSON.parse((await onBox(worktree, ["jobs", worktree.key], { resume })).stdout)`, throws an error ("the box listed its jobs in a form this client does not read") if `!Array.isArray(listed)` or `!listed.every(isJobListing)`, and returns the listed.

*Source: [client.ts:1184–1188](../../../../../packages/vibestack/src/remote/client.ts#L1184-L1188)*

### `cancelJob(worktree, runId)`

Stops a job on this worktree's box, or forgets a finished one; false when the box has no such job.

*Takes `worktree` (`Worktree`) and `runId` (`string`); asynchronously returns `Promise<boolean>`.*

Returns `(JSON.parse((await onBox(worktree, ["cancel", runId])).stdout) as { stopped?: unknown }).…`.

*Source: [client.ts:1191–1193](../../../../../packages/vibestack/src/remote/client.ts#L1191-L1193)*

### `sealBox(worktree)`

Settles this worktree's box for a snapshot (`box.ts seal`): what the snapshot will hold, or how many runs keep the box from being saved now. Resumes a stopped sandbox, and never creates one: an image is of a box that ran.

*Takes `worktree` (`Worktree`); asynchronously returns `Promise<{ box: Box; sealed: Sealed; }>`.*

- Calls `requirementsFor(readProjectLayers(worktree), null)`.
- Awaits `onBox(worktree, (target) => ["seal", target.name, worktree.repoKey, worktree.key, node,…` (Runs `box.ts <args>` on the box this worktree already has, installing the agent first when the box lacks this version. `args` may be made from the box, which a command that names it needs.).
- Calls `JSON.parse(stdout)`.
- Throws an error ("the box sealed itself in a form this client does not read") if `!isSealed(sealed)`.
- Returns `box` and `sealed`.

*Source: [client.ts:1199–1205](../../../../../packages/vibestack/src/remote/client.ts#L1199-L1205)*

### `attachJob(worktree, job, tail)`

`vibestack-remote attach`: follows a job to its end as the command that started it would, exit code included. Its files come back when this worktree still has the files the job runs on.

*Takes `worktree` (`Worktree`), `job` (`JobListing`), and `tail` (`number | undefined`); asynchronously returns `Promise<number>`.*

- Calls `requirementsFor(readProjectLayers(worktree), job.script)`.
- Runs `snapshot({ worktree: worktree.path, indexFile: indexFileOf(…` and `existingBox(worktree, true)` concurrently.
- Sets `{ box }` to the acquired.
- Sets `{ provider, want, machine }` to the acquired.
- Awaits `installAgent(box, machine, false, keptBy(provider, worktree))` (Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.).
- Sets the follow to `() => attempt({ worktree, agent: agentDigest(agentFiles()), box, needs, argv: job.a…`.
- Awaits `follow()`.
- Sets the tried to whether `new Set<Attempt["kind"]>()`.
- While the result is a down or the result is a no-agent and `!…`:
  - Adds the result's kind to the tried.
  - If the result is a down, updates the box to `await wake(provider, want, box, result.detail)`.
  - Awaits `installAgent(box, machine, result.kind === "no-agent", keptBy(provider, worktree))` (Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.).
  - Updates the result to `await follow()`.
- Returns the result's code if the result is a done.
- If the result is a left or the result is a gone, delegates to `leave(result)` (A run this client left, or the box lost: the code says "run the same command again".).
- Calls `note(result.kind === "no-agent" ? "the box agent did not start" : `could not reach the …`.
- Returns the exit unavailable (`EXIT_UNAVAILABLE`).

*Source: [client.ts:1211–1237](../../../../../packages/vibestack/src/remote/client.ts#L1211-L1237)*

### `isOffer(value)`

*Takes `value`; returns `boolean`.*

Returns whether the value is an object and the value is set and `(["base", "result", "ref"] as const).every…`.

*Source: [client.ts:1239–1240](../../../../../packages/vibestack/src/remote/client.ts#L1239-L1240)*

### `pullOutputs(worktree, globs)`

`vsr pull [glob...]`: brings back the lazy outputs this worktree's box holds now, all of them or the ones the globs match, resuming a stopped sandbox for it. A file edited here keeps this machine's version.

*Takes `worktree` (`Worktree`) and `globs` (`readonly string[]`); asynchronously returns `Promise<number>`.*

- Calls `requirementsFor(readProjectLayers(worktree), null)`.
- Awaits `onBox(worktree, ["pull", worktree.repoKey, worktree.key], { resume: true, input: JSON.s…` (Runs `box.ts <args>` on the box this worktree already has, installing the agent first when the box lacks this version. `args` may be made from the box, which a command that names it needs.).
- Calls `JSON.parse(stdout)`.
- When `!isOffer(offer)`:
  - Calls `note(`nothing on the box matches${globs.length ? ` ${globs.join(" ")} among` : ""} the …`.
  - Returns 1.
- Calls `note(`pulling ${offer.files} file${offer.files === 1 ? "" : "s"} (${(offer.bytes / 1024…`.
- Awaits `fetchAndApply(() => box, worktree, offer, `pull-${Date.now().toString(36)}`, null)`.
- Returns 0.

*Source: [client.ts:1246–1257](../../../../../packages/vibestack/src/remote/client.ts#L1246-L1257)*

### `unavailable(inv, why)`

*Takes `inv` (`Invocation`) and `why` (`string`); asynchronously returns `Promise<number>`.*

- Calls `loadMachine()`.
- When the machine's on unavailable is "local":
  - Calls `note(`no box available (${why}); running locally`)`.
  - Delegates to `runLocal(inv.argv, inv.cwd)`.
- Calls `note(`no box available: ${why}`)`.
- Calls `note("wait a minute and retry once; `vibestack-remote doctor` says what is wrong if it …`.
- Returns the exit unavailable (`EXIT_UNAVAILABLE`).

*Source: [client.ts:1259–1268](../../../../../packages/vibestack/src/remote/client.ts#L1259-L1268)*
