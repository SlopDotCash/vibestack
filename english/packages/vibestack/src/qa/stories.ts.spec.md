# stories.ts

*Source: [packages/vibestack/src/qa/stories.ts](../../../../../packages/vibestack/src/qa/stories.ts) · TypeScript · rev `747ecd11d451`*

## Types & Contracts

- **`StoryCoverage`** *(type)* — "covered" | "uncovered" · [stories.ts:13](../../../../../packages/vibestack/src/qa/stories.ts#L13)
- **`QaStory`** *(interface)* — Canonical QA story record derived directly from `spec/**\/*.md` `## Story:` headings. (`id: string`, `slug: string`, `spec: string`, `specName: string`, `owner?: string`, `title: string`, `line: number`, `prose: string`, `rules: Rule[]`, `importedSpecs: string[]`, `srcFiles: string[]`, `testFiles: string[]`, `qaFiles: string[]`, `citationHeadings: string[]`, `bindings: StoryBinding[]`, `prototypeFiles: string[]`, `uiFiles: string[]`, `journeyFiles: string[]`, `supportFiles: string[]`, `driverFiles: string[]`, `traceFiles: string[]`, `coverage: StoryCoverage`) · [stories.ts:16–52](../../../../../packages/vibestack/src/qa/stories.ts#L16-L52)
- **`DiscoverStoriesOptions`** *(interface)* — `specs?: readonly Spec[]`, `citations?: readonly Citation[]`, `markup?: StoryMarkup` · [stories.ts:332–338](../../../../../packages/vibestack/src/qa/stories.ts#L332-L338)
- **`QaStorySpecBase`** *(type)* — Spec-only story metadata (before joining with citing `src/`, `test/`, and `qa/` files). (Omit<QaStory, "srcFiles" | "testFiles" | "qaFiles" | "coverage" | "bindings" | "prototypeFiles" | "uiFiles" | "journeyF…) · [stories.ts:341](../../../../../packages/vibestack/src/qa/stories.ts#L341)

## Behavior

### `slugifyStory(specFile, title)`

Turn a spec path and story title into a filesystem-safe slug.

*Takes `specFile: string`, `title: string`; returns `string`.*

- Calls `specFile .replaceAll("\\", "/") .replace(/^[^/]+\//, "") .replace(/\.md$/i, "")` (as `specStem`).
- Calls `title.replace(STORY_HEADING, "")` (as `cleanTitle`).
- Computes `cleanPart` as `(value: string) => value .toLowerCase() .replace(/[^a-z0-9]+/g, "-") .replace(/^-+|…`.
- Calls `cleanPart(specStem)` (as `left`).
- Calls `cleanPart(cleanTitle)` (as `right`).
- Returns `[left, right].filter(Boolean).join("--") || "story"`.

*Source: [stories.ts:76–89](../../../../../packages/vibestack/src/qa/stories.ts#L76-L89)*

### `longestCodeDirPrefix(file, dirs?)`

Find the longest matching non-empty prefix from `dirs` for `file` (or `""` if root-level).

*Takes `file: string`, `dirs: readonly string[]`; returns `string`.*

Returns the result of `codeDirOf(file, dirs && dirs.length > 0 ? dirs : undefined)`.

*Source: [stories.ts:92–94](../../../../../packages/vibestack/src/qa/stories.ts#L92-L94)*

### `stripLeadingCodeDir(file, dirs?)`

*Takes `file: string`, `dirs: readonly string[]`; returns `string`.*

Calls `file.replaceAll("\\", "/").replace(/^\.\//, "")` (as `normalized`), calls `longestCodeDirPrefix(normalized, dirs)` — Find the longest matching non-empty prefix from `dirs` for `file` (or `""` if root-level). (as `prefix`), and returns `prefix ? normalized.slice(prefix.length) : normalized`.

*Source: [stories.ts:96–100](../../../../../packages/vibestack/src/qa/stories.ts#L96-L100)*

### `isQaPath(file)`

*Takes `file: string`; returns `boolean`.*

Returns the result of `QA_FILE_PATTERN.test(file)`.

*Source: [stories.ts:102–104](../../../../../packages/vibestack/src/qa/stories.ts#L102-L104)*

### `rustFileHasInlineTests(absPath)`

*Takes `absPath: string`; returns `boolean`.*

- **Tries the following:**
  - Calls `fs.readFileSync(absPath, "utf8")` (as `text`).
  - Returns `scanRustTestFns(text.split(/\r?\n/)).length > 0`.
  **On failure:**
    - Returns `false`.

*Source: [stories.ts:106–113](../../../../../packages/vibestack/src/qa/stories.ts#L106-L113)*

### `isRunnableTestPath(file, dirs?, root?)`

*Takes `file: string`, `dirs: readonly string[]`, `root: string`; returns `boolean`.*

- Calls `file.replaceAll("\\", "/").replace(/^\.\//, "")` (as `normalized`).
- Returns `false` if `/(?:^|\/)(?:tests?\/drivers|generated\/stories|src\/bin\/driver[^/]*)\//.test(normalized)`.
- Returns `false` if `DRIVER_FILE_PATTERN.test(normalized)`.
- Returns `false` if `SOLIDITY_GENERATED_BASE_PATTERN.test(normalized)`.
- Calls `stripLeadingCodeDir(normalized, dirs)` (as `local`).
- Returns `root ? !!gradleTarget(root, normalized) : /(?:^|\/)src\/test\//.test(normalized)` if `JVM_TEST_FILE_PATTERN.test(local)`.
- Returns `true` if `isTestFile(local)`.
- Returns `true` if `RUST_TEST_FILE_PATTERN.test(local)`.
- Returns `true` if `PYTHON_TEST_FILE_PATTERN.test(local)`.
- Returns `true` if `SOLIDITY_TEST_FILE_PATTERN.test(local)`.
- Returns `true` if `SWIFT_TEST_FILE_PATTERN.test(local)`.
- Returns `true` if `local.endsWith(".rs")` and `root` and `rustFileHasInlineTests(path.join(root, normalized))`.
- Returns `false`.

*Source: [stories.ts:115–130](../../../../../packages/vibestack/src/qa/stories.ts#L115-L130)*

### `expandDirGlob(root, pattern)`

*Takes `root: string`, `pattern: string`; returns `string[]`.*

- **If** `!pattern.includes("*")`:
  - Calls `path.join(root, pattern)` (as `abs`).
  - Returns `fs.statSync(abs, { throwIfNoEntry: false })?.isDirectory() ? [pattern] : []`.
- Computes `out` as `[]`.
- **Tries the following:**
  - **For const found of fs.globSync(pattern, { cwd: root }):**
    - Calls `found.replaceAll("\\", "/").replace(/\/+$/, "")` (as `norm`).
    - If `norm` is missing or false or `norm.startsWith("..")`, reads `continue;`.
    - If `fs.statSync(path.join(root, norm), { throwIfNoEntry: false })?.isDirectory()`, calls `out.push(norm)`.
  **On failure:** handles it with ``.
- Returns `out`.

*Source: [stories.ts:134–148](../../../../../packages/vibestack/src/qa/stories.ts#L134-L148)*

### `parseGradleModules(root)`

*Takes `root: string`; returns `string[]`.*

- Computes `modules` as `[]`.
- **For const name of ["settings.gradle.kts", "settings.gradle"]:**
  - Calls `path.join(root, name)` (as `file`).
  - If `!fs.existsSync(file)`, reads `continue;`.
  - **Tries the following:**
    - Calls `fs.readFileSync(file, "utf8")` (as `text`).
    - **For const callMatch of text.matchAll(/^\s*include\s*(?:\(([^)]*)\)|([^\r…:**
      - Calls `(callMatch[1] ?? callMatch[2] ?? "").replace(/\/\/[^\n]*/g, "")` (as `argList`).
      - **For const strMatch of argList.matchAll(/["']([^"']+)["']/g):**
        - Calls `strMatch[1]!.trim().replace(/^:+/, "").replaceAll(":", "/")` (as `raw`).
        - If `raw.split("/").every((part) => /^[\w-][\w.-]*$/.test(part))`, calls `modules.push(raw)`.
    **On failure:** handles it with ``.
- Returns `modules`.

*Source: [stories.ts:150–167](../../../../../packages/vibestack/src/qa/stories.ts#L150-L167)*

### `gradlePluginIds(root, catalog)`

*Takes `root: string`, `catalog: string`; returns `Map<string, string>`.*

- Computes `ids` as `new Map<string, string>()`.
- **Tries the following:**
  - Calls `fs.realpathSync(catalog)` (as `file`).
  - Calls `path.relative(fs.realpathSync(root), file)` (as `rel`).
  - Returns `ids` if `rel.startsWith("..")` or `path.isAbsolute(rel)`.
  - Calls `parseToml(fs.readFileSync(file, "utf8"))` (as `{ plugins }`).
  - Returns `ids` if `!isRecord(plugins)`.
  - **For const [alias, value] of Object.entries(plugins):**
    - Computes `id` as `typeof value === "string" ? value.split(":")[0] : isRecord(value) ? value.id : unde…`.
    - If `id` is a string and `id`, saves `"libs.plugins." + alias.replace(/[_.-]/g, ".")` in `ids`.
  **On failure:**
    - Returns `ids`.
- Returns `ids`.

*Source: [stories.ts:169–183](../../../../../packages/vibestack/src/qa/stories.ts#L169-L183)*

### `gradleTarget(root, file)`

*Takes `root: string`, `file: string`; returns `{ dir: any; moduleDir: any; task: string; catalog: any; unresolvedAlias: boolean; reportDir: any; } | undefined`.*

- Calls `/^(?:(.*)\/)?src\/test\/(?:java|kotlin)\/.*Tests?\.(?:java|kt)$/.exec(file)` (as `match`).
- Returns if `match` is missing or false.
- Calls `path.resolve(root, match[1] ?? "")` (as `moduleDir`).
- Returns if `path.relative(root, moduleDir).startsWith("..")`.
- Computes `has` as `(dir: string, name: string) => fs.existsSync(path.join(dir, name))`.
- Calls `["build.gradle.kts", "build.gradle"].find((name) => has(moduleDir, name))` (as `build`).
- Returns if `build` is missing or false.
- **For let dir = moduleDir; ; dir = path.dirname(dir):**
  - Calls `path.relative(dir, moduleDir).split(path.sep).join("/")` (as `module`).
  - Computes `settings` as `has(dir, "settings.gradle") || has(dir, "settings.gradle.kts")`.
  - **If** `settings` or `module` is missing or false and `dir` is `root` or `has(dir, "gradlew")` or `has(dir, "gradlew.bat")`:
    - Returns if `module` and `!parseGradleModules(dir).includes(module)`.
    - Calls `fs.readFileSync(path.join(moduleDir, build), "utf8")` (as `script`).
    - Calls `jvmSource(script)` (as `{ code }`).
    - Computes `applied` as `(index: number) => code[index] !== " " && !/^[^\n;}]*\bapply\b\s*\(?\s*false\b/.tes…`.
    - Calls `[...script.matchAll(/\b(?:id\s*\(?|apply\s*\(?\s*plugin\s*[:=])\s*["']com\.android\.(?:…` (as `android`).
    - Calls `path.join(dir, "gradle", "libs.versions.toml")` (as `catalog`).
    - Computes `ids` as `undefined`.
    - Computes `unresolvedAlias` as `false`.
    - **For const alias of code.matchAll(/\balias(?:\s*\(([^)]*)\)|[ \t]+([\…:**
      - If `!applied(alias.index)`, reads `continue;`.
      - Updates `ids ??= gradlePluginIds(root, catalog)`.
      - Calls `ids.get((alias[1] ?? alias[2]!).trim())` (as `id`).
      - If `id` is missing or false, updates `unresolvedAlias = true`.
      - If `id` is "com.android.application" or `id` is "com.android.library", updates `android = true`.
    - Computes `name` as `android ? "testDebugUnitTest" : "test"`.
    - Computes `task` as `(module ? ":" + module.replaceAll("/", ":") : "") + ":" + name`.
    - Returns `{ dir, moduleDir, task, catalog, unresolvedAlias, reportDir: path.join(moduleDir, "build"…`.
  - Returns if `dir` is `root` or `dir` is `path.dirname(dir)`.

*Source: [stories.ts:185–219](../../../../../packages/vibestack/src/qa/stories.ts#L185-L219)*

### `discoverCodeDirs(root)`

Collect root + spec-owner directories + workspace & polyglot project dirs inside `root` without their own spec tree.

*Takes `root: string`; returns `string[]`.*

- Calls `fs.realpathSync(path.resolve(root))` (as `resolvedRoot`).
- Calls `loadConfig(resolvedRoot)` (as `config`).
- Computes `specDir` as `config.spec.dir`.
- Computes `dirs` as `new Set<string>(codeDirs(resolvedRoot))`.
- Computes `tryAdd` as `(dirPath: string) => { const abs = path.isAbsolute(dirPath) ? dirPath : path.join(r…`.
- **For const ownerDir of Object.values(config.spec.owners):**
  - Calls `tryAdd(ownerDir)`.
- **Tries the following:**
  - **For const { directory } of workspacePackages(resolvedRoot):**
    - Calls `tryAdd(directory)`.
  **On failure:** handles it with ``.
- **For const rel of readPnpmWorkspaceDirs(resolvedRoot) ?? []:**
  - Calls `path.join(resolvedRoot, rel)` (as `abs`).
  - If `fs.existsSync(path.join(abs, "package.json"))`, calls `tryAdd(abs)`.
- Calls `path.join(resolvedRoot, "Cargo.toml")` (as `cargoToml`).
- **If** `fs.existsSync(cargoToml)`:
  - **Tries the following:**
    - Calls `fs.readFileSync(cargoToml, "utf8")` (as `text`).
    - **For const pat of parseTomlMembers(text, /^\[workspace\]$/i, "membe…:**
      - **For const member of expandDirGlob(resolvedRoot, pat):**
        - Calls `tryAdd(member)`.
    **On failure:** handles it with ``.
- Calls `path.join(resolvedRoot, "pyproject.toml")` (as `pyprojectToml`).
- **If** `fs.existsSync(pyprojectToml)`:
  - **Tries the following:**
    - Calls `fs.readFileSync(pyprojectToml, "utf8")` (as `text`).
    - **For const pat of [ ...parseTomlMembers(text, /^\[tool\.uv\.workspa…:**
      - **For const member of expandDirGlob(resolvedRoot, pat):**
        - Calls `tryAdd(member)`.
    **On failure:** handles it with ``.
- **Tries the following:**
  - **For const entry of fs.readdirSync(resolvedRoot, { withFileTypes: tru…:**
    - If `!entry.isDirectory()` or `UNREAD.test(entry.name)` or `SKIP_DISCOVERY_ROOT_DIRS` already contains `entry.name` or `entry.name` is `specDir`, reads `continue;`.
    - Calls `path.join(resolvedRoot, entry.name)` (as `childAbs`).
    - If `POLYGLOT_PROJECT_MANIFESTS.some((m) => fs.existsSync(path.join(childAbs, m)))`, calls `tryAdd(childAbs)`.
  **On failure:** handles it with ``.
- **For const dir of new Set(["", ...dirs]):**
  - Calls `path.join(resolvedRoot, dir)` (as `project`).
  - **For const mod of parseGradleModules(project):**
    - Calls `tryAdd(path.join(project, mod))`.
- Returns the result of `[...dirs].sort()`.

*Source: [stories.ts:222–298](../../../../../packages/vibestack/src/qa/stories.ts#L222-L298)*

### `transitiveImportedSpecs(spec, byName)`

*Takes `spec: Spec`, `byName: Map<string, Spec>`; returns `string[]`.*

- Computes `seen` as `new Set<string>()`.
- Computes `out` as `[]`.
- Computes `visit` as `(current: Spec) => { for (const depName of [...current.imports, ...current.kinds.ma…`.
- Calls `visit(spec)`.
- Returns the result of `out.sort()`.

*Source: [stories.ts:300–314](../../../../../packages/vibestack/src/qa/stories.ts#L300-L314)*

### `indexCitations(rows)`

*Takes `rows: readonly Citation[]`; returns `Map<string, Set<string>>`.*

- Computes `byTarget` as `new Map<string, Set<string>>()`.
- **For const row of rows:**
  - Calls `row.at.lastIndexOf(":")` (as `colon`).
  - Calls `(colon > 0 ? row.at.slice(0, colon) : row.at).replaceAll("\\", "/")` (as `file`).
  - Calls `citationKey(row)` (as `key`).
  - Calls `byTarget.get(key)` (as `files`).
  - **If** `files` is missing or false:
    - Updates `files = new Set()`.
    - Saves `key` in `byTarget`.
  - Calls `files.add(file)`.
- Returns `byTarget`.

*Source: [stories.ts:316–330](../../../../../packages/vibestack/src/qa/stories.ts#L316-L330)*

### `extractStoriesFromSpecs(root, specs)`

Extract deterministic spec-only story records from parsed specs (sorted by `spec.file` before slug disambiguation).

*Takes `root: string`, `specs: readonly Spec[]`; returns `QaStorySpecBase[]`.*

- Calls `fs.realpathSync(path.resolve(root))` (as `resolvedRoot`).
- Returns `[]` if `specs.length` is missing or false.
- Calls `[...specs].sort((a, b) => a.file.localeCompare(b.file))` (as `orderedSpecs`).
- Computes `byName` as `new Map(orderedSpecs.map((spec) => [spec.name, spec]))`.
- Calls `citationTargets(specs)` (as `targets`).
- Computes `emittedSlugs` as `new Set<string>()`.
- Computes `stories` as `[]`.
- **For const spec of orderedSpecs:**
  - If `isStd(spec.file)` or `isKind(spec)`, reads `continue;`.
  - Calls `owner(resolvedRoot, spec.file)` (as `specOwner`).
  - Calls `transitiveImportedSpecs(spec, byName)` (as `importedSpecs`).
  - **For const story of spec.stories:**
    - If `!STORY_HEADING.test(story.title)`, reads `continue;`.
    - Calls `spec.rules.filter((rule) => rule.story === story.title)` (as `storyRules`).
    - Calls `slugifyStory(spec.file, story.title)` — Turn a spec path and story title into a filesystem-safe slug. (as `baseSlug`).
    - Computes `slug` as `baseSlug`.
    - **If** `emittedSlugs` already contains `slug`:
      - Computes `suffix` as `2`.
      - **For emittedSlugs.has(`${baseSlug}-${suffix}`):**
        - Updates `suffix += 1`.
      - Updates `slug = `${baseSlug}-${suffix}``.
    - Calls `emittedSlugs.add(slug)`.
    - Calls `stories.push({ id: `${spec.file}, "${story.title}"`, slug, spec: spec.file, specName: s…`.
- Returns the result of `stories.sort((a, b) => a.spec.localeCompare(b.spec) || a.line - b.line)`.

*Source: [stories.ts:344–389](../../../../../packages/vibestack/src/qa/stories.ts#L344-L389)*

### `conformanceFiles(root, stories)`

*Takes `root: string | undefined`, `stories: readonly QaStorySpecBase[]`; returns `{ byModule: Map<string, { driverFiles: string[]; traceFiles: string[]; }>; drivers: Set<string>; }`.*

- Computes `byModule` as `new Map<string, { driverFiles: string[]; traceFiles: string[] }>()`.
- Computes `drivers` as `new Set<string>()`.
- **If** `root`:
  - **For const { specName, owner } of stories:**
    - If `byModule` already contains `specName`, reads `continue;`.
    - Computes `dir` as `owner ? owner + "/" : ""`.
    - Calls `path.join(root, dir)` (as `base`).
    - Calls `ownerConfigFor(root, dir)` (as `cfg`).
    - Computes `command` as `cfg.drivers[specName]`.
    - Computes `driverFiles` as `command ? [...configuredPolyglotDrivers(base, { ...cfg, drivers: { [specName]: comm…`.
    - Computes `local` as `"test/drivers/" + specName + ".ts"`.
    - If `fs.statSync(path.join(base, local), { throwIfNoEntry: false })?.isFile()`, calls `driverFiles.push(dir + local)`.
    - **For const file of driverFiles:**
      - Calls `drivers.add(file)`.
    - Calls `path.join(base, "test/traces")` (as `traces`).
    - Computes `traceFiles` as `fs.existsSync(traces) ? fs.readdirSync(traces) .filter((file) => file.startsWith(sp…`.
    - Saves `specName` in `byModule`.
- Returns `{ byModule, drivers }`.

*Source: [stories.ts:391–413](../../../../../packages/vibestack/src/qa/stories.ts#L391-L413)*

### `classifyCitations(rows, dirs?, root?, drivers)`

*Takes `rows: readonly Citation[]`, `dirs: readonly string[]`, `root: string`, `drivers: ReadonlySet<string>`; returns `{ source: Citation[]; cases: Citation[]; active: Citation[]; flows: Citation[]; support: Citation[]; }`.*

- Computes `specDir` as `root ? loadConfig(root).spec.dir : "spec"`.
- Computes `matches` as `new Map<string, (row: Citation, line: number) => boolean>()`.
- Computes `inline` as `new Map<string, ReadonlySet<number>>()`.
- Computes `test` as `new Map<string, boolean>()`.
- Computes `active` as `[]`.
- Computes `source` as `[]`.
- Computes `cases` as `[]`.
- Computes `support` as `[]`.
- Computes `flows` as `[]`.
- **For const row of rows:**
  - Calls `row.at.lastIndexOf(":")` (as `at`).
  - Calls `row.at.slice(0, at)` (as `file`).
  - Calls `Number(row.at.slice(at + 1))` (as `line`).
  - **If** `drivers` already contains `file`:
    - Calls `support.push(row)`.
    - Reads `continue;`.
  - Calls `stripLeadingCodeDir(file, dirs)` (as `local`).
  - If `test` does not contain `file`, saves `file` in `test`.
  - Calls `isQaPath(file)` (as `qa`).
  - If `qa`, calls `flows.push(row)`.
  - **If** `root` and `file.endsWith(".rs")` and `!isTestFile(local)` and `!isSupportFile(file)`:
    - Calls `inline.get(file)` (as `spans`).
    - **If** `spans` is missing or false:
      - Updates `spans = rustInlineCitationLines(path.join(root, file), local, specD…`.
      - Saves `file` in `inline`.
    - **If** `spans` does not contain `line`:
      - If `qa` is missing or false, calls `source.push(row)`.
      - Reads `continue;`.
  - **Otherwise:**
    - **If** `!test.get(file)`:
      - If `qa` is missing or false, calls `(isSupportFile(file) ? support : source).push(row)`.
      - Reads `continue;`.
  - Calls `cases.push(row)`.
  - **If** `root` is missing or false or `!/\.(?:rs|py|kt|java|[cm]?[jt]sx?|vibex?)$/.test(file)`:
    - Calls `active.push(row)`.
    - Reads `continue;`.
  - Calls `matches.get(file)` (as `matchesTest`).
  - **If** `matchesTest` is missing or false:
    - Calls `path.join(root, file)` (as `absolute`).
    - **If** `/\.(rs|py|kt|java)$/.test(file)`:
      - Calls `polyglotTestCitationLines(absolute, local, specDir)` (as `evidence`).
      - Updates `matchesTest = (_, line) => evidence.has(line)`.
    - **Otherwise:**
      - Computes `key` as `(c: Citation) => c.at.slice(c.at.lastIndexOf(":")) + "\0" + citationKey(c)`.
      - Computes `evidence` as `new Set(typeScriptTestCitations(absolute, local, specDir).map(key))`.
      - Updates `matchesTest = (row) => evidence.has(key(row))`.
    - Saves `file` in `matches`.
  - If `matchesTest(row, line)`, calls `active.push(row)`.
- Returns `{ source, cases, active, flows, support }`.

*Source: [stories.ts:415–469](../../../../../packages/vibestack/src/qa/stories.ts#L415-L469)*

### `attachCitationsToStories(baseStories, rows, dirs?, root?, markup)`

Join spec-only story metadata with scanned citations into full `QaStory` records.

*Takes `baseStories: readonly QaStorySpecBase[]`, `rows: readonly Citation[]`, `dirs: readonly string[]`, `root: string`, `markup: StoryMarkup`; returns `QaStory[]`.*

- Calls `conformanceFiles(root, baseStories)` (as `{ byModule, drivers }`).
- Calls `classifyCitations(rows, dirs, root, drivers)` (as `{ source, cases, active, flows, support…`).
- Calls `[source, cases, active, flows, support].map(indexCitations)` (as `indices`).
- Computes `aliases` as `new Map<string, Set<string>>()`.
- **If** `rows.some((row) => row.literalHeading)`:
  - Computes `targets` as `new Set(baseStories.flatMap((story) => story.citationHeadings.map((name) => story.s…`.
  - **For const row of rows:**
    - If `row.literalHeading` is missing or false or `targets.has(citationKey(row))`, reads `continue;`.
    - Computes `key` as `row.spec + "\0" + row.heading`.
    - Computes `spellings` as `aliases.get(key) ?? new Set<string>()`.
    - Calls `spellings.add(row.literalHeading)`.
    - Saves `key` in `aliases`.
- Computes `links` as `new Map<string, StoryBinding[]>()`.
- **For const mark of markup.bindings:**
  - Computes `list` as `links.get(mark.id) ?? []`.
  - Calls `list.push(mark)`.
  - Saves `mark.id` in `links`.
- Returns the result of `baseStories.map((story) => { const citationHeadings = aliases.size ? story.citationHead…`.

*Source: [stories.ts:472–521](../../../../../packages/vibestack/src/qa/stories.ts#L472-L521)*

### `isSupportFile(file)`

*Takes `file: string`; returns `boolean`.*

Returns the result of `/(?:^|\/)(?:src\/bin\/driver[^/]*|tests?|androidTest|__tests__|emulators|fixtures|proto…`.

*Source: [stories.ts:523–525](../../../../../packages/vibestack/src/qa/stories.ts#L523-L525)*

### `storyLinkProblems(root, stories, markup, auditAll, invalid)`

*Takes `root: string`, `stories: readonly QaStory[]`, `markup: StoryMarkup`, `auditAll: boolean`, `invalid: Set<string>`; returns `string[]`.*

- Computes `problems` as `[...markup.errors]`.
- Computes `report` as `(id: string, message: string) => { invalid.add(id); problems.push(message); }`.
- Computes `byId` as `new Map(stories.map((story) => [story.id, story]))`.
- **For const { file, line, id, quint } of markup.bindings:**
  - Calls `byId.get(id)` (as `story`).
  - Computes `at` as `file + ":" + line`.
  - **If** `story` is missing or false:
    - Calls `problems.push(at + " data-story must name one exact Story heading. Unknown link " + JSO…`.
    - Reads `continue;`.
  - If `quint` is present and `!story.rules.some((rule) => rule.defs.includes(quint))`, calls `report(id, at + " data-quint " + JSON.stringify(quint) + " is not defined under " + id …`.
- **For const story of stories:**
  - If `story.bindings` is empty and `auditAll` is missing or false or `story.srcFiles.length` is missing or false and `story.testFiles.length` is missing or false, reads `continue;`.
  - Computes `at` as `story.spec + ":" + story.line + " " + story.title`.
  - If `story.rules` is empty or `story.rules.some((rule) => !rule.code.trim())`, calls `report(story.id, at + " needs rules with Quint")`.
  - Calls `ownerConfigFor(root, story.owner ? story.owner + "/" : "")` (as `cfg`).
  - If `cfg.lang` is "specs-only", reads `continue;`.
  - If `story.srcFiles.length` is missing or false, calls `report(story.id, at + " cite " + story.id + " in the implementation")`.
  - If `story.journeyFiles.length` is missing or false, calls `report(story.id, at + " exercise the shell in an active test citing " + story.id)`.
  - Computes `prototype` as `new Set<string>()`.
  - Computes `ui` as `new Set<string>()`.
  - **For const mark of story.bindings:**
    - If `mark.quint`, calls `(isPrototype(mark.file) ? prototype : ui).add(mark.quint)`.
  - Computes `needsUi` as `cfg.explore?.page || markup.hiddenUi?.has(story.id) || story.srcFiles.some((file) =…`.
  - **For const { file, line, quint } of story.bindings:**
    - Computes `location` as `file + ":" + line`.
    - **If** `isPrototype(file)`:
      - **If** `story.uiFiles.length` is missing or false and `needsUi`:
        - Calls `report(story.id, location + " add matching data-story" + (quint ? " and data-quint" : "…`.
      - **Otherwise:**
        - If `story.uiFiles.length` and `quint` and `ui` does not contain `quint`, calls `report(story.id, location + " match data-quint " + quint + " in " + story.uiFiles.join(…`.
    - **Otherwise:**
      - If `story.prototypeFiles.length` and `quint` and `prototype` does not contain `quint`, calls `report(story.id, location + " match data-quint " + quint + " in the prototype for " + s…`.
- Returns `problems`.

*Source: [stories.ts:527–573](../../../../../packages/vibestack/src/qa/stories.ts#L527-L573)*

### `discoverStories(root, options)`

Discover every `## Story:` heading across `spec/**\/*.md` and join it with all citing source, test, and QA files across the root and monorepo workspace packages.

*Takes `root: string`, `options: DiscoverStoriesOptions`; returns `QaStory[]`.*

- Calls `fs.realpathSync(path.resolve(root))` (as `resolvedRoot`).
- Computes `specs` as `options.specs ?? (specFiles(resolvedRoot).length ? readSpecs(resolvedRoot) : [])`.
- Returns `[]` if `specs.length` is missing or false.
- Calls `extractStoriesFromSpecs(resolvedRoot, specs)` — Extract deterministic spec-only story records from parsed specs (sorted by `spec.file` before slug disambiguation). (as `baseStories`).
- Calls `discoverCodeDirs(resolvedRoot)` — Collect root + spec-owner directories + workspace & polyglot project dirs inside `root` without their own spec tree. (as `dirs`).
- Computes `rows` as `options.citations ?? citations(resolvedRoot, dirs)`.
- Returns the result of `attachCitationsToStories(baseStories, rows, dirs, resolvedRoot, options.markup)` — Join spec-only story metadata with scanned citations into full `QaStory` records..

*Source: [stories.ts:579–587](../../../../../packages/vibestack/src/qa/stories.ts#L579-L587)*

### `findStories(stories, query)`

Match stories by exact `id`, `slug`, `title`, or case-insensitive substring query.

*Takes `stories: readonly QaStory[]`, `query: string`; returns `QaStory[]`.*

- Calls `query.trim()` (as `needle`).
- Returns `[...stories]` if `needle` is missing or false.
- Calls `stories.filter((story) => story.id === needle)` (as `exactId`).
- Returns `exactId` if `exactId.length`.
- Calls `stories.filter((story) => story.slug === needle)` (as `exactSlug`).
- Returns `exactSlug` if `exactSlug.length`.
- Calls `stories.filter((story) => story.title.toLowerCase() === needle.toLowerCase())` (as `exactTitle`).
- Returns `exactTitle` if `exactTitle.length`.
- Calls `needle.toLowerCase()` (as `lower`).
- Returns the result of `stories.filter((story) => story.id.toLowerCase().includes(lower) || story.slug.toLowerC…`.

*Source: [stories.ts:590–609](../../../../../packages/vibestack/src/qa/stories.ts#L590-L609)*
