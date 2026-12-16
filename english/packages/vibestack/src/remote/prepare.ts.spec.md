# Module Specification: `prepare.ts`

- **Source:** `packages/vibestack/src/remote/prepare.ts` (TypeScript, rev `c08c04d7553b`)
- **Coverage:** 44 explained · 1 partial · 0 opaque (45 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `SetupStep` | readonly `command: string`, readonly `inputs: string` | `prepare.ts:L51` |
| export interface | `SetupRecord` | readonly `epoch: string`, readonly `steps: readonly SetupStep[]` — *Intent: What was run in a worktree, in order. A step is done when its command and the inputs digest both match.* | `prepare.ts:L54-L58` |
| export interface | `ProvisionRecord` | readonly `commands: string`, readonly `locks: readonly string[]`, readonly `tools: readonly string[]`, readonly `at: string` — *Intent: What provision left on this box: its commands, the lockfiles and provision inputs it ran against (newest first), and the tool homes it saw afterwards.* | `prepare.ts:L61-L66` |
| export type | `PreparePhase` | "setup" \| "provision" \| "start" | `prepare.ts:L241` |
| export interface | `PrepareFailure` | readonly `phase: PreparePhase`, readonly `command: string`, readonly `code: number` — *Intent: The command list that stopped a run before its command, and its exit code.* | `prepare.ts:L243` |
| export interface | `PrepareWant` | readonly `run: RunRequest`, readonly `worktree: string`, readonly `stateDir: string`, readonly `depot: Depot`, readonly `boot: string`, readonly `shell: (command: string) => Promise<number>`, readonly `phase: (phase: PreparePhase, detail: string) => void`, readonly `say: (text: string) => void`, readonly `stopped: () => boolean`, readonly `whenStopped?: Promise<unknown>`, readonly `restored?: () => Promise<void>`, readonly `uptime?: () => number \| null` | `prepare.ts:L245-L263` |

## Behaviors

### `HOME` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `HOME`: Calls `os.homedir()`.

<details>
<summary>Details & Provenance (`prepare.ts:L22`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/prepare.ts:22-22` (offsets `1151..1177`, hash `39221ffff0b9`)

</details>

### `ROOT` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `ROOT`: Calls `path.join(HOME, ".vibestack")`.

<details>
<summary>Details & Provenance (`prepare.ts:L23`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/prepare.ts:23-23` (offsets `1178..1221`, hash `9f37ad11f3bd`)

</details>

### `BOOTSTRAP` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `BOOTSTRAP`: Calls `path.join(import.meta.dirname, "bootstrap.sh")`.

<details>
<summary>Details & Provenance (`prepare.ts:L33`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/prepare.ts:33-33` (offsets `1877..1942`, hash `3b4dbb0e58c3`)

</details>

### `digest` (function)

- **Inputs:** `parts: readonly string[]`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `createHash("sha256").update(parts.join("\0")).digest("hex").slice(0, 24)`.

<details>
<summary>Details & Provenance (`prepare.ts:L41`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/prepare.ts:41-41` (offsets `2237..2358`, hash `79a19d20a9b2`)

</details>

### `sleep` (function)

- **Inputs:** `ms: number`
- **Contract (declared/inferred):** Returns `Promise<unknown>`

**Execution sequence:**
1. Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

<details>
<summary>Details & Provenance (`prepare.ts:L42`, status: explained)</summary>

- Raw return type: `Promise<unknown>`
- Source span: `packages/vibestack/src/remote/prepare.ts:42-42` (offsets `2359..2439`, hash `7bcc1f462d5e`)

</details>

### `envNonNeg` (function)

- **Inputs:** `name: string`, `fallback: number`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `raw` to `process.env[name]`.
2. **If** `raw === undefined || raw === ""`:
   1. Returns `fallback`.
3. Stores as `parsed`: Calls `Number(raw)`.
4. Returns `Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback`.

<details>
<summary>Details & Provenance (`prepare.ts:L43-L48`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/remote/prepare.ts:43-48` (offsets `2440..2694`, hash `7984ce6616f5`)

</details>

### `isStrings` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `Array.isArray(value) && value.every((item) => typeof item === "string")`.

<details>
<summary>Details & Provenance (`prepare.ts:L49`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/prepare.ts:49-49` (offsets `2695..2824`, hash `6f2b3568e92f`)

</details>

### `planSetup` (exported function)

- **Author intent (jsdoc):** Pure. Keeps the longest prefix of `recorded` that equals `wanted` step for step, when the epoch matches and node_modules exists; the rest run in order.
- **Inputs:** `recorded: SetupRecord | null`, `wanted: SetupRecord`, `installed: boolean`
- **Contract (declared/inferred):** Returns `{ readonly keep: number; readonly run: readonly SetupStep[]; }`

**Execution sequence:**
1. Sets `keep` to `0`.
2. **If** `recorded && installed && recorded.epoch === wanted.epoch`:
   1. Sets `same` to `(i: number) => recorded.steps[i]?.command === wanted.steps[i]!.command && recorded.…`.
   2. **Loops (while)** over `keep < wanted.steps.length && same(keep)`:
      1. Mutates state: Increments `keep`.
3. Returns `{ keep, run: wanted.steps.slice(keep) }`.

<details>
<summary>Details & Provenance (`prepare.ts:L69-L76`, status: explained)</summary>

- Raw return type: `{ readonly keep: number; readonly run: readonly SetupStep[]; }`
- Source span: `packages/vibestack/src/remote/prepare.ts:69-76` (offsets `3689..4195`, hash `41f08607a5d4`)

</details>

### `isToolDir` (function)

- **Author intent (jsdoc):** A tool directory a provision record keeps: not a hidden one a tool makes and prunes itself (`programs/.corrupt-*`), nor the package database's size and time an older record holds.
- **Inputs:** `tool: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `!tool.startsWith("dpkg ") && !path.basename(tool).startsWith(".")`.

<details>
<summary>Details & Provenance (`prepare.ts:L79`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/prepare.ts:79-79` (offsets `4384..4486`, hash `df5b5adf057f`)

</details>

### `provisionDue` (exported function)

- **Author intent (jsdoc):** Pure. Provision runs when its commands changed, when it never ran against these lockfiles and provision inputs (its commands read node_modules and vendored source: Playwright's browser, the Quint evaluator's version, the Dafny a vendored doctor.ts names), or when a tool home lost something it held. An apt upgrade, another repository's provision included, is none of these.
- **Inputs:** `record: ProvisionRecord | null`, `commands: string`, `locks: string`, `tools: readonly string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!record || record.commands !== commands || !record.locks.includes(locks)`:
   1. Returns `true`.
2. Sets `now` to `new Set(tools)`.
3. Returns result of: Calls `record.tools.some((tool) => isToolDir(tool) && !now.has(tool))`.

<details>
<summary>Details & Provenance (`prepare.ts:L88-L92`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/prepare.ts:88-92` (offsets `4886..5214`, hash `6b321469d7bc`)

</details>

### `toolFingerprint` (exported function)

- **Author intent (jsdoc):** The directories, two levels deep, of ms-playwright and vibestack in the commands' `cache` home and of ~/.quint, hidden ones apart. Directories only: the files beside them are caches their tools prune. Directory metadata only, so a disk that is still hydrating is never asked for file contents.
- **Inputs:** `cache: string`, `home: any`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `dirs` to `(dir: string) => { try { return fs.readdirSync(dir, { withFileTypes: true }).filter…`.
2. Sets `homes` to `[path.join(cache, "ms-playwright"), path.join(cache, "vibestack"), path.join(home, …`.
3. Returns result of: Calls `homes.flatMap((base) => dirs(base).flatMap((dir) => [dir, ...dirs(dir)])).sort()`.

<details>
<summary>Details & Provenance (`prepare.ts:L100-L106`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/remote/prepare.ts:100-106` (offsets `5530..6030`, hash `07fa1c1a4049`)

</details>

### `readJson` (function)

- **Inputs:** `file: string`, `parse: (value: Record<string, unknown>) => T | null`
- **Contract (declared/inferred):** Returns `T | null`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `value`: Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
   2. Returns `typeof value === "object" && value !== null && !Array.isArray(value) ? parse(value as Rec…`.
   **On failure** (`any exception`):
      1. Returns `null`.

<details>
<summary>Details & Provenance (`prepare.ts:L108-L113`, status: explained)</summary>

- Raw return type: `T | null`
- Source span: `packages/vibestack/src/remote/prepare.ts:108-113` (offsets `6032..6368`, hash `a7f2220341d2`)

</details>

### `parseSetup` (function)

- **Inputs:** `value: Record<string, unknown>`
- **Contract (declared/inferred):** Returns `SetupRecord | null`

**Execution sequence:**
1. Returns `typeof value.epoch === "string" && Array.isArray(value.steps) && value.steps.every((step:…`.

<details>
<summary>Details & Provenance (`prepare.ts:L115-L117`, status: explained)</summary>

- Raw return type: `SetupRecord | null`
- Source span: `packages/vibestack/src/remote/prepare.ts:115-117` (offsets `6370..6764`, hash `d35aa95592f9`)

</details>

### `parseProvision` (function)

- **Inputs:** `value: Record<string, unknown>`
- **Contract (declared/inferred):** Returns `ProvisionRecord | null`

**Execution sequence:**
1. Returns `typeof value.commands === "string" && isStrings(value.locks) && isStrings(value.tools) &&…`.

<details>
<summary>Details & Provenance (`prepare.ts:L119-L121`, status: explained)</summary>

- Raw return type: `ProvisionRecord | null`
- Source span: `packages/vibestack/src/remote/prepare.ts:119-121` (offsets `6766..7066`, hash `82b9be51a2b9`)

</details>

### `writeJson` (function)

- **Inputs:** `file: string`, `value: unknown`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Returns result of: Calls `writeAtomically(file, JSON.stringify(value))`.

<details>
<summary>Details & Provenance (`prepare.ts:L123`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/prepare.ts:123-123` (offsets `7068..7165`, hash `be082d452c2a`)

</details>

### `run` (function)

- **Inputs:** `command: string`, `args: readonly string[]`, `env?: NodeJS.ProcessEnv`, `timeout: number`
- **Contract (declared/inferred):** Returns `Promise<{ ok: boolean; stdout: string; stderr: string; missing: boolean; }>`

**Execution sequence:**
1. Returns `new Promise<{ ok: boolean; stdout: string; stderr: string; missing: boolean }>((resolve) …`.

<details>
<summary>Details & Provenance (`prepare.ts:L125-L130`, status: explained)</summary>

- Raw return type: `Promise<{ ok: boolean; stdout: string; stderr: string; missing: boolean; }>`
- Source span: `packages/vibestack/src/remote/prepare.ts:125-130` (offsets `7167..7635`, hash `ab37aea971ef`)

</details>

### `ensureNode` (exported function)

- **Author intent (jsdoc):** The bin directory of the exact Node `version`: ~/.vibestack/node-<version>, installed with pnpm by bootstrap.sh when the box lacks it, or the agent's own Node when it is that version. Versions live side by side, so two repositories never reinstall each other's Node.
- **Inputs:** `version: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string>`

**Execution sequence:**
1. **If** `!NODE_VERSION.test(version)`:
   1. **Throws** `new Error(`invalid node version ${version}`)`.
2. Stores as `dir`: Calls `path.join(ROOT, `node-${version}`)`.
3. Stores as `bin`: Calls `path.join(dir, "bin")`.
4. Sets `installed` to `() => ["node", "pnpm"].every((tool) => fs.existsSync(path.join(bin, tool)))`.
5. **If** `installed()`:
   1. Returns `bin`.
6. **If** `process.versions.node === version`:
   1. Returns result of: Calls `path.dirname(process.execPath)`.
7. Awaits `withLock(path.join(ROOT, `node-${version}.lock`), async () => { if (installed()) return…`.
8. Returns `bin`.

<details>
<summary>Details & Provenance (`prepare.ts:L138-L151`, status: explained)</summary>

- Raw return type: `Promise<string>`
- Source span: `packages/vibestack/src/remote/prepare.ts:138-151` (offsets `7924..8694`, hash `01c4434c7885`)

</details>

### `uptimeSeconds` (function)

- **Contract (declared/inferred):** Returns `number | null`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `Number(fs.readFileSync("/proc/uptime", "utf8").split(" ")[0])`.
   **On failure** (`any exception`):
      1. Returns `null`.

<details>
<summary>Details & Provenance (`prepare.ts:L153-L155`, status: explained)</summary>

- Raw return type: `number | null`
- Source span: `packages/vibestack/src/remote/prepare.ts:153-155` (offsets `8696..8842`, hash `ccbaaa822034`)

</details>

### `restoring` (function)

- **Author intent (jsdoc):** What `<cli> info self --json` says of this box's disk: whether boat is still copying it in and how far it is, done when its answer says nothing of that (a box not made from a snapshot, an older boat) or it cannot ask (no such command), and null when it did not answer. `known`: the answer this process got from boat moments ago, if any, asked instead.
- **Inputs:** `cli: string`, `known: string | null`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ readonly done: boolean; readonly percent: number | null; } | null>`

**Execution sequence:**
1. Sets `info` to `known !== null ? { ok: true, stdout: known, missing: false } : await run(cli, ["inf…`.
2. **If** `!info.ok`:
   1. Returns `info.missing ? { done: true, percent: null } : null`.
3. **Runs protected scope** with failure handling:
   1. Stores as `{ sandbox }`: Calls `JSON.parse(info.stdout)`.
   2. **If** `typeof sandbox?.hydrated !== "boolean"`:
      1. Returns `{ done: true, percent: null }`.
   3. Returns `{ done: sandbox.hydrated, percent: typeof sandbox.hydration?.percent === "number" ? Math.…`.
   **On failure** (`any exception`):
      1. Returns `{ done: true, percent: null }`.

<details>
<summary>Details & Provenance (`prepare.ts:L162-L170`, status: explained)</summary>

- Raw return type: `Promise<{ readonly done: boolean; readonly percent: number | null; } | null>`
- Source span: `packages/vibestack/src/remote/prepare.ts:162-170` (offsets `9213..10028`, hash `f0d9abcde638`)

</details>

### `restored` (exported function)

- **Author intent (jsdoc):** Waits until boat has finished copying a resumed box's disk in. Until then tool homes, the depot and the worktree are there in part: provision would install again what is on its way, and a check would see its tools replaced under it. Asked through the CLI that keeps the box on, on every run: a resume can keep the boot while the disk is copied in again. Says so each minute it waits; gives up after `waitMs`, when `stop` resolves, when the CLI cannot say, or when it leaves `RESTORE_UNANSWERED` questions in a row unanswered.
- **Inputs:** `want: { readonly cli: string; readonly say: (text: st…`, `waitMs: number`, `pollMs: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `stopped` to `false`.
2. **[Opaque expression]** `void want.stop.then(() => { stopped = true; })` (`prepare.ts:L186`).
3. Stores as `began`: Calls `Date.now()`.
4. Sets `known` to `want.known ?? null`.
5. Sets `unanswered` to `0`.
6. **Loops (for)** over `let saidAt = -Infinity; !stopped; await Promise.race([sleep(una…`:
   1. Stores as `disk`: Awaits `restoring(want.cli, known)`. *(callee intent: What `<cli> info self --json` says of this box's disk: whether boat is still copying it in and how far it is, done when its answer says nothing of that (a box not made from a snapshot, an older boat) or it cannot ask (no such command), and null when it did not answer. `known`: the answer this process got from boat moments ago, if any, asked instead.)*
   2. Mutates state: known = null.
   3. **If** `!disk`:
      1. **If** `++unanswered >= RESTORE_UNANSWERED`:
         1. Returns `void`.
      2. **[Opaque expression]** `continue;` (`prepare.ts:L193`).
   4. Mutates state: unanswered = 0.
   5. **If** `disk.done`:
      1. Returns `void`.
   6. **If** `Date.now() - began >= waitMs`:
      1. Calls `want.say(`[remote] the box's disk is still restoring after ${Math.round(waitMs / 60_000…`.
      2. Returns `void`.
   7. **If** `Date.now() - saidAt >= RESTORE_SAY_MS`:
      1. Calls `want.say(`[remote] the box's disk is still restoring${disk.percent === null ? "" : ` ($…`.
      2. Mutates state: saidAt = Date.now().

<details>
<summary>Details & Provenance (`prepare.ts:L181-L205`, status: partial)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/remote/prepare.ts:181-205` (offsets `10585..11728`, hash `c4859d61a542`)

</details>

### `inputDigests` (function)

- **Author intent (jsdoc):** Digests of names and contents, files inside submodules included: `setup` of the setup inputs, `install` of the ones among them that decide what a package install installs, and `provision` of the lockfiles among them and of the provision inputs, which decide what provision installs.
- **Inputs:** `worktree: string`, `setupInputs: readonly string[]`, `provisionInputs: readonly string[]`
- **Contract (declared/inferred):** Returns `{ readonly setup: string; readonly install: string; readonly provision: string; }`

**Execution sequence:**
1. Stores as `setup`: Calls `createHash("sha256")`.
2. Stores as `install`: Calls `createHash("sha256")`.
3. Stores as `provision`: Calls `createHash("sha256")`.
4. Sets `add` to `(hash: ReturnType<typeof createHash>, file: string, body: Buffer) => hash.update(fi…`.
5. Sets `among` to `(file: string, globs: readonly string[]) => globs.some((glob) => path.matchesGlob(f…`.
6. **Loops (for-of)** over `const file of expandInclude(worktree, [...setupInputs, ...provi…`:
   1. Stores as `body`: Calls `fs.readFileSync(path.join(worktree, file))`.
   2. **If** `among(file, setupInputs)`:
      1. Calls `add(setup, file, body)`.
   3. **If** `(LOCKFILE.test(file) || INSTALL_INPUT.test(file)) && among(file, setupInputs)`:
      1. Calls `add(install, file, body)`.
   4. **If** `(LOCKFILE.test(file) && among(file, setupInputs)) || among(file, provisionInput…`:
      1. Calls `add(provision, file, body)`.
7. Returns `{ setup: setup.digest("hex").slice(0, 24), install: install.digest("hex").slice(0, 24), p…`.

<details>
<summary>Details & Provenance (`prepare.ts:L212-L225`, status: explained)</summary>

- Raw return type: `{ readonly setup: string; readonly install: string; readonly provision: string; }`
- Source span: `packages/vibestack/src/remote/prepare.ts:212-225` (offsets `12030..13207`, hash `b278e6b78a9b`)

</details>

### `installsPackages` (function)

- **Author intent (jsdoc):** A setup step that only installs packages (`pnpm --dir tools install --frozen-lockfile`). Followed by a step that does more, it runs again when what it installs changes, not on every edit of a setup input: the steps after it answer for the rest, so what an install's lifecycle scripts make from other inputs belongs in such a step.
- **Inputs:** `command: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `/[;&|<>`$()]/.test(command)`:
   1. Returns `false`.
2. Stores as `[tool, ...args]`: Calls `command.trim().split(/\s+/)`.
3. **If** `tool === "pnpm"`:
   1. Returns result of: Calls `["install", "i"].includes(pnpmSubcommand(args).name ?? "")`.
4. Returns `(tool === "npm" && ["ci", "install", "i"].includes(args[0] ?? "")) || (tool === "yarn" &&…`.

<details>
<summary>Details & Provenance (`prepare.ts:L232-L237`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/prepare.ts:232-237` (offsets `13557..13952`, hash `71493a6e95b7`)

</details>

### `isInstall` (function)

- **Inputs:** `argv: readonly string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `/^(?:pnpm|npm|yarn)$/.test(argv[0] ?? "") && ["install", "i", "add", "remove", "rm", "upd…`.

<details>
<summary>Details & Provenance (`prepare.ts:L239`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/prepare.ts:239-239` (offsets `13954..14126`, hash `534e7b019a4d`)

</details>

### `prepare` (exported function)

- **Author intent (jsdoc):** The setup steps not yet done, then provision, then the start commands, under the worktree's lock, with provision's own lock inside it. Provision never goes before a setup step that is still to run: its commands need what setup installs, and a run that stopped mid-setup must not leave every later run failing in provision. The inputs are read inside the lock, so a run that waited for another's setup records the files that are there now. An install command is its own setup: nothing runs before it but the setup of a node_modules another Node or store made, which pnpm replaces only when told it has no terminal. Resolves with the first command list that failed, or null.
- **Inputs:** `want: PrepareWant`
- **Contract (declared/inferred):** Asynchronously returns `Promise<PrepareFailure | null>`

**Execution sequence:**
1. Sets `{ run: request, worktree, stateDir, dep…` to `want`.
2. Sets `{ needs }` to `request`.
3. Stores as `file`: Calls `path.join(stateDir, "setup.json")`.
4. Stores as `paths`: Calls `depotPaths(depot, request.repoKey)`.
5. Returns result of: Calls `withLock(path.join(stateDir, "lock"), async () => { await withLock(paths.storeLock, () …`.

<details>
<summary>Details & Provenance (`prepare.ts:L276-L303`, status: explained)</summary>

- Raw return type: `Promise<PrepareFailure | null>`
- Source span: `packages/vibestack/src/remote/prepare.ts:276-303` (offsets `16076..17906`, hash `ae81e7576acf`)

</details>

### `provisionIfDue` (function)

- **Author intent (jsdoc):** Provision when it is due. When it is not, the worktree's first run on each boot hears so once, and, with no start commands, that provision does not run again after a restart: what it used to start on every boot is not running.
- **Inputs:** `want: PrepareWant`, `inputs: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<PrepareFailure | null>`

**Execution sequence:**
1. Sets `{ provision, start }` to `want.run.needs`.
2. **If** `!provision.length`:
   1. Returns `null`.
3. Stores as `{ provisioned: file, cache }`: Calls `depotPaths(want.depot, want.run.repoKey)`.
4. Stores as `commands`: Calls `digest(...provision)`.
5. Stores as `heard`: Calls `path.join(want.stateDir, "provisioned")`.
6. Sets `mark` to ``boot ${want.boot}``.
7. Returns result of: Calls `withLock(path.join(path.dirname(file), "lock"), async () => { const recorded = readJson…`.

<details>
<summary>Details & Provenance (`prepare.ts:L310-L333`, status: explained)</summary>

- Raw return type: `Promise<PrepareFailure | null>`
- Source span: `packages/vibestack/src/remote/prepare.ts:310-333` (offsets `18152..19592`, hash `1e184f86901e`)

</details>

### `startIfDue` (function)

- **Author intent (jsdoc):** The start commands, when this worktree has not run exactly them since the box booted: what they started does not outlive a stop.
- **Inputs:** `want: PrepareWant`
- **Contract (declared/inferred):** Asynchronously returns `Promise<PrepareFailure | null>`

**Execution sequence:**
1. Sets `{ start }` to `want.run.needs`.
2. **If** `!start.length`:
   1. Returns `null`.
3. Stores as `file`: Calls `path.join(want.stateDir, "started")`.
4. Stores as `mark`: Calls `digest(want.boot, ...start)`.
5. **If** `fs.readFileSync(file, { encoding: "utf8", flag: "a+" }) === mark`:
   1. Returns `null`.
6. **Loops (for-of)** over `const command of start`:
   1. Calls `want.phase("start", command)`.
   2. Stores as `code`: Awaits `patiently(want, "start", command)`. *(callee intent: A provision or start command that fails on a box up for under 15 minutes is retried up to 3 times 20 s apart: that disk is slow, not broken.)*
   3. **If** `code !== 0`:
      1. Returns `{ phase: "start", command, code }`.
7. Calls `fs.writeFileSync(file, mark)`.
8. Returns `null`.

<details>
<summary>Details & Provenance (`prepare.ts:L336-L349`, status: explained)</summary>

- Raw return type: `Promise<PrepareFailure | null>`
- Source span: `packages/vibestack/src/remote/prepare.ts:336-349` (offsets `19730..20299`, hash `a051be61163a`)

</details>

### `patiently` (function)

- **Author intent (jsdoc):** A provision or start command that fails on a box up for under 15 minutes is retried up to 3 times 20 s apart: that disk is slow, not broken.
- **Inputs:** `want: PrepareWant`, `what: "provision" | "start"`, `command: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Stores as `youngS`: Calls `envNonNeg("VS_YOUNG_S", YOUNG_S)`.
2. Stores as `retryMs`: Calls `envNonNeg("VS_PREPARE_RETRY_MS", RETRY_MS)`.
3. **Loops (for)** over `let retry = 0; ; retry++`:
   1. Stores as `code`: Awaits `want.shell(command)`.
   2. **If** `code === 0 || retry === RETRIES || want.stopped()`:
      1. Returns `code`.
   3. Sets `uptime` to `want.uptime ? want.uptime() : uptimeSeconds()`.
   4. **If** `uptime === null || uptime >= youngS`:
      1. Returns `code`.
   5. Calls `want.say(`[remote] ${what} step failed with exit ${code} while the box started minutes …`.
   6. Stores as `wait`: **Runs concurrently**: `want.restored?.()`, `sleep(retryMs)`
   7. **[Opaque expression]** `want.whenStopped ? Promise.race([wait, want.whenStopped]) : wait` (`prepare.ts:L362`).
   8. **If** `want.stopped()`:
      1. Returns `code`.

<details>
<summary>Details & Provenance (`prepare.ts:L352-L365`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/prepare.ts:352-365` (offsets `20449..21304`, hash `48d87cf505a6`)

</details>
