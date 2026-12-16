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

If the process' platform is "win32", returns nothing (`undefined`) when `/["%&^]/.test(binPath)`, otherwise returns `/\s/.test(binPath) ? `"${binPath}"` : binPath`, then delegates to `shellQuote(binPath)`.

*Source: [util.ts:25–31](../../../../packages/vibestack/src/util.ts#L25-L31)*

### `tsApi()`

Load TypeScript lazily so commands that never touch it skip its startup cost.

- Returns the ts module if the ts module exists.
- When the require is a function:
  - Tries to returns `tsModule = require("typescript") as typeof TS`; if that fails, throws `error` if `!isRecord(error)` or the error's code is not "MODULE_NOT_FOUND".
- Calls `createRequire(import.meta.url)`.
- Returns `tsModule = fromHere("typescript") as typeof TS`.

*Source: [util.ts:35–47](../../../../packages/vibestack/src/util.ts#L35-L47)*

### `digest(text)`

*Takes `text` (`string`).*

Delegates to `createHash("sha256").update(text).digest("hex")`.

*Source: [util.ts:49](../../../../packages/vibestack/src/util.ts#L49)*

### `sha(parts)`

A hash of several texts, in which no two lists of texts give the same input.

*Takes `parts` (`string[]`).*

Delegates to `digest(JSON.stringify(parts))`.

*Source: [util.ts:51](../../../../packages/vibestack/src/util.ts#L51)*

### `short(text)`

*Takes `text` (`string`).*

Delegates to `digest(text).slice(0, 12)`.

*Source: [util.ts:52](../../../../packages/vibestack/src/util.ts#L52)*

### `indent(s, by?)`

*Takes `s` (`string`) and optional `by` (`number`); returns `string`.*

Delegates to `s.split("\n").map((l) => " ".repeat(by) + l).join("\n")`.

*Source: [util.ts:53](../../../../packages/vibestack/src/util.ts#L53)*

### `allDone(promises)`

What each promise gives, once every one has finished: a failure is thrown only then, so that nothing is left running.

*Takes `promises` (`T`); returns `Promise<{ -readonly [I in keyof T]: Awaited<T[I]>; }>`.*

*Source: [util.ts:55](../../../../packages/vibestack/src/util.ts#L55)*

### `allDone(promises)`

*Takes `promises` (`readonly unknown[]`); asynchronously returns `Promise<unknown[]>`.*

Runs `promises` concurrently and collects every outcome, then delegates to `settled.map((r) => { if (r.status === "rejected") throw r.reason; return r.value; })`.

*Source: [util.ts:56–62](../../../../packages/vibestack/src/util.ts#L56-L62)*

### `pool(items, work, concurrency?)`

What `work` gives for each item, with at most `concurrency` of them running at once: a failure is thrown only once every lane has stopped.

*Takes `items` (`readonly T[]`), `work` (`(item: T) => Promise<R>`), and optional `concurrency` (`number`); asynchronously returns `Promise<R[]>`.*

- Sets the results to `new Array(items.length)`.
- Sets the next to 0.
- Sets the lane to `async () => { while (next < items.length) { const i = next++; results[i] = await wo…`.
- Awaits `allDone(Array.from({ length: Math.min(items.length, Math.max(1, concurrency)) }, lane))`.
- Returns the results.

*Source: [util.ts:65–76](../../../../packages/vibestack/src/util.ts#L65-L76)*

### `filesUnder(root, dir)`

Regular files (including symlinks targeting regular files) below a project directory.

*Takes `root` (`string`) and `dir` (`string`); returns `string[]`.*

- Calls `path.join(root, dir)`.
- Returns an empty list if `!fs.existsSync(base)`.
- Sets the out to an empty list.
- Sets the stack to `[base]`.
- While the stack is non-empty:
  - Calls `stack.pop()`.
  - Walks through each e in `fs.readdirSync(current, { withFileTypes: true })`:
    - Calls `path.join(current, e.name)`.
    - When `e.isDirectory()`:
      - Appends the full to the stack.
    - Otherwise:
      - If `e.isFile()` or `e.isSymbolicLink()` and `fs.statSync(full, { throwIfNoEntry: false })?.isFile()` is true, appends `path.relative(root, full).split(path.sep).join("/")` to the out.
- Delegates to `out.sort()`.

*Source: [util.ts:79–96](../../../../packages/vibestack/src/util.ts#L79-L96)*

### `contractMarker(file, bytes)`

*Takes `file` (`string`) and `bytes` (`Buffer`).*

Returns `file.endsWith(".py") ? hasPythonDirective(bytes) : bytes.includes("//@")`.

*Source: [util.ts:104](../../../../packages/vibestack/src/util.ts#L104)*

### `extractNamesFromText(text)`

*Takes `text` (`string`); returns `Names`.*

- Sets the stems to whether `new Set<string>()`.
- Sets the prefixes to whether `new Set<string>()`.
- For each `[word]` in `text.matchAll(WORD)`:
  - Calls `word.indexOf("*")`.
  - When the wild is below 0:
    - Calls `stems.add(stem(word))`.
  - Otherwise:
    - If the wild exceeds 0, calls `prefixes.add(word.slice(0, wild))`.
- Returns `{ stems: [...stems], prefixes: [...prefixes] }`.

*Source: [util.ts:111–120](../../../../packages/vibestack/src/util.ts#L111-L120)*

### `putBounded(map, limit, key, value)`

*Takes `map` (`Map<string, V>`), `limit` (`number`), `key` (`string`), and `value` (`V`).*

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

*Takes `file` (`string`) and `entry` (`Stamped`).*

- When the entry's stamp is missing:
  - Removes the file from the file digest cache.
- Otherwise:
  - Calls `putBounded(fileDigestCache, FILE_DIGEST_CACHE_LIMIT, file, entry)`.

*Source: [util.ts:132–135](../../../../packages/vibestack/src/util.ts#L132-L135)*

### `heldStamp(stat)`

A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.

*Takes `stat` (`fs.BigIntStats`); returns `string | undefined`.*

Sets the changed to the stat's mtime ns when the stat's mtime ns exceeds the stat's ctime ns, otherwise the stat's ctime ns, then returns whether the changed is below `BigInt(Date.now()) * 1_000_000n - SETTLE_NS ? formatStamp(stat) : undefined`.

*Source: [util.ts:149–152](../../../../packages/vibestack/src/util.ts#L149-L152)*

### `generatedImports(file, bytes, text?)`

*Takes `file` (`string`), `bytes` (`Buffer`), and optional `text` (`string`); returns `readonly string[]`.*

Returns the no imports if `!/\.(?:[cm]?[jt]sx?|vibex?)$/.test(file)` or `!bytes.includes("../")` or `!bytes.includes("gen/")`, then delegates to `Array.from((text ?? bytes.toString("utf8")).matchAll(/["'`](\.\.\/(?:[^"'`\r\n]+\/)?gen…`.

*Source: [util.ts:155–158](../../../../packages/vibestack/src/util.ts#L155-L158)*

### `statEntry(file, checkGen?, wantNames?)`

*Takes `file` (`string`), optional `checkGen` (`(text: string) => boolean`), and optional `wantNames` (`boolean`); returns `Stamped | undefined`.*

- Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`.
- Returns nothing (`undefined`) if the stat is missing.
- Calls `heldStamp(stat)` (A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.).
- Looks up the file in the file digest cache.
- When the cached exists and the cached's stamp is the at:
  - Calls `putDigestCache(file, cached)` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
  - Returns the cached.
- Calls `fs.readFileSync(file)`.
- Sets the text to `bytes.toString("utf8")` when the check gen exists or the want names exists, otherwise nothing (`undefined`).
- Sets the entry to `{ stamp: at, sha: createHash("sha256").update(bytes).digest("hex"), hasContract: co…`.
- If the want names exists and the text is present and the at is present, calls `putBounded(namesCache, NAMES_CACHE_LIMIT, file, { stamp: at, names: extractNamesFromTex…`.
- Calls `putDigestCache(file, entry)` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
- Returns the entry.

*Source: [util.ts:160–182](../../../../packages/vibestack/src/util.ts#L160-L182)*

### `readFileWithDigest(file)`

A file's text and the SHA-256 hex digest of the same bytes, the digest remembered while its `heldStamp` holds.

*Takes `file` (`string`); returns `{ sha: string; text: string; }`.*

- Calls `heldStamp(fs.statSync(file, { bigint: true }))` (A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.).
- Looks up the file in the file digest cache.
- Calls `fs.readFileSync(file)`.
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

*Takes `file` (`string`); returns `string | undefined`.*

Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`, then returns `stat ? heldStamp(stat) : undefined`.

*Source: [util.ts:202–205](../../../../packages/vibestack/src/util.ts#L202-L205)*

### `fileMayRunFormalTools(file)`

*Takes `file` (`string`); returns `boolean`.*

- Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`.
- Returns false if the stat is missing.
- Calls `heldStamp(stat)` (A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.).
- Looks up the file in the file digest cache.
- When the cached exists and the cached's stamp is the at and the cached's may run tools is present:
  - Calls `putDigestCache(file, cached)` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
  - Returns the cached's may run tools.
- Calls `fs.readFileSync(file)`.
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

*Takes `root` (`string`) and `stage` (`"tests" | "traces"`); returns `boolean`.*

- Calls `manifest(root)` (A package's package.json, or nothing where it has none.).
- Sets the scripts to `pkg.scripts ?? {}`.
- When the stage is "tests":
  - Sets the test script to the scripts' test when the scripts' test is a string, otherwise "".
  - Returns true if the test script exists and `!/\bvitest\b/.test(testScript)` or `PLAIN_TEST_SCRIPT_FORBIDDEN.test(testScript)`.
- Otherwise:
  - Returns true if `Object.keys(scripts).some((name) => name.startsWith("driver:"))`.
- For each `{ directory }` in `workspacePackages(root)`:
  - Sets the dep package to the package when the directory is the root, otherwise `manifest(directory)`.
  - Returns true if `depPkg.dependencies` and `FORMAL_DEP_NAMES.some((dep) => dep in depPkg.dependencies)`.
  - Walks through each file in `packageFiles(directory, isCodeFile)`:
    - Returns true if `fileMayRunFormalTools(path.join(directory, file))`.
- Returns false.

*Source: [util.ts:237–254](../../../../packages/vibestack/src/util.ts#L237-L254)*

### `cachedFileData(file, key, compute)`

*Takes `file` (`string`), `key` (`"shelled" | "rustInputs" | "cargoInputs"`), and `compute` (`(bytes: Buffer) => T`); returns `T`.*

- Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`.
- Throws an error (`ENOENT: no such file or directory, open '${file}'`) if the stat is missing.
- Calls `heldStamp(stat)` (A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.).
- Looks up the file in the file digest cache.
- When the cached exists and the cached's stamp is the at and the entry for the key in cached is not undefined:
  - Calls `putDigestCache(file, cached)` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
  - Returns the entry for the key in cached.
- Calls `fs.readFileSync(file)`.
- Calls `compute(bytes)`.
- When the cached exists and the cached's stamp is the at:
  - Updates `cached[key] = computed as unknown as string[]`.
  - Returns the computed.
- Sets the entry to `{ stamp: at, sha: createHash("sha256").update(bytes).digest("hex"), externalGen: ge…`.
- Calls `putDigestCache(file, entry)` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
- Returns the computed.

*Source: [util.ts:256–279](../../../../packages/vibestack/src/util.ts#L256-L279)*

### `fileDigest(file)`

SHA-256 hex digest of a file, remembered while its `heldStamp` holds.

*Takes `file` (`string`); returns `string`.*

Calls `statEntry(file)`, throws an error (`ENOENT: no such file or directory, open '${file}'`) if the entry is missing, and returns the entry's sha.

*Source: [util.ts:282–286](../../../../packages/vibestack/src/util.ts#L282-L286)*

### `fileDigestIfExists(file)`

SHA-256 hex digest of a file if it exists, or "" if absent.

*Takes `file` (`string`); returns `string`.*

Returns statEntry(file)?.sha ?? ".

*Source: [util.ts:289–291](../../../../packages/vibestack/src/util.ts#L289-L291)*

### `pruneSidecars(dir)`

*Takes `dir` (`string`).*

- Calls `path.join(dir, "tsconfig.json")`.
- Sets the config to nothing (`undefined`).
- Sets the parsed JSON to false.
- Tries the following:
  - Updates the config to whether `JSON.parse(fs.readFileSync(configFile, "utf8")) as Record` is below `s…`.
  - Updates the parsed JSON to true.
  On failure:
    - Updates the config to `tsApi().readConfigFile(configFile, tsApi().sys.readFile).co…`.
- Sets the sidecar directory to `config?.vibe?.sidecarDir`.
- Returns if the sidecar directory is not a string.
- Calls `path.resolve(dir, sidecarDir)`.
- Returns if `!fs.existsSync(sidecars)`.
- Calls `filesUnder(sidecars, "")` (Regular files (including symlinks targeting regular files) below a project directory.).
- Returns if the existing's length is missing.
- Sets the raw root dirs to `config?.compilerOptions?.rootDirs`.
- Sets the root dirs to nothing (`undefined`).
- When `Array.isArray(rawRootDirs)` and `rawRootDirs.every((entry): entry is string => typeof entry === "string" && !entry.includes("${configDir}"))`:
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
  - Calls `path.relative(sidecars, mirror)`.
  - If `!(within.startsWith("..") || path.isAbsolute(within))`, appends `path.resolve(dir, ...within.split(path.sep).filter(Boolean)…` to the bases.
- Returns if the bases' length is missing.
- Walks through each file in the existing:
  - Sets the stem to `sidecarSource.exec(file)?.[1]`.
  - If the stem exists and `!bases.some((base) => [".vibe", ".vibex"].some((ext) => fs.existsSync(path.join(base, stem + ext))))`, calls `fs.rmSync(path.join(sidecars, file), { force: true })`.

*Source: [util.ts:293–333](../../../../packages/vibestack/src/util.ts#L293-L333)*

### `watchStamp(target, shallow?)`

*Takes `target` (`string`) and optional `shallow` (`boolean`); returns `string`.*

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
- Calls `entries.sort()`.
- Returns ``d:${digest(entries.join("\0"))}``.

*Source: [util.ts:346–364](../../../../packages/vibestack/src/util.ts#L346-L364)*

### `configuredSnapshot(dir)`

What a package's tsconfig.json names: itself, the configurations it extends and the files it includes, VibeLang's among them, plus the paths whose stat stamps guard skipping `tsconfig` parsing on warm checks.

*Takes `dir` (`string`); returns `ConfiguredSnapshot`.*

- Calls `tsApi()` (Load TypeScript lazily so commands that never touch it skip its startup cost.).
- Calls `fs.realpathSync(path.resolve(dir))`.
- Calls `path.join(at, "tsconfig.json")`.
- Calls `ts.readJsonConfigFile(config, ts.sys.readFile)`.
- Sets the read directory calls to an empty list.
- Sets the absent probes to whether `new Set<string>()`.
- Sets the host to `{ useCaseSensitiveFileNames: ts.sys.useCaseSensitiveFileNames, readFile: (file) => …`.
- Calls `ts.parseJsonSourceFileConfigFileContent(source, host, path.dirname(config), undefined, …`.
- Sets the files to `[config, ...source.extendedSourceFiles ?? [], ...fileNames]`.
- Sets the watched to whether `new Map<string, boolean>()`.
- Walks through each probe in the absent probes:
  - Saves the probe in the watched.
- Sets the watch path to `(target: string, shallow: boolean) => { const existing = watched.get(target); if (e…`.
- Sets the maximum watched (`MAX_WATCHED`) to 256.
- Sets the add tree to `(target: string, recursive: boolean): boolean => { const stat = fs.lstatSync(target…`.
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
    - When `path.isAbsolute(raw)`:
      - Updates the safe skip to false.
      - Exits the loop.
    - Calls `raw.replace(/\\/g, "/").split("/").filter((s) => s !== "" && s !== ".")`.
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
      - Calls `path.resolve(realRoot, ...prefix)`.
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

*Takes `directory` (`string`) and optional `base`; returns `string`.*

Calls `path.resolve(base, directory)`, throws an error (`${directory}: not an existing project directory`) if `!fs.statSync(root, { throwIfNoEntry: false })?.isDirectory()`, and delegates to `fs.realpathSync(root)`.

*Source: [util.ts:495–500](../../../../packages/vibestack/src/util.ts#L495-L500)*

### `specOwnerPathsFrom(declared, name)`

*Takes `declared` (`Readonly<Record<string, string>>`) and `name` (`string`); returns `string[]`.*

- Sets the conventional to `[`apps/${name}`, `packages/${name}`]`.
- Calls `Object.entries(declared)`.
- Returns the conventional if the entries' length is missing.
- Sets the claimed to whether `new Set<string>()`.
- Sets the match to nothing (`undefined`).
- For each `[area, dir]` in `entries`:
  - If the directory exists, adds the directory to the claimed.
  - If the area is the name, updates the match to the directory.
- Returns `match ? [match] : []` if the match is present.
- Delegates to `conventional.filter((dir) => !claimed.has(dir))`.

*Source: [util.ts:505–517](../../../../packages/vibestack/src/util.ts#L505-L517)*

### `specOwnerPaths(root, name)`

The directories a spec area may map to: an entry in `vibestack.json` `spec.owners` or `package.json` `specOwners`, or conventional `apps/<name>` and `packages/<name>`.

*Takes `root` (`string`) and `name` (`string`); returns `string[]`.*

Delegates to `specOwnerPathsFrom(loadConfig(root).spec.owners, name)`.

*Source: [util.ts:520–522](../../../../packages/vibestack/src/util.ts#L520-L522)*

### `isOwnerDir(root, dir, specDir, isDeclared, exists)`

*Takes `root` (`string`), `dir` (`string`), `specDir` (`string`), `isDeclared` (`boolean`), and `exists` (`(file: string) => boolean`); returns `boolean`.*

- Calls `path.join(root, dir)`.
- Returns false if `!exists(full)` or `!fs.statSync(full, { throwIfNoEntry: false })?.isDirectory()`.
- Returns false if `exists(path.join(full, specDir))`.
- Returns true if the is declared exists.
- Delegates to `OWNER_MANIFEST_FILES.some((file) => exists(path.join(full, file)))`.

*Source: [util.ts:524–530](../../../../packages/vibestack/src/util.ts#L524-L530)*

### `ownerFrom(root, spec, specConfig, observe?)`

*Takes `root` (`string`), `spec` (`string`), `specConfig` (`ResolvedVibestackConfig["spec"]`), and optional `observe` (`(file: string) => void`); returns `string | undefined`.*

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

*Takes `root` (`string`), `spec` (`string`), and optional `observe` (`(file: string) => void`); returns `string | undefined`.*

Delegates to `ownerFrom(root, spec, loadConfig(root).spec, observe)`.

*Source: [util.ts:552–554](../../../../packages/vibestack/src/util.ts#L552-L554)*

### `codeDirs(root)`

The directories whose code a check reads, each as the prefix of a path from the root: "" for the root's own `src/` and `test/`, then `<dir>/` for each package that owns a directory of the spec tree.

*Takes `root` (`string`); returns `string[]`.*

- Calls `loadConfig(root)`.
- Calls `path.join(root, specConfig.dir)`.
- Sets the discovered to an empty list when `!fs.existsSync(specRoot)`, otherwise `fs.readdirSync(specRoot) .filter((name) => !isExclu…`.
- Calls `Object.values(specConfig.ownerConfigs) .map((cfg) => cfg.dir) .filter((dir) => dir !== …`.
- Returns `["", ...[...new Set([...discovered, ...declared])].sort().map((dir) => `${dir}/`)]`.

*Source: [util.ts:559–571](../../../../packages/vibestack/src/util.ts#L559-L571)*

### `parseTomlStringArray(content, sectionHeaderRe, keyName)`

Parse a TOML string array value (e.g. `members = [...]`) under a matching `[section]`.

*Takes `content` (`string`), `sectionHeaderRe` (`RegExp`), and `keyName` (`string`); returns `string[]`.*

- Calls `content.split(/\r?\n/)`.
- Sets the in section to false.
- Sets the collecting to false.
- Sets the buffer to "".
- Sets the results to an empty list.
- Walks through each raw line in the lines:
  - Calls `rawLine.replace(/#.*$/, "").trim()`.
  - When the line exists:
    - When the line starts with "[":
      - If the collecting exists, exits the loop.
      - Updates the in section to `sectionHeaderRe.test(line)`.
      - Skips to the next iteration.
    - When the in section exists:
      - When the collecting is missing:
        - Calls `new RegExp(`^${keyName}\\s*=\\s*(.*)$`).exec(line)`.
        - When the m exists:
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

*Takes `file` (`string`) and optional `rootOrDirs` (`string | readonly string[]`); returns `string`.*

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

*Takes `root` (`string`); returns `SrcFile[]`.*

- Calls `codeDirs(root)` (The directories whose code a check reads, each as the prefix of a path from the root: "" for the root's own `src/` and `test/`, then `<dir>/` for each package that owns a directory of the spec tree.).
- Calls `dirs.flatMap((dir) => filesUnder(root, `${dir}src`)).filter((f) => /\.(?:[mc]?ts|tsx|[m…`.
- Sets the out to an empty list.
- Walks through each f in the files:
  - Calls `path.join(root, f)`.
  - Calls `fs.statSync(full, { bigint: true, throwIfNoEntry: false })`.
  - When the stat exists:
    - Calls `heldStamp(stat)` (A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.).
    - Looks up the full in the file digest cache.
    - When the cached exists and the cached's stamp is the at and the cached's has contract is false:
      - Calls `putDigestCache(full, cached)` (Remembers an entry only under a held stamp, so that no stat taken while its file was still settling finds it.).
      - Skips to the next iteration.
    - Calls `fs.readFileSync(full)`.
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
      - If `!(python && !contract)`, appends `{ file: f, code, ts: /\.ts$/.test(f), ...(contract ? { pyth…` to the out.
- Returns the out.

*Source: [util.ts:629–659](../../../../packages/vibestack/src/util.ts#L629-L659)*

### `manifest(dir)`

A package's package.json, or nothing where it has none.

*Takes `dir` (`string`); returns `Record<string, any>`.*

- Calls `path.join(dir, "package.json")`.
- Calls `fs.statSync(file, { bigint: true, throwIfNoEntry: false })`.
- When the stat is missing:
  - Removes the file from the manifest cache.
  - Returns an empty object.
- Calls `heldStamp(stat)` (A file's stamp (device, inode, size, modification and change time) when a later write is sure to change it, or nothing while the file changed within `SETTLE_NS` of now: git's "racily clean" rule. Take it before reading the bytes it is to name; a cache keeps nothing read under no stamp, so a file still settling is read again each time.).
- Looks up the file in the manifest cache.
- Returns the cached's value if the cached exists and the cached's stamp is the at.
- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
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

*Takes `root` (`string`); returns `Record<string, string>`.*

Returns `manifest(root).scripts ?? {}`.

*Source: [util.ts:688](../../../../packages/vibestack/src/util.ts#L688)*

### `appScript(root)`

The script that runs the package's app, for Studio's preview and the explore stage: `start`, or `dev` when that neither is nor starts the studio.

*Takes `root` (`string`); returns `"start" | "dev" | undefined`.*

Calls `packageScripts(root)` (A package's scripts.), then returns whether `scripts.start ? "start" : scripts.dev` and `!/\bspec(\.ts)? studio\b|\/\/#studio\b/.test(scr…`.

*Source: [util.ts:691–694](../../../../packages/vibestack/src/util.ts#L691-L694)*

### `COLOUR`

A terminal colour code, which development servers print around their address.

*Returns `RegExp`.*

Sets the colour (`COLOUR`) to `new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g")`.

*Source: [util.ts:697](../../../../packages/vibestack/src/util.ts#L697)*

### `servedAt(line)`

The address a development server says it serves at, in a line it printed. @throws {never}

*Takes `line` (`string`); returns `string | undefined`.*

Delegates to `line.replace(COLOUR, "").match(/https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\]):\d+[^\s]*…`.

*Source: [util.ts:699](../../../../packages/vibestack/src/util.ts#L699)*

### `unquoteYamlKey(raw)`

*Takes `raw` (`string`); returns `string`.*

- Calls `raw.trim()`.
- When the trimmed's length is at least 2 and the first item in the trimmed is "'" and `trimmed.at(-1)` is "'" or the first item in the trimmed is '"' and `trimmed.at(-1)` is '"':
  - Calls `trimmed.slice(1, -1)`.
  - Returns whether the first item in the trimmed is `"'" ? inner.replaceAll("''", "'") : inner`.
- Returns the trimmed.

*Source: [util.ts:721–728](../../../../packages/vibestack/src/util.ts#L721-L728)*

### `splitYamlEntry(trimmed)`

*Takes `trimmed` (`string`); returns `[key: string, rest: string] | undefined`.*

- Returns nothing (`undefined`) if the trimmed is missing.
- Sets the quote to the first item in the trimmed.
- When the quote is "'" or the quote is '"':
  - For let i = 1; i < trimmed.length; i++:
    - When the entry for the i in trimmed is the quote:
      - When the quote is "'" and the next entry in the trimmed is "'":
        - Increments the i.
        - Skips to the next iteration.
      - Returns `[unquoteYamlKey(trimmed.slice(0, i + 1)), trimmed.slice(i + 2).trim()]` when the next entry in the trimmed is ":", otherwise returns nothing (`undefined`).
  - Returns nothing (`undefined`).
- Calls `trimmed.indexOf(":")`.
- Returns nothing (`undefined`) when the colon is at most 0, otherwise returns `[trimmed.slice(0, colon).trim(), trimmed.slice(colon + 1).trim()]`.

*Source: [util.ts:730–746](../../../../packages/vibestack/src/util.ts#L730-L746)*

### `parsePnpmLock(lockFile, lockSha)`

*Takes `lockFile` (`string`) and `lockSha` (`string`); returns `ParsedPnpmLock | null`.*

- Looks up the lock file in the pnpm lock cache.
- Returns the cached's parsed if the cached is set and the cached's sha is the lock sha.
- Sets the cache result to `(parsed: ParsedPnpmLock | null): ParsedPnpmLock | null => { if (pnpmLockCache.size …`.
- Calls `fs.readFileSync(lockFile, "utf8")`.
- Calls `text.split(/\r?\n/)`.
- Sets the version ok to false.
- Sets the section to "".
- Sets the header lines to an empty list.
- Sets the importers to whether `new Map<string, { block: string; deps: [string, string][] }>()`.
- Sets the packages to whether `new Map<string, string>()`.
- Sets the snapshots to whether `new Map<string, { block: string; deps: [string, string][] }>()`.
- Sets the current key to nothing (`undefined`).
- Sets the block start to -1.
- Sets the sub section to "".
- Sets the importer package to nothing (`undefined`).
- Sets the current deps to an empty list.
- Sets the flush block to `(endIndex: number) => { if (currentKey === undefined || blockStart < 0) return; con…`.
- For let i = 0; i < lines.length; i++:
  - Sets the line to the entry for the i in lines.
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
      - Updates the block start to the i.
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

*Takes `lockFile` (`string`) and `workspaceDirs` (`readonly string[]`); returns `string`.*

- Calls `fileDigest(lockFile)` (SHA-256 hex digest of a file, remembered while its `heldStamp` holds.).
- Returns the full sha if `path.basename(lockFile)` is not "pnpm-lock.yaml".
- Calls `fs.realpathSync(path.dirname(lockFile))`.
- Sets the direction set to whether `new Set<string>()`.
- Walks through each directory in the workspace dirs:
  - Sets the real directory to nothing (`undefined`).
  - Tries to updates the real directory to `fs.realpathSync(dir)`; if that fails, returns the full sha.
  - Sets the direction to path.relative(lockDir, realDir).split(path.sep).join("/") || "..
  - Returns the full sha if the direction is ".." or the direction starts with "../" or `path.isAbsolute(rel)`.
  - Adds the direction to the direction set.
- Calls `[...relSet].sort().join("\0")`.
- Calls `lasting(`lock-slice ${lockFile}\0${relKey}`, [lockFile], fullSha)`.
- Returns the persisted if the persisted is present.
- Calls `parsePnpmLock(lockFile, fullSha)`.
- If the parsed is missing, delegates to `persistSlice(fullSha)`.
- Sets the selected importers to whether `new Set<string>()`.
- If the parsed's importers already contains ".", adds "." to the selected importers.
- Walks through each direction in the direction set:
  - If the parsed's importers does not contain the direction, delegates to `persistSlice(fullSha)`.
  - Adds the direction to the selected importers.
- Calls `[...selectedImporters].sort()`.
- Calls `initialImporters.join("\0")`.
- Calls `parsed.sliceDigests.get(sliceKey)`.
- If the cached exists, delegates to `persistSlice(cached)`.
- Sets the importer queue to `[...initialImporters]`.
- Sets the seen snaps to whether `new Set<string>()`.
- Sets the queue to an empty list.
- Sets the enqueue to `(pkg: string, ver: string, fromImporter?: string): boolean => { if (ver.startsWith(…`.
- For let i = 0; i < importerQueue.length; i++:
  - Sets the imp to the entry for the i in importerQueue.
  - For each `[pkg, ver]` in `parsed.importers.get(imp)!.deps`:
    - If `!enqueue(pkg, ver, imp)`, delegates to `persistSlice(fullSha)`.
- Sets the seen pkgs to whether `new Set<string>()`.
- For let i = 0; i < queue.length; i++:
  - Sets the snap key to the entry for the i in queue.
  - Calls `parsed.snapshots.get(snapKey)`.
  - Calls `snapKey.indexOf("(", 1)`.
  - Sets the base key to `snapKey.slice(0, paren)` when the paren is at least 0, otherwise the snap key.
  - If the parsed's packages does not contain the base key, delegates to `persistSlice(fullSha)`.
  - Adds the base key to the seen pkgs.
  - For each `[dep, ver]` in `snap.deps`:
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

*Takes `owner` (`string`) and optional `workspace` (`string`); returns `{ tasks: Record<string, unknown>; globalEnv: unknown; relative: any; } | undefined`.*

- Calls `["turbo.json", "turbo.jsonc"].map((name) => path.join(owner, name)) .filter((file) => f…`.
- Sets the config to the first item in the configs.
- Sets the relative to whether the workspace exists and the config exists and `path.relative(workspace, config)`.
- Sets the data to an empty object.
- When the config exists:
  - Returns nothing (`undefined`) if the configs' length is not 1 or `!fs.lstatSync(config).isFile()`.
  - Returns nothing (`undefined`) if the relative exists and the relative starts with ".." or `path.isAbsolute(relative)`.
  - Returns nothing (`undefined`) if the workspace exists and the relative exists and `fs.realpathSync(config)` is not `path.join(fs.realpathSync(workspace), relative)`.
  - Calls `fileDigest(config)` (SHA-256 hex digest of a file, remembered while its `heldStamp` holds.).
  - Looks up the key in the turbo configs.
  - When the cached exists:
    - Updates the data to the cached.
  - Otherwise:
    - Calls `readFileWithDigest(config)` (A file's text and the SHA-256 hex digest of the same bytes, the digest remembered while its `heldStamp` holds.).
    - Calls `tsApi().parseConfigFileTextToJson(config, source.text)`.
    - Returns nothing (`undefined`) if `parsed.error` or `!isRecord(parsed.config)`.
    - Updates the data to the parsed's config.
    - Calls `putBounded(turboConfigs, 256, source.sha, data)`.
- Sets the tasks to an empty object when the data's tasks is missing, otherwise the data's tasks.
- Returns nothing (`undefined`) when `!isRecord(tasks)`, otherwise returns `{ tasks, globalEnv: data.globalEnv, relative }`.

*Source: [util.ts:953–977](../../../../packages/vibestack/src/util.ts#L953-L977)*

### `testEnvDigest(owner, workspace?)`

*Takes `owner` (`string`) and optional `workspace` (`string`); returns `string | undefined`.*

- Tries the following:
  - Calls `turboTestConfig(workspace, workspace)`.
  - Sets the local to the root when `path.resolve(workspace)` is `path.resolve(owner)`, otherwise `turboTestConfig(owner, wor…`.
  - Returns nothing (`undefined`) if the root is missing or the local is missing.
  - Sets the name to `manifest(owner).name`.
  - Sets the names to whether `new Set<string>()`.
  - Sets the declarations to `[root.globalEnv]`.
  - Sets the tasks to `[root.tasks.test]`.
  - When the local is the root:
    - Appends `root.tasks["//#test"]` to the tasks.
  - Otherwise:
    - Appends the local's tasks test to the tasks.
    - If the name is a string, appends `root.tasks[name + "#test"]` to the tasks.
  - Walks through each task in the tasks:
    - When the task is present:
      - Returns nothing (`undefined`) if `!isRecord(task)`.
      - Appends its environment to the declarations.
  - Walks through each declaration in the declarations:
    - When the declaration is present:
      - Returns nothing (`undefined`) if `!Array.isArray(declaration)`.
      - Walks through each key in the declaration:
        - Returns nothing (`undefined`) if the key is not a string or `!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)`.
        - Adds the key to the names.
  - Returns `names.size ? digest(JSON.stringify([...names].sort().map((key) => [key, process.env[key] …`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [util.ts:979–1010](../../../../packages/vibestack/src/util.ts#L979-L1010)*

### `workspaceTestFiles(owner, workspace?)`

*Takes `owner` (`string`) and optional `workspace` (`string`); returns `string[] | undefined`.*

- Returns an empty list if the workspace exists and `path.resolve(owner)` is `path.resolve(workspace)`.
- Tries the following:
  - Calls `turboTestConfig(owner, workspace)`.
  - Returns nothing (`undefined`) if the config is missing.
  - Sets `{ tasks, relative }` to the config.
  - Sets the task to the tasks' test.
  - Returns an empty list if the task is missing.
  - Returns nothing (`undefined`) if `!isRecord(task)`.
  - Returns an empty list if the task's inputs is missing.
  - Returns nothing (`undefined`) if `!Array.isArray(task.inputs)` or `!task.inputs.every((value): value is string => typeof value === "string")`.
  - Calls `task.inputs.filter((value) => value.includes("$TURBO_ROOT$"))`.
  - Returns an empty list if the patterns' length is missing.
  - Returns nothing (`undefined`) if the workspace is missing or the relative is missing.
  - Calls `path.resolve(workspace)`.
  - Sets the files to `new Set([relative.split(path.sep).join("/")])`.
  - Walks through each pattern in the patterns:
    - Returns nothing (`undefined`) if the pattern does not start with "$TURBO_ROOT$/".
    - Calls `pattern.slice("$TURBO_ROOT$/".length).split("/")`.
    - Returns nothing (`undefined`) if `!segments.every((part) => /^[\w@-][\w@.-]*$|^\*(?:\.[\w.-]+)?$|^\*\*$/u.test(part))`.
    - Calls `segments.pop()`.
    - Sets the recursive to segments.at(-1) === "**.
    - If the recursive exists, calls `segments.pop()`.
    - Returns nothing (`undefined`) if the leaf is missing or the leaf is "**" or `segments.some((part) => part.includes("*") && part !== "*")`.
    - Returns nothing (`undefined`) if the recursive exists and the segments' length is missing.
    - Sets the visit to `(dir: string, depth: number): void => { const part = segments[depth]; for (const en…`.
    - Calls `visit(root, 0)`.
  - Delegates to `[...files].sort()`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [util.ts:1012–1060](../../../../packages/vibestack/src/util.ts#L1012-L1060)*

### `prosePattern(specDir)`

What no test reads: a spec's prose and its Quint copy, and the prose `spec init` and these tools keep for people and agents at a package's top.

*Takes `specDir` (`string`); returns `RegExp`.*

- Looks up the spec directory in the prose patterns.
- When the pattern is missing:
  - Updates the pattern to `new RegExp(`^${escapeRegex(specDir)}/.*\\.md$|^gen/[^/]*\\.…`.
  - Saves the spec directory in the prose patterns.
- Returns the pattern.

*Source: [util.ts:1064–1071](../../../../packages/vibestack/src/util.ts#L1064-L1071)*

### `workspacePackages(root, observe?, fields?)`

A package and the workspace packages it depends on by `fields`, and theirs, each once: by its real directory and the name it is depended on by.

*Takes `root` (`string`), optional `observe` (`(directory: string) => void`), and optional `fields` (`string[]`); returns `{ directory: string; name: string; }[]`.*

- Sets the found to whether `new Map<string, string>()`.
- Sets the pending to `[{ directory: root, name: "." }]`.
- For each `{ directory, name }` in `pending`:
  - Calls `fs.realpathSync(directory)`.
  - When `!(found.has(from))`:
    - Saves the from in the found.
    - Calls `observe?.(from)`.
    - Calls `manifest(from)` (A package's package.json, or nothing where it has none.).
    - For each `[dependency, version]` in `Object.entries<unknown>(Object.assign({}, ...fields.map((fi…`:
      - Calls `path.join(from, "node_modules", dependency)`.
      - If `String(version).startsWith("workspace:")` and `fs.existsSync(at)`, appends `{ directory: at, name: dependency }` to the pending.
- Delegates to `[...found].map(([directory, name]) => ({ directory, name }))`.

*Source: [util.ts:1074–1089](../../../../packages/vibestack/src/util.ts#L1074-L1089)*

### `testNodePath(root)`

*Takes `root` (`string`); returns `string`.*

- Sets the raw to process.env.NODE_PATH ?? ".
- Returns the raw if the raw is missing or `!/^(?:pnpm exec )?vitest run(?: [\w./:=@-]+)*$/.test(packageScripts(root).test ?? "")`.
- Calls `localBin("vitest", root)`.
- Calls `packageLocation("vitest", root)`.
- Returns the raw if the bin is missing or the vitest is missing.
- Calls `[path.join(vitest, "node_modules"), path.dirname(vitest), path.resolve(vitest, "../../.…`.
- Returns the raw if the raw is not the prefix and the raw does not start with prefix + path.delimiter.
- Sets the assignment to ``@SET "NODE_PATH=${prefix};%NODE_PATH%"`` when the process' platform is "win32", otherwise ``export N…`.
- Tries to returns the raw if `!fs.readFileSync(bin, "utf8").split(/\r?\n/).some((line) => line.trim() === assignment)`; if that fails, returns the raw.
- Sets the value to the raw.
- While the value is the prefix or `value.startsWith(prefix + path.delimite…`:
  - Updates the value to `value.slice(prefix.length + 1)`.
- Returns the value.

*Source: [util.ts:1091–1108](../../../../packages/vibestack/src/util.ts#L1091-L1108)*

### `nodeTestEnvironment(nodePath?)`

*Takes optional `nodePath`; returns `string`.*

Delegates to `JSON.stringify([ process.versions.node, process.platform, process.arch, process.env.NOD…`.

*Source: [util.ts:1110–1116](../../../../packages/vibestack/src/util.ts#L1110-L1116)*

### `testInputs(root, mode?, read?, options?)`

A fingerprint of what a package's tests or its typecheck read: its files but `PROSE` and the simulations' traces, and the top of its gen/ (an owner's is mirrored from the root's), the fixtures nested under its test/, the workspace packages it depends on, the lock file and the fuzzing budget. Of a workspace package depended on, only what a dependent can load: not its spec/, Markdown outside fixtures/, tests, drivers, traces or counterexamples, nor the packages nested in it, nor its gen/ unless its scripts or its manifest reach into it, nor what git ignores unless it names it (`dependencyFiles`).

*Takes `root` (`string`), optional `mode` (`TestProfile`), optional `read` (`Inputs`), and optional `options` (`{ fresh?: boolean }`); returns `string | undefined`.*

Sets the environment to "" when the read is "types", otherwise whether `nodeTestEnvironment(read` is `"tests" ? testNodePath(root) :…`, then delegates to `packageInputs(root, mode, read, environment, options?.fresh)`.

*Source: [util.ts:1125–1128](../../../../packages/vibestack/src/util.ts#L1125-L1128)*

### `packageInputs(root, mode, read, environment, fresh?)`

*Takes `root` (`string`), `mode` (`TestProfile`), `read` (`Inputs`), `environment` (`string`), and optional `fresh` (`boolean`); returns `string | undefined`.*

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
- Sets the external gen to whether `new Set<string>()`.
- Sets the served to `(file: string) => !isTestFile(file) && ![DRIVERS, TRACES, COUNTEREXAMPLES].some((di…`.
- Sets the update to `(from: string, file: string, checkGenImport: boolean): boolean => { const full = pa…`.
- When the read is "tests":
  - Calls `workspaceTestFiles(root, parent)`.
  - Returns nothing (`undefined`) if the extra is missing.
  - When the parent exists:
    - Walks through each file in the extra:
      - Calls `hash.update(JSON.stringify(["workspace-test-input", file, fileDigest(path.join(parent, …`.
- Calls `workspacePackages(root)` (A package and the workspace packages it depends on by `fields`, and theirs, each once: by its real directory and the name it is depended on by.).
- For each `{ directory: from, name }` in `workspaces`:
  - Calls `hash.update(JSON.stringify(name))`.
  - Sets the own to name === "..
  - Sets the spec directory to `loadConfig(from).spec.dir`.
  - Calls `prosePattern(specDir)` (What no test reads: a spec's prose and its Quint copy, and the prose `spec init` and these tools keep for people and agents at a package's top.).
  - Sets the lock path to ``${specDir}/lock.json``.
  - Sets the reads to `{ tests: (file) => !prose.test(file) && file !== lockPath && !file.startsWith(`${SI…`.
  - Sets the keep to `(file: string) => reads[read](file) && (own || (served(file) && !file.startsWith(`$…`.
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

*Takes `root` (`string`) and optional `mode` (`TestProfile`).*

Delegates to `path.join(root, ".cache", `test-result-${mode}.json`)`.

*Source: [util.ts:1221](../../../../packages/vibestack/src/util.ts#L1221)*

### `testShardReceipt(root, mode, index, count)`

A successful sharded Node test run receipt for shard `index` of `count`.

*Takes `root` (`string`), `mode` (`TestProfile`), `index` (`number`), and `count` (`number`).*

Delegates to `path.join(root, ".cache", `test-result-${mode}-shard-${index}-of-${count}.json`)`.

*Source: [util.ts:1224–1225](../../../../packages/vibestack/src/util.ts#L1224-L1225)*

### `hasCompleteTestReceipt(root, mode, fingerprint)`

True when either an unsharded test receipt or a complete 1..count set of sharded receipts matches `fingerprint`.

*Takes `root` (`string`), `mode` (`TestProfile`), and `fingerprint` (`string`); returns `boolean`.*

- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(testReceipt(root, mode), "utf8"))`.
  - Returns true if the data's fingerprint is the fingerprint and the data's shard is missing.
  On failure: handles it with ``.
- Calls `path.join(root, ".cache")`.
- Sets the files to nothing (`undefined`).
- Tries to updates the files to `fs.readdirSync(cacheDir)`; if that fails, returns false.
- Sets the prefix to ``test-result-${mode}-shard-``.
- Sets the shard pattern to `new RegExp(`^${escapeRegex(prefix)}(\\d+)-of-(\\d+)\\.json$`)`.
- Sets the matched by count to whether `new Map<number, Set<number>>()`.
- Walks through each file in the files:
  - Calls `shardPattern.exec(file)`.
  - When the m exists:
    - Parses `m[1]` as a number.
    - Parses `m[2]` as a number.
    - When `Number.isInteger(index)` or `!Number.isInteger(count)` or the count is below 1 or the index is below 1 or the index exceeds the count:
      - Tries the following:
        - Calls `JSON.parse(fs.readFileSync(path.join(cacheDir, file), "utf8"))`.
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

*Takes `root` (`string`) and optional `compiler` (`"vibelang" | "tsc"`).*

Delegates to `path.join(root, ".cache", `typecheck-result-${compiler}.json`)`.

*Source: [util.ts:1261–1262](../../../../packages/vibestack/src/util.ts#L1261-L1262)*

### `writeTypecheckReceipt(root, compiler?, readFiles?)`

*Takes `root` (`string`), optional `compiler` (`"vibelang" | "tsc"`), and optional `readFiles` (`readonly string[]`); returns `boolean`.*

- Calls `testInputs(root, "normal", "types")` (A fingerprint of what a package's tests or its typecheck read: its files but `PROSE` and the simulations' traces, and the top of its gen/ (an owner's is mirrored from the root's), the fixtures nested under its test/, the workspace packages it depends on, the lock file and the fuzzing budget. Of a workspace package depended on, only what a dependent can load: not its spec/, Markdown outside fixtures/, tests, drivers, traces or counterexamples, nor the packages nested in it, nor its gen/ unless its scripts or its manifest reach into it, nor what git ignores unless it names it (`dependencyFiles`).).
- Returns false if the inputs is missing.
- Calls `configuredSnapshot(root)` (What a package's tsconfig.json names: itself, the configurations it extends and the files it includes, VibeLang's among them, plus the paths whose stat stamps guard skipping `tsconfig` parsing on warm checks.).
- Calls `snapshot.files.map((file) => [path.relative(root, file), fileDigestIfExists(file)])`.
- Calls `readFiles?.map((file) => [path.relative(root, file), fileDigestIfExists(file)])`.
- Calls `writeWhole(typecheckReceipt(root, compiler), JSON.stringify({ format: "typecheck-receip…`.
- Returns true.

*Source: [util.ts:1264–1279](../../../../packages/vibestack/src/util.ts#L1264-L1279)*

### `readValidTypecheckReceipt(root, compiler, inputs)`

*Takes `root` (`string`), `compiler` (`"vibelang" | "tsc"`), and `inputs` (`string`); returns `{ safeSkip: boolean; configuredFiles: string[]; } | undefined`.*

- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(typecheckReceipt(root, compiler), "utf8"))`.
  - Returns nothing (`undefined`) if the raw's format is not "typecheck-receipt-v1" or the raw's compiler is not the compiler or the raw's fingerprint is not the inputs or `!Array.isArray(raw.configured)`.
  - Sets the saved to an empty list.
  - Walks through each item in the raw's configured:
    - Returns nothing (`undefined`) if `!Array.isArray(item)` or its length is not 2 or `typeof item[0]` is not "string" or `typeof item[1]` is not "string".
    - Appends `[item[0], item[1]]` to the saved.
  - When the raw's read is present:
    - Returns nothing (`undefined`) if `!Array.isArray(raw.read)`.
    - Walks through each item in the raw's read:
      - Returns nothing (`undefined`) if `!Array.isArray(item)` or its length is not 2 or `typeof item[0]` is not "string" or `typeof item[1]` is not "string".
      - Returns nothing (`undefined`) if `fileDigestIfExists(path.join(root, item[0]))` is not `item[1]`.
  - Calls `configuredSnapshot(root)` (What a package's tsconfig.json names: itself, the configurations it extends and the files it includes, VibeLang's among them, plus the paths whose stat stamps guard skipping `tsconfig` parsing on warm checks.).
  - Calls `snapshot.files.map((file) => [path.relative(root, file), fileDigestIfExists(file)])`.
  - Returns nothing (`undefined`) if the saved's length is not the current's length.
  - For let i = 0; i < saved.length; i++:
    - Returns nothing (`undefined`) if `saved[i]![0] !== current[i]![0]` or `saved[i]![1] !== current[i]![1]`.
  - Returns whether `{ safeSkip: snapshot.safeSkip && raw.safeSkip` is `true, configuredFiles: snapshot.files }`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [util.ts:1281–1320](../../../../packages/vibestack/src/util.ts#L1281-L1320)*

### `withSpecDir(specDir, run)`

*Takes `specDir` (`string`) and `run` (`() => T`); returns `T`.*

Delegates to `specDirContext.run(specDir, run)`.

*Source: [util.ts:1323](../../../../packages/vibestack/src/util.ts#L1323)*

### `citationMatcher(specDir)`

*Takes `specDir` (`string`); returns `{ prefix: RegExp; test: RegExp; }`.*

- Looks up the spec directory in the citation matchers.
- When the entry is missing:
  - Sets the source to whether ``(?<![\\w/.-])(${escapeRegex(specDir)}\\/${CITED_SPEC_PATH}), "``.
  - Updates the entry to `{ prefix: new RegExp(source, "g"), test: new RegExp(source …`.
  - Saves the spec directory in the citation matchers.
- Returns the entry.

*Source: [util.ts:1328–1336](../../../../packages/vibestack/src/util.ts#L1328-L1336)*

### `ActiveCitationRegExp.test(input)`

*Takes `input` (`string`); returns `boolean`.*

Delegates to `citationMatcher(specDirContext.getStore() ?? "spec").test.test(input)`.

*Source: [util.ts:1342–1344](../../../../packages/vibestack/src/util.ts#L1342-L1344)*

### `HAS_CITATION`

Where code cites a story or rule (AGENTS.md, "Tests").

*Returns `RegExp`.*

Sets the has citation (`HAS_CITATION`) to `new ActiveCitationRegExp()`.

*Source: [util.ts:1348](../../../../packages/vibestack/src/util.ts#L1348)*

### `citationHeading(row, targets?)`

*Takes `row` (`Citation`) and optional `targets` (`Pick<ReadonlySet<string>, "has">`); returns `string`.*

Returns whether `row.literalHeading` and `(!targets || targets.has(row.spec + "\0" + row.literalHeading)) ? r…`.

*Source: [util.ts:1351–1352](../../../../packages/vibestack/src/util.ts#L1351-L1352)*

### `citationKey(row)`

*Takes `row` (`Citation`); returns `string`.*

Returns `row.spec + "\0" + citationHeading(row)`.

*Source: [util.ts:1353](../../../../packages/vibestack/src/util.ts#L1353)*

### `scriptCitationRanges(file, text, script?)`

*Takes `file` (`string`), `text` (`string`), and optional `script` (`ScriptRegistration`); returns `CitationRange[]`.*

- Sets the tokens to `script?.tokens ?? tokenize(text, file)`.
- Returns an empty list if the tokens is missing.
- Sets the titles to whether `new Set<number>()`.
- When the script exists or `isTestFile(file)`:
  - For each `{ open }` in `script?.blocks ?? scriptTests(tokens).blocks`:
    - If `/^['"\x60]/.test(tokens[open + 1]?.text ?? "")`, adds `open + 1` to the titles.
- Sets the ranges to an empty list.
- Sets the last to 0.
- For each `[index, token]` in `tokens.entries()`:
  - If the token's start exceeds the last, appends `[last, token.start]` to the ranges.
  - If the titles already contains the index, appends `[token.start, token.start + token.text.length, true]` to the ranges.
  - Updates the last to `token.start + token.text.length`.
- If the last is below the text's length, appends `[last, text.length]` to the ranges.
- Returns the ranges.

*Source: [util.ts:1355–1373](../../../../packages/vibestack/src/util.ts#L1355-L1373)*

### `unescapeTitle(raw)`

*Takes `raw` (`string`); returns `{ text: string; offset: (index: number, edge: "start" | "end") => number; }`.*

- Calls `tsApi()` (Load TypeScript lazily so commands that never touch it skip its startup cost.).
- Calls `ts.createScanner(ts.ScriptTarget.Latest, true)`.
- Sets the shifts to an empty list.
- Sets the width to 0.
- Calls `raw.replace(/\\(?:u\{[\da-fA-F]+\}|u[\da-fA-F]{4}|x[\da-fA-F]{2}|\r\n|[\s\S])/g, (escap…`.
- Helper **`offset(index, edge)`** — Calls `shifts.findLast(({ at, continuation }) => at < index || at === index && (!continuation …`, then returns `index + (shift?.width ?? 0)`.
- Returns `text` and `offset`.

*Source: [util.ts:1375–1393](../../../../packages/vibestack/src/util.ts#L1375-L1393)*

### `jvmSource(text)`

*Takes `text` (`string`); returns `{ comments: CitationRange[]; code: string; }`.*

Sets the comments to an empty list, calls `text.replace(/"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\/[^\n]*|\/\*[\s…`, and returns `comments` and `code`.

*Source: [util.ts:1395–1402](../../../../packages/vibestack/src/util.ts#L1395-L1402)*

### `citationMatches(file, text, specDir, includeDocs, script?)`

*Takes `file` (`string`), `text` (`string`), `specDir` (`string`), `includeDocs` (`boolean`), and optional `script` (`ScriptRegistration`); returns `{ start: number; end: number; citation: Citation; }[]`.*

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
- For each `[from, to, title]` in `ranges`:
  - Calls `text.slice(from, to)`.
  - When `part.includes(specDir + "/")`:
    - Sets the decoded to `unescapeTitle(part)` when the title exists and `part.includes("\\")`, otherwise nothing (`undefined`).
    - Walks through each row in `(decoded?.text ?? part).matchAll(/[^\n]+/g)`:
      - Sets the prefixes to `[...row[0].matchAll(pattern)]`.
      - For each `[i, match]` in `prefixes.entries()`:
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
          - Appends `{ start, end, citation: { at: file + ":" + line, spec: matc…` to the found.
- Returns the found.

*Source: [util.ts:1404–1440](../../../../packages/vibestack/src/util.ts#L1404-L1440)*

### `fileCitationSpans(file, text, specDir, script?)`

*Takes `file` (`string`), `text` (`string`), `specDir` (`string`), and optional `script` (`ScriptRegistration`); returns `{ start: number; end: number; citation: Citation; }[]`.*

Delegates to `citationMatches(file, text, specDir, false, script)`.

*Source: [util.ts:1442–1444](../../../../packages/vibestack/src/util.ts#L1442-L1444)*

### `fileCitations(file, text, specDir?)`

*Takes `file` (`string`), `text` (`string`), and optional `specDir`; returns `Citation[]`.*

Delegates to `citationMatches(file, text, specDir, true).map(({ citation }) => citation)`.

*Source: [util.ts:1446–1448](../../../../packages/vibestack/src/util.ts#L1446-L1448)*

### `cachedFileCitations(displayFile, absFile, specDir?)`

*Takes `displayFile` (`string`), `absFile` (`string`), and optional `specDir`; returns `Citation[]`.*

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

*Takes `root` (`string`) and optional `dirs` (`string[]`); returns `Citation[]`.*

Sets the spec directory to `loadConfig(root).spec.dir`, then delegates to `dirs.flatMap((dir) => packageCode(path.join(root, dir)) .flatMap((f) => cachedFileCitat…`.

*Source: [util.ts:1466–1470](../../../../packages/vibestack/src/util.ts#L1466-L1470)*

### `citationTargets(specs)`

*Takes `specs` (`readonly Pick<Spec, "file" | "stories" | "rules">[]`); returns `Map<string, string[]>`.*

- Sets the valid to whether `new Map<string, string[]>()`.
- Sets the add to `(spec: string, title: string, key: string) => { const target = spec + "\0" + title;…`.
- Walks through each s in the specs:
  - Walks through each t in its stories:
    - Calls `add(s.file, t.title, t.title)`.
  - Walks through each r in its rules:
    - Calls `add(s.file, heading(r), r.key)`.
    - Calls `add(s.file, r.key, r.key)`.
- Returns the valid.

*Source: [util.ts:1472–1488](../../../../packages/vibestack/src/util.ts#L1472-L1488)*

### `missingCitations(specs, found)`

*Takes `specs` (`Spec[]`) and `found` (`Citation[]`); returns `string[]`.*

- Calls `citationTargets(specs)`.
- Sets the issues to an empty list.
- Walks through each c in the found:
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

*Takes `root` (`string`), `specs` (`Spec[]`), and optional `dir` (`string`); returns `string[]`.*

Delegates to `missingCitations(specs, citations(root, [dir]))`.

*Source: [util.ts:1503](../../../../packages/vibestack/src/util.ts#L1503)*

### `UNREAD`

A directory no stage reads in a package: build output, dependencies, saved explorations and hidden directories.

*Returns `RegExp`.*

Sets the unread (`UNREAD`) to `/^(node_modules|dist|build|out|coverage|storybook-static|__traces__|__screenshots__…`.

*Source: [util.ts:1506](../../../../packages/vibestack/src/util.ts#L1506)*

### `packageFiles(root, keep, dir?, fixtures?, enters?, onSymlink?)`

A package's files under `dir` that `keep` accepts, as paths from it: not gen/, build output, dependencies, hidden directories (such as `.cache/`), `.DS_Store` or the worktree registry, nor the packages nested in it, which are checked on their own, except, with `fixtures`, those under a test/ directory, which its tests read; and in no directory `enters` refuses.

*Accepts props `root` (`string`), `keep` (`(file: string) => boolean`), optional `dir` (`string`), optional `fixtures` (`boolean`), optional `enters` (`(dir: string) => boolean`), and optional `onSymlink` (`(file: string) => void`); returns `string[]`.*

- Sets the out to an empty list.
- Sets the declared owners to nothing (`undefined`).
- Sets the spec directory to "spec".
- When `fs.existsSync(path.join(root, "vibestack.json"))` or `fs.existsSync(path.join(root, "package.json"))`:
  - Tries the following:
    - Calls `loadConfig(root)`.
    - Updates the spec directory to the config's spec directory.
    - Calls `Object.values(cfg.spec.owners).filter(Boolean)`.
    - If `owners.length`, updates the declared owners to `new Set(owners)`.
    On failure: handles it with ``.
- Calls `cargoWorkspaceMemberDirs(root)`.
- Sets the walk to `(current: string) => { for (const e of fs.readdirSync(path.join(root, current), { w…`.
- Calls `walk(dir)`.
- Delegates to `out.sort()`.

*Source: [util.ts:1513–1547](../../../../packages/vibestack/src/util.ts#L1513-L1547)*

### `CODE_EXT`

*Returns `RegExp`.*

Sets the code ext (`CODE_EXT`) to `/\.(?:[cm]?[jt]sx?|vibex?|rs|py|sol|swift|kt|java)$/`.

*Source: [util.ts:1548](../../../../packages/vibestack/src/util.ts#L1548)*

### `isCodeFile(file)`

*Takes `file` (`string`); returns `boolean`.*

Returns whether `CODE_EXT.test(file)` and `!SIDECAR.test(file)` and `!/(?:^|\/)generated\/stories\//.test(file)`.

*Source: [util.ts:1549](../../../../packages/vibestack/src/util.ts#L1549)*

### `packageCode(root)`

*Takes `root` (`string`); returns `string[]`.*

Calls `path.relative(fs.realpathSync.native(root), import.meta.dirname).split(path.sep).join("…`, then delegates to `packageFiles(root, isCodeFile, { enters: (dir) => dir !== tools })` (A package's files under `dir` that `keep` accepts, as paths from it: not gen/, build output, dependencies, hidden directories (such as `.cache/`), `.DS_Store` or the worktree registry, nor the packages nested in it, which are checked on their own, except, with `fixtures`, those under a test/ directory, which its tests read; and in no directory `enters` refuses.).

*Source: [util.ts:1550–1553](../../../../packages/vibestack/src/util.ts#L1550-L1553)*

### `findGitTopLevel(root)`

*Takes `root` (`string`); returns `string | undefined`.*

- Sets the directory to nothing (`undefined`).
- Tries to updates the directory to `fs.realpathSync(path.resolve(root))`; if that fails, updates the directory to `path.resolve(root)`.
- For ; ; :
  - Returns the directory if `fs.lstatSync(path.join(dir, ".git"), { throwIfNoEntry: false })`.
  - Calls `path.dirname(dir)`.
  - Returns nothing (`undefined`) if the parent is the directory.
  - Updates the directory to the parent.

*Source: [util.ts:1555–1564](../../../../packages/vibestack/src/util.ts#L1555-L1564)*

### `gitIgnored(root)`

What git ignores and does not track in a package, as paths from it, a directory's ending in "/": nothing outside a repository.

*Takes `root` (`string`); returns `Set<string>`.*

- Calls `currentCheckMemo()`.
- Calls `path.resolve(root)`.
- When the memo exists:
  - Calls `memo.gitIgnored.get(resolved)`.
  - Returns the cached if the cached exists.
- Calls `findGitTopLevel(resolved)`.
- When the git top is missing:
  - Sets the empty to whether `new Set<string>()`.
  - Saves the resolved in the memo's git ignored.
  - Returns the empty.
- When the memo exists:
  - Sets the real root to nothing (`undefined`).
  - Tries to updates the real root to `fs.realpathSync(resolved)`; if that fails, updates the real root to the resolved.
  - Calls `path.relative(gitTop, realRoot).split(path.sep).join("/")`.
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
  - Calls `allEntries.some((entry) => entry.endsWith("/") && (prefix === entry || prefix.startsWit…`.
  - When the ancestor collapsed is missing:
    - Sets the scoped to whether `new Set<string>()`.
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

*Takes `name` (`string`); returns `string`.*

Delegates to `name.replace(/(?<=.)\..*$/, "")`.

*Source: [util.ts:1619](../../../../packages/vibestack/src/util.ts#L1619)*

### `namesIn(file)`

The names a file writes, remembered while it holds the bytes they were read from.

*Takes `file` (`string`); returns `Names`.*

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

*Takes `root` (`string`) and `keep` (`(file: string) => boolean`); returns `string[]`.*

- Calls `gitIgnored(root)` (What git ignores and does not track in a package, as paths from it, a directory's ending in "/": nothing outside a repository.).
- Sets the unnamed to `new Map<string, () => string[]>()`.
- Sets the enters to `(dir: string) => { if (!ignored.has(`${dir}/`)) return true; unnamed.set(dir, () =>…`.
- Sets the reached to whether `new Set<string>()`.
- Walks through each file in `packageFiles(root, keep, { enters })`:
  - When the ignored already contains the file:
    - Saves the file in the unnamed.
  - Otherwise:
    - Adds the file to the reached.
- Returns `[...reached]` if the unnamed's size is missing.
- Sets the stems to whether `new Set<string>()`.
- Sets the prefixes to whether `new Set<string>()`.
- Sets the scan to `(file: string) => { const names = namesIn(path.join(root, file)); for (const name o…`.
- Walks through each file in `new Set(["package.json", ...reached])`:
  - If `NAMES_PATHS.test(file)` and `fs.existsSync(path.join(root, file))`, calls `scan(file)`.
- For let found = true; found; :
  - Updates the found to false.
  - For each `[entry, under]` in `unnamed`:
    - Calls `path.posix.basename(entry)`.
    - When `stems.has(stem(name))` and `![...prefixes].some((prefix) => name.startsWith(prefix))`:
      - Removes the entry from the unnamed.
      - Updates the found to true.
      - Walks through each file in `under()`:
        - Adds the file to the reached.
        - If `NAMES_PATHS.test(file)`, calls `scan(file)`.
- Delegates to `[...reached].sort()`.

*Source: [util.ts:1648–1684](../../../../packages/vibestack/src/util.ts#L1648-L1684)*

### `isTestFile(file)`

A test of a package across supported targets, excluding conformance drivers.

*Takes `file` (`string`); returns `boolean`.*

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

*Takes `text` (`string`), `from` (`number`), and `to` (`number`); returns `boolean`.*

- For let i = from; i < to; i++:
  - Calls `text.charCodeAt(i)`.
  - Returns true if the code is 10 or the code is 13.
- Returns false.

*Source: [util.ts:1709–1715](../../../../packages/vibestack/src/util.ts#L1709-L1715)*

### `tokenizeJsx(text)`

*Takes `text` (`string`); returns `Token[] | undefined`.*

- Calls `tsApi()` (Load TypeScript lazily so commands that never touch it skip its startup cost.).
- Sets `K` to the ts' syntax kind.
- Calls `ts.createSourceFile("file.tsx", text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX)`.
- Sets the out to an empty list.
- Sets the open to an empty list.
- Sets the balanced to true.
- Sets the walk to `(node: TS.Node) => { if (!balanced || ts.isJSDoc(node)) return; const children = no…`.
- Calls `walk(source)`.
- Returns whether the balanced exists and `!open.length ? out : undefined`.

*Source: [util.ts:1717–1746](../../../../packages/vibestack/src/util.ts#L1717-L1746)*

### `tokenize(text, file?)`

A script's tokens, or nothing if its brackets do not balance; TypeScript's scanner reads VibeLang's too.

*Takes `text` (`string`) and optional `file` (`string`); returns `Token[] | undefined`.*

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
  - Appends `{ text: scanner.getTokenText(), pos: scanner.getTokenFullSt…` to the out.
  - If the kind is the k's open paren token or the kind is the k's open bracket token or the kind is the k's open brace token or the kind is the k's template head, appends whether the kind is the k's template head to the open.
- Returns `open.length ? undefined : out`.

*Source: [util.ts:1749–1771](../../../../packages/vibestack/src/util.ts#L1749-L1771)*

### `packageManager(root)`

The package manager a package declares, or whose lock file sits in it or a directory above it, up to the repository or workspace root.

*Takes `root` (`string`); returns `{ name: string; lock?: string; }`.*

- Calls `currentCheckMemo()`.
- Calls `path.resolve(root)`.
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
    - Updates the result to `{ name: declared ?? locks[lock], lock: path.join(dir, lock)…`.
    - Exits the loop.
  - When `pkg.workspaces` or `fs.existsSync(path.join(dir, "pnpm-workspace.yaml"))` or `fs.existsSync(path.join(dir, ".git"))` or `path.dirname(dir)` is the directory:
    - Updates the result to `{ name: declared ?? "npm" }`.
    - Exits the loop.
- Saves the resolved in the memo's package managers.
- Returns the result.

*Source: [util.ts:1774–1791](../../../../packages/vibestack/src/util.ts#L1774-L1791)*

### `readRawCargoPackageName(cargoTomlPath)`

Read raw `[package] name` (preserving hyphens) from a `Cargo.toml` file.

*Takes `cargoTomlPath` (`string`); returns `string | undefined`.*

- Returns nothing (`undefined`) if `!fs.existsSync(cargoTomlPath)`.
- Tries the following:
  - Calls `fs.readFileSync(cargoTomlPath, "utf8")`.
  - Sets the in package to false.
  - Walks through each raw line in `text.split(/\r?\n/)`:
    - Calls `rawLine.replace(/#.*$/, "").trim()`.
    - When the line exists:
      - When the line starts with "[":
        - Updates the in package to `/^\[package\]$/i.test(line)`.
        - Skips to the next iteration.
      - When the in package exists:
        - Calls `/^name\s*=\s*["']([^"']+)["']/.exec(line)`.
        - If `match?.[1]?.trim()`, delegates to `match[1].trim()`.
  On failure: handles it with ``.
- Returns nothing (`undefined`).

*Source: [util.ts:1794–1812](../../../../packages/vibestack/src/util.ts#L1794-L1812)*

### `readCargoPackageName(cargoTomlPath)`

Read `[package] name` from a Cargo.toml file, normalized to Rust's underscore crate identifier.

*Takes `cargoTomlPath` (`string`); returns `string | undefined`.*

Delegates to `readRawCargoPackageName(cargoTomlPath)?.replaceAll("-", "_")`.

*Source: [util.ts:1815–1817](../../../../packages/vibestack/src/util.ts#L1815-L1817)*

### `discoverCargoWorkspaceMembers(ownerRoot, options?)`

Discover Cargo workspace member relative directories under `ownerRoot` (expanding globs and excludes safely).

*Takes `ownerRoot` (`string`) and optional `options` (`{ readonly excludeDirs?: ReadonlySet<string>; readonly dirP…`); returns `string[]`.*

- Sets the cargo path to `options?.manifestPath ?? path.join(ownerRoot, "Cargo.toml")`.
- Returns an empty list if `!fs.existsSync(cargoPath)`.
- Sets the cargo text to nothing (`undefined`).
- Tries to updates the cargo text to `fs.readFileSync(cargoPath, "utf8")`; if that fails, returns an empty list.
- Calls `parseTomlStringArray(cargoText, /^\[workspace\]$/i, "members")` (Parse a TOML string array value (e.g. `members = [...]`) under a matching `[section]`.).
- Returns an empty list if the members is empty.
- Sets the norm direction to `(rel: string) => rel.trim().replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace…`.
- Sets the excluded to whether `new Set<string>()`.
- Walks through each raw ex in `parseTomlStringArray(cargoText, /^\[workspace\]$/i, "exclud…`:
  - Calls `normRel(rawEx)`.
  - If the norm ex exists, adds the norm ex to the excluded.
  - Walks through each hit in `expandWorkspacePattern(ownerRoot, rawEx)`:
    - Adds the hit to the excluded.
- Sets the directory prefix to options?.dirPrefix ?? ".
- Sets the exclude dirs to `options?.excludeDirs`.
- Sets the skip with spec to `options?.skipWithSpec ?? false`.
- Sets the include gen to `options?.includeGen ?? false`.
- Sets the require cargo toml to `options?.requireCargoToml ?? false`.
- Calls `path.resolve(ownerRoot)`.
- Sets the out to an empty list.
- Sets the add candidate to `(norm: string, fromGlob: boolean): void => { if (!norm || (!includeGen && norm === …`.
- Walks through each raw pattern in the members:
  - Calls `rawPattern.includes("*")`.
  - Walks through each hit in `expandWorkspacePattern(ownerRoot, rawPattern)`:
    - Calls `addCandidate(hit, fromGlob)`.
- Delegates to `[...new Set(out)].sort()`.

*Source: [util.ts:1822–1878](../../../../packages/vibestack/src/util.ts#L1822-L1878)*

### `findCodeBraceBlockEnd(lines, startIdx, ext?)`

Find the 1-based closing line of a `{ ... }` block starting at 0-based `startIdx`, ignoring strings and comments.

*Takes `lines` (`readonly string[]`), `startIdx` (`number`), and optional `ext` (`string`); returns `number`.*

- Sets the depth to 0.
- Sets the opened to false.
- Sets the block comment depth to 0.
- Sets the in triple quote to false.
- Sets the raw hashes to -1.
- Sets the is rust to ext === ".rs.
- Sets the supports triple to ext === ".swift" || ext === ".kt" || ext === ".java.
- For let i = startIdx; i < lines.length; i += 1:
  - Sets the line to the entry for the i in lines.
  - Sets the k to 0.
  - While the k is below the line's length:
    - Sets the ch to the entry for the k in line.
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
      - Sets the previous to `line[k - 1]!` when the k exceeds 0, otherwise " ".
      - When `!/[A-Za-z0-9_]/.test(prev)`:
        - Sets the h to 0.
        - While `line[k + prefixLen + h]` is "#":
          - Updates `h += 1`.
        - When `line[k + prefixLen + h]` is '"':
          - Updates the raw hashes to the h.
          - Updates `k += prefixLen + h + 1`.
          - Skips to the next iteration.
    - When the ch is '"':
      - Updates `k += 1`.
      - While the k is below the line's length:
        - When the entry for the k in line is "\\":
          - Updates `k += 2`.
          - Skips to the next iteration.
        - When the entry for the k in line is '"':
          - Updates `k += 1`.
          - Exits the loop.
        - Updates `k += 1`.
      - Skips to the next iteration.
    - When the ch is "'":
      - When the is rust exists:
        - When the next is "\\" and `k + 2` is below the line's length:
          - Sets the end to `k + 3`.
          - While the end is below the line's length and the entry for the end in line is not "'" and the end minus the k is below 12:
            - Updates `end += 1`.
          - When the entry for the end in line is "'":
            - Updates the k to `end + 1`.
            - Skips to the next iteration.
        - Otherwise:
          - When the next is present and the next is not "'" and `line[k + 2]` is "'":
            - Updates `k += 3`.
            - Skips to the next iteration.
      - Otherwise:
        - Updates `k += 1`.
        - While the k is below the line's length:
          - When the entry for the k in line is "\\":
            - Updates `k += 2`.
            - Skips to the next iteration.
          - When the entry for the k in line is "'":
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

*Takes `lines` (`readonly string[]`) and optional `code` (`readonly string[]`); returns `RustTestSpan[]`.*

- Sets the fns to an empty list.
- Sets the disabled to `/#\s*\[\s*(?:ignore\b|cfg_attr\s*\(\s*test\s*,\s*ignore\b|cfg\s*\(\s*(?:any\s*\(\s*…`.
- Calls `code.join("\n")`.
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
    - Appends `{ name: match[2]!, startLine, attrLine: line, endLine, ...(…` to the fns.
- Returns the fns if the fns' length is missing.
- For let i = code.length - 1; i >= 0; i--:
  - Calls `/^\s*(?:#\s*\[[^\]]*\]\s*)*(?:pub(?:\([^)]*\))?\s+)?mod\s+(\w+)\s*\{/.exec(code[i]!)`.
  - When the mod exists and `!/^\s*(?:\w+::)*proptest!\s*\{/.test(code[i]!)`:
    - Calls `findCodeBraceBlockEnd(code, i, ".rs")` (Find the 1-based closing line of a `{ ... }` block starting at 0-based `startIdx`, ignoring strings and comments.).
    - Calls `fns.filter((f) => f.startLine > i && f.startLine <= end)`.
    - When the mod exists:
      - Sets the first to the i.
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
