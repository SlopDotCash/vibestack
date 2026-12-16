# Module Specification: `stories.ts`

- **Source:** `packages/vibestack/src/qa/stories.ts` (TypeScript, rev `747ecd11d451`)
- **Coverage:** 38 explained · 0 partial · 0 opaque (38 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `StoryCoverage` | "covered" \| "uncovered" | `stories.ts:L13` |
| export interface | `QaStory` | `id: string`, `slug: string`, `spec: string`, `specName: string`, `owner?: string`, `title: string`, `line: number`, `prose: string`, `rules: Rule[]`, `importedSpecs: string[]`, `srcFiles: string[]`, `testFiles: string[]`, `qaFiles: string[]`, `citationHeadings: string[]`, `bindings: StoryBinding[]`, `prototypeFiles: string[]`, `uiFiles: string[]`, `journeyFiles: string[]`, `supportFiles: string[]`, `driverFiles: string[]`, `traceFiles: string[]`, `coverage: StoryCoverage` — *Intent: Canonical QA story record derived directly from `spec/**\/*.md` `## Story:` headings.* | `stories.ts:L16-L52` |
| export interface | `DiscoverStoriesOptions` | `specs?: readonly Spec[]`, `citations?: readonly Citation[]`, `markup?: StoryMarkup` | `stories.ts:L332-L338` |
| export type | `QaStorySpecBase` | Omit<QaStory, "srcFiles" \| "testFiles" \| "qaFiles" \| "coverage" \| "bindings" \| "prototypeFiles" \| "uiFiles" \| "journeyF… — *Intent: Spec-only story metadata (before joining with citing `src/`, `test/`, and `qa/` files).* | `stories.ts:L341` |

## Behaviors

### `slugifyStory` (exported function)

- **Author intent (jsdoc):** Turn a spec path and story title into a filesystem-safe slug.
- **Inputs:** `specFile: string`, `title: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `specStem`: Calls `specFile .replaceAll("\\", "/") .replace(/^[^/]+\//, "") .replace(/\.md$/i, "")`.
2. Stores as `cleanTitle`: Calls `title.replace(STORY_HEADING, "")`.
3. Sets `cleanPart` to `(value: string) => value .toLowerCase() .replace(/[^a-z0-9]+/g, "-") .replace(/^-+|…`.
4. Stores as `left`: Calls `cleanPart(specStem)`.
5. Stores as `right`: Calls `cleanPart(cleanTitle)`.
6. Returns `[left, right].filter(Boolean).join("--") || "story"`.

<details>
<summary>Details & Provenance (`stories.ts:L76-L89`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/stories.ts:76-89` (offsets `3354..3858`, hash `ff9416830fee`)

</details>

### `longestCodeDirPrefix` (exported function)

- **Author intent (jsdoc):** Find the longest matching non-empty prefix from `dirs` for `file` (or `""` if root-level).
- **Inputs:** `file: string`, `dirs?: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `codeDirOf(file, dirs && dirs.length > 0 ? dirs : undefined)`.

<details>
<summary>Details & Provenance (`stories.ts:L92-L94`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/stories.ts:92-94` (offsets `3958..4116`, hash `f910c51fc629`)

</details>

### `stripLeadingCodeDir` (exported function)

- **Inputs:** `file: string`, `dirs?: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `normalized`: Calls `file.replaceAll("\\", "/").replace(/^\.\//, "")`.
2. Stores as `prefix`: Calls `longestCodeDirPrefix(normalized, dirs)`. *(callee intent: Find the longest matching non-empty prefix from `dirs` for `file` (or `""` if root-level).)*
3. Returns `prefix ? normalized.slice(prefix.length) : normalized`.

<details>
<summary>Details & Provenance (`stories.ts:L96-L100`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/qa/stories.ts:96-100` (offsets `4118..4396`, hash `aafa60de9518`)

</details>

### `isQaPath` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `QA_FILE_PATTERN.test(file)`.

<details>
<summary>Details & Provenance (`stories.ts:L102-L104`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/stories.ts:102-104` (offsets `4398..4479`, hash `70942c35f235`)

</details>

### `rustFileHasInlineTests` (function)

- **Inputs:** `absPath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `text`: Calls `fs.readFileSync(absPath, "utf8")`.
   2. Returns `scanRustTestFns(text.split(/\r?\n/)).length > 0`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`stories.ts:L106-L113`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/stories.ts:106-113` (offsets `4481..4695`, hash `c3e133e8a5b3`)

</details>

### `isRunnableTestPath` (exported function)

- **Inputs:** `file: string`, `dirs?: readonly string[]`, `root?: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `normalized`: Calls `file.replaceAll("\\", "/").replace(/^\.\//, "")`.
2. **If** `/(?:^|\/)(?:tests?\/drivers|generated\/stories|src\/bin\/driver[^/]*)\//.test(n…`:
   1. Returns `false`.
3. **If** `DRIVER_FILE_PATTERN.test(normalized)`:
   1. Returns `false`.
4. **If** `SOLIDITY_GENERATED_BASE_PATTERN.test(normalized)`:
   1. Returns `false`.
5. Stores as `local`: Calls `stripLeadingCodeDir(normalized, dirs)`.
6. **If** `JVM_TEST_FILE_PATTERN.test(local)`:
   1. Returns `root ? !!gradleTarget(root, normalized) : /(?:^|\/)src\/test\//.test(normalized)`.
7. **If** `isTestFile(local)`:
   1. Returns `true`.
8. **If** `RUST_TEST_FILE_PATTERN.test(local)`:
   1. Returns `true`.
9. **If** `PYTHON_TEST_FILE_PATTERN.test(local)`:
   1. Returns `true`.
10. **If** `SOLIDITY_TEST_FILE_PATTERN.test(local)`:
   1. Returns `true`.
11. **If** `SWIFT_TEST_FILE_PATTERN.test(local)`:
   1. Returns `true`.
12. **If** `local.endsWith(".rs") && root && rustFileHasInlineTests(path.join(root, normali…`:
   1. Returns `true`.
13. Returns `false`.

<details>
<summary>Details & Provenance (`stories.ts:L115-L130`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/stories.ts:115-130` (offsets `4697..5680`, hash `fc3d29add505`)

</details>

### `expandDirGlob` (function)

- **Inputs:** `root: string`, `pattern: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `!pattern.includes("*")`:
   1. Stores as `abs`: Calls `path.join(root, pattern)`.
   2. Returns `fs.statSync(abs, { throwIfNoEntry: false })?.isDirectory() ? [pattern] : []`.
2. Sets `out` to `[]`.
3. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const found of fs.globSync(pattern, { cwd: root })`:
      1. Stores as `norm`: Calls `found.replaceAll("\\", "/").replace(/\/+$/, "")`.
      2. **If** `!norm || norm.startsWith("..")`:
         1. **[Opaque expression]** `continue;` (`stories.ts:L143`).
      3. **If** `fs.statSync(path.join(root, norm), { throwIfNoEntry: false })?.isDirectory()`:
         1. Calls `out.push(norm)`.
   **On failure** (`any exception`): handles via `undefined`.
4. Returns `out`.

<details>
<summary>Details & Provenance (`stories.ts:L134-L148`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/qa/stories.ts:134-148` (offsets `5730..6346`, hash `f69e4c1a1528`)

</details>

### `parseGradleModules` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `modules` to `[]`.
2. **Loops (for-of)** over `const name of ["settings.gradle.kts", "settings.gradle"]`:
   1. Stores as `file`: Calls `path.join(root, name)`.
   2. **If** `!fs.existsSync(file)`:
      1. **[Opaque expression]** `continue;` (`stories.ts:L154`).
   3. **Runs protected scope** with failure handling:
      1. Stores as `text`: Calls `fs.readFileSync(file, "utf8")`.
      2. **Loops (for-of)** over `const callMatch of text.matchAll(/^\s*include\s*(?:\(([^)]*)\)|([^\r…`:
         1. Stores as `argList`: Calls `(callMatch[1] ?? callMatch[2] ?? "").replace(/\/\/[^\n]*/g, "")`.
         2. **Loops (for-of)** over `const strMatch of argList.matchAll(/["']([^"']+)["']/g)`:
            1. Stores as `raw`: Calls `strMatch[1]!.trim().replace(/^:+/, "").replaceAll(":", "/")`.
            2. **If** `raw.split("/").every((part) => /^[\w-][\w.-]*$/.test(part))`:
               1. Calls `modules.push(raw)`.
      **On failure** (`any exception`): handles via `undefined`.
3. Returns `modules`.

<details>
<summary>Details & Provenance (`stories.ts:L150-L167`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/qa/stories.ts:150-167` (offsets `6348..7142`, hash `4a7ad7e4c4b5`)

</details>

### `gradlePluginIds` (function)

- **Inputs:** `root: string`, `catalog: string`
- **Contract (declared/inferred):** Returns `Map<string, string>`

**Execution sequence:**
1. Sets `ids` to `new Map<string, string>()`.
2. **Runs protected scope** with failure handling:
   1. Stores as `file`: Calls `fs.realpathSync(catalog)`.
   2. Stores as `rel`: Calls `path.relative(fs.realpathSync(root), file)`.
   3. **If** `rel.startsWith("..") || path.isAbsolute(rel)`:
      1. Returns `ids`.
   4. Stores as `{ plugins }`: Calls `parseToml(fs.readFileSync(file, "utf8"))`.
   5. **If** `!isRecord(plugins)`:
      1. Returns `ids`.
   6. **Loops (for-of)** over `const [alias, value] of Object.entries(plugins)`:
      1. Sets `id` to `typeof value === "string" ? value.split(":")[0] : isRecord(value) ? value.id : unde…`.
      2. **If** `typeof id === "string" && id`:
         1. Mutates state: Stores `"libs.plugins." + alias.replace(/[_.-]/g, ".")` → `id` in `ids`.
   **On failure** (`any exception`):
      1. Returns `ids`.
3. Returns `ids`.

<details>
<summary>Details & Provenance (`stories.ts:L169-L183`, status: explained)</summary>

- Raw return type: `Map<string, string>`
- Source span: `packages/vibestack/src/qa/stories.ts:169-183` (offsets `7144..7841`, hash `d584e74fd909`)

</details>

### `gradleTarget` (exported function)

- **Inputs:** `root: string`, `file: string`
- **Contract (declared/inferred):** Returns `{ dir: any; moduleDir: any; task: string; catalog: any; unresolvedAlias: boolean; reportDir: any; } | undefined`

**Execution sequence:**
1. Stores as `match`: Calls `/^(?:(.*)\/)?src\/test\/(?:java|kotlin)\/.*Tests?\.(?:java|kt)$/.exec(file)`.
2. **If** `!match`:
   1. Returns `void`.
3. Stores as `moduleDir`: Calls `path.resolve(root, match[1] ?? "")`.
4. **If** `path.relative(root, moduleDir).startsWith("..")`:
   1. Returns `void`.
5. Sets `has` to `(dir: string, name: string) => fs.existsSync(path.join(dir, name))`.
6. Stores as `build`: Calls `["build.gradle.kts", "build.gradle"].find((name) => has(moduleDir, name))`.
7. **If** `!build`:
   1. Returns `void`.
8. **Loops (for)** over `let dir = moduleDir; ; dir = path.dirname(dir)`:
   1. Stores as `module`: Calls `path.relative(dir, moduleDir).split(path.sep).join("/")`.
   2. Sets `settings` to `has(dir, "settings.gradle") || has(dir, "settings.gradle.kts")`.
   3. **If** `settings || (!module && (dir === root || has(dir, "gradlew") || has(dir, "gradl…`:
      1. **If** `module && !parseGradleModules(dir).includes(module)`:
         1. Returns `void`.
      2. Stores as `script`: Calls `fs.readFileSync(path.join(moduleDir, build), "utf8")`.
      3. Stores as `{ code }`: Calls `jvmSource(script)`.
      4. Sets `applied` to `(index: number) => code[index] !== " " && !/^[^\n;}]*\bapply\b\s*\(?\s*false\b/.tes…`.
      5. Stores as `android`: Calls `[...script.matchAll(/\b(?:id\s*\(?|apply\s*\(?\s*plugin\s*[:=])\s*["']com\.android\.(?:…`.
      6. Stores as `catalog`: Calls `path.join(dir, "gradle", "libs.versions.toml")`.
      7. Sets `ids` to `undefined`.
      8. Sets `unresolvedAlias` to `false`.
      9. **Loops (for-of)** over `const alias of code.matchAll(/\balias(?:\s*\(([^)]*)\)|[ \t]+([\…`:
         1. **If** `!applied(alias.index)`:
            1. **[Opaque expression]** `continue;` (`stories.ts:L207`).
         2. Mutates state: ids ??= gradlePluginIds(root, catalog).
         3. Stores as `id`: Calls `ids.get((alias[1] ?? alias[2]!).trim())`.
         4. **If** `!id`:
            1. Mutates state: unresolvedAlias = true.
         5. **If** `id === "com.android.application" || id === "com.android.library"`:
            1. Mutates state: android = true.
      10. Sets `name` to `android ? "testDebugUnitTest" : "test"`.
      11. Sets `task` to `(module ? ":" + module.replaceAll("/", ":") : "") + ":" + name`.
      12. Returns `{ dir, moduleDir, task, catalog, unresolvedAlias, reportDir: path.join(moduleDir, "build"…`.
   4. **If** `dir === root || dir === path.dirname(dir)`:
      1. Returns `void`.

<details>
<summary>Details & Provenance (`stories.ts:L185-L219`, status: explained)</summary>

- Raw return type: `{ dir: any; moduleDir: any; task: string; catalog: any; unresolvedAlias: boolean; reportDir: any; } | undefined`
- Source span: `packages/vibestack/src/qa/stories.ts:185-219` (offsets `7843..10024`, hash `7ea159331a36`)

</details>

### `discoverCodeDirs` (exported function)

- **Author intent (jsdoc):** Collect root + spec-owner directories + workspace & polyglot project dirs inside `root` without their own spec tree.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `fs.realpathSync(path.resolve(root))`.
2. Stores as `config`: Calls `loadConfig(resolvedRoot)`.
3. Sets `specDir` to `config.spec.dir`.
4. Sets `dirs` to `new Set<string>(codeDirs(resolvedRoot))`.
5. Sets `tryAdd` to `(dirPath: string) => { const abs = path.isAbsolute(dirPath) ? dirPath : path.join(r…`.
6. **Loops (for-of)** over `const ownerDir of Object.values(config.spec.owners)`:
   1. Calls `tryAdd(ownerDir)`.
7. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const { directory } of workspacePackages(resolvedRoot)`:
      1. Calls `tryAdd(directory)`.
   **On failure** (`any exception`): handles via `undefined`.
8. **Loops (for-of)** over `const rel of readPnpmWorkspaceDirs(resolvedRoot) ?? []`:
   1. Stores as `abs`: Calls `path.join(resolvedRoot, rel)`.
   2. **If** `fs.existsSync(path.join(abs, "package.json"))`:
      1. Calls `tryAdd(abs)`.
9. Stores as `cargoToml`: Calls `path.join(resolvedRoot, "Cargo.toml")`.
10. **If** `fs.existsSync(cargoToml)`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `text`: Calls `fs.readFileSync(cargoToml, "utf8")`.
      2. **Loops (for-of)** over `const pat of parseTomlMembers(text, /^\[workspace\]$/i, "membe…`:
         1. **Loops (for-of)** over `const member of expandDirGlob(resolvedRoot, pat)`:
            1. Calls `tryAdd(member)`.
      **On failure** (`any exception`): handles via `undefined`.
11. Stores as `pyprojectToml`: Calls `path.join(resolvedRoot, "pyproject.toml")`.
12. **If** `fs.existsSync(pyprojectToml)`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `text`: Calls `fs.readFileSync(pyprojectToml, "utf8")`.
      2. **Loops (for-of)** over `const pat of [ ...parseTomlMembers(text, /^\[tool\.uv\.workspa…`:
         1. **Loops (for-of)** over `const member of expandDirGlob(resolvedRoot, pat)`:
            1. Calls `tryAdd(member)`.
      **On failure** (`any exception`): handles via `undefined`.
13. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const entry of fs.readdirSync(resolvedRoot, { withFileTypes: tru…`:
      1. **If** `!entry.isDirectory() || UNREAD.test(entry.name) || SKIP_DISCOVERY_ROOT_DIRS.has…`:
         1. **[Opaque expression]** `continue;` (`stories.ts:L284`).
      2. Stores as `childAbs`: Calls `path.join(resolvedRoot, entry.name)`.
      3. **If** `POLYGLOT_PROJECT_MANIFESTS.some((m) => fs.existsSync(path.join(childAbs, m)))`:
         1. Calls `tryAdd(childAbs)`.
   **On failure** (`any exception`): handles via `undefined`.
14. **Loops (for-of)** over `const dir of new Set(["", ...dirs])`:
   1. Stores as `project`: Calls `path.join(resolvedRoot, dir)`.
   2. **Loops (for-of)** over `const mod of parseGradleModules(project)`:
      1. Calls `tryAdd(path.join(project, mod))`.
15. Returns result of: Calls `[...dirs].sort()`.

<details>
<summary>Details & Provenance (`stories.ts:L222-L298`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/qa/stories.ts:222-298` (offsets `10150..12992`, hash `0c02272dc93e`)

</details>

### `transitiveImportedSpecs` (function)

- **Inputs:** `spec: Spec`, `byName: Map<string, Spec>`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `seen` to `new Set<string>()`.
2. Sets `out` to `[]`.
3. Sets `visit` to `(current: Spec) => { for (const depName of [...current.imports, ...current.kinds.ma…`.
4. Calls `visit(spec)`.
5. Returns result of: Calls `out.sort()`.

<details>
<summary>Details & Provenance (`stories.ts:L300-L314`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/qa/stories.ts:300-314` (offsets `12994..13471`, hash `de7d33946fbc`)

</details>

### `indexCitations` (function)

- **Inputs:** `rows: readonly Citation[]`
- **Contract (declared/inferred):** Returns `Map<string, Set<string>>`

**Execution sequence:**
1. Sets `byTarget` to `new Map<string, Set<string>>()`.
2. **Loops (for-of)** over `const row of rows`:
   1. Stores as `colon`: Calls `row.at.lastIndexOf(":")`.
   2. Stores as `file`: Calls `(colon > 0 ? row.at.slice(0, colon) : row.at).replaceAll("\\", "/")`.
   3. Stores as `key`: Calls `citationKey(row)`.
   4. Stores as `files`: Calls `byTarget.get(key)`.
   5. **If** `!files`:
      1. Mutates state: files = new Set().
      2. Mutates state: Stores `key` → `files` in `byTarget`.
   6. Calls `files.add(file)`.
3. Returns `byTarget`.

<details>
<summary>Details & Provenance (`stories.ts:L316-L330`, status: explained)</summary>

- Raw return type: `Map<string, Set<string>>`
- Source span: `packages/vibestack/src/qa/stories.ts:316-330` (offsets `13473..13955`, hash `74fd6d297898`)

</details>

### `extractStoriesFromSpecs` (exported function)

- **Author intent (jsdoc):** Extract deterministic spec-only story records from parsed specs (sorted by `spec.file` before slug disambiguation).
- **Inputs:** `root: string`, `specs: readonly Spec[]`
- **Contract (declared/inferred):** Returns `QaStorySpecBase[]`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `fs.realpathSync(path.resolve(root))`.
2. **If** `!specs.length`:
   1. Returns `[]`.
3. Stores as `orderedSpecs`: Calls `[...specs].sort((a, b) => a.file.localeCompare(b.file))`.
4. Sets `byName` to `new Map(orderedSpecs.map((spec) => [spec.name, spec]))`.
5. Stores as `targets`: Calls `citationTargets(specs)`.
6. Sets `emittedSlugs` to `new Set<string>()`.
7. Sets `stories` to `[]`.
8. **Loops (for-of)** over `const spec of orderedSpecs`:
   1. **If** `isStd(spec.file) || isKind(spec)`:
      1. **[Opaque expression]** `continue;` (`stories.ts:L354`).
   2. Stores as `specOwner`: Calls `owner(resolvedRoot, spec.file)`.
   3. Stores as `importedSpecs`: Calls `transitiveImportedSpecs(spec, byName)`.
   4. **Loops (for-of)** over `const story of spec.stories`:
      1. **If** `!STORY_HEADING.test(story.title)`:
         1. **[Opaque expression]** `continue;` (`stories.ts:L359`).
      2. Stores as `storyRules`: Calls `spec.rules.filter((rule) => rule.story === story.title)`.
      3. Stores as `baseSlug`: Calls `slugifyStory(spec.file, story.title)`. *(callee intent: Turn a spec path and story title into a filesystem-safe slug.)*
      4. Sets `slug` to `baseSlug`.
      5. **If** `emittedSlugs.has(slug)`:
         1. Sets `suffix` to `2`.
         2. **Loops (while)** over `emittedSlugs.has(`${baseSlug}-${suffix}`)`:
            1. Mutates state: suffix += 1.
         3. Mutates state: slug = `${baseSlug}-${suffix}`.
      6. Calls `emittedSlugs.add(slug)`.
      7. Calls `stories.push({ id: `${spec.file}, "${story.title}"`, slug, spec: spec.file, specName: s…`.
9. Returns result of: Calls `stories.sort((a, b) => a.spec.localeCompare(b.spec) || a.line - b.line)`.

<details>
<summary>Details & Provenance (`stories.ts:L344-L389`, status: explained)</summary>

- Raw return type: `QaStorySpecBase[]`
- Source span: `packages/vibestack/src/qa/stories.ts:344-389` (offsets `14667..16427`, hash `10fc3bb07607`)

</details>

### `conformanceFiles` (function)

- **Inputs:** `root: string | undefined`, `stories: readonly QaStorySpecBase[]`
- **Contract (declared/inferred):** Returns `{ byModule: Map<string, { driverFiles: string[]; traceFiles: string[]; }>; drivers: Set<string>; }`

**Execution sequence:**
1. Sets `byModule` to `new Map<string, { driverFiles: string[]; traceFiles: string[] }>()`.
2. Sets `drivers` to `new Set<string>()`.
3. **If** `root`:
   1. **Loops (for-of)** over `const { specName, owner } of stories`:
      1. **If** `byModule.has(specName)`:
         1. **[Opaque expression]** `continue;` (`stories.ts:L395`).
      2. Sets `dir` to `owner ? owner + "/" : ""`.
      3. Stores as `base`: Calls `path.join(root, dir)`.
      4. Stores as `cfg`: Calls `ownerConfigFor(root, dir)`.
      5. Sets `command` to `cfg.drivers[specName]`.
      6. Sets `driverFiles` to `command ? [...configuredPolyglotDrivers(base, { ...cfg, drivers: { [specName]: comm…`.
      7. Sets `local` to `"test/drivers/" + specName + ".ts"`.
      8. **If** `fs.statSync(path.join(base, local), { throwIfNoEntry: false })?.isFile()`:
         1. Calls `driverFiles.push(dir + local)`.
      9. **Loops (for-of)** over `const file of driverFiles`:
         1. Calls `drivers.add(file)`.
      10. Stores as `traces`: Calls `path.join(base, "test/traces")`.
      11. Sets `traceFiles` to `fs.existsSync(traces) ? fs.readdirSync(traces) .filter((file) => file.startsWith(sp…`.
      12. Mutates state: Stores `specName` → `{ driverFiles: driverFiles.sort(), traceFiles }` in `byModule`.
4. Returns `{ byModule, drivers }`.

<details>
<summary>Details & Provenance (`stories.ts:L391-L413`, status: explained)</summary>

- Raw return type: `{ byModule: Map<string, { driverFiles: string[]; traceFiles: string[]; }>; drivers: Set<string>; }`
- Source span: `packages/vibestack/src/qa/stories.ts:391-413` (offsets `16429..17675`, hash `9ba232092879`)

</details>

### `classifyCitations` (exported function)

- **Inputs:** `rows: readonly Citation[]`, `dirs?: readonly string[]`, `root?: string`, `drivers: ReadonlySet<string>`
- **Contract (declared/inferred):** Returns `{ source: Citation[]; cases: Citation[]; active: Citation[]; flows: Citation[]; support: Citation[]; }`

**Execution sequence:**
1. Sets `specDir` to `root ? loadConfig(root).spec.dir : "spec"`.
2. Sets `matches` to `new Map<string, (row: Citation, line: number) => boolean>()`.
3. Sets `inline` to `new Map<string, ReadonlySet<number>>()`.
4. Sets `test` to `new Map<string, boolean>()`.
5. Sets `active` to `[]`.
6. Sets `source` to `[]`.
7. Sets `cases` to `[]`.
8. Sets `support` to `[]`.
9. Sets `flows` to `[]`.
10. **Loops (for-of)** over `const row of rows`:
   1. Stores as `at`: Calls `row.at.lastIndexOf(":")`.
   2. Stores as `file`: Calls `row.at.slice(0, at)`.
   3. Stores as `line`: Calls `Number(row.at.slice(at + 1))`.
   4. **If** `drivers.has(file)`:
      1. Calls `support.push(row)`.
      2. **[Opaque expression]** `continue;` (`stories.ts:L429`).
   5. Stores as `local`: Calls `stripLeadingCodeDir(file, dirs)`.
   6. **If** `!test.has(file)`:
      1. Mutates state: Stores `file` → `isRunnableTestPath(file, dirs, JVM_TEST_FILE_PA…` in `test`.
   7. Stores as `qa`: Calls `isQaPath(file)`.
   8. **If** `qa`:
      1. Calls `flows.push(row)`.
   9. **If** `root && file.endsWith(".rs") && !isTestFile(local) && !isSupportFile(file)`:
      1. Stores as `spans`: Calls `inline.get(file)`.
      2. **If** `!spans`:
         1. Mutates state: spans = rustInlineCitationLines(path.join(root, file), local, specD….
         2. Mutates state: Stores `file` → `spans` in `inline`.
      3. **If** `!spans.has(line)`:
         1. **If** `!qa`:
            1. Calls `source.push(row)`.
         2. **[Opaque expression]** `continue;` (`stories.ts:L442`).
      **Otherwise:**
         1. **If** `!test.get(file)`:
            1. **If** `!qa`:
               1. Calls `(isSupportFile(file) ? support : source).push(row)`.
            2. **[Opaque expression]** `continue;` (`stories.ts:L446`).
   10. Calls `cases.push(row)`.
   11. **If** `!root || !/\.(?:rs|py|kt|java|[cm]?[jt]sx?|vibex?)$/.test(file)`:
      1. Calls `active.push(row)`.
      2. **[Opaque expression]** `continue;` (`stories.ts:L451`).
   12. Stores as `matchesTest`: Calls `matches.get(file)`.
   13. **If** `!matchesTest`:
      1. Stores as `absolute`: Calls `path.join(root, file)`.
      2. **If** `/\.(rs|py|kt|java)$/.test(file)`:
         1. Stores as `evidence`: Calls `polyglotTestCitationLines(absolute, local, specDir)`.
         2. Mutates state: matchesTest = (_, line) => evidence.has(line).
         **Otherwise:**
            1. Sets `key` to `(c: Citation) => c.at.slice(c.at.lastIndexOf(":")) + "\0" + citationKey(c)`.
            2. Sets `evidence` to `new Set(typeScriptTestCitations(absolute, local, specDir).map(key))`.
            3. Mutates state: matchesTest = (row) => evidence.has(key(row)).
      3. Mutates state: Stores `file` → `matchesTest` in `matches`.
   14. **If** `matchesTest(row, line)`:
      1. Calls `active.push(row)`.
11. Returns `{ source, cases, active, flows, support }`.

<details>
<summary>Details & Provenance (`stories.ts:L415-L469`, status: explained)</summary>

- Raw return type: `{ source: Citation[]; cases: Citation[]; active: Citation[]; flows: Citation[]; support: Citation[]; }`
- Source span: `packages/vibestack/src/qa/stories.ts:415-469` (offsets `17677..20004`, hash `bd1bb1f5f6b2`)

</details>

### `attachCitationsToStories` (exported function)

- **Author intent (jsdoc):** Join spec-only story metadata with scanned citations into full `QaStory` records.
- **Inputs:** `baseStories: readonly QaStorySpecBase[]`, `rows: readonly Citation[]`, `dirs?: readonly string[]`, `root?: string`, `markup: StoryMarkup`
- **Contract (declared/inferred):** Returns `QaStory[]`

**Execution sequence:**
1. Stores as `{ byModule, drivers }`: Calls `conformanceFiles(root, baseStories)`.
2. Stores as `{ source, cases, active, flows, support…`: Calls `classifyCitations(rows, dirs, root, drivers)`.
3. Stores as `indices`: Calls `[source, cases, active, flows, support].map(indexCitations)`.
4. Sets `aliases` to `new Map<string, Set<string>>()`.
5. **If** `rows.some((row) => row.literalHeading)`:
   1. Sets `targets` to `new Set(baseStories.flatMap((story) => story.citationHeadings.map((name) => story.s…`.
   2. **Loops (for-of)** over `const row of rows`:
      1. **If** `!row.literalHeading || targets.has(citationKey(row))`:
         1. **[Opaque expression]** `continue;` (`stories.ts:L486`).
      2. Sets `key` to `row.spec + "\0" + row.heading`.
      3. Sets `spellings` to `aliases.get(key) ?? new Set<string>()`.
      4. Calls `spellings.add(row.literalHeading)`.
      5. Mutates state: Stores `key` → `spellings` in `aliases`.
6. Sets `links` to `new Map<string, StoryBinding[]>()`.
7. **Loops (for-of)** over `const mark of markup.bindings`:
   1. Sets `list` to `links.get(mark.id) ?? []`.
   2. Calls `list.push(mark)`.
   3. Mutates state: Stores `mark.id` → `list` in `links`.
8. Returns result of: Calls `baseStories.map((story) => { const citationHeadings = aliases.size ? story.citationHead…`.

<details>
<summary>Details & Provenance (`stories.ts:L472-L521`, status: explained)</summary>

- Raw return type: `QaStory[]`
- Source span: `packages/vibestack/src/qa/stories.ts:472-521` (offsets `20095..22406`, hash `8da3794a0628`)

</details>

### `isSupportFile` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `/(?:^|\/)(?:src\/bin\/driver[^/]*|tests?|androidTest|__tests__|emulators|fixtures|proto…`.

<details>
<summary>Details & Provenance (`stories.ts:L523-L525`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/qa/stories.ts:523-525` (offsets `22408..22634`, hash `2fe7b46dff09`)

</details>

### `storyLinkProblems` (exported function)

- **Inputs:** `root: string`, `stories: readonly QaStory[]`, `markup: StoryMarkup`, `auditAll: boolean`, `invalid: Set<string>`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `problems` to `[...markup.errors]`.
2. Sets `report` to `(id: string, message: string) => { invalid.add(id); problems.push(message); }`.
3. Sets `byId` to `new Map(stories.map((story) => [story.id, story]))`.
4. **Loops (for-of)** over `const { file, line, id, quint } of markup.bindings`:
   1. Stores as `story`: Calls `byId.get(id)`.
   2. Sets `at` to `file + ":" + line`.
   3. **If** `!story`:
      1. Calls `problems.push(at + " data-story must name one exact Story heading. Unknown link " + JSO…`.
      2. **[Opaque expression]** `continue;` (`stories.ts:L539`).
   4. **If** `quint !== undefined && !story.rules.some((rule) => rule.defs.includes(quint))`:
      1. Calls `report(id, at + " data-quint " + JSON.stringify(quint) + " is not defined under " + id …`.
5. **Loops (for-of)** over `const story of stories`:
   1. **If** `story.bindings.length === 0 && (!auditAll || (!story.srcFiles.length && !story.…`:
      1. **[Opaque expression]** `continue;` (`stories.ts:L546`).
   2. Sets `at` to `story.spec + ":" + story.line + " " + story.title`.
   3. **If** `story.rules.length === 0 || story.rules.some((rule) => !rule.code.trim())`:
      1. Calls `report(story.id, at + " needs rules with Quint")`.
   4. Stores as `cfg`: Calls `ownerConfigFor(root, story.owner ? story.owner + "/" : "")`.
   5. **If** `cfg.lang === "specs-only"`:
      1. **[Opaque expression]** `continue;` (`stories.ts:L550`).
   6. **If** `!story.srcFiles.length`:
      1. Calls `report(story.id, at + " cite " + story.id + " in the implementation")`.
   7. **If** `!story.journeyFiles.length`:
      1. Calls `report(story.id, at + " exercise the shell in an active test citing " + story.id)`.
   8. Sets `prototype` to `new Set<string>()`.
   9. Sets `ui` to `new Set<string>()`.
   10. **Loops (for-of)** over `const mark of story.bindings`:
      1. **If** `mark.quint`:
         1. Calls `(isPrototype(mark.file) ? prototype : ui).add(mark.quint)`.
   11. Sets `needsUi` to `cfg.explore?.page || markup.hiddenUi?.has(story.id) || story.srcFiles.some((file) =…`.
   12. **Loops (for-of)** over `const { file, line, quint } of story.bindings`:
      1. Sets `location` to `file + ":" + line`.
      2. **If** `isPrototype(file)`:
         1. **If** `!story.uiFiles.length && needsUi`:
            1. Calls `report(story.id, location + " add matching data-story" + (quint ? " and data-quint" : "…`.
            **Otherwise:**
               1. **If** `story.uiFiles.length && quint && !ui.has(quint)`:
                  1. Calls `report(story.id, location + " match data-quint " + quint + " in " + story.uiFiles.join(…`.
         **Otherwise:**
            1. **If** `story.prototypeFiles.length && quint && !prototype.has(quint)`:
               1. Calls `report(story.id, location + " match data-quint " + quint + " in the prototype for " + s…`.
6. Returns `problems`.

<details>
<summary>Details & Provenance (`stories.ts:L527-L573`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/qa/stories.ts:527-573` (offsets `22636..25365`, hash `f3552141b5ef`)

</details>

### `discoverStories` (exported function)

- **Author intent (jsdoc):** Discover every `## Story:` heading across `spec/**\/*.md` and join it with all citing source, test, and QA files across the root and monorepo workspace packages.
- **Inputs:** `root: string`, `options: DiscoverStoriesOptions`
- **Contract (declared/inferred):** Returns `QaStory[]`

**Execution sequence:**
1. Stores as `resolvedRoot`: Calls `fs.realpathSync(path.resolve(root))`.
2. Sets `specs` to `options.specs ?? (specFiles(resolvedRoot).length ? readSpecs(resolvedRoot) : [])`.
3. **If** `!specs.length`:
   1. Returns `[]`.
4. Stores as `baseStories`: Calls `extractStoriesFromSpecs(resolvedRoot, specs)`. *(callee intent: Extract deterministic spec-only story records from parsed specs (sorted by `spec.file` before slug disambiguation).)*
5. Stores as `dirs`: Calls `discoverCodeDirs(resolvedRoot)`. *(callee intent: Collect root + spec-owner directories + workspace & polyglot project dirs inside `root` without their own spec tree.)*
6. Sets `rows` to `options.citations ?? citations(resolvedRoot, dirs)`.
7. Returns result of: Calls `attachCitationsToStories(baseStories, rows, dirs, resolvedRoot, options.markup)`. *(callee intent: Join spec-only story metadata with scanned citations into full `QaStory` records.)*

<details>
<summary>Details & Provenance (`stories.ts:L579-L587`, status: explained)</summary>

- Raw return type: `QaStory[]`
- Source span: `packages/vibestack/src/qa/stories.ts:579-587` (offsets `25543..26103`, hash `f467e2035e52`)

</details>

### `findStories` (exported function)

- **Author intent (jsdoc):** Match stories by exact `id`, `slug`, `title`, or case-insensitive substring query.
- **Inputs:** `stories: readonly QaStory[]`, `query: string`
- **Contract (declared/inferred):** Returns `QaStory[]`

**Execution sequence:**
1. Stores as `needle`: Calls `query.trim()`.
2. **If** `!needle`:
   1. Returns `[...stories]`.
3. Stores as `exactId`: Calls `stories.filter((story) => story.id === needle)`.
4. **If** `exactId.length`:
   1. Returns `exactId`.
5. Stores as `exactSlug`: Calls `stories.filter((story) => story.slug === needle)`.
6. **If** `exactSlug.length`:
   1. Returns `exactSlug`.
7. Stores as `exactTitle`: Calls `stories.filter((story) => story.title.toLowerCase() === needle.toLowerCase())`.
8. **If** `exactTitle.length`:
   1. Returns `exactTitle`.
9. Stores as `lower`: Calls `needle.toLowerCase()`.
10. Returns result of: Calls `stories.filter((story) => story.id.toLowerCase().includes(lower) || story.slug.toLowerC…`.

<details>
<summary>Details & Provenance (`stories.ts:L590-L609`, status: explained)</summary>

- Raw return type: `QaStory[]`
- Source span: `packages/vibestack/src/qa/stories.ts:590-609` (offsets `26195..26975`, hash `9706cd20f2ab`)

</details>
