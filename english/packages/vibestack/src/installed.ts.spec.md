# installed.ts

*Source: [packages/vibestack/src/installed.ts](../../../../packages/vibestack/src/installed.ts) · TypeScript · rev `bdc5245cd6aa`*

## Types & Contracts

- **`InstallationChanged`** *(class)* — extends Error · [installed.ts:8–10](../../../../packages/vibestack/src/installed.ts#L8-L10)
- **`Known`** *(interface)* — `files: string[]`, `stamp: string`, `value: string`, `at?: number` · [installed.ts:21](../../../../packages/vibestack/src/installed.ts#L21)
- **`Said`** *(type)* — Record<string, Known> · [installed.ts:22](../../../../packages/vibestack/src/installed.ts#L22)
- **`PinnedEvaluator`** *(interface)* — An evaluator a Quint that a project runs pins: the version its `binaryManager.js` names, and where it keeps that build. (readonly `manager: string`, readonly `version: string`, readonly `file: string`) · [installed.ts:202](../../../../packages/vibestack/src/installed.ts#L202)
- **`ObservedManager`** *(interface)* — `file: string`, `dev: bigint`, `ino: bigint`, `size: bigint`, `mtimeNs: bigint`, `ctimeNs: bigint`, `mode: bigint`, `digest: string` · [installed.ts:222–231](../../../../packages/vibestack/src/installed.ts#L222-L231)
- **`CheckMemo`** *(interface)* — `evaluators: Map<string, Evaluator>`, `packageManagers: Map<string, { name: string; lock?: string }>`, `gitIgnored: Map<string, Set<string>>`, `gitRepoIgnored: Map<string, Map<string, string[]>>`, `testInputs: Map<string, string | undefined>`, `pageInputs: Map<string, { fingerprint: string; runsTools: boolean } | undefined>`, `dafnyPath?: { key: string; value: string | undefined }` · [installed.ts:271–279](../../../../packages/vibestack/src/installed.ts#L271-L279)
- **`Evaluator`** *(interface)* — `id: string`, `unchanged: () => boolean` · [installed.ts:336](../../../../packages/vibestack/src/installed.ts#L336)

## Behavior

### `LASTING`

What was said of installed files, remembered across processes while each is unchanged: the same device, inode, size, and modification and change times, which a copy or an archive cannot set back. An unchanged toolchain is not read again.

Calls `path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"), "vibestack",…` (as `LASTING`).

*Source: [installed.ts:16](../../../../packages/vibestack/src/installed.ts#L16)*

### `isKnown(k)`

*Takes `k`; returns `boolean`.*

Returns `typeof k === "object" && k !== null && "files" in k && Array.isArray(k.files) && k.files.…`.

*Source: [installed.ts:23–26](../../../../packages/vibestack/src/installed.ts#L23-L26)*

### `isLegacyBlottedKey(key)`

*Takes `key` (`string`); returns `boolean`.*

Returns the result of `key.startsWith("package contents ")`.

*Source: [installed.ts:27](../../../../packages/vibestack/src/installed.ts#L27)*

### `readSaid(inspect?)`

*Takes optional `inspect` (`boolean`); returns `Said`.*

- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(LASTING, "utf8"))` (as `parsed`).
  - Returns `{}` if `parsed` is not an object or `parsed` is null.
  - Calls `Object.entries(parsed).filter(([, k]) => isKnown(k))` (as `valid`).
  - If `inspect` and `(valid.length > MAX_TOOLCHAIN_ENTRIES || valid.some(([key, k]) => isLegacyBlottedKey(key) || k.files.length > 8 || (k.files.leng…`, updates `needsCompact = true`.
  - Returns the result of `Object.fromEntries(valid)`.
  **On failure:**
    - Returns `{}`.

*Source: [installed.ts:33–46](../../../../packages/vibestack/src/installed.ts#L33-L46)*

### `pruneStaleLastingTemps(now)`

*Takes `now` (`number`).*

- Calls `path.dirname(LASTING)` (as `dir`).
- Sets `prefix` to ``${path.basename(LASTING)}.``.
- **Tries the following:**
  - **For each `name` in `fs.readdirSync(dir)`:**
    - If `name` does not start with `prefix` or `name` does not end with `".tmp"` and `name` does not end with `".stale"`, skips to the next iteration.
    - Calls `path.join(dir, name)` (as `full`).
    - Calls `fs.lstatSync(full, { throwIfNoEntry: false })` (as `stat`).
    - If `stat` and `now - stat.mtimeMs` exceeds `STALE_TMP_MS`, calls `fs.rmSync(full, { force: true })`.
  **On failure:** handles it with ``.

*Source: [installed.ts:48–59](../../../../packages/vibestack/src/installed.ts#L48-L59)*

### `sleepBrief(ms)`

*Takes `ms` (`number`); returns `"ok" | "not-equal" | "timed-out"`.*

Returns the result of `Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)`.

*Source: [installed.ts:60](../../../../packages/vibestack/src/installed.ts#L60)*

### `acquireLastingLock()`

*Returns `(() => void) | undefined`.*

- Sets `lockFile` to ``${LASTING}.lock``.
- **For each `delay` in `[0, 5, 10, 20, 40, 60]`:**
  - If `delay` exceeds `0`, calls `sleepBrief(delay)`.
  - Calls `tryLock(lockFile)` (as `held`).
  - Returns `held` if `held` is a function.
- Returns `undefined`.

*Source: [installed.ts:61–69](../../../../packages/vibestack/src/installed.ts#L61-L69)*

### `keepSaid()`

*Returns `boolean`.*

- Returns `true` if `!Object.keys(learned).length` and `needsCompact` is missing or false.
- Sets `release` to `undefined`.
- **Tries the following:**
  - Calls `fs.mkdirSync(path.dirname(LASTING), { recursive: true })`.
  - Updates `release = acquireLastingLock()`.
  - Returns `false` if `release` is missing or false.
  - Calls `Date.now()` (as `now`).
  - Calls `Object.entries({ ...readSaid(), ...learned }) .filter(([key, k]) => !isLegacyBlottedKey…` (as `merged`).
  - If `merged.length` exceeds `PRUNE_EXISTENCE_THRESHOLD`, updates `merged = merged.filter(([key, k]) => touched.has(key) || !k.files.le…`.
  - Calls `merged.filter(([key]) => touched.has(key))` (as `pinned`).
  - Calls `merged.filter(([key]) => !touched.has(key)).sort(([, a], [, b]) => (b.at ?? 0) - (a.at …` (as `others`).
  - Sets `retained` to `[...pinned, ...others.slice(0, Math.max(0, MAX_TOOLCHAIN_ENTRIES - pinned.length))]`.
  - Calls `writeWhole(LASTING, JSON.stringify(Object.fromEntries(retained)))`.
  - Calls `pruneStaleLastingTemps(now)`.
  - Updates `needsCompact = false`.
  - Returns `true`.
  **On failure:**
    - Returns `false`.
  **Always afterwards:** calls `release?.()`.

*Source: [installed.ts:70–96](../../../../packages/vibestack/src/installed.ts#L70-L96)*

### `hookExit()`

- **If** `exitHooked` is missing or false:
  - Updates `exitHooked = true`.
  - Calls `process.once("exit", keepSaid)`.

*Source: [installed.ts:97](../../../../packages/vibestack/src/installed.ts#L97)*

### `isRestoredCiCache()`

*Returns `boolean`.*

Returns `process.env.CI === "true" || process.env.GITHUB_ACTIONS === "true"`.

*Source: [installed.ts:99–101](../../../../packages/vibestack/src/installed.ts#L99-L101)*

### `stampsMatchRestored(recorded, current)`

*Takes `recorded` (`string`) and `current` (`string`); returns `boolean`.*

- Returns `true` if `recorded` is `current`.
- Returns `false` if `!isRestoredCiCache()`.
- Calls `recorded.split(/[\n ]/)` (as `recLines`).
- Calls `current.split(/[\n ]/)` (as `curLines`).
- Returns `false` if `recLines.length` is not `curLines.length`.
- **For let i = 0; i < recLines.length; i++:**
  - If `recLines[i]` is `curLines[i]`, skips to the next iteration.
  - Calls `recLines[i].split(":")` (as `r`).
  - Calls `curLines[i].split(":")` (as `c`).
  - Returns `false` if `r.length` is not `6` or `c.length` is not `6`.
  - Returns `false` if `r[0]` is `c[0]` and `r[1]` is `c[1]`.
  - Returns `false` if `r[2]` is not `c[2]` or `r[5]` is not `c[5]`.
  - **If** `r[3]` is not `c[3]`:
    - **Tries the following:**
      - Calls `BigInt(r[3])` (as `rm`).
      - Calls `BigInt(c[3])` (as `cm`).
      - Sets `secMatch` to `(cm % 1_000_000_000n === 0n && cm === (rm / 1_000_000_000n) * 1_000_000_000n) || (r…`.
      - Returns `false` if `secMatch` is missing or false.
      **On failure:**
        - Returns `false`.
- Returns `true`.

*Source: [installed.ts:103–129](../../../../packages/vibestack/src/installed.ts#L103-L129)*

### `lasting(key, files, now?)`

*Takes `key` (`string`), `files` (`string[]`), and optional `now` (`string`); returns `{ value: string | undefined; keep: (value: string) => string; }`.*

- **If** `said` is missing or false:
  - Updates `said = readSaid(true)`.
  - If `needsCompact`, calls `hookExit()`.
- Sets `known` to `said[key]`.
- Sets `exact` to `known?.stamp === now`.
- Sets `restored` to `!exact && known !== undefined && stampsMatchRestored(known.stamp, now)`.
- Sets `hit` to `exact || restored`.
- **If** `hit`:
  - Calls `Date.now()` (as `ts`).
  - **If** `restored`:
    - Updates `known.stamp = now`.
    - Updates `learned[key] = known`.
    - Calls `hookExit()`.
  - **Otherwise:**
    - **If** `(known.at ?? 0)` is below `ts - TOUCH_FLUSH_AGE_MS`:
      - Updates `needsCompact = true`.
      - Calls `hookExit()`.
  - Updates `known.at = ts`.
  - Calls `touched.add(key)`.
- **`keep(value)`:**
  - Calls `hookExit()`.
  - Calls `touched.add(key)`.
  - Updates `said![key] = learned[key] = { files, stamp: now, value, at: Date.now() }`.
  - Returns `value`.

*Source: [installed.ts:131–162](../../../../packages/vibestack/src/installed.ts#L131-L162)*

### `lastingFile(prefix, read)`

*Takes `prefix` (`string`) and `read` (`(bytes: Buffer) => string | undefined`); returns `(file: string, knownStamp?: string) => string | undefined`.*

- Sets `known` to `new Map<string, { at: string; value: string | undefined }>()`.
- Sets `at` to `knownStamp ?? stamp([file])`.
- Calls `known.get(file)` (as `old`).
- Returns `old.value` if `old?.at` is `at`.
- Calls `lasting(`${prefix} ${file}`, [file], at)` (as `{ value, keep }`).
- Sets `resolved` to `value ?? read(fs.readFileSync(file))`.
- If `value` is missing and `resolved` is present, calls `keep(resolved)`.
- Saves `file` in `known`.
- Returns `resolved`.

*Source: [installed.ts:164–176](../../../../packages/vibestack/src/installed.ts#L164-L176)*

### `digestFile`

*Returns `(file: string, knownStamp?: string) => string | undefined`.*

Calls `lastingFile("sha256", (bytes) => createHash("sha256").update(bytes).digest("hex"))` (as `digestFile`).

*Source: [installed.ts:178](../../../../packages/vibestack/src/installed.ts#L178)*

### `executableDigest(file, knownStamp?)`

The executable's bytes, independent of the directory its installation lives in.

*Takes `file` (`string`) and optional `knownStamp` (`string`); returns `string`.*

Returns the result of `digestFile(file, knownStamp)`.

*Source: [installed.ts:181](../../../../packages/vibestack/src/installed.ts#L181)*

### `packageLocation(name, from, exists?)`

*Takes `name` (`string`), `from` (`string`), and optional `exists` (`(file: string) => boolean`); returns `string | undefined`.*

- **For let dir = from; ; dir = path.dirname(dir):**
  - Calls `path.join(dir, "node_modules", name)` (as `candidate`).
  - **If** `path.basename(dir)` is not "node_modules" and `exists(path.join(candidate, "package.json"))`:
    - Calls `exists(candidate)`.
    - Returns the result of `fs.realpathSync(candidate)`.
  - Returns `undefined` if `dir` is `path.dirname(dir)`.

*Source: [installed.ts:183–192](../../../../packages/vibestack/src/installed.ts#L183-L192)*

### `packageRoots(exe, name, exists?)`

*Takes `exe` (`string`), `name` (`string`), and optional `exists` (`(file: string) => boolean`); returns `readonly [string | undefined, string | undefined]`.*

Calls `packageLocation(name, import.meta.dirname, exists)` (as `loaded`), then returns `[packageLocation(name, path.resolve(exe, "../../.."), exists) ?? loaded, loaded]`.

*Source: [installed.ts:194–197](../../../../packages/vibestack/src/installed.ts#L194-L197)*

### `evaluatorVersion`

*Returns `(file: string, knownStamp?: string) => string | undefined`.*

Calls `lastingFile("quint-eval-ver", (bytes) => bytes.toString("utf8").match(/QUINT_EVALUATOR_…` (as `evaluatorVersion`).

*Source: [installed.ts:199](../../../../packages/vibestack/src/installed.ts#L199)*

### `pinnedEvaluators(root)`

The evaluators each Quint that `root` runs looks for; undefined when one of them cannot say which.

*Takes `root` (`string`); returns `{ exe: string; home: string; pinned: PinnedEvaluator[]; } | undefined`.*

- Calls `findBin("quint", root)` (as `exe`).
- Sets `home` to `process.env.QUINT_HOME ?? path.join(os.homedir(), ".quint")`.
- Returns `undefined` if `exe` is missing or false or `!path.isAbsolute(home)`.
- Sets `binary` to `"quint_evaluator.exe"` when `process.platform` is "win32", otherwise `"quint_evaluator"`.
- Sets `pinned` to `[]`.
- **For each `location` in `new Set(packageRoots(exe, "@informalsystems/quint"))`:**
  - Returns `undefined` if `location` is missing or false.
  - Calls `path.join(location, "dist/src/rust/binaryManager.js")` (as `manager`).
  - Sets `version` to `undefined`.
  - Tries to updates `version = evaluatorVersion(manager)`; if that fails, returns `undefined`.
  - Returns `undefined` if `version` is missing or false.
  - Appends `{ manager, version, file: path.join(home, `rust-evaluator-$…` to `pinned`.
- Returns `{ exe, home, pinned }`.

*Source: [installed.ts:205–220](../../../../packages/vibestack/src/installed.ts#L205-L220)*

### `readEvaluator(root, observed?, managers?)`

*Takes `root` (`string`), optional `observed` (`string[]`), and optional `managers` (`ObservedManager[]`); returns `string | undefined`.*

- Calls `pinnedEvaluators(root)` — The evaluators each Quint that `root` runs looks for; undefined when one of them cannot say which. (as `found`).
- Returns `undefined` if `found` is missing or false.
- Sets `{ exe, home }` to `found`.
- Sets `digests` to `new Set<string>()`.
- **For each `{ manager, file }` in `found.pinned`:**
  - **Tries the following:**
    - Calls `fs.accessSync(file, fs.constants.X_OK)`.
    - Calls `fs.statSync(file, { bigint: true })` (as `stat`).
    - Returns `undefined` if `!stat.isFile()`.
    - Calls `formatStamp(stat)` (as `at`).
    - **If** `observed`:
      - Calls `path.dirname(file)` (as `directory`).
      - Calls `fs.lstatSync(home, { bigint: true })` (as `homeStat`).
      - Appends `exe` to `observed`.
    - **If** `managers`:
      - Calls `fs.statSync(manager, { bigint: true })` (as `mStat`).
      - Returns `undefined` if `!mStat.isFile()`.
      - Appends `{ file: manager, dev: mStat.dev, ino: mStat.ino, size: mSta…` to `managers`.
    - Calls `digests.add(executableDigest(file, at))`.
    **On failure:**
      - Returns `undefined`.
- Returns the result of `[...digests].join(" ")`.

*Source: [installed.ts:233–269](../../../../packages/vibestack/src/installed.ts#L233-L269)*

### `withCheckMemo(run)`

*Takes `run` (`() => T`); returns `T`.*

Sets `memo` to `{ evaluators: new Map(), packageManagers: new Map(), gitIgnored: new Map(), gitRepo…`, then returns the result of `checkMemoStore.run(memo, run)`.

*Source: [installed.ts:283–293](../../../../packages/vibestack/src/installed.ts#L283-L293)*

### `currentCheckMemo()`

*Returns `CheckMemo | undefined`.*

Returns the result of `checkMemoStore.getStore()`.

*Source: [installed.ts:295](../../../../packages/vibestack/src/installed.ts#L295)*

### `invalidateCheckInputs(root?)`

*Takes optional `root` (`string`).*

- Calls `checkMemoStore.getStore()` (as `memo`).
- Returns if `memo` is missing or false.
- **If** `root` is missing:
  - Calls `memo.gitIgnored.clear()`.
  - Calls `memo.gitRepoIgnored.clear()`.
  - Calls `memo.testInputs.clear()`.
  - Calls `memo.pageInputs.clear()`.
  - Calls `memo.packageManagers.clear()`.
  - Returns.
- Calls `path.resolve(root)` (as `resolved`).
- Calls `(() => { try { return fs.realpathSync(resolved); } catch { return resolved; } })()` (as `real`).
- Sets `isRelatedPath` to `(key: string) => key === resolved || key === real || key.startsWith(`${resolved}\0`…`.
- Removes any entries from `memo.gitIgnored` where `isRelatedPath(key)`.
- Removes any entries from `memo.gitRepoIgnored` where `isRelatedPath(key)`.
- Calls `memo.testInputs.clear()`.
- Calls `memo.pageInputs.clear()`.
- Removes any entries from `memo.packageManagers` where `isRelatedPath(key)`.

*Source: [installed.ts:297–319](../../../../packages/vibestack/src/installed.ts#L297-L319)*

### `checkEvaluator(root)`

*Takes `root` (`string`); returns `Evaluator | undefined`.*

- Calls `checkMemoStore.getStore()` (as `memo`).
- Calls `memo?.evaluators.get(root)` (as `known`).
- Returns `known` if `known`.
- Calls `installedEvaluator(root)` (as `evaluator`).
- If `evaluator`, saves `root` in `memo?.evaluators`.
- Returns `evaluator`.

*Source: [installed.ts:321–328](../../../../packages/vibestack/src/installed.ts#L321-L328)*

### `evaluatorIdentity(root)`

*Takes `root` (`string`); returns `string | undefined`.*

Calls `checkMemoStore.getStore()` (as `memo`), returns `checkEvaluator(root)?.id` if `memo`, and returns the result of `readEvaluator(root)`.

*Source: [installed.ts:330–334](../../../../packages/vibestack/src/installed.ts#L330-L334)*

### `installedEvaluator(root)`

*Takes `root` (`string`); returns `Evaluator | undefined`.*

Sets `observed` to `[]`, sets `managers` to `[]`, calls `readEvaluator(root, observed, managers)` (as `id`), and returns `id ? { id, unchanged: () => { const current: string[] = []; if (readEvaluator(root, curre…`.

*Source: [installed.ts:338–360](../../../../packages/vibestack/src/installed.ts#L338-L360)*
