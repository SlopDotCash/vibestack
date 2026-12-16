# project.ts

*Source: [packages/studio/src/project.ts](../../../../packages/studio/src/project.ts) · TypeScript · rev `02ec6d5f3737`*

## Data Shapes & Contracts

### `SpecCommandOptions` *(Data Shape)* · [project.ts:44–47](../../../../packages/studio/src/project.ts#L44-L47)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **includeMonorepoSibling** | yes/no flag | optional, read-only |
| **resolveOnPath** | optional function returning text | optional, read-only |

### `SpecTreeWatcher` *(Data Shape)* · [project.ts:117–122](../../../../packages/studio/src/project.ts#L117-L122)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **sync** | nothing | required |
| **close** | nothing | required |

### `SpecView` *(Data Shape)* · [project.ts:462](../../../../packages/studio/src/project.ts#L462)

One spec as the page shows it: its text, the hash a publish names it by, and its outline (spec/outline.md).

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required |
| **module** | text | required |
| **hash** | text | required |
| **text** | text | required |
| **outline** | `Outline` | required |

### `ReviewItem` *(Data Shape)* · [project.ts:464](../../../../packages/studio/src/project.ts#L464)

A story, rule, document, removed spec or contract of verified code (`pendingContracts`) waiting for sign-off, with what there is to read of it.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **where** | text | required |
| **file** | text | optional |
| **key** | text | optional |
| **status** | text | required |
| **prose** | text | optional |
| **quint** | text | optional |

### `ProjectTree` *(Data Shape)* · [project.ts:470–484](../../../../packages/studio/src/project.ts#L470-L484)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | text | required, read-only |
| **parsed** | `{ texts: Record<string, string>; fileCount: number; specs: ReviewSpec[]…` | optional |
| **meta** | `{ componentsStamp: string; citationsStamp: string; components?: Compone…` | optional |
| **graphCache** | `{ key: string; specs: SpecView[]; graphs: Record<string, SpecModelGraph…` | optional |

### `JobView` *(Data Shape)* · [project.ts:912](../../../../packages/studio/src/project.ts#L912)

A job as the page sees it: what ran, how it ended, and the last of what it printed.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **label** | text | required |
| **status** | "running", "passed", "failed", or "stopped" | required |
| **started** | number | required |
| **finished** | number | optional |
| **log** | list of text | required |

### `Check` *(Data Shape)* · [project.ts:914](../../../../packages/studio/src/project.ts#L914)

The last check's results as they arrive; once it finished, its whole report and when.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **results** | list of `Result` | required |
| **ok** | yes/no flag | optional |
| **next** | text | optional |
| **finished** | number | optional |

### `Snapshot` *(Data Shape)* · [project.ts:916–937](../../../../packages/studio/src/project.ts#L916-L937)

Everything the page (./page/) shows for a project, as ./server.vibe answers `GET /api/project`.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **project** | `{ id: string; name: string; root: string }` | required |
| **specDir** | text | required |
| **session** | `Session` | required |
| **heard** | yes/no flag | required |
| **specs** | list of `SpecView` | required |
| **graphs** | map from text to `SpecModelGraph` | required |
| **review** | list of `ReviewItem` | required |
| **signOff** | yes/no flag | required |
| **problem** | text | optional |
| **manifest** | `Manifest` | optional |
| **prompt** | text | required |
| **check** | `Check` | optional |
| **jobs** | map from "check", "agent", "accept", or "build" to `JobView>` | required |
| **agents** | list of `{ id: string; label: string; available: boolean; link?: string }` | required |
| **app** | `{ script?: string; url?: string; log: string[]; buildable: boolean }` | required |

### `Publish` *(Data Shape)* · [project.ts:940](../../../../packages/studio/src/project.ts#L940)

What the page asks to publish: each file as it was loaded (`base`, a hash) and as it is now (`text`, null to delete).

| Field | Type | Notes |
| :--- | :--- | :--- |
| **files** | `{ file: string; base: string \| null; text: string \| null }[]` | required |
| **origins** | `[string, string \| null][]` | required |
| **force** | yes/no flag | optional |

