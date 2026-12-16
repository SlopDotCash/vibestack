# stories.ts

*Source: [packages/vibestack/src/qa/stories.ts](../../../../../packages/vibestack/src/qa/stories.ts) · TypeScript · rev `747ecd11d451`*

## Types & Contracts

- **`StoryCoverage`** *(type)* — "covered" | "uncovered" · [stories.ts:13](../../../../../packages/vibestack/src/qa/stories.ts#L13)
- **`QaStory`** *(interface)* — Canonical QA story record derived directly from `spec/**\/*.md` `## Story:` headings. (`id: string`, `slug: string`, `spec: string`, `specName: string`, `owner?: string`, `title: string`, `line: number`, `prose: string`, `rules: Rule[]`, `importedSpecs: string[]`, `srcFiles: string[]`, `testFiles: string[]`, `qaFiles: string[]`, `citationHeadings: string[]`, `bindings: StoryBinding[]`, `prototypeFiles: string[]`, `uiFiles: string[]`, `journeyFiles: string[]`, `supportFiles: string[]`, `driverFiles: string[]`, `traceFiles: string[]`, `coverage: StoryCoverage`) · [stories.ts:16–52](../../../../../packages/vibestack/src/qa/stories.ts#L16-L52)
- **`DiscoverStoriesOptions`** *(interface)* — `specs?: readonly Spec[]`, `citations?: readonly Citation[]`, `markup?: StoryMarkup` · [stories.ts:332–338](../../../../../packages/vibestack/src/qa/stories.ts#L332-L338)
- **`QaStorySpecBase`** *(type)* — Spec-only story metadata (before joining with citing `src/`, `test/`, and `qa/` files). (Omit<QaStory, "srcFiles" | "testFiles" | "qaFiles" | "coverage" | "bindings" | "prototypeFiles" | "uiFiles" | "journeyFiles" | "supportFiles" | "driverFiles" |…) · [stories.ts:341](../../../../../packages/vibestack/src/qa/stories.ts#L341)

## Behavior

### `slugifyStory(specFile, title)`

Turn a spec path and story title into a filesystem-safe slug.

*Takes `specFile` (`string`) and `title` (`string`); returns `string`.*

- Calls `specFile .replaceAll("\\", "/") .replace(/^[^/]+\//, "") .replace(/\.md$/i, "")` (as `specStem`).
- Calls `title.replace(STORY_HEADING, "")` (as `cleanTitle`).
- Sets `cleanPart` to `(value: string) => value .toLowerCase() .replace(/[^a-z0-9]+/g, "-") .replace(/^-+|…`.
- Calls `cleanPart(specStem)` (as `left`).
- Calls `cleanPart(cleanTitle)` (as `right`).
- Returns `[left, right].filter(Boolean).join("--") || "story"`.

*Source: [stories.ts:76–89](../../../../../packages/vibestack/src/qa/stories.ts#L76-L89)*

### `longestCodeDirPrefix(file, dirs?)`

Find the longest matching non-empty prefix from `dirs` for `file` (or `""` if root-level).

*Takes `file` (`string`) and optional `dirs` (`readonly string[]`); returns `string`.*

Returns the result of `codeDirOf(file, dirs && dirs.length > 0 ? dirs : undefined)`.

*Source: [stories.ts:92–94](../../../../../packages/vibestack/src/qa/stories.ts#L92-L94)*

### `stripLeadingCodeDir(file, dirs?)`

*Takes `file` (`string`) and optional `dirs` (`readonly string[]`); returns `string`.*

Calls `file.replaceAll("\\", "/").replace(/^\.\//, "")` (as `normalized`), calls `longestCodeDirPrefix(normalized, dirs)` — Find the longest matching non-empty prefix from `dirs` for `file` (or `""` if root-level). (as `prefix`), and returns `prefix ? normalized.slice(prefix.length) : normalized`.

*Source: [stories.ts:96–100](../../../../../packages/vibestack/src/qa/stories.ts#L96-L100)*

### `isQaPath(file)`

*Takes `file` (`string`); returns `boolean`.*

Returns the result of `QA_FILE_PATTERN.test(file)`.

*Source: [stories.ts:102–104](../../../../../packages/vibestack/src/qa/stories.ts#L102-L104)*

### `rustFileHasInlineTests(absPath)`

*Takes `absPath` (`string`); returns `boolean`.*

- **Tries the following:**
  - Calls `fs.readFileSync(absPath, "utf8")` (as `text`).
  - Returns `scanRustTestFns(text.split(/\r?\n/)).length > 0`.
  **On failure:**
    - Returns `false`.

*Source: [stories.ts:106–113](../../../../../packages/vibestack/src/qa/stories.ts#L106-L113)*

### `isRunnableTestPath(file, dirs?, root?)`

*Takes `file` (`string`), optional `dirs` (`readonly string[]`), and optional `root` (`string`); returns `boolean`.*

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
- Returns `true` if `local` ends with `".rs"` and `root` and `rustFileHasInlineTests(path.join(root, normalized))`.
- Returns `false`.

*Source: [stories.ts:115–130](../../../../../packages/vibestack/src/qa/stories.ts#L115-L130)*

### `expandDirGlob(root, pattern)`

*Takes `root` (`string`) and `pattern` (`string`); returns `string[]`.*

- **If** `!pattern.includes("*")`:
  - Calls `path.join(root, pattern)` (as `abs`).
  - Returns `fs.statSync(abs, { throwIfNoEntry: false })?.isDirectory() ? [pattern] : []`.
- Sets `out` to `[]`.
- **Tries the following:**
  - **For each `found` in `fs.globSync(pattern, { cwd: root })`:**
    - Calls `found.replaceAll("\\", "/").replace(/\/+$/, "")` (as `norm`).
    - If `norm` is missing or false or `norm` starts with `".."`, skips to the next iteration.
    - If `fs.statSync(path.join(root, norm), { throwIfNoEntry: false })?.isDirectory()`, appends `norm` to `out`.
  **On failure:** handles it with ``.
- Returns `out`.

*Source: [stories.ts:134–148](../../../../../packages/vibestack/src/qa/stories.ts#L134-L148)*

### `parseGradleModules(root)`

*Takes `root` (`string`); returns `string[]`.*

- Sets `modules` to `[]`.
- **For each `name` in `["settings.gradle.kts", "settings.gradle"]`:**
  - Calls `path.join(root, name)` (as `file`).
  - If `!fs.existsSync(file)`, skips to the next iteration.
  - **Tries the following:**
    - Calls `fs.readFileSync(file, "utf8")` (as `text`).
    - **For each `callMatch` in `text.matchAll(/^\s*include\s*(?:\(([^)]*)\)|([^\r\n]+))/gm)`:**
      - Calls `(callMatch[1] ?? callMatch[2] ?? "").replace(/\/\/[^\n]*/g, "")` (as `argList`).
      - **For each `strMatch` in `argList.matchAll(/["']([^"']+)["']/g)`:**
        - Calls `strMatch[1]!.trim().replace(/^:+/, "").replaceAll(":", "/")` (as `raw`).
        - If `raw.split("/").every((part) => /^[\w-][\w.-]*$/.test(part))`, appends `raw` to `modules`.
    **On failure:** handles it with ``.
- Returns `modules`.

*Source: [stories.ts:150–167](../../../../../packages/vibestack/src/qa/stories.ts#L150-L167)*

### `gradlePluginIds(root, catalog)`

*Takes `root` (`string`) and `catalog` (`string`); returns `Map<string, string>`.*

- Sets `ids` to `new Map<string, string>()`.
- **Tries the following:**
  - Calls `fs.realpathSync(catalog)` (as `file`).
  - Calls `path.relative(fs.realpathSync(root), file)` (as `rel`).
  - Returns `ids` if `rel` starts with `".."` or `path.isAbsolute(rel)`.
  - Calls `parseToml(fs.readFileSync(file, "utf8"))` (as `{ plugins }`).
  - Returns `ids` if `!isRecord(plugins)`.
  - **For each `[alias, value]` in `Object.entries(plugins)`:**
    - Sets `id` to `value.split(":")[0]` when `value` is a string, otherwise `isRecord(value) ? value.id : unde…`.
    - If `id` is a string and `id`, saves `"libs.plugins." + alias.replace(/[_.-]/g, ".")` in `ids`.
  **On failure:**
    - Returns `ids`.
- Returns `ids`.

*Source: [stories.ts:169–183](../../../../../packages/vibestack/src/qa/stories.ts#L169-L183)*

### `gradleTarget(root, file)`

*Takes `root` (`string`) and `file` (`string`); returns `{ dir: any; moduleDir: any; task: string; catalog: any; unresolvedAlias: boolean; reportDir: any; } | undefined`.*

- Calls `/^(?:(.*)\/)?src\/test\/(?:java|kotlin)\/.*Tests?\.(?:java|kt)$/.exec(file)` (as `match`).
- Returns if `match` is missing or false.
- Calls `path.resolve(root, match[1] ?? "")` (as `moduleDir`).
- Returns if `path.relative(root, moduleDir).startsWith("..")`.
- Sets `has` to `(dir: string, name: string) => fs.existsSync(path.join(dir, name))`.
- Finds the matching item in `["build.gradle.kts", "build.gradle"]` ((name) => has(moduleDir, name)) (as `build`).
- Returns if `build` is missing or false.
- **For let dir = moduleDir; ; dir = path.dirname(dir):**
  - Calls `path.relative(dir, moduleDir).split(path.sep).join("/")` (as `module`).
  - Sets `settings` to `has(dir, "settings.gradle") || has(dir, "settings.gradle.kts")`.
  - **If** `settings` or `module` is missing or false and `dir` is `root` or `has(dir, "gradlew")` or `has(dir, "gradlew.bat")`:
    - Returns if `module` and `!parseGradleModules(dir).includes(module)`.
    - Calls `fs.readFileSync(path.join(moduleDir, build), "utf8")` (as `script`).
    - Calls `jvmSource(script)` (as `{ code }`).
    - Sets `applied` to `(index: number) => code[index] !== " " && !/^[^\n;}]*\bapply\b\s*\(?\s*false\b/.tes…`.
    - Calls `[...script.matchAll(/\b(?:id\s*\(?|apply\s*\(?\s*plugin\s*[:=])\s*["']com\.android\.(?:…` (as `android`).
    - Calls `path.join(dir, "gradle", "libs.versions.toml")` (as `catalog`).
    - Sets `ids` to `undefined`.
    - Sets `unresolvedAlias` to `false`.
    - **For each `alias` in `code.matchAll(/\balias(?:\s*\(([^)]*)\)|[ \t]+([\w.]+))/g)`:**
      - If `!applied(alias.index)`, skips to the next iteration.
      - Updates `ids ??= gradlePluginIds(root, catalog)`.
      - Calls `ids.get((alias[1] ?? alias[2]!).trim())` (as `id`).
      - If `id` is missing or false, updates `unresolvedAlias = true`.
      - If `id` is "com.android.application" or `id` is "com.android.library", updates `android = true`.
    - Sets `name` to `"testDebugUnitTest"` when `android`, otherwise `"test"`.
    - Sets `task` to `(module ? ":" + module.replaceAll("/", ":") : "") + ":" + name`.
    - Returns `{ dir, moduleDir, task, catalog, unresolvedAlias, reportDir: path.join(moduleDir, "build"…`.
  - Returns if `dir` is `root` or `dir` is `path.dirname(dir)`.

*Source: [stories.ts:185–219](../../../../../packages/vibestack/src/qa/stories.ts#L185-L219)*

### `discoverCodeDirs(root)`

Collect root + spec-owner directories + workspace & polyglot project dirs inside `root` without their own spec tree.

*Takes `root` (`string`); returns `string[]`.*

- Calls `fs.realpathSync(path.resolve(root))` (as `resolvedRoot`).
- Calls `loadConfig(resolvedRoot)` (as `config`).
- Sets `specDir` to `config.spec.dir`.
- Sets `dirs` to `new Set<string>(codeDirs(resolvedRoot))`.
- Sets `tryAdd` to `(dirPath: string) => { const abs = path.isAbsolute(dirPath) ? dirPath : path.join(r…`.
- **For each `ownerDir` in `Object.values(config.spec.owners)`:**
  - Calls `tryAdd(ownerDir)`.
- **Tries the following:**
  - **For each `{ directory }` in `workspacePackages(resolvedRoot)`:**
    - Calls `tryAdd(directory)`.
  **On failure:** handles it with ``.
- **For each `rel` in `readPnpmWorkspaceDirs(resolvedRoot) ?? []`:**
  - Calls `path.join(resolvedRoot, rel)` (as `abs`).
  - If `fs.existsSync(path.join(abs, "package.json"))`, calls `tryAdd(abs)`.
- Calls `path.join(resolvedRoot, "Cargo.toml")` (as `cargoToml`).
- **If** `fs.existsSync(cargoToml)`:
  - **Tries the following:**
    - Calls `fs.readFileSync(cargoToml, "utf8")` (as `text`).
    - **For each `pat` in `parseTomlMembers(text, /^\[workspace\]$/i, "members")`:**
      - **For each `member` in `expandDirGlob(resolvedRoot, pat)`:**
        - Calls `tryAdd(member)`.
    **On failure:** handles it with ``.
- Calls `path.join(resolvedRoot, "pyproject.toml")` (as `pyprojectToml`).
- **If** `fs.existsSync(pyprojectToml)`:
  - **Tries the following:**
    - Calls `fs.readFileSync(pyprojectToml, "utf8")` (as `text`).
    - **For each `pat` in `[ ...parseTomlMembers(text, /^\[tool\.uv\.workspace\]$/i, "…`:**
      - **For each `member` in `expandDirGlob(resolvedRoot, pat)`:**
        - Calls `tryAdd(member)`.
    **On failure:** handles it with ``.
- **Tries the following:**
  - **For each `entry` in `fs.readdirSync(resolvedRoot, { withFileTypes: true })`:**
    - If `!entry.isDirectory()` or `UNREAD.test(entry.name)` or `SKIP_DISCOVERY_ROOT_DIRS` already contains `entry.name` or `entry.name` is `specDir`, skips to the next iteration.
    - Calls `path.join(resolvedRoot, entry.name)` (as `childAbs`).
    - If `POLYGLOT_PROJECT_MANIFESTS.some((m) => fs.existsSync(path.join(childAbs, m)))`, calls `tryAdd(childAbs)`.
  **On failure:** handles it with ``.
- **For each `dir` in `new Set(["", ...dirs])`:**
  - Calls `path.join(resolvedRoot, dir)` (as `project`).
  - **For each `mod` in `parseGradleModules(project)`:**
    - Calls `tryAdd(path.join(project, mod))`.
- Returns the result of `[...dirs].sort()`.

*Source: [stories.ts:222–298](../../../../../packages/vibestack/src/qa/stories.ts#L222-L298)*

### `transitiveImportedSpecs(spec, byName)`

*Takes `spec` (`Spec`) and `byName` (`Map<string, Spec>`); returns `string[]`.*

- Sets `seen` to `new Set<string>()`.
- Sets `out` to `[]`.
- Sets `visit` to `(current: Spec) => { for (const depName of [...current.imports, ...current.kinds.ma…`.
- Calls `visit(spec)`.
- Returns the result of `out.sort()`.

*Source: [stories.ts:300–314](../../../../../packages/vibestack/src/qa/stories.ts#L300-L314)*

### `indexCitations(rows)`

*Takes `rows` (`readonly Citation[]`); returns `Map<string, Set<string>>`.*

- Sets `byTarget` to `new Map<string, Set<string>>()`.
- **For each `row` in `rows`:**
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

*Takes `root` (`string`) and `specs` (`readonly Spec[]`); returns `QaStorySpecBase[]`.*

- Calls `fs.realpathSync(path.resolve(root))` (as `resolvedRoot`).
- Returns `[]` if `specs.length` is missing or false.
- Calls `[...specs].sort((a, b) => a.file.localeCompare(b.file))` (as `orderedSpecs`).
- Sets `byName` to `new Map(orderedSpecs.map((spec) => [spec.name, spec]))`.
- Calls `citationTargets(specs)` (as `targets`).
- Sets `emittedSlugs` to `new Set<string>()`.
- Sets `stories` to `[]`.
- **For each `spec` in `orderedSpecs`:**
  - If `isStd(spec.file)` or `isKind(spec)`, skips to the next iteration.
  - Calls `owner(resolvedRoot, spec.file)` (as `specOwner`).
  - Calls `transitiveImportedSpecs(spec, byName)` (as `importedSpecs`).
  - **For each `story` in `spec.stories`:**
    - If `!STORY_HEADING.test(story.title)`, skips to the next iteration.
    - Calls `spec.rules.filter((rule) => rule.story === story.title)` (as `storyRules`).
    - Calls `slugifyStory(spec.file, story.title)` — Turn a spec path and story title into a filesystem-safe slug. (as `baseSlug`).
    - Sets `slug` to `baseSlug`.
    - **If** `emittedSlugs` already contains `slug`:
      - Sets `suffix` to `2`.
      - **For emittedSlugs.has(`${baseSlug}-${suffix}`):**
        - Updates `suffix += 1`.
      - Updates `slug = `${baseSlug}-${suffix}``.
    - Calls `emittedSlugs.add(slug)`.
    - Appends `{ id: `${spec.file}, "${story.title}"`, slug, spec: spec.fi…` to `stories`.
- Returns the result of `stories.sort((a, b) => a.spec.localeCompare(b.spec) || a.line - b.line)`.

*Source: [stories.ts:344–389](../../../../../packages/vibestack/src/qa/stories.ts#L344-L389)*

### `conformanceFiles(root, stories)`

*Takes `root` (`string | undefined`) and `stories` (`readonly QaStorySpecBase[]`); returns `{ byModule: Map<string, { driverFiles: string[]; traceFiles: string[]; }>; drivers: Set<string>; }`.*

- Sets `byModule` to `new Map<string, { driverFiles: string[]; traceFiles: string[] }>()`.
- Sets `drivers` to `new Set<string>()`.
- **If** `root`:
  - **For each `{ specName, owner }` in `stories`:**
    - If `byModule` already contains `specName`, skips to the next iteration.
    - Sets `dir` to `owner + "/"` when `owner`, otherwise `""`.
    - Calls `path.join(root, dir)` (as `base`).
    - Calls `ownerConfigFor(root, dir)` (as `cfg`).
    - Sets `command` to `cfg.drivers[specName]`.
    - Sets `driverFiles` to `command ? [...configuredPolyglotDrivers(base, { ...cfg, drivers: { [specName]: comm…`.
    - Sets `local` to `"test/drivers/" + specName + ".ts"`.
    - If `fs.statSync(path.join(base, local), { throwIfNoEntry: false })?.isFile()`, appends `dir + local` to `driverFiles`.
    - **For each `file` in `driverFiles`:**
      - Calls `drivers.add(file)`.
    - Calls `path.join(base, "test/traces")` (as `traces`).
    - Sets `traceFiles` to `fs.existsSync(traces) ? fs.readdirSync(traces) .filter((file) => file.startsWith(sp…`.
    - Saves `specName` in `byModule`.
- Returns `{ byModule, drivers }`.

*Source: [stories.ts:391–413](../../../../../packages/vibestack/src/qa/stories.ts#L391-L413)*

### `classifyCitations(rows, dirs?, root?, drivers?)`

*Takes `rows` (`readonly Citation[]`), optional `dirs` (`readonly string[]`), optional `root` (`string`), and optional `drivers` (`ReadonlySet<string>`); returns `{ source: Citation[]; cases: Citation[]; active: Citation[]; flows: Citation[]; support: Citation[]; }`.*

- Sets `specDir` to `loadConfig(root).spec.dir` when `root`, otherwise `"spec"`.
- Sets `matches` to `new Map<string, (row: Citation, line: number) => boolean>()`.
- Sets `inline` to `new Map<string, ReadonlySet<number>>()`.
- Sets `test` to `new Map<string, boolean>()`.
- Sets `active` to `[]`.
- Sets `source` to `[]`.
- Sets `cases` to `[]`.
- Sets `support` to `[]`.
- Sets `flows` to `[]`.
- **For each `row` in `rows`:**
  - Calls `row.at.lastIndexOf(":")` (as `at`).
  - Calls `row.at.slice(0, at)` (as `file`).
  - Calls `Number(row.at.slice(at + 1))` (as `line`).
  - **If** `drivers` already contains `file`:
    - Appends `row` to `support`.
    - Skips to the next iteration.
  - Calls `stripLeadingCodeDir(file, dirs)` (as `local`).
  - If `test` does not contain `file`, saves `file` in `test`.
  - Calls `isQaPath(file)` (as `qa`).
  - If `qa`, appends `row` to `flows`.
  - **If** `root` and `file` ends with `".rs"` and `!isTestFile(local)` and `!isSupportFile(file)`:
    - Calls `inline.get(file)` (as `spans`).
    - **If** `spans` is missing or false:
      - Updates `spans = rustInlineCitationLines(path.join(root, file), local, specD…`.
      - Saves `file` in `inline`.
    - **If** `spans` does not contain `line`:
      - If `qa` is missing or false, appends `row` to `source`.
      - Skips to the next iteration.
  - **Otherwise:**
    - **If** `!test.get(file)`:
      - If `qa` is missing or false, appends `row` to `(isSupportFile(file) ? support : source)`.
      - Skips to the next iteration.
  - Appends `row` to `cases`.
  - **If** `root` is missing or false or `!/\.(?:rs|py|kt|java|[cm]?[jt]sx?|vibex?)$/.test(file)`:
    - Appends `row` to `active`.
    - Skips to the next iteration.
  - Calls `matches.get(file)` (as `matchesTest`).
  - **If** `matchesTest` is missing or false:
    - Calls `path.join(root, file)` (as `absolute`).
    - **If** `/\.(rs|py|kt|java)$/.test(file)`:
      - Calls `polyglotTestCitationLines(absolute, local, specDir)` (as `evidence`).
      - Updates `matchesTest = (_, line) => evidence.has(line)`.
    - **Otherwise:**
      - Sets `key` to `(c: Citation) => c.at.slice(c.at.lastIndexOf(":")) + "\0" + citationKey(c)`.
      - Sets `evidence` to `new Set(typeScriptTestCitations(absolute, local, specDir).map(key))`.
      - Updates `matchesTest = (row) => evidence.has(key(row))`.
    - Saves `file` in `matches`.
  - If `matchesTest(row, line)`, appends `row` to `active`.
- Returns `{ source, cases, active, flows, support }`.

*Source: [stories.ts:415–469](../../../../../packages/vibestack/src/qa/stories.ts#L415-L469)*

### `attachCitationsToStories(baseStories, rows, dirs?, root?, markup?)`

Join spec-only story metadata with scanned citations into full `QaStory` records.

*Takes `baseStories` (`readonly QaStorySpecBase[]`), `rows` (`readonly Citation[]`), optional `dirs` (`readonly string[]`), optional `root` (`string`), and optional `markup` (`StoryMarkup`); returns `QaStory[]`.*

- Calls `conformanceFiles(root, baseStories)` (as `{ byModule, drivers }`).
- Calls `classifyCitations(rows, dirs, root, drivers)` (as `{ source, cases, active, flows, support…`).
- Calls `[source, cases, active, flows, support].map(indexCitations)` (as `indices`).
- Sets `aliases` to `new Map<string, Set<string>>()`.
- **If** `rows.some((row) => row.literalHeading)`:
  - Sets `targets` to `new Set(baseStories.flatMap((story) => story.citationHeadings.map((name) => story.s…`.
  - **For each `row` in `rows`:**
    - If `row.literalHeading` is missing or false or `targets.has(citationKey(row))`, skips to the next iteration.
    - Sets `key` to `row.spec + "\0" + row.heading`.
    - Sets `spellings` to `aliases.get(key) ?? new Set<string>()`.
    - Calls `spellings.add(row.literalHeading)`.
    - Saves `key` in `aliases`.
- Sets `links` to `new Map<string, StoryBinding[]>()`.
- **For each `mark` in `markup.bindings`:**
  - Sets `list` to `links.get(mark.id) ?? []`.
  - Appends `mark` to `list`.
  - Saves `mark.id` in `links`.
- Returns the result of `baseStories.map((story) => { const citationHeadings = aliases.size ? story.citationHead…`.

*Source: [stories.ts:472–521](../../../../../packages/vibestack/src/qa/stories.ts#L472-L521)*

### `isSupportFile(file)`

*Takes `file` (`string`); returns `boolean`.*

Returns the result of `/(?:^|\/)(?:src\/bin\/driver[^/]*|tests?|androidTest|__tests__|emulators|fixtures|proto…`.

*Source: [stories.ts:523–525](../../../../../packages/vibestack/src/qa/stories.ts#L523-L525)*

### `storyLinkProblems(root, stories, markup, auditAll?, invalid?)`

*Takes `root` (`string`), `stories` (`readonly QaStory[]`), `markup` (`StoryMarkup`), optional `auditAll` (`boolean`), and optional `invalid` (`Set<string>`); returns `string[]`.*

- Sets `problems` to `[...markup.errors]`.
- Sets `report` to `(id: string, message: string) => { invalid.add(id); problems.push(message); }`.
- Sets `byId` to `new Map(stories.map((story) => [story.id, story]))`.
- **For each `{ file, line, id, quint }` in `markup.bindings`:**
  - Calls `byId.get(id)` (as `story`).
  - Sets `at` to `file + ":" + line`.
  - **If** `story` is missing or false:
    - Appends `at + " data-story must name one exact Story heading. Unknow…` to `problems`.
    - Skips to the next iteration.
  - If `quint` is present and `!story.rules.some((rule) => rule.defs.includes(quint))`, calls `report(id, at + " data-quint " + JSON.stringify(quint) + " is not defined under " + id …`.
- **For each `story` in `stories`:**
  - If `story.bindings` is empty and `auditAll` is missing or false or `story.srcFiles.length` is missing or false and `story.testFiles.length` is missing or false, skips to the next iteration.
  - Sets `at` to `story.spec + ":" + story.line + " " + story.title`.
  - If `story.rules` is empty or `story.rules.some((rule) => !rule.code.trim())`, calls `report(story.id, at + " needs rules with Quint")`.
  - Calls `ownerConfigFor(root, story.owner ? story.owner + "/" : "")` (as `cfg`).
  - If `cfg.lang` is "specs-only", skips to the next iteration.
  - If `story.srcFiles.length` is missing or false, calls `report(story.id, at + " cite " + story.id + " in the implementation")`.
  - If `story.journeyFiles.length` is missing or false, calls `report(story.id, at + " exercise the shell in an active test citing " + story.id)`.
  - Sets `prototype` to `new Set<string>()`.
  - Sets `ui` to `new Set<string>()`.
  - **For each `mark` in `story.bindings`:**
    - If `mark.quint`, calls `(isPrototype(mark.file) ? prototype : ui).add(mark.quint)`.
  - Sets `needsUi` to `cfg.explore?.page || markup.hiddenUi?.has(story.id) || story.srcFiles.some((file) =…`.
  - **For each `{ file, line, quint }` in `story.bindings`:**
    - Sets `location` to `file + ":" + line`.
    - **If** `isPrototype(file)`:
      - **If** `story.uiFiles.length` is missing or false and `needsUi`:
        - Calls `report(story.id, location + " add matching data-story" + (quint ? " and data-quint" : "…`.
      - **Otherwise:**
        - If `story.uiFiles.length` and `quint` and `ui` does not contain `quint`, calls `report(story.id, location + " match data-quint " + quint + " in " + story.uiFiles.join(…`.
    - **Otherwise:**
      - If `story.prototypeFiles.length` and `quint` and `prototype` does not contain `quint`, calls `report(story.id, location + " match data-quint " + quint + " in the prototype for " + s…`.
- Returns `problems`.

*Source: [stories.ts:527–573](../../../../../packages/vibestack/src/qa/stories.ts#L527-L573)*

### `discoverStories(root, options?)`

Discover every `## Story:` heading across `spec/**\/*.md` and join it with all citing source, test, and QA files across the root and monorepo workspace packages.

*Takes `root` (`string`) and optional `options` (`DiscoverStoriesOptions`); returns `QaStory[]`.*

- Calls `fs.realpathSync(path.resolve(root))` (as `resolvedRoot`).
- Sets `specs` to `options.specs ?? (specFiles(resolvedRoot).length ? readSpecs(resolvedRoot) : [])`.
- Returns `[]` if `specs.length` is missing or false.
- Calls `extractStoriesFromSpecs(resolvedRoot, specs)` — Extract deterministic spec-only story records from parsed specs (sorted by `spec.file` before slug disambiguation). (as `baseStories`).
- Calls `discoverCodeDirs(resolvedRoot)` — Collect root + spec-owner directories + workspace & polyglot project dirs inside `root` without their own spec tree. (as `dirs`).
- Sets `rows` to `options.citations ?? citations(resolvedRoot, dirs)`.
- Returns the result of `attachCitationsToStories(baseStories, rows, dirs, resolvedRoot, options.markup)` — Join spec-only story metadata with scanned citations into full `QaStory` records..

*Source: [stories.ts:579–587](../../../../../packages/vibestack/src/qa/stories.ts#L579-L587)*

### `findStories(stories, query)`

Match stories by exact `id`, `slug`, `title`, or case-insensitive substring query.

*Takes `stories` (`readonly QaStory[]`) and `query` (`string`); returns `QaStory[]`.*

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
