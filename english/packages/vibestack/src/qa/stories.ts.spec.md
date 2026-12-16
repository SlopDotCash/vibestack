# stories.ts

*Source: [packages/vibestack/src/qa/stories.ts](../../../../../packages/vibestack/src/qa/stories.ts) · TypeScript · rev `747ecd11d451`*

## Overview

```mermaid
flowchart LR
    stripLeadingCodeDir["stripLeadingCodeDir"]
    longestCodeDirPrefix["longestCodeDirPrefix"]
    isRunnableTestPath["isRunnableTestPath"]
    gradleTarget["gradleTarget"]
    gradlePluginIds["gradlePluginIds"]
    extractStoriesFromSpecs["extractStoriesFromSpecs"]
    transitiveImportedSpecs["transitiveImportedSpecs"]
    slugifyStory["slugifyStory"]
    classifyCitations["classifyCitations"]
    isQaPath["isQaPath"]
    isSupportFile["isSupportFile"]
    attachCitationsToStories["attachCitationsToStories"]
    conformanceFiles["conformanceFiles"]
    indexCitations["indexCitations"]
    discoverStories["discoverStories"]
    discoverCodeDirs["discoverCodeDirs"]
    stripLeadingCodeDir --> longestCodeDirPrefix
    isRunnableTestPath --> stripLeadingCodeDir
    gradleTarget --> gradlePluginIds
    extractStoriesFromSpecs --> transitiveImportedSpecs
    extractStoriesFromSpecs --> slugifyStory
    classifyCitations --> stripLeadingCodeDir
    classifyCitations --> isRunnableTestPath
    classifyCitations --> isQaPath
    classifyCitations --> isSupportFile
    attachCitationsToStories --> conformanceFiles
    attachCitationsToStories --> classifyCitations
    attachCitationsToStories --> indexCitations
    discoverStories --> extractStoriesFromSpecs
    discoverStories --> discoverCodeDirs
    discoverStories --> attachCitationsToStories
```

## Data Shapes & Contracts

### `QaStory` *(Data Shape)* · [stories.ts:16–52](../../../../../packages/vibestack/src/qa/stories.ts#L16-L52)

Canonical QA story record derived directly from `spec/**\/*.md` `## Story:` headings.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required |
| **slug** | text | required |
| **spec** | text | required |
| **specName** | text | required |
| **owner** | text | optional |
| **title** | text | required |
| **line** | number | required |
| **prose** | text | required |
| **rules** | list of `Rule` | required |
| **importedSpecs** | list of text | required |
| **srcFiles** | list of text | required |
| **testFiles** | list of text | required |
| **qaFiles** | list of text | required |
| **citationHeadings** | list of text | required |
| **bindings** | list of `StoryBinding` | required |
| **prototypeFiles** | list of text | required |
| **uiFiles** | list of text | required |
| **journeyFiles** | list of text | required |
| **supportFiles** | list of text | required |
| **driverFiles** | list of text | required |
| **traceFiles** | list of text | required |
| **coverage** | `StoryCoverage` | required |

