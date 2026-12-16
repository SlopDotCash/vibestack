# Module Specification: `runners.ts`

- **Source:** `packages/vibestack/src/qa/runners.ts` (TypeScript, rev `f8a603bfe15a`)
- **Coverage:** 91 explained · 0 partial · 0 opaque (91 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `QaRunnerId` | "vitest" \| "cargo" \| "pytest" \| "foundry" \| "swift" \| "gradle" | `runners.ts:L13` |
| export interface | `QaAssertionResult` | readonly `fullName: string`, readonly `title: string`, readonly `pytestName?: string`, readonly `ancestorTitles?: readonly string[]`, readonly `location?: { readonly line: number; readonly column: number }`, readonly `status: "passed" \| "failed" \| "skipped"`, readonly `durationMs: number`, readonly `failureMessages: readonly string[]` | `runners.ts:L15-L24` |
| export interface | `QaFileOutcome` | readonly `passed: boolean`, readonly `durationMs: number`, readonly `messages: readonly string[]`, readonly `assertions: readonly QaAssertionResult[]`, readonly `testResults?: ReadonlyMap<string, "pass" \| "fail">` | `runners.ts:L26-L32` |
| export interface | `QaBatchRequest` | readonly `root: string`, readonly `ownerDir: string`, readonly `ownerRelPrefix: string`, readonly `testFiles: readonly string[]`, readonly `storiesByFile: ReadonlyMap<string, readonly QaStory[]>`, readonly `specDir: string`, readonly `configPath?: string`, readonly `subProject?: string`, readonly `testNamePattern?: string` | `runners.ts:L34-L44` |
| export type | `QaBatchOutcome` | { readonly runnerId: QaRunnerId; readonly exitCode: number; readonly reportSuccess?: boolean; readonly stdout: string; … | `runners.ts:L46-L55` |
| export interface | `QaRunner` | readonly `id: QaRunnerId`, `matchesFile: boolean`, `runBatch: Promise<QaBatchOutcome>` | `runners.ts:L57-L61` |
| interface | `SpawnResult` | readonly `exitCode: number`, readonly `timedOut: boolean`, readonly `stdout: string`, readonly `stderr: string` | `runners.ts:L168-L173` |
| interface | `PolyglotTestSpan` | readonly `name: string`, readonly `startLine: number`, readonly `endLine: number` | `runners.ts:L266-L270` |
| interface | `SpawnAccumulator` | `overallExit: number`, `anyTimedOut: boolean`, readonly `stdout: string[]`, readonly `stderr: string[]` | `runners.ts:L496-L501` |
| interface | `VitestJsonAssertionResult` | `location?: QaAssertionResult["location"]`, `ancestorTitles?: string[]`, `fullName?: string`, `title?: string`, `status?: string`, `duration?: number`, `failureMessages?: string[]` — *Intent: --------------------------------------------------------------------------- 1. Vitest Runner ---------------------------------------------------------------------------* | `runners.ts:L665-L673` |
| interface | `VitestJsonFileResult` | `name?: string`, `status?: string`, `message?: string`, `startTime?: number`, `endTime?: number`, `assertionResults?: VitestJsonAssertionResult[]` | `runners.ts:L675-L682` |
| interface | `NextestParsedEvent` | readonly `binaryTarget?: string`, readonly `assertion: QaAssertionResult` | `runners.ts:L815-L818` |
| interface | `CargoFileTarget` | readonly `relFile: string`, readonly `localRel: string`, readonly `absFile: string`, readonly `crateDir: string`, readonly `packageName?: string`, readonly `targetKind: "test" \| "lib" \| "bin" \| "all"`, readonly `testTargetName?: string`, readonly `surgicalFns?: readonly string[]`, readonly `ambiguousModule?: string` | `runners.ts:L878-L888` |
| interface | `CargoCompiledArtifact` | readonly `executable: string`, readonly `targetName: string`, readonly `targetKinds: readonly string[]`, readonly `srcPath?: string` | `runners.ts:L937-L942` |
| interface | `FoundryDurationObj` | `secs?: number`, `nanos?: number` — *Intent: --------------------------------------------------------------------------- 4. Foundry Runner (`forge test --json`) ---------------------------------------------------------------------------* | `runners.ts:L1523-L1526` |
| interface | `FoundryTestCaseJson` | `status?: string`, `reason?: string \| null`, `duration?: FoundryDurationObj \| string \| number`, `decoded_logs?: string[]` | `runners.ts:L1528-L1533` |
| interface | `FoundryContractResultJson` | `duration?: FoundryDurationObj \| string \| number`, `test_results?: Record<string, FoundryTestCaseJson>` | `runners.ts:L1535-L1538` |

## Behaviors

### `toPosix` (function)

- **Inputs:** `rel: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `rel.split(path.sep).join("/")`.

<details>
<summary>Details & Provenance (`runners.ts:L71-L73`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/runners.ts:71-73` (offsets `2913..2994`, hash `a96cb0fe7771`)

</details>

### `isExecutableFile` (function)

- **Inputs:** `candidate: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
   2. Returns result of: Calls `fs.statSync(candidate).isFile()`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`runners.ts:L75-L82`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/runners.ts:75-82` (offsets `2996..3188`, hash `26660781e2de`)

</details>

### `assertPathWithinRoot` (exported function)

- **Inputs:** `root: string`, `relFile: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `!relFile || relFile.includes("\0") || path.isAbsolute(relFile)`:
   1. **Throws** `new Error(`QA test path must be relative to project root: ${relFile}`)`.
2. Stores as `canonicalRoot`: Calls `fs.realpathSync(path.resolve(root))`.
3. Stores as `abs`: Calls `path.resolve(canonicalRoot, relFile)`.
4. Stores as `rel`: Calls `path.relative(canonicalRoot, abs)`.
5. **If** `!rel || rel.startsWith("..") || path.isAbsolute(rel)`:
   1. **Throws** `new Error(`QA test path escapes project root: ${relFile}`)`.
6. **If** `fs.existsSync(abs)`:
   1. Stores as `realAbs`: Calls `fs.realpathSync(abs)`.
   2. Stores as `realRel`: Calls `path.relative(canonicalRoot, realAbs)`.
   3. **If** `!realRel || realRel.startsWith("..") || path.isAbsolute(realRel)`:
      1. **Throws** `new Error(`QA test path escapes project root via symlink: ${relFile}`)`.
   4. Returns `realAbs`.
7. Returns `abs`.

<details>
<summary>Details & Provenance (`runners.ts:L84-L103`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/runners.ts:84-103` (offsets `3190..4058`, hash `77019b5c6eee`)

</details>

### `resolveSafeGradlewPath` (exported function)

- **Inputs:** `root: string`, `ownerDir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `canonicalRoot`: Calls `fs.realpathSync(path.resolve(root))`.
2. Stores as `canonicalOwner`: Calls `fs.realpathSync(path.resolve(ownerDir))`.
3. Stores as `ownerRel`: Calls `path.relative(canonicalRoot, canonicalOwner)`.
4. **If** `ownerRel.startsWith("..") || path.isAbsolute(ownerRel)`:
   1. **Throws** `new Error(`Gradle owner directory escapes project root: ${ownerDir}`)`.
5. Stores as `gradlew`: Calls `path.join(canonicalOwner, process.platform === "win32" ? "gradlew.bat" : "gradlew")`.
6. Stores as `lstat`: Calls `fs.lstatSync(gradlew, { throwIfNoEntry: false })`.
7. **If** `!lstat`:
   1. Returns `undefined`.
8. Sets `realGradlew` to `undefined`.
9. **Runs protected scope** with failure handling:
   1. Mutates state: realGradlew = fs.realpathSync(gradlew).
   **On failure** (`any exception`):
      1. **Throws** `new Error(`Gradle wrapper is a broken symlink: ${gradlew}`)`.
10. Stores as `relToOwner`: Calls `path.relative(canonicalOwner, realGradlew)`.
11. Stores as `relToRoot`: Calls `path.relative(canonicalRoot, realGradlew)`.
12. **If** `!relToOwner || relToOwner.startsWith("..") || path.isAbsolute(relToOwner) || !r…`:
   1. **Throws** `new Error(`Gradle wrapper escapes repository containment: ${gradlew}`)`.
13. **If** `!isExecutableFile(realGradlew)`:
   1. **Throws** `new Error(`Gradle wrapper is not executable: ${gradlew}`)`.
14. Returns `realGradlew`.

<details>
<summary>Details & Provenance (`runners.ts:L105-L141`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:105-141` (offsets `4060..5400`, hash `0fcb7dd082e9`)

</details>

### `detectMissingPrebuildRemediation` (exported function)

- **Inputs:** `messages: readonly string[]`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Loops (for-of)** over `const msg of messages`:
   1. **If** `MISSING_PREBUILD_ERROR_RE.test(msg)`:
      1. **If** `/ModuleNotFoundError:\s*No module named ['"]gen/i.test(msg)`:
         1. Returns `"Remediation: generated Python modules in gen/ appear missing. Run `vibestack gen` (or `p…`.
      2. **If** `/can't find crate for `[A-Za-z0-9_]*gen`|unresolved import `[A-Za-z0-9_]*gen/i.…`:
         1. Returns `"Remediation: generated Rust crate in gen/ appears missing or unbuilt. Run `vibestack gen…`.
      3. Returns `"Remediation: generated or built artifacts appear missing (e.g. gen/, generated/, dist/).…`.
2. Returns `undefined`.

<details>
<summary>Details & Provenance (`runners.ts:L143-L156`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:143-156` (offsets `5402..6280`, hash `32822d4585c3`)

</details>

### `DEFAULT_QA_TIMEOUT_MS` (exported value)

- **Contract (declared/inferred):** Returns `300000`

**Execution sequence:**
1. Sets `DEFAULT_QA_TIMEOUT_MS` to `300_000`.

<details>
<summary>Details & Provenance (`runners.ts:L159`, status: explained)</summary>

- Raw return type: `300000`
- Source span: `packages/vibestack/src/qa/runners.ts:159-159` (offsets `6325..6370`, hash `2fdfdb96ef48`)

</details>

### `qaSpawnLimits` (function)

- **Contract (declared/inferred):** Returns `{ readonly timeoutMs: number; readonly maxOutputChars: number; }`

**Execution sequence:**
1. Stores as `configuredTimeout`: Calls `Number(process.env.VIBESTACK_QA_TIMEOUT_MS)`.
2. Sets `timeoutMs` to `Number.isInteger(configuredTimeout) && configuredTimeout > 0 && configuredTimeout <…`.
3. Returns `{ timeoutMs, maxOutputChars: MAX_VITEST_OUTPUT_CHARS }`.

<details>
<summary>Details & Provenance (`runners.ts:L161-L166`, status: explained)</summary>

- Raw return type: `{ readonly timeoutMs: number; readonly maxOutputChars: number; }`
- Source span: `packages/vibestack/src/qa/runners.ts:161-166` (offsets `6372..6771`, hash `758d1f969778`)

</details>

### `spawnSafe` (function)

- **Inputs:** `bin: string`, `args: readonly string[]`, `cwd: string`, `extraEnv?: Readonly<Record<string, string>>`, `limits?: { readonly timeoutMs: number; readonly maxOutpu…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<SpawnResult>`

**Execution sequence:**
1. Returns `new Promise<SpawnResult>((resolve, reject) => { const env = { ...process.env, NO_COLOR: "…`.

<details>
<summary>Details & Provenance (`runners.ts:L175-L210`, status: explained)</summary>

- Raw return type: `Promise<SpawnResult>`
- Source span: `packages/vibestack/src/qa/runners.ts:175-210` (offsets `6913..8257`, hash `6111226798ec`)

</details>

### `ownerRelativePath` (function)

- **Inputs:** `relFile: string`, `ownerRelPrefix: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `norm`: Calls `relFile.replaceAll("\\", "/")`.
2. Returns `ownerRelPrefix && norm.startsWith(ownerRelPrefix) ? norm.slice(ownerRelPrefix.length) : n…`.

<details>
<summary>Details & Provenance (`runners.ts:L212-L215`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/runners.ts:212-215` (offsets `8259..8487`, hash `845eb426afef`)

</details>

### `findToolchainBin` (function)

- **Inputs:** `name: string`, `extraDirs: readonly string[]`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `fromPath`: Calls `onPath(name)`.
2. **If** `fromPath`:
   1. Returns `fromPath`.
3. Sets `exeName` to `process.platform === "win32" && !name.endsWith(".exe") ? `${name}.exe` : name`.
4. **Loops (for-of)** over `const dir of extraDirs`:
   1. Stores as `candidate`: Calls `path.join(dir, exeName)`.
   2. **If** `isExecutableFile(candidate)`:
      1. Returns `candidate`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`runners.ts:L217-L226`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:217-226` (offsets `8489..8904`, hash `8d3f787f0230`)

</details>

### `envWithPrependedPath` (function)

- **Inputs:** `binPath: string`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Stores as `dir`: Calls `path.dirname(binPath)`.
2. Sets `current` to `process.env.PATH ?? ""`.
3. **If** `current.split(path.delimiter).includes(dir)`:
   1. Returns `{}`.
4. Returns `{ PATH: current ? `${dir}${path.delimiter}${current}` : dir }`.

<details>
<summary>Details & Provenance (`runners.ts:L228-L233`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/qa/runners.ts:228-233` (offsets `8906..9193`, hash `4fa331b26d28`)

</details>

### `buildPytestPythonPath` (exported function)

- **Inputs:** `ownerDir: string`, `existing: any`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `parts` to `[ownerDir]`.
2. Stores as `srcDir`: Calls `path.join(ownerDir, "src")`.
3. **If** `fs.existsSync(srcDir)`:
   1. Calls `parts.push(srcDir)`.
4. **If** `existing`:
   1. Calls `parts.push(existing)`.
5. Returns result of: Calls `parts.join(path.delimiter)`.

<details>
<summary>Details & Provenance (`runners.ts:L235-L241`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/runners.ts:235-241` (offsets `9195..9494`, hash `d8b008ede6f1`)

</details>

### `buildSwiftTestFilter` (exported function)

- **Inputs:** `filters: readonly string[]`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `filters.length === 0`:
   1. Returns `undefined`.
2. **If** `filters.length === 1`:
   1. Returns `filters[0]`.
3. Returns ``(?:^|[./])(${filters.map((f) => f.replaceAll(".", "[./]")).join("|")})$``.

<details>
<summary>Details & Provenance (`runners.ts:L243-L247`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:243-247` (offsets `9496..9762`, hash `62ca9c7a3c89`)

</details>

### `matchAssertionToTestName` (exported function)

- **Inputs:** `assertion: QaAssertionResult`, `testName: string`, `file?: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `file && /\.(?:kt|java)$/.test(file)`:
   1. Returns `assertion.fullName.split(/[([]/, 1)[0] === testName`.
2. **If** `assertion.pytestName !== undefined`:
   1. Returns `assertion.pytestName === testName`.
3. **If** `file?.endsWith(".rs")`:
   1. Returns `assertion.fullName === testName || (assertion.fullName.startsWith(testName + "::") && /^(…`.
4. **If** `assertion.fullName === testName || assertion.title === testName`:
   1. Returns `true`.
5. Sets `baseTitle` to `assertion.title.replace(/\(.*\)$/, "").split("[", 1)[0]`.
6. **If** `baseTitle === testName`:
   1. Returns `true`.
7. **If** `assertion.fullName.endsWith(`::${testName}`) || assertion.fullName.endsWith(`.$…`:
   1. Returns `true`.
8. Sets `baseFull` to `assertion.fullName.replace(/\(.*\)$/, "").split("[", 1)[0]`.
9. Returns `baseFull === testName || baseFull.endsWith(`::${testName}`) || baseFull.endsWith(`.${test…`.

<details>
<summary>Details & Provenance (`runners.ts:L249-L264`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/runners.ts:249-264` (offsets `9764..10882`, hash `f4f01bfe8530`)

</details>

### `readExistingLines` (function)

- **Inputs:** `absFile: string`
- **Contract (declared/inferred):** Returns `{ text: string; lines: string[]; } | undefined`

**Execution sequence:**
1. **If** `!fs.existsSync(absFile)`:
   1. Returns `undefined`.
2. **Runs protected scope** with failure handling:
   1. Stores as `text`: Calls `fs.readFileSync(absFile, "utf8")`.
   2. Returns `{ text, lines: text.split(/\r?\n/) }`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`runners.ts:L272-L280`, status: explained)</summary>

- Raw return type: `{ text: string; lines: string[]; } | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:272-280` (offsets `10999..11288`, hash `71c61599f807`)

</details>

### `parsePolyglotTestSpans` (function)

- **Inputs:** `lines: readonly string[]`, `runnerId: QaRunnerId`
- **Contract (declared/inferred):** Returns `{ spans: PolyglotTestSpan[]; isSkippable: (t: string) => boolean; }`

**Execution sequence:**
1. Sets `spans` to `[]`.
2. **If** `runnerId === "foundry"`:
   1. **Loops (for)** over `let i = 0; i < lines.length; i += 1`:
      1. Stores as `m`: Calls `/^\s*function\s+((?:test|invariant)[A-Za-z0-9_]*)\s*\(/.exec(lines[i]!)`.
      2. **If** `m`:
         1. Calls `spans.push({ name: m[1]!, startLine: i + 1, endLine: findCodeBraceBlockEnd(lines, i, ".…`.
   2. **Implements service methods:**
      **Method** `isSkippable(t)`:
         1. Returns `!t || t.startsWith("//") || t.startsWith("/*") || t.startsWith("*")`.
3. **If** `runnerId === "swift"`:
   1. Sets `currentClass` to `""`.
   2. **Loops (for)** over `let i = 0; i < lines.length; i += 1`:
      1. Stores as `clsMatch`: Calls `/^\s*(?:public\s+|internal\s+|final\s+)*class\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(lines[…`.
      2. **If** `clsMatch`:
         1. Mutates state: currentClass = clsMatch[1]!.
      3. Stores as `fnMatch`: Calls `/^\s*(?:override\s+)?func\s+(test[A-Za-z0-9_]*)\s*\(/.exec(lines[i]!)`.
      4. **If** `fnMatch`:
         1. Calls `spans.push({ name: currentClass ? `${currentClass}.${fnMatch[1]!}` : fnMatch[1]!, start…`.
   3. Returns `{ spans, isSkippable: isCStyleAnnotationSkippable }`.
4. **Implements service methods:**
   **Method** `isSkippable()`:
      1. Returns `false`.

<details>
<summary>Details & Provenance (`runners.ts:L282-L308`, status: explained)</summary>

- Raw return type: `{ spans: PolyglotTestSpan[]; isSkippable: (t: string) => boolean; }`
- Source span: `packages/vibestack/src/qa/runners.ts:282-308` (offsets `11290..12595`, hash `d921d1527950`)

</details>

### `resolvePolyglotStoryTests` (exported function)

- **Author intent (jsdoc):** Map each selected story in a shared polyglot test file (`.rs`, `.py`, `.t.sol`, `.swift`, `.kt`) to the specific test functions citing that story or its rules for per-story pass/fail attribution.
- **Inputs:** `absFile: string`, `runnerId: QaRunnerId`, `selectedStories: readonly QaStory[]`, `specDir: string`
- **Contract (declared/inferred):** Returns `Map<string, string[]> | undefined`

**Execution sequence:**
1. **If** `runnerId === "vitest" || selectedStories.length === 0`:
   1. Returns `undefined`.
2. Stores as `loaded`: Calls `readExistingLines(absFile)`.
3. **If** `!loaded`:
   1. Returns `undefined`.
4. Sets `{ text, lines }` to `loaded`.
5. Stores as `linesByStory`: Calls `storyCitationLines(absFile, text, selectedStories, specDir)`.
6. **If** `!linesByStory`:
   1. Returns `undefined`.
7. Sets `result` to `new Map<string, string[]>()`.
8. **If** `runnerId === "cargo" || runnerId === "pytest" || runnerId === "gradle"`:
   1. Stores as `tests`: Calls `polyglotTestNames(absFile, specDir)`.
   2. Sets `prefix` to `runnerId === "cargo" ? rustTestModule(absFile)?.prefix ?? "" : ""`.
   3. **Loops (for-of)** over `const [storyId, citeLines] of linesByStory`:
      1. Sets `names` to `new Set(citeLines.flatMap((line) => tests.get(line) ?? []))`.
      2. **If** `names.size`:
         1. Mutates state: Stores `storyId` → `[...names].map((name) => prefix + name).sort()` in `result`.
   4. Returns `result.size ? result : undefined`.
9. Stores as `{ spans, isSkippable }`: Calls `parsePolyglotTestSpans(lines, runnerId)`.
10. **If** `spans.length === 0`:
   1. Returns `undefined`.
11. Sets `spanByStart` to `new Map<number, PolyglotTestSpan>(spans.map((s) => [s.startLine, s]))`.
12. **Loops (for-of)** over `const [storyId, citeLines] of linesByStory`:
   1. Sets `names` to `new Set<string>()`.
   2. **Loops (for-of)** over `const citeLine of citeLines`:
      1. Stores as `matched`: Calls `spanByStart.get(citeLine)`.
      2. **If** `!matched`:
         1. **Loops (for)** over `let ln = citeLine + 1; ln <= lines.length; ln += 1`:
            1. Stores as `candidate`: Calls `spanByStart.get(ln)`.
            2. **If** `candidate`:
               1. Mutates state: matched = candidate.
               2. **[Opaque expression]** `break;` (`runners.ts:L347`).
            3. **If** `!isSkippable(lines[ln - 1]!.trim())`:
               1. **[Opaque expression]** `break;` (`runners.ts:L348`).
      3. **If** `!matched`:
         1. Mutates state: matched = spans.find((s) => s.startLine <= citeLine && citeLine <= s.….
      4. **If** `matched`:
         1. Calls `names.add(matched.name)`.
   3. **If** `names.size > 0`:
      1. Mutates state: Stores `storyId` → `[...names].sort()` in `result`.
13. Returns `result.size > 0 ? result : undefined`.

<details>
<summary>Details & Provenance (`runners.ts:L314-L360`, status: explained)</summary>

- Raw return type: `Map<string, string[]> | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:314-360` (offsets `12807..14798`, hash `6d94fa683f0d`)

</details>

### `assertionFailure` (exported function)

- **Inputs:** `fullName: string`, `failures: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `detail`: Calls `failures.join("\n").trim()`.
2. Returns `detail ? `${detail} (${fullName})` : fullName`.

<details>
<summary>Details & Provenance (`runners.ts:L362-L365`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/runners.ts:362-365` (offsets `14800..14992`, hash `fe8aab475432`)

</details>

### `summarizeAssertions` (function)

- **Inputs:** `assertions: readonly QaAssertionResult[]`, `fallbackPassed: boolean`, `fallbackDurationMs: number`, `fallbackMessage?: string`
- **Contract (declared/inferred):** Returns `QaFileOutcome`

**Execution sequence:**
1. **If** `assertions.length === 0`:
   1. Returns `{ passed: fallbackPassed, durationMs: fallbackDurationMs, messages: fallbackPassed ? [] :…`.
2. Sets `messages` to `[]`.
3. Sets `testResults` to `new Map<string, "pass" | "fail">()`.
4. Sets `hasFailed` to `false`.
5. Sets `durationMs` to `0`.
6. **Loops (for-of)** over `const a of assertions`:
   1. Mutates state: durationMs += a.durationMs.
   2. **If** `a.status === "passed" || a.status === "failed"`:
      1. Sets `status` to `a.status === "passed" ? "pass" : "fail"`.
      2. Mutates state: Stores `a.fullName` → `status` in `testResults`.
      3. Mutates state: Stores `a.title` → `status` in `testResults`.
   3. **If** `a.status === "failed"`:
      1. Mutates state: hasFailed = true.
      2. Calls `messages.push(assertionFailure(a.fullName, a.failureMessages))`.
7. Sets `allSkipped` to `assertions.length > 0 && assertions.every((a) => a.status === "skipped")`.
8. **If** `allSkipped`:
   1. Calls `messages.push(`all ${assertions.length} test(s) were skipped or not executed`)`.
9. Sets `passed` to `!hasFailed && !allSkipped && fallbackPassed`.
10. **If** `!passed && messages.length === 0 && fallbackMessage`:
   1. Calls `messages.push(fallbackMessage)`.
11. Returns `{ passed, durationMs: durationMs || fallbackDurationMs, messages, assertions, ...(testRes…`.

<details>
<summary>Details & Provenance (`runners.ts:L367-L410`, status: explained)</summary>

- Raw return type: `QaFileOutcome`
- Source span: `packages/vibestack/src/qa/runners.ts:367-410` (offsets `14994..16464`, hash `22d5bb4fd1a8`)

</details>

### `storyCitationLines` (function)

- **Inputs:** `absFile: string`, `text: string`, `selectedStories: readonly QaStory[]`, `specDir: string`
- **Contract (declared/inferred):** Returns `Map<string, number[]> | undefined`

**Execution sequence:**
1. **If** `selectedStories.length === 0`:
   1. Returns `undefined`.
2. Stores as `rows`: Calls `fileCitations(absFile, text, specDir)`.
3. **If** `rows.length === 0`:
   1. Returns `undefined`.
4. Sets `targetToStoryIds` to `new Map<string, string[]>()`.
5. Sets `add` to `(key: string, storyId: string) => { const list = targetToStoryIds.get(key); if (lis…`.
6. **Loops (for-of)** over `const story of selectedStories`:
   1. **Loops (for-of)** over `const title of story.citationHeadings`:
      1. Calls `add(`${story.spec}\0${title}`, story.id)`.
7. Sets `linesByStory` to `new Map<string, number[]>()`.
8. **Loops (for-of)** over `const story of selectedStories`:
   1. Mutates state: Stores `story.id` → `[]` in `linesByStory`.
9. **Loops (for-of)** over `const row of rows`:
   1. Stores as `matched`: Calls `targetToStoryIds.get(citationKey(row))`.
   2. **If** `!matched?.length`:
      1. **[Opaque expression]** `continue;` (`runners.ts:L436`).
   3. Stores as `colon`: Calls `row.at.lastIndexOf(":")`.
   4. Sets `lineNum` to `colon > 0 ? Number.parseInt(row.at.slice(colon + 1), 10) : NaN`.
   5. **If** `!Number.isFinite(lineNum)`:
      1. Returns `undefined`.
   6. **Loops (for-of)** over `const storyId of matched`:
      1. Calls `linesByStory.get(storyId)!.push(lineNum)`.
10. Returns `linesByStory`.

<details>
<summary>Details & Provenance (`runners.ts:L412-L443`, status: explained)</summary>

- Raw return type: `Map<string, number[]> | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:412-443` (offsets `16466..17683`, hash `843550506331`)

</details>

### `extractCitedTestNames` (function)

- **Inputs:** `absFile: string`, `selectedStories: readonly QaStory[]`, `specDir: string`, `options: { readonly allTests: (lines: readonly string[])…`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. **If** `selectedStories.length === 0`:
   1. Returns `undefined`.
2. Stores as `loaded`: Calls `readExistingLines(absFile)`.
3. **If** `!loaded`:
   1. Returns `undefined`.
4. Sets `{ text, lines }` to `loaded`.
5. Stores as `testAtLine`: Calls `options.allTests(lines)`.
6. **If** `testAtLine.size < 2`:
   1. Returns `undefined`.
7. Stores as `linesByStory`: Calls `storyCitationLines(absFile, text, selectedStories, specDir)`.
8. **If** `!linesByStory`:
   1. Returns `undefined`.
9. Sets `selectedNames` to `new Set<string>()`.
10. **Loops (for-of)** over `const citeLines of linesByStory.values()`:
   1. **If** `citeLines.length === 0`:
      1. Returns `undefined`.
   2. Sets `mappedForStory` to `false`.
   3. **Loops (for-of)** over `const citeLine of citeLines`:
      1. Stores as `foundName`: Calls `testAtLine.get(citeLine)`.
      2. **If** `!foundName`:
         1. **Loops (for)** over `let ln = citeLine + 1; ln <= lines.length; ln++`:
            1. Stores as `candidate`: Calls `testAtLine.get(ln)`.
            2. **If** `candidate`:
               1. Mutates state: foundName = candidate.
               2. **[Opaque expression]** `break;` (`runners.ts:L476`).
            3. **If** `!options.isSkippableBetween(lines[ln - 1]!.trim(), ln)`:
               1. **[Opaque expression]** `break;` (`runners.ts:L478`).
      3. **If** `!foundName || !options.validateName(foundName)`:
         1. Returns `undefined`.
      4. Calls `selectedNames.add(foundName)`.
      5. Mutates state: mappedForStory = true.
   4. **If** `!mappedForStory`:
      1. Returns `undefined`.
11. **If** `selectedNames.size === 0 || selectedNames.size >= testAtLine.size`:
   1. Returns `undefined`.
12. Returns result of: Calls `[...selectedNames].sort()`.

<details>
<summary>Details & Provenance (`runners.ts:L445-L490`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:445-490` (offsets `17685..19339`, hash `1a4dd8ff461f`)

</details>

### `missingToolOutcome` (function)

- **Inputs:** `runnerId: QaRunnerId`, `stderr: string`, `remediation: string`
- **Contract (declared/inferred):** Returns `QaBatchOutcome`

**Execution sequence:**
1. Returns `{ runnerId, exitCode: 127, stdout: "", stderr, durationMs: 0, fileResults: new Map(), rem…`.

<details>
<summary>Details & Provenance (`runners.ts:L492-L494`, status: explained)</summary>

- Raw return type: `QaBatchOutcome`
- Source span: `packages/vibestack/src/qa/runners.ts:492-494` (offsets `19341..19557`, hash `ba29ce612a0e`)

</details>

### `recordSpawn` (function)

- **Inputs:** `acc: SpawnAccumulator`, `res: SpawnResult`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `res.timedOut`:
   1. Mutates state: acc.anyTimedOut = true.
2. **If** `res.exitCode !== 0`:
   1. Mutates state: acc.overallExit = res.exitCode.
3. **If** `res.stdout`:
   1. Calls `acc.stdout.push(res.stdout)`.
4. **If** `res.stderr`:
   1. Calls `acc.stderr.push(res.stderr)`.

<details>
<summary>Details & Provenance (`runners.ts:L503-L508`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/qa/runners.ts:503-508` (offsets `19696..19963`, hash `82003ad3452a`)

</details>

### `finalizeAccBatchOutcome` (function)

- **Inputs:** `runnerId: QaRunnerId`, `acc: SpawnAccumulator`, `timeoutMs: number`, `started: number`, `fileResults: Map<string, QaFileOutcome>`
- **Contract (declared/inferred):** Returns `QaBatchOutcome`

**Execution sequence:**
1. Stores as `stdout`: Calls `acc.stdout.join("\n")`.
2. Stores as `stderr`: Calls `acc.stderr.join("\n")`.
3. Stores as `remediation`: Calls `detectMissingPrebuildRemediation([stderr, stdout])`.
4. Returns `{ runnerId, exitCode: acc.overallExit, timedOut: acc.anyTimedOut, timeoutMs, stdout, stde…`.

<details>
<summary>Details & Provenance (`runners.ts:L510-L531`, status: explained)</summary>

- Raw return type: `QaBatchOutcome`
- Source span: `packages/vibestack/src/qa/runners.ts:510-531` (offsets `19965..20556`, hash `a899f8646cb7`)

</details>

### `recordFoundryFileResult` (function)

- **Inputs:** `parsed: ReadonlyMap<string, QaFileOutcome>`, `relFile: string`, `localRel: string`, `res: SpawnResult`, `durationMs: number`, `timeoutMs: number`, `fileResults: Map<string, QaFileOutcome>`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `matched` to `parsed.get(localRel) ?? parsed.get(relFile) ?? [...parsed.entries()].find(([k]) => …`.
2. **If** `matched && !res.timedOut`:
   1. Mutates state: Stores `relFile` → `matched` in `fileResults`.
   2. Returns `void`.
3. Sets `fallbackMsg` to `res.timedOut ? `forge test timed out after ${timeoutMs}ms` : `${res.stderr}\n${res.…`.
4. Mutates state: Stores `relFile` → `summarizeAssertions([], res.exitCode === 0 && !…` in `fileResults`.

<details>
<summary>Details & Provenance (`runners.ts:L533-L551`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/qa/runners.ts:533-551` (offsets `20558..21276`, hash `25075fe14cf2`)

</details>

### `runClassJunitRunner` (function)

- **Inputs:** `runnerId: QaRunnerId`, `bin: string`, `args: readonly string[]`, `req: QaBatchRequest`, `started: number`, `readXmlReports: () => readonly string[]`, `exactClasses?: ReadonlyMap<string, string>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<QaBatchOutcome>`

**Execution sequence:**
1. Stores as `limits`: Calls `qaSpawnLimits()`.
2. Stores as `res`: Awaits `spawnSafe(bin, args, req.ownerDir, undefined, limits)`.
3. Stores as `durationMs`: Calls `Math.round(performance.now() - started)`.
4. Sets `assertionsByFile` to `new Map<string, QaAssertionResult[]>(req.testFiles.map((f) => [f, []]))`.
5. Sets `classToFile` to `exactClasses ?? buildClassToFileMap(req.root, req.testFiles)`.
6. **Loops (for-of)** over `const xml of readXmlReports()`:
   1. Calls `appendJunitClassAssertions(xml, req.testFiles, assertionsByFile, classToFile, !!exactCl…`.
7. Returns result of: Calls `finalizeClassJunitBatch(runnerId, req.testFiles, assertionsByFile, res, durationMs, lim…`.

<details>
<summary>Details & Provenance (`runners.ts:L553-L571`, status: explained)</summary>

- Raw return type: `Promise<QaBatchOutcome>`
- Source span: `packages/vibestack/src/qa/runners.ts:553-571` (offsets `21278..22151`, hash `599e5d89d47b`)

</details>

### `finalizeClassJunitBatch` (function)

- **Inputs:** `runnerId: QaRunnerId`, `testFiles: readonly string[]`, `assertionsByFile: ReadonlyMap<string, QaAssertionResult[]>`, `res: SpawnResult`, `durationMs: number`, `timeoutMs: number`
- **Contract (declared/inferred):** Returns `QaBatchOutcome`

**Execution sequence:**
1. Sets `fileResults` to `new Map<string, QaFileOutcome>()`.
2. Sets `fallbackMsg` to `res.timedOut ? `${runnerId} batch timed out` : `${res.stderr}\n${res.stdout}`.trim(…`.
3. Sets `failedCase` to `runnerId === "gradle" && res.exitCode === 1 && [...assertionsByFile.values()].some(…`.
4. **Loops (for-of)** over `const f of testFiles`:
   1. Sets `list` to `assertionsByFile.get(f) ?? []`.
   2. **If** `list.length > 0 || res.exitCode !== 0 || res.timedOut`:
      1. Mutates state: Stores `f` → `summarizeAssertions(list, !res.timedOut && (res…` in `fileResults`.
5. Stores as `remediation`: Calls `detectMissingPrebuildRemediation([res.stderr, res.stdout])`.
6. Returns `{ runnerId, exitCode: res.exitCode, timedOut: res.timedOut, timeoutMs, stdout: res.stdout…`.

<details>
<summary>Details & Provenance (`runners.ts:L573-L605`, status: explained)</summary>

- Raw return type: `QaBatchOutcome`
- Source span: `packages/vibestack/src/qa/runners.ts:573-605` (offsets `22153..23359`, hash `e59c63630466`)

</details>

### `buildClassToFileMap` (function)

- **Inputs:** `root: string`, `testFiles: readonly string[]`
- **Contract (declared/inferred):** Returns `Map<string, string>`

**Execution sequence:**
1. Sets `map` to `new Map<string, string>()`.
2. **Loops (for-of)** over `const relFile of testFiles`:
   1. Stores as `loaded`: Calls `readExistingLines(path.join(root, relFile))`.
   2. **If** `!loaded`:
      1. **[Opaque expression]** `continue;` (`runners.ts:L611`).
   3. **Loops (for-of)** over `const line of loaded.lines`:
      1. Stores as `m`: Calls `/^\s*(?:public\s+|internal\s+|private\s+|open\s+|final\s+)*(?:class|struct)\s+([A-Za-z_…`.
      2. **If** `m && !map.has(m[1]!)`:
         1. Mutates state: Stores `m[1]!` → `relFile` in `map`.
3. Returns `map`.

<details>
<summary>Details & Provenance (`runners.ts:L607-L618`, status: explained)</summary>

- Raw return type: `Map<string, string>`
- Source span: `packages/vibestack/src/qa/runners.ts:607-618` (offsets `23361..23881`, hash `20af0d8da291`)

</details>

### `appendJunitClassAssertions` (function)

- **Inputs:** `xml: string`, `testFiles: readonly string[]`, `assertionsByFile: Map<string, QaAssertionResult[]>`, `classToFile: ReadonlyMap<string, string>`, `exact: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const tc of parseJunitXml(xml)`:
   1. Sets `mapped` to `exact ? classToFile.get(tc.classname) : mapClassTestToRelFile(tc.classname, testFil…`.
   2. **If** `!mapped`:
      1. **[Opaque expression]** `continue;` (`runners.ts:L629`).
   3. Calls `assertionsByFile.get(mapped)!.push({ fullName: tc.classname ? `${tc.classname}.${tc.nam…`.

<details>
<summary>Details & Provenance (`runners.ts:L620-L638`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/qa/runners.ts:620-638` (offsets `23883..24529`, hash `d89ab54f7303`)

</details>

### `extractLineRegexTestNames` (function)

- **Inputs:** `absFile: string`, `stories: readonly QaStory[]`, `specDir: string`, `pattern: RegExp`, `isSkippableBetween: (trimmed: string) => boolean`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. Returns result of: Calls `extractCitedTestNames(absFile, stories, specDir, { allTests: (lines) => { const map = n…`.

<details>
<summary>Details & Provenance (`runners.ts:L640-L659`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:640-659` (offsets `24531..25105`, hash `419ca9cf5910`)

</details>

### `vitestRunner` (exported value)

- **Contract (declared/inferred):** Returns `QaRunner`

**Execution sequence:**
1. Sets `vitestRunner` to `{ id: "vitest", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if …`.

<details>
<summary>Details & Provenance (`runners.ts:L686-L804`, status: explained)</summary>

- Raw return type: `QaRunner`
- Source span: `packages/vibestack/src/qa/runners.ts:686-804` (offsets `25747..31225`, hash `babf45ec0ca8`)

</details>

### `parseCargoNextestJson` (exported function)

- **Author intent (jsdoc):** Parse `cargo nextest run --message-format libtest-json-plus` NDJSON stdout into QA assertions.
- **Inputs:** `stdout: string`
- **Contract (declared/inferred):** Returns `QaAssertionResult[]`

**Execution sequence:**
1. Returns result of: Calls `parseCargoNextestJsonWithTargets(stdout).map(({ assertion }) => assertion)`.

<details>
<summary>Details & Provenance (`runners.ts:L811-L813`, status: explained)</summary>

- Raw return type: `QaAssertionResult[]`
- Source span: `packages/vibestack/src/qa/runners.ts:811-813` (offsets `31570..31733`, hash `242aa707e8b0`)

</details>

### `extractNextestBinaryTarget` (function)

- **Inputs:** `rawName: string`
- **Contract (declared/inferred):** Returns `{ readonly binaryTarget?: string; readonly testName: string; }`

**Execution sequence:**
1. Stores as `dollar`: Calls `rawName.indexOf("$")`.
2. **If** `dollar <= 0`:
   1. Returns `{ testName: rawName }`.
3. Stores as `binaryId`: Calls `rawName.slice(0, dollar)`.
4. Sets `testName` to `rawName.slice(dollar + 1) || rawName`.
5. Stores as `sep`: Calls `binaryId.lastIndexOf("::")`.
6. Returns `{ binaryTarget: sep >= 0 ? binaryId.slice(sep + 2) : "lib", testName, }`.

<details>
<summary>Details & Provenance (`runners.ts:L820-L830`, status: explained)</summary>

- Raw return type: `{ readonly binaryTarget?: string; readonly testName: string; }`
- Source span: `packages/vibestack/src/qa/runners.ts:820-830` (offsets `31844..32287`, hash `5d97662a90ab`)

</details>

### `parseJsonLines` (function)

- **Inputs:** `stdout: string`
- **Contract (declared/inferred):** Returns `Record<string, unknown>[]`

**Execution sequence:**
1. Sets `records` to `[]`.
2. **Loops (for-of)** over `const rawLine of stdout.split(/\r?\n/)`:
   1. Stores as `line`: Calls `rawLine.trim()`.
   2. **If** `!line.startsWith("{")`:
      1. **[Opaque expression]** `continue;` (`runners.ts:L836`).
   3. **Runs protected scope** with failure handling:
      1. Calls `records.push(JSON.parse(line) as Record<string, unknown>)`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`runners.ts:L840`).
3. Returns `records`.

<details>
<summary>Details & Provenance (`runners.ts:L832-L844`, status: explained)</summary>

- Raw return type: `Record<string, unknown>[]`
- Source span: `packages/vibestack/src/qa/runners.ts:832-844` (offsets `32289..32664`, hash `47400ace6555`)

</details>

### `parseCargoNextestJsonWithTargets` (function)

- **Inputs:** `stdout: string`
- **Contract (declared/inferred):** Returns `NextestParsedEvent[]`

**Execution sequence:**
1. Sets `events` to `[]`.
2. **Loops (for-of)** over `const evt of parseJsonLines(stdout)`:
   1. **If** `evt.type !== "test"`:
      1. **[Opaque expression]** `continue;` (`runners.ts:L849`).
   2. Sets `eventKind` to `evt.event`.
   3. **If** `eventKind !== "ok" && eventKind !== "failed" && eventKind !== "ignored"`:
      1. **[Opaque expression]** `continue;` (`runners.ts:L851`).
   4. Sets `rawName` to `typeof evt.name === "string" ? evt.name : "test"`.
   5. Stores as `{ binaryTarget, testName }`: Calls `extractNextestBinaryTarget(rawName)`.
   6. Sets `fullName` to `testName`.
   7. Sets `title` to `fullName.split("::").at(-1) ?? fullName`.
   8. Sets `status` to `eventKind === "ok" ? "passed" : eventKind === "ignored" ? "skipped" : "failed"`.
   9. Sets `execTime` to `typeof evt.exec_time === "number" && Number.isFinite(evt.exec_time) ? evt.exec_time…`.
   10. Stores as `durationMs`: Calls `Math.max(0, Math.round(execTime * 1000))`.
   11. Sets `failureMessages` to `[]`.
   12. **If** `status === "failed"`:
      1. Stores as `out`: Calls `[ typeof evt.stdout === "string" ? evt.stdout.trim() : "", typeof evt.stderr === "strin…`.
      2. Calls `failureMessages.push(out || `${fullName} failed`)`.
   13. Calls `events.push({ binaryTarget, assertion: { fullName, title, status, durationMs, failureMe…`.
3. Returns `events`.

<details>
<summary>Details & Provenance (`runners.ts:L846-L871`, status: explained)</summary>

- Raw return type: `NextestParsedEvent[]`
- Source span: `packages/vibestack/src/qa/runners.ts:846-871` (offsets `32666..33997`, hash `5feb81b90682`)

</details>

### `readCargoManifestPackageName` (exported function)

- **Author intent (jsdoc):** Read raw `[package] name` (preserving hyphens) from a `Cargo.toml` file.
- **Inputs:** `cargoTomlPath: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns result of: Calls `readRawCargoPackageName(cargoTomlPath)`.

<details>
<summary>Details & Provenance (`runners.ts:L874-L876`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:874-876` (offsets `34079..34219`, hash `c1ee5d21a6f5`)

</details>

### `resolveCargoFileTarget` (exported function)

- **Inputs:** `root: string`, `ownerDir: string`, `ownerRelPrefix: string`, `relFile: string`, `stories: readonly QaStory[]`, `specDir: string`
- **Contract (declared/inferred):** Returns `CargoFileTarget`

**Execution sequence:**
1. Stores as `localRel`: Calls `ownerRelativePath(relFile, ownerRelPrefix)`.
2. Stores as `absFile`: Calls `path.join(root, relFile)`.
3. Stores as `resolvedOwner`: Calls `path.resolve(ownerDir)`.
4. Sets `crateDir` to `resolvedOwner`.
5. Sets `packageName` to `undefined`.
6. **Loops (for)** over `let cur = path.dirname(path.r…; ; cur = path.dirname(cur)`:
   1. Stores as `candidate`: Calls `path.join(cur, "Cargo.toml")`.
   2. Stores as `found`: Calls `readCargoManifestPackageName(candidate)`. *(callee intent: Read raw `[package] name` (preserving hyphens) from a `Cargo.toml` file.)*
   3. **If** `found && SAFE_TARGET_NAME_RE.test(found)`:
      1. Mutates state: packageName = found.
      2. Mutates state: crateDir = cur.
      3. **[Opaque expression]** `break;` (`runners.ts:L910`).
   4. **If** `cur === resolvedOwner || cur === path.dirname(cur)`:
      1. **[Opaque expression]** `break;` (`runners.ts:L912`).
7. Stores as `module`: Calls `rustTestModule(absFile)`.
8. Stores as `crateRel`: Calls `toPosix(path.relative(crateDir, module?.entry ?? absFile))`.
9. Sets `integrationMatch` to `/^tests\/([^/]+)(?:\/main)?\.rs$/.exec(crateRel) ?? (packageName ? null : /^(?:.*\/…`.
10. Sets `targetKind` to `"all"`.
11. Sets `testTargetName` to `undefined`.
12. Sets `binName` to `crateRel === "src/main.rs" ? packageName : /^src\/bin\/([^/]+?)(?:\/main)?\.rs$/.ex…`.
13. **If** `integrationMatch && SAFE_TARGET_NAME_RE.test(integrationMatch[1]!)`:
   1. Mutates state: targetKind = "test".
   2. Mutates state: testTargetName = integrationMatch[1]!.
   **Otherwise:**
      1. **If** `binName && SAFE_TARGET_NAME_RE.test(binName)`:
         1. Mutates state: targetKind = "bin".
         2. Mutates state: testTargetName = binName.
         **Otherwise:**
            1. **If** `crateRel.startsWith("src/") && fs.existsSync(path.join(crateDir, "src/lib.rs"))`:
               1. Mutates state: targetKind = "lib".
14. **If** `module?.ambiguous`:
   1. Returns `{ relFile, localRel, absFile, crateDir, packageName, targetKind, testTargetName, ambiguou…`.
15. Stores as `surgicalFns`: Calls `resolveRustSurgicalFunctions(absFile, stories, specDir, !module && targetKind !== "all")`.
16. Returns `{ relFile, localRel, absFile, crateDir, packageName, targetKind, testTargetName, surgical…`.

<details>
<summary>Details & Provenance (`runners.ts:L890-L935`, status: explained)</summary>

- Raw return type: `CargoFileTarget`
- Source span: `packages/vibestack/src/qa/runners.ts:890-935` (offsets `34571..36644`, hash `d518a095c601`)

</details>

### `parseCargoArtifactExecutables` (exported function)

- **Author intent (jsdoc):** Extract compiled test executables from `cargo test --no-run --message-format=json*` NDJSON stdout.
- **Inputs:** `stdout: string`
- **Contract (declared/inferred):** Returns `CargoCompiledArtifact[]`

**Execution sequence:**
1. Sets `artifacts` to `[]`.
2. **Loops (for-of)** over `const evt of parseJsonLines(stdout)`:
   1. **If** `evt.reason !== "compiler-artifact"`:
      1. **[Opaque expression]** `continue;` (`runners.ts:L948`).
   2. **If** `typeof evt.executable !== "string" || !evt.executable`:
      1. **[Opaque expression]** `continue;` (`runners.ts:L949`).
   3. Sets `profile` to `evt.profile`.
   4. **If** `profile && profile.test === false`:
      1. **[Opaque expression]** `continue;` (`runners.ts:L951`).
   5. Sets `target` to `evt.target`.
   6. Sets `targetName` to `typeof target?.name === "string" ? target.name : ""`.
   7. Sets `targetKinds` to `Array.isArray(target?.kind) ? target.kind.filter((k): k is string => typeof k === "…`.
   8. Sets `srcPath` to `typeof target?.src_path === "string" ? target.src_path : undefined`.
   9. Calls `artifacts.push({ executable: evt.executable, targetName, targetKinds, srcPath })`.
3. Returns `artifacts`.

<details>
<summary>Details & Provenance (`runners.ts:L945-L961`, status: explained)</summary>

- Raw return type: `CargoCompiledArtifact[]`
- Source span: `packages/vibestack/src/qa/runners.ts:945-961` (offsets `36923..37838`, hash `70ea98a0e925`)

</details>

### `buildCargoTargetArgs` (function)

- **Inputs:** `targets: readonly CargoFileTarget[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `args` to `[]`.
2. Sets `seenTests` to `new Set<string>()`.
3. Sets `includeLib` to `false`.
4. **Loops (for-of)** over `const t of targets`:
   1. Sets `id` to `t.targetKind + ":" + t.testTargetName`.
   2. **If** `(t.targetKind === "test" || t.targetKind === "bin") && t.testTargetName && !see…`:
      1. Calls `seenTests.add(id)`.
      2. Calls `args.push("--" + t.targetKind, t.testTargetName)`.
      **Otherwise:**
         1. **If** `t.targetKind === "lib"`:
            1. Mutates state: includeLib = true.
5. **If** `includeLib`:
   1. Calls `args.push("--lib")`.
6. Returns `args`.

<details>
<summary>Details & Provenance (`runners.ts:L963-L978`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/qa/runners.ts:963-978` (offsets `37840..38412`, hash `dcff84fa8d5c`)

</details>

### `matchCompiledArtifact` (function)

- **Inputs:** `target: CargoFileTarget`, `artifacts: readonly CargoCompiledArtifact[]`
- **Contract (declared/inferred):** Returns `CargoCompiledArtifact | undefined`

**Execution sequence:**
1. Sets `realAbs` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: realAbs = fs.realpathSync(target.absFile).
   **On failure** (`any exception`):
      1. Mutates state: realAbs = path.resolve(target.absFile).
3. **Loops (for-of)** over `const art of artifacts`:
   1. **If** `!art.srcPath`:
      1. **[Opaque expression]** `continue;` (`runners.ts:L987`).
   2. Sets `artReal` to `undefined`.
   3. **Runs protected scope** with failure handling:
      1. Mutates state: artReal = fs.realpathSync(art.srcPath).
      **On failure** (`any exception`):
         1. Mutates state: artReal = path.resolve(art.srcPath).
   4. **If** `artReal === realAbs`:
      1. Returns `art`.
4. **If** `(target.targetKind === "test" || target.targetKind === "bin") && target.testTar…`:
   1. Returns result of: Calls `artifacts.find((art) => art.targetKinds.includes(target.targetKind) && art.targetName =…`.
5. **If** `target.targetKind === "lib"`:
   1. Returns result of: Calls `artifacts.find((art) => art.targetKinds.some((k) => k === "lib" || k === "rlib" || k ==…`.
6. Returns `undefined`.

<details>
<summary>Details & Provenance (`runners.ts:L980-L999`, status: explained)</summary>

- Raw return type: `CargoCompiledArtifact | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:980-999` (offsets `38414..39334`, hash `872ddfaa4067`)

</details>

### `parseCargoTestOutput` (exported function)

- **Author intent (jsdoc):** Parse standard `cargo test` text output (`test <name> ... ok|FAILED|ignored`) into QA assertions.
- **Inputs:** `stdout: string`, `stderr: string`
- **Contract (declared/inferred):** Returns `QaAssertionResult[]`

**Execution sequence:**
1. Sets `failureDetails` to `new Map<string, string>()`.
2. Sets `combined` to ``${stdout}\n${stderr}``.
3. Sets `detailRe` to `/^---- (\S+) stdout ----\r?\n([\s\S]*?)(?=^---- \S+ stdout ----|^failures:|^test re…`.
4. **Loops (for-of)** over `const match of combined.matchAll(detailRe)`:
   1. Sets `name` to `match[1]`.
   2. Stores as `body`: Calls `match[2]!.trim()`.
   3. **If** `body`:
      1. Mutates state: Stores `name` → `body` in `failureDetails`.
5. Sets `assertions` to `[]`.
6. Sets `lineRe` to `/^test\s+([A-Za-z0-9_:$<>-]+)(?: - should panic)?\s+\.\.\.\s+(ok|FAILED|ignored)\b/…`.
7. Stores as `harness`: Calls `stdout.replace(/^failures:\r?\n[\s\S]*?(?=^test result:|(?![\s\S]))/gm, "")`.
8. **Loops (for-of)** over `const match of harness.matchAll(lineRe)`:
   1. Sets `fullName` to `match[1]`.
   2. Sets `rawStatus` to `match[2]`.
   3. Sets `title` to `fullName.split("::").at(-1) ?? fullName`.
   4. Sets `status` to `rawStatus === "ok" ? "passed" : rawStatus === "ignored" ? "skipped" : "failed"`.
   5. Stores as `detail`: Calls `failureDetails.get(fullName)`.
   6. Calls `assertions.push({ fullName, title, status, durationMs: 0, failureMessages: status === "…`.
9. Returns `assertions`.

<details>
<summary>Details & Provenance (`runners.ts:L1002-L1031`, status: explained)</summary>

- Raw return type: `QaAssertionResult[]`
- Source span: `packages/vibestack/src/qa/runners.ts:1002-1031` (offsets `39441..40726`, hash `370ffad2c7cc`)

</details>

### `resolveRustSurgicalFunctions` (function)

- **Inputs:** `absFile: string`, `stories: readonly QaStory[]`, `specDir: string`, `targetRoot: boolean`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. Stores as `mapped`: Calls `resolvePolyglotStoryTests(absFile, "cargo", stories, specDir)`. *(callee intent: Map each selected story in a shared polyglot test file (`.rs`, `.py`, `.t.sol`, `.swift`, `.kt`) to the specific test functions citing that story or its rules for per-story pass/fail attribution.)*
2. **If** `!mapped || !stories.every((story) => mapped.has(story.id))`:
   1. Returns `undefined`.
3. Sets `selected` to `new Set([...mapped.values()].flat())`.
4. Sets `lines` to `readExistingLines(absFile)?.lines`.
5. **If** `!lines || (targetRoot && selected.size >= scanRustTestFns(lines).length)`:
   1. Returns `undefined`.
6. **If** `[...selected].some((name) => name.split("::").some((part) => !SAFE_IDENT_RE.tes…`:
   1. Returns `undefined`.
7. Returns result of: Calls `[...selected].sort()`.

<details>
<summary>Details & Provenance (`runners.ts:L1033-L1041`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:1033-1041` (offsets `40728..41390`, hash `4a694c407425`)

</details>

### `cargoTestFilters` (function)

- **Inputs:** `target: CargoFileTarget`
- **Contract (declared/inferred):** Returns `readonly string[]`

**Execution sequence:**
1. **If** `!target.surgicalFns?.length`:
   1. Returns `[]`.
2. **If** `/\brstest\b/.test(fs.readFileSync(target.absFile, "utf8"))`:
   1. Returns `target.surgicalFns`.
3. Returns `["--exact", ...target.surgicalFns]`.

<details>
<summary>Details & Provenance (`runners.ts:L1043-L1047`, status: explained)</summary>

- Raw return type: `readonly string[]`
- Source span: `packages/vibestack/src/qa/runners.ts:1043-1047` (offsets `41392..41649`, hash `40c06d922cc8`)

</details>

### `cargoRunner` (exported value)

- **Contract (declared/inferred):** Returns `QaRunner`

**Execution sequence:**
1. Sets `cargoRunner` to `{ id: "cargo", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if (…`.

<details>
<summary>Details & Provenance (`runners.ts:L1049-L1265`, status: explained)</summary>

- Raw return type: `QaRunner`
- Source span: `packages/vibestack/src/qa/runners.ts:1049-1265` (offsets `41651..51995`, hash `e23e3245deb9`)

</details>

### `resolvePytestInvocation` (function)

- **Author intent (comment):** --------------------------------------------------------------------------- 3. Pytest Runner (uv run pytest / .venv/bin/pytest / pytest + --junitxml) ---------------------------------------------------------------------------
- **Inputs:** `root: string`, `ownerDir: string`
- **Contract (declared/inferred):** Returns `{ bin: string; prefixArgs: string[]; } | undefined`

**Execution sequence:**
1. Sets `venvRel` to `process.platform === "win32" ? path.join(".venv", "Scripts", "pytest.exe") : path.j…`.
2. Sets `venvCandidates` to `[ path.join(ownerDir, venvRel), path.join(root, venvRel), ]`.
3. **Loops (for-of)** over `const candidate of venvCandidates`:
   1. **If** `isExecutableFile(candidate)`:
      1. Returns `{ bin: candidate, prefixArgs: [] }`.
4. Stores as `uvBin`: Calls `onPath("uv")`.
5. Sets `hasUvEnv` to `fs.existsSync(path.join(ownerDir, ".venv")) || fs.existsSync(path.join(ownerDir, "u…`.
6. **If** `uvBin && hasUvEnv`:
   1. Returns `{ bin: uvBin, prefixArgs: ["run", "pytest"] }`.
7. Stores as `sysPytest`: Calls `onPath("pytest")`.
8. **If** `sysPytest`:
   1. Returns `{ bin: sysPytest, prefixArgs: [] }`.
9. **If** `uvBin`:
   1. Returns `{ bin: uvBin, prefixArgs: ["run", "pytest"] }`.
10. Returns `undefined`.

<details>
<summary>Details & Provenance (`runners.ts:L1271-L1295`, status: explained)</summary>

- Raw return type: `{ bin: string; prefixArgs: string[]; } | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:1271-1295` (offsets `52233..53237`, hash `bd2d6568dd47`)

</details>

### `mapPytestCaseToRelFile` (function)

- **Inputs:** `tc: ParsedJunitTestCase`, `ownerRelFiles: readonly { relFile: string; localRel: string }[]`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `tc.file`:
   1. Stores as `norm`: Calls `tc.file.replaceAll("\\", "/").replace(/^\.\//, "")`.
   2. Stores as `exact`: Calls `ownerRelFiles.find((f) => f.localRel === norm || f.relFile === norm || norm.endsWith(`/…`.
   3. **If** `exact`:
      1. Returns `exact.relFile`.
2. **If** `tc.classname`:
   1. Stores as `classParts`: Calls `tc.classname.split(".")`.
   2. **Loops (for)** over `let len = classParts.length; len >= 1; len--`:
      1. Sets `candidatePath` to ``${classParts.slice(0, len).join("/")}.py``.
      2. Stores as `hit`: Calls `ownerRelFiles.find((f) => f.localRel === candidatePath || f.localRel.endsWith(`/${candi…`.
      3. **If** `hit`:
         1. Returns `hit.relFile`.
3. Returns `ownerRelFiles.length === 1 ? ownerRelFiles[0]!.relFile : undefined`.

<details>
<summary>Details & Provenance (`runners.ts:L1297-L1315`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:1297-1315` (offsets `53239..54081`, hash `bb4ff5795dfa`)

</details>

### `initBatchState` (function)

- **Contract (declared/inferred):** Returns `{ started: number; fileResults: Map<string, QaFileOutcome>; allStdout: string[]; allStderr: string[]; overallExit: number; }`

**Execution sequence:**
1. Returns `{ started: performance.now(), fileResults: new Map<string, QaFileOutcome>(), allStdout: […`.

<details>
<summary>Details & Provenance (`runners.ts:L1317-L1331`, status: explained)</summary>

- Raw return type: `{ started: number; fileResults: Map<string, QaFileOutcome>; allStdout: string[]; allStderr: string[]; overallExit: number; }`
- Source span: `packages/vibestack/src/qa/runners.ts:1317-1331` (offsets `54083..54405`, hash `0122b8aff505`)

</details>

### `buildQaPytestEnv` (exported function)

- **Inputs:** `ownerDir: string`, `reportDir: string`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Stores as `pycacheDir`: Calls `path.join(reportDir, "pycache")`.
2. Returns `{ PYTHONPATH: buildPytestPythonPath(ownerDir), PYTHONPYCACHEPREFIX: pycacheDir, PYTHONOPT…`.

<details>
<summary>Details & Provenance (`runners.ts:L1333-L1340`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/qa/runners.ts:1333-1340` (offsets `54407..54704`, hash `e78d446d77fe`)

</details>

### `resolvePythonSurgicalNodeIds` (function)

- **Inputs:** `absFile: string`, `localRel: string`, `stories: readonly QaStory[]`, `specDir: string`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. Stores as `tests`: Calls `resolvePolyglotStoryTests(absFile, "pytest", stories, specDir)`. *(callee intent: Map each selected story in a shared polyglot test file (`.rs`, `.py`, `.t.sol`, `.swift`, `.kt`) to the specific test functions citing that story or its rules for per-story pass/fail attribution.)*
2. **If** `!tests || !stories.every((story) => tests.has(story.id))`:
   1. Returns `undefined`.
3. Sets `selected` to `new Set([...tests.values()].flat())`.
4. Returns result of: Calls `[...selected].map((fn) => `${localRel}::${fn}`)`.

<details>
<summary>Details & Provenance (`runners.ts:L1342-L1352`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:1342-1352` (offsets `54706..55137`, hash `f08dd08f6e7a`)

</details>

### `pytestCaseName` (function)

- **Inputs:** `file: string`, `tc: ParsedJunitTestCase`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `parts`: Calls `tc.classname.split(".")`.
2. Stores as `moduleIndex`: Calls `parts.lastIndexOf(path.basename(file, ".py"))`.
3. Sets `classes` to `moduleIndex < 0 ? [] : parts.slice(moduleIndex + 1)`.
4. Returns result of: Calls `[...classes, tc.name].join("::")`.

<details>
<summary>Details & Provenance (`runners.ts:L1354-L1359`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/runners.ts:1354-1359` (offsets `55139..55437`, hash `413b69a98dbc`)

</details>

### `pytestSelection` (function)

- **Inputs:** `dir: string`, `plugin: string`, `successful: boolean`
- **Contract (declared/inferred):** Returns `{ passed: Map<string, Set<string>>; dropped: Map<string, Set<string>>; }`

**Execution sequence:**
1. Stores as `reports`: Calls `fs.readdirSync(dir).filter((name) => name.startsWith(plugin + ".") && name.endsWith(".j…`.
2. **If** `!reports.length && successful`:
   1. **Throws** `new Error("pytest did not report which tests it selected")`.
3. Sets `dropped` to `new Map<string, Set<string>>()`.
4. Sets `passed` to `new Map<string, Set<string>>()`.
5. **Loops (for-of)** over `const report of reports`:
   1. Stores as `rows`: Calls `JSON.parse(fs.readFileSync(path.join(dir, report), "utf8"))`.
   2. **If** `!Array.isArray(rows)`:
      1. **Throws** `new Error("Invalid pytest selection report")`.
   3. **Loops (for-of)** over `const row of rows`:
      1. **If** `!Array.isArray(row) || typeof row[0] !== "string" || typeof row[1] !== "string"…`:
         1. **Throws** `new Error("Invalid pytest selection report")`.
      2. Sets `outcomes` to `row[2] === "passed" ? passed : dropped`.
      3. Sets `cases` to `outcomes.get(row[0]) ?? new Set<string>()`.
      4. Calls `cases.add(row[1])`.
      5. Mutates state: Stores `row[0]` → `cases` in `outcomes`.
6. Returns `{ passed, dropped }`.

<details>
<summary>Details & Provenance (`runners.ts:L1388-L1407`, status: explained)</summary>

- Raw return type: `{ passed: Map<string, Set<string>>; dropped: Map<string, Set<string>>; }`
- Source span: `packages/vibestack/src/qa/runners.ts:1388-1407` (offsets `56171..57233`, hash `118f51c3de16`)

</details>

### `pytestRunner` (exported value)

- **Contract (declared/inferred):** Returns `QaRunner`

**Execution sequence:**
1. Sets `pytestRunner` to `{ id: "pytest", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if …`.

<details>
<summary>Details & Provenance (`runners.ts:L1409-L1517`, status: explained)</summary>

- Raw return type: `QaRunner`
- Source span: `packages/vibestack/src/qa/runners.ts:1409-1517` (offsets `57235..62008`, hash `4d056fa3ded6`)

</details>

### `parseFoundryDurationMs` (function)

- **Inputs:** `raw: FoundryDurationObj | string | number | undefined`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. **If** `typeof raw === "number" && Number.isFinite(raw)`:
   1. Returns result of: Calls `Math.max(0, Math.round(raw))`.
2. **If** `raw && typeof raw === "object"`:
   1. Sets `secs` to `typeof raw.secs === "number" ? raw.secs : 0`.
   2. Sets `nanos` to `typeof raw.nanos === "number" ? raw.nanos : 0`.
   3. Returns result of: Calls `Math.max(0, Math.round(secs * 1000 + nanos / 1_000_000))`.
3. **If** `typeof raw === "string"`:
   1. Stores as `m`: Calls `/^([0-9.]+)\s*(ns|µs|us|ms|s)$/i.exec(raw.trim())`.
   2. **If** `m`:
      1. Stores as `val`: Calls `Number.parseFloat(m[1]!)`.
      2. Stores as `unit`: Calls `m[2]!.toLowerCase()`.
      3. **If** `unit === "s"`:
         1. Returns result of: Calls `Math.round(val * 1000)`.
      4. **If** `unit === "ms"`:
         1. Returns result of: Calls `Math.round(val)`.
      5. **If** `unit === "us" || unit === "µs"`:
         1. Returns result of: Calls `Math.round(val / 1000)`.
      6. **If** `unit === "ns"`:
         1. Returns result of: Calls `Math.round(val / 1_000_000)`.
4. Returns `0`.

<details>
<summary>Details & Provenance (`runners.ts:L1540-L1559`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/qa/runners.ts:1540-1559` (offsets `62585..63470`, hash `4577098a4aa4`)

</details>

### `parseFoundryTestJson` (exported function)

- **Author intent (jsdoc):** Parse `forge test --json` output into per-contract-path QA outcomes.
- **Inputs:** `stdout: string`
- **Contract (declared/inferred):** Returns `Map<string, QaFileOutcome>`

**Execution sequence:**
1. Stores as `trimmed`: Calls `stdout.trim()`.
2. Sets `jsonText` to `undefined`.
3. **If** `trimmed.startsWith("{")`:
   1. Mutates state: jsonText = trimmed.
   **Otherwise:**
      1. Stores as `lines`: Calls `trimmed.split(/\r?\n/)`.
      2. **Loops (for)** over `let i = lines.length - 1; i >= 0; i--`:
         1. **If** `lines[i]!.trim().startsWith("{")`:
            1. Mutates state: jsonText = lines.slice(i).join("\n").trim().
            2. **[Opaque expression]** `break;` (`runners.ts:L1572`).
4. Sets `out` to `new Map<string, QaFileOutcome>()`.
5. **If** `!jsonText`:
   1. Returns `out`.
6. Sets `parsed` to `undefined`.
7. **Runs protected scope** with failure handling:
   1. Mutates state: parsed = JSON.parse(jsonText) as Record<string, FoundryContractResul….
   **On failure** (`any exception`):
      1. Returns `out`.
8. Sets `byFile` to `new Map<string, { assertions: QaAssertionResult[]; durationMs: number }>()`.
9. **Loops (for-of)** over `const [contractKey, contractRes] of Object.entries(parsed)`:
   1. **If** `!contractRes || typeof contractRes !== "object" || !contractRes.test_results`:
      1. **[Opaque expression]** `continue;` (`runners.ts:L1588`).
   2. Stores as `colon`: Calls `contractKey.lastIndexOf(":")`.
   3. Stores as `rawFile`: Calls `(colon > 0 ? contractKey.slice(0, colon) : contractKey).replaceAll("\\", "/").replace(/…`.
   4. Sets `contractName` to `colon > 0 ? contractKey.slice(colon + 1) : contractKey`.
   5. Sets `bucket` to `byFile.get(rawFile) ?? { assertions: [], durationMs: 0 }`.
   6. Mutates state: bucket.durationMs += parseFoundryDurationMs(contractRes.duration).
   7. **Loops (for-of)** over `const [testSig, tc] of Object.entries(contractRes.test_results)`:
      1. Stores as `rawStatus`: Calls `(tc.status ?? "").toLowerCase()`.
      2. Sets `status` to `rawStatus === "success" ? "passed" : rawStatus === "skipped" ? "skipped" : "failed"`.
      3. Stores as `dur`: Calls `parseFoundryDurationMs(tc.duration)`.
      4. Sets `failureMessages` to `[]`.
      5. **If** `status === "failed"`:
         1. Sets `parts` to `[]`.
         2. **If** `tc.reason`:
            1. Calls `parts.push(tc.reason)`.
         3. **If** `tc.decoded_logs?.length`:
            1. Calls `parts.push(tc.decoded_logs.join("\n"))`.
         4. Calls `failureMessages.push(parts.join("\n") || `${contractName}::${testSig} failed`)`.
      6. Calls `bucket.assertions.push({ fullName: `${contractName}::${testSig}`, title: testSig, statu…`.
   8. Mutates state: Stores `rawFile` → `bucket` in `byFile`.
10. **Loops (for-of)** over `const [file, bucket] of byFile`:
   1. Mutates state: Stores `file` → `summarizeAssertions(bucket.assertions, true, bu…` in `out`.
11. Returns `out`.

<details>
<summary>Details & Provenance (`runners.ts:L1562-L1622`, status: explained)</summary>

- Raw return type: `Map<string, QaFileOutcome>`
- Source span: `packages/vibestack/src/qa/runners.ts:1562-1622` (offsets `63548..65939`, hash `6abe0e9c91a9`)

</details>

### `resolveSoliditySurgicalFunctions` (function)

- **Inputs:** `absFile: string`, `stories: readonly QaStory[]`, `specDir: string`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. Returns result of: Calls `extractLineRegexTestNames( absFile, stories, specDir, /^\s*function\s+((?:test|invarian…`.

<details>
<summary>Details & Provenance (`runners.ts:L1624-L1632`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:1624-1632` (offsets `65941..66292`, hash `afc4a3651ecf`)

</details>

### `foundryRunner` (exported value)

- **Contract (declared/inferred):** Returns `QaRunner`

**Execution sequence:**
1. Sets `foundryRunner` to `{ id: "foundry", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if…`.

<details>
<summary>Details & Provenance (`runners.ts:L1634-L1703`, status: explained)</summary>

- Raw return type: `QaRunner`
- Source span: `packages/vibestack/src/qa/runners.ts:1634-1703` (offsets `66294..69294`, hash `f36fb4bc9eba`)

</details>

### `isCStyleAnnotationSkippable` (function)

- **Author intent (comment):** --------------------------------------------------------------------------- 5. Swift Runner (`swift test --xunit-output`) ---------------------------------------------------------------------------
- **Inputs:** `t: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `!t || t.startsWith("//") || t.startsWith("/*") || t.startsWith("*") || t.startsWith("@")`.

<details>
<summary>Details & Provenance (`runners.ts:L1709-L1710`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/runners.ts:1709-1710` (offsets `69504..69655`, hash `29a957545149`)

</details>

### `resolveSwiftSurgicalFilters` (function)

- **Inputs:** `absFile: string`, `stories: readonly QaStory[]`, `specDir: string`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. Returns result of: Calls `extractCitedTestNames(absFile, stories, specDir, { allTests: (lines) => { const map = n…`.

<details>
<summary>Details & Provenance (`runners.ts:L1712-L1730`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:1712-1730` (offsets `69657..70523`, hash `9e4fc7af840f`)

</details>

### `mapClassTestToRelFile` (function)

- **Inputs:** `classname: string`, `testFiles: readonly string[]`, `classToFile?: ReadonlyMap<string, string>`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `simpleClass` to `classname.split(".").at(-1) ?? classname`.
2. **If** `simpleClass`:
   1. Stores as `byDecl`: Calls `classToFile?.get(simpleClass)`.
   2. **If** `byDecl`:
      1. Returns `byDecl`.
   3. Stores as `exact`: Calls `testFiles.find((f) => path.basename(f, path.extname(f)) === simpleClass)`.
   4. **If** `exact`:
      1. Returns `exact`.
3. Returns `testFiles.length === 1 ? testFiles[0] : undefined`.

<details>
<summary>Details & Provenance (`runners.ts:L1732-L1745`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/qa/runners.ts:1732-1745` (offsets `70525..71031`, hash `28bebb370f02`)

</details>

### `swiftRunner` (exported value)

- **Contract (declared/inferred):** Returns `QaRunner`

**Execution sequence:**
1. Sets `swiftRunner` to `{ id: "swift", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if (…`.

<details>
<summary>Details & Provenance (`runners.ts:L1747-L1794`, status: explained)</summary>

- Raw return type: `QaRunner`
- Source span: `packages/vibestack/src/qa/runners.ts:1747-1794` (offsets `71033..72680`, hash `0650427e77eb`)

</details>

### `gradleReports` (function)

- **Author intent (comment):** --------------------------------------------------------------------------- 6. Gradle Runner (`./gradlew test --tests <fqcn>`) ---------------------------------------------------------------------------
- **Inputs:** `root: string`, `dir: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `!fs.existsSync(dir)`:
   1. Returns `[]`.
2. Calls `assertPathWithinRoot(root, path.relative(root, dir))`.
3. Returns result of: Calls `fs.readdirSync(dir, { withFileTypes: true }) .filter((entry) => entry.isFile() && /^TES…`.

<details>
<summary>Details & Provenance (`runners.ts:L1800-L1806`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/qa/runners.ts:1800-1806` (offsets `72895..73228`, hash `c7557c39811f`)

</details>

### `gradleTestTask` (exported function)

- **Inputs:** `req: QaBatchRequest`
- **Contract (declared/inferred):** Returns `{ missing: string; args?: undefined; classes?: undefined; reportDir?: undefined; } | { args: string[]; classes: Map<string, string>; reportDir: any; missing?: undefined; }`

**Execution sequence:**
1. Sets `first` to `req.testFiles[0]`.
2. Sets `target` to `first && gradleTarget(req.root, first)`.
3. **If** `!target || target.dir !== req.ownerDir`:
   1. **Throws** `new Error("No matching Gradle project for this test batch")`.
4. Sets `classes` to `new Map<string, string>()`.
5. Sets `filters` to `new Set<string>()`.
6. **Loops (for-of)** over `const file of req.testFiles`:
   1. **If** `file !== first && gradleTarget(req.root, file)?.moduleDir !== target.moduleDir`:
      1. **Throws** `new Error("Mixed Gradle test modules")`.
   2. Sets `stories` to `req.storiesByFile.get(file) ?? []`.
   3. Stores as `methods`: Calls `resolvePolyglotStoryTests(path.join(req.root, file), "gradle", stories, req.specDir)`. *(callee intent: Map each selected story in a shared polyglot test file (`.rs`, `.py`, `.t.sol`, `.swift`, `.kt`) to the specific test functions citing that story or its rules for per-story pass/fail attribution.)*
   4. **If** `!methods?.size`:
      1. Returns `{ missing: file }`.
   5. **Loops (for-of)** over `const names of methods.values()`:
      1. **Loops (for-of)** over `const name of names`:
         1. Stores as `cls`: Calls `name.slice(0, name.lastIndexOf("."))`.
         2. **If** `!SAFE_GRADLE_FILTER_RE.test(cls) || (classes.has(cls) && classes.get(cls) !== f…`:
            1. **Throws** `new Error("Ambiguous or invalid Gradle test class: " + cls)`.
         3. Mutates state: Stores `cls` → `file` in `classes`.
         4. Calls `filters.add(SAFE_GRADLE_FILTER_RE.test(name) ? name : cls)`.
7. Sets `args` to `[target.task, "--rerun", ...[...filters].flatMap((filter) => ["--tests", filter])]`.
8. Returns `{ args, classes, reportDir: target.reportDir }`.

<details>
<summary>Details & Provenance (`runners.ts:L1808-L1832`, status: explained)</summary>

- Raw return type: `{ missing: string; args?: undefined; classes?: undefined; reportDir?: undefined; } | { args: string[]; classes: Map<string, string>; reportDir: any; missing?: undefined; }`
- Source span: `packages/vibestack/src/qa/runners.ts:1808-1832` (offsets `73230..74550`, hash `781aeafbac32`)

</details>

### `gradleRunner` (exported value)

- **Contract (declared/inferred):** Returns `QaRunner`

**Execution sequence:**
1. Sets `gradleRunner` to `{ id: "gradle", matchesFile(relFile: string, ownerLang?: TargetLang): boolean { if …`.

<details>
<summary>Details & Provenance (`runners.ts:L1834-L1868`, status: explained)</summary>

- Raw return type: `QaRunner`
- Source span: `packages/vibestack/src/qa/runners.ts:1834-1868` (offsets `74552..76376`, hash `7dbd8e1ee27d`)

</details>

### `QA_RUNNERS` (exported value)

- **Author intent (comment):** --------------------------------------------------------------------------- Runner Registry & Selection ---------------------------------------------------------------------------
- **Contract (declared/inferred):** Returns `readonly QaRunner[]`

**Execution sequence:**
1. Sets `QA_RUNNERS` to `[ cargoRunner, pytestRunner, foundryRunner, swiftRunner, gradleRunner, vitestRunner…`.

<details>
<summary>Details & Provenance (`runners.ts:L1874-L1881`, status: explained)</summary>

- Raw return type: `readonly QaRunner[]`
- Source span: `packages/vibestack/src/qa/runners.ts:1874-1881` (offsets `76568..76714`, hash `92efbeac8446`)

</details>

### `selectQaRunner` (exported function)

- **Inputs:** `relFile: string`, `ownerLang?: TargetLang`
- **Contract (declared/inferred):** Returns `QaRunner`

**Execution sequence:**
1. Stores as `normalized`: Calls `relFile.replaceAll("\\", "/")`.
2. **Loops (for-of)** over `const runner of QA_RUNNERS`:
   1. **If** `runner.matchesFile(normalized, undefined)`:
      1. Returns `runner`.
3. **If** `ownerLang`:
   1. **Loops (for-of)** over `const runner of QA_RUNNERS`:
      1. **If** `runner.matchesFile(normalized, ownerLang)`:
         1. Returns `runner`.
4. Returns `vitestRunner`.

<details>
<summary>Details & Provenance (`runners.ts:L1883-L1894`, status: explained)</summary>

- Raw return type: `QaRunner`
- Source span: `packages/vibestack/src/qa/runners.ts:1883-1894` (offsets `76716..77119`, hash `3711c7424dd9`)

</details>
