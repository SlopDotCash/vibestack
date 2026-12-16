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

Computes `MANIFEST_PATH` as `".agents/.vibestack-manifest.json"`.

*Source: [upgrade.ts:15](../../../../packages/vibestack/src/upgrade.ts#L15)*

### `GITHUB_RELEASES_BASE`

*Returns `"https://github.com/lalalune/vibestack/releases"`.*

Computes `GITHUB_RELEASES_BASE` as `"https://github.com/lalalune/vibestack/releases"`.

*Source: [upgrade.ts:16](../../../../packages/vibestack/src/upgrade.ts#L16)*

### `versionedReleaseTarballUrl(pkg, version)`

*Takes `pkg: ReleasePackage`, `version: string`; returns `string`.*

Computes `bare` as `version.startsWith("v") ? version.slice(1) : version`, then returns ``${GITHUB_RELEASES_BASE}/download/v${bare}/${pkg}-${bare}.tgz``.

*Source: [upgrade.ts:24–27](../../../../packages/vibestack/src/upgrade.ts#L24-L27)*

### `latestReleaseVersion()`

The version of Vibestack's latest release, from the tag page `releases/latest` redirects to. A project is pinned to that release's own tarball, never to the latest URL, whose first download pnpm's lockfile keeps for every later upgrade.

*Asynchronously returns `Promise<string>`.*

- Computes `latest` as ``${GITHUB_RELEASES_BASE}/latest``.
- Computes `nameIt` as ``name the release: ${vibestackCommand("upgrade <version>")}``.
- Awaits `fetch(latest, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(LATEST_…` (as `response`).
- Computes `tag` as `/\/releases\/tag\/([^/?#]+)$/.exec(response.url)?.[1]`.
- Throws `Error` if `tag` is missing or false or `!RELEASE_VERSION.test(tag)`.
- Returns `tag`.

*Source: [upgrade.ts:33–45](../../../../packages/vibestack/src/upgrade.ts#L33-L45)*

### `resolveReleaseSpec(version?)`

*Takes `version: string`; asynchronously returns `Promise<string>`.*

Computes `named` as `!version || version === "latest" ? await latestReleaseVersion() : version`, then returns `RELEASE_VERSION.test(named) ? versionedReleaseTarballUrl("vibestack", named) : named`.

*Source: [upgrade.ts:47–50](../../../../packages/vibestack/src/upgrade.ts#L47-L50)*

### `GITIGNORE_ENTRIES`

*Returns `string[]`.*

Computes `GITIGNORE_ENTRIES` as `[ "node_modules/", ...TOOL_IGNORE_DIRS.map((dir) => `${dir}/`), "test/__traces__/",…`.

*Source: [upgrade.ts:56–65](../../../../packages/vibestack/src/upgrade.ts#L56-L65)*

### `sha256(bytes)`

*Takes `bytes: Buffer | string`.*

Returns the result of `createHash("sha256").update(bytes).digest("hex")`.

*Source: [upgrade.ts:105](../../../../packages/vibestack/src/upgrade.ts#L105)*

### `readManifest(root)`

*Takes `root: string`; returns `ManagedManifest | undefined`.*

- Calls `path.join(root, MANIFEST_PATH)` (as `file`).
- Returns `undefined` if `!fs.existsSync(file)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(file, "utf8"))` (as `parsed`).
  - Returns `{ version: typeof parsed.version === "string" ? parsed.version : "0.0.0", files: { ...par…` if `parsed` and `parsed` is an object and `parsed.files` and `parsed.files` is an object.
  **On failure:** handles it with ``.
- Returns `undefined`.

*Source: [upgrade.ts:107–117](../../../../packages/vibestack/src/upgrade.ts#L107-L117)*

### `writeManifest(root, manifest)`

*Takes `root: string`, `manifest: ManagedManifest`.*

Calls `Object.fromEntries(Object.entries(manifest.files).sort(([a], [b]) => a.localeCompare(b)…` (as `sorted`), then calls `writeWhole(path.join(root, MANIFEST_PATH), JSON.stringify({ version: manifest.version, …`.

*Source: [upgrade.ts:119–122](../../../../packages/vibestack/src/upgrade.ts#L119-L122)*

### `readRootPackageDeps(root)`

*Takes `root: string`; returns `Record<string, string>`.*

- Calls `path.join(root, "package.json")` (as `pkgFile`).
- Returns `{}` if `!fs.existsSync(pkgFile)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))` (as `pkg`).
  - Returns `{ ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) }`.
  **On failure:**
    - Returns `{}`.

*Source: [upgrade.ts:124–136](../../../../packages/vibestack/src/upgrade.ts#L124-L136)*

### `projectUsesAlchemy(root)`

*Takes `root: string`; returns `boolean`.*

- Computes `dirs` as `[root, ...workspaceMemberDirs(root).map((rel) => path.join(root, rel))]`.
- Returns `true` if `dirs.some((dir) => fs.existsSync(path.join(dir, "alchemy.run.ts")))`.
- Calls `readRootPackageDeps(root)` (as `deps`).
- Returns `true` if `"alchemy" in deps` or `"@alchemy.run/cloudflare" in deps`.
- Calls `path.join(root, "pnpm-workspace.yaml")` (as `wsFile`).
- **If** `fs.existsSync(wsFile)`:
  - Tries to returns `true` if `/\balchemy\b/.test(fs.readFileSync(wsFile, "utf8"))`; if that fails, handles it with ``.
- Returns `false`.

*Source: [upgrade.ts:138–150](../../../../packages/vibestack/src/upgrade.ts#L138-L150)*

### `projectUsesVibelang(root)`

*Takes `root: string`; returns `boolean`.*

- Calls `readRootPackageDeps(root)` (as `deps`).
- Returns `true` if `"vibelang" in deps` or `"vibelang-runtime" in deps`.
- Calls `path.join(root, "pnpm-workspace.yaml")` (as `wsFile`).
- **If** `fs.existsSync(wsFile)`:
  - Tries to returns `true` if `/\bvibelang\b/.test(fs.readFileSync(wsFile, "utf8"))`; if that fails, handles it with ``.
- Returns `false`.

*Source: [upgrade.ts:152–162](../../../../packages/vibestack/src/upgrade.ts#L152-L162)*

### `projectUsesWrangler(root)`

*Takes `root: string`; returns `boolean`.*

Returns `true` if `["wrangler.toml", "wrangler.json", "wrangler.jsonc"].some((f) => fs.existsSync(path.join(root, f)))`, then returns `"wrangler" in readRootPackageDeps(root)`.

*Source: [upgrade.ts:164–167](../../../../packages/vibestack/src/upgrade.ts#L164-L167)*

### `projectHasJsTests(root)`

*Takes `root: string`; returns `boolean`.*

Returns `true` if `["test", "vitest.config.ts", "vitest.config.mts", "vitest.config.js"].some((f) => fs.existsSync(path.join(root, f)))`, calls `readRootPackageDeps(root)` (as `deps`), and returns `"vitest" in deps || "@antithesishq/bombadil" in deps`.

*Source: [upgrade.ts:169–173](../../../../packages/vibestack/src/upgrade.ts#L169-L173)*

### `makeSkillFilter(root, isNonJs, mode)`

*Takes `root: string`, `isNonJs: boolean`, `mode: VibestackMode`; returns `SkillFilter`.*

- Returns `() => true` if `isNonJs` is missing or false and `mode` is "vibelang".
- Computes `hasAlchemy` as `!isNonJs && projectUsesAlchemy(root)`.
- Computes `top` as `rel.split("/")[0]`.
- Returns `false` if `top` is "benchmark-checklist" or `top` is "LICENSE.pstack".
- Returns `hasAlchemy` if `top` is "alchemy".
- Returns `true`.

*Source: [upgrade.ts:177–186](../../../../packages/vibestack/src/upgrade.ts#L177-L186)*

### `existingSkillFiles(root)`

*Takes `root: string`; returns `Set<string>`.*

- Computes `found` as `new Set<string>()`.
- Calls `path.join(root, SKILL_ROOT)` (as `base`).
- Computes `walk` as `(rel = "") => { const dir = rel ? path.join(base, rel) : base; if (!fs.existsSync(d…`.
- Calls `walk()`.
- Returns `found`.

*Source: [upgrade.ts:188–202](../../../../packages/vibestack/src/upgrade.ts#L188-L202)*

### `buildNonJsAgentsMd(root, lang)`

*Takes `root: string`, `lang: Exclude<TargetLang, "vibelang" | "ts">`; returns `string`.*

- Computes `local` as `"vibestack" in readRootPackageDeps(root) && packageManager(root).name === "pnpm"`.
- Computes `scripts` as `local ? packageScripts(root) : {}`.
- Computes `command` as `(name: string) => !local ? `vibestack ${name}` : scripts[name] === `spec ${name}` |…`.
- Calls `command("check")` (as `check`).
- Calls `command("accept")` (as `accept`).
- Computes `targets` as `new Set([lang, ...Object.values(loadConfig(root).spec.ownerConfigs).flatMap((owner)…`.
- If `targets.size` exceeds `1`, removes `"specs-only"` from `targets`.
- Calls `[...targets].map((target) => { const tools = target === "ts" ? "TypeScript and Vitest" …` (as `stack`).
- Returns the result of `[ "# Operating procedure for agents", "", "Each application starts at `spec/index.md`: …`.

*Source: [upgrade.ts:214–292](../../../../packages/vibestack/src/upgrade.ts#L214-L292)*

### `agentsProcedureFor(root, assets, nonJsLang)`

*Takes `root: string`, `assets: PackageAssets`, `nonJsLang: TargetLang | undefined`; returns `string | undefined`.*

If `nonJsLang` is present and `NON_JS_TARGETS` already contains `nonJsLang`, returns the result of `buildNonJsAgentsMd(root, nonJsLang as Exclude<TargetLang, "vibelang" | "ts">)`, then returns `fs.existsSync(assets.agentsMd) ? fs.readFileSync(assets.agentsMd, "utf8") : undefined`.

*Source: [upgrade.ts:294–299](../../../../packages/vibestack/src/upgrade.ts#L294-L299)*

### `collectManagedAssets(assets, skillFilter?)`

*Takes `assets: PackageAssets`, `skillFilter: SkillFilter`; returns `Map<string, Buffer>`.*

- Computes `managed` as `new Map<string, Buffer>()`.
- Computes `walkSkills` as `(baseDir: string, rel = "") => { const dir = rel ? path.join(baseDir, rel) : baseDi…`.
- **For const dir of assets.skillsDirs:**
  - Calls `walkSkills(dir)`.
- If `fs.existsSync(assets.claudeSettings)`, saves `".agents/claude-settings.json"` in `managed`.
- If `fs.existsSync(assets.specMd)`, saves `"SPEC.md"` in `managed`.
- Returns `managed`.

*Source: [upgrade.ts:301–326](../../../../packages/vibestack/src/upgrade.ts#L301-L326)*

### `writeWithHardLink(file, content, alias?)`

*Takes `file: string`, `content: string | Uint8Array`, `alias: string`.*

- Computes `before` as `alias && fs.lstatSync(path.dirname(alias), { throwIfNoEntry: false })?.isDirectory(…`.
- Computes `linked` as `alias && before?.isFile() && pointsTo(alias, file)`.
- Calls `writeWhole(file, content)`.
- Returns if `linked` is missing or false or `alias` is missing or false or `before` is missing or false.
- Calls `fs.lstatSync(alias, { bigint: true, throwIfNoEntry: false })` (as `current`).
- Returns if `current?.ino` is not `before.ino` or `current.dev` is not `before.dev`.
- Calls `fs.unlinkSync(alias)`.
- Calls `fs.linkSync(file, alias)`.

*Source: [upgrade.ts:328–338](../../../../packages/vibestack/src/upgrade.ts#L328-L338)*

### `updateMarkedBlock(filePath, startMarker, endMarker, body, dryRun, prospect?, alias?)`

*Takes `filePath: string`, `startMarker: string`, `endMarker: string`, `body: string`, `dryRun: boolean`, `prospect: { text?: string }`, `alias: string`; returns `boolean`.*

- Computes `previous` as `fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : ""`.
- Computes `eol` as `previous.includes("\r\n") ? "\r\n" : "\n"`.
- Calls `body.trim().replace(/\r?\n/g, eol)` (as `normalizedBody`).
- Computes `block` as ``${startMarker}${eol}${normalizedBody}${eol}${endMarker}``.
- Computes `escapeRegex` as `(s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.
- Computes `starts` as `[...previous.matchAll(new RegExp(escapeRegex(startMarker), "g"))]`.
- Computes `ends` as `[...previous.matchAll(new RegExp(escapeRegex(endMarker), "g"))]`.
- Throws `Error` if `starts.length` is not `ends.length` or `starts.length` exceeds `1` or `starts.length` is `1` and `starts[0].index! > ends[0].index!`.
- Computes `updated` as `starts.length ? previous.slice(0, starts[0].index) + block + previous.slice(ends[0]…`.
- If `prospect`, updates `prospect.text = updated`.
- Returns `false` if `updated` is `previous`.
- If `dryRun` is missing or false, calls `writeWithHardLink(filePath, updated, alias)`.
- Returns `true`.

*Source: [upgrade.ts:340–368](../../../../packages/vibestack/src/upgrade.ts#L340-L368)*

### `throughLinks(root, file, warn)`

Where a write to `file` goes so that a link there stays: the file its links lead to; nothing, with a warning, when that is outside `root`.

*Takes `root: string`, `file: string`, `warn: (message: string) => void`; returns `string | undefined`.*

- Computes `target` as `file`.
- **For let hops = 0; hops < 40 && fs.lstatSync(tar…; hops++:**
  - Updates `target = path.resolve(path.dirname(target), fs.readlinkSync(target))`.
- Returns `file` if `target` is `file`.
- Computes `real` as `(dir: string): string => { try { return fs.realpathSync(dir); } catch { return dir …`.
- Calls `path.relative(real(root), real(path.dirname(target)))` (as `inside`).
- **If** `inside.startsWith("..")` or `path.isAbsolute(inside)`:
  - Calls `warn(`${path.relative(root, file)} links to ${target}, outside the project, so Vibestac…`.
  - Returns `undefined`.
- Returns `target`.

*Source: [upgrade.ts:376–389](../../../../packages/vibestack/src/upgrade.ts#L376-L389)*

### `headingLines(text)`

The lines a Markdown document heads its sections with, as written: its title and each `## ` heading.

*Takes `text: string`; returns `string[]`.*

Returns the result of `text.split(/\r?\n/).map((line) => line.trimEnd()).filter((line) => /^##? /.test(line))`.

*Source: [upgrade.ts:392](../../../../packages/vibestack/src/upgrade.ts#L392)*

### `updateAgentsProcedure(root, procedure, dryRun, warn, copies, prospect?)`

AGENTS.md, through any link, with Vibestack's procedure in its marked block, its text as it will be in `prospect`. A file that holds the procedure without the markers, by its title or five of its sections, is left as it is with a warning that names CLAUDE.md too where that `copies` it, so it never gets a second copy.

*Takes `root: string`, `procedure: string`, `dryRun: boolean`, `warn: (message: string) => void`, `copies: boolean`, `prospect: { text?: string }`; returns `"updated" | "unmarked" | undefined`.*

- Calls `throughLinks(root, path.join(root, "AGENTS.md"), warn)` — Where a write to `file` goes so that a link there stays: the file its links lead to; nothing, with a warning, when that is outside `root`. (as `file`).
- Returns `undefined` if `file` is missing or false.
- Computes `previous` as `fs.existsSync(file) ? fs.readFileSync(file, "utf8") : ""`.
- Computes `flat` as `(text: string) => text.trim().replace(/\r\n/g, "\n")`.
- **If** `!previous.includes(AGENTS_START)` and `!previous.includes(AGENTS_END)` and `flat(previous)` is not `flat(procedure)`:
  - Computes `have` as `new Set(headingLines(previous))`.
  - Calls `headingLines(procedure)` — The lines a Markdown document heads its sections with, as written: its title and each `## ` heading. (as `[title, ...sections]`).
  - **If** `title?.startsWith("# ")` and `have` already contains `title` or `sections.filter((line) => have.has(line)).length >= 5`:
    - Calls `warn(copies ? `AGENTS.md and CLAUDE.md, which copies it, hold Vibestack's instructions …`.
    - Returns `"unmarked"`.
- Returns `updateMarkedBlock(file, AGENTS_START, AGENTS_END, procedure, dryRun, prospect, path.join(…`.

*Source: [upgrade.ts:399–415](../../../../packages/vibestack/src/upgrade.ts#L399-L415)*

### `claudeMdCopiesAgents(root)`

Whether CLAUDE.md is a file of the project's own that copies AGENTS.md, but for Vibestack's marked block, which either may lack or hold in an older form, or but for the marker lines alone, which one of them may have gained.

*Takes `root: string`; returns `boolean`.*

- Calls `path.join(root, "CLAUDE.md")` (as `claude`).
- Calls `path.join(root, "AGENTS.md")` (as `agents`).
- Returns `false` if `!fs.lstatSync(claude, { throwIfNoEntry: false })?.isFile()` or `!fs.existsSync(agents)` or `pointsTo(claude, agents)` or `fs.realpathSync(agents)…`.
- Computes `bare` as `(file: string) => fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n").replace(/<!-…`.
- Calls `bare(claude)` (as `text`).
- Returns `(text !== "" && text === bare(agents)) || (withoutMarkers(fs.readFileSync(claude, "utf8")…`.

*Source: [upgrade.ts:421–428](../../../../packages/vibestack/src/upgrade.ts#L421-L428)*

### `refreshClaudeMdCopy(root, copies, dryRun, agentsText?)`

CLAUDE.md, which copied AGENTS.md before Vibestack's block in it changed, made the copy again of AGENTS.md as it is or, given, as it will be; whether it changed, or would under `dryRun`.

*Takes `root: string`, `copies: boolean`, `dryRun: boolean`, `agentsText: string`; returns `boolean`.*

- Returns `false` if `copies` is missing or false.
- Calls `path.join(root, "CLAUDE.md")` (as `claude`).
- Computes `text` as `agentsText === undefined ? fs.readFileSync(path.join(root, "AGENTS.md")) : Buffer.f…`.
- Returns `false` if `text.equals(fs.readFileSync(claude))`.
- If `dryRun` is missing or false, calls `writeWhole(claude, text)`.
- Returns `true`.

*Source: [upgrade.ts:431–438](../../../../packages/vibestack/src/upgrade.ts#L431-L438)*

### `claudeMdGenerated(root)`

Whether CLAUDE.md is what `link` makes, or nothing yet: the link to AGENTS.md, or a file that holds only its import.

*Takes `root: string`; returns `boolean`.*

- Calls `path.join(root, "CLAUDE.md")` (as `file`).
- Calls `fs.lstatSync(file, { throwIfNoEntry: false })` (as `entry`).
- Returns `true` if `entry` is missing or false.
- Returns `true` if `pointsTo(file, path.join(root, "AGENTS.md"))`.
- Computes `text` as `entry.isFile() ? fs.readFileSync(file, "utf8").trim() : undefined`.
- Returns `text === "" || text === "@AGENTS.md"`.

*Source: [upgrade.ts:441–448](../../../../packages/vibestack/src/upgrade.ts#L441-L448)*

### `gitignoreEntriesFor(root, explicitLang?, explicitMode?)`

*Takes `root: string`, `explicitLang: TargetLang`, `explicitMode: VibestackMode`; returns `string[]`.*

- Computes `langs` as `new Set<TargetLang>()`.
- If `explicitLang`, calls `langs.add(explicitLang)`.
- **If** `fs.existsSync(path.join(root, "vibestack.json"))`:
  - **Tries the following:**
    - Calls `loadConfig(root)` (as `cfg`).
    - Calls `langs.add(cfg.defaults.lang)`.
    - **For const owner of Object.values(cfg.spec.ownerConfigs):**
      - **For const t of owner.targets:**
        - Calls `langs.add(t)`.
    **On failure:** handles it with ``.
- Calls `fs.existsSync(path.join(root, "Anchor.toml"))` (as `hasAnchor`).
- If `hasAnchor`, calls `langs.add("solana")`.
- If `fs.existsSync(path.join(root, "Cargo.toml"))` and `hasAnchor` is missing or false, calls `langs.add("rust")`.
- If `fs.existsSync(path.join(root, "pyproject.toml"))`, calls `langs.add("python")`.
- If `fs.existsSync(path.join(root, "foundry.toml"))`, calls `langs.add("solidity")`.
- If `fs.existsSync(path.join(root, "Package.swift"))`, calls `langs.add("swift")`.
- If `fs.existsSync(path.join(root, "build.gradle.kts"))` or `fs.existsSync(path.join(root, "build.gradle"))`, calls `langs.add("kotlin")`.
- Computes `isExplicitNonJs` as `explicitLang !== undefined && NON_JS_TARGETS.has(explicitLang)`.
- Computes `isNonJsOnly` as `isExplicitNonJs || (langs.size > 0 && [...langs].every((lang) => NON_JS_TARGETS.has…`.
- Computes `isSpecsOnly` as `explicitLang === "specs-only" || (langs.has("specs-only") && !langs.has("vibelang")…`.
- Computes `isVibelangMode` as `explicitMode === undefined ? explicitLang === "vibelang" || (explicitLang === undef…`.
- Computes `includeJs` as `langs.has("vibelang") || langs.has("ts") || (hasNodeManifest(root) && !isNonJsOnly)…`.
- Computes `entries` as `[]`.
- Computes `seen` as `new Set<string>()`.
- Computes `add` as `(list: readonly string[]) => { for (const item of list) { if (!seen.has(item)) { se…`.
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
- **For const lang of ["rust", "python", "solidity", "solana", "swift",…:**
  - If `langs` already contains `lang`, calls `add(TARGET_GITIGNORE_ENTRIES[lang])`.
- Calls `add(UNIVERSAL_GITIGNORE_ENTRIES)`.
- Returns `entries`.

*Source: [upgrade.ts:477–536](../../../../packages/vibestack/src/upgrade.ts#L477-L536)*

### `updateGitignore(root, dryRun, warn, explicitLang?, explicitMode?)`

*Takes `root: string`, `dryRun: boolean`, `warn: (message: string) => void`, `explicitLang: TargetLang`, `explicitMode: VibestackMode`; returns `boolean`.*

- Calls `throughLinks(root, path.join(root, ".gitignore"), warn)` — Where a write to `file` goes so that a link there stays: the file its links lead to; nothing, with a warning, when that is outside `root`. (as `file`).
- Returns `false` if `file` is missing or false.
- Computes `previous` as `fs.existsSync(file) ? fs.readFileSync(file, "utf8") : ""`.
- Calls `previous.indexOf(IGNORE_START)` (as `start`).
- Calls `previous.indexOf(IGNORE_END, start)` (as `end`).
- Computes `outside` as `new Set((start >= 0 && end > start ? previous.slice(0, start) + previous.slice(end …`.
- Calls `gitignoreEntriesFor(root, explicitLang, explicitMode).filter((entry) => (entry !== "/CL…` (as `wanted`).
- Calls `wanted.filter((entry) => !entry.startsWith("!") && !outside.has(entry))` (as `missing`).
- Calls `wanted.filter((entry) => entry.startsWith("!") ? missing.length > 0 || !outside.has(ent…` (as `body`).
- Returns `false` if `start` is below `0` and `body.length` is missing or false.
- **If** `start` is at least `0` and `end` exceeds `start` and `body.length` is missing or false:
  - Computes `eol` as `previous.includes("\r\n") ? "\r\n" : "\n"`.
  - Calls ``${previous.slice(0, start).trimEnd()}${eol}${eol}${previous.slice(end + IGNORE_END.len…` (as `rest`).
  - Computes `updated` as `rest ? `${rest}${eol}` : ""`.
  - If `dryRun` is missing or false, calls `writeWhole(file, updated)`.
  - Returns `true`.
- Returns the result of `updateMarkedBlock(file, IGNORE_START, IGNORE_END, body.join("\n"), dryRun)`.

*Source: [upgrade.ts:538–557](../../../../packages/vibestack/src/upgrade.ts#L538-L557)*

### `toolchainPins(assets)`

*Takes `assets: PackageAssets`; returns `Record<string, string>`.*

Computes `pkg` as `assets.packageJson`, then returns `{ ...(pkg.dependencies ?? {}), ...(pkg.peerDependencies ?? {}), ...(pkg.devDependencies ?…`.

*Source: [upgrade.ts:559–566](../../../../packages/vibestack/src/upgrade.ts#L559-L566)*

### `detectNonJsTarget(root)`

*Takes `root: string`; returns `TargetLang | undefined`.*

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

*Takes `root: string`; returns `boolean`.*

Returns `fs.existsSync(path.join(root, "package.json")) || fs.existsSync(path.join(root, "pnpm-wor…`.

*Source: [upgrade.ts:590–592](../../../../packages/vibestack/src/upgrade.ts#L590-L592)*

### `detectMode(root)`

*Takes `root: string`; returns `VibestackMode`.*

- Returns `loadConfig(root).mode` if `fs.existsSync(path.join(root, "vibestack.json"))`.
- Calls `path.join(root, "package.json")` (as `pkgFile`).
- Computes `pkg` as `fs.existsSync(pkgFile) ? JSON.parse(fs.readFileSync(pkgFile, "utf8")) as Record<str…`.
- Returns `loadConfig(root).mode` if `pkg.vibestack?.mode`.
- Computes `allDeps` as `{ ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) }`.
- Returns `"vibelang"` if `"vibelang" in allDeps` or `"vibelang-runtime" in allDeps`.
- Calls `path.join(root, "pnpm-workspace.yaml")` (as `wsFile`).
- Returns `"vibelang"` if `fs.existsSync(wsFile)` and `/\bvibelang\b/.test(fs.readFileSync(wsFile, "utf8"))`.
- Computes `hasExistingCode` as `fs.existsSync(path.join(root, "tsconfig.json")) || fs.existsSync(path.join(root, "s…`.
- Returns `hasExistingCode ? "typescript" : "vibelang"`.

*Source: [upgrade.ts:594–605](../../../../packages/vibestack/src/upgrade.ts#L594-L605)*

### `updatePostinstall(scripts)`

*Takes `scripts: Record<string, string>`; returns `{ changed: boolean; value: string; }`.*

- Returns `{ changed: false, value: scripts.postinstall ?? "" }` if `scripts["pnpm:devPreinstall"]?.includes("skill-links")`.
- Computes `current` as `scripts.postinstall ?? ""`.
- Returns `{ changed: false, value: current }` if `current` is "vibestack link" or `/(?:^| && )vibestack link(?:$| && )/.test(current)`.
- Returns `{ changed: true, value: current.replace(/^spec init/, "vibestack link") }` if `/^spec init(?:$| && )/.test(current)`.
- Returns `{ changed: true, value: current ? `${current} && vibestack link` : "vibestack link" }`.

*Source: [upgrade.ts:607–619](../../../../packages/vibestack/src/upgrade.ts#L607-L619)*

### `addMissingScripts(json, mode, isWorkspace)`

*Takes `json: Record<string, any>`, `mode: VibestackMode`, `isWorkspace: boolean`; returns `string[]`.*

- Computes `scripts` as `{ ...(json.scripts ?? {}) }`.
- Computes `added` as `[]`.
- Computes `coreScripts` as `[ ["check", "spec check"], ["gen", "spec gen"], ["accept", "spec accept"], ["new", …`.
- **For const [name, cmd] of coreScripts:**
  - Computes `existing` as `scripts[name]`.
  - **If** `existing` is missing or false:
    - Updates `scripts[name] = cmd`.
    - Calls `added.push(name)`.
  - **Otherwise:**
    - **If** `!new RegExp(String.raw`(?:^|[\s;&|(/])(?:spec|vibestack)(?:\.(?:[cm]?[jt]s|cmd|exe))?\s+${name}(?:$|[\s;&|)])`).test(existing)` and `!scripts[…`:
      - Updates `scripts[`spec:${name}`] = cmd`.
      - Calls `added.push(`spec:${name}`)`.
- **If** `mode` is "vibelang":
  - Computes `modeScripts` as `isWorkspace ? ([["dev", "spec studio"], ["test", "vitest run"]] as const) : ([["dev…`.
  - **For const [name, cmd] of modeScripts:**
    - **If** `!scripts[name]` or `name` is "test" and `/no test specified/.test(scripts[name])`:
      - Updates `scripts[name] = cmd`.
      - Calls `added.push(name)`.
- Calls `updatePostinstall(scripts)` (as `post`).
- **If** `post.changed`:
  - Updates `scripts.postinstall = post.value`.
  - Calls `added.push("postinstall")`.
- If `added.length`, updates `json.scripts = scripts`.
- Returns `added`.

*Source: [upgrade.ts:621–659](../../../../packages/vibestack/src/upgrade.ts#L621-L659)*

### `initProject(root, options)`

*Takes `root: string`, `options: InitOptions`; returns `string[]`.*

- Computes `warn` as `options.warn ?? ((message: string) => console.warn(`note: ${message}`))`.
- Calls `resolvePackageAssets()` (as `assets`).
- Computes `explicitLang` as `options.lang`.
- Computes `nonJsLang` as `explicitLang !== undefined ? (NON_JS_TARGETS.has(explicitLang) ? explicitLang : und…`.
- Computes `isNonJs` as `nonJsLang !== undefined`.
- Computes `mode` as `options.mode ?? (explicitLang === "specs-only" ? "specs-only" : explicitLang === "t…`.
- Computes `done` as `[]`.
- Calls `fs.existsSync(path.join(root, "pnpm-workspace.yaml"))` (as `isWorkspace`).
- Calls `path.join(root, "vibestack.json")` (as `configPath`).
- Calls `fs.existsSync(configPath)` (as `hasConfigFile`).
- Computes `shouldWriteConfig` as `isNonJs || explicitLang !== undefined || mode !== "vibelang" || (options.exclude &&…`.
- **If** `shouldWriteConfig`:
  - Computes `existingRaw` as `hasConfigFile ? fs.readFileSync(configPath, "utf8") : undefined`.
  - Computes `existing` as `existingRaw ? JSON.parse(existingRaw) : {}`.
  - Computes `excludeBlock` as `options.exclude?.length ? { spec: { ...(existing.spec ?? {}), exclude: [...new Set(…`.
  - Computes `nextConfig` as `undefined`.
  - **If** `isNonJs`:
    - Computes `writeMode` as `options.mode ? { mode: options.mode } : (nonJsLang === "specs-only" && (!hasConfigF…`.
    - Computes `writeDefaults` as `nonJsLang !== "specs-only" && (!hasConfigFile || explicitLang !== undefined) ? { de…`.
    - Updates `nextConfig = { ...existing, ...writeMode, ...writeDefaults, ...excludeBl…`.
  - **Otherwise:**
    - **If** `explicitLang` is "ts" or `explicitLang` is "vibelang":
      - Updates `nextConfig = { ...existing, mode, defaults: { ...(existing.defaults ?? {…`.
    - **Otherwise:**
      - Updates `nextConfig = { ...existing, mode, ...excludeBlock }`.
  - Computes `nextRaw` as ``${JSON.stringify(nextConfig, null, 2)}\n``.
  - **If** `hasConfigFile` is missing or false or `existingRaw` is not `nextRaw`:
    - Calls `writeWhole(configPath, nextRaw)`.
    - Calls `done.push("vibestack.json")`.
- Calls `agentsProcedureFor(root, assets, nonJsLang)` (as `procedure`).
- Calls `claudeMdCopiesAgents(root)` — Whether CLAUDE.md is a file of the project's own that copies AGENTS.md, but for Vibestack's marked block, which either may lack or hold in an older form, or but for the marker lines alone, which one of them may have gained. (as `claudeCopies`).
- If `procedure` is present and `updateAgentsProcedure(root, procedure, false, warn, claudeCopies)` is "updated", calls `done.push("AGENTS.md (Vibestack instructions)")`.
- If `refreshClaudeMdCopy(root, claudeCopies)`, calls `done.push("CLAUDE.md (copy of AGENTS.md)")`.
- Calls `makeSkillFilter(root, isNonJs, mode)` (as `skillFilter`).
- Calls `existingSkillFiles(root)` (as `preExistingSkills`).
- Calls `setupProjectAgents(root, warn)` (as `rawAgentAdded`).
- Computes `agentAdded` as `[]`.
- Computes `skillPrefix` as ``${SKILL_ROOT}/``.
- **For const item of rawAgentAdded:**
  - **If** `item.startsWith(skillPrefix)`:
    - Calls `item.slice(skillPrefix.length)` (as `rel`).
    - **If** `!skillFilter(rel)` and `preExistingSkills` does not contain `item`:
      - Calls `path.join(root, item)` (as `target`).
      - Calls `fs.rmSync(target, { force: true })`.
      - Calls `pruneEmptyDirs(root, path.dirname(target))`.
      - Reads `continue;`.
  - Calls `agentAdded.push(item)`.
- If `agentAdded.length`, calls `done.push(...agentAdded)`.
- If `updateGitignore(root, false, warn, explicitLang, options.mode)`, calls `done.push(".gitignore")`.
- Calls `collectManagedAssets(assets, skillFilter)` (as `managed`).
- Calls `path.join(root, "SPEC.md")` (as `specTarget`).
- **If** `!fs.lstatSync(specTarget, { throwIfNoEntry: false })` and `managed` already contains `"SPEC.md"`:
  - Calls `writeWhole(specTarget, managed.get("SPEC.md")!)`.
  - Calls `done.push("SPEC.md")`.
- **If** `fs.lstatSync(path.join(root, ".agents"), { throwIfNoEntry: false })?.isDirectory()`:
  - Calls `readManifest(root)` (as `prevManifest`).
  - Computes `manifestFiles` as `{ ...(prevManifest?.files ?? {}) }`.
  - **For const [rel, content] of managed:**
    - If `manifestFiles[rel]`, reads `continue;`.
    - Calls `path.join(root, rel)` (as `target`).
    - If `fs.existsSync(target)` and `fs.lstatSync(target).isFile()` and `fs.readFileSync(target).equals(content)`, updates `manifestFiles[rel] = sha256(content)`.
  - Computes `nextManifest` as `{ version: assets.version, files: manifestFiles }`.
  - Computes `nextSorted` as `JSON.stringify({ version: nextManifest.version, files: Object.fromEntries(Object.en…`.
  - Calls `path.join(root, MANIFEST_PATH)` (as `manifestFile`).
  - Computes `prevRaw` as `fs.existsSync(manifestFile) ? fs.readFileSync(manifestFile, "utf8") : undefined`.
  - **If** `prevRaw` is not `nextSorted`:
    - Calls `writeManifest(root, nextManifest)`.
    - If `prevManifest` is missing or false, calls `done.push(MANIFEST_PATH)`.
- Computes `addIfMissing` as `(file: string, content: () => string) => { const target = path.join(root, file); if…`.
- **If** `isNonJs` is missing or false and `mode` is "vibelang":
  - Calls `addIfMissing("tsconfig.json", () => JSON.stringify({ compilerOptions: { target: "es2023…`.
  - Calls `addIfMissing("vitest.config.ts", () => VITEST_CONFIG)`.
- Computes `specDir` as `loadConfig(root).spec.dir`.
- If `!fs.existsSync(path.join(root, specDir))`, calls `addIfMissing(`${specDir}/index.md`, () => "")`.
- **If** `nonJsLang` is "python":
  - Computes `pkgSlug` as `path.basename(path.resolve(root)).toLowerCase().replace(/[^a-z0-9_-]+/g, "-").repla…`.
  - Calls `pkgSlug.replace(/[-_]+/g, "_")` (as `moduleName`).
  - Computes `moduleDir` as `fs.existsSync(path.join(root, moduleName)) ? moduleName : `src/${moduleName}``.
  - Calls `addIfMissing("pyproject.toml", () => [ "[build-system]", 'requires = ["hatchling"]', 'b…`.
  - Calls `addIfMissing("pyrightconfig.json", () => `${JSON.stringify({ typeCheckingMode: "strict"…`.
- **Otherwise:**
  - **If** `nonJsLang` is "rust":
    - Computes `crateSlug` as `path.basename(path.resolve(root)).toLowerCase().replace(/[^a-z0-9_-]+/g, "-").repla…`.
    - Calls `addIfMissing("Cargo.toml", () => [ "[package]", `name = ${JSON.stringify(crateSlug)}`, …`.
    - Calls `addIfMissing("rust-toolchain.toml", () => [ "[toolchain]", 'channel = "stable"', 'compo…`.
- Returns `done` if `isNonJs`.
- Calls `path.join(root, "package.json")` (as `pkgFile`).
- Computes `json` as `fs.existsSync(pkgFile) ? JSON.parse(fs.readFileSync(pkgFile, "utf8")) : {}`.
- Calls `addMissingScripts(json, mode, isWorkspace)` (as `addedScripts`).
- Computes `manifestChanged` as `addedScripts.length > 0`.
- If `addedScripts.length`, calls `done.push(`package.json scripts: ${addedScripts.join(", ")}`)`.
- **If** `mode` is "vibelang" and `isWorkspace` is missing or false:
  - Calls `toolchainPins(assets)` (as `pins`).
  - Computes `has` as `{ ...(json.dependencies ?? {}), ...(json.devDependencies ?? {}) }`.
  - Calls `Object.fromEntries(VIBELANG_DEPS.filter((n) => !(n in has) && pins[n]).map((n) => [n, p…` (as `missingDeps`).
  - Calls `Object.fromEntries(VIBELANG_DEV_DEPS.filter((n) => !(n in has) && pins[n]).map((n) => […` (as `missingDev`).
  - Computes `needed` as `[...Object.keys(missingDeps), ...Object.keys(missingDev)]`.
  - **If** `needed.length`:
    - Updates `json.dependencies = { ...(json.dependencies ?? {}), ...missingDeps }`.
    - Updates `json.devDependencies = { ...(json.devDependencies ?? {}), ...missingDev }`.
    - If `pins["@effect/platform-node"]`, updates `json.pnpm = { ...(json.pnpm ?? {}), overrides: { "@effect/platform-node…`.
    - Updates `manifestChanged = true`.
    - Calls `done.push(`package.json VibeLang toolchain: ${needed.join(", ")} (run pnpm install)`)`.
- **If** `json.packageManager` is missing:
  - Updates `json.packageManager = "pnpm@10.24.0"`.
  - Updates `manifestChanged = true`.
  - Calls `done.push("package.json packageManager: pnpm@10.24.0")`.
- **If** `json.engines?.node` is `undefined`:
  - Updates `json.engines = { ...(json.engines ?? {}), node: `>=${MIN_NODE}` }`.
  - Updates `manifestChanged = true`.
  - Calls `done.push(`package.json engines.node: >=${MIN_NODE}`)`.
- **If** `json.type` is missing:
  - Updates `json.type = "module"`.
  - Updates `manifestChanged = true`.
  - Calls `done.push('package.json "type": "module"')`.
- **Otherwise:**
  - If `json.type` is not "module", calls `warn(`package.json: "type" is ${JSON.stringify(json.type)}; ES imports in src/ and test…`.
- If `manifestChanged`, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.
- Returns `done`.

*Source: [upgrade.ts:661–884](../../../../packages/vibestack/src/upgrade.ts#L661-L884)*

### `resolveLocalPackage(root, fromPath)`

*Takes `root: string`, `fromPath: string`; returns `{ spec: string; dir?: string; }`.*

- Calls `path.resolve(root, fromPath)` (as `resolved`).
- Throws `Error` (``--from path does not exist: ${resolved}``) if `!fs.existsSync(resolved)`.
- Returns `{ spec: `file:${path.relative(root, resolved).split(path.sep).join("/") || resolved}` }` if `fs.statSync(resolved).isFile()`.
- Calls `path.join(resolved, "packages", "vibestack")` (as `nestedPkg`).
- Computes `pkgDir` as `fs.existsSync(path.join(nestedPkg, "package.json")) ? nestedPkg : resolved`.
- Throws `Error` if `!fs.existsSync(path.join(pkgDir, "package.json"))`.
- Calls `path.relative(root, pkgDir).split(path.sep).join("/")` (as `rel`).
- Returns `{ spec: `file:${rel.startsWith(".") ? rel : `./${rel}`}`, dir: pkgDir }`.

*Source: [upgrade.ts:886–897](../../../../packages/vibestack/src/upgrade.ts#L886-L897)*

### `isCatalogAllowedVersion(spec)`

*Takes `spec: string`; returns `boolean`.*

Returns `!/^(?:file:|link:|workspace:|https?:|git\+|git:|github:)/i.test(spec)`.

*Source: [upgrade.ts:899–901](../../../../packages/vibestack/src/upgrade.ts#L899-L901)*

### `formatYamlScalar(value)`

*Takes `value: string`; returns `string`.*

Returns `/[:\s#"'{}[\],&*?|>!%@`]/.test(value) ? JSON.stringify(value) : value`.

*Source: [upgrade.ts:903–905](../../../../packages/vibestack/src/upgrade.ts#L903-L905)*

### `yamlBlockKey(line)`

The key a top-level line of pnpm-workspace.yaml opens a block of indented lines with, a comment after it allowed; none for a key written with its value.

*Takes `line: string`; returns `string | undefined`.*

Returns `/^([A-Za-z0-9_-]+):\s*(?:#.*)?$/.exec(line)?.[1]`.

*Source: [upgrade.ts:908](../../../../packages/vibestack/src/upgrade.ts#L908)*

### `indentOf(line)`

*Takes `line: string`; returns `number`.*

Returns `line.length - line.trimStart().length`.

*Source: [upgrade.ts:913](../../../../packages/vibestack/src/upgrade.ts#L913)*

### `yamlBlock(lines, section)`

The block of pnpm-workspace.yaml that holds `section`: a top-level block, and for `catalog` the default catalog, written as `catalog:` or under `catalogs:` as `default:`.

*Takes `lines: string[]`, `section: "catalog" | "overrides"`; returns `YamlBlock | undefined`.*

- Computes `top` as `(key: string) => { const header = lines.findIndex((line) => yamlBlockKey(line) === …`.
- Calls `top(section)` (as `block`).
- Computes `named` as `!block && section === "catalog" ? top("catalogs") : undefined`.
- Returns `block` if `named` is missing or false.
- **For let header = named.header + 1; header < named.end; header++:**
  - Calls `/^(\s+)["']?default["']?:\s*(?:#.*)?$/.exec(lines[header]!)` (as `head`).
  - If `head` is missing or false, reads `continue;`.
  - Computes `end` as `header + 1`.
  - **For end < named.end && (!lines[end]!.trim() || lines[end]!.trim…:**
    - Increments `end`.
  - Returns `{ header, end, parent: named.header }`.
- Returns `undefined`.

*Source: [upgrade.ts:916–935](../../../../packages/vibestack/src/upgrade.ts#L916-L935)*

### `flowEntries(map)`

The entries of a YAML flow mapping on one line, as `{a: ^1, "b": 2}`, each key and value as written; none when it is not one, or nests another.

*Takes `map: string`; returns `[string, string][] | undefined`.*

- Computes `inner` as `/^\{(.*)\}$/.exec(map.trim())?.[1]`.
- Returns `undefined` if `inner` is missing or `/[{}[\]]/.test(inner.replace(/"[^"]*"|'[^']*'/g, ""))`.
- Calls `(inner.match(/(?:"[^"]*"|'[^']*'|[^,])+/g) ?? []).map((item) => item.trim()).filter(Boo…` (as `items`).
- Calls `items.map((item) => /^("[^"]*"|'[^']*'|[^"'\s:][^:]*?)\s*:\s+(\S.*)$/.exec(item))` (as `entries`).
- Returns `entries.every(Boolean) ? entries.map((entry) => [entry![1]!, entry![2]!.trim()]) : undefi…`.

*Source: [upgrade.ts:938–944](../../../../packages/vibestack/src/upgrade.ts#L938-L944)*

### `blockStyleCatalog(content)`

pnpm-workspace.yaml with its default catalog, when written as a flow mapping on one line (`catalog: {}`, or `default: {vibestack: ^0.3.0}` under `catalogs:`), rewritten as a block of indented lines that the pins are edited in; none when it is written in another way that cannot be edited, as a flow mapping across lines.

*Takes `content: string`; returns `string | undefined`.*

- Computes `eol` as `content.includes("\r\n") ? "\r\n" : "\n"`.
- Calls `content.split(/\r?\n/)` (as `lines`).
- Computes `expand` as `(at: number, indent: string, key: string, map: string) => { const entries = flowEnt…`.
- Computes `flow` as `(line: string, key: string) => new RegExp(`^(\\s*)(["']?${key}["']?):[ \\t]+([^#\\s…`.
- Calls `lines.findIndex((line) => flow(line, "catalog") !== null && !/^\s/.test(line))` (as `top`).
- **If** `top` is at least `0`:
  - Calls `flow(lines[top]!, "catalog")` (as `[, indent, key, map]`).
  - Returns `expand(top, indent!, key!, map!) ? lines.join(eol) : undefined`.
- Calls `lines.findIndex((line) => /^catalogs:/.test(line))` (as `named`).
- Returns `content` if `named` is below `0`.
- Calls `flow(lines[named]!, "catalogs")` (as `inline`).
- Returns `/(?:^|[{,\s])["']?default["']?\s*:/.test(inline[3]!) ? undefined : content` if `inline`.
- Calls `lines.slice(named + 1).findIndex((line) => /^[^\s#]/.test(line))` (as `body`).
- Calls `lines.slice(named + 1, body < 0 ? undefined : named + 1 + body).filter((line) => line.t…` (as `children`).
- Computes `depth` as `children.length ? indentOf(children[0]!) : 0`.
- Calls `lines.findIndex((line, i) => i > named && (body < 0 || i <= named + body) && indentOf(l…` (as `at`).
- Returns `content` if `at` is below `0`.
- Calls `flow(lines[at]!, "default")` (as `[, indent, key, map]`).
- Returns `expand(at, indent!, key!, map!) ? lines.join(eol) : undefined`.

*Source: [upgrade.ts:951–974](../../../../packages/vibestack/src/upgrade.ts#L951-L974)*

### `catalogName(content)`

How a change to pnpm-workspace.yaml's default catalog is named: after the way the file writes it.

*Takes `content: string`; returns `"catalog" | "catalogs.default"`.*

Returns `yamlBlock(content.split(/\r?\n/), "catalog")?.parent === undefined ? "catalog" : "catalog…`.

*Source: [upgrade.ts:977](../../../../packages/vibestack/src/upgrade.ts#L977)*

### `replaceYamlPin(content, section, pkg, nextValue)`

*Takes `content: string`, `section: "catalog" | "overrides"`, `pkg: string`, `nextValue: string | undefined`; returns `{ text: string; changed: boolean; found: boolean; }`.*

- Computes `eol` as `content.includes("\r\n") ? "\r\n" : "\n"`.
- Calls `content.split(/\r?\n/)` (as `lines`).
- Calls `pkg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")` (as `escaped`).
- Computes `keyPattern` as `new RegExp(`^(\\s+)(["']?${escaped}["']?):\\s*(.+?)\\s*$`)`.
- Calls `yamlBlock(lines, section)` — The block of pnpm-workspace.yaml that holds `section`: a top-level block, and for `catalog` the default catalog, written as `catalog:` or under `catalogs:` as `default:`. (as `block`).
- Computes `at` as `block ? lines.findIndex((line, i) => i > block.header && i < block.end && keyPatter…`.
- Returns `{ text: content, changed: false, found: false }` if `block` is missing or false or `at` is below `0`.
- Calls `keyPattern.exec(lines[at]!)` (as `match`).
- **If** `nextValue` is present:
  - Returns `{ text: content, changed: false, found: true }` if `match[3]!.replace(/\s+#.*$/, "").replace(/^["']|["']$/g, "") === nextValue`.
  - Updates `lines[at] = `${match[1]}${match[2]}: ${formatYamlScalar(nextValue)}``.
  - Returns `{ text: lines.join(eol), changed: true, found: true }`.
- Calls `lines.splice(at, 1)`.
- Computes `hasEntry` as `(header: number) => { for (let j = header + 1; j < lines.length && !/^[^\s#]/.test(…`.
- Computes `removeTop` as `(header: number) => { lines.splice(header, 1); if (header > 0 && lines[header - 1]?…`.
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

*Takes `content: string`, `section: "catalog" | "overrides"`, `pkg: string`, `value: string`; returns `string | undefined`.*

- Returns `content` if `replaceYamlPin(content, section, pkg, undefined).found`.
- Computes `eol` as `content.includes("\r\n") ? "\r\n" : "\n"`.
- Calls `content.split(/\r?\n/)` (as `lines`).
- Calls `yamlBlock(lines, section)` — The block of pnpm-workspace.yaml that holds `section`: a top-level block, and for `catalog` the default catalog, written as `catalog:` or under `catalogs:` as `default:`. (as `block`).
- Computes `entry` as `(indent: string) => `${indent}${formatYamlScalar(pkg)}: ${formatYamlScalar(value)}``.
- Returns `undefined` if `block` is missing or false and `lines.some((line) => line.startsWith(`${section}:`))`.
- Returns ``${content.trimEnd()}${eol}${eol}${section}:${eol}${entry(" ")}${eol}`` if `block` is missing or false.
- Computes `end` as `block.end`.
- **For end > block.header + 1 && !lines[end - 1]!.trim():**
  - Decrements `end`.
- Calls `lines.slice(block.header + 1, end).find((line) => /^\s+[^#\s]/.test(line))` (as `first`).
- Calls `lines.splice(end, 0, entry(first ? /^\s+/.exec(first)![0] : " ".repeat(indentOf(lines[b…`.
- Returns the result of `lines.join(eol)`.

*Source: [upgrade.ts:1019–1032](../../../../packages/vibestack/src/upgrade.ts#L1019-L1032)*

### `templateOverrides(assets)`

The overrides of the starter template's pnpm-workspace.yaml, the one list of them.

*Takes `assets: PackageAssets`; returns `(readonly [string, string])[]`.*

Throws `Error` if `!fs.existsSync(assets.templateWorkspace)`, computes `block` as `takeYamlBlock(fs.readFileSync(assets.templateWorkspace, "utf8").split(/\r?\n/), "ov…`, and returns the result of `block.flatMap((line) => { const pin = /^\s+["']?([^"':\s]+)["']?:\s*["']?([^"'\s#]+)/.e…`.

*Source: [upgrade.ts:1035–1042](../../../../packages/vibestack/src/upgrade.ts#L1035-L1042)*

### `memberDirectories(root)`

Each workspace package directory as a path from the root, honoring pnpm-workspace.yaml / package.json workspaces.

*Takes `root: string`; returns `string[]`.*

Returns the result of `workspaceMemberDirs(root)`.

*Source: [upgrade.ts:1045–1047](../../../../packages/vibestack/src/upgrade.ts#L1045-L1047)*

### `memberSpec(root, member, spec)`

`spec` as the package.json in `member` names it: a relative `file:` or `link:` path is read from the directory of the manifest that holds it.

*Takes `root: string`, `member: string`, `spec: string`; returns `string`.*

Calls `/^(file|link):(.+)$/.exec(spec)` (as `local`), returns `spec` if `local` is missing or false or `path.isAbsolute(local[2]!)`, calls `path.relative(path.join(root, member), path.resolve(root, local[2]!)).split(path.sep).j…` (as `rel`), and returns ``${local[1]}:${rel === "" ? "." : rel.startsWith(".") ? rel : `./${rel}`}``.

*Source: [upgrade.ts:1050–1055](../../../../packages/vibestack/src/upgrade.ts#L1050-L1055)*

### `rewriteMemberVibestackSpecs(root, targetSpec, dryRun, bumped)`

*Takes `root: string`, `targetSpec: string`, `dryRun: boolean`, `bumped: string[]`.*

- **For const member of memberDirectories(root):**
  - Calls `path.join(root, member, "package.json")` (as `pkgFile`).
  - Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))` (as `json`).
  - Calls `memberSpec(root, member, targetSpec)` — `spec` as the package.json in `member` names it: a relative `file:` or `link:` path is read from the directory of the manifest that holds it. (as `spec`).
  - Computes `changed` as `false`.
  - **For const field of ["devDependencies", "dependencies"] as const:**
    - **If** `json[field]` and `"vibestack" in json[field]` and `json[field].vibestack` is not `spec`:
      - Updates `json[field].vibestack = spec`.
      - Updates `changed = true`.
      - Calls `bumped.push(`${member}/package.json ${field}.vibestack -> ${spec}`)`.
  - If `changed` and `dryRun` is missing or false, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.

*Source: [upgrade.ts:1057–1072](../../../../packages/vibestack/src/upgrade.ts#L1057-L1072)*

### `fromDefaultCatalog(spec)`

Whether a version is the default catalog's: `catalog:`, or `catalog:default`, its name.

*Returns `boolean`.*

Returns `spec === "catalog:" || spec === "catalog:default"`.

*Source: [upgrade.ts:1075](../../../../packages/vibestack/src/upgrade.ts#L1075)*

### `referencesCatalog(root)`

Whether the root or a workspace package takes vibestack from the default catalog.

*Takes `root: string`; returns `boolean`.*

Returns the result of `[".", ...memberDirectories(root)].some((dir) => { try { const json = JSON.parse(fs.read…`.

*Source: [upgrade.ts:1078–1087](../../../../packages/vibestack/src/upgrade.ts#L1078-L1087)*

### `bumpVibestackSpec(root, targetSpec, dryRun, addIfMissing, warn)`

*Takes `root: string`, `targetSpec: string`, `dryRun: boolean`, `addIfMissing: boolean`, `warn: (message: string) => void`; returns `string[]`.*

- Computes `bumped` as `[]`.
- Calls `isCatalogAllowedVersion(targetSpec)` (as `allowCatalog`).
- Calls `path.join(root, "pnpm-workspace.yaml")` (as `wsFile`).
- **If** `fs.existsSync(wsFile)`:
  - Calls `fs.readFileSync(wsFile, "utf8")` (as `written`).
  - Calls `blockStyleCatalog(written)` — pnpm-workspace.yaml with its default catalog, when written as a flow mapping on one line (`catalog: {}`, or `default: {vibestack: ^0.3.0}` under `catalogs:`), rewritten as a block of indented lines that the pins are edited in; none when it is written in another way that cannot be edited, as a flow mapping across lines. (as `blocked`).
  - Computes `raw` as `blocked ?? written`.
  - **If** `blocked` is missing and `referencesCatalog(root)`:
    - Calls `warn(`pnpm-workspace.yaml writes its default catalog in braces across lines or nested i…`.
  - **Otherwise:**
    - **If** `allowCatalog`:
      - Calls `replaceYamlPin(raw, "catalog", "vibestack", targetSpec)` (as `updated`).
      - Computes `added` as `updated.found || !referencesCatalog(root) ? undefined : addYamlPin(raw, "catalog", …`.
      - **If** `updated.found` or `added` is present:
        - **If** `updated.changed` or `added` is present:
          - If `dryRun` is missing or false, calls `writeWhole(wsFile, added ?? updated.text)`.
          - Calls `bumped.push(`pnpm-workspace.yaml ${catalogName(raw)}.vibestack -> ${targetSpec}`)`.
        - Returns `bumped`.
    - **Otherwise:**
      - Calls `replaceYamlPin(raw, "catalog", "vibestack", undefined)` (as `removed`).
      - **If** `removed.changed`:
        - If `dryRun` is missing or false, calls `writeWhole(wsFile, removed.text)`.
        - Calls `bumped.push(`pnpm-workspace.yaml ${catalogName(raw)}.vibestack removed`)`.
- Calls `path.join(root, "package.json")` (as `pkgFile`).
- **If** `fs.existsSync(pkgFile)`:
  - Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))` (as `json`).
  - Computes `updatedRoot` as `false`.
  - **For const field of ["devDependencies", "dependencies"] as const:**
    - **If** `json[field]` and `"vibestack" in json[field]`:
      - **If** `allowCatalog` is missing or false or `!fromDefaultCatalog(json[field].vibestack)`:
        - **If** `json[field].vibestack` is not `targetSpec`:
          - Updates `json[field].vibestack = targetSpec`.
          - If `dryRun` is missing or false, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.
          - Calls `bumped.push(`package.json ${field}.vibestack -> ${targetSpec}`)`.
        - Updates `updatedRoot = true`.
        - Reads `break;`.
      - Updates `updatedRoot = true`.
      - Reads `break;`.
  - **If** `updatedRoot` is missing or false and `addIfMissing`:
    - Updates `json.devDependencies = { ...(json.devDependencies ?? {}), vibestack: targetSpec }`.
    - If `dryRun` is missing or false, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.
    - Calls `bumped.push(`package.json devDependencies.vibestack -> ${targetSpec}`)`.
- If `allowCatalog` is missing or false and `fs.existsSync(wsFile)`, calls `rewriteMemberVibestackSpecs(root, targetSpec, dryRun, bumped)`.
- Returns `bumped`.

*Source: [upgrade.ts:1089–1146](../../../../packages/vibestack/src/upgrade.ts#L1089-L1146)*

### `followsEffect(pkg)`

An override released with Effect at its version, which an upgrade keeps at the Effect it pins; the others are the project's to move.

*Takes `pkg: string`; returns `boolean`.*

Returns the result of `pkg.startsWith("@effect/")`.

*Source: [upgrade.ts:1149](../../../../packages/vibestack/src/upgrade.ts#L1149)*

### `bumpStudioSpecIfDeclared(root, targetVersion, dryRun, bumped)`

*Takes `root: string`, `targetVersion: string`, `dryRun: boolean`, `bumped: string[]`.*

- Computes `bare` as `targetVersion.startsWith("v") ? targetVersion.slice(1) : targetVersion`.
- Returns if `!RELEASE_VERSION.test(bare)`.
- Calls `versionedReleaseTarballUrl("vibestack-studio", bare)` (as `studioSpec`).
- Computes `manifests` as `[path.join(root, "package.json"), ...memberDirectories(root).map((member) => path.j…`.
- **For const pkgFile of manifests:**
  - If `!fs.existsSync(pkgFile)`, reads `continue;`.
  - Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))` (as `json`).
  - Computes `changed` as `false`.
  - **For const field of ["devDependencies", "dependencies"] as const:**
    - **If** `json[field]` and `"vibestack-studio" in json[field]` and `json[field]["vibestack-studio"]` is not `studioSpec`:
      - Updates `json[field]["vibestack-studio"] = studioSpec`.
      - Updates `changed = true`.
      - Calls `path.relative(root, pkgFile).split(path.sep).join("/")` (as `rel`).
      - Calls `bumped.push(`${rel} ${field}.vibestack-studio -> ${studioSpec}`)`.
  - If `changed` and `dryRun` is missing or false, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.

*Source: [upgrade.ts:1151–1170](../../../../packages/vibestack/src/upgrade.ts#L1151-L1170)*

### `alignPackageJsonPins(root, pkgFile, pins, dryRun, pinned)`

*Takes `root: string`, `pkgFile: string`, `pins: Record<string, string>`, `dryRun: boolean`, `pinned: string[]`.*

- Returns if `!fs.existsSync(pkgFile)`.
- Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))` (as `json`).
- Calls `path.relative(root, pkgFile).split(path.sep).join("/")` (as `rel`).
- Computes `prefix` as `rel === "package.json" ? "" : `${rel} ``.
- Computes `modified` as `false`.
- **For const field of ["dependencies", "devDependencies"] as const:**
  - If `!json[field]`, reads `continue;`.
  - **For const pkg of ALIGNED_PINS:**
    - Computes `cur` as `json[field][pkg]`.
    - **If** `cur` and `!fromDefaultCatalog(cur)` and `pins[pkg]` and `cur` is not `pins[pkg]`:
      - Updates `json[field][pkg] = pins[pkg]`.
      - Updates `modified = true`.
      - Calls `pinned.push(`${prefix}${field}.${pkg} -> ${pins[pkg]}`)`.
- If `modified` and `dryRun` is missing or false, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.

*Source: [upgrade.ts:1172–1190](../../../../packages/vibestack/src/upgrade.ts#L1172-L1190)*

### `alignToolchainPins(root, assets, dryRun)`

*Takes `root: string`, `assets: PackageAssets`, `dryRun: boolean`; returns `string[]`.*

- Calls `toolchainPins(assets)` (as `pins`).
- Computes `pinned` as `[]`.
- Calls `path.join(root, "pnpm-workspace.yaml")` (as `wsFile`).
- **If** `fs.existsSync(wsFile)`:
  - Calls `fs.readFileSync(wsFile, "utf8")` (as `raw`).
  - Computes `modified` as `false`.
  - **For const pkg of ALIGNED_PINS:**
    - If `!pins[pkg]`, reads `continue;`.
    - Calls `replaceYamlPin(raw, "catalog", pkg, pins[pkg])` (as `next`).
    - **If** `next.changed`:
      - Updates `raw = next.text`.
      - Updates `modified = true`.
      - Calls `pinned.push(`${catalogName(raw)}.${pkg} -> ${pins[pkg]}`)`.
  - **For const [pkg] of pins.effect ? templateOverrides(assets).filter(([…:**
    - Calls `replaceYamlPin(raw, "overrides", pkg, pins.effect)` (as `next`).
    - **If** `next.changed`:
      - Updates `raw = next.text`.
      - Updates `modified = true`.
      - Calls `pinned.push(`overrides.${pkg} -> ${pins.effect}`)`.
  - If `modified` and `dryRun` is missing or false, calls `writeWhole(wsFile, raw)`.
- Calls `alignPackageJsonPins(root, path.join(root, "package.json"), pins, dryRun, pinned)`.
- **If** `fs.existsSync(wsFile)`:
  - **For const member of memberDirectories(root):**
    - Calls `alignPackageJsonPins(root, path.join(root, member, "package.json"), pins, dryRun, pinne…`.
- Returns `pinned`.

*Source: [upgrade.ts:1192–1225](../../../../packages/vibestack/src/upgrade.ts#L1192-L1225)*

### `takeYamlBlock(lines, key)`

A top-level block of pnpm-workspace.yaml, taken out of `lines` with the blank line before it: where it stood and its indented lines.

*Takes `lines: string[]`, `key: string`; returns `{ at: number; body: string[]; } | undefined`.*

- Calls `lines.findIndex((line) => yamlBlockKey(line) === key)` (as `start`).
- Returns `undefined` if `start` is below `0`.
- Computes `end` as `start + 1`.
- **For end < lines.length && (/^\s/.test(lines[end]) || lines[end]…:**
  - Increments `end`.
- **For end > start + 1 && lines[end - 1].trim() === "":**
  - Decrements `end`.
- Computes `at` as `start > 0 && lines[start - 1].trim() === "" ? start - 1 : start`.
- Returns `{ at, body: lines.splice(at, end - at).slice(start - at + 1) }`.

*Source: [upgrade.ts:1228–1236](../../../../packages/vibestack/src/upgrade.ts#L1228-L1236)*

### `yamlName(line)`

*Takes `line: string`; returns `string | undefined`.*

Returns `/^\s+(?:-\s+)?["']?([^"':\s]+)["']?/.exec(line)?.[1]`.

*Source: [upgrade.ts:1238](../../../../packages/vibestack/src/upgrade.ts#L1238)*

### `builtDependencyLists(raw)`

pnpm-workspace.yaml with an `allowBuilds:` map, which pnpm 10.24 ignores, rewritten as the lists it reads: a package allowed to build joins `onlyBuiltDependencies` and one refused joins `ignoredBuiltDependencies`, beside what those lists held.

*Takes `raw: string`; returns `string | undefined`.*

- Computes `eol` as `raw.includes("\r\n") ? "\r\n" : "\n"`.
- Calls `raw.split(/\r?\n/)` (as `lines`).
- Returns `undefined` if `!lines.some((line) => yamlBlockKey(line) === "allowBuilds")`.
- Computes `listed` as `(key: string) => (takeYamlBlock(lines, key)?.body ?? []).flatMap((line) => yamlName…`.
- Computes `only` as `new Set(listed("onlyBuiltDependencies"))`.
- Computes `ignored` as `new Set(listed("ignoredBuiltDependencies"))`.
- Calls `takeYamlBlock(lines, "allowBuilds")` — A top-level block of pnpm-workspace.yaml, taken out of `lines` with the blank line before it: where it stood and its indented lines. (as `allow`).
- **For const line of allow.body:**
  - Calls `yamlName(line)` (as `name`).
  - Computes `allowed` as `/:\s*(true|false)\s*$/.exec(line)?.[1]`.
  - If `name` and `allowed`, calls `(allowed === "true" ? only : ignored).add(name)`.
- Computes `block` as `(key: string, names: Set<string>) => names.size ? ["", `${key}:`, ...[...names].sor…`.
- Computes `lists` as `[...block("onlyBuiltDependencies", only), ...block("ignoredBuiltDependencies", igno…`.
- Calls `lines.splice(allow.at, 0, ...(allow.at === 0 ? lists.slice(1) : lists))`.
- Returns the result of `lines.join(eol)`.

*Source: [upgrade.ts:1244–1261](../../../../packages/vibestack/src/upgrade.ts#L1244-L1261)*

### `repairWorkspaceRoot(root, assets, mode, dryRun, warn)`

What a workspace root made before 0.3.3 lacks, each change named: build permissions pnpm reads and, in VibeLang mode, the template's overrides it names no pin for and `vibelang-runtime`, which the root's generated `.effect.vibe` code imports. It only adds what is missing, so a second run changes nothing and a pin the root names stays. Overrides written other than as a block of indented lines are left as they are, with a warning naming what they lack.

*Takes `root: string`, `assets: PackageAssets`, `mode: VibestackMode`, `dryRun: boolean`, `warn: (message: string) => void`; returns `string[]`.*

- Calls `path.join(root, "pnpm-workspace.yaml")` (as `wsFile`).
- Calls `path.join(root, "package.json")` (as `pkgFile`).
- Returns `[]` if `!fs.existsSync(wsFile)` or `!fs.existsSync(pkgFile)`.
- Computes `repaired` as `[]`.
- Calls `fs.readFileSync(wsFile, "utf8")` (as `raw`).
- Computes `text` as `builtDependencyLists(raw) ?? raw`.
- If `text` is not `raw`, calls `repaired.push("pnpm-workspace.yaml allowBuilds -> onlyBuiltDependencies, ignoredBuiltDe…`.
- Computes `unadded` as `[]`.
- **For const [pkg, pin] of mode === "vibelang" ? templateOverrides(assets) :…:**
  - Calls `addYamlPin(text, "overrides", pkg, pin)` — `content` with `pkg: value` under `section`, added at the section's end, or in a new section at the file's end, when the section names no `pkg`; none when the section is there but not as a block of indented lines, as `overrides: {}` is. (as `next`).
  - **If** `next` is missing:
    - Calls `unadded.push(`${pkg}: ${pin}`)`.
  - **Otherwise:**
    - If `next` is not `text`, calls `repaired.push(`pnpm-workspace.yaml overrides.${pkg} -> ${pin}`)`.
  - Updates `text = next ?? text`.
- If `unadded.length`, calls `warn(`pnpm-workspace.yaml: overrides is not a block of indented lines, so it was left a…`.
- If `text` is not `raw` and `dryRun` is missing or false, calls `writeWhole(wsFile, text)`.
- Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))` (as `json`).
- Calls `path.join(root, "gen")` (as `gen`).
- Computes `generatesEffect` as `fs.existsSync(path.join(root, "spec")) || (fs.existsSync(gen) && fs.readdirSync(gen…`.
- Computes `pin` as `replaceYamlPin(raw, "catalog", "vibelang-runtime", undefined).found ? "catalog:" : …`.
- **If** `mode` is "vibelang" and `generatesEffect` and `pin` and `!("vibelang-runtime" in { ...json.dependencies, ...json.devDependencies })`:
  - Updates `json.devDependencies = { ...json.devDependencies, "vibelang-runtime": pin }`.
  - If `dryRun` is missing or false, calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.
  - Calls `repaired.push(`package.json devDependencies.vibelang-runtime -> ${pin}`)`.
- Returns `repaired`.

*Source: [upgrade.ts:1272–1299](../../../../packages/vibestack/src/upgrade.ts#L1272-L1299)*

### `signOffNotice(trees, nonJs)`

*Takes `trees: string[]`, `nonJs: boolean`; returns `string`.*

- Calls `trees.map((tree) => (tree === "." ? "this project" : tree))` (as `names`).
- Computes `one` as `names.length === 1`.
- Computes `checkCmd` as `nonJs ? "vibestack check" : "pnpm check"`.
- Computes `acceptCmd` as `nonJs ? "vibestack accept" : "pnpm accept"`.
- Returns ``signOff now defaults to false: ${names.join(" and ")} ${one ? "records reviews in its" :…`.

*Source: [upgrade.ts:1303–1309](../../../../packages/vibestack/src/upgrade.ts#L1303-L1309)*

### `releaseParts(version)`

*Takes `version: string`; returns `number[]`.*

Returns the result of `version.replace(/^v/, "").split(/[-+]/)[0].split(".").map(Number)`.

*Source: [upgrade.ts:1311](../../../../packages/vibestack/src/upgrade.ts#L1311)*

### `atMost(version, limit)`

*Takes `version: string`, `limit: number[]`; returns `boolean`.*

Calls `releaseParts(version)` (as `parts`), calls `limit.findIndex((part, i) => (parts[i] ?? 0) !== part)` (as `at`), and returns `at < 0 || (parts[at] ?? 0) < limit[at]`.

*Source: [upgrade.ts:1312–1316](../../../../packages/vibestack/src/upgrade.ts#L1312-L1316)*

### `recordsReviewsUnchosen(root)`

The root, then each workspace package with a spec tree and a check of its own, that has reviews recorded in its ledger and names no `signOff`: a check there, without a sign-off, now records them itself. An unreadable configuration or ledger records none.

*Takes `root: string`; returns `string[]`.*

Returns the result of `[".", ...memberDirectories(root)].filter((tree) => { const at = path.join(root, tree); …`.

*Source: [upgrade.ts:1323–1333](../../../../packages/vibestack/src/upgrade.ts#L1323-L1333)*

### `pruneEmptyDirs(root, startDir)`

*Takes `root: string`, `startDir: string`.*

- Computes `dir` as `startDir`.
- Calls `path.join(root, ".agents")` (as `stop`).
- **For dir.startsWith(stop + path.sep):**
  - **Tries the following:**
    - If `fs.readdirSync(dir).length` exceeds `0`, reads `break;`.
    - Calls `fs.rmdirSync(dir)`.
    **On failure:**
      - Reads `break;`.
  - Updates `dir = path.dirname(dir)`.

*Source: [upgrade.ts:1335–1345](../../../../packages/vibestack/src/upgrade.ts#L1335-L1345)*

### `resolveSafeManifestTarget(root, rel)`

*Takes `root: string`, `rel: string`; returns `string | undefined`.*

- Calls `rel.replaceAll("\\", "/")` (as `normalized`).
- Returns `undefined` if `normalized` is missing or false or `normalized.startsWith("/")` or `normalized.split("/").includes("..")`.
- Calls `path.resolve(root)` (as `resolvedRoot`).
- Calls `path.resolve(resolvedRoot, rel)` (as `target`).
- Calls `path.relative(resolvedRoot, target)` (as `relative`).
- Returns `undefined` if `relative` is missing or false or `relative.startsWith("..")` or `path.isAbsolute(relative)`.
- Returns `target`.

*Source: [upgrade.ts:1347–1355](../../../../packages/vibestack/src/upgrade.ts#L1347-L1355)*

### `fetchAndExtractReleasePackage(root, version)`

*Takes `root: string`, `version: string`; asynchronously returns `Promise<{ dir?: string; tempDir?: string; }>`.*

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
      - Computes `pkgDir` as `fs.existsSync(path.join(tempDir, "package", "package.json")) ? path.join(tempDir, "…`.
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
  - Computes `pkgDir` as `fs.existsSync(path.join(tempDir, "package", "package.json")) ? path.join(tempDir, "…`.
  - Throws `Error` if `!fs.existsSync(path.join(pkgDir, "package.json"))`.
  - Returns `{ dir: pkgDir, tempDir }`.
  **If `error (error)` occurs:**
    - Calls `fs.rmSync(tempDir, { recursive: true, force: true })`.
    - Throws `error`.

*Source: [upgrade.ts:1357–1416](../../../../packages/vibestack/src/upgrade.ts#L1357-L1416)*

### `readHandedOffList(envVar)`

*Takes `envVar: string`; returns `string[]`.*

- Computes `raw` as `process.env[envVar]`.
- Returns `[]` if `raw` is missing or false.
- **Tries the following:**
  - Calls `JSON.parse(raw)` (as `parsed`).
  - Returns `Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : []`.
  **On failure:**
    - Returns `[]`.

*Source: [upgrade.ts:1418–1427](../../../../packages/vibestack/src/upgrade.ts#L1418-L1427)*

### `resolveInstalledEntry(installedPkgDir)`

*Takes `installedPkgDir: string`; returns `string | undefined`.*

- **For const rel of ["dist/spec.js", "bin/spec.js", "src/spec.ts"]:**
  - Calls `path.join(installedPkgDir, rel)` (as `candidate`).
  - Returns `candidate` if `fs.existsSync(candidate)`.
- Returns `undefined`.

*Source: [upgrade.ts:1429–1435](../../../../packages/vibestack/src/upgrade.ts#L1429-L1435)*

### `updateCachedLatestAfterUpgrade(version, upgradedToLatest)`

*Takes `version: string`, `upgradedToLatest: boolean`.*

- Calls `parseSemver(version)` (as `parsed`).
- Returns if `parsed` is missing or false.
- Calls `defaultVersionCachePath()` (as `cacheFile`).
- Calls `readVersionCache(cacheFile)` (as `existing`).
- Computes `existingParsed` as `existing?.latest ? parseSemver(existing.latest) : undefined`.
- If `upgradedToLatest` or `existingParsed` is missing or false or `compareSemver(parsed, existingParsed)` is at least `0`, calls `writeVersionCache(cacheFile, { latest: parsed.raw, checkedAt: Date.now() })`.

*Source: [upgrade.ts:1437–1446](../../../../packages/vibestack/src/upgrade.ts#L1437-L1446)*

### `upgradeProject(root, options)`

*Takes `root: string`, `options: UpgradeOptions`; asynchronously returns `Promise<UpgradeResult>`.*

- Calls `Boolean(options.dryRun)` (as `dryRun`).
- Calls `Boolean(options.force)` (as `force`).
- Calls `Boolean(options.finish)` (as `finish`).
- Computes `warn` as `options.warn ?? ((message: string) => console.warn(`note: ${message}`))`.
- Calls `detectProjectVibestack(root)` (as `detected`).
- Throws `Error` if `detected.mode` is "authoring".
- Throws `Error` if `detected.mode` is "vendored".
- Calls `readManifest(root)` (as `prevManifest`).
- Computes `fromVersion` as `options.fromVersion ?? prevManifest?.version`.
- Computes `bumped` as `finish ? readHandedOffList("VIBESTACK_UPGRADE_BUMPED") : []`.
- Computes `handedOffPreRepaired` as `finish ? readHandedOffList("VIBESTACK_UPGRADE_PRE_REPAIRED") : []`.
- Calls `detectNonJsTarget(root)` (as `nonJsLang`).
- Computes `isNonJs` as `nonJsLang !== undefined`.
- Calls `hasNodeManifest(root)` (as `hasNode`).
- Computes `upgradedToLatest` as `!options.from && (!options.version || options.version === "latest")`.
- Computes `localSourceDir` as `undefined`.
- Computes `tempExtractDir` as `undefined`.
- **Runs with guaranteed cleanup:**
  - **If** `finish` is missing or false:
    - **If** `options.from`:
      - Calls `resolveLocalPackage(root, options.from)` (as `local`).
      - Updates `localSourceDir = local.dir`.
      - If `hasNode`, calls `bumped.push(...bumpVibestackSpec(root, local.spec, dryRun, !isNonJs, warn))`.
    - **Otherwise:**
      - **If** `hasNode`:
        - Awaits `resolveReleaseSpec(options.version)` (as `spec`).
        - Calls `bumped.push(...bumpVibestackSpec(root, spec, dryRun, !isNonJs, warn))`.
        - Computes `versionFromSpec` as `/\/vibestack-([^/]+)\.tgz$/.exec(spec)?.[1]`.
        - If `versionFromSpec`, calls `bumpStudioSpecIfDeclared(root, versionFromSpec, dryRun, bumped)`.
      - **Otherwise:**
        - **If** `options.version`:
          - Awaits `fetchAndExtractReleasePackage(root, options.version)` (as `fetched`).
          - Updates `localSourceDir = fetched.dir`.
          - Updates `tempExtractDir = fetched.tempDir`.
  - Calls `loadConfig(root)` (as `config`).
  - Computes `needsRepair` as `!isNonJs && hasNode && (!fromVersion || atMost(fromVersion, UNREPAIRED_THROUGH))`.
  - Calls `resolvePackageAssets(localSourceDir)` (as `preAssets`).
  - Computes `preRepaired` as `finish ? handedOffPreRepaired : (needsRepair ? repairWorkspaceRoot(root, preAssets,…`.
  - **If** `finish` is missing or false and `dryRun` is missing or false and `bumped` is non-empty or `preRepaired` is non-empty:
    - Awaits `exec("pnpm", ["install"], root)` (as `installed`).
    - Throws `Error` if `installed.status` is not `0` or `installed.stopped`.
  - Calls `path.join(root, "node_modules", "vibestack")` (as `installedPkgDir`).
  - **If** `finish` is missing or false and `dryRun` is missing or false and `bumped` is non-empty and `fs.existsSync(path.join(installedPkgDir, "package.json"))`:
    - Calls `path.resolve(import.meta.dirname, "..")` (as `currentPkgDir`).
    - Calls `fs.realpathSync(installedPkgDir)` (as `installedReal`).
    - Computes `currentReal` as `fs.existsSync(currentPkgDir) ? fs.realpathSync(currentPkgDir) : currentPkgDir`.
    - Computes `installedEntry` as `installedReal !== currentReal ? resolveInstalledEntry(installedPkgDir) : undefined`.
    - **If** `installedEntry`:
      - Computes `finishArgs` as `[ installedEntry, "upgrade", "--finish", ...(force ? ["--force"] : []), ...(fromVer…`.
      - Calls `spawnSync(process.execPath, finishArgs, { cwd: root, stdio: "inherit", env: { ...proces…` (as `handoff`).
      - Throws `handoff.error` if `handoff.error`.
      - Calls `JSON.parse(fs.readFileSync(path.join(installedPkgDir, "package.json"), "utf8"))` (as `installedPkg`).
      - Returns `{ fromVersion, toVersion: installedPkg.version ?? preAssets.version, dryRun: false, hande…`.
  - Computes `assetBase` as `localSourceDir ?? (fs.existsSync(path.join(installedPkgDir, "package.json")) ? inst…`.
  - Calls `resolvePackageAssets(assetBase)` (as `assets`).
  - If `hasNode` is missing or false and `options.version` and `prevManifest?.version` is not `assets.version`, calls `bumped.push(`vibestack -> ${assets.version}`)`.
  - Computes `postRepaired` as `!dryRun && needsRepair ? repairWorkspaceRoot(root, assets, config.mode, false, warn…`.
  - Computes `repaired` as `[...new Set([...preRepaired, ...postRepaired])]`.
  - Calls `makeSkillFilter(root, isNonJs, config.mode)` (as `skillFilter`).
  - Calls `collectManagedAssets(assets, skillFilter)` (as `managed`).
  - Computes `prevFiles` as `prevManifest?.files ?? {}`.
  - Computes `nextFiles` as `{}`.
  - Computes `added` as `[]`.
  - Computes `updated` as `[]`.
  - Computes `removed` as `[]`.
  - Computes `conflicts` as `[]`.
  - **For const [rel, content] of managed:**
    - Calls `resolveSafeManifestTarget(root, rel)` (as `target`).
    - If `target` is missing or false, reads `continue;`.
    - Calls `sha256(content)` (as `nextHash`).
    - Computes `prevHash` as `prevFiles[rel]`.
    - Calls `fs.lstatSync(target, { throwIfNoEntry: false })` (as `stat`).
    - **If** `stat` is missing or false:
      - If `dryRun` is missing or false, calls `writeWhole(target, content)`.
      - Calls `added.push(rel)`.
      - Updates `nextFiles[rel] = nextHash`.
      - Reads `continue;`.
    - **If** `!stat.isFile()`:
      - Calls `conflicts.push(rel)`.
      - If `prevHash`, updates `nextFiles[rel] = prevHash`.
      - Calls `warn(`Preserved non-file ${rel} (expected a regular file)`)`.
      - Reads `continue;`.
    - Calls `sha256(fs.readFileSync(target))` (as `currentHash`).
    - **If** `currentHash` is `nextHash`:
      - Updates `nextFiles[rel] = nextHash`.
      - Reads `continue;`.
    - Computes `unmodified` as `prevHash !== undefined && currentHash === prevHash`.
    - **If** `unmodified` or `force`:
      - If `dryRun` is missing or false, calls `writeWithHardLink(target, content, rel === ".agents/claude-settings.json" ? path.join(r…`.
      - Calls `updated.push(rel)`.
      - Updates `nextFiles[rel] = nextHash`.
    - **Otherwise:**
      - Calls `conflicts.push(rel)`.
      - If `prevHash`, updates `nextFiles[rel] = prevHash`.
      - Calls `warn(`Preserved locally modified ${rel} (pass --force to overwrite)`)`.
  - **For const [rel, prevHash] of Object.entries(prevFiles):**
    - If `managed` already contains `rel`, reads `continue;`.
    - Calls `resolveSafeManifestTarget(root, rel)` (as `target`).
    - **If** `target` is missing or false:
      - Calls `warn(`Ignored unsafe manifest path ${rel}`)`.
      - Reads `continue;`.
    - Calls `fs.lstatSync(target, { throwIfNoEntry: false })` (as `stat`).
    - If `stat` is missing or false, reads `continue;`.
    - **If** `!stat.isFile()`:
      - Calls `conflicts.push(`${rel} (obsolete upstream, non-file preserved)`)`.
      - Updates `nextFiles[rel] = prevHash`.
      - Calls `warn(`Preserved non-file ${rel}`)`.
      - Reads `continue;`.
    - Calls `sha256(fs.readFileSync(target))` (as `currentHash`).
    - **If** `currentHash` is `prevHash` or `force`:
      - **If** `dryRun` is missing or false:
        - Calls `fs.rmSync(target, { force: true })`.
        - Calls `pruneEmptyDirs(root, path.dirname(target))`.
      - Calls `removed.push(rel)`.
    - **Otherwise:**
      - Calls `conflicts.push(`${rel} (obsolete upstream, locally modified)`)`.
      - Updates `nextFiles[rel] = prevHash`.
      - Calls `warn(`Preserved obsolete locally modified ${rel} (pass --force to remove)`)`.
  - Calls `agentsProcedureFor(root, assets, nonJsLang)` (as `procedure`).
  - Calls `claudeMdCopiesAgents(root)` — Whether CLAUDE.md is a file of the project's own that copies AGENTS.md, but for Vibestack's marked block, which either may lack or hold in an older form, or but for the marker lines alone, which one of them may have gained. (as `claudeCopies`).
  - Computes `prospect` as `{}`.
  - Computes `agents` as `procedure === undefined ? undefined : updateAgentsProcedure(root, procedure, dryRun…`.
  - If `agents` is "updated", calls `updated.push("AGENTS.md (Vibestack instructions)")`.
  - If `refreshClaudeMdCopy(root, claudeCopies, dryRun, prospect.text)`, calls `updated.push("CLAUDE.md (copy of AGENTS.md)")`.
  - If `agents` is "unmarked", calls `conflicts.push("AGENTS.md (Vibestack instructions without markers)")`.
  - If `updateGitignore(root, dryRun, warn)`, calls `updated.push(".gitignore")`.
  - If `dryRun` is missing or false and `fs.lstatSync(path.join(root, SKILL_ROOT), { throwIfNoEntry: false })?.isDirectory()`, calls `updated.push(...linkAgentHooks(root, warn))`.
  - If `dryRun` is missing or false, calls `writeManifest(root, { version: assets.version, files: nextFiles })`.
  - Computes `aligned` as `!isNonJs && hasNode && config.mode === "vibelang" ? alignToolchainPins(root, assets…`.
  - **If** `dryRun` is missing or false and `postRepaired` is non-empty or `aligned` is non-empty:
    - Awaits `exec("pnpm", ["install"], root)` (as `synced`).
    - If `synced.status` is not `0` or `synced.stopped`, calls `warn(`pnpm install after catalog pin update exited ${synced.status}`)`.
  - Computes `unchosen` as `!fromVersion || atMost(fromVersion, SIGN_OFF_NOTICE_THROUGH) ? recordsReviewsUnchos…`.
  - If `unchosen.length`, calls `warn(signOffNotice(unchosen, isNonJs))`.
  - If `dryRun` is missing or false, calls `updateCachedLatestAfterUpgrade(assets.version, upgradedToLatest)`.
  - Computes `linked` as `dryRun ? [] : linkProjectAgents(root, warn)`.
  - Computes `doctorReport` as `dryRun ? undefined : await doctor(root)`.
  - Returns `{ fromVersion, toVersion: assets.version, dryRun, bumped, added, updated, removed, confli…`.
  **Always afterwards:** if `tempExtractDir`, calls `fs.rmSync(tempExtractDir, { recursive: true, force: true })`.

*Source: [upgrade.ts:1448–1668](../../../../packages/vibestack/src/upgrade.ts#L1448-L1668)*

### `linkAgents(root, warn)`

`vibestack link`: the agents' links, after repairing a workspace root that a release before 0.3.3 made or last upgraded, which is where such a release's upgrade leaves it when it installs this one and pnpm runs the root's postinstall link. The install that follows a repair brings node_modules in step; the link it runs finds nothing left to repair.

*Takes `root: string`, `warn: (message: string) => void`; returns `string[]`.*

- Calls `resolvePackageAssets()` (as `assets`).
- Calls `readManifest(root)` (as `manifest`).
- Computes `repaired` as `detectNonJsTarget(root) === undefined && hasNodeManifest(root) && manifest && atMos…`.
- **If** `repaired` is non-empty:
  - Calls `warn(`Vibestack ${assets.version} repaired ${repaired.join(", ")}; running pnpm install…`.
  - Calls `spawnSync("pnpm", ["install"], { cwd: root, stdio: "inherit", shell: process.platform =…` (as `installed`).
  - If `installed.status` is not `0`, calls `warn(`pnpm install after that repair exited ${installed.status ?? installed.error?.mess…`.
- Returns the result of `linkProjectAgents(root, warn)`.

*Source: [upgrade.ts:1675–1687](../../../../packages/vibestack/src/upgrade.ts#L1675-L1687)*

### `formatUpgradeResult(result)`

*Takes `result: UpgradeResult`; returns `string`.*

- Computes `lines` as `[]`.
- Computes `prefix` as `result.dryRun ? "[dry-run] " : ""`.
- Calls `lines.push(`${prefix}vibestack upgrade ${result.fromVersion ? `${result.fromVersion} ->…`.
- If `result.bumped.length`, calls `lines.push(` bumped: ${result.bumped.join(", ")}`)`.
- If `result.added.length`, calls `lines.push(` added (${result.added.length}): ${result.added.join(", ")}`)`.
- If `result.updated.length`, calls `lines.push(` updated (${result.updated.length}): ${result.updated.join(", ")}`)`.
- If `result.removed.length`, calls `lines.push(` removed (${result.removed.length}): ${result.removed.join(", ")}`)`.
- If `result.pinned.length`, calls `lines.push(` aligned pins: ${result.pinned.join(", ")}`)`.
- If `result.conflicts.length`, calls `lines.push(` conflicts preserved (${result.conflicts.length}): ${result.conflicts.join(…`.
- If `result.linked.length`, calls `lines.push(` linked (${result.linked.length}): ${result.linked.join(", ")}`)`.
- If `result.bumped.length` is missing or false and `result.added.length` is missing or false and `result.updated.length` is missing or false and `result.removed.length` is missing or false and `result.pinned.length` is missing or false and `!result.confl…`, calls `lines.push(" everything is already up to date")`.
- **If** `result.doctor`:
  - Calls `lines.push("")`.
  - Calls `lines.push(formatDoctorReport(result.doctor))`.
- Returns the result of `lines.join("\n")`.

*Source: [upgrade.ts:1689–1708](../../../../packages/vibestack/src/upgrade.ts#L1689-L1708)*
