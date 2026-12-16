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

Calls `(() => { let pending: Promise<LscModules> | undefined; return () => pending ??= (async …`.

*Source: [lsc-worker.ts:61–106](../../../../packages/vibestack/src/lsc-worker.ts#L61-L106)*

### `getGenCached(key)`

*Takes `key` (`string`); returns `string | undefined`.*

- Looks up the key in the gen cache.
- Returns nothing (`undefined`) if the hit is missing.
- Removes the key from the gen cache.
- Saves the key in the gen cache.
- Returns the hit.

*Source: [lsc-worker.ts:118–124](../../../../packages/vibestack/src/lsc-worker.ts#L118-L124)*

### `putGenCached(key, value)`

*Takes `key` (`string`) and `value` (`string`).*

- Returns if the value's length exceeds the maximum gen cache bytes (`MAX_GEN_CACHE_BYTES`).
- Looks up the key in the gen cache.
- When the previous is present:
  - Updates `genCacheBytes -= prev.length`.
  - Removes the key from the gen cache.
- While the gen cache's size is at least the maximum gen cache entries (`MAX_GEN_CACHE_ENTRIES`) or `genCacheBytes + v…`:
  - Sets the oldest to `genCache.keys().next().value`.
  - If the oldest is missing, exits the loop.
  - Updates `genCacheBytes -= genCache.get(oldest)!.length`.
  - Removes the oldest from the gen cache.
- Saves the key in the gen cache.
- Updates `genCacheBytes += value.length`.

*Source: [lsc-worker.ts:126–141](../../../../packages/vibestack/src/lsc-worker.ts#L126-L141)*

### `getSharedProject(lsc, key, compilerOptions)`

*Takes `lsc` (`LscModules`), `key` (`string`), and `compilerOptions` (`Record<string, unknown>`); returns `ProjectLike`.*

- Looks up the key in the shared projects.
- When the entry exists and the entry's uses is below the project reset uses (`PROJECT_RESET_USES`):
  - Increments the entry's uses.
  - Removes the key from the shared projects.
  - Saves the key in the shared projects.
  - Returns the entry's project.
- If the entry exists, removes the key from the shared projects.
- When the shared projects' size is at least the maximum shared projects (`MAX_SHARED_PROJECTS`):
  - Sets the oldest to `sharedProjects.keys().next().value`.
  - If the oldest is present, removes the oldest from the shared projects.
- Sets the project to `new lsc.tsMorph.Project({ compilerOptions, skipAddingFilesFromTsConfig: true })`.
- Updates the entry to `{ project, uses: 1 }`.
- Saves the key in the shared projects.
- Returns the project.

*Source: [lsc-worker.ts:143–160](../../../../packages/vibestack/src/lsc-worker.ts#L143-L160)*

### `loadConfigFresh(lsc, sourcePath, configPath?)`

*Takes `lsc` (`LscModules`), `sourcePath` (`string`), and optional `configPath` (`string`); returns `{ explicit: Record<string, unknown>; configFile: string | null; raw: string; }`.*

- Sets the config file to `path.resolve(configPath)` when the config path exists, otherwise `lsc.findUp("lemmascript.json", sourcePath)`.
- Returns `{ explicit: {}, configFile: null, raw: "" }` if the config file is missing.
- Throws an error (`${configFile}: config file not found`) if `!fs.existsSync(configFile)`.
- Calls `fs.readFileSync(configFile, "utf8")`.
- Sets the parsed to nothing (`undefined`).
- Tries to updates the parsed to `JSON.parse(raw)`; if that fails, throws an error.
- Returns `{ explicit: lsc.validateOptions(parsed, configFile), configFile, raw }`.

*Source: [lsc-worker.ts:162–174](../../../../packages/vibestack/src/lsc-worker.ts#L162-L174)*

### `effectiveOptionsFresh(lsc, sourcePath, sourceText, configPath?)`

*Takes `lsc` (`LscModules`), `sourcePath` (`string`), `sourceText` (`string`), and optional `configPath` (`string`); returns `{ options: LscOptions; configFile: string | null; configRaw: string; }`.*

Calls `loadConfigFresh(lsc, sourcePath, configPath)`, calls `lsc.parseFileOptions(sourceText, sourcePath)`, calls `lsc.resolveOptions({ ...loaded.explicit, ...fileOptions }, sourcePath)`, and returns `{ options, configFile: loaded.configFile, configRaw: loaded.raw }`.

*Source: [lsc-worker.ts:176–181](../../../../packages/vibestack/src/lsc-worker.ts#L176-L181)*

### `stringModelValidator(lsc, source, options, configPath?)`

*Takes `lsc` (`LscModules`), `source` (`SourceFileLike`), `options` (`LscOptions`), and optional `configPath` (`string`); returns `(start: SourceFileLike) => void`.*

- Sets the seen to whether `new Set<SourceFileLike>()`.
- Sets the pending to `[start]`.
- While the pending is non-empty:
  - Calls `pending.pop()`.
  - When `!(seen.has(dependency))`:
    - Adds the dependency to the seen.
    - Appends `...dependency.getReferencedSourceFiles()` to the pending.
    - When the dependency is not the source or `dependency.isDeclarationFile()`:
      - Calls `effectiveOptionsFresh(lsc, dependency.getFilePath(), dependency.getFullText(), configPa…`.
      - Throws an error if `imported["string-semantics"]` is not `options["string-semantics"]`.

*Source: [lsc-worker.ts:183–201](../../../../packages/vibestack/src/lsc-worker.ts#L183-L201)*

### `guardRelocatedDafnyProof(sourceDir, artifactDir, base, targetDfyPath)`

*Takes `sourceDir` (`string`), `artifactDir` (`string`), `base` (`string`), and `targetDfyPath` (`string`).*

Returns if `path.resolve(sourceDir)` is `path.resolve(artifactDir)` or `fs.existsSync(targetDfyPath)`, calls `[ path.join(sourceDir, `${base}.dfy`), path.join(sourceDir, `${base}.dfy.base`), path.j…`, returns if the legacy paths is empty, and throws an error.

*Source: [lsc-worker.ts:203–214](../../../../packages/vibestack/src/lsc-worker.ts#L203-L214)*

### `readStringSemantics(lsc, content)`

*Takes `lsc` (`LscModules`) and `content` (`string`); returns `string`.*

- Sets the headers to `[...content.matchAll(/^\/\/ lsc options:(.*)$/gm)]`.
- Throws an error if the headers' length exceeds 1.
- Sets the model to `lsc.DEFAULT_OPTIONS["string-semantics"]`.
- Sets the seen to false.
- Walks through each token in `(headers[0]?.[1] ?? "").trim().split(/\s+/).filter(Boolean)`:
  - Calls `token.indexOf("=")`.
  - Sets the key to the token when the eq is below 0, otherwise `token.slice(0, eq)`.
  - When the key is "string-semantics":
    - Throws an error ("generated header: duplicate string-semantics option") if the seen exists.
    - Updates the seen to true.
    - Updates the model to whether `String(lsc.parseOptionValue(key, eq` is below `0 ? "" : token.slice(…`.
- Returns the model.

*Source: [lsc-worker.ts:216–232](../../../../packages/vibestack/src/lsc-worker.ts#L216-L232)*

### `splitLinesWithEol(text)`

*Takes `text` (`string`); returns `string[]`.*

- Sets the lines to an empty list.
- For let i = 0; i < text.length; :
  - Calls `text.indexOf("\n", i)`.
  - When the nl is below 0:
    - Appends `text.slice(i)` to the lines.
    - Exits the loop.
  - Appends `text.slice(i, nl + 1)` to the lines.
  - Updates the i to `nl + 1`.
- Returns the lines.

*Source: [lsc-worker.ts:234–246](../../../../packages/vibestack/src/lsc-worker.ts#L234-L246)*

### `additionsOnlyFast(lsc, genPath, dfyPath, genText)`

*Takes `lsc` (`LscModules`), `genPath` (`string`), `dfyPath` (`string`), and `genText` (`string`); returns `boolean`.*

- Walks through each file path in `[genPath, dfyPath]`:
  - When `!fs.existsSync(filePath)`:
    - Calls `console.error(`ERROR: cannot verify additions-only diff; file does not exist: ${filePat…`.
    - Returns false.
- Calls `fs.readFileSync(dfyPath, "utf8")`.
- Tries the following:
  - Calls `readStringSemantics(lsc, genText)`.
  - Calls `readStringSemantics(lsc, dfyText)`.
  - Throws an error if the proof is not the generated.
  If `error (error)` occurs:
    - Calls `console.error(`ERROR: ${path.basename(dfyPath)}: ${error instanceof Error ? error.messa…`.
    - Returns false.
- Returns true if the gen text is the dfy text.
- Calls `splitLinesWithEol(genText)`.
- Calls `splitLinesWithEol(dfyText)`.
- Sets the gi to 0.
- For let di = 0; di < dfyLines.length && gi < …; di++:
  - If the entry for the di in dfyLines is the entry for the gi in genLines, increments the gi.
- Returns true if the gi is the gen lines' length.
- Sets the dfy remaining to `new Set(dfyLines)`.
- Sets the missing to an empty list.
- Appends the entry for the gi in genLines to the missing.
- For let k = gi + 1; k < genLines.length && missin…; k++:
  - If the dfy remaining does not contain the entry for the k in genLines, appends the entry for the k in genLines to the missing.
- Calls `console.error(`WARNING: ${path.basename(dfyPath)} has modifications to generated lines …`.
- Walks through each line in the missing:
  - Calls `console.error(` -${line.endsWith("\n") ? line.slice(0, -1) : line}`)`.
- Returns false.

*Source: [lsc-worker.ts:248–283](../../../../packages/vibestack/src/lsc-worker.ts#L248-L283)*

### `parseIsolatedSingleFileTsConfig(absPath, tsConfigPath)`

*Takes `absPath` (`string`) and `tsConfigPath` (`string | null`); returns `{ raw: string; optionsKey: string; rawOptions: Record<string, unknown>; } | undefined`.*

- Returns nothing (`undefined`) if the ts config path is missing or `path.dirname(tsConfigPath)` is not `path.dirname(absPath)`.
- Sets the raw to nothing (`undefined`).
- Sets the parsed to nothing (`undefined`).
- Tries the following:
  - Updates the raw to `fs.readFileSync(tsConfigPath, "utf8")`.
  - Updates the parsed to `JSON.parse(raw)`.
  On failure:
    - Returns nothing (`undefined`).
- Returns nothing (`undefined`) if the parsed is missing or the parsed is not an object or `Array.isArray(parsed)`.
- Sets the config to the parsed.
- Returns nothing (`undefined`) if the config's extends is present or the config's include is present or the config's exclude is present or the config's references is present.
- Returns nothing (`undefined`) if `!Array.isArray(cfg.files)` or the config's files length is not 1 or `typeof cfg.files[0]` is not "string".
- Returns nothing (`undefined`) if `path.resolve(path.dirname(tsConfigPath), cfg.files[0])` is not the abs path.
- Calls `path.dirname(absPath)`.
- Calls `path.basename(absPath)`.
- Tries the following:
  - Walks through each entry in `fs.readdirSync(dir)`:
    - Returns nothing (`undefined`) if the entry is not the base name and `TS_FILE.test(entry)`.
  On failure:
    - Returns nothing (`undefined`).
- Sets the raw options to whether `(cfg.compilerOptions && typeof cfg.compilerOptions === "object" && !Array.isArray(c…`.
- Walks through each key in `Object.keys(rawOptions)`:
  - Returns nothing (`undefined`) if the path bearing ts options (`PATH_BEARING_TS_OPTIONS`) already contains the key.
- Returns nothing (`undefined`) when the raw options' types is present and `!Array.isArray(rawOptions.types)` or the raw options' types is non-empty, otherwise returns `{ raw, optionsKey: JSON.stringify(rawOptions), rawOptions }`.

*Source: [lsc-worker.ts:291–323](../../../../packages/vibestack/src/lsc-worker.ts#L291-L323)*

### `emitFromSourceFile(lsc, sourceFile, basename, options, configPath?)`

*Takes `lsc` (`LscModules`), `sourceFile` (`SourceFileLike`), `basename` (`string`), `options` (`LscOptions`), and optional `configPath` (`string`); returns `string`.*

- Calls `stringModelValidator(lsc, sourceFile, options, configPath)`.
- Calls `validateDependency(sourceFile)`.
- Calls `lsc.extractModule(sourceFile, options, validateDependency)`.
- Calls `lsc.resolveModule(raw)`.
- Calls `lsc.autoHavocModule(lsc.narrowModule(resolved))`.
- Calls `lsc.transformModuleDafny(typed)`.
- If the types file exists, updates the types file to `lsc.peepholeModule(typesFile, "dafny")`.
- Updates the def file to `lsc.peepholeModule(defFile, "dafny")`.
- Sets the all decls to `[...(typesFile?.decls ?? []), ...defFile.decls]`.
- Delegates to `lsc.emitDafnyFile({ ...defFile, decls: allDecls }, basename, options)`.

*Source: [lsc-worker.ts:325–336](../../../../packages/vibestack/src/lsc-worker.ts#L325-L336)*

### `answer(rawArgs)`

*Takes `rawArgs` (`string[]`); asynchronously returns `Promise<number>`.*

- Sets the arguments to `[...rawArgs]`.
- Sets the backend to "dafny".
- Finds the position in the arguments where the a starts with "--backend=".
- When the backend index is at least 0:
  - Sets the value to `args[backendIdx].split("=")[1]`.
  - When the value is neither "lean" nor "dafny":
    - Calls `console.error(`Unknown backend: ${val}. Use --backend=lean or --backend=dafny`)`.
    - Returns 1.
  - Updates the backend to the value.
  - Calls `args.splice(backendIdx, 1)`.
- Sets the config path to nothing (`undefined`).
- Finds the position in the arguments where the a starts with "--config=".
- When the config index is at least 0:
  - Updates the config path to `args[configIdx].slice("--config=".length)`.
  - When the config path is missing:
    - Calls `console.error("Invalid --config: expected a path after '='")`.
    - Returns 1.
  - Calls `args.splice(configIdx, 1)`.
- Finds the entry in the arguments where the a starts with "-".
- When the stray exists:
  - Calls `console.error(`Unknown flag: ${stray} (flags take the form --flag=value, e.g. --backend…`.
  - Returns 1.
- Sets `[cmd, filePath]` to the arguments.
- When the cmd is missing or the file path is missing:
  - Calls `console.error("Usage: lsc <gen|gen-check> [--backend=dafny] [--config=path] <file.ts>")`.
  - Returns 1.
- When the cmd is neither "gen" nor "gen-check" or the backend is not "dafny":
  - Calls `console.error(`ERROR: lsc-worker supports only gen|gen-check for --backend=dafny (got: …`.
  - Returns 1.
- Calls `path.resolve(filePath)`.
- When `!fs.existsSync(absPath)`:
  - Calls `console.error(`File not found: ${absPath}`)`.
  - Returns 1.
- Awaits `loadLsc()`.
- Calls `fs.readFileSync(absPath, "utf8")`.
- Calls `effectiveOptionsFresh(lsc, absPath, sourceText, configPath)`.
- Calls `sourceText.match(/\/\/@ backend (\w+)/)`.
- When the backend directive exists and `backendDirective[1]` is not the backend:
  - Calls `console.log(`Skipped: ${path.basename(filePath)} (//@ backend ${backendDirective[1]}, c…`.
  - Returns 0.
- Calls `path.dirname(absPath)`.
- Calls `path.basename(filePath)`.
- Calls `path.basename(filePath, ".ts")`.
- Calls `lsc.findUp("tsconfig.json", absPath)`.
- Calls `parseIsolatedSingleFileTsConfig(absPath, tsConfigPath)`.
- Sets the text to nothing (`undefined`).
- When the single exists:
  - Calls `createHash("sha256") .update(basename).update("\0") .update(single.raw).update("\0") .u…`.
  - If `!MAY_HAVE_IMPORT.test(sourceText)`, updates the text to `getGenCached(cacheKey)`.
  - When the text is missing:
    - Calls `lsc.tsMorph.ts.convertCompilerOptionsFromJson(single.rawOptions, dir)`.
    - When the converted's errors is empty:
      - Calls `getSharedProject(lsc, single.optionsKey, converted.options)`.
      - Calls `project.createSourceFile(absPath, sourceText, { overwrite: true })`.
      - Runs with guaranteed cleanup:
        - Sets the has imports to whether `sourceFile.getImportDeclarations().length` exceeds 0 or `sourceFile.getExportDeclarations()…`.
        - When the has imports is missing:
          - Updates the text to `emitFromSourceFile(lsc, sourceFile, basename, options, conf…`.
          - If `sourceFile.getReferencedSourceFiles().every((dep) => dep === sourceFile || dep.isDeclarationFile())`, calls `putGenCached(cacheKey, text)`.
        Always afterwards: calls `project.removeSourceFile(sourceFile)`.
- When the text is missing:
  - Sets the project to `new lsc.tsMorph.Project({ tsConfigFilePath: tsConfigPath })` when the ts config path exists, otherwise `new ls…`.
  - Calls `project.getSourceFile(absPath)`.
  - When the source file is missing:
    - Updates the source file to `project.addSourceFileAtPath(absPath)`.
    - Calls `project.resolveSourceFileDependencies()`.
  - Updates the text to `emitFromSourceFile(lsc, sourceFile, basename, options, conf…`.
- Calls `lsc.resolveDafnyArtifactDir(absPath, configFile, options)`.
- Calls `path.join(artifactDir, `${base}.dfy.gen`)`.
- Calls `path.join(artifactDir, `${base}.dfy`)`.
- Calls `guardRelocatedDafnyProof(dir, artifactDir, base, dfyPath)`.
- Calls `fs.mkdirSync(artifactDir, { recursive: true })`.
- Calls `lsc.dafnyGen(genPath, dfyPath, text)`.
- Returns 1 when the cmd is "gen-check" and `!additionsOnlyFast(lsc, genPath, dfyPath, text)`, otherwise returns 0.

*Source: [lsc-worker.ts:338–440](../../../../packages/vibestack/src/lsc-worker.ts#L338-L440)*

### `forwardIpcStream(name, send)`

*Takes `name` (`"stdout" | "stderr"`) and `send` (`(msg: Said) => void`).*

Updates `process[name].write = (data: string | Uint8Array, ...args: unknown[]) => { send({…`.

*Source: [lsc-worker.ts:442–448](../../../../packages/vibestack/src/lsc-worker.ts#L442-L448)*

### `(IfStatement)()`

Reads `if (import.meta.main) { const send = (msg: Said) => { process.send?.(msg); }; forwardIpcStream("std…`.

*Source: [lsc-worker.ts:450–473](../../../../packages/vibestack/src/lsc-worker.ts#L450-L473)*
