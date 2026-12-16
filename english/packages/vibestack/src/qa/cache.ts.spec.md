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

Sets `QA_SCHEMA_VERSION` to `1`.

*Source: [cache.ts:48](../../../../../packages/vibestack/src/qa/cache.ts#L48)*

### `QA_INDEX_VERSION`

*Returns `7`.*

Sets `QA_INDEX_VERSION` to `7`.

*Source: [cache.ts:49](../../../../../packages/vibestack/src/qa/cache.ts#L49)*

### `QA_CACHE_DIR`

*Returns `".cache/qa"`.*

Sets `QA_CACHE_DIR` to `".cache/qa"`.

*Source: [cache.ts:50](../../../../../packages/vibestack/src/qa/cache.ts#L50)*

### `QA_RECEIPTS_FILE`

*Returns `".cache/qa/receipts.json"`.*

Sets `QA_RECEIPTS_FILE` to `".cache/qa/receipts.json"`.

*Source: [cache.ts:51](../../../../../packages/vibestack/src/qa/cache.ts#L51)*

### `QA_INDEX_FILE`

*Returns `".cache/qa/index.json"`.*

Sets `QA_INDEX_FILE` to `".cache/qa/index.json"`.

*Source: [cache.ts:52](../../../../../packages/vibestack/src/qa/cache.ts#L52)*

### `DEFAULT_EMULATOR_MANIFEST`

*Returns `"emulators/manifest.json"`.*

Sets `DEFAULT_EMULATOR_MANIFEST` to `DEFAULT_MANIFEST_PATH`.

*Source: [cache.ts:53](../../../../../packages/vibestack/src/qa/cache.ts#L53)*

### `createQaFingerprintMemo(specs?, root?)`

Create a fresh per-call memoization context for fingerprinting many stories against one snapshot.

*Takes optional `specs` (`readonly Spec[]`) and optional `root` (`string`); returns `QaFingerprintMemo`.*

- Sets `specsByFile` to `new Map<string, Spec>()`.
- **If** `specs`:
  - **For each `spec` in `specs`:**
    - Saves `spec.file` in `specsByFile`.
- Returns `{ ...(root ? { root: fs.realpathSync(path.resolve(root)) } : {}), specs, specsByFile, own…`.

*Source: [cache.ts:168–194](../../../../../packages/vibestack/src/qa/cache.ts#L168-L194)*

### `toPosix(rel)`

*Takes `rel` (`string`); returns `string`.*

Returns the result of `rel.split(path.sep).join("/")`.

*Source: [cache.ts:330–332](../../../../../packages/vibestack/src/qa/cache.ts#L330-L332)*

### `nullProtoRecord()`

*Returns `Record<string, T>`.*

Returns the result of `Object.create(null)`.

*Source: [cache.ts:334–336](../../../../../packages/vibestack/src/qa/cache.ts#L334-L336)*

### `toNullProtoRecord(src)`

*Takes `src` (`Record<string, T> | undefined`); returns `Record<string, T>`.*

- Calls `nullProtoRecord<T>()` (as `out`).
- Returns `out` if `src` is missing or false.
- **For each `[key, value]` in `Object.entries(src)`:**
  - Updates `out[key] = value`.
- Returns `out`.

*Source: [cache.ts:338–345](../../../../../packages/vibestack/src/qa/cache.ts#L338-L345)*

### `ownGet(rec, key)`

*Takes `rec` (`Record<string, T> | undefined`) and `key` (`string`); returns `T | undefined`.*

Returns `rec && Object.hasOwn(rec, key) ? rec[key] : undefined`.

*Source: [cache.ts:347–349](../../../../../packages/vibestack/src/qa/cache.ts#L347-L349)*

### `isFile(filePath)`

*Takes `filePath` (`string`); returns `boolean`.*

- Tries to returns `fs.statSync(filePath, { throwIfNoEntry: false })?.isFile() ?? false`; if that fails, returns `false`.

*Source: [cache.ts:351–357](../../../../../packages/vibestack/src/qa/cache.ts#L351-L357)*

### `statStampMemo(absPath, memo)`

*Takes `absPath` (`string`) and `memo` (`QaFingerprintMemo`); returns `{ stamp: string; settled: boolean; } | null`.*

- Calls `memo.fileStamps.get(absPath)` (as `cached`).
- Returns `cached` if `cached` is present.
- Calls `fs.statSync(absPath, { bigint: true, throwIfNoEntry: false })` (as `stat`).
- **If** `stat` is missing or false or `!stat.isFile()`:
  - Saves `absPath` in `memo.fileStamps`.
  - Saves `absPath` in `memo.fileExists`.
  - Returns `null`.
- Sets `nowNs` to `memo.disk?.nowNs ?? BigInt(Date.now()) * 1_000_000n`.
- Sets `changed` to `stat.mtimeNs` when `stat.mtimeNs` exceeds `stat.ctimeNs`, otherwise `stat.ctimeNs`.
- Sets `info` to `{ stamp: formatStamp(stat), settled: changed < nowNs - SETTLE_NS }`.
- Saves `absPath` in `memo.fileStamps`.
- Saves `absPath` in `memo.fileExists`.
- Returns `info`.

*Source: [cache.ts:359–374](../../../../../packages/vibestack/src/qa/cache.ts#L359-L374)*

### `isFileMemo(filePath, memo)`

*Takes `filePath` (`string`) and `memo` (`QaFingerprintMemo`); returns `boolean`.*

- Calls `memo.fileExists.get(filePath)` (as `cached`).
- Returns `cached` if `cached` is present.
- Calls `isFile(filePath)` (as `result`).
- Saves `filePath` in `memo.fileExists`.
- Returns `result`.

*Source: [cache.ts:376–382](../../../../../packages/vibestack/src/qa/cache.ts#L376-L382)*

### `realPathMemo(filePath, memo)`

*Takes `filePath` (`string`) and `memo` (`QaFingerprintMemo`); returns `string | null`.*

- Calls `memo.realPaths.get(filePath)` (as `cached`).
- Returns `cached` if `cached` is present.
- Sets `result` to `undefined`.
- Tries to updates `result = fs.realpathSync(filePath)`; if that fails, updates `result = null`.
- Saves `filePath` in `memo.realPaths`.
- Returns `result`.

*Source: [cache.ts:384–395](../../../../../packages/vibestack/src/qa/cache.ts#L384-L395)*

### `resolveGitDir(gitTop)`

*Takes `gitTop` (`string`); returns `string | undefined`.*

- Calls `path.join(gitTop, ".git")` (as `dotGit`).
- Calls `fs.lstatSync(dotGit, { throwIfNoEntry: false })` (as `stat`).
- Returns `undefined` if `stat` is missing or false.
- Returns `dotGit` if `stat.isDirectory()`.
- **If** `stat.isFile()`:
  - **Tries the following:**
    - Calls `fs.readFileSync(dotGit, "utf8").trim()` (as `content`).
    - Calls `/^gitdir:\s*(.+)$/.exec(content)` (as `match`).
    - If `match`, returns the result of `path.resolve(gitTop, match[1].trim())`.
    **On failure:**
      - Returns `undefined`.
- Returns `undefined`.

*Source: [cache.ts:397–412](../../../../../packages/vibestack/src/qa/cache.ts#L397-L412)*

### `resolveGitCommonDir(gitDir)`

*Takes `gitDir` (`string`); returns `string`.*

- Calls `path.join(gitDir, "commondir")` (as `commonFile`).
- **If** `isFile(commonFile)`:
  - Tries to returns the result of `path.resolve(gitDir, fs.readFileSync(commonFile, "utf8").trim())`; if that fails, returns `gitDir`.
- Returns `gitDir`.

*Source: [cache.ts:414–424](../../../../../packages/vibestack/src/qa/cache.ts#L414-L424)*

### `gitRun(cwd, args)`

*Takes `cwd` (`string`) and `args` (`string[]`); returns `string | undefined`.*

Calls `spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 24 })` (as `res`), returns `undefined` if `res.error` or `res.status` is not `0`, and returns `res.stdout`.

*Source: [cache.ts:426–430](../../../../../packages/vibestack/src/qa/cache.ts#L426-L430)*

### `envBranchFallback()`

*Returns `string`.*

Sets `candidate` to `process.env.VIBESTACK_REMOTE_BRANCH?.trim() || process.env.GITHUB_HEAD_REF?.trim() …`, then returns `candidate || "default"`.

*Source: [cache.ts:432–438](../../../../../packages/vibestack/src/qa/cache.ts#L432-L438)*

### `getCurrentBranch(root)`

Current git branch name, falling back to remote/CI env vars or `"default"` when outside a git repo or detached.

*Takes `root` (`string`); returns `string`.*

- Calls `findGitTopLevel(root)` (as `gitTop`).
- If `gitTop` is missing or false, returns the result of `envBranchFallback()`.
- Calls `resolveGitDir(gitTop)` (as `gitDir`).
- **If** `gitDir`:
  - Calls `path.join(gitDir, "HEAD")` (as `headFile`).
  - **If** `isFile(headFile)`:
    - **Tries the following:**
      - Calls `fs.readFileSync(headFile, "utf8").trim()` (as `head`).
      - If `head` starts with `"ref: refs/heads/"`, returns the result of `head.slice("ref: refs/heads/".length)`.
      - Returns the result of `envBranchFallback()`.
      **On failure:** handles it with ``.
- Calls `gitRun(gitTop, ["rev-parse", "--abbrev-ref", "HEAD"])?.trim()` (as `out`).
- If `out` is missing or false or `out` is "HEAD", returns the result of `envBranchFallback()`.
- Returns `out`.

*Source: [cache.ts:441–458](../../../../../packages/vibestack/src/qa/cache.ts#L441-L458)*

### `getDefaultBranch(root)`

Detect the repository's default branch (`origin/HEAD`, `main`, `develop`, or `master`), falling back to `"main"`.

*Takes `root` (`string`); returns `string`.*

- Calls `findGitTopLevel(root)` (as `gitTop`).
- Returns `"main"` if `gitTop` is missing or false.
- Calls `resolveGitDir(gitTop)` (as `gitDir`).
- **If** `gitDir`:
  - Calls `resolveGitCommonDir(gitDir)` (as `commonDir`).
  - Calls `path.join(commonDir, "refs", "remotes", "origin", "HEAD")` (as `originHead`).
  - **If** `isFile(originHead)`:
    - **Tries the following:**
      - Calls `fs.readFileSync(originHead, "utf8").trim()` (as `ref`).
      - Calls `/^ref:\s*refs\/remotes\/[^/]+\/(.+)$/.exec(ref)` (as `match`).
      - Returns `match[1]` if `match`.
      **On failure:** handles it with ``.
  - **For each `candidate` in `DEFAULT_BRANCH_CANDIDATES`:**
    - Returns `candidate` if `isFile(path.join(commonDir, "refs", "heads", candidate))`.
  - Calls `path.join(commonDir, "packed-refs")` (as `packedRefs`).
  - **If** `isFile(packedRefs)`:
    - **Tries the following:**
      - Calls `fs.readFileSync(packedRefs, "utf8")` (as `text`).
      - **For each `candidate` in `DEFAULT_BRANCH_CANDIDATES`:**
        - Returns `candidate` if `text.includes(` refs/heads/${candidate}\n`)` or `text` ends with `` refs/heads/${candidate}``.
      **On failure:** handles it with ``.
- Calls `getCurrentBranch(root)` — Current git branch name, falling back to remote/CI env vars or `"default"` when outside a git repo or detached. (as `current`).
- Returns `current === "default" ? "main" : current`.

*Source: [cache.ts:461–492](../../../../../packages/vibestack/src/qa/cache.ts#L461-L492)*

### `collectChangedFiles(root, baseRef?, options?)`

*Takes `root` (`string`), optional `baseRef` (`string`), and optional `options` (`{ autoDetected?: boolean }`); returns `{ files: string[]; warning?: string; }`.*

- Calls `fs.realpathSync(path.resolve(root))` (as `resolvedRoot`).
- Calls `findGitTopLevel(resolvedRoot)` (as `gitTop`).
- Returns `baseRef && !options.autoDetected ? { files: [], warning: `--base "${baseRef}" ignored bec…` if `gitTop` is missing or false.
- Sets `changed` to `new Set<string>()`.
- Sets `addPath` to `(entry: string) => { if (!entry) return; const abs = path.resolve(gitTop, entry); c…`.
- Calls `gitRun(gitTop, ["status", "--porcelain=v1", "-z", "-uall"])` (as `statusOut`).
- **If** `statusOut`:
  - Calls `statusOut.split("\0")` (as `tokens`).
  - **For let i = 0; i < tokens.length; i++:**
    - Sets `token` to `tokens[i]`.
    - If `token` is missing or false or `token.length` is below `4`, skips to the next iteration.
    - Sets `x` to `token[0]`.
    - Sets `y` to `token[1]`.
    - Calls `addPath(token.slice(3))`.
    - **If** `x` is "R" or `x` is "C" or `y` is "R" or `y` is "C":
      - Sets `orig` to `tokens[++i]`.
      - If `orig`, calls `addPath(orig)`.
- Sets `warning` to `undefined`.
- **If** `baseRef`:
  - Sets `refsToTry` to `options.autoDetected && baseRef.startsWith("origin/") ? [baseRef, baseRef.slice("or…`.
  - Sets `diffOut` to `undefined`.
  - **For each `candidate` in `refsToTry`:**
    - Updates `diffOut = gitRun(gitTop, ["diff", "--name-only", "-z", `${candidate}.…`.
    - If `diffOut` is present, exits the loop.
  - **If** `diffOut` is present:
    - **For each `entry` in `diffOut.split("\0")`:**
      - Calls `addPath(entry)`.
  - **Otherwise:**
    - Calls `baseRef.replace(/^origin\//, "")` (as `fetchName`).
    - Updates `warning = `git diff against base ref "${baseRef}" failed (missing ref…`.
- Returns `{ files: [...changed].sort(), ...(warning ? { warning } : {}) }`.

*Source: [cache.ts:494–553](../../../../../packages/vibestack/src/qa/cache.ts#L494-L553)*

### `getChangedFiles(root, baseRef?)`

Inspect git status/diff (staged, unstaged, untracked, and optional `baseRef...HEAD`). Returns an empty list cleanly when `root` is not inside a git repository.

*Takes `root` (`string`) and optional `baseRef` (`string`); returns `string[]`.*

Returns `collectChangedFiles(root, baseRef).files`.

*Source: [cache.ts:559–561](../../../../../packages/vibestack/src/qa/cache.ts#L559-L561)*

### `indexPath(root)`

*Takes `root` (`string`); returns `string`.*

Returns the result of `path.join(path.resolve(root), QA_INDEX_FILE)`.

*Source: [cache.ts:563–565](../../../../../packages/vibestack/src/qa/cache.ts#L563-L565)*

### `readDiskIndex(root)`

*Takes `root` (`string`); returns `QaDiskIndexState`.*

- Sets `nowNs` to `BigInt(Date.now()) * 1_000_000n`.
- Sets `empty` to `{ version: QA_INDEX_VERSION, files: nullProtoRecord<QaCachedFileEntry>() }`.
- Calls `indexPath(root)` (as `file`).
- Returns `{ index: empty, nowNs, dirty: false }` if `!isFile(file)`.
- **Tries the following:**
  - Calls `fs.readFileSync(file, "utf8")` (as `previousText`).
  - Calls `JSON.parse(previousText)` (as `parsed`).
  - Returns `{ index: empty, nowNs, dirty: false }` if `parsed` is missing or false or `parsed` is not an object or `(parsed as { version?: unknown }).version` is not `QA_INDEX_VERSION` or `typeof (parsed as { files?: unkn…`.
  - Sets `raw` to `parsed`.
  - Sets `index` to `{ version: QA_INDEX_VERSION, files: toNullProtoRecord(raw.files), ...(raw.specIndex…`.
  - Returns `{ index, nowNs, previousText, dirty: false }`.
  **On failure:**
    - Returns `{ index: empty, nowNs, dirty: false }`.

*Source: [cache.ts:567–602](../../../../../packages/vibestack/src/qa/cache.ts#L567-L602)*

### `writeDiskIndex(root, state)`

*Takes `root` (`string`) and `state` (`QaDiskIndexState`).*

- Returns if `state.dirty` is missing or false.
- **Tries the following:**
  - Calls `JSON.stringify(state.index)` (as `nextText`).
  - If `nextText` is not `state.previousText`, calls `writeWhole(indexPath(root), nextText)`.
  - Updates `state.dirty = false`.
  **On failure:** handles it with ``.

*Source: [cache.ts:604–613](../../../../../packages/vibestack/src/qa/cache.ts#L604-L613)*

### `toRelWithinRoot(root, absPath)`

*Takes `root` (`string`) and `absPath` (`string`); returns `string | undefined`.*

Calls `toPosix(path.relative(root, absPath))` (as `rel`), returns `undefined` if `rel` is missing or false or `rel` is "." or `rel` is ".." or `rel` starts with `"../"` or `path.isAbsolute(rel)`, and returns `rel`.

*Source: [cache.ts:615–619](../../../../../packages/vibestack/src/qa/cache.ts#L615-L619)*

### `readCachedFileBuffer(root, absPath, memo)`

*Takes `root` (`string`), `absPath` (`string`), and `memo` (`QaFingerprintMemo`); returns `{ sha256: string; buf?: Buffer; stampInfo: { stamp: string; settled: boolean; } | null; diskEntry?: QaCachedFileEntry; }`.*

- Calls `toRelWithinRoot(root, absPath)` (as `rel`).
- Calls `statStampMemo(absPath, memo)` (as `stampInfo`).
- **If** `stampInfo` is missing or false:
  - Saves `absPath` in `memo.fileDigests`.
  - Returns `{ sha256: "", stampInfo: null }`.
- Sets `disk` to `memo.disk`.
- Sets `existing` to `ownGet(disk.index.files, rel)` when `rel` and `disk`, otherwise `undefined`.
- **If** `existing` and `existing.settled` and `existing.sha256` and `stampsMatchRestored(existing.stamp, stampInfo.stamp)`:
  - **If** `existing.stamp` is not `stampInfo.stamp`:
    - Updates `existing.stamp = stampInfo.stamp`.
    - Updates `existing.settled = stampInfo.settled`.
    - Updates `disk!.dirty = true`.
  - Saves `absPath` in `memo.fileDigests`.
  - Returns `{ sha256: existing.sha256, stampInfo, diskEntry: existing }`.
- Calls `fs.readFileSync(absPath)` (as `buf`).
- Calls `createHash("sha256").update(buf).digest("hex")` (as `sha256`).
- Saves `absPath` in `memo.fileDigests`.
- **If** `rel` and `disk`:
  - Calls `Boolean(existing && existing.stamp === stampInfo.stamp && existing.sha256 === sha256)` (as `preserve`).
  - Sets `next` to `{ ...(preserve ? existing : {}), stamp: stampInfo.stamp, settled: stampInfo.settled…`.
  - **If** `preserve` is missing or false or `existing!.settled !== stampInfo.settled`:
    - Updates `disk.index.files[rel] = next`.
    - Updates `disk.dirty = true`.
  - Returns `{ sha256, buf, stampInfo, diskEntry: next }`.
- Returns `{ sha256, buf, stampInfo }`.

*Source: [cache.ts:621–661](../../../../../packages/vibestack/src/qa/cache.ts#L621-L661)*

### `fileDigestMemo(root, absPath, memo)`

*Takes `root` (`string`), `absPath` (`string`), and `memo` (`QaFingerprintMemo`); returns `string`.*

- Calls `memo.fileDigests.get(absPath)` (as `cached`).
- Returns `cached` if `cached` is present.
- Returns `readCachedFileBuffer(root, absPath, memo).sha256` if `memo.disk`.
- Calls `fileDigestIfExists(absPath)` (as `digest`).
- Saves `absPath` in `memo.fileDigests`.
- Returns `digest`.

*Source: [cache.ts:663–672](../../../../../packages/vibestack/src/qa/cache.ts#L663-L672)*

### `readWorkspacePackageDirs(root, codeDirs)`

*Takes `root` (`string`) and `codeDirs` (`readonly string[]`); returns `string[]`.*

- Sets `dirs` to `new Set<string>()`.
- Sets `tryAdd` to `(dir: string) => { const pkgPath = path.join(dir, "package.json"); if (!isFile(pkgP…`.
- **For each `seed` in `[root, ...codeDirs.filter(Boolean).map((d) => path.join(roo…`:**
  - **Tries the following:**
    - **For each `pkg` in `workspacePackages(seed)`:**
      - Calls `tryAdd(pkg.directory)`.
    **On failure:** handles it with ``.
- Calls `readPnpmWorkspaceDirs(root)` (as `wsDirs`).
- **If** `wsDirs` is present:
  - **For each `rel` in `wsDirs`:**
    - Calls `tryAdd(path.join(root, rel))`.
- **Otherwise:**
  - **For each `parent` in `["apps", "packages"]`:**
    - Calls `path.join(root, parent)` (as `absParent`).
    - If `!fs.existsSync(absParent)`, skips to the next iteration.
    - **Tries the following:**
      - **For each `entry` in `fs.readdirSync(absParent, { withFileTypes: true })`:**
        - If `entry.isDirectory()`, calls `tryAdd(path.join(absParent, entry.name))`.
      **On failure:** handles it with ``.
- Returns the result of `[...dirs].sort()`.

*Source: [cache.ts:674–710](../../../../../packages/vibestack/src/qa/cache.ts#L674-L710)*

### `getWorkspaceMap(root, memo)`

*Takes `root` (`string`) and `memo` (`QaFingerprintMemo`); returns `{ map: Map<string, WorkspacePkgInfo>; sig: string; }`.*

- Returns `{ map: memo.workspaceMap, sig: memo.workspaceSig }` if `memo.workspaceMap` and `memo.workspaceSig` is present.
- Sets `map` to `new Map<string, WorkspacePkgInfo>()`.
- Sets `sigParts` to `["ts-paths-v2"]`.
- Updates `memo.codeDirs ??= discoverCodeDirs(root)`.
- **For each `absDir` in `readWorkspacePackageDirs(root, memo.codeDirs)`:**
  - Calls `toPosix(path.relative(root, absDir))` (as `relDir`).
  - Sets `pkg` to `undefined`.
  - Tries to updates `pkg = manifest(absDir)`; if that fails, skips to the next iteration.
  - If `pkg.name` is not a string or `!pkg.name.trim()`, skips to the next iteration.
  - Calls `pkg.name.trim()` (as `pkgName`).
  - Sets `pkgStamp` to `statStampMemo(path.join(absDir, "package.json"), memo)?.stamp ?? ""`.
  - Appends ``${pkgName}\0${relDir}\0${pkgStamp}`` to `sigParts`.
  - Saves `pkgName` in `map`.
- **For each `dirRel` in `["", ...memo.codeDirs]`:**
  - Sets `absDir` to `path.join(root, dirRel)` when `dirRel`, otherwise `root`.
  - **For each `manifestName` in `["Cargo.toml", "foundry.toml", ...PYTEST_CONFIG_FILES]`:**
    - Calls `path.join(absDir, manifestName)` (as `manifestAbs`).
    - Calls `statStampMemo(manifestAbs, memo)` (as `st`).
    - **If** `st`:
      - If `PYTEST_CONFIG_FILES` already contains `manifestName`, appends `"python-imports-v5"` to `sigParts`.
      - If `manifestName` is "Cargo.toml", appends `"rust-paths-v3"` to `sigParts`.
      - Appends ``poly\0${dirRel}${manifestName}\0${st.stamp}\0${fileDigestM…` to `sigParts`.
- Calls `createHash("sha256").update(sigParts.sort().join("\n")).digest("hex").slice(0, 16)` (as `sig`).
- Updates `memo.workspaceMap = map`.
- Updates `memo.workspaceList = [...map.values()].sort((a, b) => b.relDir.length - a.relDir…`.
- Updates `memo.workspaceSig = sig`.
- Returns `{ map, sig }`.

*Source: [cache.ts:712–757](../../../../../packages/vibestack/src/qa/cache.ts#L712-L757)*

### `internFileId(root, file, memo)`

*Takes `root` (`string`), `file` (`string`), and `memo` (`QaFingerprintMemo`); returns `number`.*

- Calls `memo.fileIds.get(file)` (as `existing`).
- Returns `existing` if `existing` is present.
- If `memo.workspaceList` is missing or false, calls `getWorkspaceMap(root, memo)`.
- Sets `id` to `memo.idToFile.length`.
- Saves `file` in `memo.fileIds`.
- Appends `file` to `memo.idToFile`.
- Appends `undefined` to `memo.idToDigestLine`.
- Appends `undefined` to `memo.idToDirectIds`.
- Sets `pkgIdx` to `-1`.
- Sets `wsList` to `memo.workspaceList ?? []`.
- **For let i = 0; i < wsList.length; i++:**
  - **If** `file` starts with ``${wsList[i].relDir}/``:
    - Updates `pkgIdx = i`.
    - Exits the loop.
- Appends `pkgIdx` to `memo.idToPkgIdx`.
- Returns `id`.

*Source: [cache.ts:759–778](../../../../../packages/vibestack/src/qa/cache.ts#L759-L778)*

### `digestLineForId(root, id, memo)`

*Takes `root` (`string`), `id` (`number`), and `memo` (`QaFingerprintMemo`); returns `string`.*

- Sets `line` to `memo.idToDigestLine[id]`.
- Returns `line` if `line` is present.
- Sets `file` to `memo.idToFile[id]`.
- Calls `fileDigestMemo(root, path.join(root, file), memo)` (as `digest`).
- Updates `line = `\0CODE\0${file}\0${digest}``.
- Updates `memo.idToDigestLine[id] = line`.
- Returns `line`.

*Source: [cache.ts:780–788](../../../../../packages/vibestack/src/qa/cache.ts#L780-L788)*

### `cargoTargets(root, file, memo)`

*Takes `root` (`string`), `file` (`string`), and `memo` (`QaFingerprintMemo`); returns `string[]`.*

- Sets `targets` to `[]`.
- Calls `path.dirname(path.join(root, file))` (as `dir`).
- **If** `file` ends with `".rs"`:
  - **For let base = dir; ; base = path.dirname(base):**
    - Calls `path.join(base, "Cargo.toml")` (as `manifest`).
    - If `isFileMemo(manifest, memo)`, appends `toPosix(path.relative(root, manifest))` to `targets`.
    - If `base` is `root` or `base` is `path.dirname(base)`, exits the loop.
- **Otherwise:**
  - **If** `path.basename(file)` is "Cargo.toml":
    - Calls `path.join(root, file)` (as `manifest`).
    - Calls `untrackedRustInput(root, manifest)` (as `issue`).
    - **If** `issue`:
      - Saves `file` in `(memo.unresolvedInput ??= new Map())`.
      - Returns `targets`.
    - Calls `cargoInputs(manifest)` (as `{ paths, library }`).
    - **For each `input` in `["build.rs", library, ...paths.map((dep) => path.join(dep, …`:**
      - Calls `path.resolve(dir, input)` (as `candidate`).
      - Calls `resolveExactWithinRoot(root, candidate, memo)` (as `target`).
      - **If** `target`:
        - Appends `target` to `targets`.
      - **Otherwise:**
        - If `isFileMemo(candidate, memo)`, saves `file` in `(memo.unresolvedInput ??= new Map())`.
- Returns `targets`.

*Source: [cache.ts:790–815](../../../../../packages/vibestack/src/qa/cache.ts#L790-L815)*

### `directImportIdsOf(root, id, memo)`

*Takes `root` (`string`), `id` (`number`), and `memo` (`QaFingerprintMemo`); returns `readonly number[]`.*

- Sets `ids` to `memo.idToDirectIds[id]`.
- Returns `ids` if `ids` is present.
- Sets `file` to `memo.idToFile[id]`.
- Calls `directImportsOf(root, file, memo)` (as `targets`).
- Updates `ids = targets.map((target) => internFileId(root, target, memo))`.
- If `file` ends with `".rs"` or `file` ends with `"Cargo.toml"`, updates `ids = [...ids, ...cargoTargets(root, file, memo).map((target) => …`.
- Updates `memo.idToDirectIds[id] = ids`.
- Returns `ids`.

*Source: [cache.ts:817–828](../../../../../packages/vibestack/src/qa/cache.ts#L817-L828)*

### `resolveLocalCandidate(root, candidateBase, memo)`

*Takes `root` (`string`), `candidateBase` (`string`), and `memo` (`QaFingerprintMemo`); returns `string | undefined`.*

- Sets `tryCandidates` to `[]`.
- **If** `isFileMemo(candidateBase, memo)`:
  - Appends `candidateBase` to `tryCandidates`.
- **Otherwise:**
  - Calls `/\.([cm]?)js(x?)$/.exec(candidateBase)` (as `jsSwap`).
  - **If** `jsSwap`:
    - Calls `candidateBase.slice(0, jsSwap.index)` (as `prefix`).
    - Sets `kind` to `jsSwap[1]`.
    - Sets `jsx` to `jsSwap[2]`.
    - **If** `jsx`:
      - Appends ``${prefix}.${kind}tsx`` to `tryCandidates`.
    - **Otherwise:**
      - **If** `kind`:
        - Appends ``${prefix}.${kind}ts`` to `tryCandidates`.
      - **Otherwise:**
        - Appends ``${prefix}.ts`` to `tryCandidates`.
  - **If** `!KNOWN_EXACT_EXT_RE.test(candidateBase)`:
    - **For each `suffix` in `IMPORT_SUFFIXES`:**
      - If `suffix`, appends `candidateBase + suffix` to `tryCandidates`.
- **For each `candidate` in `tryCandidates`:**
  - If `!isFileMemo(candidate, memo)`, skips to the next iteration.
  - Calls `realPathMemo(candidate, memo)` (as `real`).
  - If `real` is null, skips to the next iteration.
  - Calls `toPosix(path.relative(root, real))` (as `rel`).
  - If `rel` is missing or false or `rel` starts with `"../"` or `path.isAbsolute(rel)`, skips to the next iteration.
  - If `rel.includes("/node_modules/")` or `rel` starts with `"node_modules/"`, skips to the next iteration.
  - If `rel` starts with `".cache/"` or `rel` starts with `".spec-cache/"`, skips to the next iteration.
  - Returns `rel`.
- Returns `undefined`.

*Source: [cache.ts:830–868](../../../../../packages/vibestack/src/qa/cache.ts#L830-L868)*

### `resolveLocalImport(root, fromAbs, specifier, memo)`

*Takes `root` (`string`), `fromAbs` (`string`), `specifier` (`string`), and `memo` (`QaFingerprintMemo`); returns `string | undefined`.*

Sets `cleanSpec` to `specifier.split(/[?#]/, 1)[0]`, then returns the result of `resolveLocalCandidate(root, path.resolve(path.dirname(fromAbs), cleanSpec), memo)`.

*Source: [cache.ts:870–873](../../../../../packages/vibestack/src/qa/cache.ts#L870-L873)*

### `pickExportTargets(node, out)`

*Takes `node` and `out` (`string[]`).*

- **If** `node` is a string:
  - Appends `node` to `out`.
  - Returns.
- Returns if `node` is missing or false or `node` is not an object.
- **For each `[condition, target]` in `Object.entries(node)`:**
  - If `condition` does not start with `"."`, calls `pickExportTargets(target, out)`.

*Source: [cache.ts:875–884](../../../../../packages/vibestack/src/qa/cache.ts#L875-L884)*

### `resolvePackageExportPaths(pkg, subpath)`

*Takes `pkg` (`WorkspacePkgInfo`) and `subpath` (`string`); returns `string[]`.*

- Sets `targets` to `[]`.
- Sets `exp` to `pkg.exports`.
- **If** `exp` and `exp` is an object and `Object.keys(exp).some((key) => key.startsWith("."))`:
  - Sets `rec` to `exp`.
  - **If** `Object.hasOwn(rec, subpath)`:
    - Calls `pickExportTargets(rec[subpath], targets)`.
  - **Otherwise:**
    - **For each `[pattern, val]` in `Object.entries(rec)`:**
      - Calls `pattern.indexOf("*")` (as `star`).
      - If `star` is below `0`, skips to the next iteration.
      - Calls `pattern.slice(0, star)` (as `prefix`).
      - Calls `pattern.slice(star + 1)` (as `suffix`).
      - **If** `subpath` starts with `prefix` and `subpath` ends with `suffix` and `subpath.length` is at least `prefix.length + suffix.length`:
        - Calls `subpath.slice(prefix.length, subpath.length - suffix.length)` (as `matched`).
        - Sets `raw` to `[]`.
        - Calls `pickExportTargets(val, raw)`.
        - **For each `item` in `raw`:**
          - Appends `item.replaceAll("*", matched)` to `targets`.
- **Otherwise:**
  - If `subpath` is ".", calls `pickExportTargets(exp, targets)`.
- **If** `targets` is empty:
  - **If** `subpath` is ".":
    - If `pkg.module`, appends `pkg.module` to `targets`.
    - If `pkg.main`, appends `pkg.main` to `targets`.
    - Appends `"./src/index.ts"` to `targets`.
  - **Otherwise:**
    - Calls `subpath.slice(2)` (as `bare`).
    - Appends `subpath` to `targets`.
- Returns `[...new Set(targets)]`.

*Source: [cache.ts:886–921](../../../../../packages/vibestack/src/qa/cache.ts#L886-L921)*

### `resolveWorkspaceImport(root, specifier, workspaceMap, memo)`

*Takes `root` (`string`), `specifier` (`string`), `workspaceMap` (`Map<string, WorkspacePkgInfo>`), and `memo` (`QaFingerprintMemo`); returns `string[]`.*

- Sets `cleanSpec` to `specifier.split(/[?#]/, 1)[0]`.
- Sets `pkgName` to `undefined`.
- Sets `rest` to `""`.
- **If** `cleanSpec` starts with `"@"`:
  - Calls `cleanSpec.indexOf("/")` (as `firstSlash`).
  - Returns `[]` if `firstSlash` is below `0`.
  - Calls `cleanSpec.indexOf("/", firstSlash + 1)` (as `secondSlash`).
  - **If** `secondSlash` is below `0`:
    - Updates `pkgName = cleanSpec`.
  - **Otherwise:**
    - Updates `pkgName = cleanSpec.slice(0, secondSlash)`.
    - Updates `rest = cleanSpec.slice(secondSlash + 1)`.
- **Otherwise:**
  - Calls `cleanSpec.indexOf("/")` (as `firstSlash`).
  - **If** `firstSlash` is below `0`:
    - Updates `pkgName = cleanSpec`.
  - **Otherwise:**
    - Updates `pkgName = cleanSpec.slice(0, firstSlash)`.
    - Updates `rest = cleanSpec.slice(firstSlash + 1)`.
- Calls `workspaceMap.get(pkgName)` (as `pkg`).
- Returns `[]` if `pkg` is missing or false.
- Sets `subpath` to ``./${rest}`` when `rest`, otherwise `"."`.
- Calls `resolvePackageExportPaths(pkg, subpath)` (as `exportTargets`).
- Sets `resolved` to `new Set<string>()`.
- **For each `target` in `exportTargets`:**
  - If `target` does not start with `"."`, skips to the next iteration.
  - Calls `path.resolve(pkg.absDir, target)` (as `candidate`).
  - Calls `resolveLocalCandidate(root, candidate, memo)` (as `hit`).
  - If `hit`, calls `resolved.add(hit)`.
  - Calls `/^\.\/dist\/(.+)$/.exec(target)` (as `distMatch`).
  - **If** `distMatch`:
    - Calls `path.resolve(pkg.absDir, "src", distMatch[1])` (as `srcCandidate`).
    - Calls `resolveLocalCandidate(root, srcCandidate, memo)` (as `srcHit`).
    - If `srcHit`, calls `resolved.add(srcHit)`.
- Returns `[...resolved]`.

*Source: [cache.ts:923–972](../../../../../packages/vibestack/src/qa/cache.ts#L923-L972)*

### `resolveExactWithinRoot(root, candidate, memo)`

*Takes `root` (`string`), `candidate` (`string`), and `memo` (`QaFingerprintMemo`); returns `string | undefined`.*

- Returns `undefined` if `!isFileMemo(candidate, memo)`.
- Calls `realPathMemo(candidate, memo)` (as `real`).
- Returns `undefined` if `real` is null.
- Calls `toPosix(path.relative(root, real))` (as `rel`).
- Returns `undefined` if `rel` is missing or false or `rel` starts with `"../"` or `path.isAbsolute(rel)`.
- Returns `undefined` if `rel.includes("/node_modules/")` or `rel` starts with `"node_modules/"`.
- Returns `undefined` if `rel` starts with `".cache/"` or `rel` starts with `".spec-cache/"`.
- Returns `rel`.

*Source: [cache.ts:974–983](../../../../../packages/vibestack/src/qa/cache.ts#L974-L983)*

### `findEnclosingManifestDir(root, absFile, manifestFile)`

*Takes `root` (`string`), `absFile` (`string`), and `manifestFile` (`string`); returns `string | undefined`.*

- Calls `path.resolve(root)` (as `realRoot`).
- Calls `path.dirname(absFile)` (as `dir`).
- **For ; ; :**
  - Returns `dir` if `fs.existsSync(path.join(dir, manifestFile))`.
  - Returns `undefined` if `dir` is `realRoot`.
  - Calls `path.dirname(dir)` (as `parent`).
  - Returns `undefined` if `parent` is `dir` or `parent` does not start with `realRoot`.
  - Updates `dir = parent`.

*Source: [cache.ts:985–995](../../../../../packages/vibestack/src/qa/cache.ts#L985-L995)*

### `scriptResolver(root, file, memo)`

*Takes `root` (`string`), `file` (`string`), and `memo` (`QaFingerprintMemo`); returns `((specifier: string, file: string) => string | null) | null`.*

- Updates `memo.scriptResolvers ??= new Map()`.
- Sets `resolvers` to `memo.scriptResolvers`.
- Calls `path.dirname(file)` (as `sourceDir`).
- Calls `resolvers.get(sourceDir)` (as `cached`).
- Returns `cached` if `cached` is present.
- Calls `findEnclosingManifestDir(root, file, "tsconfig.json")` (as `dir`).
- **If** `dir` and `resolvers` does not contain `dir`:
  - Calls `tsApi()` (as `ts`).
  - Sets `options` to `ts.getParsedCommandLineOfConfigFile(path.join(dir, "tsconfig.json"), {}, { ...ts.sy…`.
  - **If** `options?.paths` or `options?.baseUrl`:
    - Calls `ts.createModuleResolutionCache(dir, (name) => name, options)` (as `cache`).
    - Saves `dir` in `resolvers`.
  - **Otherwise:**
    - Saves `dir` in `resolvers`.
- Sets `resolve` to `dir ? resolvers.get(dir) ?? null : null`.
- Saves `sourceDir` in `resolvers`.
- Returns `resolve`.

*Source: [cache.ts:997–1021](../../../../../packages/vibestack/src/qa/cache.ts#L997-L1021)*

### `bareImportTargets(root, file, name, memo)`

*Takes `root` (`string`), `file` (`string`), `name` (`string`), and `memo` (`QaFingerprintMemo`); returns `readonly string[]`.*

- Sets `imports` to `memo.workspaceImports ??= new Map<string, readonly string[]>()`.
- Calls `imports.get(name)` (as `targets`).
- **If** `targets` is missing or false:
  - Updates `targets = resolveWorkspaceImport(root, name, getWorkspaceMap(root, me…`.
  - Saves `name` in `imports`.
- Calls `scriptResolver(root, file, memo)?.(name, file)` (as `local`).
- Returns `local ? [local, ...targets] : targets`.

*Source: [cache.ts:1023–1032](../../../../../packages/vibestack/src/qa/cache.ts#L1023-L1032)*

### `sameAliases(root, file, entry, memo)`

*Takes `root` (`string`), `file` (`string`), `entry` (`QaCachedFileEntry`), and `memo` (`QaFingerprintMemo`); returns `boolean`.*

Returns `true` if `!entry.scriptAliases?.length`, if `file` ends with `".py"`, returns the result of `entry.scriptAliases.every(([candidate, target]) => candidate === "" ? JSON.stringify([p…`, and returns the result of `entry.scriptAliases.every(([name, target]) => { const resolved = name.startsWith("./") …`.

*Source: [cache.ts:1034–1046](../../../../../packages/vibestack/src/qa/cache.ts#L1034-L1046)*

### `getCargoPackageName(cargoDir, memo)`

*Takes `cargoDir` (`string`) and `memo` (`QaFingerprintMemo`); returns `string | null`.*

- Updates `memo.cargoPackageNames ??= new Map()`.
- Calls `memo.cargoPackageNames.get(cargoDir)` (as `cached`).
- Returns `cached` if `cached` is present.
- Sets `result` to `null`.
- **Tries the following:**
  - Calls `fs.readFileSync(path.join(cargoDir, "Cargo.toml"), "utf8")` (as `text`).
  - Sets `inPackage` to `false`.
  - **For each `rawLine` in `text.split(/\r?\n/)`:**
    - Calls `rawLine.replace(/#.*$/, "").trim()` (as `line`).
    - If `line` is missing or false, skips to the next iteration.
    - **If** `line` starts with `"["`:
      - Updates `inPackage = /^\[package\]$/i.test(line)`.
      - Skips to the next iteration.
    - If `inPackage` is missing or false, skips to the next iteration.
    - Calls `/^name\s*=\s*["']([^"']+)["']/.exec(line)` (as `m`).
    - **If** `m`:
      - Updates `result = m[1]!.trim().replaceAll("-", "_")`.
      - Exits the loop.
  **On failure:** handles it with ``.
- Saves `cargoDir` in `memo.cargoPackageNames`.
- Returns `result`.

*Source: [cache.ts:1048–1073](../../../../../packages/vibestack/src/qa/cache.ts#L1048-L1073)*

### `getCargoWorkspaceCrates(root, memo)`

*Takes `root` (`string`) and `memo` (`QaFingerprintMemo`); returns `Map<string, string>`.*

- Returns `memo.cargoWorkspaceCrates` if `memo.cargoWorkspaceCrates`.
- Sets `crates` to `new Map<string, string>()`.
- Sets `seenDirs` to `new Set<string>()`.
- Sets `registerCrateDir` to `(crateDir: string) => { const resolved = path.resolve(crateDir); if (seenDirs.has(r…`.
- Calls `registerCrateDir(root)`.
- Calls `path.join(root, "Cargo.toml")` (as `rootCargo`).
- **If** `isFileMemo(rootCargo, memo)`:
  - **Tries the following:**
    - Calls `fs.readFileSync(rootCargo, "utf8")` (as `text`).
    - **For each `pat` in `parseTomlStringArray(text, /^\[workspace\]$/i, "members")`:**
      - **If** `!pat.includes("*")`:
        - Calls `registerCrateDir(path.join(root, pat))`.
      - **Otherwise:**
        - **For each `found` in `fs.globSync(pat, { cwd: root })`:**
          - Calls `registerCrateDir(path.join(root, found))`.
    **On failure:** handles it with ``.
- Updates `memo.codeDirs ??= discoverCodeDirs(root)`.
- **For each `dirRel` in `memo.codeDirs`:**
  - If `dirRel`, calls `registerCrateDir(path.join(root, dirRel))`.
- Updates `memo.cargoWorkspaceCrates = crates`.
- Returns `crates`.

*Source: [cache.ts:1075–1127](../../../../../packages/vibestack/src/qa/cache.ts#L1075-L1127)*

### `resolveRustModulePath(root, baseDir, segments, memo, found)`

*Takes `root` (`string`), `baseDir` (`string`), `segments` (`readonly string[]`), `memo` (`QaFingerprintMemo`), and `found` (`Set<string>`); returns `boolean`.*

- Sets `matched` to `false`.
- **For let len = segments.length; len >= 1; len--:**
  - Calls `segments.slice(0, len)` (as `sub`).
  - Calls `resolveExactWithinRoot(root, path.join(baseDir, ...sub.slice(0, -1), `${sub[sub.length …` (as `asFile`).
  - **If** `asFile`:
    - Calls `found.add(asFile)`.
    - Updates `matched = true`.
    - Exits the loop.
  - Calls `resolveExactWithinRoot(root, path.join(baseDir, ...sub, "mod.rs"), memo)` (as `asMod`).
  - **If** `asMod`:
    - Calls `found.add(asMod)`.
    - Updates `matched = true`.
    - Exits the loop.
- Returns `matched`.

*Source: [cache.ts:1129–1153](../../../../../packages/vibestack/src/qa/cache.ts#L1129-L1153)*

### `extractRustImports(root, absFile, text, raw, memo, found)`

*Takes `root` (`string`), `absFile` (`string`), `text` (`string`), `raw` (`string`), `memo` (`QaFingerprintMemo`), and `found` (`Set<string>`); returns `boolean`.*

- Sets `unresolved` to `false`.
- Calls `path.dirname(absFile)` (as `dir`).
- Calls `path.basename(absFile)` (as `baseName`).
- Calls `baseName.replace(/\.rs$/, "")` (as `stem`).
- Sets `isModEntry` to `baseName === "lib.rs" || baseName === "main.rs" || baseName === "mod.rs"`.
- **For each `{ candidates, explicit }` in `rustModules(absFile, raw, text)`:**
  - Finds the matching item in `candidates.map((candidate) => resolveExactWithinRoot(root, candidate, memo))` (Boolean) (as `hit`).
  - **If** `hit`:
    - Calls `found.add(hit)`.
  - **Otherwise:**
    - If `explicit`, updates `unresolved = true`.
- Calls `findEnclosingManifestDir(root, absFile, "Cargo.toml")` (as `cargoDir`).
- Sets `crateSrcDir` to `cargoDir && fs.existsSync(path.join(cargoDir, "src")) ? path.join(cargoDir, "src") …`.
- Sets `cratePkgName` to `getCargoPackageName(cargoDir, memo)` when `cargoDir`, otherwise `null`.
- Calls `getCargoWorkspaceCrates(root, memo)` (as `workspaceCrates`).
- **For each `{ path: [origin, ...segments]…` in `rustPaths(text, true)`:**
  - Calls `segments.filter((seg) => seg !== "*")` (as `segs`).
  - **If** `origin` is "super":
    - Sets `superDir` to `path.dirname(dir)` when `isModEntry`, otherwise `dir`.
    - If `!resolveRustModulePath(root, superDir, segs, memo, found)`, calls `resolveRustModulePath(root, path.dirname(dir), segs, memo, found)`.
  - **Otherwise:**
    - **If** `origin` is "self":
      - Calls `resolveRustModulePath(root, isModEntry ? dir : path.join(dir, stem), segs, memo, found)`.
    - **Otherwise:**
      - **If** `origin`:
        - Sets `target` to `crateSrcDir` when `origin` is "crate" or `origin` is `cratePkgName`, otherwise `workspaceCrates.get(o…`.
        - If `target` is missing or false, skips to the next iteration.
        - Calls `resolveRustModulePath(root, target, segs, memo, found)` (as `resolved`).
        - **If** `resolved` is missing or false or `origin` is not "crate":
          - Calls `resolveExactWithinRoot(root, path.join(target, "lib.rs"), memo)` (as `lib`).
          - If `lib`, calls `found.add(lib)`.
- Returns `unresolved`.

*Source: [cache.ts:1155–1200](../../../../../packages/vibestack/src/qa/cache.ts#L1155-L1200)*

### `pytestSettings(file, memo)`

*Takes `file` (`string`) and `memo` (`QaFingerprintMemo`); returns `PytestSettings | undefined`.*

Sets `cache` to `memo.pytestSettings ??= new Map()`, if `cache` does not contain `file`, saves `file` in `cache`, and returns the result of `cache.get(file)`.

*Source: [cache.ts:1204–1208](../../../../../packages/vibestack/src/qa/cache.ts#L1204-L1208)*

### `parsePytestSettings(name, text)`

*Takes `name` (`string`) and `text` (`string`); returns `PytestSettings | undefined`.*

- Sets `words` to `(value: string) => [...value.matchAll(/"([^"]+)"|'([^']+)'|(\S+)/g)].map((m) => m[1…`.
- **If** `name` ends with `".toml"`:
  - **Tries the following:**
    - Calls `parseToml(text)` (as `toml`).
    - Sets `table` to `(isRecord(toml.tool) && toml.tool.pytest)` when `name` is "pyproject.toml", otherwise `toml.pytest`.
    - Returns `name === "pyproject.toml" ? undefined : { paths: [], addopts: "" }` if `!isRecord(table)`.
    - Sets `{ pythonpath, addopts }` to `table.ini_options` when `isRecord(table.ini_options)`, otherwise `table`.
    - Sets `paths` to `pythonpath.map(String)` when `Array.isArray(pythonpath)`, otherwise `words(String(pythonpath ?? ""))`.
    - Returns `{ paths, addopts: Array.isArray(addopts) ? addopts.join(" ") : String(addopts ?? "") }`.
    **On failure:**
      - Returns `undefined`.
- Sets `section` to `"[tool:pytest]"` when `name` is "setup.cfg", otherwise `"[pytest]"`.
- Calls `text.split(/\r?\n/).map((s) => s.replace(/(?:^|\s)[#;].*$/, "").trimEnd())` (as `lines`).
- Finds the index in `lines` ((s) => s.trim() === section) (as `start`).
- Sets `settings` to `{ paths: [], addopts: "" }`.
- Returns `name.endsWith("pytest.ini") ? settings : undefined` if `start` is below `0`.
- Sets `collecting` to `""`.
- **For each `line` in `lines.slice(start + 1)`:**
  - If `line` is missing or false, skips to the next iteration.
  - If `line.trimStart().startsWith("[")`, exits the loop.
  - Calls `/^\s*(\w+)\s*[:=]\s*(.*)$/.exec(line)` (as `key`).
  - If `key` or `!/^\s/.test(line)`, updates `collecting = key?.[1] ?? ""`.
  - Sets `value` to `key?.[2] ?? line`.
  - If `collecting` is "pythonpath", appends `...words(value)` to `settings.paths`.
  - If `collecting` is "addopts", updates `settings.addopts += " " + value`.
- Returns `settings`.

*Source: [cache.ts:1210–1240](../../../../../packages/vibestack/src/qa/cache.ts#L1210-L1240)*

### `volatilePytestOptions(value)`

*Takes `value` (`string`); returns `boolean`.*

Returns the result of `/(?:^|[\s'"])(?:@|-c|--config-file\b|--(?:lf|last-failed|sw|stepwise)\b|-p(?!\s*no:)|(?…`.

*Source: [cache.ts:1242–1244](../../../../../packages/vibestack/src/qa/cache.ts#L1242-L1244)*

### `pytestPaths(root, dir, memo)`

*Takes `root` (`string`), `dir` (`string`), and `memo` (`QaFingerprintMemo`); returns `readonly string[]`.*

- Updates `memo.pythonPaths ??= new Map()`.
- Calls `memo.pythonPaths.get(dir)` (as `cached`).
- Returns `cached` if `cached`.
- Sets `paths` to `undefined`.
- **For each `name` in `PYTEST_CONFIG_FILES`:**
  - Calls `path.join(dir, name)` (as `file`).
  - If `!resolveExactWithinRoot(root, file, memo)`, skips to the next iteration.
  - Sets `entries` to `pytestSettings(file, memo)?.paths`.
  - **If** `entries`:
    - Updates `paths = entries.map((p) => path.resolve(dir, p))`.
    - Exits the loop.
- Updates `paths ??= dir === root || path.dirname(dir) === dir ? [] : pytestPath…`.
- Saves `dir` in `memo.pythonPaths`.
- Returns `paths`.

*Source: [cache.ts:1246–1263](../../../../../packages/vibestack/src/qa/cache.ts#L1246-L1263)*

### `resolvePythonModule(base, parts, resolve)`

*Takes `base` (`string`), `parts` (`readonly string[]`), and `resolve` (`(candidate: string) => string | undefined`); returns `string | undefined`.*

- **For let len = parts.length; len > 0; len--:**
  - Calls `path.join(base, ...parts.slice(0, len))` (as `stem`).
  - Sets `file` to `resolve(path.join(stem, "__init__.py")) ?? resolve(stem + ".py")`.
  - Returns `file` if `file`.
- Returns `undefined`.

*Source: [cache.ts:1265–1272](../../../../../packages/vibestack/src/qa/cache.ts#L1265-L1272)*

### `extractPythonImports(root, absFile, text, memo, found, aliases?)`

*Takes `root` (`string`), `absFile` (`string`), `text` (`string`), `memo` (`QaFingerprintMemo`), `found` (`Set<string>`), and optional `aliases` (`Map<string, string | null>`); returns `boolean`.*

- Calls `path.dirname(absFile)` (as `dir`).
- Calls `findEnclosingManifestDir(root, absFile, "pyproject.toml")` (as `pyProjectDir`).
- Calls `/(?:^|\/)tests?\/|(?:^|\/)(?:conftest|test_[^/]+|[^/]+_test)\.py$/.test(toPosix(path.re…` (as `testFile`).
- Calls `pytestPaths(root, dir, memo)` (as `configured`).
- Saves `""` in `aliases`.
- Sets `searchBases` to `[...new Set([ ...(testFile && !isFileMemo(path.join(dir, "__init__.py"), memo) ? [d…`.
- Sets `external` to `false`.
- Sets `resolve` to `(candidate: string) => { const rel = toPosix(path.relative(root, candidate)); if (r…`.
- Calls `text.split("\n")` (as `lines`).
- Sets `code` to `scanPythonLines(lines).code`.
- Calls `pythonImports(code)` (as `imports`).
- Calls `pytestPlugins(lines, code)` (as `plugins`).
- **For each `module` in `plugins.modules`:**
  - Appends `{ module }` to `imports`.
- **For each `{ module, member }` in `imports`:**
  - Sets `dots` to `/^\.+/.exec(module)?.[0].length ?? 0`.
  - Calls `module.split(".").filter(Boolean)` (as `parts`).
  - Sets `bases` to `[path.resolve(dir, "../".repeat(dots - 1))]` when `dots`, otherwise `searchBases`.
  - **For each `base` in `bases`:**
    - Calls `resolvePythonModule(base, parts, resolve)` (as `hit`).
    - Sets `child` to `member && resolvePythonModule(base, [...parts, member], resolve)`.
    - **If** `hit` or `child`:
      - If `hit`, calls `found.add(hit)`.
      - If `child`, calls `found.add(child)`.
      - **For let len = 1; len < parts.length; len++:**
        - Calls `resolve(path.join(base, ...parts.slice(0, len), "__init__.py"))` (as `parent`).
        - If `parent`, calls `found.add(parent)`.
      - Exits the loop.
- Returns `external || plugins.dynamic || imports.some(({ binding }) => binding === "pytest_plugins")`.

*Source: [cache.ts:1274–1332](../../../../../packages/vibestack/src/qa/cache.ts#L1274-L1332)*

### `getSolidityRemappings(projectDir, memo)`

*Takes `projectDir` (`string`) and `memo` (`QaFingerprintMemo`); returns `readonly [string, string][]`.*

- Updates `memo.solidityRemappings ??= new Map()`.
- Calls `memo.solidityRemappings.get(projectDir)` (as `cached`).
- Returns `cached` if `cached` is present.
- Sets `entries` to `[]`.
- Sets `addLine` to `(raw: string) => { const trimmed = raw.trim(); if (!trimmed || trimmed.startsWith("…`.
- Calls `path.join(projectDir, "remappings.txt")` (as `remapFile`).
- **If** `fs.existsSync(remapFile)`:
  - **Tries the following:**
    - **For each `line` in `fs.readFileSync(remapFile, "utf8").split(/\r?\n/)`:**
      - Calls `addLine(line)`.
    **On failure:** handles it with ``.
- Calls `path.join(projectDir, "foundry.toml")` (as `foundryFile`).
- **If** `fs.existsSync(foundryFile)`:
  - **Tries the following:**
    - Calls `fs.readFileSync(foundryFile, "utf8")` (as `text`).
    - Calls `/\bremappings\s*=\s*\[([\s\S]*?)\]/.exec(text)` (as `m`).
    - **If** `m`:
      - **For each `s` in `m[1]!.matchAll(/["']([^"']+)["']/g)`:**
        - Calls `addLine(s[1]!)`.
    **On failure:** handles it with ``.
- Calls `entries.sort((a, b) => b[0].length - a[0].length)`.
- Saves `projectDir` in `memo.solidityRemappings`.
- Returns `entries`.

*Source: [cache.ts:1334–1371](../../../../../packages/vibestack/src/qa/cache.ts#L1334-L1371)*

### `extractSolidityImports(root, absFile, text, memo, found)`

*Takes `root` (`string`), `absFile` (`string`), `text` (`string`), `memo` (`QaFingerprintMemo`), and `found` (`Set<string>`).*

- Sets `foundryDir` to `findEnclosingManifestDir(root, absFile, "foundry.toml") ?? root`.
- Calls `getSolidityRemappings(foundryDir, memo)` (as `remappings`).
- Sets `solImportRe` to `/^\s*import\s+(?:[^;"']+\s+from\s+)?["']([^"']+)["']\s*;/gm`.
- **For each `match` in `text.matchAll(solImportRe)`:**
  - Calls `match[1]!.trim()` (as `spec`).
  - If `spec` is missing or false, skips to the next iteration.
  - **If** `spec` starts with `"./"` or `spec` starts with `"../"`:
    - Calls `resolveExactWithinRoot(root, path.resolve(path.dirname(absFile), spec), memo)` (as `hit`).
    - If `hit`, calls `found.add(hit)`.
    - Skips to the next iteration.
  - Sets `mapped` to `undefined`.
  - **For each `[prefix, target]` in `remappings`:**
    - **If** `spec` starts with `prefix`:
      - Updates `mapped = path.resolve(foundryDir, target + spec.slice(prefix.length))`.
      - Exits the loop.
  - Sets `candidate` to `mapped ?? path.resolve(foundryDir, spec)`.
  - Calls `resolveExactWithinRoot(root, candidate, memo)` (as `hit`).
  - If `hit`, calls `found.add(hit)`.

*Source: [cache.ts:1373–1403](../../../../../packages/vibestack/src/qa/cache.ts#L1373-L1403)*

### `gradleDirs(root, absFile, memo)`

*Takes `root` (`string`), `absFile` (`string`), and `memo` (`QaFingerprintMemo`); returns `{ moduleDir: any; projectDir: any; }`.*

- Sets `moduleDir` to `undefined`.
- Returns `{ moduleDir: root, projectDir: root }` if `!toRelWithinRoot(root, absFile)`.
- **For let dir = path.dirname(absFil…; ; dir = path.dirname(dir):**
  - Sets `has` to `(name: string) => isFileMemo(path.join(dir, name), memo) || isFileMemo(path.join(di…`.
  - If `moduleDir` is missing or false and `has("build.gradle")`, updates `moduleDir = dir`.
  - Returns `{ moduleDir: moduleDir ?? dir, projectDir: dir }` if `has("settings.gradle")` or `dir` is `root` or `path.dirname(dir)` is `dir`.

*Source: [cache.ts:1405–1413](../../../../../packages/vibestack/src/qa/cache.ts#L1405-L1413)*

### `targetSources(root, absFile, memo)`

*Takes `root` (`string`), `absFile` (`string`), and `memo` (`QaFingerprintMemo`); returns `readonly string[]`.*

Calls `absFile.endsWith(".swift")` (as `swift`), sets `targetDir` to `swift ? findEnclosingManifestDir(root, absFile, "Package.swift") ?? root : gradleDi…`, sets `pattern` to `"Sources/**/*.swift"` when `swift`, otherwise `"src/main/{java,kotlin}/**/*.{java,kt}"`, and returns the result of `moduleSources(root, targetDir, pattern, memo)`.

*Source: [cache.ts:1415–1422](../../../../../packages/vibestack/src/qa/cache.ts#L1415-L1422)*

### `moduleSources(root, targetDir, pattern, memo)`

*Takes `root` (`string`), `targetDir` (`string`), `pattern` (`string`), and `memo` (`QaFingerprintMemo`); returns `readonly string[]`.*

- Updates `memo.targetModuleFiles ??= new Map()`.
- Sets `key` to ``${targetDir}\0${pattern}``.
- Calls `memo.targetModuleFiles.get(key)` (as `cached`).
- Returns `cached` if `cached` is present.
- Sets `out` to `[]`.
- **For each `entry` in `fs.globSync(pattern, { cwd: targetDir, withFileTypes: true,…`:**
  - If `!entry.isFile()`, skips to the next iteration.
  - Calls `resolveExactWithinRoot(root, path.join(entry.parentPath, entry.name), memo)` (as `hit`).
  - If `hit`, appends `hit` to `out`.
- Calls `out.sort()`.
- Saves `key` in `memo.targetModuleFiles`.
- Returns `out`.

*Source: [cache.ts:1424–1443](../../../../../packages/vibestack/src/qa/cache.ts#L1424-L1443)*

### `extractDirectImports(root, absFile, text, memo?, aliases?)`

Extract direct local/workspace/module dependencies of a source or test file across all supported languages.

*Takes `root` (`string`), `absFile` (`string`), `text` (`string`), optional `memo` (`QaFingerprintMemo`), and optional `aliases` (`Map<string, string | null>`); returns `{ files: string[]; hasUnresolvedImport: boolean; }`.*

- Sets `resolvedRoot` to `memo?.root ?? fs.realpathSync(path.resolve(root))`.
- Sets `activeMemo` to `memo ?? createQaFingerprintMemo(undefined, resolvedRoot)`.
- Sets `found` to `new Set<string>()`.
- Sets `hasUnresolvedImport` to `false`.
- Calls `path.extname(absFile).toLowerCase()` (as `ext`).
- **If** `ext` is ".rs":
  - Calls `rustCodeLines(text).join("\n")` (as `code`).
  - Updates `hasUnresolvedImport = extractRustImports(resolvedRoot, absFile, code, text, activ…`.
  - **For each `include` in `rustIncludes(text, code)`:**
    - Calls `resolveRustInclude(resolvedRoot, absFile, include)` (as `asset`).
    - Sets `target` to `asset && resolveExactWithinRoot(resolvedRoot, asset, activeMemo)`.
    - If `target`, calls `found.add(target)`.
    - If `target` is missing or false or `include?.source` and `target` does not end with `".rs"`, updates `hasUnresolvedImport = true`.
- **Otherwise:**
  - **If** `ext` is ".py":
    - Updates `hasUnresolvedImport = extractPythonImports(resolvedRoot, absFile, text, activeMem…`.
  - **Otherwise:**
    - **If** `ext` is ".sol":
      - Calls `extractSolidityImports(resolvedRoot, absFile, text, activeMemo, found)`.
    - **Otherwise:**
      - **If** `TARGET_MODULE_FILE.test(absFile)`:
        - Calls `toRelWithinRoot(resolvedRoot, absFile)` (as `self`).
        - **For each `file` in `targetSources(resolvedRoot, absFile, activeMemo)`:**
          - If `file` is not `self`, calls `found.add(file)`.
      - **Otherwise:**
        - **For each `pattern` in `[FROM_IMPORT_RE, SIDE_EFFECT_IMPORT_RE, CALL_IMPORT_RE]`:**
          - Updates `pattern.lastIndex = 0`.
          - **For each `match` in `text.matchAll(pattern)`:**
            - Sets `spec` to `match[2]`.
            - **If** `spec` starts with `"./"` or `spec` starts with `"../"`:
              - Calls `resolveLocalImport(resolvedRoot, absFile, spec, activeMemo)` (as `target`).
              - Saves `spec` in `aliases`.
              - **If** `target`:
                - Calls `found.add(target)`.
              - **Otherwise:**
                - Updates `hasUnresolvedImport = true`.
            - **Otherwise:**
              - Sets `name` to `spec.split("?", 1)[0]`.
              - Calls `bareImportTargets(resolvedRoot, absFile, name, activeMemo)` (as `targets`).
              - Saves `name` in `aliases`.
              - **For each `target` in `targets`:**
                - Calls `found.add(target)`.
- Returns `{ files: [...found].sort(), hasUnresolvedImport }`.

*Source: [cache.ts:1446–1496](../../../../../packages/vibestack/src/qa/cache.ts#L1446-L1496)*

### `directImportsOf(root, file, memo)`

*Takes `root` (`string`), `file` (`string`), and `memo` (`QaFingerprintMemo`); returns `readonly string[]`.*

- Calls `memo.directImports.get(file)` (as `cached`).
- Returns `cached` if `cached` is present.
- If `TARGET_MODULE_FILE.test(file)`, returns the result of `targetSources(root, path.join(root, file), memo)`.
- **If** `!SCANNABLE_CODE_FILE.test(file)`:
  - Saves `file` in `memo.directImports`.
  - Returns `[]`.
- Calls `path.join(root, file)` (as `abs`).
- **If** `!isFileMemo(abs, memo)`:
  - Saves `file` in `memo.directImports`.
  - Returns `[]`.
- Calls `getWorkspaceMap(root, memo)` (as `{ sig: workspaceSig }`).
- Sets `disk` to `memo.disk`.
- **If** `disk`:
  - Calls `statStampMemo(abs, memo)` (as `stampInfo`).
  - Calls `ownGet(disk.index.files, file)` (as `existing`).
  - **If** `stampInfo` and `existing` and `existing.settled` and `existing.stamp` is `stampInfo.stamp` and `existing.workspaceSig` is `workspaceSig` and `existing.direc…`:
    - Saves `abs` in `memo.fileDigests`.
    - Saves `file` in `memo.directImports`.
    - Returns `existing.directImports`.
- Sets `buf` to `undefined`.
- **Tries the following:**
  - Updates `buf = fs.readFileSync(abs)`.
  **On failure:**
    - Saves `file` in `memo.directImports`.
    - Returns `[]`.
- Calls `createHash("sha256").update(buf).digest("hex")` (as `sha256`).
- Saves `abs` in `memo.fileDigests`.
- Calls `buf.toString("utf8")` (as `text`).
- Sets `aliases` to `new Map<string, string | null>()`.
- Calls `extractDirectImports(root, abs, text, memo, aliases)` — Extract direct local/workspace/module dependencies of a source or test file across all supported languages. (as `imports`).
- Sets `result` to `imports.files`.
- Sets `dynamic` to `file.endsWith(".rs") && (text.includes("env") || path.basename(file) === "build.rs"…`.
- Sets `hasUnresolvedImport` to `imports.hasUnresolvedImport || !!dynamic`.
- **If** `hasUnresolvedImport` and `file` ends with `".rs"` or `file` ends with `".py"`:
  - Sets `reason` to `file.endsWith(".py") ? "cannot safely track external Python imports or dynamic pyte…`.
  - Saves `file` in `(memo.unresolvedInput ??= new Map())`.
- Saves `file` in `memo.directImports`.
- **If** `disk`:
  - Calls `statStampMemo(abs, memo)` (as `stampInfo`).
  - **If** `stampInfo`:
    - Calls `ownGet(disk.index.files, file)` (as `existing`).
    - Sets `unchanged` to `existing && existing.stamp === stampInfo.stamp && existing.settled === stampInfo.se…`.
    - **If** `unchanged` is missing or false:
      - Sets `next` to `{ ...(existing && existing.stamp === stampInfo.stamp ? existing : {}), stamp: stamp…`.
      - If `hasUnresolvedImport` is missing or false, reads `delete next.hasUnresolvedImport`.
      - **If** `aliases.size`:
        - Updates `next.scriptAliases = [...aliases]`.
      - **Otherwise:**
        - Reads `delete next.scriptAliases`.
      - Updates `disk.index.files[file] = next`.
      - Updates `disk.dirty = true`.
- Returns `result`.

*Source: [cache.ts:1498–1594](../../../../../packages/vibestack/src/qa/cache.ts#L1498-L1594)*

### `collectImportClosure(root, seedFiles, maxDepth, memo)`

*Takes `root` (`string`), `seedFiles` (`readonly string[]`), `maxDepth` (`number`), and `memo` (`QaFingerprintMemo`); returns `ClosureResult`.*

- Calls `[...new Set(seedFiles.map((raw) => raw.replaceAll("\\", "/")))].sort()` (as `canonicalSeeds`).
- Sets `seedKey` to ``${maxDepth}\0${canonicalSeeds.join("\0")}``.
- Calls `memo.closures.get(seedKey)` (as `cached`).
- Returns `cached` if `cached` is present.
- Sets `epoch` to `(memo.visitEpoch ?? 0) + 1`.
- Updates `memo.visitEpoch = epoch`.
- Sets `ensureCapacity` to `(id: number) => { let marks = memo.visitMarks; if (!marks || marks.length <= id) { …`.
- Sets `queueIds` to `[]`.
- Sets `queueDepths` to `[]`.
- Sets `visitedIds` to `[]`.
- Sets `pkgIdxSet` to `new Set<number>()`.
- **For each `file` in `canonicalSeeds`:**
  - Calls `internFileId(root, file, memo)` (as `id`).
  - Calls `ensureCapacity(id)` (as `marks`).
  - **If** `marks[id]` is not `epoch`:
    - Updates `marks[id] = epoch`.
    - Appends `id` to `visitedIds`.
    - Appends `id` to `queueIds`.
    - Appends `0` to `queueDepths`.
    - Sets `pkgIdx` to `memo.idToPkgIdx[id]`.
    - If `pkgIdx` is at least `0`, calls `pkgIdxSet.add(pkgIdx)`.
- **For let i = 0; i < queueIds.length; i++:**
  - Sets `id` to `queueIds[i]`.
  - Sets `depth` to `queueDepths[i]`.
  - If `depth` is at least `maxDepth`, skips to the next iteration.
  - Calls `TARGET_MODULE_FILE.test(memo.idToFile[id])` (as `wholeModule`).
  - **For each `targetId` in `directImportIdsOf(root, id, memo)`:**
    - Calls `ensureCapacity(targetId)` (as `marks`).
    - **If** `marks[targetId]` is not `epoch`:
      - Updates `marks[targetId] = epoch`.
      - Appends `targetId` to `visitedIds`.
      - **If** `wholeModule` is missing or false:
        - Appends `targetId` to `queueIds`.
        - Appends `depth + 1` to `queueDepths`.
      - Sets `pkgIdx` to `memo.idToPkgIdx[targetId]`.
      - If `pkgIdx` is at least `0`, calls `pkgIdxSet.add(pkgIdx)`.
- Calls `visitedIds.sort((a, b) => { const fa = memo.idToFile[a]; const fb = memo.idToFile[b]; r…`.
- Sets `files` to `new Array<string>(visitedIds.length)`.
- Sets `chunks` to `new Array<string>(visitedIds.length)`.
- **For let i = 0; i < visitedIds.length; i++:**
  - Sets `id` to `visitedIds[i]`.
  - Updates `files[i] = memo.idToFile[id]`.
  - Updates `chunks[i] = digestLineForId(root, id, memo)`.
- Sets `entry` to `{ files, codeChunk: chunks.join(""), pkgIndices: [...pkgIdxSet], }`.
- Saves `seedKey` in `memo.closures`.
- Returns `entry`.

*Source: [cache.ts:1602–1684](../../../../../packages/vibestack/src/qa/cache.ts#L1602-L1684)*

### `collectEmulatorFilesWithChunk(root, manifestRelPath, memo)`

*Takes `root` (`string`), `manifestRelPath` (`string`), and `memo` (`QaFingerprintMemo`); returns `{ files: readonly string[]; chunk: string; }`.*

- Calls `manifestRelPath.replaceAll("\\", "/").trim()` (as `normalized`).
- Calls `memo.emulators.get(normalized)` (as `cached`).
- Returns `cached` if `cached` is present.
- Calls `path.resolve(root, normalized)` (as `absManifest`).
- Sets `manifestRel` to `undefined` when `path.isAbsolute(normalized)` or `path.win32.isAbsolute(normalized)`, otherwise `toRe…`.
- **If** `manifestRel` is missing or false or `!isFileMemo(absManifest, memo)`:
  - Sets `empty` to `{ files: [] as readonly string[], chunk: "" }`.
  - Saves `normalized` in `memo.emulators`.
  - Returns `empty`.
- Calls `realPathMemo(absManifest, memo)` (as `realManifest`).
- **If** `realManifest` is missing or false or `!toRelWithinRoot(root, realManifest)`:
  - Sets `empty` to `{ files: [] as readonly string[], chunk: "" }`.
  - Saves `normalized` in `memo.emulators`.
  - Returns `empty`.
- Sets `files` to `new Set<string>([manifestRel])`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(absManifest, "utf8"))` (as `raw`).
  - Sets `entries` to `raw && typeof raw === "object" && Array.isArray((raw as { entries?: unknown }).entr…`.
  - **For each `entry` in `entries`:**
    - If `entry` is missing or false or `entry` is not an object, skips to the next iteration.
    - Sets `list` to `(entry as { files?: unknown }).files`.
    - If `!Array.isArray(list)`, skips to the next iteration.
    - **For each `file` in `list`:**
      - If `file` is not a string or `!file.trim()`, skips to the next iteration.
      - Calls `file.replaceAll("\\", "/").trim()` (as `clean`).
      - If `path.isAbsolute(clean)` or `path.win32.isAbsolute(clean)`, skips to the next iteration.
      - Calls `path.resolve(root, clean)` (as `absFile`).
      - Calls `toRelWithinRoot(root, absFile)` (as `relFile`).
      - If `relFile` is missing or false, skips to the next iteration.
      - **If** `isFileMemo(absFile, memo)`:
        - Calls `realPathMemo(absFile, memo)` (as `realFile`).
        - If `realFile` is missing or false or `!toRelWithinRoot(root, realFile)`, skips to the next iteration.
      - Calls `files.add(relFile)`.
  **On failure:** handles it with ``.
- Calls `[...files].sort()` (as `sorted`).
- Sets `chunk` to `""`.
- **For each `file` in `sorted`:**
  - Updates `chunk += `\0EMULATOR\0${file}\0${fileDigestMemo(root, path.join(root…`.
- Sets `computed` to `{ files: sorted, chunk }`.
- Saves `normalized` in `memo.emulators`.
- Returns `computed`.

*Source: [cache.ts:1686–1747](../../../../../packages/vibestack/src/qa/cache.ts#L1686-L1747)*

### `computeSpecSectionHash(story, ownerSpec, specs, memo)`

*Takes `story` (`Pick<QaStory, "id" | "spec" | "title" | "prose" | "rules">`), `ownerSpec` (`Spec | undefined`), `specs` (`readonly Spec[]`), and `memo` (`QaFingerprintMemo`); returns `string`.*

- Calls `memo.specSectionHashes.get(story.id)` (as `cached`).
- Returns `cached` if `cached` is present.
- Calls `createHash("sha256")` (as `hash`).
- Calls `hash.update(JSON.stringify(["vibestack-qa-v1", QA_SCHEMA_VERSION, story.id, story.spec,…`.
- Calls `hash.update("\0PROSE\0")`.
- Calls `hash.update(story.prose.replace(/\r\n/g, "\n").trim())`.
- Calls `[...story.rules].sort((a, b) => a.key.localeCompare(b.key))` (as `sortedRules`).
- **For each `rule` in `sortedRules`:**
  - Calls `hash.update("\0RULE\0")`.
  - Calls `hash.update(JSON.stringify([rule.key, rule.prose.replace(/\r\n/g, "\n").trim(), rule.co…`.
- **If** `ownerSpec` and `sortedRules.length`:
  - Calls `memo.ownerRulesBySpec.get(story.spec)` (as `ownerRulesByKey`).
  - **If** `ownerRulesByKey` is missing or false:
    - Updates `ownerRulesByKey = new Map(ownerSpec.rules.map((r) => [r.key, r]))`.
    - Saves `story.spec` in `memo.ownerRulesBySpec`.
  - Sets `depMap` to `new Map<string, string>()`.
  - **For each `rule` in `sortedRules`:**
    - Sets `canonicalRule` to `ownerRulesByKey.get(rule.key) ?? rule`.
    - **For each `dep` in `dependencies(ownerSpec, canonicalRule, specs)`:**
      - Sets `key` to ``${dep.spec.file}\0${dep.rule.key}``.
      - If `depMap` does not contain `key`, saves `key` in `depMap`.
  - **For each `[depKey, depCode]` in `[...depMap.entries()].sort(([a], [b]) => a.localeCompare(b))`:**
    - Calls `hash.update("\0RULE_DEP\0")`.
    - Calls `hash.update(JSON.stringify([depKey, depCode]))`.
- Calls `hash.digest("hex")` (as `digest`).
- Saves `story.id` in `memo.specSectionHashes`.
- Returns `digest`.

*Source: [cache.ts:1749–1792](../../../../../packages/vibestack/src/qa/cache.ts#L1749-L1792)*

### `scriptConfigInputs(root, files, memo)`

*Takes `root` (`string`), `files` (`readonly string[]`), and `memo` (`QaFingerprintMemo`); returns `string[]`.*

- Updates `memo.scriptConfigurations ??= new Map()`.
- Sets `dirs` to `new Set<string>()`.
- **For each `file` in `files`:**
  - If `!/\.(?:[cm]?[jt]sx?|vibex?)$/.test(file)`, skips to the next iteration.
  - Calls `toPosix(file).split("/")` (as `parts`).
  - **For parts.pop():**
    - Calls `parts.join("/")` (as `dir`).
    - If `dirs` already contains `dir`, exits the loop.
    - Calls `dirs.add(dir)`.
- Sets `inputs` to `new Set<string>()`.
- **For each `dir` in `dirs`:**
  - Calls `memo.scriptConfigurations.get(dir)` (as `cached`).
  - **If** `cached`:
    - **For each `file` in `cached`:**
      - Calls `inputs.add(file)`.
    - Skips to the next iteration.
  - Sets `found` to `new Set<string>()`.
  - Sets `include` to `(absolute: string) => { const file = resolveExactWithinRoot(root, absolute, memo); …`.
  - **For each `name` in `[...VITEST_CONFIG_NAMES, "tsconfig.json", "tsconfig.base.js…`:**
    - Calls `include(path.join(root, dir, name))`.
  - Calls `path.join(root, dir, "public")` (as `publicDir`).
  - Sets `responses` to `fs.lstatSync(publicDir, { throwIfNoEntry: false })?.isDirectory() ? filesUnder(publ…`.
  - **For each `name` in `["index.html", "tokens.json", "public/_headers", "public/_r…`:**
    - Calls `resolveExactWithinRoot(root, path.join(root, dir, name), memo)` (as `file`).
    - If `file`, calls `found.add(file)`.
  - Saves `dir` in `memo.scriptConfigurations`.
  - **For each `file` in `found`:**
    - Calls `inputs.add(file)`.
- Returns `[...inputs]`.

*Source: [cache.ts:1794–1877](../../../../../packages/vibestack/src/qa/cache.ts#L1794-L1877)*

### `collectStoryConfigAndLock(root, story, pkgIndices, closureFiles, memo)`

*Takes `root` (`string`), `story` (`QaStory`), `pkgIndices` (`readonly number[]`), `closureFiles` (`readonly string[]`), and `memo` (`QaFingerprintMemo`); returns `{ configFiles: string[]; configChunk: string; lockDigest: string; configIssue?: string; }`.*

- Sets `dirs` to `new Set<string>([""])`.
- If `story.owner`, calls `dirs.add(`${story.owner}/`)`.
- If `memo.workspaceList` is missing or false, calls `getWorkspaceMap(root, memo)`.
- Sets `wsList` to `memo.workspaceList ?? []`.
- Sets `workspaceDirs` to `new Set<string>([root])`.
- If `story.owner`, calls `workspaceDirs.add(path.join(root, story.owner))`.
- Updates `memo.codeDirs ??= discoverCodeDirs(root)`.
- **For each `file` in `[...story.srcFiles, ...story.testFiles, ...story.qaFiles, .…`:**
  - Calls `longestCodeDirPrefix(file, memo.codeDirs)` (as `prefix`).
  - If `prefix`, calls `dirs.add(prefix)`.
  - **If** `/\.(?:kt|java)$/.test(file)`:
    - Calls `gradleDirs(root, path.join(root, file), memo)` (as `{ projectDir, moduleDir }`).
    - **For each `dir` in `[projectDir, moduleDir]`:**
      - If `dir` is not `root`, calls `dirs.add(toPosix(path.relative(root, dir)) + "/")`.
- **For each `idx` in `pkgIndices`:**
  - Sets `pkg` to `wsList[idx]`.
  - If `pkg` is missing or false, skips to the next iteration.
  - Calls `dirs.add(`${pkg.relDir}/`)`.
  - Calls `workspaceDirs.add(pkg.absDir)`.
- Calls `story.testFiles.some((file) => file.endsWith(".rs"))` (as `rust`).
- **If** `rust`:
  - **For each `file` in `closureFiles`:**
    - If `file` ends with `"/Cargo.toml"`, calls `dirs.add(path.posix.dirname(file) + "/")`.
- Calls `story.testFiles.some((file) => file.endsWith(".py"))` (as `python`).
- Calls `story.testFiles.some((file) => /\.(?:[cm]?[jt]sx?|vibex?)$/.test(file))` (as `node`).
- Calls `story.testFiles.some((file) => /\.(?:kt|java)$/.test(file))` (as `jvm`).
- Sets `gradleTests` to `new Map<string, NonNullable<ReturnType<typeof gradleTarget>>>()`.
- **If** `jvm`:
  - **For each `file` in `story.testFiles`:**
    - Calls `gradleTarget(root, file)` (as `target`).
    - If `target`, saves `target.moduleDir` in `gradleTests`.
- Sets `testOwners` to `new Set<string>()`.
- Sets `environments` to `new Map<string, string>()`.
- **If** `node`:
  - Sets `inputs` to `memo.workspaceTestFiles ??= new Map()`.
  - **For each `file` in `story.testFiles`:**
    - If `!/\.(?:[cm]?[jt]sx?|vibex?)$/.test(file)`, skips to the next iteration.
    - Sets `owner` to `findEnclosingManifestDir(root, path.join(root, file), "package.json") ?? root`.
    - If `inputs` does not contain `owner`, saves `owner` in `inputs`.
    - Calls `inputs.get(owner)` (as `files`).
    - Calls `testEnvDigest(owner, root)` (as `env`).
    - **If** `files` is missing or false or `env` is missing:
      - Saves `file` in `(memo.unresolvedInput ??= new Map())`.
    - **Otherwise:**
      - If `files.length`, calls `testOwners.add(owner)`.
      - If `env`, saves `toPosix(path.relative(root, owner))` in `environments`.
- Sets `testEnv` to `environments.size ? JSON.stringify([...environments].sort(([a], [b]) => a.localeCom…`.
- Calls `JSON.stringify([rust, python, node, jvm, [...gradleTests], [...dirs].sort(), [...testOw…` (as `dirsKey`).
- Calls `memo.configChunks.get(dirsKey)` (as `configInfo`).
- **If** `configInfo` is missing or false:
  - Sets `configSet` to `new Set<string>()`.
  - **For each `owner` in `testOwners`:**
    - **For each `file` in `memo.workspaceTestFiles?.get(owner) ?? []`:**
      - Calls `configSet.add(file)`.
  - Sets `parts` to `[]`.
  - If `node`, appends `"\0NODE\0" + nodeTestEnvironment() + testEnv` to `parts`.
  - If `jvm`, appends `"\0GRADLE-v2\0"` to `parts`.
  - Sets `gradleProjects` to `new Set<string>()`.
  - Sets `configIssue` to `undefined`.
  - **For each `{ dir, moduleDir, task, catal…` in `gradleTests.values()`:**
    - Calls `gradleProjects.add(dir)`.
    - Calls `gradleProjects.add(moduleDir)`.
    - If `unresolvedAlias`, updates `configIssue ??= "cannot resolve Gradle plugin alias in " + (toPosix(path.re…`.
    - **For each `input` in `[catalog, path.join(dir, "gradle.properties"), path.join(mo…`:**
      - If `!isFileMemo(input, memo)`, skips to the next iteration.
      - Calls `resolveExactWithinRoot(root, input, memo)` (as `file`).
      - **If** `file`:
        - Calls `configSet.add(file)`.
      - **Otherwise:**
        - Updates `configIssue ??= "cannot safely track external Gradle input " + path.basenam…`.
    - Sets `sets` to `"{test,debug,testDebug}"` when `task` ends with `":testDebugUnitTest"`, otherwise `"test"`.
    - **For each `file` in `moduleSources(root, moduleDir, `src/${sets}/{java,kotlin}/*…`:**
      - Calls `configSet.add(file)`.
  - If `python`, appends `"\0PYTEST-v3\0" + targetEnvironment("python")` to `parts`.
  - **If** `rust`:
    - Appends `"\0CARGO-v2\0" + targetEnvironment("rust")` to `parts`.
    - Sets `settings` to `new Set([...dirs].flatMap((dir) => rustSettingsFiles(path.join(root, dir), true)))`.
    - **For each `file` in `settings`:**
      - Calls `toRelWithinRoot(root, file)` (as `rel`).
      - **If** `rel`:
        - Calls `configSet.add(rel)`.
      - **Otherwise:**
        - Updates `configIssue ??= untrackedRustInput(root, file)`.
        - Appends ``\0RUST\0${path.basename(file)}\0${fileDigestIfExists(file)…` to `parts`.
  - **For each `dir` in `dirs`:**
    - **For each `name` in `STORY_CONFIG_FILES`:**
      - Sets `rel` to ``${dir}${name}``.
      - If `isFileMemo(path.join(root, rel), memo)`, calls `configSet.add(rel)`.
  - Calls `[...configSet].sort()` (as `configFiles`).
  - **For each `file` in `configFiles`:**
    - If `rust`, updates `configIssue ??= untrackedRustInput(root, path.join(root, file))`.
    - **If** `gradleProjects.size` and `/(?:^|\/)build\.gradle(?:\.kts)?$/.test(file)` and `gradleProjects.has(path.dirname(path.join(root, file)))`:
      - Calls `jvmSource(fs.readFileSync(path.join(root, file), "utf8"))` (as `{ code }`).
      - If `/\b(?:sourceSets|srcDirs?|setSrcDirs)\b/.test(code)`, updates `configIssue ??= "cannot safely track custom source sets in " + file`.
    - Appends ``\0CONFIG\0${file}\0${fileDigestMemo(root, path.join(root, …` to `parts`.
  - Calls `parts.join("")` (as `configChunk`).
  - Updates `configInfo = { configFiles, configChunk, configIssue }`.
  - Saves `dirsKey` in `memo.configChunks`.
- If `memo.lockFile` is missing, updates `memo.lockFile = packageManager(root).lock ?? null`.
- Sets `lockDigest` to `""`.
- **If** `memo.lockFile`:
  - Calls `[...workspaceDirs].sort()` (as `sortedDirs`).
  - Calls `sortedDirs.join("\0")` (as `key`).
  - Calls `memo.lockSlices.get(key)` (as `cached`).
  - **If** `cached` is present:
    - Updates `lockDigest = cached`.
  - **Otherwise:**
    - Tries to updates `lockDigest = lockSliceDigest(memo.lockFile, sortedDirs)`; if that fails, updates `lockDigest = fileDigestMemo(root, memo.lockFile, memo)`.
    - Saves `key` in `memo.lockSlices`.
- Sets `polyglotLockFiles` to `[]`.
- **For each `dir` in `[...dirs].sort()`:**
  - **For each `name` in `POLYGLOT_LOCK_FILES`:**
    - Sets `rel` to ``${dir}${name}``.
    - If `isFileMemo(path.join(root, rel), memo)`, appends `rel` to `polyglotLockFiles`.
- **If** `polyglotLockFiles` is non-empty:
  - Calls `createHash("sha256")` (as `lockHash`).
  - If `lockDigest`, calls `lockHash.update(`node:${lockDigest}\0`)`.
  - **For each `rel` in `polyglotLockFiles.sort()`:**
    - Calls `lockHash.update(`poly:${rel}\0${fileDigestMemo(root, path.join(root, rel), memo)}\0`)`.
  - Updates `lockDigest = lockHash.digest("hex")`.
- Returns `{ configFiles: polyglotLockFiles.length > 0 ? [...new Set([...configInfo.configFiles, ...…`.

*Source: [cache.ts:1879–2044](../../../../../packages/vibestack/src/qa/cache.ts#L1879-L2044)*

### `computeStoryFingerprint(root, story, options?)`

Compute a content-addressed SHA-256 fingerprint for a single story over: - QA schema version, - Story prose, rules under the story, rule dependencies in shared domain/imported specs, and imported spec files, - Citing `src/`, `test/`, and `qa/` files plus their local & workspace imports, - Owning `package.json`, `tsconfig.json`, `vitest.config.*`, and lockfile slice digest, - `emulators/manifest.json` and its referenced emulator files (if present).

*Takes `root` (`string`), `story` (`QaStory`), and optional `options` (`StoryFingerprintOptions`); returns `StoryFingerprintResult`.*

- Sets `resolvedRoot` to `options.memo?.root ?? fs.realpathSync(path.resolve(root))`.
- Sets `maxDepth` to `options.maxImportDepth ?? Number.MAX_SAFE_INTEGER`.
- Sets `manifestPath` to `options.emulatorManifest ?? DEFAULT_EMULATOR_MANIFEST`.
- Calls `options.memo?.specSectionHashes.get(story.id)` (as `precomputedSpecHash`).
- Sets `specs` to `(options.specs ?? options.memo?.specs ?? [])` when `precomputedSpecHash` is present, otherwise `…`.
- Sets `memo` to `options.memo ?? createQaFingerprintMemo(specs, resolvedRoot)`.
- **If** `precomputedSpecHash` is missing and `memo.specsByFile.size` is `0` and `specs` is non-empty:
  - **For each `spec` in `specs`:**
    - Saves `spec.file` in `memo.specsByFile`.
- Calls `memo.specsByFile.get(story.spec)` (as `ownerSpec`).
- Sets `specSectionHash` to `precomputedSpecHash ?? computeSpecSectionHash(story, ownerSpec, specs, memo)`.
- Calls `collectEmulatorFilesWithChunk(resolvedRoot, manifestPath, memo)` (as `emulatorData`).
- Sets `seedFiles` to `[...story.srcFiles, ...story.testFiles, ...story.qaFiles, ...story.prototypeFiles, …`.
- Appends `...scriptConfigInputs(resolvedRoot, seedFiles, memo)` to `seedFiles`.
- Sets `pytestIssue` to `undefined`.
- **For each `file` in `story.testFiles`:**
  - **If** `file` ends with `".rs"`:
    - Calls `rustTestModule(path.join(resolvedRoot, file))` (as `module`).
    - **If** `module`:
      - **For each `entry` in `module.entries`:**
        - Appends `toPosix(path.relative(resolvedRoot, entry))` to `seedFiles`.
  - If `file` does not end with `".py"`, skips to the next iteration.
  - If `process.env.PYTEST_PLUGINS` or `volatilePytestOptions(process.env.PYTEST_ADDOPTS ?? "")`, updates `pytestIssue = "cannot safely track pytest options from PYTEST_ADDOPTS or …`.
  - Calls `file.split("/")` (as `parts`).
  - **For parts.pop():**
    - **For each `config` in `[...PYTEST_CONFIG_FILES, "__init__.py", "conftest.py"]`:**
      - Calls `[...parts, config].join("/")` (as `rel`).
      - Calls `path.join(resolvedRoot, rel)` (as `abs`).
      - If `!isFileMemo(abs, memo)`, skips to the next iteration.
      - **If** `!resolveExactWithinRoot(resolvedRoot, abs, memo)`:
        - Updates `pytestIssue ??= "cannot safely track external pytest input " + rel + ". Rer…`.
        - Skips to the next iteration.
      - Appends `rel` to `seedFiles`.
      - If `pytestIssue` is missing or false and `PYTEST_CONFIG_FILES` already contains `config` and `volatilePytestOptions(pytestSettings(abs, memo)?.addopts ?? "")`, updates `pytestIssue = "cannot safely track pytest addopts in " + rel + ". Rerun t…`.
- Calls `[...new Set(seedFiles.map((raw) => raw.replaceAll("\\", "/")))].sort()` (as `canonicalSeeds`).
- Calls `JSON.stringify([canonicalSeeds, story.journeyFiles])` (as `seedKey`).
- Sets `importedSpecParts` to `[]`.
- **For each `importedSpec` in `story.importedSpecs`:**
  - Calls `located(resolvedRoot, importedSpec)` (as `abs`).
  - Appends ``\0IMPORT_SPEC\0${importedSpec}\0${fileDigestMemo(resolvedR…` to `importedSpecParts`.
- Calls `importedSpecParts.join("")` (as `importedSpecsChunk`).
- Sets `buildTrackedFiles` to `( closureFiles: readonly string[], configFiles: readonly string[], emulatorFiles: r…`.
- Calls `collectImportClosure(resolvedRoot, canonicalSeeds, maxDepth, memo)` (as `closure`).
- Calls `collectStoryConfigAndLock( resolvedRoot, story, closure.pkgIndices, closure.files, memo…` (as `{ configFiles, configChunk, lockDigest,…`).
- Calls `createHash("sha256")` (as `hash`).
- Calls `hash.update("vibestack-qa-fp-v7\0")`.
- Calls `hash.update(specSectionHash)`.
- Calls `hash.update(seedKey)`.
- If `importedSpecsChunk`, calls `hash.update(importedSpecsChunk)`.
- If `closure.codeChunk`, calls `hash.update(closure.codeChunk)`.
- If `configChunk`, calls `hash.update(configChunk)`.
- If `lockDigest`, calls `hash.update(`\0LOCK\0${lockDigest}`)`.
- If `emulatorData.chunk`, calls `hash.update(emulatorData.chunk)`.
- Calls `hash.digest("hex")` (as `fingerprint`).
- Sets `closureFiles` to `[...closure.files]`.
- Sets `emulatorFiles` to `[...emulatorData.files]`.
- Calls `buildTrackedFiles(closureFiles, configFiles, emulatorFiles)` (as `trackedFiles`).
- Sets `unresolved` to `memo.unresolvedInput && closureFiles.find((file) => memo.unresolvedInput!.has(file))`.
- Sets `unresolvedInput` to `memo.unresolvedInput!.get(unresolved)` when `unresolved`, otherwise `configIssue ?? pytestIssue`.
- Returns `{ fingerprint, closureFiles, emulatorFiles, trackedFiles, ...(unresolvedInput ? { unresol…`.

*Source: [cache.ts:2054–2180](../../../../../packages/vibestack/src/qa/cache.ts#L2054-L2180)*

### `collectSpecConfigStamps(root, specDir, memo)`

*Takes `root` (`string`), `specDir` (`string`), and `memo` (`QaFingerprintMemo`); returns `Record<string, string>`.*

- Sets `out` to `{}`.
- Sets `recordStamp` to `(rel: string) => { const info = statStampMemo(path.join(root, rel), memo); out[rel]…`.
- Calls `recordStamp("package.json")`.
- Calls `recordStamp("vibestack.json")`.
- **For each `ownerDir` in `Object.values(loadConfig(root).spec.owners)`:**
  - **For each `manifestName` in `OWNER_MANIFEST_FILES`:**
    - Calls `recordStamp(`${ownerDir}/${manifestName}`)`.
  - Updates `out[`${ownerDir}/${specDir}`] = fs.existsSync(path.join(root, ownerDir, specDir)) ? "1" : "…`.
- Calls `path.join(root, specDir)` (as `specRoot`).
- **If** `fs.existsSync(specRoot)`:
  - **Tries the following:**
    - **For each `entry` in `fs.readdirSync(specRoot, { withFileTypes: true })`:**
      - If `!entry.isDirectory()`, skips to the next iteration.
      - **For each `base` in `[`apps/${entry.name}`, `packages/${entry.name}`]`:**
        - Calls `recordStamp(`${base}/package.json`)`.
        - Updates `out[`${base}/${specDir}`] = fs.existsSync(path.join(root, base, specDir)) ? "1" : "0"`.
    **On failure:** handles it with ``.
- Returns `out`.

*Source: [cache.ts:2182–2209](../../../../../packages/vibestack/src/qa/cache.ts#L2182-L2209)*

### `loadSpecStoriesCached(root, memo)`

*Takes `root` (`string`) and `memo` (`QaFingerprintMemo`); returns `{ baseStories: QaStorySpecBase[]; specs?: readonly Spec[]; }`.*

- Sets `specDir` to `loadConfig(root).spec.dir`.
- Calls `specFiles(root).sort()` (as `projectSpecs`).
- Returns `{ baseStories: [], specs: [] }` if `projectSpecs.length` is missing or false.
- Calls `collectSpecConfigStamps(root, specDir, memo)` (as `configStamps`).
- Sets `disk` to `memo.disk`.
- Sets `cached` to `disk?.index.specIndex`.
- **If** `cached` and `cached.specDir` is `specDir` and `cached.stories.every((story) => Array.isArray(story.citationHeadings))`:
  - Calls `Object.keys(configStamps).sort()` (as `configKeys`).
  - Calls `Object.keys(cached.configStamps).sort()` (as `cachedConfigKeys`).
  - Sets `configMatch` to `configKeys.length === cachedConfigKeys.length && configKeys.every((k, idx) => k ===…`.
  - Calls `Object.keys(cached.specStamps).filter((f) => !isStd(f)).sort()` (as `cachedProjectSpecs`).
  - Sets `specListMatch` to `projectSpecs.length === cachedProjectSpecs.length && projectSpecs.every((f, idx) =>…`.
  - **If** `configMatch` and `specListMatch`:
    - Sets `allStampsValid` to `true`.
    - **For each `[specFile, expectedStamp]` in `Object.entries(cached.specStamps)`:**
      - Calls `statStampMemo(located(root, specFile), memo)` (as `info`).
      - **If** `info` is missing or false or `info.settled` is missing or false or `info.stamp` is not `expectedStamp`:
        - Updates `allStampsValid = false`.
        - Exits the loop.
    - **If** `allStampsValid`:
      - Sets `baseStories` to `[]`.
      - **For each `item` in `cached.stories`:**
        - Saves `item.id` in `memo.specSectionHashes`.
        - Sets `{ specSectionHash: _hash, ...base }` to `item`.
        - Appends `base` to `baseStories`.
      - Returns `{ baseStories }`.
- Calls `readSpecs(root)` (as `specs`).
- **For each `spec` in `specs`:**
  - Saves `spec.file` in `memo.specsByFile`.
- Calls `extractStoriesFromSpecs(root, specs)` (as `baseStories`).
- Calls `baseStories.map((story) => ({ ...story, specSectionHash: computeSpecSectionHash(story, …` (as `cachedStories`).
- **If** `disk`:
  - Sets `specStamps` to `{}`.
  - **For each `spec` in `specs`:**
    - Calls `statStampMemo(located(root, spec.file), memo)` (as `info`).
    - Updates `specStamps[spec.file] = info?.settled ? info.stamp : info ? `unsettled:${info.stamp…`.
  - **If** `Object.keys(specStamps).length` exceeds `0`:
    - Updates `disk.index.specIndex = { specDir, configStamps, specStamps, stories: cachedStories…`.
    - Updates `disk.dirty = true`.
- Returns `{ baseStories, specs }`.

*Source: [cache.ts:2211–2285](../../../../../packages/vibestack/src/qa/cache.ts#L2211-L2285)*

### `scanCitationsCached(root, dirs, memo)`

*Takes `root` (`string`), `dirs` (`readonly string[]`), and `memo` (`QaFingerprintMemo`); returns `Citation[]`.*

- Sets `specDir` to `loadConfig(root).spec.dir`.
- Sets `citationsSpecDir` to `"links-v5:" + specDir`.
- Sets `disk` to `memo.disk`.
- Sets `rows` to `[]`.
- **For each `dir` in `dirs`:**
  - Calls `path.join(root, dir)` (as `absDir`).
  - If `!fs.existsSync(absDir)`, skips to the next iteration.
  - **For each `file` in `packageCode(absDir)`:**
    - Sets `rel` to ``${dir}${file}``.
    - Calls `path.join(absDir, file)` (as `abs`).
    - Calls `statStampMemo(abs, memo)` (as `stampInfo`).
    - If `stampInfo` is missing or false, skips to the next iteration.
    - Sets `existing` to `ownGet(disk.index.files, rel)` when `disk`, otherwise `undefined`.
    - **If** `existing` and `existing.settled` and `existing.stamp` is `stampInfo.stamp` and `existing.citationsSpecDir` is `citationsSpecDir` and `existing.citations …`:
      - Saves `abs` in `memo.fileDigests`.
      - **For each `item` in `existing.citations`:**
        - Appends `item` to `rows`.
      - Skips to the next iteration.
    - Sets `buf` to `undefined`.
    - Tries to updates `buf = fs.readFileSync(abs)`; if that fails, skips to the next iteration.
    - Calls `createHash("sha256").update(buf).digest("hex")` (as `sha256`).
    - Saves `abs` in `memo.fileDigests`.
    - Calls `fileCitations(rel, buf.toString("utf8"), specDir)` (as `items`).
    - **For each `item` in `items`:**
      - Appends `item` to `rows`.
    - **If** `disk`:
      - Sets `next` to `{ ...(existing && existing.stamp === stampInfo.stamp ? existing : {}), stamp: stamp…`.
      - Updates `disk.index.files[rel] = next`.
      - Updates `disk.dirty = true`.
- Returns `rows`.

*Source: [cache.ts:2287–2342](../../../../../packages/vibestack/src/qa/cache.ts#L2287-L2342)*

### `receiptsPath(root)`

*Takes `root` (`string`); returns `string`.*

Returns the result of `path.join(path.resolve(root), QA_RECEIPTS_FILE)`.

*Source: [cache.ts:2344–2346](../../../../../packages/vibestack/src/qa/cache.ts#L2344-L2346)*

### `withReceiptsLock(root, fn)`

*Takes `root` (`string`) and `fn` (`() => T`); returns `T`.*

- Calls `path.dirname(receiptsPath(root))` (as `dir`).
- Calls `path.join(dir, "receipts.lock")` (as `lockFile`).
- Sets `deadline` to `performance.now() + RECEIPTS_LOCK_TIMEOUT_MS`.
- Sets `delay` to `10`.
- **For ; ; :**
  - Calls `fs.mkdirSync(dir, { recursive: true })`.
  - Sets `held` to `undefined`.
  - Tries to updates `held = tryLock(lockFile)`; if that fails, throws `error` if `!(error instanceof Error && "code" in error && error.code === "ENOENT")`.
  - **If** `held` is a function:
    - **Runs with guaranteed cleanup:**
      - Returns the result of `fn()`.
      **Always afterwards:** calls `held()`.
  - Sets `remaining` to `deadline - performance.now()`.
  - Throws `Error` if `remaining` is at most `0`.
  - Calls `Atomics.wait(LOCK_SLEEP_BUF, 0, 0, Math.min(remaining, delay))`.
  - Updates `delay = Math.min(200, delay * 2)`.

*Source: [cache.ts:2351–2376](../../../../../packages/vibestack/src/qa/cache.ts#L2351-L2376)*

### `emptyStore(defaultBranch)`

*Takes `defaultBranch` (`string`); returns `QaReceiptStore`.*

Returns `{ version: QA_SCHEMA_VERSION, defaultBranch, branches: nullProtoRecord<Record<string, QaR…`.

*Source: [cache.ts:2378–2384](../../../../../packages/vibestack/src/qa/cache.ts#L2378-L2384)*

### `readQaReceipts(root)`

Read `.cache/qa/receipts.json`, returning an empty versioned store if absent or invalid.

*Takes `root` (`string`); returns `QaReceiptStore`.*

- Calls `receiptData(root)` (as `raw`).
- Calls `emptyStore(raw.defaultBranch)` (as `store`).
- **For each `[branch, entries]` in `Object.entries(raw.branches)`:**
  - If `entries` is missing or false, skips to the next iteration.
  - Calls `nullProtoRecord<QaReceipt>()` (as `valid`).
  - **For each `[id, value]` in `Object.entries(entries)`:**
    - If `validReceipt(value, branch, id)`, updates `valid[id] = value`.
  - Updates `store.branches[branch] = valid`.
- Returns `store`.

*Source: [cache.ts:2387–2399](../../../../../packages/vibestack/src/qa/cache.ts#L2387-L2399)*

### `validReceipt(value, branch, id)`

*Takes `value`, `branch` (`string`), and `id` (`string`); returns `boolean`.*

Returns `false` if `value` is missing or false or `value` is not an object or `Array.isArray(value)`, sets `r` to `value`, and returns `r.branch === branch && r.storyId === id && (r.status === "pass" || r.status === "fail") &…`.

*Source: [cache.ts:2401–2412](../../../../../packages/vibestack/src/qa/cache.ts#L2401-L2412)*

### `receiptData(root)`

*Takes `root` (`string`); returns `Omit<QaReceiptStore, "branches"> & { branches: Record<string, Record<string, unknown> | null>; }`.*

- Calls `getDefaultBranch(root)` — Detect the repository's default branch (`origin/HEAD`, `main`, `develop`, or `master`), falling back to `"main"`. (as `defaultBranch`).
- Calls `receiptsPath(root)` (as `file`).
- If `!fs.existsSync(file)`, returns the result of `emptyStore(defaultBranch)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(file, "utf8"))` (as `parsed`).
  - If `parsed?.version` is not `QA_SCHEMA_VERSION` or `parsed.branches` is missing or false or `parsed.branches` is not an object or `Array.isArray(parsed.branches)`, returns the result of `emptyStore(defaultBranch)`.
  - Calls `nullProtoRecord<Record<string, unknown> | null>()` (as `branches`).
  - **For each `[name, entries]` in `Object.entries(parsed.branches)`:**
    - Updates `branches[name] = entries && typeof entries === "object" && !Array.isArray(en…`.
  - Returns `{ version: QA_SCHEMA_VERSION, defaultBranch, branches }`.
  **On failure:**
    - Returns the result of `emptyStore(defaultBranch)`.

*Source: [cache.ts:2414–2431](../../../../../packages/vibestack/src/qa/cache.ts#L2414-L2431)*

### `qaEvidence(root, branch?)`

*Takes `root` (`string`) and optional `branch` (`string`); returns `{ assess: (story: QaStory, fingerprint: string, changed?: string[], unresolvedInput?: string) => Pick<QaPlanEntry, "status" | "reason" | "receipt">; defaultBranch: string; }`.*

- Calls `receiptData(root)` (as `{ branches, defaultBranch }`).
- Calls `ownGet(branches, branch)` (as `exact`).
- Helper **`assess(story, fingerprint, changed, unresolvedInput)`:**
  - Sets `source` to `branch` when `exact` is null or `exact` and `Object.hasOwn(exact, story.id)`, otherwise `defaultBranch`.
  - Calls `ownGet(branches, source)` (as `entries`).
  - Sets `value` to `null` when `entries` is null, otherwise `ownGet(entries, story.id)`.
  - Sets `receipt` to `value` when `validReceipt(value, source, story.id)`, otherwise `undefined`.
  - Returns `{ receipt, status: "uncovered", reason: "no active test linked to this story. Exercise th…` if `story.coverage` is "uncovered".
  - Returns `{ status: "new", reason: value !== undefined ? "invalid QA receipt. Rerun the linked test…` if `receipt` is missing or false.
  - Returns `{ receipt, status: "failed", reason: "last receipt failed on " + receipt.branch }` if `receipt.status` is "fail".
  - Returns `{ receipt, status: "stale", reason: "manual QA recorded. Run the linked tests to earn an …` if `receipt.manual`.
  - Returns `{ receipt, status: "stale", reason: unresolvedInput }` if `unresolvedInput`.
  - Returns `{ receipt, status: "stale", reason: "recorded tests differ from the tests linked to the s…` if `receipt.testFiles` and `receipt.testFiles.length` is not `story.testFiles.length` or `receipt.testFiles.some((f, i) => f !== story.testFiles[i])`.
  - Returns `{ receipt, status: "stale", reason: changed.length ? "fingerprint changed (" + changed.sl…` if `receipt.fingerprint` is not `fingerprint`.
  - Returns `{ receipt, status: "cached", reason: "fingerprint matches cached passing receipt" + (rece…`.
- Returns `{ assess, defaultBranch }`.

*Source: [cache.ts:2433–2459](../../../../../packages/vibestack/src/qa/cache.ts#L2433-L2459)*

### `recordQaReceipts(root, inputs)`

Batch-record one or more story QA pass/fail receipts with a single read + single atomic write.

*Takes `root` (`string`) and `inputs` (`readonly RecordQaReceiptInput[]`); returns `QaReceipt[]`.*

Returns `[]` if `inputs` is empty, calls `path.resolve(root)` (as `resolvedRoot`), sets `defaultCurrentBranch` to `getCurrentBranch(resolvedRoot)` when `inputs.some((item) => !item.branch?.trim())`, otherwise `""`, and returns the result of `withReceiptsLock(resolvedRoot, () => { const store = receiptData(resolvedRoot); const r…`.

*Source: [cache.ts:2462–2500](../../../../../packages/vibestack/src/qa/cache.ts#L2462-L2500)*

### `recordQaReceipt(root, input)`

Record a single story's QA pass/fail receipt in `.cache/qa/receipts.json`.

*Takes `root` (`string`) and `input` (`RecordQaReceiptInput`); returns `QaReceipt`.*

Returns `recordQaReceipts(root, [input])[0]`.

*Source: [cache.ts:2503–2505](../../../../../packages/vibestack/src/qa/cache.ts#L2503-L2505)*

### `clearQaCache(root)`

Remove `.cache/qa/` (receipts, disk index, and evidence bundles).

*Takes `root` (`string`); returns `{ removed: boolean; path: string; }`.*

- Calls `path.join(path.resolve(root), QA_CACHE_DIR)` (as `cacheDir`).
- Returns `{ removed: false, path: cacheDir }` if `!fs.existsSync(cacheDir)`.
- Sets `retired` to ``${cacheDir}.${randomUUID()}``.
- Calls `withReceiptsLock(root, () => fs.renameSync(cacheDir, retired))`.
- Calls `fs.rmSync(retired, { recursive: true, force: true })`.
- Returns `{ removed: true, path: cacheDir }`.

*Source: [cache.ts:2508–2515](../../../../../packages/vibestack/src/qa/cache.ts#L2508-L2515)*

### `planQa(root, options?)`

Plan which stories are cached, stale, failed, new, or uncovered, and select the minimal set of stories & test files to run.

*Takes `root` (`string`) and optional `options` (`QaPlanOptions`); returns `QaPlan`.*

- Calls `fs.realpathSync(path.resolve(root))` (as `resolvedRoot`).
- Sets `branch` to `options.branch?.trim() || getCurrentBranch(resolvedRoot)`.
- Calls `qaEvidence(resolvedRoot, branch)` (as `{ assess, defaultBranch }`).
- Calls `createQaFingerprintMemo(undefined, resolvedRoot)` — Create a fresh per-call memoization context for fingerprinting many stories against one snapshot. (as `memo`).
- Updates `memo.disk = readDiskIndex(resolvedRoot)`.
- Calls `loadSpecStoriesCached(resolvedRoot, memo)` (as `{ baseStories, specs }`).
- Calls `discoverCodeDirs(resolvedRoot)` (as `dirs`).
- Updates `memo.codeDirs = dirs`.
- Sets `citationRows` to `scanCitationsCached(resolvedRoot, dirs, memo)` when `baseStories.length`, otherwise `[]`.
- Calls `attachCitationsToStories(baseStories, citationRows, dirs, resolvedRoot)` (as `allStories`).
- Sets `matchedIds` to `options.story?.trim() ? new Set(findStories(allStories, options.story).map((s) => s…`.
- Calls `Boolean(options.all)` (as `modeAll`).
- Sets `changedOnly` to `options.changed ?? (!modeAll && !matchedIds)`.
- Sets `explicitBase` to `options.base?.trim() || undefined`.
- Sets `ciBase` to `!explicitBase && changedOnly && process.env.GITHUB_BASE_REF?.trim() ? `origin/${pro…`.
- Calls `collectChangedFiles( resolvedRoot, explicitBase ?? ciBase, { autoDetected: !explicitBas…` (as `{ files: changedFiles, warning: baseWar…`).
- Sets `warnings` to `[baseWarning]` when `baseWarning`, otherwise `[]`.
- Sets `changedSet` to `new Set(changedFiles)`.
- Sets `needAllTracked` to `changedFiles.length > 0`.
- Sets `allTrackedFiles` to `new Set<string>()`.
- Sets `entries` to `[]`.
- **For each `story` in `allStories`:**
  - If `matchedIds` and `matchedIds` does not contain `story.id` and `needAllTracked` is missing or false, skips to the next iteration.
  - Calls `computeStoryFingerprint(resolvedRoot, story, { maxImportDepth: options.maxImportDepth, …` — Compute a content-addressed SHA-256 fingerprint for a single story over: - QA schema version, - Story prose, rules under the story, rule dependencies in shared domain/imported specs, and imported spec files, - Citing `src/`, `test/`, and `qa/` files plus their local & workspace imports, - Owning `package.json`, `tsconfig.json`, `vitest.config.*`, and lockfile slice digest, - `emulators/manifest.json` and its referenced emulator files (if present). (as `fp`).
  - **If** `needAllTracked`:
    - **For each `file` in `fp.trackedFiles`:**
      - Calls `allTrackedFiles.add(file)`.
  - If `matchedIds` and `matchedIds` does not contain `story.id`, skips to the next iteration.
  - Calls `fp.trackedFiles.filter((file) => changedSet.has(file))` (as `touchedChangedFiles`).
  - Calls `assess(story, fp.fingerprint, touchedChangedFiles, fp.unresolvedInput)` (as `{ receipt, status, reason }`).
  - Sets `selected` to `changedOnly ? (status === "uncovered" && story.testFiles.length > 0) || (Boolean(op…`.
  - Appends `{ story, status, selected, fingerprint: fp.fingerprint, clo…` to `entries`.
- If `memo.disk`, calls `writeDiskIndex(resolvedRoot, memo.disk)`.
- Calls `changedFiles.filter( (file) => !allTrackedFiles.has(file) && !IGNORED_UNMAPPED.test(fil…` (as `unmappedChangedFiles`).
- Calls `entries.filter((entry) => entry.selected)` (as `selectedStories`).
- Calls `[...new Set(selectedStories.flatMap((entry) => entry.story.testFiles))].sort()` (as `selectedTestFiles`).
- Sets `summary` to `{ total: entries.length, cached: entries.filter((e) => e.status === "cached").lengt…`.
- Returns `{ root: resolvedRoot, branch, defaultBranch, changedFiles, unmappedChangedFiles, warnings…`.

*Source: [cache.ts:2521–2630](../../../../../packages/vibestack/src/qa/cache.ts#L2521-L2630)*
