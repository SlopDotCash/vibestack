# Module Specification: `check.ts`

- **Source:** `packages/vibestack/src/testing/check.ts` (TypeScript, rev `98411e8b4323`)
- **Coverage:** 48 explained · 0 partial · 0 opaque (48 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `TestsOptions` | `maxWorkers?: number`, `onCitations?: (citations: readonly Citation[]) => void`, `onUncacheable?: () => void`, `runsVitest?: (dir: string) => boolean`, `skipRun?: boolean` | `check.ts:L22-L28` |
| type | `ReadTestsResult` | ReturnType<typeof readTests> | `check.ts:L458` |
| export interface | `PolyglotTestCheckResult` | readonly `problems: Reported<"tests">[]`, readonly `notes: Reported<"tests">[]`, readonly `citations: Citation[]` | `check.ts:L625-L629` |
| interface | `PolyglotTestFn` | readonly `attrLine?: number`, readonly `inactive?: boolean`, readonly `name: string`, readonly `line: number`, readonly `endLine: number` | `check.ts:L631-L637` |

## Behaviors

### `VITEST_CONFIG` (exported value)

- **Author intent (jsdoc):** The configuration every package shares (vibestack/testing/vitest.ts): `spec init` writes it, and `check` where test/ has nothing to run it.
- **Contract (declared/inferred):** Returns `"import { project } from \"vibestack/testing/vitest\";\n\nexport default project({ root: import.meta.dirname });\n"`

**Execution sequence:**
1. Sets `VITEST_CONFIG` to ``import { project } from "vibestack/testing/vitest";\n\nexport default project({ ro…`.

<details>
<summary>Details & Provenance (`check.ts:L20`, status: explained)</summary>

- Raw return type: `"import { project } from \"vibestack/testing/vitest\";\n\nexport default project({ root: import.meta.dirname });\n"`
- Source span: `packages/vibestack/src/testing/check.ts:20-20` (offsets `1580..1723`, hash `d13d8d89cf37`)

</details>

### `forwardedVitest` (exported function)

- **Inputs:** `root: string`, `runsVitest: (dir: string) => boolean`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `scripts`: Calls `packageScripts(root)`.
2. Sets `name` to `/^pnpm --filter (@[\w.-]+\/[\w.-]+) test$/.exec(scripts.test ?? "")?.[1]`.
3. **If** `!name || scripts.pretest || scripts.posttest || packageManager(root).name !== "…`:
   1. Returns `undefined`.
4. Stores as `matches`: Calls `workspaceMemberDirs(root).filter((dir) => manifest(path.join(root, dir)).name === name)`.
5. **If** `matches.length !== 1 || !runsVitest(matches[0] + "/")`:
   1. Returns `undefined`.
6. Stores as `child`: Calls `path.join(root, matches[0])`.
7. Stores as `manager`: Calls `packageManager(child)`.
8. **If** `manager.name !== "pnpm" || !manager.lock || manager.lock !== packageManager(roo…`:
   1. Returns `undefined`.
9. Stores as `app`: Calls `packageScripts(child)`.
10. Returns `app.test === "vitest run" && !app.pretest && !app.posttest ? matches[0] : undefined`.

<details>
<summary>Details & Provenance (`check.ts:L30-L42`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/testing/check.ts:30-42` (offsets `1933..2888`, hash `8e6d70be2c80`)

</details>

### `resolveTsconfigExtends` (function)

- **Inputs:** `fromFile: string`, `specifier: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `specifier.includes("${configDir}")`:
   1. Returns `undefined`.
2. Sets `pickFile` to `(candidate: string) => fs.statSync(candidate, { throwIfNoEntry: false })?.isFile() …`.
3. **If** `specifier.startsWith(".") || path.isAbsolute(specifier)`:
   1. Stores as `base`: Calls `path.resolve(path.dirname(fromFile), specifier)`.
   2. Returns `pickFile(base) ?? pickFile(`${base}.json`) ?? pickFile(path.join(base, "tsconfig.json"))`.
4. Stores as `req`: Calls `createRequire(fromFile)`.
5. **Loops (for-of)** over `const candidate of [specifier, `${specifier}.json`, `${specifier}/ts…`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `resolved`: Calls `req.resolve(candidate)`.
      2. **If** `pickFile(resolved)`:
         1. Returns `resolved`.
      **On failure** (`any exception`): handles via `undefined`.
6. Returns `undefined`.

<details>
<summary>Details & Provenance (`check.ts:L44-L59`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/testing/check.ts:44-59` (offsets `2890..3700`, hash `d677c1e13af7`)

</details>

### `tsconfigChain` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `[string, string][]`

**Execution sequence:**
1. Sets `cfg` to `undefined`.
2. **Loops (for)** over `let at = path.resolve(root); ; at = path.dirname(at)`:
   1. Stores as `candidate`: Calls `path.join(at, "tsconfig.json")`.
   2. **If** `fs.existsSync(candidate)`:
      1. Mutates state: cfg = candidate.
      2. **[Opaque expression]** `break;` (`check.ts:L65`).
   3. **If** `at === path.dirname(at)`:
      1. **[Opaque expression]** `break;` (`check.ts:L66`).
3. **If** `!cfg`:
   1. Returns `[]`.
4. Sets `fastFiles` to `[]`.
5. Sets `visited` to `new Set<string>()`.
6. Sets `walk` to `(file: string): boolean => { const resolved = path.resolve(file); if (visited.has(r…`.
7. **If** `walk(cfg)`:
   1. Returns result of: Calls `fastFiles.map((file) => [file, fileDigestIfExists(file)])`.
8. Stores as `ts`: Calls `tsApi()`.
9. Sets `seen` to `new Set<string>([path.resolve(cfg)])`.
10. Calls `ts.getParsedCommandLineOfConfigFile(cfg, {}, { ...ts.sys, readDirectory: () => [], read…`.
11. Returns result of: Calls `[...seen].sort().map((file) => [file, fileDigestIfExists(file)])`.

<details>
<summary>Details & Provenance (`check.ts:L61-L100`, status: explained)</summary>

- Raw return type: `[string, string][]`
- Source span: `packages/vibestack/src/testing/check.ts:61-100` (offsets `3702..5428`, hash `142278f075a4`)

</details>

### `isVitestScript` (function)

- **Inputs:** `script: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `/^(?:[A-Za-z_]\w*=\S+\s+)*(?:(?:pnpm\s+exec|npx|pnpx)\s+)?(?:(?:[^\s;&|]*\/)?vitest)(?:\s…`.

<details>
<summary>Details & Provenance (`check.ts:L102-L105`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/testing/check.ts:102-105` (offsets `5430..5673`, hash `bfb8ce70a200`)

</details>

### `specBelongsTo` (function)

- **Inputs:** `checking: string`, `dir: string`, `specDir: string`
- **Contract (declared/inferred):** Returns `(file: string) => boolean`

**Execution sequence:**
1. Sets `areaPattern` to `new RegExp(`^${escapeRegex(specDir)}/[^/]*/`)`.
2. Sets `owned` to `new Map<string, boolean>()`.
3. Stores as `target`: Calls `dir.slice(0, -1)`.
4. Sets `area` to `file.match(areaPattern)?.[0] ?? ""`.
5. **If** `!owned.has(area)`:
   1. Mutates state: Stores `area` → `(owner(checking, file) ?? "") === target` in `owned`.
6. Returns result of: Calls `owned.get(area)`.

<details>
<summary>Details & Provenance (`check.ts:L107-L116`, status: explained)</summary>

- Raw return type: `(file: string) => boolean`
- Source span: `packages/vibestack/src/testing/check.ts:107-116` (offsets `5675..6125`, hash `7306f15c9173`)

</details>

### `staticAnalysisKey` (function)

- **Inputs:** `checking: string`, `dir: string`, `root: string`, `specs: Spec[]`, `codeFiles: readonly string[]`, `scripts: Record<string, string>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `specDir` to `loadConfig(checking).spec.dir`.
2. Stores as `hash`: Calls `createHash("sha256").update(JSON.stringify(["static-tests-v5", dir, specDir]))`.
3. Sets `hasDrivers` to `false`.
4. **Loops (for-of)** over `const file of codeFiles`:
   1. **If** `file.startsWith("test/drivers/")`:
      1. Mutates state: hasDrivers = true.
   2. Calls `hash.update(`${file}\0${fileDigest(path.join(root, file))}\0`)`.
5. **If** `hasDrivers`:
   1. **Loops (for-of)** over `const [cfgFile, cfgDigest] of tsconfigChain(root)`:
      1. Calls `hash.update(`tsconfig:${cfgFile}\0${cfgDigest}\0`)`.
   2. Calls `hash.update(`pkg\0${fileDigestIfExists(path.join(root, "package.json"))}\0`)`.
6. Stores as `hasSrc`: Calls `fs.existsSync(path.join(root, "src"))`.
7. Calls `hash.update(`src:${hasSrc ? 1 : 0}\0`)`.
8. **If** `hasSrc`:
   1. Stores as `driverScripts`: Calls `Object.keys(scripts).filter((k) => k.startsWith("driver:")).sort()`.
   2. Calls `hash.update(JSON.stringify(driverScripts))`.
9. Stores as `belongs`: Calls `specBelongsTo(checking, dir, specDir)`.
10. **Loops (for-of)** over `const s of specs`:
   1. Sets `specBelongs` to `hasSrc && s.stories.length > 0 && !isStd(s.file) && belongs(s.file)`.
   2. Sets `hasDriverFile` to `specBelongs && fs.existsSync(path.join(root, "test/drivers", `${s.name}.ts`))`.
   3. Sets `hasTraceFile` to `specBelongs && fs.existsSync(path.join(root, "test/traces", `${s.name}.jsonl`))`.
   4. Calls `hash.update(JSON.stringify([ s.file, s.name, specBelongs, hasDriverFile, hasTraceFile, …`.
11. Returns ``static-v4:${hash.digest("hex")}``.

<details>
<summary>Details & Provenance (`check.ts:L118-L154`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/testing/check.ts:118-154` (offsets `6127..7753`, hash `2e7c61ece97e`)

</details>

### `tests` (exported function)

- **Author intent (jsdoc):** The tests stage of one of `codeDirs`: the rules its tests are held to, then its own `test` script, run in its directory. A pass is remembered until something the tests read changes, and not at all when it changed while they ran, as a test that writes the code does; in a `check` that Turborepo runs, which waits for the package's `test`, the script has just run and is not run again.
- **Inputs:** `checking: string`, `dir: string`, `specs: Spec[]`, `remember: Remember`, `mode: TestProfile`, `fresh: boolean`, `autoVitest: boolean`, `options?: TestsOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Reported<"tests" | "skipped">[]>`

**Execution sequence:**
1. Sets `said` to `[]`.
2. Stores as `root`: Calls `path.join(checking, dir)`.
3. **Runs protected scope** with failure handling:
   1. Stores as `scripts`: Calls `packageScripts(root)`.
   2. Stores as `codeFiles`: Calls `packageCode(root)`.
   3. Sets `specDir` to `loadConfig(checking).spec.dir`.
   4. Sets `computeStatic` to `(): { said: Reported<"tests">[]; citations: Citation[] } => { const staticSaid: Rep…`.
   5. Stores as `staticKey`: Calls `staticAnalysisKey(checking, dir, root, specs, codeFiles, scripts)`.
   6. Sets `staticResult` to `fresh ? computeStatic() : await remember(staticKey, () => Promise.resolve(computeSt…`.
   7. Calls `options?.onCitations?.(staticResult.citations)`.
   8. Calls `said.push(...staticResult.said)`.
   9. Sets `script` to `/no test specified/.test(scripts.test ?? "") ? undefined : scripts.test`.
   10. **If** `!script && autoVitest && fs.existsSync(path.join(root, "test"))`:
      1. Calls `said.push([true, "tests", addVitest(root)])`.
      2. Mutates state: script = "vitest run".
   11. **If** `!script`:
      1. Returns `said`.
   12. **If** `options?.skipRun`:
      1. Calls `said.push([true, "skipped", "tests skipped (--skip-tests): running test suite separatel…`.
      2. Returns `said`.
   13. Sets `forwarded` to `!dir && options?.runsVitest && forwardedVitest(checking, options.runsVitest)`.
   14. **If** `forwarded`:
      1. Calls `said.push([true, "tests", `forwarded to ${forwarded}, checked with that package`])`.
      2. Returns `said`.
   15. Stores as `manager`: Calls `packageManager(root)`.
   16. Stores as `fingerprint`: Calls `testInputs(root, mode)`.
   17. **If** `!fresh && fingerprint !== undefined && hasCompleteTestReceipt(root, mode, finge…`:
      1. Calls `said.push([true, "tests", "pass: the test runner recorded success for these inputs"])`.
      2. Returns `said`.
   18. Sets `runTests` to `async (): Promise<Reported<"tests">> => { const { NODE_TEST_CONTEXT: _, ...env } = …`.
   19. **If** `fingerprint === undefined`:
      1. Calls `options?.onUncacheable?.()`.
      2. Calls `said.push(await runTests())`.
      3. Returns `said`.
   20. Stores as `{ withTestsTools }`: Awaits `import("../cache.ts")`.
   21. Stores as `runsTools`: Calls `packageRunsFormalTools(root, "tests")`.
   22. Calls `said.push(await withTestsTools(runsTools, () => remember(fingerprint, runTests, ([ok]) …`.
   **On failure** (`error (e)`):
      1. **If** `e instanceof InstallationChanged`:
         1. **Throws** `e`.
      2. Calls `said.push([false, "tests", (e as Error).message])`.
4. Returns `said`.

<details>
<summary>Details & Provenance (`check.ts:L162-L256`, status: explained)</summary>

- Raw return type: `Promise<Reported<"tests" | "skipped">[]>`
- Source span: `packages/vibestack/src/testing/check.ts:162-256` (offsets `8159..13453`, hash `13c4dc437efe`)

</details>

### `addVitest` (function)

- **Author intent (jsdoc):** Set a package up to run test/ with Vitest, as `spec init` does, and say what was added.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `json`: Calls `manifest(root)`.
2. Calls `writeWhole(path.join(root, "package.json"), JSON.stringify({ ...json, scripts: { ...jso…`.
3. Sets `config` to `!fs.readdirSync(root).some((f) => /^vitest\.config\.[cm]?[jt]s$/.test(f))`.
4. **If** `config`:
   1. Calls `writeWhole(path.join(root, "vitest.config.ts"), VITEST_CONFIG)`.
5. Returns ``test/ had nothing to run it: added "test": "vitest run" to package.json${config ? ", and…`.

<details>
<summary>Details & Provenance (`check.ts:L259-L265`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/testing/check.ts:259-265` (offsets `13550..14085`, hash `0c5bd0b7ba3a`)

</details>

### `reaches` (function)

- **Author intent (jsdoc):** What a module import reaches: generated code, a test library, or anything else (the shell, a service, a helper).
- **Inputs:** `quoted: string`
- **Contract (declared/inferred):** Returns `"gen" | "library" | "outside"`

**Execution sequence:**
1. Stores as `module`: Calls `quoted.replace(/^["'`]|["'`]$/g, "")`.
2. Returns `/(?:^|\/)gen\//.test(module) ? "gen" : /^(?:vitest|@vitest\/.+|@effect\/vitest|effect(?:\…`.

<details>
<summary>Details & Provenance (`check.ts:L268-L271`, status: explained)</summary>

- Raw return type: `"gen" | "library" | "outside"`
- Source span: `packages/vibestack/src/testing/check.ts:268-271` (offsets `14207..14538`, hash `45d916d2888f`)

</details>

### `citationsInSpan` (function)

- **Inputs:** `spans: ReturnType<typeof fileCitationSpans>`, `start: number`, `end: number`
- **Contract (declared/inferred):** Returns `Citation[]`

**Execution sequence:**
1. Sets `citations` to `[]`.
2. **If** `!spans.length || start >= end`:
   1. Returns `citations`.
3. Sets `lo` to `0`.
4. Sets `hi` to `spans.length`.
5. **Loops (while)** over `lo < hi`:
   1. Sets `mid` to `(lo + hi) >> 1`.
   2. **If** `spans[mid].start < start`:
      1. Mutates state: lo = mid + 1.
      **Otherwise:**
         1. Mutates state: hi = mid.
6. **Loops (while)** over `lo < spans.length && spans[lo].end <= end`:
   1. Calls `citations.push(spans[lo++].citation)`.
7. Returns `citations`.

<details>
<summary>Details & Provenance (`check.ts:L273-L285`, status: explained)</summary>

- Raw return type: `Citation[]`
- Source span: `packages/vibestack/src/testing/check.ts:273-285` (offsets `14540..15016`, hash `e712ee9f4da6`)

</details>

### `readTests` (function)

- **Author intent (jsdoc):** The tests of one file, each as its line, whether it reaches only generated code and whether a citation covers it; `generated` when the file imports nothing but gen/ and test libraries. A test is a call of `it` or `test` and what it calls in the same file; it is covered by a citation in it, on the `describe` or layer around it, or in the file's header. Nothing, if the file cannot be read as tokens.
- **Inputs:** `text: string`, `file: string`, `specDir: string`
- **Contract (declared/inferred):** Returns `{ generated: boolean; tests: { line: number; generatedOnly: boolean; cited: boolean; empty: boolean; }[]; citations: Citation[]; } | undefined`

**Execution sequence:**
1. Stores as `tokens`: Calls `tokenize(text, file)`.
2. **If** `!tokens`:
   1. Returns `undefined`.
3. Sets `word` to `(i: number) => /^[A-Za-z_$][\w$]*$/.test(tokens[i]?.text ?? "")`.
4. Stores as `{ blocks, close, statements }`: Calls `scriptTests(tokens)`.
5. Sets `lineStarts` to `[0]`.
6. **Loops (for)** over `let p = text.indexOf("\n"); p !== -1; p = text.indexOf("\n", p + 1)`:
   1. Calls `lineStarts.push(p + 1)`.
7. Sets `lineOf` to `(pos: number) => { let lo = 0; let hi = lineStarts.length - 1; while (lo < hi) { co…`.
8. Sets `bound` to `new Map<string, ReturnType<typeof reaches>>()`.
9. Sets `helpers` to `new Map<string, { from: number; to: number }>()`.
10. Sets `header` to `text.length`.
11. **Loops (for-of)** over `const s of statements`:
   1. Sets `i` to `s.from`.
   2. **If** `tokens[i].text === "import" && tokens[i + 1]?.text !== "("`:
      1. **If** `tokens[i + 1]?.text === "type"`:
         1. **[Opaque expression]** `continue;` (`check.ts:L316`).
      2. Sets `fromAt` to `-1`.
      3. **Loops (for)** over `let j = i + 1; j <= s.to; j++`:
         1. **If** `tokens[j].depth === 0 && tokens[j].text === "from" && /^["']/.test(tokens[j + 1…`:
            1. Mutates state: fromAt = j.
            2. **[Opaque expression]** `break;` (`check.ts:L318`).
      4. Sets `module` to `tokens[fromAt < 0 ? i + 1 : fromAt + 1]?.text`.
      5. **If** `!module`:
         1. **[Opaque expression]** `continue;` (`check.ts:L320`).
      6. **Loops (for)** over `let j = i + 1; j < (fromAt < 0 ? i : fromAt); j++`:
         1. **If** `!word(j) || ["type", "as"].includes(tokens[j].text) || tokens[j + 1]?.text === …`:
            1. **[Opaque expression]** `continue;` (`check.ts:L322`).
         2. Sets `imported` to `tokens[j - 1]?.text === "as" ? j - 2 : j`.
         3. **If** `tokens[imported - 1]?.text !== "type"`:
            1. Mutates state: Stores `tokens[j].text` → `reaches(module)` in `bound`.
      7. **If** `fromAt < 0`:
         1. Mutates state: Stores ``import ${module}`` → `reaches(module)` in `bound`.
      8. **[Opaque expression]** `continue;` (`check.ts:L327`).
   3. Mutates state: header = Math.min(header, tokens[s.from].pos).
   4. **Loops (while)** over `i < tokens.length && ["export", "default", "declare", "asyn…`:
      1. Mutates state: Increments `i`.
   5. **If** `i >= tokens.length`:
      1. **[Opaque expression]** `continue;` (`check.ts:L331`).
   6. Stores as `end`: Calls `close(i + 1)`.
   7. Sets `declares` to `["function", "class"].includes(tokens[i].text) ? [tokens[i + 1]?.text === "*" ? i +…`.
   8. **Loops (for-of)** over `const d of declares`:
      1. **If** `d < tokens.length`:
         1. Mutates state: Stores `tokens[d].text` → `s` in `helpers`.
12. Sets `firstBlockAtOrAfter` to `(from: number) => { let lo = 0; let hi = blocks.length; while (lo < hi) { const mid…`.
13. Sets `enclosingStatement` to `(b: { from: number; to: number }) => { if (!statements.length) return undefined; le…`.
14. Sets `innerCache` to `new Map<object, number>()`.
15. Sets `inner` to `(r: { from: number; to: number }) => { let end = innerCache.get(r); if (end !== und…`.
16. Stores as `citationSpans`: Calls `fileCitationSpans(file, text, specDir, { tokens, blocks })`.
17. Sets `spanRange` to `(from: number, to: number): [number, number] => [tokens[from].pos, to < tokens.leng…`.
18. Stores as `headerCitations`: Calls `citationsInSpan(citationSpans, 0, header)`.
19. Sets `rangeCitations` to `new Map<object, Citation[]>()`.
20. Sets `citationsFor` to `(r: { from: number; to: number }) => { let citations = rangeCitations.get(r); if (!…`.
21. Sets `dynamicModule` to `(i: number) => { if (!["import", "require"].includes(tokens[i].text) || tokens[i + …`.
22. Sets `collectSpan` to `(from: number, to: number, named: Set<string>, onHelper: (helper: { from: number; t…`.
23. Sets `helperSummary` to `new Map<object, Set<string>>()`.
24. Sets `summarizeHelper` to `(h: { from: number; to: number }): Set<string> => { const cached = helperSummary.ge…`.
25. Sets `imported` to `[...bound.values()]`.
26. Sets `generated` to `imported.includes("gen") && !imported.includes("outside") && !tokens.some((_, i) =>…`.
27. Sets `activeBlocks` to `[]`.
28. Sets `citations` to `new Set<Citation>()`.
29. Stores as `results`: Calls `blocks.flatMap((b) => { let writeIdx = 0; for (let k = 0; k < activeBlocks.length; k++)…`.
30. Returns `{ generated, tests: results, citations: [...citations] }`.

<details>
<summary>Details & Provenance (`check.ts:L293-L456`, status: explained)</summary>

- Raw return type: `{ generated: boolean; tests: { line: number; generatedOnly: boolean; cited: boolean; empty: boolean; }[]; citations: Citation[]; } | undefined`
- Source span: `packages/vibestack/src/testing/check.ts:293-456` (offsets `15439..23087`, hash `ccbf859db451`)

</details>

### `readTestsCached` (function)

- **Inputs:** `absFile: string`, `relFile: string`, `specDir: string`
- **Contract (declared/inferred):** Returns `{ result: ReadTestsResult; lines: number; }`

**Execution sequence:**
1. Stores as `st`: Calls `fileStampText(absFile)`.
2. Sets `key` to ``${absFile}\0${specDir}``.
3. **If** `st !== undefined`:
   1. Stores as `hit`: Calls `readTestsCache.get(key)`.
   2. **If** `hit && hit.stamp === st`:
      1. Returns `hit`.
4. Stores as `{ text }`: Calls `readFileWithDigest(absFile)`.
5. Stores as `result`: Calls `readTests(text, relFile, specDir)`. *(callee intent: The tests of one file, each as its line, whether it reaches only generated code and whether a citation covers it; `generated` when the file imports nothing but gen/ and test libraries. A test is a call of `it` or `test` and what it calls in the same file; it is covered by a citation in it, on the `describe` or layer around it, or in the file's header. Nothing, if the file cannot be read as tokens.)*
6. Sets `lines` to `text.split("\n").length`.
7. **If** `st !== undefined`:
   1. **If** `readTestsCache.size >= 2_048`:
      1. Mutates state: Removes `readTestsCache.keys().next().value!` from `readTestsCache`.
   2. Mutates state: Stores `key` → `{ stamp: st, result, lines }` in `readTestsCache`.
8. Returns `{ result, lines }`.

<details>
<summary>Details & Provenance (`check.ts:L462-L477`, status: explained)</summary>

- Raw return type: `{ result: ReadTestsResult; lines: number; }`
- Source span: `packages/vibestack/src/testing/check.ts:462-477` (offsets `23329..24001`, hash `951380e5158a`)

</details>

### `typeScriptTestCitations` (exported function)

- **Inputs:** `absFile: string`, `relFile: string`, `specDir: string`
- **Contract (declared/inferred):** Returns `readonly Citation[]`

**Execution sequence:**
1. Returns `readTestsCached(absFile, relFile, specDir).result?.citations ?? []`.

<details>
<summary>Details & Provenance (`check.ts:L479-L481`, status: explained)</summary>

- Raw return type: `readonly Citation[]`
- Source span: `packages/vibestack/src/testing/check.ts:479-481` (offsets `24003..24195`, hash `85b140a68fcf`)

</details>

### `driverImportsCached` (function)

- **Inputs:** `root: string`, `driverFiles: readonly string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `!driverFiles.length`:
   1. Returns `[]`.
2. Stores as `cfgSig`: Calls `JSON.stringify([tsconfigChain(root), fileDigestIfExists(path.join(root, "package.json")…`.
3. Sets `uncached` to `[]`.
4. Sets `results` to `new Map<string, string[]>()`.
5. Sets `stamps` to `new Map<string, string>()`.
6. **Loops (for-of)** over `const file of driverFiles`:
   1. Stores as `abs`: Calls `path.join(root, file)`.
   2. Stores as `st`: Calls `fileStampText(abs)`.
   3. Sets `key` to ``${abs}\0${cfgSig}``.
   4. Sets `hit` to `st !== undefined ? driverImportsCache.get(key) : undefined`.
   5. **If** `hit && hit.stamp === st`:
      1. Mutates state: Stores `file` → `hit.problems` in `results`.
      **Otherwise:**
         1. **If** `st !== undefined`:
            1. Mutates state: Stores `file` → `st` in `stamps`.
         2. Calls `uncached.push([file, readFileWithDigest(abs).text])`.
7. **If** `uncached.length`:
   1. Stores as `found`: Calls `driverImports(root, uncached)`. *(callee intent: Each place a `test/drivers/` module of the package `root` imports or re-exports `gen/` as a value, as `file:line: module`.)*
   2. Sets `byFile` to `new Map<string, string[]>()`.
   3. **Loops (for-of)** over `const [file] of uncached`:
      1. Mutates state: Stores `file` → `[]` in `byFile`.
   4. **Loops (for-of)** over `const item of found`:
      1. Stores as `colon`: Calls `item.indexOf(":")`.
      2. Sets `file` to `colon >= 0 ? item.slice(0, colon) : ""`.
      3. Calls `byFile.get(file)?.push(item)`.
   5. **Loops (for-of)** over `const [file, problems] of byFile`:
      1. Mutates state: Stores `file` → `problems` in `results`.
      2. Stores as `st`: Calls `stamps.get(file)`.
      3. **If** `st !== undefined`:
         1. **If** `driverImportsCache.size >= 1_024`:
            1. Mutates state: Removes `driverImportsCache.keys().next().value!` from `driverImportsCache`.
         2. Mutates state: Stores ``${path.join(root, file)}\0${cfgSig}`` → `{ stamp: st, problems }` in `driverImportsCache`.
8. Returns result of: Calls `driverFiles.flatMap((file) => results.get(file) ?? [])`.

<details>
<summary>Details & Provenance (`check.ts:L483-L520`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/testing/check.ts:483-520` (offsets `24197..25795`, hash `5cca2992e69c`)

</details>

### `testRules` (function)

- **Author intent (jsdoc):** The rules a package's tests are held to (AGENTS.md, "Tests"): each reaches past generated code, which the spec proves, and cites what it serves. Beside them, notes: test files to consolidate, and specs of this package that its src/ may shell but that no test or driver checks.
- **Inputs:** `checking: string`, `dir: string`, `specs: Spec[]`, `codeFiles: readonly string[]`, `specDir: string`
- **Contract (declared/inferred):** Returns `Reported<"tests">[]`

**Execution sequence:**
1. Stores as `testFiles`: Calls `codeFiles.filter((file) => isTestFile(file) && /\.(?:[cm]?[jt]sx?|vibex?)$/.test(file))`.
2. Stores as `root`: Calls `path.join(checking, dir)`.
3. Sets `generatedOnly` to `[]`.
4. Sets `uncited` to `[]`.
5. Sets `empty` to `[]`.
6. Sets `checked` to `new Set<string>()`.
7. Sets `said` to `[]`.
8. **Loops (for-of)** over `const file of testFiles`:
   1. Stores as `{ result: read, lines }`: Calls `readTestsCached(path.join(root, file), file, specDir)`.
   2. **Loops (for-of)** over `const { spec } of read?.citations ?? []`:
      1. Calls `checked.add(spec)`.
   3. **If** `read?.generated`:
      1. Calls `generatedOnly.push(`${dir}${file}: imports nothing but gen/ and test libraries`)`.
   4. **Loops (for-of)** over `const t of read?.tests ?? []`:
      1. **If** `t.generatedOnly && !read!.generated`:
         1. Calls `generatedOnly.push(`${dir}${file}:${t.line}`)`.
      2. **If** `t.empty`:
         1. Calls `empty.push(`${dir}${file}:${t.line}`)`.
      3. **If** `!t.cited`:
         1. Calls `uncited.push(`${dir}${file}:${t.line}`)`.
   5. **If** `lines >= 15_000`:
      1. Calls `said.push([true, "tests", `note: ${dir}${file} has ${lines} lines; at 15,000, consolida…`.
9. **If** `generatedOnly.length`:
   1. Calls `said.push([false, "tests", `${generatedOnly.length} tests touch only generated code, wh…`.
10. **If** `empty.length`:
   1. Calls `said.push([false, "tests", `${empty.length} tests have no body: exercise the cited stor…`.
11. **If** `uncited.length`:
   1. Calls `said.push([false, "tests", `${uncited.length} tests cite no story or rule: cite the one…`.
12. Stores as `runners`: Calls `codeFiles.filter((file) => SUBDIR_VITEST_CONFIG_NAMES.includes(path.posix.basename(file…`.
13. Sets `groups` to `new Map<string, string[]>()`.
14. **Loops (for-of)** over `const f of testFiles`:
   1. Sets `key` to ``${runners.find((prefix) => f.startsWith(prefix)) ?? ""} ${/\.browser\.(?:spec|test…`.
   2. Mutates state: Stores `key` → `[...groups.get(key) ?? [], dir + f]` in `groups`.
15. **Loops (for-of)** over `const group of groups.values()`:
   1. **If** `group.length > 1`:
      1. Calls `said.push([true, "tests", `note: ${group.join(", ")} run in one runner, in one language…`.
16. **If** `fs.existsSync(path.join(root, "src"))`:
   1. Stores as `scripts`: Calls `packageScripts(root)`.
   2. Stores as `belongs`: Calls `specBelongsTo(checking, dir, specDir)`.
   3. Stores as `unchecked`: Calls `specs.filter((s) => s.stories.length && !isStd(s.file) && !isKind(s) && belongs(s.file)…`.
   4. **If** `unchecked.length`:
      1. Calls `said.push([true, "tests", `note: no test or driver checks ${unchecked.map((s) => s.file…`.
17. Returns `said`.

<details>
<summary>Details & Provenance (`check.ts:L527-L567`, status: explained)</summary>

- Raw return type: `Reported<"tests">[]`
- Source span: `packages/vibestack/src/testing/check.ts:527-567` (offsets `26091..29468`, hash `47c4282fb3c7`)

</details>

### `driverImports` (function)

- **Author intent (jsdoc):** Each place a `test/drivers/` module of the package `root` imports or re-exports `gen/` as a value, as `file:line: module`.
- **Inputs:** `root: string`, `entries: readonly (readonly [string, string])[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `!entries.length`:
   1. Returns `[]`.
2. Stores as `ts`: Calls `tsApi()`.
3. Stores as `config`: Calls `ts.findConfigFile(root, ts.sys.fileExists)`.
4. Sets `options` to `{ module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNex…`.
5. Stores as `cache`: Calls `ts.createModuleResolutionCache(root, (file) => file, options)`.
6. Returns result of: Calls `entries.flatMap(([file, text]) => { const source = ts.createSourceFile(path.resolve(roo…`.

<details>
<summary>Details & Provenance (`check.ts:L570-L623`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/testing/check.ts:570-623` (offsets `29600..33551`, hash `96df61c39b24`)

</details>

### `readCargoPkgNameFromDir` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns result of: Calls `readCargoPackageName(path.join(dir, "Cargo.toml"))`.

<details>
<summary>Details & Provenance (`check.ts:L661`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/testing/check.ts:661-661` (offsets `35212..35332`, hash `aeeb6e7c1dd9`)

</details>

### `stripLineCommentsByExt` (function)

- **Inputs:** `lines: readonly string[]`, `ext: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `ext === ".java" || ext === ".kt"`:
   1. Returns result of: Calls `jvmSource(lines.join("\n")).code.split("\n")`.
2. **If** `ext === ".rs"`:
   1. Returns result of: Calls `rustCodeLines(lines.join("\n"))`.
3. **If** `ext === ".py"`:
   1. Returns `scanPythonLines(lines).code`.
4. Sets `out` to `[]`.
5. Sets `inBlock` to `false`.
6. **Loops (for-of)** over `const raw of lines`:
   1. Sets `cur` to `raw`.
   2. **If** `inBlock`:
      1. Stores as `end`: Calls `cur.indexOf("*/")`.
      2. **If** `end < 0`:
         1. Calls `out.push("")`.
         2. **[Opaque expression]** `continue;` (`check.ts:L673`).
      3. Mutates state: cur = cur.slice(end + 2).
      4. Mutates state: inBlock = false.
   3. Mutates state: cur = cur.replace(/\/\*[\s\S]*?\*\//g, " ").
   4. Stores as `open`: Calls `cur.indexOf("/*")`.
   5. **If** `open >= 0`:
      1. Mutates state: cur = cur.slice(0, open).
      2. Mutates state: inBlock = true.
   6. Stores as `slash`: Calls `cur.indexOf("//")`.
   7. **If** `slash >= 0`:
      1. Mutates state: cur = cur.slice(0, slash).
   8. Calls `out.push(cur)`.
7. Returns `out`.

<details>
<summary>Details & Provenance (`check.ts:L663-L688`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/testing/check.ts:663-688` (offsets `35334..36179`, hash `c9544cc5b9be`)

</details>

### `parsePolyglotTestFunctions` (function)

- **Inputs:** `lines: readonly string[]`, `ext: string`, `code: readonly string[]`
- **Contract (declared/inferred):** Returns `PolyglotTestFn[]`

**Execution sequence:**
1. Sets `fns` to `[]`.
2. **If** `ext === ".rs"`:
   1. **Loops (for-of)** over `const span of scanRustTestFns(lines, code)`:
      1. Calls `fns.push({ ...span, line: span.startLine })`.
   2. Returns `fns`.
3. **If** `ext === ".py"`:
   1. Returns result of: Calls `scanPythonTestDefs(lines, code).map((s) => ({ ...s, line: s.startLine }))`.
4. **If** `ext === ".sol"`:
   1. **Loops (for)** over `let i = 0; i < lines.length; i += 1`:
      1. Stores as `m`: Calls `/^\s*function\s+((?:test|invariant)[A-Za-z0-9_]*)\s*\(/.exec(lines[i]!)`.
      2. **If** `m`:
         1. Calls `fns.push({ name: m[1]!, line: i + 1, endLine: findCodeBraceBlockEnd(lines, i, ext) })`.
   2. Returns `fns`.
5. **If** `ext === ".kt" || ext === ".java"`:
   1. Stores as `pkg`: Calls `code.map((line) => /^\s*package\s+([\w.]+)/.exec(line)?.[1]).find(Boolean)`.
   2. Sets `disabled` to `false`.
   3. Sets `test` to `false`.
   4. Sets `owner` to `undefined`.
   5. **Loops (for-of)** over `const [i, raw] of code.entries()`:
      1. Stores as `line`: Calls `raw.trim()`.
      2. **If** `!line`:
         1. **[Opaque expression]** `continue;` (`check.ts:L713`).
      3. Stores as `declaration`: Calls `line.replace(/^(?:@[\w.]+(?:\([^)]*\))?\s*)+/, (annotations) => { test ||= /@(?:[\w.]+\…`.
      4. **If** `!declaration`:
         1. **[Opaque expression]** `continue;` (`check.ts:L719`).
      5. Stores as `cls`: Calls `/^(?:(?:public|internal|open|final|abstract)\s+)*class\s+(\w+)/.exec(declaration)`.
      6. **If** `cls && (!owner || i >= owner.end)`:
         1. Mutates state: owner = { name: pkg ? pkg + "." + cls[1] : cls[1]!, end: findCodeBr….
         **Otherwise:**
            1. **If** `owner && i < owner.end && test`:
               1. Stores as `fn`: Calls `/^(?:(?:public|internal|override|suspend|final)\s+)*(?:fun|void)\s+([A-Za-z_]\w*|`[^`]+…`.
               2. **If** `fn`:
                  1. Stores as `name`: Calls `fn[1]!.replaceAll("`", "")`.
                  2. Sets `endLine` to `/\)\s*=/.test(declaration) ? i + 1 : findCodeBraceBlockEnd(code, i, ext)`.
                  3. Calls `fns.push({ name: owner.name + "." + name, line: i + 1, endLine, inactive: disabled || o…`.
      7. Mutates state: test = disabled = false.
   6. Returns `fns`.
6. **If** `ext === ".swift"`:
   1. Sets `annotatedRe` to `/^(?:(?:public|internal|private|override|async)\s+)*func\s+([A-Za-z_][A-Za-z0-9_]*)…`.
   2. Sets `unannotatedRe` to `/^(?:(?:public|internal|private|override|async)\s+)*func\s+(test[A-Za-z0-9_]*)\s*\(/`.
   3. Sets `sawTestAttr` to `false`.
   4. **Loops (for)** over `let i = 0; i < lines.length; i += 1`:
      1. Stores as `trimmed`: Calls `lines[i]!.trim()`.
      2. **If** `/^@Test\b/.test(trimmed)`:
         1. Mutates state: sawTestAttr = true.
         2. **[Opaque expression]** `continue;` (`check.ts:L741`).
      3. Sets `m` to `sawTestAttr ? annotatedRe.exec(trimmed) : unannotatedRe?.exec(trimmed)`.
      4. **If** `m`:
         1. Calls `fns.push({ name: m[1]!, line: i + 1, endLine: findCodeBraceBlockEnd(lines, i, ext) })`.
         2. Mutates state: sawTestAttr = false.
         **Otherwise:**
            1. **If** `trimmed && !trimmed.startsWith("@") && !trimmed.startsWith("//")`:
               1. Mutates state: sawTestAttr = false.
7. Returns `fns`.

<details>
<summary>Details & Provenance (`check.ts:L690-L752`, status: explained)</summary>

- Raw return type: `PolyglotTestFn[]`
- Source span: `packages/vibestack/src/testing/check.ts:690-752` (offsets `36181..39152`, hash `05d386b38566`)

</details>

### `rustInlineModules` (function)

- **Inputs:** `code: readonly string[]`
- **Contract (declared/inferred):** Returns `{ start: number; body: number; end: number; }[]`

**Execution sequence:**
1. Sets `modules` to `[]`.
2. **Loops (for)** over `let i = 0; i < code.length; i++`:
   1. **If** `!/^\s*#\s*\[\s*cfg\s*\(\s*test\s*\)\s*\]/.test(code[i]!)`:
      1. **[Opaque expression]** `continue;` (`check.ts:L757`).
   2. Sets `j` to `i`.
   3. **Loops (while)** over `j < code.length && /^\s*(?:#\s*\[[^\]]*\]\s*)?$/.test(code[…`:
      1. Mutates state: Increments `j`.
   4. **If** `j >= code.length || !/^(?:\s*#\s*\[[^\]]*\])*\s*(?:pub(?:\([^)]*\))?\s+)?mod\s+…`:
      1. **[Opaque expression]** `continue;` (`check.ts:L760`).
   5. Stores as `end`: Calls `findCodeBraceBlockEnd(code, j, ".rs")`.
   6. Calls `modules.push({ start: i + 1, body: j + 2, end })`.
   7. Mutates state: i = end - 1.
3. Returns `modules`.

<details>
<summary>Details & Provenance (`check.ts:L754-L766`, status: explained)</summary>

- Raw return type: `{ start: number; body: number; end: number; }[]`
- Source span: `packages/vibestack/src/testing/check.ts:754-766` (offsets `39154..39770`, hash `87e57fcb0bbc`)

</details>

### `classifyPolyglotImports` (function)

- **Inputs:** `codeLines: readonly string[]`, `ext: string`, `genCrateName: string | undefined`, `appCrateNames: ReadonlySet<string>`
- **Contract (declared/inferred):** Returns `{ hasGen: boolean; hasOutside: boolean; }`

**Execution sequence:**
1. Sets `hasGen` to `false`.
2. Sets `hasOutside` to `false`.
3. Sets `isGenCrate` to `(crate: string) => crate === "gen" || crate === genCrateName || crate.endsWith("_ge…`.
4. **If** `ext === ".rs"`:
   1. Stores as `joined`: Calls `codeLines.join("\n")`.
   2. **Loops (for-of)** over `const m of joined.matchAll(/\b(?:use|extern\s+crate)\s+(?:::…`:
      1. Sets `crate` to `m[1]`.
      2. **If** `isGenCrate(crate)`:
         1. Mutates state: hasGen = true.
         **Otherwise:**
            1. **If** `appCrateNames.has(crate) || crate === "crate" || crate === "super" || crate ===…`:
               1. Mutates state: hasOutside = true.
               **Otherwise:**
                  1. **If** `!RUST_STD_AND_TEST_CRATES.has(crate)`:
                     1. Mutates state: hasOutside = true.
   3. **Loops (for-of)** over `const m of joined.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\s*::/…`:
      1. Sets `crate` to `m[1]`.
      2. **If** `isGenCrate(crate)`:
         1. Mutates state: hasGen = true.
         **Otherwise:**
            1. **If** `appCrateNames.has(crate)`:
               1. Mutates state: hasOutside = true.
   4. Returns `{ hasGen, hasOutside }`.
5. **If** `ext === ".py"`:
   1. **Loops (for-of)** over `const { module } of pythonImports(codeLines)`:
      1. Sets `top` to `module.split(".")[0]`.
      2. **If** `top === "gen"`:
         1. Mutates state: hasGen = true.
         **Otherwise:**
            1. **If** `!PYTHON_STD_AND_TEST_MODS.has(top)`:
               1. Mutates state: hasOutside = true.
   2. Returns `{ hasGen, hasOutside }`.
6. **If** `ext === ".sol"`:
   1. **Loops (for-of)** over `const line of codeLines`:
      1. Stores as `m`: Calls `/^\s*import\s+(?:[^"']*\s+from\s+)?["']([^"']+)["']/.exec(line)`.
      2. **If** `!m`:
         1. **[Opaque expression]** `continue;` (`check.ts:L808`).
      3. Sets `spec` to `m[1]`.
      4. **If** `/(?:^|\/)gen\//.test(spec)`:
         1. Mutates state: hasGen = true.
         **Otherwise:**
            1. **If** `/^(?:forge-std|ds-test|@?openzeppelin|solmate|solady)\//.test(spec)`:
               1. **[Opaque expression]** `continue;` (`check.ts:L811`).
               **Otherwise:**
                  1. Mutates state: hasOutside = true.
   2. Returns `{ hasGen, hasOutside }`.
7. **If** `ext === ".swift"`:
   1. **Loops (for-of)** over `const line of codeLines`:
      1. Stores as `m`: Calls `/^\s*(?:@testable\s+)?import\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(line)`.
      2. **If** `!m`:
         1. **[Opaque expression]** `continue;` (`check.ts:L820`).
      3. Sets `mod` to `m[1]`.
      4. **If** `mod === "Gen" || mod.endsWith("Gen")`:
         1. Mutates state: hasGen = true.
         **Otherwise:**
            1. **If** `!SWIFT_STD_AND_TEST_MODS.has(mod)`:
               1. Mutates state: hasOutside = true.
   2. Returns `{ hasGen, hasOutside }`.
8. **If** `ext === ".kt"`:
   1. **Loops (for-of)** over `const line of codeLines`:
      1. Stores as `m`: Calls `/^\s*import\s+([A-Za-z_][A-Za-z0-9_.*]*)/.exec(line)`.
      2. **If** `!m`:
         1. **[Opaque expression]** `continue;` (`check.ts:L831`).
      3. Sets `pkg` to `m[1]`.
      4. **If** `pkg.startsWith("gen.") || pkg.includes(".gen.")`:
         1. Mutates state: hasGen = true.
         **Otherwise:**
            1. **If** `/^(?:org\.junit\.|kotlin\.|kotlinx\.|java\.|javax\.|io\.mockk\.|com\.google\.co…`:
               1. **[Opaque expression]** `continue;` (`check.ts:L834`).
               **Otherwise:**
                  1. Mutates state: hasOutside = true.
9. Returns `{ hasGen, hasOutside }`.

<details>
<summary>Details & Provenance (`check.ts:L768-L839`, status: explained)</summary>

- Raw return type: `{ hasGen: boolean; hasOutside: boolean; }`
- Source span: `packages/vibestack/src/testing/check.ts:768-839` (offsets `39772..42350`, hash `9e5c11af1470`)

</details>

### `isSkippableLeadingLine` (function)

- **Inputs:** `trimmed: string`, `ext: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!trimmed`:
   1. Returns `true`.
2. **If** `(ext === ".kt" || ext === ".java") && trimmed.startsWith("@")`:
   1. Returns result of: Calls `/^(?:@[\w.]+(?:\([^)]*\))?\s*)+$/.test(trimmed)`.
3. **If** `ext === ".py"`:
   1. Returns `trimmed.startsWith("#") || trimmed.startsWith("@")`.
4. **If** `ext === ".rs"`:
   1. Returns `trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*") || /^#\s*…`.
5. Returns `trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*") || trimme…`.

<details>
<summary>Details & Provenance (`check.ts:L841-L847`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/testing/check.ts:841-847` (offsets `42352..42925`, hash `de1911efedf0`)

</details>

### `readPolyglotSourceLines` (function)

- **Inputs:** `ownerRoot: string`, `file: string`
- **Contract (declared/inferred):** Returns `{ ext: string; rawLines: string[]; codeLines: string[]; }`

**Execution sequence:**
1. Stores as `ext`: Calls `path.extname(file).toLowerCase()`.
2. Stores as `rawLines`: Calls `readFileWithDigest(path.join(ownerRoot, file)).text.split(/\r?\n/)`.
3. Returns `{ ext, rawLines, codeLines: stripLineCommentsByExt(rawLines, ext) }`.

<details>
<summary>Details & Provenance (`check.ts:L849-L853`, status: explained)</summary>

- Raw return type: `{ ext: string; rawLines: string[]; codeLines: string[]; }`
- Source span: `packages/vibestack/src/testing/check.ts:849-853` (offsets `42927..43267`, hash `380da52b05ca`)

</details>

### `configuredPolyglotDrivers` (exported function)

- **Inputs:** `ownerRoot: string`, `owner: ResolvedOwnerConfig`, `members: readonly string[]`
- **Contract (declared/inferred):** Returns `ReadonlySet<string>`

**Execution sequence:**
1. Sets `files` to `new Set<string>()`.
2. **Loops (for-of)** over `const { command, cwd } of Object.values(owner.drivers)`:
   1. Stores as `cargo`: Calls `parseCargoRunCommand(command)`.
   2. **If** `cargo`:
      1. Stores as `pkg`: Calls `cargo.buildArgs.findIndex((arg) => arg === "-p" || arg === "--package")`.
      2. Sets `name` to `pkg < 0 ? undefined : cargo.buildArgs[pkg + 1]?.replaceAll("-", "_")`.
      3. Stores as `scope`: Calls `path.posix.join(cwd, cargo.manifestPath ? path.posix.dirname(cargo.manifestPath) : ".")`.
      4. **Loops (for-of)** over `const dir of ["", ...members]`:
         1. **If** `scope !== "." && scope !== dir && !dir.startsWith(scope + "/")`:
            1. **[Opaque expression]** `continue;` (`check.ts:L868`).
         2. Stores as `crate`: Calls `readCargoPkgNameFromDir(path.join(ownerRoot, dir))`.
         3. **If** `name && crate !== name`:
            1. **[Opaque expression]** `continue;` (`check.ts:L870`).
         4. **If** `crate === cargo.binName.replaceAll("-", "_")`:
            1. Calls `files.add(path.posix.join(dir, "src/main.rs"))`.
         5. Calls `files.add(path.posix.join(dir, "src/bin", cargo.binName + ".rs"))`.
         6. Calls `files.add(path.posix.join(dir, "src/bin", cargo.binName, "main.rs"))`.
      **Otherwise:**
         1. Stores as `parsed`: Calls `parseCommandString(command)`.
         2. **If** `!parsed`:
            1. **[Opaque expression]** `continue;` (`check.ts:L877`).
         3. Stores as `script`: Calls `[parsed.command, ...parsed.args].find((arg) => arg.endsWith(".py"))`.
         4. **If** `script`:
            1. Calls `files.add(path.posix.join(cwd, script))`.
         5. Stores as `moduleIndex`: Calls `parsed.args.indexOf("-m")`.
         6. Sets `module` to `moduleIndex < 0 ? undefined : parsed.args[moduleIndex + 1]`.
         7. **If** `module && /^[\w.]+$/.test(module)`:
            1. **Loops (for-of)** over `const dir of ["", "src"]`:
               1. Calls `files.add(path.posix.join(cwd, dir, module.replaceAll(".", "/") + ".py"))`.
3. **Loops (for-of)** over `const file of files`:
   1. **If** `file.startsWith("../") || path.isAbsolute(file) || !fs.statSync(path.join(owner…`:
      1. Mutates state: Removes `file` from `files`.
4. Returns `files`.

<details>
<summary>Details & Provenance (`check.ts:L855-L891`, status: explained)</summary>

- Raw return type: `ReadonlySet<string>`
- Source span: `packages/vibestack/src/testing/check.ts:855-891` (offsets `43269..45196`, hash `9127b354d9c0`)

</details>

### `checkPolyglotDriverOracle` (function)

- **Inputs:** `ownerRoot: string`, `driverFiles: readonly string[]`, `genCrateName: string | undefined`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `problems` to `[]`.
2. **Loops (for-of)** over `const file of driverFiles`:
   1. Stores as `{ ext, codeLines }`: Calls `readPolyglotSourceLines(ownerRoot, file)`.
   2. **If** `ext === ".rs"`:
      1. **Loops (for-of)** over `const issue of rustOracleIssues(codeLines, genCrateName)`:
         1. Calls `problems.push(file + ":" + issue)`.
      **Otherwise:**
         1. **If** `ext === ".py"`:
            1. **Loops (for-of)** over `const { line, module } of pythonImports(codeLines)`:
               1. **If** `!/^gen(?:\.|$)/.test(module) || /^gen\.\w*_conformance$/.test(module)`:
                  1. **[Opaque expression]** `continue;` (`check.ts:L907`).
               2. Calls `problems.push(`${file}:${line}: imports oracle module ${module}. Import the runner from…`.
            **Otherwise:**
               1. **If** `ext === ".sol"`:
                  1. **Loops (for)** over `let i = 0; i < codeLines.length; i += 1`:
                     1. Sets `line` to `codeLines[i]`.
                     2. Stores as `m`: Calls `/^\s*import\s+(?:[^"']*\s+from\s+)?["']([^"']+)["']/.exec(line)`.
                     3. **If** `m && /(?:^|\/)gen\//.test(m[1]!) && !/(?:^|\/)I[A-Z]\w*\.sol$|ConformanceBase\.…`:
                        1. Calls `problems.push(`${file}:${i + 1}: imports oracle ${m[1]}`)`.
                  **Otherwise:**
                     1. **If** `ext === ".swift" || ext === ".kt"`:
                        1. **Loops (for)** over `let i = 0; i < codeLines.length; i += 1`:
                           1. Sets `line` to `codeLines[i]`.
                           2. **If** `/\bgen\b.*\b(?:step|enabled|inv|initial)\b/.test(line)`:
                              1. Calls `problems.push(`${file}:${i + 1}: references gen oracle directly`)`.
3. Returns `problems`.

<details>
<summary>Details & Provenance (`check.ts:L893-L928`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/testing/check.ts:893-928` (offsets `45198..46711`, hash `b53981408852`)

</details>

### `collectCargoWorkspaceMembers` (function)

- **Inputs:** `root: string`, `ownerRoot: string`, `dirPrefix: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `normRel` to `(rel: string) => rel.replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "")`.
2. Sets `declaredOwners` to `new Set<string>()`.
3. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const ownerDir of Object.values(loadConfig(root).spec.owners)`:
      1. Stores as `norm`: Calls `normRel(ownerDir)`.
      2. **If** `norm`:
         1. Calls `declaredOwners.add(norm)`.
   **On failure** (`any exception`): handles via `undefined`.
4. Returns result of: Calls `discoverCargoWorkspaceMembers(ownerRoot, { excludeDirs: declaredOwners, dirPrefix, skip…`.

<details>
<summary>Details & Provenance (`check.ts:L930-L940`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/testing/check.ts:930-940` (offsets `46713..47288`, hash `12be171161dd`)

</details>

### `polyglotCacheSig` (function)

- **Inputs:** `ownerRoot: string`, `specDir: string`, `codeFiles: readonly string[]`, `specs: readonly Spec[]`, `ownerCfg: ResolvedOwnerConfig`, `workspaceMembers: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `hash`: Calls `createHash("sha256")`.
2. Calls `hash.update(JSON.stringify(["polyglot-static-v4", specDir, ownerCfg.lang, ownerCfg.driv…`.
3. **Loops (for-of)** over `const file of codeFiles`:
   1. Stores as `abs`: Calls `path.join(ownerRoot, file)`.
   2. Calls `hash.update(`${file}\0${fileStampText(abs) ?? fileDigest(abs)}\0`)`.
4. **Loops (for-of)** over `const dir of ["gen", "", ...workspaceMembers]`:
   1. Stores as `manifest`: Calls `path.join(ownerRoot, dir, "Cargo.toml")`.
   2. Calls `hash.update(dir + "\0" + (fileStampText(manifest) ?? fileDigestIfExists(manifest)) + "\…`.
5. **Loops (for-of)** over `const s of specs`:
   1. Calls `hash.update(JSON.stringify([ s.file, s.name, s.stories.map((t) => t.title), s.rules.map…`.
6. Returns result of: Calls `hash.digest("hex")`.

<details>
<summary>Details & Provenance (`check.ts:L944-L973`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/testing/check.ts:944-973` (offsets `47391..48477`, hash `05dcfb8c9c16`)

</details>

### `analyzeTestCitations` (function)

- **Inputs:** `lines: readonly string[]`, `code: readonly string[]`, `ext: string`, `inline: boolean`, `citeLines: readonly number[]`, `genCrateName: string | undefined`, `appCrateNames: ReadonlySet<string>`
- **Contract (declared/inferred):** Returns `{ fns: PolyglotTestFn[]; active: Set<number>; all: Set<number>; byCitation: Map<number, string[]>; uncited: number[]; inactive: number[]; fileGenerated: boolean; generated: number…`

**Execution sequence:**
1. Stores as `fns`: Calls `parsePolyglotTestFunctions(lines, ext, code)`.
2. Sets `modules` to `inline ? rustInlineModules(code) : []`.
3. Stores as `{ hasGen, hasOutside }`: Calls `classifyPolyglotImports(code, ext, genCrateName, appCrateNames)`.
4. Sets `fileGenerated` to `hasGen && !hasOutside && !inline`.
5. Sets `isGenerated` to `!hasGen || fileGenerated ? undefined : ext === ".py" ? pythonTestReach(code, PYTHON…`.
6. Sets `generated` to `[]`.
7. Sets `active` to `new Set<number>()`.
8. Sets `byCitation` to `new Map<number, string[]>()`.
9. Sets `all` to `new Set<number>()`.
10. Sets `uncited` to `[]`.
11. Sets `inactive` to `[]`.
12. Sets `leading` to `(line: number) => { while (line > 1 && isSkippableLeadingLine(lines[line - 2]!.trim…`.
13. Sets `headerEnd` to `(at: number) => { while (at <= lines.length && isSkippableLeadingLine(lines[at - 1]…`.
14. Sets `fileHeader` to `!inline && fns.length ? Math.min(headerEnd(1), leading(fns[0]!.attrLine ?? fns[0]!.…`.
15. **Loops (for-of)** over `const mod of modules`:
   1. Stores as `start`: Calls `leading(mod.start)`.
   2. **Loops (for-of)** over `const ln of citeLines`:
      1. **If** `ln >= start && ln <= mod.end`:
         1. Calls `all.add(ln)`.
16. **Loops (for-of)** over `const fn of fns`:
   1. Stores as `start`: Calls `leading(fn.attrLine ?? fn.line)`.
   2. Stores as `mod`: Calls `modules.find((m) => m.body <= fn.line && m.end >= fn.line)`.
   3. Sets `first` to `mod && fns.find((f) => f.line >= mod.body)`.
   4. Sets `modHead` to `first && mod ? Math.min(headerEnd(mod.body), leading(first.attrLine ?? first.line))…`.
   5. Sets `modStart` to `mod ? leading(mod.start) : 0`.
   6. Stores as `bound`: Calls `citeLines.filter((ln) => ln < fileHeader || (ln >= modStart && ln < modHead) || (ln >= …`.
   7. **Loops (for-of)** over `const ln of bound`:
      1. Calls `all.add(ln)`.
   8. **If** `fn.inactive`:
      1. Calls `inactive.push(fn.line)`.
      2. **[Opaque expression]** `continue;` (`check.ts:L1021`).
   9. **If** `!bound.length`:
      1. Calls `uncited.push(fn.line)`.
   10. **If** `fileGenerated`:
      1. **[Opaque expression]** `continue;` (`check.ts:L1024`).
   11. **If** `isGenerated?.(fn.line, fn.endLine)`:
      1. Calls `generated.push(fn.line)`.
      2. **[Opaque expression]** `continue;` (`check.ts:L1027`).
   12. **Loops (for-of)** over `const ln of bound`:
      1. Calls `active.add(ln)`.
      2. Stores as `list`: Calls `byCitation.get(ln)`.
      3. **If** `list`:
         1. Calls `list.push(fn.name)`.
         **Otherwise:**
            1. Mutates state: Stores `ln` → `[fn.name]` in `byCitation`.
17. Returns `{ fns, active, all, byCitation, uncited, inactive, fileGenerated, generated }`.

<details>
<summary>Details & Provenance (`check.ts:L975-L1037`, status: explained)</summary>

- Raw return type: `{ fns: PolyglotTestFn[]; active: Set<number>; all: Set<number>; byCitation: Map<number, string[]>; uncited: number[]; inactive: number[]; fileGenerated: boolean; generated: number…`
- Source span: `packages/vibestack/src/testing/check.ts:975-1037` (offsets `48479..51085`, hash `ec297f74ef5a`)

</details>

### `polyglotBindings` (function)

- **Inputs:** `absFile: string`, `relFile: string`, `specDir: string`
- **Contract (declared/inferred):** Returns `{ fns: PolyglotTestFn[]; active: Set<number>; all: Set<number>; byCitation: Map<number, string[]>; uncited: number[]; inactive: number[]; fileGenerated: boolean; generated: number…`

**Execution sequence:**
1. Stores as `citeLines`: Calls `cachedFileCitations(relFile, absFile, specDir).map((row) => Number(row.at.slice(row.at.…`.
2. Stores as `{ ext, rawLines, codeLines }`: Calls `readPolyglotSourceLines(path.dirname(absFile), path.basename(absFile))`.
3. Sets `generated` to `undefined`.
4. Sets `appCrates` to `new Set<string>()`.
5. **If** `ext === ".rs"`:
   1. **Loops (for)** over `let dir = path.dirname(absFil…; dir !== path.dirname(dir); dir = path.dirname(dir)`:
      1. Stores as `name`: Calls `readCargoPkgNameFromDir(dir)`.
      2. **If** `name`:
         1. Calls `appCrates.add(name)`.
      3. Mutates state: generated ??= readCargoPkgNameFromDir(path.join(dir, "gen")).
      4. **If** `fs.existsSync(path.join(dir, specDir)) || fs.existsSync(path.join(dir, ".git"))`:
         1. **[Opaque expression]** `break;` (`check.ts:L1049`).
6. Returns result of: Calls `analyzeTestCitations(rawLines, codeLines, ext, ext === ".rs" && !isPolyglotTestFile(rel…`.

<details>
<summary>Details & Provenance (`check.ts:L1039-L1053`, status: explained)</summary>

- Raw return type: `{ fns: PolyglotTestFn[]; active: Set<number>; all: Set<number>; byCitation: Map<number, string[]>; uncited: number[]; inactive: number[]; fileGenerated: boolean; generated: number…`
- Source span: `packages/vibestack/src/testing/check.ts:1039-1053` (offsets `51087..52004`, hash `a82b4c9c9e3b`)

</details>

### `polyglotTestNames` (exported function)

- **Inputs:** `absFile: string`, `specDir: string`
- **Contract (declared/inferred):** Returns `ReadonlyMap<number, readonly string[]>`

**Execution sequence:**
1. Returns `polyglotBindings(absFile, absFile, specDir).byCitation`.

<details>
<summary>Details & Provenance (`check.ts:L1055-L1057`, status: explained)</summary>

- Raw return type: `ReadonlyMap<number, readonly string[]>`
- Source span: `packages/vibestack/src/testing/check.ts:1055-1057` (offsets `52006..52182`, hash `6afcb91aa81e`)

</details>

### `polyglotTestCitationLines` (exported function)

- **Inputs:** `absFile: string`, `relFile: string`, `specDir: string`
- **Contract (declared/inferred):** Returns `ReadonlySet<number>`

**Execution sequence:**
1. **If** `POLYGLOT_DRIVER_FILE_RE.test(relFile)`:
   1. Returns `new Set()`.
2. Returns `polyglotBindings(absFile, relFile, specDir).active`.

<details>
<summary>Details & Provenance (`check.ts:L1059-L1062`, status: explained)</summary>

- Raw return type: `ReadonlySet<number>`
- Source span: `packages/vibestack/src/testing/check.ts:1059-1062` (offsets `52184..52425`, hash `28565cb16056`)

</details>

### `rustInlineCitationLines` (exported function)

- **Inputs:** `absFile: string`, `relFile: string`, `specDir: string`
- **Contract (declared/inferred):** Returns `ReadonlySet<number>`

**Execution sequence:**
1. Returns `polyglotBindings(absFile, relFile, specDir).all`.

<details>
<summary>Details & Provenance (`check.ts:L1064-L1066`, status: explained)</summary>

- Raw return type: `ReadonlySet<number>`
- Source span: `packages/vibestack/src/testing/check.ts:1064-1066` (offsets `52427..52600`, hash `c362caa26344`)

</details>

### `isPolyglotTestFile` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!POLYGLOT_EXT_RE.test(file)`:
   1. Returns `false`.
2. **If** `POLYGLOT_DRIVER_FILE_RE.test(file) || SOLIDITY_GEN_BASE_RE.test(file)`:
   1. Returns `false`.
3. Returns `isTestFile(file) || /(?:^|\/)(?:test_[^/]+|[^/]+_test)\.py$/.test(file) || /^tests?\/.*\.…`.

<details>
<summary>Details & Provenance (`check.ts:L1068-L1072`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/testing/check.ts:1068-1072` (offsets `52602..52942`, hash `01fd5491ad9c`)

</details>

### `checkPolyglotTestFiles` (exported function)

- **Author intent (jsdoc):** Enforce all Vibestack static test rules across polyglot owners (`.rs`, `.py`, `.sol`, `.swift`, `.kt`): dangling citations, test-function citations, reach-past-`gen/`, driver oracle isolation, and unchecked-story notes.
- **Inputs:** `root: string`, `dir: string`, `specs: readonly Spec[]`, `ownerCfg: ResolvedOwnerConfig`
- **Contract (declared/inferred):** Returns `PolyglotTestCheckResult`

**Execution sequence:**
1. Sets `dirPrefix` to `!dir || dir === "." ? "" : dir.endsWith("/") ? dir : `${dir}/``.
2. Sets `ownerRoot` to `dirPrefix ? path.join(root, dirPrefix) : root`.
3. Sets `problems` to `[]`.
4. Sets `notes` to `[]`.
5. **If** `!fs.existsSync(ownerRoot)`:
   1. Returns `{ problems, notes, citations: [] }`.
6. Sets `specDir` to `loadConfig(root).spec.dir`.
7. Stores as `workspaceMembers`: Calls `collectCargoWorkspaceMembers(root, ownerRoot, dirPrefix)`.
8. Sets `codeFileSet` to `new Set(packageCode(ownerRoot))`.
9. **Loops (for-of)** over `const memberRel of workspaceMembers`:
   1. **Loops (for-of)** over `const file of packageCode(path.join(ownerRoot, memberRel))`:
      1. Calls `codeFileSet.add(`${memberRel}/${file}`)`.
10. Stores as `codeFiles`: Calls `[...codeFileSet] .sort() .filter((file) => !/(?:^|\/)venv\//.test(file) && !(ownerCfg.l…`.
11. Sets `cacheKey` to ``${path.resolve(ownerRoot)}\0${dirPrefix}\0${specDir}``.
12. Stores as `sig`: Calls `polyglotCacheSig(ownerRoot, specDir, codeFiles, specs, ownerCfg, workspaceMembers)`.
13. Stores as `cached`: Calls `polyglotTestCheckCache.get(cacheKey)`.
14. **If** `cached && cached.sig === sig`:
   1. Returns `cached.result`.
15. Stores as `dirCitations`: Calls `codeFiles.flatMap((file) => cachedFileCitations(dirPrefix + file, path.join(ownerRoot, …`.
16. Stores as `dangling`: Calls `missingCitations([...specs], dirCitations)`.
17. **If** `dangling.length`:
   1. Calls `problems.push([false, "tests", `${dangling.length} citations name no story or rule of t…`.
18. Stores as `genCrateName`: Calls `readCargoPkgNameFromDir(path.join(ownerRoot, "gen"))`.
19. Sets `appCrateNames` to `new Set<string>()`.
20. Stores as `rootAppCrate`: Calls `readCargoPkgNameFromDir(ownerRoot)`.
21. **If** `rootAppCrate`:
   1. Calls `appCrateNames.add(rootAppCrate)`.
22. **Loops (for-of)** over `const memberRel of workspaceMembers`:
   1. Stores as `memberCrate`: Calls `readCargoPkgNameFromDir(path.join(ownerRoot, memberRel))`.
   2. **If** `memberCrate`:
      1. Calls `appCrateNames.add(memberCrate)`.
23. Stores as `configured`: Calls `configuredPolyglotDrivers(ownerRoot, ownerCfg, workspaceMembers)`.
24. Stores as `driverFiles`: Calls `codeFiles.filter((file) => POLYGLOT_DRIVER_FILE_RE.test(file) || configured.has(file))`.
25. Stores as `tsDrivers`: Calls `driverFiles.filter((file) => /\.(?:[cm]?[jt]sx?|vibex?)$/.test(file))`.
26. Stores as `polyDrivers`: Calls `driverFiles.filter((file) => POLYGLOT_EXT_RE.test(file))`.
27. Sets `oracleIssues` to `[ ...driverImportsCached(ownerRoot, tsDrivers).map((p) => dirPrefix + p), ...checkP…`.
28. **If** `oracleIssues.length`:
   1. Calls `problems.push([ false, "tests", "a driver imports gen/ oracle logic directly: it must d…`.
29. Sets `citationLinesByFile` to `new Map<string, number[]>()`.
30. **Loops (for-of)** over `const row of dirCitations`:
   1. Stores as `colon`: Calls `row.at.lastIndexOf(":")`.
   2. **If** `colon <= 0`:
      1. **[Opaque expression]** `continue;` (`check.ts:L1141`).
   3. Stores as `f`: Calls `row.at.slice(0, colon)`.
   4. Stores as `lineNum`: Calls `Number.parseInt(row.at.slice(colon + 1), 10)`.
   5. **If** `!Number.isFinite(lineNum)`:
      1. **[Opaque expression]** `continue;` (`check.ts:L1144`).
   6. Sets `list` to `citationLinesByFile.get(f) ?? []`.
   7. Calls `list.push(lineNum)`.
   8. Mutates state: Stores `f` → `list` in `citationLinesByFile`.
31. Sets `generatedOnly` to `[]`.
32. Sets `uncited` to `[]`.
33. Sets `inactive` to `[]`.
34. Sets `checkedLines` to `new Set<string>()`.
35. **Loops (for-of)** over `const file of codeFiles`:
   1. Sets `inline` to `!isPolyglotTestFile(file)`.
   2. **If** `inline && (!file.endsWith(".rs") || POLYGLOT_DRIVER_FILE_RE.test(file))`:
      1. **[Opaque expression]** `continue;` (`check.ts:L1157`).
   3. Stores as `{ ext, rawLines, codeLines }`: Calls `readPolyglotSourceLines(ownerRoot, file)`.
   4. **If** `inline && !rawLines.some((line) => line.includes("test"))`:
      1. **[Opaque expression]** `continue;` (`check.ts:L1159`).
   5. Sets `label` to `dirPrefix + file`.
   6. Sets `citeLines` to `citationLinesByFile.get(label) ?? []`.
   7. Stores as `result`: Calls `analyzeTestCitations(rawLines, codeLines, ext, inline, citeLines, genCrateName, appCrat…`.
   8. **If** `inline && !result.fns.length`:
      1. **[Opaque expression]** `continue;` (`check.ts:L1163`).
   9. **If** `result.fileGenerated`:
      1. Calls `generatedOnly.push(label + ": imports nothing but gen/ and test libraries")`.
   10. **Loops (for-of)** over `const line of result.generated`:
      1. Calls `generatedOnly.push(label + ":" + line)`.
   11. **If** `!result.fns.length && !citeLines.length`:
      1. Calls `uncited.push(label + ":1")`.
   12. **Loops (for-of)** over `const line of result.uncited`:
      1. Calls `uncited.push(label + ":" + line)`.
   13. **Loops (for-of)** over `const line of result.inactive`:
      1. Calls `inactive.push(label + ":" + line)`.
   14. **Loops (for-of)** over `const line of result.active`:
      1. Calls `checkedLines.add(label + ":" + line)`.
36. **If** `inactive.length`:
   1. Calls `problems.push([false, "tests", inactive.length + " skipped or empty tests cannot cover …`.
37. **If** `generatedOnly.length`:
   1. Calls `problems.push([ false, "tests", `${generatedOnly.length} tests touch only generated cod…`.
38. **If** `uncited.length`:
   1. Calls `problems.push([ false, "tests", `${uncited.length} tests cite no story or rule: cite th…`.
39. Sets `hasImplDir` to `["src", "Sources", "app/src/main"].some((d) => fs.existsSync(path.join(ownerRoot, d…`.
40. **If** `hasImplDir`:
   1. Sets `checked` to `new Set(dirCitations.filter((c) => checkedLines.has(c.at)).map((c) => c.spec))`.
   2. Stores as `belongs`: Calls `specBelongsTo(root, dirPrefix, specDir)`.
   3. Stores as `unchecked`: Calls `specs.filter((s) => s.stories.length > 0 && !isStd(s.file) && !isKind(s) && belongs(s.f…`.
   4. **If** `unchecked.length`:
      1. Calls `notes.push([ true, "tests", `note: no test or driver checks ${unchecked.map((s) => s.fi…`.
41. Sets `result` to `{ problems, notes, citations: dirCitations }`.
42. **If** `polyglotTestCheckCache.size >= 512`:
   1. Mutates state: Removes `polyglotTestCheckCache.keys().next().value!` from `polyglotTestCheckCache`.
43. Mutates state: Stores `cacheKey` → `{ sig, result }` in `polyglotTestCheckCache`.
44. Returns `result`.

<details>
<summary>Details & Provenance (`check.ts:L1078-L1219`, status: explained)</summary>

- Raw return type: `PolyglotTestCheckResult`
- Source span: `packages/vibestack/src/testing/check.ts:1078-1219` (offsets `53178..59756`, hash `c11aee81d0f9`)

</details>
