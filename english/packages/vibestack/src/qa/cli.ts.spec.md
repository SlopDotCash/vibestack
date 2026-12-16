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

Sets the qa usage (`QA_USAGE`) to whether ``usage: vibestack qa <command> [options] Story-driven cached QA engine keyed to spe…`.

*Source: [cli.ts:46–73](../../../../../packages/vibestack/src/qa/cli.ts#L46-L73)*

### `parseFlags(args)`

*Takes `args` (`readonly string[]`); returns `ParsedFlags`.*

- Sets the out to `{ json: false, summary: false, all: false, noCache: false, positionals: [] }`.
- For let i = 0; i < args.length; i++:
  - Sets the argument to the entry for the i in args.
  - When the argument is "--":
    - Appends `...args.slice(i + 1)` to the out's positionals.
    - Exits the loop.
  - When `Object.hasOwn(SWITCH_KEYS, arg)`:
    - Updates `out[SWITCH_KEYS[arg]] = true`.
    - Skips to the next iteration.
  - Sets the eq index to `arg.indexOf("=")` when the argument starts with "--", otherwise -1.
  - When the eq index exceeds 2:
    - Calls `arg.slice(0, eqIdx)`.
    - Sets the key to the entry for the flag name in VALUE_FLAG_KEYS.
    - Throws an error (`unknown option: ${flagName}`) if the key is missing.
    - Updates `out[key] = arg.slice(eqIdx + 1)`.
    - Skips to the next iteration.
  - When `Object.hasOwn(VALUE_FLAG_KEYS, arg)`:
    - Sets the value to the next entry in the arguments.
    - Sets the flag to `value?.split("=", 1)[0]`.
    - Throws an error (`${arg} requires a value`) if the value is missing or the flag is "--" or `Object.hasOwn(SWITCH_KEYS, flag)` or `Object.hasOwn(VALUE_FLAG_KEYS, flag)`.
    - Updates `out[VALUE_FLAG_KEYS[arg]] = value`.
    - Updates `i += 1`.
    - Skips to the next iteration.
  - Throws an error (`unknown option: ${arg}`) if the argument starts with "-".
  - Appends the argument to the out's positionals.
- Returns the out.

*Source: [cli.ts:107–145](../../../../../packages/vibestack/src/qa/cli.ts#L107-L145)*

### `isBrowserTestFile(file)`

*Takes `file` (`string`); returns `boolean`.*

Delegates to `BROWSER_TEST_FILE_RE.test(file)`.

*Source: [cli.ts:149–151](../../../../../packages/vibestack/src/qa/cli.ts#L149-L151)*

### `findVitestConfig(dir)`

*Takes `dir` (`string`); returns `string | undefined`.*

- Walks through each name in the vitest config names (`VITEST_CONFIG_NAMES`):
  - Calls `path.join(dir, name)`.
  - Returns the candidate if `fs.existsSync(candidate)`.
- Returns nothing (`undefined`).

*Source: [cli.ts:153–159](../../../../../packages/vibestack/src/qa/cli.ts#L153-L159)*

### `findSubdirVitestConfig(absFile, ownerDir)`

*Takes `absFile` (`string`) and `ownerDir` (`string`); returns `string | undefined`.*

- Calls `path.resolve(ownerDir)`.
- Calls `path.dirname(path.resolve(absFile))`.
- While the directory is not the resolved owner:
  - Calls `path.relative(resolvedOwner, dir)`.
  - Returns nothing (`undefined`) if the direction is missing or the direction starts with ".." or `path.isAbsolute(rel)`.
  - Walks through each name in the subdir vitest config names (`SUBDIR_VITEST_CONFIG_NAMES`):
    - Calls `path.join(dir, name)`.
    - Returns the candidate if `fs.existsSync(candidate)`.
  - Calls `path.dirname(dir)`.
  - Returns nothing (`undefined`) if the parent is the directory.
  - Updates the directory to the parent.
- Returns nothing (`undefined`).

*Source: [cli.ts:161–176](../../../../../packages/vibestack/src/qa/cli.ts#L161-L176)*

### `hasVitestConfig(dir)`

*Takes `dir` (`string`); returns `boolean`.*

Returns whether `findVitestConfig(dir)` is not undefined.

*Source: [cli.ts:178–180](../../../../../packages/vibestack/src/qa/cli.ts#L178-L180)*

### `hasBrowserProjectConfig(dir)`

*Takes `dir` (`string`); returns `boolean`.*

- Calls `findVitestConfig(dir)`.
- Returns false if the config is missing.
- Tries the following:
  - Calls `fs.readFileSync(cfg, "utf8")`.
  - Returns whether `text.includes("vibestack/testing/vitest")` or `/\bname\s*:\s*["']browser["']/.test(text) ||…`.
  On failure:
    - Returns false.

*Source: [cli.ts:182–193](../../../../../packages/vibestack/src/qa/cli.ts#L182-L193)*

### `parseTestBlocks(filePath, text, tokens, registrations, statements)`

*Accepts props `filePath` (`string`), `text` (`string`), `tokens`, `registrations`, and `statements`; returns `{ blocks: ParsedTestBlock[]; hasDynamicBlock: boolean; }`.*

- Calls `tsApi()`.
- Calls `ts.createSourceFile(filePath, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TS)`.
- Sets the blocks to an empty list.
- Sets the suites to an empty list.
- Calls `ts.createScanner(ts.ScriptTarget.Latest, true)`.
- Sets the statement to 0.
- For each `{ from, open, to, suite }` in `registrations`:
  - While the statement is below the statements' length and `statements[statement].to` is below `…`:
    - Increments the statement.
  - Sets the enclosing to the entry for the statement in statements.
  - Sets the first in statement to whether the enclosing exists and the enclosing's from is at most the from and the to is at most the enclosing's to.
  - Sets the start to `tokens[firstInStatement ? enclosing.from : from].pos`.
  - If the first in statement exists, increments the statement.
  - Sets the end to `tokens[to].start + tokens[to].text.length`.
  - Calls `source.getLineAndCharacterOfPosition(tokens[from].start)`.
  - While `suites.length` and `start >= suites.at(-1)!.end`:
    - Calls `suites.pop()`.
  - Calls `suites.at(-1)`.
  - Sets the argument to the next entry in the tokens.
  - Calls `scanner.setText(arg?.text ?? "")`.
  - Calls `scanner.scan()`.
  - Sets the literal to whether the kind is the ts's syntax kind string literal or the kind is `ts.SyntaxKind.NoSubstitutionTempla…`.
  - Sets the title to whether the literal exists and `!scanner.isUnterminated()` and `[",", ")"].includes(tokens[open + 2]?.text)…`.
  - Sets the names to `[...parent?.names ?? [], title ?? "test at line " + (first.line + 1)]`.
  - Sets the dynamic to whether `Boolean(parent?.dynamic)` or the title is missing or `tokens.slice(from, open).some((t…`.
  - Sets the block to `{ kind: suite ? "describe" : "test", names, fullName: names.join(" "), runnerName: …`.
  - Appends the block to the blocks.
  - If the suite exists, appends the block to the suites.
- Returns `{ blocks, hasDynamicBlock: blocks.some((block) => block.dynamic) }`.

*Source: [cli.ts:212–246](../../../../../packages/vibestack/src/qa/cli.ts#L212-L246)*

### `formatSurgicalAnchor(block)`

*Takes `block` (`ParsedTestBlock`); returns `string`.*

Returns ^" + escapeRegex(block.runnerName) + (block.kind === "describe" ? " > " : "$").

*Source: [cli.ts:254–256](../../../../../packages/vibestack/src/qa/cli.ts#L254-L256)*

### `matchesSurgicalBlock(assertion, block)`

*Takes `assertion` (`QaAssertionResult`) and `block` (`SurgicalBlockMatcher`); returns `boolean`.*

- When `block.range`:
  - Returns false if the assertion's location is missing.
  - Sets `{ first, last }` to the block's range.
  - Sets the line to `assertion.location.line - 1`.
  - Sets the column to `assertion.location.column - 1`.
  - Returns whether the line exceeds the first's line or the line is the first's line and the column is at least the first's character and `(line` is below `last.l…`.
- When `block.names` and `assertion.ancestorTitles`:
  - Sets the names to `[...assertion.ancestorTitles, assertion.title]`.
  - Sets the right length to whether the names' length is the block's names length when the block is a test, otherwise whether the names' length exceeds `block.…`.
  - Returns `rightLength && block.names.every((name, i) => names[i] === name)`.
- Calls `assertion.fullName.trim()`.
- Returns whether the name is the block's full name when the block is a test, otherwise returns whether the name is the block's full name or `(name.startsWith(block.fullName) && /^\s/.test(name.slice(bloc…`.

*Source: [cli.ts:258–277](../../../../../packages/vibestack/src/qa/cli.ts#L258-L277)*

### `resolveSurgicalTestFilter(absTestFile, selectedStories, specDir?, forAttribution?)`

Resolve a surgical Vitest `-t` filter for `absTestFile` when every selected story's citations map cleanly to concrete `describe`/`it`/`test` blocks and at least one unselected block exists in the file. Returns `undefined` to safely run the whole file.

*Takes `absTestFile` (`string`), `selectedStories` (`readonly QaStory[]`), optional `specDir` (`string`), and optional `forAttribution` (`boolean`); returns `SurgicalTestFilter | undefined`.*

- Returns nothing (`undefined`) if the selected stories is empty or `!fs.existsSync(absTestFile)`.
- Sets the text to nothing (`undefined`).
- Tries to updates the text to `fs.readFileSync(absTestFile, "utf8")`; if that fails, returns nothing (`undefined`).
- Calls `tokenize(text, absTestFile)`.
- Returns nothing (`undefined`) if the tokens is missing.
- Sets the script to `{ tokens, ...scriptTests(tokens) }`.
- Calls `parseTestBlocks(absTestFile, text, script)`.
- Sets the whole file to whether the blocks' length is below 2 or the has dynamic block exists.
- Returns nothing (`undefined`) if the whole file exists and the for attribution is missing.
- Calls `fileCitationSpans(absTestFile, text, specDir, script)`.
- Returns nothing (`undefined`) if the citations' length is missing.
- Sets the story IDs by target to whether `new Map<string, string[]>()`.
- Sets the add target to `(targetKey: string, storyId: string) => { const list = storyIdsByTarget.get(targetK…`.
- Walks through each story in the selected stories:
  - Walks through each title in its citation headings:
    - Calls `addTarget(`${story.spec}\0${title}`, story.id)`.
- Sets the story blocks to whether `new Map<string, Set<string>>()`.
- Sets the story matchers to whether `new Map<string, Map<string, SurgicalBlockMatcher>>()`.
- Walks through each story in the selected stories:
  - Saves its ID in the story blocks.
  - Saves its ID in the story matchers.
- Sets the selected blocks to whether `new Set<ParsedTestBlock>()`.
- Sets the seen names to whether `new Set<string>()`.
- Sets the duplicate names to whether `new Set<string>()`.
- Walks through each block in the blocks:
  - If the seen names already contains its runner name, adds its runner name to the duplicate names.
  - Adds its runner name to the seen names.
- For each `{ citation: row, start, end }` in `citations`:
  - Calls `storyIdsByTarget.get(citationKey(row))`.
  - When `matchedStoryIds?.length`:
    - Calls `blocks.findLast((block) => block.start <= start && end <= block.end)`.
    - When the target block is missing:
      - Returns nothing (`undefined`) if the for attribution is missing.
      - Updates the whole file to true.
      - Skips to the next iteration.
    - Adds the target block to the selected blocks.
    - Sets `{ kind, fullName, names, source, dynami…` to the target block.
    - Sets the matcher to `{ kind, fullName, range: source }` when the dynamic exists or the duplicate names already contains the runner name, otherwise `{ k…`.
    - Walks through each story ID in the matched story IDs:
      - Calls `storyBlocks.get(storyId)!.add(targetBlock.fullName)`.
      - Saves `String(targetBlock.start)` in `storyMatchers.get(storyId)!`.
- If `[...storyBlocks.values()].some((set) => set.size === 0)`, updates the whole file to true.
- Sets the is covered by selected to `(candidate: ParsedTestBlock): boolean => { for (const sel of selectedBlocks) { if (…`.
- Calls `blocks.some((b) => !isCoveredBySelected(b))`.
- Returns nothing (`undefined`) if the whole file exists or the has unselected block is missing and the for attribution is missing.
- Returns nothing (`undefined`) if the selected blocks' size is 0.
- Sets the pattern to "" when the whole file exists or the has unselected block is missing, otherwise `[...new Set([...selectedBlocks].map(formatS…`.
- Returns `{ pattern, storyBlocks: new Map([...storyBlocks.entries()].map(([id, set]) => [id, [...se…`.

*Source: [cli.ts:284–378](../../../../../packages/vibestack/src/qa/cli.ts#L284-L378)*

### `summarizeStoryForJson(entry)`

*Takes `entry` (`QaPlanEntry`); returns `{ receipt?: QaReceipt | undefined; id: string; slug: string; spec: string; title: string; line: number; coverage: StoryCoverage; status: QaStoryPlanStatus; selected: boolean; fing…`.*

Returns `{ id: entry.story.id, slug: entry.story.slug, spec: entry.story.spec, title: entry.story.…`.

*Source: [cli.ts:380–404](../../../../../packages/vibestack/src/qa/cli.ts#L380-L404)*

### `serializePlan(plan, compact?)`

*Takes `plan` (`QaPlan`) and optional `compact` (`boolean`); returns `{ selectedStoryIds: string[]; summary: { total: number; cached: number; stale: number; failed: number; new: number; uncovered: number; selected: number; }; selectedTestFiles: stri…`.*

Sets the base to `{ root: plan.root, branch: plan.branch, defaultBranch: plan.defaultBranch, changedF…`, then returns `{ ...base, selectedStoryIds: plan.selectedStories.map((entry) => entry.story.id), }` when the compact exists, otherwise returns `{ ...base, stories: plan.stories.map(summarizeStoryForJson), }`.

*Source: [cli.ts:406–427](../../../../../packages/vibestack/src/qa/cli.ts#L406-L427)*

### `formatPlanText(plan, title, compact?)`

*Takes `plan` (`QaPlan`), `title` (`string`), and optional `compact` (`boolean`); returns `string`.*

- Sets `{ summary }` to the plan.
- Sets the lines to `[ `${title} (branch: ${plan.branch})`, ` stories: ${summary.total} total | ${summar…`.
- When the compact is missing:
  - Walks through each entry in the plan's stories:
    - Sets the marker to "*" when `entry.selected`, otherwise " ".
    - Appends `` ${marker} [${entry.status.padEnd(9)}] ${entry.story.id} —…` to the lines.
- If `plan.selectedTestFiles.length`, appends `` selected tests (${plan.selectedTestFiles.length}): ${plan…` to the lines.
- If `plan.unmappedChangedFiles.length`, appends `` unmapped changed files (${plan.unmappedChangedFiles.lengt…` to the lines.
- Walks through each warning in the plan's warnings:
  - Appends `` warning: ${warning}`` to the lines.
- Returns ``${lines.join("\n")}\n``.

*Source: [cli.ts:429–451](../../../../../packages/vibestack/src/qa/cli.ts#L429-L451)*

### `formatStoryRef(story)`

*Takes `story` (`QaStory`); returns `{ id: string; slug: string; spec: string; title: string; line: number; coverage: StoryCoverage; }`.*

Returns `{ id: story.id, slug: story.slug, spec: story.spec, title: story.title, line: story.line,…`.

*Source: [cli.ts:453–462](../../../../../packages/vibestack/src/qa/cli.ts#L453-L462)*

### `attributeStoryFileOutcome(planRoot, specDir, storyId, testFile, batch, fileRes, surgicalFilters, storiesByTestFile, polyglotStoryTestsCache)`

*Takes `planRoot` (`string`), `specDir` (`string`), `storyId` (`string`), `testFile` (`string`), `batch` (`QaBatchOutcome | undefined`), `fileRes` (`QaFileOutcome`), `surgicalFilters` (`ReadonlyMap<string, SurgicalTestFilter>`), `storiesByTestFile` (`ReadonlyMap<string, QaStory[]>`), and `polyglotStoryTestsCache` (`Map<string, Map<string, string[]> | undefined>`); returns `{ passed: boolean; durationMs: number; messages: string[]; }`.*

- Calls `surgicalFilters.get(testFile)?.storyMatchers.get(storyId)`.
- Sets the mapped polyglot tests to nothing (`undefined`).
- When `!mappedMatchers?.length` and the batch exists and the batch's runner ID is not "vitest":
  - If the polyglot story tests cache does not contain the test file, saves the test file in the polyglot story tests cache.
  - Updates the mapped polyglot tests to `polyglotStoryTestsCache.get(testFile)?.get(storyId)`.
- When `mappedMatchers?.length` or `mappedPolyglotTests?.length`:
  - Calls `fileRes.assertions.filter((assertion) => mappedMatchers?.length ? mappedMatchers.some((…`.
  - Calls `relevant.filter((assertion) => assertion.status !== "skipped")`.
  - Calls `mappedMatchers?.filter((matcher) => !matchedAssertions.some((a) => matchesSurgicalBlock…`.
  - Calls `mappedPolyglotTests?.filter((name) => !matchedAssertions.some((a) => matchAssertionToTe…`.
  - When the matched assertions is empty or `missing?.length` or `missingNames?.length`:
    - Sets the expected to `missing?.map((matcher) => matcher.fullName) ?? missingNames ?? []`.
    - Returns `{ passed: false, durationMs: 0, messages: [ ...fileRes.messages, `no non-skipped assertio…`.
  - Calls `Math.round(matchedAssertions.reduce((sum, assertion) => sum + assertion.durationMs, 0))`.
  - Calls `relevant.filter((assertion) => assertion.status !== "passed")`.
  - Calls `failures.map((assertion) => { if (assertion.status === "skipped") return "skipped linke…`.
  - If the file response's passed is missing and `!fileRes.assertions.some((assertion) => assertion.status === "failed")`, appends `...(fileRes.messages.length ? fileRes.messages : [`test fil…` to the messages.
  - Returns whether `{ passed: messages.length` is `0, durationMs, messages }`.
- Returns `{ passed: fileRes.passed, durationMs: fileRes.durationMs, messages: fileRes.passed ? [] :…`.

*Source: [cli.ts:464–527](../../../../../packages/vibestack/src/qa/cli.ts#L464-L527)*

### `planQaBatches(root, specDir, testFiles, storiesByTestFile)`

*Takes `root` (`string`), `specDir` (`string`), `testFiles` (`readonly string[]`), and `storiesByTestFile` (`ReadonlyMap<string, readonly QaStory[]>`); returns `{ plannedBatches: PlannedBatch[]; surgicalFilters: Map<string, SurgicalTestFilter>; }`.*

- Calls `discoverCodeDirs(root)`.
- Calls `hasVitestConfig(root)`.
- Sets the surgical filters to whether `new Map<string, SurgicalTestFilter>()`.
- Sets the grouped batches to whether `new Map<string, PlannedBatch>()`.
- Sets the single file batches to an empty list.
- Walks through each file in the test files:
  - Calls `longestCodeDirPrefix(file, dirs)`.
  - Sets the owner language to `ownerConfigFor(root, rawPrefix).lang`.
  - Calls `selectQaRunner(file, ownerLang)`.
  - Sets the gradle to `gradleTarget(root, file)` when the runner's ID is "gradle", otherwise nothing (`undefined`).
  - Sets the prefix to `path.relative(root, gradle.moduleDir).split(path.sep).join("/")` when the gradle exists, otherwise the raw prefix.
  - When the runner's ID is "vitest" and the prefix exists:
    - Calls `path.join(root, prefix)`.
    - If `!hasVitestConfig(candidateDir)` and the root has vitest config exists, updates the prefix to "".
  - Sets the owner directory to `gradle?.dir ?? (prefix ? path.join(root, prefix) : root)`.
  - Sets the config path to `findSubdirVitestConfig(path.join(root, file), ownerDir)` when the runner's ID is "vitest", otherwise `…`.
  - Sets the vitest config directory to `path.dirname(configPath)` when the config path exists, otherwise the owner directory.
  - Sets the sub project to whether the runner's ID is "vitest" and `isBrowserTestFile(file)` and `hasBrowserProjectConfig(vitest…`.
  - Sets the vitest project to "browser" when the sub project is "browser", otherwise nothing (`undefined`).
  - When the runner's ID is "vitest":
    - Sets the stories in file to `storiesByTestFile.get(file) ?? []`.
    - Calls `resolveSurgicalTestFilter(path.join(root, file), storiesInFile, specDir, true)` (Resolve a surgical Vitest `-t` filter for `absTestFile` when every selected story's citations map cleanly to concrete `describe`/`it`/`test` blocks and at least one unselected block exists in the file. Returns `undefined` to safely run the whole file.).
    - If the surgical exists, saves the file in the surgical filters.
    - When `surgical?.pattern`:
      - Appends `{ key: `single:${runner.id}:${prefix}:${configPath ?? ""}:$…` to the single file batches.
      - Skips to the next iteration.
  - Sets the device to whether the runner's ID is "gradle" and `/(?:^|\/)src\/androidTest\//.test(file)`.
  - Sets the group key to ``${runner.id}\0${ownerDir}\0${gradle?.task ?? ""}\0${configPath ?? ""}\0${device ? …`.
  - Looks up the group key in the grouped batches.
  - When the existing exists:
    - Appends the file to the existing's files.
  - Otherwise:
    - Saves the group key in the grouped batches.
- Returns `{ plannedBatches: [ ...[...groupedBatches.values()].sort((a, b) => a.key.localeCompare(b.…`.

*Source: [cli.ts:540–619](../../../../../packages/vibestack/src/qa/cli.ts#L540-L619)*

### `qaCommands(cwd, root, flags, tracing?)`

*Takes `cwd` (`string`), `root` (`string`), `flags` (`ParsedFlags`), and optional `tracing` (`boolean`); returns `{ run: string; trace: string; check: string; }`.*

- Sets the target to  " + shellQuote(root) when `flags.positionals.length`, otherwise "".
- Sets the command to "pnpm exec vibestack" when the target exists and `localBin("vibestack", path.resolve(cwd))`, otherwise `fs.exi…`.
- Calls `flags.branch?.trim()`.
- Sets the options to `target + (branch ? " --branch=" + shellQuote(branch) : "")`.
- Sets the story to  --story=" + shellQuote(flags.story) when `flags.story`, otherwise "".
- Sets the changed to " --changed" when `flags.changed` or the flags' all is missing and the tracing exists or the flags' story is missing, otherwise "".
- Sets the selection to `(flags.all ? " --all" : "") + changed + options + story + (flags.base ? " --base=" …`.
- Returns `{ run: command + " qa run" + selection, trace: command + " qa trace" + options, check: co…`.

*Source: [cli.ts:621–633](../../../../../packages/vibestack/src/qa/cli.ts#L621-L633)*

### `executeQaRun(targetRoot, flags, cmd, out, err, retry?)`

*Takes `targetRoot` (`string`), `flags` (`ParsedFlags`), `cmd` (`ReturnType<typeof qaCommands>`), `out` (`(text: string) => void`), `err` (`(text: string) => void`), and optional `retry` (`{ plan: QaPlan; started: number }`); asynchronously returns `Promise<number>`.*

- Sets the started to `retry?.started ?? performance.now()`.
- Sets the plan to `retry?.plan ?? planQa(targetRoot, { changed: flags.changed, base: flags.base, story…`.
- Calls `plan.stories.filter((entry) => !entry.story.testFiles.length && (entry.story.srcFiles.l…`.
- Sets the missing to whether `untested.length` or `(flags.story && (!plan.stories.length || plan.stories.some((e) =…`.
- Sets the test files to the plan's selected test files.
- When the missing exists and the test files' length is missing:
  - When `flags.json`:
    - Calls `out(JSON.stringify({ ok: false, ...missing, recorded: [], ranTestFiles: [] }) + "\n")`.
  - Otherwise:
    - Calls `err(missing.error + "\nnext: " + missing.next + "\n")`.
  - Returns 1.
- Calls `plan.selectedStories.filter((entry) => entry.story.testFiles.length > 0)`.
- Sets the verify to "Run " + cmd.trace + " and " + cmd.check + " to verify the model and its shell.".
- When the test files is empty:
  - Calls `Math.round(performance.now() - started)`.
  - Sets the payload to `{ ok: true, next: verify, skipped: true, durationMs, ranTestFiles: [] as string[], …`.
  - When `flags.json`:
    - Calls `out(`${JSON.stringify(payload, null, 2)}\n`)`.
  - Otherwise:
    - Calls `out(`qa run: skipped test execution (${plan.summary.cached} cached, ${plan.summary.unco…`.
    - Walks through each warning in the plan's warnings:
      - Calls `err(`warning: ${warning}\n`)`.
    - Calls `out("next: " + verify + "\n")`.
  - Returns 0.
- Sets the spec directory to `loadConfig(plan.root).spec.dir`.
- Sets the stories by test file to whether `new Map<string, QaStory[]>()`.
- Walks through each entry in the runnable stories:
  - Walks through each test file in its story test files:
    - Looks up the test file in the stories by test file.
    - When the list exists:
      - Appends the entry's story to the list.
    - Otherwise:
      - Saves the test file in the stories by test file.
- Calls `planQaBatches(plan.root, specDir, testFiles, storiesByTestFile)`.
- Sets the all file results to whether `new Map<string, QaFileOutcome>()`.
- Sets the batch by file to whether `new Map<string, QaBatchOutcome>()`.
- Sets the run batch to `async (batch: PlannedBatch) => { const batchStories = new Map<string, readonly QaSt…`.
- Calls `plannedBatches.filter((batch) => batch.runner.id === "vitest")`.
- Calls `vitestBatches.filter((batch) => !batch.files.some(isBrowserTestFile))`.
- Calls `vitestBatches.filter((batch) => batch.files.some(isBrowserTestFile))`.
- Calls `plannedBatches.filter((batch) => batch.runner.id !== "vitest")`.
- Calls `Math.min(4, Math.max(1, os.availableParallelism()))`.
- Calls `Math.min(2, Math.max(1, Math.floor(os.availableParallelism() / 2)))`.
- Calls `Math.min(4, Math.max(1, os.availableParallelism()))`.
- Runs `pool(nodeBatches, runBatch, nodeConcurrency)` and `pool(browserBatches, runBatch, browserConcurrency)` and `pool(polyglotBatches, runBatch, polyglotConcurrency)` concurrently.
- For each `{ batch, outcome }` in `outcomes.flat()`:
  - Walks through each file in the batch's files:
    - Saves the file in the batch by file.
  - For each `[file, res]` in `outcome.fileResults`:
    - Saves the file in the all file results.
- Sets the receipt inputs to an empty list.
- Sets the evidence to an empty list.
- Sets the polyglot story tests cache to whether `new Map<string, Map<string, string[]> | undefined>()`.
- Sets the failed count to 0.
- Walks through each entry in the runnable stories:
  - Sets the story messages to an empty list.
  - Sets the runner remediations to whether `new Set<string>()`.
  - Sets the story passed to true.
  - Sets the story duration milliseconds to 0.
  - Walks through each test file in its story test files:
    - When `!entry.story.journeyFiles.includes(testFile)`:
      - Updates the story passed to false.
      - Appends No active journey cites " + entry.story.id + " in " + test… to the story messages.
    - Looks up the test file in the batch by file.
    - If `batch?.remediation`, adds the batch's remediation to the runner remediations.
    - Looks up the test file in the all file results.
    - When the file response is missing or `batch?.timedOut`:
      - Updates the story passed to false.
      - Sets the runner label to "Vitest" when the batch is missing or the batch's runner ID is "vitest", otherwise the batch's runner ID.
      - Calls ``${batch?.stderr ?? ""}\n${batch?.stdout ?? ""}`.trim().slice(-2000)`.
      - Sets the prefix to `batch?.timedOut ? `${runnerLabel} batch timed out after ${batch.timeoutMs}ms. For l…`.
      - Sets the message to ``${prefix}: ${fallbackMsg}`` when the fallback message exists, otherwise the prefix.
      - When `batch?.timedOut`:
        - Calls `storyMessages.unshift(message)`.
      - Otherwise:
        - Appends the message to the story messages.
      - If the file response is missing, skips to the next iteration.
    - Calls `attributeStoryFileOutcome( plan.root, specDir, entry.story.id, testFile, batch, fileRes…`.
    - Updates `storyDurationMs += attributed.durationMs`.
    - When the attributed's passed is missing:
      - Updates the story passed to false.
      - Appends `...attributed.messages` to the story messages.
    - When the batch exists and the batch's timed out is missing and the batch's exit code is not 0 or the batch's report success is false and `![...batch.fileResults.values()].some((result) => !r…`:
      - Updates the story passed to false.
      - Calls ``${batch.stderr}\n${batch.stdout}`.trim().slice(-2000)`.
      - Sets the prefix to ``${batch.runnerId} batch exited with code ${batch.exitCode} (${testFile})``.
      - Appends `tail ? `${prefix}: ${tail}` : prefix` to the story messages.
  - When the story passed is missing:
    - Calls `detectMissingPrebuildRemediation(storyMessages)`.
    - If the remediation exists, adds the remediation to the runner remediations.
    - Walks through each rem in the runner remediations:
      - If `!storyMessages.includes(rem)`, appends the rem to the story messages.
  - Sets the evidence directory to nothing (`undefined`).
  - When the story passed is missing:
    - Increments the failed count.
    - Calls `writeEvidenceBundle(plan.root, entry.story.slug, { storyId: entry.story.id, status: "fa…`.
    - Updates the evidence directory to the written's evidence directory.
    - Appends `{ storyId: entry.story.id, summaryPath: written.summaryPath…` to the evidence.
  - Appends `{ storyId: entry.story.id, fingerprint: entry.fingerprint, …` to the receipt inputs.
- Calls `planQa(plan.root, { all: true, branch: plan.branch })`.
- Sets the current to `new Map(refreshed.stories.map((entry) => [entry.story.id, entry]))`.
- When the retry is missing and the failed count is missing and `plannedBatches.some((batch) => batch.runner.id === "cargo")`:
  - Calls `runnableStories.filter((entry) => current.get(entry.story.id)?.fingerprint !== entry.fi…`.
  - Sets the new locks to whether `new Set<string>()`.
  - Walks through each entry in the changed:
    - Walks through each file in `current.get(entry.story.id)?.trackedFiles ?? []`:
      - If `path.basename(file)` is "Cargo.lock" and `!entry.trackedFiles.includes(file)` and `entry.trackedFiles.includes(path.posix.join(path.posix.dirnam…`, calls `newLocks.add(path.join(plan.root, file))`.
  - When `newLocks.size`:
    - Calls `createQaFingerprintMemo(readSpecs(plan.root), plan.root)`.
    - Walks through each lock in the new locks:
      - Saves the lock in the memo's file exists.
    - When `changed.every((entry) => { const fresh = current.get(entry.story.id); return fresh && computeStoryFingerprint(plan.root, fresh.story, { mem…`:
      - Walks through each entry in the changed:
        - Updates `entry.fingerprint = current.get(entry.story.id)!.fingerprint`.
      - Delegates to `executeQaRun(targetRoot, flags, cmd, out, err, { plan, started })`.
- Walks through each input in the receipt inputs:
  - When `current.get(input.storyId)?.fingerprint` is not its fingerprint and its status is "pass":
    - Updates `input.status = "fail"`.
    - Updates `input.note = "QA inputs changed during the run. Run " + cmd.run + " agai…`.
    - Increments the failed count.
- Calls `recordQaReceipts(plan.root, receiptInputs)`.
- Calls `Math.round(performance.now() - started)`.
- Sets the ok to whether the failed count is 0 and the missing is missing.
- Sets the next to `missing?.next ?? (ok ? verify : "Inspect the failed stories, repair their links or …`.
- Sets the payload to `{ ok, next, error: missing?.error, skipped: false, durationMs, ranTestFiles: testFi…`.
- When `flags.json`:
  - Calls `out(`${JSON.stringify(payload, null, 2)}\n`)`.
- Otherwise:
  - Sets the passed count to the recorded's length minus the failed count.
  - If the missing exists, calls `err(missing.error + "\n")`.
  - Calls `out(`qa run: ${passedCount}/${recorded.length} stories passed (${testFiles.length} test…`.
  - Walks through each warning in the plan's warnings:
    - Calls `err(`warning: ${warning}\n`)`.
  - Walks through each receipt in the recorded:
    - If its status is "fail" and `receipt.note`, calls `err(" ✗ " + receipt.storyId + " " + receipt.note + "\n")`.
  - Walks through each item in the evidence:
    - Calls `out(` ✗ ${item.storyId} — evidence: ${item.summaryPath}\n`)`.
  - Calls `out("next: " + next + "\n")`.
- Returns `ok ? 0 : 1`.

*Source: [cli.ts:635–900](../../../../../packages/vibestack/src/qa/cli.ts#L635-L900)*

### `runQaCommand(args, root?, io?)`

CLI handler for `vibestack qa <plan|run|record|status|clean>`. Returns the process exit code (0 on success, 1 on failure/invalid usage).

*Takes `args` (`readonly string[]`), optional `root`, and optional `io` (`QaCliIo`); asynchronously returns `Promise<number>`.*

- Sets the out to `io.stdout ?? ((text: string) => { process.stdout.write(text); })`.
- Sets the error to `io.stderr ?? ((text: string) => { process.stderr.write(text); })`.
- Sets `[subcommand, ...rest]` to the arguments.
- Calls `args.includes("--json")`.
- Sets the fail to `(message: string, next = "check the project path and arguments with `vibestack qa -…`.
- When the subcommand is missing or the subcommand is "help" or the subcommand is "--help" or the subcommand is "-h":
  - Calls `out(`${QA_USAGE}\n`)`.
  - Returns 0.
- Sets the flags to nothing (`undefined`).
- Tries to updates the flags to `parseFlags(rest)`; if that fails, delegates to `fail(error instanceof Error ? error.message : String(error))`.
- If the flags's positionals length exceeds 1, delegates to `fail("qa takes a single project directory")`.
- If the flags' story is present and `!flags.story.trim()`, delegates to `fail("--story requires a nonempty query")`.
- Sets the target root to `path.resolve(root, flags.positionals[0])` when `flags.positionals[0]`, otherwise `path.resolve(root)`.
- Tries the following:
  - If `!fs.statSync(targetRoot, { throwIfNoEntry: false })?.isDirectory()`, delegates to `fail("no project directory at " + targetRoot)`.
  - Calls `qaCommands(root, targetRoot, flags, subcommand === "trace")`.
  - Sets `{ run, check, trace }` to the cmd.
  - Sets the no match to `() => fail("no story matches " + flags.story, "Run `" + trace + "` to list the exac…`.
  - When the subcommand is "trace":
    - Calls `discoverCodeDirs(targetRoot)`.
    - Calls `readStoryMarkup(targetRoot, dirs)`.
    - Calls `readSpecs(targetRoot)`.
    - Calls `citations(targetRoot, dirs)`.
    - Calls `discoverStories(targetRoot, { markup, specs, citations: rows })`.
    - Sets the selected to `findStories(all, flags.story)` when `flags.story`, otherwise the all.
    - If `flags.story` and the selected's length is missing, delegates to `noMatch()`.
    - Sets the invalid to whether `new Set<string>()`.
    - Sets the problems to `[...missingCitations(specs, rows), ...storyLinkProblems(targetRoot, all, markup, tr…`.
    - Calls `createQaFingerprintMemo(specs, targetRoot)`.
    - Updates `memo.codeDirs = dirs`.
    - Calls `qaEvidence(targetRoot, flags.branch?.trim() || undefined)`.
    - Sets the verification to `(story: QaStory) => { const { fingerprint, unresolvedInput } = computeStoryFingerpr…`.
    - Calls `citationTargets(specs)`.
    - Calls `selected.map((story) => ({ qa: verification(story), id: story.id, line: story.line, own…`.
    - Sets the summary to `{ total: stories.length, linked: stories.filter((story) => story.links === "linked"…`.
    - Sets the next to `problems.length ? "Fix the named links, then rerun " + cmd.trace + " and " + cmd.ch…`.
    - When `flags.json`:
      - Calls `out(JSON.stringify({ ok: !problems.length, problems, summary, stories, next }, null, 2)…`.
    - Otherwise:
      - Walks through each story in the stories:
        - Calls `out(story.id + " (" + story.lang + ", " + story.module + ")\n")`.
        - Calls `out(" QA " + story.qa.status + " (" + story.qa.reason + ")\n")`.
        - Walks through each mark in its bindings:
          - Calls `out(" " + mark.file + ":" + mark.line + (mark.quint ? " → " + mark.quint : "") + "\n")`.
        - Walks through each rule in its rules:
          - Calls `out(" " + rule.line + " " + rule.key + " → " + (rule.definitions.join(", ") || (rule.fo…`.
        - If `story.driverFiles.length`, calls `out(" drivers " + story.driverFiles.join(", ") + "\n")`.
        - If `story.traceFiles.length`, calls `out(" traces " + story.traceFiles.join(", ") + "\n")`.
        - Calls `out(" source " + (story.srcFiles.join(", ") || "no shell citation") + "\n tests " + (st…`.
      - Walks through each problem in the problems:
        - Calls `err("✗ " + problem + "\n")`.
      - Calls `out(summary.linked + "/" + summary.total + " linked, " + summary.passing + " linked and…`.
      - Calls `out("next: " + next + "\n")`.
    - Returns `problems.length ? 1 : 0`.
  - When the subcommand is "plan":
    - Calls `planQa(targetRoot, { changed: flags.changed, base: flags.base, story: flags.story, all:…`.
    - If `flags.story` and the plan's stories length is missing, delegates to `noMatch()`.
    - Sets the next to `plan.stories.some((entry) => entry.story.testFiles.length) ? "Run `" + run + "` to …`.
    - When `flags.json`:
      - Calls `out(`${JSON.stringify({ ok: true, next, ...serializePlan(plan, flags.summary) }, null, …`.
    - Otherwise:
      - Calls `out(formatPlanText(plan, "qa plan", flags.summary))`.
      - Calls `out("next: " + next + "\n")`.
    - Returns 0.
  - When the subcommand is "status":
    - Calls `planQa(targetRoot, { all: true, branch: flags.branch })`.
    - Sets the covered to `plan.stories.filter((e) => e.story.coverage === "covered").length`.
    - Sets the uncovered to the plan's stories length minus the covered.
    - Sets the next to "Run `" + trace + "` and inspect the uncovered stories." when the uncovered exists, otherwise Run `" + ru….
    - Sets the payload to `{ ok: true, next, coverage: { covered, uncovered, total: plan.stories.length }, ...…`.
    - When `flags.json`:
      - Calls `out(`${JSON.stringify(payload, null, 2)}\n`)`.
    - Otherwise:
      - Calls `out(formatPlanText(plan, `qa status (${covered}/${plan.stories.length} stories covered)…`.
      - Calls `out("next: " + next + "\n")`.
    - Returns 0.
  - When the subcommand is "clean":
    - Calls `clearQaCache(targetRoot)`.
    - When `flags.json`:
      - Calls `out(`${JSON.stringify({ ok: true, ...result }, null, 2)}\n`)`.
    - Otherwise:
      - Calls `out(result.removed ? `cleared QA cache: ${result.path}\n` : `QA cache already clean: ${…`.
    - Returns 0.
  - When the subcommand is "record":
    - If `!flags.story?.trim()`, delegates to `fail("record requires --story <id-or-query>")`.
    - If the flags' status is neither "pass" nor "fail", delegates to `fail("record requires --status <pass|fail>")`.
    - Calls `discoverStories(targetRoot)`.
    - Calls `findStories(stories, flags.story)`.
    - If the matches is empty, delegates to `fail(`no story matched "${flags.story}"`)`.
    - If the matches' length exceeds 1, delegates to `fail(`multiple stories matched "${flags.story}": ${matches.map((m) => m.id).join(", ")}…`.
    - Sets the story to the first item in the matches.
    - Calls `computeStoryFingerprint(targetRoot, story)`.
    - Calls `recordQaReceipt(targetRoot, { storyId: story.id, fingerprint: fp.fingerprint, status: f…`.
    - When `flags.json`:
      - Calls `out(`${JSON.stringify({ ok: true, story: formatStoryRef(story), receipt }, null, 2)}\n`)`.
    - Otherwise:
      - Calls `out(`recorded [${receipt.status}] ${story.id} (${receipt.fingerprint.slice(0, 12)})\n`)`.
    - Returns 0.
  - If the subcommand is "run", delegates to `executeQaRun(targetRoot, flags, cmd, out, err)`.
  - Delegates to `fail(`unknown qa command: ${subcommand}`)`.
  If `error (error)` occurs:
    - Delegates to `fail(error instanceof Error ? error.message : String(error))`.

*Source: [cli.ts:906–1097](../../../../../packages/vibestack/src/qa/cli.ts#L906-L1097)*
