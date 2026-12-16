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

Computes `QA_SCHEMA_VERSION` as `1`.

*Source: [cache.ts:48](../../../../../packages/vibestack/src/qa/cache.ts#L48)*

### `QA_INDEX_VERSION`

*Returns `7`.*

Computes `QA_INDEX_VERSION` as `7`.

*Source: [cache.ts:49](../../../../../packages/vibestack/src/qa/cache.ts#L49)*

### `QA_CACHE_DIR`

*Returns `".cache/qa"`.*

Computes `QA_CACHE_DIR` as `".cache/qa"`.

*Source: [cache.ts:50](../../../../../packages/vibestack/src/qa/cache.ts#L50)*

### `QA_RECEIPTS_FILE`

*Returns `".cache/qa/receipts.json"`.*

Computes `QA_RECEIPTS_FILE` as `".cache/qa/receipts.json"`.

*Source: [cache.ts:51](../../../../../packages/vibestack/src/qa/cache.ts#L51)*

### `QA_INDEX_FILE`

*Returns `".cache/qa/index.json"`.*

Computes `QA_INDEX_FILE` as `".cache/qa/index.json"`.

*Source: [cache.ts:52](../../../../../packages/vibestack/src/qa/cache.ts#L52)*

### `DEFAULT_EMULATOR_MANIFEST`

*Returns `"emulators/manifest.json"`.*

Computes `DEFAULT_EMULATOR_MANIFEST` as `DEFAULT_MANIFEST_PATH`.

*Source: [cache.ts:53](../../../../../packages/vibestack/src/qa/cache.ts#L53)*

### `createQaFingerprintMemo(specs?, root?)`

Create a fresh per-call memoization context for fingerprinting many stories against one snapshot.

*Takes `specs: readonly Spec[]`, `root: string`; returns `QaFingerprintMemo`.*

- Computes `specsByFile` as `new Map<string, Spec>()`.
- **If** `specs`:
  - **For const spec of specs:**
    - Saves `spec.file` in `specsByFile`.
- Returns `{ ...(root ? { root: fs.realpathSync(path.resolve(root)) } : {}), specs, specsByFile, own…`.

*Source: [cache.ts:168–194](../../../../../packages/vibestack/src/qa/cache.ts#L168-L194)*

### `toPosix(rel)`

*Takes `rel: string`; returns `string`.*

Returns the result of `rel.split(path.sep).join("/")`.

*Source: [cache.ts:330–332](../../../../../packages/vibestack/src/qa/cache.ts#L330-L332)*

### `nullProtoRecord()`

*Returns `Record<string, T>`.*

Returns the result of `Object.create(null)`.

*Source: [cache.ts:334–336](../../../../../packages/vibestack/src/qa/cache.ts#L334-L336)*

### `toNullProtoRecord(src)`

*Takes `src: Record<string, T> | undefined`; returns `Record<string, T>`.*

- Calls `nullProtoRecord<T>()` (as `out`).
- Returns `out` if `src` is missing or false.
- **For const [key, value] of Object.entries(src):**
  - Updates `out[key] = value`.
- Returns `out`.

*Source: [cache.ts:338–345](../../../../../packages/vibestack/src/qa/cache.ts#L338-L345)*

### `ownGet(rec, key)`

*Takes `rec: Record<string, T> | undefined`, `key: string`; returns `T | undefined`.*

Returns `rec && Object.hasOwn(rec, key) ? rec[key] : undefined`.

*Source: [cache.ts:347–349](../../../../../packages/vibestack/src/qa/cache.ts#L347-L349)*

### `isFile(filePath)`

*Takes `filePath: string`; returns `boolean`.*

- Tries to returns `fs.statSync(filePath, { throwIfNoEntry: false })?.isFile() ?? false`; if that fails, returns `false`.

*Source: [cache.ts:351–357](../../../../../packages/vibestack/src/qa/cache.ts#L351-L357)*

### `statStampMemo(absPath, memo)`

*Takes `absPath: string`, `memo: QaFingerprintMemo`; returns `{ stamp: string; settled: boolean; } | null`.*

- Calls `memo.fileStamps.get(absPath)` (as `cached`).
- Returns `cached` if `cached` is present.
- Calls `fs.statSync(absPath, { bigint: true, throwIfNoEntry: false })` (as `stat`).
- **If** `stat` is missing or false or `!stat.isFile()`:
  - Saves `absPath` in `memo.fileStamps`.
  - Saves `absPath` in `memo.fileExists`.
  - Returns `null`.
- Computes `nowNs` as `memo.disk?.nowNs ?? BigInt(Date.now()) * 1_000_000n`.
- Computes `changed` as `stat.mtimeNs > stat.ctimeNs ? stat.mtimeNs : stat.ctimeNs`.
- Computes `info` as `{ stamp: formatStamp(stat), settled: changed < nowNs - SETTLE_NS }`.
- Saves `absPath` in `memo.fileStamps`.
- Saves `absPath` in `memo.fileExists`.
- Returns `info`.

*Source: [cache.ts:359–374](../../../../../packages/vibestack/src/qa/cache.ts#L359-L374)*

### `isFileMemo(filePath, memo)`

*Takes `filePath: string`, `memo: QaFingerprintMemo`; returns `boolean`.*

- Calls `memo.fileExists.get(filePath)` (as `cached`).
- Returns `cached` if `cached` is present.
- Calls `isFile(filePath)` (as `result`).
- Saves `filePath` in `memo.fileExists`.
- Returns `result`.

*Source: [cache.ts:376–382](../../../../../packages/vibestack/src/qa/cache.ts#L376-L382)*

### `realPathMemo(filePath, memo)`

*Takes `filePath: string`, `memo: QaFingerprintMemo`; returns `string | null`.*

- Calls `memo.realPaths.get(filePath)` (as `cached`).
- Returns `cached` if `cached` is present.
- Computes `result` as `undefined`.
- Tries to updates `result = fs.realpathSync(filePath)`; if that fails, updates `result = null`.
- Saves `filePath` in `memo.realPaths`.
- Returns `result`.

*Source: [cache.ts:384–395](../../../../../packages/vibestack/src/qa/cache.ts#L384-L395)*

### `resolveGitDir(gitTop)`

*Takes `gitTop: string`; returns `string | undefined`.*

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

*Takes `gitDir: string`; returns `string`.*

- Calls `path.join(gitDir, "commondir")` (as `commonFile`).
- **If** `isFile(commonFile)`:
  - Tries to returns the result of `path.resolve(gitDir, fs.readFileSync(commonFile, "utf8").trim())`; if that fails, returns `gitDir`.
- Returns `gitDir`.

*Source: [cache.ts:414–424](../../../../../packages/vibestack/src/qa/cache.ts#L414-L424)*

### `gitRun(cwd, args)`

*Takes `cwd: string`, `args: string[]`; returns `string | undefined`.*

Calls `spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 24 })` (as `res`), returns `undefined` if `res.error` or `res.status` is not `0`, and returns `res.stdout`.

*Source: [cache.ts:426–430](../../../../../packages/vibestack/src/qa/cache.ts#L426-L430)*

### `envBranchFallback()`

*Returns `string`.*

Computes `candidate` as `process.env.VIBESTACK_REMOTE_BRANCH?.trim() || process.env.GITHUB_HEAD_REF?.trim() …`, then returns `candidate || "default"`.

*Source: [cache.ts:432–438](../../../../../packages/vibestack/src/qa/cache.ts#L432-L438)*

### `getCurrentBranch(root)`

Current git branch name, falling back to remote/CI env vars or `"default"` when outside a git repo or detached.

*Takes `root: string`; returns `string`.*

- Calls `findGitTopLevel(root)` (as `gitTop`).
- If `gitTop` is missing or false, returns the result of `envBranchFallback()`.
- Calls `resolveGitDir(gitTop)` (as `gitDir`).
- **If** `gitDir`:
  - Calls `path.join(gitDir, "HEAD")` (as `headFile`).
  - **If** `isFile(headFile)`:
    - **Tries the following:**
      - Calls `fs.readFileSync(headFile, "utf8").trim()` (as `head`).
      - If `head.startsWith("ref: refs/heads/")`, returns the result of `head.slice("ref: refs/heads/".length)`.
      - Returns the result of `envBranchFallback()`.
      **On failure:** handles it with ``.
- Calls `gitRun(gitTop, ["rev-parse", "--abbrev-ref", "HEAD"])?.trim()` (as `out`).
- If `out` is missing or false or `out` is "HEAD", returns the result of `envBranchFallback()`.
- Returns `out`.

*Source: [cache.ts:441–458](../../../../../packages/vibestack/src/qa/cache.ts#L441-L458)*

### `getDefaultBranch(root)`

Detect the repository's default branch (`origin/HEAD`, `main`, `develop`, or `master`), falling back to `"main"`.

*Takes `root: string`; returns `string`.*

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
  - **For const candidate of DEFAULT_BRANCH_CANDIDATES:**
    - Returns `candidate` if `isFile(path.join(commonDir, "refs", "heads", candidate))`.
  - Calls `path.join(commonDir, "packed-refs")` (as `packedRefs`).
  - **If** `isFile(packedRefs)`:
    - **Tries the following:**
      - Calls `fs.readFileSync(packedRefs, "utf8")` (as `text`).
      - **For const candidate of DEFAULT_BRANCH_CANDIDATES:**
        - Returns `candidate` if `text.includes(` refs/heads/${candidate}\n`)` or `text.endsWith(` refs/heads/${candidate}`)`.
      **On failure:** handles it with ``.
- Calls `getCurrentBranch(root)` — Current git branch name, falling back to remote/CI env vars or `"default"` when outside a git repo or detached. (as `current`).
- Returns `current === "default" ? "main" : current`.

*Source: [cache.ts:461–492](../../../../../packages/vibestack/src/qa/cache.ts#L461-L492)*

### `collectChangedFiles(root, baseRef?, options)`

*Takes `root: string`, `baseRef: string`, `options: { autoDetected?: boolean }`; returns `{ files: string[]; warning?: string; }`.*

- Calls `fs.realpathSync(path.resolve(root))` (as `resolvedRoot`).
- Calls `findGitTopLevel(resolvedRoot)` (as `gitTop`).
- Returns `baseRef && !options.autoDetected ? { files: [], warning: `--base "${baseRef}" ignored bec…` if `gitTop` is missing or false.
- Computes `changed` as `new Set<string>()`.
- Computes `addPath` as `(entry: string) => { if (!entry) return; const abs = path.resolve(gitTop, entry); c…`.
- Calls `gitRun(gitTop, ["status", "--porcelain=v1", "-z", "-uall"])` (as `statusOut`).
- **If** `statusOut`:
  - Calls `statusOut.split("\0")` (as `tokens`).
  - **For let i = 0; i < tokens.length; i++:**
    - Computes `token` as `tokens[i]`.
    - If `token` is missing or false or `token.length` is below `4`, reads `continue;`.
    - Computes `x` as `token[0]`.
    - Computes `y` as `token[1]`.
    - Calls `addPath(token.slice(3))`.
    - **If** `x` is "R" or `x` is "C" or `y` is "R" or `y` is "C":
      - Computes `orig` as `tokens[++i]`.
      - If `orig`, calls `addPath(orig)`.
- Computes `warning` as `undefined`.
- **If** `baseRef`:
  - Computes `refsToTry` as `options.autoDetected && baseRef.startsWith("origin/") ? [baseRef, baseRef.slice("or…`.
  - Computes `diffOut` as `undefined`.
  - **For const candidate of refsToTry:**
    - Updates `diffOut = gitRun(gitTop, ["diff", "--name-only", "-z", `${candidate}.…`.
    - If `diffOut` is present, reads `break;`.
  - **If** `diffOut` is present:
    - **For const entry of diffOut.split("\0"):**
      - Calls `addPath(entry)`.
  - **Otherwise:**
    - Calls `baseRef.replace(/^origin\//, "")` (as `fetchName`).
    - Updates `warning = `git diff against base ref "${baseRef}" failed (missing ref…`.
- Returns `{ files: [...changed].sort(), ...(warning ? { warning } : {}) }`.

*Source: [cache.ts:494–553](../../../../../packages/vibestack/src/qa/cache.ts#L494-L553)*

### `getChangedFiles(root, baseRef?)`

Inspect git status/diff (staged, unstaged, untracked, and optional `baseRef...HEAD`). Returns an empty list cleanly when `root` is not inside a git repository.

*Takes `root: string`, `baseRef: string`; returns `string[]`.*

Returns `collectChangedFiles(root, baseRef).files`.

*Source: [cache.ts:559–561](../../../../../packages/vibestack/src/qa/cache.ts#L559-L561)*

### `indexPath(root)`

*Takes `root: string`; returns `string`.*

Returns the result of `path.join(path.resolve(root), QA_INDEX_FILE)`.

*Source: [cache.ts:563–565](../../../../../packages/vibestack/src/qa/cache.ts#L563-L565)*

### `readDiskIndex(root)`

*Takes `root: string`; returns `QaDiskIndexState`.*

- Computes `nowNs` as `BigInt(Date.now()) * 1_000_000n`.
- Computes `empty` as `{ version: QA_INDEX_VERSION, files: nullProtoRecord<QaCachedFileEntry>() }`.
- Calls `indexPath(root)` (as `file`).
- Returns `{ index: empty, nowNs, dirty: false }` if `!isFile(file)`.
- **Tries the following:**
  - Calls `fs.readFileSync(file, "utf8")` (as `previousText`).
  - Calls `JSON.parse(previousText)` (as `parsed`).
  - Returns `{ index: empty, nowNs, dirty: false }` if `parsed` is missing or false or `parsed` is not an object or `(parsed as { version?: unknown }).version` is not `QA_INDEX_VERSION` or `typeof (parsed as { files?: unkn…`.
  - Computes `raw` as `parsed`.
  - Computes `index` as `{ version: QA_INDEX_VERSION, files: toNullProtoRecord(raw.files), ...(raw.specIndex…`.
  - Returns `{ index, nowNs, previousText, dirty: false }`.
  **On failure:**
    - Returns `{ index: empty, nowNs, dirty: false }`.

*Source: [cache.ts:567–602](../../../../../packages/vibestack/src/qa/cache.ts#L567-L602)*

### `writeDiskIndex(root, state)`

*Takes `root: string`, `state: QaDiskIndexState`.*

- Returns if `state.dirty` is missing or false.
- **Tries the following:**
  - Calls `JSON.stringify(state.index)` (as `nextText`).
  - If `nextText` is not `state.previousText`, calls `writeWhole(indexPath(root), nextText)`.
  - Updates `state.dirty = false`.
  **On failure:** handles it with ``.

*Source: [cache.ts:604–613](../../../../../packages/vibestack/src/qa/cache.ts#L604-L613)*

### `toRelWithinRoot(root, absPath)`

*Takes `root: string`, `absPath: string`; returns `string | undefined`.*

Calls `toPosix(path.relative(root, absPath))` (as `rel`), returns `undefined` if `rel` is missing or false or `rel` is "." or `rel` is ".." or `rel.startsWith("../")` or `path.isAbsolute(rel)`, and returns `rel`.

*Source: [cache.ts:615–619](../../../../../packages/vibestack/src/qa/cache.ts#L615-L619)*

### `readCachedFileBuffer(root, absPath, memo)`

*Takes `root: string`, `absPath: string`, `memo: QaFingerprintMemo`; returns `{ sha256: string; buf?: Buffer; stampInfo: { stamp: string; settled: boolean; } | null; diskEntry?: QaCachedFileEntry; }`.*

- Calls `toRelWithinRoot(root, absPath)` (as `rel`).
- Calls `statStampMemo(absPath, memo)` (as `stampInfo`).
- **If** `stampInfo` is missing or false:
  - Saves `absPath` in `memo.fileDigests`.
  - Returns `{ sha256: "", stampInfo: null }`.
- Computes `disk` as `memo.disk`.
- Computes `existing` as `rel && disk ? ownGet(disk.index.files, rel) : undefined`.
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
  - Computes `next` as `{ ...(preserve ? existing : {}), stamp: stampInfo.stamp, settled: stampInfo.settled…`.
  - **If** `preserve` is missing or false or `existing!.settled !== stampInfo.settled`:
    - Updates `disk.index.files[rel] = next`.
    - Updates `disk.dirty = true`.
  - Returns `{ sha256, buf, stampInfo, diskEntry: next }`.
- Returns `{ sha256, buf, stampInfo }`.

*Source: [cache.ts:621–661](../../../../../packages/vibestack/src/qa/cache.ts#L621-L661)*

### `fileDigestMemo(root, absPath, memo)`

*Takes `root: string`, `absPath: string`, `memo: QaFingerprintMemo`; returns `string`.*

- Calls `memo.fileDigests.get(absPath)` (as `cached`).
- Returns `cached` if `cached` is present.
- Returns `readCachedFileBuffer(root, absPath, memo).sha256` if `memo.disk`.
- Calls `fileDigestIfExists(absPath)` (as `digest`).
- Saves `absPath` in `memo.fileDigests`.
- Returns `digest`.

*Source: [cache.ts:663–672](../../../../../packages/vibestack/src/qa/cache.ts#L663-L672)*

### `readWorkspacePackageDirs(root, codeDirs)`

*Takes `root: string`, `codeDirs: readonly string[]`; returns `string[]`.*

- Computes `dirs` as `new Set<string>()`.
- Computes `tryAdd` as `(dir: string) => { const pkgPath = path.join(dir, "package.json"); if (!isFile(pkgP…`.
- **For const seed of [root, ...codeDirs.filter(Boolean).map((d) => pat…:**
  - **Tries the following:**
    - **For const pkg of workspacePackages(seed):**
      - Calls `tryAdd(pkg.directory)`.
    **On failure:** handles it with ``.
- Calls `readPnpmWorkspaceDirs(root)` (as `wsDirs`).
- **If** `wsDirs` is present:
  - **For const rel of wsDirs:**
    - Calls `tryAdd(path.join(root, rel))`.
- **Otherwise:**
  - **For const parent of ["apps", "packages"]:**
    - Calls `path.join(root, parent)` (as `absParent`).
    - If `!fs.existsSync(absParent)`, reads `continue;`.
    - **Tries the following:**
      - **For const entry of fs.readdirSync(absParent, { withFileTypes: true }):**
        - If `entry.isDirectory()`, calls `tryAdd(path.join(absParent, entry.name))`.
      **On failure:** handles it with ``.
- Returns the result of `[...dirs].sort()`.

*Source: [cache.ts:674–710](../../../../../packages/vibestack/src/qa/cache.ts#L674-L710)*

### `getWorkspaceMap(root, memo)`

*Takes `root: string`, `memo: QaFingerprintMemo`; returns `{ map: Map<string, WorkspacePkgInfo>; sig: string; }`.*

- Returns `{ map: memo.workspaceMap, sig: memo.workspaceSig }` if `memo.workspaceMap` and `memo.workspaceSig` is present.
- Computes `map` as `new Map<string, WorkspacePkgInfo>()`.
- Computes `sigParts` as `["ts-paths-v2"]`.
- Updates `memo.codeDirs ??= discoverCodeDirs(root)`.
- **For const absDir of readWorkspacePackageDirs(root, memo.codeDirs):**
  - Calls `toPosix(path.relative(root, absDir))` (as `relDir`).
  - Computes `pkg` as `undefined`.
  - Tries to updates `pkg = manifest(absDir)`; if that fails, reads `continue;`.
  - If `pkg.name` is not a string or `!pkg.name.trim()`, reads `continue;`.
  - Calls `pkg.name.trim()` (as `pkgName`).
  - Computes `pkgStamp` as `statStampMemo(path.join(absDir, "package.json"), memo)?.stamp ?? ""`.
  - Calls `sigParts.push(`${pkgName}\0${relDir}\0${pkgStamp}`)`.
  - Saves `pkgName` in `map`.
- **For const dirRel of ["", ...memo.codeDirs]:**
  - Computes `absDir` as `dirRel ? path.join(root, dirRel) : root`.
  - **For const manifestName of ["Cargo.toml", "foundry.toml", ...PYTEST_CONFIG_F…:**
    - Calls `path.join(absDir, manifestName)` (as `manifestAbs`).
    - Calls `statStampMemo(manifestAbs, memo)` (as `st`).
    - **If** `st`:
      - If `PYTEST_CONFIG_FILES` already contains `manifestName`, calls `sigParts.push("python-imports-v5")`.
      - If `manifestName` is "Cargo.toml", calls `sigParts.push("rust-paths-v3", "rust-includes-v3")`.
      - Calls `sigParts.push(`poly\0${dirRel}${manifestName}\0${st.stamp}\0${fileDigestMemo(root, mani…`.
- Calls `createHash("sha256").update(sigParts.sort().join("\n")).digest("hex").slice(0, 16)` (as `sig`).
- Updates `memo.workspaceMap = map`.
- Updates `memo.workspaceList = [...map.values()].sort((a, b) => b.relDir.length - a.relDir…`.
- Updates `memo.workspaceSig = sig`.
- Returns `{ map, sig }`.

*Source: [cache.ts:712–757](../../../../../packages/vibestack/src/qa/cache.ts#L712-L757)*

### `internFileId(root, file, memo)`

*Takes `root: string`, `file: string`, `memo: QaFingerprintMemo`; returns `number`.*

- Calls `memo.fileIds.get(file)` (as `existing`).
- Returns `existing` if `existing` is present.
- If `memo.workspaceList` is missing or false, calls `getWorkspaceMap(root, memo)`.
- Computes `id` as `memo.idToFile.length`.
- Saves `file` in `memo.fileIds`.
- Calls `memo.idToFile.push(file)`.
- Calls `memo.idToDigestLine.push(undefined)`.
- Calls `memo.idToDirectIds.push(undefined)`.
- Computes `pkgIdx` as `-1`.
- Computes `wsList` as `memo.workspaceList ?? []`.
- **For let i = 0; i < wsList.length; i++:**
  - **If** `file.startsWith(`${wsList[i].relDir}/`)`:
    - Updates `pkgIdx = i`.
    - Reads `break;`.
- Calls `memo.idToPkgIdx.push(pkgIdx)`.
- Returns `id`.

*Source: [cache.ts:759–778](../../../../../packages/vibestack/src/qa/cache.ts#L759-L778)*

### `digestLineForId(root, id, memo)`

*Takes `root: string`, `id: number`, `memo: QaFingerprintMemo`; returns `string`.*

- Computes `line` as `memo.idToDigestLine[id]`.
- Returns `line` if `line` is present.
- Computes `file` as `memo.idToFile[id]`.
- Calls `fileDigestMemo(root, path.join(root, file), memo)` (as `digest`).
- Updates `line = `\0CODE\0${file}\0${digest}``.
- Updates `memo.idToDigestLine[id] = line`.
- Returns `line`.

*Source: [cache.ts:780–788](../../../../../packages/vibestack/src/qa/cache.ts#L780-L788)*

### `cargoTargets(root, file, memo)`

*Takes `root: string`, `file: string`, `memo: QaFingerprintMemo`; returns `string[]`.*

- Computes `targets` as `[]`.
- Calls `path.dirname(path.join(root, file))` (as `dir`).
- **If** `file.endsWith(".rs")`:
  - **For let base = dir; ; base = path.dirname(base):**
    - Calls `path.join(base, "Cargo.toml")` (as `manifest`).
    - If `isFileMemo(manifest, memo)`, calls `targets.push(toPosix(path.relative(root, manifest)))`.
    - If `base` is `root` or `base` is `path.dirname(base)`, reads `break;`.
- **Otherwise:**
  - **If** `path.basename(file)` is "Cargo.toml":
    - Calls `path.join(root, file)` (as `manifest`).
    - Calls `untrackedRustInput(root, manifest)` (as `issue`).
    - **If** `issue`:
      - Saves `file` in `(memo.unresolvedInput ??= new Map())`.
      - Returns `targets`.
    - Calls `cargoInputs(manifest)` (as `{ paths, library }`).
    - **For const input of ["build.rs", library, ...paths.map((dep) => path.…:**
      - Calls `path.resolve(dir, input)` (as `candidate`).
      - Calls `resolveExactWithinRoot(root, candidate, memo)` (as `target`).
      - **If** `target`:
        - Calls `targets.push(target)`.
      - **Otherwise:**
        - If `isFileMemo(candidate, memo)`, saves `file` in `(memo.unresolvedInput ??= new Map())`.
- Returns `targets`.

*Source: [cache.ts:790–815](../../../../../packages/vibestack/src/qa/cache.ts#L790-L815)*

### `directImportIdsOf(root, id, memo)`

*Takes `root: string`, `id: number`, `memo: QaFingerprintMemo`; returns `readonly number[]`.*

- Computes `ids` as `memo.idToDirectIds[id]`.
- Returns `ids` if `ids` is present.
- Computes `file` as `memo.idToFile[id]`.
- Calls `directImportsOf(root, file, memo)` (as `targets`).
- Updates `ids = targets.map((target) => internFileId(root, target, memo))`.
- If `file.endsWith(".rs")` or `file.endsWith("Cargo.toml")`, updates `ids = [...ids, ...cargoTargets(root, file, memo).map((target) => …`.
- Updates `memo.idToDirectIds[id] = ids`.
- Returns `ids`.

*Source: [cache.ts:817–828](../../../../../packages/vibestack/src/qa/cache.ts#L817-L828)*

### `resolveLocalCandidate(root, candidateBase, memo)`

*Takes `root: string`, `candidateBase: string`, `memo: QaFingerprintMemo`; returns `string | undefined`.*

- Computes `tryCandidates` as `[]`.
- **If** `isFileMemo(candidateBase, memo)`:
  - Calls `tryCandidates.push(candidateBase)`.
- **Otherwise:**
  - Calls `/\.([cm]?)js(x?)$/.exec(candidateBase)` (as `jsSwap`).
  - **If** `jsSwap`:
    - Calls `candidateBase.slice(0, jsSwap.index)` (as `prefix`).
    - Computes `kind` as `jsSwap[1]`.
    - Computes `jsx` as `jsSwap[2]`.
    - **If** `jsx`:
      - Calls `tryCandidates.push(`${prefix}.${kind}tsx`, `${prefix}.vibex`)`.
    - **Otherwise:**
      - **If** `kind`:
        - Calls `tryCandidates.push(`${prefix}.${kind}ts`)`.
      - **Otherwise:**
        - Calls `tryCandidates.push(`${prefix}.ts`, `${prefix}.tsx`, `${prefix}.vibe`, `${prefix}.vibex`)`.
  - **If** `!KNOWN_EXACT_EXT_RE.test(candidateBase)`:
    - **For const suffix of IMPORT_SUFFIXES:**
      - If `suffix`, calls `tryCandidates.push(candidateBase + suffix)`.
- **For const candidate of tryCandidates:**
  - If `!isFileMemo(candidate, memo)`, reads `continue;`.
  - Calls `realPathMemo(candidate, memo)` (as `real`).
  - If `real` is null, reads `continue;`.
  - Calls `toPosix(path.relative(root, real))` (as `rel`).
  - If `rel` is missing or false or `rel.startsWith("../")` or `path.isAbsolute(rel)`, reads `continue;`.
  - If `rel.includes("/node_modules/")` or `rel.startsWith("node_modules/")`, reads `continue;`.
  - If `rel.startsWith(".cache/")` or `rel.startsWith(".spec-cache/")`, reads `continue;`.
  - Returns `rel`.
- Returns `undefined`.

*Source: [cache.ts:830–868](../../../../../packages/vibestack/src/qa/cache.ts#L830-L868)*

### `resolveLocalImport(root, fromAbs, specifier, memo)`

*Takes `root: string`, `fromAbs: string`, `specifier: string`, `memo: QaFingerprintMemo`; returns `string | undefined`.*

Computes `cleanSpec` as `specifier.split(/[?#]/, 1)[0]`, then returns the result of `resolveLocalCandidate(root, path.resolve(path.dirname(fromAbs), cleanSpec), memo)`.

*Source: [cache.ts:870–873](../../../../../packages/vibestack/src/qa/cache.ts#L870-L873)*

### `pickExportTargets(node, out)`

*Takes `out: string[]`.*

- **If** `node` is a string:
  - Calls `out.push(node)`.
  - Returns.
- Returns if `node` is missing or false or `node` is not an object.
- **For const [condition, target] of Object.entries(node):**
  - If `!condition.startsWith(".")`, calls `pickExportTargets(target, out)`.

*Source: [cache.ts:875–884](../../../../../packages/vibestack/src/qa/cache.ts#L875-L884)*

### `resolvePackageExportPaths(pkg, subpath)`

*Takes `pkg: WorkspacePkgInfo`, `subpath: string`; returns `string[]`.*

- Computes `targets` as `[]`.
- Computes `exp` as `pkg.exports`.
- **If** `exp` and `exp` is an object and `Object.keys(exp).some((key) => key.startsWith("."))`:
  - Computes `rec` as `exp`.
  - **If** `Object.hasOwn(rec, subpath)`:
    - Calls `pickExportTargets(rec[subpath], targets)`.
  - **Otherwise:**
    - **For const [pattern, val] of Object.entries(rec):**
      - Calls `pattern.indexOf("*")` (as `star`).
      - If `star` is below `0`, reads `continue;`.
      - Calls `pattern.slice(0, star)` (as `prefix`).
      - Calls `pattern.slice(star + 1)` (as `suffix`).
      - **If** `subpath.startsWith(prefix)` and `subpath.endsWith(suffix)` and `subpath.length` is at least `prefix.length + suffix.length`:
        - Calls `subpath.slice(prefix.length, subpath.length - suffix.length)` (as `matched`).
        - Computes `raw` as `[]`.
        - Calls `pickExportTargets(val, raw)`.
        - **For const item of raw:**
          - Calls `targets.push(item.replaceAll("*", matched))`.
- **Otherwise:**
  - If `subpath` is ".", calls `pickExportTargets(exp, targets)`.
- **If** `targets` is empty:
  - **If** `subpath` is ".":
    - If `pkg.module`, calls `targets.push(pkg.module)`.
    - If `pkg.main`, calls `targets.push(pkg.main)`.
    - Calls `targets.push("./src/index.ts", "./src/index.tsx", "./src/index.vibe", "./index.ts")`.
  - **Otherwise:**
    - Calls `subpath.slice(2)` (as `bare`).
    - Calls `targets.push(subpath, `./src/${bare}`)`.
- Returns `[...new Set(targets)]`.

*Source: [cache.ts:886–921](../../../../../packages/vibestack/src/qa/cache.ts#L886-L921)*

### `resolveWorkspaceImport(root, specifier, workspaceMap, memo)`

*Takes `root: string`, `specifier: string`, `workspaceMap: Map<string, WorkspacePkgInfo>`, `memo: QaFingerprintMemo`; returns `string[]`.*

- Computes `cleanSpec` as `specifier.split(/[?#]/, 1)[0]`.
- Computes `pkgName` as `undefined`.
- Computes `rest` as `""`.
- **If** `cleanSpec.startsWith("@")`:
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
- Computes `subpath` as `rest ? `./${rest}` : "."`.
- Calls `resolvePackageExportPaths(pkg, subpath)` (as `exportTargets`).
- Computes `resolved` as `new Set<string>()`.
- **For const target of exportTargets:**
  - If `!target.startsWith(".")`, reads `continue;`.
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

*Takes `root: string`, `candidate: string`, `memo: QaFingerprintMemo`; returns `string | undefined`.*

- Returns `undefined` if `!isFileMemo(candidate, memo)`.
- Calls `realPathMemo(candidate, memo)` (as `real`).
- Returns `undefined` if `real` is null.
- Calls `toPosix(path.relative(root, real))` (as `rel`).
- Returns `undefined` if `rel` is missing or false or `rel.startsWith("../")` or `path.isAbsolute(rel)`.
- Returns `undefined` if `rel.includes("/node_modules/")` or `rel.startsWith("node_modules/")`.
- Returns `undefined` if `rel.startsWith(".cache/")` or `rel.startsWith(".spec-cache/")`.
- Returns `rel`.

*Source: [cache.ts:974–983](../../../../../packages/vibestack/src/qa/cache.ts#L974-L983)*

### `findEnclosingManifestDir(root, absFile, manifestFile)`

*Takes `root: string`, `absFile: string`, `manifestFile: string`; returns `string | undefined`.*

- Calls `path.resolve(root)` (as `realRoot`).
- Calls `path.dirname(absFile)` (as `dir`).
- **For ; ; :**
  - Returns `dir` if `fs.existsSync(path.join(dir, manifestFile))`.
  - Returns `undefined` if `dir` is `realRoot`.
  - Calls `path.dirname(dir)` (as `parent`).
  - Returns `undefined` if `parent` is `dir` or `!parent.startsWith(realRoot)`.
  - Updates `dir = parent`.

*Source: [cache.ts:985–995](../../../../../packages/vibestack/src/qa/cache.ts#L985-L995)*

### `scriptResolver(root, file, memo)`

*Takes `root: string`, `file: string`, `memo: QaFingerprintMemo`; returns `((specifier: string, file: string) => string | null) | null`.*

- Updates `memo.scriptResolvers ??= new Map()`.
- Computes `resolvers` as `memo.scriptResolvers`.
- Calls `path.dirname(file)` (as `sourceDir`).
- Calls `resolvers.get(sourceDir)` (as `cached`).
- Returns `cached` if `cached` is present.
- Calls `findEnclosingManifestDir(root, file, "tsconfig.json")` (as `dir`).
- **If** `dir` and `resolvers` does not contain `dir`:
  - Calls `tsApi()` (as `ts`).
  - Computes `options` as `ts.getParsedCommandLineOfConfigFile(path.join(dir, "tsconfig.json"), {}, { ...ts.sy…`.
  - **If** `options?.paths` or `options?.baseUrl`:
    - Calls `ts.createModuleResolutionCache(dir, (name) => name, options)` (as `cache`).
    - Saves `dir` in `resolvers`.
  - **Otherwise:**
    - Saves `dir` in `resolvers`.
- Computes `resolve` as `dir ? resolvers.get(dir) ?? null : null`.
- Saves `sourceDir` in `resolvers`.
- Returns `resolve`.

*Source: [cache.ts:997–1021](../../../../../packages/vibestack/src/qa/cache.ts#L997-L1021)*

### `bareImportTargets(root, file, name, memo)`

*Takes `root: string`, `file: string`, `name: string`, `memo: QaFingerprintMemo`; returns `readonly string[]`.*

- Computes `imports` as `memo.workspaceImports ??= new Map<string, readonly string[]>()`.
- Calls `imports.get(name)` (as `targets`).
- **If** `targets` is missing or false:
  - Updates `targets = resolveWorkspaceImport(root, name, getWorkspaceMap(root, me…`.
  - Saves `name` in `imports`.
- Calls `scriptResolver(root, file, memo)?.(name, file)` (as `local`).
- Returns `local ? [local, ...targets] : targets`.

*Source: [cache.ts:1023–1032](../../../../../packages/vibestack/src/qa/cache.ts#L1023-L1032)*

### `sameAliases(root, file, entry, memo)`

*Takes `root: string`, `file: string`, `entry: QaCachedFileEntry`, `memo: QaFingerprintMemo`; returns `boolean`.*

Returns `true` if `!entry.scriptAliases?.length`, if `file.endsWith(".py")`, returns the result of `entry.scriptAliases.every(([candidate, target]) => candidate === "" ? JSON.stringify([p…`, and returns the result of `entry.scriptAliases.every(([name, target]) => { const resolved = name.startsWith("./") …`.

*Source: [cache.ts:1034–1046](../../../../../packages/vibestack/src/qa/cache.ts#L1034-L1046)*

### `getCargoPackageName(cargoDir, memo)`

*Takes `cargoDir: string`, `memo: QaFingerprintMemo`; returns `string | null`.*

- Updates `memo.cargoPackageNames ??= new Map()`.
- Calls `memo.cargoPackageNames.get(cargoDir)` (as `cached`).
- Returns `cached` if `cached` is present.
- Computes `result` as `null`.
- **Tries the following:**
  - Calls `fs.readFileSync(path.join(cargoDir, "Cargo.toml"), "utf8")` (as `text`).
  - Computes `inPackage` as `false`.
  - **For const rawLine of text.split(/\r?\n/):**
    - Calls `rawLine.replace(/#.*$/, "").trim()` (as `line`).
    - If `line` is missing or false, reads `continue;`.
    - **If** `line.startsWith("[")`:
      - Updates `inPackage = /^\[package\]$/i.test(line)`.
      - Reads `continue;`.
    - If `inPackage` is missing or false, reads `continue;`.
    - Calls `/^name\s*=\s*["']([^"']+)["']/.exec(line)` (as `m`).
    - **If** `m`:
      - Updates `result = m[1]!.trim().replaceAll("-", "_")`.
      - Reads `break;`.
  **On failure:** handles it with ``.
- Saves `cargoDir` in `memo.cargoPackageNames`.
- Returns `result`.

*Source: [cache.ts:1048–1073](../../../../../packages/vibestack/src/qa/cache.ts#L1048-L1073)*

### `getCargoWorkspaceCrates(root, memo)`

*Takes `root: string`, `memo: QaFingerprintMemo`; returns `Map<string, string>`.*

- Returns `memo.cargoWorkspaceCrates` if `memo.cargoWorkspaceCrates`.
- Computes `crates` as `new Map<string, string>()`.
- Computes `seenDirs` as `new Set<string>()`.
- Computes `registerCrateDir` as `(crateDir: string) => { const resolved = path.resolve(crateDir); if (seenDirs.has(r…`.
- Calls `registerCrateDir(root)`.
- Calls `path.join(root, "Cargo.toml")` (as `rootCargo`).
- **If** `isFileMemo(rootCargo, memo)`:
  - **Tries the following:**
    - Calls `fs.readFileSync(rootCargo, "utf8")` (as `text`).
    - **For const pat of parseTomlStringArray(text, /^\[workspace\]$/i, "m…:**
      - **If** `!pat.includes("*")`:
        - Calls `registerCrateDir(path.join(root, pat))`.
      - **Otherwise:**
        - **For const found of fs.globSync(pat, { cwd: root }):**
          - Calls `registerCrateDir(path.join(root, found))`.
    **On failure:** handles it with ``.
- Updates `memo.codeDirs ??= discoverCodeDirs(root)`.
- **For const dirRel of memo.codeDirs:**
  - If `dirRel`, calls `registerCrateDir(path.join(root, dirRel))`.
- Updates `memo.cargoWorkspaceCrates = crates`.
- Returns `crates`.

*Source: [cache.ts:1075–1127](../../../../../packages/vibestack/src/qa/cache.ts#L1075-L1127)*

### `resolveRustModulePath(root, baseDir, segments, memo, found)`

*Takes `root: string`, `baseDir: string`, `segments: readonly string[]`, `memo: QaFingerprintMemo`, `found: Set<string>`; returns `boolean`.*

- Computes `matched` as `false`.
- **For let len = segments.length; len >= 1; len--:**
  - Calls `segments.slice(0, len)` (as `sub`).
  - Calls `resolveExactWithinRoot(root, path.join(baseDir, ...sub.slice(0, -1), `${sub[sub.length …` (as `asFile`).
  - **If** `asFile`:
    - Calls `found.add(asFile)`.
    - Updates `matched = true`.
    - Reads `break;`.
  - Calls `resolveExactWithinRoot(root, path.join(baseDir, ...sub, "mod.rs"), memo)` (as `asMod`).
  - **If** `asMod`:
    - Calls `found.add(asMod)`.
    - Updates `matched = true`.
    - Reads `break;`.
- Returns `matched`.

*Source: [cache.ts:1129–1153](../../../../../packages/vibestack/src/qa/cache.ts#L1129-L1153)*

### `extractRustImports(root, absFile, text, raw, memo, found)`

*Takes `root: string`, `absFile: string`, `text: string`, `raw: string`, `memo: QaFingerprintMemo`, `found: Set<string>`; returns `boolean`.*

- Computes `unresolved` as `false`.
- Calls `path.dirname(absFile)` (as `dir`).
- Calls `path.basename(absFile)` (as `baseName`).
- Calls `baseName.replace(/\.rs$/, "")` (as `stem`).
- Computes `isModEntry` as `baseName === "lib.rs" || baseName === "main.rs" || baseName === "mod.rs"`.
- **For const { candidates, explicit } of rustModules(absFile, raw, text):**
  - Calls `candidates.map((candidate) => resolveExactWithinRoot(root, candidate, memo)).find(Boole…` (as `hit`).
  - **If** `hit`:
    - Calls `found.add(hit)`.
  - **Otherwise:**
    - If `explicit`, updates `unresolved = true`.
- Calls `findEnclosingManifestDir(root, absFile, "Cargo.toml")` (as `cargoDir`).
- Computes `crateSrcDir` as `cargoDir && fs.existsSync(path.join(cargoDir, "src")) ? path.join(cargoDir, "src") …`.
- Computes `cratePkgName` as `cargoDir ? getCargoPackageName(cargoDir, memo) : null`.
- Calls `getCargoWorkspaceCrates(root, memo)` (as `workspaceCrates`).
- **For const { path: [origin, ...segments]… of rustPaths(text, true):**
  - Calls `segments.filter((seg) => seg !== "*")` (as `segs`).
  - **If** `origin` is "super":
    - Computes `superDir` as `isModEntry ? path.dirname(dir) : dir`.
    - If `!resolveRustModulePath(root, superDir, segs, memo, found)`, calls `resolveRustModulePath(root, path.dirname(dir), segs, memo, found)`.
  - **Otherwise:**
    - **If** `origin` is "self":
      - Calls `resolveRustModulePath(root, isModEntry ? dir : path.join(dir, stem), segs, memo, found)`.
    - **Otherwise:**
      - **If** `origin`:
        - Computes `target` as `origin === "crate" || origin === cratePkgName ? crateSrcDir : workspaceCrates.get(o…`.
        - If `target` is missing or false, reads `continue;`.
        - Calls `resolveRustModulePath(root, target, segs, memo, found)` (as `resolved`).
        - **If** `resolved` is missing or false or `origin` is not "crate":
          - Calls `resolveExactWithinRoot(root, path.join(target, "lib.rs"), memo)` (as `lib`).
          - If `lib`, calls `found.add(lib)`.
- Returns `unresolved`.

*Source: [cache.ts:1155–1200](../../../../../packages/vibestack/src/qa/cache.ts#L1155-L1200)*

### `pytestSettings(file, memo)`

*Takes `file: string`, `memo: QaFingerprintMemo`; returns `PytestSettings | undefined`.*

Computes `cache` as `memo.pytestSettings ??= new Map()`, if `cache` does not contain `file`, saves `file` in `cache`, and returns the result of `cache.get(file)`.

*Source: [cache.ts:1204–1208](../../../../../packages/vibestack/src/qa/cache.ts#L1204-L1208)*

### `parsePytestSettings(name, text)`

*Takes `name: string`, `text: string`; returns `PytestSettings | undefined`.*

- Computes `words` as `(value: string) => [...value.matchAll(/"([^"]+)"|'([^']+)'|(\S+)/g)].map((m) => m[1…`.
- **If** `name.endsWith(".toml")`:
  - **Tries the following:**
    - Calls `parseToml(text)` (as `toml`).
    - Computes `table` as `name === "pyproject.toml" ? (isRecord(toml.tool) && toml.tool.pytest) : toml.pytest`.
    - Returns `name === "pyproject.toml" ? undefined : { paths: [], addopts: "" }` if `!isRecord(table)`.
    - Computes `{ pythonpath, addopts }` as `isRecord(table.ini_options) ? table.ini_options : table`.
    - Computes `paths` as `Array.isArray(pythonpath) ? pythonpath.map(String) : words(String(pythonpath ?? ""))`.
    - Returns `{ paths, addopts: Array.isArray(addopts) ? addopts.join(" ") : String(addopts ?? "") }`.
    **On failure:**
      - Returns `undefined`.
- Computes `section` as `name === "setup.cfg" ? "[tool:pytest]" : "[pytest]"`.
- Calls `text.split(/\r?\n/).map((s) => s.replace(/(?:^|\s)[#;].*$/, "").trimEnd())` (as `lines`).
- Calls `lines.findIndex((s) => s.trim() === section)` (as `start`).
- Computes `settings` as `{ paths: [], addopts: "" }`.
- Returns `name.endsWith("pytest.ini") ? settings : undefined` if `start` is below `0`.
- Computes `collecting` as `""`.
- **For const line of lines.slice(start + 1):**
  - If `line` is missing or false, reads `continue;`.
  - If `line.trimStart().startsWith("[")`, reads `break;`.
  - Calls `/^\s*(\w+)\s*[:=]\s*(.*)$/.exec(line)` (as `key`).
  - If `key` or `!/^\s/.test(line)`, updates `collecting = key?.[1] ?? ""`.
  - Computes `value` as `key?.[2] ?? line`.
  - If `collecting` is "pythonpath", calls `settings.paths.push(...words(value))`.
  - If `collecting` is "addopts", updates `settings.addopts += " " + value`.
- Returns `settings`.

*Source: [cache.ts:1210–1240](../../../../../packages/vibestack/src/qa/cache.ts#L1210-L1240)*

### `volatilePytestOptions(value)`

*Takes `value: string`; returns `boolean`.*

Returns the result of `/(?:^|[\s'"])(?:@|-c|--config-file\b|--(?:lf|last-failed|sw|stepwise)\b|-p(?!\s*no:)|(?…`.

*Source: [cache.ts:1242–1244](../../../../../packages/vibestack/src/qa/cache.ts#L1242-L1244)*

### `pytestPaths(root, dir, memo)`

*Takes `root: string`, `dir: string`, `memo: QaFingerprintMemo`; returns `readonly string[]`.*

- Updates `memo.pythonPaths ??= new Map()`.
- Calls `memo.pythonPaths.get(dir)` (as `cached`).
- Returns `cached` if `cached`.
- Computes `paths` as `undefined`.
- **For const name of PYTEST_CONFIG_FILES:**
  - Calls `path.join(dir, name)` (as `file`).
  - If `!resolveExactWithinRoot(root, file, memo)`, reads `continue;`.
  - Computes `entries` as `pytestSettings(file, memo)?.paths`.
  - **If** `entries`:
    - Updates `paths = entries.map((p) => path.resolve(dir, p))`.
    - Reads `break;`.
- Updates `paths ??= dir === root || path.dirname(dir) === dir ? [] : pytestPath…`.
- Saves `dir` in `memo.pythonPaths`.
- Returns `paths`.

*Source: [cache.ts:1246–1263](../../../../../packages/vibestack/src/qa/cache.ts#L1246-L1263)*

### `resolvePythonModule(base, parts, resolve)`

*Takes `base: string`, `parts: readonly string[]`, `resolve: (candidate: string) => string | undefined`; returns `string | undefined`.*

- **For let len = parts.length; len > 0; len--:**
  - Calls `path.join(base, ...parts.slice(0, len))` (as `stem`).
  - Computes `file` as `resolve(path.join(stem, "__init__.py")) ?? resolve(stem + ".py")`.
  - Returns `file` if `file`.
- Returns `undefined`.

*Source: [cache.ts:1265–1272](../../../../../packages/vibestack/src/qa/cache.ts#L1265-L1272)*

### `extractPythonImports(root, absFile, text, memo, found, aliases?)`

*Takes `root: string`, `absFile: string`, `text: string`, `memo: QaFingerprintMemo`, `found: Set<string>`, `aliases: Map<string, string | null>`; returns `boolean`.*

- Calls `path.dirname(absFile)` (as `dir`).
- Calls `findEnclosingManifestDir(root, absFile, "pyproject.toml")` (as `pyProjectDir`).
- Calls `/(?:^|\/)tests?\/|(?:^|\/)(?:conftest|test_[^/]+|[^/]+_test)\.py$/.test(toPosix(path.re…` (as `testFile`).
- Calls `pytestPaths(root, dir, memo)` (as `configured`).
- Saves `""` in `aliases`.
- Computes `searchBases` as `[...new Set([ ...(testFile && !isFileMemo(path.join(dir, "__init__.py"), memo) ? [d…`.
- Computes `external` as `false`.
- Computes `resolve` as `(candidate: string) => { const rel = toPosix(path.relative(root, candidate)); if (r…`.
- Calls `text.split("\n")` (as `lines`).
- Computes `code` as `scanPythonLines(lines).code`.
- Calls `pythonImports(code)` (as `imports`).
- Calls `pytestPlugins(lines, code)` (as `plugins`).
- **For const module of plugins.modules:**
  - Calls `imports.push({ module })`.
- **For const { module, member } of imports:**
  - Computes `dots` as `/^\.+/.exec(module)?.[0].length ?? 0`.
  - Calls `module.split(".").filter(Boolean)` (as `parts`).
  - Computes `bases` as `dots ? [path.resolve(dir, "../".repeat(dots - 1))] : searchBases`.
  - **For const base of bases:**
    - Calls `resolvePythonModule(base, parts, resolve)` (as `hit`).
    - Computes `child` as `member && resolvePythonModule(base, [...parts, member], resolve)`.
    - **If** `hit` or `child`:
      - If `hit`, calls `found.add(hit)`.
      - If `child`, calls `found.add(child)`.
      - **For let len = 1; len < parts.length; len++:**
        - Calls `resolve(path.join(base, ...parts.slice(0, len), "__init__.py"))` (as `parent`).
        - If `parent`, calls `found.add(parent)`.
      - Reads `break;`.
- Returns `external || plugins.dynamic || imports.some(({ binding }) => binding === "pytest_plugins")`.

*Source: [cache.ts:1274–1332](../../../../../packages/vibestack/src/qa/cache.ts#L1274-L1332)*

### `getSolidityRemappings(projectDir, memo)`

*Takes `projectDir: string`, `memo: QaFingerprintMemo`; returns `readonly [string, string][]`.*

- Updates `memo.solidityRemappings ??= new Map()`.
- Calls `memo.solidityRemappings.get(projectDir)` (as `cached`).
- Returns `cached` if `cached` is present.
- Computes `entries` as `[]`.
- Computes `addLine` as `(raw: string) => { const trimmed = raw.trim(); if (!trimmed || trimmed.startsWith("…`.
- Calls `path.join(projectDir, "remappings.txt")` (as `remapFile`).
- **If** `fs.existsSync(remapFile)`:
  - **Tries the following:**
    - **For const line of fs.readFileSync(remapFile, "utf8").split(/\r?\n/):**
      - Calls `addLine(line)`.
    **On failure:** handles it with ``.
- Calls `path.join(projectDir, "foundry.toml")` (as `foundryFile`).
- **If** `fs.existsSync(foundryFile)`:
  - **Tries the following:**
    - Calls `fs.readFileSync(foundryFile, "utf8")` (as `text`).
    - Calls `/\bremappings\s*=\s*\[([\s\S]*?)\]/.exec(text)` (as `m`).
    - **If** `m`:
      - **For const s of m[1]!.matchAll(/["']([^"']+)["']/g):**
        - Calls `addLine(s[1]!)`.
    **On failure:** handles it with ``.
- Calls `entries.sort((a, b) => b[0].length - a[0].length)`.
- Saves `projectDir` in `memo.solidityRemappings`.
- Returns `entries`.

*Source: [cache.ts:1334–1371](../../../../../packages/vibestack/src/qa/cache.ts#L1334-L1371)*

### `extractSolidityImports(root, absFile, text, memo, found)`

*Takes `root: string`, `absFile: string`, `text: string`, `memo: QaFingerprintMemo`, `found: Set<string>`.*

- Computes `foundryDir` as `findEnclosingManifestDir(root, absFile, "foundry.toml") ?? root`.
- Calls `getSolidityRemappings(foundryDir, memo)` (as `remappings`).
- Computes `solImportRe` as `/^\s*import\s+(?:[^;"']+\s+from\s+)?["']([^"']+)["']\s*;/gm`.
- **For const match of text.matchAll(solImportRe):**
  - Calls `match[1]!.trim()` (as `spec`).
  - If `spec` is missing or false, reads `continue;`.
  - **If** `spec.startsWith("./")` or `spec.startsWith("../")`:
    - Calls `resolveExactWithinRoot(root, path.resolve(path.dirname(absFile), spec), memo)` (as `hit`).
    - If `hit`, calls `found.add(hit)`.
    - Reads `continue;`.
  - Computes `mapped` as `undefined`.
  - **For const [prefix, target] of remappings:**
    - **If** `spec.startsWith(prefix)`:
      - Updates `mapped = path.resolve(foundryDir, target + spec.slice(prefix.length))`.
      - Reads `break;`.
  - Computes `candidate` as `mapped ?? path.resolve(foundryDir, spec)`.
  - Calls `resolveExactWithinRoot(root, candidate, memo)` (as `hit`).
  - If `hit`, calls `found.add(hit)`.

*Source: [cache.ts:1373–1403](../../../../../packages/vibestack/src/qa/cache.ts#L1373-L1403)*

### `gradleDirs(root, absFile, memo)`

*Takes `root: string`, `absFile: string`, `memo: QaFingerprintMemo`; returns `{ moduleDir: any; projectDir: any; }`.*

- Computes `moduleDir` as `undefined`.
- Returns `{ moduleDir: root, projectDir: root }` if `!toRelWithinRoot(root, absFile)`.
- **For let dir = path.dirname(absFil…; ; dir = path.dirname(dir):**
  - Computes `has` as `(name: string) => isFileMemo(path.join(dir, name), memo) || isFileMemo(path.join(di…`.
  - If `moduleDir` is missing or false and `has("build.gradle")`, updates `moduleDir = dir`.
  - Returns `{ moduleDir: moduleDir ?? dir, projectDir: dir }` if `has("settings.gradle")` or `dir` is `root` or `path.dirname(dir)` is `dir`.

*Source: [cache.ts:1405–1413](../../../../../packages/vibestack/src/qa/cache.ts#L1405-L1413)*

### `targetSources(root, absFile, memo)`

*Takes `root: string`, `absFile: string`, `memo: QaFingerprintMemo`; returns `readonly string[]`.*

Calls `absFile.endsWith(".swift")` (as `swift`), computes `targetDir` as `swift ? findEnclosingManifestDir(root, absFile, "Package.swift") ?? root : gradleDi…`, computes `pattern` as `swift ? "Sources/**/*.swift" : "src/main/{java,kotlin}/**/*.{java,kt}"`, and returns the result of `moduleSources(root, targetDir, pattern, memo)`.

*Source: [cache.ts:1415–1422](../../../../../packages/vibestack/src/qa/cache.ts#L1415-L1422)*

### `moduleSources(root, targetDir, pattern, memo)`

*Takes `root: string`, `targetDir: string`, `pattern: string`, `memo: QaFingerprintMemo`; returns `readonly string[]`.*

- Updates `memo.targetModuleFiles ??= new Map()`.
- Computes `key` as ``${targetDir}\0${pattern}``.
- Calls `memo.targetModuleFiles.get(key)` (as `cached`).
- Returns `cached` if `cached` is present.
- Computes `out` as `[]`.
- **For const entry of fs.globSync(pattern, { cwd: targetDir, withFileTy…:**
  - If `!entry.isFile()`, reads `continue;`.
  - Calls `resolveExactWithinRoot(root, path.join(entry.parentPath, entry.name), memo)` (as `hit`).
  - If `hit`, calls `out.push(hit)`.
- Calls `out.sort()`.
- Saves `key` in `memo.targetModuleFiles`.
- Returns `out`.

*Source: [cache.ts:1424–1443](../../../../../packages/vibestack/src/qa/cache.ts#L1424-L1443)*

### `extractDirectImports(root, absFile, text, memo?, aliases?)`

Extract direct local/workspace/module dependencies of a source or test file across all supported languages.

*Takes `root: string`, `absFile: string`, `text: string`, `memo: QaFingerprintMemo`, `aliases: Map<string, string | null>`; returns `{ files: string[]; hasUnresolvedImport: boolean; }`.*

- Computes `resolvedRoot` as `memo?.root ?? fs.realpathSync(path.resolve(root))`.
- Computes `activeMemo` as `memo ?? createQaFingerprintMemo(undefined, resolvedRoot)`.
- Computes `found` as `new Set<string>()`.
- Computes `hasUnresolvedImport` as `false`.
- Calls `path.extname(absFile).toLowerCase()` (as `ext`).
- **If** `ext` is ".rs":
  - Calls `rustCodeLines(text).join("\n")` (as `code`).
  - Updates `hasUnresolvedImport = extractRustImports(resolvedRoot, absFile, code, text, activ…`.
  - **For const include of rustIncludes(text, code):**
    - Calls `resolveRustInclude(resolvedRoot, absFile, include)` (as `asset`).
    - Computes `target` as `asset && resolveExactWithinRoot(resolvedRoot, asset, activeMemo)`.
    - If `target`, calls `found.add(target)`.
    - If `target` is missing or false or `include?.source` and `!target.endsWith(".rs")`, updates `hasUnresolvedImport = true`.
- **Otherwise:**
  - **If** `ext` is ".py":
    - Updates `hasUnresolvedImport = extractPythonImports(resolvedRoot, absFile, text, activeMem…`.
  - **Otherwise:**
    - **If** `ext` is ".sol":
      - Calls `extractSolidityImports(resolvedRoot, absFile, text, activeMemo, found)`.
    - **Otherwise:**
      - **If** `TARGET_MODULE_FILE.test(absFile)`:
        - Calls `toRelWithinRoot(resolvedRoot, absFile)` (as `self`).
        - **For const file of targetSources(resolvedRoot, absFile, activeMemo):**
          - If `file` is not `self`, calls `found.add(file)`.
      - **Otherwise:**
        - **For const pattern of [FROM_IMPORT_RE, SIDE_EFFECT_IMPORT_RE, CALL_IMPO…:**
          - Updates `pattern.lastIndex = 0`.
          - **For const match of text.matchAll(pattern):**
            - Computes `spec` as `match[2]`.
            - **If** `spec.startsWith("./")` or `spec.startsWith("../")`:
              - Calls `resolveLocalImport(resolvedRoot, absFile, spec, activeMemo)` (as `target`).
              - Saves `spec` in `aliases`.
              - **If** `target`:
                - Calls `found.add(target)`.
              - **Otherwise:**
                - Updates `hasUnresolvedImport = true`.
            - **Otherwise:**
              - Computes `name` as `spec.split("?", 1)[0]`.
              - Calls `bareImportTargets(resolvedRoot, absFile, name, activeMemo)` (as `targets`).
              - Saves `name` in `aliases`.
              - **For const target of targets:**
                - Calls `found.add(target)`.
- Returns `{ files: [...found].sort(), hasUnresolvedImport }`.

*Source: [cache.ts:1446–1496](../../../../../packages/vibestack/src/qa/cache.ts#L1446-L1496)*

### `directImportsOf(root, file, memo)`

*Takes `root: string`, `file: string`, `memo: QaFingerprintMemo`; returns `readonly string[]`.*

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
- Computes `disk` as `memo.disk`.
- **If** `disk`:
  - Calls `statStampMemo(abs, memo)` (as `stampInfo`).
  - Calls `ownGet(disk.index.files, file)` (as `existing`).
  - **If** `stampInfo` and `existing` and `existing.settled` and `existing.stamp` is `stampInfo.stamp` and `existing.workspaceSig` is `workspaceSig` and `existing.direc…`:
    - Saves `abs` in `memo.fileDigests`.
    - Saves `file` in `memo.directImports`.
    - Returns `existing.directImports`.
- Computes `buf` as `undefined`.
- **Tries the following:**
  - Updates `buf = fs.readFileSync(abs)`.
  **On failure:**
    - Saves `file` in `memo.directImports`.
    - Returns `[]`.
- Calls `createHash("sha256").update(buf).digest("hex")` (as `sha256`).
- Saves `abs` in `memo.fileDigests`.
- Calls `buf.toString("utf8")` (as `text`).
- Computes `aliases` as `new Map<string, string | null>()`.
- Calls `extractDirectImports(root, abs, text, memo, aliases)` — Extract direct local/workspace/module dependencies of a source or test file across all supported languages. (as `imports`).
- Computes `result` as `imports.files`.
- Computes `dynamic` as `file.endsWith(".rs") && (text.includes("env") || path.basename(file) === "build.rs"…`.
- Computes `hasUnresolvedImport` as `imports.hasUnresolvedImport || !!dynamic`.
- **If** `hasUnresolvedImport` and `file.endsWith(".rs")` or `file.endsWith(".py")`:
  - Computes `reason` as `file.endsWith(".py") ? "cannot safely track external Python imports or dynamic pyte…`.
  - Saves `file` in `(memo.unresolvedInput ??= new Map())`.
- Saves `file` in `memo.directImports`.
- **If** `disk`:
  - Calls `statStampMemo(abs, memo)` (as `stampInfo`).
  - **If** `stampInfo`:
    - Calls `ownGet(disk.index.files, file)` (as `existing`).
    - Computes `unchanged` as `existing && existing.stamp === stampInfo.stamp && existing.settled === stampInfo.se…`.
    - **If** `unchanged` is missing or false:
      - Computes `next` as `{ ...(existing && existing.stamp === stampInfo.stamp ? existing : {}), stamp: stamp…`.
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

*Takes `root: string`, `seedFiles: readonly string[]`, `maxDepth: number`, `memo: QaFingerprintMemo`; returns `ClosureResult`.*

- Calls `[...new Set(seedFiles.map((raw) => raw.replaceAll("\\", "/")))].sort()` (as `canonicalSeeds`).
- Computes `seedKey` as ``${maxDepth}\0${canonicalSeeds.join("\0")}``.
- Calls `memo.closures.get(seedKey)` (as `cached`).
- Returns `cached` if `cached` is present.
- Computes `epoch` as `(memo.visitEpoch ?? 0) + 1`.
- Updates `memo.visitEpoch = epoch`.
- Computes `ensureCapacity` as `(id: number) => { let marks = memo.visitMarks; if (!marks || marks.length <= id) { …`.
- Computes `queueIds` as `[]`.
- Computes `queueDepths` as `[]`.
- Computes `visitedIds` as `[]`.
- Computes `pkgIdxSet` as `new Set<number>()`.
- **For const file of canonicalSeeds:**
  - Calls `internFileId(root, file, memo)` (as `id`).
  - Calls `ensureCapacity(id)` (as `marks`).
  - **If** `marks[id]` is not `epoch`:
    - Updates `marks[id] = epoch`.
    - Calls `visitedIds.push(id)`.
    - Calls `queueIds.push(id)`.
    - Calls `queueDepths.push(0)`.
    - Computes `pkgIdx` as `memo.idToPkgIdx[id]`.
    - If `pkgIdx` is at least `0`, calls `pkgIdxSet.add(pkgIdx)`.
- **For let i = 0; i < queueIds.length; i++:**
  - Computes `id` as `queueIds[i]`.
  - Computes `depth` as `queueDepths[i]`.
  - If `depth` is at least `maxDepth`, reads `continue;`.
  - Calls `TARGET_MODULE_FILE.test(memo.idToFile[id])` (as `wholeModule`).
  - **For const targetId of directImportIdsOf(root, id, memo):**
    - Calls `ensureCapacity(targetId)` (as `marks`).
    - **If** `marks[targetId]` is not `epoch`:
      - Updates `marks[targetId] = epoch`.
      - Calls `visitedIds.push(targetId)`.
      - **If** `wholeModule` is missing or false:
        - Calls `queueIds.push(targetId)`.
        - Calls `queueDepths.push(depth + 1)`.
      - Computes `pkgIdx` as `memo.idToPkgIdx[targetId]`.
      - If `pkgIdx` is at least `0`, calls `pkgIdxSet.add(pkgIdx)`.
- Calls `visitedIds.sort((a, b) => { const fa = memo.idToFile[a]; const fb = memo.idToFile[b]; r…`.
- Computes `files` as `new Array<string>(visitedIds.length)`.
- Computes `chunks` as `new Array<string>(visitedIds.length)`.
- **For let i = 0; i < visitedIds.length; i++:**
  - Computes `id` as `visitedIds[i]`.
  - Updates `files[i] = memo.idToFile[id]`.
  - Updates `chunks[i] = digestLineForId(root, id, memo)`.
- Computes `entry` as `{ files, codeChunk: chunks.join(""), pkgIndices: [...pkgIdxSet], }`.
- Saves `seedKey` in `memo.closures`.
- Returns `entry`.

*Source: [cache.ts:1602–1684](../../../../../packages/vibestack/src/qa/cache.ts#L1602-L1684)*

### `collectEmulatorFilesWithChunk(root, manifestRelPath, memo)`

*Takes `root: string`, `manifestRelPath: string`, `memo: QaFingerprintMemo`; returns `{ files: readonly string[]; chunk: string; }`.*

- Calls `manifestRelPath.replaceAll("\\", "/").trim()` (as `normalized`).
- Calls `memo.emulators.get(normalized)` (as `cached`).
- Returns `cached` if `cached` is present.
- Calls `path.resolve(root, normalized)` (as `absManifest`).
- Computes `manifestRel` as `path.isAbsolute(normalized) || path.win32.isAbsolute(normalized) ? undefined : toRe…`.
- **If** `manifestRel` is missing or false or `!isFileMemo(absManifest, memo)`:
  - Computes `empty` as `{ files: [] as readonly string[], chunk: "" }`.
  - Saves `normalized` in `memo.emulators`.
  - Returns `empty`.
- Calls `realPathMemo(absManifest, memo)` (as `realManifest`).
- **If** `realManifest` is missing or false or `!toRelWithinRoot(root, realManifest)`:
  - Computes `empty` as `{ files: [] as readonly string[], chunk: "" }`.
  - Saves `normalized` in `memo.emulators`.
  - Returns `empty`.
- Computes `files` as `new Set<string>([manifestRel])`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(absManifest, "utf8"))` (as `raw`).
  - Computes `entries` as `raw && typeof raw === "object" && Array.isArray((raw as { entries?: unknown }).entr…`.
  - **For const entry of entries:**
    - If `entry` is missing or false or `entry` is not an object, reads `continue;`.
    - Computes `list` as `(entry as { files?: unknown }).files`.
    - If `!Array.isArray(list)`, reads `continue;`.
    - **For const file of list:**
      - If `file` is not a string or `!file.trim()`, reads `continue;`.
      - Calls `file.replaceAll("\\", "/").trim()` (as `clean`).
      - If `path.isAbsolute(clean)` or `path.win32.isAbsolute(clean)`, reads `continue;`.
      - Calls `path.resolve(root, clean)` (as `absFile`).
      - Calls `toRelWithinRoot(root, absFile)` (as `relFile`).
      - If `relFile` is missing or false, reads `continue;`.
      - **If** `isFileMemo(absFile, memo)`:
        - Calls `realPathMemo(absFile, memo)` (as `realFile`).
        - If `realFile` is missing or false or `!toRelWithinRoot(root, realFile)`, reads `continue;`.
      - Calls `files.add(relFile)`.
  **On failure:** handles it with ``.
- Calls `[...files].sort()` (as `sorted`).
- Computes `chunk` as `""`.
- **For const file of sorted:**
  - Updates `chunk += `\0EMULATOR\0${file}\0${fileDigestMemo(root, path.join(root…`.
- Computes `computed` as `{ files: sorted, chunk }`.
- Saves `normalized` in `memo.emulators`.
- Returns `computed`.

*Source: [cache.ts:1686–1747](../../../../../packages/vibestack/src/qa/cache.ts#L1686-L1747)*

### `computeSpecSectionHash(story, ownerSpec, specs, memo)`

*Takes `story: Pick<QaStory, "id" | "spec" | "title" | "prose"…`, `ownerSpec: Spec | undefined`, `specs: readonly Spec[]`, `memo: QaFingerprintMemo`; returns `string`.*

- Calls `memo.specSectionHashes.get(story.id)` (as `cached`).
- Returns `cached` if `cached` is present.
- Calls `createHash("sha256")` (as `hash`).
- Calls `hash.update(JSON.stringify(["vibestack-qa-v1", QA_SCHEMA_VERSION, story.id, story.spec,…`.
- Calls `hash.update("\0PROSE\0")`.
- Calls `hash.update(story.prose.replace(/\r\n/g, "\n").trim())`.
- Calls `[...story.rules].sort((a, b) => a.key.localeCompare(b.key))` (as `sortedRules`).
- **For const rule of sortedRules:**
  - Calls `hash.update("\0RULE\0")`.
  - Calls `hash.update(JSON.stringify([rule.key, rule.prose.replace(/\r\n/g, "\n").trim(), rule.co…`.
- **If** `ownerSpec` and `sortedRules.length`:
  - Calls `memo.ownerRulesBySpec.get(story.spec)` (as `ownerRulesByKey`).
  - **If** `ownerRulesByKey` is missing or false:
    - Updates `ownerRulesByKey = new Map(ownerSpec.rules.map((r) => [r.key, r]))`.
    - Saves `story.spec` in `memo.ownerRulesBySpec`.
  - Computes `depMap` as `new Map<string, string>()`.
  - **For const rule of sortedRules:**
    - Computes `canonicalRule` as `ownerRulesByKey.get(rule.key) ?? rule`.
    - **For const dep of dependencies(ownerSpec, canonicalRule, specs):**
      - Computes `key` as ``${dep.spec.file}\0${dep.rule.key}``.
      - If `depMap` does not contain `key`, saves `key` in `depMap`.
  - **For const [depKey, depCode] of [...depMap.entries()].sort(([a], [b]) => a.locale…:**
    - Calls `hash.update("\0RULE_DEP\0")`.
    - Calls `hash.update(JSON.stringify([depKey, depCode]))`.
- Calls `hash.digest("hex")` (as `digest`).
- Saves `story.id` in `memo.specSectionHashes`.
- Returns `digest`.

*Source: [cache.ts:1749–1792](../../../../../packages/vibestack/src/qa/cache.ts#L1749-L1792)*

### `scriptConfigInputs(root, files, memo)`

*Takes `root: string`, `files: readonly string[]`, `memo: QaFingerprintMemo`; returns `string[]`.*

- Updates `memo.scriptConfigurations ??= new Map()`.
- Computes `dirs` as `new Set<string>()`.
- **For const file of files:**
  - If `!/\.(?:[cm]?[jt]sx?|vibex?)$/.test(file)`, reads `continue;`.
  - Calls `toPosix(file).split("/")` (as `parts`).
  - **For parts.pop():**
    - Calls `parts.join("/")` (as `dir`).
    - If `dirs` already contains `dir`, reads `break;`.
    - Calls `dirs.add(dir)`.
- Computes `inputs` as `new Set<string>()`.
- **For const dir of dirs:**
  - Calls `memo.scriptConfigurations.get(dir)` (as `cached`).
  - **If** `cached`:
    - **For const file of cached:**
      - Calls `inputs.add(file)`.
    - Reads `continue;`.
  - Computes `found` as `new Set<string>()`.
  - Computes `include` as `(absolute: string) => { const file = resolveExactWithinRoot(root, absolute, memo); …`.
  - **For const name of [...VITEST_CONFIG_NAMES, "tsconfig.json", "tsconf…:**
    - Calls `include(path.join(root, dir, name))`.
  - Calls `path.join(root, dir, "public")` (as `publicDir`).
  - Computes `responses` as `fs.lstatSync(publicDir, { throwIfNoEntry: false })?.isDirectory() ? filesUnder(publ…`.
  - **For const name of ["index.html", "tokens.json", "public/_headers", …:**
    - Calls `resolveExactWithinRoot(root, path.join(root, dir, name), memo)` (as `file`).
    - If `file`, calls `found.add(file)`.
  - Saves `dir` in `memo.scriptConfigurations`.
  - **For const file of found:**
    - Calls `inputs.add(file)`.
- Returns `[...inputs]`.

*Source: [cache.ts:1794–1877](../../../../../packages/vibestack/src/qa/cache.ts#L1794-L1877)*

### `collectStoryConfigAndLock(root, story, pkgIndices, closureFiles, memo)`

*Takes `root: string`, `story: QaStory`, `pkgIndices: readonly number[]`, `closureFiles: readonly string[]`, `memo: QaFingerprintMemo`; returns `{ configFiles: string[]; configChunk: string; lockDigest: string; configIssue?: string; }`.*

- Computes `dirs` as `new Set<string>([""])`.
- If `story.owner`, calls `dirs.add(`${story.owner}/`)`.
- If `memo.workspaceList` is missing or false, calls `getWorkspaceMap(root, memo)`.
- Computes `wsList` as `memo.workspaceList ?? []`.
- Computes `workspaceDirs` as `new Set<string>([root])`.
- If `story.owner`, calls `workspaceDirs.add(path.join(root, story.owner))`.
- Updates `memo.codeDirs ??= discoverCodeDirs(root)`.
- **For const file of [...story.srcFiles, ...story.testFiles, ...story.…:**
  - Calls `longestCodeDirPrefix(file, memo.codeDirs)` (as `prefix`).
  - If `prefix`, calls `dirs.add(prefix)`.
  - **If** `/\.(?:kt|java)$/.test(file)`:
    - Calls `gradleDirs(root, path.join(root, file), memo)` (as `{ projectDir, moduleDir }`).
    - **For const dir of [projectDir, moduleDir]:**
      - If `dir` is not `root`, calls `dirs.add(toPosix(path.relative(root, dir)) + "/")`.
- **For const idx of pkgIndices:**
  - Computes `pkg` as `wsList[idx]`.
  - If `pkg` is missing or false, reads `continue;`.
  - Calls `dirs.add(`${pkg.relDir}/`)`.
  - Calls `workspaceDirs.add(pkg.absDir)`.
- Calls `story.testFiles.some((file) => file.endsWith(".rs"))` (as `rust`).
- **If** `rust`:
  - **For const file of closureFiles:**
    - If `file.endsWith("/Cargo.toml")`, calls `dirs.add(path.posix.dirname(file) + "/")`.
- Calls `story.testFiles.some((file) => file.endsWith(".py"))` (as `python`).
- Calls `story.testFiles.some((file) => /\.(?:[cm]?[jt]sx?|vibex?)$/.test(file))` (as `node`).
- Calls `story.testFiles.some((file) => /\.(?:kt|java)$/.test(file))` (as `jvm`).
- Computes `gradleTests` as `new Map<string, NonNullable<ReturnType<typeof gradleTarget>>>()`.
- **If** `jvm`:
  - **For const file of story.testFiles:**
    - Calls `gradleTarget(root, file)` (as `target`).
    - If `target`, saves `target.moduleDir` in `gradleTests`.
- Computes `testOwners` as `new Set<string>()`.
- Computes `environments` as `new Map<string, string>()`.
- **If** `node`:
  - Computes `inputs` as `memo.workspaceTestFiles ??= new Map()`.
  - **For const file of story.testFiles:**
    - If `!/\.(?:[cm]?[jt]sx?|vibex?)$/.test(file)`, reads `continue;`.
    - Computes `owner` as `findEnclosingManifestDir(root, path.join(root, file), "package.json") ?? root`.
    - If `inputs` does not contain `owner`, saves `owner` in `inputs`.
    - Calls `inputs.get(owner)` (as `files`).
    - Calls `testEnvDigest(owner, root)` (as `env`).
    - **If** `files` is missing or false or `env` is missing:
      - Saves `file` in `(memo.unresolvedInput ??= new Map())`.
    - **Otherwise:**
      - If `files.length`, calls `testOwners.add(owner)`.
      - If `env`, saves `toPosix(path.relative(root, owner))` in `environments`.
- Computes `testEnv` as `environments.size ? JSON.stringify([...environments].sort(([a], [b]) => a.localeCom…`.
- Calls `JSON.stringify([rust, python, node, jvm, [...gradleTests], [...dirs].sort(), [...testOw…` (as `dirsKey`).
- Calls `memo.configChunks.get(dirsKey)` (as `configInfo`).
- **If** `configInfo` is missing or false:
  - Computes `configSet` as `new Set<string>()`.
  - **For const owner of testOwners:**
    - **For const file of memo.workspaceTestFiles?.get(owner) ?? []:**
      - Calls `configSet.add(file)`.
  - Computes `parts` as `[]`.
  - If `node`, calls `parts.push("\0NODE\0" + nodeTestEnvironment() + testEnv)`.
  - If `jvm`, calls `parts.push("\0GRADLE-v2\0")`.
  - Computes `gradleProjects` as `new Set<string>()`.
  - Computes `configIssue` as `undefined`.
  - **For const { dir, moduleDir, task, catal… of gradleTests.values():**
    - Calls `gradleProjects.add(dir)`.
    - Calls `gradleProjects.add(moduleDir)`.
    - If `unresolvedAlias`, updates `configIssue ??= "cannot resolve Gradle plugin alias in " + (toPosix(path.re…`.
    - **For const input of [catalog, path.join(dir, "gradle.properties"), pa…:**
      - If `!isFileMemo(input, memo)`, reads `continue;`.
      - Calls `resolveExactWithinRoot(root, input, memo)` (as `file`).
      - **If** `file`:
        - Calls `configSet.add(file)`.
      - **Otherwise:**
        - Updates `configIssue ??= "cannot safely track external Gradle input " + path.basenam…`.
    - Computes `sets` as `task.endsWith(":testDebugUnitTest") ? "{test,debug,testDebug}" : "test"`.
    - **For const file of moduleSources(root, moduleDir, `src/${sets}/{java…:**
      - Calls `configSet.add(file)`.
  - If `python`, calls `parts.push("\0PYTEST-v3\0" + targetEnvironment("python"))`.
  - **If** `rust`:
    - Calls `parts.push("\0CARGO-v2\0" + targetEnvironment("rust"))`.
    - Computes `settings` as `new Set([...dirs].flatMap((dir) => rustSettingsFiles(path.join(root, dir), true)))`.
    - **For const file of settings:**
      - Calls `toRelWithinRoot(root, file)` (as `rel`).
      - **If** `rel`:
        - Calls `configSet.add(rel)`.
      - **Otherwise:**
        - Updates `configIssue ??= untrackedRustInput(root, file)`.
        - Calls `parts.push(`\0RUST\0${path.basename(file)}\0${fileDigestIfExists(file)}`)`.
  - **For const dir of dirs:**
    - **For const name of STORY_CONFIG_FILES:**
      - Computes `rel` as ``${dir}${name}``.
      - If `isFileMemo(path.join(root, rel), memo)`, calls `configSet.add(rel)`.
  - Calls `[...configSet].sort()` (as `configFiles`).
  - **For const file of configFiles:**
    - If `rust`, updates `configIssue ??= untrackedRustInput(root, path.join(root, file))`.
    - **If** `gradleProjects.size` and `/(?:^|\/)build\.gradle(?:\.kts)?$/.test(file)` and `gradleProjects.has(path.dirname(path.join(root, file)))`:
      - Calls `jvmSource(fs.readFileSync(path.join(root, file), "utf8"))` (as `{ code }`).
      - If `/\b(?:sourceSets|srcDirs?|setSrcDirs)\b/.test(code)`, updates `configIssue ??= "cannot safely track custom source sets in " + file`.
    - Calls `parts.push(`\0CONFIG\0${file}\0${fileDigestMemo(root, path.join(root, file), memo)}`)`.
  - Calls `parts.join("")` (as `configChunk`).
  - Updates `configInfo = { configFiles, configChunk, configIssue }`.
  - Saves `dirsKey` in `memo.configChunks`.
- If `memo.lockFile` is missing, updates `memo.lockFile = packageManager(root).lock ?? null`.
- Computes `lockDigest` as `""`.
- **If** `memo.lockFile`:
  - Calls `[...workspaceDirs].sort()` (as `sortedDirs`).
  - Calls `sortedDirs.join("\0")` (as `key`).
  - Calls `memo.lockSlices.get(key)` (as `cached`).
  - **If** `cached` is present:
    - Updates `lockDigest = cached`.
  - **Otherwise:**
    - Tries to updates `lockDigest = lockSliceDigest(memo.lockFile, sortedDirs)`; if that fails, updates `lockDigest = fileDigestMemo(root, memo.lockFile, memo)`.
    - Saves `key` in `memo.lockSlices`.
- Computes `polyglotLockFiles` as `[]`.
- **For const dir of [...dirs].sort():**
  - **For const name of POLYGLOT_LOCK_FILES:**
    - Computes `rel` as ``${dir}${name}``.
    - If `isFileMemo(path.join(root, rel), memo)`, calls `polyglotLockFiles.push(rel)`.
- **If** `polyglotLockFiles` is non-empty:
  - Calls `createHash("sha256")` (as `lockHash`).
  - If `lockDigest`, calls `lockHash.update(`node:${lockDigest}\0`)`.
  - **For const rel of polyglotLockFiles.sort():**
    - Calls `lockHash.update(`poly:${rel}\0${fileDigestMemo(root, path.join(root, rel), memo)}\0`)`.
  - Updates `lockDigest = lockHash.digest("hex")`.
- Returns `{ configFiles: polyglotLockFiles.length > 0 ? [...new Set([...configInfo.configFiles, ...…`.

*Source: [cache.ts:1879–2044](../../../../../packages/vibestack/src/qa/cache.ts#L1879-L2044)*

### `computeStoryFingerprint(root, story, options)`

Compute a content-addressed SHA-256 fingerprint for a single story over: - QA schema version, - Story prose, rules under the story, rule dependencies in shared domain/imported specs, and imported spec files, - Citing `src/`, `test/`, and `qa/` files plus their local & workspace imports, - Owning `package.json`, `tsconfig.json`, `vitest.config.*`, and lockfile slice digest, - `emulators/manifest.json` and its referenced emulator files (if present).

*Takes `root: string`, `story: QaStory`, `options: StoryFingerprintOptions`; returns `StoryFingerprintResult`.*

- Computes `resolvedRoot` as `options.memo?.root ?? fs.realpathSync(path.resolve(root))`.
- Computes `maxDepth` as `options.maxImportDepth ?? Number.MAX_SAFE_INTEGER`.
- Computes `manifestPath` as `options.emulatorManifest ?? DEFAULT_EMULATOR_MANIFEST`.
- Calls `options.memo?.specSectionHashes.get(story.id)` (as `precomputedSpecHash`).
- Computes `specs` as `precomputedSpecHash !== undefined ? (options.specs ?? options.memo?.specs ?? []) : …`.
- Computes `memo` as `options.memo ?? createQaFingerprintMemo(specs, resolvedRoot)`.
- **If** `precomputedSpecHash` is missing and `memo.specsByFile.size` is `0` and `specs` is non-empty:
  - **For const spec of specs:**
    - Saves `spec.file` in `memo.specsByFile`.
- Calls `memo.specsByFile.get(story.spec)` (as `ownerSpec`).
- Computes `specSectionHash` as `precomputedSpecHash ?? computeSpecSectionHash(story, ownerSpec, specs, memo)`.
- Calls `collectEmulatorFilesWithChunk(resolvedRoot, manifestPath, memo)` (as `emulatorData`).
- Computes `seedFiles` as `[...story.srcFiles, ...story.testFiles, ...story.qaFiles, ...story.prototypeFiles, …`.
- Calls `seedFiles.push(...scriptConfigInputs(resolvedRoot, seedFiles, memo))`.
- Computes `pytestIssue` as `undefined`.
- **For const file of story.testFiles:**
  - **If** `file.endsWith(".rs")`:
    - Calls `rustTestModule(path.join(resolvedRoot, file))` (as `module`).
    - **If** `module`:
      - **For const entry of module.entries:**
        - Calls `seedFiles.push(toPosix(path.relative(resolvedRoot, entry)))`.
  - If `!file.endsWith(".py")`, reads `continue;`.
  - If `process.env.PYTEST_PLUGINS` or `volatilePytestOptions(process.env.PYTEST_ADDOPTS ?? "")`, updates `pytestIssue = "cannot safely track pytest options from PYTEST_ADDOPTS or …`.
  - Calls `file.split("/")` (as `parts`).
  - **For parts.pop():**
    - **For const config of [...PYTEST_CONFIG_FILES, "__init__.py", "conftest…:**
      - Calls `[...parts, config].join("/")` (as `rel`).
      - Calls `path.join(resolvedRoot, rel)` (as `abs`).
      - If `!isFileMemo(abs, memo)`, reads `continue;`.
      - **If** `!resolveExactWithinRoot(resolvedRoot, abs, memo)`:
        - Updates `pytestIssue ??= "cannot safely track external pytest input " + rel + ". Rer…`.
        - Reads `continue;`.
      - Calls `seedFiles.push(rel)`.
      - If `pytestIssue` is missing or false and `PYTEST_CONFIG_FILES` already contains `config` and `volatilePytestOptions(pytestSettings(abs, memo)?.addopts ?? "")`, updates `pytestIssue = "cannot safely track pytest addopts in " + rel + ". Rerun t…`.
- Calls `[...new Set(seedFiles.map((raw) => raw.replaceAll("\\", "/")))].sort()` (as `canonicalSeeds`).
- Calls `JSON.stringify([canonicalSeeds, story.journeyFiles])` (as `seedKey`).
- Computes `importedSpecParts` as `[]`.
- **For const importedSpec of story.importedSpecs:**
  - Calls `located(resolvedRoot, importedSpec)` (as `abs`).
  - Calls `importedSpecParts.push(`\0IMPORT_SPEC\0${importedSpec}\0${fileDigestMemo(resolvedRoot, …`.
- Calls `importedSpecParts.join("")` (as `importedSpecsChunk`).
- Computes `buildTrackedFiles` as `( closureFiles: readonly string[], configFiles: readonly string[], emulatorFiles: r…`.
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
- Computes `closureFiles` as `[...closure.files]`.
- Computes `emulatorFiles` as `[...emulatorData.files]`.
- Calls `buildTrackedFiles(closureFiles, configFiles, emulatorFiles)` (as `trackedFiles`).
- Computes `unresolved` as `memo.unresolvedInput && closureFiles.find((file) => memo.unresolvedInput!.has(file))`.
- Computes `unresolvedInput` as `unresolved ? memo.unresolvedInput!.get(unresolved) : configIssue ?? pytestIssue`.
- Returns `{ fingerprint, closureFiles, emulatorFiles, trackedFiles, ...(unresolvedInput ? { unresol…`.

*Source: [cache.ts:2054–2180](../../../../../packages/vibestack/src/qa/cache.ts#L2054-L2180)*

### `collectSpecConfigStamps(root, specDir, memo)`

*Takes `root: string`, `specDir: string`, `memo: QaFingerprintMemo`; returns `Record<string, string>`.*

- Computes `out` as `{}`.
- Computes `recordStamp` as `(rel: string) => { const info = statStampMemo(path.join(root, rel), memo); out[rel]…`.
- Calls `recordStamp("package.json")`.
- Calls `recordStamp("vibestack.json")`.
- **For const ownerDir of Object.values(loadConfig(root).spec.owners):**
  - **For const manifestName of OWNER_MANIFEST_FILES:**
    - Calls `recordStamp(`${ownerDir}/${manifestName}`)`.
  - Updates `out[`${ownerDir}/${specDir}`] = fs.existsSync(path.join(root, ownerDir, specDir)) ? "1" : "…`.
- Calls `path.join(root, specDir)` (as `specRoot`).
- **If** `fs.existsSync(specRoot)`:
  - **Tries the following:**
    - **For const entry of fs.readdirSync(specRoot, { withFileTypes: true }):**
      - If `!entry.isDirectory()`, reads `continue;`.
      - **For const base of [`apps/${entry.name}`, `packages/${entry.name}`]:**
        - Calls `recordStamp(`${base}/package.json`)`.
        - Updates `out[`${base}/${specDir}`] = fs.existsSync(path.join(root, base, specDir)) ? "1" : "0"`.
    **On failure:** handles it with ``.
- Returns `out`.

*Source: [cache.ts:2182–2209](../../../../../packages/vibestack/src/qa/cache.ts#L2182-L2209)*

### `loadSpecStoriesCached(root, memo)`

*Takes `root: string`, `memo: QaFingerprintMemo`; returns `{ baseStories: QaStorySpecBase[]; specs?: readonly Spec[]; }`.*

- Computes `specDir` as `loadConfig(root).spec.dir`.
- Calls `specFiles(root).sort()` (as `projectSpecs`).
- Returns `{ baseStories: [], specs: [] }` if `projectSpecs.length` is missing or false.
- Calls `collectSpecConfigStamps(root, specDir, memo)` (as `configStamps`).
- Computes `disk` as `memo.disk`.
- Computes `cached` as `disk?.index.specIndex`.
- **If** `cached` and `cached.specDir` is `specDir` and `cached.stories.every((story) => Array.isArray(story.citationHeadings))`:
  - Calls `Object.keys(configStamps).sort()` (as `configKeys`).
  - Calls `Object.keys(cached.configStamps).sort()` (as `cachedConfigKeys`).
  - Computes `configMatch` as `configKeys.length === cachedConfigKeys.length && configKeys.every((k, idx) => k ===…`.
  - Calls `Object.keys(cached.specStamps).filter((f) => !isStd(f)).sort()` (as `cachedProjectSpecs`).
  - Computes `specListMatch` as `projectSpecs.length === cachedProjectSpecs.length && projectSpecs.every((f, idx) =>…`.
  - **If** `configMatch` and `specListMatch`:
    - Computes `allStampsValid` as `true`.
    - **For const [specFile, expectedStamp] of Object.entries(cached.specStamps):**
      - Calls `statStampMemo(located(root, specFile), memo)` (as `info`).
      - **If** `info` is missing or false or `info.settled` is missing or false or `info.stamp` is not `expectedStamp`:
        - Updates `allStampsValid = false`.
        - Reads `break;`.
    - **If** `allStampsValid`:
      - Computes `baseStories` as `[]`.
      - **For const item of cached.stories:**
        - Saves `item.id` in `memo.specSectionHashes`.
        - Computes `{ specSectionHash: _hash, ...base }` as `item`.
        - Calls `baseStories.push(base)`.
      - Returns `{ baseStories }`.
- Calls `readSpecs(root)` (as `specs`).
- **For const spec of specs:**
  - Saves `spec.file` in `memo.specsByFile`.
- Calls `extractStoriesFromSpecs(root, specs)` (as `baseStories`).
- Calls `baseStories.map((story) => ({ ...story, specSectionHash: computeSpecSectionHash(story, …` (as `cachedStories`).
- **If** `disk`:
  - Computes `specStamps` as `{}`.
  - **For const spec of specs:**
    - Calls `statStampMemo(located(root, spec.file), memo)` (as `info`).
    - Updates `specStamps[spec.file] = info?.settled ? info.stamp : info ? `unsettled:${info.stamp…`.
  - **If** `Object.keys(specStamps).length` exceeds `0`:
    - Updates `disk.index.specIndex = { specDir, configStamps, specStamps, stories: cachedStories…`.
    - Updates `disk.dirty = true`.
- Returns `{ baseStories, specs }`.

*Source: [cache.ts:2211–2285](../../../../../packages/vibestack/src/qa/cache.ts#L2211-L2285)*

### `scanCitationsCached(root, dirs, memo)`

*Takes `root: string`, `dirs: readonly string[]`, `memo: QaFingerprintMemo`; returns `Citation[]`.*

- Computes `specDir` as `loadConfig(root).spec.dir`.
- Computes `citationsSpecDir` as `"links-v5:" + specDir`.
- Computes `disk` as `memo.disk`.
- Computes `rows` as `[]`.
- **For const dir of dirs:**
  - Calls `path.join(root, dir)` (as `absDir`).
  - If `!fs.existsSync(absDir)`, reads `continue;`.
  - **For const file of packageCode(absDir):**
    - Computes `rel` as ``${dir}${file}``.
    - Calls `path.join(absDir, file)` (as `abs`).
    - Calls `statStampMemo(abs, memo)` (as `stampInfo`).
    - If `stampInfo` is missing or false, reads `continue;`.
    - Computes `existing` as `disk ? ownGet(disk.index.files, rel) : undefined`.
    - **If** `existing` and `existing.settled` and `existing.stamp` is `stampInfo.stamp` and `existing.citationsSpecDir` is `citationsSpecDir` and `existing.citations …`:
      - Saves `abs` in `memo.fileDigests`.
      - **For const item of existing.citations:**
        - Calls `rows.push(item)`.
      - Reads `continue;`.
    - Computes `buf` as `undefined`.
    - Tries to updates `buf = fs.readFileSync(abs)`; if that fails, reads `continue;`.
    - Calls `createHash("sha256").update(buf).digest("hex")` (as `sha256`).
    - Saves `abs` in `memo.fileDigests`.
    - Calls `fileCitations(rel, buf.toString("utf8"), specDir)` (as `items`).
    - **For const item of items:**
      - Calls `rows.push(item)`.
    - **If** `disk`:
      - Computes `next` as `{ ...(existing && existing.stamp === stampInfo.stamp ? existing : {}), stamp: stamp…`.
      - Updates `disk.index.files[rel] = next`.
      - Updates `disk.dirty = true`.
- Returns `rows`.

*Source: [cache.ts:2287–2342](../../../../../packages/vibestack/src/qa/cache.ts#L2287-L2342)*

### `receiptsPath(root)`

*Takes `root: string`; returns `string`.*

Returns the result of `path.join(path.resolve(root), QA_RECEIPTS_FILE)`.

*Source: [cache.ts:2344–2346](../../../../../packages/vibestack/src/qa/cache.ts#L2344-L2346)*

### `withReceiptsLock(root, fn)`

*Takes `root: string`, `fn: () => T`; returns `T`.*

- Calls `path.dirname(receiptsPath(root))` (as `dir`).
- Calls `path.join(dir, "receipts.lock")` (as `lockFile`).
- Computes `deadline` as `performance.now() + RECEIPTS_LOCK_TIMEOUT_MS`.
- Computes `delay` as `10`.
- **For ; ; :**
  - Calls `fs.mkdirSync(dir, { recursive: true })`.
  - Computes `held` as `undefined`.
  - Tries to updates `held = tryLock(lockFile)`; if that fails, throws `error` if `!(error instanceof Error && "code" in error && error.code === "ENOENT")`.
  - **If** `held` is a function:
    - **Runs with guaranteed cleanup:**
      - Returns the result of `fn()`.
      **Always afterwards:** calls `held()`.
  - Computes `remaining` as `deadline - performance.now()`.
  - Throws `Error` if `remaining` is at most `0`.
  - Calls `Atomics.wait(LOCK_SLEEP_BUF, 0, 0, Math.min(remaining, delay))`.
  - Updates `delay = Math.min(200, delay * 2)`.

*Source: [cache.ts:2351–2376](../../../../../packages/vibestack/src/qa/cache.ts#L2351-L2376)*

### `emptyStore(defaultBranch)`

*Takes `defaultBranch: string`; returns `QaReceiptStore`.*

Returns `{ version: QA_SCHEMA_VERSION, defaultBranch, branches: nullProtoRecord<Record<string, QaR…`.

*Source: [cache.ts:2378–2384](../../../../../packages/vibestack/src/qa/cache.ts#L2378-L2384)*

### `readQaReceipts(root)`

Read `.cache/qa/receipts.json`, returning an empty versioned store if absent or invalid.

*Takes `root: string`; returns `QaReceiptStore`.*

- Calls `receiptData(root)` (as `raw`).
- Calls `emptyStore(raw.defaultBranch)` (as `store`).
- **For const [branch, entries] of Object.entries(raw.branches):**
  - If `entries` is missing or false, reads `continue;`.
  - Calls `nullProtoRecord<QaReceipt>()` (as `valid`).
  - **For const [id, value] of Object.entries(entries):**
    - If `validReceipt(value, branch, id)`, updates `valid[id] = value`.
  - Updates `store.branches[branch] = valid`.
- Returns `store`.

*Source: [cache.ts:2387–2399](../../../../../packages/vibestack/src/qa/cache.ts#L2387-L2399)*

### `validReceipt(value, branch, id)`

*Takes `branch: string`, `id: string`; returns `boolean`.*

Returns `false` if `value` is missing or false or `value` is not an object or `Array.isArray(value)`, computes `r` as `value`, and returns `r.branch === branch && r.storyId === id && (r.status === "pass" || r.status === "fail") &…`.

*Source: [cache.ts:2401–2412](../../../../../packages/vibestack/src/qa/cache.ts#L2401-L2412)*

### `receiptData(root)`

*Takes `root: string`; returns `Omit<QaReceiptStore, "branches"> & { branches: Record<string, Record<string, unknown> | null>; }`.*

- Calls `getDefaultBranch(root)` — Detect the repository's default branch (`origin/HEAD`, `main`, `develop`, or `master`), falling back to `"main"`. (as `defaultBranch`).
- Calls `receiptsPath(root)` (as `file`).
- If `!fs.existsSync(file)`, returns the result of `emptyStore(defaultBranch)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(file, "utf8"))` (as `parsed`).
  - If `parsed?.version` is not `QA_SCHEMA_VERSION` or `parsed.branches` is missing or false or `parsed.branches` is not an object or `Array.isArray(parsed.branches)`, returns the result of `emptyStore(defaultBranch)`.
  - Calls `nullProtoRecord<Record<string, unknown> | null>()` (as `branches`).
  - **For const [name, entries] of Object.entries(parsed.branches):**
    - Updates `branches[name] = entries && typeof entries === "object" && !Array.isArray(en…`.
  - Returns `{ version: QA_SCHEMA_VERSION, defaultBranch, branches }`.
  **On failure:**
    - Returns the result of `emptyStore(defaultBranch)`.

*Source: [cache.ts:2414–2431](../../../../../packages/vibestack/src/qa/cache.ts#L2414-L2431)*

### `qaEvidence(root, branch)`

*Takes `root: string`, `branch: string`; returns `{ assess: (story: QaStory, fingerprint: string, changed?: string[], unresolvedInput?: string) => Pick<QaPlanEntry, "status" | "reason" | "receipt">; defaultBranch: string; }`.*

- Calls `receiptData(root)` (as `{ branches, defaultBranch }`).
- Calls `ownGet(branches, branch)` (as `exact`).
- Helper **`assess(story, fingerprint, changed, unresolvedInput)`:**
  - Computes `source` as `exact === null || exact && Object.hasOwn(exact, story.id) ? branch : defaultBranch`.
  - Calls `ownGet(branches, source)` (as `entries`).
  - Computes `value` as `entries === null ? null : ownGet(entries, story.id)`.
  - Computes `receipt` as `validReceipt(value, source, story.id) ? value : undefined`.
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

*Takes `root: string`, `inputs: readonly RecordQaReceiptInput[]`; returns `QaReceipt[]`.*

Returns `[]` if `inputs` is empty, calls `path.resolve(root)` (as `resolvedRoot`), computes `defaultCurrentBranch` as `inputs.some((item) => !item.branch?.trim()) ? getCurrentBranch(resolvedRoot) : ""`, and returns the result of `withReceiptsLock(resolvedRoot, () => { const store = receiptData(resolvedRoot); const r…`.

*Source: [cache.ts:2462–2500](../../../../../packages/vibestack/src/qa/cache.ts#L2462-L2500)*

### `recordQaReceipt(root, input)`

Record a single story's QA pass/fail receipt in `.cache/qa/receipts.json`.

*Takes `root: string`, `input: RecordQaReceiptInput`; returns `QaReceipt`.*

Returns `recordQaReceipts(root, [input])[0]`.

*Source: [cache.ts:2503–2505](../../../../../packages/vibestack/src/qa/cache.ts#L2503-L2505)*

### `clearQaCache(root)`

Remove `.cache/qa/` (receipts, disk index, and evidence bundles).

*Takes `root: string`; returns `{ removed: boolean; path: string; }`.*

- Calls `path.join(path.resolve(root), QA_CACHE_DIR)` (as `cacheDir`).
- Returns `{ removed: false, path: cacheDir }` if `!fs.existsSync(cacheDir)`.
- Computes `retired` as ``${cacheDir}.${randomUUID()}``.
- Calls `withReceiptsLock(root, () => fs.renameSync(cacheDir, retired))`.
- Calls `fs.rmSync(retired, { recursive: true, force: true })`.
- Returns `{ removed: true, path: cacheDir }`.

*Source: [cache.ts:2508–2515](../../../../../packages/vibestack/src/qa/cache.ts#L2508-L2515)*

### `planQa(root, options)`

Plan which stories are cached, stale, failed, new, or uncovered, and select the minimal set of stories & test files to run.

*Takes `root: string`, `options: QaPlanOptions`; returns `QaPlan`.*

- Calls `fs.realpathSync(path.resolve(root))` (as `resolvedRoot`).
- Computes `branch` as `options.branch?.trim() || getCurrentBranch(resolvedRoot)`.
- Calls `qaEvidence(resolvedRoot, branch)` (as `{ assess, defaultBranch }`).
- Calls `createQaFingerprintMemo(undefined, resolvedRoot)` — Create a fresh per-call memoization context for fingerprinting many stories against one snapshot. (as `memo`).
- Updates `memo.disk = readDiskIndex(resolvedRoot)`.
- Calls `loadSpecStoriesCached(resolvedRoot, memo)` (as `{ baseStories, specs }`).
- Calls `discoverCodeDirs(resolvedRoot)` (as `dirs`).
- Updates `memo.codeDirs = dirs`.
- Computes `citationRows` as `baseStories.length ? scanCitationsCached(resolvedRoot, dirs, memo) : []`.
- Calls `attachCitationsToStories(baseStories, citationRows, dirs, resolvedRoot)` (as `allStories`).
- Computes `matchedIds` as `options.story?.trim() ? new Set(findStories(allStories, options.story).map((s) => s…`.
- Calls `Boolean(options.all)` (as `modeAll`).
- Computes `changedOnly` as `options.changed ?? (!modeAll && !matchedIds)`.
- Computes `explicitBase` as `options.base?.trim() || undefined`.
- Computes `ciBase` as `!explicitBase && changedOnly && process.env.GITHUB_BASE_REF?.trim() ? `origin/${pro…`.
- Calls `collectChangedFiles( resolvedRoot, explicitBase ?? ciBase, { autoDetected: !explicitBas…` (as `{ files: changedFiles, warning: baseWar…`).
- Computes `warnings` as `baseWarning ? [baseWarning] : []`.
- Computes `changedSet` as `new Set(changedFiles)`.
- Computes `needAllTracked` as `changedFiles.length > 0`.
- Computes `allTrackedFiles` as `new Set<string>()`.
- Computes `entries` as `[]`.
- **For const story of allStories:**
  - If `matchedIds` and `matchedIds` does not contain `story.id` and `needAllTracked` is missing or false, reads `continue;`.
  - Calls `computeStoryFingerprint(resolvedRoot, story, { maxImportDepth: options.maxImportDepth, …` — Compute a content-addressed SHA-256 fingerprint for a single story over: - QA schema version, - Story prose, rules under the story, rule dependencies in shared domain/imported specs, and imported spec files, - Citing `src/`, `test/`, and `qa/` files plus their local & workspace imports, - Owning `package.json`, `tsconfig.json`, `vitest.config.*`, and lockfile slice digest, - `emulators/manifest.json` and its referenced emulator files (if present). (as `fp`).
  - **If** `needAllTracked`:
    - **For const file of fp.trackedFiles:**
      - Calls `allTrackedFiles.add(file)`.
  - If `matchedIds` and `matchedIds` does not contain `story.id`, reads `continue;`.
  - Calls `fp.trackedFiles.filter((file) => changedSet.has(file))` (as `touchedChangedFiles`).
  - Calls `assess(story, fp.fingerprint, touchedChangedFiles, fp.unresolvedInput)` (as `{ receipt, status, reason }`).
  - Computes `selected` as `changedOnly ? (status === "uncovered" && story.testFiles.length > 0) || (Boolean(op…`.
  - Calls `entries.push({ story, status, selected, fingerprint: fp.fingerprint, closureFiles: fp.c…`.
- If `memo.disk`, calls `writeDiskIndex(resolvedRoot, memo.disk)`.
- Calls `changedFiles.filter( (file) => !allTrackedFiles.has(file) && !IGNORED_UNMAPPED.test(fil…` (as `unmappedChangedFiles`).
- Calls `entries.filter((entry) => entry.selected)` (as `selectedStories`).
- Calls `[...new Set(selectedStories.flatMap((entry) => entry.story.testFiles))].sort()` (as `selectedTestFiles`).
- Computes `summary` as `{ total: entries.length, cached: entries.filter((e) => e.status === "cached").lengt…`.
- Returns `{ root: resolvedRoot, branch, defaultBranch, changedFiles, unmappedChangedFiles, warnings…`.

*Source: [cache.ts:2521–2630](../../../../../packages/vibestack/src/qa/cache.ts#L2521-L2630)*
