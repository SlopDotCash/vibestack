# runners.ts

*Source: [packages/vibestack/src/qa/runners.ts](../../../../../packages/vibestack/src/qa/runners.ts) · TypeScript · rev `f8a603bfe15a`*

## Data Shapes & Contracts

### `QaAssertionResult` *(Data Shape)* · [runners.ts:15–24](../../../../../packages/vibestack/src/qa/runners.ts#L15-L24)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **fullName** | text | required, read-only |
| **title** | text | required, read-only |
| **pytestName** | text | optional, read-only |
| **ancestorTitles** | list of text | optional, read-only |
| **location** | `{ readonly line: number; readonly column: number }` | optional, read-only |
| **status** | "passed", "failed", or "skipped" | required, read-only |
| **durationMs** | number | required, read-only |
| **failureMessages** | list of text | required, read-only |

### `QaFileOutcome` *(Data Shape)* · [runners.ts:26–32](../../../../../packages/vibestack/src/qa/runners.ts#L26-L32)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **passed** | yes/no flag | required, read-only |
| **durationMs** | number | required, read-only |
| **messages** | list of text | required, read-only |
| **assertions** | list of `QaAssertionResult` | required, read-only |
| **testResults** | `ReadonlyMap<string, "pass"` or `"fail">` | optional, read-only |

### `QaBatchRequest` *(Data Shape)* · [runners.ts:34–44](../../../../../packages/vibestack/src/qa/runners.ts#L34-L44)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | text | required, read-only |
| **ownerDir** | text | required, read-only |
| **ownerRelPrefix** | text | required, read-only |
| **testFiles** | list of text | required, read-only |
| **storiesByFile** | `ReadonlyMap<string, readonly QaStory[]>` | required, read-only |
| **specDir** | text | required, read-only |
| **configPath** | text | optional, read-only |
| **subProject** | text | optional, read-only |
| **testNamePattern** | text | optional, read-only |

### `QaRunner` *(Data Shape)* · [runners.ts:57–61](../../../../../packages/vibestack/src/qa/runners.ts#L57-L61)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | `QaRunnerId` | required, read-only |
| **matchesFile** | yes/no flag | required |
| **runBatch** | async `QaBatchOutcome` | required |

### `SpawnResult` *(Data Shape)* · [runners.ts:168–173](../../../../../packages/vibestack/src/qa/runners.ts#L168-L173)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **exitCode** | number | required, read-only |
| **timedOut** | yes/no flag | required, read-only |
| **stdout** | text | required, read-only |
| **stderr** | text | required, read-only |

### `PolyglotTestSpan` *(Data Shape)* · [runners.ts:266–270](../../../../../packages/vibestack/src/qa/runners.ts#L266-L270)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **startLine** | number | required, read-only |
| **endLine** | number | required, read-only |

### `SpawnAccumulator` *(Data Shape)* · [runners.ts:496–501](../../../../../packages/vibestack/src/qa/runners.ts#L496-L501)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **overallExit** | number | required |
| **anyTimedOut** | yes/no flag | required |
| **stdout** | list of text | required, read-only |
| **stderr** | list of text | required, read-only |

### `VitestJsonAssertionResult` *(Data Shape)* · [runners.ts:665–673](../../../../../packages/vibestack/src/qa/runners.ts#L665-L673)

--------------------------------------------------------------------------- 1. Vitest Runner ---------------------------------------------------------------------------

| Field | Type | Notes |
| :--- | :--- | :--- |
| **location** | `QaAssertionResult["location"]` | optional |
| **ancestorTitles** | list of text | optional |
| **fullName** | text | optional |
| **title** | text | optional |
| **status** | text | optional |
| **duration** | number | optional |
| **failureMessages** | list of text | optional |

### `VitestJsonFileResult` *(Data Shape)* · [runners.ts:675–682](../../../../../packages/vibestack/src/qa/runners.ts#L675-L682)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | optional |
| **status** | text | optional |
| **message** | text | optional |
| **startTime** | number | optional |
| **endTime** | number | optional |
| **assertionResults** | list of `VitestJsonAssertionResult` | optional |

### `NextestParsedEvent` *(Data Shape)* · [runners.ts:815–818](../../../../../packages/vibestack/src/qa/runners.ts#L815-L818)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **binaryTarget** | text | optional, read-only |
| **assertion** | `QaAssertionResult` | required, read-only |

### `CargoFileTarget` *(Data Shape)* · [runners.ts:878–888](../../../../../packages/vibestack/src/qa/runners.ts#L878-L888)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **relFile** | text | required, read-only |
| **localRel** | text | required, read-only |
| **absFile** | text | required, read-only |
| **crateDir** | text | required, read-only |
| **packageName** | text | optional, read-only |
| **targetKind** | "test", "lib", "bin", or "all" | required, read-only |
| **testTargetName** | text | optional, read-only |
| **surgicalFns** | list of text | optional, read-only |
| **ambiguousModule** | text | optional, read-only |

### `CargoCompiledArtifact` *(Data Shape)* · [runners.ts:937–942](../../../../../packages/vibestack/src/qa/runners.ts#L937-L942)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **executable** | text | required, read-only |
| **targetName** | text | required, read-only |
| **targetKinds** | list of text | required, read-only |
| **srcPath** | text | optional, read-only |

### `FoundryDurationObj` *(Data Shape)* · [runners.ts:1523–1526](../../../../../packages/vibestack/src/qa/runners.ts#L1523-L1526)

--------------------------------------------------------------------------- 4. Foundry Runner (`forge test --json`) ---------------------------------------------------------------------------

| Field | Type | Notes |
| :--- | :--- | :--- |
| **secs** | number | optional |
| **nanos** | number | optional |

### `FoundryTestCaseJson` *(Data Shape)* · [runners.ts:1528–1533](../../../../../packages/vibestack/src/qa/runners.ts#L1528-L1533)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **status** | text | optional |
| **reason** | text or none | optional |
| **duration** | `FoundryDurationObj` or text or number | optional |
| **decoded_logs** | list of text | optional |