### `State` *(Data Shape)* · [project.ts:941](../../../../packages/studio/src/project.ts#L941)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **baseline** | map from text to text | required |
| **ids** | `Ids` | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Plan`** | type | What publishing writes, or why it may not. (`{ status: 400 \| 409; body: { error: string; conflicts?: string[] } } \| { status: 200; disk: Record<string, string>; state: State; manifest: Manifest }`) | [project.ts:943–945](../../../../packages/studio/src/project.ts#L943-L945) |

## Behavior

### `EXT`

Calls `path.extname(import.meta.filename)`.

*Source: [project.ts:27](../../../../packages/studio/src/project.ts#L27)*

### `STUDIO_ROOT`

The studio package directory (packages/studio/ from source, or package root when bundled).

Resolves path from `import.meta.dirname` / `".."`.

*Source: [project.ts:30](../../../../packages/studio/src/project.ts#L30)*

### `REPO_ROOT`

The monorepo root directory, when developing inside the monorepo.

Resolves path from `STUDIO_ROOT` / `".."` / `".."`.

*Source: [project.ts:32](../../../../packages/studio/src/project.ts#L32)*

### `TOOLS`

The monorepo core toolchain source directory, when developing inside the monorepo.

Resolves path from `STUDIO_ROOT` / `".."` / `"vibestack"` / `"src"`.

*Source: [project.ts:34](../../../../packages/studio/src/project.ts#L34)*

### `PUBLIC`

The page, as built by ../vite.config.ts: dist/page/ beside dist/server.mjs when bundled, or ../dist/page/ from src/.

Sets the public (`PUBLIC`) to `path.join(import.meta.dirname, "page")` when the bundled (`BUNDLED`) exists, otherwise `path.join(STUDIO_ROOT, "dist", "…`.

*Source: [project.ts:36](../../../../packages/studio/src/project.ts#L36)*

### `NODE`

This Node, to run local scripts with.

Sets the node (`NODE`) to the process' exec path.

*Source: [project.ts:38](../../../../packages/studio/src/project.ts#L38)*

### `specCommand(root, args, options?)`

Resolve the target project's `spec` command in priority order: 1. Target project's `node_modules/.bin/{spec,vibestack}` 2. Target project's vendored `vibestack/spec.ts` 3. Target project's or monorepo sibling `packages/vibestack/{dist/spec.js,src/spec.ts}` 4. Global `vibestack` on `PATH` (for standalone non-Node repos) 5. Fallback `pnpm dlx --package=<GitHub Release tarball> vibestack`

*Takes `root` (text), `args` (list of text), and optional `options` (`SpecCommandOptions`); returns `[string, string[]]`.*

```mermaid
flowchart TD
    s1(["specCommand"])
    s2["For each binName in [SPEC_BIN, VIBESTACK_BIN]"]
    s1 --> s2
    s3["Builds path from root / vibestack / spec.ts"]
    s2 --> s3
    s4{"fs.existsSync(vendored)?"}
    s3 --> s4
    s5["Return [NODE, [vendored, ...args]]"]
    s4 -- "Yes" --> s5
    s6["Set local package candidates"]
    s4 --> s6
    s7["Set monorepo sibling candidates"]
    s6 --> s7
    s8["Finds the matching item in [...localPackageCa…"]
    s7 --> s8
    s9{"the sibling exists?"}
    s8 --> s9
    s10["Return [NODE, [sibling, ...args]]"]
    s9 -- "Yes" --> s10
    s11["(options?.resolveOnPath ?? onPath)(vibestack)"]
    s9 --> s11
    s12{"the global bin exists?"}
    s11 --> s12
    s13["Return [globalBin, args]"]
    s12 -- "Yes" --> s13
    s14(["Return [pnpm, [dlx, --package=${VIBESTACK_…"])
    s12 --> s14
```

- Walks through each bin name in `[SPEC_BIN, VIBESTACK_BIN]`:
  - Builds a temporary path alongside the destination.
  - Returns `[localBin, args]` if `fs.existsSync(localBin)`.
- Builds a temporary path alongside the destination.
- Returns `[NODE, [vendored, ...args]]` if `fs.existsSync(vendored)`.
- Sets the local package candidates to `BUNDLED ? [ path.join(root, "packages", "vibestack", "dist", "spec.js"), path.join(…`.
- Sets the monorepo sibling candidates to an empty list when the options' include monorepo sibling is false, otherwise `BUNDLED ? [ path.resolve(STUDIO_RO…`.
- Finds the entry in `[...localPackageCandidates, ...monorepoSiblingCandidates]` where `fs.existsSync(file)`.
- Returns `[NODE, [sibling, ...args]]` if the sibling exists.
- Calls `(options?.resolveOnPath ?? onPath)("vibestack")`.
- Returns `[globalBin, args]` when the global bin exists, otherwise returns `["pnpm", ["dlx", `--package=${VIBESTACK_RELEASE_TARBALL}`, "vibestack", ...args]]`.

*Source: [project.ts:58–94](../../../../packages/studio/src/project.ts#L58-L94)*

### `createServer()`

Delegates to `http.createServer()`.

*Source: [project.ts:97](../../../../packages/studio/src/project.ts#L97)*

### `commandLine()`

The directory and arguments Studio was started with. @throws {never}

*Returns `{ cwd: any; args: any; }`.*

Returns an object containing `cwd` and `args`.

*Source: [project.ts:99](../../../../packages/studio/src/project.ts#L99)*

### `interactive()`

*Returns yes/no flag.*

Returns whether the process's stdout is tty is true.

*Source: [project.ts:101](../../../../packages/studio/src/project.ts#L101)*

### `opener()`

The program that opens a URL in the browser. @throws {never}

*Returns "open", "explorer", or "xdg-open".*

Returns whether `process.platform === "darwin" ? "open" : process.platform === "win32" ? "explorer" : "xdg…`.

*Source: [project.ts:103](../../../../packages/studio/src/project.ts#L103)*

### `openBrowser(url)`

Launch the OS browser opener detached so it outlives any request or startup scope. @throws {never}

*Takes `url` (text).*

- Tries the following:
  - Calls `spawn(opener(), [url], { detached: true, stdio: "ignore" })`.
  - Helper **`child.on("error")`** — 
  - Calls `child.unref()`.
  On failure: handles it with ``.

*Source: [project.ts:105–113](../../../../packages/studio/src/project.ts#L105-L113)*

### `finder()`

The program that says whether another is on the PATH. @throws {never}

*Returns "where" or "which".*

Returns process.platform === "win32" ? "where" : "which.

*Source: [project.ts:115](../../../../packages/studio/src/project.ts#L115)*

### `collectSpecDirs(specDir)`

*Takes `specDir` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["collectSpecDirs"])
    s2["Set dirs"]
    s1 --> s2
    s3["Set walk(dir)"]
    s2 --> s3
    s4{"fs.existsSync(specDir)?"}
    s3 --> s4
    s5["walk(specDir)"]
    s4 -- "Yes" --> s5
    s6(["Return dirs"])
    s4 --> s6
```

- Sets the dirs to an empty list.
- Helper **`walk(dir)`:**
  - Appends the directory to the dirs.
  - Sets the entries to nothing (`undefined`).
  - Tries to updates the entries to `fs.readdirSync(dir, { withFileTypes: true })`; if that fails, returns.
  - Walks through each entry in the entries:
    - If `entry.isDirectory()`, calls `walk(path.join(dir, entry.name))`.
- If `fs.existsSync(specDir)`, calls `walk(specDir)`.
- Returns the dirs.

*Source: [project.ts:124–140](../../../../packages/studio/src/project.ts#L124-L140)*

### `specFileId(file)`

*Takes `file` (text); returns optional text.*

- Tries the following:
  - Calls `fs.lstatSync(file, { bigint: true, throwIfNoEntry: false })`.
  - Returns `stat?.isFile() ? `${stat.dev}:${stat.ino}` : undefined`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [project.ts:142–147](../../../../packages/studio/src/project.ts#L142-L147)*

### `specDirVersion(dir)`

*Takes `dir` (text); returns optional `{ id: string; version: string; }`.*

- Tries the following:
  - Calls `fs.statSync(dir, { bigint: true, throwIfNoEntry: false })`.
  - Returns nothing (`undefined`) if `!stat?.isDirectory()`.
  - Sets the ID to ``${stat.dev}:${stat.ino}``.
  - Returns an object containing `id` and `id`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [project.ts:149–156](../../../../packages/studio/src/project.ts#L149-L156)*

### `watchSpecTree(root, onChange)`

Watch `spec/` without full-tree polling or Linux Node `recursive_watch`: combines per-directory non-recursive `fs.watch` handles with per-file `fs.watch` handles (`kqueue` on macOS for instant in-place writes) and a tiny directory-mtime check on macOS when FSEvents is unavailable.

*Takes `root` (text) and `onChange` (function returning nothing); returns `SpecTreeWatcher`.*

- Calls `specDirOf(root)`.
- Builds a temporary path alongside the destination.
- Sets the directory watchers to `new Map<string, { id: string; version: string; watcher?: fs.FSWatcher }>()`.
- Sets the file watchers to `new Map<string, { id: string; watcher: fs.FSWatcher }>()`.
- Sets the directory check timer to nothing (`undefined`).
- Sets the closed to false.
- Helper **`notify(change)`:**
  - Returns if the closed exists.
  - Sets the watched to whether the change exists and `fileWatchers.get(change.file)`.
  - If the change is missing or the watched is missing or `specFileId(change.file)` is not the watched's ID or `(change.directory && specDirVersion(change.directory)?.version` is not `dirWatc…`, calls `sync()`.
  - Calls `onChange()`.
- Helper **`syncDirs()`:**
  - Sets the present dirs to `new Set<string>()`.
  - Walks through each directory in `collectSpecDirs(specDir)`:
    - Calls `specDirVersion(dir)`.
    - When the identity exists:
      - Adds the directory to the present dirs.
      - Looks up the directory in the directory watchers.
      - Sets the entry to `{ ...identity, watcher: prior?.id === identity.id ? prior.watcher : undefined }`.
      - Saves the directory in the directory watchers.
      - When `!(entry.watcher)`:
        - Closes the prior's watcher.
        - Tries the following:
          - Calls `fs.watch(dir, { recursive: false, persistent: false }, (_, file) => { notify(file && pa…`.
          - Helper **`watcher.on("error")`:**
            - Looks up the directory in the directory watchers.
            - If the current's watcher is the watcher, updates `current.watcher = undefined`.
            - Closes the watcher.
          - Updates `entry.watcher = watcher`.
          On failure:
            - Skips to the next iteration.
  - Walks through each entry (`dir` and `{ watcher }`) in the directory watchers:
    - When the present dirs does not contain the directory:
      - Removes the directory from the directory watchers.
      - Closes the watcher.
- Helper **`sync()`:**
  - Returns if the closed exists.
  - Calls `syncDirs()`.
  - Sets the present to `new Set<string>()`.
  - Sets the direction files to nothing (`undefined`).
  - Tries to updates the direction files to `fs.existsSync(specDir) ? filesUnder(root, relSpecDir) : []`; if that fails, updates the direction files to an empty list.
  - Walks through each direction in the direction files:
    - Builds a temporary path alongside the destination.
    - Calls `specFileId(abs)`.
    - When the ID exists:
      - Adds the abs to the present.
      - Looks up the abs in the file watchers.
      - When the prior's ID is not the ID:
        - Closes the prior's watcher.
        - Tries the following:
          - Gets the file name of `abs`.
          - Calls `fs.watch(abs, { persistent: false }, (event, file) => { notify(event === "change" && fi…`.
          - Helper **`watcher.on("error")`:**
            - If `fileWatchers.get(abs)?.watcher` is the watcher, removes the abs from the file watchers.
            - Closes the watcher.
            - Calls `notify()`.
          - Saves the abs in the file watchers.
          On failure:
            - Removes the abs from the file watchers.
  - Walks through each entry (`abs` and `entry`) in the file watchers:
    - When the present does not contain the abs:
      - Removes the abs from the file watchers.
      - Closes the entry's watcher.
- Calls `sync()`.
- When the process' platform is "darwin":
  - Updates the directory check timer to `setInterval(() => { if (closed) return; for (const [dir, { …`.
  - Calls `dirCheckTimer.unref()`.
- **`close()`:**
  - Updates the closed to true.
  - When the directory check timer exists:
    - Calls `clearInterval(dirCheckTimer)`.
    - Updates the directory check timer to nothing (`undefined`).
  - Walks through each item in `dirWatchers.values()`:
    - Closes the watcher.
  - Calls `dirWatchers.clear()`.
  - Walks through each entry in `fileWatchers.values()`:
    - Closes its watcher.
  - Calls `fileWatchers.clear()`.

*Source: [project.ts:164–279](../../../../packages/studio/src/project.ts#L164-L279)*

### `readJson(file)`

*Takes `file` (text); returns optional `T`.*

Returns `fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : undefined`.

*Source: [project.ts:281](../../../../packages/studio/src/project.ts#L281)*

### `parseTomlSectionName(file, section)`

*Takes `file` (text) and `section` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["parseTomlSectionName"])
    s2{"!fs.existsSync(file)?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set text"]
    s2 --> s4
    s5["Protected scope + error handlers"]
    s4 --> s5
    s6["Set in section"]
    s5 --> s6
    s7["For each rawLine in text.split(/\r?\n/)"]
    s6 --> s7
    s8(["Return undefined"])
    s7 --> s8
```

- Returns nothing (`undefined`) if `!fs.existsSync(file)`.
- Sets the text to nothing (`undefined`).
- Tries to updates the text to `fs.readFileSync(file, "utf8")`; if that fails, returns nothing (`undefined`).
- Sets the in section to false.
- Walks through each raw line in `text.split(/\r?\n/)`:
  - Trims whitespace from `rawLine.replace(/#.*$/, "")`.
  - When the line exists:
    - When the line starts with "[":
      - Updates the in section to whether the line is `[${section}]`.
      - Skips to the next iteration.
    - When the in section exists:
      - Calls `/^name\s*=\s*(?:"([^"]+)"|'([^']+)')/.exec(line)`.
      - When the match exists:
        - Trims whitespace from `(match[1] ?? match[2] ?? "")`.
        - Returns the name if the name exists.
- Returns nothing (`undefined`).

*Source: [project.ts:283–303](../../../../packages/studio/src/project.ts#L283-L303)*

### `projectName`

The project's name in `package.json`, `Cargo.toml`, `pyproject.toml`, `foundry.toml`, or its directory's. A trusted call.

Calls `trusted((root: string) => { const pkgName = readJson<{ name?: string }>(path.join(root,…`.

*Source: [project.ts:308–320](../../../../packages/studio/src/project.ts#L308-L320)*

### `readManifest`

What the last publish left for an agent to sync. A trusted call.

Calls `trusted((root: string) => readJson<Manifest>(manifestFile(root)), [Error])`.

*Source: [project.ts:322](../../../../packages/studio/src/project.ts#L322)*

### `stateFile(root)`

*Takes `root` (text).*

Builds a temporary path alongside the destination.

*Source: [project.ts:324](../../../../packages/studio/src/project.ts#L324)*

### `manifestFile(root)`

*Takes `root` (text).*

Builds a temporary path alongside the destination.

*Source: [project.ts:326](../../../../packages/studio/src/project.ts#L326)*

### `servingFile(root)`

Where a running `spec studio` says it serves. @throws {never}

*Takes `root` (text).*

Builds a temporary path alongside the destination.

*Source: [project.ts:328](../../../../packages/studio/src/project.ts#L328)*

### `writeServingFile`

Atomically write `.studio/serving.json`. A trusted call.

Calls `trusted((root: string, text: string) => writeWhole(servingFile(root), text), [Error])`.

*Source: [project.ts:330](../../../../packages/studio/src/project.ts#L330)*

### `appScript`

The script or configured `studio.dev` command that runs the project's app (spec/index.md, "The app can be started and stopped whenever, beside any job"): `vibestack.json#studio.dev`, else `start`, or `dev` when that is not the studio; undefined when there is none. A trusted call.

Calls `trusted((root: string) => readStudioConfig(root).dev ?? scriptOfApp(root), [Error])`.

*Source: [project.ts:337](../../../../packages/studio/src/project.ts#L337)*

### `devCommand`

The parsed command spawned to run the project's app: `studio.dev` if configured, else `pnpm run <script>`. A trusted call.

Calls `trusted(function devCommand(root: string): ParsedCommand | undefined { const configured…`.

*Source: [project.ts:340–345](../../../../packages/studio/src/project.ts#L340-L345)*

### `buildable`

Whether the project can be built: it has a `studio.build` command, a `build` script, or a Cargo/Foundry/Python manifest (spec/index.md, "The app is built from published specs, when no job runs"). A trusted call.

Calls `trusted((root: string) => buildCommand(root) !== undefined, [Error])`.

*Source: [project.ts:348](../../../../packages/studio/src/project.ts#L348)*

### `buildCommand`

How the project is built (spec/index.md, "The app is built from published specs, when no job runs"): `studio.build` when configured, else at a workspace root every app under `apps/` with a `build` script, else the project's own `build` script, else `cargo build` / `forge build` / `uv build` when those manifests exist. A trusted call.

Calls `trusted(function buildCommand(root: string): ParsedCommand | undefined { const configur…`.

*Source: [project.ts:355–367](../../../../packages/studio/src/project.ts#L355-L367)*

### `checkRunCommand`

The parsed command Studio runs when checking a project: `studio.check` if configured, else `specCommand(root, ["check", "--json"])`. A trusted call.

Calls `trusted(function checkRunCommand(root: string): { readonly command: ParsedCommand; read…`.

*Source: [project.ts:370–378](../../../../packages/studio/src/project.ts#L370-L378)*

### `studioRoot`

`spec studio [<directory>]`'s project: the directory, which must hold a spec tree. A trusted call.

Calls `trusted(function studioRoot(cwd: string, directory: string): string { const root = proj…`.

*Source: [project.ts:383–388](../../../../packages/studio/src/project.ts#L383-L388)*

### `specTexts`

Every Markdown spec in the tree, by its path from the project root. A trusted call.

Calls `trusted(function specTexts(root: string): Record<string, string> { return Object.fromEn…`.

*Source: [project.ts:391–393](../../../../packages/studio/src/project.ts#L391-L393)*

### `specStamp(root)`

What the files of the spec tree the check reads (`specDirOf`) are on disk, to tell when they change: those its `spec.exclude` names are not read, and without sign-off (`signsOff`) the review ledger is the check's own record; both are left out.

*Takes `root` (text); returns optional text.*

- Tries the following:
  - Calls `loadConfig(root)`.
  - Sets the recorded to nothing (`undefined`) when `signsOff(root)`, otherwise `path.relative(root, ledgerFile(root)).split(path.sep).…`.
  - Delegates to `short(filesUnder(root, spec.dir).filter((file) => file !== recorded && !isExcludedSpecP…`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [project.ts:400–411](../../../../packages/studio/src/project.ts#L400-L411)*

### `checkCommand`

The command a person or agent runs in a project to check it: `studio.check`, its own script if it can, `vibestack check` for non-Node repos, else the delegated spec command. A trusted call.

Calls `trusted(function checkCommand(root: string): string { const configured = readStudioConf…`.

*Source: [project.ts:414–424](../../../../packages/studio/src/project.ts#L414-L424)*

### `ownedFiles`

The review ledger (`ledgerFile`) and Studio's state, as written: they belong to the tools, not the sync agent. Without sign-off (`signOff`, read once before the sync) the checks the agent runs record the ledger, so it is not among them. A trusted call.

Calls `trusted(function ownedFiles(root: string, { signOff }: { signOff: boolean }): Record<st…`.

*Source: [project.ts:431–435](../../../../packages/studio/src/project.ts#L431-L435)*

### `signsOff(root)`

Whether the project signs off each review with `accept`, its `signOff` setting. A configuration that cannot be read is the check's to report, and keeps the sign-off. @throws {never}

*Takes `root` (text); returns yes/no flag.*

- Tries to returns `loadConfig(root).signOff`; if that fails, returns true.

*Source: [project.ts:441–447](../../../../packages/studio/src/project.ts#L441-L447)*

### `verdictOf(results, signOff)`

What a check found, as spec/index.md's verdict. `Reviewable` is what `accept` can record: every stage but review passed, every story has rules and every rule has Quint. Without sign-off the check records that itself, so what it left is `Failing`. @throws {never}

*Accepts props `results` (list of `Result`) and `signOff` (yes/no flag); returns `Verdict`.*

Filters the results to items where its ok is missing, returns "Green" if the failed's length is missing, sets the can accept to `signOff && failed.every((r) => r.stage === "review" && !/story has no rules|not for…`, and returns canAccept ? "Reviewable" : "Failing.

*Source: [project.ts:454–459](../../../../packages/studio/src/project.ts#L454-L459)*

### `reviewItem(p, file?)`

*Takes `p` (`Pending`) and optional `file` (text); returns `ReviewItem`.*

Returns an object containing `where`, `file`, and `status`.

*Source: [project.ts:465–468](../../../../packages/studio/src/project.ts#L465-L468)*

### `stampPaths(paths)`

*Takes `paths` (list of text); returns text.*

Delegates to `short(paths.map((full) => { const stat = fs.lstatSync(full, { bigint: true, throwIfNoEn…`.

*Source: [project.ts:486–491](../../../../packages/studio/src/project.ts#L486-L491)*

### `catalogDirs(root)`

*Takes `root` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["catalogDirs"])
    s2["Set dirs"]
    s1 --> s2
    s3["For each d in [apps, packages]"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
    s5(["Return [...dirs]"])
    s4 --> s5
```

- Sets the dirs to `new Set<string>(["."])`.
- Walks through each `d` in `["apps", "packages"]`:
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(full)`:
    - Walks through each `n` in `fs.readdirSync(full)`:
      - Adds ``${d}/${n}`` to the dirs.
- Tries the following:
  - Walks through each owner directory in `Object.values(loadConfig(root).spec.owners)`:
    - Adds the owner directory to the dirs.
  On failure: handles it with ``.
- Returns `[...dirs]`.

*Source: [project.ts:493–505](../../../../packages/studio/src/project.ts#L493-L505)*

### `catalogPaths(root)`

*Takes `root` (text); returns list of text.*

Returns `[ path.join(root, "vibestack.json"), ...catalogDirs(root).map((dir) => path.join(root, di…`.

*Source: [project.ts:507–512](../../../../packages/studio/src/project.ts#L507-L512)*

### `citationSourcePaths(root)`

*Takes `root` (text); returns list of text.*

Delegates to `codeDirs(root).flatMap((dir) => packageCode(path.join(root, dir)).map((f) => path.join(…`.

*Source: [project.ts:514–516](../../../../packages/studio/src/project.ts#L514-L516)*

### `safePendingContracts(root)`

*Takes `root` (text); returns list of `Pending`.*

- Tries the following:
  - Delegates to `pendingContracts(root)`.
  If `error (e)` occurs:
    - Sets the code to `String((e as { code: unknown }).code)` when `e instanceof Error` and `"code" in e`, otherwise "".
    - Returns an empty list if the code is "MODULE_NOT_FOUND" or the code is "ERR_MODULE_NOT_FOUND".
    - Throws `e`.

*Source: [project.ts:518–526](../../../../packages/studio/src/project.ts#L518-L526)*

### `collectCodeWatchDirs(root)`

*Takes `root` (text); returns optional list of text.*

```mermaid
flowchart TD
    s1(["collectCodeWatchDirs"])
    s2["Set seen"]
    s1 --> s2
    s3["Set walk(dir)"]
    s2 --> s3
    s4["For each rel in codeDirs(root)"]
    s3 --> s4
    s5["For each file in citationSourcePaths(root)"]
    s4 --> s5
    s6(["Return [...seen]"])
    s5 --> s6
```

- Sets the seen to `new Set<string>()`.
- Helper **`walk(dir)`:**
  - Returns true if the seen already contains the directory.
  - Returns false if the seen's size is at least the maximum citation watch dirs (`MAX_CITATION_WATCH_DIRS`).
  - Adds the directory to the seen.
  - Sets the entries to nothing (`undefined`).
  - Tries to updates the entries to `fs.readdirSync(dir, { withFileTypes: true })`; if that fails, returns true.
  - Walks through each entry in the entries:
    - If `entry.isDirectory()` or the skip watch dirs (`SKIP_WATCH_DIRS`) already contains its name, returns false if `!walk(path.join(dir, entry.name))`.
  - Returns true.
- Walks through each direction in `codeDirs(root)`:
  - Builds a temporary path alongside the destination.
  - Walks through each sub in `["src", "test", "tests", "crates"]`:
    - Builds a temporary path alongside the destination.
    - Returns nothing (`undefined`) if `fs.statSync(target, { throwIfNoEntry: false })?.isDirectory()` and `!walk(target)`.
- Walks through each file in `citationSourcePaths(root)`:
  - Gets the parent directory of `file`.
  - When the seen does not contain the directory:
    - Returns nothing (`undefined`) if the seen's size is at least the maximum citation watch dirs (`MAX_CITATION_WATCH_DIRS`).
    - Adds the directory to the seen.
- Returns `[...seen]`.

*Source: [project.ts:535–568](../../../../packages/studio/src/project.ts#L535-L568)*

### `attachCitationWatchers(root, markDirty)`

*Takes `root` (text) and `markDirty` (function returning nothing); returns optional list of `fs.FSWatcher`.*

```mermaid
flowchart TD
    s1(["attachCitationWatchers"])
    s2["collectCodeWatchDirs(root)"]
    s1 --> s2
    s3{"the dirs is missing or the dirs is empty?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Set watchers"]
    s3 --> s5
    s6["Set onEvent(_event, filename)"]
    s5 --> s6
    s7["Protected scope + error handlers"]
    s6 --> s7
```

- Calls `collectCodeWatchDirs(root)`.
- Returns nothing (`undefined`) if the dirs is missing or the dirs is empty.
- Sets the watchers to an empty list.
- Helper **`onEvent(_event, filename)`:**
  - Sets the name to the filename when the filename is a string, otherwise `filename?.toString("utf8")`.
  - Returns if the name exists and the skip watch dirs (`SKIP_WATCH_DIRS`) already contains the name.
  - Calls `markDirty()`.
- Tries the following:
  - Walks through each directory in the dirs:
    - Calls `fs.watch(dir, { recursive: false, persistent: false }, onEvent)`.
    - Calls `w.on("error", markDirty)`.
    - Appends `w` to the watchers.
  - Returns the watchers.
  On failure:
    - Walks through each `w` in the watchers:
      - Closes `w`.
    - Returns nothing (`undefined`).

*Source: [project.ts:570–590](../../../../packages/studio/src/project.ts#L570-L590)*

### `closeTreeMeta(tree)`

Close any code-directory watchers held by a `ProjectTree`. @throws {never}

*Takes `tree` (`ProjectTree`).*

```mermaid
flowchart TD
    s1(["closeTreeMeta"])
    s2["Removes tree.root from appMetaCache"]
    s1 --> s2
    s3["Set watchers"]
    s2 --> s3
    s4{"the watchers is missing?"}
    s3 --> s4
    s5["Return void"]
    s4 -- "Yes" --> s5
    s6["For each w in watchers"]
    s4 --> s6
    s7["tree.meta!.watchers = undefined"]
    s6 --> s7
```

- Removes the tree's root from the app metadata cache.
- Sets the watchers to `tree.meta?.watchers`.
- Returns if the watchers is missing.
- Walks through each `w` in the watchers:
  - Tries to closes `w`; if that fails, skips to the next iteration.
- Updates `tree.meta!.watchers = undefined`.

*Source: [project.ts:593–601](../../../../packages/studio/src/project.ts#L593-L601)*

### `markTreeCitationsDirty(tree)`

Mark cached code citations stale so the next read rescans immediately. @throws {never}

*Takes `tree` (`ProjectTree`).*

If `tree.meta`, updates `tree.meta.citationsDirty = true`.

*Source: [project.ts:604–606](../../../../packages/studio/src/project.ts#L604-L606)*

### `treeComponents`

Cached component catalog for `tree`, refreshed only when `catalog.json` stat stamps change. A trusted call.

Calls `trusted(function treeComponents(tree: ProjectTree): ComponentIndex | undefined { const …`.

*Source: [project.ts:609–630](../../../../packages/studio/src/project.ts#L609-L630)*

### `ensureTreeMeta(tree)`

*Takes `tree` (`ProjectTree`); returns `{ componentsStamp: string; citationsStamp: string; components?: ComponentIndex; citations: Citation[]; journeys: Citation[]; citationsCheckedAt: number; citationsDirty: boolean; w…`.*

- Sets `{ root }` to the tree.
- Calls `stampPaths(catalogPaths(root))`.
- Sets the previous to the tree's metadata.
- Sets the components to the previous' components when the previous exists and the previous' components stamp is the components stamp, otherwise `(() => { try {…`.
- Calls `Date.now()`.
- Calls `Boolean( prev && prev.citationsStamp && !prev.citationsDirty && prev.watchers !== undef…`.
- When the can reuse citations exists and the previous exists:
  - Updates `prev.componentsStamp = componentsStamp`.
  - Updates `prev.components = components`.
  - Returns the previous.
- Calls `stampPaths(citationSourcePaths(root))`.
- Sets the all citations to the previous' citations when the previous exists and the previous' citations stamp is the citations stamp, otherwise `(() => { try { re…`.
- Sets the journeys to the previous' journeys when the previous exists and the previous' citations stamp is the citations stamp, otherwise `classifyCitations(…`.
- Sets the metadata to the previous (falling back to an object containing `componentsStamp` and `components`).
- Updates `meta.componentsStamp = componentsStamp`.
- Updates `meta.components = components`.
- Updates `meta.citationsStamp = citationsStamp`.
- Updates `meta.citations = allCitations`.
- Updates `meta.journeys = journeys`.
- Updates `meta.citationsCheckedAt = now`.
- Updates `meta.citationsDirty = false`.
- If the metadata's watchers is missing, updates `meta.watchers = attachCitationWatchers(root, () => { meta.citationsDirty = …`.
- Updates `tree.meta = meta`.
- Returns the metadata.

*Source: [project.ts:632–682](../../../../packages/studio/src/project.ts#L632-L682)*

### `appMetaStamp(root)`

*Takes `root` (text); returns text.*

```mermaid
flowchart TD
    s1(["appMetaStamp"])
    s2["Builds path from root / apps"]
    s1 --> s2
    s3["Set files"]
    s2 --> s3
    s4{"fs.existsSync(appsDir)?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6["stampPaths(files)"]
    s4 --> s6
```

- Builds a temporary path alongside the destination.
- Sets the files to `[ path.join(root, "vibestack.json"), path.join(root, "package.json"), path.join(roo…`.
- When `fs.existsSync(appsDir)`:
  - Tries the following:
    - Walks through each name in `fs.readdirSync(appsDir)`:
      - Appends `path.join(appsDir, name, "package.json")` to the files.
    On failure: handles it with ``.
- Delegates to `stampPaths(files)`.

*Source: [project.ts:686–703](../../../../packages/studio/src/project.ts#L686-L703)*

### `cachedAppMeta(root)`

Cached `appScript` + `buildable` metadata for `root`, refreshed only when manifests change. @throws {never}

*Takes `root` (text); returns `{ script?: string; buildable: boolean; }`.*

```mermaid
flowchart TD
    s1(["cachedAppMeta"])
    s2["appMetaStamp(root)"]
    s1 --> s2
    s3["appMetaCache.get(root)"]
    s2 --> s3
    s4{"the hit exists and the hit's stamp is the s…?"}
    s3 --> s4
    s5["Return { script: hit.script, buildable: hit…"]
    s4 -- "Yes" --> s5
    s6["Set script"]
    s4 --> s6
    s7["Set can build"]
    s6 --> s7
    s8["Protected scope + error handlers"]
    s7 --> s8
    s9["Protected scope + error handlers"]
    s8 --> s9
    s10["Stores root → { stamp, script, buildable: can…"]
    s9 --> s10
    s11(["Return { script, buildable: canBuild }"])
    s10 --> s11
```

- Calls `appMetaStamp(root)`.
- Looks up the root in the app metadata cache.
- Returns `{ script: hit.script, buildable: hit.buildable }` if the hit exists and the hit's stamp is the stamp.
- Sets the script to nothing (`undefined`).
- Sets the can build to nothing (`undefined`).
- Tries to updates the script to `appScript(root)`; if that fails, updates the script to nothing (`undefined`).
- Tries to updates the can build to `buildable(root)`; if that fails, updates the can build to false.
- Saves the root in the app metadata cache.
- Returns `{ script, buildable: canBuild }`.

*Source: [project.ts:706–716](../../../../packages/studio/src/project.ts#L706-L716)*

### `readTree`

The specs as the page shows them, and everything `accept` would record (the `review` stage), or the `problem` that keeps the specs from being read as one tree. A trusted call.

Calls `trusted(function readTree(tree: ProjectTree): Pick<Snapshot, "specs" | "review" | "prob…`.

*Source: [project.ts:722–758](../../../../packages/studio/src/project.ts#L722-L758)*

### `graphOfDraft`

Build a live SpecModelGraph for an unsaved spec draft with project component and test backlinks. A trusted call.

Calls `trusted(function graphOfDraft(tree: ProjectTree, file: string, text: string): SpecModel…`.

*Source: [project.ts:761–764](../../../../packages/studio/src/project.ts#L761-L764)*

### `studioPreview(root, allowedOrigins?)`

Start or reuse the embedded Vite preview server for `root`, or return `{ url: null, mode: "none" }`.

*Takes `root` (text) and optional `allowedOrigins` (list of text); asynchronously returns `PreviewInfo`.*

- Sets the components to nothing (`undefined`).
- Tries to updates the components to `componentsOf(root)`; if that fails, updates the components to nothing (`undefined`).
- Delegates to `ensurePreview(root, components, allowedOrigins)`.

*Source: [project.ts:767–771](../../../../packages/studio/src/project.ts#L767-L771)*

### `resolveWorkspaceInput(specifier)`

*Takes `specifier` (text); returns optional text.*

- Tries to delegates to `fileURLToPath(import.meta.resolve(specifier))`; if that fails, returns nothing (`undefined`).

*Source: [project.ts:777–783](../../../../packages/studio/src/project.ts#L777-L783)*

### `pageIsFresh(studio)`

*Takes `studio` (text); returns yes/no flag.*

- Sets the built to `fs.statSync(path.join(PUBLIC, "index.html"), { throwIfNoEntry: false })?.mtimeMs` (falling back to `…`).
- Returns false if the built is at most 0.
- Helper **`newest(dir)`** — Delegates to `fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => e.name === "node_modules"…`.
- Calls `resolveWorkspaceInput("@repo/ui")`.
- Calls `resolveWorkspaceInput("@repo/design-system/tokens.json")`.
- Filters `[
    path.join(studio, "src", "page"),
    path.join(studio, "src", "markdown.ts"),
    path.join(studio, "src", "doc.ts"),
    path.join(studio, "src", "graph.ts"),
    path.join(studio, "src", "prototype-types.ts"),
    path.join(studio, "package.json"),
    path.join(studio, "gen", "index.ts"),
    path.join(studio, "gen", "outline.ts"),
    path.join(studio, "gen", "components.ts"),
    path.join(studio, "gen", "components.effect.vibe"),
    path.join(studio, "gen", "components.react.ts"),
    path.join(studio, "vite.config.ts"),
    path.join(studio, "pack-page.ts"),
    path.join(TOOLS, "scan.ts"),
    path.join(TOOLS, "design"),
    ...(uiEntry ? [path.dirname(uiEntry), path.resolve(path.dirname(uiEntry), "..", "styles.css")] : []),
    ...(tokensEntry ? [tokensEntry] : []),
  ]` to items where `fs.existsSync(f)`.
- Checks whether every item in the inputs satisfies `(fs.statSync(f).isDirectory() ? newest(f) : fs.statS…`.

*Source: [project.ts:785–812](../../../../packages/studio/src/project.ts#L785-L812)*

### `pidAlive(pid)`

*Takes `pid` (number); returns yes/no flag.*

- Returns false if the pid is not an integer or the pid is at most 0.
- Tries the following:
  - Calls `process.kill(pid, 0)`.
  - Returns true.
  If `error (e)` occurs:
    - Returns (e as NodeJS.ErrnoException).code === "EPERM.

*Source: [project.ts:814–822](../../../../packages/studio/src/project.ts#L814-L822)*

### `withPageBuildLock(studio, fn)`

*Takes `studio` (text) and `fn` (function returning async `T`); asynchronously returns `T`.*

```mermaid
flowchart TD
    s1(["withPageBuildLock"])
    s2["Builds path from studio / .vibe"]
    s1 --> s2
    s3["Builds path from lockDir / page-build.lock"]
    s2 --> s3
    s4["Creates directory lockDir"]
    s3 --> s4
    s5["Set deadline"]
    s4 --> s5
    s6["For ; ;"]
    s5 --> s6
    s7["Guaranteed cleanup block"]
    s6 --> s7
```

- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Creates directory `lockDir`.
- Sets the deadline to `Date.now() + 120_000`.
- For ; ; :
  - Tries the following:
    - Calls `fs.openSync(lockFile, "wx")`.
    - Runs with guaranteed cleanup:
      - Writes file `fd`.
      Always afterwards: calls `fs.closeSync(fd)`.
    - Exits the loop.
    If `error (e)` occurs:
      - Throws `e` if `(e as NodeJS.ErrnoException).code` is not "EEXIST".
      - Sets the stale to false.
      - Tries the following:
        - Trims whitespace from `fs.readFileSync(lockFile, "utf8")`.
        - Parses the text as a number.
        - Calls `fs.statSync(lockFile)`.
        - If the text exists and `!pidAlive(pid)` or the current time minus the stat's mtime milliseconds exceeds `120_000`, updates the stale to true.
        On failure:
          - Updates the stale to false.
      - When the stale exists:
        - Tries to call `fs.unlinkSync(lockFile)`; if that fails, handles it with ``.
        - Skips to the next iteration.
      - Throws an error if the current time is at least the deadline.
      - Reads `new Promise((resolve) => setTimeout(resolve, 50))`.
- Runs with guaranteed cleanup:
  - Delegates to `fn()`.
  Always afterwards:
    - Tries to call `fs.unlinkSync(lockFile)`; if that fails, handles it with ``.

*Source: [project.ts:824–858](../../../../packages/studio/src/project.ts#L824-L858)*

### `buildPage()`

The page, built: from a source checkout, Vite builds it again when anything it is built from is newer than the build; a packaged studio ships it built and skips rebuilding.

```mermaid
flowchart TD
    s1(["buildPage"])
    s2{"the bundled (BUNDLED) exists?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["For pageBuild"]
    s2 --> s4
    s5["Set studio"]
    s4 --> s5
    s6{"pageIsFresh(studio)?"}
    s5 --> s6
    s7["Return void"]
    s6 -- "Yes" --> s7
    s8["pageBuild = withPageBuildLock(studio, async (…"]
    s6 --> s8
    s9["Guaranteed cleanup block"]
    s8 --> s9
```

- Returns if the bundled (`BUNDLED`) exists.
- While the page build exists:
  - Reads `pageBuild`.
- Sets the studio to the studio root (`STUDIO_ROOT`).
- Returns if `pageIsFresh(studio)`.
- Updates the page build to `withPageBuildLock(studio, async () => { if (pageIsFresh(stu…`.
- Runs with guaranteed cleanup:
  - Reads `pageBuild`.
  Always afterwards: updates the page build to nothing (`undefined`).

*Source: [project.ts:864–880](../../../../packages/studio/src/project.ts#L864-L880)*

### `componentsOf`

The component catalogs the story generator wrote in the project and in its workspace packages, as one, each source path from the project root; undefined when there are none. A trusted call.

Calls `trusted(function componentsOf(root: string): ComponentIndex | undefined { if (!hasReact…`.

*Source: [project.ts:886–909](../../../../packages/studio/src/project.ts#L886-L909)*

### `planPublish`

Check a publish against the project, and work out the manifest it leaves: the baseline the agent last synced, and where each story and rule came from. A trusted call.

Calls `trusted(function planPublish(root: string, body: Publish): Plan { if (!body || !Array.i…`.

*Source: [project.ts:950–997](../../../../packages/studio/src/project.ts#L950-L997)*
