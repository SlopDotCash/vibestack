# runners.ts

*Source: [packages/vibestack/src/qa/runners.ts](../../../../../packages/vibestack/src/qa/runners.ts) · TypeScript · rev `f8a603bfe15a`*

## Types & Contracts

- **`QaRunnerId`** *(type)* — "vitest" | "cargo" | "pytest" | "foundry" | "swift" | "gradle" · [runners.ts:13](../../../../../packages/vibestack/src/qa/runners.ts#L13)
- **`QaAssertionResult`** *(interface)* — readonly `fullName: string`, readonly `title: string`, readonly `pytestName?: string`, readonly `ancestorTitles?: readonly string[]`, readonly `location?: { readonly line: number; readonly column: number }`, readonly `status: "passed" | "failed" | "skipped"`, readonly `durationMs: number`, readonly `failureMessages: readonly string[]` · [runners.ts:15–24](../../../../../packages/vibestack/src/qa/runners.ts#L15-L24)
- **`QaFileOutcome`** *(interface)* — readonly `passed: boolean`, readonly `durationMs: number`, readonly `messages: readonly string[]`, readonly `assertions: readonly QaAssertionResult[]`, readonly `testResults?: ReadonlyMap<string, "pass" | "fail">` · [runners.ts:26–32](../../../../../packages/vibestack/src/qa/runners.ts#L26-L32)
- **`QaBatchRequest`** *(interface)* — readonly `root: string`, readonly `ownerDir: string`, readonly `ownerRelPrefix: string`, readonly `testFiles: readonly string[]`, readonly `storiesByFile: ReadonlyMap<string, readonly QaStory[]>`, readonly `specDir: string`, readonly `configPath?: string`, readonly `subProject?: string`, readonly `testNamePattern?: string` · [runners.ts:34–44](../../../../../packages/vibestack/src/qa/runners.ts#L34-L44)
- **`QaBatchOutcome`** *(type)* — { readonly runnerId: QaRunnerId; readonly exitCode: number; readonly reportSuccess?: boolean; readonly stdout: string; readonly stderr: string; readonly durati… · [runners.ts:46–55](../../../../../packages/vibestack/src/qa/runners.ts#L46-L55)
- **`QaRunner`** *(interface)* — readonly `id: QaRunnerId`, `matchesFile: boolean`, `runBatch: Promise<QaBatchOutcome>` · [runners.ts:57–61](../../../../../packages/vibestack/src/qa/runners.ts#L57-L61)
- **`SpawnResult`** *(interface)* — readonly `exitCode: number`, readonly `timedOut: boolean`, readonly `stdout: string`, readonly `stderr: string` · [runners.ts:168–173](../../../../../packages/vibestack/src/qa/runners.ts#L168-L173)
- **`PolyglotTestSpan`** *(interface)* — readonly `name: string`, readonly `startLine: number`, readonly `endLine: number` · [runners.ts:266–270](../../../../../packages/vibestack/src/qa/runners.ts#L266-L270)
- **`SpawnAccumulator`** *(interface)* — `overallExit: number`, `anyTimedOut: boolean`, readonly `stdout: string[]`, readonly `stderr: string[]` · [runners.ts:496–501](../../../../../packages/vibestack/src/qa/runners.ts#L496-L501)
- **`VitestJsonAssertionResult`** *(interface)* — --------------------------------------------------------------------------- 1. Vitest Runner --------------------------------------------------------------------------- (`location?: QaAssertionResult["location"]`, `ancestorTitles?: string[]`, `fullName?: string`, `title?: string`, `status?: string`, `duration?: number`, `failureMessages?: string[]`) · [runners.ts:665–673](../../../../../packages/vibestack/src/qa/runners.ts#L665-L673)
- **`VitestJsonFileResult`** *(interface)* — `name?: string`, `status?: string`, `message?: string`, `startTime?: number`, `endTime?: number`, `assertionResults?: VitestJsonAssertionResult[]` · [runners.ts:675–682](../../../../../packages/vibestack/src/qa/runners.ts#L675-L682)
- **`NextestParsedEvent`** *(interface)* — readonly `binaryTarget?: string`, readonly `assertion: QaAssertionResult` · [runners.ts:815–818](../../../../../packages/vibestack/src/qa/runners.ts#L815-L818)
- **`CargoFileTarget`** *(interface)* — readonly `relFile: string`, readonly `localRel: string`, readonly `absFile: string`, readonly `crateDir: string`, readonly `packageName?: string`, readonly `targetKind: "test" | "lib" | "bin" | "all"`, readonly `testTargetName?: string`, readonly `surgicalFns?: readonly string[]`, readonly `ambiguousModule?: string` · [runners.ts:878–888](../../../../../packages/vibestack/src/qa/runners.ts#L878-L888)
- **`CargoCompiledArtifact`** *(interface)* — readonly `executable: string`, readonly `targetName: string`, readonly `targetKinds: readonly string[]`, readonly `srcPath?: string` · [runners.ts:937–942](../../../../../packages/vibestack/src/qa/runners.ts#L937-L942)
- **`FoundryDurationObj`** *(interface)* — --------------------------------------------------------------------------- 4. Foundry Runner (`forge test --json`) --------------------------------------------------------------------------- (`secs?: number`, `nanos?: number`) · [runners.ts:1523–1526](../../../../../packages/vibestack/src/qa/runners.ts#L1523-L1526)
- **`FoundryTestCaseJson`** *(interface)* — `status?: string`, `reason?: string | null`, `duration?: FoundryDurationObj | string | number`, `decoded_logs?: string[]` · [runners.ts:1528–1533](../../../../../packages/vibestack/src/qa/runners.ts#L1528-L1533)
- **`FoundryContractResultJson`** *(interface)* — `duration?: FoundryDurationObj | string | number`, `test_results?: Record<string, FoundryTestCaseJson>` · [runners.ts:1535–1538](../../../../../packages/vibestack/src/qa/runners.ts#L1535-L1538)

## Behavior

### `toPosix(rel)`

*Takes `rel` (`string`); returns `string`.*

Returns the result of `rel.split(path.sep).join("/")`.

*Source: [runners.ts:71–73](../../../../../packages/vibestack/src/qa/runners.ts#L71-L73)*

### `isExecutableFile(candidate)`

*Takes `candidate` (`string`); returns `boolean`.*

- **Tries the following:**
  - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
  - Returns the result of `fs.statSync(candidate).isFile()`.
  **On failure:**
    - Returns `false`.

*Source: [runners.ts:75–82](../../../../../packages/vibestack/src/qa/runners.ts#L75-L82)*

### `assertPathWithinRoot(root, relFile)`

*Takes `root` (`string`) and `relFile` (`string`); returns `string`.*

- Throws `Error` if `relFile` is missing or false or `relFile.includes("\0")` or `path.isAbsolute(relFile)`.
- Calls `fs.realpathSync(path.resolve(root))` (as `canonicalRoot`).
- Calls `path.resolve(canonicalRoot, relFile)` (as `abs`).
- Calls `path.relative(canonicalRoot, abs)` (as `rel`).
- Throws `Error` if `rel` is missing or false or `rel` starts with `".."` or `path.isAbsolute(rel)`.
- **If** `fs.existsSync(abs)`:
  - Calls `fs.realpathSync(abs)` (as `realAbs`).
  - Calls `path.relative(canonicalRoot, realAbs)` (as `realRel`).
  - Throws `Error` if `realRel` is missing or false or `realRel` starts with `".."` or `path.isAbsolute(realRel)`.
  - Returns `realAbs`.
- Returns `abs`.

*Source: [runners.ts:84–103](../../../../../packages/vibestack/src/qa/runners.ts#L84-L103)*

### `resolveSafeGradlewPath(root, ownerDir)`

*Takes `root` (`string`) and `ownerDir` (`string`); returns `string | undefined`.*

- Calls `fs.realpathSync(path.resolve(root))` (as `canonicalRoot`).
- Calls `fs.realpathSync(path.resolve(ownerDir))` (as `canonicalOwner`).
- Calls `path.relative(canonicalRoot, canonicalOwner)` (as `ownerRel`).
- Throws `Error` if `ownerRel` starts with `".."` or `path.isAbsolute(ownerRel)`.
- Calls `path.join(canonicalOwner, process.platform === "win32" ? "gradlew.bat" : "gradlew")` (as `gradlew`).
- Calls `fs.lstatSync(gradlew, { throwIfNoEntry: false })` (as `lstat`).
- Returns `undefined` if `lstat` is missing or false.
- Sets `realGradlew` to `undefined`.
- Tries to updates `realGradlew = fs.realpathSync(gradlew)`; if that fails, throws `Error`.
- Calls `path.relative(canonicalOwner, realGradlew)` (as `relToOwner`).
- Calls `path.relative(canonicalRoot, realGradlew)` (as `relToRoot`).
- Throws `Error` if `relToOwner` is missing or false or `relToOwner` starts with `".."` or `path.isAbsolute(relToOwner)` or `relToRoot` is missing or false or `relToRoot` starts with `".."` or `path.isAbsolute(re…`.
- Throws `Error` if `!isExecutableFile(realGradlew)`.
- Returns `realGradlew`.

*Source: [runners.ts:105–141](../../../../../packages/vibestack/src/qa/runners.ts#L105-L141)*

### `detectMissingPrebuildRemediation(messages)`

*Takes `messages` (`readonly string[]`); returns `string | undefined`.*

- **For each `msg` in `messages`:**
  - **If** `MISSING_PREBUILD_ERROR_RE.test(msg)`:
    - Returns `"Remediation: generated Python modules in gen/ appear missing. Run `vibestack gen` (or `p…` if `/ModuleNotFoundError:\s*No module named ['"]gen/i.test(msg)`.
    - Returns `"Remediation: generated Rust crate in gen/ appears missing or unbuilt. Run `vibestack gen…` if `/can't find crate for `[A-Za-z0-9_]*gen`|unresolved import `[A-Za-z0-9_]*gen/i.test(msg)`.
    - Returns `"Remediation: generated or built artifacts appear missing (e.g. gen/, generated/, dist/).…`.
- Returns `undefined`.

*Source: [runners.ts:143–156](../../../../../packages/vibestack/src/qa/runners.ts#L143-L156)*

### `DEFAULT_QA_TIMEOUT_MS`

*Returns `300000`.*

Sets `DEFAULT_QA_TIMEOUT_MS` to `300_000`.

*Source: [runners.ts:159](../../../../../packages/vibestack/src/qa/runners.ts#L159)*

### `qaSpawnLimits()`

*Returns `{ readonly timeoutMs: number; readonly maxOutputChars: number; }`.*

Calls `Number(process.env.VIBESTACK_QA_TIMEOUT_MS)` (as `configuredTimeout`), sets `timeoutMs` to `Number.isInteger(configuredTimeout) && configuredTimeout > 0 && configuredTimeout <…`, and returns `{ timeoutMs, maxOutputChars: MAX_VITEST_OUTPUT_CHARS }`.

*Source: [runners.ts:161–166](../../../../../packages/vibestack/src/qa/runners.ts#L161-L166)*

### `spawnSafe(bin, args, cwd, extraEnv?, limits?)`

*Takes `bin` (`string`), `args` (`readonly string[]`), `cwd` (`string`), optional `extraEnv` (`Readonly<Record<string, string>>`), and optional `limits` (`{ readonly timeoutMs: number; readonly maxOutputChars: numb…`); asynchronously returns `Promise<SpawnResult>`.*

Returns `new Promise<SpawnResult>((resolve, reject) => { const env = { ...process.env, NO_COLOR: "…`.

*Source: [runners.ts:175–210](../../../../../packages/vibestack/src/qa/runners.ts#L175-L210)*

### `ownerRelativePath(relFile, ownerRelPrefix)`

*Takes `relFile` (`string`) and `ownerRelPrefix` (`string`); returns `string`.*

Calls `relFile.replaceAll("\\", "/")` (as `norm`), then returns `ownerRelPrefix && norm.startsWith(ownerRelPrefix) ? norm.slice(ownerRelPrefix.length) : n…`.

*Source: [runners.ts:212–215](../../../../../packages/vibestack/src/qa/runners.ts#L212-L215)*

### `findToolchainBin(name, extraDirs)`

*Takes `name` (`string`) and `extraDirs` (`readonly string[]`); returns `string | undefined`.*

- Calls `onPath(name)` (as `fromPath`).
- Returns `fromPath` if `fromPath`.
- Sets `exeName` to ``${name}.exe`` when `process.platform` is "win32" and `name` does not end with `".exe"`, otherwise `name`.
- **For each `dir` in `extraDirs`:**
  - Calls `path.join(dir, exeName)` (as `candidate`).
  - Returns `candidate` if `isExecutableFile(candidate)`.
- Returns `undefined`.

*Source: [runners.ts:217–226](../../../../../packages/vibestack/src/qa/runners.ts#L217-L226)*

### `envWithPrependedPath(binPath)`

*Takes `binPath` (`string`); returns `Record<string, string>`.*

Calls `path.dirname(binPath)` (as `dir`), sets `current` to `process.env.PATH ?? ""`, returns `{}` if `current.split(path.delimiter).includes(dir)`, and returns `{ PATH: current ? `${dir}${path.delimiter}${current}` : dir }`.

*Source: [runners.ts:228–233](../../../../../packages/vibestack/src/qa/runners.ts#L228-L233)*

### `buildPytestPythonPath(ownerDir, existing?)`

*Takes `ownerDir` (`string`) and optional `existing`; returns `string`.*

- Sets `parts` to `[ownerDir]`.
- Calls `path.join(ownerDir, "src")` (as `srcDir`).
- If `fs.existsSync(srcDir)`, appends `srcDir` to `parts`.
- If `existing`, appends `existing` to `parts`.
- Returns the result of `parts.join(path.delimiter)`.

*Source: [runners.ts:235–241](../../../../../packages/vibestack/src/qa/runners.ts#L235-L241)*

### `buildSwiftTestFilter(filters)`

*Takes `filters` (`readonly string[]`); returns `string | undefined`.*

Returns `undefined` if `filters` is empty, returns `filters[0]` if `filters.length` is `1`, and returns ``(?:^|[./])(${filters.map((f) => f.replaceAll(".", "[./]")).join("|")})$``.

*Source: [runners.ts:243–247](../../../../../packages/vibestack/src/qa/runners.ts#L243-L247)*

### `matchAssertionToTestName(assertion, testName, file?)`

*Takes `assertion` (`QaAssertionResult`), `testName` (`string`), and optional `file` (`string`); returns `boolean`.*

- Returns `assertion.fullName.split(/[([]/, 1)[0] === testName` if `file` and `/\.(?:kt|java)$/.test(file)`.
- Returns `assertion.pytestName === testName` if `assertion.pytestName` is present.
- Returns `assertion.fullName === testName || (assertion.fullName.startsWith(testName + "::") && /^(…` if `file?.endsWith(".rs")`.
- Returns `true` if `assertion.fullName` is `testName` or `assertion.title` is `testName`.
- Sets `baseTitle` to `assertion.title.replace(/\(.*\)$/, "").split("[", 1)[0]`.
- Returns `true` if `baseTitle` is `testName`.
- Returns `true` if `assertion.fullName` ends with ``::${testName}`` or `assertion.fullName` ends with ``.${testName}`` or `assertion.fullName` ends with ``/${testName}``.
- Sets `baseFull` to `assertion.fullName.replace(/\(.*\)$/, "").split("[", 1)[0]`.
- Returns `baseFull === testName || baseFull.endsWith(`::${testName}`) || baseFull.endsWith(`.${test…`.

*Source: [runners.ts:249–264](../../../../../packages/vibestack/src/qa/runners.ts#L249-L264)*

### `readExistingLines(absFile)`

*Takes `absFile` (`string`); returns `{ text: string; lines: string[]; } | undefined`.*

- Returns `undefined` if `!fs.existsSync(absFile)`.
- **Tries the following:**
  - Calls `fs.readFileSync(absFile, "utf8")` (as `text`).
  - Returns `{ text, lines: text.split(/\r?\n/) }`.
  **On failure:**
    - Returns `undefined`.

*Source: [runners.ts:272–280](../../../../../packages/vibestack/src/qa/runners.ts#L272-L280)*

### `parsePolyglotTestSpans(lines, runnerId)`

*Takes `lines` (`readonly string[]`) and `runnerId` (`QaRunnerId`); returns `{ spans: PolyglotTestSpan[]; isSkippable: (t: string) => boolean; }`.*

- Sets `spans` to `[]`.
- **If** `runnerId` is "foundry":
  - **For let i = 0; i < lines.length; i += 1:**
    - Calls `/^\s*function\s+((?:test|invariant)[A-Za-z0-9_]*)\s*\(/.exec(lines[i]!)` (as `m`).
    - If `m`, appends `{ name: m[1]!, startLine: i + 1, endLine: findCodeBraceBloc…` to `spans`.
  - **`isSkippable(t)`** — Returns `!t || t.startsWith("//") || t.startsWith("/*") || t.startsWith("*")`.
- **If** `runnerId` is "swift":
  - Sets `currentClass` to `""`.
  - **For let i = 0; i < lines.length; i += 1:**
    - Calls `/^\s*(?:public\s+|internal\s+|final\s+)*class\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(lines[…` (as `clsMatch`).
    - If `clsMatch`, updates `currentClass = clsMatch[1]!`.
    - Calls `/^\s*(?:override\s+)?func\s+(test[A-Za-z0-9_]*)\s*\(/.exec(lines[i]!)` (as `fnMatch`).
    - If `fnMatch`, appends `{ name: currentClass ? `${currentClass}.${fnMatch[1]!}` : f…` to `spans`.
  - Returns `{ spans, isSkippable: isCStyleAnnotationSkippable }`.
- **`isSkippable()`** — Returns `false`.

*Source: [runners.ts:282–308](../../../../../packages/vibestack/src/qa/runners.ts#L282-L308)*

### `resolvePolyglotStoryTests(absFile, runnerId, selectedStories, specDir?)`

Map each selected story in a shared polyglot test file (`.rs`, `.py`, `.t.sol`, `.swift`, `.kt`) to the specific test functions citing that story or its rules for per-story pass/fail attribution.

*Takes `absFile` (`string`), `runnerId` (`QaRunnerId`), `selectedStories` (`readonly QaStory[]`), and optional `specDir` (`string`); returns `Map<string, string[]> | undefined`.*

- Returns `undefined` if `runnerId` is "vitest" or `selectedStories` is empty.
- Calls `readExistingLines(absFile)` (as `loaded`).
- Returns `undefined` if `loaded` is missing or false.
- Sets `{ text, lines }` to `loaded`.
- Calls `storyCitationLines(absFile, text, selectedStories, specDir)` (as `linesByStory`).
- Returns `undefined` if `linesByStory` is missing or false.
- Sets `result` to `new Map<string, string[]>()`.
- **If** `runnerId` is "cargo" or `runnerId` is "pytest" or `runnerId` is "gradle":
  - Calls `polyglotTestNames(absFile, specDir)` (as `tests`).
  - Sets `prefix` to `runnerId === "cargo" ? rustTestModule(absFile)?.prefix ?? "" : ""`.
  - **For each `[storyId, citeLines]` in `linesByStory`:**
    - Sets `names` to `new Set(citeLines.flatMap((line) => tests.get(line) ?? []))`.
    - If `names.size`, saves `storyId` in `result`.
  - Returns `result.size ? result : undefined`.
- Calls `parsePolyglotTestSpans(lines, runnerId)` (as `{ spans, isSkippable }`).
- Returns `undefined` if `spans` is empty.
- Sets `spanByStart` to `new Map<number, PolyglotTestSpan>(spans.map((s) => [s.startLine, s]))`.
- **For each `[storyId, citeLines]` in `linesByStory`:**
  - Sets `names` to `new Set<string>()`.
  - **For each `citeLine` in `citeLines`:**
    - Calls `spanByStart.get(citeLine)` (as `matched`).
    - **If** `matched` is missing or false:
      - **For let ln = citeLine + 1; ln <= lines.length; ln += 1:**
        - Calls `spanByStart.get(ln)` (as `candidate`).
        - **If** `candidate`:
          - Updates `matched = candidate`.
          - Exits the loop.
        - If `!isSkippable(lines[ln - 1]!.trim())`, exits the loop.
    - If `matched` is missing or false, updates `matched = spans.find((s) => s.startLine <= citeLine && citeLine <= s.…`.
    - If `matched`, calls `names.add(matched.name)`.
  - If `names.size` exceeds `0`, saves `storyId` in `result`.
- Returns `result.size > 0 ? result : undefined`.

*Source: [runners.ts:314–360](../../../../../packages/vibestack/src/qa/runners.ts#L314-L360)*

### `assertionFailure(fullName, failures)`

*Takes `fullName` (`string`) and `failures` (`readonly string[]`); returns `string`.*

Calls `failures.join("\n").trim()` (as `detail`), then returns `detail ? `${detail} (${fullName})` : fullName`.

*Source: [runners.ts:362–365](../../../../../packages/vibestack/src/qa/runners.ts#L362-L365)*

### `summarizeAssertions(assertions, fallbackPassed, fallbackDurationMs, fallbackMessage?)`

*Takes `assertions` (`readonly QaAssertionResult[]`), `fallbackPassed` (`boolean`), `fallbackDurationMs` (`number`), and optional `fallbackMessage` (`string`); returns `QaFileOutcome`.*

- Returns `{ passed: fallbackPassed, durationMs: fallbackDurationMs, messages: fallbackPassed ? [] :…` if `assertions` is empty.
- Sets `messages` to `[]`.
- Sets `testResults` to `new Map<string, "pass" | "fail">()`.
- Sets `hasFailed` to `false`.
- Sets `durationMs` to `0`.
- **For each `a` in `assertions`:**
  - Updates `durationMs += a.durationMs`.
  - **If** `a.status` is "passed" or `a.status` is "failed":
    - Sets `status` to `"pass"` when `a.status` is "passed", otherwise `"fail"`.
    - Saves `a.fullName` in `testResults`.
    - Saves `a.title` in `testResults`.
  - **If** `a.status` is "failed":
    - Updates `hasFailed = true`.
    - Appends `assertionFailure(a.fullName, a.failureMessages)` to `messages`.
- Sets `allSkipped` to `assertions.length > 0 && assertions.every((a) => a.status === "skipped")`.
- If `allSkipped`, appends ``all ${assertions.length} test(s) were skipped or not execu…` to `messages`.
- Sets `passed` to `!hasFailed && !allSkipped && fallbackPassed`.
- If `passed` is missing or false and `messages` is empty and `fallbackMessage`, appends `fallbackMessage` to `messages`.
- Returns `{ passed, durationMs: durationMs || fallbackDurationMs, messages, assertions, ...(testRes…`.

*Source: [runners.ts:367–410](../../../../../packages/vibestack/src/qa/runners.ts#L367-L410)*

### `storyCitationLines(absFile, text, selectedStories, specDir)`

*Takes `absFile` (`string`), `text` (`string`), `selectedStories` (`readonly QaStory[]`), and `specDir` (`string`); returns `Map<string, number[]> | undefined`.*

- Returns `undefined` if `selectedStories` is empty.
- Calls `fileCitations(absFile, text, specDir)` (as `rows`).
- Returns `undefined` if `rows` is empty.
- Sets `targetToStoryIds` to `new Map<string, string[]>()`.
- Sets `add` to `(key: string, storyId: string) => { const list = targetToStoryIds.get(key); if (lis…`.
- **For each `story` in `selectedStories`:**
  - **For each `title` in `story.citationHeadings`:**
    - Calls `add(`${story.spec}\0${title}`, story.id)`.
- Sets `linesByStory` to `new Map<string, number[]>()`.
- **For each `story` in `selectedStories`:**
  - Saves `story.id` in `linesByStory`.
- **For each `row` in `rows`:**
  - Calls `targetToStoryIds.get(citationKey(row))` (as `matched`).
  - If `!matched?.length`, skips to the next iteration.
  - Calls `row.at.lastIndexOf(":")` (as `colon`).
  - Sets `lineNum` to `Number.parseInt(row.at.slice(colon + 1), 10)` when `colon` exceeds `0`, otherwise `NaN`.
  - Returns `undefined` if `lineNum` is not finite.
  - **For each `storyId` in `matched`:**
    - Appends `lineNum` to `linesByStory.get(storyId)!`.
- Returns `linesByStory`.

*Source: [runners.ts:412–443](../../../../../packages/vibestack/src/qa/runners.ts#L412-L443)*

### `extractCitedTestNames(absFile, selectedStories, specDir, options)`

*Takes `absFile` (`string`), `selectedStories` (`readonly QaStory[]`), `specDir` (`string`), and `options` (`{ readonly allTests: (lines: readonly string[]) => Map<numb…`); returns `string[] | undefined`.*

- Returns `undefined` if `selectedStories` is empty.
- Calls `readExistingLines(absFile)` (as `loaded`).
- Returns `undefined` if `loaded` is missing or false.
- Sets `{ text, lines }` to `loaded`.
- Calls `options.allTests(lines)` (as `testAtLine`).
- Returns `undefined` if `testAtLine.size` is below `2`.
- Calls `storyCitationLines(absFile, text, selectedStories, specDir)` (as `linesByStory`).
- Returns `undefined` if `linesByStory` is missing or false.
- Sets `selectedNames` to `new Set<string>()`.
- **For each `citeLines` in `linesByStory.values()`:**
  - Returns `undefined` if `citeLines` is empty.
  - Sets `mappedForStory` to `false`.
  - **For each `citeLine` in `citeLines`:**
    - Calls `testAtLine.get(citeLine)` (as `foundName`).
    - **If** `foundName` is missing or false:
      - **For let ln = citeLine + 1; ln <= lines.length; ln++:**
        - Calls `testAtLine.get(ln)` (as `candidate`).
        - **If** `candidate`:
          - Updates `foundName = candidate`.
          - Exits the loop.
        - If `!options.isSkippableBetween(lines[ln - 1]!.trim(), ln)`, exits the loop.
    - Returns `undefined` if `foundName` is missing or false or `!options.validateName(foundName)`.
    - Calls `selectedNames.add(foundName)`.
    - Updates `mappedForStory = true`.
  - Returns `undefined` if `mappedForStory` is missing or false.
- Returns `undefined` if `selectedNames.size` is `0` or `selectedNames.size` is at least `testAtLine.size`.
- Returns the result of `[...selectedNames].sort()`.

*Source: [runners.ts:445–490](../../../../../packages/vibestack/src/qa/runners.ts#L445-L490)*

### `missingToolOutcome(runnerId, stderr, remediation)`

*Takes `runnerId` (`QaRunnerId`), `stderr` (`string`), and `remediation` (`string`); returns `QaBatchOutcome`.*

Returns `{ runnerId, exitCode: 127, stdout: "", stderr, durationMs: 0, fileResults: new Map(), rem…`.

*Source: [runners.ts:492–494](../../../../../packages/vibestack/src/qa/runners.ts#L492-L494)*

### `recordSpawn(acc, res)`

*Takes `acc` (`SpawnAccumulator`) and `res` (`SpawnResult`).*

If `res.timedOut`, updates `acc.anyTimedOut = true`, if `res.exitCode` is not `0`, updates `acc.overallExit = res.exitCode`, if `res.stdout`, appends `res.stdout` to `acc.stdout`, and if `res.stderr`, appends `res.stderr` to `acc.stderr`.

*Source: [runners.ts:503–508](../../../../../packages/vibestack/src/qa/runners.ts#L503-L508)*

### `finalizeAccBatchOutcome(runnerId, acc, timeoutMs, started, fileResults)`

*Takes `runnerId` (`QaRunnerId`), `acc` (`SpawnAccumulator`), `timeoutMs` (`number`), `started` (`number`), and `fileResults` (`Map<string, QaFileOutcome>`); returns `QaBatchOutcome`.*

Calls `acc.stdout.join("\n")` (as `stdout`), calls `acc.stderr.join("\n")` (as `stderr`), calls `detectMissingPrebuildRemediation([stderr, stdout])` (as `remediation`), and returns `{ runnerId, exitCode: acc.overallExit, timedOut: acc.anyTimedOut, timeoutMs, stdout, stde…`.

*Source: [runners.ts:510–531](../../../../../packages/vibestack/src/qa/runners.ts#L510-L531)*

### `recordFoundryFileResult(parsed, relFile, localRel, res, durationMs, timeoutMs, fileResults)`

*Takes `parsed` (`ReadonlyMap<string, QaFileOutcome>`), `relFile` (`string`), `localRel` (`string`), `res` (`SpawnResult`), `durationMs` (`number`), `timeoutMs` (`number`), and `fileResults` (`Map<string, QaFileOutcome>`).*

- Sets `matched` to `parsed.get(localRel) ?? parsed.get(relFile) ?? [...parsed.entries()].find(([k]) => …`.
- **If** `matched` and `res.timedOut` is missing or false:
  - Saves `relFile` in `fileResults`.
  - Returns.
- Sets `fallbackMsg` to ``forge test timed out after ${timeoutMs}ms`` when `res.timedOut`, otherwise ``${res.stderr}\n${res.…`.
- Saves `relFile` in `fileResults`.

*Source: [runners.ts:533–551](../../../../../packages/vibestack/src/qa/runners.ts#L533-L551)*

### `runClassJunitRunner(runnerId, bin, args, req, started, readXmlReports, exactClasses?)`

*Takes `runnerId` (`QaRunnerId`), `bin` (`string`), `args` (`readonly string[]`), `req` (`QaBatchRequest`), `started` (`number`), `readXmlReports` (`() => readonly string[]`), and optional `exactClasses` (`ReadonlyMap<string, string>`); asynchronously returns `Promise<QaBatchOutcome>`.*

- Calls `qaSpawnLimits()` (as `limits`).
- Awaits `spawnSafe(bin, args, req.ownerDir, undefined, limits)` (as `res`).
- Calls `Math.round(performance.now() - started)` (as `durationMs`).
- Sets `assertionsByFile` to `new Map<string, QaAssertionResult[]>(req.testFiles.map((f) => [f, []]))`.
- Sets `classToFile` to `exactClasses ?? buildClassToFileMap(req.root, req.testFiles)`.
- **For each `xml` in `readXmlReports()`:**
  - Calls `appendJunitClassAssertions(xml, req.testFiles, assertionsByFile, classToFile, !!exactCl…`.
- Returns the result of `finalizeClassJunitBatch(runnerId, req.testFiles, assertionsByFile, res, durationMs, lim…`.

*Source: [runners.ts:553–571](../../../../../packages/vibestack/src/qa/runners.ts#L553-L571)*

### `finalizeClassJunitBatch(runnerId, testFiles, assertionsByFile, res, durationMs, timeoutMs)`

*Takes `runnerId` (`QaRunnerId`), `testFiles` (`readonly string[]`), `assertionsByFile` (`ReadonlyMap<string, QaAssertionResult[]>`), `res` (`SpawnResult`), `durationMs` (`number`), and `timeoutMs` (`number`); returns `QaBatchOutcome`.*

- Sets `fileResults` to `new Map<string, QaFileOutcome>()`.
- Sets `fallbackMsg` to ``${runnerId} batch timed out`` when `res.timedOut`, otherwise ``${res.stderr}\n${res.stdout}`.trim(…`.
- Sets `failedCase` to `runnerId === "gradle" && res.exitCode === 1 && [...assertionsByFile.values()].some(…`.
- **For each `f` in `testFiles`:**
  - Sets `list` to `assertionsByFile.get(f) ?? []`.
  - If `list` is non-empty or `res.exitCode` is not `0` or `res.timedOut`, saves `f` in `fileResults`.
- Calls `detectMissingPrebuildRemediation([res.stderr, res.stdout])` (as `remediation`).
- Returns `{ runnerId, exitCode: res.exitCode, timedOut: res.timedOut, timeoutMs, stdout: res.stdout…`.

*Source: [runners.ts:573–605](../../../../../packages/vibestack/src/qa/runners.ts#L573-L605)*

### `buildClassToFileMap(root, testFiles)`

*Takes `root` (`string`) and `testFiles` (`readonly string[]`); returns `Map<string, string>`.*

- Sets `map` to `new Map<string, string>()`.
- **For each `relFile` in `testFiles`:**
  - Calls `readExistingLines(path.join(root, relFile))` (as `loaded`).
  - If `loaded` is missing or false, skips to the next iteration.
  - **For each `line` in `loaded.lines`:**
    - Calls `/^\s*(?:public\s+|internal\s+|private\s+|open\s+|final\s+)*(?:class|struct)\s+([A-Za-z_…` (as `m`).
    - If `m` and `map` does not contain `m[1]!`, saves `m[1]!` in `map`.
- Returns `map`.

*Source: [runners.ts:607–618](../../../../../packages/vibestack/src/qa/runners.ts#L607-L618)*

### `appendJunitClassAssertions(xml, testFiles, assertionsByFile, classToFile, exact)`

*Takes `xml` (`string`), `testFiles` (`readonly string[]`), `assertionsByFile` (`Map<string, QaAssertionResult[]>`), `classToFile` (`ReadonlyMap<string, string>`), and `exact` (`boolean`).*

- **For each `tc` in `parseJunitXml(xml)`:**
  - Sets `mapped` to `classToFile.get(tc.classname)` when `exact`, otherwise `mapClassTestToRelFile(tc.classname, testFil…`.
  - If `mapped` is missing or false, skips to the next iteration.
  - Appends `{ fullName: tc.classname ? `${tc.classname}.${tc.name}` : t…` to `assertionsByFile.get(mapped)!`.

*Source: [runners.ts:620–638](../../../../../packages/vibestack/src/qa/runners.ts#L620-L638)*

### `extractLineRegexTestNames(absFile, stories, specDir, pattern, isSkippableBetween)`

*Takes `absFile` (`string`), `stories` (`readonly QaStory[]`), `specDir` (`string`), `pattern` (`RegExp`), and `isSkippableBetween` (`(trimmed: string) => boolean`); returns `string[] | undefined`.*

Returns the result of `extractCitedTestNames(absFile, stories, specDir, { allTests: (lines) => { const map = n…`.

*Source: [runners.ts:640–659](../../../../../packages/vibestack/src/qa/runners.ts#L640-L659)*

### `vitestRunner`

*Returns `QaRunner`.*

Sets `vitestRunner` to `{ id: "vitest", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if …`.

*Source: [runners.ts:686–804](../../../../../packages/vibestack/src/qa/runners.ts#L686-L804)*

### `parseCargoNextestJson(stdout)`

Parse `cargo nextest run --message-format libtest-json-plus` NDJSON stdout into QA assertions.

*Takes `stdout` (`string`); returns `QaAssertionResult[]`.*

Returns the result of `parseCargoNextestJsonWithTargets(stdout).map(({ assertion }) => assertion)`.

*Source: [runners.ts:811–813](../../../../../packages/vibestack/src/qa/runners.ts#L811-L813)*

### `extractNextestBinaryTarget(rawName)`

*Takes `rawName` (`string`); returns `{ readonly binaryTarget?: string; readonly testName: string; }`.*

- Calls `rawName.indexOf("$")` (as `dollar`).
- Returns `{ testName: rawName }` if `dollar` is at most `0`.
- Calls `rawName.slice(0, dollar)` (as `binaryId`).
- Sets `testName` to `rawName.slice(dollar + 1) || rawName`.
- Calls `binaryId.lastIndexOf("::")` (as `sep`).
- Returns `{ binaryTarget: sep >= 0 ? binaryId.slice(sep + 2) : "lib", testName, }`.

*Source: [runners.ts:820–830](../../../../../packages/vibestack/src/qa/runners.ts#L820-L830)*

### `parseJsonLines(stdout)`

*Takes `stdout` (`string`); returns `Record<string, unknown>[]`.*

- Sets `records` to `[]`.
- **For each `rawLine` in `stdout.split(/\r?\n/)`:**
  - Calls `rawLine.trim()` (as `line`).
  - If `line` does not start with `"{"`, skips to the next iteration.
  - Tries to appends `JSON.parse(line) as Record<string, unknown>` to `records`; if that fails, skips to the next iteration.
- Returns `records`.

*Source: [runners.ts:832–844](../../../../../packages/vibestack/src/qa/runners.ts#L832-L844)*

### `parseCargoNextestJsonWithTargets(stdout)`

*Takes `stdout` (`string`); returns `NextestParsedEvent[]`.*

- Sets `events` to `[]`.
- **For each `evt` in `parseJsonLines(stdout)`:**
  - If `evt.type` is not "test", skips to the next iteration.
  - Sets `eventKind` to `evt.event`.
  - If `eventKind` is not "ok" and `eventKind` is not "failed" and `eventKind` is not "ignored", skips to the next iteration.
  - Sets `rawName` to `evt.name` when `evt.name` is a string, otherwise `"test"`.
  - Calls `extractNextestBinaryTarget(rawName)` (as `{ binaryTarget, testName }`).
  - Sets `fullName` to `testName`.
  - Sets `title` to `fullName.split("::").at(-1) ?? fullName`.
  - Sets `status` to `"passed"` when `eventKind` is "ok", otherwise `eventKind === "ignored" ? "skipped" : "failed"`.
  - Sets `execTime` to `typeof evt.exec_time === "number" && Number.isFinite(evt.exec_time) ? evt.exec_time…`.
  - Calls `Math.max(0, Math.round(execTime * 1000))` (as `durationMs`).
  - Sets `failureMessages` to `[]`.
  - **If** `status` is "failed":
    - Calls `[ typeof evt.stdout === "string" ? evt.stdout.trim() : "", typeof evt.stderr === "strin…` (as `out`).
    - Appends `out || `${fullName} failed`` to `failureMessages`.
  - Appends `{ binaryTarget, assertion: { fullName, title, status, durat…` to `events`.
- Returns `events`.

*Source: [runners.ts:846–871](../../../../../packages/vibestack/src/qa/runners.ts#L846-L871)*

### `readCargoManifestPackageName(cargoTomlPath)`

Read raw `[package] name` (preserving hyphens) from a `Cargo.toml` file.

*Takes `cargoTomlPath` (`string`); returns `string | undefined`.*

Returns the result of `readRawCargoPackageName(cargoTomlPath)`.

*Source: [runners.ts:874–876](../../../../../packages/vibestack/src/qa/runners.ts#L874-L876)*

### `resolveCargoFileTarget(root, ownerDir, ownerRelPrefix, relFile, stories, specDir)`

*Takes `root` (`string`), `ownerDir` (`string`), `ownerRelPrefix` (`string`), `relFile` (`string`), `stories` (`readonly QaStory[]`), and `specDir` (`string`); returns `CargoFileTarget`.*

- Calls `ownerRelativePath(relFile, ownerRelPrefix)` (as `localRel`).
- Calls `path.join(root, relFile)` (as `absFile`).
- Calls `path.resolve(ownerDir)` (as `resolvedOwner`).
- Sets `crateDir` to `resolvedOwner`.
- Sets `packageName` to `undefined`.
- **For let cur = path.dirname(path.r…; ; cur = path.dirname(cur):**
  - Calls `path.join(cur, "Cargo.toml")` (as `candidate`).
  - Calls `readCargoManifestPackageName(candidate)` — Read raw `[package] name` (preserving hyphens) from a `Cargo.toml` file. (as `found`).
  - **If** `found` and `SAFE_TARGET_NAME_RE.test(found)`:
    - Updates `packageName = found`.
    - Updates `crateDir = cur`.
    - Exits the loop.
  - If `cur` is `resolvedOwner` or `cur` is `path.dirname(cur)`, exits the loop.
- Calls `rustTestModule(absFile)` (as `module`).
- Calls `toPosix(path.relative(crateDir, module?.entry ?? absFile))` (as `crateRel`).
- Sets `integrationMatch` to `/^tests\/([^/]+)(?:\/main)?\.rs$/.exec(crateRel) ?? (packageName ? null : /^(?:.*\/…`.
- Sets `targetKind` to `"all"`.
- Sets `testTargetName` to `undefined`.
- Sets `binName` to `packageName` when `crateRel` is "src/main.rs", otherwise `/^src\/bin\/([^/]+?)(?:\/main)?\.rs$/.ex…`.
- **If** `integrationMatch` and `SAFE_TARGET_NAME_RE.test(integrationMatch[1]!)`:
  - Updates `targetKind = "test"`.
  - Updates `testTargetName = integrationMatch[1]!`.
- **Otherwise:**
  - **If** `binName` and `SAFE_TARGET_NAME_RE.test(binName)`:
    - Updates `targetKind = "bin"`.
    - Updates `testTargetName = binName`.
  - **Otherwise:**
    - If `crateRel` starts with `"src/"` and `fs.existsSync(path.join(crateDir, "src/lib.rs"))`, updates `targetKind = "lib"`.
- Returns `{ relFile, localRel, absFile, crateDir, packageName, targetKind, testTargetName, ambiguou…` if `module?.ambiguous`.
- Calls `resolveRustSurgicalFunctions(absFile, stories, specDir, !module && targetKind !== "all")` (as `surgicalFns`).
- Returns `{ relFile, localRel, absFile, crateDir, packageName, targetKind, testTargetName, surgical…`.

*Source: [runners.ts:890–935](../../../../../packages/vibestack/src/qa/runners.ts#L890-L935)*

### `parseCargoArtifactExecutables(stdout)`

Extract compiled test executables from `cargo test --no-run --message-format=json*` NDJSON stdout.

*Takes `stdout` (`string`); returns `CargoCompiledArtifact[]`.*

- Sets `artifacts` to `[]`.
- **For each `evt` in `parseJsonLines(stdout)`:**
  - If `evt.reason` is not "compiler-artifact", skips to the next iteration.
  - If `evt.executable` is not a string or `evt.executable` is missing or false, skips to the next iteration.
  - Sets `profile` to `evt.profile`.
  - If `profile` and `profile.test` is `false`, skips to the next iteration.
  - Sets `target` to `evt.target`.
  - Sets `targetName` to `target.name` when `typeof target?.name` is "string", otherwise `""`.
  - Sets `targetKinds` to `Array.isArray(target?.kind) ? target.kind.filter((k): k is string => typeof k === "…`.
  - Sets `srcPath` to `target.src_path` when `typeof target?.src_path` is "string", otherwise `undefined`.
  - Appends `{ executable: evt.executable, targetName, targetKinds, srcP…` to `artifacts`.
- Returns `artifacts`.

*Source: [runners.ts:945–961](../../../../../packages/vibestack/src/qa/runners.ts#L945-L961)*

### `buildCargoTargetArgs(targets)`

*Takes `targets` (`readonly CargoFileTarget[]`); returns `string[]`.*

- Sets `args` to `[]`.
- Sets `seenTests` to `new Set<string>()`.
- Sets `includeLib` to `false`.
- **For each `t` in `targets`:**
  - Sets `id` to `t.targetKind + ":" + t.testTargetName`.
  - **If** `t.targetKind` is "test" or `t.targetKind` is "bin" and `t.testTargetName` and `seenTests` does not contain `id`:
    - Calls `seenTests.add(id)`.
    - Appends `"--" + t.targetKind` to `args`.
  - **Otherwise:**
    - If `t.targetKind` is "lib", updates `includeLib = true`.
- If `includeLib`, appends `"--lib"` to `args`.
- Returns `args`.

*Source: [runners.ts:963–978](../../../../../packages/vibestack/src/qa/runners.ts#L963-L978)*

### `matchCompiledArtifact(target, artifacts)`

*Takes `target` (`CargoFileTarget`) and `artifacts` (`readonly CargoCompiledArtifact[]`); returns `CargoCompiledArtifact | undefined`.*

- Sets `realAbs` to `undefined`.
- Tries to updates `realAbs = fs.realpathSync(target.absFile)`; if that fails, updates `realAbs = path.resolve(target.absFile)`.
- **For each `art` in `artifacts`:**
  - If `art.srcPath` is missing or false, skips to the next iteration.
  - Sets `artReal` to `undefined`.
  - Tries to updates `artReal = fs.realpathSync(art.srcPath)`; if that fails, updates `artReal = path.resolve(art.srcPath)`.
  - Returns `art` if `artReal` is `realAbs`.
- If `target.targetKind` is "test" or `target.targetKind` is "bin" and `target.testTargetName`, Finds the matching item in `artifacts` ((art) => art.targetKinds.includes(target.targetKind) && art…).
- If `target.targetKind` is "lib", Finds the matching item in `artifacts` ((art) => art.targetKinds.some((k) => k === "lib" || k === "…).
- Returns `undefined`.

*Source: [runners.ts:980–999](../../../../../packages/vibestack/src/qa/runners.ts#L980-L999)*

### `parseCargoTestOutput(stdout, stderr?)`

Parse standard `cargo test` text output (`test <name> ... ok|FAILED|ignored`) into QA assertions.

*Takes `stdout` (`string`) and optional `stderr` (`string`); returns `QaAssertionResult[]`.*

- Sets `failureDetails` to `new Map<string, string>()`.
- Sets `combined` to ``${stdout}\n${stderr}``.
- Sets `detailRe` to `/^---- (\S+) stdout ----\r?\n([\s\S]*?)(?=^---- \S+ stdout ----|^failures:|^test re…`.
- **For each `match` in `combined.matchAll(detailRe)`:**
  - Sets `name` to `match[1]`.
  - Calls `match[2]!.trim()` (as `body`).
  - If `body`, saves `name` in `failureDetails`.
- Sets `assertions` to `[]`.
- Sets `lineRe` to `/^test\s+([A-Za-z0-9_:$<>-]+)(?: - should panic)?\s+\.\.\.\s+(ok|FAILED|ignored)\b/…`.
- Calls `stdout.replace(/^failures:\r?\n[\s\S]*?(?=^test result:|(?![\s\S]))/gm, "")` (as `harness`).
- **For each `match` in `harness.matchAll(lineRe)`:**
  - Sets `fullName` to `match[1]`.
  - Sets `rawStatus` to `match[2]`.
  - Sets `title` to `fullName.split("::").at(-1) ?? fullName`.
  - Sets `status` to `"passed"` when `rawStatus` is "ok", otherwise `rawStatus === "ignored" ? "skipped" : "failed"`.
  - Calls `failureDetails.get(fullName)` (as `detail`).
  - Appends `{ fullName, title, status, durationMs: 0, failureMessages: …` to `assertions`.
- Returns `assertions`.

*Source: [runners.ts:1002–1031](../../../../../packages/vibestack/src/qa/runners.ts#L1002-L1031)*

### `resolveRustSurgicalFunctions(absFile, stories, specDir, targetRoot)`

*Takes `absFile` (`string`), `stories` (`readonly QaStory[]`), `specDir` (`string`), and `targetRoot` (`boolean`); returns `string[] | undefined`.*

- Calls `resolvePolyglotStoryTests(absFile, "cargo", stories, specDir)` — Map each selected story in a shared polyglot test file (`.rs`, `.py`, `.t.sol`, `.swift`, `.kt`) to the specific test functions citing that story or its rules for per-story pass/fail attribution. (as `mapped`).
- Returns `undefined` if `mapped` is missing or false or `!stories.every((story) => mapped.has(story.id))`.
- Sets `selected` to `new Set([...mapped.values()].flat())`.
- Sets `lines` to `readExistingLines(absFile)?.lines`.
- Returns `undefined` if `lines` is missing or false or `targetRoot` and `selected.size` is at least `scanRustTestFns(lines).length`.
- Returns `undefined` if `[...selected].some((name) => name.split("::").some((part) => !SAFE_IDENT_RE.test(part)))`.
- Returns the result of `[...selected].sort()`.

*Source: [runners.ts:1033–1041](../../../../../packages/vibestack/src/qa/runners.ts#L1033-L1041)*

### `cargoTestFilters(target)`

*Takes `target` (`CargoFileTarget`); returns `readonly string[]`.*

Returns `[]` if `!target.surgicalFns?.length`, returns `target.surgicalFns` if `/\brstest\b/.test(fs.readFileSync(target.absFile, "utf8"))`, and returns `["--exact", ...target.surgicalFns]`.

*Source: [runners.ts:1043–1047](../../../../../packages/vibestack/src/qa/runners.ts#L1043-L1047)*

### `cargoRunner`

*Returns `QaRunner`.*

Sets `cargoRunner` to `{ id: "cargo", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if (…`.

*Source: [runners.ts:1049–1265](../../../../../packages/vibestack/src/qa/runners.ts#L1049-L1265)*

### `resolvePytestInvocation(root, ownerDir)`

--------------------------------------------------------------------------- 3. Pytest Runner (uv run pytest / .venv/bin/pytest / pytest + --junitxml) ---------------------------------------------------------------------------

*Takes `root` (`string`) and `ownerDir` (`string`); returns `{ bin: string; prefixArgs: string[]; } | undefined`.*

- Sets `venvRel` to `path.join(".venv", "Scripts", "pytest.exe")` when `process.platform` is "win32", otherwise `path.j…`.
- Sets `venvCandidates` to `[ path.join(ownerDir, venvRel), path.join(root, venvRel), ]`.
- **For each `candidate` in `venvCandidates`:**
  - Returns `{ bin: candidate, prefixArgs: [] }` if `isExecutableFile(candidate)`.
- Calls `onPath("uv")` (as `uvBin`).
- Sets `hasUvEnv` to `fs.existsSync(path.join(ownerDir, ".venv")) || fs.existsSync(path.join(ownerDir, "u…`.
- Returns `{ bin: uvBin, prefixArgs: ["run", "pytest"] }` if `uvBin` and `hasUvEnv`.
- Calls `onPath("pytest")` (as `sysPytest`).
- Returns `{ bin: sysPytest, prefixArgs: [] }` if `sysPytest`.
- Returns `{ bin: uvBin, prefixArgs: ["run", "pytest"] }` if `uvBin`.
- Returns `undefined`.

*Source: [runners.ts:1271–1295](../../../../../packages/vibestack/src/qa/runners.ts#L1271-L1295)*

### `mapPytestCaseToRelFile(tc, ownerRelFiles)`

*Takes `tc` (`ParsedJunitTestCase`) and `ownerRelFiles` (`readonly { relFile: string; localRel: string }[]`); returns `string | undefined`.*

- **If** `tc.file`:
  - Calls `tc.file.replaceAll("\\", "/").replace(/^\.\//, "")` (as `norm`).
  - Finds the matching item in `ownerRelFiles` ((f) => f.localRel === norm || f.relFile === norm || norm.en…) (as `exact`).
  - Returns `exact.relFile` if `exact`.
- **If** `tc.classname`:
  - Calls `tc.classname.split(".")` (as `classParts`).
  - **For let len = classParts.length; len >= 1; len--:**
    - Sets `candidatePath` to ``${classParts.slice(0, len).join("/")}.py``.
    - Finds the matching item in `ownerRelFiles` ((f) => f.localRel === candidatePath || f.localRel.endsWith(…) (as `hit`).
    - Returns `hit.relFile` if `hit`.
- Returns `ownerRelFiles.length === 1 ? ownerRelFiles[0]!.relFile : undefined`.

*Source: [runners.ts:1297–1315](../../../../../packages/vibestack/src/qa/runners.ts#L1297-L1315)*

### `initBatchState()`

*Returns `{ started: number; fileResults: Map<string, QaFileOutcome>; allStdout: string[]; allStderr: string[]; overallExit: number; }`.*

Returns `{ started: performance.now(), fileResults: new Map<string, QaFileOutcome>(), allStdout: […`.

*Source: [runners.ts:1317–1331](../../../../../packages/vibestack/src/qa/runners.ts#L1317-L1331)*

### `buildQaPytestEnv(ownerDir, reportDir?)`

*Takes `ownerDir` (`string`) and optional `reportDir` (`string`); returns `Record<string, string>`.*

Calls `path.join(reportDir, "pycache")` (as `pycacheDir`), then returns `{ PYTHONPATH: buildPytestPythonPath(ownerDir), PYTHONPYCACHEPREFIX: pycacheDir, PYTHONOPT…`.

*Source: [runners.ts:1333–1340](../../../../../packages/vibestack/src/qa/runners.ts#L1333-L1340)*

### `resolvePythonSurgicalNodeIds(absFile, localRel, stories, specDir)`

*Takes `absFile` (`string`), `localRel` (`string`), `stories` (`readonly QaStory[]`), and `specDir` (`string`); returns `string[] | undefined`.*

Calls `resolvePolyglotStoryTests(absFile, "pytest", stories, specDir)` — Map each selected story in a shared polyglot test file (`.rs`, `.py`, `.t.sol`, `.swift`, `.kt`) to the specific test functions citing that story or its rules for per-story pass/fail attribution. (as `tests`), returns `undefined` if `tests` is missing or false or `!stories.every((story) => tests.has(story.id))`, sets `selected` to `new Set([...tests.values()].flat())`, and returns the result of `[...selected].map((fn) => `${localRel}::${fn}`)`.

*Source: [runners.ts:1342–1352](../../../../../packages/vibestack/src/qa/runners.ts#L1342-L1352)*

### `pytestCaseName(file, tc)`

*Takes `file` (`string`) and `tc` (`ParsedJunitTestCase`); returns `string`.*

Calls `tc.classname.split(".")` (as `parts`), calls `parts.lastIndexOf(path.basename(file, ".py"))` (as `moduleIndex`), sets `classes` to `[]` when `moduleIndex` is below `0`, otherwise `parts.slice(moduleIndex + 1)`, and returns the result of `[...classes, tc.name].join("::")`.

*Source: [runners.ts:1354–1359](../../../../../packages/vibestack/src/qa/runners.ts#L1354-L1359)*

### `pytestSelection(dir, plugin, successful)`

*Takes `dir` (`string`), `plugin` (`string`), and `successful` (`boolean`); returns `{ passed: Map<string, Set<string>>; dropped: Map<string, Set<string>>; }`.*

- Calls `fs.readdirSync(dir).filter((name) => name.startsWith(plugin + ".") && name.endsWith(".j…` (as `reports`).
- Throws `Error` if `reports.length` is missing or false and `successful`.
- Sets `dropped` to `new Map<string, Set<string>>()`.
- Sets `passed` to `new Map<string, Set<string>>()`.
- **For each `report` in `reports`:**
  - Calls `JSON.parse(fs.readFileSync(path.join(dir, report), "utf8"))` (as `rows`).
  - Throws `Error` (`"Invalid pytest selection report"`) if `!Array.isArray(rows)`.
  - **For each `row` in `rows`:**
    - Throws `Error` (`"Invalid pytest selection report"`) if `!Array.isArray(row)` or `typeof row[0]` is not "string" or `typeof row[1]` is not "string" or `row[2]` is not "passed" and `row[2]` is not "dropped".
    - Sets `outcomes` to `passed` when `row[2]` is "passed", otherwise `dropped`.
    - Sets `cases` to `outcomes.get(row[0]) ?? new Set<string>()`.
    - Calls `cases.add(row[1])`.
    - Saves `row[0]` in `outcomes`.
- Returns `{ passed, dropped }`.

*Source: [runners.ts:1388–1407](../../../../../packages/vibestack/src/qa/runners.ts#L1388-L1407)*

### `pytestRunner`

*Returns `QaRunner`.*

Sets `pytestRunner` to `{ id: "pytest", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if …`.

*Source: [runners.ts:1409–1517](../../../../../packages/vibestack/src/qa/runners.ts#L1409-L1517)*

### `parseFoundryDurationMs(raw)`

*Takes `raw` (`FoundryDurationObj | string | number | undefined`); returns `number`.*

- If `raw` is a number and `raw` is a finite number, returns the result of `Math.max(0, Math.round(raw))`.
- **If** `raw` and `raw` is an object:
  - Sets `secs` to `raw.secs` when `raw.secs` is a number, otherwise `0`.
  - Sets `nanos` to `raw.nanos` when `raw.nanos` is a number, otherwise `0`.
  - Returns the result of `Math.max(0, Math.round(secs * 1000 + nanos / 1_000_000))`.
- **If** `raw` is a string:
  - Calls `/^([0-9.]+)\s*(ns|µs|us|ms|s)$/i.exec(raw.trim())` (as `m`).
  - **If** `m`:
    - Calls `Number.parseFloat(m[1]!)` (as `val`).
    - Calls `m[2]!.toLowerCase()` (as `unit`).
    - If `unit` is "s", returns the result of `Math.round(val * 1000)`.
    - If `unit` is "ms", returns the result of `Math.round(val)`.
    - If `unit` is "us" or `unit` is "µs", returns the result of `Math.round(val / 1000)`.
    - If `unit` is "ns", returns the result of `Math.round(val / 1_000_000)`.
- Returns `0`.

*Source: [runners.ts:1540–1559](../../../../../packages/vibestack/src/qa/runners.ts#L1540-L1559)*

### `parseFoundryTestJson(stdout)`

Parse `forge test --json` output into per-contract-path QA outcomes.

*Takes `stdout` (`string`); returns `Map<string, QaFileOutcome>`.*

- Calls `stdout.trim()` (as `trimmed`).
- Sets `jsonText` to `undefined`.
- **If** `trimmed` starts with `"{"`:
  - Updates `jsonText = trimmed`.
- **Otherwise:**
  - Calls `trimmed.split(/\r?\n/)` (as `lines`).
  - **For let i = lines.length - 1; i >= 0; i--:**
    - **If** `lines[i]!.trim().startsWith("{")`:
      - Updates `jsonText = lines.slice(i).join("\n").trim()`.
      - Exits the loop.
- Sets `out` to `new Map<string, QaFileOutcome>()`.
- Returns `out` if `jsonText` is missing or false.
- Sets `parsed` to `undefined`.
- Tries to updates `parsed = JSON.parse(jsonText) as Record<string, FoundryContractResul…`; if that fails, returns `out`.
- Sets `byFile` to `new Map<string, { assertions: QaAssertionResult[]; durationMs: number }>()`.
- **For each `[contractKey, contractRes]` in `Object.entries(parsed)`:**
  - If `contractRes` is missing or false or `contractRes` is not an object or `contractRes.test_results` is missing or false, skips to the next iteration.
  - Calls `contractKey.lastIndexOf(":")` (as `colon`).
  - Calls `(colon > 0 ? contractKey.slice(0, colon) : contractKey).replaceAll("\\", "/").replace(/…` (as `rawFile`).
  - Sets `contractName` to `contractKey.slice(colon + 1)` when `colon` exceeds `0`, otherwise `contractKey`.
  - Sets `bucket` to `byFile.get(rawFile) ?? { assertions: [], durationMs: 0 }`.
  - Updates `bucket.durationMs += parseFoundryDurationMs(contractRes.duration)`.
  - **For each `[testSig, tc]` in `Object.entries(contractRes.test_results)`:**
    - Calls `(tc.status ?? "").toLowerCase()` (as `rawStatus`).
    - Sets `status` to `"passed"` when `rawStatus` is "success", otherwise `rawStatus === "skipped" ? "skipped" : "failed"`.
    - Calls `parseFoundryDurationMs(tc.duration)` (as `dur`).
    - Sets `failureMessages` to `[]`.
    - **If** `status` is "failed":
      - Sets `parts` to `[]`.
      - If `tc.reason`, appends `tc.reason` to `parts`.
      - If `tc.decoded_logs?.length`, appends `tc.decoded_logs.join("\n")` to `parts`.
      - Appends `parts.join("\n") || `${contractName}::${testSig} failed`` to `failureMessages`.
    - Appends `{ fullName: `${contractName}::${testSig}`, title: testSig, …` to `bucket.assertions`.
  - Saves `rawFile` in `byFile`.
- **For each `[file, bucket]` in `byFile`:**
  - Saves `file` in `out`.
- Returns `out`.

*Source: [runners.ts:1562–1622](../../../../../packages/vibestack/src/qa/runners.ts#L1562-L1622)*

### `resolveSoliditySurgicalFunctions(absFile, stories, specDir)`

*Takes `absFile` (`string`), `stories` (`readonly QaStory[]`), and `specDir` (`string`); returns `string[] | undefined`.*

Returns the result of `extractLineRegexTestNames( absFile, stories, specDir, /^\s*function\s+((?:test|invarian…`.

*Source: [runners.ts:1624–1632](../../../../../packages/vibestack/src/qa/runners.ts#L1624-L1632)*

### `foundryRunner`

*Returns `QaRunner`.*

Sets `foundryRunner` to `{ id: "foundry", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if…`.

*Source: [runners.ts:1634–1703](../../../../../packages/vibestack/src/qa/runners.ts#L1634-L1703)*

### `isCStyleAnnotationSkippable(t)`

--------------------------------------------------------------------------- 5. Swift Runner (`swift test --xunit-output`) ---------------------------------------------------------------------------

*Takes `t` (`string`); returns `boolean`.*

Returns `!t || t.startsWith("//") || t.startsWith("/*") || t.startsWith("*") || t.startsWith("@")`.

*Source: [runners.ts:1709–1710](../../../../../packages/vibestack/src/qa/runners.ts#L1709-L1710)*

### `resolveSwiftSurgicalFilters(absFile, stories, specDir)`

*Takes `absFile` (`string`), `stories` (`readonly QaStory[]`), and `specDir` (`string`); returns `string[] | undefined`.*

Returns the result of `extractCitedTestNames(absFile, stories, specDir, { allTests: (lines) => { const map = n…`.

*Source: [runners.ts:1712–1730](../../../../../packages/vibestack/src/qa/runners.ts#L1712-L1730)*

### `mapClassTestToRelFile(classname, testFiles, classToFile?)`

*Takes `classname` (`string`), `testFiles` (`readonly string[]`), and optional `classToFile` (`ReadonlyMap<string, string>`); returns `string | undefined`.*

- Sets `simpleClass` to `classname.split(".").at(-1) ?? classname`.
- **If** `simpleClass`:
  - Calls `classToFile?.get(simpleClass)` (as `byDecl`).
  - Returns `byDecl` if `byDecl`.
  - Finds the matching item in `testFiles` ((f) => path.basename(f, path.extname(f)) === simpleClass) (as `exact`).
  - Returns `exact` if `exact`.
- Returns `testFiles.length === 1 ? testFiles[0] : undefined`.

*Source: [runners.ts:1732–1745](../../../../../packages/vibestack/src/qa/runners.ts#L1732-L1745)*

### `swiftRunner`

*Returns `QaRunner`.*

Sets `swiftRunner` to `{ id: "swift", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if (…`.

*Source: [runners.ts:1747–1794](../../../../../packages/vibestack/src/qa/runners.ts#L1747-L1794)*

### `gradleReports(root, dir)`

--------------------------------------------------------------------------- 6. Gradle Runner (`./gradlew test --tests <fqcn>`) ---------------------------------------------------------------------------

*Takes `root` (`string`) and `dir` (`string`).*

Returns `[]` if `!fs.existsSync(dir)`, calls `assertPathWithinRoot(root, path.relative(root, dir))`, and returns the result of `fs.readdirSync(dir, { withFileTypes: true }) .filter((entry) => entry.isFile() && /^TES…`.

*Source: [runners.ts:1800–1806](../../../../../packages/vibestack/src/qa/runners.ts#L1800-L1806)*

### `gradleTestTask(req)`

*Takes `req` (`QaBatchRequest`); returns `{ missing: string; args?: undefined; classes?: undefined; reportDir?: undefined; } | { args: string[]; classes: Map<string, string>; reportDir: any; missing?: undefined; }`.*

- Sets `first` to `req.testFiles[0]`.
- Sets `target` to `first && gradleTarget(req.root, first)`.
- Throws `Error` if `target` is missing or false or `target.dir` is not `req.ownerDir`.
- Sets `classes` to `new Map<string, string>()`.
- Sets `filters` to `new Set<string>()`.
- **For each `file` in `req.testFiles`:**
  - Throws `Error` (`"Mixed Gradle test modules"`) if `file` is not `first` and `gradleTarget(req.root, file)?.moduleDir` is not `target.moduleDir`.
  - Sets `stories` to `req.storiesByFile.get(file) ?? []`.
  - Calls `resolvePolyglotStoryTests(path.join(req.root, file), "gradle", stories, req.specDir)` — Map each selected story in a shared polyglot test file (`.rs`, `.py`, `.t.sol`, `.swift`, `.kt`) to the specific test functions citing that story or its rules for per-story pass/fail attribution. (as `methods`).
  - Returns `{ missing: file }` if `!methods?.size`.
  - **For each `names` in `methods.values()`:**
    - **For each `name` in `names`:**
      - Calls `name.slice(0, name.lastIndexOf("."))` (as `cls`).
      - Throws `Error` if `!SAFE_GRADLE_FILTER_RE.test(cls)` or `classes` already contains `cls` and `classes.get(cls)` is not `file`.
      - Saves `cls` in `classes`.
      - Calls `filters.add(SAFE_GRADLE_FILTER_RE.test(name) ? name : cls)`.
- Sets `args` to `[target.task, "--rerun", ...[...filters].flatMap((filter) => ["--tests", filter])]`.
- Returns `{ args, classes, reportDir: target.reportDir }`.

*Source: [runners.ts:1808–1832](../../../../../packages/vibestack/src/qa/runners.ts#L1808-L1832)*

### `gradleRunner`

*Returns `QaRunner`.*

Sets `gradleRunner` to `{ id: "gradle", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if …`.

*Source: [runners.ts:1834–1868](../../../../../packages/vibestack/src/qa/runners.ts#L1834-L1868)*

### `QA_RUNNERS`

--------------------------------------------------------------------------- Runner Registry & Selection ---------------------------------------------------------------------------

*Returns `readonly QaRunner[]`.*

Sets `QA_RUNNERS` to `[ cargoRunner, pytestRunner, foundryRunner, swiftRunner, gradleRunner, vitestRunner…`.

*Source: [runners.ts:1874–1881](../../../../../packages/vibestack/src/qa/runners.ts#L1874-L1881)*

### `selectQaRunner(relFile, ownerLang?)`

*Takes `relFile` (`string`) and optional `ownerLang` (`TargetLang`); returns `QaRunner`.*

- Calls `relFile.replaceAll("\\", "/")` (as `normalized`).
- **For each `runner` in `QA_RUNNERS`:**
  - Returns `runner` if `runner.matchesFile(normalized, undefined)`.
- **If** `ownerLang`:
  - **For each `runner` in `QA_RUNNERS`:**
    - Returns `runner` if `runner.matchesFile(normalized, ownerLang)`.
- Returns `vitestRunner`.

*Source: [runners.ts:1883–1894](../../../../../packages/vibestack/src/qa/runners.ts#L1883-L1894)*
