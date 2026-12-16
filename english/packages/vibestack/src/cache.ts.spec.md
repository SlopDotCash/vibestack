# Module Specification: `cache.ts`

- **Source:** `packages/vibestack/src/cache.ts` (TypeScript, rev `1e7017ed7741`)
- **Coverage:** 171 explained · 3 partial · 1 opaque (175 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `SharedCasInfo` | { casDir: string; fallbackMainCache?: string } \| null — *Intent: Dafny's files and their stamps, as installed now: read once for each check (`steady`), and on every call outside one.* | `cache.ts:L43` |
| type | `Check` | { installation?: DafnyInstall \| { at: string; files?: undefined }; programs: Map<string, Program \| undefined>; evaluato… | `cache.ts:L44-L65` |
| type | `PkgDigestEntry` | { sig: string; digest: string; at: number } | `cache.ts:L226` |
| type | `Isolated` | { dir: string; entry: string; script?: string } | `cache.ts:L294` |
| type | `Program` | { exe: string; unchanged: () => boolean; verifyIsolated?: () => boolean } & ({ id: string; isolated: Isolated } \| { id:… | `cache.ts:L295` |
| interface | `ViewManifest` | `id: string`, `expected: string[]`, `bytes: number`, `files: [string, string][]`, `links: [string, string][]` | `cache.ts:L622-L628` |
| class | `VersionUnsaid` | extends Error | `cache.ts:L1347` |
| type | `Stage` | (typeof STAGES)[number] | `cache.ts:L1506` |
| export interface | `Memory` | `root: string`, `fresh: boolean`, `used: Set<string>`, `wrote?: boolean`, `actionSignal?: AbortSignal`, `actionProjection?: { version: string; encode: (value: unknown) => unknown }`, `captureReceipt?: (receipt: { name: string; bytes: Uint8Array }) => void` — *Intent: The remembered results of one check: whether it may read them, and every entry it read or wrote.* | `cache.ts:L1587-L1596` |
| export type | `Key` | Record<string, string \| undefined> — *Intent: What a key is made of, each part by its name. A part that cannot be known makes the entry one never reused.* | `cache.ts:L1598` |
| export interface | `Why` | `stage: Stage`, `subject: string`, `at: string`, `parts: Record<string, string>` — *Intent: How an entry was keyed, as `cache why` reads it: what it is for, when it was written, and each part as it was, or a long part by its digest.* | `cache.ts:L1600` |
| interface | `Entry` | `name: string`, `file: string`, `reusable: boolean`, `evaluator?: Evaluator`, `why: Omit<Why, "at">` — *Intent: An entry of `.spec-cache`, compressed, since a run of the simulator says megabytes: a line of JSON saying how it was keyed (`Why`), and the JSON of what it holds.* | `cache.ts:L1605` |
| export interface | `Changed` | `part: string`, `before?: string`, `after?: string` — *Intent: A part of a key that differs between two entries for one subject, by its path: a value inside a part that is JSON is told apart by its own path.* | `cache.ts:L1999` |
| export interface | `Miss` | `stage: Stage`, `subject: string`, `at: string`, `was: string`, `now: string`, `changed: Changed[]` — *Intent: An entry written for a subject that already had one: the result was produced again because these parts of its key changed.* | `cache.ts:L2001` |

## Behaviors

### `zstdFast` (function)

- **Inputs:** `input: string | Uint8Array`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `zstdCompressSync(input, ZSTD_FAST)`.

<details>
<summary>Details & Provenance (`cache.ts:L35`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:35-35` (offsets `1213..1297`, hash `f593d17201ca`)

</details>

### `zstdDecompressBounded` (function)

- **Inputs:** `input: Buffer`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `zstdDecompressSync(input, { maxOutputLength: MAX_DECOMPRESS_BYTES })`.

<details>
<summary>Details & Provenance (`cache.ts:L36`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:36-36` (offsets `1298..1416`, hash `65332c34fe3c`)

</details>

### `gunzipBounded` (function)

- **Inputs:** `input: Buffer`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `gunzipSync(input, { maxOutputLength: MAX_DECOMPRESS_BYTES })`.

<details>
<summary>Details & Provenance (`cache.ts:L37`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:37-37` (offsets `1417..1519`, hash `653a0370c1e2`)

</details>

### `hashFileBytes` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `createHash("sha256").update(fs.readFileSync(file)).digest("hex")`.

<details>
<summary>Details & Provenance (`cache.ts:L38`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:38-38` (offsets `1520..1625`, hash `43acd7a1d135`)

</details>

### `inSteadyCheck` (exported function)

- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `!!checking.getStore()`.

<details>
<summary>Details & Provenance (`cache.ts:L67`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/cache.ts:67-67` (offsets `2617..2674`, hash `770edbca4c92`)

</details>

### `USE_TOUCH_MS` (exported value)

- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `USE_TOUCH_MS` to `24 * 60 * 60 * 1000`.

<details>
<summary>Details & Provenance (`cache.ts:L69`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/cache.ts:69-69` (offsets `2676..2724`, hash `8f969354a542`)

</details>

### `pendingLimit` (function)

- **Inputs:** `check: Check`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `check.pending.size + check.pendingDafny.size >= MAX_PENDING_ENTRIES || check.bytes + chec…`.

<details>
<summary>Details & Provenance (`cache.ts:L75-L77`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/cache.ts:75-77` (offsets `2879..3051`, hash `4c8419cbe445`)

</details>

### `includePrograms` (function)

- **Inputs:** `check: Check`, `scope: "all" | "lsc"`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const [key, program] of check.programs`:
   1. **If** `!program?.id`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L81`).
   2. **If** `scope === "all" || key.startsWith("lsc\0")`:
      1. Calls `check.verify.add(program)`.
2. **If** `scope === "all"`:
   1. **Loops (for-of)** over `const evaluator of check.evaluators.values()`:
      1. Calls `check.verify.add(evaluator)`.

<details>
<summary>Details & Provenance (`cache.ts:L79-L87`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/cache.ts:79-87` (offsets `3053..3402`, hash `a2c2796b982d`)

</details>

### `resetPending` (function)

- **Inputs:** `check: Check`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `check.pending.clear()`.
2. Calls `check.pendingDafny.clear()`.
3. Calls `check.verify.clear()`.
4. Mutates state: check.dafnyBytes = 0.
5. Mutates state: check.dafnyNeedsAll = false.
6. Mutates state: check.bytes = 0.

<details>
<summary>Details & Provenance (`cache.ts:L89-L96`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/cache.ts:89-96` (offsets `3404..3596`, hash `20eda41be4bf`)

</details>

### `verifyPrograms` (function)

- **Inputs:** `check: Check`, `scope: "none" | "lsc" | "all"`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `scope === "all"`:
   1. Calls `includePrograms(check, "all")`.
   **Otherwise:**
      1. **If** `scope === "lsc"`:
         1. Calls `includePrograms(check, "lsc")`.
2. Stores as `replaced`: Calls `[...check.verify].some((tool) => !tool.unchanged())`.
3. **If** `!replaced && !check.changed`:
   1. Returns `true`.
4. Mutates state: check.changed = true.
5. Calls `resetPending(check)`.
6. **If** `replaced`:
   1. **Throws** `new InstallationChanged()`.
7. Returns `false`.

<details>
<summary>Details & Provenance (`cache.ts:L98-L107`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/cache.ts:98-107` (offsets `3598..4024`, hash `16d23c4921a9`)

</details>

### `publishChecked` (function)

- **Inputs:** `check: any`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!check`:
   1. Returns `void`.
2. **If** `!verifyPrograms(check, "none") || !check.pending.size`:
   1. Returns `void`.
3. **Loops (for-of)** over `const [file, { root, bytes }] of check.pending`:
   1. Calls `writeCacheReceipt(root, file, bytes)`.
4. Calls `check.pending.clear()`.
5. Calls `check.verify.clear()`.
6. Mutates state: check.bytes = 0.
7. Mutates state: check.lastPublished = performance.now().

<details>
<summary>Details & Provenance (`cache.ts:L109-L117`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/cache.ts:109-117` (offsets `4026..4377`, hash `9266f51db83f`)

</details>

### `publishDafny` (function)

- **Inputs:** `check: Check`, `complete: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `scope` to `complete || check.dafnyNeedsAll ? "all" : "lsc"`.
2. **If** `scope === "all"`:
   1. **If** `!verifyPrograms(check, "all")`:
      1. Returns `void`.
   **Otherwise:**
      1. Sets `lscTools` to `[]`.
      2. **Loops (for-of)** over `const [key, program] of check.programs`:
         1. **If** `program?.id && key.startsWith("lsc\0")`:
            1. Calls `lscTools.push(program)`.
      3. Stores as `replaced`: Calls `lscTools.some((tool) => !tool.unchanged())`.
      4. **If** `replaced || check.changed`:
         1. Mutates state: check.changed = true.
         2. Calls `resetPending(check)`.
         3. **If** `replaced`:
            1. **Throws** `new InstallationChanged()`.
         4. Returns `void`.
3. Sets `installed` to `check.installation`.
4. **If** `(installed && (installed.files ? !installed.unchanged() : checking.exit(install…`:
   1. Mutates state: check.changed = true.
   2. Calls `resetPending(check)`.
   3. **Throws** `new InstallationChanged()`.
5. **Loops (for-of)** over `const [file, { root, bytes }] of check.pendingDafny`:
   1. Calls `writeCacheReceipt(root, file, bytes)`.
6. Calls `check.pendingDafny.clear()`.
7. Mutates state: check.dafnyBytes = 0.
8. Mutates state: check.dafnyNeedsAll = false.

<details>
<summary>Details & Provenance (`cache.ts:L119-L147`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/cache.ts:119-147` (offsets `4379..5528`, hash `5bbf3ed0f651`)

</details>

### `certifyInstallation` (exported function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `check`: Calls `checking.getStore()`.
2. **If** `!check`:
   1. Returns `void`.
3. Calls `publishDafny(check, true)`.
4. **If** `check.changed`:
   1. **Throws** `new InstallationChanged()`.
5. **Loops (for-of)** over `const [file, { root, bytes }] of check.pending`:
   1. Calls `writeCacheReceipt(root, file, bytes)`.
6. Calls `resetPending(check)`.
7. Mutates state: check.certified = true.

<details>
<summary>Details & Provenance (`cache.ts:L149-L157`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/cache.ts:149-157` (offsets `5530..5855`, hash `2060ee19bf1e`)

</details>

### `installation` (function)

- **Contract (declared/inferred):** Returns `DafnyInstall | { at: string; files?: undefined; }`

**Execution sequence:**
1. Stores as `scope`: Calls `checking.getStore()`.
2. Returns `scope ? (scope.installation ??= readDafnyInstallation()) : readDafnyInstallation()`.

<details>
<summary>Details & Provenance (`cache.ts:L159-L162`, status: explained)</summary>

- Raw return type: `DafnyInstall | { at: string; files?: undefined; }`
- Source span: `packages/vibestack/src/cache.ts:159-162` (offsets `5857..6064`, hash `bb34110d3dbe`)

</details>

### `steady` (exported function)

- **Author intent (jsdoc):** Run a check, which reads Dafny's installation once: its final certification checks that installation even after a wholly warm run.
- **Inputs:** `run: () => Promise<T>`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `withCheckMemo(() => { const check: Check = { programs: new Map(), evaluators: currentCh…`.

<details>
<summary>Details & Provenance (`cache.ts:L164-L191`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:164-191` (offsets `6203..6935`, hash `49a45007859d`)

</details>

### `withStableInstallation` (exported function)

- **Inputs:** `attempt: () => Promise<T>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<T>`

**Execution sequence:**
1. **Loops (for)** over `let retries = 0; ; retries++`:
   1. **Runs protected scope** with failure handling:
      1. Returns result of: Awaits `steady(attempt)`. *(callee intent: Run a check, which reads Dafny's installation once: its final certification checks that installation even after a wholly warm run.)*
      **On failure** (`error (error)`):
         1. **If** `!(error instanceof InstallationChanged) || retries === 2`:
            1. **Throws** `error`.

<details>
<summary>Details & Provenance (`cache.ts:L193-L199`, status: explained)</summary>

- Raw return type: `Promise<T>`
- Source span: `packages/vibestack/src/cache.ts:193-199` (offsets `6937..7215`, hash `ace07021785d`)

</details>

### `perCheck` (function)

- **Inputs:** `read: () => Promise<T>`
- **Contract (declared/inferred):** Returns `() => Promise<T>`

**Execution sequence:**
1. Sets `known` to `new WeakMap<Check, Promise<T>>()`.
2. Stores as `scope`: Calls `checking.getStore()`.
3. **If** `!scope`:
   1. Returns result of: Calls `read()`.
4. Stores as `result`: Calls `known.get(scope)`.
5. **If** `!result`:
   1. Mutates state: Stores `scope` → `result = read().catch((e) => { known.delete(sco…` in `known`.
6. Returns `result`.

<details>
<summary>Details & Provenance (`cache.ts:L201-L210`, status: explained)</summary>

- Raw return type: `() => Promise<T>`
- Source span: `packages/vibestack/src/cache.ts:201-210` (offsets `7217..7579`, hash `2d3744f88187`)

</details>

### `toolScriptName` (function)

- **Inputs:** `tool: keyof typeof TOOL_PACKAGES`
- **Contract (declared/inferred):** Returns `"simulator" | "lsc-worker"`

**Execution sequence:**
1. Returns `tool === "quint" ? "simulator" : "lsc-worker"`.

<details>
<summary>Details & Provenance (`cache.ts:L216`, status: explained)</summary>

- Raw return type: `"simulator" | "lsc-worker"`
- Source span: `packages/vibestack/src/cache.ts:216-216` (offsets `7840..7949`, hash `624cabf532ae`)

</details>

### `toolScriptPath` (function)

- **Inputs:** `tool: keyof typeof TOOL_PACKAGES`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(import.meta.dirname, `${toolScriptName(tool)}${ext}`)`.

<details>
<summary>Details & Provenance (`cache.ts:L217`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:217-217` (offsets `7950..8075`, hash `7cbf092b689c`)

</details>

### `isSkippedToolFile` (function)

- **Inputs:** `pkgName: string`, `entryName: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `/\.map$/i.test(entryName) || /\.md$/i.test(entryName) || SKIPPED_DOC_NAME.test(entryName)…`.

<details>
<summary>Details & Provenance (`cache.ts:L219-L223`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/cache.ts:219-223` (offsets `8200..8430`, hash `28cf9445d1a5`)

</details>

### `pkgDigestsFile` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(path.dirname(LASTING), "programs", ".pkg-digests.json")`.

<details>
<summary>Details & Provenance (`cache.ts:L230`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:230-230` (offsets `8659..8754`, hash `f92dcb38580a`)

</details>

### `loadPkgDigests` (function)

- **Contract (declared/inferred):** Returns `Record<string, PkgDigestEntry>`

**Execution sequence:**
1. **If** `pkgDigestsCache`:
   1. Returns `pkgDigestsCache`.
2. **Runs protected scope** with failure handling:
   1. Stores as `raw`: Calls `JSON.parse(fs.readFileSync(pkgDigestsFile(), "utf8"))`.
   2. **If** `raw && typeof raw === "object"`:
      1. Sets `valid` to `{}`.
      2. **Loops (for-of)** over `const [k, v] of Object.entries(raw)`:
         1. **If** `v && typeof v === "object" && "sig" in v && "digest" in v && typeof v.sig === "…`:
            1. Mutates state: valid[k] = { sig: v.sig, digest: v.digest, at: "at" in v && typeof v.a….
      3. Mutates state: pkgDigestsCache = valid.
      4. Returns `valid`.
   **On failure** (`any exception`): handles via `undefined`.
3. Mutates state: pkgDigestsCache = {}.
4. Returns `pkgDigestsCache`.

<details>
<summary>Details & Provenance (`cache.ts:L232-L249`, status: explained)</summary>

- Raw return type: `Record<string, PkgDigestEntry>`
- Source span: `packages/vibestack/src/cache.ts:232-249` (offsets `8756..9507`, hash `94f3b0ccd56d`)

</details>

### `flushPkgDigests` (function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!pkgDigestsDirty || !pkgDigestsCache`:
   1. Returns `void`.
2. Stores as `file`: Calls `pkgDigestsFile()`.
3. Sets `release` to `undefined`.
4. **Runs protected scope** with failure handling:
   1. Calls `fs.mkdirSync(path.dirname(file), { recursive: true })`.
   2. Mutates state: release = tryLock(`${file}.lock`).
   3. **If** `typeof release === "number"`:
      1. Returns `void`.
   4. Sets `disk` to `{}`.
   5. **Runs protected scope** with failure handling:
      1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
      2. **If** `parsed && typeof parsed === "object"`:
         1. Mutates state: disk = parsed as Record<string, PkgDigestEntry>.
      **On failure** (`any exception`): handles via `undefined`.
   6. Stores as `merged`: Calls `Object.entries({ ...disk, ...pkgDigestsCache }) .sort(([, a], [, b]) => (b.at ?? 0) - (…`.
   7. Calls `writeWhole(file, JSON.stringify(Object.fromEntries(merged)))`.
   8. Mutates state: pkgDigestsDirty = false.
   **On failure** (`any exception`): handles via `undefined`.
   **Always afterwards (finally):**
      1. **If** `typeof release === "function"`:
         1. Calls `release()`.

<details>
<summary>Details & Provenance (`cache.ts:L251-L272`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/cache.ts:251-272` (offsets `9509..10443`, hash `ed14eb66b442`)

</details>

### `cachedPkgDigest` (function)

- **Inputs:** `dir: string`, `sig: string`, `compute: () => string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `table`: Calls `loadPkgDigests()`.
2. Sets `known` to `table[dir]`.
3. **If** `known && known.sig === sig`:
   1. Mutates state: known.at = Date.now().
   2. Returns `known.digest`.
4. Stores as `digest`: Calls `compute()`.
5. Mutates state: table[dir] = { sig, digest, at: Date.now() }.
6. Mutates state: pkgDigestsDirty = true.
7. **If** `!pkgDigestsHooked`:
   1. Mutates state: pkgDigestsHooked = true.
   2. Calls `process.once("exit", flushPkgDigests)`.
8. Returns `digest`.

<details>
<summary>Details & Provenance (`cache.ts:L274-L289`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/cache.ts:274-289` (offsets `10445..10906`, hash `af1cd8220210`)

</details>

### `packageName` (function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `/^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/i.test(name)`.

<details>
<summary>Details & Provenance (`cache.ts:L291`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/cache.ts:291-291` (offsets `10908..11011`, hash `d9ca6c2ef6a0`)

</details>

### `nodeFlags` (function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `JSON.stringify(NODE_FLAGS.map((name) => process.env[name] ?? ""))`.

<details>
<summary>Details & Provenance (`cache.ts:L293`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/cache.ts:293-293` (offsets `11115..11205`, hash `7a6d59cad937`)

</details>

### `isoIndexPath` (function)

- **Inputs:** `index: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `index.replace(/\.json\.zst$/, ".iso.zst")`.

<details>
<summary>Details & Provenance (`cache.ts:L298`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/cache.ts:298-298` (offsets `11482..11564`, hash `e867bd1dd085`)

</details>

### `viewManifestPath` (function)

- **Inputs:** `view: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(view, ".iso-manifest.zst")`.

<details>
<summary>Details & Provenance (`cache.ts:L299`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:299-299` (offsets `11565..11645`, hash `76536dec5122`)

</details>

### `leasesDir` (function)

- **Inputs:** `cacheDir: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(cacheDir, "programs", ".leases")`.

<details>
<summary>Details & Provenance (`cache.ts:L300`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:300-300` (offsets `11646..11729`, hash `72984de14ea7`)

</details>

### `locksDir` (function)

- **Inputs:** `cacheDir: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(cacheDir, "programs", ".locks")`.

<details>
<summary>Details & Provenance (`cache.ts:L301`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:301-301` (offsets `11730..11811`, hash `b6a9b4c128e5`)

</details>

### `acquireViewLease` (function)

- **Inputs:** `cacheDir: string`, `viewName: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `dir`: Calls `leasesDir(cacheDir)`.
2. Stores as `lease`: Calls `path.join(dir, `${viewName}.${process.pid}`)`.
3. **If** `activeLeases.has(lease)`:
   1. Returns `void`.
4. Stores as `release`: Calls `acquireProgramLock(path.join(locksDir(cacheDir), "prune.lock"))`.
5. **Ensures cleanup afterwards** around:
   1. Calls `fs.mkdirSync(dir, { recursive: true })`.
   2. Calls `fs.writeFileSync(lease, "")`.
   3. Calls `activeLeases.add(lease)`.
   4. **If** `!leaseExitHooked`:
      1. Mutates state: leaseExitHooked = true.
      2. Calls `process.once("exit", () => { for (const file of activeLeases) { try { fs.rmSync(file, {…`.
   **Always afterwards (finally):**
      1. Calls `release?.()`.

<details>
<summary>Details & Provenance (`cache.ts:L305-L326`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/cache.ts:305-326` (offsets `11882..12582`, hash `a780169543db`)

</details>

### `writeOnceAtomic` (function)

- **Inputs:** `target: string`, `bytes: Buffer`, `expectedDigest: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `tmp` to ``${target}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.tmp``.
2. **Ensures cleanup afterwards** around:
   1. Calls `fs.writeFileSync(tmp, bytes)`.
   2. **Runs protected scope** with failure handling:
      1. Calls `fs.linkSync(tmp, target)`.
      2. Returns `void`.
      **On failure** (`error (error)`):
         1. **If** `(error as NodeJS.ErrnoException).code === "EEXIST" && hashFileBytes(target) ===…`:
            1. Returns `void`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(tmp, { force: true })`.
3. Calls `writeWhole(target, bytes)`.

<details>
<summary>Details & Provenance (`cache.ts:L328-L342`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/cache.ts:328-342` (offsets `12584..13079`, hash `e284502877fc`)

</details>

### `buildSourceDirs` (function)

- **Inputs:** `graphDirs: readonly string[]`, `isolatedRoot: string`
- **Contract (declared/inferred):** Returns `{ prefix: string; dst: any; }[]`

**Execution sequence:**
1. Returns result of: Calls `graphDirs.map((dir, index) => ({ prefix: dir + path.sep, dst: path.join(isolatedRoot, "…`.

<details>
<summary>Details & Provenance (`cache.ts:L344-L349`, status: explained)</summary>

- Raw return type: `{ prefix: string; dst: any; }[]`
- Source span: `packages/vibestack/src/cache.ts:344-349` (offsets `13081..13349`, hash `8e1513d5b361`)

</details>

### `verifyHardlinkCtimeOnly` (function)

- **Inputs:** `file: string`, `prevDev: bigint`, `prevIno: bigint`, `prevSize: bigint`, `prevMtimeNs: bigint`, `ownerMode: bigint`, `sourceDirs: readonly { prefix: string; dst: string }[]`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `realFile` to `undefined`.
2. Sets `stat` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: stat = fs.statSync(file, { bigint: true }).
   2. **If** `!stat.isFile() || stat.nlink < 2n`:
      1. Returns `undefined`.
   3. **If** `stat.dev !== prevDev || stat.ino !== prevIno || stat.size !== prevSize || stat.…`:
      1. Returns `undefined`.
   4. Mutates state: realFile = fs.realpathSync(file).
   **On failure** (`any exception`):
      1. Returns `undefined`.
4. Stores as `owner`: Calls `sourceDirs.find((entry) => realFile.startsWith(entry.prefix))`.
5. **If** `!owner`:
   1. Returns `undefined`.
6. Stores as `copyPath`: Calls `path.join(owner.dst, realFile.slice(owner.prefix.length))`.
7. **Runs protected scope** with failure handling:
   1. Stores as `copyStat`: Calls `fs.statSync(copyPath, { bigint: true })`.
   2. **If** `!copyStat.isFile() || ownerMode !== (copyStat.mode & 0o700n)`:
      1. Returns `undefined`.
   3. **If** `!fs.readFileSync(file).equals(fs.readFileSync(copyPath))`:
      1. Returns `undefined`.
   4. Stores as `after`: Calls `fs.statSync(file, { bigint: true })`.
   5. **If** `!after.isFile() || after.dev !== prevDev || after.ino !== prevIno || after.size…`:
      1. Returns `undefined`.
   6. Returns `after`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`cache.ts:L351-L379`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:351-379` (offsets `13351..14729`, hash `85fbc452ec89`)

</details>

### `verifyObservedFiles` (function)

- **Inputs:** `observations: Map<string, string>`, `links: Map<string, string>`, `graph: readonly { dir: string }[]`, `isolatedRoot: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `sameFiles(observations, links)`:
   1. Returns `true`.
2. **If** `!sameFiles([], links)`:
   1. Returns `false`.
3. Stores as `sourceDirs`: Calls `buildSourceDirs(graph.map((node) => node.dir), isolatedRoot)`.
4. **Loops (for-of)** over `const [file, expectedStamp] of observations`:
   1. Stores as `current`: Calls `fileStamp(file)`.
   2. **If** `current === expectedStamp`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L392`).
   3. **If** `!expectedStamp || !current`:
      1. Returns `false`.
   4. Stores as `prev`: Calls `expectedStamp.split(":")`.
   5. Stores as `next`: Calls `current.split(":")`.
   6. **If** `prev.length !== 6 || next.length !== 6 || prev[0] !== next[0] || prev[1] !== ne…`:
      1. Returns `false`.
   7. Stores as `after`: Calls `verifyHardlinkCtimeOnly(file, BigInt(prev[0]), BigInt(prev[1]), BigInt(prev[2]), BigInt…`.
   8. **If** `!after`:
      1. Returns `false`.
   9. Mutates state: Stores `file` → `formatStamp(after)` in `observations`.
5. Returns `true`.

<details>
<summary>Details & Provenance (`cache.ts:L381-L402`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/cache.ts:381-402` (offsets `14731..15766`, hash `d311ebc7cd25`)

</details>

### `verifyParsedSourceFiles` (function)

- **Inputs:** `parsedFiles: ParsedStamp[]`, `parsedLinks: readonly ParsedStamp[]`, `sourceDirs: readonly { prefix: string; dst: string }[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `sameParsed(parsedFiles, true) && sameParsed(parsedLinks, false)`:
   1. Returns `true`.
2. **If** `!sameParsed(parsedLinks, false)`:
   1. Returns `false`.
3. **Loops (for)** over `let i = 0; i < parsedFiles.length; i++`:
   1. Sets `entry` to `parsedFiles[i]`.
   2. **If** `sameParsed([entry], true)`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L413`).
   3. Sets `[file, empty, dev, ino, size, mtimeNs, …` to `entry`.
   4. **If** `empty`:
      1. Returns `false`.
   5. Stores as `after`: Calls `verifyHardlinkCtimeOnly(file, dev, ino, size, mtimeNs, ownerMode, sourceDirs)`.
   6. **If** `!after`:
      1. Returns `false`.
   7. Mutates state: parsedFiles[i] = [file, false, after.dev, after.ino, after.size, after.mtime….
4. Returns `true`.

<details>
<summary>Details & Provenance (`cache.ts:L404-L421`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/cache.ts:404-421` (offsets `15768..16565`, hash `da3041f32fe8`)

</details>

### `sleepSync` (function)

- **Inputs:** `ms: number`
- **Contract (declared/inferred):** Returns `"ok" | "not-equal" | "timed-out"`

**Execution sequence:**
1. Returns result of: Calls `Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)`.

<details>
<summary>Details & Provenance (`cache.ts:L423`, status: explained)</summary>

- Raw return type: `"ok" | "not-equal" | "timed-out"`
- Source span: `packages/vibestack/src/cache.ts:423-423` (offsets `16567..16666`, hash `7c3e3348f434`)

</details>

### `acquireProgramLock` (function)

- **Inputs:** `lockFile: string`, `view?: string`
- **Contract (declared/inferred):** Returns `(() => void) | undefined`

**Execution sequence:**
1. Calls `fs.mkdirSync(path.dirname(lockFile), { recursive: true })`.
2. Sets `deadline` to `Date.now() + 60_000`.
3. Sets `delay` to `25`.
4. **Loops (while)** over `true`:
   1. Stores as `held`: Calls `tryLock(lockFile)`.
   2. **If** `typeof held === "function"`:
      1. Returns `held`.
   3. **If** `view ? fs.existsSync(view) : held === process.pid`:
      1. Returns `undefined`.
   4. **If** `Date.now() >= deadline`:
      1. **Throws** `new InstallationChanged()`.
   5. Calls `sleepSync(delay)`.
   6. Mutates state: delay = Math.min(200, delay * 2).

<details>
<summary>Details & Provenance (`cache.ts:L424-L436`, status: explained)</summary>

- Raw return type: `(() => void) | undefined`
- Source span: `packages/vibestack/src/cache.ts:424-436` (offsets `16667..17184`, hash `692656dd43b7`)

</details>

### `virtualStore` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Loops (for)** over `let at = dir; at !== path.dirname(at); at = path.dirname(at)`:
   1. **If** `path.basename(at) === ".pnpm"`:
      1. Returns `at`.
2. Returns `undefined`.

<details>
<summary>Details & Provenance (`cache.ts:L438-L441`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/cache.ts:438-441` (offsets `17186..17379`, hash `03862c626cbe`)

</details>

### `pnpmSearchPaths` (function)

- **Inputs:** `from: string`, `store: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `paths` to `[]`.
2. **Loops (for)** over `let dir = from; dir.startsWith(store + path.s…; dir = path.dirname(dir)`:
   1. **If** `path.basename(dir) !== "node_modules"`:
      1. Calls `paths.push(path.join(dir, "node_modules"))`.
3. Returns `paths`.

<details>
<summary>Details & Provenance (`cache.ts:L443-L449`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/cache.ts:443-449` (offsets `17381..17690`, hash `39945be7236f`)

</details>

### `shimNode` (function)

- **Inputs:** `exe: string`, `text: string`, `observe: (file: string) => boolean`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `windows` to `process.platform === "win32"`.
2. Sets `guard` to `windows ? '@IF EXIST "%~dp0\\node.exe" (' : 'if [ -x "$basedir/node" ]; then'`.
3. Sets `adjacentCall` to `windows ? /^ "%~dp0\\node\.exe" /m : /^ exec "\$basedir\/node" /m`.
4. Sets `pathCall` to `windows ? /^ node /m : /^ exec node /m`.
5. **If** `!text.split(/\r?\n/).includes(guard) || !adjacentCall.test(text) || !pathCall.t…`:
   1. Returns `undefined`.
6. Sets `executable` to `(file: string) => { if (!observe(file)) return false; if (windows) return true; try…`.
7. Stores as `adjacent`: Calls `path.join(path.dirname(exe), windows ? "node.exe" : "node")`.
8. Sets `chosen` to `executable(adjacent) ? adjacent : undefined`.
9. **If** `!chosen`:
   1. **If** `windows`:
      1. Returns `undefined`.
   2. **Loops (for-of)** over `const dir of (process.env.PATH ?? "").split(path.delimiter)`:
      1. **If** `!path.isAbsolute(dir)`:
         1. Returns `undefined`.
      2. Stores as `candidate`: Calls `path.join(dir, "node")`.
      3. **If** `executable(candidate)`:
         1. Mutates state: chosen = candidate.
         2. **[Opaque expression]** `break;` (`cache.ts:L470`).
10. **If** `!chosen`:
   1. Returns `undefined`.
11. Stores as `resolved`: Calls `fs.realpathSync(chosen)`.
12. Returns `resolved === fs.realpathSync(process.execPath) && observe(resolved) ? `node@${process.ver…`.

<details>
<summary>Details & Provenance (`cache.ts:L451-L478`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/cache.ts:451-478` (offsets `17692..19246`, hash `99bf6ba1e16a`)

</details>

### `launcherInputs` (function)

- **Inputs:** `exe: string`, `packageDir: string`, `exists: (file: string) => boolean`
- **Contract (declared/inferred):** Returns `{ digest: string; entry: string; } | undefined`

**Execution sequence:**
1. Stores as `launcher`: Calls `fs.realpathSync(exe)`.
2. **If** `path.basename(path.dirname(launcher)) !== ".bin" || NODE_FLAGS.some((name) => p…`:
   1. Returns `undefined`.
3. Stores as `bytes`: Calls `fs.readFileSync(launcher)`.
4. **If** `!isUtf8(bytes)`:
   1. Returns `undefined`.
5. Stores as `store`: Calls `virtualStore(packageDir)`.
6. Stores as `text`: Calls `bytes.toString("utf8").replaceAll("\r\n", "\n")`.
7. **If** `!store`:
   1. Returns `undefined`.
8. Stores as `node`: Calls `shimNode(exe, text, exists)`.
9. **If** `node === undefined`:
   1. Returns `undefined`.
10. Stores as `manifest`: Calls `JSON.parse(fs.readFileSync(path.join(packageDir, "package.json"), "utf8"))`.
11. Stores as `name`: Calls `path.basename(exe).replace(/\.cmd$/i, "")`.
12. Sets `bin` to `typeof manifest.bin === "string" ? manifest.bin : manifest.bin?.[name]`.
13. **If** `typeof bin !== "string"`:
   1. Returns `undefined`.
14. Stores as `entry`: Calls `path.resolve(packageDir, bin)`.
15. Stores as `relativeEntry`: Calls `path.relative(packageDir, entry)`.
16. **If** `path.isAbsolute(relativeEntry) || relativeEntry.split(path.sep).includes("..") …`:
   1. Returns `undefined`.
17. Stores as `resolvedEntry`: Calls `path.relative(packageDir, fs.realpathSync(entry))`.
18. **If** `path.isAbsolute(resolvedEntry) || resolvedEntry.split(path.sep).includes("..")`:
   1. Returns `undefined`.
19. Sets `normalized` to `[]`.
20. **Loops (for-of)** over `const line of text.split("\n")`:
   1. **If** `/^ export NODE_PATH="[^"\r]*"$/.test(line)`:
      1. Calls `normalized.push(' export NODE_PATH="<paths>"')`.
      **Otherwise:**
         1. Stores as `call`: Calls `/^( exec (?:"\$basedir\/node"|node) "\$basedir\/)([^"$`\r\n]+)(" "\$@")$/.exec(line)`.
         2. **If** `!call`:
            1. Calls `normalized.push(line)`.
            **Otherwise:**
               1. Stores as `called`: Calls `path.resolve(path.dirname(exe), call[2])`.
               2. **If** `!exists(called) || fs.realpathSync(called) !== fs.realpathSync(entry)`:
                  1. Returns `undefined`.
               3. Calls `normalized.push(`${call[1]}<entry>${call[3]}`)`.
21. **If** `normalized.join("\n") !== PNPM_SHIM`:
   1. Returns `undefined`.
22. Sets `known` to `new Set(pnpmSearchPaths(bin ? path.dirname(path.resolve(packageDir, bin)) : package…`.
23. Sets `lines` to `[node, path.relative(packageDir, entry)]`.
24. **Loops (for-of)** over `const [index, line] of text.split("\n").entries()`:
   1. Stores as `assignment`: Calls `/^( *export NODE_PATH="| *@SET "NODE_PATH=)([^"\r]*)("\r?)$/.exec(line)`.
   2. **If** `!assignment`:
      1. **If** `/\bNODE_PATH\s*=/.test(line)`:
         1. Returns `undefined`.
      2. Calls `lines.push(JSON.stringify(normalized[index]))`.
      3. **[Opaque expression]** `continue;` (`cache.ts:L544`).
   3. Sets `[, before, paths, after]` to `assignment`.
   4. Sets `relative` to `[]`.
   5. **Loops (for-of)** over `const entry of paths.split(before.includes("export") ? ":" : ";")`:
      1. **If** `entry === "$NODE_PATH" || entry === "%NODE_PATH%"`:
         1. Calls `relative.push(entry)`.
         **Otherwise:**
            1. **If** `known.has(entry) && (path.dirname(entry) === packageDir || !entry.startsWith(pa…`:
               1. Calls `relative.push([path.relative(store, entry)])`.
               **Otherwise:**
                  1. Returns `undefined`.
   6. Calls `lines.push(JSON.stringify([before, relative, after]))`.
25. Returns `{ digest: sha(...lines), entry }`.

<details>
<summary>Details & Provenance (`cache.ts:L504-L558`, status: explained)</summary>

- Raw return type: `{ digest: string; entry: string; } | undefined`
- Source span: `packages/vibestack/src/cache.ts:504-558` (offsets `19872..22943`, hash `574371dd180b`)

</details>

### `isStamps` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `Array.isArray(value) && value.every((entry) => Array.isArray(entry) && entry.length === 2…`.

<details>
<summary>Details & Provenance (`cache.ts:L560-L561`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/cache.ts:560-561` (offsets `22945..23168`, hash `eea64ba86772`)

</details>

### `readStampList` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `[string, string][] | undefined`

**Execution sequence:**
1. Returns `decodeStamps(value) ?? (isStamps(value) ? value : undefined)`.

<details>
<summary>Details & Provenance (`cache.ts:L563-L565`, status: explained)</summary>

- Raw return type: `[string, string][] | undefined`
- Source span: `packages/vibestack/src/cache.ts:563-565` (offsets `23170..23315`, hash `07874e25abf8`)

</details>

### `readProgram` (function)

- **Inputs:** `index: string`, `key: string`, `needsScript: boolean`
- **Contract (declared/inferred):** Returns `{ id: string; isolated: Isolated; unchangedSource: () => boolean; unchangedIsolated: () => boolean; } | undefined`

**Execution sequence:**
1. Stores as `isoIndex`: Calls `isoIndexPath(index)`.
2. **Runs protected scope** with failure handling:
   1. Stores as `data`: Calls `JSON.parse(zstdDecompressBounded(fs.readFileSync(index)).toString("utf8"))`.
   2. **If** `!Array.isArray(data) || data.length !== 6`:
      1. Calls `fs.rmSync(index, { force: true })`.
      2. Calls `fs.rmSync(isoIndex, { force: true })`.
      3. Returns `undefined`.
   3. Sets `[saved, id, rawSourceFiles, rawSourceLi…` to `data`.
   4. Stores as `sourceFiles`: Calls `readStampList(rawSourceFiles)`.
   5. Stores as `sourceLinks`: Calls `readStampList(rawSourceLinks)`.
   6. **If** `saved !== key || typeof id !== "string" || !/^[a-f0-9]{64}$/.test(id) || !sourc…`:
      1. Returns `undefined`.
   7. Stores as `programsRootRaw`: Calls `path.join(path.dirname(LASTING), "programs", "1")`.
   8. Sets `programsRoot` to `(fs.existsSync(programsRootRaw) ? fs.realpathSync(programsRootRaw) : programsRootRa…`.
   9. **If** `typeof isolated !== "object" || !isolated || typeof isolated.dir !== "string" |…`:
      1. Returns `undefined`.
   10. **If** `!fs.statSync(isoIndex, { throwIfNoEntry: false })?.isFile()`:
      1. Returns `undefined`.
   11. Stores as `parsedSourceFiles`: Calls `parseStamps(sourceFiles)`.
   12. Stores as `parsedSourceLinks`: Calls `parseStamps(sourceLinks)`.
   13. Stores as `sourceDirs`: Calls `buildSourceDirs(rawGraphDirs, isolated.dir)`.
   14. Sets `unchangedSource` to `() => verifyParsedSourceFiles(parsedSourceFiles, parsedSourceLinks, sourceDirs)`.
   15. **If** `!unchangedSource() || !fs.existsSync(isolated.entry) || (isolated.script !== un…`:
      1. Returns `undefined`.
   16. Sets `parsedIsolated` to `undefined`.
   17. Sets `unchangedIsolated` to `() => { if (parsedIsolated === undefined) { try { const isoData: unknown = JSON.par…`.
   18. Sets `resolved` to `isolated.script !== undefined ? { dir: isolated.dir, entry: isolated.entry, script:…`.
   19. Returns `{ id, isolated: resolved, unchangedSource, unchangedIsolated }`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`cache.ts:L567-L620`, status: explained)</summary>

- Raw return type: `{ id: string; isolated: Isolated; unchangedSource: () => boolean; unchangedIsolated: () => boolean; } | undefined`
- Source span: `packages/vibestack/src/cache.ts:567-620` (offsets `23317..26920`, hash `c0963eabf4d7`)

</details>

### `readViewManifest` (function)

- **Inputs:** `view: string`
- **Contract (declared/inferred):** Returns `ViewManifest | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `raw`: Calls `JSON.parse(zstdDecompressBounded(fs.readFileSync(viewManifestPath(view))).toString("utf…`.
   2. **If** `!Array.isArray(raw) || raw.length !== 6 || raw[0] !== "iso-manifest-v1"`:
      1. Returns `undefined`.
   3. Sets `[, id, expected, bytes, rawFiles, rawLi…` to `raw`.
   4. Stores as `files`: Calls `readStampList(rawFiles)`.
   5. Stores as `links`: Calls `readStampList(rawLinks)`.
   6. **If** `typeof id !== "string" || !Array.isArray(expected) || !expected.every((e) => ty…`:
      1. Returns `undefined`.
   7. Returns `{ id, expected, bytes, files, links }`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`cache.ts:L630-L643`, status: explained)</summary>

- Raw return type: `ViewManifest | undefined`
- Source span: `packages/vibestack/src/cache.ts:630-643` (offsets `27061..27799`, hash `c847e8f2948f`)

</details>

### `packageFileEntry` (function)

- **Inputs:** `name: string`, `target: string | undefined`, `stamp: string | undefined`, `digest: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `!stamp`:
   1. **Throws** `new InstallationChanged()`.
2. Sets `ownerMode` to `stamp.split(":")[5]`.
3. Returns result of: Calls `JSON.stringify([name, target, [ownerMode, digest]])`.

<details>
<summary>Details & Provenance (`cache.ts:L645-L649`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/cache.ts:645-649` (offsets `27801..28065`, hash `a112161b16a1`)

</details>

### `packageContents` (function)

- **Inputs:** `root: string`, `pkgName: string`, `observed: (file: string) => boolean`, `observations: Map<string, string>`, `links: Map<string, string>`, `isolated: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `files` to `[]`.
2. Stores as `signature`: Calls `createHash("sha256")`.
3. Sets `record` to `(file: string) => { const exists = observed(file); signature.update(JSON.stringify(…`.
4. Sets `walk` to `(dir: string, ancestors: Set<string>) => { record(dir); if (isolated && dir !== roo…`.
5. Calls `walk(root, new Set())`.
6. Sets `digest` to `() => sha(...files.map(({ name: rel, file, target }) => file ? packageFileEntry(rel…`.
7. **If** `isolated`:
   1. Returns result of: Calls `digest()`.
8. Returns result of: Calls `cachedPkgDigest(root, signature.digest("hex"), digest)`.

<details>
<summary>Details & Provenance (`cache.ts:L651-L696`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/cache.ts:651-696` (offsets `28067..30160`, hash `294c12d617b6`)

</details>

### `packageGraph` (function)

- **Inputs:** `exe: string`, `name: string`, `skipPackages?: readonly string[]`
- **Contract (declared/inferred):** Returns `{ graph: { dir: string; name: string; version: string; dependencies: [string, number | null][]; }[]; roots: (number | "" | undefined)[]; main: string; contents: (root: string, pkg…`

**Execution sequence:**
1. Sets `skipSet` to `skipPackages?.length ? new Set(skipPackages) : undefined`.
2. Sets `observations` to `new Map<string, string>()`.
3. Sets `links` to `new Map<string, string>()`.
4. Sets `observed` to `(file: string) => { if (!observations.has(file)) observations.set(file, fileStamp(f…`.
5. Sets `contents` to `(root: string, pkgName: string, isolated = false) => packageContents(root, pkgName,…`.
6. Sets `observeLocation` to `(file: string) => { const present = observed(file); if (present && path.basename(fi…`.
7. Sets `seen` to `new Map<string, number>()`.
8. Sets `graph` to `[]`.
9. Sets `complete` to `true`.
10. Sets `visit` to `(dir: string): number => { const previous = seen.get(dir); if (previous !== undefin…`.
11. Calls `observed(exe)`.
12. **If** `fs.lstatSync(exe).isSymbolicLink()`:
   1. Mutates state: Stores `exe` → `fileStamp(exe, false)` in `links`.
13. Calls `observed(path.dirname(exe))`.
14. Stores as `[main, loaded]`: Calls `packageRoots(exe, name, observeLocation)`.
15. **If** `!main`:
   1. **Throws** `new Error(`no ${name} with a version is installed beside ${exe} or these tools;…`.
16. Sets `roots` to `[visit(main), loaded && visit(loaded)]`.
17. Sets `isolate` to `(id: string, entry: string, expected: readonly string[], scriptSpec?: { source: str…`.
18. Sets `unchanged` to `() => sameFiles(observations, links)`.
19. Returns `{ graph, roots, main, contents, observeLocation, isolate, files: observations, links, unc…`.

<details>
<summary>Details & Provenance (`cache.ts:L698-L946`, status: explained)</summary>

- Raw return type: `{ graph: { dir: string; name: string; version: string; dependencies: [string, number | null][]; }[]; roots: (number | "" | undefined)[]; main: string; contents: (root: string, pkg…`
- Source span: `packages/vibestack/src/cache.ts:698-946` (offsets `30162..45962`, hash `52f0557fd3cd`)

</details>

### `installedPackages` (exported function)

- **Inputs:** `exe: string`, `name: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `scope`: Calls `checking.getStore()`.
2. Sets `cacheKey` to ``${name}\0${exe}``.
3. Stores as `inCheck`: Calls `scope?.installedPackages.get(cacheKey)`.
4. **If** `inCheck`:
   1. Returns `inCheck`.
5. Stores as `exeStamp`: Calls `fileStamp(exe)`.
6. Stores as `{ value, keep }`: Calls `lasting(`installed-packages ${name} ${exe}`, [exe], exeStamp)`.
7. **If** `value !== undefined`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `parsed`: Calls `JSON.parse(value)`.
      2. **If** `Array.isArray(parsed) && parsed.length === 3 && isStamps(parsed[0]) && isStamps…`:
         1. Mutates state: Stores `cacheKey` → `parsed[2]` in `scope?.installedPackages`.
         2. Returns `parsed[2]`.
      **On failure** (`any exception`): handles via `undefined`.
8. Stores as `graph`: Calls `packageGraph(exe, name)`.
9. Stores as `versions`: Calls `graph.graph.map((p) => p.version).sort()`.
10. **If** `exeStamp && graph.unchanged()`:
   1. Calls `keep(JSON.stringify([[...graph.files], [...graph.links], versions]))`.
11. Mutates state: Stores `cacheKey` → `versions` in `scope?.installedPackages`.
12. Returns `versions`.

<details>
<summary>Details & Provenance (`cache.ts:L948-L973`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/cache.ts:948-973` (offsets `45964..47071`, hash `9bc5beb183c1`)

</details>

### `viewByteSize` (function)

- **Inputs:** `viewDir: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `manifest`: Calls `readViewManifest(viewDir)`.
2. **If** `manifest`:
   1. Returns `manifest.bytes`.
3. Sets `total` to `0`.
4. Sets `stack` to `[viewDir]`.
5. **Loops (while)** over `stack.length`:
   1. Stores as `dir`: Calls `stack.pop()`.
   2. Sets `entries` to `undefined`.
   3. **Runs protected scope** with failure handling:
      1. Mutates state: entries = fs.readdirSync(dir, { withFileTypes: true }).
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`cache.ts:L990`).
   4. **Loops (for-of)** over `const entry of entries`:
      1. **If** `entry.isSymbolicLink()`:
         1. **[Opaque expression]** `continue;` (`cache.ts:L992`).
      2. Stores as `full`: Calls `path.join(dir, entry.name)`.
      3. **If** `entry.isDirectory()`:
         1. Calls `stack.push(full)`.
         **Otherwise:**
            1. **If** `entry.isFile()`:
               1. Stores as `stat`: Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
               2. **If** `stat`:
                  1. Mutates state: total += stat.size.
6. Returns `total`.

<details>
<summary>Details & Provenance (`cache.ts:L982-L1002`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/cache.ts:982-1002` (offsets `47281..47981`, hash `e639be40dc1e`)

</details>

### `resolvedNodeForShim` (function)

- **Inputs:** `exe: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `commandPath` to `process.env.PATH ?? ""`.
2. **If** `process.platform === "win32"`:
   1. Returns `commandPath`.
3. Sets `executable` to `(file: string) => { try { fs.accessSync(file, fs.constants.X_OK); return fs.statSyn…`.
4. Stores as `adjacent`: Calls `path.join(path.dirname(exe), "node")`.
5. **If** `executable(adjacent)`:
   1. Returns ``adjacent:${fs.realpathSync(adjacent)}``.
6. **Loops (for-of)** over `const dir of commandPath.split(path.delimiter)`:
   1. **If** `!path.isAbsolute(dir)`:
      1. Returns ``relative:${commandPath}``.
   2. Stores as `candidate`: Calls `path.join(dir, "node")`.
   3. **If** `executable(candidate)`:
      1. Returns ``path:${fs.realpathSync(candidate)}``.
7. Returns `""`.

<details>
<summary>Details & Provenance (`cache.ts:L1004-L1018`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/cache.ts:1004-1018` (offsets `47983..48689`, hash `66ef81fc7fe3`)

</details>

### `touchIfStale` (function)

- **Inputs:** `target: string`, `maxAgeMs: number`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `now`: Calls `Date.now()`.
   2. Stores as `stat`: Calls `fs.lstatSync(target, { throwIfNoEntry: false })`.
   3. **If** `stat && now - stat.mtimeMs > maxAgeMs`:
      1. Calls `fs.utimesSync(target, new Date(now), new Date(now))`.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`cache.ts:L1020-L1026`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/cache.ts:1020-1026` (offsets `48691..48994`, hash `57ad15b23413`)

</details>

### `activeLeasedViews` (function)

- **Inputs:** `cacheDir: string`, `excludePid?: number`
- **Contract (declared/inferred):** Returns `Set<string>`

**Execution sequence:**
1. Sets `leased` to `new Set<string>()`.
2. Stores as `dir`: Calls `leasesDir(cacheDir)`.
3. **If** `!fs.existsSync(dir)`:
   1. Returns `leased`.
4. **Loops (for-of)** over `const entry of fs.readdirSync(dir, { withFileTypes: true })`:
   1. Stores as `full`: Calls `path.join(dir, entry.name)`.
   2. Stores as `match`: Calls `/^(.+)\.(\d+)$/.exec(entry.name)`.
   3. **If** `!entry.isFile() || !match`:
      1. Calls `fs.rmSync(full, { recursive: true, force: true })`.
      2. **[Opaque expression]** `continue;` (`cache.ts:L1037`).
   4. Stores as `pid`: Calls `Number(match[2])`.
   5. **If** `isPidAlive(pid)`:
      1. **If** `pid !== excludePid`:
         1. Calls `leased.add(match[1])`.
      **Otherwise:**
         1. Calls `fs.rmSync(full, { force: true })`.
5. Returns `leased`.

<details>
<summary>Details & Provenance (`cache.ts:L1028-L1047`, status: explained)</summary>

- Raw return type: `Set<string>`
- Source span: `packages/vibestack/src/cache.ts:1028-1047` (offsets `48996..49667`, hash `5cc007da35f6`)

</details>

### `pruneOrphanedIsoIndices` (function)

- **Inputs:** `installationsDir: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!fs.existsSync(installationsDir)`:
   1. Returns `void`.
2. Sets `names` to `new Set(fs.readdirSync(installationsDir))`.
3. **Loops (for-of)** over `const file of names`:
   1. **If** `file.endsWith(".iso.zst") && !names.has(file.slice(0, -".iso.zst".length) + ".j…`:
      1. Calls `fs.rmSync(path.join(installationsDir, file), { force: true })`.

<details>
<summary>Details & Provenance (`cache.ts:L1049-L1057`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/cache.ts:1049-1057` (offsets `49669..50047`, hash `4a6b60c1f2e4`)

</details>

### `prunePrograms` (function)

- **Inputs:** `programsDir: string`, `keepViews: ReadonlySet<string>`, `cacheDir: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `release` to `undefined`.
2. **Ensures cleanup afterwards** around:
   1. Stores as `lockRoot`: Calls `locksDir(cacheDir)`.
   2. Calls `fs.mkdirSync(lockRoot, { recursive: true })`.
   3. Mutates state: release = tryLock(path.join(lockRoot, "prune.lock")).
   4. **If** `typeof release === "number"`:
      1. Returns `void`.
   5. Stores as `now`: Calls `Date.now()`.
   6. Sets `expired` to `now - 30 * 24 * 60 * 60 * 1000`.
   7. Sets `recentGrace` to `now - VIEW_RECENT_GRACE_MS`.
   8. Stores as `leased`: Calls `activeLeasedViews(cacheDir)`.
   9. Stores as `programsParent`: Calls `path.dirname(programsDir)`.
   10. **If** `fs.existsSync(programsParent)`:
      1. **Loops (for-of)** over `const entry of fs.readdirSync(programsParent, { withFileTypes: t…`:
         1. **If** `!entry.name.startsWith(".corrupt-")`:
            1. **[Opaque expression]** `continue;` (`cache.ts:L1073`).
         2. Stores as `full`: Calls `path.join(programsParent, entry.name)`.
         3. Stores as `stat`: Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
         4. **If** `stat && now - stat.mtimeMs > 60_000`:
            1. Calls `fs.rmSync(full, { recursive: true, force: true })`.
   11. **If** `fs.existsSync(lockRoot)`:
      1. **Loops (for-of)** over `const entry of fs.readdirSync(lockRoot, { withFileTypes: true })`:
         1. **If** `entry.name === "prune.lock" || !entry.name.endsWith(".lock")`:
            1. **[Opaque expression]** `continue;` (`cache.ts:L1081`).
         2. Stores as `full`: Calls `path.join(lockRoot, entry.name)`.
         3. Stores as `stat`: Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
         4. **If** `!stat || stat.mtimeMs >= recentGrace`:
            1. **[Opaque expression]** `continue;` (`cache.ts:L1084`).
         5. **Runs protected scope** with failure handling:
            1. Stores as `pid`: Calls `Number.parseInt(fs.readFileSync(full, "utf8"), 10)`.
            2. **If** `!isPidAlive(pid)`:
               1. Calls `fs.rmSync(full, { force: true })`.
            **On failure** (`any exception`):
               1. Calls `fs.rmSync(full, { force: true })`.
   12. **If** `fs.existsSync(programsDir)`:
      1. Sets `views` to `[]`.
      2. **Loops (for-of)** over `const entry of fs.readdirSync(programsDir, { withFileTypes: true…`:
         1. Stores as `full`: Calls `path.join(programsDir, entry.name)`.
         2. Stores as `stat`: Calls `fs.lstatSync(full, { throwIfNoEntry: false })`.
         3. **If** `!stat`:
            1. **[Opaque expression]** `continue;` (`cache.ts:L1098`).
         4. **If** `entry.name.startsWith(".building-")`:
            1. **If** `stat.mtimeMs < recentGrace`:
               1. Calls `fs.rmSync(full, { recursive: true, force: true })`.
            **Otherwise:**
               1. **If** `entry.isDirectory()`:
                  1. Calls `views.push({ path: full, mtimeMs: stat.mtimeMs, keep: keepViews.has(entry.name) || leas…`.
                  **Otherwise:**
                     1. Calls `fs.rmSync(full, { recursive: true, force: true })`.
      3. Calls `views.sort((a, b) => b.mtimeMs - a.mtimeMs)`.
      4. Sets `totalBytes` to `0`.
      5. **If** `views.length > 2`:
         1. **Loops (for-of)** over `const view of views`:
            1. Mutates state: view.bytes = viewByteSize(view.path).
            2. Mutates state: totalBytes += view.bytes.
      6. **Loops (for)** over `let index = views.length - 1; index >= 0; index--`:
         1. Sets `view` to `views[index]`.
         2. Sets `overCount` to `index >= MAX_CACHED_VIEWS`.
         3. Sets `overBytes` to `totalBytes > MAX_PROGRAMS_BYTES`.
         4. **If** `!view.keep && (view.mtimeMs < expired || ((overCount || overBytes) && view.mtim…`:
            1. Calls `fs.rmSync(view.path, { recursive: true, force: true })`.
            2. Mutates state: totalBytes -= view.bytes.
   13. **Loops (for-of)** over `const entry of fs.readdirSync(cacheDir, { withFileTypes: true })`:
      1. **If** `entry.isFile() && /^installed-(?:[a-f0-9]{24}|lsc|quint|quint-host)\.json\.zst$…`:
         1. Calls `fs.rmSync(path.join(cacheDir, entry.name), { force: true })`.
   14. Calls `pruneOrphanedIsoIndices(path.join(cacheDir, "installations"))`.
   **Always afterwards (finally):**
      1. **If** `typeof release === "function"`:
         1. Calls `release()`.

<details>
<summary>Details & Provenance (`cache.ts:L1059-L1134`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/cache.ts:1059-1134` (offsets `50049..53558`, hash `a5fbaf763aef`)

</details>

### `installedProgram` (exported function)

- **Inputs:** `root: string`, `tool: keyof typeof TOOL_PACKAGES`
- **Contract (declared/inferred):** Returns `Program | undefined`

**Execution sequence:**
1. Stores as `scope`: Calls `checking.getStore()`.
2. Sets `key` to ``${tool}\0${path.resolve(root)}``.
3. **If** `scope?.programs.has(key)`:
   1. Returns result of: Calls `scope.programs.get(key)`.
4. Stores as `exe`: Calls `findBin(tool, root)`.
5. **If** `!exe`:
   1. Mutates state: Stores `key` → `undefined` in `scope?.programs`.
   2. Returns `undefined`.
6. Stores as `scriptSource`: Calls `toolScriptPath(tool)`.
7. Sets `needsScript` to `tool === "quint" || fs.existsSync(scriptSource)`.
8. Sets `scriptDigest` to `needsScript ? executableDigest(scriptSource) : ""`.
9. Sets `latestKey` to ``${tool}\0${exe}\0${scriptDigest}``.
10. Stores as `previous`: Calls `latest.get(latestKey)`.
11. **If** `!previous || !previous.unchanged()`:
   1. Sets `searchPath` to `process.env.NODE_PATH`.
   2. Sets `commandPath` to `process.env.PATH`.
   3. Stores as `resolvedNode`: Calls `resolvedNodeForShim(exe)`.
   4. Stores as `nodeOptions`: Calls `nodeFlags()`.
   5. Stores as `indexKey`: Calls `sha("install-v5", tool, programSource ??= code([`cache${ext}`, `installed${ext}`, `run$…`.
   6. Sets `name` to ``installed-${indexKey.slice(0, 24)}.json.zst``.
   7. Stores as `cacheDir`: Calls `path.dirname(LASTING)`.
   8. Stores as `directory`: Calls `path.join(cacheDir, "installations")`.
   9. Stores as `index`: Calls `path.join(directory, name)`.
   10. Stores as `isoIndex`: Calls `isoIndexPath(index)`.
   11. Sets `installed` to `isUnsure() || previous ? undefined : readProgram(index, indexKey, needsScript)`.
   12. Sets `rememberLatest` to `(entry: Program) => { if (!latest.has(latestKey) && latest.size >= MAX_LATEST_PROGR…`.
   13. Sets `cleanup` to `(isolated?: Isolated) => { const keepViews = new Set<string>(); for (const item of …`.
   14. **If** `!installed`:
      1. Sets `spec` to `TOOL_PACKAGES[tool]`.
      2. Stores as `inventory`: Calls `packageGraph(exe, spec.pkg, spec.skipPackages)`.
      3. Sets `{ graph, roots, main, contents, observe…` to `inventory`.
      4. **Runs protected scope** with failure handling:
         1. Stores as `launcher`: Calls `launcherInputs(exe, main, observeLocation)`.
         2. **If** `launcher`:
            1. Stores as `expected`: Calls `graph.map(({ dir, name: pkgName }) => contents(dir, pkgName))`.
            2. Sets `sourceFileKeys` to `new Set(files.keys())`.
            3. Sets `sourceLinkKeys` to `new Set(links.keys())`.
            4. Sets `nodeMajor` to `process.versions.node.split(".")[0]`.
            5. Stores as `id`: Calls `sha("view-v2", launcher.digest, JSON.stringify([roots, graph.map(({ version, dependenci…`.
            6. Stores as `isolated`: Calls `isolate(id, launcher.entry, expected, needsScript ? { source: scriptSource, prefix: too…`.
            7. Stores as `sourceFilesSnapshot`: Calls `[...files].filter(([f]) => sourceFileKeys.has(f))`.
            8. Stores as `sourceLinksSnapshot`: Calls `[...links].filter(([f]) => sourceLinkKeys.has(f))`.
            9. Stores as `isolatedFiles`: Calls `[...files].filter(([f]) => !sourceFileKeys.has(f))`.
            10. Stores as `isolatedLinks`: Calls `[...links].filter(([f]) => !sourceLinkKeys.has(f))`.
            11. Stores as `parsedSourceFiles`: Calls `parseStamps(sourceFilesSnapshot)`.
            12. Stores as `parsedSourceLinks`: Calls `parseStamps(sourceLinksSnapshot)`.
            13. Stores as `parsedIsolatedFiles`: Calls `parseStamps(isolatedFiles)`.
            14. Stores as `parsedIsolatedLinks`: Calls `parseStamps(isolatedLinks)`.
            15. Stores as `graphDirs`: Calls `graph.map((node) => node.dir)`.
            16. Stores as `sourceDirs`: Calls `buildSourceDirs(graphDirs, isolated.dir)`.
            17. Mutates state: installed = { id, isolated, unchangedSource: () => verifyParsedSourceFi….
            18. **If** `!isUnsure()`:
               1. **Runs protected scope** with failure handling:
                  1. Calls `writeWhole(isoIndex, zstdFast(JSON.stringify([encodeStamps(isolatedFiles), encodeStamps…`.
                  2. Calls `writeWhole(index, zstdFast(JSON.stringify([indexKey, id, encodeStamps(sourceFilesSnapsh…`.
                  3. Calls `cleanup(isolated)`.
                  **On failure** (`any exception`): handles via `undefined`.
         **On failure** (`error (error)`):
            1. **If** `error instanceof InstallationChanged`:
               1. **Throws** `error`.
      5. **If** `installed`:
         1. Sets `isolatedChecked` to `false`.
         2. Sets `{ unchangedSource, unchangedIsolated }` to `installed`.
         3. Sets `stable` to `() => process.env.NODE_PATH === searchPath && nodeFlags() === nodeOptions && resolv…`.
         4. Sets `verifyIsolated` to `() => { isolatedChecked = true; return unchangedIsolated(); }`.
         5. Mutates state: previous = rememberLatest({ exe, id: installed.id, isolated: installed….
         6. Mutates state: Stores `previous` → `{ index, viewDir: installed.isolated.dir, cache…` in `programMeta`.
         **Otherwise:**
            1. Sets `stable` to `() => process.env.NODE_PATH === searchPath && nodeFlags() === nodeOptions && proces…`.
            2. Mutates state: previous = rememberLatest({ exe, id: undefined, unchanged: stable }).
      **Otherwise:**
         1. Calls `acquireViewLease(cacheDir, path.basename(installed.isolated.dir))`.
         2. Sets `isolatedChecked` to `false`.
         3. Sets `{ unchangedSource, unchangedIsolated }` to `installed`.
         4. Sets `verifyIsolated` to `() => { isolatedChecked = true; return unchangedIsolated(); }`.
         5. Mutates state: previous = rememberLatest({ exe, id: installed.id, isolated: installed….
         6. Mutates state: Stores `previous` → `{ index, viewDir: installed.isolated.dir, cache…` in `programMeta`.
12. Sets `program` to `{ ...previous, unchanged: () => findBin(tool, root) === exe && previous.unchanged()…`.
13. Stores as `meta`: Calls `programMeta.get(previous)`.
14. **If** `meta`:
   1. Mutates state: Stores `program` → `meta` in `programMeta`.
15. Mutates state: Stores `key` → `program` in `scope?.programs`.
16. Returns `program`.

<details>
<summary>Details & Provenance (`cache.ts:L1138-L1259`, status: explained)</summary>

- Raw return type: `Program | undefined`
- Source span: `packages/vibestack/src/cache.ts:1138-1259` (offsets `53748..60987`, hash `90570eb95f28`)

</details>

### `verifyIsolatedProgram` (exported function)

- **Inputs:** `program: Program`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!program.verifyIsolated`:
   1. Returns `true`.
2. Stores as `check`: Calls `checking.getStore()`.
3. Sets `script` to `program.isolated?.script`.
4. Sets `current` to `script ? fileStamp(script) : ""`.
5. **If** `script && !current`:
   1. Returns `false`.
6. **If** `check?.isolatedVerified.has(program)`:
   1. Returns `check.isolatedVerified.get(program) === current`.
7. Stores as `meta`: Calls `programMeta.get(program)`.
8. **If** `meta`:
   1. Calls `acquireViewLease(meta.cacheDir, path.basename(meta.viewDir))`.
   2. Calls `touchIfStale(meta.viewDir)`.
   3. Calls `touchIfStale(meta.index)`.
   4. Calls `touchIfStale(isoIndexPath(meta.index))`.
9. **If** `!program.verifyIsolated()`:
   1. Returns `false`.
10. Mutates state: Stores `program` → `current` in `check?.isolatedVerified`.
11. Returns `true`.

<details>
<summary>Details & Provenance (`cache.ts:L1261-L1278`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/cache.ts:1261-1278` (offsets `60989..61714`, hash `d7e428d3c2dd`)

</details>

### `recoverIsolatedProgram` (exported function)

- **Inputs:** `root: string`, `tool: keyof typeof TOOL_PACKAGES`, `current: Program`
- **Contract (declared/inferred):** Returns `Program | undefined`

**Execution sequence:**
1. Stores as `meta`: Calls `programMeta.get(current)`.
2. **If** `!meta || findBin(tool, root) !== current.exe || !meta.unchangedSource()`:
   1. Calls `stableInstallation(false)`.
   2. **Throws** `new InstallationChanged()`.
3. Stores as `scope`: Calls `checking.getStore()`.
4. Sets `key` to ``${tool}\0${path.resolve(root)}``.
5. Mutates state: Removes `key` from `scope?.programs`.
6. Mutates state: Removes `current` from `scope?.isolatedVerified`.
7. Stores as `lockRoot`: Calls `locksDir(meta.cacheDir)`.
8. Calls `fs.mkdirSync(lockRoot, { recursive: true })`.
9. Stores as `releasePrune`: Calls `tryLock(path.join(lockRoot, "prune.lock"))`.
10. **Ensures cleanup afterwards** around:
   1. Stores as `refreshed`: Calls `installedProgram(root, tool)`.
   2. **If** `refreshed?.exe !== current.exe || (refreshed.id && refreshed.id !== current.id)…`:
      1. Calls `stableInstallation(false)`.
      2. **Throws** `new InstallationChanged()`.
   3. **If** `refreshed.isolated && verifyIsolatedProgram(refreshed)`:
      1. Returns `refreshed`.
   4. **If** `typeof releasePrune !== "function" || activeLeasedViews(meta.cacheDir, process.…`:
      1. Returns `refreshed`.
   5. Calls `fs.rmSync(meta.index, { force: true })`.
   6. Calls `fs.rmSync(isoIndexPath(meta.index), { force: true })`.
   7. Stores as `quarantine`: Calls `path.join(path.dirname(path.dirname(meta.viewDir)), `.corrupt-${process.pid}-${Date.now…`.
   8. **Runs protected scope** with failure handling:
      1. Calls `fs.renameSync(meta.viewDir, quarantine)`.
      2. Calls `fs.rmSync(quarantine, { recursive: true, force: true })`.
      **On failure** (`any exception`): handles via `undefined`.
   **Always afterwards (finally):**
      1. **If** `typeof releasePrune === "function"`:
         1. Calls `releasePrune()`.
11. Mutates state: Removes `meta.latestKey` from `latest`.
12. Mutates state: Removes `key` from `scope?.programs`.
13. Returns result of: Calls `installedProgram(root, tool)`.

<details>
<summary>Details & Provenance (`cache.ts:L1280-L1314`, status: explained)</summary>

- Raw return type: `Program | undefined`
- Source span: `packages/vibestack/src/cache.ts:1280-1314` (offsets `61716..63447`, hash `73d479dee6fa`)

</details>

### `evaluatorForCheck` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `Evaluator | undefined`

**Execution sequence:**
1. Returns result of: Calls `checkEvaluator(root)`.

<details>
<summary>Details & Provenance (`cache.ts:L1316-L1318`, status: explained)</summary>

- Raw return type: `Evaluator | undefined`
- Source span: `packages/vibestack/src/cache.ts:1316-1318` (offsets `63449..63554`, hash `e767451becf7`)

</details>

### `stableInstallation` (exported function)

- **Inputs:** `same: boolean`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `scope`: Calls `checking.getStore()`.
2. **If** `!same && scope`:
   1. Mutates state: scope.changed = true.
3. Returns `same`.

<details>
<summary>Details & Provenance (`cache.ts:L1320-L1324`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/cache.ts:1320-1324` (offsets `63556..63705`, hash `b657fa9d6c35`)

</details>

### `perDafny` (function)

- **Author intent (jsdoc):** What is read of Dafny once for its installation as it is now: its launchers and its assemblies. A process that outlives a reinstall, as `watch` does, reads it again. A value `kept` refuses is read again next time.
- **Inputs:** `read: (inst: DafnyInstall | undefined) => Promise<T>`, `kept: (value: T) => boolean`
- **Contract (declared/inferred):** Returns `() => Promise<T>`

**Execution sequence:**
1. Sets `known` to `new Map<string, Promise<T>>()`.
2. Stores as `inst`: Calls `installation()`.
3. **If** `!inst.files`:
   1. Returns result of: Calls `read(undefined)`.
4. Stores as `value`: Calls `known.get(inst.at)`.
5. **If** `!value`:
   1. Mutates state: Stores `inst.at` → `value = read(inst).then((v) => { if (!kept(v)) …` in `known`.
6. Returns `value`.

<details>
<summary>Details & Provenance (`cache.ts:L1330-L1339`, status: explained)</summary>

- Raw return type: `() => Promise<T>`
- Source span: `packages/vibestack/src/cache.ts:1330-1339` (offsets `63935..64438`, hash `8f1cd8efb440`)

</details>

### `dafnyVersion` (exported value)

- **Author intent (jsdoc):** The version of Dafny on the PATH, or why it could not be read: asked of Dafny only when its installation changed.
- **Contract (declared/inferred):** Returns `() => Promise<{ version?: string; problem?: string; }>`

**Execution sequence:**
1. Stores as `dafnyVersion`: Calls `perDafny(readDafnyVersion, (r) => !r.problem)`. *(callee intent: What is read of Dafny once for its installation as it is now: its launchers and its assemblies. A process that outlives a reinstall, as `watch` does, reads it again. A value `kept` refuses is read again next time.)*

<details>
<summary>Details & Provenance (`cache.ts:L1342`, status: explained)</summary>

- Raw return type: `() => Promise<{ version?: string; problem?: string; }>`
- Source span: `packages/vibestack/src/cache.ts:1342-1342` (offsets `64561..64635`, hash `02a9583cddd6`)

</details>

### `dafnyIdentity` (exported value)

- **Author intent (jsdoc):** The verifier's version, launchers, managed assemblies, and any separately installed .NET host, by their bytes; read again while its version could not be.
- **Contract (declared/inferred):** Returns `() => Promise<{ version: string | undefined; launchers: string[]; assemblies: string; runtime: any[][]; }>`

**Execution sequence:**
1. Stores as `dafnyIdentity`: Calls `perDafny(readDafnyIdentity, (identity) => identity.version !== undefined)`. *(callee intent: What is read of Dafny once for its installation as it is now: its launchers and its assemblies. A process that outlives a reinstall, as `watch` does, reads it again. A value `kept` refuses is read again next time.)*

<details>
<summary>Details & Provenance (`cache.ts:L1345`, status: explained)</summary>

- Raw return type: `() => Promise<{ version: string | undefined; launchers: string[]; assemblies: string; runtime: any[][]; }>`
- Source span: `packages/vibestack/src/cache.ts:1345-1345` (offsets `64798..64901`, hash `b4aa753cda01`)

</details>

### `verifierIdentity` (exported value)

- **Author intent (jsdoc):** Dafny, told apart by its installation and the solver it is given. A Dafny that could not say its version, as a busy machine can make it, has no identity in this check, rather than another one that names no version.
- **Contract (declared/inferred):** Returns `() => Promise<string>`

**Execution sequence:**
1. Stores as `verifierIdentity`: Calls `perCheck(async () => { const [dafny, z3] = await Promise.all([dafnyIdentity(), solver()…`.

<details>
<summary>Details & Provenance (`cache.ts:L1352-L1356`, status: explained)</summary>

- Raw return type: `() => Promise<string>`
- Source span: `packages/vibestack/src/cache.ts:1352-1356` (offsets `65169..65554`, hash `13080d2e7715`)

</details>

### `dafnyLauncher` (exported function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `now`: Calls `installation()`.
2. Returns `now.files ? now.launchers[0] : (findDafny() ?? "dafny")`.

<details>
<summary>Details & Provenance (`cache.ts:L1357-L1360`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/cache.ts:1357-1360` (offsets `65555..65686`, hash `c6e5972e07be`)

</details>

### `solver` (exported value)

- **Contract (declared/inferred):** Returns `() => Promise<{ path: string; version: string; }>`

**Execution sequence:**
1. Stores as `solver`: Calls `perCheck(() => resolveSolver((at) => { const check = checking.getStore(); if (check) ch…`.

<details>
<summary>Details & Provenance (`cache.ts:L1362-L1365`, status: explained)</summary>

- Raw return type: `() => Promise<{ path: string; version: string; }>`
- Source span: `packages/vibestack/src/cache.ts:1362-1365` (offsets `65688..65824`, hash `b6ee671d5617`)

</details>

### `ext` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `ext`: Calls `path.extname(import.meta.filename)`.

<details>
<summary>Details & Provenance (`cache.ts:L1367`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:1367-1367` (offsets `65826..65873`, hash `8f2e59eb0824`)

</details>

### `codeWithout` (function)

- **Author intent (jsdoc):** A script's code, named as `loadTools` names it, without the top-level declarations `left` names.
- **Inputs:** `text: string`, `left: ReadonlySet<string>`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `tokens`: Calls `tokenize(text)`.
2. **If** `!tokens`:
   1. Returns result of: Calls `sha(text)`.
3. Sets `kept` to `true`.
4. Returns result of: Calls `sha(...tokens.flatMap((t, i) => { if (!t.depth && (t.fresh || !i) && DECLARES.has(t.tex…`.

<details>
<summary>Details & Provenance (`cache.ts:L1385-L1393`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:1385-1393` (offsets `67861..68270`, hash `073493b8d327`)

</details>

### `answeringCode` (exported function)

- **Author intent (jsdoc):** The code that decides what a kept run of a tool holds, as `ANSWERS` versions it (action.ts): all of action.ts and run.ts but `SCHEDULING`.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `actionFile`: Calls `path.join(import.meta.dirname, `action${ext}`)`.
2. Stores as `runFile`: Calls `path.join(import.meta.dirname, `run${ext}`)`.
3. Sets `currentStamp` to ``${fileStamp(actionFile)}\0${fileStamp(runFile)}``.
4. **If** `answeringCodeMemo?.stamp === currentStamp`:
   1. Returns `answeringCodeMemo.value`.
5. Stores as `value`: Calls `sha(...([[actionFile, new Set<string>()], [runFile, SCHEDULING]] as const) .map(([f, le…`.
6. Mutates state: answeringCodeMemo = { stamp: currentStamp, value }.
7. Returns `value`.

<details>
<summary>Details & Provenance (`cache.ts:L1396-L1405`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:1396-1405` (offsets `68486..69046`, hash `c9468549c050`)

</details>

### `loadTools` (function)

- **Author intent (jsdoc):** The tools' own scripts, as source or as built: `TOOL_DIRS`, never the projects below them (examples, Studio, the tools' own tests), whose checks rewrite their gen/ while this one reads, and every script they import. Read once, as this process loads them, so that a key names the code that runs, however the files change after. A script is named by its tokens and the line breaks between them, which decide what it does, and not by its comments or indentation, so that rewording a comment runs nothing again; that name is remembered across processes while the file is unchanged, from before it was read.
- **Contract (declared/inferred):** Returns `{ tools: Map<string, { code: string; imports: string[]; }>; unsure: boolean; }`

**Execution sequence:**
1. Sets `tools` to `new Map<string, { code: string; imports: string[] }>()`.
2. Sets `unsure` to `false`.
3. Sets `load` to `(f: string) => { if (tools.has(f)) return; const file = path.join(import.meta.dirna…`.
4. **Loops (for-of)** over `const dir of TOOL_DIRS`:
   1. Stores as `full`: Calls `path.join(import.meta.dirname, dir)`.
   2. **If** `fs.statSync(full).ctimeMs >= performance.timeOrigin`:
      1. Mutates state: unsure = true.
   3. **Loops (for-of)** over `const f of fs.readdirSync(full).map((name) => path.join(dir,…`:
      1. Calls `load(f)`.
5. Returns `{ tools, unsure }`.

<details>
<summary>Details & Provenance (`cache.ts:L1415-L1449`, status: explained)</summary>

- Raw return type: `{ tools: Map<string, { code: string; imports: string[]; }>; unsure: boolean; }`
- Source span: `packages/vibestack/src/cache.ts:1415-1449` (offsets `69677..71368`, hash `38e5c3b7580b`)

</details>

### `isUnsure` (exported function)

- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `unsure`.

<details>
<summary>Details & Provenance (`cache.ts:L1451`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/cache.ts:1451-1451` (offsets `71408..71445`, hash `e70aadb6a2c6`)

</details>

### `code` (function)

- **Author intent (jsdoc):** The code of these scripts, by their names and tokens.
- **Inputs:** `files: string[]`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `sha(...files.sort().map((f) => `${f}\0${tools.get(f)?.code}`)).slice(0, 12)`.

<details>
<summary>Details & Provenance (`cache.ts:L1453`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:1453-1453` (offsets `71507..71617`, hash `bd3d3e77b2d4`)

</details>

### `toolScripts` (exported function)

- **Author intent (jsdoc):** Every tool's script, where it is: a page that runs one of them may run any (explore.ts, `pageInputs`).
- **Contract (declared/inferred):** Returns `any[]`

**Execution sequence:**
1. Returns result of: Calls `[...tools.keys()].map((f) => path.join(import.meta.dirname, f))`.

<details>
<summary>Details & Provenance (`cache.ts:L1455`, status: explained)</summary>

- Raw return type: `any[]`
- Source span: `packages/vibestack/src/cache.ts:1455-1455` (offsets `71728..71825`, hash `59233582dd73`)

</details>

### `otherToolBuild` (exported function)

- **Author intent (jsdoc):** The same tools in their other build, which a page may reach instead of the copy that runs: the package's bin and exports run the built one while a checkout runs the source. Its scripts are the tools, not page code, and are never followed. The build may be stale or hold other code, in Vibestack's own package (`src/` and `dist/`) as in a project that vendors the tools (`vibestack/`, built into its own `dist/`), so a page that reaches it reads all of it: `digest` gives its bytes, or undefined for a build that is gone or holds anything but files and directories.
- **Contract (declared/inferred):** Returns `{ scripts: Set<string>; digest: () => string | undefined; } | undefined`

**Execution sequence:**
1. Stores as `root`: Calls `path.dirname(import.meta.dirname)`.
2. Stores as `layer`: Calls `path.basename(import.meta.dirname)`.
3. **If** `layer !== "src" && layer !== "dist" && layer !== "vibestack"`:
   1. Returns `undefined`.
4. **Runs protected scope** with failure handling:
   1. **If** `JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).name !== "…`:
      1. Returns `undefined`.
   **On failure** (`any exception`):
      1. Returns `undefined`.
5. Sets `isDirectory` to `(dir: string) => !!fs.lstatSync(dir, { throwIfNoEntry: false })?.isDirectory()`.
6. Sets `source` to `layer === "dist" ? ["src", "vibestack"].find((dir) => isDirectory(path.join(root, d…`.
7. **If** `!source`:
   1. Returns `undefined`.
8. Stores as `dir`: Calls `path.join(root, layer === "dist" ? source : "dist")`.
9. **If** `!isDirectory(dir)`:
   1. Returns `undefined`.
10. Sets `extension` to `layer === "dist" ? ".ts" : ".js"`.
11. Stores as `realDir`: Calls `fs.realpathSync(dir)`.
12. Sets `scripts` to `new Set([...tools.keys()].map((file) => realDir + path.sep + file.slice(0, -ext.len…`.
13. Sets `digest` to `() => { if (!isDirectory(dir)) return undefined; const entries = fs.readdirSync(dir…`.
14. Returns `{ scripts, digest }`.

<details>
<summary>Details & Provenance (`cache.ts:L1463-L1493`, status: explained)</summary>

- Raw return type: `{ scripts: Set<string>; digest: () => string | undefined; } | undefined`
- Source span: `packages/vibestack/src/cache.ts:1463-1493` (offsets `72414..74115`, hash `f474822503d7`)

</details>

### `toolsCode` (exported function)

- **Author intent (jsdoc):** The code of every tool, which such a page reads (excluding standalone CLI-only subtrees remote, qa, emulate).
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `code([...tools.keys()].filter((f) => !/^(?:remote|qa|emulate)[\\/]/.test(f)))`. *(callee intent: The code of these scripts, by their names and tokens.)*

<details>
<summary>Details & Provenance (`cache.ts:L1496`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:1496-1496` (offsets `74234..74343`, hash `c617737057b1`)

</details>

### `closure` (function)

- **Author intent (jsdoc):** The scripts that run when these do.
- **Inputs:** `roots: string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `reached` to `new Set(roots.map((f) => f + ext))`.
2. **Loops (for-of)** over `const f of reached`:
   1. **Loops (for-of)** over `const to of tools.get(f)?.imports ?? []`:
      1. Calls `reached.add(to)`.
3. Returns `[...reached]`.

<details>
<summary>Details & Provenance (`cache.ts:L1498-L1502`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/cache.ts:1498-1502` (offsets `74387..74598`, hash `1e7aeae2da83`)

</details>

### `withExploreTools` (exported function)

- **Inputs:** `runsTools: boolean`, `run: () => T`
- **Contract (declared/inferred):** Returns `T`

**Execution sequence:**
1. Returns result of: Calls `exploreRunsTools.run(runsTools, run)`.

<details>
<summary>Details & Provenance (`cache.ts:L1523`, status: explained)</summary>

- Raw return type: `T`
- Source span: `packages/vibestack/src/cache.ts:1523-1523` (offsets `76133..76246`, hash `d8a663d7f8e2`)

</details>

### `withTestsTools` (exported function)

- **Inputs:** `runsTools: boolean`, `run: () => T`
- **Contract (declared/inferred):** Returns `T`

**Execution sequence:**
1. Returns result of: Calls `testsRunsTools.run(runsTools, run)`.

<details>
<summary>Details & Provenance (`cache.ts:L1525`, status: explained)</summary>

- Raw return type: `T`
- Source span: `packages/vibestack/src/cache.ts:1525-1525` (offsets `76304..76413`, hash `0d2d2d5f9a44`)

</details>

### `withTracesTools` (exported function)

- **Inputs:** `runsTools: boolean`, `run: () => T`
- **Contract (declared/inferred):** Returns `T`

**Execution sequence:**
1. Returns result of: Calls `tracesRunsTools.run(runsTools, run)`.

<details>
<summary>Details & Provenance (`cache.ts:L1527`, status: explained)</summary>

- Raw return type: `T`
- Source span: `packages/vibestack/src/cache.ts:1527-1527` (offsets `76472..76583`, hash `ab3e9861b5e2`)

</details>

### `existingTools` (function)

- **Inputs:** `names: readonly string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `names.map((f) => f + ext).filter((f) => tools.has(f))`.

<details>
<summary>Details & Provenance (`cache.ts:L1537`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/cache.ts:1537-1537` (offsets `77085..77191`, hash `2d8488490f3a`)

</details>

### `existingClosure` (function)

- **Inputs:** `names: readonly string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `closure(...names.filter((f) => tools.has(f + ext)))`. *(callee intent: The scripts that run when these do.)*

<details>
<summary>Details & Provenance (`cache.ts:L1538`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/cache.ts:1538-1538` (offsets `77192..77298`, hash `c90b003b71fd`)

</details>

### `toolchainId` (function)

- **Inputs:** `root: string`, `stage: Stage`, `runsTools: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Key | undefined>`

**Execution sequence:**
1. Sets `plainExplore` to `stage === "explore" && !runsTools`.
2. Sets `plainTests` to `stage === "tests" && !runsTools`.
3. Sets `plainTraces` to `stage === "traces" && !runsTools`.
4. Sets `plain` to `plainExplore || plainTests || plainTraces`.
5. Sets `everything` to `(stage === "tests" || stage === "traces" || stage === "explore") && !plain`.
6. Sets `proofVerifier` to `stage === "prove" ? await verifierIdentity() : ""`.
7. Stores as `versions`: Calls `(stage === "action" || stage === "prove" || stage === "simulate" ? [] : stage === "type…`.
8. **Loops (for-of)** over `const tool of ["quint", "lsc"] as const`:
   1. **If** `!everything && !(tool === "quint" ? stage === "simulate" : stage === "prove")`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L1552`).
   2. Stores as `program`: Calls `installedProgram(root, tool)`.
   3. **If** `program && !program.id`:
      1. Returns `undefined`.
   4. Calls `versions.push(program?.id ?? `no ${tool} launcher`)`.
9. Sets `verifier` to `everything ? await verifierIdentity().catch((error: unknown) => error instanceof Ve…`.
10. Sets `needsVibelang` to `stage !== "action" && stage !== "prove" && stage !== "simulate"`.
11. Sets `compiler` to `needsVibelang ? await findVibelangBinary() : null`.
12. Sets `vibelangStamp` to `compiler ? `${compiler}:${fileStamp(compiler)}` : ""`.
13. Sets `build` to `(): Key => { if (stage === "action") return {}; const nodeMajor = process.versions.…`.
14. **If** `verifier === undefined`:
   1. Returns result of: Calls `build()`.
15. Stores as `known`: Calls `[stage, plain ? "plain" : "", ...versions, vibelangStamp, verifier].join(" ")`.
16. Stores as `id`: Calls `toolchains.get(known)`.
17. **If** `id`:
   1. Returns `id`.
18. Mutates state: Stores `known` → `(id = Promise.resolve().then(build))` in `toolchains`.
19. Calls `id.catch(() => toolchains.delete(known))`.
20. Returns `id`.

<details>
<summary>Details & Provenance (`cache.ts:L1541-L1584`, status: explained)</summary>

- Raw return type: `Promise<Key | undefined>`
- Source span: `packages/vibestack/src/cache.ts:1541-1584` (offsets `77364..80688`, hash `c043167db8e8`)

</details>

### `localCache` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `scope`: Calls `checking.getStore()`.
2. **If** `!scope`:
   1. Returns result of: Calls `cacheDirectory(root)`.
3. Stores as `dir`: Calls `scope.cacheDirs.get(root)`.
4. **If** `dir === undefined`:
   1. Mutates state: dir = cacheDirectory(root).
   2. Mutates state: Stores `root` → `dir` in `scope.cacheDirs`.
5. Returns `dir`.

<details>
<summary>Details & Provenance (`cache.ts:L1608-L1617`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:1608-1617` (offsets `81995..82268`, hash `6dce414f9690`)

</details>

### `sharedCache` (function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `isActionEntry(name) ? formalCache.getStore() : undefined`.

<details>
<summary>Details & Provenance (`cache.ts:L1619`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:1619-1619` (offsets `82356..82451`, hash `b96944d9c890`)

</details>

### `cacheFile` (function)

- **Inputs:** `root: string`, `name: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(sharedCache(name)?.directory ?? localCache(root), name)`.

<details>
<summary>Details & Provenance (`cache.ts:L1620`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/cache.ts:1620-1620` (offsets `82452..82568`, hash `78fe96872a2d`)

</details>

### `withFormalCache` (exported function)

- **Inputs:** `directory: string`, `run: () => Promise<T>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<T>`

**Execution sequence:**
1. Sets `scope` to `{ directory: path.resolve(directory), used: new Set<string>() }`.
2. Stores as `result`: Awaits `formalCache.run(scope, run)`.
3. Calls `pruneCache(scope.directory, scope.used, isActionEntry)`.
4. Returns `result`.

<details>
<summary>Details & Provenance (`cache.ts:L1622-L1627`, status: explained)</summary>

- Raw return type: `Promise<T>`
- Source span: `packages/vibestack/src/cache.ts:1622-1627` (offsets `82570..82876`, hash `bc6dd2cfac46`)

</details>

### `shownPart` (function)

- **Inputs:** `part: string | undefined`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `part === undefined ? "(unknown)" : part.length <= SHOWN_PART ? part : `sha256:${createHas…`.

<details>
<summary>Details & Provenance (`cache.ts:L1630-L1631`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/cache.ts:1630-1631` (offsets `82903..83111`, hash `8e1dfd93e256`)

</details>

### `entry` (exported function)

- **Author intent (jsdoc):** The entry that remembers a result of `stage` for `subject`, under the tools that produce it and `key`. The subject names what the result is for across changes, a unit or a package, so that `cache why` can tell what changed between its entries; it is part of the key, which must still hold everything that decides the result.
- **Inputs:** `root: string`, `stage: Stage`, `subject: string`, `key: Key`, `evaluates: any`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Entry>`

**Execution sequence:**
1. Sets `staticTests` to `stage === "tests" && typeof key.inputs === "string" && /^static-v\d+:/.test(key.inp…`.
2. Sets `effectiveSubject` to `staticTests ? `${subject}#static` : subject`.
3. Sets `runsTools` to `stage === "explore" ? (exploreRunsTools.getStore() ?? true) : stage === "tests" ? !…`.
4. Sets `effectiveEvaluates` to `staticTests ? false : evaluates && (stage === "simulate" || runsTools)`.
5. Sets `evaluator` to `effectiveEvaluates ? evaluatorForCheck(root) : undefined`.
6. Stores as `toolchain`: Awaits `toolchainId(root, stage, runsTools)`.
7. Sets `parts` to `{ ...toolchain ? Object.fromEntries(Object.entries(toolchain).map(([name, part]) =>…`.
8. Stores as `named`: Calls `Object.entries(parts)`.
9. Stores as `reusable`: Calls `named.every(([, part]) => part !== undefined)`.
10. Sets `name` to ``${stage}-${sha(stage, effectiveSubject, ...named.flatMap(([n, part]) => [n, part ?…`.
11. Returns `{ name, file: cacheFile(root, name), reusable, evaluator, why: { stage, subject: effectiv…`.

<details>
<summary>Details & Provenance (`cache.ts:L1638-L1658`, status: explained)</summary>

- Raw return type: `Promise<Entry>`
- Source span: `packages/vibestack/src/cache.ts:1638-1658` (offsets `83455..85030`, hash `347bf146ac3a`)

</details>

### `use` (function)

- **Author intent (jsdoc):** Entries are deleted when unused for a while (see collectGarbage), so a hit says the entry is in use.
- **Inputs:** `memory: Memory`, `name: string`, `knownMtimeMs?: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Calls `memory.used.add(name)`.
2. Calls `sharedCache(name)?.used.add(name)`.
3. Stores as `file`: Calls `cacheFile(memory.root, name)`.
4. Stores as `check`: Calls `checking.getStore()`.
5. Stores as `seen`: Calls `touchedByMemory.get(memory)`.
6. **If** `!seen`:
   1. Mutates state: Stores `memory` → `seen = new Set()` in `touchedByMemory`.
7. **If** `check?.touched.has(file) || seen.has(file)`:
   1. Returns `false`.
8. Calls `check?.touched.add(file)`.
9. Calls `seen.add(file)`.
10. **Runs protected scope** with failure handling:
   1. Stores as `nowMs`: Calls `Date.now()`.
   2. Sets `mtimeMs` to `knownMtimeMs ?? fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs`.
   3. **If** `mtimeMs === undefined || nowMs - mtimeMs < USE_TOUCH_MS`:
      1. Returns `false`.
   4. Sets `now` to `new Date(nowMs)`.
   5. Calls `fs.utimesSync(file, now, now)`.
   6. Returns `true`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`cache.ts:L1661-L1681`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/cache.ts:1661-1681` (offsets `85199..85978`, hash `e9e56084dc39`)

</details>

### `projectedEntry` (function)

- **Inputs:** `memory: Memory`, `at: Entry`
- **Contract (declared/inferred):** Returns `Entry | undefined`

**Execution sequence:**
1. **If** `!memory.actionProjection || !isActionEntry(at.name)`:
   1. Returns `undefined`.
2. Stores as `raw`: Calls `at.name.slice(0, -primaryExtension.length)`.
3. Sets `name` to ``action-${sha("projection", raw, memory.actionProjection.version).slice(0, 24)}.jso…`.
4. Returns `{ ...at, name, file: cacheFile(memory.root, name) }`.

<details>
<summary>Details & Provenance (`cache.ts:L1682-L1687`, status: explained)</summary>

- Raw return type: `Entry | undefined`
- Source span: `packages/vibestack/src/cache.ts:1682-1687` (offsets `85979..86370`, hash `64f232706ba4`)

</details>

### `dirGzSet` (function)

- **Inputs:** `check: Check`, `dir: string`
- **Contract (declared/inferred):** Returns `Set<string>`

**Execution sequence:**
1. Stores as `set`: Calls `check.dirGzEntries.get(dir)`.
2. **If** `set`:
   1. Returns `set`.
3. Mutates state: set = new Set().
4. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const file of fs.readdirSync(dir)`:
      1. **If** `file.endsWith(".json.gz")`:
         1. Calls `set.add(file)`.
   **On failure** (`any exception`): handles via `undefined`.
5. Mutates state: Stores `dir` → `set` in `check.dirGzEntries`.
6. Returns `set`.

<details>
<summary>Details & Provenance (`cache.ts:L1688-L1697`, status: explained)</summary>

- Raw return type: `Set<string>`
- Source span: `packages/vibestack/src/cache.ts:1688-1697` (offsets `86371..86705`, hash `092f9bd6f6ed`)

</details>

### `recallWithMeta` (function)

- **Inputs:** `memory: Memory`, `raw: Entry`
- **Contract (declared/inferred):** Returns `{ value: T; stale: boolean; } | undefined`

**Execution sequence:**
1. Stores as `projected`: Calls `projectedEntry(memory, raw)`.
2. **If** `!projected`:
   1. Calls `memory.used.add(raw.name)`.
3. Stores as `check`: Calls `checking.getStore()`.
4. **If** `memory.fresh || !raw.reusable || check?.changed || check?.closed`:
   1. Returns `undefined`.
5. Sets `compact` to `projected && readReceiptWithMeta<T>(memory, projected)`.
6. **If** `compact !== undefined`:
   1. Returns `compact`.
7. Calls `memory.used.add(raw.name)`.
8. Returns result of: Calls `readReceiptWithMeta<T>(memory, raw)`.

<details>
<summary>Details & Provenance (`cache.ts:L1698-L1707`, status: explained)</summary>

- Raw return type: `{ value: T; stale: boolean; } | undefined`
- Source span: `packages/vibestack/src/cache.ts:1698-1707` (offsets `86706..87221`, hash `89460325a9a7`)

</details>

### `recall` (exported function)

- **Author intent (jsdoc):** What an entry holds, or undefined. An entry that cannot be read, cut short by a kill or a full disk, is deleted and is a miss.
- **Inputs:** `memory: Memory`, `raw: Entry`
- **Contract (declared/inferred):** Returns `T | undefined`

**Execution sequence:**
1. Returns `recallWithMeta<T>(memory, raw)?.value`.

<details>
<summary>Details & Provenance (`cache.ts:L1709-L1711`, status: explained)</summary>

- Raw return type: `T | undefined`
- Source span: `packages/vibestack/src/cache.ts:1709-1711` (offsets `87356..87476`, hash `c5dca2ac9414`)

</details>

### `resolveSharedCas` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `SharedCasInfo`

**Execution sequence:**
1. Stores as `scope`: Calls `checking.getStore()`.
2. **If** `scope?.sharedCas.has(root)`:
   1. Returns result of: Calls `scope.sharedCas.get(root)`.
3. Sets `resolved` to `null`.
4. **Runs protected scope** with failure handling:
   1. Stores as `dir`: Calls `fs.realpathSync(path.resolve(root))`.
   2. Sets `start` to `dir`.
   3. **Loops (for)** over `; ; `:
      1. Stores as `dotgit`: Calls `path.join(dir, ".git")`.
      2. Stores as `stat`: Calls `fs.lstatSync(dotgit, { throwIfNoEntry: false })`.
      3. **If** `stat`:
         1. Sets `commonDir` to `undefined`.
         2. **If** `stat.isDirectory()`:
            1. Mutates state: commonDir = dotgit.
            **Otherwise:**
               1. **If** `stat.isFile()`:
                  1. Stores as `line`: Calls `/^gitdir:\s*(.+)$/m.exec(fs.readFileSync(dotgit, "utf8"))?.[1]?.trim()`.
                  2. **If** `line`:
                     1. Stores as `gitDir`: Calls `path.resolve(dir, line)`.
                     2. Stores as `commonFile`: Calls `path.join(gitDir, "commondir")`.
                     3. Mutates state: commonDir = fs.existsSync(commonFile) ? path.resolve(gitDir, fs.readFil….
         3. **If** `commonDir && fs.statSync(commonDir, { throwIfNoEntry: false })?.isDirectory()`:
            1. Stores as `casDir`: Calls `path.join(commonDir, "vibestack-spec-cache")`.
            2. Sets `fallbackMainCache` to `undefined`.
            3. **If** `path.basename(commonDir) === ".git"`:
               1. Stores as `rawMainRoot`: Calls `path.dirname(commonDir)`.
               2. Stores as `mainRoot`: Calls `(() => { try { return fs.realpathSync(rawMainRoot); } catch { return rawMainRoot; } })()`.
               3. **If** `mainRoot !== dir`:
                  1. Stores as `relPkg`: Calls `path.relative(dir, start)`.
                  2. Stores as `localDir`: Calls `localCache(root)`.
                  3. Stores as `relCache`: Calls `path.relative(path.resolve(root), localDir)`.
                  4. **If** `!relCache.startsWith("..") && !path.isAbsolute(relCache)`:
                     1. Mutates state: fallbackMainCache = path.join(mainRoot, relPkg, relCache).
            4. Mutates state: resolved = { casDir, fallbackMainCache }.
         4. **[Opaque expression]** `break;` (`cache.ts:L1754`).
      4. Stores as `parent`: Calls `path.dirname(dir)`.
      5. **If** `parent === dir`:
         1. **[Opaque expression]** `break;` (`cache.ts:L1757`).
      6. Mutates state: dir = parent.
   **On failure** (`any exception`): handles via `undefined`.
5. Mutates state: Stores `root` → `resolved` in `scope?.sharedCas`.
6. Returns `resolved`.

<details>
<summary>Details & Provenance (`cache.ts:L1713-L1763`, status: explained)</summary>

- Raw return type: `SharedCasInfo`
- Source span: `packages/vibestack/src/cache.ts:1713-1763` (offsets `87478..89603`, hash `dc978d4141e4`)

</details>

### `linkOrCloneFile` (function)

- **Inputs:** `source: string`, `dest: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `dir`: Calls `path.dirname(dest)`.
2. Sets `tmp` to ``${dest}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.seed``.
3. **Runs protected scope** with failure handling:
   1. Calls `fs.mkdirSync(dir, { recursive: true })`.
   2. **Runs protected scope** with failure handling:
      1. Calls `fs.linkSync(source, tmp)`.
      **On failure** (`any exception`):
         1. Calls `fs.copyFileSync(source, tmp, fs.constants.COPYFILE_FICLONE)`.
   3. Calls `fs.renameSync(tmp, dest)`.
   4. Returns `true`.
   **On failure** (`any exception`):
      1. Returns `false`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(tmp, { force: true })`.

<details>
<summary>Details & Provenance (`cache.ts:L1765-L1782`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/cache.ts:1765-1782` (offsets `89605..90106`, hash `baa3f8788da3`)

</details>

### `writeCacheReceipt` (function)

- **Inputs:** `root: string`, `file: string`, `bytes: Buffer`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `writeWhole(file, bytes)`.
2. Stores as `name`: Calls `path.basename(file)`.
3. **If** `!ENTRY.test(name) || path.dirname(file) !== localCache(root)`:
   1. Returns `void`.
4. Stores as `shared`: Calls `resolveSharedCas(root)`.
5. **If** `!shared`:
   1. Returns `void`.
6. Stores as `target`: Calls `path.join(shared.casDir, name)`.
7. Stores as `casTmp`: Calls `path.join(shared.casDir, `.tmp-${process.pid}-${Math.random().toString(36).slice(2, 8)}…`.
8. **Runs protected scope** with failure handling:
   1. Calls `fs.mkdirSync(shared.casDir, { recursive: true })`.
   2. **Runs protected scope** with failure handling:
      1. Calls `fs.linkSync(file, casTmp)`.
      **On failure** (`any exception`):
         1. Calls `fs.copyFileSync(file, casTmp, fs.constants.COPYFILE_FICLONE)`.
   3. Calls `fs.renameSync(casTmp, target)`.
   **On failure** (`any exception`): handles via `undefined`.
   **Always afterwards (finally):**
      1. Calls `fs.rmSync(casTmp, { force: true })`.

<details>
<summary>Details & Provenance (`cache.ts:L1784-L1803`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/cache.ts:1784-1803` (offsets `90108..90867`, hash `64d5c62bfbf0`)

</details>

### `parseReceipt` (function)

- **Inputs:** `bytes: Buffer`, `decompress: (input: Buffer) => Buffer`
- **Contract (declared/inferred):** Returns `T`

**Execution sequence:**
1. Stores as `text`: Calls `decompress(bytes).toString("utf8")`.
2. Stores as `held`: Calls `text.indexOf("\n")`.
3. **If** `held < 0`:
   1. **Throws** `new Error("an entry without its key")`.
4. Returns result of: Calls `JSON.parse(text.slice(held + 1))`.

<details>
<summary>Details & Provenance (`cache.ts:L1805-L1810`, status: explained)</summary>

- Raw return type: `T`
- Source span: `packages/vibestack/src/cache.ts:1805-1810` (offsets `90869..91149`, hash `a1f65af1e2c1`)

</details>

### `readReceiptWithMeta` (function)

- **Inputs:** `memory: Memory`, `{ name, file }: Entry`
- **Contract (declared/inferred):** Returns `{ value: T; stale: boolean; } | undefined`

**Execution sequence:**
1. Stores as `check`: Calls `checking.getStore()`.
2. Stores as `fileBase`: Calls `file.slice(0, -primaryExtension.length)`.
3. Stores as `nameBase`: Calls `name.slice(0, -primaryExtension.length)`.
4. Stores as `dir`: Calls `path.dirname(file)`.
5. Sets `isLocal` to `dir === localCache(memory.root)`.
6. Sets `expired` to `Date.now() - 30 * 24 * 60 * 60 * 1000`.
7. **Loops (for-of)** over `const [extension, decompress] of formats`:
   1. Sets `actual` to ``${nameBase}.${extension}``.
   2. Sets `stored` to ``${fileBase}.${extension}``.
   3. **If** `extension === "gz" && check && !dirGzSet(check, dir).has(actual)`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L1822`).
   4. Sets `bytes` to `undefined`.
   5. Sets `mtimeMs` to `undefined`.
   6. Sets `value` to `undefined`.
   7. Sets `pending` to `check?.pending.get(stored) ?? check?.pendingDafny.get(stored)`.
   8. **If** `pending`:
      1. Mutates state: bytes = pending.bytes.
      2. Mutates state: mtimeMs = Date.now().
      **Otherwise:**
         1. Sets `fd` to `undefined`.
         2. **Runs protected scope** with failure handling:
            1. Mutates state: fd = fs.openSync(stored, "r").
            2. Mutates state: mtimeMs = fs.fstatSync(fd).mtimeMs.
            3. Mutates state: bytes = fs.readFileSync(fd).
            **On failure** (`any exception`):
               1. Mutates state: bytes = undefined.
            **Always afterwards (finally):**
               1. **If** `fd !== undefined`:
                  1. **Runs protected scope** with failure handling:
                     1. Calls `fs.closeSync(fd)`.
                     **On failure** (`any exception`): handles via `undefined`.
         3. **If** `bytes === undefined && extension === "zst" && isLocal && !sharedCache(name)`:
            1. Stores as `shared`: Calls `resolveSharedCas(memory.root)`.
            2. Sets `casFile` to `shared ? path.join(shared.casDir, actual) : undefined`.
            3. Sets `sources` to `shared ? [casFile!, ...(shared.fallbackMainCache ? [path.join(shared.fallbackMainCa…`.
            4. **Loops (for-of)** over `const source of sources`:
               1. Sets `srcFd` to `undefined`.
               2. Sets `srcBytes` to `undefined`.
               3. Sets `srcMtimeMs` to `undefined`.
               4. **Runs protected scope** with failure handling:
                  1. Mutates state: srcFd = fs.openSync(source, "r").
                  2. Stores as `stat`: Calls `fs.fstatSync(srcFd)`.
                  3. **If** `!stat.isFile() || stat.mtimeMs < expired`:
                     1. **[Opaque expression]** `continue;` (`cache.ts:L1854`).
                  4. Mutates state: srcMtimeMs = stat.mtimeMs.
                  5. Mutates state: srcBytes = fs.readFileSync(srcFd).
                  **On failure** (`any exception`):
                     1. **[Opaque expression]** `continue;` (`cache.ts:L1858`).
                  **Always afterwards (finally):**
                     1. **If** `srcFd !== undefined`:
                        1. **Runs protected scope** with failure handling:
                           1. Calls `fs.closeSync(srcFd)`.
                           **On failure** (`any exception`): handles via `undefined`.
               5. **Runs protected scope** with failure handling:
                  1. Mutates state: value = parseReceipt<T>(srcBytes, decompress).
                  **On failure** (`any exception`):
                     1. **If** `source === casFile`:
                        1. Calls `fs.rmSync(source, { force: true })`.
                     2. **[Opaque expression]** `continue;` (`cache.ts:L1866`).
               6. Mutates state: bytes = srcBytes.
               7. Mutates state: mtimeMs = srcMtimeMs.
               8. **If** `linkOrCloneFile(source, stored) && casFile && source !== casFile`:
                  1. Calls `linkOrCloneFile(stored, casFile)`.
               9. **[Opaque expression]** `break;` (`cache.ts:L1873`).
         4. **If** `bytes === undefined`:
            1. **[Opaque expression]** `continue;` (`cache.ts:L1876`).
   9. **If** `value === undefined`:
      1. **Runs protected scope** with failure handling:
         1. Mutates state: value = parseReceipt<T>(bytes, decompress).
         **On failure** (`any exception`):
            1. Calls `fs.rmSync(stored, { force: true })`.
            2. **If** `extension === "gz" && check`:
               1. Mutates state: Removes `actual` from `dirGzSet(check, dir)`.
            3. **[Opaque expression]** `continue;` (`cache.ts:L1884`).
   10. Stores as `stale`: Calls `use(memory, actual, mtimeMs)`. *(callee intent: Entries are deleted when unused for a while (see collectGarbage), so a hit says the entry is in use.)*
   11. Calls `memory.captureReceipt?.({ name: actual, bytes })`.
   12. Returns `{ value, stale }`.
8. Returns `undefined`.

<details>
<summary>Details & Provenance (`cache.ts:L1812-L1892`, status: explained)</summary>

- Raw return type: `{ value: T; stale: boolean; } | undefined`
- Source span: `packages/vibestack/src/cache.ts:1812-1892` (offsets `91151..94236`, hash `b750a9cc1b46`)

</details>

### `store` (exported function)

- **Author intent (jsdoc):** Remember `value` under an entry, unless this process cannot say which tools computed it: then the next check computes it again.
- **Inputs:** `memory: Memory`, `raw: Entry`, `value: unknown`, `source?: { program: Program; began: number } | "dafny"`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `{ evaluator, reusable }` to `raw`.
2. Stores as `projected`: Calls `projectedEntry(memory, raw)`.
3. **If** `!projected`:
   1. Calls `memory.used.add(raw.name)`.
4. Stores as `check`: Calls `checking.getStore()`.
5. **If** `isUnsure() || check?.changed || check?.closed || !reusable`:
   1. Returns `void`.
6. **If** `evaluator`:
   1. **If** `check`:
      1. Calls `check.verify.add(evaluator)`.
      **Otherwise:**
         1. **If** `!evaluator.unchanged()`:
            1. Returns `void`.
7. Sets `action` to `source === "dafny" ? undefined : source`.
8. **If** `action`:
   1. **If** `!check`:
      1. **If** `!action.program.unchanged()`:
         1. Returns `void`.
      2. **If** `!verifyIsolatedProgram(action.program)`:
         1. Returns `void`.
      **Otherwise:**
         1. **If** `!check.isolatedVerified.has(action.program)`:
            1. **If** `!verifyIsolatedProgram(action.program)`:
               1. Mutates state: check.changed = true.
               2. Calls `resetPending(check)`.
               3. **Throws** `new InstallationChanged()`.
9. Sets `compact` to `projected && memory.actionProjection?.encode(value)`.
10. Sets `{ name, file }` to `projected && compact !== undefined ? projected : raw`.
11. Stores as `bytes`: Calls `zstdFast(`${JSON.stringify({ ...raw.why, at: new Date().toISOString() } satisfies Why)}…`.
12. Calls `memory.used.add(name)`.
13. Mutates state: memory.wrote = true.
14. Calls `sharedCache(name)?.used.add(name)`.
15. **If** `check && (source === "dafny" || /^(?:prove|tests|traces|explore)-/.test(raw.nam…`:
   1. **If** `/^(?:tests|traces|explore)-/.test(raw.name)`:
      1. Mutates state: check.dafnyNeedsAll = true.
   2. Mutates state: check.dafnyBytes += bytes.length - (check.pendingDafny.get(file)?.bytes.length ….
   3. Mutates state: Stores `file` → `{ root: memory.root, bytes }` in `check.pendingDafny`.
   4. **If** `pendingLimit(check)`:
      1. Calls `publishDafny(check, false)`.
   5. Calls `memory.captureReceipt?.({ name, bytes })`.
   6. Returns `void`.
16. **If** `action`:
   1. Calls `check?.verify.add(action.program)`.
   **Otherwise:**
      1. **If** `check && raw.name.startsWith("simulate-")`:
         1. Stores as `quint`: Calls `check.programs.get(`quint\0${path.resolve(memory.root)}`)`.
         2. **If** `quint?.id`:
            1. Calls `check.verify.add(quint)`.
17. **If** `!check?.verify.size`:
   1. Calls `writeCacheReceipt(memory.root, file, bytes)`.
   **Otherwise:**
      1. Mutates state: check.bytes += bytes.length - (check.pending.get(file)?.bytes.length ?? 0).
      2. Mutates state: Stores `file` → `{ root: memory.root, bytes }` in `check.pending`.
      3. Stores as `now`: Calls `performance.now()`.
      4. **If** `!action || pendingLimit(check) || now - check.lastPublished >= PUBLISH_INTERVAL…`:
         1. Calls `publishChecked(check)`.
18. Calls `memory.captureReceipt?.({ name, bytes })`.

<details>
<summary>Details & Provenance (`cache.ts:L1894-L1949`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/cache.ts:1894-1949` (offsets `94372..96916`, hash `868d09d1da37`)

</details>

### `remembered` (exported function)

- **Author intent (jsdoc):** `produce()`, or what it returned the last time for the same key, if that was worth keeping. This is what keeps a check, and an accept, proportional to what changed; only a nightly check reads none of it. Every entry read or written is recorded as used, so that a full check keeps its results while pruning older branches and profiles. A result also names the entries its producer used, the runs of tools beneath it, and a hit keeps those in use too: a change to these tools asks for the result again, and finds the runs still there. Work delayed by a queue reads the same entry once more on admission.
- **Inputs:** `memory: Memory`, `at: Entry | Promise<Entry>`, `produce: (memory: Memory) => T | Promise<T>`, `keep: (result: T) => boolean`, `schedule?: (work: (waited: boolean) => Promise<T>) => Prom…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<T>`

**Execution sequence:**
1. Sets `e` to `at`.
2. Stores as `hit`: Calls `recallWithMeta<{ result: T; used: string[] }>(memory, e)`.
3. **If** `hit !== undefined`:
   1. **If** `hit.stale`:
      1. **Loops (for-of)** over `const name of hit.value.used`:
         1. Calls `use(memory, name)`. *(callee intent: Entries are deleted when unused for a while (see collectGarbage), so a hit says the entry is in use.)*
      **Otherwise:**
         1. **Loops (for-of)** over `const name of hit.value.used`:
            1. Calls `memory.used.add(name)`.
            2. Calls `sharedCache(name)?.used.add(name)`.
   2. Returns `hit.value.result`.
4. Sets `compute` to `async () => { const own: Memory = { ...memory, used: new Set(), wrote: false }; con…`.
5. Returns `schedule ? schedule((waited) => waited ? remembered(memory, e, produce, keep) : compute()…`.

<details>
<summary>Details & Provenance (`cache.ts:L1959-L1983`, status: explained)</summary>

- Raw return type: `Promise<T>`
- Source span: `packages/vibestack/src/cache.ts:1959-1983` (offsets `97546..98610`, hash `9ceed8f70601`)

</details>

### `isActionEntry` (exported function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `name.startsWith("action-") && ENTRY.test(name)`.

<details>
<summary>Details & Provenance (`cache.ts:L1986`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/cache.ts:1986-1986` (offsets `98752..98846`, hash `004aea31e4b1`)

</details>

### `openCache` (exported function)

- **Author intent (jsdoc):** The cache directory of a project, made if it is not there. Cross-worktree sharing happens read-through via `<git-common-dir>/vibestack-spec-cache/` on miss, avoiding eager cloning and `git` subprocess forks.
- **Inputs:** `root: string`, `cache: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Calls `fs.mkdirSync(cache, { recursive: true })`.
2. Returns `cache`.

<details>
<summary>Details & Provenance (`cache.ts:L1992-L1995`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/cache.ts:1992-1995` (offsets `99070..99211`, hash `4ccdb11a9506`)

</details>

### `leaves` (function)

- **Inputs:** `parts: Record<string, string>`
- **Contract (declared/inferred):** Returns `Map<string, string>`

**Execution sequence:**
1. Sets `found` to `new Map<string, string>()`.
2. Sets `walk` to `(at: string, value: unknown) => { if (value !== null && typeof value === "object") …`.
3. **Loops (for-of)** over `const [name, part] of Object.entries(parts)`:
   1. Sets `value` to `part`.
   2. **If** `/^[[{]/.test(part)`:
      1. **Runs protected scope** with failure handling:
         1. Mutates state: value = JSON.parse(part).
         **On failure** (`any exception`): handles via `undefined`.
   3. Calls `walk(name, value)`.
4. Returns `found`.

<details>
<summary>Details & Provenance (`cache.ts:L2003-L2015`, status: explained)</summary>

- Raw return type: `Map<string, string>`
- Source span: `packages/vibestack/src/cache.ts:2003-2015` (offsets `99686..100325`, hash `44f7c75b9282`)

</details>

### `isWhy` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && "stage" in value && STAGES.some((stage) =>…`.

<details>
<summary>Details & Provenance (`cache.ts:L2017-L2020`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/cache.ts:2017-2020` (offsets `100327..100753`, hash `9911ee954bf7`)

</details>

### `keyedEntries` (function)

- **Author intent (jsdoc):** How each entry in the project's cache was keyed: its first line, or nothing for an entry that cannot be read.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `{ name: string; why: Why; }[]`

**Execution sequence:**
1. Stores as `directory`: Calls `cacheDirectory(root)`.
2. **If** `!fs.existsSync(directory)`:
   1. Returns `[]`.
3. Returns result of: Calls `fs.readdirSync(directory).filter((name) => ENTRY.test(name)).sort().flatMap((name) => {…`.

<details>
<summary>Details & Provenance (`cache.ts:L2023-L2036`, status: explained)</summary>

- Raw return type: `{ name: string; why: Why; }[]`
- Source span: `packages/vibestack/src/cache.ts:2023-2036` (offsets `100872..101486`, hash `a81ae5b22344`)

</details>

### `explainMisses` (exported function)

- **Author intent (jsdoc):** Why the cache missed: for each entry written for a subject that already had one, the parts of its key that differ from the nearest earlier entry for that subject, and how often each part differed. A subject whose spec changed shows its input; one whose tools or verifier changed shows that part, down to the value inside it.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `{ entries: number; misses: Miss[]; parts: Record<string, number>; }`

**Execution sequence:**
1. Stores as `keyed`: Calls `keyedEntries(root)`. *(callee intent: How each entry in the project's cache was keyed: its first line, or nothing for an entry that cannot be read.)*
2. Sets `subjects` to `new Map<string, typeof keyed>()`.
3. **Loops (for-of)** over `const e of keyed`:
   1. Sets `subject` to ``${e.why.stage}\0${e.why.subject}``.
   2. Stores as `group`: Calls `subjects.get(subject)`.
   3. **If** `group`:
      1. Calls `group.push(e)`.
      **Otherwise:**
         1. Mutates state: Stores `subject` → `[e]` in `subjects`.
4. Sets `misses` to `[]`.
5. **Loops (for-of)** over `const group of subjects.values()`:
   1. **If** `group.length < 2`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L2054`).
   2. Stores as `sorted`: Calls `group.sort((a, b) => a.why.at.localeCompare(b.why.at) || a.name.localeCompare(b.name))`.
   3. Sets `window` to `sorted.length > 32 ? sorted.slice(-32) : sorted`.
   4. Stores as `ordered`: Calls `window.map((e) => ({ ...e, leaves: leaves(e.why.parts) }))`.
   5. **Loops (for)** over `let i = 1; i < ordered.length; i++`:
      1. Sets `later` to `ordered[i]`.
      2. Sets `bestEarlier` to `ordered[0]`.
      3. Sets `bestChanged` to `undefined`.
      4. **Loops (for)** over `let j = 0; j < i; j++`:
         1. Sets `earlier` to `ordered[j]`.
         2. Sets `changed` to `[]`.
         3. Sets `exceeded` to `false`.
         4. Sets `limit` to `bestChanged?.length ?? Infinity`.
         5. **Loops (for-of)** over `const [part, before] of earlier.leaves`:
            1. Stores as `after`: Calls `later.leaves.get(part)`.
            2. **If** `before !== after`:
               1. Calls `changed.push({ part, before, after })`.
               2. **If** `changed.length >= limit`:
                  1. Mutates state: exceeded = true.
                  2. **[Opaque expression]** `break;` (`cache.ts:L2071`).
         6. **If** `!exceeded`:
            1. **Loops (for-of)** over `const [part, after] of later.leaves`:
               1. **If** `!earlier.leaves.has(part)`:
                  1. Calls `changed.push({ part, before: undefined, after })`.
                  2. **If** `changed.length >= limit`:
                     1. Mutates state: exceeded = true.
                     2. **[Opaque expression]** `break;` (`cache.ts:L2078`).
         7. **If** `!exceeded && changed.length < limit`:
            1. Mutates state: bestEarlier = earlier.
            2. Mutates state: bestChanged = changed.
            3. **If** `changed.length === 0`:
               1. **[Opaque expression]** `break;` (`cache.ts:L2085`).
      5. Calls `misses.push({ stage: later.why.stage, subject: later.why.subject, at: later.why.at, was…`.
6. Sets `parts` to `{}`.
7. **Loops (for-of)** over `const { changed } of misses`:
   1. **Loops (for-of)** over `const { part } of changed`:
      1. Mutates state: parts[part] = (parts[part] ?? 0) + 1.
8. Returns `{ entries: keyed.length, misses: misses.sort((a, b) => a.at.localeCompare(b.at)), parts }`.

<details>
<summary>Details & Provenance (`cache.ts:L2043-L2094`, status: explained)</summary>

- Raw return type: `{ entries: number; misses: Miss[]; parts: Record<string, number>; }`
- Source span: `packages/vibestack/src/cache.ts:2043-2094` (offsets `101830..104121`, hash `57d39025790b`)

</details>

### `pruneSharedCas` (function)

- **Inputs:** `root: string`, `inUse: ReadonlySet<string>`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `shared`: Calls `resolveSharedCas(root)`.
2. **If** `!shared || !fs.existsSync(shared.casDir)`:
   1. Returns `void`.
3. Stores as `stampFile`: Calls `path.join(shared.casDir, ".pruned")`.
4. Stores as `stampStat`: Calls `fs.lstatSync(stampFile, { throwIfNoEntry: false })`.
5. **If** `stampStat && Date.now() - stampStat.mtimeMs < SHARED_CAS_PRUNE_INTERVAL_MS`:
   1. Returns `void`.
6. Stores as `release`: Calls `tryLock(path.join(shared.casDir, "lock"))`.
7. **If** `typeof release === "number"`:
   1. Returns `void`.
8. **Ensures cleanup afterwards** around:
   1. Calls `pruneCache(shared.casDir, inUse, (name) => ENTRY.test(name), undefined, true, SHARED_CA…`.
   2. **Runs protected scope** with failure handling:
      1. Calls `fs.writeFileSync(stampFile, "")`.
      **On failure** (`any exception`): handles via `undefined`.
   **Always afterwards (finally):**
      1. Calls `release()`.

<details>
<summary>Details & Provenance (`cache.ts:L2100-L2114`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/cache.ts:2100-2114` (offsets `104225..104933`, hash `e199c55a65e5`)

</details>

### `pruneProofShared` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `dir`: Calls `path.join(root, "gen", "proof", ".shared")`.
2. **If** `!fs.existsSync(dir)`:
   1. Returns `void`.
3. Stores as `now`: Calls `Date.now()`.
4. Sets `expired` to `now - 30 * 24 * 60 * 60 * 1000`.
5. Sets `recentGrace` to `now - VIEW_RECENT_GRACE_MS`.
6. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const name of fs.readdirSync(dir)`:
      1. Stores as `file`: Calls `path.join(dir, name)`.
      2. Stores as `stat`: Calls `fs.lstatSync(file, { throwIfNoEntry: false })`.
      3. **If** `!stat`:
         1. **[Opaque expression]** `continue;` (`cache.ts:L2126`).
      4. Sets `isTmp` to `name.endsWith(".tmp") || name.startsWith(".tmp-")`.
      5. **If** `isTmp ? stat.mtimeMs < recentGrace : stat.mtimeMs < expired`:
         1. Calls `fs.rmSync(file, { recursive: true, force: true })`.
   **On failure** (`any exception`): handles via `undefined`.

<details>
<summary>Details & Provenance (`cache.ts:L2116-L2133`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/cache.ts:2116-2133` (offsets `104935..105639`, hash `bcf781502477`)

</details>

### `collectGarbage` (exported function)

- **Author intent (jsdoc):** Keep recent branches and profiles for a month, within the larger of 256 MiB and three times what this check uses; never evict this check's entries.
- **Inputs:** `memory: Memory`, `conservative: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `pruneCache(localCache(memory.root), memory.used, undefined, undefined, conservative)`.
2. Calls `pruneSharedCas(memory.root, memory.used)`.
3. Calls `pruneProofShared(memory.root)`.

<details>
<summary>Details & Provenance (`cache.ts:L2136-L2140`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/cache.ts:2136-2140` (offsets `105796..106033`, hash `6e03706d519f`)

</details>

### `isTransientCacheTemp` (function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `name.endsWith(".tmp") || name.endsWith(".seed") || name.startsWith(".tmp-")`.

<details>
<summary>Details & Provenance (`cache.ts:L2142`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/cache.ts:2142-2142` (offsets `106035..106158`, hash `7836a8145561`)

</details>

### `pruneCache` (function)

- **Inputs:** `directory: string`, `inUse: ReadonlySet<string>`, `owns?: (name: string) => boolean`, `maxEntries?: number`, `conservative: boolean`, `baseBudget: number`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!fs.existsSync(directory)`:
   1. Returns `void`.
2. Stores as `now`: Calls `Date.now()`.
3. Sets `expired` to `now - 30 * 24 * 60 * 60 * 1000`.
4. Sets `recentGrace` to `now - VIEW_RECENT_GRACE_MS`.
5. Sets `retained` to `[]`.
6. **Loops (for-of)** over `const name of fs.readdirSync(directory)`:
   1. **If** `name === "lock" || name === "gen-manifest.json" || name === "check-manifest.jso…`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L2151`).
   2. Stores as `transient`: Calls `isTransientCacheTemp(name)`.
   3. **If** `!transient && owns && !owns(name)`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L2153`).
   4. Stores as `file`: Calls `path.join(directory, name)`.
   5. Stores as `stat`: Calls `fs.lstatSync(file, { throwIfNoEntry: false })`.
   6. **If** `!stat`:
      1. **[Opaque expression]** `continue;` (`cache.ts:L2156`).
   7. **If** `transient`:
      1. **If** `stat.mtimeMs < recentGrace`:
         1. Calls `fs.rmSync(file, { recursive: true, force: true })`.
      2. **[Opaque expression]** `continue;` (`cache.ts:L2159`).
   8. Stores as `used`: Calls `inUse.has(name)`.
   9. **If** `!used && ((!owns && !ENTRY.test(name)) || !stat.isFile() || stat.mtimeMs < expi…`:
      1. Calls `fs.rmSync(file, { recursive: true, force: true })`.
      **Otherwise:**
         1. Calls `retained.push({ file, size: stat.size, touched: stat.mtimeMs, used })`.
7. Stores as `bytes`: Calls `retained.reduce((total, entry) => total + entry.size, 0)`.
8. Sets `count` to `retained.length`.
9. Stores as `budget`: Calls `Math.max(baseBudget, 3 * retained.reduce((total, entry) => total + (entry.used ? entry.…`.
10. **Loops (for-of)** over `const entry of retained.filter((entry) => !entry.used).sort((a, …`:
   1. **If** `conservative && entry.touched >= recentGrace`:
      1. **[Opaque expression]** `break;` (`cache.ts:L2170`).
   2. Sets `overBytes` to `bytes > budget`.
   3. Sets `overCount` to `maxEntries !== undefined && count > maxEntries && entry.touched < recentGrace`.
   4. **If** `!overBytes && !overCount`:
      1. **[Opaque expression]** `break;` (`cache.ts:L2173`).
   5. Calls `fs.rmSync(entry.file, { force: true })`.
   6. Mutates state: bytes -= entry.size.
   7. Mutates state: Decrements `count`.

<details>
<summary>Details & Provenance (`cache.ts:L2144-L2178`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/cache.ts:2144-2178` (offsets `106160..108086`, hash `af90574fe36e`)

</details>
