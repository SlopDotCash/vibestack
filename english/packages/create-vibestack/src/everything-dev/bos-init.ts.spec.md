# Module Specification: `bos-init.ts`

- **Source:** `packages/create-vibestack/src/everything-dev/bos-init.ts` (TypeScript, rev `f690283db5a9`)
- **Coverage:** 23 explained · 0 partial · 0 opaque (23 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export class | `EverythingDevError` | extends Error | `bos-init.ts:L45-L47` |
| export interface | `BosInvocation` | readonly `bin: string`, readonly `prefixArgs: readonly string[]`, readonly `label: string`, readonly `shell: boolean` — *Intent: How create-vibestack starts `bos`: the override, else the pinned release through `pnpm --package=… dlx bos`. Not npx: npm installs 2.0.0-rc.48 without a dependency its router needs (@babel/generator), and `bos` fails to start.* | `bos-init.ts:L53-L59` |
| export type | `BosInitRunner` | (args: readonly string[], cwd: string) => Promise<void> — *Intent: Runs `bos init` with `args` in `cwd`; rejects with an EverythingDevError when it cannot start, fails or times out.* | `bos-init.ts:L90` |
| export interface | `StagedShell` | readonly `dir: string`, readonly `release: string`, readonly `dispose: () => void` | `bos-init.ts:L217-L224` |

## Behaviors

### `EVERYTHING_DEV_CLI_PIN` (exported value)

- **Author intent (jsdoc):** The everything-dev release whose `bos init` scaffolds the shell, and the one the overlay is verified against. npm's `latest` tag (1.53.x) has a broken `bos init`, so the CLI is never run unpinned. `bos init` itself takes the template from the release the parent app last published, which no flag pins (ADR 0034); stageEverythingDevShell warns when the two differ.
- **Contract (declared/inferred):** Returns `"2.0.0-rc.48"`

**Execution sequence:**
1. Sets `EVERYTHING_DEV_CLI_PIN` to `"2.0.0-rc.48"`.

<details>
<summary>Details & Provenance (`bos-init.ts:L17`, status: explained)</summary>

- Raw return type: `"2.0.0-rc.48"`
- Source span: `packages/create-vibestack/src/everything-dev/bos-init.ts:17-17` (offsets `1033..1085`, hash `a63168b45dc8`)

</details>

### `BOS_ENV` (exported value)

- **Author intent (jsdoc):** A path to a `bos` executable (or a .js/.mjs script, run with this Node) to run instead of the pinned release: a local build, or a test's stub.
- **Contract (declared/inferred):** Returns `"CREATE_VIBESTACK_BOS"`

**Execution sequence:**
1. Sets `BOS_ENV` to `"CREATE_VIBESTACK_BOS"`.

<details>
<summary>Details & Provenance (`bos-init.ts:L19`, status: explained)</summary>

- Raw return type: `"CREATE_VIBESTACK_BOS"`
- Source span: `packages/create-vibestack/src/everything-dev/bos-init.ts:19-19` (offsets `1236..1282`, hash `67e36d4afd46`)

</details>

### `BOS_TIMEOUT_ENV` (exported value)

- **Author intent (jsdoc):** How long `bos init` may take, in milliseconds; a cold `pnpm dlx` fetch plus the template download takes about a minute.
- **Contract (declared/inferred):** Returns `"CREATE_VIBESTACK_BOS_TIMEOUT_MS"`

**Execution sequence:**
1. Sets `BOS_TIMEOUT_ENV` to `"CREATE_VIBESTACK_BOS_TIMEOUT_MS"`.

<details>
<summary>Details & Provenance (`bos-init.ts:L21`, status: explained)</summary>

- Raw return type: `"CREATE_VIBESTACK_BOS_TIMEOUT_MS"`
- Source span: `packages/create-vibestack/src/everything-dev/bos-init.ts:21-21` (offsets `1410..1475`, hash `4eed1a689fd9`)

</details>

### `PLACEHOLDER_ACCOUNT` (exported value)

- **Author intent (jsdoc):** The account the shell is scaffolded under: a placeholder the user replaces in bos.app.ts before publishing.
- **Contract (declared/inferred):** Returns `"dev.everything.near"`

**Execution sequence:**
1. Sets `PLACEHOLDER_ACCOUNT` to `"dev.everything.near"`.

<details>
<summary>Details & Provenance (`bos-init.ts:L26`, status: explained)</summary>

- Raw return type: `"dev.everything.near"`
- Source span: `packages/create-vibestack/src/everything-dev/bos-init.ts:26-26` (offsets `1665..1722`, hash `58652b21337f`)

</details>

### `SHELL_FILES` (exported value)

- **Author intent (jsdoc):** The files of the shell the overlay builds on; `bos init` exiting 0 without one of them is a failed scaffold.
- **Contract (declared/inferred):** Returns `readonly ["bos.app.ts", "package.json", "pnpm-workspace.yaml", "api/package.json", "api/tsconfig.json", "api/vitest.config.ts", "api/src/index.ts", "api/src/contract.ts", "ui/pack…`

**Execution sequence:**
1. Sets `SHELL_FILES` to `[ "bos.app.ts", "package.json", "pnpm-workspace.yaml", "api/package.json", "api/tsc…`.

<details>
<summary>Details & Provenance (`bos-init.ts:L29-L41`, status: explained)</summary>

- Raw return type: `readonly ["bos.app.ts", "package.json", "pnpm-workspace.yaml", "api/package.json", "api/tsconfig.json", "api/vitest.config.ts", "api/src/index.ts", "api/src/contract.ts", "ui/pack…`
- Source span: `packages/create-vibestack/src/everything-dev/bos-init.ts:29-41` (offsets `1840..2130`, hash `3bc36de903e2`)

</details>

### `resolveBosInvocation` (exported function)

- **Inputs:** `env: NodeJS.ProcessEnv`, `cwd: any`
- **Contract (declared/inferred):** Returns `BosInvocation | undefined`

**Execution sequence:**
1. Stores as `named`: Calls `env[BOS_ENV]?.trim()`.
2. **If** `named`:
   1. Sets `override` to `/[\\/]/.test(named) ? path.resolve(cwd, named) : named`.
   2. Returns `/\.[cm]?js$/.test(override) ? { bin: process.execPath, prefixArgs: [override], label: nam…`.
3. **If** `!commandExists("pnpm")`:
   1. Returns `undefined`.
4. Sets `prefixArgs` to `[`--package=everything-dev@${EVERYTHING_DEV_CLI_PIN}`, "--package=better-near-auth@…`.
5. Returns `{ bin: "pnpm", prefixArgs, label: `pnpm ${prefixArgs.join(" ")}`, shell: THROUGH_SHELL }`.

<details>
<summary>Details & Provenance (`bos-init.ts:L61-L73`, status: explained)</summary>

- Raw return type: `BosInvocation | undefined`
- Source span: `packages/create-vibestack/src/everything-dev/bos-init.ts:61-73` (offsets `2763..3592`, hash `23f630b7085b`)

</details>

### `bosInitArgs` (exported function)

- **Author intent (jsdoc):** `bos init`'s arguments: non-interactive (with stdin closed it otherwise cancels silently), no install, the simple starter, and the app's own ui and api workspaces.
- **Inputs:** `projectName: string`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Returns `[ "init", "--directory", SHELL_DIR, "--account", PLACEHOLDER_ACCOUNT, "--domain", project…`.

<details>
<summary>Details & Provenance (`bos-init.ts:L76-L87`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `packages/create-vibestack/src/everything-dev/bos-init.ts:76-87` (offsets `3765..4059`, hash `72a0a28cefe3`)

</details>

### `tail` (function)

- **Inputs:** `text: string`, `lines: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `text.trimEnd().split("\n").slice(-lines).join("\n")`.

<details>
<summary>Details & Provenance (`bos-init.ts:L92`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/everything-dev/bos-init.ts:92-92` (offsets `4269..4367`, hash `eaad290791e2`)

</details>

### `hint` (function)

- **Inputs:** `output: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `/ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ECONNRESET|ETIMEDOUT|fetch failed|getaddrinfo…`:
   1. Returns `"bos init needs the network: registry.npmjs.org, FastKV and api.github.com. It has no off…`.
2. **If** `/rate limit|\b403 Forbidden\b|\bstatus(?: code)?:? 403\b/i.test(output)`:
   1. Returns `"GitHub's unauthenticated API limit (60 requests an hour per address) was hit while downl…`.
3. Returns `""`.

<details>
<summary>Details & Provenance (`bos-init.ts:L94-L102`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/everything-dev/bos-init.ts:94-102` (offsets `4369..4921`, hash `71fbde33d19c`)

</details>

### `timeoutMs` (function)

- **Inputs:** `env: NodeJS.ProcessEnv`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `asked`: Calls `Number(env[BOS_TIMEOUT_ENV])`.
2. Returns `asked > 0 ? Math.min(asked, MAX_TIMEOUT_MS) : DEFAULT_TIMEOUT_MS`.

<details>
<summary>Details & Provenance (`bos-init.ts:L107-L110`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/create-vibestack/src/everything-dev/bos-init.ts:107-110` (offsets `5025..5200`, hash `f53c66167673`)

</details>

### `duration` (function)

- **Inputs:** `ms: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `ms < 1000 ? `${ms} ms` : `${Math.round(ms / 1000)} s``.

<details>
<summary>Details & Provenance (`bos-init.ts:L112`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/everything-dev/bos-init.ts:112-112` (offsets `5202..5291`, hash `56c5b64b2d3f`)

</details>

### `killTree` (function)

- **Author intent (jsdoc):** Sends `signal` to `child` and everything it started: its process group on POSIX, its tree on Windows.
- **Inputs:** `child: ChildProcess`, `signal: NodeJS.Signals`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `child.pid === undefined`:
   1. Returns `void`.
2. **If** `process.platform === "win32"`:
   1. **If** `child.exitCode !== null`:
      1. Returns `void`.
   2. Calls `spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" })`.
   3. Returns `void`.
3. **Runs protected scope** with failure handling:
   1. Calls `process.kill(-child.pid, signal)`.
   **On failure** (`any exception`):
      1. **If** `child.exitCode === null`:
         1. Calls `child.kill(signal)`.

<details>
<summary>Details & Provenance (`bos-init.ts:L115-L128`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/everything-dev/bos-init.ts:115-128` (offsets `5402..5928`, hash `3ec3b976cd08`)

</details>

### `runBosInit` (exported function)

- **Author intent (jsdoc):** The default runner: spawns `bos init` with stdin closed and its output kept, shown only when it fails. `bos` runs in a process group of its own (under pnpm dlx it is a grandchild), so a timeout, or this process ending, stops all of it.
- **Inputs:** `args: readonly string[]`, `cwd: string`
- **Contract (declared/inferred):** Returns `Promise<void>`

**Execution sequence:**
1. Sets `env` to `process.env`.
2. Stores as `invocation`: Calls `resolveBosInvocation(env)`.
3. **If** `!invocation`:
   1. Returns result of: Calls `Promise.reject(new EverythingDevError( `--target everything-dev scaffolds its app shell…`.
4. Stores as `limit`: Calls `timeoutMs(env)`.
5. Sets `what` to ``bos init (${env[BOS_ENV]?.trim() ? invocation.label : `everything-dev@${EVERYTHING…`.
6. Calls `process.stdout.write(`Scaffolding the everything.dev shell: ${what} (needs the network)…`.
7. Returns `new Promise((resolve, reject) => { const argv = [...invocation.prefixArgs, ...args]; cons…`.

<details>
<summary>Details & Provenance (`bos-init.ts:L134-L210`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/create-vibestack/src/everything-dev/bos-init.ts:134-210` (offsets `6180..9407`, hash `dc86e7fab903`)

</details>

### `shellRelease` (exported function)

- **Author intent (jsdoc):** The release `bos.app.ts` targets, from its `release: "…"` field.
- **Inputs:** `bosApp: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns `/\brelease:\s*["']([^"']+)["']/.exec(bosApp)?.[1]`.

<details>
<summary>Details & Provenance (`bos-init.ts:L213-L215`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/create-vibestack/src/everything-dev/bos-init.ts:213-215` (offsets `9481..9609`, hash `813946baf18b`)

</details>

### `stageEverythingDevShell` (exported function)

- **Author intent (jsdoc):** Runs `bos init` into a fresh staging directory and checks the shell it wrote: every file the overlay builds on, and a release of the 2.0.0-rc line. Throws an EverythingDevError (after removing the staging directory) when it cannot.
- **Inputs:** `projectName: string`, `runner: BosInitRunner`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StagedShell>`

**Execution sequence:**
1. Stores as `stage`: Calls `fs.mkdtempSync(path.join(os.tmpdir(), "create-vibestack-bos-"))`.
2. Sets `dispose` to `() => fs.rmSync(stage, { recursive: true, force: true })`.
3. **Runs protected scope** with failure handling:
   1. Awaits `runner(bosInitArgs(projectName), stage)`.
   2. Stores as `dir`: Calls `path.join(stage, SHELL_DIR)`.
   3. Stores as `missing`: Calls `SHELL_FILES.find((file) => !fs.existsSync(path.join(dir, file)))`.
   4. **If** `missing !== undefined`:
      1. **Throws** `new EverythingDevError( `bos init exited 0 but wrote no ${missing}; it cancels …`.
   5. Stores as `release`: Calls `shellRelease(fs.readFileSync(path.join(dir, "bos.app.ts"), "utf8"))`. *(callee intent: The release `bos.app.ts` targets, from its `release: "…"` field.)*
   6. **If** `release === undefined || !release.startsWith("2.0.0-rc.")`:
      1. **Throws** `new EverythingDevError( `bos init scaffolded ${release === undefined ? "a bos.a…`.
   7. **If** `release !== EVERYTHING_DEV_CLI_PIN`:
      1. Calls `process.stderr.write( `Warning: bos init scaffolded everything.dev ${release} (the pare…`.
   8. Returns `{ dir, release, dispose }`.
   **On failure** (`error (error)`):
      1. Calls `dispose()`.
      2. **Throws** `error`.

<details>
<summary>Details & Provenance (`bos-init.ts:L230-L258`, status: explained)</summary>

- Raw return type: `Promise<StagedShell>`
- Source span: `packages/create-vibestack/src/everything-dev/bos-init.ts:230-258` (offsets `10132..11677`, hash `c2c7213f5d81`)

</details>
