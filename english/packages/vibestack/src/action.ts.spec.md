# action.ts

*Source: [packages/vibestack/src/action.ts](../../../../packages/vibestack/src/action.ts) · TypeScript · rev `a2632c8a2630`*

## Data Shapes & Contracts

### `Input` *(Data Shape)* · [action.ts:16](../../../../packages/vibestack/src/action.ts#L16)

A file a tool reads: its text, and what of the text decides the run, which is what the run is remembered under.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **text** | text | required |
| **key** | text | required |
| **sharedKey** | text | optional |
| **binaryFrom** | text | optional |

### `ActOptions` *(Data Shape)* · [action.ts:18–22](../../../../packages/vibestack/src/action.ts#L18-L22)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **maxCores** | number | optional |
| **again** | yes/no flag | optional |

### `Ran` *(Data Shape)* · [action.ts:76](../../../../packages/vibestack/src/action.ts#L76)

What a run of a tool said: its exit status, all it wrote to the terminal, and every file it wrote beside its inputs.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required |
| **status** | number | required |
| **out** | text | required |
| **stderr** | text | required |
| **stopped** | text | optional |
| **files** | map from text to text | required |

### `Tool` *(Data Shape)* · [action.ts:116](../../../../packages/vibestack/src/action.ts#L116)

The tools run as actions. Each names its program: Quint and LemmaScript by the bytes of their launchers, every package they load, and the Node and platform that run them; the simulator (simulator.ts), which typechecks, compiles and simulates in workers that Node keeps running on Quint's packages (run.ts, `serve`), by the bytes of the script that runs too, its isolated copy where it has one; Dafny by its installation and the solver it is given. And each says whether a run reached its answer, the only kind remembered: a typecheck that found no error and wrote the IR, a harness compiled to its table, or a simulation that held or broke the invariant and wrote its traces; LemmaScript generating the Dafny, or refusing its input; Dafny refusing a file it cannot parse or resolve, an audit that completed, or a verification that counts no failure but the ones it would count again, obligations not proved or out of resources. A run that ran out of time or memory, failed for want of a file, a process or a program, or was stopped, is tried again.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **launcher** | "quint" or "lsc" | optional |
| **script** | text | optional |
| **answered** | function returning yes/no flag | required |

## Behavior

### `SIMULATOR`

Builds a temporary path alongside the destination.

