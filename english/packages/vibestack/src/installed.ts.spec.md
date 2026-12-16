# installed.ts

*Source: [packages/vibestack/src/installed.ts](../../../../packages/vibestack/src/installed.ts) · TypeScript · rev `bdc5245cd6aa`*

## Overview

```mermaid
flowchart LR
    readSaid["readSaid"]
    LASTING["LASTING"]
    isKnown["isKnown"]
    pruneStaleLastingTemps["pruneStaleLastingTemps"]
    acquireLastingLock["acquireLastingLock"]
    sleepBrief["sleepBrief"]
    keepSaid["keepSaid"]
    isLegacyBlottedKey["isLegacyBlottedKey"]
    Known["Known"]
    hookExit["hookExit"]
    lasting["lasting"]
    lastingFile["lastingFile"]
    digestFile["digestFile"]
    executableDigest["executableDigest"]
    packageRoots["packageRoots"]
    packageLocation["packageLocation"]
    evaluatorVersion["evaluatorVersion"]
    pinnedEvaluators["pinnedEvaluators"]
    readEvaluator["readEvaluator"]
    checkEvaluator["checkEvaluator"]
    installedEvaluator["installedEvaluator"]
    evaluatorIdentity["evaluatorIdentity"]
    readSaid --> LASTING
    readSaid --> isKnown
    pruneStaleLastingTemps --> LASTING
    acquireLastingLock --> sleepBrief
    keepSaid --> LASTING
    keepSaid --> acquireLastingLock
    keepSaid --> isLegacyBlottedKey
    keepSaid --> readSaid
    keepSaid --> Known
    keepSaid --> pruneStaleLastingTemps
    hookExit --> keepSaid
    lasting --> readSaid
    lasting --> hookExit
    lastingFile --> lasting
    digestFile --> lastingFile
    executableDigest --> digestFile
    packageRoots --> packageLocation
    evaluatorVersion --> lastingFile
    pinnedEvaluators --> evaluatorVersion
    readEvaluator --> pinnedEvaluators
    readEvaluator --> executableDigest
    checkEvaluator --> installedEvaluator
    evaluatorIdentity --> readEvaluator
    installedEvaluator --> readEvaluator
```

## Data Shapes & Contracts

### `Known` *(Data Shape)* · [installed.ts:21](../../../../packages/vibestack/src/installed.ts#L21)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **files** | list of text | required |
| **stamp** | text | required |
| **value** | text | required |
| **at** | number | optional |

### `PinnedEvaluator` *(Data Shape)* · [installed.ts:202](../../../../packages/vibestack/src/installed.ts#L202)

An evaluator a Quint that a project runs pins: the version its `binaryManager.js` names, and where it keeps that build.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **manager** | text | required, read-only |
| **version** | text | required, read-only |
| **file** | text | required, read-only |

### `ObservedManager` *(Data Shape)* · [installed.ts:222–231](../../../../packages/vibestack/src/installed.ts#L222-L231)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required |
| **dev** | `bigint` | required |
| **ino** | `bigint` | required |
| **size** | `bigint` | required |
| **mtimeNs** | `bigint` | required |
| **ctimeNs** | `bigint` | required |
| **mode** | `bigint` | required |
| **digest** | text | required |

### `CheckMemo` *(Data Shape)* · [installed.ts:271–279](../../../../packages/vibestack/src/installed.ts#L271-L279)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **evaluators** | map from text to `Evaluator` | required |
| **packageManagers** | map from text to `{ name: string; lock?: string }` | required |
| **gitIgnored** | map from text to set of text | required |
| **gitRepoIgnored** | map from text to map from text to list of text | required |
| **testInputs** | map from text to optional text | required |
| **pageInputs** | map from text to optional `{ fingerprint: string; runsTools: boolean }` | required |
| **dafnyPath** | `{ key: string; value: string \| undefined }` | optional |

