# explore.ts

*Source: [packages/vibestack/src/explore.ts](../../../../packages/vibestack/src/explore.ts) · TypeScript · rev `11c565fd1ca5`*

## Types & Contracts

- **`ExplorePlan`** *(interface)* — readonly `owner: ResolvedOwnerConfig`, readonly `isTsLike: boolean`, readonly `page: string`, readonly `specFile?: string`, readonly `command?: string`, readonly `script?: "start" | "dev"`, readonly `url?: string`, readonly `readyPath?: string` · [explore.ts:33–42](../../../../packages/vibestack/src/explore.ts#L33-L42)
- **`Explored`** *(type)* — { kind: "held"; actions: number } | { kind: "broke"; properties: string[]; report: string } | { kind: "diverged"; output: string } | { kind: "failed"; why: string; output: string } · [explore.ts:44–48](../../../../packages/vibestack/src/explore.ts#L44-L48)

## Behavior

### `pageOf(root)`

*Takes `root` (`string`); returns `string | undefined`.*

Returns `fs.existsSync(path.join(root, "index.html")) ? "index.html" : filesUnder(root, "src").fin…`.

*Source: [explore.ts:50–52](../../../../packages/vibestack/src/explore.ts#L50-L52)*

### `checkedOnly(file)`

A package's files that only its checks or tooling read: tests, docs, lint/test configs, stories, drivers, traces, counterexamples, contracts, proofs and spec/.

*Takes `file` (`string`); returns `boolean`.*

Returns `isTestFile(file) || /^(?:vitest|eslint|knip|stylelint|playwright)\.(?:config|workspace)\.…`.

*Source: [explore.ts:55–58](../../../../packages/vibestack/src/explore.ts#L55-L58)*

### `isFile(file)`

*Takes `file` (`string`).*

- Tries to returns the result of `fs.statSync(file).isFile()`; if that fails, returns `false`.

*Source: [explore.ts:66](../../../../packages/vibestack/src/explore.ts#L66)*

### `makeWorkspaceLookup(realPath)`

The workspace package `name` as seen from `from`: its directory, or nothing for a package installed from a registry or not installed.

*Takes `realPath` (`(target: string) => string`); returns `{ lookup: (from: string, name: string) => string | undefined; indexAncestors: (startDir: string) => void; couldExist: (name: string) => boolean; }`.*

- Sets `dirEntries` to `new Map<string, Set<string> | null>()`.
- Sets `scopeEntries` to `new Map<string, Set<string> | null>()`.
- Sets `indexedAncestors` to `new Set<string>()`.
- Sets `knownTop` to `new Set<string>()`.
- Sets `knownScoped` to `new Set<string>()`.
- Sets `resolvedEntry` to `new Map<string, string | null>()`.
- Sets `readDirSet` to `(dir: string, cache: Map<string, Set<string> | null>) => { let entries = cache.get(…`.
- Sets `indexAncestors` to `(startDir: string) => { for (let dir = startDir; ; dir = path.dirname(dir)) { if (i…`.
- Sets `couldExist` to `(name: string) => (name.startsWith("@") ? knownScoped.has(name) : knownTop.has(name…`.
- Sets `hasEntry` to `(dir: string, name: string): boolean => { const nm = path.join(dir, "node_modules")…`.
- Sets `lookup` to `(from: string, name: string): string | undefined => { const startDir = path.dirname…`.
- Returns `{ lookup, indexAncestors, couldExist }`.

*Source: [explore.ts:69–139](../../../../packages/vibestack/src/explore.ts#L69-L139)*

### `offered(dir, subpath?)`

*Takes `dir` (`string`) and optional `subpath` (`string`); returns `string[]`.*

- Calls `manifest(dir)` (as `pkg`).
- Sets `leaves` to `[value]` when `(value: unknown): string[] => typeof value === "string"`, otherwise `value && typeof…`.
- Sets `matchedExport` to `subpath && pkg.exports && typeof pkg.exports === "object" && !Array.isArray(pkg.exp…`.
- Sets `entries` to `leaves(matchedExport)` when `matchedExport` is present, otherwise `leaves([pkg.exports, pkg.main…`.
- If `entries.length` is missing or false, returns the result of `dependencyFiles(dir, (file) => !file.startsWith("spec/")).map((file) => path.join(dir, …`.
- Returns the result of `entries.flatMap((entry) => { const wildcard = entry.indexOf("*"); if (wildcard === -1) …`.

*Source: [explore.ts:144–163](../../../../packages/vibestack/src/explore.ts#L144-L163)*

### `isVitePublicBase(from, literal)`

The literal public base in Vite's exported configuration names a URL.

*Takes `from` (`string`) and `literal` (`RegExpMatchArray`); returns `boolean`.*

- Returns `false` if `literal.input` is missing or false.
- Calls `tsApi()` (as `ts`).
- Calls `ts.createSourceFile(from, literal.input, ts.ScriptTarget.Latest, false)` (as `source`).
- Sets `exported` to `source.statements.find(ts.isExportAssignment)?.expression`.
- Sets `config` to `exported`.
- **If** `exported` and `ts.isCallExpression(exported)` and `ts.isIdentifier(exported.expression)`:
  - Sets `callee` to `exported.expression.text`.
  - Calls `source.statements.some((stmt) => { if (!ts.isImportDeclaration(stmt) || !ts.isStringLit…` (as `isViteConfig`).
  - If `isViteConfig`, updates `config = exported.arguments[0]`.
- Returns `!!config && ts.isObjectLiteralExpression(config) && config.properties.some((prop) => ts.i…`.

*Source: [explore.ts:166–183](../../../../packages/vibestack/src/explore.ts#L166-L183)*

### `reachableScriptBodies(scripts, launch?)`

What the page of the package at `root` reads, which its exploration is remembered under: the package's files but those only its checks read; each file its code or its scripts name by a path, and each directory, which Tailwind scans as text, where it lies in `project`, the project being checked, or in a package the page reads; what each workspace package its code imports, or its scripts run, offers; and, in turn, what those name, the generated modules it imports among them, or all of them where its code names none, as through an alias. A page that runs one of these tools may run any of them, as Studio's does, and reads the code of them all, as the stages do (cache.ts). An unbounded enclosing directory has no reusable fingerprint.

*Takes `scripts` (`Readonly<Record<string, string>>`) and optional `launch` (`{ readonly script?: "start" | "dev"; readonly command?: str…`); returns `string[]`.*

- If `launch` is missing or false or `launch.script` is missing or false and `launch.command` is missing or false, returns the result of `Object.values(scripts).map(String)`.
- Sets `seen` to `new Set<string>()`.
- Sets `bodies` to `[]`.
- Sets `queue` to `[]`.
- Sets `enqueue` to `(name: string) => { if (seen.has(name) || !Object.hasOwn(scripts, name)) return; se…`.
- **If** `launch.script`:
  - Calls `enqueue(launch.script)`.
- **Otherwise:**
  - **If** `launch.command`:
    - Appends `launch.command` to `bodies`.
    - Appends `launch.command` to `queue`.
- Calls `Object.keys(scripts)` (as `scriptNames`).
- **For queue.length > 0:**
  - Calls `queue.pop()` (as `body`).
  - **For each `name` in `scriptNames`:**
    - If `seen` already contains `name`, skips to the next iteration.
    - Calls `name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")` (as `escaped`).
    - If `new RegExp(`(?:^|[\\s'"\`/(=,;])(?:run\\s+(?:-\\w+\\s+)*)?${escaped}(?:$|[\\s'"\`),;&|])`).test(body)`, calls `enqueue(name)`.
- Returns `bodies`.

*Source: [explore.ts:194–230](../../../../packages/vibestack/src/explore.ts#L194-L230)*

### `pageInputsInfo(root, mode?, project?, launch?)`

*Takes `root` (`string`), optional `mode` (`TestProfile`), optional `project` (`string`), and optional `launch` (`{ readonly script?: "start" | "dev"; readonly command?: str…`); returns `{ fingerprint: string; runsTools: boolean; } | undefined`.*

- Calls `currentCheckMemo()` (as `memo`).
- Sets `memoKey` to `memo ? `${path.resolve(root)}\0${mode}\0${project === undefined ? "" : path.resolve…`.
- If `memoKey` and `memo!.pageInputs.has(memoKey)`, returns the result of `memo!.pageInputs.get(memoKey)`.
- Sets `realCache` to `new Map<string, string>()`.
- Sets `realPath` to `(target: string): string => { let resolved = realCache.get(target); if (resolved ==…`.
- Calls `realPath(root)` (as `base`).
- Sets `top` to `undefined` when `project` is missing, otherwise `realPath(project)`.
- Calls `makeWorkspaceLookup(realPath)` — The workspace package `name` as seen from `from`: its directory, or nothing for a package installed from a registry or not installed. (as `{ lookup: workspacePackage, indexAncest…`).
- Calls `indexAncestors(base)`.
- Sets `fileKind` to `new Map<string, "file" | "dir" | "other">()`.
- Sets `statKind` to `(target: string): "file" | "dir" | "other" => { let kind = fileKind.get(target); if…`.
- Sets `checkFile` to `(file: string) => statKind(file) === "file"`.
- Sets `checkDirectory` to `(dir: string) => statKind(dir) === "dir"`.
- Sets `reads` to `new Map<string, boolean>()`.
- Sets `readDigests` to `new Map<string, string>()`.
- Sets `queue` to `[]`.
- Sets `read` to `(file: string, runs: boolean) => { if (reads.has(file) && (reads.get(file) || !runs…`.
- Sets `packages` to `new Set([base])`.
- Sets `withinScope` to `(target: string) => top === undefined || [top, ...packages].some((dir) => { const r…`.
- Sets `found` to `new Map<string, string | undefined>()`.
- Sets `offeredKeys` to `new Set<string>()`.
- Sets `offer` to `(dir: string, subpath?: string) => { const narrow = subpath && manifest(dir).name =…`.
- Sets `complete` to `true`.
- Sets `untrackedLinks` to `new Set<string>()`.
- Sets `onSymlink` to `(file: string) => { untrackedLinks.add(path.join(base, file)); }`.
- Sets `follow` to `(from: string, name: string, quoted?: RegExpMatchArray, allowBare = true) => { cons…`.
- **For each `file` in `packageFiles(base, (file) => !checkedOnly(file) && !file.st…`:**
  - Calls `read(path.join(base, file), true)`.
- Calls `manifest(base)` (as `own`).
- Sets `words` to `new Set(reachableScriptBodies(own.scripts ?? {}, launch).flatMap((script) => script…`.
- **For each `word` in `words`:**
  - If `word` starts with `"./"` or `word` starts with `"../"`, calls `follow(path.join(base, "package.json"), word)`.
- **For each `name` in `Object.keys({ ...own.dependencies, ...own.devDependencies })`:**
  - Calls `workspacePackage(path.join(base, "package.json"), name)` (as `dir`).
  - Sets `{ bin }` to `manifest(dir)` when `dir`, otherwise `{}`.
  - If `dir` and `(typeof bin === "string" ? [name.split("/").pop()!] : Object.keys(bin ?? {})).some((command) => words.has(command))`, calls `offer(dir)`.
- Sets `tools` to `new Set(toolScripts().map((tool) => realPath(tool)))`.
- Calls `otherToolBuild()` (as `other`).
- Sets `built` to `other?.scripts ?? new Set<string>()`.
- Sets `isRuntimeTool` to `(file: string) => RUNTIME_TOOL_RE.test(file.replaceAll("\\", "/"))`.
- Sets `isTool` to `(file: string) => (tools.has(file) || built.has(file)) && !isRuntimeTool(file)`.
- Sets `next` to `0`.
- Sets `walk` to `() => { for (; complete && next < queue.length; next++) { const target = queue[next…`.
- Calls `walk()`.
- **If** `complete` is missing or false:
  - If `memoKey`, saves `memoKey` in `memo!.pageInputs`.
  - Returns `undefined`.
- Calls `path.join(base, "gen")` (as `gen`).
- **If** `checkDirectory(gen)` and `![...reads.keys()].some((file) => path.dirname(file) === gen)`:
  - **For each `e` in `fs.readdirSync(gen, { withFileTypes: true })`:**
    - If `e.isFile()` and `e.name` does not end with `".qnt"`, calls `read(path.join(gen, e.name), true)`.
  - Calls `walk()`.
- **If** `complete` is missing or false or `untrackedLinks.size`:
  - If `memoKey`, saves `memoKey` in `memo!.pageInputs`.
  - Returns `undefined`.
- Calls `[...built].some((tool) => !isRuntimeTool(tool) && reads.has(tool))` (as `runsBuilt`).
- Sets `builtBytes` to `other!.digest()` when `runsBuilt`, otherwise `undefined`.
- **If** `runsBuilt` and `builtBytes` is missing:
  - If `memoKey`, saves `memoKey` in `memo!.pageInputs`.
  - Returns `undefined`.
- Sets `runsTools` to `runsBuilt || [...tools].some((tool) => !isRuntimeTool(tool) && reads.has(tool))`.
- Calls `createHash("sha256").update(JSON.stringify(["page-v3", pageEnvironment(), process.versi…` (as `hash`).
- **For each `[name, file]` in `[...reads.keys()].filter((file) => !isTool(file)).map((file…`:**
  - Calls `hash.update(`${name}\0${readDigests.get(file) ?? fileDigest(file)}\0`)`.
- Calls `packageManager(root)` (as `{ lock }`).
- If `lock`, calls `hash.update(lockSliceDigest(lock, [...packages]))`.
- Sets `result` to `{ fingerprint: hash.digest("hex"), runsTools }`.
- If `memoKey`, saves `memoKey` in `memo!.pageInputs`.
- Returns `result`.

*Source: [explore.ts:232–426](../../../../packages/vibestack/src/explore.ts#L232-L426)*

### `pageInputs(root, mode?, project?)`

*Takes `root` (`string`), optional `mode` (`TestProfile`), and optional `project` (`string`); returns `string | undefined`.*

Returns `pageInputsInfo(root, mode, project)?.fingerprint`.

*Source: [explore.ts:428–430](../../../../packages/vibestack/src/explore.ts#L428-L430)*

### `explored(status, stdout, stderr, replay)`

What a run of Bombadil found, from its exit status and what it printed: an exploration that took no action held nothing, and a replay that could not follow its trace has diverged from the page.

*Takes `status` (`number`), `stdout` (`string`), `stderr` (`string`), and `replay` (`boolean`); returns `Explored`.*

- Calls ``${stdout}\n${stderr}`.replace(COLOUR, "").split("\n")` (as `lines`).
- Calls `lines.filter((l) => /^\d\d:\d\d\.\d{3} /.test(l))` (as `actions`).
- Calls `lines.filter((l) => l.trim()).slice(-40).join("\n")` (as `tail`).
- Sets `overlay` to `actions.filter((l) => /content: "[^"]*node_modules\/[^"]*:\d+:\d+"\)$/.test(l)).len…`.
- Returns `{ kind: "failed", why: "the page showed a build error, not the app: Bombadil clicked thro…` if `replay` is missing or false and `overlay` exceeds `0` and `overlay * 2` is at least `actions.length`.
- Returns `{ kind: "held", actions: actions.length }` if `status` is `0` and `replay` or `actions.length`.
- Returns `{ kind: "failed", why: "Bombadil took no action: Chrome took the whole time to start, or …` if `status` is `0`.
- Calls `lines.flatMap((l) => l.match(/^(\S+) was violated:$/)?.slice(1) ?? [])` (as `properties`).
- **If** `status` is `2` and `properties.length`:
  - Finds the index in `lines` ((l) => /^\S+ was violated:$/.test(l)) (as `from`).
  - Finds the index in `lines` ((l, i) => i > from && /^(?:Test|Reproduction) finished/.tes…) (as `to`).
  - Calls `lines.slice(from, to < 0 ? undefined : to).join("\n").trim()` (as `violations`).
  - Calls `actions.slice(-15)` (as `last`).
  - Sets `before` to `actions.length > last.length ? [`… ${actions.length - last.length} actions before t…`.
  - Returns `{ kind: "broke", properties, report: [...before, ...last, ...last.length ? [""] : [], vio…`.
- Returns `{ kind: "failed", why: `Bombadil found no Chromium: run \`${vibestackCommand("doctor --in…` if `/failed to locate chromium/.test(tail)`.
- Returns `{ kind: "diverged", output: tail }` if `replay` and `/reproduction and original test diverged!/.test(tail)`.
- Returns `{ kind: "failed", why: /stalled/i.test(tail) ? "the browser stalled while Bombadil explor…`.

*Source: [explore.ts:436–458](../../../../packages/vibestack/src/explore.ts#L436-L458)*

### `MISSING_BOMBADIL_MESSAGE`

*Returns `"@antithesishq/bombadil is not installed (add it to devDependencies to enable browser exploration)"`.*

Sets `MISSING_BOMBADIL_MESSAGE` to `"@antithesishq/bombadil is not installed (add it to devDependencies to enable brows…`.

*Source: [explore.ts:460–461](../../../../packages/vibestack/src/explore.ts#L460-L461)*

### `findBombadilBin(ownerDir, projectDir?)`

*Takes `ownerDir` (`string`) and optional `projectDir` (`string`); returns `string | undefined`.*

Returns `findBin("bombadil", ownerDir) ?? (projectDir !== ownerDir ? findBin("bombadil", projectDi…`.

*Source: [explore.ts:463–467](../../../../packages/vibestack/src/explore.ts#L463-L467)*

### `resolveExplorePlan(directory, checking?, ownerOverride?)`

*Takes `directory` (`string`), optional `checking` (`string`), and optional `ownerOverride` (`ResolvedOwnerConfig`); returns `ExplorePlan | undefined`.*

- Calls `path.resolve(directory)` (as `ownerDir`).
- Calls `path.resolve(checking)` (as `projectDir`).
- Sets `owner` to `undefined`.
- **If** `ownerOverride`:
  - Updates `owner = ownerOverride`.
- **Otherwise:**
  - Calls `path.relative(projectDir, ownerDir).split(path.sep).join("/")` (as `rel`).
  - Sets `within` to `rel !== ".." && !rel.startsWith("../") && !path.isAbsolute(rel)`.
  - Updates `owner = within ? ownerConfigFor(projectDir, rel === "." ? "" : rel)…`.
- Sets `isTsLike` to `owner.lang === "vibelang" || owner.lang === "ts"`.
- Sets `exploreCfg` to `owner.explore`.
- Sets `studioDev` to `undefined`.
- Tries to updates `studioDev = loadConfig(projectDir).studio.dev`; if that fails, updates `studioDev = undefined`.
- Sets `page` to `exploreCfg?.page ?? pageOf(ownerDir) ?? (!isTsLike ? NON_TS_PAGE_CANDIDATES.find((c…`.
- Returns `undefined` if `page` is missing or false.
- Sets `specFile` to `exploreCfg?.spec ?? (isFile(path.join(ownerDir, SPECIFICATION)) ? SPECIFICATION : i…`.
- Sets `script` to `undefined`.
- Sets `command` to `undefined`.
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

*Takes `relPosix` (`string`); returns `boolean`.*

Calls `relPosix.replaceAll("\\", "/").replace(/^(?:\.\/)+/, "")` (as `norm`), then returns `/(?:^|\/)tests\/.*\.rs$/.test(norm) || /(?:^|\/)bin\/driver[^/]*\.rs$/.test(norm) || /(?:…`.

*Source: [explore.ts:537–546](../../../../packages/vibestack/src/explore.ts#L537-L546)*

### `nonTsExploreInputs(ownerDir, plan, mode)`

*Takes `ownerDir` (`string`), `plan` (`ExplorePlan`), and `mode` (`TestProfile`); returns `string | undefined`.*

- Calls `getTarget(plan.owner.lang)` (as `backend`).
- Calls `backend?.exploreFingerprint?.(ownerDir, mode)` (as `compiled`).
- Returns `undefined` if `backend?.exploreFingerprint` or `plan.owner.lang` is "rust" and `compiled` is missing or false.
- Sets `skipDirs` to `new Set<string>([...EXPLORE_SKIP_DIRS, ...(backend?.ignoreDirs ?? [])])`.
- Sets `manifests` to `new Set<string>([ ...EXPLORE_MANIFEST_NAMES, ...(backend?.manifestFiles ?? []), ...…`.
- Sets `exts` to `new Set<string>([ ".rs", ".py", ".pyi", ".sol", ".swift", ".kt", ".html", ".htm", "…`.
- Calls `createHash("sha256").update(JSON.stringify([ "explore-polyglot-v3", compiled, targetEnv…` (as `hash`).
- Sets `files` to `new Set<string>()`.
- Sets `linked` to `false`.
- Calls `collectOwnerFiles( ownerDir, skipDirs, (name) => manifests.has(name) || exts.has(path.e…` (as `collected`).
- Returns `undefined` if `linked`.
- **For each `abs` in `collected`:**
  - Calls `path.relative(ownerDir, abs).split(path.sep).join("/")` (as `rel`).
  - If `isExploreExcludedPath(rel)`, skips to the next iteration.
  - Calls `files.add(abs)`.
- **If** `plan.specFile`:
  - Calls `path.join(ownerDir, plan.specFile)` (as `absSpec`).
  - If `isFile(absSpec)`, calls `files.add(absSpec)`.
- **If** `plan.page` and `!/^https?:\/\//.test(plan.page)` and `plan.page` does not start with `"/"`:
  - Calls `path.join(ownerDir, plan.page)` (as `absPage`).
  - **If** `isFile(absPage)`:
    - Calls `files.add(absPage)`.
    - Calls `path.dirname(absPage)` (as `pageDir`).
    - Calls `path.relative(ownerDir, pageDir).split(path.sep).join("/")` (as `relPageDir`).
    - **If** `relPageDir` and `relPageDir` is not "." and `relPageDir` does not start with `".."`:
      - **For each `rel` in `filesUnder(ownerDir, relPageDir)`:**
        - Calls `path.join(ownerDir, rel)` (as `abs`).
        - If `isFile(abs)`, calls `files.add(abs)`.
- **For each `sub` in `["static", "templates", "public", "web"]`:**
  - Calls `path.join(ownerDir, sub)` (as `subDir`).
  - **If** `fs.statSync(subDir, { throwIfNoEntry: false })?.isDirectory()`:
    - **For each `rel` in `filesUnder(ownerDir, sub)`:**
      - Calls `path.join(ownerDir, rel)` (as `abs`).
      - If `isFile(abs)`, calls `files.add(abs)`.
- Returns `undefined` if `files.size` is missing or false.
- **For each `file` in `[...files].sort()`:**
  - Calls `hash.update(`${path.relative(ownerDir, file).split(path.sep).join("/")}\0${fileDigest(f…`.
- Returns the result of `hash.digest("hex")`.

*Source: [explore.ts:548–623](../../../../packages/vibestack/src/explore.ts#L548-L623)*

### `bombadil(root, bombadilExe, origin, how, output, tmpDir, specFile?, signal?)`

One `bombadil browser test` of `origin`: a bounded exploration, or the replay of a saved trace.

*Takes `root` (`string`), `bombadilExe` (`string`), `origin` (`string`), `how` (`{ seconds: number } | { reproduce: string }`), `output` (`string`), `tmpDir` (`string`), optional `specFile` (`string`), and optional `signal` (`AbortSignal`); asynchronously returns `Promise<Explored>`.*

- Returns `{ kind: "failed", why: "aborted", output: "" }` if `signal?.aborted`.
- Sets `specification` to `[specFile]` when `specFile` and `fs.existsSync(path.join(root, specFile))`, otherwise `[]`.
- Sets `args` to `["browser", "test", origin, ...specification, "--headless", "--no-sandbox", "--inst…`.
- Sets `browser` to `undefined`.
- Tries to updates `browser = await chromiumForExplore()`; if that fails, returns `{ kind: "failed", why: error instanceof Error ? error.message : String(error), output: ""…`.
- Returns `{ kind: "failed", why: "aborted", output: "" }` if `signal?.aborted`.
- Calls `fs.mkdirSync(tmpDir, { recursive: true })`.
- Awaits `exec(bombadilExe, args, root, { ...process.env, NO_COLOR: "1", TMPDIR: tmpDir, TMP: tmp…` (as `r`).
- Returns `r.stopped ? { kind: "failed", why: r.stopped, output: `${r.stdout}${r.stderr}`.trim().spl…`.

*Source: [explore.ts:626–638](../../../../packages/vibestack/src/explore.ts#L626-L638)*

### `newestMtimeIn(dir, limitMs)`

*Takes `dir` (`string`) and `limitMs` (`number`); returns `boolean`.*

- Calls `fs.statSync(dir, { throwIfNoEntry: false })` (as `dirStat`).
- Returns `false` if `dirStat` and `dirStat.mtimeMs` exceeds `limitMs`.
- Sets `entries` to `undefined`.
- Tries to updates `entries = fs.readdirSync(dir, { withFileTypes: true })`; if that fails, returns `true`.
- **For each `entry` in `entries`:**
  - If `entry.name` is "node_modules" or `entry.name` is "dist" or `entry.name` is ".cache" or `entry.name` is ".spec-cache" or `entry.name` is ".turbo", skips to the next iteration.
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

*Takes `root` (`string`); returns `boolean`.*

- **For each `name` in `["vite.config.ts", "vite.config.js", "vite.config.mts", "vi…`:**
  - Calls `path.join(root, name)` (as `full`).
  - **Tries the following:**
    - Calls `fs.readFileSync(full, "utf8")` (as `text`).
    - Returns `true` if `/\b(?:proxy|configureServer)\b/.test(text)`.
    **On failure:** handles it with ``.
- Returns `false`.

*Source: [explore.ts:659–668](../../../../packages/vibestack/src/explore.ts#L659-L668)*

### `previewReceipt(root)`

*Takes `root` (`string`).*

Returns the result of `path.join(root, ".cache", "vite-preview.json")`.

*Source: [explore.ts:670](../../../../packages/vibestack/src/explore.ts#L670)*

### `previewKey(root, inputs)`

*Takes `root` (`string`) and `inputs` (`string`); returns `string`.*

Returns the result of `JSON.stringify([inputs, hashAssetDirectory(path.join(root, "dist")).hash])`.

*Source: [explore.ts:672–674](../../../../packages/vibestack/src/explore.ts#L672-L674)*

### `recordPreviewBuild(root, before)`

*Takes `root` (`string`) and `before` (`string`).*

If `isFile(path.join(root, "dist", "index.html"))` and `before` is `pageInputs(root)`, calls `writeWhole(previewReceipt(root), previewKey(root, before))`.

*Source: [explore.ts:676–680](../../../../packages/vibestack/src/explore.ts#L676-L680)*

### `isFreshDist(root)`

*Takes `root` (`string`); returns `boolean`.*

- Returns `false` if `process.env.VIBESTACK_EXPLORE_DEV` is "1".
- Returns `false` if `viteConfigHasDevHooks(root)`.
- Calls `path.join(root, "dist", "index.html")` (as `distIndex`).
- Calls `fs.statSync(distIndex, { throwIfNoEntry: false })` (as `distStat`).
- Returns `false` if `!distStat?.isFile()` or `!isFile(previewReceipt(root))`.
- Sets `distMtime` to `distStat.mtimeMs`.
- **For each `name` in `["index.html", "package.json", "tsconfig.json", "vite.confi…`:**
  - Calls `fs.statSync(path.join(root, name), { throwIfNoEntry: false })` (as `stat`).
  - Returns `false` if `stat` and `stat.mtimeMs` exceeds `distMtime`.
- Calls `packageManager(root)` (as `{ lock }`).
- **If** `lock`:
  - Calls `fs.statSync(lock, { throwIfNoEntry: false })` (as `lockStat`).
  - Returns `false` if `lockStat` and `lockStat.mtimeMs` exceeds `distMtime`.
- **For each `subdir` in `["src", "gen", "public"]`:**
  - Calls `path.join(root, subdir)` (as `full`).
  - Returns `false` if `fs.existsSync(full)` and `!newestMtimeIn(full, distMtime)`.
- **For each `{ directory, name }` in `workspacePackages(root)`:**
  - If `name` is ".", skips to the next iteration.
  - Calls `fs.statSync(path.join(directory, "package.json"), { throwIfNoEntry: false })` (as `pkgStat`).
  - Returns `false` if `pkgStat` and `pkgStat.mtimeMs` exceeds `distMtime`.
  - **For each `subdir` in `["src", "dist", "gen", "generated"]`:**
    - Calls `path.join(directory, subdir)` (as `full`).
    - Returns `false` if `fs.existsSync(full)` and `!newestMtimeIn(full, distMtime)`.
- **Tries the following:**
  - Calls `pageInputs(root)` (as `inputs`).
  - Returns `inputs !== undefined && fs.readFileSync(previewReceipt(root), "utf8") === previewKey(root…`.
  **On failure:**
    - Returns `false`.

*Source: [explore.ts:682–717](../../../../packages/vibestack/src/explore.ts#L682-L717)*

### `nodeBinPath(root)`

*Takes `root` (`string`); returns `string`.*

- Sets `bins` to `[]`.
- **For let dir = path.resolve(root); ; dir = path.dirname(dir):**
  - Calls `path.join(dir, "node_modules", ".bin")` (as `candidate`).
  - If `fs.existsSync(candidate)`, appends `candidate` to `bins`.
  - Calls `path.dirname(dir)` (as `parent`).
  - If `parent` is `dir`, exits the loop.
- Sets `existing` to `process.env.PATH ?? ""`.
- Returns `bins.length ? [...bins, ...(existing ? [existing] : [])].join(path.delimiter) : existing`.

*Source: [explore.ts:719–729](../../../../packages/vibestack/src/explore.ts#L719-L729)*

### `resolveViteServeCommand(root, script)`

*Takes `root` (`string`) and `script` (`string`); returns `string | undefined`.*

- Sets `scripts` to `manifest(root).scripts`.
- Returns `undefined` if `scripts` is missing or false or `scripts[`pre${script}`]` is not `undefined` or `scripts[`post${script}`]` is not `undefined`.
- Sets `raw` to `scripts[script]`.
- Returns `undefined` if `raw` is not a string.
- Calls `raw.trim()` (as `trimmed`).
- Returns `undefined` if `/[;&|<>()$`\r\n"']/.test(trimmed)`.
- Calls `/^(?:(?:pnpm\s+exec|npx)\s+)?vite(?:\s+(.*))?$/.exec(trimmed)` (as `match`).
- Returns `undefined` if `match` is missing or false.
- Calls `findBin("vite", root)` (as `viteBin`).
- Returns `undefined` if `viteBin` is missing or false.
- Calls `quoteCommandBin(viteBin)` (as `quotedBin`).
- Returns `undefined` if `quotedBin` is missing or false.
- Sets `rest` to `match[1]?.trim() ?? ""`.
- Sets `isPlainDev` to `!rest || (/^--(?:host|port|strictPort|open|clearScreen)\b/.test(rest) && !/(?:^|\s)…`.
- Returns ``${quotedBin} preview --host 127.0.0.1 --port 0 --strictPort=false`` if `isPlainDev` and `isFreshDist(root)`.
- Returns `rest ? `${quotedBin} ${rest}` : quotedBin`.

*Source: [explore.ts:731–750](../../../../packages/vibestack/src/explore.ts#L731-L750)*

### `answering(origin, ended, cancelled?, launch?)`

`origin` at the loopback address that first answers it over HTTP, or nothing if none does within `ANSWERS_WITHIN` or before `ended`. `localhost` names both 127.0.0.1 and [::1], and Chrome tries [::1] first: a server listening on 127.0.0.1 alone is reached through `localhost` only while no other process holds its port on [::1].

*Takes `origin` (`string`), `ended` (`Promise<unknown>`), optional `cancelled` (`AbortSignal`), and optional `launch` (`{ url?: string; readyPath?: string }`); asynchronously returns `Promise<string | undefined>`.*

- Sets `at` to `(host: string) => Object.assign(new URL(origin), { hostname: host }).href`.
- Sets `addresses` to `["127.0.0.1", "[::1]"].map(at)` when `new URL(origin).hostname` is "localhost", otherwise `[origin]`.
- Sets `done` to `new AbortController()`.
- Reads `void ended.then(() => done.abort())`.
- Calls `AbortSignal.any([done.signal, AbortSignal.timeout(launch?.url ? SAYS_WHERE_WITHIN : ANS…` (as `signal`).
- Sets `answers` to `async (address: string) => { for (;;) { try { const probe = launch?.readyPath ? new…`.
- **Tries the following:**
  - Returns the result of `Promise.any(addresses.map(answers))`.
  **On failure:**
    - Returns `undefined`.
  **Always afterwards:** calls `done.abort()`.

*Source: [explore.ts:757–780](../../../../packages/vibestack/src/explore.ts#L757-L780)*

### `resolveDirectPythonCommand(command, root)`

*Takes `command` (`string`) and `root` (`string`); returns `string | undefined`.*

- Calls `command.trim()` (as `trimmed`).
- Returns `undefined` if `/[;&|<>()$`\r\n"']/.test(trimmed)`.
- Calls `/^((?:[A-Za-z_][A-Za-z0-9_]*=\S+\s+)*)uv\s+run(?:\s+--no-sync)?\s+(python3?|uvicorn)\s+…` (as `match`).
- Returns `undefined` if `match` is missing or false.
- Sets `[, envPrefix, tool, rest]` to `match`.
- Calls `path.join(root, ".venv", process.platform === "win32" ? "Scripts" : "bin")` (as `binDir`).
- Sets `candidates` to `[`${tool}.exe`]` when `process.platform` is "win32", otherwise `tool === "python" ? ["python", "py…`.
- Finds the matching item in `candidates.map((name) => path.join(binDir, name))` ((candidate) => fs.existsSync(candidate)) (as `exe`).
- Returns `undefined` if `exe` is missing or false.
- Calls `quoteCommandBin(exe)` (as `quoted`).
- Returns `quoted ? `${envPrefix}${quoted} ${rest}` : undefined`.

*Source: [explore.ts:782–796](../../../../packages/vibestack/src/explore.ts#L782-L796)*

### `served(root, launch, checking, explore, onFailed, signal?)`

Run the package's app script or configured explore command until it serves, explore it, and stop it.

*Takes `root` (`string`), `launch` (`{ command: string; script?: "start" | "dev"; url?: string; …`), `checking` (`string`), `explore` (`(origin: string) => Promise<T>`), `onFailed` (`(failed: Extract<Explored, { kind: "failed" }>) => T`), and optional `signal` (`AbortSignal`); asynchronously returns `Promise<T>`.*

- If `signal?.aborted`, returns the result of `onFailed({ kind: "failed", why: "aborted", output: "" })`.
- Sets `command` to `launch.command`.
- Sets `directVite` to `resolveViteServeCommand(root, launch.script)` when `launch.script`, otherwise `undefined`.
- Sets `directPython` to `resolveDirectPythonCommand(launch.command, root)` when `directVite` is missing or false, otherwise `undefined`.
- Sets `directCargo` to `!directVite && !directPython ? await resolveDirectCargoCommand(launch.command, root…`.
- Sets `env` to `{ ...process.env, FORCE_COLOR: "0", NO_COLOR: "1", BROWSER: "none", SPEC_TESTS: che…`.
- Calls `startGroup(directVite ?? directPython ?? directCargo ?? launch.command, root, env)` (as `app`).
- Calls `app.child.stdin.end()`.
- Sets `said` to `[]`.
- Sets `error` to `undefined`.
- Sets `readers` to `[]`.
- Sets `onAbort` to `() => { void app.stop(); }`.
- Calls `signal?.addEventListener("abort", onAbort, { once: true })`.
- **Runs with guaranteed cleanup:**
  - Sets `origin` to `new Promise<string | undefined>((resolve) => { if (signal?.aborted) { resolve(undef…`.
  - If `signal?.aborted`, returns the result of `onFailed({ kind: "failed", why: "aborted", output: "" })`.
  - If `origin` is missing or false, returns the result of `onFailed({ kind: "failed", why: `\`${command}\` printed no http://localhost address ${e…`.
  - Awaits `answering(origin, app.closed, signal, launch)` — `origin` at the loopback address that first answers it over HTTP, or nothing if none does within `ANSWERS_WITHIN` or before `ended`. `localhost` names both 127.0.0.1 and [::1], and Chrome tries [::1] first: a server listening on 127.0.0.1 alone is reached through `localhost` only while no other process holds its port on [::1]. (as `answered`).
  - If `signal?.aborted`, returns the result of `onFailed({ kind: "failed", why: "aborted", output: "" })`.
  - **If** `answered` is missing or false:
    - Sets `readiness` to `launch.url || launch.readyPath ? `did not become ready at ${new URL(launch.readyPat…`.
    - Sets `until` to `app.child.exitCode === null ? `within ${(launch.url ? SAYS_WHERE_WITHIN : ANSWERS_W…`.
    - Sets `hint` to `launch.url ? "serve the page at the configured address and make its readiness endpo…`.
    - Returns the result of `onFailed({ kind: "failed", why: `\`${command}\` ${readiness} ${until}: ${hint}`, output…`.
  - Returns the result of `explore(answered)` — The explore stage of the package `directory`, checked from `checking`: nothing if it has no page. A trace saved by an earlier failure is replayed first; then the page is explored for the profile's time. A pass is remembered until what the page reads (`pageInputs`), the installed Bombadil and the packages it loads, or the script change..
  **Always afterwards:**
    - Calls `signal?.removeEventListener("abort", onAbort)`.
    - **For each `reader` in `readers`:**
      - Closes `reader`.
    - Awaits `app.stop()`.

*Source: [explore.ts:799–854](../../../../packages/vibestack/src/explore.ts#L799-L854)*

### `explore(directory, remember, mode?, checking?, options?)`

The explore stage of the package `directory`, checked from `checking`: nothing if it has no page. A trace saved by an earlier failure is replayed first; then the page is explored for the profile's time. A pass is remembered until what the page reads (`pageInputs`), the installed Bombadil and the packages it loads, or the script change.

*Takes `directory` (`string`), `remember` (`Remember`), optional `mode` (`TestProfile`), optional `checking` (`string`), and optional `options` (`{ findBombadil?: (root: string) => string | undefined; owne…`); asynchronously returns `Promise<Reported<"explore" | "skipped">[]>`.*

- Sets `signal` to `options?.signal`.
- Returns `[]` if `signal?.aborted`.
- Calls `path.resolve(directory)` (as `root`).
- Calls `resolveExplorePlan(root, checking, options?.owner)` (as `plan`).
- Returns `[]` if `plan` is missing or false.
- Sets `{ page, specFile }` to `plan`.
- Sets `platform` to ``${process.platform}-${process.arch}``.
- Returns `[[true, "skipped", `explore of ${page}: Bombadil runs on ${PLATFORMS.join(", ")}, not ${p…` if `!PLATFORMS.includes(platform)`.
- Calls `(options?.findBombadil ?? ((dir: string) => findBombadilBin(dir, path.resolve(checking)…` (as `bombadilExe`).
- Returns `[[true, "skipped", `explore of ${page}: ${MISSING_BOMBADIL_MESSAGE}`]]` if `bombadilExe` is missing or false.
- **If** `plan.command` is missing or false and `plan.url` is missing or false:
  - Sets `why` to `plan.isTsLike ? `${page} is a page, and package.json has no start or dev script tha…`.
  - Returns `[[false, "explore", why, "", page]]`.
- Calls `path.join(root, SAVED)` (as `saved`).
- Sets `commandLabel` to `plan.command ?? plan.url!`.
- Sets `specification` to `specFile` when `specFile` and `fs.existsSync(path.join(root, specFile))`, otherwise `"Bombadil's defau…`.
- Sets `broke` to `(r: Extract<Explored, { kind: "broke" }>, how: string): Reported<"explore"> => [fal…`.
- Sets `failed` to `(r: Extract<Explored, { kind: "failed" }>): Reported<"explore"> => [false, "explore…`.
- Sets `drop` to `() => { fs.rmSync(saved, { recursive: true, force: true }); for (const dir of [path…`.
- Calls `fs.realpathSync(path.resolve(checking))` (as `resolved`).
- Sets `scratch` to `undefined`.
- Sets `ensureScratch` to `() => scratch ??= fs.mkdtempSync(path.join(os.tmpdir(), "spec-explore-"))`.
- Calls `profile(mode)` (as `{ explore: seconds }`).
- Sets `launch` to `plan.command ? { command: plan.command, script: plan.script, url: plan.url, readyPa…`.
- Sets `handleFresh` to `(fresh: Explored, output: string): Reported<"explore"> => { if (fresh.kind === "bro…`.
- Sets `runFresh` to `async (existingOrigin?: string): Promise<Reported<"explore">> => { const work = ens…`.
- Sets `runRemembered` to `async (existingOrigin?: string): Promise<Reported<"explore">> => { if (!launch || p…`.
- **Runs with guaranteed cleanup:**
  - **If** `fs.existsSync(saved)`:
    - Calls `ensureScratch()` (as `work`).
    - Calls `path.join(work, "tmp")` (as `tmpDir`).
    - Sets `replayOnOrigin` to `async (origin: string): Promise<Reported<"explore">[]> => { const again = await bom…`.
    - If `launch` is missing or false and `plan.url`, returns the result of `replayOnOrigin(plan.url)`.
    - Returns the result of `served<Reported<"explore">[]>( root, launch!, resolved, replayOnOrigin, (f) => [failed(…` — Run the package's app script or configured explore command until it serves, explore it, and stop it..
  - Returns `[await runRemembered()]`.
  **Always afterwards:** if `scratch`, calls `fs.rmSync(scratch, { recursive: true, force: true })`.

*Source: [explore.ts:861–960](../../../../packages/vibestack/src/explore.ts#L861-L960)*
