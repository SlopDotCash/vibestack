# cache.ts

*Source: [packages/vibestack/src/cache.ts](../../../../packages/vibestack/src/cache.ts) · TypeScript · rev `1e7017ed7741`*

## Data Shapes & Contracts

### `ViewManifest` *(Data Shape)* · [cache.ts:622–628](../../../../packages/vibestack/src/cache.ts#L622-L628)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required |
| **expected** | list of text | required |
| **bytes** | number | required |
| **files** | list of `[string, string]` | required |
| **links** | list of `[string, string]` | required |

### `Memory` *(Data Shape)* · [cache.ts:1587–1596](../../../../packages/vibestack/src/cache.ts#L1587-L1596)

The remembered results of one check: whether it may read them, and every entry it read or wrote.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | text | required |
| **fresh** | yes/no flag | required |
| **used** | set of text | required |
| **wrote** | yes/no flag | optional |
| **actionSignal** | `AbortSignal` | optional |
| **actionProjection** | `{ version: string; encode: (value: unknown) => unknown }` | optional |
| **captureReceipt** | function returning nothing | optional |

### `Why` *(Data Shape)* · [cache.ts:1600](../../../../packages/vibestack/src/cache.ts#L1600)

How an entry was keyed, as `cache why` reads it: what it is for, when it was written, and each part as it was, or a long part by its digest.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **stage** | `Stage` | required |
| **subject** | text | required |
| **at** | text | required |
| **parts** | map from text to text | required |

### `Entry` *(Data Shape)* · [cache.ts:1605](../../../../packages/vibestack/src/cache.ts#L1605)

An entry of `.spec-cache`, compressed, since a run of the simulator says megabytes: a line of JSON saying how it was keyed (`Why`), and the JSON of what it holds.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required |
| **file** | text | required |
| **reusable** | yes/no flag | required |
| **evaluator** | `Evaluator` | optional |
| **why** | `Omit<Why, "at">` | required |

### `Changed` *(Data Shape)* · [cache.ts:1999](../../../../packages/vibestack/src/cache.ts#L1999)

A part of a key that differs between two entries for one subject, by its path: a value inside a part that is JSON is told apart by its own path.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **part** | text | required |
| **before** | text | optional |
| **after** | text | optional |

### `Miss` *(Data Shape)* · [cache.ts:2001](../../../../packages/vibestack/src/cache.ts#L2001)