### `Evaluator` *(Data Shape)* · [installed.ts:336](../../../../packages/vibestack/src/installed.ts#L336)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required |
| **unchanged** | function returning yes/no flag | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`InstallationChanged`** | class | `extends Error` | [installed.ts:8–10](../../../../packages/vibestack/src/installed.ts#L8-L10) |
| **`Said`** | type | map from text to `Known` | [installed.ts:22](../../../../packages/vibestack/src/installed.ts#L22) |

## Behavior

### `LASTING`

What was said of installed files, remembered across processes while each is unchanged: the same device, inode, size, and modification and change times, which a copy or an archive cannot set back. An unchanged toolchain is not read again.

Builds a temporary path alongside the destination.

*Source: [installed.ts:16](../../../../packages/vibestack/src/installed.ts#L16)*

### `isKnown(k)`

*Takes `k`; returns yes/no flag.*

Returns whether `k` is an object and `k` is set and `"files" in k` and the k's files is an array and `k.files.…`.

*Source: [installed.ts:23–26](../../../../packages/vibestack/src/installed.ts#L23-L26)*

### `isLegacyBlottedKey(key)`

*Takes `key` (text); returns yes/no flag.*

Delegates to `key.startsWith("package contents ")`.

*Source: [installed.ts:27](../../../../packages/vibestack/src/installed.ts#L27)*

### `readSaid(inspect?)`

*Takes optional `inspect` (yes/no flag); returns `Said`.*

- Tries the following:
  - Parses `fs.readFileSync(LASTING, "utf8")` as JSON.
  - Returns an empty object if the parsed is not an object or the parsed is not set.
  - Filters `Object.entries(parsed)` to items `([, k]) => isKnown(k)`.
  - If the inspect exists and `(valid.length > MAX_TOOLCHAIN_ENTRIES || valid.some(([key, k]) => isLegacyBlottedKey(key) || k.files.length > 8 || (k.files.leng…`, updates the needs compact to true.
  - Delegates to `Object.fromEntries(valid)`.
  On failure:
    - Returns an empty object.

*Source: [installed.ts:33–46](../../../../packages/vibestack/src/installed.ts#L33-L46)*

### `pruneStaleLastingTemps(now)`

*Takes `now` (number).*

```mermaid
flowchart TD
    s1(["pruneStaleLastingTemps"])
    s2["Gets the parent directory of LASTING"]
    s1 --> s2
    s3["Set prefix"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
```

- Gets the parent directory of `LASTING`.
- Sets the prefix to ``${path.basename(LASTING)}.``.
- Tries the following:
  - Walks through each name in `fs.readdirSync(dir)`:
    - When the name starts with prefix or the name does not end with ".tmp" and the name does not end with ".stale":
      - Builds a temporary path alongside the destination.
      - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
      - If the stat exists and the now minus the stat's mtime milliseconds exceeds the stale temporary milliseconds (`STALE_TMP_MS`), calls `fs.rmSync(full, { force: true })`.
  On failure: handles it with ``.

*Source: [installed.ts:48–59](../../../../packages/vibestack/src/installed.ts#L48-L59)*

### `sleepBrief(ms)`

*Takes `ms` (number); returns "ok", "not-equal", or "timed-out".*

Delegates to `Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)`.

*Source: [installed.ts:60](../../../../packages/vibestack/src/installed.ts#L60)*

### `acquireLastingLock()`

*Returns optional function returning `void)`.*

```mermaid
flowchart TD
    s1(["acquireLastingLock"])
    s2["Set lock file"]
    s1 --> s2
    s3["For each delay in [0, 5, 10, 20, 40, 60]"]
    s2 --> s3
    s4(["Return undefined"])
    s3 --> s4
```

- Sets the lock file to ``${LASTING}.lock``.
- Walks through each delay in `[0, 5, 10, 20, 40, 60]`:
  - If the delay exceeds 0, calls `sleepBrief(delay)`.
  - Calls `tryLock(lockFile)`.
  - Returns the held if the held is a function.
- Returns nothing (`undefined`).

*Source: [installed.ts:61–69](../../../../packages/vibestack/src/installed.ts#L61-L69)*

### `keepSaid()`

*Returns yes/no flag.*

```mermaid
flowchart TD
    s1(["keepSaid"])
    s2{"!Object.keys(learned).length and the needs …?"}
    s1 --> s2
    s3["Return true"]
    s2 -- "Yes" --> s3
    s4["Set release"]
    s2 --> s4
    s5["Protected scope + error handlers"]
    s4 --> s5
```

- Returns true if `!Object.keys(learned).length` and the needs compact is missing.
- Sets the release to nothing (`undefined`).
- Tries the following:
  - Creates directory `path.dirname(LASTING)`.
  - Updates the release to `acquireLastingLock()`.
  - Returns false if the release is missing.
  - Calls `Date.now()`.
  - Transforms each item of `Object.entries({ ...readSaid(), ...learned })
      .filter(([key, k]) => !isLegacyBlottedKey(key) && (!k.files.length || !k.files[0].startsWith(programsPrefix)))`.
  - If the merged's length exceeds the prune existence threshold (`PRUNE_EXISTENCE_THRESHOLD`), updates the merged to `merged.filter(([key, k]) => touched.has(key) || !k.files.le…`.
  - Filters the merged to items `([key]) => touched.has(key)`.
  - Sorts `merged.filter(([key]) => !touched.has(key))`.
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

*Returns yes/no flag.*

Returns process.env.CI === "true" || process.env.GITHUB_ACTIONS === "true.

*Source: [installed.ts:99–101](../../../../packages/vibestack/src/installed.ts#L99-L101)*

### `stampsMatchRestored(recorded, current)`

*Takes `recorded` (text) and `current` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["stampsMatchRestored"])
    s2{"the recorded is the current?"}
    s1 --> s2
    s3["Return true"]
    s2 -- "Yes" --> s3
    s4{"!isRestoredCiCache()?"}
    s2 --> s4
    s5["Return false"]
    s4 -- "Yes" --> s5
    s6["Splits recorded on /[\n ]/"]
    s4 --> s6
    s7["Splits current on /[\n ]/"]
    s6 --> s7
    s8{"the rec lines' length is not the cur lines'…?"}
    s7 --> s8
    s9["Return false"]
    s8 -- "Yes" --> s9
    s10["For let i = 0; i recLines.length; i++"]
    s8 --> s10
    s11(["Return true"])
    s10 --> s11
```

- Returns true if the recorded is the current.
- Returns false if `!isRestoredCiCache()`.
- Splits `recorded` on /[\n ]/.
- Splits `current` on /[\n ]/.
- Returns false if the rec lines' length is not the cur lines' length.
- For let i = 0; i < recLines.length; i++:
  - When the entry for `i` in recLines is not the entry for `i` in curLines:
    - Splits `recLines[i]` on ":".
    - Splits `curLines[i]` on ":".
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

*Takes `key` (text), `files` (list of text), and optional `now` (text); returns `{ value: string | undefined; keep: (value: string) => string; }`.*

```mermaid
flowchart TD
    s1(["lasting"])
    s2{"the said is missing?"}
    s1 --> s2
    s3["said = readSaid(true)"]
    s2 -- "Yes" --> s3
    s4["Set known"]
    s2 --> s4
    s5["Set exact"]
    s4 --> s5
    s6["Set restored"]
    s5 --> s6
    s7["Set hit"]
    s6 --> s7
    s8{"the hit exists?"}
    s7 --> s8
    s9["Date.now()"]
    s8 -- "Yes" --> s9
    s10["service_impl"]
    s8 --> s10
```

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

*Takes `prefix` (text) and `read` (optional function returning text); returns optional function returning text.*

- Sets the known to `new Map<string, { at: string; value: string | undefined }>()`.
- Sets the at to the known stamp (falling back to `stamp([file])`).
- Looks up the file in the known.
- Returns the old's value if the old's at is the at.
- Calls `lasting(`${prefix} ${file}`, [file], at)`.
- Sets the resolved to the value (falling back to `read(fs.readFileSync(file))`).
- If the value is missing and the resolved is present, calls `keep(resolved)`.
- Saves the file in the known.
- Returns the resolved.

*Source: [installed.ts:164–176](../../../../packages/vibestack/src/installed.ts#L164-L176)*

### `digestFile`

*Returns optional function returning text.*

Calls `lastingFile("sha256", (bytes) => createHash("sha256").update(bytes).digest("hex"))`.

*Source: [installed.ts:178](../../../../packages/vibestack/src/installed.ts#L178)*

### `executableDigest(file, knownStamp?)`

The executable's bytes, independent of the directory its installation lives in.

*Takes `file` (text) and optional `knownStamp` (text); returns text.*

Delegates to `digestFile(file, knownStamp)`.

*Source: [installed.ts:181](../../../../packages/vibestack/src/installed.ts#L181)*

### `packageLocation(name, from, exists?)`

*Takes `name` (text), `from` (text), and optional `exists` (function returning yes/no flag); returns optional text.*

- For let dir = from; ; dir = path.dirname(dir):
  - Builds a temporary path alongside the destination.
  - When `path.basename(dir)` is not "node_modules" and `exists(path.join(candidate, "package.json"))`:
    - Calls `exists(candidate)`.
    - Delegates to `fs.realpathSync(candidate)`.
  - Returns nothing (`undefined`) if the directory is `path.dirname(dir)`.

*Source: [installed.ts:183–192](../../../../packages/vibestack/src/installed.ts#L183-L192)*

### `packageRoots(exe, name, exists?)`

*Takes `exe` (text), `name` (text), and optional `exists` (function returning yes/no flag); returns `[string | undefined, string | undefined]`.*

Calls `packageLocation(name, import.meta.dirname, exists)`, then returns `[packageLocation(name, path.resolve(exe, "../../.."), exists) ?? loaded, loaded]`.

*Source: [installed.ts:194–197](../../../../packages/vibestack/src/installed.ts#L194-L197)*

### `evaluatorVersion`

*Returns optional function returning text.*

Calls `lastingFile("quint-eval-ver", (bytes) => bytes.toString("utf8").match(/QUINT_EVALUATOR_…`.

*Source: [installed.ts:199](../../../../packages/vibestack/src/installed.ts#L199)*

### `pinnedEvaluators(root)`

The evaluators each Quint that `root` runs looks for; undefined when one of them cannot say which.

*Takes `root` (text); returns optional `{ exe: string; home: string; pinned: PinnedEvaluator[]; }`.*

```mermaid
flowchart TD
    s1(["pinnedEvaluators"])
    s2["findBin(quint, root)"]
    s1 --> s2
    s3["Set home"]
    s2 --> s3
    s4{"the exe is missing or the home is not absol…?"}
    s3 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6["Set binary"]
    s4 --> s6
    s7["Set pinned"]
    s6 --> s7
    s8["For each location in new Set(packageRoots(exe…"]
    s7 --> s8
    s9(["Return { exe, home, pinned }"])
    s8 --> s9
```

- Calls `findBin("quint", root)`.
- Sets the home to the process's environment quint home (falling back to `path.join(os.homedir(), ".quint")`).
- Returns nothing (`undefined`) if the exe is missing or the home is not absolute.
- Sets the binary to "quint_evaluator.exe" when the process' platform is "win32", otherwise "quint_evaluator".
- Sets the pinned to an empty list.
- Walks through each location in `new Set(packageRoots(exe, "@informalsystems/quint"))`:
  - Returns nothing (`undefined`) if the location is missing.
  - Builds a temporary path alongside the destination.
  - Sets the version to nothing (`undefined`).
  - Tries to updates the version to `evaluatorVersion(manager)`; if that fails, returns nothing (`undefined`).
  - Returns nothing (`undefined`) if the version is missing.
  - Appends an object containing `manager` and `file` to the pinned.
- Returns `exe`, `home`, and `pinned`.

*Source: [installed.ts:205–220](../../../../packages/vibestack/src/installed.ts#L205-L220)*

### `readEvaluator(root, observed?, managers?)`

*Takes `root` (text), optional `observed` (list of text), and optional `managers` (list of `ObservedManager`); returns optional text.*

```mermaid
flowchart TD
    s1(["readEvaluator"])
    s2["pinnedEvaluators(root)"]
    s1 --> s2
    s3{"the found is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Set { exe, home }"]
    s3 --> s5
    s6["Set digests"]
    s5 --> s6
    s7["For each { manager, file } in found.pinned"]
    s6 --> s7
    s8["Joins [...digests] with"]
    s7 --> s8
```

- Calls `pinnedEvaluators(root)` (The evaluators each Quint that `root` runs looks for; undefined when one of them cannot say which.).
- Returns nothing (`undefined`) if the found is missing.
- Sets `{ exe, home }` to the found.
- Sets the digests to `new Set<string>()`.
- Walks through each item in the found's pinned:
  - Tries the following:
    - Calls `fs.accessSync(file, fs.constants.X_OK)`.
    - Calls `fs.statSync(file, { bigint: true })`.
    - Returns nothing (`undefined`) if `!stat.isFile()`.
    - Calls `formatStamp(stat)`.
    - When the observed exists:
      - Gets the parent directory of `file`.
      - Calls `fs.lstatSync(home, { bigint: true })`.
      - Appends the exe to the observed.
    - When the managers exists:
      - Calls `fs.statSync(manager, { bigint: true })`.
      - Returns nothing (`undefined`) if `!mStat.isFile()`.
      - Appends an object containing `file`, `dev`, `ino`, and `size` to the managers.
    - Calls `digests.add(executableDigest(file, at))`.
    On failure:
      - Returns nothing (`undefined`).
- Joins `[...digests]` with " ".

*Source: [installed.ts:233–269](../../../../packages/vibestack/src/installed.ts#L233-L269)*

### `withCheckMemo(run)`

*Takes `run` (function returning `T`); returns `T`.*

Sets the memo to an object containing `evaluators`, `packageManagers`, and `gitIgnored`, then delegates to `checkMemoStore.run(memo, run)`.

*Source: [installed.ts:283–293](../../../../packages/vibestack/src/installed.ts#L283-L293)*

### `currentCheckMemo()`

*Returns optional `CheckMemo`.*

Delegates to `checkMemoStore.getStore()`.

*Source: [installed.ts:295](../../../../packages/vibestack/src/installed.ts#L295)*

### `invalidateCheckInputs(root?)`

*Takes optional `root` (text).*

```mermaid
flowchart TD
    s1(["invalidateCheckInputs"])
    s2["checkMemoStore.getStore()"]
    s1 --> s2
    s3{"the memo is missing?"}
    s2 --> s3
    s4["Return void"]
    s3 -- "Yes" --> s4
    s5{"the root is missing?"}
    s3 --> s5
    s6["memo.gitIgnored.clear()"]
    s5 -- "Yes" --> s6
    s7["Resolves path from root"]
    s5 --> s7
    s8["(() = { try { return fs.realpathSync(resolved…"]
    s7 --> s8
    s9["Set isRelatedPath(key)"]
    s8 --> s9
    s10["For each key in memo.gitIgnored.keys()"]
    s9 --> s10
    s11["For each key in memo.gitRepoIgnored.keys()"]
    s10 --> s11
    s12["memo.testInputs.clear()"]
    s11 --> s12
    s13["memo.pageInputs.clear()"]
    s12 --> s13
    s14["For each key in memo.packageManagers.keys()"]
    s13 --> s14
```

- Calls `checkMemoStore.getStore()`.
- Returns if the memo is missing.
- When the root is missing:
  - Calls `memo.gitIgnored.clear()`.
  - Calls `memo.gitRepoIgnored.clear()`.
  - Calls `memo.testInputs.clear()`.
  - Calls `memo.pageInputs.clear()`.
  - Calls `memo.packageManagers.clear()`.
  - Returns.
- Resolves path from `root`.
- Calls `(() => { try { return fs.realpathSync(resolved); } catch { return resolved; } })()`.
- Helper **`isRelatedPath(key)`** — Returns whether the key is the resolved or the key is the real or the key starts with `${resolved}\0` or `key.startsWith(`${…`.
- Evicts any entries from the memo's git ignored where the key is related path.
- Evicts any entries from the memo's git repository ignored where the key is related path.
- Calls `memo.testInputs.clear()`.
- Calls `memo.pageInputs.clear()`.
- Evicts any entries from the memo's package managers where the key is related path.

*Source: [installed.ts:297–319](../../../../packages/vibestack/src/installed.ts#L297-L319)*

### `checkEvaluator(root)`

*Takes `root` (text); returns optional `Evaluator`.*

- Calls `checkMemoStore.getStore()`.
- Calls `memo?.evaluators.get(root)`.
- Returns the known if the known exists.
- Calls `installedEvaluator(root)`.
- If the evaluator exists, saves the root in the memo's evaluators.
- Returns the evaluator.

*Source: [installed.ts:321–328](../../../../packages/vibestack/src/installed.ts#L321-L328)*

### `evaluatorIdentity(root)`

*Takes `root` (text); returns optional text.*

Calls `checkMemoStore.getStore()`, returns `checkEvaluator(root)?.id` if the memo exists, and delegates to `readEvaluator(root)`.

*Source: [installed.ts:330–334](../../../../packages/vibestack/src/installed.ts#L330-L334)*

### `installedEvaluator(root)`

*Takes `root` (text); returns optional `Evaluator`.*

Sets the observed to an empty list, sets the managers to an empty list, calls `readEvaluator(root, observed, managers)`, and returns `id ? { id, unchanged: () => { const current: string[] = []; if (readEvaluator(root, curre…`.

*Source: [installed.ts:338–360](../../../../packages/vibestack/src/installed.ts#L338-L360)*
