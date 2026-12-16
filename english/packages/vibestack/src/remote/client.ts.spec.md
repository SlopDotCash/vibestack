# Module Specification: `client.ts`

- **Source:** `packages/vibestack/src/remote/client.ts` (TypeScript, rev `b09ea5574944`)
- **Coverage:** 86 explained · 2 partial · 0 opaque (88 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Invocation` | readonly `argv: readonly string[]`, readonly `script: string \| null`, readonly `worktree: Worktree`, readonly `cwd: string`, readonly `env: NodeJS.ProcessEnv` | `client.ts:L24-L30` |
| interface | `BoxInstall` | `bootstrap?: string`, `agent: string`, `homeFiles: string` — *Intent: What a box holds, keyed by its name: a boat sandbox keeps its disk across a stop, not its address.* | `client.ts:L60` |
| class | `Forwards` | readonly `open: Map<number, number>`, readonly `announce: boolean`, `box: Box` — *Intent: Forwards box ports to this machine. The box side is `localhost`, so sshd reaches a server bound to ::1 or 127.0.0.1. Only dev servers announce their URL: test runs start throwaway servers whose addresses are noise.* | `client.ts:L178-L210` |
| type | `Gone` | Extract<Link, { t: "gone" }> — *Intent: ------------------------------------------------------------- run* | `client.ts:L214` |
| type | `Attempt` | \| { kind: "done"; code: number; facts?: BoxFacts } \| { kind: "no-agent" } \| { kind: "unreachable"; detail: string } \| {… — *Intent: How a run ended for this client. `unreachable`: no link ever reached the job, so the box ran nothing for it. `down`: the box answered, but is shutting down and ran nothing for it. `left`: this client left the job, which goes on or still waits for this worktree's files; the same command again picks it up. `gone`: the box no longer has the job.* | `client.ts:L223-L230` |
| type | `Applied` | Record<string, string> — *Intent: Contents this machine last received from a box, per path: a file still holding one was not edited here.* | `client.ts:L324` |
| interface | `Sent` | readonly `tree: string`, readonly `needs: Pick<Requirements, "outputs" \| "lazyOutputs">` — *Intent: What a run's result is applied to: the tree this client last sent the box, and the project's output globs.* | `client.ts:L340` |
| type | `Offer` | Pick<Extract<FromBox, { t: "result" }>, "base" \| "result" \| "ref"> — *Intent: What the box offers this worktree: the commits `base` and `result` under `ref`, whose difference is the files to bring.* | `client.ts:L343` |
| interface | `Session` | readonly `worktree: Worktree`, readonly `agent: string`, readonly `box: Box`, readonly `needs: Requirements`, readonly `argv: readonly string[]`, readonly `target: \| { readonly start: RunRequest; readonly early: Promise<{ box: Box; ref…`, readonly `snap: Snapshot`, readonly `keepAlive: (box: Box) => Promise<void>`, readonly `recover: (box: Box) => Promise<Box>`, readonly `input: Input \| null` | `client.ts:L459-L475` |
| interface | `Input` | readonly `chunks: Buffer[]`, `bufferedBytes: number`, `overflowed: boolean`, `accepted: boolean`, `ended: boolean`, `sink: ((frame: ToBox) => void) \| null` — *Intent: Piped stdin, read once for the whole run so a retried attempt still gets all of it; discarded once the box accepts the run.* | `client.ts:L478` |
| interface | `LinkEnd` | readonly `code: number`, readonly `stderr: string`, readonly `gone: Gone \| null`, readonly `left: number \| null`, readonly `down: string \| null`, readonly `sawLine: boolean` — *Intent: How one ssh link ended: `gone`, `left` and `down` are the box's own last word on it.* | `client.ts:L483` |
| export class | `Outage` | `began: number \| null`, `tries: number`, `clocks: { wall: number; awake: number; }` — *Intent: How long the box has been out of reach, in awake time, and how often it failed since this machine last woke.* | `client.ts:L522-L538` |
| interface | `Seeded` | readonly `at: string`, readonly `upstreams?: readonly string[]` — *Intent: A box that has finished a run of a repository, and the upstream commits its runs were based on: the box holds those.* | `client.ts:L975` |
| export class | `NoBox` | extends Error — *Intent: Why a question about a worktree's box has no box to ask: the worktree has none yet, or its sandbox is stopped.* | `client.ts:L1141-L1147` |

## Behaviors

### `dim` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `process.stderr.isTTY ? `\u001b[2m${text}\u001b[0m` : text`.

<details>
<summary>Details & Provenance (`client.ts:L33`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/client.ts:33-33` (offsets `1755..1845`, hash `0e42fd3a8135`)

</details>

### `note` (exported function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `process.stderr.write(dim(`[remote] ${text}`) + "\n")`.

<details>
<summary>Details & Provenance (`client.ts:L34`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/client.ts:34-34` (offsets `1846..1948`, hash `2aa2ea397cb1`)

</details>

### `debug` (exported value)

- **Author intent (jsdoc):** VIBESTACK_REMOTE_DEBUG=1 traces frames and phases with milliseconds since start.
- **Contract (declared/inferred):** Returns `(text: string) => void`

**Execution sequence:**
1. Sets `debug` to `process.env.VIBESTACK_REMOTE_DEBUG ? (text: string) => note(`+${Math.round(performa…`.

<details>
<summary>Details & Provenance (`client.ts:L36`, status: explained)</summary>

- Raw return type: `(text: string) => void`
- Source span: `packages/vibestack/src/remote/client.ts:36-36` (offsets `2037..2183`, hash `f349e34ff756`)

</details>

### `runEnv` (function)

- **Author intent (jsdoc):** Environment the run inherits: the project's named variables and terminal hints from the shell, then the values the project sets itself.
- **Inputs:** `env: NodeJS.ProcessEnv`, `needs: Requirements`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Sets `out` to `{}`.
2. **Loops (for-of)** over `const name of [...needs.envNames, "FORCE_COLOR", "NO_COLOR", "T…`:
   1. Sets `value` to `env[name]`.
   2. **If** `value !== undefined`:
      1. Mutates state: out[name] = value.
3. **If** `process.stdout.isTTY && out.FORCE_COLOR === undefined && out.NO_COLOR === undef…`:
   1. Mutates state: out.FORCE_COLOR = "1".
4. Returns `{ ...out, ...needs.envValues }`.

<details>
<summary>Details & Provenance (`client.ts:L39-L47`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/remote/client.ts:39-47` (offsets `2328..2825`, hash `60cb94939332`)

</details>

### `githubToken` (function)

- **Inputs:** `origin: string | null`
- **Contract (declared/inferred):** Returns `Promise<string | null>`

**Execution sequence:**
1. **If** `!origin || !/^https:\/\/github\.com\//.test(origin)`:
   1. Returns result of: Calls `Promise.resolve(null)`.
2. Returns `new Promise((resolve) => execFile("gh", ["auth", "token"], { timeout: 10_000 }, (error, s…`.

<details>
<summary>Details & Provenance (`client.ts:L49-L52`, status: explained)</summary>

- Raw return type: `Promise<string | null>`
- Source span: `packages/vibestack/src/remote/client.ts:49-52` (offsets `2827..3144`, hash `fbd3120d6cae`)

</details>

### `originOf` (function)

- **Author intent (jsdoc):** The repository's origin as https, for the box to fetch from and for keys.
- **Inputs:** `worktree: Worktree`
- **Contract (declared/inferred):** Returns `string | null`

**Execution sequence:**
1. Returns `worktree.origin ? normalizeOrigin(worktree.origin)?.https ?? null : null`.

<details>
<summary>Details & Provenance (`client.ts:L55`, status: explained)</summary>

- Raw return type: `string | null`
- Source span: `packages/vibestack/src/remote/client.ts:55-55` (offsets `3227..3343`, hash `2ed66881e1ce`)

</details>

### `agentCommand` (function)

- **Inputs:** `agent: string`, `args: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``.vibestack/node/bin/node .vibestack/agent/${agent}/${AGENT_ENTRY} ${shellQuote(args)}``.

<details>
<summary>Details & Provenance (`client.ts:L62`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/client.ts:62-62` (offsets `3606..3759`, hash `5da9c8420a82`)

</details>

### `keptBy` (function)

- **Author intent (jsdoc):** The worktree a box of this provider keeps when it turns out to be a copy of an image; null where no box is one.
- **Inputs:** `provider: Provider`, `worktree: Worktree`
- **Contract (declared/inferred):** Returns `string | null`

**Execution sequence:**
1. Returns `provider.images ? worktree.key : null`.

<details>
<summary>Details & Provenance (`client.ts:L65`, status: explained)</summary>

- Raw return type: `string | null`
- Source span: `packages/vibestack/src/remote/client.ts:65-65` (offsets `3880..3979`, hash `657c189b73c7`)

</details>

### `installAgent` (function)

- **Author intent (jsdoc):** Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.
- **Inputs:** `box: Box`, `machine: MachineConfig`, `force: boolean`, `keep: string | null`, `files: string[]`, `agent: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `homeFiles`: Calls `boxHomeFiles(machine)`.
2. Stores as `homeDigest`: Calls `digest(homeFiles.map(([file, bytes]) => file + bytes.toString("utf8")).join("\0"))`.
3. Stores as `bootDigest`: Calls `digest(`${bootstrapDigest(files)}\0${BOX_NODE}`)`.
4. Sets `due` to `() => { const known = readState<BoxInstall>("box", digest(box.name)); const bootstr…`.
5. **If** `!due()`:
   1. Returns `void`.
6. Awaits `withLocalLock(`box-${digest(box.name)}`, async () => { const needs = due(); if (!needs)…`.

<details>
<summary>Details & Provenance (`client.ts:L73-L121`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/client.ts:73-121` (offsets `4342..7492`, hash `0202d35f1523`)

</details>

### `tarFiles` (function)

- **Author intent (jsdoc):** A gzipped tar stream of [source file or contents, name-in-archive] pairs, built with the system tar.
- **Inputs:** `entries: readonly (readonly [string | Buffer, string])[]`
- **Contract (declared/inferred):** Returns `Promise<Buffer>`

**Execution sequence:**
1. Stores as `staging`: Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vsr-"))`.
2. Stores as `resolvedStaging`: Calls `path.resolve(staging)`.
3. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const [source, rawName] of entries`:
      1. Stores as `name`: Calls `rawName.replaceAll("\\", "/")`.
      2. **If** `!safePath(name)`:
         1. **Throws** `new Error(`refusing to pack unsafe path ${JSON.stringify(rawName)}`)`.
      3. Stores as `dest`: Calls `path.resolve(resolvedStaging, name)`.
      4. **If** `!dest.startsWith(resolvedStaging + path.sep)`:
         1. **Throws** `new Error(`refusing to pack path outside staging: ${JSON.stringify(rawName)}`)`.
      5. Calls `fs.mkdirSync(path.dirname(dest), { recursive: true })`.
      6. **If** `typeof source === "string"`:
         1. Calls `fs.copyFileSync(source, dest)`.
         **Otherwise:**
            1. Calls `fs.writeFileSync(dest, source, { mode: 0o600 })`.
   **On failure** (`error (error)`):
      1. Calls `fs.rmSync(staging, { recursive: true, force: true })`.
      2. Returns result of: Calls `Promise.reject(error)`.
4. Returns `new Promise((resolve, reject) => { execFile("tar", ["-cz", "-C", staging, "--no-xattrs", …`.

<details>
<summary>Details & Provenance (`client.ts:L124-L148`, status: explained)</summary>

- Raw return type: `Promise<Buffer>`
- Source span: `packages/vibestack/src/remote/client.ts:124-148` (offsets `7602..8886`, hash `d602fcfe7941`)

</details>

### `listenable` (function)

- **Author intent (comment):** ------------------------------------------------------------- ports
- **Inputs:** `port: number`, `host: string`
- **Contract (declared/inferred):** Returns `Promise<number | null>`

**Execution sequence:**
1. Returns `new Promise<number | null>((resolve) => { const server = net.createServer(); server.once(…`.

<details>
<summary>Details & Provenance (`client.ts:L152-L159`, status: explained)</summary>

- Raw return type: `Promise<number | null>`
- Source span: `packages/vibestack/src/remote/client.ts:152-159` (offsets `8960..9414`, hash `067574cc82f5`)

</details>

### `freePort` (function)

- **Author intent (jsdoc):** A port free on both 127.0.0.1 and ::1, so `localhost` cannot reach some other local server.
- **Inputs:** `preferred: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Sets `both` to `async (port: number) => { const v4 = await listenable(port, "127.0.0.1"); return v4…`.
2. **Loops (for-of)** over `const candidate of [preferred, preferred + 1000, 0, 0, 0].filter((po…`:
   1. Stores as `port`: Awaits `both(candidate)`.
   2. **If** `port !== null`:
      1. Returns `port`.
3. **Throws** `new Error(`no free local port for box port ${preferred}`)`.

<details>
<summary>Details & Provenance (`client.ts:L162-L172`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/client.ts:162-172` (offsets `9515..10001`, hash `b81b70dc488e`)

</details>

### `Forwards.add` (method)

- **Inputs:** `remote: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **If** `this.open.has(remote)`:
   1. Returns `void`.
2. Stores as `local`: Awaits `freePort(remote).catch(() => null)`.
3. **If** `local === null`:
   1. Returns result of: Calls `note(`no free local port for box port ${remote}`)`.
4. Sets `spec` to ``localhost:${local}:localhost:${remote}``.
5. **If** `!(await sshControl(this.box.ssh, "forward", ["-L", spec]))`:
   1. Returns result of: Calls `note(`could not forward port ${remote}`)`.
6. Mutates state: Stores `remote` → `local` in `this.open`.
7. **If** `this.announce`:
   1. Calls `note(`http://localhost:${local}${local === remote ? "" : ` (box port ${remote})`}`)`.

<details>
<summary>Details & Provenance (`client.ts:L184-L192`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/client.ts:184-192` (offsets `10502..11032`, hash `f74d30178b07`)

</details>

### `Forwards.remove` (method)

- **Inputs:** `remote: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `local`: Calls `this.open.get(remote)`.
2. **If** `local === undefined`:
   1. Returns `void`.
3. Mutates state: Removes `remote` from `this.open`.
4. Awaits `sshControl(this.box.ssh, "cancel", ["-L", `localhost:${local}:localhost:${remote}`])`.

<details>
<summary>Details & Provenance (`client.ts:L193-L198`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/client.ts:193-198` (offsets `11035..11273`, hash `2fd43af78eef`)

</details>

### `Forwards.reopen` (method)

- **Author intent (jsdoc):** A new ssh master after a reconnect: forward the same local ports again.
- **Inputs:** `box: Box`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Mutates state: this.box = box.
2. **Loops (for-of)** over `const [remote, local] of [...this.open]`:
   1. Sets `spec` to ``localhost:${local}:localhost:${remote}``.
   2. **If** `await sshControl(box.ssh, "forward", ["-L", spec])`:
      1. **[Opaque expression]** `continue;` (`client.ts:L204`).
   3. Mutates state: Removes `remote` from `this.open`.
   4. Awaits `this.add(remote)`.

<details>
<summary>Details & Provenance (`client.ts:L200-L208`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/client.ts:200-208` (offsets `11357..11658`, hash `dece6799dc65`)

</details>

### `Forwards.closeAll` (method)

- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **Runs concurrently**: `[...this.open.keys()].map((port) => this.remove(port))`

<details>
<summary>Details & Provenance (`client.ts:L209`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/client.ts:209-209` (offsets `11661..11756`, hash `15428b9aac31`)

</details>

### `gitEnv` (function)

- **Inputs:** `box: Box`
- **Contract (declared/inferred):** Returns `{ GIT_SSH_COMMAND: string; GIT_TERMINAL_PROMPT: string; }`

**Execution sequence:**
1. Returns `{ GIT_SSH_COMMAND: gitSshCommand(box.ssh), GIT_TERMINAL_PROMPT: "0" }`.

<details>
<summary>Details & Provenance (`client.ts:L232`, status: explained)</summary>

- Raw return type: `{ GIT_SSH_COMMAND: string; GIT_TERMINAL_PROMPT: string; }`
- Source span: `packages/vibestack/src/remote/client.ts:232-232` (offsets `12548..12649`, hash `3e2a84da1b9a`)

</details>

### `sleep` (function)

- **Inputs:** `ms: number`
- **Contract (declared/inferred):** Returns `Promise<unknown>`

**Execution sequence:**
1. Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

<details>
<summary>Details & Provenance (`client.ts:L233`, status: explained)</summary>

- Raw return type: `Promise<unknown>`
- Source span: `packages/vibestack/src/remote/client.ts:233-233` (offsets `12650..12730`, hash `7bcc1f462d5e`)

</details>

### `retrying` (function)

- **Author intent (jsdoc):** Retries a transfer through an outage, every 3 s, until `deadline()`; always at least twice.
- **Inputs:** `task: () => Promise<T>`, `deadline: () => number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<T>`

**Execution sequence:**
1. **Loops (for)** over `let tries = 1; ; tries++`:
   1. **Runs protected scope** with failure handling:
      1. Returns result of: Awaits `task()`.
      **On failure** (`error (error)`):
         1. **If** `PERMANENT.test((error as Error).message) || (tries >= 2 && Date.now() > deadlin…`:
            1. **Throws** `error`.
         2. Awaits `sleep(3000)`.

<details>
<summary>Details & Provenance (`client.ts:L242-L251`, status: explained)</summary>

- Raw return type: `Promise<T>`
- Source span: `packages/vibestack/src/remote/client.ts:242-251` (offsets `13108..13435`, hash `39093a12c98a`)

</details>

### `pushedKey` (function)

- **Inputs:** `box: Box`, `worktree: Worktree`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `digest(`${box.name} ${worktree.repoKey}`)`.

<details>
<summary>Details & Provenance (`client.ts:L253`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/client.ts:253-253` (offsets `13437..13531`, hash `c895b106389e`)

</details>

### `push` (function)

- **Author intent (jsdoc):** Pushes a state under a ref of its own, so concurrent runs never contend for a ref lock.
- **Inputs:** `box: Box`, `worktree: Worktree`, `sha: string`, `ref: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string>`

**Execution sequence:**
1. Awaits `git(worktree.path, ["push", "-q", "--no-verify", repoUrl(box.ssh, worktree.repoKey), `+…`.
2. Sets `pushed` to `readState<string[]>("pushed", pushedKey(box, worktree)) ?? []`.
3. Calls `writeState("pushed", pushedKey(box, worktree), [...pushed.filter((known) => known !== s…`.
4. Returns `ref`.

<details>
<summary>Details & Provenance (`client.ts:L256-L261`, status: explained)</summary>

- Raw return type: `Promise<string>`
- Source span: `packages/vibestack/src/remote/client.ts:256-261` (offsets `13628..14178`, hash `9839347ccd94`)

</details>

### `pushEarly` (function)

- **Author intent (jsdoc):** Sends the snapshot while the agent installs, so a box that already has the repository rarely asks for it. One ref per worktree keeps the box's refs bounded; a push that loses a race for it only means the box asks again. Only what this machine knows the box holds is left out, and a push past the history limit waits for the box to ask, which measures it exactly.
- **Inputs:** `box: Box`, `worktree: Worktree`, `sha: string`, `upstream: string | null`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ box: Box; ref: string; } | null>`

**Execution sequence:**
1. Sets `pushed` to `readState<string[]>("pushed", pushedKey(box, worktree)) ?? []`.
2. **If** `pushed.includes(sha) || refusesUpload(await uploadBytes(worktree, sha, [...push…`:
   1. Returns `null`.
3. Returns `{ box, ref: await push(box, worktree, sha, `refs/vs/${worktree.key}/early`) }`.

<details>
<summary>Details & Provenance (`client.ts:L270-L274`, status: explained)</summary>

- Raw return type: `Promise<{ box: Box; ref: string; } | null>`
- Source span: `packages/vibestack/src/remote/client.ts:270-274` (offsets `14566..15024`, hash `c8fc51968f04`)

</details>

### `refusesUpload` (exported function)

- **Author intent (jsdoc):** Pure. Whether an upload of `bytes` of history the box lacks is refused: past the limit, and not when the user asked for it.
- **Inputs:** `bytes: number`, `env: NodeJS.ProcessEnv`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `bytes > HISTORY_BYTES && !/^(?:1|true|yes)$/.test(env.VSR_UPLOAD_HISTORY ?? "")`.

<details>
<summary>Details & Provenance (`client.ts:L280-L281`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/client.ts:280-281` (offsets `15252..15415`, hash `88286c5d2767`)

</details>

### `uploadBytes` (function)

- **Author intent (jsdoc):** What a push of `sha` takes on disk beyond the commits of `held` this clone has: the history a box holding `held` lacks.
- **Inputs:** `worktree: Worktree`, `sha: string`, `held: readonly string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Sets `types` to `held.length ? (await git(worktree.path, ["cat-file", "--batch-check=%(objecttype)"]…`.
2. Stores as `known`: Calls `held.filter((_, i) => types[i] === "commit")`.
3. Returns result of: Calls `Number((await git(worktree.path, ["rev-list", "--objects", "--disk-usage", "--stdin"], …`.

<details>
<summary>Details & Provenance (`client.ts:L284-L288`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/client.ts:284-288` (offsets `15544..16076`, hash `3954e5d390f7`)

</details>

### `historyRefusal` (function)

- **Author intent (jsdoc):** Why `sha` is not pushed to a box, or null when it may be: the history the box lacks is past the limit, as for a box that could not fetch origin, or one made from an old image whose origin it cannot reach.
- **Inputs:** `box: Box`, `worktree: Worktree`, `sha: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | null>`

**Execution sequence:**
1. Stores as `theirs`: Calls `(await git(worktree.path, ["ls-remote", repoUrl(box.ssh, worktree.repoKey)], { env: git…`.
2. Stores as `bytes`: Awaits `uploadBytes(worktree, sha, theirs)`. *(callee intent: What a push of `sha` takes on disk beyond the commits of `held` this clone has: the history a box holding `held` lacks.)*
3. **If** `!refusesUpload(bytes, process.env)`:
   1. Returns `null`.
4. Sets `mb` to `(n: number) => `${(n / 1024 ** 2).toFixed(0)} MB``.
5. Stores as `history`: Awaits `uploadBytes(worktree, `${sha}^`, theirs).catch(() => bytes)`.
6. Sets `files` to `bytes - history`.
7. Stores as `origin`: Calls `originOf(worktree)`. *(callee intent: The repository's origin as https, for the box to fetch from and for keys.)*
8. Stores as `why`: Calls `[ files > HISTORY_BYTES / 2 ? `${mb(files)} of this worktree's untracked files${(await …`.
9. Returns ``not uploading ${mb(bytes)} to the box, and nothing has run: ${why}. VSR_UPLOAD_HISTORY=1…`.

<details>
<summary>Details & Provenance (`client.ts:L294-L308`, status: explained)</summary>

- Raw return type: `Promise<string | null>`
- Source span: `packages/vibestack/src/remote/client.ts:294-308` (offsets `16297..17739`, hash `c3dd08f7918f`)

</details>

### `largestUntracked` (function)

- **Author intent (jsdoc):** The top-level directory holding most of what the snapshot `sha` adds to its parent, by bytes; none when it is spread out.
- **Inputs:** `worktree: Worktree`, `sha: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string[]>`

**Execution sequence:**
1. Stores as `added`: Calls `(await git(worktree.path, ["diff-tree", "-r", "-z", "--no-renames", "--diff-filter=A", …`.
2. Sets `entries` to `[]`.
3. **Loops (for)** over `let i = 0; i + 1 < added.length; i += 2`:
   1. Calls `entries.push({ blob: added[i]!.split(" ")[3]!, dir: added[i + 1]!.split("/")[0]! })`.
4. **If** `!entries.length`:
   1. Returns `[]`.
5. Stores as `sizes`: Calls `(await git(worktree.path, ["cat-file", "--batch-check=%(objectsize)"], { input: entries…`.
6. Sets `byDir` to `new Map<string, number>()`.
7. Calls `entries.forEach((e, i) => byDir.set(e.dir, (byDir.get(e.dir) ?? 0) + Number(sizes[i] ??…`.
8. Sets `[dir, size]` to `[...byDir].sort((a, b) => b[1] - a[1])[0]`.
9. Returns `size * 2 > [...byDir.values()].reduce((sum, n) => sum + n, 0) ? [dir] : []`.

<details>
<summary>Details & Provenance (`client.ts:L311-L321`, status: explained)</summary>

- Raw return type: `Promise<string[]>`
- Source span: `packages/vibestack/src/remote/client.ts:311-321` (offsets `17870..18783`, hash `5fb3dc89863e`)

</details>

### `basedOn` (function)

- **Author intent (jsdoc):** Whether a result's `base` stands for the files this client sent (`tree`): the same files, plus only outputs of earlier runs that came back here, which the laptop holds though it never sends them. The box builds that base with the same predicates (isOutput, returnsToLaptop). A result on any other base would land the difference between two laptop states as if a command had written it.
- **Inputs:** `worktree: Worktree`, `base: string`, `tree: string`, `needs: Sent["needs"]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. Stores as `added`: Awaits `diffTrees(worktree.path, tree, base)`.
2. Returns result of: Calls `added.every((file) => file.base === null && isOutput(needs, file.path) && returnsToLapt…`.

<details>
<summary>Details & Provenance (`client.ts:L334-L337`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/remote/client.ts:334-337` (offsets `19459..19752`, hash `da3be6d5bcff`)

</details>

### `sharedTips` (function)

- **Author intent (jsdoc):** Commits this machine holds that the box holds too: the snapshots it pushed there, what it was last delivered, and HEAD. A fetch offers only their history, so a repository whose other worktrees hold many commits the box never saw still agrees with the box in one round, instead of giving up and fetching nearly all of history.
- **Inputs:** `box: Box`, `worktree: Worktree`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string[]>`

**Execution sequence:**
1. Sets `known` to `[...(readState<string[]>("pushed", pushedKey(box, worktree)) ?? []).slice(-8), read…`.
2. Stores as `held`: **Runs concurrently**: `known.map(async (tip) => tip && (await git(worktree.path, […`
3. Returns result of: Calls `[...new Set(held.filter((sha): sha is string => Boolean(sha)))].map((sha) => `--negotia…`.

<details>
<summary>Details & Provenance (`client.ts:L357-L361`, status: explained)</summary>

- Raw return type: `Promise<string[]>`
- Source span: `packages/vibestack/src/remote/client.ts:357-361` (offsets `21010..21547`, hash `741ef56c4505`)

</details>

### `fetchAndApply` (function)

- **Inputs:** `boxOf: () => Box`, `worktree: Worktree`, `frame: Offer`, `runId: string`, `sent: Sent | null`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. Sets `local` to ``refs/vibestack-remote/${worktree.key}/${runId}``.
2. Sets `until` to `Date.now() + 180_000`.
3. Stores as `tips`: Awaits `sharedTips(boxOf(), worktree)`. *(callee intent: Commits this machine holds that the box holds too: the snapshots it pushed there, what it was last delivered, and HEAD. A fetch offers only their history, so a repository whose other worktrees hold many commits the box never saw still agrees with the box in one round, instead of giving up and fetching nearly all of history.)*
4. Awaits `retrying(() => git(worktree.path, ["fetch", "-q", "--no-tags", "--no-write-fetch-head",…`. *(callee intent: Retries a transfer through an outage, every 3 s, until `deadline()`; always at least twice.)*
5. **Ensures cleanup afterwards** around:
   1. **If** `sent && !(await basedOn(worktree, frame.base, sent.tree, sent.needs))`:
      1. Returns `false`.
   2. Sets `records` to `{ applied: readState<Applied>("applied", worktree.key) ?? {}, pulled: readState<App…`.
   3. Sets `[mine, other]` to `sent ? [records.applied, records.pulled] : [records.pulled, records.applied]`.
   4. Stores as `{ steps, keptContent }`: Awaits `applyDelta(worktree.path, frame.base, frame.result, "keep-if-edited", (file, entry) => …`.
   5. **Loops (for-of)** over `const step of steps`:
      1. **If** `step.kind !== "write" && step.kind !== "delete"`:
         1. **[Opaque expression]** `continue;` (`client.ts:L376`).
      2. **[Opaque expression]** `delete other[step.path]` (`client.ts:L377`).
      3. **If** `step.kind === "write"`:
         1. Mutates state: mine[step.path] = step.entry.blob.
         **Otherwise:**
            1. **[Opaque expression]** `delete mine[step.path]` (`client.ts:L379`).
   6. **Loops (for-of)** over `const [kind, record] of Object.entries(records)`:
      1. Stores as `names`: Calls `Object.keys(record)`.
      2. **Loops (for-of)** over `const name of names.slice(0, Math.max(0, names.length - APPLIED…`:
         1. **[Opaque expression]** `delete record[name]` (`client.ts:L383`).
      3. Calls `writeState(kind, worktree.key, record)`.
   7. **If** `sent`:
      1. Calls `writeState("delivered", worktree.key, frame.result)`.
   8. Stores as `changed`: Calls `steps.filter((step) => step.kind === "write" || step.kind === "delete")`.
   9. **If** `changed.length`:
      1. Calls `note(`${changed.length} file${changed.length === 1 ? "" : "s"} updated from the box${ch…`.
   10. **If** `keptContent.size`:
      1. Stores as `keptRoot`: Calls `path.join(worktree.gitDir, "vibestack-remote", "kept")`.
      2. Stores as `dir`: Calls `path.join(keptRoot, runId)`.
      3. **Loops (for-of)** over `const [file, body] of keptContent`:
         1. Calls `fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })`.
         2. Calls `fs.writeFileSync(path.join(dir, file), body)`.
      4. Sets `cutoff` to `Date.now() - 30 * 24 * 60 * 60 * 1000`.
      5. **Runs protected scope** with failure handling:
         1. **Loops (for-of)** over `const entry of fs.readdirSync(keptRoot)`:
            1. **If** `entry === runId`:
               1. **[Opaque expression]** `continue;` (`client.ts:L399`).
            2. Stores as `full`: Calls `path.join(keptRoot, entry)`.
            3. Stores as `stat`: Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
            4. **If** `stat && stat.mtimeMs < cutoff`:
               1. Calls `fs.rmSync(full, { recursive: true, force: true })`.
         **On failure** (`any exception`): handles via `undefined`.
      6. Sets `kept` to `[...keptContent.keys()]`.
      7. Calls `note(`kept your local edits to ${kept.slice(0, 5).join(", ")}${kept.length > 5 ? ` and …`.
   11. Returns `true`.
   **Always afterwards (finally):**
      1. Awaits `git(worktree.path, ["update-ref", "-d", local]).catch(() => undefined)`.

<details>
<summary>Details & Provenance (`client.ts:L363-L413`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/remote/client.ts:363-413` (offsets `21549..24770`, hash `b13e45786ea3`)

</details>

### `liveSync` (function)

- **Author intent (jsdoc):** Live sync for dev servers: hands `onSnapshot` the worktree's files again and again while `linked()`, through `queue`, until the returned function is called. Polling is the floor (fseventsd drops events on a loaded Mac); fs.watch only speeds it up.
- **Inputs:** `worktree: Worktree`, `include: readonly string[]`, `linked: () => boolean`, `queue: (task: () => Promise<void>) => void`, `onSnapshot: (next: Snapshot) => Promise<boolean>`
- **Contract (declared/inferred):** Returns `() => void`

**Execution sequence:**
1. Sets `busy` to `false`.
2. Sets `interval` to `2000`.
3. Sets `poller` to `null`.
4. Sets `debounce` to `null`.
5. Sets `watcher` to `null`.
6. Sets `tick` to `() => { if (busy || !linked()) return; busy = true; queue(async () => { const start…`.
7. Sets `schedule` to `() => { poller = setTimeout(() => { tick(); schedule(); }, interval); }`.
8. Calls `schedule()`.
9. **Runs protected scope** with failure handling:
   1. Mutates state: watcher = fs.watch(worktree.path, { recursive: true }, (_event, file)….
   **On failure** (`any exception`): handles via `undefined`.
10. Closes `watcher`.
11. **If** `debounce`:
   1. Calls `clearTimeout(debounce)`.
12. **If** `poller`:
   1. Calls `clearTimeout(poller)`.

<details>
<summary>Details & Provenance (`client.ts:L421-L457`, status: explained)</summary>

- Raw return type: `() => void`
- Source span: `packages/vibestack/src/remote/client.ts:421-457` (offsets `25040..26594`, hash `58d7b75361c8`)

</details>

### `feedInput` (function)

- **Author intent (jsdoc):** Hands piped stdin to the box: what was read before the run started, then each chunk as it comes.
- **Inputs:** `input: Input`, `toBox: (frame: ToBox) => void`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const chunk of input.chunks`:
   1. Calls `toBox({ t: "stdin", data: chunk.toString("base64") })`.
2. **If** `input.ended`:
   1. Calls `toBox({ t: "stdin-end" })`.
3. Mutates state: input.sink = toBox.
4. **If** `!input.ended`:
   1. Calls `process.stdin.resume()`.

<details>
<summary>Details & Provenance (`client.ts:L486-L491`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/client.ts:486-491` (offsets `28237..28507`, hash `0b0cf8a53747`)

</details>

### `accepted` (function)

- **Author intent (jsdoc):** The box has the input sent so far: a retried attempt need not send it again.
- **Inputs:** `input: Input`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: input.accepted = true.
2. Mutates state: input.chunks.length = 0.
3. Mutates state: input.bufferedBytes = 0.

<details>
<summary>Details & Provenance (`client.ts:L494-L498`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/client.ts:494-498` (offsets `28593..28707`, hash `1e6984fb4fac`)

</details>

### `bringBack` (function)

- **Author intent (jsdoc):** Brings a run's result back, and says why when it did not.
- **Inputs:** `boxOf: () => Box`, `worktree: Worktree`, `frame: Offer`, `runId: string`, `sent: Sent`, `label: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. **If** `await fetchAndApply(boxOf, worktree, frame, runId, sent)`:
      1. Returns `void`.
   2. Calls `note(`the files \`${label}\` wrote are not brought back: the box ran it on other files …`.
   **On failure** (`error (error)`):
      1. Calls `note(`the files \`${label}\` wrote could not be brought back (${(error as Error).messag…`.

<details>
<summary>Details & Provenance (`client.ts:L501-L508`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/client.ts:501-508` (offsets `28774..29323`, hash `661ac17b147e`)

</details>

### `ago` (function)

- **Inputs:** `since: number`, `now: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${Math.max(0, Math.round((now - since) / 60_000))}m``.

<details>
<summary>Details & Provenance (`client.ts:L515`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/client.ts:515-515` (offsets `29633..29736`, hash `97600ba90d55`)

</details>

### `awake` (function)

- **Author intent (jsdoc):** Time this machine was awake: it stands still while the laptop sleeps, so an outage is never counted through a sleep.
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns result of: Calls `performance.now()`.

<details>
<summary>Details & Provenance (`client.ts:L517`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/client.ts:517-517` (offsets `29861..29899`, hash `f3873076d813`)

</details>

### `Outage.failed` (exported method)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `slept` to `Date.now() - this.clocks.wall - (awake() - this.clocks.awake) > 60_000`.
2. Mutates state: this.clocks = { wall: Date.now(), awake: awake() }.
3. Mutates state: this.tries = slept ? 1 : this.tries + 1.
4. Mutates state: this.began ??= awake().

<details>
<summary>Details & Provenance (`client.ts:L527-L532`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/client.ts:527-532` (offsets `30301..30534`, hash `a4d1033403b3`)

</details>

### `Outage.over` (exported method)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: this.began = null.
2. Mutates state: this.tries = 0.

<details>
<summary>Details & Provenance (`client.ts:L534`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/client.ts:534-534` (offsets `30538..30583`, hash `07175560ce4f`)

</details>

### `Outage.lasted` (exported method)

- **Inputs:** `ms: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `this.began !== null && awake() > this.began + ms`.

<details>
<summary>Details & Provenance (`client.ts:L535`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/client.ts:535-535` (offsets `30586..30665`, hash `650338c39b99`)

</details>

### `Outage.hopeless` (exported method)

- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `this.lasted(GIVE_UP_MS) && this.tries >= GIVE_UP_TRIES`.

<details>
<summary>Details & Provenance (`client.ts:L536`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/client.ts:536-536` (offsets `30668..30745`, hash `f1ed13be04bd`)

</details>

### `createOutbox` (function)

- **Inputs:** `getLink: () => ChildProcess | null`, `input: Input | null`
- **Contract (declared/inferred):** Returns `{ writeLink: (line: string) => void; toBox(frame: ToBox): void; ack(n: number): void; replay(): void; linkClosed(): void; }`

**Execution sequence:**
1. Sets `entries` to `[]`.
2. Sets `outboxBytes` to `0`.
3. Sets `linkPaused` to `false`.
4. Sets `stdinBackpressured` to `false`.
5. Sets `sentN` to `0`.
6. Sets `updateStdinFlow` to `() => { if (!input || input.ended) return; const congested = linkPaused || outboxBy…`.
7. Sets `writeLink` to `(line: string) => { const activeLink = getLink(); if (!activeLink || activeLink.std…`.
8. **Implements service methods:**
   **Method** `toBox(frame)`:
      1. **If** `frame.t !== "stdin"`:
         1. Calls `debug(`→ ${frame.t}`)`. *(callee intent: VIBESTACK_REMOTE_DEBUG=1 traces frames and phases with milliseconds since start.)*
      2. Stores as `line`: Calls `encode(frame, ++sentN)`.
      3. Stores as `bytes`: Calls `Buffer.byteLength(line)`.
      4. Calls `entries.push({ n: sentN, line, bytes })`.
      5. Mutates state: outboxBytes += bytes.
      6. Calls `writeLink(line)`.
      7. Calls `updateStdinFlow()`.
   **Method** `ack(n)`:
      1. Mutates state: entries = entries.filter((entry) => entry.n > n).
      2. Mutates state: outboxBytes = entries.reduce((sum, entry) => sum + entry.bytes, 0).
      3. Calls `updateStdinFlow()`.
   **Method** `replay()`:
      1. **Loops (for-of)** over `const entry of entries`:
         1. Calls `writeLink(entry.line)`.
   **Method** `linkClosed()`:
      1. Mutates state: linkPaused = false.

<details>
<summary>Details & Provenance (`client.ts:L543-L592`, status: explained)</summary>

- Raw return type: `{ writeLink: (line: string) => void; toBox(frame: ToBox): void; ack(n: number): void; replay(): void; linkClosed(): void; }`
- Source span: `packages/vibestack/src/remote/client.ts:543-592` (offsets `30898..32621`, hash `24981533ca5e`)

</details>

### `attempt` (function)

- **Author intent (jsdoc):** One run, over as many ssh links as it takes. Frames to the box are numbered and kept until it acknowledges them; a new link says which box frame it saw last, so nothing is lost or repeated. The run is a job on the box that outlives every link and this client: this side reconnects through any outage, and leaves the job only on a signal or once it has the result.
- **Inputs:** `{ worktree, agent, box: firstBo…: Session`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Attempt>`

**Execution sequence:**
1. Sets `start` to `"start" in target ? target : null`.
2. Sets `tail` to `"attach" in target ? target.tail : JOIN_TAIL`.
3. Stores as `client`: Calls `randomBytes(8).toString("hex")`.
4. Sets `runId` to `"attach" in target ? target.attach : `${Date.now().toString(36)}-${randomBytes(6).t…`.
5. Stores as `label`: Calls `argv.join(" ")`.
6. Sets `box` to `firstBox`.
7. Sets `forwards` to `new Forwards(box, needs.watch || Boolean(process.env.VIBESTACK_REMOTE_DEBUG))`.
8. Sets `ending` to `{ record: null, fatal: null, unsent: null, refused: null }`.
9. Sets `over` to `() => Boolean(ending.record || ending.fatal)`.
10. Sets `onlyHeartbeat` to `false`.
11. Sets `lastTree` to `snap.tree`.
12. Stores as `work`: Calls `Promise.resolve()`.
13. Sets `queue` to `(task: () => Promise<void>) => { work = work.then(task).catch((error: unknown) => n…`.
14. Sets `seen` to `0`.
15. Sets `welcomed` to `false`.
16. Sets `attached` to `null`.
17. Sets `trimmed` to `false`.
18. Sets `link` to `null`.
19. Sets `acked` to `0`.
20. Stores as `sender`: Calls `createOutbox(() => link, input)`.
21. Sets `{ writeLink, toBox }` to `sender`.
22. Sets `byeSent` to `false`.
23. Sets `bye` to `() => { if (!byeSent) { byeSent = true; toBox({ t: "bye" }); } }`.
24. Sets `leaving` to `null`.
25. Sets `interrupted` to `false`.
26. Sets `interrupt` to `() => undefined`.
27. Sets `whenInterrupted` to `new Promise<void>((resolve) => { interrupt = () => { interrupted = true; link?.kill…`.
28. Sets `outage` to `new Outage()`.
29. Sets `reconnects` to `0`.
30. Sets `toldAt` to `0`.
31. Sets `recoveredAt` to `0`.
32. Sets `onFrame` to `(frame: FromBox) => { if (frame.t !== "out" && frame.t !== "err") debug(`← ${frame.…`.
33. Sets `connect` to `() => new Promise<LinkEnd>((resolve) => { const fresh = start && !welcomed ? ` new …`.
34. Sets `onSignal` to `(name: "SIGINT" | "SIGTERM") => { if (leaving) { if (leaving === "cancel" && welcom…`.
35. Sets `sigint` to `() => onSignal("SIGINT")`.
36. Sets `sigterm` to `() => onSignal("SIGTERM")`.
37. Calls `process.on("SIGINT", sigint)`.
38. Calls `process.on("SIGTERM", sigterm)`.
39. Calls `process.on("SIGHUP", sigterm)`.
40. Stores as `heartbeat`: Calls `setInterval(() => { void keepAlive(box).catch(() => undefined); }, 60_000)`.
41. Sets `stopSync` to `needs.watch ? liveSync(worktree, needs.include, () => link !== null, queue, async (…`.
42. Sets `outcome` to `input?.overflowed ? { kind: "unreachable", detail: STDIN_OVERFLOW } : null`.
43. **If** `!outcome`:
   1. **If** `start`:
      1. Calls `toBox({ t: "start", run: start.start })`.
   2. **If** `input`:
      1. Calls `feedInput(input, toBox)`. *(callee intent: Hands piped stdin to the box: what was read before the run started, then each chunk as it comes.)*
44. **Loops (while)** over `!outcome`:
   1. Sets `end` to `interrupted ? null : await Promise.race([connect(), whenInterrupted.then(() => null…`.
   2. **If** `ending.refused`:
      1. Mutates state: outcome = { kind: "left", message: ending.refused }.
      2. **[Opaque expression]** `break;` (`client.ts:L815`).
   3. **If** `over() && (interrupted || end?.gone || leaving === "detach" || (byeSent && end?…`:
      1. **[Opaque expression]** `break;` (`client.ts:L817`).
   4. **If** `ending.unsent`:
      1. Mutates state: outcome = { kind: "left", message: `could not send this worktree's fi….
      2. **[Opaque expression]** `break;` (`client.ts:L818`).
   5. **If** `end && end.left !== null`:
      1. Calls `note(`left run ${runId}: \`${label}\` keeps running on the box for ${end.left} other cl…`.
      2. Mutates state: outcome = { kind: "done", code: 130 }.
      3. **[Opaque expression]** `break;` (`client.ts:L822`).
   6. **If** `leaving === "detach"`:
      1. Sets `warning` to `onlyHeartbeat ? " The box cannot keep itself on and may stop at its idle limit befo…`.
      2. Mutates state: outcome = { kind: "left", message: `detached: \`${label}\` keeps runn….
      3. **[Opaque expression]** `break;` (`client.ts:L827`).
   7. **If** `leaving === "cancel" && (interrupted || !welcomed || end?.gone || end?.down)`:
      1. Mutates state: outcome = { kind: "done", code: 130 }.
      2. **[Opaque expression]** `break;` (`client.ts:L830`).
   8. **If** `!end`:
      1. **[Opaque expression]** `continue;` (`client.ts:L831`).
   9. **If** `end.down`:
      1. Mutates state: outcome = { kind: "down", detail: end.down }.
      2. **[Opaque expression]** `break;` (`client.ts:L833`).
   10. **If** `end.gone`:
      1. Mutates state: outcome = { kind: "gone", gone: end.gone }.
      2. **[Opaque expression]** `break;` (`client.ts:L834`).
   11. **If** `!welcomed && end.code === 199 && !end.sawLine`:
      1. Mutates state: outcome = { kind: "no-agent" }.
      2. **[Opaque expression]** `break;` (`client.ts:L835`).
   12. Sets `detail` to `end.stderr.trim().split("\n").at(-1) || `ssh exited ${end.code}``.
   13. Calls `outage.failed()`.
   14. **If** `!welcomed && outage.lasted(20_000)`:
      1. Mutates state: outcome = { kind: "unreachable", detail }.
      2. **[Opaque expression]** `break;` (`client.ts:L838`).
   15. **If** `welcomed && !over() && !onlyHeartbeat && outage.hopeless()`:
      1. Mutates state: outcome = { kind: "left", message: `detached: could not reach the box….
      2. **[Opaque expression]** `break;` (`client.ts:L839`).
   16. **If** `over() && outage.lasted(60_000)`:
      1. **[Opaque expression]** `break;` (`client.ts:L841`).
   17. **If** `over()`:
      1. Calls `debug("the link closed before bye; reconnecting to release the run")`. *(callee intent: VIBESTACK_REMOTE_DEBUG=1 traces frames and phases with milliseconds since start.)*
      **Otherwise:**
         1. **If** `reconnects === 0`:
            1. Calls `note(welcomed ? `connection to the box dropped (${detail}); \`${label}\` keeps running …`.
            2. Mutates state: toldAt = Date.now().
            **Otherwise:**
               1. **If** `Date.now() - toldAt >= 5 * 60_000`:
                  1. Calls `note(`still disconnected after ${outage.length}; nothing is lost`)`.
                  2. Mutates state: toldAt = Date.now().
   18. **Races concurrently (first completion wins)**: `[sleep(Math.min(10_000, 1000 * 2 ** reconnects++)), whenInt…`
   19. **If** `!end.sawLine && !interrupted && Date.now() - recoveredAt > 60_000`:
      1. Mutates state: recoveredAt = Date.now().
      2. Mutates state: box = await Promise.race([recover(box).catch(() => box), whenInte….
      3. Mutates state: forwards.box = box.
45. **If** `input`:
   1. Mutates state: input.sink = null.
   2. **If** `!input.accepted && !input.ended && input.bufferedBytes >= MAX_PRE_WELCOME_STDIN…`:
      1. Calls `process.stdin.pause()`.
46. Calls `stopSync()`.
47. **Loops (for-of)** over `const [sig, fn] of [["SIGINT", sigint], ["SIGTERM", sigterm], ["SIGH…`:
   1. Calls `process.off(sig, fn)`.
48. **[Opaque expression]** `work` (`client.ts:L863`).
49. Calls `clearInterval(heartbeat)`.
50. Awaits `forwards.closeAll()`.
51. **If** `outcome`:
   1. Returns `outcome`.
52. Sets `{ record, fatal }` to `ending`.
53. **If** `record`:
   1. Awaits `appendRun(record, box, worktree)`.
   2. Calls `explain(record)`.
   3. Returns `{ kind: "done", code: record.exitCode, ...(record.facts ? { facts: record.facts } : {}) }`.
54. Calls `note(`box error: ${fatal}`)`.
55. Returns `{ kind: "done", code: 1 }`.

<details>
<summary>Details & Provenance (`client.ts:L601-L875`, status: partial)</summary>

- Raw return type: `Promise<Attempt>`
- Source span: `packages/vibestack/src/remote/client.ts:601-875` (offsets `33010..48163`, hash `c0f89e3c6a2b`)

</details>

### `appendRun` (function)

- **Inputs:** `record: RunRecord`, `box: Box`, `worktree: Worktree`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Stores as `file`: Calls `path.join(ensureDir(cacheDir()), "runs.jsonl")`.
2. Awaits `appendJsonlRotated(file, { ...record, box: box.name, repo: worktree.repoKey }, path.joi…`.

<details>
<summary>Details & Provenance (`client.ts:L877-L880`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/client.ts:877-880` (offsets `48165..48437`, hash `62bf37f904b9`)

</details>

### `explain` (function)

- **Inputs:** `record: RunRecord`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `record.outcome === "oom"`:
   1. Sets `command` to `record.script ?? record.argv.join(" ")`.
   2. Sets `key` to ``remote.${record.script ? `commands.${record.script}.` : ""}memoryGb``.
   3. Calls `note(`${oomAdvice({ command, cause: record.oomCause, limitBytes: record.limitBytes, req…`.
2. **If** `record.waitedMs > 5000`:
   1. Calls `note(`waited ${(record.waitedMs / 1000).toFixed(0)}s for memory on the box`)`.

<details>
<summary>Details & Provenance (`client.ts:L882-L889`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/client.ts:882-889` (offsets `48439..48943`, hash `d6425ca2698c`)

</details>

### `indexFileOf` (exported function)

- **Inputs:** `worktree: Worktree`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(worktree.gitDir, "vibestack-remote.index")`.

<details>
<summary>Details & Provenance (`client.ts:L891`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/client.ts:891-891` (offsets `48945..49049`, hash `a376e7fb7793`)

</details>

### `boxContext` (function)

- **Inputs:** `worktree: Worktree`
- **Contract (declared/inferred):** Returns `{ provider: Provider; want: BoxWant; machine: MachineConfig; }`

**Execution sequence:**
1. Stores as `machine`: Calls `loadMachine()`.
2. Stores as `marker`: Calls `readMarker(worktree)`.
3. Stores as `provider`: Calls `providerFor(machine, marker)`.
4. Sets `want` to `{ worktree, ...boxRequirements(readProjectLayers(worktree)), pinned: marker?.box ??…`.
5. Returns `{ provider, want, machine }`.

<details>
<summary>Details & Provenance (`client.ts:L893-L899`, status: explained)</summary>

- Raw return type: `{ provider: Provider; want: BoxWant; machine: MachineConfig; }`
- Source span: `packages/vibestack/src/remote/client.ts:893-899` (offsets `49051..49432`, hash `7a00fb15228b`)

</details>

### `acquireBox` (exported function)

- **Author intent (jsdoc):** Resolves the box this worktree runs on, sized for the project's largest remote command: a worktree keeps one box, so sizing it for whichever command happened to run first would leave later, larger ones without room.
- **Inputs:** `worktree: Worktree`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ box: Box; provider: Provider; want: BoxWant; machine: MachineConfig; }>`

**Execution sequence:**
1. Stores as `{ provider, want, machine }`: Calls `boxContext(worktree)`.
2. Returns `{ box: await provider.acquire(want), provider, want, machine }`.

<details>
<summary>Details & Provenance (`client.ts:L906-L909`, status: explained)</summary>

- Raw return type: `Promise<{ box: Box; provider: Provider; want: BoxWant; machine: MachineConfig; }>`
- Source span: `packages/vibestack/src/remote/client.ts:906-909` (offsets `49667..49938`, hash `fce438db2794`)

</details>

### `exists` (function)

- **Inputs:** `root: string`, `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `fs.existsSync(path.join(root, file))`.

<details>
<summary>Details & Provenance (`client.ts:L911`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/client.ts:911-911` (offsets `49940..50024`, hash `3e9d7300a8b5`)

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
<summary>Details & Provenance (`client.ts:L912`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/client.ts:912-912` (offsets `50025..50131`, hash `1f7319ee8ca5`)

</details>

### `remoteNeedsChromium` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `raw`: Calls `readText(path.join(root, "vibestack.json"))`.
2. **If** `!raw`:
   1. Returns `true`.
3. Sets `config` to `undefined`.
4. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(raw)`.
   2. **If** `!parsed || typeof parsed !== "object" || Array.isArray(parsed)`:
      1. Returns `true`.
   3. Mutates state: config = parsed as Record<string, unknown>.
   **On failure** (`any exception`):
      1. Returns `true`.
5. Sets `stages` to `config.stages`.
6. Sets `defaults` to `config.defaults`.
7. Sets `defaultStages` to `defaults?.stages`.
8. **If** `stages?.explore === "skip" || defaultStages?.explore === "skip"`:
   1. Returns `false`.
9. Sets `explore` to `config.explore`.
10. **If** `explore?.command || explore?.url`:
   1. Returns `true`.
11. Sets `lang` to `typeof defaults?.lang === "string" ? defaults.lang : undefined`.
12. Sets `nonWebLangs` to `new Set(["rust", "python", "solidity", "solana", "swift", "kotlin", "specs-only"])`.
13. **If** `lang && nonWebLangs.has(lang)`:
   1. Sets `owners` to `(config.spec as Record<string, unknown> | undefined)?.owners ?? {}`.
   2. Returns result of: Calls `Object.values(owners).some((entry) => { if (!entry || typeof entry !== "object") return…`.
14. Returns `true`.

<details>
<summary>Details & Provenance (`client.ts:L920-L952`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/client.ts:920-952` (offsets `50714..52429`, hash `0c02d81f5ed2`)

</details>

### `defaultProvision` (exported function)

- **Author intent (jsdoc):** Provisioning for a project that names none. A project on vibestack, and vibestack's own checkout, run `doctor --install`, which installs every tool `pnpm check` runs through vibestack's own Playwright and Quint. Non-Node repos with `vibestack.json` or `spec/` use global `vibestack doctor --install` instead of pnpm. Any other project gets Playwright's Chromium when its root declares Playwright and explore is not skipped, and Quint's evaluator where its lockfile has Quint.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `hasPkg`: Calls `exists(root, "package.json")`.
2. Sets `manifest` to `hasPkg ? JSON.parse(readText(path.join(root, "package.json")) || "{}") as Record<st…`.
3. Sets `declares` to `(name: string) => ["dependencies", "devDependencies"].some((field) => manifest[fiel…`.
4. **If** `exists(root, "packages/vibestack/src/spec.ts")`:
   1. Returns `["node packages/vibestack/src/spec.ts doctor --install"]`.
5. **If** `declares("vibestack")`:
   1. Returns `["pnpm exec vibestack doctor --install"]`.
6. **If** `!hasPkg && (exists(root, "vibestack.json") || exists(root, "spec"))`:
   1. Returns `["vibestack doctor --install"]`.
7. Returns `[ ...((declares("playwright") || declares("@playwright/test")) && remoteNeedsChromium(roo…`.

<details>
<summary>Details & Provenance (`client.ts:L961-L972`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/client.ts:961-972` (offsets `52930..53914`, hash `f034dc7b3a52`)

</details>

### `upstreamOf` (function)

- **Author intent (jsdoc):** The newest commit of HEAD's history that origin has, as far as this clone's remote-tracking branches say; null when they say nothing. A box fetches it, and everything before it, from origin itself.
- **Inputs:** `worktree: Worktree`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | null>`

**Execution sequence:**
1. Stores as `listed`: Awaits `git(worktree.path, ["rev-list", "--boundary", "HEAD", "--not", "--remotes=origin"]).the…`.
2. **If** `listed === null`:
   1. Returns `null`.
3. **If** `listed === ""`:
   1. Returns `(await git(worktree.path, ["rev-parse", "--verify", "-q", "HEAD"]).then((out) => out.toSt…`.
4. Returns `listed.split("\n").find((line) => line.startsWith("-"))?.slice(1) ?? null`.

<details>
<summary>Details & Provenance (`client.ts:L981-L986`, status: explained)</summary>

- Raw return type: `Promise<string | null>`
- Source span: `packages/vibestack/src/remote/client.ts:981-986` (offsets `54334..54836`, hash `8b5a0ca9bfa6`)

</details>

### `noteSubmodules` (function)

- **Author intent (jsdoc):** Says which submodules hold changes the box will not see: it checks out their committed state.
- **Inputs:** `worktree: Worktree`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **If** `!exists(worktree.path, ".gitmodules")`:
   1. Returns `void`.
2. Stores as `paths`: Calls `(await git(worktree.path, ["submodule", "status"])).toString().split("\n").flatMap((lin…`.
3. **If** `!paths.length`:
   1. Returns `void`.
4. Stores as `changed`: Calls `(await git(worktree.path, ["diff", "--name-only", "--ignore-submodules=none", "HEAD", "…`.
5. **If** `changed`:
   1. Calls `note(`uncommitted changes in ${changed.split("\n").join(", ")} are not sent to the box`)`.

<details>
<summary>Details & Provenance (`client.ts:L989-L996`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/client.ts:989-996` (offsets `54939..55584`, hash `59849dd5d33e`)

</details>

### `sweepLater` (function)

- **Author intent (jsdoc):** `gc --stopped` in a process of its own, at most every six hours: deleting long-stopped sandboxes is no command's to wait on.
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `Date.now() - (readState<{ at?: number }>("sweep", "boat")?.at ?? 0) < SWEEP_EVE…`:
   1. Returns `void`.
2. Calls `writeState("sweep", "boat", { at: Date.now() })`.
3. Stores as `cli`: Calls `path.join(import.meta.dirname, import.meta.filename.endsWith(".js") ? "cli.js" : "cli.t…`.
4. Calls `spawn(process.execPath, [cli, "gc", "--stopped"], { detached: true, stdio: "ignore" }).…`.

<details>
<summary>Details & Provenance (`client.ts:L1001-L1006`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/client.ts:1001-1006` (offsets `55757..56137`, hash `a21f387d40b4`)

</details>

### `runRemote` (exported function)

- **Inputs:** `inv: Invocation`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `layers`: Calls `readProjectLayers(inv.worktree, defaultProvision)`.
2. Stores as `needs`: Calls `requirementsFor(layers, inv.script)`.
3. Stores as `indexFile`: Calls `indexFileOf(inv.worktree)`.
4. Stores as `[snap, acquired, upstream]`: **Runs concurrently**: `snapshot({ worktree: inv.worktree.path, indexFile }, { incl…`, `acquireBox(inv.worktree).then((value) => ({ ok: true as con…`, `upstreamOf(inv.worktree)`, `noteSubmodules(inv.worktree).catch(() => undefined)`
5. Calls `debug(`snapshot ${snap.commit.slice(0, 8)}, box ${acquired.ok ? acquired.value.box.name…`. *(callee intent: VIBESTACK_REMOTE_DEBUG=1 traces frames and phases with milliseconds since start.)*
6. **If** `snap.skipped.length`:
   1. Calls `note(`not sent (over 50 MB): ${snap.skipped.join(", ")}`)`.
7. **If** `!acquired.ok`:
   1. Returns result of: Calls `unavailable(inv, acquired.error.message)`.
8. Sets `{ box }` to `acquired.value`.
9. Sets `{ provider, want, machine }` to `acquired.value`.
10. Stores as `seededKey`: Calls `digest(`${box.name} ${inv.worktree.repoKey}`)`.
11. Stores as `seeded`: Calls `readState<Seeded>("seeded", seededKey)`.
12. Stores as `files`: Calls `agentFiles()`.
13. Stores as `agent`: Calls `agentDigest(files)`.
14. Sets `early` to `seeded && (upstream === null || seeded.upstreams?.includes(upstream)) ? pushEarly(b…`.
15. **[Opaque expression]** `void provider.keepAlive(box, want).catch(() => undefined)` (`client.ts:L1030`).
16. **Runs protected scope** with failure handling:
   1. Awaits `installAgent(box, machine, false, keptBy(provider, inv.worktree), files, agent)`. *(callee intent: Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.)*
   **On failure** (`any exception`):
      1. Mutates state: box = await provider.recover(want, box).catch(() => box).
      2. **Runs protected scope** with failure handling:
         1. Awaits `installAgent(box, machine, true, keptBy(provider, inv.worktree), files, agent)`. *(callee intent: Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.)*
         **On failure** (`error (retryError)`):
            1. Returns result of: Calls `unavailable(inv, (retryError as Error).message)`.
17. Calls `debug("agent ready")`. *(callee intent: VIBESTACK_REMOTE_DEBUG=1 traces frames and phases with milliseconds since start.)*
18. Sets `input` to `process.stdin.isTTY ? null : { chunks: [], bufferedBytes: 0, overflowed: false, acc…`.
19. **If** `input`:
   1. Calls `process.stdin.on("data", (chunk: Buffer) => { if (input.sink) { if (!input.accepted && …`.
   2. Calls `process.stdin.once("end", () => { input.ended = true; input.sink?.({ t: "stdin-end" });…`.
20. Stores as `env`: Calls `runEnv(inv.env, needs)`. *(callee intent: Environment the run inherits: the project's named variables and terminal hints from the shell, then the values the project sets itself.)*
21. Sets `request` to `{ agent, repoKey: inv.worktree.repoKey, key: inv.worktree.key, worktree: inv.worktr…`.
22. **Ensures cleanup afterwards** around:
   1. Sets `tried` to `new Set<Attempt["kind"]>()`.
   2. **Loops (for)** over `; ; `:
      1. Stores as `result`: Awaits `attempt({ worktree: inv.worktree, agent, box, needs, argv: inv.argv, target: { start: r…`. *(callee intent: One run, over as many ssh links as it takes. Frames to the box are numbered and kept until it acknowledges them; a new link says which box frame it saw last, so nothing is lost or repeated. The run is a job on the box that outlives every link and this client: this side reconnects through any outage, and leaves the job only on a signal or once it has the result.)*
      2. **If** `result.kind === "done"`:
         1. Calls `writeState("seeded", seededKey, { at: new Date().toISOString(), upstreams: [...(seeded?…`.
         2. **Runs protected scope** with failure handling:
            1. **If** `result.code === 0 && result.facts`:
               1. Calls `afterRun({ provider, worktree: inv.worktree, facts: result.facts, say: note })`.
            2. **If** `loadMachine().providers[provider.name]?.kind === "boat"`:
               1. Calls `sweepLater()`. *(callee intent: `gc --stopped` in a process of its own, at most every six hours: deleting long-stopped sandboxes is no command's to wait on.)*
            **On failure** (`error (error)`):
               1. Calls `note(`the repository's image was not checked: ${(error as Error).message.split("\n")[0]…`.
         3. Returns `result.code`.
      3. **If** `result.kind === "unreachable"`:
         1. Returns result of: Calls `unavailable(inv, result.detail)`.
      4. **If** `result.kind === "left" || result.kind === "gone"`:
         1. Returns result of: Calls `leave(result)`. *(callee intent: A run this client left, or the box lost: the code says "run the same command again".)*
      5. **If** `tried.has(result.kind)`:
         1. Returns result of: Calls `unavailable(inv, result.kind === "down" ? result.detail : "the box agent did not start")`.
      6. **If** `input?.overflowed && !input.accepted`:
         1. Returns result of: Calls `unavailable(inv, STDIN_OVERFLOW)`.
      7. Calls `tried.add(result.kind)`.
      8. **Runs protected scope** with failure handling:
         1. **If** `result.kind === "down"`:
            1. Mutates state: box = await wake(provider, want, box, result.detail).
         2. Awaits `installAgent(box, machine, result.kind === "no-agent", keptBy(provider, inv.worktree), …`. *(callee intent: Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.)*
         **On failure** (`error (error)`):
            1. **If** `result.kind === "down"`:
               1. Returns result of: Calls `unavailable(inv, (error as Error).message)`.
            2. Calls `note((error as Error).message)`.
   **Always afterwards (finally):**
      1. **If** `input`:
         1. Calls `process.stdin.removeAllListeners("data")`.
         2. Calls `process.stdin.pause()`.

<details>
<summary>Details & Provenance (`client.ts:L1008-L1106`, status: partial)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/client.ts:1008-1106` (offsets `56139..61989`, hash `6dcb8a3ae118`)

</details>

### `leave` (function)

- **Author intent (jsdoc):** A run this client left, or the box lost: the code says "run the same command again".
- **Inputs:** `result: Extract<Attempt, { kind: "left" | "gone" }>`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. **If** `result.kind === "left"`:
   1. Calls `note(result.message)`.
   **Otherwise:**
      1. Sets `{ gone }` to `result`.
      2. Sets `why` to `gone.why === "stopped" ? gone.detail : gone.why === "restarted" ? "it restarted und…`.
      3. Calls `note(`the box no longer has this run (${why}); run the command again`)`.
2. Returns `EXIT_UNAVAILABLE`.

<details>
<summary>Details & Provenance (`client.ts:L1109-L1117`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/client.ts:1109-1117` (offsets `62083..62489`, hash `4962745fc5af`)

</details>

### `wake` (function)

- **Author intent (jsdoc):** The box said it is shutting down: a stopped sandbox answers ssh for minutes, over the connection this client held open and over a new one. Drops that connection and has the provider bring the box back.
- **Inputs:** `provider: Provider`, `want: BoxWant`, `box: Box`, `detail: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Box>`

**Execution sequence:**
1. Calls `note(`${detail}; waking it and starting over`)`.
2. Returns result of: Calls `provider.recover(want, box)`.

<details>
<summary>Details & Provenance (`client.ts:L1123-L1126`, status: explained)</summary>

- Raw return type: `Promise<Box>`
- Source span: `packages/vibestack/src/remote/client.ts:1123-1126` (offsets `62707..62893`, hash `9ca9560f300d`)

</details>

### `cwdOf` (function)

- **Inputs:** `inv: Invocation`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.relative(inv.worktree.path, inv.cwd).split(path.sep).join("/")`.

<details>
<summary>Details & Provenance (`client.ts:L1128`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/client.ts:1128-1128` (offsets `62895..62998`, hash `3655fa759387`)

</details>

### `jobKey` (exported function)

- **Author intent (jsdoc):** Pure. The job a run is: the same worktree, directory, command, script, files and environment make the same job. The files are the snapshot's tree, not its commit, so a `git commit` of them between two runs keeps the job.
- **Inputs:** `inv: Invocation`, `snap: Pick<Snapshot, "tree">`, `env: Readonly<Record<string, string>>`
- **Contract (declared/inferred):** Returns `JobKey`

**Execution sequence:**
1. Stores as `key`: Calls `digest(JSON.stringify([inv.worktree.key, cwdOf(inv), inv.argv, inv.script, snap.tree, O…`.
2. **If** `!isJobKey(key)`:
   1. **Throws** `new Error(`not a job key: ${key}`)`.
3. Returns `key`.

<details>
<summary>Details & Provenance (`client.ts:L1134-L1138`, status: explained)</summary>

- Raw return type: `JobKey`
- Source span: `packages/vibestack/src/remote/client.ts:1134-1138` (offsets `63235..63598`, hash `ac9aca376a09`)

</details>

### `existingBox` (function)

- **Author intent (jsdoc):** The box this worktree already has, for a question about its runs or files. Never creates a sandbox, and resumes a stopped one only when `resume`: otherwise it throws NoBox, which is the answer.
- **Inputs:** `worktree: Worktree`, `resume: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ box: Box; provider: Provider; want: BoxWant; machine: MachineConfig; }>`

**Execution sequence:**
1. Stores as `{ provider, want, machine }`: Calls `boxContext(worktree)`.
2. Stores as `found`: Awaits `provider.existing(want, resume)`.
3. **If** `found.kind !== "box"`:
   1. **Throws** `new NoBox(found.kind, found.kind === "stopped" ? found.name : undefined)`.
4. Returns `{ box: found.box, provider, want, machine }`.

<details>
<summary>Details & Provenance (`client.ts:L1153-L1158`, status: explained)</summary>

- Raw return type: `Promise<{ box: Box; provider: Provider; want: BoxWant; machine: MachineConfig; }>`
- Source span: `packages/vibestack/src/remote/client.ts:1153-1158` (offsets `64269..64613`, hash `5a64fdc55159`)

</details>

### `onBox` (function)

- **Author intent (jsdoc):** Runs `box.ts <args>` on the box this worktree already has, installing the agent first when the box lacks this version. `args` may be made from the box, which a command that names it needs.
- **Inputs:** `worktree: Worktree`, `args: readonly string[] | ((box: Box) => readonly str…`, `options: { resume?: boolean; input?: string; timeoutMs?:…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ stdout: any; box: Box; provider: Provider; want: BoxWant; machine: MachineConfig; }>`

**Execution sequence:**
1. Stores as `found`: Awaits `existingBox(worktree, options.resume ?? false)`. *(callee intent: The box this worktree already has, for a question about its runs or files. Never creates a sandbox, and resumes a stopped one only when `resume`: otherwise it throws NoBox, which is the answer.)*
2. Stores as `files`: Calls `agentFiles()`.
3. Stores as `agent`: Calls `agentDigest(files)`.
4. Sets `runOnce` to `() => sshRun(found.box.ssh, agentCommand(agent, typeof args === "function" ? args(f…`.
5. Awaits `installAgent(found.box, found.machine, false, keptBy(found.provider, worktree), files, …`. *(callee intent: Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.)*
6. Stores as `result`: Awaits `runOnce()`.
7. **If** `result.code !== 0 && (result.code === 127 || /No such file or directory|Cannot …`:
   1. Awaits `installAgent(found.box, found.machine, true, keptBy(found.provider, worktree), files, a…`. *(callee intent: Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.)*
   2. Mutates state: result = await runOnce().
8. **If** `result.code !== 0`:
   1. **Throws** `new Error(`the box agent failed: ${result.stderr.trim().split("\n").at(-1) ?? `…`.
9. Returns `{ ...found, stdout: result.stdout.toString() }`.

<details>
<summary>Details & Provenance (`client.ts:L1164-L1177`, status: explained)</summary>

- Raw return type: `Promise<{ stdout: any; box: Box; provider: Provider; want: BoxWant; machine: MachineConfig; }>`
- Source span: `packages/vibestack/src/remote/client.ts:1164-1177` (offsets `64818..65922`, hash `fedc81a2a2e3`)

</details>

### `isJobListing` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && typeof (value as JobListing).runId === "st…`.

<details>
<summary>Details & Provenance (`client.ts:L1179-L1181`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/client.ts:1179-1181` (offsets `65924..66263`, hash `bebade8f71ba`)

</details>

### `boxJobs` (exported function)

- **Author intent (jsdoc):** This worktree's jobs on its box: the live ones and the finished ones no client collected, oldest first. `resume`: wake a stopped sandbox to ask.
- **Inputs:** `worktree: Worktree`, `resume: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<JobListing[]>`

**Execution sequence:**
1. Stores as `listed`: Calls `JSON.parse((await onBox(worktree, ["jobs", worktree.key], { resume })).stdout)`.
2. **If** `!Array.isArray(listed) || !listed.every(isJobListing)`:
   1. **Throws** `new Error("the box listed its jobs in a form this client does not read")`.
3. Returns `listed`.

<details>
<summary>Details & Provenance (`client.ts:L1184-L1188`, status: explained)</summary>

- Raw return type: `Promise<JobListing[]>`
- Source span: `packages/vibestack/src/remote/client.ts:1184-1188` (offsets `66417..66773`, hash `b8675d7d2040`)

</details>

### `cancelJob` (exported function)

- **Author intent (jsdoc):** Stops a job on this worktree's box, or forgets a finished one; false when the box has no such job.
- **Inputs:** `worktree: Worktree`, `runId: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<boolean>`

**Execution sequence:**
1. Returns `(JSON.parse((await onBox(worktree, ["cancel", runId])).stdout) as { stopped?: unknown }).…`.

<details>
<summary>Details & Provenance (`client.ts:L1191-L1193`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/remote/client.ts:1191-1193` (offsets `66881..67085`, hash `8780d90624b9`)

</details>

### `sealBox` (exported function)

- **Author intent (jsdoc):** Settles this worktree's box for a snapshot (`box.ts seal`): what the snapshot will hold, or how many runs keep the box from being saved now. Resumes a stopped sandbox, and never creates one: an image is of a box that ran.
- **Inputs:** `worktree: Worktree`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ box: Box; sealed: Sealed; }>`

**Execution sequence:**
1. Stores as `{ node }`: Calls `requirementsFor(readProjectLayers(worktree), null)`.
2. Stores as `{ box, stdout }`: Awaits `onBox(worktree, (target) => ["seal", target.name, worktree.repoKey, worktree.key, node,…`. *(callee intent: Runs `box.ts <args>` on the box this worktree already has, installing the agent first when the box lacks this version. `args` may be made from the box, which a command that names it needs.)*
3. Stores as `sealed`: Calls `JSON.parse(stdout)`.
4. **If** `!isSealed(sealed)`:
   1. **Throws** `new Error("the box sealed itself in a form this client does not read")`.
5. Returns `{ box, sealed }`.

<details>
<summary>Details & Provenance (`client.ts:L1199-L1205`, status: explained)</summary>

- Raw return type: `Promise<{ box: Box; sealed: Sealed; }>`
- Source span: `packages/vibestack/src/remote/client.ts:1199-1205` (offsets `67323..67839`, hash `14be415c7279`)

</details>

### `attachJob` (exported function)

- **Author intent (jsdoc):** `vibestack-remote attach`: follows a job to its end as the command that started it would, exit code included. Its files come back when this worktree still has the files the job runs on.
- **Inputs:** `worktree: Worktree`, `job: JobListing`, `tail: number | undefined`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `needs`: Calls `requirementsFor(readProjectLayers(worktree), job.script)`.
2. Stores as `[snap, acquired]`: **Runs concurrently**: `snapshot({ worktree: worktree.path, indexFile: indexFileOf(…`, `existingBox(worktree, true)`
3. Sets `{ box }` to `acquired`.
4. Sets `{ provider, want, machine }` to `acquired`.
5. Awaits `installAgent(box, machine, false, keptBy(provider, worktree))`. *(callee intent: Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.)*
6. Sets `follow` to `() => attempt({ worktree, agent: agentDigest(agentFiles()), box, needs, argv: job.a…`.
7. Stores as `result`: Awaits `follow()`.
8. Sets `tried` to `new Set<Attempt["kind"]>()`.
9. **Loops (while)** over `(result.kind === "down" || result.kind === "no-agent") && !…`:
   1. Calls `tried.add(result.kind)`.
   2. **If** `result.kind === "down"`:
      1. Mutates state: box = await wake(provider, want, box, result.detail).
   3. Awaits `installAgent(box, machine, result.kind === "no-agent", keptBy(provider, worktree))`. *(callee intent: Bootstrap the box (once) and upload this agent and the machine's home files. One command at a time prepares a box: two bootstraps at once would both move its Node aside, taking it from a run that uses it. With `keep`, a box that woke as a copy of the repository's image then drops what was the saved box's alone, before anything runs on it.)*
   4. Mutates state: result = await follow().
10. **If** `result.kind === "done"`:
   1. Returns `result.code`.
11. **If** `result.kind === "left" || result.kind === "gone"`:
   1. Returns result of: Calls `leave(result)`. *(callee intent: A run this client left, or the box lost: the code says "run the same command again".)*
12. Calls `note(result.kind === "no-agent" ? "the box agent did not start" : `could not reach the …`.
13. Returns `EXIT_UNAVAILABLE`.

<details>
<summary>Details & Provenance (`client.ts:L1211-L1237`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/client.ts:1211-1237` (offsets `68041..69586`, hash `2bdb28abef4f`)

</details>

### `isOffer` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && (["base", "result", "ref"] as const).every…`.

<details>
<summary>Details & Provenance (`client.ts:L1239-L1240`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/client.ts:1239-1240` (offsets `69588..69879`, hash `765df1bf7b14`)

</details>

### `pullOutputs` (exported function)

- **Author intent (jsdoc):** `vsr pull [glob...]`: brings back the lazy outputs this worktree's box holds now, all of them or the ones the globs match, resuming a stopped sandbox for it. A file edited here keeps this machine's version.
- **Inputs:** `worktree: Worktree`, `globs: readonly string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `needs`: Calls `requirementsFor(readProjectLayers(worktree), null)`.
2. Stores as `{ box, stdout }`: Awaits `onBox(worktree, ["pull", worktree.repoKey, worktree.key], { resume: true, input: JSON.s…`. *(callee intent: Runs `box.ts <args>` on the box this worktree already has, installing the agent first when the box lacks this version. `args` may be made from the box, which a command that names it needs.)*
3. Stores as `offer`: Calls `JSON.parse(stdout)`.
4. **If** `!isOffer(offer)`:
   1. Calls `note(`nothing on the box matches${globs.length ? ` ${globs.join(" ")} among` : ""} the …`.
   2. Returns `1`.
5. Calls `note(`pulling ${offer.files} file${offer.files === 1 ? "" : "s"} (${(offer.bytes / 1024…`.
6. Awaits `fetchAndApply(() => box, worktree, offer, `pull-${Date.now().toString(36)}`, null)`.
7. Returns `0`.

<details>
<summary>Details & Provenance (`client.ts:L1246-L1257`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/client.ts:1246-1257` (offsets `70102..70939`, hash `7efdf9dcac85`)

</details>

### `unavailable` (function)

- **Inputs:** `inv: Invocation`, `why: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `machine`: Calls `loadMachine()`.
2. **If** `machine.onUnavailable === "local"`:
   1. Calls `note(`no box available (${why}); running locally`)`.
   2. Returns result of: Calls `runLocal(inv.argv, inv.cwd)`.
3. Calls `note(`no box available: ${why}`)`.
4. Calls `note("wait a minute and retry once; `vibestack-remote doctor` says what is wrong if it …`.
5. Returns `EXIT_UNAVAILABLE`.

<details>
<summary>Details & Provenance (`client.ts:L1259-L1268`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/client.ts:1259-1268` (offsets `70941..71361`, hash `ee7ef875ebf2`)

</details>
