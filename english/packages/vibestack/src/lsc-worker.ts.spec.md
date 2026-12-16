# Module Specification: `lsc-worker.ts`

- **Source:** `packages/vibestack/src/lsc-worker.ts` (TypeScript, rev `f0fbe21aab00`)
- **Coverage:** 33 explained · 0 partial · 1 opaque (34 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `Job` | `cwd: string`, `args: string[]` | `lsc-worker.ts:L7` |
| type | `Said` | { ready: true } \| { stream: "stdout" \| "stderr"; chunk: string } \| { status: number; retire?: true } | `lsc-worker.ts:L8` |
| interface | `SourceFileLike` | `getFilePath: string`, `getFullText: string`, `isDeclarationFile: boolean`, `getReferencedSourceFiles: SourceFileLike[]`, `getImportDeclarations: unknown[]`, `getExportDeclarations: { hasModuleSpecifier(): boolean }[]` | `lsc-worker.ts:L10-L17` |
| interface | `ProjectLike` | `createSourceFile: SourceFileLike`, `removeSourceFile: boolean`, `getSourceFile: SourceFileLike \| undefined`, `addSourceFileAtPath: SourceFileLike`, `resolveSourceFileDependencies: SourceFileLike[]` | `lsc-worker.ts:L19-L25` |
| interface | `TsLike` | `convertCompilerOptionsFromJson: { options: Record<string, unknown>; errors: unknown[] }` | `lsc-worker.ts:L27-L29` |
| interface | `TsMorphModule` | `Project: new (options?: Record<string, unknown>) => ProjectLike`, `ScriptTarget: { ESNext: number }`, `ts: TsLike` | `lsc-worker.ts:L31-L35` |
| type | `LscOptions` | Record<string, unknown> & { "string-semantics": string; "proof-dir": string \| null; } | `lsc-worker.ts:L37-L40` |
| interface | `LscModules` | `extractModule: unknown`, `resolveModule: unknown`, `narrowModule: unknown`, `autoHavocModule: unknown`, `transformModuleDafny: { typesFile?: { decls: unknown[] }; defFile: { decls: unknown[] } }`, `peepholeModule: { decls: unknown[] }`, `emitDafnyFile: string`, `dafnyGen: void`, `DEFAULT_OPTIONS: LscOptions`, `findUp: string \| null`, `parseFileOptions: Record<string, unknown>`, `parseOptionValue: unknown`, `resolveDafnyArtifactDir: string`, `resolveOptions: LscOptions`, `validateOptions: Record<string, unknown>`, `tsMorph: TsMorphModule` | `lsc-worker.ts:L42-L59` |

## Behaviors

### `loadLsc` (value)

- **Contract (declared/inferred):** Returns `() => Promise<LscModules>`

**Execution sequence:**
1. Stores as `loadLsc`: Calls `(() => { let pending: Promise<LscModules> | undefined; return () => pending ??= (async …`.

<details>
<summary>Details & Provenance (`lsc-worker.ts:L61-L106`, status: explained)</summary>

- Raw return type: `() => Promise<LscModules>`
- Source span: `packages/vibestack/src/lsc-worker.ts:61-106` (offsets `2585..5036`, hash `f387e98903e2`)

</details>

### `getGenCached` (function)

- **Inputs:** `key: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `hit`: Calls `genCache.get(key)`.
2. **If** `hit === undefined`:
   1. Returns `undefined`.
3. Mutates state: Removes `key` from `genCache`.
4. Mutates state: Stores `key` → `hit` in `genCache`.
5. Returns `hit`.

<details>
<summary>Details & Provenance (`lsc-worker.ts:L118-L124`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/lsc-worker.ts:118-124` (offsets `5365..5563`, hash `601a548a8206`)

</details>

### `putGenCached` (function)

- **Inputs:** `key: string`, `value: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `value.length > MAX_GEN_CACHE_BYTES`:
   1. Returns `void`.
2. Stores as `prev`: Calls `genCache.get(key)`.
3. **If** `prev !== undefined`:
   1. Mutates state: genCacheBytes -= prev.length.
   2. Mutates state: Removes `key` from `genCache`.
4. **Loops (while)** over `genCache.size >= MAX_GEN_CACHE_ENTRIES || genCacheBytes + v…`:
   1. Sets `oldest` to `genCache.keys().next().value`.
   2. **If** `oldest === undefined`:
      1. **[Opaque expression]** `break;` (`lsc-worker.ts:L135`).
   3. Mutates state: genCacheBytes -= genCache.get(oldest)!.length.
   4. Mutates state: Removes `oldest` from `genCache`.
5. Mutates state: Stores `key` → `value` in `genCache`.
6. Mutates state: genCacheBytes += value.length.

<details>
<summary>Details & Provenance (`lsc-worker.ts:L126-L141`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/lsc-worker.ts:126-141` (offsets `5565..6130`, hash `cf774fa16e73`)

</details>

### `getSharedProject` (function)

- **Inputs:** `lsc: LscModules`, `key: string`, `compilerOptions: Record<string, unknown>`
- **Contract (declared/inferred):** Returns `ProjectLike`

**Execution sequence:**
1. Stores as `entry`: Calls `sharedProjects.get(key)`.
2. **If** `entry && entry.uses < PROJECT_RESET_USES`:
   1. Mutates state: Increments `entry.uses`.
   2. Mutates state: Removes `key` from `sharedProjects`.
   3. Mutates state: Stores `key` → `entry` in `sharedProjects`.
   4. Returns `entry.project`.
3. **If** `entry`:
   1. Mutates state: Removes `key` from `sharedProjects`.
4. **If** `sharedProjects.size >= MAX_SHARED_PROJECTS`:
   1. Sets `oldest` to `sharedProjects.keys().next().value`.
   2. **If** `oldest !== undefined`:
      1. Mutates state: Removes `oldest` from `sharedProjects`.
5. Sets `project` to `new lsc.tsMorph.Project({ compilerOptions, skipAddingFilesFromTsConfig: true })`.
6. Mutates state: entry = { project, uses: 1 }.
7. Mutates state: Stores `key` → `entry` in `sharedProjects`.
8. Returns `project`.

<details>
<summary>Details & Provenance (`lsc-worker.ts:L143-L160`, status: explained)</summary>

- Raw return type: `ProjectLike`
- Source span: `packages/vibestack/src/lsc-worker.ts:143-160` (offsets `6132..6847`, hash `76a6c364596d`)

</details>

### `loadConfigFresh` (function)

- **Inputs:** `lsc: LscModules`, `sourcePath: string`, `configPath?: string`
- **Contract (declared/inferred):** Returns `{ explicit: Record<string, unknown>; configFile: string | null; raw: string; }`

**Execution sequence:**
1. Sets `configFile` to `configPath ? path.resolve(configPath) : lsc.findUp("lemmascript.json", sourcePath)`.
2. **If** `!configFile`:
   1. Returns `{ explicit: {}, configFile: null, raw: "" }`.
3. **If** `!fs.existsSync(configFile)`:
   1. **Throws** `new Error(`${configFile}: config file not found`)`.
4. Stores as `raw`: Calls `fs.readFileSync(configFile, "utf8")`.
5. Sets `parsed` to `undefined`.
6. **Runs protected scope** with failure handling:
   1. Mutates state: parsed = JSON.parse(raw).
   **On failure** (`error (err)`):
      1. **Throws** `new Error(`${configFile}: invalid JSON (${err instanceof Error ? err.message : …`.
7. Returns `{ explicit: lsc.validateOptions(parsed, configFile), configFile, raw }`.

<details>
<summary>Details & Provenance (`lsc-worker.ts:L162-L174`, status: explained)</summary>

- Raw return type: `{ explicit: Record<string, unknown>; configFile: string | null; raw: string; }`
- Source span: `packages/vibestack/src/lsc-worker.ts:162-174` (offsets `6849..7618`, hash `8d3a1602dc56`)

</details>

### `effectiveOptionsFresh` (function)

- **Inputs:** `lsc: LscModules`, `sourcePath: string`, `sourceText: string`, `configPath?: string`
- **Contract (declared/inferred):** Returns `{ options: LscOptions; configFile: string | null; configRaw: string; }`

**Execution sequence:**
1. Stores as `loaded`: Calls `loadConfigFresh(lsc, sourcePath, configPath)`.
2. Stores as `fileOptions`: Calls `lsc.parseFileOptions(sourceText, sourcePath)`.
3. Stores as `options`: Calls `lsc.resolveOptions({ ...loaded.explicit, ...fileOptions }, sourcePath)`.
4. Returns `{ options, configFile: loaded.configFile, configRaw: loaded.raw }`.

<details>
<summary>Details & Provenance (`lsc-worker.ts:L176-L181`, status: explained)</summary>

- Raw return type: `{ options: LscOptions; configFile: string | null; configRaw: string; }`
- Source span: `packages/vibestack/src/lsc-worker.ts:176-181` (offsets `7620..8029`, hash `c7c27ffbd299`)

</details>

### `stringModelValidator` (function)

- **Inputs:** `lsc: LscModules`, `source: SourceFileLike`, `options: LscOptions`, `configPath?: string`
- **Contract (declared/inferred):** Returns `(start: SourceFileLike) => void`

**Execution sequence:**
1. Sets `seen` to `new Set<SourceFileLike>()`.
2. Sets `pending` to `[start]`.
3. **Loops (while)** over `pending.length > 0`:
   1. Stores as `dependency`: Calls `pending.pop()`.
   2. **If** `seen.has(dependency)`:
      1. **[Opaque expression]** `continue;` (`lsc-worker.ts:L189`).
   3. Calls `seen.add(dependency)`.
   4. Calls `pending.push(...dependency.getReferencedSourceFiles())`.
   5. **If** `dependency === source || dependency.isDeclarationFile()`:
      1. **[Opaque expression]** `continue;` (`lsc-worker.ts:L192`).
   6. Stores as `{ options: imported }`: Calls `effectiveOptionsFresh(lsc, dependency.getFilePath(), dependency.getFullText(), configPa…`.
   7. **If** `imported["string-semantics"] !== options["string-semantics"]`:
      1. **Throws** `new Error(`${source.getFilePath()}: string-semantics=${options["string-semantic…`.

<details>
<summary>Details & Provenance (`lsc-worker.ts:L183-L201`, status: explained)</summary>

- Raw return type: `(start: SourceFileLike) => void`
- Source span: `packages/vibestack/src/lsc-worker.ts:183-201` (offsets `8031..9055`, hash `0082dde0050b`)

</details>

### `guardRelocatedDafnyProof` (function)

- **Inputs:** `sourceDir: string`, `artifactDir: string`, `base: string`, `targetDfyPath: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `path.resolve(sourceDir) === path.resolve(artifactDir) || fs.existsSync(targetDf…`:
   1. Returns `void`.
2. Stores as `legacyPaths`: Calls `[ path.join(sourceDir, `${base}.dfy`), path.join(sourceDir, `${base}.dfy.base`), path.j…`.
3. **If** `legacyPaths.length === 0`:
   1. Returns `void`.
4. **Throws** `new Error(`proof-dir maps '${base}' to ${artifactDir}, but existing proof state…`.

<details>
<summary>Details & Provenance (`lsc-worker.ts:L203-L214`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/lsc-worker.ts:203-214` (offsets `9057..9832`, hash `544431ca0555`)

</details>

### `readStringSemantics` (function)

- **Inputs:** `lsc: LscModules`, `content: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `headers` to `[...content.matchAll(/^\/\/ lsc options:(.*)$/gm)]`.
2. **If** `headers.length > 1`:
   1. **Throws** `new Error("generated header: duplicate lsc options header (string-semantics mus…`.
3. Sets `model` to `lsc.DEFAULT_OPTIONS["string-semantics"]`.
4. Sets `seen` to `false`.
5. **Loops (for-of)** over `const token of (headers[0]?.[1] ?? "").trim().split(/\s+/).filte…`:
   1. Stores as `eq`: Calls `token.indexOf("=")`.
   2. Sets `key` to `eq < 0 ? token : token.slice(0, eq)`.
   3. **If** `key !== "string-semantics"`:
      1. **[Opaque expression]** `continue;` (`lsc-worker.ts:L226`).
   4. **If** `seen`:
      1. **Throws** `new Error("generated header: duplicate string-semantics option")`.
   5. Mutates state: seen = true.
   6. Mutates state: model = String(lsc.parseOptionValue(key, eq < 0 ? "" : token.slice(….
6. Returns `model`.

<details>
<summary>Details & Provenance (`lsc-worker.ts:L216-L232`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/lsc-worker.ts:216-232` (offsets `9834..10639`, hash `76d2a1109898`)

</details>

### `splitLinesWithEol` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `lines` to `[]`.
2. **Loops (for)** over `let i = 0; i < text.length; `:
   1. Stores as `nl`: Calls `text.indexOf("\n", i)`.
   2. **If** `nl < 0`:
      1. Calls `lines.push(text.slice(i))`.
      2. **[Opaque expression]** `break;` (`lsc-worker.ts:L240`).
   3. Calls `lines.push(text.slice(i, nl + 1))`.
   4. Mutates state: i = nl + 1.
3. Returns `lines`.

<details>
<summary>Details & Provenance (`lsc-worker.ts:L234-L246`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/lsc-worker.ts:234-246` (offsets `10641..10946`, hash `f12ca06f61c1`)

</details>

### `additionsOnlyFast` (function)

- **Inputs:** `lsc: LscModules`, `genPath: string`, `dfyPath: string`, `genText: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Loops (for-of)** over `const filePath of [genPath, dfyPath]`:
   1. **If** `!fs.existsSync(filePath)`:
      1. Calls `console.error(`ERROR: cannot verify additions-only diff; file does not exist: ${filePat…`.
      2. Returns `false`.
2. Stores as `dfyText`: Calls `fs.readFileSync(dfyPath, "utf8")`.
3. **Runs protected scope** with failure handling:
   1. Stores as `generated`: Calls `readStringSemantics(lsc, genText)`.
   2. Stores as `proof`: Calls `readStringSemantics(lsc, dfyText)`.
   3. **If** `proof !== generated`:
      1. **Throws** `new Error(`proof string-semantics=${proof} differs from generated string-semant…`.
   **On failure** (`error (error)`):
      1. Calls `console.error(`ERROR: ${path.basename(dfyPath)}: ${error instanceof Error ? error.messa…`.
      2. Returns `false`.
4. **If** `genText === dfyText`:
   1. Returns `true`.
5. Stores as `genLines`: Calls `splitLinesWithEol(genText)`.
6. Stores as `dfyLines`: Calls `splitLinesWithEol(dfyText)`.
7. Sets `gi` to `0`.
8. **Loops (for)** over `let di = 0; di < dfyLines.length && gi < …; di++`:
   1. **If** `dfyLines[di] === genLines[gi]`:
      1. Mutates state: Increments `gi`.
9. **If** `gi === genLines.length`:
   1. Returns `true`.
10. Sets `dfyRemaining` to `new Set(dfyLines)`.
11. Sets `missing` to `[]`.
12. Calls `missing.push(genLines[gi])`.
13. **Loops (for)** over `let k = gi + 1; k < genLines.length && missin…; k++`:
   1. **If** `!dfyRemaining.has(genLines[k])`:
      1. Calls `missing.push(genLines[k])`.
14. Calls `console.error(`WARNING: ${path.basename(dfyPath)} has modifications to generated lines …`.
15. **Loops (for-of)** over `const line of missing`:
   1. Calls `console.error(` -${line.endsWith("\n") ? line.slice(0, -1) : line}`)`.
16. Returns `false`.

<details>
<summary>Details & Provenance (`lsc-worker.ts:L248-L283`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/lsc-worker.ts:248-283` (offsets `10948..12533`, hash `8eab9286b816`)

</details>

### `parseIsolatedSingleFileTsConfig` (function)

- **Inputs:** `absPath: string`, `tsConfigPath: string | null`
- **Contract (declared/inferred):** Returns `{ raw: string; optionsKey: string; rawOptions: Record<string, unknown>; } | undefined`

**Execution sequence:**
1. **If** `!tsConfigPath || path.dirname(tsConfigPath) !== path.dirname(absPath)`:
   1. Returns `undefined`.
2. Sets `raw` to `undefined`.
3. Sets `parsed` to `undefined`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: raw = fs.readFileSync(tsConfigPath, "utf8").
   2. Mutates state: parsed = JSON.parse(raw).
   **On failure** (`any exception`):
      1. Returns `undefined`.
5. **If** `!parsed || typeof parsed !== "object" || Array.isArray(parsed)`:
   1. Returns `undefined`.
6. Sets `cfg` to `parsed`.
7. **If** `cfg.extends !== undefined || cfg.include !== undefined || cfg.exclude !== undef…`:
   1. Returns `undefined`.
8. **If** `!Array.isArray(cfg.files) || cfg.files.length !== 1 || typeof cfg.files[0] !== …`:
   1. Returns `undefined`.
9. **If** `path.resolve(path.dirname(tsConfigPath), cfg.files[0]) !== absPath`:
   1. Returns `undefined`.
10. Stores as `dir`: Calls `path.dirname(absPath)`.
11. Stores as `baseName`: Calls `path.basename(absPath)`.
12. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const entry of fs.readdirSync(dir)`:
      1. **If** `entry !== baseName && TS_FILE.test(entry)`:
         1. Returns `undefined`.
   **On failure** (`any exception`):
      1. Returns `undefined`.
13. Sets `rawOptions` to `(cfg.compilerOptions && typeof cfg.compilerOptions === "object" && !Array.isArray(c…`.
14. **Loops (for-of)** over `const key of Object.keys(rawOptions)`:
   1. **If** `PATH_BEARING_TS_OPTIONS.has(key)`:
      1. Returns `undefined`.
15. **If** `rawOptions.types !== undefined && (!Array.isArray(rawOptions.types) || rawOptio…`:
   1. Returns `undefined`.
16. Returns `{ raw, optionsKey: JSON.stringify(rawOptions), rawOptions }`.

<details>
<summary>Details & Provenance (`lsc-worker.ts:L291-L323`, status: explained)</summary>

- Raw return type: `{ raw: string; optionsKey: string; rawOptions: Record<string, unknown>; } | undefined`
- Source span: `packages/vibestack/src/lsc-worker.ts:291-323` (offsets `12819..14484`, hash `336412d7475e`)

</details>

### `emitFromSourceFile` (function)

- **Inputs:** `lsc: LscModules`, `sourceFile: SourceFileLike`, `basename: string`, `options: LscOptions`, `configPath?: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `validateDependency`: Calls `stringModelValidator(lsc, sourceFile, options, configPath)`.
2. Calls `validateDependency(sourceFile)`.
3. Stores as `raw`: Calls `lsc.extractModule(sourceFile, options, validateDependency)`.
4. Stores as `resolved`: Calls `lsc.resolveModule(raw)`.
5. Stores as `typed`: Calls `lsc.autoHavocModule(lsc.narrowModule(resolved))`.
6. Stores as `{ typesFile, defFile }`: Calls `lsc.transformModuleDafny(typed)`.
7. **If** `typesFile`:
   1. Mutates state: typesFile = lsc.peepholeModule(typesFile, "dafny").
8. Mutates state: defFile = lsc.peepholeModule(defFile, "dafny").
9. Sets `allDecls` to `[...(typesFile?.decls ?? []), ...defFile.decls]`.
10. Returns result of: Calls `lsc.emitDafnyFile({ ...defFile, decls: allDecls }, basename, options)`.

<details>
<summary>Details & Provenance (`lsc-worker.ts:L325-L336`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/lsc-worker.ts:325-336` (offsets `14486..15266`, hash `b32d87fe7b18`)

</details>

### `answer` (function)

- **Inputs:** `rawArgs: string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Sets `args` to `[...rawArgs]`.
2. Sets `backend` to `"dafny"`.
3. Stores as `backendIdx`: Calls `args.findIndex((a) => a.startsWith("--backend="))`.
4. **If** `backendIdx >= 0`:
   1. Sets `val` to `args[backendIdx].split("=")[1]`.
   2. **If** `val !== "lean" && val !== "dafny"`:
      1. Calls `console.error(`Unknown backend: ${val}. Use --backend=lean or --backend=dafny`)`.
      2. Returns `1`.
   3. Mutates state: backend = val.
   4. Calls `args.splice(backendIdx, 1)`.
5. Sets `configPath` to `undefined`.
6. Stores as `configIdx`: Calls `args.findIndex((a) => a.startsWith("--config="))`.
7. **If** `configIdx >= 0`:
   1. Mutates state: configPath = args[configIdx].slice("--config=".length).
   2. **If** `!configPath`:
      1. Calls `console.error("Invalid --config: expected a path after '='")`.
      2. Returns `1`.
   3. Calls `args.splice(configIdx, 1)`.
8. Stores as `stray`: Calls `args.find((a) => a.startsWith("-"))`.
9. **If** `stray`:
   1. Calls `console.error(`Unknown flag: ${stray} (flags take the form --flag=value, e.g. --backend…`.
   2. Returns `1`.
10. Sets `[cmd, filePath]` to `args`.
11. **If** `!cmd || !filePath`:
   1. Calls `console.error("Usage: lsc <gen|gen-check> [--backend=dafny] [--config=path] <file.ts>")`.
   2. Returns `1`.
12. **If** `(cmd !== "gen" && cmd !== "gen-check") || backend !== "dafny"`:
   1. Calls `console.error(`ERROR: lsc-worker supports only gen|gen-check for --backend=dafny (got: …`.
   2. Returns `1`.
13. Stores as `absPath`: Calls `path.resolve(filePath)`.
14. **If** `!fs.existsSync(absPath)`:
   1. Calls `console.error(`File not found: ${absPath}`)`.
   2. Returns `1`.
15. Stores as `lsc`: Awaits `loadLsc()`.
16. Stores as `sourceText`: Calls `fs.readFileSync(absPath, "utf8")`.
17. Stores as `{ options, configFile, configRaw }`: Calls `effectiveOptionsFresh(lsc, absPath, sourceText, configPath)`.
18. Stores as `backendDirective`: Calls `sourceText.match(/\/\/@ backend (\w+)/)`.
19. **If** `backendDirective && backendDirective[1] !== backend`:
   1. Calls `console.log(`Skipped: ${path.basename(filePath)} (//@ backend ${backendDirective[1]}, c…`.
   2. Returns `0`.
20. Stores as `dir`: Calls `path.dirname(absPath)`.
21. Stores as `basename`: Calls `path.basename(filePath)`.
22. Stores as `base`: Calls `path.basename(filePath, ".ts")`.
23. Stores as `tsConfigPath`: Calls `lsc.findUp("tsconfig.json", absPath)`.
24. Stores as `single`: Calls `parseIsolatedSingleFileTsConfig(absPath, tsConfigPath)`.
25. Sets `text` to `undefined`.
26. **If** `single`:
   1. Stores as `cacheKey`: Calls `createHash("sha256") .update(basename).update("\0") .update(single.raw).update("\0") .u…`.
   2. **If** `!MAY_HAVE_IMPORT.test(sourceText)`:
      1. Mutates state: text = getGenCached(cacheKey).
   3. **If** `text === undefined`:
      1. Stores as `converted`: Calls `lsc.tsMorph.ts.convertCompilerOptionsFromJson(single.rawOptions, dir)`.
      2. **If** `converted.errors.length === 0`:
         1. Stores as `project`: Calls `getSharedProject(lsc, single.optionsKey, converted.options)`.
         2. Stores as `sourceFile`: Calls `project.createSourceFile(absPath, sourceText, { overwrite: true })`.
         3. **Ensures cleanup afterwards** around:
            1. Sets `hasImports` to `sourceFile.getImportDeclarations().length > 0 || sourceFile.getExportDeclarations()…`.
            2. **If** `!hasImports`:
               1. Mutates state: text = emitFromSourceFile(lsc, sourceFile, basename, options, conf….
               2. **If** `sourceFile.getReferencedSourceFiles().every((dep) => dep === sourceFile || dep.…`:
                  1. Calls `putGenCached(cacheKey, text)`.
            **Always afterwards (finally):**
               1. Calls `project.removeSourceFile(sourceFile)`.
27. **If** `text === undefined`:
   1. Sets `project` to `tsConfigPath ? new lsc.tsMorph.Project({ tsConfigFilePath: tsConfigPath }) : new ls…`.
   2. Stores as `sourceFile`: Calls `project.getSourceFile(absPath)`.
   3. **If** `!sourceFile`:
      1. Mutates state: sourceFile = project.addSourceFileAtPath(absPath).
      2. Calls `project.resolveSourceFileDependencies()`.
   4. Mutates state: text = emitFromSourceFile(lsc, sourceFile, basename, options, conf….
28. Stores as `artifactDir`: Calls `lsc.resolveDafnyArtifactDir(absPath, configFile, options)`.
29. Stores as `genPath`: Calls `path.join(artifactDir, `${base}.dfy.gen`)`.
30. Stores as `dfyPath`: Calls `path.join(artifactDir, `${base}.dfy`)`.
31. Calls `guardRelocatedDafnyProof(dir, artifactDir, base, dfyPath)`.
32. Calls `fs.mkdirSync(artifactDir, { recursive: true })`.
33. Calls `lsc.dafnyGen(genPath, dfyPath, text)`.
34. **If** `cmd === "gen-check" && !additionsOnlyFast(lsc, genPath, dfyPath, text)`:
   1. Returns `1`.
35. Returns `0`.

<details>
<summary>Details & Provenance (`lsc-worker.ts:L338-L440`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/lsc-worker.ts:338-440` (offsets `15268..19735`, hash `75ffab34d7c0`)

</details>

### `forwardIpcStream` (function)

- **Inputs:** `name: "stdout" | "stderr"`, `send: (msg: Said) => void`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: process[name].write = (data: string | Uint8Array, ...args: unknown[]) => { send({….

<details>
<summary>Details & Provenance (`lsc-worker.ts:L442-L448`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/lsc-worker.ts:442-448` (offsets `19737..20106`, hash `70b2ea06ea02`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (import.meta.main) { const send = (msg: Said) => { process.send?.(msg); }; forwardIpcStream("std…` (`lsc-worker.ts:L450-L473`).

<details>
<summary>Details & Provenance (`lsc-worker.ts:L450-L473`, status: opaque)</summary>

- Source span: `packages/vibestack/src/lsc-worker.ts:450-473` (offsets `20108..20829`, hash `297fafd3b989`)

</details>
