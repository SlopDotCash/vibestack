# Module Specification: `util.ts`

- **Source:** `packages/vibestack/src/util.ts` (TypeScript, rev `efc8f3cb381f`)
- **Coverage:** 143 explained · 2 partial · 0 opaque (145 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `Stamped` | `stamp: string \| undefined`, `sha: string`, `genImport?: boolean`, `externalGen: readonly string[]`, `hasContract?: boolean`, `mayRunTools?: boolean`, `shelled?: string[]`, `rustInputs?: unknown`, `cargoInputs?: unknown` — *Intent: What a file is known to be while its stamp holds: its digest and lightweight boolean flags.* | `util.ts:L106` |
| export interface | `WatchedPath` | `path: string`, `shallow: boolean` | `util.ts:L335-L338` |
| export interface | `ConfiguredSnapshot` | `files: string[]`, `safeSkip: boolean`, `watched: WatchedPath[]` | `util.ts:L340-L344` |
| export interface | `SrcFile` | `file: string`, `code: string`, `ts: boolean`, `python?: PythonContract` — *Intent: A file with `//@` under a `src/` the check reads; `file` is its path from the root (`src/x.ts`, `apps/app/src/x.ts`).* | `util.ts:L627` |
| export type | `Reported` | [ok: boolean, stage: S, summary: string, detail?: string, where?: string] — *Intent: One result as `report` in spec.ts takes it.* | `util.ts:L662` |
| export type | `Remember` | <T>(fingerprint: string, run: () => Promise<T>, keep: (result: T) => boolean) => Promise<T> — *Intent: `run()`, or what it returned the last time for the same fingerprint, if `keep` kept it then (cache.ts).* | `util.ts:L702` |
| export type | `Inputs` | "tests" \| "types" \| "driver" — *Intent: What a fingerprint covers: what a package's tests read, or what its typecheck may read, its scripts and JSON but the traces and counterexamples. What its page reads is explore.ts's `pageInputs`.* | `util.ts:L708` |
| interface | `ParsedPnpmLock` | `sha: string`, `headerDigest: string`, `importers: Map<string, { block: string; deps: [string, string][] }>`, `packages: Map<string, string>`, `snapshots: Map<string, { block: string; deps: [string, string][] }>`, `sliceDigests: Map<string, string>` | `util.ts:L710-L717` |
| class | `ActiveCitationRegExp` | extends RegExp | `util.ts:L1338-L1345` |
| export interface | `Citation` | `at: string`, `spec: string`, `heading: string`, `literalHeading?: string` — *Intent: A citation of `heading` in `spec`; `at` is `file:line`, a path from the checking root.* | `util.ts:L1350` |
| type | `CitationRange` | [from: number, to: number, title?: boolean] | `util.ts:L1354` |
| interface | `Names` | `stems: string[]`, `prefixes: string[]` — *Intent: The names a file writes: each word's `stem`, and what precedes the first wildcard of a word that has one before it.* | `util.ts:L1621` |
| interface | `Token` | `text: string`, `pos: number`, `start: number`, `depth: number`, `fresh: boolean` — *Intent: A token of a script, and how many brackets it sits in.* | `util.ts:L1706` |
| interface | `RustTestSpan` | `name: string`, `startLine: number`, `attrLine: number`, `endLine: number`, `inactive?: boolean` | `util.ts:L1991-L1997` |

## Behaviors

### `quoteCommandBin` (exported function)

- **Author intent (jsdoc):** Quote an executable path for a shell command on the current platform; undefined on Windows when it holds shell metacharacters.
- **Inputs:** `binPath: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `process.platform === "win32"`:
   1. **If** `/["%&^]/.test(binPath)`:
      1. Returns `undefined`.
   2. Returns `/\s/.test(binPath) ? `"${binPath}"` : binPath`.
2. Returns result of: Calls `shellQuote(binPath)`.

<details>
<summary>Details & Provenance (`util.ts:L25-L31`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/util.ts:25-31` (offsets `1632..1884`, hash `2315e6bcd930`)

</details>

### `tsApi` (exported function)

- **Author intent (jsdoc):** Load TypeScript lazily so commands that never touch it skip its startup cost.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `tsModule`:
   1. Returns `tsModule`.
2. **If** `typeof require === "function"`:
   1. **Runs protected scope** with failure handling:
      1. Returns `tsModule = require("typescript") as typeof TS`.
      **On failure** (`error (error)`):
         1. **If** `!isRecord(error) || error.code !== "MODULE_NOT_FOUND"`:
            1. **Throws** `error`.
3. Stores as `fromHere`: Calls `createRequire(import.meta.url)`.
4. Returns `tsModule = fromHere("typescript") as typeof TS`.

<details>
<summary>Details & Provenance (`util.ts:L35-L47`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/util.ts:35-47` (offsets `2008..2564`, hash `29fb76a2b698`)

</details>

### `digest` (exported function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `createHash("sha256").update(text).digest("hex")`.

<details>
<summary>Details & Provenance (`util.ts:L49`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/util.ts:49-49` (offsets `2566..2654`, hash `c917b88f34cf`)

</details>

### `sha` (exported function)

- **Author intent (jsdoc):** A hash of several texts, in which no two lists of texts give the same input.
- **Inputs:** `parts: string[]`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `digest(JSON.stringify(parts))`.

<details>
<summary>Details & Provenance (`util.ts:L51`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/util.ts:51-51` (offsets `2739..2812`, hash `e224c134a49a`)

</details>

### `short` (exported function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `digest(text).slice(0, 12)`.

<details>
<summary>Details & Provenance (`util.ts:L52`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/util.ts:52-52` (offsets `2813..2878`, hash `a1519317a7b6`)

</details>

### `indent` (exported function)

- **Inputs:** `s: string`, `by: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `s.split("\n").map((l) => " ".repeat(by) + l).join("\n")`.

<details>
<summary>Details & Provenance (`util.ts:L53`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/util.ts:53-53` (offsets `2879..2980`, hash `86f6ab1dd7dc`)

</details>

### `allDone` (exported function)

- **Author intent (jsdoc):** What each promise gives, once every one has finished: a failure is thrown only then, so that nothing is left running.
- **Inputs:** `promises: T`
- **Contract (declared/inferred):** Returns `Promise<{ -readonly [I in keyof T]: Awaited<T[I]>; }>`

*No executable body statements.*

<details>
<summary>Details & Provenance (`util.ts:L55`, status: partial)</summary>

- Raw return type: `Promise<{ -readonly [I in keyof T]: Awaited<T[I]>; }>`
- Source span: `packages/vibestack/src/util.ts:55-55` (offsets `3106..3233`, hash `02474c402fcb`)

</details>

### `allDone` (exported function)

- **Inputs:** `promises: readonly unknown[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<unknown[]>`

**Execution sequence:**
1. Stores as `settled`: **Runs all concurrently and collects every Exit (infallible)**: `promises`
2. Returns result of: Calls `settled.map((r) => { if (r.status === "rejected") throw r.reason; return r.value; })`.

<details>
<summary>Details & Provenance (`util.ts:L56-L62`, status: explained)</summary>

- Raw return type: `Promise<unknown[]>`
- Source span: `packages/vibestack/src/util.ts:56-62` (offsets `3234..3476`, hash `b6d7ac360bc6`)

</details>

### `pool` (exported function)

- **Author intent (jsdoc):** What `work` gives for each item, with at most `concurrency` of them running at once: a failure is thrown only once every lane has stopped.
- **Inputs:** `items: readonly T[]`, `work: (item: T) => Promise<R>`, `concurrency: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<R[]>`

**Execution sequence:**
1. Sets `results` to `new Array(items.length)`.
2. Sets `next` to `0`.
3. Sets `lane` to `async () => { while (next < items.length) { const i = next++; results[i] = await wo…`.
4. Awaits `allDone(Array.from({ length: Math.min(items.length, Math.max(1, concurrency)) }, lane))`.
5. Returns `results`.

<details>
<summary>Details & Provenance (`util.ts:L65-L76`, status: explained)</summary>

- Raw return type: `Promise<R[]>`
- Source span: `packages/vibestack/src/util.ts:65-76` (offsets `3624..4089`, hash `53a7ca376b24`)

</details>

### `filesUnder` (exported function)

- **Author intent (jsdoc):** Regular files (including symlinks targeting regular files) below a project directory.
- **Inputs:** `root: string`, `dir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `base`: Calls `path.join(root, dir)`.
2. **If** `!fs.existsSync(base)`:
   1. Returns `[]`.
3. Sets `out` to `[]`.
4. Sets `stack` to `[base]`.
5. **Loops (while)** over `stack.length > 0`:
   1. Stores as `current`: Calls `stack.pop()`.
   2. **Loops (for-of)** over `const e of fs.readdirSync(current, { withFileTypes: true })`:
      1. Stores as `full`: Calls `path.join(current, e.name)`.
      2. **If** `e.isDirectory()`:
         1. Calls `stack.push(full)`.
         **Otherwise:**
            1. **If** `e.isFile() || (e.isSymbolicLink() && fs.statSync(full, { throwIfNoEntry: false …`:
               1. Calls `out.push(path.relative(root, full).split(path.sep).join("/"))`.
6. Returns result of: Calls `out.sort()`.

<details>
<summary>Details & Provenance (`util.ts:L79-L96`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/util.ts:79-96` (offsets `4184..4848`, hash `8cc60b6db4de`)

</details>

### `contractMarker` (function)

- **Inputs:** `file: string`, `bytes: Buffer`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `file.endsWith(".py") ? hasPythonDirective(bytes) : bytes.includes("//@")`.

<details>
<summary>Details & Provenance (`util.ts:L104`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/util.ts:104-104` (offsets `5173..5302`, hash `bb721bd149b3`)

</details>

### `extractNamesFromText` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `Names`

**Execution sequence:**
1. Sets `stems` to `new Set<string>()`.
2. Sets `prefixes` to `new Set<string>()`.
3. **Loops (for-of)** over `const [word] of text.matchAll(WORD)`:
   1. Stores as `wild`: Calls `word.indexOf("*")`.
   2. **If** `wild < 0`:
      1. Calls `stems.add(stem(word))`.
      **Otherwise:**
         1. **If** `wild > 0`:
            1. Calls `prefixes.add(word.slice(0, wild))`.
4. Returns `{ stems: [...stems], prefixes: [...prefixes] }`.

<details>
<summary>Details & Provenance (`util.ts:L111-L120`, status: explained)</summary>

- Raw return type: `Names`
- Source span: `packages/vibestack/src/util.ts:111-120` (offsets `5831..6200`, hash `f4cc80390135`)

</details>

### `putBounded` (function)

- **Inputs:** `map: Map<string, V>`, `limit: number`, `key: string`, `value: V`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `map.has(key)`:
   1. Mutates state: Removes `key` from `map`.
   **Otherwise:**
      1. **If** `map.size >= limit`:
         1. Sets `oldest` to `map.keys().next().value`.
         2. **If** `oldest !== undefined`:
            1. Mutates state: Removes `oldest` from `map`.
2. Mutates state: Stores `key` → `value` in `map`.

<details>
<summary>Details & Provenance (`util.ts:L122-L129`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/util.ts:122-129` (offsets `6202..6483`, hash `02f04ced5d64`)

</details>

### `putDigestCache` (function)

- **Author intent (jsdoc):** Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.
- **Inputs:** `file: string`, `entry: Stamped`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `entry.stamp === undefined`:
   1. Mutates state: Removes `file` from `fileDigestCache`.
   **Otherwise:**
      1. Calls `putBounded(fileDigestCache, FILE_DIGEST_CACHE_LIMIT, file, entry)`.

<details>
<summary>Details & Provenance (`util.ts:L132-L135`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/util.ts:132-135` (offsets `6602..6802`, hash `e38492736d15`)

</details>

### `heldStamp` (function)

- **Author intent (jsdoc):** A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.
- **Inputs:** `stat: fs.BigIntStats`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `changed` to `stat.mtimeNs > stat.ctimeNs ? stat.mtimeNs : stat.ctimeNs`.
2. Returns `changed < BigInt(Date.now()) * 1_000_000n - SETTLE_NS ? formatStamp(stat) : undefined`.

<details>
<summary>Details & Provenance (`util.ts:L149-L152`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/util.ts:149-152` (offsets `7557..7794`, hash `b30d6bb154d6`)

</details>

### `generatedImports` (function)

- **Inputs:** `file: string`, `bytes: Buffer`, `text?: string`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. **If** `!/\.(?:[cm]?[jt]sx?|vibex?)$/.test(file) || !bytes.includes("../") || !bytes.in…`:
   1. Returns `noImports`.
2. Returns result of: Calls `Array.from((text ?? bytes.toString("utf8")).matchAll(/["'`](\.\.\/(?:[^"'`\r\n]+\/)?gen…`.

<details>
<summary>Details & Provenance (`util.ts:L155-L158`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `packages/vibestack/src/util.ts:155-158` (offsets `7837..8174`, hash `54cd28f1bf6b`)

</details>

### `statEntry` (function)

- **Inputs:** `file: string`, `checkGen?: (text: string) => boolean`, `wantNames: boolean`
- **Contract (declared/inferred):** Returns `Stamped | undefined`

**Execution sequence:**
1. Stores as `stat`: Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`.
2. **If** `!stat`:
   1. Returns `undefined`.
3. Stores as `at`: Calls `heldStamp(stat)`. *(callee intent: A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.)*
4. Stores as `cached`: Calls `fileDigestCache.get(file)`.
5. **If** `cached && cached.stamp === at`:
   1. Calls `putDigestCache(file, cached)`. *(callee intent: Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.)*
   2. Returns `cached`.
6. Stores as `bytes`: Calls `fs.readFileSync(file)`.
7. Sets `text` to `checkGen || wantNames ? bytes.toString("utf8") : undefined`.
8. Sets `entry` to `{ stamp: at, sha: createHash("sha256").update(bytes).digest("hex"), hasContract: co…`.
9. **If** `wantNames && text !== undefined && at !== undefined`:
   1. Calls `putBounded(namesCache, NAMES_CACHE_LIMIT, file, { stamp: at, names: extractNamesFromTex…`.
10. Calls `putDigestCache(file, entry)`. *(callee intent: Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.)*
11. Returns `entry`.

<details>
<summary>Details & Provenance (`util.ts:L160-L182`, status: explained)</summary>

- Raw return type: `Stamped | undefined`
- Source span: `packages/vibestack/src/util.ts:160-182` (offsets `8176..9228`, hash `dae781c276c4`)

</details>

### `readFileWithDigest` (exported function)

- **Author intent (jsdoc):** A file's text and the SHA-256 hex digest of the same bytes, the digest remembered while its `heldStamp` holds.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `{ sha: string; text: string; }`

**Execution sequence:**
1. Stores as `at`: Calls `heldStamp(fs.statSync(file, { bigint: true }))`. *(callee intent: A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.)*
2. Stores as `cached`: Calls `fileDigestCache.get(file)`.
3. Stores as `bytes`: Calls `fs.readFileSync(file)`.
4. Stores as `text`: Calls `bytes.toString("utf8")`.
5. **If** `cached && cached.stamp === at && heldStamp(fs.statSync(file, { bigint: true }))…`:
   1. **If** `cached.mayRunTools === undefined`:
      1. Mutates state: cached.mayRunTools = FORMAL_TOOL_REF.test(text).
   2. **If** `cached.hasContract === undefined`:
      1. Mutates state: cached.hasContract = contractMarker(file, bytes).
   3. Calls `putDigestCache(file, cached)`. *(callee intent: Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.)*
   4. Returns `{ sha: cached.sha, text }`.
6. Stores as `sha`: Calls `createHash("sha256").update(bytes).digest("hex")`.
7. Calls `putDigestCache(file, { stamp: at, sha, externalGen: generatedImports(file, bytes, text)…`. *(callee intent: Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.)*
8. Returns `{ sha, text }`.

<details>
<summary>Details & Provenance (`util.ts:L185-L199`, status: explained)</summary>

- Raw return type: `{ sha: string; text: string; }`
- Source span: `packages/vibestack/src/util.ts:185-199` (offsets `9348..10234`, hash `dc633fc8f789`)

</details>

### `fileStampText` (exported function)

- **Author intent (jsdoc):** The file's `heldStamp`, or nothing while it is missing or still settling.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `stat`: Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`.
2. Returns `stat ? heldStamp(stat) : undefined`.

<details>
<summary>Details & Provenance (`util.ts:L202-L205`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/util.ts:202-205` (offsets `10317..10504`, hash `2393e2519cd2`)

</details>

### `fileMayRunFormalTools` (exported function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `stat`: Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`.
2. **If** `!stat`:
   1. Returns `false`.
3. Stores as `at`: Calls `heldStamp(stat)`. *(callee intent: A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.)*
4. Stores as `cached`: Calls `fileDigestCache.get(file)`.
5. **If** `cached && cached.stamp === at && cached.mayRunTools !== undefined`:
   1. Calls `putDigestCache(file, cached)`. *(callee intent: Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.)*
   2. Returns `cached.mayRunTools`.
6. Stores as `bytes`: Calls `fs.readFileSync(file)`.
7. Stores as `text`: Calls `bytes.toString("utf8")`.
8. Stores as `mayRun`: Calls `FORMAL_TOOL_REF.test(text)`.
9. **If** `cached && cached.stamp === at`:
   1. Mutates state: cached.mayRunTools = mayRun.
   2. Calls `putDigestCache(file, cached)`. *(callee intent: Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.)*
   **Otherwise:**
      1. Calls `putDigestCache(file, { stamp: at, sha: createHash("sha256").update(bytes).digest("hex")…`. *(callee intent: Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.)*
10. Returns `mayRun`.

<details>
<summary>Details & Provenance (`util.ts:L207-L232`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/util.ts:207-232` (offsets `10506..11395`, hash `210ebd5505cf`)

</details>

### `packageRunsFormalTools` (exported function)

- **Inputs:** `root: string`, `stage: "tests" | "traces"`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `pkg`: Calls `manifest(root)`. *(callee intent: A package's package.json, or nothing where it has none.)*
2. Sets `scripts` to `pkg.scripts ?? {}`.
3. **If** `stage === "tests"`:
   1. Sets `testScript` to `typeof scripts.test === "string" ? scripts.test : ""`.
   2. **If** `testScript && (!/\bvitest\b/.test(testScript) || PLAIN_TEST_SCRIPT_FORBIDDEN.te…`:
      1. Returns `true`.
   **Otherwise:**
      1. **If** `Object.keys(scripts).some((name) => name.startsWith("driver:"))`:
         1. Returns `true`.
4. **Loops (for-of)** over `const { directory } of workspacePackages(root)`:
   1. Sets `depPkg` to `directory === root ? pkg : manifest(directory)`.
   2. **If** `depPkg.dependencies && FORMAL_DEP_NAMES.some((dep) => dep in depPkg.dependencie…`:
      1. Returns `true`.
   3. **Loops (for-of)** over `const file of packageFiles(directory, isCodeFile)`:
      1. **If** `fileMayRunFormalTools(path.join(directory, file))`:
         1. Returns `true`.
5. Returns `false`.

<details>
<summary>Details & Provenance (`util.ts:L237-L254`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/util.ts:237-254` (offsets `11621..12492`, hash `ef76f5f83862`)

</details>

### `cachedFileData` (exported function)

- **Inputs:** `file: string`, `key: "shelled" | "rustInputs" | "cargoInputs"`, `compute: (bytes: Buffer) => T`
- **Contract (declared/inferred):** Returns `T`

**Execution sequence:**
1. Stores as `stat`: Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`.
2. **If** `!stat`:
   1. **Throws** `new Error(`ENOENT: no such file or directory, open '${file}'`)`.
3. Stores as `at`: Calls `heldStamp(stat)`. *(callee intent: A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.)*
4. Stores as `cached`: Calls `fileDigestCache.get(file)`.
5. **If** `cached && cached.stamp === at && cached[key] !== undefined`:
   1. Calls `putDigestCache(file, cached)`. *(callee intent: Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.)*
   2. Returns `cached[key]`.
6. Stores as `bytes`: Calls `fs.readFileSync(file)`.
7. Stores as `computed`: Calls `compute(bytes)`.
8. **If** `cached && cached.stamp === at`:
   1. Mutates state: cached[key] = computed as unknown as string[].
   2. Returns `computed`.
9. Sets `entry` to `{ stamp: at, sha: createHash("sha256").update(bytes).digest("hex"), externalGen: ge…`.
10. Calls `putDigestCache(file, entry)`. *(callee intent: Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.)*
11. Returns `computed`.

<details>
<summary>Details & Provenance (`util.ts:L256-L279`, status: explained)</summary>

- Raw return type: `T`
- Source span: `packages/vibestack/src/util.ts:256-279` (offsets `12494..13441`, hash `74abcc380944`)

</details>

### `fileDigest` (exported function)

- **Author intent (jsdoc):** SHA-256 hex digest of a file, remembered while its `heldStamp` holds.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `entry`: Calls `statEntry(file)`.
2. **If** `!entry`:
   1. **Throws** `new Error(`ENOENT: no such file or directory, open '${file}'`)`.
3. Returns `entry.sha`.

<details>
<summary>Details & Provenance (`util.ts:L282-L286`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/util.ts:282-286` (offsets `13520..13709`, hash `a701097bef29`)

</details>

### `fileDigestIfExists` (exported function)

- **Author intent (jsdoc):** SHA-256 hex digest of a file if it exists, or "" if absent.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `statEntry(file)?.sha ?? ""`.

<details>
<summary>Details & Provenance (`util.ts:L289-L291`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/util.ts:289-291` (offsets `13778..13875`, hash `53f9e9b52089`)

</details>

### `pruneSidecars` (exported function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `configFile`: Calls `path.join(dir, "tsconfig.json")`.
2. Sets `config` to `undefined`.
3. Sets `parsedJson` to `false`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: config = JSON.parse(fs.readFileSync(configFile, "utf8")) as Record<s….
   2. Mutates state: parsedJson = true.
   **On failure** (`any exception`):
      1. Mutates state: config = tsApi().readConfigFile(configFile, tsApi().sys.readFile).co….
5. Sets `sidecarDir` to `config?.vibe?.sidecarDir`.
6. **If** `typeof sidecarDir !== "string"`:
   1. Returns `void`.
7. Stores as `sidecars`: Calls `path.resolve(dir, sidecarDir)`.
8. **If** `!fs.existsSync(sidecars)`:
   1. Returns `void`.
9. Stores as `existing`: Calls `filesUnder(sidecars, "")`. *(callee intent: Regular files (including symlinks targeting regular files) below a project directory.)*
10. **If** `!existing.length`:
   1. Returns `void`.
11. Sets `rawRootDirs` to `config?.compilerOptions?.rootDirs`.
12. Sets `rootDirs` to `undefined`.
13. **If** `Array.isArray(rawRootDirs) && rawRootDirs.every((entry): entry is string => typ…`:
   1. Mutates state: rootDirs = rawRootDirs.map((entry) => path.resolve(dir, entry)).
   **Otherwise:**
      1. **If** `parsedJson && !config?.extends`:
         1. Returns `void`.
         **Otherwise:**
            1. Stores as `ts`: Calls `tsApi()`. *(callee intent: Load TypeScript lazily so commands that never touch it skip its startup cost.)*
            2. Sets `host` to `{ ...ts.sys, readDirectory: () => [] }`.
            3. Mutates state: rootDirs = ts.parseJsonConfigFileContent(config, host, dir).options.ro….
14. Sets `bases` to `[]`.
15. **Loops (for-of)** over `const mirror of rootDirs`:
   1. Stores as `within`: Calls `path.relative(sidecars, mirror)`.
   2. **If** `within.startsWith("..") || path.isAbsolute(within)`:
      1. **[Opaque expression]** `continue;` (`util.ts:L323`).
   3. Calls `bases.push(path.resolve(dir, ...within.split(path.sep).filter(Boolean).map(() => "..")))`.
16. **If** `!bases.length`:
   1. Returns `void`.
17. **Loops (for-of)** over `const file of existing`:
   1. Sets `stem` to `sidecarSource.exec(file)?.[1]`.
   2. **If** `stem && !bases.some((base) => [".vibe", ".vibex"].some((ext) => fs.existsSync(p…`:
      1. Calls `fs.rmSync(path.join(sidecars, file), { force: true })`.

<details>
<summary>Details & Provenance (`util.ts:L293-L333`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/util.ts:293-333` (offsets `13877..15677`, hash `46cff84a94d3`)

</details>

### `watchStamp` (exported function)

- **Inputs:** `target: string`, `shallow: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `stat`: Calls `fs.lstatSync(target, { bigint: true, throwIfNoEntry: false })`.
2. **If** `!stat`:
   1. Returns `""`.
3. **If** `!stat.isDirectory()`:
   1. Returns ``${stat.isSymbolicLink() ? "l" : "f"}:${formatStamp(stat)}``.
4. Sets `entries` to `[]`.
5. **Loops (for-of)** over `const entry of fs.readdirSync(target, { withFileTypes: true })`:
   1. **If** `entry.name === "node_modules" || entry.name === ".git"`:
      1. **[Opaque expression]** `continue;` (`util.ts:L352`).
   2. **If** `entry.isDirectory()`:
      1. **If** `!shallow`:
         1. Calls `entries.push(`${entry.name}:d`)`.
      **Otherwise:**
         1. **If** `entry.isSymbolicLink()`:
            1. Stores as `linked`: Calls `fs.statSync(path.join(target, entry.name), { throwIfNoEntry: false })`.
            2. Calls `entries.push(`${entry.name}:${linked?.isDirectory() ? "ld" : linked?.isFile() ? "lf" : …`.
            **Otherwise:**
               1. Calls `entries.push(`${entry.name}:f`)`.
6. Calls `entries.sort()`.
7. Returns ``d:${digest(entries.join("\0"))}``.

<details>
<summary>Details & Provenance (`util.ts:L346-L364`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/util.ts:346-364` (offsets `15856..16746`, hash `04f7813017f5`)

</details>

### `configuredSnapshot` (exported function)

- **Author intent (jsdoc):** What a package's tsconfig.json names: itself, the configurations it extends and the files it includes, VibeLang's among them, plus the paths whose stat stamps guard skipping `tsconfig` parsing on warm checks.
- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `ConfiguredSnapshot`

**Execution sequence:**
1. Stores as `ts`: Calls `tsApi()`. *(callee intent: Load TypeScript lazily so commands that never touch it skip its startup cost.)*
2. Stores as `at`: Calls `fs.realpathSync(path.resolve(dir))`.
3. Stores as `config`: Calls `path.join(at, "tsconfig.json")`.
4. Stores as `source`: Calls `ts.readJsonConfigFile(config, ts.sys.readFile)`.
5. Sets `readDirCalls` to `[]`.
6. Sets `absentProbes` to `new Set<string>()`.
7. Sets `host` to `{ useCaseSensitiveFileNames: ts.sys.useCaseSensitiveFileNames, readFile: (file) => …`.
8. Stores as `{ fileNames }`: Calls `ts.parseJsonSourceFileConfigFileContent(source, host, path.dirname(config), undefined, …`.
9. Sets `files` to `[config, ...source.extendedSourceFiles ?? [], ...fileNames]`.
10. Sets `watched` to `new Map<string, boolean>()`.
11. **Loops (for-of)** over `const probe of absentProbes`:
   1. Mutates state: Stores `probe` → `false` in `watched`.
12. Sets `watchPath` to `(target: string, shallow: boolean) => { const existing = watched.get(target); if (e…`.
13. Sets `MAX_WATCHED` to `256`.
14. Sets `addTree` to `(target: string, recursive: boolean): boolean => { const stat = fs.lstatSync(target…`.
15. Sets `safeSkip` to `true`.
16. **Loops (for-of)** over `const call of readDirCalls`:
   1. **If** `!call.includes || !call.includes.length`:
      1. Mutates state: safeSkip = false.
      2. **[Opaque expression]** `break;` (`util.ts:L438`).
   2. Sets `realRoot` to `undefined`.
   3. **Runs protected scope** with failure handling:
      1. Mutates state: realRoot = fs.realpathSync(call.rootDir).
      **On failure** (`any exception`):
         1. Mutates state: safeSkip = false.
         2. **[Opaque expression]** `break;` (`util.ts:L445`).
   4. **Loops (for-of)** over `const raw of call.includes`:
      1. **If** `path.isAbsolute(raw)`:
         1. Mutates state: safeSkip = false.
         2. **[Opaque expression]** `break;` (`util.ts:L450`).
      2. Stores as `segs`: Calls `raw.replace(/\\/g, "/").split("/").filter((s) => s !== "" && s !== ".")`.
      3. **If** `!segs.length`:
         1. Mutates state: safeSkip = false.
         2. **[Opaque expression]** `break;` (`util.ts:L455`).
      4. Stores as `wildIdx`: Calls `segs.findIndex((s) => s.includes("*") || s.includes("?"))`.
      5. Sets `prefix` to `wildIdx === -1 ? segs : segs.slice(0, wildIdx)`.
      6. Sets `sawNonParent` to `false`.
      7. Sets `hasNestedParent` to `false`.
      8. **Loops (for-of)** over `const seg of prefix`:
         1. **If** `seg === ".."`:
            1. **If** `sawNonParent`:
               1. Mutates state: hasNestedParent = true.
               2. **[Opaque expression]** `break;` (`util.ts:L463`).
            **Otherwise:**
               1. Mutates state: sawNonParent = true.
      9. **If** `hasNestedParent`:
         1. Mutates state: safeSkip = false.
         2. **[Opaque expression]** `break;` (`util.ts:L468`).
      10. **If** `wildIdx === -1`:
         1. Stores as `target`: Calls `path.resolve(realRoot, ...prefix)`.
         2. **If** `target === at || at.startsWith(target + path.sep) || !addTree(target, true)`:
            1. Mutates state: safeSkip = false.
            2. **[Opaque expression]** `break;` (`util.ts:L474`).
         **Otherwise:**
            1. Stores as `rest`: Calls `segs.slice(wildIdx)`.
            2. Sets `recursive` to `rest.length > 1 || rest[0].includes("**")`.
            3. Sets `base` to `prefix.length ? path.resolve(realRoot, ...prefix) : realRoot`.
            4. **If** `(recursive && (base === at || at.startsWith(base + path.sep))) || !addTree(base…`:
               1. Mutates state: safeSkip = false.
               2. **[Opaque expression]** `break;` (`util.ts:L482`).
   5. **If** `!safeSkip`:
      1. **[Opaque expression]** `break;` (`util.ts:L486`).
17. Sets `watchedList` to `safeSkip ? [...watched.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([watc…`.
18. Returns `{ files, safeSkip, watched: watchedList }`.

<details>
<summary>Details & Provenance (`util.ts:L367-L492`, status: explained)</summary>

- Raw return type: `ConfiguredSnapshot`
- Source span: `packages/vibestack/src/util.ts:367-492` (offsets `16964..21810`, hash `446dbae5feba`)

</details>

### `projectRoot` (exported function)

- **Author intent (jsdoc):** Resolve a project folder before a command reads or writes its files.
- **Inputs:** `directory: string`, `base: any`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `root`: Calls `path.resolve(base, directory)`.
2. **If** `!fs.statSync(root, { throwIfNoEntry: false })?.isDirectory()`:
   1. **Throws** `new Error(`${directory}: not an existing project directory`)`.
3. Returns result of: Calls `fs.realpathSync(root)`.

<details>
<summary>Details & Provenance (`util.ts:L495-L500`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/util.ts:495-500` (offsets `21888..22186`, hash `51778660a38f`)

</details>

### `specOwnerPathsFrom` (function)

- **Inputs:** `declared: Readonly<Record<string, string>>`, `name: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `conventional` to `[`apps/${name}`, `packages/${name}`]`.
2. Stores as `entries`: Calls `Object.entries(declared)`.
3. **If** `!entries.length`:
   1. Returns `conventional`.
4. Sets `claimed` to `new Set<string>()`.
5. Sets `match` to `undefined`.
6. **Loops (for-of)** over `const [area, dir] of entries`:
   1. **If** `dir`:
      1. Calls `claimed.add(dir)`.
   2. **If** `area === name`:
      1. Mutates state: match = dir.
7. **If** `match !== undefined`:
   1. Returns `match ? [match] : []`.
8. Returns result of: Calls `conventional.filter((dir) => !claimed.has(dir))`.

<details>
<summary>Details & Provenance (`util.ts:L505-L517`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/util.ts:505-517` (offsets `22336..22878`, hash `2eacad9b09be`)

</details>

### `specOwnerPaths` (exported function)

- **Author intent (jsdoc):** The directories a spec area may map to: an entry in `vibestack.json` `spec.owners` or `package.json` `specOwners`, or conventional `apps/<name>` and `packages/<name>`.
- **Inputs:** `root: string`, `name: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `specOwnerPathsFrom(loadConfig(root).spec.owners, name)`.

<details>
<summary>Details & Provenance (`util.ts:L520-L522`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/util.ts:520-522` (offsets `23055..23192`, hash `6364db95ff21`)

</details>

### `isOwnerDir` (function)

- **Inputs:** `root: string`, `dir: string`, `specDir: string`, `isDeclared: boolean`, `exists: (file: string) => boolean`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `full`: Calls `path.join(root, dir)`.
2. **If** `!exists(full) || !fs.statSync(full, { throwIfNoEntry: false })?.isDirectory()`:
   1. Returns `false`.
3. **If** `exists(path.join(full, specDir))`:
   1. Returns `false`.
4. **If** `isDeclared`:
   1. Returns `true`.
5. Returns result of: Calls `OWNER_MANIFEST_FILES.some((file) => exists(path.join(full, file)))`.

<details>
<summary>Details & Provenance (`util.ts:L524-L530`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/util.ts:524-530` (offsets `23194..23624`, hash `a8ba24ea8a76`)

</details>

### `ownerFrom` (exported function)

- **Inputs:** `root: string`, `spec: string`, `specConfig: ResolvedVibestackConfig["spec"]`, `observe?: (file: string) => void`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `prefix` to ``${specConfig.dir}/``.
2. **If** `!spec.startsWith(prefix)`:
   1. Returns `undefined`.
3. Stores as `rest`: Calls `spec.slice(prefix.length)`.
4. Stores as `slash`: Calls `rest.indexOf("/")`.
5. **If** `slash < 0`:
   1. Returns `undefined`.
6. Stores as `name`: Calls `rest.slice(0, slash)`.
7. **If** `isExcludedSpecPath(`${specConfig.dir}/${name}`, specConfig)`:
   1. Returns `undefined`.
8. Calls `observe?.(path.join(root, "package.json"))`.
9. Calls `observe?.(path.join(root, "vibestack.json"))`.
10. Sets `exists` to `observe ? (file: string) => { observe(file); return fs.existsSync(file); } : fs.exi…`.
11. Stores as `isDeclared`: Calls `Object.hasOwn(specConfig.owners, name)`.
12. Returns result of: Calls `specOwnerPathsFrom(specConfig.owners, name).find((dir) => isOwnerDir(root, dir, specCon…`.

<details>
<summary>Details & Provenance (`util.ts:L532-L545`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/util.ts:532-545` (offsets `23626..24496`, hash `abcd1b0f6e16`)

</details>

### `owner` (exported function)

- **Author intent (jsdoc):** The workspace package a spec belongs to by name, as a path from the root: `<specDir>/<name>/…` is a declared owner or conventional `apps/<name>` / `packages/<name>`, if that directory has no `<specDir>/` of its own. The root's check generates into its `gen/` and checks its code (SPEC.md, "One spec tree").
- **Inputs:** `root: string`, `spec: string`, `observe?: (file: string) => void`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns result of: Calls `ownerFrom(root, spec, loadConfig(root).spec, observe)`.

<details>
<summary>Details & Provenance (`util.ts:L552-L554`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/util.ts:552-554` (offsets `24822..24993`, hash `daf61f37e607`)

</details>

### `codeDirs` (exported function)

- **Author intent (jsdoc):** The directories whose code a check reads, each as the prefix of a path from the root: "" for the root's own `src/` and `test/`, then `<dir>/` for each package that owns a directory of the spec tree.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `{ spec: specConfig }`: Calls `loadConfig(root)`.
2. Stores as `specRoot`: Calls `path.join(root, specConfig.dir)`.
3. Sets `discovered` to `!fs.existsSync(specRoot) ? [] : fs.readdirSync(specRoot) .filter((name) => !isExclu…`.
4. Stores as `declared`: Calls `Object.values(specConfig.ownerConfigs) .map((cfg) => cfg.dir) .filter((dir) => dir !== …`.
5. Returns `["", ...[...new Set([...discovered, ...declared])].sort().map((dir) => `${dir}/`)]`.

<details>
<summary>Details & Provenance (`util.ts:L559-L571`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/util.ts:559-571` (offsets `25207..25901`, hash `fce56f969418`)

</details>

### `parseTomlStringArray` (exported function)

- **Author intent (jsdoc):** Parse a TOML string array value (e.g. `members = [...]`) under a matching `[section]`.
- **Inputs:** `content: string`, `sectionHeaderRe: RegExp`, `keyName: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `lines`: Calls `content.split(/\r?\n/)`.
2. Sets `inSection` to `false`.
3. Sets `collecting` to `false`.
4. Sets `buffer` to `""`.
5. Sets `results` to `[]`.
6. **Loops (for-of)** over `const rawLine of lines`:
   1. Stores as `line`: Calls `rawLine.replace(/#.*$/, "").trim()`.
   2. **If** `!line`:
      1. **[Opaque expression]** `continue;` (`util.ts:L582`).
   3. **If** `line.startsWith("[")`:
      1. **If** `collecting`:
         1. **[Opaque expression]** `break;` (`util.ts:L584`).
      2. Mutates state: inSection = sectionHeaderRe.test(line).
      3. **[Opaque expression]** `continue;` (`util.ts:L586`).
   4. **If** `!inSection`:
      1. **[Opaque expression]** `continue;` (`util.ts:L588`).
   5. **If** `!collecting`:
      1. Stores as `m`: Calls `new RegExp(`^${keyName}\\s*=\\s*(.*)$`).exec(line)`.
      2. **If** `!m`:
         1. **[Opaque expression]** `continue;` (`util.ts:L591`).
      3. Mutates state: collecting = true.
      4. Mutates state: buffer = m[1]!.
      **Otherwise:**
         1. Mutates state: buffer += ` ${line}`.
   6. **If** `collecting && buffer.includes("]")`:
      1. Stores as `slice`: Calls `buffer.slice(0, buffer.indexOf("]") + 1)`.
      2. **Loops (for-of)** over `const strMatch of slice.matchAll(/["']([^"']+)["']/g)`:
         1. Stores as `val`: Calls `strMatch[1]!.trim().replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "")`.
         2. **If** `val`:
            1. Calls `results.push(val)`.
      3. Mutates state: collecting = false.
      4. Mutates state: buffer = "".
7. Returns `results`.

<details>
<summary>Details & Provenance (`util.ts:L573-L608`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/util.ts:573-608` (offsets `25996..27124`, hash `e6c3fd3bd8bd`)

</details>

### `codeDirOf` (exported function)

- **Author intent (jsdoc):** Which of `codeDirs` a path from the root is in.
- **Inputs:** `file: string`, `rootOrDirs?: string | readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `normalized`: Calls `file.replaceAll("\\", "/").replace(/^\.\//, "")`.
2. **If** `rootOrDirs !== undefined`:
   1. Sets `dirs` to `typeof rootOrDirs === "string" ? codeDirs(rootOrDirs) : rootOrDirs`.
   2. Sets `best` to `""`.
   3. **Loops (for-of)** over `const dir of dirs`:
      1. **If** `!dir`:
         1. **[Opaque expression]** `continue;` (`util.ts:L617`).
      2. Sets `prefix` to `dir.endsWith("/") ? dir : `${dir}/``.
      3. **If** `normalized.startsWith(prefix) && prefix.length > best.length`:
         1. Mutates state: best = prefix.
   4. Returns `best`.
3. Returns `normalized.match(/^(?:(?:apps|packages)\/[^/]+\/)?/)![0]`.

<details>
<summary>Details & Provenance (`util.ts:L611-L624`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/util.ts:611-624` (offsets `27181..27776`, hash `ba8479c284fc`)

</details>

### `readSrc` (exported function)

- **Author intent (jsdoc):** Every such file, read once: a check proves and reviews the same text, even if a file changes while it runs.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `SrcFile[]`

**Execution sequence:**
1. Stores as `dirs`: Calls `codeDirs(root)`. *(callee intent: The directories whose code a check reads, each as the prefix of a path from the root: "" for the root's own `src/` and `test/`, then `<dir>/` for each package that owns a directory of the spec tree.)*
2. Stores as `files`: Calls `dirs.flatMap((dir) => filesUnder(root, `${dir}src`)).filter((f) => /\.(?:[mc]?ts|tsx|[m…`.
3. Sets `out` to `[]`.
4. **Loops (for-of)** over `const f of files`:
   1. Stores as `full`: Calls `path.join(root, f)`.
   2. Stores as `stat`: Calls `fs.statSync(full, { bigint: true, throwIfNoEntry: false })`.
   3. **If** `!stat`:
      1. **[Opaque expression]** `continue;` (`util.ts:L636`).
   4. Stores as `at`: Calls `heldStamp(stat)`. *(callee intent: A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.)*
   5. Stores as `cached`: Calls `fileDigestCache.get(full)`.
   6. **If** `cached && cached.stamp === at && cached.hasContract === false`:
      1. Calls `putDigestCache(full, cached)`. *(callee intent: Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.)*
      2. **[Opaque expression]** `continue;` (`util.ts:L641`).
   7. Stores as `buf`: Calls `fs.readFileSync(full)`.
   8. Stores as `python`: Calls `f.endsWith(".py")`.
   9. Stores as `hasContract`: Calls `contractMarker(f, buf)`.
   10. **If** `cached && cached.stamp === at`:
      1. Mutates state: cached.hasContract = hasContract.
      2. Calls `putDigestCache(full, cached)`. *(callee intent: Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.)*
      **Otherwise:**
         1. Calls `putDigestCache(full, { stamp: at, sha: createHash("sha256").update(buf).digest("hex"), …`. *(callee intent: Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.)*
   11. **If** `!hasContract`:
      1. **[Opaque expression]** `continue;` (`util.ts:L652`).
   12. Sets `code` to `python ? new TextDecoder("utf-8", { fatal: true }).decode(buf) : buf.toString("utf8…`.
   13. Sets `contract` to `python && pythonContract(root, path.join(root, codeDirOf(f, dirs)), f, code)`.
   14. **If** `python && !contract`:
      1. **[Opaque expression]** `continue;` (`util.ts:L655`).
   15. Calls `out.push({ file: f, code, ts: /\.ts$/.test(f), ...(contract ? { python: contract } : {}…`.
5. Returns `out`.

<details>
<summary>Details & Provenance (`util.ts:L629-L659`, status: explained)</summary>

- Raw return type: `SrcFile[]`
- Source span: `packages/vibestack/src/util.ts:629-659` (offsets `28112..29554`, hash `55b99ed1a66d`)

</details>

### `manifest` (exported function)

- **Author intent (jsdoc):** A package's package.json, or nothing where it has none.
- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `Record<string, any>`

**Execution sequence:**
1. Stores as `file`: Calls `path.join(dir, "package.json")`.
2. Stores as `stat`: Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`.
3. **If** `!stat`:
   1. Mutates state: Removes `file` from `manifestCache`.
   2. Returns `{}`.
4. Stores as `at`: Calls `heldStamp(stat)`. *(callee intent: A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.)*
5. Stores as `cached`: Calls `manifestCache.get(file)`.
6. **If** `cached && cached.stamp === at`:
   1. Returns `cached.value`.
7. **Runs protected scope** with failure handling:
   1. Stores as `value`: Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
   2. **If** `at === undefined`:
      1. Mutates state: Removes `file` from `manifestCache`.
      **Otherwise:**
         1. Calls `putBounded(manifestCache, MANIFEST_CACHE_LIMIT, file, { stamp: at, value })`.
   3. Returns `value`.
   **On failure** (`error (e)`):
      1. **Throws** `new Error(`${file}: ${(e as Error).message}`, { cause: e })`.

<details>
<summary>Details & Provenance (`util.ts:L668-L686`, status: explained)</summary>

- Raw return type: `Record<string, any>`
- Source span: `packages/vibestack/src/util.ts:668-686` (offsets `29939..30639`, hash `6fed218bfc97`)

</details>

### `packageScripts` (exported function)

- **Author intent (jsdoc):** A package's scripts.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Returns `manifest(root).scripts ?? {}`.

<details>
<summary>Details & Provenance (`util.ts:L688`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/util.ts:688-688` (offsets `30668..30769`, hash `204be253b5dd`)

</details>

### `appScript` (exported function)

- **Author intent (jsdoc):** The script that runs the package's app, for Studio's preview and the explore stage: `start`, or `dev` when that neither is nor starts the studio.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `"start" | "dev" | undefined`

**Execution sequence:**
1. Stores as `scripts`: Calls `packageScripts(root)`. *(callee intent: A package's scripts.)*
2. Returns `scripts.start ? "start" : scripts.dev && !/\bspec(\.ts)? studio\b|\/\/#studio\b/.test(scr…`.

<details>
<summary>Details & Provenance (`util.ts:L691-L694`, status: explained)</summary>

- Raw return type: `"start" | "dev" | undefined`
- Source span: `packages/vibestack/src/util.ts:691-694` (offsets `30924..31165`, hash `78427059dcd1`)

</details>

### `COLOUR` (exported value)

- **Author intent (jsdoc):** A terminal colour code, which development servers print around their address.
- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Sets `COLOUR` to `new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g")`.

<details>
<summary>Details & Provenance (`util.ts:L697`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `packages/vibestack/src/util.ts:697-697` (offsets `31252..31331`, hash `90e399c0d1c7`)

</details>

### `servedAt` (exported function)

- **Author intent (jsdoc):** The address a development server says it serves at, in a line it printed. @throws {never}
- **Inputs:** `line: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns result of: Calls `line.replace(COLOUR, "").match(/https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\]):\d+[^\s]*…`.

<details>
<summary>Details & Provenance (`util.ts:L699`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/util.ts:699-699` (offsets `31429..31597`, hash `48e18fc07e30`)

</details>

### `unquoteYamlKey` (function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `trimmed`: Calls `raw.trim()`.
2. **If** `trimmed.length >= 2 && ((trimmed[0] === "'" && trimmed.at(-1) === "'") || (trim…`:
   1. Stores as `inner`: Calls `trimmed.slice(1, -1)`.
   2. Returns `trimmed[0] === "'" ? inner.replaceAll("''", "'") : inner`.
3. Returns `trimmed`.

<details>
<summary>Details & Provenance (`util.ts:L721-L728`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/util.ts:721-728` (offsets `32459..32799`, hash `ebad98cc4fee`)

</details>

### `splitYamlEntry` (function)

- **Inputs:** `trimmed: string`
- **Contract (declared/inferred):** Returns `[key: string, rest: string] | undefined`

**Execution sequence:**
1. **If** `!trimmed`:
   1. Returns `undefined`.
2. Sets `quote` to `trimmed[0]`.
3. **If** `quote === "'" || quote === '"'`:
   1. **Loops (for)** over `let i = 1; i < trimmed.length; i++`:
      1. **If** `trimmed[i] === quote`:
         1. **If** `quote === "'" && trimmed[i + 1] === "'"`:
            1. Mutates state: Increments `i`.
            2. **[Opaque expression]** `continue;` (`util.ts:L736`).
         2. **If** `trimmed[i + 1] === ":"`:
            1. Returns `[unquoteYamlKey(trimmed.slice(0, i + 1)), trimmed.slice(i + 2).trim()]`.
         3. Returns `undefined`.
   2. Returns `undefined`.
4. Stores as `colon`: Calls `trimmed.indexOf(":")`.
5. **If** `colon <= 0`:
   1. Returns `undefined`.
6. Returns `[trimmed.slice(0, colon).trim(), trimmed.slice(colon + 1).trim()]`.

<details>
<summary>Details & Provenance (`util.ts:L730-L746`, status: explained)</summary>

- Raw return type: `[key: string, rest: string] | undefined`
- Source span: `packages/vibestack/src/util.ts:730-746` (offsets `32801..33472`, hash `7ff2439fe03c`)

</details>

### `parsePnpmLock` (function)

- **Inputs:** `lockFile: string`, `lockSha: string`
- **Contract (declared/inferred):** Returns `ParsedPnpmLock | null`

**Execution sequence:**
1. Stores as `cached`: Calls `pnpmLockCache.get(lockFile)`.
2. **If** `cached !== undefined && cached.sha === lockSha`:
   1. Returns `cached.parsed`.
3. Sets `cacheResult` to `(parsed: ParsedPnpmLock | null): ParsedPnpmLock | null => { if (pnpmLockCache.size …`.
4. Stores as `text`: Calls `fs.readFileSync(lockFile, "utf8")`.
5. Stores as `lines`: Calls `text.split(/\r?\n/)`.
6. Sets `versionOk` to `false`.
7. Sets `section` to `""`.
8. Sets `headerLines` to `[]`.
9. Sets `importers` to `new Map<string, { block: string; deps: [string, string][] }>()`.
10. Sets `packages` to `new Map<string, string>()`.
11. Sets `snapshots` to `new Map<string, { block: string; deps: [string, string][] }>()`.
12. Sets `currentKey` to `undefined`.
13. Sets `blockStart` to `-1`.
14. Sets `subSection` to `""`.
15. Sets `importerPkg` to `undefined`.
16. Sets `currentDeps` to `[]`.
17. Sets `flushBlock` to `(endIndex: number) => { if (currentKey === undefined || blockStart < 0) return; con…`.
18. **Loops (for)** over `let i = 0; i < lines.length; i++`:
   1. Sets `line` to `lines[i]`.
   2. **If** `!line || line.startsWith("#")`:
      1. **[Opaque expression]** `continue;` (`util.ts:L786`).
   3. Sets `indentLen` to `line.length - line.trimStart().length`.
   4. **If** `indentLen === 0`:
      1. Calls `flushBlock(i)`.
      2. Stores as `colon`: Calls `line.indexOf(":")`.
      3. **If** `colon <= 0`:
         1. Returns result of: Calls `cacheResult(null)`.
      4. Mutates state: section = line.slice(0, colon).
      5. **If** `section === "lockfileVersion"`:
         1. Stores as `ver`: Calls `unquoteYamlKey(line.slice(colon + 1))`.
         2. Mutates state: versionOk = ver.startsWith("9.").
      6. **If** `section !== "catalogs" && section !== "importers" && section !== "packages" && …`:
         1. Calls `headerLines.push(line)`.
      7. **[Opaque expression]** `continue;` (`util.ts:L800`).
   5. **If** `section !== "importers" && section !== "packages" && section !== "snapshots"`:
      1. **If** `section !== "catalogs" && section !== "time"`:
         1. Calls `headerLines.push(line)`.
      2. **[Opaque expression]** `continue;` (`util.ts:L804`).
   6. **If** `indentLen === 2`:
      1. Calls `flushBlock(i)`.
      2. Stores as `entry`: Calls `splitYamlEntry(line.slice(2))`.
      3. **If** `!entry || (entry[1] && entry[1] !== "{}")`:
         1. Returns result of: Calls `cacheResult(null)`.
      4. Mutates state: currentKey = entry[0].
      5. Mutates state: blockStart = i.
      6. Mutates state: subSection = "".
      7. Mutates state: importerPkg = undefined.
      8. Mutates state: currentDeps = [].
      9. **[Opaque expression]** `continue;` (`util.ts:L815`).
   7. **If** `section === "importers"`:
      1. **If** `indentLen === 4`:
         1. Stores as `entry`: Calls `splitYamlEntry(line.slice(4))`.
         2. **If** `!entry`:
            1. Returns result of: Calls `cacheResult(null)`.
         3. Sets `isDepGroup` to `entry[0] === "dependencies" || entry[0] === "devDependencies" || entry[0] === "opti…`.
         4. **If** `isDepGroup && entry[1] && entry[1] !== "{}"`:
            1. Returns result of: Calls `cacheResult(null)`.
         5. Mutates state: subSection = isDepGroup && !entry[1] ? entry[0] : "".
         6. Mutates state: importerPkg = undefined.
         **Otherwise:**
            1. **If** `indentLen === 6 && subSection`:
               1. Stores as `entry`: Calls `splitYamlEntry(line.slice(6))`.
               2. **If** `!entry || (entry[1] && entry[1] !== "{}")`:
                  1. Returns result of: Calls `cacheResult(null)`.
               3. Mutates state: importerPkg = entry[0].
               **Otherwise:**
                  1. **If** `indentLen === 8 && importerPkg`:
                     1. Stores as `trimmed`: Calls `line.slice(8)`.
                     2. **If** `trimmed.startsWith("version:")`:
                        1. Calls `currentDeps.push([importerPkg, unquoteYamlKey(trimmed.slice("version:".length))])`.
      **Otherwise:**
         1. **If** `section === "snapshots"`:
            1. **If** `indentLen === 4`:
               1. Stores as `entry`: Calls `splitYamlEntry(line.slice(4))`.
               2. **If** `!entry`:
                  1. Returns result of: Calls `cacheResult(null)`.
               3. Sets `isDepGroup` to `entry[0] === "dependencies" || entry[0] === "optionalDependencies"`.
               4. **If** `isDepGroup && entry[1] && entry[1] !== "{}"`:
                  1. Returns result of: Calls `cacheResult(null)`.
               5. Mutates state: subSection = isDepGroup && !entry[1] ? entry[0] : "".
               **Otherwise:**
                  1. **If** `indentLen === 6 && subSection`:
                     1. Stores as `entry`: Calls `splitYamlEntry(line.slice(6))`.
                     2. **If** `entry && entry[1]`:
                        1. Calls `currentDeps.push([entry[0], unquoteYamlKey(entry[1])])`.
19. Calls `flushBlock(lines.length)`.
20. **If** `!versionOk || !importers.size || !snapshots.size`:
   1. Returns result of: Calls `cacheResult(null)`.
21. Returns result of: Calls `cacheResult({ sha: lockSha, headerDigest: digest(headerLines.join("\n")), importers, pa…`.

<details>
<summary>Details & Provenance (`util.ts:L748-L860`, status: explained)</summary>

- Raw return type: `ParsedPnpmLock | null`
- Source span: `packages/vibestack/src/util.ts:748-860` (offsets `33474..38115`, hash `f787ca2547f9`)

</details>

### `lockSliceDigest` (exported function)

- **Author intent (jsdoc):** Digest of the slice of `pnpm-lock.yaml` reachable from `workspaceDirs` (plus the workspace root `.`), falling back to full `fileDigest(lockFile)` for other lockfile formats or unrecognized layouts.
- **Inputs:** `lockFile: string`, `workspaceDirs: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `fullSha`: Calls `fileDigest(lockFile)`. *(callee intent: SHA-256 hex digest of a file, remembered while its `heldStamp` holds.)*
2. **If** `path.basename(lockFile) !== "pnpm-lock.yaml"`:
   1. Returns `fullSha`.
3. Stores as `lockDir`: Calls `fs.realpathSync(path.dirname(lockFile))`.
4. Sets `relSet` to `new Set<string>()`.
5. **Loops (for-of)** over `const dir of workspaceDirs`:
   1. Sets `realDir` to `undefined`.
   2. **Runs protected scope** with failure handling:
      1. Mutates state: realDir = fs.realpathSync(dir).
      **On failure** (`any exception`):
         1. Returns `fullSha`.
   3. Sets `rel` to `path.relative(lockDir, realDir).split(path.sep).join("/") || "."`.
   4. **If** `rel === ".." || rel.startsWith("../") || path.isAbsolute(rel)`:
      1. Returns `fullSha`.
   5. Calls `relSet.add(rel)`.
6. Stores as `relKey`: Calls `[...relSet].sort().join("\0")`.
7. Stores as `{ value: persisted, keep: persistSlice }`: Calls `lasting(`lock-slice ${lockFile}\0${relKey}`, [lockFile], fullSha)`.
8. **If** `persisted !== undefined`:
   1. Returns `persisted`.
9. Stores as `parsed`: Calls `parsePnpmLock(lockFile, fullSha)`.
10. **If** `!parsed`:
   1. Returns result of: Calls `persistSlice(fullSha)`.
11. Sets `selectedImporters` to `new Set<string>()`.
12. **If** `parsed.importers.has(".")`:
   1. Calls `selectedImporters.add(".")`.
13. **Loops (for-of)** over `const rel of relSet`:
   1. **If** `!parsed.importers.has(rel)`:
      1. Returns result of: Calls `persistSlice(fullSha)`.
   2. Calls `selectedImporters.add(rel)`.
14. Stores as `initialImporters`: Calls `[...selectedImporters].sort()`.
15. Stores as `sliceKey`: Calls `initialImporters.join("\0")`.
16. Stores as `cached`: Calls `parsed.sliceDigests.get(sliceKey)`.
17. **If** `cached`:
   1. Returns result of: Calls `persistSlice(cached)`.
18. Sets `importerQueue` to `[...initialImporters]`.
19. Sets `seenSnaps` to `new Set<string>()`.
20. Sets `queue` to `[]`.
21. Sets `enqueue` to `(pkg: string, ver: string, fromImporter?: string): boolean => { if (ver.startsWith(…`.
22. **Loops (for)** over `let i = 0; i < importerQueue.length; i++`:
   1. Sets `imp` to `importerQueue[i]`.
   2. **Loops (for-of)** over `const [pkg, ver] of parsed.importers.get(imp)!.deps`:
      1. **If** `!enqueue(pkg, ver, imp)`:
         1. Returns result of: Calls `persistSlice(fullSha)`.
23. Sets `seenPkgs` to `new Set<string>()`.
24. **Loops (for)** over `let i = 0; i < queue.length; i++`:
   1. Sets `snapKey` to `queue[i]`.
   2. Stores as `snap`: Calls `parsed.snapshots.get(snapKey)`.
   3. Stores as `paren`: Calls `snapKey.indexOf("(", 1)`.
   4. Sets `baseKey` to `paren >= 0 ? snapKey.slice(0, paren) : snapKey`.
   5. **If** `!parsed.packages.has(baseKey)`:
      1. Returns result of: Calls `persistSlice(fullSha)`.
   6. Calls `seenPkgs.add(baseKey)`.
   7. **Loops (for-of)** over `const [dep, ver] of snap.deps`:
      1. **If** `!enqueue(dep, ver)`:
         1. Returns result of: Calls `persistSlice(fullSha)`.
25. Stores as `hash`: Calls `createHash("sha256").update("pnpm-lock-slice-v1\0").update(parsed.headerDigest)`.
26. **Loops (for-of)** over `const imp of [...selectedImporters].sort()`:
   1. Calls `hash.update(`\0I:${imp}\0`).update(parsed.importers.get(imp)!.block)`.
27. **Loops (for-of)** over `const snapKey of [...seenSnaps].sort()`:
   1. Calls `hash.update(`\0S:${snapKey}\0`).update(parsed.snapshots.get(snapKey)!.block)`.
28. **Loops (for-of)** over `const pkgKey of [...seenPkgs].sort()`:
   1. Calls `hash.update(`\0P:${pkgKey}\0`).update(parsed.packages.get(pkgKey)!)`.
29. Stores as `result`: Calls `hash.digest("hex")`.
30. Mutates state: Stores `sliceKey` → `result` in `parsed.sliceDigests`.
31. Returns result of: Calls `persistSlice(result)`.

<details>
<summary>Details & Provenance (`util.ts:L866-L949`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/util.ts:866-949` (offsets `38329..42068`, hash `8d11d54ff83a`)

</details>

### `turboTestConfig` (function)

- **Inputs:** `owner: string`, `workspace?: string`
- **Contract (declared/inferred):** Returns `{ tasks: Record<string, unknown>; globalEnv: unknown; relative: any; } | undefined`

**Execution sequence:**
1. Stores as `configs`: Calls `["turbo.json", "turbo.jsonc"].map((name) => path.join(owner, name)) .filter((file) => f…`.
2. Sets `config` to `configs[0]`.
3. Sets `relative` to `workspace && config && path.relative(workspace, config)`.
4. Sets `data` to `{}`.
5. **If** `config`:
   1. **If** `configs.length !== 1 || !fs.lstatSync(config).isFile()`:
      1. Returns `undefined`.
   2. **If** `relative && (relative.startsWith("..") || path.isAbsolute(relative))`:
      1. Returns `undefined`.
   3. **If** `workspace && relative && fs.realpathSync(config) !== path.join(fs.realpathSync(…`:
      1. Returns `undefined`.
   4. Stores as `key`: Calls `fileDigest(config)`. *(callee intent: SHA-256 hex digest of a file, remembered while its `heldStamp` holds.)*
   5. Stores as `cached`: Calls `turboConfigs.get(key)`.
   6. **If** `cached`:
      1. Mutates state: data = cached.
      **Otherwise:**
         1. Stores as `source`: Calls `readFileWithDigest(config)`. *(callee intent: A file's text and the SHA-256 hex digest of the same bytes, the digest remembered while its `heldStamp` holds.)*
         2. Stores as `parsed`: Calls `tsApi().parseConfigFileTextToJson(config, source.text)`.
         3. **If** `parsed.error || !isRecord(parsed.config)`:
            1. Returns `undefined`.
         4. Mutates state: data = parsed.config.
         5. Calls `putBounded(turboConfigs, 256, source.sha, data)`.
6. Sets `tasks` to `data.tasks === undefined ? {} : data.tasks`.
7. **If** `!isRecord(tasks)`:
   1. Returns `undefined`.
8. Returns `{ tasks, globalEnv: data.globalEnv, relative }`.

<details>
<summary>Details & Provenance (`util.ts:L953-L977`, status: explained)</summary>

- Raw return type: `{ tasks: Record<string, unknown>; globalEnv: unknown; relative: any; } | undefined`
- Source span: `packages/vibestack/src/util.ts:953-977` (offsets `42136..43392`, hash `75681e09ad3b`)

</details>

### `testEnvDigest` (exported function)

- **Inputs:** `owner: string`, `workspace: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `root`: Calls `turboTestConfig(workspace, workspace)`.
   2. Sets `local` to `path.resolve(workspace) === path.resolve(owner) ? root : turboTestConfig(owner, wor…`.
   3. **If** `!root || !local`:
      1. Returns `undefined`.
   4. Sets `name` to `manifest(owner).name`.
   5. Sets `names` to `new Set<string>()`.
   6. Sets `declarations` to `[root.globalEnv]`.
   7. Sets `tasks` to `[root.tasks.test]`.
   8. **If** `local === root`:
      1. Calls `tasks.push(root.tasks["//#test"])`.
      **Otherwise:**
         1. Calls `tasks.push(local.tasks.test)`.
         2. **If** `typeof name === "string"`:
            1. Calls `tasks.push(root.tasks[name + "#test"])`.
   9. **Loops (for-of)** over `const task of tasks`:
      1. **If** `task === undefined`:
         1. **[Opaque expression]** `continue;` (`util.ts:L994`).
      2. **If** `!isRecord(task)`:
         1. Returns `undefined`.
      3. Calls `declarations.push(task.env)`.
   10. **Loops (for-of)** over `const declaration of declarations`:
      1. **If** `declaration === undefined`:
         1. **[Opaque expression]** `continue;` (`util.ts:L999`).
      2. **If** `!Array.isArray(declaration)`:
         1. Returns `undefined`.
      3. **Loops (for-of)** over `const key of declaration`:
         1. **If** `typeof key !== "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)`:
            1. Returns `undefined`.
         2. Calls `names.add(key)`.
   11. Returns `names.size ? digest(JSON.stringify([...names].sort().map((key) => [key, process.env[key] …`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`util.ts:L979-L1010`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/util.ts:979-1010` (offsets `43394..44688`, hash `4b7dff352464`)

</details>

### `workspaceTestFiles` (exported function)

- **Inputs:** `owner: string`, `workspace?: string`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. **If** `workspace && path.resolve(owner) === path.resolve(workspace)`:
   1. Returns `[]`.
2. **Runs protected scope** with failure handling:
   1. Stores as `config`: Calls `turboTestConfig(owner, workspace)`.
   2. **If** `!config`:
      1. Returns `undefined`.
   3. Sets `{ tasks, relative }` to `config`.
   4. Sets `task` to `tasks.test`.
   5. **If** `task === undefined`:
      1. Returns `[]`.
   6. **If** `!isRecord(task)`:
      1. Returns `undefined`.
   7. **If** `task.inputs === undefined`:
      1. Returns `[]`.
   8. **If** `!Array.isArray(task.inputs) || !task.inputs.every((value): value is string => t…`:
      1. Returns `undefined`.
   9. Stores as `patterns`: Calls `task.inputs.filter((value) => value.includes("$TURBO_ROOT$"))`.
   10. **If** `!patterns.length`:
      1. Returns `[]`.
   11. **If** `!workspace || !relative`:
      1. Returns `undefined`.
   12. Stores as `root`: Calls `path.resolve(workspace)`.
   13. Sets `files` to `new Set([relative.split(path.sep).join("/")])`.
   14. **Loops (for-of)** over `const pattern of patterns`:
      1. **If** `!pattern.startsWith("$TURBO_ROOT$/")`:
         1. Returns `undefined`.
      2. Stores as `segments`: Calls `pattern.slice("$TURBO_ROOT$/".length).split("/")`.
      3. **If** `!segments.every((part) => /^[\w@-][\w@.-]*$|^\*(?:\.[\w.-]+)?$|^\*\*$/u.test(pa…`:
         1. Returns `undefined`.
      4. Stores as `leaf`: Calls `segments.pop()`.
      5. Sets `recursive` to `segments.at(-1) === "**"`.
      6. **If** `recursive`:
         1. Calls `segments.pop()`.
      7. **If** `!leaf || leaf === "**" || segments.some((part) => part.includes("*") && part !=…`:
         1. Returns `undefined`.
      8. **If** `recursive && !segments.length`:
         1. Returns `undefined`.
      9. Sets `visit` to `(dir: string, depth: number): void => { const part = segments[depth]; for (const en…`.
      10. Calls `visit(root, 0)`.
   15. Returns result of: Calls `[...files].sort()`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`util.ts:L1012-L1060`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/util.ts:1012-1060` (offsets `44690..47138`, hash `fc117456c82b`)

</details>

### `prosePattern` (function)

- **Author intent (jsdoc):** What no test reads: a spec's prose and its Quint copy, and the prose `spec init` and these tools keep for people and agents at a package's top.
- **Inputs:** `specDir: string`
- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Stores as `pattern`: Calls `prosePatterns.get(specDir)`.
2. **If** `!pattern`:
   1. Mutates state: pattern = new RegExp(`^${escapeRegex(specDir)}/.*\\.md$|^gen/[^/]*\\.….
   2. Mutates state: Stores `specDir` → `pattern` in `prosePatterns`.
3. Returns `pattern`.

<details>
<summary>Details & Provenance (`util.ts:L1064-L1071`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `packages/vibestack/src/util.ts:1064-1071` (offsets `47340..47642`, hash `d1680f4c1cc7`)

</details>

### `workspacePackages` (exported function)

- **Author intent (jsdoc):** A package and the workspace packages it depends on by `fields`, and theirs, each once: by its real directory and the name it is depended on by.
- **Inputs:** `root: string`, `observe?: (directory: string) => void`, `fields: string[]`
- **Contract (declared/inferred):** Returns `{ directory: string; name: string; }[]`

**Execution sequence:**
1. Sets `found` to `new Map<string, string>()`.
2. Sets `pending` to `[{ directory: root, name: "." }]`.
3. **Loops (for-of)** over `const { directory, name } of pending`:
   1. Stores as `from`: Calls `fs.realpathSync(directory)`.
   2. **If** `found.has(from)`:
      1. **[Opaque expression]** `continue;` (`util.ts:L1079`).
   3. Mutates state: Stores `from` → `name` in `found`.
   4. Calls `observe?.(from)`.
   5. Stores as `pkg`: Calls `manifest(from)`. *(callee intent: A package's package.json, or nothing where it has none.)*
   6. **Loops (for-of)** over `const [dependency, version] of Object.entries<unknown>(Object.assign({}, ...fiel…`:
      1. Stores as `at`: Calls `path.join(from, "node_modules", dependency)`.
      2. **If** `String(version).startsWith("workspace:") && fs.existsSync(at)`:
         1. Calls `pending.push({ directory: at, name: dependency })`.
4. Returns result of: Calls `[...found].map(([directory, name]) => ({ directory, name }))`.

<details>
<summary>Details & Provenance (`util.ts:L1074-L1089`, status: explained)</summary>

- Raw return type: `{ directory: string; name: string; }[]`
- Source span: `packages/vibestack/src/util.ts:1074-1089` (offsets `47795..48746`, hash `4542266849a2`)

</details>

### `testNodePath` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `raw` to `process.env.NODE_PATH ?? ""`.
2. **If** `!raw || !/^(?:pnpm exec )?vitest run(?: [\w./:=@-]+)*$/.test(packageScripts(roo…`:
   1. Returns `raw`.
3. Stores as `bin`: Calls `localBin("vitest", root)`.
4. Stores as `vitest`: Calls `packageLocation("vitest", root)`.
5. **If** `!bin || !vitest`:
   1. Returns `raw`.
6. Stores as `prefix`: Calls `[path.join(vitest, "node_modules"), path.dirname(vitest), path.resolve(vitest, "../../.…`.
7. **If** `raw !== prefix && !raw.startsWith(prefix + path.delimiter)`:
   1. Returns `raw`.
8. Sets `assignment` to `process.platform === "win32" ? `@SET "NODE_PATH=${prefix};%NODE_PATH%"` : `export N…`.
9. **Runs protected scope** with failure handling:
   1. **If** `!fs.readFileSync(bin, "utf8").split(/\r?\n/).some((line) => line.trim() === ass…`:
      1. Returns `raw`.
   **On failure** (`any exception`):
      1. Returns `raw`.
10. Sets `value` to `raw`.
11. **Loops (while)** over `value === prefix || value.startsWith(prefix + path.delimite…`:
   1. Mutates state: value = value.slice(prefix.length + 1).
12. Returns `value`.

<details>
<summary>Details & Provenance (`util.ts:L1091-L1108`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/util.ts:1091-1108` (offsets `48748..49732`, hash `8ba87d20581d`)

</details>

### `nodeTestEnvironment` (exported function)

- **Inputs:** `nodePath: any`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `JSON.stringify([ process.versions.node, process.platform, process.arch, process.env.NOD…`.

<details>
<summary>Details & Provenance (`util.ts:L1110-L1116`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/util.ts:1110-1116` (offsets `49734..50103`, hash `a233b731ffec`)

</details>

### `testInputs` (exported function)

- **Author intent (jsdoc):** A fingerprint of what a package's tests or its typecheck read: its files but `PROSE` and the simulations' traces, and the top of its gen/ (an owner's is mirrored from the root's), the fixtures nested under its test/, the workspace packages it depends on, the lock file and the fuzzing budget. Of a workspace package depended on, only what a dependent can load: not its spec/, Markdown outside fixtures/, tests, drivers, traces or counterexamples, nor the packages nested in it, nor its gen/ unless its scripts or its manifest reach into it, nor what git ignores unless it names it (`dependencyFiles`).
- **Inputs:** `root: string`, `mode: TestProfile`, `read: Inputs`, `options?: { fresh?: boolean }`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `environment` to `read === "types" ? "" : nodeTestEnvironment(read === "tests" ? testNodePath(root) :…`.
2. Returns result of: Calls `packageInputs(root, mode, read, environment, options?.fresh)`.

<details>
<summary>Details & Provenance (`util.ts:L1125-L1128`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/util.ts:1125-1128` (offsets `50730..51068`, hash `919b32b71c47`)

</details>

### `packageInputs` (function)

- **Inputs:** `root: string`, `mode: TestProfile`, `read: Inputs`, `environment: string`, `fresh?: boolean`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `read === "tests"`:
   1. Stores as `{ lock }`: Calls `packageManager(root)`. *(callee intent: The package manager a package declares, or whose lock file sits in it or a directory above it, up to the repository or workspace root.)*
   2. Stores as `declared`: Calls `testEnvDigest(root, lock && path.dirname(lock))`.
   3. **If** `declared === undefined`:
      1. Returns `undefined`.
   4. **If** `declared`:
      1. Mutates state: environment += "\0" + declared.
2. Stores as `memo`: Calls `currentCheckMemo()`.
3. Sets `memoKey` to `memo && !fresh ? `${path.resolve(root)}\0${mode}\0${read}\0${environment}` : undefi…`.
4. **If** `memoKey && memo!.testInputs.has(memoKey)`:
   1. Returns result of: Calls `memo!.testInputs.get(memoKey)`.
5. Sets `needsEvaluator` to `(read === "tests" || read === "driver") && packageRunsFormalTools(root, read === "d…`.
6. Sets `evaluator` to `needsEvaluator ? evaluatorIdentity(root) : undefined`.
7. **If** `needsEvaluator && !evaluator`:
   1. Returns `undefined`.
8. Stores as `hash`: Calls `createHash("sha256").update(JSON.stringify(["tests-v8", read, process.versions.node, pr…`.
9. Calls `hash.update(environment)`.
10. Stores as `{ lock }`: Calls `packageManager(root)`. *(callee intent: The package manager a package declares, or whose lock file sits in it or a directory above it, up to the repository or workspace root.)*
11. Sets `parent` to `lock && path.dirname(lock)`.
12. **If** `parent && path.resolve(root) !== path.resolve(parent)`:
   1. Calls `hash.update(JSON.stringify(["workspace", fileDigestIfExists(path.join(parent, "vibestac…`.
   2. **If** `read === "tests" && packageScripts(parent).test === `pnpm --filter ${manifest(r…`:
      1. Stores as `shared`: Calls `packageInputs(parent, mode, read, environment, fresh)`.
      2. **If** `!shared`:
         1. Returns `undefined`.
      3. Calls `hash.update(shared)`.
13. Sets `externalGen` to `new Set<string>()`.
14. Sets `served` to `(file: string) => !isTestFile(file) && ![DRIVERS, TRACES, COUNTEREXAMPLES].some((di…`.
15. Sets `update` to `(from: string, file: string, checkGenImport: boolean): boolean => { const full = pa…`.
16. **If** `read === "tests"`:
   1. Stores as `extra`: Calls `workspaceTestFiles(root, parent)`.
   2. **If** `!extra`:
      1. Returns `undefined`.
   3. **If** `parent`:
      1. **Loops (for-of)** over `const file of extra`:
         1. Calls `hash.update(JSON.stringify(["workspace-test-input", file, fileDigest(path.join(parent, …`.
17. Stores as `workspaces`: Calls `workspacePackages(root)`. *(callee intent: A package and the workspace packages it depends on by `fields`, and theirs, each once: by its real directory and the name it is depended on by.)*
18. **Loops (for-of)** over `const { directory: from, name } of workspaces`:
   1. Calls `hash.update(JSON.stringify(name))`.
   2. Sets `own` to `name === "."`.
   3. Sets `specDir` to `loadConfig(from).spec.dir`.
   4. Stores as `prose`: Calls `prosePattern(specDir)`. *(callee intent: What no test reads: a spec's prose and its Quint copy, and the prose `spec init` and these tools keep for people and agents at a package's top.)*
   5. Sets `lockPath` to ``${specDir}/lock.json``.
   6. Sets `reads` to `{ tests: (file) => !prose.test(file) && file !== lockPath && !file.startsWith(`${SI…`.
   7. Sets `keep` to `(file: string) => reads[read](file) && (own || (served(file) && !file.startsWith(`$…`.
   8. Stores as `pkg`: Calls `manifest(from)`. *(callee intent: A package's package.json, or nothing where it has none.)*
   9. **If** `[pkg.dependencies, pkg.devDependencies, pkg.optionalDependencies, pkg.peerDepen…`:
      1. **If** `memoKey`:
         1. Mutates state: Stores `memoKey` → `undefined` in `memo!.testInputs`.
      2. Returns `undefined`.
   10. Sets `gen` to `own || /(?:^|["/.])gen\//.test(JSON.stringify([pkg.exports, pkg.main, pkg.module, p…`.
   11. **Loops (for-of)** over `const file of own ? packageFiles(from, keep, { fixtures: true }…`:
      1. Sets `checkGen` to `!gen && /\.(?:[cm]?[jt]sx?|vibex?)$/.test(file)`.
      2. **If** `update(from, file, checkGen)`:
         1. Mutates state: gen = true.
   12. Sets `top` to `gen && fs.existsSync(path.join(from, "gen")) ? fs.readdirSync(path.join(from, "gen"…`.
   13. **Loops (for-of)** over `const file of top.filter(reads[read])`:
      1. Calls `update(from, file, false)`.
19. **Loops (for-of)** over `const dir of [...externalGen].sort()`:
   1. Calls `hash.update(JSON.stringify(["imported-gen", path.relative(root, dir)]))`.
   2. **If** `!fs.existsSync(dir)`:
      1. **[Opaque expression]** `continue;` (`util.ts:L1209`).
   3. **Loops (for-of)** over `const file of fs.readdirSync(dir, { withFileTypes: true }).filt…`:
      1. Calls `hash.update(JSON.stringify([file, fileDigest(path.join(dir, file))]))`.
20. **If** `lock`:
   1. Calls `hash.update(lockSliceDigest(lock, workspaces.map((w) => w.directory)))`.
21. Stores as `result`: Calls `hash.digest("hex")`.
22. **If** `memoKey`:
   1. Mutates state: Stores `memoKey` → `result` in `memo!.testInputs`.
23. Returns `result`.

<details>
<summary>Details & Provenance (`util.ts:L1130-L1218`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/util.ts:1130-1218` (offsets `51070..56734`, hash `21928330812d`)

</details>

### `testReceipt` (exported function)

- **Author intent (jsdoc):** A successful complete Node test run, also restored by the Turbo test task.
- **Inputs:** `root: string`, `mode: TestProfile`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(root, ".cache", `test-result-${mode}.json`)`.

<details>
<summary>Details & Provenance (`util.ts:L1221`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/util.ts:1221-1221` (offsets `56818..56947`, hash `9d9c8e68a3c5`)

</details>

### `testShardReceipt` (exported function)

- **Author intent (jsdoc):** A successful sharded Node test run receipt for shard `index` of `count`.
- **Inputs:** `root: string`, `mode: TestProfile`, `index: number`, `count: number`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(root, ".cache", `test-result-${mode}-shard-${index}-of-${count}.json`)`.

<details>
<summary>Details & Provenance (`util.ts:L1224-L1225`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/util.ts:1224-1225` (offsets `57029..57211`, hash `b670eb65c6ba`)

</details>

### `hasCompleteTestReceipt` (exported function)

- **Author intent (jsdoc):** True when either an unsharded test receipt or a complete 1..count set of sharded receipts matches `fingerprint`.
- **Inputs:** `root: string`, `mode: TestProfile`, `fingerprint: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `data`: Calls `JSON.parse(fs.readFileSync(testReceipt(root, mode), "utf8"))`.
   2. **If** `data.fingerprint === fingerprint && data.shard === undefined`:
      1. Returns `true`.
   **On failure** (`any exception`): handles via `undefined`.
2. Stores as `cacheDir`: Calls `path.join(root, ".cache")`.
3. Sets `files` to `undefined`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: files = fs.readdirSync(cacheDir).
   **On failure** (`any exception`):
      1. Returns `false`.
5. Sets `prefix` to ``test-result-${mode}-shard-``.
6. Sets `shardPattern` to `new RegExp(`^${escapeRegex(prefix)}(\\d+)-of-(\\d+)\\.json$`)`.
7. Sets `matchedByCount` to `new Map<number, Set<number>>()`.
8. **Loops (for-of)** over `const file of files`:
   1. Stores as `m`: Calls `shardPattern.exec(file)`.
   2. **If** `!m`:
      1. **[Opaque expression]** `continue;` (`util.ts:L1241`).
   3. Stores as `index`: Calls `Number(m[1])`.
   4. Stores as `count`: Calls `Number(m[2])`.
   5. **If** `!Number.isInteger(index) || !Number.isInteger(count) || count < 1 || index < 1 …`:
      1. **[Opaque expression]** `continue;` (`util.ts:L1244`).
   6. **Runs protected scope** with failure handling:
      1. Stores as `data`: Calls `JSON.parse(fs.readFileSync(path.join(cacheDir, file), "utf8"))`.
      2. **If** `data.fingerprint !== fingerprint || data.shard?.index !== index || data.shard?.…`:
         1. **[Opaque expression]** `continue;` (`util.ts:L1250`).
      3. Stores as `seen`: Calls `matchedByCount.get(count)`.
      4. **If** `!seen`:
         1. Mutates state: seen = new Set().
         2. Mutates state: Stores `count` → `seen` in `matchedByCount`.
      5. Calls `seen.add(index)`.
      6. **If** `seen.size === count`:
         1. Returns `true`.
      **On failure** (`any exception`): handles via `undefined`.
9. Returns `false`.

<details>
<summary>Details & Provenance (`util.ts:L1228-L1258`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/util.ts:1228-1258` (offsets `57333..58864`, hash `e9da5c774183`)

</details>

### `typecheckReceipt` (exported function)

- **Author intent (jsdoc):** A successful typecheck receipt written by a standalone typecheck task (e.g. Turbo `typecheck`).
- **Inputs:** `root: string`, `compiler: "vibelang" | "tsc"`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(root, ".cache", `typecheck-result-${compiler}.json`)`.

<details>
<summary>Details & Provenance (`util.ts:L1261-L1262`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/util.ts:1261-1262` (offsets `58969..59127`, hash `b465cfe6e640`)

</details>

### `writeTypecheckReceipt` (exported function)

- **Inputs:** `root: string`, `compiler: "vibelang" | "tsc"`, `readFiles?: readonly string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `inputs`: Calls `testInputs(root, "normal", "types")`. *(callee intent: A fingerprint of what a package's tests or its typecheck read: its files but `PROSE` and the simulations' traces, and the top of its gen/ (an owner's is mirrored from the root's), the fixtures nested under its test/, the workspace packages it depends on, the lock file and the fuzzing budget. Of a workspace package depended on, only what a dependent can load: not its spec/, Markdown outside fixtures/, tests, drivers, traces or counterexamples, nor the packages nested in it, nor its gen/ unless its scripts or its manifest reach into it, nor what git ignores unless it names it (`dependencyFiles`).)*
2. **If** `inputs === undefined`:
   1. Returns `false`.
3. Stores as `snapshot`: Calls `configuredSnapshot(root)`. *(callee intent: What a package's tsconfig.json names: itself, the configurations it extends and the files it includes, VibeLang's among them, plus the paths whose stat stamps guard skipping `tsconfig` parsing on warm checks.)*
4. Stores as `configured`: Calls `snapshot.files.map((file) => [path.relative(root, file), fileDigestIfExists(file)])`.
5. Stores as `read`: Calls `readFiles?.map((file) => [path.relative(root, file), fileDigestIfExists(file)])`.
6. Calls `writeWhole(typecheckReceipt(root, compiler), JSON.stringify({ format: "typecheck-receip…`.
7. Returns `true`.

<details>
<summary>Details & Provenance (`util.ts:L1264-L1279`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/util.ts:1264-1279` (offsets `59129..59903`, hash `90ce7f103649`)

</details>

### `readValidTypecheckReceipt` (exported function)

- **Inputs:** `root: string`, `compiler: "vibelang" | "tsc"`, `inputs: string`
- **Contract (declared/inferred):** Returns `{ safeSkip: boolean; configuredFiles: string[]; } | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `raw`: Calls `JSON.parse(fs.readFileSync(typecheckReceipt(root, compiler), "utf8"))`.
   2. **If** `raw.format !== "typecheck-receipt-v1" || raw.compiler !== compiler || raw.finge…`:
      1. Returns `undefined`.
   3. Sets `saved` to `[]`.
   4. **Loops (for-of)** over `const item of raw.configured`:
      1. **If** `!Array.isArray(item) || item.length !== 2 || typeof item[0] !== "string" || typ…`:
         1. Returns `undefined`.
      2. Calls `saved.push([item[0], item[1]])`.
   5. **If** `raw.read !== undefined`:
      1. **If** `!Array.isArray(raw.read)`:
         1. Returns `undefined`.
      2. **Loops (for-of)** over `const item of raw.read`:
         1. **If** `!Array.isArray(item) || item.length !== 2 || typeof item[0] !== "string" || typ…`:
            1. Returns `undefined`.
         2. **If** `fileDigestIfExists(path.join(root, item[0])) !== item[1]`:
            1. Returns `undefined`.
   6. Stores as `snapshot`: Calls `configuredSnapshot(root)`. *(callee intent: What a package's tsconfig.json names: itself, the configurations it extends and the files it includes, VibeLang's among them, plus the paths whose stat stamps guard skipping `tsconfig` parsing on warm checks.)*
   7. Stores as `current`: Calls `snapshot.files.map((file) => [path.relative(root, file), fileDigestIfExists(file)])`.
   8. **If** `saved.length !== current.length`:
      1. Returns `undefined`.
   9. **Loops (for)** over `let i = 0; i < saved.length; i++`:
      1. **If** `saved[i]![0] !== current[i]![0] || saved[i]![1] !== current[i]![1]`:
         1. Returns `undefined`.
   10. Returns `{ safeSkip: snapshot.safeSkip && raw.safeSkip === true, configuredFiles: snapshot.files }`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`util.ts:L1281-L1320`, status: explained)</summary>

- Raw return type: `{ safeSkip: boolean; configuredFiles: string[]; } | undefined`
- Source span: `packages/vibestack/src/util.ts:1281-1320` (offsets `59905..61654`, hash `8715a1bfcce7`)

</details>

### `withSpecDir` (exported function)

- **Inputs:** `specDir: string`, `run: () => T`
- **Contract (declared/inferred):** Returns `T`

**Execution sequence:**
1. Returns result of: Calls `specDirContext.run(specDir, run)`.

<details>
<summary>Details & Provenance (`util.ts:L1323`, status: explained)</summary>

- Raw return type: `T`
- Source span: `packages/vibestack/src/util.ts:1323-1323` (offsets `61712..61813`, hash `9646866420a0`)

</details>

### `citationMatcher` (function)

- **Inputs:** `specDir: string`
- **Contract (declared/inferred):** Returns `{ prefix: RegExp; test: RegExp; }`

**Execution sequence:**
1. Stores as `entry`: Calls `citationMatchers.get(specDir)`.
2. **If** `!entry`:
   1. Sets `source` to ``(?<![\\w/.-])(${escapeRegex(specDir)}\\/${CITED_SPEC_PATH}), "``.
   2. Mutates state: entry = { prefix: new RegExp(source, "g"), test: new RegExp(source ….
   3. Mutates state: Stores `specDir` → `entry` in `citationMatchers`.
3. Returns `entry`.

<details>
<summary>Details & Provenance (`util.ts:L1328-L1336`, status: explained)</summary>

- Raw return type: `{ prefix: RegExp; test: RegExp; }`
- Source span: `packages/vibestack/src/util.ts:1328-1336` (offsets `62045..62390`, hash `bdc72dc74c67`)

</details>

### `ActiveCitationRegExp.test` (method)

- **Inputs:** `input: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `citationMatcher(specDirContext.getStore() ?? "spec").test.test(input)`.

<details>
<summary>Details & Provenance (`util.ts:L1342-L1344`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/util.ts:1342-1344` (offsets `62508..62633`, hash `e7d01fff07f4`)

</details>

### `HAS_CITATION` (exported value)

- **Author intent (jsdoc):** Where code cites a story or rule (AGENTS.md, "Tests").
- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Sets `HAS_CITATION` to `new ActiveCitationRegExp()`.

<details>
<summary>Details & Provenance (`util.ts:L1348`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `packages/vibestack/src/util.ts:1348-1348` (offsets `62699..62762`, hash `2a2b5d34c3e1`)

</details>

### `citationHeading` (exported function)

- **Inputs:** `row: Citation`, `targets?: Pick<ReadonlySet<string>, "has">`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `row.literalHeading && (!targets || targets.has(row.spec + "\0" + row.literalHeading)) ? r…`.

<details>
<summary>Details & Provenance (`util.ts:L1351-L1352`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/util.ts:1351-1352` (offsets `62954..63171`, hash `544f7aa2a29d`)

</details>

### `citationKey` (exported function)

- **Inputs:** `row: Citation`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `row.spec + "\0" + citationHeading(row)`.

<details>
<summary>Details & Provenance (`util.ts:L1353`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/util.ts:1353-1353` (offsets `63172..63257`, hash `4618fe9b2ab3`)

</details>

### `scriptCitationRanges` (function)

- **Inputs:** `file: string`, `text: string`, `script?: ScriptRegistration`
- **Contract (declared/inferred):** Returns `CitationRange[]`

**Execution sequence:**
1. Sets `tokens` to `script?.tokens ?? tokenize(text, file)`.
2. **If** `!tokens`:
   1. Returns `[]`.
3. Sets `titles` to `new Set<number>()`.
4. **If** `script || isTestFile(file)`:
   1. **Loops (for-of)** over `const { open } of script?.blocks ?? scriptTests(tokens).blocks`:
      1. **If** `/^['"\x60]/.test(tokens[open + 1]?.text ?? "")`:
         1. Calls `titles.add(open + 1)`.
5. Sets `ranges` to `[]`.
6. Sets `last` to `0`.
7. **Loops (for-of)** over `const [index, token] of tokens.entries()`:
   1. **If** `token.start > last`:
      1. Calls `ranges.push([last, token.start])`.
   2. **If** `titles.has(index)`:
      1. Calls `ranges.push([token.start, token.start + token.text.length, true])`.
   3. Mutates state: last = token.start + token.text.length.
8. **If** `last < text.length`:
   1. Calls `ranges.push([last, text.length])`.
9. Returns `ranges`.

<details>
<summary>Details & Provenance (`util.ts:L1355-L1373`, status: explained)</summary>

- Raw return type: `CitationRange[]`
- Source span: `packages/vibestack/src/util.ts:1355-1373` (offsets `63324..64137`, hash `94d1dedbde6d`)

</details>

### `unescapeTitle` (function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `{ text: string; offset: (index: number, edge: "start" | "end") => number; }`

**Execution sequence:**
1. Stores as `ts`: Calls `tsApi()`. *(callee intent: Load TypeScript lazily so commands that never touch it skip its startup cost.)*
2. Stores as `scanner`: Calls `ts.createScanner(ts.ScriptTarget.Latest, true)`.
3. Sets `shifts` to `[]`.
4. Sets `width` to `0`.
5. Stores as `text`: Calls `raw.replace(/\\(?:u\{[\da-fA-F]+\}|u[\da-fA-F]{4}|x[\da-fA-F]{2}|\r\n|[\s\S])/g, (escap…`.
6. **Defines helper** `offset(index, edge)`:
   1. Stores as `shift`: Calls `shifts.findLast(({ at, continuation }) => at < index || at === index && (!continuation …`.
   2. Returns `index + (shift?.width ?? 0)`.
7. Returns `{ text, offset }`.

<details>
<summary>Details & Provenance (`util.ts:L1375-L1393`, status: explained)</summary>

- Raw return type: `{ text: string; offset: (index: number, edge: "start" | "end") => number; }`
- Source span: `packages/vibestack/src/util.ts:1375-1393` (offsets `64139..65006`, hash `9ca618e89285`)

</details>

### `jvmSource` (exported function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `{ comments: CitationRange[]; code: string; }`

**Execution sequence:**
1. Sets `comments` to `[]`.
2. Stores as `code`: Calls `text.replace(/"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\/[^\n]*|\/\*[\s…`.
3. Returns `{ comments, code }`.

<details>
<summary>Details & Provenance (`util.ts:L1395-L1402`, status: explained)</summary>

- Raw return type: `{ comments: CitationRange[]; code: string; }`
- Source span: `packages/vibestack/src/util.ts:1395-1402` (offsets `65008..65384`, hash `eab9d7bfda36`)

</details>

### `citationMatches` (function)

- **Inputs:** `file: string`, `text: string`, `specDir: string`, `includeDocs: boolean`, `script?: ScriptRegistration`
- **Contract (declared/inferred):** Returns `{ start: number; end: number; citation: Citation; }[]`

**Execution sequence:**
1. Sets `found` to `[]`.
2. **If** `!text.includes(specDir + "/")`:
   1. Returns `found`.
3. Sets `ranges` to `undefined`.
4. **If** `file.endsWith(".rs")`:
   1. Mutates state: ranges = rustLex(text).comments.
   **Otherwise:**
      1. **If** `/\.(?:java|kt)$/.test(file)`:
         1. Mutates state: ranges = jvmSource(text).comments.
         **Otherwise:**
            1. **If** `file.endsWith(".py")`:
               1. Stores as `{ comments, docstrings }`: Calls `scanPythonLines(text.split("\n"))`.
               2. Mutates state: ranges = includeDocs ? [...comments, ...docstrings].sort(([a], [b]) ….
               **Otherwise:**
                  1. **If** `/\.(?:[cm]?[jt]sx?|vibex?)$/i.test(file)`:
                     1. Mutates state: ranges = scriptCitationRanges(file, text, script).
                     **Otherwise:**
                        1. Mutates state: ranges = [[0, text.length]].
5. Sets `pattern` to `citationMatcher(specDir).prefix`.
6. Sets `line` to `1`.
7. Sets `pos` to `0`.
8. **Loops (for-of)** over `const [from, to, title] of ranges`:
   1. Stores as `part`: Calls `text.slice(from, to)`.
   2. **If** `!part.includes(specDir + "/")`:
      1. **[Opaque expression]** `continue;` (`util.ts:L1420`).
   3. Sets `decoded` to `title && part.includes("\\") ? unescapeTitle(part) : undefined`.
   4. **Loops (for-of)** over `const row of (decoded?.text ?? part).matchAll(/[^\n]+/g)`:
      1. Sets `prefixes` to `[...row[0].matchAll(pattern)]`.
      2. **Loops (for-of)** over `const [i, match] of prefixes.entries()`:
         1. Sets `offset` to `match.index + match[0].length`.
         2. Stores as `quoted`: Calls `quotedHeading.exec(row[0].slice(offset, prefixes[i + 1]?.index))`.
         3. **If** `!quoted`:
            1. **[Opaque expression]** `continue;` (`util.ts:L1427`).
         4. Sets `index` to `row.index + match.index`.
         5. Sets `limit` to `row.index + offset + quoted[0].length`.
         6. Sets `start` to `from + (decoded?.offset(index, "start") ?? index)`.
         7. Sets `end` to `from + (decoded?.offset(limit, "end") ?? limit)`.
         8. **Loops (while)** over `pos < start`:
            1. **If** `text[pos++] === "\n"`:
               1. Mutates state: Increments `line`.
         9. Sets `literalHeading` to `quoted[1]`.
         10. Stores as `heading`: Calls `literalHeading.replace(/\\(["\\])/g, "$1")`.
         11. Calls `found.push({ start, end, citation: { at: file + ":" + line, spec: match[1], heading, ..…`.
9. Returns `found`.

<details>
<summary>Details & Provenance (`util.ts:L1404-L1440`, status: explained)</summary>

- Raw return type: `{ start: number; end: number; citation: Citation; }[]`
- Source span: `packages/vibestack/src/util.ts:1404-1440` (offsets `65386..67406`, hash `d56b63044e4a`)

</details>

### `fileCitationSpans` (exported function)

- **Inputs:** `file: string`, `text: string`, `specDir: string`, `script?: ScriptRegistration`
- **Contract (declared/inferred):** Returns `{ start: number; end: number; citation: Citation; }[]`

**Execution sequence:**
1. Returns result of: Calls `citationMatches(file, text, specDir, false, script)`.

<details>
<summary>Details & Provenance (`util.ts:L1442-L1444`, status: explained)</summary>

- Raw return type: `{ start: number; end: number; citation: Citation; }[]`
- Source span: `packages/vibestack/src/util.ts:1442-1444` (offsets `67408..67581`, hash `9e25c489b48e`)

</details>

### `fileCitations` (exported function)

- **Inputs:** `file: string`, `text: string`, `specDir: any`
- **Contract (declared/inferred):** Returns `Citation[]`

**Execution sequence:**
1. Returns result of: Calls `citationMatches(file, text, specDir, true).map(({ citation }) => citation)`.

<details>
<summary>Details & Provenance (`util.ts:L1446-L1448`, status: explained)</summary>

- Raw return type: `Citation[]`
- Source span: `packages/vibestack/src/util.ts:1446-1448` (offsets `67583..67788`, hash `c5ecccc4d5e2`)

</details>

### `cachedFileCitations` (exported function)

- **Inputs:** `displayFile: string`, `absFile: string`, `specDir: any`
- **Contract (declared/inferred):** Returns `Citation[]`

**Execution sequence:**
1. Stores as `stat`: Calls `fs.statSync(absFile, { bigint: true, throwIfNoEntry: false })`.
2. **If** `!stat`:
   1. Returns `[]`.
3. Stores as `at`: Calls `heldStamp(stat)`. *(callee intent: A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.)*
4. Sets `cacheKey` to ``${absFile}\0${specDir}\0${displayFile}``.
5. Stores as `cached`: Calls `citationsCache.get(cacheKey)`.
6. **If** `cached && cached.stamp === at`:
   1. Calls `putBounded(citationsCache, CITATIONS_CACHE_LIMIT, cacheKey, cached)`.
   2. Returns `cached.items`.
7. Stores as `{ text }`: Calls `readFileWithDigest(absFile)`. *(callee intent: A file's text and the SHA-256 hex digest of the same bytes, the digest remembered while its `heldStamp` holds.)*
8. Stores as `items`: Calls `fileCitations(displayFile, text, specDir)`.
9. **If** `at !== undefined`:
   1. Calls `putBounded(citationsCache, CITATIONS_CACHE_LIMIT, cacheKey, { stamp: at, items })`.
10. Returns `items`.

<details>
<summary>Details & Provenance (`util.ts:L1449-L1463`, status: explained)</summary>

- Raw return type: `Citation[]`
- Source span: `packages/vibestack/src/util.ts:1449-1463` (offsets `67789..68536`, hash `25bdcab14887`)

</details>

### `citations` (exported function)

- **Author intent (jsdoc):** Every citation in the code of `dirs`, which are `codeDirs` (all of them unless given): an owner cites as the root does.
- **Inputs:** `root: string`, `dirs: string[]`
- **Contract (declared/inferred):** Returns `Citation[]`

**Execution sequence:**
1. Sets `specDir` to `loadConfig(root).spec.dir`.
2. Returns result of: Calls `dirs.flatMap((dir) => packageCode(path.join(root, dir)) .flatMap((f) => cachedFileCitat…`.

<details>
<summary>Details & Provenance (`util.ts:L1466-L1470`, status: explained)</summary>

- Raw return type: `Citation[]`
- Source span: `packages/vibestack/src/util.ts:1466-1470` (offsets `68665..68943`, hash `bfc3d9effd3f`)

</details>

### `citationTargets` (exported function)

- **Inputs:** `specs: readonly Pick<Spec, "file" | "stories" | "rules…`
- **Contract (declared/inferred):** Returns `Map<string, string[]>`

**Execution sequence:**
1. Sets `valid` to `new Map<string, string[]>()`.
2. Sets `add` to `(spec: string, title: string, key: string) => { const target = spec + "\0" + title;…`.
3. **Loops (for-of)** over `const s of specs`:
   1. **Loops (for-of)** over `const t of s.stories`:
      1. Calls `add(s.file, t.title, t.title)`.
   2. **Loops (for-of)** over `const r of s.rules`:
      1. Calls `add(s.file, heading(r), r.key)`.
      2. Calls `add(s.file, r.key, r.key)`.
4. Returns `valid`.

<details>
<summary>Details & Provenance (`util.ts:L1472-L1488`, status: explained)</summary>

- Raw return type: `Map<string, string[]>`
- Source span: `packages/vibestack/src/util.ts:1472-1488` (offsets `68945..69500`, hash `b18e748ec077`)

</details>

### `missingCitations` (exported function)

- **Inputs:** `specs: Spec[]`, `found: Citation[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `valid`: Calls `citationTargets(specs)`.
2. Sets `issues` to `[]`.
3. **Loops (for-of)** over `const c of found`:
   1. Stores as `title`: Calls `citationHeading(c, valid)`.
   2. Stores as `keys`: Calls `valid.get(c.spec + "\0" + title)`.
   3. Sets `citation` to `c.at + " " + c.spec + ', "' + title + '"'`.
   4. **If** `!keys`:
      1. Calls `issues.push(citation)`.
      **Otherwise:**
         1. **If** `keys.length > 1`:
            1. Calls `issues.push(citation + " is ambiguous. Cite the full heading " + keys.map((key) => JSON…`.
4. Returns `issues`.

<details>
<summary>Details & Provenance (`util.ts:L1490-L1501`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/util.ts:1490-1501` (offsets `69502..70049`, hash `94836165e306`)

</details>

### `danglingCitations` (exported function)

- **Author intent (jsdoc):** Every citation in a package's code whose heading is no story or rule of that spec, as `file:line  citation`.
- **Inputs:** `root: string`, `specs: Spec[]`, `dir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `missingCitations(specs, citations(root, [dir]))`.

<details>
<summary>Details & Provenance (`util.ts:L1503`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/util.ts:1503-1503` (offsets `70166..70300`, hash `212a57d1db84`)

</details>

### `UNREAD` (exported value)

- **Author intent (jsdoc):** A directory no stage reads in a package: build output, dependencies, saved explorations and hidden directories.
- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Sets `UNREAD` to `/^(node_modules|dist|build|out|coverage|storybook-static|__traces__|__screenshots__…`.

<details>
<summary>Details & Provenance (`util.ts:L1506`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `packages/vibestack/src/util.ts:1506-1506` (offsets `70421..70570`, hash `9cbf47eca84f`)

</details>

### `packageFiles` (exported function)

- **Author intent (jsdoc):** A package's files under `dir` that `keep` accepts, as paths from it: not gen/, build output, dependencies, hidden directories (such as `.cache/`), `.DS_Store` or the worktree registry, nor the packages nested in it, which are checked on their own, except, with `fixtures`, those under a test/ directory, which its tests read; and in no directory `enters` refuses.
- **Inputs:** `root: string`, `keep: (file: string) => boolean`, `{ dir = "", fixtures = false, e…: { dir?: string; fixtures?: boolean; enters?: (d…`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. Sets `declaredOwners` to `undefined`.
3. Sets `specDir` to `"spec"`.
4. **If** `fs.existsSync(path.join(root, "vibestack.json")) || fs.existsSync(path.join(roo…`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `cfg`: Calls `loadConfig(root)`.
      2. Mutates state: specDir = cfg.spec.dir.
      3. Stores as `owners`: Calls `Object.values(cfg.spec.owners).filter(Boolean)`.
      4. **If** `owners.length`:
         1. Mutates state: declaredOwners = new Set(owners).
      **On failure** (`any exception`): handles via `undefined`.
5. Stores as `cargoMembers`: Calls `cargoWorkspaceMemberDirs(root)`.
6. Sets `walk` to `(current: string) => { for (const e of fs.readdirSync(path.join(root, current), { w…`.
7. Calls `walk(dir)`.
8. Returns result of: Calls `out.sort()`.

<details>
<summary>Details & Provenance (`util.ts:L1513-L1547`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/util.ts:1513-1547` (offsets `70953..72820`, hash `2a25c3de2fd8`)

</details>

### `CODE_EXT` (exported value)

- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Sets `CODE_EXT` to `/\.(?:[cm]?[jt]sx?|vibex?|rs|py|sol|swift|kt|java)$/`.

<details>
<summary>Details & Provenance (`util.ts:L1548`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `packages/vibestack/src/util.ts:1548-1548` (offsets `72821..72898`, hash `2b7d5b892656`)

</details>

### `isCodeFile` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `CODE_EXT.test(file) && !SIDECAR.test(file) && !/(?:^|\/)generated\/stories\//.test(file)`.

<details>
<summary>Details & Provenance (`util.ts:L1549`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/util.ts:1549-1549` (offsets `72899..73025`, hash `6b5f0b925a1f`)

</details>

### `packageCode` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `tools`: Calls `path.relative(fs.realpathSync.native(root), import.meta.dirname).split(path.sep).join("…`.
2. Returns result of: Calls `packageFiles(root, isCodeFile, { enters: (dir) => dir !== tools })`. *(callee intent: A package's files under `dir` that `keep` accepts, as paths from it: not gen/, build output, dependencies, hidden directories (such as `.cache/`), `.DS_Store` or the worktree registry, nor the packages nested in it, which are checked on their own, except, with `fixtures`, those under a test/ directory, which its tests read; and in no directory `enters` refuses.)*

<details>
<summary>Details & Provenance (`util.ts:L1550-L1553`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/util.ts:1550-1553` (offsets `73026..73266`, hash `a1ac7e81c0e8`)

</details>

### `findGitTopLevel` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `dir` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: dir = fs.realpathSync(path.resolve(root)).
   **On failure** (`any exception`):
      1. Mutates state: dir = path.resolve(root).
3. **Loops (for)** over `; ; `:
   1. **If** `fs.lstatSync(path.join(dir, ".git"), { throwIfNoEntry: false })`:
      1. Returns `dir`.
   2. Stores as `parent`: Calls `path.dirname(dir)`.
   3. **If** `parent === dir`:
      1. Returns `undefined`.
   4. Mutates state: dir = parent.

<details>
<summary>Details & Provenance (`util.ts:L1555-L1564`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/util.ts:1555-1564` (offsets `73268..73645`, hash `273a9045175a`)

</details>

### `gitIgnored` (function)

- **Author intent (jsdoc):** What git ignores and does not track in a package, as paths from it, a directory's ending in "/": nothing outside a repository.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `Set<string>`

**Execution sequence:**
1. Stores as `memo`: Calls `currentCheckMemo()`.
2. Stores as `resolved`: Calls `path.resolve(root)`.
3. **If** `memo`:
   1. Stores as `cached`: Calls `memo.gitIgnored.get(resolved)`.
   2. **If** `cached`:
      1. Returns `cached`.
4. Stores as `gitTop`: Calls `findGitTopLevel(resolved)`.
5. **If** `!gitTop`:
   1. Sets `empty` to `new Set<string>()`.
   2. Mutates state: Stores `resolved` → `empty` in `memo?.gitIgnored`.
   3. Returns `empty`.
6. **If** `memo`:
   1. Sets `realRoot` to `undefined`.
   2. **Runs protected scope** with failure handling:
      1. Mutates state: realRoot = fs.realpathSync(resolved).
      **On failure** (`any exception`):
         1. Mutates state: realRoot = resolved.
   3. Stores as `rel`: Calls `path.relative(gitTop, realRoot).split(path.sep).join("/")`.
   4. Stores as `repoMap`: Calls `memo.gitRepoIgnored.get(gitTop)`.
   5. **If** `!repoMap`:
      1. Stores as `listed`: Calls `spawnSync("git", ["ls-files", "-z", "--others", "--ignored", "--exclude-standard", "--d…`.
      2. Sets `entries` to `listed.status === 0 ? listed.stdout.split("\0").filter((entry) => entry && entry !=…`.
      3. Mutates state: repoMap = new Map([["", entries]]).
      4. Mutates state: Stores `gitTop` → `repoMap` in `memo.gitRepoIgnored`.
   6. Stores as `allEntries`: Calls `repoMap.get("")`.
   7. **If** `!rel`:
      1. Sets `result` to `new Set(allEntries)`.
      2. Mutates state: Stores `resolved` → `result` in `memo.gitIgnored`.
      3. Returns `result`.
   8. Sets `prefix` to ``${rel}/``.
   9. Stores as `ancestorCollapsed`: Calls `allEntries.some((entry) => entry.endsWith("/") && (prefix === entry || prefix.startsWit…`.
   10. **If** `!ancestorCollapsed`:
      1. Sets `scoped` to `new Set<string>()`.
      2. **Loops (for-of)** over `const entry of allEntries`:
         1. **If** `entry.startsWith(prefix)`:
            1. Calls `scoped.add(entry.slice(prefix.length))`.
      3. Mutates state: Stores `resolved` → `scoped` in `memo.gitIgnored`.
      4. Returns `scoped`.
7. Stores as `listed`: Calls `spawnSync("git", ["ls-files", "-z", "--others", "--ignored", "--exclude-standard", "--d…`.
8. Sets `ignored` to `new Set(listed.status === 0 ? listed.stdout.split("\0").filter((entry) => entry && …`.
9. Mutates state: Stores `resolved` → `ignored` in `memo?.gitIgnored`.
10. Returns `ignored`.

<details>
<summary>Details & Provenance (`util.ts:L1567-L1612`, status: explained)</summary>

- Raw return type: `Set<string>`
- Source span: `packages/vibestack/src/util.ts:1567-1612` (offsets `73781..75838`, hash `dcf187a80d4e`)

</details>

### `NAMES_PATHS` (exported value)

- **Author intent (jsdoc):** A file that may name what else is loaded: a script, a style sheet, a page or a configuration.
- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Sets `NAMES_PATHS` to `/\.(?:[cm]?[jt]sx?|vibex?|css|html?|json)$/`.

<details>
<summary>Details & Provenance (`util.ts:L1615`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `packages/vibestack/src/util.ts:1615-1615` (offsets `75941..76012`, hash `ec164083007f`)

</details>

### `stem` (function)

- **Author intent (jsdoc):** A name as code may write it, without what follows its first dot: `made` for `made.ts`, `made.js` or `made.d.ts`.
- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `name.replace(/(?<=.)\..*$/, "")`.

<details>
<summary>Details & Provenance (`util.ts:L1619`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/util.ts:1619-1619` (offsets `76285..76348`, hash `2a80dd69043e`)

</details>

### `namesIn` (function)

- **Author intent (jsdoc):** The names a file writes, remembered while it holds the bytes they were read from.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `Names`

**Execution sequence:**
1. Stores as `stat`: Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`.
2. Sets `at` to `stat ? heldStamp(stat) : undefined`.
3. **If** `at !== undefined`:
   1. Stores as `cached`: Calls `namesCache.get(file)`.
   2. **If** `cached && cached.stamp === at`:
      1. Calls `putBounded(namesCache, NAMES_CACHE_LIMIT, file, cached)`.
      2. Returns `cached.names`.
4. Stores as `{ text }`: Calls `readFileWithDigest(file)`. *(callee intent: A file's text and the SHA-256 hex digest of the same bytes, the digest remembered while its `heldStamp` holds.)*
5. Stores as `names`: Calls `extractNamesFromText(text)`.
6. **If** `at !== undefined`:
   1. Calls `putBounded(namesCache, NAMES_CACHE_LIMIT, file, { stamp: at, names })`.
7. Returns `names`.

<details>
<summary>Details & Provenance (`util.ts:L1624-L1638`, status: explained)</summary>

- Raw return type: `Names`
- Source span: `packages/vibestack/src/util.ts:1624-1638` (offsets `76618..77191`, hash `dd21bd1757ab`)

</details>

### `dependencyFiles` (exported function)

- **Author intent (jsdoc):** Of a workspace package depended on, the files `keep` accepts (`packageFiles`) that a dependent can reach: those git tracks or does not ignore, and each it ignores whose outermost ignored file or directory its manifest, or a file reached, names anywhere as a word, with any suffix: `./made.js` names an ignored `made.ts`, and an export of `./generated/tokens.css`, a template `${dir}/generated/${name}.json` or `gen*` names all of `generated/`. A pattern such as `**\/*.json` names nothing, so captures and build output that the package never names stay out, and an ignored directory is listed only once it is named.
- **Inputs:** `root: string`, `keep: (file: string) => boolean`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `ignored`: Calls `gitIgnored(root)`. *(callee intent: What git ignores and does not track in a package, as paths from it, a directory's ending in "/": nothing outside a repository.)*
2. Sets `unnamed` to `new Map<string, () => string[]>()`.
3. Sets `enters` to `(dir: string) => { if (!ignored.has(`${dir}/`)) return true; unnamed.set(dir, () =>…`.
4. Sets `reached` to `new Set<string>()`.
5. **Loops (for-of)** over `const file of packageFiles(root, keep, { enters })`:
   1. **If** `ignored.has(file)`:
      1. Mutates state: Stores `file` → `() => [file]` in `unnamed`.
      **Otherwise:**
         1. Calls `reached.add(file)`.
6. **If** `!unnamed.size`:
   1. Returns `[...reached]`.
7. Sets `stems` to `new Set<string>()`.
8. Sets `prefixes` to `new Set<string>()`.
9. Sets `scan` to `(file: string) => { const names = namesIn(path.join(root, file)); for (const name o…`.
10. **Loops (for-of)** over `const file of new Set(["package.json", ...reached])`:
   1. **If** `NAMES_PATHS.test(file) && fs.existsSync(path.join(root, file))`:
      1. Calls `scan(file)`.
11. **Loops (for)** over `let found = true; found; `:
   1. Mutates state: found = false.
   2. **Loops (for-of)** over `const [entry, under] of unnamed`:
      1. Stores as `name`: Calls `path.posix.basename(entry)`.
      2. **If** `!stems.has(stem(name)) && ![...prefixes].some((prefix) => name.startsWith(prefi…`:
         1. **[Opaque expression]** `continue;` (`util.ts:L1674`).
      3. Mutates state: Removes `entry` from `unnamed`.
      4. Mutates state: found = true.
      5. **Loops (for-of)** over `const file of under()`:
         1. Calls `reached.add(file)`.
         2. **If** `NAMES_PATHS.test(file)`:
            1. Calls `scan(file)`.
12. Returns result of: Calls `[...reached].sort()`.

<details>
<summary>Details & Provenance (`util.ts:L1648-L1684`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/util.ts:1648-1684` (offsets `77835..79292`, hash `aae2a76da5b0`)

</details>

### `isTestFile` (exported function)

- **Author intent (jsdoc):** A test of a package across supported targets, excluding conformance drivers.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `!/(?:^|\/)generated\/stories\//.test(file) && TEST_FILE_PATTERNS.some((pattern) => patter…`.

<details>
<summary>Details & Provenance (`util.ts:L1698`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/util.ts:1698-1698` (offsets `79793..79940`, hash `d5f4fd0d0ec7`)

</details>

### `TRACES` (exported value)

- **Author intent (jsdoc):** Where a package keeps its drivers, the traces they replay and the counterexamples the simulator found (SPEC.md, "Conformance").
- **Contract (declared/inferred):** Returns `"test/traces"`

**Execution sequence:**
1. Sets `TRACES` to `"test/traces"`.

<details>
<summary>Details & Provenance (`util.ts:L1701`, status: explained)</summary>

- Raw return type: `"test/traces"`
- Source span: `packages/vibestack/src/util.ts:1701-1701` (offsets `80077..80181`, hash `a06d934abcbf`)

</details>

### `DRIVERS` (exported value)

- **Author intent (jsdoc):** Where a package keeps its drivers, the traces they replay and the counterexamples the simulator found (SPEC.md, "Conformance").
- **Contract (declared/inferred):** Returns `"test/drivers"`

**Execution sequence:**
1. Sets `DRIVERS` to `"test/drivers"`.

<details>
<summary>Details & Provenance (`util.ts:L1701`, status: explained)</summary>

- Raw return type: `"test/drivers"`
- Source span: `packages/vibestack/src/util.ts:1701-1701` (offsets `80077..80181`, hash `a06d934abcbf`)

</details>

### `COUNTEREXAMPLES` (exported value)

- **Author intent (jsdoc):** Where a package keeps its drivers, the traces they replay and the counterexamples the simulator found (SPEC.md, "Conformance").
- **Contract (declared/inferred):** Returns `"test/counterexamples"`

**Execution sequence:**
1. Sets `COUNTEREXAMPLES` to `"test/counterexamples"`.

<details>
<summary>Details & Provenance (`util.ts:L1701`, status: explained)</summary>

- Raw return type: `"test/counterexamples"`
- Source span: `packages/vibestack/src/util.ts:1701-1701` (offsets `80077..80181`, hash `a06d934abcbf`)

</details>

### `SIMULATIONS` (exported value)

- **Author intent (jsdoc):** Where Quint writes the traces of the simulations a check ran.
- **Contract (declared/inferred):** Returns `"gen/traces"`

**Execution sequence:**
1. Sets `SIMULATIONS` to `"gen/traces"`.

<details>
<summary>Details & Provenance (`util.ts:L1703`, status: explained)</summary>

- Raw return type: `"gen/traces"`
- Source span: `packages/vibestack/src/util.ts:1703-1703` (offsets `80251..80291`, hash `589b83022f9d`)

</details>

### `hasLineBreak` (function)

- **Inputs:** `text: string`, `from: number`, `to: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Loops (for)** over `let i = from; i < to; i++`:
   1. Stores as `code`: Calls `text.charCodeAt(i)`.
   2. **If** `code === 10 || code === 13`:
      1. Returns `true`.
2. Returns `false`.

<details>
<summary>Details & Provenance (`util.ts:L1709-L1715`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/util.ts:1709-1715` (offsets `80494..80710`, hash `a4b3f546e233`)

</details>

### `tokenizeJsx` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `Token[] | undefined`

**Execution sequence:**
1. Stores as `ts`: Calls `tsApi()`. *(callee intent: Load TypeScript lazily so commands that never touch it skip its startup cost.)*
2. Sets `K` to `ts.SyntaxKind`.
3. Stores as `source`: Calls `ts.createSourceFile("file.tsx", text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX)`.
4. Sets `out` to `[]`.
5. Sets `open` to `[]`.
6. Sets `balanced` to `true`.
7. Sets `walk` to `(node: TS.Node) => { if (!balanced || ts.isJSDoc(node)) return; const children = no…`.
8. Calls `walk(source)`.
9. Returns `balanced && !open.length ? out : undefined`.

<details>
<summary>Details & Provenance (`util.ts:L1717-L1746`, status: explained)</summary>

- Raw return type: `Token[] | undefined`
- Source span: `packages/vibestack/src/util.ts:1717-1746` (offsets `80712..82039`, hash `7211a9e01a1b`)

</details>

### `tokenize` (exported function)

- **Author intent (jsdoc):** A script's tokens, or nothing if its brackets do not balance; TypeScript's scanner reads VibeLang's too.
- **Inputs:** `text: string`, `file?: string`
- **Contract (declared/inferred):** Returns `Token[] | undefined`

**Execution sequence:**
1. **If** `file !== undefined && JSX_FILE.test(file)`:
   1. Returns result of: Calls `tokenizeJsx(text)`.
2. Sets `K` to `tsApi().SyntaxKind`.
3. Stores as `scanner`: Calls `tsApi().createScanner(tsApi().ScriptTarget.Latest, true, tsApi().LanguageVariant.Standa…`.
4. Sets `out` to `[]`.
5. Sets `open` to `[]`.
6. **Loops (for)** over `let kind = scanner.scan(); kind !== K.EndOfFileToken; kind = scanner.scan()`:
   1. Sets `last` to `out.at(-1)?.text ?? ""`.
   2. Sets `dividesAfter` to `(/[\w$)\]}'"`]$/.test(last) && !/^(?:return|typeof|instanceof|in|of|new|delete|void…`.
   3. **If** `(kind === K.SlashToken || kind === K.SlashEqualsToken) && !dividesAfter`:
      1. Mutates state: kind = scanner.reScanSlashToken().
   4. **If** `kind === K.CloseBraceToken && open.at(-1)`:
      1. Mutates state: kind = scanner.reScanTemplateToken(false).
   5. **If** `kind === K.CloseParenToken || kind === K.CloseBracketToken || kind === K.CloseB…`:
      1. **If** `!open.length`:
         1. Returns `undefined`.
      2. Calls `open.pop()`.
   6. Calls `out.push({ text: scanner.getTokenText(), pos: scanner.getTokenFullStart(), start: scann…`.
   7. **If** `kind === K.OpenParenToken || kind === K.OpenBracketToken || kind === K.OpenBrac…`:
      1. Calls `open.push(kind === K.TemplateHead)`.
7. Returns `open.length ? undefined : out`.

<details>
<summary>Details & Provenance (`util.ts:L1749-L1771`, status: explained)</summary>

- Raw return type: `Token[] | undefined`
- Source span: `packages/vibestack/src/util.ts:1749-1771` (offsets `82153..83768`, hash `d933881f28b1`)

</details>

### `packageManager` (exported function)

- **Author intent (jsdoc):** The package manager a package declares, or whose lock file sits in it or a directory above it, up to the repository or workspace root.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `{ name: string; lock?: string; }`

**Execution sequence:**
1. Stores as `memo`: Calls `currentCheckMemo()`.
2. Stores as `resolved`: Calls `path.resolve(root)`.
3. Stores as `cached`: Calls `memo?.packageManagers.get(resolved)`.
4. **If** `cached`:
   1. Returns `cached`.
5. Sets `locks` to `{ "pnpm-lock.yaml": "pnpm", "bun.lock": "bun", "bun.lockb": "bun", "yarn.lock": "ya…`.
6. Sets `declared` to `undefined`.
7. Sets `result` to `undefined`.
8. **Loops (for)** over `let dir = resolved; ; dir = path.dirname(dir)`:
   1. Stores as `pkg`: Calls `manifest(dir)`. *(callee intent: A package's package.json, or nothing where it has none.)*
   2. Mutates state: declared ??= pkg.packageManager?.split("@")[0].
   3. Stores as `lock`: Calls `Object.keys(locks).find((f) => fs.existsSync(path.join(dir, f)))`.
   4. **If** `lock`:
      1. Mutates state: result = { name: declared ?? locks[lock], lock: path.join(dir, lock)….
      2. **[Opaque expression]** `break;` (`util.ts:L1786`).
   5. **If** `pkg.workspaces || fs.existsSync(path.join(dir, "pnpm-workspace.yaml")) || fs.ex…`:
      1. Mutates state: result = { name: declared ?? "npm" }.
      2. **[Opaque expression]** `break;` (`util.ts:L1787`).
9. Mutates state: Stores `resolved` → `result` in `memo?.packageManagers`.
10. Returns `result`.

<details>
<summary>Details & Provenance (`util.ts:L1774-L1791`, status: explained)</summary>

- Raw return type: `{ name: string; lock?: string; }`
- Source span: `packages/vibestack/src/util.ts:1774-1791` (offsets `83912..84977`, hash `b04a983c6e74`)

</details>

### `readRawCargoPackageName` (exported function)

- **Author intent (jsdoc):** Read raw `[package] name` (preserving hyphens) from a `Cargo.toml` file.
- **Inputs:** `cargoTomlPath: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!fs.existsSync(cargoTomlPath)`:
   1. Returns `undefined`.
2. **Runs protected scope** with failure handling:
   1. Stores as `text`: Calls `fs.readFileSync(cargoTomlPath, "utf8")`.
   2. Sets `inPkg` to `false`.
   3. **Loops (for-of)** over `const rawLine of text.split(/\r?\n/)`:
      1. Stores as `line`: Calls `rawLine.replace(/#.*$/, "").trim()`.
      2. **If** `!line`:
         1. **[Opaque expression]** `continue;` (`util.ts:L1801`).
      3. **If** `line.startsWith("[")`:
         1. Mutates state: inPkg = /^\[package\]$/i.test(line).
         2. **[Opaque expression]** `continue;` (`util.ts:L1804`).
      4. **If** `!inPkg`:
         1. **[Opaque expression]** `continue;` (`util.ts:L1806`).
      5. Stores as `match`: Calls `/^name\s*=\s*["']([^"']+)["']/.exec(line)`.
      6. **If** `match?.[1]?.trim()`:
         1. Returns result of: Calls `match[1].trim()`.
   **On failure** (`any exception`): handles via `undefined`.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`util.ts:L1794-L1812`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/util.ts:1794-1812` (offsets `85059..85744`, hash `d2a13fdefd73`)

</details>

### `readCargoPackageName` (exported function)

- **Author intent (jsdoc):** Read `[package] name` from a Cargo.toml file, normalized to Rust's underscore crate identifier.
- **Inputs:** `cargoTomlPath: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns result of: Calls `readRawCargoPackageName(cargoTomlPath)?.replaceAll("-", "_")`.

<details>
<summary>Details & Provenance (`util.ts:L1815-L1817`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/util.ts:1815-1817` (offsets `85849..86003`, hash `1b0b025e49e6`)

</details>

### `discoverCargoWorkspaceMembers` (exported function)

- **Author intent (jsdoc):** Discover Cargo workspace member relative directories under `ownerRoot` (expanding globs and excludes safely).
- **Inputs:** `ownerRoot: string`, `options?: { readonly excludeDirs?: ReadonlySet<string>; r…`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `cargoPath` to `options?.manifestPath ?? path.join(ownerRoot, "Cargo.toml")`.
2. **If** `!fs.existsSync(cargoPath)`:
   1. Returns `[]`.
3. Sets `cargoText` to `undefined`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: cargoText = fs.readFileSync(cargoPath, "utf8").
   **On failure** (`any exception`):
      1. Returns `[]`.
5. Stores as `members`: Calls `parseTomlStringArray(cargoText, /^\[workspace\]$/i, "members")`. *(callee intent: Parse a TOML string array value (e.g. `members = [...]`) under a matching `[section]`.)*
6. **If** `members.length === 0`:
   1. Returns `[]`.
7. Sets `normRel` to `(rel: string) => rel.trim().replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace…`.
8. Sets `excluded` to `new Set<string>()`.
9. **Loops (for-of)** over `const rawEx of parseTomlStringArray(cargoText, /^\[workspace\]$/…`:
   1. Stores as `normEx`: Calls `normRel(rawEx)`.
   2. **If** `normEx`:
      1. Calls `excluded.add(normEx)`.
   3. **Loops (for-of)** over `const hit of expandWorkspacePattern(ownerRoot, rawEx)`:
      1. Calls `excluded.add(hit)`.
10. Sets `dirPrefix` to `options?.dirPrefix ?? ""`.
11. Sets `excludeDirs` to `options?.excludeDirs`.
12. Sets `skipWithSpec` to `options?.skipWithSpec ?? false`.
13. Sets `includeGen` to `options?.includeGen ?? false`.
14. Sets `requireCargoToml` to `options?.requireCargoToml ?? false`.
15. Stores as `rootAbs`: Calls `path.resolve(ownerRoot)`.
16. Sets `out` to `[]`.
17. Sets `addCandidate` to `(norm: string, fromGlob: boolean): void => { if (!norm || (!includeGen && norm === …`.
18. **Loops (for-of)** over `const rawPattern of members`:
   1. Stores as `fromGlob`: Calls `rawPattern.includes("*")`.
   2. **Loops (for-of)** over `const hit of expandWorkspacePattern(ownerRoot, rawPattern)`:
      1. Calls `addCandidate(hit, fromGlob)`.
19. Returns result of: Calls `[...new Set(out)].sort()`.

<details>
<summary>Details & Provenance (`util.ts:L1822-L1878`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/util.ts:1822-1878` (offsets `86190..88640`, hash `bb3f086ebf31`)

</details>

### `findCodeBraceBlockEnd` (exported function)

- **Author intent (jsdoc):** Find the 1-based closing line of a `{ ... }` block starting at 0-based `startIdx`, ignoring strings and comments.
- **Inputs:** `lines: readonly string[]`, `startIdx: number`, `ext: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Sets `depth` to `0`.
2. Sets `opened` to `false`.
3. Sets `blockCommentDepth` to `0`.
4. Sets `inTripleQuote` to `false`.
5. Sets `rawHashes` to `-1`.
6. Sets `isRust` to `ext === ".rs"`.
7. Sets `supportsTriple` to `ext === ".swift" || ext === ".kt" || ext === ".java"`.
8. **Loops (for)** over `let i = startIdx; i < lines.length; i += 1`:
   1. Sets `line` to `lines[i]`.
   2. Sets `k` to `0`.
   3. **Loops (while)** over `k < line.length`:
      1. Sets `ch` to `line[k]`.
      2. Sets `next` to `line[k + 1]`.
      3. **If** `blockCommentDepth > 0`:
         1. **If** `isRust && ch === "/" && next === "*"`:
            1. Mutates state: blockCommentDepth += 1.
            2. Mutates state: k += 2.
            3. **[Opaque expression]** `continue;` (`util.ts:L1898`).
         2. **If** `ch === "*" && next === "/"`:
            1. Mutates state: blockCommentDepth -= 1.
            2. Mutates state: k += 2.
            3. **[Opaque expression]** `continue;` (`util.ts:L1899`).
         3. Mutates state: k += 1.
         4. **[Opaque expression]** `continue;` (`util.ts:L1901`).
      4. **If** `rawHashes >= 0`:
         1. **If** `ch === '"'`:
            1. Sets `matched` to `0`.
            2. **Loops (while)** over `matched < rawHashes && line[k + 1 + matched] === "#"`:
               1. Mutates state: matched += 1.
            3. **If** `matched === rawHashes`:
               1. Mutates state: rawHashes = -1.
               2. Mutates state: k += 1 + rawHashes.
               3. **[Opaque expression]** `continue;` (`util.ts:L1910`).
         2. Mutates state: k += 1.
         3. **[Opaque expression]** `continue;` (`util.ts:L1914`).
      5. **If** `inTripleQuote`:
         1. **If** `ch === '"' && next === '"' && line[k + 2] === '"'`:
            1. Mutates state: inTripleQuote = false.
            2. Mutates state: k += 3.
            3. **[Opaque expression]** `continue;` (`util.ts:L1920`).
         2. Mutates state: k += 1.
         3. **[Opaque expression]** `continue;` (`util.ts:L1923`).
      6. **If** `ch === "/" && next === "/"`:
         1. **[Opaque expression]** `break;` (`util.ts:L1925`).
      7. **If** `ch === "/" && next === "*"`:
         1. Mutates state: blockCommentDepth = 1.
         2. Mutates state: k += 2.
         3. **[Opaque expression]** `continue;` (`util.ts:L1929`).
      8. **If** `supportsTriple && ch === '"' && next === '"' && line[k + 2] === '"'`:
         1. Mutates state: inTripleQuote = true.
         2. Mutates state: k += 3.
         3. **[Opaque expression]** `continue;` (`util.ts:L1934`).
      9. **If** `isRust && (ch === "r" || (ch === "b" && next === "r"))`:
         1. Sets `prefixLen` to `ch === "b" ? 2 : 1`.
         2. Sets `prev` to `k > 0 ? line[k - 1]! : " "`.
         3. **If** `!/[A-Za-z0-9_]/.test(prev)`:
            1. Sets `h` to `0`.
            2. **Loops (while)** over `line[k + prefixLen + h] === "#"`:
               1. Mutates state: h += 1.
            3. **If** `line[k + prefixLen + h] === '"'`:
               1. Mutates state: rawHashes = h.
               2. Mutates state: k += prefixLen + h + 1.
               3. **[Opaque expression]** `continue;` (`util.ts:L1945`).
      10. **If** `ch === '"'`:
         1. Mutates state: k += 1.
         2. **Loops (while)** over `k < line.length`:
            1. **If** `line[k] === "\\"`:
               1. Mutates state: k += 2.
               2. **[Opaque expression]** `continue;` (`util.ts:L1952`).
            2. **If** `line[k] === '"'`:
               1. Mutates state: k += 1.
               2. **[Opaque expression]** `break;` (`util.ts:L1953`).
            3. Mutates state: k += 1.
         3. **[Opaque expression]** `continue;` (`util.ts:L1956`).
      11. **If** `ch === "'"`:
         1. **If** `isRust`:
            1. **If** `next === "\\" && k + 2 < line.length`:
               1. Sets `end` to `k + 3`.
               2. **Loops (while)** over `end < line.length && line[end] !== "'" && end - k < 12`:
                  1. Mutates state: end += 1.
               3. **If** `line[end] === "'"`:
                  1. Mutates state: k = end + 1.
                  2. **[Opaque expression]** `continue;` (`util.ts:L1963`).
               **Otherwise:**
                  1. **If** `next !== undefined && next !== "'" && line[k + 2] === "'"`:
                     1. Mutates state: k += 3.
                     2. **[Opaque expression]** `continue;` (`util.ts:L1966`).
            **Otherwise:**
               1. Mutates state: k += 1.
               2. **Loops (while)** over `k < line.length`:
                  1. **If** `line[k] === "\\"`:
                     1. Mutates state: k += 2.
                     2. **[Opaque expression]** `continue;` (`util.ts:L1971`).
                  2. **If** `line[k] === "'"`:
                     1. Mutates state: k += 1.
                     2. **[Opaque expression]** `break;` (`util.ts:L1972`).
                  3. Mutates state: k += 1.
               3. **[Opaque expression]** `continue;` (`util.ts:L1975`).
      12. **If** `ch === "{"`:
         1. Mutates state: depth += 1.
         2. Mutates state: opened = true.
         **Otherwise:**
            1. **If** `ch === "}"`:
               1. Mutates state: depth -= 1.
               2. **If** `opened && depth <= 0`:
                  1. Returns `i + 1`.
      13. Mutates state: k += 1.
9. Returns `lines.length`.

<details>
<summary>Details & Provenance (`util.ts:L1881-L1989`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/util.ts:1881-1989` (offsets `88763..91984`, hash `6b5c8c5fba6f`)

</details>

### `scanRustTestFns` (exported function)

- **Inputs:** `lines: readonly string[]`, `code: readonly string[]`
- **Contract (declared/inferred):** Returns `RustTestSpan[]`

**Execution sequence:**
1. Sets `fns` to `[]`.
2. Sets `disabled` to `/#\s*\[\s*(?:ignore\b|cfg_attr\s*\(\s*test\s*,\s*ignore\b|cfg\s*\(\s*(?:any\s*\(\s*…`.
3. Stores as `source`: Calls `code.join("\n")`.
4. Sets `annotated` to `/(?:^|(?<=\{))[ \t]*((?:#\s*!?\s*\[(?:[^[\]]|\[[^\]]*\])*\]\s*)+)(?:pub(?:\([^)]*\)…`.
5. Sets `line` to `1`.
6. Sets `offset` to `0`.
7. **Loops (for-of)** over `const match of source.matchAll(annotated)`:
   1. Sets `attrs` to `match[1]`.
   2. **If** `!/#\s*\[\s*(?:\w+\s*::\s*)*(?:test|rstest|proptest)\b/.test(attrs)`:
      1. **[Opaque expression]** `continue;` (`util.ts:L2008`).
   3. **Loops (while)** over `offset < match.index`:
      1. **If** `source[offset++] === "\n"`:
         1. Mutates state: Increments `line`.
   4. Sets `startLine` to `line + attrs.split("\n").length - 1`.
   5. Stores as `endLine`: Calls `findCodeBraceBlockEnd(code, startLine - 1, ".rs")`. *(callee intent: Find the 1-based closing line of a `{ ... }` block starting at 0-based `startIdx`, ignoring strings and comments.)*
   6. Stores as `fn`: Calls `code.slice(startLine - 1, endLine).join("").replace(/^.*?\bfn\s+/, "")`.
   7. Stores as `body`: Calls `fn.slice(fn.indexOf("{") + 1, fn.lastIndexOf("}")).replace(/\s+/g, "")`.
   8. Sets `inactive` to `disabled.test(attrs) || /^(?:return)?(?:Ok\(\(\)\)|\(\)|assert!\(true\)|todo!\(\)|u…`.
   9. Calls `fns.push({ name: match[2]!, startLine, attrLine: line, endLine, ...(inactive ? { inacti…`.
8. **If** `!fns.length`:
   1. Returns `fns`.
9. **Loops (for)** over `let i = code.length - 1; i >= 0; i--`:
   1. Stores as `mod`: Calls `/^\s*(?:#\s*\[[^\]]*\]\s*)*(?:pub(?:\([^)]*\))?\s+)?mod\s+(\w+)\s*\{/.exec(code[i]!)`.
   2. **If** `!mod && !/^\s*(?:\w+::)*proptest!\s*\{/.test(code[i]!)`:
      1. **[Opaque expression]** `continue;` (`util.ts:L2021`).
   3. Stores as `end`: Calls `findCodeBraceBlockEnd(code, i, ".rs")`. *(callee intent: Find the 1-based closing line of a `{ ... }` block starting at 0-based `startIdx`, ignoring strings and comments.)*
   4. Stores as `members`: Calls `fns.filter((f) => f.startLine > i && f.startLine <= end)`.
   5. **If** `mod`:
      1. Sets `first` to `i`.
      2. **Loops (while)** over `first > 0 && /^\s*(?:#\s*\[[^\]]*\]\s*)?$/.test(code[first …`:
         1. Mutates state: Decrements `first`.
      3. Stores as `skipped`: Calls `disabled.test([...code.slice(first, i), mod[0]].join("\n"))`.
      4. **Loops (for-of)** over `const member of members`:
         1. Mutates state: member.name = mod[1]! + "::" + member.name.
         2. **If** `skipped`:
            1. Mutates state: member.inactive = true.
      **Otherwise:**
         1. **If** `members.length === 1`:
            1. Mutates state: members[0]!.attrLine = i + 1.
10. Returns `fns`.

<details>
<summary>Details & Provenance (`util.ts:L1999-L2037`, status: explained)</summary>

- Raw return type: `RustTestSpan[]`
- Source span: `packages/vibestack/src/util.ts:1999-2037` (offsets `92112..94274`, hash `e1480103f0e7`)

</details>
