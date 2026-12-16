# Module Specification: `action.ts`

- **Source:** `packages/vibestack/src/action.ts` (TypeScript, rev `a2632c8a2630`)
- **Coverage:** 20 explained · 0 partial · 0 opaque (20 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Input` | `text: string`, `key: string`, `sharedKey?: string`, `binaryFrom?: string` — *Intent: A file a tool reads: its text, and what of the text decides the run, which is what the run is remembered under.* | `action.ts:L16` |
| export interface | `ActOptions` | `maxCores?: number`, `again?: boolean` | `action.ts:L18-L22` |
| export interface | `Ran` | `ok: boolean`, `status: number`, `out: string`, `stderr: string`, `stopped?: string`, `files: Record<string, string>` — *Intent: What a run of a tool said: its exit status, all it wrote to the terminal, and every file it wrote beside its inputs.* | `action.ts:L76` |
| interface | `Tool` | `launcher?: "quint" \| "lsc"`, `script?: string`, `answered: (args: string[], r: Ran) => boolean` — *Intent: The tools run as actions. Each names its program: Quint and LemmaScript by the bytes of their launchers, every package they load, and the Node and platform that run them; the simulator (simulator.ts), which typechecks, compiles and simulates in workers that Node keeps running on Quint's packages (run.ts, `serve`), by the bytes of the script that runs too, its isolated copy where it has one; Dafny by its installation and the solver it is given. And each says whether a run reached its answer, the only kind remembered: a typecheck that found no error and wrote the IR, a harness compiled to its table, or a simulation that held or broke the invariant and wrote its traces; LemmaScript generating the Dafny, or refusing its input; Dafny refusing a file it cannot parse or resolve, an audit that completed, or a verification that counts no failure but the ones it would count again, obligations not proved or out of resources. A run that ran out of time or memory, failed for want of a file, a process or a program, or was stopped, is tried again.* | `action.ts:L116` |

## Behaviors

### `SIMULATOR` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `SIMULATOR`: Calls `path.join(import.meta.dirname, `simulator${path.extname(import.meta.filename)}`)`.

<details>
<summary>Details & Provenance (`action.ts:L10`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/action.ts:10-10` (offsets `528..627`, hash `1a1c94b3f52e`)

</details>

### `LSC_WORKER` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `LSC_WORKER`: Calls `path.join(import.meta.dirname, `lsc-worker${path.extname(import.meta.filename)}`)`.

<details>
<summary>Details & Provenance (`action.ts:L11`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/action.ts:11-11` (offsets `628..729`, hash `4ca1e193d199`)

</details>

### `isolatedEnv` (value)

- **Contract (declared/inferred):** Returns `() => any`

**Execution sequence:**
1. Stores as `isolatedEnv`: Calls `(() => { let baseKeys: string[] = []; let baseVals: (string | undefined)[] = []; let ca…`.

<details>
<summary>Details & Provenance (`action.ts:L24-L43`, status: explained)</summary>

- Raw return type: `() => any`
- Source span: `packages/vibestack/src/action.ts:24-43` (offsets `1209..1977`, hash `60b62e1ac7fa`)

</details>

### `writeSharedInput` (function)

- **Author intent (jsdoc):** Give a run `input` at `target` as a hard link to the blob of its text in `sharedDir`, so that runs reading the same text share one file. A blob's name vouches for nothing: anyone can leave a file of that name, and an edit to a run's copy edits the blob. So a link to a blob found there is read back and kept only if it holds the text; otherwise the blob is written anew, and where no link can be made, the run gets a file of its own.
- **Inputs:** `sharedDir: string`, `target: string`, `input: Input`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `rawKey` to `input.sharedKey`.
2. Sets `safeKey` to `rawKey !== undefined && /^[A-Za-z0-9._-]+$/.test(rawKey) && !rawKey.includes("..") …`.
3. Stores as `blob`: Calls `path.join(sharedDir, `${safeKey}.blob`)`.
4. Stores as `bytes`: Calls `Buffer.from(input.text)`.
5. Sets `link` to `() => { try { fs.linkSync(blob, target); return true; } catch { return false; } }`.
6. Sets `matches` to `() => { const stat = fs.statSync(target, { throwIfNoEntry: false }); return stat?.s…`.
7. **If** `link()`:
   1. **If** `matches()`:
      1. Returns `void`.
   2. Calls `fs.rmSync(target, { force: true })`.
8. **Runs protected scope** with failure handling:
   1. Calls `writeWhole(blob, bytes)`.
   **On failure** (`any exception`):
      1. Returns result of: Calls `fs.writeFileSync(target, bytes)`.
9. **If** `link()`:
   1. **If** `matches()`:
      1. Returns `void`.
   2. Calls `fs.rmSync(target, { force: true })`.
10. Calls `fs.writeFileSync(target, bytes)`.

<details>
<summary>Details & Provenance (`action.ts:L51-L73`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/action.ts:51-73` (offsets `2433..3386`, hash `4e8e96f9dfe7`)

</details>

### `violated` (exported function)

- **Author intent (jsdoc):** Whether Quint ended a simulation by finding a state that breaks the invariant: its last word, never its output.
- **Inputs:** `r: Pick<Ran, "status" | "stderr">`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `r.status === 1 && /(?:^|\n)error: Invariant violated$/.test(r.stderr.trimEnd())`.

<details>
<summary>Details & Provenance (`action.ts:L79`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/action.ts:79-79` (offsets `3763..3906`, hash `06c3ebbbc2e8`)

</details>

### `completed` (exported function)

- **Author intent (jsdoc):** Whether a simulation reached its answer: the invariant held or broke, and its traces are written.
- **Inputs:** `r: Ran`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `(r.ok || violated(r)) && Object.keys(r.files).some((f) => f.endsWith(".itf.json"))`.

<details>
<summary>Details & Provenance (`action.ts:L82`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/action.ts:82-82` (offsets `4013..4133`, hash `b73a3868ba74`)

</details>

### `readable` (function)

- **Author intent (jsdoc):** Whether every JSON file a run wrote parses. One that does not was damaged where it ran (a bit flipped in memory turned `true` into `trua`), and a kept run is shared by every worktree and box, so it is never kept: the tool runs again.
- **Inputs:** `r: Ran`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `Object.entries(r.files).every(([f, text]) => { if (!f.endsWith(".json")) return true; t…`.

<details>
<summary>Details & Provenance (`action.ts:L88-L91`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/action.ts:88-91` (offsets `4383..4568`, hash `017a096d15a7`)

</details>

### `typed` (function)

- **Author intent (jsdoc):** Whether a typecheck found no error and wrote the IR.
- **Inputs:** `r: Ran`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `r.ok && Object.keys(r.files).length > 0`.

<details>
<summary>Details & Provenance (`action.ts:L94`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/action.ts:94-94` (offsets `4630..4696`, hash `b630c49e0113`)

</details>

### `refused` (function)

- **Author intent (jsdoc):** Whether Dafny refused a file it could not parse or resolve, which it does again for the same file.
- **Inputs:** `r: Ran`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `r.status === 2 && /^\d+ (?:resolution\/type|parse) errors? detected in /m.test(r.out)`.

<details>
<summary>Details & Provenance (`action.ts:L100`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/action.ts:100-100` (offsets `4995..5109`, hash `f366aa499843`)

</details>

### `declined` (function)

- **Author intent (jsdoc):** Whether LemmaScript refused its input, as it does again for the same input: an error of its own, not of the system it runs on.
- **Inputs:** `r: Ran`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `r.status === 1 && /^(?:ERROR|WARNING): /m.test(r.stderr) && !/\bE[A-Z]{2,}: |could not ru…`.

<details>
<summary>Details & Provenance (`action.ts:L103`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/action.ts:103-103` (offsets `5245..5392`, hash `497f978ef855`)

</details>

### `ANSWERS` (exported value)

- **Author intent (jsdoc):** The version of what a kept run of a tool holds: the `Ran` it is kept as, what of a program's output and files makes it (this file and run.ts, `relativeTo`), and which runs reached their answer (`TOOLS`). A run is remembered under it in place of the code of these files, so that a change to the tools that leaves what a run holds as it was runs no verifier again. Raise it with any change to what a kept run holds: the selftest "a run of a tool is remembered under the version of what it holds" records the digest of the code that decides it (cache.ts, `answeringCode`) for this version, and fails on any change to that code until the digest is recorded again.
- **Contract (declared/inferred):** Returns `2`

**Execution sequence:**
1. Sets `ANSWERS` to `2`.

<details>
<summary>Details & Provenance (`action.ts:L147`, status: explained)</summary>

- Raw return type: `2`
- Source span: `packages/vibestack/src/action.ts:147-147` (offsets `8255..8280`, hash `bc5f4ead6ed5`)

</details>

### `act` (exported function)

- **Author intent (jsdoc):** Run a tool with `args` in `dir`, a directory of the project or an absolute one, made anew with only `files` in it, or say what the same run said before. A run is remembered under the program, the arguments, what decides each file and `ANSWERS`: a change elsewhere in the tools runs the tool again only where it changes what the tool reads, and a file left out of `files` is one the tool cannot find. Only a run that reached its answer is remembered, and not when the program was installed again during the run; a process that outlives a reinstall names the program installed now.
- **Inputs:** `memory: Memory`, `tool: keyof typeof TOOLS`, `args: string[]`, `dir: string | { tempPrefix: string }`, `files: Record<string, Input>`, `options?: ActOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Ran>`

**Execution sequence:**
1. **If** `tool === "dafny" && !inSteadyCheck()`:
   1. Returns result of: Calls `steady(() => act(memory, tool, args, dir, files, options))`.
2. Sets `{ launcher, script, answered }` to `TOOLS[tool]`.
3. Sets `installed` to `launcher && installedProgram(memory.root, launcher)`.
4. **If** `installed && !verifyIsolatedProgram(installed)`:
   1. Mutates state: installed = recoverIsolatedProgram(memory.root, launcher!, installed).
   2. **If** `installed && !verifyIsolatedProgram(installed)`:
      1. Calls `stableInstallation(false)`.
      2. **Throws** `new InstallationChanged()`.
5. **If** `launcher && !installed`:
   1. **Throws** `new Error(`${launcher} is not installed; run pnpm install`)`.
6. Sets `exe` to `installed?.exe ?? dafnyLauncher()`.
7. Sets `activeScript` to `script && (tool === "lsc" ? installed?.isolated?.script : (installed?.isolated?.scr…`.
8. Sets `since` to `activeScript && stamp([activeScript])`.
9. Sets `id` to `installed ? installed.id && installed.id + (activeScript ? ` ${executableDigest(act…`.
10. Sets `evaluates` to `(tool === "quint" || tool === "simulator") && args[0] === "run"`.
11. Stores as `inputs`: Calls `Object.keys(files).sort()`.
12. Stores as `subject`: Calls `[tool, args[0], ...inputs].join(" ")`.
13. Sets `key` to `{ answers: String(ANSWERS), args: JSON.stringify(args), ...Object.fromEntries(input…`.
14. Stores as `at`: Awaits `entry(memory.root, "action", subject, { program: id, ...key }, evaluates)`.
15. Sets `known` to `options?.again ? undefined : recall<Ran>(memory, at)`.
16. **If** `known`:
   1. Returns `known`.
17. Sets `temporary` to `typeof dir !== "string"`.
18. Sets `where` to `temporary ? fs.mkdtempSync(path.join(os.tmpdir(), dir.tempPrefix)) : path.resolve(m…`.
19. **Ensures cleanup afterwards** around:
   1. Sets `sharedDir` to `undefined`.
   2. **If** `!temporary`:
      1. Calls `fs.rmSync(where, { recursive: true, force: true })`.
      2. Calls `fs.mkdirSync(where, { recursive: true })`.
      3. Stores as `simRoot`: Calls `path.resolve(memory.root, "gen", "traces")`.
      4. Stores as `proofRoot`: Calls `path.resolve(memory.root, "gen", "proof")`.
      5. **If** `where.startsWith(simRoot + path.sep)`:
         1. Mutates state: sharedDir = path.join(simRoot, ".shared").
         **Otherwise:**
            1. **If** `where.startsWith(proofRoot + path.sep)`:
               1. Mutates state: sharedDir = path.join(proofRoot, ".shared").
   3. **Loops (for-of)** over `const [f, input] of Object.entries(files)`:
      1. Stores as `target`: Calls `path.join(where, f)`.
      2. **If** `input.binaryFrom`:
         1. **Runs protected scope** with failure handling:
            1. Calls `fs.linkSync(input.binaryFrom, target)`.
            **On failure** (`any exception`):
               1. **Runs protected scope** with failure handling:
                  1. Calls `fs.copyFileSync(input.binaryFrom, target, fs.constants.COPYFILE_FICLONE)`.
                  **On failure** (`any exception`):
                     1. Calls `fs.copyFileSync(input.binaryFrom, target)`.
         **Otherwise:**
            1. **If** `sharedDir && (input.sharedKey !== undefined || f === TABLE || f.endsWith(".dfy"…`:
               1. Calls `writeSharedInput(sharedDir, target, input)`. *(callee intent: Give a run `input` at `target` as a hard link to the blob of its text in `sharedDir`, so that runs reading the same text share one file. A blob's name vouches for nothing: anyone can leave a file of that name, and an edit to a run's copy edits the blob. So a link to a blob found there is read back and kept only if it holds the text; otherwise the blob is written anew, and where no link can be made, the run gets a file of its own.)*
               **Otherwise:**
                  1. Calls `fs.writeFileSync(target, input.text)`.
   4. Stores as `began`: Calls `performance.now()`.
   5. Sets `isolated` to `installed?.isolated`.
   6. Sets `selected` to `activeScript ?? isolated?.entry`.
   7. Sets `env` to `isolated ? isolatedEnv() : undefined`.
   8. Sets `priority` to `tool === "quint" || tool === "simulator" ? 0 : 2`.
   9. Sets `flags` to `isolated ? ["--no-global-search-paths"] : []`.
   10. Sets `maxCores` to `tool === "dafny" && args[0] === "verify" ? Math.max(1, options?.maxCores ?? 1) : 1`.
   11. Sets `coresIdx` to `maxCores > 1 ? args.indexOf("--cores") : -1`.
   12. Sets `execArgs` to `selected ? [...flags, selected, ...args] : coresIdx >= 0 ? (granted: number) => gra…`.
   13. Stores as `memKey`: Calls `programKey(tool, args[0] ?? "", memory.root)`.
   14. Stores as `r`: Awaits `(activeScript ? serve(isolated ?? installed!, activeScript, flags, env, { cwd: where, a…`.
   15. Stores as `written`: Calls `fs.readdirSync(where, { withFileTypes: true }).filter((f) => f.isFile() && !Object.hasO…`.
   16. Sets `said` to `(text: string) => relativeTo(memory.root, text)`.
   17. Sets `ran` to `{ ok: r.status === 0 && !r.stopped, status: r.status, out: said(`${r.stdout}${r.std…`.
   18. **If** `!ran.stopped && answered(args, ran) && readable(ran)`:
      1. **If** `installed`:
         1. **If** `stableInstallation(!activeScript || stamp([activeScript]) === since)`:
            1. Calls `store(memory, at, ran, { program: installed, began })`.
         **Otherwise:**
            1. Calls `store(memory, at, ran, "dafny")`.
   19. Returns `ran`.
   **Always afterwards (finally):**
      1. **If** `temporary`:
         1. Calls `fs.rmSync(where, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`action.ts:L157-L240`, status: explained)</summary>

- Raw return type: `Promise<Ran>`
- Source span: `packages/vibestack/src/action.ts:157-240` (offsets `8888..14083`, hash `f15987b64092`)

</details>
