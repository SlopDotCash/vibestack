# Module Specification: `cli.ts`

- **Source:** `packages/vibestack/src/qa/cli.ts` (TypeScript, rev `4e50b6e14baa`)
- **Coverage:** 30 explained · 0 partial · 0 opaque (30 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `QaCliIo` | `stdout?: (text: string) => void`, `stderr?: (text: string) => void` | `cli.ts:L41-L44` |
| interface | `ParsedFlags` | `json: boolean`, `summary: boolean`, `changed?: boolean`, `all: boolean`, `noCache: boolean`, `base?: string`, `story?: string`, `status?: string`, `evidence?: string`, `note?: string`, `branch?: string`, `positionals: string[]` | `cli.ts:L75-L88` |
| type | `TestRange` | { first: TS.LineAndCharacter; last: TS.LineAndCharacter } | `cli.ts:L195` |
| interface | `ParsedTestBlock` | `runnerName: string`, `dynamic: boolean`, `source: TestRange`, `start: number`, `end: number` | `cli.ts:L197-L203` |
| export interface | `SurgicalBlockMatcher` | `kind: "describe" \| "test"`, `fullName: string`, `names?: readonly string[]`, `range?: TestRange` | `cli.ts:L205-L210` |
| export interface | `SurgicalTestFilter` | `pattern: string`, `storyBlocks: Map<string, string[]>`, `storyMatchers: Map<string, SurgicalBlockMatcher[]>` | `cli.ts:L248-L252` |
| interface | `PlannedBatch` | `key: string`, `runner: QaRunner`, `prefix: string`, `ownerDir: string`, `configPath?: string`, `subProject?: string`, `files: string[]`, `testNamePattern?: string` | `cli.ts:L529-L538` |

## Behaviors

### `QA_USAGE` (exported value)

- **Contract (declared/inferred):** Returns `"usage: vibestack qa <command> [options]\n\nStory-driven cached QA engine keyed to spec/**/*.md stories.\n\n trace [--story <query>] [--branch <name>] [--json]\n Trace prototype a…`

**Execution sequence:**
1. Sets `QA_USAGE` to ``usage: vibestack qa <command> [options] Story-driven cached QA engine keyed to spe…`.

<details>
<summary>Details & Provenance (`cli.ts:L46-L73`, status: explained)</summary>

- Raw return type: `"usage: vibestack qa <command> [options]\n\nStory-driven cached QA engine keyed to spec/**/*.md stories.\n\n trace [--story <query>] [--branch <name>] [--json]\n Trace prototype a…`
- Source span: `packages/vibestack/src/qa/cli.ts:46-73` (offsets `1516..3184`, hash `22ddd30da420`)

</details>

### `parseFlags` (function)

- **Inputs:** `args: readonly string[]`
- **Contract (declared/inferred):** Returns `ParsedFlags`

**Execution sequence:**
1. Sets `out` to `{ json: false, summary: false, all: false, noCache: false, positionals: [] }`.
2. **Loops (for)** over `let i = 0; i < args.length; i++`:
   1. Sets `arg` to `args[i]`.
   2. **If** `arg === "--"`:
      1. Calls `out.positionals.push(...args.slice(i + 1))`.
      2. **[Opaque expression]** `break;` (`cli.ts:L114`).
   3. **If** `Object.hasOwn(SWITCH_KEYS, arg)`:
      1. Mutates state: out[SWITCH_KEYS[arg]] = true.
      2. **[Opaque expression]** `continue;` (`cli.ts:L118`).
   4. Sets `eqIdx` to `arg.startsWith("--") ? arg.indexOf("=") : -1`.
   5. **If** `eqIdx > 2`:
      1. Stores as `flagName`: Calls `arg.slice(0, eqIdx)`.
      2. Sets `key` to `VALUE_FLAG_KEYS[flagName]`.
      3. **If** `!key`:
         1. **Throws** `new Error(`unknown option: ${flagName}`)`.
      4. Mutates state: out[key] = arg.slice(eqIdx + 1).
      5. **[Opaque expression]** `continue;` (`cli.ts:L127`).
   6. **If** `Object.hasOwn(VALUE_FLAG_KEYS, arg)`:
      1. Sets `value` to `args[i + 1]`.
      2. Sets `flag` to `value?.split("=", 1)[0]`.
      3. **If** `value === undefined || flag === "--" || Object.hasOwn(SWITCH_KEYS, flag) || Obj…`:
         1. **Throws** `new Error(`${arg} requires a value`)`.
      4. Mutates state: out[VALUE_FLAG_KEYS[arg]] = value.
      5. Mutates state: i += 1.
      6. **[Opaque expression]** `continue;` (`cli.ts:L138`).
   7. **If** `arg.startsWith("-")`:
      1. **Throws** `new Error(`unknown option: ${arg}`)`.
   8. Calls `out.positionals.push(arg)`.
3. Returns `out`.

<details>
<summary>Details & Provenance (`cli.ts:L107-L145`, status: explained)</summary>

- Raw return type: `ParsedFlags`
- Source span: `packages/vibestack/src/qa/cli.ts:107-145` (offsets `3900..5138`, hash `4cbf0865fbdb`)

</details>

### `isBrowserTestFile` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `BROWSER_TEST_FILE_RE.test(file)`.

<details>
<summary>Details & Provenance (`cli.ts:L149-L151`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/cli.ts:149-151` (offsets `5207..5302`, hash `c689134696b1`)

</details>

### `findVitestConfig` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Loops (for-of)** over `const name of VITEST_CONFIG_NAMES`:
   1. Stores as `candidate`: Calls `path.join(dir, name)`.
   2. **If** `fs.existsSync(candidate)`:
      1. Returns `candidate`.
2. Returns `undefined`.

<details>
<summary>Details & Provenance (`cli.ts:L153-L159`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/qa/cli.ts:153-159` (offsets `5304..5530`, hash `15040f425ea8`)

</details>

### `findSubdirVitestConfig` (function)

- **Inputs:** `absFile: string`, `ownerDir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `resolvedOwner`: Calls `path.resolve(ownerDir)`.
2. Stores as `dir`: Calls `path.dirname(path.resolve(absFile))`.
3. **Loops (while)** over `dir !== resolvedOwner`:
   1. Stores as `rel`: Calls `path.relative(resolvedOwner, dir)`.
   2. **If** `!rel || rel.startsWith("..") || path.isAbsolute(rel)`:
      1. Returns `undefined`.
   3. **Loops (for-of)** over `const name of SUBDIR_VITEST_CONFIG_NAMES`:
      1. Stores as `candidate`: Calls `path.join(dir, name)`.
      2. **If** `fs.existsSync(candidate)`:
         1. Returns `candidate`.
   4. Stores as `parent`: Calls `path.dirname(dir)`.
   5. **If** `parent === dir`:
      1. Returns `undefined`.
   6. Mutates state: dir = parent.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`cli.ts:L161-L176`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/qa/cli.ts:161-176` (offsets `5532..6165`, hash `2f139bd3462b`)

</details>

### `hasVitestConfig` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `findVitestConfig(dir) !== undefined`.

<details>
<summary>Details & Provenance (`cli.ts:L178-L180`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/cli.ts:178-180` (offsets `6167..6263`, hash `31e63dde8616`)

</details>

### `hasBrowserProjectConfig` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `cfg`: Calls `findVitestConfig(dir)`.
2. **If** `!cfg`:
   1. Returns `false`.
3. **Runs protected scope** with failure handling:
   1. Stores as `text`: Calls `fs.readFileSync(cfg, "utf8")`.
   2. Returns `text.includes("vibestack/testing/vitest") || /\bname\s*:\s*["']browser["']/.test(text) ||…`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`cli.ts:L182-L193`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/cli.ts:182-193` (offsets `6265..6621`, hash `83e27cf07c36`)

</details>

### `parseTestBlocks` (function)

- **Inputs:** `filePath: string`, `text: string`, `{ tokens, blocks: registrations…: ReturnType<typeof scriptTests> & ScriptRegistra…`
- **Contract (declared/inferred):** Returns `{ blocks: ParsedTestBlock[]; hasDynamicBlock: boolean; }`

**Execution sequence:**
1. Stores as `ts`: Calls `tsApi()`.
2. Stores as `source`: Calls `ts.createSourceFile(filePath, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TS)`.
3. Sets `blocks` to `[]`.
4. Sets `suites` to `[]`.
5. Stores as `scanner`: Calls `ts.createScanner(ts.ScriptTarget.Latest, true)`.
6. Sets `statement` to `0`.
7. **Loops (for-of)** over `const { from, open, to, suite } of registrations`:
   1. **Loops (while)** over `statement < statements.length && statements[statement].to <…`:
      1. Mutates state: Increments `statement`.
   2. Sets `enclosing` to `statements[statement]`.
   3. Sets `firstInStatement` to `enclosing && enclosing.from <= from && to <= enclosing.to`.
   4. Sets `start` to `tokens[firstInStatement ? enclosing.from : from].pos`.
   5. **If** `firstInStatement`:
      1. Mutates state: Increments `statement`.
   6. Sets `end` to `tokens[to].start + tokens[to].text.length`.
   7. Stores as `first`: Calls `source.getLineAndCharacterOfPosition(tokens[from].start)`.
   8. **Loops (while)** over `suites.length && start >= suites.at(-1)!.end`:
      1. Calls `suites.pop()`.
   9. Stores as `parent`: Calls `suites.at(-1)`.
   10. Sets `arg` to `tokens[open + 1]`.
   11. Calls `scanner.setText(arg?.text ?? "")`.
   12. Stores as `kind`: Calls `scanner.scan()`.
   13. Sets `literal` to `kind === ts.SyntaxKind.StringLiteral || kind === ts.SyntaxKind.NoSubstitutionTempla…`.
   14. Sets `title` to `literal && !scanner.isUnterminated() && [",", ")"].includes(tokens[open + 2]?.text)…`.
   15. Sets `names` to `[...parent?.names ?? [], title ?? "test at line " + (first.line + 1)]`.
   16. Sets `dynamic` to `Boolean(parent?.dynamic) || title === undefined || tokens.slice(from, open).some((t…`.
   17. Sets `block` to `{ kind: suite ? "describe" : "test", names, fullName: names.join(" "), runnerName: …`.
   18. Calls `blocks.push(block)`.
   19. **If** `suite`:
      1. Calls `suites.push(block)`.
8. Returns `{ blocks, hasDynamicBlock: blocks.some((block) => block.dynamic) }`.

<details>
<summary>Details & Provenance (`cli.ts:L212-L246`, status: explained)</summary>

- Raw return type: `{ blocks: ParsedTestBlock[]; hasDynamicBlock: boolean; }`
- Source span: `packages/vibestack/src/qa/cli.ts:212-246` (offsets `6997..9171`, hash `45cfcc720130`)

</details>

### `formatSurgicalAnchor` (function)

- **Inputs:** `block: ParsedTestBlock`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `"^" + escapeRegex(block.runnerName) + (block.kind === "describe" ? " > " : "$")`.

<details>
<summary>Details & Provenance (`cli.ts:L254-L256`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/cli.ts:254-256` (offsets `9325..9480`, hash `48994bfd6341`)

</details>

### `matchesSurgicalBlock` (function)

- **Inputs:** `assertion: QaAssertionResult`, `block: SurgicalBlockMatcher`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `block.range`:
   1. **If** `!assertion.location`:
      1. Returns `false`.
   2. Sets `{ first, last }` to `block.range`.
   3. Sets `line` to `assertion.location.line - 1`.
   4. Sets `column` to `assertion.location.column - 1`.
   5. Returns `(line > first.line || line === first.line && column >= first.character) && (line < last.l…`.
2. **If** `block.names && assertion.ancestorTitles`:
   1. Sets `names` to `[...assertion.ancestorTitles, assertion.title]`.
   2. Sets `rightLength` to `block.kind === "test" ? names.length === block.names.length : names.length > block.…`.
   3. Returns `rightLength && block.names.every((name, i) => names[i] === name)`.
3. Stores as `name`: Calls `assertion.fullName.trim()`.
4. **If** `block.kind === "test"`:
   1. Returns `name === block.fullName`.
5. Returns `name === block.fullName || (name.startsWith(block.fullName) && /^\s/.test(name.slice(bloc…`.

<details>
<summary>Details & Provenance (`cli.ts:L258-L277`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/cli.ts:258-277` (offsets `9482..10499`, hash `aaac72bc48d3`)

</details>

### `resolveSurgicalTestFilter` (exported function)

- **Author intent (jsdoc):** Resolve a surgical Vitest `-t` filter for `absTestFile` when every selected story's citations map cleanly to concrete `describe`/`it`/`test` blocks and at least one unselected block exists in the file. Returns `undefined` to safely run the whole file.
- **Inputs:** `absTestFile: string`, `selectedStories: readonly QaStory[]`, `specDir: string`, `forAttribution: boolean`
- **Contract (declared/inferred):** Returns `SurgicalTestFilter | undefined`

**Execution sequence:**
1. **If** `selectedStories.length === 0 || !fs.existsSync(absTestFile)`:
   1. Returns `undefined`.
2. Sets `text` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: text = fs.readFileSync(absTestFile, "utf8").
   **On failure** (`any exception`):
      1. Returns `undefined`.
4. Stores as `tokens`: Calls `tokenize(text, absTestFile)`.
5. **If** `!tokens`:
   1. Returns `undefined`.
6. Sets `script` to `{ tokens, ...scriptTests(tokens) }`.
7. Stores as `{ blocks, hasDynamicBlock }`: Calls `parseTestBlocks(absTestFile, text, script)`.
8. Sets `wholeFile` to `blocks.length < 2 || hasDynamicBlock`.
9. **If** `wholeFile && !forAttribution`:
   1. Returns `undefined`.
10. Stores as `citations`: Calls `fileCitationSpans(absTestFile, text, specDir, script)`.
11. **If** `!citations.length`:
   1. Returns `undefined`.
12. Sets `storyIdsByTarget` to `new Map<string, string[]>()`.
13. Sets `addTarget` to `(targetKey: string, storyId: string) => { const list = storyIdsByTarget.get(targetK…`.
14. **Loops (for-of)** over `const story of selectedStories`:
   1. **Loops (for-of)** over `const title of story.citationHeadings`:
      1. Calls `addTarget(`${story.spec}\0${title}`, story.id)`.
15. Sets `storyBlocks` to `new Map<string, Set<string>>()`.
16. Sets `storyMatchers` to `new Map<string, Map<string, SurgicalBlockMatcher>>()`.
17. **Loops (for-of)** over `const story of selectedStories`:
   1. Mutates state: Stores `story.id` → `new Set()` in `storyBlocks`.
   2. Mutates state: Stores `story.id` → `new Map()` in `storyMatchers`.
18. Sets `selectedBlocks` to `new Set<ParsedTestBlock>()`.
19. Sets `seenNames` to `new Set<string>()`.
20. Sets `duplicateNames` to `new Set<string>()`.
21. **Loops (for-of)** over `const block of blocks`:
   1. **If** `seenNames.has(block.runnerName)`:
      1. Calls `duplicateNames.add(block.runnerName)`.
   2. Calls `seenNames.add(block.runnerName)`.
22. **Loops (for-of)** over `const { citation: row, start, end } of citations`:
   1. Stores as `matchedStoryIds`: Calls `storyIdsByTarget.get(citationKey(row))`.
   2. **If** `!matchedStoryIds?.length`:
      1. **[Opaque expression]** `continue;` (`cli.ts:L334`).
   3. Stores as `targetBlock`: Calls `blocks.findLast((block) => block.start <= start && end <= block.end)`.
   4. **If** `!targetBlock`:
      1. **If** `!forAttribution`:
         1. Returns `undefined`.
      2. Mutates state: wholeFile = true.
      3. **[Opaque expression]** `continue;` (`cli.ts:L341`).
   5. Calls `selectedBlocks.add(targetBlock)`.
   6. Sets `{ kind, fullName, names, source, dynami…` to `targetBlock`.
   7. Sets `matcher` to `dynamic || duplicateNames.has(runnerName) ? { kind, fullName, range: source } : { k…`.
   8. **Loops (for-of)** over `const storyId of matchedStoryIds`:
      1. Calls `storyBlocks.get(storyId)!.add(targetBlock.fullName)`.
      2. Mutates state: Stores `String(targetBlock.start)` → `matcher` in `storyMatchers.get(storyId)!`.
23. **If** `[...storyBlocks.values()].some((set) => set.size === 0)`:
   1. Mutates state: wholeFile = true.
24. Sets `isCoveredBySelected` to `(candidate: ParsedTestBlock): boolean => { for (const sel of selectedBlocks) { if (…`.
25. Stores as `hasUnselectedBlock`: Calls `blocks.some((b) => !isCoveredBySelected(b))`.
26. **If** `(wholeFile || !hasUnselectedBlock) && !forAttribution`:
   1. Returns `undefined`.
27. **If** `selectedBlocks.size === 0`:
   1. Returns `undefined`.
28. Sets `pattern` to `wholeFile || !hasUnselectedBlock ? "" : [...new Set([...selectedBlocks].map(formatS…`.
29. Returns `{ pattern, storyBlocks: new Map([...storyBlocks.entries()].map(([id, set]) => [id, [...se…`.

<details>
<summary>Details & Provenance (`cli.ts:L284-L378`, status: explained)</summary>

- Raw return type: `SurgicalTestFilter | undefined`
- Source span: `packages/vibestack/src/qa/cli.ts:284-378` (offsets `10770..14539`, hash `13b5b78c19f1`)

</details>

### `summarizeStoryForJson` (function)

- **Inputs:** `entry: QaPlanEntry`
- **Contract (declared/inferred):** Returns `{ receipt?: QaReceipt | undefined; id: string; slug: string; spec: string; title: string; line: number; coverage: StoryCoverage; status: QaStoryPlanStatus; selected: boolean; fing…`

**Execution sequence:**
1. Returns `{ id: entry.story.id, slug: entry.story.slug, spec: entry.story.spec, title: entry.story.…`.

<details>
<summary>Details & Provenance (`cli.ts:L380-L404`, status: explained)</summary>

- Raw return type: `{ receipt?: QaReceipt | undefined; id: string; slug: string; spec: string; title: string; line: number; coverage: StoryCoverage; status: QaStoryPlanStatus; selected: boolean; fing…`
- Source span: `packages/vibestack/src/qa/cli.ts:380-404` (offsets `14541..15359`, hash `6ce1b3e2a1dc`)

</details>

### `serializePlan` (function)

- **Inputs:** `plan: QaPlan`, `compact: boolean`
- **Contract (declared/inferred):** Returns `{ selectedStoryIds: string[]; summary: { total: number; cached: number; stale: number; failed: number; new: number; uncovered: number; selected: number; }; selectedTestFiles: stri…`

**Execution sequence:**
1. Sets `base` to `{ root: plan.root, branch: plan.branch, defaultBranch: plan.defaultBranch, changedF…`.
2. **If** `compact`:
   1. Returns `{ ...base, selectedStoryIds: plan.selectedStories.map((entry) => entry.story.id), }`.
3. Returns `{ ...base, stories: plan.stories.map(summarizeStoryForJson), }`.

<details>
<summary>Details & Provenance (`cli.ts:L406-L427`, status: explained)</summary>

- Raw return type: `{ selectedStoryIds: string[]; summary: { total: number; cached: number; stale: number; failed: number; new: number; uncovered: number; selected: number; }; selectedTestFiles: stri…`
- Source span: `packages/vibestack/src/qa/cli.ts:406-427` (offsets `15361..15971`, hash `950f555d2c42`)

</details>

### `formatPlanText` (function)

- **Inputs:** `plan: QaPlan`, `title: string`, `compact: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `{ summary }` to `plan`.
2. Sets `lines` to `[ `${title} (branch: ${plan.branch})`, ` stories: ${summary.total} total | ${summar…`.
3. **If** `!compact`:
   1. **Loops (for-of)** over `const entry of plan.stories`:
      1. Sets `marker` to `entry.selected ? "*" : " "`.
      2. Calls `lines.push(` ${marker} [${entry.status.padEnd(9)}] ${entry.story.id} — ${entry.reason}`)`.
4. **If** `plan.selectedTestFiles.length`:
   1. Calls `lines.push(` selected tests (${plan.selectedTestFiles.length}): ${plan.selectedTestFile…`.
5. **If** `plan.unmappedChangedFiles.length`:
   1. Calls `lines.push(` unmapped changed files (${plan.unmappedChangedFiles.length}): ${plan.unmap…`.
6. **Loops (for-of)** over `const warning of plan.warnings`:
   1. Calls `lines.push(` warning: ${warning}`)`.
7. Returns ``${lines.join("\n")}\n``.

<details>
<summary>Details & Provenance (`cli.ts:L429-L451`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/cli.ts:429-451` (offsets `15973..16975`, hash `343106a89cf1`)

</details>

### `formatStoryRef` (function)

- **Inputs:** `story: QaStory`
- **Contract (declared/inferred):** Returns `{ id: string; slug: string; spec: string; title: string; line: number; coverage: StoryCoverage; }`

**Execution sequence:**
1. Returns `{ id: story.id, slug: story.slug, spec: story.spec, title: story.title, line: story.line,…`.

<details>
<summary>Details & Provenance (`cli.ts:L453-L462`, status: explained)</summary>

- Raw return type: `{ id: string; slug: string; spec: string; title: string; line: number; coverage: StoryCoverage; }`
- Source span: `packages/vibestack/src/qa/cli.ts:453-462` (offsets `16977..17174`, hash `c45bad734bfc`)

</details>

### `attributeStoryFileOutcome` (function)

- **Inputs:** `planRoot: string`, `specDir: string`, `storyId: string`, `testFile: string`, `batch: QaBatchOutcome | undefined`, `fileRes: QaFileOutcome`, `surgicalFilters: ReadonlyMap<string, SurgicalTestFilter>`, `storiesByTestFile: ReadonlyMap<string, QaStory[]>`, `polyglotStoryTestsCache: Map<string, Map<string, string[]> | undefined>`
- **Contract (declared/inferred):** Returns `{ passed: boolean; durationMs: number; messages: string[]; }`

**Execution sequence:**
1. Stores as `mappedMatchers`: Calls `surgicalFilters.get(testFile)?.storyMatchers.get(storyId)`.
2. Sets `mappedPolyglotTests` to `undefined`.
3. **If** `!mappedMatchers?.length && batch && batch.runnerId !== "vitest"`:
   1. **If** `!polyglotStoryTestsCache.has(testFile)`:
      1. Mutates state: Stores `testFile` → `resolvePolyglotStoryTests( path.join(planRoot, …` in `polyglotStoryTestsCache`.
   2. Mutates state: mappedPolyglotTests = polyglotStoryTestsCache.get(testFile)?.get(storyId).
4. **If** `mappedMatchers?.length || mappedPolyglotTests?.length`:
   1. Stores as `relevant`: Calls `fileRes.assertions.filter((assertion) => mappedMatchers?.length ? mappedMatchers.some((…`.
   2. Stores as `matchedAssertions`: Calls `relevant.filter((assertion) => assertion.status !== "skipped")`.
   3. Stores as `missing`: Calls `mappedMatchers?.filter((matcher) => !matchedAssertions.some((a) => matchesSurgicalBlock…`.
   4. Stores as `missingNames`: Calls `mappedPolyglotTests?.filter((name) => !matchedAssertions.some((a) => matchAssertionToTe…`.
   5. **If** `matchedAssertions.length === 0 || missing?.length || missingNames?.length`:
      1. Sets `expected` to `missing?.map((matcher) => matcher.fullName) ?? missingNames ?? []`.
      2. Returns `{ passed: false, durationMs: 0, messages: [ ...fileRes.messages, `no non-skipped assertio…`.
   6. Stores as `durationMs`: Calls `Math.round(matchedAssertions.reduce((sum, assertion) => sum + assertion.durationMs, 0))`.
   7. Stores as `failures`: Calls `relevant.filter((assertion) => assertion.status !== "passed")`.
   8. Stores as `messages`: Calls `failures.map((assertion) => { if (assertion.status === "skipped") return "skipped linke…`.
   9. **If** `!fileRes.passed && !fileRes.assertions.some((assertion) => assertion.status ===…`:
      1. Calls `messages.push(...(fileRes.messages.length ? fileRes.messages : [`test file failed outsi…`.
   10. Returns `{ passed: messages.length === 0, durationMs, messages }`.
5. Returns `{ passed: fileRes.passed, durationMs: fileRes.durationMs, messages: fileRes.passed ? [] :…`.

<details>
<summary>Details & Provenance (`cli.ts:L464-L527`, status: explained)</summary>

- Raw return type: `{ passed: boolean; durationMs: number; messages: string[]; }`
- Source span: `packages/vibestack/src/qa/cli.ts:464-527` (offsets `17176..20250`, hash `178e12d554e6`)

</details>

### `planQaBatches` (function)

- **Inputs:** `root: string`, `specDir: string`, `testFiles: readonly string[]`, `storiesByTestFile: ReadonlyMap<string, readonly QaStory[]>`
- **Contract (declared/inferred):** Returns `{ plannedBatches: PlannedBatch[]; surgicalFilters: Map<string, SurgicalTestFilter>; }`

**Execution sequence:**
1. Stores as `dirs`: Calls `discoverCodeDirs(root)`.
2. Stores as `rootHasVitestConfig`: Calls `hasVitestConfig(root)`.
3. Sets `surgicalFilters` to `new Map<string, SurgicalTestFilter>()`.
4. Sets `groupedBatches` to `new Map<string, PlannedBatch>()`.
5. Sets `singleFileBatches` to `[]`.
6. **Loops (for-of)** over `const file of testFiles`:
   1. Stores as `rawPrefix`: Calls `longestCodeDirPrefix(file, dirs)`.
   2. Sets `ownerLang` to `ownerConfigFor(root, rawPrefix).lang`.
   3. Stores as `runner`: Calls `selectQaRunner(file, ownerLang)`.
   4. Sets `gradle` to `runner.id === "gradle" ? gradleTarget(root, file) : undefined`.
   5. Sets `prefix` to `gradle ? path.relative(root, gradle.moduleDir).split(path.sep).join("/") : rawPrefix`.
   6. **If** `runner.id === "vitest" && prefix`:
      1. Stores as `candidateDir`: Calls `path.join(root, prefix)`.
      2. **If** `!hasVitestConfig(candidateDir) && rootHasVitestConfig`:
         1. Mutates state: prefix = "".
   7. Sets `ownerDir` to `gradle?.dir ?? (prefix ? path.join(root, prefix) : root)`.
   8. Sets `configPath` to `runner.id === "vitest" ? findSubdirVitestConfig(path.join(root, file), ownerDir) : …`.
   9. Sets `vitestConfigDir` to `configPath ? path.dirname(configPath) : ownerDir`.
   10. Sets `subProject` to `runner.id === "vitest" && isBrowserTestFile(file) && hasBrowserProjectConfig(vitest…`.
   11. Sets `vitestProject` to `subProject === "browser" ? "browser" : undefined`.
   12. **If** `runner.id === "vitest"`:
      1. Sets `storiesInFile` to `storiesByTestFile.get(file) ?? []`.
      2. Stores as `surgical`: Calls `resolveSurgicalTestFilter(path.join(root, file), storiesInFile, specDir, true)`. *(callee intent: Resolve a surgical Vitest `-t` filter for `absTestFile` when every selected story's citations map cleanly to concrete `describe`/`it`/`test` blocks and at least one unselected block exists in the file. Returns `undefined` to safely run the whole file.)*
      3. **If** `surgical`:
         1. Mutates state: Stores `file` → `surgical` in `surgicalFilters`.
      4. **If** `surgical?.pattern`:
         1. Calls `singleFileBatches.push({ key: `single:${runner.id}:${prefix}:${configPath ?? ""}:${subP…`.
         2. **[Opaque expression]** `continue;` (`cli.ts:L591`).
   13. Sets `device` to `runner.id === "gradle" && /(?:^|\/)src\/androidTest\//.test(file)`.
   14. Sets `groupKey` to ``${runner.id}\0${ownerDir}\0${gradle?.task ?? ""}\0${configPath ?? ""}\0${device ? …`.
   15. Stores as `existing`: Calls `groupedBatches.get(groupKey)`.
   16. **If** `existing`:
      1. Calls `existing.files.push(file)`.
      **Otherwise:**
         1. Mutates state: Stores `groupKey` → `{ key: groupKey, runner, prefix, ownerDir, ...(…` in `groupedBatches`.
7. Returns `{ plannedBatches: [ ...[...groupedBatches.values()].sort((a, b) => a.key.localeCompare(b.…`.

<details>
<summary>Details & Provenance (`cli.ts:L540-L619`, status: explained)</summary>

- Raw return type: `{ plannedBatches: PlannedBatch[]; surgicalFilters: Map<string, SurgicalTestFilter>; }`
- Source span: `packages/vibestack/src/qa/cli.ts:540-619` (offsets `20446..23674`, hash `e8ecc17f72cc`)

</details>

### `qaCommands` (function)

- **Inputs:** `cwd: string`, `root: string`, `flags: ParsedFlags`, `tracing: boolean`
- **Contract (declared/inferred):** Returns `{ run: string; trace: string; check: string; }`

**Execution sequence:**
1. Sets `target` to `flags.positionals.length ? " " + shellQuote(root) : ""`.
2. Sets `command` to `target && localBin("vibestack", path.resolve(cwd)) ? "pnpm exec vibestack" : fs.exi…`.
3. Stores as `branch`: Calls `flags.branch?.trim()`.
4. Sets `options` to `target + (branch ? " --branch=" + shellQuote(branch) : "")`.
5. Sets `story` to `flags.story ? " --story=" + shellQuote(flags.story) : ""`.
6. Sets `changed` to `flags.changed || (!flags.all && (tracing || !flags.story)) ? " --changed" : ""`.
7. Sets `selection` to `(flags.all ? " --all" : "") + changed + options + story + (flags.base ? " --base=" …`.
8. Returns `{ run: command + " qa run" + selection, trace: command + " qa trace" + options, check: co…`.

<details>
<summary>Details & Provenance (`cli.ts:L621-L633`, status: explained)</summary>

- Raw return type: `{ run: string; trace: string; check: string; }`
- Source span: `packages/vibestack/src/qa/cli.ts:621-633` (offsets `23676..24660`, hash `28ea3a1ff3a3`)

</details>

### `executeQaRun` (function)

- **Inputs:** `targetRoot: string`, `flags: ParsedFlags`, `cmd: ReturnType<typeof qaCommands>`, `out: (text: string) => void`, `err: (text: string) => void`, `retry?: { plan: QaPlan; started: number }`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Sets `started` to `retry?.started ?? performance.now()`.
2. Sets `plan` to `retry?.plan ?? planQa(targetRoot, { changed: flags.changed, base: flags.base, story…`.
3. Stores as `untested`: Calls `plan.stories.filter((entry) => !entry.story.testFiles.length && (entry.story.srcFiles.l…`.
4. Sets `missing` to `untested.length || (flags.story && (!plan.stories.length || plan.stories.some((e) =…`.
5. Sets `testFiles` to `plan.selectedTestFiles`.
6. **If** `missing && !testFiles.length`:
   1. **If** `flags.json`:
      1. Calls `out(JSON.stringify({ ok: false, ...missing, recorded: [], ranTestFiles: [] }) + "\n")`.
      **Otherwise:**
         1. Calls `err(missing.error + "\nnext: " + missing.next + "\n")`.
   2. Returns `1`.
7. Stores as `runnableStories`: Calls `plan.selectedStories.filter((entry) => entry.story.testFiles.length > 0)`.
8. Sets `verify` to `"Run " + cmd.trace + " and " + cmd.check + " to verify the model and its shell."`.
9. **If** `testFiles.length === 0`:
   1. Stores as `durationMs`: Calls `Math.round(performance.now() - started)`.
   2. Sets `payload` to `{ ok: true, next: verify, skipped: true, durationMs, ranTestFiles: [] as string[], …`.
   3. **If** `flags.json`:
      1. Calls `out(`${JSON.stringify(payload, null, 2)}\n`)`.
      **Otherwise:**
         1. Calls `out(`qa run: skipped test execution (${plan.summary.cached} cached, ${plan.summary.unco…`.
         2. **Loops (for-of)** over `const warning of plan.warnings`:
            1. Calls `err(`warning: ${warning}\n`)`.
         3. Calls `out("next: " + verify + "\n")`.
   4. Returns `0`.
10. Sets `specDir` to `loadConfig(plan.root).spec.dir`.
11. Sets `storiesByTestFile` to `new Map<string, QaStory[]>()`.
12. **Loops (for-of)** over `const entry of runnableStories`:
   1. **Loops (for-of)** over `const testFile of entry.story.testFiles`:
      1. Stores as `list`: Calls `storiesByTestFile.get(testFile)`.
      2. **If** `list`:
         1. Calls `list.push(entry.story)`.
         **Otherwise:**
            1. Mutates state: Stores `testFile` → `[entry.story]` in `storiesByTestFile`.
13. Stores as `{ plannedBatches, surgicalFilters }`: Calls `planQaBatches(plan.root, specDir, testFiles, storiesByTestFile)`.
14. Sets `allFileResults` to `new Map<string, QaFileOutcome>()`.
15. Sets `batchByFile` to `new Map<string, QaBatchOutcome>()`.
16. Sets `runBatch` to `async (batch: PlannedBatch) => { const batchStories = new Map<string, readonly QaSt…`.
17. Stores as `vitestBatches`: Calls `plannedBatches.filter((batch) => batch.runner.id === "vitest")`.
18. Stores as `nodeBatches`: Calls `vitestBatches.filter((batch) => !batch.files.some(isBrowserTestFile))`.
19. Stores as `browserBatches`: Calls `vitestBatches.filter((batch) => batch.files.some(isBrowserTestFile))`.
20. Stores as `polyglotBatches`: Calls `plannedBatches.filter((batch) => batch.runner.id !== "vitest")`.
21. Stores as `nodeConcurrency`: Calls `Math.min(4, Math.max(1, os.availableParallelism()))`.
22. Stores as `browserConcurrency`: Calls `Math.min(2, Math.max(1, Math.floor(os.availableParallelism() / 2)))`.
23. Stores as `polyglotConcurrency`: Calls `Math.min(4, Math.max(1, os.availableParallelism()))`.
24. Stores as `outcomes`: **Runs concurrently**: `pool(nodeBatches, runBatch, nodeConcurrency)`, `pool(browserBatches, runBatch, browserConcurrency)`, `pool(polyglotBatches, runBatch, polyglotConcurrency)`
25. **Loops (for-of)** over `const { batch, outcome } of outcomes.flat()`:
   1. **Loops (for-of)** over `const file of batch.files`:
      1. Mutates state: Stores `file` → `outcome` in `batchByFile`.
   2. **Loops (for-of)** over `const [file, res] of outcome.fileResults`:
      1. Mutates state: Stores `file` → `res` in `allFileResults`.
26. Sets `receiptInputs` to `[]`.
27. Sets `evidence` to `[]`.
28. Sets `polyglotStoryTestsCache` to `new Map<string, Map<string, string[]> | undefined>()`.
29. Sets `failedCount` to `0`.
30. **Loops (for-of)** over `const entry of runnableStories`:
   1. Sets `storyMessages` to `[]`.
   2. Sets `runnerRemediations` to `new Set<string>()`.
   3. Sets `storyPassed` to `true`.
   4. Sets `storyDurationMs` to `0`.
   5. **Loops (for-of)** over `const testFile of entry.story.testFiles`:
      1. **If** `!entry.story.journeyFiles.includes(testFile)`:
         1. Mutates state: storyPassed = false.
         2. Calls `storyMessages.push("No active journey cites " + entry.story.id + " in " + testFile + ".…`.
      2. Stores as `batch`: Calls `batchByFile.get(testFile)`.
      3. **If** `batch?.remediation`:
         1. Calls `runnerRemediations.add(batch.remediation)`.
      4. Stores as `fileRes`: Calls `allFileResults.get(testFile)`.
      5. **If** `!fileRes || batch?.timedOut`:
         1. Mutates state: storyPassed = false.
         2. Sets `runnerLabel` to `!batch || batch.runnerId === "vitest" ? "Vitest" : batch.runnerId`.
         3. Stores as `fallbackMsg`: Calls ``${batch?.stderr ?? ""}\n${batch?.stdout ?? ""}`.trim().slice(-2000)`.
         4. Sets `prefix` to `batch?.timedOut ? `${runnerLabel} batch timed out after ${batch.timeoutMs}ms. For l…`.
         5. Sets `message` to `fallbackMsg ? `${prefix}: ${fallbackMsg}` : prefix`.
         6. **If** `batch?.timedOut`:
            1. Calls `storyMessages.unshift(message)`.
            **Otherwise:**
               1. Calls `storyMessages.push(message)`.
         7. **If** `!fileRes`:
            1. **[Opaque expression]** `continue;` (`cli.ts:L771`).
      6. Stores as `attributed`: Calls `attributeStoryFileOutcome( plan.root, specDir, entry.story.id, testFile, batch, fileRes…`.
      7. Mutates state: storyDurationMs += attributed.durationMs.
      8. **If** `!attributed.passed`:
         1. Mutates state: storyPassed = false.
         2. Calls `storyMessages.push(...attributed.messages)`.
      9. **If** `batch && !batch.timedOut && (batch.exitCode !== 0 || batch.reportSuccess === fa…`:
         1. Mutates state: storyPassed = false.
         2. Stores as `tail`: Calls ``${batch.stderr}\n${batch.stdout}`.trim().slice(-2000)`.
         3. Sets `prefix` to ``${batch.runnerId} batch exited with code ${batch.exitCode} (${testFile})``.
         4. Calls `storyMessages.push(tail ? `${prefix}: ${tail}` : prefix)`.
   6. **If** `!storyPassed`:
      1. Stores as `remediation`: Calls `detectMissingPrebuildRemediation(storyMessages)`.
      2. **If** `remediation`:
         1. Calls `runnerRemediations.add(remediation)`.
      3. **Loops (for-of)** over `const rem of runnerRemediations`:
         1. **If** `!storyMessages.includes(rem)`:
            1. Calls `storyMessages.push(rem)`.
   7. Sets `evidenceDir` to `undefined`.
   8. **If** `!storyPassed`:
      1. Mutates state: Increments `failedCount`.
      2. Stores as `written`: Calls `writeEvidenceBundle(plan.root, entry.story.slug, { storyId: entry.story.id, status: "fa…`.
      3. Mutates state: evidenceDir = written.evidenceDir.
      4. Calls `evidence.push({ storyId: entry.story.id, summaryPath: written.summaryPath })`.
   9. Calls `receiptInputs.push({ storyId: entry.story.id, fingerprint: entry.fingerprint, status: s…`.
31. Stores as `refreshed`: Calls `planQa(plan.root, { all: true, branch: plan.branch })`.
32. Sets `current` to `new Map(refreshed.stories.map((entry) => [entry.story.id, entry]))`.
33. **If** `!retry && !failedCount && plannedBatches.some((batch) => batch.runner.id === "c…`:
   1. Stores as `changed`: Calls `runnableStories.filter((entry) => current.get(entry.story.id)?.fingerprint !== entry.fi…`.
   2. Sets `newLocks` to `new Set<string>()`.
   3. **Loops (for-of)** over `const entry of changed`:
      1. **Loops (for-of)** over `const file of current.get(entry.story.id)?.trackedFiles ?? []`:
         1. **If** `path.basename(file) === "Cargo.lock" && !entry.trackedFiles.includes(file) && e…`:
            1. Calls `newLocks.add(path.join(plan.root, file))`.
   4. **If** `newLocks.size`:
      1. Stores as `memo`: Calls `createQaFingerprintMemo(readSpecs(plan.root), plan.root)`.
      2. **Loops (for-of)** over `const lock of newLocks`:
         1. Mutates state: Stores `lock` → `false` in `memo.fileExists`.
      3. **If** `changed.every((entry) => { const fresh = current.get(entry.story.id); return fr…`:
         1. **Loops (for-of)** over `const entry of changed`:
            1. Mutates state: entry.fingerprint = current.get(entry.story.id)!.fingerprint.
         2. Returns result of: Calls `executeQaRun(targetRoot, flags, cmd, out, err, { plan, started })`.
34. **Loops (for-of)** over `const input of receiptInputs`:
   1. **If** `current.get(input.storyId)?.fingerprint !== input.fingerprint && input.status =…`:
      1. Mutates state: input.status = "fail".
      2. Mutates state: input.note = "QA inputs changed during the run. Run " + cmd.run + " agai….
      3. Mutates state: Increments `failedCount`.
35. Stores as `recorded`: Calls `recordQaReceipts(plan.root, receiptInputs)`.
36. Stores as `durationMs`: Calls `Math.round(performance.now() - started)`.
37. Sets `ok` to `failedCount === 0 && !missing`.
38. Sets `next` to `missing?.next ?? (ok ? verify : "Inspect the failed stories, repair their links or …`.
39. Sets `payload` to `{ ok, next, error: missing?.error, skipped: false, durationMs, ranTestFiles: testFi…`.
40. **If** `flags.json`:
   1. Calls `out(`${JSON.stringify(payload, null, 2)}\n`)`.
   **Otherwise:**
      1. Sets `passedCount` to `recorded.length - failedCount`.
      2. **If** `missing`:
         1. Calls `err(missing.error + "\n")`.
      3. Calls `out(`qa run: ${passedCount}/${recorded.length} stories passed (${testFiles.length} test…`.
      4. **Loops (for-of)** over `const warning of plan.warnings`:
         1. Calls `err(`warning: ${warning}\n`)`.
      5. **Loops (for-of)** over `const receipt of recorded`:
         1. **If** `receipt.status === "fail" && receipt.note`:
            1. Calls `err(" ✗ " + receipt.storyId + " " + receipt.note + "\n")`.
      6. **Loops (for-of)** over `const item of evidence`:
         1. Calls `out(` ✗ ${item.storyId} — evidence: ${item.summaryPath}\n`)`.
      7. Calls `out("next: " + next + "\n")`.
41. Returns `ok ? 0 : 1`.

<details>
<summary>Details & Provenance (`cli.ts:L635-L900`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/qa/cli.ts:635-900` (offsets `24662..36247`, hash `7e7a278763fc`)

</details>

### `runQaCommand` (exported function)

- **Author intent (jsdoc):** CLI handler for `vibestack qa <plan|run|record|status|clean>`. Returns the process exit code (0 on success, 1 on failure/invalid usage).
- **Inputs:** `args: readonly string[]`, `root: any`, `io: QaCliIo`
- **Contract (declared/inferred):** Asynchronously returns `Promise<number>`

**Execution sequence:**
1. Sets `out` to `io.stdout ?? ((text: string) => { process.stdout.write(text); })`.
2. Sets `err` to `io.stderr ?? ((text: string) => { process.stderr.write(text); })`.
3. Sets `[subcommand, ...rest]` to `args`.
4. Stores as `wantsJson`: Calls `args.includes("--json")`.
5. Sets `fail` to `(message: string, next = "check the project path and arguments with `vibestack qa -…`.
6. **If** `!subcommand || subcommand === "help" || subcommand === "--help" || subcommand =…`:
   1. Calls `out(`${QA_USAGE}\n`)`.
   2. Returns `0`.
7. Sets `flags` to `undefined`.
8. **Runs protected scope** with failure handling:
   1. Mutates state: flags = parseFlags(rest).
   **On failure** (`error (error)`):
      1. Returns result of: Calls `fail(error instanceof Error ? error.message : String(error))`.
9. **If** `flags.positionals.length > 1`:
   1. Returns result of: Calls `fail("qa takes a single project directory")`.
10. **If** `flags.story !== undefined && !flags.story.trim()`:
   1. Returns result of: Calls `fail("--story requires a nonempty query")`.
11. Sets `targetRoot` to `flags.positionals[0] ? path.resolve(root, flags.positionals[0]) : path.resolve(root)`.
12. **Runs protected scope** with failure handling:
   1. **If** `!fs.statSync(targetRoot, { throwIfNoEntry: false })?.isDirectory()`:
      1. Returns result of: Calls `fail("no project directory at " + targetRoot)`.
   2. Stores as `cmd`: Calls `qaCommands(root, targetRoot, flags, subcommand === "trace")`.
   3. Sets `{ run, check, trace }` to `cmd`.
   4. Sets `noMatch` to `() => fail("no story matches " + flags.story, "Run `" + trace + "` to list the exac…`.
   5. **If** `subcommand === "trace"`:
      1. Stores as `dirs`: Calls `discoverCodeDirs(targetRoot)`.
      2. Stores as `markup`: Calls `readStoryMarkup(targetRoot, dirs)`.
      3. Stores as `specs`: Calls `readSpecs(targetRoot)`.
      4. Stores as `rows`: Calls `citations(targetRoot, dirs)`.
      5. Stores as `all`: Calls `discoverStories(targetRoot, { markup, specs, citations: rows })`.
      6. Sets `selected` to `flags.story ? findStories(all, flags.story) : all`.
      7. **If** `flags.story && !selected.length`:
         1. Returns result of: Calls `noMatch()`.
      8. Sets `invalid` to `new Set<string>()`.
      9. Sets `problems` to `[...missingCitations(specs, rows), ...storyLinkProblems(targetRoot, all, markup, tr…`.
      10. Stores as `memo`: Calls `createQaFingerprintMemo(specs, targetRoot)`.
      11. Mutates state: memo.codeDirs = dirs.
      12. Stores as `{ assess }`: Calls `qaEvidence(targetRoot, flags.branch?.trim() || undefined)`.
      13. Sets `verification` to `(story: QaStory) => { const { fingerprint, unresolvedInput } = computeStoryFingerpr…`.
      14. Stores as `targets`: Calls `citationTargets(specs)`.
      15. Stores as `stories`: Calls `selected.map((story) => ({ qa: verification(story), id: story.id, line: story.line, own…`.
      16. Sets `summary` to `{ total: stories.length, linked: stories.filter((story) => story.links === "linked"…`.
      17. Sets `next` to `problems.length ? "Fix the named links, then rerun " + cmd.trace + " and " + cmd.ch…`.
      18. **If** `flags.json`:
         1. Calls `out(JSON.stringify({ ok: !problems.length, problems, summary, stories, next }, null, 2)…`.
         **Otherwise:**
            1. **Loops (for-of)** over `const story of stories`:
               1. Calls `out(story.id + " (" + story.lang + ", " + story.module + ")\n")`.
               2. Calls `out(" QA " + story.qa.status + " (" + story.qa.reason + ")\n")`.
               3. **Loops (for-of)** over `const mark of story.bindings`:
                  1. Calls `out(" " + mark.file + ":" + mark.line + (mark.quint ? " → " + mark.quint : "") + "\n")`.
               4. **Loops (for-of)** over `const rule of story.rules`:
                  1. Calls `out(" " + rule.line + " " + rule.key + " → " + (rule.definitions.join(", ") || (rule.fo…`.
               5. **If** `story.driverFiles.length`:
                  1. Calls `out(" drivers " + story.driverFiles.join(", ") + "\n")`.
               6. **If** `story.traceFiles.length`:
                  1. Calls `out(" traces " + story.traceFiles.join(", ") + "\n")`.
               7. Calls `out(" source " + (story.srcFiles.join(", ") || "no shell citation") + "\n tests " + (st…`.
            2. **Loops (for-of)** over `const problem of problems`:
               1. Calls `err("✗ " + problem + "\n")`.
            3. Calls `out(summary.linked + "/" + summary.total + " linked, " + summary.passing + " linked and…`.
            4. Calls `out("next: " + next + "\n")`.
      19. Returns `problems.length ? 1 : 0`.
   6. **If** `subcommand === "plan"`:
      1. Stores as `plan`: Calls `planQa(targetRoot, { changed: flags.changed, base: flags.base, story: flags.story, all:…`.
      2. **If** `flags.story && !plan.stories.length`:
         1. Returns result of: Calls `noMatch()`.
      3. Sets `next` to `plan.stories.some((entry) => entry.story.testFiles.length) ? "Run `" + run + "` to …`.
      4. **If** `flags.json`:
         1. Calls `out(`${JSON.stringify({ ok: true, next, ...serializePlan(plan, flags.summary) }, null, …`.
         **Otherwise:**
            1. Calls `out(formatPlanText(plan, "qa plan", flags.summary))`.
            2. Calls `out("next: " + next + "\n")`.
      5. Returns `0`.
   7. **If** `subcommand === "status"`:
      1. Stores as `plan`: Calls `planQa(targetRoot, { all: true, branch: flags.branch })`.
      2. Sets `covered` to `plan.stories.filter((e) => e.story.coverage === "covered").length`.
      3. Sets `uncovered` to `plan.stories.length - covered`.
      4. Sets `next` to `uncovered ? "Run `" + trace + "` and inspect the uncovered stories." : "Run `" + ru…`.
      5. Sets `payload` to `{ ok: true, next, coverage: { covered, uncovered, total: plan.stories.length }, ...…`.
      6. **If** `flags.json`:
         1. Calls `out(`${JSON.stringify(payload, null, 2)}\n`)`.
         **Otherwise:**
            1. Calls `out(formatPlanText(plan, `qa status (${covered}/${plan.stories.length} stories covered)…`.
            2. Calls `out("next: " + next + "\n")`.
      7. Returns `0`.
   8. **If** `subcommand === "clean"`:
      1. Stores as `result`: Calls `clearQaCache(targetRoot)`.
      2. **If** `flags.json`:
         1. Calls `out(`${JSON.stringify({ ok: true, ...result }, null, 2)}\n`)`.
         **Otherwise:**
            1. Calls `out(result.removed ? `cleared QA cache: ${result.path}\n` : `QA cache already clean: ${…`.
      3. Returns `0`.
   9. **If** `subcommand === "record"`:
      1. **If** `!flags.story?.trim()`:
         1. Returns result of: Calls `fail("record requires --story <id-or-query>")`.
      2. **If** `flags.status !== "pass" && flags.status !== "fail"`:
         1. Returns result of: Calls `fail("record requires --status <pass|fail>")`.
      3. Stores as `stories`: Calls `discoverStories(targetRoot)`.
      4. Stores as `matches`: Calls `findStories(stories, flags.story)`.
      5. **If** `matches.length === 0`:
         1. Returns result of: Calls `fail(`no story matched "${flags.story}"`)`.
      6. **If** `matches.length > 1`:
         1. Returns result of: Calls `fail(`multiple stories matched "${flags.story}": ${matches.map((m) => m.id).join(", ")}…`.
      7. Sets `story` to `matches[0]`.
      8. Stores as `fp`: Calls `computeStoryFingerprint(targetRoot, story)`.
      9. Stores as `receipt`: Calls `recordQaReceipt(targetRoot, { storyId: story.id, fingerprint: fp.fingerprint, status: f…`.
      10. **If** `flags.json`:
         1. Calls `out(`${JSON.stringify({ ok: true, story: formatStoryRef(story), receipt }, null, 2)}\n`)`.
         **Otherwise:**
            1. Calls `out(`recorded [${receipt.status}] ${story.id} (${receipt.fingerprint.slice(0, 12)})\n`)`.
      11. Returns `0`.
   10. **If** `subcommand === "run"`:
      1. Returns result of: Awaits `executeQaRun(targetRoot, flags, cmd, out, err)`.
   11. Returns result of: Calls `fail(`unknown qa command: ${subcommand}`)`.
   **On failure** (`error (error)`):
      1. Returns result of: Calls `fail(error instanceof Error ? error.message : String(error))`.

<details>
<summary>Details & Provenance (`cli.ts:L906-L1097`, status: explained)</summary>

- Raw return type: `Promise<number>`
- Source span: `packages/vibestack/src/qa/cli.ts:906-1097` (offsets `36400..46371`, hash `f9ff8703596d`)

</details>
