# cache.ts

*Source: [packages/vibestack/src/qa/cache.ts](../../../../../packages/vibestack/src/qa/cache.ts) · TypeScript · rev `ff2eb48420f6`*

## Data Shapes & Contracts

### `QaReceipt` *(Data Shape)* · [cache.ts:58–69](../../../../../packages/vibestack/src/qa/cache.ts#L58-L69)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **manual** | yes/no flag | optional |
| **storyId** | text | required |
| **fingerprint** | text | required |
| **status** | `QaReceiptStatus` | required |
| **recordedAt** | text | required |
| **branch** | text | required |
| **durationMs** | number | optional |
| **testFiles** | list of text | optional |
| **evidenceDir** | text | optional |
| **note** | text | optional |

### `QaReceiptStore` *(Data Shape)* · [cache.ts:71–75](../../../../../packages/vibestack/src/qa/cache.ts#L71-L75)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **version** | same type as `QA_SCHEMA_VERSION` | required |
| **defaultBranch** | text | required |
| **branches** | map from text to map from text to `QaReceipt` | required |

### `WorkspacePkgInfo` *(Data Shape)* · [cache.ts:77–84](../../../../../packages/vibestack/src/qa/cache.ts#L77-L84)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **relDir** | text | required, read-only |
| **absDir** | text | required, read-only |
| **exports** | any value | optional, read-only |
| **main** | text | optional, read-only |
| **module** | text | optional, read-only |

### `QaCachedSpecStory` *(Data Shape)* · [cache.ts:86–88](../../../../../packages/vibestack/src/qa/cache.ts#L86-L88)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **specSectionHash** | text | required |

### `QaSpecIndexCache` *(Data Shape)* · [cache.ts:90–95](../../../../../packages/vibestack/src/qa/cache.ts#L90-L95)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **specDir** | text | required |
| **configStamps** | map from text to text | required |
| **specStamps** | map from text to text | required |
| **stories** | list of `QaCachedSpecStory` | required |

### `QaCachedFileEntry` *(Data Shape)* · [cache.ts:97–107](../../../../../packages/vibestack/src/qa/cache.ts#L97-L107)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **stamp** | text | required |
| **settled** | yes/no flag | required |
| **sha256** | text | required |
| **citationsSpecDir** | text | optional |
| **citations** | list of `Citation` | optional |
| **workspaceSig** | text | optional |
| **directImports** | list of text | optional |
| **scriptAliases** | `[string, string \| null][]` | optional |
| **hasUnresolvedImport** | yes/no flag | optional |

### `QaDiskIndex` *(Data Shape)* · [cache.ts:109–113](../../../../../packages/vibestack/src/qa/cache.ts#L109-L113)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **version** | same type as `QA_INDEX_VERSION` | required |
| **specIndex** | `QaSpecIndexCache` | optional |
| **files** | map from text to `QaCachedFileEntry` | required |

### `QaDiskIndexState` *(Data Shape)* · [cache.ts:115–120](../../../../../packages/vibestack/src/qa/cache.ts#L115-L120)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **previousText** | text | optional, read-only |
| **index** | `QaDiskIndex` | required, read-only |
| **nowNs** | `bigint` | required, read-only |
| **dirty** | yes/no flag | required |

### `QaFingerprintMemo` *(Data Shape)* · [cache.ts:123–165](../../../../../packages/vibestack/src/qa/cache.ts#L123-L165)

Per-call memoization state shared across stories in `planQa` (zero behavioral change).

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | text | optional, read-only |
| **specs** | list of `Spec` | optional, read-only |
| **specsByFile** | map from text to `Spec` | required, read-only |
| **ownerRulesBySpec** | map from text to map from text to `Spec["rules"][number]` | required, read-only |
| **specSectionHashes** | map from text to text | required, read-only |
| **fileExists** | map from text to yes/no flag | required, read-only |
| **fileStamps** | map from text to `{ stamp: string; settled: boolean }` or none | required, read-only |
| **realPaths** | map from text to text or none | required, read-only |
| **directImports** | map from text to list of text | required, read-only |
| **unresolvedInput** | map from text to text | optional |
| **closures** | map from text to `{ files: readonly string[]; codeChunk: string }` | required, read-only |
| **fileDigests** | map from text to text | required, read-only |
| **emulators** | map from text to `{ files: readonly string[]; chunk: string; }` | required, read-only |
| **lockSlices** | map from text to text | required, read-only |
| **scriptConfigurations** | map from text to list of text | optional |
| **workspaceTestFiles** | map from text to optional list of text | optional |
| **scriptResolvers** | map from text to function returning text or `null)` or none | optional |
| **configChunks** | `Map<string, { configFiles: string[]; configChunk: string; configIssue?:…` | required, read-only |
| **fileIds** | map from text to number | required, read-only |
| **idToFile** | list of text | required, read-only |
| **idToDigestLine** | `(string \| undefined)[]` | required, read-only |
| **idToDirectIds** | `(readonly number[] \| undefined)[]` | required, read-only |
| **idToPkgIdx** | list of number | required, read-only |
| **workspaceList** | list of `WorkspacePkgInfo` | optional |
| **workspaceMap** | map from text to `WorkspacePkgInfo` | optional |
| **workspaceImports** | map from text to list of text | optional |
| **workspaceSig** | text | optional |
| **codeDirs** | list of text | optional |
| **solidityRemappings** | map from text to list of `[string, string]` | optional |
| **pythonPaths** | map from text to list of text | optional |
| **pytestSettings** | map from text to optional `PytestSettings` | optional |
| **cargoPackageNames** | map from text to text or none | optional |
| **cargoWorkspaceCrates** | map from text to text | optional |
| **targetModuleFiles** | map from text to list of text | optional |
| **lockFile** | text or none | optional |
| **disk** | `QaDiskIndexState` | optional |
| **visitMarks** | `Uint32Array` | optional |
| **visitEpoch** | number | optional |

### `StoryFingerprintOptions` *(Data Shape)* · [cache.ts:196–205](../../../../../packages/vibestack/src/qa/cache.ts#L196-L205)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **maxImportDepth** | number | optional |
| **emulatorManifest** | text | optional |
| **specs** | list of `Spec` | optional |
| **memo** | `QaFingerprintMemo` | optional |

### `StoryFingerprintResult` *(Data Shape)* · [cache.ts:207–216](../../../../../packages/vibestack/src/qa/cache.ts#L207-L216)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **fingerprint** | text | required |
| **unresolvedInput** | text | optional |
| **closureFiles** | list of text | required |
| **emulatorFiles** | list of text | required |
| **trackedFiles** | list of text | required |

### `QaPlanOptions` *(Data Shape)* · [cache.ts:218–227](../../../../../packages/vibestack/src/qa/cache.ts#L218-L227)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **changed** | yes/no flag | optional |
| **base** | text | optional |
| **story** | text | optional |
| **all** | yes/no flag | optional |
| **noCache** | yes/no flag | optional |
| **branch** | text | optional |
| **emulatorManifest** | text | optional |
| **maxImportDepth** | number | optional |

### `QaPlanEntry` *(Data Shape)* · [cache.ts:229–240](../../../../../packages/vibestack/src/qa/cache.ts#L229-L240)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **story** | `QaStory` | required |
| **status** | `QaStoryPlanStatus` | required |
| **selected** | yes/no flag | required |
| **fingerprint** | text | required |
| **closureFiles** | list of text | required |
| **emulatorFiles** | list of text | required |
| **trackedFiles** | list of text | required |
| **changedFiles** | list of text | required |
| **receipt** | `QaReceipt` | optional |
| **reason** | text | required |

### `QaPlan` *(Data Shape)* · [cache.ts:242–261](../../../../../packages/vibestack/src/qa/cache.ts#L242-L261)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | text | required |
| **branch** | text | required |
| **defaultBranch** | text | required |
| **changedFiles** | list of text | required |
| **unmappedChangedFiles** | list of text | required |
| **warnings** | list of text | required |
| **stories** | list of `QaPlanEntry` | required |
| **selectedStories** | list of `QaPlanEntry` | required |
| **selectedTestFiles** | list of text | required |
| **summary** | `{ total: number; cached: number; stale: number; failed: number; new: nu…` | required |

### `RecordQaReceiptInput` *(Data Shape)* · [cache.ts:263–273](../../../../../packages/vibestack/src/qa/cache.ts#L263-L273)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **manual** | yes/no flag | optional |
| **storyId** | text | required |
| **fingerprint** | text | required |
| **status** | `QaReceiptStatus` | required |
| **durationMs** | number | optional |
| **testFiles** | list of text | optional |
| **evidenceDir** | text | optional |
| **note** | text | optional |
| **branch** | text | optional |

