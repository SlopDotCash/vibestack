# prepare.ts

*Source: [packages/vibestack/src/remote/prepare.ts](../../../../../packages/vibestack/src/remote/prepare.ts) · TypeScript · rev `c08c04d7553b`*

## Types & Contracts

- **`SetupStep`** *(interface)* — readonly `command: string`, readonly `inputs: string` · [prepare.ts:51](../../../../../packages/vibestack/src/remote/prepare.ts#L51)
- **`SetupRecord`** *(interface)* — What was run in a worktree, in order. A step is done when its command and the inputs digest both match. (readonly `epoch: string`, readonly `steps: readonly SetupStep[]`) · [prepare.ts:54–58](../../../../../packages/vibestack/src/remote/prepare.ts#L54-L58)
- **`ProvisionRecord`** *(interface)* — What provision left on this box: its commands, the lockfiles and provision inputs it ran against (newest first), and the tool homes it saw afterwards. (readonly `commands: string`, readonly `locks: readonly string[]`, readonly `tools: readonly string[]`, readonly `at: string`) · [prepare.ts:61–66](../../../../../packages/vibestack/src/remote/prepare.ts#L61-L66)
- **`PreparePhase`** *(type)* — "setup" | "provision" | "start" · [prepare.ts:241](../../../../../packages/vibestack/src/remote/prepare.ts#L241)
- **`PrepareFailure`** *(interface)* — The command list that stopped a run before its command, and its exit code. (readonly `phase: PreparePhase`, readonly `command: string`, readonly `code: number`) · [prepare.ts:243](../../../../../packages/vibestack/src/remote/prepare.ts#L243)
- **`PrepareWant`** *(interface)* — readonly `run: RunRequest`, readonly `worktree: string`, readonly `stateDir: string`, readonly `depot: Depot`, readonly `boot: string`, readonly `shell: (command: string) => Promise<number>`, readonly `phase: (phase: PreparePhase, detail: string) => void`, readonly `say: (text: string) => void`, readonly `stopped: () => boolean`, readonly `whenStopped?: Promise<unknown>`, readonly `restored?: () => Promise<void>`, readonly `uptime?: () => number | null` · [prepare.ts:245–263](../../../../../packages/vibestack/src/remote/prepare.ts#L245-L263)

## Behavior

### `HOME`

Calls `os.homedir()` (as `HOME`).

*Source: [prepare.ts:22](../../../../../packages/vibestack/src/remote/prepare.ts#L22)*

### `ROOT`

Calls `path.join(HOME, ".vibestack")` (as `ROOT`).

*Source: [prepare.ts:23](../../../../../packages/vibestack/src/remote/prepare.ts#L23)*

### `BOOTSTRAP`

Calls `path.join(import.meta.dirname, "bootstrap.sh")` (as `BOOTSTRAP`).

*Source: [prepare.ts:33](../../../../../packages/vibestack/src/remote/prepare.ts#L33)*

### `digest(parts)`

*Takes `parts` (`readonly string[]`).*

Returns the result of `createHash("sha256").update(parts.join("\0")).digest("hex").slice(0, 24)`.

*Source: [prepare.ts:41](../../../../../packages/vibestack/src/remote/prepare.ts#L41)*

### `sleep(ms)`

*Takes `ms` (`number`); returns `Promise<unknown>`.*

Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

*Source: [prepare.ts:42](../../../../../packages/vibestack/src/remote/prepare.ts#L42)*

### `envNonNeg(name, fallback)`

*Takes `name` (`string`) and `fallback` (`number`); returns `number`.*

Sets `raw` to `process.env[name]`, returns `fallback` if `raw` is missing or `raw` is "", calls `Number(raw)` (as `parsed`), and returns `Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback`.

*Source: [prepare.ts:43–48](../../../../../packages/vibestack/src/remote/prepare.ts#L43-L48)*

### `isStrings(value)`

*Takes `value`; returns `boolean`.*

Returns `Array.isArray(value) && value.every((item) => typeof item === "string")`.

*Source: [prepare.ts:49](../../../../../packages/vibestack/src/remote/prepare.ts#L49)*

### `planSetup(recorded, wanted, installed)`

Pure. Keeps the longest prefix of `recorded` that equals `wanted` step for step, when the epoch matches and node_modules exists; the rest run in order.

*Takes `recorded` (`SetupRecord | null`), `wanted` (`SetupRecord`), and `installed` (`boolean`); returns `{ readonly keep: number; readonly run: readonly SetupStep[]; }`.*

- Sets `keep` to `0`.
- **If** `recorded` and `installed` and `recorded.epoch` is `wanted.epoch`:
  - Sets `same` to `(i: number) => recorded.steps[i]?.command === wanted.steps[i]!.command && recorded.…`.
  - **For keep < wanted.steps.length && same(keep):**
    - Increments `keep`.
- Returns `{ keep, run: wanted.steps.slice(keep) }`.

*Source: [prepare.ts:69–76](../../../../../packages/vibestack/src/remote/prepare.ts#L69-L76)*

### `isToolDir(tool)`

A tool directory a provision record keeps: not a hidden one a tool makes and prunes itself (`programs/.corrupt-*`), nor the package database's size and time an older record holds.

*Takes `tool` (`string`); returns `boolean`.*

Returns `!tool.startsWith("dpkg ") && !path.basename(tool).startsWith(".")`.

*Source: [prepare.ts:79](../../../../../packages/vibestack/src/remote/prepare.ts#L79)*

### `provisionDue(record, commands, locks, tools)`

Pure. Provision runs when its commands changed, when it never ran against these lockfiles and provision inputs (its commands read node_modules and vendored source: Playwright's browser, the Quint evaluator's version, the Dafny a vendored doctor.ts names), or when a tool home lost something it held. An apt upgrade, another repository's provision included, is none of these.

*Takes `record` (`ProvisionRecord | null`), `commands` (`string`), `locks` (`string`), and `tools` (`readonly string[]`); returns `boolean`.*

Returns `true` if `record` is missing or false or `record.commands` is not `commands` or `!record.locks.includes(locks)`, sets `now` to `new Set(tools)`, and returns the result of `record.tools.some((tool) => isToolDir(tool) && !now.has(tool))`.

*Source: [prepare.ts:88–92](../../../../../packages/vibestack/src/remote/prepare.ts#L88-L92)*

### `toolFingerprint(cache, home?)`

The directories, two levels deep, of ms-playwright and vibestack in the commands' `cache` home and of ~/.quint, hidden ones apart. Directories only: the files beside them are caches their tools prune. Directory metadata only, so a disk that is still hydrating is never asked for file contents.

*Takes `cache` (`string`) and optional `home`; returns `string[]`.*

Sets `dirs` to `(dir: string) => { try { return fs.readdirSync(dir, { withFileTypes: true }).filter…`, sets `homes` to `[path.join(cache, "ms-playwright"), path.join(cache, "vibestack"), path.join(home, …`, and returns the result of `homes.flatMap((base) => dirs(base).flatMap((dir) => [dir, ...dirs(dir)])).sort()`.

*Source: [prepare.ts:100–106](../../../../../packages/vibestack/src/remote/prepare.ts#L100-L106)*

### `readJson(file, parse)`

*Takes `file` (`string`) and `parse` (`(value: Record<string, unknown>) => T | null`); returns `T | null`.*

- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(file, "utf8"))` (as `value`).
  - Returns `typeof value === "object" && value !== null && !Array.isArray(value) ? parse(value as Rec…`.
  **On failure:**
    - Returns `null`.

*Source: [prepare.ts:108–113](../../../../../packages/vibestack/src/remote/prepare.ts#L108-L113)*

### `parseSetup(value)`

*Takes `value` (`Record<string, unknown>`); returns `SetupRecord | null`.*

Returns `typeof value.epoch === "string" && Array.isArray(value.steps) && value.steps.every((step:…`.

*Source: [prepare.ts:115–117](../../../../../packages/vibestack/src/remote/prepare.ts#L115-L117)*

### `parseProvision(value)`

*Takes `value` (`Record<string, unknown>`); returns `ProvisionRecord | null`.*

Returns `typeof value.commands === "string" && isStrings(value.locks) && isStrings(value.tools) &&…`.

*Source: [prepare.ts:119–121](../../../../../packages/vibestack/src/remote/prepare.ts#L119-L121)*

### `writeJson(file, value)`

*Takes `file` (`string`) and `value`.*

Returns the result of `writeAtomically(file, JSON.stringify(value))`.

*Source: [prepare.ts:123](../../../../../packages/vibestack/src/remote/prepare.ts#L123)*

### `run(command, args, env?, timeout?)`

*Takes `command` (`string`), `args` (`readonly string[]`), optional `env` (`NodeJS.ProcessEnv`), and optional `timeout` (`number`); returns `Promise<{ ok: boolean; stdout: string; stderr: string; missing: boolean; }>`.*

Returns `new Promise<{ ok: boolean; stdout: string; stderr: string; missing: boolean }>((resolve) …`.

*Source: [prepare.ts:125–130](../../../../../packages/vibestack/src/remote/prepare.ts#L125-L130)*

### `ensureNode(version)`

The bin directory of the exact Node `version`: ~/.vibestack/node-<version>, installed with pnpm by bootstrap.sh when the box lacks it, or the agent's own Node when it is that version. Versions live side by side, so two repositories never reinstall each other's Node.

*Takes `version` (`string`); asynchronously returns `Promise<string>`.*

- Throws `Error` (``invalid node version ${version}``) if `!NODE_VERSION.test(version)`.
- Calls `path.join(ROOT, `node-${version}`)` (as `dir`).
- Calls `path.join(dir, "bin")` (as `bin`).
- Sets `installed` to `() => ["node", "pnpm"].every((tool) => fs.existsSync(path.join(bin, tool)))`.
- Returns `bin` if `installed()`.
- If `process.versions.node` is `version`, returns the result of `path.dirname(process.execPath)`.
- Awaits `withLock(path.join(ROOT, `node-${version}.lock`), async () => { if (installed()) return…`.
- Returns `bin`.

*Source: [prepare.ts:138–151](../../../../../packages/vibestack/src/remote/prepare.ts#L138-L151)*

### `uptimeSeconds()`

*Returns `number | null`.*

- Tries to returns the result of `Number(fs.readFileSync("/proc/uptime", "utf8").split(" ")[0])`; if that fails, returns `null`.

*Source: [prepare.ts:153–155](../../../../../packages/vibestack/src/remote/prepare.ts#L153-L155)*

### `restoring(cli?, known?)`

What `<cli> info self --json` says of this box's disk: whether boat is still copying it in and how far it is, done when its answer says nothing of that (a box not made from a snapshot, an older boat) or it cannot ask (no such command), and null when it did not answer. `known`: the answer this process got from boat moments ago, if any, asked instead.

*Takes optional `cli` (`string`) and optional `known` (`string | null`); asynchronously returns `Promise<{ readonly done: boolean; readonly percent: number | null; } | null>`.*

- Sets `info` to `{ ok: true, stdout: known, missing: false }` when `known` is not null, otherwise `await run(cli, ["inf…`.
- Returns `info.missing ? { done: true, percent: null } : null` if `info.ok` is missing or false.
- **Tries the following:**
  - Calls `JSON.parse(info.stdout)` (as `{ sandbox }`).
  - Returns `{ done: true, percent: null }` if `typeof sandbox?.hydrated` is not "boolean".
  - Returns `{ done: sandbox.hydrated, percent: typeof sandbox.hydration?.percent === "number" ? Math.…`.
  **On failure:**
    - Returns `{ done: true, percent: null }`.

*Source: [prepare.ts:162–170](../../../../../packages/vibestack/src/remote/prepare.ts#L162-L170)*

### `restored(want, waitMs?, pollMs?)`

Waits until boat has finished copying a resumed box's disk in. Until then tool homes, the depot and the worktree are there in part: provision would install again what is on its way, and a check would see its tools replaced under it. Asked through the CLI that keeps the box on, on every run: a resume can keep the boot while the disk is copied in again. Says so each minute it waits; gives up after `waitMs`, when `stop` resolves, when the CLI cannot say, or when it leaves `RESTORE_UNANSWERED` questions in a row unanswered.

*Takes `want` (`{ readonly cli: string; readonly say: (text: string) => voi…`), optional `waitMs` (`number`), and optional `pollMs` (`number`).*

- Sets `stopped` to `false`.
- Reads `void want.stop.then(() => { stopped = true; })`.
- Calls `Date.now()` (as `began`).
- Sets `known` to `want.known ?? null`.
- Sets `unanswered` to `0`.
- **For let saidAt = -Infinity; !stopped; await Promise.race([sleep(una…:**
  - Awaits `restoring(want.cli, known)` — What `<cli> info self --json` says of this box's disk: whether boat is still copying it in and how far it is, done when its answer says nothing of that (a box not made from a snapshot, an older boat) or it cannot ask (no such command), and null when it did not answer. `known`: the answer this process got from boat moments ago, if any, asked instead. (as `disk`).
  - Updates `known = null`.
  - **If** `disk` is missing or false:
    - Returns if `++unanswered` is at least `RESTORE_UNANSWERED`.
    - Skips to the next iteration.
  - Updates `unanswered = 0`.
  - Returns if `disk.done`.
  - **If** `Date.now() - began` is at least `waitMs`:
    - Calls `want.say(`[remote] the box's disk is still restoring after ${Math.round(waitMs / 60_000…`.
    - Returns.
  - **If** `Date.now() - saidAt` is at least `RESTORE_SAY_MS`:
    - Calls `want.say(`[remote] the box's disk is still restoring${disk.percent === null ? "" : ` ($…`.
    - Updates `saidAt = Date.now()`.

*Source: [prepare.ts:181–205](../../../../../packages/vibestack/src/remote/prepare.ts#L181-L205)*

### `inputDigests(worktree, setupInputs, provisionInputs)`

Digests of names and contents, files inside submodules included: `setup` of the setup inputs, `install` of the ones among them that decide what a package install installs, and `provision` of the lockfiles among them and of the provision inputs, which decide what provision installs.

*Takes `worktree` (`string`), `setupInputs` (`readonly string[]`), and `provisionInputs` (`readonly string[]`); returns `{ readonly setup: string; readonly install: string; readonly provision: string; }`.*

- Calls `createHash("sha256")` (as `setup`).
- Calls `createHash("sha256")` (as `install`).
- Calls `createHash("sha256")` (as `provision`).
- Sets `add` to `(hash: ReturnType<typeof createHash>, file: string, body: Buffer) => hash.update(fi…`.
- Sets `among` to `(file: string, globs: readonly string[]) => globs.some((glob) => path.matchesGlob(f…`.
- **For each `file` in `expandInclude(worktree, [...setupInputs, ...provisionInputs…`:**
  - Calls `fs.readFileSync(path.join(worktree, file))` (as `body`).
  - If `among(file, setupInputs)`, calls `add(setup, file, body)`.
  - If `LOCKFILE.test(file)` or `INSTALL_INPUT.test(file)` and `among(file, setupInputs)`, calls `add(install, file, body)`.
  - If `LOCKFILE.test(file)` and `among(file, setupInputs)` or `among(file, provisionInputs)`, calls `add(provision, file, body)`.
- Returns `{ setup: setup.digest("hex").slice(0, 24), install: install.digest("hex").slice(0, 24), p…`.

*Source: [prepare.ts:212–225](../../../../../packages/vibestack/src/remote/prepare.ts#L212-L225)*

### `installsPackages(command)`

A setup step that only installs packages (`pnpm --dir tools install --frozen-lockfile`). Followed by a step that does more, it runs again when what it installs changes, not on every edit of a setup input: the steps after it answer for the rest, so what an install's lifecycle scripts make from other inputs belongs in such a step.

*Takes `command` (`string`); returns `boolean`.*

Returns `false` if `/[;&|<>`$()]/.test(command)`, calls `command.trim().split(/\s+/)` (as `[tool, ...args]`), if `tool` is "pnpm", returns the result of `["install", "i"].includes(pnpmSubcommand(args).name ?? "")`, and returns `(tool === "npm" && ["ci", "install", "i"].includes(args[0] ?? "")) || (tool === "yarn" &&…`.

*Source: [prepare.ts:232–237](../../../../../packages/vibestack/src/remote/prepare.ts#L232-L237)*

### `isInstall(argv)`

*Takes `argv` (`readonly string[]`); returns `boolean`.*

Returns `/^(?:pnpm|npm|yarn)$/.test(argv[0] ?? "") && ["install", "i", "add", "remove", "rm", "upd…`.

*Source: [prepare.ts:239](../../../../../packages/vibestack/src/remote/prepare.ts#L239)*

### `prepare(want)`

The setup steps not yet done, then provision, then the start commands, under the worktree's lock, with provision's own lock inside it. Provision never goes before a setup step that is still to run: its commands need what setup installs, and a run that stopped mid-setup must not leave every later run failing in provision. The inputs are read inside the lock, so a run that waited for another's setup records the files that are there now. An install command is its own setup: nothing runs before it but the setup of a node_modules another Node or store made, which pnpm replaces only when told it has no terminal. Resolves with the first command list that failed, or null.

*Takes `want` (`PrepareWant`); asynchronously returns `Promise<PrepareFailure | null>`.*

- Sets `{ run: request, worktree, stateDir, dep…` to `want`.
- Sets `{ needs }` to `request`.
- Calls `path.join(stateDir, "setup.json")` (as `file`).
- Calls `depotPaths(depot, request.repoKey)` (as `paths`).
- Returns the result of `withLock(path.join(stateDir, "lock"), async () => { await withLock(paths.storeLock, () …`.

*Source: [prepare.ts:276–303](../../../../../packages/vibestack/src/remote/prepare.ts#L276-L303)*

### `provisionIfDue(want, inputs)`

Provision when it is due. When it is not, the worktree's first run on each boot hears so once, and, with no start commands, that provision does not run again after a restart: what it used to start on every boot is not running.

*Takes `want` (`PrepareWant`) and `inputs` (`string`); asynchronously returns `Promise<PrepareFailure | null>`.*

- Sets `{ provision, start }` to `want.run.needs`.
- Returns `null` if `provision.length` is missing or false.
- Calls `depotPaths(want.depot, want.run.repoKey)` (as `{ provisioned: file, cache }`).
- Calls `digest(...provision)` (as `commands`).
- Calls `path.join(want.stateDir, "provisioned")` (as `heard`).
- Sets `mark` to ``boot ${want.boot}``.
- Returns the result of `withLock(path.join(path.dirname(file), "lock"), async () => { const recorded = readJson…`.

*Source: [prepare.ts:310–333](../../../../../packages/vibestack/src/remote/prepare.ts#L310-L333)*

### `startIfDue(want)`

The start commands, when this worktree has not run exactly them since the box booted: what they started does not outlive a stop.

*Takes `want` (`PrepareWant`); asynchronously returns `Promise<PrepareFailure | null>`.*

- Sets `{ start }` to `want.run.needs`.
- Returns `null` if `start.length` is missing or false.
- Calls `path.join(want.stateDir, "started")` (as `file`).
- Calls `digest(want.boot, ...start)` (as `mark`).
- Returns `null` if `fs.readFileSync(file, { encoding: "utf8", flag: "a+" })` is `mark`.
- **For each `command` in `start`:**
  - Calls `want.phase("start", command)`.
  - Awaits `patiently(want, "start", command)` — A provision or start command that fails on a box up for under 15 minutes is retried up to 3 times 20 s apart: that disk is slow, not broken. (as `code`).
  - Returns `{ phase: "start", command, code }` if `code` is not `0`.
- Calls `fs.writeFileSync(file, mark)`.
- Returns `null`.

*Source: [prepare.ts:336–349](../../../../../packages/vibestack/src/remote/prepare.ts#L336-L349)*

### `patiently(want, what, command)`

A provision or start command that fails on a box up for under 15 minutes is retried up to 3 times 20 s apart: that disk is slow, not broken.

*Takes `want` (`PrepareWant`), `what` (`"provision" | "start"`), and `command` (`string`); asynchronously returns `Promise<number>`.*

- Calls `envNonNeg("VS_YOUNG_S", YOUNG_S)` (as `youngS`).
- Calls `envNonNeg("VS_PREPARE_RETRY_MS", RETRY_MS)` (as `retryMs`).
- **For let retry = 0; ; retry++:**
  - Awaits `want.shell(command)` (as `code`).
  - Returns `code` if `code` is `0` or `retry` is `RETRIES` or `want.stopped()`.
  - Sets `uptime` to `want.uptime()` when `want.uptime`, otherwise `uptimeSeconds()`.
  - Returns `code` if `uptime` is null or `uptime` is at least `youngS`.
  - Calls `want.say(`[remote] ${what} step failed with exit ${code} while the box started minutes …`.
  - Runs `want.restored?.()` and `sleep(retryMs)` concurrently (as `wait`).
  - Reads `want.whenStopped ? Promise.race([wait, want.whenStopped]) : wait`.
  - Returns `code` if `want.stopped()`.

*Source: [prepare.ts:352–365](../../../../../packages/vibestack/src/remote/prepare.ts#L352-L365)*
