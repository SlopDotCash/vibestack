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

Returns whether `isTestFile(file)` or `/^(?:vitest|eslint|knip|stylelint|playwright)\.(?:config|workspace)\.…`.

*Source: [explore.ts:55–58](../../../../packages/vibestack/src/explore.ts#L55-L58)*

### `isFile(file)`

*Takes `file` (`string`).*

- Tries to delegates to `fs.statSync(file).isFile()`; if that fails, returns false.

*Source: [explore.ts:66](../../../../packages/vibestack/src/explore.ts#L66)*

### `makeWorkspaceLookup(realPath)`

The workspace package `name` as seen from `from`: its directory, or nothing for a package installed from a registry or not installed.

*Takes `realPath` (`(target: string) => string`); returns `{ lookup: (from: string, name: string) => string | undefined; indexAncestors: (startDir: string) => void; couldExist: (name: string) => boolean; }`.*

- Sets the directory entries to whether `new Map<string, Set<string> | null>()`.
- Sets the scope entries to whether `new Map<string, Set<string> | null>()`.
- Sets the indexed ancestors to whether `new Set<string>()`.
- Sets the known top to whether `new Set<string>()`.
- Sets the known scoped to whether `new Set<string>()`.
- Sets the resolved entry to whether `new Map<string, string | null>()`.
- Sets the read directory set to `(dir: string, cache: Map<string, Set<string> | null>) => { let entries = cache.get(…`.
- Sets the index ancestors to `(startDir: string) => { for (let dir = startDir; ; dir = path.dirname(dir)) { if (i…`.
- Sets the could exist to `(name: string) => (name.startsWith("@") ? knownScoped.has(name) : knownTop.has(name…`.
- Sets the has entry to `(dir: string, name: string): boolean => { const nm = path.join(dir, "node_modules")…`.
- Sets the lookup to `(from: string, name: string): string | undefined => { const startDir = path.dirname…`.
- Returns `lookup`, `indexAncestors`, and `couldExist`.

*Source: [explore.ts:69–139](../../../../packages/vibestack/src/explore.ts#L69-L139)*

### `offered(dir, subpath?)`

*Takes `dir` (`string`) and optional `subpath` (`string`); returns `string[]`.*

- Calls `manifest(dir)`.
- Sets the leaves to `[value]` when `(value: unknown): string[] => typeof value === "string"`, otherwise whether the value exists and `typeof…`.
- Sets the matched export to whether the subpath exists and `pkg.exports` and the package's exports is an object and `!Array.isArray(pkg.exp…`.
- Sets the entries to `leaves(matchedExport)` when the matched export is present, otherwise `leaves([pkg.exports, pkg.main…`.
- If the entries' length is missing, delegates to `dependencyFiles(dir, (file) => !file.startsWith("spec/")).map((file) => path.join(dir, …`.
- Delegates to `entries.flatMap((entry) => { const wildcard = entry.indexOf("*"); if (wildcard === -1) …`.

*Source: [explore.ts:144–163](../../../../packages/vibestack/src/explore.ts#L144-L163)*

### `isVitePublicBase(from, literal)`

The literal public base in Vite's exported configuration names a URL.

*Takes `from` (`string`) and `literal` (`RegExpMatchArray`); returns `boolean`.*

- Returns false if the literal's input is missing.
- Calls `tsApi()`.
- Calls `ts.createSourceFile(from, literal.input, ts.ScriptTarget.Latest, false)`.
- Sets the exported to `source.statements.find(ts.isExportAssignment)?.expression`.
- Sets the config to the exported.
- When the exported exists and `ts.isCallExpression(exported)` and `ts.isIdentifier(exported.expression)`:
  - Sets the callee to the exported's expression text.
  - Calls `source.statements.some((stmt) => { if (!ts.isImportDeclaration(stmt) || !ts.isStringLit…`.
  - If the is vite config exists, updates the config to `exported.arguments[0]`.
- Returns `!!config && ts.isObjectLiteralExpression(config) && config.properties.some((prop) => ts.i…`.

*Source: [explore.ts:166–183](../../../../packages/vibestack/src/explore.ts#L166-L183)*

### `reachableScriptBodies(scripts, launch?)`

What the page of the package at `root` reads, which its exploration is remembered under: the package's files but those only its checks read; each file its code or its scripts name by a path, and each directory, which Tailwind scans as text, where it lies in `project`, the project being checked, or in a package the page reads; what each workspace package its code imports, or its scripts run, offers; and, in turn, what those name, the generated modules it imports among them, or all of them where its code names none, as through an alias. A page that runs one of these tools may run any of them, as Studio's does, and reads the code of them all, as the stages do (cache.ts). An unbounded enclosing directory has no reusable fingerprint.

*Takes `scripts` (`Readonly<Record<string, string>>`) and optional `launch` (`{ readonly script?: "start" | "dev"; readonly command?: str…`); returns `string[]`.*

- If the launch is missing or the launch's script is missing and the launch's command is missing, delegates to `Object.values(scripts).map(String)`.
- Sets the seen to whether `new Set<string>()`.
- Sets the bodies to an empty list.
- Sets the queue to an empty list.
- Sets the enqueue to `(name: string) => { if (seen.has(name) || !Object.hasOwn(scripts, name)) return; se…`.
- When `launch.script`:
  - Calls `enqueue(launch.script)`.
- Otherwise:
  - When `launch.command`:
    - Appends the launch's command to the bodies.
    - Appends the launch's command to the queue.
- Calls `Object.keys(scripts)`.
- While the queue is non-empty:
  - Calls `queue.pop()`.
  - Walks through each name in the script names:
    - When `!(seen.has(name))`:
      - Calls `name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.
      - If `new RegExp(`(?:^|[\\s'"\`/(=,;])(?:run\\s+(?:-\\w+\\s+)*)?${escaped}(?:$|[\\s'"\`),;&|])`).test(body)`, calls `enqueue(name)`.
- Returns the bodies.

*Source: [explore.ts:194–230](../../../../packages/vibestack/src/explore.ts#L194-L230)*

### `pageInputsInfo(root, mode?, project?, launch?)`

*Takes `root` (`string`), optional `mode` (`TestProfile`), optional `project` (`string`), and optional `launch` (`{ readonly script?: "start" | "dev"; readonly command?: str…`); returns `{ fingerprint: string; runsTools: boolean; } | undefined`.*

- Calls `currentCheckMemo()`.
- Sets the memo key to whether `memo ? `${path.resolve(root)}\0${mode}\0${project` is `undefined ? "" : path.resolve…`.
- If the memo key exists and `memo!.pageInputs.has(memoKey)`, delegates to `memo!.pageInputs.get(memoKey)`.
- Sets the real cache to whether `new Map<string, string>()`.
- Sets the real path to `(target: string): string => { let resolved = realCache.get(target); if (resolved ==…`.
- Calls `realPath(root)`.
- Sets the top to nothing (`undefined`) when the project is missing, otherwise `realPath(project)`.
- Calls `makeWorkspaceLookup(realPath)` (The workspace package `name` as seen from `from`: its directory, or nothing for a package installed from a registry or not installed.).
- Calls `indexAncestors(base)`.
- Sets the file kind to whether `new Map<string, "file" | "dir" | "other">()`.
- Sets the stat kind to `(target: string): "file" | "dir" | "other" => { let kind = fileKind.get(target); if…`.
- Sets the check file to (file: string) => statKind(file) === "file.
- Sets the check directory to (dir: string) => statKind(dir) === "dir.
- Sets the reads to whether `new Map<string, boolean>()`.
- Sets the read digests to whether `new Map<string, string>()`.
- Sets the queue to an empty list.
- Sets the read to `(file: string, runs: boolean) => { if (reads.has(file) && (reads.get(file) || !runs…`.
- Sets the packages to `new Set([base])`.
- Sets the within scope to `(target: string) => top === undefined || [top, ...packages].some((dir) => { const r…`.
- Sets the found to whether `new Map<string, string | undefined>()`.
- Sets the offered keys to whether `new Set<string>()`.
- Sets the offer to `(dir: string, subpath?: string) => { const narrow = subpath && manifest(dir).name =…`.
- Sets the complete to true.
- Sets the untracked links to whether `new Set<string>()`.
- Sets the on symlink to `(file: string) => { untrackedLinks.add(path.join(base, file)); }`.
- Sets the follow to `(from: string, name: string, quoted?: RegExpMatchArray, allowBare = true) => { cons…`.
- Walks through each file in `packageFiles(base, (file) => !checkedOnly(file) && !file.st…`:
  - Calls `read(path.join(base, file), true)`.
- Calls `manifest(base)`.
- Sets the words to `new Set(reachableScriptBodies(own.scripts ?? {}, launch).flatMap((script) => script…`.
- Walks through each word in the words:
  - If the word starts with "./" or the word starts with "../", calls `follow(path.join(base, "package.json"), word)`.
- Walks through each name in `Object.keys({ ...own.dependencies, ...own.devDependencies })`:
  - Calls `workspacePackage(path.join(base, "package.json"), name)`.
  - Sets `{ bin }` to `manifest(dir)` when the directory exists, otherwise an empty object.
  - If the directory exists and `(typeof bin === "string" ? [name.split("/").pop()!] : Object.keys(bin ?? {})).some((command) => words.has(command))`, calls `offer(dir)`.
- Sets the tools to `new Set(toolScripts().map((tool) => realPath(tool)))`.
- Calls `otherToolBuild()`.
- Sets the built to whether `other?.scripts ?? new Set<string>()`.
- Sets the is runtime tool to `(file: string) => RUNTIME_TOOL_RE.test(file.replaceAll("\\", "/"))`.
- Sets the is tool to `(file: string) => (tools.has(file) || built.has(file)) && !isRuntimeTool(file)`.
- Sets the next to 0.
- Sets the walk to `() => { for (; complete && next < queue.length; next++) { const target = queue[next…`.
- Calls `walk()`.
- When the complete is missing:
  - If the memo key exists, saves the memo key in `memo!.pageInputs`.
  - Returns nothing (`undefined`).
- Calls `path.join(base, "gen")`.
- When `checkDirectory(gen)` and `![...reads.keys()].some((file) => path.dirname(file) === gen)`:
  - Walks through each e in `fs.readdirSync(gen, { withFileTypes: true })`:
    - If `e.isFile()` and its name does not end with ".qnt", calls `read(path.join(gen, e.name), true)`.
  - Calls `walk()`.
- When the complete is missing or `untrackedLinks.size`:
  - If the memo key exists, saves the memo key in `memo!.pageInputs`.
  - Returns nothing (`undefined`).
- Calls `[...built].some((tool) => !isRuntimeTool(tool) && reads.has(tool))`.
- Sets the built bytes to `other!.digest()` when the runs built exists, otherwise nothing (`undefined`).
- When the runs built exists and the built bytes is missing:
  - If the memo key exists, saves the memo key in `memo!.pageInputs`.
  - Returns nothing (`undefined`).
- Sets the runs tools to `runsBuilt || [...tools].some((tool) => !isRuntimeTool(tool) && reads.has(tool))`.
- Calls `createHash("sha256").update(JSON.stringify(["page-v3", pageEnvironment(), process.versi…`.
- For each `[name, file]` in `[...reads.keys()].filter((file) => !isTool(file)).map((file…`:
  - Calls `hash.update(`${name}\0${readDigests.get(file) ?? fileDigest(file)}\0`)`.
- Calls `packageManager(root)`.
- If the lock exists, calls `hash.update(lockSliceDigest(lock, [...packages]))`.
- Sets the result to `{ fingerprint: hash.digest("hex"), runsTools }`.
- If the memo key exists, saves the memo key in `memo!.pageInputs`.
- Returns the result.

*Source: [explore.ts:232–426](../../../../packages/vibestack/src/explore.ts#L232-L426)*

### `pageInputs(root, mode?, project?)`

*Takes `root` (`string`), optional `mode` (`TestProfile`), and optional `project` (`string`); returns `string | undefined`.*

Returns `pageInputsInfo(root, mode, project)?.fingerprint`.

*Source: [explore.ts:428–430](../../../../packages/vibestack/src/explore.ts#L428-L430)*

### `explored(status, stdout, stderr, replay)`

What a run of Bombadil found, from its exit status and what it printed: an exploration that took no action held nothing, and a replay that could not follow its trace has diverged from the page.

*Takes `status` (`number`), `stdout` (`string`), `stderr` (`string`), and `replay` (`boolean`); returns `Explored`.*

- Calls ``${stdout}\n${stderr}`.replace(COLOUR, "").split("\n")`.
- Calls `lines.filter((l) => /^\d\d:\d\d\.\d{3} /.test(l))`.
- Calls `lines.filter((l) => l.trim()).slice(-40).join("\n")`.
- Sets the overlay to `actions.filter((l) => /content: "[^"]*node_modules\/[^"]*:\d+:\d+"\)$/.test(l)).len…`.
- Returns `{ kind: "failed", why: "the page showed a build error, not the app: Bombadil clicked thro…` if the replay is missing and the overlay exceeds 0 and `overlay * 2` is at least the actions' length.
- Returns `{ kind: "held", actions: actions.length }` if the status is 0 and the replay exists or `actions.length`.
- Returns `{ kind: "failed", why: "Bombadil took no action: Chrome took the whole time to start, or …` if the status is 0.
- Calls `lines.flatMap((l) => l.match(/^(\S+) was violated:$/)?.slice(1) ?? [])`.
- When the status is 2 and `properties.length`:
  - Finds the position in the lines where `/^\S+ was violated:$/.test(l)`.
  - Finds the position in the lines `(l, i) => i > from && /^(?:Test|Reproduction) finished/.tes…`.
  - Calls `lines.slice(from, to < 0 ? undefined : to).join("\n").trim()`.
  - Calls `actions.slice(-15)`.
  - Sets the before to whether the actions' length exceeds `last.length ? [`… ${actions.length - last.length} actions before t…`.
  - Returns `{ kind: "broke", properties, report: [...before, ...last, ...last.length ? [""] : [], vio…`.
- Returns `{ kind: "failed", why: `Bombadil found no Chromium: run \`${vibestackCommand("doctor --in…` if `/failed to locate chromium/.test(tail)`.
- Returns `{ kind: "diverged", output: tail }` when the replay exists and `/reproduction and original test diverged!/.test(tail)`, otherwise returns `{ kind: "failed", why: /stalled/i.test(tail) ? "the browser stalled while Bombadil explor…`.

*Source: [explore.ts:436–458](../../../../packages/vibestack/src/explore.ts#L436-L458)*

### `MISSING_BOMBADIL_MESSAGE`

*Returns `"@antithesishq/bombadil is not installed (add it to devDependencies to enable browser exploration)"`.*

Sets the missing bombadil message (`MISSING_BOMBADIL_MESSAGE`) to @antithesishq/bombadil is not installed (add it to devDependencies to enable brows….

*Source: [explore.ts:460–461](../../../../packages/vibestack/src/explore.ts#L460-L461)*

### `findBombadilBin(ownerDir, projectDir?)`

*Takes `ownerDir` (`string`) and optional `projectDir` (`string`); returns `string | undefined`.*

Returns whether `findBin("bombadil", ownerDir) ?? (projectDir` is not `ownerDir ? findBin("bombadil", projectDi…`.

*Source: [explore.ts:463–467](../../../../packages/vibestack/src/explore.ts#L463-L467)*

### `resolveExplorePlan(directory, checking?, ownerOverride?)`

*Takes `directory` (`string`), optional `checking` (`string`), and optional `ownerOverride` (`ResolvedOwnerConfig`); returns `ExplorePlan | undefined`.*

- Calls `path.resolve(directory)`.
- Calls `path.resolve(checking)`.
- Sets the owner to nothing (`undefined`).
- When the owner override exists:
  - Updates the owner to the owner override.
- Otherwise:
  - Calls `path.relative(projectDir, ownerDir).split(path.sep).join("/")`.
  - Sets the within to whether the direction is not ".." and the direction does not start with "../" and `!path.isAbsolute(rel)`.
  - Updates the owner to whether `within ? ownerConfigFor(projectDir, rel` is `"." ? "" : rel)…`.
- Sets the is ts like to owner.lang === "vibelang" || owner.lang === "ts.
- Sets the explore config to the owner's explore.
- Sets the studio dev to nothing (`undefined`).
- Tries to updates the studio dev to `loadConfig(projectDir).studio.dev`; if that fails, updates the studio dev to nothing (`undefined`).
- Sets the page to `exploreCfg?.page ?? pageOf(ownerDir) ?? (!isTsLike ? NON_TS_PAGE_CANDIDATES.find((c…`.
- Returns nothing (`undefined`) if the page is missing.
- Sets the spec file to `exploreCfg?.spec ?? (isFile(path.join(ownerDir, SPECIFICATION)) ? SPECIFICATION : i…`.
- Sets the script to nothing (`undefined`).
- Sets the command to nothing (`undefined`).
- When `exploreCfg?.command`:
  - Updates the command to the explore config's command.
- Otherwise:
  - When the is ts like is missing and the owner's stages explore is "auto" and `!exploreCfg?.url` and the studio dev exists:
    - Updates the command to the studio dev.
  - Otherwise:
    - When the is ts like exists:
      - Updates the script to `appScript(ownerDir)`.
      - If the script exists, updates the command to ``${packageManager(ownerDir).name} run ${script}``.
- Returns `{ owner, isTsLike, page, ...(specFile ? { specFile } : {}), ...(command ? { command } : {…`.

*Source: [explore.ts:469–522](../../../../packages/vibestack/src/explore.ts#L469-L522)*

### `isExploreExcludedPath(relPosix)`

*Takes `relPosix` (`string`); returns `boolean`.*

Calls `relPosix.replaceAll("\\", "/").replace(/^(?:\.\/)+/, "")`, then returns whether `/(?:^|\/)tests\/.*\.rs$/.test(norm)` or `/(?:^|\/)bin\/driver[^/]*\.rs$/.test(norm)` or `/(?:…`.

*Source: [explore.ts:537–546](../../../../packages/vibestack/src/explore.ts#L537-L546)*

### `nonTsExploreInputs(ownerDir, plan, mode)`

*Takes `ownerDir` (`string`), `plan` (`ExplorePlan`), and `mode` (`TestProfile`); returns `string | undefined`.*

- Calls `getTarget(plan.owner.lang)`.
- Calls `backend?.exploreFingerprint?.(ownerDir, mode)`.
- Returns nothing (`undefined`) if `backend?.exploreFingerprint` or the plan's owner language is "rust" and the compiled is missing.
- Sets the skip dirs to whether `new Set<string>([...EXPLORE_SKIP_DIRS, ...(backend?.ignoreDirs ?? [])])`.
- Sets the manifests to whether `new Set<string>([ ...EXPLORE_MANIFEST_NAMES, ...(backend?.manifestFiles ?? []), ...…`.
- Sets the exts to whether `new Set<string>([ ".rs", ".py", ".pyi", ".sol", ".swift", ".kt", ".html", ".htm", "…`.
- Calls `createHash("sha256").update(JSON.stringify([ "explore-polyglot-v3", compiled, targetEnv…`.
- Sets the files to whether `new Set<string>()`.
- Sets the linked to false.
- Calls `collectOwnerFiles( ownerDir, skipDirs, (name) => manifests.has(name) || exts.has(path.e…`.
- Returns nothing (`undefined`) if the linked exists.
- Walks through each abs in the collected:
  - Calls `path.relative(ownerDir, abs).split(path.sep).join("/")`.
  - If `!(isExploreExcludedPath(rel))`, adds the abs to the files.
- When `plan.specFile`:
  - Calls `path.join(ownerDir, plan.specFile)`.
  - If `isFile(absSpec)`, adds the abs spec to the files.
- When `plan.page` and `!/^https?:\/\//.test(plan.page)` and the plan's page does not start with "/":
  - Calls `path.join(ownerDir, plan.page)`.
  - When `isFile(absPage)`:
    - Adds the abs page to the files.
    - Calls `path.dirname(absPage)`.
    - Calls `path.relative(ownerDir, pageDir).split(path.sep).join("/")`.
    - When the direction page directory exists and the direction page directory is not "." and the direction page directory does not start with "..":
      - Walks through each direction in `filesUnder(ownerDir, relPageDir)`:
        - Calls `path.join(ownerDir, rel)`.
        - If `isFile(abs)`, adds the abs to the files.
- Walks through each sub in `["static", "templates", "public", "web"]`:
  - Calls `path.join(ownerDir, sub)`.
  - When `fs.statSync(subDir, { throwIfNoEntry: false })?.isDirectory()`:
    - Walks through each direction in `filesUnder(ownerDir, sub)`:
      - Calls `path.join(ownerDir, rel)`.
      - If `isFile(abs)`, adds the abs to the files.
- Returns nothing (`undefined`) if the files' size is missing.
- Walks through each file in `[...files].sort()`:
  - Calls `hash.update(`${path.relative(ownerDir, file).split(path.sep).join("/")}\0${fileDigest(f…`.
- Delegates to `hash.digest("hex")`.

*Source: [explore.ts:548–623](../../../../packages/vibestack/src/explore.ts#L548-L623)*

### `bombadil(root, bombadilExe, origin, how, output, tmpDir, specFile?, signal?)`

One `bombadil browser test` of `origin`: a bounded exploration, or the replay of a saved trace.

*Takes `root` (`string`), `bombadilExe` (`string`), `origin` (`string`), `how` (`{ seconds: number } | { reproduce: string }`), `output` (`string`), `tmpDir` (`string`), optional `specFile` (`string`), and optional `signal` (`AbortSignal`); asynchronously returns `Promise<Explored>`.*

- Returns `{ kind: "failed", why: "aborted", output: "" }` if `signal?.aborted`.
- Sets the specification to `[specFile]` when the spec file exists and `fs.existsSync(path.join(root, specFile))`, otherwise an empty list.
- Sets the arguments to `["browser", "test", origin, ...specification, "--headless", "--no-sandbox", "--inst…`.
- Sets the browser to nothing (`undefined`).
- Tries to updates the browser to `await chromiumForExplore()`; if that fails, returns `{ kind: "failed", why: error instanceof Error ? error.message : String(error), output: ""…`.
- Returns `{ kind: "failed", why: "aborted", output: "" }` if `signal?.aborted`.
- Calls `fs.mkdirSync(tmpDir, { recursive: true })`.
- Awaits `exec(bombadilExe, args, root, { ...process.env, NO_COLOR: "1", TMPDIR: tmpDir, TMP: tmp…`.
- Returns `r.stopped ? { kind: "failed", why: r.stopped, output: `${r.stdout}${r.stderr}`.trim().spl…`.

*Source: [explore.ts:626–638](../../../../packages/vibestack/src/explore.ts#L626-L638)*

### `newestMtimeIn(dir, limitMs)`

*Takes `dir` (`string`) and `limitMs` (`number`); returns `boolean`.*

- Calls `fs.statSync(dir, { throwIfNoEntry: false })`.
- Returns false if the directory stat exists and the directory stat's mtime milliseconds exceeds the limit milliseconds.
- Sets the entries to nothing (`undefined`).
- Tries to updates the entries to `fs.readdirSync(dir, { withFileTypes: true })`; if that fails, returns true.
- Walks through each entry in the entries:
  - When `!(entry.name === "node_modules" || entry.name === "dist" || entry.name === ".cache" || entry.name === ".spec-cache" || entry.name === ".turbo")`:
    - Calls `path.join(dir, entry.name)`.
    - Returns false if `entry.isSymbolicLink()`.
    - When `entry.isDirectory()`:
      - Returns false if `!newestMtimeIn(full, limitMs)`.
    - Otherwise:
      - When `entry.isFile()`:
        - Calls `fs.statSync(full, { throwIfNoEntry: false })`.
        - Returns false if the stat exists and the stat's mtime milliseconds exceeds the limit milliseconds.
- Returns true.

*Source: [explore.ts:640–657](../../../../packages/vibestack/src/explore.ts#L640-L657)*

### `viteConfigHasDevHooks(root)`

*Takes `root` (`string`); returns `boolean`.*

- Walks through each name in `["vite.config.ts", "vite.config.js", "vite.config.mts", "vi…`:
  - Calls `path.join(root, name)`.
  - Tries the following:
    - Calls `fs.readFileSync(full, "utf8")`.
    - Returns true if `/\b(?:proxy|configureServer)\b/.test(text)`.
    On failure: handles it with ``.
- Returns false.

*Source: [explore.ts:659–668](../../../../packages/vibestack/src/explore.ts#L659-L668)*

### `previewReceipt(root)`

*Takes `root` (`string`).*

Delegates to `path.join(root, ".cache", "vite-preview.json")`.

*Source: [explore.ts:670](../../../../packages/vibestack/src/explore.ts#L670)*

### `previewKey(root, inputs)`

*Takes `root` (`string`) and `inputs` (`string`); returns `string`.*

Delegates to `JSON.stringify([inputs, hashAssetDirectory(path.join(root, "dist")).hash])`.

*Source: [explore.ts:672–674](../../../../packages/vibestack/src/explore.ts#L672-L674)*

### `recordPreviewBuild(root, before)`

*Takes `root` (`string`) and `before` (`string`).*

If `isFile(path.join(root, "dist", "index.html"))` and the before is `pageInputs(root)`, calls `writeWhole(previewReceipt(root), previewKey(root, before))`.

*Source: [explore.ts:676–680](../../../../packages/vibestack/src/explore.ts#L676-L680)*

### `isFreshDist(root)`

*Takes `root` (`string`); returns `boolean`.*

- Returns false if the process's environment vibestack explore dev is "1".
- Returns false if `viteConfigHasDevHooks(root)`.
- Calls `path.join(root, "dist", "index.html")`.
- Calls `fs.statSync(distIndex, { throwIfNoEntry: false })`.
- Returns false if `!distStat?.isFile()` or `!isFile(previewReceipt(root))`.
- Sets the dist mtime to the dist stat's mtime milliseconds.
- Walks through each name in `["index.html", "package.json", "tsconfig.json", "vite.confi…`:
  - Calls `fs.statSync(path.join(root, name), { throwIfNoEntry: false })`.
  - Returns false if the stat exists and the stat's mtime milliseconds exceeds the dist mtime.
- Calls `packageManager(root)`.
- When the lock exists:
  - Calls `fs.statSync(lock, { throwIfNoEntry: false })`.
  - Returns false if the lock stat exists and the lock stat's mtime milliseconds exceeds the dist mtime.
- Walks through each subdir in `["src", "gen", "public"]`:
  - Calls `path.join(root, subdir)`.
  - Returns false if `fs.existsSync(full)` and `!newestMtimeIn(full, distMtime)`.
- For each `{ directory, name }` in `workspacePackages(root)`:
  - When the name is not ".":
    - Calls `fs.statSync(path.join(directory, "package.json"), { throwIfNoEntry: false })`.
    - Returns false if the package stat exists and the package stat's mtime milliseconds exceeds the dist mtime.
    - Walks through each subdir in `["src", "dist", "gen", "generated"]`:
      - Calls `path.join(directory, subdir)`.
      - Returns false if `fs.existsSync(full)` and `!newestMtimeIn(full, distMtime)`.
- Tries the following:
  - Calls `pageInputs(root)`.
  - Returns whether the inputs is present and `fs.readFileSync(previewReceipt(root), "utf8")` is `previewKey(root…`.
  On failure:
    - Returns false.

*Source: [explore.ts:682–717](../../../../packages/vibestack/src/explore.ts#L682-L717)*

### `nodeBinPath(root)`

*Takes `root` (`string`); returns `string`.*

- Sets the bins to an empty list.
- For let dir = path.resolve(root); ; dir = path.dirname(dir):
  - Calls `path.join(dir, "node_modules", ".bin")`.
  - If `fs.existsSync(candidate)`, appends the candidate to the bins.
  - Calls `path.dirname(dir)`.
  - If the parent is the directory, exits the loop.
- Sets the existing to process.env.PATH ?? ".
- Returns `bins.length ? [...bins, ...(existing ? [existing] : [])].join(path.delimiter) : existing`.

*Source: [explore.ts:719–729](../../../../packages/vibestack/src/explore.ts#L719-L729)*

### `resolveViteServeCommand(root, script)`

*Takes `root` (`string`) and `script` (`string`); returns `string | undefined`.*

- Sets the scripts to `manifest(root).scripts`.
- Returns nothing (`undefined`) if the scripts is missing or `scripts[`pre${script}`]` is not undefined or `scripts[`post${script}`]` is not undefined.
- Sets the raw to the entry for the script in scripts.
- Returns nothing (`undefined`) if the raw is not a string.
- Calls `raw.trim()`.
- Returns nothing (`undefined`) if `/[;&|<>()$`\r\n"']/.test(trimmed)`.
- Calls `/^(?:(?:pnpm\s+exec|npx)\s+)?vite(?:\s+(.*))?$/.exec(trimmed)`.
- Returns nothing (`undefined`) if the match is missing.
- Calls `findBin("vite", root)`.
- Returns nothing (`undefined`) if the vite bin is missing.
- Calls `quoteCommandBin(viteBin)`.
- Returns nothing (`undefined`) if the quoted bin is missing.
- Sets the rest to match[1]?.trim() ?? ".
- Sets the is plain dev to whether the rest is missing or `(/^--(?:host|port|strictPort|open|clearScreen)\b/.test(rest) && !/(?:^|\s)…`.
- Returns ``${quotedBin} preview --host 127.0.0.1 --port 0 --strictPort=false`` when the is plain dev exists and `isFreshDist(root)`, otherwise returns `rest ? `${quotedBin} ${rest}` : quotedBin`.

*Source: [explore.ts:731–750](../../../../packages/vibestack/src/explore.ts#L731-L750)*

### `answering(origin, ended, cancelled?, launch?)`

`origin` at the loopback address that first answers it over HTTP, or nothing if none does within `ANSWERS_WITHIN` or before `ended`. `localhost` names both 127.0.0.1 and [::1], and Chrome tries [::1] first: a server listening on 127.0.0.1 alone is reached through `localhost` only while no other process holds its port on [::1].

*Takes `origin` (`string`), `ended` (`Promise<unknown>`), optional `cancelled` (`AbortSignal`), and optional `launch` (`{ url?: string; readyPath?: string }`); asynchronously returns `Promise<string | undefined>`.*

- Sets the at to `(host: string) => Object.assign(new URL(origin), { hostname: host }).href`.
- Sets the addresses to `["127.0.0.1", "[::1]"].map(at)` when `new URL(origin).hostname` is "localhost", otherwise `[origin]`.
- Sets the done to `new AbortController()`.
- Reads `void ended.then(() => done.abort())`.
- Calls `AbortSignal.any([done.signal, AbortSignal.timeout(launch?.url ? SAYS_WHERE_WITHIN : ANS…`.
- Sets the answers to `async (address: string) => { for (;;) { try { const probe = launch?.readyPath ? new…`.
- Tries the following:
  - Delegates to `Promise.any(addresses.map(answers))`.
  On failure:
    - Returns nothing (`undefined`).
  Always afterwards: calls `done.abort()`.

*Source: [explore.ts:757–780](../../../../packages/vibestack/src/explore.ts#L757-L780)*

### `resolveDirectPythonCommand(command, root)`

*Takes `command` (`string`) and `root` (`string`); returns `string | undefined`.*

- Calls `command.trim()`.
- Returns nothing (`undefined`) if `/[;&|<>()$`\r\n"']/.test(trimmed)`.
- Calls `/^((?:[A-Za-z_][A-Za-z0-9_]*=\S+\s+)*)uv\s+run(?:\s+--no-sync)?\s+(python3?|uvicorn)\s+…`.
- Returns nothing (`undefined`) if the match is missing.
- Sets `[, envPrefix, tool, rest]` to the match.
- Calls `path.join(root, ".venv", process.platform === "win32" ? "Scripts" : "bin")`.
- Sets the candidates to `[`${tool}.exe`]` when the process' platform is "win32", otherwise whether the tool is `"python" ? ["python", "py…`.
- Finds the entry in `candidates.map((name) => path.join(binDir, name))` where `fs.existsSync(candidate)`.
- Returns nothing (`undefined`) if the exe is missing.
- Calls `quoteCommandBin(exe)`.
- Returns `quoted ? `${envPrefix}${quoted} ${rest}` : undefined`.

*Source: [explore.ts:782–796](../../../../packages/vibestack/src/explore.ts#L782-L796)*

### `served(root, launch, checking, explore, onFailed, signal?)`

Run the package's app script or configured explore command until it serves, explore it, and stop it.

*Takes `root` (`string`), `launch` (`{ command: string; script?: "start" | "dev"; url?: string; …`), `checking` (`string`), `explore` (`(origin: string) => Promise<T>`), `onFailed` (`(failed: Extract<Explored, { kind: "failed" }>) => T`), and optional `signal` (`AbortSignal`); asynchronously returns `Promise<T>`.*

- If `signal?.aborted`, delegates to `onFailed({ kind: "failed", why: "aborted", output: "" })`.
- Sets the command to the launch's command.
- Sets the direct vite to `resolveViteServeCommand(root, launch.script)` when `launch.script`, otherwise nothing (`undefined`).
- Sets the direct python to `resolveDirectPythonCommand(launch.command, root)` when the direct vite is missing, otherwise nothing (`undefined`).
- Sets the direct cargo to whether the direct vite is missing and `!directPython ? await resolveDirectCargoCommand(launch.command, root…`.
- Sets the environment to `{ ...process.env, FORCE_COLOR: "0", NO_COLOR: "1", BROWSER: "none", SPEC_TESTS: che…`.
- Calls `startGroup(directVite ?? directPython ?? directCargo ?? launch.command, root, env)`.
- Calls `app.child.stdin.end()`.
- Sets the said to an empty list.
- Sets the error to nothing (`undefined`).
- Sets the readers to an empty list.
- Sets the on abort to `() => { void app.stop(); }`.
- Calls `signal?.addEventListener("abort", onAbort, { once: true })`.
- Runs with guaranteed cleanup:
  - Sets the origin to `new Promise<string | undefined>((resolve) => { if (signal?.aborted) { resolve(undef…`.
  - If `signal?.aborted`, delegates to `onFailed({ kind: "failed", why: "aborted", output: "" })`.
  - If the origin is missing, delegates to `onFailed({ kind: "failed", why: `\`${command}\` printed no http://localhost address ${e…`.
  - Awaits `answering(origin, app.closed, signal, launch)` (`origin` at the loopback address that first answers it over HTTP, or nothing if none does within `ANSWERS_WITHIN` or before `ended`. `localhost` names both 127.0.0.1 and [::1], and Chrome tries [::1] first: a server listening on 127.0.0.1 alone is reached through `localhost` only while no other process holds its port on [::1].).
  - If `signal?.aborted`, delegates to `onFailed({ kind: "failed", why: "aborted", output: "" })`.
  - When the answered is missing:
    - Sets the readiness to whether `launch.url` or `launch.readyPath ? `did not become ready at ${new URL(launch.readyPat…`.
    - Sets the until to whether the app's child exit code is `null ? `within ${(launch.url ? SAYS_WHERE_WITHIN : ANSWERS_W…`.
    - Sets the hint to `launch.url ? "serve the page at the configured address and make its readiness endpo…`.
    - Delegates to `onFailed({ kind: "failed", why: `\`${command}\` ${readiness} ${until}: ${hint}`, output…`.
  - Delegates to `explore(answered)` (The explore stage of the package `directory`, checked from `checking`: nothing if it has no page. A trace saved by an earlier failure is replayed first; then the page is explored for the profile's time. A pass is remembered until what the page reads (`pageInputs`), the installed Bombadil and the packages it loads, or the script change.).
  Always afterwards:
    - Calls `signal?.removeEventListener("abort", onAbort)`.
    - Walks through each reader in the readers:
      - Closes the reader.
    - Awaits `app.stop()`.

*Source: [explore.ts:799–854](../../../../packages/vibestack/src/explore.ts#L799-L854)*

### `explore(directory, remember, mode?, checking?, options?)`

The explore stage of the package `directory`, checked from `checking`: nothing if it has no page. A trace saved by an earlier failure is replayed first; then the page is explored for the profile's time. A pass is remembered until what the page reads (`pageInputs`), the installed Bombadil and the packages it loads, or the script change.

*Takes `directory` (`string`), `remember` (`Remember`), optional `mode` (`TestProfile`), optional `checking` (`string`), and optional `options` (`{ findBombadil?: (root: string) => string | undefined; owne…`); asynchronously returns `Promise<Reported<"explore" | "skipped">[]>`.*

- Sets the signal to `options?.signal`.
- Returns an empty list if `signal?.aborted`.
- Calls `path.resolve(directory)`.
- Calls `resolveExplorePlan(root, checking, options?.owner)`.
- Returns an empty list if the plan is missing.
- Sets `{ page, specFile }` to the plan.
- Sets the platform to ``${process.platform}-${process.arch}``.
- Returns `[[true, "skipped", `explore of ${page}: Bombadil runs on ${PLATFORMS.join(", ")}, not ${p…` if `!PLATFORMS.includes(platform)`.
- Calls `(options?.findBombadil ?? ((dir: string) => findBombadilBin(dir, path.resolve(checking)…`.
- Returns `[[true, "skipped", `explore of ${page}: ${MISSING_BOMBADIL_MESSAGE}`]]` if the bombadil exe is missing.
- When the plan's command is missing and the plan's URL is missing:
  - Sets the why to `plan.isTsLike ? `${page} is a page, and package.json has no start or dev script tha…`.
  - Returns `[[false, "explore", why, "", page]]`.
- Calls `path.join(root, SAVED)`.
- Sets the command label to `plan.command ?? plan.url!`.
- Sets the specification to the spec file when the spec file exists and `fs.existsSync(path.join(root, specFile))`, otherwise Bombadil's defau….
- Sets the broke to `(r: Extract<Explored, { kind: "broke" }>, how: string): Reported<"explore"> => [fal…`.
- Sets the failed to `(r: Extract<Explored, { kind: "failed" }>): Reported<"explore"> => [false, "explore…`.
- Sets the drop to `() => { fs.rmSync(saved, { recursive: true, force: true }); for (const dir of [path…`.
- Calls `fs.realpathSync(path.resolve(checking))`.
- Sets the scratch to nothing (`undefined`).
- Sets the ensure scratch to `() => scratch ??= fs.mkdtempSync(path.join(os.tmpdir(), "spec-explore-"))`.
- Calls `profile(mode)`.
- Sets the launch to `plan.command ? { command: plan.command, script: plan.script, url: plan.url, readyPa…`.
- Sets the handle fresh to `(fresh: Explored, output: string): Reported<"explore"> => { if (fresh.kind === "bro…`.
- Sets the run fresh to `async (existingOrigin?: string): Promise<Reported<"explore">> => { const work = ens…`.
- Sets the run remembered to `async (existingOrigin?: string): Promise<Reported<"explore">> => { if (!launch || p…`.
- Runs with guaranteed cleanup:
  - When `fs.existsSync(saved)`:
    - Calls `ensureScratch()`.
    - Calls `path.join(work, "tmp")`.
    - Sets the replay on origin to `async (origin: string): Promise<Reported<"explore">[]> => { const again = await bom…`.
    - If the launch is missing and `plan.url`, delegates to `replayOnOrigin(plan.url)`.
    - Delegates to `served<Reported<"explore">[]>( root, launch!, resolved, replayOnOrigin, (f) => [failed(…` (Run the package's app script or configured explore command until it serves, explore it, and stop it.).
  - Returns `[await runRemembered()]`.
  Always afterwards: if the scratch exists, calls `fs.rmSync(scratch, { recursive: true, force: true })`.

*Source: [explore.ts:861–960](../../../../packages/vibestack/src/explore.ts#L861-L960)*
