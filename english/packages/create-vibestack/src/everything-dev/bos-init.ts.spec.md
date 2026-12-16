# bos-init.ts

*Source: [packages/create-vibestack/src/everything-dev/bos-init.ts](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts) · TypeScript · rev `f690283db5a9`*

## Overview

```mermaid
flowchart LR
    resolveBosInvocation["resolveBosInvocation"]
    BOS_ENV["BOS_ENV"]
    timeoutMs["timeoutMs"]
    BOS_TIMEOUT_ENV["BOS_TIMEOUT_ENV"]
    runBosInit["runBosInit"]
    EverythingDevError["EverythingDevError"]
    stageEverythingDevShell["stageEverythingDevShell"]
    bosInitArgs["bosInitArgs"]
    SHELL_FILES["SHELL_FILES"]
    shellRelease["shellRelease"]
    resolveBosInvocation --> BOS_ENV
    timeoutMs --> BOS_TIMEOUT_ENV
    runBosInit --> resolveBosInvocation
    runBosInit --> EverythingDevError
    runBosInit --> timeoutMs
    stageEverythingDevShell --> bosInitArgs
    stageEverythingDevShell --> SHELL_FILES
    stageEverythingDevShell --> EverythingDevError
    stageEverythingDevShell --> shellRelease
```

## Data Shapes & Contracts

### `EverythingDevError` *(Class)* · [bos-init.ts:45–47](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L45-L47)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | `"EverythingDevError"` | required, read-only |

### `BosInvocation` *(Data Shape)* · [bos-init.ts:53–59](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L53-L59)

How create-vibestack starts `bos`: the override, else the pinned release through `pnpm --package=… dlx bos`. Not npx: npm installs 2.0.0-rc.48 without a dependency its router needs (@babel/generator), and `bos` fails to start.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **bin** | text | required, read-only |
| **prefixArgs** | list of text | required, read-only |
| **label** | text | required, read-only |
| **shell** | yes/no flag | required, read-only |

### `StagedShell` *(Data Shape)* · [bos-init.ts:217–224](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L217-L224)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **dir** | text | required, read-only |
| **release** | text | required, read-only |
| **dispose** | function returning nothing | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`BosInitRunner`** | type | Runs `bos init` with `args` in `cwd`; rejects with an EverythingDevError when it cannot start, fails or times out. (function returning async completion) | [bos-init.ts:90](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L90) |

## Behavior

### `EVERYTHING_DEV_CLI_PIN`

The everything-dev release whose `bos init` scaffolds the shell, and the one the overlay is verified against. npm's `latest` tag (1.53.x) has a broken `bos init`, so the CLI is never run unpinned. `bos init` itself takes the template from the release the parent app last published, which no flag pins (ADR 0034); stageEverythingDevShell warns when the two differ.

*Returns `"2.0.0-rc.48"`.*

Sets the everything dev CLI pin (`EVERYTHING_DEV_CLI_PIN`) to "2.0.0-rc.48".

*Source: [bos-init.ts:17](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L17)*

### `BOS_ENV`

A path to a `bos` executable (or a .js/.mjs script, run with this Node) to run instead of the pinned release: a local build, or a test's stub.

*Returns `"CREATE_VIBESTACK_BOS"`.*

Sets the bos environment (`BOS_ENV`) to "CREATE_VIBESTACK_BOS".

*Source: [bos-init.ts:19](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L19)*

### `BOS_TIMEOUT_ENV`

How long `bos init` may take, in milliseconds; a cold `pnpm dlx` fetch plus the template download takes about a minute.

*Returns `"CREATE_VIBESTACK_BOS_TIMEOUT_MS"`.*

Sets the bos timeout environment (`BOS_TIMEOUT_ENV`) to "CREATE_VIBESTACK_BOS_TIMEOUT_MS".

*Source: [bos-init.ts:21](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L21)*

### `PLACEHOLDER_ACCOUNT`

The account the shell is scaffolded under: a placeholder the user replaces in bos.app.ts before publishing.

*Returns `"dev.everything.near"`.*

Sets the placeholder account (`PLACEHOLDER_ACCOUNT`) to "dev.everything.near".

*Source: [bos-init.ts:26](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L26)*

### `SHELL_FILES`

The files of the shell the overlay builds on; `bos init` exiting 0 without one of them is a failed scaffold.

*Returns `["bos.app.ts", "package.json", "pnpm-workspace.yaml", "api/package.json", "api/tsconfig.json", "api/vitest.config.ts", "api/src/index.ts", "api/src/contract.ts", "ui/pack…`.*

Sets the shell files (`SHELL_FILES`) to `[ "bos.app.ts", "package.json", "pnpm-workspace.yaml", "api/package.json", "api/tsc…`.

*Source: [bos-init.ts:29–41](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L29-L41)*

### `resolveBosInvocation(env?, cwd?)`

*Takes optional `env` (`NodeJS.ProcessEnv`) and optional `cwd`; returns optional `BosInvocation`.*

- Trims whitespace from `env[BOS_ENV]`.
- When the named exists:
  - Sets the override to `path.resolve(cwd, named)` when `/[\\/]/.test(named)`, otherwise the named.
  - Returns `/\.[cm]?js$/.test(override) ? { bin: process.execPath, prefixArgs: [override], label: nam…`.
- Returns nothing (`undefined`) if `!commandExists("pnpm")`.
- Sets the prefix arguments to `[`--package=everything-dev@${EVERYTHING_DEV_CLI_PIN}`, "--package=better-near-auth@…`.
- Returns an object containing `bin`, `prefixArgs`, and `shell`.

*Source: [bos-init.ts:61–73](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L61-L73)*

### `bosInitArgs(projectName)`

