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

Calls `path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"), "vibestack",…`.

*Source: [installed.ts:16](../../../../packages/vibestack/src/installed.ts#L16)*

### `isKnown(k)`

*Takes `k`; returns `boolean`.*

Returns whether the k is an object and the k is set and `"files" in k` and `Array.isArray(k.files)` and `k.files.…`.

*Source: [installed.ts:23–26](../../../../packages/vibestack/src/installed.ts#L23-L26)*

### `isLegacyBlottedKey(key)`

*Takes `key` (`string`); returns `boolean`.*

Delegates to `key.startsWith("package contents ")`.

*Source: [installed.ts:27](../../../../packages/vibestack/src/installed.ts#L27)*

### `readSaid(inspect?)`

*Takes optional `inspect` (`boolean`); returns `Said`.*

- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(LASTING, "utf8"))`.
  - Returns an empty object if the parsed is not an object or the parsed is not set.
  - Calls `Object.entries(parsed).filter(([, k]) => isKnown(k))`.
  - If the inspect exists and `(valid.length > MAX_TOOLCHAIN_ENTRIES || valid.some(([key, k]) => isLegacyBlottedKey(key) || k.files.length > 8 || (k.files.leng…`, updates the needs compact to true.
  - Delegates to `Object.fromEntries(valid)`.
  On failure:
    - Returns an empty object.

*Source: [installed.ts:33–46](../../../../packages/vibestack/src/installed.ts#L33-L46)*

### `pruneStaleLastingTemps(now)`

*Takes `now` (`number`).*

- Calls `path.dirname(LASTING)`.
- Sets the prefix to ``${path.basename(LASTING)}.``.
- Tries the following:
  - Walks through each name in `fs.readdirSync(dir)`:
    - When the name starts with prefix or the name does not end with ".tmp" and the name does not end with ".stale":
      - Calls `path.join(dir, name)`.
      - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
      - If the stat exists and the now minus the stat's mtime milliseconds exceeds the stale temporary milliseconds (`STALE_TMP_MS`), calls `fs.rmSync(full, { force: true })`.
  On failure: handles it with ``.

*Source: [installed.ts:48–59](../../../../packages/vibestack/src/installed.ts#L48-L59)*

### `sleepBrief(ms)`

*Takes `ms` (`number`); returns `"ok" | "not-equal" | "timed-out"`.*

Delegates to `Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)`.

*Source: [installed.ts:60](../../../../packages/vibestack/src/installed.ts#L60)*

### `acquireLastingLock()`

*Returns `(() => void) | undefined`.*

- Sets the lock file to ``${LASTING}.lock``.
- Walks through each delay in `[0, 5, 10, 20, 40, 60]`:
  - If the delay exceeds 0, calls `sleepBrief(delay)`.
  - Calls `tryLock(lockFile)`.
  - Returns the held if the held is a function.
- Returns nothing (`undefined`).

*Source: [installed.ts:61–69](../../../../packages/vibestack/src/installed.ts#L61-L69)*

### `keepSaid()`

*Returns `boolean`.*

- Returns true if `!Object.keys(learned).length` and the needs compact is missing.
- Sets the release to nothing (`undefined`).
- Tries the following:
  - Calls `fs.mkdirSync(path.dirname(LASTING), { recursive: true })`.
  - Updates the release to `acquireLastingLock()`.
  - Returns false if the release is missing.
  - Calls `Date.now()`.
  - Calls `Object.entries({ ...readSaid(), ...learned }) .filter(([key, k]) => !isLegacyBlottedKey…`.
  - If the merged's length exceeds the prune existence threshold (`PRUNE_EXISTENCE_THRESHOLD`), updates the merged to `merged.filter(([key, k]) => touched.has(key) || !k.files.le…`.
  - Calls `merged.filter(([key]) => touched.has(key))`.
  - Calls `merged.filter(([key]) => !touched.has(key)).sort(([, a], [, b]) => (b.at ?? 0) - (a.at …`.
  - Sets the retained to `[...pinned, ...others.slice(0, Math.max(0, MAX_TOOLCHAIN_ENTRIES - pinned.length))]`.
  - Calls `writeWhole(LASTING, JSON.stringify(Object.fromEntries(retained)))`.
  - Calls `pruneStaleLastingTemps(now)`.
  - Updates the needs compact to false.
  - Returns true.
  On failure:
    - Returns false.
  Always afterwards: calls `release?.()`.

*Source: [installed.ts:70–96](../../../../packages/vibestack/src/installed.ts#L70-L96)*

### `hookExit()`

- When the exit hooked is missing:
  - Updates the exit hooked to true.
  - Calls `process.once("exit", keepSaid)`.

*Source: [installed.ts:97](../../../../packages/vibestack/src/installed.ts#L97)*

### `isRestoredCiCache()`

*Returns `boolean`.*

Returns process.env.CI === "true" || process.env.GITHUB_ACTIONS === "true.

*Source: [installed.ts:99–101](../../../../packages/vibestack/src/installed.ts#L99-L101)*

### `stampsMatchRestored(recorded, current)`

*Takes `recorded` (`string`) and `current` (`string`); returns `boolean`.*

- Returns true if the recorded is the current.
- Returns false if `!isRestoredCiCache()`.
- Calls `recorded.split(/[\n ]/)`.
- Calls `current.split(/[\n ]/)`.
- Returns false if the rec lines' length is not the cur lines' length.
- For let i = 0; i < recLines.length; i++:
  - When the entry for the i in recLines is not the entry for the i in curLines:
    - Calls `recLines[i].split(":")`.
    - Calls `curLines[i].split(":")`.
    - Returns false if the r's length is not 6 or the c's length is not 6.
    - Returns false if the first item in the r is the first item in the c and `r[1]` is `c[1]`.
    - Returns false if `r[2]` is not `c[2]` or `r[5]` is not `c[5]`.
    - When `r[3]` is not `c[3]`:
      - Tries the following:
        - Calls `BigInt(r[3])`.
        - Calls `BigInt(c[3])`.
        - Sets the sec match to whether `cm % 1_000_000_000n` is `0n` and the cm is `(rm / 1_000_000_000n) * 1_000_000_000n` or `(r…`.
        - Returns false if the sec match is missing.
        On failure:
          - Returns false.
- Returns true.

*Source: [installed.ts:103–129](../../../../packages/vibestack/src/installed.ts#L103-L129)*

### `lasting(key, files, now?)`

*Takes `key` (`string`), `files` (`string[]`), and optional `now` (`string`); returns `{ value: string | undefined; keep: (value: string) => string; }`.*

- When the said is missing:
  - Updates the said to `readSaid(true)`.
  - If the needs compact exists, calls `hookExit()`.
- Sets the known to the entry for the key in said.
- Sets the exact to whether the known's stamp is the now.
- Sets the restored to whether the exact is missing and the known is present and `stampsMatchRestored(known.stamp, now)`.
- Sets the hit to whether the exact exists or the restored exists.
- When the hit exists:
  - Calls `Date.now()`.
  - When the restored exists:
    - Updates `known.stamp = now`.
    - Updates `learned[key] = known`.
    - Calls `hookExit()`.
  - Otherwise:
    - When `(known.at ?? 0)` is below the ts minus the touch flush age milliseconds (`TOUCH_FLUSH_AGE_MS`):
      - Updates the needs compact to true.
      - Calls `hookExit()`.
  - Updates `known.at = ts`.
  - Adds the key to the touched.
- **`keep(value)`:**
  - Calls `hookExit()`.
  - Adds the key to the touched.
  - Updates `said![key] = learned[key] = { files, stamp: now, value, at: Date.now() }`.
  - Returns the value.

*Source: [installed.ts:131–162](../../../../packages/vibestack/src/installed.ts#L131-L162)*

### `lastingFile(prefix, read)`

*Takes `prefix` (`string`) and `read` (`(bytes: Buffer) => string | undefined`); returns `(file: string, knownStamp?: string) => string | undefined`.*

- Sets the known to whether `new Map<string, { at: string; value: string | undefined }>()`.
- Sets the at to `knownStamp ?? stamp([file])`.
- Looks up the file in the known.
- Returns the old's value if the old's at is the at.
- Calls `lasting(`${prefix} ${file}`, [file], at)`.
- Sets the resolved to `value ?? read(fs.readFileSync(file))`.
- If the value is missing and the resolved is present, calls `keep(resolved)`.
- Saves the file in the known.
- Returns the resolved.

*Source: [installed.ts:164–176](../../../../packages/vibestack/src/installed.ts#L164-L176)*

### `digestFile`

*Returns `(file: string, knownStamp?: string) => string | undefined`.*

Calls `lastingFile("sha256", (bytes) => createHash("sha256").update(bytes).digest("hex"))`.

*Source: [installed.ts:178](../../../../packages/vibestack/src/installed.ts#L178)*

### `executableDigest(file, knownStamp?)`

The executable's bytes, independent of the directory its installation lives in.

*Takes `file` (`string`) and optional `knownStamp` (`string`); returns `string`.*

Delegates to `digestFile(file, knownStamp)`.

*Source: [installed.ts:181](../../../../packages/vibestack/src/installed.ts#L181)*

### `packageLocation(name, from, exists?)`

*Takes `name` (`string`), `from` (`string`), and optional `exists` (`(file: string) => boolean`); returns `string | undefined`.*

- For let dir = from; ; dir = path.dirname(dir):
  - Calls `path.join(dir, "node_modules", name)`.
  - When `path.basename(dir)` is not "node_modules" and `exists(path.join(candidate, "package.json"))`:
    - Calls `exists(candidate)`.
    - Delegates to `fs.realpathSync(candidate)`.
  - Returns nothing (`undefined`) if the directory is `path.dirname(dir)`.

*Source: [installed.ts:183–192](../../../../packages/vibestack/src/installed.ts#L183-L192)*

### `packageRoots(exe, name, exists?)`

*Takes `exe` (`string`), `name` (`string`), and optional `exists` (`(file: string) => boolean`); returns `readonly [string | undefined, string | undefined]`.*

Calls `packageLocation(name, import.meta.dirname, exists)`, then returns `[packageLocation(name, path.resolve(exe, "../../.."), exists) ?? loaded, loaded]`.

*Source: [installed.ts:194–197](../../../../packages/vibestack/src/installed.ts#L194-L197)*

### `evaluatorVersion`

*Returns `(file: string, knownStamp?: string) => string | undefined`.*

Calls `lastingFile("quint-eval-ver", (bytes) => bytes.toString("utf8").match(/QUINT_EVALUATOR_…`.

*Source: [installed.ts:199](../../../../packages/vibestack/src/installed.ts#L199)*

### `pinnedEvaluators(root)`

The evaluators each Quint that `root` runs looks for; undefined when one of them cannot say which.

*Takes `root` (`string`); returns `{ exe: string; home: string; pinned: PinnedEvaluator[]; } | undefined`.*

- Calls `findBin("quint", root)`.
- Sets the home to `process.env.QUINT_HOME ?? path.join(os.homedir(), ".quint")`.
- Returns nothing (`undefined`) if the exe is missing or `!path.isAbsolute(home)`.
- Sets the binary to "quint_evaluator.exe" when the process' platform is "win32", otherwise "quint_evaluator".
- Sets the pinned to an empty list.
- Walks through each location in `new Set(packageRoots(exe, "@informalsystems/quint"))`:
  - Returns nothing (`undefined`) if the location is missing.
  - Calls `path.join(location, "dist/src/rust/binaryManager.js")`.
  - Sets the version to nothing (`undefined`).
  - Tries to updates the version to `evaluatorVersion(manager)`; if that fails, returns nothing (`undefined`).
  - Returns nothing (`undefined`) if the version is missing.
  - Appends `{ manager, version, file: path.join(home, `rust-evaluator-$…` to the pinned.
- Returns `exe`, `home`, and `pinned`.

*Source: [installed.ts:205–220](../../../../packages/vibestack/src/installed.ts#L205-L220)*

### `readEvaluator(root, observed?, managers?)`

*Takes `root` (`string`), optional `observed` (`string[]`), and optional `managers` (`ObservedManager[]`); returns `string | undefined`.*

- Calls `pinnedEvaluators(root)` (The evaluators each Quint that `root` runs looks for; undefined when one of them cannot say which.).
- Returns nothing (`undefined`) if the found is missing.
- Sets `{ exe, home }` to the found.
- Sets the digests to whether `new Set<string>()`.
- For each `{ manager, file }` in `found.pinned`:
  - Tries the following:
    - Calls `fs.accessSync(file, fs.constants.X_OK)`.
    - Calls `fs.statSync(file, { bigint: true })`.
    - Returns nothing (`undefined`) if `!stat.isFile()`.
    - Calls `formatStamp(stat)`.
    - When the observed exists:
      - Calls `path.dirname(file)`.
      - Calls `fs.lstatSync(home, { bigint: true })`.
      - Appends the exe to the observed.
    - When the managers exists:
      - Calls `fs.statSync(manager, { bigint: true })`.
      - Returns nothing (`undefined`) if `!mStat.isFile()`.
      - Appends `{ file: manager, dev: mStat.dev, ino: mStat.ino, size: mSta…` to the managers.
    - Calls `digests.add(executableDigest(file, at))`.
    On failure:
      - Returns nothing (`undefined`).
- Delegates to `[...digests].join(" ")`.

*Source: [installed.ts:233–269](../../../../packages/vibestack/src/installed.ts#L233-L269)*

### `withCheckMemo(run)`

*Takes `run` (`() => T`); returns `T`.*

Sets the memo to `{ evaluators: new Map(), packageManagers: new Map(), gitIgnored: new Map(), gitRepo…`, then delegates to `checkMemoStore.run(memo, run)`.

*Source: [installed.ts:283–293](../../../../packages/vibestack/src/installed.ts#L283-L293)*

### `currentCheckMemo()`

*Returns `CheckMemo | undefined`.*

Delegates to `checkMemoStore.getStore()`.

*Source: [installed.ts:295](../../../../packages/vibestack/src/installed.ts#L295)*

### `invalidateCheckInputs(root?)`

*Takes optional `root` (`string`).*

- Calls `checkMemoStore.getStore()`.
- Returns if the memo is missing.
- When the root is missing:
  - Calls `memo.gitIgnored.clear()`.
  - Calls `memo.gitRepoIgnored.clear()`.
  - Calls `memo.testInputs.clear()`.
  - Calls `memo.pageInputs.clear()`.
  - Calls `memo.packageManagers.clear()`.
  - Returns.
- Calls `path.resolve(root)`.
- Calls `(() => { try { return fs.realpathSync(resolved); } catch { return resolved; } })()`.
- Sets the is related path to `(key: string) => key === resolved || key === real || key.startsWith(`${resolved}\0`…`.
- Evicts any entries from the memo's git ignored where `isRelatedPath(key)`.
- Evicts any entries from the memo's git repository ignored where `isRelatedPath(key)`.
- Calls `memo.testInputs.clear()`.
- Calls `memo.pageInputs.clear()`.
- Evicts any entries from the memo's package managers where `isRelatedPath(key)`.

*Source: [installed.ts:297–319](../../../../packages/vibestack/src/installed.ts#L297-L319)*

### `checkEvaluator(root)`

*Takes `root` (`string`); returns `Evaluator | undefined`.*

- Calls `checkMemoStore.getStore()`.
- Calls `memo?.evaluators.get(root)`.
- Returns the known if the known exists.
- Calls `installedEvaluator(root)`.
- If the evaluator exists, saves the root in the memo's evaluators.
- Returns the evaluator.

*Source: [installed.ts:321–328](../../../../packages/vibestack/src/installed.ts#L321-L328)*

### `evaluatorIdentity(root)`

*Takes `root` (`string`); returns `string | undefined`.*

Calls `checkMemoStore.getStore()`, returns `checkEvaluator(root)?.id` if the memo exists, and delegates to `readEvaluator(root)`.

*Source: [installed.ts:330–334](../../../../packages/vibestack/src/installed.ts#L330-L334)*

### `installedEvaluator(root)`

*Takes `root` (`string`); returns `Evaluator | undefined`.*

Sets the observed to an empty list, sets the managers to an empty list, calls `readEvaluator(root, observed, managers)`, and returns `id ? { id, unchanged: () => { const current: string[] = []; if (readEvaluator(root, curre…`.

*Source: [installed.ts:338–360](../../../../packages/vibestack/src/installed.ts#L338-L360)*
