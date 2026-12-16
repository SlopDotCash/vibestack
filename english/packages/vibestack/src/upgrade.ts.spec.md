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

Sets `MANIFEST_PATH` to `".agents/.vibestack-manifest.json"`.

*Source: [upgrade.ts:15](../../../../packages/vibestack/src/upgrade.ts#L15)*

### `GITHUB_RELEASES_BASE`

*Returns `"https://github.com/lalalune/vibestack/releases"`.*

Sets `GITHUB_RELEASES_BASE` to `"https://github.com/lalalune/vibestack/releases"`.

*Source: [upgrade.ts:16](../../../../packages/vibestack/src/upgrade.ts#L16)*

### `versionedReleaseTarballUrl(pkg, version)`

*Takes `pkg` (`ReleasePackage`) and `version` (`string`); returns `string`.*

Sets `bare` to `version.slice(1)` when `version` starts with `"v"`, otherwise `version`, then returns ``${GITHUB_RELEASES_BASE}/download/v${bare}/${pkg}-${bare}.tgz``.

*Source: [upgrade.ts:24–27](../../../../packages/vibestack/src/upgrade.ts#L24-L27)*

### `latestReleaseVersion()`

The version of Vibestack's latest release, from the tag page `releases/latest` redirects to. A project is pinned to that release's own tarball, never to the latest URL, whose first download pnpm's lockfile keeps for every later upgrade.

*Asynchronously returns `Promise<string>`.*

- Sets `latest` to ``${GITHUB_RELEASES_BASE}/latest``.
- Sets `nameIt` to ``name the release: ${vibestackCommand("upgrade <version>")}``.
- Awaits `fetch(latest, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(LATEST_…` (as `response`).
- Sets `tag` to `/\/releases\/tag\/([^/?#]+)$/.exec(response.url)?.[1]`.
- Throws `Error` if `tag` is missing or false or `!RELEASE_VERSION.test(tag)`.
- Returns `tag`.

*Source: [upgrade.ts:33–45](../../../../packages/vibestack/src/upgrade.ts#L33-L45)*

### `resolveReleaseSpec(version?)`

*Takes optional `version` (`string`); asynchronously returns `Promise<string>`.*

Sets `named` to `await latestReleaseVersion()` when `version` is missing or false or `version` is "latest", otherwise `version`, then returns `RELEASE_VERSION.test(named) ? versionedReleaseTarballUrl("vibestack", named) : named`.

*Source: [upgrade.ts:47–50](../../../../packages/vibestack/src/upgrade.ts#L47-L50)*

### `GITIGNORE_ENTRIES`

*Returns `string[]`.*

Sets `GITIGNORE_ENTRIES` to `[ "node_modules/", ...TOOL_IGNORE_DIRS.map((dir) => `${dir}/`), "test/__traces__/",…`.

*Source: [upgrade.ts:56–65](../../../../packages/vibestack/src/upgrade.ts#L56-L65)*

### `sha256(bytes)`

*Takes `bytes` (`Buffer | string`).*

Returns the result of `createHash("sha256").update(bytes).digest("hex")`.

*Source: [upgrade.ts:105](../../../../packages/vibestack/src/upgrade.ts#L105)*

### `readManifest(root)`

*Takes `root` (`string`); returns `ManagedManifest | undefined`.*

- Calls `path.join(root, MANIFEST_PATH)` (as `file`).
- Returns `undefined` if `!fs.existsSync(file)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(file, "utf8"))` (as `parsed`).
  - Returns `{ version: typeof parsed.version === "string" ? parsed.version : "0.0.0", files: { ...par…` if `parsed` and `parsed` is an object and `parsed.files` and `parsed.files` is an object.
  **On failure:** handles it with ``.
- Returns `undefined`.

*Source: [upgrade.ts:107–117](../../../../packages/vibestack/src/upgrade.ts#L107-L117)*

### `writeManifest(root, manifest)`

*Takes `root` (`string`) and `manifest` (`ManagedManifest`).*

Calls `Object.fromEntries(Object.entries(manifest.files).sort(([a], [b]) => a.localeCompare(b)…` (as `sorted`), then calls `writeWhole(path.join(root, MANIFEST_PATH), JSON.stringify({ version: manifest.version, …`.

*Source: [upgrade.ts:119–122](../../../../packages/vibestack/src/upgrade.ts#L119-L122)*

### `readRootPackageDeps(root)`

*Takes `root` (`string`); returns `Record<string, string>`.*

- Calls `path.join(root, "package.json")` (as `pkgFile`).
- Returns `{}` if `!fs.existsSync(pkgFile)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))` (as `pkg`).
  - Returns `{ ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) }`.
  **On failure:**
    - Returns `{}`.

*Source: [upgrade.ts:124–136](../../../../packages/vibestack/src/upgrade.ts#L124-L136)*

### `projectUsesAlchemy(root)`

*Takes `root` (`string`); returns `boolean`.*

- Sets `dirs` to `[root, ...workspaceMemberDirs(root).map((rel) => path.join(root, rel))]`.
- Returns `true` if `dirs.some((dir) => fs.existsSync(path.join(dir, "alchemy.run.ts")))`.
- Calls `readRootPackageDeps(root)` (as `deps`).
- Returns `true` if `"alchemy" in deps` or `"@alchemy.run/cloudflare" in deps`.
- Calls `path.join(root, "pnpm-workspace.yaml")` (as `wsFile`).
- **If** `fs.existsSync(wsFile)`:
  - Tries to returns `true` if `/\balchemy\b/.test(fs.readFileSync(wsFile, "utf8"))`; if that fails, handles it with ``.
- Returns `false`.

*Source: [upgrade.ts:138–150](../../../../packages/vibestack/src/upgrade.ts#L138-L150)*

### `projectUsesVibelang(root)`

*Takes `root` (`string`); returns `boolean`.*

- Calls `readRootPackageDeps(root)` (as `deps`).
- Returns `true` if `"vibelang" in deps` or `"vibelang-runtime" in deps`.
- Calls `path.join(root, "pnpm-workspace.yaml")` (as `wsFile`).
- **If** `fs.existsSync(wsFile)`:
  - Tries to returns `true` if `/\bvibelang\b/.test(fs.readFileSync(wsFile, "utf8"))`; if that fails, handles it with ``.
- Returns `false`.

*Source: [upgrade.ts:152–162](../../../../packages/vibestack/src/upgrade.ts#L152-L162)*

### `projectUsesWrangler(root)`

*Takes `root` (`string`); returns `boolean`.*

Returns `true` if `["wrangler.toml", "wrangler.json", "wrangler.jsonc"].some((f) => fs.existsSync(path.join(root, f)))`, then returns `"wrangler" in readRootPackageDeps(root)`.

*Source: [upgrade.ts:164–167](../../../../packages/vibestack/src/upgrade.ts#L164-L167)*

### `projectHasJsTests(root)`

*Takes `root` (`string`); returns `boolean`.*

Returns `true` if `["test", "vitest.config.ts", "vitest.config.mts", "vitest.config.js"].some((f) => fs.existsSync(path.join(root, f)))`, calls `readRootPackageDeps(root)` (as `deps`), and returns `"vitest" in deps || "@antithesishq/bombadil" in deps`.

*Source: [upgrade.ts:169–173](../../../../packages/vibestack/src/upgrade.ts#L169-L173)*

### `makeSkillFilter(root, isNonJs, mode)`

*Takes `root` (`string`), `isNonJs` (`boolean`), and `mode` (`VibestackMode`); returns `SkillFilter`.*

- Returns `() => true` if `isNonJs` is missing or false and `mode` is "vibelang".
- Sets `hasAlchemy` to `!isNonJs && projectUsesAlchemy(root)`.
- Sets `top` to `rel.split("/")[0]`.
- Returns `false` if `top` is "benchmark-checklist" or `top` is "LICENSE.pstack".
- Returns `hasAlchemy` if `top` is "alchemy".
- Returns `true`.

*Source: [upgrade.ts:177–186](../../../../packages/vibestack/src/upgrade.ts#L177-L186)*

### `existingSkillFiles(root)`

*Takes `root` (`string`); returns `Set<string>`.*

- Sets `found` to `new Set<string>()`.
- Calls `path.join(root, SKILL_ROOT)` (as `base`).
- Sets `walk` to `(rel = "") => { const dir = rel ? path.join(base, rel) : base; if (!fs.existsSync(d…`.
- Calls `walk()`.
- Returns `found`.

*Source: [upgrade.ts:188–202](../../../../packages/vibestack/src/upgrade.ts#L188-L202)*

### `buildNonJsAgentsMd(root, lang)`

*Takes `root` (`string`) and `lang` (`Exclude<TargetLang, "vibelang" | "ts">`); returns `string`.*

- Sets `local` to `"vibestack" in readRootPackageDeps(root) && packageManager(root).name === "pnpm"`.
- Sets `scripts` to `packageScripts(root)` when `local`, otherwise `{}`.
- Sets `command` to ``vibestack ${name}`` when `(name: string) => !local`, otherwise `scripts[name] === `spec ${name}` |…`.
- Calls `command("check")` (as `check`).
- Calls `command("accept")` (as `accept`).
- Sets `targets` to `new Set([lang, ...Object.values(loadConfig(root).spec.ownerConfigs).flatMap((owner)…`.
- If `targets.size` exceeds `1`, removes `"specs-only"` from `targets`.
- Calls `[...targets].map((target) => { const tools = target === "ts" ? "TypeScript and Vitest" …` (as `stack`).
- Returns the result of `[ "# Operating procedure for agents", "", "Each application starts at `spec/index.md`: …`.

*Source: [upgrade.ts:214–292](../../../../packages/vibestack/src/upgrade.ts#L214-L292)*

### `agentsProcedureFor(root, assets, nonJsLang)`

*Takes `root` (`string`), `assets` (`PackageAssets`), and `nonJsLang` (`TargetLang | undefined`); returns `string | undefined`.*

If `nonJsLang` is present and `NON_JS_TARGETS` already contains `nonJsLang`, returns the result of `buildNonJsAgentsMd(root, nonJsLang as Exclude<TargetLang, "vibelang" | "ts">)`, then returns `fs.existsSync(assets.agentsMd) ? fs.readFileSync(assets.agentsMd, "utf8") : undefined`.

*Source: [upgrade.ts:294–299](../../../../packages/vibestack/src/upgrade.ts#L294-L299)*

### `collectManagedAssets(assets, skillFilter?)`

*Takes `assets` (`PackageAssets`) and optional `skillFilter` (`SkillFilter`); returns `Map<string, Buffer>`.*

- Sets `managed` to `new Map<string, Buffer>()`.
- Sets `walkSkills` to `(baseDir: string, rel = "") => { const dir = rel ? path.join(baseDir, rel) : baseDi…`.
- **For each `dir` in `assets.skillsDirs`:**
  - Calls `walkSkills(dir)`.
- If `fs.existsSync(assets.claudeSettings)`, saves `".agents/claude-settings.json"` in `managed`.
- If `fs.existsSync(assets.specMd)`, saves `"SPEC.md"` in `managed`.
- Returns `managed`.

*Source: [upgrade.ts:301–326](../../../../packages/vibestack/src/upgrade.ts#L301-L326)*

### `writeWithHardLink(file, content, alias?)`

*Takes `file` (`string`), `content` (`string | Uint8Array`), and optional `alias` (`string`).*

- Sets `before` to `alias && fs.lstatSync(path.dirname(alias), { throwIfNoEntry: false })?.isDirectory(…`.
- Sets `linked` to `alias && before?.isFile() && pointsTo(alias, file)`.
- Calls `writeWhole(file, content)`.
- Returns if `linked` is missing or false or `alias` is missing or false or `before` is missing or false.
- Calls `fs.lstatSync(alias, { bigint: true, throwIfNoEntry: false })` (as `current`).
- Returns if `current?.ino` is not `before.ino` or `current.dev` is not `before.dev`.
- Calls `fs.unlinkSync(alias)`.
- Calls `fs.linkSync(file, alias)`.

*Source: [upgrade.ts:328–338](../../../../packages/vibestack/src/upgrade.ts#L328-L338)*

### `updateMarkedBlock(filePath, startMarker, endMarker, body, dryRun?, prospect?, alias?)`

*Takes `filePath` (`string`), `startMarker` (`string`), `endMarker` (`string`), `body` (`string`), optional `dryRun` (`boolean`), optional `prospect` (`{ text?: string }`), and optional `alias` (`string`); returns `boolean`.*

- Sets `previous` to `fs.readFileSync(filePath, "utf8")` when `fs.existsSync(filePath)`, otherwise `""`.
- Sets `eol` to `"\r\n"` when `previous.includes("\r\n")`, otherwise `"\n"`.
- Calls `body.trim().replace(/\r?\n/g, eol)` (as `normalizedBody`).
- Sets `block` to ``${startMarker}${eol}${normalizedBody}${eol}${endMarker}``.
- Sets `escapeRegex` to `(s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.
- Sets `starts` to `[...previous.matchAll(new RegExp(escapeRegex(startMarker), "g"))]`.
- Sets `ends` to `[...previous.matchAll(new RegExp(escapeRegex(endMarker), "g"))]`.
- Throws `Error` if `starts.length` is not `ends.length` or `starts.length` exceeds `1` or `starts.length` is `1` and `starts[0].index! > ends[0].index!`.
- Sets `updated` to `starts.length ? previous.slice(0, starts[0].index) + block + previous.slice(ends[0]…`.
- If `prospect`, updates `prospect.text = updated`.
- Returns `false` if `updated` is `previous`.
- If `dryRun` is missing or false, calls `writeWithHardLink(filePath, updated, alias)`.
- Returns `true`.

*Source: [upgrade.ts:340–368](../../../../packages/vibestack/src/upgrade.ts#L340-L368)*

### `throughLinks(root, file, warn)`

Where a write to `file` goes so that a link there stays: the file its links lead to; nothing, with a warning, when that is outside `root`.

*Takes `root` (`string`), `file` (`string`), and `warn` (`(message: string) => void`); returns `string | undefined`.*

- Sets `target` to `file`.
- **For let hops = 0; hops < 40 && fs.lstatSync(tar…; hops++:**
  - Updates `target = path.resolve(path.dirname(target), fs.readlinkSync(target))`.
- Returns `file` if `target` is `file`.
- Sets `real` to `(dir: string): string => { try { return fs.realpathSync(dir); } catch { return dir …`.
- Calls `path.relative(real(root), real(path.dirname(target)))` (as `inside`).
- **If** `inside` starts with `".."` or `path.isAbsolute(inside)`:
  - Calls `warn(`${path.relative(root, file)} links to ${target}, outside the project, so Vibestac…`.
  - Returns `undefined`.
- Returns `target`.

*Source: [upgrade.ts:376–389](../../../../packages/vibestack/src/upgrade.ts#L376-L389)*

### `headingLines(text)`

The lines a Markdown document heads its sections with, as written: its title and each `## ` heading.

*Takes `text` (`string`); returns `string[]`.*

Returns the result of `text.split(/\r?\n/).map((line) => line.trimEnd()).filter((line) => /^##? /.test(line))`.

*Source: [upgrade.ts:392](../../../../packages/vibestack/src/upgrade.ts#L392)*

### `updateAgentsProcedure(root, procedure, dryRun, warn, copies?, prospect?)`

AGENTS.md, through any link, with Vibestack's procedure in its marked block, its text as it will be in `prospect`. A file that holds the procedure without the markers, by its title or five of its sections, is left as it is with a warning that names CLAUDE.md too where that `copies` it, so it never gets a second copy.

*Takes `root` (`string`), `procedure` (`string`), `dryRun` (`boolean`), `warn` (`(message: string) => void`), optional `copies` (`boolean`), and optional `prospect` (`{ text?: string }`); returns `"updated" | "unmarked" | undefined`.*

- Calls `throughLinks(root, path.join(root, "AGENTS.md"), warn)` — Where a write to `file` goes so that a link there stays: the file its links lead to; nothing, with a warning, when that is outside `root`. (as `file`).
- Returns `undefined` if `file` is missing or false.
- Sets `previous` to `fs.readFileSync(file, "utf8")` when `fs.existsSync(file)`, otherwise `""`.
- Sets `flat` to `(text: string) => text.trim().replace(/\r\n/g, "\n")`.
- **If** `!previous.includes(AGENTS_START)` and `!previous.includes(AGENTS_END)` and `flat(previous)` is not `flat(procedure)`:
  - Sets `have` to `new Set(headingLines(previous))`.
  - Calls `headingLines(procedure)` — The lines a Markdown document heads its sections with, as written: its title and each `## ` heading. (as `[title, ...sections]`).
  - **If** `title?.startsWith("# ")` and `have` already contains `title` or `sections.filter((line) => have.has(line)).length >= 5`:
    - Calls `warn(copies ? `AGENTS.md and CLAUDE.md, which copies it, hold Vibestack's instructions …`.
    - Returns `"unmarked"`.
- Returns `updateMarkedBlock(file, AGENTS_START, AGENTS_END, procedure, dryRun, prospect, path.join(…`.

*Source: [upgrade.ts:399–415](../../../../packages/vibestack/src/upgrade.ts#L399-L415)*

### `claudeMdCopiesAgents(root)`

Whether CLAUDE.md is a file of the project's own that copies AGENTS.md, but for Vibestack's marked block, which either may lack or hold in an older form, or but for the marker lines alone, which one of them may have gained.

*Takes `root` (`string`); returns `boolean`.*

- Calls `path.join(root, "CLAUDE.md")` (as `claude`).
- Calls `path.join(root, "AGENTS.md")` (as `agents`).
- Returns `false` if `!fs.lstatSync(claude, { throwIfNoEntry: false })?.isFile()` or `!fs.existsSync(agents)` or `pointsTo(claude, agents)` or `fs.realpathSync(agents)…`.
- Sets `bare` to `(file: string) => fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n").replace(/<!-…`.
- Calls `bare(claude)` (as `text`).
- Returns `(text !== "" && text === bare(agents)) || (withoutMarkers(fs.readFileSync(claude, "utf8")…`.

*Source: [upgrade.ts:421–428](../../../../packages/vibestack/src/upgrade.ts#L421-L428)*

### `refreshClaudeMdCopy(root, copies, dryRun?, agentsText?)`

CLAUDE.md, which copied AGENTS.md before Vibestack's block in it changed, made the copy again of AGENTS.md as it is or, given, as it will be; whether it changed, or would under `dryRun`.

*Takes `root` (`string`), `copies` (`boolean`), optional `dryRun` (`boolean`), and optional `agentsText` (`string`); returns `boolean`.*

- Returns `false` if `copies` is missing or false.
- Calls `path.join(root, "CLAUDE.md")` (as `claude`).
- Sets `text` to `fs.readFileSync(path.join(root, "AGENTS.md"))` when `agentsText` is missing, otherwise `Buffer.f…`.
- Returns `false` if `text.equals(fs.readFileSync(claude))`.
- If `dryRun` is missing or false, calls `writeWhole(claude, text)`.
- Returns `true`.

*Source: [upgrade.ts:431–438](../../../../packages/vibestack/src/upgrade.ts#L431-L438)*

### `claudeMdGenerated(root)`

Whether CLAUDE.md is what `link` makes, or nothing yet: the link to AGENTS.md, or a file that holds only its import.

*Takes `root` (`string`); returns `boolean`.*

- Calls `path.join(root, "CLAUDE.md")` (as `file`).
- Calls `fs.lstatSync(file, { throwIfNoEntry: false })` (as `entry`).
- Returns `true` if `entry` is missing or false.
- Returns `true` if `pointsTo(file, path.join(root, "AGENTS.md"))`.
- Sets `text` to `fs.readFileSync(file, "utf8").trim()` when `entry.isFile()`, otherwise `undefined`.
- Returns `text === "" || text === "@AGENTS.md"`.

*Source: [upgrade.ts:441–448](../../../../packages/vibestack/src/upgrade.ts#L441-L448)*

### `gitignoreEntriesFor(root, explicitLang?, explicitMode?)`

*Takes `root` (`string`), optional `explicitLang` (`TargetLang`), and optional `explicitMode` (`VibestackMode`); returns `string[]`.*

- Sets `langs` to `new Set<TargetLang>()`.
- If `explicitLang`, calls `langs.add(explicitLang)`.
- **If** `fs.existsSync(path.join(root, "vibestack.json"))`:
  - **Tries the following:**
    - Calls `loadConfig(root)` (as `cfg`).
    - Calls `langs.add(cfg.defaults.lang)`.
    - **For each `owner` in `Object.values(cfg.spec.ownerConfigs)`:**
      - **For each `t` in `owner.targets`:**
        - Calls `langs.add(t)`.
    **On failure:** handles it with ``.
- Calls `fs.existsSync(path.join(root, "Anchor.toml"))` (as `hasAnchor`).
- If `hasAnchor`, calls `langs.add("solana")`.
- If `fs.existsSync(path.join(root, "Cargo.toml"))` and `hasAnchor` is missing or false, calls `langs.add("rust")`.
- If `fs.existsSync(path.join(root, "pyproject.toml"))`, calls `langs.add("python")`.
- If `fs.existsSync(path.join(root, "foundry.toml"))`, calls `langs.add("solidity")`.
- If `fs.existsSync(path.join(root, "Package.swift"))`, calls `langs.add("swift")`.
- If `fs.existsSync(path.join(root, "build.gradle.kts"))` or `fs.existsSync(path.join(root, "build.gradle"))`, calls `langs.add("kotlin")`.
- Sets `isExplicitNonJs` to `explicitLang !== undefined && NON_JS_TARGETS.has(explicitLang)`.
- Sets `isNonJsOnly` to `isExplicitNonJs || (langs.size > 0 && [...langs].every((lang) => NON_JS_TARGETS.has…`.
- Sets `isSpecsOnly` to `explicitLang === "specs-only" || (langs.has("specs-only") && !langs.has("vibelang")…`.
- Sets `isVibelangMode` to `explicitMode === undefined ? explicitLang === "vibelang" || (explicitLang === undef…`.
- Sets `includeJs` to `langs.has("vibelang") || langs.has("ts") || (hasNodeManifest(root) && !isNonJsOnly)…`.
- Sets `entries` to `[]`.
- Sets `seen` to `new Set<string>()`.
- Sets `add` to `(list: readonly string[]) => { for (const item of list) { if (!seen.has(item)) { se…`.
- **If** `includeJs`:
  - **If** `isVibelangMode`:
    - Calls `add(JS_GITIGNORE_ENTRIES)`.
  - **Otherwise:**
    - Calls `add(["node_modules/", "dist/"])`.
    - If `projectUsesVibelang(root)`, calls `add([".vibe/"])`.
    - If `fs.existsSync(path.join(root, "turbo.json"))`, calls `add([".turbo/"])`.
    - If `projectUsesAlchemy(root)` or `projectUsesWrangler(root)`, calls `add([".alchemy/", ".wrangler/"])`.
    - If `projectHasJsTests(root)`, calls `add(["test/__traces__/"])`.
- **Otherwise:**
  - If `isSpecsOnly` and `fs.existsSync(path.join(root, "package.json"))`, calls `add(["node_modules/"])`.
- **For each `lang` in `["rust", "python", "solidity", "solana", "swift", "kotlin",…`:**
  - If `langs` already contains `lang`, calls `add(TARGET_GITIGNORE_ENTRIES[lang])`.
- Calls `add(UNIVERSAL_GITIGNORE_ENTRIES)`.
- Returns `entries`.

*Source: [upgrade.ts:477–536](../../../../packages/vibestack/src/upgrade.ts#L477-L536)*

### `updateGitignore(root, dryRun?, warn?, explicitLang?, explicitMode?)`

*Takes `root` (`string`), optional `dryRun` (`boolean`), optional `warn` (`(message: string) => void`), optional `explicitLang` (`TargetLang`), and optional `explicitMode` (`VibestackMode`); returns `boolean`.*

- Calls `throughLinks(root, path.join(root, ".gitignore"), warn)` — Where a write to `file` goes so that a link there stays: the file its links lead to; nothing, with a warning, when that is outside `root`. (as `file`).
- Returns `false` if `file` is missing or false.
- Sets `previous` to `fs.readFileSync(file, "utf8")` when `fs.existsSync(file)`, otherwise `""`.
- Calls `previous.indexOf(IGNORE_START)` (as `start`).
- Calls `previous.indexOf(IGNORE_END, start)` (as `end`).
- Sets `outside` to `new Set((start >= 0 && end > start ? previous.slice(0, start) + previous.slice(end …`.
- Calls `gitignoreEntriesFor(root, explicitLang, explicitMode).filter((entry) => (entry !== "/CL…` (as `wanted`).
- Calls `wanted.filter((entry) => !entry.startsWith("!") && !outside.has(entry))` (as `missing`).
- Calls `wanted.filter((entry) => entry.startsWith("!") ? missing.length > 0 || !outside.has(ent…` (as `body`).
- Returns `false` if `start` is below `0` and `body.length` is missing or false.
- **If** `start` is at least `0` and `end` exceeds `start` and `body.length` is missing or false:
  - Sets `eol` to `"\r\n"` when `previous.includes("\r\n")`, otherwise `"\n"`.
  - Calls ``${previous.slice(0, start).trimEnd()}${eol}${eol}${previous.slice(end + IGNORE_END.len…` (as `rest`).
  - Sets `updated` to ``${rest}${eol}`` when `rest`, otherwise `""`.
  - If `dryRun` is missing or false, calls `writeWhole(file, updated)`.
  - Returns `true`.
- Returns the result of `updateMarkedBlock(file, IGNORE_START, IGNORE_END, body.join("\n"), dryRun)`.

*Source: [upgrade.ts:538–557](../../../../packages/vibestack/src/upgrade.ts#L538-L557)*

### `toolchainPins(assets)`

*Takes `assets` (`PackageAssets`); returns `Record<string, string>`.*

Sets `pkg` to `assets.packageJson`, then returns `{ ...(pkg.dependencies ?? {}), ...(pkg.peerDependencies ?? {}), ...(pkg.devDependencies ?…`.

*Source: [upgrade.ts:559–566](../../../../packages/vibestack/src/upgrade.ts#L559-L566)*

### `detectNonJsTarget(root)`

*Takes `root` (`string`); returns `TargetLang | undefined`.*

- Calls `path.join(root, "vibestack.json")` (as `configPath`).
- **If** `fs.existsSync(configPath)`:
  - Calls `loadConfig(root)` (as `config`).
  - Returns `config.defaults.lang` if `NON_JS_TARGETS` already contains `config.defaults.lang`.
  - Calls `Object.values(config.spec.ownerConfigs)` (as `ownerConfigs`).
  - Returns `ownerConfigs[0].lang` if `ownerConfigs` is non-empty and `ownerConfigs.every((owner) => NON_JS_TARGETS.has(owner.lang) && !owner.targets.includes("vibelang") && !owner.ta…`.
  - Returns `undefined`.
- Returns `"solana"` if `fs.existsSync(path.join(root, "Anchor.toml"))`.
- Returns `"solidity"` if `fs.existsSync(path.join(root, "foundry.toml"))`.
- If `!fs.existsSync(path.join(root, "package.json"))`, returns the result of `detectOwnerLang(root)`.
- Returns `undefined`.

*Source: [upgrade.ts:570–588](../../../../packages/vibestack/src/upgrade.ts#L570-L588)*

### `hasNodeManifest(root)`

*Takes `root` (`string`); returns `boolean`.*

Returns `fs.existsSync(path.join(root, "package.json")) || fs.existsSync(path.join(root, "pnpm-wor…`.

*Source: [upgrade.ts:590–592](../../../../packages/vibestack/src/upgrade.ts#L590-L592)*

### `detectMode(root)`

*Takes `root` (`string`); returns `VibestackMode`.*

- Returns `loadConfig(root).mode` if `fs.existsSync(path.join(root, "vibestack.json"))`.
- Calls `path.join(root, "package.json")` (as `pkgFile`).
- Sets `pkg` to `fs.existsSync(pkgFile) ? JSON.parse(fs.readFileSync(pkgFile, "utf8")) as Record<str…`.
- Returns `loadConfig(root).mode` if `pkg.vibestack?.mode`.
- Sets `allDeps` to `{ ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) }`.
- Returns `"vibelang"` if `"vibelang" in allDeps` or `"vibelang-runtime" in allDeps`.
- Calls `path.join(root, "pnpm-workspace.yaml")` (as `wsFile`).
- Returns `"vibelang"` if `fs.existsSync(wsFile)` and `/\bvibelang\b/.test(fs.readFileSync(wsFile, "utf8"))`.
- Sets `hasExistingCode` to `fs.existsSync(path.join(root, "tsconfig.json")) || fs.existsSync(path.join(root, "s…`.
- Returns `hasExistingCode ? "typescript" : "vibelang"`.

*Source: [upgrade.ts:594–605](../../../../packages/vibestack/src/upgrade.ts#L594-L605)*

### `updatePostinstall(scripts)`

*Takes `scripts` (`Record<string, string>`); returns `{ changed: boolean; value: string; }`.*

- Returns `{ changed: false, value: scripts.postinstall ?? "" }` if `scripts["pnpm:devPreinstall"]?.includes("skill-links")`.
- Sets `current` to `scripts.postinstall ?? ""`.
- Returns `{ changed: false, value: current }` if `current` is "vibestack link" or `/(?:^| && )vibestack link(?:$| && )/.test(current)`.
- Returns `{ changed: true, value: current.replace(/^spec init/, "vibestack link") }` if `/^spec init(?:$| && )/.test(current)`.
- Returns `{ changed: true, value: current ? `${current} && vibestack link` : "vibestack link" }`.

*Source: [upgrade.ts:607–619](../../../../packages/vibestack/src/upgrade.ts#L607-L619)*

### `addMissingScripts(json, mode, isWorkspace)`

*Takes `json` (`Record<string, any>`), `mode` (`VibestackMode`), and `isWorkspace` (`boolean`); returns `string[]`.*

- Sets `scripts` to `{ ...(json.scripts ?? {}) }`.
- Sets `added` to `[]`.
- Sets `coreScripts` to `[ ["check", "spec check"], ["gen", "spec gen"], ["accept", "spec accept"], ["new", …`.
- **For each `[name, cmd]` in `coreScripts`:**
  - Sets `existing` to `scripts[name]`.
  - **If** `existing` is missing or false:
    - Updates `scripts[name] = cmd`.
    - Appends `name` to `added`.
  - **Otherwise:**
    - **If** `!new RegExp(String.raw`(?:^|[\s;&|(/])(?:spec|vibestack)(?:\.(?:[cm]?[jt]s|cmd|exe))?\s+${name}(?:$|[\s;&|)])`).test(existing)` and `!scripts[…`:
      - Updates `scripts[`spec:${name}`] = cmd`.
      - Appends ``spec:${name}`` to `added`.
- **If** `mode` is "vibelang":
  - Sets `modeScripts` to `([["dev", "spec studio"], ["test", "vitest run"]] as const)` when `isWorkspace`, otherwise `([["dev…`.
  - **For each `[name, cmd]` in `modeScripts`:**
    - **If** `!scripts[name]` or `name` is "test" and `/no test specified/.test(scripts[name])`:
      - Updates `scripts[name] = cmd`.
      - Appends `name` to `added`.
- Calls `updatePostinstall(scripts)` (as `post`).
- **If** `post.changed`:
  - Updates `scripts.postinstall = post.value`.
  - Appends `"postinstall"` to `added`.
- If `added.length`, updates `json.scripts = scripts`.
- Returns `added`.

*Source: [upgrade.ts:621–659](../../../../packages/vibestack/src/upgrade.ts#L621-L659)*

### `initProject(root, options?)`

*Takes `root` (`string`) and optional `options` (`InitOptions`); returns `string[]`.*

- Sets `warn` to `options.warn ?? ((message: string) => console.warn(`note: ${message}`))`.
- Calls `resolvePackageAssets()` (as `assets`).
- Sets `explicitLang` to `options.lang`.
- Sets `nonJsLang` to `explicitLang !== undefined ? (NON_JS_TARGETS.has(explicitLang) ? explicitLang : und…`.
- Sets `isNonJs` to `nonJsLang !== undefined`.
- Sets `mode` to `options.mode ?? (explicitLang === "specs-only" ? "specs-only" : explicitLang === "t…`.
- Sets `done` to `[]`.
- Calls `fs.existsSync(path.join(root, "pnpm-workspace.yaml"))` (as `isWorkspace`).
- Calls `path.join(root, "vibestack.json")` (as `configPath`).
- Calls `fs.existsSync(configPath)` (as `hasConfigFile`).
- Sets `shouldWriteConfig` to `isNonJs || explicitLang !== undefined || mode !== "vibelang" || (options.exclude &&…`.
- **If** `shouldWriteConfig`:
  - Sets `existingRaw` to `fs.readFileSync(configPath, "utf8")` when `hasConfigFile`, otherwise `undefined`.
  - Sets `existing` to `JSON.parse(existingRaw)` when `existingRaw`, otherwise `{}`.
  - Sets `excludeBlock` to `options.exclude?.length ? { spec: { ...(existing.spec ?? {}), exclude: [...new Set(…`.
  - Sets `nextConfig` to `undefined`.
  - **If** `isNonJs`:
    - Sets `writeMode` to `{ mode: options.mode }` when `options.mode`, otherwise `(nonJsLang === "specs-only" && (!hasConfigF…`.
    - Sets `writeDefaults` to `nonJsLang !== "specs-only" && (!hasConfigFile || explicitLang !== undefined) ? { de…`.
    - Updates `nextConfig = { ...existing, ...writeMode, ...writeDefaults, ...excludeBl…`.
  - **Otherwise:**
    - **If** `explicitLang` is "ts" or `explicitLang` is "vibelang":
      - Updates `nextConfig = { ...existing, mode, defaults: { ...(existing.defaults ?? {…`.
    - **Otherwise:**
      - Updates `nextConfig = { ...existing, mode, ...excludeBlock }`.
  - Sets `nextRaw` to ``${JSON.stringify(nextConfig, null, 2)}\n``.
  - **If** `hasConfigFile` is missing or false or `existingRaw` is not `nextRaw`:
    - Calls `writeWhole(configPath, nextRaw)`.
    - Appends `"vibestack.json"` to `done`.
- Calls `agentsProcedureFor(root, assets, nonJsLang)` (as `procedure`).
- Calls `claudeMdCopiesAgents(root)` — Whether CLAUDE.md is a file of the project's own that copies AGENTS.md, but for Vibestack's marked block, which either may lack or hold in an older form, or but for the marker lines alone, which one of them may have gained. (as `claudeCopies`).
- If `procedure` is present and `updateAgentsProcedure(root, procedure, false, warn, claudeCopies)` is "updated", appends `"AGENTS.md (Vibestack instructions)"` to `done`.
- If `refreshClaudeMdCopy(root, claudeCopies)`, appends `"CLAUDE.md (copy of AGENTS.md)"` to `done`.
- Calls `makeSkillFilter(root, isNonJs, mode)` (as `skillFilter`).
- Calls `existingSkillFiles(root)` (as `preExistingSkills`).
- Calls `setupProjectAgents(root, warn)` (as `rawAgentAdded`).
- Sets `agentAdded` to `[]`.
- Sets `skillPrefix` to ``${SKILL_ROOT}/``.
- **For each `item` in `rawAgentAdded`:**
  - **If** `item` starts with `skillPrefix`:
    - Calls `item.slice(skillPrefix.length)` (as `rel`).
    - **If** `!skillFilter(rel)` and `preExistingSkills` does not contain `item`:
      - Calls `path.join(root, item)` (as `target`).
      - Calls `fs.rmSync(target, { force: true })`.
      - Calls `pruneEmptyDirs(root, path.dirname(target))`.
      - Skips to the next iteration.
  - Appends `item` to `agentAdded`.
- If `agentAdded.length`, appends `...agentAdded` to `done`.
- If `updateGitignore(root, false, warn, explicitLang, options.mode)`, appends `".gitignore"` to `done`.
- Calls `collectManagedAssets(assets, skillFilter)` (as `managed`).
- Calls `path.join(root, "SPEC.md")` (as `specTarget`).
- **If** `!fs.lstatSync(specTarget, { throwIfNoEntry: false })` and `managed` already contains `"SPEC.md"`:
  - Calls `writeWhole(specTarget, managed.get("SPEC.md")!)`.
  - Appends `"SPEC.md"` to `done`.
- **If** `fs.lstatSync(path.join(root, ".agents"), { throwIfNoEntry: false })?.isDirectory()`:
  - Calls `readManifest(root)` (as `prevManifest`).
  - Sets `manifestFiles` to `{ ...(prevManifest?.files ?? {}) }`.
  - **For each `[rel, content]` in `managed`:**
    - If `manifestFiles[rel]`, skips to the next iteration.
    - Calls `path.join(root, rel)` (as `target`).
    - If `fs.existsSync(target)` and `fs.lstatSync(target).isFile()` and `fs.readFileSync(target).equals(content)`, updates `manifestFiles[rel] = sha256(content)`.
  - Sets `nextManifest` to `{ version: assets.version, files: manifestFiles }`.
  - Sets `nextSorted` to `JSON.stringify({ version: nextManifest.version, files: Object.fromEntries(Object.en…`.
  - Calls `path.join(root, MANIFEST_PATH)` (as `manifestFile`).
  - Sets `prevRaw` to `fs.readFileSync(manifestFile, "utf8")` when `fs.existsSync(manifestFile)`, otherwise `undefined`.
  - **If** `prevRaw` is not `nextSorted`:
    - Calls `writeManifest(root, nextManifest)`.
    - If `prevManifest` is missing or false, appends `MANIFEST_PATH` to `done`.
- Sets `addIfMissing` to `(file: string, content: () => string) => { const target = path.join(root, file); if…`.
- **If** `isNonJs` is missing or false and `mode` is "vibelang":
  - Calls `addIfMissing("tsconfig.json", () => JSON.stringify({ compilerOptions: { target: "es2023…`.
  - Calls `addIfMissing("vitest.config.ts", () => VITEST_CONFIG)`.
- Sets `specDir` to `loadConfig(root).spec.dir`.
- If `!fs.existsSync(path.join(root, specDir))`, calls `addIfMissing(`${specDir}/index.md`, () => "")`.
- **If** `nonJsLang` is "python":
  - Sets `pkgSlug` to `path.basename(path.resolve(root)).toLowerCase().replace(/[^a-z0-9_-]+/g, "-").repla…`.
  - Calls `pkgSlug.replace(/[-_]+/g, "_")` (as `moduleName`).
  - Sets `moduleDir` to `moduleName` when `fs.existsSync(path.join(root, moduleName))`, otherwise ``src/${moduleName}``.
  - Calls `addIfMissing("pyproject.toml", () => [ "[build-system]", 'requires = ["hatchling"]', 'b…`.
  - Calls `addIfMissing("pyrightconfig.json", () => `${JSON.stringify({ typeCheckingMode: "strict"…`.
- **Otherwise:**
  - **If** `nonJsLang` is "rust":
    - Sets `crateSlug` to `path.basename(path.resolve(root)).toLowerCase().replace(/[^a-z0-9_-]+/g, "-").repla…`.
    - Calls `addIfMissing("Cargo.toml", () => [ "[package]", `name = ${JSON.stringify(crateSlug)}`, …`.
    - Calls `addIfMissing("rust-toolchain.toml", () => [ "[toolchain]", 'channel = "stable"', 'compo…`.
- Returns `done` if `isNonJs`.
- Calls `path.join(root, "package.json")` (as `pkgFile`).
- Sets `json` to `JSON.parse(fs.readFileSync(pkgFile, "utf8"))` when `fs.existsSync(pkgFile)`, otherwise `{}`.
- Calls `addMissingScripts(json, mode, isWorkspace)` (as `addedScripts`).
- Sets `manifestChanged` to `addedScripts.length > 0`.
- If `addedScripts.length`, appends ``package.json scripts: ${addedScripts.join(", ")}`` to `done`.
- **If** `mode` is "vibelang" and `isWorkspace` is missing or false:
  - Calls `toolchainPins(assets)` (as `pins`).
  - Sets `has` to `{ ...(json.dependencies ?? {}), ...(json.devDependencies ?? {}) }`.
  - Calls `Object.fromEntries(VIBELANG_DEPS.filter((n) => !(n in has) && pins[n]).map((n) => [n, p…` (as `missingDeps`).
  - Calls `Object.fromEntries(VIBELANG_DEV_DEPS.filter((n) => !(n in has) && pins[n]).map((n) => […` (as `missingDev`).
  - Sets `needed` to `[...Object.keys(missingDeps), ...Object.keys(missingDev)]`.
  - **If** `needed.length`:
    - Updates `json.dependencies = { ...(json.dependencies ?? {}), ...missingDeps }`.
    - Updates `json.devDependencies = { ...(json.devDependencies ?? {}), ...missingDev }`.
    - If `pins["@effect/platform-node"]`, updates `json.pnpm = { ...(json.pnpm ?? {}), overrides: { "@effect/platform-node…`.
    - Updates `manifestChanged = true`.
    - Appends ``package.json VibeLang toolchain: ${needed.join(", ")} (run…` to `done`.
- **If** `json.packageManager` is missing:
  - Updates `json.packageManager = "pnpm@10.24.0"`.
  - Updates `manifestChanged = true`.
  - Appends `"package.json packageManager: pnpm@10.24.0"` to `done`.
- **If** `json.engines?.node` is `undefined`:
  - Updates `json.engines = { ...(json.engines ?? {}), node: `>=${MIN_NODE}` }`.
  - Updates `manifestChanged = true`.
  - Appends ``package.json engines.node: >=${MIN_NODE}`` to `done`.
- **If** `json.type` is missing:
  - Updates `json.type = "module"`.
  - Updates `manifestChanged = true`.
  - Appends `'package.json "type": "module"'` to `done`.
- **Otherwise:**
  - If `json.type` is not "module", calls `warn(`package.json: "type" is ${JSON.stringify(json.type)}; ES imports in src/ and test…`.
- If `manifestChanged`, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.
- Returns `done`.

*Source: [upgrade.ts:661–884](../../../../packages/vibestack/src/upgrade.ts#L661-L884)*

### `resolveLocalPackage(root, fromPath)`

*Takes `root` (`string`) and `fromPath` (`string`); returns `{ spec: string; dir?: string; }`.*

- Calls `path.resolve(root, fromPath)` (as `resolved`).
- Throws `Error` (``--from path does not exist: ${resolved}``) if `!fs.existsSync(resolved)`.
- Returns `{ spec: `file:${path.relative(root, resolved).split(path.sep).join("/") || resolved}` }` if `fs.statSync(resolved).isFile()`.
- Calls `path.join(resolved, "packages", "vibestack")` (as `nestedPkg`).
- Sets `pkgDir` to `nestedPkg` when `fs.existsSync(path.join(nestedPkg, "package.json"))`, otherwise `resolved`.
- Throws `Error` if `!fs.existsSync(path.join(pkgDir, "package.json"))`.
- Calls `path.relative(root, pkgDir).split(path.sep).join("/")` (as `rel`).
- Returns `{ spec: `file:${rel.startsWith(".") ? rel : `./${rel}`}`, dir: pkgDir }`.

*Source: [upgrade.ts:886–897](../../../../packages/vibestack/src/upgrade.ts#L886-L897)*

### `isCatalogAllowedVersion(spec)`

*Takes `spec` (`string`); returns `boolean`.*

Returns `!/^(?:file:|link:|workspace:|https?:|git\+|git:|github:)/i.test(spec)`.

*Source: [upgrade.ts:899–901](../../../../packages/vibestack/src/upgrade.ts#L899-L901)*

### `formatYamlScalar(value)`

*Takes `value` (`string`); returns `string`.*

Returns `/[:\s#"'{}[\],&*?|>!%@`]/.test(value) ? JSON.stringify(value) : value`.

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

- Sets `top` to `(key: string) => { const header = lines.findIndex((line) => yamlBlockKey(line) === …`.
- Calls `top(section)` (as `block`).
- Sets `named` to `top("catalogs")` when `block` is missing or false and `section` is "catalog", otherwise `undefined`.
- Returns `block` if `named` is missing or false.
- **For let header = named.header + 1; header < named.end; header++:**
  - Calls `/^(\s+)["']?default["']?:\s*(?:#.*)?$/.exec(lines[header]!)` (as `head`).
  - If `head` is missing or false, skips to the next iteration.
  - Sets `end` to `header + 1`.
  - **For end < named.end && (!lines[end]!.trim() || lines[end]!.trim…:**
    - Increments `end`.
  - Returns `{ header, end, parent: named.header }`.
- Returns `undefined`.

*Source: [upgrade.ts:916–935](../../../../packages/vibestack/src/upgrade.ts#L916-L935)*

### `flowEntries(map)`

The entries of a YAML flow mapping on one line, as `{a: ^1, "b": 2}`, each key and value as written; none when it is not one, or nests another.

*Takes `map` (`string`); returns `[string, string][] | undefined`.*

- Sets `inner` to `/^\{(.*)\}$/.exec(map.trim())?.[1]`.
- Returns `undefined` if `inner` is missing or `/[{}[\]]/.test(inner.replace(/"[^"]*"|'[^']*'/g, ""))`.
- Calls `(inner.match(/(?:"[^"]*"|'[^']*'|[^,])+/g) ?? []).map((item) => item.trim()).filter(Boo…` (as `items`).
- Calls `items.map((item) => /^("[^"]*"|'[^']*'|[^"'\s:][^:]*?)\s*:\s+(\S.*)$/.exec(item))` (as `entries`).
- Returns `entries.every(Boolean) ? entries.map((entry) => [entry![1]!, entry![2]!.trim()]) : undefi…`.

*Source: [upgrade.ts:938–944](../../../../packages/vibestack/src/upgrade.ts#L938-L944)*

### `blockStyleCatalog(content)`

pnpm-workspace.yaml with its default catalog, when written as a flow mapping on one line (`catalog: {}`, or `default: {vibestack: ^0.3.0}` under `catalogs:`), rewritten as a block of indented lines that the pins are edited in; none when it is written in another way that cannot be edited, as a flow mapping across lines.

*Takes `content` (`string`); returns `string | undefined`.*

- Sets `eol` to `"\r\n"` when `content.includes("\r\n")`, otherwise `"\n"`.
- Calls `content.split(/\r?\n/)` (as `lines`).
- Sets `expand` to `(at: number, indent: string, key: string, map: string) => { const entries = flowEnt…`.
- Sets `flow` to `(line: string, key: string) => new RegExp(`^(\\s*)(["']?${key}["']?):[ \\t]+([^#\\s…`.
- Finds the index in `lines` ((line) => flow(line, "catalog") !== null && !/^\s/.test(lin…) (as `top`).
- **If** `top` is at least `0`:
  - Calls `flow(lines[top]!, "catalog")` (as `[, indent, key, map]`).
  - Returns `expand(top, indent!, key!, map!) ? lines.join(eol) : undefined`.
- Finds the index in `lines` ((line) => /^catalogs:/.test(line)) (as `named`).
- Returns `content` if `named` is below `0`.
- Calls `flow(lines[named]!, "catalogs")` (as `inline`).
- Returns `/(?:^|[{,\s])["']?default["']?\s*:/.test(inline[3]!) ? undefined : content` if `inline`.
- Finds the index in `lines.slice(named + 1)` ((line) => /^[^\s#]/.test(line)) (as `body`).
- Calls `lines.slice(named + 1, body < 0 ? undefined : named + 1 + body).filter((line) => line.t…` (as `children`).
- Sets `depth` to `indentOf(children[0]!)` when `children.length`, otherwise `0`.
- Finds the index in `lines` ((line, i) => i > named && (body < 0 || i <= named + body) &…) (as `at`).
- Returns `content` if `at` is below `0`.
- Calls `flow(lines[at]!, "default")` (as `[, indent, key, map]`).
- Returns `expand(at, indent!, key!, map!) ? lines.join(eol) : undefined`.

*Source: [upgrade.ts:951–974](../../../../packages/vibestack/src/upgrade.ts#L951-L974)*

### `catalogName(content)`

How a change to pnpm-workspace.yaml's default catalog is named: after the way the file writes it.

*Takes `content` (`string`); returns `"catalog" | "catalogs.default"`.*

Returns `yamlBlock(content.split(/\r?\n/), "catalog")?.parent === undefined ? "catalog" : "catalog…`.

*Source: [upgrade.ts:977](../../../../packages/vibestack/src/upgrade.ts#L977)*

### `replaceYamlPin(content, section, pkg, nextValue)`

*Takes `content` (`string`), `section` (`"catalog" | "overrides"`), `pkg` (`string`), and `nextValue` (`string | undefined`); returns `{ text: string; changed: boolean; found: boolean; }`.*

- Sets `eol` to `"\r\n"` when `content.includes("\r\n")`, otherwise `"\n"`.
- Calls `content.split(/\r?\n/)` (as `lines`).
- Calls `pkg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")` (as `escaped`).
- Sets `keyPattern` to `new RegExp(`^(\\s+)(["']?${escaped}["']?):\\s*(.+?)\\s*$`)`.
- Calls `yamlBlock(lines, section)` — The block of pnpm-workspace.yaml that holds `section`: a top-level block, and for `catalog` the default catalog, written as `catalog:` or under `catalogs:` as `default:`. (as `block`).
- Sets `at` to `block ? lines.findIndex((line, i) => i > block.header && i < block.end && keyPatter…`.
- Returns `{ text: content, changed: false, found: false }` if `block` is missing or false or `at` is below `0`.
- Calls `keyPattern.exec(lines[at]!)` (as `match`).
- **If** `nextValue` is present:
  - Returns `{ text: content, changed: false, found: true }` if `match[3]!.replace(/\s+#.*$/, "").replace(/^["']|["']$/g, "") === nextValue`.
  - Updates `lines[at] = `${match[1]}${match[2]}: ${formatYamlScalar(nextValue)}``.
  - Returns `{ text: lines.join(eol), changed: true, found: true }`.
- Calls `lines.splice(at, 1)`.
- Sets `hasEntry` to `(header: number) => { for (let j = header + 1; j < lines.length && !/^[^\s#]/.test(…`.
- Sets `removeTop` to `(header: number) => { lines.splice(header, 1); if (header > 0 && lines[header - 1]?…`.
- **If** `!hasEntry(block.header)`:
  - **If** `block.parent` is missing:
    - Calls `removeTop(block.header)`.
  - **Otherwise:**
    - Calls `lines.splice(block.header, 1)`.
    - If `!hasEntry(block.parent)`, calls `removeTop(block.parent)`.
- Returns `{ text: lines.join(eol), changed: true, found: true }`.

*Source: [upgrade.ts:979–1013](../../../../packages/vibestack/src/upgrade.ts#L979-L1013)*

### `addYamlPin(content, section, pkg, value)`

`content` with `pkg: value` under `section`, added at the section's end, or in a new section at the file's end, when the section names no `pkg`; none when the section is there but not as a block of indented lines, as `overrides: {}` is.

*Takes `content` (`string`), `section` (`"catalog" | "overrides"`), `pkg` (`string`), and `value` (`string`); returns `string | undefined`.*

- Returns `content` if `replaceYamlPin(content, section, pkg, undefined).found`.
- Sets `eol` to `"\r\n"` when `content.includes("\r\n")`, otherwise `"\n"`.
- Calls `content.split(/\r?\n/)` (as `lines`).
- Calls `yamlBlock(lines, section)` — The block of pnpm-workspace.yaml that holds `section`: a top-level block, and for `catalog` the default catalog, written as `catalog:` or under `catalogs:` as `default:`. (as `block`).
- Sets `entry` to `(indent: string) => `${indent}${formatYamlScalar(pkg)}: ${formatYamlScalar(value)}``.
- Returns `undefined` if `block` is missing or false and `lines.some((line) => line.startsWith(`${section}:`))`.
- Returns ``${content.trimEnd()}${eol}${eol}${section}:${eol}${entry(" ")}${eol}`` if `block` is missing or false.
- Sets `end` to `block.end`.
- **For end > block.header + 1 && !lines[end - 1]!.trim():**
  - Decrements `end`.
- Finds the matching item in `lines.slice(block.header + 1, end)` ((line) => /^\s+[^#\s]/.test(line)) (as `first`).
- Calls `lines.splice(end, 0, entry(first ? /^\s+/.exec(first)![0] : " ".repeat(indentOf(lines[b…`.
- Returns the result of `lines.join(eol)`.

*Source: [upgrade.ts:1019–1032](../../../../packages/vibestack/src/upgrade.ts#L1019-L1032)*

### `templateOverrides(assets)`

The overrides of the starter template's pnpm-workspace.yaml, the one list of them.

*Takes `assets` (`PackageAssets`); returns `(readonly [string, string])[]`.*

Throws `Error` if `!fs.existsSync(assets.templateWorkspace)`, sets `block` to `takeYamlBlock(fs.readFileSync(assets.templateWorkspace, "utf8").split(/\r?\n/), "ov…`, and returns the result of `block.flatMap((line) => { const pin = /^\s+["']?([^"':\s]+)["']?:\s*["']?([^"'\s#]+)/.e…`.

*Source: [upgrade.ts:1035–1042](../../../../packages/vibestack/src/upgrade.ts#L1035-L1042)*

### `memberDirectories(root)`

Each workspace package directory as a path from the root, honoring pnpm-workspace.yaml / package.json workspaces.

*Takes `root` (`string`); returns `string[]`.*

Returns the result of `workspaceMemberDirs(root)`.

*Source: [upgrade.ts:1045–1047](../../../../packages/vibestack/src/upgrade.ts#L1045-L1047)*

### `memberSpec(root, member, spec)`

`spec` as the package.json in `member` names it: a relative `file:` or `link:` path is read from the directory of the manifest that holds it.

*Takes `root` (`string`), `member` (`string`), and `spec` (`string`); returns `string`.*

Calls `/^(file|link):(.+)$/.exec(spec)` (as `local`), returns `spec` if `local` is missing or false or `path.isAbsolute(local[2]!)`, calls `path.relative(path.join(root, member), path.resolve(root, local[2]!)).split(path.sep).j…` (as `rel`), and returns ``${local[1]}:${rel === "" ? "." : rel.startsWith(".") ? rel : `./${rel}`}``.

*Source: [upgrade.ts:1050–1055](../../../../packages/vibestack/src/upgrade.ts#L1050-L1055)*

### `rewriteMemberVibestackSpecs(root, targetSpec, dryRun, bumped)`

*Takes `root` (`string`), `targetSpec` (`string`), `dryRun` (`boolean`), and `bumped` (`string[]`).*

- **For each `member` in `memberDirectories(root)`:**
  - Calls `path.join(root, member, "package.json")` (as `pkgFile`).
  - Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))` (as `json`).
  - Calls `memberSpec(root, member, targetSpec)` — `spec` as the package.json in `member` names it: a relative `file:` or `link:` path is read from the directory of the manifest that holds it. (as `spec`).
  - Sets `changed` to `false`.
  - **For each `field` in `["devDependencies", "dependencies"] as const`:**
    - **If** `json[field]` and `"vibestack" in json[field]` and `json[field].vibestack` is not `spec`:
      - Updates `json[field].vibestack = spec`.
      - Updates `changed = true`.
      - Appends ``${member}/package.json ${field}.vibestack -> ${spec}`` to `bumped`.
  - If `changed` and `dryRun` is missing or false, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.

*Source: [upgrade.ts:1057–1072](../../../../packages/vibestack/src/upgrade.ts#L1057-L1072)*

### `fromDefaultCatalog(spec)`

Whether a version is the default catalog's: `catalog:`, or `catalog:default`, its name.

*Takes `spec`; returns `boolean`.*

Returns `spec === "catalog:" || spec === "catalog:default"`.

*Source: [upgrade.ts:1075](../../../../packages/vibestack/src/upgrade.ts#L1075)*

### `referencesCatalog(root)`

Whether the root or a workspace package takes vibestack from the default catalog.

*Takes `root` (`string`); returns `boolean`.*

Returns the result of `[".", ...memberDirectories(root)].some((dir) => { try { const json = JSON.parse(fs.read…`.

*Source: [upgrade.ts:1078–1087](../../../../packages/vibestack/src/upgrade.ts#L1078-L1087)*

### `bumpVibestackSpec(root, targetSpec, dryRun, addIfMissing?, warn?)`

*Takes `root` (`string`), `targetSpec` (`string`), `dryRun` (`boolean`), optional `addIfMissing` (`boolean`), and optional `warn` (`(message: string) => void`); returns `string[]`.*

- Sets `bumped` to `[]`.
- Calls `isCatalogAllowedVersion(targetSpec)` (as `allowCatalog`).
- Calls `path.join(root, "pnpm-workspace.yaml")` (as `wsFile`).
- **If** `fs.existsSync(wsFile)`:
  - Calls `fs.readFileSync(wsFile, "utf8")` (as `written`).
  - Calls `blockStyleCatalog(written)` — pnpm-workspace.yaml with its default catalog, when written as a flow mapping on one line (`catalog: {}`, or `default: {vibestack: ^0.3.0}` under `catalogs:`), rewritten as a block of indented lines that the pins are edited in; none when it is written in another way that cannot be edited, as a flow mapping across lines. (as `blocked`).
  - Sets `raw` to `blocked ?? written`.
  - **If** `blocked` is missing and `referencesCatalog(root)`:
    - Calls `warn(`pnpm-workspace.yaml writes its default catalog in braces across lines or nested i…`.
  - **Otherwise:**
    - **If** `allowCatalog`:
      - Calls `replaceYamlPin(raw, "catalog", "vibestack", targetSpec)` (as `updated`).
      - Sets `added` to `undefined` when `updated.found` or `!referencesCatalog(root)`, otherwise `addYamlPin(raw, "catalog", …`.
      - **If** `updated.found` or `added` is present:
        - **If** `updated.changed` or `added` is present:
          - If `dryRun` is missing or false, calls `writeWhole(wsFile, added ?? updated.text)`.
          - Appends ``pnpm-workspace.yaml ${catalogName(raw)}.vibestack -> ${tar…` to `bumped`.
        - Returns `bumped`.
    - **Otherwise:**
      - Calls `replaceYamlPin(raw, "catalog", "vibestack", undefined)` (as `removed`).
      - **If** `removed.changed`:
        - If `dryRun` is missing or false, calls `writeWhole(wsFile, removed.text)`.
        - Appends ``pnpm-workspace.yaml ${catalogName(raw)}.vibestack removed`` to `bumped`.
- Calls `path.join(root, "package.json")` (as `pkgFile`).
- **If** `fs.existsSync(pkgFile)`:
  - Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))` (as `json`).
  - Sets `updatedRoot` to `false`.
  - **For each `field` in `["devDependencies", "dependencies"] as const`:**
    - **If** `json[field]` and `"vibestack" in json[field]`:
      - **If** `allowCatalog` is missing or false or `!fromDefaultCatalog(json[field].vibestack)`:
        - **If** `json[field].vibestack` is not `targetSpec`:
          - Updates `json[field].vibestack = targetSpec`.
          - If `dryRun` is missing or false, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.
          - Appends ``package.json ${field}.vibestack -> ${targetSpec}`` to `bumped`.
        - Updates `updatedRoot = true`.
        - Exits the loop.
      - Updates `updatedRoot = true`.
      - Exits the loop.
  - **If** `updatedRoot` is missing or false and `addIfMissing`:
    - Updates `json.devDependencies = { ...(json.devDependencies ?? {}), vibestack: targetSpec }`.
    - If `dryRun` is missing or false, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.
    - Appends ``package.json devDependencies.vibestack -> ${targetSpec}`` to `bumped`.
- If `allowCatalog` is missing or false and `fs.existsSync(wsFile)`, calls `rewriteMemberVibestackSpecs(root, targetSpec, dryRun, bumped)`.
- Returns `bumped`.

*Source: [upgrade.ts:1089–1146](../../../../packages/vibestack/src/upgrade.ts#L1089-L1146)*

### `followsEffect(pkg)`

An override released with Effect at its version, which an upgrade keeps at the Effect it pins; the others are the project's to move.

*Takes `pkg` (`string`); returns `boolean`.*

Returns the result of `pkg.startsWith("@effect/")`.

*Source: [upgrade.ts:1149](../../../../packages/vibestack/src/upgrade.ts#L1149)*

### `bumpStudioSpecIfDeclared(root, targetVersion, dryRun, bumped)`

*Takes `root` (`string`), `targetVersion` (`string`), `dryRun` (`boolean`), and `bumped` (`string[]`).*

- Sets `bare` to `targetVersion.slice(1)` when `targetVersion` starts with `"v"`, otherwise `targetVersion`.
- Returns if `!RELEASE_VERSION.test(bare)`.
- Calls `versionedReleaseTarballUrl("vibestack-studio", bare)` (as `studioSpec`).
- Sets `manifests` to `[path.join(root, "package.json"), ...memberDirectories(root).map((member) => path.j…`.
- **For each `pkgFile` in `manifests`:**
  - If `!fs.existsSync(pkgFile)`, skips to the next iteration.
  - Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))` (as `json`).
  - Sets `changed` to `false`.
  - **For each `field` in `["devDependencies", "dependencies"] as const`:**
    - **If** `json[field]` and `"vibestack-studio" in json[field]` and `json[field]["vibestack-studio"]` is not `studioSpec`:
      - Updates `json[field]["vibestack-studio"] = studioSpec`.
      - Updates `changed = true`.
      - Calls `path.relative(root, pkgFile).split(path.sep).join("/")` (as `rel`).
      - Appends ``${rel} ${field}.vibestack-studio -> ${studioSpec}`` to `bumped`.
  - If `changed` and `dryRun` is missing or false, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.

*Source: [upgrade.ts:1151–1170](../../../../packages/vibestack/src/upgrade.ts#L1151-L1170)*

### `alignPackageJsonPins(root, pkgFile, pins, dryRun, pinned)`

*Takes `root` (`string`), `pkgFile` (`string`), `pins` (`Record<string, string>`), `dryRun` (`boolean`), and `pinned` (`string[]`).*

- Returns if `!fs.existsSync(pkgFile)`.
- Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))` (as `json`).
- Calls `path.relative(root, pkgFile).split(path.sep).join("/")` (as `rel`).
- Sets `prefix` to `""` when `rel` is "package.json", otherwise ``${rel} ``.
- Sets `modified` to `false`.
- **For each `field` in `["dependencies", "devDependencies"] as const`:**
  - If `!json[field]`, skips to the next iteration.
  - **For each `pkg` in `ALIGNED_PINS`:**
    - Sets `cur` to `json[field][pkg]`.
    - **If** `cur` and `!fromDefaultCatalog(cur)` and `pins[pkg]` and `cur` is not `pins[pkg]`:
      - Updates `json[field][pkg] = pins[pkg]`.
      - Updates `modified = true`.
      - Appends ``${prefix}${field}.${pkg} -> ${pins[pkg]}`` to `pinned`.
- If `modified` and `dryRun` is missing or false, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.

*Source: [upgrade.ts:1172–1190](../../../../packages/vibestack/src/upgrade.ts#L1172-L1190)*

### `alignToolchainPins(root, assets, dryRun)`

*Takes `root` (`string`), `assets` (`PackageAssets`), and `dryRun` (`boolean`); returns `string[]`.*

- Calls `toolchainPins(assets)` (as `pins`).
- Sets `pinned` to `[]`.
- Calls `path.join(root, "pnpm-workspace.yaml")` (as `wsFile`).
- **If** `fs.existsSync(wsFile)`:
  - Calls `fs.readFileSync(wsFile, "utf8")` (as `raw`).
  - Sets `modified` to `false`.
  - **For each `pkg` in `ALIGNED_PINS`:**
    - If `!pins[pkg]`, skips to the next iteration.
    - Calls `replaceYamlPin(raw, "catalog", pkg, pins[pkg])` (as `next`).
    - **If** `next.changed`:
      - Updates `raw = next.text`.
      - Updates `modified = true`.
      - Appends ``${catalogName(raw)}.${pkg} -> ${pins[pkg]}`` to `pinned`.
  - **For each `[pkg]` in `pins.effect ? templateOverrides(assets).filter(([pkg]) => f…`:**
    - Calls `replaceYamlPin(raw, "overrides", pkg, pins.effect)` (as `next`).
    - **If** `next.changed`:
      - Updates `raw = next.text`.
      - Updates `modified = true`.
      - Appends ``overrides.${pkg} -> ${pins.effect}`` to `pinned`.
  - If `modified` and `dryRun` is missing or false, calls `writeWhole(wsFile, raw)`.
- Calls `alignPackageJsonPins(root, path.join(root, "package.json"), pins, dryRun, pinned)`.
- **If** `fs.existsSync(wsFile)`:
  - **For each `member` in `memberDirectories(root)`:**
    - Calls `alignPackageJsonPins(root, path.join(root, member, "package.json"), pins, dryRun, pinne…`.
- Returns `pinned`.

*Source: [upgrade.ts:1192–1225](../../../../packages/vibestack/src/upgrade.ts#L1192-L1225)*

### `takeYamlBlock(lines, key)`

A top-level block of pnpm-workspace.yaml, taken out of `lines` with the blank line before it: where it stood and its indented lines.

*Takes `lines` (`string[]`) and `key` (`string`); returns `{ at: number; body: string[]; } | undefined`.*

- Finds the index in `lines` ((line) => yamlBlockKey(line) === key) (as `start`).
- Returns `undefined` if `start` is below `0`.
- Sets `end` to `start + 1`.
- **For end < lines.length && (/^\s/.test(lines[end]) || lines[end]…:**
  - Increments `end`.
- **For end > start + 1 && lines[end - 1].trim() === "":**
  - Decrements `end`.
- Sets `at` to `start - 1` when `start` exceeds `0` and `lines[start - 1].trim()` is "", otherwise `start`.
- Returns `{ at, body: lines.splice(at, end - at).slice(start - at + 1) }`.

*Source: [upgrade.ts:1228–1236](../../../../packages/vibestack/src/upgrade.ts#L1228-L1236)*

### `yamlName(line)`

*Takes `line` (`string`); returns `string | undefined`.*

Returns `/^\s+(?:-\s+)?["']?([^"':\s]+)["']?/.exec(line)?.[1]`.

*Source: [upgrade.ts:1238](../../../../packages/vibestack/src/upgrade.ts#L1238)*

### `builtDependencyLists(raw)`

pnpm-workspace.yaml with an `allowBuilds:` map, which pnpm 10.24 ignores, rewritten as the lists it reads: a package allowed to build joins `onlyBuiltDependencies` and one refused joins `ignoredBuiltDependencies`, beside what those lists held.

*Takes `raw` (`string`); returns `string | undefined`.*

- Sets `eol` to `"\r\n"` when `raw.includes("\r\n")`, otherwise `"\n"`.
- Calls `raw.split(/\r?\n/)` (as `lines`).
- Returns `undefined` if `!lines.some((line) => yamlBlockKey(line) === "allowBuilds")`.
- Sets `listed` to `(key: string) => (takeYamlBlock(lines, key)?.body ?? []).flatMap((line) => yamlName…`.
- Sets `only` to `new Set(listed("onlyBuiltDependencies"))`.
- Sets `ignored` to `new Set(listed("ignoredBuiltDependencies"))`.
- Calls `takeYamlBlock(lines, "allowBuilds")` — A top-level block of pnpm-workspace.yaml, taken out of `lines` with the blank line before it: where it stood and its indented lines. (as `allow`).
- **For each `line` in `allow.body`:**
  - Calls `yamlName(line)` (as `name`).
  - Sets `allowed` to `/:\s*(true|false)\s*$/.exec(line)?.[1]`.
  - If `name` and `allowed`, calls `(allowed === "true" ? only : ignored).add(name)`.
- Sets `block` to `(key: string, names: Set<string>) => names.size ? ["", `${key}:`, ...[...names].sor…`.
- Sets `lists` to `[...block("onlyBuiltDependencies", only), ...block("ignoredBuiltDependencies", igno…`.
- Calls `lines.splice(allow.at, 0, ...(allow.at === 0 ? lists.slice(1) : lists))`.
- Returns the result of `lines.join(eol)`.

*Source: [upgrade.ts:1244–1261](../../../../packages/vibestack/src/upgrade.ts#L1244-L1261)*

### `repairWorkspaceRoot(root, assets, mode, dryRun, warn)`

What a workspace root made before 0.3.3 lacks, each change named: build permissions pnpm reads and, in VibeLang mode, the template's overrides it names no pin for and `vibelang-runtime`, which the root's generated `.effect.vibe` code imports. It only adds what is missing, so a second run changes nothing and a pin the root names stays. Overrides written other than as a block of indented lines are left as they are, with a warning naming what they lack.

*Takes `root` (`string`), `assets` (`PackageAssets`), `mode` (`VibestackMode`), `dryRun` (`boolean`), and `warn` (`(message: string) => void`); returns `string[]`.*

- Calls `path.join(root, "pnpm-workspace.yaml")` (as `wsFile`).
- Calls `path.join(root, "package.json")` (as `pkgFile`).
- Returns `[]` if `!fs.existsSync(wsFile)` or `!fs.existsSync(pkgFile)`.
- Sets `repaired` to `[]`.
- Calls `fs.readFileSync(wsFile, "utf8")` (as `raw`).
- Sets `text` to `builtDependencyLists(raw) ?? raw`.
- If `text` is not `raw`, appends `"pnpm-workspace.yaml allowBuilds -> onlyBuiltDependencies, …` to `repaired`.
- Sets `unadded` to `[]`.
- **For each `[pkg, pin]` in `mode === "vibelang" ? templateOverrides(assets) : []`:**
  - Calls `addYamlPin(text, "overrides", pkg, pin)` — `content` with `pkg: value` under `section`, added at the section's end, or in a new section at the file's end, when the section names no `pkg`; none when the section is there but not as a block of indented lines, as `overrides: {}` is. (as `next`).
  - **If** `next` is missing:
    - Appends ``${pkg}: ${pin}`` to `unadded`.
  - **Otherwise:**
    - If `next` is not `text`, appends ``pnpm-workspace.yaml overrides.${pkg} -> ${pin}`` to `repaired`.
  - Updates `text = next ?? text`.
- If `unadded.length`, calls `warn(`pnpm-workspace.yaml: overrides is not a block of indented lines, so it was left a…`.
- If `text` is not `raw` and `dryRun` is missing or false, calls `writeWhole(wsFile, text)`.
- Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))` (as `json`).
- Calls `path.join(root, "gen")` (as `gen`).
- Sets `generatesEffect` to `fs.existsSync(path.join(root, "spec")) || (fs.existsSync(gen) && fs.readdirSync(gen…`.
- Sets `pin` to `"catalog:"` when `replaceYamlPin(raw, "catalog", "vibelang-runtime", undefined).found`, otherwise `…`.
- **If** `mode` is "vibelang" and `generatesEffect` and `pin` and `!("vibelang-runtime" in { ...json.dependencies, ...json.devDependencies })`:
  - Updates `json.devDependencies = { ...json.devDependencies, "vibelang-runtime": pin }`.
  - If `dryRun` is missing or false, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.
  - Appends ``package.json devDependencies.vibelang-runtime -> ${pin}`` to `repaired`.
- Returns `repaired`.

*Source: [upgrade.ts:1272–1299](../../../../packages/vibestack/src/upgrade.ts#L1272-L1299)*

### `signOffNotice(trees, nonJs?)`

*Takes `trees` (`string[]`) and optional `nonJs` (`boolean`); returns `string`.*

- Calls `trees.map((tree) => (tree === "." ? "this project" : tree))` (as `names`).
- Sets `one` to `names.length === 1`.
- Sets `checkCmd` to `"vibestack check"` when `nonJs`, otherwise `"pnpm check"`.
- Sets `acceptCmd` to `"vibestack accept"` when `nonJs`, otherwise `"pnpm accept"`.
- Returns ``signOff now defaults to false: ${names.join(" and ")} ${one ? "records reviews in its" :…`.

*Source: [upgrade.ts:1303–1309](../../../../packages/vibestack/src/upgrade.ts#L1303-L1309)*

### `releaseParts(version)`

*Takes `version` (`string`); returns `number[]`.*

Returns the result of `version.replace(/^v/, "").split(/[-+]/)[0].split(".").map(Number)`.

*Source: [upgrade.ts:1311](../../../../packages/vibestack/src/upgrade.ts#L1311)*

### `atMost(version, limit)`

*Takes `version` (`string`) and `limit` (`number[]`); returns `boolean`.*

Calls `releaseParts(version)` (as `parts`), finds the index in `limit` ((part, i) => (parts[i] ?? 0) !== part) (as `at`), and returns `at < 0 || (parts[at] ?? 0) < limit[at]`.

*Source: [upgrade.ts:1312–1316](../../../../packages/vibestack/src/upgrade.ts#L1312-L1316)*

### `recordsReviewsUnchosen(root)`

The root, then each workspace package with a spec tree and a check of its own, that has reviews recorded in its ledger and names no `signOff`: a check there, without a sign-off, now records them itself. An unreadable configuration or ledger records none.

*Takes `root` (`string`); returns `string[]`.*

Returns the result of `[".", ...memberDirectories(root)].filter((tree) => { const at = path.join(root, tree); …`.

*Source: [upgrade.ts:1323–1333](../../../../packages/vibestack/src/upgrade.ts#L1323-L1333)*

### `pruneEmptyDirs(root, startDir)`

*Takes `root` (`string`) and `startDir` (`string`).*

- Sets `dir` to `startDir`.
- Calls `path.join(root, ".agents")` (as `stop`).
- **For dir.startsWith(stop + path.sep):**
  - **Tries the following:**
    - If `fs.readdirSync(dir).length` exceeds `0`, exits the loop.
    - Calls `fs.rmdirSync(dir)`.
    **On failure:**
      - Exits the loop.
  - Updates `dir = path.dirname(dir)`.

*Source: [upgrade.ts:1335–1345](../../../../packages/vibestack/src/upgrade.ts#L1335-L1345)*

### `resolveSafeManifestTarget(root, rel)`

*Takes `root` (`string`) and `rel` (`string`); returns `string | undefined`.*

- Calls `rel.replaceAll("\\", "/")` (as `normalized`).
- Returns `undefined` if `normalized` is missing or false or `normalized` starts with `"/"` or `normalized.split("/").includes("..")`.
- Calls `path.resolve(root)` (as `resolvedRoot`).
- Calls `path.resolve(resolvedRoot, rel)` (as `target`).
- Calls `path.relative(resolvedRoot, target)` (as `relative`).
- Returns `undefined` if `relative` is missing or false or `relative` starts with `".."` or `path.isAbsolute(relative)`.
- Returns `target`.

*Source: [upgrade.ts:1347–1355](../../../../packages/vibestack/src/upgrade.ts#L1347-L1355)*

### `fetchAndExtractReleasePackage(root, version)`

*Takes `root` (`string`) and `version` (`string`); asynchronously returns `Promise<{ dir?: string; tempDir?: string; }>`.*

- Calls `path.resolve(root, version)` (as `localCandidate`).
- **If** `fs.existsSync(localCandidate)`:
  - Calls `fs.statSync(localCandidate)` (as `stat`).
  - **If** `stat.isDirectory()`:
    - Calls `resolveLocalPackage(root, version)` (as `local`).
    - Returns `{ dir: local.dir }` if `local.dir`.
  - **If** `stat.isFile()`:
    - Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-upgrade-"))` (as `tempDir`).
    - **Tries the following:**
      - Awaits `exec("tar", ["-xzf", localCandidate, "-C", tempDir], root)` (as `extracted`).
      - Throws `Error` if `extracted.status` is not `0` or `extracted.stopped`.
      - Sets `pkgDir` to `fs.existsSync(path.join(tempDir, "package", "package.json")) ? path.join(tempDir, "…`.
      - Throws `Error` if `!fs.existsSync(path.join(pkgDir, "package.json"))`.
      - Returns `{ dir: pkgDir, tempDir }`.
      **If `error (error)` occurs:**
        - Calls `fs.rmSync(tempDir, { recursive: true, force: true })`.
        - Throws `error`.
- Calls `resolvePackageAssets()` (as `currentAssets`).
- Calls `version.replace(/^v/, "")` (as `bare`).
- Returns `{}` if `RELEASE_VERSION.test(version)` and `bare` is `currentAssets.version`.
- Awaits `resolveReleaseSpec(version)` (as `spec`).
- Throws `Error` if `!/^https?:\/\//i.test(spec)`.
- Awaits `fetch(spec, { redirect: "follow", signal: AbortSignal.timeout(LATEST_RELEASE_TIMEOUT_MS…` (as `response`).
- Throws `Error` if `response.ok` is missing or false.
- Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-upgrade-"))` (as `tempDir`).
- **Tries the following:**
  - Calls `path.join(tempDir, "vibestack.tgz")` (as `tgzPath`).
  - Calls `fs.writeFileSync(tgzPath, Buffer.from(await response.arrayBuffer()))`.
  - Awaits `exec("tar", ["-xzf", tgzPath, "-C", tempDir], root)` (as `extracted`).
  - Throws `Error` if `extracted.status` is not `0` or `extracted.stopped`.
  - Sets `pkgDir` to `fs.existsSync(path.join(tempDir, "package", "package.json")) ? path.join(tempDir, "…`.
  - Throws `Error` if `!fs.existsSync(path.join(pkgDir, "package.json"))`.
  - Returns `{ dir: pkgDir, tempDir }`.
  **If `error (error)` occurs:**
    - Calls `fs.rmSync(tempDir, { recursive: true, force: true })`.
    - Throws `error`.

*Source: [upgrade.ts:1357–1416](../../../../packages/vibestack/src/upgrade.ts#L1357-L1416)*

### `readHandedOffList(envVar)`

*Takes `envVar` (`string`); returns `string[]`.*

- Sets `raw` to `process.env[envVar]`.
- Returns `[]` if `raw` is missing or false.
- **Tries the following:**
  - Calls `JSON.parse(raw)` (as `parsed`).
  - Returns `Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : []`.
  **On failure:**
    - Returns `[]`.

*Source: [upgrade.ts:1418–1427](../../../../packages/vibestack/src/upgrade.ts#L1418-L1427)*

### `resolveInstalledEntry(installedPkgDir)`

*Takes `installedPkgDir` (`string`); returns `string | undefined`.*

- **For each `rel` in `["dist/spec.js", "bin/spec.js", "src/spec.ts"]`:**
  - Calls `path.join(installedPkgDir, rel)` (as `candidate`).
  - Returns `candidate` if `fs.existsSync(candidate)`.
- Returns `undefined`.

*Source: [upgrade.ts:1429–1435](../../../../packages/vibestack/src/upgrade.ts#L1429-L1435)*

### `updateCachedLatestAfterUpgrade(version, upgradedToLatest)`

*Takes `version` (`string`) and `upgradedToLatest` (`boolean`).*

- Calls `parseSemver(version)` (as `parsed`).
- Returns if `parsed` is missing or false.
- Calls `defaultVersionCachePath()` (as `cacheFile`).
- Calls `readVersionCache(cacheFile)` (as `existing`).
- Sets `existingParsed` to `parseSemver(existing.latest)` when `existing?.latest`, otherwise `undefined`.
- If `upgradedToLatest` or `existingParsed` is missing or false or `compareSemver(parsed, existingParsed)` is at least `0`, calls `writeVersionCache(cacheFile, { latest: parsed.raw, checkedAt: Date.now() })`.

*Source: [upgrade.ts:1437–1446](../../../../packages/vibestack/src/upgrade.ts#L1437-L1446)*

### `upgradeProject(root, options?)`

*Takes `root` (`string`) and optional `options` (`UpgradeOptions`); asynchronously returns `Promise<UpgradeResult>`.*

- Calls `Boolean(options.dryRun)` (as `dryRun`).
- Calls `Boolean(options.force)` (as `force`).
- Calls `Boolean(options.finish)` (as `finish`).
- Sets `warn` to `options.warn ?? ((message: string) => console.warn(`note: ${message}`))`.
- Calls `detectProjectVibestack(root)` (as `detected`).
- Throws `Error` if `detected.mode` is "authoring".
- Throws `Error` if `detected.mode` is "vendored".
- Calls `readManifest(root)` (as `prevManifest`).
- Sets `fromVersion` to `options.fromVersion ?? prevManifest?.version`.
- Sets `bumped` to `readHandedOffList("VIBESTACK_UPGRADE_BUMPED")` when `finish`, otherwise `[]`.
- Sets `handedOffPreRepaired` to `readHandedOffList("VIBESTACK_UPGRADE_PRE_REPAIRED")` when `finish`, otherwise `[]`.
- Calls `detectNonJsTarget(root)` (as `nonJsLang`).
- Sets `isNonJs` to `nonJsLang !== undefined`.
- Calls `hasNodeManifest(root)` (as `hasNode`).
- Sets `upgradedToLatest` to `!options.from && (!options.version || options.version === "latest")`.
- Sets `localSourceDir` to `undefined`.
- Sets `tempExtractDir` to `undefined`.
- **Runs with guaranteed cleanup:**
  - **If** `finish` is missing or false:
    - **If** `options.from`:
      - Calls `resolveLocalPackage(root, options.from)` (as `local`).
      - Updates `localSourceDir = local.dir`.
      - If `hasNode`, appends `...bumpVibestackSpec(root, local.spec, dryRun, !isNonJs, wa…` to `bumped`.
    - **Otherwise:**
      - **If** `hasNode`:
        - Awaits `resolveReleaseSpec(options.version)` (as `spec`).
        - Appends `...bumpVibestackSpec(root, spec, dryRun, !isNonJs, warn)` to `bumped`.
        - Sets `versionFromSpec` to `/\/vibestack-([^/]+)\.tgz$/.exec(spec)?.[1]`.
        - If `versionFromSpec`, calls `bumpStudioSpecIfDeclared(root, versionFromSpec, dryRun, bumped)`.
      - **Otherwise:**
        - **If** `options.version`:
          - Awaits `fetchAndExtractReleasePackage(root, options.version)` (as `fetched`).
          - Updates `localSourceDir = fetched.dir`.
          - Updates `tempExtractDir = fetched.tempDir`.
  - Calls `loadConfig(root)` (as `config`).
  - Sets `needsRepair` to `!isNonJs && hasNode && (!fromVersion || atMost(fromVersion, UNREPAIRED_THROUGH))`.
  - Calls `resolvePackageAssets(localSourceDir)` (as `preAssets`).
  - Sets `preRepaired` to `handedOffPreRepaired` when `finish`, otherwise `(needsRepair ? repairWorkspaceRoot(root, preAssets,…`.
  - **If** `finish` is missing or false and `dryRun` is missing or false and `bumped` is non-empty or `preRepaired` is non-empty:
    - Awaits `exec("pnpm", ["install"], root)` (as `installed`).
    - Throws `Error` if `installed.status` is not `0` or `installed.stopped`.
  - Calls `path.join(root, "node_modules", "vibestack")` (as `installedPkgDir`).
  - **If** `finish` is missing or false and `dryRun` is missing or false and `bumped` is non-empty and `fs.existsSync(path.join(installedPkgDir, "package.json"))`:
    - Calls `path.resolve(import.meta.dirname, "..")` (as `currentPkgDir`).
    - Calls `fs.realpathSync(installedPkgDir)` (as `installedReal`).
    - Sets `currentReal` to `fs.realpathSync(currentPkgDir)` when `fs.existsSync(currentPkgDir)`, otherwise `currentPkgDir`.
    - Sets `installedEntry` to `resolveInstalledEntry(installedPkgDir)` when `installedReal` is not `currentReal`, otherwise `undefined`.
    - **If** `installedEntry`:
      - Sets `finishArgs` to `[ installedEntry, "upgrade", "--finish", ...(force ? ["--force"] : []), ...(fromVer…`.
      - Calls `spawnSync(process.execPath, finishArgs, { cwd: root, stdio: "inherit", env: { ...proces…` (as `handoff`).
      - Throws `handoff.error` if `handoff.error`.
      - Calls `JSON.parse(fs.readFileSync(path.join(installedPkgDir, "package.json"), "utf8"))` (as `installedPkg`).
      - Returns `{ fromVersion, toVersion: installedPkg.version ?? preAssets.version, dryRun: false, hande…`.
  - Sets `assetBase` to `localSourceDir ?? (fs.existsSync(path.join(installedPkgDir, "package.json")) ? inst…`.
  - Calls `resolvePackageAssets(assetBase)` (as `assets`).
  - If `hasNode` is missing or false and `options.version` and `prevManifest?.version` is not `assets.version`, appends ``vibestack -> ${assets.version}`` to `bumped`.
  - Sets `postRepaired` to `!dryRun && needsRepair ? repairWorkspaceRoot(root, assets, config.mode, false, warn…`.
  - Sets `repaired` to `[...new Set([...preRepaired, ...postRepaired])]`.
  - Calls `makeSkillFilter(root, isNonJs, config.mode)` (as `skillFilter`).
  - Calls `collectManagedAssets(assets, skillFilter)` (as `managed`).
  - Sets `prevFiles` to `prevManifest?.files ?? {}`.
  - Sets `nextFiles` to `{}`.
  - Sets `added` to `[]`.
  - Sets `updated` to `[]`.
  - Sets `removed` to `[]`.
  - Sets `conflicts` to `[]`.
  - **For each `[rel, content]` in `managed`:**
    - Calls `resolveSafeManifestTarget(root, rel)` (as `target`).
    - If `target` is missing or false, skips to the next iteration.
    - Calls `sha256(content)` (as `nextHash`).
    - Sets `prevHash` to `prevFiles[rel]`.
    - Calls `fs.lstatSync(target, { throwIfNoEntry: false })` (as `stat`).
    - **If** `stat` is missing or false:
      - If `dryRun` is missing or false, calls `writeWhole(target, content)`.
      - Appends `rel` to `added`.
      - Updates `nextFiles[rel] = nextHash`.
      - Skips to the next iteration.
    - **If** `!stat.isFile()`:
      - Appends `rel` to `conflicts`.
      - If `prevHash`, updates `nextFiles[rel] = prevHash`.
      - Calls `warn(`Preserved non-file ${rel} (expected a regular file)`)`.
      - Skips to the next iteration.
    - Calls `sha256(fs.readFileSync(target))` (as `currentHash`).
    - **If** `currentHash` is `nextHash`:
      - Updates `nextFiles[rel] = nextHash`.
      - Skips to the next iteration.
    - Sets `unmodified` to `prevHash !== undefined && currentHash === prevHash`.
    - **If** `unmodified` or `force`:
      - If `dryRun` is missing or false, calls `writeWithHardLink(target, content, rel === ".agents/claude-settings.json" ? path.join(r…`.
      - Appends `rel` to `updated`.
      - Updates `nextFiles[rel] = nextHash`.
    - **Otherwise:**
      - Appends `rel` to `conflicts`.
      - If `prevHash`, updates `nextFiles[rel] = prevHash`.
      - Calls `warn(`Preserved locally modified ${rel} (pass --force to overwrite)`)`.
  - **For each `[rel, prevHash]` in `Object.entries(prevFiles)`:**
    - If `managed` already contains `rel`, skips to the next iteration.
    - Calls `resolveSafeManifestTarget(root, rel)` (as `target`).
    - **If** `target` is missing or false:
      - Calls `warn(`Ignored unsafe manifest path ${rel}`)`.
      - Skips to the next iteration.
    - Calls `fs.lstatSync(target, { throwIfNoEntry: false })` (as `stat`).
    - If `stat` is missing or false, skips to the next iteration.
    - **If** `!stat.isFile()`:
      - Appends ``${rel} (obsolete upstream, non-file preserved)`` to `conflicts`.
      - Updates `nextFiles[rel] = prevHash`.
      - Calls `warn(`Preserved non-file ${rel}`)`.
      - Skips to the next iteration.
    - Calls `sha256(fs.readFileSync(target))` (as `currentHash`).
    - **If** `currentHash` is `prevHash` or `force`:
      - **If** `dryRun` is missing or false:
        - Calls `fs.rmSync(target, { force: true })`.
        - Calls `pruneEmptyDirs(root, path.dirname(target))`.
      - Appends `rel` to `removed`.
    - **Otherwise:**
      - Appends ``${rel} (obsolete upstream, locally modified)`` to `conflicts`.
      - Updates `nextFiles[rel] = prevHash`.
      - Calls `warn(`Preserved obsolete locally modified ${rel} (pass --force to remove)`)`.
  - Calls `agentsProcedureFor(root, assets, nonJsLang)` (as `procedure`).
  - Calls `claudeMdCopiesAgents(root)` — Whether CLAUDE.md is a file of the project's own that copies AGENTS.md, but for Vibestack's marked block, which either may lack or hold in an older form, or but for the marker lines alone, which one of them may have gained. (as `claudeCopies`).
  - Sets `prospect` to `{}`.
  - Sets `agents` to `undefined` when `procedure` is missing, otherwise `updateAgentsProcedure(root, procedure, dryRun…`.
  - If `agents` is "updated", appends `"AGENTS.md (Vibestack instructions)"` to `updated`.
  - If `refreshClaudeMdCopy(root, claudeCopies, dryRun, prospect.text)`, appends `"CLAUDE.md (copy of AGENTS.md)"` to `updated`.
  - If `agents` is "unmarked", appends `"AGENTS.md (Vibestack instructions without markers)"` to `conflicts`.
  - If `updateGitignore(root, dryRun, warn)`, appends `".gitignore"` to `updated`.
  - If `dryRun` is missing or false and `fs.lstatSync(path.join(root, SKILL_ROOT), { throwIfNoEntry: false })?.isDirectory()`, appends `...linkAgentHooks(root, warn)` to `updated`.
  - If `dryRun` is missing or false, calls `writeManifest(root, { version: assets.version, files: nextFiles })`.
  - Sets `aligned` to `!isNonJs && hasNode && config.mode === "vibelang" ? alignToolchainPins(root, assets…`.
  - **If** `dryRun` is missing or false and `postRepaired` is non-empty or `aligned` is non-empty:
    - Awaits `exec("pnpm", ["install"], root)` (as `synced`).
    - If `synced.status` is not `0` or `synced.stopped`, calls `warn(`pnpm install after catalog pin update exited ${synced.status}`)`.
  - Sets `unchosen` to `!fromVersion || atMost(fromVersion, SIGN_OFF_NOTICE_THROUGH) ? recordsReviewsUnchos…`.
  - If `unchosen.length`, calls `warn(signOffNotice(unchosen, isNonJs))`.
  - If `dryRun` is missing or false, calls `updateCachedLatestAfterUpgrade(assets.version, upgradedToLatest)`.
  - Sets `linked` to `[]` when `dryRun`, otherwise `linkProjectAgents(root, warn)`.
  - Sets `doctorReport` to `undefined` when `dryRun`, otherwise `await doctor(root)`.
  - Returns `{ fromVersion, toVersion: assets.version, dryRun, bumped, added, updated, removed, confli…`.
  **Always afterwards:** if `tempExtractDir`, calls `fs.rmSync(tempExtractDir, { recursive: true, force: true })`.

*Source: [upgrade.ts:1448–1668](../../../../packages/vibestack/src/upgrade.ts#L1448-L1668)*

### `linkAgents(root, warn)`

`vibestack link`: the agents' links, after repairing a workspace root that a release before 0.3.3 made or last upgraded, which is where such a release's upgrade leaves it when it installs this one and pnpm runs the root's postinstall link. The install that follows a repair brings node_modules in step; the link it runs finds nothing left to repair.

*Takes `root` (`string`) and `warn` (`(message: string) => void`); returns `string[]`.*

- Calls `resolvePackageAssets()` (as `assets`).
- Calls `readManifest(root)` (as `manifest`).
- Sets `repaired` to `detectNonJsTarget(root) === undefined && hasNodeManifest(root) && manifest && atMos…`.
- **If** `repaired` is non-empty:
  - Calls `warn(`Vibestack ${assets.version} repaired ${repaired.join(", ")}; running pnpm install…`.
  - Calls `spawnSync("pnpm", ["install"], { cwd: root, stdio: "inherit", shell: process.platform =…` (as `installed`).
  - If `installed.status` is not `0`, calls `warn(`pnpm install after that repair exited ${installed.status ?? installed.error?.mess…`.
- Returns the result of `linkProjectAgents(root, warn)`.

*Source: [upgrade.ts:1675–1687](../../../../packages/vibestack/src/upgrade.ts#L1675-L1687)*

### `formatUpgradeResult(result)`

*Takes `result` (`UpgradeResult`); returns `string`.*

- Sets `lines` to `[]`.
- Sets `prefix` to `"[dry-run] "` when `result.dryRun`, otherwise `""`.
- Appends ``${prefix}vibestack upgrade ${result.fromVersion ? `${resul…` to `lines`.
- If `result.bumped.length`, appends `` bumped: ${result.bumped.join(", ")}`` to `lines`.
- If `result.added.length`, appends `` added (${result.added.length}): ${result.added.join(", ")…` to `lines`.
- If `result.updated.length`, appends `` updated (${result.updated.length}): ${result.updated.join…` to `lines`.
- If `result.removed.length`, appends `` removed (${result.removed.length}): ${result.removed.join…` to `lines`.
- If `result.pinned.length`, appends `` aligned pins: ${result.pinned.join(", ")}`` to `lines`.
- If `result.conflicts.length`, appends `` conflicts preserved (${result.conflicts.length}): ${resul…` to `lines`.
- If `result.linked.length`, appends `` linked (${result.linked.length}): ${result.linked.join(",…` to `lines`.
- If `result.bumped.length` is missing or false and `result.added.length` is missing or false and `result.updated.length` is missing or false and `result.removed.length` is missing or false and `result.pinned.length` is missing or false and `!result.confl…`, appends `" everything is already up to date"` to `lines`.
- **If** `result.doctor`:
  - Appends `""` to `lines`.
  - Appends `formatDoctorReport(result.doctor)` to `lines`.
- Returns the result of `lines.join("\n")`.

*Source: [upgrade.ts:1689–1708](../../../../packages/vibestack/src/upgrade.ts#L1689-L1708)*
