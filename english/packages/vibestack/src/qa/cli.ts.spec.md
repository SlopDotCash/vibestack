# cli.ts

*Source: [packages/vibestack/src/qa/cli.ts](../../../../../packages/vibestack/src/qa/cli.ts) · TypeScript · rev `4e50b6e14baa`*

## Types & Contracts

- **`QaCliIo`** *(interface)* — `stdout?: (text: string) => void`, `stderr?: (text: string) => void` · [cli.ts:41–44](../../../../../packages/vibestack/src/qa/cli.ts#L41-L44)
- **`ParsedFlags`** *(interface)* — `json: boolean`, `summary: boolean`, `changed?: boolean`, `all: boolean`, `noCache: boolean`, `base?: string`, `story?: string`, `status?: string`, `evidence?: string`, `note?: string`, `branch?: string`, `positionals: string[]` · [cli.ts:75–88](../../../../../packages/vibestack/src/qa/cli.ts#L75-L88)
- **`TestRange`** *(type)* — { first: TS.LineAndCharacter; last: TS.LineAndCharacter } · [cli.ts:195](../../../../../packages/vibestack/src/qa/cli.ts#L195)
- **`ParsedTestBlock`** *(interface)* — `runnerName: string`, `dynamic: boolean`, `source: TestRange`, `start: number`, `end: number` · [cli.ts:197–203](../../../../../packages/vibestack/src/qa/cli.ts#L197-L203)
- **`SurgicalBlockMatcher`** *(interface)* — `kind: "describe" | "test"`, `fullName: string`, `names?: readonly string[]`, `range?: TestRange` · [cli.ts:205–210](../../../../../packages/vibestack/src/qa/cli.ts#L205-L210)
- **`SurgicalTestFilter`** *(interface)* — `pattern: string`, `storyBlocks: Map<string, string[]>`, `storyMatchers: Map<string, SurgicalBlockMatcher[]>` · [cli.ts:248–252](../../../../../packages/vibestack/src/qa/cli.ts#L248-L252)
- **`PlannedBatch`** *(interface)* — `key: string`, `runner: QaRunner`, `prefix: string`, `ownerDir: string`, `configPath?: string`, `subProject?: string`, `files: string[]`, `testNamePattern?: string` · [cli.ts:529–538](../../../../../packages/vibestack/src/qa/cli.ts#L529-L538)

## Behavior

### `QA_USAGE`

*Returns `"usage: vibestack qa <command> [options]\n\nStory-driven cached QA engine keyed to spec/**/*.md stories.\n\n trace [--story <query>] [--branch <name>] [--json]\n Trace prototype a…`.*

Sets `QA_USAGE` to ``usage: vibestack qa <command> [options] Story-driven cached QA engine keyed to spe…`.

*Source: [cli.ts:46–73](../../../../../packages/vibestack/src/qa/cli.ts#L46-L73)*

### `parseFlags(args)`

*Takes `args` (`readonly string[]`); returns `ParsedFlags`.*

- Sets `out` to `{ json: false, summary: false, all: false, noCache: false, positionals: [] }`.
- **For let i = 0; i < args.length; i++:**
  - Sets `arg` to `args[i]`.
  - **If** `arg` is "--":
    - Appends `...args.slice(i + 1)` to `out.positionals`.
    - Exits the loop.
  - **If** `Object.hasOwn(SWITCH_KEYS, arg)`:
    - Updates `out[SWITCH_KEYS[arg]] = true`.
    - Skips to the next iteration.
  - Sets `eqIdx` to `arg.indexOf("=")` when `arg` starts with `"--"`, otherwise `-1`.
  - **If** `eqIdx` exceeds `2`:
    - Calls `arg.slice(0, eqIdx)` (as `flagName`).
    - Sets `key` to `VALUE_FLAG_KEYS[flagName]`.
    - Throws `Error` (``unknown option: ${flagName}``) if `key` is missing or false.
    - Updates `out[key] = arg.slice(eqIdx + 1)`.
    - Skips to the next iteration.
  - **If** `Object.hasOwn(VALUE_FLAG_KEYS, arg)`:
    - Sets `value` to `args[i + 1]`.
    - Sets `flag` to `value?.split("=", 1)[0]`.
    - Throws `Error` (``${arg} requires a value``) if `value` is missing or `flag` is "--" or `Object.hasOwn(SWITCH_KEYS, flag)` or `Object.hasOwn(VALUE_FLAG_KEYS, flag)`.
    - Updates `out[VALUE_FLAG_KEYS[arg]] = value`.
    - Updates `i += 1`.
    - Skips to the next iteration.
  - Throws `Error` (``unknown option: ${arg}``) if `arg` starts with `"-"`.
  - Appends `arg` to `out.positionals`.
- Returns `out`.

*Source: [cli.ts:107–145](../../../../../packages/vibestack/src/qa/cli.ts#L107-L145)*

### `isBrowserTestFile(file)`

*Takes `file` (`string`); returns `boolean`.*

Returns the result of `BROWSER_TEST_FILE_RE.test(file)`.

*Source: [cli.ts:149–151](../../../../../packages/vibestack/src/qa/cli.ts#L149-L151)*

### `findVitestConfig(dir)`

*Takes `dir` (`string`); returns `string | undefined`.*

- **For each `name` in `VITEST_CONFIG_NAMES`:**
  - Calls `path.join(dir, name)` (as `candidate`).
  - Returns `candidate` if `fs.existsSync(candidate)`.
- Returns `undefined`.

*Source: [cli.ts:153–159](../../../../../packages/vibestack/src/qa/cli.ts#L153-L159)*

### `findSubdirVitestConfig(absFile, ownerDir)`

*Takes `absFile` (`string`) and `ownerDir` (`string`); returns `string | undefined`.*

- Calls `path.resolve(ownerDir)` (as `resolvedOwner`).
- Calls `path.dirname(path.resolve(absFile))` (as `dir`).
- **For dir !== resolvedOwner:**
  - Calls `path.relative(resolvedOwner, dir)` (as `rel`).
  - Returns `undefined` if `rel` is missing or false or `rel` starts with `".."` or `path.isAbsolute(rel)`.
  - **For each `name` in `SUBDIR_VITEST_CONFIG_NAMES`:**
    - Calls `path.join(dir, name)` (as `candidate`).
    - Returns `candidate` if `fs.existsSync(candidate)`.
  - Calls `path.dirname(dir)` (as `parent`).
  - Returns `undefined` if `parent` is `dir`.
  - Updates `dir = parent`.
- Returns `undefined`.

*Source: [cli.ts:161–176](../../../../../packages/vibestack/src/qa/cli.ts#L161-L176)*

### `hasVitestConfig(dir)`

*Takes `dir` (`string`); returns `boolean`.*

Returns `findVitestConfig(dir) !== undefined`.

*Source: [cli.ts:178–180](../../../../../packages/vibestack/src/qa/cli.ts#L178-L180)*

### `hasBrowserProjectConfig(dir)`

*Takes `dir` (`string`); returns `boolean`.*

- Calls `findVitestConfig(dir)` (as `cfg`).
- Returns `false` if `cfg` is missing or false.
- **Tries the following:**
  - Calls `fs.readFileSync(cfg, "utf8")` (as `text`).
  - Returns `text.includes("vibestack/testing/vitest") || /\bname\s*:\s*["']browser["']/.test(text) ||…`.
  **On failure:**
    - Returns `false`.

*Source: [cli.ts:182–193](../../../../../packages/vibestack/src/qa/cli.ts#L182-L193)*

### `parseTestBlocks(filePath, text, tokens, registrations, statements)`

*Accepts props `filePath` (`string`), `text` (`string`), `tokens`, `registrations`, and `statements`; returns `{ blocks: ParsedTestBlock[]; hasDynamicBlock: boolean; }`.*

- Calls `tsApi()` (as `ts`).
- Calls `ts.createSourceFile(filePath, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TS)` (as `source`).
- Sets `blocks` to `[]`.
- Sets `suites` to `[]`.
- Calls `ts.createScanner(ts.ScriptTarget.Latest, true)` (as `scanner`).
- Sets `statement` to `0`.
- **For each `{ from, open, to, suite }` in `registrations`:**
  - **For statement < statements.length && statements[statement].to <…:**
    - Increments `statement`.
  - Sets `enclosing` to `statements[statement]`.
  - Sets `firstInStatement` to `enclosing && enclosing.from <= from && to <= enclosing.to`.
  - Sets `start` to `tokens[firstInStatement ? enclosing.from : from].pos`.
  - If `firstInStatement`, increments `statement`.
  - Sets `end` to `tokens[to].start + tokens[to].text.length`.
  - Calls `source.getLineAndCharacterOfPosition(tokens[from].start)` (as `first`).
  - **For suites.length && start >= suites.at(-1)!.end:**
    - Calls `suites.pop()`.
  - Calls `suites.at(-1)` (as `parent`).
  - Sets `arg` to `tokens[open + 1]`.
  - Calls `scanner.setText(arg?.text ?? "")`.
  - Calls `scanner.scan()` (as `kind`).
  - Sets `literal` to `kind === ts.SyntaxKind.StringLiteral || kind === ts.SyntaxKind.NoSubstitutionTempla…`.
  - Sets `title` to `literal && !scanner.isUnterminated() && [",", ")"].includes(tokens[open + 2]?.text)…`.
  - Sets `names` to `[...parent?.names ?? [], title ?? "test at line " + (first.line + 1)]`.
  - Sets `dynamic` to `Boolean(parent?.dynamic) || title === undefined || tokens.slice(from, open).some((t…`.
  - Sets `block` to `{ kind: suite ? "describe" : "test", names, fullName: names.join(" "), runnerName: …`.
  - Appends `block` to `blocks`.
  - If `suite`, appends `block` to `suites`.
- Returns `{ blocks, hasDynamicBlock: blocks.some((block) => block.dynamic) }`.

*Source: [cli.ts:212–246](../../../../../packages/vibestack/src/qa/cli.ts#L212-L246)*

### `formatSurgicalAnchor(block)`

*Takes `block` (`ParsedTestBlock`); returns `string`.*

Returns `"^" + escapeRegex(block.runnerName) + (block.kind === "describe" ? " > " : "$")`.

*Source: [cli.ts:254–256](../../../../../packages/vibestack/src/qa/cli.ts#L254-L256)*

### `matchesSurgicalBlock(assertion, block)`

*Takes `assertion` (`QaAssertionResult`) and `block` (`SurgicalBlockMatcher`); returns `boolean`.*

- **If** `block.range`:
  - Returns `false` if `assertion.location` is missing or false.
  - Sets `{ first, last }` to `block.range`.
  - Sets `line` to `assertion.location.line - 1`.
  - Sets `column` to `assertion.location.column - 1`.
  - Returns `(line > first.line || line === first.line && column >= first.character) && (line < last.l…`.
- **If** `block.names` and `assertion.ancestorTitles`:
  - Sets `names` to `[...assertion.ancestorTitles, assertion.title]`.
  - Sets `rightLength` to `names.length === block.names.length` when `block.kind` is "test", otherwise `names.length > block.…`.
  - Returns `rightLength && block.names.every((name, i) => names[i] === name)`.
- Calls `assertion.fullName.trim()` (as `name`).
- Returns `name === block.fullName` if `block.kind` is "test".
- Returns `name === block.fullName || (name.startsWith(block.fullName) && /^\s/.test(name.slice(bloc…`.

*Source: [cli.ts:258–277](../../../../../packages/vibestack/src/qa/cli.ts#L258-L277)*

### `resolveSurgicalTestFilter(absTestFile, selectedStories, specDir?, forAttribution?)`

Resolve a surgical Vitest `-t` filter for `absTestFile` when every selected story's citations map cleanly to concrete `describe`/`it`/`test` blocks and at least one unselected block exists in the file. Returns `undefined` to safely run the whole file.

*Takes `absTestFile` (`string`), `selectedStories` (`readonly QaStory[]`), optional `specDir` (`string`), and optional `forAttribution` (`boolean`); returns `SurgicalTestFilter | undefined`.*

- Returns `undefined` if `selectedStories` is empty or `!fs.existsSync(absTestFile)`.
- Sets `text` to `undefined`.
- Tries to updates `text = fs.readFileSync(absTestFile, "utf8")`; if that fails, returns `undefined`.
- Calls `tokenize(text, absTestFile)` (as `tokens`).
- Returns `undefined` if `tokens` is missing or false.
- Sets `script` to `{ tokens, ...scriptTests(tokens) }`.
- Calls `parseTestBlocks(absTestFile, text, script)` (as `{ blocks, hasDynamicBlock }`).
- Sets `wholeFile` to `blocks.length < 2 || hasDynamicBlock`.
- Returns `undefined` if `wholeFile` and `forAttribution` is missing or false.
- Calls `fileCitationSpans(absTestFile, text, specDir, script)` (as `citations`).
- Returns `undefined` if `citations.length` is missing or false.
- Sets `storyIdsByTarget` to `new Map<string, string[]>()`.
- Sets `addTarget` to `(targetKey: string, storyId: string) => { const list = storyIdsByTarget.get(targetK…`.
- **For each `story` in `selectedStories`:**
  - **For each `title` in `story.citationHeadings`:**
    - Calls `addTarget(`${story.spec}\0${title}`, story.id)`.
- Sets `storyBlocks` to `new Map<string, Set<string>>()`.
- Sets `storyMatchers` to `new Map<string, Map<string, SurgicalBlockMatcher>>()`.
- **For each `story` in `selectedStories`:**
  - Saves `story.id` in `storyBlocks`.
  - Saves `story.id` in `storyMatchers`.
- Sets `selectedBlocks` to `new Set<ParsedTestBlock>()`.
- Sets `seenNames` to `new Set<string>()`.
- Sets `duplicateNames` to `new Set<string>()`.
- **For each `block` in `blocks`:**
  - If `seenNames` already contains `block.runnerName`, calls `duplicateNames.add(block.runnerName)`.
  - Calls `seenNames.add(block.runnerName)`.
- **For each `{ citation: row, start, end }` in `citations`:**
  - Calls `storyIdsByTarget.get(citationKey(row))` (as `matchedStoryIds`).
  - If `!matchedStoryIds?.length`, skips to the next iteration.
  - Calls `blocks.findLast((block) => block.start <= start && end <= block.end)` (as `targetBlock`).
  - **If** `targetBlock` is missing or false:
    - Returns `undefined` if `forAttribution` is missing or false.
    - Updates `wholeFile = true`.
    - Skips to the next iteration.
  - Calls `selectedBlocks.add(targetBlock)`.
  - Sets `{ kind, fullName, names, source, dynami…` to `targetBlock`.
  - Sets `matcher` to `{ kind, fullName, range: source }` when `dynamic` or `duplicateNames` already contains `runnerName`, otherwise `{ k…`.
  - **For each `storyId` in `matchedStoryIds`:**
    - Calls `storyBlocks.get(storyId)!.add(targetBlock.fullName)`.
    - Saves `String(targetBlock.start)` in `storyMatchers.get(storyId)!`.
- If `[...storyBlocks.values()].some((set) => set.size === 0)`, updates `wholeFile = true`.
- Sets `isCoveredBySelected` to `(candidate: ParsedTestBlock): boolean => { for (const sel of selectedBlocks) { if (…`.
- Calls `blocks.some((b) => !isCoveredBySelected(b))` (as `hasUnselectedBlock`).
- Returns `undefined` if `wholeFile` or `hasUnselectedBlock` is missing or false and `forAttribution` is missing or false.
- Returns `undefined` if `selectedBlocks.size` is `0`.
- Sets `pattern` to `""` when `wholeFile` or `hasUnselectedBlock` is missing or false, otherwise `[...new Set([...selectedBlocks].map(formatS…`.
- Returns `{ pattern, storyBlocks: new Map([...storyBlocks.entries()].map(([id, set]) => [id, [...se…`.

*Source: [cli.ts:284–378](../../../../../packages/vibestack/src/qa/cli.ts#L284-L378)*

### `summarizeStoryForJson(entry)`

*Takes `entry` (`QaPlanEntry`); returns `{ receipt?: QaReceipt | undefined; id: string; slug: string; spec: string; title: string; line: number; coverage: StoryCoverage; status: QaStoryPlanStatus; selected: boolean; fing…`.*

Returns `{ id: entry.story.id, slug: entry.story.slug, spec: entry.story.spec, title: entry.story.…`.

*Source: [cli.ts:380–404](../../../../../packages/vibestack/src/qa/cli.ts#L380-L404)*

### `serializePlan(plan, compact?)`

*Takes `plan` (`QaPlan`) and optional `compact` (`boolean`); returns `{ selectedStoryIds: string[]; summary: { total: number; cached: number; stale: number; failed: number; new: number; uncovered: number; selected: number; }; selectedTestFiles: stri…`.*

Sets `base` to `{ root: plan.root, branch: plan.branch, defaultBranch: plan.defaultBranch, changedF…`, returns `{ ...base, selectedStoryIds: plan.selectedStories.map((entry) => entry.story.id), }` if `compact`, and returns `{ ...base, stories: plan.stories.map(summarizeStoryForJson), }`.

*Source: [cli.ts:406–427](../../../../../packages/vibestack/src/qa/cli.ts#L406-L427)*

### `formatPlanText(plan, title, compact?)`

*Takes `plan` (`QaPlan`), `title` (`string`), and optional `compact` (`boolean`); returns `string`.*

- Sets `{ summary }` to `plan`.
- Sets `lines` to `[ `${title} (branch: ${plan.branch})`, ` stories: ${summary.total} total | ${summar…`.
- **If** `compact` is missing or false:
  - **For each `entry` in `plan.stories`:**
    - Sets `marker` to `"*"` when `entry.selected`, otherwise `" "`.
    - Appends `` ${marker} [${entry.status.padEnd(9)}] ${entry.story.id} —…` to `lines`.
- If `plan.selectedTestFiles.length`, appends `` selected tests (${plan.selectedTestFiles.length}): ${plan…` to `lines`.
- If `plan.unmappedChangedFiles.length`, appends `` unmapped changed files (${plan.unmappedChangedFiles.lengt…` to `lines`.
- **For each `warning` in `plan.warnings`:**
  - Appends `` warning: ${warning}`` to `lines`.
- Returns ``${lines.join("\n")}\n``.

*Source: [cli.ts:429–451](../../../../../packages/vibestack/src/qa/cli.ts#L429-L451)*

### `formatStoryRef(story)`

*Takes `story` (`QaStory`); returns `{ id: string; slug: string; spec: string; title: string; line: number; coverage: StoryCoverage; }`.*

Returns `{ id: story.id, slug: story.slug, spec: story.spec, title: story.title, line: story.line,…`.

*Source: [cli.ts:453–462](../../../../../packages/vibestack/src/qa/cli.ts#L453-L462)*

### `attributeStoryFileOutcome(planRoot, specDir, storyId, testFile, batch, fileRes, surgicalFilters, storiesByTestFile, polyglotStoryTestsCache)`

*Takes `planRoot` (`string`), `specDir` (`string`), `storyId` (`string`), `testFile` (`string`), `batch` (`QaBatchOutcome | undefined`), `fileRes` (`QaFileOutcome`), `surgicalFilters` (`ReadonlyMap<string, SurgicalTestFilter>`), `storiesByTestFile` (`ReadonlyMap<string, QaStory[]>`), and `polyglotStoryTestsCache` (`Map<string, Map<string, string[]> | undefined>`); returns `{ passed: boolean; durationMs: number; messages: string[]; }`.*

- Calls `surgicalFilters.get(testFile)?.storyMatchers.get(storyId)` (as `mappedMatchers`).
- Sets `mappedPolyglotTests` to `undefined`.
- **If** `!mappedMatchers?.length` and `batch` and `batch.runnerId` is not "vitest":
  - If `polyglotStoryTestsCache` does not contain `testFile`, saves `testFile` in `polyglotStoryTestsCache`.
  - Updates `mappedPolyglotTests = polyglotStoryTestsCache.get(testFile)?.get(storyId)`.
- **If** `mappedMatchers?.length` or `mappedPolyglotTests?.length`:
  - Calls `fileRes.assertions.filter((assertion) => mappedMatchers?.length ? mappedMatchers.some((…` (as `relevant`).
  - Calls `relevant.filter((assertion) => assertion.status !== "skipped")` (as `matchedAssertions`).
  - Calls `mappedMatchers?.filter((matcher) => !matchedAssertions.some((a) => matchesSurgicalBlock…` (as `missing`).
  - Calls `mappedPolyglotTests?.filter((name) => !matchedAssertions.some((a) => matchAssertionToTe…` (as `missingNames`).
  - **If** `matchedAssertions` is empty or `missing?.length` or `missingNames?.length`:
    - Sets `expected` to `missing?.map((matcher) => matcher.fullName) ?? missingNames ?? []`.
    - Returns `{ passed: false, durationMs: 0, messages: [ ...fileRes.messages, `no non-skipped assertio…`.
  - Calls `Math.round(matchedAssertions.reduce((sum, assertion) => sum + assertion.durationMs, 0))` (as `durationMs`).
  - Calls `relevant.filter((assertion) => assertion.status !== "passed")` (as `failures`).
  - Calls `failures.map((assertion) => { if (assertion.status === "skipped") return "skipped linke…` (as `messages`).
  - If `fileRes.passed` is missing or false and `!fileRes.assertions.some((assertion) => assertion.status === "failed")`, appends `...(fileRes.messages.length ? fileRes.messages : [`test fil…` to `messages`.
  - Returns `{ passed: messages.length === 0, durationMs, messages }`.
- Returns `{ passed: fileRes.passed, durationMs: fileRes.durationMs, messages: fileRes.passed ? [] :…`.

*Source: [cli.ts:464–527](../../../../../packages/vibestack/src/qa/cli.ts#L464-L527)*

### `planQaBatches(root, specDir, testFiles, storiesByTestFile)`

*Takes `root` (`string`), `specDir` (`string`), `testFiles` (`readonly string[]`), and `storiesByTestFile` (`ReadonlyMap<string, readonly QaStory[]>`); returns `{ plannedBatches: PlannedBatch[]; surgicalFilters: Map<string, SurgicalTestFilter>; }`.*

- Calls `discoverCodeDirs(root)` (as `dirs`).
- Calls `hasVitestConfig(root)` (as `rootHasVitestConfig`).
- Sets `surgicalFilters` to `new Map<string, SurgicalTestFilter>()`.
- Sets `groupedBatches` to `new Map<string, PlannedBatch>()`.
- Sets `singleFileBatches` to `[]`.
- **For each `file` in `testFiles`:**
  - Calls `longestCodeDirPrefix(file, dirs)` (as `rawPrefix`).
  - Sets `ownerLang` to `ownerConfigFor(root, rawPrefix).lang`.
  - Calls `selectQaRunner(file, ownerLang)` (as `runner`).
  - Sets `gradle` to `gradleTarget(root, file)` when `runner.id` is "gradle", otherwise `undefined`.
  - Sets `prefix` to `path.relative(root, gradle.moduleDir).split(path.sep).join("/")` when `gradle`, otherwise `rawPrefix`.
  - **If** `runner.id` is "vitest" and `prefix`:
    - Calls `path.join(root, prefix)` (as `candidateDir`).
    - If `!hasVitestConfig(candidateDir)` and `rootHasVitestConfig`, updates `prefix = ""`.
  - Sets `ownerDir` to `gradle?.dir ?? (prefix ? path.join(root, prefix) : root)`.
  - Sets `configPath` to `findSubdirVitestConfig(path.join(root, file), ownerDir)` when `runner.id` is "vitest", otherwise `…`.
  - Sets `vitestConfigDir` to `path.dirname(configPath)` when `configPath`, otherwise `ownerDir`.
  - Sets `subProject` to `runner.id === "vitest" && isBrowserTestFile(file) && hasBrowserProjectConfig(vitest…`.
  - Sets `vitestProject` to `"browser"` when `subProject` is "browser", otherwise `undefined`.
  - **If** `runner.id` is "vitest":
    - Sets `storiesInFile` to `storiesByTestFile.get(file) ?? []`.
    - Calls `resolveSurgicalTestFilter(path.join(root, file), storiesInFile, specDir, true)` — Resolve a surgical Vitest `-t` filter for `absTestFile` when every selected story's citations map cleanly to concrete `describe`/`it`/`test` blocks and at least one unselected block exists in the file. Returns `undefined` to safely run the whole file. (as `surgical`).
    - If `surgical`, saves `file` in `surgicalFilters`.
    - **If** `surgical?.pattern`:
      - Appends `{ key: `single:${runner.id}:${prefix}:${configPath ?? ""}:$…` to `singleFileBatches`.
      - Skips to the next iteration.
  - Sets `device` to `runner.id === "gradle" && /(?:^|\/)src\/androidTest\//.test(file)`.
  - Sets `groupKey` to ``${runner.id}\0${ownerDir}\0${gradle?.task ?? ""}\0${configPath ?? ""}\0${device ? …`.
  - Calls `groupedBatches.get(groupKey)` (as `existing`).
  - **If** `existing`:
    - Appends `file` to `existing.files`.
  - **Otherwise:**
    - Saves `groupKey` in `groupedBatches`.
- Returns `{ plannedBatches: [ ...[...groupedBatches.values()].sort((a, b) => a.key.localeCompare(b.…`.

*Source: [cli.ts:540–619](../../../../../packages/vibestack/src/qa/cli.ts#L540-L619)*

### `qaCommands(cwd, root, flags, tracing?)`

*Takes `cwd` (`string`), `root` (`string`), `flags` (`ParsedFlags`), and optional `tracing` (`boolean`); returns `{ run: string; trace: string; check: string; }`.*

- Sets `target` to `" " + shellQuote(root)` when `flags.positionals.length`, otherwise `""`.
- Sets `command` to `"pnpm exec vibestack"` when `target` and `localBin("vibestack", path.resolve(cwd))`, otherwise `fs.exi…`.
- Calls `flags.branch?.trim()` (as `branch`).
- Sets `options` to `target + (branch ? " --branch=" + shellQuote(branch) : "")`.
- Sets `story` to `" --story=" + shellQuote(flags.story)` when `flags.story`, otherwise `""`.
- Sets `changed` to `" --changed"` when `flags.changed` or `flags.all` is missing or false and `tracing` or `flags.story` is missing or false, otherwise `""`.
- Sets `selection` to `(flags.all ? " --all" : "") + changed + options + story + (flags.base ? " --base=" …`.
- Returns `{ run: command + " qa run" + selection, trace: command + " qa trace" + options, check: co…`.

*Source: [cli.ts:621–633](../../../../../packages/vibestack/src/qa/cli.ts#L621-L633)*

### `executeQaRun(targetRoot, flags, cmd, out, err, retry?)`

*Takes `targetRoot` (`string`), `flags` (`ParsedFlags`), `cmd` (`ReturnType<typeof qaCommands>`), `out` (`(text: string) => void`), `err` (`(text: string) => void`), and optional `retry` (`{ plan: QaPlan; started: number }`); asynchronously returns `Promise<number>`.*

- Sets `started` to `retry?.started ?? performance.now()`.
- Sets `plan` to `retry?.plan ?? planQa(targetRoot, { changed: flags.changed, base: flags.base, story…`.
- Calls `plan.stories.filter((entry) => !entry.story.testFiles.length && (entry.story.srcFiles.l…` (as `untested`).
- Sets `missing` to `untested.length || (flags.story && (!plan.stories.length || plan.stories.some((e) =…`.
- Sets `testFiles` to `plan.selectedTestFiles`.
- **If** `missing` and `testFiles.length` is missing or false:
  - **If** `flags.json`:
    - Calls `out(JSON.stringify({ ok: false, ...missing, recorded: [], ranTestFiles: [] }) + "\n")`.
  - **Otherwise:**
    - Calls `err(missing.error + "\nnext: " + missing.next + "\n")`.
  - Returns `1`.
- Calls `plan.selectedStories.filter((entry) => entry.story.testFiles.length > 0)` (as `runnableStories`).
- Sets `verify` to `"Run " + cmd.trace + " and " + cmd.check + " to verify the model and its shell."`.
- **If** `testFiles` is empty:
  - Calls `Math.round(performance.now() - started)` (as `durationMs`).
  - Sets `payload` to `{ ok: true, next: verify, skipped: true, durationMs, ranTestFiles: [] as string[], …`.
  - **If** `flags.json`:
    - Calls `out(`${JSON.stringify(payload, null, 2)}\n`)`.
  - **Otherwise:**
    - Calls `out(`qa run: skipped test execution (${plan.summary.cached} cached, ${plan.summary.unco…`.
    - **For each `warning` in `plan.warnings`:**
      - Calls `err(`warning: ${warning}\n`)`.
    - Calls `out("next: " + verify + "\n")`.
  - Returns `0`.
- Sets `specDir` to `loadConfig(plan.root).spec.dir`.
- Sets `storiesByTestFile` to `new Map<string, QaStory[]>()`.
- **For each `entry` in `runnableStories`:**
  - **For each `testFile` in `entry.story.testFiles`:**
    - Calls `storiesByTestFile.get(testFile)` (as `list`).
    - **If** `list`:
      - Appends `entry.story` to `list`.
    - **Otherwise:**
      - Saves `testFile` in `storiesByTestFile`.
- Calls `planQaBatches(plan.root, specDir, testFiles, storiesByTestFile)` (as `{ plannedBatches, surgicalFilters }`).
- Sets `allFileResults` to `new Map<string, QaFileOutcome>()`.
- Sets `batchByFile` to `new Map<string, QaBatchOutcome>()`.
- Sets `runBatch` to `async (batch: PlannedBatch) => { const batchStories = new Map<string, readonly QaSt…`.
- Calls `plannedBatches.filter((batch) => batch.runner.id === "vitest")` (as `vitestBatches`).
- Calls `vitestBatches.filter((batch) => !batch.files.some(isBrowserTestFile))` (as `nodeBatches`).
- Calls `vitestBatches.filter((batch) => batch.files.some(isBrowserTestFile))` (as `browserBatches`).
- Calls `plannedBatches.filter((batch) => batch.runner.id !== "vitest")` (as `polyglotBatches`).
- Calls `Math.min(4, Math.max(1, os.availableParallelism()))` (as `nodeConcurrency`).
- Calls `Math.min(2, Math.max(1, Math.floor(os.availableParallelism() / 2)))` (as `browserConcurrency`).
- Calls `Math.min(4, Math.max(1, os.availableParallelism()))` (as `polyglotConcurrency`).
- Runs `pool(nodeBatches, runBatch, nodeConcurrency)` and `pool(browserBatches, runBatch, browserConcurrency)` and `pool(polyglotBatches, runBatch, polyglotConcurrency)` concurrently (as `outcomes`).
- **For each `{ batch, outcome }` in `outcomes.flat()`:**
  - **For each `file` in `batch.files`:**
    - Saves `file` in `batchByFile`.
  - **For each `[file, res]` in `outcome.fileResults`:**
    - Saves `file` in `allFileResults`.
- Sets `receiptInputs` to `[]`.
- Sets `evidence` to `[]`.
- Sets `polyglotStoryTestsCache` to `new Map<string, Map<string, string[]> | undefined>()`.
- Sets `failedCount` to `0`.
- **For each `entry` in `runnableStories`:**
  - Sets `storyMessages` to `[]`.
  - Sets `runnerRemediations` to `new Set<string>()`.
  - Sets `storyPassed` to `true`.
  - Sets `storyDurationMs` to `0`.
  - **For each `testFile` in `entry.story.testFiles`:**
    - **If** `!entry.story.journeyFiles.includes(testFile)`:
      - Updates `storyPassed = false`.
      - Appends `"No active journey cites " + entry.story.id + " in " + test…` to `storyMessages`.
    - Calls `batchByFile.get(testFile)` (as `batch`).
    - If `batch?.remediation`, calls `runnerRemediations.add(batch.remediation)`.
    - Calls `allFileResults.get(testFile)` (as `fileRes`).
    - **If** `fileRes` is missing or false or `batch?.timedOut`:
      - Updates `storyPassed = false`.
      - Sets `runnerLabel` to `"Vitest"` when `batch` is missing or false or `batch.runnerId` is "vitest", otherwise `batch.runnerId`.
      - Calls ``${batch?.stderr ?? ""}\n${batch?.stdout ?? ""}`.trim().slice(-2000)` (as `fallbackMsg`).
      - Sets `prefix` to `batch?.timedOut ? `${runnerLabel} batch timed out after ${batch.timeoutMs}ms. For l…`.
      - Sets `message` to ``${prefix}: ${fallbackMsg}`` when `fallbackMsg`, otherwise `prefix`.
      - **If** `batch?.timedOut`:
        - Calls `storyMessages.unshift(message)`.
      - **Otherwise:**
        - Appends `message` to `storyMessages`.
      - If `fileRes` is missing or false, skips to the next iteration.
    - Calls `attributeStoryFileOutcome( plan.root, specDir, entry.story.id, testFile, batch, fileRes…` (as `attributed`).
    - Updates `storyDurationMs += attributed.durationMs`.
    - **If** `attributed.passed` is missing or false:
      - Updates `storyPassed = false`.
      - Appends `...attributed.messages` to `storyMessages`.
    - **If** `batch` and `batch.timedOut` is missing or false and `batch.exitCode` is not `0` or `batch.reportSuccess` is `false` and `![...batch.fileResults.values()].some((result) => !r…`:
      - Updates `storyPassed = false`.
      - Calls ``${batch.stderr}\n${batch.stdout}`.trim().slice(-2000)` (as `tail`).
      - Sets `prefix` to ``${batch.runnerId} batch exited with code ${batch.exitCode} (${testFile})``.
      - Appends `tail ? `${prefix}: ${tail}` : prefix` to `storyMessages`.
  - **If** `storyPassed` is missing or false:
    - Calls `detectMissingPrebuildRemediation(storyMessages)` (as `remediation`).
    - If `remediation`, calls `runnerRemediations.add(remediation)`.
    - **For each `rem` in `runnerRemediations`:**
      - If `!storyMessages.includes(rem)`, appends `rem` to `storyMessages`.
  - Sets `evidenceDir` to `undefined`.
  - **If** `storyPassed` is missing or false:
    - Increments `failedCount`.
    - Calls `writeEvidenceBundle(plan.root, entry.story.slug, { storyId: entry.story.id, status: "fa…` (as `written`).
    - Updates `evidenceDir = written.evidenceDir`.
    - Appends `{ storyId: entry.story.id, summaryPath: written.summaryPath…` to `evidence`.
  - Appends `{ storyId: entry.story.id, fingerprint: entry.fingerprint, …` to `receiptInputs`.
- Calls `planQa(plan.root, { all: true, branch: plan.branch })` (as `refreshed`).
- Sets `current` to `new Map(refreshed.stories.map((entry) => [entry.story.id, entry]))`.
- **If** `retry` is missing or false and `failedCount` is missing or false and `plannedBatches.some((batch) => batch.runner.id === "cargo")`:
  - Calls `runnableStories.filter((entry) => current.get(entry.story.id)?.fingerprint !== entry.fi…` (as `changed`).
  - Sets `newLocks` to `new Set<string>()`.
  - **For each `entry` in `changed`:**
    - **For each `file` in `current.get(entry.story.id)?.trackedFiles ?? []`:**
      - If `path.basename(file)` is "Cargo.lock" and `!entry.trackedFiles.includes(file)` and `entry.trackedFiles.includes(path.posix.join(path.posix.dirnam…`, calls `newLocks.add(path.join(plan.root, file))`.
  - **If** `newLocks.size`:
    - Calls `createQaFingerprintMemo(readSpecs(plan.root), plan.root)` (as `memo`).
    - **For each `lock` in `newLocks`:**
      - Saves `lock` in `memo.fileExists`.
    - **If** `changed.every((entry) => { const fresh = current.get(entry.story.id); return fresh && computeStoryFingerprint(plan.root, fresh.story, { mem…`:
      - **For each `entry` in `changed`:**
        - Updates `entry.fingerprint = current.get(entry.story.id)!.fingerprint`.
      - Returns the result of `executeQaRun(targetRoot, flags, cmd, out, err, { plan, started })`.
- **For each `input` in `receiptInputs`:**
  - **If** `current.get(input.storyId)?.fingerprint` is not `input.fingerprint` and `input.status` is "pass":
    - Updates `input.status = "fail"`.
    - Updates `input.note = "QA inputs changed during the run. Run " + cmd.run + " agai…`.
    - Increments `failedCount`.
- Calls `recordQaReceipts(plan.root, receiptInputs)` (as `recorded`).
- Calls `Math.round(performance.now() - started)` (as `durationMs`).
- Sets `ok` to `failedCount === 0 && !missing`.
- Sets `next` to `missing?.next ?? (ok ? verify : "Inspect the failed stories, repair their links or …`.
- Sets `payload` to `{ ok, next, error: missing?.error, skipped: false, durationMs, ranTestFiles: testFi…`.
- **If** `flags.json`:
  - Calls `out(`${JSON.stringify(payload, null, 2)}\n`)`.
- **Otherwise:**
  - Sets `passedCount` to `recorded.length - failedCount`.
  - If `missing`, calls `err(missing.error + "\n")`.
  - Calls `out(`qa run: ${passedCount}/${recorded.length} stories passed (${testFiles.length} test…`.
  - **For each `warning` in `plan.warnings`:**
    - Calls `err(`warning: ${warning}\n`)`.
  - **For each `receipt` in `recorded`:**
    - If `receipt.status` is "fail" and `receipt.note`, calls `err(" ✗ " + receipt.storyId + " " + receipt.note + "\n")`.
  - **For each `item` in `evidence`:**
    - Calls `out(` ✗ ${item.storyId} — evidence: ${item.summaryPath}\n`)`.
  - Calls `out("next: " + next + "\n")`.
- Returns `ok ? 0 : 1`.

*Source: [cli.ts:635–900](../../../../../packages/vibestack/src/qa/cli.ts#L635-L900)*

### `runQaCommand(args, root?, io?)`

CLI handler for `vibestack qa <plan|run|record|status|clean>`. Returns the process exit code (0 on success, 1 on failure/invalid usage).

*Takes `args` (`readonly string[]`), optional `root`, and optional `io` (`QaCliIo`); asynchronously returns `Promise<number>`.*

- Sets `out` to `io.stdout ?? ((text: string) => { process.stdout.write(text); })`.
- Sets `err` to `io.stderr ?? ((text: string) => { process.stderr.write(text); })`.
- Sets `[subcommand, ...rest]` to `args`.
- Calls `args.includes("--json")` (as `wantsJson`).
- Sets `fail` to `(message: string, next = "check the project path and arguments with `vibestack qa -…`.
- **If** `subcommand` is missing or false or `subcommand` is "help" or `subcommand` is "--help" or `subcommand` is "-h":
  - Calls `out(`${QA_USAGE}\n`)`.
  - Returns `0`.
- Sets `flags` to `undefined`.
- Tries to updates `flags = parseFlags(rest)`; if that fails, returns the result of `fail(error instanceof Error ? error.message : String(error))`.
- If `flags.positionals.length` exceeds `1`, returns the result of `fail("qa takes a single project directory")`.
- If `flags.story` is present and `!flags.story.trim()`, returns the result of `fail("--story requires a nonempty query")`.
- Sets `targetRoot` to `path.resolve(root, flags.positionals[0])` when `flags.positionals[0]`, otherwise `path.resolve(root)`.
- **Tries the following:**
  - If `!fs.statSync(targetRoot, { throwIfNoEntry: false })?.isDirectory()`, returns the result of `fail("no project directory at " + targetRoot)`.
  - Calls `qaCommands(root, targetRoot, flags, subcommand === "trace")` (as `cmd`).
  - Sets `{ run, check, trace }` to `cmd`.
  - Sets `noMatch` to `() => fail("no story matches " + flags.story, "Run `" + trace + "` to list the exac…`.
  - **If** `subcommand` is "trace":
    - Calls `discoverCodeDirs(targetRoot)` (as `dirs`).
    - Calls `readStoryMarkup(targetRoot, dirs)` (as `markup`).
    - Calls `readSpecs(targetRoot)` (as `specs`).
    - Calls `citations(targetRoot, dirs)` (as `rows`).
    - Calls `discoverStories(targetRoot, { markup, specs, citations: rows })` (as `all`).
    - Sets `selected` to `findStories(all, flags.story)` when `flags.story`, otherwise `all`.
    - If `flags.story` and `selected.length` is missing or false, returns the result of `noMatch()`.
    - Sets `invalid` to `new Set<string>()`.
    - Sets `problems` to `[...missingCitations(specs, rows), ...storyLinkProblems(targetRoot, all, markup, tr…`.
    - Calls `createQaFingerprintMemo(specs, targetRoot)` (as `memo`).
    - Updates `memo.codeDirs = dirs`.
    - Calls `qaEvidence(targetRoot, flags.branch?.trim() || undefined)` (as `{ assess }`).
    - Sets `verification` to `(story: QaStory) => { const { fingerprint, unresolvedInput } = computeStoryFingerpr…`.
    - Calls `citationTargets(specs)` (as `targets`).
    - Calls `selected.map((story) => ({ qa: verification(story), id: story.id, line: story.line, own…` (as `stories`).
    - Sets `summary` to `{ total: stories.length, linked: stories.filter((story) => story.links === "linked"…`.
    - Sets `next` to `problems.length ? "Fix the named links, then rerun " + cmd.trace + " and " + cmd.ch…`.
    - **If** `flags.json`:
      - Calls `out(JSON.stringify({ ok: !problems.length, problems, summary, stories, next }, null, 2)…`.
    - **Otherwise:**
      - **For each `story` in `stories`:**
        - Calls `out(story.id + " (" + story.lang + ", " + story.module + ")\n")`.
        - Calls `out(" QA " + story.qa.status + " (" + story.qa.reason + ")\n")`.
        - **For each `mark` in `story.bindings`:**
          - Calls `out(" " + mark.file + ":" + mark.line + (mark.quint ? " → " + mark.quint : "") + "\n")`.
        - **For each `rule` in `story.rules`:**
          - Calls `out(" " + rule.line + " " + rule.key + " → " + (rule.definitions.join(", ") || (rule.fo…`.
        - If `story.driverFiles.length`, calls `out(" drivers " + story.driverFiles.join(", ") + "\n")`.
        - If `story.traceFiles.length`, calls `out(" traces " + story.traceFiles.join(", ") + "\n")`.
        - Calls `out(" source " + (story.srcFiles.join(", ") || "no shell citation") + "\n tests " + (st…`.
      - **For each `problem` in `problems`:**
        - Calls `err("✗ " + problem + "\n")`.
      - Calls `out(summary.linked + "/" + summary.total + " linked, " + summary.passing + " linked and…`.
      - Calls `out("next: " + next + "\n")`.
    - Returns `problems.length ? 1 : 0`.
  - **If** `subcommand` is "plan":
    - Calls `planQa(targetRoot, { changed: flags.changed, base: flags.base, story: flags.story, all:…` (as `plan`).
    - If `flags.story` and `plan.stories.length` is missing or false, returns the result of `noMatch()`.
    - Sets `next` to `plan.stories.some((entry) => entry.story.testFiles.length) ? "Run `" + run + "` to …`.
    - **If** `flags.json`:
      - Calls `out(`${JSON.stringify({ ok: true, next, ...serializePlan(plan, flags.summary) }, null, …`.
    - **Otherwise:**
      - Calls `out(formatPlanText(plan, "qa plan", flags.summary))`.
      - Calls `out("next: " + next + "\n")`.
    - Returns `0`.
  - **If** `subcommand` is "status":
    - Calls `planQa(targetRoot, { all: true, branch: flags.branch })` (as `plan`).
    - Sets `covered` to `plan.stories.filter((e) => e.story.coverage === "covered").length`.
    - Sets `uncovered` to `plan.stories.length - covered`.
    - Sets `next` to `"Run `" + trace + "` and inspect the uncovered stories."` when `uncovered`, otherwise `"Run `" + ru…`.
    - Sets `payload` to `{ ok: true, next, coverage: { covered, uncovered, total: plan.stories.length }, ...…`.
    - **If** `flags.json`:
      - Calls `out(`${JSON.stringify(payload, null, 2)}\n`)`.
    - **Otherwise:**
      - Calls `out(formatPlanText(plan, `qa status (${covered}/${plan.stories.length} stories covered)…`.
      - Calls `out("next: " + next + "\n")`.
    - Returns `0`.
  - **If** `subcommand` is "clean":
    - Calls `clearQaCache(targetRoot)` (as `result`).
    - **If** `flags.json`:
      - Calls `out(`${JSON.stringify({ ok: true, ...result }, null, 2)}\n`)`.
    - **Otherwise:**
      - Calls `out(result.removed ? `cleared QA cache: ${result.path}\n` : `QA cache already clean: ${…`.
    - Returns `0`.
  - **If** `subcommand` is "record":
    - If `!flags.story?.trim()`, returns the result of `fail("record requires --story <id-or-query>")`.
    - If `flags.status` is not "pass" and `flags.status` is not "fail", returns the result of `fail("record requires --status <pass|fail>")`.
    - Calls `discoverStories(targetRoot)` (as `stories`).
    - Calls `findStories(stories, flags.story)` (as `matches`).
    - If `matches` is empty, returns the result of `fail(`no story matched "${flags.story}"`)`.
    - If `matches.length` exceeds `1`, returns the result of `fail(`multiple stories matched "${flags.story}": ${matches.map((m) => m.id).join(", ")}…`.
    - Sets `story` to `matches[0]`.
    - Calls `computeStoryFingerprint(targetRoot, story)` (as `fp`).
    - Calls `recordQaReceipt(targetRoot, { storyId: story.id, fingerprint: fp.fingerprint, status: f…` (as `receipt`).
    - **If** `flags.json`:
      - Calls `out(`${JSON.stringify({ ok: true, story: formatStoryRef(story), receipt }, null, 2)}\n`)`.
    - **Otherwise:**
      - Calls `out(`recorded [${receipt.status}] ${story.id} (${receipt.fingerprint.slice(0, 12)})\n`)`.
    - Returns `0`.
  - If `subcommand` is "run", returns the result of `executeQaRun(targetRoot, flags, cmd, out, err)`.
  - Returns the result of `fail(`unknown qa command: ${subcommand}`)`.
  **If `error (error)` occurs:**
    - Returns the result of `fail(error instanceof Error ? error.message : String(error))`.

*Source: [cli.ts:906–1097](../../../../../packages/vibestack/src/qa/cli.ts#L906-L1097)*
