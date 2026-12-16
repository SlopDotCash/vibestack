# lsc-worker.ts

*Source: [packages/vibestack/src/lsc-worker.ts](../../../../packages/vibestack/src/lsc-worker.ts) · TypeScript · rev `f0fbe21aab00`*

## Types & Contracts

- **`Job`** *(interface)* — `cwd: string`, `args: string[]` · [lsc-worker.ts:7](../../../../packages/vibestack/src/lsc-worker.ts#L7)
- **`Said`** *(type)* — { ready: true } | { stream: "stdout" | "stderr"; chunk: string } | { status: number; retire?: true } · [lsc-worker.ts:8](../../../../packages/vibestack/src/lsc-worker.ts#L8)
- **`SourceFileLike`** *(interface)* — `getFilePath: string`, `getFullText: string`, `isDeclarationFile: boolean`, `getReferencedSourceFiles: SourceFileLike[]`, `getImportDeclarations: unknown[]`, `getExportDeclarations: { hasModuleSpecifier(): boolean }[]` · [lsc-worker.ts:10–17](../../../../packages/vibestack/src/lsc-worker.ts#L10-L17)
- **`ProjectLike`** *(interface)* — `createSourceFile: SourceFileLike`, `removeSourceFile: boolean`, `getSourceFile: SourceFileLike | undefined`, `addSourceFileAtPath: SourceFileLike`, `resolveSourceFileDependencies: SourceFileLike[]` · [lsc-worker.ts:19–25](../../../../packages/vibestack/src/lsc-worker.ts#L19-L25)
- **`TsLike`** *(interface)* — `convertCompilerOptionsFromJson: { options: Record<string, unknown>; errors: unknown[] }` · [lsc-worker.ts:27–29](../../../../packages/vibestack/src/lsc-worker.ts#L27-L29)
- **`TsMorphModule`** *(interface)* — `Project: new (options?: Record<string, unknown>) => ProjectLike`, `ScriptTarget: { ESNext: number }`, `ts: TsLike` · [lsc-worker.ts:31–35](../../../../packages/vibestack/src/lsc-worker.ts#L31-L35)
- **`LscOptions`** *(type)* — Record<string, unknown> & { "string-semantics": string; "proof-dir": string | null; } · [lsc-worker.ts:37–40](../../../../packages/vibestack/src/lsc-worker.ts#L37-L40)
- **`LscModules`** *(interface)* — `extractModule: unknown`, `resolveModule: unknown`, `narrowModule: unknown`, `autoHavocModule: unknown`, `transformModuleDafny: { typesFile?: { decls: unknown[] }; defFile: { decls: unknown[] } }`, `peepholeModule: { decls: unknown[] }`, `emitDafnyFile: string`, `dafnyGen: void`, `DEFAULT_OPTIONS: LscOptions`, `findUp: string | null`, `parseFileOptions: Record<string, unknown>`, `parseOptionValue: unknown`, `resolveDafnyArtifactDir: string`, `resolveOptions: LscOptions`, `validateOptions: Record<string, unknown>`, `tsMorph: TsMorphModule` · [lsc-worker.ts:42–59](../../../../packages/vibestack/src/lsc-worker.ts#L42-L59)

## Behavior

### `loadLsc`

*Returns `() => Promise<LscModules>`.*

Calls `(() => { let pending: Promise<LscModules> | undefined; return () => pending ??= (async …` (as `loadLsc`).

*Source: [lsc-worker.ts:61–106](../../../../packages/vibestack/src/lsc-worker.ts#L61-L106)*

### `getGenCached(key)`

*Takes `key` (`string`); returns `string | undefined`.*

- Calls `genCache.get(key)` (as `hit`).
- Returns `undefined` if `hit` is missing.
- Removes `key` from `genCache`.
- Saves `key` in `genCache`.
- Returns `hit`.

*Source: [lsc-worker.ts:118–124](../../../../packages/vibestack/src/lsc-worker.ts#L118-L124)*

### `putGenCached(key, value)`

*Takes `key` (`string`) and `value` (`string`).*

- Returns if `value.length` exceeds `MAX_GEN_CACHE_BYTES`.
- Calls `genCache.get(key)` (as `prev`).
- **If** `prev` is present:
  - Updates `genCacheBytes -= prev.length`.
  - Removes `key` from `genCache`.
- **For genCache.size >= MAX_GEN_CACHE_ENTRIES || genCacheBytes + v…:**
  - Sets `oldest` to `genCache.keys().next().value`.
  - If `oldest` is missing, exits the loop.
  - Updates `genCacheBytes -= genCache.get(oldest)!.length`.
  - Removes `oldest` from `genCache`.
- Saves `key` in `genCache`.
- Updates `genCacheBytes += value.length`.

*Source: [lsc-worker.ts:126–141](../../../../packages/vibestack/src/lsc-worker.ts#L126-L141)*

### `getSharedProject(lsc, key, compilerOptions)`

*Takes `lsc` (`LscModules`), `key` (`string`), and `compilerOptions` (`Record<string, unknown>`); returns `ProjectLike`.*

- Calls `sharedProjects.get(key)` (as `entry`).
- **If** `entry` and `entry.uses` is below `PROJECT_RESET_USES`:
  - Increments `entry.uses`.
  - Removes `key` from `sharedProjects`.
  - Saves `key` in `sharedProjects`.
  - Returns `entry.project`.
- If `entry`, removes `key` from `sharedProjects`.
- **If** `sharedProjects.size` is at least `MAX_SHARED_PROJECTS`:
  - Sets `oldest` to `sharedProjects.keys().next().value`.
  - If `oldest` is present, removes `oldest` from `sharedProjects`.
- Sets `project` to `new lsc.tsMorph.Project({ compilerOptions, skipAddingFilesFromTsConfig: true })`.
- Updates `entry = { project, uses: 1 }`.
- Saves `key` in `sharedProjects`.
- Returns `project`.

*Source: [lsc-worker.ts:143–160](../../../../packages/vibestack/src/lsc-worker.ts#L143-L160)*

### `loadConfigFresh(lsc, sourcePath, configPath?)`

*Takes `lsc` (`LscModules`), `sourcePath` (`string`), and optional `configPath` (`string`); returns `{ explicit: Record<string, unknown>; configFile: string | null; raw: string; }`.*

- Sets `configFile` to `path.resolve(configPath)` when `configPath`, otherwise `lsc.findUp("lemmascript.json", sourcePath)`.
- Returns `{ explicit: {}, configFile: null, raw: "" }` if `configFile` is missing or false.
- Throws `Error` (``${configFile}: config file not found``) if `!fs.existsSync(configFile)`.
- Calls `fs.readFileSync(configFile, "utf8")` (as `raw`).
- Sets `parsed` to `undefined`.
- Tries to updates `parsed = JSON.parse(raw)`; if that fails, throws `Error`.
- Returns `{ explicit: lsc.validateOptions(parsed, configFile), configFile, raw }`.

*Source: [lsc-worker.ts:162–174](../../../../packages/vibestack/src/lsc-worker.ts#L162-L174)*

### `effectiveOptionsFresh(lsc, sourcePath, sourceText, configPath?)`

*Takes `lsc` (`LscModules`), `sourcePath` (`string`), `sourceText` (`string`), and optional `configPath` (`string`); returns `{ options: LscOptions; configFile: string | null; configRaw: string; }`.*

Calls `loadConfigFresh(lsc, sourcePath, configPath)` (as `loaded`), calls `lsc.parseFileOptions(sourceText, sourcePath)` (as `fileOptions`), calls `lsc.resolveOptions({ ...loaded.explicit, ...fileOptions }, sourcePath)` (as `options`), and returns `{ options, configFile: loaded.configFile, configRaw: loaded.raw }`.

*Source: [lsc-worker.ts:176–181](../../../../packages/vibestack/src/lsc-worker.ts#L176-L181)*

### `stringModelValidator(lsc, source, options, configPath?)`

*Takes `lsc` (`LscModules`), `source` (`SourceFileLike`), `options` (`LscOptions`), and optional `configPath` (`string`); returns `(start: SourceFileLike) => void`.*

- Sets `seen` to `new Set<SourceFileLike>()`.
- Sets `pending` to `[start]`.
- **For pending.length > 0:**
  - Calls `pending.pop()` (as `dependency`).
  - If `seen` already contains `dependency`, skips to the next iteration.
  - Calls `seen.add(dependency)`.
  - Appends `...dependency.getReferencedSourceFiles()` to `pending`.
  - If `dependency` is `source` or `dependency.isDeclarationFile()`, skips to the next iteration.
  - Calls `effectiveOptionsFresh(lsc, dependency.getFilePath(), dependency.getFullText(), configPa…` (as `{ options: imported }`).
  - Throws `Error` if `imported["string-semantics"]` is not `options["string-semantics"]`.

*Source: [lsc-worker.ts:183–201](../../../../packages/vibestack/src/lsc-worker.ts#L183-L201)*

### `guardRelocatedDafnyProof(sourceDir, artifactDir, base, targetDfyPath)`

*Takes `sourceDir` (`string`), `artifactDir` (`string`), `base` (`string`), and `targetDfyPath` (`string`).*

Returns if `path.resolve(sourceDir)` is `path.resolve(artifactDir)` or `fs.existsSync(targetDfyPath)`, calls `[ path.join(sourceDir, `${base}.dfy`), path.join(sourceDir, `${base}.dfy.base`), path.j…` (as `legacyPaths`), returns if `legacyPaths` is empty, and throws `Error`.

*Source: [lsc-worker.ts:203–214](../../../../packages/vibestack/src/lsc-worker.ts#L203-L214)*

### `readStringSemantics(lsc, content)`

*Takes `lsc` (`LscModules`) and `content` (`string`); returns `string`.*

- Sets `headers` to `[...content.matchAll(/^\/\/ lsc options:(.*)$/gm)]`.
- Throws `Error` if `headers.length` exceeds `1`.
- Sets `model` to `lsc.DEFAULT_OPTIONS["string-semantics"]`.
- Sets `seen` to `false`.
- **For each `token` in `(headers[0]?.[1] ?? "").trim().split(/\s+/).filter(Boolean)`:**
  - Calls `token.indexOf("=")` (as `eq`).
  - Sets `key` to `token` when `eq` is below `0`, otherwise `token.slice(0, eq)`.
  - If `key` is not "string-semantics", skips to the next iteration.
  - Throws `Error` if `seen`.
  - Updates `seen = true`.
  - Updates `model = String(lsc.parseOptionValue(key, eq < 0 ? "" : token.slice(…`.
- Returns `model`.

*Source: [lsc-worker.ts:216–232](../../../../packages/vibestack/src/lsc-worker.ts#L216-L232)*

### `splitLinesWithEol(text)`

*Takes `text` (`string`); returns `string[]`.*

- Sets `lines` to `[]`.
- **For let i = 0; i < text.length; :**
  - Calls `text.indexOf("\n", i)` (as `nl`).
  - **If** `nl` is below `0`:
    - Appends `text.slice(i)` to `lines`.
    - Exits the loop.
  - Appends `text.slice(i, nl + 1)` to `lines`.
  - Updates `i = nl + 1`.
- Returns `lines`.

*Source: [lsc-worker.ts:234–246](../../../../packages/vibestack/src/lsc-worker.ts#L234-L246)*

### `additionsOnlyFast(lsc, genPath, dfyPath, genText)`

*Takes `lsc` (`LscModules`), `genPath` (`string`), `dfyPath` (`string`), and `genText` (`string`); returns `boolean`.*

- **For each `filePath` in `[genPath, dfyPath]`:**
  - **If** `!fs.existsSync(filePath)`:
    - Calls `console.error(`ERROR: cannot verify additions-only diff; file does not exist: ${filePat…`.
    - Returns `false`.
- Calls `fs.readFileSync(dfyPath, "utf8")` (as `dfyText`).
- **Tries the following:**
  - Calls `readStringSemantics(lsc, genText)` (as `generated`).
  - Calls `readStringSemantics(lsc, dfyText)` (as `proof`).
  - Throws `Error` if `proof` is not `generated`.
  **If `error (error)` occurs:**
    - Calls `console.error(`ERROR: ${path.basename(dfyPath)}: ${error instanceof Error ? error.messa…`.
    - Returns `false`.
- Returns `true` if `genText` is `dfyText`.
- Calls `splitLinesWithEol(genText)` (as `genLines`).
- Calls `splitLinesWithEol(dfyText)` (as `dfyLines`).
- Sets `gi` to `0`.
- **For let di = 0; di < dfyLines.length && gi < …; di++:**
  - If `dfyLines[di]` is `genLines[gi]`, increments `gi`.
- Returns `true` if `gi` is `genLines.length`.
- Sets `dfyRemaining` to `new Set(dfyLines)`.
- Sets `missing` to `[]`.
- Appends `genLines[gi]` to `missing`.
- **For let k = gi + 1; k < genLines.length && missin…; k++:**
  - If `dfyRemaining` does not contain `genLines[k]`, appends `genLines[k]` to `missing`.
- Calls `console.error(`WARNING: ${path.basename(dfyPath)} has modifications to generated lines …`.
- **For each `line` in `missing`:**
  - Calls `console.error(` -${line.endsWith("\n") ? line.slice(0, -1) : line}`)`.
- Returns `false`.

*Source: [lsc-worker.ts:248–283](../../../../packages/vibestack/src/lsc-worker.ts#L248-L283)*

### `parseIsolatedSingleFileTsConfig(absPath, tsConfigPath)`

*Takes `absPath` (`string`) and `tsConfigPath` (`string | null`); returns `{ raw: string; optionsKey: string; rawOptions: Record<string, unknown>; } | undefined`.*

- Returns `undefined` if `tsConfigPath` is missing or false or `path.dirname(tsConfigPath)` is not `path.dirname(absPath)`.
- Sets `raw` to `undefined`.
- Sets `parsed` to `undefined`.
- **Tries the following:**
  - Updates `raw = fs.readFileSync(tsConfigPath, "utf8")`.
  - Updates `parsed = JSON.parse(raw)`.
  **On failure:**
    - Returns `undefined`.
- Returns `undefined` if `parsed` is missing or false or `parsed` is not an object or `Array.isArray(parsed)`.
- Sets `cfg` to `parsed`.
- Returns `undefined` if `cfg.extends` is present or `cfg.include` is present or `cfg.exclude` is present or `cfg.references` is present.
- Returns `undefined` if `!Array.isArray(cfg.files)` or `cfg.files.length` is not `1` or `typeof cfg.files[0]` is not "string".
- Returns `undefined` if `path.resolve(path.dirname(tsConfigPath), cfg.files[0])` is not `absPath`.
- Calls `path.dirname(absPath)` (as `dir`).
- Calls `path.basename(absPath)` (as `baseName`).
- **Tries the following:**
  - **For each `entry` in `fs.readdirSync(dir)`:**
    - Returns `undefined` if `entry` is not `baseName` and `TS_FILE.test(entry)`.
  **On failure:**
    - Returns `undefined`.
- Sets `rawOptions` to `(cfg.compilerOptions && typeof cfg.compilerOptions === "object" && !Array.isArray(c…`.
- **For each `key` in `Object.keys(rawOptions)`:**
  - Returns `undefined` if `PATH_BEARING_TS_OPTIONS` already contains `key`.
- Returns `undefined` if `rawOptions.types` is present and `!Array.isArray(rawOptions.types)` or `rawOptions.types` is non-empty.
- Returns `{ raw, optionsKey: JSON.stringify(rawOptions), rawOptions }`.

*Source: [lsc-worker.ts:291–323](../../../../packages/vibestack/src/lsc-worker.ts#L291-L323)*

### `emitFromSourceFile(lsc, sourceFile, basename, options, configPath?)`

*Takes `lsc` (`LscModules`), `sourceFile` (`SourceFileLike`), `basename` (`string`), `options` (`LscOptions`), and optional `configPath` (`string`); returns `string`.*

- Calls `stringModelValidator(lsc, sourceFile, options, configPath)` (as `validateDependency`).
- Calls `validateDependency(sourceFile)`.
- Calls `lsc.extractModule(sourceFile, options, validateDependency)` (as `raw`).
- Calls `lsc.resolveModule(raw)` (as `resolved`).
- Calls `lsc.autoHavocModule(lsc.narrowModule(resolved))` (as `typed`).
- Calls `lsc.transformModuleDafny(typed)` (as `{ typesFile, defFile }`).
- If `typesFile`, updates `typesFile = lsc.peepholeModule(typesFile, "dafny")`.
- Updates `defFile = lsc.peepholeModule(defFile, "dafny")`.
- Sets `allDecls` to `[...(typesFile?.decls ?? []), ...defFile.decls]`.
- Returns the result of `lsc.emitDafnyFile({ ...defFile, decls: allDecls }, basename, options)`.

*Source: [lsc-worker.ts:325–336](../../../../packages/vibestack/src/lsc-worker.ts#L325-L336)*

### `answer(rawArgs)`

*Takes `rawArgs` (`string[]`); asynchronously returns `Promise<number>`.*

- Sets `args` to `[...rawArgs]`.
- Sets `backend` to `"dafny"`.
- Finds the index in `args` ((a) => a.startsWith("--backend=")) (as `backendIdx`).
- **If** `backendIdx` is at least `0`:
  - Sets `val` to `args[backendIdx].split("=")[1]`.
  - **If** `val` is not "lean" and `val` is not "dafny":
    - Calls `console.error(`Unknown backend: ${val}. Use --backend=lean or --backend=dafny`)`.
    - Returns `1`.
  - Updates `backend = val`.
  - Calls `args.splice(backendIdx, 1)`.
- Sets `configPath` to `undefined`.
- Finds the index in `args` ((a) => a.startsWith("--config=")) (as `configIdx`).
- **If** `configIdx` is at least `0`:
  - Updates `configPath = args[configIdx].slice("--config=".length)`.
  - **If** `configPath` is missing or false:
    - Calls `console.error("Invalid --config: expected a path after '='")`.
    - Returns `1`.
  - Calls `args.splice(configIdx, 1)`.
- Finds the matching item in `args` ((a) => a.startsWith("-")) (as `stray`).
- **If** `stray`:
  - Calls `console.error(`Unknown flag: ${stray} (flags take the form --flag=value, e.g. --backend…`.
  - Returns `1`.
- Sets `[cmd, filePath]` to `args`.
- **If** `cmd` is missing or false or `filePath` is missing or false:
  - Calls `console.error("Usage: lsc <gen|gen-check> [--backend=dafny] [--config=path] <file.ts>")`.
  - Returns `1`.
- **If** `cmd` is not "gen" and `cmd` is not "gen-check" or `backend` is not "dafny":
  - Calls `console.error(`ERROR: lsc-worker supports only gen|gen-check for --backend=dafny (got: …`.
  - Returns `1`.
- Calls `path.resolve(filePath)` (as `absPath`).
- **If** `!fs.existsSync(absPath)`:
  - Calls `console.error(`File not found: ${absPath}`)`.
  - Returns `1`.
- Awaits `loadLsc()` (as `lsc`).
- Calls `fs.readFileSync(absPath, "utf8")` (as `sourceText`).
- Calls `effectiveOptionsFresh(lsc, absPath, sourceText, configPath)` (as `{ options, configFile, configRaw }`).
- Calls `sourceText.match(/\/\/@ backend (\w+)/)` (as `backendDirective`).
- **If** `backendDirective` and `backendDirective[1]` is not `backend`:
  - Calls `console.log(`Skipped: ${path.basename(filePath)} (//@ backend ${backendDirective[1]}, c…`.
  - Returns `0`.
- Calls `path.dirname(absPath)` (as `dir`).
- Calls `path.basename(filePath)` (as `basename`).
- Calls `path.basename(filePath, ".ts")` (as `base`).
- Calls `lsc.findUp("tsconfig.json", absPath)` (as `tsConfigPath`).
- Calls `parseIsolatedSingleFileTsConfig(absPath, tsConfigPath)` (as `single`).
- Sets `text` to `undefined`.
- **If** `single`:
  - Calls `createHash("sha256") .update(basename).update("\0") .update(single.raw).update("\0") .u…` (as `cacheKey`).
  - If `!MAY_HAVE_IMPORT.test(sourceText)`, updates `text = getGenCached(cacheKey)`.
  - **If** `text` is missing:
    - Calls `lsc.tsMorph.ts.convertCompilerOptionsFromJson(single.rawOptions, dir)` (as `converted`).
    - **If** `converted.errors` is empty:
      - Calls `getSharedProject(lsc, single.optionsKey, converted.options)` (as `project`).
      - Calls `project.createSourceFile(absPath, sourceText, { overwrite: true })` (as `sourceFile`).
      - **Runs with guaranteed cleanup:**
        - Sets `hasImports` to `sourceFile.getImportDeclarations().length > 0 || sourceFile.getExportDeclarations()…`.
        - **If** `hasImports` is missing or false:
          - Updates `text = emitFromSourceFile(lsc, sourceFile, basename, options, conf…`.
          - If `sourceFile.getReferencedSourceFiles().every((dep) => dep === sourceFile || dep.isDeclarationFile())`, calls `putGenCached(cacheKey, text)`.
        **Always afterwards:** calls `project.removeSourceFile(sourceFile)`.
- **If** `text` is missing:
  - Sets `project` to `new lsc.tsMorph.Project({ tsConfigFilePath: tsConfigPath })` when `tsConfigPath`, otherwise `new ls…`.
  - Calls `project.getSourceFile(absPath)` (as `sourceFile`).
  - **If** `sourceFile` is missing or false:
    - Updates `sourceFile = project.addSourceFileAtPath(absPath)`.
    - Calls `project.resolveSourceFileDependencies()`.
  - Updates `text = emitFromSourceFile(lsc, sourceFile, basename, options, conf…`.
- Calls `lsc.resolveDafnyArtifactDir(absPath, configFile, options)` (as `artifactDir`).
- Calls `path.join(artifactDir, `${base}.dfy.gen`)` (as `genPath`).
- Calls `path.join(artifactDir, `${base}.dfy`)` (as `dfyPath`).
- Calls `guardRelocatedDafnyProof(dir, artifactDir, base, dfyPath)`.
- Calls `fs.mkdirSync(artifactDir, { recursive: true })`.
- Calls `lsc.dafnyGen(genPath, dfyPath, text)`.
- Returns `1` if `cmd` is "gen-check" and `!additionsOnlyFast(lsc, genPath, dfyPath, text)`.
- Returns `0`.

*Source: [lsc-worker.ts:338–440](../../../../packages/vibestack/src/lsc-worker.ts#L338-L440)*

### `forwardIpcStream(name, send)`

*Takes `name` (`"stdout" | "stderr"`) and `send` (`(msg: Said) => void`).*

Updates `process[name].write = (data: string | Uint8Array, ...args: unknown[]) => { send({…`.

*Source: [lsc-worker.ts:442–448](../../../../packages/vibestack/src/lsc-worker.ts#L442-L448)*

### `(IfStatement)()`

Reads `if (import.meta.main) { const send = (msg: Said) => { process.send?.(msg); }; forwardIpcStream("std…`.

*Source: [lsc-worker.ts:450–473](../../../../packages/vibestack/src/lsc-worker.ts#L450-L473)*
