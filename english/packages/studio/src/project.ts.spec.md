# project.ts

*Source: [packages/studio/src/project.ts](../../../../packages/studio/src/project.ts) · TypeScript · rev `02ec6d5f3737`*

## Types & Contracts

- **`SpecCommandOptions`** *(interface)* — readonly `includeMonorepoSibling?: boolean`, readonly `resolveOnPath?: (name: string) => string | undefined` · [project.ts:44–47](../../../../packages/studio/src/project.ts#L44-L47)
- **`SpecTreeWatcher`** *(interface)* — `sync: void`, `close: void` · [project.ts:117–122](../../../../packages/studio/src/project.ts#L117-L122)
- **`SpecView`** *(interface)* — One spec as the page shows it: its text, the hash a publish names it by, and its outline (spec/outline.md). (`file: string`, `module: string`, `hash: string`, `text: string`, `outline: Outline`) · [project.ts:462](../../../../packages/studio/src/project.ts#L462)
- **`ReviewItem`** *(interface)* — A story, rule, document, removed spec or contract of verified code (`pendingContracts`) waiting for sign-off, with what there is to read of it. (`where: string`, `file?: string`, `key?: string`, `status: string`, `prose?: string`, `quint?: string`) · [project.ts:464](../../../../packages/studio/src/project.ts#L464)
- **`ProjectTree`** *(interface)* — readonly `root: string`, `parsed?: { texts: Record<string, string>; fileCount: number; specs: ReviewSpec[]…`, `meta?: { componentsStamp: string; citationsStamp: string; components?: Compone…`, `graphCache?: { key: string; specs: SpecView[]; graphs: Record<string, SpecModelGraph…` · [project.ts:470–484](../../../../packages/studio/src/project.ts#L470-L484)
- **`JobView`** *(interface)* — A job as the page sees it: what ran, how it ended, and the last of what it printed. (`label: string`, `status: "running" | "passed" | "failed" | "stopped"`, `started: number`, `finished?: number`, `log: string[]`) · [project.ts:912](../../../../packages/studio/src/project.ts#L912)
- **`Check`** *(interface)* — The last check's results as they arrive; once it finished, its whole report and when. (`results: Result[]`, `ok?: boolean`, `next?: string`, `finished?: number`) · [project.ts:914](../../../../packages/studio/src/project.ts#L914)
- **`Snapshot`** *(interface)* — Everything the page (./page/) shows for a project, as ./server.vibe answers `GET /api/project`. (`project: { id: string; name: string; root: string }`, `specDir: string`, `session: Session`, `heard: boolean`, `specs: SpecView[]`, `graphs: Record<string, SpecModelGraph>`, `review: ReviewItem[]`, `signOff: boolean`, `problem?: string`, `manifest?: Manifest`, `prompt: string`, `check?: Check`, `jobs: Partial<Record<"check" | "agent" | "accept" | "build", JobView>>`, `agents: { id: string; label: string; available: boolean; link?: string }[]`, `app: { script?: string; url?: string; log: string[]; buildable: boolean }`) · [project.ts:916–937](../../../../packages/studio/src/project.ts#L916-L937)
- **`Publish`** *(interface)* — What the page asks to publish: each file as it was loaded (`base`, a hash) and as it is now (`text`, null to delete). (`files: { file: string; base: string | null; text: string | null }[]`, `origins: [string, string | null][]`, `force?: boolean`) · [project.ts:940](../../../../packages/studio/src/project.ts#L940)
- **`State`** *(interface)* — `baseline: Record<string, string>`, `ids: Ids` · [project.ts:941](../../../../packages/studio/src/project.ts#L941)
- **`Plan`** *(type)* — What publishing writes, or why it may not. ({ status: 400 | 409; body: { error: string; conflicts?: string[] } } | { status: 200; disk: Record<string, string>; state: State; manifest: Manifest }) · [project.ts:943–945](../../../../packages/studio/src/project.ts#L943-L945)

## Behavior

### `EXT`

Calls `path.extname(import.meta.filename)` (as `EXT`).

*Source: [project.ts:27](../../../../packages/studio/src/project.ts#L27)*

### `STUDIO_ROOT`

The studio package directory (packages/studio/ from source, or package root when bundled).

Calls `path.resolve(import.meta.dirname, "..")` (as `STUDIO_ROOT`).

*Source: [project.ts:30](../../../../packages/studio/src/project.ts#L30)*

### `REPO_ROOT`

The monorepo root directory, when developing inside the monorepo.

Calls `path.resolve(STUDIO_ROOT, "..", "..")` (as `REPO_ROOT`).

*Source: [project.ts:32](../../../../packages/studio/src/project.ts#L32)*

### `TOOLS`

The monorepo core toolchain source directory, when developing inside the monorepo.

Calls `path.resolve(STUDIO_ROOT, "..", "vibestack", "src")` (as `TOOLS`).

*Source: [project.ts:34](../../../../packages/studio/src/project.ts#L34)*

### `PUBLIC`

The page, as built by ../vite.config.ts: dist/page/ beside dist/server.mjs when bundled, or ../dist/page/ from src/.

Sets `PUBLIC` to `path.join(import.meta.dirname, "page")` when `BUNDLED`, otherwise `path.join(STUDIO_ROOT, "dist", "…`.

*Source: [project.ts:36](../../../../packages/studio/src/project.ts#L36)*

### `NODE`

This Node, to run local scripts with.

Sets `NODE` to `process.execPath`.

*Source: [project.ts:38](../../../../packages/studio/src/project.ts#L38)*

### `specCommand(root, args, options?)`

Resolve the target project's `spec` command in priority order: 1. Target project's `node_modules/.bin/{spec,vibestack}` 2. Target project's vendored `vibestack/spec.ts` 3. Target project's or monorepo sibling `packages/vibestack/{dist/spec.js,src/spec.ts}` 4. Global `vibestack` on `PATH` (for standalone non-Node repos) 5. Fallback `pnpm dlx --package=<GitHub Release tarball> vibestack`

*Takes `root` (`string`), `args` (`string[]`), and optional `options` (`SpecCommandOptions`); returns `[string, string[]]`.*

- **For each `binName` in `[SPEC_BIN, VIBESTACK_BIN]`:**
  - Calls `path.join(root, "node_modules", ".bin", binName)` (as `localBin`).
  - Returns `[localBin, args]` if `fs.existsSync(localBin)`.
- Calls `path.join(root, "vibestack", "spec.ts")` (as `vendored`).
- Returns `[NODE, [vendored, ...args]]` if `fs.existsSync(vendored)`.
- Sets `localPackageCandidates` to `BUNDLED ? [ path.join(root, "packages", "vibestack", "dist", "spec.js"), path.join(…`.
- Sets `monorepoSiblingCandidates` to `[]` when `options?.includeMonorepoSibling` is `false`, otherwise `BUNDLED ? [ path.resolve(STUDIO_RO…`.
- Finds the matching item in `[...localPackageCandidates, ...monorepoSiblingCandidates]` ((file) => fs.existsSync(file)) (as `sibling`).
- Returns `[NODE, [sibling, ...args]]` if `sibling`.
- Calls `(options?.resolveOnPath ?? onPath)("vibestack")` (as `globalBin`).
- Returns `[globalBin, args]` if `globalBin`.
- Returns `["pnpm", ["dlx", `--package=${VIBESTACK_RELEASE_TARBALL}`, "vibestack", ...args]]`.

*Source: [project.ts:58–94](../../../../packages/studio/src/project.ts#L58-L94)*

### `createServer()`

Returns the result of `http.createServer()`.

*Source: [project.ts:97](../../../../packages/studio/src/project.ts#L97)*

### `commandLine()`

The directory and arguments Studio was started with. @throws {never}

*Returns `{ cwd: any; args: any; }`.*

Returns `{ cwd: process.cwd(), args: process.argv.slice(2) }`.

*Source: [project.ts:99](../../../../packages/studio/src/project.ts#L99)*

### `interactive()`

*Returns `boolean`.*

Returns `process.stdout.isTTY === true`.

*Source: [project.ts:101](../../../../packages/studio/src/project.ts#L101)*

### `opener()`

The program that opens a URL in the browser. @throws {never}

*Returns `"open" | "explorer" | "xdg-open"`.*

Returns `process.platform === "darwin" ? "open" : process.platform === "win32" ? "explorer" : "xdg…`.

*Source: [project.ts:103](../../../../packages/studio/src/project.ts#L103)*

### `openBrowser(url)`

Launch the OS browser opener detached so it outlives any request or startup scope. @throws {never}

*Takes `url` (`string`).*

- **Tries the following:**
  - Calls `spawn(opener(), [url], { detached: true, stdio: "ignore" })` (as `child`).
  - Calls `child.on("error", () => {})`.
  - Calls `child.unref()`.
  **On failure:** handles it with ``.

*Source: [project.ts:105–113](../../../../packages/studio/src/project.ts#L105-L113)*

### `finder()`

The program that says whether another is on the PATH. @throws {never}

*Returns `"where" | "which"`.*

Returns `process.platform === "win32" ? "where" : "which"`.

*Source: [project.ts:115](../../../../packages/studio/src/project.ts#L115)*

### `collectSpecDirs(specDir)`

*Takes `specDir` (`string`); returns `string[]`.*

Sets `dirs` to `[]`, sets `walk` to `(dir: string) => { dirs.push(dir); let entries: fs.Dirent[]; try { entries = fs.rea…`, if `fs.existsSync(specDir)`, calls `walk(specDir)`, and returns `dirs`.

*Source: [project.ts:124–140](../../../../packages/studio/src/project.ts#L124-L140)*

### `specFileId(file)`

*Takes `file` (`string`); returns `string | undefined`.*

- **Tries the following:**
  - Calls `fs.lstatSync(file, { bigint: true, throwIfNoEntry: false })` (as `stat`).
  - Returns `stat?.isFile() ? `${stat.dev}:${stat.ino}` : undefined`.
  **On failure:**
    - Returns `undefined`.

*Source: [project.ts:142–147](../../../../packages/studio/src/project.ts#L142-L147)*

### `specDirVersion(dir)`

*Takes `dir` (`string`); returns `{ id: string; version: string; } | undefined`.*

- **Tries the following:**
  - Calls `fs.statSync(dir, { bigint: true, throwIfNoEntry: false })` (as `stat`).
  - Returns `undefined` if `!stat?.isDirectory()`.
  - Sets `id` to ``${stat.dev}:${stat.ino}``.
  - Returns `{ id, version: `${id}:${stat.mtimeNs}:${stat.ctimeNs}` }`.
  **On failure:**
    - Returns `undefined`.

*Source: [project.ts:149–156](../../../../packages/studio/src/project.ts#L149-L156)*

### `watchSpecTree(root, onChange)`

Watch `spec/` without full-tree polling or Linux Node `recursive_watch`: combines per-directory non-recursive `fs.watch` handles with per-file `fs.watch` handles (`kqueue` on macOS for instant in-place writes) and a tiny directory-mtime check on macOS when FSEvents is unavailable.

*Takes `root` (`string`) and `onChange` (`() => void`); returns `SpecTreeWatcher`.*

- Calls `specDirOf(root)` (as `relSpecDir`).
- Calls `path.join(root, relSpecDir)` (as `specDir`).
- Sets `dirWatchers` to `new Map<string, { id: string; version: string; watcher?: fs.FSWatcher }>()`.
- Sets `fileWatchers` to `new Map<string, { id: string; watcher: fs.FSWatcher }>()`.
- Sets `dirCheckTimer` to `undefined`.
- Sets `closed` to `false`.
- Sets `notify` to `(change?: { file: string; directory?: string }) => { if (closed) return; const watc…`.
- Sets `syncDirs` to `() => { const presentDirs = new Set<string>(); for (const dir of collectSpecDirs(sp…`.
- Sets `sync` to `() => { if (closed) return; syncDirs(); const present = new Set<string>(); let relF…`.
- Calls `sync()`.
- **If** `process.platform` is "darwin":
  - Updates `dirCheckTimer = setInterval(() => { if (closed) return; for (const [dir, { …`.
  - Calls `dirCheckTimer.unref()`.
- **`close()`:**
  - Updates `closed = true`.
  - **If** `dirCheckTimer`:
    - Calls `clearInterval(dirCheckTimer)`.
    - Updates `dirCheckTimer = undefined`.
  - **For each `{ watcher }` in `dirWatchers.values()`:**
    - Closes `watcher`.
  - Calls `dirWatchers.clear()`.
  - **For each `entry` in `fileWatchers.values()`:**
    - Closes `entry.watcher`.
  - Calls `fileWatchers.clear()`.

*Source: [project.ts:164–279](../../../../packages/studio/src/project.ts#L164-L279)*

### `readJson(file)`

*Takes `file` (`string`); returns `T | undefined`.*

Returns `fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : undefined`.

*Source: [project.ts:281](../../../../packages/studio/src/project.ts#L281)*

### `parseTomlSectionName(file, section)`

*Takes `file` (`string`) and `section` (`string`); returns `string | undefined`.*

- Returns `undefined` if `!fs.existsSync(file)`.
- Sets `text` to `undefined`.
- Tries to updates `text = fs.readFileSync(file, "utf8")`; if that fails, returns `undefined`.
- Sets `inSection` to `false`.
- **For each `rawLine` in `text.split(/\r?\n/)`:**
  - Calls `rawLine.replace(/#.*$/, "").trim()` (as `line`).
  - If `line` is missing or false, skips to the next iteration.
  - **If** `line` starts with `"["`:
    - Updates `inSection = line === `[${section}]``.
    - Skips to the next iteration.
  - If `inSection` is missing or false, skips to the next iteration.
  - Calls `/^name\s*=\s*(?:"([^"]+)"|'([^']+)')/.exec(line)` (as `match`).
  - **If** `match`:
    - Calls `(match[1] ?? match[2] ?? "").trim()` (as `name`).
    - Returns `name` if `name`.
- Returns `undefined`.

*Source: [project.ts:283–303](../../../../packages/studio/src/project.ts#L283-L303)*

### `projectName`

The project's name in `package.json`, `Cargo.toml`, `pyproject.toml`, `foundry.toml`, or its directory's. A trusted call.

Calls `trusted((root: string) => { const pkgName = readJson<{ name?: string }>(path.join(root,…` (as `projectName`).

*Source: [project.ts:308–320](../../../../packages/studio/src/project.ts#L308-L320)*

### `readManifest`

What the last publish left for an agent to sync. A trusted call.

Calls `trusted((root: string) => readJson<Manifest>(manifestFile(root)), [Error])` (as `readManifest`).

*Source: [project.ts:322](../../../../packages/studio/src/project.ts#L322)*

### `stateFile(root)`

*Takes `root` (`string`).*

Returns the result of `path.join(root, ".studio", "state.json")`.

*Source: [project.ts:324](../../../../packages/studio/src/project.ts#L324)*

### `manifestFile(root)`

*Takes `root` (`string`).*

Returns the result of `path.join(root, ".studio", "manifest.json")`.

*Source: [project.ts:326](../../../../packages/studio/src/project.ts#L326)*

### `servingFile(root)`

Where a running `spec studio` says it serves. @throws {never}

*Takes `root` (`string`).*

Returns the result of `path.join(root, ".studio", "serving.json")`.

*Source: [project.ts:328](../../../../packages/studio/src/project.ts#L328)*

### `writeServingFile`

Atomically write `.studio/serving.json`. A trusted call.

Calls `trusted((root: string, text: string) => writeWhole(servingFile(root), text), [Error])` (as `writeServingFile`).

*Source: [project.ts:330](../../../../packages/studio/src/project.ts#L330)*

### `appScript`

The script or configured `studio.dev` command that runs the project's app (spec/index.md, "The app can be started and stopped whenever, beside any job"): `vibestack.json#studio.dev`, else `start`, or `dev` when that is not the studio; undefined when there is none. A trusted call.

Calls `trusted((root: string) => readStudioConfig(root).dev ?? scriptOfApp(root), [Error])` (as `appScript`).

*Source: [project.ts:337](../../../../packages/studio/src/project.ts#L337)*

### `devCommand`

The parsed command spawned to run the project's app: `studio.dev` if configured, else `pnpm run <script>`. A trusted call.

Calls `trusted(function devCommand(root: string): ParsedCommand | undefined { const configured…` (as `devCommand`).

*Source: [project.ts:340–345](../../../../packages/studio/src/project.ts#L340-L345)*

### `buildable`

Whether the project can be built: it has a `studio.build` command, a `build` script, or a Cargo/Foundry/Python manifest (spec/index.md, "The app is built from published specs, when no job runs"). A trusted call.

Calls `trusted((root: string) => buildCommand(root) !== undefined, [Error])` (as `buildable`).

*Source: [project.ts:348](../../../../packages/studio/src/project.ts#L348)*

### `buildCommand`

How the project is built (spec/index.md, "The app is built from published specs, when no job runs"): `studio.build` when configured, else at a workspace root every app under `apps/` with a `build` script, else the project's own `build` script, else `cargo build` / `forge build` / `uv build` when those manifests exist. A trusted call.

Calls `trusted(function buildCommand(root: string): ParsedCommand | undefined { const configur…` (as `buildCommand`).

*Source: [project.ts:355–367](../../../../packages/studio/src/project.ts#L355-L367)*

### `checkRunCommand`

The parsed command Studio runs when checking a project: `studio.check` if configured, else `specCommand(root, ["check", "--json"])`. A trusted call.

Calls `trusted(function checkRunCommand(root: string): { readonly command: ParsedCommand; read…` (as `checkRunCommand`).

*Source: [project.ts:370–378](../../../../packages/studio/src/project.ts#L370-L378)*

### `studioRoot`

`spec studio [<directory>]`'s project: the directory, which must hold a spec tree. A trusted call.

Calls `trusted(function studioRoot(cwd: string, directory: string): string { const root = proj…` (as `studioRoot`).

*Source: [project.ts:383–388](../../../../packages/studio/src/project.ts#L383-L388)*

### `specTexts`

Every Markdown spec in the tree, by its path from the project root. A trusted call.

Calls `trusted(function specTexts(root: string): Record<string, string> { return Object.fromEn…` (as `specTexts`).

*Source: [project.ts:391–393](../../../../packages/studio/src/project.ts#L391-L393)*

### `specStamp(root)`

What the files of the spec tree the check reads (`specDirOf`) are on disk, to tell when they change: those its `spec.exclude` names are not read, and without sign-off (`signsOff`) the review ledger is the check's own record; both are left out.

*Takes `root` (`string`); returns `string | undefined`.*

- **Tries the following:**
  - Calls `loadConfig(root)` (as `{ spec }`).
  - Sets `recorded` to `undefined` when `signsOff(root)`, otherwise `path.relative(root, ledgerFile(root)).split(path.sep).…`.
  - Returns the result of `short(filesUnder(root, spec.dir).filter((file) => file !== recorded && !isExcludedSpecP…`.
  **On failure:**
    - Returns `undefined`.

*Source: [project.ts:400–411](../../../../packages/studio/src/project.ts#L400-L411)*

### `checkCommand`

The command a person or agent runs in a project to check it: `studio.check`, its own script if it can, `vibestack check` for non-Node repos, else the delegated spec command. A trusted call.

Calls `trusted(function checkCommand(root: string): string { const configured = readStudioConf…` (as `checkCommand`).

*Source: [project.ts:414–424](../../../../packages/studio/src/project.ts#L414-L424)*

### `ownedFiles`

The review ledger (`ledgerFile`) and Studio's state, as written: they belong to the tools, not the sync agent. Without sign-off (`signOff`, read once before the sync) the checks the agent runs record the ledger, so it is not among them. A trusted call.

Calls `trusted(function ownedFiles(root: string, { signOff }: { signOff: boolean }): Record<st…` (as `ownedFiles`).

*Source: [project.ts:431–435](../../../../packages/studio/src/project.ts#L431-L435)*

### `signsOff(root)`

Whether the project signs off each review with `accept`, its `signOff` setting. A configuration that cannot be read is the check's to report, and keeps the sign-off. @throws {never}

*Takes `root` (`string`); returns `boolean`.*

- Tries to returns `loadConfig(root).signOff`; if that fails, returns `true`.

*Source: [project.ts:441–447](../../../../packages/studio/src/project.ts#L441-L447)*

### `verdictOf(results, signOff)`

What a check found, as spec/index.md's verdict. `Reviewable` is what `accept` can record: every stage but review passed, every story has rules and every rule has Quint. Without sign-off the check records that itself, so what it left is `Failing`. @throws {never}

*Accepts props `results` (`Result[]`) and `signOff` (`boolean`); returns `Verdict`.*

Calls `results.filter((r) => !r.ok)` (as `failed`), returns `"Green"` if `failed.length` is missing or false, sets `canAccept` to `signOff && failed.every((r) => r.stage === "review" && !/story has no rules|not for…`, and returns `canAccept ? "Reviewable" : "Failing"`.

*Source: [project.ts:454–459](../../../../packages/studio/src/project.ts#L454-L459)*

### `reviewItem(p, file?)`

*Takes `p` (`Pending`) and optional `file` (`string`); returns `ReviewItem`.*

Returns `{ where: p.where, file, key: file && pendingKey(p), status: p.status + (p.note ?? ""), pr…`.

*Source: [project.ts:465–468](../../../../packages/studio/src/project.ts#L465-L468)*

### `stampPaths(paths)`

*Takes `paths` (`string[]`); returns `string`.*

Returns the result of `short(paths.map((full) => { const stat = fs.lstatSync(full, { bigint: true, throwIfNoEn…`.

*Source: [project.ts:486–491](../../../../packages/studio/src/project.ts#L486-L491)*

### `catalogDirs(root)`

*Takes `root` (`string`); returns `string[]`.*

- Sets `dirs` to `new Set<string>(["."])`.
- **For each `d` in `["apps", "packages"]`:**
  - Calls `path.join(root, d)` (as `full`).
  - **If** `fs.existsSync(full)`:
    - **For each `n` in `fs.readdirSync(full)`:**
      - Calls `dirs.add(`${d}/${n}`)`.
- **Tries the following:**
  - **For each `ownerDir` in `Object.values(loadConfig(root).spec.owners)`:**
    - Calls `dirs.add(ownerDir)`.
  **On failure:** handles it with ``.
- Returns `[...dirs]`.

*Source: [project.ts:493–505](../../../../packages/studio/src/project.ts#L493-L505)*

### `catalogPaths(root)`

*Takes `root` (`string`); returns `string[]`.*

Returns `[ path.join(root, "vibestack.json"), ...catalogDirs(root).map((dir) => path.join(root, di…`.

*Source: [project.ts:507–512](../../../../packages/studio/src/project.ts#L507-L512)*

### `citationSourcePaths(root)`

*Takes `root` (`string`); returns `string[]`.*

Returns the result of `codeDirs(root).flatMap((dir) => packageCode(path.join(root, dir)).map((f) => path.join(…`.

*Source: [project.ts:514–516](../../../../packages/studio/src/project.ts#L514-L516)*

### `safePendingContracts(root)`

*Takes `root` (`string`); returns `Pending[]`.*

- **Tries the following:**
  - Returns the result of `pendingContracts(root)`.
  **If `error (e)` occurs:**
    - Sets `code` to `String((e as { code: unknown }).code)` when `e instanceof Error` and `"code" in e`, otherwise `""`.
    - Returns `[]` if `code` is "MODULE_NOT_FOUND" or `code` is "ERR_MODULE_NOT_FOUND".
    - Throws `e`.

*Source: [project.ts:518–526](../../../../packages/studio/src/project.ts#L518-L526)*

### `collectCodeWatchDirs(root)`

*Takes `root` (`string`); returns `string[] | undefined`.*

- Sets `seen` to `new Set<string>()`.
- Sets `walk` to `(dir: string): boolean => { if (seen.has(dir)) return true; if (seen.size >= MAX_CI…`.
- **For each `rel` in `codeDirs(root)`:**
  - Calls `path.join(root, rel)` (as `pkgRoot`).
  - **For each `sub` in `["src", "test", "tests", "crates"]`:**
    - Calls `path.join(pkgRoot, sub)` (as `target`).
    - Returns `undefined` if `fs.statSync(target, { throwIfNoEntry: false })?.isDirectory()` and `!walk(target)`.
- **For each `file` in `citationSourcePaths(root)`:**
  - Calls `path.dirname(file)` (as `dir`).
  - **If** `seen` does not contain `dir`:
    - Returns `undefined` if `seen.size` is at least `MAX_CITATION_WATCH_DIRS`.
    - Calls `seen.add(dir)`.
- Returns `[...seen]`.

*Source: [project.ts:535–568](../../../../packages/studio/src/project.ts#L535-L568)*

### `attachCitationWatchers(root, markDirty)`

*Takes `root` (`string`) and `markDirty` (`() => void`); returns `fs.FSWatcher[] | undefined`.*

- Calls `collectCodeWatchDirs(root)` (as `dirs`).
- Returns `undefined` if `dirs` is missing or false or `dirs` is empty.
- Sets `watchers` to `[]`.
- Sets `onEvent` to `(_event: string, filename: string | Buffer | null) => { const name = typeof filenam…`.
- **Tries the following:**
  - **For each `dir` in `dirs`:**
    - Calls `fs.watch(dir, { recursive: false, persistent: false }, onEvent)` (as `w`).
    - Calls `w.on("error", markDirty)`.
    - Appends `w` to `watchers`.
  - Returns `watchers`.
  **On failure:**
    - **For each `w` in `watchers`:**
      - Closes `w`.
    - Returns `undefined`.

*Source: [project.ts:570–590](../../../../packages/studio/src/project.ts#L570-L590)*

### `closeTreeMeta(tree)`

Close any code-directory watchers held by a `ProjectTree`. @throws {never}

*Takes `tree` (`ProjectTree`).*

- Removes `tree.root` from `appMetaCache`.
- Sets `watchers` to `tree.meta?.watchers`.
- Returns if `watchers` is missing or false.
- **For each `w` in `watchers`:**
  - Tries to Closes `w`; if that fails, skips to the next iteration.
- Updates `tree.meta!.watchers = undefined`.

*Source: [project.ts:593–601](../../../../packages/studio/src/project.ts#L593-L601)*

### `markTreeCitationsDirty(tree)`

Mark cached code citations stale so the next read rescans immediately. @throws {never}

*Takes `tree` (`ProjectTree`).*

If `tree.meta`, updates `tree.meta.citationsDirty = true`.

*Source: [project.ts:604–606](../../../../packages/studio/src/project.ts#L604-L606)*

### `treeComponents`

Cached component catalog for `tree`, refreshed only when `catalog.json` stat stamps change. A trusted call.

Calls `trusted(function treeComponents(tree: ProjectTree): ComponentIndex | undefined { const …` (as `treeComponents`).

*Source: [project.ts:609–630](../../../../packages/studio/src/project.ts#L609-L630)*

### `ensureTreeMeta(tree)`

*Takes `tree` (`ProjectTree`); returns `{ componentsStamp: string; citationsStamp: string; components?: ComponentIndex; citations: Citation[]; journeys: Citation[]; citationsCheckedAt: number; citationsDirty: boolean; w…`.*

- Sets `{ root }` to `tree`.
- Calls `stampPaths(catalogPaths(root))` (as `componentsStamp`).
- Sets `prev` to `tree.meta`.
- Sets `components` to `prev.components` when `prev` and `prev.componentsStamp` is `componentsStamp`, otherwise `(() => { try {…`.
- Calls `Date.now()` (as `now`).
- Calls `Boolean( prev && prev.citationsStamp && !prev.citationsDirty && prev.watchers !== undef…` (as `canReuseCitations`).
- **If** `canReuseCitations` and `prev`:
  - Updates `prev.componentsStamp = componentsStamp`.
  - Updates `prev.components = components`.
  - Returns `prev`.
- Calls `stampPaths(citationSourcePaths(root))` (as `citationsStamp`).
- Sets `allCitations` to `prev.citations` when `prev` and `prev.citationsStamp` is `citationsStamp`, otherwise `(() => { try { re…`.
- Sets `journeys` to `prev.journeys` when `prev` and `prev.citationsStamp` is `citationsStamp`, otherwise `classifyCitations(…`.
- Sets `meta` to `prev ?? { componentsStamp, citationsStamp, components, citations: allCitations, jou…`.
- Updates `meta.componentsStamp = componentsStamp`.
- Updates `meta.components = components`.
- Updates `meta.citationsStamp = citationsStamp`.
- Updates `meta.citations = allCitations`.
- Updates `meta.journeys = journeys`.
- Updates `meta.citationsCheckedAt = now`.
- Updates `meta.citationsDirty = false`.
- If `meta.watchers` is missing, updates `meta.watchers = attachCitationWatchers(root, () => { meta.citationsDirty = …`.
- Updates `tree.meta = meta`.
- Returns `meta`.

*Source: [project.ts:632–682](../../../../packages/studio/src/project.ts#L632-L682)*

### `appMetaStamp(root)`

*Takes `root` (`string`); returns `string`.*

- Calls `path.join(root, "apps")` (as `appsDir`).
- Sets `files` to `[ path.join(root, "vibestack.json"), path.join(root, "package.json"), path.join(roo…`.
- **If** `fs.existsSync(appsDir)`:
  - **Tries the following:**
    - **For each `name` in `fs.readdirSync(appsDir)`:**
      - Appends `path.join(appsDir, name, "package.json")` to `files`.
    **On failure:** handles it with ``.
- Returns the result of `stampPaths(files)`.

*Source: [project.ts:686–703](../../../../packages/studio/src/project.ts#L686-L703)*

### `cachedAppMeta(root)`

Cached `appScript` + `buildable` metadata for `root`, refreshed only when manifests change. @throws {never}

*Takes `root` (`string`); returns `{ script?: string; buildable: boolean; }`.*

- Calls `appMetaStamp(root)` (as `stamp`).
- Calls `appMetaCache.get(root)` (as `hit`).
- Returns `{ script: hit.script, buildable: hit.buildable }` if `hit` and `hit.stamp` is `stamp`.
- Sets `script` to `undefined`.
- Sets `canBuild` to `undefined`.
- Tries to updates `script = appScript(root)`; if that fails, updates `script = undefined`.
- Tries to updates `canBuild = buildable(root)`; if that fails, updates `canBuild = false`.
- Saves `root` in `appMetaCache`.
- Returns `{ script, buildable: canBuild }`.

*Source: [project.ts:706–716](../../../../packages/studio/src/project.ts#L706-L716)*

### `readTree`

The specs as the page shows them, and everything `accept` would record (the `review` stage), or the `problem` that keeps the specs from being read as one tree. A trusted call.

Calls `trusted(function readTree(tree: ProjectTree): Pick<Snapshot, "specs" | "review" | "prob…` (as `readTree`).

*Source: [project.ts:722–758](../../../../packages/studio/src/project.ts#L722-L758)*

### `graphOfDraft`

Build a live SpecModelGraph for an unsaved spec draft with project component and test backlinks. A trusted call.

Calls `trusted(function graphOfDraft(tree: ProjectTree, file: string, text: string): SpecModel…` (as `graphOfDraft`).

*Source: [project.ts:761–764](../../../../packages/studio/src/project.ts#L761-L764)*

### `studioPreview(root, allowedOrigins?)`

Start or reuse the embedded Vite preview server for `root`, or return `{ url: null, mode: "none" }`.

*Takes `root` (`string`) and optional `allowedOrigins` (`readonly string[]`); asynchronously returns `Promise<PreviewInfo>`.*

- Sets `components` to `undefined`.
- Tries to updates `components = componentsOf(root)`; if that fails, updates `components = undefined`.
- Returns the result of `ensurePreview(root, components, allowedOrigins)`.

*Source: [project.ts:767–771](../../../../packages/studio/src/project.ts#L767-L771)*

### `resolveWorkspaceInput(specifier)`

*Takes `specifier` (`string`); returns `string | undefined`.*

- Tries to returns the result of `fileURLToPath(import.meta.resolve(specifier))`; if that fails, returns `undefined`.

*Source: [project.ts:777–783](../../../../packages/studio/src/project.ts#L777-L783)*

### `pageIsFresh(studio)`

*Takes `studio` (`string`); returns `boolean`.*

- Sets `built` to `fs.statSync(path.join(PUBLIC, "index.html"), { throwIfNoEntry: false })?.mtimeMs ??…`.
- Returns `false` if `built` is at most `0`.
- Sets `newest` to `(dir: string): number => fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e)…`.
- Calls `resolveWorkspaceInput("@repo/ui")` (as `uiEntry`).
- Calls `resolveWorkspaceInput("@repo/design-system/tokens.json")` (as `tokensEntry`).
- Calls `[ path.join(studio, "src", "page"), path.join(studio, "src", "markdown.ts"), path.join(…` (as `inputs`).
- Returns the result of `inputs.every((f) => (fs.statSync(f).isDirectory() ? newest(f) : fs.statSync(f).mtimeMs)…`.

*Source: [project.ts:785–812](../../../../packages/studio/src/project.ts#L785-L812)*

### `pidAlive(pid)`

*Takes `pid` (`number`); returns `boolean`.*

- Returns `false` if `!Number.isInteger(pid)` or `pid` is at most `0`.
- **Tries the following:**
  - Calls `process.kill(pid, 0)`.
  - Returns `true`.
  **If `error (e)` occurs:**
    - Returns `(e as NodeJS.ErrnoException).code === "EPERM"`.

*Source: [project.ts:814–822](../../../../packages/studio/src/project.ts#L814-L822)*

### `withPageBuildLock(studio, fn)`

*Takes `studio` (`string`) and `fn` (`() => Promise<T>`); asynchronously returns `Promise<T>`.*

- Calls `path.join(studio, ".vibe")` (as `lockDir`).
- Calls `path.join(lockDir, "page-build.lock")` (as `lockFile`).
- Calls `fs.mkdirSync(lockDir, { recursive: true })`.
- Sets `deadline` to `Date.now() + 120_000`.
- **For ; ; :**
  - **Tries the following:**
    - Calls `fs.openSync(lockFile, "wx")` (as `fd`).
    - **Runs with guaranteed cleanup:**
      - Calls `fs.writeFileSync(fd, `${process.pid}\n`)`.
      **Always afterwards:** calls `fs.closeSync(fd)`.
    - Exits the loop.
    **If `error (e)` occurs:**
      - Throws `e` if `(e as NodeJS.ErrnoException).code` is not "EEXIST".
      - Sets `stale` to `false`.
      - **Tries the following:**
        - Calls `fs.readFileSync(lockFile, "utf8").trim()` (as `text`).
        - Calls `Number(text)` (as `pid`).
        - Calls `fs.statSync(lockFile)` (as `stat`).
        - If `text` and `!pidAlive(pid)` or `Date.now() - stat.mtimeMs` exceeds `120_000`, updates `stale = true`.
        **On failure:**
          - Updates `stale = false`.
      - **If** `stale`:
        - Tries to call `fs.unlinkSync(lockFile)`; if that fails, handles it with ``.
        - Skips to the next iteration.
      - Throws `Error` if `Date.now()` is at least `deadline`.
      - Reads `new Promise((resolve) => setTimeout(resolve, 50))`.
- **Runs with guaranteed cleanup:**
  - Returns the result of `fn()`.
  **Always afterwards:**
    - Tries to call `fs.unlinkSync(lockFile)`; if that fails, handles it with ``.

*Source: [project.ts:824–858](../../../../packages/studio/src/project.ts#L824-L858)*

### `buildPage()`

The page, built: from a source checkout, Vite builds it again when anything it is built from is newer than the build; a packaged studio ships it built and skips rebuilding.

- Returns if `BUNDLED`.
- **For pageBuild:**
  - Reads `pageBuild`.
- Sets `studio` to `STUDIO_ROOT`.
- Returns if `pageIsFresh(studio)`.
- Updates `pageBuild = withPageBuildLock(studio, async () => { if (pageIsFresh(stu…`.
- **Runs with guaranteed cleanup:**
  - Reads `pageBuild`.
  **Always afterwards:** updates `pageBuild = undefined`.

*Source: [project.ts:864–880](../../../../packages/studio/src/project.ts#L864-L880)*

### `componentsOf`

The component catalogs the story generator wrote in the project and in its workspace packages, as one, each source path from the project root; undefined when there are none. A trusted call.

Calls `trusted(function componentsOf(root: string): ComponentIndex | undefined { if (!hasReact…` (as `componentsOf`).

*Source: [project.ts:886–909](../../../../packages/studio/src/project.ts#L886-L909)*

### `planPublish`

Check a publish against the project, and work out the manifest it leaves: the baseline the agent last synced, and where each story and rule came from. A trusted call.

Calls `trusted(function planPublish(root: string, body: Publish): Plan { if (!body || !Array.i…` (as `planPublish`).

*Source: [project.ts:950–997](../../../../packages/studio/src/project.ts#L950-L997)*
