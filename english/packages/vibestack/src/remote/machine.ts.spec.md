# Module Specification: `machine.ts`

- **Source:** `packages/vibestack/src/remote/machine.ts` (TypeScript, rev `81c05ea18f72`)
- **Coverage:** 40 explained · 0 partial · 0 opaque (40 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Worktree` | readonly `path: string`, readonly `gitDir: string`, readonly `commonDir: string`, readonly `repoKey: string`, readonly `key: string`, readonly `origin: string \| null` | `machine.ts:L15-L26` |
| export interface | `PoolBox` | `name: string`, `host: string`, `user?: string`, `port?: number`, `identityFile?: string`, `knownHostsFile?: string` | `machine.ts:L28` |
| export type | `BoatType` | "small" \| "default" \| "large" \| "xlarge" | `machine.ts:L29` |
| export type | `SpecSharing` | PackRemote["mode"] \| "off" — *Intent: What boxes may do with the shared store of spec results: publish and import, import only, or neither.* | `machine.ts:L31` |
| export type | `ProviderConfig` | \| { kind: "ssh"; boxes: PoolBox[] } \| { kind: "boat"; idleMinutes?: number; /** Hours a vibestack sandbox may stay stop… | `machine.ts:L38-L48` |
| export interface | `MachineConfig` | `defaultProvider: string`, `providers: Record<string, ProviderConfig>`, `homeFiles: string[]`, `onUnavailable: "fail" \| "local"`, `sharedCache?: { spec: SpecSharing }` | `machine.ts:L50-L59` |
| export interface | `RepoMarker` | `provider?: string`, `box?: string`, `project?: RemoteProject` — *Intent: The per-repository opt-in, in the git common dir so every worktree (and branch) sees it.* | `machine.ts:L62-L67` |

## Behaviors

### `BOAT_TYPES` (exported value)

- **Contract (declared/inferred):** Returns `readonly { type: BoatType; memoryGb: number; cpus: number; rate?: number; }[]`

**Execution sequence:**
1. Sets `BOAT_TYPES` to `[ { type: "small", memoryGb: 4, cpus: 2, rate: 0.5 }, { type: "default", memoryGb: …`.

<details>
<summary>Details & Provenance (`machine.ts:L32-L37`, status: explained)</summary>

- Raw return type: `readonly { type: BoatType; memoryGb: number; cpus: number; rate?: number; }[]`
- Source span: `packages/vibestack/src/remote/machine.ts:32-37` (offsets `1474..1789`, hash `5c3c112d61ff`)

</details>

### `MARKER` (exported value)

- **Contract (declared/inferred):** Returns `"vibestack-remote.json"`

**Execution sequence:**
1. Sets `MARKER` to `"vibestack-remote.json"`.

<details>
<summary>Details & Provenance (`machine.ts:L69`, status: explained)</summary>

- Raw return type: `"vibestack-remote.json"`
- Source span: `packages/vibestack/src/remote/machine.ts:69-69` (offsets `2960..3006`, hash `4848ab9fdaa1`)

</details>

### `EXIT_UNAVAILABLE` (exported value)

- **Contract (declared/inferred):** Returns `75`

**Execution sequence:**
1. Sets `EXIT_UNAVAILABLE` to `75`.

<details>
<summary>Details & Provenance (`machine.ts:L70`, status: explained)</summary>

- Raw return type: `75`
- Source span: `packages/vibestack/src/remote/machine.ts:70-70` (offsets `3007..3042`, hash `28f7688fc48e`)

</details>

### `home` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `os.homedir()`.

<details>
<summary>Details & Provenance (`machine.ts:L72`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/machine.ts:72-72` (offsets `3044..3076`, hash `e477ace7b057`)

</details>

### `configDir` (exported function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(process.env.XDG_CONFIG_HOME || path.join(home(), ".config"), "vibestack")`.

<details>
<summary>Details & Provenance (`machine.ts:L73`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/machine.ts:73-73` (offsets `3077..3192`, hash `ca77c504044e`)

</details>

### `cacheDir` (exported function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(process.env.XDG_CACHE_HOME || path.join(home(), ".cache"), "vibestack", "remo…`.

<details>
<summary>Details & Provenance (`machine.ts:L74`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/machine.ts:74-74` (offsets `3193..3315`, hash `8bf137a7f745`)

</details>

### `controlDir` (exported function)

- **Author intent (jsdoc):** Short on purpose: unix socket paths are limited to ~104 bytes.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(home(), ".cache", "vibestack", "cm")`.

<details>
<summary>Details & Provenance (`machine.ts:L76`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/machine.ts:76-76` (offsets `3386..3465`, hash `2829081f1ebe`)

</details>

### `machineConfigFile` (exported function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(configDir(), "remote.json")`.

<details>
<summary>Details & Provenance (`machine.ts:L77`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/machine.ts:77-77` (offsets `3466..3543`, hash `0fe1e698091c`)

</details>

### `ensureDir` (exported function)

- **Inputs:** `dir: string`, `mode: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Calls `fs.mkdirSync(dir, { recursive: true, mode })`.
2. Returns `dir`.

<details>
<summary>Details & Provenance (`machine.ts:L79-L82`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/machine.ts:79-82` (offsets `3545..3671`, hash `e1cf7f998005`)

</details>

### `digest` (exported function)

- **Inputs:** `value: string | Buffer`, `length: number`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `createHash("sha256").update(value).digest("hex").slice(0, length)`.

<details>
<summary>Details & Provenance (`machine.ts:L84`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/remote/machine.ts:84-84` (offsets `3673..3802`, hash `136ea4000241`)

</details>

### `slug` (function)

- **Inputs:** `value: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `value.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[-.]+|-+$/g, "").slice(0, 60) || "repo"`.

<details>
<summary>Details & Provenance (`machine.ts:L86`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/machine.ts:86-86` (offsets `3804..3926`, hash `2376b5d462c6`)

</details>

### `normalizeOrigin` (exported function)

- **Author intent (jsdoc):** github.com/owner/name, without credentials or .git, for keys and seeding.
- **Inputs:** `url: string`
- **Contract (declared/inferred):** Returns `{ key: string; https: string | null; } | null`

**Execution sequence:**
1. Stores as `ssh`: Calls `url.match(/^(?:ssh:\/\/)?[^@/]+@([^:/]+)[:/](.+?)(?:\.git)?\/?$/)`.
2. Stores as `http`: Calls `url.match(/^https?:\/\/(?:[^@/]+@)?([^/]+)\/(.+?)(?:\.git)?\/?$/)`.
3. Sets `match` to `http ?? ssh`.
4. **If** `!match`:
   1. Returns `null`.
5. Sets `[, host, repoPath]` to `match`.
6. Returns `{ key: `${host}/${repoPath}`, https: `https://${host}/${repoPath}` }`.

<details>
<summary>Details & Provenance (`machine.ts:L89-L96`, status: explained)</summary>

- Raw return type: `{ key: string; https: string | null; } | null`
- Source span: `packages/vibestack/src/remote/machine.ts:89-96` (offsets `4009..4476`, hash `05cb64d9278e`)

</details>

### `findWorktree` (exported function)

- **Inputs:** `cwd: string`
- **Contract (declared/inferred):** Returns `Worktree | null`

**Execution sequence:**
1. Sets `out` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: out = execFileSync("git", ["rev-parse", "--path-format=absolute",….
   **On failure** (`any exception`):
      1. Returns `null`.
3. Stores as `[root, gitDir, commonDir]`: Calls `out.trim().split("\n")`.
4. Stores as `origin`: Calls `originOf(commonDir)`. *(callee intent: remote.origin.url from the repository's config file, without spawning git.)*
5. Sets `normalized` to `origin ? normalizeOrigin(origin) : null`.
6. Sets `repoKey` to `normalized ? `${slug(normalized.key.split("/").slice(1).join("-"))}-${digest(normal…`.
7. Returns `{ path: root, gitDir, commonDir, repoKey, key: `${slug(path.basename(root))}-${digest(`${…`.

<details>
<summary>Details & Provenance (`machine.ts:L98-L114`, status: explained)</summary>

- Raw return type: `Worktree | null`
- Source span: `packages/vibestack/src/remote/machine.ts:98-114` (offsets `4478..5332`, hash `44d11ff8b24f`)

</details>

### `originOf` (exported function)

- **Author intent (jsdoc):** remote.origin.url from the repository's config file, without spawning git.
- **Inputs:** `commonDir: string`
- **Contract (declared/inferred):** Returns `string | null`

**Execution sequence:**
1. Sets `config` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: config = fs.readFileSync(path.join(commonDir, "config"), "utf8").
   **On failure** (`any exception`):
      1. Returns `null`.
3. Stores as `section`: Calls `config.split(/^\s*\[/m).find((block) => /^remote\s+"origin"\s*\]/.test(block))`.
4. Returns `section?.match(/^\s*url\s*=\s*(.+?)\s*$/m)?.[1] ?? null`.

<details>
<summary>Details & Provenance (`machine.ts:L117-L122`, status: explained)</summary>

- Raw return type: `string | null`
- Source span: `packages/vibestack/src/remote/machine.ts:117-122` (offsets `5416..5763`, hash `4b297d9d4d38`)

</details>

### `readMarker` (exported function)

- **Inputs:** `worktree: Pick<Worktree, "commonDir">`
- **Contract (declared/inferred):** Returns `RepoMarker | null`

**Execution sequence:**
1. Stores as `file`: Calls `path.join(worktree.commonDir, MARKER)`.
2. **If** `!fs.existsSync(file)`:
   1. Returns `null`.
3. Stores as `raw`: Calls `JSON.parse(fs.readFileSync(file, "utf8") || "{}")`.
4. **If** `typeof raw !== "object" || raw === null`:
   1. Returns `{}`.
5. Sets `marker` to `raw`.
6. Returns `{ ...(typeof marker.provider === "string" ? { provider: marker.provider } : {}), ...(type…`.

<details>
<summary>Details & Provenance (`machine.ts:L124-L135`, status: explained)</summary>

- Raw return type: `RepoMarker | null`
- Source span: `packages/vibestack/src/remote/machine.ts:124-135` (offsets `5765..6423`, hash `13fd08304328`)

</details>

### `writeMarker` (exported function)

- **Inputs:** `worktree: Pick<Worktree, "commonDir">`, `marker: RepoMarker | null`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `file`: Calls `path.join(worktree.commonDir, MARKER)`.
2. **If** `marker === null`:
   1. Calls `fs.rmSync(file, { force: true })`.
   **Otherwise:**
      1. Calls `fs.writeFileSync(file, JSON.stringify(marker, null, 2) + "\n")`.

<details>
<summary>Details & Provenance (`machine.ts:L137-L141`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/machine.ts:137-141` (offsets `6425..6704`, hash `62c93951af21`)

</details>

### `readProject` (exported function)

- **Author intent (jsdoc):** vibestack.json#remote, or package.json#vibestack.remote, read leniently.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `RemoteProject | null`

**Execution sequence:**
1. **Loops (for-of)** over `const [file, pick] of [["vibestack.json", (v: Record<string, unknown>) …`:
   1. Stores as `full`: Calls `path.join(root, file)`.
   2. **If** `!fs.existsSync(full)`:
      1. **[Opaque expression]** `continue;` (`machine.ts:L147`).
   3. **Runs protected scope** with failure handling:
      1. Stores as `value`: Calls `pick(JSON.parse(fs.readFileSync(full, "utf8")) as Record<string, unknown>)`.
      2. **If** `value !== undefined`:
         1. Returns result of: Calls `parseRemoteProject(value, `${file}: remote`, "lenient")`.
      **On failure** (`error (error)`):
         1. **Throws** `new Error(`${full}: ${(error as Error).message}`, { cause: error })`.
2. Returns `null`.

<details>
<summary>Details & Provenance (`machine.ts:L144-L156`, status: explained)</summary>

- Raw return type: `RemoteProject | null`
- Source span: `packages/vibestack/src/remote/machine.ts:144-156` (offsets `6786..7478`, hash `1d8d73455de6`)

</details>

### `readProjectLayers` (exported function)

- **Inputs:** `worktree: Pick<Worktree, "path" | "commonDir">`, `defaultProvision?: (root: string) => readonly string[]`
- **Contract (declared/inferred):** Returns `RemoteProject[]`

**Execution sequence:**
1. Returns result of: Calls `resolveProjectLayers(worktree.path, readMarker(worktree)?.project, readProject(worktree…`.

<details>
<summary>Details & Provenance (`machine.ts:L158-L163`, status: explained)</summary>

- Raw return type: `RemoteProject[]`
- Source span: `packages/vibestack/src/remote/machine.ts:158-163` (offsets `7480..7768`, hash `37ca4dc73c0b`)

</details>

### `loadMachine` (exported function)

- **Contract (declared/inferred):** Returns `MachineConfig`

**Execution sequence:**
1. Stores as `file`: Calls `machineConfigFile()`.
2. **If** `!fs.existsSync(file)`:
   1. Returns result of: Calls `structuredClone(DEFAULT_MACHINE)`.
3. Stores as `raw`: Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
4. Returns `{ defaultProvider: typeof raw.defaultProvider === "string" ? raw.defaultProvider : "", pr…`.

<details>
<summary>Details & Provenance (`machine.ts:L173-L184`, status: explained)</summary>

- Raw return type: `MachineConfig`
- Source span: `packages/vibestack/src/remote/machine.ts:173-184` (offsets `7966..8598`, hash `a2f1c820cf5d`)

</details>

### `sharedCacheOf` (exported function)

- **Author intent (jsdoc):** The machine's grant for sharing spec results between boxes. Absent means the default; anything but `{ "spec": "rw" | "r" | "off" }` is an error naming the file, never a grant: a mistyped "off" must not publish.
- **Inputs:** `raw: unknown`, `source: string`
- **Contract (declared/inferred):** Returns `Pick<MachineConfig, "sharedCache">`

**Execution sequence:**
1. **If** `raw === undefined`:
   1. Returns `{}`.
2. Sets `isObject` to `typeof raw === "object" && raw !== null && !Array.isArray(raw)`.
3. Sets `spec` to `isObject && Object.keys(raw).every((key) => key === "spec") ? (raw as { spec?: unkn…`.
4. **If** `spec === undefined`:
   1. Returns `{}`.
5. **If** `spec !== "rw" && spec !== "r" && spec !== "off"`:
   1. **Throws** `new Error(`${source}: sharedCache must be { "spec": "rw" | "r" | "off" }, not $…`.
6. Returns `{ sharedCache: { spec } }`.

<details>
<summary>Details & Provenance (`machine.ts:L190-L197`, status: explained)</summary>

- Raw return type: `Pick<MachineConfig, "sharedCache">`
- Source span: `packages/vibestack/src/remote/machine.ts:190-197` (offsets `8825..9408`, hash `b040774691c3`)

</details>

### `boxHomeFiles` (exported function)

- **Author intent (jsdoc):** The machine's home files as a box receives them, [name, contents]. A turbo-cache.json with a `boxToken` travels as its `apiUrl` and `boxToken` alone, so the write token never reaches a box; one that does not parse is not sent.
- **Inputs:** `machine: Pick<MachineConfig, "homeFiles">`, `homeDir: any`
- **Contract (declared/inferred):** Returns `[string, Buffer][]`

**Execution sequence:**
1. Stores as `resolvedHome`: Calls `path.resolve(homeDir)`.
2. Returns result of: Calls `machine.homeFiles.flatMap((file): [string, Buffer][] => { const normalized = file.repla…`.

<details>
<summary>Details & Provenance (`machine.ts:L203-L218`, status: explained)</summary>

- Raw return type: `[string, Buffer][]`
- Source span: `packages/vibestack/src/remote/machine.ts:203-218` (offsets `9651..10638`, hash `7fa4b3319b93`)

</details>

### `packRemote` (exported function)

- **Author intent (jsdoc):** The shared spec-result store a run's box may use: this machine's Turbo cache with its box token, as sharedCache.spec allows.
- **Inputs:** `machine: Pick<MachineConfig, "sharedCache">`, `homeDir: any`
- **Contract (declared/inferred):** Returns `PackRemote | null`

**Execution sequence:**
1. Sets `cache` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: cache = JSON.parse(fs.readFileSync(path.join(homeDir, TURBO_CACHE),….
   **On failure** (`any exception`):
      1. Returns `null`.
3. Sets `{ apiUrl, boxToken }` to `typeof cache === "object" && cache !== null ? cache as Record<string, unknown> : {}`.
4. Sets `mode` to `machine.sharedCache?.spec ?? "rw"`.
5. Returns `typeof apiUrl === "string" && typeof boxToken === "string" && mode !== "off" ? { apiUrl, …`.

<details>
<summary>Details & Provenance (`machine.ts:L221-L227`, status: explained)</summary>

- Raw return type: `PackRemote | null`
- Source span: `packages/vibestack/src/remote/machine.ts:221-227` (offsets `10772..11313`, hash `a881fb0d3e48`)

</details>

### `saveMachine` (exported function)

- **Inputs:** `config: MachineConfig`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `ensureDir(configDir())`.
2. Calls `writeAtomically(machineConfigFile(), JSON.stringify(config, null, 2) + "\n", { mode: 0o…`.

<details>
<summary>Details & Provenance (`machine.ts:L229-L232`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/machine.ts:229-232` (offsets `11315..11492`, hash `71c274bfcf74`)

</details>

### `stateFile` (exported function)

- **Author intent (jsdoc):** Per-worktree local state that is a cache only: safe to lose.
- **Inputs:** `kind: string`, `key: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `path.join(ensureDir(path.join(cacheDir(), kind)), `${key}.json`)`.

<details>
<summary>Details & Provenance (`machine.ts:L235-L237`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/remote/machine.ts:235-237` (offsets `11562..11701`, hash `e18d80a1b695`)

</details>

### `readState` (exported function)

- **Inputs:** `kind: string`, `key: string`
- **Contract (declared/inferred):** Returns `T | null`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `JSON.parse(fs.readFileSync(path.join(cacheDir(), kind, `${key}.json`), "utf8"))`.
   **On failure** (`any exception`):
      1. Returns `null`.

<details>
<summary>Details & Provenance (`machine.ts:L239-L241`, status: explained)</summary>

- Raw return type: `T | null`
- Source span: `packages/vibestack/src/remote/machine.ts:239-241` (offsets `11703..11898`, hash `b76807b408ca`)

</details>

### `writeState` (exported function)

- **Inputs:** `kind: string`, `key: string`, `value: unknown`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `writeAtomically(stateFile(kind, key), JSON.stringify(value) + "\n", { mode: 0o600 })`.

<details>
<summary>Details & Provenance (`machine.ts:L243-L245`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/remote/machine.ts:243-245` (offsets `11900..12061`, hash `44c6e0d9a802`)

</details>

### `withLocalLock` (exported function)

- **Author intent (jsdoc):** A per-machine lock for slow provider steps (creating or resuming a sandbox).
- **Inputs:** `name: string`, `body: () => T | Promise<T>`
- **Contract (declared/inferred):** Returns `Promise<T>`

**Execution sequence:**
1. Returns result of: Calls `withLock(path.join(cacheDir(), "locks", name), body, 15 * 60_000)`.

<details>
<summary>Details & Provenance (`machine.ts:L248`, status: explained)</summary>

- Raw return type: `Promise<T>`
- Source span: `packages/vibestack/src/remote/machine.ts:248-248` (offsets `12147..12291`, hash `954726e09a91`)

</details>

### `realBinary` (function)

- **Author intent (jsdoc):** The real binary for a shimmed tool: the next one on PATH after the shim's directory.
- **Inputs:** `tool: string`
- **Contract (declared/inferred):** Returns `string | null`

**Execution sequence:**
1. Sets `shimDir` to `process.env.VIBESTACK_SHIM_DIR`.
2. Sets `resolvedShimDir` to `shimDir ? path.resolve(shimDir) : null`.
3. Sets `realShimDir` to `null`.
4. **If** `shimDir`:
   1. **Runs protected scope** with failure handling:
      1. Mutates state: realShimDir = fs.realpathSync(shimDir).
      **On failure** (`any exception`):
         1. Mutates state: realShimDir = null.
5. **Loops (for-of)** over `const dir of (process.env.PATH ?? "").split(path.delimiter)`:
   1. **If** `!dir || (resolvedShimDir && path.resolve(dir) === resolvedShimDir)`:
      1. **[Opaque expression]** `continue;` (`machine.ts:L259`).
   2. Stores as `candidate`: Calls `path.join(dir, tool)`.
   3. **Runs protected scope** with failure handling:
      1. Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
      2. Stores as `real`: Calls `fs.realpathSync(candidate)`.
      3. **If** `realShimDir && (real === realShimDir || real.startsWith(realShimDir + path.sep))`:
         1. **[Opaque expression]** `continue;` (`machine.ts:L264`).
      4. Returns `candidate`.
      **On failure** (`any exception`): handles via `undefined`.
6. Returns `null`.

<details>
<summary>Details & Provenance (`machine.ts:L251-L269`, status: explained)</summary>

- Raw return type: `string | null`
- Source span: `packages/vibestack/src/remote/machine.ts:251-269` (offsets `12385..13181`, hash `dd63ec884278`)

</details>

### `REMOTE_OFF_PATH` (exported value)

- **Author intent (jsdoc):** A directory that does not exist, first on PATH where remote runs are off: task runners that drop other variables pass PATH on.
- **Contract (declared/inferred):** Returns `"/vibestack-remote-off"`

**Execution sequence:**
1. Sets `REMOTE_OFF_PATH` to `"/vibestack-remote-off"`.

<details>
<summary>Details & Provenance (`machine.ts:L272`, status: explained)</summary>

- Raw return type: `"/vibestack-remote-off"`
- Source span: `packages/vibestack/src/remote/machine.ts:272-272` (offsets `13317..13372`, hash `77840e8fb555`)

</details>

### `remoteOff` (exported function)

- **Author intent (jsdoc):** Whether this process runs its commands here: `VIBESTACK_REMOTE=off`, on the box, or below a command that ran here and a task runner that dropped the variable.
- **Inputs:** `env: NodeJS.ProcessEnv`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `Boolean(env.VIBESTACK_REMOTE_SIDE) || (env.VIBESTACK_REMOTE === undefined ? (env.PATH ?? …`.

<details>
<summary>Details & Provenance (`machine.ts:L275-L278`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/remote/machine.ts:275-278` (offsets `13540..13820`, hash `6e00eeb9e21d`)

</details>

### `runLocal` (exported function)

- **Inputs:** `argv: readonly string[]`, `cwd: string`
- **Contract (declared/inferred):** Returns `Promise<number>`

**Execution sequence:**
1. Sets `binary` to `realBinary(argv[0]!) ?? argv[0]!`.
2. Sets `PATH` to `(process.env.PATH ?? "").split(path.delimiter).includes(REMOTE_OFF_PATH) ? process.…`.
3. Returns `new Promise((resolve) => { const child = spawn(binary, argv.slice(1), { cwd, stdio: "inhe…`.

<details>
<summary>Details & Provenance (`machine.ts:L280-L295`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/remote/machine.ts:280-295` (offsets `13822..14917`, hash `f0dcdbbaee55`)

</details>
