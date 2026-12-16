# util.ts

*Source: [packages/vibestack/src/util.ts](../../../../packages/vibestack/src/util.ts) · TypeScript · rev `efc8f3cb381f`*

## Types & Contracts

- **`Stamped`** *(interface)* — What a file is known to be while its stamp holds: its digest and lightweight boolean flags. (`stamp: string | undefined`, `sha: string`, `genImport?: boolean`, `externalGen: readonly string[]`, `hasContract?: boolean`, `mayRunTools?: boolean`, `shelled?: string[]`, `rustInputs?: unknown`, `cargoInputs?: unknown`) · [util.ts:106](../../../../packages/vibestack/src/util.ts#L106)
- **`WatchedPath`** *(interface)* — `path: string`, `shallow: boolean` · [util.ts:335–338](../../../../packages/vibestack/src/util.ts#L335-L338)
- **`ConfiguredSnapshot`** *(interface)* — `files: string[]`, `safeSkip: boolean`, `watched: WatchedPath[]` · [util.ts:340–344](../../../../packages/vibestack/src/util.ts#L340-L344)
- **`SrcFile`** *(interface)* — A file with `//@` under a `src/` the check reads; `file` is its path from the root (`src/x.ts`, `apps/app/src/x.ts`). (`file: string`, `code: string`, `ts: boolean`, `python?: PythonContract`) · [util.ts:627](../../../../packages/vibestack/src/util.ts#L627)
- **`Reported`** *(type)* — One result as `report` in spec.ts takes it. ([ok: boolean, stage: S, summary: string, detail?: string, where?: string]) · [util.ts:662](../../../../packages/vibestack/src/util.ts#L662)
- **`Remember`** *(type)* — `run()`, or what it returned the last time for the same fingerprint, if `keep` kept it then (cache.ts). (<T>(fingerprint: string, run: () => Promise<T>, keep: (result: T) => boolean) => Promise<T>) · [util.ts:702](../../../../packages/vibestack/src/util.ts#L702)
- **`Inputs`** *(type)* — What a fingerprint covers: what a package's tests read, or what its typecheck may read, its scripts and JSON but the traces and counterexamples. What its page reads is explore.ts's `pageInputs`. ("tests" | "types" | "driver") · [util.ts:708](../../../../packages/vibestack/src/util.ts#L708)
- **`ParsedPnpmLock`** *(interface)* — `sha: string`, `headerDigest: string`, `importers: Map<string, { block: string; deps: [string, string][] }>`, `packages: Map<string, string>`, `snapshots: Map<string, { block: string; deps: [string, string][] }>`, `sliceDigests: Map<string, string>` · [util.ts:710–717](../../../../packages/vibestack/src/util.ts#L710-L717)
- **`ActiveCitationRegExp`** *(class)* — extends RegExp · [util.ts:1338–1345](../../../../packages/vibestack/src/util.ts#L1338-L1345)
- **`Citation`** *(interface)* — A citation of `heading` in `spec`; `at` is `file:line`, a path from the checking root. (`at: string`, `spec: string`, `heading: string`, `literalHeading?: string`) · [util.ts:1350](../../../../packages/vibestack/src/util.ts#L1350)
- **`CitationRange`** *(type)* — [from: number, to: number, title?: boolean] · [util.ts:1354](../../../../packages/vibestack/src/util.ts#L1354)
- **`Names`** *(interface)* — The names a file writes: each word's `stem`, and what precedes the first wildcard of a word that has one before it. (`stems: string[]`, `prefixes: string[]`) · [util.ts:1621](../../../../packages/vibestack/src/util.ts#L1621)
- **`Token`** *(interface)* — A token of a script, and how many brackets it sits in. (`text: string`, `pos: number`, `start: number`, `depth: number`, `fresh: boolean`) · [util.ts:1706](../../../../packages/vibestack/src/util.ts#L1706)
- **`RustTestSpan`** *(interface)* — `name: string`, `startLine: number`, `attrLine: number`, `endLine: number`, `inactive?: boolean` · [util.ts:1991–1997](../../../../packages/vibestack/src/util.ts#L1991-L1997)

## Behavior

### `quoteCommandBin(binPath)`

Quote an executable path for a shell command on the current platform; undefined on Windows when it holds shell metacharacters.

*Takes `binPath` (`string`); returns `string | undefined`.*

- **If** `process.platform` is "win32":
  - Returns `undefined` if `/["%&^]/.test(binPath)`.
  - Returns `/\s/.test(binPath) ? `"${binPath}"` : binPath`.
- Returns the result of `shellQuote(binPath)`.

*Source: [util.ts:25–31](../../../../packages/vibestack/src/util.ts#L25-L31)*

### `tsApi()`

Load TypeScript lazily so commands that never touch it skip its startup cost.

- Returns `tsModule` if `tsModule`.
- **If** `require` is a function:
  - Tries to returns `tsModule = require("typescript") as typeof TS`; if that fails, throws `error` if `!isRecord(error)` or `error.code` is not "MODULE_NOT_FOUND".
- Calls `createRequire(import.meta.url)` (as `fromHere`).
- Returns `tsModule = fromHere("typescript") as typeof TS`.

*Source: [util.ts:35–47](../../../../packages/vibestack/src/util.ts#L35-L47)*

### `digest(text)`

*Takes `text` (`string`).*

Returns the result of `createHash("sha256").update(text).digest("hex")`.

*Source: [util.ts:49](../../../../packages/vibestack/src/util.ts#L49)*

### `sha(parts)`

A hash of several texts, in which no two lists of texts give the same input.

*Takes `parts` (`string[]`).*

Returns the result of `digest(JSON.stringify(parts))`.

*Source: [util.ts:51](../../../../packages/vibestack/src/util.ts#L51)*

### `short(text)`

*Takes `text` (`string`).*

Returns the result of `digest(text).slice(0, 12)`.

*Source: [util.ts:52](../../../../packages/vibestack/src/util.ts#L52)*

### `indent(s, by?)`

*Takes `s` (`string`) and optional `by` (`number`); returns `string`.*

Returns the result of `s.split("\n").map((l) => " ".repeat(by) + l).join("\n")`.

*Source: [util.ts:53](../../../../packages/vibestack/src/util.ts#L53)*

### `allDone(promises)`

What each promise gives, once every one has finished: a failure is thrown only then, so that nothing is left running.

*Takes `promises` (`T`); returns `Promise<{ -readonly [I in keyof T]: Awaited<T[I]>; }>`.*

*Source: [util.ts:55](../../../../packages/vibestack/src/util.ts#L55)*

### `allDone(promises)`

*Takes `promises` (`readonly unknown[]`); asynchronously returns `Promise<unknown[]>`.*

Runs `promises` concurrently and collects every outcome (as `settled`), then returns the result of `settled.map((r) => { if (r.status === "rejected") throw r.reason; return r.value; })`.

*Source: [util.ts:56–62](../../../../packages/vibestack/src/util.ts#L56-L62)*

### `pool(items, work, concurrency?)`

What `work` gives for each item, with at most `concurrency` of them running at once: a failure is thrown only once every lane has stopped.

*Takes `items` (`readonly T[]`), `work` (`(item: T) => Promise<R>`), and optional `concurrency` (`number`); asynchronously returns `Promise<R[]>`.*

- Sets `results` to `new Array(items.length)`.
- Sets `next` to `0`.
- Sets `lane` to `async () => { while (next < items.length) { const i = next++; results[i] = await wo…`.
- Awaits `allDone(Array.from({ length: Math.min(items.length, Math.max(1, concurrency)) }, lane))`.
- Returns `results`.

*Source: [util.ts:65–76](../../../../packages/vibestack/src/util.ts#L65-L76)*

### `filesUnder(root, dir)`

Regular files (including symlinks targeting regular files) below a project directory.

*Takes `root` (`string`) and `dir` (`string`); returns `string[]`.*

- Calls `path.join(root, dir)` (as `base`).
- Returns `[]` if `!fs.existsSync(base)`.
- Sets `out` to `[]`.
- Sets `stack` to `[base]`.
- **For stack.length > 0:**
  - Calls `stack.pop()` (as `current`).
  - **For each `e` in `fs.readdirSync(current, { withFileTypes: true })`:**
    - Calls `path.join(current, e.name)` (as `full`).
    - **If** `e.isDirectory()`:
      - Appends `full` to `stack`.
    - **Otherwise:**
      - If `e.isFile()` or `e.isSymbolicLink()` and `fs.statSync(full, { throwIfNoEntry: false })?.isFile()` is `true`, appends `path.relative(root, full).split(path.sep).join("/")` to `out`.
- Returns the result of `out.sort()`.

*Source: [util.ts:79–96](../../../../packages/vibestack/src/util.ts#L79-L96)*

### `contractMarker(file, bytes)`

*Takes `file` (`string`) and `bytes` (`Buffer`).*

Returns `file.endsWith(".py") ? hasPythonDirective(bytes) : bytes.includes("//@")`.

*Source: [util.ts:104](../../../../packages/vibestack/src/util.ts#L104)*

### `extractNamesFromText(text)`

*Takes `text` (`string`); returns `Names`.*

- Sets `stems` to `new Set<string>()`.
- Sets `prefixes` to `new Set<string>()`.
- **For each `[word]` in `text.matchAll(WORD)`:**
  - Calls `word.indexOf("*")` (as `wild`).
  - **If** `wild` is below `0`:
    - Calls `stems.add(stem(word))`.
  - **Otherwise:**
    - If `wild` exceeds `0`, calls `prefixes.add(word.slice(0, wild))`.
- Returns `{ stems: [...stems], prefixes: [...prefixes] }`.

*Source: [util.ts:111–120](../../../../packages/vibestack/src/util.ts#L111-L120)*

### `putBounded(map, limit, key, value)`

*Takes `map` (`Map<string, V>`), `limit` (`number`), `key` (`string`), and `value` (`V`).*

- **If** `map` already contains `key`:
  - Removes `key` from `map`.
- **Otherwise:**
  - **If** `map.size` is at least `limit`:
    - Sets `oldest` to `map.keys().next().value`.
    - If `oldest` is present, removes `oldest` from `map`.
- Saves `key` in `map`.

*Source: [util.ts:122–129](../../../../packages/vibestack/src/util.ts#L122-L129)*

### `putDigestCache(file, entry)`

Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.

*Takes `file` (`string`) and `entry` (`Stamped`).*

- **If** `entry.stamp` is missing:
  - Removes `file` from `fileDigestCache`.
- **Otherwise:**
  - Calls `putBounded(fileDigestCache, FILE_DIGEST_CACHE_LIMIT, file, entry)`.

*Source: [util.ts:132–135](../../../../packages/vibestack/src/util.ts#L132-L135)*

### `heldStamp(stat)`

A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.

*Takes `stat` (`fs.BigIntStats`); returns `string | undefined`.*

Sets `changed` to `stat.mtimeNs` when `stat.mtimeNs` exceeds `stat.ctimeNs`, otherwise `stat.ctimeNs`, then returns `changed < BigInt(Date.now()) * 1_000_000n - SETTLE_NS ? formatStamp(stat) : undefined`.

*Source: [util.ts:149–152](../../../../packages/vibestack/src/util.ts#L149-L152)*

### `generatedImports(file, bytes, text?)`

*Takes `file` (`string`), `bytes` (`Buffer`), and optional `text` (`string`); returns `readonly string[]`.*

Returns `noImports` if `!/\.(?:[cm]?[jt]sx?|vibex?)$/.test(file)` or `!bytes.includes("../")` or `!bytes.includes("gen/")`, then returns the result of `Array.from((text ?? bytes.toString("utf8")).matchAll(/["'`](\.\.\/(?:[^"'`\r\n]+\/)?gen…`.

*Source: [util.ts:155–158](../../../../packages/vibestack/src/util.ts#L155-L158)*

### `statEntry(file, checkGen?, wantNames?)`

*Takes `file` (`string`), optional `checkGen` (`(text: string) => boolean`), and optional `wantNames` (`boolean`); returns `Stamped | undefined`.*

- Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })` (as `stat`).
- Returns `undefined` if `stat` is missing or false.
- Calls `heldStamp(stat)` — A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time. (as `at`).
- Calls `fileDigestCache.get(file)` (as `cached`).
- **If** `cached` and `cached.stamp` is `at`:
  - Calls `putDigestCache(file, cached)` — Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it..
  - Returns `cached`.
- Calls `fs.readFileSync(file)` (as `bytes`).
- Sets `text` to `bytes.toString("utf8")` when `checkGen` or `wantNames`, otherwise `undefined`.
- Sets `entry` to `{ stamp: at, sha: createHash("sha256").update(bytes).digest("hex"), hasContract: co…`.
- If `wantNames` and `text` is present and `at` is present, calls `putBounded(namesCache, NAMES_CACHE_LIMIT, file, { stamp: at, names: extractNamesFromTex…`.
- Calls `putDigestCache(file, entry)` — Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it..
- Returns `entry`.

*Source: [util.ts:160–182](../../../../packages/vibestack/src/util.ts#L160-L182)*

### `readFileWithDigest(file)`

A file's text and the SHA-256 hex digest of the same bytes, the digest remembered while its `heldStamp` holds.

*Takes `file` (`string`); returns `{ sha: string; text: string; }`.*

- Calls `heldStamp(fs.statSync(file, { bigint: true }))` — A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time. (as `at`).
- Calls `fileDigestCache.get(file)` (as `cached`).
- Calls `fs.readFileSync(file)` (as `bytes`).
- Calls `bytes.toString("utf8")` (as `text`).
- **If** `cached` and `cached.stamp` is `at` and `heldStamp(fs.statSync(file, { bigint: true }))` is `at`:
  - If `cached.mayRunTools` is missing, updates `cached.mayRunTools = FORMAL_TOOL_REF.test(text)`.
  - If `cached.hasContract` is missing, updates `cached.hasContract = contractMarker(file, bytes)`.
  - Calls `putDigestCache(file, cached)` — Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it..
  - Returns `{ sha: cached.sha, text }`.
- Calls `createHash("sha256").update(bytes).digest("hex")` (as `sha`).
- Calls `putDigestCache(file, { stamp: at, sha, externalGen: generatedImports(file, bytes, text)…` — Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it..
- Returns `{ sha, text }`.

*Source: [util.ts:185–199](../../../../packages/vibestack/src/util.ts#L185-L199)*

### `fileStampText(file)`

The file's `heldStamp`, or nothing while it is missing or still settling.

*Takes `file` (`string`); returns `string | undefined`.*

Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })` (as `stat`), then returns `stat ? heldStamp(stat) : undefined`.

*Source: [util.ts:202–205](../../../../packages/vibestack/src/util.ts#L202-L205)*

### `fileMayRunFormalTools(file)`

*Takes `file` (`string`); returns `boolean`.*

- Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })` (as `stat`).
- Returns `false` if `stat` is missing or false.
- Calls `heldStamp(stat)` — A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time. (as `at`).
- Calls `fileDigestCache.get(file)` (as `cached`).
- **If** `cached` and `cached.stamp` is `at` and `cached.mayRunTools` is present:
  - Calls `putDigestCache(file, cached)` — Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it..
  - Returns `cached.mayRunTools`.
- Calls `fs.readFileSync(file)` (as `bytes`).
- Calls `bytes.toString("utf8")` (as `text`).
- Calls `FORMAL_TOOL_REF.test(text)` (as `mayRun`).
- **If** `cached` and `cached.stamp` is `at`:
  - Updates `cached.mayRunTools = mayRun`.
  - Calls `putDigestCache(file, cached)` — Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it..
- **Otherwise:**
  - Calls `putDigestCache(file, { stamp: at, sha: createHash("sha256").update(bytes).digest("hex")…` — Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it..
- Returns `mayRun`.

*Source: [util.ts:207–232](../../../../packages/vibestack/src/util.ts#L207-L232)*

### `packageRunsFormalTools(root, stage)`

*Takes `root` (`string`) and `stage` (`"tests" | "traces"`); returns `boolean`.*

- Calls `manifest(root)` — A package's package.json, or nothing where it has none. (as `pkg`).
- Sets `scripts` to `pkg.scripts ?? {}`.
- **If** `stage` is "tests":
  - Sets `testScript` to `scripts.test` when `scripts.test` is a string, otherwise `""`.
  - Returns `true` if `testScript` and `!/\bvitest\b/.test(testScript)` or `PLAIN_TEST_SCRIPT_FORBIDDEN.test(testScript)`.
- **Otherwise:**
  - Returns `true` if `Object.keys(scripts).some((name) => name.startsWith("driver:"))`.
- **For each `{ directory }` in `workspacePackages(root)`:**
  - Sets `depPkg` to `pkg` when `directory` is `root`, otherwise `manifest(directory)`.
  - Returns `true` if `depPkg.dependencies` and `FORMAL_DEP_NAMES.some((dep) => dep in depPkg.dependencies)`.
  - **For each `file` in `packageFiles(directory, isCodeFile)`:**
    - Returns `true` if `fileMayRunFormalTools(path.join(directory, file))`.
- Returns `false`.

*Source: [util.ts:237–254](../../../../packages/vibestack/src/util.ts#L237-L254)*

### `cachedFileData(file, key, compute)`

*Takes `file` (`string`), `key` (`"shelled" | "rustInputs" | "cargoInputs"`), and `compute` (`(bytes: Buffer) => T`); returns `T`.*

- Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })` (as `stat`).
- Throws `Error` if `stat` is missing or false.
- Calls `heldStamp(stat)` — A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time. (as `at`).
- Calls `fileDigestCache.get(file)` (as `cached`).
- **If** `cached` and `cached.stamp` is `at` and `cached[key]` is not `undefined`:
  - Calls `putDigestCache(file, cached)` — Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it..
  - Returns `cached[key]`.
- Calls `fs.readFileSync(file)` (as `bytes`).
- Calls `compute(bytes)` (as `computed`).
- **If** `cached` and `cached.stamp` is `at`:
  - Updates `cached[key] = computed as unknown as string[]`.
  - Returns `computed`.
- Sets `entry` to `{ stamp: at, sha: createHash("sha256").update(bytes).digest("hex"), externalGen: ge…`.
- Calls `putDigestCache(file, entry)` — Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it..
- Returns `computed`.

*Source: [util.ts:256–279](../../../../packages/vibestack/src/util.ts#L256-L279)*

### `fileDigest(file)`

SHA-256 hex digest of a file, remembered while its `heldStamp` holds.

*Takes `file` (`string`); returns `string`.*

Calls `statEntry(file)` (as `entry`), throws `Error` if `entry` is missing or false, and returns `entry.sha`.

*Source: [util.ts:282–286](../../../../packages/vibestack/src/util.ts#L282-L286)*

### `fileDigestIfExists(file)`

SHA-256 hex digest of a file if it exists, or "" if absent.

*Takes `file` (`string`); returns `string`.*

Returns `statEntry(file)?.sha ?? ""`.

*Source: [util.ts:289–291](../../../../packages/vibestack/src/util.ts#L289-L291)*

### `pruneSidecars(dir)`

*Takes `dir` (`string`).*

- Calls `path.join(dir, "tsconfig.json")` (as `configFile`).
- Sets `config` to `undefined`.
- Sets `parsedJson` to `false`.
- **Tries the following:**
  - Updates `config = JSON.parse(fs.readFileSync(configFile, "utf8")) as Record<s…`.
  - Updates `parsedJson = true`.
  **On failure:**
    - Updates `config = tsApi().readConfigFile(configFile, tsApi().sys.readFile).co…`.
- Sets `sidecarDir` to `config?.vibe?.sidecarDir`.
- Returns if `sidecarDir` is not a string.
- Calls `path.resolve(dir, sidecarDir)` (as `sidecars`).
- Returns if `!fs.existsSync(sidecars)`.
- Calls `filesUnder(sidecars, "")` — Regular files (including symlinks targeting regular files) below a project directory. (as `existing`).
- Returns if `existing.length` is missing or false.
- Sets `rawRootDirs` to `config?.compilerOptions?.rootDirs`.
- Sets `rootDirs` to `undefined`.
- **If** `Array.isArray(rawRootDirs)` and `rawRootDirs.every((entry): entry is string => typeof entry === "string" && !entry.includes("${configDir}"))`:
  - Updates `rootDirs = rawRootDirs.map((entry) => path.resolve(dir, entry))`.
- **Otherwise:**
  - **If** `parsedJson` and `!config?.extends`:
    - Returns.
  - **Otherwise:**
    - Calls `tsApi()` — Load TypeScript lazily so commands that never touch it skip its startup cost. (as `ts`).
    - Sets `host` to `{ ...ts.sys, readDirectory: () => [] }`.
    - Updates `rootDirs = ts.parseJsonConfigFileContent(config, host, dir).options.ro…`.
- Sets `bases` to `[]`.
- **For each `mirror` in `rootDirs`:**
  - Calls `path.relative(sidecars, mirror)` (as `within`).
  - If `within` starts with `".."` or `path.isAbsolute(within)`, skips to the next iteration.
  - Appends `path.resolve(dir, ...within.split(path.sep).filter(Boolean)…` to `bases`.
- Returns if `bases.length` is missing or false.
- **For each `file` in `existing`:**
  - Sets `stem` to `sidecarSource.exec(file)?.[1]`.
  - If `stem` and `!bases.some((base) => [".vibe", ".vibex"].some((ext) => fs.existsSync(path.join(base, stem + ext))))`, calls `fs.rmSync(path.join(sidecars, file), { force: true })`.

*Source: [util.ts:293–333](../../../../packages/vibestack/src/util.ts#L293-L333)*

### `watchStamp(target, shallow?)`

*Takes `target` (`string`) and optional `shallow` (`boolean`); returns `string`.*

- Calls `fs.lstatSync(target, { bigint: true, throwIfNoEntry: false })` (as `stat`).
- Returns `""` if `stat` is missing or false.
- Returns ``${stat.isSymbolicLink() ? "l" : "f"}:${formatStamp(stat)}`` if `!stat.isDirectory()`.
- Sets `entries` to `[]`.
- **For each `entry` in `fs.readdirSync(target, { withFileTypes: true })`:**
  - If `entry.name` is "node_modules" or `entry.name` is ".git", skips to the next iteration.
  - **If** `entry.isDirectory()`:
    - If `shallow` is missing or false, appends ``${entry.name}:d`` to `entries`.
  - **Otherwise:**
    - **If** `entry.isSymbolicLink()`:
      - Calls `fs.statSync(path.join(target, entry.name), { throwIfNoEntry: false })` (as `linked`).
      - Appends ``${entry.name}:${linked?.isDirectory() ? "ld" : linked?.isF…` to `entries`.
    - **Otherwise:**
      - Appends ``${entry.name}:f`` to `entries`.
- Calls `entries.sort()`.
- Returns ``d:${digest(entries.join("\0"))}``.

*Source: [util.ts:346–364](../../../../packages/vibestack/src/util.ts#L346-L364)*

### `configuredSnapshot(dir)`

What a package's tsconfig.json names: itself, the configurations it extends and the files it includes, VibeLang's among them, plus the paths whose stat stamps guard skipping `tsconfig` parsing on warm checks.

*Takes `dir` (`string`); returns `ConfiguredSnapshot`.*

- Calls `tsApi()` — Load TypeScript lazily so commands that never touch it skip its startup cost. (as `ts`).
- Calls `fs.realpathSync(path.resolve(dir))` (as `at`).
- Calls `path.join(at, "tsconfig.json")` (as `config`).
- Calls `ts.readJsonConfigFile(config, ts.sys.readFile)` (as `source`).
- Sets `readDirCalls` to `[]`.
- Sets `absentProbes` to `new Set<string>()`.
- Sets `host` to `{ useCaseSensitiveFileNames: ts.sys.useCaseSensitiveFileNames, readFile: (file) => …`.
- Calls `ts.parseJsonSourceFileConfigFileContent(source, host, path.dirname(config), undefined, …` (as `{ fileNames }`).
- Sets `files` to `[config, ...source.extendedSourceFiles ?? [], ...fileNames]`.
- Sets `watched` to `new Map<string, boolean>()`.
- **For each `probe` in `absentProbes`:**
  - Saves `probe` in `watched`.
- Sets `watchPath` to `(target: string, shallow: boolean) => { const existing = watched.get(target); if (e…`.
- Sets `MAX_WATCHED` to `256`.
- Sets `addTree` to `(target: string, recursive: boolean): boolean => { const stat = fs.lstatSync(target…`.
- Sets `safeSkip` to `true`.
- **For each `call` in `readDirCalls`:**
  - **If** `call.includes` is missing or false or `call.includes.length` is missing or false:
    - Updates `safeSkip = false`.
    - Exits the loop.
  - Sets `realRoot` to `undefined`.
  - **Tries the following:**
    - Updates `realRoot = fs.realpathSync(call.rootDir)`.
    **On failure:**
      - Updates `safeSkip = false`.
      - Exits the loop.
  - **For each `raw` in `call.includes`:**
    - **If** `path.isAbsolute(raw)`:
      - Updates `safeSkip = false`.
      - Exits the loop.
    - Calls `raw.replace(/\\/g, "/").split("/").filter((s) => s !== "" && s !== ".")` (as `segs`).
    - **If** `segs.length` is missing or false:
      - Updates `safeSkip = false`.
      - Exits the loop.
    - Finds the index in `segs` ((s) => s.includes("*") || s.includes("?")) (as `wildIdx`).
    - Sets `prefix` to `segs` when `wildIdx` is `-1`, otherwise `segs.slice(0, wildIdx)`.
    - Sets `sawNonParent` to `false`.
    - Sets `hasNestedParent` to `false`.
    - **For each `seg` in `prefix`:**
      - **If** `seg` is "..":
        - **If** `sawNonParent`:
          - Updates `hasNestedParent = true`.
          - Exits the loop.
      - **Otherwise:**
        - Updates `sawNonParent = true`.
    - **If** `hasNestedParent`:
      - Updates `safeSkip = false`.
      - Exits the loop.
    - **If** `wildIdx` is `-1`:
      - Calls `path.resolve(realRoot, ...prefix)` (as `target`).
      - **If** `target` is `at` or `at` starts with `target + path.sep` or `!addTree(target, true)`:
        - Updates `safeSkip = false`.
        - Exits the loop.
    - **Otherwise:**
      - Calls `segs.slice(wildIdx)` (as `rest`).
      - Sets `recursive` to `rest.length > 1 || rest[0].includes("**")`.
      - Sets `base` to `path.resolve(realRoot, ...prefix)` when `prefix.length`, otherwise `realRoot`.
      - **If** `recursive` and `base` is `at` or `at` starts with `base + path.sep` or `!addTree(base, recursive)`:
        - Updates `safeSkip = false`.
        - Exits the loop.
  - If `safeSkip` is missing or false, exits the loop.
- Sets `watchedList` to `safeSkip ? [...watched.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([watc…`.
- Returns `{ files, safeSkip, watched: watchedList }`.

*Source: [util.ts:367–492](../../../../packages/vibestack/src/util.ts#L367-L492)*

### `projectRoot(directory, base?)`

Resolve a project folder before a command reads or writes its files.

*Takes `directory` (`string`) and optional `base`; returns `string`.*

Calls `path.resolve(base, directory)` (as `root`), throws `Error` if `!fs.statSync(root, { throwIfNoEntry: false })?.isDirectory()`, and returns the result of `fs.realpathSync(root)`.

*Source: [util.ts:495–500](../../../../packages/vibestack/src/util.ts#L495-L500)*

### `specOwnerPathsFrom(declared, name)`

*Takes `declared` (`Readonly<Record<string, string>>`) and `name` (`string`); returns `string[]`.*

- Sets `conventional` to `[`apps/${name}`, `packages/${name}`]`.
- Calls `Object.entries(declared)` (as `entries`).
- Returns `conventional` if `entries.length` is missing or false.
- Sets `claimed` to `new Set<string>()`.
- Sets `match` to `undefined`.
- **For each `[area, dir]` in `entries`:**
  - If `dir`, calls `claimed.add(dir)`.
  - If `area` is `name`, updates `match = dir`.
- Returns `match ? [match] : []` if `match` is present.
- Returns the result of `conventional.filter((dir) => !claimed.has(dir))`.

*Source: [util.ts:505–517](../../../../packages/vibestack/src/util.ts#L505-L517)*

### `specOwnerPaths(root, name)`

The directories a spec area may map to: an entry in `vibestack.json` `spec.owners` or `package.json` `specOwners`, or conventional `apps/<name>` and `packages/<name>`.

*Takes `root` (`string`) and `name` (`string`); returns `string[]`.*

Returns the result of `specOwnerPathsFrom(loadConfig(root).spec.owners, name)`.

*Source: [util.ts:520–522](../../../../packages/vibestack/src/util.ts#L520-L522)*

### `isOwnerDir(root, dir, specDir, isDeclared, exists)`

*Takes `root` (`string`), `dir` (`string`), `specDir` (`string`), `isDeclared` (`boolean`), and `exists` (`(file: string) => boolean`); returns `boolean`.*

- Calls `path.join(root, dir)` (as `full`).
- Returns `false` if `!exists(full)` or `!fs.statSync(full, { throwIfNoEntry: false })?.isDirectory()`.
- Returns `false` if `exists(path.join(full, specDir))`.
- Returns `true` if `isDeclared`.
- Returns the result of `OWNER_MANIFEST_FILES.some((file) => exists(path.join(full, file)))`.

*Source: [util.ts:524–530](../../../../packages/vibestack/src/util.ts#L524-L530)*

### `ownerFrom(root, spec, specConfig, observe?)`

*Takes `root` (`string`), `spec` (`string`), `specConfig` (`ResolvedVibestackConfig["spec"]`), and optional `observe` (`(file: string) => void`); returns `string | undefined`.*

- Sets `prefix` to ``${specConfig.dir}/``.
- Returns `undefined` if `spec` does not start with `prefix`.
- Calls `spec.slice(prefix.length)` (as `rest`).
- Calls `rest.indexOf("/")` (as `slash`).
- Returns `undefined` if `slash` is below `0`.
- Calls `rest.slice(0, slash)` (as `name`).
- Returns `undefined` if `isExcludedSpecPath(`${specConfig.dir}/${name}`, specConfig)`.
- Calls `observe?.(path.join(root, "package.json"))`.
- Calls `observe?.(path.join(root, "vibestack.json"))`.
- Sets `exists` to `(file: string) => { observe(file); return fs.existsSync(file); }` when `observe`, otherwise `fs.exi…`.
- Calls `Object.hasOwn(specConfig.owners, name)` (as `isDeclared`).
- Finds the matching item in `specOwnerPathsFrom(specConfig.owners, name)` ((dir) => isOwnerDir(root, dir, specConfig.dir, isDeclared, …).

*Source: [util.ts:532–545](../../../../packages/vibestack/src/util.ts#L532-L545)*

### `owner(root, spec, observe?)`

The workspace package a spec belongs to by name, as a path from the root: `<specDir>/<name>/…` is a declared owner or conventional `apps/<name>` / `packages/<name>`, if that directory has no `<specDir>/` of its own. The root's check generates into its `gen/` and checks its code (SPEC.md, "One spec tree").

*Takes `root` (`string`), `spec` (`string`), and optional `observe` (`(file: string) => void`); returns `string | undefined`.*

Returns the result of `ownerFrom(root, spec, loadConfig(root).spec, observe)`.

*Source: [util.ts:552–554](../../../../packages/vibestack/src/util.ts#L552-L554)*

### `codeDirs(root)`

The directories whose code a check reads, each as the prefix of a path from the root: "" for the root's own `src/` and `test/`, then `<dir>/` for each package that owns a directory of the spec tree.

*Takes `root` (`string`); returns `string[]`.*

- Calls `loadConfig(root)` (as `{ spec: specConfig }`).
- Calls `path.join(root, specConfig.dir)` (as `specRoot`).
- Sets `discovered` to `[]` when `!fs.existsSync(specRoot)`, otherwise `fs.readdirSync(specRoot) .filter((name) => !isExclu…`.
- Calls `Object.values(specConfig.ownerConfigs) .map((cfg) => cfg.dir) .filter((dir) => dir !== …` (as `declared`).
- Returns `["", ...[...new Set([...discovered, ...declared])].sort().map((dir) => `${dir}/`)]`.

*Source: [util.ts:559–571](../../../../packages/vibestack/src/util.ts#L559-L571)*

### `parseTomlStringArray(content, sectionHeaderRe, keyName)`

Parse a TOML string array value (e.g. `members = [...]`) under a matching `[section]`.

*Takes `content` (`string`), `sectionHeaderRe` (`RegExp`), and `keyName` (`string`); returns `string[]`.*

- Calls `content.split(/\r?\n/)` (as `lines`).
- Sets `inSection` to `false`.
- Sets `collecting` to `false`.
- Sets `buffer` to `""`.
- Sets `results` to `[]`.
- **For each `rawLine` in `lines`:**
  - Calls `rawLine.replace(/#.*$/, "").trim()` (as `line`).
  - If `line` is missing or false, skips to the next iteration.
  - **If** `line` starts with `"["`:
    - If `collecting`, exits the loop.
    - Updates `inSection = sectionHeaderRe.test(line)`.
    - Skips to the next iteration.
  - If `inSection` is missing or false, skips to the next iteration.
  - **If** `collecting` is missing or false:
    - Calls `new RegExp(`^${keyName}\\s*=\\s*(.*)$`).exec(line)` (as `m`).
    - If `m` is missing or false, skips to the next iteration.
    - Updates `collecting = true`.
    - Updates `buffer = m[1]!`.
  - **Otherwise:**
    - Updates `buffer += ` ${line}``.
  - **If** `collecting` and `buffer.includes("]")`:
    - Calls `buffer.slice(0, buffer.indexOf("]") + 1)` (as `slice`).
    - **For each `strMatch` in `slice.matchAll(/["']([^"']+)["']/g)`:**
      - Calls `strMatch[1]!.trim().replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "")` (as `val`).
      - If `val`, appends `val` to `results`.
    - Updates `collecting = false`.
    - Updates `buffer = ""`.
- Returns `results`.

*Source: [util.ts:573–608](../../../../packages/vibestack/src/util.ts#L573-L608)*

### `codeDirOf(file, rootOrDirs?)`

Which of `codeDirs` a path from the root is in.

*Takes `file` (`string`) and optional `rootOrDirs` (`string | readonly string[]`); returns `string`.*

- Calls `file.replaceAll("\\", "/").replace(/^\.\//, "")` (as `normalized`).
- **If** `rootOrDirs` is present:
  - Sets `dirs` to `codeDirs(rootOrDirs)` when `rootOrDirs` is a string, otherwise `rootOrDirs`.
  - Sets `best` to `""`.
  - **For each `dir` in `dirs`:**
    - If `dir` is missing or false, skips to the next iteration.
    - Sets `prefix` to `dir` when `dir` ends with `"/"`, otherwise ``${dir}/``.
    - If `normalized` starts with `prefix` and `prefix.length` exceeds `best.length`, updates `best = prefix`.
  - Returns `best`.
- Returns `normalized.match(/^(?:(?:apps|packages)\/[^/]+\/)?/)![0]`.

*Source: [util.ts:611–624](../../../../packages/vibestack/src/util.ts#L611-L624)*

### `readSrc(root)`

Every such file, read once: a check proves and reviews the same text, even if a file changes while it runs.

*Takes `root` (`string`); returns `SrcFile[]`.*

- Calls `codeDirs(root)` — The directories whose code a check reads, each as the prefix of a path from the root: "" for the root's own `src/` and `test/`, then `<dir>/` for each package that owns a directory of the spec tree. (as `dirs`).
- Calls `dirs.flatMap((dir) => filesUnder(root, `${dir}src`)).filter((f) => /\.(?:[mc]?ts|tsx|[m…` (as `files`).
- Sets `out` to `[]`.
- **For each `f` in `files`:**
  - Calls `path.join(root, f)` (as `full`).
  - Calls `fs.statSync(full, { bigint: true, throwIfNoEntry: false })` (as `stat`).
  - If `stat` is missing or false, skips to the next iteration.
  - Calls `heldStamp(stat)` — A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time. (as `at`).
  - Calls `fileDigestCache.get(full)` (as `cached`).
  - **If** `cached` and `cached.stamp` is `at` and `cached.hasContract` is `false`:
    - Calls `putDigestCache(full, cached)` — Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it..
    - Skips to the next iteration.
  - Calls `fs.readFileSync(full)` (as `buf`).
  - Calls `f.endsWith(".py")` (as `python`).
  - Calls `contractMarker(f, buf)` (as `hasContract`).
  - **If** `cached` and `cached.stamp` is `at`:
    - Updates `cached.hasContract = hasContract`.
    - Calls `putDigestCache(full, cached)` — Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it..
  - **Otherwise:**
    - Calls `putDigestCache(full, { stamp: at, sha: createHash("sha256").update(buf).digest("hex"), …` — Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it..
  - If `hasContract` is missing or false, skips to the next iteration.
  - Sets `code` to `new TextDecoder("utf-8", { fatal: true }).decode(buf)` when `python`, otherwise `buf.toString("utf8…`.
  - Sets `contract` to `python && pythonContract(root, path.join(root, codeDirOf(f, dirs)), f, code)`.
  - If `python` and `contract` is missing or false, skips to the next iteration.
  - Appends `{ file: f, code, ts: /\.ts$/.test(f), ...(contract ? { pyth…` to `out`.
- Returns `out`.

*Source: [util.ts:629–659](../../../../packages/vibestack/src/util.ts#L629-L659)*

### `manifest(dir)`

A package's package.json, or nothing where it has none.

*Takes `dir` (`string`); returns `Record<string, any>`.*

- Calls `path.join(dir, "package.json")` (as `file`).
- Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })` (as `stat`).
- **If** `stat` is missing or false:
  - Removes `file` from `manifestCache`.
  - Returns `{}`.
- Calls `heldStamp(stat)` — A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time. (as `at`).
- Calls `manifestCache.get(file)` (as `cached`).
- Returns `cached.value` if `cached` and `cached.stamp` is `at`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(file, "utf8"))` (as `value`).
  - **If** `at` is missing:
    - Removes `file` from `manifestCache`.
  - **Otherwise:**
    - Calls `putBounded(manifestCache, MANIFEST_CACHE_LIMIT, file, { stamp: at, value })`.
  - Returns `value`.
  **If `error (e)` occurs:**
    - Throws `Error`.

*Source: [util.ts:668–686](../../../../packages/vibestack/src/util.ts#L668-L686)*

### `packageScripts(root)`

A package's scripts.

*Takes `root` (`string`); returns `Record<string, string>`.*

Returns `manifest(root).scripts ?? {}`.

*Source: [util.ts:688](../../../../packages/vibestack/src/util.ts#L688)*

### `appScript(root)`

The script that runs the package's app, for Studio's preview and the explore stage: `start`, or `dev` when that neither is nor starts the studio.

*Takes `root` (`string`); returns `"start" | "dev" | undefined`.*

Calls `packageScripts(root)` — A package's scripts. (as `scripts`), then returns `scripts.start ? "start" : scripts.dev && !/\bspec(\.ts)? studio\b|\/\/#studio\b/.test(scr…`.

*Source: [util.ts:691–694](../../../../packages/vibestack/src/util.ts#L691-L694)*

### `COLOUR`

A terminal colour code, which development servers print around their address.

*Returns `RegExp`.*

Sets `COLOUR` to `new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g")`.

*Source: [util.ts:697](../../../../packages/vibestack/src/util.ts#L697)*

### `servedAt(line)`

The address a development server says it serves at, in a line it printed. @throws {never}

*Takes `line` (`string`); returns `string | undefined`.*

Returns the result of `line.replace(COLOUR, "").match(/https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\]):\d+[^\s]*…`.

*Source: [util.ts:699](../../../../packages/vibestack/src/util.ts#L699)*

### `unquoteYamlKey(raw)`

*Takes `raw` (`string`); returns `string`.*

- Calls `raw.trim()` (as `trimmed`).
- **If** `trimmed.length` is at least `2` and `trimmed[0]` is "'" and `trimmed.at(-1)` is "'" or `trimmed[0]` is '"' and `trimmed.at(-1)` is '"':
  - Calls `trimmed.slice(1, -1)` (as `inner`).
  - Returns `trimmed[0] === "'" ? inner.replaceAll("''", "'") : inner`.
- Returns `trimmed`.

*Source: [util.ts:721–728](../../../../packages/vibestack/src/util.ts#L721-L728)*

### `splitYamlEntry(trimmed)`

*Takes `trimmed` (`string`); returns `[key: string, rest: string] | undefined`.*

- Returns `undefined` if `trimmed` is missing or false.
- Sets `quote` to `trimmed[0]`.
- **If** `quote` is "'" or `quote` is '"':
  - **For let i = 1; i < trimmed.length; i++:**
    - **If** `trimmed[i]` is `quote`:
      - **If** `quote` is "'" and `trimmed[i + 1]` is "'":
        - Increments `i`.
        - Skips to the next iteration.
      - Returns `[unquoteYamlKey(trimmed.slice(0, i + 1)), trimmed.slice(i + 2).trim()]` if `trimmed[i + 1]` is ":".
      - Returns `undefined`.
  - Returns `undefined`.
- Calls `trimmed.indexOf(":")` (as `colon`).
- Returns `undefined` if `colon` is at most `0`.
- Returns `[trimmed.slice(0, colon).trim(), trimmed.slice(colon + 1).trim()]`.

*Source: [util.ts:730–746](../../../../packages/vibestack/src/util.ts#L730-L746)*

### `parsePnpmLock(lockFile, lockSha)`

*Takes `lockFile` (`string`) and `lockSha` (`string`); returns `ParsedPnpmLock | null`.*

- Calls `pnpmLockCache.get(lockFile)` (as `cached`).
- Returns `cached.parsed` if `cached` is present and `cached.sha` is `lockSha`.
- Sets `cacheResult` to `(parsed: ParsedPnpmLock | null): ParsedPnpmLock | null => { if (pnpmLockCache.size …`.
- Calls `fs.readFileSync(lockFile, "utf8")` (as `text`).
- Calls `text.split(/\r?\n/)` (as `lines`).
- Sets `versionOk` to `false`.
- Sets `section` to `""`.
- Sets `headerLines` to `[]`.
- Sets `importers` to `new Map<string, { block: string; deps: [string, string][] }>()`.
- Sets `packages` to `new Map<string, string>()`.
- Sets `snapshots` to `new Map<string, { block: string; deps: [string, string][] }>()`.
- Sets `currentKey` to `undefined`.
- Sets `blockStart` to `-1`.
- Sets `subSection` to `""`.
- Sets `importerPkg` to `undefined`.
- Sets `currentDeps` to `[]`.
- Sets `flushBlock` to `(endIndex: number) => { if (currentKey === undefined || blockStart < 0) return; con…`.
- **For let i = 0; i < lines.length; i++:**
  - Sets `line` to `lines[i]`.
  - If `line` is missing or false or `line` starts with `"#"`, skips to the next iteration.
  - Sets `indentLen` to `line.length - line.trimStart().length`.
  - **If** `indentLen` is `0`:
    - Calls `flushBlock(i)`.
    - Calls `line.indexOf(":")` (as `colon`).
    - If `colon` is at most `0`, returns the result of `cacheResult(null)`.
    - Updates `section = line.slice(0, colon)`.
    - **If** `section` is "lockfileVersion":
      - Calls `unquoteYamlKey(line.slice(colon + 1))` (as `ver`).
      - Updates `versionOk = ver.startsWith("9.")`.
    - If `section` is not "catalogs" and `section` is not "importers" and `section` is not "packages" and `section` is not "snapshots" and `section` is not "time", appends `line` to `headerLines`.
    - Skips to the next iteration.
  - **If** `section` is not "importers" and `section` is not "packages" and `section` is not "snapshots":
    - If `section` is not "catalogs" and `section` is not "time", appends `line` to `headerLines`.
    - Skips to the next iteration.
  - **If** `indentLen` is `2`:
    - Calls `flushBlock(i)`.
    - Calls `splitYamlEntry(line.slice(2))` (as `entry`).
    - If `entry` is missing or false or `entry[1]` and `entry[1]` is not "{}", returns the result of `cacheResult(null)`.
    - Updates `currentKey = entry[0]`.
    - Updates `blockStart = i`.
    - Updates `subSection = ""`.
    - Updates `importerPkg = undefined`.
    - Updates `currentDeps = []`.
    - Skips to the next iteration.
  - **If** `section` is "importers":
    - **If** `indentLen` is `4`:
      - Calls `splitYamlEntry(line.slice(4))` (as `entry`).
      - If `entry` is missing or false, returns the result of `cacheResult(null)`.
      - Sets `isDepGroup` to `entry[0] === "dependencies" || entry[0] === "devDependencies" || entry[0] === "opti…`.
      - If `isDepGroup` and `entry[1]` and `entry[1]` is not "{}", returns the result of `cacheResult(null)`.
      - Updates `subSection = isDepGroup && !entry[1] ? entry[0] : ""`.
      - Updates `importerPkg = undefined`.
    - **Otherwise:**
      - **If** `indentLen` is `6` and `subSection`:
        - Calls `splitYamlEntry(line.slice(6))` (as `entry`).
        - If `entry` is missing or false or `entry[1]` and `entry[1]` is not "{}", returns the result of `cacheResult(null)`.
        - Updates `importerPkg = entry[0]`.
      - **Otherwise:**
        - **If** `indentLen` is `8` and `importerPkg`:
          - Calls `line.slice(8)` (as `trimmed`).
          - If `trimmed` starts with `"version:"`, appends `[importerPkg, unquoteYamlKey(trimmed.slice("version:".lengt…` to `currentDeps`.
  - **Otherwise:**
    - **If** `section` is "snapshots":
      - **If** `indentLen` is `4`:
        - Calls `splitYamlEntry(line.slice(4))` (as `entry`).
        - If `entry` is missing or false, returns the result of `cacheResult(null)`.
        - Sets `isDepGroup` to `entry[0] === "dependencies" || entry[0] === "optionalDependencies"`.
        - If `isDepGroup` and `entry[1]` and `entry[1]` is not "{}", returns the result of `cacheResult(null)`.
        - Updates `subSection = isDepGroup && !entry[1] ? entry[0] : ""`.
      - **Otherwise:**
        - **If** `indentLen` is `6` and `subSection`:
          - Calls `splitYamlEntry(line.slice(6))` (as `entry`).
          - If `entry` and `entry[1]`, appends `[entry[0], unquoteYamlKey(entry[1])]` to `currentDeps`.
- Calls `flushBlock(lines.length)`.
- If `versionOk` is missing or false or `importers.size` is missing or false or `snapshots.size` is missing or false, returns the result of `cacheResult(null)`.
- Returns the result of `cacheResult({ sha: lockSha, headerDigest: digest(headerLines.join("\n")), importers, pa…`.

*Source: [util.ts:748–860](../../../../packages/vibestack/src/util.ts#L748-L860)*

### `lockSliceDigest(lockFile, workspaceDirs)`

Digest of the slice of `pnpm-lock.yaml` reachable from `workspaceDirs` (plus the workspace root `.`), falling back to full `fileDigest(lockFile)` for other lockfile formats or unrecognized layouts.

*Takes `lockFile` (`string`) and `workspaceDirs` (`readonly string[]`); returns `string`.*

- Calls `fileDigest(lockFile)` — SHA-256 hex digest of a file, remembered while its `heldStamp` holds. (as `fullSha`).
- Returns `fullSha` if `path.basename(lockFile)` is not "pnpm-lock.yaml".
- Calls `fs.realpathSync(path.dirname(lockFile))` (as `lockDir`).
- Sets `relSet` to `new Set<string>()`.
- **For each `dir` in `workspaceDirs`:**
  - Sets `realDir` to `undefined`.
  - Tries to updates `realDir = fs.realpathSync(dir)`; if that fails, returns `fullSha`.
  - Sets `rel` to `path.relative(lockDir, realDir).split(path.sep).join("/") || "."`.
  - Returns `fullSha` if `rel` is ".." or `rel` starts with `"../"` or `path.isAbsolute(rel)`.
  - Calls `relSet.add(rel)`.
- Calls `[...relSet].sort().join("\0")` (as `relKey`).
- Calls `lasting(`lock-slice ${lockFile}\0${relKey}`, [lockFile], fullSha)` (as `{ value: persisted, keep: persistSlice }`).
- Returns `persisted` if `persisted` is present.
- Calls `parsePnpmLock(lockFile, fullSha)` (as `parsed`).
- If `parsed` is missing or false, returns the result of `persistSlice(fullSha)`.
- Sets `selectedImporters` to `new Set<string>()`.
- If `parsed.importers` already contains `"."`, calls `selectedImporters.add(".")`.
- **For each `rel` in `relSet`:**
  - If `parsed.importers` does not contain `rel`, returns the result of `persistSlice(fullSha)`.
  - Calls `selectedImporters.add(rel)`.
- Calls `[...selectedImporters].sort()` (as `initialImporters`).
- Calls `initialImporters.join("\0")` (as `sliceKey`).
- Calls `parsed.sliceDigests.get(sliceKey)` (as `cached`).
- If `cached`, returns the result of `persistSlice(cached)`.
- Sets `importerQueue` to `[...initialImporters]`.
- Sets `seenSnaps` to `new Set<string>()`.
- Sets `queue` to `[]`.
- Sets `enqueue` to `(pkg: string, ver: string, fromImporter?: string): boolean => { if (ver.startsWith(…`.
- **For let i = 0; i < importerQueue.length; i++:**
  - Sets `imp` to `importerQueue[i]`.
  - **For each `[pkg, ver]` in `parsed.importers.get(imp)!.deps`:**
    - If `!enqueue(pkg, ver, imp)`, returns the result of `persistSlice(fullSha)`.
- Sets `seenPkgs` to `new Set<string>()`.
- **For let i = 0; i < queue.length; i++:**
  - Sets `snapKey` to `queue[i]`.
  - Calls `parsed.snapshots.get(snapKey)` (as `snap`).
  - Calls `snapKey.indexOf("(", 1)` (as `paren`).
  - Sets `baseKey` to `snapKey.slice(0, paren)` when `paren` is at least `0`, otherwise `snapKey`.
  - If `parsed.packages` does not contain `baseKey`, returns the result of `persistSlice(fullSha)`.
  - Calls `seenPkgs.add(baseKey)`.
  - **For each `[dep, ver]` in `snap.deps`:**
    - If `!enqueue(dep, ver)`, returns the result of `persistSlice(fullSha)`.
- Calls `createHash("sha256").update("pnpm-lock-slice-v1\0").update(parsed.headerDigest)` (as `hash`).
- **For each `imp` in `[...selectedImporters].sort()`:**
  - Calls `hash.update(`\0I:${imp}\0`).update(parsed.importers.get(imp)!.block)`.
- **For each `snapKey` in `[...seenSnaps].sort()`:**
  - Calls `hash.update(`\0S:${snapKey}\0`).update(parsed.snapshots.get(snapKey)!.block)`.
- **For each `pkgKey` in `[...seenPkgs].sort()`:**
  - Calls `hash.update(`\0P:${pkgKey}\0`).update(parsed.packages.get(pkgKey)!)`.
- Calls `hash.digest("hex")` (as `result`).
- Saves `sliceKey` in `parsed.sliceDigests`.
- Returns the result of `persistSlice(result)`.

*Source: [util.ts:866–949](../../../../packages/vibestack/src/util.ts#L866-L949)*

### `turboTestConfig(owner, workspace?)`

*Takes `owner` (`string`) and optional `workspace` (`string`); returns `{ tasks: Record<string, unknown>; globalEnv: unknown; relative: any; } | undefined`.*

- Calls `["turbo.json", "turbo.jsonc"].map((name) => path.join(owner, name)) .filter((file) => f…` (as `configs`).
- Sets `config` to `configs[0]`.
- Sets `relative` to `workspace && config && path.relative(workspace, config)`.
- Sets `data` to `{}`.
- **If** `config`:
  - Returns `undefined` if `configs.length` is not `1` or `!fs.lstatSync(config).isFile()`.
  - Returns `undefined` if `relative` and `relative` starts with `".."` or `path.isAbsolute(relative)`.
  - Returns `undefined` if `workspace` and `relative` and `fs.realpathSync(config)` is not `path.join(fs.realpathSync(workspace), relative)`.
  - Calls `fileDigest(config)` — SHA-256 hex digest of a file, remembered while its `heldStamp` holds. (as `key`).
  - Calls `turboConfigs.get(key)` (as `cached`).
  - **If** `cached`:
    - Updates `data = cached`.
  - **Otherwise:**
    - Calls `readFileWithDigest(config)` — A file's text and the SHA-256 hex digest of the same bytes, the digest remembered while its `heldStamp` holds. (as `source`).
    - Calls `tsApi().parseConfigFileTextToJson(config, source.text)` (as `parsed`).
    - Returns `undefined` if `parsed.error` or `!isRecord(parsed.config)`.
    - Updates `data = parsed.config`.
    - Calls `putBounded(turboConfigs, 256, source.sha, data)`.
- Sets `tasks` to `{}` when `data.tasks` is missing, otherwise `data.tasks`.
- Returns `undefined` if `!isRecord(tasks)`.
- Returns `{ tasks, globalEnv: data.globalEnv, relative }`.

*Source: [util.ts:953–977](../../../../packages/vibestack/src/util.ts#L953-L977)*

### `testEnvDigest(owner, workspace?)`

*Takes `owner` (`string`) and optional `workspace` (`string`); returns `string | undefined`.*

- **Tries the following:**
  - Calls `turboTestConfig(workspace, workspace)` (as `root`).
  - Sets `local` to `root` when `path.resolve(workspace)` is `path.resolve(owner)`, otherwise `turboTestConfig(owner, wor…`.
  - Returns `undefined` if `root` is missing or false or `local` is missing or false.
  - Sets `name` to `manifest(owner).name`.
  - Sets `names` to `new Set<string>()`.
  - Sets `declarations` to `[root.globalEnv]`.
  - Sets `tasks` to `[root.tasks.test]`.
  - **If** `local` is `root`:
    - Appends `root.tasks["//#test"]` to `tasks`.
  - **Otherwise:**
    - Appends `local.tasks.test` to `tasks`.
    - If `name` is a string, appends `root.tasks[name + "#test"]` to `tasks`.
  - **For each `task` in `tasks`:**
    - If `task` is missing, skips to the next iteration.
    - Returns `undefined` if `!isRecord(task)`.
    - Appends `task.env` to `declarations`.
  - **For each `declaration` in `declarations`:**
    - If `declaration` is missing, skips to the next iteration.
    - Returns `undefined` if `!Array.isArray(declaration)`.
    - **For each `key` in `declaration`:**
      - Returns `undefined` if `key` is not a string or `!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)`.
      - Calls `names.add(key)`.
  - Returns `names.size ? digest(JSON.stringify([...names].sort().map((key) => [key, process.env[key] …`.
  **On failure:**
    - Returns `undefined`.

*Source: [util.ts:979–1010](../../../../packages/vibestack/src/util.ts#L979-L1010)*

### `workspaceTestFiles(owner, workspace?)`

*Takes `owner` (`string`) and optional `workspace` (`string`); returns `string[] | undefined`.*

- Returns `[]` if `workspace` and `path.resolve(owner)` is `path.resolve(workspace)`.
- **Tries the following:**
  - Calls `turboTestConfig(owner, workspace)` (as `config`).
  - Returns `undefined` if `config` is missing or false.
  - Sets `{ tasks, relative }` to `config`.
  - Sets `task` to `tasks.test`.
  - Returns `[]` if `task` is missing.
  - Returns `undefined` if `!isRecord(task)`.
  - Returns `[]` if `task.inputs` is missing.
  - Returns `undefined` if `!Array.isArray(task.inputs)` or `!task.inputs.every((value): value is string => typeof value === "string")`.
  - Calls `task.inputs.filter((value) => value.includes("$TURBO_ROOT$"))` (as `patterns`).
  - Returns `[]` if `patterns.length` is missing or false.
  - Returns `undefined` if `workspace` is missing or false or `relative` is missing or false.
  - Calls `path.resolve(workspace)` (as `root`).
  - Sets `files` to `new Set([relative.split(path.sep).join("/")])`.
  - **For each `pattern` in `patterns`:**
    - Returns `undefined` if `pattern` does not start with `"$TURBO_ROOT$/"`.
    - Calls `pattern.slice("$TURBO_ROOT$/".length).split("/")` (as `segments`).
    - Returns `undefined` if `!segments.every((part) => /^[\w@-][\w@.-]*$|^\*(?:\.[\w.-]+)?$|^\*\*$/u.test(part))`.
    - Calls `segments.pop()` (as `leaf`).
    - Sets `recursive` to `segments.at(-1) === "**"`.
    - If `recursive`, calls `segments.pop()`.
    - Returns `undefined` if `leaf` is missing or false or `leaf` is "**" or `segments.some((part) => part.includes("*") && part !== "*")`.
    - Returns `undefined` if `recursive` and `segments.length` is missing or false.
    - Sets `visit` to `(dir: string, depth: number): void => { const part = segments[depth]; for (const en…`.
    - Calls `visit(root, 0)`.
  - Returns the result of `[...files].sort()`.
  **On failure:**
    - Returns `undefined`.

*Source: [util.ts:1012–1060](../../../../packages/vibestack/src/util.ts#L1012-L1060)*

### `prosePattern(specDir)`

What no test reads: a spec's prose and its Quint copy, and the prose `spec init` and these tools keep for people and agents at a package's top.

*Takes `specDir` (`string`); returns `RegExp`.*

- Calls `prosePatterns.get(specDir)` (as `pattern`).
- **If** `pattern` is missing or false:
  - Updates `pattern = new RegExp(`^${escapeRegex(specDir)}/.*\\.md$|^gen/[^/]*\\.…`.
  - Saves `specDir` in `prosePatterns`.
- Returns `pattern`.

*Source: [util.ts:1064–1071](../../../../packages/vibestack/src/util.ts#L1064-L1071)*

### `workspacePackages(root, observe?, fields?)`

A package and the workspace packages it depends on by `fields`, and theirs, each once: by its real directory and the name it is depended on by.

*Takes `root` (`string`), optional `observe` (`(directory: string) => void`), and optional `fields` (`string[]`); returns `{ directory: string; name: string; }[]`.*

- Sets `found` to `new Map<string, string>()`.
- Sets `pending` to `[{ directory: root, name: "." }]`.
- **For each `{ directory, name }` in `pending`:**
  - Calls `fs.realpathSync(directory)` (as `from`).
  - If `found` already contains `from`, skips to the next iteration.
  - Saves `from` in `found`.
  - Calls `observe?.(from)`.
  - Calls `manifest(from)` — A package's package.json, or nothing where it has none. (as `pkg`).
  - **For each `[dependency, version]` in `Object.entries<unknown>(Object.assign({}, ...fields.map((fi…`:**
    - Calls `path.join(from, "node_modules", dependency)` (as `at`).
    - If `String(version).startsWith("workspace:")` and `fs.existsSync(at)`, appends `{ directory: at, name: dependency }` to `pending`.
- Returns the result of `[...found].map(([directory, name]) => ({ directory, name }))`.

*Source: [util.ts:1074–1089](../../../../packages/vibestack/src/util.ts#L1074-L1089)*

### `testNodePath(root)`

*Takes `root` (`string`); returns `string`.*

- Sets `raw` to `process.env.NODE_PATH ?? ""`.
- Returns `raw` if `raw` is missing or false or `!/^(?:pnpm exec )?vitest run(?: [\w./:=@-]+)*$/.test(packageScripts(root).test ?? "")`.
- Calls `localBin("vitest", root)` (as `bin`).
- Calls `packageLocation("vitest", root)` (as `vitest`).
- Returns `raw` if `bin` is missing or false or `vitest` is missing or false.
- Calls `[path.join(vitest, "node_modules"), path.dirname(vitest), path.resolve(vitest, "../../.…` (as `prefix`).
- Returns `raw` if `raw` is not `prefix` and `raw` does not start with `prefix + path.delimiter`.
- Sets `assignment` to ``@SET "NODE_PATH=${prefix};%NODE_PATH%"`` when `process.platform` is "win32", otherwise ``export N…`.
- Tries to returns `raw` if `!fs.readFileSync(bin, "utf8").split(/\r?\n/).some((line) => line.trim() === assignment)`; if that fails, returns `raw`.
- Sets `value` to `raw`.
- **For value === prefix || value.startsWith(prefix + path.delimite…:**
  - Updates `value = value.slice(prefix.length + 1)`.
- Returns `value`.

*Source: [util.ts:1091–1108](../../../../packages/vibestack/src/util.ts#L1091-L1108)*

### `nodeTestEnvironment(nodePath?)`

*Takes optional `nodePath`; returns `string`.*

Returns the result of `JSON.stringify([ process.versions.node, process.platform, process.arch, process.env.NOD…`.

*Source: [util.ts:1110–1116](../../../../packages/vibestack/src/util.ts#L1110-L1116)*

### `testInputs(root, mode?, read?, options?)`

A fingerprint of what a package's tests or its typecheck read: its files but `PROSE` and the simulations' traces, and the top of its gen/ (an owner's is mirrored from the root's), the fixtures nested under its test/, the workspace packages it depends on, the lock file and the fuzzing budget. Of a workspace package depended on, only what a dependent can load: not its spec/, Markdown outside fixtures/, tests, drivers, traces or counterexamples, nor the packages nested in it, nor its gen/ unless its scripts or its manifest reach into it, nor what git ignores unless it names it (`dependencyFiles`).

*Takes `root` (`string`), optional `mode` (`TestProfile`), optional `read` (`Inputs`), and optional `options` (`{ fresh?: boolean }`); returns `string | undefined`.*

Sets `environment` to `""` when `read` is "types", otherwise `nodeTestEnvironment(read === "tests" ? testNodePath(root) :…`, then returns the result of `packageInputs(root, mode, read, environment, options?.fresh)`.

*Source: [util.ts:1125–1128](../../../../packages/vibestack/src/util.ts#L1125-L1128)*

### `packageInputs(root, mode, read, environment, fresh?)`

*Takes `root` (`string`), `mode` (`TestProfile`), `read` (`Inputs`), `environment` (`string`), and optional `fresh` (`boolean`); returns `string | undefined`.*

- **If** `read` is "tests":
  - Calls `packageManager(root)` — The package manager a package declares, or whose lock file sits in it or a directory above it, up to the repository or workspace root. (as `{ lock }`).
  - Calls `testEnvDigest(root, lock && path.dirname(lock))` (as `declared`).
  - Returns `undefined` if `declared` is missing.
  - If `declared`, updates `environment += "\0" + declared`.
- Calls `currentCheckMemo()` (as `memo`).
- Sets `memoKey` to ``${path.resolve(root)}\0${mode}\0${read}\0${environment}`` when `memo` and `fresh` is missing or false, otherwise `undefi…`.
- If `memoKey` and `memo!.testInputs.has(memoKey)`, returns the result of `memo!.testInputs.get(memoKey)`.
- Sets `needsEvaluator` to `(read === "tests" || read === "driver") && packageRunsFormalTools(root, read === "d…`.
- Sets `evaluator` to `evaluatorIdentity(root)` when `needsEvaluator`, otherwise `undefined`.
- Returns `undefined` if `needsEvaluator` and `evaluator` is missing or false.
- Calls `createHash("sha256").update(JSON.stringify(["tests-v8", read, process.versions.node, pr…` (as `hash`).
- Calls `hash.update(environment)`.
- Calls `packageManager(root)` — The package manager a package declares, or whose lock file sits in it or a directory above it, up to the repository or workspace root. (as `{ lock }`).
- Sets `parent` to `lock && path.dirname(lock)`.
- **If** `parent` and `path.resolve(root)` is not `path.resolve(parent)`:
  - Calls `hash.update(JSON.stringify(["workspace", fileDigestIfExists(path.join(parent, "vibestac…`.
  - **If** `read` is "tests" and `packageScripts(parent).test` is `pnpm --filter ${manifest(root).name} test`:
    - Calls `packageInputs(parent, mode, read, environment, fresh)` (as `shared`).
    - Returns `undefined` if `shared` is missing or false.
    - Calls `hash.update(shared)`.
- Sets `externalGen` to `new Set<string>()`.
- Sets `served` to `(file: string) => !isTestFile(file) && ![DRIVERS, TRACES, COUNTEREXAMPLES].some((di…`.
- Sets `update` to `(from: string, file: string, checkGenImport: boolean): boolean => { const full = pa…`.
- **If** `read` is "tests":
  - Calls `workspaceTestFiles(root, parent)` (as `extra`).
  - Returns `undefined` if `extra` is missing or false.
  - **If** `parent`:
    - **For each `file` in `extra`:**
      - Calls `hash.update(JSON.stringify(["workspace-test-input", file, fileDigest(path.join(parent, …`.
- Calls `workspacePackages(root)` — A package and the workspace packages it depends on by `fields`, and theirs, each once: by its real directory and the name it is depended on by. (as `workspaces`).
- **For each `{ directory: from, name }` in `workspaces`:**
  - Calls `hash.update(JSON.stringify(name))`.
  - Sets `own` to `name === "."`.
  - Sets `specDir` to `loadConfig(from).spec.dir`.
  - Calls `prosePattern(specDir)` — What no test reads: a spec's prose and its Quint copy, and the prose `spec init` and these tools keep for people and agents at a package's top. (as `prose`).
  - Sets `lockPath` to ``${specDir}/lock.json``.
  - Sets `reads` to `{ tests: (file) => !prose.test(file) && file !== lockPath && !file.startsWith(`${SI…`.
  - Sets `keep` to `(file: string) => reads[read](file) && (own || (served(file) && !file.startsWith(`$…`.
  - Calls `manifest(from)` — A package's package.json, or nothing where it has none. (as `pkg`).
  - **If** `[pkg.dependencies, pkg.devDependencies, pkg.optionalDependencies, pkg.peerDependencies].some((deps) => Object.values(deps ?? {}).some((vers…`:
    - If `memoKey`, saves `memoKey` in `memo!.testInputs`.
    - Returns `undefined`.
  - Sets `gen` to `own || /(?:^|["/.])gen\//.test(JSON.stringify([pkg.exports, pkg.main, pkg.module, p…`.
  - **For each `file` in `own ? packageFiles(from, keep, { fixtures: true }) : depend…`:**
    - Sets `checkGen` to `!gen && /\.(?:[cm]?[jt]sx?|vibex?)$/.test(file)`.
    - If `update(from, file, checkGen)`, updates `gen = true`.
  - Sets `top` to `gen && fs.existsSync(path.join(from, "gen")) ? fs.readdirSync(path.join(from, "gen"…`.
  - **For each `file` in `top.filter(reads[read])`:**
    - Calls `update(from, file, false)`.
- **For each `dir` in `[...externalGen].sort()`:**
  - Calls `hash.update(JSON.stringify(["imported-gen", path.relative(root, dir)]))`.
  - If `!fs.existsSync(dir)`, skips to the next iteration.
  - **For each `file` in `fs.readdirSync(dir, { withFileTypes: true }).filter((e) => …`:**
    - Calls `hash.update(JSON.stringify([file, fileDigest(path.join(dir, file))]))`.
- If `lock`, calls `hash.update(lockSliceDigest(lock, workspaces.map((w) => w.directory)))`.
- Calls `hash.digest("hex")` (as `result`).
- If `memoKey`, saves `memoKey` in `memo!.testInputs`.
- Returns `result`.

*Source: [util.ts:1130–1218](../../../../packages/vibestack/src/util.ts#L1130-L1218)*

### `testReceipt(root, mode?)`

A successful complete Node test run, also restored by the Turbo test task.

*Takes `root` (`string`) and optional `mode` (`TestProfile`).*

Returns the result of `path.join(root, ".cache", `test-result-${mode}.json`)`.

*Source: [util.ts:1221](../../../../packages/vibestack/src/util.ts#L1221)*

### `testShardReceipt(root, mode, index, count)`

A successful sharded Node test run receipt for shard `index` of `count`.

*Takes `root` (`string`), `mode` (`TestProfile`), `index` (`number`), and `count` (`number`).*

Returns the result of `path.join(root, ".cache", `test-result-${mode}-shard-${index}-of-${count}.json`)`.

*Source: [util.ts:1224–1225](../../../../packages/vibestack/src/util.ts#L1224-L1225)*

### `hasCompleteTestReceipt(root, mode, fingerprint)`

True when either an unsharded test receipt or a complete 1..count set of sharded receipts matches `fingerprint`.

*Takes `root` (`string`), `mode` (`TestProfile`), and `fingerprint` (`string`); returns `boolean`.*

- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(testReceipt(root, mode), "utf8"))` (as `data`).
  - Returns `true` if `data.fingerprint` is `fingerprint` and `data.shard` is missing.
  **On failure:** handles it with ``.
- Calls `path.join(root, ".cache")` (as `cacheDir`).
- Sets `files` to `undefined`.
- Tries to updates `files = fs.readdirSync(cacheDir)`; if that fails, returns `false`.
- Sets `prefix` to ``test-result-${mode}-shard-``.
- Sets `shardPattern` to `new RegExp(`^${escapeRegex(prefix)}(\\d+)-of-(\\d+)\\.json$`)`.
- Sets `matchedByCount` to `new Map<number, Set<number>>()`.
- **For each `file` in `files`:**
  - Calls `shardPattern.exec(file)` (as `m`).
  - If `m` is missing or false, skips to the next iteration.
  - Calls `Number(m[1])` (as `index`).
  - Calls `Number(m[2])` (as `count`).
  - If `!Number.isInteger(index)` or `!Number.isInteger(count)` or `count` is below `1` or `index` is below `1` or `index` exceeds `count`, skips to the next iteration.
  - **Tries the following:**
    - Calls `JSON.parse(fs.readFileSync(path.join(cacheDir, file), "utf8"))` (as `data`).
    - If `data.fingerprint` is not `fingerprint` or `data.shard?.index` is not `index` or `data.shard?.count` is not `count`, skips to the next iteration.
    - Calls `matchedByCount.get(count)` (as `seen`).
    - **If** `seen` is missing or false:
      - Updates `seen = new Set()`.
      - Saves `count` in `matchedByCount`.
    - Calls `seen.add(index)`.
    - Returns `true` if `seen.size` is `count`.
    **On failure:** handles it with ``.
- Returns `false`.

*Source: [util.ts:1228–1258](../../../../packages/vibestack/src/util.ts#L1228-L1258)*

### `typecheckReceipt(root, compiler?)`

A successful typecheck receipt written by a standalone typecheck task (e.g. Turbo `typecheck`).

*Takes `root` (`string`) and optional `compiler` (`"vibelang" | "tsc"`).*

Returns the result of `path.join(root, ".cache", `typecheck-result-${compiler}.json`)`.

*Source: [util.ts:1261–1262](../../../../packages/vibestack/src/util.ts#L1261-L1262)*

### `writeTypecheckReceipt(root, compiler?, readFiles?)`

*Takes `root` (`string`), optional `compiler` (`"vibelang" | "tsc"`), and optional `readFiles` (`readonly string[]`); returns `boolean`.*

- Calls `testInputs(root, "normal", "types")` — A fingerprint of what a package's tests or its typecheck read: its files but `PROSE` and the simulations' traces, and the top of its gen/ (an owner's is mirrored from the root's), the fixtures nested under its test/, the workspace packages it depends on, the lock file and the fuzzing budget. Of a workspace package depended on, only what a dependent can load: not its spec/, Markdown outside fixtures/, tests, drivers, traces or counterexamples, nor the packages nested in it, nor its gen/ unless its scripts or its manifest reach into it, nor what git ignores unless it names it (`dependencyFiles`). (as `inputs`).
- Returns `false` if `inputs` is missing.
- Calls `configuredSnapshot(root)` — What a package's tsconfig.json names: itself, the configurations it extends and the files it includes, VibeLang's among them, plus the paths whose stat stamps guard skipping `tsconfig` parsing on warm checks. (as `snapshot`).
- Calls `snapshot.files.map((file) => [path.relative(root, file), fileDigestIfExists(file)])` (as `configured`).
- Calls `readFiles?.map((file) => [path.relative(root, file), fileDigestIfExists(file)])` (as `read`).
- Calls `writeWhole(typecheckReceipt(root, compiler), JSON.stringify({ format: "typecheck-receip…`.
- Returns `true`.

*Source: [util.ts:1264–1279](../../../../packages/vibestack/src/util.ts#L1264-L1279)*

### `readValidTypecheckReceipt(root, compiler, inputs)`

*Takes `root` (`string`), `compiler` (`"vibelang" | "tsc"`), and `inputs` (`string`); returns `{ safeSkip: boolean; configuredFiles: string[]; } | undefined`.*

- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(typecheckReceipt(root, compiler), "utf8"))` (as `raw`).
  - Returns `undefined` if `raw.format` is not "typecheck-receipt-v1" or `raw.compiler` is not `compiler` or `raw.fingerprint` is not `inputs` or `!Array.isArray(raw.configured)`.
  - Sets `saved` to `[]`.
  - **For each `item` in `raw.configured`:**
    - Returns `undefined` if `!Array.isArray(item)` or `item.length` is not `2` or `typeof item[0]` is not "string" or `typeof item[1]` is not "string".
    - Appends `[item[0], item[1]]` to `saved`.
  - **If** `raw.read` is present:
    - Returns `undefined` if `!Array.isArray(raw.read)`.
    - **For each `item` in `raw.read`:**
      - Returns `undefined` if `!Array.isArray(item)` or `item.length` is not `2` or `typeof item[0]` is not "string" or `typeof item[1]` is not "string".
      - Returns `undefined` if `fileDigestIfExists(path.join(root, item[0]))` is not `item[1]`.
  - Calls `configuredSnapshot(root)` — What a package's tsconfig.json names: itself, the configurations it extends and the files it includes, VibeLang's among them, plus the paths whose stat stamps guard skipping `tsconfig` parsing on warm checks. (as `snapshot`).
  - Calls `snapshot.files.map((file) => [path.relative(root, file), fileDigestIfExists(file)])` (as `current`).
  - Returns `undefined` if `saved.length` is not `current.length`.
  - **For let i = 0; i < saved.length; i++:**
    - Returns `undefined` if `saved[i]![0] !== current[i]![0]` or `saved[i]![1] !== current[i]![1]`.
  - Returns `{ safeSkip: snapshot.safeSkip && raw.safeSkip === true, configuredFiles: snapshot.files }`.
  **On failure:**
    - Returns `undefined`.

*Source: [util.ts:1281–1320](../../../../packages/vibestack/src/util.ts#L1281-L1320)*

### `withSpecDir(specDir, run)`

*Takes `specDir` (`string`) and `run` (`() => T`); returns `T`.*

Returns the result of `specDirContext.run(specDir, run)`.

*Source: [util.ts:1323](../../../../packages/vibestack/src/util.ts#L1323)*

### `citationMatcher(specDir)`

*Takes `specDir` (`string`); returns `{ prefix: RegExp; test: RegExp; }`.*

- Calls `citationMatchers.get(specDir)` (as `entry`).
- **If** `entry` is missing or false:
  - Sets `source` to ``(?<![\\w/.-])(${escapeRegex(specDir)}\\/${CITED_SPEC_PATH}), "``.
  - Updates `entry = { prefix: new RegExp(source, "g"), test: new RegExp(source …`.
  - Saves `specDir` in `citationMatchers`.
- Returns `entry`.

*Source: [util.ts:1328–1336](../../../../packages/vibestack/src/util.ts#L1328-L1336)*

### `ActiveCitationRegExp.test(input)`

*Takes `input` (`string`); returns `boolean`.*

Returns the result of `citationMatcher(specDirContext.getStore() ?? "spec").test.test(input)`.

*Source: [util.ts:1342–1344](../../../../packages/vibestack/src/util.ts#L1342-L1344)*

### `HAS_CITATION`

Where code cites a story or rule (AGENTS.md, "Tests").

*Returns `RegExp`.*

Sets `HAS_CITATION` to `new ActiveCitationRegExp()`.

*Source: [util.ts:1348](../../../../packages/vibestack/src/util.ts#L1348)*

### `citationHeading(row, targets?)`

*Takes `row` (`Citation`) and optional `targets` (`Pick<ReadonlySet<string>, "has">`); returns `string`.*

Returns `row.literalHeading && (!targets || targets.has(row.spec + "\0" + row.literalHeading)) ? r…`.

*Source: [util.ts:1351–1352](../../../../packages/vibestack/src/util.ts#L1351-L1352)*

### `citationKey(row)`

*Takes `row` (`Citation`); returns `string`.*

Returns `row.spec + "\0" + citationHeading(row)`.

*Source: [util.ts:1353](../../../../packages/vibestack/src/util.ts#L1353)*

### `scriptCitationRanges(file, text, script?)`

*Takes `file` (`string`), `text` (`string`), and optional `script` (`ScriptRegistration`); returns `CitationRange[]`.*

- Sets `tokens` to `script?.tokens ?? tokenize(text, file)`.
- Returns `[]` if `tokens` is missing or false.
- Sets `titles` to `new Set<number>()`.
- **If** `script` or `isTestFile(file)`:
  - **For each `{ open }` in `script?.blocks ?? scriptTests(tokens).blocks`:**
    - If `/^['"\x60]/.test(tokens[open + 1]?.text ?? "")`, calls `titles.add(open + 1)`.
- Sets `ranges` to `[]`.
- Sets `last` to `0`.
- **For each `[index, token]` in `tokens.entries()`:**
  - If `token.start` exceeds `last`, appends `[last, token.start]` to `ranges`.
  - If `titles` already contains `index`, appends `[token.start, token.start + token.text.length, true]` to `ranges`.
  - Updates `last = token.start + token.text.length`.
- If `last` is below `text.length`, appends `[last, text.length]` to `ranges`.
- Returns `ranges`.

*Source: [util.ts:1355–1373](../../../../packages/vibestack/src/util.ts#L1355-L1373)*

### `unescapeTitle(raw)`

*Takes `raw` (`string`); returns `{ text: string; offset: (index: number, edge: "start" | "end") => number; }`.*

- Calls `tsApi()` — Load TypeScript lazily so commands that never touch it skip its startup cost. (as `ts`).
- Calls `ts.createScanner(ts.ScriptTarget.Latest, true)` (as `scanner`).
- Sets `shifts` to `[]`.
- Sets `width` to `0`.
- Calls `raw.replace(/\\(?:u\{[\da-fA-F]+\}|u[\da-fA-F]{4}|x[\da-fA-F]{2}|\r\n|[\s\S])/g, (escap…` (as `text`).
- Helper **`offset(index, edge)`** — Calls `shifts.findLast(({ at, continuation }) => at < index || at === index && (!continuation …` (as `shift`), then returns `index + (shift?.width ?? 0)`.
- Returns `{ text, offset }`.

*Source: [util.ts:1375–1393](../../../../packages/vibestack/src/util.ts#L1375-L1393)*

### `jvmSource(text)`

*Takes `text` (`string`); returns `{ comments: CitationRange[]; code: string; }`.*

Sets `comments` to `[]`, calls `text.replace(/"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\/[^\n]*|\/\*[\s…` (as `code`), and returns `{ comments, code }`.

*Source: [util.ts:1395–1402](../../../../packages/vibestack/src/util.ts#L1395-L1402)*

### `citationMatches(file, text, specDir, includeDocs, script?)`

*Takes `file` (`string`), `text` (`string`), `specDir` (`string`), `includeDocs` (`boolean`), and optional `script` (`ScriptRegistration`); returns `{ start: number; end: number; citation: Citation; }[]`.*

- Sets `found` to `[]`.
- Returns `found` if `!text.includes(specDir + "/")`.
- Sets `ranges` to `undefined`.
- **If** `file` ends with `".rs"`:
  - Updates `ranges = rustLex(text).comments`.
- **Otherwise:**
  - **If** `/\.(?:java|kt)$/.test(file)`:
    - Updates `ranges = jvmSource(text).comments`.
  - **Otherwise:**
    - **If** `file` ends with `".py"`:
      - Calls `scanPythonLines(text.split("\n"))` (as `{ comments, docstrings }`).
      - Updates `ranges = includeDocs ? [...comments, ...docstrings].sort(([a], [b]) …`.
    - **Otherwise:**
      - **If** `/\.(?:[cm]?[jt]sx?|vibex?)$/i.test(file)`:
        - Updates `ranges = scriptCitationRanges(file, text, script)`.
      - **Otherwise:**
        - Updates `ranges = [[0, text.length]]`.
- Sets `pattern` to `citationMatcher(specDir).prefix`.
- Sets `line` to `1`.
- Sets `pos` to `0`.
- **For each `[from, to, title]` in `ranges`:**
  - Calls `text.slice(from, to)` (as `part`).
  - If `!part.includes(specDir + "/")`, skips to the next iteration.
  - Sets `decoded` to `unescapeTitle(part)` when `title` and `part.includes("\\")`, otherwise `undefined`.
  - **For each `row` in `(decoded?.text ?? part).matchAll(/[^\n]+/g)`:**
    - Sets `prefixes` to `[...row[0].matchAll(pattern)]`.
    - **For each `[i, match]` in `prefixes.entries()`:**
      - Sets `offset` to `match.index + match[0].length`.
      - Calls `quotedHeading.exec(row[0].slice(offset, prefixes[i + 1]?.index))` (as `quoted`).
      - If `quoted` is missing or false, skips to the next iteration.
      - Sets `index` to `row.index + match.index`.
      - Sets `limit` to `row.index + offset + quoted[0].length`.
      - Sets `start` to `from + (decoded?.offset(index, "start") ?? index)`.
      - Sets `end` to `from + (decoded?.offset(limit, "end") ?? limit)`.
      - **For pos < start:**
        - If `text[pos++]` is "\n", increments `line`.
      - Sets `literalHeading` to `quoted[1]`.
      - Calls `literalHeading.replace(/\\(["\\])/g, "$1")` (as `heading`).
      - Appends `{ start, end, citation: { at: file + ":" + line, spec: matc…` to `found`.
- Returns `found`.

*Source: [util.ts:1404–1440](../../../../packages/vibestack/src/util.ts#L1404-L1440)*

### `fileCitationSpans(file, text, specDir, script?)`

*Takes `file` (`string`), `text` (`string`), `specDir` (`string`), and optional `script` (`ScriptRegistration`); returns `{ start: number; end: number; citation: Citation; }[]`.*

Returns the result of `citationMatches(file, text, specDir, false, script)`.

*Source: [util.ts:1442–1444](../../../../packages/vibestack/src/util.ts#L1442-L1444)*

### `fileCitations(file, text, specDir?)`

*Takes `file` (`string`), `text` (`string`), and optional `specDir`; returns `Citation[]`.*

Returns the result of `citationMatches(file, text, specDir, true).map(({ citation }) => citation)`.

*Source: [util.ts:1446–1448](../../../../packages/vibestack/src/util.ts#L1446-L1448)*

### `cachedFileCitations(displayFile, absFile, specDir?)`

*Takes `displayFile` (`string`), `absFile` (`string`), and optional `specDir`; returns `Citation[]`.*

- Calls `fs.statSync(absFile, { bigint: true, throwIfNoEntry: false })` (as `stat`).
- Returns `[]` if `stat` is missing or false.
- Calls `heldStamp(stat)` — A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time. (as `at`).
- Sets `cacheKey` to ``${absFile}\0${specDir}\0${displayFile}``.
- Calls `citationsCache.get(cacheKey)` (as `cached`).
- **If** `cached` and `cached.stamp` is `at`:
  - Calls `putBounded(citationsCache, CITATIONS_CACHE_LIMIT, cacheKey, cached)`.
  - Returns `cached.items`.
- Calls `readFileWithDigest(absFile)` — A file's text and the SHA-256 hex digest of the same bytes, the digest remembered while its `heldStamp` holds. (as `{ text }`).
- Calls `fileCitations(displayFile, text, specDir)` (as `items`).
- If `at` is present, calls `putBounded(citationsCache, CITATIONS_CACHE_LIMIT, cacheKey, { stamp: at, items })`.
- Returns `items`.

*Source: [util.ts:1449–1463](../../../../packages/vibestack/src/util.ts#L1449-L1463)*

### `citations(root, dirs?)`

Every citation in the code of `dirs`, which are `codeDirs` (all of them unless given): an owner cites as the root does.

*Takes `root` (`string`) and optional `dirs` (`string[]`); returns `Citation[]`.*

Sets `specDir` to `loadConfig(root).spec.dir`, then returns the result of `dirs.flatMap((dir) => packageCode(path.join(root, dir)) .flatMap((f) => cachedFileCitat…`.

*Source: [util.ts:1466–1470](../../../../packages/vibestack/src/util.ts#L1466-L1470)*

### `citationTargets(specs)`

*Takes `specs` (`readonly Pick<Spec, "file" | "stories" | "rules">[]`); returns `Map<string, string[]>`.*

- Sets `valid` to `new Map<string, string[]>()`.
- Sets `add` to `(spec: string, title: string, key: string) => { const target = spec + "\0" + title;…`.
- **For each `s` in `specs`:**
  - **For each `t` in `s.stories`:**
    - Calls `add(s.file, t.title, t.title)`.
  - **For each `r` in `s.rules`:**
    - Calls `add(s.file, heading(r), r.key)`.
    - Calls `add(s.file, r.key, r.key)`.
- Returns `valid`.

*Source: [util.ts:1472–1488](../../../../packages/vibestack/src/util.ts#L1472-L1488)*

### `missingCitations(specs, found)`

*Takes `specs` (`Spec[]`) and `found` (`Citation[]`); returns `string[]`.*

- Calls `citationTargets(specs)` (as `valid`).
- Sets `issues` to `[]`.
- **For each `c` in `found`:**
  - Calls `citationHeading(c, valid)` (as `title`).
  - Calls `valid.get(c.spec + "\0" + title)` (as `keys`).
  - Sets `citation` to `c.at + " " + c.spec + ', "' + title + '"'`.
  - **If** `keys` is missing or false:
    - Appends `citation` to `issues`.
  - **Otherwise:**
    - If `keys.length` exceeds `1`, appends `citation + " is ambiguous. Cite the full heading " + keys.m…` to `issues`.
- Returns `issues`.

*Source: [util.ts:1490–1501](../../../../packages/vibestack/src/util.ts#L1490-L1501)*

### `danglingCitations(root, specs, dir?)`

Every citation in a package's code whose heading is no story or rule of that spec, as `file:line  citation`.

*Takes `root` (`string`), `specs` (`Spec[]`), and optional `dir` (`string`); returns `string[]`.*

Returns the result of `missingCitations(specs, citations(root, [dir]))`.

*Source: [util.ts:1503](../../../../packages/vibestack/src/util.ts#L1503)*

### `UNREAD`

A directory no stage reads in a package: build output, dependencies, saved explorations and hidden directories.

*Returns `RegExp`.*

Sets `UNREAD` to `/^(node_modules|dist|build|out|coverage|storybook-static|__traces__|__screenshots__…`.

*Source: [util.ts:1506](../../../../packages/vibestack/src/util.ts#L1506)*

### `packageFiles(root, keep, dir?, fixtures?, enters?, onSymlink?)`

A package's files under `dir` that `keep` accepts, as paths from it: not gen/, build output, dependencies, hidden directories (such as `.cache/`), `.DS_Store` or the worktree registry, nor the packages nested in it, which are checked on their own, except, with `fixtures`, those under a test/ directory, which its tests read; and in no directory `enters` refuses.

*Accepts props `root` (`string`), `keep` (`(file: string) => boolean`), optional `dir` (`string`), optional `fixtures` (`boolean`), optional `enters` (`(dir: string) => boolean`), and optional `onSymlink` (`(file: string) => void`); returns `string[]`.*

- Sets `out` to `[]`.
- Sets `declaredOwners` to `undefined`.
- Sets `specDir` to `"spec"`.
- **If** `fs.existsSync(path.join(root, "vibestack.json"))` or `fs.existsSync(path.join(root, "package.json"))`:
  - **Tries the following:**
    - Calls `loadConfig(root)` (as `cfg`).
    - Updates `specDir = cfg.spec.dir`.
    - Calls `Object.values(cfg.spec.owners).filter(Boolean)` (as `owners`).
    - If `owners.length`, updates `declaredOwners = new Set(owners)`.
    **On failure:** handles it with ``.
- Calls `cargoWorkspaceMemberDirs(root)` (as `cargoMembers`).
- Sets `walk` to `(current: string) => { for (const e of fs.readdirSync(path.join(root, current), { w…`.
- Calls `walk(dir)`.
- Returns the result of `out.sort()`.

*Source: [util.ts:1513–1547](../../../../packages/vibestack/src/util.ts#L1513-L1547)*

### `CODE_EXT`

*Returns `RegExp`.*

Sets `CODE_EXT` to `/\.(?:[cm]?[jt]sx?|vibex?|rs|py|sol|swift|kt|java)$/`.

*Source: [util.ts:1548](../../../../packages/vibestack/src/util.ts#L1548)*

### `isCodeFile(file)`

*Takes `file` (`string`); returns `boolean`.*

Returns `CODE_EXT.test(file) && !SIDECAR.test(file) && !/(?:^|\/)generated\/stories\//.test(file)`.

*Source: [util.ts:1549](../../../../packages/vibestack/src/util.ts#L1549)*

### `packageCode(root)`

*Takes `root` (`string`); returns `string[]`.*

Calls `path.relative(fs.realpathSync.native(root), import.meta.dirname).split(path.sep).join("…` (as `tools`), then returns the result of `packageFiles(root, isCodeFile, { enters: (dir) => dir !== tools })` — A package's files under `dir` that `keep` accepts, as paths from it: not gen/, build output, dependencies, hidden directories (such as `.cache/`), `.DS_Store` or the worktree registry, nor the packages nested in it, which are checked on their own, except, with `fixtures`, those under a test/ directory, which its tests read; and in no directory `enters` refuses.

*Source: [util.ts:1550–1553](../../../../packages/vibestack/src/util.ts#L1550-L1553)*

### `findGitTopLevel(root)`

*Takes `root` (`string`); returns `string | undefined`.*

- Sets `dir` to `undefined`.
- Tries to updates `dir = fs.realpathSync(path.resolve(root))`; if that fails, updates `dir = path.resolve(root)`.
- **For ; ; :**
  - Returns `dir` if `fs.lstatSync(path.join(dir, ".git"), { throwIfNoEntry: false })`.
  - Calls `path.dirname(dir)` (as `parent`).
  - Returns `undefined` if `parent` is `dir`.
  - Updates `dir = parent`.

*Source: [util.ts:1555–1564](../../../../packages/vibestack/src/util.ts#L1555-L1564)*

### `gitIgnored(root)`

What git ignores and does not track in a package, as paths from it, a directory's ending in "/": nothing outside a repository.

*Takes `root` (`string`); returns `Set<string>`.*

- Calls `currentCheckMemo()` (as `memo`).
- Calls `path.resolve(root)` (as `resolved`).
- **If** `memo`:
  - Calls `memo.gitIgnored.get(resolved)` (as `cached`).
  - Returns `cached` if `cached`.
- Calls `findGitTopLevel(resolved)` (as `gitTop`).
- **If** `gitTop` is missing or false:
  - Sets `empty` to `new Set<string>()`.
  - Saves `resolved` in `memo?.gitIgnored`.
  - Returns `empty`.
- **If** `memo`:
  - Sets `realRoot` to `undefined`.
  - Tries to updates `realRoot = fs.realpathSync(resolved)`; if that fails, updates `realRoot = resolved`.
  - Calls `path.relative(gitTop, realRoot).split(path.sep).join("/")` (as `rel`).
  - Calls `memo.gitRepoIgnored.get(gitTop)` (as `repoMap`).
  - **If** `repoMap` is missing or false:
    - Calls `spawnSync("git", ["ls-files", "-z", "--others", "--ignored", "--exclude-standard", "--d…` (as `listed`).
    - Sets `entries` to `listed.status === 0 ? listed.stdout.split("\0").filter((entry) => entry && entry !=…`.
    - Updates `repoMap = new Map([["", entries]])`.
    - Saves `gitTop` in `memo.gitRepoIgnored`.
  - Calls `repoMap.get("")` (as `allEntries`).
  - **If** `rel` is missing or false:
    - Sets `result` to `new Set(allEntries)`.
    - Saves `resolved` in `memo.gitIgnored`.
    - Returns `result`.
  - Sets `prefix` to ``${rel}/``.
  - Calls `allEntries.some((entry) => entry.endsWith("/") && (prefix === entry || prefix.startsWit…` (as `ancestorCollapsed`).
  - **If** `ancestorCollapsed` is missing or false:
    - Sets `scoped` to `new Set<string>()`.
    - **For each `entry` in `allEntries`:**
      - If `entry` starts with `prefix`, calls `scoped.add(entry.slice(prefix.length))`.
    - Saves `resolved` in `memo.gitIgnored`.
    - Returns `scoped`.
- Calls `spawnSync("git", ["ls-files", "-z", "--others", "--ignored", "--exclude-standard", "--d…` (as `listed`).
- Sets `ignored` to `new Set(listed.status === 0 ? listed.stdout.split("\0").filter((entry) => entry && …`.
- Saves `resolved` in `memo?.gitIgnored`.
- Returns `ignored`.

*Source: [util.ts:1567–1612](../../../../packages/vibestack/src/util.ts#L1567-L1612)*

### `NAMES_PATHS`

A file that may name what else is loaded: a script, a style sheet, a page or a configuration.

*Returns `RegExp`.*

Sets `NAMES_PATHS` to `/\.(?:[cm]?[jt]sx?|vibex?|css|html?|json)$/`.

*Source: [util.ts:1615](../../../../packages/vibestack/src/util.ts#L1615)*

### `stem(name)`

A name as code may write it, without what follows its first dot: `made` for `made.ts`, `made.js` or `made.d.ts`.

*Takes `name` (`string`); returns `string`.*

Returns the result of `name.replace(/(?<=.)\..*$/, "")`.

*Source: [util.ts:1619](../../../../packages/vibestack/src/util.ts#L1619)*

### `namesIn(file)`

The names a file writes, remembered while it holds the bytes they were read from.

*Takes `file` (`string`); returns `Names`.*

- Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })` (as `stat`).
- Sets `at` to `heldStamp(stat)` when `stat`, otherwise `undefined`.
- **If** `at` is present:
  - Calls `namesCache.get(file)` (as `cached`).
  - **If** `cached` and `cached.stamp` is `at`:
    - Calls `putBounded(namesCache, NAMES_CACHE_LIMIT, file, cached)`.
    - Returns `cached.names`.
- Calls `readFileWithDigest(file)` — A file's text and the SHA-256 hex digest of the same bytes, the digest remembered while its `heldStamp` holds. (as `{ text }`).
- Calls `extractNamesFromText(text)` (as `names`).
- If `at` is present, calls `putBounded(namesCache, NAMES_CACHE_LIMIT, file, { stamp: at, names })`.
- Returns `names`.

*Source: [util.ts:1624–1638](../../../../packages/vibestack/src/util.ts#L1624-L1638)*

### `dependencyFiles(root, keep)`

Of a workspace package depended on, the files `keep` accepts (`packageFiles`) that a dependent can reach: those git tracks or does not ignore, and each it ignores whose outermost ignored file or directory its manifest, or a file reached, names anywhere as a word, with any suffix: `./made.js` names an ignored `made.ts`, and an export of `./generated/tokens.css`, a template `${dir}/generated/${name}.json` or `gen*` names all of `generated/`. A pattern such as `**\/*.json` names nothing, so captures and build output that the package never names stay out, and an ignored directory is listed only once it is named.

*Takes `root` (`string`) and `keep` (`(file: string) => boolean`); returns `string[]`.*

- Calls `gitIgnored(root)` — What git ignores and does not track in a package, as paths from it, a directory's ending in "/": nothing outside a repository. (as `ignored`).
- Sets `unnamed` to `new Map<string, () => string[]>()`.
- Sets `enters` to `(dir: string) => { if (!ignored.has(`${dir}/`)) return true; unnamed.set(dir, () =>…`.
- Sets `reached` to `new Set<string>()`.
- **For each `file` in `packageFiles(root, keep, { enters })`:**
  - **If** `ignored` already contains `file`:
    - Saves `file` in `unnamed`.
  - **Otherwise:**
    - Calls `reached.add(file)`.
- Returns `[...reached]` if `unnamed.size` is missing or false.
- Sets `stems` to `new Set<string>()`.
- Sets `prefixes` to `new Set<string>()`.
- Sets `scan` to `(file: string) => { const names = namesIn(path.join(root, file)); for (const name o…`.
- **For each `file` in `new Set(["package.json", ...reached])`:**
  - If `NAMES_PATHS.test(file)` and `fs.existsSync(path.join(root, file))`, calls `scan(file)`.
- **For let found = true; found; :**
  - Updates `found = false`.
  - **For each `[entry, under]` in `unnamed`:**
    - Calls `path.posix.basename(entry)` (as `name`).
    - If `!stems.has(stem(name))` and `![...prefixes].some((prefix) => name.startsWith(prefix))`, skips to the next iteration.
    - Removes `entry` from `unnamed`.
    - Updates `found = true`.
    - **For each `file` in `under()`:**
      - Calls `reached.add(file)`.
      - If `NAMES_PATHS.test(file)`, calls `scan(file)`.
- Returns the result of `[...reached].sort()`.

*Source: [util.ts:1648–1684](../../../../packages/vibestack/src/util.ts#L1648-L1684)*

### `isTestFile(file)`

A test of a package across supported targets, excluding conformance drivers.

*Takes `file` (`string`); returns `boolean`.*

Returns `!/(?:^|\/)generated\/stories\//.test(file) && TEST_FILE_PATTERNS.some((pattern) => patter…`.

*Source: [util.ts:1698](../../../../packages/vibestack/src/util.ts#L1698)*

### `TRACES`

Where a package keeps its drivers, the traces they replay and the counterexamples the simulator found (SPEC.md, "Conformance").

*Returns `"test/traces"`.*

Sets `TRACES` to `"test/traces"`.

*Source: [util.ts:1701](../../../../packages/vibestack/src/util.ts#L1701)*

### `DRIVERS`

Where a package keeps its drivers, the traces they replay and the counterexamples the simulator found (SPEC.md, "Conformance").

*Returns `"test/drivers"`.*

Sets `DRIVERS` to `"test/drivers"`.

*Source: [util.ts:1701](../../../../packages/vibestack/src/util.ts#L1701)*

### `COUNTEREXAMPLES`

Where a package keeps its drivers, the traces they replay and the counterexamples the simulator found (SPEC.md, "Conformance").

*Returns `"test/counterexamples"`.*

Sets `COUNTEREXAMPLES` to `"test/counterexamples"`.

*Source: [util.ts:1701](../../../../packages/vibestack/src/util.ts#L1701)*

### `SIMULATIONS`

Where Quint writes the traces of the simulations a check ran.

*Returns `"gen/traces"`.*

Sets `SIMULATIONS` to `"gen/traces"`.

*Source: [util.ts:1703](../../../../packages/vibestack/src/util.ts#L1703)*

### `hasLineBreak(text, from, to)`

*Takes `text` (`string`), `from` (`number`), and `to` (`number`); returns `boolean`.*

- **For let i = from; i < to; i++:**
  - Calls `text.charCodeAt(i)` (as `code`).
  - Returns `true` if `code` is `10` or `code` is `13`.
- Returns `false`.

*Source: [util.ts:1709–1715](../../../../packages/vibestack/src/util.ts#L1709-L1715)*

### `tokenizeJsx(text)`

*Takes `text` (`string`); returns `Token[] | undefined`.*

- Calls `tsApi()` — Load TypeScript lazily so commands that never touch it skip its startup cost. (as `ts`).
- Sets `K` to `ts.SyntaxKind`.
- Calls `ts.createSourceFile("file.tsx", text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX)` (as `source`).
- Sets `out` to `[]`.
- Sets `open` to `[]`.
- Sets `balanced` to `true`.
- Sets `walk` to `(node: TS.Node) => { if (!balanced || ts.isJSDoc(node)) return; const children = no…`.
- Calls `walk(source)`.
- Returns `balanced && !open.length ? out : undefined`.

*Source: [util.ts:1717–1746](../../../../packages/vibestack/src/util.ts#L1717-L1746)*

### `tokenize(text, file?)`

A script's tokens, or nothing if its brackets do not balance; TypeScript's scanner reads VibeLang's too.

*Takes `text` (`string`) and optional `file` (`string`); returns `Token[] | undefined`.*

- If `file` is present and `JSX_FILE.test(file)`, returns the result of `tokenizeJsx(text)`.
- Sets `K` to `tsApi().SyntaxKind`.
- Calls `tsApi().createScanner(tsApi().ScriptTarget.Latest, true, tsApi().LanguageVariant.Standa…` (as `scanner`).
- Sets `out` to `[]`.
- Sets `open` to `[]`.
- **For let kind = scanner.scan(); kind !== K.EndOfFileToken; kind = scanner.scan():**
  - Sets `last` to `out.at(-1)?.text ?? ""`.
  - Sets `dividesAfter` to `(/[\w$)\]}'"`]$/.test(last) && !/^(?:return|typeof|instanceof|in|of|new|delete|void…`.
  - If `kind` is `K.SlashToken` or `kind` is `K.SlashEqualsToken` and `dividesAfter` is missing or false, updates `kind = scanner.reScanSlashToken()`.
  - If `kind` is `K.CloseBraceToken` and `open.at(-1)`, updates `kind = scanner.reScanTemplateToken(false)`.
  - **If** `kind` is `K.CloseParenToken` or `kind` is `K.CloseBracketToken` or `kind` is `K.CloseBraceToken` or `kind` is `K.TemplateTail`:
    - Returns `undefined` if `open.length` is missing or false.
    - Calls `open.pop()`.
  - Appends `{ text: scanner.getTokenText(), pos: scanner.getTokenFullSt…` to `out`.
  - If `kind` is `K.OpenParenToken` or `kind` is `K.OpenBracketToken` or `kind` is `K.OpenBraceToken` or `kind` is `K.TemplateHead`, appends `kind === K.TemplateHead` to `open`.
- Returns `open.length ? undefined : out`.

*Source: [util.ts:1749–1771](../../../../packages/vibestack/src/util.ts#L1749-L1771)*

### `packageManager(root)`

The package manager a package declares, or whose lock file sits in it or a directory above it, up to the repository or workspace root.

*Takes `root` (`string`); returns `{ name: string; lock?: string; }`.*

- Calls `currentCheckMemo()` (as `memo`).
- Calls `path.resolve(root)` (as `resolved`).
- Calls `memo?.packageManagers.get(resolved)` (as `cached`).
- Returns `cached` if `cached`.
- Sets `locks` to `{ "pnpm-lock.yaml": "pnpm", "bun.lock": "bun", "bun.lockb": "bun", "yarn.lock": "ya…`.
- Sets `declared` to `undefined`.
- Sets `result` to `undefined`.
- **For let dir = resolved; ; dir = path.dirname(dir):**
  - Calls `manifest(dir)` — A package's package.json, or nothing where it has none. (as `pkg`).
  - Updates `declared ??= pkg.packageManager?.split("@")[0]`.
  - Finds the matching item in `Object.keys(locks)` ((f) => fs.existsSync(path.join(dir, f))) (as `lock`).
  - **If** `lock`:
    - Updates `result = { name: declared ?? locks[lock], lock: path.join(dir, lock)…`.
    - Exits the loop.
  - **If** `pkg.workspaces` or `fs.existsSync(path.join(dir, "pnpm-workspace.yaml"))` or `fs.existsSync(path.join(dir, ".git"))` or `path.dirname(dir)` is `dir`:
    - Updates `result = { name: declared ?? "npm" }`.
    - Exits the loop.
- Saves `resolved` in `memo?.packageManagers`.
- Returns `result`.

*Source: [util.ts:1774–1791](../../../../packages/vibestack/src/util.ts#L1774-L1791)*

### `readRawCargoPackageName(cargoTomlPath)`

Read raw `[package] name` (preserving hyphens) from a `Cargo.toml` file.

*Takes `cargoTomlPath` (`string`); returns `string | undefined`.*

- Returns `undefined` if `!fs.existsSync(cargoTomlPath)`.
- **Tries the following:**
  - Calls `fs.readFileSync(cargoTomlPath, "utf8")` (as `text`).
  - Sets `inPkg` to `false`.
  - **For each `rawLine` in `text.split(/\r?\n/)`:**
    - Calls `rawLine.replace(/#.*$/, "").trim()` (as `line`).
    - If `line` is missing or false, skips to the next iteration.
    - **If** `line` starts with `"["`:
      - Updates `inPkg = /^\[package\]$/i.test(line)`.
      - Skips to the next iteration.
    - If `inPkg` is missing or false, skips to the next iteration.
    - Calls `/^name\s*=\s*["']([^"']+)["']/.exec(line)` (as `match`).
    - If `match?.[1]?.trim()`, returns the result of `match[1].trim()`.
  **On failure:** handles it with ``.
- Returns `undefined`.

*Source: [util.ts:1794–1812](../../../../packages/vibestack/src/util.ts#L1794-L1812)*

### `readCargoPackageName(cargoTomlPath)`

Read `[package] name` from a Cargo.toml file, normalized to Rust's underscore crate identifier.

*Takes `cargoTomlPath` (`string`); returns `string | undefined`.*

Returns the result of `readRawCargoPackageName(cargoTomlPath)?.replaceAll("-", "_")`.

*Source: [util.ts:1815–1817](../../../../packages/vibestack/src/util.ts#L1815-L1817)*

### `discoverCargoWorkspaceMembers(ownerRoot, options?)`

Discover Cargo workspace member relative directories under `ownerRoot` (expanding globs and excludes safely).

*Takes `ownerRoot` (`string`) and optional `options` (`{ readonly excludeDirs?: ReadonlySet<string>; readonly dirP…`); returns `string[]`.*

- Sets `cargoPath` to `options?.manifestPath ?? path.join(ownerRoot, "Cargo.toml")`.
- Returns `[]` if `!fs.existsSync(cargoPath)`.
- Sets `cargoText` to `undefined`.
- Tries to updates `cargoText = fs.readFileSync(cargoPath, "utf8")`; if that fails, returns `[]`.
- Calls `parseTomlStringArray(cargoText, /^\[workspace\]$/i, "members")` — Parse a TOML string array value (e.g. `members = [...]`) under a matching `[section]`. (as `members`).
- Returns `[]` if `members` is empty.
- Sets `normRel` to `(rel: string) => rel.trim().replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace…`.
- Sets `excluded` to `new Set<string>()`.
- **For each `rawEx` in `parseTomlStringArray(cargoText, /^\[workspace\]$/i, "exclud…`:**
  - Calls `normRel(rawEx)` (as `normEx`).
  - If `normEx`, calls `excluded.add(normEx)`.
  - **For each `hit` in `expandWorkspacePattern(ownerRoot, rawEx)`:**
    - Calls `excluded.add(hit)`.
- Sets `dirPrefix` to `options?.dirPrefix ?? ""`.
- Sets `excludeDirs` to `options?.excludeDirs`.
- Sets `skipWithSpec` to `options?.skipWithSpec ?? false`.
- Sets `includeGen` to `options?.includeGen ?? false`.
- Sets `requireCargoToml` to `options?.requireCargoToml ?? false`.
- Calls `path.resolve(ownerRoot)` (as `rootAbs`).
- Sets `out` to `[]`.
- Sets `addCandidate` to `(norm: string, fromGlob: boolean): void => { if (!norm || (!includeGen && norm === …`.
- **For each `rawPattern` in `members`:**
  - Calls `rawPattern.includes("*")` (as `fromGlob`).
  - **For each `hit` in `expandWorkspacePattern(ownerRoot, rawPattern)`:**
    - Calls `addCandidate(hit, fromGlob)`.
- Returns the result of `[...new Set(out)].sort()`.

*Source: [util.ts:1822–1878](../../../../packages/vibestack/src/util.ts#L1822-L1878)*

### `findCodeBraceBlockEnd(lines, startIdx, ext?)`

Find the 1-based closing line of a `{ ... }` block starting at 0-based `startIdx`, ignoring strings and comments.

*Takes `lines` (`readonly string[]`), `startIdx` (`number`), and optional `ext` (`string`); returns `number`.*

- Sets `depth` to `0`.
- Sets `opened` to `false`.
- Sets `blockCommentDepth` to `0`.
- Sets `inTripleQuote` to `false`.
- Sets `rawHashes` to `-1`.
- Sets `isRust` to `ext === ".rs"`.
- Sets `supportsTriple` to `ext === ".swift" || ext === ".kt" || ext === ".java"`.
- **For let i = startIdx; i < lines.length; i += 1:**
  - Sets `line` to `lines[i]`.
  - Sets `k` to `0`.
  - **For k < line.length:**
    - Sets `ch` to `line[k]`.
    - Sets `next` to `line[k + 1]`.
    - **If** `blockCommentDepth` exceeds `0`:
      - **If** `isRust` and `ch` is "/" and `next` is "*":
        - Updates `blockCommentDepth += 1`.
        - Updates `k += 2`.
        - Skips to the next iteration.
      - **If** `ch` is "*" and `next` is "/":
        - Updates `blockCommentDepth -= 1`.
        - Updates `k += 2`.
        - Skips to the next iteration.
      - Updates `k += 1`.
      - Skips to the next iteration.
    - **If** `rawHashes` is at least `0`:
      - **If** `ch` is '"':
        - Sets `matched` to `0`.
        - **For matched < rawHashes && line[k + 1 + matched] === "#":**
          - Updates `matched += 1`.
        - **If** `matched` is `rawHashes`:
          - Updates `rawHashes = -1`.
          - Updates `k += 1 + rawHashes`.
          - Skips to the next iteration.
      - Updates `k += 1`.
      - Skips to the next iteration.
    - **If** `inTripleQuote`:
      - **If** `ch` is '"' and `next` is '"' and `line[k + 2]` is '"':
        - Updates `inTripleQuote = false`.
        - Updates `k += 3`.
        - Skips to the next iteration.
      - Updates `k += 1`.
      - Skips to the next iteration.
    - If `ch` is "/" and `next` is "/", exits the loop.
    - **If** `ch` is "/" and `next` is "*":
      - Updates `blockCommentDepth = 1`.
      - Updates `k += 2`.
      - Skips to the next iteration.
    - **If** `supportsTriple` and `ch` is '"' and `next` is '"' and `line[k + 2]` is '"':
      - Updates `inTripleQuote = true`.
      - Updates `k += 3`.
      - Skips to the next iteration.
    - **If** `isRust` and `ch` is "r" or `ch` is "b" and `next` is "r":
      - Sets `prefixLen` to `2` when `ch` is "b", otherwise `1`.
      - Sets `prev` to `line[k - 1]!` when `k` exceeds `0`, otherwise `" "`.
      - **If** `!/[A-Za-z0-9_]/.test(prev)`:
        - Sets `h` to `0`.
        - **For line[k + prefixLen + h] === "#":**
          - Updates `h += 1`.
        - **If** `line[k + prefixLen + h]` is '"':
          - Updates `rawHashes = h`.
          - Updates `k += prefixLen + h + 1`.
          - Skips to the next iteration.
    - **If** `ch` is '"':
      - Updates `k += 1`.
      - **For k < line.length:**
        - **If** `line[k]` is "\\":
          - Updates `k += 2`.
          - Skips to the next iteration.
        - **If** `line[k]` is '"':
          - Updates `k += 1`.
          - Exits the loop.
        - Updates `k += 1`.
      - Skips to the next iteration.
    - **If** `ch` is "'":
      - **If** `isRust`:
        - **If** `next` is "\\" and `k + 2` is below `line.length`:
          - Sets `end` to `k + 3`.
          - **For end < line.length && line[end] !== "'" && end - k < 12:**
            - Updates `end += 1`.
          - **If** `line[end]` is "'":
            - Updates `k = end + 1`.
            - Skips to the next iteration.
        - **Otherwise:**
          - **If** `next` is present and `next` is not "'" and `line[k + 2]` is "'":
            - Updates `k += 3`.
            - Skips to the next iteration.
      - **Otherwise:**
        - Updates `k += 1`.
        - **For k < line.length:**
          - **If** `line[k]` is "\\":
            - Updates `k += 2`.
            - Skips to the next iteration.
          - **If** `line[k]` is "'":
            - Updates `k += 1`.
            - Exits the loop.
          - Updates `k += 1`.
        - Skips to the next iteration.
    - **If** `ch` is "{":
      - Updates `depth += 1`.
      - Updates `opened = true`.
    - **Otherwise:**
      - **If** `ch` is "}":
        - Updates `depth -= 1`.
        - Returns `i + 1` if `opened` and `depth` is at most `0`.
    - Updates `k += 1`.
- Returns `lines.length`.

*Source: [util.ts:1881–1989](../../../../packages/vibestack/src/util.ts#L1881-L1989)*

### `scanRustTestFns(lines, code?)`

*Takes `lines` (`readonly string[]`) and optional `code` (`readonly string[]`); returns `RustTestSpan[]`.*

- Sets `fns` to `[]`.
- Sets `disabled` to `/#\s*\[\s*(?:ignore\b|cfg_attr\s*\(\s*test\s*,\s*ignore\b|cfg\s*\(\s*(?:any\s*\(\s*…`.
- Calls `code.join("\n")` (as `source`).
- Sets `annotated` to `/(?:^|(?<=\{))[ \t]*((?:#\s*!?\s*\[(?:[^[\]]|\[[^\]]*\])*\]\s*)+)(?:pub(?:\([^)]*\)…`.
- Sets `line` to `1`.
- Sets `offset` to `0`.
- **For each `match` in `source.matchAll(annotated)`:**
  - Sets `attrs` to `match[1]`.
  - If `!/#\s*\[\s*(?:\w+\s*::\s*)*(?:test|rstest|proptest)\b/.test(attrs)`, skips to the next iteration.
  - **For offset < match.index:**
    - If `source[offset++]` is "\n", increments `line`.
  - Sets `startLine` to `line + attrs.split("\n").length - 1`.
  - Calls `findCodeBraceBlockEnd(code, startLine - 1, ".rs")` — Find the 1-based closing line of a `{ ... }` block starting at 0-based `startIdx`, ignoring strings and comments. (as `endLine`).
  - Calls `code.slice(startLine - 1, endLine).join("").replace(/^.*?\bfn\s+/, "")` (as `fn`).
  - Calls `fn.slice(fn.indexOf("{") + 1, fn.lastIndexOf("}")).replace(/\s+/g, "")` (as `body`).
  - Sets `inactive` to `disabled.test(attrs) || /^(?:return)?(?:Ok\(\(\)\)|\(\)|assert!\(true\)|todo!\(\)|u…`.
  - Appends `{ name: match[2]!, startLine, attrLine: line, endLine, ...(…` to `fns`.
- Returns `fns` if `fns.length` is missing or false.
- **For let i = code.length - 1; i >= 0; i--:**
  - Calls `/^\s*(?:#\s*\[[^\]]*\]\s*)*(?:pub(?:\([^)]*\))?\s+)?mod\s+(\w+)\s*\{/.exec(code[i]!)` (as `mod`).
  - If `mod` is missing or false and `!/^\s*(?:\w+::)*proptest!\s*\{/.test(code[i]!)`, skips to the next iteration.
  - Calls `findCodeBraceBlockEnd(code, i, ".rs")` — Find the 1-based closing line of a `{ ... }` block starting at 0-based `startIdx`, ignoring strings and comments. (as `end`).
  - Calls `fns.filter((f) => f.startLine > i && f.startLine <= end)` (as `members`).
  - **If** `mod`:
    - Sets `first` to `i`.
    - **For first > 0 && /^\s*(?:#\s*\[[^\]]*\]\s*)?$/.test(code[first …:**
      - Decrements `first`.
    - Calls `disabled.test([...code.slice(first, i), mod[0]].join("\n"))` (as `skipped`).
    - **For each `member` in `members`:**
      - Updates `member.name = mod[1]! + "::" + member.name`.
      - If `skipped`, updates `member.inactive = true`.
  - **Otherwise:**
    - If `members.length` is `1`, updates `members[0]!.attrLine = i + 1`.
- Returns `fns`.

*Source: [util.ts:1999–2037](../../../../packages/vibestack/src/util.ts#L1999-L2037)*
