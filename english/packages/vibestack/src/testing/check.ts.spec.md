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

Computes `VITEST_CONFIG` as ``import { project } from "vibestack/testing/vitest";\n\nexport default project({ ro…`.

*Source: [check.ts:20](../../../../../packages/vibestack/src/testing/check.ts#L20)*

### `forwardedVitest(root, runsVitest)`

*Takes `root: string`, `runsVitest: (dir: string) => boolean`; returns `string | undefined`.*

- Calls `packageScripts(root)` (as `scripts`).
- Computes `name` as `/^pnpm --filter (@[\w.-]+\/[\w.-]+) test$/.exec(scripts.test ?? "")?.[1]`.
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

*Takes `fromFile: string`, `specifier: string`; returns `string | undefined`.*

- Returns `undefined` if `specifier.includes("${configDir}")`.
- Computes `pickFile` as `(candidate: string) => fs.statSync(candidate, { throwIfNoEntry: false })?.isFile() …`.
- **If** `specifier.startsWith(".")` or `path.isAbsolute(specifier)`:
  - Calls `path.resolve(path.dirname(fromFile), specifier)` (as `base`).
  - Returns `pickFile(base) ?? pickFile(`${base}.json`) ?? pickFile(path.join(base, "tsconfig.json"))`.
- Calls `createRequire(fromFile)` (as `req`).
- **For const candidate of [specifier, `${specifier}.json`, `${specifier}/ts…:**
  - **Tries the following:**
    - Calls `req.resolve(candidate)` (as `resolved`).
    - Returns `resolved` if `pickFile(resolved)`.
    **On failure:** handles it with ``.
- Returns `undefined`.

*Source: [check.ts:44–59](../../../../../packages/vibestack/src/testing/check.ts#L44-L59)*

### `tsconfigChain(root)`

*Takes `root: string`; returns `[string, string][]`.*

- Computes `cfg` as `undefined`.
- **For let at = path.resolve(root); ; at = path.dirname(at):**
  - Calls `path.join(at, "tsconfig.json")` (as `candidate`).
  - **If** `fs.existsSync(candidate)`:
    - Updates `cfg = candidate`.
    - Reads `break;`.
  - If `at` is `path.dirname(at)`, reads `break;`.
- Returns `[]` if `cfg` is missing or false.
- Computes `fastFiles` as `[]`.
- Computes `visited` as `new Set<string>()`.
- Computes `walk` as `(file: string): boolean => { const resolved = path.resolve(file); if (visited.has(r…`.
- If `walk(cfg)`, returns the result of `fastFiles.map((file) => [file, fileDigestIfExists(file)])`.
- Calls `tsApi()` (as `ts`).
- Computes `seen` as `new Set<string>([path.resolve(cfg)])`.
- Calls `ts.getParsedCommandLineOfConfigFile(cfg, {}, { ...ts.sys, readDirectory: () => [], read…`.
- Returns the result of `[...seen].sort().map((file) => [file, fileDigestIfExists(file)])`.

*Source: [check.ts:61–100](../../../../../packages/vibestack/src/testing/check.ts#L61-L100)*

### `isVitestScript(script)`

*Takes `script: string`; returns `boolean`.*

Returns `/^(?:[A-Za-z_]\w*=\S+\s+)*(?:(?:pnpm\s+exec|npx|pnpx)\s+)?(?:(?:[^\s;&|]*\/)?vitest)(?:\s…`.

*Source: [check.ts:102–105](../../../../../packages/vibestack/src/testing/check.ts#L102-L105)*

### `specBelongsTo(checking, dir, specDir)`

*Takes `checking: string`, `dir: string`, `specDir: string`; returns `(file: string) => boolean`.*

- Computes `areaPattern` as `new RegExp(`^${escapeRegex(specDir)}/[^/]*/`)`.
- Computes `owned` as `new Map<string, boolean>()`.
- Calls `dir.slice(0, -1)` (as `target`).
- Computes `area` as `file.match(areaPattern)?.[0] ?? ""`.
- If `owned` does not contain `area`, saves `area` in `owned`.
- Returns the result of `owned.get(area)`.

*Source: [check.ts:107–116](../../../../../packages/vibestack/src/testing/check.ts#L107-L116)*

### `staticAnalysisKey(checking, dir, root, specs, codeFiles, scripts)`

*Takes `checking: string`, `dir: string`, `root: string`, `specs: Spec[]`, `codeFiles: readonly string[]`, `scripts: Record<string, string>`; returns `string`.*

- Computes `specDir` as `loadConfig(checking).spec.dir`.
- Calls `createHash("sha256").update(JSON.stringify(["static-tests-v5", dir, specDir]))` (as `hash`).
- Computes `hasDrivers` as `false`.
- **For const file of codeFiles:**
  - If `file.startsWith("test/drivers/")`, updates `hasDrivers = true`.
  - Calls `hash.update(`${file}\0${fileDigest(path.join(root, file))}\0`)`.
- **If** `hasDrivers`:
  - **For const [cfgFile, cfgDigest] of tsconfigChain(root):**
    - Calls `hash.update(`tsconfig:${cfgFile}\0${cfgDigest}\0`)`.
  - Calls `hash.update(`pkg\0${fileDigestIfExists(path.join(root, "package.json"))}\0`)`.
- Calls `fs.existsSync(path.join(root, "src"))` (as `hasSrc`).
- Calls `hash.update(`src:${hasSrc ? 1 : 0}\0`)`.
- **If** `hasSrc`:
  - Calls `Object.keys(scripts).filter((k) => k.startsWith("driver:")).sort()` (as `driverScripts`).
  - Calls `hash.update(JSON.stringify(driverScripts))`.
- Calls `specBelongsTo(checking, dir, specDir)` (as `belongs`).
- **For const s of specs:**
  - Computes `specBelongs` as `hasSrc && s.stories.length > 0 && !isStd(s.file) && belongs(s.file)`.
  - Computes `hasDriverFile` as `specBelongs && fs.existsSync(path.join(root, "test/drivers", `${s.name}.ts`))`.
  - Computes `hasTraceFile` as `specBelongs && fs.existsSync(path.join(root, "test/traces", `${s.name}.jsonl`))`.
  - Calls `hash.update(JSON.stringify([ s.file, s.name, specBelongs, hasDriverFile, hasTraceFile, …`.
- Returns ``static-v4:${hash.digest("hex")}``.

*Source: [check.ts:118–154](../../../../../packages/vibestack/src/testing/check.ts#L118-L154)*

### `tests(checking, dir, specs, remember, mode, fresh, autoVitest, options?)`

The tests stage of one of `codeDirs`: the rules its tests are held to, then its own `test` script, run in its directory. A pass is remembered until something the tests read changes, and not at all when it changed while they ran, as a test that writes the code does; in a `check` that Turborepo runs, which waits for the package's `test`, the script has just run and is not run again.

*Takes `checking: string`, `dir: string`, `specs: Spec[]`, `remember: Remember`, `mode: TestProfile`, `fresh: boolean`, `autoVitest: boolean`, `options: TestsOptions`; asynchronously returns `Promise<Reported<"tests" | "skipped">[]>`.*

- Computes `said` as `[]`.
- Calls `path.join(checking, dir)` (as `root`).
- **Tries the following:**
  - Calls `packageScripts(root)` (as `scripts`).
  - Calls `packageCode(root)` (as `codeFiles`).
  - Computes `specDir` as `loadConfig(checking).spec.dir`.
  - Computes `computeStatic` as `(): { said: Reported<"tests">[]; citations: Citation[] } => { const staticSaid: Rep…`.
  - Calls `staticAnalysisKey(checking, dir, root, specs, codeFiles, scripts)` (as `staticKey`).
  - Computes `staticResult` as `fresh ? computeStatic() : await remember(staticKey, () => Promise.resolve(computeSt…`.
  - Calls `options?.onCitations?.(staticResult.citations)`.
  - Calls `said.push(...staticResult.said)`.
  - Computes `script` as `/no test specified/.test(scripts.test ?? "") ? undefined : scripts.test`.
  - **If** `script` is missing or false and `autoVitest` and `fs.existsSync(path.join(root, "test"))`:
    - Calls `said.push([true, "tests", addVitest(root)])`.
    - Updates `script = "vitest run"`.
  - Returns `said` if `script` is missing or false.
  - **If** `options?.skipRun`:
    - Calls `said.push([true, "skipped", "tests skipped (--skip-tests): running test suite separatel…`.
    - Returns `said`.
  - Computes `forwarded` as `!dir && options?.runsVitest && forwardedVitest(checking, options.runsVitest)`.
  - **If** `forwarded`:
    - Calls `said.push([true, "tests", `forwarded to ${forwarded}, checked with that package`])`.
    - Returns `said`.
  - Calls `packageManager(root)` (as `manager`).
  - Calls `testInputs(root, mode)` (as `fingerprint`).
  - **If** `fresh` is missing or false and `fingerprint` is present and `hasCompleteTestReceipt(root, mode, fingerprint)`:
    - Calls `said.push([true, "tests", "pass: the test runner recorded success for these inputs"])`.
    - Returns `said`.
  - Computes `runTests` as `async (): Promise<Reported<"tests">> => { const { NODE_TEST_CONTEXT: _, ...env } = …`.
  - **If** `fingerprint` is missing:
    - Calls `options?.onUncacheable?.()`.
    - Calls `said.push(await runTests())`.
    - Returns `said`.
  - Awaits `import("../cache.ts")` (as `{ withTestsTools }`).
  - Calls `packageRunsFormalTools(root, "tests")` (as `runsTools`).
  - Calls `said.push(await withTestsTools(runsTools, () => remember(fingerprint, runTests, ([ok]) …`.
  **If `error (e)` occurs:**
    - Throws `e` if `e instanceof InstallationChanged`.
    - Calls `said.push([false, "tests", (e as Error).message])`.
- Returns `said`.

*Source: [check.ts:162–256](../../../../../packages/vibestack/src/testing/check.ts#L162-L256)*

### `addVitest(root)`

Set a package up to run test/ with Vitest, as `spec init` does, and say what was added.

*Takes `root: string`; returns `string`.*

- Calls `manifest(root)` (as `json`).
- Calls `writeWhole(path.join(root, "package.json"), JSON.stringify({ ...json, scripts: { ...jso…`.
- Computes `config` as `!fs.readdirSync(root).some((f) => /^vitest\.config\.[cm]?[jt]s$/.test(f))`.
- If `config`, calls `writeWhole(path.join(root, "vitest.config.ts"), VITEST_CONFIG)`.
- Returns ``test/ had nothing to run it: added "test": "vitest run" to package.json${config ? ", and…`.

*Source: [check.ts:259–265](../../../../../packages/vibestack/src/testing/check.ts#L259-L265)*

### `reaches(quoted)`

What a module import reaches: generated code, a test library, or anything else (the shell, a service, a helper).

*Takes `quoted: string`; returns `"gen" | "library" | "outside"`.*

Calls `quoted.replace(/^["'`]|["'`]$/g, "")` (as `module`), then returns `/(?:^|\/)gen\//.test(module) ? "gen" : /^(?:vitest|@vitest\/.+|@effect\/vitest|effect(?:\…`.

*Source: [check.ts:268–271](../../../../../packages/vibestack/src/testing/check.ts#L268-L271)*

### `citationsInSpan(spans, start, end)`

*Takes `spans: ReturnType<typeof fileCitationSpans>`, `start: number`, `end: number`; returns `Citation[]`.*

- Computes `citations` as `[]`.
- Returns `citations` if `spans.length` is missing or false or `start` is at least `end`.
- Computes `lo` as `0`.
- Computes `hi` as `spans.length`.
- **For lo < hi:**
  - Computes `mid` as `(lo + hi) >> 1`.
  - **If** `spans[mid].start` is below `start`:
    - Updates `lo = mid + 1`.
  - **Otherwise:**
    - Updates `hi = mid`.
- **For lo < spans.length && spans[lo].end <= end:**
  - Calls `citations.push(spans[lo++].citation)`.
- Returns `citations`.

*Source: [check.ts:273–285](../../../../../packages/vibestack/src/testing/check.ts#L273-L285)*

### `readTests(text, file, specDir)`

The tests of one file, each as its line, whether it reaches only generated code and whether a citation covers it; `generated` when the file imports nothing but gen/ and test libraries. A test is a call of `it` or `test` and what it calls in the same file; it is covered by a citation in it, on the `describe` or layer around it, or in the file's header. Nothing, if the file cannot be read as tokens.

*Takes `text: string`, `file: string`, `specDir: string`; returns `{ generated: boolean; tests: { line: number; generatedOnly: boolean; cited: boolean; empty: boolean; }[]; citations: Citation[]; } | undefined`.*

- Calls `tokenize(text, file)` (as `tokens`).
- Returns `undefined` if `tokens` is missing or false.
- Computes `word` as `(i: number) => /^[A-Za-z_$][\w$]*$/.test(tokens[i]?.text ?? "")`.
- Calls `scriptTests(tokens)` (as `{ blocks, close, statements }`).
- Computes `lineStarts` as `[0]`.
- **For let p = text.indexOf("\n"); p !== -1; p = text.indexOf("\n", p + 1):**
  - Calls `lineStarts.push(p + 1)`.
- Computes `lineOf` as `(pos: number) => { let lo = 0; let hi = lineStarts.length - 1; while (lo < hi) { co…`.
- Computes `bound` as `new Map<string, ReturnType<typeof reaches>>()`.
- Computes `helpers` as `new Map<string, { from: number; to: number }>()`.
- Computes `header` as `text.length`.
- **For const s of statements:**
  - Computes `i` as `s.from`.
  - **If** `tokens[i].text` is "import" and `tokens[i + 1]?.text` is not "(":
    - If `tokens[i + 1]?.text` is "type", reads `continue;`.
    - Computes `fromAt` as `-1`.
    - **For let j = i + 1; j <= s.to; j++:**
      - **If** `tokens[j].depth` is `0` and `tokens[j].text` is "from" and `/^["']/.test(tokens[j + 1]?.text ?? "")`:
        - Updates `fromAt = j`.
        - Reads `break;`.
    - Computes `module` as `tokens[fromAt < 0 ? i + 1 : fromAt + 1]?.text`.
    - If `module` is missing or false, reads `continue;`.
    - **For let j = i + 1; j < (fromAt < 0 ? i : fromAt); j++:**
      - If `!word(j)` or `["type", "as"].includes(tokens[j].text)` or `tokens[j + 1]?.text` is "as", reads `continue;`.
      - Computes `imported` as `tokens[j - 1]?.text === "as" ? j - 2 : j`.
      - If `tokens[imported - 1]?.text` is not "type", saves `tokens[j].text` in `bound`.
    - If `fromAt` is below `0`, updates `Stores ``import ${module}`` → `reaches(module)` in `bound``.
    - Reads `continue;`.
  - Updates `header = Math.min(header, tokens[s.from].pos)`.
  - **For i < tokens.length && ["export", "default", "declare", "asyn…:**
    - Increments `i`.
  - If `i` is at least `tokens.length`, reads `continue;`.
  - Calls `close(i + 1)` (as `end`).
  - Computes `declares` as `["function", "class"].includes(tokens[i].text) ? [tokens[i + 1]?.text === "*" ? i +…`.
  - **For const d of declares:**
    - If `d` is below `tokens.length`, saves `tokens[d].text` in `helpers`.
- Computes `firstBlockAtOrAfter` as `(from: number) => { let lo = 0; let hi = blocks.length; while (lo < hi) { const mid…`.
- Computes `enclosingStatement` as `(b: { from: number; to: number }) => { if (!statements.length) return undefined; le…`.
- Computes `innerCache` as `new Map<object, number>()`.
- Computes `inner` as `(r: { from: number; to: number }) => { let end = innerCache.get(r); if (end !== und…`.
- Calls `fileCitationSpans(file, text, specDir, { tokens, blocks })` (as `citationSpans`).
- Computes `spanRange` as `(from: number, to: number): [number, number] => [tokens[from].pos, to < tokens.leng…`.
- Calls `citationsInSpan(citationSpans, 0, header)` (as `headerCitations`).
- Computes `rangeCitations` as `new Map<object, Citation[]>()`.
- Computes `citationsFor` as `(r: { from: number; to: number }) => { let citations = rangeCitations.get(r); if (!…`.
- Computes `dynamicModule` as `(i: number) => { if (!["import", "require"].includes(tokens[i].text) || tokens[i + …`.
- Computes `collectSpan` as `(from: number, to: number, named: Set<string>, onHelper: (helper: { from: number; t…`.
- Computes `helperSummary` as `new Map<object, Set<string>>()`.
- Computes `summarizeHelper` as `(h: { from: number; to: number }): Set<string> => { const cached = helperSummary.ge…`.
- Computes `imported` as `[...bound.values()]`.
- Computes `generated` as `imported.includes("gen") && !imported.includes("outside") && !tokens.some((_, i) =>…`.
- Computes `activeBlocks` as `[]`.
- Computes `citations` as `new Set<Citation>()`.
- Calls `blocks.flatMap((b) => { let writeIdx = 0; for (let k = 0; k < activeBlocks.length; k++)…` (as `results`).
- Returns `{ generated, tests: results, citations: [...citations] }`.

*Source: [check.ts:293–456](../../../../../packages/vibestack/src/testing/check.ts#L293-L456)*

### `readTestsCached(absFile, relFile, specDir)`

*Takes `absFile: string`, `relFile: string`, `specDir: string`; returns `{ result: ReadTestsResult; lines: number; }`.*

- Calls `fileStampText(absFile)` (as `st`).
- Computes `key` as ``${absFile}\0${specDir}``.
- **If** `st` is present:
  - Calls `readTestsCache.get(key)` (as `hit`).
  - Returns `hit` if `hit` and `hit.stamp` is `st`.
- Calls `readFileWithDigest(absFile)` (as `{ text }`).
- Calls `readTests(text, relFile, specDir)` — The tests of one file, each as its line, whether it reaches only generated code and whether a citation covers it; `generated` when the file imports nothing but gen/ and test libraries. A test is a call of `it` or `test` and what it calls in the same file; it is covered by a citation in it, on the `describe` or layer around it, or in the file's header. Nothing, if the file cannot be read as tokens. (as `result`).
- Computes `lines` as `text.split("\n").length`.
- **If** `st` is present:
  - If `readTestsCache.size` is at least `2_048`, removes `readTestsCache.keys().next().value!` from `readTestsCache`.
  - Saves `key` in `readTestsCache`.
- Returns `{ result, lines }`.

*Source: [check.ts:462–477](../../../../../packages/vibestack/src/testing/check.ts#L462-L477)*

### `typeScriptTestCitations(absFile, relFile, specDir)`

*Takes `absFile: string`, `relFile: string`, `specDir: string`; returns `readonly Citation[]`.*

Returns `readTestsCached(absFile, relFile, specDir).result?.citations ?? []`.

*Source: [check.ts:479–481](../../../../../packages/vibestack/src/testing/check.ts#L479-L481)*

### `driverImportsCached(root, driverFiles)`

*Takes `root: string`, `driverFiles: readonly string[]`; returns `string[]`.*

- Returns `[]` if `driverFiles.length` is missing or false.
- Calls `JSON.stringify([tsconfigChain(root), fileDigestIfExists(path.join(root, "package.json")…` (as `cfgSig`).
- Computes `uncached` as `[]`.
- Computes `results` as `new Map<string, string[]>()`.
- Computes `stamps` as `new Map<string, string>()`.
- **For const file of driverFiles:**
  - Calls `path.join(root, file)` (as `abs`).
  - Calls `fileStampText(abs)` (as `st`).
  - Computes `key` as ``${abs}\0${cfgSig}``.
  - Computes `hit` as `st !== undefined ? driverImportsCache.get(key) : undefined`.
  - **If** `hit` and `hit.stamp` is `st`:
    - Saves `file` in `results`.
  - **Otherwise:**
    - If `st` is present, saves `file` in `stamps`.
    - Calls `uncached.push([file, readFileWithDigest(abs).text])`.
- **If** `uncached.length`:
  - Calls `driverImports(root, uncached)` — Each place a `test/drivers/` module of the package `root` imports or re-exports `gen/` as a value, as `file:line: module`. (as `found`).
  - Computes `byFile` as `new Map<string, string[]>()`.
  - **For const [file] of uncached:**
    - Saves `file` in `byFile`.
  - **For const item of found:**
    - Calls `item.indexOf(":")` (as `colon`).
    - Computes `file` as `colon >= 0 ? item.slice(0, colon) : ""`.
    - Calls `byFile.get(file)?.push(item)`.
  - **For const [file, problems] of byFile:**
    - Saves `file` in `results`.
    - Calls `stamps.get(file)` (as `st`).
    - **If** `st` is present:
      - If `driverImportsCache.size` is at least `1_024`, removes `driverImportsCache.keys().next().value!` from `driverImportsCache`.
      - Updates `Stores ``${path.join(root, file)}\0${cfgSig}`` → `{ stamp: st, problems }` in `driverImportsCache``.
- Returns the result of `driverFiles.flatMap((file) => results.get(file) ?? [])`.

*Source: [check.ts:483–520](../../../../../packages/vibestack/src/testing/check.ts#L483-L520)*

### `testRules(checking, dir, specs, codeFiles, specDir)`

The rules a package's tests are held to (AGENTS.md, "Tests"): each reaches past generated code, which the spec proves, and cites what it serves. Beside them, notes: test files to consolidate, and specs of this package that its src/ may shell but that no test or driver checks.

*Takes `checking: string`, `dir: string`, `specs: Spec[]`, `codeFiles: readonly string[]`, `specDir: string`; returns `Reported<"tests">[]`.*

- Calls `codeFiles.filter((file) => isTestFile(file) && /\.(?:[cm]?[jt]sx?|vibex?)$/.test(file))` (as `testFiles`).
- Calls `path.join(checking, dir)` (as `root`).
- Computes `generatedOnly` as `[]`.
- Computes `uncited` as `[]`.
- Computes `empty` as `[]`.
- Computes `checked` as `new Set<string>()`.
- Computes `said` as `[]`.
- **For const file of testFiles:**
  - Calls `readTestsCached(path.join(root, file), file, specDir)` (as `{ result: read, lines }`).
  - **For const { spec } of read?.citations ?? []:**
    - Calls `checked.add(spec)`.
  - If `read?.generated`, calls `generatedOnly.push(`${dir}${file}: imports nothing but gen/ and test libraries`)`.
  - **For const t of read?.tests ?? []:**
    - If `t.generatedOnly` and `!read!.generated`, calls `generatedOnly.push(`${dir}${file}:${t.line}`)`.
    - If `t.empty`, calls `empty.push(`${dir}${file}:${t.line}`)`.
    - If `t.cited` is missing or false, calls `uncited.push(`${dir}${file}:${t.line}`)`.
  - If `lines` is at least `15_000`, calls `said.push([true, "tests", `note: ${dir}${file} has ${lines} lines; at 15,000, consolida…`.
- If `generatedOnly.length`, calls `said.push([false, "tests", `${generatedOnly.length} tests touch only generated code, wh…`.
- If `empty.length`, calls `said.push([false, "tests", `${empty.length} tests have no body: exercise the cited stor…`.
- If `uncited.length`, calls `said.push([false, "tests", `${uncited.length} tests cite no story or rule: cite the one…`.
- Calls `codeFiles.filter((file) => SUBDIR_VITEST_CONFIG_NAMES.includes(path.posix.basename(file…` (as `runners`).
- Computes `groups` as `new Map<string, string[]>()`.
- **For const f of testFiles:**
  - Computes `key` as ``${runners.find((prefix) => f.startsWith(prefix)) ?? ""} ${/\.browser\.(?:spec|test…`.
  - Saves `key` in `groups`.
- **For const group of groups.values():**
  - If `group.length` exceeds `1`, calls `said.push([true, "tests", `note: ${group.join(", ")} run in one runner, in one language…`.
- **If** `fs.existsSync(path.join(root, "src"))`:
  - Calls `packageScripts(root)` (as `scripts`).
  - Calls `specBelongsTo(checking, dir, specDir)` (as `belongs`).
  - Calls `specs.filter((s) => s.stories.length && !isStd(s.file) && !isKind(s) && belongs(s.file)…` (as `unchecked`).
  - If `unchecked.length`, calls `said.push([true, "tests", `note: no test or driver checks ${unchecked.map((s) => s.file…`.
- Returns `said`.

*Source: [check.ts:527–567](../../../../../packages/vibestack/src/testing/check.ts#L527-L567)*

### `driverImports(root, entries)`

Each place a `test/drivers/` module of the package `root` imports or re-exports `gen/` as a value, as `file:line: module`.

*Takes `root: string`, `entries: readonly (readonly [string, string])[]`; returns `string[]`.*

- Returns `[]` if `entries.length` is missing or false.
- Calls `tsApi()` (as `ts`).
- Calls `ts.findConfigFile(root, ts.sys.fileExists)` (as `config`).
- Computes `options` as `{ module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNex…`.
- Calls `ts.createModuleResolutionCache(root, (file) => file, options)` (as `cache`).
- Returns the result of `entries.flatMap(([file, text]) => { const source = ts.createSourceFile(path.resolve(roo…`.

*Source: [check.ts:570–623](../../../../../packages/vibestack/src/testing/check.ts#L570-L623)*

### `readCargoPkgNameFromDir(dir)`

*Takes `dir: string`; returns `string | undefined`.*

Returns the result of `readCargoPackageName(path.join(dir, "Cargo.toml"))`.

*Source: [check.ts:661](../../../../../packages/vibestack/src/testing/check.ts#L661)*

### `stripLineCommentsByExt(lines, ext)`

*Takes `lines: readonly string[]`, `ext: string`; returns `string[]`.*

- If `ext` is ".java" or `ext` is ".kt", returns the result of `jvmSource(lines.join("\n")).code.split("\n")`.
- If `ext` is ".rs", returns the result of `rustCodeLines(lines.join("\n"))`.
- Returns `scanPythonLines(lines).code` if `ext` is ".py".
- Computes `out` as `[]`.
- Computes `inBlock` as `false`.
- **For const raw of lines:**
  - Computes `cur` as `raw`.
  - **If** `inBlock`:
    - Calls `cur.indexOf("*/")` (as `end`).
    - **If** `end` is below `0`:
      - Calls `out.push("")`.
      - Reads `continue;`.
    - Updates `cur = cur.slice(end + 2)`.
    - Updates `inBlock = false`.
  - Updates `cur = cur.replace(/\/\*[\s\S]*?\*\//g, " ")`.
  - Calls `cur.indexOf("/*")` (as `open`).
  - **If** `open` is at least `0`:
    - Updates `cur = cur.slice(0, open)`.
    - Updates `inBlock = true`.
  - Calls `cur.indexOf("//")` (as `slash`).
  - If `slash` is at least `0`, updates `cur = cur.slice(0, slash)`.
  - Calls `out.push(cur)`.
- Returns `out`.

*Source: [check.ts:663–688](../../../../../packages/vibestack/src/testing/check.ts#L663-L688)*

### `parsePolyglotTestFunctions(lines, ext, code)`

*Takes `lines: readonly string[]`, `ext: string`, `code: readonly string[]`; returns `PolyglotTestFn[]`.*

- Computes `fns` as `[]`.
- **If** `ext` is ".rs":
  - **For const span of scanRustTestFns(lines, code):**
    - Calls `fns.push({ ...span, line: span.startLine })`.
  - Returns `fns`.
- If `ext` is ".py", returns the result of `scanPythonTestDefs(lines, code).map((s) => ({ ...s, line: s.startLine }))`.
- **If** `ext` is ".sol":
  - **For let i = 0; i < lines.length; i += 1:**
    - Calls `/^\s*function\s+((?:test|invariant)[A-Za-z0-9_]*)\s*\(/.exec(lines[i]!)` (as `m`).
    - If `m`, calls `fns.push({ name: m[1]!, line: i + 1, endLine: findCodeBraceBlockEnd(lines, i, ext) })`.
  - Returns `fns`.
- **If** `ext` is ".kt" or `ext` is ".java":
  - Calls `code.map((line) => /^\s*package\s+([\w.]+)/.exec(line)?.[1]).find(Boolean)` (as `pkg`).
  - Computes `disabled` as `false`.
  - Computes `test` as `false`.
  - Computes `owner` as `undefined`.
  - **For const [i, raw] of code.entries():**
    - Calls `raw.trim()` (as `line`).
    - If `line` is missing or false, reads `continue;`.
    - Calls `line.replace(/^(?:@[\w.]+(?:\([^)]*\))?\s*)+/, (annotations) => { test ||= /@(?:[\w.]+\…` (as `declaration`).
    - If `declaration` is missing or false, reads `continue;`.
    - Calls `/^(?:(?:public|internal|open|final|abstract)\s+)*class\s+(\w+)/.exec(declaration)` (as `cls`).
    - **If** `cls` and `owner` is missing or false or `i` is at least `owner.end`:
      - Updates `owner = { name: pkg ? pkg + "." + cls[1] : cls[1]!, end: findCodeBr…`.
    - **Otherwise:**
      - **If** `owner` and `i` is below `owner.end` and `test`:
        - Calls `/^(?:(?:public|internal|override|suspend|final)\s+)*(?:fun|void)\s+([A-Za-z_]\w*|`[^`]+…` (as `fn`).
        - **If** `fn`:
          - Calls `fn[1]!.replaceAll("`", "")` (as `name`).
          - Computes `endLine` as `/\)\s*=/.test(declaration) ? i + 1 : findCodeBraceBlockEnd(code, i, ext)`.
          - Calls `fns.push({ name: owner.name + "." + name, line: i + 1, endLine, inactive: disabled || o…`.
    - Updates `test = disabled = false`.
  - Returns `fns`.
- **If** `ext` is ".swift":
  - Computes `annotatedRe` as `/^(?:(?:public|internal|private|override|async)\s+)*func\s+([A-Za-z_][A-Za-z0-9_]*)…`.
  - Computes `unannotatedRe` as `/^(?:(?:public|internal|private|override|async)\s+)*func\s+(test[A-Za-z0-9_]*)\s*\(/`.
  - Computes `sawTestAttr` as `false`.
  - **For let i = 0; i < lines.length; i += 1:**
    - Calls `lines[i]!.trim()` (as `trimmed`).
    - **If** `/^@Test\b/.test(trimmed)`:
      - Updates `sawTestAttr = true`.
      - Reads `continue;`.
    - Computes `m` as `sawTestAttr ? annotatedRe.exec(trimmed) : unannotatedRe?.exec(trimmed)`.
    - **If** `m`:
      - Calls `fns.push({ name: m[1]!, line: i + 1, endLine: findCodeBraceBlockEnd(lines, i, ext) })`.
      - Updates `sawTestAttr = false`.
    - **Otherwise:**
      - If `trimmed` and `!trimmed.startsWith("@")` and `!trimmed.startsWith("//")`, updates `sawTestAttr = false`.
- Returns `fns`.

*Source: [check.ts:690–752](../../../../../packages/vibestack/src/testing/check.ts#L690-L752)*

### `rustInlineModules(code)`

*Takes `code: readonly string[]`; returns `{ start: number; body: number; end: number; }[]`.*

- Computes `modules` as `[]`.
- **For let i = 0; i < code.length; i++:**
  - If `!/^\s*#\s*\[\s*cfg\s*\(\s*test\s*\)\s*\]/.test(code[i]!)`, reads `continue;`.
  - Computes `j` as `i`.
  - **For j < code.length && /^\s*(?:#\s*\[[^\]]*\]\s*)?$/.test(code[…:**
    - Increments `j`.
  - If `j` is at least `code.length` or `!/^(?:\s*#\s*\[[^\]]*\])*\s*(?:pub(?:\([^)]*\))?\s+)?mod\s+\w+\s*(?:\{|$)/.test(code[j]!)`, reads `continue;`.
  - Calls `findCodeBraceBlockEnd(code, j, ".rs")` (as `end`).
  - Calls `modules.push({ start: i + 1, body: j + 2, end })`.
  - Updates `i = end - 1`.
- Returns `modules`.

*Source: [check.ts:754–766](../../../../../packages/vibestack/src/testing/check.ts#L754-L766)*

### `classifyPolyglotImports(codeLines, ext, genCrateName, appCrateNames)`

*Takes `codeLines: readonly string[]`, `ext: string`, `genCrateName: string | undefined`, `appCrateNames: ReadonlySet<string>`; returns `{ hasGen: boolean; hasOutside: boolean; }`.*

- Computes `hasGen` as `false`.
- Computes `hasOutside` as `false`.
- Computes `isGenCrate` as `(crate: string) => crate === "gen" || crate === genCrateName || crate.endsWith("_ge…`.
- **If** `ext` is ".rs":
  - Calls `codeLines.join("\n")` (as `joined`).
  - **For const m of joined.matchAll(/\b(?:use|extern\s+crate)\s+(?:::…:**
    - Computes `crate` as `m[1]`.
    - **If** `isGenCrate(crate)`:
      - Updates `hasGen = true`.
    - **Otherwise:**
      - **If** `appCrateNames` already contains `crate` or `crate` is "crate" or `crate` is "super" or `crate` is "self":
        - Updates `hasOutside = true`.
      - **Otherwise:**
        - If `RUST_STD_AND_TEST_CRATES` does not contain `crate`, updates `hasOutside = true`.
  - **For const m of joined.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\s*::/…:**
    - Computes `crate` as `m[1]`.
    - **If** `isGenCrate(crate)`:
      - Updates `hasGen = true`.
    - **Otherwise:**
      - If `appCrateNames` already contains `crate`, updates `hasOutside = true`.
  - Returns `{ hasGen, hasOutside }`.
- **If** `ext` is ".py":
  - **For const { module } of pythonImports(codeLines):**
    - Computes `top` as `module.split(".")[0]`.
    - **If** `top` is "gen":
      - Updates `hasGen = true`.
    - **Otherwise:**
      - If `PYTHON_STD_AND_TEST_MODS` does not contain `top`, updates `hasOutside = true`.
  - Returns `{ hasGen, hasOutside }`.
- **If** `ext` is ".sol":
  - **For const line of codeLines:**
    - Calls `/^\s*import\s+(?:[^"']*\s+from\s+)?["']([^"']+)["']/.exec(line)` (as `m`).
    - If `m` is missing or false, reads `continue;`.
    - Computes `spec` as `m[1]`.
    - **If** `/(?:^|\/)gen\//.test(spec)`:
      - Updates `hasGen = true`.
    - **Otherwise:**
      - **If** `/^(?:forge-std|ds-test|@?openzeppelin|solmate|solady)\//.test(spec)`:
        - Reads `continue;`.
      - **Otherwise:**
        - Updates `hasOutside = true`.
  - Returns `{ hasGen, hasOutside }`.
- **If** `ext` is ".swift":
  - **For const line of codeLines:**
    - Calls `/^\s*(?:@testable\s+)?import\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(line)` (as `m`).
    - If `m` is missing or false, reads `continue;`.
    - Computes `mod` as `m[1]`.
    - **If** `mod` is "Gen" or `mod.endsWith("Gen")`:
      - Updates `hasGen = true`.
    - **Otherwise:**
      - If `SWIFT_STD_AND_TEST_MODS` does not contain `mod`, updates `hasOutside = true`.
  - Returns `{ hasGen, hasOutside }`.
- **If** `ext` is ".kt":
  - **For const line of codeLines:**
    - Calls `/^\s*import\s+([A-Za-z_][A-Za-z0-9_.*]*)/.exec(line)` (as `m`).
    - If `m` is missing or false, reads `continue;`.
    - Computes `pkg` as `m[1]`.
    - **If** `pkg.startsWith("gen.")` or `pkg.includes(".gen.")`:
      - Updates `hasGen = true`.
    - **Otherwise:**
      - **If** `/^(?:org\.junit\.|kotlin\.|kotlinx\.|java\.|javax\.|io\.mockk\.|com\.google\.common\.truth\.)/.test(pkg)`:
        - Reads `continue;`.
      - **Otherwise:**
        - Updates `hasOutside = true`.
- Returns `{ hasGen, hasOutside }`.

*Source: [check.ts:768–839](../../../../../packages/vibestack/src/testing/check.ts#L768-L839)*

### `isSkippableLeadingLine(trimmed, ext)`

*Takes `trimmed: string`, `ext: string`; returns `boolean`.*

- Returns `true` if `trimmed` is missing or false.
- If `ext` is ".kt" or `ext` is ".java" and `trimmed.startsWith("@")`, returns the result of `/^(?:@[\w.]+(?:\([^)]*\))?\s*)+$/.test(trimmed)`.
- Returns `trimmed.startsWith("#") || trimmed.startsWith("@")` if `ext` is ".py".
- Returns `trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*") || /^#\s*…` if `ext` is ".rs".
- Returns `trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*") || trimme…`.

*Source: [check.ts:841–847](../../../../../packages/vibestack/src/testing/check.ts#L841-L847)*

### `readPolyglotSourceLines(ownerRoot, file)`

*Takes `ownerRoot: string`, `file: string`; returns `{ ext: string; rawLines: string[]; codeLines: string[]; }`.*

Calls `path.extname(file).toLowerCase()` (as `ext`), calls `readFileWithDigest(path.join(ownerRoot, file)).text.split(/\r?\n/)` (as `rawLines`), and returns `{ ext, rawLines, codeLines: stripLineCommentsByExt(rawLines, ext) }`.

*Source: [check.ts:849–853](../../../../../packages/vibestack/src/testing/check.ts#L849-L853)*

### `configuredPolyglotDrivers(ownerRoot, owner, members)`

*Takes `ownerRoot: string`, `owner: ResolvedOwnerConfig`, `members: readonly string[]`; returns `ReadonlySet<string>`.*

- Computes `files` as `new Set<string>()`.
- **For const { command, cwd } of Object.values(owner.drivers):**
  - Calls `parseCargoRunCommand(command)` (as `cargo`).
  - **If** `cargo`:
    - Calls `cargo.buildArgs.findIndex((arg) => arg === "-p" || arg === "--package")` (as `pkg`).
    - Computes `name` as `pkg < 0 ? undefined : cargo.buildArgs[pkg + 1]?.replaceAll("-", "_")`.
    - Calls `path.posix.join(cwd, cargo.manifestPath ? path.posix.dirname(cargo.manifestPath) : ".")` (as `scope`).
    - **For const dir of ["", ...members]:**
      - If `scope` is not "." and `scope` is not `dir` and `!dir.startsWith(scope + "/")`, reads `continue;`.
      - Calls `readCargoPkgNameFromDir(path.join(ownerRoot, dir))` (as `crate`).
      - If `name` and `crate` is not `name`, reads `continue;`.
      - If `crate` is `cargo.binName.replaceAll("-", "_")`, calls `files.add(path.posix.join(dir, "src/main.rs"))`.
      - Calls `files.add(path.posix.join(dir, "src/bin", cargo.binName + ".rs"))`.
      - Calls `files.add(path.posix.join(dir, "src/bin", cargo.binName, "main.rs"))`.
  - **Otherwise:**
    - Calls `parseCommandString(command)` (as `parsed`).
    - If `parsed` is missing or false, reads `continue;`.
    - Calls `[parsed.command, ...parsed.args].find((arg) => arg.endsWith(".py"))` (as `script`).
    - If `script`, calls `files.add(path.posix.join(cwd, script))`.
    - Calls `parsed.args.indexOf("-m")` (as `moduleIndex`).
    - Computes `module` as `moduleIndex < 0 ? undefined : parsed.args[moduleIndex + 1]`.
    - **If** `module` and `/^[\w.]+$/.test(module)`:
      - **For const dir of ["", "src"]:**
        - Calls `files.add(path.posix.join(cwd, dir, module.replaceAll(".", "/") + ".py"))`.
- Removes any entries from `files` where `file.startsWith("../")` or `path.isAbsolute(file)` or `!fs.statSync(path.join(ownerRoot, file), { throwIfNoEntry: false })?.isFile()`.
- Returns `files`.

*Source: [check.ts:855–891](../../../../../packages/vibestack/src/testing/check.ts#L855-L891)*

### `checkPolyglotDriverOracle(ownerRoot, driverFiles, genCrateName)`

*Takes `ownerRoot: string`, `driverFiles: readonly string[]`, `genCrateName: string | undefined`; returns `string[]`.*

- Computes `problems` as `[]`.
- **For const file of driverFiles:**
  - Calls `readPolyglotSourceLines(ownerRoot, file)` (as `{ ext, codeLines }`).
  - **If** `ext` is ".rs":
    - **For const issue of rustOracleIssues(codeLines, genCrateName):**
      - Calls `problems.push(file + ":" + issue)`.
  - **Otherwise:**
    - **If** `ext` is ".py":
      - **For const { line, module } of pythonImports(codeLines):**
        - If `!/^gen(?:\.|$)/.test(module)` or `/^gen\.\w*_conformance$/.test(module)`, reads `continue;`.
        - Calls `problems.push(`${file}:${line}: imports oracle module ${module}. Import the runner from…`.
    - **Otherwise:**
      - **If** `ext` is ".sol":
        - **For let i = 0; i < codeLines.length; i += 1:**
          - Computes `line` as `codeLines[i]`.
          - Calls `/^\s*import\s+(?:[^"']*\s+from\s+)?["']([^"']+)["']/.exec(line)` (as `m`).
          - If `m` and `/(?:^|\/)gen\//.test(m[1]!)` and `!/(?:^|\/)I[A-Z]\w*\.sol$|ConformanceBase\.t\.sol$/.test(m[1]!)`, calls `problems.push(`${file}:${i + 1}: imports oracle ${m[1]}`)`.
      - **Otherwise:**
        - **If** `ext` is ".swift" or `ext` is ".kt":
          - **For let i = 0; i < codeLines.length; i += 1:**
            - Computes `line` as `codeLines[i]`.
            - If `/\bgen\b.*\b(?:step|enabled|inv|initial)\b/.test(line)`, calls `problems.push(`${file}:${i + 1}: references gen oracle directly`)`.
- Returns `problems`.

*Source: [check.ts:893–928](../../../../../packages/vibestack/src/testing/check.ts#L893-L928)*

### `collectCargoWorkspaceMembers(root, ownerRoot, dirPrefix)`

*Takes `root: string`, `ownerRoot: string`, `dirPrefix: string`; returns `string[]`.*

- Computes `normRel` as `(rel: string) => rel.replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "")`.
- Computes `declaredOwners` as `new Set<string>()`.
- **Tries the following:**
  - **For const ownerDir of Object.values(loadConfig(root).spec.owners):**
    - Calls `normRel(ownerDir)` (as `norm`).
    - If `norm`, calls `declaredOwners.add(norm)`.
  **On failure:** handles it with ``.
- Returns the result of `discoverCargoWorkspaceMembers(ownerRoot, { excludeDirs: declaredOwners, dirPrefix, skip…`.

*Source: [check.ts:930–940](../../../../../packages/vibestack/src/testing/check.ts#L930-L940)*

### `polyglotCacheSig(ownerRoot, specDir, codeFiles, specs, ownerCfg, workspaceMembers)`

*Takes `ownerRoot: string`, `specDir: string`, `codeFiles: readonly string[]`, `specs: readonly Spec[]`, `ownerCfg: ResolvedOwnerConfig`, `workspaceMembers: readonly string[]`; returns `string`.*

- Calls `createHash("sha256")` (as `hash`).
- Calls `hash.update(JSON.stringify(["polyglot-static-v4", specDir, ownerCfg.lang, ownerCfg.driv…`.
- **For const file of codeFiles:**
  - Calls `path.join(ownerRoot, file)` (as `abs`).
  - Calls `hash.update(`${file}\0${fileStampText(abs) ?? fileDigest(abs)}\0`)`.
- **For const dir of ["gen", "", ...workspaceMembers]:**
  - Calls `path.join(ownerRoot, dir, "Cargo.toml")` (as `manifest`).
  - Calls `hash.update(dir + "\0" + (fileStampText(manifest) ?? fileDigestIfExists(manifest)) + "\…`.
- **For const s of specs:**
  - Calls `hash.update(JSON.stringify([ s.file, s.name, s.stories.map((t) => t.title), s.rules.map…`.
- Returns the result of `hash.digest("hex")`.

*Source: [check.ts:944–973](../../../../../packages/vibestack/src/testing/check.ts#L944-L973)*

### `analyzeTestCitations(lines, code, ext, inline, citeLines, genCrateName, appCrateNames)`

*Takes `lines: readonly string[]`, `code: readonly string[]`, `ext: string`, `inline: boolean`, `citeLines: readonly number[]`, `genCrateName: string | undefined`, `appCrateNames: ReadonlySet<string>`; returns `{ fns: PolyglotTestFn[]; active: Set<number>; all: Set<number>; byCitation: Map<number, string[]>; uncited: number[]; inactive: number[]; fileGenerated: boolean; generated: number…`.*

- Calls `parsePolyglotTestFunctions(lines, ext, code)` (as `fns`).
- Computes `modules` as `inline ? rustInlineModules(code) : []`.
- Calls `classifyPolyglotImports(code, ext, genCrateName, appCrateNames)` (as `{ hasGen, hasOutside }`).
- Computes `fileGenerated` as `hasGen && !hasOutside && !inline`.
- Computes `isGenerated` as `!hasGen || fileGenerated ? undefined : ext === ".py" ? pythonTestReach(code, PYTHON…`.
- Computes `generated` as `[]`.
- Computes `active` as `new Set<number>()`.
- Computes `byCitation` as `new Map<number, string[]>()`.
- Computes `all` as `new Set<number>()`.
- Computes `uncited` as `[]`.
- Computes `inactive` as `[]`.
- Computes `leading` as `(line: number) => { while (line > 1 && isSkippableLeadingLine(lines[line - 2]!.trim…`.
- Computes `headerEnd` as `(at: number) => { while (at <= lines.length && isSkippableLeadingLine(lines[at - 1]…`.
- Computes `fileHeader` as `!inline && fns.length ? Math.min(headerEnd(1), leading(fns[0]!.attrLine ?? fns[0]!.…`.
- **For const mod of modules:**
  - Calls `leading(mod.start)` (as `start`).
  - **For const ln of citeLines:**
    - If `ln` is at least `start` and `ln` is at most `mod.end`, calls `all.add(ln)`.
- **For const fn of fns:**
  - Calls `leading(fn.attrLine ?? fn.line)` (as `start`).
  - Calls `modules.find((m) => m.body <= fn.line && m.end >= fn.line)` (as `mod`).
  - Computes `first` as `mod && fns.find((f) => f.line >= mod.body)`.
  - Computes `modHead` as `first && mod ? Math.min(headerEnd(mod.body), leading(first.attrLine ?? first.line))…`.
  - Computes `modStart` as `mod ? leading(mod.start) : 0`.
  - Calls `citeLines.filter((ln) => ln < fileHeader || (ln >= modStart && ln < modHead) || (ln >= …` (as `bound`).
  - **For const ln of bound:**
    - Calls `all.add(ln)`.
  - **If** `fn.inactive`:
    - Calls `inactive.push(fn.line)`.
    - Reads `continue;`.
  - If `bound.length` is missing or false, calls `uncited.push(fn.line)`.
  - If `fileGenerated`, reads `continue;`.
  - **If** `isGenerated?.(fn.line, fn.endLine)`:
    - Calls `generated.push(fn.line)`.
    - Reads `continue;`.
  - **For const ln of bound:**
    - Calls `active.add(ln)`.
    - Calls `byCitation.get(ln)` (as `list`).
    - **If** `list`:
      - Calls `list.push(fn.name)`.
    - **Otherwise:**
      - Saves `ln` in `byCitation`.
- Returns `{ fns, active, all, byCitation, uncited, inactive, fileGenerated, generated }`.

*Source: [check.ts:975–1037](../../../../../packages/vibestack/src/testing/check.ts#L975-L1037)*

### `polyglotBindings(absFile, relFile, specDir)`

*Takes `absFile: string`, `relFile: string`, `specDir: string`; returns `{ fns: PolyglotTestFn[]; active: Set<number>; all: Set<number>; byCitation: Map<number, string[]>; uncited: number[]; inactive: number[]; fileGenerated: boolean; generated: number…`.*

- Calls `cachedFileCitations(relFile, absFile, specDir).map((row) => Number(row.at.slice(row.at.…` (as `citeLines`).
- Calls `readPolyglotSourceLines(path.dirname(absFile), path.basename(absFile))` (as `{ ext, rawLines, codeLines }`).
- Computes `generated` as `undefined`.
- Computes `appCrates` as `new Set<string>()`.
- **If** `ext` is ".rs":
  - **For let dir = path.dirname(absFil…; dir !== path.dirname(dir); dir = path.dirname(dir):**
    - Calls `readCargoPkgNameFromDir(dir)` (as `name`).
    - If `name`, calls `appCrates.add(name)`.
    - Updates `generated ??= readCargoPkgNameFromDir(path.join(dir, "gen"))`.
    - If `fs.existsSync(path.join(dir, specDir))` or `fs.existsSync(path.join(dir, ".git"))`, reads `break;`.
- Returns the result of `analyzeTestCitations(rawLines, codeLines, ext, ext === ".rs" && !isPolyglotTestFile(rel…`.

*Source: [check.ts:1039–1053](../../../../../packages/vibestack/src/testing/check.ts#L1039-L1053)*

### `polyglotTestNames(absFile, specDir)`

*Takes `absFile: string`, `specDir: string`; returns `ReadonlyMap<number, readonly string[]>`.*

Returns `polyglotBindings(absFile, absFile, specDir).byCitation`.

*Source: [check.ts:1055–1057](../../../../../packages/vibestack/src/testing/check.ts#L1055-L1057)*

### `polyglotTestCitationLines(absFile, relFile, specDir)`

*Takes `absFile: string`, `relFile: string`, `specDir: string`; returns `ReadonlySet<number>`.*

Returns `new Set()` if `POLYGLOT_DRIVER_FILE_RE.test(relFile)`, then returns `polyglotBindings(absFile, relFile, specDir).active`.

*Source: [check.ts:1059–1062](../../../../../packages/vibestack/src/testing/check.ts#L1059-L1062)*

### `rustInlineCitationLines(absFile, relFile, specDir)`

*Takes `absFile: string`, `relFile: string`, `specDir: string`; returns `ReadonlySet<number>`.*

Returns `polyglotBindings(absFile, relFile, specDir).all`.

*Source: [check.ts:1064–1066](../../../../../packages/vibestack/src/testing/check.ts#L1064-L1066)*

### `isPolyglotTestFile(file)`

*Takes `file: string`; returns `boolean`.*

Returns `false` if `!POLYGLOT_EXT_RE.test(file)`, returns `false` if `POLYGLOT_DRIVER_FILE_RE.test(file)` or `SOLIDITY_GEN_BASE_RE.test(file)`, and returns `isTestFile(file) || /(?:^|\/)(?:test_[^/]+|[^/]+_test)\.py$/.test(file) || /^tests?\/.*\.…`.

*Source: [check.ts:1068–1072](../../../../../packages/vibestack/src/testing/check.ts#L1068-L1072)*

### `checkPolyglotTestFiles(root, dir, specs, ownerCfg)`

Enforce all Vibestack static test rules across polyglot owners (`.rs`, `.py`, `.sol`, `.swift`, `.kt`): dangling citations, test-function citations, reach-past-`gen/`, driver oracle isolation, and unchecked-story notes.

*Takes `root: string`, `dir: string`, `specs: readonly Spec[]`, `ownerCfg: ResolvedOwnerConfig`; returns `PolyglotTestCheckResult`.*

- Computes `dirPrefix` as `!dir || dir === "." ? "" : dir.endsWith("/") ? dir : `${dir}/``.
- Computes `ownerRoot` as `dirPrefix ? path.join(root, dirPrefix) : root`.
- Computes `problems` as `[]`.
- Computes `notes` as `[]`.
- Returns `{ problems, notes, citations: [] }` if `!fs.existsSync(ownerRoot)`.
- Computes `specDir` as `loadConfig(root).spec.dir`.
- Calls `collectCargoWorkspaceMembers(root, ownerRoot, dirPrefix)` (as `workspaceMembers`).
- Computes `codeFileSet` as `new Set(packageCode(ownerRoot))`.
- **For const memberRel of workspaceMembers:**
  - **For const file of packageCode(path.join(ownerRoot, memberRel)):**
    - Calls `codeFileSet.add(`${memberRel}/${file}`)`.
- Calls `[...codeFileSet] .sort() .filter((file) => !/(?:^|\/)venv\//.test(file) && !(ownerCfg.l…` (as `codeFiles`).
- Computes `cacheKey` as ``${path.resolve(ownerRoot)}\0${dirPrefix}\0${specDir}``.
- Calls `polyglotCacheSig(ownerRoot, specDir, codeFiles, specs, ownerCfg, workspaceMembers)` (as `sig`).
- Calls `polyglotTestCheckCache.get(cacheKey)` (as `cached`).
- Returns `cached.result` if `cached` and `cached.sig` is `sig`.
- Calls `codeFiles.flatMap((file) => cachedFileCitations(dirPrefix + file, path.join(ownerRoot, …` (as `dirCitations`).
- Calls `missingCitations([...specs], dirCitations)` (as `dangling`).
- If `dangling.length`, calls `problems.push([false, "tests", `${dangling.length} citations name no story or rule of t…`.
- Calls `readCargoPkgNameFromDir(path.join(ownerRoot, "gen"))` (as `genCrateName`).
- Computes `appCrateNames` as `new Set<string>()`.
- Calls `readCargoPkgNameFromDir(ownerRoot)` (as `rootAppCrate`).
- If `rootAppCrate`, calls `appCrateNames.add(rootAppCrate)`.
- **For const memberRel of workspaceMembers:**
  - Calls `readCargoPkgNameFromDir(path.join(ownerRoot, memberRel))` (as `memberCrate`).
  - If `memberCrate`, calls `appCrateNames.add(memberCrate)`.
- Calls `configuredPolyglotDrivers(ownerRoot, ownerCfg, workspaceMembers)` (as `configured`).
- Calls `codeFiles.filter((file) => POLYGLOT_DRIVER_FILE_RE.test(file) || configured.has(file))` (as `driverFiles`).
- Calls `driverFiles.filter((file) => /\.(?:[cm]?[jt]sx?|vibex?)$/.test(file))` (as `tsDrivers`).
- Calls `driverFiles.filter((file) => POLYGLOT_EXT_RE.test(file))` (as `polyDrivers`).
- Computes `oracleIssues` as `[ ...driverImportsCached(ownerRoot, tsDrivers).map((p) => dirPrefix + p), ...checkP…`.
- If `oracleIssues.length`, calls `problems.push([ false, "tests", "a driver imports gen/ oracle logic directly: it must d…`.
- Computes `citationLinesByFile` as `new Map<string, number[]>()`.
- **For const row of dirCitations:**
  - Calls `row.at.lastIndexOf(":")` (as `colon`).
  - If `colon` is at most `0`, reads `continue;`.
  - Calls `row.at.slice(0, colon)` (as `f`).
  - Calls `Number.parseInt(row.at.slice(colon + 1), 10)` (as `lineNum`).
  - If `lineNum` is not finite, reads `continue;`.
  - Computes `list` as `citationLinesByFile.get(f) ?? []`.
  - Calls `list.push(lineNum)`.
  - Saves `f` in `citationLinesByFile`.
- Computes `generatedOnly` as `[]`.
- Computes `uncited` as `[]`.
- Computes `inactive` as `[]`.
- Computes `checkedLines` as `new Set<string>()`.
- **For const file of codeFiles:**
  - Computes `inline` as `!isPolyglotTestFile(file)`.
  - If `inline` and `!file.endsWith(".rs")` or `POLYGLOT_DRIVER_FILE_RE.test(file)`, reads `continue;`.
  - Calls `readPolyglotSourceLines(ownerRoot, file)` (as `{ ext, rawLines, codeLines }`).
  - If `inline` and `!rawLines.some((line) => line.includes("test"))`, reads `continue;`.
  - Computes `label` as `dirPrefix + file`.
  - Computes `citeLines` as `citationLinesByFile.get(label) ?? []`.
  - Calls `analyzeTestCitations(rawLines, codeLines, ext, inline, citeLines, genCrateName, appCrat…` (as `result`).
  - If `inline` and `result.fns.length` is missing or false, reads `continue;`.
  - If `result.fileGenerated`, calls `generatedOnly.push(label + ": imports nothing but gen/ and test libraries")`.
  - **For const line of result.generated:**
    - Calls `generatedOnly.push(label + ":" + line)`.
  - If `result.fns.length` is missing or false and `citeLines.length` is missing or false, calls `uncited.push(label + ":1")`.
  - **For const line of result.uncited:**
    - Calls `uncited.push(label + ":" + line)`.
  - **For const line of result.inactive:**
    - Calls `inactive.push(label + ":" + line)`.
  - **For const line of result.active:**
    - Calls `checkedLines.add(label + ":" + line)`.
- If `inactive.length`, calls `problems.push([false, "tests", inactive.length + " skipped or empty tests cannot cover …`.
- If `generatedOnly.length`, calls `problems.push([ false, "tests", `${generatedOnly.length} tests touch only generated cod…`.
- If `uncited.length`, calls `problems.push([ false, "tests", `${uncited.length} tests cite no story or rule: cite th…`.
- Computes `hasImplDir` as `["src", "Sources", "app/src/main"].some((d) => fs.existsSync(path.join(ownerRoot, d…`.
- **If** `hasImplDir`:
  - Computes `checked` as `new Set(dirCitations.filter((c) => checkedLines.has(c.at)).map((c) => c.spec))`.
  - Calls `specBelongsTo(root, dirPrefix, specDir)` (as `belongs`).
  - Calls `specs.filter((s) => s.stories.length > 0 && !isStd(s.file) && !isKind(s) && belongs(s.f…` (as `unchecked`).
  - If `unchecked.length`, calls `notes.push([ true, "tests", `note: no test or driver checks ${unchecked.map((s) => s.fi…`.
- Computes `result` as `{ problems, notes, citations: dirCitations }`.
- If `polyglotTestCheckCache.size` is at least `512`, removes `polyglotTestCheckCache.keys().next().value!` from `polyglotTestCheckCache`.
- Saves `cacheKey` in `polyglotTestCheckCache`.
- Returns `result`.

*Source: [check.ts:1078–1219](../../../../../packages/vibestack/src/testing/check.ts#L1078-L1219)*