`bos init`'s arguments: non-interactive (with stdin closed it otherwise cancels silently), no install, the simple starter, and the app's own ui and api workspaces.

*Takes `projectName` (text); returns list of text.*

Returns `[ "init", "--directory", SHELL_DIR, "--account", PLACEHOLDER_ACCOUNT, "--domain", project…`.

*Source: [bos-init.ts:76–87](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L76-L87)*

### `tail(text, lines)`

*Takes `text` (text) and `lines` (number); returns text.*

Joins `text.trimEnd().split("\n").slice(-lines)` with "\n".

*Source: [bos-init.ts:92](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L92)*

### `hint(output)`

*Takes `output` (text); returns text.*

Returns bos init needs the network: registry.npmjs.org, FastKV and api.github.com. It has no off… if `/ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ECONNRESET|ETIMEDOUT|fetch failed|getaddrinfo/i.test(output)`, then returns GitHub's unauthenticated API limit (60 requests an hour per address) was hit while downl… when `/rate limit|\b403 Forbidden\b|\bstatus(?: code)?:? 403\b/i.test(output)`, otherwise returns "".

*Source: [bos-init.ts:94–102](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L94-L102)*

### `timeoutMs(env)`

*Takes `env` (`NodeJS.ProcessEnv`); returns number.*

Parses the entry for the bos timeout environment (`BOS_TIMEOUT_ENV`) in env as a number, then returns whether the asked exceeds `0 ? Math.min(asked, MAX_TIMEOUT_MS) : DEFAULT_TIMEOUT_MS`.

*Source: [bos-init.ts:107–110](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L107-L110)*

### `duration(ms)`

*Takes `ms` (number); returns text.*

Returns whether the milliseconds is below `1000 ? `${ms} ms` : `${Math.round(ms / 1000)} s``.

*Source: [bos-init.ts:112](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L112)*

### `killTree(child, signal)`

Sends `signal` to `child` and everything it started: its process group on POSIX, its tree on Windows.

*Takes `child` (`ChildProcess`) and `signal` (`NodeJS.Signals`).*

```mermaid
flowchart TD
    s1(["killTree"])
    s2{"the child's pid is missing?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4{"the process' platform is win32?"}
    s2 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6["Protected scope + error handlers"]
    s4 --> s6
```

- Returns if the child's pid is missing.
- When the process' platform is "win32":
  - Returns if the child's exit code is set.
  - Calls `spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" })`.
  - Returns.
- Tries to call `process.kill(-child.pid, signal)`; if that fails, if the child's exit code is not set, calls `child.kill(signal)`.

*Source: [bos-init.ts:115–128](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L115-L128)*

### `runBosInit(args, cwd)`

The default runner: spawns `bos init` with stdin closed and its output kept, shown only when it fails. `bos` runs in a process group of its own (under pnpm dlx it is a grandchild), so a timeout, or this process ending, stops all of it.

*Takes `args` (list of text) and `cwd` (text).*

- Sets the environment to the process' environment.
- Calls `resolveBosInvocation(env)`.
- If the invocation is missing, delegates to `Promise.reject(new EverythingDevError( `--target everything-dev scaffolds its app shell…`.
- Calls `timeoutMs(env)`.
- Sets the what to ``bos init (${env[BOS_ENV]?.trim() ? invocation.label : `everything-dev@${EVERYTHING…`.
- Calls `process.stdout.write(`Scaffolding the everything.dev shell: ${what} (needs the network)…`.
- Returns `new Promise((resolve, reject) => { const argv = [...invocation.prefixArgs, ...args]; cons…`.

*Source: [bos-init.ts:134–210](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L134-L210)*

### `shellRelease(bosApp)`

The release `bos.app.ts` targets, from its `release: "…"` field.

*Takes `bosApp` (text); returns optional text.*

Returns `/\brelease:\s*["']([^"']+)["']/.exec(bosApp)?.[1]`.

*Source: [bos-init.ts:213–215](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L213-L215)*

### `stageEverythingDevShell(projectName, runner?)`

Runs `bos init` into a fresh staging directory and checks the shell it wrote: every file the overlay builds on, and a release of the 2.0.0-rc line. Throws an EverythingDevError (after removing the staging directory) when it cannot.

*Takes `projectName` (text) and optional `runner` (`BosInitRunner`); asynchronously returns `StagedShell`.*

```mermaid
flowchart TD
    s1(["stageEverythingDevShell"])
    s2["fs.mkdtempSync(path.join(os.tmpdir(), create-…"]
    s1 --> s2
    s3["Set dispose()"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
```

- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "create-vibestack-bos-"))`.
- Helper **`dispose()`** — Delegates to `fs.rmSync(stage, { recursive: true, force: true })`.
- Tries the following:
  - Awaits `runner(bosInitArgs(projectName), stage)`.
  - Builds a temporary path alongside the destination.
  - Finds the entry in the shell files (`SHELL_FILES`) where `!fs.existsSync(path.join(dir, file))`.
  - Throws `EverythingDevError` if the missing is present.
  - Calls `shellRelease(fs.readFileSync(path.join(dir, "bos.app.ts"), "utf8"))` (The release `bos.app.ts` targets, from its `release: "…"` field.).
  - Throws `EverythingDevError` if the release is missing or the release does not start with "2.0.0-rc.".
  - If the release is not the everything dev CLI pin (`EVERYTHING_DEV_CLI_PIN`), calls `process.stderr.write( `Warning: bos init scaffolded everything.dev ${release} (the pare…`.
  - Returns `dir`, `release`, and `dispose`.
  If `error (error)` occurs:
    - Calls `dispose()`.
    - Throws `error`.

*Source: [bos-init.ts:230–258](../../../../../packages/create-vibestack/src/everything-dev/bos-init.ts#L230-L258)*
