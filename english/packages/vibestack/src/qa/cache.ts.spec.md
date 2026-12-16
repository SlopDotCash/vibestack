# cache.ts

*Source: [packages/vibestack/src/qa/cache.ts](../../../../../packages/vibestack/src/qa/cache.ts) · TypeScript · rev `ff2eb48420f6`*

## Types & Contracts

- **`QaReceiptStatus`** *(type)* — "pass" | "fail" · [cache.ts:55](../../../../../packages/vibestack/src/qa/cache.ts#L55)
- **`QaStoryPlanStatus`** *(type)* — "cached" | "stale" | "failed" | "new" | "uncovered" · [cache.ts:56](../../../../../packages/vibestack/src/qa/cache.ts#L56)
- **`QaReceipt`** *(interface)* — `manual?: boolean`, `storyId: string`, `fingerprint: string`, `status: QaReceiptStatus`, `recordedAt: string`, `branch: string`, `durationMs?: number`, `testFiles?: string[]`, `evidenceDir?: string`, `note?: string` · [cache.ts:58–69](../../../../../packages/vibestack/src/qa/cache.ts#L58-L69)
- **`QaReceiptStore`** *(interface)* — `version: typeof QA_SCHEMA_VERSION`, `defaultBranch: string`, `branches: Record<string, Record<string, QaReceipt>>` · [cache.ts:71–75](../../../../../packages/vibestack/src/qa/cache.ts#L71-L75)
- **`WorkspacePkgInfo`** *(interface)* — readonly `name: string`, readonly `relDir: string`, readonly `absDir: string`, readonly `exports?: unknown`, readonly `main?: string`, readonly `module?: string` · [cache.ts:77–84](../../../../../packages/vibestack/src/qa/cache.ts#L77-L84)
- **`QaCachedSpecStory`** *(interface)* — `specSectionHash: string` · [cache.ts:86–88](../../../../../packages/vibestack/src/qa/cache.ts#L86-L88)
- **`QaSpecIndexCache`** *(interface)* — `specDir: string`, `configStamps: Record<string, string>`, `specStamps: Record<string, string>`, `stories: QaCachedSpecStory[]` · [cache.ts:90–95](../../../../../packages/vibestack/src/qa/cache.ts#L90-L95)
- **`QaCachedFileEntry`** *(interface)* — `stamp: string`, `settled: boolean`, `sha256: string`, `citationsSpecDir?: string`, `citations?: Citation[]`, `workspaceSig?: string`, `directImports?: string[]`, `scriptAliases?: [string, string | null][]`, `hasUnresolvedImport?: boolean` · [cache.ts:97–107](../../../../../packages/vibestack/src/qa/cache.ts#L97-L107)
- **`QaDiskIndex`** *(interface)* — `version: typeof QA_INDEX_VERSION`, `specIndex?: QaSpecIndexCache`, `files: Record<string, QaCachedFileEntry>` · [cache.ts:109–113](../../../../../packages/vibestack/src/qa/cache.ts#L109-L113)
- **`QaDiskIndexState`** *(interface)* — readonly `previousText?: string`, readonly `index: QaDiskIndex`, readonly `nowNs: bigint`, `dirty: boolean` · [cache.ts:115–120](../../../../../packages/vibestack/src/qa/cache.ts#L115-L120)
- **`QaFingerprintMemo`** *(interface)* — Per-call memoization state shared across stories in `planQa` (zero behavioral change). (readonly `root?: string`, readonly `specs?: readonly Spec[]`, readonly `specsByFile: Map<string, Spec>`, readonly `ownerRulesBySpec: Map<string, Map<string, Spec["rules"][number]>>`, readonly `specSectionHashes: Map<string, string>`, readonly `fileExists: Map<string, boolean>`, readonly `fileStamps: Map<string, { stamp: string; settled: boolean } | null>`, readonly `realPaths: Map<string, string | null>`, readonly `directImports: Map<string, readonly string[]>`, `unresolvedInput?: Map<string, string>`, readonly `closures: Map<string, { files: readonly string[]; codeChunk: string }>`, readonly `fileDigests: Map<string, string>`, readonly `emulators: Map<string, { files: readonly string[]; chunk: string; }>`, readonly `lockSlices: Map<string, string>`, `scriptConfigurations?: Map<string, readonly string[]>`, `workspaceTestFiles?: Map<string, readonly string[] | undefined>`, `scriptResolvers?: Map<string, ((specifier: string, file: string) => string | null) | null>`, readonly `configChunks: Map<string, { configFiles: string[]; configChunk: string; configIssue?:…`, readonly `fileIds: Map<string, number>`, readonly `idToFile: string[]`, readonly `idToDigestLine: (string | undefined)[]`, readonly `idToDirectIds: (readonly number[] | undefined)[]`, readonly `idToPkgIdx: number[]`, `workspaceList?: WorkspacePkgInfo[]`, `workspaceMap?: Map<string, WorkspacePkgInfo>`, `workspaceImports?: Map<string, readonly string[]>`, `workspaceSig?: string`, `codeDirs?: readonly string[]`, `solidityRemappings?: Map<string, readonly [string, string][]>`, `pythonPaths?: Map<string, readonly string[]>`, `pytestSettings?: Map<string, PytestSettings | undefined>`, `cargoPackageNames?: Map<string, string | null>`, `cargoWorkspaceCrates?: Map<string, string>`, `targetModuleFiles?: Map<string, readonly string[]>`, `lockFile?: string | null`, `disk?: QaDiskIndexState`, `visitMarks?: Uint32Array`, `visitEpoch?: number`) · [cache.ts:123–165](../../../../../packages/vibestack/src/qa/cache.ts#L123-L165)
- **`StoryFingerprintOptions`** *(interface)* — `maxImportDepth?: number`, `emulatorManifest?: string`, `specs?: readonly Spec[]`, `memo?: QaFingerprintMemo` · [cache.ts:196–205](../../../../../packages/vibestack/src/qa/cache.ts#L196-L205)
- **`StoryFingerprintResult`** *(interface)* — `fingerprint: string`, `unresolvedInput?: string`, `closureFiles: string[]`, `emulatorFiles: string[]`, `trackedFiles: string[]` · [cache.ts:207–216](../../../../../packages/vibestack/src/qa/cache.ts#L207-L216)
- **`QaPlanOptions`** *(interface)* — `changed?: boolean`, `base?: string`, `story?: string`, `all?: boolean`, `noCache?: boolean`, `branch?: string`, `emulatorManifest?: string`, `maxImportDepth?: number` · [cache.ts:218–227](../../../../../packages/vibestack/src/qa/cache.ts#L218-L227)
- **`QaPlanEntry`** *(interface)* — `story: QaStory`, `status: QaStoryPlanStatus`, `selected: boolean`, `fingerprint: string`, `closureFiles: string[]`, `emulatorFiles: string[]`, `trackedFiles: string[]`, `changedFiles: string[]`, `receipt?: QaReceipt`, `reason: string` · [cache.ts:229–240](../../../../../packages/vibestack/src/qa/cache.ts#L229-L240)
- **`QaPlan`** *(interface)* — `root: string`, `branch: string`, `defaultBranch: string`, `changedFiles: string[]`, `unmappedChangedFiles: string[]`, `warnings: string[]`, `stories: QaPlanEntry[]`, `selectedStories: QaPlanEntry[]`, `selectedTestFiles: string[]`, `summary: { total: number; cached: number; stale: number; failed: number; new: nu…` · [cache.ts:242–261](../../../../../packages/vibestack/src/qa/cache.ts#L242-L261)
- **`RecordQaReceiptInput`** *(interface)* — `manual?: boolean`, `storyId: string`, `fingerprint: string`, `status: QaReceiptStatus`, `durationMs?: number`, `testFiles?: string[]`, `evidenceDir?: string`, `note?: string`, `branch?: string` · [cache.ts:263–273](../../../../../packages/vibestack/src/qa/cache.ts#L263-L273)
- **`PytestSettings`** *(type)* — { paths: string[]; addopts: string } · [cache.ts:1202](../../../../../packages/vibestack/src/qa/cache.ts#L1202)
- **`ClosureResult`** *(interface)* — `files: readonly string[]`, `codeChunk: string`, `pkgIndices: readonly number[]` · [cache.ts:1596–1600](../../../../../packages/vibestack/src/qa/cache.ts#L1596-L1600)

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

*Takes optional `specs` (`readonly Spec[]`) and optional `root` (`string`); returns `QaFingerprintMemo`.*

- Sets the specs by file to whether `new Map<string, Spec>()`.
- When the specs exists:
  - Walks through each spec in the specs:
    - Saves its file in the specs by file.
- Returns `{ ...(root ? { root: fs.realpathSync(path.resolve(root)) } : {}), specs, specsByFile, own…`.

*Source: [cache.ts:168–194](../../../../../packages/vibestack/src/qa/cache.ts#L168-L194)*

### `toPosix(rel)`

*Takes `rel` (`string`); returns `string`.*

Delegates to `rel.split(path.sep).join("/")`.

*Source: [cache.ts:330–332](../../../../../packages/vibestack/src/qa/cache.ts#L330-L332)*

### `nullProtoRecord()`

*Returns `Record<string, T>`.*

Delegates to `Object.create(null)`.

*Source: [cache.ts:334–336](../../../../../packages/vibestack/src/qa/cache.ts#L334-L336)*

### `toNullProtoRecord(src)`

*Takes `src` (`Record<string, T> | undefined`); returns `Record<string, T>`.*

- Calls `nullProtoRecord<T>()`.
- Returns the out if the source is missing.
- For each `[key, value]` in `Object.entries(src)`:
  - Updates `out[key] = value`.
- Returns the out.

*Source: [cache.ts:338–345](../../../../../packages/vibestack/src/qa/cache.ts#L338-L345)*

### `ownGet(rec, key)`

*Takes `rec` (`Record<string, T> | undefined`) and `key` (`string`); returns `T | undefined`.*

Returns whether the rec exists and `Object.hasOwn(rec, key) ? rec[key] : undefined`.

*Source: [cache.ts:347–349](../../../../../packages/vibestack/src/qa/cache.ts#L347-L349)*

### `isFile(filePath)`

*Takes `filePath` (`string`); returns `boolean`.*

- Tries to returns `fs.statSync(filePath, { throwIfNoEntry: false })?.isFile() ?? false`; if that fails, returns false.

*Source: [cache.ts:351–357](../../../../../packages/vibestack/src/qa/cache.ts#L351-L357)*

### `statStampMemo(absPath, memo)`

*Takes `absPath` (`string`) and `memo` (`QaFingerprintMemo`); returns `{ stamp: string; settled: boolean; } | null`.*

- Calls `memo.fileStamps.get(absPath)`.
- Returns the cached if the cached is present.
- Calls `fs.statSync(absPath, { bigint: true, throwIfNoEntry: false })`.
- When the stat is missing or `!stat.isFile()`:
  - Saves the abs path in the memo's file stamps.
  - Saves the abs path in the memo's file exists.
  - Returns nothing (`null`).
- Sets the now ns to `memo.disk?.nowNs ?? BigInt(Date.now()) * 1_000_000n`.
- Sets the changed to the stat's mtime ns when the stat's mtime ns exceeds the stat's ctime ns, otherwise the stat's ctime ns.
- Sets the info to whether `{ stamp: formatStamp(stat), settled: changed` is below `nowNs - SETTLE_NS }`.
- Saves the abs path in the memo's file stamps.
- Saves the abs path in the memo's file exists.
- Returns the info.

*Source: [cache.ts:359–374](../../../../../packages/vibestack/src/qa/cache.ts#L359-L374)*

### `isFileMemo(filePath, memo)`

*Takes `filePath` (`string`) and `memo` (`QaFingerprintMemo`); returns `boolean`.*

- Calls `memo.fileExists.get(filePath)`.
- Returns the cached if the cached is present.
- Calls `isFile(filePath)`.
- Saves the file path in the memo's file exists.
- Returns the result.

*Source: [cache.ts:376–382](../../../../../packages/vibestack/src/qa/cache.ts#L376-L382)*

### `realPathMemo(filePath, memo)`

*Takes `filePath` (`string`) and `memo` (`QaFingerprintMemo`); returns `string | null`.*

- Calls `memo.realPaths.get(filePath)`.
- Returns the cached if the cached is present.
- Sets the result to nothing (`undefined`).
- Tries to updates the result to `fs.realpathSync(filePath)`; if that fails, clears the result.
- Saves the file path in the memo's real paths.
- Returns the result.

*Source: [cache.ts:384–395](../../../../../packages/vibestack/src/qa/cache.ts#L384-L395)*

### `resolveGitDir(gitTop)`

*Takes `gitTop` (`string`); returns `string | undefined`.*

- Calls `path.join(gitTop, ".git")`.
- Calls `fs.lstatSync(dotGit, { throwIfNoEntry: false })`.
- Returns nothing (`undefined`) if the stat is missing.
- Returns the dot git if `stat.isDirectory()`.
- When `stat.isFile()`:
  - Tries the following:
    - Calls `fs.readFileSync(dotGit, "utf8").trim()`.
    - Calls `/^gitdir:\s*(.+)$/.exec(content)`.
    - If the match exists, delegates to `path.resolve(gitTop, match[1].trim())`.
    On failure:
      - Returns nothing (`undefined`).
- Returns nothing (`undefined`).

*Source: [cache.ts:397–412](../../../../../packages/vibestack/src/qa/cache.ts#L397-L412)*

### `resolveGitCommonDir(gitDir)`

*Takes `gitDir` (`string`); returns `string`.*

- Calls `path.join(gitDir, "commondir")`.
- When `isFile(commonFile)`:
  - Tries to delegates to `path.resolve(gitDir, fs.readFileSync(commonFile, "utf8").trim())`; if that fails, returns the git directory.
- Returns the git directory.

*Source: [cache.ts:414–424](../../../../../packages/vibestack/src/qa/cache.ts#L414-L424)*

### `gitRun(cwd, args)`

*Takes `cwd` (`string`) and `args` (`string[]`); returns `string | undefined`.*

Calls `spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 24 })`, then returns nothing (`undefined`) when `res.error` or the response's status is not 0, otherwise returns the response's stdout.

*Source: [cache.ts:426–430](../../../../../packages/vibestack/src/qa/cache.ts#L426-L430)*

### `envBranchFallback()`

*Returns `string`.*

Sets the candidate to whether `process.env.VIBESTACK_REMOTE_BRANCH?.trim()` or `process.env.GITHUB_HEAD_REF?.trim() …`, then returns candidate || "default.

*Source: [cache.ts:432–438](../../../../../packages/vibestack/src/qa/cache.ts#L432-L438)*

### `getCurrentBranch(root)`

Current git branch name, falling back to remote/CI env vars or `"default"` when outside a git repo or detached.

*Takes `root` (`string`); returns `string`.*

- Calls `findGitTopLevel(root)`.
- If the git top is missing, delegates to `envBranchFallback()`.
- Calls `resolveGitDir(gitTop)`.
- When the git directory exists:
  - Calls `path.join(gitDir, "HEAD")`.
  - When `isFile(headFile)`:
    - Tries the following:
      - Calls `fs.readFileSync(headFile, "utf8").trim()`.
      - If the head starts with "ref: refs/heads/", delegates to `head.slice("ref: refs/heads/".length)`.
      - Delegates to `envBranchFallback()`.
      On failure: handles it with ``.
- Calls `gitRun(gitTop, ["rev-parse", "--abbrev-ref", "HEAD"])?.trim()`.
- If the out is missing or the out is "HEAD", delegates to `envBranchFallback()`.
- Returns the out.

*Source: [cache.ts:441–458](../../../../../packages/vibestack/src/qa/cache.ts#L441-L458)*

### `getDefaultBranch(root)`

Detect the repository's default branch (`origin/HEAD`, `main`, `develop`, or `master`), falling back to `"main"`.

*Takes `root` (`string`); returns `string`.*

- Calls `findGitTopLevel(root)`.
- Returns "main" if the git top is missing.
- Calls `resolveGitDir(gitTop)`.
- When the git directory exists:
  - Calls `resolveGitCommonDir(gitDir)`.
  - Calls `path.join(commonDir, "refs", "remotes", "origin", "HEAD")`.
  - When `isFile(originHead)`:
    - Tries the following:
      - Calls `fs.readFileSync(originHead, "utf8").trim()`.
      - Calls `/^ref:\s*refs\/remotes\/[^/]+\/(.+)$/.exec(ref)`.
      - Returns `match[1]` if the match exists.
      On failure: handles it with ``.
  - Walks through each candidate in the default branch candidates (`DEFAULT_BRANCH_CANDIDATES`):
    - Returns the candidate if `isFile(path.join(commonDir, "refs", "heads", candidate))`.
  - Calls `path.join(commonDir, "packed-refs")`.
  - When `isFile(packedRefs)`:
    - Tries the following:
      - Calls `fs.readFileSync(packedRefs, "utf8")`.
      - Walks through each candidate in the default branch candidates (`DEFAULT_BRANCH_CANDIDATES`):
        - Returns the candidate if `text.includes(` refs/heads/${candidate}\n`)` or the text ends with ` refs/heads/${candidate}`.
      On failure: handles it with ``.
- Calls `getCurrentBranch(root)` (Current git branch name, falling back to remote/CI env vars or `"default"` when outside a git repo or detached.).
- Returns whether the current is `"default" ? "main" : current`.

*Source: [cache.ts:461–492](../../../../../packages/vibestack/src/qa/cache.ts#L461-L492)*

### `collectChangedFiles(root, baseRef?, options?)`

*Takes `root` (`string`), optional `baseRef` (`string`), and optional `options` (`{ autoDetected?: boolean }`); returns `{ files: string[]; warning?: string; }`.*

- Calls `fs.realpathSync(path.resolve(root))`.
- Calls `findGitTopLevel(resolvedRoot)`.
- Returns whether the base reference exists and `!options.autoDetected ? { files: [], warning: `--base "${baseRef}" ignored bec…` if the git top is missing.
- Sets the changed to whether `new Set<string>()`.
- Sets the add path to `(entry: string) => { if (!entry) return; const abs = path.resolve(gitTop, entry); c…`.
- Calls `gitRun(gitTop, ["status", "--porcelain=v1", "-z", "-uall"])`.
- When the status out exists:
  - Calls `statusOut.split("\0")`.
  - For let i = 0; i < tokens.length; i++:
    - Sets the token to the entry for the i in tokens.
    - When the token exists or the token's length is below 4:
      - Sets the x to the first item in the token.
      - Sets the y to `token[1]`.
      - Calls `addPath(token.slice(3))`.
      - When the x is "R" or the x is "C" or the y is "R" or the y is "C":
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
- Returns `{ files: [...changed].sort(), ...(warning ? { warning } : {}) }`.

*Source: [cache.ts:494–553](../../../../../packages/vibestack/src/qa/cache.ts#L494-L553)*

### `getChangedFiles(root, baseRef?)`

Inspect git status/diff (staged, unstaged, untracked, and optional `baseRef...HEAD`). Returns an empty list cleanly when `root` is not inside a git repository.

*Takes `root` (`string`) and optional `baseRef` (`string`); returns `string[]`.*

Returns `collectChangedFiles(root, baseRef).files`.

*Source: [cache.ts:559–561](../../../../../packages/vibestack/src/qa/cache.ts#L559-L561)*

### `indexPath(root)`

*Takes `root` (`string`); returns `string`.*

Delegates to `path.join(path.resolve(root), QA_INDEX_FILE)`.

*Source: [cache.ts:563–565](../../../../../packages/vibestack/src/qa/cache.ts#L563-L565)*

### `readDiskIndex(root)`

*Takes `root` (`string`); returns `QaDiskIndexState`.*

- Sets the now ns to `BigInt(Date.now()) * 1_000_000n`.
- Sets the empty to whether `{ version: QA_INDEX_VERSION, files: nullProtoRecord<QaCachedFileEntry>() }`.
- Calls `indexPath(root)`.
- Returns `{ index: empty, nowNs, dirty: false }` if `!isFile(file)`.
- Tries the following:
  - Calls `fs.readFileSync(file, "utf8")`.
  - Calls `JSON.parse(previousText)`.
  - Returns `{ index: empty, nowNs, dirty: false }` if the parsed is missing or the parsed is not an object or `(parsed as { version?: unknown }).version` is not the qa index version (`QA_INDEX_VERSION`) or `typeof (parsed as { files?: unkn…`.
  - Sets the raw to the parsed.
  - Sets the index to `{ version: QA_INDEX_VERSION, files: toNullProtoRecord(raw.files), ...(raw.specIndex…`.
  - Returns `{ index, nowNs, previousText, dirty: false }`.
  On failure:
    - Returns `{ index: empty, nowNs, dirty: false }`.

*Source: [cache.ts:567–602](../../../../../packages/vibestack/src/qa/cache.ts#L567-L602)*

### `writeDiskIndex(root, state)`

*Takes `root` (`string`) and `state` (`QaDiskIndexState`).*

- Returns if the state's dirty is missing.
- Tries the following:
  - Calls `JSON.stringify(state.index)`.
  - If the next text is not the state's previous text, calls `writeWhole(indexPath(root), nextText)`.
  - Updates `state.dirty = false`.
  On failure: handles it with ``.

*Source: [cache.ts:604–613](../../../../../packages/vibestack/src/qa/cache.ts#L604-L613)*

### `toRelWithinRoot(root, absPath)`

*Takes `root` (`string`) and `absPath` (`string`); returns `string | undefined`.*

Calls `toPosix(path.relative(root, absPath))`, then returns nothing (`undefined`) when the direction is missing or the direction is "." or the direction is ".." or the direction starts with "../" or `path.isAbsolute(rel)`, otherwise returns the direction.

*Source: [cache.ts:615–619](../../../../../packages/vibestack/src/qa/cache.ts#L615-L619)*

### `readCachedFileBuffer(root, absPath, memo)`

*Takes `root` (`string`), `absPath` (`string`), and `memo` (`QaFingerprintMemo`); returns `{ sha256: string; buf?: Buffer; stampInfo: { stamp: string; settled: boolean; } | null; diskEntry?: QaCachedFileEntry; }`.*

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
  - Returns `{ sha256: existing.sha256, stampInfo, diskEntry: existing }`.
- Calls `fs.readFileSync(absPath)`.
- Calls `createHash("sha256").update(buf).digest("hex")`.
- Saves the abs path in the memo's file digests.
- When the direction exists and the disk exists:
  - Calls `Boolean(existing && existing.stamp === stampInfo.stamp && existing.sha256 === sha256)`.
  - Sets the next to `{ ...(preserve ? existing : {}), stamp: stampInfo.stamp, settled: stampInfo.settled…`.
  - When the preserve is missing or `existing!.settled !== stampInfo.settled`:
    - Updates `disk.index.files[rel] = next`.
    - Updates `disk.dirty = true`.
  - Returns `{ sha256, buf, stampInfo, diskEntry: next }`.
- Returns `sha256`, `buf`, and `stampInfo`.

*Source: [cache.ts:621–661](../../../../../packages/vibestack/src/qa/cache.ts#L621-L661)*

### `fileDigestMemo(root, absPath, memo)`

*Takes `root` (`string`), `absPath` (`string`), and `memo` (`QaFingerprintMemo`); returns `string`.*

- Calls `memo.fileDigests.get(absPath)`.
- Returns the cached if the cached is present.
- Returns `readCachedFileBuffer(root, absPath, memo).sha256` if `memo.disk`.
- Calls `fileDigestIfExists(absPath)`.
- Saves the abs path in the memo's file digests.
- Returns the digest.

*Source: [cache.ts:663–672](../../../../../packages/vibestack/src/qa/cache.ts#L663-L672)*

### `readWorkspacePackageDirs(root, codeDirs)`

*Takes `root` (`string`) and `codeDirs` (`readonly string[]`); returns `string[]`.*

- Sets the dirs to whether `new Set<string>()`.
- Sets the try add to `(dir: string) => { const pkgPath = path.join(dir, "package.json"); if (!isFile(pkgP…`.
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
    - Calls `path.join(root, parent)`.
    - When `fs.existsSync(absParent)`:
      - Tries the following:
        - Walks through each entry in `fs.readdirSync(absParent, { withFileTypes: true })`:
          - If `entry.isDirectory()`, calls `tryAdd(path.join(absParent, entry.name))`.
        On failure: handles it with ``.
- Delegates to `[...dirs].sort()`.

*Source: [cache.ts:674–710](../../../../../packages/vibestack/src/qa/cache.ts#L674-L710)*

### `getWorkspaceMap(root, memo)`

*Takes `root` (`string`) and `memo` (`QaFingerprintMemo`); returns `{ map: Map<string, WorkspacePkgInfo>; sig: string; }`.*

- Returns `{ map: memo.workspaceMap, sig: memo.workspaceSig }` if `memo.workspaceMap` and the memo's workspace sig is present.
- Sets the map to whether `new Map<string, WorkspacePkgInfo>()`.
- Sets the sig parts to `["ts-paths-v2"]`.
- Updates `memo.codeDirs ??= discoverCodeDirs(root)`.
- Walks through each abs directory in `readWorkspacePackageDirs(root, memo.codeDirs)`:
  - Calls `toPosix(path.relative(root, absDir))`.
  - Sets the package to nothing (`undefined`).
  - Tries to updates the package to `manifest(absDir)`; if that fails, skips to the next iteration.
  - When `!(typeof pkg.name !== "string" || !pkg.name.trim())`:
    - Calls `pkg.name.trim()`.
    - Sets the package stamp to statStampMemo(path.join(absDir, "package.json"), memo)?.stamp ?? ".
    - Appends ``${pkgName}\0${relDir}\0${pkgStamp}`` to the sig parts.
    - Saves the package name in the map.
- Walks through each directory direction in `["", ...memo.codeDirs]`:
  - Sets the abs directory to `path.join(root, dirRel)` when the directory direction exists, otherwise the root.
  - Walks through each manifest name in `["Cargo.toml", "foundry.toml", ...PYTEST_CONFIG_FILES]`:
    - Calls `path.join(absDir, manifestName)`.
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

*Takes `root` (`string`), `file` (`string`), and `memo` (`QaFingerprintMemo`); returns `number`.*

- Calls `memo.fileIds.get(file)`.
- Returns the existing if the existing is present.
- If the memo's workspace list is missing, calls `getWorkspaceMap(root, memo)`.
- Sets the ID to the memo's ID to file length.
- Saves the file in the memo's file IDs.
- Appends the file to the memo's ID to file.
- Appends nothing (`undefined`) to the memo's ID to digest line.
- Appends nothing (`undefined`) to the memo's ID to direct IDs.
- Sets the package index to -1.
- Sets the ws list to `memo.workspaceList ?? []`.
- For let i = 0; i < wsList.length; i++:
  - When the file starts with `${wsList[i].relDir}/`:
    - Updates the package index to the i.
    - Exits the loop.
- Appends the package index to the memo's ID to package index.
- Returns the ID.

*Source: [cache.ts:759–778](../../../../../packages/vibestack/src/qa/cache.ts#L759-L778)*

### `digestLineForId(root, id, memo)`

*Takes `root` (`string`), `id` (`number`), and `memo` (`QaFingerprintMemo`); returns `string`.*

- Sets the line to `memo.idToDigestLine[id]`.
- Returns the line if the line is present.
- Sets the file to `memo.idToFile[id]`.
- Calls `fileDigestMemo(root, path.join(root, file), memo)`.
- Updates the line to ``\0CODE\0${file}\0${digest}``.
- Updates `memo.idToDigestLine[id] = line`.
- Returns the line.

*Source: [cache.ts:780–788](../../../../../packages/vibestack/src/qa/cache.ts#L780-L788)*

### `cargoTargets(root, file, memo)`

*Takes `root` (`string`), `file` (`string`), and `memo` (`QaFingerprintMemo`); returns `string[]`.*

- Sets the targets to an empty list.
- Calls `path.dirname(path.join(root, file))`.
- When the file ends with ".rs":
  - For let base = dir; ; base = path.dirname(base):
    - Calls `path.join(base, "Cargo.toml")`.
    - If `isFileMemo(manifest, memo)`, appends `toPosix(path.relative(root, manifest))` to the targets.
    - If the base is the root or the base is `path.dirname(base)`, exits the loop.
- Otherwise:
  - When `path.basename(file)` is "Cargo.toml":
    - Calls `path.join(root, file)`.
    - Calls `untrackedRustInput(root, manifest)`.
    - When the issue exists:
      - Saves the file in `(memo.unresolvedInput ??= new Map())`.
      - Returns the targets.
    - Calls `cargoInputs(manifest)`.
    - Walks through each input in `["build.rs", library, ...paths.map((dep) => path.join(dep, …`:
      - Calls `path.resolve(dir, input)`.
      - Calls `resolveExactWithinRoot(root, candidate, memo)`.
      - When the target exists:
        - Appends the target to the targets.
      - Otherwise:
        - If `isFileMemo(candidate, memo)`, saves the file in `(memo.unresolvedInput ??= new Map())`.
- Returns the targets.

*Source: [cache.ts:790–815](../../../../../packages/vibestack/src/qa/cache.ts#L790-L815)*

### `directImportIdsOf(root, id, memo)`

*Takes `root` (`string`), `id` (`number`), and `memo` (`QaFingerprintMemo`); returns `readonly number[]`.*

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

*Takes `root` (`string`), `candidateBase` (`string`), and `memo` (`QaFingerprintMemo`); returns `string | undefined`.*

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
      - If the direction exists or the direction starts with "../" or `path.isAbsolute(rel)`, if `!(rel.includes("/node_modules/") || rel.startsWith("node_modules/"))`, returns the direction if `!(rel.startsWith(".cache/") || rel.startsWith(".spec-cache/"))`.
- Returns nothing (`undefined`).

*Source: [cache.ts:830–868](../../../../../packages/vibestack/src/qa/cache.ts#L830-L868)*

### `resolveLocalImport(root, fromAbs, specifier, memo)`

*Takes `root` (`string`), `fromAbs` (`string`), `specifier` (`string`), and `memo` (`QaFingerprintMemo`); returns `string | undefined`.*

Sets the clean spec to `specifier.split(/[?#]/, 1)[0]`, then delegates to `resolveLocalCandidate(root, path.resolve(path.dirname(fromAbs), cleanSpec), memo)`.

*Source: [cache.ts:870–873](../../../../../packages/vibestack/src/qa/cache.ts#L870-L873)*

### `pickExportTargets(node, out)`

*Takes `node` and `out` (`string[]`).*

- When the node is a string:
  - Appends the node to the out.
  - Returns.
- Returns if the node is missing or the node is not an object.
- For each `[condition, target]` in `Object.entries(node)`:
  - If the condition does not start with ".", calls `pickExportTargets(target, out)`.

*Source: [cache.ts:875–884](../../../../../packages/vibestack/src/qa/cache.ts#L875-L884)*

### `resolvePackageExportPaths(pkg, subpath)`

*Takes `pkg` (`WorkspacePkgInfo`) and `subpath` (`string`); returns `string[]`.*

- Sets the targets to an empty list.
- Sets the exp to the package's exports.
- When the exp exists and the exp is an object and `Object.keys(exp).some((key) => key.startsWith("."))`:
  - Sets the rec to the exp.
  - When `Object.hasOwn(rec, subpath)`:
    - Calls `pickExportTargets(rec[subpath], targets)`.
  - Otherwise:
    - For each `[pattern, val]` in `Object.entries(rec)`:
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

*Takes `root` (`string`), `specifier` (`string`), `workspaceMap` (`Map<string, WorkspacePkgInfo>`), and `memo` (`QaFingerprintMemo`); returns `string[]`.*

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
- Sets the resolved to whether `new Set<string>()`.
- Walks through each target in the export targets:
  - When the target starts with ".":
    - Calls `path.resolve(pkg.absDir, target)`.
    - Calls `resolveLocalCandidate(root, candidate, memo)`.
    - If the hit exists, adds the hit to the resolved.
    - Calls `/^\.\/dist\/(.+)$/.exec(target)`.
    - When the dist match exists:
      - Calls `path.resolve(pkg.absDir, "src", distMatch[1])`.
      - Calls `resolveLocalCandidate(root, srcCandidate, memo)`.
      - If the source hit exists, adds the source hit to the resolved.
- Returns `[...resolved]`.

*Source: [cache.ts:923–972](../../../../../packages/vibestack/src/qa/cache.ts#L923-L972)*

### `resolveExactWithinRoot(root, candidate, memo)`

*Takes `root` (`string`), `candidate` (`string`), and `memo` (`QaFingerprintMemo`); returns `string | undefined`.*

- Returns nothing (`undefined`) if `!isFileMemo(candidate, memo)`.
- Calls `realPathMemo(candidate, memo)`.
- Returns nothing (`undefined`) if the real is not set.
- Calls `toPosix(path.relative(root, real))`.
- Returns nothing (`undefined`) if the direction is missing or the direction starts with "../" or `path.isAbsolute(rel)`.
- Returns nothing (`undefined`) if `rel.includes("/node_modules/")` or the direction starts with "node_modules/".
- Returns nothing (`undefined`) when the direction starts with ".cache/" or the direction starts with ".spec-cache/", otherwise returns the direction.

*Source: [cache.ts:974–983](../../../../../packages/vibestack/src/qa/cache.ts#L974-L983)*

### `findEnclosingManifestDir(root, absFile, manifestFile)`

*Takes `root` (`string`), `absFile` (`string`), and `manifestFile` (`string`); returns `string | undefined`.*

- Calls `path.resolve(root)`.
- Calls `path.dirname(absFile)`.
- For ; ; :
  - Returns the directory if `fs.existsSync(path.join(dir, manifestFile))`.
  - Returns nothing (`undefined`) if the directory is the real root.
  - Calls `path.dirname(dir)`.
  - Returns nothing (`undefined`) if the parent is the directory or the parent does not start with realRoot.
  - Updates the directory to the parent.

*Source: [cache.ts:985–995](../../../../../packages/vibestack/src/qa/cache.ts#L985-L995)*

### `scriptResolver(root, file, memo)`

*Takes `root` (`string`), `file` (`string`), and `memo` (`QaFingerprintMemo`); returns `((specifier: string, file: string) => string | null) | null`.*

- Updates `memo.scriptResolvers ??= new Map()`.
- Sets the resolvers to the memo's script resolvers.
- Calls `path.dirname(file)`.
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
- Sets the resolve to `dir ? resolvers.get(dir) ?? null : null`.
- Saves the source directory in the resolvers.
- Returns the resolve.

*Source: [cache.ts:997–1021](../../../../../packages/vibestack/src/qa/cache.ts#L997-L1021)*

### `bareImportTargets(root, file, name, memo)`

*Takes `root` (`string`), `file` (`string`), `name` (`string`), and `memo` (`QaFingerprintMemo`); returns `readonly string[]`.*

- Sets the imports to whether `memo.workspaceImports ??= new Map<string, readonly string[]>()`.
- Looks up the name in the imports.
- When the targets is missing:
  - Updates the targets to `resolveWorkspaceImport(root, name, getWorkspaceMap(root, me…`.
  - Saves the name in the imports.
- Calls `scriptResolver(root, file, memo)?.(name, file)`.
- Returns `local ? [local, ...targets] : targets`.

*Source: [cache.ts:1023–1032](../../../../../packages/vibestack/src/qa/cache.ts#L1023-L1032)*

### `sameAliases(root, file, entry, memo)`

*Takes `root` (`string`), `file` (`string`), `entry` (`QaCachedFileEntry`), and `memo` (`QaFingerprintMemo`); returns `boolean`.*

Returns true if `!entry.scriptAliases?.length`, if the file ends with ".py", delegates to `entry.scriptAliases.every(([candidate, target]) => candidate === "" ? JSON.stringify([p…`, and delegates to `entry.scriptAliases.every(([name, target]) => { const resolved = name.startsWith("./") …`.

*Source: [cache.ts:1034–1046](../../../../../packages/vibestack/src/qa/cache.ts#L1034-L1046)*

### `getCargoPackageName(cargoDir, memo)`

*Takes `cargoDir` (`string`) and `memo` (`QaFingerprintMemo`); returns `string | null`.*

- Updates `memo.cargoPackageNames ??= new Map()`.
- Calls `memo.cargoPackageNames.get(cargoDir)`.
- Returns the cached if the cached is present.
- Sets the result to nothing (`null`).
- Tries the following:
  - Calls `fs.readFileSync(path.join(cargoDir, "Cargo.toml"), "utf8")`.
  - Sets the in package to false.
  - Walks through each raw line in `text.split(/\r?\n/)`:
    - Calls `rawLine.replace(/#.*$/, "").trim()`.
    - When the line exists:
      - When the line starts with "[":
        - Updates the in package to `/^\[package\]$/i.test(line)`.
        - Skips to the next iteration.
      - When the in package exists:
        - Calls `/^name\s*=\s*["']([^"']+)["']/.exec(line)`.
        - When the m exists:
          - Updates the result to `m[1]!.trim().replaceAll("-", "_")`.
          - Exits the loop.
  On failure: handles it with ``.
- Saves the cargo directory in the memo's cargo package names.
- Returns the result.

*Source: [cache.ts:1048–1073](../../../../../packages/vibestack/src/qa/cache.ts#L1048-L1073)*

### `getCargoWorkspaceCrates(root, memo)`

*Takes `root` (`string`) and `memo` (`QaFingerprintMemo`); returns `Map<string, string>`.*

- Returns the memo's cargo workspace crates if `memo.cargoWorkspaceCrates`.
- Sets the crates to whether `new Map<string, string>()`.
- Sets the seen dirs to whether `new Set<string>()`.
- Sets the register crate directory to `(crateDir: string) => { const resolved = path.resolve(crateDir); if (seenDirs.has(r…`.
- Calls `registerCrateDir(root)`.
- Calls `path.join(root, "Cargo.toml")`.
- When `isFileMemo(rootCargo, memo)`:
  - Tries the following:
    - Calls `fs.readFileSync(rootCargo, "utf8")`.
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

*Takes `root` (`string`), `baseDir` (`string`), `segments` (`readonly string[]`), `memo` (`QaFingerprintMemo`), and `found` (`Set<string>`); returns `boolean`.*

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

*Takes `root` (`string`), `absFile` (`string`), `text` (`string`), `raw` (`string`), `memo` (`QaFingerprintMemo`), and `found` (`Set<string>`); returns `boolean`.*

- Sets the unresolved to false.
- Calls `path.dirname(absFile)`.
- Calls `path.basename(absFile)`.
- Calls `baseName.replace(/\.rs$/, "")`.
- Sets the is mod entry to baseName === "lib.rs" || baseName === "main.rs" || baseName === "mod.rs.
- For each `{ candidates, explicit }` in `rustModules(absFile, raw, text)`:
  - Finds the entry in `candidates.map((candidate) => resolveExactWithinRoot(root, candidate, memo))` `Boolean`.
  - When the hit exists:
    - Adds the hit to the found.
  - Otherwise:
    - If the explicit exists, updates the unresolved to true.
- Calls `findEnclosingManifestDir(root, absFile, "Cargo.toml")`.
- Sets the crate source directory to whether the cargo directory exists and `fs.existsSync(path.join(cargoDir, "src")) ? path.join(cargoDir, "src") …`.
- Sets the crate package name to `getCargoPackageName(cargoDir, memo)` when the cargo directory exists, otherwise nothing (`null`).
- Calls `getCargoWorkspaceCrates(root, memo)`.
- For each `{ path: [origin, ...segments]…` in `rustPaths(text, true)`:
  - Calls `segments.filter((seg) => seg !== "*")`.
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

*Takes `file` (`string`) and `memo` (`QaFingerprintMemo`); returns `PytestSettings | undefined`.*

Sets the cache to `memo.pytestSettings ??= new Map()`, if the cache does not contain the file, saves the file in the cache, and looks up the file in the cache.

*Source: [cache.ts:1204–1208](../../../../../packages/vibestack/src/qa/cache.ts#L1204-L1208)*

### `parsePytestSettings(name, text)`

*Takes `name` (`string`) and `text` (`string`); returns `PytestSettings | undefined`.*

- Sets the words to `(value: string) => [...value.matchAll(/"([^"]+)"|'([^']+)'|(\S+)/g)].map((m) => m[1…`.
- When the name ends with ".toml":
  - Tries the following:
    - Calls `parseToml(text)`.
    - Sets the table to whether `isRecord(toml.tool)` and `toml.tool.pytest` when the name is "pyproject.toml", otherwise the toml's pytest.
    - Returns whether the name is `"pyproject.toml" ? undefined : { paths: [], addopts: "" }` if `!isRecord(table)`.
    - Sets `{ pythonpath, addopts }` to the table's ini options when `isRecord(table.ini_options)`, otherwise the table.
    - Sets the paths to `pythonpath.map(String)` when `Array.isArray(pythonpath)`, otherwise `words(String(pythonpath ?? ""))`.
    - Returns `{ paths, addopts: Array.isArray(addopts) ? addopts.join(" ") : String(addopts ?? "") }`.
    On failure:
      - Returns nothing (`undefined`).
- Sets the section to "[tool:pytest]" when the name is "setup.cfg", otherwise "[pytest]".
- Calls `text.split(/\r?\n/).map((s) => s.replace(/(?:^|\s)[#;].*$/, "").trimEnd())`.
- Finds the position in the lines where `s.trim()` is the section.
- Sets the settings to `{ paths: [], addopts: "" }`.
- Returns `name.endsWith("pytest.ini") ? settings : undefined` if the start is below 0.
- Sets the collecting to "".
- Walks through each line in `lines.slice(start + 1)`:
  - When the line exists:
    - If `line.trimStart().startsWith("[")`, exits the loop.
    - Calls `/^\s*(\w+)\s*[:=]\s*(.*)$/.exec(line)`.
    - If the key exists or `!/^\s/.test(line)`, updates the collecting to key?.[1] ?? ".
    - Sets the value to `key?.[2] ?? line`.
    - If the collecting is "pythonpath", appends `...words(value)` to the settings' paths.
    - If the collecting is "addopts", updates `settings.addopts += " " + value`.
- Returns the settings.

*Source: [cache.ts:1210–1240](../../../../../packages/vibestack/src/qa/cache.ts#L1210-L1240)*

### `volatilePytestOptions(value)`

*Takes `value` (`string`); returns `boolean`.*

Delegates to `/(?:^|[\s'"])(?:@|-c|--config-file\b|--(?:lf|last-failed|sw|stepwise)\b|-p(?!\s*no:)|(?…`.

*Source: [cache.ts:1242–1244](../../../../../packages/vibestack/src/qa/cache.ts#L1242-L1244)*

### `pytestPaths(root, dir, memo)`

*Takes `root` (`string`), `dir` (`string`), and `memo` (`QaFingerprintMemo`); returns `readonly string[]`.*

- Updates `memo.pythonPaths ??= new Map()`.
- Calls `memo.pythonPaths.get(dir)`.
- Returns the cached if the cached exists.
- Sets the paths to nothing (`undefined`).
- Walks through each name in the pytest config files (`PYTEST_CONFIG_FILES`):
  - Calls `path.join(dir, name)`.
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

*Takes `base` (`string`), `parts` (`readonly string[]`), and `resolve` (`(candidate: string) => string | undefined`); returns `string | undefined`.*

- For let len = parts.length; len > 0; len--:
  - Calls `path.join(base, ...parts.slice(0, len))`.
  - Sets the file to `resolve(path.join(stem, "__init__.py")) ?? resolve(stem + ".py")`.
  - Returns the file if the file exists.
- Returns nothing (`undefined`).

*Source: [cache.ts:1265–1272](../../../../../packages/vibestack/src/qa/cache.ts#L1265-L1272)*

### `extractPythonImports(root, absFile, text, memo, found, aliases?)`

*Takes `root` (`string`), `absFile` (`string`), `text` (`string`), `memo` (`QaFingerprintMemo`), `found` (`Set<string>`), and optional `aliases` (`Map<string, string | null>`); returns `boolean`.*

- Calls `path.dirname(absFile)`.
- Calls `findEnclosingManifestDir(root, absFile, "pyproject.toml")`.
- Calls `/(?:^|\/)tests?\/|(?:^|\/)(?:conftest|test_[^/]+|[^/]+_test)\.py$/.test(toPosix(path.re…`.
- Calls `pytestPaths(root, dir, memo)`.
- Saves "" in the aliases.
- Sets the search bases to whether `[...new Set([ ...(testFile && !isFileMemo(path.join(dir, "__init__.py"), memo) ? [d…`.
- Sets the external to false.
- Sets the resolve to `(candidate: string) => { const rel = toPosix(path.relative(root, candidate)); if (r…`.
- Calls `text.split("\n")`.
- Sets the code to `scanPythonLines(lines).code`.
- Calls `pythonImports(code)`.
- Calls `pytestPlugins(lines, code)`.
- Walks through each module in the plugins' modules:
  - Appends `{ module }` to the imports.
- For each `{ module, member }` in `imports`:
  - Sets the dots to `/^\.+/.exec(module)?.[0].length ?? 0`.
  - Calls `module.split(".").filter(Boolean)`.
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

*Takes `projectDir` (`string`) and `memo` (`QaFingerprintMemo`); returns `readonly [string, string][]`.*

- Updates `memo.solidityRemappings ??= new Map()`.
- Calls `memo.solidityRemappings.get(projectDir)`.
- Returns the cached if the cached is present.
- Sets the entries to an empty list.
- Sets the add line to `(raw: string) => { const trimmed = raw.trim(); if (!trimmed || trimmed.startsWith("…`.
- Calls `path.join(projectDir, "remappings.txt")`.
- When `fs.existsSync(remapFile)`:
  - Tries the following:
    - Walks through each line in `fs.readFileSync(remapFile, "utf8").split(/\r?\n/)`:
      - Calls `addLine(line)`.
    On failure: handles it with ``.
- Calls `path.join(projectDir, "foundry.toml")`.
- When `fs.existsSync(foundryFile)`:
  - Tries the following:
    - Calls `fs.readFileSync(foundryFile, "utf8")`.
    - Calls `/\bremappings\s*=\s*\[([\s\S]*?)\]/.exec(text)`.
    - When the m exists:
      - Walks through each s in `m[1]!.matchAll(/["']([^"']+)["']/g)`:
        - Calls `addLine(s[1]!)`.
    On failure: handles it with ``.
- Calls `entries.sort((a, b) => b[0].length - a[0].length)`.
- Saves the project directory in the memo's solidity remappings.
- Returns the entries.

*Source: [cache.ts:1334–1371](../../../../../packages/vibestack/src/qa/cache.ts#L1334-L1371)*

### `extractSolidityImports(root, absFile, text, memo, found)`

*Takes `root` (`string`), `absFile` (`string`), `text` (`string`), `memo` (`QaFingerprintMemo`), and `found` (`Set<string>`).*

- Sets the foundry directory to `findEnclosingManifestDir(root, absFile, "foundry.toml") ?? root`.
- Calls `getSolidityRemappings(foundryDir, memo)`.
- Sets the sol import re to `/^\s*import\s+(?:[^;"']+\s+from\s+)?["']([^"']+)["']\s*;/gm`.
- Walks through each match in `text.matchAll(solImportRe)`:
  - Calls `match[1]!.trim()`.
  - When the spec exists:
    - When the spec starts with "./" or the spec starts with "../":
      - Calls `resolveExactWithinRoot(root, path.resolve(path.dirname(absFile), spec), memo)`.
      - If the hit exists, adds the hit to the found.
      - Skips to the next iteration.
    - Sets the mapped to nothing (`undefined`).
    - For each `[prefix, target]` in `remappings`:
      - When the spec starts with prefix:
        - Updates the mapped to `path.resolve(foundryDir, target + spec.slice(prefix.length))`.
        - Exits the loop.
    - Sets the candidate to `mapped ?? path.resolve(foundryDir, spec)`.
    - Calls `resolveExactWithinRoot(root, candidate, memo)`.
    - If the hit exists, adds the hit to the found.

*Source: [cache.ts:1373–1403](../../../../../packages/vibestack/src/qa/cache.ts#L1373-L1403)*

### `gradleDirs(root, absFile, memo)`

*Takes `root` (`string`), `absFile` (`string`), and `memo` (`QaFingerprintMemo`); returns `{ moduleDir: any; projectDir: any; }`.*

- Sets the module directory to nothing (`undefined`).
- Returns `{ moduleDir: root, projectDir: root }` if `!toRelWithinRoot(root, absFile)`.
- For let dir = path.dirname(absFil…; ; dir = path.dirname(dir):
  - Sets the has to `(name: string) => isFileMemo(path.join(dir, name), memo) || isFileMemo(path.join(di…`.
  - If the module directory is missing and `has("build.gradle")`, updates the module directory to the directory.
  - Returns `{ moduleDir: moduleDir ?? dir, projectDir: dir }` if `has("settings.gradle")` or the directory is the root or `path.dirname(dir)` is the directory.

*Source: [cache.ts:1405–1413](../../../../../packages/vibestack/src/qa/cache.ts#L1405-L1413)*

### `targetSources(root, absFile, memo)`

*Takes `root` (`string`), `absFile` (`string`), and `memo` (`QaFingerprintMemo`); returns `readonly string[]`.*

Calls `absFile.endsWith(".swift")`, sets the target directory to `swift ? findEnclosingManifestDir(root, absFile, "Package.swift") ?? root : gradleDi…`, sets the pattern to "Sources/**/*.swift" when the swift exists, otherwise "src/main/{java,kotlin}/**/*.{java,kt}", and delegates to `moduleSources(root, targetDir, pattern, memo)`.

*Source: [cache.ts:1415–1422](../../../../../packages/vibestack/src/qa/cache.ts#L1415-L1422)*

### `moduleSources(root, targetDir, pattern, memo)`

*Takes `root` (`string`), `targetDir` (`string`), `pattern` (`string`), and `memo` (`QaFingerprintMemo`); returns `readonly string[]`.*

- Updates `memo.targetModuleFiles ??= new Map()`.
- Sets the key to ``${targetDir}\0${pattern}``.
- Calls `memo.targetModuleFiles.get(key)`.
- Returns the cached if the cached is present.
- Sets the out to an empty list.
- Walks through each entry in `fs.globSync(pattern, { cwd: targetDir, withFileTypes: true,…`:
  - When `entry.isFile()`:
    - Calls `resolveExactWithinRoot(root, path.join(entry.parentPath, entry.name), memo)`.
    - If the hit exists, appends the hit to the out.
- Calls `out.sort()`.
- Saves the key in the memo's target module files.
- Returns the out.

*Source: [cache.ts:1424–1443](../../../../../packages/vibestack/src/qa/cache.ts#L1424-L1443)*

### `extractDirectImports(root, absFile, text, memo?, aliases?)`

Extract direct local/workspace/module dependencies of a source or test file across all supported languages.

*Takes `root` (`string`), `absFile` (`string`), `text` (`string`), optional `memo` (`QaFingerprintMemo`), and optional `aliases` (`Map<string, string | null>`); returns `{ files: string[]; hasUnresolvedImport: boolean; }`.*

- Sets the resolved root to `memo?.root ?? fs.realpathSync(path.resolve(root))`.
- Sets the active memo to `memo ?? createQaFingerprintMemo(undefined, resolvedRoot)`.
- Sets the found to whether `new Set<string>()`.
- Sets the has unresolved import to false.
- Calls `path.extname(absFile).toLowerCase()`.
- When the ext is ".rs":
  - Calls `rustCodeLines(text).join("\n")`.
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
- Returns `{ files: [...found].sort(), hasUnresolvedImport }`.

*Source: [cache.ts:1446–1496](../../../../../packages/vibestack/src/qa/cache.ts#L1446-L1496)*

### `directImportsOf(root, file, memo)`

*Takes `root` (`string`), `file` (`string`), and `memo` (`QaFingerprintMemo`); returns `readonly string[]`.*

- Calls `memo.directImports.get(file)`.
- Returns the cached if the cached is present.
- If `TARGET_MODULE_FILE.test(file)`, delegates to `targetSources(root, path.join(root, file), memo)`.
- When `!SCANNABLE_CODE_FILE.test(file)`:
  - Saves the file in the memo's direct imports.
  - Returns an empty list.
- Calls `path.join(root, file)`.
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
- Sets the aliases to whether `new Map<string, string | null>()`.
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
      - Sets the next to whether `{ ...(existing && existing.stamp` is `stampInfo.stamp ? existing : {}), stamp: stamp…`.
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

*Takes `root` (`string`), `seedFiles` (`readonly string[]`), `maxDepth` (`number`), and `memo` (`QaFingerprintMemo`); returns `ClosureResult`.*

- Calls `[...new Set(seedFiles.map((raw) => raw.replaceAll("\\", "/")))].sort()`.
- Sets the seed key to ``${maxDepth}\0${canonicalSeeds.join("\0")}``.
- Calls `memo.closures.get(seedKey)`.
- Returns the cached if the cached is present.
- Sets the epoch to `(memo.visitEpoch ?? 0) + 1`.
- Updates `memo.visitEpoch = epoch`.
- Sets the ensure capacity to `(id: number) => { let marks = memo.visitMarks; if (!marks || marks.length <= id) { …`.
- Sets the queue IDs to an empty list.
- Sets the queue depths to an empty list.
- Sets the visited IDs to an empty list.
- Sets the package index set to whether `new Set<number>()`.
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
  - Sets the ID to the entry for the i in queueIds.
  - Sets the depth to the entry for the i in queueDepths.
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
- Calls `visitedIds.sort((a, b) => { const fa = memo.idToFile[a]; const fb = memo.idToFile[b]; r…`.
- Sets the files to whether `new Array<string>(visitedIds.length)`.
- Sets the chunks to whether `new Array<string>(visitedIds.length)`.
- For let i = 0; i < visitedIds.length; i++:
  - Sets the ID to the entry for the i in visitedIds.
  - Updates `files[i] = memo.idToFile[id]`.
  - Updates `chunks[i] = digestLineForId(root, id, memo)`.
- Sets the entry to `{ files, codeChunk: chunks.join(""), pkgIndices: [...pkgIdxSet], }`.
- Saves the seed key in the memo's closures.
- Returns the entry.

*Source: [cache.ts:1602–1684](../../../../../packages/vibestack/src/qa/cache.ts#L1602-L1684)*

### `collectEmulatorFilesWithChunk(root, manifestRelPath, memo)`

*Takes `root` (`string`), `manifestRelPath` (`string`), and `memo` (`QaFingerprintMemo`); returns `{ files: readonly string[]; chunk: string; }`.*

- Calls `manifestRelPath.replaceAll("\\", "/").trim()`.
- Calls `memo.emulators.get(normalized)`.
- Returns the cached if the cached is present.
- Calls `path.resolve(root, normalized)`.
- Sets the manifest direction to nothing (`undefined`) when `path.isAbsolute(normalized)` or `path.win32.isAbsolute(normalized)`, otherwise `toRe…`.
- When the manifest direction is missing or `!isFileMemo(absManifest, memo)`:
  - Sets the empty to `{ files: [] as readonly string[], chunk: "" }`.
  - Saves the normalized in the memo's emulators.
  - Returns the empty.
- Calls `realPathMemo(absManifest, memo)`.
- When the real manifest is missing or `!toRelWithinRoot(root, realManifest)`:
  - Sets the empty to `{ files: [] as readonly string[], chunk: "" }`.
  - Saves the normalized in the memo's emulators.
  - Returns the empty.
- Sets the files to whether `new Set<string>([manifestRel])`.
- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(absManifest, "utf8"))`.
  - Sets the entries to whether the raw exists and the raw is an object and `Array.isArray((raw as { entries?: unknown }).entr…`.
  - Walks through each entry in the entries:
    - When the entry exists or the entry is not an object:
      - Sets the list to `(entry as { files?: unknown }).files`.
      - When `Array.isArray(list)`:
        - Walks through each file in the list:
          - When `!(typeof file !== "string" || !file.trim())`:
            - Calls `file.replaceAll("\\", "/").trim()`.
            - When `!(path.isAbsolute(clean) || path.win32.isAbsolute(clean))`:
              - Calls `path.resolve(root, clean)`.
              - Calls `toRelWithinRoot(root, absFile)`.
              - When the direction file exists:
                - When `isFileMemo(absFile, memo)`:
                  - Calls `realPathMemo(absFile, memo)`.
                  - If the real file is missing or `!toRelWithinRoot(root, realFile)`, skips to the next iteration.
                - Adds the direction file to the files.
  On failure: handles it with ``.
- Calls `[...files].sort()`.
- Sets the chunk to "".
- Walks through each file in the sorted:
  - Updates `chunk += `\0EMULATOR\0${file}\0${fileDigestMemo(root, path.join(root…`.
- Sets the computed to `{ files: sorted, chunk }`.
- Saves the normalized in the memo's emulators.
- Returns the computed.

*Source: [cache.ts:1686–1747](../../../../../packages/vibestack/src/qa/cache.ts#L1686-L1747)*

### `computeSpecSectionHash(story, ownerSpec, specs, memo)`

*Takes `story` (`Pick<QaStory, "id" | "spec" | "title" | "prose" | "rules">`), `ownerSpec` (`Spec | undefined`), `specs` (`readonly Spec[]`), and `memo` (`QaFingerprintMemo`); returns `string`.*

- Calls `memo.specSectionHashes.get(story.id)`.
- Returns the cached if the cached is present.
- Calls `createHash("sha256")`.
- Calls `hash.update(JSON.stringify(["vibestack-qa-v1", QA_SCHEMA_VERSION, story.id, story.spec,…`.
- Calls `hash.update("\0PROSE\0")`.
- Calls `hash.update(story.prose.replace(/\r\n/g, "\n").trim())`.
- Calls `[...story.rules].sort((a, b) => a.key.localeCompare(b.key))`.
- Walks through each rule in the sorted rules:
  - Calls `hash.update("\0RULE\0")`.
  - Calls `hash.update(JSON.stringify([rule.key, rule.prose.replace(/\r\n/g, "\n").trim(), rule.co…`.
- When the owner spec exists and `sortedRules.length`:
  - Calls `memo.ownerRulesBySpec.get(story.spec)`.
  - When the owner rules by key is missing:
    - Updates the owner rules by key to `new Map(ownerSpec.rules.map((r) => [r.key, r]))`.
    - Saves the story's spec in the memo's owner rules by spec.
  - Sets the dep map to whether `new Map<string, string>()`.
  - Walks through each rule in the sorted rules:
    - Sets the canonical rule to `ownerRulesByKey.get(rule.key) ?? rule`.
    - Walks through each dep in `dependencies(ownerSpec, canonicalRule, specs)`:
      - Sets the key to ``${dep.spec.file}\0${dep.rule.key}``.
      - If the dep map does not contain the key, saves the key in the dep map.
  - For each `[depKey, depCode]` in `[...depMap.entries()].sort(([a], [b]) => a.localeCompare(b))`:
    - Calls `hash.update("\0RULE_DEP\0")`.
    - Calls `hash.update(JSON.stringify([depKey, depCode]))`.
- Calls `hash.digest("hex")`.
- Saves the story's ID in the memo's spec section hashes.
- Returns the digest.

*Source: [cache.ts:1749–1792](../../../../../packages/vibestack/src/qa/cache.ts#L1749-L1792)*

### `scriptConfigInputs(root, files, memo)`

*Takes `root` (`string`), `files` (`readonly string[]`), and `memo` (`QaFingerprintMemo`); returns `string[]`.*

- Updates `memo.scriptConfigurations ??= new Map()`.
- Sets the dirs to whether `new Set<string>()`.
- Walks through each file in the files:
  - When `/\.(?:[cm]?[jt]sx?|vibex?)$/.test(file)`:
    - Calls `toPosix(file).split("/")`.
    - While `parts.pop()`:
      - Calls `parts.join("/")`.
      - If the dirs already contains the directory, exits the loop.
      - Adds the directory to the dirs.
- Sets the inputs to whether `new Set<string>()`.
- Walks through each directory in the dirs:
  - Calls `memo.scriptConfigurations.get(dir)`.
  - When the cached exists:
    - Walks through each file in the cached:
      - Adds the file to the inputs.
    - Skips to the next iteration.
  - Sets the found to whether `new Set<string>()`.
  - Sets the include to `(absolute: string) => { const file = resolveExactWithinRoot(root, absolute, memo); …`.
  - Walks through each name in `[...VITEST_CONFIG_NAMES, "tsconfig.json", "tsconfig.base.js…`:
    - Calls `include(path.join(root, dir, name))`.
  - Calls `path.join(root, dir, "public")`.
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

*Takes `root` (`string`), `story` (`QaStory`), `pkgIndices` (`readonly number[]`), `closureFiles` (`readonly string[]`), and `memo` (`QaFingerprintMemo`); returns `{ configFiles: string[]; configChunk: string; lockDigest: string; configIssue?: string; }`.*

- Sets the dirs to whether `new Set<string>([""])`.
- If `story.owner`, adds ``${story.owner}/`` to the dirs.
- If the memo's workspace list is missing, calls `getWorkspaceMap(root, memo)`.
- Sets the ws list to `memo.workspaceList ?? []`.
- Sets the workspace dirs to whether `new Set<string>([root])`.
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
- Calls `story.testFiles.some((file) => file.endsWith(".rs"))`.
- When the rust exists:
  - Walks through each file in the closure files:
    - If the file ends with "/Cargo.toml", calls `dirs.add(path.posix.dirname(file) + "/")`.
- Calls `story.testFiles.some((file) => file.endsWith(".py"))`.
- Calls `story.testFiles.some((file) => /\.(?:[cm]?[jt]sx?|vibex?)$/.test(file))`.
- Calls `story.testFiles.some((file) => /\.(?:kt|java)$/.test(file))`.
- Sets the gradle tests to whether `new Map<string, NonNullable<ReturnType<typeof gradleTarget>>>()`.
- When the jvm exists:
  - Walks through each file in the story's test files:
    - Calls `gradleTarget(root, file)`.
    - If the target exists, saves the target's module directory in the gradle tests.
- Sets the test owners to whether `new Set<string>()`.
- Sets the environments to whether `new Map<string, string>()`.
- When the node exists:
  - Sets the inputs to `memo.workspaceTestFiles ??= new Map()`.
  - Walks through each file in the story's test files:
    - When `/\.(?:[cm]?[jt]sx?|vibex?)$/.test(file)`:
      - Sets the owner to `findEnclosingManifestDir(root, path.join(root, file), "package.json") ?? root`.
      - If the inputs does not contain the owner, saves the owner in the inputs.
      - Looks up the owner in the inputs.
      - Calls `testEnvDigest(owner, root)`.
      - When the files is missing or the environment is missing:
        - Saves the file in `(memo.unresolvedInput ??= new Map())`.
      - Otherwise:
        - If `files.length`, adds the owner to the test owners.
        - If the environment exists, saves `toPosix(path.relative(root, owner))` in the environments.
- Sets the test environment to `environments.size ? JSON.stringify([...environments].sort(([a], [b]) => a.localeCom…`.
- Calls `JSON.stringify([rust, python, node, jvm, [...gradleTests], [...dirs].sort(), [...testOw…`.
- Calls `memo.configChunks.get(dirsKey)`.
- When the config info is missing:
  - Sets the config set to whether `new Set<string>()`.
  - Walks through each owner in the test owners:
    - Walks through each file in `memo.workspaceTestFiles?.get(owner) ?? []`:
      - Adds the file to the config set.
  - Sets the parts to an empty list.
  - If the node exists, appends \0NODE\0" + nodeTestEnvironment() + testEnv to the parts.
  - If the jvm exists, appends "\0GRADLE-v2\0" to the parts.
  - Sets the gradle projects to whether `new Set<string>()`.
  - Sets the config issue to nothing (`undefined`).
  - For each `{ dir, moduleDir, task, catal…` in `gradleTests.values()`:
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
  - Calls `[...configSet].sort()`.
  - Walks through each file in the config files:
    - If the rust exists, updates `configIssue ??= untrackedRustInput(root, path.join(root, file))`.
    - When `gradleProjects.size` and `/(?:^|\/)build\.gradle(?:\.kts)?$/.test(file)` and `gradleProjects.has(path.dirname(path.join(root, file)))`:
      - Calls `jvmSource(fs.readFileSync(path.join(root, file), "utf8"))`.
      - If `/\b(?:sourceSets|srcDirs?|setSrcDirs)\b/.test(code)`, updates `configIssue ??= "cannot safely track custom source sets in " + file`.
    - Appends ``\0CONFIG\0${file}\0${fileDigestMemo(root, path.join(root, …` to the parts.
  - Calls `parts.join("")`.
  - Updates the config info to `configFiles`, `configChunk`, and `configIssue`.
  - Saves the dirs key in the memo's config chunks.
- If the memo's lock file is missing, updates `memo.lockFile = packageManager(root).lock ?? null`.
- Sets the lock digest to "".
- When `memo.lockFile`:
  - Calls `[...workspaceDirs].sort()`.
  - Calls `sortedDirs.join("\0")`.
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
- Returns whether `{ configFiles: polyglotLockFiles.length` exceeds `0 ? [...new Set([...configInfo.configFiles, ...…`.

*Source: [cache.ts:1879–2044](../../../../../packages/vibestack/src/qa/cache.ts#L1879-L2044)*

### `computeStoryFingerprint(root, story, options?)`

Compute a content-addressed SHA-256 fingerprint for a single story over: - QA schema version, - Story prose, rules under the story, rule dependencies in shared domain/imported specs, and imported spec files, - Citing `src/`, `test/`, and `qa/` files plus their local & workspace imports, - Owning `package.json`, `tsconfig.json`, `vitest.config.*`, and lockfile slice digest, - `emulators/manifest.json` and its referenced emulator files (if present).

*Takes `root` (`string`), `story` (`QaStory`), and optional `options` (`StoryFingerprintOptions`); returns `StoryFingerprintResult`.*

- Sets the resolved root to `options.memo?.root ?? fs.realpathSync(path.resolve(root))`.
- Sets the maximum depth to `options.maxImportDepth ?? Number.MAX_SAFE_INTEGER`.
- Sets the manifest path to `options.emulatorManifest ?? DEFAULT_EMULATOR_MANIFEST`.
- Calls `options.memo?.specSectionHashes.get(story.id)`.
- Sets the specs to `(options.specs ?? options.memo?.specs ?? [])` when the precomputed spec hash is present, otherwise `…`.
- Sets the memo to `options.memo ?? createQaFingerprintMemo(specs, resolvedRoot)`.
- When the precomputed spec hash is missing and the memo's specs by file size is 0 and the specs is non-empty:
  - Walks through each spec in the specs:
    - Saves its file in the memo's specs by file.
- Calls `memo.specsByFile.get(story.spec)`.
- Sets the spec section hash to `precomputedSpecHash ?? computeSpecSectionHash(story, ownerSpec, specs, memo)`.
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
    - Calls `file.split("/")`.
    - While `parts.pop()`:
      - Walks through each config in `[...PYTEST_CONFIG_FILES, "__init__.py", "conftest.py"]`:
        - Calls `[...parts, config].join("/")`.
        - Calls `path.join(resolvedRoot, rel)`.
        - When `isFileMemo(abs, memo)`:
          - When `!resolveExactWithinRoot(resolvedRoot, abs, memo)`:
            - Updates `pytestIssue ??= "cannot safely track external pytest input " + rel + ". Rer…`.
            - Skips to the next iteration.
          - Appends the direction to the seed files.
          - If the pytest issue is missing and the pytest config files (`PYTEST_CONFIG_FILES`) already contains the config and `volatilePytestOptions(pytestSettings(abs, memo)?.addopts ?? "")`, updates the pytest issue to cannot safely track pytest addopts in " + rel + ". Rerun t….
- Calls `[...new Set(seedFiles.map((raw) => raw.replaceAll("\\", "/")))].sort()`.
- Calls `JSON.stringify([canonicalSeeds, story.journeyFiles])`.
- Sets the imported spec parts to an empty list.
- Walks through each imported spec in the story's imported specs:
  - Calls `located(resolvedRoot, importedSpec)`.
  - Appends ``\0IMPORT_SPEC\0${importedSpec}\0${fileDigestMemo(resolvedR…` to the imported spec parts.
- Calls `importedSpecParts.join("")`.
- Sets the build tracked files to `( closureFiles: readonly string[], configFiles: readonly string[], emulatorFiles: r…`.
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
- Sets the unresolved input to `memo.unresolvedInput!.get(unresolved)` when the unresolved exists, otherwise `configIssue ?? pytestIssue`.
- Returns `{ fingerprint, closureFiles, emulatorFiles, trackedFiles, ...(unresolvedInput ? { unresol…`.

*Source: [cache.ts:2054–2180](../../../../../packages/vibestack/src/qa/cache.ts#L2054-L2180)*

### `collectSpecConfigStamps(root, specDir, memo)`

*Takes `root` (`string`), `specDir` (`string`), and `memo` (`QaFingerprintMemo`); returns `Record<string, string>`.*

- Sets the out to an empty object.
- Sets the record stamp to `(rel: string) => { const info = statStampMemo(path.join(root, rel), memo); out[rel]…`.
- Calls `recordStamp("package.json")`.
- Calls `recordStamp("vibestack.json")`.
- Walks through each owner directory in `Object.values(loadConfig(root).spec.owners)`:
  - Walks through each manifest name in the owner manifest files (`OWNER_MANIFEST_FILES`):
    - Calls `recordStamp(`${ownerDir}/${manifestName}`)`.
  - Updates `out[`${ownerDir}/${specDir}`] = fs.existsSync(path.join(root, ownerDir, specDir)) ? "1" : "…`.
- Calls `path.join(root, specDir)`.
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

*Takes `root` (`string`) and `memo` (`QaFingerprintMemo`); returns `{ baseStories: QaStorySpecBase[]; specs?: readonly Spec[]; }`.*

- Sets the spec directory to `loadConfig(root).spec.dir`.
- Calls `specFiles(root).sort()`.
- Returns `{ baseStories: [], specs: [] }` if the project specs' length is missing.
- Calls `collectSpecConfigStamps(root, specDir, memo)`.
- Sets the disk to the memo's disk.
- Sets the cached to `disk?.index.specIndex`.
- When the cached exists and the cached's spec directory is the spec directory and `cached.stories.every((story) => Array.isArray(story.citationHeadings))`:
  - Calls `Object.keys(configStamps).sort()`.
  - Calls `Object.keys(cached.configStamps).sort()`.
  - Sets the config match to `configKeys.length === cachedConfigKeys.length && configKeys.every((k, idx) => k ===…`.
  - Calls `Object.keys(cached.specStamps).filter((f) => !isStd(f)).sort()`.
  - Sets the spec list match to `projectSpecs.length === cachedProjectSpecs.length && projectSpecs.every((f, idx) =>…`.
  - When the config match exists and the spec list match exists:
    - Sets the all stamps valid to true.
    - For each `[specFile, expectedStamp]` in `Object.entries(cached.specStamps)`:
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
- Calls `baseStories.map((story) => ({ ...story, specSectionHash: computeSpecSectionHash(story, …`.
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

*Takes `root` (`string`), `dirs` (`readonly string[]`), and `memo` (`QaFingerprintMemo`); returns `Citation[]`.*

- Sets the spec directory to `loadConfig(root).spec.dir`.
- Sets the citations spec directory to links-v5:" + specDir.
- Sets the disk to the memo's disk.
- Sets the rows to an empty list.
- Walks through each directory in the dirs:
  - Calls `path.join(root, dir)`.
  - When `fs.existsSync(absDir)`:
    - Walks through each file in `packageCode(absDir)`:
      - Sets the direction to ``${dir}${file}``.
      - Calls `path.join(absDir, file)`.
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
          - Sets the next to whether `{ ...(existing && existing.stamp` is `stampInfo.stamp ? existing : {}), stamp: stamp…`.
          - Updates `disk.index.files[rel] = next`.
          - Updates `disk.dirty = true`.
- Returns the rows.

*Source: [cache.ts:2287–2342](../../../../../packages/vibestack/src/qa/cache.ts#L2287-L2342)*

### `receiptsPath(root)`

*Takes `root` (`string`); returns `string`.*

Delegates to `path.join(path.resolve(root), QA_RECEIPTS_FILE)`.

*Source: [cache.ts:2344–2346](../../../../../packages/vibestack/src/qa/cache.ts#L2344-L2346)*

### `withReceiptsLock(root, fn)`

*Takes `root` (`string`) and `fn` (`() => T`); returns `T`.*

- Calls `path.dirname(receiptsPath(root))`.
- Calls `path.join(dir, "receipts.lock")`.
- Sets the deadline to `performance.now() + RECEIPTS_LOCK_TIMEOUT_MS`.
- Sets the delay to 10.
- For ; ; :
  - Calls `fs.mkdirSync(dir, { recursive: true })`.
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

*Takes `defaultBranch` (`string`); returns `QaReceiptStore`.*

Returns whether `{ version: QA_SCHEMA_VERSION, defaultBranch, branches: nullProtoRecord<Record<string, QaR…`.

*Source: [cache.ts:2378–2384](../../../../../packages/vibestack/src/qa/cache.ts#L2378-L2384)*

### `readQaReceipts(root)`

Read `.cache/qa/receipts.json`, returning an empty versioned store if absent or invalid.

*Takes `root` (`string`); returns `QaReceiptStore`.*

- Calls `receiptData(root)`.
- Calls `emptyStore(raw.defaultBranch)`.
- For each `[branch, entries]` in `Object.entries(raw.branches)`:
  - When the entries exists:
    - Calls `nullProtoRecord<QaReceipt>()`.
    - For each `[id, value]` in `Object.entries(entries)`:
      - If `validReceipt(value, branch, id)`, updates `valid[id] = value`.
    - Updates `store.branches[branch] = valid`.
- Returns the store.

*Source: [cache.ts:2387–2399](../../../../../packages/vibestack/src/qa/cache.ts#L2387-L2399)*

### `validReceipt(value, branch, id)`

*Takes `value`, `branch` (`string`), and `id` (`string`); returns `boolean`.*

Returns false if the value is missing or the value is not an object or `Array.isArray(value)`, sets the r to the value, and returns whether the r's branch is the branch and the r's story ID is the ID and `(r.status === "pass" || r.status === "fail") &…`.

*Source: [cache.ts:2401–2412](../../../../../packages/vibestack/src/qa/cache.ts#L2401-L2412)*

### `receiptData(root)`

*Takes `root` (`string`); returns `Omit<QaReceiptStore, "branches"> & { branches: Record<string, Record<string, unknown> | null>; }`.*

- Calls `getDefaultBranch(root)` (Detect the repository's default branch (`origin/HEAD`, `main`, `develop`, or `master`), falling back to `"main"`.).
- Calls `receiptsPath(root)`.
- If `!fs.existsSync(file)`, delegates to `emptyStore(defaultBranch)`.
- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
  - If the parsed's version is not the qa schema version (`QA_SCHEMA_VERSION`) or the parsed's branches is missing or the parsed's branches is not an object or `Array.isArray(parsed.branches)`, delegates to `emptyStore(defaultBranch)`.
  - Calls `nullProtoRecord<Record<string, unknown> | null>()`.
  - For each `[name, entries]` in `Object.entries(parsed.branches)`:
    - Updates `branches[name] = entries && typeof entries === "object" && !Array.isArray(en…`.
  - Returns `{ version: QA_SCHEMA_VERSION, defaultBranch, branches }`.
  On failure:
    - Delegates to `emptyStore(defaultBranch)`.

*Source: [cache.ts:2414–2431](../../../../../packages/vibestack/src/qa/cache.ts#L2414-L2431)*

### `qaEvidence(root, branch?)`

*Takes `root` (`string`) and optional `branch` (`string`); returns `{ assess: (story: QaStory, fingerprint: string, changed?: string[], unresolvedInput?: string) => Pick<QaPlanEntry, "status" | "reason" | "receipt">; defaultBranch: string; }`.*

- Calls `receiptData(root)`.
- Calls `ownGet(branches, branch)`.
- Helper **`assess(story, fingerprint, changed, unresolvedInput)`:**
  - Sets the source to the branch when the exact is not set or the exact exists and `Object.hasOwn(exact, story.id)`, otherwise the default branch.
  - Calls `ownGet(branches, source)`.
  - Sets the value to nothing (`null`) when the entries is not set, otherwise `ownGet(entries, story.id)`.
  - Sets the receipt to the value when `validReceipt(value, source, story.id)`, otherwise nothing (`undefined`).
  - Returns `{ receipt, status: "uncovered", reason: "no active test linked to this story. Exercise th…` if the story's coverage is "uncovered".
  - Returns whether `{ status: "new", reason: value` is not `undefined ? "invalid QA receipt. Rerun the linked test…` if the receipt is missing.
  - Returns `{ receipt, status: "failed", reason: "last receipt failed on " + receipt.branch }` if the receipt's status is "fail".
  - Returns `{ receipt, status: "stale", reason: "manual QA recorded. Run the linked tests to earn an …` if `receipt.manual`.
  - Returns `{ receipt, status: "stale", reason: unresolvedInput }` if the unresolved input exists.
  - Returns `{ receipt, status: "stale", reason: "recorded tests differ from the tests linked to the s…` if `receipt.testFiles` and the receipt's test files length is not the story's test files length or `receipt.testFiles.some((f, i) => f !== story.testFiles[i])`.
  - Returns `{ receipt, status: "stale", reason: changed.length ? "fingerprint changed (" + changed.sl…` when the receipt's fingerprint is not the fingerprint, otherwise returns `{ receipt, status: "cached", reason: "fingerprint matches cached passing receipt" + (rece…`.
- Returns `assess` and `defaultBranch`.

*Source: [cache.ts:2433–2459](../../../../../packages/vibestack/src/qa/cache.ts#L2433-L2459)*

### `recordQaReceipts(root, inputs)`

Batch-record one or more story QA pass/fail receipts with a single read + single atomic write.

*Takes `root` (`string`) and `inputs` (`readonly RecordQaReceiptInput[]`); returns `QaReceipt[]`.*

Returns an empty list if the inputs is empty, calls `path.resolve(root)`, sets the default current branch to `getCurrentBranch(resolvedRoot)` when `inputs.some((item) => !item.branch?.trim())`, otherwise "", and delegates to `withReceiptsLock(resolvedRoot, () => { const store = receiptData(resolvedRoot); const r…`.

*Source: [cache.ts:2462–2500](../../../../../packages/vibestack/src/qa/cache.ts#L2462-L2500)*

### `recordQaReceipt(root, input)`

Record a single story's QA pass/fail receipt in `.cache/qa/receipts.json`.

*Takes `root` (`string`) and `input` (`RecordQaReceiptInput`); returns `QaReceipt`.*

Returns `recordQaReceipts(root, [input])[0]`.

*Source: [cache.ts:2503–2505](../../../../../packages/vibestack/src/qa/cache.ts#L2503-L2505)*

### `clearQaCache(root)`

Remove `.cache/qa/` (receipts, disk index, and evidence bundles).

*Takes `root` (`string`); returns `{ removed: boolean; path: string; }`.*

- Calls `path.join(path.resolve(root), QA_CACHE_DIR)`.
- Returns `{ removed: false, path: cacheDir }` if `!fs.existsSync(cacheDir)`.
- Sets the retired to ``${cacheDir}.${randomUUID()}``.
- Calls `withReceiptsLock(root, () => fs.renameSync(cacheDir, retired))`.
- Calls `fs.rmSync(retired, { recursive: true, force: true })`.
- Returns `{ removed: true, path: cacheDir }`.

*Source: [cache.ts:2508–2515](../../../../../packages/vibestack/src/qa/cache.ts#L2508-L2515)*

### `planQa(root, options?)`

Plan which stories are cached, stale, failed, new, or uncovered, and select the minimal set of stories & test files to run.

*Takes `root` (`string`) and optional `options` (`QaPlanOptions`); returns `QaPlan`.*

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
- Sets the changed only to whether `options.changed ?? (!modeAll && !matchedIds)`.
- Sets the explicit base to whether `options.base?.trim()` or undefined exists.
- Sets the ci base to whether the explicit base is missing and the changed only exists and `process.env.GITHUB_BASE_REF?.trim() ? `origin/${pro…`.
- Calls `collectChangedFiles( resolvedRoot, explicitBase ?? ciBase, { autoDetected: !explicitBas…`.
- Sets the warnings to `[baseWarning]` when the base warning exists, otherwise an empty list.
- Sets the changed set to `new Set(changedFiles)`.
- Sets the need all tracked to whether the changed files is non-empty.
- Sets the all tracked files to whether `new Set<string>()`.
- Sets the entries to an empty list.
- Walks through each story in the all stories:
  - When `!(matchedIds && !matchedIds.has(story.id) && !needAllTracked)`:
    - Calls `computeStoryFingerprint(resolvedRoot, story, { maxImportDepth: options.maxImportDepth, …` (Compute a content-addressed SHA-256 fingerprint for a single story over: - QA schema version, - Story prose, rules under the story, rule dependencies in shared domain/imported specs, and imported spec files, - Citing `src/`, `test/`, and `qa/` files plus their local & workspace imports, - Owning `package.json`, `tsconfig.json`, `vitest.config.*`, and lockfile slice digest, - `emulators/manifest.json` and its referenced emulator files (if present).).
    - When the need all tracked exists:
      - Walks through each file in the fp's tracked files:
        - Adds the file to the all tracked files.
    - When `!(matchedIds && !matchedIds.has(story.id))`:
      - Calls `fp.trackedFiles.filter((file) => changedSet.has(file))`.
      - Calls `assess(story, fp.fingerprint, touchedChangedFiles, fp.unresolvedInput)`.
      - Sets the selected to whether `changedOnly ? (status === "uncovered" && story.testFiles.length > 0)` or `(Boolean(op…`.
      - Appends `{ story, status, selected, fingerprint: fp.fingerprint, clo…` to the entries.
- If `memo.disk`, calls `writeDiskIndex(resolvedRoot, memo.disk)`.
- Calls `changedFiles.filter( (file) => !allTrackedFiles.has(file) && !IGNORED_UNMAPPED.test(fil…`.
- Calls `entries.filter((entry) => entry.selected)`.
- Calls `[...new Set(selectedStories.flatMap((entry) => entry.story.testFiles))].sort()`.
- Sets the summary to `{ total: entries.length, cached: entries.filter((e) => e.status === "cached").lengt…`.
- Returns `{ root: resolvedRoot, branch, defaultBranch, changedFiles, unmappedChangedFiles, warnings…`.

*Source: [cache.ts:2521–2630](../../../../../packages/vibestack/src/qa/cache.ts#L2521-L2630)*
