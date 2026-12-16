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

Delegates to `rel.split(path.sep).join("/")`.

*Source: [runners.ts:71–73](../../../../../packages/vibestack/src/qa/runners.ts#L71-L73)*

### `isExecutableFile(candidate)`

*Takes `candidate` (`string`); returns `boolean`.*

- Tries the following:
  - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
  - Delegates to `fs.statSync(candidate).isFile()`.
  On failure:
    - Returns false.

*Source: [runners.ts:75–82](../../../../../packages/vibestack/src/qa/runners.ts#L75-L82)*

### `assertPathWithinRoot(root, relFile)`

*Takes `root` (`string`) and `relFile` (`string`); returns `string`.*

- Throws an error (`QA test path must be relative to project root: ${relFile}`) if the direction file is missing or `relFile.includes("\0")` or `path.isAbsolute(relFile)`.
- Calls `fs.realpathSync(path.resolve(root))`.
- Calls `path.resolve(canonicalRoot, relFile)`.
- Calls `path.relative(canonicalRoot, abs)`.
- Throws an error (`QA test path escapes project root: ${relFile}`) if the direction is missing or the direction starts with ".." or `path.isAbsolute(rel)`.
- When `fs.existsSync(abs)`:
  - Calls `fs.realpathSync(abs)`.
  - Calls `path.relative(canonicalRoot, realAbs)`.
  - Throws an error (`QA test path escapes project root via symlink: ${relFile}`) if the real direction is missing or the real direction starts with ".." or `path.isAbsolute(realRel)`.
  - Returns the real abs.
- Returns the abs.

*Source: [runners.ts:84–103](../../../../../packages/vibestack/src/qa/runners.ts#L84-L103)*

### `resolveSafeGradlewPath(root, ownerDir)`

*Takes `root` (`string`) and `ownerDir` (`string`); returns `string | undefined`.*

- Calls `fs.realpathSync(path.resolve(root))`.
- Calls `fs.realpathSync(path.resolve(ownerDir))`.
- Calls `path.relative(canonicalRoot, canonicalOwner)`.
- Throws an error (`Gradle owner directory escapes project root: ${ownerDir}`) if the owner direction starts with ".." or `path.isAbsolute(ownerRel)`.
- Calls `path.join(canonicalOwner, process.platform === "win32" ? "gradlew.bat" : "gradlew")`.
- Calls `fs.lstatSync(gradlew, { throwIfNoEntry: false })`.
- Returns nothing (`undefined`) if the lstat is missing.
- Sets the real gradlew to nothing (`undefined`).
- Tries to updates the real gradlew to `fs.realpathSync(gradlew)`; if that fails, throws an error (`Gradle wrapper is a broken symlink: ${gradlew}`).
- Calls `path.relative(canonicalOwner, realGradlew)`.
- Calls `path.relative(canonicalRoot, realGradlew)`.
- Throws an error (`Gradle wrapper escapes repository containment: ${gradlew}`) if the direction to owner is missing or the direction to owner starts with ".." or `path.isAbsolute(relToOwner)` or the direction to root is missing or the direction to root starts with ".." or `path.isAbsolute(re…`.
- Throws an error (`Gradle wrapper is not executable: ${gradlew}`) if `!isExecutableFile(realGradlew)`.
- Returns the real gradlew.

*Source: [runners.ts:105–141](../../../../../packages/vibestack/src/qa/runners.ts#L105-L141)*

### `detectMissingPrebuildRemediation(messages)`

*Takes `messages` (`readonly string[]`); returns `string | undefined`.*

- Walks through each message in the messages:
  - When `MISSING_PREBUILD_ERROR_RE.test(msg)`:
    - Returns Remediation: generated Python modules in gen/ appear missing. Run `vibestack gen` (or `p… if `/ModuleNotFoundError:\s*No module named ['"]gen/i.test(msg)`.
    - Returns Remediation: generated Rust crate in gen/ appears missing or unbuilt. Run `vibestack gen… when `/can't find crate for `[A-Za-z0-9_]*gen`|unresolved import `[A-Za-z0-9_]*gen/i.test(msg)`, otherwise returns Remediation: generated or built artifacts appear missing (e.g. gen/, generated/, dist/).….
- Returns nothing (`undefined`).

*Source: [runners.ts:143–156](../../../../../packages/vibestack/src/qa/runners.ts#L143-L156)*

### `DEFAULT_QA_TIMEOUT_MS`

*Returns `300000`.*

Sets the default qa timeout milliseconds (`DEFAULT_QA_TIMEOUT_MS`) to `300_000`.

*Source: [runners.ts:159](../../../../../packages/vibestack/src/qa/runners.ts#L159)*

### `qaSpawnLimits()`

*Returns `{ readonly timeoutMs: number; readonly maxOutputChars: number; }`.*

Parses the process's environment vibestack qa timeout milliseconds as a number, sets the timeout milliseconds to whether `Number.isInteger(configuredTimeout)` and the configured timeout exceeds 0 and the configured timeout is below `…`, and returns `{ timeoutMs, maxOutputChars: MAX_VITEST_OUTPUT_CHARS }`.

*Source: [runners.ts:161–166](../../../../../packages/vibestack/src/qa/runners.ts#L161-L166)*

### `spawnSafe(bin, args, cwd, extraEnv?, limits?)`

*Takes `bin` (`string`), `args` (`readonly string[]`), `cwd` (`string`), optional `extraEnv` (`Readonly<Record<string, string>>`), and optional `limits` (`{ readonly timeoutMs: number; readonly maxOutputChars: numb…`); asynchronously returns `Promise<SpawnResult>`.*

Returns `new Promise<SpawnResult>((resolve, reject) => { const env = { ...process.env, NO_COLOR: "…`.

*Source: [runners.ts:175–210](../../../../../packages/vibestack/src/qa/runners.ts#L175-L210)*

### `ownerRelativePath(relFile, ownerRelPrefix)`

*Takes `relFile` (`string`) and `ownerRelPrefix` (`string`); returns `string`.*

Calls `relFile.replaceAll("\\", "/")`, then returns whether the owner direction prefix exists and `norm.startsWith(ownerRelPrefix) ? norm.slice(ownerRelPrefix.length) : n…`.

*Source: [runners.ts:212–215](../../../../../packages/vibestack/src/qa/runners.ts#L212-L215)*

### `findToolchainBin(name, extraDirs)`

*Takes `name` (`string`) and `extraDirs` (`readonly string[]`); returns `string | undefined`.*

- Calls `onPath(name)`.
- Returns the from path if the from path exists.
- Sets the exe name to ``${name}.exe`` when the process' platform is "win32" and the name does not end with ".exe", otherwise the name.
- Walks through each directory in the extra dirs:
  - Calls `path.join(dir, exeName)`.
  - Returns the candidate if `isExecutableFile(candidate)`.
- Returns nothing (`undefined`).

*Source: [runners.ts:217–226](../../../../../packages/vibestack/src/qa/runners.ts#L217-L226)*

### `envWithPrependedPath(binPath)`

*Takes `binPath` (`string`); returns `Record<string, string>`.*

Calls `path.dirname(binPath)`, sets the current to process.env.PATH ?? ", and returns an empty object when `current.split(path.delimiter).includes(dir)`, otherwise returns `{ PATH: current ? `${dir}${path.delimiter}${current}` : dir }`.

*Source: [runners.ts:228–233](../../../../../packages/vibestack/src/qa/runners.ts#L228-L233)*

### `buildPytestPythonPath(ownerDir, existing?)`

*Takes `ownerDir` (`string`) and optional `existing`; returns `string`.*

- Sets the parts to `[ownerDir]`.
- Calls `path.join(ownerDir, "src")`.
- If `fs.existsSync(srcDir)`, appends the source directory to the parts.
- If the existing exists, appends the existing to the parts.
- Delegates to `parts.join(path.delimiter)`.

*Source: [runners.ts:235–241](../../../../../packages/vibestack/src/qa/runners.ts#L235-L241)*

### `buildSwiftTestFilter(filters)`

*Takes `filters` (`readonly string[]`); returns `string | undefined`.*

Returns nothing (`undefined`) if the filters is empty, then returns the first item in the filters when the filters' length is 1, otherwise returns ``(?:^|[./])(${filters.map((f) => f.replaceAll(".", "[./]")).join("|")})$``.

*Source: [runners.ts:243–247](../../../../../packages/vibestack/src/qa/runners.ts#L243-L247)*

### `matchAssertionToTestName(assertion, testName, file?)`

*Takes `assertion` (`QaAssertionResult`), `testName` (`string`), and optional `file` (`string`); returns `boolean`.*

- Returns whether `assertion.fullName.split(/[([]/, 1)[0]` is the test name if the file exists and `/\.(?:kt|java)$/.test(file)`.
- Returns whether the assertion's pytest name is the test name if the assertion's pytest name is present.
- Returns whether the assertion's full name is the test name or `(assertion.fullName.startsWith(testName + "::") && /^(…` if `file?.endsWith(".rs")`.
- Returns true if the assertion's full name is the test name or the assertion's title is the test name.
- Sets the base title to `assertion.title.replace(/\(.*\)$/, "").split("[", 1)[0]`.
- Returns true if the base title is the test name.
- Returns true if the assertion's full name ends with `::${testName}` or the assertion's full name ends with `.${testName}` or the assertion's full name ends with `/${testName}`.
- Sets the base full to `assertion.fullName.replace(/\(.*\)$/, "").split("[", 1)[0]`.
- Returns whether the base full is the test name or the base full ends with `::${testName}` or `baseFull.endsWith(`.${test…`.

*Source: [runners.ts:249–264](../../../../../packages/vibestack/src/qa/runners.ts#L249-L264)*

### `readExistingLines(absFile)`

*Takes `absFile` (`string`); returns `{ text: string; lines: string[]; } | undefined`.*

- Returns nothing (`undefined`) if `!fs.existsSync(absFile)`.
- Tries the following:
  - Calls `fs.readFileSync(absFile, "utf8")`.
  - Returns `{ text, lines: text.split(/\r?\n/) }`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [runners.ts:272–280](../../../../../packages/vibestack/src/qa/runners.ts#L272-L280)*

### `parsePolyglotTestSpans(lines, runnerId)`

*Takes `lines` (`readonly string[]`) and `runnerId` (`QaRunnerId`); returns `{ spans: PolyglotTestSpan[]; isSkippable: (t: string) => boolean; }`.*

- Sets the spans to an empty list.
- When the runner ID is "foundry":
  - For let i = 0; i < lines.length; i += 1:
    - Calls `/^\s*function\s+((?:test|invariant)[A-Za-z0-9_]*)\s*\(/.exec(lines[i]!)`.
    - If the m exists, appends `{ name: m[1]!, startLine: i + 1, endLine: findCodeBraceBloc…` to the spans.
  - **`isSkippable(t)`** — Returns whether the t is missing or the t starts with "//" or the t starts with "/*" or the t starts with "*".
- When the runner ID is "swift":
  - Sets the current class to "".
  - For let i = 0; i < lines.length; i += 1:
    - Calls `/^\s*(?:public\s+|internal\s+|final\s+)*class\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(lines[…`.
    - If the cls match exists, updates the current class to `clsMatch[1]!`.
    - Calls `/^\s*(?:override\s+)?func\s+(test[A-Za-z0-9_]*)\s*\(/.exec(lines[i]!)`.
    - If the function match exists, appends `{ name: currentClass ? `${currentClass}.${fnMatch[1]!}` : f…` to the spans.
  - Returns `{ spans, isSkippable: isCStyleAnnotationSkippable }`.
- **`isSkippable()`** — Returns false.

*Source: [runners.ts:282–308](../../../../../packages/vibestack/src/qa/runners.ts#L282-L308)*

### `resolvePolyglotStoryTests(absFile, runnerId, selectedStories, specDir?)`

Map each selected story in a shared polyglot test file (`.rs`, `.py`, `.t.sol`, `.swift`, `.kt`) to the specific test functions citing that story or its rules for per-story pass/fail attribution.

*Takes `absFile` (`string`), `runnerId` (`QaRunnerId`), `selectedStories` (`readonly QaStory[]`), and optional `specDir` (`string`); returns `Map<string, string[]> | undefined`.*

- Returns nothing (`undefined`) if the runner ID is "vitest" or the selected stories is empty.
- Calls `readExistingLines(absFile)`.
- Returns nothing (`undefined`) if the loaded is missing.
- Sets `{ text, lines }` to the loaded.
- Calls `storyCitationLines(absFile, text, selectedStories, specDir)`.
- Returns nothing (`undefined`) if the lines by story is missing.
- Sets the result to whether `new Map<string, string[]>()`.
- When the runner ID is "cargo" or the runner ID is "pytest" or the runner ID is "gradle":
  - Calls `polyglotTestNames(absFile, specDir)`.
  - Sets the prefix to runnerId === "cargo" ? rustTestModule(absFile)?.prefix ?? "" : ".
  - For each `[storyId, citeLines]` in `linesByStory`:
    - Sets the names to `new Set(citeLines.flatMap((line) => tests.get(line) ?? []))`.
    - If `names.size`, saves the story ID in the result.
  - Returns `result.size ? result : undefined`.
- Calls `parsePolyglotTestSpans(lines, runnerId)`.
- Returns nothing (`undefined`) if the spans is empty.
- Sets the span by start to `new Map<number, PolyglotTestSpan>(spans.map((s) => [s.startLine, s]))`.
- For each `[storyId, citeLines]` in `linesByStory`:
  - Sets the names to whether `new Set<string>()`.
  - Walks through each cite line in the cite lines:
    - Looks up the cite line in the span by start.
    - When the matched is missing:
      - For let ln = citeLine + 1; ln <= lines.length; ln += 1:
        - Looks up the ln in the span by start.
        - When the candidate exists:
          - Updates the matched to the candidate.
          - Exits the loop.
        - If `!isSkippable(lines[ln - 1]!.trim())`, exits the loop.
    - If the matched is missing, updates the matched to `spans.find((s) => s.startLine <= citeLine && citeLine <= s.…`.
    - If the matched exists, adds the matched's name to the names.
  - If the names' size exceeds 0, saves the story ID in the result.
- Returns whether the result's size exceeds `0 ? result : undefined`.

*Source: [runners.ts:314–360](../../../../../packages/vibestack/src/qa/runners.ts#L314-L360)*

### `assertionFailure(fullName, failures)`

*Takes `fullName` (`string`) and `failures` (`readonly string[]`); returns `string`.*

Calls `failures.join("\n").trim()`, then returns `detail ? `${detail} (${fullName})` : fullName`.

*Source: [runners.ts:362–365](../../../../../packages/vibestack/src/qa/runners.ts#L362-L365)*

### `summarizeAssertions(assertions, fallbackPassed, fallbackDurationMs, fallbackMessage?)`

*Takes `assertions` (`readonly QaAssertionResult[]`), `fallbackPassed` (`boolean`), `fallbackDurationMs` (`number`), and optional `fallbackMessage` (`string`); returns `QaFileOutcome`.*

- Returns `{ passed: fallbackPassed, durationMs: fallbackDurationMs, messages: fallbackPassed ? [] :…` if the assertions is empty.
- Sets the messages to an empty list.
- Sets the test results to whether `new Map<string, "pass" | "fail">()`.
- Sets the has failed to false.
- Sets the duration milliseconds to 0.
- Walks through each a in the assertions:
  - Updates `durationMs += a.durationMs`.
  - When its status is "passed" or its status is "failed":
    - Sets the status to "pass" when its status is "passed", otherwise "fail".
    - Saves its full name in the test results.
    - Saves its title in the test results.
  - When its status is "failed":
    - Updates the has failed to true.
    - Appends `assertionFailure(a.fullName, a.failureMessages)` to the messages.
- Sets the all skipped to `assertions.length > 0 && assertions.every((a) => a.status === "skipped")`.
- If the all skipped exists, appends ``all ${assertions.length} test(s) were skipped or not execu…` to the messages.
- Sets the passed to whether the has failed is missing and the all skipped is missing and the fallback passed exists.
- If the passed is missing and the messages is empty and the fallback message exists, appends the fallback message to the messages.
- Returns whether `{ passed, durationMs: durationMs || fallbackDurationMs, messages, assertions, ...(testRes…`.

*Source: [runners.ts:367–410](../../../../../packages/vibestack/src/qa/runners.ts#L367-L410)*

### `storyCitationLines(absFile, text, selectedStories, specDir)`

*Takes `absFile` (`string`), `text` (`string`), `selectedStories` (`readonly QaStory[]`), and `specDir` (`string`); returns `Map<string, number[]> | undefined`.*

- Returns nothing (`undefined`) if the selected stories is empty.
- Calls `fileCitations(absFile, text, specDir)`.
- Returns nothing (`undefined`) if the rows is empty.
- Sets the target to story IDs to whether `new Map<string, string[]>()`.
- Sets the add to `(key: string, storyId: string) => { const list = targetToStoryIds.get(key); if (lis…`.
- Walks through each story in the selected stories:
  - Walks through each title in its citation headings:
    - Calls `add(`${story.spec}\0${title}`, story.id)`.
- Sets the lines by story to whether `new Map<string, number[]>()`.
- Walks through each story in the selected stories:
  - Saves its ID in the lines by story.
- Walks through each row in the rows:
  - Calls `targetToStoryIds.get(citationKey(row))`.
  - When `matched?.length`:
    - Calls `row.at.lastIndexOf(":")`.
    - Sets the line number to `Number.parseInt(row.at.slice(colon + 1), 10)` when the colon exceeds 0, otherwise `NaN`.
    - Returns nothing (`undefined`) if the line number is not a valid number.
    - Walks through each story ID in the matched:
      - Appends the line number to `linesByStory.get(storyId)!`.
- Returns the lines by story.

*Source: [runners.ts:412–443](../../../../../packages/vibestack/src/qa/runners.ts#L412-L443)*

### `extractCitedTestNames(absFile, selectedStories, specDir, options)`

*Takes `absFile` (`string`), `selectedStories` (`readonly QaStory[]`), `specDir` (`string`), and `options` (`{ readonly allTests: (lines: readonly string[]) => Map<numb…`); returns `string[] | undefined`.*

- Returns nothing (`undefined`) if the selected stories is empty.
- Calls `readExistingLines(absFile)`.
- Returns nothing (`undefined`) if the loaded is missing.
- Sets `{ text, lines }` to the loaded.
- Calls `options.allTests(lines)`.
- Returns nothing (`undefined`) if the test at line's size is below 2.
- Calls `storyCitationLines(absFile, text, selectedStories, specDir)`.
- Returns nothing (`undefined`) if the lines by story is missing.
- Sets the selected names to whether `new Set<string>()`.
- Walks through each cite lines in `linesByStory.values()`:
  - Returns nothing (`undefined`) if the cite lines is empty.
  - Sets the mapped for story to false.
  - Walks through each cite line in the cite lines:
    - Looks up the cite line in the test at line.
    - When the found name is missing:
      - For let ln = citeLine + 1; ln <= lines.length; ln++:
        - Looks up the ln in the test at line.
        - When the candidate exists:
          - Updates the found name to the candidate.
          - Exits the loop.
        - If `!options.isSkippableBetween(lines[ln - 1]!.trim(), ln)`, exits the loop.
    - Returns nothing (`undefined`) if the found name is missing or `!options.validateName(foundName)`.
    - Adds the found name to the selected names.
    - Updates the mapped for story to true.
  - Returns nothing (`undefined`) if the mapped for story is missing.
- Returns nothing (`undefined`) if the selected names' size is 0 or the selected names' size is at least the test at line's size.
- Delegates to `[...selectedNames].sort()`.

*Source: [runners.ts:445–490](../../../../../packages/vibestack/src/qa/runners.ts#L445-L490)*

### `missingToolOutcome(runnerId, stderr, remediation)`

*Takes `runnerId` (`QaRunnerId`), `stderr` (`string`), and `remediation` (`string`); returns `QaBatchOutcome`.*

Returns `{ runnerId, exitCode: 127, stdout: "", stderr, durationMs: 0, fileResults: new Map(), rem…`.

*Source: [runners.ts:492–494](../../../../../packages/vibestack/src/qa/runners.ts#L492-L494)*

### `recordSpawn(acc, res)`

*Takes `acc` (`SpawnAccumulator`) and `res` (`SpawnResult`).*

If `res.timedOut`, updates `acc.anyTimedOut = true`, if the response's exit code is not 0, updates `acc.overallExit = res.exitCode`, if `res.stdout`, appends the response's stdout to the acc's stdout, and if `res.stderr`, appends the response's stderr to the acc's stderr.

*Source: [runners.ts:503–508](../../../../../packages/vibestack/src/qa/runners.ts#L503-L508)*

### `finalizeAccBatchOutcome(runnerId, acc, timeoutMs, started, fileResults)`

*Takes `runnerId` (`QaRunnerId`), `acc` (`SpawnAccumulator`), `timeoutMs` (`number`), `started` (`number`), and `fileResults` (`Map<string, QaFileOutcome>`); returns `QaBatchOutcome`.*

Calls `acc.stdout.join("\n")`, calls `acc.stderr.join("\n")`, calls `detectMissingPrebuildRemediation([stderr, stdout])`, and returns `{ runnerId, exitCode: acc.overallExit, timedOut: acc.anyTimedOut, timeoutMs, stdout, stde…`.

*Source: [runners.ts:510–531](../../../../../packages/vibestack/src/qa/runners.ts#L510-L531)*

### `recordFoundryFileResult(parsed, relFile, localRel, res, durationMs, timeoutMs, fileResults)`

*Takes `parsed` (`ReadonlyMap<string, QaFileOutcome>`), `relFile` (`string`), `localRel` (`string`), `res` (`SpawnResult`), `durationMs` (`number`), `timeoutMs` (`number`), and `fileResults` (`Map<string, QaFileOutcome>`).*

- Sets the matched to `parsed.get(localRel) ?? parsed.get(relFile) ?? [...parsed.entries()].find(([k]) => …`.
- When the matched exists and the response's timed out is missing:
  - Saves the direction file in the file results.
  - Returns.
- Sets the fallback message to ``forge test timed out after ${timeoutMs}ms`` when `res.timedOut`, otherwise ``${res.stderr}\n${res.…`.
- Saves the direction file in the file results.

*Source: [runners.ts:533–551](../../../../../packages/vibestack/src/qa/runners.ts#L533-L551)*

### `runClassJunitRunner(runnerId, bin, args, req, started, readXmlReports, exactClasses?)`

*Takes `runnerId` (`QaRunnerId`), `bin` (`string`), `args` (`readonly string[]`), `req` (`QaBatchRequest`), `started` (`number`), `readXmlReports` (`() => readonly string[]`), and optional `exactClasses` (`ReadonlyMap<string, string>`); asynchronously returns `Promise<QaBatchOutcome>`.*

- Calls `qaSpawnLimits()`.
- Awaits `spawnSafe(bin, args, req.ownerDir, undefined, limits)`.
- Calls `Math.round(performance.now() - started)`.
- Sets the assertions by file to `new Map<string, QaAssertionResult[]>(req.testFiles.map((f) => [f, []]))`.
- Sets the class to file to `exactClasses ?? buildClassToFileMap(req.root, req.testFiles)`.
- Walks through each xml in `readXmlReports()`:
  - Calls `appendJunitClassAssertions(xml, req.testFiles, assertionsByFile, classToFile, !!exactCl…`.
- Delegates to `finalizeClassJunitBatch(runnerId, req.testFiles, assertionsByFile, res, durationMs, lim…`.

*Source: [runners.ts:553–571](../../../../../packages/vibestack/src/qa/runners.ts#L553-L571)*

### `finalizeClassJunitBatch(runnerId, testFiles, assertionsByFile, res, durationMs, timeoutMs)`

*Takes `runnerId` (`QaRunnerId`), `testFiles` (`readonly string[]`), `assertionsByFile` (`ReadonlyMap<string, QaAssertionResult[]>`), `res` (`SpawnResult`), `durationMs` (`number`), and `timeoutMs` (`number`); returns `QaBatchOutcome`.*

- Sets the file results to whether `new Map<string, QaFileOutcome>()`.
- Sets the fallback message to ``${runnerId} batch timed out`` when `res.timedOut`, otherwise ``${res.stderr}\n${res.stdout}`.trim(…`.
- Sets the failed case to whether the runner ID is "gradle" and the response's exit code is 1 and `[...assertionsByFile.values()].some(…`.
- Walks through each f in the test files:
  - Sets the list to `assertionsByFile.get(f) ?? []`.
  - If the list is non-empty or the response's exit code is not 0 or `res.timedOut`, saves the f in the file results.
- Calls `detectMissingPrebuildRemediation([res.stderr, res.stdout])`.
- Returns `{ runnerId, exitCode: res.exitCode, timedOut: res.timedOut, timeoutMs, stdout: res.stdout…`.

*Source: [runners.ts:573–605](../../../../../packages/vibestack/src/qa/runners.ts#L573-L605)*

### `buildClassToFileMap(root, testFiles)`

*Takes `root` (`string`) and `testFiles` (`readonly string[]`); returns `Map<string, string>`.*

- Sets the map to whether `new Map<string, string>()`.
- Walks through each direction file in the test files:
  - Calls `readExistingLines(path.join(root, relFile))`.
  - When the loaded exists:
    - Walks through each line in the loaded's lines:
      - Calls `/^\s*(?:public\s+|internal\s+|private\s+|open\s+|final\s+)*(?:class|struct)\s+([A-Za-z_…`.
      - If the m exists and the map does not contain `m[1]!`, saves `m[1]!` in the map.
- Returns the map.

*Source: [runners.ts:607–618](../../../../../packages/vibestack/src/qa/runners.ts#L607-L618)*

### `appendJunitClassAssertions(xml, testFiles, assertionsByFile, classToFile, exact)`

*Takes `xml` (`string`), `testFiles` (`readonly string[]`), `assertionsByFile` (`Map<string, QaAssertionResult[]>`), `classToFile` (`ReadonlyMap<string, string>`), and `exact` (`boolean`).*

- Walks through each tc in `parseJunitXml(xml)`:
  - Sets the mapped to `classToFile.get(tc.classname)` when the exact exists, otherwise `mapClassTestToRelFile(tc.classname, testFil…`.
  - If the mapped exists, appends `{ fullName: tc.classname ? `${tc.classname}.${tc.name}` : t…` to `assertionsByFile.get(mapped)!`.

*Source: [runners.ts:620–638](../../../../../packages/vibestack/src/qa/runners.ts#L620-L638)*

### `extractLineRegexTestNames(absFile, stories, specDir, pattern, isSkippableBetween)`

*Takes `absFile` (`string`), `stories` (`readonly QaStory[]`), `specDir` (`string`), `pattern` (`RegExp`), and `isSkippableBetween` (`(trimmed: string) => boolean`); returns `string[] | undefined`.*

Delegates to `extractCitedTestNames(absFile, stories, specDir, { allTests: (lines) => { const map = n…`.

*Source: [runners.ts:640–659](../../../../../packages/vibestack/src/qa/runners.ts#L640-L659)*

### `vitestRunner`

*Returns `QaRunner`.*

Sets the vitest runner to `{ id: "vitest", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if …`.

*Source: [runners.ts:686–804](../../../../../packages/vibestack/src/qa/runners.ts#L686-L804)*

### `parseCargoNextestJson(stdout)`

Parse `cargo nextest run --message-format libtest-json-plus` NDJSON stdout into QA assertions.

*Takes `stdout` (`string`); returns `QaAssertionResult[]`.*

Delegates to `parseCargoNextestJsonWithTargets(stdout).map(({ assertion }) => assertion)`.

*Source: [runners.ts:811–813](../../../../../packages/vibestack/src/qa/runners.ts#L811-L813)*

### `extractNextestBinaryTarget(rawName)`

*Takes `rawName` (`string`); returns `{ readonly binaryTarget?: string; readonly testName: string; }`.*

- Calls `rawName.indexOf("$")`.
- Returns `{ testName: rawName }` if the dollar is at most 0.
- Calls `rawName.slice(0, dollar)`.
- Sets the test name to whether `rawName.slice(dollar + 1)` or the raw name exists.
- Calls `binaryId.lastIndexOf("::")`.
- Returns whether `{ binaryTarget: sep` is at least `0 ? binaryId.slice(sep + 2) : "lib", testName, }`.

*Source: [runners.ts:820–830](../../../../../packages/vibestack/src/qa/runners.ts#L820-L830)*

### `parseJsonLines(stdout)`

*Takes `stdout` (`string`); returns `Record<string, unknown>[]`.*

- Sets the records to an empty list.
- Walks through each raw line in `stdout.split(/\r?\n/)`:
  - Calls `rawLine.trim()`.
  - When the line starts with "{":
    - Tries to appends whether `JSON.parse(line) as Record<string, unknown>` to the records; if that fails, skips to the next iteration.
- Returns the records.

*Source: [runners.ts:832–844](../../../../../packages/vibestack/src/qa/runners.ts#L832-L844)*

### `parseCargoNextestJsonWithTargets(stdout)`

*Takes `stdout` (`string`); returns `NextestParsedEvent[]`.*

- Sets the events to an empty list.
- Walks through each evt in `parseJsonLines(stdout)`:
  - When it is a test:
    - Sets the event kind to its event.
    - When `!(eventKind !== "ok" && eventKind !== "failed" && eventKind !== "ignored")`:
      - Sets the raw name to its name when its name is a string, otherwise "test".
      - Calls `extractNextestBinaryTarget(rawName)`.
      - Sets the full name to the test name.
      - Sets the title to `fullName.split("::").at(-1) ?? fullName`.
      - Sets the status to "passed" when the event kind is "ok", otherwise eventKind === "ignored" ? "skipped" : "failed.
      - Sets the exec time to whether its exec time is a number and `Number.isFinite(evt.exec_time) ? evt.exec_time…`.
      - Calls `Math.max(0, Math.round(execTime * 1000))`.
      - Sets the failure messages to an empty list.
      - When the status is "failed":
        - Calls `[ typeof evt.stdout === "string" ? evt.stdout.trim() : "", typeof evt.stderr === "strin…`.
        - Appends whether the out exists or ``${fullName} failed`` to the failure messages.
      - Appends `{ binaryTarget, assertion: { fullName, title, status, durat…` to the events.
- Returns the events.

*Source: [runners.ts:846–871](../../../../../packages/vibestack/src/qa/runners.ts#L846-L871)*

### `readCargoManifestPackageName(cargoTomlPath)`

Read raw `[package] name` (preserving hyphens) from a `Cargo.toml` file.

*Takes `cargoTomlPath` (`string`); returns `string | undefined`.*

Delegates to `readRawCargoPackageName(cargoTomlPath)`.

*Source: [runners.ts:874–876](../../../../../packages/vibestack/src/qa/runners.ts#L874-L876)*

### `resolveCargoFileTarget(root, ownerDir, ownerRelPrefix, relFile, stories, specDir)`

*Takes `root` (`string`), `ownerDir` (`string`), `ownerRelPrefix` (`string`), `relFile` (`string`), `stories` (`readonly QaStory[]`), and `specDir` (`string`); returns `CargoFileTarget`.*

- Calls `ownerRelativePath(relFile, ownerRelPrefix)`.
- Calls `path.join(root, relFile)`.
- Calls `path.resolve(ownerDir)`.
- Sets the crate directory to the resolved owner.
- Sets the package name to nothing (`undefined`).
- For let cur = path.dirname(path.r…; ; cur = path.dirname(cur):
  - Calls `path.join(cur, "Cargo.toml")`.
  - Calls `readCargoManifestPackageName(candidate)` (Read raw `[package] name` (preserving hyphens) from a `Cargo.toml` file.).
  - When the found exists and `SAFE_TARGET_NAME_RE.test(found)`:
    - Updates the package name to the found.
    - Updates the crate directory to the cur.
    - Exits the loop.
  - If the cur is the resolved owner or the cur is `path.dirname(cur)`, exits the loop.
- Calls `rustTestModule(absFile)`.
- Calls `toPosix(path.relative(crateDir, module?.entry ?? absFile))`.
- Sets the integration match to `/^tests\/([^/]+)(?:\/main)?\.rs$/.exec(crateRel) ?? (packageName ? null : /^(?:.*\/…`.
- Sets the target kind to "all".
- Sets the test target name to nothing (`undefined`).
- Sets the bin name to the package name when the crate direction is "src/main.rs", otherwise `/^src\/bin\/([^/]+?)(?:\/main)?\.rs$/.ex…`.
- When the integration match exists and `SAFE_TARGET_NAME_RE.test(integrationMatch[1]!)`:
  - Updates the target kind to "test".
  - Updates the test target name to `integrationMatch[1]!`.
- Otherwise:
  - When the bin name exists and `SAFE_TARGET_NAME_RE.test(binName)`:
    - Updates the target kind to "bin".
    - Updates the test target name to the bin name.
  - Otherwise:
    - If the crate direction starts with "src/" and `fs.existsSync(path.join(crateDir, "src/lib.rs"))`, updates the target kind to "lib".
- Returns `{ relFile, localRel, absFile, crateDir, packageName, targetKind, testTargetName, ambiguou…` if `module?.ambiguous`.
- Calls `resolveRustSurgicalFunctions(absFile, stories, specDir, !module && targetKind !== "all")`.
- Returns `{ relFile, localRel, absFile, crateDir, packageName, targetKind, testTargetName, surgical…`.

*Source: [runners.ts:890–935](../../../../../packages/vibestack/src/qa/runners.ts#L890-L935)*

### `parseCargoArtifactExecutables(stdout)`

Extract compiled test executables from `cargo test --no-run --message-format=json*` NDJSON stdout.

*Takes `stdout` (`string`); returns `CargoCompiledArtifact[]`.*

- Sets the artifacts to an empty list.
- Walks through each evt in `parseJsonLines(stdout)`:
  - When its reason is "compiler-artifact":
    - When `!(typeof evt.executable !== "string" || !evt.executable)`:
      - Sets the profile to its profile.
      - When the profile exists and the profile's test is not false:
        - Sets the target to its target.
        - Sets the target name to the target's name when `typeof target?.name` is "string", otherwise "".
        - Sets the target kinds to `Array.isArray(target?.kind) ? target.kind.filter((k): k is string => typeof k === "…`.
        - Sets the source path to the target's source path when `typeof target?.src_path` is "string", otherwise nothing (`undefined`).
        - Appends `{ executable: evt.executable, targetName, targetKinds, srcP…` to the artifacts.
- Returns the artifacts.

*Source: [runners.ts:945–961](../../../../../packages/vibestack/src/qa/runners.ts#L945-L961)*

### `buildCargoTargetArgs(targets)`

*Takes `targets` (`readonly CargoFileTarget[]`); returns `string[]`.*

- Sets the arguments to an empty list.
- Sets the seen tests to whether `new Set<string>()`.
- Sets the include lib to false.
- Walks through each t in the targets:
  - Sets the ID to `t.targetKind + ":" + t.testTargetName`.
  - When its target kind is "test" or its target kind is "bin" and `t.testTargetName` and the seen tests does not contain the ID:
    - Adds the ID to the seen tests.
    - Appends --" + t.targetKind to the arguments.
  - Otherwise:
    - If its target kind is "lib", updates the include lib to true.
- If the include lib exists, appends "--lib" to the arguments.
- Returns the arguments.

*Source: [runners.ts:963–978](../../../../../packages/vibestack/src/qa/runners.ts#L963-L978)*

### `matchCompiledArtifact(target, artifacts)`

*Takes `target` (`CargoFileTarget`) and `artifacts` (`readonly CargoCompiledArtifact[]`); returns `CargoCompiledArtifact | undefined`.*

- Sets the real abs to nothing (`undefined`).
- Tries to updates the real abs to `fs.realpathSync(target.absFile)`; if that fails, updates the real abs to `path.resolve(target.absFile)`.
- Walks through each art in the artifacts:
  - When `art.srcPath`:
    - Sets the art real to nothing (`undefined`).
    - Tries to updates the art real to `fs.realpathSync(art.srcPath)`; if that fails, updates the art real to `path.resolve(art.srcPath)`.
    - Returns the art if the art real is the real abs.
- If the target's target kind is "test" or the target's target kind is "bin" and `target.testTargetName`, finds the entry in the artifacts where `art.targetKinds.includes(target.targetKind)` and `art…`.
- If the target's target kind is "lib", finds the entry in the artifacts where `art.targetKinds.some((k) => k === "lib" || k === "…`.
- Returns nothing (`undefined`).

*Source: [runners.ts:980–999](../../../../../packages/vibestack/src/qa/runners.ts#L980-L999)*

### `parseCargoTestOutput(stdout, stderr?)`

Parse standard `cargo test` text output (`test <name> ... ok|FAILED|ignored`) into QA assertions.

*Takes `stdout` (`string`) and optional `stderr` (`string`); returns `QaAssertionResult[]`.*

- Sets the failure details to whether `new Map<string, string>()`.
- Sets the combined to ``${stdout}\n${stderr}``.
- Sets the detail re to `/^---- (\S+) stdout ----\r?\n([\s\S]*?)(?=^---- \S+ stdout ----|^failures:|^test re…`.
- Walks through each match in `combined.matchAll(detailRe)`:
  - Sets the name to `match[1]`.
  - Calls `match[2]!.trim()`.
  - If the body exists, saves the name in the failure details.
- Sets the assertions to an empty list.
- Sets the line re to whether `/^test\s+([A-Za-z0-9_:$<>-]+)(?: - should panic)?\s+\.\.\.\s+(ok|FAILED|ignored)\b/…`.
- Calls `stdout.replace(/^failures:\r?\n[\s\S]*?(?=^test result:|(?![\s\S]))/gm, "")`.
- Walks through each match in `harness.matchAll(lineRe)`:
  - Sets the full name to `match[1]`.
  - Sets the raw status to `match[2]`.
  - Sets the title to `fullName.split("::").at(-1) ?? fullName`.
  - Sets the status to "passed" when the raw status is "ok", otherwise rawStatus === "ignored" ? "skipped" : "failed.
  - Looks up the full name in the failure details.
  - Appends `{ fullName, title, status, durationMs: 0, failureMessages: …` to the assertions.
- Returns the assertions.

*Source: [runners.ts:1002–1031](../../../../../packages/vibestack/src/qa/runners.ts#L1002-L1031)*

### `resolveRustSurgicalFunctions(absFile, stories, specDir, targetRoot)`

*Takes `absFile` (`string`), `stories` (`readonly QaStory[]`), `specDir` (`string`), and `targetRoot` (`boolean`); returns `string[] | undefined`.*

- Calls `resolvePolyglotStoryTests(absFile, "cargo", stories, specDir)` (Map each selected story in a shared polyglot test file (`.rs`, `.py`, `.t.sol`, `.swift`, `.kt`) to the specific test functions citing that story or its rules for per-story pass/fail attribution.).
- Returns nothing (`undefined`) if the mapped is missing or `!stories.every((story) => mapped.has(story.id))`.
- Sets the selected to `new Set([...mapped.values()].flat())`.
- Sets the lines to `readExistingLines(absFile)?.lines`.
- Returns nothing (`undefined`) if the lines is missing or the target root exists and the selected's size is at least `scanRustTestFns(lines).length`.
- Returns nothing (`undefined`) if `[...selected].some((name) => name.split("::").some((part) => !SAFE_IDENT_RE.test(part)))`.
- Delegates to `[...selected].sort()`.

*Source: [runners.ts:1033–1041](../../../../../packages/vibestack/src/qa/runners.ts#L1033-L1041)*

### `cargoTestFilters(target)`

*Takes `target` (`CargoFileTarget`); returns `readonly string[]`.*

Returns an empty list if `!target.surgicalFns?.length`, then returns the target's surgical fns when `/\brstest\b/.test(fs.readFileSync(target.absFile, "utf8"))`, otherwise returns `["--exact", ...target.surgicalFns]`.

*Source: [runners.ts:1043–1047](../../../../../packages/vibestack/src/qa/runners.ts#L1043-L1047)*

### `cargoRunner`

*Returns `QaRunner`.*

Sets the cargo runner to `{ id: "cargo", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if (…`.

*Source: [runners.ts:1049–1265](../../../../../packages/vibestack/src/qa/runners.ts#L1049-L1265)*

### `resolvePytestInvocation(root, ownerDir)`

--------------------------------------------------------------------------- 3. Pytest Runner (uv run pytest / .venv/bin/pytest / pytest + --junitxml) ---------------------------------------------------------------------------

*Takes `root` (`string`) and `ownerDir` (`string`); returns `{ bin: string; prefixArgs: string[]; } | undefined`.*

- Sets the venv direction to `path.join(".venv", "Scripts", "pytest.exe")` when the process' platform is "win32", otherwise `path.j…`.
- Sets the venv candidates to `[ path.join(ownerDir, venvRel), path.join(root, venvRel), ]`.
- Walks through each candidate in the venv candidates:
  - Returns `{ bin: candidate, prefixArgs: [] }` if `isExecutableFile(candidate)`.
- Calls `onPath("uv")`.
- Sets the has uv environment to whether `fs.existsSync(path.join(ownerDir, ".venv"))` or `fs.existsSync(path.join(ownerDir, "u…`.
- Returns `{ bin: uvBin, prefixArgs: ["run", "pytest"] }` if the uv bin exists and the has uv environment exists.
- Calls `onPath("pytest")`.
- Returns `{ bin: sysPytest, prefixArgs: [] }` if the sys pytest exists.
- Returns `{ bin: uvBin, prefixArgs: ["run", "pytest"] }` when the uv bin exists, otherwise returns nothing (`undefined`).

*Source: [runners.ts:1271–1295](../../../../../packages/vibestack/src/qa/runners.ts#L1271-L1295)*

### `mapPytestCaseToRelFile(tc, ownerRelFiles)`

*Takes `tc` (`ParsedJunitTestCase`) and `ownerRelFiles` (`readonly { relFile: string; localRel: string }[]`); returns `string | undefined`.*

- When `tc.file`:
  - Calls `tc.file.replaceAll("\\", "/").replace(/^\.\//, "")`.
  - Finds the entry in the owner direction files whose local direction matches `norm || f.relFile === norm || norm.en…`.
  - Returns the exact's direction file if the exact exists.
- When `tc.classname`:
  - Calls `tc.classname.split(".")`.
  - For let len = classParts.length; len >= 1; len--:
    - Sets the candidate path to ``${classParts.slice(0, len).join("/")}.py``.
    - Finds the entry in the owner direction files whose local direction matches `candidatePath || f.localRel.endsWith(…`.
    - Returns the hit's direction file if the hit exists.
- Returns whether `ownerRelFiles.length === 1 ? ownerRelFiles[0]!.relFile : undefined`.

*Source: [runners.ts:1297–1315](../../../../../packages/vibestack/src/qa/runners.ts#L1297-L1315)*

### `initBatchState()`

*Returns `{ started: number; fileResults: Map<string, QaFileOutcome>; allStdout: string[]; allStderr: string[]; overallExit: number; }`.*

Returns whether `{ started: performance.now(), fileResults: new Map<string, QaFileOutcome>(), allStdout: […`.

*Source: [runners.ts:1317–1331](../../../../../packages/vibestack/src/qa/runners.ts#L1317-L1331)*

### `buildQaPytestEnv(ownerDir, reportDir?)`

*Takes `ownerDir` (`string`) and optional `reportDir` (`string`); returns `Record<string, string>`.*

Calls `path.join(reportDir, "pycache")`, then returns `{ PYTHONPATH: buildPytestPythonPath(ownerDir), PYTHONPYCACHEPREFIX: pycacheDir, PYTHONOPT…`.

*Source: [runners.ts:1333–1340](../../../../../packages/vibestack/src/qa/runners.ts#L1333-L1340)*

### `resolvePythonSurgicalNodeIds(absFile, localRel, stories, specDir)`

*Takes `absFile` (`string`), `localRel` (`string`), `stories` (`readonly QaStory[]`), and `specDir` (`string`); returns `string[] | undefined`.*

Calls `resolvePolyglotStoryTests(absFile, "pytest", stories, specDir)` (Map each selected story in a shared polyglot test file (`.rs`, `.py`, `.t.sol`, `.swift`, `.kt`) to the specific test functions citing that story or its rules for per-story pass/fail attribution.), returns nothing (`undefined`) if the tests is missing or `!stories.every((story) => tests.has(story.id))`, sets the selected to `new Set([...tests.values()].flat())`, and delegates to `[...selected].map((fn) => `${localRel}::${fn}`)`.

*Source: [runners.ts:1342–1352](../../../../../packages/vibestack/src/qa/runners.ts#L1342-L1352)*

### `pytestCaseName(file, tc)`

*Takes `file` (`string`) and `tc` (`ParsedJunitTestCase`); returns `string`.*

Calls `tc.classname.split(".")`, calls `parts.lastIndexOf(path.basename(file, ".py"))`, sets the classes to an empty list when the module index is below 0, otherwise `parts.slice(moduleIndex + 1)`, and delegates to `[...classes, tc.name].join("::")`.

*Source: [runners.ts:1354–1359](../../../../../packages/vibestack/src/qa/runners.ts#L1354-L1359)*

### `pytestSelection(dir, plugin, successful)`

*Takes `dir` (`string`), `plugin` (`string`), and `successful` (`boolean`); returns `{ passed: Map<string, Set<string>>; dropped: Map<string, Set<string>>; }`.*

- Calls `fs.readdirSync(dir).filter((name) => name.startsWith(plugin + ".") && name.endsWith(".j…`.
- Throws an error ("pytest did not report which tests it selected") if the reports' length is missing and the successful exists.
- Sets the dropped to whether `new Map<string, Set<string>>()`.
- Sets the passed to whether `new Map<string, Set<string>>()`.
- Walks through each report in the reports:
  - Calls `JSON.parse(fs.readFileSync(path.join(dir, report), "utf8"))`.
  - Throws an error ("Invalid pytest selection report") if `!Array.isArray(rows)`.
  - Walks through each row in the rows:
    - Throws an error ("Invalid pytest selection report") if `!Array.isArray(row)` or `typeof row[0]` is not "string" or `typeof row[1]` is not "string" or `row[2]` is not "passed" and `row[2]` is not "dropped".
    - Sets the outcomes to the passed when `row[2]` is "passed", otherwise the dropped.
    - Sets the cases to whether `outcomes.get(row[0]) ?? new Set<string>()`.
    - Adds `row[1]` to the cases.
    - Saves the first item in the row in the outcomes.
- Returns `passed` and `dropped`.

*Source: [runners.ts:1388–1407](../../../../../packages/vibestack/src/qa/runners.ts#L1388-L1407)*

### `pytestRunner`

*Returns `QaRunner`.*

Sets the pytest runner to `{ id: "pytest", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if …`.

*Source: [runners.ts:1409–1517](../../../../../packages/vibestack/src/qa/runners.ts#L1409-L1517)*

### `parseFoundryDurationMs(raw)`

*Takes `raw` (`FoundryDurationObj | string | number | undefined`); returns `number`.*

- If the raw is a number and the raw is a valid number, delegates to `Math.max(0, Math.round(raw))`.
- When the raw exists and the raw is an object:
  - Sets the secs to the raw's secs when the raw's secs is a number, otherwise 0.
  - Sets the nanos to the raw's nanos when the raw's nanos is a number, otherwise 0.
  - Delegates to `Math.max(0, Math.round(secs * 1000 + nanos / 1_000_000))`.
- When the raw is a string:
  - Calls `/^([0-9.]+)\s*(ns|µs|us|ms|s)$/i.exec(raw.trim())`.
  - When the m exists:
    - Calls `Number.parseFloat(m[1]!)`.
    - Calls `m[2]!.toLowerCase()`.
    - If the unit is "s", delegates to `Math.round(val * 1000)`.
    - If the unit is "ms", delegates to `Math.round(val)`.
    - If the unit is "us" or the unit is "µs", delegates to `Math.round(val / 1000)`.
    - If the unit is "ns", delegates to `Math.round(val / 1_000_000)`.
- Returns 0.

*Source: [runners.ts:1540–1559](../../../../../packages/vibestack/src/qa/runners.ts#L1540-L1559)*

### `parseFoundryTestJson(stdout)`

Parse `forge test --json` output into per-contract-path QA outcomes.

*Takes `stdout` (`string`); returns `Map<string, QaFileOutcome>`.*

- Calls `stdout.trim()`.
- Sets the JSON text to nothing (`undefined`).
- When the trimmed starts with "{":
  - Updates the JSON text to the trimmed.
- Otherwise:
  - Calls `trimmed.split(/\r?\n/)`.
  - For let i = lines.length - 1; i >= 0; i--:
    - When `lines[i]!.trim().startsWith("{")`:
      - Updates the JSON text to `lines.slice(i).join("\n").trim()`.
      - Exits the loop.
- Sets the out to whether `new Map<string, QaFileOutcome>()`.
- Returns the out if the JSON text is missing.
- Sets the parsed to nothing (`undefined`).
- Tries to updates the parsed to whether `JSON.parse(jsonText) as Record` is below `string, FoundryContractResul…`; if that fails, returns the out.
- Sets the by file to whether `new Map<string, { assertions: QaAssertionResult[]; durationMs: number }>()`.
- For each `[contractKey, contractRes]` in `Object.entries(parsed)`:
  - When the contract response exists or the contract response is not an object or the contract response's test results is missing:
    - Calls `contractKey.lastIndexOf(":")`.
    - Calls `(colon > 0 ? contractKey.slice(0, colon) : contractKey).replaceAll("\\", "/").replace(/…`.
    - Sets the contract name to `contractKey.slice(colon + 1)` when the colon exceeds 0, otherwise the contract key.
    - Sets the bucket to `byFile.get(rawFile) ?? { assertions: [], durationMs: 0 }`.
    - Updates `bucket.durationMs += parseFoundryDurationMs(contractRes.duration)`.
    - For each `[testSig, tc]` in `Object.entries(contractRes.test_results)`:
      - Calls `(tc.status ?? "").toLowerCase()`.
      - Sets the status to "passed" when the raw status is "success", otherwise rawStatus === "skipped" ? "skipped" : "failed.
      - Calls `parseFoundryDurationMs(tc.duration)`.
      - Sets the failure messages to an empty list.
      - When the status is "failed":
        - Sets the parts to an empty list.
        - If `tc.reason`, appends the tc's reason to the parts.
        - If `tc.decoded_logs?.length`, appends `tc.decoded_logs.join("\n")` to the parts.
        - Appends whether `parts.join("\n")` or ``${contractName}::${testSig} failed`` to the failure messages.
      - Appends `{ fullName: `${contractName}::${testSig}`, title: testSig, …` to the bucket's assertions.
    - Saves the raw file in the by file.
- For each `[file, bucket]` in `byFile`:
  - Saves the file in the out.
- Returns the out.

*Source: [runners.ts:1562–1622](../../../../../packages/vibestack/src/qa/runners.ts#L1562-L1622)*

### `resolveSoliditySurgicalFunctions(absFile, stories, specDir)`

*Takes `absFile` (`string`), `stories` (`readonly QaStory[]`), and `specDir` (`string`); returns `string[] | undefined`.*

Delegates to `extractLineRegexTestNames( absFile, stories, specDir, /^\s*function\s+((?:test|invarian…`.

*Source: [runners.ts:1624–1632](../../../../../packages/vibestack/src/qa/runners.ts#L1624-L1632)*

### `foundryRunner`

*Returns `QaRunner`.*

Sets the foundry runner to `{ id: "foundry", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if…`.

*Source: [runners.ts:1634–1703](../../../../../packages/vibestack/src/qa/runners.ts#L1634-L1703)*

### `isCStyleAnnotationSkippable(t)`

--------------------------------------------------------------------------- 5. Swift Runner (`swift test --xunit-output`) ---------------------------------------------------------------------------

*Takes `t` (`string`); returns `boolean`.*

Returns whether the t is missing or the t starts with "//" or the t starts with "/*" or the t starts with "*" or the t starts with "@".

*Source: [runners.ts:1709–1710](../../../../../packages/vibestack/src/qa/runners.ts#L1709-L1710)*

### `resolveSwiftSurgicalFilters(absFile, stories, specDir)`

*Takes `absFile` (`string`), `stories` (`readonly QaStory[]`), and `specDir` (`string`); returns `string[] | undefined`.*

Delegates to `extractCitedTestNames(absFile, stories, specDir, { allTests: (lines) => { const map = n…`.

*Source: [runners.ts:1712–1730](../../../../../packages/vibestack/src/qa/runners.ts#L1712-L1730)*

### `mapClassTestToRelFile(classname, testFiles, classToFile?)`

*Takes `classname` (`string`), `testFiles` (`readonly string[]`), and optional `classToFile` (`ReadonlyMap<string, string>`); returns `string | undefined`.*

- Sets the simple class to `classname.split(".").at(-1) ?? classname`.
- When the simple class exists:
  - Calls `classToFile?.get(simpleClass)`.
  - Returns the by decl if the by decl exists.
  - Finds the entry in the test files where `path.basename(f, path.extname(f))` is the simple class.
  - Returns the exact if the exact exists.
- Returns whether the test files' length is `1 ? testFiles[0] : undefined`.

*Source: [runners.ts:1732–1745](../../../../../packages/vibestack/src/qa/runners.ts#L1732-L1745)*

### `swiftRunner`

*Returns `QaRunner`.*

Sets the swift runner to `{ id: "swift", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if (…`.

*Source: [runners.ts:1747–1794](../../../../../packages/vibestack/src/qa/runners.ts#L1747-L1794)*

### `gradleReports(root, dir)`

--------------------------------------------------------------------------- 6. Gradle Runner (`./gradlew test --tests <fqcn>`) ---------------------------------------------------------------------------

*Takes `root` (`string`) and `dir` (`string`).*

Returns an empty list if `!fs.existsSync(dir)`, calls `assertPathWithinRoot(root, path.relative(root, dir))`, and delegates to `fs.readdirSync(dir, { withFileTypes: true }) .filter((entry) => entry.isFile() && /^TES…`.

*Source: [runners.ts:1800–1806](../../../../../packages/vibestack/src/qa/runners.ts#L1800-L1806)*

### `gradleTestTask(req)`

*Takes `req` (`QaBatchRequest`); returns `{ missing: string; args?: undefined; classes?: undefined; reportDir?: undefined; } | { args: string[]; classes: Map<string, string>; reportDir: any; missing?: undefined; }`.*

- Sets the first to `req.testFiles[0]`.
- Sets the target to whether the first exists and `gradleTarget(req.root, first)`.
- Throws an error ("No matching Gradle project for this test batch") if the target is missing or the target's directory is not the request's owner directory.
- Sets the classes to whether `new Map<string, string>()`.
- Sets the filters to whether `new Set<string>()`.
- Walks through each file in the request's test files:
  - Throws an error ("Mixed Gradle test modules") if the file is not the first and `gradleTarget(req.root, file)?.moduleDir` is not the target's module directory.
  - Sets the stories to `req.storiesByFile.get(file) ?? []`.
  - Calls `resolvePolyglotStoryTests(path.join(req.root, file), "gradle", stories, req.specDir)` (Map each selected story in a shared polyglot test file (`.rs`, `.py`, `.t.sol`, `.swift`, `.kt`) to the specific test functions citing that story or its rules for per-story pass/fail attribution.).
  - Returns `{ missing: file }` if `!methods?.size`.
  - Walks through each names in `methods.values()`:
    - Walks through each name in the names:
      - Calls `name.slice(0, name.lastIndexOf("."))`.
      - Throws an error if `!SAFE_GRADLE_FILTER_RE.test(cls)` or the classes already contains the cls and `classes.get(cls)` is not the file.
      - Saves the cls in the classes.
      - Calls `filters.add(SAFE_GRADLE_FILTER_RE.test(name) ? name : cls)`.
- Sets the arguments to `[target.task, "--rerun", ...[...filters].flatMap((filter) => ["--tests", filter])]`.
- Returns `{ args, classes, reportDir: target.reportDir }`.

*Source: [runners.ts:1808–1832](../../../../../packages/vibestack/src/qa/runners.ts#L1808-L1832)*

### `gradleRunner`

*Returns `QaRunner`.*

Sets the gradle runner to `{ id: "gradle", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if …`.

*Source: [runners.ts:1834–1868](../../../../../packages/vibestack/src/qa/runners.ts#L1834-L1868)*

### `QA_RUNNERS`

--------------------------------------------------------------------------- Runner Registry & Selection ---------------------------------------------------------------------------

*Returns `readonly QaRunner[]`.*

Sets the qa runners (`QA_RUNNERS`) to `[ cargoRunner, pytestRunner, foundryRunner, swiftRunner, gradleRunner, vitestRunner…`.

*Source: [runners.ts:1874–1881](../../../../../packages/vibestack/src/qa/runners.ts#L1874-L1881)*

### `selectQaRunner(relFile, ownerLang?)`

*Takes `relFile` (`string`) and optional `ownerLang` (`TargetLang`); returns `QaRunner`.*

- Calls `relFile.replaceAll("\\", "/")`.
- Walks through each runner in the qa runners (`QA_RUNNERS`):
  - Returns the runner if `runner.matchesFile(normalized, undefined)`.
- When the owner language exists:
  - Walks through each runner in the qa runners (`QA_RUNNERS`):
    - Returns the runner if `runner.matchesFile(normalized, ownerLang)`.
- Returns the vitest runner.

*Source: [runners.ts:1883–1894](../../../../../packages/vibestack/src/qa/runners.ts#L1883-L1894)*
