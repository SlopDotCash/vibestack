# Module Specification: `project.ts`

- **Source:** `packages/studio/src/project.ts` (TypeScript, rev `02ec6d5f3737`)
- **Coverage:** 84 explained · 1 partial · 0 opaque (85 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `SpecCommandOptions` | readonly `includeMonorepoSibling?: boolean`, readonly `resolveOnPath?: (name: string) => string \| undefined` | `project.ts:L44-L47` |
| export interface | `SpecTreeWatcher` | `sync: void`, `close: void` | `project.ts:L117-L122` |
| export interface | `SpecView` | `file: string`, `module: string`, `hash: string`, `text: string`, `outline: Outline` — *Intent: One spec as the page shows it: its text, the hash a publish names it by, and its outline (spec/outline.md).* | `project.ts:L462` |
| export interface | `ReviewItem` | `where: string`, `file?: string`, `key?: string`, `status: string`, `prose?: string`, `quint?: string` — *Intent: A story, rule, document, removed spec or contract of verified code (`pendingContracts`) waiting for sign-off, with what there is to read of it.* | `project.ts:L464` |
| export interface | `ProjectTree` | readonly `root: string`, `parsed?: { texts: Record<string, string>; fileCount: number; specs: ReviewSpec[]…`, `meta?: { componentsStamp: string; citationsStamp: string; components?: Compone…`, `graphCache?: { key: string; specs: SpecView[]; graphs: Record<string, SpecModelGraph…` | `project.ts:L470-L484` |
| export interface | `JobView` | `label: string`, `status: "running" \| "passed" \| "failed" \| "stopped"`, `started: number`, `finished?: number`, `log: string[]` — *Intent: A job as the page sees it: what ran, how it ended, and the last of what it printed.* | `project.ts:L912` |
| export interface | `Check` | `results: Result[]`, `ok?: boolean`, `next?: string`, `finished?: number` — *Intent: The last check's results as they arrive; once it finished, its whole report and when.* | `project.ts:L914` |
| export interface | `Snapshot` | `project: { id: string; name: string; root: string }`, `specDir: string`, `session: Session`, `heard: boolean`, `specs: SpecView[]`, `graphs: Record<string, SpecModelGraph>`, `review: ReviewItem[]`, `signOff: boolean`, `problem?: string`, `manifest?: Manifest`, `prompt: string`, `check?: Check`, `jobs: Partial<Record<"check" \| "agent" \| "accept" \| "build", JobView>>`, `agents: { id: string; label: string; available: boolean; link?: string }[]`, `app: { script?: string; url?: string; log: string[]; buildable: boolean }` — *Intent: Everything the page (./page/) shows for a project, as ./server.vibe answers `GET /api/project`.* | `project.ts:L916-L937` |
| export interface | `Publish` | `files: { file: string; base: string \| null; text: string \| null }[]`, `origins: [string, string \| null][]`, `force?: boolean` — *Intent: What the page asks to publish: each file as it was loaded (`base`, a hash) and as it is now (`text`, null to delete).* | `project.ts:L940` |
| interface | `State` | `baseline: Record<string, string>`, `ids: Ids` | `project.ts:L941` |
| export type | `Plan` | \| { status: 400 \| 409; body: { error: string; conflicts?: string[] } } \| { status: 200; disk: Record<string, string>; s… — *Intent: What publishing writes, or why it may not.* | `project.ts:L943-L945` |

## Behaviors

### `EXT` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `EXT`: Calls `path.extname(import.meta.filename)`.

<details>
<summary>Details & Provenance (`project.ts:L27`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:27-27` (offsets `1853..1900`, hash `45589c603568`)

</details>

### `STUDIO_ROOT` (exported value)

- **Author intent (jsdoc):** The studio package directory (packages/studio/ from source, or package root when bundled).
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `STUDIO_ROOT`: Calls `path.resolve(import.meta.dirname, "..")`.

<details>
<summary>Details & Provenance (`project.ts:L30`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:30-30` (offsets `2030..2097`, hash `6a069ed1911e`)

</details>

### `REPO_ROOT` (exported value)

- **Author intent (jsdoc):** The monorepo root directory, when developing inside the monorepo.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `REPO_ROOT`: Calls `path.resolve(STUDIO_ROOT, "..", "..")`.

<details>
<summary>Details & Provenance (`project.ts:L32`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:32-32` (offsets `2171..2234`, hash `c41ab2c85997`)

</details>

### `TOOLS` (exported value)

- **Author intent (jsdoc):** The monorepo core toolchain source directory, when developing inside the monorepo.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `TOOLS`: Calls `path.resolve(STUDIO_ROOT, "..", "vibestack", "src")`.

<details>
<summary>Details & Provenance (`project.ts:L34`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:34-34` (offsets `2325..2398`, hash `9b288c4f8e96`)

</details>

### `PUBLIC` (exported value)

- **Author intent (jsdoc):** The page, as built by ../vite.config.ts: dist/page/ beside dist/server.mjs when bundled, or ../dist/page/ from src/.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `PUBLIC` to `BUNDLED ? path.join(import.meta.dirname, "page") : path.join(STUDIO_ROOT, "dist", "…`.

<details>
<summary>Details & Provenance (`project.ts:L36`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:36-36` (offsets `2523..2635`, hash `0d926ac37600`)

</details>

### `NODE` (exported value)

- **Author intent (jsdoc):** This Node, to run local scripts with.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `NODE` to `process.execPath`.

<details>
<summary>Details & Provenance (`project.ts:L38`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:38-38` (offsets `2681..2718`, hash `84aaa5494424`)

</details>

### `specCommand` (exported function)

- **Author intent (jsdoc):** Resolve the target project's `spec` command in priority order: 1. Target project's `node_modules/.bin/{spec,vibestack}` 2. Target project's vendored `vibestack/spec.ts` 3. Target project's or monorepo sibling `packages/vibestack/{dist/spec.js,src/spec.ts}` 4. Global `vibestack` on `PATH` (for standalone non-Node repos) 5. Fallback `pnpm dlx --package=<GitHub Release tarball> vibestack`
- **Inputs:** `root: string`, `args: string[]`, `options?: SpecCommandOptions`
- **Contract (declared/inferred):** Returns `[string, string[]]`

**Execution sequence:**
1. **Loops (for-of)** over `const binName of [SPEC_BIN, VIBESTACK_BIN]`:
   1. Stores as `localBin`: Calls `path.join(root, "node_modules", ".bin", binName)`.
   2. **If** `fs.existsSync(localBin)`:
      1. Returns `[localBin, args]`.
2. Stores as `vendored`: Calls `path.join(root, "vibestack", "spec.ts")`.
3. **If** `fs.existsSync(vendored)`:
   1. Returns `[NODE, [vendored, ...args]]`.
4. Sets `localPackageCandidates` to `BUNDLED ? [ path.join(root, "packages", "vibestack", "dist", "spec.js"), path.join(…`.
5. Sets `monorepoSiblingCandidates` to `options?.includeMonorepoSibling === false ? [] : BUNDLED ? [ path.resolve(STUDIO_RO…`.
6. Stores as `sibling`: Calls `[...localPackageCandidates, ...monorepoSiblingCandidates].find((file) => fs.existsSync(…`.
7. **If** `sibling`:
   1. Returns `[NODE, [sibling, ...args]]`.
8. Stores as `globalBin`: Calls `(options?.resolveOnPath ?? onPath)("vibestack")`.
9. **If** `globalBin`:
   1. Returns `[globalBin, args]`.
10. Returns `["pnpm", ["dlx", `--package=${VIBESTACK_RELEASE_TARBALL}`, "vibestack", ...args]]`.

<details>
<summary>Details & Provenance (`project.ts:L58-L94`, status: explained)</summary>

- Raw return type: `[string, string[]]`
- Source span: `packages/studio/src/project.ts:58-94` (offsets `3573..5156`, hash `20d1a1e02eee`)

</details>

### `createServer` (exported function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `http.createServer()`.

<details>
<summary>Details & Provenance (`project.ts:L97`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:97-97` (offsets `5181..5235`, hash `9493c95851ee`)

</details>

### `commandLine` (exported function)

- **Author intent (jsdoc):** The directory and arguments Studio was started with. @throws {never}
- **Contract (declared/inferred):** Returns `{ cwd: any; args: any; }`

**Execution sequence:**
1. Returns `{ cwd: process.cwd(), args: process.argv.slice(2) }`.

<details>
<summary>Details & Provenance (`project.ts:L99`, status: explained)</summary>

- Raw return type: `{ cwd: any; args: any; }`
- Source span: `packages/studio/src/project.ts:99-99` (offsets `5312..5399`, hash `9e2c13cfb9d8`)

</details>

### `interactive` (exported function)

- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `process.stdout.isTTY === true`.

<details>
<summary>Details & Provenance (`project.ts:L101`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/project.ts:101-101` (offsets `5423..5486`, hash `c6b19316e9ef`)

</details>

### `opener` (exported function)

- **Author intent (jsdoc):** The program that opens a URL in the browser. @throws {never}
- **Contract (declared/inferred):** Returns `"open" | "explorer" | "xdg-open"`

**Execution sequence:**
1. Returns `process.platform === "darwin" ? "open" : process.platform === "win32" ? "explorer" : "xdg…`.

<details>
<summary>Details & Provenance (`project.ts:L103`, status: explained)</summary>

- Raw return type: `"open" | "explorer" | "xdg-open"`
- Source span: `packages/studio/src/project.ts:103-103` (offsets `5555..5681`, hash `e9f706243c13`)

</details>

### `openBrowser` (exported function)

- **Author intent (jsdoc):** Launch the OS browser opener detached so it outlives any request or startup scope. @throws {never}
- **Inputs:** `url: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `child`: Calls `spawn(opener(), [url], { detached: true, stdio: "ignore" })`.
   2. Calls `child.on("error", () => {})`.
   3. Calls `child.unref()`.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`project.ts:L105-L113`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/project.ts:105-113` (offsets `5788..6034`, hash `f90bf88e87ea`)

</details>

### `finder` (exported function)

- **Author intent (jsdoc):** The program that says whether another is on the PATH. @throws {never}
- **Contract (declared/inferred):** Returns `"where" | "which"`

**Execution sequence:**
1. Returns `process.platform === "win32" ? "where" : "which"`.

<details>
<summary>Details & Provenance (`project.ts:L115`, status: explained)</summary>

- Raw return type: `"where" | "which"`
- Source span: `packages/studio/src/project.ts:115-115` (offsets `6112..6191`, hash `cb3095782e46`)

</details>

### `collectSpecDirs` (function)

- **Inputs:** `specDir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `dirs` to `[]`.
2. Sets `walk` to `(dir: string) => { dirs.push(dir); let entries: fs.Dirent[]; try { entries = fs.rea…`.
3. **If** `fs.existsSync(specDir)`:
   1. Calls `walk(specDir)`.
4. Returns `dirs`.

<details>
<summary>Details & Provenance (`project.ts:L124-L140`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/studio/src/project.ts:124-140` (offsets `6314..6759`, hash `929d19cb4f75`)

</details>

### `specFileId` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `stat`: Calls `fs.lstatSync(file, { bigint: true, throwIfNoEntry: false })`.
   2. Returns `stat?.isFile() ? `${stat.dev}:${stat.ino}` : undefined`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`project.ts:L142-L147`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/project.ts:142-147` (offsets `6761..7003`, hash `6078cfaa5e23`)

</details>

### `specDirVersion` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `{ id: string; version: string; } | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `stat`: Calls `fs.statSync(dir, { bigint: true, throwIfNoEntry: false })`.
   2. **If** `!stat?.isDirectory()`:
      1. Returns `undefined`.
   3. Sets `id` to ``${stat.dev}:${stat.ino}``.
   4. Returns `{ id, version: `${id}:${stat.mtimeNs}:${stat.ctimeNs}` }`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`project.ts:L149-L156`, status: explained)</summary>

- Raw return type: `{ id: string; version: string; } | undefined`
- Source span: `packages/studio/src/project.ts:149-156` (offsets `7005..7365`, hash `c2a3ae0f7403`)

</details>

### `watchSpecTree` (exported function)

- **Author intent (jsdoc):** Watch `spec/` without full-tree polling or Linux Node `recursive_watch`: combines per-directory non-recursive `fs.watch` handles with per-file `fs.watch` handles (`kqueue` on macOS for instant in-place writes) and a tiny directory-mtime check on macOS when FSEvents is unavailable.
- **Inputs:** `root: string`, `onChange: () => void`
- **Contract (declared/inferred):** Returns `SpecTreeWatcher`

**Execution sequence:**
1. Stores as `relSpecDir`: Calls `specDirOf(root)`.
2. Stores as `specDir`: Calls `path.join(root, relSpecDir)`.
3. Sets `dirWatchers` to `new Map<string, { id: string; version: string; watcher?: fs.FSWatcher }>()`.
4. Sets `fileWatchers` to `new Map<string, { id: string; watcher: fs.FSWatcher }>()`.
5. Sets `dirCheckTimer` to `undefined`.
6. Sets `closed` to `false`.
7. Sets `notify` to `(change?: { file: string; directory?: string }) => { if (closed) return; const watc…`.
8. Sets `syncDirs` to `() => { const presentDirs = new Set<string>(); for (const dir of collectSpecDirs(sp…`.
9. Sets `sync` to `() => { if (closed) return; syncDirs(); const present = new Set<string>(); let relF…`.
10. Calls `sync()`.
11. **If** `process.platform === "darwin"`:
   1. Mutates state: dirCheckTimer = setInterval(() => { if (closed) return; for (const [dir, { ….
   2. Calls `dirCheckTimer.unref()`.
12. **Implements service methods:**
   **Method** `close()`:
      1. Mutates state: closed = true.
      2. **If** `dirCheckTimer`:
         1. Calls `clearInterval(dirCheckTimer)`.
         2. Mutates state: dirCheckTimer = undefined.
      3. **Loops (for-of)** over `const { watcher } of dirWatchers.values()`:
         1. Closes `watcher`.
      4. Calls `dirWatchers.clear()`.
      5. **Loops (for-of)** over `const entry of fileWatchers.values()`:
         1. Closes `entry.watcher`.
      6. Calls `fileWatchers.clear()`.

<details>
<summary>Details & Provenance (`project.ts:L164-L279`, status: explained)</summary>

- Raw return type: `SpecTreeWatcher`
- Source span: `packages/studio/src/project.ts:164-279` (offsets `7685..11539`, hash `f47fb336d740`)

</details>

### `readJson` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `T | undefined`

**Execution sequence:**
1. Returns `fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : undefined`.

<details>
<summary>Details & Provenance (`project.ts:L281`, status: explained)</summary>

- Raw return type: `T | undefined`
- Source span: `packages/studio/src/project.ts:281-281` (offsets `11541..11672`, hash `70a7ec39a0f7`)

</details>

### `parseTomlSectionName` (function)

- **Inputs:** `file: string`, `section: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!fs.existsSync(file)`:
   1. Returns `undefined`.
2. Sets `text` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: text = fs.readFileSync(file, "utf8").
   **On failure** (`any exception`):
      1. Returns `undefined`.
4. Sets `inSection` to `false`.
5. **Loops (for-of)** over `const rawLine of text.split(/\r?\n/)`:
   1. Stores as `line`: Calls `rawLine.replace(/#.*$/, "").trim()`.
   2. **If** `!line`:
      1. **[Opaque expression]** `continue;` (`project.ts:L290`).
   3. **If** `line.startsWith("[")`:
      1. Mutates state: inSection = line === `[${section}]`.
      2. **[Opaque expression]** `continue;` (`project.ts:L293`).
   4. **If** `!inSection`:
      1. **[Opaque expression]** `continue;` (`project.ts:L295`).
   5. Stores as `match`: Calls `/^name\s*=\s*(?:"([^"]+)"|'([^']+)')/.exec(line)`.
   6. **If** `match`:
      1. Stores as `name`: Calls `(match[1] ?? match[2] ?? "").trim()`.
      2. **If** `name`:
         1. Returns `name`.
6. Returns `undefined`.

<details>
<summary>Details & Provenance (`project.ts:L283-L303`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/project.ts:283-303` (offsets `11674..12377`, hash `6032f105ff9b`)

</details>

### `projectName` (exported value)

- **Author intent (jsdoc):** The project's name in `package.json`, `Cargo.toml`, `pyproject.toml`, `foundry.toml`, or its directory's. A trusted call.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `projectName`: Calls `trusted((root: string) => { const pkgName = readJson<{ name?: string }>(path.join(root,…`.

<details>
<summary>Details & Provenance (`project.ts:L308-L320`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:308-320` (offsets `12560..13308`, hash `0b0b79a30e69`)

</details>

### `readManifest` (exported value)

- **Author intent (jsdoc):** What the last publish left for an agent to sync. A trusted call.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `readManifest`: Calls `trusted((root: string) => readJson<Manifest>(manifestFile(root)), [Error])`.

<details>
<summary>Details & Provenance (`project.ts:L322`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:322-322` (offsets `13381..13484`, hash `63ea78936623`)

</details>

### `stateFile` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(root, ".studio", "state.json")`.

<details>
<summary>Details & Provenance (`project.ts:L324`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:324-324` (offsets `13508..13592`, hash `204addc06508`)

</details>

### `manifestFile` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(root, ".studio", "manifest.json")`.

<details>
<summary>Details & Provenance (`project.ts:L326`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:326-326` (offsets `13616..13706`, hash `87851c971047`)

</details>

### `servingFile` (exported function)

- **Author intent (jsdoc):** Where a running `spec studio` says it serves. @throws {never}
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(root, ".studio", "serving.json")`.

<details>
<summary>Details & Provenance (`project.ts:L328`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:328-328` (offsets `13776..13864`, hash `4857a2035469`)

</details>

### `writeServingFile` (exported value)

- **Author intent (jsdoc):** Atomically write `.studio/serving.json`. A trusted call.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `writeServingFile`: Calls `trusted((root: string, text: string) => writeWhole(servingFile(root), text), [Error])`.

<details>
<summary>Details & Provenance (`project.ts:L330`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:330-330` (offsets `13929..14047`, hash `691eca4a8ff2`)

</details>

### `appScript` (exported value)

- **Author intent (jsdoc):** The script or configured `studio.dev` command that runs the project's app (spec/index.md, "The app can be started and stopped whenever, beside any job"): `vibestack.json#studio.dev`, else `start`, or `dev` when that is not the studio; undefined when there is none. A trusted call.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `appScript`: Calls `trusted((root: string) => readStudioConfig(root).dev ?? scriptOfApp(root), [Error])`.

<details>
<summary>Details & Provenance (`project.ts:L337`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:337-337` (offsets `14347..14456`, hash `568b8cf0a783`)

</details>

### `devCommand` (exported value)

- **Author intent (jsdoc):** The parsed command spawned to run the project's app: `studio.dev` if configured, else `pnpm run <script>`. A trusted call.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `devCommand`: Calls `trusted(function devCommand(root: string): ParsedCommand | undefined { const configured…`.

<details>
<summary>Details & Provenance (`project.ts:L340-L345`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:340-345` (offsets `14588..14922`, hash `2def7b036150`)

</details>

### `buildable` (exported value)

- **Author intent (jsdoc):** Whether the project can be built: it has a `studio.build` command, a `build` script, or a Cargo/Foundry/Python manifest (spec/index.md, "The app is built from published specs, when no job runs"). A trusted call.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `buildable`: Calls `trusted((root: string) => buildCommand(root) !== undefined, [Error])`.

<details>
<summary>Details & Provenance (`project.ts:L348`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:348-348` (offsets `15143..15237`, hash `57cd4a37a93d`)

</details>

### `buildCommand` (exported value)

- **Author intent (jsdoc):** How the project is built (spec/index.md, "The app is built from published specs, when no job runs"): `studio.build` when configured, else at a workspace root every app under `apps/` with a `build` script, else the project's own `build` script, else `cargo build` / `forge build` / `uv build` when those manifests exist. A trusted call.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `buildCommand`: Calls `trusted(function buildCommand(root: string): ParsedCommand | undefined { const configur…`.

<details>
<summary>Details & Provenance (`project.ts:L355-L367`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:355-367` (offsets `15592..16588`, hash `289108a43173`)

</details>

### `checkRunCommand` (exported value)

- **Author intent (jsdoc):** The parsed command Studio runs when checking a project: `studio.check` if configured, else `specCommand(root, ["check", "--json"])`. A trusted call.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `checkRunCommand`: Calls `trusted(function checkRunCommand(root: string): { readonly command: ParsedCommand; read…`.

<details>
<summary>Details & Provenance (`project.ts:L370-L378`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:370-378` (offsets `16746..17216`, hash `3855d87986cf`)

</details>

### `studioRoot` (exported value)

- **Author intent (jsdoc):** `spec studio [<directory>]`'s project: the directory, which must hold a spec tree. A trusted call.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `studioRoot`: Calls `trusted(function studioRoot(cwd: string, directory: string): string { const root = proj…`.

<details>
<summary>Details & Provenance (`project.ts:L383-L388`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:383-388` (offsets `17346..17736`, hash `1fdccd0bb85d`)

</details>

### `specTexts` (exported value)

- **Author intent (jsdoc):** Every Markdown spec in the tree, by its path from the project root. A trusted call.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `specTexts`: Calls `trusted(function specTexts(root: string): Record<string, string> { return Object.fromEn…`.

<details>
<summary>Details & Provenance (`project.ts:L391-L393`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:391-393` (offsets `17829..18049`, hash `03d9ffe09c36`)

</details>

### `specStamp` (exported function)

- **Author intent (jsdoc):** What the files of the spec tree the check reads (`specDirOf`) are on disk, to tell when they change: those its `spec.exclude` names are not read, and without sign-off (`signsOff`) the review ledger is the check's own record; both are left out.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `{ spec }`: Calls `loadConfig(root)`.
   2. Sets `recorded` to `signsOff(root) ? undefined : path.relative(root, ledgerFile(root)).split(path.sep).…`.
   3. Returns result of: Calls `short(filesUnder(root, spec.dir).filter((file) => file !== recorded && !isExcludedSpecP…`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`project.ts:L400-L411`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/project.ts:400-411` (offsets `18328..18907`, hash `2d37d0406b36`)

</details>

### `checkCommand` (exported value)

- **Author intent (jsdoc):** The command a person or agent runs in a project to check it: `studio.check`, its own script if it can, `vibestack check` for non-Node repos, else the delegated spec command. A trusted call.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `checkCommand`: Calls `trusted(function checkCommand(root: string): string { const configured = readStudioConf…`.

<details>
<summary>Details & Provenance (`project.ts:L414-L424`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:414-424` (offsets `19106..19807`, hash `193817c6d220`)

</details>

### `ownedFiles` (exported value)

- **Author intent (jsdoc):** The review ledger (`ledgerFile`) and Studio's state, as written: they belong to the tools, not the sync agent. Without sign-off (`signOff`, read once before the sync) the checks the agent runs record the ledger, so it is not among them. A trusted call.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `ownedFiles`: Calls `trusted(function ownedFiles(root: string, { signOff }: { signOff: boolean }): Record<st…`.

<details>
<summary>Details & Provenance (`project.ts:L431-L435`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:431-435` (offsets `20079..20477`, hash `1c9f34afdebc`)

</details>

### `signsOff` (exported function)

- **Author intent (jsdoc):** Whether the project signs off each review with `accept`, its `signOff` setting. A configuration that cannot be read is the check's to report, and keeps the sign-off. @throws {never}
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns `loadConfig(root).signOff`.
   **On failure** (`any exception`):
      1. Returns `true`.

<details>
<summary>Details & Provenance (`project.ts:L441-L447`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/project.ts:441-447` (offsets `20675..20804`, hash `151323088508`)

</details>

### `verdictOf` (exported function)

- **Author intent (jsdoc):** What a check found, as spec/index.md's verdict. `Reviewable` is what `accept` can record: every stage but review passed, every story has rules and every rule has Quint. Without sign-off the check records that itself, so what it left is `Failing`. @throws {never}
- **Inputs:** `results: Result[]`, `{ signOff }: { signOff: boolean }`
- **Contract (declared/inferred):** Returns `Verdict`

**Execution sequence:**
1. Stores as `failed`: Calls `results.filter((r) => !r.ok)`.
2. **If** `!failed.length`:
   1. Returns `"Green"`.
3. Sets `canAccept` to `signOff && failed.every((r) => r.stage === "review" && !/story has no rules|not for…`.
4. Returns `canAccept ? "Reviewable" : "Failing"`.

<details>
<summary>Details & Provenance (`project.ts:L454-L459`, status: explained)</summary>

- Raw return type: `Verdict`
- Source span: `packages/studio/src/project.ts:454-459` (offsets `21086..21439`, hash `08a4772310fb`)

</details>

### `reviewItem` (function)

- **Inputs:** `p: Pending`, `file?: string`
- **Contract (declared/inferred):** Returns `ReviewItem`

**Execution sequence:**
1. Returns `{ where: p.where, file, key: file && pendingKey(p), status: p.status + (p.note ?? ""), pr…`.

<details>
<summary>Details & Provenance (`project.ts:L465-L468`, status: explained)</summary>

- Raw return type: `ReviewItem`
- Source span: `packages/studio/src/project.ts:465-468` (offsets `21935..22241`, hash `ffd8067283da`)

</details>

### `stampPaths` (function)

- **Inputs:** `paths: string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `short(paths.map((full) => { const stat = fs.lstatSync(full, { bigint: true, throwIfNoEn…`.

<details>
<summary>Details & Provenance (`project.ts:L486-L491`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/project.ts:486-491` (offsets `22730..22977`, hash `e2d9dc1e9cd2`)

</details>

### `catalogDirs` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `dirs` to `new Set<string>(["."])`.
2. **Loops (for-of)** over `const d of ["apps", "packages"]`:
   1. Stores as `full`: Calls `path.join(root, d)`.
   2. **If** `fs.existsSync(full)`:
      1. **Loops (for-of)** over `const n of fs.readdirSync(full)`:
         1. Calls `dirs.add(`${d}/${n}`)`.
3. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const ownerDir of Object.values(loadConfig(root).spec.owners)`:
      1. Calls `dirs.add(ownerDir)`.
   **On failure** (`any exception`): handles via `undefined`.
4. Returns `[...dirs]`.

<details>
<summary>Details & Provenance (`project.ts:L493-L505`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/studio/src/project.ts:493-505` (offsets `22979..23418`, hash `99d1a889ec6f`)

</details>

### `catalogPaths` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `[ path.join(root, "vibestack.json"), ...catalogDirs(root).map((dir) => path.join(root, di…`.

<details>
<summary>Details & Provenance (`project.ts:L507-L512`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/studio/src/project.ts:507-512` (offsets `23420..23619`, hash `34baa73147e7`)

</details>

### `citationSourcePaths` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `codeDirs(root).flatMap((dir) => packageCode(path.join(root, dir)).map((f) => path.join(…`.

<details>
<summary>Details & Provenance (`project.ts:L514-L516`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/studio/src/project.ts:514-516` (offsets `23621..23790`, hash `8045723f5b4c`)

</details>

### `safePendingContracts` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `Pending[]`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `pendingContracts(root)`.
   **On failure** (`error (e)`):
      1. Sets `code` to `e instanceof Error && "code" in e ? String((e as { code: unknown }).code) : ""`.
      2. **If** `code === "MODULE_NOT_FOUND" || code === "ERR_MODULE_NOT_FOUND"`:
         1. Returns `[]`.
      3. **Throws** `e`.

<details>
<summary>Details & Provenance (`project.ts:L518-L526`, status: explained)</summary>

- Raw return type: `Pending[]`
- Source span: `packages/studio/src/project.ts:518-526` (offsets `23792..24106`, hash `7c5192bb6008`)

</details>

### `collectCodeWatchDirs` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. Sets `seen` to `new Set<string>()`.
2. Sets `walk` to `(dir: string): boolean => { if (seen.has(dir)) return true; if (seen.size >= MAX_CI…`.
3. **Loops (for-of)** over `const rel of codeDirs(root)`:
   1. Stores as `pkgRoot`: Calls `path.join(root, rel)`.
   2. **Loops (for-of)** over `const sub of ["src", "test", "tests", "crates"]`:
      1. Stores as `target`: Calls `path.join(pkgRoot, sub)`.
      2. **If** `fs.statSync(target, { throwIfNoEntry: false })?.isDirectory() && !walk(target)`:
         1. Returns `undefined`.
4. **Loops (for-of)** over `const file of citationSourcePaths(root)`:
   1. Stores as `dir`: Calls `path.dirname(file)`.
   2. **If** `!seen.has(dir)`:
      1. **If** `seen.size >= MAX_CITATION_WATCH_DIRS`:
         1. Returns `undefined`.
      2. Calls `seen.add(dir)`.
5. Returns `[...seen]`.

<details>
<summary>Details & Provenance (`project.ts:L535-L568`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/studio/src/project.ts:535-568` (offsets `24412..25546`, hash `842e288589c9`)

</details>

### `attachCitationWatchers` (function)

- **Inputs:** `root: string`, `markDirty: () => void`
- **Contract (declared/inferred):** Returns `fs.FSWatcher[] | undefined`

**Execution sequence:**
1. Stores as `dirs`: Calls `collectCodeWatchDirs(root)`.
2. **If** `!dirs || dirs.length === 0`:
   1. Returns `undefined`.
3. Sets `watchers` to `[]`.
4. Sets `onEvent` to `(_event: string, filename: string | Buffer | null) => { const name = typeof filenam…`.
5. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const dir of dirs`:
      1. Stores as `w`: Calls `fs.watch(dir, { recursive: false, persistent: false }, onEvent)`.
      2. Calls `w.on("error", markDirty)`.
      3. Calls `watchers.push(w)`.
   2. Returns `watchers`.
   **On failure** (`any exception`):
      1. **Loops (for-of)** over `const w of watchers`:
         1. Closes `w`.
      2. Returns `undefined`.

<details>
<summary>Details & Provenance (`project.ts:L570-L590`, status: explained)</summary>

- Raw return type: `fs.FSWatcher[] | undefined`
- Source span: `packages/studio/src/project.ts:570-590` (offsets `25548..26297`, hash `c60fa756545c`)

</details>

### `closeTreeMeta` (exported function)

- **Author intent (jsdoc):** Close any code-directory watchers held by a `ProjectTree`. @throws {never}
- **Inputs:** `tree: ProjectTree`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: Removes `tree.root` from `appMetaCache`.
2. Sets `watchers` to `tree.meta?.watchers`.
3. **If** `!watchers`:
   1. Returns `void`.
4. **Loops (for-of)** over `const w of watchers`:
   1. **Runs protected scope** with failure handling:
      1. Closes `w`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`project.ts:L598`).
5. Mutates state: tree.meta!.watchers = undefined.

<details>
<summary>Details & Provenance (`project.ts:L593-L601`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/project.ts:593-601` (offsets `26381..26650`, hash `d2c00754cb0b`)

</details>

### `markTreeCitationsDirty` (exported function)

- **Author intent (jsdoc):** Mark cached code citations stale so the next read rescans immediately. @throws {never}
- **Inputs:** `tree: ProjectTree`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `tree.meta`:
   1. Mutates state: tree.meta.citationsDirty = true.

<details>
<summary>Details & Provenance (`project.ts:L604-L606`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/project.ts:604-606` (offsets `26746..26863`, hash `9620d7a3f3ce`)

</details>

### `treeComponents` (exported value)

- **Author intent (jsdoc):** Cached component catalog for `tree`, refreshed only when `catalog.json` stat stamps change. A trusted call.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `treeComponents`: Calls `trusted(function treeComponents(tree: ProjectTree): ComponentIndex | undefined { const …`.

<details>
<summary>Details & Provenance (`project.ts:L609-L630`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:609-630` (offsets `26980..27717`, hash `549d639ae6e7`)

</details>

### `ensureTreeMeta` (function)

- **Inputs:** `tree: ProjectTree`
- **Contract (declared/inferred):** Returns `{ componentsStamp: string; citationsStamp: string; components?: ComponentIndex; citations: Citation[]; journeys: Citation[]; citationsCheckedAt: number; citationsDirty: boolean; w…`

**Execution sequence:**
1. Sets `{ root }` to `tree`.
2. Stores as `componentsStamp`: Calls `stampPaths(catalogPaths(root))`.
3. Sets `prev` to `tree.meta`.
4. Sets `components` to `prev && prev.componentsStamp === componentsStamp ? prev.components : (() => { try {…`.
5. Stores as `now`: Calls `Date.now()`.
6. Stores as `canReuseCitations`: Calls `Boolean( prev && prev.citationsStamp && !prev.citationsDirty && prev.watchers !== undef…`.
7. **If** `canReuseCitations && prev`:
   1. Mutates state: prev.componentsStamp = componentsStamp.
   2. Mutates state: prev.components = components.
   3. Returns `prev`.
8. Stores as `citationsStamp`: Calls `stampPaths(citationSourcePaths(root))`.
9. Sets `allCitations` to `prev && prev.citationsStamp === citationsStamp ? prev.citations : (() => { try { re…`.
10. Sets `journeys` to `prev && prev.citationsStamp === citationsStamp ? prev.journeys : classifyCitations(…`.
11. Sets `meta` to `prev ?? { componentsStamp, citationsStamp, components, citations: allCitations, jou…`.
12. Mutates state: meta.componentsStamp = componentsStamp.
13. Mutates state: meta.components = components.
14. Mutates state: meta.citationsStamp = citationsStamp.
15. Mutates state: meta.citations = allCitations.
16. Mutates state: meta.journeys = journeys.
17. Mutates state: meta.citationsCheckedAt = now.
18. Mutates state: meta.citationsDirty = false.
19. **If** `meta.watchers === undefined`:
   1. Mutates state: meta.watchers = attachCitationWatchers(root, () => { meta.citationsDirty = ….
20. Mutates state: tree.meta = meta.
21. Returns `meta`.

<details>
<summary>Details & Provenance (`project.ts:L632-L682`, status: explained)</summary>

- Raw return type: `{ componentsStamp: string; citationsStamp: string; components?: ComponentIndex; citations: Citation[]; journeys: Citation[]; citationsCheckedAt: number; citationsDirty: boolean; w…`
- Source span: `packages/studio/src/project.ts:632-682` (offsets `27719..29456`, hash `1502bb66698c`)

</details>

### `appMetaStamp` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `appsDir`: Calls `path.join(root, "apps")`.
2. Sets `files` to `[ path.join(root, "vibestack.json"), path.join(root, "package.json"), path.join(roo…`.
3. **If** `fs.existsSync(appsDir)`:
   1. **Runs protected scope** with failure handling:
      1. **Loops (for-of)** over `const name of fs.readdirSync(appsDir)`:
         1. Calls `files.push(path.join(appsDir, name, "package.json"))`.
      **On failure** (`any exception`): handles via `undefined`.
4. Returns result of: Calls `stampPaths(files)`.

<details>
<summary>Details & Provenance (`project.ts:L686-L703`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/project.ts:686-703` (offsets `29555..30139`, hash `871b6b847936`)

</details>

### `cachedAppMeta` (exported function)

- **Author intent (jsdoc):** Cached `appScript` + `buildable` metadata for `root`, refreshed only when manifests change. @throws {never}
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `{ script?: string; buildable: boolean; }`

**Execution sequence:**
1. Stores as `stamp`: Calls `appMetaStamp(root)`.
2. Stores as `hit`: Calls `appMetaCache.get(root)`.
3. **If** `hit && hit.stamp === stamp`:
   1. Returns `{ script: hit.script, buildable: hit.buildable }`.
4. Sets `script` to `undefined`.
5. Sets `canBuild` to `undefined`.
6. **Runs protected scope** with failure handling:
   1. Mutates state: script = appScript(root).
   **On failure** (`any exception`):
      1. Mutates state: script = undefined.
7. **Runs protected scope** with failure handling:
   1. Mutates state: canBuild = buildable(root).
   **On failure** (`any exception`):
      1. Mutates state: canBuild = false.
8. Mutates state: Stores `root` → `{ stamp, script, buildable: canBuild }` in `appMetaCache`.
9. Returns `{ script, buildable: canBuild }`.

<details>
<summary>Details & Provenance (`project.ts:L706-L716`, status: explained)</summary>

- Raw return type: `{ script?: string; buildable: boolean; }`
- Source span: `packages/studio/src/project.ts:706-716` (offsets `30256..30808`, hash `91e3b0f04dec`)

</details>

### `readTree` (exported value)

- **Author intent (jsdoc):** The specs as the page shows them, and everything `accept` would record (the `review` stage), or the `problem` that keeps the specs from being read as one tree. A trusted call.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `readTree`: Calls `trusted(function readTree(tree: ProjectTree): Pick<Snapshot, "specs" | "review" | "prob…`.

<details>
<summary>Details & Provenance (`project.ts:L722-L758`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:722-758` (offsets `31000..33196`, hash `8328ea576087`)

</details>

### `graphOfDraft` (exported value)

- **Author intent (jsdoc):** Build a live SpecModelGraph for an unsaved spec draft with project component and test backlinks. A trusted call.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `graphOfDraft`: Calls `trusted(function graphOfDraft(tree: ProjectTree, file: string, text: string): SpecModel…`.

<details>
<summary>Details & Provenance (`project.ts:L761-L764`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:761-764` (offsets `33318..33588`, hash `b44fec27f391`)

</details>

### `studioPreview` (exported function)

- **Author intent (jsdoc):** Start or reuse the embedded Vite preview server for `root`, or return `{ url: null, mode: "none" }`.
- **Inputs:** `root: string`, `allowedOrigins: readonly string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<PreviewInfo>`

**Execution sequence:**
1. Sets `components` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: components = componentsOf(root).
   **On failure** (`any exception`):
      1. Mutates state: components = undefined.
3. Returns result of: Calls `ensurePreview(root, components, allowedOrigins)`.

<details>
<summary>Details & Provenance (`project.ts:L767-L771`, status: explained)</summary>

- Raw return type: `Promise<PreviewInfo>`
- Source span: `packages/studio/src/project.ts:767-771` (offsets `33698..33994`, hash `489d4b3e3e79`)

</details>

### `resolveWorkspaceInput` (function)

- **Inputs:** `specifier: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fileURLToPath(import.meta.resolve(specifier))`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`project.ts:L777-L783`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/project.ts:777-783` (offsets `34079..34256`, hash `9a292c29236e`)

</details>

### `pageIsFresh` (function)

- **Inputs:** `studio: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `built` to `fs.statSync(path.join(PUBLIC, "index.html"), { throwIfNoEntry: false })?.mtimeMs ??…`.
2. **If** `built <= 0`:
   1. Returns `false`.
3. Sets `newest` to `(dir: string): number => fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e)…`.
4. Stores as `uiEntry`: Calls `resolveWorkspaceInput("@repo/ui")`.
5. Stores as `tokensEntry`: Calls `resolveWorkspaceInput("@repo/design-system/tokens.json")`.
6. Stores as `inputs`: Calls `[ path.join(studio, "src", "page"), path.join(studio, "src", "markdown.ts"), path.join(…`.
7. Returns result of: Calls `inputs.every((f) => (fs.statSync(f).isDirectory() ? newest(f) : fs.statSync(f).mtimeMs)…`.

<details>
<summary>Details & Provenance (`project.ts:L785-L812`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/project.ts:785-812` (offsets `34258..35784`, hash `f5b2885c4194`)

</details>

### `pidAlive` (function)

- **Inputs:** `pid: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!Number.isInteger(pid) || pid <= 0`:
   1. Returns `false`.
2. **Runs protected scope** with failure handling:
   1. Calls `process.kill(pid, 0)`.
   2. Returns `true`.
   **On failure** (`error (e)`):
      1. Returns `(e as NodeJS.ErrnoException).code === "EPERM"`.

<details>
<summary>Details & Provenance (`project.ts:L814-L822`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/project.ts:814-822` (offsets `35786..36014`, hash `a6a02979e9b3`)

</details>

### `withPageBuildLock` (function)

- **Inputs:** `studio: string`, `fn: () => Promise<T>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<T>`

**Execution sequence:**
1. Stores as `lockDir`: Calls `path.join(studio, ".vibe")`.
2. Stores as `lockFile`: Calls `path.join(lockDir, "page-build.lock")`.
3. Calls `fs.mkdirSync(lockDir, { recursive: true })`.
4. Sets `deadline` to `Date.now() + 120_000`.
5. **Loops (for)** over `; ; `:
   1. **Runs protected scope** with failure handling:
      1. Stores as `fd`: Calls `fs.openSync(lockFile, "wx")`.
      2. **Ensures cleanup afterwards** around:
         1. Calls `fs.writeFileSync(fd, `${process.pid}\n`)`.
         **Always afterwards (finally):**
            1. Calls `fs.closeSync(fd)`.
      3. **[Opaque expression]** `break;` (`project.ts:L833`).
      **On failure** (`error (e)`):
         1. **If** `(e as NodeJS.ErrnoException).code !== "EEXIST"`:
            1. **Throws** `e`.
         2. Sets `stale` to `false`.
         3. **Runs protected scope** with failure handling:
            1. Stores as `text`: Calls `fs.readFileSync(lockFile, "utf8").trim()`.
            2. Stores as `pid`: Calls `Number(text)`.
            3. Stores as `stat`: Calls `fs.statSync(lockFile)`.
            4. **If** `(text && !pidAlive(pid)) || Date.now() - stat.mtimeMs > 120_000`:
               1. Mutates state: stale = true.
            **On failure** (`any exception`):
               1. Mutates state: stale = false.
         4. **If** `stale`:
            1. **Runs protected scope** with failure handling:
               1. Calls `fs.unlinkSync(lockFile)`.
               **On failure** (`any exception`): handles via `undefined`.
            2. **[Opaque expression]** `continue;` (`project.ts:L847`).
         5. **If** `Date.now() >= deadline`:
            1. **Throws** `new Error(`Timed out waiting for Studio page build lock: ${lockFile}`, { cause:…`.
         6. **[Opaque expression]** `new Promise((resolve) => setTimeout(resolve, 50))` (`project.ts:L850`).
6. **Ensures cleanup afterwards** around:
   1. Returns result of: Awaits `fn()`.
   **Always afterwards (finally):**
      1. **Runs protected scope** with failure handling:
         1. Calls `fs.unlinkSync(lockFile)`.
         **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`project.ts:L824-L858`, status: explained)</summary>

- Raw return type: `Promise<T>`
- Source span: `packages/studio/src/project.ts:824-858` (offsets `36016..37290`, hash `7acb650036c0`)

</details>

### `buildPage` (exported function)

- **Author intent (jsdoc):** The page, built: from a source checkout, Vite builds it again when anything it is built from is newer than the build; a packaged studio ships it built and skips rebuilding.
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **If** `BUNDLED`:
   1. Returns `void`.
2. **Loops (while)** over `pageBuild`:
   1. **[Opaque expression]** `pageBuild` (`project.ts:L866`).
3. Sets `studio` to `STUDIO_ROOT`.
4. **If** `pageIsFresh(studio)`:
   1. Returns `void`.
5. Mutates state: pageBuild = withPageBuildLock(studio, async () => { if (pageIsFresh(stu….
6. **Ensures cleanup afterwards** around:
   1. **[Opaque expression]** `pageBuild` (`project.ts:L876`).
   **Always afterwards (finally):**
      1. Mutates state: pageBuild = undefined.

<details>
<summary>Details & Provenance (`project.ts:L864-L880`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/studio/src/project.ts:864-880` (offsets `37479..38047`, hash `df66fa10c215`)

</details>

### `componentsOf` (exported value)

- **Author intent (jsdoc):** The component catalogs the story generator wrote in the project and in its workspace packages, as one, each source path from the project root; undefined when there are none. A trusted call.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `componentsOf`: Calls `trusted(function componentsOf(root: string): ComponentIndex | undefined { if (!hasReact…`.

<details>
<summary>Details & Provenance (`project.ts:L886-L909`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:886-909` (offsets `38253..39525`, hash `2b4f0ce3d15e`)

</details>

### `planPublish` (exported value)

- **Author intent (jsdoc):** Check a publish against the project, and work out the manifest it leaves: the baseline the agent last synced, and where each story and rule came from. A trusted call.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `planPublish`: Calls `trusted(function planPublish(root: string, body: Publish): Plan { if (!body || !Array.i…`.

<details>
<summary>Details & Provenance (`project.ts:L950-L997`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/project.ts:950-997` (offsets `41630..44757`, hash `12a7bf91f7d3`)

</details>
