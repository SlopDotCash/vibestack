# machine.ts

*Source: [packages/vibestack/src/remote/machine.ts](../../../../../packages/vibestack/src/remote/machine.ts) · TypeScript · rev `81c05ea18f72`*

## Types & Contracts

- **`Worktree`** *(interface)* — readonly `path: string`, readonly `gitDir: string`, readonly `commonDir: string`, readonly `repoKey: string`, readonly `key: string`, readonly `origin: string | null` · [machine.ts:15–26](../../../../../packages/vibestack/src/remote/machine.ts#L15-L26)
- **`PoolBox`** *(interface)* — `name: string`, `host: string`, `user?: string`, `port?: number`, `identityFile?: string`, `knownHostsFile?: string` · [machine.ts:28](../../../../../packages/vibestack/src/remote/machine.ts#L28)
- **`BoatType`** *(type)* — "small" | "default" | "large" | "xlarge" · [machine.ts:29](../../../../../packages/vibestack/src/remote/machine.ts#L29)
- **`SpecSharing`** *(type)* — What boxes may do with the shared store of spec results: publish and import, import only, or neither. (PackRemote["mode"] | "off") · [machine.ts:31](../../../../../packages/vibestack/src/remote/machine.ts#L31)
- **`ProviderConfig`** *(type)* — { kind: "ssh"; boxes: PoolBox[] } | { kind: "boat"; idleMinutes?: number; /** Hours a vibestack sandbox may stay stopped be… · [machine.ts:38–48](../../../../../packages/vibestack/src/remote/machine.ts#L38-L48)
- **`MachineConfig`** *(interface)* — `defaultProvider: string`, `providers: Record<string, ProviderConfig>`, `homeFiles: string[]`, `onUnavailable: "fail" | "local"`, `sharedCache?: { spec: SpecSharing }` · [machine.ts:50–59](../../../../../packages/vibestack/src/remote/machine.ts#L50-L59)
- **`RepoMarker`** *(interface)* — The per-repository opt-in, in the git common dir so every worktree (and branch) sees it. (`provider?: string`, `box?: string`, `project?: RemoteProject`) · [machine.ts:62–67](../../../../../packages/vibestack/src/remote/machine.ts#L62-L67)

## Behavior

### `BOAT_TYPES`

*Returns `readonly { type: BoatType; memoryGb: number; cpus: number; rate?: number; }[]`.*

Sets `BOAT_TYPES` to `[ { type: "small", memoryGb: 4, cpus: 2, rate: 0.5 }, { type: "default", memoryGb: …`.

*Source: [machine.ts:32–37](../../../../../packages/vibestack/src/remote/machine.ts#L32-L37)*

### `MARKER`

*Returns `"vibestack-remote.json"`.*

Sets `MARKER` to `"vibestack-remote.json"`.

*Source: [machine.ts:69](../../../../../packages/vibestack/src/remote/machine.ts#L69)*

### `EXIT_UNAVAILABLE`

*Returns `75`.*

Sets `EXIT_UNAVAILABLE` to `75`.

*Source: [machine.ts:70](../../../../../packages/vibestack/src/remote/machine.ts#L70)*

### `home()`

Returns the result of `os.homedir()`.

*Source: [machine.ts:72](../../../../../packages/vibestack/src/remote/machine.ts#L72)*

### `configDir()`

Returns the result of `path.join(process.env.XDG_CONFIG_HOME || path.join(home(), ".config"), "vibestack")`.

*Source: [machine.ts:73](../../../../../packages/vibestack/src/remote/machine.ts#L73)*

### `cacheDir()`

Returns the result of `path.join(process.env.XDG_CACHE_HOME || path.join(home(), ".cache"), "vibestack", "remo…`.

*Source: [machine.ts:74](../../../../../packages/vibestack/src/remote/machine.ts#L74)*

### `controlDir()`

Short on purpose: unix socket paths are limited to ~104 bytes.

Returns the result of `path.join(home(), ".cache", "vibestack", "cm")`.

*Source: [machine.ts:76](../../../../../packages/vibestack/src/remote/machine.ts#L76)*

### `machineConfigFile()`

Returns the result of `path.join(configDir(), "remote.json")`.

*Source: [machine.ts:77](../../../../../packages/vibestack/src/remote/machine.ts#L77)*

### `ensureDir(dir, mode?)`

*Takes `dir` (`string`) and optional `mode` (`number`); returns `string`.*

Calls `fs.mkdirSync(dir, { recursive: true, mode })`, then returns `dir`.

*Source: [machine.ts:79–82](../../../../../packages/vibestack/src/remote/machine.ts#L79-L82)*

### `digest(value, length?)`

*Takes `value` (`string | Buffer`) and optional `length` (`number`).*

Returns the result of `createHash("sha256").update(value).digest("hex").slice(0, length)`.

*Source: [machine.ts:84](../../../../../packages/vibestack/src/remote/machine.ts#L84)*

### `slug(value)`

*Takes `value` (`string`); returns `string`.*

Returns `value.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[-.]+|-+$/g, "").slice(0, 60) || "repo"`.

*Source: [machine.ts:86](../../../../../packages/vibestack/src/remote/machine.ts#L86)*

### `normalizeOrigin(url)`

github.com/owner/name, without credentials or .git, for keys and seeding.

*Takes `url` (`string`); returns `{ key: string; https: string | null; } | null`.*

- Calls `url.match(/^(?:ssh:\/\/)?[^@/]+@([^:/]+)[:/](.+?)(?:\.git)?\/?$/)` (as `ssh`).
- Calls `url.match(/^https?:\/\/(?:[^@/]+@)?([^/]+)\/(.+?)(?:\.git)?\/?$/)` (as `http`).
- Sets `match` to `http ?? ssh`.
- Returns `null` if `match` is missing or false.
- Sets `[, host, repoPath]` to `match`.
- Returns `{ key: `${host}/${repoPath}`, https: `https://${host}/${repoPath}` }`.

*Source: [machine.ts:89–96](../../../../../packages/vibestack/src/remote/machine.ts#L89-L96)*

### `findWorktree(cwd)`

*Takes `cwd` (`string`); returns `Worktree | null`.*

- Sets `out` to `undefined`.
- Tries to updates `out = execFileSync("git", ["rev-parse", "--path-format=absolute",…`; if that fails, returns `null`.
- Calls `out.trim().split("\n")` (as `[root, gitDir, commonDir]`).
- Calls `originOf(commonDir)` — remote.origin.url from the repository's config file, without spawning git. (as `origin`).
- Sets `normalized` to `normalizeOrigin(origin)` when `origin`, otherwise `null`.
- Sets `repoKey` to `normalized ? `${slug(normalized.key.split("/").slice(1).join("-"))}-${digest(normal…`.
- Returns `{ path: root, gitDir, commonDir, repoKey, key: `${slug(path.basename(root))}-${digest(`${…`.

*Source: [machine.ts:98–114](../../../../../packages/vibestack/src/remote/machine.ts#L98-L114)*

### `originOf(commonDir)`

remote.origin.url from the repository's config file, without spawning git.

*Takes `commonDir` (`string`); returns `string | null`.*

- Sets `config` to `undefined`.
- Tries to updates `config = fs.readFileSync(path.join(commonDir, "config"), "utf8")`; if that fails, returns `null`.
- Finds the matching item in `config.split(/^\s*\[/m)` ((block) => /^remote\s+"origin"\s*\]/.test(block)) (as `section`).
- Returns `section?.match(/^\s*url\s*=\s*(.+?)\s*$/m)?.[1] ?? null`.

*Source: [machine.ts:117–122](../../../../../packages/vibestack/src/remote/machine.ts#L117-L122)*

### `readMarker(worktree)`

*Takes `worktree` (`Pick<Worktree, "commonDir">`); returns `RepoMarker | null`.*

- Calls `path.join(worktree.commonDir, MARKER)` (as `file`).
- Returns `null` if `!fs.existsSync(file)`.
- Calls `JSON.parse(fs.readFileSync(file, "utf8") || "{}")` (as `raw`).
- Returns `{}` if `raw` is not an object or `raw` is null.
- Sets `marker` to `raw`.
- Returns `{ ...(typeof marker.provider === "string" ? { provider: marker.provider } : {}), ...(type…`.

*Source: [machine.ts:124–135](../../../../../packages/vibestack/src/remote/machine.ts#L124-L135)*

### `writeMarker(worktree, marker)`

*Takes `worktree` (`Pick<Worktree, "commonDir">`) and `marker` (`RepoMarker | null`).*

- Calls `path.join(worktree.commonDir, MARKER)` (as `file`).
- **If** `marker` is null:
  - Calls `fs.rmSync(file, { force: true })`.
- **Otherwise:**
  - Calls `fs.writeFileSync(file, JSON.stringify(marker, null, 2) + "\n")`.

*Source: [machine.ts:137–141](../../../../../packages/vibestack/src/remote/machine.ts#L137-L141)*

### `readProject(root)`

vibestack.json#remote, or package.json#vibestack.remote, read leniently.

*Takes `root` (`string`); returns `RemoteProject | null`.*

- **For each `[file, pick]` in `[["vibestack.json", (v: Record<string, unknown>) => v.remot…`:**
  - Calls `path.join(root, file)` (as `full`).
  - If `!fs.existsSync(full)`, skips to the next iteration.
  - **Tries the following:**
    - Calls `pick(JSON.parse(fs.readFileSync(full, "utf8")) as Record<string, unknown>)` (as `value`).
    - If `value` is present, returns the result of `parseRemoteProject(value, `${file}: remote`, "lenient")`.
    **If `error (error)` occurs:**
      - Throws `Error`.
- Returns `null`.

*Source: [machine.ts:144–156](../../../../../packages/vibestack/src/remote/machine.ts#L144-L156)*

### `readProjectLayers(worktree, defaultProvision?)`

*Takes `worktree` (`Pick<Worktree, "path" | "commonDir">`) and optional `defaultProvision` (`(root: string) => readonly string[]`); returns `RemoteProject[]`.*

Returns the result of `resolveProjectLayers(worktree.path, readMarker(worktree)?.project, readProject(worktree…`.

*Source: [machine.ts:158–163](../../../../../packages/vibestack/src/remote/machine.ts#L158-L163)*

### `loadMachine()`

*Returns `MachineConfig`.*

Calls `machineConfigFile()` (as `file`), if `!fs.existsSync(file)`, returns the result of `structuredClone(DEFAULT_MACHINE)`, calls `JSON.parse(fs.readFileSync(file, "utf8"))` (as `raw`), and returns `{ defaultProvider: typeof raw.defaultProvider === "string" ? raw.defaultProvider : "", pr…`.

*Source: [machine.ts:173–184](../../../../../packages/vibestack/src/remote/machine.ts#L173-L184)*

### `sharedCacheOf(raw, source)`

The machine's grant for sharing spec results between boxes. Absent means the default; anything but `{ "spec": "rw" | "r" | "off" }` is an error naming the file, never a grant: a mistyped "off" must not publish.

*Takes `raw` and `source` (`string`); returns `Pick<MachineConfig, "sharedCache">`.*

- Returns `{}` if `raw` is missing.
- Sets `isObject` to `typeof raw === "object" && raw !== null && !Array.isArray(raw)`.
- Sets `spec` to `isObject && Object.keys(raw).every((key) => key === "spec") ? (raw as { spec?: unkn…`.
- Returns `{}` if `spec` is missing.
- Throws `Error` if `spec` is not "rw" and `spec` is not "r" and `spec` is not "off".
- Returns `{ sharedCache: { spec } }`.

*Source: [machine.ts:190–197](../../../../../packages/vibestack/src/remote/machine.ts#L190-L197)*

### `boxHomeFiles(machine, homeDir?)`

The machine's home files as a box receives them, [name, contents]. A turbo-cache.json with a `boxToken` travels as its `apiUrl` and `boxToken` alone, so the write token never reaches a box; one that does not parse is not sent.

*Takes `machine` (`Pick<MachineConfig, "homeFiles">`) and optional `homeDir`; returns `[string, Buffer][]`.*

Calls `path.resolve(homeDir)` (as `resolvedHome`), then returns the result of `machine.homeFiles.flatMap((file): [string, Buffer][] => { const normalized = file.repla…`.

*Source: [machine.ts:203–218](../../../../../packages/vibestack/src/remote/machine.ts#L203-L218)*

### `packRemote(machine, homeDir?)`

The shared spec-result store a run's box may use: this machine's Turbo cache with its box token, as sharedCache.spec allows.

*Takes `machine` (`Pick<MachineConfig, "sharedCache">`) and optional `homeDir`; returns `PackRemote | null`.*

- Sets `cache` to `undefined`.
- Tries to updates `cache = JSON.parse(fs.readFileSync(path.join(homeDir, TURBO_CACHE),…`; if that fails, returns `null`.
- Sets `{ apiUrl, boxToken }` to `cache as Record<string, unknown>` when `cache` is an object and `cache` is not null, otherwise `{}`.
- Sets `mode` to `machine.sharedCache?.spec ?? "rw"`.
- Returns `typeof apiUrl === "string" && typeof boxToken === "string" && mode !== "off" ? { apiUrl, …`.

*Source: [machine.ts:221–227](../../../../../packages/vibestack/src/remote/machine.ts#L221-L227)*

### `saveMachine(config)`

*Takes `config` (`MachineConfig`).*

Calls `ensureDir(configDir())`, then calls `writeAtomically(machineConfigFile(), JSON.stringify(config, null, 2) + "\n", { mode: 0o…`.

*Source: [machine.ts:229–232](../../../../../packages/vibestack/src/remote/machine.ts#L229-L232)*

### `stateFile(kind, key)`

Per-worktree local state that is a cache only: safe to lose.

*Takes `kind` (`string`) and `key` (`string`); returns `string`.*

Returns the result of `path.join(ensureDir(path.join(cacheDir(), kind)), `${key}.json`)`.

*Source: [machine.ts:235–237](../../../../../packages/vibestack/src/remote/machine.ts#L235-L237)*

### `readState(kind, key)`

*Takes `kind` (`string`) and `key` (`string`); returns `T | null`.*

- Tries to returns the result of `JSON.parse(fs.readFileSync(path.join(cacheDir(), kind, `${key}.json`), "utf8"))`; if that fails, returns `null`.

*Source: [machine.ts:239–241](../../../../../packages/vibestack/src/remote/machine.ts#L239-L241)*

### `writeState(kind, key, value)`

*Takes `kind` (`string`), `key` (`string`), and `value`.*

Calls `writeAtomically(stateFile(kind, key), JSON.stringify(value) + "\n", { mode: 0o600 })`.

*Source: [machine.ts:243–245](../../../../../packages/vibestack/src/remote/machine.ts#L243-L245)*

### `withLocalLock(name, body)`

A per-machine lock for slow provider steps (creating or resuming a sandbox).

*Takes `name` (`string`) and `body` (`() => T | Promise<T>`); returns `Promise<T>`.*

Returns the result of `withLock(path.join(cacheDir(), "locks", name), body, 15 * 60_000)`.

*Source: [machine.ts:248](../../../../../packages/vibestack/src/remote/machine.ts#L248)*

### `realBinary(tool)`

The real binary for a shimmed tool: the next one on PATH after the shim's directory.

*Takes `tool` (`string`); returns `string | null`.*

- Sets `shimDir` to `process.env.VIBESTACK_SHIM_DIR`.
- Sets `resolvedShimDir` to `path.resolve(shimDir)` when `shimDir`, otherwise `null`.
- Sets `realShimDir` to `null`.
- **If** `shimDir`:
  - Tries to updates `realShimDir = fs.realpathSync(shimDir)`; if that fails, updates `realShimDir = null`.
- **For each `dir` in `(process.env.PATH ?? "").split(path.delimiter)`:**
  - If `dir` is missing or false or `resolvedShimDir` and `path.resolve(dir)` is `resolvedShimDir`, skips to the next iteration.
  - Calls `path.join(dir, tool)` (as `candidate`).
  - **Tries the following:**
    - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
    - Calls `fs.realpathSync(candidate)` (as `real`).
    - If `realShimDir` and `real` is `realShimDir` or `real` starts with `realShimDir + path.sep`, skips to the next iteration.
    - Returns `candidate`.
    **On failure:** handles it with ``.
- Returns `null`.

*Source: [machine.ts:251–269](../../../../../packages/vibestack/src/remote/machine.ts#L251-L269)*

### `REMOTE_OFF_PATH`

A directory that does not exist, first on PATH where remote runs are off: task runners that drop other variables pass PATH on.

*Returns `"/vibestack-remote-off"`.*

Sets `REMOTE_OFF_PATH` to `"/vibestack-remote-off"`.

*Source: [machine.ts:272](../../../../../packages/vibestack/src/remote/machine.ts#L272)*

### `remoteOff(env?)`

Whether this process runs its commands here: `VIBESTACK_REMOTE=off`, on the box, or below a command that ran here and a task runner that dropped the variable.

*Takes optional `env` (`NodeJS.ProcessEnv`); returns `boolean`.*

Returns `Boolean(env.VIBESTACK_REMOTE_SIDE) || (env.VIBESTACK_REMOTE === undefined ? (env.PATH ?? …`.

*Source: [machine.ts:275–278](../../../../../packages/vibestack/src/remote/machine.ts#L275-L278)*

### `runLocal(argv, cwd)`

*Takes `argv` (`readonly string[]`) and `cwd` (`string`); returns `Promise<number>`.*

Sets `binary` to `realBinary(argv[0]!) ?? argv[0]!`, sets `PATH` to `(process.env.PATH ?? "").split(path.delimiter).includes(REMOTE_OFF_PATH) ? process.…`, and returns `new Promise((resolve) => { const child = spawn(binary, argv.slice(1), { cwd, stdio: "inhe…`.

*Source: [machine.ts:280–295](../../../../../packages/vibestack/src/remote/machine.ts#L280-L295)*
