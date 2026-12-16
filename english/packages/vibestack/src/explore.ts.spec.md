# explore.ts

*Source: [packages/vibestack/src/explore.ts](../../../../packages/vibestack/src/explore.ts) · TypeScript · rev `11c565fd1ca5`*

## Types & Contracts

- **`ExplorePlan`** *(interface)* — readonly `owner: ResolvedOwnerConfig`, readonly `isTsLike: boolean`, readonly `page: string`, readonly `specFile?: string`, readonly `command?: string`, readonly `script?: "start" | "dev"`, readonly `url?: string`, readonly `readyPath?: string` · [explore.ts:33–42](../../../../packages/vibestack/src/explore.ts#L33-L42)
- **`Explored`** *(type)* — | { kind: "held"; actions: number } | { kind: "broke"; properties: string[]; report: string } | { kind: "diverged"; out… · [explore.ts:44–48](../../../../packages/vibestack/src/explore.ts#L44-L48)

## Behavior

### `pageOf(root)`

*Takes `root: string`; returns `string | undefined`.*

Returns `fs.existsSync(path.join(root, "index.html")) ? "index.html" : filesUnder(root, "src").fin…`.

*Source: [explore.ts:50–52](../../../../packages/vibestack/src/explore.ts#L50-L52)*

### `checkedOnly(file)`

A package's files that only its checks or tooling read: tests, docs, lint/test configs, stories, drivers, traces, counterexamples, contracts, proofs and spec/.

*Takes `file: string`; returns `boolean`.*

Returns `isTestFile(file) || /^(?:vitest|eslint|knip|stylelint|playwright)\.(?:config|workspace)\.…`.

*Source: [explore.ts:55–58](../../../../packages/vibestack/src/explore.ts#L55-L58)*

### `isFile(file)`

*Takes `file: string`.*

- Tries to returns the result of `fs.statSync(file).isFile()`; if that fails, returns `false`.

*Source: [explore.ts:66](../../../../packages/vibestack/src/explore.ts#L66)*

### `makeWorkspaceLookup(realPath)`

The workspace package `name` as seen from `from`: its directory, or nothing for a package installed from a registry or not installed.

*Takes `realPath: (target: string) => string`; returns `{ lookup: (from: string, name: string) => string | undefined; indexAncestors: (startDir: string) => void; couldExist: (name: string) => boolean; }`.*

- Computes `dirEntries` as `new Map<string, Set<string> | null>()`.
- Computes `scopeEntries` as `new Map<string, Set<string> | null>()`.
- Computes `indexedAncestors` as `new Set<string>()`.
- Computes `knownTop` as `new Set<string>()`.
- Computes `knownScoped` as `new Set<string>()`.
- Computes `resolvedEntry` as `new Map<string, string | null>()`.
- Computes `readDirSet` as `(dir: string, cache: Map<string, Set<string> | null>) => { let entries = cache.get(…`.
- Computes `indexAncestors` as `(startDir: string) => { for (let dir = startDir; ; dir = path.dirname(dir)) { if (i…`.
- Computes `couldExist` as `(name: string) => (name.startsWith("@") ? knownScoped.has(name) : knownTop.has(name…`.
- Computes `hasEntry` as `(dir: string, name: string): boolean => { const nm = path.join(dir, "node_modules")…`.
- Computes `lookup` as `(from: string, name: string): string | undefined => { const startDir = path.dirname…`.
- Returns `{ lookup, indexAncestors, couldExist }`.

*Source: [explore.ts:69–139](../../../../packages/vibestack/src/explore.ts#L69-L139)*

### `offered(dir, subpath?)`

*Takes `dir: string`, `subpath: string`; returns `string[]`.*

- Calls `manifest(dir)` (as `pkg`).
- Computes `leaves` as `(value: unknown): string[] => typeof value === "string" ? [value] : value && typeof…`.
- Computes `matchedExport` as `subpath && pkg.exports && typeof pkg.exports === "object" && !Array.isArray(pkg.exp…`.
- Computes `entries` as `matchedExport !== undefined ? leaves(matchedExport) : leaves([pkg.exports, pkg.main…`.
- If `entries.length` is missing or false, returns the result of `dependencyFiles(dir, (file) => !file.startsWith("spec/")).map((file) => path.join(dir, …`.
- Returns the result of `entries.flatMap((entry) => { const wildcard = entry.indexOf("*"); if (wildcard === -1) …`.

*Source: [explore.ts:144–163](../../../../packages/vibestack/src/explore.ts#L144-L163)*

### `isVitePublicBase(from, literal)`

The literal public base in Vite's exported configuration names a URL.

*Takes `from: string`, `literal: RegExpMatchArray`; returns `boolean`.*

- Returns `false` if `literal.input` is missing or false.
- Calls `tsApi()` (as `ts`).
- Calls `ts.createSourceFile(from, literal.input, ts.ScriptTarget.Latest, false)` (as `source`).
- Computes `exported` as `source.statements.find(ts.isExportAssignment)?.expression`.
- Computes `config` as `exported`.
- **If** `exported` and `ts.isCallExpression(exported)` and `ts.isIdentifier(exported.expression)`:
  - Computes `callee` as `exported.expression.text`.
  - Calls `source.statements.some((stmt) => { if (!ts.isImportDeclaration(stmt) || !ts.isStringLit…` (as `isViteConfig`).
  - If `isViteConfig`, updates `config = exported.arguments[0]`.
- Returns `!!config && ts.isObjectLiteralExpression(config) && config.properties.some((prop) => ts.i…`.

*Source: [explore.ts:166–183](../../../../packages/vibestack/src/explore.ts#L166-L183)*

### `reachableScriptBodies(scripts, launch?)`

What the page of the package at `root` reads, which its exploration is remembered under: the package's files but those only its checks read; each file its code or its scripts name by a path, and each directory, which Tailwind scans as text, where it lies in `project`, the project being checked, or in a package the page reads; what each workspace package its code imports, or its scripts run, offers; and, in turn, what those name, the generated modules it imports among them, or all of them where its code names none, as through an alias. A page that runs one of these tools may run any of them, as Studio's does, and reads the code of them all, as the stages do (cache.ts). An unbounded enclosing directory has no reusable fingerprint.

*Takes `scripts: Readonly<Record<string, string>>`, `launch: { readonly script?: "start" | "dev"; readonly c…`; returns `string[]`.*

- If `launch` is missing or false or `launch.script` is missing or false and `launch.command` is missing or false, returns the result of `Object.values(scripts).map(String)`.
- Computes `seen` as `new Set<string>()`.
- Computes `bodies` as `[]`.
- Computes `queue` as `[]`.
- Computes `enqueue` as `(name: string) => { if (seen.has(name) || !Object.hasOwn(scripts, name)) return; se…`.
- **If** `launch.script`:
  - Calls `enqueue(launch.script)`.
- **Otherwise:**
  - **If** `launch.command`:
    - Calls `bodies.push(launch.command)`.
    - Calls `queue.push(launch.command)`.
- Calls `Object.keys(scripts)` (as `scriptNames`).
- **For queue.length > 0:**
  - Calls `queue.pop()` (as `body`).
  - **For const name of scriptNames:**
    - If `seen` already contains `name`, reads `continue;`.
    - Calls `name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")` (as `escaped`).
    - If `new RegExp(`(?:^|[\\s'"\`/(=,;])(?:run\\s+(?:-\\w+\\s+)*)?${escaped}(?:$|[\\s'"\`),;&|])`).test(body)`, calls `enqueue(name)`.
- Returns `bodies`.

*Source: [explore.ts:194–230](../../../../packages/vibestack/src/explore.ts#L194-L230)*

### `pageInputsInfo(root, mode, project?, launch?)`

*Takes `root: string`, `mode: TestProfile`, `project: string`, `launch: { readonly script?: "start" | "dev"; readonly c…`; returns `{ fingerprint: string; runsTools: boolean; } | undefined`.*

- Calls `currentCheckMemo()` (as `memo`).
- Computes `memoKey` as `memo ? `${path.resolve(root)}\0${mode}\0${project === undefined ? "" : path.resolve…`.
- If `memoKey` and `memo!.pageInputs.has(memoKey)`, returns the result of `memo!.pageInputs.get(memoKey)`.
- Computes `realCache` as `new Map<string, string>()`.
- Computes `realPath` as `(target: string): string => { let resolved = realCache.get(target); if (resolved ==…`.
- Calls `realPath(root)` (as `base`).
- Computes `top` as `project === undefined ? undefined : realPath(project)`.
- Calls `makeWorkspaceLookup(realPath)` — The workspace package `name` as seen from `from`: its directory, or nothing for a package installed from a registry or not installed. (as `{ lookup: workspacePackage, indexAncest…`).
- Calls `indexAncestors(base)`.
- Computes `fileKind` as `new Map<string, "file" | "dir" | "other">()`.
- Computes `statKind` as `(target: string): "file" | "dir" | "other" => { let kind = fileKind.get(target); if…`.
- Computes `checkFile` as `(file: string) => statKind(file) === "file"`.
- Computes `checkDirectory` as `(dir: string) => statKind(dir) === "dir"`.
- Computes `reads` as `new Map<string, boolean>()`.
- Computes `readDigests` as `new Map<string, string>()`.
- Computes `queue` as `[]`.
- Computes `read` as `(file: string, runs: boolean) => { if (reads.has(file) && (reads.get(file) || !runs…`.
- Computes `packages` as `new Set([base])`.
- Computes `withinScope` as `(target: string) => top === undefined || [top, ...packages].some((dir) => { const r…`.
- Computes `found` as `new Map<string, string | undefined>()`.
- Computes `offeredKeys` as `new Set<string>()`.
- Computes `offer` as `(dir: string, subpath?: string) => { const narrow = subpath && manifest(dir).name =…`.
- Computes `complete` as `true`.
- Computes `untrackedLinks` as `new Set<string>()`.
- Computes `onSymlink` as `(file: string) => { untrackedLinks.add(path.join(base, file)); }`.
- Computes `follow` as `(from: string, name: string, quoted?: RegExpMatchArray, allowBare = true) => { cons…`.
- **For const file of packageFiles(base, (file) => !checkedOnly(file) &…:**
  - Calls `read(path.join(base, file), true)`.
- Calls `manifest(base)` (as `own`).
- Computes `words` as `new Set(reachableScriptBodies(own.scripts ?? {}, launch).flatMap((script) => script…`.
- **For const word of words:**
  - If `word.startsWith("./")` or `word.startsWith("../")`, calls `follow(path.join(base, "package.json"), word)`.
- **For const name of Object.keys({ ...own.dependencies, ...own.devDepe…:**
  - Calls `workspacePackage(path.join(base, "package.json"), name)` (as `dir`).
  - Computes `{ bin }` as `dir ? manifest(dir) : {}`.
  - If `dir` and `(typeof bin === "string" ? [name.split("/").pop()!] : Object.keys(bin ?? {})).some((command) => words.has(command))`, calls `offer(dir)`.
- Computes `tools` as `new Set(toolScripts().map((tool) => realPath(tool)))`.
- Calls `otherToolBuild()` (as `other`).
- Computes `built` as `other?.scripts ?? new Set<string>()`.
- Computes `isRuntimeTool` as `(file: string) => RUNTIME_TOOL_RE.test(file.replaceAll("\\", "/"))`.
- Computes `isTool` as `(file: string) => (tools.has(file) || built.has(file)) && !isRuntimeTool(file)`.
- Computes `next` as `0`.
- Computes `walk` as `() => { for (; complete && next < queue.length; next++) { const target = queue[next…`.
- Calls `walk()`.
- **If** `complete` is missing or false:
  - If `memoKey`, saves `memoKey` in `memo!.pageInputs`.
  - Returns `undefined`.
- Calls `path.join(base, "gen")` (as `gen`).
- **If** `checkDirectory(gen)` and `![...reads.keys()].some((file) => path.dirname(file) === gen)`:
  - **For const e of fs.readdirSync(gen, { withFileTypes: true }):**
    - If `e.isFile()` and `!e.name.endsWith(".qnt")`, calls `read(path.join(gen, e.name), true)`.
  - Calls `walk()`.
- **If** `complete` is missing or false or `untrackedLinks.size`:
  - If `memoKey`, saves `memoKey` in `memo!.pageInputs`.
  - Returns `undefined`.
- Calls `[...built].some((tool) => !isRuntimeTool(tool) && reads.has(tool))` (as `runsBuilt`).
- Computes `builtBytes` as `runsBuilt ? other!.digest() : undefined`.
- **If** `runsBuilt` and `builtBytes` is missing:
  - If `memoKey`, saves `memoKey` in `memo!.pageInputs`.
  - Returns `undefined`.
- Computes `runsTools` as `runsBuilt || [...tools].some((tool) => !isRuntimeTool(tool) && reads.has(tool))`.
- Calls `createHash("sha256").update(JSON.stringify(["page-v3", pageEnvironment(), process.versi…` (as `hash`).
- **For const [name, file] of [...reads.keys()].filter((file) => !isTool(file))…:**
  - Calls `hash.update(`${name}\0${readDigests.get(file) ?? fileDigest(file)}\0`)`.
- Calls `packageManager(root)` (as `{ lock }`).
- If `lock`, calls `hash.update(lockSliceDigest(lock, [...packages]))`.
- Computes `result` as `{ fingerprint: hash.digest("hex"), runsTools }`.
- If `memoKey`, saves `memoKey` in `memo!.pageInputs`.
- Returns `result`.

*Source: [explore.ts:232–426](../../../../packages/vibestack/src/explore.ts#L232-L426)*

### `pageInputs(root, mode, project?)`

*Takes `root: string`, `mode: TestProfile`, `project: string`; returns `string | undefined`.*

Returns `pageInputsInfo(root, mode, project)?.fingerprint`.

*Source: [explore.ts:428–430](../../../../packages/vibestack/src/explore.ts#L428-L430)*

### `explored(status, stdout, stderr, replay)`

What a run of Bombadil found, from its exit status and what it printed: an exploration that took no action held nothing, and a replay that could not follow its trace has diverged from the page.

*Takes `status: number`, `stdout: string`, `stderr: string`, `replay: boolean`; returns `Explored`.*

- Calls ``${stdout}\n${stderr}`.replace(COLOUR, "").split("\n")` (as `lines`).
- Calls `lines.filter((l) => /^\d\d:\d\d\.\d{3} /.test(l))` (as `actions`).
- Calls `lines.filter((l) => l.trim()).slice(-40).join("\n")` (as `tail`).
- Computes `overlay` as `actions.filter((l) => /content: "[^"]*node_modules\/[^"]*:\d+:\d+"\)$/.test(l)).len…`.
- Returns `{ kind: "failed", why: "the page showed a build error, not the app: Bombadil clicked thro…` if `replay` is missing or false and `overlay` exceeds `0` and `overlay * 2` is at least `actions.length`.
- Returns `{ kind: "held", actions: actions.length }` if `status` is `0` and `replay` or `actions.length`.
- Returns `{ kind: "failed", why: "Bombadil took no action: Chrome took the whole time to start, or …` if `status` is `0`.
- Calls `lines.flatMap((l) => l.match(/^(\S+) was violated:$/)?.slice(1) ?? [])` (as `properties`).
- **If** `status` is `2` and `properties.length`:
  - Calls `lines.findIndex((l) => /^\S+ was violated:$/.test(l))` (as `from`).
  - Calls `lines.findIndex((l, i) => i > from && /^(?:Test|Reproduction) finished/.test(l))` (as `to`).
  - Calls `lines.slice(from, to < 0 ? undefined : to).join("\n").trim()` (as `violations`).
  - Calls `actions.slice(-15)` (as `last`).
  - Computes `before` as `actions.length > last.length ? [`… ${actions.length - last.length} actions before t…`.
  - Returns `{ kind: "broke", properties, report: [...before, ...last, ...last.length ? [""] : [], vio…`.
- Returns `{ kind: "failed", why: `Bombadil found no Chromium: run \`${vibestackCommand("doctor --in…` if `/failed to locate chromium/.test(tail)`.
- Returns `{ kind: "diverged", output: tail }` if `replay` and `/reproduction and original test diverged!/.test(tail)`.
- Returns `{ kind: "failed", why: /stalled/i.test(tail) ? "the browser stalled while Bombadil explor…`.

*Source: [explore.ts:436–458](../../../../packages/vibestack/src/explore.ts#L436-L458)*

### `MISSING_BOMBADIL_MESSAGE`

*Returns `"@antithesishq/bombadil is not installed (add it to devDependencies to enable browser exploration)"`.*

Computes `MISSING_BOMBADIL_MESSAGE` as `"@antithesishq/bombadil is not installed (add it to devDependencies to enable brows…`.

*Source: [explore.ts:460–461](../../../../packages/vibestack/src/explore.ts#L460-L461)*

### `findBombadilBin(ownerDir, projectDir)`

*Takes `ownerDir: string`, `projectDir: string`; returns `string | undefined`.*

Returns `findBin("bombadil", ownerDir) ?? (projectDir !== ownerDir ? findBin("bombadil", projectDi…`.

*Source: [explore.ts:463–467](../../../../packages/vibestack/src/explore.ts#L463-L467)*

### `resolveExplorePlan(directory, checking, ownerOverride?)`

*Takes `directory: string`, `checking: string`, `ownerOverride: ResolvedOwnerConfig`; returns `ExplorePlan | undefined`.*

- Calls `path.resolve(directory)` (as `ownerDir`).
- Calls `path.resolve(checking)` (as `projectDir`).
- Computes `owner` as `undefined`.
- **If** `ownerOverride`:
  - Updates `owner = ownerOverride`.
- **Otherwise:**
  - Calls `path.relative(projectDir, ownerDir).split(path.sep).join("/")` (as `rel`).
  - Computes `within` as `rel !== ".." && !rel.startsWith("../") && !path.isAbsolute(rel)`.
  - Updates `owner = within ? ownerConfigFor(projectDir, rel === "." ? "" : rel)…`.
- Computes `isTsLike` as `owner.lang === "vibelang" || owner.lang === "ts"`.
- Computes `exploreCfg` as `owner.explore`.
- Computes `studioDev` as `undefined`.
- Tries to updates `studioDev = loadConfig(projectDir).studio.dev`; if that fails, updates `studioDev = undefined`.
- Computes `page` as `exploreCfg?.page ?? pageOf(ownerDir) ?? (!isTsLike ? NON_TS_PAGE_CANDIDATES.find((c…`.
- Returns `undefined` if `page` is missing or false.
- Computes `specFile` as `exploreCfg?.spec ?? (isFile(path.join(ownerDir, SPECIFICATION)) ? SPECIFICATION : i…`.
- Computes `script` as `undefined`.
- Computes `command` as `undefined`.
- **If** `exploreCfg?.command`:
  - Updates `command = exploreCfg.command`.
- **Otherwise:**
  - **If** `isTsLike` is missing or false and `owner.stages.explore` is "auto" and `!exploreCfg?.url` and `studioDev`:
    - Updates `command = studioDev`.
  - **Otherwise:**
    - **If** `isTsLike`:
      - Updates `script = appScript(ownerDir)`.
      - If `script`, updates `command = `${packageManager(ownerDir).name} run ${script}``.
- Returns `{ owner, isTsLike, page, ...(specFile ? { specFile } : {}), ...(command ? { command } : {…`.

*Source: [explore.ts:469–522](../../../../packages/vibestack/src/explore.ts#L469-L522)*

### `isExploreExcludedPath(relPosix)`

*Takes `relPosix: string`; returns `boolean`.*

Calls `relPosix.replaceAll("\\", "/").replace(/^(?:\.\/)+/, "")` (as `norm`), then returns `/(?:^|\/)tests\/.*\.rs$/.test(norm) || /(?:^|\/)bin\/driver[^/]*\.rs$/.test(norm) || /(?:…`.

*Source: [explore.ts:537–546](../../../../packages/vibestack/src/explore.ts#L537-L546)*

### `nonTsExploreInputs(ownerDir, plan, mode)`

*Takes `ownerDir: string`, `plan: ExplorePlan`, `mode: TestProfile`; returns `string | undefined`.*

- Calls `getTarget(plan.owner.lang)` (as `backend`).
- Calls `backend?.exploreFingerprint?.(ownerDir, mode)` (as `compiled`).
- Returns `undefined` if `backend?.exploreFingerprint` or `plan.owner.lang` is "rust" and `compiled` is missing or false.
- Computes `skipDirs` as `new Set<string>([...EXPLORE_SKIP_DIRS, ...(backend?.ignoreDirs ?? [])])`.
- Computes `manifests` as `new Set<string>([ ...EXPLORE_MANIFEST_NAMES, ...(backend?.manifestFiles ?? []), ...…`.
- Computes `exts` as `new Set<string>([ ".rs", ".py", ".pyi", ".sol", ".swift", ".kt", ".html", ".htm", "…`.
- Calls `createHash("sha256").update(JSON.stringify([ "explore-polyglot-v3", compiled, targetEnv…` (as `hash`).
- Computes `files` as `new Set<string>()`.
- Computes `linked` as `false`.
- Calls `collectOwnerFiles( ownerDir, skipDirs, (name) => manifests.has(name) || exts.has(path.e…` (as `collected`).
- Returns `undefined` if `linked`.
- **For const abs of collected:**
  - Calls `path.relative(ownerDir, abs).split(path.sep).join("/")` (as `rel`).
  - If `isExploreExcludedPath(rel)`, reads `continue;`.
  - Calls `files.add(abs)`.
- **If** `plan.specFile`:
  - Calls `path.join(ownerDir, plan.specFile)` (as `absSpec`).
  - If `isFile(absSpec)`, calls `files.add(absSpec)`.
- **If** `plan.page` and `!/^https?:\/\//.test(plan.page)` and `!plan.page.startsWith("/")`:
  - Calls `path.join(ownerDir, plan.page)` (as `absPage`).
  - **If** `isFile(absPage)`:
    - Calls `files.add(absPage)`.
    - Calls `path.dirname(absPage)` (as `pageDir`).
    - Calls `path.relative(ownerDir, pageDir).split(path.sep).join("/")` (as `relPageDir`).
    - **If** `relPageDir` and `relPageDir` is not "." and `!relPageDir.startsWith("..")`:
      - **For const rel of filesUnder(ownerDir, relPageDir):**
        - Calls `path.join(ownerDir, rel)` (as `abs`).
        - If `isFile(abs)`, calls `files.add(abs)`.
- **For const sub of ["static", "templates", "public", "web"]:**
  - Calls `path.join(ownerDir, sub)` (as `subDir`).
  - **If** `fs.statSync(subDir, { throwIfNoEntry: false })?.isDirectory()`:
    - **For const rel of filesUnder(ownerDir, sub):**
      - Calls `path.join(ownerDir, rel)` (as `abs`).
      - If `isFile(abs)`, calls `files.add(abs)`.
- Returns `undefined` if `files.size` is missing or false.
- **For const file of [...files].sort():**
  - Calls `hash.update(`${path.relative(ownerDir, file).split(path.sep).join("/")}\0${fileDigest(f…`.
- Returns the result of `hash.digest("hex")`.

*Source: [explore.ts:548–623](../../../../packages/vibestack/src/explore.ts#L548-L623)*

### `bombadil(root, bombadilExe, origin, how, output, tmpDir, specFile?, signal?)`

One `bombadil browser test` of `origin`: a bounded exploration, or the replay of a saved trace.

*Takes `root: string`, `bombadilExe: string`, `origin: string`, `how: { seconds: number } | { reproduce: string }`, `output: string`, `tmpDir: string`, `specFile: string`, `signal: AbortSignal`; asynchronously returns `Promise<Explored>`.*

- Returns `{ kind: "failed", why: "aborted", output: "" }` if `signal?.aborted`.
- Computes `specification` as `specFile && fs.existsSync(path.join(root, specFile)) ? [specFile] : []`.
- Computes `args` as `["browser", "test", origin, ...specification, "--headless", "--no-sandbox", "--inst…`.
- Computes `browser` as `undefined`.
- Tries to updates `browser = await chromiumForExplore()`; if that fails, returns `{ kind: "failed", why: error instanceof Error ? error.message : String(error), output: ""…`.
- Returns `{ kind: "failed", why: "aborted", output: "" }` if `signal?.aborted`.
- Calls `fs.mkdirSync(tmpDir, { recursive: true })`.
- Awaits `exec(bombadilExe, args, root, { ...process.env, NO_COLOR: "1", TMPDIR: tmpDir, TMP: tmp…` (as `r`).
- Returns `r.stopped ? { kind: "failed", why: r.stopped, output: `${r.stdout}${r.stderr}`.trim().spl…`.

*Source: [explore.ts:626–638](../../../../packages/vibestack/src/explore.ts#L626-L638)*

### `newestMtimeIn(dir, limitMs)`

*Takes `dir: string`, `limitMs: number`; returns `boolean`.*

- Calls `fs.statSync(dir, { throwIfNoEntry: false })` (as `dirStat`).
- Returns `false` if `dirStat` and `dirStat.mtimeMs` exceeds `limitMs`.
- Computes `entries` as `undefined`.
- Tries to updates `entries = fs.readdirSync(dir, { withFileTypes: true })`; if that fails, returns `true`.
- **For const entry of entries:**
  - If `entry.name` is "node_modules" or `entry.name` is "dist" or `entry.name` is ".cache" or `entry.name` is ".spec-cache" or `entry.name` is ".turbo", reads `continue;`.
  - Calls `path.join(dir, entry.name)` (as `full`).
  - Returns `false` if `entry.isSymbolicLink()`.
  - **If** `entry.isDirectory()`:
    - Returns `false` if `!newestMtimeIn(full, limitMs)`.
  - **Otherwise:**
    - **If** `entry.isFile()`:
      - Calls `fs.statSync(full, { throwIfNoEntry: false })` (as `stat`).
      - Returns `false` if `stat` and `stat.mtimeMs` exceeds `limitMs`.
- Returns `true`.

*Source: [explore.ts:640–657](../../../../packages/vibestack/src/explore.ts#L640-L657)*

### `viteConfigHasDevHooks(root)`

*Takes `root: string`; returns `boolean`.*

- **For const name of ["vite.config.ts", "vite.config.js", "vite.config…:**
  - Calls `path.join(root, name)` (as `full`).
  - **Tries the following:**
    - Calls `fs.readFileSync(full, "utf8")` (as `text`).
    - Returns `true` if `/\b(?:proxy|configureServer)\b/.test(text)`.
    **On failure:** handles it with ``.
- Returns `false`.

*Source: [explore.ts:659–668](../../../../packages/vibestack/src/explore.ts#L659-L668)*

### `previewReceipt(root)`

*Takes `root: string`.*

Returns the result of `path.join(root, ".cache", "vite-preview.json")`.

*Source: [explore.ts:670](../../../../packages/vibestack/src/explore.ts#L670)*

### `previewKey(root, inputs)`

*Takes `root: string`, `inputs: string`; returns `string`.*

Returns the result of `JSON.stringify([inputs, hashAssetDirectory(path.join(root, "dist")).hash])`.

*Source: [explore.ts:672–674](../../../../packages/vibestack/src/explore.ts#L672-L674)*

### `recordPreviewBuild(root, before)`

*Takes `root: string`, `before: string`.*

If `isFile(path.join(root, "dist", "index.html"))` and `before` is `pageInputs(root)`, calls `writeWhole(previewReceipt(root), previewKey(root, before))`.

*Source: [explore.ts:676–680](../../../../packages/vibestack/src/explore.ts#L676-L680)*

### `isFreshDist(root)`

*Takes `root: string`; returns `boolean`.*

- Returns `false` if `process.env.VIBESTACK_EXPLORE_DEV` is "1".
- Returns `false` if `viteConfigHasDevHooks(root)`.
- Calls `path.join(root, "dist", "index.html")` (as `distIndex`).
- Calls `fs.statSync(distIndex, { throwIfNoEntry: false })` (as `distStat`).
- Returns `false` if `!distStat?.isFile()` or `!isFile(previewReceipt(root))`.
- Computes `distMtime` as `distStat.mtimeMs`.
- **For const name of ["index.html", "package.json", "tsconfig.json", "…:**
  - Calls `fs.statSync(path.join(root, name), { throwIfNoEntry: false })` (as `stat`).
  - Returns `false` if `stat` and `stat.mtimeMs` exceeds `distMtime`.
- Calls `packageManager(root)` (as `{ lock }`).
- **If** `lock`:
  - Calls `fs.statSync(lock, { throwIfNoEntry: false })` (as `lockStat`).
  - Returns `false` if `lockStat` and `lockStat.mtimeMs` exceeds `distMtime`.
- **For const subdir of ["src", "gen", "public"]:**
  - Calls `path.join(root, subdir)` (as `full`).
  - Returns `false` if `fs.existsSync(full)` and `!newestMtimeIn(full, distMtime)`.
- **For const { directory, name } of workspacePackages(root):**
  - If `name` is ".", reads `continue;`.
  - Calls `fs.statSync(path.join(directory, "package.json"), { throwIfNoEntry: false })` (as `pkgStat`).
  - Returns `false` if `pkgStat` and `pkgStat.mtimeMs` exceeds `distMtime`.
  - **For const subdir of ["src", "dist", "gen", "generated"]:**
    - Calls `path.join(directory, subdir)` (as `full`).
    - Returns `false` if `fs.existsSync(full)` and `!newestMtimeIn(full, distMtime)`.
- **Tries the following:**
  - Calls `pageInputs(root)` (as `inputs`).
  - Returns `inputs !== undefined && fs.readFileSync(previewReceipt(root), "utf8") === previewKey(root…`.
  **On failure:**
    - Returns `false`.

*Source: [explore.ts:682–717](../../../../packages/vibestack/src/explore.ts#L682-L717)*

### `nodeBinPath(root)`

*Takes `root: string`; returns `string`.*

- Computes `bins` as `[]`.
- **For let dir = path.resolve(root); ; dir = path.dirname(dir):**
  - Calls `path.join(dir, "node_modules", ".bin")` (as `candidate`).
  - If `fs.existsSync(candidate)`, calls `bins.push(candidate)`.
  - Calls `path.dirname(dir)` (as `parent`).
  - If `parent` is `dir`, reads `break;`.
- Computes `existing` as `process.env.PATH ?? ""`.
- Returns `bins.length ? [...bins, ...(existing ? [existing] : [])].join(path.delimiter) : existing`.

*Source: [explore.ts:719–729](../../../../packages/vibestack/src/explore.ts#L719-L729)*

### `resolveViteServeCommand(root, script)`

*Takes `root: string`, `script: string`; returns `string | undefined`.*

- Computes `scripts` as `manifest(root).scripts`.
- Returns `undefined` if `scripts` is missing or false or `scripts[`pre${script}`]` is not `undefined` or `scripts[`post${script}`]` is not `undefined`.
- Computes `raw` as `scripts[script]`.
- Returns `undefined` if `raw` is not a string.
- Calls `raw.trim()` (as `trimmed`).
- Returns `undefined` if `/[;&|<>()$`\r\n"']/.test(trimmed)`.
- Calls `/^(?:(?:pnpm\s+exec|npx)\s+)?vite(?:\s+(.*))?$/.exec(trimmed)` (as `match`).
- Returns `undefined` if `match` is missing or false.
- Calls `findBin("vite", root)` (as `viteBin`).
- Returns `undefined` if `viteBin` is missing or false.
- Calls `quoteCommandBin(viteBin)` (as `quotedBin`).
- Returns `undefined` if `quotedBin` is missing or false.
- Computes `rest` as `match[1]?.trim() ?? ""`.
- Computes `isPlainDev` as `!rest || (/^--(?:host|port|strictPort|open|clearScreen)\b/.test(rest) && !/(?:^|\s)…`.
- Returns ``${quotedBin} preview --host 127.0.0.1 --port 0 --strictPort=false`` if `isPlainDev` and `isFreshDist(root)`.
- Returns `rest ? `${quotedBin} ${rest}` : quotedBin`.

*Source: [explore.ts:731–750](../../../../packages/vibestack/src/explore.ts#L731-L750)*

### `answering(origin, ended, cancelled?, launch?)`

`origin` at the loopback address that first answers it over HTTP, or nothing if none does within `ANSWERS_WITHIN` or before `ended`. `localhost` names both 127.0.0.1 and [::1], and Chrome tries [::1] first: a server listening on 127.0.0.1 alone is reached through `localhost` only while no other process holds its port on [::1].

*Takes `origin: string`, `ended: Promise<unknown>`, `cancelled: AbortSignal`, `launch: { url?: string; readyPath?: string }`; asynchronously returns `Promise<string | undefined>`.*

- Computes `at` as `(host: string) => Object.assign(new URL(origin), { hostname: host }).href`.
- Computes `addresses` as `new URL(origin).hostname === "localhost" ? ["127.0.0.1", "[::1]"].map(at) : [origin]`.
- Computes `done` as `new AbortController()`.
- Reads `void ended.then(() => done.abort())`.
- Calls `AbortSignal.any([done.signal, AbortSignal.timeout(launch?.url ? SAYS_WHERE_WITHIN : ANS…` (as `signal`).
- Computes `answers` as `async (address: string) => { for (;;) { try { const probe = launch?.readyPath ? new…`.
- **Tries the following:**
  - Returns the result of `Promise.any(addresses.map(answers))`.
  **On failure:**
    - Returns `undefined`.
  **Always afterwards:** calls `done.abort()`.

*Source: [explore.ts:757–780](../../../../packages/vibestack/src/explore.ts#L757-L780)*

### `resolveDirectPythonCommand(command, root)`

*Takes `command: string`, `root: string`; returns `string | undefined`.*

- Calls `command.trim()` (as `trimmed`).
- Returns `undefined` if `/[;&|<>()$`\r\n"']/.test(trimmed)`.
- Calls `/^((?:[A-Za-z_][A-Za-z0-9_]*=\S+\s+)*)uv\s+run(?:\s+--no-sync)?\s+(python3?|uvicorn)\s+…` (as `match`).
- Returns `undefined` if `match` is missing or false.
- Computes `[, envPrefix, tool, rest]` as `match`.
- Calls `path.join(root, ".venv", process.platform === "win32" ? "Scripts" : "bin")` (as `binDir`).
- Computes `candidates` as `process.platform === "win32" ? [`${tool}.exe`] : tool === "python" ? ["python", "py…`.
- Calls `candidates.map((name) => path.join(binDir, name)).find((candidate) => fs.existsSync(can…` (as `exe`).
- Returns `undefined` if `exe` is missing or false.
- Calls `quoteCommandBin(exe)` (as `quoted`).
- Returns `quoted ? `${envPrefix}${quoted} ${rest}` : undefined`.

*Source: [explore.ts:782–796](../../../../packages/vibestack/src/explore.ts#L782-L796)*

### `served(root, launch, checking, explore, onFailed, signal?)`

Run the package's app script or configured explore command until it serves, explore it, and stop it.

*Takes `root: string`, `launch: { command: string; script?: "start" | "dev"; ur…`, `checking: string`, `explore: (origin: string) => Promise<T>`, `onFailed: (failed: Extract<Explored, { kind: "failed" }>)…`, `signal: AbortSignal`; asynchronously returns `Promise<T>`.*

- If `signal?.aborted`, returns the result of `onFailed({ kind: "failed", why: "aborted", output: "" })`.
- Computes `command` as `launch.command`.
- Computes `directVite` as `launch.script ? resolveViteServeCommand(root, launch.script) : undefined`.
- Computes `directPython` as `!directVite ? resolveDirectPythonCommand(launch.command, root) : undefined`.
- Computes `directCargo` as `!directVite && !directPython ? await resolveDirectCargoCommand(launch.command, root…`.
- Computes `env` as `{ ...process.env, FORCE_COLOR: "0", NO_COLOR: "1", BROWSER: "none", SPEC_TESTS: che…`.
- Calls `startGroup(directVite ?? directPython ?? directCargo ?? launch.command, root, env)` (as `app`).
- Calls `app.child.stdin.end()`.
- Computes `said` as `[]`.
- Computes `error` as `undefined`.
- Computes `readers` as `[]`.
- Computes `onAbort` as `() => { void app.stop(); }`.
- Calls `signal?.addEventListener("abort", onAbort, { once: true })`.
- **Runs with guaranteed cleanup:**
  - Computes `origin` as `new Promise<string | undefined>((resolve) => { if (signal?.aborted) { resolve(undef…`.
  - If `signal?.aborted`, returns the result of `onFailed({ kind: "failed", why: "aborted", output: "" })`.
  - If `origin` is missing or false, returns the result of `onFailed({ kind: "failed", why: `\`${command}\` printed no http://localhost address ${e…`.
  - Awaits `answering(origin, app.closed, signal, launch)` — `origin` at the loopback address that first answers it over HTTP, or nothing if none does within `ANSWERS_WITHIN` or before `ended`. `localhost` names both 127.0.0.1 and [::1], and Chrome tries [::1] first: a server listening on 127.0.0.1 alone is reached through `localhost` only while no other process holds its port on [::1]. (as `answered`).
  - If `signal?.aborted`, returns the result of `onFailed({ kind: "failed", why: "aborted", output: "" })`.
  - **If** `answered` is missing or false:
    - Computes `readiness` as `launch.url || launch.readyPath ? `did not become ready at ${new URL(launch.readyPat…`.
    - Computes `until` as `app.child.exitCode === null ? `within ${(launch.url ? SAYS_WHERE_WITHIN : ANSWERS_W…`.
    - Computes `hint` as `launch.url ? "serve the page at the configured address and make its readiness endpo…`.
    - Returns the result of `onFailed({ kind: "failed", why: `\`${command}\` ${readiness} ${until}: ${hint}`, output…`.
  - Returns the result of `explore(answered)` — The explore stage of the package `directory`, checked from `checking`: nothing if it has no page. A trace saved by an earlier failure is replayed first; then the page is explored for the profile's time. A pass is remembered until what the page reads (`pageInputs`), the installed Bombadil and the packages it loads, or the script change..
  **Always afterwards:**
    - Calls `signal?.removeEventListener("abort", onAbort)`.
    - **For const reader of readers:**
      - Closes `reader`.
    - Awaits `app.stop()`.

*Source: [explore.ts:799–854](../../../../packages/vibestack/src/explore.ts#L799-L854)*

### `explore(directory, remember, mode, checking, options?)`

The explore stage of the package `directory`, checked from `checking`: nothing if it has no page. A trace saved by an earlier failure is replayed first; then the page is explored for the profile's time. A pass is remembered until what the page reads (`pageInputs`), the installed Bombadil and the packages it loads, or the script change.

*Takes `directory: string`, `remember: Remember`, `mode: TestProfile`, `checking: string`, `options: { findBombadil?: (root: string) => string | und…`; asynchronously returns `Promise<Reported<"explore" | "skipped">[]>`.*

- Computes `signal` as `options?.signal`.
- Returns `[]` if `signal?.aborted`.
- Calls `path.resolve(directory)` (as `root`).
- Calls `resolveExplorePlan(root, checking, options?.owner)` (as `plan`).
- Returns `[]` if `plan` is missing or false.
- Computes `{ page, specFile }` as `plan`.
- Computes `platform` as ``${process.platform}-${process.arch}``.
- Returns `[[true, "skipped", `explore of ${page}: Bombadil runs on ${PLATFORMS.join(", ")}, not ${p…` if `!PLATFORMS.includes(platform)`.
- Calls `(options?.findBombadil ?? ((dir: string) => findBombadilBin(dir, path.resolve(checking)…` (as `bombadilExe`).
- Returns `[[true, "skipped", `explore of ${page}: ${MISSING_BOMBADIL_MESSAGE}`]]` if `bombadilExe` is missing or false.
- **If** `plan.command` is missing or false and `plan.url` is missing or false:
  - Computes `why` as `plan.isTsLike ? `${page} is a page, and package.json has no start or dev script tha…`.
  - Returns `[[false, "explore", why, "", page]]`.
- Calls `path.join(root, SAVED)` (as `saved`).
- Computes `commandLabel` as `plan.command ?? plan.url!`.
- Computes `specification` as `specFile && fs.existsSync(path.join(root, specFile)) ? specFile : "Bombadil's defau…`.
- Computes `broke` as `(r: Extract<Explored, { kind: "broke" }>, how: string): Reported<"explore"> => [fal…`.
- Computes `failed` as `(r: Extract<Explored, { kind: "failed" }>): Reported<"explore"> => [false, "explore…`.
- Computes `drop` as `() => { fs.rmSync(saved, { recursive: true, force: true }); for (const dir of [path…`.
- Calls `fs.realpathSync(path.resolve(checking))` (as `resolved`).
- Computes `scratch` as `undefined`.
- Computes `ensureScratch` as `() => scratch ??= fs.mkdtempSync(path.join(os.tmpdir(), "spec-explore-"))`.
- Calls `profile(mode)` (as `{ explore: seconds }`).
- Computes `launch` as `plan.command ? { command: plan.command, script: plan.script, url: plan.url, readyPa…`.
- Computes `handleFresh` as `(fresh: Explored, output: string): Reported<"explore"> => { if (fresh.kind === "bro…`.
- Computes `runFresh` as `async (existingOrigin?: string): Promise<Reported<"explore">> => { const work = ens…`.
- Computes `runRemembered` as `async (existingOrigin?: string): Promise<Reported<"explore">> => { if (!launch || p…`.
- **Runs with guaranteed cleanup:**
  - **If** `fs.existsSync(saved)`:
    - Calls `ensureScratch()` (as `work`).
    - Calls `path.join(work, "tmp")` (as `tmpDir`).
    - Computes `replayOnOrigin` as `async (origin: string): Promise<Reported<"explore">[]> => { const again = await bom…`.
    - If `launch` is missing or false and `plan.url`, returns the result of `replayOnOrigin(plan.url)`.
    - Returns the result of `served<Reported<"explore">[]>( root, launch!, resolved, replayOnOrigin, (f) => [failed(…` — Run the package's app script or configured explore command until it serves, explore it, and stop it..
  - Returns `[await runRemembered()]`.
  **Always afterwards:** if `scratch`, calls `fs.rmSync(scratch, { recursive: true, force: true })`.

*Source: [explore.ts:861–960](../../../../packages/vibestack/src/explore.ts#L861-L960)*
