# Module Specification: `explore.ts`

- **Source:** `packages/vibestack/src/explore.ts` (TypeScript, rev `11c565fd1ca5`)
- **Coverage:** 42 explained · 1 partial · 0 opaque (43 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `ExplorePlan` | readonly `owner: ResolvedOwnerConfig`, readonly `isTsLike: boolean`, readonly `page: string`, readonly `specFile?: string`, readonly `command?: string`, readonly `script?: "start" \| "dev"`, readonly `url?: string`, readonly `readyPath?: string` | `explore.ts:L33-L42` |
| export type | `Explored` | \| { kind: "held"; actions: number } \| { kind: "broke"; properties: string[]; report: string } \| { kind: "diverged"; out… | `explore.ts:L44-L48` |

## Behaviors

### `pageOf` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns `fs.existsSync(path.join(root, "index.html")) ? "index.html" : filesUnder(root, "src").fin…`.

<details>
<summary>Details & Provenance (`explore.ts:L50-L52`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/explore.ts:50-52` (offsets `2617..2821`, hash `57208a8a422a`)

</details>

### `checkedOnly` (function)

- **Author intent (jsdoc):** A package's files that only its checks or tooling read: tests, docs, lint/test configs, stories, drivers, traces, counterexamples, contracts, proofs and spec/.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `isTestFile(file) || /^(?:vitest|eslint|knip|stylelint|playwright)\.(?:config|workspace)\.…`.

<details>
<summary>Details & Provenance (`explore.ts:L55-L58`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/explore.ts:55-58` (offsets `2990..3407`, hash `58b620190959`)

</details>

### `isFile` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.statSync(file).isFile()`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`explore.ts:L66`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/explore.ts:66-66` (offsets `3864..3968`, hash `b25a8c7bbde4`)

</details>

### `makeWorkspaceLookup` (function)

- **Author intent (jsdoc):** The workspace package `name` as seen from `from`: its directory, or nothing for a package installed from a registry or not installed.
- **Inputs:** `realPath: (target: string) => string`
- **Contract (declared/inferred):** Returns `{ lookup: (from: string, name: string) => string | undefined; indexAncestors: (startDir: string) => void; couldExist: (name: string) => boolean; }`

**Execution sequence:**
1. Sets `dirEntries` to `new Map<string, Set<string> | null>()`.
2. Sets `scopeEntries` to `new Map<string, Set<string> | null>()`.
3. Sets `indexedAncestors` to `new Set<string>()`.
4. Sets `knownTop` to `new Set<string>()`.
5. Sets `knownScoped` to `new Set<string>()`.
6. Sets `resolvedEntry` to `new Map<string, string | null>()`.
7. Sets `readDirSet` to `(dir: string, cache: Map<string, Set<string> | null>) => { let entries = cache.get(…`.
8. Sets `indexAncestors` to `(startDir: string) => { for (let dir = startDir; ; dir = path.dirname(dir)) { if (i…`.
9. Sets `couldExist` to `(name: string) => (name.startsWith("@") ? knownScoped.has(name) : knownTop.has(name…`.
10. Sets `hasEntry` to `(dir: string, name: string): boolean => { const nm = path.join(dir, "node_modules")…`.
11. Sets `lookup` to `(from: string, name: string): string | undefined => { const startDir = path.dirname…`.
12. Returns `{ lookup, indexAncestors, couldExist }`.

<details>
<summary>Details & Provenance (`explore.ts:L69-L139`, status: explained)</summary>

- Raw return type: `{ lookup: (from: string, name: string) => string | undefined; indexAncestors: (startDir: string) => void; couldExist: (name: string) => boolean; }`
- Source span: `packages/vibestack/src/explore.ts:69-139` (offsets `4111..7089`, hash `670435888b90`)

</details>

### `offered` (function)

- **Inputs:** `dir: string`, `subpath?: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `pkg`: Calls `manifest(dir)`.
2. Sets `leaves` to `(value: unknown): string[] => typeof value === "string" ? [value] : value && typeof…`.
3. Sets `matchedExport` to `subpath && pkg.exports && typeof pkg.exports === "object" && !Array.isArray(pkg.exp…`.
4. Sets `entries` to `matchedExport !== undefined ? leaves(matchedExport) : leaves([pkg.exports, pkg.main…`.
5. **If** `!entries.length`:
   1. Returns result of: Calls `dependencyFiles(dir, (file) => !file.startsWith("spec/")).map((file) => path.join(dir, …`.
6. Returns result of: Calls `entries.flatMap((entry) => { const wildcard = entry.indexOf("*"); if (wildcard === -1) …`.

<details>
<summary>Details & Provenance (`explore.ts:L144-L163`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/explore.ts:144-163` (offsets `7363..8563`, hash `2886a1ae68bf`)

</details>

### `isVitePublicBase` (function)

- **Author intent (jsdoc):** The literal public base in Vite's exported configuration names a URL.
- **Inputs:** `from: string`, `literal: RegExpMatchArray`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!literal.input`:
   1. Returns `false`.
2. Stores as `ts`: Calls `tsApi()`.
3. Stores as `source`: Calls `ts.createSourceFile(from, literal.input, ts.ScriptTarget.Latest, false)`.
4. Sets `exported` to `source.statements.find(ts.isExportAssignment)?.expression`.
5. Sets `config` to `exported`.
6. **If** `exported && ts.isCallExpression(exported) && ts.isIdentifier(exported.expressio…`:
   1. Sets `callee` to `exported.expression.text`.
   2. Stores as `isViteConfig`: Calls `source.statements.some((stmt) => { if (!ts.isImportDeclaration(stmt) || !ts.isStringLit…`.
   3. **If** `isViteConfig`:
      1. Mutates state: config = exported.arguments[0].
7. Returns `!!config && ts.isObjectLiteralExpression(config) && config.properties.some((prop) => ts.i…`.

<details>
<summary>Details & Provenance (`explore.ts:L166-L183`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/explore.ts:166-183` (offsets `8642..9883`, hash `fe619d0373b1`)

</details>

### `reachableScriptBodies` (function)

- **Author intent (jsdoc):** What the page of the package at `root` reads, which its exploration is remembered under: the package's files but those only its checks read; each file its code or its scripts name by a path, and each directory, which Tailwind scans as text, where it lies in `project`, the project being checked, or in a package the page reads; what each workspace package its code imports, or its scripts run, offers; and, in turn, what those name, the generated modules it imports among them, or all of them where its code names none, as through an alias. A page that runs one of these tools may run any of them, as Studio's does, and reads the code of them all, as the stages do (cache.ts). An unbounded enclosing directory has no reusable fingerprint.
- **Inputs:** `scripts: Readonly<Record<string, string>>`, `launch?: { readonly script?: "start" | "dev"; readonly c…`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `!launch || (!launch.script && !launch.command)`:
   1. Returns result of: Calls `Object.values(scripts).map(String)`.
2. Sets `seen` to `new Set<string>()`.
3. Sets `bodies` to `[]`.
4. Sets `queue` to `[]`.
5. Sets `enqueue` to `(name: string) => { if (seen.has(name) || !Object.hasOwn(scripts, name)) return; se…`.
6. **If** `launch.script`:
   1. Calls `enqueue(launch.script)`.
   **Otherwise:**
      1. **If** `launch.command`:
         1. Calls `bodies.push(launch.command)`.
         2. Calls `queue.push(launch.command)`.
7. Stores as `scriptNames`: Calls `Object.keys(scripts)`.
8. **Loops (while)** over `queue.length > 0`:
   1. Stores as `body`: Calls `queue.pop()`.
   2. **Loops (for-of)** over `const name of scriptNames`:
      1. **If** `seen.has(name)`:
         1. **[Opaque expression]** `continue;` (`explore.ts:L222`).
      2. Stores as `escaped`: Calls `name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.
      3. **If** `new RegExp(`(?:^|[\\s'"\`/(=,;])(?:run\\s+(?:-\\w+\\s+)*)?${escaped}(?:$|[\\s'"…`:
         1. Calls `enqueue(name)`.
9. Returns `bodies`.

<details>
<summary>Details & Provenance (`explore.ts:L194-L230`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/explore.ts:194-230` (offsets `10653..11932`, hash `95fbee5336ae`)

</details>

### `pageInputsInfo` (function)

- **Inputs:** `root: string`, `mode: TestProfile`, `project?: string`, `launch?: { readonly script?: "start" | "dev"; readonly c…`
- **Contract (declared/inferred):** Returns `{ fingerprint: string; runsTools: boolean; } | undefined`

**Execution sequence:**
1. Stores as `memo`: Calls `currentCheckMemo()`.
2. Sets `memoKey` to `memo ? `${path.resolve(root)}\0${mode}\0${project === undefined ? "" : path.resolve…`.
3. **If** `memoKey && memo!.pageInputs.has(memoKey)`:
   1. Returns result of: Calls `memo!.pageInputs.get(memoKey)`.
4. Sets `realCache` to `new Map<string, string>()`.
5. Sets `realPath` to `(target: string): string => { let resolved = realCache.get(target); if (resolved ==…`.
6. Stores as `base`: Calls `realPath(root)`.
7. Sets `top` to `project === undefined ? undefined : realPath(project)`.
8. Stores as `{ lookup: workspacePackage, indexAncest…`: Calls `makeWorkspaceLookup(realPath)`. *(callee intent: The workspace package `name` as seen from `from`: its directory, or nothing for a package installed from a registry or not installed.)*
9. Calls `indexAncestors(base)`.
10. Sets `fileKind` to `new Map<string, "file" | "dir" | "other">()`.
11. Sets `statKind` to `(target: string): "file" | "dir" | "other" => { let kind = fileKind.get(target); if…`.
12. Sets `checkFile` to `(file: string) => statKind(file) === "file"`.
13. Sets `checkDirectory` to `(dir: string) => statKind(dir) === "dir"`.
14. Sets `reads` to `new Map<string, boolean>()`.
15. Sets `readDigests` to `new Map<string, string>()`.
16. Sets `queue` to `[]`.
17. Sets `read` to `(file: string, runs: boolean) => { if (reads.has(file) && (reads.get(file) || !runs…`.
18. Sets `packages` to `new Set([base])`.
19. Sets `withinScope` to `(target: string) => top === undefined || [top, ...packages].some((dir) => { const r…`.
20. Sets `found` to `new Map<string, string | undefined>()`.
21. Sets `offeredKeys` to `new Set<string>()`.
22. Sets `offer` to `(dir: string, subpath?: string) => { const narrow = subpath && manifest(dir).name =…`.
23. Sets `complete` to `true`.
24. Sets `untrackedLinks` to `new Set<string>()`.
25. Sets `onSymlink` to `(file: string) => { untrackedLinks.add(path.join(base, file)); }`.
26. Sets `follow` to `(from: string, name: string, quoted?: RegExpMatchArray, allowBare = true) => { cons…`.
27. **Loops (for-of)** over `const file of packageFiles(base, (file) => !checkedOnly(file) &…`:
   1. Calls `read(path.join(base, file), true)`.
28. Stores as `own`: Calls `manifest(base)`.
29. Sets `words` to `new Set(reachableScriptBodies(own.scripts ?? {}, launch).flatMap((script) => script…`.
30. **Loops (for-of)** over `const word of words`:
   1. **If** `word.startsWith("./") || word.startsWith("../")`:
      1. Calls `follow(path.join(base, "package.json"), word)`.
31. **Loops (for-of)** over `const name of Object.keys({ ...own.dependencies, ...own.devDepe…`:
   1. Stores as `dir`: Calls `workspacePackage(path.join(base, "package.json"), name)`.
   2. Sets `{ bin }` to `dir ? manifest(dir) : {}`.
   3. **If** `dir && (typeof bin === "string" ? [name.split("/").pop()!] : Object.keys(bin ??…`:
      1. Calls `offer(dir)`.
32. Sets `tools` to `new Set(toolScripts().map((tool) => realPath(tool)))`.
33. Stores as `other`: Calls `otherToolBuild()`.
34. Sets `built` to `other?.scripts ?? new Set<string>()`.
35. Sets `isRuntimeTool` to `(file: string) => RUNTIME_TOOL_RE.test(file.replaceAll("\\", "/"))`.
36. Sets `isTool` to `(file: string) => (tools.has(file) || built.has(file)) && !isRuntimeTool(file)`.
37. Sets `next` to `0`.
38. Sets `walk` to `() => { for (; complete && next < queue.length; next++) { const target = queue[next…`.
39. Calls `walk()`.
40. **If** `!complete`:
   1. **If** `memoKey`:
      1. Mutates state: Stores `memoKey` → `undefined` in `memo!.pageInputs`.
   2. Returns `undefined`.
41. Stores as `gen`: Calls `path.join(base, "gen")`.
42. **If** `checkDirectory(gen) && ![...reads.keys()].some((file) => path.dirname(file) ===…`:
   1. **Loops (for-of)** over `const e of fs.readdirSync(gen, { withFileTypes: true })`:
      1. **If** `e.isFile() && !e.name.endsWith(".qnt")`:
         1. Calls `read(path.join(gen, e.name), true)`.
   2. Calls `walk()`.
43. **If** `!complete || untrackedLinks.size`:
   1. **If** `memoKey`:
      1. Mutates state: Stores `memoKey` → `undefined` in `memo!.pageInputs`.
   2. Returns `undefined`.
44. Stores as `runsBuilt`: Calls `[...built].some((tool) => !isRuntimeTool(tool) && reads.has(tool))`.
45. Sets `builtBytes` to `runsBuilt ? other!.digest() : undefined`.
46. **If** `runsBuilt && builtBytes === undefined`:
   1. **If** `memoKey`:
      1. Mutates state: Stores `memoKey` → `undefined` in `memo!.pageInputs`.
   2. Returns `undefined`.
47. Sets `runsTools` to `runsBuilt || [...tools].some((tool) => !isRuntimeTool(tool) && reads.has(tool))`.
48. Stores as `hash`: Calls `createHash("sha256").update(JSON.stringify(["page-v3", pageEnvironment(), process.versi…`.
49. **Loops (for-of)** over `const [name, file] of [...reads.keys()].filter((file) => !isTool(file))…`:
   1. Calls `hash.update(`${name}\0${readDigests.get(file) ?? fileDigest(file)}\0`)`.
50. Stores as `{ lock }`: Calls `packageManager(root)`.
51. **If** `lock`:
   1. Calls `hash.update(lockSliceDigest(lock, [...packages]))`.
52. Sets `result` to `{ fingerprint: hash.digest("hex"), runsTools }`.
53. **If** `memoKey`:
   1. Mutates state: Stores `memoKey` → `result` in `memo!.pageInputs`.
54. Returns `result`.

<details>
<summary>Details & Provenance (`explore.ts:L232-L426`, status: explained)</summary>

- Raw return type: `{ fingerprint: string; runsTools: boolean; } | undefined`
- Source span: `packages/vibestack/src/explore.ts:232-426` (offsets `11934..21542`, hash `0c7ef6e01efd`)

</details>

### `pageInputs` (exported function)

- **Inputs:** `root: string`, `mode: TestProfile`, `project?: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns `pageInputsInfo(root, mode, project)?.fingerprint`.

<details>
<summary>Details & Provenance (`explore.ts:L428-L430`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/explore.ts:428-430` (offsets `21544..21715`, hash `ecbacf5c6c06`)

</details>

### `explored` (exported function)

- **Author intent (jsdoc):** What a run of Bombadil found, from its exit status and what it printed: an exploration that took no action held nothing, and a replay that could not follow its trace has diverged from the page.
- **Inputs:** `status: number`, `stdout: string`, `stderr: string`, `replay: boolean`
- **Contract (declared/inferred):** Returns `Explored`

**Execution sequence:**
1. Stores as `lines`: Calls ``${stdout}\n${stderr}`.replace(COLOUR, "").split("\n")`.
2. Stores as `actions`: Calls `lines.filter((l) => /^\d\d:\d\d\.\d{3} /.test(l))`.
3. Stores as `tail`: Calls `lines.filter((l) => l.trim()).slice(-40).join("\n")`.
4. Sets `overlay` to `actions.filter((l) => /content: "[^"]*node_modules\/[^"]*:\d+:\d+"\)$/.test(l)).len…`.
5. **If** `!replay && overlay > 0 && overlay * 2 >= actions.length`:
   1. Returns `{ kind: "failed", why: "the page showed a build error, not the app: Bombadil clicked thro…`.
6. **If** `status === 0 && (replay || actions.length)`:
   1. Returns `{ kind: "held", actions: actions.length }`.
7. **If** `status === 0`:
   1. Returns `{ kind: "failed", why: "Bombadil took no action: Chrome took the whole time to start, or …`.
8. Stores as `properties`: Calls `lines.flatMap((l) => l.match(/^(\S+) was violated:$/)?.slice(1) ?? [])`.
9. **If** `status === 2 && properties.length`:
   1. Stores as `from`: Calls `lines.findIndex((l) => /^\S+ was violated:$/.test(l))`.
   2. Stores as `to`: Calls `lines.findIndex((l, i) => i > from && /^(?:Test|Reproduction) finished/.test(l))`.
   3. Stores as `violations`: Calls `lines.slice(from, to < 0 ? undefined : to).join("\n").trim()`.
   4. Stores as `last`: Calls `actions.slice(-15)`.
   5. Sets `before` to `actions.length > last.length ? [`… ${actions.length - last.length} actions before t…`.
   6. Returns `{ kind: "broke", properties, report: [...before, ...last, ...last.length ? [""] : [], vio…`.
10. **If** `/failed to locate chromium/.test(tail)`:
   1. Returns `{ kind: "failed", why: `Bombadil found no Chromium: run \`${vibestackCommand("doctor --in…`.
11. **If** `replay && /reproduction and original test diverged!/.test(tail)`:
   1. Returns `{ kind: "diverged", output: tail }`.
12. Returns `{ kind: "failed", why: /stalled/i.test(tail) ? "the browser stalled while Bombadil explor…`.

<details>
<summary>Details & Provenance (`explore.ts:L436-L458`, status: explained)</summary>

- Raw return type: `Explored`
- Source span: `packages/vibestack/src/explore.ts:436-458` (offsets `21925..24208`, hash `07f171451f97`)

</details>

### `MISSING_BOMBADIL_MESSAGE` (exported value)

- **Contract (declared/inferred):** Returns `"@antithesishq/bombadil is not installed (add it to devDependencies to enable browser exploration)"`

**Execution sequence:**
1. Sets `MISSING_BOMBADIL_MESSAGE` to `"@antithesishq/bombadil is not installed (add it to devDependencies to enable brows…`.

<details>
<summary>Details & Provenance (`explore.ts:L460-L461`, status: explained)</summary>

- Raw return type: `"@antithesishq/bombadil is not installed (add it to devDependencies to enable browser exploration)"`
- Source span: `packages/vibestack/src/explore.ts:460-461` (offsets `24210..24352`, hash `db013b89489d`)

</details>

### `findBombadilBin` (exported function)

- **Inputs:** `ownerDir: string`, `projectDir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns `findBin("bombadil", ownerDir) ?? (projectDir !== ownerDir ? findBin("bombadil", projectDi…`.

<details>
<summary>Details & Provenance (`explore.ts:L463-L467`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/explore.ts:463-467` (offsets `24354..24595`, hash `9ac596cee20a`)

</details>

### `resolveExplorePlan` (exported function)

- **Inputs:** `directory: string`, `checking: string`, `ownerOverride?: ResolvedOwnerConfig`
- **Contract (declared/inferred):** Returns `ExplorePlan | undefined`

**Execution sequence:**
1. Stores as `ownerDir`: Calls `path.resolve(directory)`.
2. Stores as `projectDir`: Calls `path.resolve(checking)`.
3. Sets `owner` to `undefined`.
4. **If** `ownerOverride`:
   1. Mutates state: owner = ownerOverride.
   **Otherwise:**
      1. Stores as `rel`: Calls `path.relative(projectDir, ownerDir).split(path.sep).join("/")`.
      2. Sets `within` to `rel !== ".." && !rel.startsWith("../") && !path.isAbsolute(rel)`.
      3. Mutates state: owner = within ? ownerConfigFor(projectDir, rel === "." ? "" : rel)….
5. Sets `isTsLike` to `owner.lang === "vibelang" || owner.lang === "ts"`.
6. Sets `exploreCfg` to `owner.explore`.
7. Sets `studioDev` to `undefined`.
8. **Runs protected scope** with failure handling:
   1. Mutates state: studioDev = loadConfig(projectDir).studio.dev.
   **On failure** (`any exception`):
      1. Mutates state: studioDev = undefined.
9. Sets `page` to `exploreCfg?.page ?? pageOf(ownerDir) ?? (!isTsLike ? NON_TS_PAGE_CANDIDATES.find((c…`.
10. **If** `!page`:
   1. Returns `undefined`.
11. Sets `specFile` to `exploreCfg?.spec ?? (isFile(path.join(ownerDir, SPECIFICATION)) ? SPECIFICATION : i…`.
12. Sets `script` to `undefined`.
13. Sets `command` to `undefined`.
14. **If** `exploreCfg?.command`:
   1. Mutates state: command = exploreCfg.command.
   **Otherwise:**
      1. **If** `!isTsLike && owner.stages.explore === "auto" && !exploreCfg?.url && studioDev`:
         1. Mutates state: command = studioDev.
         **Otherwise:**
            1. **If** `isTsLike`:
               1. Mutates state: script = appScript(ownerDir).
               2. **If** `script`:
                  1. Mutates state: command = `${packageManager(ownerDir).name} run ${script}`.
15. Returns `{ owner, isTsLike, page, ...(specFile ? { specFile } : {}), ...(command ? { command } : {…`.

<details>
<summary>Details & Provenance (`explore.ts:L469-L522`, status: explained)</summary>

- Raw return type: `ExplorePlan | undefined`
- Source span: `packages/vibestack/src/explore.ts:469-522` (offsets `24597..26642`, hash `35c248cc6e2b`)

</details>

### `isExploreExcludedPath` (exported function)

- **Inputs:** `relPosix: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `norm`: Calls `relPosix.replaceAll("\\", "/").replace(/^(?:\.\/)+/, "")`.
2. Returns `/(?:^|\/)tests\/.*\.rs$/.test(norm) || /(?:^|\/)bin\/driver[^/]*\.rs$/.test(norm) || /(?:…`.

<details>
<summary>Details & Provenance (`explore.ts:L537-L546`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/explore.ts:537-546` (offsets `27209..27697`, hash `d4c682f437b8`)

</details>

### `nonTsExploreInputs` (exported function)

- **Inputs:** `ownerDir: string`, `plan: ExplorePlan`, `mode: TestProfile`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `backend`: Calls `getTarget(plan.owner.lang)`.
2. Stores as `compiled`: Calls `backend?.exploreFingerprint?.(ownerDir, mode)`.
3. **If** `(backend?.exploreFingerprint || plan.owner.lang === "rust") && !compiled`:
   1. Returns `undefined`.
4. Sets `skipDirs` to `new Set<string>([...EXPLORE_SKIP_DIRS, ...(backend?.ignoreDirs ?? [])])`.
5. Sets `manifests` to `new Set<string>([ ...EXPLORE_MANIFEST_NAMES, ...(backend?.manifestFiles ?? []), ...…`.
6. Sets `exts` to `new Set<string>([ ".rs", ".py", ".pyi", ".sol", ".swift", ".kt", ".html", ".htm", "…`.
7. Stores as `hash`: Calls `createHash("sha256").update(JSON.stringify([ "explore-polyglot-v3", compiled, targetEnv…`.
8. Sets `files` to `new Set<string>()`.
9. Sets `linked` to `false`.
10. Stores as `collected`: Calls `collectOwnerFiles( ownerDir, skipDirs, (name) => manifests.has(name) || exts.has(path.e…`.
11. **If** `linked`:
   1. Returns `undefined`.
12. **Loops (for-of)** over `const abs of collected`:
   1. Stores as `rel`: Calls `path.relative(ownerDir, abs).split(path.sep).join("/")`.
   2. **If** `isExploreExcludedPath(rel)`:
      1. **[Opaque expression]** `continue;` (`explore.ts:L588`).
   3. Calls `files.add(abs)`.
13. **If** `plan.specFile`:
   1. Stores as `absSpec`: Calls `path.join(ownerDir, plan.specFile)`.
   2. **If** `isFile(absSpec)`:
      1. Calls `files.add(absSpec)`.
14. **If** `plan.page && !/^https?:\/\//.test(plan.page) && !plan.page.startsWith("/")`:
   1. Stores as `absPage`: Calls `path.join(ownerDir, plan.page)`.
   2. **If** `isFile(absPage)`:
      1. Calls `files.add(absPage)`.
      2. Stores as `pageDir`: Calls `path.dirname(absPage)`.
      3. Stores as `relPageDir`: Calls `path.relative(ownerDir, pageDir).split(path.sep).join("/")`.
      4. **If** `relPageDir && relPageDir !== "." && !relPageDir.startsWith("..")`:
         1. **Loops (for-of)** over `const rel of filesUnder(ownerDir, relPageDir)`:
            1. Stores as `abs`: Calls `path.join(ownerDir, rel)`.
            2. **If** `isFile(abs)`:
               1. Calls `files.add(abs)`.
15. **Loops (for-of)** over `const sub of ["static", "templates", "public", "web"]`:
   1. Stores as `subDir`: Calls `path.join(ownerDir, sub)`.
   2. **If** `fs.statSync(subDir, { throwIfNoEntry: false })?.isDirectory()`:
      1. **Loops (for-of)** over `const rel of filesUnder(ownerDir, sub)`:
         1. Stores as `abs`: Calls `path.join(ownerDir, rel)`.
         2. **If** `isFile(abs)`:
            1. Calls `files.add(abs)`.
16. **If** `!files.size`:
   1. Returns `undefined`.
17. **Loops (for-of)** over `const file of [...files].sort()`:
   1. Calls `hash.update(`${path.relative(ownerDir, file).split(path.sep).join("/")}\0${fileDigest(f…`.
18. Returns result of: Calls `hash.digest("hex")`.

<details>
<summary>Details & Provenance (`explore.ts:L548-L623`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/explore.ts:548-623` (offsets `27699..30483`, hash `9af994da5bb6`)

</details>

### `bombadil` (function)

- **Author intent (jsdoc):** One `bombadil browser test` of `origin`: a bounded exploration, or the replay of a saved trace.
- **Inputs:** `root: string`, `bombadilExe: string`, `origin: string`, `how: { seconds: number } | { reproduce: string }`, `output: string`, `tmpDir: string`, `specFile?: string`, `signal?: AbortSignal`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Explored>`

**Execution sequence:**
1. **If** `signal?.aborted`:
   1. Returns `{ kind: "failed", why: "aborted", output: "" }`.
2. Sets `specification` to `specFile && fs.existsSync(path.join(root, specFile)) ? [specFile] : []`.
3. Sets `args` to `["browser", "test", origin, ...specification, "--headless", "--no-sandbox", "--inst…`.
4. Sets `browser` to `undefined`.
5. **Runs protected scope** with failure handling:
   1. Mutates state: browser = await chromiumForExplore().
   **On failure** (`error (error)`):
      1. Returns `{ kind: "failed", why: error instanceof Error ? error.message : String(error), output: ""…`.
6. **If** `signal?.aborted`:
   1. Returns `{ kind: "failed", why: "aborted", output: "" }`.
7. Calls `fs.mkdirSync(tmpDir, { recursive: true })`.
8. Stores as `r`: Awaits `exec(bombadilExe, args, root, { ...process.env, NO_COLOR: "1", TMPDIR: tmpDir, TMP: tmp…`.
9. Returns `r.stopped ? { kind: "failed", why: r.stopped, output: `${r.stdout}${r.stderr}`.trim().spl…`.

<details>
<summary>Details & Provenance (`explore.ts:L626-L638`, status: explained)</summary>

- Raw return type: `Promise<Explored>`
- Source span: `packages/vibestack/src/explore.ts:626-638` (offsets `30588..31951`, hash `76d8e080b518`)

</details>

### `newestMtimeIn` (function)

- **Inputs:** `dir: string`, `limitMs: number`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `dirStat`: Calls `fs.statSync(dir, { throwIfNoEntry: false })`.
2. **If** `dirStat && dirStat.mtimeMs > limitMs`:
   1. Returns `false`.
3. Sets `entries` to `undefined`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: entries = fs.readdirSync(dir, { withFileTypes: true }).
   **On failure** (`any exception`):
      1. Returns `true`.
5. **Loops (for-of)** over `const entry of entries`:
   1. **If** `entry.name === "node_modules" || entry.name === "dist" || entry.name === ".cach…`:
      1. **[Opaque expression]** `continue;` (`explore.ts:L646`).
   2. Stores as `full`: Calls `path.join(dir, entry.name)`.
   3. **If** `entry.isSymbolicLink()`:
      1. Returns `false`.
   4. **If** `entry.isDirectory()`:
      1. **If** `!newestMtimeIn(full, limitMs)`:
         1. Returns `false`.
      **Otherwise:**
         1. **If** `entry.isFile()`:
            1. Stores as `stat`: Calls `fs.statSync(full, { throwIfNoEntry: false })`.
            2. **If** `stat && stat.mtimeMs > limitMs`:
               1. Returns `false`.
6. Returns `true`.

<details>
<summary>Details & Provenance (`explore.ts:L640-L657`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/explore.ts:640-657` (offsets `31953..32805`, hash `d0187cee1840`)

</details>

### `viteConfigHasDevHooks` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Loops (for-of)** over `const name of ["vite.config.ts", "vite.config.js", "vite.config…`:
   1. Stores as `full`: Calls `path.join(root, name)`.
   2. **Runs protected scope** with failure handling:
      1. Stores as `text`: Calls `fs.readFileSync(full, "utf8")`.
      2. **If** `/\b(?:proxy|configureServer)\b/.test(text)`:
         1. Returns `true`.
      **On failure** (`any exception`): handles via `undefined`.
2. Returns `false`.

<details>
<summary>Details & Provenance (`explore.ts:L659-L668`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/explore.ts:659-668` (offsets `32807..33197`, hash `4a572fc96964`)

</details>

### `previewReceipt` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(root, ".cache", "vite-preview.json")`.

<details>
<summary>Details & Provenance (`explore.ts:L670`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/explore.ts:670-670` (offsets `33199..33287`, hash `e823871d4fd6`)

</details>

### `previewKey` (function)

- **Inputs:** `root: string`, `inputs: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `JSON.stringify([inputs, hashAssetDirectory(path.join(root, "dist")).hash])`.

<details>
<summary>Details & Provenance (`explore.ts:L672-L674`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/explore.ts:672-674` (offsets `33289..33435`, hash `850ceeab737f`)

</details>

### `recordPreviewBuild` (exported function)

- **Inputs:** `root: string`, `before: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `isFile(path.join(root, "dist", "index.html")) && before === pageInputs(root)`:
   1. Calls `writeWhole(previewReceipt(root), previewKey(root, before))`.

<details>
<summary>Details & Provenance (`explore.ts:L676-L680`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/explore.ts:676-680` (offsets `33437..33665`, hash `ca7f2029d133`)

</details>

### `isFreshDist` (exported function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `process.env.VIBESTACK_EXPLORE_DEV === "1"`:
   1. Returns `false`.
2. **If** `viteConfigHasDevHooks(root)`:
   1. Returns `false`.
3. Stores as `distIndex`: Calls `path.join(root, "dist", "index.html")`.
4. Stores as `distStat`: Calls `fs.statSync(distIndex, { throwIfNoEntry: false })`.
5. **If** `!distStat?.isFile() || !isFile(previewReceipt(root))`:
   1. Returns `false`.
6. Sets `distMtime` to `distStat.mtimeMs`.
7. **Loops (for-of)** over `const name of ["index.html", "package.json", "tsconfig.json", "…`:
   1. Stores as `stat`: Calls `fs.statSync(path.join(root, name), { throwIfNoEntry: false })`.
   2. **If** `stat && stat.mtimeMs > distMtime`:
      1. Returns `false`.
8. Stores as `{ lock }`: Calls `packageManager(root)`.
9. **If** `lock`:
   1. Stores as `lockStat`: Calls `fs.statSync(lock, { throwIfNoEntry: false })`.
   2. **If** `lockStat && lockStat.mtimeMs > distMtime`:
      1. Returns `false`.
10. **Loops (for-of)** over `const subdir of ["src", "gen", "public"]`:
   1. Stores as `full`: Calls `path.join(root, subdir)`.
   2. **If** `fs.existsSync(full) && !newestMtimeIn(full, distMtime)`:
      1. Returns `false`.
11. **Loops (for-of)** over `const { directory, name } of workspacePackages(root)`:
   1. **If** `name === "."`:
      1. **[Opaque expression]** `continue;` (`explore.ts:L703`).
   2. Stores as `pkgStat`: Calls `fs.statSync(path.join(directory, "package.json"), { throwIfNoEntry: false })`.
   3. **If** `pkgStat && pkgStat.mtimeMs > distMtime`:
      1. Returns `false`.
   4. **Loops (for-of)** over `const subdir of ["src", "dist", "gen", "generated"]`:
      1. Stores as `full`: Calls `path.join(directory, subdir)`.
      2. **If** `fs.existsSync(full) && !newestMtimeIn(full, distMtime)`:
         1. Returns `false`.
12. **Runs protected scope** with failure handling:
   1. Stores as `inputs`: Calls `pageInputs(root)`.
   2. Returns `inputs !== undefined && fs.readFileSync(previewReceipt(root), "utf8") === previewKey(root…`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`explore.ts:L682-L717`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/explore.ts:682-717` (offsets `33667..35434`, hash `e1dbd75688d0`)

</details>

### `nodeBinPath` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `bins` to `[]`.
2. **Loops (for)** over `let dir = path.resolve(root); ; dir = path.dirname(dir)`:
   1. Stores as `candidate`: Calls `path.join(dir, "node_modules", ".bin")`.
   2. **If** `fs.existsSync(candidate)`:
      1. Calls `bins.push(candidate)`.
   3. Stores as `parent`: Calls `path.dirname(dir)`.
   4. **If** `parent === dir`:
      1. **[Opaque expression]** `break;` (`explore.ts:L725`).
3. Sets `existing` to `process.env.PATH ?? ""`.
4. Returns `bins.length ? [...bins, ...(existing ? [existing] : [])].join(path.delimiter) : existing`.

<details>
<summary>Details & Provenance (`explore.ts:L719-L729`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/explore.ts:719-729` (offsets `35436..35910`, hash `1623eddd4f19`)

</details>

### `resolveViteServeCommand` (exported function)

- **Inputs:** `root: string`, `script: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `scripts` to `manifest(root).scripts`.
2. **If** `!scripts || scripts[`pre${script}`] !== undefined || scripts[`post${script}`] !…`:
   1. Returns `undefined`.
3. Sets `raw` to `scripts[script]`.
4. **If** `typeof raw !== "string"`:
   1. Returns `undefined`.
5. Stores as `trimmed`: Calls `raw.trim()`.
6. **If** `/[;&|<>()$`\r\n"']/.test(trimmed)`:
   1. Returns `undefined`.
7. Stores as `match`: Calls `/^(?:(?:pnpm\s+exec|npx)\s+)?vite(?:\s+(.*))?$/.exec(trimmed)`.
8. **If** `!match`:
   1. Returns `undefined`.
9. Stores as `viteBin`: Calls `findBin("vite", root)`.
10. **If** `!viteBin`:
   1. Returns `undefined`.
11. Stores as `quotedBin`: Calls `quoteCommandBin(viteBin)`.
12. **If** `!quotedBin`:
   1. Returns `undefined`.
13. Sets `rest` to `match[1]?.trim() ?? ""`.
14. Sets `isPlainDev` to `!rest || (/^--(?:host|port|strictPort|open|clearScreen)\b/.test(rest) && !/(?:^|\s)…`.
15. **If** `isPlainDev && isFreshDist(root)`:
   1. Returns ``${quotedBin} preview --host 127.0.0.1 --port 0 --strictPort=false``.
16. Returns `rest ? `${quotedBin} ${rest}` : quotedBin`.

<details>
<summary>Details & Provenance (`explore.ts:L731-L750`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/explore.ts:731-750` (offsets `35912..36971`, hash `01349b389afe`)

</details>

### `answering` (function)

- **Author intent (jsdoc):** `origin` at the loopback address that first answers it over HTTP, or nothing if none does within `ANSWERS_WITHIN` or before `ended`. `localhost` names both 127.0.0.1 and [::1], and Chrome tries [::1] first: a server listening on 127.0.0.1 alone is reached through `localhost` only while no other process holds its port on [::1].
- **Inputs:** `origin: string`, `ended: Promise<unknown>`, `cancelled?: AbortSignal`, `launch?: { url?: string; readyPath?: string }`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. Sets `at` to `(host: string) => Object.assign(new URL(origin), { hostname: host }).href`.
2. Sets `addresses` to `new URL(origin).hostname === "localhost" ? ["127.0.0.1", "[::1]"].map(at) : [origin]`.
3. Sets `done` to `new AbortController()`.
4. **[Opaque expression]** `void ended.then(() => done.abort())` (`explore.ts:L761`).
5. Stores as `signal`: Calls `AbortSignal.any([done.signal, AbortSignal.timeout(launch?.url ? SAYS_WHERE_WITHIN : ANS…`.
6. Sets `answers` to `async (address: string) => { for (;;) { try { const probe = launch?.readyPath ? new…`.
7. **Runs protected scope** with failure handling:
   1. Returns result of: Awaits `Promise.any(addresses.map(answers))`.
   **On failure** (`any exception`):
      1. Returns `undefined`.
   **Always afterwards (finally):**
      1. Calls `done.abort()`.

<details>
<summary>Details & Provenance (`explore.ts:L757-L780`, status: partial)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/explore.ts:757-780` (offsets `37319..38617`, hash `04466827135e`)

</details>

### `resolveDirectPythonCommand` (function)

- **Inputs:** `command: string`, `root: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `trimmed`: Calls `command.trim()`.
2. **If** `/[;&|<>()$`\r\n"']/.test(trimmed)`:
   1. Returns `undefined`.
3. Stores as `match`: Calls `/^((?:[A-Za-z_][A-Za-z0-9_]*=\S+\s+)*)uv\s+run(?:\s+--no-sync)?\s+(python3?|uvicorn)\s+…`.
4. **If** `!match`:
   1. Returns `undefined`.
5. Sets `[, envPrefix, tool, rest]` to `match`.
6. Stores as `binDir`: Calls `path.join(root, ".venv", process.platform === "win32" ? "Scripts" : "bin")`.
7. Sets `candidates` to `process.platform === "win32" ? [`${tool}.exe`] : tool === "python" ? ["python", "py…`.
8. Stores as `exe`: Calls `candidates.map((name) => path.join(binDir, name)).find((candidate) => fs.existsSync(can…`.
9. **If** `!exe`:
   1. Returns `undefined`.
10. Stores as `quoted`: Calls `quoteCommandBin(exe)`.
11. Returns `quoted ? `${envPrefix}${quoted} ${rest}` : undefined`.

<details>
<summary>Details & Provenance (`explore.ts:L782-L796`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/explore.ts:782-796` (offsets `38619..39468`, hash `da5ceab3e413`)

</details>

### `served` (exported function)

- **Author intent (jsdoc):** Run the package's app script or configured explore command until it serves, explore it, and stop it.
- **Inputs:** `root: string`, `launch: { command: string; script?: "start" | "dev"; ur…`, `checking: string`, `explore: (origin: string) => Promise<T>`, `onFailed: (failed: Extract<Explored, { kind: "failed" }>)…`, `signal?: AbortSignal`
- **Contract (declared/inferred):** Asynchronously returns `Promise<T>`

**Execution sequence:**
1. **If** `signal?.aborted`:
   1. Returns result of: Calls `onFailed({ kind: "failed", why: "aborted", output: "" })`.
2. Sets `command` to `launch.command`.
3. Sets `directVite` to `launch.script ? resolveViteServeCommand(root, launch.script) : undefined`.
4. Sets `directPython` to `!directVite ? resolveDirectPythonCommand(launch.command, root) : undefined`.
5. Sets `directCargo` to `!directVite && !directPython ? await resolveDirectCargoCommand(launch.command, root…`.
6. Sets `env` to `{ ...process.env, FORCE_COLOR: "0", NO_COLOR: "1", BROWSER: "none", SPEC_TESTS: che…`.
7. Stores as `app`: Calls `startGroup(directVite ?? directPython ?? directCargo ?? launch.command, root, env)`.
8. Calls `app.child.stdin.end()`.
9. Sets `said` to `[]`.
10. Sets `error` to `undefined`.
11. Sets `readers` to `[]`.
12. Sets `onAbort` to `() => { void app.stop(); }`.
13. Calls `signal?.addEventListener("abort", onAbort, { once: true })`.
14. **Ensures cleanup afterwards** around:
   1. Sets `origin` to `new Promise<string | undefined>((resolve) => { if (signal?.aborted) { resolve(undef…`.
   2. **If** `signal?.aborted`:
      1. Returns result of: Calls `onFailed({ kind: "failed", why: "aborted", output: "" })`.
   3. **If** `!origin`:
      1. Returns result of: Calls `onFailed({ kind: "failed", why: `\`${command}\` printed no http://localhost address ${e…`.
   4. Stores as `answered`: Awaits `answering(origin, app.closed, signal, launch)`. *(callee intent: `origin` at the loopback address that first answers it over HTTP, or nothing if none does within `ANSWERS_WITHIN` or before `ended`. `localhost` names both 127.0.0.1 and [::1], and Chrome tries [::1] first: a server listening on 127.0.0.1 alone is reached through `localhost` only while no other process holds its port on [::1].)*
   5. **If** `signal?.aborted`:
      1. Returns result of: Calls `onFailed({ kind: "failed", why: "aborted", output: "" })`.
   6. **If** `!answered`:
      1. Sets `readiness` to `launch.url || launch.readyPath ? `did not become ready at ${new URL(launch.readyPat…`.
      2. Sets `until` to `app.child.exitCode === null ? `within ${(launch.url ? SAYS_WHERE_WITHIN : ANSWERS_W…`.
      3. Sets `hint` to `launch.url ? "serve the page at the configured address and make its readiness endpo…`.
      4. Returns result of: Calls `onFailed({ kind: "failed", why: `\`${command}\` ${readiness} ${until}: ${hint}`, output…`.
   7. Returns result of: Awaits `explore(answered)`. *(callee intent: The explore stage of the package `directory`, checked from `checking`: nothing if it has no page. A trace saved by an earlier failure is replayed first; then the page is explored for the profile's time. A pass is remembered until what the page reads (`pageInputs`), the installed Bombadil and the packages it loads, or the script change.)*
   **Always afterwards (finally):**
      1. Calls `signal?.removeEventListener("abort", onAbort)`.
      2. **Loops (for-of)** over `const reader of readers`:
         1. Closes `reader`.
      3. Awaits `app.stop()`.

<details>
<summary>Details & Provenance (`explore.ts:L799-L854`, status: explained)</summary>

- Raw return type: `Promise<T>`
- Source span: `packages/vibestack/src/explore.ts:799-854` (offsets `39578..43368`, hash `7bc3456a7cf6`)

</details>

### `explore` (exported function)

- **Author intent (jsdoc):** The explore stage of the package `directory`, checked from `checking`: nothing if it has no page. A trace saved by an earlier failure is replayed first; then the page is explored for the profile's time. A pass is remembered until what the page reads (`pageInputs`), the installed Bombadil and the packages it loads, or the script change.
- **Inputs:** `directory: string`, `remember: Remember`, `mode: TestProfile`, `checking: string`, `options?: { findBombadil?: (root: string) => string | und…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Reported<"explore" | "skipped">[]>`

**Execution sequence:**
1. Sets `signal` to `options?.signal`.
2. **If** `signal?.aborted`:
   1. Returns `[]`.
3. Stores as `root`: Calls `path.resolve(directory)`.
4. Stores as `plan`: Calls `resolveExplorePlan(root, checking, options?.owner)`.
5. **If** `!plan`:
   1. Returns `[]`.
6. Sets `{ page, specFile }` to `plan`.
7. Sets `platform` to ``${process.platform}-${process.arch}``.
8. **If** `!PLATFORMS.includes(platform)`:
   1. Returns `[[true, "skipped", `explore of ${page}: Bombadil runs on ${PLATFORMS.join(", ")}, not ${p…`.
9. Stores as `bombadilExe`: Calls `(options?.findBombadil ?? ((dir: string) => findBombadilBin(dir, path.resolve(checking)…`.
10. **If** `!bombadilExe`:
   1. Returns `[[true, "skipped", `explore of ${page}: ${MISSING_BOMBADIL_MESSAGE}`]]`.
11. **If** `!plan.command && !plan.url`:
   1. Sets `why` to `plan.isTsLike ? `${page} is a page, and package.json has no start or dev script tha…`.
   2. Returns `[[false, "explore", why, "", page]]`.
12. Stores as `saved`: Calls `path.join(root, SAVED)`.
13. Sets `commandLabel` to `plan.command ?? plan.url!`.
14. Sets `specification` to `specFile && fs.existsSync(path.join(root, specFile)) ? specFile : "Bombadil's defau…`.
15. Sets `broke` to `(r: Extract<Explored, { kind: "broke" }>, how: string): Reported<"explore"> => [fal…`.
16. Sets `failed` to `(r: Extract<Explored, { kind: "failed" }>): Reported<"explore"> => [false, "explore…`.
17. Sets `drop` to `() => { fs.rmSync(saved, { recursive: true, force: true }); for (const dir of [path…`.
18. Stores as `resolved`: Calls `fs.realpathSync(path.resolve(checking))`.
19. Sets `scratch` to `undefined`.
20. Sets `ensureScratch` to `() => scratch ??= fs.mkdtempSync(path.join(os.tmpdir(), "spec-explore-"))`.
21. Stores as `{ explore: seconds }`: Calls `profile(mode)`.
22. Sets `launch` to `plan.command ? { command: plan.command, script: plan.script, url: plan.url, readyPa…`.
23. Sets `handleFresh` to `(fresh: Explored, output: string): Reported<"explore"> => { if (fresh.kind === "bro…`.
24. Sets `runFresh` to `async (existingOrigin?: string): Promise<Reported<"explore">> => { const work = ens…`.
25. Sets `runRemembered` to `async (existingOrigin?: string): Promise<Reported<"explore">> => { if (!launch || p…`.
26. **Ensures cleanup afterwards** around:
   1. **If** `fs.existsSync(saved)`:
      1. Stores as `work`: Calls `ensureScratch()`.
      2. Stores as `tmpDir`: Calls `path.join(work, "tmp")`.
      3. Sets `replayOnOrigin` to `async (origin: string): Promise<Reported<"explore">[]> => { const again = await bom…`.
      4. **If** `!launch && plan.url`:
         1. Returns result of: Awaits `replayOnOrigin(plan.url)`.
      5. Returns result of: Awaits `served<Reported<"explore">[]>( root, launch!, resolved, replayOnOrigin, (f) => [failed(…`. *(callee intent: Run the package's app script or configured explore command until it serves, explore it, and stop it.)*
   2. Returns `[await runRemembered()]`.
   **Always afterwards (finally):**
      1. **If** `scratch`:
         1. Calls `fs.rmSync(scratch, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`explore.ts:L861-L960`, status: explained)</summary>

- Raw return type: `Promise<Reported<"explore" | "skipped">[]>`
- Source span: `packages/vibestack/src/explore.ts:861-960` (offsets `43725..50175`, hash `b76e3f2e6b8d`)

</details>