*Source: [action.ts:10](../../../../packages/vibestack/src/action.ts#L10)*

### `LSC_WORKER`

Builds a temporary path alongside the destination.

*Source: [action.ts:11](../../../../packages/vibestack/src/action.ts#L11)*

### `isolatedEnv`

*Returns function returning any value.*

Calls `(() => { let baseKeys: string[] = []; let baseVals: (string | undefined)[] = []; let ca…`.

*Source: [action.ts:24–43](../../../../packages/vibestack/src/action.ts#L24-L43)*

### `writeSharedInput(sharedDir, target, input)`

Give a run `input` at `target` as a hard link to the blob of its text in `sharedDir`, so that runs reading the same text share one file. A blob's name vouches for nothing: anyone can leave a file of that name, and an edit to a run's copy edits the blob. So a link to a blob found there is read back and kept only if it holds the text; otherwise the blob is written anew, and where no link can be made, the run gets a file of its own.

*Takes `sharedDir` (text), `target` (text), and `input` (`Input`).*

```mermaid
flowchart TD
    s1(["writeSharedInput"])
    s2["Set raw key"]
    s1 --> s2
    s3["Set safe key"]
    s2 --> s3
    s4["Builds path from sharedDir / ${safeKey}.blob"]
    s3 --> s4
    s5["Buffer.from(input.text)"]
    s4 --> s5
    s6["Set link()"]
    s5 --> s6
    s7["Set matches()"]
    s6 --> s7
    s8{"link()?"}
    s7 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10["Protected scope + error handlers"]
    s8 --> s10
    s11{"link()?"}
    s10 --> s11
    s12["Handle branch"]
    s11 -- "Yes" --> s12
    s13["Writes file target"]
    s11 --> s13
```

- Sets the raw key to the input's shared key.
- Sets the safe key to whether the raw key is present and `/^[A-Za-z0-9._-]+$/.test(rawKey)` and `!rawKey.includes("..") …`.
- Builds a temporary path alongside the destination.
- Calls `Buffer.from(input.text)`.
- Helper **`link()`:**
  - Tries the following:
    - Calls `fs.linkSync(blob, target)`.
    - Returns true.
    On failure:
      - Returns false.
- Helper **`matches()`** — Calls `fs.statSync(target, { throwIfNoEntry: false })`, then returns whether the stat's size is the bytes' length and `fs.readFileSync(target).equals(bytes)`.
- When `link()`:
  - Returns if `matches()`.
  - Calls `fs.rmSync(target, { force: true })`.
- Tries to call `writeWhole(blob, bytes)`; if that fails, writes file `target`.
- When `link()`:
  - Returns if `matches()`.
  - Calls `fs.rmSync(target, { force: true })`.
- Writes file `target`.

*Source: [action.ts:51–73](../../../../packages/vibestack/src/action.ts#L51-L73)*

### `violated(r)`

Whether Quint ended a simulation by finding a state that breaks the invariant: its last word, never its output.

*Takes `r` (`Pick<Ran, "status"` or `"stderr">`); returns yes/no flag.*

Returns whether the r's status is 1 and `/(?:^|\n)error: Invariant violated$/.test(r.stderr.trimEnd())`.

*Source: [action.ts:79](../../../../packages/vibestack/src/action.ts#L79)*

### `completed(r)`

Whether a simulation reached its answer: the invariant held or broke, and its traces are written.

*Takes `r` (`Ran`); returns yes/no flag.*

Returns `(r.ok || violated(r)) && Object.keys(r.files).some((f) => f.endsWith(".itf.json"))`.

*Source: [action.ts:82](../../../../packages/vibestack/src/action.ts#L82)*

### `readable(r)`

Whether every JSON file a run wrote parses. One that does not was damaged where it ran (a bit flipped in memory turned `true` into `trua`), and a kept run is shared by every worktree and box, so it is never kept: the tool runs again.

*Takes `r` (`Ran`); returns yes/no flag.*

Checks whether every item in `Object.entries(r.files)` `([f, text]) => { if (!f.endsWith(".json")) return true; try…`.

*Source: [action.ts:88–91](../../../../packages/vibestack/src/action.ts#L88-L91)*

### `typed(r)`

Whether a typecheck found no error and wrote the IR.

*Takes `r` (`Ran`); returns yes/no flag.*

Returns whether `r.ok` and `Object.keys(r.files).length` exceeds 0.

*Source: [action.ts:94](../../../../packages/vibestack/src/action.ts#L94)*

### `refused(r)`

Whether Dafny refused a file it could not parse or resolve, which it does again for the same file.

*Takes `r` (`Ran`); returns yes/no flag.*

Returns whether the r's status is 2 and `/^\d+ (?:resolution\/type|parse) errors? detected in /m.test(r.out)`.

*Source: [action.ts:100](../../../../packages/vibestack/src/action.ts#L100)*

### `declined(r)`

Whether LemmaScript refused its input, as it does again for the same input: an error of its own, not of the system it runs on.

*Takes `r` (`Ran`); returns yes/no flag.*

Returns whether the r's status is 1 and `/^(?:ERROR|WARNING): /m.test(r.stderr)` and `!/\bE[A-Z]{2,}: |could not ru…`.

*Source: [action.ts:103](../../../../packages/vibestack/src/action.ts#L103)*

### `TOOLS`

| Key | Value |
| :--- | :--- |
| `quint` | { launcher: "quint", answered: (args: string[], r: Ran) => args[0] … |
| `simulator` | { launcher: "quint", script: SIMULATOR, answered: (args: string[], … |
| `lsc` | { launcher: "lsc", script: LSC_WORKER, answered: (_args: string[], … |
| `dafny` | { answered: (args: string[], r: Ran) => refused(r) \|\| (args[0] === … |

*Source: [action.ts:117–137](../../../../packages/vibestack/src/action.ts#L117-L137)*

### `ANSWERS`

The version of what a kept run of a tool holds: the `Ran` it is kept as, what of a program's output and files makes it (this file and run.ts, `relativeTo`), and which runs reached their answer (`TOOLS`). A run is remembered under it in place of the code of these files, so that a change to the tools that leaves what a run holds as it was runs no verifier again. Raise it with any change to what a kept run holds: the selftest "a run of a tool is remembered under the version of what it holds" records the digest of the code that decides it (cache.ts, `answeringCode`) for this version, and fails on any change to that code until the digest is recorded again.

*Returns `2`.*

Sets the answers (`ANSWERS`) to 2.

*Source: [action.ts:147](../../../../packages/vibestack/src/action.ts#L147)*

### `act(memory, tool, args, dir, files, options?)`

Run a tool with `args` in `dir`, a directory of the project or an absolute one, made anew with only `files` in it, or say what the same run said before. A run is remembered under the program, the arguments, what decides each file and `ANSWERS`: a change elsewhere in the tools runs the tool again only where it changes what the tool reads, and a file left out of `files` is one the tool cannot find. Only a run that reached its answer is remembered, and not when the program was installed again during the run; a process that outlives a reinstall names the program installed now.

*Takes `memory` (`Memory`), `tool` (`keyof typeof TOOLS`), `args` (list of text), `dir` (`string | { tempPrefix: string }`), `files` (map from text to `Input`), and optional `options` (`ActOptions`); asynchronously returns `Ran`.*

- If the tool is "dafny" and `!inSteadyCheck()`, delegates to `steady(() => act(memory, tool, args, dir, files, options))`.
- Sets `{ launcher, script, answered }` to the entry for the tool in TOOLS.
- Sets the installed to whether the launcher exists and `installedProgram(memory.root, launcher)`.
- When the installed exists and `!verifyIsolatedProgram(installed)`:
  - Updates the installed to `recoverIsolatedProgram(memory.root, launcher!, installed)`.
  - When the installed exists and `!verifyIsolatedProgram(installed)`:
    - Calls `stableInstallation(false)`.
    - Throws `InstallationChanged`.
- Throws an error (`${launcher} is not installed; run pnpm install`) if the launcher exists and the installed is missing.
- Sets the exe to `installed?.exe` (falling back to `dafnyLauncher()`).
- Sets the active script to whether the script exists and `(tool` is `"lsc" ? installed?.isolated?.script : (installed?.isolated?.scr…`.
- Sets the since to whether the active script exists and `stamp([activeScript])`.
- Sets the ID to whether `installed ? installed.id` and `installed.id + (activeScript ? ` ${executableDigest(act…`.
- Sets the evaluates to (tool === "quint" || tool === "simulator") && args[0] === "run.
- Sorts `Object.keys(files)`.
- Joins `[tool, args[0], ...inputs]` with " ".
- Sets the key to an object containing `answers` and `args`.
- Awaits `entry(memory.root, "action", subject, { program: id, ...key }, evaluates)`.
- Sets the known to nothing (`undefined`) when `options?.again`, otherwise `recall<Ran>(memory, at)`.
- Returns the known if the known exists.
- Sets the temporary to typeof dir !== "string.
- Sets the where to `fs.mkdtempSync(path.join(os.tmpdir(), dir.tempPrefix))` when the temporary exists, otherwise `path.resolve(m…`.
- Runs with guaranteed cleanup:
  - Sets the shared directory to nothing (`undefined`).
  - When the temporary is missing:
    - Calls `fs.rmSync(where, { recursive: true, force: true })`.
    - Creates directory `where`.
    - Resolves path from `memory.root` / `"gen"` / `"traces"`.
    - Resolves path from `memory.root` / `"gen"` / `"proof"`.
    - When the where starts with simRoot + path.sep:
      - Updates the shared directory to `path.join(simRoot, ".shared")`.
    - Otherwise:
      - If the where starts with proofRoot + path.sep, updates the shared directory to `path.join(proofRoot, ".shared")`.
  - Walks through each entry (`f` and `input`) in `Object.entries(files)`:
    - Builds a temporary path alongside the destination.
    - When `input.binaryFrom`:
      - Tries the following:
        - Calls `fs.linkSync(input.binaryFrom, target)`.
        On failure:
          - Tries to call `fs.copyFileSync(input.binaryFrom, target, fs.constants.COPYFILE_FICLONE)`; if that fails, calls `fs.copyFileSync(input.binaryFrom, target)`.
    - Otherwise:
      - When the shared directory exists and the input's shared key is present or `f` is the table (`TABLE`) or `f` ends with ".dfy" or the input's text length is at least the shared threshold (`SHARED_THRESHOLD`):
        - Calls `writeSharedInput(sharedDir, target, input)` (Give a run `input` at `target` as a hard link to the blob of its text in `sharedDir`, so that runs reading the same text share one file. A blob's name vouches for nothing: anyone can leave a file of that name, and an edit to a run's copy edits the blob. So a link to a blob found there is read back and kept only if it holds the text; otherwise the blob is written anew, and where no link can be made, the run gets a file of its own.).
      - Otherwise:
        - Writes file `target`.
  - Calls `performance.now()`.
  - Sets the isolated to `installed?.isolated`.
  - Sets the selected to the active script (falling back to `isolated?.entry`).
  - Sets the environment to `isolatedEnv()` when the isolated exists, otherwise nothing (`undefined`).
  - Sets the priority to 0 when the tool is "quint" or the tool is "simulator", otherwise 2.
  - Sets the flags to `["--no-global-search-paths"]` when the isolated exists, otherwise an empty list.
  - Sets the maximum cores to `Math.max(1, options?.maxCores ?? 1)` when the tool is "dafny" and the first item in the arguments is "verify", otherwise 1.
  - Sets the cores index to `args.indexOf("--cores")` when the maximum cores exceeds 1, otherwise -1.
  - Sets the exec arguments to `[...flags, selected, ...args]` when the selected exists, otherwise `coresIdx >= 0 ? (granted: number) => gra…`.
  - Calls `programKey(tool, args[0] ?? "", memory.root)`.
  - Awaits `(activeScript ? serve(isolated ?? installed!, activeScript, flags, env, { cwd: where, a…`.
  - Sorts `fs.readdirSync(where, { withFileTypes: true }).filter((f) => f.isFile() && !Object.hasOwn(files, f.name)).map((f) => f.name)`.
  - Helper **`said(text)`** — Delegates to `relativeTo(memory.root, text)`.
  - Sets the ran to an object containing `ok`, `status`, and `out`.
  - When the ran's stopped is missing and `answered(args, ran)` and `readable(ran)`:
    - When the installed exists:
      - If `stableInstallation(!activeScript || stamp([activeScript]) === since)`, calls `store(memory, at, ran, { program: installed, began })`.
    - Otherwise:
      - Calls `store(memory, at, ran, "dafny")`.
  - Returns the ran.
  Always afterwards: if the temporary exists, calls `fs.rmSync(where, { recursive: true, force: true })`.

*Source: [action.ts:157–240](../../../../packages/vibestack/src/action.ts#L157-L240)*
