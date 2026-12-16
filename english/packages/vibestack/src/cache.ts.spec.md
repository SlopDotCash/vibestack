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

Delegates to `zstdCompressSync(input, ZSTD_FAST)`.

*Source: [cache.ts:35](../../../../packages/vibestack/src/cache.ts#L35)*

### `zstdDecompressBounded(input)`

*Takes `input` (`Buffer`).*

Delegates to `zstdDecompressSync(input, { maxOutputLength: MAX_DECOMPRESS_BYTES })`.

*Source: [cache.ts:36](../../../../packages/vibestack/src/cache.ts#L36)*

### `gunzipBounded(input)`

*Takes `input` (`Buffer`).*

Delegates to `gunzipSync(input, { maxOutputLength: MAX_DECOMPRESS_BYTES })`.

*Source: [cache.ts:37](../../../../packages/vibestack/src/cache.ts#L37)*

### `hashFileBytes(file)`

*Takes `file` (`string`).*

Delegates to `createHash("sha256").update(fs.readFileSync(file)).digest("hex")`.

*Source: [cache.ts:38](../../../../packages/vibestack/src/cache.ts#L38)*

### `inSteadyCheck()`

*Returns `boolean`.*

Returns `!!checking.getStore()`.

*Source: [cache.ts:67](../../../../packages/vibestack/src/cache.ts#L67)*

### `USE_TOUCH_MS`

*Returns `number`.*

Sets the use touch milliseconds (`USE_TOUCH_MS`) to `24 * 60 * 60 * 1000`.

*Source: [cache.ts:69](../../../../packages/vibestack/src/cache.ts#L69)*

### `pendingLimit(check)`

*Takes `check` (`Check`); returns `boolean`.*

Returns whether `check.pending.size + check.pendingDafny.size` is at least the maximum pending entries (`MAX_PENDING_ENTRIES`) or `check.bytes + chec…`.

*Source: [cache.ts:75–77](../../../../packages/vibestack/src/cache.ts#L75-L77)*

### `includePrograms(check, scope?)`

*Takes `check` (`Check`) and optional `scope` (`"all" | "lsc"`).*

- For each `[key, program]` in `check.programs`:
  - If `program?.id`, if the scope is "all" or the key starts with "lsc\0", calls `check.verify.add(program)`.
- When the scope is "all":
  - Walks through each evaluator in `check.evaluators.values()`:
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

- When the scope is "all":
  - Calls `includePrograms(check, "all")`.
- Otherwise:
  - If the scope is "lsc", calls `includePrograms(check, "lsc")`.
- Calls `[...check.verify].some((tool) => !tool.unchanged())`.
- Returns true if the replaced is missing and the check's changed is missing.
- Updates `check.changed = true`.
- Calls `resetPending(check)`.
- Throws `InstallationChanged` if the replaced exists.
- Returns false.

*Source: [cache.ts:98–107](../../../../packages/vibestack/src/cache.ts#L98-L107)*

### `publishChecked(check?)`

*Takes optional `check`.*

- Returns if the check is missing.
- Returns if `!verifyPrograms(check, "none")` or the check's pending size is missing.
- For each `[file, { root, bytes }]` in `check.pending`:
  - Calls `writeCacheReceipt(root, file, bytes)`.
- Calls `check.pending.clear()`.
- Calls `check.verify.clear()`.
- Updates `check.bytes = 0`.
- Updates `check.lastPublished = performance.now()`.

*Source: [cache.ts:109–117](../../../../packages/vibestack/src/cache.ts#L109-L117)*

### `publishDafny(check, complete?)`

*Takes `check` (`Check`) and optional `complete` (`boolean`).*

- Sets the scope to "all" when the complete exists or `check.dafnyNeedsAll`, otherwise "lsc".
- When the scope is "all":
  - Returns if `!verifyPrograms(check, "all")`.
- Otherwise:
  - Sets the lsc tools to an empty list.
  - For each `[key, program]` in `check.programs`:
    - If `program?.id` and the key starts with "lsc\0", appends the program to the lsc tools.
  - Calls `lscTools.some((tool) => !tool.unchanged())`.
  - When the replaced exists or `check.changed`:
    - Updates `check.changed = true`.
    - Calls `resetPending(check)`.
    - Throws `InstallationChanged` if the replaced exists.
    - Returns.
- Sets the installed to the check's installation.
- When the installed exists and `installed.files ? !installed.unchanged() : checking.exit(installation).at !== installed.at` or `(check.solverAt` is not `undefine…`:
  - Updates `check.changed = true`.
  - Calls `resetPending(check)`.
  - Throws `InstallationChanged`.
- For each `[file, { root, bytes }]` in `check.pendingDafny`:
  - Calls `writeCacheReceipt(root, file, bytes)`.
- Calls `check.pendingDafny.clear()`.
- Updates `check.dafnyBytes = 0`.
- Updates `check.dafnyNeedsAll = false`.

*Source: [cache.ts:119–147](../../../../packages/vibestack/src/cache.ts#L119-L147)*

### `certifyInstallation()`

- Calls `checking.getStore()`.
- Returns if the check is missing.
- Calls `publishDafny(check, true)`.
- Throws `InstallationChanged` if `check.changed`.
- For each `[file, { root, bytes }]` in `check.pending`:
  - Calls `writeCacheReceipt(root, file, bytes)`.
- Calls `resetPending(check)`.
- Updates `check.certified = true`.

*Source: [cache.ts:149–157](../../../../packages/vibestack/src/cache.ts#L149-L157)*

### `installation()`

*Returns `DafnyInstall | { at: string; files?: undefined; }`.*

Calls `checking.getStore()`, then returns `scope ? (scope.installation ??= readDafnyInstallation()) : readDafnyInstallation()`.

*Source: [cache.ts:159–162](../../../../packages/vibestack/src/cache.ts#L159-L162)*

### `steady(run)`

Run a check, which reads Dafny's installation once: its final certification checks that installation even after a wholly warm run.

*Takes `run` (`() => Promise<T>`).*

Delegates to `withCheckMemo(() => { const check: Check = { programs: new Map(), evaluators: currentCh…`.

*Source: [cache.ts:164–191](../../../../packages/vibestack/src/cache.ts#L164-L191)*

### `withStableInstallation(attempt)`

*Takes `attempt` (`() => Promise<T>`); asynchronously returns `Promise<T>`.*

- For let retries = 0; ; retries++:
  - Tries to delegates to `steady(attempt)` (Run a check, which reads Dafny's installation once: its final certification checks that installation even after a wholly warm run.); if that fails, throws `error` if `!(error instanceof InstallationChanged)` or the retries is 2.

*Source: [cache.ts:193–199](../../../../packages/vibestack/src/cache.ts#L193-L199)*

### `perCheck(read)`

*Takes `read` (`() => Promise<T>`); returns `() => Promise<T>`.*

- Sets the known to whether `new WeakMap<Check, Promise<T>>()`.
- Calls `checking.getStore()`.
- If the scope is missing, delegates to `read()`.
- Looks up the scope in the known.
- If the result is missing, saves the scope in the known.
- Returns the result.

*Source: [cache.ts:201–210](../../../../packages/vibestack/src/cache.ts#L201-L210)*

### `toolScriptName(tool)`

*Takes `tool` (`keyof typeof TOOL_PACKAGES`); returns `"simulator" | "lsc-worker"`.*

Returns tool === "quint" ? "simulator" : "lsc-worker.

*Source: [cache.ts:216](../../../../packages/vibestack/src/cache.ts#L216)*

### `toolScriptPath(tool)`

*Takes `tool` (`keyof typeof TOOL_PACKAGES`).*

Delegates to `path.join(import.meta.dirname, `${toolScriptName(tool)}${ext}`)`.

*Source: [cache.ts:217](../../../../packages/vibestack/src/cache.ts#L217)*

### `isSkippedToolFile(pkgName, entryName)`

*Takes `pkgName` (`string`) and `entryName` (`string`); returns `boolean`.*

Returns whether `/\.map$/i.test(entryName)` or `/\.md$/i.test(entryName)` or `SKIPPED_DOC_NAME.test(entryName)…`.

*Source: [cache.ts:219–223](../../../../packages/vibestack/src/cache.ts#L219-L223)*

### `pkgDigestsFile()`

Delegates to `path.join(path.dirname(LASTING), "programs", ".pkg-digests.json")`.

*Source: [cache.ts:230](../../../../packages/vibestack/src/cache.ts#L230)*

### `loadPkgDigests()`

*Returns `Record<string, PkgDigestEntry>`.*

- Returns the package digests cache if the package digests cache exists.
- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(pkgDigestsFile(), "utf8"))`.
  - When the raw exists and the raw is an object:
    - Sets the valid to an empty object.
    - For each `[k, v]` in `Object.entries(raw)`:
      - If the v exists and the v is an object and `"sig" in v` and `"digest" in v` and the v's sig is a string and the v's digest is a string, updates `valid[k] = { sig: v.sig, digest: v.digest, at: "at" in v && typeof v.a…`.
    - Updates the package digests cache to the valid.
    - Returns the valid.
  On failure: handles it with ``.
- Updates the package digests cache to an empty object.
- Returns the package digests cache.

*Source: [cache.ts:232–249](../../../../packages/vibestack/src/cache.ts#L232-L249)*

### `flushPkgDigests()`

- Returns if the package digests dirty is missing or the package digests cache is missing.
- Calls `pkgDigestsFile()`.
- Sets the release to nothing (`undefined`).
- Tries the following:
  - Calls `fs.mkdirSync(path.dirname(file), { recursive: true })`.
  - Updates the release to `tryLock(`${file}.lock`)`.
  - Returns if the release is a number.
  - Sets the disk to an empty object.
  - Tries the following:
    - Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
    - If the parsed exists and the parsed is an object, updates the disk to whether `parsed as Record<string, PkgDigestEntry>`.
    On failure: handles it with ``.
  - Calls `Object.entries({ ...disk, ...pkgDigestsCache }) .sort(([, a], [, b]) => (b.at ?? 0) - (…`.
  - Calls `writeWhole(file, JSON.stringify(Object.fromEntries(merged)))`.
  - Updates the package digests dirty to false.
  On failure: handles it with ``.
  Always afterwards: if the release is a function, calls `release()`.

*Source: [cache.ts:251–272](../../../../packages/vibestack/src/cache.ts#L251-L272)*

### `cachedPkgDigest(dir, sig, compute)`

*Takes `dir` (`string`), `sig` (`string`), and `compute` (`() => string`); returns `string`.*

- Calls `loadPkgDigests()`.
- Sets the known to the entry for the directory in table.
- When the known exists and the known's sig is the sig:
  - Updates `known.at = Date.now()`.
  - Returns the known's digest.
- Calls `compute()`.
- Updates `table[dir] = { sig, digest, at: Date.now() }`.
- Updates the package digests dirty to true.
- When the package digests hooked is missing:
  - Updates the package digests hooked to true.
  - Calls `process.once("exit", flushPkgDigests)`.
- Returns the digest.

*Source: [cache.ts:274–289](../../../../packages/vibestack/src/cache.ts#L274-L289)*

### `packageName(name)`

*Takes `name` (`string`); returns `boolean`.*

Delegates to `/^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/i.test(name)`.

*Source: [cache.ts:291](../../../../packages/vibestack/src/cache.ts#L291)*

### `nodeFlags()`

*Returns `string`.*

Delegates to `JSON.stringify(NODE_FLAGS.map((name) => process.env[name] ?? ""))`.

*Source: [cache.ts:293](../../../../packages/vibestack/src/cache.ts#L293)*

### `isoIndexPath(index)`

*Takes `index` (`string`); returns `string`.*

Delegates to `index.replace(/\.json\.zst$/, ".iso.zst")`.

*Source: [cache.ts:298](../../../../packages/vibestack/src/cache.ts#L298)*

### `viewManifestPath(view)`

*Takes `view` (`string`).*

Delegates to `path.join(view, ".iso-manifest.zst")`.

*Source: [cache.ts:299](../../../../packages/vibestack/src/cache.ts#L299)*

### `leasesDir(cacheDir)`

*Takes `cacheDir` (`string`).*

Delegates to `path.join(cacheDir, "programs", ".leases")`.

*Source: [cache.ts:300](../../../../packages/vibestack/src/cache.ts#L300)*

### `locksDir(cacheDir)`

*Takes `cacheDir` (`string`).*

Delegates to `path.join(cacheDir, "programs", ".locks")`.

*Source: [cache.ts:301](../../../../packages/vibestack/src/cache.ts#L301)*

### `acquireViewLease(cacheDir, viewName)`

*Takes `cacheDir` (`string`) and `viewName` (`string`).*

- Calls `leasesDir(cacheDir)`.
- Calls `path.join(dir, `${viewName}.${process.pid}`)`.
- Returns if the active leases already contains the lease.
- Calls `acquireProgramLock(path.join(locksDir(cacheDir), "prune.lock"))`.
- Runs with guaranteed cleanup:
  - Calls `fs.mkdirSync(dir, { recursive: true })`.
  - Calls `fs.writeFileSync(lease, "")`.
  - Adds the lease to the active leases.
  - When the lease exit hooked is missing:
    - Updates the lease exit hooked to true.
    - Calls `process.once("exit", () => { for (const file of activeLeases) { try { fs.rmSync(file, {…`.
  Always afterwards: calls `release?.()`.

*Source: [cache.ts:305–326](../../../../packages/vibestack/src/cache.ts#L305-L326)*

### `writeOnceAtomic(target, bytes, expectedDigest)`

*Takes `target` (`string`), `bytes` (`Buffer`), and `expectedDigest` (`string`).*

- Sets the temporary to ``${target}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.tmp``.
- Runs with guaranteed cleanup:
  - Calls `fs.writeFileSync(tmp, bytes)`.
  - Tries the following:
    - Calls `fs.linkSync(tmp, target)`.
    - Returns.
    If `error (error)` occurs:
      - Returns if `(error as NodeJS.ErrnoException).code` is "EEXIST" and `hashFileBytes(target)` is the expected digest.
  Always afterwards: calls `fs.rmSync(tmp, { force: true })`.
- Calls `writeWhole(target, bytes)`.

*Source: [cache.ts:328–342](../../../../packages/vibestack/src/cache.ts#L328-L342)*

### `buildSourceDirs(graphDirs, isolatedRoot)`

*Takes `graphDirs` (`readonly string[]`) and `isolatedRoot` (`string`); returns `{ prefix: string; dst: any; }[]`.*

Delegates to `graphDirs.map((dir, index) => ({ prefix: dir + path.sep, dst: path.join(isolatedRoot, "…`.

*Source: [cache.ts:344–349](../../../../packages/vibestack/src/cache.ts#L344-L349)*

### `verifyHardlinkCtimeOnly(file, prevDev, prevIno, prevSize, prevMtimeNs, ownerMode, sourceDirs)`

*Takes `file` (`string`), `prevDev` (`bigint`), `prevIno` (`bigint`), `prevSize` (`bigint`), `prevMtimeNs` (`bigint`), `ownerMode` (`bigint`), and `sourceDirs` (`readonly { prefix: string; dst: string }[]`).*

- Sets the real file to nothing (`undefined`).
- Sets the stat to nothing (`undefined`).
- Tries the following:
  - Updates the stat to `fs.statSync(file, { bigint: true })`.
  - Returns nothing (`undefined`) if `!stat.isFile()` or the stat's nlink is below `2n`.
  - Returns nothing (`undefined`) if the stat's dev is not the previous dev or the stat's ino is not the previous ino or the stat's size is not the previous size or the stat's mtime ns is not the previous mtime ns or `(stat.mode & 0o700n)` is not the owner mode.
  - Updates the real file to `fs.realpathSync(file)`.
  On failure:
    - Returns nothing (`undefined`).
- Finds the entry in the source dirs where the real file starts with entry.prefix.
- Returns nothing (`undefined`) if the owner is missing.
- Calls `path.join(owner.dst, realFile.slice(owner.prefix.length))`.
- Tries the following:
  - Calls `fs.statSync(copyPath, { bigint: true })`.
  - Returns nothing (`undefined`) if `!copyStat.isFile()` or the owner mode is not `(copyStat.mode & 0o700n)`.
  - Returns nothing (`undefined`) if `!fs.readFileSync(file).equals(fs.readFileSync(copyPath))`.
  - Calls `fs.statSync(file, { bigint: true })`.
  - Returns nothing (`undefined`) when `!after.isFile()` or the after's dev is not the previous dev or the after's ino is not the previous ino or the after's size is not the previous size or the after's mtime ns is not the previous mtime ns or `(after.mod…`, otherwise returns the after.
  On failure:
    - Returns nothing (`undefined`).

*Source: [cache.ts:351–379](../../../../packages/vibestack/src/cache.ts#L351-L379)*

### `verifyObservedFiles(observations, links, graph, isolatedRoot)`

*Takes `observations` (`Map<string, string>`), `links` (`Map<string, string>`), `graph` (`readonly { dir: string }[]`), and `isolatedRoot` (`string`); returns `boolean`.*

- Returns true if `sameFiles(observations, links)`.
- Returns false if `!sameFiles([], links)`.
- Calls `buildSourceDirs(graph.map((node) => node.dir), isolatedRoot)`.
- For each `[file, expectedStamp]` in `observations`:
  - Calls `fileStamp(file)`.
  - When the current is not the expected stamp:
    - Returns false if the expected stamp is missing or the current is missing.
    - Calls `expectedStamp.split(":")`.
    - Calls `current.split(":")`.
    - Returns false if the previous' length is not 6 or the next's length is not 6 or the first item in the previous is not the first item in the next or `prev[1]` is not `next[1]` or `prev[2]` is not `next[2]` or `prev[3]` is not `next[3]` or `prev[…`.
    - Calls `verifyHardlinkCtimeOnly(file, BigInt(prev[0]), BigInt(prev[1]), BigInt(prev[2]), BigInt…`.
    - Returns false if the after is missing.
    - Saves the file in the observations.
- Returns true.

*Source: [cache.ts:381–402](../../../../packages/vibestack/src/cache.ts#L381-L402)*

### `verifyParsedSourceFiles(parsedFiles, parsedLinks, sourceDirs)`

*Takes `parsedFiles` (`ParsedStamp[]`), `parsedLinks` (`readonly ParsedStamp[]`), and `sourceDirs` (`readonly { prefix: string; dst: string }[]`); returns `boolean`.*

- Returns true if `sameParsed(parsedFiles, true)` and `sameParsed(parsedLinks, false)`.
- Returns false if `!sameParsed(parsedLinks, false)`.
- For let i = 0; i < parsedFiles.length; i++:
  - Sets the entry to the entry for the i in parsedFiles.
  - When `!(sameParsed([entry], true))`:
    - Sets `[file, empty, dev, ino, size, mtimeNs, …` to the entry.
    - Returns false if the empty exists.
    - Calls `verifyHardlinkCtimeOnly(file, dev, ino, size, mtimeNs, ownerMode, sourceDirs)`.
    - Returns false if the after is missing.
    - Updates `parsedFiles[i] = [file, false, after.dev, after.ino, after.size, after.mtime…`.
- Returns true.

*Source: [cache.ts:404–421](../../../../packages/vibestack/src/cache.ts#L404-L421)*

### `sleepSync(ms)`

*Takes `ms` (`number`); returns `"ok" | "not-equal" | "timed-out"`.*

Delegates to `Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)`.

*Source: [cache.ts:423](../../../../packages/vibestack/src/cache.ts#L423)*

### `acquireProgramLock(lockFile, view?)`

*Takes `lockFile` (`string`) and optional `view` (`string`); returns `(() => void) | undefined`.*

- Calls `fs.mkdirSync(path.dirname(lockFile), { recursive: true })`.
- Sets the deadline to `Date.now() + 60_000`.
- Sets the delay to 25.
- While true exists:
  - Calls `tryLock(lockFile)`.
  - Returns the held if the held is a function.
  - Returns nothing (`undefined`) if `view ? fs.existsSync(view) : held` is the process' pid.
  - Throws `InstallationChanged` if the current time is at least the deadline.
  - Calls `sleepSync(delay)`.
  - Updates the delay to `Math.min(200, delay * 2)`.

*Source: [cache.ts:424–436](../../../../packages/vibestack/src/cache.ts#L424-L436)*

### `virtualStore(dir)`

*Takes `dir` (`string`); returns `string | undefined`.*

- For let at = dir; at !== path.dirname(at); at = path.dirname(at):
  - Returns the at if `path.basename(at)` is ".pnpm".
- Returns nothing (`undefined`).

*Source: [cache.ts:438–441](../../../../packages/vibestack/src/cache.ts#L438-L441)*

### `pnpmSearchPaths(from, store)`

*Takes `from` (`string`) and `store` (`string`); returns `string[]`.*

- Sets the paths to an empty list.
- For let dir = from; dir.startsWith(store + path.s…; dir = path.dirname(dir):
  - If `path.basename(dir)` is not "node_modules", appends `path.join(dir, "node_modules")` to the paths.
- Returns the paths.

*Source: [cache.ts:443–449](../../../../packages/vibestack/src/cache.ts#L443-L449)*

### `shimNode(exe, text, observe)`

*Takes `exe` (`string`), `text` (`string`), and `observe` (`(file: string) => boolean`); returns `string | undefined`.*

- Sets the windows to process.platform === "win32.
- Sets the guard to '@IF EXIST "%~dp0\\node.exe" (' when the windows exists, otherwise 'if [ -x "$basedir/node" ]; then'.
- Sets the adjacent call to `/^ "%~dp0\\node\.exe" /m` when the windows exists, otherwise `/^ exec "\$basedir\/node" /m`.
- Sets the path call to `/^ node /m` when the windows exists, otherwise `/^ exec node /m`.
- Returns nothing (`undefined`) if `!text.split(/\r?\n/).includes(guard)` or `!adjacentCall.test(text)` or `!pathCall.test(text)` or `/^ *(?:export |@SET "?)?PATH=/im.test(text)`.
- Sets the executable to `(file: string) => { if (!observe(file)) return false; if (windows) return true; try…`.
- Calls `path.join(path.dirname(exe), windows ? "node.exe" : "node")`.
- Sets the chosen to the adjacent when `executable(adjacent)`, otherwise nothing (`undefined`).
- When the chosen is missing:
  - Returns nothing (`undefined`) if the windows exists.
  - Walks through each directory in `(process.env.PATH ?? "").split(path.delimiter)`:
    - Returns nothing (`undefined`) if `!path.isAbsolute(dir)`.
    - Calls `path.join(dir, "node")`.
    - When `executable(candidate)`:
      - Updates the chosen to the candidate.
      - Exits the loop.
- Returns nothing (`undefined`) if the chosen is missing.
- Calls `fs.realpathSync(chosen)`.
- Returns whether the resolved is `fs.realpathSync(process.execPath)` and `observe(resolved) ? `node@${process.ver…`.

*Source: [cache.ts:451–478](../../../../packages/vibestack/src/cache.ts#L451-L478)*

### `launcherInputs(exe, packageDir, exists)`

*Takes `exe` (`string`), `packageDir` (`string`), and `exists` (`(file: string) => boolean`); returns `{ digest: string; entry: string; } | undefined`.*

- Calls `fs.realpathSync(exe)`.
- Returns nothing (`undefined`) if `path.basename(path.dirname(launcher))` is not ".bin" or `NODE_FLAGS.some((name) => process.env[name])`.
- Calls `fs.readFileSync(launcher)`.
- Returns nothing (`undefined`) if `!isUtf8(bytes)`.
- Calls `virtualStore(packageDir)`.
- Calls `bytes.toString("utf8").replaceAll("\r\n", "\n")`.
- Returns nothing (`undefined`) if the store is missing.
- Calls `shimNode(exe, text, exists)`.
- Returns nothing (`undefined`) if the node is missing.
- Calls `JSON.parse(fs.readFileSync(path.join(packageDir, "package.json"), "utf8"))`.
- Calls `path.basename(exe).replace(/\.cmd$/i, "")`.
- Sets the bin to the manifest's bin when the manifest's bin is a string, otherwise `manifest.bin?.[name]`.
- Returns nothing (`undefined`) if the bin is not a string.
- Calls `path.resolve(packageDir, bin)`.
- Calls `path.relative(packageDir, entry)`.
- Returns nothing (`undefined`) if `path.isAbsolute(relativeEntry)` or `relativeEntry.split(path.sep).includes("..")` or `!exists(entry)` or `!fs.statSync(entry).isFile()`.
- Calls `path.relative(packageDir, fs.realpathSync(entry))`.
- Returns nothing (`undefined`) if `path.isAbsolute(resolvedEntry)` or `resolvedEntry.split(path.sep).includes("..")`.
- Sets the normalized to an empty list.
- Walks through each line in `text.split("\n")`:
  - When `/^ export NODE_PATH="[^"\r]*"$/.test(line)`:
    - Appends ' export NODE_PATH="<paths>"' to the normalized.
  - Otherwise:
    - Calls `/^( exec (?:"\$basedir\/node"|node) "\$basedir\/)([^"$`\r\n]+)(" "\$@")$/.exec(line)`.
    - When the call is missing:
      - Appends the line to the normalized.
    - Otherwise:
      - Calls `path.resolve(path.dirname(exe), call[2])`.
      - Returns nothing (`undefined`) if `!exists(called)` or `fs.realpathSync(called)` is not `fs.realpathSync(entry)`.
      - Appends whether ``${call[1]}<entry>${call[3]}`` to the normalized.
- Returns nothing (`undefined`) if `normalized.join("\n")` is not the pnpm shim (`PNPM_SHIM`).
- Sets the known to `new Set(pnpmSearchPaths(bin ? path.dirname(path.resolve(packageDir, bin)) : package…`.
- Sets the lines to `[node, path.relative(packageDir, entry)]`.
- For each `[index, line]` in `text.split("\n").entries()`:
  - Calls `/^( *export NODE_PATH="| *@SET "NODE_PATH=)([^"\r]*)("\r?)$/.exec(line)`.
  - When the assignment is missing:
    - Returns nothing (`undefined`) if `/\bNODE_PATH\s*=/.test(line)`.
    - Appends `JSON.stringify(normalized[index])` to the lines.
    - Skips to the next iteration.
  - Sets `[, before, paths, after]` to the assignment.
  - Sets the relative to an empty list.
  - Walks through each entry in `paths.split(before.includes("export") ? ":" : ";")`:
    - When the entry is "$NODE_PATH" or the entry is "%NODE_PATH%":
      - Appends the entry to the relative.
    - Otherwise:
      - When the known already contains the entry and `path.dirname(entry)` is the package directory or the entry does not start with packageDir + path.sep or `!exists(entry)`:
        - Appends `[path.relative(store, entry)]` to the relative.
      - Otherwise:
        - Returns nothing (`undefined`).
  - Appends `JSON.stringify([before, relative, after])` to the lines.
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

- Calls `isoIndexPath(index)`.
- Tries the following:
  - Calls `JSON.parse(zstdDecompressBounded(fs.readFileSync(index)).toString("utf8"))`.
  - When `!Array.isArray(data)` or the data's length is not 6:
    - Calls `fs.rmSync(index, { force: true })`.
    - Calls `fs.rmSync(isoIndex, { force: true })`.
    - Returns nothing (`undefined`).
  - Sets `[saved, id, rawSourceFiles, rawSourceLi…` to the data.
  - Calls `readStampList(rawSourceFiles)`.
  - Calls `readStampList(rawSourceLinks)`.
  - Returns nothing (`undefined`) if the saved is not the key or the ID is not a string or `!/^[a-f0-9]{64}$/.test(id)` or `!sourceFiles?.length` or the source links is missing or `!Array.isArray(rawGraphDir…`.
  - Calls `path.join(path.dirname(LASTING), "programs", "1")`.
  - Sets the programs root to `(fs.existsSync(programsRootRaw) ? fs.realpathSync(programsRootRaw) : programsRootRa…`.
  - Returns nothing (`undefined`) if the isolated is not an object or the isolated is missing or the isolated's directory is not a string or the isolated's entry is not a string or `(needsScript ? typeo…`.
  - Returns nothing (`undefined`) if `!fs.statSync(isoIndex, { throwIfNoEntry: false })?.isFile()`.
  - Calls `parseStamps(sourceFiles)`.
  - Calls `parseStamps(sourceLinks)`.
  - Calls `buildSourceDirs(rawGraphDirs, isolated.dir)`.
  - Sets the unchanged source to `() => verifyParsedSourceFiles(parsedSourceFiles, parsedSourceLinks, sourceDirs)`.
  - Returns nothing (`undefined`) if `!unchangedSource()` or `!fs.existsSync(isolated.entry)` or the isolated's script is present and `!fs.existsSync(isolated.script)`.
  - Sets the parsed isolated to nothing (`undefined`).
  - Sets the unchanged isolated to `() => { if (parsedIsolated === undefined) { try { const isoData: unknown = JSON.par…`.
  - Sets the resolved to whether the isolated's script is not `undefined ? { dir: isolated.dir, entry: isolated.entry, script:…`.
  - Returns `{ id, isolated: resolved, unchangedSource, unchangedIsolated }`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [cache.ts:567–620](../../../../packages/vibestack/src/cache.ts#L567-L620)*

### `readViewManifest(view)`

*Takes `view` (`string`); returns `ViewManifest | undefined`.*

- Tries the following:
  - Calls `JSON.parse(zstdDecompressBounded(fs.readFileSync(viewManifestPath(view))).toString("utf…`.
  - Returns nothing (`undefined`) if `!Array.isArray(raw)` or the raw's length is not 6 or the first item in the raw is not "iso-manifest-v1".
  - Sets `[, id, expected, bytes, rawFiles, rawLi…` to the raw.
  - Calls `readStampList(rawFiles)`.
  - Calls `readStampList(rawLinks)`.
  - Returns nothing (`undefined`) when the ID is not a string or `!Array.isArray(expected)` or `!expected.every((e) => typeof e === "string")` or the bytes is not a number or `!Number…`, otherwise returns `id`, `expected`, `bytes`, `files`, and `links`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [cache.ts:630–643](../../../../packages/vibestack/src/cache.ts#L630-L643)*

### `packageFileEntry(name, target, stamp, digest)`

*Takes `name` (`string`), `target` (`string | undefined`), `stamp` (`string | undefined`), and `digest` (`string`); returns `string`.*

Throws `InstallationChanged` if the stamp is missing, sets the owner mode to `stamp.split(":")[5]`, and delegates to `JSON.stringify([name, target, [ownerMode, digest]])`.

*Source: [cache.ts:645–649](../../../../packages/vibestack/src/cache.ts#L645-L649)*

### `packageContents(root, pkgName, observed, observations, links, isolated?)`

*Takes `root` (`string`), `pkgName` (`string`), `observed` (`(file: string) => boolean`), `observations` (`Map<string, string>`), `links` (`Map<string, string>`), and optional `isolated` (`boolean`); returns `string`.*

- Sets the files to an empty list.
- Calls `createHash("sha256")`.
- Sets the record to `(file: string) => { const exists = observed(file); signature.update(JSON.stringify(…`.
- Sets the walk to `(dir: string, ancestors: Set<string>) => { record(dir); if (isolated && dir !== roo…`.
- Calls `walk(root, new Set())`.
- Sets the digest to `() => sha(...files.map(({ name: rel, file, target }) => file ? packageFileEntry(rel…`.
- If the isolated exists, delegates to `digest()`.
- Delegates to `cachedPkgDigest(root, signature.digest("hex"), digest)`.

*Source: [cache.ts:651–696](../../../../packages/vibestack/src/cache.ts#L651-L696)*

### `packageGraph(exe, name, skipPackages?)`

*Takes `exe` (`string`), `name` (`string`), and optional `skipPackages` (`readonly string[]`); returns `{ graph: { dir: string; name: string; version: string; dependencies: [string, number | null][]; }[]; roots: (number | "" | undefined)[]; main: string; contents: (root: string, pkg…`.*

- Sets the skip set to `new Set(skipPackages)` when `skipPackages?.length`, otherwise nothing (`undefined`).
- Sets the observations to whether `new Map<string, string>()`.
- Sets the links to whether `new Map<string, string>()`.
- Sets the observed to `(file: string) => { if (!observations.has(file)) observations.set(file, fileStamp(f…`.
- Sets the contents to `(root: string, pkgName: string, isolated = false) => packageContents(root, pkgName,…`.
- Sets the observe location to `(file: string) => { const present = observed(file); if (present && path.basename(fi…`.
- Sets the seen to whether `new Map<string, number>()`.
- Sets the graph to an empty list.
- Sets the complete to true.
- Sets the visit to `(dir: string): number => { const previous = seen.get(dir); if (previous !== undefin…`.
- Calls `observed(exe)`.
- If `fs.lstatSync(exe).isSymbolicLink()`, saves the exe in the links.
- Calls `observed(path.dirname(exe))`.
- Calls `packageRoots(exe, name, observeLocation)`.
- Throws an error if the main is missing.
- Sets the roots to whether `[visit(main), loaded && visit(loaded)]`.
- Sets the isolate to `(id: string, entry: string, expected: readonly string[], scriptSpec?: { source: str…`.
- Sets the unchanged to `() => sameFiles(observations, links)`.
- Returns `{ graph, roots, main, contents, observeLocation, isolate, files: observations, links, unc…`.

*Source: [cache.ts:698–946](../../../../packages/vibestack/src/cache.ts#L698-L946)*

### `installedPackages(exe, name)`

*Takes `exe` (`string`) and `name` (`string`); returns `string[]`.*

- Calls `checking.getStore()`.
- Sets the cache key to ``${name}\0${exe}``.
- Calls `scope?.installedPackages.get(cacheKey)`.
- Returns the in check if the in check exists.
- Calls `fileStamp(exe)`.
- Calls `lasting(`installed-packages ${name} ${exe}`, [exe], exeStamp)`.
- When the value is present:
  - Tries the following:
    - Calls `JSON.parse(value)`.
    - When `Array.isArray(parsed)` and the parsed's length is 3 and `isStamps(parsed[0])` and `isStamps(parsed[1])` and `Array.isArray(parsed[2])` and `parsed[2].every((…`:
      - Saves the cache key in the scope's installed packages.
      - Returns `parsed[2]`.
    On failure: handles it with ``.
- Calls `packageGraph(exe, name)`.
- Calls `graph.graph.map((p) => p.version).sort()`.
- If the exe stamp exists and `graph.unchanged()`, calls `keep(JSON.stringify([[...graph.files], [...graph.links], versions]))`.
- Saves the cache key in the scope's installed packages.
- Returns the versions.

*Source: [cache.ts:948–973](../../../../packages/vibestack/src/cache.ts#L948-L973)*

### `viewByteSize(viewDir)`

*Takes `viewDir` (`string`); returns `number`.*

- Calls `readViewManifest(viewDir)`.
- Returns the manifest's bytes if the manifest exists.
- Sets the total to 0.
- Sets the stack to `[viewDir]`.
- While `stack.length`:
  - Calls `stack.pop()`.
  - Sets the entries to nothing (`undefined`).
  - Tries to updates the entries to `fs.readdirSync(dir, { withFileTypes: true })`; if that fails, skips to the next iteration.
  - Walks through each entry in the entries:
    - When `!(entry.isSymbolicLink())`:
      - Calls `path.join(dir, entry.name)`.
      - When `entry.isDirectory()`:
        - Appends the full to the stack.
      - Otherwise:
        - When `entry.isFile()`:
          - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
          - If the stat exists, updates `total += stat.size`.
- Returns the total.

*Source: [cache.ts:982–1002](../../../../packages/vibestack/src/cache.ts#L982-L1002)*

### `resolvedNodeForShim(exe)`

*Takes `exe` (`string`); returns `string`.*

- Sets the command path to process.env.PATH ?? ".
- Returns the command path if the process' platform is "win32".
- Sets the executable to `(file: string) => { try { fs.accessSync(file, fs.constants.X_OK); return fs.statSyn…`.
- Calls `path.join(path.dirname(exe), "node")`.
- Returns ``adjacent:${fs.realpathSync(adjacent)}`` if `executable(adjacent)`.
- Walks through each directory in `commandPath.split(path.delimiter)`:
  - Returns ``relative:${commandPath}`` if `!path.isAbsolute(dir)`.
  - Calls `path.join(dir, "node")`.
  - Returns ``path:${fs.realpathSync(candidate)}`` if `executable(candidate)`.
- Returns "".

*Source: [cache.ts:1004–1018](../../../../packages/vibestack/src/cache.ts#L1004-L1018)*

### `touchIfStale(target, maxAgeMs?)`

*Takes `target` (`string`) and optional `maxAgeMs` (`number`).*

- Tries the following:
  - Calls `Date.now()`.
  - Calls `fs.lstatSync(target, { throwIfNoEntry: false })`.
  - If the stat exists and the now minus the stat's mtime milliseconds exceeds the maximum age milliseconds, calls `fs.utimesSync(target, new Date(now), new Date(now))`.
  On failure: handles it with ``.

*Source: [cache.ts:1020–1026](../../../../packages/vibestack/src/cache.ts#L1020-L1026)*

### `activeLeasedViews(cacheDir, excludePid?)`

*Takes `cacheDir` (`string`) and optional `excludePid` (`number`); returns `Set<string>`.*

- Sets the leased to whether `new Set<string>()`.
- Calls `leasesDir(cacheDir)`.
- Returns the leased if `!fs.existsSync(dir)`.
- Walks through each entry in `fs.readdirSync(dir, { withFileTypes: true })`:
  - Calls `path.join(dir, entry.name)`.
  - Calls `/^(.+)\.(\d+)$/.exec(entry.name)`.
  - When `!entry.isFile()` or the match is missing:
    - Calls `fs.rmSync(full, { recursive: true, force: true })`.
    - Skips to the next iteration.
  - Parses `match[2]` as a number.
  - When `isPidAlive(pid)`:
    - If the pid is not the exclude pid, adds `match[1]` to the leased.
  - Otherwise:
    - Calls `fs.rmSync(full, { force: true })`.
- Returns the leased.

*Source: [cache.ts:1028–1047](../../../../packages/vibestack/src/cache.ts#L1028-L1047)*

### `pruneOrphanedIsoIndices(installationsDir)`

*Takes `installationsDir` (`string`).*

- Returns if `!fs.existsSync(installationsDir)`.
- Sets the names to `new Set(fs.readdirSync(installationsDir))`.
- Walks through each file in the names:
  - If the file ends with ".iso.zst" and `!names.has(file.slice(0, -".iso.zst".length) + ".json.zst")`, calls `fs.rmSync(path.join(installationsDir, file), { force: true })`.

*Source: [cache.ts:1049–1057](../../../../packages/vibestack/src/cache.ts#L1049-L1057)*

### `prunePrograms(programsDir, keepViews, cacheDir)`

*Takes `programsDir` (`string`), `keepViews` (`ReadonlySet<string>`), and `cacheDir` (`string`).*

- Sets the release to nothing (`undefined`).
- Runs with guaranteed cleanup:
  - Calls `locksDir(cacheDir)`.
  - Calls `fs.mkdirSync(lockRoot, { recursive: true })`.
  - Updates the release to `tryLock(path.join(lockRoot, "prune.lock"))`.
  - Returns if the release is a number.
  - Calls `Date.now()`.
  - Sets the expired to `now - 30 * 24 * 60 * 60 * 1000`.
  - Sets the recent grace to the now minus the view recent grace milliseconds (`VIEW_RECENT_GRACE_MS`).
  - Calls `activeLeasedViews(cacheDir)`.
  - Calls `path.dirname(programsDir)`.
  - When `fs.existsSync(programsParent)`:
    - Walks through each entry in `fs.readdirSync(programsParent, { withFileTypes: true })`:
      - When its name starts with ".corrupt-":
        - Calls `path.join(programsParent, entry.name)`.
        - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
        - If the stat exists and the now minus the stat's mtime milliseconds exceeds `60_000`, calls `fs.rmSync(full, { recursive: true, force: true })`.
  - When `fs.existsSync(lockRoot)`:
    - Walks through each entry in `fs.readdirSync(lockRoot, { withFileTypes: true })`:
      - When `!(entry.name === "prune.lock" || !entry.name.endsWith(".lock"))`:
        - Calls `path.join(lockRoot, entry.name)`.
        - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
        - When the stat exists or the stat's mtime milliseconds is at least the recent grace:
          - Tries the following:
            - Calls `Number.parseInt(fs.readFileSync(full, "utf8"), 10)`.
            - If `!isPidAlive(pid)`, calls `fs.rmSync(full, { force: true })`.
            On failure:
              - Calls `fs.rmSync(full, { force: true })`.
  - When `fs.existsSync(programsDir)`:
    - Sets the views to an empty list.
    - Walks through each entry in `fs.readdirSync(programsDir, { withFileTypes: true })`:
      - Calls `path.join(programsDir, entry.name)`.
      - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
      - When the stat exists:
        - When its name starts with ".building-":
          - If the stat's mtime milliseconds is below the recent grace, calls `fs.rmSync(full, { recursive: true, force: true })`.
        - Otherwise:
          - When `entry.isDirectory()`:
            - Appends `{ path: full, mtimeMs: stat.mtimeMs, keep: keepViews.has(en…` to the views.
          - Otherwise:
            - Calls `fs.rmSync(full, { recursive: true, force: true })`.
    - Calls `views.sort((a, b) => b.mtimeMs - a.mtimeMs)`.
    - Sets the total bytes to 0.
    - When the views' length exceeds 2:
      - Walks through each view in the views:
        - Updates `view.bytes = viewByteSize(view.path)`.
        - Updates `totalBytes += view.bytes`.
    - For let index = views.length - 1; index >= 0; index--:
      - Sets the view to the entry for the index in views.
      - Sets the over count to whether the index is at least the maximum cached views (`MAX_CACHED_VIEWS`).
      - Sets the over bytes to whether the total bytes exceeds the maximum programs bytes (`MAX_PROGRAMS_BYTES`).
      - When the view's keep is missing and the view's mtime milliseconds is below the expired or the over count exists or the over bytes exists and the view's mtime milliseconds is below the recent grace:
        - Calls `fs.rmSync(view.path, { recursive: true, force: true })`.
        - Updates `totalBytes -= view.bytes`.
  - Walks through each entry in `fs.readdirSync(cacheDir, { withFileTypes: true })`:
    - If `entry.isFile()` and `/^installed-(?:[a-f0-9]{24}|lsc|quint|quint-host)\.json\.zst$/.test(entry.name)`, calls `fs.rmSync(path.join(cacheDir, entry.name), { force: true })`.
  - Calls `pruneOrphanedIsoIndices(path.join(cacheDir, "installations"))`.
  Always afterwards: if the release is a function, calls `release()`.

*Source: [cache.ts:1059–1134](../../../../packages/vibestack/src/cache.ts#L1059-L1134)*

### `installedProgram(root, tool)`

*Takes `root` (`string`) and `tool` (`keyof typeof TOOL_PACKAGES`); returns `Program | undefined`.*

- Calls `checking.getStore()`.
- Sets the key to ``${tool}\0${path.resolve(root)}``.
- If `scope?.programs.has(key)`, delegates to `scope.programs.get(key)`.
- Calls `findBin(tool, root)`.
- When the exe is missing:
  - Saves the key in the scope's programs.
  - Returns nothing (`undefined`).
- Calls `toolScriptPath(tool)`.
- Sets the needs script to whether the tool is "quint" or `fs.existsSync(scriptSource)`.
- Sets the script digest to `executableDigest(scriptSource)` when the needs script exists, otherwise "".
- Sets the latest key to ``${tool}\0${exe}\0${scriptDigest}``.
- Looks up the latest key in the latest.
- When the previous is missing or `!previous.unchanged()`:
  - Sets the search path to the process's environment node path.
  - Sets the command path to the process's environment path.
  - Calls `resolvedNodeForShim(exe)`.
  - Calls `nodeFlags()`.
  - Calls `sha("install-v5", tool, programSource ??= code([`cache${ext}`, `installed${ext}`, `run$…`.
  - Sets the name to ``installed-${indexKey.slice(0, 24)}.json.zst``.
  - Calls `path.dirname(LASTING)`.
  - Calls `path.join(cacheDir, "installations")`.
  - Calls `path.join(directory, name)`.
  - Calls `isoIndexPath(index)`.
  - Sets the installed to nothing (`undefined`) when `isUnsure()` or the previous exists, otherwise `readProgram(index, indexKey, needsScript)`.
  - Sets the remember latest to `(entry: Program) => { if (!latest.has(latestKey) && latest.size >= MAX_LATEST_PROGR…`.
  - Sets the cleanup to `(isolated?: Isolated) => { const keepViews = new Set<string>(); for (const item of …`.
  - When the installed is missing:
    - Sets the spec to the entry for the tool in TOOL_PACKAGES.
    - Calls `packageGraph(exe, spec.pkg, spec.skipPackages)`.
    - Sets `{ graph, roots, main, contents, observe…` to the inventory.
    - Tries the following:
      - Calls `launcherInputs(exe, main, observeLocation)`.
      - When the launcher exists:
        - Calls `graph.map(({ dir, name: pkgName }) => contents(dir, pkgName))`.
        - Sets the source file keys to `new Set(files.keys())`.
        - Sets the source link keys to `new Set(links.keys())`.
        - Sets the node major to `process.versions.node.split(".")[0]`.
        - Calls `sha("view-v2", launcher.digest, JSON.stringify([roots, graph.map(({ version, dependenci…`.
        - Calls `isolate(id, launcher.entry, expected, needsScript ? { source: scriptSource, prefix: too…`.
        - Calls `[...files].filter(([f]) => sourceFileKeys.has(f))`.
        - Calls `[...links].filter(([f]) => sourceLinkKeys.has(f))`.
        - Calls `[...files].filter(([f]) => !sourceFileKeys.has(f))`.
        - Calls `[...links].filter(([f]) => !sourceLinkKeys.has(f))`.
        - Calls `parseStamps(sourceFilesSnapshot)`.
        - Calls `parseStamps(sourceLinksSnapshot)`.
        - Calls `parseStamps(isolatedFiles)`.
        - Calls `parseStamps(isolatedLinks)`.
        - Calls `graph.map((node) => node.dir)`.
        - Calls `buildSourceDirs(graphDirs, isolated.dir)`.
        - Updates the installed to `{ id, isolated, unchangedSource: () => verifyParsedSourceFi…`.
        - When `!isUnsure()`:
          - Tries the following:
            - Calls `writeWhole(isoIndex, zstdFast(JSON.stringify([encodeStamps(isolatedFiles), encodeStamps…`.
            - Calls `writeWhole(index, zstdFast(JSON.stringify([indexKey, id, encodeStamps(sourceFilesSnapsh…`.
            - Calls `cleanup(isolated)`.
            On failure: handles it with ``.
      If `error (error)` occurs:
        - Throws `error` if `error instanceof InstallationChanged`.
    - When the installed exists:
      - Sets the isolated checked to false.
      - Sets `{ unchangedSource, unchangedIsolated }` to the installed.
      - Sets the stable to `() => process.env.NODE_PATH === searchPath && nodeFlags() === nodeOptions && resolv…`.
      - Sets the verify isolated to `() => { isolatedChecked = true; return unchangedIsolated(); }`.
      - Updates the previous to `rememberLatest({ exe, id: installed.id, isolated: installed…`.
      - Saves the previous in the program metadata.
    - Otherwise:
      - Sets the stable to `() => process.env.NODE_PATH === searchPath && nodeFlags() === nodeOptions && proces…`.
      - Updates the previous to `rememberLatest({ exe, id: undefined, unchanged: stable })`.
  - Otherwise:
    - Calls `acquireViewLease(cacheDir, path.basename(installed.isolated.dir))`.
    - Sets the isolated checked to false.
    - Sets `{ unchangedSource, unchangedIsolated }` to the installed.
    - Sets the verify isolated to `() => { isolatedChecked = true; return unchangedIsolated(); }`.
    - Updates the previous to `rememberLatest({ exe, id: installed.id, isolated: installed…`.
    - Saves the previous in the program metadata.
- Sets the program to `{ ...previous, unchanged: () => findBin(tool, root) === exe && previous.unchanged()…`.
- Looks up the previous in the program metadata.
- If the metadata exists, saves the program in the program metadata.
- Saves the key in the scope's programs.
- Returns the program.

*Source: [cache.ts:1138–1259](../../../../packages/vibestack/src/cache.ts#L1138-L1259)*

### `verifyIsolatedProgram(program)`

*Takes `program` (`Program`); returns `boolean`.*

- Returns true if the program's verify isolated is missing.
- Calls `checking.getStore()`.
- Sets the script to `program.isolated?.script`.
- Sets the current to `fileStamp(script)` when the script exists, otherwise "".
- Returns false if the script exists and the current is missing.
- Returns whether `check.isolatedVerified.get(program)` is the current if `check?.isolatedVerified.has(program)`.
- Looks up the program in the program metadata.
- When the metadata exists:
  - Calls `acquireViewLease(meta.cacheDir, path.basename(meta.viewDir))`.
  - Calls `touchIfStale(meta.viewDir)`.
  - Calls `touchIfStale(meta.index)`.
  - Calls `touchIfStale(isoIndexPath(meta.index))`.
- Returns false if `!program.verifyIsolated()`.
- Saves the program in the check's isolated verified.
- Returns true.

*Source: [cache.ts:1261–1278](../../../../packages/vibestack/src/cache.ts#L1261-L1278)*

### `recoverIsolatedProgram(root, tool, current)`

*Takes `root` (`string`), `tool` (`keyof typeof TOOL_PACKAGES`), and `current` (`Program`); returns `Program | undefined`.*

- Looks up the current in the program metadata.
- When the metadata is missing or `findBin(tool, root)` is not the current's exe or `!meta.unchangedSource()`:
  - Calls `stableInstallation(false)`.
  - Throws `InstallationChanged`.
- Calls `checking.getStore()`.
- Sets the key to ``${tool}\0${path.resolve(root)}``.
- Removes the key from the scope's programs.
- Removes the current from the scope's isolated verified.
- Calls `locksDir(meta.cacheDir)`.
- Calls `fs.mkdirSync(lockRoot, { recursive: true })`.
- Calls `tryLock(path.join(lockRoot, "prune.lock"))`.
- Runs with guaranteed cleanup:
  - Calls `installedProgram(root, tool)`.
  - When the refreshed's exe is not the current's exe or `refreshed.id` and the refreshed's ID is not the current's ID or `!meta.unchangedSource()`:
    - Calls `stableInstallation(false)`.
    - Throws `InstallationChanged`.
  - Returns the refreshed if `refreshed.isolated` and `verifyIsolatedProgram(refreshed)`.
  - Returns the refreshed if the release prune is not a function or `activeLeasedViews(meta.cacheDir, process.pid).has(path.basename(meta.viewDir))`.
  - Calls `fs.rmSync(meta.index, { force: true })`.
  - Calls `fs.rmSync(isoIndexPath(meta.index), { force: true })`.
  - Calls `path.join(path.dirname(path.dirname(meta.viewDir)), `.corrupt-${process.pid}-${Date.now…`.
  - Tries the following:
    - Calls `fs.renameSync(meta.viewDir, quarantine)`.
    - Calls `fs.rmSync(quarantine, { recursive: true, force: true })`.
    On failure: handles it with ``.
  Always afterwards: if the release prune is a function, calls `releasePrune()`.
- Removes the metadata's latest key from the latest.
- Removes the key from the scope's programs.
- Delegates to `installedProgram(root, tool)`.

*Source: [cache.ts:1280–1314](../../../../packages/vibestack/src/cache.ts#L1280-L1314)*

### `evaluatorForCheck(root)`

*Takes `root` (`string`); returns `Evaluator | undefined`.*

Delegates to `checkEvaluator(root)`.

*Source: [cache.ts:1316–1318](../../../../packages/vibestack/src/cache.ts#L1316-L1318)*

### `stableInstallation(same)`

*Takes `same` (`boolean`); returns `boolean`.*

Calls `checking.getStore()`, if the same is missing and the scope exists, updates `scope.changed = true`, and returns the same.

*Source: [cache.ts:1320–1324](../../../../packages/vibestack/src/cache.ts#L1320-L1324)*

### `perDafny(read, kept?)`

What is read of Dafny once for its installation as it is now: its launchers and its assemblies. A process that outlives a reinstall, as `watch` does, reads it again. A value `kept` refuses is read again next time.

*Takes `read` (`(inst: DafnyInstall | undefined) => Promise<T>`) and optional `kept` (`(value: T) => boolean`); returns `() => Promise<T>`.*

- Sets the known to whether `new Map<string, Promise<T>>()`.
- Calls `installation()`.
- If the inst's files is missing, delegates to `read(undefined)`.
- Looks up the inst's at in the known.
- If the value is missing, saves the inst's at in the known.
- Returns the value.

*Source: [cache.ts:1330–1339](../../../../packages/vibestack/src/cache.ts#L1330-L1339)*

### `dafnyVersion`

The version of Dafny on the PATH, or why it could not be read: asked of Dafny only when its installation changed.

*Returns `() => Promise<{ version?: string; problem?: string; }>`.*

Calls `perDafny(readDafnyVersion, (r) => !r.problem)` (What is read of Dafny once for its installation as it is now: its launchers and its assemblies. A process that outlives a reinstall, as `watch` does, reads it again. A value `kept` refuses is read again next time.).

*Source: [cache.ts:1342](../../../../packages/vibestack/src/cache.ts#L1342)*

### `dafnyIdentity`

The verifier's version, launchers, managed assemblies, and any separately installed .NET host, by their bytes; read again while its version could not be.

*Returns `() => Promise<{ version: string | undefined; launchers: string[]; assemblies: string; runtime: any[][]; }>`.*

Calls `perDafny(readDafnyIdentity, (identity) => identity.version !== undefined)` (What is read of Dafny once for its installation as it is now: its launchers and its assemblies. A process that outlives a reinstall, as `watch` does, reads it again. A value `kept` refuses is read again next time.).

*Source: [cache.ts:1345](../../../../packages/vibestack/src/cache.ts#L1345)*

### `verifierIdentity`

Dafny, told apart by its installation and the solver it is given. A Dafny that could not say its version, as a busy machine can make it, has no identity in this check, rather than another one that names no version.

*Returns `() => Promise<string>`.*

Calls `perCheck(async () => { const [dafny, z3] = await Promise.all([dafnyIdentity(), solver()…`.

*Source: [cache.ts:1352–1356](../../../../packages/vibestack/src/cache.ts#L1352-L1356)*

### `dafnyLauncher()`

*Returns `string`.*

Calls `installation()`, then returns `now.files ? now.launchers[0] : (findDafny() ?? "dafny")`.

*Source: [cache.ts:1357–1360](../../../../packages/vibestack/src/cache.ts#L1357-L1360)*

### `solver`

*Returns `() => Promise<{ path: string; version: string; }>`.*

Calls `perCheck(() => resolveSolver((at) => { const check = checking.getStore(); if (check) ch…`.

*Source: [cache.ts:1362–1365](../../../../packages/vibestack/src/cache.ts#L1362-L1365)*

### `ext`

Calls `path.extname(import.meta.filename)`.

*Source: [cache.ts:1367](../../../../packages/vibestack/src/cache.ts#L1367)*

### `codeWithout(text, left)`

A script's code, named as `loadTools` names it, without the top-level declarations `left` names.

*Takes `text` (`string`) and `left` (`ReadonlySet<string>`).*

Calls `tokenize(text)`, if the tokens is missing, delegates to `sha(text)`, sets the kept to true, and delegates to `sha(...tokens.flatMap((t, i) => { if (!t.depth && (t.fresh || !i) && DECLARES.has(t.tex…`.

*Source: [cache.ts:1385–1393](../../../../packages/vibestack/src/cache.ts#L1385-L1393)*

### `answeringCode()`

The code that decides what a kept run of a tool holds, as `ANSWERS` versions it (action.ts): all of action.ts and run.ts but `SCHEDULING`.

- Calls `path.join(import.meta.dirname, `action${ext}`)`.
- Calls `path.join(import.meta.dirname, `run${ext}`)`.
- Sets the current stamp to ``${fileStamp(actionFile)}\0${fileStamp(runFile)}``.
- Returns the answering code memo's value if the answering code memo's stamp is the current stamp.
- Calls `sha(...([[actionFile, new Set<string>()], [runFile, SCHEDULING]] as const) .map(([f, le…`.
- Updates the answering code memo to `{ stamp: currentStamp, value }`.
- Returns the value.

*Source: [cache.ts:1396–1405](../../../../packages/vibestack/src/cache.ts#L1396-L1405)*

### `loadTools()`

The tools' own scripts, as source or as built: `TOOL_DIRS`, never the projects below them (examples, Studio, the tools' own tests), whose checks rewrite their gen/ while this one reads, and every script they import. Read once, as this process loads them, so that a key names the code that runs, however the files change after. A script is named by its tokens and the line breaks between them, which decide what it does, and not by its comments or indentation, so that rewording a comment runs nothing again; that name is remembered across processes while the file is unchanged, from before it was read.

*Returns `{ tools: Map<string, { code: string; imports: string[]; }>; unsure: boolean; }`.*

- Sets the tools to whether `new Map<string, { code: string; imports: string[] }>()`.
- Sets the unsure to false.
- Sets the load to `(f: string) => { if (tools.has(f)) return; const file = path.join(import.meta.dirna…`.
- Walks through each directory in the tool dirs (`TOOL_DIRS`):
  - Calls `path.join(import.meta.dirname, dir)`.
  - If `fs.statSync(full).ctimeMs` is at least the performance's time origin, updates the unsure to true.
  - Walks through each f in `fs.readdirSync(full).map((name) => path.join(dir, name)) .f…`:
    - Calls `load(f)`.
- Returns `tools` and `unsure`.

*Source: [cache.ts:1415–1449](../../../../packages/vibestack/src/cache.ts#L1415-L1449)*

### `isUnsure()`

*Returns `boolean`.*

Returns the unsure.

*Source: [cache.ts:1451](../../../../packages/vibestack/src/cache.ts#L1451)*

### `code(files)`

The code of these scripts, by their names and tokens.

*Takes `files` (`string[]`).*

Delegates to `sha(...files.sort().map((f) => `${f}\0${tools.get(f)?.code}`)).slice(0, 12)`.

*Source: [cache.ts:1453](../../../../packages/vibestack/src/cache.ts#L1453)*

### `toolScripts()`

Every tool's script, where it is: a page that runs one of them may run any (explore.ts, `pageInputs`).

*Returns `any[]`.*

Delegates to `[...tools.keys()].map((f) => path.join(import.meta.dirname, f))`.

*Source: [cache.ts:1455](../../../../packages/vibestack/src/cache.ts#L1455)*

### `otherToolBuild()`

The same tools in their other build, which a page may reach instead of the copy that runs: the package's bin and exports run the built one while a checkout runs the source. Its scripts are the tools, not page code, and are never followed. The build may be stale or hold other code, in Vibestack's own package (`src/` and `dist/`) as in a project that vendors the tools (`vibestack/`, built into its own `dist/`), so a page that reaches it reads all of it: `digest` gives its bytes, or undefined for a build that is gone or holds anything but files and directories.

*Returns `{ scripts: Set<string>; digest: () => string | undefined; } | undefined`.*

- Calls `path.dirname(import.meta.dirname)`.
- Calls `path.basename(import.meta.dirname)`.
- Returns nothing (`undefined`) if the layer is not "src" and the layer is not "dist" and the layer is not "vibestack".
- Tries to returns nothing (`undefined`) if `JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).name` is not "vibestack"; if that fails, returns nothing (`undefined`).
- Sets the is directory to `(dir: string) => !!fs.lstatSync(dir, { throwIfNoEntry: false })?.isDirectory()`.
- Sets the source to `layer === "dist" ? ["src", "vibestack"].find((dir) => isDirectory(path.join(root, d…`.
- Returns nothing (`undefined`) if the source is missing.
- Calls `path.join(root, layer === "dist" ? source : "dist")`.
- Returns nothing (`undefined`) if `!isDirectory(dir)`.
- Sets the extension to ".ts" when the layer is "dist", otherwise ".js".
- Calls `fs.realpathSync(dir)`.
- Sets the scripts to `new Set([...tools.keys()].map((file) => realDir + path.sep + file.slice(0, -ext.len…`.
- Sets the digest to `() => { if (!isDirectory(dir)) return undefined; const entries = fs.readdirSync(dir…`.
- Returns `scripts` and `digest`.

*Source: [cache.ts:1463–1493](../../../../packages/vibestack/src/cache.ts#L1463-L1493)*

### `toolsCode()`

The code of every tool, which such a page reads (excluding standalone CLI-only subtrees remote, qa, emulate).

Delegates to `code([...tools.keys()].filter((f) => !/^(?:remote|qa|emulate)[\\/]/.test(f)))` (The code of these scripts, by their names and tokens.).

*Source: [cache.ts:1496](../../../../packages/vibestack/src/cache.ts#L1496)*

### `closure(roots)`

The scripts that run when these do.

*Takes `roots` (`string[]`); returns `string[]`.*

- Sets the reached to `new Set(roots.map((f) => f + ext))`.
- Walks through each f in the reached:
  - Walks through each to in `tools.get(f)?.imports ?? []`:
    - Adds the to to the reached.
- Returns `[...reached]`.

*Source: [cache.ts:1498–1502](../../../../packages/vibestack/src/cache.ts#L1498-L1502)*

### `withExploreTools(runsTools, run)`

*Takes `runsTools` (`boolean`) and `run` (`() => T`); returns `T`.*

Delegates to `exploreRunsTools.run(runsTools, run)`.

*Source: [cache.ts:1523](../../../../packages/vibestack/src/cache.ts#L1523)*

### `withTestsTools(runsTools, run)`

*Takes `runsTools` (`boolean`) and `run` (`() => T`); returns `T`.*

Delegates to `testsRunsTools.run(runsTools, run)`.

*Source: [cache.ts:1525](../../../../packages/vibestack/src/cache.ts#L1525)*

### `withTracesTools(runsTools, run)`

*Takes `runsTools` (`boolean`) and `run` (`() => T`); returns `T`.*

Delegates to `tracesRunsTools.run(runsTools, run)`.

*Source: [cache.ts:1527](../../../../packages/vibestack/src/cache.ts#L1527)*

### `existingTools(names)`

*Takes `names` (`readonly string[]`); returns `string[]`.*

Delegates to `names.map((f) => f + ext).filter((f) => tools.has(f))`.

*Source: [cache.ts:1537](../../../../packages/vibestack/src/cache.ts#L1537)*

### `existingClosure(names)`

*Takes `names` (`readonly string[]`); returns `string[]`.*

Delegates to `closure(...names.filter((f) => tools.has(f + ext)))` (The scripts that run when these do.).

*Source: [cache.ts:1538](../../../../packages/vibestack/src/cache.ts#L1538)*

### `toolchainId(root, stage, runsTools?)`

*Takes `root` (`string`), `stage` (`Stage`), and optional `runsTools` (`boolean`); asynchronously returns `Promise<Key | undefined>`.*

- Sets the plain explore to whether the stage is "explore" and the runs tools is missing.
- Sets the plain tests to whether the stage is "tests" and the runs tools is missing.
- Sets the plain traces to whether the stage is "traces" and the runs tools is missing.
- Sets the plain to whether the plain explore exists or the plain tests exists or the plain traces exists.
- Sets the everything to whether the stage is "tests" or the stage is "traces" or the stage is "explore" and the plain is missing.
- Sets the proof verifier to `await verifierIdentity()` when the stage is "prove", otherwise "".
- Calls `(stage === "action" || stage === "prove" || stage === "simulate" ? [] : stage === "type…`.
- Walks through each tool in `["quint", "lsc"] as const`:
  - When the everything exists and `!(tool === "quint" ? stage === "simulate" : stage === "prove")`:
    - Calls `installedProgram(root, tool)`.
    - Returns nothing (`undefined`) if the program exists and the program's ID is missing.
    - Appends `program?.id ?? `no ${tool} launcher`` to the versions.
- Sets the verifier to `everything ? await verifierIdentity().catch((error: unknown) => error instanceof Ve…`.
- Sets the needs vibelang to stage !== "action" && stage !== "prove" && stage !== "simulate.
- Sets the compiler to `await findVibelangBinary()` when the needs vibelang exists, otherwise nothing (`null`).
- Sets the vibelang stamp to ``${compiler}:${fileStamp(compiler)}`` when the compiler exists, otherwise "".
- Sets the build to `(): Key => { if (stage === "action") return {}; const nodeMajor = process.versions.…`.
- If the verifier is missing, delegates to `build()`.
- Calls `[stage, plain ? "plain" : "", ...versions, vibelangStamp, verifier].join(" ")`.
- Looks up the known in the toolchains.
- Returns the ID if the ID exists.
- Saves the known in the toolchains.
- Calls `id.catch(() => toolchains.delete(known))`.
- Returns the ID.

*Source: [cache.ts:1541–1584](../../../../packages/vibestack/src/cache.ts#L1541-L1584)*

### `localCache(root)`

*Takes `root` (`string`).*

Calls `checking.getStore()`, if the scope is missing, delegates to `cacheDirectory(root)`, looks up the directory for the root in the scope's cache dirs, creating one with `cacheDirectory(root)` if absent, and returns the directory.

*Source: [cache.ts:1608–1617](../../../../packages/vibestack/src/cache.ts#L1608-L1617)*

### `sharedCache(name)`

*Takes `name` (`string`).*

Returns `isActionEntry(name) ? formalCache.getStore() : undefined`.

*Source: [cache.ts:1619](../../../../packages/vibestack/src/cache.ts#L1619)*

### `cacheFile(root, name)`

*Takes `root` (`string`) and `name` (`string`).*

Delegates to `path.join(sharedCache(name)?.directory ?? localCache(root), name)`.

*Source: [cache.ts:1620](../../../../packages/vibestack/src/cache.ts#L1620)*

### `withFormalCache(directory, run)`

*Takes `directory` (`string`) and `run` (`() => Promise<T>`); asynchronously returns `Promise<T>`.*

Sets the scope to whether `{ directory: path.resolve(directory), used: new Set<string>() }`, awaits `formalCache.run(scope, run)`, calls `pruneCache(scope.directory, scope.used, isActionEntry)`, and returns the result.

*Source: [cache.ts:1622–1627](../../../../packages/vibestack/src/cache.ts#L1622-L1627)*

### `shownPart(part)`

*Takes `part` (`string | undefined`); returns `string`.*

Returns whether `part === undefined ? "(unknown)" : part.length <= SHOWN_PART ? part : `sha256:${createHas…`.

*Source: [cache.ts:1630–1631](../../../../packages/vibestack/src/cache.ts#L1630-L1631)*

### `entry(root, stage, subject, key, evaluates?)`

The entry that remembers a result of `stage` for `subject`, under the tools that produce it and `key`. The subject names what the result is for across changes, a unit or a package, so that `cache why` can tell what changed between its entries; it is part of the key, which must still hold everything that decides the result.

*Takes `root` (`string`), `stage` (`Stage`), `subject` (`string`), `key` (`Key`), and optional `evaluates`; asynchronously returns `Promise<Entry>`.*

- Sets the static tests to whether the stage is "tests" and the key's inputs is a string and `/^static-v\d+:/.test(key.inp…`.
- Sets the effective subject to ``${subject}#static`` when the static tests exists, otherwise the subject.
- Sets the runs tools to `(exploreRunsTools.getStore() ?? true)` when the stage is "explore", otherwise whether `stage === "tests" ? !…`.
- Sets the effective evaluates to false when the static tests exists, otherwise whether the evaluates exists and the stage is "simulate" or the runs tools exists.
- Sets the evaluator to `evaluatorForCheck(root)` when the effective evaluates exists, otherwise nothing (`undefined`).
- Awaits `toolchainId(root, stage, runsTools)`.
- Sets the parts to `{ ...toolchain ? Object.fromEntries(Object.entries(toolchain).map(([name, part]) =>…`.
- Calls `Object.entries(parts)`.
- Calls `named.every(([, part]) => part !== undefined)`.
- Sets the name to ``${stage}-${sha(stage, effectiveSubject, ...named.flatMap(([n, part]) => [n, part ?…`.
- Returns `{ name, file: cacheFile(root, name), reusable, evaluator, why: { stage, subject: effectiv…`.

*Source: [cache.ts:1638–1658](../../../../packages/vibestack/src/cache.ts#L1638-L1658)*

### `use(memory, name, knownMtimeMs?)`

Entries are deleted when unused for a while (see collectGarbage), so a hit says the entry is in use.

*Takes `memory` (`Memory`), `name` (`string`), and optional `knownMtimeMs` (`number`); returns `boolean`.*

- Calls `memory.used.add(name)`.
- Calls `sharedCache(name)?.used.add(name)`.
- Calls `cacheFile(memory.root, name)`.
- Calls `checking.getStore()`.
- Looks up the memory in the touched by memory.
- If the seen is missing, saves the memory in the touched by memory.
- Returns false if `check?.touched.has(file)` or the seen already contains the file.
- Calls `check?.touched.add(file)`.
- Adds the file to the seen.
- Tries the following:
  - Calls `Date.now()`.
  - Sets the mtime milliseconds to `knownMtimeMs ?? fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs`.
  - Returns false if the mtime milliseconds is missing or the now milliseconds minus the mtime milliseconds is below the use touch milliseconds (`USE_TOUCH_MS`).
  - Sets the now to `new Date(nowMs)`.
  - Calls `fs.utimesSync(file, now, now)`.
  - Returns true.
  On failure:
    - Returns false.

*Source: [cache.ts:1661–1681](../../../../packages/vibestack/src/cache.ts#L1661-L1681)*

### `projectedEntry(memory, at)`

*Takes `memory` (`Memory`) and `at` (`Entry`); returns `Entry | undefined`.*

Returns nothing (`undefined`) if the memory's action projection is missing or `!isActionEntry(at.name)`, calls `at.name.slice(0, -primaryExtension.length)`, sets the name to ``action-${sha("projection", raw, memory.actionProjection.version).slice(0, 24)}.jso…`, and returns `{ ...at, name, file: cacheFile(memory.root, name) }`.

*Source: [cache.ts:1682–1687](../../../../packages/vibestack/src/cache.ts#L1682-L1687)*

### `dirGzSet(check, dir)`

*Takes `check` (`Check`) and `dir` (`string`); returns `Set<string>`.*

- Calls `check.dirGzEntries.get(dir)`.
- Returns the set if the set exists.
- Updates the set to `new Set()`.
- Tries the following:
  - Walks through each file in `fs.readdirSync(dir)`:
    - If the file ends with ".json.gz", adds the file to the set.
  On failure: handles it with ``.
- Saves the directory in the check's directory gz entries.
- Returns the set.

*Source: [cache.ts:1688–1697](../../../../packages/vibestack/src/cache.ts#L1688-L1697)*

### `recallWithMeta(memory, raw)`

*Takes `memory` (`Memory`) and `raw` (`Entry`); returns `{ value: T; stale: boolean; } | undefined`.*

- Calls `projectedEntry(memory, raw)`.
- If the projected is missing, calls `memory.used.add(raw.name)`.
- Calls `checking.getStore()`.
- Returns nothing (`undefined`) if `memory.fresh` or the raw's reusable is missing or `check?.changed` or `check?.closed`.
- Sets the compact to whether the projected exists and `readReceiptWithMeta<T>(memory, projected)`.
- Returns the compact if the compact is present.
- Calls `memory.used.add(raw.name)`.
- Delegates to `readReceiptWithMeta<T>(memory, raw)`.

*Source: [cache.ts:1698–1707](../../../../packages/vibestack/src/cache.ts#L1698-L1707)*

### `recall(memory, raw)`

What an entry holds, or undefined. An entry that cannot be read, cut short by a kill or a full disk, is deleted and is a miss.

*Takes `memory` (`Memory`) and `raw` (`Entry`); returns `T | undefined`.*

Returns whether `recallWithMeta<T>(memory, raw)?.value`.

*Source: [cache.ts:1709–1711](../../../../packages/vibestack/src/cache.ts#L1709-L1711)*

### `resolveSharedCas(root)`

*Takes `root` (`string`); returns `SharedCasInfo`.*

- Calls `checking.getStore()`.
- If `scope?.sharedCas.has(root)`, delegates to `scope.sharedCas.get(root)`.
- Sets the resolved to nothing (`null`).
- Tries the following:
  - Calls `fs.realpathSync(path.resolve(root))`.
  - Sets the start to the directory.
  - For ; ; :
    - Calls `path.join(dir, ".git")`.
    - Calls `fs.lstatSync(dotgit, { throwIfNoEntry: false })`.
    - When the stat exists:
      - Sets the common directory to nothing (`undefined`).
      - When `stat.isDirectory()`:
        - Updates the common directory to the dotgit.
      - Otherwise:
        - When `stat.isFile()`:
          - Calls `/^gitdir:\s*(.+)$/m.exec(fs.readFileSync(dotgit, "utf8"))?.[1]?.trim()`.
          - When the line exists:
            - Calls `path.resolve(dir, line)`.
            - Calls `path.join(gitDir, "commondir")`.
            - Updates the common directory to `fs.existsSync(commonFile) ? path.resolve(gitDir, fs.readFil…`.
      - When the common directory exists and `fs.statSync(commonDir, { throwIfNoEntry: false })?.isDirectory()`:
        - Calls `path.join(commonDir, "vibestack-spec-cache")`.
        - Sets the fallback main cache to nothing (`undefined`).
        - When `path.basename(commonDir)` is ".git":
          - Calls `path.dirname(commonDir)`.
          - Calls `(() => { try { return fs.realpathSync(rawMainRoot); } catch { return rawMainRoot; } })()`.
          - When the main root is not the directory:
            - Calls `path.relative(dir, start)`.
            - Calls `localCache(root)`.
            - Calls `path.relative(path.resolve(root), localDir)`.
            - If the direction cache does not start with ".." and `!path.isAbsolute(relCache)`, updates the fallback main cache to `path.join(mainRoot, relPkg, relCache)`.
        - Updates the resolved to `casDir` and `fallbackMainCache`.
      - Exits the loop.
    - Calls `path.dirname(dir)`.
    - If the parent is the directory, exits the loop.
    - Updates the directory to the parent.
  On failure: handles it with ``.
- Saves the root in the scope's shared cas.
- Returns the resolved.

*Source: [cache.ts:1713–1763](../../../../packages/vibestack/src/cache.ts#L1713-L1763)*

### `linkOrCloneFile(source, dest)`

*Takes `source` (`string`) and `dest` (`string`); returns `boolean`.*

- Calls `path.dirname(dest)`.
- Sets the temporary to ``${dest}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.seed``.
- Tries the following:
  - Calls `fs.mkdirSync(dir, { recursive: true })`.
  - Tries to call `fs.linkSync(source, tmp)`; if that fails, calls `fs.copyFileSync(source, tmp, fs.constants.COPYFILE_FICLONE)`.
  - Calls `fs.renameSync(tmp, dest)`.
  - Returns true.
  On failure:
    - Returns false.
  Always afterwards: calls `fs.rmSync(tmp, { force: true })`.

*Source: [cache.ts:1765–1782](../../../../packages/vibestack/src/cache.ts#L1765-L1782)*

### `writeCacheReceipt(root, file, bytes)`

*Takes `root` (`string`), `file` (`string`), and `bytes` (`Buffer`).*

- Calls `writeWhole(file, bytes)`.
- Calls `path.basename(file)`.
- Returns if `!ENTRY.test(name)` or `path.dirname(file)` is not `localCache(root)`.
- Calls `resolveSharedCas(root)`.
- Returns if the shared is missing.
- Calls `path.join(shared.casDir, name)`.
- Calls `path.join(shared.casDir, `.tmp-${process.pid}-${Math.random().toString(36).slice(2, 8)}…`.
- Tries the following:
  - Calls `fs.mkdirSync(shared.casDir, { recursive: true })`.
  - Tries to call `fs.linkSync(file, casTmp)`; if that fails, calls `fs.copyFileSync(file, casTmp, fs.constants.COPYFILE_FICLONE)`.
  - Calls `fs.renameSync(casTmp, target)`.
  On failure: handles it with ``.
  Always afterwards: calls `fs.rmSync(casTmp, { force: true })`.

*Source: [cache.ts:1784–1803](../../../../packages/vibestack/src/cache.ts#L1784-L1803)*

### `parseReceipt(bytes, decompress)`

*Takes `bytes` (`Buffer`) and `decompress` (`(input: Buffer) => Buffer`); returns `T`.*

Calls `decompress(bytes).toString("utf8")`, calls `text.indexOf("\n")`, throws an error ("an entry without its key") if the held is below 0, and delegates to `JSON.parse(text.slice(held + 1))`.

*Source: [cache.ts:1805–1810](../../../../packages/vibestack/src/cache.ts#L1805-L1810)*

### `readReceiptWithMeta(memory, name, file)`

*Accepts props `memory` (`Memory`), `name`, and `file`; returns `{ value: T; stale: boolean; } | undefined`.*

- Calls `checking.getStore()`.
- Calls `file.slice(0, -primaryExtension.length)`.
- Calls `name.slice(0, -primaryExtension.length)`.
- Calls `path.dirname(file)`.
- Sets the is local to whether the directory is `localCache(memory.root)`.
- Sets the expired to `Date.now() - 30 * 24 * 60 * 60 * 1000`.
- For each `[extension, decompress]` in `formats`:
  - Sets the actual to ``${nameBase}.${extension}``.
  - Sets the stored to ``${fileBase}.${extension}``.
  - When `!(extension === "gz" && check && !dirGzSet(check, dir).has(actual))`:
    - Sets the bytes to nothing (`undefined`).
    - Sets the mtime milliseconds to nothing (`undefined`).
    - Sets the value to nothing (`undefined`).
    - Sets the pending to `check?.pending.get(stored) ?? check?.pendingDafny.get(stored)`.
    - When the pending exists:
      - Updates the bytes to the pending's bytes.
      - Updates the mtime milliseconds to `Date.now()`.
    - Otherwise:
      - Sets the fd to nothing (`undefined`).
      - Tries the following:
        - Updates the fd to `fs.openSync(stored, "r")`.
        - Updates the mtime milliseconds to `fs.fstatSync(fd).mtimeMs`.
        - Updates the bytes to `fs.readFileSync(fd)`.
        On failure:
          - Updates the bytes to nothing (`undefined`).
        Always afterwards:
          - When the fd is present:
            - Tries to call `fs.closeSync(fd)`; if that fails, handles it with ``.
      - When the bytes is missing and the extension is "zst" and the is local exists and `!sharedCache(name)`:
        - Calls `resolveSharedCas(memory.root)`.
        - Sets the cas file to `path.join(shared.casDir, actual)` when the shared exists, otherwise nothing (`undefined`).
        - Sets the sources to `shared ? [casFile!, ...(shared.fallbackMainCache ? [path.join(shared.fallbackMainCa…`.
        - Walks through each source in the sources:
          - Sets the source fd to nothing (`undefined`).
          - Sets the source bytes to nothing (`undefined`).
          - Sets the source mtime milliseconds to nothing (`undefined`).
          - Tries the following:
            - Updates the source fd to `fs.openSync(source, "r")`.
            - Calls `fs.fstatSync(srcFd)`.
            - If `!stat.isFile()` or the stat's mtime milliseconds is below the expired, skips to the next iteration.
            - Updates the source mtime milliseconds to the stat's mtime milliseconds.
            - Updates the source bytes to `fs.readFileSync(srcFd)`.
            On failure:
              - Skips to the next iteration.
            Always afterwards:
              - When the source fd is present:
                - Tries to call `fs.closeSync(srcFd)`; if that fails, handles it with ``.
          - Tries the following:
            - Updates the value to whether `parseReceipt<T>(srcBytes, decompress)`.
            On failure:
              - If the source is the cas file, calls `fs.rmSync(source, { force: true })`.
              - Skips to the next iteration.
          - Updates the bytes to the source bytes.
          - Updates the mtime milliseconds to the source mtime milliseconds.
          - If `linkOrCloneFile(source, stored)` and the cas file exists and the source is not the cas file, calls `linkOrCloneFile(stored, casFile)`.
          - Exits the loop.
      - If the bytes is missing, skips to the next iteration.
    - When the value is missing:
      - Tries the following:
        - Updates the value to whether `parseReceipt<T>(bytes, decompress)`.
        On failure:
          - Calls `fs.rmSync(stored, { force: true })`.
          - If the extension is "gz" and the check exists, removes the actual from `dirGzSet(check, dir)`.
          - Skips to the next iteration.
    - Calls `use(memory, actual, mtimeMs)` (Entries are deleted when unused for a while (see collectGarbage), so a hit says the entry is in use.).
    - Calls `memory.captureReceipt?.({ name: actual, bytes })`.
    - Returns `value` and `stale`.
- Returns nothing (`undefined`).

*Source: [cache.ts:1812–1892](../../../../packages/vibestack/src/cache.ts#L1812-L1892)*

### `store(memory, raw, value, source?)`

Remember `value` under an entry, unless this process cannot say which tools computed it: then the next check computes it again.

*Takes `memory` (`Memory`), `raw` (`Entry`), `value`, and optional `source` (`{ program: Program; began: number } | "dafny"`).*

- Sets `{ evaluator, reusable }` to the raw.
- Calls `projectedEntry(memory, raw)`.
- If the projected is missing, calls `memory.used.add(raw.name)`.
- Calls `checking.getStore()`.
- Returns if `isUnsure()` or `check?.changed` or `check?.closed` or the reusable is missing.
- When the evaluator exists:
  - When the check exists:
    - Calls `check.verify.add(evaluator)`.
  - Otherwise:
    - Returns if `!evaluator.unchanged()`.
- Sets the action to nothing (`undefined`) when the source is "dafny", otherwise the source.
- When the action exists:
  - When the check is missing:
    - Returns if `!action.program.unchanged()`.
    - Returns if `!verifyIsolatedProgram(action.program)`.
  - Otherwise:
    - When the check's isolated verified does not contain the action's program:
      - When `!verifyIsolatedProgram(action.program)`:
        - Updates `check.changed = true`.
        - Calls `resetPending(check)`.
        - Throws `InstallationChanged`.
- Sets the compact to whether the projected exists and `memory.actionProjection?.encode(value)`.
- Sets `{ name, file }` to the projected when the projected exists and the compact is present, otherwise the raw.
- Calls `zstdFast(`${JSON.stringify({ ...raw.why, at: new Date().toISOString() } satisfies Why)}…`.
- Calls `memory.used.add(name)`.
- Updates `memory.wrote = true`.
- Calls `sharedCache(name)?.used.add(name)`.
- When the check exists and the source is "dafny" or `/^(?:prove|tests|traces|explore)-/.test(raw.name)`:
  - If `/^(?:tests|traces|explore)-/.test(raw.name)`, updates `check.dafnyNeedsAll = true`.
  - Updates `check.dafnyBytes += bytes.length - (check.pendingDafny.get(file)?.bytes.length …`.
  - Saves the file in the check's pending dafny.
  - If `pendingLimit(check)`, calls `publishDafny(check, false)`.
  - Calls `memory.captureReceipt?.({ name, bytes })`.
  - Returns.
- When the action exists:
  - Calls `check?.verify.add(action.program)`.
- Otherwise:
  - When the check exists and the raw's name starts with "simulate-":
    - Calls `check.programs.get(`quint\0${path.resolve(memory.root)}`)`.
    - If `quint?.id`, calls `check.verify.add(quint)`.
- When `!check?.verify.size`:
  - Calls `writeCacheReceipt(memory.root, file, bytes)`.
- Otherwise:
  - Updates `check.bytes += bytes.length - (check.pending.get(file)?.bytes.length ?? 0)`.
  - Saves the file in the check's pending.
  - Calls `performance.now()`.
  - If the action is missing or `pendingLimit(check)` or the now minus the check's last published is at least the publish interval milliseconds (`PUBLISH_INTERVAL_MS`) or `(now - action.began` is at least `PUBLISH_INTERVAL_MS && now - c…`, calls `publishChecked(check)`.
- Calls `memory.captureReceipt?.({ name, bytes })`.

*Source: [cache.ts:1894–1949](../../../../packages/vibestack/src/cache.ts#L1894-L1949)*

### `remembered(memory, at, produce, keep, schedule?)`

`produce()`, or what it returned the last time for the same key, if that was worth keeping. This is what keeps a check, and an accept, proportional to what changed; only a nightly check reads none of it. Every entry read or written is recorded as used, so that a full check keeps its results while pruning older branches and profiles. A result also names the entries its producer used, the runs of tools beneath it, and a hit keeps those in use too: a change to these tools asks for the result again, and finds the runs still there. Work delayed by a queue reads the same entry once more on admission.

*Takes `memory` (`Memory`), `at` (`Entry | Promise<Entry>`), `produce` (`(memory: Memory) => T | Promise<T>`), `keep` (`(result: T) => boolean`), and optional `schedule` (`(work: (waited: boolean) => Promise<T>) => Promise<T>`); asynchronously returns `Promise<T>`.*

- Sets the e to the at.
- Calls `recallWithMeta<{ result: T; used: string[] }>(memory, e)`.
- When the hit is present:
  - When `hit.stale`:
    - Walks through each name in the hit's value used:
      - Calls `use(memory, name)` (Entries are deleted when unused for a while (see collectGarbage), so a hit says the entry is in use.).
  - Otherwise:
    - Walks through each name in the hit's value used:
      - Calls `memory.used.add(name)`.
      - Calls `sharedCache(name)?.used.add(name)`.
  - Returns the hit's value result.
- Sets the compute to `async () => { const own: Memory = { ...memory, used: new Set(), wrote: false }; con…`.
- Returns `schedule ? schedule((waited) => waited ? remembered(memory, e, produce, keep) : compute()…`.

*Source: [cache.ts:1959–1983](../../../../packages/vibestack/src/cache.ts#L1959-L1983)*

### `isActionEntry(name)`

*Takes `name` (`string`); returns `boolean`.*

Returns whether the name starts with "action-" and `ENTRY.test(name)`.

*Source: [cache.ts:1986](../../../../packages/vibestack/src/cache.ts#L1986)*

### `openCache(root, cache?)`

The cache directory of a project, made if it is not there. Cross-worktree sharing happens read-through via `<git-common-dir>/vibestack-spec-cache/` on miss, avoiding eager cloning and `git` subprocess forks.

*Takes `root` (`string`) and optional `cache` (`string`); returns `string`.*

Calls `fs.mkdirSync(cache, { recursive: true })`, then returns the cache.

*Source: [cache.ts:1992–1995](../../../../packages/vibestack/src/cache.ts#L1992-L1995)*

### `leaves(parts)`

*Takes `parts` (`Record<string, string>`); returns `Map<string, string>`.*

- Sets the found to whether `new Map<string, string>()`.
- Sets the walk to `(at: string, value: unknown) => { if (value !== null && typeof value === "object") …`.
- For each `[name, part]` in `Object.entries(parts)`:
  - Sets the value to the part.
  - When `/^[[{]/.test(part)`:
    - Tries to updates the value to `JSON.parse(part)`; if that fails, handles it with ``.
  - Calls `walk(name, value)`.
- Returns the found.

*Source: [cache.ts:2003–2015](../../../../packages/vibestack/src/cache.ts#L2003-L2015)*

### `isWhy(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "object" && value !== null && "stage" in value && STAGES.some((stage) =>…`.

*Source: [cache.ts:2017–2020](../../../../packages/vibestack/src/cache.ts#L2017-L2020)*

### `keyedEntries(root)`

How each entry in the project's cache was keyed: its first line, or nothing for an entry that cannot be read.

*Takes `root` (`string`); returns `{ name: string; why: Why; }[]`.*

Calls `cacheDirectory(root)`, returns an empty list if `!fs.existsSync(directory)`, and delegates to `fs.readdirSync(directory).filter((name) => ENTRY.test(name)).sort().flatMap((name) => {…`.

*Source: [cache.ts:2023–2036](../../../../packages/vibestack/src/cache.ts#L2023-L2036)*

### `explainMisses(root)`

Why the cache missed: for each entry written for a subject that already had one, the parts of its key that differ from the nearest earlier entry for that subject, and how often each part differed. A subject whose spec changed shows its input; one whose tools or verifier changed shows that part, down to the value inside it.

*Takes `root` (`string`); returns `{ entries: number; misses: Miss[]; parts: Record<string, number>; }`.*

- Calls `keyedEntries(root)` (How each entry in the project's cache was keyed: its first line, or nothing for an entry that cannot be read.).
- Sets the subjects to whether `new Map<string, typeof keyed>()`.
- Walks through each e in the keyed:
  - Sets the subject to ``${e.why.stage}\0${e.why.subject}``.
  - Looks up the subject in the subjects.
  - When the group exists:
    - Appends the e to the group.
  - Otherwise:
    - Saves the subject in the subjects.
- Sets the misses to an empty list.
- Walks through each group in `subjects.values()`:
  - When `!(group.length < 2)`:
    - Calls `group.sort((a, b) => a.why.at.localeCompare(b.why.at) || a.name.localeCompare(b.name))`.
    - Sets the window to `sorted.slice(-32)` when the sorted's length exceeds 32, otherwise the sorted.
    - Calls `window.map((e) => ({ ...e, leaves: leaves(e.why.parts) }))`.
    - For let i = 1; i < ordered.length; i++:
      - Sets the later to the entry for the i in ordered.
      - Sets the best earlier to the first item in the ordered.
      - Sets the best changed to nothing (`undefined`).
      - For let j = 0; j < i; j++:
        - Sets the earlier to the entry for the j in ordered.
        - Sets the changed to an empty list.
        - Sets the exceeded to false.
        - Sets the limit to `bestChanged?.length ?? Infinity`.
        - For each `[part, before]` in `earlier.leaves`:
          - Calls `later.leaves.get(part)`.
          - When the before is not the after:
            - Appends `part`, `before`, and `after` to the changed.
            - When the changed's length is at least the limit:
              - Updates the exceeded to true.
              - Exits the loop.
        - When the exceeded is missing:
          - For each `[part, after]` in `later.leaves`:
            - When the earlier's leaves does not contain the part:
              - Appends `{ part, before: undefined, after }` to the changed.
              - When the changed's length is at least the limit:
                - Updates the exceeded to true.
                - Exits the loop.
        - When the exceeded is missing and the changed's length is below the limit:
          - Updates the best earlier to the earlier.
          - Updates the best changed to the changed.
          - If the changed is empty, exits the loop.
      - Appends `{ stage: later.why.stage, subject: later.why.subject, at: l…` to the misses.
- Sets the parts to an empty object.
- For each `{ changed }` in `misses`:
  - For each `{ part }` in `changed`:
    - Updates `parts[part] = (parts[part] ?? 0) + 1`.
- Returns `{ entries: keyed.length, misses: misses.sort((a, b) => a.at.localeCompare(b.at)), parts }`.

*Source: [cache.ts:2043–2094](../../../../packages/vibestack/src/cache.ts#L2043-L2094)*

### `pruneSharedCas(root, inUse)`

*Takes `root` (`string`) and `inUse` (`ReadonlySet<string>`).*

- Calls `resolveSharedCas(root)`.
- Returns if the shared is missing or `!fs.existsSync(shared.casDir)`.
- Calls `path.join(shared.casDir, ".pruned")`.
- Calls `fs.lstatSync(stampFile, { throwIfNoEntry: false })`.
- Returns if the stamp stat exists and the current time minus the stamp stat's mtime milliseconds is below the shared cas prune interval milliseconds (`SHARED_CAS_PRUNE_INTERVAL_MS`).
- Calls `tryLock(path.join(shared.casDir, "lock"))`.
- Returns if the release is a number.
- Runs with guaranteed cleanup:
  - Calls `pruneCache(shared.casDir, inUse, (name) => ENTRY.test(name), undefined, true, SHARED_CA…`.
  - Tries to call `fs.writeFileSync(stampFile, "")`; if that fails, handles it with ``.
  Always afterwards: calls `release()`.

*Source: [cache.ts:2100–2114](../../../../packages/vibestack/src/cache.ts#L2100-L2114)*

### `pruneProofShared(root)`

*Takes `root` (`string`).*

- Calls `path.join(root, "gen", "proof", ".shared")`.
- Returns if `!fs.existsSync(dir)`.
- Calls `Date.now()`.
- Sets the expired to `now - 30 * 24 * 60 * 60 * 1000`.
- Sets the recent grace to the now minus the view recent grace milliseconds (`VIEW_RECENT_GRACE_MS`).
- Tries the following:
  - Walks through each name in `fs.readdirSync(dir)`:
    - Calls `path.join(dir, name)`.
    - Calls `fs.lstatSync(file, { throwIfNoEntry: false })`.
    - When the stat exists:
      - Sets the is temporary to whether the name ends with ".tmp" or the name starts with ".tmp-".
      - If `isTmp ? stat.mtimeMs < recentGrace : stat.mtimeMs < expired`, calls `fs.rmSync(file, { recursive: true, force: true })`.
  On failure: handles it with ``.

*Source: [cache.ts:2116–2133](../../../../packages/vibestack/src/cache.ts#L2116-L2133)*

### `collectGarbage(memory, conservative?)`

Keep recent branches and profiles for a month, within the larger of 256 MiB and three times what this check uses; never evict this check's entries.

*Takes `memory` (`Memory`) and optional `conservative` (`boolean`).*

Calls `pruneCache(localCache(memory.root), memory.used, undefined, undefined, conservative)`, calls `pruneSharedCas(memory.root, memory.used)`, and calls `pruneProofShared(memory.root)`.

*Source: [cache.ts:2136–2140](../../../../packages/vibestack/src/cache.ts#L2136-L2140)*

### `isTransientCacheTemp(name)`

*Takes `name` (`string`); returns `boolean`.*

Returns whether the name ends with ".tmp" or the name ends with ".seed" or the name starts with ".tmp-".

*Source: [cache.ts:2142](../../../../packages/vibestack/src/cache.ts#L2142)*

### `pruneCache(directory, inUse, owns?, maxEntries?, conservative?, baseBudget?)`

*Takes `directory` (`string`), `inUse` (`ReadonlySet<string>`), optional `owns` (`(name: string) => boolean`), optional `maxEntries` (`number`), optional `conservative` (`boolean`), and optional `baseBudget` (`number`).*

- Returns if `!fs.existsSync(directory)`.
- Calls `Date.now()`.
- Sets the expired to `now - 30 * 24 * 60 * 60 * 1000`.
- Sets the recent grace to the now minus the view recent grace milliseconds (`VIEW_RECENT_GRACE_MS`).
- Sets the retained to an empty list.
- Walks through each name in `fs.readdirSync(directory)`:
  - When `!(name === "lock" || name === "gen-manifest.json" || name === "check-manifest.json" || name === ".pruned")`:
    - Calls `isTransientCacheTemp(name)`.
    - When the transient exists and the owns exists and `!owns(name)`:
      - Calls `path.join(directory, name)`.
      - Calls `fs.lstatSync(file, { throwIfNoEntry: false })`.
      - When the stat exists:
        - When the transient exists:
          - If the stat's mtime milliseconds is below the recent grace, calls `fs.rmSync(file, { recursive: true, force: true })`.
          - Skips to the next iteration.
        - Calls `inUse.has(name)`.
        - When the used is missing and the owns is missing and `!ENTRY.test(name)` or `!stat.isFile()` or the stat's mtime milliseconds is below the expired:
          - Calls `fs.rmSync(file, { recursive: true, force: true })`.
        - Otherwise:
          - Appends `{ file, size: stat.size, touched: stat.mtimeMs, used }` to the retained.
- Calls `retained.reduce((total, entry) => total + entry.size, 0)`.
- Sets the count to the retained's length.
- Calls `Math.max(baseBudget, 3 * retained.reduce((total, entry) => total + (entry.used ? entry.…`.
- Walks through each entry in `retained.filter((entry) => !entry.used).sort((a, b) => a.to…`:
  - If the conservative exists and its touched is at least the recent grace, exits the loop.
  - Sets the over bytes to whether the bytes exceeds the budget.
  - Sets the over count to whether the maximum entries is present and the count exceeds the maximum entries and its touched is below the recent grace.
  - If the over bytes is missing and the over count is missing, exits the loop.
  - Calls `fs.rmSync(entry.file, { force: true })`.
  - Updates `bytes -= entry.size`.
  - Decrements the count.

*Source: [cache.ts:2144–2178](../../../../packages/vibestack/src/cache.ts#L2144-L2178)*
