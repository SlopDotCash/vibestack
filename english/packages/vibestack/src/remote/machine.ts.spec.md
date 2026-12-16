# machine.ts

*Source: [packages/vibestack/src/remote/machine.ts](../../../../../packages/vibestack/src/remote/machine.ts) · TypeScript · rev `81c05ea18f72`*

## Overview

```mermaid
flowchart LR
    controlDir["controlDir"]
    home["home"]
    machineConfigFile["machineConfigFile"]
    configDir["configDir"]
    findWorktree["findWorktree"]
    originOf["originOf"]
    readMarker["readMarker"]
    MARKER["MARKER"]
    writeMarker["writeMarker"]
    readProjectLayers["readProjectLayers"]
    readProject["readProject"]
    loadMachine["loadMachine"]
    DEFAULT_MACHINE["DEFAULT_MACHINE"]
    saveMachine["saveMachine"]
    ensureDir["ensureDir"]
    stateFile["stateFile"]
    cacheDir["cacheDir"]
    readState["readState"]
    writeState["writeState"]
    withLocalLock["withLocalLock"]
    controlDir --> home
    machineConfigFile --> configDir
    findWorktree --> originOf
    readMarker --> MARKER
    writeMarker --> MARKER
    readProjectLayers --> readMarker
    readProjectLayers --> readProject
    loadMachine --> machineConfigFile
    loadMachine --> DEFAULT_MACHINE
    saveMachine --> configDir
    saveMachine --> ensureDir
    saveMachine --> machineConfigFile
    stateFile --> cacheDir
    stateFile --> ensureDir
    readState --> cacheDir
    writeState --> stateFile
    withLocalLock --> cacheDir
```

## Data Shapes & Contracts

### `Worktree` *(Data Shape)* · [machine.ts:15–26](../../../../../packages/vibestack/src/remote/machine.ts#L15-L26)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **path** | text | required, read-only |
| **gitDir** | text | required, read-only |
| **commonDir** | text | required, read-only |
| **repoKey** | text | required, read-only |
| **key** | text | required, read-only |
| **origin** | text or none | required, read-only |

### `PoolBox` *(Data Shape)* · [machine.ts:28](../../../../../packages/vibestack/src/remote/machine.ts#L28)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required |
| **host** | text | required |
| **user** | text | optional |
| **port** | number | optional |
| **identityFile** | text | optional |
| **knownHostsFile** | text | optional |

### `MachineConfig` *(Data Shape)* · [machine.ts:50–59](../../../../../packages/vibestack/src/remote/machine.ts#L50-L59)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **defaultProvider** | text | required |
| **providers** | map from text to `ProviderConfig` | required |
| **homeFiles** | list of text | required |
| **onUnavailable** | "fail" or "local" | required |
| **sharedCache** | `{ spec: SpecSharing }` | optional |

### `RepoMarker` *(Data Shape)* · [machine.ts:62–67](../../../../../packages/vibestack/src/remote/machine.ts#L62-L67)

