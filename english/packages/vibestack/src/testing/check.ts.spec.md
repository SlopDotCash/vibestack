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

Sets `VITEST_CONFIG` to ``import { project } from "vibestack/testing/vitest";\n\nexport default project({ ro…`.

*Source: [check.ts:20](../../../../../packages/vibestack/src/testing/check.ts#L20)*

### `forwardedVitest(root, runsVitest)`

*Takes `root` (`string`) and `runsVitest` (`(dir: string) => boolean`); returns `string | undefined`.*

- Calls `packageScripts(root)` (as `scripts`).
- Sets `name` to `/^pnpm --filter (@[\w.-]+\/[\w.-]+) test$/.exec(scripts.test ?? "")?.[1]`.
- Returns `undefined` if `name` is missing or false or `scripts.pretest` or `scripts.posttest` or `packageManager(root).name` is not "pnpm" or `!fs.existsSync(path.join(root, "pnpm-workspace.yaml…`.
- Calls `workspaceMemberDirs(root).filter((dir) => manifest(path.join(root, dir)).name === name)` (as `matches`).
- Returns `undefined` if `matches.length` is not `1` or `!runsVitest(matches[0] + "/")`.
- Calls `path.join(root, matches[0])` (as `child`).
- Calls `packageManager(child)` (as `manager`).
- Returns `undefined` if `manager.name` is not "pnpm" or `manager.lock` is missing or false or `manager.lock` is not `packageManager(root).lock`.
- Calls `packageScripts(child)` (as `app`).
- Returns `app.test === "vitest run" && !app.pretest && !app.posttest ? matches[0] : undefined`.

*Source: [check.ts:30–42](../../../../../packages/vibestack/src/testing/check.ts#L30-L42)*

### `resolveTsconfigExtends(fromFile, specifier)`

*Takes `fromFile` (`string`) and `specifier` (`string`); returns `string | undefined`.*

- Returns `undefined` if `specifier.includes("${configDir}")`.
- Sets `pickFile` to `(candidate: string) => fs.statSync(candidate, { throwIfNoEntry: false })?.isFile() …`.
- **If** `specifier` starts with `"."` or `path.isAbsolute(specifier)`:
  - Calls `path.resolve(path.dirname(fromFile), specifier)` (as `base`).
  - Returns `pickFile(base) ?? pickFile(`${base}.json`) ?? pickFile(path.join(base, "tsconfig.json"))`.
- Calls `createRequire(fromFile)` (as `req`).
- **For each `candidate` in `[specifier, `${specifier}.json`, `${specifier}/tsconfig.jso…`:**
  - **Tries the following:**
    - Calls `req.resolve(candidate)` (as `resolved`).
    - Returns `resolved` if `pickFile(resolved)`.
    **On failure:** handles it with ``.
- Returns `undefined`.

*Source: [check.ts:44–59](../../../../../packages/vibestack/src/testing/check.ts#L44-L59)*

### `tsconfigChain(root)`

*Takes `root` (`string`); returns `[string, string][]`.*

- Sets `cfg` to `undefined`.
- **For let at = path.resolve(root); ; at = path.dirname(at):**
  - Calls `path.join(at, "tsconfig.json")` (as `candidate`).
  - **If** `fs.existsSync(candidate)`:
    - Updates `cfg = candidate`.
    - Exits the loop.
  - If `at` is `path.dirname(at)`, exits the loop.
- Returns `[]` if `cfg` is missing or false.
- Sets `fastFiles` to `[]`.
- Sets `visited` to `new Set<string>()`.
- Sets `walk` to `(file: string): boolean => { const resolved = path.resolve(file); if (visited.has(r…`.
- If `walk(cfg)`, returns the result of `fastFiles.map((file) => [file, fileDigestIfExists(file)])`.
- Calls `tsApi()` (as `ts`).
- Sets `seen` to `new Set<string>([path.resolve(cfg)])`.
- Calls `ts.getParsedCommandLineOfConfigFile(cfg, {}, { ...ts.sys, readDirectory: () => [], read…`.
- Returns the result of `[...seen].sort().map((file) => [file, fileDigestIfExists(file)])`.

*Source: [check.ts:61–100](../../../../../packages/vibestack/src/testing/check.ts#L61-L100)*

### `isVitestScript(script)`

*Takes `script` (`string`); returns `boolean`.*

Returns `/^(?:[A-Za-z_]\w*=\S+\s+)*(?:(?:pnpm\s+exec|npx|pnpx)\s+)?(?:(?:[^\s;&|]*\/)?vitest)(?:\s…`.

*Source: [check.ts:102–105](../../../../../packages/vibestack/src/testing/check.ts#L102-L105)*

### `specBelongsTo(checking, dir, specDir)`

*Takes `checking` (`string`), `dir` (`string`), and `specDir` (`string`); returns `(file: string) => boolean`.*

- Sets `areaPattern` to `new RegExp(`^${escapeRegex(specDir)}/[^/]*/`)`.
- Sets `owned` to `new Map<string, boolean>()`.
- Calls `dir.slice(0, -1)` (as `target`).
- Sets `area` to `file.match(areaPattern)?.[0] ?? ""`.
- If `owned` does not contain `area`, saves `area` in `owned`.
- Returns the result of `owned.get(area)`.

*Source: [check.ts:107–116](../../../../../packages/vibestack/src/testing/check.ts#L107-L116)*

### `staticAnalysisKey(checking, dir, root, specs, codeFiles, scripts)`

*Takes `checking` (`string`), `dir` (`string`), `root` (`string`), `specs` (`Spec[]`), `codeFiles` (`readonly string[]`), and `scripts` (`Record<string, string>`); returns `string`.*

- Sets `specDir` to `loadConfig(checking).spec.dir`.
- Calls `createHash("sha256").update(JSON.stringify(["static-tests-v5", dir, specDir]))` (as `hash`).
- Sets `hasDrivers` to `false`.
- **For each `file` in `codeFiles`:**
  - If `file` starts with `"test/drivers/"`, updates `hasDrivers = true`.
  - Calls `hash.update(`${file}\0${fileDigest(path.join(root, file))}\0`)`.
- **If** `hasDrivers`:
  - **For each `[cfgFile, cfgDigest]` in `tsconfigChain(root)`:**
    - Calls `hash.update(`tsconfig:${cfgFile}\0${cfgDigest}\0`)`.
  - Calls `hash.update(`pkg\0${fileDigestIfExists(path.join(root, "package.json"))}\0`)`.
- Calls `fs.existsSync(path.join(root, "src"))` (as `hasSrc`).
- Calls `hash.update(`src:${hasSrc ? 1 : 0}\0`)`.
- **If** `hasSrc`:
  - Calls `Object.keys(scripts).filter((k) => k.startsWith("driver:")).sort()` (as `driverScripts`).
  - Calls `hash.update(JSON.stringify(driverScripts))`.
- Calls `specBelongsTo(checking, dir, specDir)` (as `belongs`).
- **For each `s` in `specs`:**
  - Sets `specBelongs` to `hasSrc && s.stories.length > 0 && !isStd(s.file) && belongs(s.file)`.
  - Sets `hasDriverFile` to `specBelongs && fs.existsSync(path.join(root, "test/drivers", `${s.name}.ts`))`.
  - Sets `hasTraceFile` to `specBelongs && fs.existsSync(path.join(root, "test/traces", `${s.name}.jsonl`))`.
  - Calls `hash.update(JSON.stringify([ s.file, s.name, specBelongs, hasDriverFile, hasTraceFile, …`.
- Returns ``static-v4:${hash.digest("hex")}``.

*Source: [check.ts:118–154](../../../../../packages/vibestack/src/testing/check.ts#L118-L154)*

### `tests(checking, dir, specs, remember, mode?, fresh?, autoVitest?, options?)`

The tests stage of one of `codeDirs`: the rules its tests are held to, then its own `test` script, run in its directory. A pass is remembered until something the tests read changes, and not at all when it changed while they ran, as a test that writes the code does; in a `check` that Turborepo runs, which waits for the package's `test`, the script has just run and is not run again.

*Takes `checking` (`string`), `dir` (`string`), `specs` (`Spec[]`), `remember` (`Remember`), optional `mode` (`TestProfile`), optional `fresh` (`boolean`), optional `autoVitest` (`boolean`), and optional `options` (`TestsOptions`); asynchronously returns `Promise<Reported<"tests" | "skipped">[]>`.*

- Sets `said` to `[]`.
- Calls `path.join(checking, dir)` (as `root`).
- **Tries the following:**
  - Calls `packageScripts(root)` (as `scripts`).
  - Calls `packageCode(root)` (as `codeFiles`).
  - Sets `specDir` to `loadConfig(checking).spec.dir`.
  - Sets `computeStatic` to `(): { said: Reported<"tests">[]; citations: Citation[] } => { const staticSaid: Rep…`.
  - Calls `staticAnalysisKey(checking, dir, root, specs, codeFiles, scripts)` (as `staticKey`).
  - Sets `staticResult` to `computeStatic()` when `fresh`, otherwise `await remember(staticKey, () => Promise.resolve(computeSt…`.
  - Calls `options?.onCitations?.(staticResult.citations)`.
  - Appends `...staticResult.said` to `said`.
  - Sets `script` to `undefined` when `/no test specified/.test(scripts.test ?? "")`, otherwise `scripts.test`.
  - **If** `script` is missing or false and `autoVitest` and `fs.existsSync(path.join(root, "test"))`:
    - Appends `[true, "tests", addVitest(root)]` to `said`.
    - Updates `script = "vitest run"`.
  - Returns `said` if `script` is missing or false.
  - **If** `options?.skipRun`:
    - Appends `[true, "skipped", "tests skipped (--skip-tests): running te…` to `said`.
    - Returns `said`.
  - Sets `forwarded` to `!dir && options?.runsVitest && forwardedVitest(checking, options.runsVitest)`.
  - **If** `forwarded`:
    - Appends `[true, "tests", `forwarded to ${forwarded}, checked with th…` to `said`.
    - Returns `said`.
  - Calls `packageManager(root)` (as `manager`).
  - Calls `testInputs(root, mode)` (as `fingerprint`).
  - **If** `fresh` is missing or false and `fingerprint` is present and `hasCompleteTestReceipt(root, mode, fingerprint)`:
    - Appends `[true, "tests", "pass: the test runner recorded success for…` to `said`.
    - Returns `said`.
  - Sets `runTests` to `async (): Promise<Reported<"tests">> => { const { NODE_TEST_CONTEXT: _, ...env } = …`.
  - **If** `fingerprint` is missing:
    - Calls `options?.onUncacheable?.()`.
    - Appends `await runTests()` to `said`.
    - Returns `said`.
  - Awaits `import("../cache.ts")` (as `{ withTestsTools }`).
  - Calls `packageRunsFormalTools(root, "tests")` (as `runsTools`).
  - Appends `await withTestsTools(runsTools, () => remember(fingerprint,…` to `said`.
  **If `error (e)` occurs:**
    - Throws `e` if `e instanceof InstallationChanged`.
    - Appends `[false, "tests", (e as Error).message]` to `said`.
- Returns `said`.

*Source: [check.ts:162–256](../../../../../packages/vibestack/src/testing/check.ts#L162-L256)*

### `addVitest(root)`

Set a package up to run test/ with Vitest, as `spec init` does, and say what was added.

*Takes `root` (`string`); returns `string`.*

- Calls `manifest(root)` (as `json`).
- Calls `writeWhole(path.join(root, "package.json"), JSON.stringify({ ...json, scripts: { ...jso…`.
- Sets `config` to `!fs.readdirSync(root).some((f) => /^vitest\.config\.[cm]?[jt]s$/.test(f))`.
- If `config`, calls `writeWhole(path.join(root, "vitest.config.ts"), VITEST_CONFIG)`.
- Returns ``test/ had nothing to run it: added "test": "vitest run" to package.json${config ? ", and…`.

*Source: [check.ts:259–265](../../../../../packages/vibestack/src/testing/check.ts#L259-L265)*

### `reaches(quoted)`

What a module import reaches: generated code, a test library, or anything else (the shell, a service, a helper).

*Takes `quoted` (`string`); returns `"gen" | "library" | "outside"`.*

Calls `quoted.replace(/^["'`]|["'`]$/g, "")` (as `module`), then returns `/(?:^|\/)gen\//.test(module) ? "gen" : /^(?:vitest|@vitest\/.+|@effect\/vitest|effect(?:\…`.

*Source: [check.ts:268–271](../../../../../packages/vibestack/src/testing/check.ts#L268-L271)*

### `citationsInSpan(spans, start, end)`

*Takes `spans` (`ReturnType<typeof fileCitationSpans>`), `start` (`number`), and `end` (`number`); returns `Citation[]`.*

- Sets `citations` to `[]`.
- Returns `citations` if `spans.length` is missing or false or `start` is at least `end`.
- Sets `lo` to `0`.
- Sets `hi` to `spans.length`.
- **For lo < hi:**
  - Sets `mid` to `(lo + hi) >> 1`.
  - **If** `spans[mid].start` is below `start`:
    - Updates `lo = mid + 1`.
  - **Otherwise:**
    - Updates `hi = mid`.
- **For lo < spans.length && spans[lo].end <= end:**
  - Appends `spans[lo++].citation` to `citations`.
- Returns `citations`.

*Source: [check.ts:273–285](../../../../../packages/vibestack/src/testing/check.ts#L273-L285)*

### `readTests(text, file, specDir)`

The tests of one file, each as its line, whether it reaches only generated code and whether a citation covers it; `generated` when the file imports nothing but gen/ and test libraries. A test is a call of `it` or `test` and what it calls in the same file; it is covered by a citation in it, on the `describe` or layer around it, or in the file's header. Nothing, if the file cannot be read as tokens.

*Takes `text` (`string`), `file` (`string`), and `specDir` (`string`); returns `{ generated: boolean; tests: { line: number; generatedOnly: boolean; cited: boolean; empty: boolean; }[]; citations: Citation[]; } | undefined`.*

- Calls `tokenize(text, file)` (as `tokens`).
- Returns `undefined` if `tokens` is missing or false.
- Sets `word` to `(i: number) => /^[A-Za-z_$][\w$]*$/.test(tokens[i]?.text ?? "")`.
- Calls `scriptTests(tokens)` (as `{ blocks, close, statements }`).
- Sets `lineStarts` to `[0]`.
- **For let p = text.indexOf("\n"); p !== -1; p = text.indexOf("\n", p + 1):**
  - Appends `p + 1` to `lineStarts`.
- Sets `lineOf` to `(pos: number) => { let lo = 0; let hi = lineStarts.length - 1; while (lo < hi) { co…`.
- Sets `bound` to `new Map<string, ReturnType<typeof reaches>>()`.
- Sets `helpers` to `new Map<string, { from: number; to: number }>()`.
- Sets `header` to `text.length`.
- **For each `s` in `statements`:**
  - Sets `i` to `s.from`.
  - **If** `tokens[i].text` is "import" and `tokens[i + 1]?.text` is not "(":
    - If `tokens[i + 1]?.text` is "type", skips to the next iteration.
    - Sets `fromAt` to `-1`.
    - **For let j = i + 1; j <= s.to; j++:**
      - **If** `tokens[j].depth` is `0` and `tokens[j].text` is "from" and `/^["']/.test(tokens[j + 1]?.text ?? "")`:
        - Updates `fromAt = j`.
        - Exits the loop.
    - Sets `module` to `tokens[fromAt < 0 ? i + 1 : fromAt + 1]?.text`.
    - If `module` is missing or false, skips to the next iteration.
    - **For let j = i + 1; j < (fromAt < 0 ? i : fromAt); j++:**
      - If `!word(j)` or `["type", "as"].includes(tokens[j].text)` or `tokens[j + 1]?.text` is "as", skips to the next iteration.
      - Sets `imported` to `j - 2` when `tokens[j - 1]?.text` is "as", otherwise `j`.
      - If `tokens[imported - 1]?.text` is not "type", saves `tokens[j].text` in `bound`.
    - If `fromAt` is below `0`, updates `Stores ``import ${module}`` → `reaches(module)` in `bound``.
    - Skips to the next iteration.
  - Updates `header = Math.min(header, tokens[s.from].pos)`.
  - **For i < tokens.length && ["export", "default", "declare", "asyn…:**
    - Increments `i`.
  - If `i` is at least `tokens.length`, skips to the next iteration.
  - Calls `close(i + 1)` (as `end`).
  - Sets `declares` to `["function", "class"].includes(tokens[i].text) ? [tokens[i + 1]?.text === "*" ? i +…`.
  - **For each `d` in `declares`:**
    - If `d` is below `tokens.length`, saves `tokens[d].text` in `helpers`.
- Sets `firstBlockAtOrAfter` to `(from: number) => { let lo = 0; let hi = blocks.length; while (lo < hi) { const mid…`.
- Sets `enclosingStatement` to `(b: { from: number; to: number }) => { if (!statements.length) return undefined; le…`.
- Sets `innerCache` to `new Map<object, number>()`.
- Sets `inner` to `(r: { from: number; to: number }) => { let end = innerCache.get(r); if (end !== und…`.
- Calls `fileCitationSpans(file, text, specDir, { tokens, blocks })` (as `citationSpans`).
- Sets `spanRange` to `(from: number, to: number): [number, number] => [tokens[from].pos, to < tokens.leng…`.
- Calls `citationsInSpan(citationSpans, 0, header)` (as `headerCitations`).
- Sets `rangeCitations` to `new Map<object, Citation[]>()`.
- Sets `citationsFor` to `(r: { from: number; to: number }) => { let citations = rangeCitations.get(r); if (!…`.
- Sets `dynamicModule` to `(i: number) => { if (!["import", "require"].includes(tokens[i].text) || tokens[i + …`.
- Sets `collectSpan` to `(from: number, to: number, named: Set<string>, onHelper: (helper: { from: number; t…`.
- Sets `helperSummary` to `new Map<object, Set<string>>()`.
- Sets `summarizeHelper` to `(h: { from: number; to: number }): Set<string> => { const cached = helperSummary.ge…`.
- Sets `imported` to `[...bound.values()]`.
- Sets `generated` to `imported.includes("gen") && !imported.includes("outside") && !tokens.some((_, i) =>…`.
- Sets `activeBlocks` to `[]`.
- Sets `citations` to `new Set<Citation>()`.
- Calls `blocks.flatMap((b) => { let writeIdx = 0; for (let k = 0; k < activeBlocks.length; k++)…` (as `results`).
- Returns `{ generated, tests: results, citations: [...citations] }`.

*Source: [check.ts:293–456](../../../../../packages/vibestack/src/testing/check.ts#L293-L456)*

### `readTestsCached(absFile, relFile, specDir)`

*Takes `absFile` (`string`), `relFile` (`string`), and `specDir` (`string`); returns `{ result: ReadTestsResult; lines: number; }`.*

- Calls `fileStampText(absFile)` (as `st`).
- Sets `key` to ``${absFile}\0${specDir}``.
- **If** `st` is present:
  - Calls `readTestsCache.get(key)` (as `hit`).
  - Returns `hit` if `hit` and `hit.stamp` is `st`.
- Calls `readFileWithDigest(absFile)` (as `{ text }`).
- Calls `readTests(text, relFile, specDir)` — The tests of one file, each as its line, whether it reaches only generated code and whether a citation covers it; `generated` when the file imports nothing but gen/ and test libraries. A test is a call of `it` or `test` and what it calls in the same file; it is covered by a citation in it, on the `describe` or layer around it, or in the file's header. Nothing, if the file cannot be read as tokens. (as `result`).
- Sets `lines` to `text.split("\n").length`.
- **If** `st` is present:
  - If `readTestsCache.size` is at least `2_048`, removes `readTestsCache.keys().next().value!` from `readTestsCache`.
  - Saves `key` in `readTestsCache`.
- Returns `{ result, lines }`.

*Source: [check.ts:462–477](../../../../../packages/vibestack/src/testing/check.ts#L462-L477)*

### `typeScriptTestCitations(absFile, relFile, specDir)`

*Takes `absFile` (`string`), `relFile` (`string`), and `specDir` (`string`); returns `readonly Citation[]`.*

Returns `readTestsCached(absFile, relFile, specDir).result?.citations ?? []`.

*Source: [check.ts:479–481](../../../../../packages/vibestack/src/testing/check.ts#L479-L481)*

### `driverImportsCached(root, driverFiles)`

*Takes `root` (`string`) and `driverFiles` (`readonly string[]`); returns `string[]`.*

- Returns `[]` if `driverFiles.length` is missing or false.
- Calls `JSON.stringify([tsconfigChain(root), fileDigestIfExists(path.join(root, "package.json")…` (as `cfgSig`).
- Sets `uncached` to `[]`.
- Sets `results` to `new Map<string, string[]>()`.
- Sets `stamps` to `new Map<string, string>()`.
- **For each `file` in `driverFiles`:**
  - Calls `path.join(root, file)` (as `abs`).
  - Calls `fileStampText(abs)` (as `st`).
  - Sets `key` to ``${abs}\0${cfgSig}``.
  - Sets `hit` to `driverImportsCache.get(key)` when `st` is present, otherwise `undefined`.
  - **If** `hit` and `hit.stamp` is `st`:
    - Saves `file` in `results`.
  - **Otherwise:**
    - If `st` is present, saves `file` in `stamps`.
    - Appends `[file, readFileWithDigest(abs).text]` to `uncached`.
- **If** `uncached.length`:
  - Calls `driverImports(root, uncached)` — Each place a `test/drivers/` module of the package `root` imports or re-exports `gen/` as a value, as `file:line: module`. (as `found`).
  - Sets `byFile` to `new Map<string, string[]>()`.
  - **For each `[file]` in `uncached`:**
    - Saves `file` in `byFile`.
  - **For each `item` in `found`:**
    - Calls `item.indexOf(":")` (as `colon`).
    - Sets `file` to `item.slice(0, colon)` when `colon` is at least `0`, otherwise `""`.
    - Appends `item` to `byFile.get(file)`.
  - **For each `[file, problems]` in `byFile`:**
    - Saves `file` in `results`.
    - Calls `stamps.get(file)` (as `st`).
    - **If** `st` is present:
      - If `driverImportsCache.size` is at least `1_024`, removes `driverImportsCache.keys().next().value!` from `driverImportsCache`.
      - Updates `Stores ``${path.join(root, file)}\0${cfgSig}`` → `{ stamp: st, problems }` in `driverImportsCache``.
- Returns the result of `driverFiles.flatMap((file) => results.get(file) ?? [])`.

*Source: [check.ts:483–520](../../../../../packages/vibestack/src/testing/check.ts#L483-L520)*

### `testRules(checking, dir, specs, codeFiles, specDir)`

The rules a package's tests are held to (AGENTS.md, "Tests"): each reaches past generated code, which the spec proves, and cites what it serves. Beside them, notes: test files to consolidate, and specs of this package that its src/ may shell but that no test or driver checks.

*Takes `checking` (`string`), `dir` (`string`), `specs` (`Spec[]`), `codeFiles` (`readonly string[]`), and `specDir` (`string`); returns `Reported<"tests">[]`.*

- Calls `codeFiles.filter((file) => isTestFile(file) && /\.(?:[cm]?[jt]sx?|vibex?)$/.test(file))` (as `testFiles`).
- Calls `path.join(checking, dir)` (as `root`).
- Sets `generatedOnly` to `[]`.
- Sets `uncited` to `[]`.
- Sets `empty` to `[]`.
- Sets `checked` to `new Set<string>()`.
- Sets `said` to `[]`.
- **For each `file` in `testFiles`:**
  - Calls `readTestsCached(path.join(root, file), file, specDir)` (as `{ result: read, lines }`).
  - **For each `{ spec }` in `read?.citations ?? []`:**
    - Calls `checked.add(spec)`.
  - If `read?.generated`, appends ``${dir}${file}: imports nothing but gen/ and test libraries`` to `generatedOnly`.
  - **For each `t` in `read?.tests ?? []`:**
    - If `t.generatedOnly` and `!read!.generated`, appends ``${dir}${file}:${t.line}`` to `generatedOnly`.
    - If `t.empty`, appends ``${dir}${file}:${t.line}`` to `empty`.
    - If `t.cited` is missing or false, appends ``${dir}${file}:${t.line}`` to `uncited`.
  - If `lines` is at least `15_000`, appends `[true, "tests", `note: ${dir}${file} has ${lines} lines; at…` to `said`.
- If `generatedOnly.length`, appends `[false, "tests", `${generatedOnly.length} tests touch only …` to `said`.
- If `empty.length`, appends `[false, "tests", `${empty.length} tests have no body: exerc…` to `said`.
- If `uncited.length`, appends `[false, "tests", `${uncited.length} tests cite no story or …` to `said`.
- Calls `codeFiles.filter((file) => SUBDIR_VITEST_CONFIG_NAMES.includes(path.posix.basename(file…` (as `runners`).
- Sets `groups` to `new Map<string, string[]>()`.
- **For each `f` in `testFiles`:**
  - Sets `key` to ``${runners.find((prefix) => f.startsWith(prefix)) ?? ""} ${/\.browser\.(?:spec|test…`.
  - Saves `key` in `groups`.
- **For each `group` in `groups.values()`:**
  - If `group.length` exceeds `1`, appends `[true, "tests", `note: ${group.join(", ")} run in one runne…` to `said`.
- **If** `fs.existsSync(path.join(root, "src"))`:
  - Calls `packageScripts(root)` (as `scripts`).
  - Calls `specBelongsTo(checking, dir, specDir)` (as `belongs`).
  - Calls `specs.filter((s) => s.stories.length && !isStd(s.file) && !isKind(s) && belongs(s.file)…` (as `unchecked`).
  - If `unchecked.length`, appends `[true, "tests", `note: no test or driver checks ${unchecked…` to `said`.
- Returns `said`.

*Source: [check.ts:527–567](../../../../../packages/vibestack/src/testing/check.ts#L527-L567)*

### `driverImports(root, entries)`

Each place a `test/drivers/` module of the package `root` imports or re-exports `gen/` as a value, as `file:line: module`.

*Takes `root` (`string`) and `entries` (`readonly (readonly [string, string])[]`); returns `string[]`.*

- Returns `[]` if `entries.length` is missing or false.
- Calls `tsApi()` (as `ts`).
- Calls `ts.findConfigFile(root, ts.sys.fileExists)` (as `config`).
- Sets `options` to `{ module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNex…`.
- Calls `ts.createModuleResolutionCache(root, (file) => file, options)` (as `cache`).
- Returns the result of `entries.flatMap(([file, text]) => { const source = ts.createSourceFile(path.resolve(roo…`.

*Source: [check.ts:570–623](../../../../../packages/vibestack/src/testing/check.ts#L570-L623)*

### `readCargoPkgNameFromDir(dir)`

*Takes `dir` (`string`); returns `string | undefined`.*

Returns the result of `readCargoPackageName(path.join(dir, "Cargo.toml"))`.

*Source: [check.ts:661](../../../../../packages/vibestack/src/testing/check.ts#L661)*

### `stripLineCommentsByExt(lines, ext)`

*Takes `lines` (`readonly string[]`) and `ext` (`string`); returns `string[]`.*

- If `ext` is ".java" or `ext` is ".kt", returns the result of `jvmSource(lines.join("\n")).code.split("\n")`.
- If `ext` is ".rs", returns the result of `rustCodeLines(lines.join("\n"))`.
- Returns `scanPythonLines(lines).code` if `ext` is ".py".
- Sets `out` to `[]`.
- Sets `inBlock` to `false`.
- **For each `raw` in `lines`:**
  - Sets `cur` to `raw`.
  - **If** `inBlock`:
    - Calls `cur.indexOf("*/")` (as `end`).
    - **If** `end` is below `0`:
      - Appends `""` to `out`.
      - Skips to the next iteration.
    - Updates `cur = cur.slice(end + 2)`.
    - Updates `inBlock = false`.
  - Updates `cur = cur.replace(/\/\*[\s\S]*?\*\//g, " ")`.
  - Calls `cur.indexOf("/*")` (as `open`).
  - **If** `open` is at least `0`:
    - Updates `cur = cur.slice(0, open)`.
    - Updates `inBlock = true`.
  - Calls `cur.indexOf("//")` (as `slash`).
  - If `slash` is at least `0`, updates `cur = cur.slice(0, slash)`.
  - Appends `cur` to `out`.
- Returns `out`.

*Source: [check.ts:663–688](../../../../../packages/vibestack/src/testing/check.ts#L663-L688)*

### `parsePolyglotTestFunctions(lines, ext, code)`

*Takes `lines` (`readonly string[]`), `ext` (`string`), and `code` (`readonly string[]`); returns `PolyglotTestFn[]`.*

- Sets `fns` to `[]`.
- **If** `ext` is ".rs":
  - **For each `span` in `scanRustTestFns(lines, code)`:**
    - Appends `{ ...span, line: span.startLine }` to `fns`.
  - Returns `fns`.
- If `ext` is ".py", returns the result of `scanPythonTestDefs(lines, code).map((s) => ({ ...s, line: s.startLine }))`.
- **If** `ext` is ".sol":
  - **For let i = 0; i < lines.length; i += 1:**
    - Calls `/^\s*function\s+((?:test|invariant)[A-Za-z0-9_]*)\s*\(/.exec(lines[i]!)` (as `m`).
    - If `m`, appends `{ name: m[1]!, line: i + 1, endLine: findCodeBraceBlockEnd(…` to `fns`.
  - Returns `fns`.
- **If** `ext` is ".kt" or `ext` is ".java":
  - Finds the matching item in `code.map((line) => /^\s*package\s+([\w.]+)/.exec(line)?.[1])` (Boolean) (as `pkg`).
  - Sets `disabled` to `false`.
  - Sets `test` to `false`.
  - Sets `owner` to `undefined`.
  - **For each `[i, raw]` in `code.entries()`:**
    - Calls `raw.trim()` (as `line`).
    - If `line` is missing or false, skips to the next iteration.
    - Calls `line.replace(/^(?:@[\w.]+(?:\([^)]*\))?\s*)+/, (annotations) => { test ||= /@(?:[\w.]+\…` (as `declaration`).
    - If `declaration` is missing or false, skips to the next iteration.
    - Calls `/^(?:(?:public|internal|open|final|abstract)\s+)*class\s+(\w+)/.exec(declaration)` (as `cls`).
    - **If** `cls` and `owner` is missing or false or `i` is at least `owner.end`:
      - Updates `owner = { name: pkg ? pkg + "." + cls[1] : cls[1]!, end: findCodeBr…`.
    - **Otherwise:**
      - **If** `owner` and `i` is below `owner.end` and `test`:
        - Calls `/^(?:(?:public|internal|override|suspend|final)\s+)*(?:fun|void)\s+([A-Za-z_]\w*|`[^`]+…` (as `fn`).
        - **If** `fn`:
          - Calls `fn[1]!.replaceAll("`", "")` (as `name`).
          - Sets `endLine` to `i + 1` when `/\)\s*=/.test(declaration)`, otherwise `findCodeBraceBlockEnd(code, i, ext)`.
          - Appends `{ name: owner.name + "." + name, line: i + 1, endLine, inac…` to `fns`.
    - Updates `test = disabled = false`.
  - Returns `fns`.
- **If** `ext` is ".swift":
  - Sets `annotatedRe` to `/^(?:(?:public|internal|private|override|async)\s+)*func\s+([A-Za-z_][A-Za-z0-9_]*)…`.
  - Sets `unannotatedRe` to `/^(?:(?:public|internal|private|override|async)\s+)*func\s+(test[A-Za-z0-9_]*)\s*\(/`.
  - Sets `sawTestAttr` to `false`.
  - **For let i = 0; i < lines.length; i += 1:**
    - Calls `lines[i]!.trim()` (as `trimmed`).
    - **If** `/^@Test\b/.test(trimmed)`:
      - Updates `sawTestAttr = true`.
      - Skips to the next iteration.
    - Sets `m` to `annotatedRe.exec(trimmed)` when `sawTestAttr`, otherwise `unannotatedRe?.exec(trimmed)`.
    - **If** `m`:
      - Appends `{ name: m[1]!, line: i + 1, endLine: findCodeBraceBlockEnd(…` to `fns`.
      - Updates `sawTestAttr = false`.
    - **Otherwise:**
      - If `trimmed` and `trimmed` does not start with `"@"` and `trimmed` does not start with `"//"`, updates `sawTestAttr = false`.
- Returns `fns`.

*Source: [check.ts:690–752](../../../../../packages/vibestack/src/testing/check.ts#L690-L752)*

### `rustInlineModules(code)`

*Takes `code` (`readonly string[]`); returns `{ start: number; body: number; end: number; }[]`.*

- Sets `modules` to `[]`.
- **For let i = 0; i < code.length; i++:**
  - If `!/^\s*#\s*\[\s*cfg\s*\(\s*test\s*\)\s*\]/.test(code[i]!)`, skips to the next iteration.
  - Sets `j` to `i`.
  - **For j < code.length && /^\s*(?:#\s*\[[^\]]*\]\s*)?$/.test(code[…:**
    - Increments `j`.
  - If `j` is at least `code.length` or `!/^(?:\s*#\s*\[[^\]]*\])*\s*(?:pub(?:\([^)]*\))?\s+)?mod\s+\w+\s*(?:\{|$)/.test(code[j]!)`, skips to the next iteration.
  - Calls `findCodeBraceBlockEnd(code, j, ".rs")` (as `end`).
  - Appends `{ start: i + 1, body: j + 2, end }` to `modules`.
  - Updates `i = end - 1`.
- Returns `modules`.

*Source: [check.ts:754–766](../../../../../packages/vibestack/src/testing/check.ts#L754-L766)*

### `classifyPolyglotImports(codeLines, ext, genCrateName, appCrateNames)`

*Takes `codeLines` (`readonly string[]`), `ext` (`string`), `genCrateName` (`string | undefined`), and `appCrateNames` (`ReadonlySet<string>`); returns `{ hasGen: boolean; hasOutside: boolean; }`.*

- Sets `hasGen` to `false`.
- Sets `hasOutside` to `false`.
- Sets `isGenCrate` to `(crate: string) => crate === "gen" || crate === genCrateName || crate.endsWith("_ge…`.
- **If** `ext` is ".rs":
  - Calls `codeLines.join("\n")` (as `joined`).
  - **For each `m` in `joined.matchAll(/\b(?:use|extern\s+crate)\s+(?:::\s*)?([A-Z…`:**
    - Sets `crate` to `m[1]`.
    - **If** `isGenCrate(crate)`:
      - Updates `hasGen = true`.
    - **Otherwise:**
      - **If** `appCrateNames` already contains `crate` or `crate` is "crate" or `crate` is "super" or `crate` is "self":
        - Updates `hasOutside = true`.
      - **Otherwise:**
        - If `RUST_STD_AND_TEST_CRATES` does not contain `crate`, updates `hasOutside = true`.
  - **For each `m` in `joined.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\s*::/g)`:**
    - Sets `crate` to `m[1]`.
    - **If** `isGenCrate(crate)`:
      - Updates `hasGen = true`.
    - **Otherwise:**
      - If `appCrateNames` already contains `crate`, updates `hasOutside = true`.
  - Returns `{ hasGen, hasOutside }`.
- **If** `ext` is ".py":
  - **For each `{ module }` in `pythonImports(codeLines)`:**
    - Sets `top` to `module.split(".")[0]`.
    - **If** `top` is "gen":
      - Updates `hasGen = true`.
    - **Otherwise:**
      - If `PYTHON_STD_AND_TEST_MODS` does not contain `top`, updates `hasOutside = true`.
  - Returns `{ hasGen, hasOutside }`.
- **If** `ext` is ".sol":
  - **For each `line` in `codeLines`:**
    - Calls `/^\s*import\s+(?:[^"']*\s+from\s+)?["']([^"']+)["']/.exec(line)` (as `m`).
    - If `m` is missing or false, skips to the next iteration.
    - Sets `spec` to `m[1]`.
    - **If** `/(?:^|\/)gen\//.test(spec)`:
      - Updates `hasGen = true`.
    - **Otherwise:**
      - **If** `/^(?:forge-std|ds-test|@?openzeppelin|solmate|solady)\//.test(spec)`:
        - Skips to the next iteration.
      - **Otherwise:**
        - Updates `hasOutside = true`.
  - Returns `{ hasGen, hasOutside }`.
- **If** `ext` is ".swift":
  - **For each `line` in `codeLines`:**
    - Calls `/^\s*(?:@testable\s+)?import\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(line)` (as `m`).
    - If `m` is missing or false, skips to the next iteration.
    - Sets `mod` to `m[1]`.
    - **If** `mod` is "Gen" or `mod` ends with `"Gen"`:
      - Updates `hasGen = true`.
    - **Otherwise:**
      - If `SWIFT_STD_AND_TEST_MODS` does not contain `mod`, updates `hasOutside = true`.
  - Returns `{ hasGen, hasOutside }`.
- **If** `ext` is ".kt":
  - **For each `line` in `codeLines`:**
    - Calls `/^\s*import\s+([A-Za-z_][A-Za-z0-9_.*]*)/.exec(line)` (as `m`).
    - If `m` is missing or false, skips to the next iteration.
    - Sets `pkg` to `m[1]`.
    - **If** `pkg` starts with `"gen."` or `pkg.includes(".gen.")`:
      - Updates `hasGen = true`.
    - **Otherwise:**
      - **If** `/^(?:org\.junit\.|kotlin\.|kotlinx\.|java\.|javax\.|io\.mockk\.|com\.google\.common\.truth\.)/.test(pkg)`:
        - Skips to the next iteration.
      - **Otherwise:**
        - Updates `hasOutside = true`.
- Returns `{ hasGen, hasOutside }`.

*Source: [check.ts:768–839](../../../../../packages/vibestack/src/testing/check.ts#L768-L839)*

### `isSkippableLeadingLine(trimmed, ext)`

*Takes `trimmed` (`string`) and `ext` (`string`); returns `boolean`.*

- Returns `true` if `trimmed` is missing or false.
- If `ext` is ".kt" or `ext` is ".java" and `trimmed` starts with `"@"`, returns the result of `/^(?:@[\w.]+(?:\([^)]*\))?\s*)+$/.test(trimmed)`.
- Returns `trimmed.startsWith("#") || trimmed.startsWith("@")` if `ext` is ".py".
- Returns `trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*") || /^#\s*…` if `ext` is ".rs".
- Returns `trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*") || trimme…`.

*Source: [check.ts:841–847](../../../../../packages/vibestack/src/testing/check.ts#L841-L847)*

### `readPolyglotSourceLines(ownerRoot, file)`

*Takes `ownerRoot` (`string`) and `file` (`string`); returns `{ ext: string; rawLines: string[]; codeLines: string[]; }`.*

Calls `path.extname(file).toLowerCase()` (as `ext`), calls `readFileWithDigest(path.join(ownerRoot, file)).text.split(/\r?\n/)` (as `rawLines`), and returns `{ ext, rawLines, codeLines: stripLineCommentsByExt(rawLines, ext) }`.

*Source: [check.ts:849–853](../../../../../packages/vibestack/src/testing/check.ts#L849-L853)*

### `configuredPolyglotDrivers(ownerRoot, owner, members?)`

*Takes `ownerRoot` (`string`), `owner` (`ResolvedOwnerConfig`), and optional `members` (`readonly string[]`); returns `ReadonlySet<string>`.*

- Sets `files` to `new Set<string>()`.
- **For each `{ command, cwd }` in `Object.values(owner.drivers)`:**
  - Calls `parseCargoRunCommand(command)` (as `cargo`).
  - **If** `cargo`:
    - Finds the index in `cargo.buildArgs` ((arg) => arg === "-p" || arg === "--package") (as `pkg`).
    - Sets `name` to `undefined` when `pkg` is below `0`, otherwise `cargo.buildArgs[pkg + 1]?.replaceAll("-", "_")`.
    - Calls `path.posix.join(cwd, cargo.manifestPath ? path.posix.dirname(cargo.manifestPath) : ".")` (as `scope`).
    - **For each `dir` in `["", ...members]`:**
      - If `scope` is not "." and `scope` is not `dir` and `dir` does not start with `scope + "/"`, skips to the next iteration.
      - Calls `readCargoPkgNameFromDir(path.join(ownerRoot, dir))` (as `crate`).
      - If `name` and `crate` is not `name`, skips to the next iteration.
      - If `crate` is `cargo.binName.replaceAll("-", "_")`, calls `files.add(path.posix.join(dir, "src/main.rs"))`.
      - Calls `files.add(path.posix.join(dir, "src/bin", cargo.binName + ".rs"))`.
      - Calls `files.add(path.posix.join(dir, "src/bin", cargo.binName, "main.rs"))`.
  - **Otherwise:**
    - Calls `parseCommandString(command)` (as `parsed`).
    - If `parsed` is missing or false, skips to the next iteration.
    - Finds the matching item in `[parsed.command, ...parsed.args]` ((arg) => arg.endsWith(".py")) (as `script`).
    - If `script`, calls `files.add(path.posix.join(cwd, script))`.
    - Calls `parsed.args.indexOf("-m")` (as `moduleIndex`).
    - Sets `module` to `undefined` when `moduleIndex` is below `0`, otherwise `parsed.args[moduleIndex + 1]`.
    - **If** `module` and `/^[\w.]+$/.test(module)`:
      - **For each `dir` in `["", "src"]`:**
        - Calls `files.add(path.posix.join(cwd, dir, module.replaceAll(".", "/") + ".py"))`.
- Removes any entries from `files` where `file` starts with `"../"` or `path.isAbsolute(file)` or `!fs.statSync(path.join(ownerRoot, file), { throwIfNoEntry: false })?.isFile()`.
- Returns `files`.

*Source: [check.ts:855–891](../../../../../packages/vibestack/src/testing/check.ts#L855-L891)*

### `checkPolyglotDriverOracle(ownerRoot, driverFiles, genCrateName)`

*Takes `ownerRoot` (`string`), `driverFiles` (`readonly string[]`), and `genCrateName` (`string | undefined`); returns `string[]`.*

- Sets `problems` to `[]`.
- **For each `file` in `driverFiles`:**
  - Calls `readPolyglotSourceLines(ownerRoot, file)` (as `{ ext, codeLines }`).
  - **If** `ext` is ".rs":
    - **For each `issue` in `rustOracleIssues(codeLines, genCrateName)`:**
      - Appends `file + ":" + issue` to `problems`.
  - **Otherwise:**
    - **If** `ext` is ".py":
      - **For each `{ line, module }` in `pythonImports(codeLines)`:**
        - If `!/^gen(?:\.|$)/.test(module)` or `/^gen\.\w*_conformance$/.test(module)`, skips to the next iteration.
        - Appends ``${file}:${line}: imports oracle module ${module}. Import t…` to `problems`.
    - **Otherwise:**
      - **If** `ext` is ".sol":
        - **For let i = 0; i < codeLines.length; i += 1:**
          - Sets `line` to `codeLines[i]`.
          - Calls `/^\s*import\s+(?:[^"']*\s+from\s+)?["']([^"']+)["']/.exec(line)` (as `m`).
          - If `m` and `/(?:^|\/)gen\//.test(m[1]!)` and `!/(?:^|\/)I[A-Z]\w*\.sol$|ConformanceBase\.t\.sol$/.test(m[1]!)`, appends ``${file}:${i + 1}: imports oracle ${m[1]}`` to `problems`.
      - **Otherwise:**
        - **If** `ext` is ".swift" or `ext` is ".kt":
          - **For let i = 0; i < codeLines.length; i += 1:**
            - Sets `line` to `codeLines[i]`.
            - If `/\bgen\b.*\b(?:step|enabled|inv|initial)\b/.test(line)`, appends ``${file}:${i + 1}: references gen oracle directly`` to `problems`.
- Returns `problems`.

*Source: [check.ts:893–928](../../../../../packages/vibestack/src/testing/check.ts#L893-L928)*

### `collectCargoWorkspaceMembers(root, ownerRoot, dirPrefix)`

*Takes `root` (`string`), `ownerRoot` (`string`), and `dirPrefix` (`string`); returns `string[]`.*

- Sets `normRel` to `(rel: string) => rel.replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "")`.
- Sets `declaredOwners` to `new Set<string>()`.
- **Tries the following:**
  - **For each `ownerDir` in `Object.values(loadConfig(root).spec.owners)`:**
    - Calls `normRel(ownerDir)` (as `norm`).
    - If `norm`, calls `declaredOwners.add(norm)`.
  **On failure:** handles it with ``.
- Returns the result of `discoverCargoWorkspaceMembers(ownerRoot, { excludeDirs: declaredOwners, dirPrefix, skip…`.

*Source: [check.ts:930–940](../../../../../packages/vibestack/src/testing/check.ts#L930-L940)*

### `polyglotCacheSig(ownerRoot, specDir, codeFiles, specs, ownerCfg, workspaceMembers)`

*Takes `ownerRoot` (`string`), `specDir` (`string`), `codeFiles` (`readonly string[]`), `specs` (`readonly Spec[]`), `ownerCfg` (`ResolvedOwnerConfig`), and `workspaceMembers` (`readonly string[]`); returns `string`.*

- Calls `createHash("sha256")` (as `hash`).
- Calls `hash.update(JSON.stringify(["polyglot-static-v4", specDir, ownerCfg.lang, ownerCfg.driv…`.
- **For each `file` in `codeFiles`:**
  - Calls `path.join(ownerRoot, file)` (as `abs`).
  - Calls `hash.update(`${file}\0${fileStampText(abs) ?? fileDigest(abs)}\0`)`.
- **For each `dir` in `["gen", "", ...workspaceMembers]`:**
  - Calls `path.join(ownerRoot, dir, "Cargo.toml")` (as `manifest`).
  - Calls `hash.update(dir + "\0" + (fileStampText(manifest) ?? fileDigestIfExists(manifest)) + "\…`.
- **For each `s` in `specs`:**
  - Calls `hash.update(JSON.stringify([ s.file, s.name, s.stories.map((t) => t.title), s.rules.map…`.
- Returns the result of `hash.digest("hex")`.

*Source: [check.ts:944–973](../../../../../packages/vibestack/src/testing/check.ts#L944-L973)*

### `analyzeTestCitations(lines, code, ext, inline, citeLines, genCrateName, appCrateNames)`

*Takes `lines` (`readonly string[]`), `code` (`readonly string[]`), `ext` (`string`), `inline` (`boolean`), `citeLines` (`readonly number[]`), `genCrateName` (`string | undefined`), and `appCrateNames` (`ReadonlySet<string>`); returns `{ fns: PolyglotTestFn[]; active: Set<number>; all: Set<number>; byCitation: Map<number, string[]>; uncited: number[]; inactive: number[]; fileGenerated: boolean; generated: number…`.*

- Calls `parsePolyglotTestFunctions(lines, ext, code)` (as `fns`).
- Sets `modules` to `rustInlineModules(code)` when `inline`, otherwise `[]`.
- Calls `classifyPolyglotImports(code, ext, genCrateName, appCrateNames)` (as `{ hasGen, hasOutside }`).
- Sets `fileGenerated` to `hasGen && !hasOutside && !inline`.
- Sets `isGenerated` to `undefined` when `hasGen` is missing or false or `fileGenerated`, otherwise `ext === ".py" ? pythonTestReach(code, PYTHON…`.
- Sets `generated` to `[]`.
- Sets `active` to `new Set<number>()`.
- Sets `byCitation` to `new Map<number, string[]>()`.
- Sets `all` to `new Set<number>()`.
- Sets `uncited` to `[]`.
- Sets `inactive` to `[]`.
- Sets `leading` to `(line: number) => { while (line > 1 && isSkippableLeadingLine(lines[line - 2]!.trim…`.
- Sets `headerEnd` to `(at: number) => { while (at <= lines.length && isSkippableLeadingLine(lines[at - 1]…`.
- Sets `fileHeader` to `!inline && fns.length ? Math.min(headerEnd(1), leading(fns[0]!.attrLine ?? fns[0]!.…`.
- **For each `mod` in `modules`:**
  - Calls `leading(mod.start)` (as `start`).
  - **For each `ln` in `citeLines`:**
    - If `ln` is at least `start` and `ln` is at most `mod.end`, calls `all.add(ln)`.
- **For each `fn` in `fns`:**
  - Calls `leading(fn.attrLine ?? fn.line)` (as `start`).
  - Finds the matching item in `modules` ((m) => m.body <= fn.line && m.end >= fn.line) (as `mod`).
  - Sets `first` to `mod && fns.find((f) => f.line >= mod.body)`.
  - Sets `modHead` to `first && mod ? Math.min(headerEnd(mod.body), leading(first.attrLine ?? first.line))…`.
  - Sets `modStart` to `leading(mod.start)` when `mod`, otherwise `0`.
  - Calls `citeLines.filter((ln) => ln < fileHeader || (ln >= modStart && ln < modHead) || (ln >= …` (as `bound`).
  - **For each `ln` in `bound`:**
    - Calls `all.add(ln)`.
  - **If** `fn.inactive`:
    - Appends `fn.line` to `inactive`.
    - Skips to the next iteration.
  - If `bound.length` is missing or false, appends `fn.line` to `uncited`.
  - If `fileGenerated`, skips to the next iteration.
  - **If** `isGenerated?.(fn.line, fn.endLine)`:
    - Appends `fn.line` to `generated`.
    - Skips to the next iteration.
  - **For each `ln` in `bound`:**
    - Calls `active.add(ln)`.
    - Calls `byCitation.get(ln)` (as `list`).
    - **If** `list`:
      - Appends `fn.name` to `list`.
    - **Otherwise:**
      - Saves `ln` in `byCitation`.
- Returns `{ fns, active, all, byCitation, uncited, inactive, fileGenerated, generated }`.

*Source: [check.ts:975–1037](../../../../../packages/vibestack/src/testing/check.ts#L975-L1037)*

### `polyglotBindings(absFile, relFile, specDir)`

*Takes `absFile` (`string`), `relFile` (`string`), and `specDir` (`string`); returns `{ fns: PolyglotTestFn[]; active: Set<number>; all: Set<number>; byCitation: Map<number, string[]>; uncited: number[]; inactive: number[]; fileGenerated: boolean; generated: number…`.*

- Calls `cachedFileCitations(relFile, absFile, specDir).map((row) => Number(row.at.slice(row.at.…` (as `citeLines`).
- Calls `readPolyglotSourceLines(path.dirname(absFile), path.basename(absFile))` (as `{ ext, rawLines, codeLines }`).
- Sets `generated` to `undefined`.
- Sets `appCrates` to `new Set<string>()`.
- **If** `ext` is ".rs":
  - **For let dir = path.dirname(absFil…; dir !== path.dirname(dir); dir = path.dirname(dir):**
    - Calls `readCargoPkgNameFromDir(dir)` (as `name`).
    - If `name`, calls `appCrates.add(name)`.
    - Updates `generated ??= readCargoPkgNameFromDir(path.join(dir, "gen"))`.
    - If `fs.existsSync(path.join(dir, specDir))` or `fs.existsSync(path.join(dir, ".git"))`, exits the loop.
- Returns the result of `analyzeTestCitations(rawLines, codeLines, ext, ext === ".rs" && !isPolyglotTestFile(rel…`.

*Source: [check.ts:1039–1053](../../../../../packages/vibestack/src/testing/check.ts#L1039-L1053)*

### `polyglotTestNames(absFile, specDir)`

*Takes `absFile` (`string`) and `specDir` (`string`); returns `ReadonlyMap<number, readonly string[]>`.*

Returns `polyglotBindings(absFile, absFile, specDir).byCitation`.

*Source: [check.ts:1055–1057](../../../../../packages/vibestack/src/testing/check.ts#L1055-L1057)*

### `polyglotTestCitationLines(absFile, relFile, specDir)`

*Takes `absFile` (`string`), `relFile` (`string`), and `specDir` (`string`); returns `ReadonlySet<number>`.*

Returns `new Set()` if `POLYGLOT_DRIVER_FILE_RE.test(relFile)`, then returns `polyglotBindings(absFile, relFile, specDir).active`.

*Source: [check.ts:1059–1062](../../../../../packages/vibestack/src/testing/check.ts#L1059-L1062)*

### `rustInlineCitationLines(absFile, relFile, specDir)`

*Takes `absFile` (`string`), `relFile` (`string`), and `specDir` (`string`); returns `ReadonlySet<number>`.*

Returns `polyglotBindings(absFile, relFile, specDir).all`.

*Source: [check.ts:1064–1066](../../../../../packages/vibestack/src/testing/check.ts#L1064-L1066)*

### `isPolyglotTestFile(file)`

*Takes `file` (`string`); returns `boolean`.*

Returns `false` if `!POLYGLOT_EXT_RE.test(file)`, returns `false` if `POLYGLOT_DRIVER_FILE_RE.test(file)` or `SOLIDITY_GEN_BASE_RE.test(file)`, and returns `isTestFile(file) || /(?:^|\/)(?:test_[^/]+|[^/]+_test)\.py$/.test(file) || /^tests?\/.*\.…`.

*Source: [check.ts:1068–1072](../../../../../packages/vibestack/src/testing/check.ts#L1068-L1072)*

### `checkPolyglotTestFiles(root, dir, specs, ownerCfg)`

Enforce all Vibestack static test rules across polyglot owners (`.rs`, `.py`, `.sol`, `.swift`, `.kt`): dangling citations, test-function citations, reach-past-`gen/`, driver oracle isolation, and unchecked-story notes.

*Takes `root` (`string`), `dir` (`string`), `specs` (`readonly Spec[]`), and `ownerCfg` (`ResolvedOwnerConfig`); returns `PolyglotTestCheckResult`.*

- Sets `dirPrefix` to `""` when `dir` is missing or false or `dir` is ".", otherwise `dir.endsWith("/") ? dir : `${dir}/``.
- Sets `ownerRoot` to `path.join(root, dirPrefix)` when `dirPrefix`, otherwise `root`.
- Sets `problems` to `[]`.
- Sets `notes` to `[]`.
- Returns `{ problems, notes, citations: [] }` if `!fs.existsSync(ownerRoot)`.
- Sets `specDir` to `loadConfig(root).spec.dir`.
- Calls `collectCargoWorkspaceMembers(root, ownerRoot, dirPrefix)` (as `workspaceMembers`).
- Sets `codeFileSet` to `new Set(packageCode(ownerRoot))`.
- **For each `memberRel` in `workspaceMembers`:**
  - **For each `file` in `packageCode(path.join(ownerRoot, memberRel))`:**
    - Calls `codeFileSet.add(`${memberRel}/${file}`)`.
- Calls `[...codeFileSet] .sort() .filter((file) => !/(?:^|\/)venv\//.test(file) && !(ownerCfg.l…` (as `codeFiles`).
- Sets `cacheKey` to ``${path.resolve(ownerRoot)}\0${dirPrefix}\0${specDir}``.
- Calls `polyglotCacheSig(ownerRoot, specDir, codeFiles, specs, ownerCfg, workspaceMembers)` (as `sig`).
- Calls `polyglotTestCheckCache.get(cacheKey)` (as `cached`).
- Returns `cached.result` if `cached` and `cached.sig` is `sig`.
- Calls `codeFiles.flatMap((file) => cachedFileCitations(dirPrefix + file, path.join(ownerRoot, …` (as `dirCitations`).
- Calls `missingCitations([...specs], dirCitations)` (as `dangling`).
- If `dangling.length`, appends `[false, "tests", `${dangling.length} citations name no stor…` to `problems`.
- Calls `readCargoPkgNameFromDir(path.join(ownerRoot, "gen"))` (as `genCrateName`).
- Sets `appCrateNames` to `new Set<string>()`.
- Calls `readCargoPkgNameFromDir(ownerRoot)` (as `rootAppCrate`).
- If `rootAppCrate`, calls `appCrateNames.add(rootAppCrate)`.
- **For each `memberRel` in `workspaceMembers`:**
  - Calls `readCargoPkgNameFromDir(path.join(ownerRoot, memberRel))` (as `memberCrate`).
  - If `memberCrate`, calls `appCrateNames.add(memberCrate)`.
- Calls `configuredPolyglotDrivers(ownerRoot, ownerCfg, workspaceMembers)` (as `configured`).
- Calls `codeFiles.filter((file) => POLYGLOT_DRIVER_FILE_RE.test(file) || configured.has(file))` (as `driverFiles`).
- Calls `driverFiles.filter((file) => /\.(?:[cm]?[jt]sx?|vibex?)$/.test(file))` (as `tsDrivers`).
- Calls `driverFiles.filter((file) => POLYGLOT_EXT_RE.test(file))` (as `polyDrivers`).
- Sets `oracleIssues` to `[ ...driverImportsCached(ownerRoot, tsDrivers).map((p) => dirPrefix + p), ...checkP…`.
- If `oracleIssues.length`, appends `[ false, "tests", "a driver imports gen/ oracle logic direc…` to `problems`.
- Sets `citationLinesByFile` to `new Map<string, number[]>()`.
- **For each `row` in `dirCitations`:**
  - Calls `row.at.lastIndexOf(":")` (as `colon`).
  - If `colon` is at most `0`, skips to the next iteration.
  - Calls `row.at.slice(0, colon)` (as `f`).
  - Calls `Number.parseInt(row.at.slice(colon + 1), 10)` (as `lineNum`).
  - If `lineNum` is not finite, skips to the next iteration.
  - Sets `list` to `citationLinesByFile.get(f) ?? []`.
  - Appends `lineNum` to `list`.
  - Saves `f` in `citationLinesByFile`.
- Sets `generatedOnly` to `[]`.
- Sets `uncited` to `[]`.
- Sets `inactive` to `[]`.
- Sets `checkedLines` to `new Set<string>()`.
- **For each `file` in `codeFiles`:**
  - Sets `inline` to `!isPolyglotTestFile(file)`.
  - If `inline` and `file` does not end with `".rs"` or `POLYGLOT_DRIVER_FILE_RE.test(file)`, skips to the next iteration.
  - Calls `readPolyglotSourceLines(ownerRoot, file)` (as `{ ext, rawLines, codeLines }`).
  - If `inline` and `!rawLines.some((line) => line.includes("test"))`, skips to the next iteration.
  - Sets `label` to `dirPrefix + file`.
  - Sets `citeLines` to `citationLinesByFile.get(label) ?? []`.
  - Calls `analyzeTestCitations(rawLines, codeLines, ext, inline, citeLines, genCrateName, appCrat…` (as `result`).
  - If `inline` and `result.fns.length` is missing or false, skips to the next iteration.
  - If `result.fileGenerated`, appends `label + ": imports nothing but gen/ and test libraries"` to `generatedOnly`.
  - **For each `line` in `result.generated`:**
    - Appends `label + ":" + line` to `generatedOnly`.
  - If `result.fns.length` is missing or false and `citeLines.length` is missing or false, appends `label + ":1"` to `uncited`.
  - **For each `line` in `result.uncited`:**
    - Appends `label + ":" + line` to `uncited`.
  - **For each `line` in `result.inactive`:**
    - Appends `label + ":" + line` to `inactive`.
  - **For each `line` in `result.active`:**
    - Calls `checkedLines.add(label + ":" + line)`.
- If `inactive.length`, appends `[false, "tests", inactive.length + " skipped or empty tests…` to `problems`.
- If `generatedOnly.length`, appends `[ false, "tests", `${generatedOnly.length} tests touch only…` to `problems`.
- If `uncited.length`, appends `[ false, "tests", `${uncited.length} tests cite no story or…` to `problems`.
- Sets `hasImplDir` to `["src", "Sources", "app/src/main"].some((d) => fs.existsSync(path.join(ownerRoot, d…`.
- **If** `hasImplDir`:
  - Sets `checked` to `new Set(dirCitations.filter((c) => checkedLines.has(c.at)).map((c) => c.spec))`.
  - Calls `specBelongsTo(root, dirPrefix, specDir)` (as `belongs`).
  - Calls `specs.filter((s) => s.stories.length > 0 && !isStd(s.file) && !isKind(s) && belongs(s.f…` (as `unchecked`).
  - If `unchecked.length`, appends `[ true, "tests", `note: no test or driver checks ${unchecke…` to `notes`.
- Sets `result` to `{ problems, notes, citations: dirCitations }`.
- If `polyglotTestCheckCache.size` is at least `512`, removes `polyglotTestCheckCache.keys().next().value!` from `polyglotTestCheckCache`.
- Saves `cacheKey` in `polyglotTestCheckCache`.
- Returns `result`.

*Source: [check.ts:1078–1219](../../../../../packages/vibestack/src/testing/check.ts#L1078-L1219)*
