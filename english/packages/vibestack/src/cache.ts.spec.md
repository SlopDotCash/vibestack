# cache.ts

*Source: [packages/vibestack/src/cache.ts](../../../../packages/vibestack/src/cache.ts) · TypeScript · rev `1e7017ed7741`*

## Types & Contracts

- **`SharedCasInfo`** *(type)* — Dafny's files and their stamps, as installed now: read once for each check (`steady`), and on every call outside one. ({ casDir: string; fallbackMainCache?: string } | null) · [cache.ts:43](../../../../packages/vibestack/src/cache.ts#L43)
- **`Check`** *(type)* — { installation?: DafnyInstall | { at: string; files?: undefined }; programs: Map<string, Program | undefined>; evaluators: Map<string, Evaluator>; cacheDirs: M… · [cache.ts:44–65](../../../../packages/vibestack/src/cache.ts#L44-L65)
- **`PkgDigestEntry`** *(type)* — { sig: string; digest: string; at: number } · [cache.ts:226](../../../../packages/vibestack/src/cache.ts#L226)
- **`Isolated`** *(type)* — { dir: string; entry: string; script?: string } · [cache.ts:294](../../../../packages/vibestack/src/cache.ts#L294)
- **`Program`** *(type)* — { exe: string; unchanged: () => boolean; verifyIsolated?: () => boolean } & ({ id: string; isolated: Isolated } | { id: undefined; isolated?: never }) · [cache.ts:295](../../../../packages/vibestack/src/cache.ts#L295)
- **`ViewManifest`** *(interface)* — `id: string`, `expected: string[]`, `bytes: number`, `files: [string, string][]`, `links: [string, string][]` · [cache.ts:622–628](../../../../packages/vibestack/src/cache.ts#L622-L628)
- **`VersionUnsaid`** *(class)* — extends Error · [cache.ts:1347](../../../../packages/vibestack/src/cache.ts#L1347)
- **`Stage`** *(type)* — (typeof STAGES)[number] · [cache.ts:1506](../../../../packages/vibestack/src/cache.ts#L1506)
- **`Memory`** *(interface)* — The remembered results of one check: whether it may read them, and every entry it read or wrote. (`root: string`, `fresh: boolean`, `used: Set<string>`, `wrote?: boolean`, `actionSignal?: AbortSignal`, `actionProjection?: { version: string; encode: (value: unknown) => unknown }`, `captureReceipt?: (receipt: { name: string; bytes: Uint8Array }) => void`) · [cache.ts:1587–1596](../../../../packages/vibestack/src/cache.ts#L1587-L1596)
- **`Key`** *(type)* — What a key is made of, each part by its name. A part that cannot be known makes the entry one never reused. (Record<string, string | undefined>) · [cache.ts:1598](../../../../packages/vibestack/src/cache.ts#L1598)
- **`Why`** *(interface)* — How an entry was keyed, as `cache why` reads it: what it is for, when it was written, and each part as it was, or a long part by its digest. (`stage: Stage`, `subject: string`, `at: string`, `parts: Record<string, string>`) · [cache.ts:1600](../../../../packages/vibestack/src/cache.ts#L1600)
- **`Entry`** *(interface)* — An entry of `.spec-cache`, compressed, since a run of the simulator says megabytes: a line of JSON saying how it was keyed (`Why`), and the JSON of what it holds. (`name: string`, `file: string`, `reusable: boolean`, `evaluator?: Evaluator`, `why: Omit<Why, "at">`) · [cache.ts:1605](../../../../packages/vibestack/src/cache.ts#L1605)
- **`Changed`** *(interface)* — A part of a key that differs between two entries for one subject, by its path: a value inside a part that is JSON is told apart by its own path. (`part: string`, `before?: string`, `after?: string`) · [cache.ts:1999](../../../../packages/vibestack/src/cache.ts#L1999)
- **`Miss`** *(interface)* — An entry written for a subject that already had one: the result was produced again because these parts of its key changed. (`stage: Stage`, `subject: string`, `at: string`, `was: string`, `now: string`, `changed: Changed[]`) · [cache.ts:2001](../../../../packages/vibestack/src/cache.ts#L2001)

## Behavior

### `zstdFast(input)`

*Takes `input` (`string | Uint8Array`).*

Returns the result of `zstdCompressSync(input, ZSTD_FAST)`.

*Source: [cache.ts:35](../../../../packages/vibestack/src/cache.ts#L35)*

### `zstdDecompressBounded(input)`

*Takes `input` (`Buffer`).*

Returns the result of `zstdDecompressSync(input, { maxOutputLength: MAX_DECOMPRESS_BYTES })`.

*Source: [cache.ts:36](../../../../packages/vibestack/src/cache.ts#L36)*

### `gunzipBounded(input)`

*Takes `input` (`Buffer`).*

Returns the result of `gunzipSync(input, { maxOutputLength: MAX_DECOMPRESS_BYTES })`.

*Source: [cache.ts:37](../../../../packages/vibestack/src/cache.ts#L37)*

### `hashFileBytes(file)`

*Takes `file` (`string`).*

Returns the result of `createHash("sha256").update(fs.readFileSync(file)).digest("hex")`.

*Source: [cache.ts:38](../../../../packages/vibestack/src/cache.ts#L38)*

### `inSteadyCheck()`

*Returns `boolean`.*

Returns `!!checking.getStore()`.

*Source: [cache.ts:67](../../../../packages/vibestack/src/cache.ts#L67)*

### `USE_TOUCH_MS`

*Returns `number`.*

Sets `USE_TOUCH_MS` to `24 * 60 * 60 * 1000`.

*Source: [cache.ts:69](../../../../packages/vibestack/src/cache.ts#L69)*

### `pendingLimit(check)`

*Takes `check` (`Check`); returns `boolean`.*

Returns `check.pending.size + check.pendingDafny.size >= MAX_PENDING_ENTRIES || check.bytes + chec…`.

*Source: [cache.ts:75–77](../../../../packages/vibestack/src/cache.ts#L75-L77)*

### `includePrograms(check, scope?)`

*Takes `check` (`Check`) and optional `scope` (`"all" | "lsc"`).*

- **For each `[key, program]` in `check.programs`:**
  - If `!program?.id`, skips to the next iteration.
  - If `scope` is "all" or `key` starts with `"lsc\0"`, calls `check.verify.add(program)`.
- **If** `scope` is "all":
  - **For each `evaluator` in `check.evaluators.values()`:**
    - Calls `check.verify.add(evaluator)`.

*Source: [cache.ts:79–87](../../../../packages/vibestack/src/cache.ts#L79-L87)*

### `resetPending(check)`

*Takes `check` (`Check`).*

- Calls `check.pending.clear()`.
- Calls `check.pendingDafny.clear()`.
- Calls `check.verify.clear()`.
- Updates `check.dafnyBytes = 0`.
- Updates `check.dafnyNeedsAll = false`.
- Updates `check.bytes = 0`.

*Source: [cache.ts:89–96](../../../../packages/vibestack/src/cache.ts#L89-L96)*

### `verifyPrograms(check, scope)`

*Takes `check` (`Check`) and `scope` (`"none" | "lsc" | "all"`); returns `boolean`.*

- **If** `scope` is "all":
  - Calls `includePrograms(check, "all")`.
- **Otherwise:**
  - If `scope` is "lsc", calls `includePrograms(check, "lsc")`.
- Calls `[...check.verify].some((tool) => !tool.unchanged())` (as `replaced`).
- Returns `true` if `replaced` is missing or false and `check.changed` is missing or false.
- Updates `check.changed = true`.
- Calls `resetPending(check)`.
- Throws `InstallationChanged` if `replaced`.
- Returns `false`.

*Source: [cache.ts:98–107](../../../../packages/vibestack/src/cache.ts#L98-L107)*

### `publishChecked(check?)`

*Takes optional `check`.*

- Returns if `check` is missing or false.
- Returns if `!verifyPrograms(check, "none")` or `check.pending.size` is missing or false.
- **For each `[file, { root, bytes }]` in `check.pending`:**
  - Calls `writeCacheReceipt(root, file, bytes)`.
- Calls `check.pending.clear()`.
- Calls `check.verify.clear()`.
- Updates `check.bytes = 0`.
- Updates `check.lastPublished = performance.now()`.

*Source: [cache.ts:109–117](../../../../packages/vibestack/src/cache.ts#L109-L117)*

### `publishDafny(check, complete?)`

*Takes `check` (`Check`) and optional `complete` (`boolean`).*

- Sets `scope` to `"all"` when `complete` or `check.dafnyNeedsAll`, otherwise `"lsc"`.
- **If** `scope` is "all":
  - Returns if `!verifyPrograms(check, "all")`.
- **Otherwise:**
  - Sets `lscTools` to `[]`.
  - **For each `[key, program]` in `check.programs`:**
    - If `program?.id` and `key` starts with `"lsc\0"`, appends `program` to `lscTools`.
  - Calls `lscTools.some((tool) => !tool.unchanged())` (as `replaced`).
  - **If** `replaced` or `check.changed`:
    - Updates `check.changed = true`.
    - Calls `resetPending(check)`.
    - Throws `InstallationChanged` if `replaced`.
    - Returns.
- Sets `installed` to `check.installation`.
- **If** `installed` and `installed.files ? !installed.unchanged() : checking.exit(installation).at !== installed.at` or `(check.solverAt` is not `undefine…`:
  - Updates `check.changed = true`.
  - Calls `resetPending(check)`.
  - Throws `InstallationChanged`.
- **For each `[file, { root, bytes }]` in `check.pendingDafny`:**
  - Calls `writeCacheReceipt(root, file, bytes)`.
- Calls `check.pendingDafny.clear()`.
- Updates `check.dafnyBytes = 0`.
- Updates `check.dafnyNeedsAll = false`.

*Source: [cache.ts:119–147](../../../../packages/vibestack/src/cache.ts#L119-L147)*

### `certifyInstallation()`

- Calls `checking.getStore()` (as `check`).
- Returns if `check` is missing or false.
- Calls `publishDafny(check, true)`.
- Throws `InstallationChanged` if `check.changed`.
- **For each `[file, { root, bytes }]` in `check.pending`:**
  - Calls `writeCacheReceipt(root, file, bytes)`.
- Calls `resetPending(check)`.
- Updates `check.certified = true`.

*Source: [cache.ts:149–157](../../../../packages/vibestack/src/cache.ts#L149-L157)*

### `installation()`

*Returns `DafnyInstall | { at: string; files?: undefined; }`.*

Calls `checking.getStore()` (as `scope`), then returns `scope ? (scope.installation ??= readDafnyInstallation()) : readDafnyInstallation()`.

*Source: [cache.ts:159–162](../../../../packages/vibestack/src/cache.ts#L159-L162)*

### `steady(run)`

Run a check, which reads Dafny's installation once: its final certification checks that installation even after a wholly warm run.

*Takes `run` (`() => Promise<T>`).*

Returns the result of `withCheckMemo(() => { const check: Check = { programs: new Map(), evaluators: currentCh…`.

*Source: [cache.ts:164–191](../../../../packages/vibestack/src/cache.ts#L164-L191)*

### `withStableInstallation(attempt)`

*Takes `attempt` (`() => Promise<T>`); asynchronously returns `Promise<T>`.*

- **For let retries = 0; ; retries++:**
  - Tries to returns the result of `steady(attempt)` — Run a check, which reads Dafny's installation once: its final certification checks that installation even after a wholly warm run.; if that fails, throws `error` if `!(error instanceof InstallationChanged)` or `retries` is `2`.

*Source: [cache.ts:193–199](../../../../packages/vibestack/src/cache.ts#L193-L199)*

### `perCheck(read)`

*Takes `read` (`() => Promise<T>`); returns `() => Promise<T>`.*

- Sets `known` to `new WeakMap<Check, Promise<T>>()`.
- Calls `checking.getStore()` (as `scope`).
- If `scope` is missing or false, returns the result of `read()`.
- Calls `known.get(scope)` (as `result`).
- If `result` is missing or false, saves `scope` in `known`.
- Returns `result`.

*Source: [cache.ts:201–210](../../../../packages/vibestack/src/cache.ts#L201-L210)*

### `toolScriptName(tool)`

*Takes `tool` (`keyof typeof TOOL_PACKAGES`); returns `"simulator" | "lsc-worker"`.*

Returns `tool === "quint" ? "simulator" : "lsc-worker"`.

*Source: [cache.ts:216](../../../../packages/vibestack/src/cache.ts#L216)*

### `toolScriptPath(tool)`

*Takes `tool` (`keyof typeof TOOL_PACKAGES`).*

Returns the result of `path.join(import.meta.dirname, `${toolScriptName(tool)}${ext}`)`.

*Source: [cache.ts:217](../../../../packages/vibestack/src/cache.ts#L217)*

### `isSkippedToolFile(pkgName, entryName)`

*Takes `pkgName` (`string`) and `entryName` (`string`); returns `boolean`.*

Returns `/\.map$/i.test(entryName) || /\.md$/i.test(entryName) || SKIPPED_DOC_NAME.test(entryName)…`.

*Source: [cache.ts:219–223](../../../../packages/vibestack/src/cache.ts#L219-L223)*

### `pkgDigestsFile()`

Returns the result of `path.join(path.dirname(LASTING), "programs", ".pkg-digests.json")`.

*Source: [cache.ts:230](../../../../packages/vibestack/src/cache.ts#L230)*

### `loadPkgDigests()`

*Returns `Record<string, PkgDigestEntry>`.*

- Returns `pkgDigestsCache` if `pkgDigestsCache`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(pkgDigestsFile(), "utf8"))` (as `raw`).
  - **If** `raw` and `raw` is an object:
    - Sets `valid` to `{}`.
    - **For each `[k, v]` in `Object.entries(raw)`:**
      - If `v` and `v` is an object and `"sig" in v` and `"digest" in v` and `v.sig` is a string and `v.digest` is a string, updates `valid[k] = { sig: v.sig, digest: v.digest, at: "at" in v && typeof v.a…`.
    - Updates `pkgDigestsCache = valid`.
    - Returns `valid`.
  **On failure:** handles it with ``.
- Updates `pkgDigestsCache = {}`.
- Returns `pkgDigestsCache`.

*Source: [cache.ts:232–249](../../../../packages/vibestack/src/cache.ts#L232-L249)*

### `flushPkgDigests()`

- Returns if `pkgDigestsDirty` is missing or false or `pkgDigestsCache` is missing or false.
- Calls `pkgDigestsFile()` (as `file`).
- Sets `release` to `undefined`.
- **Tries the following:**
  - Calls `fs.mkdirSync(path.dirname(file), { recursive: true })`.
  - Updates `release = tryLock(`${file}.lock`)`.
  - Returns if `release` is a number.
  - Sets `disk` to `{}`.
  - **Tries the following:**
    - Calls `JSON.parse(fs.readFileSync(file, "utf8"))` (as `parsed`).
    - If `parsed` and `parsed` is an object, updates `disk = parsed as Record<string, PkgDigestEntry>`.
    **On failure:** handles it with ``.
  - Calls `Object.entries({ ...disk, ...pkgDigestsCache }) .sort(([, a], [, b]) => (b.at ?? 0) - (…` (as `merged`).
  - Calls `writeWhole(file, JSON.stringify(Object.fromEntries(merged)))`.
  - Updates `pkgDigestsDirty = false`.
  **On failure:** handles it with ``.
  **Always afterwards:** if `release` is a function, calls `release()`.

*Source: [cache.ts:251–272](../../../../packages/vibestack/src/cache.ts#L251-L272)*

### `cachedPkgDigest(dir, sig, compute)`

*Takes `dir` (`string`), `sig` (`string`), and `compute` (`() => string`); returns `string`.*

- Calls `loadPkgDigests()` (as `table`).
- Sets `known` to `table[dir]`.
- **If** `known` and `known.sig` is `sig`:
  - Updates `known.at = Date.now()`.
  - Returns `known.digest`.
- Calls `compute()` (as `digest`).
- Updates `table[dir] = { sig, digest, at: Date.now() }`.
- Updates `pkgDigestsDirty = true`.
- **If** `pkgDigestsHooked` is missing or false:
  - Updates `pkgDigestsHooked = true`.
  - Calls `process.once("exit", flushPkgDigests)`.
- Returns `digest`.

*Source: [cache.ts:274–289](../../../../packages/vibestack/src/cache.ts#L274-L289)*

### `packageName(name)`

*Takes `name` (`string`); returns `boolean`.*

Returns the result of `/^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/i.test(name)`.

*Source: [cache.ts:291](../../../../packages/vibestack/src/cache.ts#L291)*

### `nodeFlags()`

*Returns `string`.*

Returns the result of `JSON.stringify(NODE_FLAGS.map((name) => process.env[name] ?? ""))`.

*Source: [cache.ts:293](../../../../packages/vibestack/src/cache.ts#L293)*

### `isoIndexPath(index)`

*Takes `index` (`string`); returns `string`.*

Returns the result of `index.replace(/\.json\.zst$/, ".iso.zst")`.

*Source: [cache.ts:298](../../../../packages/vibestack/src/cache.ts#L298)*

### `viewManifestPath(view)`

*Takes `view` (`string`).*

Returns the result of `path.join(view, ".iso-manifest.zst")`.

*Source: [cache.ts:299](../../../../packages/vibestack/src/cache.ts#L299)*

### `leasesDir(cacheDir)`

*Takes `cacheDir` (`string`).*

Returns the result of `path.join(cacheDir, "programs", ".leases")`.

*Source: [cache.ts:300](../../../../packages/vibestack/src/cache.ts#L300)*

### `locksDir(cacheDir)`

*Takes `cacheDir` (`string`).*

Returns the result of `path.join(cacheDir, "programs", ".locks")`.

*Source: [cache.ts:301](../../../../packages/vibestack/src/cache.ts#L301)*

### `acquireViewLease(cacheDir, viewName)`

*Takes `cacheDir` (`string`) and `viewName` (`string`).*

- Calls `leasesDir(cacheDir)` (as `dir`).
- Calls `path.join(dir, `${viewName}.${process.pid}`)` (as `lease`).
- Returns if `activeLeases` already contains `lease`.
- Calls `acquireProgramLock(path.join(locksDir(cacheDir), "prune.lock"))` (as `release`).
- **Runs with guaranteed cleanup:**
  - Calls `fs.mkdirSync(dir, { recursive: true })`.
  - Calls `fs.writeFileSync(lease, "")`.
  - Calls `activeLeases.add(lease)`.
  - **If** `leaseExitHooked` is missing or false:
    - Updates `leaseExitHooked = true`.
    - Calls `process.once("exit", () => { for (const file of activeLeases) { try { fs.rmSync(file, {…`.
  **Always afterwards:** calls `release?.()`.

*Source: [cache.ts:305–326](../../../../packages/vibestack/src/cache.ts#L305-L326)*

### `writeOnceAtomic(target, bytes, expectedDigest)`

*Takes `target` (`string`), `bytes` (`Buffer`), and `expectedDigest` (`string`).*

- Sets `tmp` to ``${target}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.tmp``.
- **Runs with guaranteed cleanup:**
  - Calls `fs.writeFileSync(tmp, bytes)`.
  - **Tries the following:**
    - Calls `fs.linkSync(tmp, target)`.
    - Returns.
    **If `error (error)` occurs:**
      - Returns if `(error as NodeJS.ErrnoException).code` is "EEXIST" and `hashFileBytes(target)` is `expectedDigest`.
  **Always afterwards:** calls `fs.rmSync(tmp, { force: true })`.
- Calls `writeWhole(target, bytes)`.

*Source: [cache.ts:328–342](../../../../packages/vibestack/src/cache.ts#L328-L342)*

### `buildSourceDirs(graphDirs, isolatedRoot)`

*Takes `graphDirs` (`readonly string[]`) and `isolatedRoot` (`string`); returns `{ prefix: string; dst: any; }[]`.*

Returns the result of `graphDirs.map((dir, index) => ({ prefix: dir + path.sep, dst: path.join(isolatedRoot, "…`.

*Source: [cache.ts:344–349](../../../../packages/vibestack/src/cache.ts#L344-L349)*

### `verifyHardlinkCtimeOnly(file, prevDev, prevIno, prevSize, prevMtimeNs, ownerMode, sourceDirs)`

*Takes `file` (`string`), `prevDev` (`bigint`), `prevIno` (`bigint`), `prevSize` (`bigint`), `prevMtimeNs` (`bigint`), `ownerMode` (`bigint`), and `sourceDirs` (`readonly { prefix: string; dst: string }[]`).*

- Sets `realFile` to `undefined`.
- Sets `stat` to `undefined`.
- **Tries the following:**
  - Updates `stat = fs.statSync(file, { bigint: true })`.
  - Returns `undefined` if `!stat.isFile()` or `stat.nlink` is below `2n`.
  - Returns `undefined` if `stat.dev` is not `prevDev` or `stat.ino` is not `prevIno` or `stat.size` is not `prevSize` or `stat.mtimeNs` is not `prevMtimeNs` or `(stat.mode & 0o700n)` is not `ownerMode`.
  - Updates `realFile = fs.realpathSync(file)`.
  **On failure:**
    - Returns `undefined`.
- Finds the matching item in `sourceDirs` ((entry) => realFile.startsWith(entry.prefix)) (as `owner`).
- Returns `undefined` if `owner` is missing or false.
- Calls `path.join(owner.dst, realFile.slice(owner.prefix.length))` (as `copyPath`).
- **Tries the following:**
  - Calls `fs.statSync(copyPath, { bigint: true })` (as `copyStat`).
  - Returns `undefined` if `!copyStat.isFile()` or `ownerMode` is not `(copyStat.mode & 0o700n)`.
  - Returns `undefined` if `!fs.readFileSync(file).equals(fs.readFileSync(copyPath))`.
  - Calls `fs.statSync(file, { bigint: true })` (as `after`).
  - Returns `undefined` if `!after.isFile()` or `after.dev` is not `prevDev` or `after.ino` is not `prevIno` or `after.size` is not `prevSize` or `after.mtimeNs` is not `prevMtimeNs` or `(after.mod…`.
  - Returns `after`.
  **On failure:**
    - Returns `undefined`.

*Source: [cache.ts:351–379](../../../../packages/vibestack/src/cache.ts#L351-L379)*

### `verifyObservedFiles(observations, links, graph, isolatedRoot)`

*Takes `observations` (`Map<string, string>`), `links` (`Map<string, string>`), `graph` (`readonly { dir: string }[]`), and `isolatedRoot` (`string`); returns `boolean`.*

- Returns `true` if `sameFiles(observations, links)`.
- Returns `false` if `!sameFiles([], links)`.
- Calls `buildSourceDirs(graph.map((node) => node.dir), isolatedRoot)` (as `sourceDirs`).
- **For each `[file, expectedStamp]` in `observations`:**
  - Calls `fileStamp(file)` (as `current`).
  - If `current` is `expectedStamp`, skips to the next iteration.
  - Returns `false` if `expectedStamp` is missing or false or `current` is missing or false.
  - Calls `expectedStamp.split(":")` (as `prev`).
  - Calls `current.split(":")` (as `next`).
  - Returns `false` if `prev.length` is not `6` or `next.length` is not `6` or `prev[0]` is not `next[0]` or `prev[1]` is not `next[1]` or `prev[2]` is not `next[2]` or `prev[3]` is not `next[3]` or `prev[…`.
  - Calls `verifyHardlinkCtimeOnly(file, BigInt(prev[0]), BigInt(prev[1]), BigInt(prev[2]), BigInt…` (as `after`).
  - Returns `false` if `after` is missing or false.
  - Saves `file` in `observations`.
- Returns `true`.

*Source: [cache.ts:381–402](../../../../packages/vibestack/src/cache.ts#L381-L402)*

### `verifyParsedSourceFiles(parsedFiles, parsedLinks, sourceDirs)`

*Takes `parsedFiles` (`ParsedStamp[]`), `parsedLinks` (`readonly ParsedStamp[]`), and `sourceDirs` (`readonly { prefix: string; dst: string }[]`); returns `boolean`.*

- Returns `true` if `sameParsed(parsedFiles, true)` and `sameParsed(parsedLinks, false)`.
- Returns `false` if `!sameParsed(parsedLinks, false)`.
- **For let i = 0; i < parsedFiles.length; i++:**
  - Sets `entry` to `parsedFiles[i]`.
  - If `sameParsed([entry], true)`, skips to the next iteration.
  - Sets `[file, empty, dev, ino, size, mtimeNs, …` to `entry`.
  - Returns `false` if `empty`.
  - Calls `verifyHardlinkCtimeOnly(file, dev, ino, size, mtimeNs, ownerMode, sourceDirs)` (as `after`).
  - Returns `false` if `after` is missing or false.
  - Updates `parsedFiles[i] = [file, false, after.dev, after.ino, after.size, after.mtime…`.
- Returns `true`.

*Source: [cache.ts:404–421](../../../../packages/vibestack/src/cache.ts#L404-L421)*

### `sleepSync(ms)`

*Takes `ms` (`number`); returns `"ok" | "not-equal" | "timed-out"`.*

Returns the result of `Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)`.

*Source: [cache.ts:423](../../../../packages/vibestack/src/cache.ts#L423)*

### `acquireProgramLock(lockFile, view?)`

*Takes `lockFile` (`string`) and optional `view` (`string`); returns `(() => void) | undefined`.*

- Calls `fs.mkdirSync(path.dirname(lockFile), { recursive: true })`.
- Sets `deadline` to `Date.now() + 60_000`.
- Sets `delay` to `25`.
- **For true:**
  - Calls `tryLock(lockFile)` (as `held`).
  - Returns `held` if `held` is a function.
  - Returns `undefined` if `view ? fs.existsSync(view) : held` is `process.pid`.
  - Throws `InstallationChanged` if `Date.now()` is at least `deadline`.
  - Calls `sleepSync(delay)`.
  - Updates `delay = Math.min(200, delay * 2)`.

*Source: [cache.ts:424–436](../../../../packages/vibestack/src/cache.ts#L424-L436)*

### `virtualStore(dir)`

*Takes `dir` (`string`); returns `string | undefined`.*

- **For let at = dir; at !== path.dirname(at); at = path.dirname(at):**
  - Returns `at` if `path.basename(at)` is ".pnpm".
- Returns `undefined`.

*Source: [cache.ts:438–441](../../../../packages/vibestack/src/cache.ts#L438-L441)*

### `pnpmSearchPaths(from, store)`

*Takes `from` (`string`) and `store` (`string`); returns `string[]`.*

- Sets `paths` to `[]`.
- **For let dir = from; dir.startsWith(store + path.s…; dir = path.dirname(dir):**
  - If `path.basename(dir)` is not "node_modules", appends `path.join(dir, "node_modules")` to `paths`.
- Returns `paths`.

*Source: [cache.ts:443–449](../../../../packages/vibestack/src/cache.ts#L443-L449)*

### `shimNode(exe, text, observe)`

*Takes `exe` (`string`), `text` (`string`), and `observe` (`(file: string) => boolean`); returns `string | undefined`.*

- Sets `windows` to `process.platform === "win32"`.
- Sets `guard` to `'@IF EXIST "%~dp0\\node.exe" ('` when `windows`, otherwise `'if [ -x "$basedir/node" ]; then'`.
- Sets `adjacentCall` to `/^ "%~dp0\\node\.exe" /m` when `windows`, otherwise `/^ exec "\$basedir\/node" /m`.
- Sets `pathCall` to `/^ node /m` when `windows`, otherwise `/^ exec node /m`.
- Returns `undefined` if `!text.split(/\r?\n/).includes(guard)` or `!adjacentCall.test(text)` or `!pathCall.test(text)` or `/^ *(?:export |@SET "?)?PATH=/im.test(text)`.
- Sets `executable` to `(file: string) => { if (!observe(file)) return false; if (windows) return true; try…`.
- Calls `path.join(path.dirname(exe), windows ? "node.exe" : "node")` (as `adjacent`).
- Sets `chosen` to `adjacent` when `executable(adjacent)`, otherwise `undefined`.
- **If** `chosen` is missing or false:
  - Returns `undefined` if `windows`.
  - **For each `dir` in `(process.env.PATH ?? "").split(path.delimiter)`:**
    - Returns `undefined` if `!path.isAbsolute(dir)`.
    - Calls `path.join(dir, "node")` (as `candidate`).
    - **If** `executable(candidate)`:
      - Updates `chosen = candidate`.
      - Exits the loop.
- Returns `undefined` if `chosen` is missing or false.
- Calls `fs.realpathSync(chosen)` (as `resolved`).
- Returns `resolved === fs.realpathSync(process.execPath) && observe(resolved) ? `node@${process.ver…`.

*Source: [cache.ts:451–478](../../../../packages/vibestack/src/cache.ts#L451-L478)*

### `launcherInputs(exe, packageDir, exists)`

*Takes `exe` (`string`), `packageDir` (`string`), and `exists` (`(file: string) => boolean`); returns `{ digest: string; entry: string; } | undefined`.*

- Calls `fs.realpathSync(exe)` (as `launcher`).
- Returns `undefined` if `path.basename(path.dirname(launcher))` is not ".bin" or `NODE_FLAGS.some((name) => process.env[name])`.
- Calls `fs.readFileSync(launcher)` (as `bytes`).
- Returns `undefined` if `!isUtf8(bytes)`.
- Calls `virtualStore(packageDir)` (as `store`).
- Calls `bytes.toString("utf8").replaceAll("\r\n", "\n")` (as `text`).
- Returns `undefined` if `store` is missing or false.
- Calls `shimNode(exe, text, exists)` (as `node`).
- Returns `undefined` if `node` is missing.
- Calls `JSON.parse(fs.readFileSync(path.join(packageDir, "package.json"), "utf8"))` (as `manifest`).
- Calls `path.basename(exe).replace(/\.cmd$/i, "")` (as `name`).
- Sets `bin` to `manifest.bin` when `manifest.bin` is a string, otherwise `manifest.bin?.[name]`.
- Returns `undefined` if `bin` is not a string.
- Calls `path.resolve(packageDir, bin)` (as `entry`).
- Calls `path.relative(packageDir, entry)` (as `relativeEntry`).
- Returns `undefined` if `path.isAbsolute(relativeEntry)` or `relativeEntry.split(path.sep).includes("..")` or `!exists(entry)` or `!fs.statSync(entry).isFile()`.
- Calls `path.relative(packageDir, fs.realpathSync(entry))` (as `resolvedEntry`).
- Returns `undefined` if `path.isAbsolute(resolvedEntry)` or `resolvedEntry.split(path.sep).includes("..")`.
- Sets `normalized` to `[]`.
- **For each `line` in `text.split("\n")`:**
  - **If** `/^ export NODE_PATH="[^"\r]*"$/.test(line)`:
    - Appends `' export NODE_PATH="<paths>"'` to `normalized`.
  - **Otherwise:**
    - Calls `/^( exec (?:"\$basedir\/node"|node) "\$basedir\/)([^"$`\r\n]+)(" "\$@")$/.exec(line)` (as `call`).
    - **If** `call` is missing or false:
      - Appends `line` to `normalized`.
    - **Otherwise:**
      - Calls `path.resolve(path.dirname(exe), call[2])` (as `called`).
      - Returns `undefined` if `!exists(called)` or `fs.realpathSync(called)` is not `fs.realpathSync(entry)`.
      - Appends ``${call[1]}<entry>${call[3]}`` to `normalized`.
- Returns `undefined` if `normalized.join("\n")` is not `PNPM_SHIM`.
- Sets `known` to `new Set(pnpmSearchPaths(bin ? path.dirname(path.resolve(packageDir, bin)) : package…`.
- Sets `lines` to `[node, path.relative(packageDir, entry)]`.
- **For each `[index, line]` in `text.split("\n").entries()`:**
  - Calls `/^( *export NODE_PATH="| *@SET "NODE_PATH=)([^"\r]*)("\r?)$/.exec(line)` (as `assignment`).
  - **If** `assignment` is missing or false:
    - Returns `undefined` if `/\bNODE_PATH\s*=/.test(line)`.
    - Appends `JSON.stringify(normalized[index])` to `lines`.
    - Skips to the next iteration.
  - Sets `[, before, paths, after]` to `assignment`.
  - Sets `relative` to `[]`.
  - **For each `entry` in `paths.split(before.includes("export") ? ":" : ";")`:**
    - **If** `entry` is "$NODE_PATH" or `entry` is "%NODE_PATH%":
      - Appends `entry` to `relative`.
    - **Otherwise:**
      - **If** `known` already contains `entry` and `path.dirname(entry)` is `packageDir` or `entry` does not start with `packageDir + path.sep` or `!exists(entry)`:
        - Appends `[path.relative(store, entry)]` to `relative`.
      - **Otherwise:**
        - Returns `undefined`.
  - Appends `JSON.stringify([before, relative, after])` to `lines`.
- Returns `{ digest: sha(...lines), entry }`.

*Source: [cache.ts:504–558](../../../../packages/vibestack/src/cache.ts#L504-L558)*

### `isStamps(value)`

*Takes `value`; returns `boolean`.*

Returns `Array.isArray(value) && value.every((entry) => Array.isArray(entry) && entry.length === 2…`.

*Source: [cache.ts:560–561](../../../../packages/vibestack/src/cache.ts#L560-L561)*

### `readStampList(value)`

*Takes `value`; returns `[string, string][] | undefined`.*

Returns `decodeStamps(value) ?? (isStamps(value) ? value : undefined)`.

*Source: [cache.ts:563–565](../../../../packages/vibestack/src/cache.ts#L563-L565)*

### `readProgram(index, key, needsScript)`

*Takes `index` (`string`), `key` (`string`), and `needsScript` (`boolean`); returns `{ id: string; isolated: Isolated; unchangedSource: () => boolean; unchangedIsolated: () => boolean; } | undefined`.*

- Calls `isoIndexPath(index)` (as `isoIndex`).
- **Tries the following:**
  - Calls `JSON.parse(zstdDecompressBounded(fs.readFileSync(index)).toString("utf8"))` (as `data`).
  - **If** `!Array.isArray(data)` or `data.length` is not `6`:
    - Calls `fs.rmSync(index, { force: true })`.
    - Calls `fs.rmSync(isoIndex, { force: true })`.
    - Returns `undefined`.
  - Sets `[saved, id, rawSourceFiles, rawSourceLi…` to `data`.
  - Calls `readStampList(rawSourceFiles)` (as `sourceFiles`).
  - Calls `readStampList(rawSourceLinks)` (as `sourceLinks`).
  - Returns `undefined` if `saved` is not `key` or `id` is not a string or `!/^[a-f0-9]{64}$/.test(id)` or `!sourceFiles?.length` or `sourceLinks` is missing or false or `!Array.isArray(rawGraphDir…`.
  - Calls `path.join(path.dirname(LASTING), "programs", "1")` (as `programsRootRaw`).
  - Sets `programsRoot` to `(fs.existsSync(programsRootRaw) ? fs.realpathSync(programsRootRaw) : programsRootRa…`.
  - Returns `undefined` if `isolated` is not an object or `isolated` is missing or false or `isolated.dir` is not a string or `isolated.entry` is not a string or `(needsScript ? typeo…`.
  - Returns `undefined` if `!fs.statSync(isoIndex, { throwIfNoEntry: false })?.isFile()`.
  - Calls `parseStamps(sourceFiles)` (as `parsedSourceFiles`).
  - Calls `parseStamps(sourceLinks)` (as `parsedSourceLinks`).
  - Calls `buildSourceDirs(rawGraphDirs, isolated.dir)` (as `sourceDirs`).
  - Sets `unchangedSource` to `() => verifyParsedSourceFiles(parsedSourceFiles, parsedSourceLinks, sourceDirs)`.
  - Returns `undefined` if `!unchangedSource()` or `!fs.existsSync(isolated.entry)` or `isolated.script` is present and `!fs.existsSync(isolated.script)`.
  - Sets `parsedIsolated` to `undefined`.
  - Sets `unchangedIsolated` to `() => { if (parsedIsolated === undefined) { try { const isoData: unknown = JSON.par…`.
  - Sets `resolved` to `isolated.script !== undefined ? { dir: isolated.dir, entry: isolated.entry, script:…`.
  - Returns `{ id, isolated: resolved, unchangedSource, unchangedIsolated }`.
  **On failure:**
    - Returns `undefined`.

*Source: [cache.ts:567–620](../../../../packages/vibestack/src/cache.ts#L567-L620)*

### `readViewManifest(view)`

*Takes `view` (`string`); returns `ViewManifest | undefined`.*

- **Tries the following:**
  - Calls `JSON.parse(zstdDecompressBounded(fs.readFileSync(viewManifestPath(view))).toString("utf…` (as `raw`).
  - Returns `undefined` if `!Array.isArray(raw)` or `raw.length` is not `6` or `raw[0]` is not "iso-manifest-v1".
  - Sets `[, id, expected, bytes, rawFiles, rawLi…` to `raw`.
  - Calls `readStampList(rawFiles)` (as `files`).
  - Calls `readStampList(rawLinks)` (as `links`).
  - Returns `undefined` if `id` is not a string or `!Array.isArray(expected)` or `!expected.every((e) => typeof e === "string")` or `bytes` is not a number or `!Number…`.
  - Returns `{ id, expected, bytes, files, links }`.
  **On failure:**
    - Returns `undefined`.

*Source: [cache.ts:630–643](../../../../packages/vibestack/src/cache.ts#L630-L643)*

### `packageFileEntry(name, target, stamp, digest)`

*Takes `name` (`string`), `target` (`string | undefined`), `stamp` (`string | undefined`), and `digest` (`string`); returns `string`.*

Throws `InstallationChanged` if `stamp` is missing or false, sets `ownerMode` to `stamp.split(":")[5]`, and returns the result of `JSON.stringify([name, target, [ownerMode, digest]])`.

*Source: [cache.ts:645–649](../../../../packages/vibestack/src/cache.ts#L645-L649)*

### `packageContents(root, pkgName, observed, observations, links, isolated?)`

*Takes `root` (`string`), `pkgName` (`string`), `observed` (`(file: string) => boolean`), `observations` (`Map<string, string>`), `links` (`Map<string, string>`), and optional `isolated` (`boolean`); returns `string`.*

- Sets `files` to `[]`.
- Calls `createHash("sha256")` (as `signature`).
- Sets `record` to `(file: string) => { const exists = observed(file); signature.update(JSON.stringify(…`.
- Sets `walk` to `(dir: string, ancestors: Set<string>) => { record(dir); if (isolated && dir !== roo…`.
- Calls `walk(root, new Set())`.
- Sets `digest` to `() => sha(...files.map(({ name: rel, file, target }) => file ? packageFileEntry(rel…`.
- If `isolated`, returns the result of `digest()`.
- Returns the result of `cachedPkgDigest(root, signature.digest("hex"), digest)`.

*Source: [cache.ts:651–696](../../../../packages/vibestack/src/cache.ts#L651-L696)*

### `packageGraph(exe, name, skipPackages?)`

*Takes `exe` (`string`), `name` (`string`), and optional `skipPackages` (`readonly string[]`); returns `{ graph: { dir: string; name: string; version: string; dependencies: [string, number | null][]; }[]; roots: (number | "" | undefined)[]; main: string; contents: (root: string, pkg…`.*

- Sets `skipSet` to `new Set(skipPackages)` when `skipPackages?.length`, otherwise `undefined`.
- Sets `observations` to `new Map<string, string>()`.
- Sets `links` to `new Map<string, string>()`.
- Sets `observed` to `(file: string) => { if (!observations.has(file)) observations.set(file, fileStamp(f…`.
- Sets `contents` to `(root: string, pkgName: string, isolated = false) => packageContents(root, pkgName,…`.
- Sets `observeLocation` to `(file: string) => { const present = observed(file); if (present && path.basename(fi…`.
- Sets `seen` to `new Map<string, number>()`.
- Sets `graph` to `[]`.
- Sets `complete` to `true`.
- Sets `visit` to `(dir: string): number => { const previous = seen.get(dir); if (previous !== undefin…`.
- Calls `observed(exe)`.
- If `fs.lstatSync(exe).isSymbolicLink()`, saves `exe` in `links`.
- Calls `observed(path.dirname(exe))`.
- Calls `packageRoots(exe, name, observeLocation)` (as `[main, loaded]`).
- Throws `Error` if `main` is missing or false.
- Sets `roots` to `[visit(main), loaded && visit(loaded)]`.
- Sets `isolate` to `(id: string, entry: string, expected: readonly string[], scriptSpec?: { source: str…`.
- Sets `unchanged` to `() => sameFiles(observations, links)`.
- Returns `{ graph, roots, main, contents, observeLocation, isolate, files: observations, links, unc…`.

*Source: [cache.ts:698–946](../../../../packages/vibestack/src/cache.ts#L698-L946)*

### `installedPackages(exe, name)`

*Takes `exe` (`string`) and `name` (`string`); returns `string[]`.*

- Calls `checking.getStore()` (as `scope`).
- Sets `cacheKey` to ``${name}\0${exe}``.
- Calls `scope?.installedPackages.get(cacheKey)` (as `inCheck`).
- Returns `inCheck` if `inCheck`.
- Calls `fileStamp(exe)` (as `exeStamp`).
- Calls `lasting(`installed-packages ${name} ${exe}`, [exe], exeStamp)` (as `{ value, keep }`).
- **If** `value` is present:
  - **Tries the following:**
    - Calls `JSON.parse(value)` (as `parsed`).
    - **If** `Array.isArray(parsed)` and `parsed.length` is `3` and `isStamps(parsed[0])` and `isStamps(parsed[1])` and `Array.isArray(parsed[2])` and `parsed[2].every((…`:
      - Saves `cacheKey` in `scope?.installedPackages`.
      - Returns `parsed[2]`.
    **On failure:** handles it with ``.
- Calls `packageGraph(exe, name)` (as `graph`).
- Calls `graph.graph.map((p) => p.version).sort()` (as `versions`).
- If `exeStamp` and `graph.unchanged()`, calls `keep(JSON.stringify([[...graph.files], [...graph.links], versions]))`.
- Saves `cacheKey` in `scope?.installedPackages`.
- Returns `versions`.

*Source: [cache.ts:948–973](../../../../packages/vibestack/src/cache.ts#L948-L973)*

### `viewByteSize(viewDir)`

*Takes `viewDir` (`string`); returns `number`.*

- Calls `readViewManifest(viewDir)` (as `manifest`).
- Returns `manifest.bytes` if `manifest`.
- Sets `total` to `0`.
- Sets `stack` to `[viewDir]`.
- **For stack.length:**
  - Calls `stack.pop()` (as `dir`).
  - Sets `entries` to `undefined`.
  - Tries to updates `entries = fs.readdirSync(dir, { withFileTypes: true })`; if that fails, skips to the next iteration.
  - **For each `entry` in `entries`:**
    - If `entry.isSymbolicLink()`, skips to the next iteration.
    - Calls `path.join(dir, entry.name)` (as `full`).
    - **If** `entry.isDirectory()`:
      - Appends `full` to `stack`.
    - **Otherwise:**
      - **If** `entry.isFile()`:
        - Calls `fs.lstatSync(full, { throwIfNoEntry: false })` (as `stat`).
        - If `stat`, updates `total += stat.size`.
- Returns `total`.

*Source: [cache.ts:982–1002](../../../../packages/vibestack/src/cache.ts#L982-L1002)*

### `resolvedNodeForShim(exe)`

*Takes `exe` (`string`); returns `string`.*

- Sets `commandPath` to `process.env.PATH ?? ""`.
- Returns `commandPath` if `process.platform` is "win32".
- Sets `executable` to `(file: string) => { try { fs.accessSync(file, fs.constants.X_OK); return fs.statSyn…`.
- Calls `path.join(path.dirname(exe), "node")` (as `adjacent`).
- Returns ``adjacent:${fs.realpathSync(adjacent)}`` if `executable(adjacent)`.
- **For each `dir` in `commandPath.split(path.delimiter)`:**
  - Returns ``relative:${commandPath}`` if `!path.isAbsolute(dir)`.
  - Calls `path.join(dir, "node")` (as `candidate`).
  - Returns ``path:${fs.realpathSync(candidate)}`` if `executable(candidate)`.
- Returns `""`.

*Source: [cache.ts:1004–1018](../../../../packages/vibestack/src/cache.ts#L1004-L1018)*

### `touchIfStale(target, maxAgeMs?)`

*Takes `target` (`string`) and optional `maxAgeMs` (`number`).*

- **Tries the following:**
  - Calls `Date.now()` (as `now`).
  - Calls `fs.lstatSync(target, { throwIfNoEntry: false })` (as `stat`).
  - If `stat` and `now - stat.mtimeMs` exceeds `maxAgeMs`, calls `fs.utimesSync(target, new Date(now), new Date(now))`.
  **On failure:** handles it with ``.

*Source: [cache.ts:1020–1026](../../../../packages/vibestack/src/cache.ts#L1020-L1026)*

### `activeLeasedViews(cacheDir, excludePid?)`

*Takes `cacheDir` (`string`) and optional `excludePid` (`number`); returns `Set<string>`.*

- Sets `leased` to `new Set<string>()`.
- Calls `leasesDir(cacheDir)` (as `dir`).
- Returns `leased` if `!fs.existsSync(dir)`.
- **For each `entry` in `fs.readdirSync(dir, { withFileTypes: true })`:**
  - Calls `path.join(dir, entry.name)` (as `full`).
  - Calls `/^(.+)\.(\d+)$/.exec(entry.name)` (as `match`).
  - **If** `!entry.isFile()` or `match` is missing or false:
    - Calls `fs.rmSync(full, { recursive: true, force: true })`.
    - Skips to the next iteration.
  - Calls `Number(match[2])` (as `pid`).
  - **If** `isPidAlive(pid)`:
    - If `pid` is not `excludePid`, calls `leased.add(match[1])`.
  - **Otherwise:**
    - Calls `fs.rmSync(full, { force: true })`.
- Returns `leased`.

*Source: [cache.ts:1028–1047](../../../../packages/vibestack/src/cache.ts#L1028-L1047)*

### `pruneOrphanedIsoIndices(installationsDir)`

*Takes `installationsDir` (`string`).*

- Returns if `!fs.existsSync(installationsDir)`.
- Sets `names` to `new Set(fs.readdirSync(installationsDir))`.
- **For each `file` in `names`:**
  - If `file` ends with `".iso.zst"` and `!names.has(file.slice(0, -".iso.zst".length) + ".json.zst")`, calls `fs.rmSync(path.join(installationsDir, file), { force: true })`.

*Source: [cache.ts:1049–1057](../../../../packages/vibestack/src/cache.ts#L1049-L1057)*

### `prunePrograms(programsDir, keepViews, cacheDir)`

*Takes `programsDir` (`string`), `keepViews` (`ReadonlySet<string>`), and `cacheDir` (`string`).*

- Sets `release` to `undefined`.
- **Runs with guaranteed cleanup:**
  - Calls `locksDir(cacheDir)` (as `lockRoot`).
  - Calls `fs.mkdirSync(lockRoot, { recursive: true })`.
  - Updates `release = tryLock(path.join(lockRoot, "prune.lock"))`.
  - Returns if `release` is a number.
  - Calls `Date.now()` (as `now`).
  - Sets `expired` to `now - 30 * 24 * 60 * 60 * 1000`.
  - Sets `recentGrace` to `now - VIEW_RECENT_GRACE_MS`.
  - Calls `activeLeasedViews(cacheDir)` (as `leased`).
  - Calls `path.dirname(programsDir)` (as `programsParent`).
  - **If** `fs.existsSync(programsParent)`:
    - **For each `entry` in `fs.readdirSync(programsParent, { withFileTypes: true })`:**
      - If `entry.name` does not start with `".corrupt-"`, skips to the next iteration.
      - Calls `path.join(programsParent, entry.name)` (as `full`).
      - Calls `fs.lstatSync(full, { throwIfNoEntry: false })` (as `stat`).
      - If `stat` and `now - stat.mtimeMs` exceeds `60_000`, calls `fs.rmSync(full, { recursive: true, force: true })`.
  - **If** `fs.existsSync(lockRoot)`:
    - **For each `entry` in `fs.readdirSync(lockRoot, { withFileTypes: true })`:**
      - If `entry.name` is "prune.lock" or `entry.name` does not end with `".lock"`, skips to the next iteration.
      - Calls `path.join(lockRoot, entry.name)` (as `full`).
      - Calls `fs.lstatSync(full, { throwIfNoEntry: false })` (as `stat`).
      - If `stat` is missing or false or `stat.mtimeMs` is at least `recentGrace`, skips to the next iteration.
      - **Tries the following:**
        - Calls `Number.parseInt(fs.readFileSync(full, "utf8"), 10)` (as `pid`).
        - If `!isPidAlive(pid)`, calls `fs.rmSync(full, { force: true })`.
        **On failure:**
          - Calls `fs.rmSync(full, { force: true })`.
  - **If** `fs.existsSync(programsDir)`:
    - Sets `views` to `[]`.
    - **For each `entry` in `fs.readdirSync(programsDir, { withFileTypes: true })`:**
      - Calls `path.join(programsDir, entry.name)` (as `full`).
      - Calls `fs.lstatSync(full, { throwIfNoEntry: false })` (as `stat`).
      - If `stat` is missing or false, skips to the next iteration.
      - **If** `entry.name` starts with `".building-"`:
        - If `stat.mtimeMs` is below `recentGrace`, calls `fs.rmSync(full, { recursive: true, force: true })`.
      - **Otherwise:**
        - **If** `entry.isDirectory()`:
          - Appends `{ path: full, mtimeMs: stat.mtimeMs, keep: keepViews.has(en…` to `views`.
        - **Otherwise:**
          - Calls `fs.rmSync(full, { recursive: true, force: true })`.
    - Calls `views.sort((a, b) => b.mtimeMs - a.mtimeMs)`.
    - Sets `totalBytes` to `0`.
    - **If** `views.length` exceeds `2`:
      - **For each `view` in `views`:**
        - Updates `view.bytes = viewByteSize(view.path)`.
        - Updates `totalBytes += view.bytes`.
    - **For let index = views.length - 1; index >= 0; index--:**
      - Sets `view` to `views[index]`.
      - Sets `overCount` to `index >= MAX_CACHED_VIEWS`.
      - Sets `overBytes` to `totalBytes > MAX_PROGRAMS_BYTES`.
      - **If** `view.keep` is missing or false and `view.mtimeMs` is below `expired` or `overCount` or `overBytes` and `view.mtimeMs` is below `recentGrace`:
        - Calls `fs.rmSync(view.path, { recursive: true, force: true })`.
        - Updates `totalBytes -= view.bytes`.
  - **For each `entry` in `fs.readdirSync(cacheDir, { withFileTypes: true })`:**
    - If `entry.isFile()` and `/^installed-(?:[a-f0-9]{24}|lsc|quint|quint-host)\.json\.zst$/.test(entry.name)`, calls `fs.rmSync(path.join(cacheDir, entry.name), { force: true })`.
  - Calls `pruneOrphanedIsoIndices(path.join(cacheDir, "installations"))`.
  **Always afterwards:** if `release` is a function, calls `release()`.

*Source: [cache.ts:1059–1134](../../../../packages/vibestack/src/cache.ts#L1059-L1134)*

### `installedProgram(root, tool)`

*Takes `root` (`string`) and `tool` (`keyof typeof TOOL_PACKAGES`); returns `Program | undefined`.*

- Calls `checking.getStore()` (as `scope`).
- Sets `key` to ``${tool}\0${path.resolve(root)}``.
- If `scope?.programs.has(key)`, returns the result of `scope.programs.get(key)`.
- Calls `findBin(tool, root)` (as `exe`).
- **If** `exe` is missing or false:
  - Saves `key` in `scope?.programs`.
  - Returns `undefined`.
- Calls `toolScriptPath(tool)` (as `scriptSource`).
- Sets `needsScript` to `tool === "quint" || fs.existsSync(scriptSource)`.
- Sets `scriptDigest` to `executableDigest(scriptSource)` when `needsScript`, otherwise `""`.
- Sets `latestKey` to ``${tool}\0${exe}\0${scriptDigest}``.
- Calls `latest.get(latestKey)` (as `previous`).
- **If** `previous` is missing or false or `!previous.unchanged()`:
  - Sets `searchPath` to `process.env.NODE_PATH`.
  - Sets `commandPath` to `process.env.PATH`.
  - Calls `resolvedNodeForShim(exe)` (as `resolvedNode`).
  - Calls `nodeFlags()` (as `nodeOptions`).
  - Calls `sha("install-v5", tool, programSource ??= code([`cache${ext}`, `installed${ext}`, `run$…` (as `indexKey`).
  - Sets `name` to ``installed-${indexKey.slice(0, 24)}.json.zst``.
  - Calls `path.dirname(LASTING)` (as `cacheDir`).
  - Calls `path.join(cacheDir, "installations")` (as `directory`).
  - Calls `path.join(directory, name)` (as `index`).
  - Calls `isoIndexPath(index)` (as `isoIndex`).
  - Sets `installed` to `undefined` when `isUnsure()` or `previous`, otherwise `readProgram(index, indexKey, needsScript)`.
  - Sets `rememberLatest` to `(entry: Program) => { if (!latest.has(latestKey) && latest.size >= MAX_LATEST_PROGR…`.
  - Sets `cleanup` to `(isolated?: Isolated) => { const keepViews = new Set<string>(); for (const item of …`.
  - **If** `installed` is missing or false:
    - Sets `spec` to `TOOL_PACKAGES[tool]`.
    - Calls `packageGraph(exe, spec.pkg, spec.skipPackages)` (as `inventory`).
    - Sets `{ graph, roots, main, contents, observe…` to `inventory`.
    - **Tries the following:**
      - Calls `launcherInputs(exe, main, observeLocation)` (as `launcher`).
      - **If** `launcher`:
        - Calls `graph.map(({ dir, name: pkgName }) => contents(dir, pkgName))` (as `expected`).
        - Sets `sourceFileKeys` to `new Set(files.keys())`.
        - Sets `sourceLinkKeys` to `new Set(links.keys())`.
        - Sets `nodeMajor` to `process.versions.node.split(".")[0]`.
        - Calls `sha("view-v2", launcher.digest, JSON.stringify([roots, graph.map(({ version, dependenci…` (as `id`).
        - Calls `isolate(id, launcher.entry, expected, needsScript ? { source: scriptSource, prefix: too…` (as `isolated`).
        - Calls `[...files].filter(([f]) => sourceFileKeys.has(f))` (as `sourceFilesSnapshot`).
        - Calls `[...links].filter(([f]) => sourceLinkKeys.has(f))` (as `sourceLinksSnapshot`).
        - Calls `[...files].filter(([f]) => !sourceFileKeys.has(f))` (as `isolatedFiles`).
        - Calls `[...links].filter(([f]) => !sourceLinkKeys.has(f))` (as `isolatedLinks`).
        - Calls `parseStamps(sourceFilesSnapshot)` (as `parsedSourceFiles`).
        - Calls `parseStamps(sourceLinksSnapshot)` (as `parsedSourceLinks`).
        - Calls `parseStamps(isolatedFiles)` (as `parsedIsolatedFiles`).
        - Calls `parseStamps(isolatedLinks)` (as `parsedIsolatedLinks`).
        - Calls `graph.map((node) => node.dir)` (as `graphDirs`).
        - Calls `buildSourceDirs(graphDirs, isolated.dir)` (as `sourceDirs`).
        - Updates `installed = { id, isolated, unchangedSource: () => verifyParsedSourceFi…`.
        - **If** `!isUnsure()`:
          - **Tries the following:**
            - Calls `writeWhole(isoIndex, zstdFast(JSON.stringify([encodeStamps(isolatedFiles), encodeStamps…`.
            - Calls `writeWhole(index, zstdFast(JSON.stringify([indexKey, id, encodeStamps(sourceFilesSnapsh…`.
            - Calls `cleanup(isolated)`.
            **On failure:** handles it with ``.
      **If `error (error)` occurs:**
        - Throws `error` if `error instanceof InstallationChanged`.
    - **If** `installed`:
      - Sets `isolatedChecked` to `false`.
      - Sets `{ unchangedSource, unchangedIsolated }` to `installed`.
      - Sets `stable` to `() => process.env.NODE_PATH === searchPath && nodeFlags() === nodeOptions && resolv…`.
      - Sets `verifyIsolated` to `() => { isolatedChecked = true; return unchangedIsolated(); }`.
      - Updates `previous = rememberLatest({ exe, id: installed.id, isolated: installed…`.
      - Saves `previous` in `programMeta`.
    - **Otherwise:**
      - Sets `stable` to `() => process.env.NODE_PATH === searchPath && nodeFlags() === nodeOptions && proces…`.
      - Updates `previous = rememberLatest({ exe, id: undefined, unchanged: stable })`.
  - **Otherwise:**
    - Calls `acquireViewLease(cacheDir, path.basename(installed.isolated.dir))`.
    - Sets `isolatedChecked` to `false`.
    - Sets `{ unchangedSource, unchangedIsolated }` to `installed`.
    - Sets `verifyIsolated` to `() => { isolatedChecked = true; return unchangedIsolated(); }`.
    - Updates `previous = rememberLatest({ exe, id: installed.id, isolated: installed…`.
    - Saves `previous` in `programMeta`.
- Sets `program` to `{ ...previous, unchanged: () => findBin(tool, root) === exe && previous.unchanged()…`.
- Calls `programMeta.get(previous)` (as `meta`).
- If `meta`, saves `program` in `programMeta`.
- Saves `key` in `scope?.programs`.
- Returns `program`.

*Source: [cache.ts:1138–1259](../../../../packages/vibestack/src/cache.ts#L1138-L1259)*

### `verifyIsolatedProgram(program)`

*Takes `program` (`Program`); returns `boolean`.*

- Returns `true` if `program.verifyIsolated` is missing or false.
- Calls `checking.getStore()` (as `check`).
- Sets `script` to `program.isolated?.script`.
- Sets `current` to `fileStamp(script)` when `script`, otherwise `""`.
- Returns `false` if `script` and `current` is missing or false.
- Returns `check.isolatedVerified.get(program) === current` if `check?.isolatedVerified.has(program)`.
- Calls `programMeta.get(program)` (as `meta`).
- **If** `meta`:
  - Calls `acquireViewLease(meta.cacheDir, path.basename(meta.viewDir))`.
  - Calls `touchIfStale(meta.viewDir)`.
  - Calls `touchIfStale(meta.index)`.
  - Calls `touchIfStale(isoIndexPath(meta.index))`.
- Returns `false` if `!program.verifyIsolated()`.
- Saves `program` in `check?.isolatedVerified`.
- Returns `true`.

*Source: [cache.ts:1261–1278](../../../../packages/vibestack/src/cache.ts#L1261-L1278)*

### `recoverIsolatedProgram(root, tool, current)`

*Takes `root` (`string`), `tool` (`keyof typeof TOOL_PACKAGES`), and `current` (`Program`); returns `Program | undefined`.*

- Calls `programMeta.get(current)` (as `meta`).
- **If** `meta` is missing or false or `findBin(tool, root)` is not `current.exe` or `!meta.unchangedSource()`:
  - Calls `stableInstallation(false)`.
  - Throws `InstallationChanged`.
- Calls `checking.getStore()` (as `scope`).
- Sets `key` to ``${tool}\0${path.resolve(root)}``.
- Removes `key` from `scope?.programs`.
- Removes `current` from `scope?.isolatedVerified`.
- Calls `locksDir(meta.cacheDir)` (as `lockRoot`).
- Calls `fs.mkdirSync(lockRoot, { recursive: true })`.
- Calls `tryLock(path.join(lockRoot, "prune.lock"))` (as `releasePrune`).
- **Runs with guaranteed cleanup:**
  - Calls `installedProgram(root, tool)` (as `refreshed`).
  - **If** `refreshed?.exe` is not `current.exe` or `refreshed.id` and `refreshed.id` is not `current.id` or `!meta.unchangedSource()`:
    - Calls `stableInstallation(false)`.
    - Throws `InstallationChanged`.
  - Returns `refreshed` if `refreshed.isolated` and `verifyIsolatedProgram(refreshed)`.
  - Returns `refreshed` if `releasePrune` is not a function or `activeLeasedViews(meta.cacheDir, process.pid).has(path.basename(meta.viewDir))`.
  - Calls `fs.rmSync(meta.index, { force: true })`.
  - Calls `fs.rmSync(isoIndexPath(meta.index), { force: true })`.
  - Calls `path.join(path.dirname(path.dirname(meta.viewDir)), `.corrupt-${process.pid}-${Date.now…` (as `quarantine`).
  - **Tries the following:**
    - Calls `fs.renameSync(meta.viewDir, quarantine)`.
    - Calls `fs.rmSync(quarantine, { recursive: true, force: true })`.
    **On failure:** handles it with ``.
  **Always afterwards:** if `releasePrune` is a function, calls `releasePrune()`.
- Removes `meta.latestKey` from `latest`.
- Removes `key` from `scope?.programs`.
- Returns the result of `installedProgram(root, tool)`.

*Source: [cache.ts:1280–1314](../../../../packages/vibestack/src/cache.ts#L1280-L1314)*

### `evaluatorForCheck(root)`

*Takes `root` (`string`); returns `Evaluator | undefined`.*

Returns the result of `checkEvaluator(root)`.

*Source: [cache.ts:1316–1318](../../../../packages/vibestack/src/cache.ts#L1316-L1318)*

### `stableInstallation(same)`

*Takes `same` (`boolean`); returns `boolean`.*

Calls `checking.getStore()` (as `scope`), if `same` is missing or false and `scope`, updates `scope.changed = true`, and returns `same`.

*Source: [cache.ts:1320–1324](../../../../packages/vibestack/src/cache.ts#L1320-L1324)*

### `perDafny(read, kept?)`

What is read of Dafny once for its installation as it is now: its launchers and its assemblies. A process that outlives a reinstall, as `watch` does, reads it again. A value `kept` refuses is read again next time.

*Takes `read` (`(inst: DafnyInstall | undefined) => Promise<T>`) and optional `kept` (`(value: T) => boolean`); returns `() => Promise<T>`.*

- Sets `known` to `new Map<string, Promise<T>>()`.
- Calls `installation()` (as `inst`).
- If `inst.files` is missing or false, returns the result of `read(undefined)`.
- Calls `known.get(inst.at)` (as `value`).
- If `value` is missing or false, saves `inst.at` in `known`.
- Returns `value`.

*Source: [cache.ts:1330–1339](../../../../packages/vibestack/src/cache.ts#L1330-L1339)*

### `dafnyVersion`

The version of Dafny on the PATH, or why it could not be read: asked of Dafny only when its installation changed.

*Returns `() => Promise<{ version?: string; problem?: string; }>`.*

Calls `perDafny(readDafnyVersion, (r) => !r.problem)` — What is read of Dafny once for its installation as it is now: its launchers and its assemblies. A process that outlives a reinstall, as `watch` does, reads it again. A value `kept` refuses is read again next time. (as `dafnyVersion`).

*Source: [cache.ts:1342](../../../../packages/vibestack/src/cache.ts#L1342)*

### `dafnyIdentity`

The verifier's version, launchers, managed assemblies, and any separately installed .NET host, by their bytes; read again while its version could not be.

*Returns `() => Promise<{ version: string | undefined; launchers: string[]; assemblies: string; runtime: any[][]; }>`.*

Calls `perDafny(readDafnyIdentity, (identity) => identity.version !== undefined)` — What is read of Dafny once for its installation as it is now: its launchers and its assemblies. A process that outlives a reinstall, as `watch` does, reads it again. A value `kept` refuses is read again next time. (as `dafnyIdentity`).

*Source: [cache.ts:1345](../../../../packages/vibestack/src/cache.ts#L1345)*

### `verifierIdentity`

Dafny, told apart by its installation and the solver it is given. A Dafny that could not say its version, as a busy machine can make it, has no identity in this check, rather than another one that names no version.

*Returns `() => Promise<string>`.*

Calls `perCheck(async () => { const [dafny, z3] = await Promise.all([dafnyIdentity(), solver()…` (as `verifierIdentity`).

*Source: [cache.ts:1352–1356](../../../../packages/vibestack/src/cache.ts#L1352-L1356)*

### `dafnyLauncher()`

*Returns `string`.*

Calls `installation()` (as `now`), then returns `now.files ? now.launchers[0] : (findDafny() ?? "dafny")`.

*Source: [cache.ts:1357–1360](../../../../packages/vibestack/src/cache.ts#L1357-L1360)*

### `solver`

*Returns `() => Promise<{ path: string; version: string; }>`.*

Calls `perCheck(() => resolveSolver((at) => { const check = checking.getStore(); if (check) ch…` (as `solver`).

*Source: [cache.ts:1362–1365](../../../../packages/vibestack/src/cache.ts#L1362-L1365)*

### `ext`

Calls `path.extname(import.meta.filename)` (as `ext`).

*Source: [cache.ts:1367](../../../../packages/vibestack/src/cache.ts#L1367)*

### `codeWithout(text, left)`

A script's code, named as `loadTools` names it, without the top-level declarations `left` names.

*Takes `text` (`string`) and `left` (`ReadonlySet<string>`).*

Calls `tokenize(text)` (as `tokens`), if `tokens` is missing or false, returns the result of `sha(text)`, sets `kept` to `true`, and returns the result of `sha(...tokens.flatMap((t, i) => { if (!t.depth && (t.fresh || !i) && DECLARES.has(t.tex…`.

*Source: [cache.ts:1385–1393](../../../../packages/vibestack/src/cache.ts#L1385-L1393)*

### `answeringCode()`

The code that decides what a kept run of a tool holds, as `ANSWERS` versions it (action.ts): all of action.ts and run.ts but `SCHEDULING`.

- Calls `path.join(import.meta.dirname, `action${ext}`)` (as `actionFile`).
- Calls `path.join(import.meta.dirname, `run${ext}`)` (as `runFile`).
- Sets `currentStamp` to ``${fileStamp(actionFile)}\0${fileStamp(runFile)}``.
- Returns `answeringCodeMemo.value` if `answeringCodeMemo?.stamp` is `currentStamp`.
- Calls `sha(...([[actionFile, new Set<string>()], [runFile, SCHEDULING]] as const) .map(([f, le…` (as `value`).
- Updates `answeringCodeMemo = { stamp: currentStamp, value }`.
- Returns `value`.

*Source: [cache.ts:1396–1405](../../../../packages/vibestack/src/cache.ts#L1396-L1405)*

### `loadTools()`

The tools' own scripts, as source or as built: `TOOL_DIRS`, never the projects below them (examples, Studio, the tools' own tests), whose checks rewrite their gen/ while this one reads, and every script they import. Read once, as this process loads them, so that a key names the code that runs, however the files change after. A script is named by its tokens and the line breaks between them, which decide what it does, and not by its comments or indentation, so that rewording a comment runs nothing again; that name is remembered across processes while the file is unchanged, from before it was read.

*Returns `{ tools: Map<string, { code: string; imports: string[]; }>; unsure: boolean; }`.*

- Sets `tools` to `new Map<string, { code: string; imports: string[] }>()`.
- Sets `unsure` to `false`.
- Sets `load` to `(f: string) => { if (tools.has(f)) return; const file = path.join(import.meta.dirna…`.
- **For each `dir` in `TOOL_DIRS`:**
  - Calls `path.join(import.meta.dirname, dir)` (as `full`).
  - If `fs.statSync(full).ctimeMs` is at least `performance.timeOrigin`, updates `unsure = true`.
  - **For each `f` in `fs.readdirSync(full).map((name) => path.join(dir, name)) .f…`:**
    - Calls `load(f)`.
- Returns `{ tools, unsure }`.

*Source: [cache.ts:1415–1449](../../../../packages/vibestack/src/cache.ts#L1415-L1449)*

### `isUnsure()`

*Returns `boolean`.*

Returns `unsure`.

*Source: [cache.ts:1451](../../../../packages/vibestack/src/cache.ts#L1451)*

### `code(files)`

The code of these scripts, by their names and tokens.

*Takes `files` (`string[]`).*

Returns the result of `sha(...files.sort().map((f) => `${f}\0${tools.get(f)?.code}`)).slice(0, 12)`.

*Source: [cache.ts:1453](../../../../packages/vibestack/src/cache.ts#L1453)*

### `toolScripts()`

Every tool's script, where it is: a page that runs one of them may run any (explore.ts, `pageInputs`).

*Returns `any[]`.*

Returns the result of `[...tools.keys()].map((f) => path.join(import.meta.dirname, f))`.

*Source: [cache.ts:1455](../../../../packages/vibestack/src/cache.ts#L1455)*

### `otherToolBuild()`

The same tools in their other build, which a page may reach instead of the copy that runs: the package's bin and exports run the built one while a checkout runs the source. Its scripts are the tools, not page code, and are never followed. The build may be stale or hold other code, in Vibestack's own package (`src/` and `dist/`) as in a project that vendors the tools (`vibestack/`, built into its own `dist/`), so a page that reaches it reads all of it: `digest` gives its bytes, or undefined for a build that is gone or holds anything but files and directories.

*Returns `{ scripts: Set<string>; digest: () => string | undefined; } | undefined`.*

- Calls `path.dirname(import.meta.dirname)` (as `root`).
- Calls `path.basename(import.meta.dirname)` (as `layer`).
- Returns `undefined` if `layer` is not "src" and `layer` is not "dist" and `layer` is not "vibestack".
- Tries to returns `undefined` if `JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).name` is not "vibestack"; if that fails, returns `undefined`.
- Sets `isDirectory` to `(dir: string) => !!fs.lstatSync(dir, { throwIfNoEntry: false })?.isDirectory()`.
- Sets `source` to `layer === "dist" ? ["src", "vibestack"].find((dir) => isDirectory(path.join(root, d…`.
- Returns `undefined` if `source` is missing or false.
- Calls `path.join(root, layer === "dist" ? source : "dist")` (as `dir`).
- Returns `undefined` if `!isDirectory(dir)`.
- Sets `extension` to `".ts"` when `layer` is "dist", otherwise `".js"`.
- Calls `fs.realpathSync(dir)` (as `realDir`).
- Sets `scripts` to `new Set([...tools.keys()].map((file) => realDir + path.sep + file.slice(0, -ext.len…`.
- Sets `digest` to `() => { if (!isDirectory(dir)) return undefined; const entries = fs.readdirSync(dir…`.
- Returns `{ scripts, digest }`.

*Source: [cache.ts:1463–1493](../../../../packages/vibestack/src/cache.ts#L1463-L1493)*

### `toolsCode()`

The code of every tool, which such a page reads (excluding standalone CLI-only subtrees remote, qa, emulate).

Returns the result of `code([...tools.keys()].filter((f) => !/^(?:remote|qa|emulate)[\\/]/.test(f)))` — The code of these scripts, by their names and tokens.

*Source: [cache.ts:1496](../../../../packages/vibestack/src/cache.ts#L1496)*

### `closure(roots)`

The scripts that run when these do.

*Takes `roots` (`string[]`); returns `string[]`.*

- Sets `reached` to `new Set(roots.map((f) => f + ext))`.
- **For each `f` in `reached`:**
  - **For each `to` in `tools.get(f)?.imports ?? []`:**
    - Calls `reached.add(to)`.
- Returns `[...reached]`.

*Source: [cache.ts:1498–1502](../../../../packages/vibestack/src/cache.ts#L1498-L1502)*

### `withExploreTools(runsTools, run)`

*Takes `runsTools` (`boolean`) and `run` (`() => T`); returns `T`.*

Returns the result of `exploreRunsTools.run(runsTools, run)`.

*Source: [cache.ts:1523](../../../../packages/vibestack/src/cache.ts#L1523)*

### `withTestsTools(runsTools, run)`

*Takes `runsTools` (`boolean`) and `run` (`() => T`); returns `T`.*

Returns the result of `testsRunsTools.run(runsTools, run)`.

*Source: [cache.ts:1525](../../../../packages/vibestack/src/cache.ts#L1525)*

### `withTracesTools(runsTools, run)`

*Takes `runsTools` (`boolean`) and `run` (`() => T`); returns `T`.*

Returns the result of `tracesRunsTools.run(runsTools, run)`.

*Source: [cache.ts:1527](../../../../packages/vibestack/src/cache.ts#L1527)*

### `existingTools(names)`

*Takes `names` (`readonly string[]`); returns `string[]`.*

Returns the result of `names.map((f) => f + ext).filter((f) => tools.has(f))`.

*Source: [cache.ts:1537](../../../../packages/vibestack/src/cache.ts#L1537)*

### `existingClosure(names)`

*Takes `names` (`readonly string[]`); returns `string[]`.*

Returns the result of `closure(...names.filter((f) => tools.has(f + ext)))` — The scripts that run when these do.

*Source: [cache.ts:1538](../../../../packages/vibestack/src/cache.ts#L1538)*

### `toolchainId(root, stage, runsTools?)`

*Takes `root` (`string`), `stage` (`Stage`), and optional `runsTools` (`boolean`); asynchronously returns `Promise<Key | undefined>`.*

- Sets `plainExplore` to `stage === "explore" && !runsTools`.
- Sets `plainTests` to `stage === "tests" && !runsTools`.
- Sets `plainTraces` to `stage === "traces" && !runsTools`.
- Sets `plain` to `plainExplore || plainTests || plainTraces`.
- Sets `everything` to `(stage === "tests" || stage === "traces" || stage === "explore") && !plain`.
- Sets `proofVerifier` to `await verifierIdentity()` when `stage` is "prove", otherwise `""`.
- Calls `(stage === "action" || stage === "prove" || stage === "simulate" ? [] : stage === "type…` (as `versions`).
- **For each `tool` in `["quint", "lsc"] as const`:**
  - If `everything` is missing or false and `!(tool === "quint" ? stage === "simulate" : stage === "prove")`, skips to the next iteration.
  - Calls `installedProgram(root, tool)` (as `program`).
  - Returns `undefined` if `program` and `program.id` is missing or false.
  - Appends `program?.id ?? `no ${tool} launcher`` to `versions`.
- Sets `verifier` to `everything ? await verifierIdentity().catch((error: unknown) => error instanceof Ve…`.
- Sets `needsVibelang` to `stage !== "action" && stage !== "prove" && stage !== "simulate"`.
- Sets `compiler` to `await findVibelangBinary()` when `needsVibelang`, otherwise `null`.
- Sets `vibelangStamp` to ``${compiler}:${fileStamp(compiler)}`` when `compiler`, otherwise `""`.
- Sets `build` to `(): Key => { if (stage === "action") return {}; const nodeMajor = process.versions.…`.
- If `verifier` is missing, returns the result of `build()`.
- Calls `[stage, plain ? "plain" : "", ...versions, vibelangStamp, verifier].join(" ")` (as `known`).
- Calls `toolchains.get(known)` (as `id`).
- Returns `id` if `id`.
- Saves `known` in `toolchains`.
- Calls `id.catch(() => toolchains.delete(known))`.
- Returns `id`.

*Source: [cache.ts:1541–1584](../../../../packages/vibestack/src/cache.ts#L1541-L1584)*

### `localCache(root)`

*Takes `root` (`string`).*

Calls `checking.getStore()` (as `scope`), if `scope` is missing or false, returns the result of `cacheDirectory(root)`, gets `dir` for `root` from `scope.cacheDirs`, initializing it with `cacheDirectory(root)` if absent, and returns `dir`.

*Source: [cache.ts:1608–1617](../../../../packages/vibestack/src/cache.ts#L1608-L1617)*

### `sharedCache(name)`

*Takes `name` (`string`).*

Returns `isActionEntry(name) ? formalCache.getStore() : undefined`.

*Source: [cache.ts:1619](../../../../packages/vibestack/src/cache.ts#L1619)*

### `cacheFile(root, name)`

*Takes `root` (`string`) and `name` (`string`).*

Returns the result of `path.join(sharedCache(name)?.directory ?? localCache(root), name)`.

*Source: [cache.ts:1620](../../../../packages/vibestack/src/cache.ts#L1620)*

### `withFormalCache(directory, run)`

*Takes `directory` (`string`) and `run` (`() => Promise<T>`); asynchronously returns `Promise<T>`.*

Sets `scope` to `{ directory: path.resolve(directory), used: new Set<string>() }`, awaits `formalCache.run(scope, run)` (as `result`), calls `pruneCache(scope.directory, scope.used, isActionEntry)`, and returns `result`.

*Source: [cache.ts:1622–1627](../../../../packages/vibestack/src/cache.ts#L1622-L1627)*

### `shownPart(part)`

*Takes `part` (`string | undefined`); returns `string`.*

Returns `part === undefined ? "(unknown)" : part.length <= SHOWN_PART ? part : `sha256:${createHas…`.

*Source: [cache.ts:1630–1631](../../../../packages/vibestack/src/cache.ts#L1630-L1631)*

### `entry(root, stage, subject, key, evaluates?)`

The entry that remembers a result of `stage` for `subject`, under the tools that produce it and `key`. The subject names what the result is for across changes, a unit or a package, so that `cache why` can tell what changed between its entries; it is part of the key, which must still hold everything that decides the result.

*Takes `root` (`string`), `stage` (`Stage`), `subject` (`string`), `key` (`Key`), and optional `evaluates`; asynchronously returns `Promise<Entry>`.*

- Sets `staticTests` to `stage === "tests" && typeof key.inputs === "string" && /^static-v\d+:/.test(key.inp…`.
- Sets `effectiveSubject` to ``${subject}#static`` when `staticTests`, otherwise `subject`.
- Sets `runsTools` to `(exploreRunsTools.getStore() ?? true)` when `stage` is "explore", otherwise `stage === "tests" ? !…`.
- Sets `effectiveEvaluates` to `false` when `staticTests`, otherwise `evaluates && (stage === "simulate" || runsTools)`.
- Sets `evaluator` to `evaluatorForCheck(root)` when `effectiveEvaluates`, otherwise `undefined`.
- Awaits `toolchainId(root, stage, runsTools)` (as `toolchain`).
- Sets `parts` to `{ ...toolchain ? Object.fromEntries(Object.entries(toolchain).map(([name, part]) =>…`.
- Calls `Object.entries(parts)` (as `named`).
- Calls `named.every(([, part]) => part !== undefined)` (as `reusable`).
- Sets `name` to ``${stage}-${sha(stage, effectiveSubject, ...named.flatMap(([n, part]) => [n, part ?…`.
- Returns `{ name, file: cacheFile(root, name), reusable, evaluator, why: { stage, subject: effectiv…`.

*Source: [cache.ts:1638–1658](../../../../packages/vibestack/src/cache.ts#L1638-L1658)*

### `use(memory, name, knownMtimeMs?)`

Entries are deleted when unused for a while (see collectGarbage), so a hit says the entry is in use.

*Takes `memory` (`Memory`), `name` (`string`), and optional `knownMtimeMs` (`number`); returns `boolean`.*

- Calls `memory.used.add(name)`.
- Calls `sharedCache(name)?.used.add(name)`.
- Calls `cacheFile(memory.root, name)` (as `file`).
- Calls `checking.getStore()` (as `check`).
- Calls `touchedByMemory.get(memory)` (as `seen`).
- If `seen` is missing or false, saves `memory` in `touchedByMemory`.
- Returns `false` if `check?.touched.has(file)` or `seen` already contains `file`.
- Calls `check?.touched.add(file)`.
- Calls `seen.add(file)`.
- **Tries the following:**
  - Calls `Date.now()` (as `nowMs`).
  - Sets `mtimeMs` to `knownMtimeMs ?? fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs`.
  - Returns `false` if `mtimeMs` is missing or `nowMs - mtimeMs` is below `USE_TOUCH_MS`.
  - Sets `now` to `new Date(nowMs)`.
  - Calls `fs.utimesSync(file, now, now)`.
  - Returns `true`.
  **On failure:**
    - Returns `false`.

*Source: [cache.ts:1661–1681](../../../../packages/vibestack/src/cache.ts#L1661-L1681)*

### `projectedEntry(memory, at)`

*Takes `memory` (`Memory`) and `at` (`Entry`); returns `Entry | undefined`.*

Returns `undefined` if `memory.actionProjection` is missing or false or `!isActionEntry(at.name)`, calls `at.name.slice(0, -primaryExtension.length)` (as `raw`), sets `name` to ``action-${sha("projection", raw, memory.actionProjection.version).slice(0, 24)}.jso…`, and returns `{ ...at, name, file: cacheFile(memory.root, name) }`.

*Source: [cache.ts:1682–1687](../../../../packages/vibestack/src/cache.ts#L1682-L1687)*

### `dirGzSet(check, dir)`

*Takes `check` (`Check`) and `dir` (`string`); returns `Set<string>`.*

- Calls `check.dirGzEntries.get(dir)` (as `set`).
- Returns `set` if `set`.
- Updates `set = new Set()`.
- **Tries the following:**
  - **For each `file` in `fs.readdirSync(dir)`:**
    - If `file` ends with `".json.gz"`, calls `set.add(file)`.
  **On failure:** handles it with ``.
- Saves `dir` in `check.dirGzEntries`.
- Returns `set`.

*Source: [cache.ts:1688–1697](../../../../packages/vibestack/src/cache.ts#L1688-L1697)*

### `recallWithMeta(memory, raw)`

*Takes `memory` (`Memory`) and `raw` (`Entry`); returns `{ value: T; stale: boolean; } | undefined`.*

- Calls `projectedEntry(memory, raw)` (as `projected`).
- If `projected` is missing or false, calls `memory.used.add(raw.name)`.
- Calls `checking.getStore()` (as `check`).
- Returns `undefined` if `memory.fresh` or `raw.reusable` is missing or false or `check?.changed` or `check?.closed`.
- Sets `compact` to `projected && readReceiptWithMeta<T>(memory, projected)`.
- Returns `compact` if `compact` is present.
- Calls `memory.used.add(raw.name)`.
- Returns the result of `readReceiptWithMeta<T>(memory, raw)`.

*Source: [cache.ts:1698–1707](../../../../packages/vibestack/src/cache.ts#L1698-L1707)*

### `recall(memory, raw)`

What an entry holds, or undefined. An entry that cannot be read, cut short by a kill or a full disk, is deleted and is a miss.

*Takes `memory` (`Memory`) and `raw` (`Entry`); returns `T | undefined`.*

Returns `recallWithMeta<T>(memory, raw)?.value`.

*Source: [cache.ts:1709–1711](../../../../packages/vibestack/src/cache.ts#L1709-L1711)*

### `resolveSharedCas(root)`

*Takes `root` (`string`); returns `SharedCasInfo`.*

- Calls `checking.getStore()` (as `scope`).
- If `scope?.sharedCas.has(root)`, returns the result of `scope.sharedCas.get(root)`.
- Sets `resolved` to `null`.
- **Tries the following:**
  - Calls `fs.realpathSync(path.resolve(root))` (as `dir`).
  - Sets `start` to `dir`.
  - **For ; ; :**
    - Calls `path.join(dir, ".git")` (as `dotgit`).
    - Calls `fs.lstatSync(dotgit, { throwIfNoEntry: false })` (as `stat`).
    - **If** `stat`:
      - Sets `commonDir` to `undefined`.
      - **If** `stat.isDirectory()`:
        - Updates `commonDir = dotgit`.
      - **Otherwise:**
        - **If** `stat.isFile()`:
          - Calls `/^gitdir:\s*(.+)$/m.exec(fs.readFileSync(dotgit, "utf8"))?.[1]?.trim()` (as `line`).
          - **If** `line`:
            - Calls `path.resolve(dir, line)` (as `gitDir`).
            - Calls `path.join(gitDir, "commondir")` (as `commonFile`).
            - Updates `commonDir = fs.existsSync(commonFile) ? path.resolve(gitDir, fs.readFil…`.
      - **If** `commonDir` and `fs.statSync(commonDir, { throwIfNoEntry: false })?.isDirectory()`:
        - Calls `path.join(commonDir, "vibestack-spec-cache")` (as `casDir`).
        - Sets `fallbackMainCache` to `undefined`.
        - **If** `path.basename(commonDir)` is ".git":
          - Calls `path.dirname(commonDir)` (as `rawMainRoot`).
          - Calls `(() => { try { return fs.realpathSync(rawMainRoot); } catch { return rawMainRoot; } })()` (as `mainRoot`).
          - **If** `mainRoot` is not `dir`:
            - Calls `path.relative(dir, start)` (as `relPkg`).
            - Calls `localCache(root)` (as `localDir`).
            - Calls `path.relative(path.resolve(root), localDir)` (as `relCache`).
            - If `relCache` does not start with `".."` and `!path.isAbsolute(relCache)`, updates `fallbackMainCache = path.join(mainRoot, relPkg, relCache)`.
        - Updates `resolved = { casDir, fallbackMainCache }`.
      - Exits the loop.
    - Calls `path.dirname(dir)` (as `parent`).
    - If `parent` is `dir`, exits the loop.
    - Updates `dir = parent`.
  **On failure:** handles it with ``.
- Saves `root` in `scope?.sharedCas`.
- Returns `resolved`.

*Source: [cache.ts:1713–1763](../../../../packages/vibestack/src/cache.ts#L1713-L1763)*

### `linkOrCloneFile(source, dest)`

*Takes `source` (`string`) and `dest` (`string`); returns `boolean`.*

- Calls `path.dirname(dest)` (as `dir`).
- Sets `tmp` to ``${dest}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.seed``.
- **Tries the following:**
  - Calls `fs.mkdirSync(dir, { recursive: true })`.
  - Tries to call `fs.linkSync(source, tmp)`; if that fails, calls `fs.copyFileSync(source, tmp, fs.constants.COPYFILE_FICLONE)`.
  - Calls `fs.renameSync(tmp, dest)`.
  - Returns `true`.
  **On failure:**
    - Returns `false`.
  **Always afterwards:** calls `fs.rmSync(tmp, { force: true })`.

*Source: [cache.ts:1765–1782](../../../../packages/vibestack/src/cache.ts#L1765-L1782)*

### `writeCacheReceipt(root, file, bytes)`

*Takes `root` (`string`), `file` (`string`), and `bytes` (`Buffer`).*

- Calls `writeWhole(file, bytes)`.
- Calls `path.basename(file)` (as `name`).
- Returns if `!ENTRY.test(name)` or `path.dirname(file)` is not `localCache(root)`.
- Calls `resolveSharedCas(root)` (as `shared`).
- Returns if `shared` is missing or false.
- Calls `path.join(shared.casDir, name)` (as `target`).
- Calls `path.join(shared.casDir, `.tmp-${process.pid}-${Math.random().toString(36).slice(2, 8)}…` (as `casTmp`).
- **Tries the following:**
  - Calls `fs.mkdirSync(shared.casDir, { recursive: true })`.
  - Tries to call `fs.linkSync(file, casTmp)`; if that fails, calls `fs.copyFileSync(file, casTmp, fs.constants.COPYFILE_FICLONE)`.
  - Calls `fs.renameSync(casTmp, target)`.
  **On failure:** handles it with ``.
  **Always afterwards:** calls `fs.rmSync(casTmp, { force: true })`.

*Source: [cache.ts:1784–1803](../../../../packages/vibestack/src/cache.ts#L1784-L1803)*

### `parseReceipt(bytes, decompress)`

*Takes `bytes` (`Buffer`) and `decompress` (`(input: Buffer) => Buffer`); returns `T`.*

Calls `decompress(bytes).toString("utf8")` (as `text`), calls `text.indexOf("\n")` (as `held`), throws `Error` (`"an entry without its key"`) if `held` is below `0`, and returns the result of `JSON.parse(text.slice(held + 1))`.

*Source: [cache.ts:1805–1810](../../../../packages/vibestack/src/cache.ts#L1805-L1810)*

### `readReceiptWithMeta(memory, name, file)`

*Accepts props `memory` (`Memory`), `name`, and `file`; returns `{ value: T; stale: boolean; } | undefined`.*

- Calls `checking.getStore()` (as `check`).
- Calls `file.slice(0, -primaryExtension.length)` (as `fileBase`).
- Calls `name.slice(0, -primaryExtension.length)` (as `nameBase`).
- Calls `path.dirname(file)` (as `dir`).
- Sets `isLocal` to `dir === localCache(memory.root)`.
- Sets `expired` to `Date.now() - 30 * 24 * 60 * 60 * 1000`.
- **For each `[extension, decompress]` in `formats`:**
  - Sets `actual` to ``${nameBase}.${extension}``.
  - Sets `stored` to ``${fileBase}.${extension}``.
  - If `extension` is "gz" and `check` and `!dirGzSet(check, dir).has(actual)`, skips to the next iteration.
  - Sets `bytes` to `undefined`.
  - Sets `mtimeMs` to `undefined`.
  - Sets `value` to `undefined`.
  - Sets `pending` to `check?.pending.get(stored) ?? check?.pendingDafny.get(stored)`.
  - **If** `pending`:
    - Updates `bytes = pending.bytes`.
    - Updates `mtimeMs = Date.now()`.
  - **Otherwise:**
    - Sets `fd` to `undefined`.
    - **Tries the following:**
      - Updates `fd = fs.openSync(stored, "r")`.
      - Updates `mtimeMs = fs.fstatSync(fd).mtimeMs`.
      - Updates `bytes = fs.readFileSync(fd)`.
      **On failure:**
        - Updates `bytes = undefined`.
      **Always afterwards:**
        - **If** `fd` is present:
          - Tries to call `fs.closeSync(fd)`; if that fails, handles it with ``.
    - **If** `bytes` is missing and `extension` is "zst" and `isLocal` and `!sharedCache(name)`:
      - Calls `resolveSharedCas(memory.root)` (as `shared`).
      - Sets `casFile` to `path.join(shared.casDir, actual)` when `shared`, otherwise `undefined`.
      - Sets `sources` to `shared ? [casFile!, ...(shared.fallbackMainCache ? [path.join(shared.fallbackMainCa…`.
      - **For each `source` in `sources`:**
        - Sets `srcFd` to `undefined`.
        - Sets `srcBytes` to `undefined`.
        - Sets `srcMtimeMs` to `undefined`.
        - **Tries the following:**
          - Updates `srcFd = fs.openSync(source, "r")`.
          - Calls `fs.fstatSync(srcFd)` (as `stat`).
          - If `!stat.isFile()` or `stat.mtimeMs` is below `expired`, skips to the next iteration.
          - Updates `srcMtimeMs = stat.mtimeMs`.
          - Updates `srcBytes = fs.readFileSync(srcFd)`.
          **On failure:**
            - Skips to the next iteration.
          **Always afterwards:**
            - **If** `srcFd` is present:
              - Tries to call `fs.closeSync(srcFd)`; if that fails, handles it with ``.
        - **Tries the following:**
          - Updates `value = parseReceipt<T>(srcBytes, decompress)`.
          **On failure:**
            - If `source` is `casFile`, calls `fs.rmSync(source, { force: true })`.
            - Skips to the next iteration.
        - Updates `bytes = srcBytes`.
        - Updates `mtimeMs = srcMtimeMs`.
        - If `linkOrCloneFile(source, stored)` and `casFile` and `source` is not `casFile`, calls `linkOrCloneFile(stored, casFile)`.
        - Exits the loop.
    - If `bytes` is missing, skips to the next iteration.
  - **If** `value` is missing:
    - **Tries the following:**
      - Updates `value = parseReceipt<T>(bytes, decompress)`.
      **On failure:**
        - Calls `fs.rmSync(stored, { force: true })`.
        - If `extension` is "gz" and `check`, removes `actual` from `dirGzSet(check, dir)`.
        - Skips to the next iteration.
  - Calls `use(memory, actual, mtimeMs)` — Entries are deleted when unused for a while (see collectGarbage), so a hit says the entry is in use. (as `stale`).
  - Calls `memory.captureReceipt?.({ name: actual, bytes })`.
  - Returns `{ value, stale }`.
- Returns `undefined`.

*Source: [cache.ts:1812–1892](../../../../packages/vibestack/src/cache.ts#L1812-L1892)*

### `store(memory, raw, value, source?)`

Remember `value` under an entry, unless this process cannot say which tools computed it: then the next check computes it again.

*Takes `memory` (`Memory`), `raw` (`Entry`), `value`, and optional `source` (`{ program: Program; began: number } | "dafny"`).*

- Sets `{ evaluator, reusable }` to `raw`.
- Calls `projectedEntry(memory, raw)` (as `projected`).
- If `projected` is missing or false, calls `memory.used.add(raw.name)`.
- Calls `checking.getStore()` (as `check`).
- Returns if `isUnsure()` or `check?.changed` or `check?.closed` or `reusable` is missing or false.
- **If** `evaluator`:
  - **If** `check`:
    - Calls `check.verify.add(evaluator)`.
  - **Otherwise:**
    - Returns if `!evaluator.unchanged()`.
- Sets `action` to `undefined` when `source` is "dafny", otherwise `source`.
- **If** `action`:
  - **If** `check` is missing or false:
    - Returns if `!action.program.unchanged()`.
    - Returns if `!verifyIsolatedProgram(action.program)`.
  - **Otherwise:**
    - **If** `check.isolatedVerified` does not contain `action.program`:
      - **If** `!verifyIsolatedProgram(action.program)`:
        - Updates `check.changed = true`.
        - Calls `resetPending(check)`.
        - Throws `InstallationChanged`.
- Sets `compact` to `projected && memory.actionProjection?.encode(value)`.
- Sets `{ name, file }` to `projected` when `projected` and `compact` is present, otherwise `raw`.
- Calls `zstdFast(`${JSON.stringify({ ...raw.why, at: new Date().toISOString() } satisfies Why)}…` (as `bytes`).
- Calls `memory.used.add(name)`.
- Updates `memory.wrote = true`.
- Calls `sharedCache(name)?.used.add(name)`.
- **If** `check` and `source` is "dafny" or `/^(?:prove|tests|traces|explore)-/.test(raw.name)`:
  - If `/^(?:tests|traces|explore)-/.test(raw.name)`, updates `check.dafnyNeedsAll = true`.
  - Updates `check.dafnyBytes += bytes.length - (check.pendingDafny.get(file)?.bytes.length …`.
  - Saves `file` in `check.pendingDafny`.
  - If `pendingLimit(check)`, calls `publishDafny(check, false)`.
  - Calls `memory.captureReceipt?.({ name, bytes })`.
  - Returns.
- **If** `action`:
  - Calls `check?.verify.add(action.program)`.
- **Otherwise:**
  - **If** `check` and `raw.name` starts with `"simulate-"`:
    - Calls `check.programs.get(`quint\0${path.resolve(memory.root)}`)` (as `quint`).
    - If `quint?.id`, calls `check.verify.add(quint)`.
- **If** `!check?.verify.size`:
  - Calls `writeCacheReceipt(memory.root, file, bytes)`.
- **Otherwise:**
  - Updates `check.bytes += bytes.length - (check.pending.get(file)?.bytes.length ?? 0)`.
  - Saves `file` in `check.pending`.
  - Calls `performance.now()` (as `now`).
  - If `action` is missing or false or `pendingLimit(check)` or `now - check.lastPublished` is at least `PUBLISH_INTERVAL_MS` or `(now - action.began` is at least `PUBLISH_INTERVAL_MS && now - c…`, calls `publishChecked(check)`.
- Calls `memory.captureReceipt?.({ name, bytes })`.

*Source: [cache.ts:1894–1949](../../../../packages/vibestack/src/cache.ts#L1894-L1949)*

### `remembered(memory, at, produce, keep, schedule?)`

`produce()`, or what it returned the last time for the same key, if that was worth keeping. This is what keeps a check, and an accept, proportional to what changed; only a nightly check reads none of it. Every entry read or written is recorded as used, so that a full check keeps its results while pruning older branches and profiles. A result also names the entries its producer used, the runs of tools beneath it, and a hit keeps those in use too: a change to these tools asks for the result again, and finds the runs still there. Work delayed by a queue reads the same entry once more on admission.

*Takes `memory` (`Memory`), `at` (`Entry | Promise<Entry>`), `produce` (`(memory: Memory) => T | Promise<T>`), `keep` (`(result: T) => boolean`), and optional `schedule` (`(work: (waited: boolean) => Promise<T>) => Promise<T>`); asynchronously returns `Promise<T>`.*

- Sets `e` to `at`.
- Calls `recallWithMeta<{ result: T; used: string[] }>(memory, e)` (as `hit`).
- **If** `hit` is present:
  - **If** `hit.stale`:
    - **For each `name` in `hit.value.used`:**
      - Calls `use(memory, name)` — Entries are deleted when unused for a while (see collectGarbage), so a hit says the entry is in use..
  - **Otherwise:**
    - **For each `name` in `hit.value.used`:**
      - Calls `memory.used.add(name)`.
      - Calls `sharedCache(name)?.used.add(name)`.
  - Returns `hit.value.result`.
- Sets `compute` to `async () => { const own: Memory = { ...memory, used: new Set(), wrote: false }; con…`.
- Returns `schedule ? schedule((waited) => waited ? remembered(memory, e, produce, keep) : compute()…`.

*Source: [cache.ts:1959–1983](../../../../packages/vibestack/src/cache.ts#L1959-L1983)*

### `isActionEntry(name)`

*Takes `name` (`string`); returns `boolean`.*

Returns `name.startsWith("action-") && ENTRY.test(name)`.

*Source: [cache.ts:1986](../../../../packages/vibestack/src/cache.ts#L1986)*

### `openCache(root, cache?)`

The cache directory of a project, made if it is not there. Cross-worktree sharing happens read-through via `<git-common-dir>/vibestack-spec-cache/` on miss, avoiding eager cloning and `git` subprocess forks.

*Takes `root` (`string`) and optional `cache` (`string`); returns `string`.*

Calls `fs.mkdirSync(cache, { recursive: true })`, then returns `cache`.

*Source: [cache.ts:1992–1995](../../../../packages/vibestack/src/cache.ts#L1992-L1995)*

### `leaves(parts)`

*Takes `parts` (`Record<string, string>`); returns `Map<string, string>`.*

- Sets `found` to `new Map<string, string>()`.
- Sets `walk` to `(at: string, value: unknown) => { if (value !== null && typeof value === "object") …`.
- **For each `[name, part]` in `Object.entries(parts)`:**
  - Sets `value` to `part`.
  - **If** `/^[[{]/.test(part)`:
    - Tries to updates `value = JSON.parse(part)`; if that fails, handles it with ``.
  - Calls `walk(name, value)`.
- Returns `found`.

*Source: [cache.ts:2003–2015](../../../../packages/vibestack/src/cache.ts#L2003-L2015)*

### `isWhy(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "object" && value !== null && "stage" in value && STAGES.some((stage) =>…`.

*Source: [cache.ts:2017–2020](../../../../packages/vibestack/src/cache.ts#L2017-L2020)*

### `keyedEntries(root)`

How each entry in the project's cache was keyed: its first line, or nothing for an entry that cannot be read.

*Takes `root` (`string`); returns `{ name: string; why: Why; }[]`.*

Calls `cacheDirectory(root)` (as `directory`), returns `[]` if `!fs.existsSync(directory)`, and returns the result of `fs.readdirSync(directory).filter((name) => ENTRY.test(name)).sort().flatMap((name) => {…`.

*Source: [cache.ts:2023–2036](../../../../packages/vibestack/src/cache.ts#L2023-L2036)*

### `explainMisses(root)`

Why the cache missed: for each entry written for a subject that already had one, the parts of its key that differ from the nearest earlier entry for that subject, and how often each part differed. A subject whose spec changed shows its input; one whose tools or verifier changed shows that part, down to the value inside it.

*Takes `root` (`string`); returns `{ entries: number; misses: Miss[]; parts: Record<string, number>; }`.*

- Calls `keyedEntries(root)` — How each entry in the project's cache was keyed: its first line, or nothing for an entry that cannot be read. (as `keyed`).
- Sets `subjects` to `new Map<string, typeof keyed>()`.
- **For each `e` in `keyed`:**
  - Sets `subject` to ``${e.why.stage}\0${e.why.subject}``.
  - Calls `subjects.get(subject)` (as `group`).
  - **If** `group`:
    - Appends `e` to `group`.
  - **Otherwise:**
    - Saves `subject` in `subjects`.
- Sets `misses` to `[]`.
- **For each `group` in `subjects.values()`:**
  - If `group.length` is below `2`, skips to the next iteration.
  - Calls `group.sort((a, b) => a.why.at.localeCompare(b.why.at) || a.name.localeCompare(b.name))` (as `sorted`).
  - Sets `window` to `sorted.slice(-32)` when `sorted.length` exceeds `32`, otherwise `sorted`.
  - Calls `window.map((e) => ({ ...e, leaves: leaves(e.why.parts) }))` (as `ordered`).
  - **For let i = 1; i < ordered.length; i++:**
    - Sets `later` to `ordered[i]`.
    - Sets `bestEarlier` to `ordered[0]`.
    - Sets `bestChanged` to `undefined`.
    - **For let j = 0; j < i; j++:**
      - Sets `earlier` to `ordered[j]`.
      - Sets `changed` to `[]`.
      - Sets `exceeded` to `false`.
      - Sets `limit` to `bestChanged?.length ?? Infinity`.
      - **For each `[part, before]` in `earlier.leaves`:**
        - Calls `later.leaves.get(part)` (as `after`).
        - **If** `before` is not `after`:
          - Appends `{ part, before, after }` to `changed`.
          - **If** `changed.length` is at least `limit`:
            - Updates `exceeded = true`.
            - Exits the loop.
      - **If** `exceeded` is missing or false:
        - **For each `[part, after]` in `later.leaves`:**
          - **If** `earlier.leaves` does not contain `part`:
            - Appends `{ part, before: undefined, after }` to `changed`.
            - **If** `changed.length` is at least `limit`:
              - Updates `exceeded = true`.
              - Exits the loop.
      - **If** `exceeded` is missing or false and `changed.length` is below `limit`:
        - Updates `bestEarlier = earlier`.
        - Updates `bestChanged = changed`.
        - If `changed` is empty, exits the loop.
    - Appends `{ stage: later.why.stage, subject: later.why.subject, at: l…` to `misses`.
- Sets `parts` to `{}`.
- **For each `{ changed }` in `misses`:**
  - **For each `{ part }` in `changed`:**
    - Updates `parts[part] = (parts[part] ?? 0) + 1`.
- Returns `{ entries: keyed.length, misses: misses.sort((a, b) => a.at.localeCompare(b.at)), parts }`.

*Source: [cache.ts:2043–2094](../../../../packages/vibestack/src/cache.ts#L2043-L2094)*

### `pruneSharedCas(root, inUse)`

*Takes `root` (`string`) and `inUse` (`ReadonlySet<string>`).*

- Calls `resolveSharedCas(root)` (as `shared`).
- Returns if `shared` is missing or false or `!fs.existsSync(shared.casDir)`.
- Calls `path.join(shared.casDir, ".pruned")` (as `stampFile`).
- Calls `fs.lstatSync(stampFile, { throwIfNoEntry: false })` (as `stampStat`).
- Returns if `stampStat` and `Date.now() - stampStat.mtimeMs` is below `SHARED_CAS_PRUNE_INTERVAL_MS`.
- Calls `tryLock(path.join(shared.casDir, "lock"))` (as `release`).
- Returns if `release` is a number.
- **Runs with guaranteed cleanup:**
  - Calls `pruneCache(shared.casDir, inUse, (name) => ENTRY.test(name), undefined, true, SHARED_CA…`.
  - Tries to call `fs.writeFileSync(stampFile, "")`; if that fails, handles it with ``.
  **Always afterwards:** calls `release()`.

*Source: [cache.ts:2100–2114](../../../../packages/vibestack/src/cache.ts#L2100-L2114)*

### `pruneProofShared(root)`

*Takes `root` (`string`).*

- Calls `path.join(root, "gen", "proof", ".shared")` (as `dir`).
- Returns if `!fs.existsSync(dir)`.
- Calls `Date.now()` (as `now`).
- Sets `expired` to `now - 30 * 24 * 60 * 60 * 1000`.
- Sets `recentGrace` to `now - VIEW_RECENT_GRACE_MS`.
- **Tries the following:**
  - **For each `name` in `fs.readdirSync(dir)`:**
    - Calls `path.join(dir, name)` (as `file`).
    - Calls `fs.lstatSync(file, { throwIfNoEntry: false })` (as `stat`).
    - If `stat` is missing or false, skips to the next iteration.
    - Sets `isTmp` to `name.endsWith(".tmp") || name.startsWith(".tmp-")`.
    - If `isTmp ? stat.mtimeMs < recentGrace : stat.mtimeMs < expired`, calls `fs.rmSync(file, { recursive: true, force: true })`.
  **On failure:** handles it with ``.

*Source: [cache.ts:2116–2133](../../../../packages/vibestack/src/cache.ts#L2116-L2133)*

### `collectGarbage(memory, conservative?)`

Keep recent branches and profiles for a month, within the larger of 256 MiB and three times what this check uses; never evict this check's entries.

*Takes `memory` (`Memory`) and optional `conservative` (`boolean`).*

Calls `pruneCache(localCache(memory.root), memory.used, undefined, undefined, conservative)`, calls `pruneSharedCas(memory.root, memory.used)`, and calls `pruneProofShared(memory.root)`.

*Source: [cache.ts:2136–2140](../../../../packages/vibestack/src/cache.ts#L2136-L2140)*

### `isTransientCacheTemp(name)`

*Takes `name` (`string`); returns `boolean`.*

Returns `name.endsWith(".tmp") || name.endsWith(".seed") || name.startsWith(".tmp-")`.

*Source: [cache.ts:2142](../../../../packages/vibestack/src/cache.ts#L2142)*

### `pruneCache(directory, inUse, owns?, maxEntries?, conservative?, baseBudget?)`

*Takes `directory` (`string`), `inUse` (`ReadonlySet<string>`), optional `owns` (`(name: string) => boolean`), optional `maxEntries` (`number`), optional `conservative` (`boolean`), and optional `baseBudget` (`number`).*

- Returns if `!fs.existsSync(directory)`.
- Calls `Date.now()` (as `now`).
- Sets `expired` to `now - 30 * 24 * 60 * 60 * 1000`.
- Sets `recentGrace` to `now - VIEW_RECENT_GRACE_MS`.
- Sets `retained` to `[]`.
- **For each `name` in `fs.readdirSync(directory)`:**
  - If `name` is "lock" or `name` is "gen-manifest.json" or `name` is "check-manifest.json" or `name` is ".pruned", skips to the next iteration.
  - Calls `isTransientCacheTemp(name)` (as `transient`).
  - If `transient` is missing or false and `owns` and `!owns(name)`, skips to the next iteration.
  - Calls `path.join(directory, name)` (as `file`).
  - Calls `fs.lstatSync(file, { throwIfNoEntry: false })` (as `stat`).
  - If `stat` is missing or false, skips to the next iteration.
  - **If** `transient`:
    - If `stat.mtimeMs` is below `recentGrace`, calls `fs.rmSync(file, { recursive: true, force: true })`.
    - Skips to the next iteration.
  - Calls `inUse.has(name)` (as `used`).
  - **If** `used` is missing or false and `owns` is missing or false and `!ENTRY.test(name)` or `!stat.isFile()` or `stat.mtimeMs` is below `expired`:
    - Calls `fs.rmSync(file, { recursive: true, force: true })`.
  - **Otherwise:**
    - Appends `{ file, size: stat.size, touched: stat.mtimeMs, used }` to `retained`.
- Calls `retained.reduce((total, entry) => total + entry.size, 0)` (as `bytes`).
- Sets `count` to `retained.length`.
- Calls `Math.max(baseBudget, 3 * retained.reduce((total, entry) => total + (entry.used ? entry.…` (as `budget`).
- **For each `entry` in `retained.filter((entry) => !entry.used).sort((a, b) => a.to…`:**
  - If `conservative` and `entry.touched` is at least `recentGrace`, exits the loop.
  - Sets `overBytes` to `bytes > budget`.
  - Sets `overCount` to `maxEntries !== undefined && count > maxEntries && entry.touched < recentGrace`.
  - If `overBytes` is missing or false and `overCount` is missing or false, exits the loop.
  - Calls `fs.rmSync(entry.file, { force: true })`.
  - Updates `bytes -= entry.size`.
  - Decrements `count`.

*Source: [cache.ts:2144–2178](../../../../packages/vibestack/src/cache.ts#L2144-L2178)*
