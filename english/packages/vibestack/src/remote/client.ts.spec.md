# client.ts

*Source: [packages/vibestack/src/remote/client.ts](../../../../../packages/vibestack/src/remote/client.ts) · TypeScript · rev `b09ea5574944`*

## Data Shapes & Contracts

### `Invocation` *(Data Shape)* · [client.ts:24–30](../../../../../packages/vibestack/src/remote/client.ts#L24-L30)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **argv** | list of text | required, read-only |
| **script** | text or none | required, read-only |
| **worktree** | `Worktree` | required, read-only |
| **cwd** | text | required, read-only |
| **env** | `NodeJS.ProcessEnv` | required, read-only |

### `BoxInstall` *(Data Shape)* · [client.ts:60](../../../../../packages/vibestack/src/remote/client.ts#L60)

What a box holds, keyed by its name: a boat sandbox keeps its disk across a stop, not its address.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **bootstrap** | text | optional |
| **agent** | text | required |
| **homeFiles** | text | required |

### `Forwards` *(Class)* · [client.ts:178–210](../../../../../packages/vibestack/src/remote/client.ts#L178-L210)

Forwards box ports to this machine. The box side is `localhost`, so sshd reaches a server bound to ::1 or 127.0.0.1. Only dev servers announce their URL: test runs start throwaway servers whose addresses are noise.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **open** | map from number to number | required, read-only |
| **announce** | yes/no flag | required, read-only |
| **box** | `Box` | required |

### `Sent` *(Data Shape)* · [client.ts:340](../../../../../packages/vibestack/src/remote/client.ts#L340)

What a run's result is applied to: the tree this client last sent the box, and the project's output globs.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **tree** | text | required, read-only |
| **needs** | `Pick<Requirements, "outputs"` or `"lazyOutputs">` | required, read-only |

### `Session` *(Data Shape)* · [client.ts:459–475](../../../../../packages/vibestack/src/remote/client.ts#L459-L475)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **worktree** | `Worktree` | required, read-only |
| **agent** | text | required, read-only |
| **box** | `Box` | required, read-only |
| **needs** | `Requirements` | required, read-only |
| **argv** | list of text | required, read-only |
| **target** | `\| { readonly start: RunRequest; readonly early: Promise<{ box: Box; ref…` | required, read-only |
| **snap** | `Snapshot` | required, read-only |
| **keepAlive** | function returning async completion | required, read-only |
| **recover** | function returning async `Box` | required, read-only |
| **input** | `Input` or none | required, read-only |

### `Input` *(Data Shape)* · [client.ts:478](../../../../../packages/vibestack/src/remote/client.ts#L478)

Piped stdin, read once for the whole run so a retried attempt still gets all of it; discarded once the box accepts the run.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **chunks** | list of `Buffer` | required, read-only |
| **bufferedBytes** | number | required |
| **overflowed** | yes/no flag | required |
| **accepted** | yes/no flag | required |
| **ended** | yes/no flag | required |
| **sink** | function returning `void)` or none | required |

### `LinkEnd` *(Data Shape)* · [client.ts:483](../../../../../packages/vibestack/src/remote/client.ts#L483)

How one ssh link ended: `gone`, `left` and `down` are the box's own last word on it.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **code** | number | required, read-only |
| **stderr** | text | required, read-only |
| **gone** | `Gone` or none | required, read-only |
| **left** | number or none | required, read-only |
| **down** | text or none | required, read-only |
| **sawLine** | yes/no flag | required, read-only |

### `Outage` *(Class)* · [client.ts:522–538](../../../../../packages/vibestack/src/remote/client.ts#L522-L538)

How long the box has been out of reach, in awake time, and how often it failed since this machine last woke.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **began** | number or none | required |
| **tries** | number | required |
| **clocks** | `{ wall: number; awake: number; }` | required |

### `Seeded` *(Data Shape)* · [client.ts:975](../../../../../packages/vibestack/src/remote/client.ts#L975)

A box that has finished a run of a repository, and the upstream commits its runs were based on: the box holds those.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **at** | text | required, read-only |
| **upstreams** | list of text | optional, read-only |

### `NoBox` *(Class)* · [client.ts:1141–1147](../../../../../packages/vibestack/src/remote/client.ts#L1141-L1147)

