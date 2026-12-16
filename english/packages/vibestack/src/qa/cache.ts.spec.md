# Module Specification: `cache.ts`

- **Source:** `packages/vibestack/src/qa/cache.ts` (TypeScript, rev `ff2eb48420f6`)
- **Coverage:** 115 explained · 0 partial · 0 opaque (115 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `QaReceiptStatus` | "pass" \| "fail" | `cache.ts:L55` |
| export type | `QaStoryPlanStatus` | "cached" \| "stale" \| "failed" \| "new" \| "uncovered" | `cache.ts:L56` |
| export interface | `QaReceipt` | `manual?: boolean`, `storyId: string`, `fingerprint: string`, `status: QaReceiptStatus`, `recordedAt: string`, `branch: string`, `durationMs?: number`, `testFiles?: string[]`, `evidenceDir?: string`, `note?: string` | `cache.ts:L58-L69` |
| export interface | `QaReceiptStore` | `version: typeof QA_SCHEMA_VERSION`, `defaultBranch: string`, `branches: Record<string, Record<string, QaReceipt>>` | `cache.ts:L71-L75` |
| interface | `WorkspacePkgInfo` | readonly `name: string`, readonly `relDir: string`, readonly `absDir: string`, readonly `exports?: unknown`, readonly `main?: string`, readonly `module?: string` | `cache.ts:L77-L84` |
| interface | `QaCachedSpecStory` | `specSectionHash: string` | `cache.ts:L86-L88` |
| interface | `QaSpecIndexCache` | `specDir: string`, `configStamps: Record<string, string>`, `specStamps: Record<string, string>`, `stories: QaCachedSpecStory[]` | `cache.ts:L90-L95` |
| interface | `QaCachedFileEntry` | `stamp: string`, `settled: boolean`, `sha256: string`, `citationsSpecDir?: string`, `citations?: Citation[]`, `workspaceSig?: string`, `directImports?: string[]`, `scriptAliases?: [string, string \| null][]`, `hasUnresolvedImport?: boolean` | `cache.ts:L97-L107` |
| interface | `QaDiskIndex` | `version: typeof QA_INDEX_VERSION`, `specIndex?: QaSpecIndexCache`, `files: Record<string, QaCachedFileEntry>` | `cache.ts:L109-L113` |
| interface | `QaDiskIndexState` | readonly `previousText?: string`, readonly `index: QaDiskIndex`, readonly `nowNs: bigint`, `dirty: boolean` | `cache.ts:L115-L120` |
| export interface | `QaFingerprintMemo` | readonly `root?: string`, readonly `specs?: readonly Spec[]`, readonly `specsByFile: Map<string, Spec>`, readonly `ownerRulesBySpec: Map<string, Map<string, Spec["rules"][number]>>`, readonly `specSectionHashes: Map<string, string>`, readonly `fileExists: Map<string, boolean>`, readonly `fileStamps: Map<string, { stamp: string; settled: boolean } \| null>`, readonly `realPaths: Map<string, string \| null>`, readonly `directImports: Map<string, readonly string[]>`, `unresolvedInput?: Map<string, string>`, readonly `closures: Map<string, { files: readonly string[]; codeChunk: string }>`, readonly `fileDigests: Map<string, string>`, readonly `emulators: Map<string, { files: readonly string[]; chunk: string; }>`, readonly `lockSlices: Map<string, string>`, `scriptConfigurations?: Map<string, readonly string[]>`, `workspaceTestFiles?: Map<string, readonly string[] \| undefined>`, `scriptResolvers?: Map<string, ((specifier: string, file: string) => string \| null) \| null>`, readonly `configChunks: Map<string, { configFiles: string[]; configChunk: string; configIssue?:…`, readonly `fileIds: Map<string, number>`, readonly `idToFile: string[]`, readonly `idToDigestLine: (string \| undefined)[]`, readonly `idToDirectIds: (readonly number[] \| undefined)[]`, readonly `idToPkgIdx: number[]`, `workspaceList?: WorkspacePkgInfo[]`, `workspaceMap?: Map<string, WorkspacePkgInfo>`, `workspaceImports?: Map<string, readonly string[]>`, `workspaceSig?: string`, `codeDirs?: readonly string[]`, `solidityRemappings?: Map<string, readonly [string, string][]>`, `pythonPaths?: Map<string, readonly string[]>`, `pytestSettings?: Map<string, PytestSettings \| undefined>`, `cargoPackageNames?: Map<string, string \| null>`, `cargoWorkspaceCrates?: Map<string, string>`, `targetModuleFiles?: Map<string, readonly string[]>`, `lockFile?: string \| null`, `disk?: QaDiskIndexState`, `visitMarks?: Uint32Array`, `visitEpoch?: number` — *Intent: Per-call memoization state shared across stories in `planQa` (zero behavioral change).* | `cache.ts:L123-L165` |
| export interface | `StoryFingerprintOptions` | `maxImportDepth?: number`, `emulatorManifest?: string`, `specs?: readonly Spec[]`, `memo?: QaFingerprintMemo` | `cache.ts:L196-L205` |
| export interface | `StoryFingerprintResult` | `fingerprint: string`, `unresolvedInput?: string`, `closureFiles: string[]`, `emulatorFiles: string[]`, `trackedFiles: string[]` | `cache.ts:L207-L216` |
| export interface | `QaPlanOptions` | `changed?: boolean`, `base?: string`, `story?: string`, `all?: boolean`, `noCache?: boolean`, `branch?: string`, `emulatorManifest?: string`, `maxImportDepth?: number` | `cache.ts:L218-L227` |
| export interface | `QaPlanEntry` | `story: QaStory`, `status: QaStoryPlanStatus`, `selected: boolean`, `fingerprint: string`, `closureFiles: string[]`, `emulatorFiles: string[]`, `trackedFiles: string[]`, `changedFiles: string[]`, `receipt?: QaReceipt`, `reason: string` | `cache.ts:L229-L240` |
| export interface | `QaPlan` | `root: string`, `branch: string`, `defaultBranch: string`, `changedFiles: string[]`, `unmappedChangedFiles: string[]`, `warnings: string[]`, `stories: QaPlanEntry[]`, `selectedStories: QaPlanEntry[]`, `selectedTestFiles: string[]`, `summary: { total: number; cached: number; stale: number; failed: number; new: nu…` | `cache.ts:L242-L261` |
| export interface | `RecordQaReceiptInput` | `manual?: boolean`, `storyId: string`, `fingerprint: string`, `status: QaReceiptStatus`, `durationMs?: number`, `testFiles?: string[]`, `evidenceDir?: string`, `note?: string`, `branch?: string` | `cache.ts:L263-L273` |
| type | `PytestSettings` | { paths: string[]; addopts: string } | `cache.ts:L1202` |
| interface | `ClosureResult` | `files: readonly string[]`, `codeChunk: string`, `pkgIndices: readonly number[]` | `cache.ts:L1596-L1600` |

## Behaviors

### `QA_SCHEMA_VERSION` (exported value)

- **Contract (declared/inferred):** Returns `1`

**Execution sequence:**
1. Sets `QA_SCHEMA_VERSION` to `1`.

<details>
<summary>Details & Provenance (`cache.ts:L48`, status: explained)</summary>

- Raw return type: `1`
- Source span: `packages/vibestack/src/qa/cache.ts:48-48` (offsets `1638..1682`, hash `23d444a9295c`)

</details>

### `QA_INDEX_VERSION` (exported value)

- **Contract (declared/inferred):** Returns `7`

**Execution sequence:**
1. Sets `QA_INDEX_VERSION` to `7`.

<details>
<summary>Details & Provenance (`cache.ts:L49`, status: explained)</summary>

- Raw return type: `7`
- Source span: `packages/vibestack/src/qa/cache.ts:49-49` (offsets `1683..1726`, hash `743b3871081e`)

</details>

### `QA_CACHE_DIR` (exported value)

- **Contract (declared/inferred):** Returns `".cache/qa"`

**Execution sequence:**
1. Sets `QA_CACHE_DIR` to `".cache/qa"`.

<details>
<summary>Details & Provenance (`cache.ts:L50`, status: explained)</summary>

- Raw return type: `".cache/qa"`
- Source span: `packages/vibestack/src/qa/cache.ts:50-50` (offsets `1727..1767`, hash `5f9c013b46dd`)

</details>

### `QA_RECEIPTS_FILE` (exported value)

- **Contract (declared/inferred):** Returns `".cache/qa/receipts.json"`

**Execution sequence:**
1. Sets `QA_RECEIPTS_FILE` to `".cache/qa/receipts.json"`.

<details>
<summary>Details & Provenance (`cache.ts:L51`, status: explained)</summary>

- Raw return type: `".cache/qa/receipts.json"`
- Source span: `packages/vibestack/src/qa/cache.ts:51-51` (offsets `1768..1826`, hash `fc925b174f0e`)

</details>

### `QA_INDEX_FILE` (exported value)

- **Contract (declared/inferred):** Returns `".cache/qa/index.json"`

**Execution sequence:**
1. Sets `QA_INDEX_FILE` to `".cache/qa/index.json"`.

<details>
<summary>Details & Provenance (`cache.ts:L52`, status: explained)</summary>

- Raw return type: `".cache/qa/index.json"`
- Source span: `packages/vibestack/src/qa/cache.ts:52-52` (offsets `1827..1879`, hash `5b773555c63f`)

</details>

### `DEFAULT_EMULATOR_MANIFEST` (exported value)

- **Contract (declared/inferred):** Returns `"emulators/manifest.json"`

**Execution sequence:**
1. Sets `DEFAULT_EMULATOR_MANIFEST` to `DEFAULT_MANIFEST_PATH`.

<details>
<summary>Details & Provenance (`cache.ts:L53`, status: explained)</summary>

- Raw return type: `"emulators/manifest.json"`
- Source span: `packages/vibestack/src/qa/cache.ts:53-53` (offsets `1880..1943`, hash `39ce198d2e2a`)

</details>

### `createQaFingerprintMemo` (exported function)

- **Author intent (jsdoc):** Create a fresh per-call memoization context for fingerprinting many stories against one snapshot.
- **Inputs:** `specs?: readonly Spec[]`, `root?: string`
- **Contract (declared/inferred):** Returns `QaFingerprintMemo`

**Execution sequence:**
1. Sets `specsByFile` to `new Map<string, Spec>()`.
2. **If** `specs`:
   1. **Loops (for-of)** over `const spec of specs`:
      1. Mutates state: Stores `spec.file` → `spec` in `specsByFile`.
3. Returns `{ ...(root ? { root: fs.realpathSync(path.resolve(root)) } : {}), specs, specsByFile, own…`.

<details>
<summary>Details & Provenance (`cache.ts:L168-L194`, status: explained)</summary>

- Raw return type: `QaFingerprintMemo`
- Source span: `packages/vibestack/src/qa/cache.ts:168-194` (offsets `5653..6418`, hash `1a26b8aed650`)

</details>

### `toPosix` (function)

- **Inputs:** `rel: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `rel.split(path.sep).join("/")`.

<details>
<summary>Details & Provenance (`cache.ts:L330-L332`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/cache.ts:330-332` (offsets `9980..10061`, hash `a96cb0fe7771`)

</details>

### `nullProtoRecord` (function)

- **Contract (declared/inferred):** Returns `Record<string, T>`

**Execution sequence:**
1. Returns result of: Calls `Object.create(null)`.

<details>
<summary>Details & Provenance (`cache.ts:L334-L336`, status: explained)</summary>

- Raw return type: `Record<string, T>`
- Source span: `packages/vibestack/src/qa/cache.ts:334-336` (offsets `10063..10166`, hash `066318603795`)

</details>

### `toNullProtoRecord` (function)

- **Inputs:** `src: Record<string, T> | undefined`
- **Contract (declared/inferred):** Returns `Record<string, T>`

**Execution sequence:**
1. Stores as `out`: Calls `nullProtoRecord<T>()`.
2. **If** `!src`:
   1. Returns `out`.
3. **Loops (for-of)** over `const [key, value] of Object.entries(src)`:
   1. Mutates state: out[key] = value.
4. Returns `out`.

<details>
<summary>Details & Provenance (`cache.ts:L338-L345`, status: explained)</summary>

- Raw return type: `Record<string, T>`
- Source span: `packages/vibestack/src/qa/cache.ts:338-345` (offsets `10168..10408`, hash `24db0d65a82c`)

</details>

### `ownGet` (function)

- **Inputs:** `rec: Record<string, T> | undefined`, `key: string`
- **Contract (declared/inferred):** Returns `T | undefined`

**Execution sequence:**
1. Returns `rec && Object.hasOwn(rec, key) ? rec[key] : undefined`.

<details>
<summary>Details & Provenance (`cache.ts:L347-L349`, status: explained)</summary>

- Raw return type: `T | undefined`
- Source span: `packages/vibestack/src/qa/cache.ts:347-349` (offsets `10410..10560`, hash `6dd5e7070cb5`)

</details>

### `isFile` (function)

- **Inputs:** `filePath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns `fs.statSync(filePath, { throwIfNoEntry: false })?.isFile() ?? false`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`cache.ts:L351-L357`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/cache.ts:351-357` (offsets `10562..10730`, hash `d4f994ff12be`)

</details>

### `statStampMemo` (function)

- **Inputs:** `absPath: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `{ stamp: string; settled: boolean; } | null`

**Execution sequence:**
1. Stores as `cached`: Calls `memo.fileStamps.get(absPath)`.
2. **If** `cached !== undefined`:
   1. Returns `cached`.
3. Stores as `stat`: Calls `fs.statSync(absPath, { bigint: true, throwIfNoEntry: false })`.
4. **If** `!stat || !stat.isFile()`:
   1. Mutates state: Stores `absPath` → `null` in `memo.fileStamps`.
   2. Mutates state: Stores `absPath` → `false` in `memo.fileExists`.
   3. Returns `null`.
5. Sets `nowNs` to `memo.disk?.nowNs ?? BigInt(Date.now()) * 1_000_000n`.
6. Sets `changed` to `stat.mtimeNs > stat.ctimeNs ? stat.mtimeNs : stat.ctimeNs`.
7. Sets `info` to `{ stamp: formatStamp(stat), settled: changed < nowNs - SETTLE_NS }`.
8. Mutates state: Stores `absPath` → `info` in `memo.fileStamps`.
9. Mutates state: Stores `absPath` → `true` in `memo.fileExists`.
10. Returns `info`.

<details>
<summary>Details & Provenance (`cache.ts:L359-L374`, status: explained)</summary>

- Raw return type: `{ stamp: string; settled: boolean; } | null`
- Source span: `packages/vibestack/src/qa/cache.ts:359-374` (offsets `10732..11467`, hash `20c8cf693f30`)

</details>

### `isFileMemo` (function)

- **Inputs:** `filePath: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `cached`: Calls `memo.fileExists.get(filePath)`.
2. **If** `cached !== undefined`:
   1. Returns `cached`.
3. Stores as `result`: Calls `isFile(filePath)`.
4. Mutates state: Stores `filePath` → `result` in `memo.fileExists`.
5. Returns `result`.

<details>
<summary>Details & Provenance (`cache.ts:L376-L382`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/cache.ts:376-382` (offsets `11469..11728`, hash `552a42086254`)

</details>

### `realPathMemo` (function)

- **Inputs:** `filePath: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `string | null`

**Execution sequence:**
1. Stores as `cached`: Calls `memo.realPaths.get(filePath)`.
2. **If** `cached !== undefined`:
   1. Returns `cached`.
3. Sets `result` to `undefined`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: result = fs.realpathSync(filePath).
   **On failure** (`any exception`):
      1. Mutates state: result = null.
5. Mutates state: Stores `filePath` → `result` in `memo.realPaths`.
6. Returns `result`.

<details>
<summary>Details & Provenance (`cache.ts:L384-L395`, status: explained)</summary>

- Raw return type: `string | null`
- Source span: `packages/vibestack/src/qa/cache.ts:384-395` (offsets `11730..12072`, hash `dd4daccb6db9`)

</details>

### `resolveGitDir` (function)

- **Inputs:** `gitTop: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `dotGit`: Calls `path.join(gitTop, ".git")`.
2. Stores as `stat`: Calls `fs.lstatSync(dotGit, { throwIfNoEntry: false })`.
3. **If** `!stat`:
   1. Returns `undefined`.
4. **If** `stat.isDirectory()`:
   1. Returns `dotGit`.
5. **If** `stat.isFile()`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `content`: Calls `fs.readFileSync(dotGit, "utf8").trim()`.
      2. Stores as `match`: Calls `/^gitdir:\s*(.+)$/.exec(content)`.
      3. **If** `match`:
         1. Returns result of: Calls `path.resolve(gitTop, match[1].trim())`.
      **On failure** (`any exception`):
         1. Returns `undefined`.
6. Returns `undefined`.

<details>
<summary>Details & Provenance (`cache.ts:L397-L412`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/qa/cache.ts:397-412` (offsets `12074..12596`, hash `ab9f85313e33`)

</details>

### `resolveGitCommonDir` (function)

- **Inputs:** `gitDir: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `commonFile`: Calls `path.join(gitDir, "commondir")`.
2. **If** `isFile(commonFile)`:
   1. **Runs protected scope** with failure handling:
      1. Returns result of: Calls `path.resolve(gitDir, fs.readFileSync(commonFile, "utf8").trim())`.
      **On failure** (`any exception`):
         1. Returns `gitDir`.
3. Returns `gitDir`.

<details>
<summary>Details & Provenance (`cache.ts:L414-L424`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/cache.ts:414-424` (offsets `12598..12886`, hash `d07e822687b7`)

</details>

### `gitRun` (function)

- **Inputs:** `cwd: string`, `args: string[]`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `res`: Calls `spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 24 })`.
2. **If** `res.error || res.status !== 0`:
   1. Returns `undefined`.
3. Returns `res.stdout`.

<details>
<summary>Details & Provenance (`cache.ts:L426-L430`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/qa/cache.ts:426-430` (offsets `12888..13117`, hash `09492e3e7d18`)

</details>

### `envBranchFallback` (function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `candidate` to `process.env.VIBESTACK_REMOTE_BRANCH?.trim() || process.env.GITHUB_HEAD_REF?.trim() …`.
2. Returns `candidate || "default"`.

<details>
<summary>Details & Provenance (`cache.ts:L432-L438`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/cache.ts:432-438` (offsets `13119..13347`, hash `701fcab4c4b4`)

</details>

### `getCurrentBranch` (exported function)

- **Author intent (jsdoc):** Current git branch name, falling back to remote/CI env vars or `"default"` when outside a git repo or detached.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `gitTop`: Calls `findGitTopLevel(root)`.
2. **If** `!gitTop`:
   1. Returns result of: Calls `envBranchFallback()`.
3. Stores as `gitDir`: Calls `resolveGitDir(gitTop)`.
4. **If** `gitDir`:
   1. Stores as `headFile`: Calls `path.join(gitDir, "HEAD")`.
   2. **If** `isFile(headFile)`:
      1. **Runs protected scope** with failure handling:
         1. Stores as `head`: Calls `fs.readFileSync(headFile, "utf8").trim()`.
         2. **If** `head.startsWith("ref: refs/heads/")`:
            1. Returns result of: Calls `head.slice("ref: refs/heads/".length)`.
         3. Returns result of: Calls `envBranchFallback()`.
         **On failure** (`any exception`): handles via `undefined`.
5. Stores as `out`: Calls `gitRun(gitTop, ["rev-parse", "--abbrev-ref", "HEAD"])?.trim()`.
6. **If** `!out || out === "HEAD"`:
   1. Returns result of: Calls `envBranchFallback()`.
7. Returns `out`.

<details>
<summary>Details & Provenance (`cache.ts:L441-L458`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/cache.ts:441-458` (offsets `13468..14154`, hash `2c0d7549191e`)

</details>

### `getDefaultBranch` (exported function)

- **Author intent (jsdoc):** Detect the repository's default branch (`origin/HEAD`, `main`, `develop`, or `master`), falling back to `"main"`.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `gitTop`: Calls `findGitTopLevel(root)`.
2. **If** `!gitTop`:
   1. Returns `"main"`.
3. Stores as `gitDir`: Calls `resolveGitDir(gitTop)`.
4. **If** `gitDir`:
   1. Stores as `commonDir`: Calls `resolveGitCommonDir(gitDir)`.
   2. Stores as `originHead`: Calls `path.join(commonDir, "refs", "remotes", "origin", "HEAD")`.
   3. **If** `isFile(originHead)`:
      1. **Runs protected scope** with failure handling:
         1. Stores as `ref`: Calls `fs.readFileSync(originHead, "utf8").trim()`.
         2. Stores as `match`: Calls `/^ref:\s*refs\/remotes\/[^/]+\/(.+)$/.exec(ref)`.
         3. **If** `match`:
            1. Returns `match[1]`.
         **On failure** (`any exception`): handles via `undefined`.
   4. **Loops (for-of)** over `const candidate of DEFAULT_BRANCH_CANDIDATES`:
      1. **If** `isFile(path.join(commonDir, "refs", "heads", candidate))`:
         1. Returns `candidate`.
   5. Stores as `packedRefs`: Calls `path.join(commonDir, "packed-refs")`.
   6. **If** `isFile(packedRefs)`:
      1. **Runs protected scope** with failure handling:
         1. Stores as `text`: Calls `fs.readFileSync(packedRefs, "utf8")`.
         2. **Loops (for-of)** over `const candidate of DEFAULT_BRANCH_CANDIDATES`:
            1. **If** `text.includes(` refs/heads/${candidate}\n`) || text.endsWith(` refs/heads/${can…`:
               1. Returns `candidate`.
         **On failure** (`any exception`): handles via `undefined`.
5. Stores as `current`: Calls `getCurrentBranch(root)`. *(callee intent: Current git branch name, falling back to remote/CI env vars or `"default"` when outside a git repo or detached.)*
6. Returns `current === "default" ? "main" : current`.

<details>
<summary>Details & Provenance (`cache.ts:L461-L492`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/cache.ts:461-492` (offsets `14277..15506`, hash `900cb88da341`)

</details>

### `collectChangedFiles` (function)

- **Inputs:** `root: string`, `baseRef?: string`, `options: { autoDetected?: boolean }`
- **Contract (declared/inferred):** Returns `{ files: string[]; warning?: string; }`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `fs.realpathSync(path.resolve(root))`.
2. Stores as `gitTop`: Calls `findGitTopLevel(resolvedRoot)`.
3. **If** `!gitTop`:
   1. Returns `baseRef && !options.autoDetected ? { files: [], warning: `--base "${baseRef}" ignored bec…`.
4. Sets `changed` to `new Set<string>()`.
5. Sets `addPath` to `(entry: string) => { if (!entry) return; const abs = path.resolve(gitTop, entry); c…`.
6. Stores as `statusOut`: Calls `gitRun(gitTop, ["status", "--porcelain=v1", "-z", "-uall"])`.
7. **If** `statusOut`:
   1. Stores as `tokens`: Calls `statusOut.split("\0")`.
   2. **Loops (for)** over `let i = 0; i < tokens.length; i++`:
      1. Sets `token` to `tokens[i]`.
      2. **If** `!token || token.length < 4`:
         1. **[Opaque expression]** `continue;` (`cache.ts:L522`).
      3. Sets `x` to `token[0]`.
      4. Sets `y` to `token[1]`.
      5. Calls `addPath(token.slice(3))`.
      6. **If** `x === "R" || x === "C" || y === "R" || y === "C"`:
         1. Sets `orig` to `tokens[++i]`.
         2. **If** `orig`:
            1. Calls `addPath(orig)`.
8. Sets `warning` to `undefined`.
9. **If** `baseRef`:
   1. Sets `refsToTry` to `options.autoDetected && baseRef.startsWith("origin/") ? [baseRef, baseRef.slice("or…`.
   2. Sets `diffOut` to `undefined`.
   3. **Loops (for-of)** over `const candidate of refsToTry`:
      1. Mutates state: diffOut = gitRun(gitTop, ["diff", "--name-only", "-z", `${candidate}.….
      2. **If** `diffOut !== undefined`:
         1. **[Opaque expression]** `break;` (`cache.ts:L542`).
   4. **If** `diffOut !== undefined`:
      1. **Loops (for-of)** over `const entry of diffOut.split("\0")`:
         1. Calls `addPath(entry)`.
      **Otherwise:**
         1. Stores as `fetchName`: Calls `baseRef.replace(/^origin\//, "")`.
         2. Mutates state: warning = `git diff against base ref "${baseRef}" failed (missing ref….
10. Returns `{ files: [...changed].sort(), ...(warning ? { warning } : {}) }`.

<details>
<summary>Details & Provenance (`cache.ts:L494-L553`, status: explained)</summary>

- Raw return type: `{ files: string[]; warning?: string; }`
- Source span: `packages/vibestack/src/qa/cache.ts:494-553` (offsets `15508..17744`, hash `bdab3cd2b848`)

</details>

### `getChangedFiles` (exported function)

- **Author intent (jsdoc):** Inspect git status/diff (staged, unstaged, untracked, and optional `baseRef...HEAD`). Returns an empty list cleanly when `root` is not inside a git repository.
- **Inputs:** `root: string`, `baseRef?: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `collectChangedFiles(root, baseRef).files`.

<details>
<summary>Details & Provenance (`cache.ts:L559-L561`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/qa/cache.ts:559-561` (offsets `17920..18048`, hash `ad8aab74bbe2`)

</details>

### `indexPath` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `path.join(path.resolve(root), QA_INDEX_FILE)`.

<details>
<summary>Details & Provenance (`cache.ts:L563-L565`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/cache.ts:563-565` (offsets `18050..18149`, hash `9b19abd0ec91`)

</details>

### `readDiskIndex` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `QaDiskIndexState`

**Execution sequence:**
1. Sets `nowNs` to `BigInt(Date.now()) * 1_000_000n`.
2. Sets `empty` to `{ version: QA_INDEX_VERSION, files: nullProtoRecord<QaCachedFileEntry>() }`.
3. Stores as `file`: Calls `indexPath(root)`.
4. **If** `!isFile(file)`:
   1. Returns `{ index: empty, nowNs, dirty: false }`.
5. **Runs protected scope** with failure handling:
   1. Stores as `previousText`: Calls `fs.readFileSync(file, "utf8")`.
   2. Stores as `parsed`: Calls `JSON.parse(previousText)`.
   3. **If** `!parsed || typeof parsed !== "object" || (parsed as { version?: unknown }).vers…`:
      1. Returns `{ index: empty, nowNs, dirty: false }`.
   4. Sets `raw` to `parsed`.
   5. Sets `index` to `{ version: QA_INDEX_VERSION, files: toNullProtoRecord(raw.files), ...(raw.specIndex…`.
   6. Returns `{ index, nowNs, previousText, dirty: false }`.
   **On failure** (`any exception`):
      1. Returns `{ index: empty, nowNs, dirty: false }`.

<details>
<summary>Details & Provenance (`cache.ts:L567-L602`, status: explained)</summary>

- Raw return type: `QaDiskIndexState`
- Source span: `packages/vibestack/src/qa/cache.ts:567-602` (offsets `18151..19496`, hash `edc2f8c54649`)

</details>

### `writeDiskIndex` (function)

- **Inputs:** `root: string`, `state: QaDiskIndexState`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!state.dirty`:
   1. Returns `void`.
2. **Runs protected scope** with failure handling:
   1. Stores as `nextText`: Calls `JSON.stringify(state.index)`.
   2. **If** `nextText !== state.previousText`:
      1. Calls `writeWhole(indexPath(root), nextText)`.
   3. Mutates state: state.dirty = false.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`cache.ts:L604-L613`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/qa/cache.ts:604-613` (offsets `19498..19845`, hash `347f2e25c24e`)

</details>

### `toRelWithinRoot` (function)

- **Inputs:** `root: string`, `absPath: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `rel`: Calls `toPosix(path.relative(root, absPath))`.
2. **If** `!rel || rel === "." || rel === ".." || rel.startsWith("../") || path.isAbsolute…`:
   1. Returns `undefined`.
3. Returns `rel`.

<details>
<summary>Details & Provenance (`cache.ts:L615-L619`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/qa/cache.ts:615-619` (offsets `19847..20103`, hash `e5add523273b`)

</details>

### `readCachedFileBuffer` (function)

- **Inputs:** `root: string`, `absPath: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `{ sha256: string; buf?: Buffer; stampInfo: { stamp: string; settled: boolean; } | null; diskEntry?: QaCachedFileEntry; }`

**Execution sequence:**
1. Stores as `rel`: Calls `toRelWithinRoot(root, absPath)`.
2. Stores as `stampInfo`: Calls `statStampMemo(absPath, memo)`.
3. **If** `!stampInfo`:
   1. Mutates state: Stores `absPath` → `""` in `memo.fileDigests`.
   2. Returns `{ sha256: "", stampInfo: null }`.
4. Sets `disk` to `memo.disk`.
5. Sets `existing` to `rel && disk ? ownGet(disk.index.files, rel) : undefined`.
6. **If** `existing && existing.settled && existing.sha256 && stampsMatchRestored(existing…`:
   1. **If** `existing.stamp !== stampInfo.stamp`:
      1. Mutates state: existing.stamp = stampInfo.stamp.
      2. Mutates state: existing.settled = stampInfo.settled.
      3. Mutates state: disk!.dirty = true.
   2. Mutates state: Stores `absPath` → `existing.sha256` in `memo.fileDigests`.
   3. Returns `{ sha256: existing.sha256, stampInfo, diskEntry: existing }`.
7. Stores as `buf`: Calls `fs.readFileSync(absPath)`.
8. Stores as `sha256`: Calls `createHash("sha256").update(buf).digest("hex")`.
9. Mutates state: Stores `absPath` → `sha256` in `memo.fileDigests`.
10. **If** `rel && disk`:
   1. Stores as `preserve`: Calls `Boolean(existing && existing.stamp === stampInfo.stamp && existing.sha256 === sha256)`.
   2. Sets `next` to `{ ...(preserve ? existing : {}), stamp: stampInfo.stamp, settled: stampInfo.settled…`.
   3. **If** `!preserve || existing!.settled !== stampInfo.settled`:
      1. Mutates state: disk.index.files[rel] = next.
      2. Mutates state: disk.dirty = true.
   4. Returns `{ sha256, buf, stampInfo, diskEntry: next }`.
11. Returns `{ sha256, buf, stampInfo }`.

<details>
<summary>Details & Provenance (`cache.ts:L621-L661`, status: explained)</summary>

- Raw return type: `{ sha256: string; buf?: Buffer; stampInfo: { stamp: string; settled: boolean; } | null; diskEntry?: QaCachedFileEntry; }`
- Source span: `packages/vibestack/src/qa/cache.ts:621-661` (offsets `20105..21694`, hash `53c85d55671a`)

</details>

### `fileDigestMemo` (function)

- **Inputs:** `root: string`, `absPath: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `cached`: Calls `memo.fileDigests.get(absPath)`.
2. **If** `cached !== undefined`:
   1. Returns `cached`.
3. **If** `memo.disk`:
   1. Returns `readCachedFileBuffer(root, absPath, memo).sha256`.
4. Stores as `digest`: Calls `fileDigestIfExists(absPath)`.
5. Mutates state: Stores `absPath` → `digest` in `memo.fileDigests`.
6. Returns `digest`.

<details>
<summary>Details & Provenance (`cache.ts:L663-L672`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/cache.ts:663-672` (offsets `21696..22066`, hash `1894a9c1a3a4`)

</details>

### `readWorkspacePackageDirs` (function)

- **Inputs:** `root: string`, `codeDirs: readonly string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `dirs` to `new Set<string>()`.
2. Sets `tryAdd` to `(dir: string) => { const pkgPath = path.join(dir, "package.json"); if (!isFile(pkgP…`.
3. **Loops (for-of)** over `const seed of [root, ...codeDirs.filter(Boolean).map((d) => pat…`:
   1. **Runs protected scope** with failure handling:
      1. **Loops (for-of)** over `const pkg of workspacePackages(seed)`:
         1. Calls `tryAdd(pkg.directory)`.
      **On failure** (`any exception`): handles via `undefined`.
4. Stores as `wsDirs`: Calls `readPnpmWorkspaceDirs(root)`.
5. **If** `wsDirs !== undefined`:
   1. **Loops (for-of)** over `const rel of wsDirs`:
      1. Calls `tryAdd(path.join(root, rel))`.
   **Otherwise:**
      1. **Loops (for-of)** over `const parent of ["apps", "packages"]`:
         1. Stores as `absParent`: Calls `path.join(root, parent)`.
         2. **If** `!fs.existsSync(absParent)`:
            1. **[Opaque expression]** `continue;` (`cache.ts:L700`).
         3. **Runs protected scope** with failure handling:
            1. **Loops (for-of)** over `const entry of fs.readdirSync(absParent, { withFileTypes: true })`:
               1. **If** `entry.isDirectory()`:
                  1. Calls `tryAdd(path.join(absParent, entry.name))`.
            **On failure** (`any exception`): handles via `undefined`.
6. Returns result of: Calls `[...dirs].sort()`.

<details>
<summary>Details & Provenance (`cache.ts:L674-L710`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/qa/cache.ts:674-710` (offsets `22068..23249`, hash `3bcd80931bd0`)

</details>

### `getWorkspaceMap` (function)

- **Inputs:** `root: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `{ map: Map<string, WorkspacePkgInfo>; sig: string; }`

**Execution sequence:**
1. **If** `memo.workspaceMap && memo.workspaceSig !== undefined`:
   1. Returns `{ map: memo.workspaceMap, sig: memo.workspaceSig }`.
2. Sets `map` to `new Map<string, WorkspacePkgInfo>()`.
3. Sets `sigParts` to `["ts-paths-v2"]`.
4. Mutates state: memo.codeDirs ??= discoverCodeDirs(root).
5. **Loops (for-of)** over `const absDir of readWorkspacePackageDirs(root, memo.codeDirs)`:
   1. Stores as `relDir`: Calls `toPosix(path.relative(root, absDir))`.
   2. Sets `pkg` to `undefined`.
   3. **Runs protected scope** with failure handling:
      1. Mutates state: pkg = manifest(absDir).
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`cache.ts:L725`).
   4. **If** `typeof pkg.name !== "string" || !pkg.name.trim()`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L727`).
   5. Stores as `pkgName`: Calls `pkg.name.trim()`.
   6. Sets `pkgStamp` to `statStampMemo(path.join(absDir, "package.json"), memo)?.stamp ?? ""`.
   7. Calls `sigParts.push(`${pkgName}\0${relDir}\0${pkgStamp}`)`.
   8. Mutates state: Stores `pkgName` → `{ name: pkgName, relDir, absDir, exports: pkg.e…` in `map`.
6. **Loops (for-of)** over `const dirRel of ["", ...memo.codeDirs]`:
   1. Sets `absDir` to `dirRel ? path.join(root, dirRel) : root`.
   2. **Loops (for-of)** over `const manifestName of ["Cargo.toml", "foundry.toml", ...PYTEST_CONFIG_F…`:
      1. Stores as `manifestAbs`: Calls `path.join(absDir, manifestName)`.
      2. Stores as `st`: Calls `statStampMemo(manifestAbs, memo)`.
      3. **If** `st`:
         1. **If** `PYTEST_CONFIG_FILES.has(manifestName)`:
            1. Calls `sigParts.push("python-imports-v5")`.
         2. **If** `manifestName === "Cargo.toml"`:
            1. Calls `sigParts.push("rust-paths-v3", "rust-includes-v3")`.
         3. Calls `sigParts.push(`poly\0${dirRel}${manifestName}\0${st.stamp}\0${fileDigestMemo(root, mani…`.
7. Stores as `sig`: Calls `createHash("sha256").update(sigParts.sort().join("\n")).digest("hex").slice(0, 16)`.
8. Mutates state: memo.workspaceMap = map.
9. Mutates state: memo.workspaceList = [...map.values()].sort((a, b) => b.relDir.length - a.relDir….
10. Mutates state: memo.workspaceSig = sig.
11. Returns `{ map, sig }`.

<details>
<summary>Details & Provenance (`cache.ts:L712-L757`, status: explained)</summary>

- Raw return type: `{ map: Map<string, WorkspacePkgInfo>; sig: string; }`
- Source span: `packages/vibestack/src/qa/cache.ts:712-757` (offsets `23251..25285`, hash `0a12977f6360`)

</details>

### `internFileId` (function)

- **Inputs:** `root: string`, `file: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `existing`: Calls `memo.fileIds.get(file)`.
2. **If** `existing !== undefined`:
   1. Returns `existing`.
3. **If** `!memo.workspaceList`:
   1. Calls `getWorkspaceMap(root, memo)`.
4. Sets `id` to `memo.idToFile.length`.
5. Mutates state: Stores `file` → `id` in `memo.fileIds`.
6. Calls `memo.idToFile.push(file)`.
7. Calls `memo.idToDigestLine.push(undefined)`.
8. Calls `memo.idToDirectIds.push(undefined)`.
9. Sets `pkgIdx` to `-1`.
10. Sets `wsList` to `memo.workspaceList ?? []`.
11. **Loops (for)** over `let i = 0; i < wsList.length; i++`:
   1. **If** `file.startsWith(`${wsList[i].relDir}/`)`:
      1. Mutates state: pkgIdx = i.
      2. **[Opaque expression]** `break;` (`cache.ts:L773`).
12. Calls `memo.idToPkgIdx.push(pkgIdx)`.
13. Returns `id`.

<details>
<summary>Details & Provenance (`cache.ts:L759-L778`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/qa/cache.ts:759-778` (offsets `25287..25932`, hash `219876494ede`)

</details>

### `digestLineForId` (function)

- **Inputs:** `root: string`, `id: number`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `line` to `memo.idToDigestLine[id]`.
2. **If** `line !== undefined`:
   1. Returns `line`.
3. Sets `file` to `memo.idToFile[id]`.
4. Stores as `digest`: Calls `fileDigestMemo(root, path.join(root, file), memo)`.
5. Mutates state: line = `\0CODE\0${file}\0${digest}`.
6. Mutates state: memo.idToDigestLine[id] = line.
7. Returns `line`.

<details>
<summary>Details & Provenance (`cache.ts:L780-L788`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/cache.ts:780-788` (offsets `25934..26288`, hash `34eb91212fb8`)

</details>

### `cargoTargets` (function)

- **Inputs:** `root: string`, `file: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `targets` to `[]`.
2. Stores as `dir`: Calls `path.dirname(path.join(root, file))`.
3. **If** `file.endsWith(".rs")`:
   1. **Loops (for)** over `let base = dir; ; base = path.dirname(base)`:
      1. Stores as `manifest`: Calls `path.join(base, "Cargo.toml")`.
      2. **If** `isFileMemo(manifest, memo)`:
         1. Calls `targets.push(toPosix(path.relative(root, manifest)))`.
      3. **If** `base === root || base === path.dirname(base)`:
         1. **[Opaque expression]** `break;` (`cache.ts:L797`).
   **Otherwise:**
      1. **If** `path.basename(file) === "Cargo.toml"`:
         1. Stores as `manifest`: Calls `path.join(root, file)`.
         2. Stores as `issue`: Calls `untrackedRustInput(root, manifest)`.
         3. **If** `issue`:
            1. Mutates state: Stores `file` → `issue` in `(memo.unresolvedInput ??= new Map())`.
            2. Returns `targets`.
         4. Stores as `{ paths, library }`: Calls `cargoInputs(manifest)`.
         5. **Loops (for-of)** over `const input of ["build.rs", library, ...paths.map((dep) => path.…`:
            1. Stores as `candidate`: Calls `path.resolve(dir, input)`.
            2. Stores as `target`: Calls `resolveExactWithinRoot(root, candidate, memo)`.
            3. **If** `target`:
               1. Calls `targets.push(target)`.
               **Otherwise:**
                  1. **If** `isFileMemo(candidate, memo)`:
                     1. Mutates state: Stores `file` → `"external Cargo input in " + file` in `(memo.unresolvedInput ??= new Map())`.
4. Returns `targets`.

<details>
<summary>Details & Provenance (`cache.ts:L790-L815`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/qa/cache.ts:790-815` (offsets `26290..27488`, hash `884e2d172aa0`)

</details>

### `directImportIdsOf` (function)

- **Inputs:** `root: string`, `id: number`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `readonly number[]`

**Execution sequence:**
1. Sets `ids` to `memo.idToDirectIds[id]`.
2. **If** `ids !== undefined`:
   1. Returns `ids`.
3. Sets `file` to `memo.idToFile[id]`.
4. Stores as `targets`: Calls `directImportsOf(root, file, memo)`.
5. Mutates state: ids = targets.map((target) => internFileId(root, target, memo)).
6. **If** `file.endsWith(".rs") || file.endsWith("Cargo.toml")`:
   1. Mutates state: ids = [...ids, ...cargoTargets(root, file, memo).map((target) => ….
7. Mutates state: memo.idToDirectIds[id] = ids.
8. Returns `ids`.

<details>
<summary>Details & Provenance (`cache.ts:L817-L828`, status: explained)</summary>

- Raw return type: `readonly number[]`
- Source span: `packages/vibestack/src/qa/cache.ts:817-828` (offsets `27490..28033`, hash `0f03cd55e05d`)

</details>

### `resolveLocalCandidate` (function)

- **Inputs:** `root: string`, `candidateBase: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `tryCandidates` to `[]`.
2. **If** `isFileMemo(candidateBase, memo)`:
   1. Calls `tryCandidates.push(candidateBase)`.
   **Otherwise:**
      1. Stores as `jsSwap`: Calls `/\.([cm]?)js(x?)$/.exec(candidateBase)`.
      2. **If** `jsSwap`:
         1. Stores as `prefix`: Calls `candidateBase.slice(0, jsSwap.index)`.
         2. Sets `kind` to `jsSwap[1]`.
         3. Sets `jsx` to `jsSwap[2]`.
         4. **If** `jsx`:
            1. Calls `tryCandidates.push(`${prefix}.${kind}tsx`, `${prefix}.vibex`)`.
            **Otherwise:**
               1. **If** `kind`:
                  1. Calls `tryCandidates.push(`${prefix}.${kind}ts`)`.
                  **Otherwise:**
                     1. Calls `tryCandidates.push(`${prefix}.ts`, `${prefix}.tsx`, `${prefix}.vibe`, `${prefix}.vibex`)`.
      3. **If** `!KNOWN_EXACT_EXT_RE.test(candidateBase)`:
         1. **Loops (for-of)** over `const suffix of IMPORT_SUFFIXES`:
            1. **If** `suffix`:
               1. Calls `tryCandidates.push(candidateBase + suffix)`.
3. **Loops (for-of)** over `const candidate of tryCandidates`:
   1. **If** `!isFileMemo(candidate, memo)`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L857`).
   2. Stores as `real`: Calls `realPathMemo(candidate, memo)`.
   3. **If** `real === null`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L859`).
   4. Stores as `rel`: Calls `toPosix(path.relative(root, real))`.
   5. **If** `!rel || rel.startsWith("../") || path.isAbsolute(rel)`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L861`).
   6. **If** `rel.includes("/node_modules/") || rel.startsWith("node_modules/")`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L862`).
   7. **If** `rel.startsWith(".cache/") || rel.startsWith(".spec-cache/")`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L863`).
   8. Returns `rel`.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`cache.ts:L830-L868`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/qa/cache.ts:830-868` (offsets `28035..29449`, hash `d7d32d544854`)

</details>

### `resolveLocalImport` (function)

- **Inputs:** `root: string`, `fromAbs: string`, `specifier: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `cleanSpec` to `specifier.split(/[?#]/, 1)[0]`.
2. Returns result of: Calls `resolveLocalCandidate(root, path.resolve(path.dirname(fromAbs), cleanSpec), memo)`.

<details>
<summary>Details & Provenance (`cache.ts:L870-L873`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/qa/cache.ts:870-873` (offsets `29451..29720`, hash `800c719b554e`)

</details>

### `pickExportTargets` (function)

- **Inputs:** `node: unknown`, `out: string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `typeof node === "string"`:
   1. Calls `out.push(node)`.
   2. Returns `void`.
2. **If** `!node || typeof node !== "object"`:
   1. Returns `void`.
3. **Loops (for-of)** over `const [condition, target] of Object.entries(node)`:
   1. **If** `!condition.startsWith(".")`:
      1. Calls `pickExportTargets(target, out)`.

<details>
<summary>Details & Provenance (`cache.ts:L875-L884`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/qa/cache.ts:875-884` (offsets `29722..30039`, hash `781958ed55d2`)

</details>

### `resolvePackageExportPaths` (function)

- **Inputs:** `pkg: WorkspacePkgInfo`, `subpath: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `targets` to `[]`.
2. Sets `exp` to `pkg.exports`.
3. **If** `exp && typeof exp === "object" && Object.keys(exp).some((key) => key.startsWith…`:
   1. Sets `rec` to `exp`.
   2. **If** `Object.hasOwn(rec, subpath)`:
      1. Calls `pickExportTargets(rec[subpath], targets)`.
      **Otherwise:**
         1. **Loops (for-of)** over `const [pattern, val] of Object.entries(rec)`:
            1. Stores as `star`: Calls `pattern.indexOf("*")`.
            2. **If** `star < 0`:
               1. **[Opaque expression]** `continue;` (`cache.ts:L896`).
            3. Stores as `prefix`: Calls `pattern.slice(0, star)`.
            4. Stores as `suffix`: Calls `pattern.slice(star + 1)`.
            5. **If** `subpath.startsWith(prefix) && subpath.endsWith(suffix) && subpath.length >= pre…`:
               1. Stores as `matched`: Calls `subpath.slice(prefix.length, subpath.length - suffix.length)`.
               2. Sets `raw` to `[]`.
               3. Calls `pickExportTargets(val, raw)`.
               4. **Loops (for-of)** over `const item of raw`:
                  1. Calls `targets.push(item.replaceAll("*", matched))`.
   **Otherwise:**
      1. **If** `subpath === "."`:
         1. Calls `pickExportTargets(exp, targets)`.
4. **If** `targets.length === 0`:
   1. **If** `subpath === "."`:
      1. **If** `pkg.module`:
         1. Calls `targets.push(pkg.module)`.
      2. **If** `pkg.main`:
         1. Calls `targets.push(pkg.main)`.
      3. Calls `targets.push("./src/index.ts", "./src/index.tsx", "./src/index.vibe", "./index.ts")`.
      **Otherwise:**
         1. Stores as `bare`: Calls `subpath.slice(2)`.
         2. Calls `targets.push(subpath, `./src/${bare}`)`.
5. Returns `[...new Set(targets)]`.

<details>
<summary>Details & Provenance (`cache.ts:L886-L921`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/qa/cache.ts:886-921` (offsets `30041..31489`, hash `f45847fd91f4`)

</details>

### `resolveWorkspaceImport` (function)

- **Inputs:** `root: string`, `specifier: string`, `workspaceMap: Map<string, WorkspacePkgInfo>`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `cleanSpec` to `specifier.split(/[?#]/, 1)[0]`.
2. Sets `pkgName` to `undefined`.
3. Sets `rest` to `""`.
4. **If** `cleanSpec.startsWith("@")`:
   1. Stores as `firstSlash`: Calls `cleanSpec.indexOf("/")`.
   2. **If** `firstSlash < 0`:
      1. Returns `[]`.
   3. Stores as `secondSlash`: Calls `cleanSpec.indexOf("/", firstSlash + 1)`.
   4. **If** `secondSlash < 0`:
      1. Mutates state: pkgName = cleanSpec.
      **Otherwise:**
         1. Mutates state: pkgName = cleanSpec.slice(0, secondSlash).
         2. Mutates state: rest = cleanSpec.slice(secondSlash + 1).
   **Otherwise:**
      1. Stores as `firstSlash`: Calls `cleanSpec.indexOf("/")`.
      2. **If** `firstSlash < 0`:
         1. Mutates state: pkgName = cleanSpec.
         **Otherwise:**
            1. Mutates state: pkgName = cleanSpec.slice(0, firstSlash).
            2. Mutates state: rest = cleanSpec.slice(firstSlash + 1).
5. Stores as `pkg`: Calls `workspaceMap.get(pkgName)`.
6. **If** `!pkg`:
   1. Returns `[]`.
7. Sets `subpath` to `rest ? `./${rest}` : "."`.
8. Stores as `exportTargets`: Calls `resolvePackageExportPaths(pkg, subpath)`.
9. Sets `resolved` to `new Set<string>()`.
10. **Loops (for-of)** over `const target of exportTargets`:
   1. **If** `!target.startsWith(".")`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L959`).
   2. Stores as `candidate`: Calls `path.resolve(pkg.absDir, target)`.
   3. Stores as `hit`: Calls `resolveLocalCandidate(root, candidate, memo)`.
   4. **If** `hit`:
      1. Calls `resolved.add(hit)`.
   5. Stores as `distMatch`: Calls `/^\.\/dist\/(.+)$/.exec(target)`.
   6. **If** `distMatch`:
      1. Stores as `srcCandidate`: Calls `path.resolve(pkg.absDir, "src", distMatch[1])`.
      2. Stores as `srcHit`: Calls `resolveLocalCandidate(root, srcCandidate, memo)`.
      3. **If** `srcHit`:
         1. Calls `resolved.add(srcHit)`.
11. Returns `[...resolved]`.

<details>
<summary>Details & Provenance (`cache.ts:L923-L972`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/qa/cache.ts:923-972` (offsets `31491..33060`, hash `7ebacb90d8ed`)

</details>

### `resolveExactWithinRoot` (function)

- **Inputs:** `root: string`, `candidate: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!isFileMemo(candidate, memo)`:
   1. Returns `undefined`.
2. Stores as `real`: Calls `realPathMemo(candidate, memo)`.
3. **If** `real === null`:
   1. Returns `undefined`.
4. Stores as `rel`: Calls `toPosix(path.relative(root, real))`.
5. **If** `!rel || rel.startsWith("../") || path.isAbsolute(rel)`:
   1. Returns `undefined`.
6. **If** `rel.includes("/node_modules/") || rel.startsWith("node_modules/")`:
   1. Returns `undefined`.
7. **If** `rel.startsWith(".cache/") || rel.startsWith(".spec-cache/")`:
   1. Returns `undefined`.
8. Returns `rel`.

<details>
<summary>Details & Provenance (`cache.ts:L974-L983`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/qa/cache.ts:974-983` (offsets `33062..33633`, hash `bef59fd96886`)

</details>

### `findEnclosingManifestDir` (function)

- **Inputs:** `root: string`, `absFile: string`, `manifestFile: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `realRoot`: Calls `path.resolve(root)`.
2. Stores as `dir`: Calls `path.dirname(absFile)`.
3. **Loops (for)** over `; ; `:
   1. **If** `fs.existsSync(path.join(dir, manifestFile))`:
      1. Returns `dir`.
   2. **If** `dir === realRoot`:
      1. Returns `undefined`.
   3. Stores as `parent`: Calls `path.dirname(dir)`.
   4. **If** `parent === dir || !parent.startsWith(realRoot)`:
      1. Returns `undefined`.
   5. Mutates state: dir = parent.

<details>
<summary>Details & Provenance (`cache.ts:L985-L995`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/qa/cache.ts:985-995` (offsets `33635..34075`, hash `32fc6d199c25`)

</details>

### `scriptResolver` (function)

- **Inputs:** `root: string`, `file: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `((specifier: string, file: string) => string | null) | null`

**Execution sequence:**
1. Mutates state: memo.scriptResolvers ??= new Map().
2. Sets `resolvers` to `memo.scriptResolvers`.
3. Stores as `sourceDir`: Calls `path.dirname(file)`.
4. Stores as `cached`: Calls `resolvers.get(sourceDir)`.
5. **If** `cached !== undefined`:
   1. Returns `cached`.
6. Stores as `dir`: Calls `findEnclosingManifestDir(root, file, "tsconfig.json")`.
7. **If** `dir && !resolvers.has(dir)`:
   1. Stores as `ts`: Calls `tsApi()`.
   2. Sets `options` to `ts.getParsedCommandLineOfConfigFile(path.join(dir, "tsconfig.json"), {}, { ...ts.sy…`.
   3. **If** `options?.paths || options?.baseUrl`:
      1. Stores as `cache`: Calls `ts.createModuleResolutionCache(dir, (name) => name, options)`.
      2. Mutates state: Stores `dir` → `(specifier: string, source: string) => { const …` in `resolvers`.
      **Otherwise:**
         1. Mutates state: Stores `dir` → `null` in `resolvers`.
8. Sets `resolve` to `dir ? resolvers.get(dir) ?? null : null`.
9. Mutates state: Stores `sourceDir` → `resolve` in `resolvers`.
10. Returns `resolve`.

<details>
<summary>Details & Provenance (`cache.ts:L997-L1021`, status: explained)</summary>

- Raw return type: `((specifier: string, file: string) => string | null) | null`
- Source span: `packages/vibestack/src/qa/cache.ts:997-1021` (offsets `34077..35310`, hash `c9b451b13f00`)

</details>

### `bareImportTargets` (function)

- **Inputs:** `root: string`, `file: string`, `name: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Sets `imports` to `memo.workspaceImports ??= new Map<string, readonly string[]>()`.
2. Stores as `targets`: Calls `imports.get(name)`.
3. **If** `!targets`:
   1. Mutates state: targets = resolveWorkspaceImport(root, name, getWorkspaceMap(root, me….
   2. Mutates state: Stores `name` → `targets` in `imports`.
4. Stores as `local`: Calls `scriptResolver(root, file, memo)?.(name, file)`.
5. Returns `local ? [local, ...targets] : targets`.

<details>
<summary>Details & Provenance (`cache.ts:L1023-L1032`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `packages/vibestack/src/qa/cache.ts:1023-1032` (offsets `35312..35800`, hash `ae21bcf8f49d`)

</details>

### `sameAliases` (function)

- **Inputs:** `root: string`, `file: string`, `entry: QaCachedFileEntry`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!entry.scriptAliases?.length`:
   1. Returns `true`.
2. **If** `file.endsWith(".py")`:
   1. Returns result of: Calls `entry.scriptAliases.every(([candidate, target]) => candidate === "" ? JSON.stringify([p…`.
3. Returns result of: Calls `entry.scriptAliases.every(([name, target]) => { const resolved = name.startsWith("./") …`.

<details>
<summary>Details & Provenance (`cache.ts:L1034-L1046`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/cache.ts:1034-1046` (offsets `35802..36617`, hash `5a9f3bbbd1ea`)

</details>

### `getCargoPackageName` (function)

- **Inputs:** `cargoDir: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `string | null`

**Execution sequence:**
1. Mutates state: memo.cargoPackageNames ??= new Map().
2. Stores as `cached`: Calls `memo.cargoPackageNames.get(cargoDir)`.
3. **If** `cached !== undefined`:
   1. Returns `cached`.
4. Sets `result` to `null`.
5. **Runs protected scope** with failure handling:
   1. Stores as `text`: Calls `fs.readFileSync(path.join(cargoDir, "Cargo.toml"), "utf8")`.
   2. Sets `inPackage` to `false`.
   3. **Loops (for-of)** over `const rawLine of text.split(/\r?\n/)`:
      1. Stores as `line`: Calls `rawLine.replace(/#.*$/, "").trim()`.
      2. **If** `!line`:
         1. **[Opaque expression]** `continue;` (`cache.ts:L1058`).
      3. **If** `line.startsWith("[")`:
         1. Mutates state: inPackage = /^\[package\]$/i.test(line).
         2. **[Opaque expression]** `continue;` (`cache.ts:L1061`).
      4. **If** `!inPackage`:
         1. **[Opaque expression]** `continue;` (`cache.ts:L1063`).
      5. Stores as `m`: Calls `/^name\s*=\s*["']([^"']+)["']/.exec(line)`.
      6. **If** `m`:
         1. Mutates state: result = m[1]!.trim().replaceAll("-", "_").
         2. **[Opaque expression]** `break;` (`cache.ts:L1067`).
   **On failure** (`any exception`): handles via `undefined`.
6. Mutates state: Stores `cargoDir` → `result` in `memo.cargoPackageNames`.
7. Returns `result`.

<details>
<summary>Details & Provenance (`cache.ts:L1048-L1073`, status: explained)</summary>

- Raw return type: `string | null`
- Source span: `packages/vibestack/src/qa/cache.ts:1048-1073` (offsets `36619..37514`, hash `48c177000a9c`)

</details>

### `getCargoWorkspaceCrates` (function)

- **Inputs:** `root: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `Map<string, string>`

**Execution sequence:**
1. **If** `memo.cargoWorkspaceCrates`:
   1. Returns `memo.cargoWorkspaceCrates`.
2. Sets `crates` to `new Map<string, string>()`.
3. Sets `seenDirs` to `new Set<string>()`.
4. Sets `registerCrateDir` to `(crateDir: string) => { const resolved = path.resolve(crateDir); if (seenDirs.has(r…`.
5. Calls `registerCrateDir(root)`.
6. Stores as `rootCargo`: Calls `path.join(root, "Cargo.toml")`.
7. **If** `isFileMemo(rootCargo, memo)`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `text`: Calls `fs.readFileSync(rootCargo, "utf8")`.
      2. **Loops (for-of)** over `const pat of parseTomlStringArray(text, /^\[workspace\]$/i, "m…`:
         1. **If** `!pat.includes("*")`:
            1. Calls `registerCrateDir(path.join(root, pat))`.
            **Otherwise:**
               1. **Loops (for-of)** over `const found of fs.globSync(pat, { cwd: root })`:
                  1. Calls `registerCrateDir(path.join(root, found))`.
      **On failure** (`any exception`): handles via `undefined`.
8. Mutates state: memo.codeDirs ??= discoverCodeDirs(root).
9. **Loops (for-of)** over `const dirRel of memo.codeDirs`:
   1. **If** `dirRel`:
      1. Calls `registerCrateDir(path.join(root, dirRel))`.
10. Mutates state: memo.cargoWorkspaceCrates = crates.
11. Returns `crates`.

<details>
<summary>Details & Provenance (`cache.ts:L1075-L1127`, status: explained)</summary>

- Raw return type: `Map<string, string>`
- Source span: `packages/vibestack/src/qa/cache.ts:1075-1127` (offsets `37516..39615`, hash `5412eb0fa773`)

</details>

### `resolveRustModulePath` (function)

- **Inputs:** `root: string`, `baseDir: string`, `segments: readonly string[]`, `memo: QaFingerprintMemo`, `found: Set<string>`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `matched` to `false`.
2. **Loops (for)** over `let len = segments.length; len >= 1; len--`:
   1. Stores as `sub`: Calls `segments.slice(0, len)`.
   2. Stores as `asFile`: Calls `resolveExactWithinRoot(root, path.join(baseDir, ...sub.slice(0, -1), `${sub[sub.length …`.
   3. **If** `asFile`:
      1. Calls `found.add(asFile)`.
      2. Mutates state: matched = true.
      3. **[Opaque expression]** `break;` (`cache.ts:L1143`).
   4. Stores as `asMod`: Calls `resolveExactWithinRoot(root, path.join(baseDir, ...sub, "mod.rs"), memo)`.
   5. **If** `asMod`:
      1. Calls `found.add(asMod)`.
      2. Mutates state: matched = true.
      3. **[Opaque expression]** `break;` (`cache.ts:L1149`).
3. Returns `matched`.

<details>
<summary>Details & Provenance (`cache.ts:L1129-L1153`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/cache.ts:1129-1153` (offsets `39617..40299`, hash `68c6eda5be1e`)

</details>

### `extractRustImports` (function)

- **Inputs:** `root: string`, `absFile: string`, `text: string`, `raw: string`, `memo: QaFingerprintMemo`, `found: Set<string>`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `unresolved` to `false`.
2. Stores as `dir`: Calls `path.dirname(absFile)`.
3. Stores as `baseName`: Calls `path.basename(absFile)`.
4. Stores as `stem`: Calls `baseName.replace(/\.rs$/, "")`.
5. Sets `isModEntry` to `baseName === "lib.rs" || baseName === "main.rs" || baseName === "mod.rs"`.
6. **Loops (for-of)** over `const { candidates, explicit } of rustModules(absFile, raw, text)`:
   1. Stores as `hit`: Calls `candidates.map((candidate) => resolveExactWithinRoot(root, candidate, memo)).find(Boole…`.
   2. **If** `hit`:
      1. Calls `found.add(hit)`.
      **Otherwise:**
         1. **If** `explicit`:
            1. Mutates state: unresolved = true.
7. Stores as `cargoDir`: Calls `findEnclosingManifestDir(root, absFile, "Cargo.toml")`.
8. Sets `crateSrcDir` to `cargoDir && fs.existsSync(path.join(cargoDir, "src")) ? path.join(cargoDir, "src") …`.
9. Sets `cratePkgName` to `cargoDir ? getCargoPackageName(cargoDir, memo) : null`.
10. Stores as `workspaceCrates`: Calls `getCargoWorkspaceCrates(root, memo)`.
11. **Loops (for-of)** over `const { path: [origin, ...segments]… of rustPaths(text, true)`:
   1. Stores as `segs`: Calls `segments.filter((seg) => seg !== "*")`.
   2. **If** `origin === "super"`:
      1. Sets `superDir` to `isModEntry ? path.dirname(dir) : dir`.
      2. **If** `!resolveRustModulePath(root, superDir, segs, memo, found)`:
         1. Calls `resolveRustModulePath(root, path.dirname(dir), segs, memo, found)`.
      **Otherwise:**
         1. **If** `origin === "self"`:
            1. Calls `resolveRustModulePath(root, isModEntry ? dir : path.join(dir, stem), segs, memo, found)`.
            **Otherwise:**
               1. **If** `origin`:
                  1. Sets `target` to `origin === "crate" || origin === cratePkgName ? crateSrcDir : workspaceCrates.get(o…`.
                  2. **If** `!target`:
                     1. **[Opaque expression]** `continue;` (`cache.ts:L1191`).
                  3. Stores as `resolved`: Calls `resolveRustModulePath(root, target, segs, memo, found)`.
                  4. **If** `!resolved || origin !== "crate"`:
                     1. Stores as `lib`: Calls `resolveExactWithinRoot(root, path.join(target, "lib.rs"), memo)`.
                     2. **If** `lib`:
                        1. Calls `found.add(lib)`.
12. Returns `unresolved`.

<details>
<summary>Details & Provenance (`cache.ts:L1155-L1200`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/cache.ts:1155-1200` (offsets `40301..42247`, hash `d38650c78c0c`)

</details>

### `pytestSettings` (function)

- **Inputs:** `file: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `PytestSettings | undefined`

**Execution sequence:**
1. Sets `cache` to `memo.pytestSettings ??= new Map()`.
2. **If** `!cache.has(file)`:
   1. Mutates state: Stores `file` → `parsePytestSettings(path.basename(file), fs.rea…` in `cache`.
3. Returns result of: Calls `cache.get(file)`.

<details>
<summary>Details & Provenance (`cache.ts:L1204-L1208`, status: explained)</summary>

- Raw return type: `PytestSettings | undefined`
- Source span: `packages/vibestack/src/qa/cache.ts:1204-1208` (offsets `42310..42595`, hash `2e0f5da75906`)

</details>

### `parsePytestSettings` (function)

- **Inputs:** `name: string`, `text: string`
- **Contract (declared/inferred):** Returns `PytestSettings | undefined`

**Execution sequence:**
1. Sets `words` to `(value: string) => [...value.matchAll(/"([^"]+)"|'([^']+)'|(\S+)/g)].map((m) => m[1…`.
2. **If** `name.endsWith(".toml")`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `toml`: Calls `parseToml(text)`.
      2. Sets `table` to `name === "pyproject.toml" ? (isRecord(toml.tool) && toml.tool.pytest) : toml.pytest`.
      3. **If** `!isRecord(table)`:
         1. Returns `name === "pyproject.toml" ? undefined : { paths: [], addopts: "" }`.
      4. Sets `{ pythonpath, addopts }` to `isRecord(table.ini_options) ? table.ini_options : table`.
      5. Sets `paths` to `Array.isArray(pythonpath) ? pythonpath.map(String) : words(String(pythonpath ?? ""))`.
      6. Returns `{ paths, addopts: Array.isArray(addopts) ? addopts.join(" ") : String(addopts ?? "") }`.
      **On failure** (`any exception`):
         1. Returns `undefined`.
3. Sets `section` to `name === "setup.cfg" ? "[tool:pytest]" : "[pytest]"`.
4. Stores as `lines`: Calls `text.split(/\r?\n/).map((s) => s.replace(/(?:^|\s)[#;].*$/, "").trimEnd())`.
5. Stores as `start`: Calls `lines.findIndex((s) => s.trim() === section)`.
6. Sets `settings` to `{ paths: [], addopts: "" }`.
7. **If** `start < 0`:
   1. Returns `name.endsWith("pytest.ini") ? settings : undefined`.
8. Sets `collecting` to `""`.
9. **Loops (for-of)** over `const line of lines.slice(start + 1)`:
   1. **If** `!line`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L1231`).
   2. **If** `line.trimStart().startsWith("[")`:
      1. **[Opaque expression]** `break;` (`cache.ts:L1232`).
   3. Stores as `key`: Calls `/^\s*(\w+)\s*[:=]\s*(.*)$/.exec(line)`.
   4. **If** `key || !/^\s/.test(line)`:
      1. Mutates state: collecting = key?.[1] ?? "".
   5. Sets `value` to `key?.[2] ?? line`.
   6. **If** `collecting === "pythonpath"`:
      1. Calls `settings.paths.push(...words(value))`.
   7. **If** `collecting === "addopts"`:
      1. Mutates state: settings.addopts += " " + value.
10. Returns `settings`.

<details>
<summary>Details & Provenance (`cache.ts:L1210-L1240`, status: explained)</summary>

- Raw return type: `PytestSettings | undefined`
- Source span: `packages/vibestack/src/qa/cache.ts:1210-1240` (offsets `42597..44268`, hash `93ab9be06da8`)

</details>

### `volatilePytestOptions` (function)

- **Inputs:** `value: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `/(?:^|[\s'"])(?:@|-c|--config-file\b|--(?:lf|last-failed|sw|stepwise)\b|-p(?!\s*no:)|(?…`.

<details>
<summary>Details & Provenance (`cache.ts:L1242-L1244`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/cache.ts:1242-1244` (offsets `44270..44493`, hash `42aa6fc6898b`)

</details>

### `pytestPaths` (function)

- **Inputs:** `root: string`, `dir: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Mutates state: memo.pythonPaths ??= new Map().
2. Stores as `cached`: Calls `memo.pythonPaths.get(dir)`.
3. **If** `cached`:
   1. Returns `cached`.
4. Sets `paths` to `undefined`.
5. **Loops (for-of)** over `const name of PYTEST_CONFIG_FILES`:
   1. Stores as `file`: Calls `path.join(dir, name)`.
   2. **If** `!resolveExactWithinRoot(root, file, memo)`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L1253`).
   3. Sets `entries` to `pytestSettings(file, memo)?.paths`.
   4. **If** `entries`:
      1. Mutates state: paths = entries.map((p) => path.resolve(dir, p)).
      2. **[Opaque expression]** `break;` (`cache.ts:L1257`).
6. Mutates state: paths ??= dir === root || path.dirname(dir) === dir ? [] : pytestPath….
7. Mutates state: Stores `dir` → `paths` in `memo.pythonPaths`.
8. Returns `paths`.

<details>
<summary>Details & Provenance (`cache.ts:L1246-L1263`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `packages/vibestack/src/qa/cache.ts:1246-1263` (offsets `44495..45195`, hash `628e0b1963c8`)

</details>

### `resolvePythonModule` (function)

- **Inputs:** `base: string`, `parts: readonly string[]`, `resolve: (candidate: string) => string | undefined`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Loops (for)** over `let len = parts.length; len > 0; len--`:
   1. Stores as `stem`: Calls `path.join(base, ...parts.slice(0, len))`.
   2. Sets `file` to `resolve(path.join(stem, "__init__.py")) ?? resolve(stem + ".py")`.
   3. **If** `file`:
      1. Returns `file`.
2. Returns `undefined`.

<details>
<summary>Details & Provenance (`cache.ts:L1265-L1272`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/qa/cache.ts:1265-1272` (offsets `45197..45562`, hash `0376f03dfae0`)

</details>

### `extractPythonImports` (function)

- **Inputs:** `root: string`, `absFile: string`, `text: string`, `memo: QaFingerprintMemo`, `found: Set<string>`, `aliases?: Map<string, string | null>`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `dir`: Calls `path.dirname(absFile)`.
2. Stores as `pyProjectDir`: Calls `findEnclosingManifestDir(root, absFile, "pyproject.toml")`.
3. Stores as `testFile`: Calls `/(?:^|\/)tests?\/|(?:^|\/)(?:conftest|test_[^/]+|[^/]+_test)\.py$/.test(toPosix(path.re…`.
4. Stores as `configured`: Calls `pytestPaths(root, dir, memo)`.
5. Mutates state: Stores `""` → `JSON.stringify([configured, process.env.PYTHONP…` in `aliases`.
6. Sets `searchBases` to `[...new Set([ ...(testFile && !isFileMemo(path.join(dir, "__init__.py"), memo) ? [d…`.
7. Sets `external` to `false`.
8. Sets `resolve` to `(candidate: string) => { const rel = toPosix(path.relative(root, candidate)); if (r…`.
9. Stores as `lines`: Calls `text.split("\n")`.
10. Sets `code` to `scanPythonLines(lines).code`.
11. Stores as `imports`: Calls `pythonImports(code)`.
12. Stores as `plugins`: Calls `pytestPlugins(lines, code)`.
13. **Loops (for-of)** over `const module of plugins.modules`:
   1. Calls `imports.push({ module })`.
14. **Loops (for-of)** over `const { module, member } of imports`:
   1. Sets `dots` to `/^\.+/.exec(module)?.[0].length ?? 0`.
   2. Stores as `parts`: Calls `module.split(".").filter(Boolean)`.
   3. Sets `bases` to `dots ? [path.resolve(dir, "../".repeat(dots - 1))] : searchBases`.
   4. **Loops (for-of)** over `const base of bases`:
      1. Stores as `hit`: Calls `resolvePythonModule(base, parts, resolve)`.
      2. Sets `child` to `member && resolvePythonModule(base, [...parts, member], resolve)`.
      3. **If** `hit || child`:
         1. **If** `hit`:
            1. Calls `found.add(hit)`.
         2. **If** `child`:
            1. Calls `found.add(child)`.
         3. **Loops (for)** over `let len = 1; len < parts.length; len++`:
            1. Stores as `parent`: Calls `resolve(path.join(base, ...parts.slice(0, len), "__init__.py"))`.
            2. **If** `parent`:
               1. Calls `found.add(parent)`.
         4. **[Opaque expression]** `break;` (`cache.ts:L1327`).
15. Returns `external || plugins.dynamic || imports.some(({ binding }) => binding === "pytest_plugins")`.

<details>
<summary>Details & Provenance (`cache.ts:L1274-L1332`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/cache.ts:1274-1332` (offsets `45564..48062`, hash `646a2cc71fd1`)

</details>

### `getSolidityRemappings` (function)

- **Inputs:** `projectDir: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `readonly [string, string][]`

**Execution sequence:**
1. Mutates state: memo.solidityRemappings ??= new Map().
2. Stores as `cached`: Calls `memo.solidityRemappings.get(projectDir)`.
3. **If** `cached !== undefined`:
   1. Returns `cached`.
4. Sets `entries` to `[]`.
5. Sets `addLine` to `(raw: string) => { const trimmed = raw.trim(); if (!trimmed || trimmed.startsWith("…`.
6. Stores as `remapFile`: Calls `path.join(projectDir, "remappings.txt")`.
7. **If** `fs.existsSync(remapFile)`:
   1. **Runs protected scope** with failure handling:
      1. **Loops (for-of)** over `const line of fs.readFileSync(remapFile, "utf8").split(/\r?\n/)`:
         1. Calls `addLine(line)`.
      **On failure** (`any exception`): handles via `undefined`.
8. Stores as `foundryFile`: Calls `path.join(projectDir, "foundry.toml")`.
9. **If** `fs.existsSync(foundryFile)`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `text`: Calls `fs.readFileSync(foundryFile, "utf8")`.
      2. Stores as `m`: Calls `/\bremappings\s*=\s*\[([\s\S]*?)\]/.exec(text)`.
      3. **If** `m`:
         1. **Loops (for-of)** over `const s of m[1]!.matchAll(/["']([^"']+)["']/g)`:
            1. Calls `addLine(s[1]!)`.
      **On failure** (`any exception`): handles via `undefined`.
10. Calls `entries.sort((a, b) => b[0].length - a[0].length)`.
11. Mutates state: Stores `projectDir` → `entries` in `memo.solidityRemappings`.
12. Returns `entries`.

<details>
<summary>Details & Provenance (`cache.ts:L1334-L1371`, status: explained)</summary>

- Raw return type: `readonly [string, string][]`
- Source span: `packages/vibestack/src/qa/cache.ts:1334-1371` (offsets `48064..49417`, hash `f82ca8aacd5f`)

</details>

### `extractSolidityImports` (function)

- **Inputs:** `root: string`, `absFile: string`, `text: string`, `memo: QaFingerprintMemo`, `found: Set<string>`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `foundryDir` to `findEnclosingManifestDir(root, absFile, "foundry.toml") ?? root`.
2. Stores as `remappings`: Calls `getSolidityRemappings(foundryDir, memo)`.
3. Sets `solImportRe` to `/^\s*import\s+(?:[^;"']+\s+from\s+)?["']([^"']+)["']\s*;/gm`.
4. **Loops (for-of)** over `const match of text.matchAll(solImportRe)`:
   1. Stores as `spec`: Calls `match[1]!.trim()`.
   2. **If** `!spec`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L1386`).
   3. **If** `spec.startsWith("./") || spec.startsWith("../")`:
      1. Stores as `hit`: Calls `resolveExactWithinRoot(root, path.resolve(path.dirname(absFile), spec), memo)`.
      2. **If** `hit`:
         1. Calls `found.add(hit)`.
      3. **[Opaque expression]** `continue;` (`cache.ts:L1390`).
   4. Sets `mapped` to `undefined`.
   5. **Loops (for-of)** over `const [prefix, target] of remappings`:
      1. **If** `spec.startsWith(prefix)`:
         1. Mutates state: mapped = path.resolve(foundryDir, target + spec.slice(prefix.length)).
         2. **[Opaque expression]** `break;` (`cache.ts:L1396`).
   6. Sets `candidate` to `mapped ?? path.resolve(foundryDir, spec)`.
   7. Stores as `hit`: Calls `resolveExactWithinRoot(root, candidate, memo)`.
   8. **If** `hit`:
      1. Calls `found.add(hit)`.

<details>
<summary>Details & Provenance (`cache.ts:L1373-L1403`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/qa/cache.ts:1373-1403` (offsets `49419..50506`, hash `7bb1a5e6142f`)

</details>

### `gradleDirs` (function)

- **Inputs:** `root: string`, `absFile: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `{ moduleDir: any; projectDir: any; }`

**Execution sequence:**
1. Sets `moduleDir` to `undefined`.
2. **If** `!toRelWithinRoot(root, absFile)`:
   1. Returns `{ moduleDir: root, projectDir: root }`.
3. **Loops (for)** over `let dir = path.dirname(absFil…; ; dir = path.dirname(dir)`:
   1. Sets `has` to `(name: string) => isFileMemo(path.join(dir, name), memo) || isFileMemo(path.join(di…`.
   2. **If** `!moduleDir && has("build.gradle")`:
      1. Mutates state: moduleDir = dir.
   3. **If** `has("settings.gradle") || dir === root || path.dirname(dir) === dir`:
      1. Returns `{ moduleDir: moduleDir ?? dir, projectDir: dir }`.

<details>
<summary>Details & Provenance (`cache.ts:L1405-L1413`, status: explained)</summary>

- Raw return type: `{ moduleDir: any; projectDir: any; }`
- Source span: `packages/vibestack/src/qa/cache.ts:1405-1413` (offsets `50508..51100`, hash `5d096222835d`)

</details>

### `targetSources` (function)

- **Inputs:** `root: string`, `absFile: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Stores as `swift`: Calls `absFile.endsWith(".swift")`.
2. Sets `targetDir` to `swift ? findEnclosingManifestDir(root, absFile, "Package.swift") ?? root : gradleDi…`.
3. Sets `pattern` to `swift ? "Sources/**/*.swift" : "src/main/{java,kotlin}/**/*.{java,kt}"`.
4. Returns result of: Calls `moduleSources(root, targetDir, pattern, memo)`.

<details>
<summary>Details & Provenance (`cache.ts:L1415-L1422`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `packages/vibestack/src/qa/cache.ts:1415-1422` (offsets `51102..51539`, hash `988507d23ef1`)

</details>

### `moduleSources` (function)

- **Inputs:** `root: string`, `targetDir: string`, `pattern: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Mutates state: memo.targetModuleFiles ??= new Map().
2. Sets `key` to ``${targetDir}\0${pattern}``.
3. Stores as `cached`: Calls `memo.targetModuleFiles.get(key)`.
4. **If** `cached !== undefined`:
   1. Returns `cached`.
5. Sets `out` to `[]`.
6. **Loops (for-of)** over `const entry of fs.globSync(pattern, { cwd: targetDir, withFileTy…`:
   1. **If** `!entry.isFile()`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L1436`).
   2. Stores as `hit`: Calls `resolveExactWithinRoot(root, path.join(entry.parentPath, entry.name), memo)`.
   3. **If** `hit`:
      1. Calls `out.push(hit)`.
7. Calls `out.sort()`.
8. Mutates state: Stores `key` → `out` in `memo.targetModuleFiles`.
9. Returns `out`.

<details>
<summary>Details & Provenance (`cache.ts:L1424-L1443`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `packages/vibestack/src/qa/cache.ts:1424-1443` (offsets `51541..52257`, hash `f09944df534b`)

</details>

### `extractDirectImports` (exported function)

- **Author intent (jsdoc):** Extract direct local/workspace/module dependencies of a source or test file across all supported languages.
- **Inputs:** `root: string`, `absFile: string`, `text: string`, `memo?: QaFingerprintMemo`, `aliases?: Map<string, string | null>`
- **Contract (declared/inferred):** Returns `{ files: string[]; hasUnresolvedImport: boolean; }`

**Execution sequence:**
1. Sets `resolvedRoot` to `memo?.root ?? fs.realpathSync(path.resolve(root))`.
2. Sets `activeMemo` to `memo ?? createQaFingerprintMemo(undefined, resolvedRoot)`.
3. Sets `found` to `new Set<string>()`.
4. Sets `hasUnresolvedImport` to `false`.
5. Stores as `ext`: Calls `path.extname(absFile).toLowerCase()`.
6. **If** `ext === ".rs"`:
   1. Stores as `code`: Calls `rustCodeLines(text).join("\n")`.
   2. Mutates state: hasUnresolvedImport = extractRustImports(resolvedRoot, absFile, code, text, activ….
   3. **Loops (for-of)** over `const include of rustIncludes(text, code)`:
      1. Stores as `asset`: Calls `resolveRustInclude(resolvedRoot, absFile, include)`.
      2. Sets `target` to `asset && resolveExactWithinRoot(resolvedRoot, asset, activeMemo)`.
      3. **If** `target`:
         1. Calls `found.add(target)`.
      4. **If** `!target || (include?.source && !target.endsWith(".rs"))`:
         1. Mutates state: hasUnresolvedImport = true.
   **Otherwise:**
      1. **If** `ext === ".py"`:
         1. Mutates state: hasUnresolvedImport = extractPythonImports(resolvedRoot, absFile, text, activeMem….
         **Otherwise:**
            1. **If** `ext === ".sol"`:
               1. Calls `extractSolidityImports(resolvedRoot, absFile, text, activeMemo, found)`.
               **Otherwise:**
                  1. **If** `TARGET_MODULE_FILE.test(absFile)`:
                     1. Stores as `self`: Calls `toRelWithinRoot(resolvedRoot, absFile)`.
                     2. **Loops (for-of)** over `const file of targetSources(resolvedRoot, absFile, activeMemo)`:
                        1. **If** `file !== self`:
                           1. Calls `found.add(file)`.
                     **Otherwise:**
                        1. **Loops (for-of)** over `const pattern of [FROM_IMPORT_RE, SIDE_EFFECT_IMPORT_RE, CALL_IMPO…`:
                           1. Mutates state: pattern.lastIndex = 0.
                           2. **Loops (for-of)** over `const match of text.matchAll(pattern)`:
                              1. Sets `spec` to `match[2]`.
                              2. **If** `spec.startsWith("./") || spec.startsWith("../")`:
                                 1. Stores as `target`: Calls `resolveLocalImport(resolvedRoot, absFile, spec, activeMemo)`.
                                 2. Mutates state: Stores `spec` → `target ?? null` in `aliases`.
                                 3. **If** `target`:
                                    1. Calls `found.add(target)`.
                                    **Otherwise:**
                                       1. Mutates state: hasUnresolvedImport = true.
                                 **Otherwise:**
                                    1. Sets `name` to `spec.split("?", 1)[0]`.
                                    2. Stores as `targets`: Calls `bareImportTargets(resolvedRoot, absFile, name, activeMemo)`.
                                    3. Mutates state: Stores `name` → `JSON.stringify(targets)` in `aliases`.
                                    4. **Loops (for-of)** over `const target of targets`:
                                       1. Calls `found.add(target)`.
7. Returns `{ files: [...found].sort(), hasUnresolvedImport }`.

<details>
<summary>Details & Provenance (`cache.ts:L1446-L1496`, status: explained)</summary>

- Raw return type: `{ files: string[]; hasUnresolvedImport: boolean; }`
- Source span: `packages/vibestack/src/qa/cache.ts:1446-1496` (offsets `52374..54682`, hash `74bd66987c06`)

</details>

### `directImportsOf` (function)

- **Inputs:** `root: string`, `file: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. Stores as `cached`: Calls `memo.directImports.get(file)`.
2. **If** `cached !== undefined`:
   1. Returns `cached`.
3. **If** `TARGET_MODULE_FILE.test(file)`:
   1. Returns result of: Calls `targetSources(root, path.join(root, file), memo)`.
4. **If** `!SCANNABLE_CODE_FILE.test(file)`:
   1. Mutates state: Stores `file` → `[]` in `memo.directImports`.
   2. Returns `[]`.
5. Stores as `abs`: Calls `path.join(root, file)`.
6. **If** `!isFileMemo(abs, memo)`:
   1. Mutates state: Stores `file` → `[]` in `memo.directImports`.
   2. Returns `[]`.
7. Stores as `{ sig: workspaceSig }`: Calls `getWorkspaceMap(root, memo)`.
8. Sets `disk` to `memo.disk`.
9. **If** `disk`:
   1. Stores as `stampInfo`: Calls `statStampMemo(abs, memo)`.
   2. Stores as `existing`: Calls `ownGet(disk.index.files, file)`.
   3. **If** `stampInfo && existing && existing.settled && existing.stamp === stampInfo.stamp…`:
      1. Mutates state: Stores `abs` → `existing.sha256` in `memo.fileDigests`.
      2. Mutates state: Stores `file` → `existing.directImports` in `memo.directImports`.
      3. Returns `existing.directImports`.
10. Sets `buf` to `undefined`.
11. **Runs protected scope** with failure handling:
   1. Mutates state: buf = fs.readFileSync(abs).
   **On failure** (`any exception`):
      1. Mutates state: Stores `file` → `[]` in `memo.directImports`.
      2. Returns `[]`.
12. Stores as `sha256`: Calls `createHash("sha256").update(buf).digest("hex")`.
13. Mutates state: Stores `abs` → `sha256` in `memo.fileDigests`.
14. Stores as `text`: Calls `buf.toString("utf8")`.
15. Sets `aliases` to `new Map<string, string | null>()`.
16. Stores as `imports`: Calls `extractDirectImports(root, abs, text, memo, aliases)`. *(callee intent: Extract direct local/workspace/module dependencies of a source or test file across all supported languages.)*
17. Sets `result` to `imports.files`.
18. Sets `dynamic` to `file.endsWith(".rs") && (text.includes("env") || path.basename(file) === "build.rs"…`.
19. Sets `hasUnresolvedImport` to `imports.hasUnresolvedImport || !!dynamic`.
20. **If** `hasUnresolvedImport && (file.endsWith(".rs") || file.endsWith(".py"))`:
   1. Sets `reason` to `file.endsWith(".py") ? "cannot safely track external Python imports or dynamic pyte…`.
   2. Mutates state: Stores `file` → `reason` in `(memo.unresolvedInput ??= new Map())`.
21. Mutates state: Stores `file` → `result` in `memo.directImports`.
22. **If** `disk`:
   1. Stores as `stampInfo`: Calls `statStampMemo(abs, memo)`.
   2. **If** `stampInfo`:
      1. Stores as `existing`: Calls `ownGet(disk.index.files, file)`.
      2. Sets `unchanged` to `existing && existing.stamp === stampInfo.stamp && existing.settled === stampInfo.se…`.
      3. **If** `!unchanged`:
         1. Sets `next` to `{ ...(existing && existing.stamp === stampInfo.stamp ? existing : {}), stamp: stamp…`.
         2. **If** `!hasUnresolvedImport`:
            1. **[Opaque expression]** `delete next.hasUnresolvedImport` (`cache.ts:L1584`).
         3. **If** `aliases.size`:
            1. Mutates state: next.scriptAliases = [...aliases].
            **Otherwise:**
               1. **[Opaque expression]** `delete next.scriptAliases` (`cache.ts:L1586`).
         4. Mutates state: disk.index.files[file] = next.
         5. Mutates state: disk.dirty = true.
23. Returns `result`.

<details>
<summary>Details & Provenance (`cache.ts:L1498-L1594`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `packages/vibestack/src/qa/cache.ts:1498-1594` (offsets `54684..58524`, hash `fb02f428d673`)

</details>

### `collectImportClosure` (function)

- **Inputs:** `root: string`, `seedFiles: readonly string[]`, `maxDepth: number`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `ClosureResult`

**Execution sequence:**
1. Stores as `canonicalSeeds`: Calls `[...new Set(seedFiles.map((raw) => raw.replaceAll("\\", "/")))].sort()`.
2. Sets `seedKey` to ``${maxDepth}\0${canonicalSeeds.join("\0")}``.
3. Stores as `cached`: Calls `memo.closures.get(seedKey)`.
4. **If** `cached !== undefined`:
   1. Returns `cached`.
5. Sets `epoch` to `(memo.visitEpoch ?? 0) + 1`.
6. Mutates state: memo.visitEpoch = epoch.
7. Sets `ensureCapacity` to `(id: number) => { let marks = memo.visitMarks; if (!marks || marks.length <= id) { …`.
8. Sets `queueIds` to `[]`.
9. Sets `queueDepths` to `[]`.
10. Sets `visitedIds` to `[]`.
11. Sets `pkgIdxSet` to `new Set<number>()`.
12. **Loops (for-of)** over `const file of canonicalSeeds`:
   1. Stores as `id`: Calls `internFileId(root, file, memo)`.
   2. Stores as `marks`: Calls `ensureCapacity(id)`.
   3. **If** `marks[id] !== epoch`:
      1. Mutates state: marks[id] = epoch.
      2. Calls `visitedIds.push(id)`.
      3. Calls `queueIds.push(id)`.
      4. Calls `queueDepths.push(0)`.
      5. Sets `pkgIdx` to `memo.idToPkgIdx[id]`.
      6. **If** `pkgIdx >= 0`:
         1. Calls `pkgIdxSet.add(pkgIdx)`.
13. **Loops (for)** over `let i = 0; i < queueIds.length; i++`:
   1. Sets `id` to `queueIds[i]`.
   2. Sets `depth` to `queueDepths[i]`.
   3. **If** `depth >= maxDepth`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L1647`).
   4. Stores as `wholeModule`: Calls `TARGET_MODULE_FILE.test(memo.idToFile[id])`.
   5. **Loops (for-of)** over `const targetId of directImportIdsOf(root, id, memo)`:
      1. Stores as `marks`: Calls `ensureCapacity(targetId)`.
      2. **If** `marks[targetId] !== epoch`:
         1. Mutates state: marks[targetId] = epoch.
         2. Calls `visitedIds.push(targetId)`.
         3. **If** `!wholeModule`:
            1. Calls `queueIds.push(targetId)`.
            2. Calls `queueDepths.push(depth + 1)`.
         4. Sets `pkgIdx` to `memo.idToPkgIdx[targetId]`.
         5. **If** `pkgIdx >= 0`:
            1. Calls `pkgIdxSet.add(pkgIdx)`.
14. Calls `visitedIds.sort((a, b) => { const fa = memo.idToFile[a]; const fb = memo.idToFile[b]; r…`.
15. Sets `files` to `new Array<string>(visitedIds.length)`.
16. Sets `chunks` to `new Array<string>(visitedIds.length)`.
17. **Loops (for)** over `let i = 0; i < visitedIds.length; i++`:
   1. Sets `id` to `visitedIds[i]`.
   2. Mutates state: files[i] = memo.idToFile[id].
   3. Mutates state: chunks[i] = digestLineForId(root, id, memo).
18. Sets `entry` to `{ files, codeChunk: chunks.join(""), pkgIndices: [...pkgIdxSet], }`.
19. Mutates state: Stores `seedKey` → `entry` in `memo.closures`.
20. Returns `entry`.

<details>
<summary>Details & Provenance (`cache.ts:L1602-L1684`, status: explained)</summary>

- Raw return type: `ClosureResult`
- Source span: `packages/vibestack/src/qa/cache.ts:1602-1684` (offsets `58637..61221`, hash `5b718927f166`)

</details>

### `collectEmulatorFilesWithChunk` (function)

- **Inputs:** `root: string`, `manifestRelPath: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `{ files: readonly string[]; chunk: string; }`

**Execution sequence:**
1. Stores as `normalized`: Calls `manifestRelPath.replaceAll("\\", "/").trim()`.
2. Stores as `cached`: Calls `memo.emulators.get(normalized)`.
3. **If** `cached !== undefined`:
   1. Returns `cached`.
4. Stores as `absManifest`: Calls `path.resolve(root, normalized)`.
5. Sets `manifestRel` to `path.isAbsolute(normalized) || path.win32.isAbsolute(normalized) ? undefined : toRe…`.
6. **If** `!manifestRel || !isFileMemo(absManifest, memo)`:
   1. Sets `empty` to `{ files: [] as readonly string[], chunk: "" }`.
   2. Mutates state: Stores `normalized` → `empty` in `memo.emulators`.
   3. Returns `empty`.
7. Stores as `realManifest`: Calls `realPathMemo(absManifest, memo)`.
8. **If** `!realManifest || !toRelWithinRoot(root, realManifest)`:
   1. Sets `empty` to `{ files: [] as readonly string[], chunk: "" }`.
   2. Mutates state: Stores `normalized` → `empty` in `memo.emulators`.
   3. Returns `empty`.
9. Sets `files` to `new Set<string>([manifestRel])`.
10. **Runs protected scope** with failure handling:
   1. Stores as `raw`: Calls `JSON.parse(fs.readFileSync(absManifest, "utf8"))`.
   2. Sets `entries` to `raw && typeof raw === "object" && Array.isArray((raw as { entries?: unknown }).entr…`.
   3. **Loops (for-of)** over `const entry of entries`:
      1. **If** `!entry || typeof entry !== "object"`:
         1. **[Opaque expression]** `continue;` (`cache.ts:L1718`).
      2. Sets `list` to `(entry as { files?: unknown }).files`.
      3. **If** `!Array.isArray(list)`:
         1. **[Opaque expression]** `continue;` (`cache.ts:L1720`).
      4. **Loops (for-of)** over `const file of list`:
         1. **If** `typeof file !== "string" || !file.trim()`:
            1. **[Opaque expression]** `continue;` (`cache.ts:L1722`).
         2. Stores as `clean`: Calls `file.replaceAll("\\", "/").trim()`.
         3. **If** `path.isAbsolute(clean) || path.win32.isAbsolute(clean)`:
            1. **[Opaque expression]** `continue;` (`cache.ts:L1724`).
         4. Stores as `absFile`: Calls `path.resolve(root, clean)`.
         5. Stores as `relFile`: Calls `toRelWithinRoot(root, absFile)`.
         6. **If** `!relFile`:
            1. **[Opaque expression]** `continue;` (`cache.ts:L1727`).
         7. **If** `isFileMemo(absFile, memo)`:
            1. Stores as `realFile`: Calls `realPathMemo(absFile, memo)`.
            2. **If** `!realFile || !toRelWithinRoot(root, realFile)`:
               1. **[Opaque expression]** `continue;` (`cache.ts:L1730`).
         8. Calls `files.add(relFile)`.
   **On failure** (`any exception`): handles via `undefined`.
11. Stores as `sorted`: Calls `[...files].sort()`.
12. Sets `chunk` to `""`.
13. **Loops (for-of)** over `const file of sorted`:
   1. Mutates state: chunk += `\0EMULATOR\0${file}\0${fileDigestMemo(root, path.join(root….
14. Sets `computed` to `{ files: sorted, chunk }`.
15. Mutates state: Stores `normalized` → `computed` in `memo.emulators`.
16. Returns `computed`.

<details>
<summary>Details & Provenance (`cache.ts:L1686-L1747`, status: explained)</summary>

- Raw return type: `{ files: readonly string[]; chunk: string; }`
- Source span: `packages/vibestack/src/qa/cache.ts:1686-1747` (offsets `61223..63656`, hash `4f211892eb0c`)

</details>

### `computeSpecSectionHash` (function)

- **Inputs:** `story: Pick<QaStory, "id" | "spec" | "title" | "prose"…`, `ownerSpec: Spec | undefined`, `specs: readonly Spec[]`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `cached`: Calls `memo.specSectionHashes.get(story.id)`.
2. **If** `cached !== undefined`:
   1. Returns `cached`.
3. Stores as `hash`: Calls `createHash("sha256")`.
4. Calls `hash.update(JSON.stringify(["vibestack-qa-v1", QA_SCHEMA_VERSION, story.id, story.spec,…`.
5. Calls `hash.update("\0PROSE\0")`.
6. Calls `hash.update(story.prose.replace(/\r\n/g, "\n").trim())`.
7. Stores as `sortedRules`: Calls `[...story.rules].sort((a, b) => a.key.localeCompare(b.key))`.
8. **Loops (for-of)** over `const rule of sortedRules`:
   1. Calls `hash.update("\0RULE\0")`.
   2. Calls `hash.update(JSON.stringify([rule.key, rule.prose.replace(/\r\n/g, "\n").trim(), rule.co…`.
9. **If** `ownerSpec && sortedRules.length`:
   1. Stores as `ownerRulesByKey`: Calls `memo.ownerRulesBySpec.get(story.spec)`.
   2. **If** `!ownerRulesByKey`:
      1. Mutates state: ownerRulesByKey = new Map(ownerSpec.rules.map((r) => [r.key, r])).
      2. Mutates state: Stores `story.spec` → `ownerRulesByKey` in `memo.ownerRulesBySpec`.
   3. Sets `depMap` to `new Map<string, string>()`.
   4. **Loops (for-of)** over `const rule of sortedRules`:
      1. Sets `canonicalRule` to `ownerRulesByKey.get(rule.key) ?? rule`.
      2. **Loops (for-of)** over `const dep of dependencies(ownerSpec, canonicalRule, specs)`:
         1. Sets `key` to ``${dep.spec.file}\0${dep.rule.key}``.
         2. **If** `!depMap.has(key)`:
            1. Mutates state: Stores `key` → `dep.rule.code.replace(/\r\n/g, "\n").trim()` in `depMap`.
   5. **Loops (for-of)** over `const [depKey, depCode] of [...depMap.entries()].sort(([a], [b]) => a.locale…`:
      1. Calls `hash.update("\0RULE_DEP\0")`.
      2. Calls `hash.update(JSON.stringify([depKey, depCode]))`.
10. Stores as `digest`: Calls `hash.digest("hex")`.
11. Mutates state: Stores `story.id` → `digest` in `memo.specSectionHashes`.
12. Returns `digest`.

<details>
<summary>Details & Provenance (`cache.ts:L1749-L1792`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/cache.ts:1749-1792` (offsets `63658..65431`, hash `3a908f005225`)

</details>

### `scriptConfigInputs` (function)

- **Inputs:** `root: string`, `files: readonly string[]`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Mutates state: memo.scriptConfigurations ??= new Map().
2. Sets `dirs` to `new Set<string>()`.
3. **Loops (for-of)** over `const file of files`:
   1. **If** `!/\.(?:[cm]?[jt]sx?|vibex?)$/.test(file)`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L1798`).
   2. Stores as `parts`: Calls `toPosix(file).split("/")`.
   3. **Loops (while)** over `parts.pop()`:
      1. Stores as `dir`: Calls `parts.join("/")`.
      2. **If** `dirs.has(dir)`:
         1. **[Opaque expression]** `break;` (`cache.ts:L1802`).
      3. Calls `dirs.add(dir)`.
4. Sets `inputs` to `new Set<string>()`.
5. **Loops (for-of)** over `const dir of dirs`:
   1. Stores as `cached`: Calls `memo.scriptConfigurations.get(dir)`.
   2. **If** `cached`:
      1. **Loops (for-of)** over `const file of cached`:
         1. Calls `inputs.add(file)`.
      2. **[Opaque expression]** `continue;` (`cache.ts:L1811`).
   3. Sets `found` to `new Set<string>()`.
   4. Sets `include` to `(absolute: string) => { const file = resolveExactWithinRoot(root, absolute, memo); …`.
   5. **Loops (for-of)** over `const name of [...VITEST_CONFIG_NAMES, "tsconfig.json", "tsconf…`:
      1. Calls `include(path.join(root, dir, name))`.
   6. Stores as `publicDir`: Calls `path.join(root, dir, "public")`.
   7. Sets `responses` to `fs.lstatSync(publicDir, { throwIfNoEntry: false })?.isDirectory() ? filesUnder(publ…`.
   8. **Loops (for-of)** over `const name of ["index.html", "tokens.json", "public/_headers", …`:
      1. Stores as `file`: Calls `resolveExactWithinRoot(root, path.join(root, dir, name), memo)`.
      2. **If** `file`:
         1. Calls `found.add(file)`.
   9. Mutates state: Stores `dir` → `[...found]` in `memo.scriptConfigurations`.
   10. **Loops (for-of)** over `const file of found`:
      1. Calls `inputs.add(file)`.
6. Returns `[...inputs]`.

<details>
<summary>Details & Provenance (`cache.ts:L1794-L1877`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/qa/cache.ts:1794-1877` (offsets `65433..69365`, hash `c66aa2f20f99`)

</details>

### `collectStoryConfigAndLock` (function)

- **Inputs:** `root: string`, `story: QaStory`, `pkgIndices: readonly number[]`, `closureFiles: readonly string[]`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `{ configFiles: string[]; configChunk: string; lockDigest: string; configIssue?: string; }`

**Execution sequence:**
1. Sets `dirs` to `new Set<string>([""])`.
2. **If** `story.owner`:
   1. Calls `dirs.add(`${story.owner}/`)`.
3. **If** `!memo.workspaceList`:
   1. Calls `getWorkspaceMap(root, memo)`.
4. Sets `wsList` to `memo.workspaceList ?? []`.
5. Sets `workspaceDirs` to `new Set<string>([root])`.
6. **If** `story.owner`:
   1. Calls `workspaceDirs.add(path.join(root, story.owner))`.
7. Mutates state: memo.codeDirs ??= discoverCodeDirs(root).
8. **Loops (for-of)** over `const file of [...story.srcFiles, ...story.testFiles, ...story.…`:
   1. Stores as `prefix`: Calls `longestCodeDirPrefix(file, memo.codeDirs)`.
   2. **If** `prefix`:
      1. Calls `dirs.add(prefix)`.
   3. **If** `/\.(?:kt|java)$/.test(file)`:
      1. Stores as `{ projectDir, moduleDir }`: Calls `gradleDirs(root, path.join(root, file), memo)`.
      2. **Loops (for-of)** over `const dir of [projectDir, moduleDir]`:
         1. **If** `dir !== root`:
            1. Calls `dirs.add(toPosix(path.relative(root, dir)) + "/")`.
9. **Loops (for-of)** over `const idx of pkgIndices`:
   1. Sets `pkg` to `wsList[idx]`.
   2. **If** `!pkg`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L1905`).
   3. Calls `dirs.add(`${pkg.relDir}/`)`.
   4. Calls `workspaceDirs.add(pkg.absDir)`.
10. Stores as `rust`: Calls `story.testFiles.some((file) => file.endsWith(".rs"))`.
11. **If** `rust`:
   1. **Loops (for-of)** over `const file of closureFiles`:
      1. **If** `file.endsWith("/Cargo.toml")`:
         1. Calls `dirs.add(path.posix.dirname(file) + "/")`.
12. Stores as `python`: Calls `story.testFiles.some((file) => file.endsWith(".py"))`.
13. Stores as `node`: Calls `story.testFiles.some((file) => /\.(?:[cm]?[jt]sx?|vibex?)$/.test(file))`.
14. Stores as `jvm`: Calls `story.testFiles.some((file) => /\.(?:kt|java)$/.test(file))`.
15. Sets `gradleTests` to `new Map<string, NonNullable<ReturnType<typeof gradleTarget>>>()`.
16. **If** `jvm`:
   1. **Loops (for-of)** over `const file of story.testFiles`:
      1. Stores as `target`: Calls `gradleTarget(root, file)`.
      2. **If** `target`:
         1. Mutates state: Stores `target.moduleDir` → `target` in `gradleTests`.
17. Sets `testOwners` to `new Set<string>()`.
18. Sets `environments` to `new Map<string, string>()`.
19. **If** `node`:
   1. Sets `inputs` to `memo.workspaceTestFiles ??= new Map()`.
   2. **Loops (for-of)** over `const file of story.testFiles`:
      1. **If** `!/\.(?:[cm]?[jt]sx?|vibex?)$/.test(file)`:
         1. **[Opaque expression]** `continue;` (`cache.ts:L1931`).
      2. Sets `owner` to `findEnclosingManifestDir(root, path.join(root, file), "package.json") ?? root`.
      3. **If** `!inputs.has(owner)`:
         1. Mutates state: Stores `owner` → `workspaceTestFiles(owner, root)` in `inputs`.
      4. Stores as `files`: Calls `inputs.get(owner)`.
      5. Stores as `env`: Calls `testEnvDigest(owner, root)`.
      6. **If** `!files || env === undefined`:
         1. Mutates state: Stores `file` → `"cannot safely track Turbo test inputs for " + …` in `(memo.unresolvedInput ??= new Map())`.
         **Otherwise:**
            1. **If** `files.length`:
               1. Calls `testOwners.add(owner)`.
            2. **If** `env`:
               1. Mutates state: Stores `toPosix(path.relative(root, owner))` → `env` in `environments`.
20. Sets `testEnv` to `environments.size ? JSON.stringify([...environments].sort(([a], [b]) => a.localeCom…`.
21. Stores as `dirsKey`: Calls `JSON.stringify([rust, python, node, jvm, [...gradleTests], [...dirs].sort(), [...testOw…`.
22. Stores as `configInfo`: Calls `memo.configChunks.get(dirsKey)`.
23. **If** `!configInfo`:
   1. Sets `configSet` to `new Set<string>()`.
   2. **Loops (for-of)** over `const owner of testOwners`:
      1. **Loops (for-of)** over `const file of memo.workspaceTestFiles?.get(owner) ?? []`:
         1. Calls `configSet.add(file)`.
   3. Sets `parts` to `[]`.
   4. **If** `node`:
      1. Calls `parts.push("\0NODE\0" + nodeTestEnvironment() + testEnv)`.
   5. **If** `jvm`:
      1. Calls `parts.push("\0GRADLE-v2\0")`.
   6. Sets `gradleProjects` to `new Set<string>()`.
   7. Sets `configIssue` to `undefined`.
   8. **Loops (for-of)** over `const { dir, moduleDir, task, catal… of gradleTests.values()`:
      1. Calls `gradleProjects.add(dir)`.
      2. Calls `gradleProjects.add(moduleDir)`.
      3. **If** `unresolvedAlias`:
         1. Mutates state: configIssue ??= "cannot resolve Gradle plugin alias in " + (toPosix(path.re….
      4. **Loops (for-of)** over `const input of [catalog, path.join(dir, "gradle.properties"), pa…`:
         1. **If** `!isFileMemo(input, memo)`:
            1. **[Opaque expression]** `continue;` (`cache.ts:L1959`).
         2. Stores as `file`: Calls `resolveExactWithinRoot(root, input, memo)`.
         3. **If** `file`:
            1. Calls `configSet.add(file)`.
            **Otherwise:**
               1. Mutates state: configIssue ??= "cannot safely track external Gradle input " + path.basenam….
      5. Sets `sets` to `task.endsWith(":testDebugUnitTest") ? "{test,debug,testDebug}" : "test"`.
      6. **Loops (for-of)** over `const file of moduleSources(root, moduleDir, `src/${sets}/{java…`:
         1. Calls `configSet.add(file)`.
   9. **If** `python`:
      1. Calls `parts.push("\0PYTEST-v3\0" + targetEnvironment("python"))`.
   10. **If** `rust`:
      1. Calls `parts.push("\0CARGO-v2\0" + targetEnvironment("rust"))`.
      2. Sets `settings` to `new Set([...dirs].flatMap((dir) => rustSettingsFiles(path.join(root, dir), true)))`.
      3. **Loops (for-of)** over `const file of settings`:
         1. Stores as `rel`: Calls `toRelWithinRoot(root, file)`.
         2. **If** `rel`:
            1. Calls `configSet.add(rel)`.
            **Otherwise:**
               1. Mutates state: configIssue ??= untrackedRustInput(root, file).
               2. Calls `parts.push(`\0RUST\0${path.basename(file)}\0${fileDigestIfExists(file)}`)`.
   11. **Loops (for-of)** over `const dir of dirs`:
      1. **Loops (for-of)** over `const name of STORY_CONFIG_FILES`:
         1. Sets `rel` to ``${dir}${name}``.
         2. **If** `isFileMemo(path.join(root, rel), memo)`:
            1. Calls `configSet.add(rel)`.
   12. Stores as `configFiles`: Calls `[...configSet].sort()`.
   13. **Loops (for-of)** over `const file of configFiles`:
      1. **If** `rust`:
         1. Mutates state: configIssue ??= untrackedRustInput(root, path.join(root, file)).
      2. **If** `gradleProjects.size && /(?:^|\/)build\.gradle(?:\.kts)?$/.test(file) && gradleP…`:
         1. Stores as `{ code }`: Calls `jvmSource(fs.readFileSync(path.join(root, file), "utf8"))`.
         2. **If** `/\b(?:sourceSets|srcDirs?|setSrcDirs)\b/.test(code)`:
            1. Mutates state: configIssue ??= "cannot safely track custom source sets in " + file.
      3. Calls `parts.push(`\0CONFIG\0${file}\0${fileDigestMemo(root, path.join(root, file), memo)}`)`.
   14. Stores as `configChunk`: Calls `parts.join("")`.
   15. Mutates state: configInfo = { configFiles, configChunk, configIssue }.
   16. Mutates state: Stores `dirsKey` → `configInfo` in `memo.configChunks`.
24. **If** `memo.lockFile === undefined`:
   1. Mutates state: memo.lockFile = packageManager(root).lock ?? null.
25. Sets `lockDigest` to `""`.
26. **If** `memo.lockFile`:
   1. Stores as `sortedDirs`: Calls `[...workspaceDirs].sort()`.
   2. Stores as `key`: Calls `sortedDirs.join("\0")`.
   3. Stores as `cached`: Calls `memo.lockSlices.get(key)`.
   4. **If** `cached !== undefined`:
      1. Mutates state: lockDigest = cached.
      **Otherwise:**
         1. **Runs protected scope** with failure handling:
            1. Mutates state: lockDigest = lockSliceDigest(memo.lockFile, sortedDirs).
            **On failure** (`any exception`):
               1. Mutates state: lockDigest = fileDigestMemo(root, memo.lockFile, memo).
         2. Mutates state: Stores `key` → `lockDigest` in `memo.lockSlices`.
27. Sets `polyglotLockFiles` to `[]`.
28. **Loops (for-of)** over `const dir of [...dirs].sort()`:
   1. **Loops (for-of)** over `const name of POLYGLOT_LOCK_FILES`:
      1. Sets `rel` to ``${dir}${name}``.
      2. **If** `isFileMemo(path.join(root, rel), memo)`:
         1. Calls `polyglotLockFiles.push(rel)`.
29. **If** `polyglotLockFiles.length > 0`:
   1. Stores as `lockHash`: Calls `createHash("sha256")`.
   2. **If** `lockDigest`:
      1. Calls `lockHash.update(`node:${lockDigest}\0`)`.
   3. **Loops (for-of)** over `const rel of polyglotLockFiles.sort()`:
      1. Calls `lockHash.update(`poly:${rel}\0${fileDigestMemo(root, path.join(root, rel), memo)}\0`)`.
   4. Mutates state: lockDigest = lockHash.digest("hex").
30. Returns `{ configFiles: polyglotLockFiles.length > 0 ? [...new Set([...configInfo.configFiles, ...…`.

<details>
<summary>Details & Provenance (`cache.ts:L1879-L2044`, status: explained)</summary>

- Raw return type: `{ configFiles: string[]; configChunk: string; lockDigest: string; configIssue?: string; }`
- Source span: `packages/vibestack/src/qa/cache.ts:1879-2044` (offsets `69367..76758`, hash `65c66a1adeaf`)

</details>

### `computeStoryFingerprint` (exported function)

- **Author intent (jsdoc):** Compute a content-addressed SHA-256 fingerprint for a single story over: - QA schema version, - Story prose, rules under the story, rule dependencies in shared domain/imported specs, and imported spec files, - Citing `src/`, `test/`, and `qa/` files plus their local & workspace imports, - Owning `package.json`, `tsconfig.json`, `vitest.config.*`, and lockfile slice digest, - `emulators/manifest.json` and its referenced emulator files (if present).
- **Inputs:** `root: string`, `story: QaStory`, `options: StoryFingerprintOptions`
- **Contract (declared/inferred):** Returns `StoryFingerprintResult`

**Execution sequence:**
1. Sets `resolvedRoot` to `options.memo?.root ?? fs.realpathSync(path.resolve(root))`.
2. Sets `maxDepth` to `options.maxImportDepth ?? Number.MAX_SAFE_INTEGER`.
3. Sets `manifestPath` to `options.emulatorManifest ?? DEFAULT_EMULATOR_MANIFEST`.
4. Stores as `precomputedSpecHash`: Calls `options.memo?.specSectionHashes.get(story.id)`.
5. Sets `specs` to `precomputedSpecHash !== undefined ? (options.specs ?? options.memo?.specs ?? []) : …`.
6. Sets `memo` to `options.memo ?? createQaFingerprintMemo(specs, resolvedRoot)`.
7. **If** `precomputedSpecHash === undefined && memo.specsByFile.size === 0 && specs.lengt…`:
   1. **Loops (for-of)** over `const spec of specs`:
      1. Mutates state: Stores `spec.file` → `spec` in `memo.specsByFile`.
8. Stores as `ownerSpec`: Calls `memo.specsByFile.get(story.spec)`.
9. Sets `specSectionHash` to `precomputedSpecHash ?? computeSpecSectionHash(story, ownerSpec, specs, memo)`.
10. Stores as `emulatorData`: Calls `collectEmulatorFilesWithChunk(resolvedRoot, manifestPath, memo)`.
11. Sets `seedFiles` to `[...story.srcFiles, ...story.testFiles, ...story.qaFiles, ...story.prototypeFiles, …`.
12. Calls `seedFiles.push(...scriptConfigInputs(resolvedRoot, seedFiles, memo))`.
13. Sets `pytestIssue` to `undefined`.
14. **Loops (for-of)** over `const file of story.testFiles`:
   1. **If** `file.endsWith(".rs")`:
      1. Stores as `module`: Calls `rustTestModule(path.join(resolvedRoot, file))`.
      2. **If** `module`:
         1. **Loops (for-of)** over `const entry of module.entries`:
            1. Calls `seedFiles.push(toPosix(path.relative(resolvedRoot, entry)))`.
   2. **If** `!file.endsWith(".py")`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L2082`).
   3. **If** `process.env.PYTEST_PLUGINS || volatilePytestOptions(process.env.PYTEST_ADDOPTS …`:
      1. Mutates state: pytestIssue = "cannot safely track pytest options from PYTEST_ADDOPTS or ….
   4. Stores as `parts`: Calls `file.split("/")`.
   5. **Loops (while)** over `parts.pop()`:
      1. **Loops (for-of)** over `const config of [...PYTEST_CONFIG_FILES, "__init__.py", "conftest…`:
         1. Stores as `rel`: Calls `[...parts, config].join("/")`.
         2. Stores as `abs`: Calls `path.join(resolvedRoot, rel)`.
         3. **If** `!isFileMemo(abs, memo)`:
            1. **[Opaque expression]** `continue;` (`cache.ts:L2091`).
         4. **If** `!resolveExactWithinRoot(resolvedRoot, abs, memo)`:
            1. Mutates state: pytestIssue ??= "cannot safely track external pytest input " + rel + ". Rer….
            2. **[Opaque expression]** `continue;` (`cache.ts:L2094`).
         5. Calls `seedFiles.push(rel)`.
         6. **If** `!pytestIssue && PYTEST_CONFIG_FILES.has(config) && volatilePytestOptions(pytest…`:
            1. Mutates state: pytestIssue = "cannot safely track pytest addopts in " + rel + ". Rerun t….
15. Stores as `canonicalSeeds`: Calls `[...new Set(seedFiles.map((raw) => raw.replaceAll("\\", "/")))].sort()`.
16. Stores as `seedKey`: Calls `JSON.stringify([canonicalSeeds, story.journeyFiles])`.
17. Sets `importedSpecParts` to `[]`.
18. **Loops (for-of)** over `const importedSpec of story.importedSpecs`:
   1. Stores as `abs`: Calls `located(resolvedRoot, importedSpec)`.
   2. Calls `importedSpecParts.push(`\0IMPORT_SPEC\0${importedSpec}\0${fileDigestMemo(resolvedRoot, …`.
19. Stores as `importedSpecsChunk`: Calls `importedSpecParts.join("")`.
20. Sets `buildTrackedFiles` to `( closureFiles: readonly string[], configFiles: readonly string[], emulatorFiles: r…`.
21. Stores as `closure`: Calls `collectImportClosure(resolvedRoot, canonicalSeeds, maxDepth, memo)`.
22. Stores as `{ configFiles, configChunk, lockDigest,…`: Calls `collectStoryConfigAndLock( resolvedRoot, story, closure.pkgIndices, closure.files, memo…`.
23. Stores as `hash`: Calls `createHash("sha256")`.
24. Calls `hash.update("vibestack-qa-fp-v7\0")`.
25. Calls `hash.update(specSectionHash)`.
26. Calls `hash.update(seedKey)`.
27. **If** `importedSpecsChunk`:
   1. Calls `hash.update(importedSpecsChunk)`.
28. **If** `closure.codeChunk`:
   1. Calls `hash.update(closure.codeChunk)`.
29. **If** `configChunk`:
   1. Calls `hash.update(configChunk)`.
30. **If** `lockDigest`:
   1. Calls `hash.update(`\0LOCK\0${lockDigest}`)`.
31. **If** `emulatorData.chunk`:
   1. Calls `hash.update(emulatorData.chunk)`.
32. Stores as `fingerprint`: Calls `hash.digest("hex")`.
33. Sets `closureFiles` to `[...closure.files]`.
34. Sets `emulatorFiles` to `[...emulatorData.files]`.
35. Stores as `trackedFiles`: Calls `buildTrackedFiles(closureFiles, configFiles, emulatorFiles)`.
36. Sets `unresolved` to `memo.unresolvedInput && closureFiles.find((file) => memo.unresolvedInput!.has(file))`.
37. Sets `unresolvedInput` to `unresolved ? memo.unresolvedInput!.get(unresolved) : configIssue ?? pytestIssue`.
38. Returns `{ fingerprint, closureFiles, emulatorFiles, trackedFiles, ...(unresolvedInput ? { unresol…`.

<details>
<summary>Details & Provenance (`cache.ts:L2054-L2180`, status: explained)</summary>

- Raw return type: `StoryFingerprintResult`
- Source span: `packages/vibestack/src/qa/cache.ts:2054-2180` (offsets `77238..82908`, hash `7d79bf03165c`)

</details>

### `collectSpecConfigStamps` (function)

- **Inputs:** `root: string`, `specDir: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Sets `out` to `{}`.
2. Sets `recordStamp` to `(rel: string) => { const info = statStampMemo(path.join(root, rel), memo); out[rel]…`.
3. Calls `recordStamp("package.json")`.
4. Calls `recordStamp("vibestack.json")`.
5. **Loops (for-of)** over `const ownerDir of Object.values(loadConfig(root).spec.owners)`:
   1. **Loops (for-of)** over `const manifestName of OWNER_MANIFEST_FILES`:
      1. Calls `recordStamp(`${ownerDir}/${manifestName}`)`.
   2. Mutates state: out[`${ownerDir}/${specDir}`] = fs.existsSync(path.join(root, ownerDir, specDir)) ? "1" : "….
6. Stores as `specRoot`: Calls `path.join(root, specDir)`.
7. **If** `fs.existsSync(specRoot)`:
   1. **Runs protected scope** with failure handling:
      1. **Loops (for-of)** over `const entry of fs.readdirSync(specRoot, { withFileTypes: true })`:
         1. **If** `!entry.isDirectory()`:
            1. **[Opaque expression]** `continue;` (`cache.ts:L2200`).
         2. **Loops (for-of)** over `const base of [`apps/${entry.name}`, `packages/${entry.name}`]`:
            1. Calls `recordStamp(`${base}/package.json`)`.
            2. Mutates state: out[`${base}/${specDir}`] = fs.existsSync(path.join(root, base, specDir)) ? "1" : "0".
      **On failure** (`any exception`): handles via `undefined`.
8. Returns `out`.

<details>
<summary>Details & Provenance (`cache.ts:L2182-L2209`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/qa/cache.ts:2182-2209` (offsets `82910..84106`, hash `9b706ef5de33`)

</details>

### `loadSpecStoriesCached` (function)

- **Inputs:** `root: string`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `{ baseStories: QaStorySpecBase[]; specs?: readonly Spec[]; }`

**Execution sequence:**
1. Sets `specDir` to `loadConfig(root).spec.dir`.
2. Stores as `projectSpecs`: Calls `specFiles(root).sort()`.
3. **If** `!projectSpecs.length`:
   1. Returns `{ baseStories: [], specs: [] }`.
4. Stores as `configStamps`: Calls `collectSpecConfigStamps(root, specDir, memo)`.
5. Sets `disk` to `memo.disk`.
6. Sets `cached` to `disk?.index.specIndex`.
7. **If** `cached && cached.specDir === specDir && cached.stories.every((story) => Array.i…`:
   1. Stores as `configKeys`: Calls `Object.keys(configStamps).sort()`.
   2. Stores as `cachedConfigKeys`: Calls `Object.keys(cached.configStamps).sort()`.
   3. Sets `configMatch` to `configKeys.length === cachedConfigKeys.length && configKeys.every((k, idx) => k ===…`.
   4. Stores as `cachedProjectSpecs`: Calls `Object.keys(cached.specStamps).filter((f) => !isStd(f)).sort()`.
   5. Sets `specListMatch` to `projectSpecs.length === cachedProjectSpecs.length && projectSpecs.every((f, idx) =>…`.
   6. **If** `configMatch && specListMatch`:
      1. Sets `allStampsValid` to `true`.
      2. **Loops (for-of)** over `const [specFile, expectedStamp] of Object.entries(cached.specStamps)`:
         1. Stores as `info`: Calls `statStampMemo(located(root, specFile), memo)`.
         2. **If** `!info || !info.settled || info.stamp !== expectedStamp`:
            1. Mutates state: allStampsValid = false.
            2. **[Opaque expression]** `break;` (`cache.ts:L2244`).
      3. **If** `allStampsValid`:
         1. Sets `baseStories` to `[]`.
         2. **Loops (for-of)** over `const item of cached.stories`:
            1. Mutates state: Stores `item.id` → `item.specSectionHash` in `memo.specSectionHashes`.
            2. Sets `{ specSectionHash: _hash, ...base }` to `item`.
            3. Calls `baseStories.push(base)`.
         3. Returns `{ baseStories }`.
8. Stores as `specs`: Calls `readSpecs(root)`.
9. **Loops (for-of)** over `const spec of specs`:
   1. Mutates state: Stores `spec.file` → `spec` in `memo.specsByFile`.
10. Stores as `baseStories`: Calls `extractStoriesFromSpecs(root, specs)`.
11. Stores as `cachedStories`: Calls `baseStories.map((story) => ({ ...story, specSectionHash: computeSpecSectionHash(story, …`.
12. **If** `disk`:
   1. Sets `specStamps` to `{}`.
   2. **Loops (for-of)** over `const spec of specs`:
      1. Stores as `info`: Calls `statStampMemo(located(root, spec.file), memo)`.
      2. Mutates state: specStamps[spec.file] = info?.settled ? info.stamp : info ? `unsettled:${info.stamp….
   3. **If** `Object.keys(specStamps).length > 0`:
      1. Mutates state: disk.index.specIndex = { specDir, configStamps, specStamps, stories: cachedStories….
      2. Mutates state: disk.dirty = true.
13. Returns `{ baseStories, specs }`.

<details>
<summary>Details & Provenance (`cache.ts:L2211-L2285`, status: explained)</summary>

- Raw return type: `{ baseStories: QaStorySpecBase[]; specs?: readonly Spec[]; }`
- Source span: `packages/vibestack/src/qa/cache.ts:2211-2285` (offsets `84108..86881`, hash `1575b2aa8402`)

</details>

### `scanCitationsCached` (function)

- **Inputs:** `root: string`, `dirs: readonly string[]`, `memo: QaFingerprintMemo`
- **Contract (declared/inferred):** Returns `Citation[]`

**Execution sequence:**
1. Sets `specDir` to `loadConfig(root).spec.dir`.
2. Sets `citationsSpecDir` to `"links-v5:" + specDir`.
3. Sets `disk` to `memo.disk`.
4. Sets `rows` to `[]`.
5. **Loops (for-of)** over `const dir of dirs`:
   1. Stores as `absDir`: Calls `path.join(root, dir)`.
   2. **If** `!fs.existsSync(absDir)`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L2295`).
   3. **Loops (for-of)** over `const file of packageCode(absDir)`:
      1. Sets `rel` to ``${dir}${file}``.
      2. Stores as `abs`: Calls `path.join(absDir, file)`.
      3. Stores as `stampInfo`: Calls `statStampMemo(abs, memo)`.
      4. **If** `!stampInfo`:
         1. **[Opaque expression]** `continue;` (`cache.ts:L2300`).
      5. Sets `existing` to `disk ? ownGet(disk.index.files, rel) : undefined`.
      6. **If** `existing && existing.settled && existing.stamp === stampInfo.stamp && existing.…`:
         1. Mutates state: Stores `abs` → `existing.sha256` in `memo.fileDigests`.
         2. **Loops (for-of)** over `const item of existing.citations`:
            1. Calls `rows.push(item)`.
         3. **[Opaque expression]** `continue;` (`cache.ts:L2312`).
      7. Sets `buf` to `undefined`.
      8. **Runs protected scope** with failure handling:
         1. Mutates state: buf = fs.readFileSync(abs).
         **On failure** (`any exception`):
            1. **[Opaque expression]** `continue;` (`cache.ts:L2319`).
      9. Stores as `sha256`: Calls `createHash("sha256").update(buf).digest("hex")`.
      10. Mutates state: Stores `abs` → `sha256` in `memo.fileDigests`.
      11. Stores as `items`: Calls `fileCitations(rel, buf.toString("utf8"), specDir)`.
      12. **Loops (for-of)** over `const item of items`:
         1. Calls `rows.push(item)`.
      13. **If** `disk`:
         1. Sets `next` to `{ ...(existing && existing.stamp === stampInfo.stamp ? existing : {}), stamp: stamp…`.
         2. Mutates state: disk.index.files[rel] = next.
         3. Mutates state: disk.dirty = true.
6. Returns `rows`.

<details>
<summary>Details & Provenance (`cache.ts:L2287-L2342`, status: explained)</summary>

- Raw return type: `Citation[]`
- Source span: `packages/vibestack/src/qa/cache.ts:2287-2342` (offsets `86883..88631`, hash `3f897c278ff5`)

</details>

### `receiptsPath` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `path.join(path.resolve(root), QA_RECEIPTS_FILE)`.

<details>
<summary>Details & Provenance (`cache.ts:L2344-L2346`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/cache.ts:2344-2346` (offsets `88633..88738`, hash `990d054f1a98`)

</details>

### `withReceiptsLock` (function)

- **Inputs:** `root: string`, `fn: () => T`
- **Contract (declared/inferred):** Returns `T`

**Execution sequence:**
1. Stores as `dir`: Calls `path.dirname(receiptsPath(root))`.
2. Stores as `lockFile`: Calls `path.join(dir, "receipts.lock")`.
3. Sets `deadline` to `performance.now() + RECEIPTS_LOCK_TIMEOUT_MS`.
4. Sets `delay` to `10`.
5. **Loops (for)** over `; ; `:
   1. Calls `fs.mkdirSync(dir, { recursive: true })`.
   2. Sets `held` to `undefined`.
   3. **Runs protected scope** with failure handling:
      1. Mutates state: held = tryLock(lockFile).
      **On failure** (`error (error)`):
         1. **If** `!(error instanceof Error && "code" in error && error.code === "ENOENT")`:
            1. **Throws** `error`.
   4. **If** `typeof held === "function"`:
      1. **Ensures cleanup afterwards** around:
         1. Returns result of: Calls `fn()`.
         **Always afterwards (finally):**
            1. Calls `held()`.
   5. Sets `remaining` to `deadline - performance.now()`.
   6. **If** `remaining <= 0`:
      1. **Throws** `new Error(`QA receipts are busy (${lockFile}). Retry after the other QA process…`.
   7. Calls `Atomics.wait(LOCK_SLEEP_BUF, 0, 0, Math.min(remaining, delay))`.
   8. Mutates state: delay = Math.min(200, delay * 2).

<details>
<summary>Details & Provenance (`cache.ts:L2351-L2376`, status: explained)</summary>

- Raw return type: `T`
- Source span: `packages/vibestack/src/qa/cache.ts:2351-2376` (offsets `88846..89772`, hash `52bfcd6b99c4`)

</details>

### `emptyStore` (function)

- **Inputs:** `defaultBranch: string`
- **Contract (declared/inferred):** Returns `QaReceiptStore`

**Execution sequence:**
1. Returns `{ version: QA_SCHEMA_VERSION, defaultBranch, branches: nullProtoRecord<Record<string, QaR…`.

<details>
<summary>Details & Provenance (`cache.ts:L2378-L2384`, status: explained)</summary>

- Raw return type: `QaReceiptStore`
- Source span: `packages/vibestack/src/qa/cache.ts:2378-2384` (offsets `89774..89963`, hash `34276a7c80e8`)

</details>

### `readQaReceipts` (exported function)

- **Author intent (jsdoc):** Read `.cache/qa/receipts.json`, returning an empty versioned store if absent or invalid.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `QaReceiptStore`

**Execution sequence:**
1. Stores as `raw`: Calls `receiptData(root)`.
2. Stores as `store`: Calls `emptyStore(raw.defaultBranch)`.
3. **Loops (for-of)** over `const [branch, entries] of Object.entries(raw.branches)`:
   1. **If** `!entries`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L2391`).
   2. Stores as `valid`: Calls `nullProtoRecord<QaReceipt>()`.
   3. **Loops (for-of)** over `const [id, value] of Object.entries(entries)`:
      1. **If** `validReceipt(value, branch, id)`:
         1. Mutates state: valid[id] = value.
   4. Mutates state: store.branches[branch] = valid.
4. Returns `store`.

<details>
<summary>Details & Provenance (`cache.ts:L2387-L2399`, status: explained)</summary>

- Raw return type: `QaReceiptStore`
- Source span: `packages/vibestack/src/qa/cache.ts:2387-2399` (offsets `90061..90528`, hash `18da622bdb9a`)

</details>

### `validReceipt` (function)

- **Inputs:** `value: unknown`, `branch: string`, `id: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!value || typeof value !== "object" || Array.isArray(value)`:
   1. Returns `false`.
2. Sets `r` to `value`.
3. Returns `r.branch === branch && r.storyId === id && (r.status === "pass" || r.status === "fail") &…`.

<details>
<summary>Details & Provenance (`cache.ts:L2401-L2412`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/cache.ts:2401-2412` (offsets `90530..91396`, hash `f99eaa1fff34`)

</details>

### `receiptData` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `Omit<QaReceiptStore, "branches"> & { branches: Record<string, Record<string, unknown> | null>; }`

**Execution sequence:**
1. Stores as `defaultBranch`: Calls `getDefaultBranch(root)`. *(callee intent: Detect the repository's default branch (`origin/HEAD`, `main`, `develop`, or `master`), falling back to `"main"`.)*
2. Stores as `file`: Calls `receiptsPath(root)`.
3. **If** `!fs.existsSync(file)`:
   1. Returns result of: Calls `emptyStore(defaultBranch)`.
4. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
   2. **If** `parsed?.version !== QA_SCHEMA_VERSION || !parsed.branches || typeof parsed.bran…`:
      1. Returns result of: Calls `emptyStore(defaultBranch)`.
   3. Stores as `branches`: Calls `nullProtoRecord<Record<string, unknown> | null>()`.
   4. **Loops (for-of)** over `const [name, entries] of Object.entries(parsed.branches)`:
      1. Mutates state: branches[name] = entries && typeof entries === "object" && !Array.isArray(en….
   5. Returns `{ version: QA_SCHEMA_VERSION, defaultBranch, branches }`.
   **On failure** (`any exception`):
      1. Returns result of: Calls `emptyStore(defaultBranch)`.

<details>
<summary>Details & Provenance (`cache.ts:L2414-L2431`, status: explained)</summary>

- Raw return type: `Omit<QaReceiptStore, "branches"> & { branches: Record<string, Record<string, unknown> | null>; }`
- Source span: `packages/vibestack/src/qa/cache.ts:2414-2431` (offsets `91398..92365`, hash `66c79c2f6d17`)

</details>

### `qaEvidence` (exported function)

- **Inputs:** `root: string`, `branch: string`
- **Contract (declared/inferred):** Returns `{ assess: (story: QaStory, fingerprint: string, changed?: string[], unresolvedInput?: string) => Pick<QaPlanEntry, "status" | "reason" | "receipt">; defaultBranch: string; }`

**Execution sequence:**
1. Stores as `{ branches, defaultBranch }`: Calls `receiptData(root)`.
2. Stores as `exact`: Calls `ownGet(branches, branch)`.
3. **Defines helper** `assess(story, fingerprint, changed, unresolvedInput)`:
   1. Sets `source` to `exact === null || exact && Object.hasOwn(exact, story.id) ? branch : defaultBranch`.
   2. Stores as `entries`: Calls `ownGet(branches, source)`.
   3. Sets `value` to `entries === null ? null : ownGet(entries, story.id)`.
   4. Sets `receipt` to `validReceipt(value, source, story.id) ? value : undefined`.
   5. **If** `story.coverage === "uncovered"`:
      1. Returns `{ receipt, status: "uncovered", reason: "no active test linked to this story. Exercise th…`.
   6. **If** `!receipt`:
      1. Returns `{ status: "new", reason: value !== undefined ? "invalid QA receipt. Rerun the linked test…`.
   7. **If** `receipt.status === "fail"`:
      1. Returns `{ receipt, status: "failed", reason: "last receipt failed on " + receipt.branch }`.
   8. **If** `receipt.manual`:
      1. Returns `{ receipt, status: "stale", reason: "manual QA recorded. Run the linked tests to earn an …`.
   9. **If** `unresolvedInput`:
      1. Returns `{ receipt, status: "stale", reason: unresolvedInput }`.
   10. **If** `receipt.testFiles && (receipt.testFiles.length !== story.testFiles.length || re…`:
      1. Returns `{ receipt, status: "stale", reason: "recorded tests differ from the tests linked to the s…`.
   11. **If** `receipt.fingerprint !== fingerprint`:
      1. Returns `{ receipt, status: "stale", reason: changed.length ? "fingerprint changed (" + changed.sl…`.
   12. Returns `{ receipt, status: "cached", reason: "fingerprint matches cached passing receipt" + (rece…`.
4. Returns `{ assess, defaultBranch }`.

<details>
<summary>Details & Provenance (`cache.ts:L2433-L2459`, status: explained)</summary>

- Raw return type: `{ assess: (story: QaStory, fingerprint: string, changed?: string[], unresolvedInput?: string) => Pick<QaPlanEntry, "status" | "reason" | "receipt">; defaultBranch: string; }`
- Source span: `packages/vibestack/src/qa/cache.ts:2433-2459` (offsets `92367..94419`, hash `dab0503c8f1a`)

</details>

### `recordQaReceipts` (exported function)

- **Author intent (jsdoc):** Batch-record one or more story QA pass/fail receipts with a single read + single atomic write.
- **Inputs:** `root: string`, `inputs: readonly RecordQaReceiptInput[]`
- **Contract (declared/inferred):** Returns `QaReceipt[]`

**Execution sequence:**
1. **If** `inputs.length === 0`:
   1. Returns `[]`.
2. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
3. Sets `defaultCurrentBranch` to `inputs.some((item) => !item.branch?.trim()) ? getCurrentBranch(resolvedRoot) : ""`.
4. Returns result of: Calls `withReceiptsLock(resolvedRoot, () => { const store = receiptData(resolvedRoot); const r…`.

<details>
<summary>Details & Provenance (`cache.ts:L2462-L2500`, status: explained)</summary>

- Raw return type: `QaReceipt[]`
- Source span: `packages/vibestack/src/qa/cache.ts:2462-2500` (offsets `94523..96044`, hash `ce621790d83f`)

</details>

### `recordQaReceipt` (exported function)

- **Author intent (jsdoc):** Record a single story's QA pass/fail receipt in `.cache/qa/receipts.json`.
- **Inputs:** `root: string`, `input: RecordQaReceiptInput`
- **Contract (declared/inferred):** Returns `QaReceipt`

**Execution sequence:**
1. Returns `recordQaReceipts(root, [input])[0]`.

<details>
<summary>Details & Provenance (`cache.ts:L2503-L2505`, status: explained)</summary>

- Raw return type: `QaReceipt`
- Source span: `packages/vibestack/src/qa/cache.ts:2503-2505` (offsets `96128..96262`, hash `23ab4c81f09d`)

</details>

### `clearQaCache` (exported function)

- **Author intent (jsdoc):** Remove `.cache/qa/` (receipts, disk index, and evidence bundles).
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `{ removed: boolean; path: string; }`

**Execution sequence:**
1. Stores as `cacheDir`: Calls `path.join(path.resolve(root), QA_CACHE_DIR)`.
2. **If** `!fs.existsSync(cacheDir)`:
   1. Returns `{ removed: false, path: cacheDir }`.
3. Sets `retired` to ``${cacheDir}.${randomUUID()}``.
4. Calls `withReceiptsLock(root, () => fs.renameSync(cacheDir, retired))`.
5. Calls `fs.rmSync(retired, { recursive: true, force: true })`.
6. Returns `{ removed: true, path: cacheDir }`.

<details>
<summary>Details & Provenance (`cache.ts:L2508-L2515`, status: explained)</summary>

- Raw return type: `{ removed: boolean; path: string; }`
- Source span: `packages/vibestack/src/qa/cache.ts:2508-2515` (offsets `96337..96773`, hash `11c11eb1fb72`)

</details>

### `planQa` (exported function)

- **Author intent (jsdoc):** Plan which stories are cached, stale, failed, new, or uncovered, and select the minimal set of stories & test files to run.
- **Inputs:** `root: string`, `options: QaPlanOptions`
- **Contract (declared/inferred):** Returns `QaPlan`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `fs.realpathSync(path.resolve(root))`.
2. Sets `branch` to `options.branch?.trim() || getCurrentBranch(resolvedRoot)`.
3. Stores as `{ assess, defaultBranch }`: Calls `qaEvidence(resolvedRoot, branch)`.
4. Stores as `memo`: Calls `createQaFingerprintMemo(undefined, resolvedRoot)`. *(callee intent: Create a fresh per-call memoization context for fingerprinting many stories against one snapshot.)*
5. Mutates state: memo.disk = readDiskIndex(resolvedRoot).
6. Stores as `{ baseStories, specs }`: Calls `loadSpecStoriesCached(resolvedRoot, memo)`.
7. Stores as `dirs`: Calls `discoverCodeDirs(resolvedRoot)`.
8. Mutates state: memo.codeDirs = dirs.
9. Sets `citationRows` to `baseStories.length ? scanCitationsCached(resolvedRoot, dirs, memo) : []`.
10. Stores as `allStories`: Calls `attachCitationsToStories(baseStories, citationRows, dirs, resolvedRoot)`.
11. Sets `matchedIds` to `options.story?.trim() ? new Set(findStories(allStories, options.story).map((s) => s…`.
12. Stores as `modeAll`: Calls `Boolean(options.all)`.
13. Sets `changedOnly` to `options.changed ?? (!modeAll && !matchedIds)`.
14. Sets `explicitBase` to `options.base?.trim() || undefined`.
15. Sets `ciBase` to `!explicitBase && changedOnly && process.env.GITHUB_BASE_REF?.trim() ? `origin/${pro…`.
16. Stores as `{ files: changedFiles, warning: baseWar…`: Calls `collectChangedFiles( resolvedRoot, explicitBase ?? ciBase, { autoDetected: !explicitBas…`.
17. Sets `warnings` to `baseWarning ? [baseWarning] : []`.
18. Sets `changedSet` to `new Set(changedFiles)`.
19. Sets `needAllTracked` to `changedFiles.length > 0`.
20. Sets `allTrackedFiles` to `new Set<string>()`.
21. Sets `entries` to `[]`.
22. **Loops (for-of)** over `const story of allStories`:
   1. **If** `matchedIds && !matchedIds.has(story.id) && !needAllTracked`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L2559`).
   2. Stores as `fp`: Calls `computeStoryFingerprint(resolvedRoot, story, { maxImportDepth: options.maxImportDepth, …`. *(callee intent: Compute a content-addressed SHA-256 fingerprint for a single story over: - QA schema version, - Story prose, rules under the story, rule dependencies in shared domain/imported specs, and imported spec files, - Citing `src/`, `test/`, and `qa/` files plus their local & workspace imports, - Owning `package.json`, `tsconfig.json`, `vitest.config.*`, and lockfile slice digest, - `emulators/manifest.json` and its referenced emulator files (if present).)*
   3. **If** `needAllTracked`:
      1. **Loops (for-of)** over `const file of fp.trackedFiles`:
         1. Calls `allTrackedFiles.add(file)`.
   4. **If** `matchedIds && !matchedIds.has(story.id)`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L2571`).
   5. Stores as `touchedChangedFiles`: Calls `fp.trackedFiles.filter((file) => changedSet.has(file))`.
   6. Stores as `{ receipt, status, reason }`: Calls `assess(story, fp.fingerprint, touchedChangedFiles, fp.unresolvedInput)`.
   7. Sets `selected` to `changedOnly ? (status === "uncovered" && story.testFiles.length > 0) || (Boolean(op…`.
   8. Calls `entries.push({ story, status, selected, fingerprint: fp.fingerprint, closureFiles: fp.c…`.
23. **If** `memo.disk`:
   1. Calls `writeDiskIndex(resolvedRoot, memo.disk)`.
24. Stores as `unmappedChangedFiles`: Calls `changedFiles.filter( (file) => !allTrackedFiles.has(file) && !IGNORED_UNMAPPED.test(fil…`.
25. Stores as `selectedStories`: Calls `entries.filter((entry) => entry.selected)`.
26. Stores as `selectedTestFiles`: Calls `[...new Set(selectedStories.flatMap((entry) => entry.story.testFiles))].sort()`.
27. Sets `summary` to `{ total: entries.length, cached: entries.filter((e) => e.status === "cached").lengt…`.
28. Returns `{ root: resolvedRoot, branch, defaultBranch, changedFiles, unmappedChangedFiles, warnings…`.

<details>
<summary>Details & Provenance (`cache.ts:L2521-L2630`, status: explained)</summary>

- Raw return type: `QaPlan`
- Source span: `packages/vibestack/src/qa/cache.ts:2521-2630` (offsets `96913..100829`, hash `85809a7d292f`)

</details>