The per-repository opt-in, in the git common dir so every worktree (and branch) sees it.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **provider** | text | optional |
| **box** | text | optional |
| **project** | `RemoteProject` | optional |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`BoatType`** | type | "small", "default", "large", or "xlarge" | [machine.ts:29](../../../../../packages/vibestack/src/remote/machine.ts#L29) |
| **`SpecSharing`** | type | What boxes may do with the shared store of spec results: publish and import, import only, or neither. (`PackRemote["mode"]` or `"off"`) | [machine.ts:31](../../../../../packages/vibestack/src/remote/machine.ts#L31) |
| **`ProviderConfig`** | type | `{ kind: "ssh"; boxes: PoolBox[] } \| { kind: "boat"; idleMinutes?: number; /** Hours a vibestack sandbox may stay stopped be…` | [machine.ts:38–48](../../../../../packages/vibestack/src/remote/machine.ts#L38-L48) |

## Behavior

### `BOAT_TYPES`

| type | memory gb | cpus | rate |
| :--- | :--- | :--- | :--- |
| "small" | 4 | 2 | 0.5 |
| "default" | 8 | 4 | 1 |
| "large" | 16 | 8 | 2 |
| "xlarge" | 32 | 16 | — |

*Source: [machine.ts:32–37](../../../../../packages/vibestack/src/remote/machine.ts#L32-L37)*

### `MARKER`

*Returns `"vibestack-remote.json"`.*

Sets the marker (`MARKER`) to "vibestack-remote.json".

*Source: [machine.ts:69](../../../../../packages/vibestack/src/remote/machine.ts#L69)*

### `EXIT_UNAVAILABLE`

*Returns `75`.*

Sets the exit unavailable (`EXIT_UNAVAILABLE`) to 75.

*Source: [machine.ts:70](../../../../../packages/vibestack/src/remote/machine.ts#L70)*

### `home()`

Delegates to `os.homedir()`.

*Source: [machine.ts:72](../../../../../packages/vibestack/src/remote/machine.ts#L72)*

### `configDir()`

Builds a temporary path alongside the destination.

*Source: [machine.ts:73](../../../../../packages/vibestack/src/remote/machine.ts#L73)*

### `cacheDir()`

Builds a temporary path alongside the destination.

*Source: [machine.ts:74](../../../../../packages/vibestack/src/remote/machine.ts#L74)*

### `controlDir()`

Short on purpose: unix socket paths are limited to ~104 bytes.

Builds a temporary path alongside the destination.

*Source: [machine.ts:76](../../../../../packages/vibestack/src/remote/machine.ts#L76)*

### `machineConfigFile()`

Builds a temporary path alongside the destination.

*Source: [machine.ts:77](../../../../../packages/vibestack/src/remote/machine.ts#L77)*

### `ensureDir(dir, mode?)`

*Takes `dir` (text) and optional `mode` (number); returns text.*

Creates directory `dir`, then returns the directory.

*Source: [machine.ts:79–82](../../../../../packages/vibestack/src/remote/machine.ts#L79-L82)*

### `digest(value, length?)`

*Takes `value` (text or `Buffer`) and optional `length` (number).*

Delegates to `createHash("sha256").update(value).digest("hex").slice(0, length)`.

*Source: [machine.ts:84](../../../../../packages/vibestack/src/remote/machine.ts#L84)*

### `slug(value)`

*Takes `value` (text); returns text.*

Returns value.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[-.]+|-+$/g, "").slice(0, 60) || "repo.

*Source: [machine.ts:86](../../../../../packages/vibestack/src/remote/machine.ts#L86)*

### `normalizeOrigin(url)`

github.com/owner/name, without credentials or .git, for keys and seeding.

*Takes `url` (text); returns `{ key: string; https: string | null; }` or none.*

- Calls `url.match(/^(?:ssh:\/\/)?[^@/]+@([^:/]+)[:/](.+?)(?:\.git)?\/?$/)`.
- Calls `url.match(/^https?:\/\/(?:[^@/]+@)?([^/]+)\/(.+?)(?:\.git)?\/?$/)`.
- Sets the match to the HTTP (falling back to the ssh).
- Returns nothing (`null`) if the match is missing.
- Sets `[, host, repoPath]` to the match.
- Returns an object containing `key`, `host`, `repoPath`, `https`, and `host`.

*Source: [machine.ts:89–96](../../../../../packages/vibestack/src/remote/machine.ts#L89-L96)*

### `findWorktree(cwd)`

*Takes `cwd` (text); returns `Worktree` or none.*

- Sets the out to nothing (`undefined`).
- Tries to updates the out to `execFileSync("git", ["rev-parse", "--path-format=absolute",…`; if that fails, returns nothing (`null`).
- Splits `out.trim()` on "\n".
- Calls `originOf(commonDir)` (remote.origin.url from the repository's config file, without spawning git.).
- Sets the normalized to `normalizeOrigin(origin)` when the origin exists, otherwise nothing (`null`).
- Sets the repository key to `normalized ? `${slug(normalized.key.split("/").slice(1).join("-"))}-${digest(normal…`.
- Returns an object containing `path`, `gitDir`, and `repoKey`.

*Source: [machine.ts:98–114](../../../../../packages/vibestack/src/remote/machine.ts#L98-L114)*

### `originOf(commonDir)`

remote.origin.url from the repository's config file, without spawning git.

*Takes `commonDir` (text); returns text or none.*

- Sets the config to nothing (`undefined`).
- Tries to updates the config to `fs.readFileSync(path.join(commonDir, "config"), "utf8")`; if that fails, returns nothing (`null`).
- Finds the entry in `config.split(/^\s*\[/m)` where `/^remote\s+"origin"\s*\]/.test(block)`.
- Returns `section?.match(/^\s*url\s*=\s*(.+?)\s*$/m)?.[1]` (falling back to nothing (`null`)).

*Source: [machine.ts:117–122](../../../../../packages/vibestack/src/remote/machine.ts#L117-L122)*

### `readMarker(worktree)`

*Takes `worktree` (`Pick<Worktree, "commonDir">`); returns `RepoMarker` or none.*

- Builds a temporary path alongside the destination.
- Returns nothing (`null`) if `!fs.existsSync(file)`.
- Parses `fs.readFileSync(file, "utf8") || "{}"` as JSON.
- Returns an empty object if the raw is not an object or the raw is not set.
- Sets the marker to the raw.
- Returns `{ ...(typeof marker.provider === "string" ? { provider: marker.provider } : {}), ...(type…`.

*Source: [machine.ts:124–135](../../../../../packages/vibestack/src/remote/machine.ts#L124-L135)*

### `writeMarker(worktree, marker)`

*Takes `worktree` (`Pick<Worktree, "commonDir">`) and `marker` (`RepoMarker` or none).*

- Builds a temporary path alongside the destination.
- When the marker is not set:
  - Calls `fs.rmSync(file, { force: true })`.
- Otherwise:
  - Writes file `file`.

*Source: [machine.ts:137–141](../../../../../packages/vibestack/src/remote/machine.ts#L137-L141)*

### `readProject(root)`

vibestack.json#remote, or package.json#vibestack.remote, read leniently.

*Takes `root` (text); returns `RemoteProject` or none.*

- Walks through each entry (`file` and `pick`) in `[["vibestack.json", (v: Record<string, unknown>) => v.remot…`:
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(full)`:
    - Tries the following:
      - Calls `pick(JSON.parse(fs.readFileSync(full, "utf8")) as Record<string, unknown>)`.
      - If the value is present, delegates to `parseRemoteProject(value, `${file}: remote`, "lenient")`.
      If `error (error)` occurs:
        - Throws an error.
- Returns nothing (`null`).

*Source: [machine.ts:144–156](../../../../../packages/vibestack/src/remote/machine.ts#L144-L156)*

### `readProjectLayers(worktree, defaultProvision?)`

*Takes `worktree` (`Pick<Worktree, "path"` or `"commonDir">`) and optional `defaultProvision` (function returning list of text); returns list of `RemoteProject`.*

Delegates to `resolveProjectLayers(worktree.path, readMarker(worktree)?.project, readProject(worktree…`.

*Source: [machine.ts:158–163](../../../../../packages/vibestack/src/remote/machine.ts#L158-L163)*

### `DEFAULT_MACHINE`

| Key | Value |
| :--- | :--- |
| `defaultProvider` | "" |
| `providers` | {} |
| `homeFiles` | [TURBO_CACHE] |
| `onUnavailable` | "fail" |

*Source: [machine.ts:166–171](../../../../../packages/vibestack/src/remote/machine.ts#L166-L171)*

### `loadMachine()`

*Returns `MachineConfig`.*

Calls `machineConfigFile()`, if `!fs.existsSync(file)`, delegates to `structuredClone(DEFAULT_MACHINE)`, parses `fs.readFileSync(file, "utf8")` as JSON, and returns `{ defaultProvider: typeof raw.defaultProvider === "string" ? raw.defaultProvider : "", pr…`.

*Source: [machine.ts:173–184](../../../../../packages/vibestack/src/remote/machine.ts#L173-L184)*

### `sharedCacheOf(raw, source)`

The machine's grant for sharing spec results between boxes. Absent means the default; anything but `{ "spec": "rw" | "r" | "off" }` is an error naming the file, never a grant: a mistyped "off" must not publish.

*Takes `raw` and `source` (text); returns `Pick<MachineConfig, "sharedCache">`.*

```mermaid
flowchart TD
    s1(["sharedCacheOf"])
    s2{"the raw is missing?"}
    s1 --> s2
    s3["Return {}"]
    s2 -- "Yes" --> s3
    s4["Set is object"]
    s2 --> s4
    s5["Set spec"]
    s4 --> s5
    s6{"the spec is missing?"}
    s5 --> s6
    s7["Return {}"]
    s6 -- "Yes" --> s7
    s8{"the spec is not rw and the spec is not r an…?"}
    s6 --> s8
    s9["Fail: an error"]
    s8 -- "Yes" --> s9
    s10(["Return { sharedCache: { spec } }"])
    s8 --> s10
```

- Returns an empty object if the raw is missing.
- Sets the is object to whether the raw is an object and the raw is set and the raw is not an array.
- Sets the spec to `isObject && Object.keys(raw).every((key) => key === "spec") ? (raw as { spec?: unkn…`.
- Returns an empty object if the spec is missing.
- Throws an error if the spec is not "rw" and the spec is not "r" and the spec is not "off".
- Returns `{ sharedCache: { spec } }`.

*Source: [machine.ts:190–197](../../../../../packages/vibestack/src/remote/machine.ts#L190-L197)*

### `boxHomeFiles(machine, homeDir?)`

The machine's home files as a box receives them, [name, contents]. A turbo-cache.json with a `boxToken` travels as its `apiUrl` and `boxToken` alone, so the write token never reaches a box; one that does not parse is not sent.

*Takes `machine` (`Pick<MachineConfig, "homeFiles">`) and optional `homeDir`; returns list of `[string, Buffer]`.*

Resolves path from `homeDir`, then delegates to `machine.homeFiles.flatMap((file): [string, Buffer][] => { const normalized = file.repla…`.

*Source: [machine.ts:203–218](../../../../../packages/vibestack/src/remote/machine.ts#L203-L218)*

### `packRemote(machine, homeDir?)`

The shared spec-result store a run's box may use: this machine's Turbo cache with its box token, as sharedCache.spec allows.

*Takes `machine` (`Pick<MachineConfig, "sharedCache">`) and optional `homeDir`; returns `PackRemote` or none.*

- Sets the cache to nothing (`undefined`).
- Tries to updates the cache to `JSON.parse(fs.readFileSync(path.join(homeDir, TURBO_CACHE),…`; if that fails, returns nothing (`null`).
- Sets `{ apiUrl, boxToken }` to `cache as Record<string, unknown>` when the cache is an object and the cache is set, otherwise an empty object.
- Sets the mode to machine.sharedCache?.spec ?? "rw.
- Returns whether the API URL is a string and the box token is a string and the mode is not `"off" ? { apiUrl, …`.

*Source: [machine.ts:221–227](../../../../../packages/vibestack/src/remote/machine.ts#L221-L227)*

### `saveMachine(config)`

*Takes `config` (`MachineConfig`).*

Calls `ensureDir(configDir())`, then calls `writeAtomically(machineConfigFile(), JSON.stringify(config, null, 2) + "\n", { mode: 0o…`.

*Source: [machine.ts:229–232](../../../../../packages/vibestack/src/remote/machine.ts#L229-L232)*

### `stateFile(kind, key)`

Per-worktree local state that is a cache only: safe to lose.

*Takes `kind` (text) and `key` (text); returns text.*

Builds a temporary path alongside the destination.

*Source: [machine.ts:235–237](../../../../../packages/vibestack/src/remote/machine.ts#L235-L237)*

### `readState(kind, key)`

*Takes `kind` (text) and `key` (text); returns `T` or none.*

- Tries to parses `fs.readFileSync(path.join(cacheDir(), kind, `${key}.json`),…` as JSON; if that fails, returns nothing (`null`).

*Source: [machine.ts:239–241](../../../../../packages/vibestack/src/remote/machine.ts#L239-L241)*

### `writeState(kind, key, value)`

*Takes `kind` (text), `key` (text), and `value`.*

Calls `writeAtomically(stateFile(kind, key), JSON.stringify(value) + "\n", { mode: 0o600 })`.

*Source: [machine.ts:243–245](../../../../../packages/vibestack/src/remote/machine.ts#L243-L245)*

### `withLocalLock(name, body)`

A per-machine lock for slow provider steps (creating or resuming a sandbox).

*Takes `name` (text) and `body` (function returning `T` or async `T`); asynchronously returns `T`.*

Delegates to `withLock(path.join(cacheDir(), "locks", name), body, 15 * 60_000)`.

*Source: [machine.ts:248](../../../../../packages/vibestack/src/remote/machine.ts#L248)*

### `realBinary(tool)`

The real binary for a shimmed tool: the next one on PATH after the shim's directory.

*Takes `tool` (text); returns text or none.*

```mermaid
flowchart TD
    s1(["realBinary"])
    s2["Set shim directory"]
    s1 --> s2
    s3["Set resolved shim directory"]
    s2 --> s3
    s4["Set real shim directory"]
    s3 --> s4
    s5{"the shim directory exists?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["For each dir in (process.env.PATH ?? ).split(…"]
    s5 --> s7
    s8(["Return null"])
    s7 --> s8
```

- Sets the shim directory to the process's environment vibestack shim directory.
- Sets the resolved shim directory to `path.resolve(shimDir)` when the shim directory exists, otherwise nothing (`null`).
- Sets the real shim directory to nothing (`null`).
- When the shim directory exists:
  - Tries to updates the real shim directory to `fs.realpathSync(shimDir)`; if that fails, clears the real shim directory.
- Walks through each directory in `(process.env.PATH ?? "").split(path.delimiter)`:
  - When the directory exists or the resolved shim directory exists and `path.resolve(dir)` is the resolved shim directory:
    - Builds a temporary path alongside the destination.
    - Tries the following:
      - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
      - Calls `fs.realpathSync(candidate)`.
      - If the real shim directory exists and the real is the real shim directory or the real starts with realShimDir + path.sep, skips to the next iteration.
      - Returns the candidate.
      On failure: handles it with ``.
- Returns nothing (`null`).

*Source: [machine.ts:251–269](../../../../../packages/vibestack/src/remote/machine.ts#L251-L269)*

### `REMOTE_OFF_PATH`

A directory that does not exist, first on PATH where remote runs are off: task runners that drop other variables pass PATH on.

*Returns `"/vibestack-remote-off"`.*

Sets the remote off path (`REMOTE_OFF_PATH`) to "/vibestack-remote-off".

*Source: [machine.ts:272](../../../../../packages/vibestack/src/remote/machine.ts#L272)*

### `remoteOff(env?)`

Whether this process runs its commands here: `VIBESTACK_REMOTE=off`, on the box, or below a command that ran here and a task runner that dropped the variable.

*Takes optional `env` (`NodeJS.ProcessEnv`); returns yes/no flag.*

Returns whether `Boolean(env.VIBESTACK_REMOTE_SIDE)` or `(env.VIBESTACK_REMOTE` is `undefined ? (env.PATH ?? …`.

*Source: [machine.ts:275–278](../../../../../packages/vibestack/src/remote/machine.ts#L275-L278)*

### `runLocal(argv, cwd)`

*Takes `argv` (list of text) and `cwd` (text); asynchronously returns number.*

Sets the binary to `realBinary(argv[0]!)` (falling back to `argv[0]!`), sets the path (`PATH`) to `(process.env.PATH ?? "").split(path.delimiter).includes(REMOTE_OFF_PATH) ? process.…`, and returns `new Promise((resolve) => { const child = spawn(binary, argv.slice(1), { cwd, stdio: "inhe…`.

*Source: [machine.ts:280–295](../../../../../packages/vibestack/src/remote/machine.ts#L280-L295)*