### `FoundryContractResultJson` *(Data Shape)* · [runners.ts:1535–1538](../../../../../packages/vibestack/src/qa/runners.ts#L1535-L1538)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **duration** | `FoundryDurationObj` or text or number | optional |
| **test_results** | map from text to `FoundryTestCaseJson` | optional |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`QaRunnerId`** | type | `"vitest" \| "cargo" \| "pytest" \| "foundry" \| "swift" \| "gradle"` | [runners.ts:13](../../../../../packages/vibestack/src/qa/runners.ts#L13) |
| **`QaBatchOutcome`** | type | `{ readonly runnerId: QaRunnerId; readonly exitCode: number; readonly reportSuccess?: boolean; readonly stdout: string; readonly stderr: string; readonly durati…` | [runners.ts:46–55](../../../../../packages/vibestack/src/qa/runners.ts#L46-L55) |

## Behavior

### `toPosix(rel)`

*Takes `rel` (text); returns text.*

Joins `rel.split(path.sep)` with "/".

*Source: [runners.ts:71–73](../../../../../packages/vibestack/src/qa/runners.ts#L71-L73)*

### `isExecutableFile(candidate)`

*Takes `candidate` (text); returns yes/no flag.*

- Tries the following:
  - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
  - Delegates to `fs.statSync(candidate).isFile()`.
  On failure:
    - Returns false.

*Source: [runners.ts:75–82](../../../../../packages/vibestack/src/qa/runners.ts#L75-L82)*

### `assertPathWithinRoot(root, relFile)`

*Takes `root` (text) and `relFile` (text); returns text.*

```mermaid
flowchart TD
    s1(["assertPathWithinRoot"])
    s2{"the direction file is missing or relFile.in…?"}
    s1 --> s2
    s3["Fail: an error (QA test path must be relati…"]
    s2 -- "Yes" --> s3
    s4["fs.realpathSync(path.resolve(root))"]
    s2 --> s4
    s5["Resolves path from canonicalRoot / relFile"]
    s4 --> s5
    s6["Computes relative path from canonicalRoot to …"]
    s5 --> s6
    s7{"the direction is missing or the direction s…?"}
    s6 --> s7
    s8["Fail: an error (QA test path escapes projec…"]
    s7 -- "Yes" --> s8
    s9{"fs.existsSync(abs)?"}
    s7 --> s9
    s10["fs.realpathSync(abs)"]
    s9 -- "Yes" --> s10
    s11(["Return abs"])
    s9 --> s11
```

- Throws an error (`QA test path must be relative to project root: ${relFile}`) if the direction file is missing or `relFile.includes("\0")` or the direction file is absolute.
- Calls `fs.realpathSync(path.resolve(root))`.
- Resolves path from `canonicalRoot` / `relFile`.
- Computes relative path from `canonicalRoot` to `abs`.
- Throws an error (`QA test path escapes project root: ${relFile}`) if the direction is missing or the direction starts with ".." or the direction is absolute.
- When `fs.existsSync(abs)`:
  - Calls `fs.realpathSync(abs)`.
  - Computes relative path from `canonicalRoot` to `realAbs`.
  - Throws an error (`QA test path escapes project root via symlink: ${relFile}`) if the real direction is missing or the real direction starts with ".." or the real direction is absolute.
  - Returns the real abs.
- Returns the abs.

*Source: [runners.ts:84–103](../../../../../packages/vibestack/src/qa/runners.ts#L84-L103)*

### `resolveSafeGradlewPath(root, ownerDir)`

*Takes `root` (text) and `ownerDir` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["resolveSafeGradlewPath"])
    s2["fs.realpathSync(path.resolve(root))"]
    s1 --> s2
    s3["fs.realpathSync(path.resolve(ownerDir))"]
    s2 --> s3
    s4["Computes relative path from canonicalRoot to …"]
    s3 --> s4
    s5{"the owner direction starts with .. or the o…?"}
    s4 --> s5
    s6["Fail: an error (Gradle owner directory esca…"]
    s5 -- "Yes" --> s6
    s7["Builds path from canonicalOwner / process.pla…"]
    s5 --> s7
    s8["fs.lstatSync(gradlew, { throwIfNoEntry: false…"]
    s7 --> s8
    s9{"the lstat is missing?"}
    s8 --> s9
    s10["Return undefined"]
    s9 -- "Yes" --> s10
    s11["Set real gradlew"]
    s9 --> s11
    s12["Protected scope + error handlers"]
    s11 --> s12
    s13["Computes relative path from canonicalOwner to…"]
    s12 --> s13
    s14["Computes relative path from canonicalRoot to …"]
    s13 --> s14
    s15{"the direction to owner is missing or the di…?"}
    s14 --> s15
    s16["Fail: an error (Gradle wrapper escapes repo…"]
    s15 -- "Yes" --> s16
    s17{"the real gradlew is not executable file?"}
    s15 --> s17
    s18["Fail: an error (Gradle wrapper is not execu…"]
    s17 -- "Yes" --> s18
    s19(["Return realGradlew"])
    s17 --> s19
```

- Calls `fs.realpathSync(path.resolve(root))`.
- Calls `fs.realpathSync(path.resolve(ownerDir))`.
- Computes relative path from `canonicalRoot` to `canonicalOwner`.
- Throws an error (`Gradle owner directory escapes project root: ${ownerDir}`) if the owner direction starts with ".." or the owner direction is absolute.
- Builds a temporary path alongside the destination.
- Calls `fs.lstatSync(gradlew, { throwIfNoEntry: false })`.
- Returns nothing (`undefined`) if the lstat is missing.
- Sets the real gradlew to nothing (`undefined`).
- Tries to updates the real gradlew to `fs.realpathSync(gradlew)`; if that fails, throws an error (`Gradle wrapper is a broken symlink: ${gradlew}`).
- Computes relative path from `canonicalOwner` to `realGradlew`.
- Computes relative path from `canonicalRoot` to `realGradlew`.
- Throws an error (`Gradle wrapper escapes repository containment: ${gradlew}`) if the direction to owner is missing or the direction to owner starts with ".." or the direction to owner is absolute or the direction to root is missing or the direction to root starts with ".." or `path.isAbsolute(re…`.
- Throws an error (`Gradle wrapper is not executable: ${gradlew}`) if the real gradlew is not executable file.
- Returns the real gradlew.

*Source: [runners.ts:105–141](../../../../../packages/vibestack/src/qa/runners.ts#L105-L141)*

### `detectMissingPrebuildRemediation(messages)`

*Takes `messages` (list of text); returns optional text.*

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

Parses the process's environment vibestack qa timeout milliseconds as a number, sets the timeout milliseconds to whether the configured timeout is an integer and the configured timeout exceeds 0 and the configured timeout is below `…`, and returns `{ timeoutMs, maxOutputChars: MAX_VITEST_OUTPUT_CHARS }`.

*Source: [runners.ts:161–166](../../../../../packages/vibestack/src/qa/runners.ts#L161-L166)*

### `spawnSafe(bin, args, cwd, extraEnv?, limits?)`

*Takes `bin` (text), `args` (list of text), `cwd` (text), optional `extraEnv` (`Readonly<Record<string, string>>`), and optional `limits` (`{ readonly timeoutMs: number; readonly maxOutputChars: numb…`); asynchronously returns `SpawnResult`.*

Returns `new Promise<SpawnResult>((resolve, reject) => { const env = { ...process.env, NO_COLOR: "…`.

*Source: [runners.ts:175–210](../../../../../packages/vibestack/src/qa/runners.ts#L175-L210)*

### `ownerRelativePath(relFile, ownerRelPrefix)`

*Takes `relFile` (text) and `ownerRelPrefix` (text); returns text.*

Calls `relFile.replaceAll("\\", "/")`, then returns whether the owner direction prefix exists and `norm.startsWith(ownerRelPrefix) ? norm.slice(ownerRelPrefix.length) : n…`.

*Source: [runners.ts:212–215](../../../../../packages/vibestack/src/qa/runners.ts#L212-L215)*

### `findToolchainBin(name, extraDirs)`

*Takes `name` (text) and `extraDirs` (list of text); returns optional text.*

```mermaid
flowchart TD
    s1(["findToolchainBin"])
    s2["onPath(name)"]
    s1 --> s2
    s3{"the from path exists?"}
    s2 --> s3
    s4["Return fromPath"]
    s3 -- "Yes" --> s4
    s5["Set exe name"]
    s3 --> s5
    s6["For each dir in extraDirs"]
    s5 --> s6
    s7(["Return undefined"])
    s6 --> s7
```

- Calls `onPath(name)`.
- Returns the from path if the from path exists.
- Sets the exe name to ``${name}.exe`` when the process' platform is "win32" and the name does not end with ".exe", otherwise the name.
- Walks through each directory in the extra dirs:
  - Builds a temporary path alongside the destination.
  - Returns the candidate if the candidate is executable file.
- Returns nothing (`undefined`).

*Source: [runners.ts:217–226](../../../../../packages/vibestack/src/qa/runners.ts#L217-L226)*

### `envWithPrependedPath(binPath)`

*Takes `binPath` (text); returns map from text to text.*

Gets the parent directory of `binPath`, sets the current to process.env.PATH ?? ", and returns an empty object when `current.split(path.delimiter).includes(dir)`, otherwise returns an object containing `PATH`, `dir`, and `current`.

*Source: [runners.ts:228–233](../../../../../packages/vibestack/src/qa/runners.ts#L228-L233)*

### `buildPytestPythonPath(ownerDir, existing?)`

*Takes `ownerDir` (text) and optional `existing`; returns text.*

- Sets the parts to `[ownerDir]`.
- Builds a temporary path alongside the destination.
- If `fs.existsSync(srcDir)`, appends the source directory to the parts.
- If the existing exists, appends the existing to the parts.
- Joins `parts` with path.delimiter.

*Source: [runners.ts:235–241](../../../../../packages/vibestack/src/qa/runners.ts#L235-L241)*

### `buildSwiftTestFilter(filters)`

*Takes `filters` (list of text); returns optional text.*

Returns nothing (`undefined`) if the filters is empty, then returns the first item in the filters when the filters' length is 1, otherwise returns ``(?:^|[./])(${filters.map((f) => f.replaceAll(".", "[./]")).join("|")})$``.

*Source: [runners.ts:243–247](../../../../../packages/vibestack/src/qa/runners.ts#L243-L247)*

### `matchAssertionToTestName(assertion, testName, file?)`

*Takes `assertion` (`QaAssertionResult`), `testName` (text), and optional `file` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["matchAssertionToTestName"])
    s2{"the file exists and /\.(?:kt/java)$/.test(f…?"}
    s1 --> s2
    s3["Return assertion.fullName.split(/[([]/, 1)[…"]
    s2 -- "Yes" --> s3
    s4{"the assertion's pytest name is present?"}
    s2 --> s4
    s5["Return assertion.pytestName === testName"]
    s4 -- "Yes" --> s5
    s6{"file?.endsWith(.rs)?"}
    s4 --> s6
    s7["Return assertion.fullName === testName // (…"]
    s6 -- "Yes" --> s7
    s8{"the assertion's full name is the test name …?"}
    s6 --> s8
    s9["Return true"]
    s8 -- "Yes" --> s9
    s10["Set base title"]
    s8 --> s10
    s11{"the base title is the test name?"}
    s10 --> s11
    s12["Return true"]
    s11 -- "Yes" --> s12
    s13{"the assertion's full name ends with ::${tes…?"}
    s11 --> s13
    s14["Return true"]
    s13 -- "Yes" --> s14
    s15["Set base full"]
    s13 --> s15
    s16(["Return baseFull === testName // baseFull.e…"])
    s15 --> s16
```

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

*Takes `absFile` (text); returns optional `{ text: string; lines: string[]; }`.*

- Returns nothing (`undefined`) if `!fs.existsSync(absFile)`.
- Tries the following:
  - Reads file `absFile`.
  - Returns `{ text, lines: text.split(/\r?\n/) }`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [runners.ts:272–280](../../../../../packages/vibestack/src/qa/runners.ts#L272-L280)*

### `parsePolyglotTestSpans(lines, runnerId)`

*Takes `lines` (list of text) and `runnerId` (`QaRunnerId`); returns `{ spans: PolyglotTestSpan[]; isSkippable: (t: string) => boolean; }`.*

```mermaid
flowchart TD
    s1(["parsePolyglotTestSpans"])
    s2["Set spans"]
    s1 --> s2
    s3{"the runner ID is foundry?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5{"the runner ID is swift?"}
    s3 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["service_impl"]
    s5 --> s7
```

- Sets the spans to an empty list.
- When the runner ID is "foundry":
  - For let i = 0; i < lines.length; i += 1:
    - Calls `/^\s*function\s+((?:test|invariant)[A-Za-z0-9_]*)\s*\(/.exec(lines[i]!)`.
    - If `m` exists, appends an object containing `name`, `startLine`, and `endLine` to the spans.
  - **`isSkippable(t)`** — Returns whether `t` is missing or `t` starts with "//" or `t` starts with "/*" or `t` starts with "*".
- When the runner ID is "swift":
  - Sets the current class to "".
  - For let i = 0; i < lines.length; i += 1:
    - Calls `/^\s*(?:public\s+|internal\s+|final\s+)*class\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(lines[…`.
    - If the cls match exists, updates the current class to `clsMatch[1]!`.
    - Calls `/^\s*(?:override\s+)?func\s+(test[A-Za-z0-9_]*)\s*\(/.exec(lines[i]!)`.
    - If the function match exists, appends an object containing `name` and `currentClass` to the spans.
  - Returns `{ spans, isSkippable: isCStyleAnnotationSkippable }`.
- **`isSkippable()`** — Returns false.

*Source: [runners.ts:282–308](../../../../../packages/vibestack/src/qa/runners.ts#L282-L308)*

### `resolvePolyglotStoryTests(absFile, runnerId, selectedStories, specDir?)`

Map each selected story in a shared polyglot test file (`.rs`, `.py`, `.t.sol`, `.swift`, `.kt`) to the specific test functions citing that story or its rules for per-story pass/fail attribution.

*Takes `absFile` (text), `runnerId` (`QaRunnerId`), `selectedStories` (list of `QaStory`), and optional `specDir` (text); returns optional map from text to list of text.*

- Returns nothing (`undefined`) if the runner ID is "vitest" or the selected stories is empty.
- Calls `readExistingLines(absFile)`.
- Returns nothing (`undefined`) if the loaded is missing.
- Sets `{ text, lines }` to the loaded.
- Calls `storyCitationLines(absFile, text, selectedStories, specDir)`.
- Returns nothing (`undefined`) if the lines by story is missing.
- Sets the result to `new Map<string, string[]>()`.
- When the runner ID is "cargo" or the runner ID is "pytest" or the runner ID is "gradle":
  - Calls `polyglotTestNames(absFile, specDir)`.
  - Sets the prefix to runnerId === "cargo" ? rustTestModule(absFile)?.prefix ?? "" : ".
  - Walks through each entry (`storyId` and `citeLines`) in the lines by story:
    - Sets the names to `new Set(citeLines.flatMap((line) => tests.get(line) ?? []))`.
    - If `names.size`, saves the story ID in the result.
  - Returns `result.size ? result : undefined`.
- Calls `parsePolyglotTestSpans(lines, runnerId)`.
- Returns nothing (`undefined`) if the spans is empty.
- Sets the span by start to `new Map<number, PolyglotTestSpan>(spans.map((s) => [s.startLine, s]))`.
- Walks through each entry (`storyId` and `citeLines`) in the lines by story:
  - Sets the names to `new Set<string>()`.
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

*Takes `fullName` (text) and `failures` (list of text); returns text.*

Trims whitespace from `failures.join("\n")`, then returns `detail ? `${detail} (${fullName})` : fullName`.

*Source: [runners.ts:362–365](../../../../../packages/vibestack/src/qa/runners.ts#L362-L365)*

### `summarizeAssertions(assertions, fallbackPassed, fallbackDurationMs, fallbackMessage?)`

*Takes `assertions` (list of `QaAssertionResult`), `fallbackPassed` (yes/no flag), `fallbackDurationMs` (number), and optional `fallbackMessage` (text); returns `QaFileOutcome`.*

```mermaid
flowchart TD
    s1(["summarizeAssertions"])
    s2{"the assertions is empty?"}
    s1 --> s2
    s3["Return { passed: fallbackPassed, durationMs…"]
    s2 -- "Yes" --> s3
    s4["Set messages"]
    s2 --> s4
    s5["Set test results"]
    s4 --> s5
    s6["Set has failed"]
    s5 --> s6
    s7["Set duration milliseconds"]
    s6 --> s7
    s8["For each a in assertions"]
    s7 --> s8
    s9["Set all skipped"]
    s8 --> s9
    s10{"the all skipped exists?"}
    s9 --> s10
    s11["Appends all ${assertions.length} test(s) we…"]
    s10 -- "Yes" --> s11
    s12["Set passed"]
    s10 --> s12
    s13{"the passed is missing and the messages is e…?"}
    s12 --> s13
    s14["Appends fallbackMessage to messages"]
    s13 -- "Yes" --> s14
    s15(["Return { passed, durationMs: durationMs //…"])
    s13 --> s15
```

- Returns an object containing `passed`, `durationMs`, and `messages` if the assertions is empty.
- Sets the messages to an empty list.
- Sets the test results to `new Map<string, "pass" | "fail">()`.
- Sets the has failed to false.
- Sets the duration milliseconds to 0.
- Walks through each `a` in the assertions:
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
- Returns an object containing `passed` and `messages`.

*Source: [runners.ts:367–410](../../../../../packages/vibestack/src/qa/runners.ts#L367-L410)*

### `storyCitationLines(absFile, text, selectedStories, specDir)`

*Takes `absFile` (text), `text` (text), `selectedStories` (list of `QaStory`), and `specDir` (text); returns optional map from text to list of number.*

```mermaid
flowchart TD
    s1(["storyCitationLines"])
    s2{"the selected stories is empty?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["fileCitations(absFile, text, specDir)"]
    s2 --> s4
    s5{"the rows is empty?"}
    s4 --> s5
    s6["Return undefined"]
    s5 -- "Yes" --> s6
    s7["Set target to story IDs"]
    s5 --> s7
    s8["Set add(key, storyId)"]
    s7 --> s8
    s9["For each story in selectedStories"]
    s8 --> s9
    s10["Set lines by story"]
    s9 --> s10
    s11["For each story in selectedStories"]
    s10 --> s11
    s12["For each row in rows"]
    s11 --> s12
    s13(["Return linesByStory"])
    s12 --> s13
```

- Returns nothing (`undefined`) if the selected stories is empty.
- Calls `fileCitations(absFile, text, specDir)`.
- Returns nothing (`undefined`) if the rows is empty.
- Sets the target to story IDs to `new Map<string, string[]>()`.
- Helper **`add(key, storyId)`:**
  - Looks up the key in the target to story IDs.
  - When the list exists:
    - Appends the story ID to the list.
  - Otherwise:
    - Saves the key in the target to story IDs.
- Walks through each story in the selected stories:
  - Walks through each title in its citation headings:
    - Calls `add(`${story.spec}\0${title}`, story.id)`.
- Sets the lines by story to `new Map<string, number[]>()`.
- Walks through each story in the selected stories:
  - Saves its ID in the lines by story.
- Walks through each row in the rows:
  - Calls `targetToStoryIds.get(citationKey(row))`.
  - When `matched?.length`:
    - Calls `row.at.lastIndexOf(":")`.
    - Sets the line number to `Number.parseInt(row.at.slice(colon + 1), 10)` when the colon exceeds 0, otherwise `NaN`.
    - Returns nothing (`undefined`) if the line number is not finite.
    - Walks through each story ID in the matched:
      - Appends the line number to `linesByStory.get(storyId)!`.
- Returns the lines by story.

*Source: [runners.ts:412–443](../../../../../packages/vibestack/src/qa/runners.ts#L412-L443)*

### `extractCitedTestNames(absFile, selectedStories, specDir, options)`

*Takes `absFile` (text), `selectedStories` (list of `QaStory`), `specDir` (text), and `options` (`{ readonly allTests: (lines: readonly string[]) => Map<numb…`); returns optional list of text.*

```mermaid
flowchart TD
    s1(["extractCitedTestNames"])
    s2{"the selected stories is empty?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["readExistingLines(absFile)"]
    s2 --> s4
    s5{"the loaded is missing?"}
    s4 --> s5
    s6["Return undefined"]
    s5 -- "Yes" --> s6
    s7["Set { text, lines }"]
    s5 --> s7
    s8["options.allTests(lines)"]
    s7 --> s8
    s9{"the test at line's size is below 2?"}
    s8 --> s9
    s10["Return undefined"]
    s9 -- "Yes" --> s10
    s11["storyCitationLines(absFile, text, selectedSto…"]
    s9 --> s11
    s12{"the lines by story is missing?"}
    s11 --> s12
    s13["Return undefined"]
    s12 -- "Yes" --> s13
    s14["Set selected names"]
    s12 --> s14
    s15["For each citeLines in linesByStory.values()"]
    s14 --> s15
    s16{"the selected names' size is 0 or the select…?"}
    s15 --> s16
    s17["Return undefined"]
    s16 -- "Yes" --> s17
    s18["Sorts [...selectedNames]"]
    s16 --> s18
```

- Returns nothing (`undefined`) if the selected stories is empty.
- Calls `readExistingLines(absFile)`.
- Returns nothing (`undefined`) if the loaded is missing.
- Sets `{ text, lines }` to the loaded.
- Calls `options.allTests(lines)`.
- Returns nothing (`undefined`) if the test at line's size is below 2.
- Calls `storyCitationLines(absFile, text, selectedStories, specDir)`.
- Returns nothing (`undefined`) if the lines by story is missing.
- Sets the selected names to `new Set<string>()`.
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
- Sorts `[...selectedNames]`.

*Source: [runners.ts:445–490](../../../../../packages/vibestack/src/qa/runners.ts#L445-L490)*

### `missingToolOutcome(runnerId, stderr, remediation)`

*Takes `runnerId` (`QaRunnerId`), `stderr` (text), and `remediation` (text); returns `QaBatchOutcome`.*

Returns an object containing `runnerId`, `stdout`, `stderr`, and `fileResults`.

*Source: [runners.ts:492–494](../../../../../packages/vibestack/src/qa/runners.ts#L492-L494)*

### `recordSpawn(acc, res)`

*Takes `acc` (`SpawnAccumulator`) and `res` (`SpawnResult`).*

```mermaid
flowchart TD
    s1(["recordSpawn"])
    s2{"res.timedOut?"}
    s1 --> s2
    s3["acc.anyTimedOut = true"]
    s2 -- "Yes" --> s3
    s4{"the response's exit code is not 0?"}
    s2 --> s4
    s5["acc.overallExit = res.exitCode"]
    s4 -- "Yes" --> s5
    s6{"res.stdout?"}
    s4 --> s6
    s7["Appends res.stdout to acc.stdout"]
    s6 -- "Yes" --> s7
    s8{"res.stderr?"}
    s6 --> s8
    s9["Appends res.stderr to acc.stderr"]
    s8 -- "Yes" --> s9
```

If `res.timedOut`, updates `acc.anyTimedOut = true`, if the response's exit code is not 0, updates `acc.overallExit = res.exitCode`, if `res.stdout`, appends the response's stdout to the acc's stdout, and if `res.stderr`, appends the response's stderr to the acc's stderr.

*Source: [runners.ts:503–508](../../../../../packages/vibestack/src/qa/runners.ts#L503-L508)*

### `finalizeAccBatchOutcome(runnerId, acc, timeoutMs, started, fileResults)`

*Takes `runnerId` (`QaRunnerId`), `acc` (`SpawnAccumulator`), `timeoutMs` (number), `started` (number), and `fileResults` (map from text to `QaFileOutcome`); returns `QaBatchOutcome`.*

Joins `acc.stdout` with "\n", joins `acc.stderr` with "\n", calls `detectMissingPrebuildRemediation([stderr, stdout])`, and returns an object containing `runnerId`, `timedOut`, and `timeoutMs`.

*Source: [runners.ts:510–531](../../../../../packages/vibestack/src/qa/runners.ts#L510-L531)*

### `recordFoundryFileResult(parsed, relFile, localRel, res, durationMs, timeoutMs, fileResults)`

*Takes `parsed` (`ReadonlyMap<string, QaFileOutcome>`), `relFile` (text), `localRel` (text), `res` (`SpawnResult`), `durationMs` (number), `timeoutMs` (number), and `fileResults` (map from text to `QaFileOutcome`).*

- Sets the matched to `parsed.get(localRel) ?? parsed.get(relFile) ?? [...parsed.entries()].find(([k]) => …`.
- When the matched exists and the response's timed out is missing:
  - Saves the direction file in the file results.
  - Returns.
- Sets the fallback message to ``forge test timed out after ${timeoutMs}ms`` when `res.timedOut`, otherwise ``${res.stderr}\n${res.…`.
- Saves the direction file in the file results.

*Source: [runners.ts:533–551](../../../../../packages/vibestack/src/qa/runners.ts#L533-L551)*

### `runClassJunitRunner(runnerId, bin, args, req, started, readXmlReports, exactClasses?)`

*Takes `runnerId` (`QaRunnerId`), `bin` (text), `args` (list of text), `req` (`QaBatchRequest`), `started` (number), `readXmlReports` (function returning list of text), and optional `exactClasses` (`ReadonlyMap<string, string>`); asynchronously returns `QaBatchOutcome`.*

- Calls `qaSpawnLimits()`.
- Awaits `spawnSafe(bin, args, req.ownerDir, undefined, limits)`.
- Calls `Math.round(performance.now() - started)`.
- Sets the assertions by file to `new Map<string, QaAssertionResult[]>(req.testFiles.map((f) => [f, []]))`.
- Sets the class to file to the exact classes (falling back to `buildClassToFileMap(req.root, req.testFiles)`).
- Walks through each xml in `readXmlReports()`:
  - Calls `appendJunitClassAssertions(xml, req.testFiles, assertionsByFile, classToFile, !!exactCl…`.
- Delegates to `finalizeClassJunitBatch(runnerId, req.testFiles, assertionsByFile, res, durationMs, lim…`.

*Source: [runners.ts:553–571](../../../../../packages/vibestack/src/qa/runners.ts#L553-L571)*

### `finalizeClassJunitBatch(runnerId, testFiles, assertionsByFile, res, durationMs, timeoutMs)`

*Takes `runnerId` (`QaRunnerId`), `testFiles` (list of text), `assertionsByFile` (`ReadonlyMap<string, QaAssertionResult[]>`), `res` (`SpawnResult`), `durationMs` (number), and `timeoutMs` (number); returns `QaBatchOutcome`.*

- Sets the file results to `new Map<string, QaFileOutcome>()`.
- Sets the fallback message to ``${runnerId} batch timed out`` when `res.timedOut`, otherwise ``${res.stderr}\n${res.stdout}`.trim(…`.
- Sets the failed case to whether the runner ID is "gradle" and the response's exit code is 1 and `[...assertionsByFile.values()].some(…`.
- Walks through each `f` in the test files:
  - Sets the list to `assertionsByFile.get(f)` (falling back to an empty list).
  - If the list is non-empty or the response's exit code is not 0 or `res.timedOut`, saves `f` in the file results.
- Calls `detectMissingPrebuildRemediation([res.stderr, res.stdout])`.
- Returns an object containing `runnerId`, `timedOut`, and `timeoutMs`.

*Source: [runners.ts:573–605](../../../../../packages/vibestack/src/qa/runners.ts#L573-L605)*

### `buildClassToFileMap(root, testFiles)`

*Takes `root` (text) and `testFiles` (list of text); returns map from text to text.*

```mermaid
flowchart TD
    s1(["buildClassToFileMap"])
    s2["Set map"]
    s1 --> s2
    s3["For each relFile in testFiles"]
    s2 --> s3
    s4(["Return map"])
    s3 --> s4
```

- Sets the map to `new Map<string, string>()`.
- Walks through each direction file in the test files:
  - Calls `readExistingLines(path.join(root, relFile))`.
  - When the loaded exists:
    - Walks through each line in the loaded's lines:
      - Calls `/^\s*(?:public\s+|internal\s+|private\s+|open\s+|final\s+)*(?:class|struct)\s+([A-Za-z_…`.
      - If `m` exists and the map does not contain `m[1]!`, saves `m[1]!` in the map.
- Returns the map.

*Source: [runners.ts:607–618](../../../../../packages/vibestack/src/qa/runners.ts#L607-L618)*

### `appendJunitClassAssertions(xml, testFiles, assertionsByFile, classToFile, exact)`

*Takes `xml` (text), `testFiles` (list of text), `assertionsByFile` (map from text to list of `QaAssertionResult`), `classToFile` (`ReadonlyMap<string, string>`), and `exact` (yes/no flag).*

- Walks through each tc in `parseJunitXml(xml)`:
  - Sets the mapped to `classToFile.get(tc.classname)` when the exact exists, otherwise `mapClassTestToRelFile(tc.classname, testFil…`.
  - If the mapped exists, appends `{ fullName: tc.classname ? `${tc.classname}.${tc.name}` : t…` to `assertionsByFile.get(mapped)!`.

*Source: [runners.ts:620–638](../../../../../packages/vibestack/src/qa/runners.ts#L620-L638)*

### `extractLineRegexTestNames(absFile, stories, specDir, pattern, isSkippableBetween)`

*Takes `absFile` (text), `stories` (list of `QaStory`), `specDir` (text), `pattern` (`RegExp`), and `isSkippableBetween` (function returning yes/no flag); returns optional list of text.*

Delegates to `extractCitedTestNames(absFile, stories, specDir, { allTests: (lines) => { const map = n…`.

*Source: [runners.ts:640–659](../../../../../packages/vibestack/src/qa/runners.ts#L640-L659)*

### `vitestRunner`

*Returns `QaRunner`.*

Sets the vitest runner to `{ id: "vitest", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if …`.

*Source: [runners.ts:686–804](../../../../../packages/vibestack/src/qa/runners.ts#L686-L804)*

### `parseCargoNextestJson(stdout)`

Parse `cargo nextest run --message-format libtest-json-plus` NDJSON stdout into QA assertions.

*Takes `stdout` (text); returns list of `QaAssertionResult`.*

Transforms each item of `parseCargoNextestJsonWithTargets(stdout)`.

*Source: [runners.ts:811–813](../../../../../packages/vibestack/src/qa/runners.ts#L811-L813)*

### `extractNextestBinaryTarget(rawName)`

*Takes `rawName` (text); returns `{ readonly binaryTarget?: string; readonly testName: string; }`.*

- Calls `rawName.indexOf("$")`.
- Returns `{ testName: rawName }` if the dollar is at most 0.
- Calls `rawName.slice(0, dollar)`.
- Sets the test name to whether `rawName.slice(dollar + 1)` or the raw name exists.
- Calls `binaryId.lastIndexOf("::")`.
- Returns an object containing `binaryTarget` and `testName`.

*Source: [runners.ts:820–830](../../../../../packages/vibestack/src/qa/runners.ts#L820-L830)*

### `parseJsonLines(stdout)`

*Takes `stdout` (text); returns list of map from text to any value.*

```mermaid
flowchart TD
    s1(["parseJsonLines"])
    s2["Set records"]
    s1 --> s2
    s3["For each rawLine in stdout.split(/\r?\n/)"]
    s2 --> s3
    s4(["Return records"])
    s3 --> s4
```

- Sets the records to an empty list.
- Walks through each raw line in `stdout.split(/\r?\n/)`:
  - Trims whitespace from `rawLine`.
  - When the line starts with "{":
    - Tries to appends `JSON.parse(line) as Record<string, unknown>` to the records; if that fails, skips to the next iteration.
- Returns the records.

*Source: [runners.ts:832–844](../../../../../packages/vibestack/src/qa/runners.ts#L832-L844)*

### `parseCargoNextestJsonWithTargets(stdout)`

*Takes `stdout` (text); returns list of `NextestParsedEvent`.*

```mermaid
flowchart TD
    s1(["parseCargoNextestJsonWithTargets"])
    s2["Set events"]
    s1 --> s2
    s3["For each evt in parseJsonLines(stdout)"]
    s2 --> s3
    s4(["Return events"])
    s3 --> s4
```

- Sets the events to an empty list.
- Walks through each evt in `parseJsonLines(stdout)`:
  - When it is a test:
    - Sets the event kind to its event.
    - When `!(eventKind !== "ok" && eventKind !== "failed" && eventKind !== "ignored")`:
      - Sets the raw name to its name when its name is a string, otherwise "test".
      - Calls `extractNextestBinaryTarget(rawName)`.
      - Sets the full name to the test name.
      - Sets the title to `fullName.split("::").at(-1)` (falling back to the full name).
      - Sets the status to "passed" when the event kind is "ok", otherwise eventKind === "ignored" ? "skipped" : "failed.
      - Sets the exec time to whether its exec time is a number and `Number.isFinite(evt.exec_time) ? evt.exec_time…`.
      - Takes the larger of `0` and `Math.round(execTime * 1000)`.
      - Sets the failure messages to an empty list.
      - When the status is "failed":
        - Joins `[
        typeof evt.stdout === "string" ? evt.stdout.trim() : "",
        typeof evt.stderr === "string" ? evt.stderr.trim() : "",
      ].filter(Boolean)` with "\n".
        - Appends whether the out exists or ``${fullName} failed`` to the failure messages.
      - Appends an object containing `binaryTarget`, `fullName`, and `status` to the events.
- Returns the events.

*Source: [runners.ts:846–871](../../../../../packages/vibestack/src/qa/runners.ts#L846-L871)*

### `readCargoManifestPackageName(cargoTomlPath)`

Read raw `[package] name` (preserving hyphens) from a `Cargo.toml` file.

*Takes `cargoTomlPath` (text); returns optional text.*

Delegates to `readRawCargoPackageName(cargoTomlPath)`.

*Source: [runners.ts:874–876](../../../../../packages/vibestack/src/qa/runners.ts#L874-L876)*

### `resolveCargoFileTarget(root, ownerDir, ownerRelPrefix, relFile, stories, specDir)`

*Takes `root` (text), `ownerDir` (text), `ownerRelPrefix` (text), `relFile` (text), `stories` (list of `QaStory`), and `specDir` (text); returns `CargoFileTarget`.*

```mermaid
flowchart TD
    s1(["resolveCargoFileTarget"])
    s2["ownerRelativePath(relFile, ownerRelPrefix)"]
    s1 --> s2
    s3["Builds path from root / relFile"]
    s2 --> s3
    s4["Resolves path from ownerDir"]
    s3 --> s4
    s5["Set crate directory"]
    s4 --> s5
    s6["Set package name"]
    s5 --> s6
    s7["For let cur = path.dirname(path.r…; ; cur = p…"]
    s6 --> s7
    s8["rustTestModule(absFile)"]
    s7 --> s8
    s9["toPosix(path.relative(crateDir, module?.entry…"]
    s8 --> s9
    s10["Set integration match"]
    s9 --> s10
    s11["Set target kind"]
    s10 --> s11
    s12["Set test target name"]
    s11 --> s12
    s13["Set bin name"]
    s12 --> s13
    s14{"the integration match exists and SAFE_TARGE…?"}
    s13 --> s14
    s15["targetKind = test"]
    s14 -- "Yes" --> s15
    s16{"module?.ambiguous?"}
    s14 --> s16
    s17["Return { relFile, localRel, absFile, crateD…"]
    s16 -- "Yes" --> s17
    s18["resolveRustSurgicalFunctions(absFile, stories…"]
    s16 --> s18
    s19(["Return { relFile, localRel, absFile, crate…"])
    s18 --> s19
```

- Calls `ownerRelativePath(relFile, ownerRelPrefix)`.
- Builds a temporary path alongside the destination.
- Resolves path from `ownerDir`.
- Sets the crate directory to the resolved owner.
- Sets the package name to nothing (`undefined`).
- For let cur = path.dirname(path.r…; ; cur = path.dirname(cur):
  - Builds a temporary path alongside the destination.
  - Calls `readCargoManifestPackageName(candidate)` (Read raw `[package] name` (preserving hyphens) from a `Cargo.toml` file.).
  - When the found exists and `SAFE_TARGET_NAME_RE.test(found)`:
    - Updates the package name to the found.
    - Updates the crate directory to the cur.
    - Exits the loop.
  - If the cur is the resolved owner or the cur is `path.dirname(cur)`, exits the loop.
- Calls `rustTestModule(absFile)`.
- Calls `toPosix(path.relative(crateDir, module?.entry ?? absFile))`.
- Sets the integration match to `/^tests\/([^/]+)(?:\/main)?\.rs$/.exec(crateRel)` (falling back to `(packageName ? null : /^(?:.*\/…`).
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
- Returns an object containing `relFile`, `absFile`, `packageName`, and `testTargetName` if `module?.ambiguous`.
- Calls `resolveRustSurgicalFunctions(absFile, stories, specDir, !module && targetKind !== "all")`.
- Returns an object containing `relFile`, `absFile`, `packageName`, and `testTargetName`.

*Source: [runners.ts:890–935](../../../../../packages/vibestack/src/qa/runners.ts#L890-L935)*

### `parseCargoArtifactExecutables(stdout)`

Extract compiled test executables from `cargo test --no-run --message-format=json*` NDJSON stdout.

*Takes `stdout` (text); returns list of `CargoCompiledArtifact`.*

```mermaid
flowchart TD
    s1(["parseCargoArtifactExecutables"])
    s2["Set artifacts"]
    s1 --> s2
    s3["For each evt in parseJsonLines(stdout)"]
    s2 --> s3
    s4(["Return artifacts"])
    s3 --> s4
```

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
        - Appends an object containing `executable` and `targetName` to the artifacts.
- Returns the artifacts.

*Source: [runners.ts:945–961](../../../../../packages/vibestack/src/qa/runners.ts#L945-L961)*

### `buildCargoTargetArgs(targets)`

*Takes `targets` (list of `CargoFileTarget`); returns list of text.*

```mermaid
flowchart TD
    s1(["buildCargoTargetArgs"])
    s2["Set arguments"]
    s1 --> s2
    s3["Set seen tests"]
    s2 --> s3
    s4["Set include lib"]
    s3 --> s4
    s5["For each t in targets"]
    s4 --> s5
    s6{"the include lib exists?"}
    s5 --> s6
    s7["Appends --lib to args"]
    s6 -- "Yes" --> s7
    s8(["Return args"])
    s6 --> s8
```

- Sets the arguments to an empty list.
- Sets the seen tests to `new Set<string>()`.
- Sets the include lib to false.
- Walks through each `t` in the targets:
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

*Takes `target` (`CargoFileTarget`) and `artifacts` (list of `CargoCompiledArtifact`); returns optional `CargoCompiledArtifact`.*

```mermaid
flowchart TD
    s1(["matchCompiledArtifact"])
    s2["Set real abs"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4["For each art in artifacts"]
    s3 --> s4
    s5{"the target's target kind is test or the tar…?"}
    s4 --> s5
    s6["Finds the matching item in artifacts ((art)…"]
    s5 -- "Yes" --> s6
    s7{"the target's target kind is lib?"}
    s5 --> s7
    s8["Finds the matching item in artifacts ((art)…"]
    s7 -- "Yes" --> s8
    s9(["Return undefined"])
    s7 --> s9
```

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

*Takes `stdout` (text) and optional `stderr` (text); returns list of `QaAssertionResult`.*

```mermaid
flowchart TD
    s1(["parseCargoTestOutput"])
    s2["Set failure details"]
    s1 --> s2
    s3["Set combined"]
    s2 --> s3
    s4["Set detail re"]
    s3 --> s4
    s5["For each match in combined.matchAll(detailRe)"]
    s4 --> s5
    s6["Set assertions"]
    s5 --> s6
    s7["Set line re"]
    s6 --> s7
    s8["stdout.replace(/^failures:\r?\n[\s\S]*?(?=^te…"]
    s7 --> s8
    s9["For each match in harness.matchAll(lineRe)"]
    s8 --> s9
    s10(["Return assertions"])
    s9 --> s10
```

- Sets the failure details to `new Map<string, string>()`.
- Sets the combined to ``${stdout}\n${stderr}``.
- Sets the detail re to `/^---- (\S+) stdout ----\r?\n([\s\S]*?)(?=^---- \S+ stdout ----|^failures:|^test re…`.
- Walks through each match in `combined.matchAll(detailRe)`:
  - Sets the name to `match[1]`.
  - Trims whitespace from `match[2]!`.
  - If the body exists, saves the name in the failure details.
- Sets the assertions to an empty list.
- Sets the line re to whether `/^test\s+([A-Za-z0-9_:$<>-]+)(?: - should panic)?\s+\.\.\.\s+(ok|FAILED|ignored)\b/…`.
- Calls `stdout.replace(/^failures:\r?\n[\s\S]*?(?=^test result:|(?![\s\S]))/gm, "")`.
- Walks through each match in `harness.matchAll(lineRe)`:
  - Sets the full name to `match[1]`.
  - Sets the raw status to `match[2]`.
  - Sets the title to `fullName.split("::").at(-1)` (falling back to the full name).
  - Sets the status to "passed" when the raw status is "ok", otherwise rawStatus === "ignored" ? "skipped" : "failed.
  - Looks up the full name in the failure details.
  - Appends an object containing `fullName`, `status`, and `failureMessages` to the assertions.
- Returns the assertions.

*Source: [runners.ts:1002–1031](../../../../../packages/vibestack/src/qa/runners.ts#L1002-L1031)*

### `resolveRustSurgicalFunctions(absFile, stories, specDir, targetRoot)`

*Takes `absFile` (text), `stories` (list of `QaStory`), `specDir` (text), and `targetRoot` (yes/no flag); returns optional list of text.*

```mermaid
flowchart TD
    s1(["resolveRustSurgicalFunctions"])
    s2["resolvePolyglotStoryTests(absFile, cargo, sto…"]
    s1 --> s2
    s3{"the mapped is missing or !stories.every((st…?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Set selected"]
    s3 --> s5
    s6["Set lines"]
    s5 --> s6
    s7{"the lines is missing or the target root exi…?"}
    s6 --> s7
    s8["Return undefined"]
    s7 -- "Yes" --> s8
    s9{"[...selected].some((name) = name.split(::).…?"}
    s7 --> s9
    s10["Return undefined"]
    s9 -- "Yes" --> s10
    s11["Sorts [...selected]"]
    s9 --> s11
```

- Calls `resolvePolyglotStoryTests(absFile, "cargo", stories, specDir)` (Map each selected story in a shared polyglot test file (`.rs`, `.py`, `.t.sol`, `.swift`, `.kt`) to the specific test functions citing that story or its rules for per-story pass/fail attribution.).
- Returns nothing (`undefined`) if the mapped is missing or `!stories.every((story) => mapped.has(story.id))`.
- Sets the selected to `new Set([...mapped.values()].flat())`.
- Sets the lines to `readExistingLines(absFile)?.lines`.
- Returns nothing (`undefined`) if the lines is missing or the target root exists and the selected's size is at least `scanRustTestFns(lines).length`.
- Returns nothing (`undefined`) if `[...selected].some((name) => name.split("::").some((part) => !SAFE_IDENT_RE.test(part)))`.
- Sorts `[...selected]`.

*Source: [runners.ts:1033–1041](../../../../../packages/vibestack/src/qa/runners.ts#L1033-L1041)*

### `cargoTestFilters(target)`

*Takes `target` (`CargoFileTarget`); returns list of text.*

Returns an empty list if `!target.surgicalFns?.length`, then returns the target's surgical fns when `/\brstest\b/.test(fs.readFileSync(target.absFile, "utf8"))`, otherwise returns `["--exact", ...target.surgicalFns]`.

*Source: [runners.ts:1043–1047](../../../../../packages/vibestack/src/qa/runners.ts#L1043-L1047)*

### `cargoRunner`

*Returns `QaRunner`.*

Sets the cargo runner to `{ id: "cargo", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if (…`.

*Source: [runners.ts:1049–1265](../../../../../packages/vibestack/src/qa/runners.ts#L1049-L1265)*

### `resolvePytestInvocation(root, ownerDir)`

--------------------------------------------------------------------------- 3. Pytest Runner (uv run pytest / .venv/bin/pytest / pytest + --junitxml) ---------------------------------------------------------------------------

*Takes `root` (text) and `ownerDir` (text); returns optional `{ bin: string; prefixArgs: string[]; }`.*

```mermaid
flowchart TD
    s1(["resolvePytestInvocation"])
    s2["Set venv direction"]
    s1 --> s2
    s3["Set venv candidates"]
    s2 --> s3
    s4["For each candidate in venvCandidates"]
    s3 --> s4
    s5["onPath(uv)"]
    s4 --> s5
    s6["Set has uv environment"]
    s5 --> s6
    s7{"the uv bin exists and the has uv environmen…?"}
    s6 --> s7
    s8["Return { bin: uvBin, prefixArgs: [run, pyte…"]
    s7 -- "Yes" --> s8
    s9["onPath(pytest)"]
    s7 --> s9
    s10{"the sys pytest exists?"}
    s9 --> s10
    s11["Return { bin: sysPytest, prefixArgs: [] }"]
    s10 -- "Yes" --> s11
    s12{"the uv bin exists?"}
    s10 --> s12
    s13["Return { bin: uvBin, prefixArgs: [run, pyte…"]
    s12 -- "Yes" --> s13
    s14(["Return undefined"])
    s12 --> s14
```

- Sets the venv direction to `path.join(".venv", "Scripts", "pytest.exe")` when the process' platform is "win32", otherwise `path.j…`.
- Sets the venv candidates to `[ path.join(ownerDir, venvRel), path.join(root, venvRel), ]`.
- Walks through each candidate in the venv candidates:
  - Returns `{ bin: candidate, prefixArgs: [] }` if the candidate is executable file.
- Calls `onPath("uv")`.
- Sets the has uv environment to whether `fs.existsSync(path.join(ownerDir, ".venv"))` or `fs.existsSync(path.join(ownerDir, "u…`.
- Returns `{ bin: uvBin, prefixArgs: ["run", "pytest"] }` if the uv bin exists and the has uv environment exists.
- Calls `onPath("pytest")`.
- Returns `{ bin: sysPytest, prefixArgs: [] }` if the sys pytest exists.
- Returns `{ bin: uvBin, prefixArgs: ["run", "pytest"] }` when the uv bin exists, otherwise returns nothing (`undefined`).

*Source: [runners.ts:1271–1295](../../../../../packages/vibestack/src/qa/runners.ts#L1271-L1295)*

### `mapPytestCaseToRelFile(tc, ownerRelFiles)`

*Takes `tc` (`ParsedJunitTestCase`) and `ownerRelFiles` (list of `{ relFile: string; localRel: string }`); returns optional text.*

```mermaid
flowchart TD
    s1(["mapPytestCaseToRelFile"])
    s2{"tc.file?"}
    s1 --> s2
    s3["tc.file.replaceAll(\\, /).replace(/^\.\//, )"]
    s2 -- "Yes" --> s3
    s4{"tc.classname?"}
    s2 --> s4
    s5["Splits tc.classname on ."]
    s4 -- "Yes" --> s5
    s6(["Return ownerRelFiles.length === 1 ? ownerR…"])
    s4 --> s6
```

- When `tc.file`:
  - Calls `tc.file.replaceAll("\\", "/").replace(/^\.\//, "")`.
  - Finds the entry in the owner direction files whose local direction matches `norm || f.relFile === norm || norm.en…`.
  - Returns the exact's direction file if the exact exists.
- When `tc.classname`:
  - Splits `tc.classname` on ".".
  - For let len = classParts.length; len >= 1; len--:
    - Sets the candidate path to ``${classParts.slice(0, len).join("/")}.py``.
    - Finds the entry in the owner direction files whose local direction matches `candidatePath || f.localRel.endsWith(…`.
    - Returns the hit's direction file if the hit exists.
- Returns whether `ownerRelFiles.length === 1 ? ownerRelFiles[0]!.relFile : undefined`.

*Source: [runners.ts:1297–1315](../../../../../packages/vibestack/src/qa/runners.ts#L1297-L1315)*

### `initBatchState()`

*Returns `{ started: number; fileResults: Map<string, QaFileOutcome>; allStdout: string[]; allStderr: string[]; overallExit: number; }`.*

Returns an object containing `started`, `fileResults`, and `allStdout`.

*Source: [runners.ts:1317–1331](../../../../../packages/vibestack/src/qa/runners.ts#L1317-L1331)*

### `buildQaPytestEnv(ownerDir, reportDir?)`

*Takes `ownerDir` (text) and optional `reportDir` (text); returns map from text to text.*

Builds a temporary path alongside the destination, then returns an object containing `PYTHONPATH` and `PYTHONPYCACHEPREFIX`.

*Source: [runners.ts:1333–1340](../../../../../packages/vibestack/src/qa/runners.ts#L1333-L1340)*

### `resolvePythonSurgicalNodeIds(absFile, localRel, stories, specDir)`

*Takes `absFile` (text), `localRel` (text), `stories` (list of `QaStory`), and `specDir` (text); returns optional list of text.*

Calls `resolvePolyglotStoryTests(absFile, "pytest", stories, specDir)` (Map each selected story in a shared polyglot test file (`.rs`, `.py`, `.t.sol`, `.swift`, `.kt`) to the specific test functions citing that story or its rules for per-story pass/fail attribution.), returns nothing (`undefined`) if the tests is missing or `!stories.every((story) => tests.has(story.id))`, sets the selected to `new Set([...tests.values()].flat())`, and transforms each item of `[...selected]`.

*Source: [runners.ts:1342–1352](../../../../../packages/vibestack/src/qa/runners.ts#L1342-L1352)*

### `pytestCaseName(file, tc)`

*Takes `file` (text) and `tc` (`ParsedJunitTestCase`); returns text.*

Splits `tc.classname` on ".", calls `parts.lastIndexOf(path.basename(file, ".py"))`, sets the classes to an empty list when the module index is below 0, otherwise `parts.slice(moduleIndex + 1)`, and joins `[...classes, tc.name]` with "::".

*Source: [runners.ts:1354–1359](../../../../../packages/vibestack/src/qa/runners.ts#L1354-L1359)*

### `pytestSelection(dir, plugin, successful)`

*Takes `dir` (text), `plugin` (text), and `successful` (yes/no flag); returns `{ passed: Map<string, Set<string>>; dropped: Map<string, Set<string>>; }`.*

```mermaid
flowchart TD
    s1(["pytestSelection"])
    s2["Filters fs.readdirSync(dir) ((name) = name.st…"]
    s1 --> s2
    s3{"the reports' length is missing and the succ…?"}
    s2 --> s3
    s4["Fail: an error (pytest did not report which…"]
    s3 -- "Yes" --> s4
    s5["Set dropped"]
    s3 --> s5
    s6["Set passed"]
    s5 --> s6
    s7["For each report in reports"]
    s6 --> s7
    s8(["Return { passed, dropped }"])
    s7 --> s8
```

- Filters `fs.readdirSync(dir)` to items where the name starts with plugin + "." and `name.endsWith(".…`.
- Throws an error ("pytest did not report which tests it selected") if the reports' length is missing and the successful exists.
- Sets the dropped to `new Map<string, Set<string>>()`.
- Sets the passed to `new Map<string, Set<string>>()`.
- Walks through each report in the reports:
  - Parses `fs.readFileSync(path.join(dir, report), "utf8")` as JSON.
  - Throws an error ("Invalid pytest selection report") if the rows is not an array.
  - Walks through each row in the rows:
    - Throws an error ("Invalid pytest selection report") if the row is not an array or `typeof row[0]` is not "string" or `typeof row[1]` is not "string" or `row[2]` is not "passed" and `row[2]` is not "dropped".
    - Sets the outcomes to the passed when `row[2]` is "passed", otherwise the dropped.
    - Sets the cases to `outcomes.get(row[0])` (falling back to `new Set<string>()`).
    - Adds `row[1]` to the cases.
    - Saves the first item in the row in the outcomes.
- Returns `passed` and `dropped`.

*Source: [runners.ts:1388–1407](../../../../../packages/vibestack/src/qa/runners.ts#L1388-L1407)*

### `pytestRunner`

*Returns `QaRunner`.*

Sets the pytest runner to `{ id: "pytest", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if …`.

*Source: [runners.ts:1409–1517](../../../../../packages/vibestack/src/qa/runners.ts#L1409-L1517)*

### `parseFoundryDurationMs(raw)`

*Takes `raw` (`FoundryDurationObj` or text or number); returns number.*

```mermaid
flowchart TD
    s1(["parseFoundryDurationMs"])
    s2{"the raw is a number and the raw is finite?"}
    s1 --> s2
    s3["takes the larger of 0 and Math.round(raw)"]
    s2 -- "Yes" --> s3
    s4{"the raw exists and the raw is an object?"}
    s2 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6{"the raw is a string?"}
    s4 --> s6
    s7["/^([0-9.]+)\s*(ns/µs/us/ms/s)$/i.exec(raw.t…"]
    s6 -- "Yes" --> s7
    s8(["Return 0"])
    s6 --> s8
```

- If the raw is a number and the raw is finite, takes the larger of `0` and `Math.round(raw)`.
- When the raw exists and the raw is an object:
  - Sets the secs to the raw's secs when the raw's secs is a number, otherwise 0.
  - Sets the nanos to the raw's nanos when the raw's nanos is a number, otherwise 0.
  - Takes the larger of `0` and `Math.round(secs * 1000 + nanos / 1_000_000)`.
- When the raw is a string:
  - Calls `/^([0-9.]+)\s*(ns|µs|us|ms|s)$/i.exec(raw.trim())`.
  - When `m` exists:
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

*Takes `stdout` (text); returns map from text to `QaFileOutcome`.*

```mermaid
flowchart TD
    s1(["parseFoundryTestJson"])
    s2["Trims whitespace from stdout"]
    s1 --> s2
    s3["Set JSON text"]
    s2 --> s3
    s4{"the trimmed starts with {?"}
    s3 --> s4
    s5["jsonText = trimmed"]
    s4 -- "Yes" --> s5
    s6["Set out"]
    s4 --> s6
    s7{"the JSON text is missing?"}
    s6 --> s7
    s8["Return out"]
    s7 -- "Yes" --> s8
    s9["Set parsed"]
    s7 --> s9
    s10["Protected scope + error handlers"]
    s9 --> s10
    s11["Set by file"]
    s10 --> s11
    s12["For each [contractKey, contractRes] in Object…"]
    s11 --> s12
    s13["For each [file, bucket] in byFile"]
    s12 --> s13
    s14(["Return out"])
    s13 --> s14
```

- Trims whitespace from `stdout`.
- Sets the JSON text to nothing (`undefined`).
- When the trimmed starts with "{":
  - Updates the JSON text to the trimmed.
- Otherwise:
  - Splits `trimmed` on /\r?\n/.
  - For let i = lines.length - 1; i >= 0; i--:
    - When `lines[i]!.trim().startsWith("{")`:
      - Updates the JSON text to `lines.slice(i).join("\n").trim()`.
      - Exits the loop.
- Sets the out to `new Map<string, QaFileOutcome>()`.
- Returns the out if the JSON text is missing.
- Sets the parsed to nothing (`undefined`).
- Tries to updates the parsed to `JSON.parse(jsonText) as Record<string, FoundryContractResul…`; if that fails, returns the out.
- Sets the by file to `new Map<string, { assertions: QaAssertionResult[]; durationMs: number }>()`.
- Walks through each entry (`contractKey` and `contractRes`) in `Object.entries(parsed)`:
  - When the contract response exists or the contract response is not an object or the contract response's test results is missing:
    - Calls `contractKey.lastIndexOf(":")`.
    - Calls `(colon > 0 ? contractKey.slice(0, colon) : contractKey).replaceAll("\\", "/").replace(/…`.
    - Sets the contract name to `contractKey.slice(colon + 1)` when the colon exceeds 0, otherwise the contract key.
    - Sets the bucket to `byFile.get(rawFile)` (falling back to `{ assertions: [], durationMs: 0 }`).
    - Updates `bucket.durationMs += parseFoundryDurationMs(contractRes.duration)`.
    - Walks through each entry (`testSig` and `tc`) in `Object.entries(contractRes.test_results)`:
      - Calls `(tc.status ?? "").toLowerCase()`.
      - Sets the status to "passed" when the raw status is "success", otherwise rawStatus === "skipped" ? "skipped" : "failed.
      - Calls `parseFoundryDurationMs(tc.duration)`.
      - Sets the failure messages to an empty list.
      - When the status is "failed":
        - Sets the parts to an empty list.
        - If `tc.reason`, appends the tc's reason to the parts.
        - If `tc.decoded_logs?.length`, appends `tc.decoded_logs.join("\n")` to the parts.
        - Appends whether `parts.join("\n")` or ``${contractName}::${testSig} failed`` to the failure messages.
      - Appends an object containing `fullName`, `contractName`, `testSig`, and `title` to the bucket's assertions.
    - Saves the raw file in the by file.
- Walks through each entry (`file` and `bucket`) in the by file:
  - Saves the file in the out.
- Returns the out.

*Source: [runners.ts:1562–1622](../../../../../packages/vibestack/src/qa/runners.ts#L1562-L1622)*

### `resolveSoliditySurgicalFunctions(absFile, stories, specDir)`

*Takes `absFile` (text), `stories` (list of `QaStory`), and `specDir` (text); returns optional list of text.*

Delegates to `extractLineRegexTestNames( absFile, stories, specDir, /^\s*function\s+((?:test|invarian…`.

*Source: [runners.ts:1624–1632](../../../../../packages/vibestack/src/qa/runners.ts#L1624-L1632)*

### `foundryRunner`

*Returns `QaRunner`.*

Sets the foundry runner to `{ id: "foundry", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if…`.

*Source: [runners.ts:1634–1703](../../../../../packages/vibestack/src/qa/runners.ts#L1634-L1703)*

### `isCStyleAnnotationSkippable(t)`

--------------------------------------------------------------------------- 5. Swift Runner (`swift test --xunit-output`) ---------------------------------------------------------------------------

*Takes `t` (text); returns yes/no flag.*

Returns whether `t` is missing or `t` starts with "//" or `t` starts with "/*" or `t` starts with "*" or `t` starts with "@".

*Source: [runners.ts:1709–1710](../../../../../packages/vibestack/src/qa/runners.ts#L1709-L1710)*

### `resolveSwiftSurgicalFilters(absFile, stories, specDir)`

*Takes `absFile` (text), `stories` (list of `QaStory`), and `specDir` (text); returns optional list of text.*

Delegates to `extractCitedTestNames(absFile, stories, specDir, { allTests: (lines) => { const map = n…`.

*Source: [runners.ts:1712–1730](../../../../../packages/vibestack/src/qa/runners.ts#L1712-L1730)*

### `mapClassTestToRelFile(classname, testFiles, classToFile?)`

*Takes `classname` (text), `testFiles` (list of text), and optional `classToFile` (`ReadonlyMap<string, string>`); returns optional text.*

```mermaid
flowchart TD
    s1(["mapClassTestToRelFile"])
    s2["Set simple class"]
    s1 --> s2
    s3{"the simple class exists?"}
    s2 --> s3
    s4["classToFile?.get(simpleClass)"]
    s3 -- "Yes" --> s4
    s5(["Return testFiles.length === 1 ? testFiles[…"])
    s3 --> s5
```

- Sets the simple class to `classname.split(".").at(-1)` (falling back to the classname).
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

*Takes `root` (text) and `dir` (text).*

Returns an empty list if `!fs.existsSync(dir)`, calls `assertPathWithinRoot(root, path.relative(root, dir))`, and sorts `fs.readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && /^TEST-.*\.xml$/.test(entry.name))
    .map((entry) => path.join(dir, entry.name))`.

*Source: [runners.ts:1800–1806](../../../../../packages/vibestack/src/qa/runners.ts#L1800-L1806)*

### `gradleTestTask(req)`

*Takes `req` (`QaBatchRequest`); returns `{ missing: string; args?: undefined; classes?: undefined; reportDir?: undefined; } | { args: string[]; classes: Map<string, string>; reportDir: any; missing?: undefined; }`.*

```mermaid
flowchart TD
    s1(["gradleTestTask"])
    s2["Set first"]
    s1 --> s2
    s3["Set target"]
    s2 --> s3
    s4{"the target is missing or the target's direc…?"}
    s3 --> s4
    s5["Fail: an error (No matching Gradle project …"]
    s4 -- "Yes" --> s5
    s6["Set classes"]
    s4 --> s6
    s7["Set filters"]
    s6 --> s7
    s8["For each file in req.testFiles"]
    s7 --> s8
    s9["Set arguments"]
    s8 --> s9
    s10(["Return { args, classes, reportDir: target.…"])
    s9 --> s10
```

- Sets the first to `req.testFiles[0]`.
- Sets the target to whether the first exists and `gradleTarget(req.root, first)`.
- Throws an error ("No matching Gradle project for this test batch") if the target is missing or the target's directory is not the request's owner directory.
- Sets the classes to `new Map<string, string>()`.
- Sets the filters to `new Set<string>()`.
- Walks through each file in the request's test files:
  - Throws an error ("Mixed Gradle test modules") if the file is not the first and `gradleTarget(req.root, file)?.moduleDir` is not the target's module directory.
  - Sets the stories to `req.storiesByFile.get(file)` (falling back to an empty list).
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

*Returns list of `QaRunner`.*

Sets the qa runners (`QA_RUNNERS`) to `[ cargoRunner, pytestRunner, foundryRunner, swiftRunner, gradleRunner, vitestRunner…`.

*Source: [runners.ts:1874–1881](../../../../../packages/vibestack/src/qa/runners.ts#L1874-L1881)*

### `selectQaRunner(relFile, ownerLang?)`

*Takes `relFile` (text) and optional `ownerLang` (`TargetLang`); returns `QaRunner`.*

```mermaid
flowchart TD
    s1(["selectQaRunner"])
    s2["relFile.replaceAll(\\, /)"]
    s1 --> s2
    s3["For each runner in QA_RUNNERS"]
    s2 --> s3
    s4{"the owner language exists?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6(["Return vitestRunner"])
    s4 --> s6
```

- Calls `relFile.replaceAll("\\", "/")`.
- Walks through each runner in the qa runners (`QA_RUNNERS`):
  - Returns the runner if `runner.matchesFile(normalized, undefined)`.
- When the owner language exists:
  - Walks through each runner in the qa runners (`QA_RUNNERS`):
    - Returns the runner if `runner.matchesFile(normalized, ownerLang)`.
- Returns the vitest runner.

*Source: [runners.ts:1883–1894](../../../../../packages/vibestack/src/qa/runners.ts#L1883-L1894)*
