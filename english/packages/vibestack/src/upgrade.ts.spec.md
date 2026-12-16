# upgrade.ts

*Source: [packages/vibestack/src/upgrade.ts](../../../../packages/vibestack/src/upgrade.ts) · TypeScript · rev `752c61bc7c0c`*

## Types & Contracts

- **`ReleasePackage`** *(type)* — "vibestack" | "vibestack-studio" | "create-vibestack" · [upgrade.ts:19](../../../../packages/vibestack/src/upgrade.ts#L19)
- **`ManagedManifest`** *(interface)* — `version: string`, `files: Record<string, string>` · [upgrade.ts:67–70](../../../../packages/vibestack/src/upgrade.ts#L67-L70)
- **`InitOptions`** *(interface)* — `lang?: TargetLang`, `mode?: VibestackMode`, `exclude?: string[]`, `yes?: boolean`, `warn?: (message: string) => void` · [upgrade.ts:72–78](../../../../packages/vibestack/src/upgrade.ts#L72-L78)
- **`UpgradeOptions`** *(interface)* — `version?: string`, `dryRun?: boolean`, `from?: string`, `force?: boolean`, `finish?: boolean`, `fromVersion?: string`, `warn?: (message: string) => void` · [upgrade.ts:80–88](../../../../packages/vibestack/src/upgrade.ts#L80-L88)
- **`UpgradeResult`** *(interface)* — `fromVersion?: string`, `toVersion: string`, `dryRun: boolean`, `handedOff?: boolean`, `bumped: string[]`, `added: string[]`, `updated: string[]`, `removed: string[]`, `conflicts: string[]`, `pinned: string[]`, `linked: string[]`, `doctor?: DoctorReport` · [upgrade.ts:90–103](../../../../packages/vibestack/src/upgrade.ts#L90-L103)
- **`SkillFilter`** *(type)* — (relUnderSkills: string) => boolean · [upgrade.ts:175](../../../../packages/vibestack/src/upgrade.ts#L175)
- **`YamlBlock`** *(interface)* — A block of pnpm-workspace.yaml: its header line, the line after its last, and for the default catalog written under `catalogs:` that block's own header. (`header: number`, `end: number`, `parent?: number`) · [upgrade.ts:911](../../../../packages/vibestack/src/upgrade.ts#L911)

## Behavior

### `MANIFEST_PATH`

*Returns `".agents/.vibestack-manifest.json"`.*

Sets the manifest path (`MANIFEST_PATH`) to ".agents/.vibestack-manifest.json".

*Source: [upgrade.ts:15](../../../../packages/vibestack/src/upgrade.ts#L15)*

### `GITHUB_RELEASES_BASE`

*Returns `"https://github.com/lalalune/vibestack/releases"`.*

Sets the github releases base (`GITHUB_RELEASES_BASE`) to "https://github.com/lalalune/vibestack/releases".

*Source: [upgrade.ts:16](../../../../packages/vibestack/src/upgrade.ts#L16)*

### `versionedReleaseTarballUrl(pkg, version)`

*Takes `pkg` (`ReleasePackage`) and `version` (`string`); returns `string`.*

Sets the bare to `version.slice(1)` when the version starts with "v", otherwise the version, then returns ``${GITHUB_RELEASES_BASE}/download/v${bare}/${pkg}-${bare}.tgz``.

*Source: [upgrade.ts:24–27](../../../../packages/vibestack/src/upgrade.ts#L24-L27)*

### `latestReleaseVersion()`

The version of Vibestack's latest release, from the tag page `releases/latest` redirects to. A project is pinned to that release's own tarball, never to the latest URL, whose first download pnpm's lockfile keeps for every later upgrade.

*Asynchronously returns `Promise<string>`.*

- Sets the latest to ``${GITHUB_RELEASES_BASE}/latest``.
- Sets the name it to whether ``name the release: ${vibestackCommand("upgrade <version>")}``.
- Awaits `fetch(latest, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(LATEST_…`.
- Sets the tag to `/\/releases\/tag\/([^/?#]+)$/.exec(response.url)?.[1]`.
- Throws an error if the tag is missing or `!RELEASE_VERSION.test(tag)`.
- Returns the tag.

*Source: [upgrade.ts:33–45](../../../../packages/vibestack/src/upgrade.ts#L33-L45)*

### `resolveReleaseSpec(version?)`

*Takes optional `version` (`string`); asynchronously returns `Promise<string>`.*

Sets the named to `await latestReleaseVersion()` when the version is missing or the version is "latest", otherwise the version, then returns `RELEASE_VERSION.test(named) ? versionedReleaseTarballUrl("vibestack", named) : named`.

*Source: [upgrade.ts:47–50](../../../../packages/vibestack/src/upgrade.ts#L47-L50)*

### `GITIGNORE_ENTRIES`

*Returns `string[]`.*

Sets the gitignore entries (`GITIGNORE_ENTRIES`) to `[ "node_modules/", ...TOOL_IGNORE_DIRS.map((dir) => `${dir}/`), "test/__traces__/",…`.

*Source: [upgrade.ts:56–65](../../../../packages/vibestack/src/upgrade.ts#L56-L65)*

### `sha256(bytes)`

*Takes `bytes` (`Buffer | string`).*

Delegates to `createHash("sha256").update(bytes).digest("hex")`.

*Source: [upgrade.ts:105](../../../../packages/vibestack/src/upgrade.ts#L105)*

### `readManifest(root)`

*Takes `root` (`string`); returns `ManagedManifest | undefined`.*

- Calls `path.join(root, MANIFEST_PATH)`.
- Returns nothing (`undefined`) if `!fs.existsSync(file)`.
- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
  - Returns whether `{ version: typeof parsed.version` is `"string" ? parsed.version : "0.0.0", files: { ...par…` if the parsed exists and the parsed is an object and `parsed.files` and the parsed's files is an object.
  On failure: handles it with ``.
- Returns nothing (`undefined`).

*Source: [upgrade.ts:107–117](../../../../packages/vibestack/src/upgrade.ts#L107-L117)*

### `writeManifest(root, manifest)`

*Takes `root` (`string`) and `manifest` (`ManagedManifest`).*

Calls `Object.fromEntries(Object.entries(manifest.files).sort(([a], [b]) => a.localeCompare(b)…`, then calls `writeWhole(path.join(root, MANIFEST_PATH), JSON.stringify({ version: manifest.version, …`.

*Source: [upgrade.ts:119–122](../../../../packages/vibestack/src/upgrade.ts#L119-L122)*

### `readRootPackageDeps(root)`

*Takes `root` (`string`); returns `Record<string, string>`.*

- Calls `path.join(root, "package.json")`.
- Returns an empty object if `!fs.existsSync(pkgFile)`.
- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))`.
  - Returns `{ ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) }`.
  On failure:
    - Returns an empty object.

*Source: [upgrade.ts:124–136](../../../../packages/vibestack/src/upgrade.ts#L124-L136)*

### `projectUsesAlchemy(root)`

*Takes `root` (`string`); returns `boolean`.*

- Sets the dirs to `[root, ...workspaceMemberDirs(root).map((rel) => path.join(root, rel))]`.
- Returns true if `dirs.some((dir) => fs.existsSync(path.join(dir, "alchemy.run.ts")))`.
- Calls `readRootPackageDeps(root)`.
- Returns true if `"alchemy" in deps` or `"@alchemy.run/cloudflare" in deps`.
- Calls `path.join(root, "pnpm-workspace.yaml")`.
- When `fs.existsSync(wsFile)`:
  - Tries to returns true if `/\balchemy\b/.test(fs.readFileSync(wsFile, "utf8"))`; if that fails, handles it with ``.
- Returns false.

*Source: [upgrade.ts:138–150](../../../../packages/vibestack/src/upgrade.ts#L138-L150)*

### `projectUsesVibelang(root)`

*Takes `root` (`string`); returns `boolean`.*

- Calls `readRootPackageDeps(root)`.
- Returns true if `"vibelang" in deps` or `"vibelang-runtime" in deps`.
- Calls `path.join(root, "pnpm-workspace.yaml")`.
- When `fs.existsSync(wsFile)`:
  - Tries to returns true if `/\bvibelang\b/.test(fs.readFileSync(wsFile, "utf8"))`; if that fails, handles it with ``.
- Returns false.

*Source: [upgrade.ts:152–162](../../../../packages/vibestack/src/upgrade.ts#L152-L162)*

### `projectUsesWrangler(root)`

*Takes `root` (`string`); returns `boolean`.*

Returns true when `["wrangler.toml", "wrangler.json", "wrangler.jsonc"].some((f) => fs.existsSync(path.join(root, f)))`, otherwise returns wrangler" in readRootPackageDeps(root).

*Source: [upgrade.ts:164–167](../../../../packages/vibestack/src/upgrade.ts#L164-L167)*

### `projectHasJsTests(root)`

*Takes `root` (`string`); returns `boolean`.*

Returns true if `["test", "vitest.config.ts", "vitest.config.mts", "vitest.config.js"].some((f) => fs.existsSync(path.join(root, f)))`, calls `readRootPackageDeps(root)`, and returns vitest" in deps || "@antithesishq/bombadil" in deps.

*Source: [upgrade.ts:169–173](../../../../packages/vibestack/src/upgrade.ts#L169-L173)*

### `makeSkillFilter(root, isNonJs, mode)`

*Takes `root` (`string`), `isNonJs` (`boolean`), and `mode` (`VibestackMode`); returns `SkillFilter`.*

- Returns `() => true` if the is non js is missing and the mode is "vibelang".
- Sets the has alchemy to whether the is non js is missing and `projectUsesAlchemy(root)`.
- Sets the top to `rel.split("/")[0]`.
- Returns false if the top is "benchmark-checklist" or the top is "LICENSE.pstack".
- Returns the has alchemy when the top is "alchemy", otherwise returns true.

*Source: [upgrade.ts:177–186](../../../../packages/vibestack/src/upgrade.ts#L177-L186)*

### `existingSkillFiles(root)`

*Takes `root` (`string`); returns `Set<string>`.*

- Sets the found to whether `new Set<string>()`.
- Calls `path.join(root, SKILL_ROOT)`.
- Sets the walk to `(rel = "") => { const dir = rel ? path.join(base, rel) : base; if (!fs.existsSync(d…`.
- Calls `walk()`.
- Returns the found.

*Source: [upgrade.ts:188–202](../../../../packages/vibestack/src/upgrade.ts#L188-L202)*

### `buildNonJsAgentsMd(root, lang)`

*Takes `root` (`string`) and `lang` (`Exclude<TargetLang, "vibelang" | "ts">`); returns `string`.*

- Sets the local to "vibestack" in readRootPackageDeps(root) && packageManager(root).name === "pnpm".
- Sets the scripts to `packageScripts(root)` when the local exists, otherwise an empty object.
- Sets the command to ``vibestack ${name}`` when `(name: string) => !local`, otherwise whether the entry for the name in scripts is ``spec ${name}` |…`.
- Calls `command("check")`.
- Calls `command("accept")`.
- Sets the targets to `new Set([lang, ...Object.values(loadConfig(root).spec.ownerConfigs).flatMap((owner)…`.
- If the targets' size exceeds 1, removes "specs-only" from the targets.
- Calls `[...targets].map((target) => { const tools = target === "ts" ? "TypeScript and Vitest" …`.
- Delegates to `[ "# Operating procedure for agents", "", "Each application starts at `spec/index.md`: …`.

*Source: [upgrade.ts:214–292](../../../../packages/vibestack/src/upgrade.ts#L214-L292)*

### `agentsProcedureFor(root, assets, nonJsLang)`

*Takes `root` (`string`), `assets` (`PackageAssets`), and `nonJsLang` (`TargetLang | undefined`); returns `string | undefined`.*

If the non js language is set and the non js targets (`NON_JS_TARGETS`) already contains the non js language, delegates to `buildNonJsAgentsMd(root, nonJsLang as Exclude<TargetLang, "vibelang" | "ts">)`, then returns `fs.existsSync(assets.agentsMd) ? fs.readFileSync(assets.agentsMd, "utf8") : undefined`.

*Source: [upgrade.ts:294–299](../../../../packages/vibestack/src/upgrade.ts#L294-L299)*

### `collectManagedAssets(assets, skillFilter?)`

*Takes `assets` (`PackageAssets`) and optional `skillFilter` (`SkillFilter`); returns `Map<string, Buffer>`.*

- Sets the managed to whether `new Map<string, Buffer>()`.
- Sets the walk skills to `(baseDir: string, rel = "") => { const dir = rel ? path.join(baseDir, rel) : baseDi…`.
- Walks through each directory in the assets' skills dirs:
  - Calls `walkSkills(dir)`.
- If `fs.existsSync(assets.claudeSettings)`, saves ".agents/claude-settings.json" in the managed.
- If `fs.existsSync(assets.specMd)`, saves "SPEC.md" in the managed.
- Returns the managed.

*Source: [upgrade.ts:301–326](../../../../packages/vibestack/src/upgrade.ts#L301-L326)*

### `writeWithHardLink(file, content, alias?)`

*Takes `file` (`string`), `content` (`string | Uint8Array`), and optional `alias` (`string`).*

- Sets the before to whether the alias exists and `fs.lstatSync(path.dirname(alias), { throwIfNoEntry: false })?.isDirectory(…`.
- Sets the linked to whether the alias exists and `before?.isFile()` and `pointsTo(alias, file)`.
- Calls `writeWhole(file, content)`.
- Returns if the linked is missing or the alias is missing or the before is missing.
- Calls `fs.lstatSync(alias, { bigint: true, throwIfNoEntry: false })`.
- Returns if the current's ino is not the before's ino or the current's dev is not the before's dev.
- Calls `fs.unlinkSync(alias)`.
- Calls `fs.linkSync(file, alias)`.

*Source: [upgrade.ts:328–338](../../../../packages/vibestack/src/upgrade.ts#L328-L338)*

### `updateMarkedBlock(filePath, startMarker, endMarker, body, dryRun?, prospect?, alias?)`

*Takes `filePath` (`string`), `startMarker` (`string`), `endMarker` (`string`), `body` (`string`), optional `dryRun` (`boolean`), optional `prospect` (`{ text?: string }`), and optional `alias` (`string`); returns `boolean`.*

- Sets the previous to `fs.readFileSync(filePath, "utf8")` when `fs.existsSync(filePath)`, otherwise "".
- Sets the eol to "\r\n" when `previous.includes("\r\n")`, otherwise "\n".
- Calls `body.trim().replace(/\r?\n/g, eol)`.
- Sets the block to ``${startMarker}${eol}${normalizedBody}${eol}${endMarker}``.
- Sets the escape regex to `(s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.
- Sets the starts to `[...previous.matchAll(new RegExp(escapeRegex(startMarker), "g"))]`.
- Sets the ends to `[...previous.matchAll(new RegExp(escapeRegex(endMarker), "g"))]`.
- Throws an error if the starts' length is not the ends' length or the starts' length exceeds 1 or the starts' length is 1 and `starts[0].index! > ends[0].index!`.
- Sets the updated to `starts.length ? previous.slice(0, starts[0].index) + block + previous.slice(ends[0]…`.
- If the prospect exists, updates `prospect.text = updated`.
- Returns false if the updated is the previous.
- If the dry run is missing, calls `writeWithHardLink(filePath, updated, alias)`.
- Returns true.

*Source: [upgrade.ts:340–368](../../../../packages/vibestack/src/upgrade.ts#L340-L368)*

### `throughLinks(root, file, warn)`

Where a write to `file` goes so that a link there stays: the file its links lead to; nothing, with a warning, when that is outside `root`.

*Takes `root` (`string`), `file` (`string`), and `warn` (`(message: string) => void`); returns `string | undefined`.*

- Sets the target to the file.
- For let hops = 0; hops < 40 && fs.lstatSync(tar…; hops++:
  - Updates the target to `path.resolve(path.dirname(target), fs.readlinkSync(target))`.
- Returns the file if the target is the file.
- Sets the real to `(dir: string): string => { try { return fs.realpathSync(dir); } catch { return dir …`.
- Calls `path.relative(real(root), real(path.dirname(target)))`.
- When the inside starts with ".." or `path.isAbsolute(inside)`:
  - Calls `warn(`${path.relative(root, file)} links to ${target}, outside the project, so Vibestac…`.
  - Returns nothing (`undefined`).
- Returns the target.

*Source: [upgrade.ts:376–389](../../../../packages/vibestack/src/upgrade.ts#L376-L389)*

### `headingLines(text)`

The lines a Markdown document heads its sections with, as written: its title and each `## ` heading.

*Takes `text` (`string`); returns `string[]`.*

Delegates to `text.split(/\r?\n/).map((line) => line.trimEnd()).filter((line) => /^##? /.test(line))`.

*Source: [upgrade.ts:392](../../../../packages/vibestack/src/upgrade.ts#L392)*

### `updateAgentsProcedure(root, procedure, dryRun, warn, copies?, prospect?)`

AGENTS.md, through any link, with Vibestack's procedure in its marked block, its text as it will be in `prospect`. A file that holds the procedure without the markers, by its title or five of its sections, is left as it is with a warning that names CLAUDE.md too where that `copies` it, so it never gets a second copy.

*Takes `root` (`string`), `procedure` (`string`), `dryRun` (`boolean`), `warn` (`(message: string) => void`), optional `copies` (`boolean`), and optional `prospect` (`{ text?: string }`); returns `"updated" | "unmarked" | undefined`.*

- Calls `throughLinks(root, path.join(root, "AGENTS.md"), warn)` (Where a write to `file` goes so that a link there stays: the file its links lead to; nothing, with a warning, when that is outside `root`.).
- Returns nothing (`undefined`) if the file is missing.
- Sets the previous to `fs.readFileSync(file, "utf8")` when `fs.existsSync(file)`, otherwise "".
- Sets the flat to `(text: string) => text.trim().replace(/\r\n/g, "\n")`.
- When `!previous.includes(AGENTS_START)` and `!previous.includes(AGENTS_END)` and `flat(previous)` is not `flat(procedure)`:
  - Sets the have to `new Set(headingLines(previous))`.
  - Calls `headingLines(procedure)` (The lines a Markdown document heads its sections with, as written: its title and each `## ` heading.).
  - When `title?.startsWith("# ")` and the have already contains the title or `sections.filter((line) => have.has(line)).length >= 5`:
    - Calls `warn(copies ? `AGENTS.md and CLAUDE.md, which copies it, hold Vibestack's instructions …`.
    - Returns "unmarked".
- Returns `updateMarkedBlock(file, AGENTS_START, AGENTS_END, procedure, dryRun, prospect, path.join(…`.

*Source: [upgrade.ts:399–415](../../../../packages/vibestack/src/upgrade.ts#L399-L415)*

### `claudeMdCopiesAgents(root)`

Whether CLAUDE.md is a file of the project's own that copies AGENTS.md, but for Vibestack's marked block, which either may lack or hold in an older form, or but for the marker lines alone, which one of them may have gained.

*Takes `root` (`string`); returns `boolean`.*

- Calls `path.join(root, "CLAUDE.md")`.
- Calls `path.join(root, "AGENTS.md")`.
- Returns false if `!fs.lstatSync(claude, { throwIfNoEntry: false })?.isFile()` or `!fs.existsSync(agents)` or `pointsTo(claude, agents)` or `fs.realpathSync(agents)…`.
- Sets the bare to `(file: string) => fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n").replace(/<!-…`.
- Calls `bare(claude)`.
- Returns whether the text is not "" and the text is `bare(agents)` or `(withoutMarkers(fs.readFileSync(claude, "utf8")…`.

*Source: [upgrade.ts:421–428](../../../../packages/vibestack/src/upgrade.ts#L421-L428)*

### `refreshClaudeMdCopy(root, copies, dryRun?, agentsText?)`

CLAUDE.md, which copied AGENTS.md before Vibestack's block in it changed, made the copy again of AGENTS.md as it is or, given, as it will be; whether it changed, or would under `dryRun`.

*Takes `root` (`string`), `copies` (`boolean`), optional `dryRun` (`boolean`), and optional `agentsText` (`string`); returns `boolean`.*

- Returns false if the copies is missing.
- Calls `path.join(root, "CLAUDE.md")`.
- Sets the text to `fs.readFileSync(path.join(root, "AGENTS.md"))` when the agents text is missing, otherwise `Buffer.f…`.
- Returns false if `text.equals(fs.readFileSync(claude))`.
- If the dry run is missing, calls `writeWhole(claude, text)`.
- Returns true.

*Source: [upgrade.ts:431–438](../../../../packages/vibestack/src/upgrade.ts#L431-L438)*

### `claudeMdGenerated(root)`

Whether CLAUDE.md is what `link` makes, or nothing yet: the link to AGENTS.md, or a file that holds only its import.

*Takes `root` (`string`); returns `boolean`.*

- Calls `path.join(root, "CLAUDE.md")`.
- Calls `fs.lstatSync(file, { throwIfNoEntry: false })`.
- Returns true if the entry is missing.
- Returns true if `pointsTo(file, path.join(root, "AGENTS.md"))`.
- Sets the text to `fs.readFileSync(file, "utf8").trim()` when `entry.isFile()`, otherwise nothing (`undefined`).
- Returns text === "" || text === "@AGENTS.md.

*Source: [upgrade.ts:441–448](../../../../packages/vibestack/src/upgrade.ts#L441-L448)*

### `gitignoreEntriesFor(root, explicitLang?, explicitMode?)`

*Takes `root` (`string`), optional `explicitLang` (`TargetLang`), and optional `explicitMode` (`VibestackMode`); returns `string[]`.*

- Sets the langs to whether `new Set<TargetLang>()`.
- If the explicit language exists, adds the explicit language to the langs.
- When `fs.existsSync(path.join(root, "vibestack.json"))`:
  - Tries the following:
    - Calls `loadConfig(root)`.
    - Adds the config's defaults language to the langs.
    - Walks through each owner in `Object.values(cfg.spec.ownerConfigs)`:
      - Walks through each t in its targets:
        - Adds the t to the langs.
    On failure: handles it with ``.
- Calls `fs.existsSync(path.join(root, "Anchor.toml"))`.
- If the has anchor exists, adds "solana" to the langs.
- If `fs.existsSync(path.join(root, "Cargo.toml"))` and the has anchor is missing, adds "rust" to the langs.
- If `fs.existsSync(path.join(root, "pyproject.toml"))`, adds "python" to the langs.
- If `fs.existsSync(path.join(root, "foundry.toml"))`, adds "solidity" to the langs.
- If `fs.existsSync(path.join(root, "Package.swift"))`, adds "swift" to the langs.
- If `fs.existsSync(path.join(root, "build.gradle.kts"))` or `fs.existsSync(path.join(root, "build.gradle"))`, adds "kotlin" to the langs.
- Sets the is explicit non js to whether the explicit language is set and the non js targets (`NON_JS_TARGETS`) already contains the explicit language.
- Sets the is non js only to `isExplicitNonJs || (langs.size > 0 && [...langs].every((lang) => NON_JS_TARGETS.has…`.
- Sets the is specs only to whether the explicit language is "specs-only" or `(langs.has("specs-only") && !langs.has("vibelang")…`.
- Sets the is vibelang mode to whether `explicitMode === undefined ? explicitLang === "vibelang"` or `(explicitLang` is `undef…`.
- Sets the include js to whether the langs already contains "vibelang" or the langs already contains "ts" or `(hasNodeManifest(root) && !isNonJsOnly)…`.
- Sets the entries to an empty list.
- Sets the seen to whether `new Set<string>()`.
- Sets the add to `(list: readonly string[]) => { for (const item of list) { if (!seen.has(item)) { se…`.
- When the include js exists:
  - When the is vibelang mode exists:
    - Calls `add(JS_GITIGNORE_ENTRIES)`.
  - Otherwise:
    - Calls `add(["node_modules/", "dist/"])`.
    - If `projectUsesVibelang(root)`, calls `add([".vibe/"])`.
    - If `fs.existsSync(path.join(root, "turbo.json"))`, calls `add([".turbo/"])`.
    - If `projectUsesAlchemy(root)` or `projectUsesWrangler(root)`, calls `add([".alchemy/", ".wrangler/"])`.
    - If `projectHasJsTests(root)`, calls `add(["test/__traces__/"])`.
- Otherwise:
  - If the is specs only exists and `fs.existsSync(path.join(root, "package.json"))`, calls `add(["node_modules/"])`.
- Walks through each language in `["rust", "python", "solidity", "solana", "swift", "kotlin",…`:
  - If the langs already contains the language, calls `add(TARGET_GITIGNORE_ENTRIES[lang])`.
- Calls `add(UNIVERSAL_GITIGNORE_ENTRIES)`.
- Returns the entries.

*Source: [upgrade.ts:477–536](../../../../packages/vibestack/src/upgrade.ts#L477-L536)*

### `updateGitignore(root, dryRun?, warn?, explicitLang?, explicitMode?)`

*Takes `root` (`string`), optional `dryRun` (`boolean`), optional `warn` (`(message: string) => void`), optional `explicitLang` (`TargetLang`), and optional `explicitMode` (`VibestackMode`); returns `boolean`.*

- Calls `throughLinks(root, path.join(root, ".gitignore"), warn)` (Where a write to `file` goes so that a link there stays: the file its links lead to; nothing, with a warning, when that is outside `root`.).
- Returns false if the file is missing.
- Sets the previous to `fs.readFileSync(file, "utf8")` when `fs.existsSync(file)`, otherwise "".
- Calls `previous.indexOf(IGNORE_START)`.
- Calls `previous.indexOf(IGNORE_END, start)`.
- Sets the outside to whether `new Set((start >= 0 && end > start ? previous.slice(0, start) + previous.slice(end …`.
- Calls `gitignoreEntriesFor(root, explicitLang, explicitMode).filter((entry) => (entry !== "/CL…`.
- Calls `wanted.filter((entry) => !entry.startsWith("!") && !outside.has(entry))`.
- Calls `wanted.filter((entry) => entry.startsWith("!") ? missing.length > 0 || !outside.has(ent…`.
- Returns false if the start is below 0 and the body's length is missing.
- When the start is at least 0 and the end exceeds the start and the body's length is missing:
  - Sets the eol to "\r\n" when `previous.includes("\r\n")`, otherwise "\n".
  - Calls ``${previous.slice(0, start).trimEnd()}${eol}${eol}${previous.slice(end + IGNORE_END.len…`.
  - Sets the updated to ``${rest}${eol}`` when the rest exists, otherwise "".
  - If the dry run is missing, calls `writeWhole(file, updated)`.
  - Returns true.
- Delegates to `updateMarkedBlock(file, IGNORE_START, IGNORE_END, body.join("\n"), dryRun)`.

*Source: [upgrade.ts:538–557](../../../../packages/vibestack/src/upgrade.ts#L538-L557)*

### `toolchainPins(assets)`

*Takes `assets` (`PackageAssets`); returns `Record<string, string>`.*

Sets the package to the assets' package JSON, then returns `{ ...(pkg.dependencies ?? {}), ...(pkg.peerDependencies ?? {}), ...(pkg.devDependencies ?…`.

*Source: [upgrade.ts:559–566](../../../../packages/vibestack/src/upgrade.ts#L559-L566)*

### `detectNonJsTarget(root)`

*Takes `root` (`string`); returns `TargetLang | undefined`.*

- Calls `path.join(root, "vibestack.json")`.
- When `fs.existsSync(configPath)`:
  - Calls `loadConfig(root)`.
  - Returns the config's defaults language if the non js targets (`NON_JS_TARGETS`) already contains the config's defaults language.
  - Calls `Object.values(config.spec.ownerConfigs)`.
  - Returns `ownerConfigs[0].lang` when the owner configs is non-empty and `ownerConfigs.every((owner) => NON_JS_TARGETS.has(owner.lang) && !owner.targets.includes("vibelang") && !owner.ta…`, otherwise returns nothing (`undefined`).
- Returns "solana" if `fs.existsSync(path.join(root, "Anchor.toml"))`.
- Returns "solidity" if `fs.existsSync(path.join(root, "foundry.toml"))`.
- If `!fs.existsSync(path.join(root, "package.json"))`, delegates to `detectOwnerLang(root)`.
- Returns nothing (`undefined`).

*Source: [upgrade.ts:570–588](../../../../packages/vibestack/src/upgrade.ts#L570-L588)*

### `hasNodeManifest(root)`

*Takes `root` (`string`); returns `boolean`.*

Returns whether `fs.existsSync(path.join(root, "package.json"))` or `fs.existsSync(path.join(root, "pnpm-wor…`.

*Source: [upgrade.ts:590–592](../../../../packages/vibestack/src/upgrade.ts#L590-L592)*

### `detectMode(root)`

*Takes `root` (`string`); returns `VibestackMode`.*

- Returns `loadConfig(root).mode` if `fs.existsSync(path.join(root, "vibestack.json"))`.
- Calls `path.join(root, "package.json")`.
- Sets the package to whether `fs.existsSync(pkgFile) ? JSON.parse(fs.readFileSync(pkgFile, "utf8")) as Record` is below `str…`.
- Returns `loadConfig(root).mode` if `pkg.vibestack?.mode`.
- Sets the all deps to `{ ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) }`.
- Returns "vibelang" if `"vibelang" in allDeps` or `"vibelang-runtime" in allDeps`.
- Calls `path.join(root, "pnpm-workspace.yaml")`.
- Returns "vibelang" if `fs.existsSync(wsFile)` and `/\bvibelang\b/.test(fs.readFileSync(wsFile, "utf8"))`.
- Sets the has existing code to whether `fs.existsSync(path.join(root, "tsconfig.json"))` or `fs.existsSync(path.join(root, "s…`.
- Returns hasExistingCode ? "typescript" : "vibelang.

*Source: [upgrade.ts:594–605](../../../../packages/vibestack/src/upgrade.ts#L594-L605)*

### `updatePostinstall(scripts)`

*Takes `scripts` (`Record<string, string>`); returns `{ changed: boolean; value: string; }`.*

Returns `{ changed: false, value: scripts.postinstall ?? "" }` if `scripts["pnpm:devPreinstall"]?.includes("skill-links")`, sets the current to scripts.postinstall ?? ", returns `{ changed: false, value: current }` if the current is "vibestack link" or `/(?:^| && )vibestack link(?:$| && )/.test(current)`, and returns `{ changed: true, value: current.replace(/^spec init/, "vibestack link") }` when `/^spec init(?:$| && )/.test(current)`, otherwise returns whether `{ changed: true, value: current ? `${current} && vibestack link` : "vibestack link" }`.

*Source: [upgrade.ts:607–619](../../../../packages/vibestack/src/upgrade.ts#L607-L619)*

### `addMissingScripts(json, mode, isWorkspace)`

*Takes `json` (`Record<string, any>`), `mode` (`VibestackMode`), and `isWorkspace` (`boolean`); returns `string[]`.*

- Sets the scripts to `{ ...(json.scripts ?? {}) }`.
- Sets the added to an empty list.
- Sets the core scripts to `[ ["check", "spec check"], ["gen", "spec gen"], ["accept", "spec accept"], ["new", …`.
- For each `[name, cmd]` in `coreScripts`:
  - Sets the existing to the entry for the name in scripts.
  - When the existing is missing:
    - Updates `scripts[name] = cmd`.
    - Appends the name to the added.
  - Otherwise:
    - When `!new RegExp(String.raw`(?:^|[\s;&|(/])(?:spec|vibestack)(?:\.(?:[cm]?[jt]s|cmd|exe))?\s+${name}(?:$|[\s;&|)])`).test(existing)` and `!scripts[…`:
      - Updates `scripts[`spec:${name}`] = cmd`.
      - Appends ``spec:${name}`` to the added.
- When the mode is "vibelang":
  - Sets the mode scripts to `([["dev", "spec studio"], ["test", "vitest run"]] as const)` when the is workspace exists, otherwise `([["dev…`.
  - For each `[name, cmd]` in `modeScripts`:
    - When `!scripts[name]` or the name is "test" and `/no test specified/.test(scripts[name])`:
      - Updates `scripts[name] = cmd`.
      - Appends the name to the added.
- Calls `updatePostinstall(scripts)`.
- When `post.changed`:
  - Updates `scripts.postinstall = post.value`.
  - Appends "postinstall" to the added.
- If `added.length`, updates `json.scripts = scripts`.
- Returns the added.

*Source: [upgrade.ts:621–659](../../../../packages/vibestack/src/upgrade.ts#L621-L659)*

### `initProject(root, options?)`

*Takes `root` (`string`) and optional `options` (`InitOptions`); returns `string[]`.*

- Sets the warn to `options.warn ?? ((message: string) => console.warn(`note: ${message}`))`.
- Calls `resolvePackageAssets()`.
- Sets the explicit language to the options' language.
- Sets the non js language to whether the explicit language is not `undefined ? (NON_JS_TARGETS.has(explicitLang) ? explicitLang : und…`.
- Sets the is non js to whether the non js language is present.
- Sets the mode to whether `options.mode ?? (explicitLang === "specs-only" ? "specs-only" : explicitLang === "t…`.
- Sets the done to an empty list.
- Calls `fs.existsSync(path.join(root, "pnpm-workspace.yaml"))`.
- Calls `path.join(root, "vibestack.json")`.
- Calls `fs.existsSync(configPath)`.
- Sets the should write config to whether the is non js exists or the explicit language is present or the mode is not "vibelang" or `(options.exclude &&…`.
- When the should write config exists:
  - Sets the existing raw to `fs.readFileSync(configPath, "utf8")` when the has config file exists, otherwise nothing (`undefined`).
  - Sets the existing to `JSON.parse(existingRaw)` when the existing raw exists, otherwise an empty object.
  - Sets the exclude block to `options.exclude?.length ? { spec: { ...(existing.spec ?? {}), exclude: [...new Set(…`.
  - Sets the next config to nothing (`undefined`).
  - When the is non js exists:
    - Sets the write mode to `{ mode: options.mode }` when `options.mode`, otherwise whether `(nonJsLang === "specs-only" && (!hasConfigF…`.
    - Sets the write defaults to whether the non js language is not "specs-only" and `(!hasConfigFile || explicitLang !== undefined) ? { de…`.
    - Updates the next config to `{ ...existing, ...writeMode, ...writeDefaults, ...excludeBl…`.
  - Otherwise:
    - When the explicit language is "ts" or the explicit language is "vibelang":
      - Updates the next config to `{ ...existing, mode, defaults: { ...(existing.defaults ?? {…`.
    - Otherwise:
      - Updates the next config to `{ ...existing, mode, ...excludeBlock }`.
  - Sets the next raw to ``${JSON.stringify(nextConfig, null, 2)}\n``.
  - When the has config file is missing or the existing raw is not the next raw:
    - Calls `writeWhole(configPath, nextRaw)`.
    - Appends "vibestack.json" to the done.
- Calls `agentsProcedureFor(root, assets, nonJsLang)`.
- Calls `claudeMdCopiesAgents(root)` (Whether CLAUDE.md is a file of the project's own that copies AGENTS.md, but for Vibestack's marked block, which either may lack or hold in an older form, or but for the marker lines alone, which one of them may have gained.).
- If the procedure is set and `updateAgentsProcedure(root, procedure, false, warn, claudeCopies)` is "updated", appends "AGENTS.md (Vibestack instructions)" to the done.
- If `refreshClaudeMdCopy(root, claudeCopies)`, appends "CLAUDE.md (copy of AGENTS.md)" to the done.
- Calls `makeSkillFilter(root, isNonJs, mode)`.
- Calls `existingSkillFiles(root)`.
- Calls `setupProjectAgents(root, warn)`.
- Sets the agent added to an empty list.
- Sets the skill prefix to ``${SKILL_ROOT}/``.
- Walks through each item in the raw agent added:
  - When the item starts with skillPrefix:
    - Calls `item.slice(skillPrefix.length)`.
    - When `!skillFilter(rel)` and the pre existing skills does not contain the item:
      - Calls `path.join(root, item)`.
      - Calls `fs.rmSync(target, { force: true })`.
      - Calls `pruneEmptyDirs(root, path.dirname(target))`.
      - Skips to the next iteration.
  - Appends the item to the agent added.
- If `agentAdded.length`, appends `...agentAdded` to the done.
- If `updateGitignore(root, false, warn, explicitLang, options.mode)`, appends ".gitignore" to the done.
- Calls `collectManagedAssets(assets, skillFilter)`.
- Calls `path.join(root, "SPEC.md")`.
- When `!fs.lstatSync(specTarget, { throwIfNoEntry: false })` and the managed already contains "SPEC.md":
  - Calls `writeWhole(specTarget, managed.get("SPEC.md")!)`.
  - Appends "SPEC.md" to the done.
- When `fs.lstatSync(path.join(root, ".agents"), { throwIfNoEntry: false })?.isDirectory()`:
  - Calls `readManifest(root)`.
  - Sets the manifest files to `{ ...(prevManifest?.files ?? {}) }`.
  - For each `[rel, content]` in `managed`:
    - When `!(manifestFiles[rel])`:
      - Calls `path.join(root, rel)`.
      - If `fs.existsSync(target)` and `fs.lstatSync(target).isFile()` and `fs.readFileSync(target).equals(content)`, updates `manifestFiles[rel] = sha256(content)`.
  - Sets the next manifest to `{ version: assets.version, files: manifestFiles }`.
  - Sets the next sorted to `JSON.stringify({ version: nextManifest.version, files: Object.fromEntries(Object.en…`.
  - Calls `path.join(root, MANIFEST_PATH)`.
  - Sets the previous raw to `fs.readFileSync(manifestFile, "utf8")` when `fs.existsSync(manifestFile)`, otherwise nothing (`undefined`).
  - When the previous raw is not the next sorted:
    - Calls `writeManifest(root, nextManifest)`.
    - If the previous manifest is missing, appends the manifest path (`MANIFEST_PATH`) to the done.
- Sets the add if missing to `(file: string, content: () => string) => { const target = path.join(root, file); if…`.
- When the is non js is missing and the mode is "vibelang":
  - Calls `addIfMissing("tsconfig.json", () => JSON.stringify({ compilerOptions: { target: "es2023…`.
  - Calls `addIfMissing("vitest.config.ts", () => VITEST_CONFIG)`.
- Sets the spec directory to `loadConfig(root).spec.dir`.
- If `!fs.existsSync(path.join(root, specDir))`, calls `addIfMissing(`${specDir}/index.md`, () => "")`.
- When the non js language is "python":
  - Sets the package slug to `path.basename(path.resolve(root)).toLowerCase().replace(/[^a-z0-9_-]+/g, "-").repla…`.
  - Calls `pkgSlug.replace(/[-_]+/g, "_")`.
  - Sets the module directory to the module name when `fs.existsSync(path.join(root, moduleName))`, otherwise ``src/${moduleName}``.
  - Calls `addIfMissing("pyproject.toml", () => [ "[build-system]", 'requires = ["hatchling"]', 'b…`.
  - Calls `addIfMissing("pyrightconfig.json", () => `${JSON.stringify({ typeCheckingMode: "strict"…`.
- Otherwise:
  - When the non js language is "rust":
    - Sets the crate slug to `path.basename(path.resolve(root)).toLowerCase().replace(/[^a-z0-9_-]+/g, "-").repla…`.
    - Calls `addIfMissing("Cargo.toml", () => [ "[package]", `name = ${JSON.stringify(crateSlug)}`, …`.
    - Calls `addIfMissing("rust-toolchain.toml", () => [ "[toolchain]", 'channel = "stable"', 'compo…`.
- Returns the done if the is non js exists.
- Calls `path.join(root, "package.json")`.
- Sets the JSON to `JSON.parse(fs.readFileSync(pkgFile, "utf8"))` when `fs.existsSync(pkgFile)`, otherwise an empty object.
- Calls `addMissingScripts(json, mode, isWorkspace)`.
- Sets the manifest changed to whether the added scripts is non-empty.
- If `addedScripts.length`, appends ``package.json scripts: ${addedScripts.join(", ")}`` to the done.
- When the mode is "vibelang" and the is workspace is missing:
  - Calls `toolchainPins(assets)`.
  - Sets the has to `{ ...(json.dependencies ?? {}), ...(json.devDependencies ?? {}) }`.
  - Calls `Object.fromEntries(VIBELANG_DEPS.filter((n) => !(n in has) && pins[n]).map((n) => [n, p…`.
  - Calls `Object.fromEntries(VIBELANG_DEV_DEPS.filter((n) => !(n in has) && pins[n]).map((n) => […`.
  - Sets the needed to `[...Object.keys(missingDeps), ...Object.keys(missingDev)]`.
  - When `needed.length`:
    - Updates `json.dependencies = { ...(json.dependencies ?? {}), ...missingDeps }`.
    - Updates `json.devDependencies = { ...(json.devDependencies ?? {}), ...missingDev }`.
    - If `pins["@effect/platform-node"]`, updates `json.pnpm = { ...(json.pnpm ?? {}), overrides: { "@effect/platform-node…`.
    - Updates the manifest changed to true.
    - Appends ``package.json VibeLang toolchain: ${needed.join(", ")} (run…` to the done.
- When the JSON's package manager is missing:
  - Updates `json.packageManager = "pnpm@10.24.0"`.
  - Updates the manifest changed to true.
  - Appends "package.json packageManager: pnpm@10.24.0" to the done.
- When the JSON's engines node is undefined:
  - Updates `json.engines = { ...(json.engines ?? {}), node: `>=${MIN_NODE}` }`.
  - Updates the manifest changed to true.
  - Appends whether ``package.json engines.node:` is at least `${MIN_NODE}`` to the done.
- When the JSON's type is missing:
  - Updates `json.type = "module"`.
  - Updates the manifest changed to true.
  - Appends 'package.json "type": "module"' to the done.
- Otherwise:
  - If the JSON is not a module, calls `warn(`package.json: "type" is ${JSON.stringify(json.type)}; ES imports in src/ and test…`.
- If the manifest changed exists, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.
- Returns the done.

*Source: [upgrade.ts:661–884](../../../../packages/vibestack/src/upgrade.ts#L661-L884)*

### `resolveLocalPackage(root, fromPath)`

*Takes `root` (`string`) and `fromPath` (`string`); returns `{ spec: string; dir?: string; }`.*

- Calls `path.resolve(root, fromPath)`.
- Throws an error (`--from path does not exist: ${resolved}`) if `!fs.existsSync(resolved)`.
- Returns whether `{ spec: `file:${path.relative(root, resolved).split(path.sep).join("/") || resolved}` }` if `fs.statSync(resolved).isFile()`.
- Calls `path.join(resolved, "packages", "vibestack")`.
- Sets the package directory to the nested package when `fs.existsSync(path.join(nestedPkg, "package.json"))`, otherwise the resolved.
- Throws an error if `!fs.existsSync(path.join(pkgDir, "package.json"))`.
- Calls `path.relative(root, pkgDir).split(path.sep).join("/")`.
- Returns `{ spec: `file:${rel.startsWith(".") ? rel : `./${rel}`}`, dir: pkgDir }`.

*Source: [upgrade.ts:886–897](../../../../packages/vibestack/src/upgrade.ts#L886-L897)*

### `isCatalogAllowedVersion(spec)`

*Takes `spec` (`string`); returns `boolean`.*

Returns `!/^(?:file:|link:|workspace:|https?:|git\+|git:|github:)/i.test(spec)`.

*Source: [upgrade.ts:899–901](../../../../packages/vibestack/src/upgrade.ts#L899-L901)*

### `formatYamlScalar(value)`

*Takes `value` (`string`); returns `string`.*

Returns whether `/[:\s#"'{}[\],&*?|>!%@`]/.test(value) ? JSON.stringify(value) : value`.

*Source: [upgrade.ts:903–905](../../../../packages/vibestack/src/upgrade.ts#L903-L905)*

### `yamlBlockKey(line)`

The key a top-level line of pnpm-workspace.yaml opens a block of indented lines with, a comment after it allowed; none for a key written with its value.

*Takes `line` (`string`); returns `string | undefined`.*

Returns `/^([A-Za-z0-9_-]+):\s*(?:#.*)?$/.exec(line)?.[1]`.

*Source: [upgrade.ts:908](../../../../packages/vibestack/src/upgrade.ts#L908)*

### `indentOf(line)`

*Takes `line` (`string`); returns `number`.*

Returns `line.length - line.trimStart().length`.

*Source: [upgrade.ts:913](../../../../packages/vibestack/src/upgrade.ts#L913)*

### `yamlBlock(lines, section)`

The block of pnpm-workspace.yaml that holds `section`: a top-level block, and for `catalog` the default catalog, written as `catalog:` or under `catalogs:` as `default:`.

*Takes `lines` (`string[]`) and `section` (`"catalog" | "overrides"`); returns `YamlBlock | undefined`.*

- Sets the top to `(key: string) => { const header = lines.findIndex((line) => yamlBlockKey(line) === …`.
- Calls `top(section)`.
- Sets the named to `top("catalogs")` when the block is missing and the section is "catalog", otherwise nothing (`undefined`).
- Returns the block if the named is missing.
- For let header = named.header + 1; header < named.end; header++:
  - Calls `/^(\s+)["']?default["']?:\s*(?:#.*)?$/.exec(lines[header]!)`.
  - When the head exists:
    - Sets the end to `header + 1`.
    - While the end is below the named's end and `(!lines[end]!.trim() || lines[end]!.trim…`:
      - Increments the end.
    - Returns `{ header, end, parent: named.header }`.
- Returns nothing (`undefined`).

*Source: [upgrade.ts:916–935](../../../../packages/vibestack/src/upgrade.ts#L916-L935)*

### `flowEntries(map)`

The entries of a YAML flow mapping on one line, as `{a: ^1, "b": 2}`, each key and value as written; none when it is not one, or nests another.

*Takes `map` (`string`); returns `[string, string][] | undefined`.*

- Sets the inner to `/^\{(.*)\}$/.exec(map.trim())?.[1]`.
- Returns nothing (`undefined`) if the inner is missing or `/[{}[\]]/.test(inner.replace(/"[^"]*"|'[^']*'/g, ""))`.
- Calls `(inner.match(/(?:"[^"]*"|'[^']*'|[^,])+/g) ?? []).map((item) => item.trim()).filter(Boo…`.
- Calls `items.map((item) => /^("[^"]*"|'[^']*'|[^"'\s:][^:]*?)\s*:\s+(\S.*)$/.exec(item))`.
- Returns `entries.every(Boolean) ? entries.map((entry) => [entry![1]!, entry![2]!.trim()]) : undefi…`.

*Source: [upgrade.ts:938–944](../../../../packages/vibestack/src/upgrade.ts#L938-L944)*

### `blockStyleCatalog(content)`

pnpm-workspace.yaml with its default catalog, when written as a flow mapping on one line (`catalog: {}`, or `default: {vibestack: ^0.3.0}` under `catalogs:`), rewritten as a block of indented lines that the pins are edited in; none when it is written in another way that cannot be edited, as a flow mapping across lines.

*Takes `content` (`string`); returns `string | undefined`.*

- Sets the eol to "\r\n" when `content.includes("\r\n")`, otherwise "\n".
- Calls `content.split(/\r?\n/)`.
- Sets the expand to `(at: number, indent: string, key: string, map: string) => { const entries = flowEnt…`.
- Sets the flow to `(line: string, key: string) => new RegExp(`^(\\s*)(["']?${key}["']?):[ \\t]+([^#\\s…`.
- Finds the position in the lines where `flow(line, "catalog")` is not null and `!/^\s/.test(lin…`.
- When the top is at least 0:
  - Calls `flow(lines[top]!, "catalog")`.
  - Returns `expand(top, indent!, key!, map!) ? lines.join(eol) : undefined`.
- Finds the position in the lines where `/^catalogs:/.test(line)`.
- Returns the content if the named is below 0.
- Calls `flow(lines[named]!, "catalogs")`.
- Returns `/(?:^|[{,\s])["']?default["']?\s*:/.test(inline[3]!) ? undefined : content` if the inline exists.
- Finds the position in `lines.slice(named + 1)` where `/^[^\s#]/.test(line)`.
- Calls `lines.slice(named + 1, body < 0 ? undefined : named + 1 + body).filter((line) => line.t…`.
- Sets the depth to `indentOf(children[0]!)` when `children.length`, otherwise 0.
- Finds the position in the lines `(line, i) => i > named && (body < 0 || i <= named + body) &…`.
- Returns the content if the at is below 0.
- Calls `flow(lines[at]!, "default")`.
- Returns `expand(at, indent!, key!, map!) ? lines.join(eol) : undefined`.

*Source: [upgrade.ts:951–974](../../../../packages/vibestack/src/upgrade.ts#L951-L974)*

### `catalogName(content)`

How a change to pnpm-workspace.yaml's default catalog is named: after the way the file writes it.

*Takes `content` (`string`); returns `"catalog" | "catalogs.default"`.*

Returns whether `yamlBlock(content.split(/\r?\n/), "catalog")?.parent` is `undefined ? "catalog" : "catalog…`.

*Source: [upgrade.ts:977](../../../../packages/vibestack/src/upgrade.ts#L977)*

### `replaceYamlPin(content, section, pkg, nextValue)`

*Takes `content` (`string`), `section` (`"catalog" | "overrides"`), `pkg` (`string`), and `nextValue` (`string | undefined`); returns `{ text: string; changed: boolean; found: boolean; }`.*

- Sets the eol to "\r\n" when `content.includes("\r\n")`, otherwise "\n".
- Calls `content.split(/\r?\n/)`.
- Calls `pkg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.
- Sets the key pattern to `new RegExp(`^(\\s+)(["']?${escaped}["']?):\\s*(.+?)\\s*$`)`.
- Calls `yamlBlock(lines, section)` (The block of pnpm-workspace.yaml that holds `section`: a top-level block, and for `catalog` the default catalog, written as `catalog:` or under `catalogs:` as `default:`.).
- Sets the at to `block ? lines.findIndex((line, i) => i > block.header && i < block.end && keyPatter…`.
- Returns `{ text: content, changed: false, found: false }` if the block is missing or the at is below 0.
- Calls `keyPattern.exec(lines[at]!)`.
- When the next value is present:
  - Returns `{ text: content, changed: false, found: true }` if `match[3]!.replace(/\s+#.*$/, "").replace(/^["']|["']$/g, "") === nextValue`.
  - Updates `lines[at] = `${match[1]}${match[2]}: ${formatYamlScalar(nextValue)}``.
  - Returns `{ text: lines.join(eol), changed: true, found: true }`.
- Calls `lines.splice(at, 1)`.
- Sets the has entry to `(header: number) => { for (let j = header + 1; j < lines.length && !/^[^\s#]/.test(…`.
- Sets the remove top to `(header: number) => { lines.splice(header, 1); if (header > 0 && lines[header - 1]?…`.
- When `!hasEntry(block.header)`:
  - When the block's parent is missing:
    - Calls `removeTop(block.header)`.
  - Otherwise:
    - Calls `lines.splice(block.header, 1)`.
    - If `!hasEntry(block.parent)`, calls `removeTop(block.parent)`.
- Returns `{ text: lines.join(eol), changed: true, found: true }`.

*Source: [upgrade.ts:979–1013](../../../../packages/vibestack/src/upgrade.ts#L979-L1013)*

### `addYamlPin(content, section, pkg, value)`

`content` with `pkg: value` under `section`, added at the section's end, or in a new section at the file's end, when the section names no `pkg`; none when the section is there but not as a block of indented lines, as `overrides: {}` is.

*Takes `content` (`string`), `section` (`"catalog" | "overrides"`), `pkg` (`string`), and `value` (`string`); returns `string | undefined`.*

- Returns the content if `replaceYamlPin(content, section, pkg, undefined).found`.
- Sets the eol to "\r\n" when `content.includes("\r\n")`, otherwise "\n".
- Calls `content.split(/\r?\n/)`.
- Calls `yamlBlock(lines, section)` (The block of pnpm-workspace.yaml that holds `section`: a top-level block, and for `catalog` the default catalog, written as `catalog:` or under `catalogs:` as `default:`.).
- Sets the entry to `(indent: string) => `${indent}${formatYamlScalar(pkg)}: ${formatYamlScalar(value)}``.
- Returns nothing (`undefined`) if the block is missing and `lines.some((line) => line.startsWith(`${section}:`))`.
- Returns ``${content.trimEnd()}${eol}${eol}${section}:${eol}${entry(" ")}${eol}`` if the block is missing.
- Sets the end to the block's end.
- While the end exceeds `block.header + 1` and `!lines[end - 1]!.trim()`:
  - Decrements the end.
- Finds the entry in `lines.slice(block.header + 1, end)` where `/^\s+[^#\s]/.test(line)`.
- Calls `lines.splice(end, 0, entry(first ? /^\s+/.exec(first)![0] : " ".repeat(indentOf(lines[b…`.
- Delegates to `lines.join(eol)`.

*Source: [upgrade.ts:1019–1032](../../../../packages/vibestack/src/upgrade.ts#L1019-L1032)*

### `templateOverrides(assets)`

The overrides of the starter template's pnpm-workspace.yaml, the one list of them.

*Takes `assets` (`PackageAssets`); returns `(readonly [string, string])[]`.*

Throws an error if `!fs.existsSync(assets.templateWorkspace)`, sets the block to `takeYamlBlock(fs.readFileSync(assets.templateWorkspace, "utf8").split(/\r?\n/), "ov…`, and delegates to `block.flatMap((line) => { const pin = /^\s+["']?([^"':\s]+)["']?:\s*["']?([^"'\s#]+)/.e…`.

*Source: [upgrade.ts:1035–1042](../../../../packages/vibestack/src/upgrade.ts#L1035-L1042)*

### `memberDirectories(root)`

Each workspace package directory as a path from the root, honoring pnpm-workspace.yaml / package.json workspaces.

*Takes `root` (`string`); returns `string[]`.*

Delegates to `workspaceMemberDirs(root)`.

*Source: [upgrade.ts:1045–1047](../../../../packages/vibestack/src/upgrade.ts#L1045-L1047)*

### `memberSpec(root, member, spec)`

`spec` as the package.json in `member` names it: a relative `file:` or `link:` path is read from the directory of the manifest that holds it.

*Takes `root` (`string`), `member` (`string`), and `spec` (`string`); returns `string`.*

Calls `/^(file|link):(.+)$/.exec(spec)`, returns the spec if the local is missing or `path.isAbsolute(local[2]!)`, calls `path.relative(path.join(root, member), path.resolve(root, local[2]!)).split(path.sep).j…`, and returns whether ``${local[1]}:${rel` is "" ? "." : rel.startsWith(".") ? rel : `./${rel}`}`.

*Source: [upgrade.ts:1050–1055](../../../../packages/vibestack/src/upgrade.ts#L1050-L1055)*

### `rewriteMemberVibestackSpecs(root, targetSpec, dryRun, bumped)`

*Takes `root` (`string`), `targetSpec` (`string`), `dryRun` (`boolean`), and `bumped` (`string[]`).*

- Walks through each member in `memberDirectories(root)`:
  - Calls `path.join(root, member, "package.json")`.
  - Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))`.
  - Calls `memberSpec(root, member, targetSpec)` (`spec` as the package.json in `member` names it: a relative `file:` or `link:` path is read from the directory of the manifest that holds it.).
  - Sets the changed to false.
  - Walks through each field in `["devDependencies", "dependencies"] as const`:
    - When `json[field]` and `"vibestack" in json[field]` and `json[field].vibestack` is not the spec:
      - Updates `json[field].vibestack = spec`.
      - Updates the changed to true.
      - Appends whether ``${member}/package.json ${field}.vibestack -` exceeds `${spec}`` to the bumped.
  - If the changed exists and the dry run is missing, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.

*Source: [upgrade.ts:1057–1072](../../../../packages/vibestack/src/upgrade.ts#L1057-L1072)*

### `fromDefaultCatalog(spec)`

Whether a version is the default catalog's: `catalog:`, or `catalog:default`, its name.

*Takes `spec`; returns `boolean`.*

Returns spec === "catalog:" || spec === "catalog:default.

*Source: [upgrade.ts:1075](../../../../packages/vibestack/src/upgrade.ts#L1075)*

### `referencesCatalog(root)`

Whether the root or a workspace package takes vibestack from the default catalog.

*Takes `root` (`string`); returns `boolean`.*

Delegates to `[".", ...memberDirectories(root)].some((dir) => { try { const json = JSON.parse(fs.read…`.

*Source: [upgrade.ts:1078–1087](../../../../packages/vibestack/src/upgrade.ts#L1078-L1087)*

### `bumpVibestackSpec(root, targetSpec, dryRun, addIfMissing?, warn?)`

*Takes `root` (`string`), `targetSpec` (`string`), `dryRun` (`boolean`), optional `addIfMissing` (`boolean`), and optional `warn` (`(message: string) => void`); returns `string[]`.*

- Sets the bumped to an empty list.
- Calls `isCatalogAllowedVersion(targetSpec)`.
- Calls `path.join(root, "pnpm-workspace.yaml")`.
- When `fs.existsSync(wsFile)`:
  - Calls `fs.readFileSync(wsFile, "utf8")`.
  - Calls `blockStyleCatalog(written)` (pnpm-workspace.yaml with its default catalog, when written as a flow mapping on one line (`catalog: {}`, or `default: {vibestack: ^0.3.0}` under `catalogs:`), rewritten as a block of indented lines that the pins are edited in; none when it is written in another way that cannot be edited, as a flow mapping across lines.).
  - Sets the raw to `blocked ?? written`.
  - When the blocked is missing and `referencesCatalog(root)`:
    - Calls `warn(`pnpm-workspace.yaml writes its default catalog in braces across lines or nested i…`.
  - Otherwise:
    - When the allow catalog exists:
      - Calls `replaceYamlPin(raw, "catalog", "vibestack", targetSpec)`.
      - Sets the added to nothing (`undefined`) when `updated.found` or `!referencesCatalog(root)`, otherwise `addYamlPin(raw, "catalog", …`.
      - When `updated.found` or the added is present:
        - When `updated.changed` or the added is present:
          - If the dry run is missing, calls `writeWhole(wsFile, added ?? updated.text)`.
          - Appends whether ``pnpm-workspace.yaml ${catalogName(raw)}.vibestack -` exceeds `${tar…` to the bumped.
        - Returns the bumped.
    - Otherwise:
      - Calls `replaceYamlPin(raw, "catalog", "vibestack", undefined)`.
      - When `removed.changed`:
        - If the dry run is missing, calls `writeWhole(wsFile, removed.text)`.
        - Appends ``pnpm-workspace.yaml ${catalogName(raw)}.vibestack removed`` to the bumped.
- Calls `path.join(root, "package.json")`.
- When `fs.existsSync(pkgFile)`:
  - Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))`.
  - Sets the updated root to false.
  - Walks through each field in `["devDependencies", "dependencies"] as const`:
    - When `json[field]` and `"vibestack" in json[field]`:
      - When the allow catalog is missing or `!fromDefaultCatalog(json[field].vibestack)`:
        - When `json[field].vibestack` is not the target spec:
          - Updates `json[field].vibestack = targetSpec`.
          - If the dry run is missing, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.
          - Appends whether ``package.json ${field}.vibestack -` exceeds `${targetSpec}`` to the bumped.
        - Updates the updated root to true.
        - Exits the loop.
      - Updates the updated root to true.
      - Exits the loop.
  - When the updated root is missing and the add if missing exists:
    - Updates `json.devDependencies = { ...(json.devDependencies ?? {}), vibestack: targetSpec }`.
    - If the dry run is missing, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.
    - Appends whether ``package.json devDependencies.vibestack -` exceeds `${targetSpec}`` to the bumped.
- If the allow catalog is missing and `fs.existsSync(wsFile)`, calls `rewriteMemberVibestackSpecs(root, targetSpec, dryRun, bumped)`.
- Returns the bumped.

*Source: [upgrade.ts:1089–1146](../../../../packages/vibestack/src/upgrade.ts#L1089-L1146)*

### `followsEffect(pkg)`

An override released with Effect at its version, which an upgrade keeps at the Effect it pins; the others are the project's to move.

*Takes `pkg` (`string`); returns `boolean`.*

Delegates to `pkg.startsWith("@effect/")`.

*Source: [upgrade.ts:1149](../../../../packages/vibestack/src/upgrade.ts#L1149)*

### `bumpStudioSpecIfDeclared(root, targetVersion, dryRun, bumped)`

*Takes `root` (`string`), `targetVersion` (`string`), `dryRun` (`boolean`), and `bumped` (`string[]`).*

- Sets the bare to `targetVersion.slice(1)` when the target version starts with "v", otherwise the target version.
- Returns if `!RELEASE_VERSION.test(bare)`.
- Calls `versionedReleaseTarballUrl("vibestack-studio", bare)`.
- Sets the manifests to `[path.join(root, "package.json"), ...memberDirectories(root).map((member) => path.j…`.
- Walks through each package file in the manifests:
  - When `fs.existsSync(pkgFile)`:
    - Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))`.
    - Sets the changed to false.
    - Walks through each field in `["devDependencies", "dependencies"] as const`:
      - When `json[field]` and `"vibestack-studio" in json[field]` and `json[field]["vibestack-studio"]` is not the studio spec:
        - Updates `json[field]["vibestack-studio"] = studioSpec`.
        - Updates the changed to true.
        - Calls `path.relative(root, pkgFile).split(path.sep).join("/")`.
        - Appends whether ``${rel} ${field}.vibestack-studio -` exceeds `${studioSpec}`` to the bumped.
    - If the changed exists and the dry run is missing, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.

*Source: [upgrade.ts:1151–1170](../../../../packages/vibestack/src/upgrade.ts#L1151-L1170)*

### `alignPackageJsonPins(root, pkgFile, pins, dryRun, pinned)`

*Takes `root` (`string`), `pkgFile` (`string`), `pins` (`Record<string, string>`), `dryRun` (`boolean`), and `pinned` (`string[]`).*

- Returns if `!fs.existsSync(pkgFile)`.
- Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))`.
- Calls `path.relative(root, pkgFile).split(path.sep).join("/")`.
- Sets the prefix to "" when the direction is "package.json", otherwise ``${rel} ``.
- Sets the modified to false.
- Walks through each field in `["dependencies", "devDependencies"] as const`:
  - When `json[field]`:
    - Walks through each package in the aligned pins (`ALIGNED_PINS`):
      - Sets the cur to `json[field][pkg]`.
      - When the cur exists and `!fromDefaultCatalog(cur)` and `pins[pkg]` and the cur is not the entry for the package in pins:
        - Updates `json[field][pkg] = pins[pkg]`.
        - Updates the modified to true.
        - Appends whether ``${prefix}${field}.${pkg} -` exceeds `${pins[pkg]}`` to the pinned.
- If the modified exists and the dry run is missing, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.

*Source: [upgrade.ts:1172–1190](../../../../packages/vibestack/src/upgrade.ts#L1172-L1190)*

### `alignToolchainPins(root, assets, dryRun)`

*Takes `root` (`string`), `assets` (`PackageAssets`), and `dryRun` (`boolean`); returns `string[]`.*

- Calls `toolchainPins(assets)`.
- Sets the pinned to an empty list.
- Calls `path.join(root, "pnpm-workspace.yaml")`.
- When `fs.existsSync(wsFile)`:
  - Calls `fs.readFileSync(wsFile, "utf8")`.
  - Sets the modified to false.
  - Walks through each package in the aligned pins (`ALIGNED_PINS`):
    - When `pins[pkg]`:
      - Calls `replaceYamlPin(raw, "catalog", pkg, pins[pkg])`.
      - When `next.changed`:
        - Updates the raw to the next's text.
        - Updates the modified to true.
        - Appends whether ``${catalogName(raw)}.${pkg} -` exceeds `${pins[pkg]}`` to the pinned.
  - For each `[pkg]` in `pins.effect ? templateOverrides(assets).filter(([pkg]) => f…`:
    - Calls `replaceYamlPin(raw, "overrides", pkg, pins.effect)`.
    - When `next.changed`:
      - Updates the raw to the next's text.
      - Updates the modified to true.
      - Appends whether ``overrides.${pkg} -` exceeds `${pins.effect}`` to the pinned.
  - If the modified exists and the dry run is missing, calls `writeWhole(wsFile, raw)`.
- Calls `alignPackageJsonPins(root, path.join(root, "package.json"), pins, dryRun, pinned)`.
- When `fs.existsSync(wsFile)`:
  - Walks through each member in `memberDirectories(root)`:
    - Calls `alignPackageJsonPins(root, path.join(root, member, "package.json"), pins, dryRun, pinne…`.
- Returns the pinned.

*Source: [upgrade.ts:1192–1225](../../../../packages/vibestack/src/upgrade.ts#L1192-L1225)*

### `takeYamlBlock(lines, key)`

A top-level block of pnpm-workspace.yaml, taken out of `lines` with the blank line before it: where it stood and its indented lines.

*Takes `lines` (`string[]`) and `key` (`string`); returns `{ at: number; body: string[]; } | undefined`.*

- Finds the position in the lines where `yamlBlockKey(line)` is the key.
- Returns nothing (`undefined`) if the start is below 0.
- Sets the end to `start + 1`.
- While the end is below the lines' length and `(/^\s/.test(lines[end]) || lines[end]…`:
  - Increments the end.
- While the end exceeds `start + 1` and `lines[end - 1].trim()` is "":
  - Decrements the end.
- Sets the at to `start - 1` when the start exceeds 0 and `lines[start - 1].trim()` is "", otherwise the start.
- Returns `{ at, body: lines.splice(at, end - at).slice(start - at + 1) }`.

*Source: [upgrade.ts:1228–1236](../../../../packages/vibestack/src/upgrade.ts#L1228-L1236)*

### `yamlName(line)`

*Takes `line` (`string`); returns `string | undefined`.*

Returns `/^\s+(?:-\s+)?["']?([^"':\s]+)["']?/.exec(line)?.[1]`.

*Source: [upgrade.ts:1238](../../../../packages/vibestack/src/upgrade.ts#L1238)*

### `builtDependencyLists(raw)`

pnpm-workspace.yaml with an `allowBuilds:` map, which pnpm 10.24 ignores, rewritten as the lists it reads: a package allowed to build joins `onlyBuiltDependencies` and one refused joins `ignoredBuiltDependencies`, beside what those lists held.

*Takes `raw` (`string`); returns `string | undefined`.*

- Sets the eol to "\r\n" when `raw.includes("\r\n")`, otherwise "\n".
- Calls `raw.split(/\r?\n/)`.
- Returns nothing (`undefined`) if `!lines.some((line) => yamlBlockKey(line) === "allowBuilds")`.
- Sets the listed to `(key: string) => (takeYamlBlock(lines, key)?.body ?? []).flatMap((line) => yamlName…`.
- Sets the only to `new Set(listed("onlyBuiltDependencies"))`.
- Sets the ignored to `new Set(listed("ignoredBuiltDependencies"))`.
- Calls `takeYamlBlock(lines, "allowBuilds")` (A top-level block of pnpm-workspace.yaml, taken out of `lines` with the blank line before it: where it stood and its indented lines.).
- Walks through each line in the allow's body:
  - Calls `yamlName(line)`.
  - Sets the allowed to `/:\s*(true|false)\s*$/.exec(line)?.[1]`.
  - If the name exists and the allowed exists, calls `(allowed === "true" ? only : ignored).add(name)`.
- Sets the block to `(key: string, names: Set<string>) => names.size ? ["", `${key}:`, ...[...names].sor…`.
- Sets the lists to `[...block("onlyBuiltDependencies", only), ...block("ignoredBuiltDependencies", igno…`.
- Calls `lines.splice(allow.at, 0, ...(allow.at === 0 ? lists.slice(1) : lists))`.
- Delegates to `lines.join(eol)`.

*Source: [upgrade.ts:1244–1261](../../../../packages/vibestack/src/upgrade.ts#L1244-L1261)*

### `repairWorkspaceRoot(root, assets, mode, dryRun, warn)`

What a workspace root made before 0.3.3 lacks, each change named: build permissions pnpm reads and, in VibeLang mode, the template's overrides it names no pin for and `vibelang-runtime`, which the root's generated `.effect.vibe` code imports. It only adds what is missing, so a second run changes nothing and a pin the root names stays. Overrides written other than as a block of indented lines are left as they are, with a warning naming what they lack.

*Takes `root` (`string`), `assets` (`PackageAssets`), `mode` (`VibestackMode`), `dryRun` (`boolean`), and `warn` (`(message: string) => void`); returns `string[]`.*

- Calls `path.join(root, "pnpm-workspace.yaml")`.
- Calls `path.join(root, "package.json")`.
- Returns an empty list if `!fs.existsSync(wsFile)` or `!fs.existsSync(pkgFile)`.
- Sets the repaired to an empty list.
- Calls `fs.readFileSync(wsFile, "utf8")`.
- Sets the text to `builtDependencyLists(raw) ?? raw`.
- If the text is not the raw, appends pnpm-workspace.yaml allowBuilds -> onlyBuiltDependencies, … to the repaired.
- Sets the unadded to an empty list.
- For each `[pkg, pin]` in `mode === "vibelang" ? templateOverrides(assets) : []`:
  - Calls `addYamlPin(text, "overrides", pkg, pin)` (`content` with `pkg: value` under `section`, added at the section's end, or in a new section at the file's end, when the section names no `pkg`; none when the section is there but not as a block of indented lines, as `overrides: {}` is.).
  - When the next is missing:
    - Appends ``${pkg}: ${pin}`` to the unadded.
  - Otherwise:
    - If the next is not the text, appends whether ``pnpm-workspace.yaml overrides.${pkg} -` exceeds `${pin}`` to the repaired.
  - Updates the text to `next ?? text`.
- If `unadded.length`, calls `warn(`pnpm-workspace.yaml: overrides is not a block of indented lines, so it was left a…`.
- If the text is not the raw and the dry run is missing, calls `writeWhole(wsFile, text)`.
- Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))`.
- Calls `path.join(root, "gen")`.
- Sets the generates effect to whether `fs.existsSync(path.join(root, "spec"))` or `(fs.existsSync(gen) && fs.readdirSync(gen…`.
- Sets the pin to "catalog:" when `replaceYamlPin(raw, "catalog", "vibelang-runtime", undefined).found`, otherwise `…`.
- When the mode is "vibelang" and the generates effect exists and the pin exists and `!("vibelang-runtime" in { ...json.dependencies, ...json.devDependencies })`:
  - Updates `json.devDependencies = { ...json.devDependencies, "vibelang-runtime": pin }`.
  - If the dry run is missing, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.
  - Appends whether ``package.json devDependencies.vibelang-runtime -` exceeds `${pin}`` to the repaired.
- Returns the repaired.

*Source: [upgrade.ts:1272–1299](../../../../packages/vibestack/src/upgrade.ts#L1272-L1299)*

### `signOffNotice(trees, nonJs?)`

*Takes `trees` (`string[]`) and optional `nonJs` (`boolean`); returns `string`.*

- Calls `trees.map((tree) => (tree === "." ? "this project" : tree))`.
- Sets the one to whether the names' length is 1.
- Sets the check cmd to "vibestack check" when the non js exists, otherwise "pnpm check".
- Sets the accept cmd to "vibestack accept" when the non js exists, otherwise "pnpm accept".
- Returns ``signOff now defaults to false: ${names.join(" and ")} ${one ? "records reviews in its" :…`.

*Source: [upgrade.ts:1303–1309](../../../../packages/vibestack/src/upgrade.ts#L1303-L1309)*

### `releaseParts(version)`

*Takes `version` (`string`); returns `number[]`.*

Delegates to `version.replace(/^v/, "").split(/[-+]/)[0].split(".").map(Number)`.

*Source: [upgrade.ts:1311](../../../../packages/vibestack/src/upgrade.ts#L1311)*

### `atMost(version, limit)`

*Takes `version` (`string`) and `limit` (`number[]`); returns `boolean`.*

Calls `releaseParts(version)`, finds the position in the limit `(part, i) => (parts[i] ?? 0) !== part`, and returns whether the at is below 0 or `(parts[at] ?? 0)` is below the entry for the at in limit.

*Source: [upgrade.ts:1312–1316](../../../../packages/vibestack/src/upgrade.ts#L1312-L1316)*

### `recordsReviewsUnchosen(root)`

The root, then each workspace package with a spec tree and a check of its own, that has reviews recorded in its ledger and names no `signOff`: a check there, without a sign-off, now records them itself. An unreadable configuration or ledger records none.

*Takes `root` (`string`); returns `string[]`.*

Delegates to `[".", ...memberDirectories(root)].filter((tree) => { const at = path.join(root, tree); …`.

*Source: [upgrade.ts:1323–1333](../../../../packages/vibestack/src/upgrade.ts#L1323-L1333)*

### `pruneEmptyDirs(root, startDir)`

*Takes `root` (`string`) and `startDir` (`string`).*

- Sets the directory to the start directory.
- Calls `path.join(root, ".agents")`.
- While the directory starts with stop + path.sep:
  - Tries the following:
    - If `fs.readdirSync(dir).length` exceeds 0, exits the loop.
    - Calls `fs.rmdirSync(dir)`.
    On failure:
      - Exits the loop.
  - Updates the directory to `path.dirname(dir)`.

*Source: [upgrade.ts:1335–1345](../../../../packages/vibestack/src/upgrade.ts#L1335-L1345)*

### `resolveSafeManifestTarget(root, rel)`

*Takes `root` (`string`) and `rel` (`string`); returns `string | undefined`.*

- Calls `rel.replaceAll("\\", "/")`.
- Returns nothing (`undefined`) if the normalized is missing or the normalized starts with "/" or `normalized.split("/").includes("..")`.
- Calls `path.resolve(root)`.
- Calls `path.resolve(resolvedRoot, rel)`.
- Calls `path.relative(resolvedRoot, target)`.
- Returns nothing (`undefined`) when the relative is missing or the relative starts with ".." or `path.isAbsolute(relative)`, otherwise returns the target.

*Source: [upgrade.ts:1347–1355](../../../../packages/vibestack/src/upgrade.ts#L1347-L1355)*

### `fetchAndExtractReleasePackage(root, version)`

*Takes `root` (`string`) and `version` (`string`); asynchronously returns `Promise<{ dir?: string; tempDir?: string; }>`.*

- Calls `path.resolve(root, version)`.
- When `fs.existsSync(localCandidate)`:
  - Calls `fs.statSync(localCandidate)`.
  - When `stat.isDirectory()`:
    - Calls `resolveLocalPackage(root, version)`.
    - Returns `{ dir: local.dir }` if `local.dir`.
  - When `stat.isFile()`:
    - Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-upgrade-"))`.
    - Tries the following:
      - Awaits `exec("tar", ["-xzf", localCandidate, "-C", tempDir], root)`.
      - Throws an error if the extracted's status is not 0 or `extracted.stopped`.
      - Sets the package directory to `fs.existsSync(path.join(tempDir, "package", "package.json")) ? path.join(tempDir, "…`.
      - Throws an error (`tarball ${localCandidate} does not contain a vibestack package.json`) if `!fs.existsSync(path.join(pkgDir, "package.json"))`.
      - Returns `{ dir: pkgDir, tempDir }`.
      If `error (error)` occurs:
        - Calls `fs.rmSync(tempDir, { recursive: true, force: true })`.
        - Throws `error`.
- Calls `resolvePackageAssets()`.
- Calls `version.replace(/^v/, "")`.
- Returns an empty object if `RELEASE_VERSION.test(version)` and the bare is the current assets' version.
- Awaits `resolveReleaseSpec(version)`.
- Throws an error if `!/^https?:\/\//i.test(spec)`.
- Awaits `fetch(spec, { redirect: "follow", signal: AbortSignal.timeout(LATEST_RELEASE_TIMEOUT_MS…`.
- Throws an error if the response's ok is missing.
- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-upgrade-"))`.
- Tries the following:
  - Calls `path.join(tempDir, "vibestack.tgz")`.
  - Calls `fs.writeFileSync(tgzPath, Buffer.from(await response.arrayBuffer()))`.
  - Awaits `exec("tar", ["-xzf", tgzPath, "-C", tempDir], root)`.
  - Throws an error if the extracted's status is not 0 or `extracted.stopped`.
  - Sets the package directory to `fs.existsSync(path.join(tempDir, "package", "package.json")) ? path.join(tempDir, "…`.
  - Throws an error if `!fs.existsSync(path.join(pkgDir, "package.json"))`.
  - Returns `{ dir: pkgDir, tempDir }`.
  If `error (error)` occurs:
    - Calls `fs.rmSync(tempDir, { recursive: true, force: true })`.
    - Throws `error`.

*Source: [upgrade.ts:1357–1416](../../../../packages/vibestack/src/upgrade.ts#L1357-L1416)*

### `readHandedOffList(envVar)`

*Takes `envVar` (`string`); returns `string[]`.*

- Sets the raw to `process.env[envVar]`.
- Returns an empty list if the raw is missing.
- Tries the following:
  - Calls `JSON.parse(raw)`.
  - Returns `Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : []`.
  On failure:
    - Returns an empty list.

*Source: [upgrade.ts:1418–1427](../../../../packages/vibestack/src/upgrade.ts#L1418-L1427)*

### `resolveInstalledEntry(installedPkgDir)`

*Takes `installedPkgDir` (`string`); returns `string | undefined`.*

- Walks through each direction in `["dist/spec.js", "bin/spec.js", "src/spec.ts"]`:
  - Calls `path.join(installedPkgDir, rel)`.
  - Returns the candidate if `fs.existsSync(candidate)`.
- Returns nothing (`undefined`).

*Source: [upgrade.ts:1429–1435](../../../../packages/vibestack/src/upgrade.ts#L1429-L1435)*

### `updateCachedLatestAfterUpgrade(version, upgradedToLatest)`

*Takes `version` (`string`) and `upgradedToLatest` (`boolean`).*

- Calls `parseSemver(version)`.
- Returns if the parsed is missing.
- Calls `defaultVersionCachePath()`.
- Calls `readVersionCache(cacheFile)`.
- Sets the existing parsed to `parseSemver(existing.latest)` when `existing?.latest`, otherwise nothing (`undefined`).
- If the upgraded to latest exists or the existing parsed is missing or `compareSemver(parsed, existingParsed)` is at least 0, calls `writeVersionCache(cacheFile, { latest: parsed.raw, checkedAt: Date.now() })`.

*Source: [upgrade.ts:1437–1446](../../../../packages/vibestack/src/upgrade.ts#L1437-L1446)*

### `upgradeProject(root, options?)`

*Takes `root` (`string`) and optional `options` (`UpgradeOptions`); asynchronously returns `Promise<UpgradeResult>`.*

- Calls `Boolean(options.dryRun)`.
- Calls `Boolean(options.force)`.
- Calls `Boolean(options.finish)`.
- Sets the warn to `options.warn ?? ((message: string) => console.warn(`note: ${message}`))`.
- Calls `detectProjectVibestack(root)`.
- Throws an error if the detected's mode is "authoring".
- Throws an error if the detected's mode is "vendored".
- Calls `readManifest(root)`.
- Sets the from version to `options.fromVersion ?? prevManifest?.version`.
- Sets the bumped to `readHandedOffList("VIBESTACK_UPGRADE_BUMPED")` when the finish exists, otherwise an empty list.
- Sets the handed off pre repaired to `readHandedOffList("VIBESTACK_UPGRADE_PRE_REPAIRED")` when the finish exists, otherwise an empty list.
- Calls `detectNonJsTarget(root)`.
- Sets the is non js to whether the non js language is present.
- Calls `hasNodeManifest(root)`.
- Sets the upgraded to latest to whether the options' from is missing and the options' version is missing or the options' version is "latest".
- Sets the local source directory to nothing (`undefined`).
- Sets the temp extract directory to nothing (`undefined`).
- Runs with guaranteed cleanup:
  - When the finish is missing:
    - When `options.from`:
      - Calls `resolveLocalPackage(root, options.from)`.
      - Updates the local source directory to the local's directory.
      - If the has node exists, appends `...bumpVibestackSpec(root, local.spec, dryRun, !isNonJs, wa…` to the bumped.
    - Otherwise:
      - When the has node exists:
        - Awaits `resolveReleaseSpec(options.version)`.
        - Appends `...bumpVibestackSpec(root, spec, dryRun, !isNonJs, warn)` to the bumped.
        - Sets the version from spec to `/\/vibestack-([^/]+)\.tgz$/.exec(spec)?.[1]`.
        - If the version from spec exists, calls `bumpStudioSpecIfDeclared(root, versionFromSpec, dryRun, bumped)`.
      - Otherwise:
        - When `options.version`:
          - Awaits `fetchAndExtractReleasePackage(root, options.version)`.
          - Updates the local source directory to the fetched's directory.
          - Updates the temp extract directory to the fetched's temp directory.
  - Calls `loadConfig(root)`.
  - Sets the needs repair to whether the is non js is missing and the has node exists and the from version is missing or `atMost(fromVersion, UNREPAIRED_THROUGH)`.
  - Calls `resolvePackageAssets(localSourceDir)`.
  - Sets the pre repaired to the handed off pre repaired when the finish exists, otherwise `(needsRepair ? repairWorkspaceRoot(root, preAssets,…`.
  - When the finish is missing and the dry run is missing and the bumped is non-empty or the pre repaired is non-empty:
    - Awaits `exec("pnpm", ["install"], root)`.
    - Throws an error if the installed's status is not 0 or `installed.stopped`.
  - Calls `path.join(root, "node_modules", "vibestack")`.
  - When the finish is missing and the dry run is missing and the bumped is non-empty and `fs.existsSync(path.join(installedPkgDir, "package.json"))`:
    - Calls `path.resolve(import.meta.dirname, "..")`.
    - Calls `fs.realpathSync(installedPkgDir)`.
    - Sets the current real to `fs.realpathSync(currentPkgDir)` when `fs.existsSync(currentPkgDir)`, otherwise the current package directory.
    - Sets the installed entry to `resolveInstalledEntry(installedPkgDir)` when the installed real is not the current real, otherwise nothing (`undefined`).
    - When the installed entry exists:
      - Sets the finish arguments to `[ installedEntry, "upgrade", "--finish", ...(force ? ["--force"] : []), ...(fromVer…`.
      - Calls `spawnSync(process.execPath, finishArgs, { cwd: root, stdio: "inherit", env: { ...proces…`.
      - Throws `handoff.error` if `handoff.error`.
      - Calls `JSON.parse(fs.readFileSync(path.join(installedPkgDir, "package.json"), "utf8"))`.
      - Returns `{ fromVersion, toVersion: installedPkg.version ?? preAssets.version, dryRun: false, hande…`.
  - Sets the asset base to `localSourceDir ?? (fs.existsSync(path.join(installedPkgDir, "package.json")) ? inst…`.
  - Calls `resolvePackageAssets(assetBase)`.
  - If the has node is missing and `options.version` and the previous manifest's version is not the assets' version, appends whether ``vibestack -` exceeds `${assets.version}`` to the bumped.
  - Sets the post repaired to whether the dry run is missing and `needsRepair ? repairWorkspaceRoot(root, assets, config.mode, false, warn…`.
  - Sets the repaired to `[...new Set([...preRepaired, ...postRepaired])]`.
  - Calls `makeSkillFilter(root, isNonJs, config.mode)`.
  - Calls `collectManagedAssets(assets, skillFilter)`.
  - Sets the previous files to `prevManifest?.files ?? {}`.
  - Sets the next files to an empty object.
  - Sets the added to an empty list.
  - Sets the updated to an empty list.
  - Sets the removed to an empty list.
  - Sets the conflicts to an empty list.
  - For each `[rel, content]` in `managed`:
    - Calls `resolveSafeManifestTarget(root, rel)`.
    - When the target exists:
      - Calls `sha256(content)`.
      - Sets the previous hash to the entry for the direction in prevFiles.
      - Calls `fs.lstatSync(target, { throwIfNoEntry: false })`.
      - When the stat is missing:
        - If the dry run is missing, calls `writeWhole(target, content)`.
        - Appends the direction to the added.
        - Updates `nextFiles[rel] = nextHash`.
        - Skips to the next iteration.
      - When `!stat.isFile()`:
        - Appends the direction to the conflicts.
        - If the previous hash exists, updates `nextFiles[rel] = prevHash`.
        - Calls `warn(`Preserved non-file ${rel} (expected a regular file)`)`.
        - Skips to the next iteration.
      - Calls `sha256(fs.readFileSync(target))`.
      - When the current hash is the next hash:
        - Updates `nextFiles[rel] = nextHash`.
        - Skips to the next iteration.
      - Sets the unmodified to whether the previous hash is set and the current hash is the previous hash.
      - When the unmodified exists or the force exists:
        - If the dry run is missing, calls `writeWithHardLink(target, content, rel === ".agents/claude-settings.json" ? path.join(r…`.
        - Appends the direction to the updated.
        - Updates `nextFiles[rel] = nextHash`.
      - Otherwise:
        - Appends the direction to the conflicts.
        - If the previous hash exists, updates `nextFiles[rel] = prevHash`.
        - Calls `warn(`Preserved locally modified ${rel} (pass --force to overwrite)`)`.
  - For each `[rel, prevHash]` in `Object.entries(prevFiles)`:
    - When `!(managed.has(rel))`:
      - Calls `resolveSafeManifestTarget(root, rel)`.
      - When the target is missing:
        - Calls `warn(`Ignored unsafe manifest path ${rel}`)`.
        - Skips to the next iteration.
      - Calls `fs.lstatSync(target, { throwIfNoEntry: false })`.
      - When the stat exists:
        - When `!stat.isFile()`:
          - Appends ``${rel} (obsolete upstream, non-file preserved)`` to the conflicts.
          - Updates `nextFiles[rel] = prevHash`.
          - Calls `warn(`Preserved non-file ${rel}`)`.
          - Skips to the next iteration.
        - Calls `sha256(fs.readFileSync(target))`.
        - When the current hash is the previous hash or the force exists:
          - When the dry run is missing:
            - Calls `fs.rmSync(target, { force: true })`.
            - Calls `pruneEmptyDirs(root, path.dirname(target))`.
          - Appends the direction to the removed.
        - Otherwise:
          - Appends ``${rel} (obsolete upstream, locally modified)`` to the conflicts.
          - Updates `nextFiles[rel] = prevHash`.
          - Calls `warn(`Preserved obsolete locally modified ${rel} (pass --force to remove)`)`.
  - Calls `agentsProcedureFor(root, assets, nonJsLang)`.
  - Calls `claudeMdCopiesAgents(root)` (Whether CLAUDE.md is a file of the project's own that copies AGENTS.md, but for Vibestack's marked block, which either may lack or hold in an older form, or but for the marker lines alone, which one of them may have gained.).
  - Sets the prospect to an empty object.
  - Sets the agents to nothing (`undefined`) when the procedure is missing, otherwise `updateAgentsProcedure(root, procedure, dryRun…`.
  - If the agents is "updated", appends "AGENTS.md (Vibestack instructions)" to the updated.
  - If `refreshClaudeMdCopy(root, claudeCopies, dryRun, prospect.text)`, appends "CLAUDE.md (copy of AGENTS.md)" to the updated.
  - If the agents is "unmarked", appends "AGENTS.md (Vibestack instructions without markers)" to the conflicts.
  - If `updateGitignore(root, dryRun, warn)`, appends ".gitignore" to the updated.
  - If the dry run is missing and `fs.lstatSync(path.join(root, SKILL_ROOT), { throwIfNoEntry: false })?.isDirectory()`, appends `...linkAgentHooks(root, warn)` to the updated.
  - If the dry run is missing, calls `writeManifest(root, { version: assets.version, files: nextFiles })`.
  - Sets the aligned to whether the is non js is missing and the has node exists and the config's mode is `"vibelang" ? alignToolchainPins(root, assets…`.
  - When the dry run is missing and the post repaired is non-empty or the aligned is non-empty:
    - Awaits `exec("pnpm", ["install"], root)`.
    - If the synced's status is not 0 or `synced.stopped`, calls `warn(`pnpm install after catalog pin update exited ${synced.status}`)`.
  - Sets the unchosen to whether the from version is missing or `atMost(fromVersion, SIGN_OFF_NOTICE_THROUGH) ? recordsReviewsUnchos…`.
  - If `unchosen.length`, calls `warn(signOffNotice(unchosen, isNonJs))`.
  - If the dry run is missing, calls `updateCachedLatestAfterUpgrade(assets.version, upgradedToLatest)`.
  - Sets the linked to an empty list when the dry run exists, otherwise `linkProjectAgents(root, warn)`.
  - Sets the doctor report to nothing (`undefined`) when the dry run exists, otherwise `await doctor(root)`.
  - Returns `{ fromVersion, toVersion: assets.version, dryRun, bumped, added, updated, removed, confli…`.
  Always afterwards: if the temp extract directory exists, calls `fs.rmSync(tempExtractDir, { recursive: true, force: true })`.

*Source: [upgrade.ts:1448–1668](../../../../packages/vibestack/src/upgrade.ts#L1448-L1668)*

### `linkAgents(root, warn)`

`vibestack link`: the agents' links, after repairing a workspace root that a release before 0.3.3 made or last upgraded, which is where such a release's upgrade leaves it when it installs this one and pnpm runs the root's postinstall link. The install that follows a repair brings node_modules in step; the link it runs finds nothing left to repair.

*Takes `root` (`string`) and `warn` (`(message: string) => void`); returns `string[]`.*

- Calls `resolvePackageAssets()`.
- Calls `readManifest(root)`.
- Sets the repaired to whether `detectNonJsTarget(root)` is undefined and `hasNodeManifest(root)` and the manifest exists and `atMos…`.
- When the repaired is non-empty:
  - Calls `warn(`Vibestack ${assets.version} repaired ${repaired.join(", ")}; running pnpm install…`.
  - Calls `spawnSync("pnpm", ["install"], { cwd: root, stdio: "inherit", shell: process.platform =…`.
  - If the installed's status is not 0, calls `warn(`pnpm install after that repair exited ${installed.status ?? installed.error?.mess…`.
- Delegates to `linkProjectAgents(root, warn)`.

*Source: [upgrade.ts:1675–1687](../../../../packages/vibestack/src/upgrade.ts#L1675-L1687)*

### `formatUpgradeResult(result)`

*Takes `result` (`UpgradeResult`); returns `string`.*

- Sets the lines to an empty list.
- Sets the prefix to "[dry-run] " when `result.dryRun`, otherwise "".
- Appends ``${prefix}vibestack upgrade ${result.fromVersion ? `${resul…` to the lines.
- If `result.bumped.length`, appends `` bumped: ${result.bumped.join(", ")}`` to the lines.
- If `result.added.length`, appends `` added (${result.added.length}): ${result.added.join(", ")…` to the lines.
- If `result.updated.length`, appends `` updated (${result.updated.length}): ${result.updated.join…` to the lines.
- If `result.removed.length`, appends `` removed (${result.removed.length}): ${result.removed.join…` to the lines.
- If `result.pinned.length`, appends `` aligned pins: ${result.pinned.join(", ")}`` to the lines.
- If `result.conflicts.length`, appends `` conflicts preserved (${result.conflicts.length}): ${resul…` to the lines.
- If `result.linked.length`, appends `` linked (${result.linked.length}): ${result.linked.join(",…` to the lines.
- If the result's bumped length is missing and the result's added length is missing and the result's updated length is missing and the result's removed length is missing and the result's pinned length is missing and `!result.confl…`, appends " everything is already up to date" to the lines.
- When `result.doctor`:
  - Appends "" to the lines.
  - Appends `formatDoctorReport(result.doctor)` to the lines.
- Delegates to `lines.join("\n")`.

*Source: [upgrade.ts:1689–1708](../../../../packages/vibestack/src/upgrade.ts#L1689-L1708)*
