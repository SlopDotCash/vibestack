# util.ts

*Source: [packages/vibestack/src/util.ts](../../../../packages/vibestack/src/util.ts) · TypeScript · rev `efc8f3cb381f`*

## Data Shapes & Contracts

### `Stamped` *(Data Shape)* · [util.ts:106](../../../../packages/vibestack/src/util.ts#L106)

What a file is known to be while its stamp holds: its digest and lightweight boolean flags.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **stamp** | optional text | required |
| **sha** | text | required |
| **genImport** | yes/no flag | optional |
| **externalGen** | list of text | required |
| **hasContract** | yes/no flag | optional |
| **mayRunTools** | yes/no flag | optional |
| **shelled** | list of text | optional |
| **rustInputs** | any value | optional |
| **cargoInputs** | any value | optional |

### `WatchedPath` *(Data Shape)* · [util.ts:335–338](../../../../packages/vibestack/src/util.ts#L335-L338)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **path** | text | required |
| **shallow** | yes/no flag | required |

### `ConfiguredSnapshot` *(Data Shape)* · [util.ts:340–344](../../../../packages/vibestack/src/util.ts#L340-L344)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **files** | list of text | required |
| **safeSkip** | yes/no flag | required |
| **watched** | list of `WatchedPath` | required |

### `SrcFile` *(Data Shape)* · [util.ts:627](../../../../packages/vibestack/src/util.ts#L627)

A file with `//@` under a `src/` the check reads; `file` is its path from the root (`src/x.ts`, `apps/app/src/x.ts`).

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required |
| **code** | text | required |
| **ts** | yes/no flag | required |
| **python** | `PythonContract` | optional |

### `ParsedPnpmLock` *(Data Shape)* · [util.ts:710–717](../../../../packages/vibestack/src/util.ts#L710-L717)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **sha** | text | required |
| **headerDigest** | text | required |
| **importers** | map from text to `{ block: string; deps: [string, string][] }` | required |
| **packages** | map from text to text | required |
| **snapshots** | map from text to `{ block: string; deps: [string, string][] }` | required |
| **sliceDigests** | map from text to text | required |

### `Citation` *(Data Shape)* · [util.ts:1350](../../../../packages/vibestack/src/util.ts#L1350)

A citation of `heading` in `spec`; `at` is `file:line`, a path from the checking root.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **at** | text | required |
| **spec** | text | required |
| **heading** | text | required |
| **literalHeading** | text | optional |

### `Names` *(Data Shape)* · [util.ts:1621](../../../../packages/vibestack/src/util.ts#L1621)

The names a file writes: each word's `stem`, and what precedes the first wildcard of a word that has one before it.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **stems** | list of text | required |
| **prefixes** | list of text | required |

### `Token` *(Data Shape)* · [util.ts:1706](../../../../packages/vibestack/src/util.ts#L1706)

A token of a script, and how many brackets it sits in.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **text** | text | required |
| **pos** | number | required |
| **start** | number | required |
| **depth** | number | required |
| **fresh** | yes/no flag | required |