Why a question about a worktree's box has no box to ask: the worktree has none yet, or its sandbox is stopped.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **why** | "none" or "stopped" | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Gone`** | type | ------------------------------------------------------------- run (`Extract<Link, { t: "gone" }>`) | [client.ts:214](../../../../../packages/vibestack/src/remote/client.ts#L214) |
| **`Attempt`** | type | How a run ended for this client. `unreachable`: no link ever reached the job, so the box ran nothing for it. `down`: the box answered, but is shutting down and ran nothing for it. `left`: this client left the job, which goes on or still waits for this worktree's files; the same command again picks it up. `gone`: the box no longer has the job. (`{ kind: "done"; code: number; facts?: BoxFacts } \| { kind: "no-agent" } \| { kind: "unreachable"; detail: string } \| { kind: "down"; detail: string } \| { kind: "left"; message: string } \| { kind: "gone"; gone: Gone }`) | [client.ts:223–230](../../../../../packages/vibestack/src/remote/client.ts#L223-L230) |
| **`Applied`** | type | Contents this machine last received from a box, per path: a file still holding one was not edited here. (map from text to text) | [client.ts:324](../../../../../packages/vibestack/src/remote/client.ts#L324) |
| **`Offer`** | type | What the box offers this worktree: the commits `base` and `result` under `ref`, whose difference is the files to bring. (`Pick<Extract<FromBox, { t: "result" }>, "base" \| "result" \| "ref">`) | [client.ts:343](../../../../../packages/vibestack/src/remote/client.ts#L343) |

## Behavior

### `dim(text)`

*Takes `text` (text); returns text.*

Returns `process.stderr.isTTY ? `\u001b[2m${text}\u001b[0m` : text`.

*Source: [client.ts:33](../../../../../packages/vibestack/src/remote/client.ts#L33)*

### `note(text)`

*Takes `text` (text).*

Calls `process.stderr.write(dim(`[remote] ${text}`) + "\n")`.

*Source: [client.ts:34](../../../../../packages/vibestack/src/remote/client.ts#L34)*

### `debug`

VIBESTACK_REMOTE_DEBUG=1 traces frames and phases with milliseconds since start.

*Returns function returning nothing.*

Sets the debug to `process.env.VIBESTACK_REMOTE_DEBUG ? (text: string) => note(`+${Math.round(performa…`.

*Source: [client.ts:36](../../../../../packages/vibestack/src/remote/client.ts#L36)*

### `runEnv(env, needs)`

Environment the run inherits: the project's named variables and terminal hints from the shell, then the values the project sets itself.

*Takes `env` (`NodeJS.ProcessEnv`) and `needs` (`Requirements`); returns map from text to text.*

```mermaid
flowchart TD
    s1(["runEnv"])
    s2["Set out"]
    s1 --> s2
    s3["For each name in [...needs.envNames, FORCE_CO…"]
    s2 --> s3
    s4{"process.stdout.isTTY and the out's force co…?"}
    s3 --> s4
    s5["out.FORCE_COLOR = 1"]
    s4 -- "Yes" --> s5
    s6(["Return { ...out, ...needs.envValues }"])
    s4 --> s6
```

- Sets the out to an empty object.
- Walks through each name in `[...needs.envNames, "FORCE_COLOR", "NO_COLOR", "TERM", "CI"…`:
  - Sets the value to the entry for the name in env.
  - If the value is present, updates `out[name] = value`.
- If `process.stdout.isTTY` and the out's force color is missing and the out's no color is missing, updates `out.FORCE_COLOR = "1"`.
- Returns `{ ...out, ...needs.envValues }`.

*Source: [client.ts:39–47](../../../../../packages/vibestack/src/remote/client.ts#L39-L47)*

### `githubToken(origin)`

*Takes `origin` (text or none); asynchronously returns text or none.*

If the origin is missing or `!/^https:\/\/github\.com\//.test(origin)`, delegates to `Promise.resolve(null)`, then returns `new Promise((resolve) => execFile("gh", ["auth", "token"], { timeout: 10_000 }, (error, s…`.

*Source: [client.ts:49–52](../../../../../packages/vibestack/src/remote/client.ts#L49-L52)*

### `originOf(worktree)`

The repository's origin as https, for the box to fetch from and for keys.

*Takes `worktree` (`Worktree`); returns text or none.*

Returns `worktree.origin ? normalizeOrigin(worktree.origin)?.https` (falling back to `null : null`).

*Source: [client.ts:55](../../../../../packages/vibestack/src/remote/client.ts#L55)*

### `agentCommand(agent, args)`

*Takes `agent` (text) and `args` (list of text); returns text.*

Returns ``.vibestack/node/bin/node .vibestack/agent/${agent}/${AGENT_ENTRY} ${shellQuote(args)}``.

*Source: [client.ts:62](../../../../../packages/vibestack/src/remote/client.ts#L62)*

### `keptBy(provider, worktree)`

The worktree a box of this provider keeps when it turns out to be a copy of an image; null where no box is one.

*Takes `provider` (`Provider`) and `worktree` (`Worktree`); returns text or none.*

Returns `provider.images ? worktree.key : null`.

*Source: [client.ts:65](../../../../../packages/vibestack/src/remote/client.ts#L65)*

### `installAgent(box, machine, force, keep, files?, agent?)`

Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.

*Takes `box` (`Box`), `machine` (`MachineConfig`), `force` (yes/no flag), `keep` (text or none), optional `files` (list of text), and optional `agent` (text).*

- Calls `boxHomeFiles(machine)`.
- Calls `digest(homeFiles.map(([file, bytes]) => file + bytes.toString("utf8")).join("\0"))`.
- Calls `digest(`${bootstrapDigest(files)}\0${BOX_NODE}`)`.
- Helper **`due()`:**
  - Calls `readState<BoxInstall>("box", digest(box.name))`.
  - Sets the bootstrap to whether the force exists or `(known?.bootstrap !== undefined ? known.bootstrap !== bootDigest : known?.…`.
  - Sets the upload to whether the force exists or the known's agent is not the agent.
  - Sets the home to whether the force exists or the known's home files is not the home digest.
  - Returns whether the bootstrap exists or the upload exists or `home ? { bootstrap, upload, home } : null`.
- Returns if `!due()`.
- Awaits `withLocalLock(`box-${digest(box.name)}`, async () => { const needs = due(); if (!needs)…`.

*Source: [client.ts:73–121](../../../../../packages/vibestack/src/remote/client.ts#L73-L121)*

### `tarFiles(entries)`

A gzipped tar stream of [source file or contents, name-in-archive] pairs, built with the system tar.

*Takes `entries` (`(readonly [string | Buffer, string])[]`); asynchronously returns `Buffer`.*

```mermaid
flowchart TD
    s1(["tarFiles"])
    s2["fs.mkdtempSync(path.join(os.tmpdir(), vsr-))"]
    s1 --> s2
    s3["Resolves path from staging"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
    s5(["Return new Promise((resolve, reject) = { e…"])
    s4 --> s5
```

- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-"))`.
- Resolves path from `staging`.
- Tries the following:
  - Walks through each entry (`source` and `rawName`) in the entries:
    - Calls `rawName.replaceAll("\\", "/")`.
    - Throws an error (`refusing to pack unsafe path ${JSON.stringify(rawName)}`) if `!safePath(name)`.
    - Resolves path from `resolvedStaging` / `name`.
    - Throws an error (`refusing to pack path outside staging: ${JSON.stringify(rawName)}`) if the dest does not start with resolvedStaging + path.sep.
    - Creates directory `path.dirname(dest)`.
    - When the source is a string:
      - Calls `fs.copyFileSync(source, dest)`.
    - Otherwise:
      - Writes file `dest`.
  If `error (error)` occurs:
    - Calls `fs.rmSync(staging, { recursive: true, force: true })`.
    - Delegates to `Promise.reject(error)`.
- Returns `new Promise((resolve, reject) => { execFile("tar", ["-cz", "-C", staging, "--no-xattrs", …`.

*Source: [client.ts:124–148](../../../../../packages/vibestack/src/remote/client.ts#L124-L148)*

### `listenable(port, host)`

------------------------------------------------------------- ports

*Takes `port` (number) and `host` (text); asynchronously returns number or none.*

Returns `new Promise<number | null>((resolve) => { const server = net.createServer(); server.once(…`.

*Source: [client.ts:152–159](../../../../../packages/vibestack/src/remote/client.ts#L152-L159)*

### `freePort(preferred)`

A port free on both 127.0.0.1 and ::1, so `localhost` cannot reach some other local server.

*Takes `preferred` (number); asynchronously returns number.*

- Helper **`both(port)`** — Awaits `listenable(port, "127.0.0.1")` (------------------------------------------------------------- ports), then returns whether the v4 is set and `(await listenable(v4, "::1"))` is not `null ? v4 : null`.
- Walks through each candidate in `[preferred, preferred + 1000, 0, 0, 0].filter((port) => por…`:
  - Awaits `both(candidate)`.
  - Returns the port if the port is set.
- Throws an error (`no free local port for box port ${preferred}`).

*Source: [client.ts:162–172](../../../../../packages/vibestack/src/remote/client.ts#L162-L172)*

### `Forwards.add(remote)`

*Takes `remote` (number).*

```mermaid
flowchart TD
    s1(["Forwards.add"])
    s2{"its open already contains the remote?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["freePort(remote).catch(() = null)"]
    s2 --> s4
    s5{"the local is not set?"}
    s4 --> s5
    s6["note(no free local port for box port ${remo…"]
    s5 -- "Yes" --> s6
    s7["Set spec"]
    s5 --> s7
    s8{"!(await sshControl(this.box.ssh, forward, […?"}
    s7 --> s8
    s9["note(could not forward port ${remote})"]
    s8 -- "Yes" --> s9
    s10["Stores remote → local in this.open"]
    s8 --> s10
    s11{"this.announce?"}
    s10 --> s11
    s12["note(http://localhost:${local}${local === r…"]
    s11 -- "Yes" --> s12
```

- Returns if its open already contains the remote.
- Awaits `freePort(remote).catch(() => null)`.
- If the local is not set, delegates to `note(`no free local port for box port ${remote}`)`.
- Sets the spec to ``localhost:${local}:localhost:${remote}``.
- If `!(await sshControl(this.box.ssh, "forward", ["-L", spec]))`, delegates to `note(`could not forward port ${remote}`)`.
- Saves the remote in its open.
- If `this.announce`, calls `note(`http://localhost:${local}${local === remote ? "" : ` (box port ${remote})`}`)`.

*Source: [client.ts:184–192](../../../../../packages/vibestack/src/remote/client.ts#L184-L192)*

### `Forwards.remove(remote)`

*Takes `remote` (number).*

Calls `this.open.get(remote)`, returns if the local is missing, removes the remote from its open, and awaits `sshControl(this.box.ssh, "cancel", ["-L", `localhost:${local}:localhost:${remote}`])`.

*Source: [client.ts:193–198](../../../../../packages/vibestack/src/remote/client.ts#L193-L198)*

### `Forwards.reopen(box)`

A new ssh master after a reconnect: forward the same local ports again.

*Takes `box` (`Box`).*

- Updates `this.box = box`.
- Walks through each entry (`remote` and `local`) in `[...this.open]`:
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

Returns an object containing `GIT_SSH_COMMAND` and `GIT_TERMINAL_PROMPT`.

*Source: [client.ts:232](../../../../../packages/vibestack/src/remote/client.ts#L232)*

### `sleep(ms)`

*Takes `ms` (number); asynchronously returns any value.*

Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

*Source: [client.ts:233](../../../../../packages/vibestack/src/remote/client.ts#L233)*

### `retrying(task, deadline)`

Retries a transfer through an outage, every 3 s, until `deadline()`; always at least twice.

*Takes `task` (function returning async `T`) and `deadline` (function returning number); asynchronously returns `T`.*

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

*Takes `box` (`Box`), `worktree` (`Worktree`), `sha` (text), and optional `ref` (text); asynchronously returns text.*

Awaits `git(worktree.path, ["push", "-q", "--no-verify", repoUrl(box.ssh, worktree.repoKey), `+…`, sets the pushed to `readState<string[]>("pushed", pushedKey(box, worktree))` (falling back to an empty list), calls `writeState("pushed", pushedKey(box, worktree), [...pushed.filter((known) => known !== s…`, and returns the reference.

*Source: [client.ts:256–261](../../../../../packages/vibestack/src/remote/client.ts#L256-L261)*

### `pushEarly(box, worktree, sha, upstream)`

Sends the snapshot while the agent installs, so a box that already has the repository rarely asks for it. One ref per worktree keeps the box's refs bounded; a push that loses a race for it only means the box asks again. Only what this machine knows the box holds is left out, and a push past the history limit waits for the box to ask, which measures it exactly.

*Takes `box` (`Box`), `worktree` (`Worktree`), `sha` (text), and `upstream` (text or none); asynchronously returns `{ box: Box; ref: string; }` or none.*

Sets the pushed to `readState<string[]>("pushed", pushedKey(box, worktree))` (falling back to an empty list), then returns nothing (`null`) when `pushed.includes(sha)` or `refusesUpload(await uploadBytes(worktree, sha, [...pushed, ...(upstream ? [upstream] : [])]), process.env)`, otherwise returns an object containing `box` and `worktree`.

*Source: [client.ts:270–274](../../../../../packages/vibestack/src/remote/client.ts#L270-L274)*

### `refusesUpload(bytes, env)`

Pure. Whether an upload of `bytes` of history the box lacks is refused: past the limit, and not when the user asked for it.

*Takes `bytes` (number) and `env` (`NodeJS.ProcessEnv`); returns yes/no flag.*

Returns whether the bytes exceeds the history bytes (`HISTORY_BYTES`) and `!/^(?:1|true|yes)$/.test(env.VSR_UPLOAD_HISTORY ?? "")`.

*Source: [client.ts:280–281](../../../../../packages/vibestack/src/remote/client.ts#L280-L281)*

### `uploadBytes(worktree, sha, held)`

What a push of `sha` takes on disk beyond the commits of `held` this clone has: the history a box holding `held` lacks.

*Takes `worktree` (`Worktree`), `sha` (text), and `held` (list of text); asynchronously returns number.*

Sets the types to `held.length ? (await git(worktree.path, ["cat-file", "--batch-check=%(objecttype)"]…`, filters the held to items `(_, i) => types[i] === "commit"`, and delegates to `Number((await git(worktree.path, ["rev-list", "--objects", "--disk-usage", "--stdin"], …`.

*Source: [client.ts:284–288](../../../../../packages/vibestack/src/remote/client.ts#L284-L288)*

### `historyRefusal(box, worktree, sha)`

Why `sha` is not pushed to a box, or null when it may be: the history the box lacks is past the limit, as for a box that could not fetch origin, or one made from an old image whose origin it cannot reach.

*Takes `box` (`Box`), `worktree` (`Worktree`), and `sha` (text); asynchronously returns text or none.*

- Calls `(await git(worktree.path, ["ls-remote", repoUrl(box.ssh, worktree.repoKey)], { env: git…`.
- Awaits `uploadBytes(worktree, sha, theirs)` (What a push of `sha` takes on disk beyond the commits of `held` this clone has: the history a box holding `held` lacks.).
- Returns nothing (`null`) if `!refusesUpload(bytes, process.env)`.
- Helper **`mb(n)`** — Returns ``${(n / 1024 ** 2).toFixed(0)} MB``.
- Awaits `uploadBytes(worktree, `${sha}^`, theirs).catch(() => bytes)`.
- Sets the files to the bytes minus the history.
- Calls `originOf(worktree)` (The repository's origin as https, for the box to fetch from and for keys.).
- Joins `[
    files > HISTORY_BYTES / 2 ? `${mb(files)} of this worktree's untracked files${(await largestUntracked(worktree, sha)).map((dir) => `, most under ${dir}/`).join("")}: ignore build outputs in .gitignore` : null,
    history > HISTORY_BYTES / 2 ? `${mb(history)} of history the box lacks${origin ? `, which the box fetches from ${origin} itself when it can (\`gh auth login\` on this machine gives it a token for GitHub)` : ", and this repository has no origin the box could fetch it from"}` : null,
  ].filter(Boolean)` with "; ".
- Returns ``not uploading ${mb(bytes)} to the box, and nothing has run: ${why}. VSR_UPLOAD_HISTORY=1…`.

*Source: [client.ts:294–308](../../../../../packages/vibestack/src/remote/client.ts#L294-L308)*

### `largestUntracked(worktree, sha)`

The top-level directory holding most of what the snapshot `sha` adds to its parent, by bytes; none when it is spread out.

*Takes `worktree` (`Worktree`) and `sha` (text); asynchronously returns list of text.*

- Splits `(await git(worktree.path, ["diff-tree", "-r", "-z", "--no-renames", "--diff-filter=A", `${sha}^`, sha])).toString()` on "\0".
- Sets the entries to an empty list.
- For let i = 0; i + 1 < added.length; i += 2:
  - Appends an object containing `blob` and `dir` to the entries.
- Returns an empty list if the entries' length is missing.
- Splits `(await git(worktree.path, ["cat-file", "--batch-check=%(objectsize)"], { input: entries.map((e) => e.blob).join("\n") + "\n" })).toString()` on "\n".
- Sets the by directory to `new Map<string, number>()`.
- Calls `entries.forEach((e, i) => byDir.set(e.dir, (byDir.get(e.dir) ?? 0) + Number(sizes[i] ??…`.
- Sets `[dir, size]` to `[...byDir].sort((a, b) => b[1] - a[1])[0]`.
- Returns `size * 2 > [...byDir.values()].reduce((sum, n) => sum + n, 0) ? [dir] : []`.

*Source: [client.ts:311–321](../../../../../packages/vibestack/src/remote/client.ts#L311-L321)*

### `basedOn(worktree, base, tree, needs)`

Whether a result's `base` stands for the files this client sent (`tree`): the same files, plus only outputs of earlier runs that came back here, which the laptop holds though it never sends them. The box builds that base with the same predicates (isOutput, returnsToLaptop). A result on any other base would land the difference between two laptop states as if a command had written it.

*Takes `worktree` (`Worktree`), `base` (text), `tree` (text), and `needs` (`Sent["needs"]`); asynchronously returns yes/no flag.*

Awaits `diffTrees(worktree.path, tree, base)`, then checks whether every item in the added has base matches `null && isOutput(needs, file.path) …`.

*Source: [client.ts:334–337](../../../../../packages/vibestack/src/remote/client.ts#L334-L337)*

### `sharedTips(box, worktree)`

Commits this machine holds that the box holds too: the snapshots it pushed there, what it was last delivered, and HEAD. A fetch offers only their history, so a repository whose other worktrees hold many commits the box never saw still agrees with the box in one round, instead of giving up and fetching nearly all of history.

*Takes `box` (`Box`) and `worktree` (`Worktree`); asynchronously returns list of text.*

Sets the known to `[...(readState<string[]>("pushed", pushedKey(box, worktree)) ?? []).slice(-8), read…`, runs `known.map(async (tip) => tip && (await git(worktree.path, […` concurrently, and transforms each item of `[...new Set(held.filter((sha): sha is string => Boolean(sha)))]`.

*Source: [client.ts:357–361](../../../../../packages/vibestack/src/remote/client.ts#L357-L361)*

### `fetchAndApply(boxOf, worktree, frame, runId, sent)`

*Takes `boxOf` (function returning `Box`), `worktree` (`Worktree`), `frame` (`Offer`), `runId` (text), and `sent` (`Sent` or none); asynchronously returns yes/no flag.*

- Sets the local to ``refs/vibestack-remote/${worktree.key}/${runId}``.
- Sets the until to `Date.now() + 180_000`.
- Awaits `sharedTips(boxOf(), worktree)` (Commits this machine holds that the box holds too: the snapshots it pushed there, what it was last delivered, and HEAD. A fetch offers only their history, so a repository whose other worktrees hold many commits the box never saw still agrees with the box in one round, instead of giving up and fetching nearly all of history.).
- Awaits `retrying(() => git(worktree.path, ["fetch", "-q", "--no-tags", "--no-write-fetch-head",…` (Retries a transfer through an outage, every 3 s, until `deadline()`; always at least twice.).
- Runs with guaranteed cleanup:
  - Returns false if the sent exists and `!(await basedOn(worktree, frame.base, sent.tree, sent.needs))`.
  - Sets the records to an object containing `applied` and `pulled`.
  - Sets `[mine, other]` to `[records.applied, records.pulled]` when the sent exists, otherwise `[records.pulled, records.applied]`.
  - Awaits `applyDelta(worktree.path, frame.base, frame.result, "keep-if-edited", (file, entry) => …`.
  - Walks through each step in the steps:
    - When `!(step.kind !== "write" && step.kind !== "delete")`:
      - Reads `delete other[step.path]`.
      - When it is a write:
        - Updates `mine[step.path] = step.entry.blob`.
      - Otherwise:
        - Reads `delete mine[step.path]`.
  - Walks through each entry (`kind` and `record`) in `Object.entries(records)`:
    - Lists the keys of `record`.
    - Walks through each name in `names.slice(0, Math.max(0, names.length - APPLIED_PATHS))`:
      - Reads `delete record[name]`.
    - Calls `writeState(kind, worktree.key, record)`.
  - If the sent exists, calls `writeState("delivered", worktree.key, frame.result)`.
  - Filters the steps to items whose kind matches "write" || step.kind === "delete".
  - If `changed.length`, calls `note(`${changed.length} file${changed.length === 1 ? "" : "s"} updated from the box${ch…`.
  - When `keptContent.size`:
    - Builds a temporary path alongside the destination.
    - Builds a temporary path alongside the destination.
    - Walks through each entry (`file` and `body`) in the kept content:
      - Creates directory `path.dirname(path.join(dir, file))`.
      - Writes file `path.join(dir, file)`.
    - Sets the cutoff to `Date.now() - 30 * 24 * 60 * 60 * 1000`.
    - Tries the following:
      - Walks through each entry in `fs.readdirSync(keptRoot)`:
        - When the entry is not the run ID:
          - Builds a temporary path alongside the destination.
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

*Takes `worktree` (`Worktree`), `include` (list of text), `linked` (function returning yes/no flag), `queue` (function returning `Promise<void>) => void`), and `onSnapshot` (function returning async yes/no flag); returns function returning nothing.*

```mermaid
flowchart TD
    s1(["liveSync"])
    s2["Set busy"]
    s1 --> s2
    s3["Set interval"]
    s2 --> s3
    s4["Set poller"]
    s3 --> s4
    s5["Set debounce"]
    s4 --> s5
    s6["Set watcher"]
    s5 --> s6
    s7["Set tick()"]
    s6 --> s7
    s8["Set schedule()"]
    s7 --> s8
    s9["schedule()"]
    s8 --> s9
    s10["Protected scope + error handlers"]
    s9 --> s10
    s11["Closes watcher"]
    s10 --> s11
    s12{"the debounce exists?"}
    s11 --> s12
    s13["clearTimeout(debounce)"]
    s12 -- "Yes" --> s13
    s14{"the poller exists?"}
    s12 --> s14
    s15["clearTimeout(poller)"]
    s14 -- "Yes" --> s15
```

- Sets the busy to false.
- Sets the interval to 2000.
- Sets the poller to nothing (`null`).
- Sets the debounce to nothing (`null`).
- Sets the watcher to nothing (`null`).
- Helper **`tick()`:**
  - Returns if the busy exists or `!linked()`.
  - Updates the busy to true.
  - Calls `queue(async () => { const started = performance.now(); let changed = false; try { chang…`.
- Helper **`schedule()`** — Updates the poller to `setTimeout(() => { tick(); schedule(); }, interval)`.
- Calls `schedule()`.
- Tries to updates the watcher to `fs.watch(worktree.path, { recursive: true }, (_event, file)…`; if that fails, handles it with ``.
- Closes the watcher.
- If the debounce exists, calls `clearTimeout(debounce)`.
- If the poller exists, calls `clearTimeout(poller)`.

*Source: [client.ts:421–457](../../../../../packages/vibestack/src/remote/client.ts#L421-L457)*

### `feedInput(input, toBox)`

Hands piped stdin to the box: what was read before the run started, then each chunk as it comes.

*Takes `input` (`Input`) and `toBox` (function returning nothing).*

```mermaid
flowchart TD
    s1(["feedInput"])
    s2["For each chunk in input.chunks"]
    s1 --> s2
    s3{"input.ended?"}
    s2 --> s3
    s4["toBox({ t: stdin-end })"]
    s3 -- "Yes" --> s4
    s5["input.sink = toBox"]
    s3 --> s5
    s6{"the input's ended is missing?"}
    s5 --> s6
    s7["process.stdin.resume()"]
    s6 -- "Yes" --> s7
```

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

*Takes `boxOf` (function returning `Box`), `worktree` (`Worktree`), `frame` (`Offer`), `runId` (text), `sent` (`Sent`), and `label` (text).*

- Tries the following:
  - Returns if `await fetchAndApply(boxOf, worktree, frame, runId, sent)`.
  - Calls `note(`the files \`${label}\` wrote are not brought back: the box ran it on other files …`.
  If `error (error)` occurs:
    - Calls `note(`the files \`${label}\` wrote could not be brought back (${(error as Error).messag…`.

*Source: [client.ts:501–508](../../../../../packages/vibestack/src/remote/client.ts#L501-L508)*

### `ago(since, now?)`

*Takes `since` (number) and optional `now` (number); returns text.*

Returns ``${Math.max(0, Math.round((now - since) / 60_000))}m``.

*Source: [client.ts:515](../../../../../packages/vibestack/src/remote/client.ts#L515)*

### `awake()`

Time this machine was awake: it stands still while the laptop sleeps, so an outage is never counted through a sleep.

*Returns number.*

Delegates to `performance.now()`.

*Source: [client.ts:517](../../../../../packages/vibestack/src/remote/client.ts#L517)*

### `Outage.failed()`

Sets the slept to whether `Date.now() - this.clocks.wall - (awake() - this.clocks.awake)` exceeds `60_000`, updates `this.clocks = { wall: Date.now(), awake: awake() }`, updates `this.tries = slept ? 1 : this.tries + 1`, and updates `this.began ??= awake()`.

*Source: [client.ts:527–532](../../../../../packages/vibestack/src/remote/client.ts#L527-L532)*

### `Outage.over()`

Updates `this.began = null`, then updates `this.tries = 0`.

*Source: [client.ts:534](../../../../../packages/vibestack/src/remote/client.ts#L534)*

### `Outage.lasted(ms)`

*Takes `ms` (number); returns yes/no flag.*

Returns whether its began is set and `awake()` exceeds `this.began + ms`.

*Source: [client.ts:535](../../../../../packages/vibestack/src/remote/client.ts#L535)*

### `Outage.hopeless()`

*Returns yes/no flag.*

Returns whether `this.lasted(GIVE_UP_MS)` and its tries is at least the give up tries (`GIVE_UP_TRIES`).

*Source: [client.ts:536](../../../../../packages/vibestack/src/remote/client.ts#L536)*

### `createOutbox(getLink, input)`

*Takes `getLink` (function returning `ChildProcess` or none) and `input` (`Input` or none); returns `{ writeLink: (line: string) => void; toBox(frame: ToBox): void; ack(n: number): void; replay(): void; linkClosed(): void; }`.*

```mermaid
flowchart TD
    s1(["createOutbox"])
    s2["Set entries"]
    s1 --> s2
    s3["Set outbox bytes"]
    s2 --> s3
    s4["Set link paused"]
    s3 --> s4
    s5["Set stdin backpressured"]
    s4 --> s5
    s6["Set sent n"]
    s5 --> s6
    s7["Set updateStdinFlow()"]
    s6 --> s7
    s8["Set writeLink(line)"]
    s7 --> s8
    s9["service_impl"]
    s8 --> s9
```

- Sets the entries to an empty list.
- Sets the outbox bytes to 0.
- Sets the link paused to false.
- Sets the stdin backpressured to false.
- Sets the sent n to 0.
- Helper **`updateStdinFlow()`:**
  - Returns if the input is missing or `input.ended`.
  - Sets the congested to whether the link paused exists or the outbox bytes is at least the outbox high water (`OUTBOX_HIGH_WATER`).
  - When the congested exists and the stdin backpressured is missing:
    - Updates the stdin backpressured to true.
    - Calls `process.stdin.pause()`.
  - Otherwise:
    - When the link paused is missing and the outbox bytes is at most the outbox low water (`OUTBOX_LOW_WATER`) and the stdin backpressured exists:
      - Updates the stdin backpressured to false.
      - Calls `process.stdin.resume()`.
- Helper **`writeLink(line)`:**
  - Calls `getLink()`.
  - Returns if the active link is missing or `activeLink.stdin!.destroyed` or `!activeLink.stdin!.writable`.
  - When `!activeLink.stdin!.write(line)` and the link paused is missing:
    - Updates the link paused to true.
    - Calls `updateStdinFlow()`.
    - Helper **`activeLink.stdin!.once("drain")`:**
      - Returns if `getLink()` is not the active link.
      - Updates the link paused to false.
      - Calls `updateStdinFlow()`.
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

*Accepts props `worktree`, `agent`, `firstBox`, `needs`, `argv`, `target`, `snap`, `keepAlive`, `recover`, and `input`; asynchronously returns `Attempt`.*

- Sets the start to the target when `"start" in target`, otherwise nothing (`null`).
- Sets the tail to the target's tail when `"attach" in target`, otherwise the join tail (`JOIN_TAIL`).
- Calls `randomBytes(8).toString("hex")`.
- Sets the run ID to the target's attach when `"attach" in target`, otherwise ``${Date.now().toString(36)}-${randomBytes(6).t…`.
- Joins `argv` with " ".
- Sets the box to the first box.
- Sets the forwards to whether `new Forwards(box, needs.watch || Boolean(process.env.VIBESTACK_REMOTE_DEBUG))`.
- Sets the ending to an object containing `record`, `fatal`, `unsent`, and `refused`.
- Helper **`over()`** — Delegates to `Boolean(ending.record || ending.fatal)`.
- Sets the only heartbeat to false.
- Sets the last tree to the snap's tree.
- Calls `Promise.resolve()`.
- Helper **`queue(task)`** — Updates the work to `work.then(task).catch((error: unknown) => note(String((erro…`.
- Sets the seen to 0.
- Sets the welcomed to false.
- Sets the attached to nothing (`null`).
- Sets the trimmed to false.
- Sets the link to nothing (`null`).
- Sets the acked to 0.
- Calls `createOutbox(() => link, input)`.
- Sets `{ writeLink, toBox }` to the sender.
- Sets the bye sent to false.
- Helper **`bye()`:**
  - When the bye sent is missing:
    - Updates the bye sent to true.
    - Calls `toBox({ t: "bye" })`.
- Sets the leaving to nothing (`null`).
- Sets the interrupted to false.
- Helper **`interrupt()`** — Returns nothing (`undefined`).
- Sets the when interrupted to `new Promise<void>((resolve) => { interrupt = () => { interrupted = true; link?.kill…`.
- Sets the outage to `new Outage()`.
- Sets the reconnects to 0.
- Sets the told at to 0.
- Sets the recovered at to 0.
- Helper **`onFrame(frame)`:**
  - If the frame's t is neither "out" nor "err", calls `debug(`← ${frame.t}`)` (VIBESTACK_REMOTE_DEBUG=1 traces frames and phases with milliseconds since start.).
  - Branches on the frame's t:
    When `"out"`:
      - Calls `process.stdout.write(Buffer.from(frame.data, "base64"))`.
    When `"err"`:
      - Calls `process.stderr.write(Buffer.from(frame.data, "base64"))`.
    When `"phase"`:
      - Calls `note(frame.phase === "setup" || frame.phase === "provision" || frame.phase === "start" …`.
    When `"ask-token"`:
      - If the attached exists and the attached is not "preparing", exits the loop.
      - Calls `queue(async () => toBox({ t: "token", token: await githubToken(originOf(worktree)) }))`.
    When `"need"`:
      - If the attached exists and the attached is not "preparing", exits the loop.
      - Calls `queue(async () => { try { const sent = start && frame.state === snap.commit ? await sta…`.
    When `"port"`:
      - Calls `queue(() => (frame.open ? forwards.add(frame.port) : forwards.remove(frame.port)))`.
    When `"synced"`:
    When `"stay-on"`:
      - Updates the only heartbeat to frame.by === "laptop.
      - Calls `note(onlyHeartbeat ? `the box cannot keep itself on (${frame.why}); it stays on only wh…`.
    When `"result"`:
      - Calls `queue(() => bringBack(() => box, worktree, frame, runId, { tree: lastTree, needs }, lab…`.
    When `"exit"`:
      - Updates `ending.record = frame.record`.
      - Calls `queue(() => { bye(); return Promise.resolve(); })`.
    When `"fatal"`:
      - Updates `ending.fatal = frame.message`.
      - Calls `bye()`.
- Helper **`connect()`** — Returns `new Promise<LinkEnd>((resolve) => { const fresh = start && !welcomed ? ` new ${start.star…`.
- Helper **`onSignal(name)`:**
  - When the leaving exists:
    - If the leaving is "cancel" and the welcomed exists, calls `bye()`.
    - When the link exists:
      - Calls `setTimeout(interrupt, 1000).unref()`.
    - Otherwise:
      - Calls `interrupt()`.
    - Returns.
  - When the welcomed is missing:
    - Updates the leaving to "cancel".
    - Calls `interrupt()`.
    - Returns.
  - When the name is "SIGTERM" and the needs's lifetime kind is "result":
    - Updates the leaving to "detach".
    - Returns if `over()`.
    - Calls `toBox({ t: "detach" })`.
    - When the link exists:
      - Calls `setTimeout(interrupt, 3000).unref()`.
    - Otherwise:
      - Calls `interrupt()`.
    - Returns.
  - Updates the leaving to "cancel".
  - Calls `toBox({ t: "signal", name })`.
  - Calls `setTimeout(bye, 5000).unref()`.
  - Calls `setTimeout(interrupt, 20_000).unref()`.
- Helper **`sigint()`** — Delegates to `onSignal("SIGINT")`.
- Helper **`sigterm()`** — Delegates to `onSignal("SIGTERM")`.
- Calls `process.on("SIGINT", sigint)`.
- Calls `process.on("SIGTERM", sigterm)`.
- Calls `process.on("SIGHUP", sigterm)`.
- Calls `setInterval(() => { void keepAlive(box).catch(() => undefined); }, 60_000)`.
- Sets the stop sync to `needs.watch ? liveSync(worktree, needs.include, () => link !== null, queue, async (…`.
- Sets the outcome to a `"unreachable"` record with `detail` when `input?.overflowed`, otherwise nothing (`null`).
- When the outcome is missing:
  - If the start exists, calls `toBox({ t: "start", run: start.start })`.
  - If the input exists, calls `feedInput(input, toBox)` (Hands piped stdin to the box: what was read before the run started, then each chunk as it comes.).
- While the outcome is missing:
  - Sets the end to nothing (`null`) when the interrupted exists, otherwise `await Promise.race([connect(), whenInterrupted.then(() => null…`.
  - When `ending.refused`:
    - Updates the outcome to a `"left"` record with `message`.
    - Exits the loop.
  - If `over()` and the interrupted exists or `end?.gone` or the leaving is "detach" or the bye sent exists and the end's code is 0, exits the loop.
  - When `ending.unsent`:
    - Updates the outcome to a `"left"` record with `message`.
    - Exits the loop.
  - When the end exists and the end's left is set:
    - Calls `note(`left run ${runId}: \`${label}\` keeps running on the box for ${end.left} other cl…`.
    - Updates the outcome to a `"done"` record with `code`.
    - Exits the loop.
  - When the leaving is "detach":
    - Sets the warning to `onlyHeartbeat ? " The box cannot keep itself on and may stop at its idle limit befo…`.
    - Updates the outcome to a `"left"` record with `message` and `label`.
    - Exits the loop.
  - When the leaving is "cancel" and the interrupted exists or the welcomed is missing or `end?.gone` or `end?.down`:
    - Updates the outcome to a `"done"` record with `code`.
    - Exits the loop.
  - When the end exists:
    - When `end.down`:
      - Updates the outcome to a `"down"` record with `detail`.
      - Exits the loop.
    - When `end.gone`:
      - Updates the outcome to a `"gone"` record with `gone`.
      - Exits the loop.
    - When the welcomed is missing and the end's code is 199 and the end's saw line is missing:
      - Updates the outcome to a `"no-agent"` record.
      - Exits the loop.
    - Sets the detail to whether `end.stderr.trim().split("\n").at(-1)` or ``ssh exited ${end.code}``.
    - Calls `outage.failed()`.
    - When the welcomed is missing and `outage.lasted(20_000)`:
      - Updates the outcome to a `"unreachable"` record with `detail`.
      - Exits the loop.
    - When the welcomed exists and `!over()` and the only heartbeat is missing and `outage.hopeless()`:
      - Updates the outcome to a `"left"` record with `message`.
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
- Walks through each entry (`sig` and `fn`) in `[["SIGINT", sigint], ["SIGTERM", sigterm], ["SIGHUP", sigte…`:
  - Calls `process.off(sig, fn)`.
- Reads `work`.
- Calls `clearInterval(heartbeat)`.
- Awaits `forwards.closeAll()`.
- Returns the outcome if the outcome exists.
- Sets `{ record, fatal }` to the ending.
- When the record exists:
  - Awaits `appendRun(record, box, worktree)`.
  - Calls `explain(record)`.
  - Returns a `"done"` record with `code` and `facts`.
- Calls `note(`box error: ${fatal}`)`.
- Returns a `"done"` record with `code`.

*Source: [client.ts:601–875](../../../../../packages/vibestack/src/remote/client.ts#L601-L875)*

### `appendRun(record, box, worktree)`

*Takes `record` (`RunRecord`), `box` (`Box`), and `worktree` (`Worktree`).*

Builds a temporary path alongside the destination, then awaits `appendJsonlRotated(file, { ...record, box: box.name, repo: worktree.repoKey }, path.joi…`.

*Source: [client.ts:877–880](../../../../../packages/vibestack/src/remote/client.ts#L877-L880)*

### `explain(record)`

*Takes `record` (`RunRecord`).*

- When the record's outcome is "oom":
  - Sets the command to the record's script (falling back to `record.argv.join(" ")`).
  - Sets the key to ``remote.${record.script ? `commands.${record.script}.` : ""}memoryGb``.
  - Calls `note(`${oomAdvice({ command, cause: record.oomCause, limitBytes: record.limitBytes, req…`.
- If the record's waited milliseconds exceeds 5000, calls `note(`waited ${(record.waitedMs / 1000).toFixed(0)}s for memory on the box`)`.

*Source: [client.ts:882–889](../../../../../packages/vibestack/src/remote/client.ts#L882-L889)*

### `indexFileOf(worktree)`

*Takes `worktree` (`Worktree`).*

Builds a temporary path alongside the destination.

*Source: [client.ts:891](../../../../../packages/vibestack/src/remote/client.ts#L891)*

### `boxContext(worktree)`

*Takes `worktree` (`Worktree`); returns `{ provider: Provider; want: BoxWant; machine: MachineConfig; }`.*

- Calls `loadMachine()`.
- Calls `readMarker(worktree)`.
- Calls `providerFor(machine, marker)`.
- Sets the want to an object containing `worktree` and `pinned`.
- Returns `provider`, `want`, and `machine`.

*Source: [client.ts:893–899](../../../../../packages/vibestack/src/remote/client.ts#L893-L899)*

### `acquireBox(worktree)`

Resolves the box this worktree runs on, sized for the project's largest remote command: a worktree keeps one box, so sizing it for whichever command happened to run first would leave later, larger ones without room.

*Takes `worktree` (`Worktree`); asynchronously returns `{ box: Box; provider: Provider; want: BoxWant; machine: MachineConfig; }`.*

Calls `boxContext(worktree)`, then returns an object containing `box`, `provider`, and `machine`.

*Source: [client.ts:906–909](../../../../../packages/vibestack/src/remote/client.ts#L906-L909)*

### `exists(root, file)`

*Takes `root` (text) and `file` (text).*

Checks whether `path.join(root, file)` exists.

*Source: [client.ts:911](../../../../../packages/vibestack/src/remote/client.ts#L911)*

### `readText(file)`

*Takes `file` (text).*

- Tries to read file `file`; if that fails, returns "".

*Source: [client.ts:912](../../../../../packages/vibestack/src/remote/client.ts#L912)*

### `remoteNeedsChromium(root)`

*Takes `root` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["remoteNeedsChromium"])
    s2["readText(path.join(root, vibestack.json))"]
    s1 --> s2
    s3{"the raw is missing?"}
    s2 --> s3
    s4["Return true"]
    s3 -- "Yes" --> s4
    s5["Set config"]
    s3 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
    s7["Set stages"]
    s6 --> s7
    s8["Set defaults"]
    s7 --> s8
    s9["Set default stages"]
    s8 --> s9
    s10{"the stages' explore is skip or the default …?"}
    s9 --> s10
    s11["Return false"]
    s10 -- "Yes" --> s11
    s12["Set explore"]
    s10 --> s12
    s13{"explore?.command or explore?.url?"}
    s12 --> s13
    s14["Return true"]
    s13 -- "Yes" --> s14
    s15["Set language"]
    s13 --> s15
    s16["Set non web langs"]
    s15 --> s16
    s17{"the language exists and the non web langs a…?"}
    s16 --> s17
    s18["Handle branch"]
    s17 -- "Yes" --> s18
    s19(["Return true"])
    s17 --> s19
```

- Calls `readText(path.join(root, "vibestack.json"))`.
- Returns true if the raw is missing.
- Sets the config to nothing (`undefined`).
- Tries the following:
  - Parses `raw` as JSON.
  - Returns true if the parsed is missing or the parsed is not an object or the parsed is an array.
  - Updates the config to `parsed as Record<string, unknown>`.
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
  - Sets the owners to `(config.spec as Record<string, unknown> | undefined)?.owners` (falling back to an empty object).
  - Checks whether any item in `Object.values(owners)` satisfies `{ if (!entry || typeof entry !== "object") retur…`.
- Returns true.

*Source: [client.ts:920–952](../../../../../packages/vibestack/src/remote/client.ts#L920-L952)*

### `defaultProvision(root)`

Provisioning for a project that names none. A project on vibestack, and vibestack's own checkout, run `doctor --install`, which installs every tool `pnpm check` runs through vibestack's own Playwright and Quint. Non-Node repos with `vibestack.json` or `spec/` use global `vibestack doctor --install` instead of pnpm. Any other project gets Playwright's Chromium when its root declares Playwright and explore is not skipped, and Quint's evaluator where its lockfile has Quint.

*Takes `root` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["defaultProvision"])
    s2["exists(root, package.json)"]
    s1 --> s2
    s3["Set manifest"]
    s2 --> s3
    s4["Set declares(name)"]
    s3 --> s4
    s5{"exists(root, packages/vibestack/src/spec.ts)?"}
    s4 --> s5
    s6["Return [node packages/vibestack/src/spec.ts…"]
    s5 -- "Yes" --> s6
    s7{"declares(vibestack)?"}
    s5 --> s7
    s8["Return [pnpm exec vibestack doctor --instal…"]
    s7 -- "Yes" --> s8
    s9{"the has package is missing and exists(root,…?"}
    s7 --> s9
    s10["Return [vibestack doctor --install]"]
    s9 -- "Yes" --> s10
    s11(["Return [ ...((declares(playwright) // decl…"])
    s9 --> s11
```

- Calls `exists(root, "package.json")`.
- Sets the manifest to `hasPkg ? JSON.parse(readText(path.join(root, "package.json")) || "{}") as Record<st…`.
- Helper **`declares(name)`** — Checks whether any item in `["dependencies", "devDependencies"]` satisfies `manifest[field]?.[name]` is not undefined.
- Returns `["node packages/vibestack/src/spec.ts doctor --install"]` if `exists(root, "packages/vibestack/src/spec.ts")`.
- Returns `["pnpm exec vibestack doctor --install"]` if `declares("vibestack")`.
- Returns `["vibestack doctor --install"]` when the has package is missing and `exists(root, "vibestack.json")` or `exists(root, "spec")`, otherwise returns `[ ...((declares("playwright") || declares("@playwright/test")) && remoteNeedsChromium(roo…`.

*Source: [client.ts:961–972](../../../../../packages/vibestack/src/remote/client.ts#L961-L972)*

### `upstreamOf(worktree)`

The newest commit of HEAD's history that origin has, as far as this clone's remote-tracking branches say; null when they say nothing. A box fetches it, and everything before it, from origin itself.

*Takes `worktree` (`Worktree`); asynchronously returns text or none.*

Awaits `git(worktree.path, ["rev-list", "--boundary", "HEAD", "--not", "--remotes=origin"]).the…`, returns nothing (`null`) if the listed is not set, and returns `(await git(worktree.path, ["rev-parse", "--verify", "-q", "HEAD"]).then((out) => out.toSt…` when the listed is "", otherwise returns `listed.split("\n").find((line) => line.startsWith("-"))?.slice(1)` (falling back to nothing (`null`)).

*Source: [client.ts:981–986](../../../../../packages/vibestack/src/remote/client.ts#L981-L986)*

### `noteSubmodules(worktree)`

Says which submodules hold changes the box will not see: it checks out their committed state.

*Takes `worktree` (`Worktree`).*

```mermaid
flowchart TD
    s1(["noteSubmodules"])
    s2{"!exists(worktree.path, .gitmodules)?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["(await git(worktree.path, [submodule, status]…"]
    s2 --> s4
    s5{"the paths' length is missing?"}
    s4 --> s5
    s6["Return void"]
    s5 -- "Yes" --> s6
    s7["Trims whitespace from (await git(worktree.pat…"]
    s5 --> s7
    s8{"the changed exists?"}
    s7 --> s8
    s9["note(uncommitted changes in ${changed.split…"]
    s8 -- "Yes" --> s9
```

- Returns if `!exists(worktree.path, ".gitmodules")`.
- Calls `(await git(worktree.path, ["submodule", "status"])).toString().split("\n").flatMap((lin…`.
- Returns if the paths' length is missing.
- Trims whitespace from `(await git(worktree.path, ["diff", "--name-only", "--ignore-submodules=none", "HEAD", "--", ...paths])).toString()`.
- If the changed exists, calls `note(`uncommitted changes in ${changed.split("\n").join(", ")} are not sent to the box`)`.

*Source: [client.ts:989–996](../../../../../packages/vibestack/src/remote/client.ts#L989-L996)*

### `sweepLater()`

`gc --stopped` in a process of its own, at most every six hours: deleting long-stopped sandboxes is no command's to wait on.

Returns if `Date.now() - (readState<{ at?: number }>("sweep", "boat")?.at ?? 0) < SWEEP_EVERY_MS`, calls `writeState("sweep", "boat", { at: Date.now() })`, builds a temporary path alongside the destination, and calls `spawn(process.execPath, [cli, "gc", "--stopped"], { detached: true, stdio: "ignore" }).…`.

*Source: [client.ts:1001–1006](../../../../../packages/vibestack/src/remote/client.ts#L1001-L1006)*

### `runRemote(inv)`

*Takes `inv` (`Invocation`); asynchronously returns number.*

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
- Sets the input to nothing (`null`) when `process.stdin.isTTY`, otherwise an object containing `chunks`, `bufferedBytes`, and `overflowed`.
- When the input exists:
  - Helper **`process.stdin.on("data")`:**
    - When `input.sink`:
      - When the input's accepted is missing and the input's overflowed is missing:
        - When `input.bufferedBytes + chunk.length` is at most the maximum pre welcome stdin bytes (`MAX_PRE_WELCOME_STDIN_BYTES`):
          - Appends the chunk to the input's chunks.
          - Updates `input.bufferedBytes += chunk.length`.
        - Otherwise:
          - Updates `input.overflowed = true`.
          - Updates `input.chunks.length = 0`.
          - Updates `input.bufferedBytes = 0`.
      - Calls `input.sink({ t: "stdin", data: chunk.toString("base64") })`.
    - Otherwise:
      - When the input's overflowed is missing:
        - Appends the chunk to the input's chunks.
        - Updates `input.bufferedBytes += chunk.length`.
        - If the input's buffered bytes is at least the maximum pre welcome stdin bytes (`MAX_PRE_WELCOME_STDIN_BYTES`), calls `process.stdin.pause()`.
  - Helper **`process.stdin.once("end")`** — Updates `input.ended = true`, then calls `input.sink?.({ t: "stdin-end" })`.
- Calls `runEnv(inv.env, needs)` (Environment the run inherits: the project's named variables and terminal hints from the shell, then the values the project sets itself.).
- Sets the request to an object containing `agent`, `key`, and `worktree`.
- Runs with guaranteed cleanup:
  - Sets the tried to `new Set<Attempt["kind"]>()`.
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

*Takes `result` (`Extract<Attempt, { kind: "left" | "gone" }>`); returns number.*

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

*Takes `provider` (`Provider`), `want` (`BoxWant`), `box` (`Box`), and `detail` (text); asynchronously returns `Box`.*

Calls `note(`${detail}; waking it and starting over`)`, then delegates to `provider.recover(want, box)`.

*Source: [client.ts:1123–1126](../../../../../packages/vibestack/src/remote/client.ts#L1123-L1126)*

### `cwdOf(inv)`

*Takes `inv` (`Invocation`).*

Joins `path.relative(inv.worktree.path, inv.cwd).split(path.sep)` with "/".

*Source: [client.ts:1128](../../../../../packages/vibestack/src/remote/client.ts#L1128)*

### `jobKey(inv, snap, env)`

Pure. The job a run is: the same worktree, directory, command, script, files and environment make the same job. The files are the snapshot's tree, not its commit, so a `git commit` of them between two runs keeps the job.

*Takes `inv` (`Invocation`), `snap` (`Pick<Snapshot, "tree">`), and `env` (`Readonly<Record<string, string>>`); returns `JobKey`.*

Calls `digest(JSON.stringify([inv.worktree.key, cwdOf(inv), inv.argv, inv.script, snap.tree, O…`, throws an error (`not a job key: ${key}`) if the key is not a job key, and returns the key.

*Source: [client.ts:1134–1138](../../../../../packages/vibestack/src/remote/client.ts#L1134-L1138)*

### `existingBox(worktree, resume)`

The box this worktree already has, for a question about its runs or files. Never creates a sandbox, and resumes a stopped one only when `resume`: otherwise it throws NoBox, which is the answer.

*Takes `worktree` (`Worktree`) and `resume` (yes/no flag); asynchronously returns `{ box: Box; provider: Provider; want: BoxWant; machine: MachineConfig; }`.*

Calls `boxContext(worktree)`, awaits `provider.existing(want, resume)`, throws `NoBox` if the found is not a box, and returns `{ box: found.box, provider, want, machine }`.

*Source: [client.ts:1153–1158](../../../../../packages/vibestack/src/remote/client.ts#L1153-L1158)*

### `onBox(worktree, args, options?)`

Runs `box.ts <args>` on the box this worktree already has, installing the agent first when the box lacks this version. `args` may be made from the box, which a command that names it needs.

*Takes `worktree` (`Worktree`), `args` (list of text or function returning `string[])`), and optional `options` (`{ resume?: boolean; input?: string; timeoutMs?: number }`); asynchronously returns `{ stdout: any; box: Box; provider: Provider; want: BoxWant; machine: MachineConfig; }`.*

- Awaits `existingBox(worktree, options.resume ?? false)` (The box this worktree already has, for a question about its runs or files. Never creates a sandbox, and resumes a stopped one only when `resume`: otherwise it throws NoBox, which is the answer.).
- Calls `agentFiles()`.
- Calls `agentDigest(files)`.
- Helper **`runOnce()`** — Delegates to `sshRun(found.box.ssh, agentCommand(agent, typeof args === "function" ? args(found.box) …`.
- Awaits `installAgent(found.box, found.machine, false, keptBy(found.provider, worktree), files, …` (Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.).
- Awaits `runOnce()`.
- When the result's code is not 0 and the result's code is 127 or `/No such file or directory|Cannot find module|MODULE_NOT_FOUND/.test(result.stderr)`:
  - Awaits `installAgent(found.box, found.machine, true, keptBy(found.provider, worktree), files, a…` (Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.).
  - Updates the result to `await runOnce()`.
- Throws an error if the result's code is not 0.
- Returns `{ ...found, stdout: result.stdout.toString() }`.

*Source: [client.ts:1164–1177](../../../../../packages/vibestack/src/remote/client.ts#L1164-L1177)*

### `isJobListing(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and `typeof (value as JobListing).runId` is `"st…`.

*Source: [client.ts:1179–1181](../../../../../packages/vibestack/src/remote/client.ts#L1179-L1181)*

### `boxJobs(worktree, resume?)`

This worktree's jobs on its box: the live ones and the finished ones no client collected, oldest first. `resume`: wake a stopped sandbox to ask.

*Takes `worktree` (`Worktree`) and optional `resume` (yes/no flag); asynchronously returns list of `JobListing`.*

Parses `(await onBox(worktree, ["jobs", worktree.key], { resume }))…` as JSON, throws an error ("the box listed its jobs in a form this client does not read") if the listed is not an array or `!listed.every(isJobListing)`, and returns the listed.

*Source: [client.ts:1184–1188](../../../../../packages/vibestack/src/remote/client.ts#L1184-L1188)*

### `cancelJob(worktree, runId)`

Stops a job on this worktree's box, or forgets a finished one; false when the box has no such job.

*Takes `worktree` (`Worktree`) and `runId` (text); asynchronously returns yes/no flag.*

Returns `(JSON.parse((await onBox(worktree, ["cancel", runId])).stdout) as { stopped?: unknown }).…`.

*Source: [client.ts:1191–1193](../../../../../packages/vibestack/src/remote/client.ts#L1191-L1193)*

### `sealBox(worktree)`

Settles this worktree's box for a snapshot (`box.ts seal`): what the snapshot will hold, or how many runs keep the box from being saved now. Resumes a stopped sandbox, and never creates one: an image is of a box that ran.

*Takes `worktree` (`Worktree`); asynchronously returns `{ box: Box; sealed: Sealed; }`.*

- Calls `requirementsFor(readProjectLayers(worktree), null)`.
- Awaits `onBox(worktree, (target) => ["seal", target.name, worktree.repoKey, worktree.key, node,…` (Runs `box.ts <args>` on the box this worktree already has, installing the agent first when the box lacks this version. `args` may be made from the box, which a command that names it needs.).
- Parses `stdout` as JSON.
- Throws an error ("the box sealed itself in a form this client does not read") if the sealed is not sealed.
- Returns `box` and `sealed`.

*Source: [client.ts:1199–1205](../../../../../packages/vibestack/src/remote/client.ts#L1199-L1205)*

### `attachJob(worktree, job, tail)`

`vibestack-remote attach`: follows a job to its end as the command that started it would, exit code included. Its files come back when this worktree still has the files the job runs on.

*Takes `worktree` (`Worktree`), `job` (`JobListing`), and `tail` (optional number); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["attachJob"])
    s2["requirementsFor(readProjectLayers(worktree), …"]
    s1 --> s2
    s3["concurrent"]
    s2 --> s3
    s4["Set { box }"]
    s3 --> s4
    s5["Set { provider, want, machine }"]
    s4 --> s5
    s6["installAgent(box, machine, false, keptBy(prov…"]
    s5 --> s6
    s7["Set follow()"]
    s6 --> s7
    s8["follow()"]
    s7 --> s8
    s9["Set tried"]
    s8 --> s9
    s10["For (result.kind === down // result.kind === …"]
    s9 --> s10
    s11{"the result is a done?"}
    s10 --> s11
    s12["Return result.code"]
    s11 -- "Yes" --> s12
    s13{"the result is a left or the result is a gone?"}
    s11 --> s13
    s14["leave(result)"]
    s13 -- "Yes" --> s14
    s15["note(result.kind === no-agent ? the box agent…"]
    s13 --> s15
    s16(["Return EXIT_UNAVAILABLE"])
    s15 --> s16
```

- Calls `requirementsFor(readProjectLayers(worktree), job.script)`.
- Runs `snapshot({ worktree: worktree.path, indexFile: indexFileOf(…` and `existingBox(worktree, true)` concurrently.
- Sets `{ box }` to the acquired.
- Sets `{ provider, want, machine }` to the acquired.
- Awaits `installAgent(box, machine, false, keptBy(provider, worktree))` (Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.).
- Helper **`follow()`** — Delegates to `attempt({ worktree, agent: agentDigest(agentFiles()), box, needs, argv: job.argv, targe…` (One run, over as many ssh links as it takes. Frames to the box are numbered and kept until it acknowledges them; a new link says which box frame it saw last, so nothing is lost or repeated. The run is a job on the box that outlives every link and this client: this side reconnects through any outage, and leaves the job only on a signal or once it has the result.).
- Awaits `follow()`.
- Sets the tried to `new Set<Attempt["kind"]>()`.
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

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and `(["base", "result", "ref"] as const).every…`.

*Source: [client.ts:1239–1240](../../../../../packages/vibestack/src/remote/client.ts#L1239-L1240)*

### `pullOutputs(worktree, globs)`

`vsr pull [glob...]`: brings back the lazy outputs this worktree's box holds now, all of them or the ones the globs match, resuming a stopped sandbox for it. A file edited here keeps this machine's version.

*Takes `worktree` (`Worktree`) and `globs` (list of text); asynchronously returns number.*

- Calls `requirementsFor(readProjectLayers(worktree), null)`.
- Awaits `onBox(worktree, ["pull", worktree.repoKey, worktree.key], { resume: true, input: JSON.s…` (Runs `box.ts <args>` on the box this worktree already has, installing the agent first when the box lacks this version. `args` may be made from the box, which a command that names it needs.).
- Parses `stdout` as JSON.
- When the offer is not an offer:
  - Calls `note(`nothing on the box matches${globs.length ? ` ${globs.join(" ")} among` : ""} the …`.
  - Returns 1.
- Calls `note(`pulling ${offer.files} file${offer.files === 1 ? "" : "s"} (${(offer.bytes / 1024…`.
- Awaits `fetchAndApply(() => box, worktree, offer, `pull-${Date.now().toString(36)}`, null)`.
- Returns 0.

*Source: [client.ts:1246–1257](../../../../../packages/vibestack/src/remote/client.ts#L1246-L1257)*

### `unavailable(inv, why)`

*Takes `inv` (`Invocation`) and `why` (text); asynchronously returns number.*

- Calls `loadMachine()`.
- When the machine's on unavailable is "local":
  - Calls `note(`no box available (${why}); running locally`)`.
  - Delegates to `runLocal(inv.argv, inv.cwd)`.
- Calls `note(`no box available: ${why}`)`.
- Calls `note("wait a minute and retry once; `vibestack-remote doctor` says what is wrong if it …`.
- Returns the exit unavailable (`EXIT_UNAVAILABLE`).

*Source: [client.ts:1259–1268](../../../../../packages/vibestack/src/remote/client.ts#L1259-L1268)*
