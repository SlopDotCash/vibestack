# prepare.ts

*Source: [packages/vibestack/src/remote/prepare.ts](../../../../../packages/vibestack/src/remote/prepare.ts) · TypeScript · rev `c08c04d7553b`*

## Overview

```mermaid
flowchart LR
    ROOT["ROOT"]
    HOME["HOME"]
    provisionDue["provisionDue"]
    isToolDir["isToolDir"]
    toolFingerprint["toolFingerprint"]
    ensureNode["ensureNode"]
    restored["restored"]
    restoring["restoring"]
    provisionIfDue["provisionIfDue"]
    run["run"]
    digest["digest"]
    readJson["readJson"]
    startIfDue["startIfDue"]
    patiently["patiently"]
    envNonNeg["envNonNeg"]
    ROOT --> HOME
    provisionDue --> isToolDir
    toolFingerprint --> isToolDir
    ensureNode --> ROOT
    restored --> restoring
    provisionIfDue --> run
    provisionIfDue --> digest
    provisionIfDue --> readJson
    startIfDue --> digest
    startIfDue --> patiently
    patiently --> envNonNeg
```

## Data Shapes & Contracts

### `SetupStep` *(Data Shape)* · [prepare.ts:51](../../../../../packages/vibestack/src/remote/prepare.ts#L51)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **command** | text | required, read-only |
| **inputs** | text | required, read-only |

### `SetupRecord` *(Data Shape)* · [prepare.ts:54–58](../../../../../packages/vibestack/src/remote/prepare.ts#L54-L58)

What was run in a worktree, in order. A step is done when its command and the inputs digest both match.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **epoch** | text | required, read-only |
| **steps** | list of `SetupStep` | required, read-only |

### `ProvisionRecord` *(Data Shape)* · [prepare.ts:61–66](../../../../../packages/vibestack/src/remote/prepare.ts#L61-L66)

What provision left on this box: its commands, the lockfiles and provision inputs it ran against (newest first), and the tool homes it saw afterwards.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **commands** | text | required, read-only |
| **locks** | list of text | required, read-only |
| **tools** | list of text | required, read-only |
| **at** | text | required, read-only |

### `PrepareFailure` *(Data Shape)* · [prepare.ts:243](../../../../../packages/vibestack/src/remote/prepare.ts#L243)

The command list that stopped a run before its command, and its exit code.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **phase** | `PreparePhase` | required, read-only |
| **command** | text | required, read-only |
| **code** | number | required, read-only |