### `ClosureResult` *(Data Shape)* · [cache.ts:1596–1600](../../../../../packages/vibestack/src/qa/cache.ts#L1596-L1600)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **files** | list of text | required |
| **codeChunk** | text | required |
| **pkgIndices** | list of number | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`QaReceiptStatus`** | type | "pass" or "fail" | [cache.ts:55](../../../../../packages/vibestack/src/qa/cache.ts#L55) |
| **`QaStoryPlanStatus`** | type | `"cached" \| "stale" \| "failed" \| "new" \| "uncovered"` | [cache.ts:56](../../../../../packages/vibestack/src/qa/cache.ts#L56) |
| **`PytestSettings`** | type | `{ paths: string[]; addopts: string }` | [cache.ts:1202](../../../../../packages/vibestack/src/qa/cache.ts#L1202) |

## Behavior

### `QA_SCHEMA_VERSION`

*Returns `1`.*

Sets the qa schema version (`QA_SCHEMA_VERSION`) to 1.

*Source: [cache.ts:48](../../../../../packages/vibestack/src/qa/cache.ts#L48)*

### `QA_INDEX_VERSION`

*Returns `7`.*

Sets the qa index version (`QA_INDEX_VERSION`) to 7.

*Source: [cache.ts:49](../../../../../packages/vibestack/src/qa/cache.ts#L49)*

### `QA_CACHE_DIR`

*Returns `".cache/qa"`.*

Sets the qa cache directory (`QA_CACHE_DIR`) to ".cache/qa".

*Source: [cache.ts:50](../../../../../packages/vibestack/src/qa/cache.ts#L50)*

### `QA_RECEIPTS_FILE`

*Returns `".cache/qa/receipts.json"`.*

Sets the qa receipts file (`QA_RECEIPTS_FILE`) to ".cache/qa/receipts.json".

*Source: [cache.ts:51](../../../../../packages/vibestack/src/qa/cache.ts#L51)*

### `QA_INDEX_FILE`

*Returns `".cache/qa/index.json"`.*

Sets the qa index file (`QA_INDEX_FILE`) to ".cache/qa/index.json".

*Source: [cache.ts:52](../../../../../packages/vibestack/src/qa/cache.ts#L52)*

### `DEFAULT_EMULATOR_MANIFEST`

*Returns `"emulators/manifest.json"`.*

Sets the default emulator manifest (`DEFAULT_EMULATOR_MANIFEST`) to the default manifest path (`DEFAULT_MANIFEST_PATH`).

*Source: [cache.ts:53](../../../../../packages/vibestack/src/qa/cache.ts#L53)*

### `createQaFingerprintMemo(specs?, root?)`

Create a fresh per-call memoization context for fingerprinting many stories against one snapshot.

*Takes optional `specs` (list of `Spec`) and optional `root` (text); returns `QaFingerprintMemo`.*

- Sets the specs by file to `new Map<string, Spec>()`.
- When the specs exists:
  - Walks through each spec in the specs:
    - Saves its file in the specs by file.
- Returns an object containing `root` and `specs`.

*Source: [cache.ts:168–194](../../../../../packages/vibestack/src/qa/cache.ts#L168-L194)*

### `toPosix(rel)`

*Takes `rel` (text); returns text.*

Joins `rel.split(path.sep)` with "/".

*Source: [cache.ts:330–332](../../../../../packages/vibestack/src/qa/cache.ts#L330-L332)*

### `nullProtoRecord()`

*Returns map from text to `T`.*

Delegates to `Object.create(null)`.

*Source: [cache.ts:334–336](../../../../../packages/vibestack/src/qa/cache.ts#L334-L336)*

### `toNullProtoRecord(src)`

*Takes `src` (optional map from text to `T`); returns map from text to `T`.*

- Calls `nullProtoRecord<T>()`.
- Returns the out if the source is missing.
- Walks through each entry (`key` and `value`) in `Object.entries(src)`:
  - Updates `out[key] = value`.
- Returns the out.

*Source: [cache.ts:338–345](../../../../../packages/vibestack/src/qa/cache.ts#L338-L345)*

### `ownGet(rec, key)`

*Takes `rec` (optional map from text to `T`) and `key` (text); returns optional `T`.*

Returns whether the rec exists and `Object.hasOwn(rec, key) ? rec[key] : undefined`.

*Source: [cache.ts:347–349](../../../../../packages/vibestack/src/qa/cache.ts#L347-L349)*

### `isFile(filePath)`

*Takes `filePath` (text); returns yes/no flag.*

- Tries to returns `fs.statSync(filePath, { throwIfNoEntry: false })?.isFile()` (falling back to false); if that fails, returns false.

*Source: [cache.ts:351–357](../../../../../packages/vibestack/src/qa/cache.ts#L351-L357)*

### `statStampMemo(absPath, memo)`

*Takes `absPath` (text) and `memo` (`QaFingerprintMemo`); returns `{ stamp: string; settled: boolean; }` or none.*

- Calls `memo.fileStamps.get(absPath)`.
- Returns the cached if the cached is present.
- Calls `fs.statSync(absPath, { bigint: true, throwIfNoEntry: false })`.
- When the stat is missing or `!stat.isFile()`:
  - Saves the abs path in the memo's file stamps.
  - Saves the abs path in the memo's file exists.
  - Returns nothing (`null`).
- Sets the now ns to `memo.disk?.nowNs` (falling back to `BigInt(Date.now()) * 1_000_000n`).
- Sets the changed to the stat's mtime ns when the stat's mtime ns exceeds the stat's ctime ns, otherwise the stat's ctime ns.
- Sets the info to an object containing `stamp` and `settled`.
- Saves the abs path in the memo's file stamps.
- Saves the abs path in the memo's file exists.
- Returns the info.

*Source: [cache.ts:359–374](../../../../../packages/vibestack/src/qa/cache.ts#L359-L374)*

### `isFileMemo(filePath, memo)`

*Takes `filePath` (text) and `memo` (`QaFingerprintMemo`); returns yes/no flag.*

- Calls `memo.fileExists.get(filePath)`.
- Returns the cached if the cached is present.
- Calls `isFile(filePath)`.
- Saves the file path in the memo's file exists.
- Returns the result.

*Source: [cache.ts:376–382](../../../../../packages/vibestack/src/qa/cache.ts#L376-L382)*

### `realPathMemo(filePath, memo)`

*Takes `filePath` (text) and `memo` (`QaFingerprintMemo`); returns text or none.*

- Calls `memo.realPaths.get(filePath)`.
- Returns the cached if the cached is present.
- Sets the result to nothing (`undefined`).
- Tries to updates the result to `fs.realpathSync(filePath)`; if that fails, clears the result.
- Saves the file path in the memo's real paths.
- Returns the result.

*Source: [cache.ts:384–395](../../../../../packages/vibestack/src/qa/cache.ts#L384-L395)*

### `resolveGitDir(gitTop)`

*Takes `gitTop` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["resolveGitDir"])
    s2["Builds path from gitTop / .git"]
    s1 --> s2
    s3["fs.lstatSync(dotGit, { throwIfNoEntry: false …"]
    s2 --> s3
    s4{"the stat is missing?"}
    s3 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6{"stat.isDirectory()?"}
    s4 --> s6
    s7["Return dotGit"]
    s6 -- "Yes" --> s7
    s8{"stat.isFile()?"}
    s6 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10(["Return undefined"])
    s8 --> s10
```

- Builds a temporary path alongside the destination.
- Calls `fs.lstatSync(dotGit, { throwIfNoEntry: false })`.
- Returns nothing (`undefined`) if the stat is missing.
- Returns the dot git if `stat.isDirectory()`.
- When `stat.isFile()`:
  - Tries the following:
    - Trims whitespace from `fs.readFileSync(dotGit, "utf8")`.
    - Calls `/^gitdir:\s*(.+)$/.exec(content)`.
    - If the match exists, resolves path from `gitTop` / `match[1].trim()`.
    On failure:
      - Returns nothing (`undefined`).
- Returns nothing (`undefined`).

*Source: [cache.ts:397–412](../../../../../packages/vibestack/src/qa/cache.ts#L397-L412)*

### `resolveGitCommonDir(gitDir)`

*Takes `gitDir` (text); returns text.*

- Builds a temporary path alongside the destination.
- When the common file is a file:
  - Tries to resolves path from `gitDir` / `fs.readFileSync(commonFile, "utf8").tri…`; if that fails, returns the git directory.
- Returns the git directory.

*Source: [cache.ts:414–424](../../../../../packages/vibestack/src/qa/cache.ts#L414-L424)*

### `gitRun(cwd, args)`

*Takes `cwd` (text) and `args` (list of text); returns optional text.*

Calls `spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 24 })`, then returns nothing (`undefined`) when `res.error` or the response's status is not 0, otherwise returns the response's stdout.

*Source: [cache.ts:426–430](../../../../../packages/vibestack/src/qa/cache.ts#L426-L430)*

### `envBranchFallback()`

*Returns text.*

Sets the candidate to whether `process.env.VIBESTACK_REMOTE_BRANCH?.trim()` or `process.env.GITHUB_HEAD_REF?.trim() …`, then returns candidate || "default.

*Source: [cache.ts:432–438](../../../../../packages/vibestack/src/qa/cache.ts#L432-L438)*

### `getCurrentBranch(root)`

Current git branch name, falling back to remote/CI env vars or `"default"` when outside a git repo or detached.

*Takes `root` (text); returns text.*

```mermaid
flowchart TD
    s1(["getCurrentBranch"])
    s2["findGitTopLevel(root)"]
    s1 --> s2
    s3{"the git top is missing?"}
    s2 --> s3
    s4["envBranchFallback()"]
    s3 -- "Yes" --> s4
    s5["resolveGitDir(gitTop)"]
    s3 --> s5
    s6{"the git directory exists?"}
    s5 --> s6
    s7["Builds path from gitDir / HEAD"]
    s6 -- "Yes" --> s7
    s8["Trims whitespace from gitRun(gitTop, [rev-par…"]
    s6 --> s8
    s9{"the out is missing or the out is HEAD?"}
    s8 --> s9
    s10["envBranchFallback()"]
    s9 -- "Yes" --> s10
    s11(["Return out"])
    s9 --> s11
```

- Calls `findGitTopLevel(root)`.
- If the git top is missing, delegates to `envBranchFallback()`.
- Calls `resolveGitDir(gitTop)`.
- When the git directory exists:
  - Builds a temporary path alongside the destination.
  - When the head file is a file:
    - Tries the following:
      - Trims whitespace from `fs.readFileSync(headFile, "utf8")`.
      - If the head starts with "ref: refs/heads/", delegates to `head.slice("ref: refs/heads/".length)`.
      - Delegates to `envBranchFallback()`.
      On failure: handles it with ``.
- Trims whitespace from `gitRun(gitTop, ["rev-parse", "--abbrev-ref", "HEAD"])`.
- If the out is missing or the out is "HEAD", delegates to `envBranchFallback()`.
- Returns the out.

*Source: [cache.ts:441–458](../../../../../packages/vibestack/src/qa/cache.ts#L441-L458)*

### `getDefaultBranch(root)`

Detect the repository's default branch (`origin/HEAD`, `main`, `develop`, or `master`), falling back to `"main"`.

*Takes `root` (text); returns text.*

```mermaid
flowchart TD
    s1(["getDefaultBranch"])
    s2["findGitTopLevel(root)"]
    s1 --> s2
    s3{"the git top is missing?"}
    s2 --> s3
    s4["Return main"]
    s3 -- "Yes" --> s4
    s5["resolveGitDir(gitTop)"]
    s3 --> s5
    s6{"the git directory exists?"}
    s5 --> s6
    s7["resolveGitCommonDir(gitDir)"]
    s6 -- "Yes" --> s7
    s8["getCurrentBranch(root)"]
    s6 --> s8
    s9(["Return current === default ? main : current"])
    s8 --> s9
```

- Calls `findGitTopLevel(root)`.
- Returns "main" if the git top is missing.
- Calls `resolveGitDir(gitTop)`.
- When the git directory exists:
  - Calls `resolveGitCommonDir(gitDir)`.
  - Builds a temporary path alongside the destination.
  - When the origin head is a file:
    - Tries the following:
      - Trims whitespace from `fs.readFileSync(originHead, "utf8")`.
      - Calls `/^ref:\s*refs\/remotes\/[^/]+\/(.+)$/.exec(ref)`.
      - Returns `match[1]` if the match exists.
      On failure: handles it with ``.
  - Walks through each candidate in the default branch candidates (`DEFAULT_BRANCH_CANDIDATES`):
    - Returns the candidate if `isFile(path.join(commonDir, "refs", "heads", candidate))`.
  - Builds a temporary path alongside the destination.
  - When the packed refs is a file:
    - Tries the following:
      - Reads file `packedRefs`.
      - Walks through each candidate in the default branch candidates (`DEFAULT_BRANCH_CANDIDATES`):
        - Returns the candidate if `text.includes(` refs/heads/${candidate}\n`)` or the text ends with ` refs/heads/${candidate}`.
      On failure: handles it with ``.
- Calls `getCurrentBranch(root)` (Current git branch name, falling back to remote/CI env vars or `"default"` when outside a git repo or detached.).
- Returns whether the current is `"default" ? "main" : current`.

*Source: [cache.ts:461–492](../../../../../packages/vibestack/src/qa/cache.ts#L461-L492)*

### `collectChangedFiles(root, baseRef?, options?)`

*Takes `root` (text), optional `baseRef` (text), and optional `options` (`{ autoDetected?: boolean }`); returns `{ files: string[]; warning?: string; }`.*

```mermaid
flowchart TD
    s1(["collectChangedFiles"])
    s2["fs.realpathSync(path.resolve(root))"]
    s1 --> s2
    s3["findGitTopLevel(resolvedRoot)"]
    s2 --> s3
    s4{"the git top is missing?"}
    s3 --> s4
    s5["Return baseRef && !options.autoDetected ? {…"]
    s4 -- "Yes" --> s5
    s6["Set changed"]
    s4 --> s6
    s7["Set addPath(entry)"]
    s6 --> s7
    s8["gitRun(gitTop, [status, --porcelain=v1, -z, -…"]
    s7 --> s8
    s9{"the status out exists?"}
    s8 --> s9
    s10["Splits statusOut on \0"]
    s9 -- "Yes" --> s10
    s11["Set warning"]
    s9 --> s11
    s12{"the base reference exists?"}
    s11 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14(["Return { files: [...changed].sort(), ...(w…"])
    s12 --> s14
```

- Calls `fs.realpathSync(path.resolve(root))`.
- Calls `findGitTopLevel(resolvedRoot)`.
- Returns whether the base reference exists and `!options.autoDetected ? { files: [], warning: `--base "${baseRef}" ignored bec…` if the git top is missing.
- Sets the changed to `new Set<string>()`.
- Helper **`addPath(entry)`:**
  - Returns if the entry is missing.
  - Resolves path from `gitTop` / `entry`.
  - Calls `toPosix(path.relative(resolvedRoot, abs))`.
  - Returns if the direction is missing or the direction is "." or the direction starts with "../" or the direction is absolute.
  - Returns if the direction starts with ".cache/" or the direction starts with ".spec-cache/".
  - Adds the direction to the changed.
- Calls `gitRun(gitTop, ["status", "--porcelain=v1", "-z", "-uall"])`.
- When the status out exists:
  - Splits `statusOut` on "\0".
  - For let i = 0; i < tokens.length; i++:
    - Sets the token to the entry for `i` in tokens.
    - When the token exists or the token's length is below 4:
      - Sets `x` to the first item in the token.
      - Sets `y` to `token[1]`.
      - Calls `addPath(token.slice(3))`.
      - When `x` is "R" or `x` is "C" or `y` is "R" or `y` is "C":
        - Sets the orig to `tokens[++i]`.
        - If the orig exists, calls `addPath(orig)`.
- Sets the warning to nothing (`undefined`).
- When the base reference exists:
  - Sets the refs to try to whether `options.autoDetected` and `baseRef.startsWith("origin/") ? [baseRef, baseRef.slice("or…`.
  - Sets the diff out to nothing (`undefined`).
  - Walks through each candidate in the refs to try:
    - Updates the diff out to `gitRun(gitTop, ["diff", "--name-only", "-z", `${candidate}.…`.
    - If the diff out is present, exits the loop.
  - When the diff out is present:
    - Walks through each entry in `diffOut.split("\0")`:
      - Calls `addPath(entry)`.
  - Otherwise:
    - Calls `baseRef.replace(/^origin\//, "")`.
    - Updates the warning to ``git diff against base ref "${baseRef}" failed (missing ref…`.
- Returns an object containing `files` and `warning`.

*Source: [cache.ts:494–553](../../../../../packages/vibestack/src/qa/cache.ts#L494-L553)*

### `getChangedFiles(root, baseRef?)`

Inspect git status/diff (staged, unstaged, untracked, and optional `baseRef...HEAD`). Returns an empty list cleanly when `root` is not inside a git repository.

*Takes `root` (text) and optional `baseRef` (text); returns list of text.*

Returns `collectChangedFiles(root, baseRef).files`.

*Source: [cache.ts:559–561](../../../../../packages/vibestack/src/qa/cache.ts#L559-L561)*

### `indexPath(root)`

*Takes `root` (text); returns text.*

Builds a temporary path alongside the destination.

*Source: [cache.ts:563–565](../../../../../packages/vibestack/src/qa/cache.ts#L563-L565)*

### `readDiskIndex(root)`

*Takes `root` (text); returns `QaDiskIndexState`.*

```mermaid
flowchart TD
    s1(["readDiskIndex"])
    s2["Set now ns"]
    s1 --> s2
    s3["Set empty"]
    s2 --> s3
    s4["indexPath(root)"]
    s3 --> s4
    s5{"the file is not a file?"}
    s4 --> s5
    s6["Return { index: empty, nowNs, dirty: false }"]
    s5 -- "Yes" --> s6
    s7["Protected scope + error handlers"]
    s5 --> s7
```

- Sets the now ns to `BigInt(Date.now()) * 1_000_000n`.
- Sets the empty to an object containing `version` and `files`.
- Calls `indexPath(root)`.
- Returns `{ index: empty, nowNs, dirty: false }` if the file is not a file.
- Tries the following:
  - Reads file `file`.
  - Parses `previousText` as JSON.
  - Returns `{ index: empty, nowNs, dirty: false }` if the parsed is missing or the parsed is not an object or `(parsed as { version?: unknown }).version` is not the qa index version (`QA_INDEX_VERSION`) or `typeof (parsed as { files?: unkn…`.
  - Sets the raw to the parsed.
  - Sets the index to an object containing `version` and `files`.
  - Returns `{ index, nowNs, previousText, dirty: false }`.
  On failure:
    - Returns `{ index: empty, nowNs, dirty: false }`.

*Source: [cache.ts:567–602](../../../../../packages/vibestack/src/qa/cache.ts#L567-L602)*

### `writeDiskIndex(root, state)`

*Takes `root` (text) and `state` (`QaDiskIndexState`).*

```mermaid
flowchart TD
    s1(["writeDiskIndex"])
    s2{"the state's dirty is missing?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["Protected scope + error handlers"]
    s2 --> s4
```

- Returns if the state's dirty is missing.
- Tries the following:
  - Serializes `state.index` to JSON.
  - If the next text is not the state's previous text, calls `writeWhole(indexPath(root), nextText)`.
  - Updates `state.dirty = false`.
  On failure: handles it with ``.

*Source: [cache.ts:604–613](../../../../../packages/vibestack/src/qa/cache.ts#L604-L613)*

### `toRelWithinRoot(root, absPath)`

*Takes `root` (text) and `absPath` (text); returns optional text.*

Calls `toPosix(path.relative(root, absPath))`, then returns nothing (`undefined`) when the direction is missing or the direction is "." or the direction is ".." or the direction starts with "../" or the direction is absolute, otherwise returns the direction.

*Source: [cache.ts:615–619](../../../../../packages/vibestack/src/qa/cache.ts#L615-L619)*

### `readCachedFileBuffer(root, absPath, memo)`

*Takes `root` (text), `absPath` (text), and `memo` (`QaFingerprintMemo`); returns `{ sha256: string; buf?: Buffer; stampInfo: { stamp: string; settled: boolean; } | null; diskEntry?: QaCachedFileEntry; }`.*

```mermaid
flowchart TD
    s1(["readCachedFileBuffer"])
    s2["toRelWithinRoot(root, absPath)"]
    s1 --> s2
    s3["statStampMemo(absPath, memo)"]
    s2 --> s3
    s4{"the stamp info is missing?"}
    s3 --> s4
    s5["Stores absPath → in memo.fileDigests"]
    s4 -- "Yes" --> s5
    s6["Set disk"]
    s4 --> s6
    s7["Set existing"]
    s6 --> s7
    s8{"the existing exists and existing.settled an…?"}
    s7 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10["Reads file absPath"]
    s8 --> s10
    s11["createHash(sha256).update(buf).digest(hex)"]
    s10 --> s11
    s12["Stores absPath → sha256 in memo.fileDigests"]
    s11 --> s12
    s13{"the direction exists and the disk exists?"}
    s12 --> s13
    s14["Boolean(existing && existing.stamp === stam…"]
    s13 -- "Yes" --> s14
    s15(["Return { sha256, buf, stampInfo }"])
    s13 --> s15
```

- Calls `toRelWithinRoot(root, absPath)`.
- Calls `statStampMemo(absPath, memo)`.
- When the stamp info is missing:
  - Saves the abs path in the memo's file digests.
  - Returns `{ sha256: "", stampInfo: null }`.
- Sets the disk to the memo's disk.
- Sets the existing to `ownGet(disk.index.files, rel)` when the direction exists and the disk exists, otherwise nothing (`undefined`).
- When the existing exists and `existing.settled` and `existing.sha256` and `stampsMatchRestored(existing.stamp, stampInfo.stamp)`:
  - When the existing's stamp is not the stamp info's stamp:
    - Updates `existing.stamp = stampInfo.stamp`.
    - Updates `existing.settled = stampInfo.settled`.
    - Updates `disk!.dirty = true`.
  - Saves the abs path in the memo's file digests.
  - Returns an object containing `sha256` and `stampInfo`.
- Reads file `absPath`.
- Calls `createHash("sha256").update(buf).digest("hex")`.
- Saves the abs path in the memo's file digests.
- When the direction exists and the disk exists:
  - Calls `Boolean(existing && existing.stamp === stampInfo.stamp && existing.sha256 === sha256)`.
  - Sets the next to an object containing `stamp` and `settled`.
  - When the preserve is missing or `existing!.settled !== stampInfo.settled`:
    - Updates `disk.index.files[rel] = next`.
    - Updates `disk.dirty = true`.
  - Returns `{ sha256, buf, stampInfo, diskEntry: next }`.
- Returns `sha256`, `buf`, and `stampInfo`.

*Source: [cache.ts:621–661](../../../../../packages/vibestack/src/qa/cache.ts#L621-L661)*

### `fileDigestMemo(root, absPath, memo)`

*Takes `root` (text), `absPath` (text), and `memo` (`QaFingerprintMemo`); returns text.*

- Calls `memo.fileDigests.get(absPath)`.
- Returns the cached if the cached is present.
- Returns `readCachedFileBuffer(root, absPath, memo).sha256` if `memo.disk`.
- Calls `fileDigestIfExists(absPath)`.
- Saves the abs path in the memo's file digests.
- Returns the digest.

*Source: [cache.ts:663–672](../../../../../packages/vibestack/src/qa/cache.ts#L663-L672)*

### `readWorkspacePackageDirs(root, codeDirs)`

*Takes `root` (text) and `codeDirs` (list of text); returns list of text.*

```mermaid
flowchart TD
    s1(["readWorkspacePackageDirs"])
    s2["Set dirs"]
    s1 --> s2
    s3["Set tryAdd(dir)"]
    s2 --> s3
    s4["For each seed in [root, ...codeDirs.filter(Bo…"]
    s3 --> s4
    s5["readPnpmWorkspaceDirs(root)"]
    s4 --> s5
    s6{"the ws dirs is present?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8["Sorts [...dirs]"]
    s6 --> s8
```

- Sets the dirs to `new Set<string>()`.
- Helper **`tryAdd(dir)`:**
  - Builds a temporary path alongside the destination.
  - Returns if the package path is not a file.
  - Tries the following:
    - Calls `fs.realpathSync(dir)`.
    - Returns if `!toRelWithinRoot(root, real)`.
    - Adds the real to the dirs.
    On failure: handles it with ``.
- Walks through each seed in `[root, ...codeDirs.filter(Boolean).map((d) => path.join(roo…`:
  - Tries the following:
    - Walks through each package in `workspacePackages(seed)`:
      - Calls `tryAdd(pkg.directory)`.
    On failure: handles it with ``.
- Calls `readPnpmWorkspaceDirs(root)`.
- When the ws dirs is present:
  - Walks through each direction in the ws dirs:
    - Calls `tryAdd(path.join(root, rel))`.
- Otherwise:
  - Walks through each parent in `["apps", "packages"]`:
    - Builds a temporary path alongside the destination.
    - When `fs.existsSync(absParent)`:
      - Tries the following:
        - Walks through each entry in `fs.readdirSync(absParent, { withFileTypes: true })`:
          - If `entry.isDirectory()`, calls `tryAdd(path.join(absParent, entry.name))`.
        On failure: handles it with ``.
- Sorts `[...dirs]`.

*Source: [cache.ts:674–710](../../../../../packages/vibestack/src/qa/cache.ts#L674-L710)*

### `getWorkspaceMap(root, memo)`

*Takes `root` (text) and `memo` (`QaFingerprintMemo`); returns `{ map: Map<string, WorkspacePkgInfo>; sig: string; }`.*

```mermaid
flowchart TD
    s1(["getWorkspaceMap"])
    s2{"memo.workspaceMap and the memo's workspace …?"}
    s1 --> s2
    s3["Return { map: memo.workspaceMap, sig: memo.…"]
    s2 -- "Yes" --> s3
    s4["Set map"]
    s2 --> s4
    s5["Set sig parts"]
    s4 --> s5
    s6["memo.codeDirs ??= discoverCodeDirs(root)"]
    s5 --> s6
    s7["For each absDir in readWorkspacePackageDirs(r…"]
    s6 --> s7
    s8["For each dirRel in [, ...memo.codeDirs]"]
    s7 --> s8
    s9["createHash(sha256).update(sigParts.sort().joi…"]
    s8 --> s9
    s10["memo.workspaceMap = map"]
    s9 --> s10
    s11["memo.workspaceList = [...map.values()].sort((…"]
    s10 --> s11
    s12["memo.workspaceSig = sig"]
    s11 --> s12
    s13(["Return { map, sig }"])
    s12 --> s13
```

- Returns an object containing `map` and `sig` if `memo.workspaceMap` and the memo's workspace sig is present.
- Sets the map to `new Map<string, WorkspacePkgInfo>()`.
- Sets the sig parts to `["ts-paths-v2"]`.
- Updates `memo.codeDirs ??= discoverCodeDirs(root)`.
- Walks through each abs directory in `readWorkspacePackageDirs(root, memo.codeDirs)`:
  - Calls `toPosix(path.relative(root, absDir))`.
  - Sets the package to nothing (`undefined`).
  - Tries to updates the package to `manifest(absDir)`; if that fails, skips to the next iteration.
  - When `!(typeof pkg.name !== "string" || !pkg.name.trim())`:
    - Trims whitespace from `pkg.name`.
    - Sets the package stamp to statStampMemo(path.join(absDir, "package.json"), memo)?.stamp ?? ".
    - Appends ``${pkgName}\0${relDir}\0${pkgStamp}`` to the sig parts.
    - Saves the package name in the map.
- Walks through each directory direction in `["", ...memo.codeDirs]`:
  - Sets the abs directory to `path.join(root, dirRel)` when the directory direction exists, otherwise the root.
  - Walks through each manifest name in `["Cargo.toml", "foundry.toml", ...PYTEST_CONFIG_FILES]`:
    - Builds a temporary path alongside the destination.
    - Calls `statStampMemo(manifestAbs, memo)`.
    - When the st exists:
      - If the pytest config files (`PYTEST_CONFIG_FILES`) already contains the manifest name, appends "python-imports-v5" to the sig parts.
      - If the manifest name is "Cargo.toml", appends "rust-paths-v3" to the sig parts.
      - Appends ``poly\0${dirRel}${manifestName}\0${st.stamp}\0${fileDigestM…` to the sig parts.
- Calls `createHash("sha256").update(sigParts.sort().join("\n")).digest("hex").slice(0, 16)`.
- Updates `memo.workspaceMap = map`.
- Updates `memo.workspaceList = [...map.values()].sort((a, b) => b.relDir.length - a.relDir…`.
- Updates `memo.workspaceSig = sig`.
- Returns `map` and `sig`.

*Source: [cache.ts:712–757](../../../../../packages/vibestack/src/qa/cache.ts#L712-L757)*

### `internFileId(root, file, memo)`

*Takes `root` (text), `file` (text), and `memo` (`QaFingerprintMemo`); returns number.*

```mermaid
flowchart TD
    s1(["internFileId"])
    s2["memo.fileIds.get(file)"]
    s1 --> s2
    s3{"the existing is present?"}
    s2 --> s3
    s4["Return existing"]
    s3 -- "Yes" --> s4
    s5{"the memo's workspace list is missing?"}
    s3 --> s5
    s6["getWorkspaceMap(root, memo)"]
    s5 -- "Yes" --> s6
    s7["Set ID"]
    s5 --> s7
    s8["Stores file → id in memo.fileIds"]
    s7 --> s8
    s9["Appends file to memo.idToFile"]
    s8 --> s9
    s10["Appends undefined to memo.idToDigestLine"]
    s9 --> s10
    s11["Appends undefined to memo.idToDirectIds"]
    s10 --> s11
    s12["Set package index"]
    s11 --> s12
    s13["Set ws list"]
    s12 --> s13
    s14["For let i = 0; i wsList.length; i++"]
    s13 --> s14
    s15["Appends pkgIdx to memo.idToPkgIdx"]
    s14 --> s15
    s16(["Return id"])
    s15 --> s16
```

- Calls `memo.fileIds.get(file)`.
- Returns the existing if the existing is present.
- If the memo's workspace list is missing, calls `getWorkspaceMap(root, memo)`.
- Sets the ID to the memo's ID to file length.
- Saves the file in the memo's file IDs.
- Appends the file to the memo's ID to file.
- Appends nothing (`undefined`) to the memo's ID to digest line.
- Appends nothing (`undefined`) to the memo's ID to direct IDs.
- Sets the package index to -1.
- Sets the ws list to the memo's workspace list (falling back to an empty list).
- For let i = 0; i < wsList.length; i++:
  - When the file starts with `${wsList[i].relDir}/`:
    - Updates the package index to `i`.
    - Exits the loop.
- Appends the package index to the memo's ID to package index.
- Returns the ID.

*Source: [cache.ts:759–778](../../../../../packages/vibestack/src/qa/cache.ts#L759-L778)*

### `digestLineForId(root, id, memo)`

*Takes `root` (text), `id` (number), and `memo` (`QaFingerprintMemo`); returns text.*

- Sets the line to `memo.idToDigestLine[id]`.
- Returns the line if the line is present.
- Sets the file to `memo.idToFile[id]`.
- Calls `fileDigestMemo(root, path.join(root, file), memo)`.
- Updates the line to ``\0CODE\0${file}\0${digest}``.
- Updates `memo.idToDigestLine[id] = line`.
- Returns the line.

*Source: [cache.ts:780–788](../../../../../packages/vibestack/src/qa/cache.ts#L780-L788)*

### `cargoTargets(root, file, memo)`

*Takes `root` (text), `file` (text), and `memo` (`QaFingerprintMemo`); returns list of text.*

```mermaid
flowchart TD
    s1(["cargoTargets"])
    s2["Set targets"]
    s1 --> s2
    s3["Gets the parent directory of path.join(root, …"]
    s2 --> s3
    s4{"the file ends with .rs?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6(["Return targets"])
    s4 --> s6
```

- Sets the targets to an empty list.
- Gets the parent directory of `path.join(root, file)`.
- When the file ends with ".rs":
  - For let base = dir; ; base = path.dirname(base):
    - Builds a temporary path alongside the destination.
    - If `isFileMemo(manifest, memo)`, appends `toPosix(path.relative(root, manifest))` to the targets.
    - If the base is the root or the base is `path.dirname(base)`, exits the loop.
- Otherwise:
  - When `path.basename(file)` is "Cargo.toml":
    - Builds a temporary path alongside the destination.
    - Calls `untrackedRustInput(root, manifest)`.
    - When the issue exists:
      - Saves the file in `(memo.unresolvedInput ??= new Map())`.
      - Returns the targets.
    - Calls `cargoInputs(manifest)`.
    - Walks through each input in `["build.rs", library, ...paths.map((dep) => path.join(dep, …`:
      - Resolves path from `dir` / `input`.
      - Calls `resolveExactWithinRoot(root, candidate, memo)`.
      - When the target exists:
        - Appends the target to the targets.
      - Otherwise:
        - If `isFileMemo(candidate, memo)`, saves the file in `(memo.unresolvedInput ??= new Map())`.
- Returns the targets.

*Source: [cache.ts:790–815](../../../../../packages/vibestack/src/qa/cache.ts#L790-L815)*

### `directImportIdsOf(root, id, memo)`

*Takes `root` (text), `id` (number), and `memo` (`QaFingerprintMemo`); returns list of number.*

- Sets the IDs to `memo.idToDirectIds[id]`.
- Returns the IDs if the IDs is present.
- Sets the file to `memo.idToFile[id]`.
- Calls `directImportsOf(root, file, memo)`.
- Updates the IDs to `targets.map((target) => internFileId(root, target, memo))`.
- If the file ends with ".rs" or the file ends with "Cargo.toml", updates the IDs to `[...ids, ...cargoTargets(root, file, memo).map((target) => …`.
- Updates `memo.idToDirectIds[id] = ids`.
- Returns the IDs.

*Source: [cache.ts:817–828](../../../../../packages/vibestack/src/qa/cache.ts#L817-L828)*

### `resolveLocalCandidate(root, candidateBase, memo)`

*Takes `root` (text), `candidateBase` (text), and `memo` (`QaFingerprintMemo`); returns optional text.*

```mermaid
flowchart TD
    s1(["resolveLocalCandidate"])
    s2["Set try candidates"]
    s1 --> s2
    s3{"isFileMemo(candidateBase, memo)?"}
    s2 --> s3
    s4["Appends candidateBase to tryCandidates"]
    s3 -- "Yes" --> s4
    s5["For each candidate in tryCandidates"]
    s3 --> s5
    s6(["Return undefined"])
    s5 --> s6
```

- Sets the try candidates to an empty list.
- When `isFileMemo(candidateBase, memo)`:
  - Appends the candidate base to the try candidates.
- Otherwise:
  - Calls `/\.([cm]?)js(x?)$/.exec(candidateBase)`.
  - When the js swap exists:
    - Calls `candidateBase.slice(0, jsSwap.index)`.
    - Sets the kind to `jsSwap[1]`.
    - Sets the jsx to `jsSwap[2]`.
    - When the jsx exists:
      - Appends ``${prefix}.${kind}tsx`` to the try candidates.
    - Otherwise:
      - When the kind exists:
        - Appends ``${prefix}.${kind}ts`` to the try candidates.
      - Otherwise:
        - Appends ``${prefix}.ts`` to the try candidates.
  - When `!KNOWN_EXACT_EXT_RE.test(candidateBase)`:
    - Walks through each suffix in the import suffixes (`IMPORT_SUFFIXES`):
      - If the suffix exists, appends `candidateBase + suffix` to the try candidates.
- Walks through each candidate in the try candidates:
  - When `isFileMemo(candidate, memo)`:
    - Calls `realPathMemo(candidate, memo)`.
    - When the real is set:
      - Calls `toPosix(path.relative(root, real))`.
      - If the direction exists or the direction starts with "../" or the direction is absolute, if `!(rel.includes("/node_modules/") || rel.startsWith("node_modules/"))`, returns the direction if `!(rel.startsWith(".cache/") || rel.startsWith(".spec-cache/"))`.
- Returns nothing (`undefined`).

*Source: [cache.ts:830–868](../../../../../packages/vibestack/src/qa/cache.ts#L830-L868)*

### `resolveLocalImport(root, fromAbs, specifier, memo)`

*Takes `root` (text), `fromAbs` (text), `specifier` (text), and `memo` (`QaFingerprintMemo`); returns optional text.*

Sets the clean spec to `specifier.split(/[?#]/, 1)[0]`, then delegates to `resolveLocalCandidate(root, path.resolve(path.dirname(fromAbs), cleanSpec), memo)`.

*Source: [cache.ts:870–873](../../../../../packages/vibestack/src/qa/cache.ts#L870-L873)*

### `pickExportTargets(node, out)`

*Takes `node` and `out` (list of text).*

```mermaid
flowchart TD
    s1(["pickExportTargets"])
    s2{"the node is a string?"}
    s1 --> s2
    s3["Appends node to out"]
    s2 -- "Yes" --> s3
    s4{"the node is missing or the node is not an o…?"}
    s2 --> s4
    s5["Return void"]
    s4 -- "Yes" --> s5
    s6["For each [condition, target] in Object.entrie…"]
    s4 --> s6
```

- When the node is a string:
  - Appends the node to the out.
  - Returns.
- Returns if the node is missing or the node is not an object.
- Walks through each entry (`condition` and `target`) in `Object.entries(node)`:
  - If the condition does not start with ".", calls `pickExportTargets(target, out)`.

*Source: [cache.ts:875–884](../../../../../packages/vibestack/src/qa/cache.ts#L875-L884)*

### `resolvePackageExportPaths(pkg, subpath)`

*Takes `pkg` (`WorkspacePkgInfo`) and `subpath` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["resolvePackageExportPaths"])
    s2["Set targets"]
    s1 --> s2
    s3["Set exp"]
    s2 --> s3
    s4{"the exp exists and the exp is an object and…?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6{"the targets is empty?"}
    s4 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8(["Return [...new Set(targets)]"])
    s6 --> s8
```

- Sets the targets to an empty list.
- Sets the exp to the package's exports.
- When the exp exists and the exp is an object and `Object.keys(exp).some((key) => key.startsWith("."))`:
  - Sets the rec to the exp.
  - When `Object.hasOwn(rec, subpath)`:
    - Calls `pickExportTargets(rec[subpath], targets)`.
  - Otherwise:
    - Walks through each entry (`pattern` and `val`) in `Object.entries(rec)`:
      - Calls `pattern.indexOf("*")`.
      - When `!(star < 0)`:
        - Calls `pattern.slice(0, star)`.
        - Calls `pattern.slice(star + 1)`.
        - When the subpath starts with prefix and the subpath ends with suffix and the subpath's length is at least `prefix.length + suffix.length`:
          - Calls `subpath.slice(prefix.length, subpath.length - suffix.length)`.
          - Sets the raw to an empty list.
          - Calls `pickExportTargets(val, raw)`.
          - Walks through each item in the raw:
            - Appends `item.replaceAll("*", matched)` to the targets.
- Otherwise:
  - If the subpath is ".", calls `pickExportTargets(exp, targets)`.
- When the targets is empty:
  - When the subpath is ".":
    - If `pkg.module`, appends the package's module to the targets.
    - If `pkg.main`, appends the package's main to the targets.
    - Appends "./src/index.ts" to the targets.
  - Otherwise:
    - Calls `subpath.slice(2)`.
    - Appends the subpath to the targets.
- Returns `[...new Set(targets)]`.

*Source: [cache.ts:886–921](../../../../../packages/vibestack/src/qa/cache.ts#L886-L921)*

### `resolveWorkspaceImport(root, specifier, workspaceMap, memo)`

*Takes `root` (text), `specifier` (text), `workspaceMap` (map from text to `WorkspacePkgInfo`), and `memo` (`QaFingerprintMemo`); returns list of text.*

```mermaid
flowchart TD
    s1(["resolveWorkspaceImport"])
    s2["Set clean spec"]
    s1 --> s2
    s3["Set package name"]
    s2 --> s3
    s4["Set rest"]
    s3 --> s4
    s5{"the clean spec starts with @?"}
    s4 --> s5
    s6["cleanSpec.indexOf(/)"]
    s5 -- "Yes" --> s6
    s7["workspaceMap.get(pkgName)"]
    s5 --> s7
    s8{"the package is missing?"}
    s7 --> s8
    s9["Return []"]
    s8 -- "Yes" --> s9
    s10["Set subpath"]
    s8 --> s10
    s11["resolvePackageExportPaths(pkg, subpath)"]
    s10 --> s11
    s12["Set resolved"]
    s11 --> s12
    s13["For each target in exportTargets"]
    s12 --> s13
    s14(["Return [...resolved]"])
    s13 --> s14
```

- Sets the clean spec to `specifier.split(/[?#]/, 1)[0]`.
- Sets the package name to nothing (`undefined`).
- Sets the rest to "".
- When the clean spec starts with "@":
  - Calls `cleanSpec.indexOf("/")`.
  - Returns an empty list if the first slash is below 0.
  - Calls `cleanSpec.indexOf("/", firstSlash + 1)`.
  - When the second slash is below 0:
    - Updates the package name to the clean spec.
  - Otherwise:
    - Updates the package name to `cleanSpec.slice(0, secondSlash)`.
    - Updates the rest to `cleanSpec.slice(secondSlash + 1)`.
- Otherwise:
  - Calls `cleanSpec.indexOf("/")`.
  - When the first slash is below 0:
    - Updates the package name to the clean spec.
  - Otherwise:
    - Updates the package name to `cleanSpec.slice(0, firstSlash)`.
    - Updates the rest to `cleanSpec.slice(firstSlash + 1)`.
- Looks up the package name in the workspace map.
- Returns an empty list if the package is missing.
- Sets the subpath to ``./${rest}`` when the rest exists, otherwise ".".
- Calls `resolvePackageExportPaths(pkg, subpath)`.
- Sets the resolved to `new Set<string>()`.
- Walks through each target in the export targets:
  - When the target starts with ".":
    - Resolves path from `pkg.absDir` / `target`.
    - Calls `resolveLocalCandidate(root, candidate, memo)`.
    - If the hit exists, adds the hit to the resolved.
    - Calls `/^\.\/dist\/(.+)$/.exec(target)`.
    - When the dist match exists:
      - Resolves path from `pkg.absDir` / `"src"` / `distMatch[1]`.
      - Calls `resolveLocalCandidate(root, srcCandidate, memo)`.
      - If the source hit exists, adds the source hit to the resolved.
- Returns `[...resolved]`.

*Source: [cache.ts:923–972](../../../../../packages/vibestack/src/qa/cache.ts#L923-L972)*

### `resolveExactWithinRoot(root, candidate, memo)`

*Takes `root` (text), `candidate` (text), and `memo` (`QaFingerprintMemo`); returns optional text.*

```mermaid
flowchart TD
    s1(["resolveExactWithinRoot"])
    s2{"!isFileMemo(candidate, memo)?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["realPathMemo(candidate, memo)"]
    s2 --> s4
    s5{"the real is not set?"}
    s4 --> s5
    s6["Return undefined"]
    s5 -- "Yes" --> s6
    s7["toPosix(path.relative(root, real))"]
    s5 --> s7
    s8{"the direction is missing or the direction s…?"}
    s7 --> s8
    s9["Return undefined"]
    s8 -- "Yes" --> s9
    s10{"rel.includes(/node_modules/) or the directi…?"}
    s8 --> s10
    s11["Return undefined"]
    s10 -- "Yes" --> s11
    s12{"the direction starts with .cache/ or the di…?"}
    s10 --> s12
    s13["Return undefined"]
    s12 -- "Yes" --> s13
    s14(["Return rel"])
    s12 --> s14
```

- Returns nothing (`undefined`) if `!isFileMemo(candidate, memo)`.
- Calls `realPathMemo(candidate, memo)`.
- Returns nothing (`undefined`) if the real is not set.
- Calls `toPosix(path.relative(root, real))`.
- Returns nothing (`undefined`) if the direction is missing or the direction starts with "../" or the direction is absolute.
- Returns nothing (`undefined`) if `rel.includes("/node_modules/")` or the direction starts with "node_modules/".
- Returns nothing (`undefined`) when the direction starts with ".cache/" or the direction starts with ".spec-cache/", otherwise returns the direction.

*Source: [cache.ts:974–983](../../../../../packages/vibestack/src/qa/cache.ts#L974-L983)*

### `findEnclosingManifestDir(root, absFile, manifestFile)`

*Takes `root` (text), `absFile` (text), and `manifestFile` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["findEnclosingManifestDir"])
    s2["Resolves path from root"]
    s1 --> s2
    s3["Gets the parent directory of absFile"]
    s2 --> s3
    s4["For ; ;"]
    s3 --> s4
```

- Resolves path from `root`.
- Gets the parent directory of `absFile`.
- For ; ; :
  - Returns the directory if `fs.existsSync(path.join(dir, manifestFile))`.
  - Returns nothing (`undefined`) if the directory is the real root.
  - Gets the parent directory of `dir`.
  - Returns nothing (`undefined`) if the parent is the directory or the parent does not start with realRoot.
  - Updates the directory to the parent.

*Source: [cache.ts:985–995](../../../../../packages/vibestack/src/qa/cache.ts#L985-L995)*

### `scriptResolver(root, file, memo)`

*Takes `root` (text), `file` (text), and `memo` (`QaFingerprintMemo`); returns function returning text or `null)` or none.*

```mermaid
flowchart TD
    s1(["scriptResolver"])
    s2["memo.scriptResolvers ??= new Map()"]
    s1 --> s2
    s3["Set resolvers"]
    s2 --> s3
    s4["Gets the parent directory of file"]
    s3 --> s4
    s5["resolvers.get(sourceDir)"]
    s4 --> s5
    s6{"the cached is present?"}
    s5 --> s6
    s7["Return cached"]
    s6 -- "Yes" --> s7
    s8["findEnclosingManifestDir(root, file, tsconfig…"]
    s6 --> s8
    s9{"the directory exists and the resolvers does…?"}
    s8 --> s9
    s10["tsApi()"]
    s9 -- "Yes" --> s10
    s11["Set resolve"]
    s9 --> s11
    s12["Stores sourceDir → resolve in resolvers"]
    s11 --> s12
    s13(["Return resolve"])
    s12 --> s13
```

- Updates `memo.scriptResolvers ??= new Map()`.
- Sets the resolvers to the memo's script resolvers.
- Gets the parent directory of `file`.
- Looks up the source directory in the resolvers.
- Returns the cached if the cached is present.
- Calls `findEnclosingManifestDir(root, file, "tsconfig.json")`.
- When the directory exists and the resolvers does not contain the directory:
  - Calls `tsApi()`.
  - Sets the options to `ts.getParsedCommandLineOfConfigFile(path.join(dir, "tsconfig.json"), {}, { ...ts.sy…`.
  - When `options?.paths` or `options?.baseUrl`:
    - Calls `ts.createModuleResolutionCache(dir, (name) => name, options)`.
    - Saves the directory in the resolvers.
  - Otherwise:
    - Saves the directory in the resolvers.
- Sets the resolve to `dir ? resolvers.get(dir)` (falling back to `null : null`).
- Saves the source directory in the resolvers.
- Returns the resolve.

*Source: [cache.ts:997–1021](../../../../../packages/vibestack/src/qa/cache.ts#L997-L1021)*

### `bareImportTargets(root, file, name, memo)`

*Takes `root` (text), `file` (text), `name` (text), and `memo` (`QaFingerprintMemo`); returns list of text.*

- Sets the imports to the memo's workspace imports (falling back to `= new Map<string, readonly string[]>()`).
- Looks up the name in the imports.
- When the targets is missing:
  - Updates the targets to `resolveWorkspaceImport(root, name, getWorkspaceMap(root, me…`.
  - Saves the name in the imports.
- Calls `scriptResolver(root, file, memo)?.(name, file)`.
- Returns `local ? [local, ...targets] : targets`.

*Source: [cache.ts:1023–1032](../../../../../packages/vibestack/src/qa/cache.ts#L1023-L1032)*

### `sameAliases(root, file, entry, memo)`

*Takes `root` (text), `file` (text), `entry` (`QaCachedFileEntry`), and `memo` (`QaFingerprintMemo`); returns yes/no flag.*

Returns true if `!entry.scriptAliases?.length`, if the file ends with ".py", checks whether every item in the entry's script aliases `([candidate, target]) => candidate === "" ? JSON.stringify(…`, and checks whether every item in the entry's script aliases `([name, target]) => { const resolved = name.startsWith("./"…`.

*Source: [cache.ts:1034–1046](../../../../../packages/vibestack/src/qa/cache.ts#L1034-L1046)*

### `getCargoPackageName(cargoDir, memo)`

*Takes `cargoDir` (text) and `memo` (`QaFingerprintMemo`); returns text or none.*

```mermaid
flowchart TD
    s1(["getCargoPackageName"])
    s2["memo.cargoPackageNames ??= new Map()"]
    s1 --> s2
    s3["memo.cargoPackageNames.get(cargoDir)"]
    s2 --> s3
    s4{"the cached is present?"}
    s3 --> s4
    s5["Return cached"]
    s4 -- "Yes" --> s5
    s6["Set result"]
    s4 --> s6
    s7["Protected scope + error handlers"]
    s6 --> s7
    s8["Stores cargoDir → result in memo.cargoPackage…"]
    s7 --> s8
    s9(["Return result"])
    s8 --> s9
```

- Updates `memo.cargoPackageNames ??= new Map()`.
- Calls `memo.cargoPackageNames.get(cargoDir)`.
- Returns the cached if the cached is present.
- Sets the result to nothing (`null`).
- Tries the following:
  - Reads file `path.join(cargoDir, "Cargo.toml")`.
  - Sets the in package to false.
  - Walks through each raw line in `text.split(/\r?\n/)`:
    - Trims whitespace from `rawLine.replace(/#.*$/, "")`.
    - When the line exists:
      - When the line starts with "[":
        - Updates the in package to `/^\[package\]$/i.test(line)`.
        - Skips to the next iteration.
      - When the in package exists:
        - Calls `/^name\s*=\s*["']([^"']+)["']/.exec(line)`.
        - When `m` exists:
          - Updates the result to `m[1]!.trim().replaceAll("-", "_")`.
          - Exits the loop.
  On failure: handles it with ``.
- Saves the cargo directory in the memo's cargo package names.
- Returns the result.

*Source: [cache.ts:1048–1073](../../../../../packages/vibestack/src/qa/cache.ts#L1048-L1073)*

### `getCargoWorkspaceCrates(root, memo)`

*Takes `root` (text) and `memo` (`QaFingerprintMemo`); returns map from text to text.*

- Returns the memo's cargo workspace crates if `memo.cargoWorkspaceCrates`.
- Sets the crates to `new Map<string, string>()`.
- Sets the seen dirs to `new Set<string>()`.
- Helper **`registerCrateDir(crateDir)`:**
  - Resolves path from `crateDir`.
  - Returns if the seen dirs already contains the resolved.
  - Adds the resolved to the seen dirs.
  - Builds a temporary path alongside the destination.
  - Returns if `!isFileMemo(cargoPath, memo)`.
  - Calls `getCargoPackageName(resolved, memo)`.
  - When the package name exists:
    - Sets the source directory to `path.join(resolved, "src")` when `fs.existsSync(path.join(resolved, "src"))`, otherwise the resolved.
    - Saves the package name in the crates.
  - Builds a temporary path alongside the destination.
  - If `isFileMemo(path.join(genDir, "Cargo.toml"), memo)`, calls `registerCrateDir(genDir)`.
  - Tries the following:
    - Reads file `cargoPath`.
    - Walks through each `m` in `text.matchAll(/\bpath\s*=\s*["']([^"']+)["']/g)`:
      - Resolves path from `resolved` / `m[1]!`.
      - Calls `toPosix(path.relative(root, depDir))`.
      - If the direction exists and the direction does not start with "../" and the direction is not absolute and `isFileMemo(path.join(depDir, "Cargo.toml"), memo)`, calls `registerCrateDir(depDir)`.
    On failure: handles it with ``.
- Calls `registerCrateDir(root)`.
- Builds a temporary path alongside the destination.
- When `isFileMemo(rootCargo, memo)`:
  - Tries the following:
    - Reads file `rootCargo`.
    - Walks through each pat in `parseTomlStringArray(text, /^\[workspace\]$/i, "members")`:
      - When `!pat.includes("*")`:
        - Calls `registerCrateDir(path.join(root, pat))`.
      - Otherwise:
        - Walks through each found in `fs.globSync(pat, { cwd: root })`:
          - Calls `registerCrateDir(path.join(root, found))`.
    On failure: handles it with ``.
- Updates `memo.codeDirs ??= discoverCodeDirs(root)`.
- Walks through each directory direction in the memo's code dirs:
  - If the directory direction exists, calls `registerCrateDir(path.join(root, dirRel))`.
- Updates `memo.cargoWorkspaceCrates = crates`.
- Returns the crates.

*Source: [cache.ts:1075–1127](../../../../../packages/vibestack/src/qa/cache.ts#L1075-L1127)*

### `resolveRustModulePath(root, baseDir, segments, memo, found)`

*Takes `root` (text), `baseDir` (text), `segments` (list of text), `memo` (`QaFingerprintMemo`), and `found` (set of text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["resolveRustModulePath"])
    s2["Set matched"]
    s1 --> s2
    s3["For let len = segments.length; len = 1; len--"]
    s2 --> s3
    s4(["Return matched"])
    s3 --> s4
```

- Sets the matched to false.
- For let len = segments.length; len >= 1; len--:
  - Calls `segments.slice(0, len)`.
  - Calls `resolveExactWithinRoot(root, path.join(baseDir, ...sub.slice(0, -1), `${sub[sub.length …`.
  - When the as file exists:
    - Adds the as file to the found.
    - Updates the matched to true.
    - Exits the loop.
  - Calls `resolveExactWithinRoot(root, path.join(baseDir, ...sub, "mod.rs"), memo)`.
  - When the as mod exists:
    - Adds the as mod to the found.
    - Updates the matched to true.
    - Exits the loop.
- Returns the matched.

*Source: [cache.ts:1129–1153](../../../../../packages/vibestack/src/qa/cache.ts#L1129-L1153)*

### `extractRustImports(root, absFile, text, raw, memo, found)`

*Takes `root` (text), `absFile` (text), `text` (text), `raw` (text), `memo` (`QaFingerprintMemo`), and `found` (set of text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["extractRustImports"])
    s2["Set unresolved"]
    s1 --> s2
    s3["Gets the parent directory of absFile"]
    s2 --> s3
    s4["Gets the file name of absFile"]
    s3 --> s4
    s5["baseName.replace(/\.rs$/, )"]
    s4 --> s5
    s6["Set is mod entry"]
    s5 --> s6
    s7["For each { candidates, explicit } in rustModu…"]
    s6 --> s7
    s8["findEnclosingManifestDir(root, absFile, Cargo…"]
    s7 --> s8
    s9["Set crate source directory"]
    s8 --> s9
    s10["Set crate package name"]
    s9 --> s10
    s11["getCargoWorkspaceCrates(root, memo)"]
    s10 --> s11
    s12["For each { path: [origin, ...segments]… in ru…"]
    s11 --> s12
    s13(["Return unresolved"])
    s12 --> s13
```

- Sets the unresolved to false.
- Gets the parent directory of `absFile`.
- Gets the file name of `absFile`.
- Calls `baseName.replace(/\.rs$/, "")`.
- Sets the is mod entry to baseName === "lib.rs" || baseName === "main.rs" || baseName === "mod.rs.
- Walks through each item in `rustModules(absFile, raw, text)`:
  - Finds the entry in `candidates.map((candidate) => resolveExactWithinRoot(root, candidate, memo))` `Boolean`.
  - When the hit exists:
    - Adds the hit to the found.
  - Otherwise:
    - If the explicit exists, updates the unresolved to true.
- Calls `findEnclosingManifestDir(root, absFile, "Cargo.toml")`.
- Sets the crate source directory to whether the cargo directory exists and `fs.existsSync(path.join(cargoDir, "src")) ? path.join(cargoDir, "src") …`.
- Sets the crate package name to `getCargoPackageName(cargoDir, memo)` when the cargo directory exists, otherwise nothing (`null`).
- Calls `getCargoWorkspaceCrates(root, memo)`.
- Walks through each item in `rustPaths(text, true)`:
  - Filters the segments to items where the seg is not "*".
  - When the origin is "super":
    - Sets the super directory to `path.dirname(dir)` when the is mod entry exists, otherwise the directory.
    - If `!resolveRustModulePath(root, superDir, segs, memo, found)`, calls `resolveRustModulePath(root, path.dirname(dir), segs, memo, found)`.
  - Otherwise:
    - When the origin is "self":
      - Calls `resolveRustModulePath(root, isModEntry ? dir : path.join(dir, stem), segs, memo, found)`.
    - Otherwise:
      - When the origin exists:
        - Sets the target to the crate source directory when the origin is "crate" or the origin is the crate package name, otherwise `workspaceCrates.get(o…`.
        - When the target exists:
          - Calls `resolveRustModulePath(root, target, segs, memo, found)`.
          - When the resolved is missing or the origin is not "crate":
            - Calls `resolveExactWithinRoot(root, path.join(target, "lib.rs"), memo)`.
            - If the lib exists, adds the lib to the found.
- Returns the unresolved.

*Source: [cache.ts:1155–1200](../../../../../packages/vibestack/src/qa/cache.ts#L1155-L1200)*

### `pytestSettings(file, memo)`

*Takes `file` (text) and `memo` (`QaFingerprintMemo`); returns optional `PytestSettings`.*

Sets the cache to the memo's pytest settings (falling back to `= new Map()`), if the cache does not contain the file, saves the file in the cache, and looks up the file in the cache.

*Source: [cache.ts:1204–1208](../../../../../packages/vibestack/src/qa/cache.ts#L1204-L1208)*

### `parsePytestSettings(name, text)`

*Takes `name` (text) and `text` (text); returns optional `PytestSettings`.*

```mermaid
flowchart TD
    s1(["parsePytestSettings"])
    s2["Set words(value)"]
    s1 --> s2
    s3{"the name ends with .toml?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5["Set section"]
    s3 --> s5
    s6["Maps each item of text.split(/\r?\n/) ((s) = …"]
    s5 --> s6
    s7["Finds the index in lines ((s) = s.trim() === …"]
    s6 --> s7
    s8["Set settings"]
    s7 --> s8
    s9{"the start is below 0?"}
    s8 --> s9
    s10["Return name.endsWith(pytest.ini) ? settings…"]
    s9 -- "Yes" --> s10
    s11["Set collecting"]
    s9 --> s11
    s12["For each line in lines.slice(start + 1)"]
    s11 --> s12
    s13(["Return settings"])
    s12 --> s13
```

- Helper **`words(value)`** — Transforms each item of `[...value.matchAll(/"([^"]+)"|'([^']+)'|(\S+)/g)]`.
- When the name ends with ".toml":
  - Tries the following:
    - Calls `parseToml(text)`.
    - Sets the table to whether the toml's tool is a record and `toml.tool.pytest` when the name is "pyproject.toml", otherwise the toml's pytest.
    - Returns whether the name is `"pyproject.toml" ? undefined : { paths: [], addopts: "" }` if the table is not a record.
    - Sets `{ pythonpath, addopts }` to the table's ini options when the table's ini options is a record, otherwise the table.
    - Sets the paths to `pythonpath.map(String)` when the pythonpath is an array, otherwise `words(String(pythonpath ?? ""))`.
    - Returns `{ paths, addopts: Array.isArray(addopts) ? addopts.join(" ") : String(addopts ?? "") }`.
    On failure:
      - Returns nothing (`undefined`).
- Sets the section to "[tool:pytest]" when the name is "setup.cfg", otherwise "[pytest]".
- Transforms each item of `text.split(/\r?\n/)`.
- Finds the position in the lines where `s.trim()` is the section.
- Sets the settings to `{ paths: [], addopts: "" }`.
- Returns `name.endsWith("pytest.ini") ? settings : undefined` if the start is below 0.
- Sets the collecting to "".
- Walks through each line in `lines.slice(start + 1)`:
  - When the line exists:
    - If `line.trimStart().startsWith("[")`, exits the loop.
    - Calls `/^\s*(\w+)\s*[:=]\s*(.*)$/.exec(line)`.
    - If the key exists or `!/^\s/.test(line)`, updates the collecting to key?.[1] ?? ".
    - Sets the value to `key?.[2]` (falling back to the line).
    - If the collecting is "pythonpath", appends `...words(value)` to the settings' paths.
    - If the collecting is "addopts", updates `settings.addopts += " " + value`.
- Returns the settings.

*Source: [cache.ts:1210–1240](../../../../../packages/vibestack/src/qa/cache.ts#L1210-L1240)*

### `volatilePytestOptions(value)`

*Takes `value` (text); returns yes/no flag.*

Delegates to `/(?:^|[\s'"])(?:@|-c|--config-file\b|--(?:lf|last-failed|sw|stepwise)\b|-p(?!\s*no:)|(?…`.

*Source: [cache.ts:1242–1244](../../../../../packages/vibestack/src/qa/cache.ts#L1242-L1244)*

### `pytestPaths(root, dir, memo)`

*Takes `root` (text), `dir` (text), and `memo` (`QaFingerprintMemo`); returns list of text.*

```mermaid
flowchart TD
    s1(["pytestPaths"])
    s2["memo.pythonPaths ??= new Map()"]
    s1 --> s2
    s3["memo.pythonPaths.get(dir)"]
    s2 --> s3
    s4{"the cached exists?"}
    s3 --> s4
    s5["Return cached"]
    s4 -- "Yes" --> s5
    s6["Set paths"]
    s4 --> s6
    s7["For each name in PYTEST_CONFIG_FILES"]
    s6 --> s7
    s8["paths ??= dir === root // path.dirname(dir) =…"]
    s7 --> s8
    s9["Stores dir → paths in memo.pythonPaths"]
    s8 --> s9
    s10(["Return paths"])
    s9 --> s10
```

- Updates `memo.pythonPaths ??= new Map()`.
- Calls `memo.pythonPaths.get(dir)`.
- Returns the cached if the cached exists.
- Sets the paths to nothing (`undefined`).
- Walks through each name in the pytest config files (`PYTEST_CONFIG_FILES`):
  - Builds a temporary path alongside the destination.
  - When `resolveExactWithinRoot(root, file, memo)`:
    - Sets the entries to `pytestSettings(file, memo)?.paths`.
    - When the entries exists:
      - Updates the paths to `entries.map((p) => path.resolve(dir, p))`.
      - Exits the loop.
- Updates `paths ??= dir === root || path.dirname(dir) === dir ? [] : pytestPath…`.
- Saves the directory in the memo's python paths.
- Returns the paths.

*Source: [cache.ts:1246–1263](../../../../../packages/vibestack/src/qa/cache.ts#L1246-L1263)*

### `resolvePythonModule(base, parts, resolve)`

*Takes `base` (text), `parts` (list of text), and `resolve` (optional function returning text); returns optional text.*

- For let len = parts.length; len > 0; len--:
  - Builds a temporary path alongside the destination.
  - Sets the file to `resolve(path.join(stem, "__init__.py"))` (falling back to `resolve(stem + ".py")`).
  - Returns the file if the file exists.
- Returns nothing (`undefined`).

*Source: [cache.ts:1265–1272](../../../../../packages/vibestack/src/qa/cache.ts#L1265-L1272)*

### `extractPythonImports(root, absFile, text, memo, found, aliases?)`

*Takes `root` (text), `absFile` (text), `text` (text), `memo` (`QaFingerprintMemo`), `found` (set of text), and optional `aliases` (map from text to text or none); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["extractPythonImports"])
    s2["Gets the parent directory of absFile"]
    s1 --> s2
    s3["findEnclosingManifestDir(root, absFile, pypro…"]
    s2 --> s3
    s4["/(?:^/\/)tests?\//(?:^/\/)(?:conftest/test_[^…"]
    s3 --> s4
    s5["pytestPaths(root, dir, memo)"]
    s4 --> s5
    s6["Stores → JSON.stringify([configured, process.…"]
    s5 --> s6
    s7["Set search bases"]
    s6 --> s7
    s8["Set external"]
    s7 --> s8
    s9["Set resolve(candidate)"]
    s8 --> s9
    s10["Splits text on \n"]
    s9 --> s10
    s11["Set code"]
    s10 --> s11
    s12["pythonImports(code)"]
    s11 --> s12
    s13["pytestPlugins(lines, code)"]
    s12 --> s13
    s14["For each module in plugins.modules"]
    s13 --> s14
    s15["For each { module, member } in imports"]
    s14 --> s15
    s16(["Return external // plugins.dynamic // impo…"])
    s15 --> s16
```

- Gets the parent directory of `absFile`.
- Calls `findEnclosingManifestDir(root, absFile, "pyproject.toml")`.
- Calls `/(?:^|\/)tests?\/|(?:^|\/)(?:conftest|test_[^/]+|[^/]+_test)\.py$/.test(toPosix(path.re…`.
- Calls `pytestPaths(root, dir, memo)`.
- Saves "" in the aliases.
- Sets the search bases to `[...new Set([ ...(testFile && !isFileMemo(path.join(dir, "__init__.py"), memo) ? [d…`.
- Sets the external to false.
- Helper **`resolve(candidate)`:**
  - Calls `toPosix(path.relative(root, candidate))`.
  - When the direction starts with "../" or the direction is absolute:
    - Updates the external to true.
    - Returns nothing (`undefined`).
  - Calls `resolveExactWithinRoot(root, candidate, memo)`.
  - If the hit is missing and `isFileMemo(candidate, memo)`, updates the external to true.
  - Saves the direction in the aliases.
  - Returns the hit.
- Splits `text` on "\n".
- Sets the code to `scanPythonLines(lines).code`.
- Calls `pythonImports(code)`.
- Calls `pytestPlugins(lines, code)`.
- Walks through each module in the plugins' modules:
  - Appends `{ module }` to the imports.
- Walks through each item in the imports:
  - Sets the dots to `/^\.+/.exec(module)?.[0].length` (falling back to 0).
  - Filters `module.split(".")` to items `Boolean`.
  - Sets the bases to `[path.resolve(dir, "../".repeat(dots - 1))]` when the dots exists, otherwise the search bases.
  - Walks through each base in the bases:
    - Calls `resolvePythonModule(base, parts, resolve)`.
    - Sets the child to whether the member exists and `resolvePythonModule(base, [...parts, member], resolve)`.
    - When the hit exists or the child exists:
      - If the hit exists, adds the hit to the found.
      - If the child exists, adds the child to the found.
      - For let len = 1; len < parts.length; len++:
        - Calls `resolve(path.join(base, ...parts.slice(0, len), "__init__.py"))`.
        - If the parent exists, adds the parent to the found.
      - Exits the loop.
- Returns `external || plugins.dynamic || imports.some(({ binding }) => binding === "pytest_plugins")`.

*Source: [cache.ts:1274–1332](../../../../../packages/vibestack/src/qa/cache.ts#L1274-L1332)*

### `getSolidityRemappings(projectDir, memo)`

*Takes `projectDir` (text) and `memo` (`QaFingerprintMemo`); returns list of `[string, string]`.*

```mermaid
flowchart TD
    s1(["getSolidityRemappings"])
    s2["memo.solidityRemappings ??= new Map()"]
    s1 --> s2
    s3["memo.solidityRemappings.get(projectDir)"]
    s2 --> s3
    s4{"the cached is present?"}
    s3 --> s4
    s5["Return cached"]
    s4 -- "Yes" --> s5
    s6["Set entries"]
    s4 --> s6
    s7["Set addLine(raw)"]
    s6 --> s7
    s8["Builds path from projectDir / remappings.txt"]
    s7 --> s8
    s9{"fs.existsSync(remapFile)?"}
    s8 --> s9
    s10["Handle branch"]
    s9 -- "Yes" --> s10
    s11["Builds path from projectDir / foundry.toml"]
    s9 --> s11
    s12{"fs.existsSync(foundryFile)?"}
    s11 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14["Sorts entries"]
    s12 --> s14
    s15["Stores projectDir → entries in memo.solidityR…"]
    s14 --> s15
    s16(["Return entries"])
    s15 --> s16
```

- Updates `memo.solidityRemappings ??= new Map()`.
- Calls `memo.solidityRemappings.get(projectDir)`.
- Returns the cached if the cached is present.
- Sets the entries to an empty list.
- Helper **`addLine(raw)`:**
  - Trims whitespace from `raw`.
  - Returns if the trimmed is missing or the trimmed starts with "#".
  - Calls `trimmed.indexOf("=")`.
  - Returns if the eq is at most 0.
  - Trims whitespace from `trimmed.slice(0, eq)`.
  - Trims whitespace from `trimmed.slice(eq + 1)`.
  - If the prefix exists and the target exists, appends `[prefix, target]` to the entries.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(remapFile)`:
  - Tries the following:
    - Walks through each line in `fs.readFileSync(remapFile, "utf8").split(/\r?\n/)`:
      - Calls `addLine(line)`.
    On failure: handles it with ``.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(foundryFile)`:
  - Tries the following:
    - Reads file `foundryFile`.
    - Calls `/\bremappings\s*=\s*\[([\s\S]*?)\]/.exec(text)`.
    - When `m` exists:
      - Walks through each `s` in `m[1]!.matchAll(/["']([^"']+)["']/g)`:
        - Calls `addLine(s[1]!)`.
    On failure: handles it with ``.
- Sorts `entries`.
- Saves the project directory in the memo's solidity remappings.
- Returns the entries.

*Source: [cache.ts:1334–1371](../../../../../packages/vibestack/src/qa/cache.ts#L1334-L1371)*

### `extractSolidityImports(root, absFile, text, memo, found)`

*Takes `root` (text), `absFile` (text), `text` (text), `memo` (`QaFingerprintMemo`), and `found` (set of text).*

```mermaid
flowchart TD
    s1(["extractSolidityImports"])
    s2["Set foundry directory"]
    s1 --> s2
    s3["getSolidityRemappings(foundryDir, memo)"]
    s2 --> s3
    s4["Set sol import re"]
    s3 --> s4
    s5["For each match in text.matchAll(solImportRe)"]
    s4 --> s5
```

- Sets the foundry directory to `findEnclosingManifestDir(root, absFile, "foundry.toml")` (falling back to the root).
- Calls `getSolidityRemappings(foundryDir, memo)`.
- Sets the sol import re to `/^\s*import\s+(?:[^;"']+\s+from\s+)?["']([^"']+)["']\s*;/gm`.
- Walks through each match in `text.matchAll(solImportRe)`:
  - Trims whitespace from `match[1]!`.
  - When the spec exists:
    - When the spec starts with "./" or the spec starts with "../":
      - Calls `resolveExactWithinRoot(root, path.resolve(path.dirname(absFile), spec), memo)`.
      - If the hit exists, adds the hit to the found.
      - Skips to the next iteration.
    - Sets the mapped to nothing (`undefined`).
    - Walks through each entry (`prefix` and `target`) in the remappings:
      - When the spec starts with prefix:
        - Updates the mapped to `path.resolve(foundryDir, target + spec.slice(prefix.length))`.
        - Exits the loop.
    - Sets the candidate to the mapped (falling back to `path.resolve(foundryDir, spec)`).
    - Calls `resolveExactWithinRoot(root, candidate, memo)`.
    - If the hit exists, adds the hit to the found.

*Source: [cache.ts:1373–1403](../../../../../packages/vibestack/src/qa/cache.ts#L1373-L1403)*

### `gradleDirs(root, absFile, memo)`

*Takes `root` (text), `absFile` (text), and `memo` (`QaFingerprintMemo`); returns `{ moduleDir: any; projectDir: any; }`.*

```mermaid
flowchart TD
    s1(["gradleDirs"])
    s2["Set module directory"]
    s1 --> s2
    s3{"!toRelWithinRoot(root, absFile)?"}
    s2 --> s3
    s4["Return { moduleDir: root, projectDir: root }"]
    s3 -- "Yes" --> s4
    s5["For let dir = path.dirname(absFil…; ; dir = p…"]
    s3 --> s5
```

- Sets the module directory to nothing (`undefined`).
- Returns `{ moduleDir: root, projectDir: root }` if `!toRelWithinRoot(root, absFile)`.
- For let dir = path.dirname(absFil…; ; dir = path.dirname(dir):
  - Helper **`has(name)`** — Returns whether `isFileMemo(path.join(dir, name), memo)` or `isFileMemo(path.join(dir, name + ".kts"), memo)`.
  - If the module directory is missing and `has("build.gradle")`, updates the module directory to the directory.
  - Returns `{ moduleDir: moduleDir ?? dir, projectDir: dir }` if `has("settings.gradle")` or the directory is the root or `path.dirname(dir)` is the directory.

*Source: [cache.ts:1405–1413](../../../../../packages/vibestack/src/qa/cache.ts#L1405-L1413)*

### `targetSources(root, absFile, memo)`

*Takes `root` (text), `absFile` (text), and `memo` (`QaFingerprintMemo`); returns list of text.*

Calls `absFile.endsWith(".swift")`, sets the target directory to `swift ? findEnclosingManifestDir(root, absFile, "Package.swift")` (falling back to `root : gradleDi…`), sets the pattern to "Sources/**/*.swift" when the swift exists, otherwise "src/main/{java,kotlin}/**/*.{java,kt}", and delegates to `moduleSources(root, targetDir, pattern, memo)`.

*Source: [cache.ts:1415–1422](../../../../../packages/vibestack/src/qa/cache.ts#L1415-L1422)*

### `moduleSources(root, targetDir, pattern, memo)`

*Takes `root` (text), `targetDir` (text), `pattern` (text), and `memo` (`QaFingerprintMemo`); returns list of text.*

```mermaid
flowchart TD
    s1(["moduleSources"])
    s2["memo.targetModuleFiles ??= new Map()"]
    s1 --> s2
    s3["Set key"]
    s2 --> s3
    s4["memo.targetModuleFiles.get(key)"]
    s3 --> s4
    s5{"the cached is present?"}
    s4 --> s5
    s6["Return cached"]
    s5 -- "Yes" --> s6
    s7["Set out"]
    s5 --> s7
    s8["For each entry in fs.globSync(pattern, { cwd:…"]
    s7 --> s8
    s9["Sorts out"]
    s8 --> s9
    s10["Stores key → out in memo.targetModuleFiles"]
    s9 --> s10
    s11(["Return out"])
    s10 --> s11
```

- Updates `memo.targetModuleFiles ??= new Map()`.
- Sets the key to ``${targetDir}\0${pattern}``.
- Calls `memo.targetModuleFiles.get(key)`.
- Returns the cached if the cached is present.
- Sets the out to an empty list.
- Walks through each entry in `fs.globSync(pattern, { cwd: targetDir, withFileTypes: true,…`:
  - When `entry.isFile()`:
    - Calls `resolveExactWithinRoot(root, path.join(entry.parentPath, entry.name), memo)`.
    - If the hit exists, appends the hit to the out.
- Sorts `out`.
- Saves the key in the memo's target module files.
- Returns the out.

*Source: [cache.ts:1424–1443](../../../../../packages/vibestack/src/qa/cache.ts#L1424-L1443)*

### `extractDirectImports(root, absFile, text, memo?, aliases?)`

Extract direct local/workspace/module dependencies of a source or test file across all supported languages.

*Takes `root` (text), `absFile` (text), `text` (text), optional `memo` (`QaFingerprintMemo`), and optional `aliases` (map from text to text or none); returns `{ files: string[]; hasUnresolvedImport: boolean; }`.*

```mermaid
flowchart TD
    s1(["extractDirectImports"])
    s2["Set resolved root"]
    s1 --> s2
    s3["Set active memo"]
    s2 --> s3
    s4["Set found"]
    s3 --> s4
    s5["Set has unresolved import"]
    s4 --> s5
    s6["path.extname(absFile).toLowerCase()"]
    s5 --> s6
    s7{"the ext is .rs?"}
    s6 --> s7
    s8["Joins rustCodeLines(text) with \n"]
    s7 -- "Yes" --> s8
    s9(["Return { files: [...found].sort(), hasUnre…"])
    s7 --> s9
```

- Sets the resolved root to `memo?.root` (falling back to `fs.realpathSync(path.resolve(root))`).
- Sets the active memo to the memo (falling back to `createQaFingerprintMemo(undefined, resolvedRoot)`).
- Sets the found to `new Set<string>()`.
- Sets the has unresolved import to false.
- Calls `path.extname(absFile).toLowerCase()`.
- When the ext is ".rs":
  - Joins `rustCodeLines(text)` with "\n".
  - Updates the has unresolved import to `extractRustImports(resolvedRoot, absFile, code, text, activ…`.
  - Walks through each include in `rustIncludes(text, code)`:
    - Calls `resolveRustInclude(resolvedRoot, absFile, include)`.
    - Sets the target to whether the asset exists and `resolveExactWithinRoot(resolvedRoot, asset, activeMemo)`.
    - If the target exists, adds the target to the found.
    - If the target is missing or `include?.source` and the target does not end with ".rs", updates the has unresolved import to true.
- Otherwise:
  - When the ext is ".py":
    - Updates the has unresolved import to `extractPythonImports(resolvedRoot, absFile, text, activeMem…`.
  - Otherwise:
    - When the ext is ".sol":
      - Calls `extractSolidityImports(resolvedRoot, absFile, text, activeMemo, found)`.
    - Otherwise:
      - When `TARGET_MODULE_FILE.test(absFile)`:
        - Calls `toRelWithinRoot(resolvedRoot, absFile)`.
        - Walks through each file in `targetSources(resolvedRoot, absFile, activeMemo)`:
          - If the file is not the self, adds the file to the found.
      - Otherwise:
        - Walks through each pattern in `[FROM_IMPORT_RE, SIDE_EFFECT_IMPORT_RE, CALL_IMPORT_RE]`:
          - Updates `pattern.lastIndex = 0`.
          - Walks through each match in `text.matchAll(pattern)`:
            - Sets the spec to `match[2]`.
            - When the spec starts with "./" or the spec starts with "../":
              - Calls `resolveLocalImport(resolvedRoot, absFile, spec, activeMemo)`.
              - Saves the spec in the aliases.
              - When the target exists:
                - Adds the target to the found.
              - Otherwise:
                - Updates the has unresolved import to true.
            - Otherwise:
              - Sets the name to `spec.split("?", 1)[0]`.
              - Calls `bareImportTargets(resolvedRoot, absFile, name, activeMemo)`.
              - Saves the name in the aliases.
              - Walks through each target in the targets:
                - Adds the target to the found.
- Returns an object containing `files` and `hasUnresolvedImport`.

*Source: [cache.ts:1446–1496](../../../../../packages/vibestack/src/qa/cache.ts#L1446-L1496)*

### `directImportsOf(root, file, memo)`

*Takes `root` (text), `file` (text), and `memo` (`QaFingerprintMemo`); returns list of text.*

```mermaid
flowchart TD
    s1(["directImportsOf"])
    s2["memo.directImports.get(file)"]
    s1 --> s2
    s3{"the cached is present?"}
    s2 --> s3
    s4["Return cached"]
    s3 -- "Yes" --> s4
    s5{"TARGET_MODULE_FILE.test(file)?"}
    s3 --> s5
    s6["targetSources(root, path.join(root, file), …"]
    s5 -- "Yes" --> s6
    s7{"!SCANNABLE_CODE_FILE.test(file)?"}
    s5 --> s7
    s8["Stores file → [] in memo.directImports"]
    s7 -- "Yes" --> s8
    s9["Builds path from root / file"]
    s7 --> s9
    s10{"!isFileMemo(abs, memo)?"}
    s9 --> s10
    s11["Stores file → [] in memo.directImports"]
    s10 -- "Yes" --> s11
    s12["getWorkspaceMap(root, memo)"]
    s10 --> s12
    s13["Set disk"]
    s12 --> s13
    s14{"the disk exists?"}
    s13 --> s14
    s15["statStampMemo(abs, memo)"]
    s14 -- "Yes" --> s15
    s16["Set buf"]
    s14 --> s16
    s17["Protected scope + error handlers"]
    s16 --> s17
    s18["createHash(sha256).update(buf).digest(hex)"]
    s17 --> s18
    s19["Stores abs → sha256 in memo.fileDigests"]
    s18 --> s19
    s20["buf.toString(utf8)"]
    s19 --> s20
    s21["Set aliases"]
    s20 --> s21
    s22["extractDirectImports(root, abs, text, memo, a…"]
    s21 --> s22
    s23["Set result"]
    s22 --> s23
    s24["Set dynamic"]
    s23 --> s24
    s25["Set has unresolved import"]
    s24 --> s25
```

- Calls `memo.directImports.get(file)`.
- Returns the cached if the cached is present.
- If `TARGET_MODULE_FILE.test(file)`, delegates to `targetSources(root, path.join(root, file), memo)`.
- When `!SCANNABLE_CODE_FILE.test(file)`:
  - Saves the file in the memo's direct imports.
  - Returns an empty list.
- Builds a temporary path alongside the destination.
- When `!isFileMemo(abs, memo)`:
  - Saves the file in the memo's direct imports.
  - Returns an empty list.
- Calls `getWorkspaceMap(root, memo)`.
- Sets the disk to the memo's disk.
- When the disk exists:
  - Calls `statStampMemo(abs, memo)`.
  - Calls `ownGet(disk.index.files, file)`.
  - When the stamp info exists and the existing exists and `existing.settled` and the existing's stamp is the stamp info's stamp and the existing's workspace sig is the workspace sig and `existing.direc…`:
    - Saves the abs in the memo's file digests.
    - Saves the file in the memo's direct imports.
    - Returns the existing's direct imports.
- Sets the buf to nothing (`undefined`).
- Tries the following:
  - Updates the buf to `fs.readFileSync(abs)`.
  On failure:
    - Saves the file in the memo's direct imports.
    - Returns an empty list.
- Calls `createHash("sha256").update(buf).digest("hex")`.
- Saves the abs in the memo's file digests.
- Calls `buf.toString("utf8")`.
- Sets the aliases to `new Map<string, string | null>()`.
- Calls `extractDirectImports(root, abs, text, memo, aliases)` (Extract direct local/workspace/module dependencies of a source or test file across all supported languages.).
- Sets the result to the imports' files.
- Sets the dynamic to whether the file ends with ".rs" and `(text.includes("env") || path.basename(file)` is `"build.rs"…`.
- Sets the has unresolved import to whether `imports.hasUnresolvedImport` or `!!dynamic`.
- When the has unresolved import exists and the file ends with ".rs" or the file ends with ".py":
  - Sets the reason to `file.endsWith(".py") ? "cannot safely track external Python imports or dynamic pyte…`.
  - Saves the file in `(memo.unresolvedInput ??= new Map())`.
- Saves the file in the memo's direct imports.
- When the disk exists:
  - Calls `statStampMemo(abs, memo)`.
  - When the stamp info exists:
    - Calls `ownGet(disk.index.files, file)`.
    - Sets the unchanged to whether the existing exists and the existing's stamp is the stamp info's stamp and the existing's settled is `stampInfo.se…`.
    - When the unchanged is missing:
      - Sets the next to `{ ...(existing && existing.stamp === stampInfo.stamp ? existing : {}), stamp: stamp…`.
      - If the has unresolved import is missing, reads `delete next.hasUnresolvedImport`.
      - When `aliases.size`:
        - Updates `next.scriptAliases = [...aliases]`.
      - Otherwise:
        - Reads `delete next.scriptAliases`.
      - Updates `disk.index.files[file] = next`.
      - Updates `disk.dirty = true`.
- Returns the result.

*Source: [cache.ts:1498–1594](../../../../../packages/vibestack/src/qa/cache.ts#L1498-L1594)*

### `collectImportClosure(root, seedFiles, maxDepth, memo)`

*Takes `root` (text), `seedFiles` (list of text), `maxDepth` (number), and `memo` (`QaFingerprintMemo`); returns `ClosureResult`.*

```mermaid
flowchart TD
    s1(["collectImportClosure"])
    s2["Sorts [...new Set(seedFiles.map((raw) = raw.r…"]
    s1 --> s2
    s3["Set seed key"]
    s2 --> s3
    s4["memo.closures.get(seedKey)"]
    s3 --> s4
    s5{"the cached is present?"}
    s4 --> s5
    s6["Return cached"]
    s5 -- "Yes" --> s6
    s7["Set epoch"]
    s5 --> s7
    s8["memo.visitEpoch = epoch"]
    s7 --> s8
    s9["Set ensureCapacity(id)"]
    s8 --> s9
    s10["Set queue IDs"]
    s9 --> s10
    s11["Set queue depths"]
    s10 --> s11
    s12["Set visited IDs"]
    s11 --> s12
    s13["Set package index set"]
    s12 --> s13
    s14["For each file in canonicalSeeds"]
    s13 --> s14
    s15["For let i = 0; i queueIds.length; i++"]
    s14 --> s15
    s16["Sorts visitedIds"]
    s15 --> s16
    s17["Set files"]
    s16 --> s17
    s18["Set chunks"]
    s17 --> s18
    s19["For let i = 0; i visitedIds.length; i++"]
    s18 --> s19
    s20["Set entry"]
    s19 --> s20
    s21["Stores seedKey → entry in memo.closures"]
    s20 --> s21
    s22(["Return entry"])
    s21 --> s22
```

- Sorts `[...new Set(seedFiles.map((raw) => raw.replaceAll("\\", "/")))]`.
- Sets the seed key to ``${maxDepth}\0${canonicalSeeds.join("\0")}``.
- Calls `memo.closures.get(seedKey)`.
- Returns the cached if the cached is present.
- Sets the epoch to `(memo.visitEpoch ?? 0) + 1`.
- Updates `memo.visitEpoch = epoch`.
- Helper **`ensureCapacity(id)`:**
  - Sets the marks to the memo's visit marks.
  - When the marks is missing or the marks' length is at most the ID:
    - Calls `Math.max(256, (marks?.length ?? 256) * 2, id + 64)`.
    - Sets the grown to `new Uint32Array(nextSize)`.
    - If the marks exists, calls `grown.set(marks)`.
    - Updates `memo.visitMarks = marks = grown`.
  - Returns the marks.
- Sets the queue IDs to an empty list.
- Sets the queue depths to an empty list.
- Sets the visited IDs to an empty list.
- Sets the package index set to `new Set<number>()`.
- Walks through each file in the canonical seeds:
  - Calls `internFileId(root, file, memo)`.
  - Calls `ensureCapacity(id)`.
  - When the entry for the ID in marks is not the epoch:
    - Updates `marks[id] = epoch`.
    - Appends the ID to the visited IDs.
    - Appends the ID to the queue IDs.
    - Appends 0 to the queue depths.
    - Sets the package index to `memo.idToPkgIdx[id]`.
    - If the package index is at least 0, adds the package index to the package index set.
- For let i = 0; i < queueIds.length; i++:
  - Sets the ID to the entry for `i` in queueIds.
  - Sets the depth to the entry for `i` in queueDepths.
  - When `!(depth >= maxDepth)`:
    - Calls `TARGET_MODULE_FILE.test(memo.idToFile[id])`.
    - Walks through each target ID in `directImportIdsOf(root, id, memo)`:
      - Calls `ensureCapacity(targetId)`.
      - When the entry for the target ID in marks is not the epoch:
        - Updates `marks[targetId] = epoch`.
        - Appends the target ID to the visited IDs.
        - When the whole module is missing:
          - Appends the target ID to the queue IDs.
          - Appends `depth + 1` to the queue depths.
        - Sets the package index to `memo.idToPkgIdx[targetId]`.
        - If the package index is at least 0, adds the package index to the package index set.
- Sorts `visitedIds`.
- Sets the files to `new Array<string>(visitedIds.length)`.
- Sets the chunks to `new Array<string>(visitedIds.length)`.
- For let i = 0; i < visitedIds.length; i++:
  - Sets the ID to the entry for `i` in visitedIds.
  - Updates `files[i] = memo.idToFile[id]`.
  - Updates `chunks[i] = digestLineForId(root, id, memo)`.
- Sets the entry to an object containing `files` and `pkgIndices`.
- Saves the seed key in the memo's closures.
- Returns the entry.

*Source: [cache.ts:1602–1684](../../../../../packages/vibestack/src/qa/cache.ts#L1602-L1684)*

### `collectEmulatorFilesWithChunk(root, manifestRelPath, memo)`

*Takes `root` (text), `manifestRelPath` (text), and `memo` (`QaFingerprintMemo`); returns `{ files: readonly string[]; chunk: string; }`.*

```mermaid
flowchart TD
    s1(["collectEmulatorFilesWithChunk"])
    s2["Trims whitespace from manifestRelPath.replace…"]
    s1 --> s2
    s3["memo.emulators.get(normalized)"]
    s2 --> s3
    s4{"the cached is present?"}
    s3 --> s4
    s5["Return cached"]
    s4 -- "Yes" --> s5
    s6["Resolves path from root / normalized"]
    s4 --> s6
    s7["Set manifest direction"]
    s6 --> s7
    s8{"the manifest direction is missing or !isFil…?"}
    s7 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10["realPathMemo(absManifest, memo)"]
    s8 --> s10
    s11{"the real manifest is missing or !toRelWithi…?"}
    s10 --> s11
    s12["Handle branch"]
    s11 -- "Yes" --> s12
    s13["Set files"]
    s11 --> s13
    s14["Protected scope + error handlers"]
    s13 --> s14
    s15["Sorts [...files]"]
    s14 --> s15
    s16["Set chunk"]
    s15 --> s16
    s17["For each file in sorted"]
    s16 --> s17
    s18["Set computed"]
    s17 --> s18
    s19["Stores normalized → computed in memo.emulators"]
    s18 --> s19
    s20(["Return computed"])
    s19 --> s20
```

- Trims whitespace from `manifestRelPath.replaceAll("\\", "/")`.
- Calls `memo.emulators.get(normalized)`.
- Returns the cached if the cached is present.
- Resolves path from `root` / `normalized`.
- Sets the manifest direction to nothing (`undefined`) when the normalized is absolute or `path.win32.isAbsolute(normalized)`, otherwise `toRe…`.
- When the manifest direction is missing or `!isFileMemo(absManifest, memo)`:
  - Sets the empty to `{ files: [] as readonly string[], chunk: "" }`.
  - Saves the normalized in the memo's emulators.
  - Returns the empty.
- Calls `realPathMemo(absManifest, memo)`.
- When the real manifest is missing or `!toRelWithinRoot(root, realManifest)`:
  - Sets the empty to `{ files: [] as readonly string[], chunk: "" }`.
  - Saves the normalized in the memo's emulators.
  - Returns the empty.
- Sets the files to `new Set<string>([manifestRel])`.
- Tries the following:
  - Parses `fs.readFileSync(absManifest, "utf8")` as JSON.
  - Sets the entries to whether the raw exists and the raw is an object and `Array.isArray((raw as { entries?: unknown }).entr…`.
  - Walks through each entry in the entries:
    - When the entry exists or the entry is not an object:
      - Sets the list to `(entry as { files?: unknown }).files`.
      - When the list is an array:
        - Walks through each file in the list:
          - When `!(typeof file !== "string" || !file.trim())`:
            - Trims whitespace from `file.replaceAll("\\", "/")`.
            - When `!(path.isAbsolute(clean) || path.win32.isAbsolute(clean))`:
              - Resolves path from `root` / `clean`.
              - Calls `toRelWithinRoot(root, absFile)`.
              - When the direction file exists:
                - When `isFileMemo(absFile, memo)`:
                  - Calls `realPathMemo(absFile, memo)`.
                  - If the real file is missing or `!toRelWithinRoot(root, realFile)`, skips to the next iteration.
                - Adds the direction file to the files.
  On failure: handles it with ``.
- Sorts `[...files]`.
- Sets the chunk to "".
- Walks through each file in the sorted:
  - Updates `chunk += `\0EMULATOR\0${file}\0${fileDigestMemo(root, path.join(root…`.
- Sets the computed to `{ files: sorted, chunk }`.
- Saves the normalized in the memo's emulators.
- Returns the computed.

*Source: [cache.ts:1686–1747](../../../../../packages/vibestack/src/qa/cache.ts#L1686-L1747)*

### `computeSpecSectionHash(story, ownerSpec, specs, memo)`

*Takes `story` (`Pick<QaStory, "id" | "spec" | "title" | "prose" | "rules">`), `ownerSpec` (optional `Spec`), `specs` (list of `Spec`), and `memo` (`QaFingerprintMemo`); returns text.*

```mermaid
flowchart TD
    s1(["computeSpecSectionHash"])
    s2["memo.specSectionHashes.get(story.id)"]
    s1 --> s2
    s3{"the cached is present?"}
    s2 --> s3
    s4["Return cached"]
    s3 -- "Yes" --> s4
    s5["createHash(sha256)"]
    s3 --> s5
    s6["hash.update(JSON.stringify([vibestack-qa-v1, …"]
    s5 --> s6
    s7["hash.update(\0PROSE\0)"]
    s6 --> s7
    s8["hash.update(story.prose.replace(/\r\n/g, \n).…"]
    s7 --> s8
    s9["Sorts [...story.rules]"]
    s8 --> s9
    s10["For each rule in sortedRules"]
    s9 --> s10
    s11{"the owner spec exists and sortedRules.length?"}
    s10 --> s11
    s12["memo.ownerRulesBySpec.get(story.spec)"]
    s11 -- "Yes" --> s12
    s13["hash.digest(hex)"]
    s11 --> s13
    s14["Stores story.id → digest in memo.specSectionH…"]
    s13 --> s14
    s15(["Return digest"])
    s14 --> s15
```

- Calls `memo.specSectionHashes.get(story.id)`.
- Returns the cached if the cached is present.
- Calls `createHash("sha256")`.
- Calls `hash.update(JSON.stringify(["vibestack-qa-v1", QA_SCHEMA_VERSION, story.id, story.spec,…`.
- Calls `hash.update("\0PROSE\0")`.
- Calls `hash.update(story.prose.replace(/\r\n/g, "\n").trim())`.
- Sorts `[...story.rules]`.
- Walks through each rule in the sorted rules:
  - Calls `hash.update("\0RULE\0")`.
  - Calls `hash.update(JSON.stringify([rule.key, rule.prose.replace(/\r\n/g, "\n").trim(), rule.co…`.
- When the owner spec exists and `sortedRules.length`:
  - Calls `memo.ownerRulesBySpec.get(story.spec)`.
  - When the owner rules by key is missing:
    - Updates the owner rules by key to `new Map(ownerSpec.rules.map((r) => [r.key, r]))`.
    - Saves the story's spec in the memo's owner rules by spec.
  - Sets the dep map to `new Map<string, string>()`.
  - Walks through each rule in the sorted rules:
    - Sets the canonical rule to `ownerRulesByKey.get(rule.key)` (falling back to the rule).
    - Walks through each dep in `dependencies(ownerSpec, canonicalRule, specs)`:
      - Sets the key to ``${dep.spec.file}\0${dep.rule.key}``.
      - If the dep map does not contain the key, saves the key in the dep map.
  - Walks through each entry (`depKey` and `depCode`) in `[...depMap.entries()].sort(([a], [b]) => a.localeCompare(b))`:
    - Calls `hash.update("\0RULE_DEP\0")`.
    - Calls `hash.update(JSON.stringify([depKey, depCode]))`.
- Calls `hash.digest("hex")`.
- Saves the story's ID in the memo's spec section hashes.
- Returns the digest.

*Source: [cache.ts:1749–1792](../../../../../packages/vibestack/src/qa/cache.ts#L1749-L1792)*

### `scriptConfigInputs(root, files, memo)`

*Takes `root` (text), `files` (list of text), and `memo` (`QaFingerprintMemo`); returns list of text.*

- Updates `memo.scriptConfigurations ??= new Map()`.
- Sets the dirs to `new Set<string>()`.
- Walks through each file in the files:
  - When `/\.(?:[cm]?[jt]sx?|vibex?)$/.test(file)`:
    - Splits `toPosix(file)` on "/".
    - While `parts.pop()`:
      - Joins `parts` with "/".
      - If the dirs already contains the directory, exits the loop.
      - Adds the directory to the dirs.
- Sets the inputs to `new Set<string>()`.
- Walks through each directory in the dirs:
  - Calls `memo.scriptConfigurations.get(dir)`.
  - When the cached exists:
    - Walks through each file in the cached:
      - Adds the file to the inputs.
    - Skips to the next iteration.
  - Sets the found to `new Set<string>()`.
  - Helper **`include(absolute)`:**
    - Calls `resolveExactWithinRoot(root, absolute, memo)`.
    - Returns if the file is missing or the found already contains the file.
    - Adds the file to the found.
    - Calls `file.endsWith(".json")`.
    - Returns if the tsconfig is missing and `!VITEST_CONFIG_NAMES.includes(path.basename(file))`.
    - Reads file `absolute`.
    - Returns if `!(tsconfig ? /extends/ : /setupFiles|globalSetup/).test(text)` and `!text.includes("\\u")`.
    - Calls `tsApi()`.
    - Calls `ts.createSourceFile(file, text, ts.ScriptTarget.Latest)`.
    - Helper **`unresolved()`** — Saves the file in `(memo.unresolvedInput ??= new Map())`.
    - Helper **`visit(node)`:**
      - When the node is a property assignment or the node is a shorthand property assignment or the node is a get accessor declaration:
        - Sets the key to the node's name expression when the node's name is computed property name, otherwise the node's name.
        - Sets the name to the key's text when the key is an identifier or the key is string literal like, otherwise "".
        - When `tsconfig ? name === "extends" : name === "globalSetup"` or the name is "setupFiles":
          - When the node is not a property assignment:
            - If the tsconfig is missing, calls `unresolved()`.
            - Returns.
          - Sets the value to the node's initializer.
          - Walks through each item in `ts.isArrayLiteralExpression(value) ? value.elements : [valu…`:
            - When the item is not string literal like:
              - If the tsconfig is missing, calls `unresolved()`.
              - Skips to the next iteration.
            - Sets the spec to its text.
            - When the tsconfig exists:
              - If the spec starts with ".", calls `include(path.resolve(path.dirname(absolute), spec.endsWith(".json") ? spec : spec + ".j…`.
              - Skips to the next iteration.
            - Sets the owner to `findEnclosingManifestDir(root, absolute, "package.json")` (falling back to the root).
            - Sets the resolved to false.
            - Walks through each base in `new Set([path.dirname(absolute), owner])`:
              - Calls `resolveLocalCandidate(root, path.resolve(base, spec), memo)`.
              - When the setup exists:
                - Adds the setup to the found.
                - Updates the resolved to true.
            - If the resolved is missing, calls `unresolved()`.
          - Returns.
      - Calls `ts.forEachChild(node, visit)`.
    - Calls `visit(source)`.
  - Walks through each name in `[...VITEST_CONFIG_NAMES, "tsconfig.json", "tsconfig.base.js…`:
    - Calls `include(path.join(root, dir, name))`.
  - Builds a temporary path alongside the destination.
  - Sets the responses to `fs.lstatSync(publicDir, { throwIfNoEntry: false })?.isDirectory() ? filesUnder(publ…`.
  - Walks through each name in `["index.html", "tokens.json", "public/_headers", "public/_r…`:
    - Calls `resolveExactWithinRoot(root, path.join(root, dir, name), memo)`.
    - If the file exists, adds the file to the found.
  - Saves the directory in the memo's script configurations.
  - Walks through each file in the found:
    - Adds the file to the inputs.
- Returns `[...inputs]`.

*Source: [cache.ts:1794–1877](../../../../../packages/vibestack/src/qa/cache.ts#L1794-L1877)*

### `collectStoryConfigAndLock(root, story, pkgIndices, closureFiles, memo)`

*Takes `root` (text), `story` (`QaStory`), `pkgIndices` (list of number), `closureFiles` (list of text), and `memo` (`QaFingerprintMemo`); returns `{ configFiles: string[]; configChunk: string; lockDigest: string; configIssue?: string; }`.*

- Sets the dirs to `new Set<string>([""])`.
- If `story.owner`, adds ``${story.owner}/`` to the dirs.
- If the memo's workspace list is missing, calls `getWorkspaceMap(root, memo)`.
- Sets the ws list to the memo's workspace list (falling back to an empty list).
- Sets the workspace dirs to `new Set<string>([root])`.
- If `story.owner`, calls `workspaceDirs.add(path.join(root, story.owner))`.
- Updates `memo.codeDirs ??= discoverCodeDirs(root)`.
- Walks through each file in `[...story.srcFiles, ...story.testFiles, ...story.qaFiles, .…`:
  - Calls `longestCodeDirPrefix(file, memo.codeDirs)`.
  - If the prefix exists, adds the prefix to the dirs.
  - When `/\.(?:kt|java)$/.test(file)`:
    - Calls `gradleDirs(root, path.join(root, file), memo)`.
    - Walks through each directory in `[projectDir, moduleDir]`:
      - If the directory is not the root, calls `dirs.add(toPosix(path.relative(root, dir)) + "/")`.
- Walks through each index in the package indices:
  - Sets the package to the entry for the index in wsList.
  - When the package exists:
    - Adds ``${pkg.relDir}/`` to the dirs.
    - Adds the package's abs directory to the workspace dirs.
- Checks whether any item in the story's test files satisfies the file ends with ".rs".
- When the rust exists:
  - Walks through each file in the closure files:
    - If the file ends with "/Cargo.toml", calls `dirs.add(path.posix.dirname(file) + "/")`.
- Checks whether any item in the story's test files satisfies the file ends with ".py".
- Checks whether any item in the story's test files satisfies `/\.(?:[cm]?[jt]sx?|vibex?)$/.test(file)`.
- Checks whether any item in the story's test files satisfies `/\.(?:kt|java)$/.test(file)`.
- Sets the gradle tests to `new Map<string, NonNullable<ReturnType<typeof gradleTarget>>>()`.
- When the jvm exists:
  - Walks through each file in the story's test files:
    - Calls `gradleTarget(root, file)`.
    - If the target exists, saves the target's module directory in the gradle tests.
- Sets the test owners to `new Set<string>()`.
- Sets the environments to `new Map<string, string>()`.
- When the node exists:
  - Sets the inputs to the memo's workspace test files (falling back to `= new Map()`).
  - Walks through each file in the story's test files:
    - When `/\.(?:[cm]?[jt]sx?|vibex?)$/.test(file)`:
      - Sets the owner to `findEnclosingManifestDir(root, path.join(root, file), "package.json")` (falling back to the root).
      - If the inputs does not contain the owner, saves the owner in the inputs.
      - Looks up the owner in the inputs.
      - Calls `testEnvDigest(owner, root)`.
      - When the files is missing or the environment is missing:
        - Saves the file in `(memo.unresolvedInput ??= new Map())`.
      - Otherwise:
        - If `files.length`, adds the owner to the test owners.
        - If the environment exists, saves `toPosix(path.relative(root, owner))` in the environments.
- Sets the test environment to `environments.size ? JSON.stringify([...environments].sort(([a], [b]) => a.localeCom…`.
- Serializes `[rust, python, node, jvm, [...gradleTests], [...dirs].sort(…` to JSON.
- Calls `memo.configChunks.get(dirsKey)`.
- When the config info is missing:
  - Sets the config set to `new Set<string>()`.
  - Walks through each owner in the test owners:
    - Walks through each file in `memo.workspaceTestFiles?.get(owner) ?? []`:
      - Adds the file to the config set.
  - Sets the parts to an empty list.
  - If the node exists, appends \0NODE\0" + nodeTestEnvironment() + testEnv to the parts.
  - If the jvm exists, appends "\0GRADLE-v2\0" to the parts.
  - Sets the gradle projects to `new Set<string>()`.
  - Sets the config issue to nothing (`undefined`).
  - Walks through each item in `gradleTests.values()`:
    - Adds the directory to the gradle projects.
    - Adds the module directory to the gradle projects.
    - If the unresolved alias exists, updates `configIssue ??= "cannot resolve Gradle plugin alias in " + (toPosix(path.re…`.
    - Walks through each input in `[catalog, path.join(dir, "gradle.properties"), path.join(mo…`:
      - When `isFileMemo(input, memo)`:
        - Calls `resolveExactWithinRoot(root, input, memo)`.
        - When the file exists:
          - Adds the file to the config set.
        - Otherwise:
          - Updates `configIssue ??= "cannot safely track external Gradle input " + path.basenam…`.
    - Sets the sets to "{test,debug,testDebug}" when the task ends with ":testDebugUnitTest", otherwise "test".
    - For each `file` in `moduleSources(root, moduleDir, `src/${sets}/{java,kotlin}/*…`:
      - Adds the file to the config set.
  - If the python exists, appends \0PYTEST-v3\0" + targetEnvironment("python") to the parts.
  - When the rust exists:
    - Appends \0CARGO-v2\0" + targetEnvironment("rust") to the parts.
    - Sets the settings to `new Set([...dirs].flatMap((dir) => rustSettingsFiles(path.join(root, dir), true)))`.
    - Walks through each file in the settings:
      - Calls `toRelWithinRoot(root, file)`.
      - When the direction exists:
        - Adds the direction to the config set.
      - Otherwise:
        - Updates `configIssue ??= untrackedRustInput(root, file)`.
        - Appends ``\0RUST\0${path.basename(file)}\0${fileDigestIfExists(file)…` to the parts.
  - Walks through each directory in the dirs:
    - Walks through each name in the story config files (`STORY_CONFIG_FILES`):
      - Sets the direction to ``${dir}${name}``.
      - If `isFileMemo(path.join(root, rel), memo)`, adds the direction to the config set.
  - Sorts `[...configSet]`.
  - Walks through each file in the config files:
    - If the rust exists, updates `configIssue ??= untrackedRustInput(root, path.join(root, file))`.
    - When `gradleProjects.size` and `/(?:^|\/)build\.gradle(?:\.kts)?$/.test(file)` and `gradleProjects.has(path.dirname(path.join(root, file)))`:
      - Calls `jvmSource(fs.readFileSync(path.join(root, file), "utf8"))`.
      - If `/\b(?:sourceSets|srcDirs?|setSrcDirs)\b/.test(code)`, updates `configIssue ??= "cannot safely track custom source sets in " + file`.
    - Appends ``\0CONFIG\0${file}\0${fileDigestMemo(root, path.join(root, …` to the parts.
  - Joins `parts` with "".
  - Updates the config info to `configFiles`, `configChunk`, and `configIssue`.
  - Saves the dirs key in the memo's config chunks.
- If the memo's lock file is missing, updates `memo.lockFile = packageManager(root).lock ?? null`.
- Sets the lock digest to "".
- When `memo.lockFile`:
  - Sorts `[...workspaceDirs]`.
  - Joins `sortedDirs` with "\0".
  - Calls `memo.lockSlices.get(key)`.
  - When the cached is present:
    - Updates the lock digest to the cached.
  - Otherwise:
    - Tries to updates the lock digest to `lockSliceDigest(memo.lockFile, sortedDirs)`; if that fails, updates the lock digest to `fileDigestMemo(root, memo.lockFile, memo)`.
    - Saves the key in the memo's lock slices.
- Sets the polyglot lock files to an empty list.
- Walks through each directory in `[...dirs].sort()`:
  - Walks through each name in the polyglot lock files (`POLYGLOT_LOCK_FILES`):
    - Sets the direction to ``${dir}${name}``.
    - If `isFileMemo(path.join(root, rel), memo)`, appends the direction to the polyglot lock files.
- When the polyglot lock files is non-empty:
  - Calls `createHash("sha256")`.
  - If the lock digest exists, calls `lockHash.update(`node:${lockDigest}\0`)`.
  - Walks through each direction in `polyglotLockFiles.sort()`:
    - Calls `lockHash.update(`poly:${rel}\0${fileDigestMemo(root, path.join(root, rel), memo)}\0`)`.
  - Updates the lock digest to `lockHash.digest("hex")`.
- Returns `{ configFiles: polyglotLockFiles.length > 0 ? [...new Set([...configInfo.configFiles, ...…`.

*Source: [cache.ts:1879–2044](../../../../../packages/vibestack/src/qa/cache.ts#L1879-L2044)*

### `computeStoryFingerprint(root, story, options?)`

Compute a content-addressed SHA-256 fingerprint for a single story over: - QA schema version, - Story prose, rules under the story, rule dependencies in shared domain/imported specs, and imported spec files, - Citing `src/`, `test/`, and `qa/` files plus their local & workspace imports, - Owning `package.json`, `tsconfig.json`, `vitest.config.*`, and lockfile slice digest, - `emulators/manifest.json` and its referenced emulator files (if present).

*Takes `root` (text), `story` (`QaStory`), and optional `options` (`StoryFingerprintOptions`); returns `StoryFingerprintResult`.*

- Sets the resolved root to `options.memo?.root` (falling back to `fs.realpathSync(path.resolve(root))`).
- Sets the maximum depth to the options' maximum import depth (falling back to the number's maximum safe integer).
- Sets the manifest path to the options' emulator manifest (falling back to the default emulator manifest (`DEFAULT_EMULATOR_MANIFEST`)).
- Calls `options.memo?.specSectionHashes.get(story.id)`.
- Sets the specs to `(options.specs ?? options.memo?.specs ?? [])` when the precomputed spec hash is present, otherwise `…`.
- Sets the memo to the options' memo (falling back to `createQaFingerprintMemo(specs, resolvedRoot)`).
- When the precomputed spec hash is missing and the memo's specs by file size is 0 and the specs is non-empty:
  - Walks through each spec in the specs:
    - Saves its file in the memo's specs by file.
- Calls `memo.specsByFile.get(story.spec)`.
- Sets the spec section hash to the precomputed spec hash (falling back to `computeSpecSectionHash(story, ownerSpec, specs, memo)`).
- Calls `collectEmulatorFilesWithChunk(resolvedRoot, manifestPath, memo)`.
- Sets the seed files to `[...story.srcFiles, ...story.testFiles, ...story.qaFiles, ...story.prototypeFiles, …`.
- Appends `...scriptConfigInputs(resolvedRoot, seedFiles, memo)` to the seed files.
- Sets the pytest issue to nothing (`undefined`).
- Walks through each file in the story's test files:
  - When the file ends with ".rs":
    - Calls `rustTestModule(path.join(resolvedRoot, file))`.
    - When the module exists:
      - Walks through each entry in the module's entries:
        - Appends `toPosix(path.relative(resolvedRoot, entry))` to the seed files.
  - When the file ends with ".py":
    - If `process.env.PYTEST_PLUGINS` or `volatilePytestOptions(process.env.PYTEST_ADDOPTS ?? "")`, updates the pytest issue to cannot safely track pytest options from PYTEST_ADDOPTS or ….
    - Splits `file` on "/".
    - While `parts.pop()`:
      - Walks through each config in `[...PYTEST_CONFIG_FILES, "__init__.py", "conftest.py"]`:
        - Joins `[...parts, config]` with "/".
        - Builds a temporary path alongside the destination.
        - When `isFileMemo(abs, memo)`:
          - When `!resolveExactWithinRoot(resolvedRoot, abs, memo)`:
            - Updates `pytestIssue ??= "cannot safely track external pytest input " + rel + ". Rer…`.
            - Skips to the next iteration.
          - Appends the direction to the seed files.
          - If the pytest issue is missing and the pytest config files (`PYTEST_CONFIG_FILES`) already contains the config and `volatilePytestOptions(pytestSettings(abs, memo)?.addopts ?? "")`, updates the pytest issue to cannot safely track pytest addopts in " + rel + ". Rerun t….
- Sorts `[...new Set(seedFiles.map((raw) => raw.replaceAll("\\", "/")))]`.
- Serializes `[canonicalSeeds, story.journeyFiles]` to JSON.
- Sets the imported spec parts to an empty list.
- Walks through each imported spec in the story's imported specs:
  - Calls `located(resolvedRoot, importedSpec)`.
  - Appends ``\0IMPORT_SPEC\0${importedSpec}\0${fileDigestMemo(resolvedR…` to the imported spec parts.
- Joins `importedSpecParts` with "".
- Helper **`buildTrackedFiles(closureFiles, configFiles, emulatorFiles)`:**
  - Sets the extras to `[story.spec]`.
  - Walks through each `f` in the story's imported specs:
    - If `f` does not start with "std/", appends `f` to the extras.
  - Walks through each `f` in the config files:
    - Appends `f` to the extras.
  - Walks through each `f` in the emulator files:
    - Appends `f` to the extras.
  - If the closure files is empty, sorts `[...new Set(extras)]`.
  - Sorts `extras`.
  - Sets the out to an empty list.
  - Sets `i` to 0.
  - Sets `j` to 0.
  - Sets the last to "".
  - Helper **`pushUnique(val)`:**
    - When the value is not the last:
      - Appends the value to the out.
      - Updates the last to the value.
  - While `i` is below the closure files' length and `j` is below the extras' length:
    - Sets `a` to the entry for `i` in closureFiles.
    - Sets `b` to the entry for `j` in extras.
    - When `a` is below `b`:
      - Calls `pushUnique(a)`.
      - Increments `i`.
    - Otherwise:
      - When `b` is below `a`:
        - Calls `pushUnique(b)`.
        - Increments `j`.
      - Otherwise:
        - Calls `pushUnique(a)`.
        - Increments `i`.
        - Increments `j`.
  - While `i` is below the closure files' length:
    - Calls `pushUnique(closureFiles[i++])`.
  - While `j` is below the extras' length:
    - Calls `pushUnique(extras[j++])`.
  - Returns the out.
- Calls `collectImportClosure(resolvedRoot, canonicalSeeds, maxDepth, memo)`.
- Calls `collectStoryConfigAndLock( resolvedRoot, story, closure.pkgIndices, closure.files, memo…`.
- Calls `createHash("sha256")`.
- Calls `hash.update("vibestack-qa-fp-v7\0")`.
- Calls `hash.update(specSectionHash)`.
- Calls `hash.update(seedKey)`.
- If the imported specs chunk exists, calls `hash.update(importedSpecsChunk)`.
- If `closure.codeChunk`, calls `hash.update(closure.codeChunk)`.
- If the config chunk exists, calls `hash.update(configChunk)`.
- If the lock digest exists, calls `hash.update(`\0LOCK\0${lockDigest}`)`.
- If `emulatorData.chunk`, calls `hash.update(emulatorData.chunk)`.
- Calls `hash.digest("hex")`.
- Sets the closure files to `[...closure.files]`.
- Sets the emulator files to `[...emulatorData.files]`.
- Calls `buildTrackedFiles(closureFiles, configFiles, emulatorFiles)`.
- Sets the unresolved to `memo.unresolvedInput && closureFiles.find((file) => memo.unresolvedInput!.has(file))`.
- Sets the unresolved input to `memo.unresolvedInput!.get(unresolved)` when the unresolved exists, otherwise the config issue (falling back to the pytest issue).
- Returns an object containing `fingerprint` and `emulatorFiles`.

*Source: [cache.ts:2054–2180](../../../../../packages/vibestack/src/qa/cache.ts#L2054-L2180)*

### `collectSpecConfigStamps(root, specDir, memo)`

*Takes `root` (text), `specDir` (text), and `memo` (`QaFingerprintMemo`); returns map from text to text.*

```mermaid
flowchart TD
    s1(["collectSpecConfigStamps"])
    s2["Set out"]
    s1 --> s2
    s3["Set recordStamp(rel)"]
    s2 --> s3
    s4["recordStamp(package.json)"]
    s3 --> s4
    s5["recordStamp(vibestack.json)"]
    s4 --> s5
    s6["For each ownerDir in Object.values(loadConfig…"]
    s5 --> s6
    s7["Builds path from root / specDir"]
    s6 --> s7
    s8{"fs.existsSync(specRoot)?"}
    s7 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10(["Return out"])
    s8 --> s10
```

- Sets the out to an empty object.
- Helper **`recordStamp(rel)`** — Calls `statStampMemo(path.join(root, rel), memo)`, then updates `out[rel] = info?.settled ? info.stamp : info ? `unsettled:${info.stamp…`.
- Calls `recordStamp("package.json")`.
- Calls `recordStamp("vibestack.json")`.
- Walks through each owner directory in `Object.values(loadConfig(root).spec.owners)`:
  - Walks through each manifest name in the owner manifest files (`OWNER_MANIFEST_FILES`):
    - Calls `recordStamp(`${ownerDir}/${manifestName}`)`.
  - Updates `out[`${ownerDir}/${specDir}`] = fs.existsSync(path.join(root, ownerDir, specDir)) ? "1" : "…`.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(specRoot)`:
  - Tries the following:
    - Walks through each entry in `fs.readdirSync(specRoot, { withFileTypes: true })`:
      - When `entry.isDirectory()`:
        - For each `base` in `[`apps/${entry.name}`, `packages/${entry.name}`]`:
          - Calls `recordStamp(`${base}/package.json`)`.
          - Updates `out[`${base}/${specDir}`] = fs.existsSync(path.join(root, base, specDir)) ? "1" : "0"`.
    On failure: handles it with ``.
- Returns the out.

*Source: [cache.ts:2182–2209](../../../../../packages/vibestack/src/qa/cache.ts#L2182-L2209)*

### `loadSpecStoriesCached(root, memo)`

*Takes `root` (text) and `memo` (`QaFingerprintMemo`); returns `{ baseStories: QaStorySpecBase[]; specs?: readonly Spec[]; }`.*

```mermaid
flowchart TD
    s1(["loadSpecStoriesCached"])
    s2["Set spec directory"]
    s1 --> s2
    s3["Sorts specFiles(root)"]
    s2 --> s3
    s4{"the project specs' length is missing?"}
    s3 --> s4
    s5["Return { baseStories: [], specs: [] }"]
    s4 -- "Yes" --> s5
    s6["collectSpecConfigStamps(root, specDir, memo)"]
    s4 --> s6
    s7["Set disk"]
    s6 --> s7
    s8["Set cached"]
    s7 --> s8
    s9{"the cached exists and the cached's spec dir…?"}
    s8 --> s9
    s10["Sorts Object.keys(configStamps)"]
    s9 -- "Yes" --> s10
    s11["readSpecs(root)"]
    s9 --> s11
    s12["For each spec in specs"]
    s11 --> s12
    s13["extractStoriesFromSpecs(root, specs)"]
    s12 --> s13
    s14["Maps each item of baseStories ((story) = ({ .…"]
    s13 --> s14
    s15{"the disk exists?"}
    s14 --> s15
    s16["Handle branch"]
    s15 -- "Yes" --> s16
    s17(["Return { baseStories, specs }"])
    s15 --> s17
```

- Sets the spec directory to `loadConfig(root).spec.dir`.
- Sorts `specFiles(root)`.
- Returns `{ baseStories: [], specs: [] }` if the project specs' length is missing.
- Calls `collectSpecConfigStamps(root, specDir, memo)`.
- Sets the disk to the memo's disk.
- Sets the cached to `disk?.index.specIndex`.
- When the cached exists and the cached's spec directory is the spec directory and `cached.stories.every((story) => Array.isArray(story.citationHeadings))`:
  - Sorts `Object.keys(configStamps)`.
  - Sorts `Object.keys(cached.configStamps)`.
  - Sets the config match to `configKeys.length === cachedConfigKeys.length && configKeys.every((k, idx) => k ===…`.
  - Sorts `Object.keys(cached.specStamps).filter((f) => !isStd(f))`.
  - Sets the spec list match to `projectSpecs.length === cachedProjectSpecs.length && projectSpecs.every((f, idx) =>…`.
  - When the config match exists and the spec list match exists:
    - Sets the all stamps valid to true.
    - Walks through each entry (`specFile` and `expectedStamp`) in `Object.entries(cached.specStamps)`:
      - Calls `statStampMemo(located(root, specFile), memo)`.
      - When the info is missing or the info's settled is missing or the info's stamp is not the expected stamp:
        - Updates the all stamps valid to false.
        - Exits the loop.
    - When the all stamps valid exists:
      - Sets the base stories to an empty list.
      - Walks through each item in the cached's stories:
        - Saves its ID in the memo's spec section hashes.
        - Sets `{ specSectionHash: _hash, ...base }` to the item.
        - Appends the base to the base stories.
      - Returns `{ baseStories }`.
- Calls `readSpecs(root)`.
- Walks through each spec in the specs:
  - Saves its file in the memo's specs by file.
- Calls `extractStoriesFromSpecs(root, specs)`.
- Transforms each item of the base stories.
- When the disk exists:
  - Sets the spec stamps to an empty object.
  - Walks through each spec in the specs:
    - Calls `statStampMemo(located(root, spec.file), memo)`.
    - Updates `specStamps[spec.file] = info?.settled ? info.stamp : info ? `unsettled:${info.stamp…`.
  - When `Object.keys(specStamps).length` exceeds 0:
    - Updates `disk.index.specIndex = { specDir, configStamps, specStamps, stories: cachedStories…`.
    - Updates `disk.dirty = true`.
- Returns `baseStories` and `specs`.

*Source: [cache.ts:2211–2285](../../../../../packages/vibestack/src/qa/cache.ts#L2211-L2285)*

### `scanCitationsCached(root, dirs, memo)`

*Takes `root` (text), `dirs` (list of text), and `memo` (`QaFingerprintMemo`); returns list of `Citation`.*

```mermaid
flowchart TD
    s1(["scanCitationsCached"])
    s2["Set spec directory"]
    s1 --> s2
    s3["Set citations spec directory"]
    s2 --> s3
    s4["Set disk"]
    s3 --> s4
    s5["Set rows"]
    s4 --> s5
    s6["For each dir in dirs"]
    s5 --> s6
    s7(["Return rows"])
    s6 --> s7
```

- Sets the spec directory to `loadConfig(root).spec.dir`.
- Sets the citations spec directory to links-v5:" + specDir.
- Sets the disk to the memo's disk.
- Sets the rows to an empty list.
- Walks through each directory in the dirs:
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(absDir)`:
    - Walks through each file in `packageCode(absDir)`:
      - Sets the direction to ``${dir}${file}``.
      - Builds a temporary path alongside the destination.
      - Calls `statStampMemo(abs, memo)`.
      - When the stamp info exists:
        - Sets the existing to `ownGet(disk.index.files, rel)` when the disk exists, otherwise nothing (`undefined`).
        - When the existing exists and `existing.settled` and the existing's stamp is the stamp info's stamp and the existing's citations spec directory is the citations spec directory and `existing.citations …`:
          - Saves the abs in the memo's file digests.
          - Walks through each item in the existing's citations:
            - Appends the item to the rows.
          - Skips to the next iteration.
        - Sets the buf to nothing (`undefined`).
        - Tries to updates the buf to `fs.readFileSync(abs)`; if that fails, skips to the next iteration.
        - Calls `createHash("sha256").update(buf).digest("hex")`.
        - Saves the abs in the memo's file digests.
        - Calls `fileCitations(rel, buf.toString("utf8"), specDir)`.
        - Walks through each item in the items:
          - Appends the item to the rows.
        - When the disk exists:
          - Sets the next to `{ ...(existing && existing.stamp === stampInfo.stamp ? existing : {}), stamp: stamp…`.
          - Updates `disk.index.files[rel] = next`.
          - Updates `disk.dirty = true`.
- Returns the rows.

*Source: [cache.ts:2287–2342](../../../../../packages/vibestack/src/qa/cache.ts#L2287-L2342)*

### `receiptsPath(root)`

*Takes `root` (text); returns text.*

Builds a temporary path alongside the destination.

*Source: [cache.ts:2344–2346](../../../../../packages/vibestack/src/qa/cache.ts#L2344-L2346)*

### `withReceiptsLock(root, fn)`

*Takes `root` (text) and `fn` (function returning `T`); returns `T`.*

```mermaid
flowchart TD
    s1(["withReceiptsLock"])
    s2["Gets the parent directory of receiptsPath(roo…"]
    s1 --> s2
    s3["Builds path from dir / receipts.lock"]
    s2 --> s3
    s4["Set deadline"]
    s3 --> s4
    s5["Set delay"]
    s4 --> s5
    s6["For ; ;"]
    s5 --> s6
```

- Gets the parent directory of `receiptsPath(root)`.
- Builds a temporary path alongside the destination.
- Sets the deadline to `performance.now() + RECEIPTS_LOCK_TIMEOUT_MS`.
- Sets the delay to 10.
- For ; ; :
  - Creates directory `dir`.
  - Sets the held to nothing (`undefined`).
  - Tries to updates the held to `tryLock(lockFile)`; if that fails, throws `error` if `!(error instanceof Error && "code" in error && error.code === "ENOENT")`.
  - When the held is a function:
    - Runs with guaranteed cleanup:
      - Delegates to `fn()`.
      Always afterwards: calls `held()`.
  - Sets the remaining to `deadline - performance.now()`.
  - Throws an error if the remaining is at most 0.
  - Calls `Atomics.wait(LOCK_SLEEP_BUF, 0, 0, Math.min(remaining, delay))`.
  - Updates the delay to `Math.min(200, delay * 2)`.

*Source: [cache.ts:2351–2376](../../../../../packages/vibestack/src/qa/cache.ts#L2351-L2376)*

### `emptyStore(defaultBranch)`

*Takes `defaultBranch` (text); returns `QaReceiptStore`.*

Returns an object containing `version` and `defaultBranch`.

*Source: [cache.ts:2378–2384](../../../../../packages/vibestack/src/qa/cache.ts#L2378-L2384)*

### `readQaReceipts(root)`

Read `.cache/qa/receipts.json`, returning an empty versioned store if absent or invalid.

*Takes `root` (text); returns `QaReceiptStore`.*

```mermaid
flowchart TD
    s1(["readQaReceipts"])
    s2["receiptData(root)"]
    s1 --> s2
    s3["emptyStore(raw.defaultBranch)"]
    s2 --> s3
    s4["For each [branch, entries] in Object.entries(…"]
    s3 --> s4
    s5(["Return store"])
    s4 --> s5
```

- Calls `receiptData(root)`.
- Calls `emptyStore(raw.defaultBranch)`.
- Walks through each entry (`branch` and `entries`) in `Object.entries(raw.branches)`:
  - When the entries exists:
    - Calls `nullProtoRecord<QaReceipt>()`.
    - Walks through each entry (`id` and `value`) in `Object.entries(entries)`:
      - If `validReceipt(value, branch, id)`, updates `valid[id] = value`.
    - Updates `store.branches[branch] = valid`.
- Returns the store.

*Source: [cache.ts:2387–2399](../../../../../packages/vibestack/src/qa/cache.ts#L2387-L2399)*

### `validReceipt(value, branch, id)`

*Takes `value`, `branch` (text), and `id` (text); returns yes/no flag.*

Returns false if the value is missing or the value is not an object or the value is an array, sets `r` to the value, and returns whether the r's branch is the branch and the r's story ID is the ID and `(r.status === "pass" || r.status === "fail") &…`.

*Source: [cache.ts:2401–2412](../../../../../packages/vibestack/src/qa/cache.ts#L2401-L2412)*

### `receiptData(root)`

*Takes `root` (text); returns `Omit<QaReceiptStore, "branches"> & { branches: Record<string, Record<string, unknown> | null>; }`.*

```mermaid
flowchart TD
    s1(["receiptData"])
    s2["getDefaultBranch(root)"]
    s1 --> s2
    s3["receiptsPath(root)"]
    s2 --> s3
    s4{"!fs.existsSync(file)?"}
    s3 --> s4
    s5["emptyStore(defaultBranch)"]
    s4 -- "Yes" --> s5
    s6["Protected scope + error handlers"]
    s4 --> s6
```

- Calls `getDefaultBranch(root)` (Detect the repository's default branch (`origin/HEAD`, `main`, `develop`, or `master`), falling back to `"main"`.).
- Calls `receiptsPath(root)`.
- If `!fs.existsSync(file)`, delegates to `emptyStore(defaultBranch)`.
- Tries the following:
  - Parses `fs.readFileSync(file, "utf8")` as JSON.
  - If the parsed's version is not the qa schema version (`QA_SCHEMA_VERSION`) or the parsed's branches is missing or the parsed's branches is not an object or the parsed's branches is an array, delegates to `emptyStore(defaultBranch)`.
  - Calls `nullProtoRecord<Record<string, unknown> | null>()`.
  - Walks through each entry (`name` and `entries`) in `Object.entries(parsed.branches)`:
    - Updates `branches[name] = entries && typeof entries === "object" && !Array.isArray(en…`.
  - Returns an object containing `version` and `defaultBranch`.
  On failure:
    - Delegates to `emptyStore(defaultBranch)`.

*Source: [cache.ts:2414–2431](../../../../../packages/vibestack/src/qa/cache.ts#L2414-L2431)*

### `qaEvidence(root, branch?)`

*Takes `root` (text) and optional `branch` (text); returns `{ assess: (story: QaStory, fingerprint: string, changed?: string[], unresolvedInput?: string) => Pick<QaPlanEntry, "status" | "reason" | "receipt">; defaultBranch: string; }`.*

```mermaid
flowchart TD
    s1(["qaEvidence"])
    s2["receiptData(root)"]
    s1 --> s2
    s3["ownGet(branches, branch)"]
    s2 --> s3
    s4["Set assess(story, fingerprint, changed, unres…"]
    s3 --> s4
    s5(["Return { assess, defaultBranch }"])
    s4 --> s5
```

- Calls `receiptData(root)`.
- Calls `ownGet(branches, branch)`.
- Helper **`assess(story, fingerprint, changed, unresolvedInput)`:**
  - Sets the source to the branch when the exact is not set or the exact exists and `Object.hasOwn(exact, story.id)`, otherwise the default branch.
  - Calls `ownGet(branches, source)`.
  - Sets the value to nothing (`null`) when the entries is not set, otherwise `ownGet(entries, story.id)`.
  - Sets the receipt to the value when `validReceipt(value, source, story.id)`, otherwise nothing (`undefined`).
  - Returns an object containing `receipt` and `reason` if the story's coverage is "uncovered".
  - Returns an object containing `status` and `reason` if the receipt is missing.
  - Returns an object containing `receipt` and `reason` if the receipt's status is "fail".
  - Returns an object containing `receipt` and `reason` if `receipt.manual`.
  - Returns an object containing `receipt` and `reason` if the unresolved input exists.
  - Returns an object containing `receipt` and `reason` if `receipt.testFiles` and the receipt's test files length is not the story's test files length or `receipt.testFiles.some((f, i) => f !== story.testFiles[i])`.
  - Returns an object containing `receipt` and `reason` when the receipt's fingerprint is not the fingerprint, otherwise returns an object containing `receipt` and `reason`.
- Returns `assess` and `defaultBranch`.

*Source: [cache.ts:2433–2459](../../../../../packages/vibestack/src/qa/cache.ts#L2433-L2459)*

### `recordQaReceipts(root, inputs)`

Batch-record one or more story QA pass/fail receipts with a single read + single atomic write.

*Takes `root` (text) and `inputs` (list of `RecordQaReceiptInput`); returns list of `QaReceipt`.*

Returns an empty list if the inputs is empty, resolves path from `root`, sets the default current branch to `getCurrentBranch(resolvedRoot)` when `inputs.some((item) => !item.branch?.trim())`, otherwise "", and delegates to `withReceiptsLock(resolvedRoot, () => { const store = receiptData(resolvedRoot); const r…`.

*Source: [cache.ts:2462–2500](../../../../../packages/vibestack/src/qa/cache.ts#L2462-L2500)*

### `recordQaReceipt(root, input)`

Record a single story's QA pass/fail receipt in `.cache/qa/receipts.json`.

*Takes `root` (text) and `input` (`RecordQaReceiptInput`); returns `QaReceipt`.*

Returns `recordQaReceipts(root, [input])[0]`.

*Source: [cache.ts:2503–2505](../../../../../packages/vibestack/src/qa/cache.ts#L2503-L2505)*

### `clearQaCache(root)`

Remove `.cache/qa/` (receipts, disk index, and evidence bundles).

*Takes `root` (text); returns `{ removed: boolean; path: string; }`.*

- Builds a temporary path alongside the destination.
- Returns `{ removed: false, path: cacheDir }` if `!fs.existsSync(cacheDir)`.
- Sets the retired to ``${cacheDir}.${randomUUID()}``.
- Calls `withReceiptsLock(root, () => fs.renameSync(cacheDir, retired))`.
- Calls `fs.rmSync(retired, { recursive: true, force: true })`.
- Returns `{ removed: true, path: cacheDir }`.

*Source: [cache.ts:2508–2515](../../../../../packages/vibestack/src/qa/cache.ts#L2508-L2515)*

### `planQa(root, options?)`

Plan which stories are cached, stale, failed, new, or uncovered, and select the minimal set of stories & test files to run.

*Takes `root` (text) and optional `options` (`QaPlanOptions`); returns `QaPlan`.*

```mermaid
flowchart TD
    s1(["planQa"])
    s2["fs.realpathSync(path.resolve(root))"]
    s1 --> s2
    s3["Set branch"]
    s2 --> s3
    s4["qaEvidence(resolvedRoot, branch)"]
    s3 --> s4
    s5["createQaFingerprintMemo(undefined, resolvedRo…"]
    s4 --> s5
    s6["memo.disk = readDiskIndex(resolvedRoot)"]
    s5 --> s6
    s7["loadSpecStoriesCached(resolvedRoot, memo)"]
    s6 --> s7
    s8["discoverCodeDirs(resolvedRoot)"]
    s7 --> s8
    s9["memo.codeDirs = dirs"]
    s8 --> s9
    s10["Set citation rows"]
    s9 --> s10
    s11["attachCitationsToStories(baseStories, citatio…"]
    s10 --> s11
    s12["Set matched IDs"]
    s11 --> s12
    s13["Boolean(options.all)"]
    s12 --> s13
    s14["Set changed only"]
    s13 --> s14
    s15["Set explicit base"]
    s14 --> s15
    s16["Set ci base"]
    s15 --> s16
    s17["collectChangedFiles( resolvedRoot, explicitBa…"]
    s16 --> s17
    s18["Set warnings"]
    s17 --> s18
    s19["Set changed set"]
    s18 --> s19
    s20["Set need all tracked"]
    s19 --> s20
    s21["Set all tracked files"]
    s20 --> s21
    s22["Set entries"]
    s21 --> s22
    s23["For each story in allStories"]
    s22 --> s23
    s24{"memo.disk?"}
    s23 --> s24
    s25["writeDiskIndex(resolvedRoot, memo.disk)"]
    s24 -- "Yes" --> s25
```

- Calls `fs.realpathSync(path.resolve(root))`.
- Sets the branch to whether `options.branch?.trim()` or `getCurrentBranch(resolvedRoot)`.
- Calls `qaEvidence(resolvedRoot, branch)`.
- Calls `createQaFingerprintMemo(undefined, resolvedRoot)` (Create a fresh per-call memoization context for fingerprinting many stories against one snapshot.).
- Updates `memo.disk = readDiskIndex(resolvedRoot)`.
- Calls `loadSpecStoriesCached(resolvedRoot, memo)`.
- Calls `discoverCodeDirs(resolvedRoot)`.
- Updates `memo.codeDirs = dirs`.
- Sets the citation rows to `scanCitationsCached(resolvedRoot, dirs, memo)` when `baseStories.length`, otherwise an empty list.
- Calls `attachCitationsToStories(baseStories, citationRows, dirs, resolvedRoot)`.
- Sets the matched IDs to `options.story?.trim() ? new Set(findStories(allStories, options.story).map((s) => s…`.
- Calls `Boolean(options.all)`.
- Sets the changed only to the options' changed (falling back to whether the mode all is missing and the matched IDs is missing).
- Sets the explicit base to whether `options.base?.trim()` or undefined exists.
- Sets the ci base to whether the explicit base is missing and the changed only exists and `process.env.GITHUB_BASE_REF?.trim() ? `origin/${pro…`.
- Calls `collectChangedFiles( resolvedRoot, explicitBase ?? ciBase, { autoDetected: !explicitBas…`.
- Sets the warnings to `[baseWarning]` when the base warning exists, otherwise an empty list.
- Sets the changed set to `new Set(changedFiles)`.
- Sets the need all tracked to whether the changed files is non-empty.
- Sets the all tracked files to `new Set<string>()`.
- Sets the entries to an empty list.
- Walks through each story in the all stories:
  - When `!(matchedIds && !matchedIds.has(story.id) && !needAllTracked)`:
    - Calls `computeStoryFingerprint(resolvedRoot, story, { maxImportDepth: options.maxImportDepth, …` (Compute a content-addressed SHA-256 fingerprint for a single story over: - QA schema version, - Story prose, rules under the story, rule dependencies in shared domain/imported specs, and imported spec files, - Citing `src/`, `test/`, and `qa/` files plus their local & workspace imports, - Owning `package.json`, `tsconfig.json`, `vitest.config.*`, and lockfile slice digest, - `emulators/manifest.json` and its referenced emulator files (if present).).
    - When the need all tracked exists:
      - Walks through each file in the fp's tracked files:
        - Adds the file to the all tracked files.
    - When `!(matchedIds && !matchedIds.has(story.id))`:
      - Filters the fp's tracked files to items where the changed set already contains the file.
      - Calls `assess(story, fp.fingerprint, touchedChangedFiles, fp.unresolvedInput)`.
      - Sets the selected to whether `changedOnly ? (status === "uncovered" && story.testFiles.length > 0)` or `(Boolean(op…`.
      - Appends an object containing `story` and `selected` to the entries.
- If `memo.disk`, calls `writeDiskIndex(resolvedRoot, memo.disk)`.
- Filters the changed files to items where the all tracked files does not contain the file and `!IGNORED_UNMAPPED.t…`.
- Filters the entries to items where `entry.selected`.
- Sorts `[...new Set(selectedStories.flatMap((entry) => entry.story.testFiles))]`.
- Sets the summary to an object containing `total` and `cached`.
- Returns an object containing `root`, `branch`, and `changedFiles`.

*Source: [cache.ts:2521–2630](../../../../../packages/vibestack/src/qa/cache.ts#L2521-L2630)*