### `RustTestSpan` *(Data Shape)* · [util.ts:1991–1997](../../../../packages/vibestack/src/util.ts#L1991-L1997)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required |
| **startLine** | number | required |
| **attrLine** | number | required |
| **endLine** | number | required |
| **inactive** | yes/no flag | optional |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Reported`** | type | One result as `report` in spec.ts takes it. (`[ok: boolean, stage: S, summary: string, detail?: string, where?: string]`) | [util.ts:662](../../../../packages/vibestack/src/util.ts#L662) |
| **`Remember`** | type | `run()`, or what it returned the last time for the same fingerprint, if `keep` kept it then (cache.ts). (`<T>(fingerprint: string, run: () => Promise<T>, keep: (result: T) => boolean) => Promise<T>`) | [util.ts:702](../../../../packages/vibestack/src/util.ts#L702) |
| **`Inputs`** | type | What a fingerprint covers: what a package's tests read, or what its typecheck may read, its scripts and JSON but the traces and counterexamples. What its page reads is explore.ts's `pageInputs`. ("tests", "types", or "driver") | [util.ts:708](../../../../packages/vibestack/src/util.ts#L708) |
| **`ActiveCitationRegExp`** | class | `extends RegExp` | [util.ts:1338–1345](../../../../packages/vibestack/src/util.ts#L1338-L1345) |
| **`CitationRange`** | type | `[from: number, to: number, title?: boolean]` | [util.ts:1354](../../../../packages/vibestack/src/util.ts#L1354) |

## Behavior

### `quoteCommandBin(binPath)`

Quote an executable path for a shell command on the current platform; undefined on Windows when it holds shell metacharacters.

*Takes `binPath` (text); returns optional text.*

If the process' platform is "win32", returns nothing (`undefined`) when `/["%&^]/.test(binPath)`, otherwise returns `/\s/.test(binPath) ? `"${binPath}"` : binPath`, then delegates to `shellQuote(binPath)`.

*Source: [util.ts:25–31](../../../../packages/vibestack/src/util.ts#L25-L31)*

### `tsApi()`

Load TypeScript lazily so commands that never touch it skip its startup cost.

```mermaid
flowchart TD
    s1(["tsApi"])
    s2{"the ts module exists?"}
    s1 --> s2
    s3["Return tsModule"]
    s2 -- "Yes" --> s3
    s4{"the require is a function?"}
    s2 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6["createRequire(import.meta.url)"]
    s4 --> s6
    s7(["Return tsModule = fromHere(typescript) as …"])
    s6 --> s7
```

- Returns the ts module if the ts module exists.
- When the require is a function:
  - Tries to returns `tsModule = require("typescript") as typeof TS`; if that fails, throws `error` if the error is not a record or the error's code is not "MODULE_NOT_FOUND".
- Calls `createRequire(import.meta.url)`.
- Returns `tsModule = fromHere("typescript") as typeof TS`.

*Source: [util.ts:35–47](../../../../packages/vibestack/src/util.ts#L35-L47)*

### `digest(text)`

*Takes `text` (text).*

Delegates to `createHash("sha256").update(text).digest("hex")`.

*Source: [util.ts:49](../../../../packages/vibestack/src/util.ts#L49)*

### `sha(parts)`

A hash of several texts, in which no two lists of texts give the same input.

*Takes `parts` (list of text).*

Delegates to `digest(JSON.stringify(parts))`.

*Source: [util.ts:51](../../../../packages/vibestack/src/util.ts#L51)*

### `short(text)`

*Takes `text` (text).*

Delegates to `digest(text).slice(0, 12)`.

*Source: [util.ts:52](../../../../packages/vibestack/src/util.ts#L52)*

### `indent(s, by?)`

*Takes `s` (text) and optional `by` (number); returns text.*

Joins `s.split("\n").map((l) => " ".repeat(by) + l)` with "\n".

*Source: [util.ts:53](../../../../packages/vibestack/src/util.ts#L53)*

### `allDone(promises)`

What each promise gives, once every one has finished: a failure is thrown only then, so that nothing is left running.

*Takes `promises` (`T`); asynchronously returns `{ -readonly [I in keyof T]: Awaited<T[I]>; }`.*

*Source: [util.ts:55](../../../../packages/vibestack/src/util.ts#L55)*

### `allDone(promises)`

*Takes `promises` (list of any value); asynchronously returns list of any value.*

Runs `promises` concurrently and collects every outcome, then transforms each item of the settled.

*Source: [util.ts:56–62](../../../../packages/vibestack/src/util.ts#L56-L62)*

### `pool(items, work, concurrency?)`

What `work` gives for each item, with at most `concurrency` of them running at once: a failure is thrown only once every lane has stopped.

*Takes `items` (list of `T`), `work` (function returning async `R`), and optional `concurrency` (number); asynchronously returns list of `R`.*

- Sets the results to `new Array(items.length)`.
- Sets the next to 0.
- Helper **`lane()`:**
  - While the next is below the items' length:
    - Sets `i` to `next++`.
    - Updates `results[i] = await work(items[i])`.
- Awaits `allDone(Array.from({ length: Math.min(items.length, Math.max(1, concurrency)) }, lane))`.
- Returns the results.

*Source: [util.ts:65–76](../../../../packages/vibestack/src/util.ts#L65-L76)*

### `filesUnder(root, dir)`

Regular files (including symlinks targeting regular files) below a project directory.

*Takes `root` (text) and `dir` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["filesUnder"])
    s2["Builds path from root / dir"]
    s1 --> s2
    s3{"!fs.existsSync(base)?"}
    s2 --> s3
    s4["Return []"]
    s3 -- "Yes" --> s4
    s5["Set out"]
    s3 --> s5
    s6["Set stack"]
    s5 --> s6
    s7["For stack.length 0"]
    s6 --> s7
    s8["Sorts out"]
    s7 --> s8
```

- Builds a temporary path alongside the destination.
- Returns an empty list if `!fs.existsSync(base)`.
- Sets the out to an empty list.
- Sets the stack to `[base]`.
- While the stack is non-empty:
  - Calls `stack.pop()`.
  - Walks through each `e` in `fs.readdirSync(current, { withFileTypes: true })`:
    - Builds a temporary path alongside the destination.
    - When `e.isDirectory()`:
      - Appends the full to the stack.
    - Otherwise:
      - If `e.isFile()` or `e.isSymbolicLink()` and `fs.statSync(full, { throwIfNoEntry: false })?.isFile()` is true, appends `path.relative(root, full).split(path.sep).join("/")` to the out.
- Sorts `out`.

*Source: [util.ts:79–96](../../../../packages/vibestack/src/util.ts#L79-L96)*

### `contractMarker(file, bytes)`

*Takes `file` (text) and `bytes` (`Buffer`).*

Returns `file.endsWith(".py") ? hasPythonDirective(bytes) : bytes.includes("//@")`.

*Source: [util.ts:104](../../../../packages/vibestack/src/util.ts#L104)*

### `extractNamesFromText(text)`

*Takes `text` (text); returns `Names`.*

```mermaid
flowchart TD
    s1(["extractNamesFromText"])
    s2["Set stems"]
    s1 --> s2
    s3["Set prefixes"]
    s2 --> s3
    s4["For each [word] in text.matchAll(WORD)"]
    s3 --> s4
    s5(["Return { stems: [...stems], prefixes: [...…"])
    s4 --> s5
```

- Sets the stems to `new Set<string>()`.
- Sets the prefixes to `new Set<string>()`.
- Walks through each entry (, and `word`) in `text.matchAll(WORD)`:
  - Calls `word.indexOf("*")`.
  - When the wild is below 0:
    - Calls `stems.add(stem(word))`.
  - Otherwise:
    - If the wild exceeds 0, calls `prefixes.add(word.slice(0, wild))`.
- Returns `{ stems: [...stems], prefixes: [...prefixes] }`.

*Source: [util.ts:111–120](../../../../packages/vibestack/src/util.ts#L111-L120)*

### `putBounded(map, limit, key, value)`

*Takes `map` (map from text to `V`), `limit` (number), `key` (text), and `value` (`V`).*

```mermaid
flowchart TD
    s1(["putBounded"])
    s2{"the map already contains the key?"}
    s1 --> s2
    s3["Removes key from map"]
    s2 -- "Yes" --> s3
    s4["Stores key → value in map"]
    s2 --> s4
```

- When the map already contains the key:
  - Removes the key from the map.
- Otherwise:
  - When the map's size is at least the limit:
    - Sets the oldest to `map.keys().next().value`.
    - If the oldest is present, removes the oldest from the map.
- Saves the key in the map.

*Source: [util.ts:122–129](../../../../packages/vibestack/src/util.ts#L122-L129)*

### `putDigestCache(file, entry)`

Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.

*Takes `file` (text) and `entry` (`Stamped`).*

- When the entry's stamp is missing:
  - Removes the file from the file digest cache.
- Otherwise:
  - Calls `putBounded(fileDigestCache, FILE_DIGEST_CACHE_LIMIT, file, entry)`.

*Source: [util.ts:132–135](../../../../packages/vibestack/src/util.ts#L132-L135)*

### `heldStamp(stat)`

A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.

*Takes `stat` (`fs.BigIntStats`); returns optional text.*

Sets the changed to the stat's mtime ns when the stat's mtime ns exceeds the stat's ctime ns, otherwise the stat's ctime ns, then returns whether the changed is below `BigInt(Date.now()) * 1_000_000n - SETTLE_NS ? formatStamp(stat) : undefined`.

*Source: [util.ts:149–152](../../../../packages/vibestack/src/util.ts#L149-L152)*

### `generatedImports(file, bytes, text?)`

*Takes `file` (text), `bytes` (`Buffer`), and optional `text` (text); returns list of text.*

Returns the no imports if `!/\.(?:[cm]?[jt]sx?|vibex?)$/.test(file)` or `!bytes.includes("../")` or `!bytes.includes("gen/")`, then delegates to `Array.from((text ?? bytes.toString("utf8")).matchAll(/["'`](\.\.\/(?:[^"'`\r\n]+\/)?gen…`.

*Source: [util.ts:155–158](../../../../packages/vibestack/src/util.ts#L155-L158)*

### `statEntry(file, checkGen?, wantNames?)`

*Takes `file` (text), optional `checkGen` (function returning yes/no flag), and optional `wantNames` (yes/no flag); returns optional `Stamped`.*

```mermaid
flowchart TD
    s1(["statEntry"])
    s2["fs.statSync(file, { bigint: true, throwIfNoEn…"]
    s1 --> s2
    s3{"the stat is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["heldStamp(stat)"]
    s3 --> s5
    s6["fileDigestCache.get(file)"]
    s5 --> s6
    s7{"the cached exists and the cached's stamp is…?"}
    s6 --> s7
    s8["putDigestCache(file, cached)"]
    s7 -- "Yes" --> s8
    s9["Reads file file"]
    s7 --> s9
    s10["Set text"]
    s9 --> s10
    s11["Set entry"]
    s10 --> s11
    s12{"the want names exists and the text is prese…?"}
    s11 --> s12
    s13["putBounded(namesCache, NAMES_CACHE_LIMIT, f…"]
    s12 -- "Yes" --> s13
    s14["putDigestCache(file, entry)"]
    s12 --> s14
    s15(["Return entry"])
    s14 --> s15
```

- Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`.
- Returns nothing (`undefined`) if the stat is missing.
- Calls `heldStamp(stat)` (A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.).
- Looks up the file in the file digest cache.
- When the cached exists and the cached's stamp is the at:
  - Calls `putDigestCache(file, cached)` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
  - Returns the cached.
- Reads file `file`.
- Sets the text to `bytes.toString("utf8")` when the check gen exists or the want names exists, otherwise nothing (`undefined`).
- Sets the entry to an object containing `stamp`, `sha`, and `hasContract`.
- If the want names exists and the text is present and the at is present, calls `putBounded(namesCache, NAMES_CACHE_LIMIT, file, { stamp: at, names: extractNamesFromTex…`.
- Calls `putDigestCache(file, entry)` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
- Returns the entry.

*Source: [util.ts:160–182](../../../../packages/vibestack/src/util.ts#L160-L182)*

### `readFileWithDigest(file)`

A file's text and the SHA-256 hex digest of the same bytes, the digest remembered while its `heldStamp` holds.

*Takes `file` (text); returns `{ sha: string; text: string; }`.*

```mermaid
flowchart TD
    s1(["readFileWithDigest"])
    s2["heldStamp(fs.statSync(file, { bigint: true }))"]
    s1 --> s2
    s3["fileDigestCache.get(file)"]
    s2 --> s3
    s4["Reads file file"]
    s3 --> s4
    s5["bytes.toString(utf8)"]
    s4 --> s5
    s6{"the cached exists and the cached's stamp is…?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8["createHash(sha256).update(bytes).digest(hex)"]
    s6 --> s8
    s9["putDigestCache(file, { stamp: at, sha, extern…"]
    s8 --> s9
    s10(["Return { sha, text }"])
    s9 --> s10
```

- Calls `heldStamp(fs.statSync(file, { bigint: true }))` (A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.).
- Looks up the file in the file digest cache.
- Reads file `file`.
- Calls `bytes.toString("utf8")`.
- When the cached exists and the cached's stamp is the at and `heldStamp(fs.statSync(file, { bigint: true }))` is the at:
  - If the cached's may run tools is missing, updates `cached.mayRunTools = FORMAL_TOOL_REF.test(text)`.
  - If the cached's has contract is missing, updates `cached.hasContract = contractMarker(file, bytes)`.
  - Calls `putDigestCache(file, cached)` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
  - Returns `{ sha: cached.sha, text }`.
- Calls `createHash("sha256").update(bytes).digest("hex")`.
- Calls `putDigestCache(file, { stamp: at, sha, externalGen: generatedImports(file, bytes, text)…` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
- Returns `sha` and `text`.

*Source: [util.ts:185–199](../../../../packages/vibestack/src/util.ts#L185-L199)*

### `fileStampText(file)`

The file's `heldStamp`, or nothing while it is missing or still settling.

*Takes `file` (text); returns optional text.*

Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`, then returns `stat ? heldStamp(stat) : undefined`.

*Source: [util.ts:202–205](../../../../packages/vibestack/src/util.ts#L202-L205)*

### `fileMayRunFormalTools(file)`

*Takes `file` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["fileMayRunFormalTools"])
    s2["fs.statSync(file, { bigint: true, throwIfNoEn…"]
    s1 --> s2
    s3{"the stat is missing?"}
    s2 --> s3
    s4["Return false"]
    s3 -- "Yes" --> s4
    s5["heldStamp(stat)"]
    s3 --> s5
    s6["fileDigestCache.get(file)"]
    s5 --> s6
    s7{"the cached exists and the cached's stamp is…?"}
    s6 --> s7
    s8["putDigestCache(file, cached)"]
    s7 -- "Yes" --> s8
    s9["Reads file file"]
    s7 --> s9
    s10["bytes.toString(utf8)"]
    s9 --> s10
    s11["FORMAL_TOOL_REF.test(text)"]
    s10 --> s11
    s12{"the cached exists and the cached's stamp is…?"}
    s11 --> s12
    s13["cached.mayRunTools = mayRun"]
    s12 -- "Yes" --> s13
    s14(["Return mayRun"])
    s12 --> s14
```

- Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`.
- Returns false if the stat is missing.
- Calls `heldStamp(stat)` (A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.).
- Looks up the file in the file digest cache.
- When the cached exists and the cached's stamp is the at and the cached's may run tools is present:
  - Calls `putDigestCache(file, cached)` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
  - Returns the cached's may run tools.
- Reads file `file`.
- Calls `bytes.toString("utf8")`.
- Calls `FORMAL_TOOL_REF.test(text)`.
- When the cached exists and the cached's stamp is the at:
  - Updates `cached.mayRunTools = mayRun`.
  - Calls `putDigestCache(file, cached)` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
- Otherwise:
  - Calls `putDigestCache(file, { stamp: at, sha: createHash("sha256").update(bytes).digest("hex")…` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
- Returns the may run.

*Source: [util.ts:207–232](../../../../packages/vibestack/src/util.ts#L207-L232)*

### `packageRunsFormalTools(root, stage)`

*Takes `root` (text) and `stage` ("tests" or "traces"); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["packageRunsFormalTools"])
    s2["manifest(root)"]
    s1 --> s2
    s3["Set scripts"]
    s2 --> s3
    s4{"the stage is tests?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6["For each { directory } in workspacePackages(r…"]
    s4 --> s6
    s7(["Return false"])
    s6 --> s7
```

- Calls `manifest(root)` (A package's package.json, or nothing where it has none.).
- Sets the scripts to the package's scripts (falling back to an empty object).
- When the stage is "tests":
  - Sets the test script to the scripts' test when the scripts' test is a string, otherwise "".
  - Returns true if the test script exists and `!/\bvitest\b/.test(testScript)` or `PLAIN_TEST_SCRIPT_FORBIDDEN.test(testScript)`.
- Otherwise:
  - Returns true if `Object.keys(scripts).some((name) => name.startsWith("driver:"))`.
- Walks through each item in `workspacePackages(root)`:
  - Sets the dep package to the package when the directory is the root, otherwise `manifest(directory)`.
  - Returns true if `depPkg.dependencies` and `FORMAL_DEP_NAMES.some((dep) => dep in depPkg.dependencies)`.
  - Walks through each file in `packageFiles(directory, isCodeFile)`:
    - Returns true if `fileMayRunFormalTools(path.join(directory, file))`.
- Returns false.

*Source: [util.ts:237–254](../../../../packages/vibestack/src/util.ts#L237-L254)*

### `cachedFileData(file, key, compute)`

*Takes `file` (text), `key` ("shelled", "rustInputs", or "cargoInputs"), and `compute` (function returning `T`); returns `T`.*

```mermaid
flowchart TD
    s1(["cachedFileData"])
    s2["fs.statSync(file, { bigint: true, throwIfNoEn…"]
    s1 --> s2
    s3{"the stat is missing?"}
    s2 --> s3
    s4["Fail: an error (ENOENT: no such file or dir…"]
    s3 -- "Yes" --> s4
    s5["heldStamp(stat)"]
    s3 --> s5
    s6["fileDigestCache.get(file)"]
    s5 --> s6
    s7{"the cached exists and the cached's stamp is…?"}
    s6 --> s7
    s8["putDigestCache(file, cached)"]
    s7 -- "Yes" --> s8
    s9["Reads file file"]
    s7 --> s9
    s10["compute(bytes)"]
    s9 --> s10
    s11{"the cached exists and the cached's stamp is…?"}
    s10 --> s11
    s12["cached[key] = computed as unknown as string…"]
    s11 -- "Yes" --> s12
    s13["Set entry"]
    s11 --> s13
    s14["putDigestCache(file, entry)"]
    s13 --> s14
    s15(["Return computed"])
    s14 --> s15
```

- Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`.
- Throws an error (`ENOENT: no such file or directory, open '${file}'`) if the stat is missing.
- Calls `heldStamp(stat)` (A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.).
- Looks up the file in the file digest cache.
- When the cached exists and the cached's stamp is the at and the entry for the key in cached is not undefined:
  - Calls `putDigestCache(file, cached)` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
  - Returns the entry for the key in cached.
- Reads file `file`.
- Calls `compute(bytes)`.
- When the cached exists and the cached's stamp is the at:
  - Updates `cached[key] = computed as unknown as string[]`.
  - Returns the computed.
- Sets the entry to an object containing `stamp`, `sha`, and `externalGen`.
- Calls `putDigestCache(file, entry)` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
- Returns the computed.

*Source: [util.ts:256–279](../../../../packages/vibestack/src/util.ts#L256-L279)*

### `fileDigest(file)`

SHA-256 hex digest of a file, remembered while its `heldStamp` holds.

*Takes `file` (text); returns text.*

Calls `statEntry(file)`, throws an error (`ENOENT: no such file or directory, open '${file}'`) if the entry is missing, and returns the entry's sha.

*Source: [util.ts:282–286](../../../../packages/vibestack/src/util.ts#L282-L286)*

### `fileDigestIfExists(file)`

SHA-256 hex digest of a file if it exists, or "" if absent.

*Takes `file` (text); returns text.*

Returns statEntry(file)?.sha ?? ".

*Source: [util.ts:289–291](../../../../packages/vibestack/src/util.ts#L289-L291)*

### `pruneSidecars(dir)`

*Takes `dir` (text).*

```mermaid
flowchart TD
    s1(["pruneSidecars"])
    s2["Builds path from dir / tsconfig.json"]
    s1 --> s2
    s3["Set config"]
    s2 --> s3
    s4["Set parsed JSON"]
    s3 --> s4
    s5["Protected scope + error handlers"]
    s4 --> s5
    s6["Set sidecar directory"]
    s5 --> s6
    s7{"the sidecar directory is not a string?"}
    s6 --> s7
    s8["Return void"]
    s7 -- "Yes" --> s8
    s9["Resolves path from dir / sidecarDir"]
    s7 --> s9
    s10{"!fs.existsSync(sidecars)?"}
    s9 --> s10
    s11["Return void"]
    s10 -- "Yes" --> s11
    s12["filesUnder(sidecars, )"]
    s10 --> s12
    s13{"the existing's length is missing?"}
    s12 --> s13
    s14["Return void"]
    s13 -- "Yes" --> s14
    s15["Set raw root dirs"]
    s13 --> s15
    s16["Set root dirs"]
    s15 --> s16
    s17{"the raw root dirs is an array and rawRootDi…?"}
    s16 --> s17
    s18["rootDirs = rawRootDirs.map((entry) = path.r…"]
    s17 -- "Yes" --> s18
    s19["Set bases"]
    s17 --> s19
    s20["For each mirror in rootDirs"]
    s19 --> s20
    s21{"the bases' length is missing?"}
    s20 --> s21
    s22["Return void"]
    s21 -- "Yes" --> s22
    s23["For each file in existing"]
    s21 --> s23
```

- Builds a temporary path alongside the destination.
- Sets the config to nothing (`undefined`).
- Sets the parsed JSON to false.
- Tries the following:
  - Updates the config to `JSON.parse(fs.readFileSync(configFile, "utf8")) as Record<s…`.
  - Updates the parsed JSON to true.
  On failure:
    - Updates the config to `tsApi().readConfigFile(configFile, tsApi().sys.readFile).co…`.
- Sets the sidecar directory to `config?.vibe?.sidecarDir`.
- Returns if the sidecar directory is not a string.
- Resolves path from `dir` / `sidecarDir`.
- Returns if `!fs.existsSync(sidecars)`.
- Calls `filesUnder(sidecars, "")` (Regular files (including symlinks targeting regular files) below a project directory.).
- Returns if the existing's length is missing.
- Sets the raw root dirs to `config?.compilerOptions?.rootDirs`.
- Sets the root dirs to nothing (`undefined`).
- When the raw root dirs is an array and `rawRootDirs.every((entry): entry is string => typeof entry === "string" && !entry.includes("${configDir}"))`:
  - Updates the root dirs to `rawRootDirs.map((entry) => path.resolve(dir, entry))`.
- Otherwise:
  - When the parsed JSON exists and `!config?.extends`:
    - Returns.
  - Otherwise:
    - Calls `tsApi()` (Load TypeScript lazily so commands that never touch it skip its startup cost.).
    - Sets the host to `{ ...ts.sys, readDirectory: () => [] }`.
    - Updates the root dirs to `ts.parseJsonConfigFileContent(config, host, dir).options.ro…`.
- Sets the bases to an empty list.
- Walks through each mirror in the root dirs:
  - Computes relative path from `sidecars` to `mirror`.
  - If `!(within.startsWith("..") || path.isAbsolute(within))`, appends `path.resolve(dir, ...within.split(path.sep).filter(Boolean)…` to the bases.
- Returns if the bases' length is missing.
- Walks through each file in the existing:
  - Sets the stem to `sidecarSource.exec(file)?.[1]`.
  - If the stem exists and `!bases.some((base) => [".vibe", ".vibex"].some((ext) => fs.existsSync(path.join(base, stem + ext))))`, calls `fs.rmSync(path.join(sidecars, file), { force: true })`.

*Source: [util.ts:293–333](../../../../packages/vibestack/src/util.ts#L293-L333)*

### `watchStamp(target, shallow?)`

*Takes `target` (text) and optional `shallow` (yes/no flag); returns text.*

```mermaid
flowchart TD
    s1(["watchStamp"])
    s2["fs.lstatSync(target, { bigint: true, throwIfN…"]
    s1 --> s2
    s3{"the stat is missing?"}
    s2 --> s3
    s4["Return"]
    s3 -- "Yes" --> s4
    s5{"!stat.isDirectory()?"}
    s3 --> s5
    s6["Return ${stat.isSymbolicLink() ? l : f}:${f…"]
    s5 -- "Yes" --> s6
    s7["Set entries"]
    s5 --> s7
    s8["For each entry in fs.readdirSync(target, { wi…"]
    s7 --> s8
    s9["Sorts entries"]
    s8 --> s9
    s10(["Return d:${digest(entries.join(\0))}"])
    s9 --> s10
```

- Calls `fs.lstatSync(target, { bigint: true, throwIfNoEntry: false })`.
- Returns "" if the stat is missing.
- Returns ``${stat.isSymbolicLink() ? "l" : "f"}:${formatStamp(stat)}`` if `!stat.isDirectory()`.
- Sets the entries to an empty list.
- Walks through each entry in `fs.readdirSync(target, { withFileTypes: true })`:
  - When `!(entry.name === "node_modules" || entry.name === ".git")`:
    - When `entry.isDirectory()`:
      - If the shallow is missing, appends ``${entry.name}:d`` to the entries.
    - Otherwise:
      - When `entry.isSymbolicLink()`:
        - Calls `fs.statSync(path.join(target, entry.name), { throwIfNoEntry: false })`.
        - Appends ``${entry.name}:${linked?.isDirectory() ? "ld" : linked?.isF…` to the entries.
      - Otherwise:
        - Appends ``${entry.name}:f`` to the entries.
- Sorts `entries`.
- Returns ``d:${digest(entries.join("\0"))}``.

*Source: [util.ts:346–364](../../../../packages/vibestack/src/util.ts#L346-L364)*

### `configuredSnapshot(dir)`

What a package's tsconfig.json names: itself, the configurations it extends and the files it includes, VibeLang's among them, plus the paths whose stat stamps guard skipping `tsconfig` parsing on warm checks.

*Takes `dir` (text); returns `ConfiguredSnapshot`.*

- Calls `tsApi()` (Load TypeScript lazily so commands that never touch it skip its startup cost.).
- Calls `fs.realpathSync(path.resolve(dir))`.
- Builds a temporary path alongside the destination.
- Calls `ts.readJsonConfigFile(config, ts.sys.readFile)`.
- Sets the read directory calls to an empty list.
- Sets the absent probes to `new Set<string>()`.
- Sets the host to an object containing `useCaseSensitiveFileNames` and `readFile`.
- Calls `ts.parseJsonSourceFileConfigFileContent(source, host, path.dirname(config), undefined, …`.
- Sets the files to `[config, ...source.extendedSourceFiles ?? [], ...fileNames]`.
- Sets the watched to `new Map<string, boolean>()`.
- Walks through each probe in the absent probes:
  - Saves the probe in the watched.
- Helper **`watchPath(target, shallow)`** — Looks up the target in the watched, then if the existing is missing or the existing exists and the shallow is missing, saves the target in the watched.
- Sets the maximum watched (`MAX_WATCHED`) to 256.
- Helper **`addTree(target, recursive)`:**
  - Calls `fs.lstatSync(target, { throwIfNoEntry: false })`.
  - When the stat is missing:
    - Calls `watchPath(target, false)`.
    - Returns whether the watched's size is at most the maximum watched (`MAX_WATCHED`).
  - Returns false if `stat.isSymbolicLink()` or `fs.realpathSync(target)` is not the target.
  - When `stat.isFile()`:
    - Calls `watchPath(target, false)`.
    - Returns whether the watched's size is at most the maximum watched (`MAX_WATCHED`).
  - Returns false if `!stat.isDirectory()`.
  - When the recursive is missing:
    - Calls `watchPath(target, true)`.
    - Returns whether the watched's size is at most the maximum watched (`MAX_WATCHED`).
  - Sets the queue to `[target]`.
  - Calls `watchPath(target, false)`.
  - While `queue.length`:
    - Returns false if the watched's size exceeds the maximum watched (`MAX_WATCHED`).
    - Calls `queue.pop()`.
    - Walks through each entry in `fs.readdirSync(cur, { withFileTypes: true })`:
      - When `!(entry.name === "node_modules" || entry.name === ".git")`:
        - Builds a temporary path alongside the destination.
        - When `entry.isSymbolicLink()`:
          - Calls `fs.statSync(full, { throwIfNoEntry: false })`.
          - Returns false if the target stat is missing or `targetStat.isDirectory()`.
        - Otherwise:
          - When `entry.isDirectory()`:
            - When `watched.get(full)` is not false:
              - Calls `watchPath(full, false)`.
              - Appends the full to the queue.
  - Returns whether the watched's size is at most the maximum watched (`MAX_WATCHED`).
- Sets the safe skip to true.
- Walks through each call in the read directory calls:
  - When its includes is missing or its includes length is missing:
    - Updates the safe skip to false.
    - Exits the loop.
  - Sets the real root to nothing (`undefined`).
  - Tries the following:
    - Updates the real root to `fs.realpathSync(call.rootDir)`.
    On failure:
      - Updates the safe skip to false.
      - Exits the loop.
  - Walks through each raw in its includes:
    - When the raw is absolute:
      - Updates the safe skip to false.
      - Exits the loop.
    - Filters `raw.replace(/\\/g, "/").split("/")` to items where `s` is neither "" nor ".".
    - When the segs' length is missing:
      - Updates the safe skip to false.
      - Exits the loop.
    - Finds the position in the segs where `s.includes("*")` or `s.includes("?")`.
    - Sets the prefix to the segs when the wild index is -1, otherwise `segs.slice(0, wildIdx)`.
    - Sets the saw non parent to false.
    - Sets the has nested parent to false.
    - Walks through each seg in the prefix:
      - When the seg is "..":
        - When the saw non parent exists:
          - Updates the has nested parent to true.
          - Exits the loop.
      - Otherwise:
        - Updates the saw non parent to true.
    - When the has nested parent exists:
      - Updates the safe skip to false.
      - Exits the loop.
    - When the wild index is -1:
      - Resolves path from `realRoot` / `...prefix`.
      - When the target is the at or the at starts with target + path.sep or `!addTree(target, true)`:
        - Updates the safe skip to false.
        - Exits the loop.
    - Otherwise:
      - Calls `segs.slice(wildIdx)`.
      - Sets the recursive to whether the rest's length exceeds 1 or `rest[0].includes("**")`.
      - Sets the base to `path.resolve(realRoot, ...prefix)` when `prefix.length`, otherwise the real root.
      - When the recursive exists and the base is the at or the at starts with base + path.sep or `!addTree(base, recursive)`:
        - Updates the safe skip to false.
        - Exits the loop.
  - If the safe skip is missing, exits the loop.
- Sets the watched list to `safeSkip ? [...watched.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([watc…`.
- Returns `{ files, safeSkip, watched: watchedList }`.

*Source: [util.ts:367–492](../../../../packages/vibestack/src/util.ts#L367-L492)*

### `projectRoot(directory, base?)`

Resolve a project folder before a command reads or writes its files.

*Takes `directory` (text) and optional `base`; returns text.*

Resolves path from `base` / `directory`, throws an error (`${directory}: not an existing project directory`) if `!fs.statSync(root, { throwIfNoEntry: false })?.isDirectory()`, and delegates to `fs.realpathSync(root)`.

*Source: [util.ts:495–500](../../../../packages/vibestack/src/util.ts#L495-L500)*

### `specOwnerPathsFrom(declared, name)`

*Takes `declared` (`Readonly<Record<string, string>>`) and `name` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["specOwnerPathsFrom"])
    s2["Set conventional"]
    s1 --> s2
    s3["Lists the entries of declared"]
    s2 --> s3
    s4{"the entries' length is missing?"}
    s3 --> s4
    s5["Return conventional"]
    s4 -- "Yes" --> s5
    s6["Set claimed"]
    s4 --> s6
    s7["Set match"]
    s6 --> s7
    s8["For each [area, dir] in entries"]
    s7 --> s8
    s9{"the match is present?"}
    s8 --> s9
    s10["Return match ? [match] : []"]
    s9 -- "Yes" --> s10
    s11["Filters conventional ((dir) = !claimed.has(di…"]
    s9 --> s11
```

- Sets the conventional to `[`apps/${name}`, `packages/${name}`]`.
- Lists the entries of `declared`.
- Returns the conventional if the entries' length is missing.
- Sets the claimed to `new Set<string>()`.
- Sets the match to nothing (`undefined`).
- Walks through each entry (`area` and `dir`) in the entries:
  - If the directory exists, adds the directory to the claimed.
  - If the area is the name, updates the match to the directory.
- Returns `match ? [match] : []` if the match is present.
- Filters the conventional to items where the claimed does not contain the directory.

*Source: [util.ts:505–517](../../../../packages/vibestack/src/util.ts#L505-L517)*

### `specOwnerPaths(root, name)`

The directories a spec area may map to: an entry in `vibestack.json` `spec.owners` or `package.json` `specOwners`, or conventional `apps/<name>` and `packages/<name>`.

*Takes `root` (text) and `name` (text); returns list of text.*

Delegates to `specOwnerPathsFrom(loadConfig(root).spec.owners, name)`.

*Source: [util.ts:520–522](../../../../packages/vibestack/src/util.ts#L520-L522)*

### `isOwnerDir(root, dir, specDir, isDeclared, exists)`

*Takes `root` (text), `dir` (text), `specDir` (text), `isDeclared` (yes/no flag), and `exists` (function returning yes/no flag); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["isOwnerDir"])
    s2["Builds path from root / dir"]
    s1 --> s2
    s3{"!exists(full) or !fs.statSync(full, { throw…?"}
    s2 --> s3
    s4["Return false"]
    s3 -- "Yes" --> s4
    s5{"exists(path.join(full, specDir))?"}
    s3 --> s5
    s6["Return false"]
    s5 -- "Yes" --> s6
    s7{"the is declared exists?"}
    s5 --> s7
    s8["Return true"]
    s7 -- "Yes" --> s8
    s9["Checks whether any item in OWNER_MANIFEST_FIL…"]
    s7 --> s9
```

- Builds a temporary path alongside the destination.
- Returns false if `!exists(full)` or `!fs.statSync(full, { throwIfNoEntry: false })?.isDirectory()`.
- Returns false if `exists(path.join(full, specDir))`.
- Returns true if the is declared exists.
- Checks whether any item in the owner manifest files (`OWNER_MANIFEST_FILES`) satisfies `exists(path.join(full, file))`.

*Source: [util.ts:524–530](../../../../packages/vibestack/src/util.ts#L524-L530)*

### `ownerFrom(root, spec, specConfig, observe?)`

*Takes `root` (text), `spec` (text), `specConfig` (`ResolvedVibestackConfig["spec"]`), and optional `observe` (function returning nothing); returns optional text.*

```mermaid
flowchart TD
    s1(["ownerFrom"])
    s2["Set prefix"]
    s1 --> s2
    s3{"the spec does not start with prefix?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["spec.slice(prefix.length)"]
    s3 --> s5
    s6["rest.indexOf(/)"]
    s5 --> s6
    s7{"the slash is below 0?"}
    s6 --> s7
    s8["Return undefined"]
    s7 -- "Yes" --> s8
    s9["rest.slice(0, slash)"]
    s7 --> s9
    s10{"isExcludedSpecPath(${specConfig.dir}/${name…?"}
    s9 --> s10
    s11["Return undefined"]
    s10 -- "Yes" --> s11
    s12["observe?.(path.join(root, package.json))"]
    s10 --> s12
    s13["observe?.(path.join(root, vibestack.json))"]
    s12 --> s13
    s14["Set exists"]
    s13 --> s14
    s15["Object.hasOwn(specConfig.owners, name)"]
    s14 --> s15
    s16["Finds the matching item in specOwnerPathsFrom…"]
    s15 --> s16
```

- Sets the prefix to ``${specConfig.dir}/``.
- Returns nothing (`undefined`) if the spec does not start with prefix.
- Calls `spec.slice(prefix.length)`.
- Calls `rest.indexOf("/")`.
- Returns nothing (`undefined`) if the slash is below 0.
- Calls `rest.slice(0, slash)`.
- Returns nothing (`undefined`) if `isExcludedSpecPath(`${specConfig.dir}/${name}`, specConfig)`.
- Calls `observe?.(path.join(root, "package.json"))`.
- Calls `observe?.(path.join(root, "vibestack.json"))`.
- Sets the exists to `(file: string) => { observe(file); return fs.existsSync(file); }` when the observe exists, otherwise `fs.exi…`.
- Calls `Object.hasOwn(specConfig.owners, name)`.
- Finds the entry in `specOwnerPathsFrom(specConfig.owners, name)` where `isOwnerDir(root, dir, specConfig.dir, isDeclared, …`.

*Source: [util.ts:532–545](../../../../packages/vibestack/src/util.ts#L532-L545)*

### `owner(root, spec, observe?)`

The workspace package a spec belongs to by name, as a path from the root: `<specDir>/<name>/…` is a declared owner or conventional `apps/<name>` / `packages/<name>`, if that directory has no `<specDir>/` of its own. The root's check generates into its `gen/` and checks its code (SPEC.md, "One spec tree").

*Takes `root` (text), `spec` (text), and optional `observe` (function returning nothing); returns optional text.*

Delegates to `ownerFrom(root, spec, loadConfig(root).spec, observe)`.

*Source: [util.ts:552–554](../../../../packages/vibestack/src/util.ts#L552-L554)*

### `codeDirs(root)`

The directories whose code a check reads, each as the prefix of a path from the root: "" for the root's own `src/` and `test/`, then `<dir>/` for each package that owns a directory of the spec tree.

*Takes `root` (text); returns list of text.*

- Calls `loadConfig(root)`.
- Builds a temporary path alongside the destination.
- Sets the discovered to an empty list when `!fs.existsSync(specRoot)`, otherwise `fs.readdirSync(specRoot) .filter((name) => !isExclu…`.
- Filters `Object.values(specConfig.ownerConfigs)
    .map((cfg) => cfg.dir)` to items where the directory is not "" and `isOwnerDir(root, dir, specConfig.dir…`.
- Returns `["", ...[...new Set([...discovered, ...declared])].sort().map((dir) => `${dir}/`)]`.

*Source: [util.ts:559–571](../../../../packages/vibestack/src/util.ts#L559-L571)*

### `parseTomlStringArray(content, sectionHeaderRe, keyName)`

Parse a TOML string array value (e.g. `members = [...]`) under a matching `[section]`.

*Takes `content` (text), `sectionHeaderRe` (`RegExp`), and `keyName` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["parseTomlStringArray"])
    s2["Splits content on /\r?\n/"]
    s1 --> s2
    s3["Set in section"]
    s2 --> s3
    s4["Set collecting"]
    s3 --> s4
    s5["Set buffer"]
    s4 --> s5
    s6["Set results"]
    s5 --> s6
    s7["For each rawLine in lines"]
    s6 --> s7
    s8(["Return results"])
    s7 --> s8
```

- Splits `content` on /\r?\n/.
- Sets the in section to false.
- Sets the collecting to false.
- Sets the buffer to "".
- Sets the results to an empty list.
- Walks through each raw line in the lines:
  - Trims whitespace from `rawLine.replace(/#.*$/, "")`.
  - When the line exists:
    - When the line starts with "[":
      - If the collecting exists, exits the loop.
      - Updates the in section to `sectionHeaderRe.test(line)`.
      - Skips to the next iteration.
    - When the in section exists:
      - When the collecting is missing:
        - Calls `new RegExp(`^${keyName}\\s*=\\s*(.*)$`).exec(line)`.
        - When `m` exists:
          - Updates the collecting to true.
          - Updates the buffer to `m[1]!`.
      - Otherwise:
        - Updates `buffer += ` ${line}``.
      - When the collecting exists and `buffer.includes("]")`:
        - Calls `buffer.slice(0, buffer.indexOf("]") + 1)`.
        - Walks through each string match in `slice.matchAll(/["']([^"']+)["']/g)`:
          - Calls `strMatch[1]!.trim().replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "")`.
          - If the value exists, appends the value to the results.
        - Updates the collecting to false.
        - Updates the buffer to "".
- Returns the results.

*Source: [util.ts:573–608](../../../../packages/vibestack/src/util.ts#L573-L608)*

### `codeDirOf(file, rootOrDirs?)`

Which of `codeDirs` a path from the root is in.

*Takes `file` (text) and optional `rootOrDirs` (text or list of text); returns text.*

```mermaid
flowchart TD
    s1(["codeDirOf"])
    s2["file.replaceAll(\\, /).replace(/^\.\//, )"]
    s1 --> s2
    s3{"the root or dirs is present?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5(["Return normalized.match(/^(?:(?:apps/packa…"])
    s3 --> s5
```

- Calls `file.replaceAll("\\", "/").replace(/^\.\//, "")`.
- When the root or dirs is present:
  - Sets the dirs to `codeDirs(rootOrDirs)` when the root or dirs is a string, otherwise the root or dirs.
  - Sets the best to "".
  - Walks through each directory in the dirs:
    - When the directory exists:
      - Sets the prefix to the directory when the directory ends with "/", otherwise ``${dir}/``.
      - If the normalized starts with prefix and the prefix's length exceeds the best's length, updates the best to the prefix.
  - Returns the best.
- Returns `normalized.match(/^(?:(?:apps|packages)\/[^/]+\/)?/)![0]`.

*Source: [util.ts:611–624](../../../../packages/vibestack/src/util.ts#L611-L624)*

### `readSrc(root)`

Every such file, read once: a check proves and reviews the same text, even if a file changes while it runs.

*Takes `root` (text); returns list of `SrcFile`.*

```mermaid
flowchart TD
    s1(["readSrc"])
    s2["codeDirs(root)"]
    s1 --> s2
    s3["Filters dirs.flatMap((dir) = filesUnder(root,…"]
    s2 --> s3
    s4["Set out"]
    s3 --> s4
    s5["For each f in files"]
    s4 --> s5
    s6(["Return out"])
    s5 --> s6
```

- Calls `codeDirs(root)` (The directories whose code a check reads, each as the prefix of a path from the root: "" for the root's own `src/` and `test/`, then `<dir>/` for each package that owns a directory of the spec tree.).
- Filters `dirs.flatMap((dir) => filesUnder(root, `${dir}src`))` ((f) => /\.(?:[mc]?ts|tsx|[mc]?jsx?|vibex?|py)$/.test(f) && …).
- Sets the out to an empty list.
- Walks through each `f` in the files:
  - Builds a temporary path alongside the destination.
  - Calls `fs.statSync(full, { bigint: true, throwIfNoEntry: false })`.
  - When the stat exists:
    - Calls `heldStamp(stat)` (A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.).
    - Looks up the full in the file digest cache.
    - When the cached exists and the cached's stamp is the at and the cached's has contract is false:
      - Calls `putDigestCache(full, cached)` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
      - Skips to the next iteration.
    - Reads file `full`.
    - Calls `f.endsWith(".py")`.
    - Calls `contractMarker(f, buf)`.
    - When the cached exists and the cached's stamp is the at:
      - Updates `cached.hasContract = hasContract`.
      - Calls `putDigestCache(full, cached)` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
    - Otherwise:
      - Calls `putDigestCache(full, { stamp: at, sha: createHash("sha256").update(buf).digest("hex"), …` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
    - When the has contract exists:
      - Sets the code to `new TextDecoder("utf-8", { fatal: true }).decode(buf)` when the python exists, otherwise `buf.toString("utf8…`.
      - Sets the contract to whether the python exists and `pythonContract(root, path.join(root, codeDirOf(f, dirs)), f, code)`.
      - If `!(python && !contract)`, appends an object containing `file` and `code` to the out.
- Returns the out.

*Source: [util.ts:629–659](../../../../packages/vibestack/src/util.ts#L629-L659)*

### `manifest(dir)`

A package's package.json, or nothing where it has none.

*Takes `dir` (text); returns map from text to any value.*

```mermaid
flowchart TD
    s1(["manifest"])
    s2["Builds path from dir / package.json"]
    s1 --> s2
    s3["fs.statSync(file, { bigint: true, throwIfNoEn…"]
    s2 --> s3
    s4{"the stat is missing?"}
    s3 --> s4
    s5["Removes file from manifestCache"]
    s4 -- "Yes" --> s5
    s6["heldStamp(stat)"]
    s4 --> s6
    s7["manifestCache.get(file)"]
    s6 --> s7
    s8{"the cached exists and the cached's stamp is…?"}
    s7 --> s8
    s9["Return cached.value"]
    s8 -- "Yes" --> s9
    s10["Protected scope + error handlers"]
    s8 --> s10
```

- Builds a temporary path alongside the destination.
- Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`.
- When the stat is missing:
  - Removes the file from the manifest cache.
  - Returns an empty object.
- Calls `heldStamp(stat)` (A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.).
- Looks up the file in the manifest cache.
- Returns the cached's value if the cached exists and the cached's stamp is the at.
- Tries the following:
  - Parses `fs.readFileSync(file, "utf8")` as JSON.
  - When the at is missing:
    - Removes the file from the manifest cache.
  - Otherwise:
    - Calls `putBounded(manifestCache, MANIFEST_CACHE_LIMIT, file, { stamp: at, value })`.
  - Returns the value.
  If `error (e)` occurs:
    - Throws an error.

*Source: [util.ts:668–686](../../../../packages/vibestack/src/util.ts#L668-L686)*

### `packageScripts(root)`

A package's scripts.

*Takes `root` (text); returns map from text to text.*

Returns `manifest(root).scripts` (falling back to an empty object).

*Source: [util.ts:688](../../../../packages/vibestack/src/util.ts#L688)*

### `appScript(root)`

The script that runs the package's app, for Studio's preview and the explore stage: `start`, or `dev` when that neither is nor starts the studio.

*Takes `root` (text); returns "start" or "dev".*

Calls `packageScripts(root)` (A package's scripts.), then returns whether `scripts.start ? "start" : scripts.dev` and `!/\bspec(\.ts)? studio\b|\/\/#studio\b/.test(scr…`.

*Source: [util.ts:691–694](../../../../packages/vibestack/src/util.ts#L691-L694)*

### `COLOUR`

A terminal colour code, which development servers print around their address.

*Returns `RegExp`.*

Sets the colour (`COLOUR`) to `new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g")`.

*Source: [util.ts:697](../../../../packages/vibestack/src/util.ts#L697)*

### `servedAt(line)`

The address a development server says it serves at, in a line it printed. @throws {never}

*Takes `line` (text); returns optional text.*

Delegates to `line.replace(COLOUR, "").match(/https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\]):\d+[^\s]*…`.

*Source: [util.ts:699](../../../../packages/vibestack/src/util.ts#L699)*

### `unquoteYamlKey(raw)`

*Takes `raw` (text); returns text.*

- Trims whitespace from `raw`.
- When the trimmed's length is at least 2 and the first item in the trimmed is "'" and `trimmed.at(-1)` is "'" or the first item in the trimmed is '"' and `trimmed.at(-1)` is '"':
  - Calls `trimmed.slice(1, -1)`.
  - Returns whether the first item in the trimmed is `"'" ? inner.replaceAll("''", "'") : inner`.
- Returns the trimmed.

*Source: [util.ts:721–728](../../../../packages/vibestack/src/util.ts#L721-L728)*

### `splitYamlEntry(trimmed)`

*Takes `trimmed` (text); returns optional `[key: string, rest: string]`.*

```mermaid
flowchart TD
    s1(["splitYamlEntry"])
    s2{"the trimmed is missing?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set quote"]
    s2 --> s4
    s5{"the quote is ' or the quote is ''?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["trimmed.indexOf(:)"]
    s5 --> s7
    s8{"the colon is at most 0?"}
    s7 --> s8
    s9["Return undefined"]
    s8 -- "Yes" --> s9
    s10(["Return [trimmed.slice(0, colon).trim(), tr…"])
    s8 --> s10
```

- Returns nothing (`undefined`) if the trimmed is missing.
- Sets the quote to the first item in the trimmed.
- When the quote is "'" or the quote is '"':
  - For let i = 1; i < trimmed.length; i++:
    - When the entry for `i` in trimmed is the quote:
      - When the quote is "'" and the next entry in the trimmed is "'":
        - Increments `i`.
        - Skips to the next iteration.
      - Returns `[unquoteYamlKey(trimmed.slice(0, i + 1)), trimmed.slice(i + 2).trim()]` when the next entry in the trimmed is ":", otherwise returns nothing (`undefined`).
  - Returns nothing (`undefined`).
- Calls `trimmed.indexOf(":")`.
- Returns nothing (`undefined`) when the colon is at most 0, otherwise returns `[trimmed.slice(0, colon).trim(), trimmed.slice(colon + 1).trim()]`.

*Source: [util.ts:730–746](../../../../packages/vibestack/src/util.ts#L730-L746)*

### `parsePnpmLock(lockFile, lockSha)`

*Takes `lockFile` (text) and `lockSha` (text); returns `ParsedPnpmLock` or none.*

- Looks up the lock file in the pnpm lock cache.
- Returns the cached's parsed if the cached is set and the cached's sha is the lock sha.
- Helper **`cacheResult(parsed)`:**
  - If the pnpm lock cache's size is at least 8, calls `pnpmLockCache.clear()`.
  - Saves the lock file in the pnpm lock cache.
  - Returns the parsed.
- Reads file `lockFile`.
- Splits `text` on /\r?\n/.
- Sets the version ok to false.
- Sets the section to "".
- Sets the header lines to an empty list.
- Sets the importers to `new Map<string, { block: string; deps: [string, string][] }>()`.
- Sets the packages to `new Map<string, string>()`.
- Sets the snapshots to `new Map<string, { block: string; deps: [string, string][] }>()`.
- Sets the current key to nothing (`undefined`).
- Sets the block start to -1.
- Sets the sub section to "".
- Sets the importer package to nothing (`undefined`).
- Sets the current deps to an empty list.
- Helper **`flushBlock(endIndex)`:**
  - Returns if the current key is missing or the block start is below 0.
  - Joins `lines.slice(blockStart, endIndex)` with "\n".
  - When the section is "importers":
    - Saves the current key in the importers.
  - Otherwise:
    - When the section is "packages":
      - Saves the current key in the packages.
    - Otherwise:
      - If the section is "snapshots", saves the current key in the snapshots.
  - Updates the current key to nothing (`undefined`).
  - Updates the block start to -1.
  - Updates the sub section to "".
  - Updates the importer package to nothing (`undefined`).
  - Updates the current deps to an empty list.
- For let i = 0; i < lines.length; i++:
  - Sets the line to the entry for `i` in lines.
  - When the line exists or the line starts with "#":
    - Sets the indent length to `line.length - line.trimStart().length`.
    - When the indent length is 0:
      - Calls `flushBlock(i)`.
      - Calls `line.indexOf(":")`.
      - If the colon is at most 0, delegates to `cacheResult(null)`.
      - Updates the section to `line.slice(0, colon)`.
      - When the section is "lockfileVersion":
        - Calls `unquoteYamlKey(line.slice(colon + 1))`.
        - Updates the version ok to `ver.startsWith("9.")`.
      - If the section is not "catalogs" and the section is not "importers" and the section is not "packages" and the section is not "snapshots" and the section is not "time", appends the line to the header lines.
      - Skips to the next iteration.
    - When the section is not "importers" and the section is not "packages" and the section is not "snapshots":
      - If the section is neither "catalogs" nor "time", appends the line to the header lines.
      - Skips to the next iteration.
    - When the indent length is 2:
      - Calls `flushBlock(i)`.
      - Calls `splitYamlEntry(line.slice(2))`.
      - If the entry is missing or `entry[1]` and `entry[1]` is not "{}", delegates to `cacheResult(null)`.
      - Updates the current key to the first item in the entry.
      - Updates the block start to `i`.
      - Updates the sub section to "".
      - Updates the importer package to nothing (`undefined`).
      - Updates the current deps to an empty list.
      - Skips to the next iteration.
    - When the section is "importers":
      - When the indent length is 4:
        - Calls `splitYamlEntry(line.slice(4))`.
        - If the entry is missing, delegates to `cacheResult(null)`.
        - Sets the is dep group to whether the first item in the entry is "dependencies" or the first item in the entry is "devDependencies" or the first item in the entry is `"opti…`.
        - If the is dep group exists and `entry[1]` and `entry[1]` is not "{}", delegates to `cacheResult(null)`.
        - Updates the sub section to isDepGroup && !entry[1] ? entry[0] : ".
        - Updates the importer package to nothing (`undefined`).
      - Otherwise:
        - When the indent length is 6 and the sub section exists:
          - Calls `splitYamlEntry(line.slice(6))`.
          - If the entry is missing or `entry[1]` and `entry[1]` is not "{}", delegates to `cacheResult(null)`.
          - Updates the importer package to the first item in the entry.
        - Otherwise:
          - When the indent length is 8 and the importer package exists:
            - Calls `line.slice(8)`.
            - If the trimmed starts with "version:", appends `[importerPkg, unquoteYamlKey(trimmed.slice("version:".lengt…` to the current deps.
    - Otherwise:
      - When the section is "snapshots":
        - When the indent length is 4:
          - Calls `splitYamlEntry(line.slice(4))`.
          - If the entry is missing, delegates to `cacheResult(null)`.
          - Sets the is dep group to entry[0] === "dependencies" || entry[0] === "optionalDependencies.
          - If the is dep group exists and `entry[1]` and `entry[1]` is not "{}", delegates to `cacheResult(null)`.
          - Updates the sub section to isDepGroup && !entry[1] ? entry[0] : ".
        - Otherwise:
          - When the indent length is 6 and the sub section exists:
            - Calls `splitYamlEntry(line.slice(6))`.
            - If the entry exists and `entry[1]`, appends `[entry[0], unquoteYamlKey(entry[1])]` to the current deps.
- Calls `flushBlock(lines.length)`.
- If the version ok is missing or the importers' size is missing or the snapshots' size is missing, delegates to `cacheResult(null)`.
- Delegates to `cacheResult({ sha: lockSha, headerDigest: digest(headerLines.join("\n")), importers, pa…`.

*Source: [util.ts:748–860](../../../../packages/vibestack/src/util.ts#L748-L860)*

### `lockSliceDigest(lockFile, workspaceDirs)`

Digest of the slice of `pnpm-lock.yaml` reachable from `workspaceDirs` (plus the workspace root `.`), falling back to full `fileDigest(lockFile)` for other lockfile formats or unrecognized layouts.

*Takes `lockFile` (text) and `workspaceDirs` (list of text); returns text.*

- Calls `fileDigest(lockFile)` (SHA-256 hex digest of a file, remembered while its `heldStamp` holds.).
- Returns the full sha if `path.basename(lockFile)` is not "pnpm-lock.yaml".
- Calls `fs.realpathSync(path.dirname(lockFile))`.
- Sets the direction set to `new Set<string>()`.
- Walks through each directory in the workspace dirs:
  - Sets the real directory to nothing (`undefined`).
  - Tries to updates the real directory to `fs.realpathSync(dir)`; if that fails, returns the full sha.
  - Sets the direction to path.relative(lockDir, realDir).split(path.sep).join("/") || "..
  - Returns the full sha if the direction is ".." or the direction starts with "../" or the direction is absolute.
  - Adds the direction to the direction set.
- Joins `[...relSet].sort()` with "\0".
- Calls `lasting(`lock-slice ${lockFile}\0${relKey}`, [lockFile], fullSha)`.
- Returns the persisted if the persisted is present.
- Calls `parsePnpmLock(lockFile, fullSha)`.
- If the parsed is missing, delegates to `persistSlice(fullSha)`.
- Sets the selected importers to `new Set<string>()`.
- If the parsed's importers already contains ".", adds "." to the selected importers.
- Walks through each direction in the direction set:
  - If the parsed's importers does not contain the direction, delegates to `persistSlice(fullSha)`.
  - Adds the direction to the selected importers.
- Sorts `[...selectedImporters]`.
- Joins `initialImporters` with "\0".
- Calls `parsed.sliceDigests.get(sliceKey)`.
- If the cached exists, delegates to `persistSlice(cached)`.
- Sets the importer queue to `[...initialImporters]`.
- Sets the seen snaps to `new Set<string>()`.
- Sets the queue to an empty list.
- Helper **`enqueue(pkg, ver, fromImporter)`:**
  - When the ver starts with "link:":
    - Returns false if the from importer is missing.
    - Calls `ver.slice("link:".length)`.
    - Sets the target to whether `path.posix.normalize(fromImporter` is `"." ? rel : path.posix.join(fromImporter, rel…`.
    - Returns false if the parsed's importers does not contain the target.
    - When the selected importers does not contain the target:
      - Adds the target to the selected importers.
      - Appends the target to the importer queue.
    - Returns true.
  - Sets the direct to ``${pkg}@${ver}``.
  - Sets the snap key to the direct when the parsed's snapshots already contains the direct, otherwise `parsed.snapshots.has(ver) ? ver : ver.start…`.
  - Returns false if the snap key is missing.
  - When the seen snaps does not contain the snap key:
    - Adds the snap key to the seen snaps.
    - Appends the snap key to the queue.
  - Returns true.
- For let i = 0; i < importerQueue.length; i++:
  - Sets the imp to the entry for `i` in importerQueue.
  - Walks through each entry (`pkg` and `ver`) in `parsed.importers.get(imp)!.deps`:
    - If `!enqueue(pkg, ver, imp)`, delegates to `persistSlice(fullSha)`.
- Sets the seen pkgs to `new Set<string>()`.
- For let i = 0; i < queue.length; i++:
  - Sets the snap key to the entry for `i` in queue.
  - Calls `parsed.snapshots.get(snapKey)`.
  - Calls `snapKey.indexOf("(", 1)`.
  - Sets the base key to `snapKey.slice(0, paren)` when the paren is at least 0, otherwise the snap key.
  - If the parsed's packages does not contain the base key, delegates to `persistSlice(fullSha)`.
  - Adds the base key to the seen pkgs.
  - Walks through each entry (`dep` and `ver`) in the snap's deps:
    - If `!enqueue(dep, ver)`, delegates to `persistSlice(fullSha)`.
- Calls `createHash("sha256").update("pnpm-lock-slice-v1\0").update(parsed.headerDigest)`.
- Walks through each imp in `[...selectedImporters].sort()`:
  - Calls `hash.update(`\0I:${imp}\0`).update(parsed.importers.get(imp)!.block)`.
- Walks through each snap key in `[...seenSnaps].sort()`:
  - Calls `hash.update(`\0S:${snapKey}\0`).update(parsed.snapshots.get(snapKey)!.block)`.
- Walks through each package key in `[...seenPkgs].sort()`:
  - Calls `hash.update(`\0P:${pkgKey}\0`).update(parsed.packages.get(pkgKey)!)`.
- Calls `hash.digest("hex")`.
- Saves the slice key in the parsed's slice digests.
- Delegates to `persistSlice(result)`.

*Source: [util.ts:866–949](../../../../packages/vibestack/src/util.ts#L866-L949)*

### `turboTestConfig(owner, workspace?)`

*Takes `owner` (text) and optional `workspace` (text); returns optional `{ tasks: Record<string, unknown>; globalEnv: unknown; relative: any; }`.*

```mermaid
flowchart TD
    s1(["turboTestConfig"])
    s2["Filters [turbo.json, turbo.jsonc].map((name) …"]
    s1 --> s2
    s3["Set config"]
    s2 --> s3
    s4["Set relative"]
    s3 --> s4
    s5["Set data"]
    s4 --> s5
    s6{"the config exists?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8["Set tasks"]
    s6 --> s8
    s9{"the tasks is not a record?"}
    s8 --> s9
    s10["Return undefined"]
    s9 -- "Yes" --> s10
    s11(["Return { tasks, globalEnv: data.globalEnv,…"])
    s9 --> s11
```

- Filters `["turbo.json", "turbo.jsonc"].map((name) => path.join(owner, name))` to items where `fs.lstatSync(file, { throwIfNoEntry: false })`.
- Sets the config to the first item in the configs.
- Sets the relative to whether the workspace exists and the config exists and `path.relative(workspace, config)`.
- Sets the data to an empty object.
- When the config exists:
  - Returns nothing (`undefined`) if the configs' length is not 1 or `!fs.lstatSync(config).isFile()`.
  - Returns nothing (`undefined`) if the relative exists and the relative starts with ".." or the relative is absolute.
  - Returns nothing (`undefined`) if the workspace exists and the relative exists and `fs.realpathSync(config)` is not `path.join(fs.realpathSync(workspace), relative)`.
  - Calls `fileDigest(config)` (SHA-256 hex digest of a file, remembered while its `heldStamp` holds.).
  - Looks up the key in the turbo configs.
  - When the cached exists:
    - Updates the data to the cached.
  - Otherwise:
    - Calls `readFileWithDigest(config)` (A file's text and the SHA-256 hex digest of the same bytes, the digest remembered while its `heldStamp` holds.).
    - Calls `tsApi().parseConfigFileTextToJson(config, source.text)`.
    - Returns nothing (`undefined`) if `parsed.error` or the parsed's config is not a record.
    - Updates the data to the parsed's config.
    - Calls `putBounded(turboConfigs, 256, source.sha, data)`.
- Sets the tasks to an empty object when the data's tasks is missing, otherwise the data's tasks.
- Returns nothing (`undefined`) when the tasks is not a record, otherwise returns `{ tasks, globalEnv: data.globalEnv, relative }`.

*Source: [util.ts:953–977](../../../../packages/vibestack/src/util.ts#L953-L977)*

### `testEnvDigest(owner, workspace?)`

*Takes `owner` (text) and optional `workspace` (text); returns optional text.*

- Tries the following:
  - Calls `turboTestConfig(workspace, workspace)`.
  - Sets the local to the root when `path.resolve(workspace)` is `path.resolve(owner)`, otherwise `turboTestConfig(owner, wor…`.
  - Returns nothing (`undefined`) if the root is missing or the local is missing.
  - Sets the name to `manifest(owner).name`.
  - Sets the names to `new Set<string>()`.
  - Sets the declarations to `[root.globalEnv]`.
  - Sets the tasks to `[root.tasks.test]`.
  - When the local is the root:
    - Appends `root.tasks["//#test"]` to the tasks.
  - Otherwise:
    - Appends the local's tasks test to the tasks.
    - If the name is a string, appends `root.tasks[name + "#test"]` to the tasks.
  - Walks through each task in the tasks:
    - When the task is present:
      - Returns nothing (`undefined`) if the task is not a record.
      - Appends its environment to the declarations.
  - Walks through each declaration in the declarations:
    - When the declaration is present:
      - Returns nothing (`undefined`) if the declaration is not an array.
      - Walks through each key in the declaration:
        - Returns nothing (`undefined`) if the key is not a string or `!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)`.
        - Adds the key to the names.
  - Returns `names.size ? digest(JSON.stringify([...names].sort().map((key) => [key, process.env[key] …`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [util.ts:979–1010](../../../../packages/vibestack/src/util.ts#L979-L1010)*

### `workspaceTestFiles(owner, workspace?)`

*Takes `owner` (text) and optional `workspace` (text); returns optional list of text.*

- Returns an empty list if the workspace exists and `path.resolve(owner)` is `path.resolve(workspace)`.
- Tries the following:
  - Calls `turboTestConfig(owner, workspace)`.
  - Returns nothing (`undefined`) if the config is missing.
  - Sets `{ tasks, relative }` to the config.
  - Sets the task to the tasks' test.
  - Returns an empty list if the task is missing.
  - Returns nothing (`undefined`) if the task is not a record.
  - Returns an empty list if the task's inputs is missing.
  - Returns nothing (`undefined`) if the task's inputs is not an array or `!task.inputs.every((value): value is string => typeof value === "string")`.
  - Filters the task's inputs to items where `value.includes("$TURBO_ROOT$")`.
  - Returns an empty list if the patterns' length is missing.
  - Returns nothing (`undefined`) if the workspace is missing or the relative is missing.
  - Resolves path from `workspace`.
  - Sets the files to `new Set([relative.split(path.sep).join("/")])`.
  - Walks through each pattern in the patterns:
    - Returns nothing (`undefined`) if the pattern does not start with "$TURBO_ROOT$/".
    - Splits `pattern.slice("$TURBO_ROOT$/".length)` on "/".
    - Returns nothing (`undefined`) if `!segments.every((part) => /^[\w@-][\w@.-]*$|^\*(?:\.[\w.-]+)?$|^\*\*$/u.test(part))`.
    - Calls `segments.pop()`.
    - Sets the recursive to segments.at(-1) === "**.
    - If the recursive exists, calls `segments.pop()`.
    - Returns nothing (`undefined`) if the leaf is missing or the leaf is "**" or `segments.some((part) => part.includes("*") && part !== "*")`.
    - Returns nothing (`undefined`) if the recursive exists and the segments' length is missing.
    - Helper **`visit(dir, depth)`:**
      - Sets the part to the entry for the depth in segments.
      - Walks through each entry in `fs.readdirSync(dir, { withFileTypes: true })`:
        - When `!(part && part !== "*" && part !== entry.name)`:
          - Sets the matches to whether the part is missing and `(leaf.startsWith("*") ? entry.name.endsWith(leaf.slice(1)) : entry.name ==…`.
          - When the part exists and the recursive is missing and the matches is missing:
            - Throws an error ("untracked link") if `entry.isSymbolicLink()`.
            - Builds a temporary path alongside the destination.
            - When `entry.isDirectory()`:
              - Throws an error ("untracked directory") if the matches exists.
              - Calls `visit(file, depth + 1)`.
            - Otherwise:
              - When the matches exists:
                - Throws an error ("untracked file") if `!entry.isFile()`.
                - Calls `files.add(path.relative(root, file).split(path.sep).join("/"))`.
    - Calls `visit(root, 0)`.
  - Sorts `[...files]`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [util.ts:1012–1060](../../../../packages/vibestack/src/util.ts#L1012-L1060)*

### `prosePattern(specDir)`

What no test reads: a spec's prose and its Quint copy, and the prose `spec init` and these tools keep for people and agents at a package's top.

*Takes `specDir` (text); returns `RegExp`.*

- Looks up the spec directory in the prose patterns.
- When the pattern is missing:
  - Updates the pattern to `new RegExp(`^${escapeRegex(specDir)}/.*\\.md$|^gen/[^/]*\\.…`.
  - Saves the spec directory in the prose patterns.
- Returns the pattern.

*Source: [util.ts:1064–1071](../../../../packages/vibestack/src/util.ts#L1064-L1071)*

### `workspacePackages(root, observe?, fields?)`

A package and the workspace packages it depends on by `fields`, and theirs, each once: by its real directory and the name it is depended on by.

*Takes `root` (text), optional `observe` (function returning nothing), and optional `fields` (list of text); returns list of `{ directory: string; name: string; }`.*

```mermaid
flowchart TD
    s1(["workspacePackages"])
    s2["Set found"]
    s1 --> s2
    s3["Set pending"]
    s2 --> s3
    s4["For each { directory, name } in pending"]
    s3 --> s4
    s5["Maps each item of [...found] (([directory, na…"]
    s4 --> s5
```

- Sets the found to `new Map<string, string>()`.
- Sets the pending to `[{ directory: root, name: "." }]`.
- Walks through each item in the pending:
  - Calls `fs.realpathSync(directory)`.
  - When `!(found.has(from))`:
    - Saves the from in the found.
    - Calls `observe?.(from)`.
    - Calls `manifest(from)` (A package's package.json, or nothing where it has none.).
    - Walks through each entry (`dependency` and `version`) in `Object.entries<unknown>(Object.assign({}, ...fields.map((fi…`:
      - Builds a temporary path alongside the destination.
      - If `String(version).startsWith("workspace:")` and `fs.existsSync(at)`, appends `{ directory: at, name: dependency }` to the pending.
- Transforms each item of `[...found]`.

*Source: [util.ts:1074–1089](../../../../packages/vibestack/src/util.ts#L1074-L1089)*

### `testNodePath(root)`

*Takes `root` (text); returns text.*

```mermaid
flowchart TD
    s1(["testNodePath"])
    s2["Set raw"]
    s1 --> s2
    s3{"the raw is missing or !/^(?:pnpm exec )?vit…?"}
    s2 --> s3
    s4["Return raw"]
    s3 -- "Yes" --> s4
    s5["localBin(vitest, root)"]
    s3 --> s5
    s6["packageLocation(vitest, root)"]
    s5 --> s6
    s7{"the bin is missing or the vitest is missing?"}
    s6 --> s7
    s8["Return raw"]
    s7 -- "Yes" --> s8
    s9["Joins [path.join(vitest, node_modules), path.…"]
    s7 --> s9
    s10{"the raw is not the prefix and the raw does …?"}
    s9 --> s10
    s11["Return raw"]
    s10 -- "Yes" --> s11
    s12["Set assignment"]
    s10 --> s12
    s13["Protected scope + error handlers"]
    s12 --> s13
    s14["Set value"]
    s13 --> s14
    s15["For value === prefix // value.startsWith(pref…"]
    s14 --> s15
    s16(["Return value"])
    s15 --> s16
```

- Sets the raw to process.env.NODE_PATH ?? ".
- Returns the raw if the raw is missing or `!/^(?:pnpm exec )?vitest run(?: [\w./:=@-]+)*$/.test(packageScripts(root).test ?? "")`.
- Calls `localBin("vitest", root)`.
- Calls `packageLocation("vitest", root)`.
- Returns the raw if the bin is missing or the vitest is missing.
- Joins `[path.join(vitest, "node_modules"), path.dirname(vitest), path.resolve(vitest, "../../../node_modules")]` with path.delimiter.
- Returns the raw if the raw is not the prefix and the raw does not start with prefix + path.delimiter.
- Sets the assignment to ``@SET "NODE_PATH=${prefix};%NODE_PATH%"`` when the process' platform is "win32", otherwise ``export N…`.
- Tries to returns the raw if `!fs.readFileSync(bin, "utf8").split(/\r?\n/).some((line) => line.trim() === assignment)`; if that fails, returns the raw.
- Sets the value to the raw.
- While the value is the prefix or `value.startsWith(prefix + path.delimite…`:
  - Updates the value to `value.slice(prefix.length + 1)`.
- Returns the value.

*Source: [util.ts:1091–1108](../../../../packages/vibestack/src/util.ts#L1091-L1108)*

### `nodeTestEnvironment(nodePath?)`

*Takes optional `nodePath`; returns text.*

Serializes `[ process.versions.node, process.platform, process.arch, pr…` to JSON.

*Source: [util.ts:1110–1116](../../../../packages/vibestack/src/util.ts#L1110-L1116)*

### `testInputs(root, mode?, read?, options?)`

A fingerprint of what a package's tests or its typecheck read: its files but `PROSE` and the simulations' traces, and the top of its gen/ (an owner's is mirrored from the root's), the fixtures nested under its test/, the workspace packages it depends on, the lock file and the fuzzing budget. Of a workspace package depended on, only what a dependent can load: not its spec/, Markdown outside fixtures/, tests, drivers, traces or counterexamples, nor the packages nested in it, nor its gen/ unless its scripts or its manifest reach into it, nor what git ignores unless it names it (`dependencyFiles`).

*Takes `root` (text), optional `mode` (`TestProfile`), optional `read` (`Inputs`), and optional `options` (`{ fresh?: boolean }`); returns optional text.*

Sets the environment to "" when the read is "types", otherwise whether `nodeTestEnvironment(read` is `"tests" ? testNodePath(root) :…`, then delegates to `packageInputs(root, mode, read, environment, options?.fresh)`.

*Source: [util.ts:1125–1128](../../../../packages/vibestack/src/util.ts#L1125-L1128)*

### `packageInputs(root, mode, read, environment, fresh?)`

*Takes `root` (text), `mode` (`TestProfile`), `read` (`Inputs`), `environment` (text), and optional `fresh` (yes/no flag); returns optional text.*

- When the read is "tests":
  - Calls `packageManager(root)` (The package manager a package declares, or whose lock file sits in it or a directory above it, up to the repository or workspace root.).
  - Calls `testEnvDigest(root, lock && path.dirname(lock))`.
  - Returns nothing (`undefined`) if the declared is missing.
  - If the declared exists, updates `environment += "\0" + declared`.
- Calls `currentCheckMemo()`.
- Sets the memo key to ``${path.resolve(root)}\0${mode}\0${read}\0${environment}`` when the memo exists and the fresh is missing, otherwise `undefi…`.
- If the memo key exists and `memo!.testInputs.has(memoKey)`, delegates to `memo!.testInputs.get(memoKey)`.
- Sets the needs evaluator to whether the read is "tests" or the read is "driver" and `packageRunsFormalTools(root, read` is `"d…`.
- Sets the evaluator to `evaluatorIdentity(root)` when the needs evaluator exists, otherwise nothing (`undefined`).
- Returns nothing (`undefined`) if the needs evaluator exists and the evaluator is missing.
- Calls `createHash("sha256").update(JSON.stringify(["tests-v8", read, process.versions.node, pr…`.
- Calls `hash.update(environment)`.
- Calls `packageManager(root)` (The package manager a package declares, or whose lock file sits in it or a directory above it, up to the repository or workspace root.).
- Sets the parent to whether the lock exists and `path.dirname(lock)`.
- When the parent exists and `path.resolve(root)` is not `path.resolve(parent)`:
  - Calls `hash.update(JSON.stringify(["workspace", fileDigestIfExists(path.join(parent, "vibestac…`.
  - When the read is "tests" and `packageScripts(parent).test` is `pnpm --filter ${manifest(root).name} test`:
    - Calls `packageInputs(parent, mode, read, environment, fresh)`.
    - Returns nothing (`undefined`) if the shared is missing.
    - Calls `hash.update(shared)`.
- Sets the external gen to `new Set<string>()`.
- Helper **`served(file)`** — Returns `!isTestFile(file) && ![DRIVERS, TRACES, COUNTEREXAMPLES].some((dir) => file.startsWith(`$…`.
- Helper **`update(from, file, checkGenImport)`:**
  - Builds a temporary path alongside the destination.
  - Helper **`hasGenImport(text)`** — Returns whether `/(?:import|export|from|require)[\s\S]{0,80}gen\//.test(text)` and `tsApi().preProcessFile(te…`.
  - Calls `statEntry(full, checkGenImport ? hasGenImport : undefined)`.
  - Throws an error (`ENOENT: no such file or directory, open '${full}'`) if the entry is missing.
  - Calls `hash.update(`${file}\0${entry.sha}\0`)`.
  - Walks through each name in the entry's external gen:
    - Resolves path from `path.dirname(full)` / `name`.
    - If the directory is not `path.resolve(from, "gen")`, adds the directory to the external gen.
  - Returns false if the check gen import is missing.
  - If the entry's gen import is missing, updates `entry.genImport = hasGenImport(fs.readFileSync(full, "utf8"))`.
  - Returns the entry's gen import.
- When the read is "tests":
  - Calls `workspaceTestFiles(root, parent)`.
  - Returns nothing (`undefined`) if the extra is missing.
  - When the parent exists:
    - Walks through each file in the extra:
      - Calls `hash.update(JSON.stringify(["workspace-test-input", file, fileDigest(path.join(parent, …`.
- Calls `workspacePackages(root)` (A package and the workspace packages it depends on by `fields`, and theirs, each once: by its real directory and the name it is depended on by.).
- Walks through each item in the workspaces:
  - Calls `hash.update(JSON.stringify(name))`.
  - Sets the own to name === "..
  - Sets the spec directory to `loadConfig(from).spec.dir`.
  - Calls `prosePattern(specDir)` (What no test reads: a spec's prose and its Quint copy, and the prose `spec init` and these tools keep for people and agents at a package's top.).
  - Sets the lock path to ``${specDir}/lock.json``.
  - Sets the reads to `{ tests: (file) => !prose.test(file) && file !== lockPath && !file.startsWith(`${SI…`.
  - Helper **`keep(file)`** — Returns whether `reads[read](file)` and `(own || (served(file) && !file.startsWith(`${specDir}/`) && !file.st…`.
  - Calls `manifest(from)` (A package's package.json, or nothing where it has none.).
  - When `[pkg.dependencies, pkg.devDependencies, pkg.optionalDependencies, pkg.peerDependencies].some((deps) => Object.values(deps ?? {}).some((vers…`:
    - If the memo key exists, saves the memo key in `memo!.testInputs`.
    - Returns nothing (`undefined`).
  - Sets the gen to whether the own exists or `/(?:^|["/.])gen\//.test(JSON.stringify([pkg.exports, pkg.main, pkg.module, p…`.
  - Walks through each file in `own ? packageFiles(from, keep, { fixtures: true }) : depend…`:
    - Sets the check gen to whether the gen is missing and `/\.(?:[cm]?[jt]sx?|vibex?)$/.test(file)`.
    - If `update(from, file, checkGen)`, updates the gen to true.
  - Sets the top to whether the gen exists and `fs.existsSync(path.join(from, "gen")) ? fs.readdirSync(path.join(from, "gen"…`.
  - Walks through each file in `top.filter(reads[read])`:
    - Calls `update(from, file, false)`.
- Walks through each directory in `[...externalGen].sort()`:
  - Calls `hash.update(JSON.stringify(["imported-gen", path.relative(root, dir)]))`.
  - When `fs.existsSync(dir)`:
    - Walks through each file in `fs.readdirSync(dir, { withFileTypes: true }).filter((e) => …`:
      - Calls `hash.update(JSON.stringify([file, fileDigest(path.join(dir, file))]))`.
- If the lock exists, calls `hash.update(lockSliceDigest(lock, workspaces.map((w) => w.directory)))`.
- Calls `hash.digest("hex")`.
- If the memo key exists, saves the memo key in `memo!.testInputs`.
- Returns the result.

*Source: [util.ts:1130–1218](../../../../packages/vibestack/src/util.ts#L1130-L1218)*

### `testReceipt(root, mode?)`

A successful complete Node test run, also restored by the Turbo test task.

*Takes `root` (text) and optional `mode` (`TestProfile`).*

Builds a temporary path alongside the destination.

*Source: [util.ts:1221](../../../../packages/vibestack/src/util.ts#L1221)*

### `testShardReceipt(root, mode, index, count)`

A successful sharded Node test run receipt for shard `index` of `count`.

*Takes `root` (text), `mode` (`TestProfile`), `index` (number), and `count` (number).*

Builds a temporary path alongside the destination.

*Source: [util.ts:1224–1225](../../../../packages/vibestack/src/util.ts#L1224-L1225)*

### `hasCompleteTestReceipt(root, mode, fingerprint)`

True when either an unsharded test receipt or a complete 1..count set of sharded receipts matches `fingerprint`.

*Takes `root` (text), `mode` (`TestProfile`), and `fingerprint` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["hasCompleteTestReceipt"])
    s2["Protected scope + error handlers"]
    s1 --> s2
    s3["Builds path from root / .cache"]
    s2 --> s3
    s4["Set files"]
    s3 --> s4
    s5["Protected scope + error handlers"]
    s4 --> s5
    s6["Set prefix"]
    s5 --> s6
    s7["Set shard pattern"]
    s6 --> s7
    s8["Set matched by count"]
    s7 --> s8
    s9["For each file in files"]
    s8 --> s9
    s10(["Return false"])
    s9 --> s10
```

- Tries the following:
  - Parses `fs.readFileSync(testReceipt(root, mode), "utf8")` as JSON.
  - Returns true if the data's fingerprint is the fingerprint and the data's shard is missing.
  On failure: handles it with ``.
- Builds a temporary path alongside the destination.
- Sets the files to nothing (`undefined`).
- Tries to updates the files to `fs.readdirSync(cacheDir)`; if that fails, returns false.
- Sets the prefix to ``test-result-${mode}-shard-``.
- Sets the shard pattern to `new RegExp(`^${escapeRegex(prefix)}(\\d+)-of-(\\d+)\\.json$`)`.
- Sets the matched by count to `new Map<number, Set<number>>()`.
- Walks through each file in the files:
  - Calls `shardPattern.exec(file)`.
  - When `m` exists:
    - Parses `m[1]` as a number.
    - Parses `m[2]` as a number.
    - When the index is an integer or the count is not an integer or the count is below 1 or the index is below 1 or the index exceeds the count:
      - Tries the following:
        - Parses `fs.readFileSync(path.join(cacheDir, file), "utf8")` as JSON.
        - If the data's fingerprint is not the fingerprint or the data's shard index is not the index or the data's shard count is not the count, skips to the next iteration.
        - Looks up the count in the matched by count.
        - When the seen is missing:
          - Updates the seen to `new Set()`.
          - Saves the count in the matched by count.
        - Adds the index to the seen.
        - Returns true if the seen's size is the count.
        On failure: handles it with ``.
- Returns false.

*Source: [util.ts:1228–1258](../../../../packages/vibestack/src/util.ts#L1228-L1258)*

### `typecheckReceipt(root, compiler?)`

A successful typecheck receipt written by a standalone typecheck task (e.g. Turbo `typecheck`).

*Takes `root` (text) and optional `compiler` ("vibelang" or "tsc").*

Builds a temporary path alongside the destination.

*Source: [util.ts:1261–1262](../../../../packages/vibestack/src/util.ts#L1261-L1262)*

### `writeTypecheckReceipt(root, compiler?, readFiles?)`

*Takes `root` (text), optional `compiler` ("vibelang" or "tsc"), and optional `readFiles` (list of text); returns yes/no flag.*

- Calls `testInputs(root, "normal", "types")` (A fingerprint of what a package's tests or its typecheck read: its files but `PROSE` and the simulations' traces, and the top of its gen/ (an owner's is mirrored from the root's), the fixtures nested under its test/, the workspace packages it depends on, the lock file and the fuzzing budget. Of a workspace package depended on, only what a dependent can load: not its spec/, Markdown outside fixtures/, tests, drivers, traces or counterexamples, nor the packages nested in it, nor its gen/ unless its scripts or its manifest reach into it, nor what git ignores unless it names it (`dependencyFiles`).).
- Returns false if the inputs is missing.
- Calls `configuredSnapshot(root)` (What a package's tsconfig.json names: itself, the configurations it extends and the files it includes, VibeLang's among them, plus the paths whose stat stamps guard skipping `tsconfig` parsing on warm checks.).
- Transforms each item of the snapshot's files.
- Transforms each item of the read files.
- Calls `writeWhole(typecheckReceipt(root, compiler), JSON.stringify({ format: "typecheck-receip…`.
- Returns true.

*Source: [util.ts:1264–1279](../../../../packages/vibestack/src/util.ts#L1264-L1279)*

### `readValidTypecheckReceipt(root, compiler, inputs)`

*Takes `root` (text), `compiler` ("vibelang" or "tsc"), and `inputs` (text); returns optional `{ safeSkip: boolean; configuredFiles: string[]; }`.*

- Tries the following:
  - Parses `fs.readFileSync(typecheckReceipt(root, compiler), "utf8")` as JSON.
  - Returns nothing (`undefined`) if the raw's format is not "typecheck-receipt-v1" or the raw's compiler is not the compiler or the raw's fingerprint is not the inputs or the raw's configured is not an array.
  - Sets the saved to an empty list.
  - Walks through each item in the raw's configured:
    - Returns nothing (`undefined`) if the item is not an array or its length is not 2 or `typeof item[0]` is not "string" or `typeof item[1]` is not "string".
    - Appends `[item[0], item[1]]` to the saved.
  - When the raw's read is present:
    - Returns nothing (`undefined`) if the raw's read is not an array.
    - Walks through each item in the raw's read:
      - Returns nothing (`undefined`) if the item is not an array or its length is not 2 or `typeof item[0]` is not "string" or `typeof item[1]` is not "string".
      - Returns nothing (`undefined`) if `fileDigestIfExists(path.join(root, item[0]))` is not `item[1]`.
  - Calls `configuredSnapshot(root)` (What a package's tsconfig.json names: itself, the configurations it extends and the files it includes, VibeLang's among them, plus the paths whose stat stamps guard skipping `tsconfig` parsing on warm checks.).
  - Transforms each item of the snapshot's files.
  - Returns nothing (`undefined`) if the saved's length is not the current's length.
  - For let i = 0; i < saved.length; i++:
    - Returns nothing (`undefined`) if `saved[i]![0] !== current[i]![0]` or `saved[i]![1] !== current[i]![1]`.
  - Returns an object containing `safeSkip` and `configuredFiles`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [util.ts:1281–1320](../../../../packages/vibestack/src/util.ts#L1281-L1320)*

### `withSpecDir(specDir, run)`

*Takes `specDir` (text) and `run` (function returning `T`); returns `T`.*

Delegates to `specDirContext.run(specDir, run)`.

*Source: [util.ts:1323](../../../../packages/vibestack/src/util.ts#L1323)*

### `citationMatcher(specDir)`

*Takes `specDir` (text); returns `{ prefix: RegExp; test: RegExp; }`.*

- Looks up the spec directory in the citation matchers.
- When the entry is missing:
  - Sets the source to whether ``(?<![\\w/.-])(${escapeRegex(specDir)}\\/${CITED_SPEC_PATH}), "``.
  - Updates the entry to an object containing `prefix` and `test`.
  - Saves the spec directory in the citation matchers.
- Returns the entry.

*Source: [util.ts:1328–1336](../../../../packages/vibestack/src/util.ts#L1328-L1336)*

### `ActiveCitationRegExp.test(input)`

*Takes `input` (text); returns yes/no flag.*

Delegates to `citationMatcher(specDirContext.getStore() ?? "spec").test.test(input)`.

*Source: [util.ts:1342–1344](../../../../packages/vibestack/src/util.ts#L1342-L1344)*

### `HAS_CITATION`

Where code cites a story or rule (AGENTS.md, "Tests").

*Returns `RegExp`.*

Sets the has citation (`HAS_CITATION`) to `new ActiveCitationRegExp()`.

*Source: [util.ts:1348](../../../../packages/vibestack/src/util.ts#L1348)*

### `citationHeading(row, targets?)`

*Takes `row` (`Citation`) and optional `targets` (`Pick<ReadonlySet<string>, "has">`); returns text.*

Returns whether `row.literalHeading` and `(!targets || targets.has(row.spec + "\0" + row.literalHeading)) ? r…`.

*Source: [util.ts:1351–1352](../../../../packages/vibestack/src/util.ts#L1351-L1352)*

### `citationKey(row)`

*Takes `row` (`Citation`); returns text.*

Returns `row.spec + "\0" + citationHeading(row)`.

*Source: [util.ts:1353](../../../../packages/vibestack/src/util.ts#L1353)*

### `scriptCitationRanges(file, text, script?)`

*Takes `file` (text), `text` (text), and optional `script` (`ScriptRegistration`); returns list of `CitationRange`.*

```mermaid
flowchart TD
    s1(["scriptCitationRanges"])
    s2["Set tokens"]
    s1 --> s2
    s3{"the tokens is missing?"}
    s2 --> s3
    s4["Return []"]
    s3 -- "Yes" --> s4
    s5["Set titles"]
    s3 --> s5
    s6{"the script exists or the file is a test file?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8["Set ranges"]
    s6 --> s8
    s9["Set last"]
    s8 --> s9
    s10["For each [index, token] in tokens.entries()"]
    s9 --> s10
    s11{"the last is below the text's length?"}
    s10 --> s11
    s12["Appends [last, text.length] to ranges"]
    s11 -- "Yes" --> s12
    s13(["Return ranges"])
    s11 --> s13
```

- Sets the tokens to `script?.tokens` (falling back to `tokenize(text, file)`).
- Returns an empty list if the tokens is missing.
- Sets the titles to `new Set<number>()`.
- When the script exists or the file is a test file:
  - Walks through each item in `script?.blocks ?? scriptTests(tokens).blocks`:
    - If `/^['"\x60]/.test(tokens[open + 1]?.text ?? "")`, adds `open + 1` to the titles.
- Sets the ranges to an empty list.
- Sets the last to 0.
- Walks through each entry (`index` and `token`) in `tokens.entries()`:
  - If the token's start exceeds the last, appends `[last, token.start]` to the ranges.
  - If the titles already contains the index, appends `[token.start, token.start + token.text.length, true]` to the ranges.
  - Updates the last to `token.start + token.text.length`.
- If the last is below the text's length, appends `[last, text.length]` to the ranges.
- Returns the ranges.

*Source: [util.ts:1355–1373](../../../../packages/vibestack/src/util.ts#L1355-L1373)*

### `unescapeTitle(raw)`

*Takes `raw` (text); returns `{ text: string; offset: (index: number, edge: "start" | "end") => number; }`.*

- Calls `tsApi()` (Load TypeScript lazily so commands that never touch it skip its startup cost.).
- Calls `ts.createScanner(ts.ScriptTarget.Latest, true)`.
- Sets the shifts to an empty list.
- Sets the width to 0.
- Calls `raw.replace(/\\(?:u\{[\da-fA-F]+\}|u[\da-fA-F]{4}|x[\da-fA-F]{2}|\r\n|[\s\S])/g, (escap…`.
- Helper **`offset(index, edge)`** — Calls `shifts.findLast(({ at, continuation }) => at < index || at === index && (!continuation …`, then returns `index + (shift?.width ?? 0)`.
- Returns `text` and `offset`.

*Source: [util.ts:1375–1393](../../../../packages/vibestack/src/util.ts#L1375-L1393)*

### `jvmSource(text)`

*Takes `text` (text); returns `{ comments: CitationRange[]; code: string; }`.*

Sets the comments to an empty list, calls `text.replace(/"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\/[^\n]*|\/\*[\s…`, and returns `comments` and `code`.

*Source: [util.ts:1395–1402](../../../../packages/vibestack/src/util.ts#L1395-L1402)*

### `citationMatches(file, text, specDir, includeDocs, script?)`

*Takes `file` (text), `text` (text), `specDir` (text), `includeDocs` (yes/no flag), and optional `script` (`ScriptRegistration`); returns list of `{ start: number; end: number; citation: Citation; }`.*

```mermaid
flowchart TD
    s1(["citationMatches"])
    s2["Set found"]
    s1 --> s2
    s3{"!text.includes(specDir + /)?"}
    s2 --> s3
    s4["Return found"]
    s3 -- "Yes" --> s4
    s5["Set ranges"]
    s3 --> s5
    s6{"the file ends with .rs?"}
    s5 --> s6
    s7["ranges = rustLex(text).comments"]
    s6 -- "Yes" --> s7
    s8["Set pattern"]
    s6 --> s8
    s9["Set line"]
    s8 --> s9
    s10["Set position"]
    s9 --> s10
    s11["For each [from, to, title] in ranges"]
    s10 --> s11
    s12(["Return found"])
    s11 --> s12
```

- Sets the found to an empty list.
- Returns the found if `!text.includes(specDir + "/")`.
- Sets the ranges to nothing (`undefined`).
- When the file ends with ".rs":
  - Updates the ranges to `rustLex(text).comments`.
- Otherwise:
  - When `/\.(?:java|kt)$/.test(file)`:
    - Updates the ranges to `jvmSource(text).comments`.
  - Otherwise:
    - When the file ends with ".py":
      - Calls `scanPythonLines(text.split("\n"))`.
      - Updates the ranges to `includeDocs ? [...comments, ...docstrings].sort(([a], [b]) …`.
    - Otherwise:
      - When `/\.(?:[cm]?[jt]sx?|vibex?)$/i.test(file)`:
        - Updates the ranges to `scriptCitationRanges(file, text, script)`.
      - Otherwise:
        - Updates the ranges to `[[0, text.length]]`.
- Sets the pattern to `citationMatcher(specDir).prefix`.
- Sets the line to 1.
- Sets the position to 0.
- Walks through each entry (`from`, `to`, and `title`) in the ranges:
  - Calls `text.slice(from, to)`.
  - When `part.includes(specDir + "/")`:
    - Sets the decoded to `unescapeTitle(part)` when the title exists and `part.includes("\\")`, otherwise nothing (`undefined`).
    - Walks through each row in `(decoded?.text ?? part).matchAll(/[^\n]+/g)`:
      - Sets the prefixes to `[...row[0].matchAll(pattern)]`.
      - Walks through each entry (`i` and `match`) in `prefixes.entries()`:
        - Sets the offset to `match.index + match[0].length`.
        - Calls `quotedHeading.exec(row[0].slice(offset, prefixes[i + 1]?.index))`.
        - When the quoted exists:
          - Sets the index to `row.index + match.index`.
          - Sets the limit to `row.index + offset + quoted[0].length`.
          - Sets the start to `from + (decoded?.offset(index, "start") ?? index)`.
          - Sets the end to `from + (decoded?.offset(limit, "end") ?? limit)`.
          - While the position is below the start:
            - If `text[pos++]` is "\n", increments the line.
          - Sets the literal heading to `quoted[1]`.
          - Calls `literalHeading.replace(/\\(["\\])/g, "$1")`.
          - Appends an object containing `start`, `citation`, `at`, and `spec` to the found.
- Returns the found.

*Source: [util.ts:1404–1440](../../../../packages/vibestack/src/util.ts#L1404-L1440)*

### `fileCitationSpans(file, text, specDir, script?)`

*Takes `file` (text), `text` (text), `specDir` (text), and optional `script` (`ScriptRegistration`); returns list of `{ start: number; end: number; citation: Citation; }`.*

Delegates to `citationMatches(file, text, specDir, false, script)`.

*Source: [util.ts:1442–1444](../../../../packages/vibestack/src/util.ts#L1442-L1444)*

### `fileCitations(file, text, specDir?)`

*Takes `file` (text), `text` (text), and optional `specDir`; returns list of `Citation`.*

Transforms each item of `citationMatches(file, text, specDir, true)`.

*Source: [util.ts:1446–1448](../../../../packages/vibestack/src/util.ts#L1446-L1448)*

### `cachedFileCitations(displayFile, absFile, specDir?)`

*Takes `displayFile` (text), `absFile` (text), and optional `specDir`; returns list of `Citation`.*

```mermaid
flowchart TD
    s1(["cachedFileCitations"])
    s2["fs.statSync(absFile, { bigint: true, throwIfN…"]
    s1 --> s2
    s3{"the stat is missing?"}
    s2 --> s3
    s4["Return []"]
    s3 -- "Yes" --> s4
    s5["heldStamp(stat)"]
    s3 --> s5
    s6["Set cache key"]
    s5 --> s6
    s7["citationsCache.get(cacheKey)"]
    s6 --> s7
    s8{"the cached exists and the cached's stamp is…?"}
    s7 --> s8
    s9["putBounded(citationsCache, CITATIONS_CACHE_…"]
    s8 -- "Yes" --> s9
    s10["readFileWithDigest(absFile)"]
    s8 --> s10
    s11["fileCitations(displayFile, text, specDir)"]
    s10 --> s11
    s12{"the at is present?"}
    s11 --> s12
    s13["putBounded(citationsCache, CITATIONS_CACHE_…"]
    s12 -- "Yes" --> s13
    s14(["Return items"])
    s12 --> s14
```

- Calls `fs.statSync(absFile, { bigint: true, throwIfNoEntry: false })`.
- Returns an empty list if the stat is missing.
- Calls `heldStamp(stat)` (A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.).
- Sets the cache key to ``${absFile}\0${specDir}\0${displayFile}``.
- Looks up the cache key in the citations cache.
- When the cached exists and the cached's stamp is the at:
  - Calls `putBounded(citationsCache, CITATIONS_CACHE_LIMIT, cacheKey, cached)`.
  - Returns the cached's items.
- Calls `readFileWithDigest(absFile)` (A file's text and the SHA-256 hex digest of the same bytes, the digest remembered while its `heldStamp` holds.).
- Calls `fileCitations(displayFile, text, specDir)`.
- If the at is present, calls `putBounded(citationsCache, CITATIONS_CACHE_LIMIT, cacheKey, { stamp: at, items })`.
- Returns the items.

*Source: [util.ts:1449–1463](../../../../packages/vibestack/src/util.ts#L1449-L1463)*

### `citations(root, dirs?)`

Every citation in the code of `dirs`, which are `codeDirs` (all of them unless given): an owner cites as the root does.

*Takes `root` (text) and optional `dirs` (list of text); returns list of `Citation`.*

Sets the spec directory to `loadConfig(root).spec.dir`, then delegates to `dirs.flatMap((dir) => packageCode(path.join(root, dir)) .flatMap((f) => cachedFileCitat…`.

*Source: [util.ts:1466–1470](../../../../packages/vibestack/src/util.ts#L1466-L1470)*

### `citationTargets(specs)`

*Takes `specs` (`Pick<Spec, "file"` or `"stories"` or list of `"rules">`); returns map from text to list of text.*

```mermaid
flowchart TD
    s1(["citationTargets"])
    s2["Set valid"]
    s1 --> s2
    s3["Set add(spec, title, key)"]
    s2 --> s3
    s4["For each s in specs"]
    s3 --> s4
    s5(["Return valid"])
    s4 --> s5
```

- Sets the valid to `new Map<string, string[]>()`.
- Helper **`add(spec, title, key)`:**
  - Sets the target to `spec + "\0" + title`.
  - Sets the keys to `valid.get(target)` (falling back to an empty list).
  - Appends the key to the keys.
  - Saves the target in the valid.
- Walks through each `s` in the specs:
  - Walks through each `t` in its stories:
    - Calls `add(s.file, t.title, t.title)`.
  - Walks through each `r` in its rules:
    - Calls `add(s.file, heading(r), r.key)`.
    - Calls `add(s.file, r.key, r.key)`.
- Returns the valid.

*Source: [util.ts:1472–1488](../../../../packages/vibestack/src/util.ts#L1472-L1488)*

### `missingCitations(specs, found)`

*Takes `specs` (list of `Spec`) and `found` (list of `Citation`); returns list of text.*

```mermaid
flowchart TD
    s1(["missingCitations"])
    s2["citationTargets(specs)"]
    s1 --> s2
    s3["Set issues"]
    s2 --> s3
    s4["For each c in found"]
    s3 --> s4
    s5(["Return issues"])
    s4 --> s5
```

- Calls `citationTargets(specs)`.
- Sets the issues to an empty list.
- Walks through each `c` in the found:
  - Calls `citationHeading(c, valid)`.
  - Looks up `c.spec + "\0" + title` in the valid.
  - Sets the citation to c.at + " " + c.spec + ', "' + title + '".
  - When the keys is missing:
    - Appends the citation to the issues.
  - Otherwise:
    - If the keys' length exceeds 1, appends `citation + " is ambiguous. Cite the full heading " + keys.m…` to the issues.
- Returns the issues.

*Source: [util.ts:1490–1501](../../../../packages/vibestack/src/util.ts#L1490-L1501)*

### `danglingCitations(root, specs, dir?)`

Every citation in a package's code whose heading is no story or rule of that spec, as `file:line  citation`.

*Takes `root` (text), `specs` (list of `Spec`), and optional `dir` (text); returns list of text.*

Delegates to `missingCitations(specs, citations(root, [dir]))`.

*Source: [util.ts:1503](../../../../packages/vibestack/src/util.ts#L1503)*

### `UNREAD`

A directory no stage reads in a package: build output, dependencies, saved explorations and hidden directories.

*Returns `RegExp`.*

Sets the unread (`UNREAD`) to `/^(node_modules|dist|build|out|coverage|storybook-static|__traces__|__screenshots__…`.

*Source: [util.ts:1506](../../../../packages/vibestack/src/util.ts#L1506)*

### `packageFiles(root, keep, dir?, fixtures?, enters?, onSymlink?)`

A package's files under `dir` that `keep` accepts, as paths from it: not gen/, build output, dependencies, hidden directories (such as `.cache/`), `.DS_Store` or the worktree registry, nor the packages nested in it, which are checked on their own, except, with `fixtures`, those under a test/ directory, which its tests read; and in no directory `enters` refuses.

*Accepts props `root` (text), `keep` (function returning yes/no flag), optional `dir` (text), optional `fixtures` (yes/no flag), optional `enters` (function returning yes/no flag), and optional `onSymlink` (function returning nothing); returns list of text.*

```mermaid
flowchart TD
    s1(["packageFiles"])
    s2["Set out"]
    s1 --> s2
    s3["Set declared owners"]
    s2 --> s3
    s4["Set spec directory"]
    s3 --> s4
    s5{"fs.existsSync(path.join(root, vibestack.jso…?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["cargoWorkspaceMemberDirs(root)"]
    s5 --> s7
    s8["Set walk(current)"]
    s7 --> s8
    s9["walk(dir)"]
    s8 --> s9
    s10["Sorts out"]
    s9 --> s10
```

- Sets the out to an empty list.
- Sets the declared owners to nothing (`undefined`).
- Sets the spec directory to "spec".
- When `fs.existsSync(path.join(root, "vibestack.json"))` or `fs.existsSync(path.join(root, "package.json"))`:
  - Tries the following:
    - Calls `loadConfig(root)`.
    - Updates the spec directory to the config's spec directory.
    - Filters `Object.values(cfg.spec.owners)` to items `Boolean`.
    - If `owners.length`, updates the declared owners to `new Set(owners)`.
    On failure: handles it with ``.
- Calls `cargoWorkspaceMemberDirs(root)`.
- Helper **`walk(current)`:**
  - Walks through each `e` in `fs.readdirSync(path.join(root, current), { withFileTypes: t…`:
    - Sets the direction to ``${current}/${e.name}`` when the current exists, otherwise its name.
    - When `!(e.name === ".git" || e.name === ".DS_Store" || e.name.startsWith(REGISTRY))`:
      - When `e.isFile()`:
        - If `keep(rel)`, appends the direction to the out.
        - Skips to the next iteration.
      - If `e.isSymbolicLink()` and `!UNREAD.test(e.name)` or its name starts with ".env", calls `onSymlink?.(rel)`.
      - When `e.isDirectory()` or `UNREAD.test(e.name)`:
        - When the direction is not "gen":
          - Calls `Boolean(declaredOwners?.has(rel))`.
          - Sets the is cargo member to whether the cargo members already contains the direction and the is declared is missing and `!fs.existsSync(path.join(root, rel, specDir…`.
          - Sets the nested to `isDeclared || (!isCargoMember && OWNER_MANIFEST_FILES.some((file) => fs.existsSync(…`.
          - Sets the skip to whether the nested exists and its name is "gen" or the fixtures is missing or `!/(?:^|\/)test\//.test(rel)`.
          - If the skip is missing and `enters(rel)`, calls `walk(rel)`.
- Calls `walk(dir)`.
- Sorts `out`.

*Source: [util.ts:1513–1547](../../../../packages/vibestack/src/util.ts#L1513-L1547)*

### `CODE_EXT`

*Returns `RegExp`.*

Sets the code ext (`CODE_EXT`) to `/\.(?:[cm]?[jt]sx?|vibex?|rs|py|sol|swift|kt|java)$/`.

*Source: [util.ts:1548](../../../../packages/vibestack/src/util.ts#L1548)*

### `isCodeFile(file)`

*Takes `file` (text); returns yes/no flag.*

Returns whether `CODE_EXT.test(file)` and `!SIDECAR.test(file)` and `!/(?:^|\/)generated\/stories\//.test(file)`.

*Source: [util.ts:1549](../../../../packages/vibestack/src/util.ts#L1549)*

### `packageCode(root)`

*Takes `root` (text); returns list of text.*

Joins `path.relative(fs.realpathSync.native(root), import.meta.dirname).split(path.sep)` with "/", then delegates to `packageFiles(root, isCodeFile, { enters: (dir) => dir !== tools })` (A package's files under `dir` that `keep` accepts, as paths from it: not gen/, build output, dependencies, hidden directories (such as `.cache/`), `.DS_Store` or the worktree registry, nor the packages nested in it, which are checked on their own, except, with `fixtures`, those under a test/ directory, which its tests read; and in no directory `enters` refuses.).

*Source: [util.ts:1550–1553](../../../../packages/vibestack/src/util.ts#L1550-L1553)*

### `findGitTopLevel(root)`

*Takes `root` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["findGitTopLevel"])
    s2["Set directory"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4["For ; ;"]
    s3 --> s4
```

- Sets the directory to nothing (`undefined`).
- Tries to updates the directory to `fs.realpathSync(path.resolve(root))`; if that fails, updates the directory to `path.resolve(root)`.
- For ; ; :
  - Returns the directory if `fs.lstatSync(path.join(dir, ".git"), { throwIfNoEntry: false })`.
  - Gets the parent directory of `dir`.
  - Returns nothing (`undefined`) if the parent is the directory.
  - Updates the directory to the parent.

*Source: [util.ts:1555–1564](../../../../packages/vibestack/src/util.ts#L1555-L1564)*

### `gitIgnored(root)`

What git ignores and does not track in a package, as paths from it, a directory's ending in "/": nothing outside a repository.

*Takes `root` (text); returns set of text.*

```mermaid
flowchart TD
    s1(["gitIgnored"])
    s2["currentCheckMemo()"]
    s1 --> s2
    s3["Resolves path from root"]
    s2 --> s3
    s4{"the memo exists?"}
    s3 --> s4
    s5["memo.gitIgnored.get(resolved)"]
    s4 -- "Yes" --> s5
    s6["findGitTopLevel(resolved)"]
    s4 --> s6
    s7{"the git top is missing?"}
    s6 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9{"the memo exists?"}
    s7 --> s9
    s10["Handle branch"]
    s9 -- "Yes" --> s10
    s11["spawnSync(git, [ls-files, -z, --others, --ign…"]
    s9 --> s11
    s12["Set ignored"]
    s11 --> s12
    s13["Stores resolved → ignored in memo?.gitIgnored"]
    s12 --> s13
    s14(["Return ignored"])
    s13 --> s14
```

- Calls `currentCheckMemo()`.
- Resolves path from `root`.
- When the memo exists:
  - Calls `memo.gitIgnored.get(resolved)`.
  - Returns the cached if the cached exists.
- Calls `findGitTopLevel(resolved)`.
- When the git top is missing:
  - Sets the empty to `new Set<string>()`.
  - Saves the resolved in the memo's git ignored.
  - Returns the empty.
- When the memo exists:
  - Sets the real root to nothing (`undefined`).
  - Tries to updates the real root to `fs.realpathSync(resolved)`; if that fails, updates the real root to the resolved.
  - Joins `path.relative(gitTop, realRoot).split(path.sep)` with "/".
  - Calls `memo.gitRepoIgnored.get(gitTop)`.
  - When the repository map is missing:
    - Calls `spawnSync("git", ["ls-files", "-z", "--others", "--ignored", "--exclude-standard", "--d…`.
    - Sets the entries to `listed.status === 0 ? listed.stdout.split("\0").filter((entry) => entry && entry !=…`.
    - Updates the repository map to `new Map([["", entries]])`.
    - Saves the git top in the memo's git repository ignored.
  - Looks up "" in the repository map.
  - When the direction is missing:
    - Sets the result to `new Set(allEntries)`.
    - Saves the resolved in the memo's git ignored.
    - Returns the result.
  - Sets the prefix to ``${rel}/``.
  - Checks whether any item in the all entries satisfies the entry ends with "/" and `(prefix` is `entry || pref…`.
  - When the ancestor collapsed is missing:
    - Sets the scoped to `new Set<string>()`.
    - Walks through each entry in the all entries:
      - If the entry starts with prefix, calls `scoped.add(entry.slice(prefix.length))`.
    - Saves the resolved in the memo's git ignored.
    - Returns the scoped.
- Calls `spawnSync("git", ["ls-files", "-z", "--others", "--ignored", "--exclude-standard", "--d…`.
- Sets the ignored to `new Set(listed.status === 0 ? listed.stdout.split("\0").filter((entry) => entry && …`.
- Saves the resolved in the memo's git ignored.
- Returns the ignored.

*Source: [util.ts:1567–1612](../../../../packages/vibestack/src/util.ts#L1567-L1612)*

### `NAMES_PATHS`

A file that may name what else is loaded: a script, a style sheet, a page or a configuration.

*Returns `RegExp`.*

Sets the names paths (`NAMES_PATHS`) to `/\.(?:[cm]?[jt]sx?|vibex?|css|html?|json)$/`.

*Source: [util.ts:1615](../../../../packages/vibestack/src/util.ts#L1615)*

### `stem(name)`

A name as code may write it, without what follows its first dot: `made` for `made.ts`, `made.js` or `made.d.ts`.

*Takes `name` (text); returns text.*

Delegates to `name.replace(/(?<=.)\..*$/, "")`.

*Source: [util.ts:1619](../../../../packages/vibestack/src/util.ts#L1619)*

### `namesIn(file)`

The names a file writes, remembered while it holds the bytes they were read from.

*Takes `file` (text); returns `Names`.*

```mermaid
flowchart TD
    s1(["namesIn"])
    s2["fs.statSync(file, { bigint: true, throwIfNoEn…"]
    s1 --> s2
    s3["Set at"]
    s2 --> s3
    s4{"the at is present?"}
    s3 --> s4
    s5["namesCache.get(file)"]
    s4 -- "Yes" --> s5
    s6["readFileWithDigest(file)"]
    s4 --> s6
    s7["extractNamesFromText(text)"]
    s6 --> s7
    s8{"the at is present?"}
    s7 --> s8
    s9["putBounded(namesCache, NAMES_CACHE_LIMIT, f…"]
    s8 -- "Yes" --> s9
    s10(["Return names"])
    s8 --> s10
```

- Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`.
- Sets the at to `heldStamp(stat)` when the stat exists, otherwise nothing (`undefined`).
- When the at is present:
  - Looks up the file in the names cache.
  - When the cached exists and the cached's stamp is the at:
    - Calls `putBounded(namesCache, NAMES_CACHE_LIMIT, file, cached)`.
    - Returns the cached's names.
- Calls `readFileWithDigest(file)` (A file's text and the SHA-256 hex digest of the same bytes, the digest remembered while its `heldStamp` holds.).
- Calls `extractNamesFromText(text)`.
- If the at is present, calls `putBounded(namesCache, NAMES_CACHE_LIMIT, file, { stamp: at, names })`.
- Returns the names.

*Source: [util.ts:1624–1638](../../../../packages/vibestack/src/util.ts#L1624-L1638)*

### `dependencyFiles(root, keep)`

Of a workspace package depended on, the files `keep` accepts (`packageFiles`) that a dependent can reach: those git tracks or does not ignore, and each it ignores whose outermost ignored file or directory its manifest, or a file reached, names anywhere as a word, with any suffix: `./made.js` names an ignored `made.ts`, and an export of `./generated/tokens.css`, a template `${dir}/generated/${name}.json` or `gen*` names all of `generated/`. A pattern such as `**\/*.json` names nothing, so captures and build output that the package never names stay out, and an ignored directory is listed only once it is named.

*Takes `root` (text) and `keep` (function returning yes/no flag); returns list of text.*

```mermaid
flowchart TD
    s1(["dependencyFiles"])
    s2["gitIgnored(root)"]
    s1 --> s2
    s3["Set unnamed"]
    s2 --> s3
    s4["Set enters(dir)"]
    s3 --> s4
    s5["Set reached"]
    s4 --> s5
    s6["For each file in packageFiles(root, keep, { e…"]
    s5 --> s6
    s7{"the unnamed's size is missing?"}
    s6 --> s7
    s8["Return [...reached]"]
    s7 -- "Yes" --> s8
    s9["Set stems"]
    s7 --> s9
    s10["Set prefixes"]
    s9 --> s10
    s11["Set scan(file)"]
    s10 --> s11
    s12["For each file in new Set([package.json, ...re…"]
    s11 --> s12
    s13["For let found = true; found;"]
    s12 --> s13
    s14["Sorts [...reached]"]
    s13 --> s14
```

- Calls `gitIgnored(root)` (What git ignores and does not track in a package, as paths from it, a directory's ending in "/": nothing outside a repository.).
- Sets the unnamed to `new Map<string, () => string[]>()`.
- Helper **`enters(dir)`:**
  - Returns true if the ignored does not contain ``${dir}/``.
  - Saves the directory in the unnamed.
  - Returns false.
- Sets the reached to `new Set<string>()`.
- Walks through each file in `packageFiles(root, keep, { enters })`:
  - When the ignored already contains the file:
    - Saves the file in the unnamed.
  - Otherwise:
    - Adds the file to the reached.
- Returns `[...reached]` if the unnamed's size is missing.
- Sets the stems to `new Set<string>()`.
- Sets the prefixes to `new Set<string>()`.
- Helper **`scan(file)`:**
  - Calls `namesIn(path.join(root, file))` (The names a file writes, remembered while it holds the bytes they were read from.).
  - Walks through each name in the names' stems:
    - Adds the name to the stems.
  - Walks through each prefix in the names' prefixes:
    - Adds the prefix to the prefixes.
- Walks through each file in `new Set(["package.json", ...reached])`:
  - If `NAMES_PATHS.test(file)` and `fs.existsSync(path.join(root, file))`, calls `scan(file)`.
- For let found = true; found; :
  - Updates the found to false.
  - Walks through each entry (`entry` and `under`) in the unnamed:
    - Calls `path.posix.basename(entry)`.
    - When `stems.has(stem(name))` and `![...prefixes].some((prefix) => name.startsWith(prefix))`:
      - Removes the entry from the unnamed.
      - Updates the found to true.
      - Walks through each file in `under()`:
        - Adds the file to the reached.
        - If `NAMES_PATHS.test(file)`, calls `scan(file)`.
- Sorts `[...reached]`.

*Source: [util.ts:1648–1684](../../../../packages/vibestack/src/util.ts#L1648-L1684)*

### `isTestFile(file)`

A test of a package across supported targets, excluding conformance drivers.

*Takes `file` (text); returns yes/no flag.*

Returns `!/(?:^|\/)generated\/stories\//.test(file) && TEST_FILE_PATTERNS.some((pattern) => patter…`.

*Source: [util.ts:1698](../../../../packages/vibestack/src/util.ts#L1698)*

### `TRACES`

Where a package keeps its drivers, the traces they replay and the counterexamples the simulator found (SPEC.md, "Conformance").

*Returns `"test/traces"`.*

Sets the traces (`TRACES`) to "test/traces".

*Source: [util.ts:1701](../../../../packages/vibestack/src/util.ts#L1701)*

### `DRIVERS`

Where a package keeps its drivers, the traces they replay and the counterexamples the simulator found (SPEC.md, "Conformance").

*Returns `"test/drivers"`.*

Sets the drivers (`DRIVERS`) to "test/drivers".

*Source: [util.ts:1701](../../../../packages/vibestack/src/util.ts#L1701)*

### `COUNTEREXAMPLES`

Where a package keeps its drivers, the traces they replay and the counterexamples the simulator found (SPEC.md, "Conformance").

*Returns `"test/counterexamples"`.*

Sets the counterexamples (`COUNTEREXAMPLES`) to "test/counterexamples".

*Source: [util.ts:1701](../../../../packages/vibestack/src/util.ts#L1701)*

### `SIMULATIONS`

Where Quint writes the traces of the simulations a check ran.

*Returns `"gen/traces"`.*

Sets the simulations (`SIMULATIONS`) to "gen/traces".

*Source: [util.ts:1703](../../../../packages/vibestack/src/util.ts#L1703)*

### `hasLineBreak(text, from, to)`

*Takes `text` (text), `from` (number), and `to` (number); returns yes/no flag.*

- For let i = from; i < to; i++:
  - Calls `text.charCodeAt(i)`.
  - Returns true if the code is 10 or the code is 13.
- Returns false.

*Source: [util.ts:1709–1715](../../../../packages/vibestack/src/util.ts#L1709-L1715)*

### `tokenizeJsx(text)`

*Takes `text` (text); returns optional list of `Token`.*

```mermaid
flowchart TD
    s1(["tokenizeJsx"])
    s2["tsApi()"]
    s1 --> s2
    s3["Set k"]
    s2 --> s3
    s4["ts.createSourceFile(file.tsx, text, ts.Script…"]
    s3 --> s4
    s5["Set out"]
    s4 --> s5
    s6["Set open"]
    s5 --> s6
    s7["Set balanced"]
    s6 --> s7
    s8["Set walk(node)"]
    s7 --> s8
    s9["walk(source)"]
    s8 --> s9
    s10(["Return balanced && !open.length ? out : un…"])
    s9 --> s10
```

- Calls `tsApi()` (Load TypeScript lazily so commands that never touch it skip its startup cost.).
- Sets `K` to the ts' syntax kind.
- Calls `ts.createSourceFile("file.tsx", text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX)`.
- Sets the out to an empty list.
- Sets the open to an empty list.
- Sets the balanced to true.
- Helper **`walk(node)`:**
  - Returns if the balanced is missing or the node is a js doc.
  - Calls `node.getChildren(source)`.
  - When `children.length`:
    - Walks through each child in the children:
      - Calls `walk(child)`.
    - Returns.
  - Sets the kind to the node's kind.
  - Returns if the kind is the k's end of file token or the kind is the k's jsx text all white spaces.
  - Calls `node.getFullStart()`.
  - Calls `node.getStart(source)`.
  - Calls `text.slice(start, node.end)`.
  - Returns if the token text is missing.
  - When the kind is the k's close paren token or the kind is the k's close bracket token or the kind is the k's close brace token or the kind is the k's template tail:
    - When the open's length is missing:
      - Updates the balanced to false.
      - Returns.
    - Calls `open.pop()`.
  - Appends an object containing `text`, `pos`, `depth`, and `fresh` to the out.
  - If the kind is the k's open paren token or the kind is the k's open bracket token or the kind is the k's open brace token or the kind is the k's template head, appends whether the kind is the k's template head to the open.
- Calls `walk(source)`.
- Returns whether the balanced exists and `!open.length ? out : undefined`.

*Source: [util.ts:1717–1746](../../../../packages/vibestack/src/util.ts#L1717-L1746)*

### `tokenize(text, file?)`

A script's tokens, or nothing if its brackets do not balance; TypeScript's scanner reads VibeLang's too.

*Takes `text` (text) and optional `file` (text); returns optional list of `Token`.*

```mermaid
flowchart TD
    s1(["tokenize"])
    s2{"the file is set and JSX_FILE.test(file)?"}
    s1 --> s2
    s3["tokenizeJsx(text)"]
    s2 -- "Yes" --> s3
    s4["Set k"]
    s2 --> s4
    s5["tsApi().createScanner(tsApi().ScriptTarget.La…"]
    s4 --> s5
    s6["Set out"]
    s5 --> s6
    s7["Set open"]
    s6 --> s7
    s8["For let kind = scanner.scan(); kind !== K.End…"]
    s7 --> s8
    s9(["Return open.length ? undefined : out"])
    s8 --> s9
```

- If the file is set and `JSX_FILE.test(file)`, delegates to `tokenizeJsx(text)`.
- Sets `K` to `tsApi().SyntaxKind`.
- Calls `tsApi().createScanner(tsApi().ScriptTarget.Latest, true, tsApi().LanguageVariant.Standa…`.
- Sets the out to an empty list.
- Sets the open to an empty list.
- For let kind = scanner.scan(); kind !== K.EndOfFileToken; kind = scanner.scan():
  - Sets the last to out.at(-1)?.text ?? ".
  - Sets the divides after to whether `(/[\w$)\]}'"`]$/.test(last) && !/^(?:return|typeof|instanceof|in|of|new|delete|void…`.
  - If the kind is the k's slash token or the kind is the k's slash equals token and the divides after is missing, updates the kind to `scanner.reScanSlashToken()`.
  - If the kind is the k's close brace token and `open.at(-1)`, updates the kind to `scanner.reScanTemplateToken(false)`.
  - When the kind is the k's close paren token or the kind is the k's close bracket token or the kind is the k's close brace token or the kind is the k's template tail:
    - Returns nothing (`undefined`) if the open's length is missing.
    - Calls `open.pop()`.
  - Appends an object containing `text` and `pos` to the out.
  - If the kind is the k's open paren token or the kind is the k's open bracket token or the kind is the k's open brace token or the kind is the k's template head, appends whether the kind is the k's template head to the open.
- Returns `open.length ? undefined : out`.

*Source: [util.ts:1749–1771](../../../../packages/vibestack/src/util.ts#L1749-L1771)*

### `packageManager(root)`

The package manager a package declares, or whose lock file sits in it or a directory above it, up to the repository or workspace root.

*Takes `root` (text); returns `{ name: string; lock?: string; }`.*

```mermaid
flowchart TD
    s1(["packageManager"])
    s2["currentCheckMemo()"]
    s1 --> s2
    s3["Resolves path from root"]
    s2 --> s3
    s4["memo?.packageManagers.get(resolved)"]
    s3 --> s4
    s5{"the cached exists?"}
    s4 --> s5
    s6["Return cached"]
    s5 -- "Yes" --> s6
    s7["Set locks"]
    s5 --> s7
    s8["Set declared"]
    s7 --> s8
    s9["Set result"]
    s8 --> s9
    s10["For let dir = resolved; ; dir = path.dirname(…"]
    s9 --> s10
    s11["Stores resolved → result in memo?.packageMana…"]
    s10 --> s11
    s12(["Return result"])
    s11 --> s12
```

- Calls `currentCheckMemo()`.
- Resolves path from `root`.
- Calls `memo?.packageManagers.get(resolved)`.
- Returns the cached if the cached exists.
- Sets the locks to `{ "pnpm-lock.yaml": "pnpm", "bun.lock": "bun", "bun.lockb": "bun", "yarn.lock": "ya…`.
- Sets the declared to nothing (`undefined`).
- Sets the result to nothing (`undefined`).
- For let dir = resolved; ; dir = path.dirname(dir):
  - Calls `manifest(dir)` (A package's package.json, or nothing where it has none.).
  - Updates `declared ??= pkg.packageManager?.split("@")[0]`.
  - Finds the entry in `Object.keys(locks)` where `fs.existsSync(path.join(dir, f))`.
  - When the lock exists:
    - Updates the result to an object containing `name` and `lock`.
    - Exits the loop.
  - When `pkg.workspaces` or `fs.existsSync(path.join(dir, "pnpm-workspace.yaml"))` or `fs.existsSync(path.join(dir, ".git"))` or `path.dirname(dir)` is the directory:
    - Updates the result to `{ name: declared ?? "npm" }`.
    - Exits the loop.
- Saves the resolved in the memo's package managers.
- Returns the result.

*Source: [util.ts:1774–1791](../../../../packages/vibestack/src/util.ts#L1774-L1791)*

### `readRawCargoPackageName(cargoTomlPath)`

Read raw `[package] name` (preserving hyphens) from a `Cargo.toml` file.

*Takes `cargoTomlPath` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["readRawCargoPackageName"])
    s2{"!fs.existsSync(cargoTomlPath)?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Protected scope + error handlers"]
    s2 --> s4
    s5(["Return undefined"])
    s4 --> s5
```

- Returns nothing (`undefined`) if `!fs.existsSync(cargoTomlPath)`.
- Tries the following:
  - Reads file `cargoTomlPath`.
  - Sets the in package to false.
  - Walks through each raw line in `text.split(/\r?\n/)`:
    - Trims whitespace from `rawLine.replace(/#.*$/, "")`.
    - When the line exists:
      - When the line starts with "[":
        - Updates the in package to `/^\[package\]$/i.test(line)`.
        - Skips to the next iteration.
      - When the in package exists:
        - Calls `/^name\s*=\s*["']([^"']+)["']/.exec(line)`.
        - If `match?.[1]?.trim()`, trims whitespace from `match[1]`.
  On failure: handles it with ``.
- Returns nothing (`undefined`).

*Source: [util.ts:1794–1812](../../../../packages/vibestack/src/util.ts#L1794-L1812)*

### `readCargoPackageName(cargoTomlPath)`

Read `[package] name` from a Cargo.toml file, normalized to Rust's underscore crate identifier.

*Takes `cargoTomlPath` (text); returns optional text.*

Delegates to `readRawCargoPackageName(cargoTomlPath)?.replaceAll("-", "_")`.

*Source: [util.ts:1815–1817](../../../../packages/vibestack/src/util.ts#L1815-L1817)*

### `discoverCargoWorkspaceMembers(ownerRoot, options?)`

Discover Cargo workspace member relative directories under `ownerRoot` (expanding globs and excludes safely).

*Takes `ownerRoot` (text) and optional `options` (`{ readonly excludeDirs?: ReadonlySet<string>; readonly dirP…`); returns list of text.*

```mermaid
flowchart TD
    s1(["discoverCargoWorkspaceMembers"])
    s2["Set cargo path"]
    s1 --> s2
    s3{"!fs.existsSync(cargoPath)?"}
    s2 --> s3
    s4["Return []"]
    s3 -- "Yes" --> s4
    s5["Set cargo text"]
    s3 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
    s7["parseTomlStringArray(cargoText, /^\[workspace…"]
    s6 --> s7
    s8{"the members is empty?"}
    s7 --> s8
    s9["Return []"]
    s8 -- "Yes" --> s9
    s10["Set normRel(rel)"]
    s8 --> s10
    s11["Set excluded"]
    s10 --> s11
    s12["For each rawEx in parseTomlStringArray(cargoT…"]
    s11 --> s12
    s13["Set directory prefix"]
    s12 --> s13
    s14["Set exclude dirs"]
    s13 --> s14
    s15["Set skip with spec"]
    s14 --> s15
    s16["Set include gen"]
    s15 --> s16
    s17["Set require cargo toml"]
    s16 --> s17
    s18["Resolves path from ownerRoot"]
    s17 --> s18
    s19["Set out"]
    s18 --> s19
    s20["Set addCandidate(norm, fromGlob)"]
    s19 --> s20
    s21["For each rawPattern in members"]
    s20 --> s21
    s22["Sorts [...new Set(out)]"]
    s21 --> s22
```

- Sets the cargo path to `options?.manifestPath` (falling back to `path.join(ownerRoot, "Cargo.toml")`).
- Returns an empty list if `!fs.existsSync(cargoPath)`.
- Sets the cargo text to nothing (`undefined`).
- Tries to updates the cargo text to `fs.readFileSync(cargoPath, "utf8")`; if that fails, returns an empty list.
- Calls `parseTomlStringArray(cargoText, /^\[workspace\]$/i, "members")` (Parse a TOML string array value (e.g. `members = [...]`) under a matching `[section]`.).
- Returns an empty list if the members is empty.
- Helper **`normRel(rel)`** — Delegates to `rel.trim().replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/\/+$/, "")`.
- Sets the excluded to `new Set<string>()`.
- Walks through each raw ex in `parseTomlStringArray(cargoText, /^\[workspace\]$/i, "exclud…`:
  - Calls `normRel(rawEx)`.
  - If the norm ex exists, adds the norm ex to the excluded.
  - Walks through each hit in `expandWorkspacePattern(ownerRoot, rawEx)`:
    - Adds the hit to the excluded.
- Sets the directory prefix to options?.dirPrefix ?? ".
- Sets the exclude dirs to `options?.excludeDirs`.
- Sets the skip with spec to `options?.skipWithSpec` (falling back to false).
- Sets the include gen to `options?.includeGen` (falling back to false).
- Sets the require cargo toml to `options?.requireCargoToml` (falling back to false).
- Resolves path from `ownerRoot`.
- Sets the out to an empty list.
- Helper **`addCandidate(norm, fromGlob)`:**
  - Returns if the norm is missing or the include gen is missing and the norm is "gen" or the excluded already contains the norm.
  - Sets the repository direction to ``${dirPrefix}${norm}`` when the directory prefix exists, otherwise the norm.
  - Returns if the exclude dirs exists and the exclude dirs already contains the repository direction or the exclude dirs already contains the norm.
  - Sets the abs to the root abs when the norm is ".", otherwise `path.resolve(rootAbs, norm)`.
  - Computes relative path from `rootAbs` to `abs`.
  - Returns if the direction check is ".." or the direction check starts with `..${path.sep}` or the direction check is absolute.
  - Returns if `!fs.statSync(abs, { throwIfNoEntry: false })?.isDirectory()`.
  - Returns if the from glob exists or the require cargo toml exists and `!fs.existsSync(path.join(abs, "Cargo.toml"))`.
  - Returns if the skip with spec exists and `fs.existsSync(path.join(abs, "spec"))`.
  - Appends the norm to the out.
- Walks through each raw pattern in the members:
  - Calls `rawPattern.includes("*")`.
  - Walks through each hit in `expandWorkspacePattern(ownerRoot, rawPattern)`:
    - Calls `addCandidate(hit, fromGlob)`.
- Sorts `[...new Set(out)]`.

*Source: [util.ts:1822–1878](../../../../packages/vibestack/src/util.ts#L1822-L1878)*

### `findCodeBraceBlockEnd(lines, startIdx, ext?)`

Find the 1-based closing line of a `{ ... }` block starting at 0-based `startIdx`, ignoring strings and comments.

*Takes `lines` (list of text), `startIdx` (number), and optional `ext` (text); returns number.*

- Sets the depth to 0.
- Sets the opened to false.
- Sets the block comment depth to 0.
- Sets the in triple quote to false.
- Sets the raw hashes to -1.
- Sets the is rust to ext === ".rs.
- Sets the supports triple to ext === ".swift" || ext === ".kt" || ext === ".java.
- For let i = startIdx; i < lines.length; i += 1:
  - Sets the line to the entry for `i` in lines.
  - Sets `k` to 0.
  - While `k` is below the line's length:
    - Sets the ch to the entry for `k` in line.
    - Sets the next to the next entry in the line.
    - When the block comment depth exceeds 0:
      - When the is rust exists and the ch is "/" and the next is "*":
        - Updates `blockCommentDepth += 1`.
        - Updates `k += 2`.
        - Skips to the next iteration.
      - When the ch is "*" and the next is "/":
        - Updates `blockCommentDepth -= 1`.
        - Updates `k += 2`.
        - Skips to the next iteration.
      - Updates `k += 1`.
      - Skips to the next iteration.
    - When the raw hashes is at least 0:
      - When the ch is '"':
        - Sets the matched to 0.
        - While the matched is below the raw hashes and `line[k + 1 + matched]` is "#":
          - Updates `matched += 1`.
        - When the matched is the raw hashes:
          - Updates the raw hashes to -1.
          - Updates `k += 1 + rawHashes`.
          - Skips to the next iteration.
      - Updates `k += 1`.
      - Skips to the next iteration.
    - When the in triple quote exists:
      - When the ch is '"' and the next is '"' and `line[k + 2]` is '"':
        - Updates the in triple quote to false.
        - Updates `k += 3`.
        - Skips to the next iteration.
      - Updates `k += 1`.
      - Skips to the next iteration.
    - If the ch is "/" and the next is "/", exits the loop.
    - When the ch is "/" and the next is "*":
      - Updates the block comment depth to 1.
      - Updates `k += 2`.
      - Skips to the next iteration.
    - When the supports triple exists and the ch is '"' and the next is '"' and `line[k + 2]` is '"':
      - Updates the in triple quote to true.
      - Updates `k += 3`.
      - Skips to the next iteration.
    - When the is rust exists and the ch is "r" or the ch is "b" and the next is "r":
      - Sets the prefix length to 2 when the ch is "b", otherwise 1.
      - Sets the previous to `line[k - 1]!` when `k` exceeds 0, otherwise " ".
      - When `!/[A-Za-z0-9_]/.test(prev)`:
        - Sets `h` to 0.
        - While `line[k + prefixLen + h]` is "#":
          - Updates `h += 1`.
        - When `line[k + prefixLen + h]` is '"':
          - Updates the raw hashes to `h`.
          - Updates `k += prefixLen + h + 1`.
          - Skips to the next iteration.
    - When the ch is '"':
      - Updates `k += 1`.
      - While `k` is below the line's length:
        - When the entry for `k` in line is "\\":
          - Updates `k += 2`.
          - Skips to the next iteration.
        - When the entry for `k` in line is '"':
          - Updates `k += 1`.
          - Exits the loop.
        - Updates `k += 1`.
      - Skips to the next iteration.
    - When the ch is "'":
      - When the is rust exists:
        - When the next is "\\" and `k + 2` is below the line's length:
          - Sets the end to `k + 3`.
          - While the end is below the line's length and the entry for the end in line is not "'" and the end minus `k` is below 12:
            - Updates `end += 1`.
          - When the entry for the end in line is "'":
            - Updates `k` to `end + 1`.
            - Skips to the next iteration.
        - Otherwise:
          - When the next is present and the next is not "'" and `line[k + 2]` is "'":
            - Updates `k += 3`.
            - Skips to the next iteration.
      - Otherwise:
        - Updates `k += 1`.
        - While `k` is below the line's length:
          - When the entry for `k` in line is "\\":
            - Updates `k += 2`.
            - Skips to the next iteration.
          - When the entry for `k` in line is "'":
            - Updates `k += 1`.
            - Exits the loop.
          - Updates `k += 1`.
        - Skips to the next iteration.
    - When the ch is "{":
      - Updates `depth += 1`.
      - Updates the opened to true.
    - Otherwise:
      - When the ch is "}":
        - Updates `depth -= 1`.
        - Returns `i + 1` if the opened exists and the depth is at most 0.
    - Updates `k += 1`.
- Returns the lines' length.

*Source: [util.ts:1881–1989](../../../../packages/vibestack/src/util.ts#L1881-L1989)*

### `scanRustTestFns(lines, code?)`

*Takes `lines` (list of text) and optional `code` (list of text); returns list of `RustTestSpan`.*

```mermaid
flowchart TD
    s1(["scanRustTestFns"])
    s2["Set fns"]
    s1 --> s2
    s3["Set disabled"]
    s2 --> s3
    s4["Joins code with \n"]
    s3 --> s4
    s5["Set annotated"]
    s4 --> s5
    s6["Set line"]
    s5 --> s6
    s7["Set offset"]
    s6 --> s7
    s8["For each match in source.matchAll(annotated)"]
    s7 --> s8
    s9{"the fns' length is missing?"}
    s8 --> s9
    s10["Return fns"]
    s9 -- "Yes" --> s10
    s11["For let i = code.length - 1; i = 0; i--"]
    s9 --> s11
    s12(["Return fns"])
    s11 --> s12
```

- Sets the fns to an empty list.
- Sets the disabled to `/#\s*\[\s*(?:ignore\b|cfg_attr\s*\(\s*test\s*,\s*ignore\b|cfg\s*\(\s*(?:any\s*\(\s*…`.
- Joins `code` with "\n".
- Sets the annotated to whether `/(?:^|(?<=\{))[ \t]*((?:#\s*!?\s*\[(?:[^[\]]|\[[^\]]*\])*\]\s*)+)(?:pub(?:\([^)]*\)…`.
- Sets the line to 1.
- Sets the offset to 0.
- Walks through each match in `source.matchAll(annotated)`:
  - Sets the attrs to `match[1]`.
  - When `/#\s*\[\s*(?:\w+\s*::\s*)*(?:test|rstest|proptest)\b/.test(attrs)`:
    - While the offset is below its index:
      - If `source[offset++]` is "\n", increments the line.
    - Sets the start line to `line + attrs.split("\n").length - 1`.
    - Calls `findCodeBraceBlockEnd(code, startLine - 1, ".rs")` (Find the 1-based closing line of a `{ ... }` block starting at 0-based `startIdx`, ignoring strings and comments.).
    - Calls `code.slice(startLine - 1, endLine).join("").replace(/^.*?\bfn\s+/, "")`.
    - Calls `fn.slice(fn.indexOf("{") + 1, fn.lastIndexOf("}")).replace(/\s+/g, "")`.
    - Sets the inactive to whether `disabled.test(attrs)` or `/^(?:return)?(?:Ok\(\(\)\)|\(\)|assert!\(true\)|todo!\(\)|u…`.
    - Appends an object containing `name`, `startLine`, and `endLine` to the fns.
- Returns the fns if the fns' length is missing.
- For let i = code.length - 1; i >= 0; i--:
  - Calls `/^\s*(?:#\s*\[[^\]]*\]\s*)*(?:pub(?:\([^)]*\))?\s+)?mod\s+(\w+)\s*\{/.exec(code[i]!)`.
  - When the mod exists and `!/^\s*(?:\w+::)*proptest!\s*\{/.test(code[i]!)`:
    - Calls `findCodeBraceBlockEnd(code, i, ".rs")` (Find the 1-based closing line of a `{ ... }` block starting at 0-based `startIdx`, ignoring strings and comments.).
    - Filters the fns to items where its start line exceeds `i` and its start line is at most the end.
    - When the mod exists:
      - Sets the first to `i`.
      - While the first exceeds 0 and `/^\s*(?:#\s*\[[^\]]*\]\s*)?$/.test(code[first …`:
        - Decrements the first.
      - Calls `disabled.test([...code.slice(first, i), mod[0]].join("\n"))`.
      - Walks through each member in the members:
        - Updates `member.name = mod[1]! + "::" + member.name`.
        - If the skipped exists, updates `member.inactive = true`.
    - Otherwise:
      - If the members' length is 1, updates `members[0]!.attrLine = i + 1`.
- Returns the fns.

*Source: [util.ts:1999–2037](../../../../packages/vibestack/src/util.ts#L1999-L2037)*