### `DiscoverStoriesOptions` *(Data Shape)* · [stories.ts:332–338](../../../../../packages/vibestack/src/qa/stories.ts#L332-L338)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **specs** | list of `Spec` | optional |
| **citations** | list of `Citation` | optional |
| **markup** | `StoryMarkup` | optional |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`StoryCoverage`** | type | "covered" or "uncovered" | [stories.ts:13](../../../../../packages/vibestack/src/qa/stories.ts#L13) |
| **`QaStorySpecBase`** | type | Spec-only story metadata (before joining with citing `src/`, `test/`, and `qa/` files). (`Omit<QaStory, "srcFiles" \| "testFiles" \| "qaFiles" \| "coverage" \| "bindings" \| "prototypeFiles" \| "uiFiles" \| "journeyFiles" \| "supportFiles" \| "driverFiles" \|…`) | [stories.ts:341](../../../../../packages/vibestack/src/qa/stories.ts#L341) |

## Behavior

### `slugifyStory(specFile, title)`

Turn a spec path and story title into a filesystem-safe slug.

*Takes `specFile` (text) and `title` (text); returns text.*

- Calls `specFile .replaceAll("\\", "/") .replace(/^[^/]+\//, "") .replace(/\.md$/i, "")`.
- Calls `title.replace(STORY_HEADING, "")`.
- Helper **`cleanPart(value)`** — Delegates to `value .toLowerCase() .replace(/[^a-z0-9]+/g, "-") .replace(/^-+|-+$/g, "")`.
- Calls `cleanPart(specStem)`.
- Calls `cleanPart(cleanTitle)`.
- Returns [left, right].filter(Boolean).join("--") || "story.

*Source: [stories.ts:76–89](../../../../../packages/vibestack/src/qa/stories.ts#L76-L89)*

### `longestCodeDirPrefix(file, dirs?)`

Find the longest matching non-empty prefix from `dirs` for `file` (or `""` if root-level).

*Takes `file` (text) and optional `dirs` (list of text); returns text.*

Delegates to `codeDirOf(file, dirs && dirs.length > 0 ? dirs : undefined)`.

*Source: [stories.ts:92–94](../../../../../packages/vibestack/src/qa/stories.ts#L92-L94)*

### `stripLeadingCodeDir(file, dirs?)`

*Takes `file` (text) and optional `dirs` (list of text); returns text.*

Calls `file.replaceAll("\\", "/").replace(/^\.\//, "")`, calls `longestCodeDirPrefix(normalized, dirs)` (Find the longest matching non-empty prefix from `dirs` for `file` (or `""` if root-level).), and returns `prefix ? normalized.slice(prefix.length) : normalized`.

*Source: [stories.ts:96–100](../../../../../packages/vibestack/src/qa/stories.ts#L96-L100)*

### `isQaPath(file)`

*Takes `file` (text); returns yes/no flag.*

Delegates to `QA_FILE_PATTERN.test(file)`.

*Source: [stories.ts:102–104](../../../../../packages/vibestack/src/qa/stories.ts#L102-L104)*

### `rustFileHasInlineTests(absPath)`

*Takes `absPath` (text); returns yes/no flag.*

- Tries the following:
  - Reads file `absPath`.
  - Returns whether `scanRustTestFns(text.split(/\r?\n/)).length` exceeds 0.
  On failure:
    - Returns false.

*Source: [stories.ts:106–113](../../../../../packages/vibestack/src/qa/stories.ts#L106-L113)*

### `isRunnableTestPath(file, dirs?, root?)`

*Takes `file` (text), optional `dirs` (list of text), and optional `root` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["isRunnableTestPath"])
    s2["file.replaceAll(\\, /).replace(/^\.\//, )"]
    s1 --> s2
    s3{"/(?:^/\/)(?:tests?\/drivers/generated\/stor…?"}
    s2 --> s3
    s4["Return false"]
    s3 -- "Yes" --> s4
    s5{"DRIVER_FILE_PATTERN.test(normalized)?"}
    s3 --> s5
    s6["Return false"]
    s5 -- "Yes" --> s6
    s7{"SOLIDITY_GENERATED_BASE_PATTERN.test(normal…?"}
    s5 --> s7
    s8["Return false"]
    s7 -- "Yes" --> s8
    s9["stripLeadingCodeDir(normalized, dirs)"]
    s7 --> s9
    s10{"JVM_TEST_FILE_PATTERN.test(local)?"}
    s9 --> s10
    s11["Return root ? !!gradleTarget(root, normaliz…"]
    s10 -- "Yes" --> s11
    s12{"the local is a test file?"}
    s10 --> s12
    s13["Return true"]
    s12 -- "Yes" --> s13
    s14{"RUST_TEST_FILE_PATTERN.test(local)?"}
    s12 --> s14
    s15["Return true"]
    s14 -- "Yes" --> s15
    s16{"PYTHON_TEST_FILE_PATTERN.test(local)?"}
    s14 --> s16
    s17["Return true"]
    s16 -- "Yes" --> s17
    s18{"SOLIDITY_TEST_FILE_PATTERN.test(local)?"}
    s16 --> s18
    s19["Return true"]
    s18 -- "Yes" --> s19
    s20{"SWIFT_TEST_FILE_PATTERN.test(local)?"}
    s18 --> s20
    s21["Return true"]
    s20 -- "Yes" --> s21
    s22{"the local ends with .rs and the root exists…?"}
    s20 --> s22
    s23["Return true"]
    s22 -- "Yes" --> s23
    s24(["Return false"])
    s22 --> s24
```

- Calls `file.replaceAll("\\", "/").replace(/^\.\//, "")`.
- Returns false if `/(?:^|\/)(?:tests?\/drivers|generated\/stories|src\/bin\/driver[^/]*)\//.test(normalized)`.
- Returns false if `DRIVER_FILE_PATTERN.test(normalized)`.
- Returns false if `SOLIDITY_GENERATED_BASE_PATTERN.test(normalized)`.
- Calls `stripLeadingCodeDir(normalized, dirs)`.
- Returns `root ? !!gradleTarget(root, normalized) : /(?:^|\/)src\/test\//.test(normalized)` if `JVM_TEST_FILE_PATTERN.test(local)`.
- Returns true if the local is a test file.
- Returns true if `RUST_TEST_FILE_PATTERN.test(local)`.
- Returns true if `PYTHON_TEST_FILE_PATTERN.test(local)`.
- Returns true if `SOLIDITY_TEST_FILE_PATTERN.test(local)`.
- Returns true if `SWIFT_TEST_FILE_PATTERN.test(local)`.
- Returns true when the local ends with ".rs" and the root exists and `rustFileHasInlineTests(path.join(root, normalized))`, otherwise returns false.

*Source: [stories.ts:115–130](../../../../../packages/vibestack/src/qa/stories.ts#L115-L130)*

### `expandDirGlob(root, pattern)`

*Takes `root` (text) and `pattern` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["expandDirGlob"])
    s2{"!pattern.includes(*)?"}
    s1 --> s2
    s3["Builds path from root / pattern"]
    s2 -- "Yes" --> s3
    s4["Set out"]
    s2 --> s4
    s5["Protected scope + error handlers"]
    s4 --> s5
    s6(["Return out"])
    s5 --> s6
```

- When `!pattern.includes("*")`:
  - Builds a temporary path alongside the destination.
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

*Takes `root` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["parseGradleModules"])
    s2["Set modules"]
    s1 --> s2
    s3["For each name in [settings.gradle.kts, settin…"]
    s2 --> s3
    s4(["Return modules"])
    s3 --> s4
```

- Sets the modules to an empty list.
- Walks through each name in `["settings.gradle.kts", "settings.gradle"]`:
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(file)`:
    - Tries the following:
      - Reads file `file`.
      - Walks through each call match in `text.matchAll(/^\s*include\s*(?:\(([^)]*)\)|([^\r\n]+))/gm)`:
        - Calls `(callMatch[1] ?? callMatch[2] ?? "").replace(/\/\/[^\n]*/g, "")`.
        - Walks through each string match in `argList.matchAll(/["']([^"']+)["']/g)`:
          - Calls `strMatch[1]!.trim().replace(/^:+/, "").replaceAll(":", "/")`.
          - If `raw.split("/").every((part) => /^[\w-][\w.-]*$/.test(part))`, appends the raw to the modules.
      On failure: handles it with ``.
- Returns the modules.

*Source: [stories.ts:150–167](../../../../../packages/vibestack/src/qa/stories.ts#L150-L167)*

### `gradlePluginIds(root, catalog)`

*Takes `root` (text) and `catalog` (text); returns map from text to text.*

```mermaid
flowchart TD
    s1(["gradlePluginIds"])
    s2["Set IDs"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4(["Return ids"])
    s3 --> s4
```

- Sets the IDs to `new Map<string, string>()`.
- Tries the following:
  - Calls `fs.realpathSync(catalog)`.
  - Computes relative path from `fs.realpathSync(root)` to `file`.
  - Returns the IDs if the direction starts with ".." or the direction is absolute.
  - Calls `parseToml(fs.readFileSync(file, "utf8"))`.
  - Returns the IDs if the plugins is not a record.
  - Walks through each entry (`alias` and `value`) in `Object.entries(plugins)`:
    - Sets the ID to `value.split(":")[0]` when the value is a string, otherwise `isRecord(value) ? value.id : unde…`.
    - If the ID is a string and the ID exists, saves `"libs.plugins." + alias.replace(/[_.-]/g, ".")` in the IDs.
  On failure:
    - Returns the IDs.
- Returns the IDs.

*Source: [stories.ts:169–183](../../../../../packages/vibestack/src/qa/stories.ts#L169-L183)*

### `gradleTarget(root, file)`

*Takes `root` (text) and `file` (text); returns optional `{ dir: any; moduleDir: any; task: string; catalog: any; unresolvedAlias: boolean; reportDir: any; }`.*

```mermaid
flowchart TD
    s1(["gradleTarget"])
    s2["/^(?:(.*)\/)?src\/test\/(?:java/kotlin)\/.*Te…"]
    s1 --> s2
    s3{"the match is missing?"}
    s2 --> s3
    s4["Return void"]
    s3 -- "Yes" --> s4
    s5["Resolves path from root / match[1] ??"]
    s3 --> s5
    s6{"path.relative(root, moduleDir).startsWith(.…?"}
    s5 --> s6
    s7["Return void"]
    s6 -- "Yes" --> s7
    s8["Set has(dir, name)"]
    s6 --> s8
    s9["Finds the matching item in [build.gradle.kts,…"]
    s8 --> s9
    s10{"the build is missing?"}
    s9 --> s10
    s11["Return void"]
    s10 -- "Yes" --> s11
    s12["For let dir = moduleDir; ; dir = path.dirname…"]
    s10 --> s12
```

- Calls `/^(?:(.*)\/)?src\/test\/(?:java|kotlin)\/.*Tests?\.(?:java|kt)$/.exec(file)`.
- Returns if the match is missing.
- Resolves path from `root` / `match[1] ?? ""`.
- Returns if `path.relative(root, moduleDir).startsWith("..")`.
- Helper **`has(dir, name)`** — Checks whether `path.join(dir, name)` exists.
- Finds the entry in `["build.gradle.kts", "build.gradle"]` where `has(moduleDir, name)`.
- Returns if the build is missing.
- For let dir = moduleDir; ; dir = path.dirname(dir):
  - Joins `path.relative(dir, moduleDir).split(path.sep)` with "/".
  - Sets the settings to whether `has(dir, "settings.gradle")` or `has(dir, "settings.gradle.kts")`.
  - When the settings exists or the module is missing and the directory is the root or `has(dir, "gradlew")` or `has(dir, "gradlew.bat")`:
    - Returns if the module exists and `!parseGradleModules(dir).includes(module)`.
    - Reads file `path.join(moduleDir, build)`.
    - Calls `jvmSource(script)`.
    - Helper **`applied(index)`** — Returns whether the entry for the index in code is not " " and `!/^[^\n;}]*\bapply\b\s*\(?\s*false\b/.test(code.slice(index))`.
    - Checks whether any item in `[...script.matchAll(/\b(?:id\s*\(?|apply\s*\(?\s*plugin\s*[:=])\s*["']com\.android\.(?:application|library)["']/g)]` `({ index }) => applied(index)`.
    - Builds a temporary path alongside the destination.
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
    - Returns an object containing `dir`, `task`, and `unresolvedAlias`.
  - Returns if the directory is the root or the directory is `path.dirname(dir)`.

*Source: [stories.ts:185–219](../../../../../packages/vibestack/src/qa/stories.ts#L185-L219)*

### `discoverCodeDirs(root)`

Collect root + spec-owner directories + workspace & polyglot project dirs inside `root` without their own spec tree.

*Takes `root` (text); returns list of text.*

- Calls `fs.realpathSync(path.resolve(root))`.
- Calls `loadConfig(resolvedRoot)`.
- Sets the spec directory to the config's spec directory.
- Sets the dirs to `new Set<string>(codeDirs(resolvedRoot))`.
- Helper **`tryAdd(dirPath)`:**
  - Sets the abs to the directory path when the directory path is absolute, otherwise `path.join(resolvedRoot, dirPath)`.
  - Returns if `!fs.statSync(abs, { throwIfNoEntry: false })?.isDirectory()`.
  - Sets the real to nothing (`undefined`).
  - Tries to updates the real to `fs.realpathSync(abs)`; if that fails, returns.
  - Joins `path.relative(resolvedRoot, real).split(path.sep)` with "/".
  - Returns if the direction is missing or the direction is "." or the direction is ".." or the direction starts with "../" or the direction is absolute.
  - Returns if `fs.existsSync(path.join(real, specDir))`.
  - Adds ``${rel}/`` to the dirs.
- Walks through each owner directory in `Object.values(config.spec.owners)`:
  - Calls `tryAdd(ownerDir)`.
- Tries the following:
  - Walks through each item in `workspacePackages(resolvedRoot)`:
    - Calls `tryAdd(directory)`.
  On failure: handles it with ``.
- Walks through each direction in `readPnpmWorkspaceDirs(resolvedRoot) ?? []`:
  - Builds a temporary path alongside the destination.
  - If `fs.existsSync(path.join(abs, "package.json"))`, calls `tryAdd(abs)`.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(cargoToml)`:
  - Tries the following:
    - Reads file `cargoToml`.
    - Walks through each pat in `parseTomlMembers(text, /^\[workspace\]$/i, "members")`:
      - Walks through each member in `expandDirGlob(resolvedRoot, pat)`:
        - Calls `tryAdd(member)`.
    On failure: handles it with ``.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(pyprojectToml)`:
  - Tries the following:
    - Reads file `pyprojectToml`.
    - Walks through each pat in `[ ...parseTomlMembers(text, /^\[tool\.uv\.workspace\]$/i, "…`:
      - Walks through each member in `expandDirGlob(resolvedRoot, pat)`:
        - Calls `tryAdd(member)`.
    On failure: handles it with ``.
- Tries the following:
  - Walks through each entry in `fs.readdirSync(resolvedRoot, { withFileTypes: true })`:
    - When `entry.isDirectory()` or `UNREAD.test(entry.name)` or the skip discovery root dirs (`SKIP_DISCOVERY_ROOT_DIRS`) already contains its name or its name is the spec directory:
      - Builds a temporary path alongside the destination.
      - If `POLYGLOT_PROJECT_MANIFESTS.some((m) => fs.existsSync(path.join(childAbs, m)))`, calls `tryAdd(childAbs)`.
  On failure: handles it with ``.
- Walks through each directory in `new Set(["", ...dirs])`:
  - Builds a temporary path alongside the destination.
  - Walks through each mod in `parseGradleModules(project)`:
    - Calls `tryAdd(path.join(project, mod))`.
- Sorts `[...dirs]`.

*Source: [stories.ts:222–298](../../../../../packages/vibestack/src/qa/stories.ts#L222-L298)*

### `transitiveImportedSpecs(spec, byName)`

*Takes `spec` (`Spec`) and `byName` (map from text to `Spec`); returns list of text.*

- Sets the seen to `new Set<string>()`.
- Sets the out to an empty list.
- Helper **`visit(current)`:**
  - Walks through each dep name in `[...current.imports, ...current.kinds.map((k) => k.module)]`:
    - Looks up the dep name in the by name.
    - When the dep exists or the seen already contains the dep's file:
      - Adds the dep's file to the seen.
      - Appends the dep's file to the out.
      - Calls `visit(dep)`.
- Calls `visit(spec)`.
- Sorts `out`.

*Source: [stories.ts:300–314](../../../../../packages/vibestack/src/qa/stories.ts#L300-L314)*

### `indexCitations(rows)`

*Takes `rows` (list of `Citation`); returns map from text to set of text.*

- Sets the by target to `new Map<string, Set<string>>()`.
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

*Takes `root` (text) and `specs` (list of `Spec`); returns list of `QaStorySpecBase`.*

```mermaid
flowchart TD
    s1(["extractStoriesFromSpecs"])
    s2["fs.realpathSync(path.resolve(root))"]
    s1 --> s2
    s3{"the specs' length is missing?"}
    s2 --> s3
    s4["Return []"]
    s3 -- "Yes" --> s4
    s5["Sorts [...specs]"]
    s3 --> s5
    s6["Set by name"]
    s5 --> s6
    s7["citationTargets(specs)"]
    s6 --> s7
    s8["Set emitted slugs"]
    s7 --> s8
    s9["Set stories"]
    s8 --> s9
    s10["For each spec in orderedSpecs"]
    s9 --> s10
    s11["Sorts stories"]
    s10 --> s11
```

- Calls `fs.realpathSync(path.resolve(root))`.
- Returns an empty list if the specs' length is missing.
- Sorts `[...specs]`.
- Sets the by name to `new Map(orderedSpecs.map((spec) => [spec.name, spec]))`.
- Calls `citationTargets(specs)`.
- Sets the emitted slugs to `new Set<string>()`.
- Sets the stories to an empty list.
- Walks through each spec in the ordered specs:
  - When `!(isStd(spec.file) || isKind(spec))`:
    - Calls `owner(resolvedRoot, spec.file)`.
    - Calls `transitiveImportedSpecs(spec, byName)`.
    - Walks through each story in its stories:
      - When `STORY_HEADING.test(story.title)`:
        - Filters the spec's rules to items whose story matches its title.
        - Calls `slugifyStory(spec.file, story.title)` (Turn a spec path and story title into a filesystem-safe slug.).
        - Sets the slug to the base slug.
        - When the emitted slugs already contains the slug:
          - Sets the suffix to 2.
          - While the emitted slugs already contains ``${baseSlug}-${suffix}``:
            - Updates `suffix += 1`.
          - Updates the slug to ``${baseSlug}-${suffix}``.
        - Adds the slug to the emitted slugs.
        - Appends an object containing `id` and `slug` to the stories.
- Sorts `stories`.

*Source: [stories.ts:344–389](../../../../../packages/vibestack/src/qa/stories.ts#L344-L389)*

### `conformanceFiles(root, stories)`

*Takes `root` (optional text) and `stories` (list of `QaStorySpecBase`); returns `{ byModule: Map<string, { driverFiles: string[]; traceFiles: string[]; }>; drivers: Set<string>; }`.*

```mermaid
flowchart TD
    s1(["conformanceFiles"])
    s2["Set by module"]
    s1 --> s2
    s3["Set drivers"]
    s2 --> s3
    s4{"the root exists?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6(["Return { byModule, drivers }"])
    s4 --> s6
```

- Sets the by module to `new Map<string, { driverFiles: string[]; traceFiles: string[] }>()`.
- Sets the drivers to `new Set<string>()`.
- When the root exists:
  - Walks through each item in the stories:
    - When `!(byModule.has(specName))`:
      - Sets the directory to owner + "/ when the owner exists, otherwise "".
      - Builds a temporary path alongside the destination.
      - Calls `ownerConfigFor(root, dir)`.
      - Sets the command to `cfg.drivers[specName]`.
      - Sets the driver files to `command ? [...configuredPolyglotDrivers(base, { ...cfg, drivers: { [specName]: comm…`.
      - Sets the local to "test/drivers/" + specName + ".ts".
      - If `fs.statSync(path.join(base, local), { throwIfNoEntry: false })?.isFile()`, appends `dir + local` to the driver files.
      - Walks through each file in the driver files:
        - Adds the file to the drivers.
      - Builds a temporary path alongside the destination.
      - Sets the trace files to `fs.existsSync(traces) ? fs.readdirSync(traces) .filter((file) => file.startsWith(sp…`.
      - Saves the spec name in the by module.
- Returns `byModule` and `drivers`.

*Source: [stories.ts:391–413](../../../../../packages/vibestack/src/qa/stories.ts#L391-L413)*

### `classifyCitations(rows, dirs?, root?, drivers?)`

*Takes `rows` (list of `Citation`), optional `dirs` (list of text), optional `root` (text), and optional `drivers` (set of text); returns `{ source: Citation[]; cases: Citation[]; active: Citation[]; flows: Citation[]; support: Citation[]; }`.*

```mermaid
flowchart TD
    s1(["classifyCitations"])
    s2["Set spec directory"]
    s1 --> s2
    s3["Set matches"]
    s2 --> s3
    s4["Set inline"]
    s3 --> s4
    s5["Set test"]
    s4 --> s5
    s6["Set active"]
    s5 --> s6
    s7["Set source"]
    s6 --> s7
    s8["Set cases"]
    s7 --> s8
    s9["Set support"]
    s8 --> s9
    s10["Set flows"]
    s9 --> s10
    s11["For each row in rows"]
    s10 --> s11
    s12(["Return { source, cases, active, flows, sup…"])
    s11 --> s12
```

- Sets the spec directory to `loadConfig(root).spec.dir` when the root exists, otherwise "spec".
- Sets the matches to `new Map<string, (row: Citation, line: number) => boolean>()`.
- Sets the inline to `new Map<string, ReadonlySet<number>>()`.
- Sets the test to `new Map<string, boolean>()`.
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
  - When the root exists and the file ends with ".rs" and the local is not a test file and the file is not a support file:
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
    - Builds a temporary path alongside the destination.
    - When `/\.(rs|py|kt|java)$/.test(file)`:
      - Calls `polyglotTestCitationLines(absolute, local, specDir)`.
      - Updates the matches test to `(_, line) => evidence.has(line)`.
    - Otherwise:
      - Helper **`key(c)`** — Returns `c.at.slice(c.at.lastIndexOf(":")) + "\0" + citationKey(c)`.
      - Sets the evidence to `new Set(typeScriptTestCitations(absolute, local, specDir).map(key))`.
      - Updates the matches test to `(row) => evidence.has(key(row))`.
    - Saves the file in the matches.
  - If `matchesTest(row, line)`, appends the row to the active.
- Returns `source`, `cases`, `active`, `flows`, and `support`.

*Source: [stories.ts:415–469](../../../../../packages/vibestack/src/qa/stories.ts#L415-L469)*

### `attachCitationsToStories(baseStories, rows, dirs?, root?, markup?)`

Join spec-only story metadata with scanned citations into full `QaStory` records.

*Takes `baseStories` (list of `QaStorySpecBase`), `rows` (list of `Citation`), optional `dirs` (list of text), optional `root` (text), and optional `markup` (`StoryMarkup`); returns list of `QaStory`.*

```mermaid
flowchart TD
    s1(["attachCitationsToStories"])
    s2["conformanceFiles(root, baseStories)"]
    s1 --> s2
    s3["classifyCitations(rows, dirs, root, drivers)"]
    s2 --> s3
    s4["Maps each item of [source, cases, active, flo…"]
    s3 --> s4
    s5["Set aliases"]
    s4 --> s5
    s6{"rows.some((row) = row.literalHeading)?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8["Set links"]
    s6 --> s8
    s9["For each mark in markup.bindings"]
    s8 --> s9
    s10["Maps each item of baseStories ((story) = { co…"]
    s9 --> s10
```

- Calls `conformanceFiles(root, baseStories)`.
- Calls `classifyCitations(rows, dirs, root, drivers)`.
- Transforms each item of `[source, cases, active, flows, support]`.
- Sets the aliases to `new Map<string, Set<string>>()`.
- When `rows.some((row) => row.literalHeading)`:
  - Sets the targets to `new Set(baseStories.flatMap((story) => story.citationHeadings.map((name) => story.s…`.
  - Walks through each row in the rows:
    - When `row.literalHeading` or `targets.has(citationKey(row))`:
      - Sets the key to `row.spec + "\0" + row.heading`.
      - Sets the spellings to `aliases.get(key)` (falling back to `new Set<string>()`).
      - Adds its literal heading to the spellings.
      - Saves the key in the aliases.
- Sets the links to `new Map<string, StoryBinding[]>()`.
- Walks through each mark in the markup's bindings:
  - Sets the list to `links.get(mark.id)` (falling back to an empty list).
  - Appends the mark to the list.
  - Saves its ID in the links.
- Transforms each item of the base stories.

*Source: [stories.ts:472–521](../../../../../packages/vibestack/src/qa/stories.ts#L472-L521)*

### `isSupportFile(file)`

*Takes `file` (text); returns yes/no flag.*

Delegates to `/(?:^|\/)(?:src\/bin\/driver[^/]*|tests?|androidTest|__tests__|emulators|fixtures|proto…`.

*Source: [stories.ts:523–525](../../../../../packages/vibestack/src/qa/stories.ts#L523-L525)*

### `storyLinkProblems(root, stories, markup, auditAll?, invalid?)`

*Takes `root` (text), `stories` (list of `QaStory`), `markup` (`StoryMarkup`), optional `auditAll` (yes/no flag), and optional `invalid` (set of text); returns list of text.*

- Sets the problems to `[...markup.errors]`.
- Helper **`report(id, message)`** — Adds the ID to the invalid, then appends the message to the problems.
- Sets the by ID to `new Map(stories.map((story) => [story.id, story]))`.
- Walks through each item in the markup's bindings:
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
      - Sets the prototype to `new Set<string>()`.
      - Sets the UI to `new Set<string>()`.
      - Walks through each mark in its bindings:
        - If `mark.quint`, calls `(isPrototype(mark.file) ? prototype : ui).add(mark.quint)`.
      - Sets the needs UI to whether `cfg.explore?.page` or `markup.hiddenUi?.has(story.id)` or `story.srcFiles.some((file) =…`.
      - Walks through each item in its bindings:
        - Sets the location to `file + ":" + line`.
        - When the file is a prototype:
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

*Takes `root` (text) and optional `options` (`DiscoverStoriesOptions`); returns list of `QaStory`.*

- Calls `fs.realpathSync(path.resolve(root))`.
- Sets the specs to the options' specs (falling back to `(specFiles(resolvedRoot).length ? readSpecs(resolvedRoot) : [])`).
- Returns an empty list if the specs' length is missing.
- Calls `extractStoriesFromSpecs(resolvedRoot, specs)` (Extract deterministic spec-only story records from parsed specs (sorted by `spec.file` before slug disambiguation).).
- Calls `discoverCodeDirs(resolvedRoot)` (Collect root + spec-owner directories + workspace & polyglot project dirs inside `root` without their own spec tree.).
- Sets the rows to the options' citations (falling back to `citations(resolvedRoot, dirs)`).
- Delegates to `attachCitationsToStories(baseStories, rows, dirs, resolvedRoot, options.markup)` (Join spec-only story metadata with scanned citations into full `QaStory` records.).

*Source: [stories.ts:579–587](../../../../../packages/vibestack/src/qa/stories.ts#L579-L587)*

### `findStories(stories, query)`

Match stories by exact `id`, `slug`, `title`, or case-insensitive substring query.

*Takes `stories` (list of `QaStory`) and `query` (text); returns list of `QaStory`.*

```mermaid
flowchart TD
    s1(["findStories"])
    s2["Trims whitespace from query"]
    s1 --> s2
    s3{"the needle is missing?"}
    s2 --> s3
    s4["Return [...stories]"]
    s3 -- "Yes" --> s4
    s5["Filters stories ((story) = story.id === needl…"]
    s3 --> s5
    s6{"exactId.length?"}
    s5 --> s6
    s7["Return exactId"]
    s6 -- "Yes" --> s7
    s8["Filters stories ((story) = story.slug === nee…"]
    s6 --> s8
    s9{"exactSlug.length?"}
    s8 --> s9
    s10["Return exactSlug"]
    s9 -- "Yes" --> s10
    s11["Filters stories ((story) = story.title.toLowe…"]
    s9 --> s11
    s12{"exactTitle.length?"}
    s11 --> s12
    s13["Return exactTitle"]
    s12 -- "Yes" --> s13
    s14["needle.toLowerCase()"]
    s12 --> s14
    s15["Filters stories ((story) = story.id.toLowerCa…"]
    s14 --> s15
```

- Trims whitespace from `query`.
- Returns `[...stories]` if the needle is missing.
- Filters the stories to items whose ID matches the needle.
- Returns the exact ID if `exactId.length`.
- Filters the stories to items whose slug matches the needle.
- Returns the exact slug if `exactSlug.length`.
- Filters the stories to items where `story.title.toLowerCase()` is `needle.toLowerCase…`.
- Returns the exact title if `exactTitle.length`.
- Calls `needle.toLowerCase()`.
- Filters the stories to items where `story.id.toLowerCase().includes(lower)` or `story.…`.

*Source: [stories.ts:590–609](../../../../../packages/vibestack/src/qa/stories.ts#L590-L609)*