An entry written for a subject that already had one: the result was produced again because these parts of its key changed.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **stage** | `Stage` | required |
| **subject** | text | required |
| **at** | text | required |
| **was** | text | required |
| **now** | text | required |
| **changed** | list of `Changed` | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`SharedCasInfo`** | type | Dafny's files and their stamps, as installed now: read once for each check (`steady`), and on every call outside one. (`{ casDir: string; fallbackMainCache?: string }` or none) | [cache.ts:43](../../../../packages/vibestack/src/cache.ts#L43) |
| **`Check`** | type | `{ installation?: DafnyInstall \| { at: string; files?: undefined }; programs: Map<string, Program \| undefined>; evaluators: Map<string, Evaluator>; cacheDirs: M…` | [cache.ts:44–65](../../../../packages/vibestack/src/cache.ts#L44-L65) |
| **`PkgDigestEntry`** | type | `{ sig: string; digest: string; at: number }` | [cache.ts:226](../../../../packages/vibestack/src/cache.ts#L226) |
| **`Isolated`** | type | `{ dir: string; entry: string; script?: string }` | [cache.ts:294](../../../../packages/vibestack/src/cache.ts#L294) |
| **`Program`** | type | `{ exe: string; unchanged: () => boolean; verifyIsolated?: () => boolean } & ({ id: string; isolated: Isolated } \| { id: undefined; isolated?: never })` | [cache.ts:295](../../../../packages/vibestack/src/cache.ts#L295) |
| **`VersionUnsaid`** | class | `extends Error` | [cache.ts:1347](../../../../packages/vibestack/src/cache.ts#L1347) |
| **`Stage`** | type | `(typeof STAGES)[number]` | [cache.ts:1506](../../../../packages/vibestack/src/cache.ts#L1506) |
| **`Key`** | type | What a key is made of, each part by its name. A part that cannot be known makes the entry one never reused. (map from text to optional text) | [cache.ts:1598](../../../../packages/vibestack/src/cache.ts#L1598) |

## Behavior

### `zstdFast(input)`

*Takes `input` (text or `Uint8Array`).*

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

*Takes `file` (text).*

Delegates to `createHash("sha256").update(fs.readFileSync(file)).digest("hex")`.

*Source: [cache.ts:38](../../../../packages/vibestack/src/cache.ts#L38)*

### `inSteadyCheck()`

*Returns yes/no flag.*

Returns `!!checking.getStore()`.

*Source: [cache.ts:67](../../../../packages/vibestack/src/cache.ts#L67)*

### `USE_TOUCH_MS`

*Returns number.*

Sets the use touch milliseconds (`USE_TOUCH_MS`) to `24 * 60 * 60 * 1000`.

*Source: [cache.ts:69](../../../../packages/vibestack/src/cache.ts#L69)*

### `pendingLimit(check)`

*Takes `check` (`Check`); returns yes/no flag.*

Returns whether `check.pending.size + check.pendingDafny.size` is at least the maximum pending entries (`MAX_PENDING_ENTRIES`) or `check.bytes + chec…`.

*Source: [cache.ts:75–77](../../../../packages/vibestack/src/cache.ts#L75-L77)*

### `includePrograms(check, scope?)`

*Takes `check` (`Check`) and optional `scope` ("all" or "lsc").*

```mermaid
flowchart TD
    s1(["includePrograms"])
    s2["For each [key, program] in check.programs"]
    s1 --> s2
    s3{"the scope is all?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
```

- Walks through each entry (`key` and `program`) in the check's programs:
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

*Takes `check` (`Check`) and `scope` ("none", "lsc", or "all"); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["verifyPrograms"])
    s2{"the scope is all?"}
    s1 --> s2
    s3["includePrograms(check, all)"]
    s2 -- "Yes" --> s3
    s4["Checks whether any item in [...check.verify] …"]
    s2 --> s4
    s5{"the replaced is missing and the check's cha…?"}
    s4 --> s5
    s6["Return true"]
    s5 -- "Yes" --> s6
    s7["check.changed = true"]
    s5 --> s7
    s8["resetPending(check)"]
    s7 --> s8
    s9{"the replaced exists?"}
    s8 --> s9
    s10["Fail: InstallationChanged"]
    s9 -- "Yes" --> s10
    s11(["Return false"])
    s9 --> s11
```

- When the scope is "all":
  - Calls `includePrograms(check, "all")`.
- Otherwise:
  - If the scope is "lsc", calls `includePrograms(check, "lsc")`.
- Checks whether any item in `[...check.verify]` satisfies `!tool.unchanged()`.
- Returns true if the replaced is missing and the check's changed is missing.
- Updates `check.changed = true`.
- Calls `resetPending(check)`.
- Throws `InstallationChanged` if the replaced exists.
- Returns false.

*Source: [cache.ts:98–107](../../../../packages/vibestack/src/cache.ts#L98-L107)*

### `publishChecked(check?)`

*Takes optional `check`.*

```mermaid
flowchart TD
    s1(["publishChecked"])
    s2{"the check is missing?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4{"!verifyPrograms(check, none) or the check's…?"}
    s2 --> s4
    s5["Return void"]
    s4 -- "Yes" --> s5
    s6["For each [file, { root, bytes }] in check.pen…"]
    s4 --> s6
    s7["check.pending.clear()"]
    s6 --> s7
    s8["check.verify.clear()"]
    s7 --> s8
    s9["check.bytes = 0"]
    s8 --> s9
    s10["check.lastPublished = performance.now()"]
    s9 --> s10
```

- Returns if the check is missing.
- Returns if `!verifyPrograms(check, "none")` or the check's pending size is missing.
- Walks through each entry (`file`, `{ root`, and `bytes }`) in the check's pending:
  - Calls `writeCacheReceipt(root, file, bytes)`.
- Calls `check.pending.clear()`.
- Calls `check.verify.clear()`.
- Updates `check.bytes = 0`.
- Updates `check.lastPublished = performance.now()`.

*Source: [cache.ts:109–117](../../../../packages/vibestack/src/cache.ts#L109-L117)*

### `publishDafny(check, complete?)`

*Takes `check` (`Check`) and optional `complete` (yes/no flag).*

```mermaid
flowchart TD
    s1(["publishDafny"])
    s2["Set scope"]
    s1 --> s2
    s3{"the scope is all?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5["Set installed"]
    s3 --> s5
    s6{"the installed exists and installed.files ? …?"}
    s5 --> s6
    s7["check.changed = true"]
    s6 -- "Yes" --> s7
    s8["For each [file, { root, bytes }] in check.pen…"]
    s6 --> s8
    s9["check.pendingDafny.clear()"]
    s8 --> s9
    s10["check.dafnyBytes = 0"]
    s9 --> s10
    s11["check.dafnyNeedsAll = false"]
    s10 --> s11
```

- Sets the scope to "all" when the complete exists or `check.dafnyNeedsAll`, otherwise "lsc".
- When the scope is "all":
  - Returns if `!verifyPrograms(check, "all")`.
- Otherwise:
  - Sets the lsc tools to an empty list.
  - Walks through each entry (`key` and `program`) in the check's programs:
    - If `program?.id` and the key starts with "lsc\0", appends the program to the lsc tools.
  - Checks whether any item in the lsc tools satisfies `!tool.unchanged()`.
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
- Walks through each entry (`file`, `{ root`, and `bytes }`) in the check's pending dafny:
  - Calls `writeCacheReceipt(root, file, bytes)`.
- Calls `check.pendingDafny.clear()`.
- Updates `check.dafnyBytes = 0`.
- Updates `check.dafnyNeedsAll = false`.

*Source: [cache.ts:119–147](../../../../packages/vibestack/src/cache.ts#L119-L147)*

### `certifyInstallation()`

```mermaid
flowchart TD
    s1(["certifyInstallation"])
    s2["checking.getStore()"]
    s1 --> s2
    s3{"the check is missing?"}
    s2 --> s3
    s4["Return void"]
    s3 -- "Yes" --> s4
    s5["publishDafny(check, true)"]
    s3 --> s5
    s6{"check.changed?"}
    s5 --> s6
    s7["Fail: InstallationChanged"]
    s6 -- "Yes" --> s7
    s8["For each [file, { root, bytes }] in check.pen…"]
    s6 --> s8
    s9["resetPending(check)"]
    s8 --> s9
    s10["check.certified = true"]
    s9 --> s10
```

- Calls `checking.getStore()`.
- Returns if the check is missing.
- Calls `publishDafny(check, true)`.
- Throws `InstallationChanged` if `check.changed`.
- Walks through each entry (`file`, `{ root`, and `bytes }`) in the check's pending:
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

*Takes `run` (function returning async `T`).*

Delegates to `withCheckMemo(() => { const check: Check = { programs: new Map(), evaluators: currentCh…`.

*Source: [cache.ts:164–191](../../../../packages/vibestack/src/cache.ts#L164-L191)*

### `withStableInstallation(attempt)`

*Takes `attempt` (function returning async `T`); asynchronously returns `T`.*

- For let retries = 0; ; retries++:
  - Tries to delegates to `steady(attempt)` (Run a check, which reads Dafny's installation once: its final certification checks that installation even after a wholly warm run.); if that fails, throws `error` if `!(error instanceof InstallationChanged)` or the retries is 2.

*Source: [cache.ts:193–199](../../../../packages/vibestack/src/cache.ts#L193-L199)*

### `perCheck(read)`

*Takes `read` (function returning async `T`); returns function returning async `T`.*

- Sets the known to `new WeakMap<Check, Promise<T>>()`.
- Calls `checking.getStore()`.
- If the scope is missing, delegates to `read()`.
- Looks up the scope in the known.
- If the result is missing, saves the scope in the known.
- Returns the result.

*Source: [cache.ts:201–210](../../../../packages/vibestack/src/cache.ts#L201-L210)*

### `TOOL_PACKAGES`

| Key | Value |
| :--- | :--- |
| `quint` | { pkg: "@informalsystems/quint" } |
| `lsc` | { pkg: "lemmascript", skipPackages: ["lemmascript-guard", "lemmascr… |

*Source: [cache.ts:212–215](../../../../packages/vibestack/src/cache.ts#L212-L215)*

### `toolScriptName(tool)`

*Takes `tool` (`keyof typeof TOOL_PACKAGES`); returns "simulator" or "lsc-worker".*

Returns tool === "quint" ? "simulator" : "lsc-worker.

*Source: [cache.ts:216](../../../../packages/vibestack/src/cache.ts#L216)*

### `toolScriptPath(tool)`

*Takes `tool` (`keyof typeof TOOL_PACKAGES`).*

Builds a temporary path alongside the destination.

*Source: [cache.ts:217](../../../../packages/vibestack/src/cache.ts#L217)*

### `isSkippedToolFile(pkgName, entryName)`

*Takes `pkgName` (text) and `entryName` (text); returns yes/no flag.*

Returns whether `/\.map$/i.test(entryName)` or `/\.md$/i.test(entryName)` or `SKIPPED_DOC_NAME.test(entryName)…`.

*Source: [cache.ts:219–223](../../../../packages/vibestack/src/cache.ts#L219-L223)*

### `pkgDigestsFile()`

Builds a temporary path alongside the destination.

*Source: [cache.ts:230](../../../../packages/vibestack/src/cache.ts#L230)*

### `loadPkgDigests()`

*Returns map from text to `PkgDigestEntry`.*

```mermaid
flowchart TD
    s1(["loadPkgDigests"])
    s2{"the package digests cache exists?"}
    s1 --> s2
    s3["Return pkgDigestsCache"]
    s2 -- "Yes" --> s3
    s4["Protected scope + error handlers"]
    s2 --> s4
    s5["pkgDigestsCache = {}"]
    s4 --> s5
    s6(["Return pkgDigestsCache"])
    s5 --> s6
```

- Returns the package digests cache if the package digests cache exists.
- Tries the following:
  - Parses `fs.readFileSync(pkgDigestsFile(), "utf8")` as JSON.
  - When the raw exists and the raw is an object:
    - Sets the valid to an empty object.
    - Walks through each entry (`k` and `v`) in `Object.entries(raw)`:
      - If `v` exists and `v` is an object and `"sig" in v` and `"digest" in v` and the v's sig is a string and the v's digest is a string, updates `valid[k] = { sig: v.sig, digest: v.digest, at: "at" in v && typeof v.a…`.
    - Updates the package digests cache to the valid.
    - Returns the valid.
  On failure: handles it with ``.
- Updates the package digests cache to an empty object.
- Returns the package digests cache.

*Source: [cache.ts:232–249](../../../../packages/vibestack/src/cache.ts#L232-L249)*

### `flushPkgDigests()`

```mermaid
flowchart TD
    s1(["flushPkgDigests"])
    s2{"the package digests dirty is missing or the…?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["pkgDigestsFile()"]
    s2 --> s4
    s5["Set release"]
    s4 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
```

- Returns if the package digests dirty is missing or the package digests cache is missing.
- Calls `pkgDigestsFile()`.
- Sets the release to nothing (`undefined`).
- Tries the following:
  - Creates directory `path.dirname(file)`.
  - Updates the release to `tryLock(`${file}.lock`)`.
  - Returns if the release is a number.
  - Sets the disk to an empty object.
  - Tries the following:
    - Parses `fs.readFileSync(file, "utf8")` as JSON.
    - If the parsed exists and the parsed is an object, updates the disk to `parsed as Record<string, PkgDigestEntry>`.
    On failure: handles it with ``.
  - Calls `Object.entries({ ...disk, ...pkgDigestsCache }) .sort(([, a], [, b]) => (b.at ?? 0) - (…`.
  - Calls `writeWhole(file, JSON.stringify(Object.fromEntries(merged)))`.
  - Updates the package digests dirty to false.
  On failure: handles it with ``.
  Always afterwards: if the release is a function, calls `release()`.

*Source: [cache.ts:251–272](../../../../packages/vibestack/src/cache.ts#L251-L272)*

### `cachedPkgDigest(dir, sig, compute)`

*Takes `dir` (text), `sig` (text), and `compute` (function returning text); returns text.*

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

*Takes `name` (text); returns yes/no flag.*

Delegates to `/^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/i.test(name)`.

*Source: [cache.ts:291](../../../../packages/vibestack/src/cache.ts#L291)*

### `nodeFlags()`

*Returns text.*

Serializes `NODE_FLAGS.map((name) => process.env[name] ?? "")` to JSON.

*Source: [cache.ts:293](../../../../packages/vibestack/src/cache.ts#L293)*

### `isoIndexPath(index)`

*Takes `index` (text); returns text.*

Delegates to `index.replace(/\.json\.zst$/, ".iso.zst")`.

*Source: [cache.ts:298](../../../../packages/vibestack/src/cache.ts#L298)*

### `viewManifestPath(view)`

*Takes `view` (text).*

Builds a temporary path alongside the destination.

*Source: [cache.ts:299](../../../../packages/vibestack/src/cache.ts#L299)*

### `leasesDir(cacheDir)`

*Takes `cacheDir` (text).*

Builds a temporary path alongside the destination.

*Source: [cache.ts:300](../../../../packages/vibestack/src/cache.ts#L300)*

### `locksDir(cacheDir)`

*Takes `cacheDir` (text).*

Builds a temporary path alongside the destination.

*Source: [cache.ts:301](../../../../packages/vibestack/src/cache.ts#L301)*

### `acquireViewLease(cacheDir, viewName)`

*Takes `cacheDir` (text) and `viewName` (text).*

```mermaid
flowchart TD
    s1(["acquireViewLease"])
    s2["leasesDir(cacheDir)"]
    s1 --> s2
    s3["Builds path from dir / ${viewName}.${process.…"]
    s2 --> s3
    s4{"the active leases already contains the lease?"}
    s3 --> s4
    s5["Return void"]
    s4 -- "Yes" --> s5
    s6["acquireProgramLock(path.join(locksDir(cacheDi…"]
    s4 --> s6
    s7["Guaranteed cleanup block"]
    s6 --> s7
```

- Calls `leasesDir(cacheDir)`.
- Builds a temporary path alongside the destination.
- Returns if the active leases already contains the lease.
- Calls `acquireProgramLock(path.join(locksDir(cacheDir), "prune.lock"))`.
- Runs with guaranteed cleanup:
  - Creates directory `dir`.
  - Writes file `lease`.
  - Adds the lease to the active leases.
  - When the lease exit hooked is missing:
    - Updates the lease exit hooked to true.
    - Helper **`process.once("exit")`:**
      - Walks through each file in the active leases:
        - Tries to call `fs.rmSync(file, { force: true })`; if that fails, handles it with ``.
      - Calls `activeLeases.clear()`.
  Always afterwards: calls `release?.()`.

*Source: [cache.ts:305–326](../../../../packages/vibestack/src/cache.ts#L305-L326)*

### `writeOnceAtomic(target, bytes, expectedDigest)`

*Takes `target` (text), `bytes` (`Buffer`), and `expectedDigest` (text).*

```mermaid
flowchart TD
    s1(["writeOnceAtomic"])
    s2["Set temporary"]
    s1 --> s2
    s3["Guaranteed cleanup block"]
    s2 --> s3
    s4["writeWhole(target, bytes)"]
    s3 --> s4
```

- Sets the temporary to ``${target}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.tmp``.
- Runs with guaranteed cleanup:
  - Writes file `tmp`.
  - Tries the following:
    - Calls `fs.linkSync(tmp, target)`.
    - Returns.
    If `error (error)` occurs:
      - Returns if `(error as NodeJS.ErrnoException).code` is "EEXIST" and `hashFileBytes(target)` is the expected digest.
  Always afterwards: calls `fs.rmSync(tmp, { force: true })`.
- Calls `writeWhole(target, bytes)`.

*Source: [cache.ts:328–342](../../../../packages/vibestack/src/cache.ts#L328-L342)*

### `buildSourceDirs(graphDirs, isolatedRoot)`

*Takes `graphDirs` (list of text) and `isolatedRoot` (text); returns list of `{ prefix: string; dst: any; }`.*

Sorts `graphDirs.map((dir, index) => ({
    prefix: dir + path.sep,
    dst: path.join(isolatedRoot, "packages", String(index)),
  }))`.

*Source: [cache.ts:344–349](../../../../packages/vibestack/src/cache.ts#L344-L349)*

### `verifyHardlinkCtimeOnly(file, prevDev, prevIno, prevSize, prevMtimeNs, ownerMode, sourceDirs)`

*Takes `file` (text), `prevDev` (`bigint`), `prevIno` (`bigint`), `prevSize` (`bigint`), `prevMtimeNs` (`bigint`), `ownerMode` (`bigint`), and `sourceDirs` (list of `{ prefix: string; dst: string }`).*

```mermaid
flowchart TD
    s1(["verifyHardlinkCtimeOnly"])
    s2["Set real file"]
    s1 --> s2
    s3["Set stat"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
    s5["Finds the matching item in sourceDirs ((entry…"]
    s4 --> s5
    s6{"the owner is missing?"}
    s5 --> s6
    s7["Return undefined"]
    s6 -- "Yes" --> s7
    s8["Builds path from owner.dst / realFile.slice(o…"]
    s6 --> s8
    s9["Protected scope + error handlers"]
    s8 --> s9
```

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
- Builds a temporary path alongside the destination.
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

*Takes `observations` (map from text to text), `links` (map from text to text), `graph` (list of `{ dir: string }`), and `isolatedRoot` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["verifyObservedFiles"])
    s2{"sameFiles(observations, links)?"}
    s1 --> s2
    s3["Return true"]
    s2 -- "Yes" --> s3
    s4{"!sameFiles([], links)?"}
    s2 --> s4
    s5["Return false"]
    s4 -- "Yes" --> s5
    s6["buildSourceDirs(graph.map((node) = node.dir),…"]
    s4 --> s6
    s7["For each [file, expectedStamp] in observations"]
    s6 --> s7
    s8(["Return true"])
    s7 --> s8
```

- Returns true if `sameFiles(observations, links)`.
- Returns false if `!sameFiles([], links)`.
- Calls `buildSourceDirs(graph.map((node) => node.dir), isolatedRoot)`.
- Walks through each entry (`file` and `expectedStamp`) in the observations:
  - Calls `fileStamp(file)`.
  - When the current is not the expected stamp:
    - Returns false if the expected stamp is missing or the current is missing.
    - Splits `expectedStamp` on ":".
    - Splits `current` on ":".
    - Returns false if the previous' length is not 6 or the next's length is not 6 or the first item in the previous is not the first item in the next or `prev[1]` is not `next[1]` or `prev[2]` is not `next[2]` or `prev[3]` is not `next[3]` or `prev[…`.
    - Calls `verifyHardlinkCtimeOnly(file, BigInt(prev[0]), BigInt(prev[1]), BigInt(prev[2]), BigInt…`.
    - Returns false if the after is missing.
    - Saves the file in the observations.
- Returns true.

*Source: [cache.ts:381–402](../../../../packages/vibestack/src/cache.ts#L381-L402)*

### `verifyParsedSourceFiles(parsedFiles, parsedLinks, sourceDirs)`

*Takes `parsedFiles` (list of `ParsedStamp`), `parsedLinks` (list of `ParsedStamp`), and `sourceDirs` (list of `{ prefix: string; dst: string }`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["verifyParsedSourceFiles"])
    s2{"sameParsed(parsedFiles, true) and sameParse…?"}
    s1 --> s2
    s3["Return true"]
    s2 -- "Yes" --> s3
    s4{"!sameParsed(parsedLinks, false)?"}
    s2 --> s4
    s5["Return false"]
    s4 -- "Yes" --> s5
    s6["For let i = 0; i parsedFiles.length; i++"]
    s4 --> s6
    s7(["Return true"])
    s6 --> s7
```

- Returns true if `sameParsed(parsedFiles, true)` and `sameParsed(parsedLinks, false)`.
- Returns false if `!sameParsed(parsedLinks, false)`.
- For let i = 0; i < parsedFiles.length; i++:
  - Sets the entry to the entry for `i` in parsedFiles.
  - When `!(sameParsed([entry], true))`:
    - Sets `[file, empty, dev, ino, size, mtimeNs, …` to the entry.
    - Returns false if the empty exists.
    - Calls `verifyHardlinkCtimeOnly(file, dev, ino, size, mtimeNs, ownerMode, sourceDirs)`.
    - Returns false if the after is missing.
    - Updates `parsedFiles[i] = [file, false, after.dev, after.ino, after.size, after.mtime…`.
- Returns true.

*Source: [cache.ts:404–421](../../../../packages/vibestack/src/cache.ts#L404-L421)*

### `sleepSync(ms)`

*Takes `ms` (number); returns "ok", "not-equal", or "timed-out".*

Delegates to `Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)`.

*Source: [cache.ts:423](../../../../packages/vibestack/src/cache.ts#L423)*

### `acquireProgramLock(lockFile, view?)`

*Takes `lockFile` (text) and optional `view` (text); returns optional function returning `void)`.*

```mermaid
flowchart TD
    s1(["acquireProgramLock"])
    s2["Creates directory path.dirname(lockFile)"]
    s1 --> s2
    s3["Set deadline"]
    s2 --> s3
    s4["Set delay"]
    s3 --> s4
    s5["For true"]
    s4 --> s5
```

- Creates directory `path.dirname(lockFile)`.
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

*Takes `dir` (text); returns optional text.*

- For let at = dir; at !== path.dirname(at); at = path.dirname(at):
  - Returns the at if `path.basename(at)` is ".pnpm".
- Returns nothing (`undefined`).

*Source: [cache.ts:438–441](../../../../packages/vibestack/src/cache.ts#L438-L441)*

### `pnpmSearchPaths(from, store)`

*Takes `from` (text) and `store` (text); returns list of text.*

- Sets the paths to an empty list.
- For let dir = from; dir.startsWith(store + path.s…; dir = path.dirname(dir):
  - If `path.basename(dir)` is not "node_modules", appends `path.join(dir, "node_modules")` to the paths.
- Returns the paths.

*Source: [cache.ts:443–449](../../../../packages/vibestack/src/cache.ts#L443-L449)*

### `shimNode(exe, text, observe)`

*Takes `exe` (text), `text` (text), and `observe` (function returning yes/no flag); returns optional text.*

```mermaid
flowchart TD
    s1(["shimNode"])
    s2["Set windows"]
    s1 --> s2
    s3["Set guard"]
    s2 --> s3
    s4["Set adjacent call"]
    s3 --> s4
    s5["Set path call"]
    s4 --> s5
    s6{"!text.split(/\r?\n/).includes(guard) or !ad…?"}
    s5 --> s6
    s7["Return undefined"]
    s6 -- "Yes" --> s7
    s8["Set executable(file)"]
    s6 --> s8
    s9["Builds path from path.dirname(exe) / windows …"]
    s8 --> s9
    s10["Set chosen"]
    s9 --> s10
    s11{"the chosen is missing?"}
    s10 --> s11
    s12["Handle branch"]
    s11 -- "Yes" --> s12
    s13{"the chosen is missing?"}
    s11 --> s13
    s14["Return undefined"]
    s13 -- "Yes" --> s14
    s15["fs.realpathSync(chosen)"]
    s13 --> s15
    s16(["Return resolved === fs.realpathSync(proces…"])
    s15 --> s16
```

- Sets the windows to process.platform === "win32.
- Sets the guard to '@IF EXIST "%~dp0\\node.exe" (' when the windows exists, otherwise 'if [ -x "$basedir/node" ]; then'.
- Sets the adjacent call to `/^ "%~dp0\\node\.exe" /m` when the windows exists, otherwise `/^ exec "\$basedir\/node" /m`.
- Sets the path call to `/^ node /m` when the windows exists, otherwise `/^ exec node /m`.
- Returns nothing (`undefined`) if `!text.split(/\r?\n/).includes(guard)` or `!adjacentCall.test(text)` or `!pathCall.test(text)` or `/^ *(?:export |@SET "?)?PATH=/im.test(text)`.
- Helper **`executable(file)`:**
  - Returns false if `!observe(file)`.
  - Returns true if the windows exists.
  - Tries the following:
    - Calls `fs.accessSync(file, fs.constants.X_OK)`.
    - Delegates to `fs.statSync(file).isFile()`.
    On failure:
      - Returns false.
- Builds a temporary path alongside the destination.
- Sets the chosen to the adjacent when `executable(adjacent)`, otherwise nothing (`undefined`).
- When the chosen is missing:
  - Returns nothing (`undefined`) if the windows exists.
  - Walks through each directory in `(process.env.PATH ?? "").split(path.delimiter)`:
    - Returns nothing (`undefined`) if the directory is not absolute.
    - Builds a temporary path alongside the destination.
    - When `executable(candidate)`:
      - Updates the chosen to the candidate.
      - Exits the loop.
- Returns nothing (`undefined`) if the chosen is missing.
- Calls `fs.realpathSync(chosen)`.
- Returns whether the resolved is `fs.realpathSync(process.execPath)` and `observe(resolved) ? `node@${process.ver…`.

*Source: [cache.ts:451–478](../../../../packages/vibestack/src/cache.ts#L451-L478)*

### `launcherInputs(exe, packageDir, exists)`

*Takes `exe` (text), `packageDir` (text), and `exists` (function returning yes/no flag); returns optional `{ digest: string; entry: string; }`.*

- Calls `fs.realpathSync(exe)`.
- Returns nothing (`undefined`) if `path.basename(path.dirname(launcher))` is not ".bin" or `NODE_FLAGS.some((name) => process.env[name])`.
- Reads file `launcher`.
- Returns nothing (`undefined`) if the bytes is not an UTF-8.
- Calls `virtualStore(packageDir)`.
- Calls `bytes.toString("utf8").replaceAll("\r\n", "\n")`.
- Returns nothing (`undefined`) if the store is missing.
- Calls `shimNode(exe, text, exists)`.
- Returns nothing (`undefined`) if the node is missing.
- Parses `fs.readFileSync(path.join(packageDir, "package.json"), "utf…` as JSON.
- Calls `path.basename(exe).replace(/\.cmd$/i, "")`.
- Sets the bin to the manifest's bin when the manifest's bin is a string, otherwise `manifest.bin?.[name]`.
- Returns nothing (`undefined`) if the bin is not a string.
- Resolves path from `packageDir` / `bin`.
- Computes relative path from `packageDir` to `entry`.
- Returns nothing (`undefined`) if the relative entry is absolute or `relativeEntry.split(path.sep).includes("..")` or `!exists(entry)` or `!fs.statSync(entry).isFile()`.
- Computes relative path from `packageDir` to `fs.realpathSync(entry)`.
- Returns nothing (`undefined`) if the resolved entry is absolute or `resolvedEntry.split(path.sep).includes("..")`.
- Sets the normalized to an empty list.
- Walks through each line in `text.split("\n")`:
  - When `/^ export NODE_PATH="[^"\r]*"$/.test(line)`:
    - Appends ' export NODE_PATH="<paths>"' to the normalized.
  - Otherwise:
    - Calls `/^( exec (?:"\$basedir\/node"|node) "\$basedir\/)([^"$`\r\n]+)(" "\$@")$/.exec(line)`.
    - When the call is missing:
      - Appends the line to the normalized.
    - Otherwise:
      - Resolves path from `path.dirname(exe)` / `call[2]`.
      - Returns nothing (`undefined`) if `!exists(called)` or `fs.realpathSync(called)` is not `fs.realpathSync(entry)`.
      - Appends ``${call[1]}<entry>${call[3]}`` to the normalized.
- Returns nothing (`undefined`) if `normalized.join("\n")` is not the pnpm shim (`PNPM_SHIM`).
- Sets the known to `new Set(pnpmSearchPaths(bin ? path.dirname(path.resolve(packageDir, bin)) : package…`.
- Sets the lines to `[node, path.relative(packageDir, entry)]`.
- Walks through each entry (`index` and `line`) in `text.split("\n").entries()`:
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

*Takes `value`; returns yes/no flag.*

Returns `Array.isArray(value) && value.every((entry) => Array.isArray(entry) && entry.length === 2…`.

*Source: [cache.ts:560–561](../../../../packages/vibestack/src/cache.ts#L560-L561)*

### `readStampList(value)`

*Takes `value`; returns optional list of `[string, string]`.*

Returns `decodeStamps(value)` (falling back to `(isStamps(value) ? value : undefined)`).

*Source: [cache.ts:563–565](../../../../packages/vibestack/src/cache.ts#L563-L565)*

### `readProgram(index, key, needsScript)`

*Takes `index` (text), `key` (text), and `needsScript` (yes/no flag); returns optional `{ id: string; isolated: Isolated; unchangedSource: () => boolean; unchangedIsolated: () => boolean; }`.*

- Calls `isoIndexPath(index)`.
- Tries the following:
  - Parses `zstdDecompressBounded(fs.readFileSync(index)).toString("utf…` as JSON.
  - When the data is not an array or the data's length is not 6:
    - Calls `fs.rmSync(index, { force: true })`.
    - Calls `fs.rmSync(isoIndex, { force: true })`.
    - Returns nothing (`undefined`).
  - Sets `[saved, id, rawSourceFiles, rawSourceLi…` to the data.
  - Calls `readStampList(rawSourceFiles)`.
  - Calls `readStampList(rawSourceLinks)`.
  - Returns nothing (`undefined`) if the saved is not the key or the ID is not a string or `!/^[a-f0-9]{64}$/.test(id)` or `!sourceFiles?.length` or the source links is missing or `!Array.isArray(rawGraphDir…`.
  - Builds a temporary path alongside the destination.
  - Sets the programs root to `(fs.existsSync(programsRootRaw) ? fs.realpathSync(programsRootRaw) : programsRootRa…`.
  - Returns nothing (`undefined`) if the isolated is not an object or the isolated is missing or the isolated's directory is not a string or the isolated's entry is not a string or `(needsScript ? typeo…`.
  - Returns nothing (`undefined`) if `!fs.statSync(isoIndex, { throwIfNoEntry: false })?.isFile()`.
  - Calls `parseStamps(sourceFiles)`.
  - Calls `parseStamps(sourceLinks)`.
  - Calls `buildSourceDirs(rawGraphDirs, isolated.dir)`.
  - Helper **`unchangedSource()`** — Delegates to `verifyParsedSourceFiles(parsedSourceFiles, parsedSourceLinks, sourceDirs)`.
  - Returns nothing (`undefined`) if `!unchangedSource()` or `!fs.existsSync(isolated.entry)` or the isolated's script is present and `!fs.existsSync(isolated.script)`.
  - Sets the parsed isolated to nothing (`undefined`).
  - Helper **`unchangedIsolated()`:**
    - When the parsed isolated is missing:
      - Tries the following:
        - Parses `zstdDecompressBounded(fs.readFileSync(isoIndex)).toString("…` as JSON.
        - When the iso data is not an array or the iso data's length is not 2:
          - Clears the parsed isolated.
          - Returns false.
        - Calls `readStampList(isoData[0])`.
        - Calls `readStampList(isoData[1])`.
        - When the isolated files is missing or the isolated links is missing:
          - Clears the parsed isolated.
          - Returns false.
        - Sets the required to `[isolated.entry, isolated.script]` when the isolated's script is present, otherwise `[isolated.entry]`.
        - When `!required.every((file) => isolatedFiles.some(([observed]) => observed === file))`:
          - Clears the parsed isolated.
          - Returns false.
        - Updates the parsed isolated to an object containing `files` and `links`.
        On failure:
          - Clears the parsed isolated.
          - Returns false.
    - Returns whether the parsed isolated is set and `sameParsed(parsedIsolated.files, true)` and `sameParsed(parsedIso…`.
  - Sets the resolved to whether the isolated's script is not `undefined ? { dir: isolated.dir, entry: isolated.entry, script:…`.
  - Returns an object containing `id` and `unchangedSource`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [cache.ts:567–620](../../../../packages/vibestack/src/cache.ts#L567-L620)*

### `readViewManifest(view)`

*Takes `view` (text); returns optional `ViewManifest`.*

- Tries the following:
  - Parses `zstdDecompressBounded(fs.readFileSync(viewManifestPath(view…` as JSON.
  - Returns nothing (`undefined`) if the raw is not an array or the raw's length is not 6 or the first item in the raw is not "iso-manifest-v1".
  - Sets `[, id, expected, bytes, rawFiles, rawLi…` to the raw.
  - Calls `readStampList(rawFiles)`.
  - Calls `readStampList(rawLinks)`.
  - Returns nothing (`undefined`) when the ID is not a string or the expected is not an array or `!expected.every((e) => typeof e === "string")` or the bytes is not a number or `!Number…`, otherwise returns `id`, `expected`, `bytes`, `files`, and `links`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [cache.ts:630–643](../../../../packages/vibestack/src/cache.ts#L630-L643)*

### `packageFileEntry(name, target, stamp, digest)`

*Takes `name` (text), `target` (optional text), `stamp` (optional text), and `digest` (text); returns text.*

Throws `InstallationChanged` if the stamp is missing, sets the owner mode to `stamp.split(":")[5]`, and serializes `[name, target, [ownerMode, digest]]` to JSON.

*Source: [cache.ts:645–649](../../../../packages/vibestack/src/cache.ts#L645-L649)*

### `packageContents(root, pkgName, observed, observations, links, isolated?)`

*Takes `root` (text), `pkgName` (text), `observed` (function returning yes/no flag), `observations` (map from text to text), `links` (map from text to text), and optional `isolated` (yes/no flag); returns text.*

```mermaid
flowchart TD
    s1(["packageContents"])
    s2["Set files"]
    s1 --> s2
    s3["createHash(sha256)"]
    s2 --> s3
    s4["Set record(file)"]
    s3 --> s4
    s5["Set walk(dir, ancestors)"]
    s4 --> s5
    s6["walk(root, new Set())"]
    s5 --> s6
    s7["Set digest()"]
    s6 --> s7
    s8{"the isolated exists?"}
    s7 --> s8
    s9["digest()"]
    s8 -- "Yes" --> s9
    s10["cachedPkgDigest(root, signature.digest(hex), …"]
    s8 --> s10
```

- Sets the files to an empty list.
- Calls `createHash("sha256")`.
- Helper **`record(file)`:**
  - Calls `observed(file)`.
  - Calls `signature.update(JSON.stringify([file, observations.get(file), links.get(file)]))`.
  - Returns the exists.
- Helper **`walk(dir, ancestors)`:**
  - Calls `record(dir)`.
  - Throws an error ("an isolated package has nested ambient modules") if the isolated exists and the directory is not the root and `observed(path.join(dir, "node_modules"))`.
  - Calls `fs.realpathSync(dir)`.
  - Returns if the ancestors already contains the real.
  - Calls `new Set(ancestors).add(real)`.
  - Walks through each entry in `fs.readdirSync(dir, { withFileTypes: true })`:
    - When `!(entry.name === "node_modules" || entry.name === ".git")`:
      - Calls `entry.isSymbolicLink()`.
      - Calls `entry.isDirectory()`.
      - When the is directory exists and the is sym is missing and `isSkippedToolFile(pkgName, entry.name)`:
        - Builds a temporary path alongside the destination.
        - Joins `path.relative(root, file).split(path.sep)` with "/".
        - If the is sym exists, saves the file in the links.
        - Sets the target to `fs.readlinkSync(file)` when the is sym exists, otherwise nothing (`undefined`).
        - When `!record(file)`:
          - Appends `{ name: rel, target }` to the files.
        - Otherwise:
          - When the is directory exists or the is sym exists and `fs.statSync(file).isDirectory()`:
            - Appends `{ name: rel + "/", target }` to the files.
            - Calls `walk(file, parents)`.
          - Otherwise:
            - If `!(isSym && isSkippedToolFile(pkgName, entry.name))`, appends `{ name: rel, file, target }` to the files.
- Calls `walk(root, new Set())`.
- Helper **`digest()`** — Delegates to `sha(...files.map(({ name: rel, file, target }) => file ? packageFileEntry(rel, target, …`.
- If the isolated exists, delegates to `digest()`.
- Delegates to `cachedPkgDigest(root, signature.digest("hex"), digest)`.

*Source: [cache.ts:651–696](../../../../packages/vibestack/src/cache.ts#L651-L696)*

### `packageGraph(exe, name, skipPackages?)`

*Takes `exe` (text), `name` (text), and optional `skipPackages` (list of text); returns `{ graph: { dir: string; name: string; version: string; dependencies: [string, number | null][]; }[]; roots: (number | "" | undefined)[]; main: string; contents: (root: string, pkg…`.*

- Sets the skip set to `new Set(skipPackages)` when `skipPackages?.length`, otherwise nothing (`undefined`).
- Sets the observations to `new Map<string, string>()`.
- Sets the links to `new Map<string, string>()`.
- Helper **`observed(file)`** — If the observations does not contain the file, saves the file in the observations, then returns observations.get(file) !== ".
- Helper **`contents(root, pkgName, isolated)`** — Delegates to `packageContents(root, pkgName, observed, observations, links, isolated)`.
- Helper **`observeLocation(file)`:**
  - Calls `observed(file)`.
  - If the present exists and `path.basename(file)` is not "package.json" and `fs.lstatSync(file).isSymbolicLink()`, saves the file in the links.
  - Returns the present.
- Sets the seen to `new Map<string, number>()`.
- Sets the graph to an empty list.
- Sets the complete to true.
- Helper **`visit(dir)`:**
  - Looks up the directory in the seen.
  - Returns the previous if the previous is present.
  - Builds a temporary path alongside the destination.
  - Calls `observed(file)`.
  - Parses `fs.readFileSync(file, "utf8")` as JSON.
  - Throws an error (`no ${pkg.name ?? name} with a version is installed at ${dir}`) if the package's name is not a string or `!packageName(pkg.name)` or the package's version is not a string.
  - Sets the index to the graph's length.
  - Saves the directory in the seen.
  - Sets the dependencies to an empty list.
  - Appends an object containing `name` and `version` to the graph.
  - Sets the required to the package's dependencies (falling back to an empty object).
  - Walks through each dependency in `Object.keys({ ...required, ...pkg.optionalDependencies, ...…`:
    - Throws an error (`invalid package dependency ${dependency}`) if `!packageName(dependency)`.
    - When `!(skipSet?.has(dependency))`:
      - Calls `packageLocation(dependency, dir, observeLocation)`.
      - If the at is missing and `dependency in required`, updates the complete to false.
      - Appends `[dependency, at ? visit(at) : null]` to the dependencies.
  - Returns the index.
- Calls `observed(exe)`.
- If `fs.lstatSync(exe).isSymbolicLink()`, saves the exe in the links.
- Calls `observed(path.dirname(exe))`.
- Calls `packageRoots(exe, name, observeLocation)`.
- Throws an error if the main is missing.
- Sets the roots to `[visit(main), loaded && visit(loaded)]`.
- Helper **`isolate(id, entry, expected, scriptSpec)`:**
  - Throws an error ("a declared dependency needs ambient resolution") if the complete is missing.
  - Sets the script to `scriptSpec?.source`.
  - Sets the script ID to nothing (`undefined`).
  - When the script exists:
    - Calls `observed(script)`.
    - Updates the script ID to `executableDigest(script)`.
  - Gets the parent directory of `LASTING`.
  - Builds a temporary path alongside the destination.
  - Creates directory `rawDirectory`.
  - Calls `fs.realpathSync(rawDirectory)`.
  - Sets the view name to the ID.
  - Builds a temporary path alongside the destination.
  - Sets the private script name to whether the script exists and the script spec exists and `scriptId ? `${scriptSpec.prefix}-${scriptId.slice(0, 12)}${…`.
  - Transforms each item of the graph.
  - Calls `acquireViewLease(cacheDir, viewName)`.
  - Sets the built here to false.
  - Sets the built package files to nothing (`undefined`).
  - Sets the built package links to nothing (`undefined`).
  - Sets the built bytes to 0.
  - When `!fs.existsSync(view)`:
    - Calls `acquireProgramLock(path.join(locksDir(cacheDir), `build-${viewName}.lock`), view)`.
    - Runs with guaranteed cleanup:
      - When `!fs.existsSync(view)`:
        - Calls `fs.mkdtempSync(path.join(directory, ".building-"))`.
        - Sets the staged files to `new Map<string, string>()`.
        - Sets the staged links to `new Map<string, string>()`.
        - Runs with guaranteed cleanup:
          - Sets the total bytes to 0.
          - Sets the any directory symlink to false.
          - Walks through each item in `graph.entries()`:
            - Builds a temporary path alongside the destination.
            - Builds a temporary path alongside the destination.
            - Sets the entries to an empty list.
            - Sets the pending file symlinks to an empty list.
            - Sets the saw directory symlink to false.
            - Helper **`copyWalk(srcDir, dstDir, finalDir, ancestors)`:**
              - Creates directory `dstDir`.
              - Calls `fs.realpathSync(srcDir)`.
              - Returns if the ancestors already contains the real.
              - Calls `new Set(ancestors).add(real)`.
              - Walks through each item in `fs.readdirSync(srcDir, { withFileTypes: true })`:
                - When `!(item.name === "node_modules" || item.name === ".git")`:
                  - Calls `item.isSymbolicLink()`.
                  - Calls `item.isDirectory()`.
                  - When the is directory exists and the is sym is missing and `isSkippedToolFile(pkgName, item.name)`:
                    - Builds a temporary path alongside the destination.
                    - Builds a temporary path alongside the destination.
                    - Builds a temporary path alongside the destination.
                    - Joins `path.relative(dir, srcFile).split(path.sep)` with "/".
                    - When the is sym exists:
                      - Calls `fs.readlinkSync(srcFile)`.
                      - Calls `fs.realpathSync(srcFile)`.
                      - Computes relative path from `dir` to `resolved`.
                      - Throws an error ("a package link escapes its isolated installation") if the link target is absolute or the resolved direction is absolute or `resolvedRel.split(path.sep).includes("..")`.
                      - Calls `fs.statSync(srcFile).isDirectory()`.
                      - When the links directory exists and `isSkippedToolFile(pkgName, item.name)`:
                        - Calls `fs.symlinkSync(linkTarget, dstFile)`.
                        - Saves the final file in the staged links.
                        - When the links directory exists:
                          - Updates the saw directory symlink to true.
                        - Otherwise:
                          - Appends `dstFile`, `finalFile`, `rel`, and `linkTarget` to the pending file symlinks.
                        - Skips to the next iteration.
                    - When the is directory exists:
                      - Appends `JSON.stringify([rel + "/", undefined, undefined])` to the entries.
                      - Calls `copyWalk(srcFile, dstFile, finalFile, parents)`.
                      - Saves the final file in the staged files.
                    - Otherwise:
                      - Calls `fs.statSync(srcFile)`.
                      - Reads file `srcFile`.
                      - Updates `totalBytes += bytes.byteLength`.
                      - Writes file `dstFile`.
                      - Calls `fileStamp(dstFile)`.
                      - Appends `packageFileEntry(rel, undefined, copied, createHash("sha256…` to the entries.
                      - Saves the final file in the staged files.
            - Calls `copyWalk(dir, target, finalRoot, new Set())`.
            - Walks through each item in the pending file symlinks:
              - Calls `fileStamp(dstFile)`.
              - Appends `packageFileEntry(rel, linkTarget, copied, hashFileBytes(dst…` to the entries.
              - Saves the final file in the staged files.
            - Throws an error ("an isolated package differs from its source") if the saw directory symlink is missing and `sha(...entries.sort())` is not the entry for the index in expected.
            - If the saw directory symlink exists, updates the any directory symlink to true.
            - Builds a temporary path alongside the destination.
            - Creates directory `modules`.
            - Saves the final root in the staged files.
            - Walks through each entry (`depName` and `dependency`) in the entry for the index in dependencies:
              - When the dependency is set:
                - Builds a temporary path alongside the destination.
                - Creates directory `path.dirname(link)`.
                - Calls `fs.symlinkSync(path.relative(path.dirname(link), path.join(staged, "packages", String(d…`.
          - Writes file `path.join(staged, "package.json")`.
          - If the private script name exists and the script exists, writes file `path.join(staged, privateScriptName)`.
          - Sets the loaded index to `roots[1]` (falling back to the first item in the roots).
          - Builds a temporary path alongside the destination.
          - Creates directory `path.dirname(link)`.
          - Calls `fs.symlinkSync(path.relative(path.dirname(link), path.join(staged, "packages", String(l…`.
          - Throws `InstallationChanged` if `!verifyObservedFiles(observations, links, graph, staged)`.
          - Tries the following:
            - Calls `fs.renameSync(staged, view)`.
            - Updates the built here to `!anyDirSymlink`.
            - Updates the built bytes to the total bytes.
            - Updates the built package files to `[...stagedFiles]`.
            - Updates the built package links to `[...stagedLinks]`.
            If `error (error)` occurs:
              - Throws `error` if `!fs.existsSync(view)`.
          Always afterwards: calls `fs.rmSync(staged, { recursive: true, force: true })`.
      Always afterwards: calls `releaseBuild?.()`.
  - Helper **`modulesMatch(dir, names)`:**
    - Calls `observeLocation(dir)`.
    - Sorts `[...new Set(names.map((n) => n.split("/")[0]))]`.
    - Throws an error ("an isolated installation has undeclared modules") if `JSON.stringify(fs.readdirSync(dir).sort())` is not `JSON.stringify(first)`.
    - Walks through each scope in `first.filter((n) => n.startsWith("@"))`:
      - Builds a temporary path alongside the destination.
      - Calls `observeLocation(scoped)`.
      - Sorts `names.filter((n) => n.startsWith(scope + "/")).map((n) => n.slice(scope.length + 1))`.
      - Throws an error ("an isolated installation has undeclared scoped modules") if `JSON.stringify(fs.readdirSync(scoped).sort())` is not `JSON.stringify(expectedScoped)`.
  - Sets the manifest verified to false.
  - When the built here exists and the built package files exists and the built package links exists:
    - Transforms each item of the built package files.
    - When `sameParsed(parseStamps(refreshedFiles), true)` and `sameParsed(parseStamps(builtPackageLinks), false)`:
      - Walks through each entry (`f` and `st`) in the refreshed files:
        - Saves `f` in the observations.
      - Walks through each entry (`f` and `st`) in the built package links:
        - Saves `f` in the links.
      - Updates the manifest verified to true.
      - Tries to call `writeWhole(viewManifestPath(view), zstdFast(JSON.stringify(["iso-manifest-v1", id, expe…`; if that fails, handles it with ``.
  - Otherwise:
    - Calls `readViewManifest(view)`.
    - When the existing exists and the existing's ID is the ID and the existing's expected length is the expected's length and `existing.expected.every((hash, i) => hash === expected[i]…`:
      - Walks through each entry (`f` and `st`) in the existing's files:
        - Saves `f` in the observations.
      - Walks through each entry (`f` and `st`) in the existing's links:
        - Saves `f` in the links.
      - Updates the manifest verified to true.
  - Sets the verified package files to an empty list.
  - Sets the verified package links to an empty list.
  - Sets the verified bytes to 0.
  - Walks through each entry (`index` and `{ name: pkgName }`) in `graph.entries()`:
    - Builds a temporary path alongside the destination.
    - When the manifest verified is missing:
      - Sets the before files to `new Set(observations.keys())`.
      - Sets the before links to `new Set(links.keys())`.
      - Throws an error ("an isolated package differs from its source") if `contents(target, pkgName, true)` is not the entry for the index in expected.
      - Walks through each entry (`f` and `st`) in the observations:
        - When the before files does not contain `f`:
          - Appends `[f, st]` to the verified package files.
          - Splits `st` on ":".
          - If the parts' length is 6, updates `verifiedBytes += Number(parts[2]) || 0`.
      - Walks through each entry (`f` and `st`) in the links:
        - If the before links does not contain `f`, appends `[f, st]` to the verified package links.
    - Builds a temporary path alongside the destination.
    - Calls `modulesMatch(modules, dependencies[index].filter(([, dependency]) => dependency !== nul…`.
    - Walks through each entry (`depName` and `dependency`) in the entry for the index in dependencies:
      - When the dependency is set:
        - Builds a temporary path alongside the destination.
        - Throws an error ("an isolated dependency differs from its source") if `!observeLocation(link)` or `fs.realpathSync(link)` is not `path.join(view, "packages", String(dependency))`.
  - When the manifest verified is missing and `verifiedPkgFiles.length`:
    - Tries to call `writeWhole(viewManifestPath(view), zstdFast(JSON.stringify(["iso-manifest-v1", id, expe…`; if that fails, handles it with ``.
  - Sets the private script to `path.join(view, privateScriptName)` when the private script name exists, otherwise nothing (`undefined`).
  - When the private script exists and the script exists and the script ID exists:
    - Sets the existing script ok to whether `fs.existsSync(privateScript)` and `hashFileBytes(privateScript)` is the script ID.
    - If the existing script ok is missing, calls `writeOnceAtomic(privateScript, fs.readFileSync(script), scriptId)`.
  - Builds a temporary path alongside the destination.
  - Throws an error ("an isolated entry differs from its source") if `!observeLocation(privateEntry)` or `path.relative(path.join(view, "packages", String(roots[0])), fs.realpathSync(privateEntry)).split(path.se…`.
  - Walks through each file in `[...privateScript ? [privateScript] : [], path.join(view, "…`:
    - Calls `observeLocation(file)`.
  - Throws an error ("an isolated runner differs from its source") if the private script exists and `hashFileBytes(privateScript)` is not the script ID.
  - Throws an error ("an isolated runner has a different module format") if `fs.readFileSync(path.join(view, "package.json"), "utf8")` is not '{"type":"module"}'.
  - Calls `modulesMatch(path.join(view, "node_modules"), [name])`.
  - Builds a temporary path alongside the destination.
  - Throws an error ("an isolated runner resolves a different package") if `fs.realpathSync(loadedLink)` is not `path.join(view, "packages", String(roots[1] ?? roots[0]))`.
  - For let parent = path.dirname(vie…; ; parent = path.dirname(parent):
    - Throws an error ("an isolated installation has ambient modules") if `observeLocation(path.join(parent, "node_modules"))`.
    - If the parent is `path.dirname(parent)`, exits the loop.
  - Throws an error ("isolated packages have ambient modules") if `observeLocation(path.join(view, "packages", "node_modules"))`.
  - Throws `InstallationChanged` if `!verifyObservedFiles(observations, links, graph, view)`.
  - Returns `privateScript ? { dir: view, entry: privateEntry, script: privateScript } : { dir: view, …`.
- Helper **`unchanged()`** — Delegates to `sameFiles(observations, links)`.
- Returns an object containing `graph`, `main`, `observeLocation`, `files`, and `links`.

*Source: [cache.ts:698–946](../../../../packages/vibestack/src/cache.ts#L698-L946)*

### `installedPackages(exe, name)`

*Takes `exe` (text) and `name` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["installedPackages"])
    s2["checking.getStore()"]
    s1 --> s2
    s3["Set cache key"]
    s2 --> s3
    s4["scope?.installedPackages.get(cacheKey)"]
    s3 --> s4
    s5{"the in check exists?"}
    s4 --> s5
    s6["Return inCheck"]
    s5 -- "Yes" --> s6
    s7["fileStamp(exe)"]
    s5 --> s7
    s8["lasting(installed-packages ${name} ${exe}, [e…"]
    s7 --> s8
    s9{"the value is present?"}
    s8 --> s9
    s10["Handle branch"]
    s9 -- "Yes" --> s10
    s11["packageGraph(exe, name)"]
    s9 --> s11
    s12["Sorts graph.graph.map((p) = p.version)"]
    s11 --> s12
    s13{"the exe stamp exists and graph.unchanged()?"}
    s12 --> s13
    s14["keep(JSON.stringify([[...graph.files], [...…"]
    s13 -- "Yes" --> s14
    s15["Stores cacheKey → versions in scope?.installe…"]
    s13 --> s15
    s16(["Return versions"])
    s15 --> s16
```

- Calls `checking.getStore()`.
- Sets the cache key to ``${name}\0${exe}``.
- Calls `scope?.installedPackages.get(cacheKey)`.
- Returns the in check if the in check exists.
- Calls `fileStamp(exe)`.
- Calls `lasting(`installed-packages ${name} ${exe}`, [exe], exeStamp)`.
- When the value is present:
  - Tries the following:
    - Parses `value` as JSON.
    - When the parsed is an array and the parsed's length is 3 and the first item in the parsed is a stamps and `parsed[1]` is a stamps and `parsed[2]` is an array and `parsed[2].every((…`:
      - Saves the cache key in the scope's installed packages.
      - Returns `parsed[2]`.
    On failure: handles it with ``.
- Calls `packageGraph(exe, name)`.
- Sorts `graph.graph.map((p) => p.version)`.
- If the exe stamp exists and `graph.unchanged()`, calls `keep(JSON.stringify([[...graph.files], [...graph.links], versions]))`.
- Saves the cache key in the scope's installed packages.
- Returns the versions.

*Source: [cache.ts:948–973](../../../../packages/vibestack/src/cache.ts#L948-L973)*

### `viewByteSize(viewDir)`

*Takes `viewDir` (text); returns number.*

```mermaid
flowchart TD
    s1(["viewByteSize"])
    s2["readViewManifest(viewDir)"]
    s1 --> s2
    s3{"the manifest exists?"}
    s2 --> s3
    s4["Return manifest.bytes"]
    s3 -- "Yes" --> s4
    s5["Set total"]
    s3 --> s5
    s6["Set stack"]
    s5 --> s6
    s7["For stack.length"]
    s6 --> s7
    s8(["Return total"])
    s7 --> s8
```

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
      - Builds a temporary path alongside the destination.
      - When `entry.isDirectory()`:
        - Appends the full to the stack.
      - Otherwise:
        - When `entry.isFile()`:
          - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
          - If the stat exists, updates `total += stat.size`.
- Returns the total.

*Source: [cache.ts:982–1002](../../../../packages/vibestack/src/cache.ts#L982-L1002)*

### `resolvedNodeForShim(exe)`

*Takes `exe` (text); returns text.*

```mermaid
flowchart TD
    s1(["resolvedNodeForShim"])
    s2["Set command path"]
    s1 --> s2
    s3{"the process' platform is win32?"}
    s2 --> s3
    s4["Return commandPath"]
    s3 -- "Yes" --> s4
    s5["Set executable(file)"]
    s3 --> s5
    s6["Builds path from path.dirname(exe) / node"]
    s5 --> s6
    s7{"executable(adjacent)?"}
    s6 --> s7
    s8["Return adjacent:${fs.realpathSync(adjacent)}"]
    s7 -- "Yes" --> s8
    s9["For each dir in commandPath.split(path.delimi…"]
    s7 --> s9
    s10(["Return "])
    s9 --> s10
```

- Sets the command path to process.env.PATH ?? ".
- Returns the command path if the process' platform is "win32".
- Helper **`executable(file)`:**
  - Tries the following:
    - Calls `fs.accessSync(file, fs.constants.X_OK)`.
    - Delegates to `fs.statSync(file).isFile()`.
    On failure:
      - Returns false.
- Builds a temporary path alongside the destination.
- Returns ``adjacent:${fs.realpathSync(adjacent)}`` if `executable(adjacent)`.
- Walks through each directory in `commandPath.split(path.delimiter)`:
  - Returns ``relative:${commandPath}`` if the directory is not absolute.
  - Builds a temporary path alongside the destination.
  - Returns ``path:${fs.realpathSync(candidate)}`` if `executable(candidate)`.
- Returns "".

*Source: [cache.ts:1004–1018](../../../../packages/vibestack/src/cache.ts#L1004-L1018)*

### `touchIfStale(target, maxAgeMs?)`

*Takes `target` (text) and optional `maxAgeMs` (number).*

- Tries the following:
  - Calls `Date.now()`.
  - Calls `fs.lstatSync(target, { throwIfNoEntry: false })`.
  - If the stat exists and the now minus the stat's mtime milliseconds exceeds the maximum age milliseconds, calls `fs.utimesSync(target, new Date(now), new Date(now))`.
  On failure: handles it with ``.

*Source: [cache.ts:1020–1026](../../../../packages/vibestack/src/cache.ts#L1020-L1026)*

### `activeLeasedViews(cacheDir, excludePid?)`

*Takes `cacheDir` (text) and optional `excludePid` (number); returns set of text.*

```mermaid
flowchart TD
    s1(["activeLeasedViews"])
    s2["Set leased"]
    s1 --> s2
    s3["leasesDir(cacheDir)"]
    s2 --> s3
    s4{"!fs.existsSync(dir)?"}
    s3 --> s4
    s5["Return leased"]
    s4 -- "Yes" --> s5
    s6["For each entry in fs.readdirSync(dir, { withF…"]
    s4 --> s6
    s7(["Return leased"])
    s6 --> s7
```

- Sets the leased to `new Set<string>()`.
- Calls `leasesDir(cacheDir)`.
- Returns the leased if `!fs.existsSync(dir)`.
- Walks through each entry in `fs.readdirSync(dir, { withFileTypes: true })`:
  - Builds a temporary path alongside the destination.
  - Calls `/^(.+)\.(\d+)$/.exec(entry.name)`.
  - When `!entry.isFile()` or the match is missing:
    - Calls `fs.rmSync(full, { recursive: true, force: true })`.
    - Skips to the next iteration.
  - Parses `match[2]` as a number.
  - When the pid is a pid alive:
    - If the pid is not the exclude pid, adds `match[1]` to the leased.
  - Otherwise:
    - Calls `fs.rmSync(full, { force: true })`.
- Returns the leased.

*Source: [cache.ts:1028–1047](../../../../packages/vibestack/src/cache.ts#L1028-L1047)*

### `pruneOrphanedIsoIndices(installationsDir)`

*Takes `installationsDir` (text).*

```mermaid
flowchart TD
    s1(["pruneOrphanedIsoIndices"])
    s2{"!fs.existsSync(installationsDir)?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["Set names"]
    s2 --> s4
    s5["For each file in names"]
    s4 --> s5
```

- Returns if `!fs.existsSync(installationsDir)`.
- Sets the names to `new Set(fs.readdirSync(installationsDir))`.
- Walks through each file in the names:
  - If the file ends with ".iso.zst" and `!names.has(file.slice(0, -".iso.zst".length) + ".json.zst")`, calls `fs.rmSync(path.join(installationsDir, file), { force: true })`.

*Source: [cache.ts:1049–1057](../../../../packages/vibestack/src/cache.ts#L1049-L1057)*

### `prunePrograms(programsDir, keepViews, cacheDir)`

*Takes `programsDir` (text), `keepViews` (set of text), and `cacheDir` (text).*

- Sets the release to nothing (`undefined`).
- Runs with guaranteed cleanup:
  - Calls `locksDir(cacheDir)`.
  - Creates directory `lockRoot`.
  - Updates the release to `tryLock(path.join(lockRoot, "prune.lock"))`.
  - Returns if the release is a number.
  - Calls `Date.now()`.
  - Sets the expired to `now - 30 * 24 * 60 * 60 * 1000`.
  - Sets the recent grace to the now minus the view recent grace milliseconds (`VIEW_RECENT_GRACE_MS`).
  - Calls `activeLeasedViews(cacheDir)`.
  - Gets the parent directory of `programsDir`.
  - When `fs.existsSync(programsParent)`:
    - Walks through each entry in `fs.readdirSync(programsParent, { withFileTypes: true })`:
      - When its name starts with ".corrupt-":
        - Builds a temporary path alongside the destination.
        - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
        - If the stat exists and the now minus the stat's mtime milliseconds exceeds `60_000`, calls `fs.rmSync(full, { recursive: true, force: true })`.
  - When `fs.existsSync(lockRoot)`:
    - Walks through each entry in `fs.readdirSync(lockRoot, { withFileTypes: true })`:
      - When `!(entry.name === "prune.lock" || !entry.name.endsWith(".lock"))`:
        - Builds a temporary path alongside the destination.
        - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
        - When the stat exists or the stat's mtime milliseconds is at least the recent grace:
          - Tries the following:
            - Calls `Number.parseInt(fs.readFileSync(full, "utf8"), 10)`.
            - If the pid is not a pid alive, calls `fs.rmSync(full, { force: true })`.
            On failure:
              - Calls `fs.rmSync(full, { force: true })`.
  - When `fs.existsSync(programsDir)`:
    - Sets the views to an empty list.
    - Walks through each entry in `fs.readdirSync(programsDir, { withFileTypes: true })`:
      - Builds a temporary path alongside the destination.
      - Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
      - When the stat exists:
        - When its name starts with ".building-":
          - If the stat's mtime milliseconds is below the recent grace, calls `fs.rmSync(full, { recursive: true, force: true })`.
        - Otherwise:
          - When `entry.isDirectory()`:
            - Appends an object containing `path`, `mtimeMs`, and `keep` to the views.
          - Otherwise:
            - Calls `fs.rmSync(full, { recursive: true, force: true })`.
    - Sorts `views`.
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

*Takes `root` (text) and `tool` (`keyof typeof TOOL_PACKAGES`); returns optional `Program`.*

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
  - Gets the parent directory of `LASTING`.
  - Builds a temporary path alongside the destination.
  - Builds a temporary path alongside the destination.
  - Calls `isoIndexPath(index)`.
  - Sets the installed to nothing (`undefined`) when `isUnsure()` or the previous exists, otherwise `readProgram(index, indexKey, needsScript)`.
  - Helper **`rememberLatest(entry)`:**
    - If the latest does not contain the latest key and the latest's size is at least the maximum latest programs (`MAX_LATEST_PROGRAMS`), removes `latest.keys().next().value!` from the latest.
    - Removes the latest key from the latest.
    - Saves the latest key in the latest.
    - Returns the entry.
  - Helper **`cleanup(isolated)`:**
    - Sets the keep views to `new Set<string>()`.
    - Walks through each item in `latest.values()`:
      - If `item.isolated`, calls `keepViews.add(path.basename(item.isolated.dir))`.
    - When the isolated exists:
      - Gets the file name of `isolated.dir`.
      - Adds the view name to the keep views.
      - Calls `acquireViewLease(cacheDir, viewName)`.
      - Calls `touchIfStale(isolated.dir)`.
    - Calls `touchIfStale(index)`.
    - Calls `touchIfStale(isoIndex)`.
    - Returns if the pruned views exists.
    - Updates the pruned views to true.
    - Tries the following:
      - Calls `pruneCache(directory, new Set([name]), (file) => /^installed-[a-f0-9]{24}\.json\.zst$/.…`.
      - Calls `prunePrograms(path.join(cacheDir, "programs", "1"), keepViews, cacheDir)`.
      On failure: handles it with ``.
  - When the installed is missing:
    - Sets the spec to the entry for the tool in TOOL_PACKAGES.
    - Calls `packageGraph(exe, spec.pkg, spec.skipPackages)`.
    - Sets `{ graph, roots, main, contents, observe…` to the inventory.
    - Tries the following:
      - Calls `launcherInputs(exe, main, observeLocation)`.
      - When the launcher exists:
        - Transforms each item of the graph.
        - Sets the source file keys to `new Set(files.keys())`.
        - Sets the source link keys to `new Set(links.keys())`.
        - Sets the node major to `process.versions.node.split(".")[0]`.
        - Calls `sha("view-v2", launcher.digest, JSON.stringify([roots, graph.map(({ version, dependenci…`.
        - Calls `isolate(id, launcher.entry, expected, needsScript ? { source: scriptSource, prefix: too…`.
        - Filters `[...files]` to items `([f]) => sourceFileKeys.has(f)`.
        - Filters `[...links]` to items `([f]) => sourceLinkKeys.has(f)`.
        - Filters `[...files]` to items `([f]) => !sourceFileKeys.has(f)`.
        - Filters `[...links]` to items `([f]) => !sourceLinkKeys.has(f)`.
        - Calls `parseStamps(sourceFilesSnapshot)`.
        - Calls `parseStamps(sourceLinksSnapshot)`.
        - Calls `parseStamps(isolatedFiles)`.
        - Calls `parseStamps(isolatedLinks)`.
        - Extracts each item's directory from the graph.
        - Calls `buildSourceDirs(graphDirs, isolated.dir)`.
        - Updates the installed to an object containing `id` and `unchangedSource`.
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
      - Helper **`stable()`** — Returns whether the process's environment node path is the search path and `nodeFlags()` is the node options and `resolvedNodeForShi…`.
      - Helper **`verifyIsolated()`** — Updates the isolated checked to true, then delegates to `unchangedIsolated()`.
      - Updates the previous to `rememberLatest({ exe, id: installed.id, isolated: installed…`.
      - Saves the previous in the program metadata.
    - Otherwise:
      - Helper **`stable()`** — Returns whether the process's environment node path is the search path and `nodeFlags()` is the node options and `process.env.PATH =…`.
      - Updates the previous to `rememberLatest({ exe, id: undefined, unchanged: stable })`.
  - Otherwise:
    - Calls `acquireViewLease(cacheDir, path.basename(installed.isolated.dir))`.
    - Sets the isolated checked to false.
    - Sets `{ unchangedSource, unchangedIsolated }` to the installed.
    - Helper **`verifyIsolated()`** — Updates the isolated checked to true, then delegates to `unchangedIsolated()`.
    - Updates the previous to `rememberLatest({ exe, id: installed.id, isolated: installed…`.
    - Saves the previous in the program metadata.
- Sets the program to `{ ...previous, unchanged: () => findBin(tool, root) === exe && previous.unchanged()…`.
- Looks up the previous in the program metadata.
- If the metadata exists, saves the program in the program metadata.
- Saves the key in the scope's programs.
- Returns the program.

*Source: [cache.ts:1138–1259](../../../../packages/vibestack/src/cache.ts#L1138-L1259)*

### `verifyIsolatedProgram(program)`

*Takes `program` (`Program`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["verifyIsolatedProgram"])
    s2{"the program's verify isolated is missing?"}
    s1 --> s2
    s3["Return true"]
    s2 -- "Yes" --> s3
    s4["checking.getStore()"]
    s2 --> s4
    s5["Set script"]
    s4 --> s5
    s6["Set current"]
    s5 --> s6
    s7{"the script exists and the current is missing?"}
    s6 --> s7
    s8["Return false"]
    s7 -- "Yes" --> s8
    s9{"check?.isolatedVerified.has(program)?"}
    s7 --> s9
    s10["Return check.isolatedVerified.get(program) …"]
    s9 -- "Yes" --> s10
    s11["programMeta.get(program)"]
    s9 --> s11
    s12{"the metadata exists?"}
    s11 --> s12
    s13["acquireViewLease(meta.cacheDir, path.basena…"]
    s12 -- "Yes" --> s13
    s14{"!program.verifyIsolated()?"}
    s12 --> s14
    s15["Return false"]
    s14 -- "Yes" --> s15
    s16["Stores program → current in check?.isolatedVe…"]
    s14 --> s16
    s17(["Return true"])
    s16 --> s17
```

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

*Takes `root` (text), `tool` (`keyof typeof TOOL_PACKAGES`), and `current` (`Program`); returns optional `Program`.*

```mermaid
flowchart TD
    s1(["recoverIsolatedProgram"])
    s2["programMeta.get(current)"]
    s1 --> s2
    s3{"the metadata is missing or findBin(tool, ro…?"}
    s2 --> s3
    s4["stableInstallation(false)"]
    s3 -- "Yes" --> s4
    s5["checking.getStore()"]
    s3 --> s5
    s6["Set key"]
    s5 --> s6
    s7["Removes key from scope?.programs"]
    s6 --> s7
    s8["Removes current from scope?.isolatedVerified"]
    s7 --> s8
    s9["locksDir(meta.cacheDir)"]
    s8 --> s9
    s10["Creates directory lockRoot"]
    s9 --> s10
    s11["tryLock(path.join(lockRoot, prune.lock))"]
    s10 --> s11
    s12["Guaranteed cleanup block"]
    s11 --> s12
    s13["Removes meta.latestKey from latest"]
    s12 --> s13
    s14["Removes key from scope?.programs"]
    s13 --> s14
    s15["installedProgram(root, tool)"]
    s14 --> s15
```

- Looks up the current in the program metadata.
- When the metadata is missing or `findBin(tool, root)` is not the current's exe or `!meta.unchangedSource()`:
  - Calls `stableInstallation(false)`.
  - Throws `InstallationChanged`.
- Calls `checking.getStore()`.
- Sets the key to ``${tool}\0${path.resolve(root)}``.
- Removes the key from the scope's programs.
- Removes the current from the scope's isolated verified.
- Calls `locksDir(meta.cacheDir)`.
- Creates directory `lockRoot`.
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
  - Builds a temporary path alongside the destination.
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

*Takes `root` (text); returns optional `Evaluator`.*

Delegates to `checkEvaluator(root)`.

*Source: [cache.ts:1316–1318](../../../../packages/vibestack/src/cache.ts#L1316-L1318)*

### `stableInstallation(same)`

*Takes `same` (yes/no flag); returns yes/no flag.*

Calls `checking.getStore()`, if the same is missing and the scope exists, updates `scope.changed = true`, and returns the same.

*Source: [cache.ts:1320–1324](../../../../packages/vibestack/src/cache.ts#L1320-L1324)*

### `perDafny(read, kept?)`

What is read of Dafny once for its installation as it is now: its launchers and its assemblies. A process that outlives a reinstall, as `watch` does, reads it again. A value `kept` refuses is read again next time.

*Takes `read` (function returning async `T`) and optional `kept` (function returning yes/no flag); returns function returning async `T`.*

- Sets the known to `new Map<string, Promise<T>>()`.
- Calls `installation()`.
- If the inst's files is missing, delegates to `read(undefined)`.
- Looks up the inst's at in the known.
- If the value is missing, saves the inst's at in the known.
- Returns the value.

*Source: [cache.ts:1330–1339](../../../../packages/vibestack/src/cache.ts#L1330-L1339)*

### `dafnyVersion`

The version of Dafny on the PATH, or why it could not be read: asked of Dafny only when its installation changed.

*Returns function returning async `{ version?: string; problem?: string; }`.*

Calls `perDafny(readDafnyVersion, (r) => !r.problem)` (What is read of Dafny once for its installation as it is now: its launchers and its assemblies. A process that outlives a reinstall, as `watch` does, reads it again. A value `kept` refuses is read again next time.).

*Source: [cache.ts:1342](../../../../packages/vibestack/src/cache.ts#L1342)*

### `dafnyIdentity`

The verifier's version, launchers, managed assemblies, and any separately installed .NET host, by their bytes; read again while its version could not be.

*Returns function returning async `{ version: string | undefined; launchers: string[]; assemblies: string; runtime: any[][]; }`.*

Calls `perDafny(readDafnyIdentity, (identity) => identity.version !== undefined)` (What is read of Dafny once for its installation as it is now: its launchers and its assemblies. A process that outlives a reinstall, as `watch` does, reads it again. A value `kept` refuses is read again next time.).

*Source: [cache.ts:1345](../../../../packages/vibestack/src/cache.ts#L1345)*

### `verifierIdentity`

Dafny, told apart by its installation and the solver it is given. A Dafny that could not say its version, as a busy machine can make it, has no identity in this check, rather than another one that names no version.

*Returns function returning async text.*

Calls `perCheck(async () => { const [dafny, z3] = await Promise.all([dafnyIdentity(), solver()…`.

*Source: [cache.ts:1352–1356](../../../../packages/vibestack/src/cache.ts#L1352-L1356)*

### `dafnyLauncher()`

*Returns text.*

Calls `installation()`, then returns `now.files ? now.launchers[0] : (findDafny() ?? "dafny")`.

*Source: [cache.ts:1357–1360](../../../../packages/vibestack/src/cache.ts#L1357-L1360)*

### `solver`

*Returns function returning async `{ path: string; version: string; }`.*

Calls `perCheck(() => resolveSolver((at) => { const check = checking.getStore(); if (check) ch…`.

*Source: [cache.ts:1362–1365](../../../../packages/vibestack/src/cache.ts#L1362-L1365)*

### `ext`

Calls `path.extname(import.meta.filename)`.

*Source: [cache.ts:1367](../../../../packages/vibestack/src/cache.ts#L1367)*

### `codeWithout(text, left)`

A script's code, named as `loadTools` names it, without the top-level declarations `left` names.

*Takes `text` (text) and `left` (set of text).*

Calls `tokenize(text)`, if the tokens is missing, delegates to `sha(text)`, sets the kept to true, and delegates to `sha(...tokens.flatMap((t, i) => { if (!t.depth && (t.fresh || !i) && DECLARES.has(t.tex…`.

*Source: [cache.ts:1385–1393](../../../../packages/vibestack/src/cache.ts#L1385-L1393)*

### `answeringCode()`

The code that decides what a kept run of a tool holds, as `ANSWERS` versions it (action.ts): all of action.ts and run.ts but `SCHEDULING`.

- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Sets the current stamp to ``${fileStamp(actionFile)}\0${fileStamp(runFile)}``.
- Returns the answering code memo's value if the answering code memo's stamp is the current stamp.
- Calls `sha(...([[actionFile, new Set<string>()], [runFile, SCHEDULING]] as const) .map(([f, le…`.
- Updates the answering code memo to `{ stamp: currentStamp, value }`.
- Returns the value.

*Source: [cache.ts:1396–1405](../../../../packages/vibestack/src/cache.ts#L1396-L1405)*

### `loadTools()`

The tools' own scripts, as source or as built: `TOOL_DIRS`, never the projects below them (examples, Studio, the tools' own tests), whose checks rewrite their gen/ while this one reads, and every script they import. Read once, as this process loads them, so that a key names the code that runs, however the files change after. A script is named by its tokens and the line breaks between them, which decide what it does, and not by its comments or indentation, so that rewording a comment runs nothing again; that name is remembered across processes while the file is unchanged, from before it was read.

*Returns `{ tools: Map<string, { code: string; imports: string[]; }>; unsure: boolean; }`.*

```mermaid
flowchart TD
    s1(["loadTools"])
    s2["Set tools"]
    s1 --> s2
    s3["Set unsure"]
    s2 --> s3
    s4["Set load(f)"]
    s3 --> s4
    s5["For each dir in TOOL_DIRS"]
    s4 --> s5
    s6(["Return { tools, unsure }"])
    s5 --> s6
```

- Sets the tools to `new Map<string, { code: string; imports: string[] }>()`.
- Sets the unsure to false.
- Helper **`load(f)`:**
  - Returns if the tools already contains `f`.
  - Builds a temporary path alongside the destination.
  - Calls `fs.statSync(file, { bigint: true })`.
  - If `Number(stat.ctimeNs) / 1e6` is at least the performance's time origin, updates the unsure to true.
  - Calls `lasting(`tool-meta ${file}`, [file], formatStamp(stat))`.
  - When the value is present:
    - Tries the following:
      - Parses `value` as JSON.
      - When the parsed is an array and the parsed's length is 2 and `typeof parsed[0]` is "string" and `parsed[1]` is an array and `parsed[1].every((item) => type…`:
        - Saves `f` in the tools.
        - Calls `parsed[1].forEach(load)`.
        - Returns.
      On failure: handles it with ``.
  - Reads file `file`.
  - Transforms each item of `[...text.matchAll(IMPORT)]`.
  - Calls `sha(...tokenize(text)?.map((t) => `${t.fresh ? "\n" : ""}${t.text}`) ?? [text])`.
  - Calls `keep(JSON.stringify([codeHash, imports]))`.
  - Saves `f` in the tools.
  - Calls `imports.forEach(load)`.
- Walks through each directory in the tool dirs (`TOOL_DIRS`):
  - Builds a temporary path alongside the destination.
  - If `fs.statSync(full).ctimeMs` is at least the performance's time origin, updates the unsure to true.
  - Walks through each `f` in `fs.readdirSync(full).map((name) => path.join(dir, name)) .f…`:
    - Calls `load(f)`.
- Returns `tools` and `unsure`.

*Source: [cache.ts:1415–1449](../../../../packages/vibestack/src/cache.ts#L1415-L1449)*

### `isUnsure()`

*Returns yes/no flag.*

Returns the unsure.

*Source: [cache.ts:1451](../../../../packages/vibestack/src/cache.ts#L1451)*

### `code(files)`

The code of these scripts, by their names and tokens.

*Takes `files` (list of text).*

Delegates to `sha(...files.sort().map((f) => `${f}\0${tools.get(f)?.code}`)).slice(0, 12)`.

*Source: [cache.ts:1453](../../../../packages/vibestack/src/cache.ts#L1453)*

### `toolScripts()`

Every tool's script, where it is: a page that runs one of them may run any (explore.ts, `pageInputs`).

*Returns list of any value.*

Transforms each item of `[...tools.keys()]`.

*Source: [cache.ts:1455](../../../../packages/vibestack/src/cache.ts#L1455)*

### `otherToolBuild()`

The same tools in their other build, which a page may reach instead of the copy that runs: the package's bin and exports run the built one while a checkout runs the source. Its scripts are the tools, not page code, and are never followed. The build may be stale or hold other code, in Vibestack's own package (`src/` and `dist/`) as in a project that vendors the tools (`vibestack/`, built into its own `dist/`), so a page that reaches it reads all of it: `digest` gives its bytes, or undefined for a build that is gone or holds anything but files and directories.

*Returns optional `{ scripts: Set<string>; digest: () => string | undefined; }`.*

```mermaid
flowchart TD
    s1(["otherToolBuild"])
    s2["Gets the parent directory of import.meta.dirn…"]
    s1 --> s2
    s3["Gets the file name of import.meta.dirname"]
    s2 --> s3
    s4{"the layer is not src and the layer is not d…?"}
    s3 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6["Protected scope + error handlers"]
    s4 --> s6
    s7["Set isDirectory(dir)"]
    s6 --> s7
    s8["Set source"]
    s7 --> s8
    s9{"the source is missing?"}
    s8 --> s9
    s10["Return undefined"]
    s9 -- "Yes" --> s10
    s11["Builds path from root / layer === dist ? sour…"]
    s9 --> s11
    s12{"the directory is not a directory?"}
    s11 --> s12
    s13["Return undefined"]
    s12 -- "Yes" --> s13
    s14["Set extension"]
    s12 --> s14
    s15["fs.realpathSync(dir)"]
    s14 --> s15
    s16["Set scripts"]
    s15 --> s16
    s17["Set digest()"]
    s16 --> s17
    s18(["Return { scripts, digest }"])
    s17 --> s18
```

- Gets the parent directory of `import.meta.dirname`.
- Gets the file name of `import.meta.dirname`.
- Returns nothing (`undefined`) if the layer is not "src" and the layer is not "dist" and the layer is not "vibestack".
- Tries to returns nothing (`undefined`) if `JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).name` is not "vibestack"; if that fails, returns nothing (`undefined`).
- Helper **`isDirectory(dir)`** — Returns `!!fs.lstatSync(dir, { throwIfNoEntry: false })?.isDirectory()`.
- Sets the source to `layer === "dist" ? ["src", "vibestack"].find((dir) => isDirectory(path.join(root, d…`.
- Returns nothing (`undefined`) if the source is missing.
- Builds a temporary path alongside the destination.
- Returns nothing (`undefined`) if the directory is not a directory.
- Sets the extension to ".ts" when the layer is "dist", otherwise ".js".
- Calls `fs.realpathSync(dir)`.
- Sets the scripts to `new Set([...tools.keys()].map((file) => realDir + path.sep + file.slice(0, -ext.len…`.
- Helper **`digest()`:**
  - Returns nothing (`undefined`) if the directory is not a directory.
  - Lists entries in directory `dir`.
  - Returns nothing (`undefined`) if `entries.some((entry) => !entry.isDirectory() && !entry.isFile())`.
  - Calls `createHash("sha256")`.
  - Walks through each file in `entries.filter((entry) => entry.isFile()).map((entry) => pa…`:
    - Joins `path.relative(dir, file).split(path.sep)` with "/".
    - If `!(/^(?:remote|qa|emulate)\//.test(rel))`, calls `hash.update(`${rel}\0${fileDigest(file)}\0`)`.
  - Delegates to `hash.digest("hex")`.
- Returns `scripts` and `digest`.

*Source: [cache.ts:1463–1493](../../../../packages/vibestack/src/cache.ts#L1463-L1493)*

### `toolsCode()`

The code of every tool, which such a page reads (excluding standalone CLI-only subtrees remote, qa, emulate).

Delegates to `code([...tools.keys()].filter((f) => !/^(?:remote|qa|emulate)[\\/]/.test(f)))` (The code of these scripts, by their names and tokens.).

*Source: [cache.ts:1496](../../../../packages/vibestack/src/cache.ts#L1496)*

### `closure(roots)`

The scripts that run when these do.

*Takes `roots` (list of text); returns list of text.*

- Sets the reached to `new Set(roots.map((f) => f + ext))`.
- Walks through each `f` in the reached:
  - Walks through each to in `tools.get(f)?.imports ?? []`:
    - Adds the to to the reached.
- Returns `[...reached]`.

*Source: [cache.ts:1498–1502](../../../../packages/vibestack/src/cache.ts#L1498-L1502)*

### `withExploreTools(runsTools, run)`

*Takes `runsTools` (yes/no flag) and `run` (function returning `T`); returns `T`.*

Delegates to `exploreRunsTools.run(runsTools, run)`.

*Source: [cache.ts:1523](../../../../packages/vibestack/src/cache.ts#L1523)*

### `withTestsTools(runsTools, run)`

*Takes `runsTools` (yes/no flag) and `run` (function returning `T`); returns `T`.*

Delegates to `testsRunsTools.run(runsTools, run)`.

*Source: [cache.ts:1525](../../../../packages/vibestack/src/cache.ts#L1525)*

### `withTracesTools(runsTools, run)`

*Takes `runsTools` (yes/no flag) and `run` (function returning `T`); returns `T`.*

Delegates to `tracesRunsTools.run(runsTools, run)`.

*Source: [cache.ts:1527](../../../../packages/vibestack/src/cache.ts#L1527)*

### `existingTools(names)`

*Takes `names` (list of text); returns list of text.*

Filters `names.map((f) => f + ext)` to items where the tools already contains `f`.

*Source: [cache.ts:1537](../../../../packages/vibestack/src/cache.ts#L1537)*

### `existingClosure(names)`

*Takes `names` (list of text); returns list of text.*

Delegates to `closure(...names.filter((f) => tools.has(f + ext)))` (The scripts that run when these do.).

*Source: [cache.ts:1538](../../../../packages/vibestack/src/cache.ts#L1538)*

### `toolchainId(root, stage, runsTools?)`

*Takes `root` (text), `stage` (`Stage`), and optional `runsTools` (yes/no flag); asynchronously returns optional `Key`.*

```mermaid
flowchart TD
    s1(["toolchainId"])
    s2["Set plain explore"]
    s1 --> s2
    s3["Set plain tests"]
    s2 --> s3
    s4["Set plain traces"]
    s3 --> s4
    s5["Set plain"]
    s4 --> s5
    s6["Set everything"]
    s5 --> s6
    s7["Set proof verifier"]
    s6 --> s7
    s8["Maps each item of (stage === action // stage …"]
    s7 --> s8
    s9["For each tool in [quint, lsc] as const"]
    s8 --> s9
    s10["Set verifier"]
    s9 --> s10
    s11["Set needs vibelang"]
    s10 --> s11
    s12["Set compiler"]
    s11 --> s12
    s13["Set vibelang stamp"]
    s12 --> s13
    s14["Set build()"]
    s13 --> s14
    s15{"the verifier is missing?"}
    s14 --> s15
    s16["build()"]
    s15 -- "Yes" --> s16
    s17["Joins [stage, plain ? plain : , ...versions, …"]
    s15 --> s17
    s18["toolchains.get(known)"]
    s17 --> s18
    s19{"the ID exists?"}
    s18 --> s19
    s20["Return id"]
    s19 -- "Yes" --> s20
    s21["Stores known → (id = Promise.resolve().then(b…"]
    s19 --> s21
    s22["id.catch(() = toolchains.delete(known))"]
    s21 --> s22
    s23(["Return id"])
    s22 --> s23
```

- Sets the plain explore to whether the stage is "explore" and the runs tools is missing.
- Sets the plain tests to whether the stage is "tests" and the runs tools is missing.
- Sets the plain traces to whether the stage is "traces" and the runs tools is missing.
- Sets the plain to whether the plain explore exists or the plain tests exists or the plain traces exists.
- Sets the everything to whether the stage is "tests" or the stage is "traces" or the stage is "explore" and the plain is missing.
- Sets the proof verifier to `await verifierIdentity()` when the stage is "prove", otherwise "".
- Transforms each item of `(stage === "action" || stage === "prove" || stage === "simulate" ? []
    : stage === "types" || plain ? ["typescript", "vibelang"]
    : ["@informalsystems/quint", "typescript", "vibelang", ...everything ? ["lemmascript"] : []])`.
- Walks through each tool in `["quint", "lsc"] as const`:
  - When the everything exists and `!(tool === "quint" ? stage === "simulate" : stage === "prove")`:
    - Calls `installedProgram(root, tool)`.
    - Returns nothing (`undefined`) if the program exists and the program's ID is missing.
    - Appends `program?.id` (falling back to ``no ${tool} launcher``) to the versions.
- Sets the verifier to `everything ? await verifierIdentity().catch((error: unknown) => error instanceof Ve…`.
- Sets the needs vibelang to stage !== "action" && stage !== "prove" && stage !== "simulate.
- Sets the compiler to `await findVibelangBinary()` when the needs vibelang exists, otherwise nothing (`null`).
- Sets the vibelang stamp to ``${compiler}:${fileStamp(compiler)}`` when the compiler exists, otherwise "".
- Helper **`build()`:**
  - Returns an empty object if the stage is "action".
  - Sets the node major to `process.versions.node.split(".")[0]`.
  - Sets the formal runtime to ``node@${nodeMajor}:${process.platform}:${process.arch}``.
  - Sets the node to ``node@${process.versions.node}:${process.platform}:${process.arch}``.
  - Returns an object containing `node`, `code`, and `lsc` if the stage is "prove".
  - Returns an object containing `quint`, `node`, and `code` if the stage is "simulate".
  - Sets the vibelang to whether `compiler ? `${versions[stage` is `"types" || plain ? 1 : 2]}:${executableDigest(comp…`.
  - Returns an object containing `node`, `typescript`, and `vibelang` if the stage is "types".
  - Returns an object containing `node`, `typescript`, and `vibelang` if the plain explore exists.
  - Returns an object containing `node` and `typescript` if the plain tests exists.
  - Returns an object containing `node` and `typescript` if the plain traces exists.
  - Sets `[quint, typescript, , lemmascript, quin…` to the versions.
  - Returns an object containing `quint` and `code`.
- If the verifier is missing, delegates to `build()`.
- Joins `[stage, plain ? "plain" : "", ...versions, vibelangStamp, verifier]` with " ".
- Looks up the known in the toolchains.
- Returns the ID if the ID exists.
- Saves the known in the toolchains.
- Calls `id.catch(() => toolchains.delete(known))`.
- Returns the ID.

*Source: [cache.ts:1541–1584](../../../../packages/vibestack/src/cache.ts#L1541-L1584)*

### `localCache(root)`

*Takes `root` (text).*

Calls `checking.getStore()`, if the scope is missing, delegates to `cacheDirectory(root)`, looks up the directory for the root in the scope's cache dirs, creating one with `cacheDirectory(root)` if absent, and returns the directory.

*Source: [cache.ts:1608–1617](../../../../packages/vibestack/src/cache.ts#L1608-L1617)*

### `sharedCache(name)`

*Takes `name` (text).*

Returns `isActionEntry(name) ? formalCache.getStore() : undefined`.

*Source: [cache.ts:1619](../../../../packages/vibestack/src/cache.ts#L1619)*

### `cacheFile(root, name)`

*Takes `root` (text) and `name` (text).*

Builds a temporary path alongside the destination.

*Source: [cache.ts:1620](../../../../packages/vibestack/src/cache.ts#L1620)*

### `withFormalCache(directory, run)`

*Takes `directory` (text) and `run` (function returning async `T`); asynchronously returns `T`.*

Sets the scope to an object containing `directory` and `used`, awaits `formalCache.run(scope, run)`, calls `pruneCache(scope.directory, scope.used, isActionEntry)`, and returns the result.

*Source: [cache.ts:1622–1627](../../../../packages/vibestack/src/cache.ts#L1622-L1627)*

### `shownPart(part)`

*Takes `part` (optional text); returns text.*

Returns whether `part === undefined ? "(unknown)" : part.length <= SHOWN_PART ? part : `sha256:${createHas…`.

*Source: [cache.ts:1630–1631](../../../../packages/vibestack/src/cache.ts#L1630-L1631)*

### `entry(root, stage, subject, key, evaluates?)`

The entry that remembers a result of `stage` for `subject`, under the tools that produce it and `key`. The subject names what the result is for across changes, a unit or a package, so that `cache why` can tell what changed between its entries; it is part of the key, which must still hold everything that decides the result.

*Takes `root` (text), `stage` (`Stage`), `subject` (text), `key` (`Key`), and optional `evaluates`; asynchronously returns `Entry`.*

- Sets the static tests to whether the stage is "tests" and the key's inputs is a string and `/^static-v\d+:/.test(key.inp…`.
- Sets the effective subject to ``${subject}#static`` when the static tests exists, otherwise the subject.
- Sets the runs tools to `(exploreRunsTools.getStore() ?? true)` when the stage is "explore", otherwise whether `stage === "tests" ? !…`.
- Sets the effective evaluates to false when the static tests exists, otherwise whether the evaluates exists and the stage is "simulate" or the runs tools exists.
- Sets the evaluator to `evaluatorForCheck(root)` when the effective evaluates exists, otherwise nothing (`undefined`).
- Awaits `toolchainId(root, stage, runsTools)`.
- Sets the parts to `{ ...toolchain ? Object.fromEntries(Object.entries(toolchain).map(([name, part]) =>…`.
- Lists the entries of `parts`.
- Checks whether every item in the named `([, part]) => part !== undefined`.
- Sets the name to ``${stage}-${sha(stage, effectiveSubject, ...named.flatMap(([n, part]) => [n, part ?…`.
- Returns an object containing `name`, `reusable`, `why`, and `stage`.

*Source: [cache.ts:1638–1658](../../../../packages/vibestack/src/cache.ts#L1638-L1658)*

### `use(memory, name, knownMtimeMs?)`

Entries are deleted when unused for a while (see collectGarbage), so a hit says the entry is in use.

*Takes `memory` (`Memory`), `name` (text), and optional `knownMtimeMs` (number); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["use"])
    s2["memory.used.add(name)"]
    s1 --> s2
    s3["sharedCache(name)?.used.add(name)"]
    s2 --> s3
    s4["cacheFile(memory.root, name)"]
    s3 --> s4
    s5["checking.getStore()"]
    s4 --> s5
    s6["touchedByMemory.get(memory)"]
    s5 --> s6
    s7{"the seen is missing?"}
    s6 --> s7
    s8["Stores memory → seen = new Set() in touched…"]
    s7 -- "Yes" --> s8
    s9{"check?.touched.has(file) or the seen alread…?"}
    s7 --> s9
    s10["Return false"]
    s9 -- "Yes" --> s10
    s11["check?.touched.add(file)"]
    s9 --> s11
    s12["seen.add(file)"]
    s11 --> s12
    s13["Protected scope + error handlers"]
    s12 --> s13
```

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
  - Sets the mtime milliseconds to the known mtime milliseconds (falling back to `fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs`).
  - Returns false if the mtime milliseconds is missing or the now milliseconds minus the mtime milliseconds is below the use touch milliseconds (`USE_TOUCH_MS`).
  - Sets the now to `new Date(nowMs)`.
  - Calls `fs.utimesSync(file, now, now)`.
  - Returns true.
  On failure:
    - Returns false.

*Source: [cache.ts:1661–1681](../../../../packages/vibestack/src/cache.ts#L1661-L1681)*

### `projectedEntry(memory, at)`

*Takes `memory` (`Memory`) and `at` (`Entry`); returns optional `Entry`.*

Returns nothing (`undefined`) if the memory's action projection is missing or the at's name is not an action entry, calls `at.name.slice(0, -primaryExtension.length)`, sets the name to ``action-${sha("projection", raw, memory.actionProjection.version).slice(0, 24)}.jso…`, and returns `{ ...at, name, file: cacheFile(memory.root, name) }`.

*Source: [cache.ts:1682–1687](../../../../packages/vibestack/src/cache.ts#L1682-L1687)*

### `dirGzSet(check, dir)`

*Takes `check` (`Check`) and `dir` (text); returns set of text.*

```mermaid
flowchart TD
    s1(["dirGzSet"])
    s2["check.dirGzEntries.get(dir)"]
    s1 --> s2
    s3{"the set exists?"}
    s2 --> s3
    s4["Return set"]
    s3 -- "Yes" --> s4
    s5["set = new Set()"]
    s3 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
    s7["Stores dir → set in check.dirGzEntries"]
    s6 --> s7
    s8(["Return set"])
    s7 --> s8
```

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

*Takes `memory` (`Memory`) and `raw` (`Entry`); returns optional `{ value: T; stale: boolean; }`.*

```mermaid
flowchart TD
    s1(["recallWithMeta"])
    s2["projectedEntry(memory, raw)"]
    s1 --> s2
    s3{"the projected is missing?"}
    s2 --> s3
    s4["memory.used.add(raw.name)"]
    s3 -- "Yes" --> s4
    s5["checking.getStore()"]
    s3 --> s5
    s6{"memory.fresh or the raw's reusable is missi…?"}
    s5 --> s6
    s7["Return undefined"]
    s6 -- "Yes" --> s7
    s8["Set compact"]
    s6 --> s8
    s9{"the compact is present?"}
    s8 --> s9
    s10["Return compact"]
    s9 -- "Yes" --> s10
    s11["memory.used.add(raw.name)"]
    s9 --> s11
    s12["readReceiptWithMetaT(memory, raw)"]
    s11 --> s12
```

- Calls `projectedEntry(memory, raw)`.
- If the projected is missing, calls `memory.used.add(raw.name)`.
- Calls `checking.getStore()`.
- Returns nothing (`undefined`) if `memory.fresh` or the raw's reusable is missing or `check?.changed` or `check?.closed`.
- Sets the compact to `projected && readReceiptWithMeta<T>(memory, projected)`.
- Returns the compact if the compact is present.
- Calls `memory.used.add(raw.name)`.
- Delegates to `readReceiptWithMeta<T>(memory, raw)`.

*Source: [cache.ts:1698–1707](../../../../packages/vibestack/src/cache.ts#L1698-L1707)*

### `recall(memory, raw)`

What an entry holds, or undefined. An entry that cannot be read, cut short by a kill or a full disk, is deleted and is a miss.

*Takes `memory` (`Memory`) and `raw` (`Entry`); returns optional `T`.*

Returns `recallWithMeta<T>(memory, raw)?.value`.

*Source: [cache.ts:1709–1711](../../../../packages/vibestack/src/cache.ts#L1709-L1711)*

### `resolveSharedCas(root)`

*Takes `root` (text); returns `SharedCasInfo`.*

```mermaid
flowchart TD
    s1(["resolveSharedCas"])
    s2["checking.getStore()"]
    s1 --> s2
    s3{"scope?.sharedCas.has(root)?"}
    s2 --> s3
    s4["scope.sharedCas.get(root)"]
    s3 -- "Yes" --> s4
    s5["Set resolved"]
    s3 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
    s7["Stores root → resolved in scope?.sharedCas"]
    s6 --> s7
    s8(["Return resolved"])
    s7 --> s8
```

- Calls `checking.getStore()`.
- If `scope?.sharedCas.has(root)`, delegates to `scope.sharedCas.get(root)`.
- Sets the resolved to nothing (`null`).
- Tries the following:
  - Calls `fs.realpathSync(path.resolve(root))`.
  - Sets the start to the directory.
  - For ; ; :
    - Builds a temporary path alongside the destination.
    - Calls `fs.lstatSync(dotgit, { throwIfNoEntry: false })`.
    - When the stat exists:
      - Sets the common directory to nothing (`undefined`).
      - When `stat.isDirectory()`:
        - Updates the common directory to the dotgit.
      - Otherwise:
        - When `stat.isFile()`:
          - Trims whitespace from `/^gitdir:\s*(.+)$/m.exec(fs.readFileSync(dotgit, "utf8"))?.[1]`.
          - When the line exists:
            - Resolves path from `dir` / `line`.
            - Builds a temporary path alongside the destination.
            - Updates the common directory to `fs.existsSync(commonFile) ? path.resolve(gitDir, fs.readFil…`.
      - When the common directory exists and `fs.statSync(commonDir, { throwIfNoEntry: false })?.isDirectory()`:
        - Builds a temporary path alongside the destination.
        - Sets the fallback main cache to nothing (`undefined`).
        - When `path.basename(commonDir)` is ".git":
          - Gets the parent directory of `commonDir`.
          - Calls `(() => { try { return fs.realpathSync(rawMainRoot); } catch { return rawMainRoot; } })()`.
          - When the main root is not the directory:
            - Computes relative path from `dir` to `start`.
            - Calls `localCache(root)`.
            - Computes relative path from `path.resolve(root)` to `localDir`.
            - If the direction cache does not start with ".." and the direction cache is not absolute, updates the fallback main cache to `path.join(mainRoot, relPkg, relCache)`.
        - Updates the resolved to `casDir` and `fallbackMainCache`.
      - Exits the loop.
    - Gets the parent directory of `dir`.
    - If the parent is the directory, exits the loop.
    - Updates the directory to the parent.
  On failure: handles it with ``.
- Saves the root in the scope's shared cas.
- Returns the resolved.

*Source: [cache.ts:1713–1763](../../../../packages/vibestack/src/cache.ts#L1713-L1763)*

### `linkOrCloneFile(source, dest)`

*Takes `source` (text) and `dest` (text); returns yes/no flag.*

- Gets the parent directory of `dest`.
- Sets the temporary to ``${dest}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.seed``.
- Tries the following:
  - Creates directory `dir`.
  - Tries to call `fs.linkSync(source, tmp)`; if that fails, calls `fs.copyFileSync(source, tmp, fs.constants.COPYFILE_FICLONE)`.
  - Calls `fs.renameSync(tmp, dest)`.
  - Returns true.
  On failure:
    - Returns false.
  Always afterwards: calls `fs.rmSync(tmp, { force: true })`.

*Source: [cache.ts:1765–1782](../../../../packages/vibestack/src/cache.ts#L1765-L1782)*

### `writeCacheReceipt(root, file, bytes)`

*Takes `root` (text), `file` (text), and `bytes` (`Buffer`).*

```mermaid
flowchart TD
    s1(["writeCacheReceipt"])
    s2["writeWhole(file, bytes)"]
    s1 --> s2
    s3["Gets the file name of file"]
    s2 --> s3
    s4{"!ENTRY.test(name) or path.dirname(file) is …?"}
    s3 --> s4
    s5["Return void"]
    s4 -- "Yes" --> s5
    s6["resolveSharedCas(root)"]
    s4 --> s6
    s7{"the shared is missing?"}
    s6 --> s7
    s8["Return void"]
    s7 -- "Yes" --> s8
    s9["Builds path from shared.casDir / name"]
    s7 --> s9
    s10["Builds path from shared.casDir / .tmp-${proce…"]
    s9 --> s10
    s11["Protected scope + error handlers"]
    s10 --> s11
```

- Calls `writeWhole(file, bytes)`.
- Gets the file name of `file`.
- Returns if `!ENTRY.test(name)` or `path.dirname(file)` is not `localCache(root)`.
- Calls `resolveSharedCas(root)`.
- Returns if the shared is missing.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Tries the following:
  - Creates directory `shared.casDir`.
  - Tries to call `fs.linkSync(file, casTmp)`; if that fails, calls `fs.copyFileSync(file, casTmp, fs.constants.COPYFILE_FICLONE)`.
  - Calls `fs.renameSync(casTmp, target)`.
  On failure: handles it with ``.
  Always afterwards: calls `fs.rmSync(casTmp, { force: true })`.

*Source: [cache.ts:1784–1803](../../../../packages/vibestack/src/cache.ts#L1784-L1803)*

### `parseReceipt(bytes, decompress)`

*Takes `bytes` (`Buffer`) and `decompress` (function returning `Buffer`); returns `T`.*

Calls `decompress(bytes).toString("utf8")`, calls `text.indexOf("\n")`, throws an error ("an entry without its key") if the held is below 0, and parses `text.slice(held + 1)` as JSON.

*Source: [cache.ts:1805–1810](../../../../packages/vibestack/src/cache.ts#L1805-L1810)*

### `readReceiptWithMeta(memory, name, file)`

*Accepts props `memory` (`Memory`), `name`, and `file`; returns optional `{ value: T; stale: boolean; }`.*

- Calls `checking.getStore()`.
- Calls `file.slice(0, -primaryExtension.length)`.
- Calls `name.slice(0, -primaryExtension.length)`.
- Gets the parent directory of `file`.
- Sets the is local to whether the directory is `localCache(memory.root)`.
- Sets the expired to `Date.now() - 30 * 24 * 60 * 60 * 1000`.
- Walks through each entry (`extension` and `decompress`) in the formats:
  - Sets the actual to ``${nameBase}.${extension}``.
  - Sets the stored to ``${fileBase}.${extension}``.
  - When `!(extension === "gz" && check && !dirGzSet(check, dir).has(actual))`:
    - Sets the bytes to nothing (`undefined`).
    - Sets the mtime milliseconds to nothing (`undefined`).
    - Sets the value to nothing (`undefined`).
    - Sets the pending to `check?.pending.get(stored)` (falling back to `check?.pendingDafny.get(stored)`).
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
            - Updates the value to `parseReceipt<T>(srcBytes, decompress)`.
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
        - Updates the value to `parseReceipt<T>(bytes, decompress)`.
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

*Takes `memory` (`Memory`), `at` (`Entry` or async `Entry`), `produce` (function returning `T` or async `T`), `keep` (function returning yes/no flag), and optional `schedule` (function returning async `T>) => Promise<T`); asynchronously returns `T`.*

```mermaid
flowchart TD
    s1(["remembered"])
    s2["Set e"]
    s1 --> s2
    s3["recallWithMeta{ result: T; used: string[] }(m…"]
    s2 --> s3
    s4{"the hit is present?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6["Set compute()"]
    s4 --> s6
    s7(["Return schedule ? schedule((waited) = wait…"])
    s6 --> s7
```

- Sets `e` to the at.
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
- Helper **`compute()`:**
  - Sets the own to `{ ...memory, used: new Set(), wrote: false }`.
  - Awaits `produce(own)`.
  - Walks through each name in the own's used:
    - Calls `memory.used.add(name)`.
  - If `own.wrote`, updates `memory.wrote = true`.
  - If `keep(result)`, calls `store(memory, e, { result, used: [...own.used] })` (Remember `value` under an entry, unless this process cannot say which tools computed it: then the next check computes it again.).
  - Returns the result.
- Returns `schedule ? schedule((waited) => waited ? remembered(memory, e, produce, keep) : compute()…`.

*Source: [cache.ts:1959–1983](../../../../packages/vibestack/src/cache.ts#L1959-L1983)*

### `isActionEntry(name)`

*Takes `name` (text); returns yes/no flag.*

Returns whether the name starts with "action-" and `ENTRY.test(name)`.

*Source: [cache.ts:1986](../../../../packages/vibestack/src/cache.ts#L1986)*

### `openCache(root, cache?)`

The cache directory of a project, made if it is not there. Cross-worktree sharing happens read-through via `<git-common-dir>/vibestack-spec-cache/` on miss, avoiding eager cloning and `git` subprocess forks.

*Takes `root` (text) and optional `cache` (text); returns text.*

Creates directory `cache`, then returns the cache.

*Source: [cache.ts:1992–1995](../../../../packages/vibestack/src/cache.ts#L1992-L1995)*

### `leaves(parts)`

*Takes `parts` (map from text to text); returns map from text to text.*

```mermaid
flowchart TD
    s1(["leaves"])
    s2["Set found"]
    s1 --> s2
    s3["Set walk(at, value)"]
    s2 --> s3
    s4["For each [name, part] in Object.entries(parts)"]
    s3 --> s4
    s5(["Return found"])
    s4 --> s5
```

- Sets the found to `new Map<string, string>()`.
- Helper **`walk(at, value)`:**
  - When the value is set and the value is an object:
    - Walks through each entry (`name` and `inner`) in `Object.entries(value)`:
      - Calls `walk(`${at}.${name}`, inner)`.
  - Otherwise:
    - Saves the at in the found.
- Walks through each entry (`name` and `part`) in `Object.entries(parts)`:
  - Sets the value to the part.
  - When `/^[[{]/.test(part)`:
    - Tries to updates the value to `JSON.parse(part)`; if that fails, handles it with ``.
  - Calls `walk(name, value)`.
- Returns the found.

*Source: [cache.ts:2003–2015](../../../../packages/vibestack/src/cache.ts#L2003-L2015)*

### `isWhy(value)`

*Takes `value`; returns yes/no flag.*

Returns `typeof value === "object" && value !== null && "stage" in value && STAGES.some((stage) =>…`.

*Source: [cache.ts:2017–2020](../../../../packages/vibestack/src/cache.ts#L2017-L2020)*

### `keyedEntries(root)`

How each entry in the project's cache was keyed: its first line, or nothing for an entry that cannot be read.

*Takes `root` (text); returns list of `{ name: string; why: Why; }`.*

Calls `cacheDirectory(root)`, returns an empty list if `!fs.existsSync(directory)`, and delegates to `fs.readdirSync(directory).filter((name) => ENTRY.test(name)).sort().flatMap((name) => {…`.

*Source: [cache.ts:2023–2036](../../../../packages/vibestack/src/cache.ts#L2023-L2036)*

### `explainMisses(root)`

Why the cache missed: for each entry written for a subject that already had one, the parts of its key that differ from the nearest earlier entry for that subject, and how often each part differed. A subject whose spec changed shows its input; one whose tools or verifier changed shows that part, down to the value inside it.

*Takes `root` (text); returns `{ entries: number; misses: Miss[]; parts: Record<string, number>; }`.*

- Calls `keyedEntries(root)` (How each entry in the project's cache was keyed: its first line, or nothing for an entry that cannot be read.).
- Sets the subjects to `new Map<string, typeof keyed>()`.
- Walks through each `e` in the keyed:
  - Sets the subject to ``${e.why.stage}\0${e.why.subject}``.
  - Looks up the subject in the subjects.
  - When the group exists:
    - Appends `e` to the group.
  - Otherwise:
    - Saves the subject in the subjects.
- Sets the misses to an empty list.
- Walks through each group in `subjects.values()`:
  - When `!(group.length < 2)`:
    - Sorts `group`.
    - Sets the window to `sorted.slice(-32)` when the sorted's length exceeds 32, otherwise the sorted.
    - Transforms each item of the window.
    - For let i = 1; i < ordered.length; i++:
      - Sets the later to the entry for `i` in ordered.
      - Sets the best earlier to the first item in the ordered.
      - Sets the best changed to nothing (`undefined`).
      - For let j = 0; j < i; j++:
        - Sets the earlier to the entry for `j` in ordered.
        - Sets the changed to an empty list.
        - Sets the exceeded to false.
        - Sets the limit to `bestChanged?.length` (falling back to `Infinity`).
        - Walks through each entry (`part` and `before`) in the earlier's leaves:
          - Calls `later.leaves.get(part)`.
          - When the before is not the after:
            - Appends `part`, `before`, and `after` to the changed.
            - When the changed's length is at least the limit:
              - Updates the exceeded to true.
              - Exits the loop.
        - When the exceeded is missing:
          - Walks through each entry (`part` and `after`) in the later's leaves:
            - When the earlier's leaves does not contain the part:
              - Appends `{ part, before: undefined, after }` to the changed.
              - When the changed's length is at least the limit:
                - Updates the exceeded to true.
                - Exits the loop.
        - When the exceeded is missing and the changed's length is below the limit:
          - Updates the best earlier to the earlier.
          - Updates the best changed to the changed.
          - If the changed is empty, exits the loop.
      - Appends an object containing `stage`, `subject`, and `at` to the misses.
- Sets the parts to an empty object.
- Walks through each item in the misses:
  - Walks through each item in the changed:
    - Updates `parts[part] = (parts[part] ?? 0) + 1`.
- Returns an object containing `entries`, `misses`, and `parts`.

*Source: [cache.ts:2043–2094](../../../../packages/vibestack/src/cache.ts#L2043-L2094)*

### `pruneSharedCas(root, inUse)`

*Takes `root` (text) and `inUse` (set of text).*

```mermaid
flowchart TD
    s1(["pruneSharedCas"])
    s2["resolveSharedCas(root)"]
    s1 --> s2
    s3{"the shared is missing or !fs.existsSync(sha…?"}
    s2 --> s3
    s4["Return void"]
    s3 -- "Yes" --> s4
    s5["Builds path from shared.casDir / .pruned"]
    s3 --> s5
    s6["fs.lstatSync(stampFile, { throwIfNoEntry: fal…"]
    s5 --> s6
    s7{"the stamp stat exists and the current time …?"}
    s6 --> s7
    s8["Return void"]
    s7 -- "Yes" --> s8
    s9["tryLock(path.join(shared.casDir, lock))"]
    s7 --> s9
    s10{"the release is a number?"}
    s9 --> s10
    s11["Return void"]
    s10 -- "Yes" --> s11
    s12["Guaranteed cleanup block"]
    s10 --> s12
```

- Calls `resolveSharedCas(root)`.
- Returns if the shared is missing or `!fs.existsSync(shared.casDir)`.
- Builds a temporary path alongside the destination.
- Calls `fs.lstatSync(stampFile, { throwIfNoEntry: false })`.
- Returns if the stamp stat exists and the current time minus the stamp stat's mtime milliseconds is below the shared cas prune interval milliseconds (`SHARED_CAS_PRUNE_INTERVAL_MS`).
- Calls `tryLock(path.join(shared.casDir, "lock"))`.
- Returns if the release is a number.
- Runs with guaranteed cleanup:
  - Calls `pruneCache(shared.casDir, inUse, (name) => ENTRY.test(name), undefined, true, SHARED_CA…`.
  - Tries to writes file `stampFile`; if that fails, handles it with ``.
  Always afterwards: calls `release()`.

*Source: [cache.ts:2100–2114](../../../../packages/vibestack/src/cache.ts#L2100-L2114)*

### `pruneProofShared(root)`

*Takes `root` (text).*

```mermaid
flowchart TD
    s1(["pruneProofShared"])
    s2["Builds path from root / gen / proof / .shared"]
    s1 --> s2
    s3{"!fs.existsSync(dir)?"}
    s2 --> s3
    s4["Return void"]
    s3 -- "Yes" --> s4
    s5["Date.now()"]
    s3 --> s5
    s6["Set expired"]
    s5 --> s6
    s7["Set recent grace"]
    s6 --> s7
    s8["Protected scope + error handlers"]
    s7 --> s8
```

- Builds a temporary path alongside the destination.
- Returns if `!fs.existsSync(dir)`.
- Calls `Date.now()`.
- Sets the expired to `now - 30 * 24 * 60 * 60 * 1000`.
- Sets the recent grace to the now minus the view recent grace milliseconds (`VIEW_RECENT_GRACE_MS`).
- Tries the following:
  - Walks through each name in `fs.readdirSync(dir)`:
    - Builds a temporary path alongside the destination.
    - Calls `fs.lstatSync(file, { throwIfNoEntry: false })`.
    - When the stat exists:
      - Sets the is temporary to whether the name ends with ".tmp" or the name starts with ".tmp-".
      - If `isTmp ? stat.mtimeMs < recentGrace : stat.mtimeMs < expired`, calls `fs.rmSync(file, { recursive: true, force: true })`.
  On failure: handles it with ``.

*Source: [cache.ts:2116–2133](../../../../packages/vibestack/src/cache.ts#L2116-L2133)*

### `collectGarbage(memory, conservative?)`

Keep recent branches and profiles for a month, within the larger of 256 MiB and three times what this check uses; never evict this check's entries.

*Takes `memory` (`Memory`) and optional `conservative` (yes/no flag).*

Calls `pruneCache(localCache(memory.root), memory.used, undefined, undefined, conservative)`, calls `pruneSharedCas(memory.root, memory.used)`, and calls `pruneProofShared(memory.root)`.

*Source: [cache.ts:2136–2140](../../../../packages/vibestack/src/cache.ts#L2136-L2140)*

### `isTransientCacheTemp(name)`

*Takes `name` (text); returns yes/no flag.*

Returns whether the name ends with ".tmp" or the name ends with ".seed" or the name starts with ".tmp-".

*Source: [cache.ts:2142](../../../../packages/vibestack/src/cache.ts#L2142)*

### `pruneCache(directory, inUse, owns?, maxEntries?, conservative?, baseBudget?)`

*Takes `directory` (text), `inUse` (set of text), optional `owns` (function returning yes/no flag), optional `maxEntries` (number), optional `conservative` (yes/no flag), and optional `baseBudget` (number).*

```mermaid
flowchart TD
    s1(["pruneCache"])
    s2{"!fs.existsSync(directory)?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["Date.now()"]
    s2 --> s4
    s5["Set expired"]
    s4 --> s5
    s6["Set recent grace"]
    s5 --> s6
    s7["Set retained"]
    s6 --> s7
    s8["For each name in fs.readdirSync(directory)"]
    s7 --> s8
    s9["retained.reduce((total, entry) = total + entr…"]
    s8 --> s9
    s10["Set count"]
    s9 --> s10
    s11["takes the larger of baseBudget and 3 * retain…"]
    s10 --> s11
    s12["For each entry in retained.filter((entry) = !…"]
    s11 --> s12
```

- Returns if `!fs.existsSync(directory)`.
- Calls `Date.now()`.
- Sets the expired to `now - 30 * 24 * 60 * 60 * 1000`.
- Sets the recent grace to the now minus the view recent grace milliseconds (`VIEW_RECENT_GRACE_MS`).
- Sets the retained to an empty list.
- Walks through each name in `fs.readdirSync(directory)`:
  - When `!(name === "lock" || name === "gen-manifest.json" || name === "check-manifest.json" || name === ".pruned")`:
    - Calls `isTransientCacheTemp(name)`.
    - When the transient exists and the owns exists and `!owns(name)`:
      - Builds a temporary path alongside the destination.
      - Calls `fs.lstatSync(file, { throwIfNoEntry: false })`.
      - When the stat exists:
        - When the transient exists:
          - If the stat's mtime milliseconds is below the recent grace, calls `fs.rmSync(file, { recursive: true, force: true })`.
          - Skips to the next iteration.
        - Calls `inUse.has(name)`.
        - When the used is missing and the owns is missing and `!ENTRY.test(name)` or `!stat.isFile()` or the stat's mtime milliseconds is below the expired:
          - Calls `fs.rmSync(file, { recursive: true, force: true })`.
        - Otherwise:
          - Appends an object containing `file`, `touched`, and `used` to the retained.
- Calls `retained.reduce((total, entry) => total + entry.size, 0)`.
- Sets the count to the retained's length.
- Takes the larger of `baseBudget` and `3 * retained.reduce((total, entry) => total + (…`.
- Walks through each entry in `retained.filter((entry) => !entry.used).sort((a, b) => a.to…`:
  - If the conservative exists and its touched is at least the recent grace, exits the loop.
  - Sets the over bytes to whether the bytes exceeds the budget.
  - Sets the over count to whether the maximum entries is present and the count exceeds the maximum entries and its touched is below the recent grace.
  - If the over bytes is missing and the over count is missing, exits the loop.
  - Calls `fs.rmSync(entry.file, { force: true })`.
  - Updates `bytes -= entry.size`.
  - Decrements the count.

*Source: [cache.ts:2144–2178](../../../../packages/vibestack/src/cache.ts#L2144-L2178)*
