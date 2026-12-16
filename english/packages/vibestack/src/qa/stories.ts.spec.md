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

- Calls `specFile .replaceAll("\\", "/") .replace(/^[^/]+\//, "") .replace(/\.md$/i, "")`.
- Calls `title.replace(STORY_HEADING, "")`.
- Sets the clean part to `(value: string) => value .toLowerCase() .replace(/[^a-z0-9]+/g, "-") .replace(/^-+|…`.
- Calls `cleanPart(specStem)`.
- Calls `cleanPart(cleanTitle)`.
- Returns [left, right].filter(Boolean).join("--") || "story.

*Source: [stories.ts:76–89](../../../../../packages/vibestack/src/qa/stories.ts#L76-L89)*

### `longestCodeDirPrefix(file, dirs?)`

Find the longest matching non-empty prefix from `dirs` for `file` (or `""` if root-level).

*Takes `file` (`string`) and optional `dirs` (`readonly string[]`); returns `string`.*

Delegates to `codeDirOf(file, dirs && dirs.length > 0 ? dirs : undefined)`.

*Source: [stories.ts:92–94](../../../../../packages/vibestack/src/qa/stories.ts#L92-L94)*

### `stripLeadingCodeDir(file, dirs?)`

*Takes `file` (`string`) and optional `dirs` (`readonly string[]`); returns `string`.*

Calls `file.replaceAll("\\", "/").replace(/^\.\//, "")`, calls `longestCodeDirPrefix(normalized, dirs)` (Find the longest matching non-empty prefix from `dirs` for `file` (or `""` if root-level).), and returns `prefix ? normalized.slice(prefix.length) : normalized`.

*Source: [stories.ts:96–100](../../../../../packages/vibestack/src/qa/stories.ts#L96-L100)*

### `isQaPath(file)`

*Takes `file` (`string`); returns `boolean`.*

Delegates to `QA_FILE_PATTERN.test(file)`.

*Source: [stories.ts:102–104](../../../../../packages/vibestack/src/qa/stories.ts#L102-L104)*

### `rustFileHasInlineTests(absPath)`

*Takes `absPath` (`string`); returns `boolean`.*

- Tries the following:
  - Calls `fs.readFileSync(absPath, "utf8")`.
  - Returns whether `scanRustTestFns(text.split(/\r?\n/)).length` exceeds 0.
  On failure:
    - Returns false.

*Source: [stories.ts:106–113](../../../../../packages/vibestack/src/qa/stories.ts#L106-L113)*

### `isRunnableTestPath(file, dirs?, root?)`

*Takes `file` (`string`), optional `dirs` (`readonly string[]`), and optional `root` (`string`); returns `boolean`.*

- Calls `file.replaceAll("\\", "/").replace(/^\.\//, "")`.
- Returns false if `/(?:^|\/)(?:tests?\/drivers|generated\/stories|src\/bin\/driver[^/]*)\//.test(normalized)`.
- Returns false if `DRIVER_FILE_PATTERN.test(normalized)`.
- Returns false if `SOLIDITY_GENERATED_BASE_PATTERN.test(normalized)`.
- Calls `stripLeadingCodeDir(normalized, dirs)`.
- Returns `root ? !!gradleTarget(root, normalized) : /(?:^|\/)src\/test\//.test(normalized)` if `JVM_TEST_FILE_PATTERN.test(local)`.
- Returns true if `isTestFile(local)`.
- Returns true if `RUST_TEST_FILE_PATTERN.test(local)`.
- Returns true if `PYTHON_TEST_FILE_PATTERN.test(local)`.
- Returns true if `SOLIDITY_TEST_FILE_PATTERN.test(local)`.
- Returns true if `SWIFT_TEST_FILE_PATTERN.test(local)`.
- Returns true when the local ends with ".rs" and the root exists and `rustFileHasInlineTests(path.join(root, normalized))`, otherwise returns false.

*Source: [stories.ts:115–130](../../../../../packages/vibestack/src/qa/stories.ts#L115-L130)*

### `expandDirGlob(root, pattern)`

*Takes `root` (`string`) and `pattern` (`string`); returns `string[]`.*

- When `!pattern.includes("*")`:
  - Calls `path.join(root, pattern)`.
  - Returns `fs.statSync(abs, { throwIfNoEntry: false })?.isDirectory() ? [pattern] : []`.
- Sets the out to an empty list.
- Tries the following:
  - Walks through each found in `fs.globSync(pattern, { cwd: root })`:
    - Calls `found.replaceAll("\\", "/").replace(/\/+$/, "")`.
    - If the norm exists or the norm starts with "..", if `fs.statSync(path.join(root, norm), { throwIfNoEntry: false })?.isDirectory()`, appends the norm to the out.
  On failure: handles it with ``.
- Returns the out.

*Source: [stories.ts:134–148](../../../../../packages/vibestack/src/qa/stories.ts#L134-L148)*

### `parseGradleModules(root)`

*Takes `root` (`string`); returns `string[]`.*

- Sets the modules to an empty list.
- Walks through each name in `["settings.gradle.kts", "settings.gradle"]`:
  - Calls `path.join(root, name)`.
  - When `fs.existsSync(file)`:
    - Tries the following:
      - Calls `fs.readFileSync(file, "utf8")`.
      - Walks through each call match in `text.matchAll(/^\s*include\s*(?:\(([^)]*)\)|([^\r\n]+))/gm)`:
        - Calls `(callMatch[1] ?? callMatch[2] ?? "").replace(/\/\/[^\n]*/g, "")`.
        - Walks through each string match in `argList.matchAll(/["']([^"']+)["']/g)`:
          - Calls `strMatch[1]!.trim().replace(/^:+/, "").replaceAll(":", "/")`.
          - If `raw.split("/").every((part) => /^[\w-][\w.-]*$/.test(part))`, appends the raw to the modules.
      On failure: handles it with ``.
- Returns the modules.

*Source: [stories.ts:150–167](../../../../../packages/vibestack/src/qa/stories.ts#L150-L167)*

### `gradlePluginIds(root, catalog)`

*Takes `root` (`string`) and `catalog` (`string`); returns `Map<string, string>`.*

- Sets the IDs to whether `new Map<string, string>()`.
- Tries the following:
  - Calls `fs.realpathSync(catalog)`.
  - Calls `path.relative(fs.realpathSync(root), file)`.
  - Returns the IDs if the direction starts with ".." or `path.isAbsolute(rel)`.
  - Calls `parseToml(fs.readFileSync(file, "utf8"))`.
  - Returns the IDs if `!isRecord(plugins)`.
  - For each `[alias, value]` in `Object.entries(plugins)`:
    - Sets the ID to `value.split(":")[0]` when the value is a string, otherwise `isRecord(value) ? value.id : unde…`.
    - If the ID is a string and the ID exists, saves `"libs.plugins." + alias.replace(/[_.-]/g, ".")` in the IDs.
  On failure:
    - Returns the IDs.
- Returns the IDs.

*Source: [stories.ts:169–183](../../../../../packages/vibestack/src/qa/stories.ts#L169-L183)*

### `gradleTarget(root, file)`

*Takes `root` (`string`) and `file` (`string`); returns `{ dir: any; moduleDir: any; task: string; catalog: any; unresolvedAlias: boolean; reportDir: any; } | undefined`.*

- Calls `/^(?:(.*)\/)?src\/test\/(?:java|kotlin)\/.*Tests?\.(?:java|kt)$/.exec(file)`.
- Returns if the match is missing.
- Calls `path.resolve(root, match[1] ?? "")`.
- Returns if `path.relative(root, moduleDir).startsWith("..")`.
- Sets the has to `(dir: string, name: string) => fs.existsSync(path.join(dir, name))`.
- Finds the entry in `["build.gradle.kts", "build.gradle"]` where `has(moduleDir, name)`.
- Returns if the build is missing.
- For let dir = moduleDir; ; dir = path.dirname(dir):
  - Calls `path.relative(dir, moduleDir).split(path.sep).join("/")`.
  - Sets the settings to whether `has(dir, "settings.gradle")` or `has(dir, "settings.gradle.kts")`.
  - When the settings exists or the module is missing and the directory is the root or `has(dir, "gradlew")` or `has(dir, "gradlew.bat")`:
    - Returns if the module exists and `!parseGradleModules(dir).includes(module)`.
    - Calls `fs.readFileSync(path.join(moduleDir, build), "utf8")`.
    - Calls `jvmSource(script)`.
    - Sets the applied to `(index: number) => code[index] !== " " && !/^[^\n;}]*\bapply\b\s*\(?\s*false\b/.tes…`.
    - Calls `[...script.matchAll(/\b(?:id\s*\(?|apply\s*\(?\s*plugin\s*[:=])\s*["']com\.android\.(?:…`.
    - Calls `path.join(dir, "gradle", "libs.versions.toml")`.
    - Sets the IDs to nothing (`undefined`).
    - Sets the unresolved alias to false.
    - Walks through each alias in `code.matchAll(/\balias(?:\s*\(([^)]*)\)|[ \t]+([\w.]+))/g)`:
      - When `applied(alias.index)`:
        - Updates `ids ??= gradlePluginIds(root, catalog)`.
        - Calls `ids.get((alias[1] ?? alias[2]!).trim())`.
        - If the ID is missing, updates the unresolved alias to true.
        - If the ID is "com.android.application" or the ID is "com.android.library", updates the android to true.
    - Sets the name to "testDebugUnitTest" when the android exists, otherwise "test".
    - Sets the task to `(module ? ":" + module.replaceAll("/", ":") : "") + ":" + name`.
    - Returns `{ dir, moduleDir, task, catalog, unresolvedAlias, reportDir: path.join(moduleDir, "build"…`.
  - Returns if the directory is the root or the directory is `path.dirname(dir)`.

*Source: [stories.ts:185–219](../../../../../packages/vibestack/src/qa/stories.ts#L185-L219)*

### `discoverCodeDirs(root)`

Collect root + spec-owner directories + workspace & polyglot project dirs inside `root` without their own spec tree.

*Takes `root` (`string`); returns `string[]`.*

- Calls `fs.realpathSync(path.resolve(root))`.
- Calls `loadConfig(resolvedRoot)`.
- Sets the spec directory to the config's spec directory.
- Sets the dirs to whether `new Set<string>(codeDirs(resolvedRoot))`.
- Sets the try add to `(dirPath: string) => { const abs = path.isAbsolute(dirPath) ? dirPath : path.join(r…`.
- Walks through each owner directory in `Object.values(config.spec.owners)`:
  - Calls `tryAdd(ownerDir)`.
- Tries the following:
  - For each `{ directory }` in `workspacePackages(resolvedRoot)`:
    - Calls `tryAdd(directory)`.
  On failure: handles it with ``.
- Walks through each direction in `readPnpmWorkspaceDirs(resolvedRoot) ?? []`:
  - Calls `path.join(resolvedRoot, rel)`.
  - If `fs.existsSync(path.join(abs, "package.json"))`, calls `tryAdd(abs)`.
- Calls `path.join(resolvedRoot, "Cargo.toml")`.
- When `fs.existsSync(cargoToml)`:
  - Tries the following:
    - Calls `fs.readFileSync(cargoToml, "utf8")`.
    - Walks through each pat in `parseTomlMembers(text, /^\[workspace\]$/i, "members")`:
      - Walks through each member in `expandDirGlob(resolvedRoot, pat)`:
        - Calls `tryAdd(member)`.
    On failure: handles it with ``.
- Calls `path.join(resolvedRoot, "pyproject.toml")`.
- When `fs.existsSync(pyprojectToml)`:
  - Tries the following:
    - Calls `fs.readFileSync(pyprojectToml, "utf8")`.
    - Walks through each pat in `[ ...parseTomlMembers(text, /^\[tool\.uv\.workspace\]$/i, "…`:
      - Walks through each member in `expandDirGlob(resolvedRoot, pat)`:
        - Calls `tryAdd(member)`.
    On failure: handles it with ``.
- Tries the following:
  - Walks through each entry in `fs.readdirSync(resolvedRoot, { withFileTypes: true })`:
    - When `entry.isDirectory()` or `UNREAD.test(entry.name)` or the skip discovery root dirs (`SKIP_DISCOVERY_ROOT_DIRS`) already contains its name or its name is the spec directory:
      - Calls `path.join(resolvedRoot, entry.name)`.
      - If `POLYGLOT_PROJECT_MANIFESTS.some((m) => fs.existsSync(path.join(childAbs, m)))`, calls `tryAdd(childAbs)`.
  On failure: handles it with ``.
- Walks through each directory in `new Set(["", ...dirs])`:
  - Calls `path.join(resolvedRoot, dir)`.
  - Walks through each mod in `parseGradleModules(project)`:
    - Calls `tryAdd(path.join(project, mod))`.
- Delegates to `[...dirs].sort()`.

*Source: [stories.ts:222–298](../../../../../packages/vibestack/src/qa/stories.ts#L222-L298)*

### `transitiveImportedSpecs(spec, byName)`

*Takes `spec` (`Spec`) and `byName` (`Map<string, Spec>`); returns `string[]`.*

- Sets the seen to whether `new Set<string>()`.
- Sets the out to an empty list.
- Sets the visit to `(current: Spec) => { for (const depName of [...current.imports, ...current.kinds.ma…`.
- Calls `visit(spec)`.
- Delegates to `out.sort()`.

*Source: [stories.ts:300–314](../../../../../packages/vibestack/src/qa/stories.ts#L300-L314)*

### `indexCitations(rows)`

*Takes `rows` (`readonly Citation[]`); returns `Map<string, Set<string>>`.*

- Sets the by target to whether `new Map<string, Set<string>>()`.
- Walks through each row in the rows:
  - Calls `row.at.lastIndexOf(":")`.
  - Calls `(colon > 0 ? row.at.slice(0, colon) : row.at).replaceAll("\\", "/")`.
  - Calls `citationKey(row)`.
  - Looks up the key in the by target.
  - When the files is missing:
    - Updates the files to `new Set()`.
    - Saves the key in the by target.
  - Adds the file to the files.
- Returns the by target.

*Source: [stories.ts:316–330](../../../../../packages/vibestack/src/qa/stories.ts#L316-L330)*

### `extractStoriesFromSpecs(root, specs)`

Extract deterministic spec-only story records from parsed specs (sorted by `spec.file` before slug disambiguation).

*Takes `root` (`string`) and `specs` (`readonly Spec[]`); returns `QaStorySpecBase[]`.*

- Calls `fs.realpathSync(path.resolve(root))`.
- Returns an empty list if the specs' length is missing.
- Calls `[...specs].sort((a, b) => a.file.localeCompare(b.file))`.
- Sets the by name to `new Map(orderedSpecs.map((spec) => [spec.name, spec]))`.
- Calls `citationTargets(specs)`.
- Sets the emitted slugs to whether `new Set<string>()`.
- Sets the stories to an empty list.
- Walks through each spec in the ordered specs:
  - When `!(isStd(spec.file) || isKind(spec))`:
    - Calls `owner(resolvedRoot, spec.file)`.
    - Calls `transitiveImportedSpecs(spec, byName)`.
    - Walks through each story in its stories:
      - When `STORY_HEADING.test(story.title)`:
        - Calls `spec.rules.filter((rule) => rule.story === story.title)`.
        - Calls `slugifyStory(spec.file, story.title)` (Turn a spec path and story title into a filesystem-safe slug.).
        - Sets the slug to the base slug.
        - When the emitted slugs already contains the slug:
          - Sets the suffix to 2.
          - While the emitted slugs already contains ``${baseSlug}-${suffix}``:
            - Updates `suffix += 1`.
          - Updates the slug to ``${baseSlug}-${suffix}``.
        - Adds the slug to the emitted slugs.
        - Appends `{ id: `${spec.file}, "${story.title}"`, slug, spec: spec.fi…` to the stories.
- Delegates to `stories.sort((a, b) => a.spec.localeCompare(b.spec) || a.line - b.line)`.

*Source: [stories.ts:344–389](../../../../../packages/vibestack/src/qa/stories.ts#L344-L389)*

### `conformanceFiles(root, stories)`

*Takes `root` (`string | undefined`) and `stories` (`readonly QaStorySpecBase[]`); returns `{ byModule: Map<string, { driverFiles: string[]; traceFiles: string[]; }>; drivers: Set<string>; }`.*

- Sets the by module to whether `new Map<string, { driverFiles: string[]; traceFiles: string[] }>()`.
- Sets the drivers to whether `new Set<string>()`.
- When the root exists:
  - For each `{ specName, owner }` in `stories`:
    - When `!(byModule.has(specName))`:
      - Sets the directory to owner + "/ when the owner exists, otherwise "".
      - Calls `path.join(root, dir)`.
      - Calls `ownerConfigFor(root, dir)`.
      - Sets the command to `cfg.drivers[specName]`.
      - Sets the driver files to `command ? [...configuredPolyglotDrivers(base, { ...cfg, drivers: { [specName]: comm…`.
      - Sets the local to "test/drivers/" + specName + ".ts".
      - If `fs.statSync(path.join(base, local), { throwIfNoEntry: false })?.isFile()`, appends `dir + local` to the driver files.
      - Walks through each file in the driver files:
        - Adds the file to the drivers.
      - Calls `path.join(base, "test/traces")`.
      - Sets the trace files to `fs.existsSync(traces) ? fs.readdirSync(traces) .filter((file) => file.startsWith(sp…`.
      - Saves the spec name in the by module.
- Returns `byModule` and `drivers`.

*Source: [stories.ts:391–413](../../../../../packages/vibestack/src/qa/stories.ts#L391-L413)*

### `classifyCitations(rows, dirs?, root?, drivers?)`

*Takes `rows` (`readonly Citation[]`), optional `dirs` (`readonly string[]`), optional `root` (`string`), and optional `drivers` (`ReadonlySet<string>`); returns `{ source: Citation[]; cases: Citation[]; active: Citation[]; flows: Citation[]; support: Citation[]; }`.*

- Sets the spec directory to `loadConfig(root).spec.dir` when the root exists, otherwise "spec".
- Sets the matches to `new Map<string, (row: Citation, line: number) => boolean>()`.
- Sets the inline to whether `new Map<string, ReadonlySet<number>>()`.
- Sets the test to whether `new Map<string, boolean>()`.
- Sets the active to an empty list.
- Sets the source to an empty list.
- Sets the cases to an empty list.
- Sets the support to an empty list.
- Sets the flows to an empty list.
- Walks through each row in the rows:
  - Calls `row.at.lastIndexOf(":")`.
  - Calls `row.at.slice(0, at)`.
  - Parses `row.at.slice(at + 1)` as a number.
  - When the drivers already contains the file:
    - Appends the row to the support.
    - Skips to the next iteration.
  - Calls `stripLeadingCodeDir(file, dirs)`.
  - If the test does not contain the file, saves the file in the test.
  - Calls `isQaPath(file)`.
  - If the qa exists, appends the row to the flows.
  - When the root exists and the file ends with ".rs" and `!isTestFile(local)` and `!isSupportFile(file)`:
    - Looks up the file in the inline.
    - When the spans is missing:
      - Updates the spans to `rustInlineCitationLines(path.join(root, file), local, specD…`.
      - Saves the file in the inline.
    - When the spans does not contain the line:
      - If the qa is missing, appends the row to the source.
      - Skips to the next iteration.
  - Otherwise:
    - When `!test.get(file)`:
      - If the qa is missing, appends the row to `(isSupportFile(file) ? support : source)`.
      - Skips to the next iteration.
  - Appends the row to the cases.
  - When the root is missing or `!/\.(?:rs|py|kt|java|[cm]?[jt]sx?|vibex?)$/.test(file)`:
    - Appends the row to the active.
    - Skips to the next iteration.
  - Looks up the file in the matches.
  - When the matches test is missing:
    - Calls `path.join(root, file)`.
    - When `/\.(rs|py|kt|java)$/.test(file)`:
      - Calls `polyglotTestCitationLines(absolute, local, specDir)`.
      - Updates the matches test to `(_, line) => evidence.has(line)`.
    - Otherwise:
      - Sets the key to `(c: Citation) => c.at.slice(c.at.lastIndexOf(":")) + "\0" + citationKey(c)`.
      - Sets the evidence to `new Set(typeScriptTestCitations(absolute, local, specDir).map(key))`.
      - Updates the matches test to `(row) => evidence.has(key(row))`.
    - Saves the file in the matches.
  - If `matchesTest(row, line)`, appends the row to the active.
- Returns `source`, `cases`, `active`, `flows`, and `support`.

*Source: [stories.ts:415–469](../../../../../packages/vibestack/src/qa/stories.ts#L415-L469)*

### `attachCitationsToStories(baseStories, rows, dirs?, root?, markup?)`

Join spec-only story metadata with scanned citations into full `QaStory` records.

*Takes `baseStories` (`readonly QaStorySpecBase[]`), `rows` (`readonly Citation[]`), optional `dirs` (`readonly string[]`), optional `root` (`string`), and optional `markup` (`StoryMarkup`); returns `QaStory[]`.*

- Calls `conformanceFiles(root, baseStories)`.
- Calls `classifyCitations(rows, dirs, root, drivers)`.
- Calls `[source, cases, active, flows, support].map(indexCitations)`.
- Sets the aliases to whether `new Map<string, Set<string>>()`.
- When `rows.some((row) => row.literalHeading)`:
  - Sets the targets to `new Set(baseStories.flatMap((story) => story.citationHeadings.map((name) => story.s…`.
  - Walks through each row in the rows:
    - When `row.literalHeading` or `targets.has(citationKey(row))`:
      - Sets the key to `row.spec + "\0" + row.heading`.
      - Sets the spellings to whether `aliases.get(key) ?? new Set<string>()`.
      - Adds its literal heading to the spellings.
      - Saves the key in the aliases.
- Sets the links to whether `new Map<string, StoryBinding[]>()`.
- Walks through each mark in the markup's bindings:
  - Sets the list to `links.get(mark.id) ?? []`.
  - Appends the mark to the list.
  - Saves its ID in the links.
- Delegates to `baseStories.map((story) => { const citationHeadings = aliases.size ? story.citationHead…`.

*Source: [stories.ts:472–521](../../../../../packages/vibestack/src/qa/stories.ts#L472-L521)*

### `isSupportFile(file)`

*Takes `file` (`string`); returns `boolean`.*

Delegates to `/(?:^|\/)(?:src\/bin\/driver[^/]*|tests?|androidTest|__tests__|emulators|fixtures|proto…`.

*Source: [stories.ts:523–525](../../../../../packages/vibestack/src/qa/stories.ts#L523-L525)*

### `storyLinkProblems(root, stories, markup, auditAll?, invalid?)`

*Takes `root` (`string`), `stories` (`readonly QaStory[]`), `markup` (`StoryMarkup`), optional `auditAll` (`boolean`), and optional `invalid` (`Set<string>`); returns `string[]`.*

- Sets the problems to `[...markup.errors]`.
- Sets the report to `(id: string, message: string) => { invalid.add(id); problems.push(message); }`.
- Sets the by ID to `new Map(stories.map((story) => [story.id, story]))`.
- For each `{ file, line, id, quint }` in `markup.bindings`:
  - Looks up the ID in the by ID.
  - Sets the at to `file + ":" + line`.
  - When the story is missing:
    - Appends `at + " data-story must name one exact Story heading. Unknow…` to the problems.
    - Skips to the next iteration.
  - If the quint is set and `!story.rules.some((rule) => rule.defs.includes(quint))`, calls `report(id, at + " data-quint " + JSON.stringify(quint) + " is not defined under " + id …`.
- Walks through each story in the stories:
  - When `!(story.bindings.length === 0 && (!auditAll || (!story.srcFiles.length && !story.testFiles.length)))`:
    - Sets the at to `story.spec + ":" + story.line + " " + story.title`.
    - If its rules is empty or `story.rules.some((rule) => !rule.code.trim())`, calls `report(story.id, at + " needs rules with Quint")`.
    - Calls `ownerConfigFor(root, story.owner ? story.owner + "/" : "")`.
    - When the config's language is not "specs-only":
      - If its source files length is missing, calls `report(story.id, at + " cite " + story.id + " in the implementation")`.
      - If its journey files length is missing, calls `report(story.id, at + " exercise the shell in an active test citing " + story.id)`.
      - Sets the prototype to whether `new Set<string>()`.
      - Sets the UI to whether `new Set<string>()`.
      - Walks through each mark in its bindings:
        - If `mark.quint`, calls `(isPrototype(mark.file) ? prototype : ui).add(mark.quint)`.
      - Sets the needs UI to whether `cfg.explore?.page` or `markup.hiddenUi?.has(story.id)` or `story.srcFiles.some((file) =…`.
      - For each `{ file, line, quint }` in `story.bindings`:
        - Sets the location to `file + ":" + line`.
        - When `isPrototype(file)`:
          - When its UI files length is missing and the needs UI exists:
            - Calls `report(story.id, location + " add matching data-story" + (quint ? " and data-quint" : "…`.
          - Otherwise:
            - If `story.uiFiles.length` and the quint exists and the UI does not contain the quint, calls `report(story.id, location + " match data-quint " + quint + " in " + story.uiFiles.join(…`.
        - Otherwise:
          - If `story.prototypeFiles.length` and the quint exists and the prototype does not contain the quint, calls `report(story.id, location + " match data-quint " + quint + " in the prototype for " + s…`.
- Returns the problems.

*Source: [stories.ts:527–573](../../../../../packages/vibestack/src/qa/stories.ts#L527-L573)*

### `discoverStories(root, options?)`

Discover every `## Story:` heading across `spec/**\/*.md` and join it with all citing source, test, and QA files across the root and monorepo workspace packages.

*Takes `root` (`string`) and optional `options` (`DiscoverStoriesOptions`); returns `QaStory[]`.*

- Calls `fs.realpathSync(path.resolve(root))`.
- Sets the specs to `options.specs ?? (specFiles(resolvedRoot).length ? readSpecs(resolvedRoot) : [])`.
- Returns an empty list if the specs' length is missing.
- Calls `extractStoriesFromSpecs(resolvedRoot, specs)` (Extract deterministic spec-only story records from parsed specs (sorted by `spec.file` before slug disambiguation).).
- Calls `discoverCodeDirs(resolvedRoot)` (Collect root + spec-owner directories + workspace & polyglot project dirs inside `root` without their own spec tree.).
- Sets the rows to `options.citations ?? citations(resolvedRoot, dirs)`.
- Delegates to `attachCitationsToStories(baseStories, rows, dirs, resolvedRoot, options.markup)` (Join spec-only story metadata with scanned citations into full `QaStory` records.).

*Source: [stories.ts:579–587](../../../../../packages/vibestack/src/qa/stories.ts#L579-L587)*

### `findStories(stories, query)`

Match stories by exact `id`, `slug`, `title`, or case-insensitive substring query.

*Takes `stories` (`readonly QaStory[]`) and `query` (`string`); returns `QaStory[]`.*

- Calls `query.trim()`.
- Returns `[...stories]` if the needle is missing.
- Calls `stories.filter((story) => story.id === needle)`.
- Returns the exact ID if `exactId.length`.
- Calls `stories.filter((story) => story.slug === needle)`.
- Returns the exact slug if `exactSlug.length`.
- Calls `stories.filter((story) => story.title.toLowerCase() === needle.toLowerCase())`.
- Returns the exact title if `exactTitle.length`.
- Calls `needle.toLowerCase()`.
- Delegates to `stories.filter((story) => story.id.toLowerCase().includes(lower) || story.slug.toLowerC…`.

*Source: [stories.ts:590–609](../../../../../packages/vibestack/src/qa/stories.ts#L590-L609)*