### `PrepareWant` *(Data Shape)* · [prepare.ts:245–263](../../../../../packages/vibestack/src/remote/prepare.ts#L245-L263)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **run** | `RunRequest` | required, read-only |
| **worktree** | text | required, read-only |
| **stateDir** | text | required, read-only |
| **depot** | `Depot` | required, read-only |
| **boot** | text | required, read-only |
| **shell** | function returning async number | required, read-only |
| **phase** | function returning nothing | required, read-only |
| **say** | function returning nothing | required, read-only |
| **stopped** | function returning yes/no flag | required, read-only |
| **whenStopped** | async any value | optional, read-only |
| **restored** | function returning async completion | optional, read-only |
| **uptime** | function returning number or none | optional, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`PreparePhase`** | type | "setup", "provision", or "start" | [prepare.ts:241](../../../../../packages/vibestack/src/remote/prepare.ts#L241) |

## Behavior

### `HOME`

Calls `os.homedir()`.

*Source: [prepare.ts:22](../../../../../packages/vibestack/src/remote/prepare.ts#L22)*

### `ROOT`

Builds a temporary path alongside the destination.

*Source: [prepare.ts:23](../../../../../packages/vibestack/src/remote/prepare.ts#L23)*

### `BOOTSTRAP`

Builds a temporary path alongside the destination.

*Source: [prepare.ts:33](../../../../../packages/vibestack/src/remote/prepare.ts#L33)*

### `digest(parts)`

*Takes `parts` (list of text).*

Delegates to `createHash("sha256").update(parts.join("\0")).digest("hex").slice(0, 24)`.

*Source: [prepare.ts:41](../../../../../packages/vibestack/src/remote/prepare.ts#L41)*

### `sleep(ms)`

*Takes `ms` (number); asynchronously returns any value.*

Returns `new Promise((resolve) => setTimeout(resolve, ms))`.

*Source: [prepare.ts:42](../../../../../packages/vibestack/src/remote/prepare.ts#L42)*

### `envNonNeg(name, fallback)`

*Takes `name` (text) and `fallback` (number); returns number.*

Sets the raw to `process.env[name]`, returns the fallback if the raw is missing or the raw is "", parses the raw as a number, and returns whether the parsed is finite and the parsed is at least `0 ? parsed : fallback`.

*Source: [prepare.ts:43–48](../../../../../packages/vibestack/src/remote/prepare.ts#L43-L48)*

### `isStrings(value)`

*Takes `value`; returns yes/no flag.*

Returns `Array.isArray(value) && value.every((item) => typeof item === "string")`.

*Source: [prepare.ts:49](../../../../../packages/vibestack/src/remote/prepare.ts#L49)*

### `planSetup(recorded, wanted, installed)`

Pure. Keeps the longest prefix of `recorded` that equals `wanted` step for step, when the epoch matches and node_modules exists; the rest run in order.

*Takes `recorded` (`SetupRecord` or none), `wanted` (`SetupRecord`), and `installed` (yes/no flag); returns `{ readonly keep: number; readonly run: readonly SetupStep[]; }`.*

- Sets the keep to 0.
- When the recorded exists and the installed exists and the recorded's epoch is the wanted's epoch:
  - Helper **`same(i)`** — Returns whether `recorded.steps[i]?.command === wanted.steps[i]!.command` and `recorded.steps[i]?.inputs` is `…`.
  - While the keep is below the wanted's steps length and `same(keep)`:
    - Increments the keep.
- Returns `{ keep, run: wanted.steps.slice(keep) }`.

*Source: [prepare.ts:69–76](../../../../../packages/vibestack/src/remote/prepare.ts#L69-L76)*

### `isToolDir(tool)`

A tool directory a provision record keeps: not a hidden one a tool makes and prunes itself (`programs/.corrupt-*`), nor the package database's size and time an older record holds.

*Takes `tool` (text); returns yes/no flag.*

Returns whether the tool does not start with "dpkg " and `!path.basename(tool).startsWith(".")`.

*Source: [prepare.ts:79](../../../../../packages/vibestack/src/remote/prepare.ts#L79)*

### `provisionDue(record, commands, locks, tools)`

Pure. Provision runs when its commands changed, when it never ran against these lockfiles and provision inputs (its commands read node_modules and vendored source: Playwright's browser, the Quint evaluator's version, the Dafny a vendored doctor.ts names), or when a tool home lost something it held. An apt upgrade, another repository's provision included, is none of these.

*Takes `record` (`ProvisionRecord` or none), `commands` (text), `locks` (text), and `tools` (list of text); returns yes/no flag.*

Returns true if the record is missing or the record's commands is not the commands or `!record.locks.includes(locks)`, sets the now to `new Set(tools)`, and checks whether any item in the record's tools satisfies the tool is a tool directory and the now does not contain the tool.

*Source: [prepare.ts:88–92](../../../../../packages/vibestack/src/remote/prepare.ts#L88-L92)*

### `toolFingerprint(cache, home?)`

The directories, two levels deep, of ms-playwright and vibestack in the commands' `cache` home and of ~/.quint, hidden ones apart. Directories only: the files beside them are caches their tools prune. Directory metadata only, so a disk that is still hydrating is never asked for file contents.

*Takes `cache` (text) and optional `home`; returns list of text.*

- Helper **`dirs(dir)`:**
  - Tries to filters `fs.readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => path.join(dir, entry.name))` to items `isToolDir`; if that fails, returns an empty list.
- Sets the homes to `[path.join(cache, "ms-playwright"), path.join(cache, "vibestack"), path.join(home, …`.
- Sorts `homes.flatMap((base) => dirs(base).flatMap((dir) => [dir, ...dirs(dir)]))`.

*Source: [prepare.ts:100–106](../../../../../packages/vibestack/src/remote/prepare.ts#L100-L106)*

### `readJson(file, parse)`

*Takes `file` (text) and `parse` (function returning `T` or none); returns `T` or none.*

- Tries the following:
  - Parses `fs.readFileSync(file, "utf8")` as JSON.
  - Returns whether the value is an object and the value is set and `!Array.isArray(value) ? parse(value as Rec…`.
  On failure:
    - Returns nothing (`null`).

*Source: [prepare.ts:108–113](../../../../../packages/vibestack/src/remote/prepare.ts#L108-L113)*

### `parseSetup(value)`

*Takes `value` (map from text to any value); returns `SetupRecord` or none.*

Returns whether the value's epoch is a string and the value's steps is an array and `value.steps.every((step:…`.

*Source: [prepare.ts:115–117](../../../../../packages/vibestack/src/remote/prepare.ts#L115-L117)*

### `parseProvision(value)`

*Takes `value` (map from text to any value); returns `ProvisionRecord` or none.*

Returns whether the value's commands is a string and the value's locks is a strings and the value's tools is a strings and `…`.

*Source: [prepare.ts:119–121](../../../../../packages/vibestack/src/remote/prepare.ts#L119-L121)*

### `writeJson(file, value)`

*Takes `file` (text) and `value`.*

Delegates to `writeAtomically(file, JSON.stringify(value))`.

*Source: [prepare.ts:123](../../../../../packages/vibestack/src/remote/prepare.ts#L123)*

### `run(command, args, env?, timeout?)`

*Takes `command` (text), `args` (list of text), optional `env` (`NodeJS.ProcessEnv`), and optional `timeout` (number); asynchronously returns `{ ok: boolean; stdout: string; stderr: string; missing: boolean; }`.*

Returns whether `new Promise<{ ok: boolean; stdout: string; stderr: string; missing: boolean }>((resolve) …`.

*Source: [prepare.ts:125–130](../../../../../packages/vibestack/src/remote/prepare.ts#L125-L130)*

### `ensureNode(version)`

The bin directory of the exact Node `version`: ~/.vibestack/node-<version>, installed with pnpm by bootstrap.sh when the box lacks it, or the agent's own Node when it is that version. Versions live side by side, so two repositories never reinstall each other's Node.

*Takes `version` (text); asynchronously returns text.*

```mermaid
flowchart TD
    s1(["ensureNode"])
    s2{"!NODE_VERSION.test(version)?"}
    s1 --> s2
    s3["Fail: an error (invalid node version ${vers…"]
    s2 -- "Yes" --> s3
    s4["Builds path from ROOT / node-${version}"]
    s2 --> s4
    s5["Builds path from dir / bin"]
    s4 --> s5
    s6["Set installed()"]
    s5 --> s6
    s7{"installed()?"}
    s6 --> s7
    s8["Return bin"]
    s7 -- "Yes" --> s8
    s9{"the process's versions node is the version?"}
    s7 --> s9
    s10["Gets the parent directory of process.execPa…"]
    s9 -- "Yes" --> s10
    s11["withLock(path.join(ROOT, node-${version}.lock…"]
    s9 --> s11
    s12(["Return bin"])
    s11 --> s12
```

- Throws an error (`invalid node version ${version}`) if `!NODE_VERSION.test(version)`.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Helper **`installed()`** — Checks whether every item in `["node", "pnpm"]` satisfies `fs.existsSync(path.join(bin, tool))`.
- Returns the bin if `installed()`.
- If the process's versions node is the version, gets the parent directory of `process.execPath`.
- Awaits `withLock(path.join(ROOT, `node-${version}.lock`), async () => { if (installed()) return…`.
- Returns the bin.

*Source: [prepare.ts:138–151](../../../../../packages/vibestack/src/remote/prepare.ts#L138-L151)*

### `uptimeSeconds()`

*Returns number or none.*

- Tries to parses `fs.readFileSync("/proc/uptime", "utf8").split(" ")[0]` as a number; if that fails, returns nothing (`null`).

*Source: [prepare.ts:153–155](../../../../../packages/vibestack/src/remote/prepare.ts#L153-L155)*

### `restoring(cli?, known?)`

What `<cli> info self --json` says of this box's disk: whether boat is still copying it in and how far it is, done when its answer says nothing of that (a box not made from a snapshot, an older boat) or it cannot ask (no such command), and null when it did not answer. `known`: the answer this process got from boat moments ago, if any, asked instead.

*Takes optional `cli` (text) and optional `known` (text or none); asynchronously returns `{ readonly done: boolean; readonly percent: number | null; }` or none.*

```mermaid
flowchart TD
    s1(["restoring"])
    s2["Set info"]
    s1 --> s2
    s3{"the info's ok is missing?"}
    s2 --> s3
    s4["Return info.missing ? { done: true, percent…"]
    s3 -- "Yes" --> s4
    s5["Protected scope + error handlers"]
    s3 --> s5
```

- Sets the info to `{ ok: true, stdout: known, missing: false }` when the known is set, otherwise `await run(cli, ["inf…`.
- Returns `info.missing ? { done: true, percent: null } : null` if the info's ok is missing.
- Tries the following:
  - Parses `info.stdout` as JSON.
  - Returns `{ done: true, percent: null }` when `typeof sandbox?.hydrated` is not "boolean", otherwise returns an object containing `done` and `percent`.
  On failure:
    - Returns `{ done: true, percent: null }`.

*Source: [prepare.ts:162–170](../../../../../packages/vibestack/src/remote/prepare.ts#L162-L170)*

### `restored(want, waitMs?, pollMs?)`

Waits until boat has finished copying a resumed box's disk in. Until then tool homes, the depot and the worktree are there in part: provision would install again what is on its way, and a check would see its tools replaced under it. Asked through the CLI that keeps the box on, on every run: a resume can keep the boot while the disk is copied in again. Says so each minute it waits; gives up after `waitMs`, when `stop` resolves, when the CLI cannot say, or when it leaves `RESTORE_UNANSWERED` questions in a row unanswered.

*Takes `want` (`{ readonly cli: string; readonly say: (text: string) => voi…`), optional `waitMs` (number), and optional `pollMs` (number).*

```mermaid
flowchart TD
    s1(["restored"])
    s2["Set stopped"]
    s1 --> s2
    s3["void want.stop.then(() = { stopped = true; })"]
    s2 --> s3
    s4["Date.now()"]
    s3 --> s4
    s5["Set known"]
    s4 --> s5
    s6["Set unanswered"]
    s5 --> s6
    s7["For let saidAt = -Infinity; !stopped; await P…"]
    s6 --> s7
```

- Sets the stopped to false.
- Reads `void want.stop.then(() => { stopped = true; })`.
- Calls `Date.now()`.
- Sets the known to the want's known (falling back to nothing (`null`)).
- Sets the unanswered to 0.
- For let saidAt = -Infinity; !stopped; await Promise.race([sleep(una…:
  - Awaits `restoring(want.cli, known)` (What `<cli> info self --json` says of this box's disk: whether boat is still copying it in and how far it is, done when its answer says nothing of that (a box not made from a snapshot, an older boat) or it cannot ask (no such command), and null when it did not answer. `known`: the answer this process got from boat moments ago, if any, asked instead.).
  - Clears the known.
  - When the disk is missing:
    - Returns if `++unanswered` is at least the restore unanswered (`RESTORE_UNANSWERED`).
    - Skips to the next iteration.
  - Updates the unanswered to 0.
  - Returns if `disk.done`.
  - When the current time minus the began is at least the wait milliseconds:
    - Calls `want.say(`[remote] the box's disk is still restoring after ${Math.round(waitMs / 60_000…`.
    - Returns.
  - When the current time minus the said at is at least the restore say milliseconds (`RESTORE_SAY_MS`):
    - Calls `want.say(`[remote] the box's disk is still restoring${disk.percent === null ? "" : ` ($…`.
    - Updates the said at to `Date.now()`.

*Source: [prepare.ts:181–205](../../../../../packages/vibestack/src/remote/prepare.ts#L181-L205)*

### `inputDigests(worktree, setupInputs, provisionInputs)`

Digests of names and contents, files inside submodules included: `setup` of the setup inputs, `install` of the ones among them that decide what a package install installs, and `provision` of the lockfiles among them and of the provision inputs, which decide what provision installs.

*Takes `worktree` (text), `setupInputs` (list of text), and `provisionInputs` (list of text); returns `{ readonly setup: string; readonly install: string; readonly provision: string; }`.*

```mermaid
flowchart TD
    s1(["inputDigests"])
    s2["createHash(sha256)"]
    s1 --> s2
    s3["createHash(sha256)"]
    s2 --> s3
    s4["createHash(sha256)"]
    s3 --> s4
    s5["Set add(hash, file, body)"]
    s4 --> s5
    s6["Set among(file, globs)"]
    s5 --> s6
    s7["For each file in expandInclude(worktree, [...…"]
    s6 --> s7
    s8(["Return { setup: setup.digest(hex).slice(0,…"])
    s7 --> s8
```

- Calls `createHash("sha256")`.
- Calls `createHash("sha256")`.
- Calls `createHash("sha256")`.
- Helper **`add(hash, file, body)`** — Delegates to `hash.update(file).update("\0").update(body).update("\0")`.
- Helper **`among(file, globs)`** — Checks whether any item in the globs satisfies `path.matchesGlob(file, glob)`.
- Walks through each file in `expandInclude(worktree, [...setupInputs, ...provisionInputs…`:
  - Reads file `path.join(worktree, file)`.
  - If `among(file, setupInputs)`, calls `add(setup, file, body)`.
  - If `LOCKFILE.test(file)` or `INSTALL_INPUT.test(file)` and `among(file, setupInputs)`, calls `add(install, file, body)`.
  - If `LOCKFILE.test(file)` and `among(file, setupInputs)` or `among(file, provisionInputs)`, calls `add(provision, file, body)`.
- Returns an object containing `setup` and `install`.

*Source: [prepare.ts:212–225](../../../../../packages/vibestack/src/remote/prepare.ts#L212-L225)*

### `installsPackages(command)`

A setup step that only installs packages (`pnpm --dir tools install --frozen-lockfile`). Followed by a step that does more, it runs again when what it installs changes, not on every edit of a setup input: the steps after it answer for the rest, so what an install's lifecycle scripts make from other inputs belongs in such a step.

*Takes `command` (text); returns yes/no flag.*

Returns false if `/[;&|<>`$()]/.test(command)`, splits `command.trim()` on /\s+/, if the tool is "pnpm", delegates to `["install", "i"].includes(pnpmSubcommand(args).name ?? "")`, and returns whether the tool is "npm" and `["ci", "install", "i"].includes(args[0] ?? "")` or `(tool` is `"yarn" &&…`.

*Source: [prepare.ts:232–237](../../../../../packages/vibestack/src/remote/prepare.ts#L232-L237)*

### `isInstall(argv)`

*Takes `argv` (list of text); returns yes/no flag.*

Returns whether `/^(?:pnpm|npm|yarn)$/.test(argv[0] ?? "")` and `["install", "i", "add", "remove", "rm", "upd…`.

*Source: [prepare.ts:239](../../../../../packages/vibestack/src/remote/prepare.ts#L239)*

### `prepare(want)`

The setup steps not yet done, then provision, then the start commands, under the worktree's lock, with provision's own lock inside it. Provision never goes before a setup step that is still to run: its commands need what setup installs, and a run that stopped mid-setup must not leave every later run failing in provision. The inputs are read inside the lock, so a run that waited for another's setup records the files that are there now. An install command is its own setup: nothing runs before it but the setup of a node_modules another Node or store made, which pnpm replaces only when told it has no terminal. Resolves with the first command list that failed, or null.

*Takes `want` (`PrepareWant`); asynchronously returns `PrepareFailure` or none.*

- Sets `{ run: request, worktree, stateDir, dep…` to the want.
- Sets `{ needs }` to the request.
- Builds a temporary path alongside the destination.
- Calls `depotPaths(depot, request.repoKey)`.
- Delegates to `withLock(path.join(stateDir, "lock"), async () => { await withLock(paths.storeLock, () …`.

*Source: [prepare.ts:276–303](../../../../../packages/vibestack/src/remote/prepare.ts#L276-L303)*

### `provisionIfDue(want, inputs)`

Provision when it is due. When it is not, the worktree's first run on each boot hears so once, and, with no start commands, that provision does not run again after a restart: what it used to start on every boot is not running.

*Takes `want` (`PrepareWant`) and `inputs` (text); asynchronously returns `PrepareFailure` or none.*

- Sets `{ provision, start }` to the want's run needs.
- Returns nothing (`null`) if the provision's length is missing.
- Calls `depotPaths(want.depot, want.run.repoKey)`.
- Calls `digest(...provision)`.
- Builds a temporary path alongside the destination.
- Sets the mark to ``boot ${want.boot}``.
- Delegates to `withLock(path.join(path.dirname(file), "lock"), async () => { const recorded = readJson…`.

*Source: [prepare.ts:310–333](../../../../../packages/vibestack/src/remote/prepare.ts#L310-L333)*

### `startIfDue(want)`

The start commands, when this worktree has not run exactly them since the box booted: what they started does not outlive a stop.

*Takes `want` (`PrepareWant`); asynchronously returns `PrepareFailure` or none.*

```mermaid
flowchart TD
    s1(["startIfDue"])
    s2["Set { start }"]
    s1 --> s2
    s3{"the start's length is missing?"}
    s2 --> s3
    s4["Return null"]
    s3 -- "Yes" --> s4
    s5["Builds path from want.stateDir / started"]
    s3 --> s5
    s6["digest(want.boot, ...start)"]
    s5 --> s6
    s7{"fs.readFileSync(file, { encoding: utf8, fla…?"}
    s6 --> s7
    s8["Return null"]
    s7 -- "Yes" --> s8
    s9["For each command in start"]
    s7 --> s9
    s10["Writes file file"]
    s9 --> s10
    s11(["Return null"])
    s10 --> s11
```

- Sets `{ start }` to the want's run needs.
- Returns nothing (`null`) if the start's length is missing.
- Builds a temporary path alongside the destination.
- Calls `digest(want.boot, ...start)`.
- Returns nothing (`null`) if `fs.readFileSync(file, { encoding: "utf8", flag: "a+" })` is the mark.
- Walks through each command in the start:
  - Calls `want.phase("start", command)`.
  - Awaits `patiently(want, "start", command)` (A provision or start command that fails on a box up for under 15 minutes is retried up to 3 times 20 s apart: that disk is slow, not broken.).
  - Returns `{ phase: "start", command, code }` if the code is not 0.
- Writes file `file`.
- Returns nothing (`null`).

*Source: [prepare.ts:336–349](../../../../../packages/vibestack/src/remote/prepare.ts#L336-L349)*

### `patiently(want, what, command)`

A provision or start command that fails on a box up for under 15 minutes is retried up to 3 times 20 s apart: that disk is slow, not broken.

*Takes `want` (`PrepareWant`), `what` ("provision" or "start"), and `command` (text); asynchronously returns number.*

```mermaid
flowchart TD
    s1(["patiently"])
    s2["envNonNeg(VS_YOUNG_S, YOUNG_S)"]
    s1 --> s2
    s3["envNonNeg(VS_PREPARE_RETRY_MS, RETRY_MS)"]
    s2 --> s3
    s4["For let retry = 0; ; retry++"]
    s3 --> s4
```

- Calls `envNonNeg("VS_YOUNG_S", YOUNG_S)`.
- Calls `envNonNeg("VS_PREPARE_RETRY_MS", RETRY_MS)`.
- For let retry = 0; ; retry++:
  - Awaits `want.shell(command)`.
  - Returns the code if the code is 0 or the retry is the retries (`RETRIES`) or `want.stopped()`.
  - Sets the uptime to `want.uptime()` when `want.uptime`, otherwise `uptimeSeconds()`.
  - Returns the code if the uptime is not set or the uptime is at least the young s.
  - Calls `want.say(`[remote] ${what} step failed with exit ${code} while the box started minutes …`.
  - Runs `want.restored?.()` and `sleep(retryMs)` concurrently.
  - Reads `want.whenStopped ? Promise.race([wait, want.whenStopped]) : wait`.
  - Returns the code if `want.stopped()`.

*Source: [prepare.ts:352–365](../../../../../packages/vibestack/src/remote/prepare.ts#L352-L365)*
