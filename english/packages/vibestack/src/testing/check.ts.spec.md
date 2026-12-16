# check.ts

*Source: [packages/vibestack/src/testing/check.ts](../../../../../packages/vibestack/src/testing/check.ts) · TypeScript · rev `98411e8b4323`*

## Types & Contracts

- **`TestsOptions`** *(interface)* — `maxWorkers?: number`, `onCitations?: (citations: readonly Citation[]) => void`, `onUncacheable?: () => void`, `runsVitest?: (dir: string) => boolean`, `skipRun?: boolean` · [check.ts:22–28](../../../../../packages/vibestack/src/testing/check.ts#L22-L28)
- **`ReadTestsResult`** *(type)* — ReturnType<typeof readTests> · [check.ts:458](../../../../../packages/vibestack/src/testing/check.ts#L458)
- **`PolyglotTestCheckResult`** *(interface)* — readonly `problems: Reported<"tests">[]`, readonly `notes: Reported<"tests">[]`, readonly `citations: Citation[]` · [check.ts:625–629](../../../../../packages/vibestack/src/testing/check.ts#L625-L629)
- **`PolyglotTestFn`** *(interface)* — readonly `attrLine?: number`, readonly `inactive?: boolean`, readonly `name: string`, readonly `line: number`, readonly `endLine: number` · [check.ts:631–637](../../../../../packages/vibestack/src/testing/check.ts#L631-L637)

## Behavior

### `VITEST_CONFIG`

The configuration every package shares (vibestack/testing/vitest.ts): `spec init` writes it, and `check` where test/ has nothing to run it.

*Returns `"import { project } from \"vibestack/testing/vitest\";\n\nexport default project({ root: import.meta.dirname });\n"`.*

Sets the vitest config (`VITEST_CONFIG`) to ``import { project } from "vibestack/testing/vitest";\n\nexport default project({ ro…`.

*Source: [check.ts:20](../../../../../packages/vibestack/src/testing/check.ts#L20)*

### `forwardedVitest(root, runsVitest)`

*Takes `root` (`string`) and `runsVitest` (`(dir: string) => boolean`); returns `string | undefined`.*

- Calls `packageScripts(root)`.
- Sets the name to `/^pnpm --filter (@[\w.-]+\/[\w.-]+) test$/.exec(scripts.test ?? "")?.[1]`.
- Returns nothing (`undefined`) if the name is missing or `scripts.pretest` or `scripts.posttest` or `packageManager(root).name` is not "pnpm" or `!fs.existsSync(path.join(root, "pnpm-workspace.yaml…`.
- Calls `workspaceMemberDirs(root).filter((dir) => manifest(path.join(root, dir)).name === name)`.
- Returns nothing (`undefined`) if the matches' length is not 1 or `!runsVitest(matches[0] + "/")`.
- Calls `path.join(root, matches[0])`.
- Calls `packageManager(child)`.
- Returns nothing (`undefined`) if the manager's name is not "pnpm" or the manager's lock is missing or the manager's lock is not `packageManager(root).lock`.
- Calls `packageScripts(child)`.
- Returns whether the app's test is "vitest run" and the app's pretest is missing and `!app.posttest ? matches[0] : undefined`.

*Source: [check.ts:30–42](../../../../../packages/vibestack/src/testing/check.ts#L30-L42)*

### `resolveTsconfigExtends(fromFile, specifier)`

*Takes `fromFile` (`string`) and `specifier` (`string`); returns `string | undefined`.*

- Returns nothing (`undefined`) if `specifier.includes("${configDir}")`.
- Sets the pick file to `(candidate: string) => fs.statSync(candidate, { throwIfNoEntry: false })?.isFile() …`.
- When the specifier starts with "." or `path.isAbsolute(specifier)`:
  - Calls `path.resolve(path.dirname(fromFile), specifier)`.
  - Returns `pickFile(base) ?? pickFile(`${base}.json`) ?? pickFile(path.join(base, "tsconfig.json"))`.
- Calls `createRequire(fromFile)`.
- For each `candidate` in `[specifier, `${specifier}.json`, `${specifier}/tsconfig.jso…`:
  - Tries the following:
    - Calls `req.resolve(candidate)`.
    - Returns the resolved if `pickFile(resolved)`.
    On failure: handles it with ``.
- Returns nothing (`undefined`).

*Source: [check.ts:44–59](../../../../../packages/vibestack/src/testing/check.ts#L44-L59)*

### `tsconfigChain(root)`

*Takes `root` (`string`); returns `[string, string][]`.*

- Sets the config to nothing (`undefined`).
- For let at = path.resolve(root); ; at = path.dirname(at):
  - Calls `path.join(at, "tsconfig.json")`.
  - When `fs.existsSync(candidate)`:
    - Updates the config to the candidate.
    - Exits the loop.
  - If the at is `path.dirname(at)`, exits the loop.
- Returns an empty list if the config is missing.
- Sets the fast files to an empty list.
- Sets the visited to whether `new Set<string>()`.
- Sets the walk to `(file: string): boolean => { const resolved = path.resolve(file); if (visited.has(r…`.
- If `walk(cfg)`, delegates to `fastFiles.map((file) => [file, fileDigestIfExists(file)])`.
- Calls `tsApi()`.
- Sets the seen to whether `new Set<string>([path.resolve(cfg)])`.
- Calls `ts.getParsedCommandLineOfConfigFile(cfg, {}, { ...ts.sys, readDirectory: () => [], read…`.
- Delegates to `[...seen].sort().map((file) => [file, fileDigestIfExists(file)])`.

*Source: [check.ts:61–100](../../../../../packages/vibestack/src/testing/check.ts#L61-L100)*

### `isVitestScript(script)`

*Takes `script` (`string`); returns `boolean`.*

Returns `/^(?:[A-Za-z_]\w*=\S+\s+)*(?:(?:pnpm\s+exec|npx|pnpx)\s+)?(?:(?:[^\s;&|]*\/)?vitest)(?:\s…`.

*Source: [check.ts:102–105](../../../../../packages/vibestack/src/testing/check.ts#L102-L105)*

### `specBelongsTo(checking, dir, specDir)`

*Takes `checking` (`string`), `dir` (`string`), and `specDir` (`string`); returns `(file: string) => boolean`.*

- Sets the area pattern to `new RegExp(`^${escapeRegex(specDir)}/[^/]*/`)`.
- Sets the owned to whether `new Map<string, boolean>()`.
- Calls `dir.slice(0, -1)`.
- Sets the area to file.match(areaPattern)?.[0] ?? ".
- If the owned does not contain the area, saves the area in the owned.
- Looks up the area in the owned.

*Source: [check.ts:107–116](../../../../../packages/vibestack/src/testing/check.ts#L107-L116)*

### `staticAnalysisKey(checking, dir, root, specs, codeFiles, scripts)`

*Takes `checking` (`string`), `dir` (`string`), `root` (`string`), `specs` (`Spec[]`), `codeFiles` (`readonly string[]`), and `scripts` (`Record<string, string>`); returns `string`.*

- Sets the spec directory to `loadConfig(checking).spec.dir`.
- Calls `createHash("sha256").update(JSON.stringify(["static-tests-v5", dir, specDir]))`.
- Sets the has drivers to false.
- Walks through each file in the code files:
  - If the file starts with "test/drivers/", updates the has drivers to true.
  - Calls `hash.update(`${file}\0${fileDigest(path.join(root, file))}\0`)`.
- When the has drivers exists:
  - For each `[cfgFile, cfgDigest]` in `tsconfigChain(root)`:
    - Calls `hash.update(`tsconfig:${cfgFile}\0${cfgDigest}\0`)`.
  - Calls `hash.update(`pkg\0${fileDigestIfExists(path.join(root, "package.json"))}\0`)`.
- Calls `fs.existsSync(path.join(root, "src"))`.
- Calls `hash.update(`src:${hasSrc ? 1 : 0}\0`)`.
- When the has source exists:
  - Calls `Object.keys(scripts).filter((k) => k.startsWith("driver:")).sort()`.
  - Calls `hash.update(JSON.stringify(driverScripts))`.
- Calls `specBelongsTo(checking, dir, specDir)`.
- Walks through each s in the specs:
  - Sets the spec belongs to whether the has source exists and its stories is non-empty and `!isStd(s.file)` and `belongs(s.file)`.
  - Sets the has driver file to whether the spec belongs exists and `fs.existsSync(path.join(root, "test/drivers", `${s.name}.ts`))`.
  - Sets the has trace file to whether the spec belongs exists and `fs.existsSync(path.join(root, "test/traces", `${s.name}.jsonl`))`.
  - Calls `hash.update(JSON.stringify([ s.file, s.name, specBelongs, hasDriverFile, hasTraceFile, …`.
- Returns ``static-v4:${hash.digest("hex")}``.

*Source: [check.ts:118–154](../../../../../packages/vibestack/src/testing/check.ts#L118-L154)*

### `tests(checking, dir, specs, remember, mode?, fresh?, autoVitest?, options?)`

The tests stage of one of `codeDirs`: the rules its tests are held to, then its own `test` script, run in its directory. A pass is remembered until something the tests read changes, and not at all when it changed while they ran, as a test that writes the code does; in a `check` that Turborepo runs, which waits for the package's `test`, the script has just run and is not run again.

*Takes `checking` (`string`), `dir` (`string`), `specs` (`Spec[]`), `remember` (`Remember`), optional `mode` (`TestProfile`), optional `fresh` (`boolean`), optional `autoVitest` (`boolean`), and optional `options` (`TestsOptions`); asynchronously returns `Promise<Reported<"tests" | "skipped">[]>`.*

- Sets the said to an empty list.
- Calls `path.join(checking, dir)`.
- Tries the following:
  - Calls `packageScripts(root)`.
  - Calls `packageCode(root)`.
  - Sets the spec directory to `loadConfig(checking).spec.dir`.
  - Sets the compute static to `(): { said: Reported<"tests">[]; citations: Citation[] } => { const staticSaid: Rep…`.
  - Calls `staticAnalysisKey(checking, dir, root, specs, codeFiles, scripts)`.
  - Sets the static result to `computeStatic()` when the fresh exists, otherwise `await remember(staticKey, () => Promise.resolve(computeSt…`.
  - Calls `options?.onCitations?.(staticResult.citations)`.
  - Appends `...staticResult.said` to the said.
  - Sets the script to nothing (`undefined`) when `/no test specified/.test(scripts.test ?? "")`, otherwise the scripts' test.
  - When the script is missing and the auto vitest exists and `fs.existsSync(path.join(root, "test"))`:
    - Appends `[true, "tests", addVitest(root)]` to the said.
    - Updates the script to "vitest run".
  - Returns the said if the script is missing.
  - When `options?.skipRun`:
    - Appends `[true, "skipped", "tests skipped (--skip-tests): running te…` to the said.
    - Returns the said.
  - Sets the forwarded to whether the directory is missing and `options?.runsVitest` and `forwardedVitest(checking, options.runsVitest)`.
  - When the forwarded exists:
    - Appends `[true, "tests", `forwarded to ${forwarded}, checked with th…` to the said.
    - Returns the said.
  - Calls `packageManager(root)`.
  - Calls `testInputs(root, mode)`.
  - When the fresh is missing and the fingerprint is present and `hasCompleteTestReceipt(root, mode, fingerprint)`:
    - Appends `[true, "tests", "pass: the test runner recorded success for…` to the said.
    - Returns the said.
  - Sets the run tests to `async (): Promise<Reported<"tests">> => { const { NODE_TEST_CONTEXT: _, ...env } = …`.
  - When the fingerprint is missing:
    - Calls `options?.onUncacheable?.()`.
    - Appends `await runTests()` to the said.
    - Returns the said.
  - Awaits `import("../cache.ts")`.
  - Calls `packageRunsFormalTools(root, "tests")`.
  - Appends `await withTestsTools(runsTools, () => remember(fingerprint,…` to the said.
  If `error (e)` occurs:
    - Throws `e` if `e instanceof InstallationChanged`.
    - Appends `[false, "tests", (e as Error).message]` to the said.
- Returns the said.

*Source: [check.ts:162–256](../../../../../packages/vibestack/src/testing/check.ts#L162-L256)*

### `addVitest(root)`

Set a package up to run test/ with Vitest, as `spec init` does, and say what was added.

*Takes `root` (`string`); returns `string`.*

- Calls `manifest(root)`.
- Calls `writeWhole(path.join(root, "package.json"), JSON.stringify({ ...json, scripts: { ...jso…`.
- Sets the config to `!fs.readdirSync(root).some((f) => /^vitest\.config\.[cm]?[jt]s$/.test(f))`.
- If the config exists, calls `writeWhole(path.join(root, "vitest.config.ts"), VITEST_CONFIG)`.
- Returns ``test/ had nothing to run it: added "test": "vitest run" to package.json${config ? ", and…`.

*Source: [check.ts:259–265](../../../../../packages/vibestack/src/testing/check.ts#L259-L265)*

### `reaches(quoted)`

What a module import reaches: generated code, a test library, or anything else (the shell, a service, a helper).

*Takes `quoted` (`string`); returns `"gen" | "library" | "outside"`.*

Calls `quoted.replace(/^["'`]|["'`]$/g, "")`, then returns `/(?:^|\/)gen\//.test(module) ? "gen" : /^(?:vitest|@vitest\/.+|@effect\/vitest|effect(?:\…`.

*Source: [check.ts:268–271](../../../../../packages/vibestack/src/testing/check.ts#L268-L271)*

### `citationsInSpan(spans, start, end)`

*Takes `spans` (`ReturnType<typeof fileCitationSpans>`), `start` (`number`), and `end` (`number`); returns `Citation[]`.*

- Sets the citations to an empty list.
- Returns the citations if the spans' length is missing or the start is at least the end.
- Sets the lo to 0.
- Sets the hi to the spans' length.
- While the lo is below the hi:
  - Sets the mid to whether `(lo + hi) >> 1`.
  - When `spans[mid].start` is below the start:
    - Updates the lo to `mid + 1`.
  - Otherwise:
    - Updates the hi to the mid.
- While the lo is below the spans' length and `spans[lo].end` is at most the end:
  - Appends `spans[lo++].citation` to the citations.
- Returns the citations.

*Source: [check.ts:273–285](../../../../../packages/vibestack/src/testing/check.ts#L273-L285)*

### `readTests(text, file, specDir)`

The tests of one file, each as its line, whether it reaches only generated code and whether a citation covers it; `generated` when the file imports nothing but gen/ and test libraries. A test is a call of `it` or `test` and what it calls in the same file; it is covered by a citation in it, on the `describe` or layer around it, or in the file's header. Nothing, if the file cannot be read as tokens.

*Takes `text` (`string`), `file` (`string`), and `specDir` (`string`); returns `{ generated: boolean; tests: { line: number; generatedOnly: boolean; cited: boolean; empty: boolean; }[]; citations: Citation[]; } | undefined`.*

- Calls `tokenize(text, file)`.
- Returns nothing (`undefined`) if the tokens is missing.
- Sets the word to `(i: number) => /^[A-Za-z_$][\w$]*$/.test(tokens[i]?.text ?? "")`.
- Calls `scriptTests(tokens)`.
- Sets the line starts to `[0]`.
- For let p = text.indexOf("\n"); p !== -1; p = text.indexOf("\n", p + 1):
  - Appends `p + 1` to the line starts.
- Sets the line of to `(pos: number) => { let lo = 0; let hi = lineStarts.length - 1; while (lo < hi) { co…`.
- Sets the bound to whether `new Map<string, ReturnType<typeof reaches>>()`.
- Sets the helpers to whether `new Map<string, { from: number; to: number }>()`.
- Sets the header to the text's length.
- Walks through each s in the statements:
  - Sets the i to its from.
  - When `tokens[i].text` is "import" and `tokens[i + 1]?.text` is not "(":
    - When `tokens[i + 1]?.text` is not "type":
      - Sets the from at to -1.
      - For let j = i + 1; j <= s.to; j++:
        - When `tokens[j].depth` is 0 and `tokens[j].text` is "from" and `/^["']/.test(tokens[j + 1]?.text ?? "")`:
          - Updates the from at to the j.
          - Exits the loop.
      - Sets the module to whether `tokens[fromAt` is below `0 ? i + 1 : fromAt + 1]?.text`.
      - When the module exists:
        - For let j = i + 1; j < (fromAt < 0 ? i : fromAt); j++:
          - When `word(j)` or `["type", "as"].includes(tokens[j].text)` or `tokens[j + 1]?.text` is "as":
            - Sets the imported to `j - 2` when `tokens[j - 1]?.text` is "as", otherwise the j.
            - If `tokens[imported - 1]?.text` is not "type", saves `tokens[j].text` in the bound.
        - If the from at is below 0, updates `Stores ``import ${module}`` → `reaches(module)` in `bound``.
        - Skips to the next iteration.
  - Updates the header to `Math.min(header, tokens[s.from].pos)`.
  - While the i is below the tokens' length and `["export", "default", "declare", "asyn…`:
    - Increments the i.
  - When `!(i >= tokens.length)`:
    - Calls `close(i + 1)`.
    - Sets the declares to whether `["function", "class"].includes(tokens[i].text) ? [tokens[i + 1]?.text` is `"*" ? i +…`.
    - Walks through each d in the declares:
      - If the d is below the tokens' length, saves `tokens[d].text` in the helpers.
- Sets the first block at or after to `(from: number) => { let lo = 0; let hi = blocks.length; while (lo < hi) { const mid…`.
- Sets the enclosing statement to `(b: { from: number; to: number }) => { if (!statements.length) return undefined; le…`.
- Sets the inner cache to whether `new Map<object, number>()`.
- Sets the inner to `(r: { from: number; to: number }) => { let end = innerCache.get(r); if (end !== und…`.
- Calls `fileCitationSpans(file, text, specDir, { tokens, blocks })`.
- Sets the span range to `(from: number, to: number): [number, number] => [tokens[from].pos, to < tokens.leng…`.
- Calls `citationsInSpan(citationSpans, 0, header)`.
- Sets the range citations to whether `new Map<object, Citation[]>()`.
- Sets the citations for to `(r: { from: number; to: number }) => { let citations = rangeCitations.get(r); if (!…`.
- Sets the dynamic module to `(i: number) => { if (!["import", "require"].includes(tokens[i].text) || tokens[i + …`.
- Sets the collect span to whether `(from: number, to: number, named: Set<string>, onHelper: (helper: { from: number; t…`.
- Sets the helper summary to whether `new Map<object, Set<string>>()`.
- Sets the summarize helper to `(h: { from: number; to: number }): Set<string> => { const cached = helperSummary.ge…`.
- Sets the imported to `[...bound.values()]`.
- Sets the generated to `imported.includes("gen") && !imported.includes("outside") && !tokens.some((_, i) =>…`.
- Sets the active blocks to an empty list.
- Sets the citations to whether `new Set<Citation>()`.
- Calls `blocks.flatMap((b) => { let writeIdx = 0; for (let k = 0; k < activeBlocks.length; k++)…`.
- Returns `{ generated, tests: results, citations: [...citations] }`.

*Source: [check.ts:293–456](../../../../../packages/vibestack/src/testing/check.ts#L293-L456)*

### `readTestsCached(absFile, relFile, specDir)`

*Takes `absFile` (`string`), `relFile` (`string`), and `specDir` (`string`); returns `{ result: ReadTestsResult; lines: number; }`.*

- Calls `fileStampText(absFile)`.
- Sets the key to ``${absFile}\0${specDir}``.
- When the st is present:
  - Looks up the key in the read tests cache.
  - Returns the hit if the hit exists and the hit's stamp is the st.
- Calls `readFileWithDigest(absFile)`.
- Calls `readTests(text, relFile, specDir)` (The tests of one file, each as its line, whether it reaches only generated code and whether a citation covers it; `generated` when the file imports nothing but gen/ and test libraries. A test is a call of `it` or `test` and what it calls in the same file; it is covered by a citation in it, on the `describe` or layer around it, or in the file's header. Nothing, if the file cannot be read as tokens.).
- Sets the lines to `text.split("\n").length`.
- When the st is present:
  - If the read tests cache's size is at least `2_048`, removes `readTestsCache.keys().next().value!` from the read tests cache.
  - Saves the key in the read tests cache.
- Returns `result` and `lines`.

*Source: [check.ts:462–477](../../../../../packages/vibestack/src/testing/check.ts#L462-L477)*

### `typeScriptTestCitations(absFile, relFile, specDir)`

*Takes `absFile` (`string`), `relFile` (`string`), and `specDir` (`string`); returns `readonly Citation[]`.*

Returns `readTestsCached(absFile, relFile, specDir).result?.citations ?? []`.

*Source: [check.ts:479–481](../../../../../packages/vibestack/src/testing/check.ts#L479-L481)*

### `driverImportsCached(root, driverFiles)`

*Takes `root` (`string`) and `driverFiles` (`readonly string[]`); returns `string[]`.*

- Returns an empty list if the driver files' length is missing.
- Calls `JSON.stringify([tsconfigChain(root), fileDigestIfExists(path.join(root, "package.json")…`.
- Sets the uncached to an empty list.
- Sets the results to whether `new Map<string, string[]>()`.
- Sets the stamps to whether `new Map<string, string>()`.
- Walks through each file in the driver files:
  - Calls `path.join(root, file)`.
  - Calls `fileStampText(abs)`.
  - Sets the key to ``${abs}\0${cfgSig}``.
  - Sets the hit to `driverImportsCache.get(key)` when the st is present, otherwise nothing (`undefined`).
  - When the hit exists and the hit's stamp is the st:
    - Saves the file in the results.
  - Otherwise:
    - If the st is present, saves the file in the stamps.
    - Appends `[file, readFileWithDigest(abs).text]` to the uncached.
- When `uncached.length`:
  - Calls `driverImports(root, uncached)` (Each place a `test/drivers/` module of the package `root` imports or re-exports `gen/` as a value, as `file:line: module`.).
  - Sets the by file to whether `new Map<string, string[]>()`.
  - For each `[file]` in `uncached`:
    - Saves the file in the by file.
  - Walks through each item in the found:
    - Calls `item.indexOf(":")`.
    - Sets the file to `item.slice(0, colon)` when the colon is at least 0, otherwise "".
    - Appends the item to `byFile.get(file)`.
  - For each `[file, problems]` in `byFile`:
    - Saves the file in the results.
    - Looks up the file in the stamps.
    - When the st is present:
      - If the driver imports cache's size is at least `1_024`, removes `driverImportsCache.keys().next().value!` from the driver imports cache.
      - Updates `Stores ``${path.join(root, file)}\0${cfgSig}`` → `{ stamp: st, problems }` in `driverImportsCache``.
- Delegates to `driverFiles.flatMap((file) => results.get(file) ?? [])`.

*Source: [check.ts:483–520](../../../../../packages/vibestack/src/testing/check.ts#L483-L520)*

### `testRules(checking, dir, specs, codeFiles, specDir)`

The rules a package's tests are held to (AGENTS.md, "Tests"): each reaches past generated code, which the spec proves, and cites what it serves. Beside them, notes: test files to consolidate, and specs of this package that its src/ may shell but that no test or driver checks.

*Takes `checking` (`string`), `dir` (`string`), `specs` (`Spec[]`), `codeFiles` (`readonly string[]`), and `specDir` (`string`); returns `Reported<"tests">[]`.*

- Calls `codeFiles.filter((file) => isTestFile(file) && /\.(?:[cm]?[jt]sx?|vibex?)$/.test(file))`.
- Calls `path.join(checking, dir)`.
- Sets the generated only to an empty list.
- Sets the uncited to an empty list.
- Sets the empty to an empty list.
- Sets the checked to whether `new Set<string>()`.
- Sets the said to an empty list.
- Walks through each file in the test files:
  - Calls `readTestsCached(path.join(root, file), file, specDir)`.
  - For each `{ spec }` in `read?.citations ?? []`:
    - Adds the spec to the checked.
  - If `read?.generated`, appends ``${dir}${file}: imports nothing but gen/ and test libraries`` to the generated only.
  - Walks through each t in `read?.tests ?? []`:
    - If `t.generatedOnly` and `!read!.generated`, appends ``${dir}${file}:${t.line}`` to the generated only.
    - If `t.empty`, appends ``${dir}${file}:${t.line}`` to the empty.
    - If its cited is missing, appends ``${dir}${file}:${t.line}`` to the uncited.
  - If the lines is at least `15_000`, appends `[true, "tests", `note: ${dir}${file} has ${lines} lines; at…` to the said.
- If `generatedOnly.length`, appends `[false, "tests", `${generatedOnly.length} tests touch only …` to the said.
- If `empty.length`, appends `[false, "tests", `${empty.length} tests have no body: exerc…` to the said.
- If `uncited.length`, appends `[false, "tests", `${uncited.length} tests cite no story or …` to the said.
- Calls `codeFiles.filter((file) => SUBDIR_VITEST_CONFIG_NAMES.includes(path.posix.basename(file…`.
- Sets the groups to whether `new Map<string, string[]>()`.
- Walks through each f in the test files:
  - Sets the key to ``${runners.find((prefix) => f.startsWith(prefix)) ?? ""} ${/\.browser\.(?:spec|test…`.
  - Saves the key in the groups.
- Walks through each group in `groups.values()`:
  - If its length exceeds 1, appends `[true, "tests", `note: ${group.join(", ")} run in one runne…` to the said.
- When `fs.existsSync(path.join(root, "src"))`:
  - Calls `packageScripts(root)`.
  - Calls `specBelongsTo(checking, dir, specDir)`.
  - Calls `specs.filter((s) => s.stories.length && !isStd(s.file) && !isKind(s) && belongs(s.file)…`.
  - If `unchecked.length`, appends `[true, "tests", `note: no test or driver checks ${unchecked…` to the said.
- Returns the said.

*Source: [check.ts:527–567](../../../../../packages/vibestack/src/testing/check.ts#L527-L567)*

### `driverImports(root, entries)`

Each place a `test/drivers/` module of the package `root` imports or re-exports `gen/` as a value, as `file:line: module`.

*Takes `root` (`string`) and `entries` (`readonly (readonly [string, string])[]`); returns `string[]`.*

- Returns an empty list if the entries' length is missing.
- Calls `tsApi()`.
- Calls `ts.findConfigFile(root, ts.sys.fileExists)`.
- Sets the options to `{ module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNex…`.
- Calls `ts.createModuleResolutionCache(root, (file) => file, options)`.
- Delegates to `entries.flatMap(([file, text]) => { const source = ts.createSourceFile(path.resolve(roo…`.

*Source: [check.ts:570–623](../../../../../packages/vibestack/src/testing/check.ts#L570-L623)*

### `readCargoPkgNameFromDir(dir)`

*Takes `dir` (`string`); returns `string | undefined`.*

Delegates to `readCargoPackageName(path.join(dir, "Cargo.toml"))`.

*Source: [check.ts:661](../../../../../packages/vibestack/src/testing/check.ts#L661)*

### `stripLineCommentsByExt(lines, ext)`

*Takes `lines` (`readonly string[]`) and `ext` (`string`); returns `string[]`.*

- If the ext is ".java" or the ext is ".kt", delegates to `jvmSource(lines.join("\n")).code.split("\n")`.
- If the ext is ".rs", delegates to `rustCodeLines(lines.join("\n"))`.
- Returns `scanPythonLines(lines).code` if the ext is ".py".
- Sets the out to an empty list.
- Sets the in block to false.
- Walks through each raw in the lines:
  - Sets the cur to the raw.
  - When the in block exists:
    - Calls `cur.indexOf("*/")`.
    - When the end is below 0:
      - Appends "" to the out.
      - Skips to the next iteration.
    - Updates the cur to `cur.slice(end + 2)`.
    - Updates the in block to false.
  - Updates the cur to `cur.replace(/\/\*[\s\S]*?\*\//g, " ")`.
  - Calls `cur.indexOf("/*")`.
  - When the open is at least 0:
    - Updates the cur to `cur.slice(0, open)`.
    - Updates the in block to true.
  - Calls `cur.indexOf("//")`.
  - If the slash is at least 0, updates the cur to `cur.slice(0, slash)`.
  - Appends the cur to the out.
- Returns the out.

*Source: [check.ts:663–688](../../../../../packages/vibestack/src/testing/check.ts#L663-L688)*

### `parsePolyglotTestFunctions(lines, ext, code)`

*Takes `lines` (`readonly string[]`), `ext` (`string`), and `code` (`readonly string[]`); returns `PolyglotTestFn[]`.*

- Sets the fns to an empty list.
- When the ext is ".rs":
  - Walks through each span in `scanRustTestFns(lines, code)`:
    - Appends `{ ...span, line: span.startLine }` to the fns.
  - Returns the fns.
- If the ext is ".py", delegates to `scanPythonTestDefs(lines, code).map((s) => ({ ...s, line: s.startLine }))`.
- When the ext is ".sol":
  - For let i = 0; i < lines.length; i += 1:
    - Calls `/^\s*function\s+((?:test|invariant)[A-Za-z0-9_]*)\s*\(/.exec(lines[i]!)`.
    - If the m exists, appends `{ name: m[1]!, line: i + 1, endLine: findCodeBraceBlockEnd(…` to the fns.
  - Returns the fns.
- When the ext is ".kt" or the ext is ".java":
  - Finds the entry in `code.map((line) => /^\s*package\s+([\w.]+)/.exec(line)?.[1])` `Boolean`.
  - Sets the disabled to false.
  - Sets the test to false.
  - Sets the owner to nothing (`undefined`).
  - For each `[i, raw]` in `code.entries()`:
    - Calls `raw.trim()`.
    - When the line exists:
      - Calls `line.replace(/^(?:@[\w.]+(?:\([^)]*\))?\s*)+/, (annotations) => { test ||= /@(?:[\w.]+\…`.
      - When the declaration exists:
        - Calls `/^(?:(?:public|internal|open|final|abstract)\s+)*class\s+(\w+)/.exec(declaration)`.
        - When the cls exists and the owner is missing or the i is at least the owner's end:
          - Updates the owner to `{ name: pkg ? pkg + "." + cls[1] : cls[1]!, end: findCodeBr…`.
        - Otherwise:
          - When the owner exists and the i is below the owner's end and the test exists:
            - Calls `/^(?:(?:public|internal|override|suspend|final)\s+)*(?:fun|void)\s+([A-Za-z_]\w*|`[^`]+…`.
            - When the function exists:
              - Calls `fn[1]!.replaceAll("`", "")`.
              - Sets the end line to `i + 1` when `/\)\s*=/.test(declaration)`, otherwise `findCodeBraceBlockEnd(code, i, ext)`.
              - Appends `{ name: owner.name + "." + name, line: i + 1, endLine, inac…` to the fns.
        - Updates the test to `disabled = false`.
  - Returns the fns.
- When the ext is ".swift":
  - Sets the annotated re to `/^(?:(?:public|internal|private|override|async)\s+)*func\s+([A-Za-z_][A-Za-z0-9_]*)…`.
  - Sets the unannotated re to `/^(?:(?:public|internal|private|override|async)\s+)*func\s+(test[A-Za-z0-9_]*)\s*\(/`.
  - Sets the saw test attribute to false.
  - For let i = 0; i < lines.length; i += 1:
    - Calls `lines[i]!.trim()`.
    - When `/^@Test\b/.test(trimmed)`:
      - Updates the saw test attribute to true.
      - Skips to the next iteration.
    - Sets the m to `annotatedRe.exec(trimmed)` when the saw test attribute exists, otherwise `unannotatedRe?.exec(trimmed)`.
    - When the m exists:
      - Appends `{ name: m[1]!, line: i + 1, endLine: findCodeBraceBlockEnd(…` to the fns.
      - Updates the saw test attribute to false.
    - Otherwise:
      - If the trimmed exists and the trimmed does not start with "@" and the trimmed does not start with "//", updates the saw test attribute to false.
- Returns the fns.

*Source: [check.ts:690–752](../../../../../packages/vibestack/src/testing/check.ts#L690-L752)*

### `rustInlineModules(code)`

*Takes `code` (`readonly string[]`); returns `{ start: number; body: number; end: number; }[]`.*

- Sets the modules to an empty list.
- For let i = 0; i < code.length; i++:
  - When `/^\s*#\s*\[\s*cfg\s*\(\s*test\s*\)\s*\]/.test(code[i]!)`:
    - Sets the j to the i.
    - While the j is below the code's length and `/^\s*(?:#\s*\[[^\]]*\]\s*)?$/.test(code[…`:
      - Increments the j.
    - When `!(j >= code.length || !/^(?:\s*#\s*\[[^\]]*\])*\s*(?:pub(?:\([^)]*\))?\s+)?mod\s+\w+\s*(?:\{|$)/.test(code[j]!))`:
      - Calls `findCodeBraceBlockEnd(code, j, ".rs")`.
      - Appends `{ start: i + 1, body: j + 2, end }` to the modules.
      - Updates the i to `end - 1`.
- Returns the modules.

*Source: [check.ts:754–766](../../../../../packages/vibestack/src/testing/check.ts#L754-L766)*

### `classifyPolyglotImports(codeLines, ext, genCrateName, appCrateNames)`

*Takes `codeLines` (`readonly string[]`), `ext` (`string`), `genCrateName` (`string | undefined`), and `appCrateNames` (`ReadonlySet<string>`); returns `{ hasGen: boolean; hasOutside: boolean; }`.*

- Sets the has gen to false.
- Sets the has outside to false.
- Sets the is gen crate to `(crate: string) => crate === "gen" || crate === genCrateName || crate.endsWith("_ge…`.
- When the ext is ".rs":
  - Calls `codeLines.join("\n")`.
  - Walks through each m in `joined.matchAll(/\b(?:use|extern\s+crate)\s+(?:::\s*)?([A-Z…`:
    - Sets the crate to `m[1]`.
    - When `isGenCrate(crate)`:
      - Updates the has gen to true.
    - Otherwise:
      - When the app crate names already contains the crate or the crate is "crate" or the crate is "super" or the crate is "self":
        - Updates the has outside to true.
      - Otherwise:
        - If the rust std and test crates (`RUST_STD_AND_TEST_CRATES`) does not contain the crate, updates the has outside to true.
  - Walks through each m in `joined.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\s*::/g)`:
    - Sets the crate to `m[1]`.
    - When `isGenCrate(crate)`:
      - Updates the has gen to true.
    - Otherwise:
      - If the app crate names already contains the crate, updates the has outside to true.
  - Returns `hasGen` and `hasOutside`.
- When the ext is ".py":
  - For each `{ module }` in `pythonImports(codeLines)`:
    - Sets the top to `module.split(".")[0]`.
    - When the top is "gen":
      - Updates the has gen to true.
    - Otherwise:
      - If the python std and test mods (`PYTHON_STD_AND_TEST_MODS`) does not contain the top, updates the has outside to true.
  - Returns `hasGen` and `hasOutside`.
- When the ext is ".sol":
  - Walks through each line in the code lines:
    - Calls `/^\s*import\s+(?:[^"']*\s+from\s+)?["']([^"']+)["']/.exec(line)`.
    - When the m exists:
      - Sets the spec to `m[1]`.
      - When `/(?:^|\/)gen\//.test(spec)`:
        - Updates the has gen to true.
      - Otherwise:
        - When `/^(?:forge-std|ds-test|@?openzeppelin|solmate|solady)\//.test(spec)`:
          - Skips to the next iteration.
        - Otherwise:
          - Updates the has outside to true.
  - Returns `hasGen` and `hasOutside`.
- When the ext is ".swift":
  - Walks through each line in the code lines:
    - Calls `/^\s*(?:@testable\s+)?import\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(line)`.
    - When the m exists:
      - Sets the mod to `m[1]`.
      - When the mod is "Gen" or the mod ends with "Gen":
        - Updates the has gen to true.
      - Otherwise:
        - If the swift std and test mods (`SWIFT_STD_AND_TEST_MODS`) does not contain the mod, updates the has outside to true.
  - Returns `hasGen` and `hasOutside`.
- When the ext is ".kt":
  - Walks through each line in the code lines:
    - Calls `/^\s*import\s+([A-Za-z_][A-Za-z0-9_.*]*)/.exec(line)`.
    - When the m exists:
      - Sets the package to `m[1]`.
      - When the package starts with "gen." or `pkg.includes(".gen.")`:
        - Updates the has gen to true.
      - Otherwise:
        - When `/^(?:org\.junit\.|kotlin\.|kotlinx\.|java\.|javax\.|io\.mockk\.|com\.google\.common\.truth\.)/.test(pkg)`:
          - Skips to the next iteration.
        - Otherwise:
          - Updates the has outside to true.
- Returns `hasGen` and `hasOutside`.

*Source: [check.ts:768–839](../../../../../packages/vibestack/src/testing/check.ts#L768-L839)*

### `isSkippableLeadingLine(trimmed, ext)`

*Takes `trimmed` (`string`) and `ext` (`string`); returns `boolean`.*

Returns true if the trimmed is missing, if the ext is ".kt" or the ext is ".java" and the trimmed starts with "@", delegates to `/^(?:@[\w.]+(?:\([^)]*\))?\s*)+$/.test(trimmed)`, returns whether the trimmed starts with "#" or the trimmed starts with "@" if the ext is ".py", and returns whether the trimmed starts with "//" or the trimmed starts with "/*" or the trimmed starts with "*" or `/^#\s*…` when the ext is ".rs", otherwise returns whether the trimmed starts with "//" or the trimmed starts with "/*" or the trimmed starts with "*" or `trimme…`.

*Source: [check.ts:841–847](../../../../../packages/vibestack/src/testing/check.ts#L841-L847)*

### `readPolyglotSourceLines(ownerRoot, file)`

*Takes `ownerRoot` (`string`) and `file` (`string`); returns `{ ext: string; rawLines: string[]; codeLines: string[]; }`.*

Calls `path.extname(file).toLowerCase()`, calls `readFileWithDigest(path.join(ownerRoot, file)).text.split(/\r?\n/)`, and returns `{ ext, rawLines, codeLines: stripLineCommentsByExt(rawLines, ext) }`.

*Source: [check.ts:849–853](../../../../../packages/vibestack/src/testing/check.ts#L849-L853)*

### `configuredPolyglotDrivers(ownerRoot, owner, members?)`

*Takes `ownerRoot` (`string`), `owner` (`ResolvedOwnerConfig`), and optional `members` (`readonly string[]`); returns `ReadonlySet<string>`.*

- Sets the files to whether `new Set<string>()`.
- For each `{ command, cwd }` in `Object.values(owner.drivers)`:
  - Calls `parseCargoRunCommand(command)`.
  - When the cargo exists:
    - Finds the position in the cargo's build arguments where the argument is "-p" or the argument is "--package".
    - Sets the name to nothing (`undefined`) when the package is below 0, otherwise `cargo.buildArgs[pkg + 1]?.replaceAll("-", "_")`.
    - Calls `path.posix.join(cwd, cargo.manifestPath ? path.posix.dirname(cargo.manifestPath) : ".")`.
    - Walks through each directory in `["", ...members]`:
      - When `!(scope !== "." && scope !== dir && !dir.startsWith(scope + "/"))`:
        - Calls `readCargoPkgNameFromDir(path.join(ownerRoot, dir))`.
        - When the name exists and the crate is the name:
          - If the crate is `cargo.binName.replaceAll("-", "_")`, calls `files.add(path.posix.join(dir, "src/main.rs"))`.
          - Calls `files.add(path.posix.join(dir, "src/bin", cargo.binName + ".rs"))`.
          - Calls `files.add(path.posix.join(dir, "src/bin", cargo.binName, "main.rs"))`.
  - Otherwise:
    - Calls `parseCommandString(command)`.
    - When the parsed exists:
      - Finds the entry in `[parsed.command, ...parsed.args]` where the argument ends with ".py".
      - If the script exists, calls `files.add(path.posix.join(cwd, script))`.
      - Calls `parsed.args.indexOf("-m")`.
      - Sets the module to nothing (`undefined`) when the module index is below 0, otherwise `parsed.args[moduleIndex + 1]`.
      - When the module exists and `/^[\w.]+$/.test(module)`:
        - Walks through each directory in `["", "src"]`:
          - Calls `files.add(path.posix.join(cwd, dir, module.replaceAll(".", "/") + ".py"))`.
- Evicts any entries from the files where the file starts with "../" or `path.isAbsolute(file)` or `!fs.statSync(path.join(ownerRoot, file), { throwIfNoEntry: false })?.isFile()`.
- Returns the files.

*Source: [check.ts:855–891](../../../../../packages/vibestack/src/testing/check.ts#L855-L891)*

### `checkPolyglotDriverOracle(ownerRoot, driverFiles, genCrateName)`

*Takes `ownerRoot` (`string`), `driverFiles` (`readonly string[]`), and `genCrateName` (`string | undefined`); returns `string[]`.*

- Sets the problems to an empty list.
- Walks through each file in the driver files:
  - Calls `readPolyglotSourceLines(ownerRoot, file)`.
  - When the ext is ".rs":
    - Walks through each issue in `rustOracleIssues(codeLines, genCrateName)`:
      - Appends `file + ":" + issue` to the problems.
  - Otherwise:
    - When the ext is ".py":
      - For each `{ line, module }` in `pythonImports(codeLines)`:
        - If `/^gen(?:\.|$)/.test(module)` or `/^gen\.\w*_conformance$/.test(module)`, appends ``${file}:${line}: imports oracle module ${module}. Import t…` to the problems.
    - Otherwise:
      - When the ext is ".sol":
        - For let i = 0; i < codeLines.length; i += 1:
          - Sets the line to the entry for the i in codeLines.
          - Calls `/^\s*import\s+(?:[^"']*\s+from\s+)?["']([^"']+)["']/.exec(line)`.
          - If the m exists and `/(?:^|\/)gen\//.test(m[1]!)` and `!/(?:^|\/)I[A-Z]\w*\.sol$|ConformanceBase\.t\.sol$/.test(m[1]!)`, appends ``${file}:${i + 1}: imports oracle ${m[1]}`` to the problems.
      - Otherwise:
        - When the ext is ".swift" or the ext is ".kt":
          - For let i = 0; i < codeLines.length; i += 1:
            - Sets the line to the entry for the i in codeLines.
            - If `/\bgen\b.*\b(?:step|enabled|inv|initial)\b/.test(line)`, appends ``${file}:${i + 1}: references gen oracle directly`` to the problems.
- Returns the problems.

*Source: [check.ts:893–928](../../../../../packages/vibestack/src/testing/check.ts#L893-L928)*

### `collectCargoWorkspaceMembers(root, ownerRoot, dirPrefix)`

*Takes `root` (`string`), `ownerRoot` (`string`), and `dirPrefix` (`string`); returns `string[]`.*

- Sets the norm direction to `(rel: string) => rel.replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "")`.
- Sets the declared owners to whether `new Set<string>()`.
- Tries the following:
  - Walks through each owner directory in `Object.values(loadConfig(root).spec.owners)`:
    - Calls `normRel(ownerDir)`.
    - If the norm exists, adds the norm to the declared owners.
  On failure: handles it with ``.
- Delegates to `discoverCargoWorkspaceMembers(ownerRoot, { excludeDirs: declaredOwners, dirPrefix, skip…`.

*Source: [check.ts:930–940](../../../../../packages/vibestack/src/testing/check.ts#L930-L940)*

### `polyglotCacheSig(ownerRoot, specDir, codeFiles, specs, ownerCfg, workspaceMembers)`

*Takes `ownerRoot` (`string`), `specDir` (`string`), `codeFiles` (`readonly string[]`), `specs` (`readonly Spec[]`), `ownerCfg` (`ResolvedOwnerConfig`), and `workspaceMembers` (`readonly string[]`); returns `string`.*

- Calls `createHash("sha256")`.
- Calls `hash.update(JSON.stringify(["polyglot-static-v4", specDir, ownerCfg.lang, ownerCfg.driv…`.
- Walks through each file in the code files:
  - Calls `path.join(ownerRoot, file)`.
  - Calls `hash.update(`${file}\0${fileStampText(abs) ?? fileDigest(abs)}\0`)`.
- Walks through each directory in `["gen", "", ...workspaceMembers]`:
  - Calls `path.join(ownerRoot, dir, "Cargo.toml")`.
  - Calls `hash.update(dir + "\0" + (fileStampText(manifest) ?? fileDigestIfExists(manifest)) + "\…`.
- Walks through each s in the specs:
  - Calls `hash.update(JSON.stringify([ s.file, s.name, s.stories.map((t) => t.title), s.rules.map…`.
- Delegates to `hash.digest("hex")`.

*Source: [check.ts:944–973](../../../../../packages/vibestack/src/testing/check.ts#L944-L973)*

### `analyzeTestCitations(lines, code, ext, inline, citeLines, genCrateName, appCrateNames)`

*Takes `lines` (`readonly string[]`), `code` (`readonly string[]`), `ext` (`string`), `inline` (`boolean`), `citeLines` (`readonly number[]`), `genCrateName` (`string | undefined`), and `appCrateNames` (`ReadonlySet<string>`); returns `{ fns: PolyglotTestFn[]; active: Set<number>; all: Set<number>; byCitation: Map<number, string[]>; uncited: number[]; inactive: number[]; fileGenerated: boolean; generated: number…`.*

- Calls `parsePolyglotTestFunctions(lines, ext, code)`.
- Sets the modules to `rustInlineModules(code)` when the inline exists, otherwise an empty list.
- Calls `classifyPolyglotImports(code, ext, genCrateName, appCrateNames)`.
- Sets the file generated to whether the has gen exists and the has outside is missing and the inline is missing.
- Sets the is generated to nothing (`undefined`) when the has gen is missing or the file generated exists, otherwise whether the ext is `".py" ? pythonTestReach(code, PYTHON…`.
- Sets the generated to an empty list.
- Sets the active to whether `new Set<number>()`.
- Sets the by citation to whether `new Map<number, string[]>()`.
- Sets the all to whether `new Set<number>()`.
- Sets the uncited to an empty list.
- Sets the inactive to an empty list.
- Sets the leading to `(line: number) => { while (line > 1 && isSkippableLeadingLine(lines[line - 2]!.trim…`.
- Sets the header end to `(at: number) => { while (at <= lines.length && isSkippableLeadingLine(lines[at - 1]…`.
- Sets the file header to whether the inline is missing and `fns.length ? Math.min(headerEnd(1), leading(fns[0]!.attrLine ?? fns[0]!.…`.
- Walks through each mod in the modules:
  - Calls `leading(mod.start)`.
  - Walks through each ln in the cite lines:
    - If the ln is at least the start and the ln is at most the mod's end, adds the ln to the all.
- Walks through each function in the fns:
  - Calls `leading(fn.attrLine ?? fn.line)`.
  - Finds the entry in the modules where its body is at most the function's line and its end is at least the function's line.
  - Sets the first to `mod && fns.find((f) => f.line >= mod.body)`.
  - Sets the mod head to whether the first exists and `mod ? Math.min(headerEnd(mod.body), leading(first.attrLine ?? first.line))…`.
  - Sets the mod start to `leading(mod.start)` when the mod exists, otherwise 0.
  - Calls `citeLines.filter((ln) => ln < fileHeader || (ln >= modStart && ln < modHead) || (ln >= …`.
  - Walks through each ln in the bound:
    - Adds the ln to the all.
  - When `fn.inactive`:
    - Appends its line to the inactive.
    - Skips to the next iteration.
  - If the bound's length is missing, appends its line to the uncited.
  - When `!(fileGenerated)`:
    - When `isGenerated?.(fn.line, fn.endLine)`:
      - Appends its line to the generated.
      - Skips to the next iteration.
    - Walks through each ln in the bound:
      - Adds the ln to the active.
      - Looks up the ln in the by citation.
      - When the list exists:
        - Appends the function's name to the list.
      - Otherwise:
        - Saves the ln in the by citation.
- Returns `fns`, `active`, `all`, `byCitation`, `uncited`, `inactive`, `fileGenerated`, and `generated`.

*Source: [check.ts:975–1037](../../../../../packages/vibestack/src/testing/check.ts#L975-L1037)*

### `polyglotBindings(absFile, relFile, specDir)`

*Takes `absFile` (`string`), `relFile` (`string`), and `specDir` (`string`); returns `{ fns: PolyglotTestFn[]; active: Set<number>; all: Set<number>; byCitation: Map<number, string[]>; uncited: number[]; inactive: number[]; fileGenerated: boolean; generated: number…`.*

- Calls `cachedFileCitations(relFile, absFile, specDir).map((row) => Number(row.at.slice(row.at.…`.
- Calls `readPolyglotSourceLines(path.dirname(absFile), path.basename(absFile))`.
- Sets the generated to nothing (`undefined`).
- Sets the app crates to whether `new Set<string>()`.
- When the ext is ".rs":
  - For let dir = path.dirname(absFil…; dir !== path.dirname(dir); dir = path.dirname(dir):
    - Calls `readCargoPkgNameFromDir(dir)`.
    - If the name exists, adds the name to the app crates.
    - Updates `generated ??= readCargoPkgNameFromDir(path.join(dir, "gen"))`.
    - If `fs.existsSync(path.join(dir, specDir))` or `fs.existsSync(path.join(dir, ".git"))`, exits the loop.
- Delegates to `analyzeTestCitations(rawLines, codeLines, ext, ext === ".rs" && !isPolyglotTestFile(rel…`.

*Source: [check.ts:1039–1053](../../../../../packages/vibestack/src/testing/check.ts#L1039-L1053)*

### `polyglotTestNames(absFile, specDir)`

*Takes `absFile` (`string`) and `specDir` (`string`); returns `ReadonlyMap<number, readonly string[]>`.*

Returns `polyglotBindings(absFile, absFile, specDir).byCitation`.

*Source: [check.ts:1055–1057](../../../../../packages/vibestack/src/testing/check.ts#L1055-L1057)*

### `polyglotTestCitationLines(absFile, relFile, specDir)`

*Takes `absFile` (`string`), `relFile` (`string`), and `specDir` (`string`); returns `ReadonlySet<number>`.*

Returns `new Set()` when `POLYGLOT_DRIVER_FILE_RE.test(relFile)`, otherwise returns `polyglotBindings(absFile, relFile, specDir).active`.

*Source: [check.ts:1059–1062](../../../../../packages/vibestack/src/testing/check.ts#L1059-L1062)*

### `rustInlineCitationLines(absFile, relFile, specDir)`

*Takes `absFile` (`string`), `relFile` (`string`), and `specDir` (`string`); returns `ReadonlySet<number>`.*

Returns `polyglotBindings(absFile, relFile, specDir).all`.

*Source: [check.ts:1064–1066](../../../../../packages/vibestack/src/testing/check.ts#L1064-L1066)*

### `isPolyglotTestFile(file)`

*Takes `file` (`string`); returns `boolean`.*

Returns false if `!POLYGLOT_EXT_RE.test(file)`, then returns false when `POLYGLOT_DRIVER_FILE_RE.test(file)` or `SOLIDITY_GEN_BASE_RE.test(file)`, otherwise returns whether `isTestFile(file)` or `/(?:^|\/)(?:test_[^/]+|[^/]+_test)\.py$/.test(file)` or `/^tests?\/.*\.…`.

*Source: [check.ts:1068–1072](../../../../../packages/vibestack/src/testing/check.ts#L1068-L1072)*

### `checkPolyglotTestFiles(root, dir, specs, ownerCfg)`

Enforce all Vibestack static test rules across polyglot owners (`.rs`, `.py`, `.sol`, `.swift`, `.kt`): dangling citations, test-function citations, reach-past-`gen/`, driver oracle isolation, and unchecked-story notes.

*Takes `root` (`string`), `dir` (`string`), `specs` (`readonly Spec[]`), and `ownerCfg` (`ResolvedOwnerConfig`); returns `PolyglotTestCheckResult`.*

- Sets the directory prefix to "" when the directory is missing or the directory is ".", otherwise `dir.endsWith("/") ? dir : `${dir}/``.
- Sets the owner root to `path.join(root, dirPrefix)` when the directory prefix exists, otherwise the root.
- Sets the problems to an empty list.
- Sets the notes to an empty list.
- Returns `{ problems, notes, citations: [] }` if `!fs.existsSync(ownerRoot)`.
- Sets the spec directory to `loadConfig(root).spec.dir`.
- Calls `collectCargoWorkspaceMembers(root, ownerRoot, dirPrefix)`.
- Sets the code file set to `new Set(packageCode(ownerRoot))`.
- Walks through each member direction in the workspace members:
  - Walks through each file in `packageCode(path.join(ownerRoot, memberRel))`:
    - Adds ``${memberRel}/${file}`` to the code file set.
- Calls `[...codeFileSet] .sort() .filter((file) => !/(?:^|\/)venv\//.test(file) && !(ownerCfg.l…`.
- Sets the cache key to ``${path.resolve(ownerRoot)}\0${dirPrefix}\0${specDir}``.
- Calls `polyglotCacheSig(ownerRoot, specDir, codeFiles, specs, ownerCfg, workspaceMembers)`.
- Looks up the cache key in the polyglot test check cache.
- Returns the cached's result if the cached exists and the cached's sig is the sig.
- Calls `codeFiles.flatMap((file) => cachedFileCitations(dirPrefix + file, path.join(ownerRoot, …`.
- Calls `missingCitations([...specs], dirCitations)`.
- If `dangling.length`, appends `[false, "tests", `${dangling.length} citations name no stor…` to the problems.
- Calls `readCargoPkgNameFromDir(path.join(ownerRoot, "gen"))`.
- Sets the app crate names to whether `new Set<string>()`.
- Calls `readCargoPkgNameFromDir(ownerRoot)`.
- If the root app crate exists, adds the root app crate to the app crate names.
- Walks through each member direction in the workspace members:
  - Calls `readCargoPkgNameFromDir(path.join(ownerRoot, memberRel))`.
  - If the member crate exists, adds the member crate to the app crate names.
- Calls `configuredPolyglotDrivers(ownerRoot, ownerCfg, workspaceMembers)`.
- Calls `codeFiles.filter((file) => POLYGLOT_DRIVER_FILE_RE.test(file) || configured.has(file))`.
- Calls `driverFiles.filter((file) => /\.(?:[cm]?[jt]sx?|vibex?)$/.test(file))`.
- Calls `driverFiles.filter((file) => POLYGLOT_EXT_RE.test(file))`.
- Sets the oracle issues to `[ ...driverImportsCached(ownerRoot, tsDrivers).map((p) => dirPrefix + p), ...checkP…`.
- If `oracleIssues.length`, appends `[ false, "tests", "a driver imports gen/ oracle logic direc…` to the problems.
- Sets the citation lines by file to whether `new Map<string, number[]>()`.
- Walks through each row in the directory citations:
  - Calls `row.at.lastIndexOf(":")`.
  - When `!(colon <= 0)`:
    - Calls `row.at.slice(0, colon)`.
    - Calls `Number.parseInt(row.at.slice(colon + 1), 10)`.
    - When the line number is a valid number:
      - Sets the list to `citationLinesByFile.get(f) ?? []`.
      - Appends the line number to the list.
      - Saves the f in the citation lines by file.
- Sets the generated only to an empty list.
- Sets the uncited to an empty list.
- Sets the inactive to an empty list.
- Sets the checked lines to whether `new Set<string>()`.
- Walks through each file in the code files:
  - Sets the inline to `!isPolyglotTestFile(file)`.
  - When `!(inline && (!file.endsWith(".rs") || POLYGLOT_DRIVER_FILE_RE.test(file)))`:
    - Calls `readPolyglotSourceLines(ownerRoot, file)`.
    - When `!(inline && !rawLines.some((line) => line.includes("test")))`:
      - Sets the label to `dirPrefix + file`.
      - Sets the cite lines to `citationLinesByFile.get(label) ?? []`.
      - Calls `analyzeTestCitations(rawLines, codeLines, ext, inline, citeLines, genCrateName, appCrat…`.
      - When `!(inline && !result.fns.length)`:
        - If `result.fileGenerated`, appends label + ": imports nothing but gen/ and test libraries to the generated only.
        - Walks through each line in the result's generated:
          - Appends `label + ":" + line` to the generated only.
        - If the result's fns length is missing and the cite lines' length is missing, appends label + ":1 to the uncited.
        - Walks through each line in the result's uncited:
          - Appends `label + ":" + line` to the uncited.
        - Walks through each line in the result's inactive:
          - Appends `label + ":" + line` to the inactive.
        - Walks through each line in the result's active:
          - Adds `label + ":" + line` to the checked lines.
- If `inactive.length`, appends `[false, "tests", inactive.length + " skipped or empty tests…` to the problems.
- If `generatedOnly.length`, appends `[ false, "tests", `${generatedOnly.length} tests touch only…` to the problems.
- If `uncited.length`, appends `[ false, "tests", `${uncited.length} tests cite no story or…` to the problems.
- Sets the has impl directory to `["src", "Sources", "app/src/main"].some((d) => fs.existsSync(path.join(ownerRoot, d…`.
- When the has impl directory exists:
  - Sets the checked to `new Set(dirCitations.filter((c) => checkedLines.has(c.at)).map((c) => c.spec))`.
  - Calls `specBelongsTo(root, dirPrefix, specDir)`.
  - Calls `specs.filter((s) => s.stories.length > 0 && !isStd(s.file) && !isKind(s) && belongs(s.f…`.
  - If `unchecked.length`, appends `[ true, "tests", `note: no test or driver checks ${unchecke…` to the notes.
- Sets the result to `{ problems, notes, citations: dirCitations }`.
- If the polyglot test check cache's size is at least 512, removes `polyglotTestCheckCache.keys().next().value!` from the polyglot test check cache.
- Saves the cache key in the polyglot test check cache.
- Returns the result.

*Source: [check.ts:1078–1219](../../../../../packages/vibestack/src/testing/check.ts#L1078-L1219)*
