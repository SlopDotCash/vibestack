# Module Specification: `upgrade.ts`

- **Source:** `packages/vibestack/src/upgrade.ts` (TypeScript, rev `752c61bc7c0c`)
- **Coverage:** 99 explained · 0 partial · 0 opaque (99 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `ReleasePackage` | "vibestack" \| "vibestack-studio" \| "create-vibestack" | `upgrade.ts:L19` |
| export interface | `ManagedManifest` | `version: string`, `files: Record<string, string>` | `upgrade.ts:L67-L70` |
| export interface | `InitOptions` | `lang?: TargetLang`, `mode?: VibestackMode`, `exclude?: string[]`, `yes?: boolean`, `warn?: (message: string) => void` | `upgrade.ts:L72-L78` |
| export interface | `UpgradeOptions` | `version?: string`, `dryRun?: boolean`, `from?: string`, `force?: boolean`, `finish?: boolean`, `fromVersion?: string`, `warn?: (message: string) => void` | `upgrade.ts:L80-L88` |
| export interface | `UpgradeResult` | `fromVersion?: string`, `toVersion: string`, `dryRun: boolean`, `handedOff?: boolean`, `bumped: string[]`, `added: string[]`, `updated: string[]`, `removed: string[]`, `conflicts: string[]`, `pinned: string[]`, `linked: string[]`, `doctor?: DoctorReport` | `upgrade.ts:L90-L103` |
| type | `SkillFilter` | (relUnderSkills: string) => boolean | `upgrade.ts:L175` |
| interface | `YamlBlock` | `header: number`, `end: number`, `parent?: number` — *Intent: A block of pnpm-workspace.yaml: its header line, the line after its last, and for the default catalog written under `catalogs:` that block's own header.* | `upgrade.ts:L911` |

## Behaviors

### `MANIFEST_PATH` (exported value)

- **Contract (declared/inferred):** Returns `".agents/.vibestack-manifest.json"`

**Execution sequence:**
1. Sets `MANIFEST_PATH` to `".agents/.vibestack-manifest.json"`.

<details>
<summary>Details & Provenance (`upgrade.ts:L15`, status: explained)</summary>

- Raw return type: `".agents/.vibestack-manifest.json"`
- Source span: `packages/vibestack/src/upgrade.ts:15-15` (offsets `1062..1126`, hash `613da8c3cf90`)

</details>

### `GITHUB_RELEASES_BASE` (exported value)

- **Contract (declared/inferred):** Returns `"https://github.com/lalalune/vibestack/releases"`

**Execution sequence:**
1. Sets `GITHUB_RELEASES_BASE` to `"https://github.com/lalalune/vibestack/releases"`.

<details>
<summary>Details & Provenance (`upgrade.ts:L16`, status: explained)</summary>

- Raw return type: `"https://github.com/lalalune/vibestack/releases"`
- Source span: `packages/vibestack/src/upgrade.ts:16-16` (offsets `1127..1212`, hash `48b7991b44a3`)

</details>

### `versionedReleaseTarballUrl` (exported function)

- **Inputs:** `pkg: ReleasePackage`, `version: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `bare` to `version.startsWith("v") ? version.slice(1) : version`.
2. Returns ``${GITHUB_RELEASES_BASE}/download/v${bare}/${pkg}-${bare}.tgz``.

<details>
<summary>Details & Provenance (`upgrade.ts:L24-L27`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/upgrade.ts:24-27` (offsets `1431..1665`, hash `4e121bf5ec62`)

</details>

### `latestReleaseVersion` (function)

- **Author intent (jsdoc):** The version of Vibestack's latest release, from the tag page `releases/latest` redirects to. A project is pinned to that release's own tarball, never to the latest URL, whose first download pnpm's lockfile keeps for every later upgrade.
- **Contract (declared/inferred):** Asynchronously returns `Promise<string>`

**Execution sequence:**
1. Sets `latest` to ``${GITHUB_RELEASES_BASE}/latest``.
2. Sets `nameIt` to ``name the release: ${vibestackCommand("upgrade <version>")}``.
3. Stores as `response`: Awaits `fetch(latest, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(LATEST_…`.
4. Sets `tag` to `/\/releases\/tag\/([^/?#]+)$/.exec(response.url)?.[1]`.
5. **If** `!tag || !RELEASE_VERSION.test(tag)`:
   1. **Throws** `new Error(`${latest} led to ${response.url || `status ${response.status}`}, not…`.
6. Returns `tag`.

<details>
<summary>Details & Provenance (`upgrade.ts:L33-L45`, status: explained)</summary>

- Raw return type: `Promise<string>`
- Source span: `packages/vibestack/src/upgrade.ts:33-45` (offsets `1918..2784`, hash `06c1799d8291`)

</details>

### `resolveReleaseSpec` (exported function)

- **Inputs:** `version?: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string>`

**Execution sequence:**
1. Sets `named` to `!version || version === "latest" ? await latestReleaseVersion() : version`.
2. Returns `RELEASE_VERSION.test(named) ? versionedReleaseTarballUrl("vibestack", named) : named`.

<details>
<summary>Details & Provenance (`upgrade.ts:L47-L50`, status: explained)</summary>

- Raw return type: `Promise<string>`
- Source span: `packages/vibestack/src/upgrade.ts:47-50` (offsets `2786..3051`, hash `5774ca058013`)

</details>

### `GITIGNORE_ENTRIES` (exported value)

- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `GITIGNORE_ENTRIES` to `[ "node_modules/", ...TOOL_IGNORE_DIRS.map((dir) => `${dir}/`), "test/__traces__/",…`.

<details>
<summary>Details & Provenance (`upgrade.ts:L56-L65`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/upgrade.ts:56-65` (offsets `3521..3736`, hash `401d12cd7cc7`)

</details>

### `sha256` (function)

- **Inputs:** `bytes: Buffer | string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `createHash("sha256").update(bytes).digest("hex")`.

<details>
<summary>Details & Provenance (`upgrade.ts:L105`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/upgrade.ts:105-105` (offsets `4467..4559`, hash `6a1cbb0293f3`)

</details>

### `readManifest` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `ManagedManifest | undefined`

**Execution sequence:**
1. Stores as `file`: Calls `path.join(root, MANIFEST_PATH)`.
2. **If** `!fs.existsSync(file)`:
   1. Returns `undefined`.
3. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
   2. **If** `parsed && typeof parsed === "object" && parsed.files && typeof parsed.files ===…`:
      1. Returns `{ version: typeof parsed.version === "string" ? parsed.version : "0.0.0", files: { ...par…`.
   **On failure** (`any exception`): handles via `undefined`.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`upgrade.ts:L107-L117`, status: explained)</summary>

- Raw return type: `ManagedManifest | undefined`
- Source span: `packages/vibestack/src/upgrade.ts:107-117` (offsets `4561..5119`, hash `57a92210ca8c`)

</details>

### `writeManifest` (function)

- **Inputs:** `root: string`, `manifest: ManagedManifest`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `sorted`: Calls `Object.fromEntries(Object.entries(manifest.files).sort(([a], [b]) => a.localeCompare(b)…`.
2. Calls `writeWhole(path.join(root, MANIFEST_PATH), JSON.stringify({ version: manifest.version, …`.

<details>
<summary>Details & Provenance (`upgrade.ts:L119-L122`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/upgrade.ts:119-122` (offsets `5121..5420`, hash `dc7e4dfa8389`)

</details>

### `readRootPackageDeps` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Stores as `pkgFile`: Calls `path.join(root, "package.json")`.
2. **If** `!fs.existsSync(pkgFile)`:
   1. Returns `{}`.
3. **Runs protected scope** with failure handling:
   1. Stores as `pkg`: Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))`.
   2. Returns `{ ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) }`.
   **On failure** (`any exception`):
      1. Returns `{}`.

<details>
<summary>Details & Provenance (`upgrade.ts:L124-L136`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/upgrade.ts:124-136` (offsets `5422..5866`, hash `014a1223a808`)

</details>

### `projectUsesAlchemy` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `dirs` to `[root, ...workspaceMemberDirs(root).map((rel) => path.join(root, rel))]`.
2. **If** `dirs.some((dir) => fs.existsSync(path.join(dir, "alchemy.run.ts")))`:
   1. Returns `true`.
3. Stores as `deps`: Calls `readRootPackageDeps(root)`.
4. **If** `"alchemy" in deps || "@alchemy.run/cloudflare" in deps`:
   1. Returns `true`.
5. Stores as `wsFile`: Calls `path.join(root, "pnpm-workspace.yaml")`.
6. **If** `fs.existsSync(wsFile)`:
   1. **Runs protected scope** with failure handling:
      1. **If** `/\balchemy\b/.test(fs.readFileSync(wsFile, "utf8"))`:
         1. Returns `true`.
      **On failure** (`any exception`): handles via `undefined`.
7. Returns `false`.

<details>
<summary>Details & Provenance (`upgrade.ts:L138-L150`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/upgrade.ts:138-150` (offsets `5868..6464`, hash `c1eea9d0e28f`)

</details>

### `projectUsesVibelang` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `deps`: Calls `readRootPackageDeps(root)`.
2. **If** `"vibelang" in deps || "vibelang-runtime" in deps`:
   1. Returns `true`.
3. Stores as `wsFile`: Calls `path.join(root, "pnpm-workspace.yaml")`.
4. **If** `fs.existsSync(wsFile)`:
   1. **Runs protected scope** with failure handling:
      1. **If** `/\bvibelang\b/.test(fs.readFileSync(wsFile, "utf8"))`:
         1. Returns `true`.
      **On failure** (`any exception`): handles via `undefined`.
5. Returns `false`.

<details>
<summary>Details & Provenance (`upgrade.ts:L152-L162`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/upgrade.ts:152-162` (offsets `6466..6856`, hash `c5f3496f1df0`)

</details>

### `projectUsesWrangler` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `["wrangler.toml", "wrangler.json", "wrangler.jsonc"].some((f) => fs.existsSync(…`:
   1. Returns `true`.
2. Returns `"wrangler" in readRootPackageDeps(root)`.

<details>
<summary>Details & Provenance (`upgrade.ts:L164-L167`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/upgrade.ts:164-167` (offsets `6858..7083`, hash `735049665b57`)

</details>

### `projectHasJsTests` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `["test", "vitest.config.ts", "vitest.config.mts", "vitest.config.js"].some((f) …`:
   1. Returns `true`.
2. Stores as `deps`: Calls `readRootPackageDeps(root)`.
3. Returns `"vitest" in deps || "@antithesishq/bombadil" in deps`.

<details>
<summary>Details & Provenance (`upgrade.ts:L169-L173`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/upgrade.ts:169-173` (offsets `7085..7380`, hash `0fcc335c014a`)

</details>

### `makeSkillFilter` (function)

- **Inputs:** `root: string`, `isNonJs: boolean`, `mode: VibestackMode`
- **Contract (declared/inferred):** Returns `SkillFilter`

**Execution sequence:**
1. **If** `!isNonJs && mode === "vibelang"`:
   1. Returns `() => true`.
2. Sets `hasAlchemy` to `!isNonJs && projectUsesAlchemy(root)`.
3. Sets `top` to `rel.split("/")[0]`.
4. **If** `top === "benchmark-checklist" || top === "LICENSE.pstack"`:
   1. Returns `false`.
5. **If** `top === "alchemy"`:
   1. Returns `hasAlchemy`.
6. Returns `true`.

<details>
<summary>Details & Provenance (`upgrade.ts:L177-L186`, status: explained)</summary>

- Raw return type: `SkillFilter`
- Source span: `packages/vibestack/src/upgrade.ts:177-186` (offsets `7439..7862`, hash `ac68cff29deb`)

</details>

### `existingSkillFiles` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `Set<string>`

**Execution sequence:**
1. Sets `found` to `new Set<string>()`.
2. Stores as `base`: Calls `path.join(root, SKILL_ROOT)`.
3. Sets `walk` to `(rel = "") => { const dir = rel ? path.join(base, rel) : base; if (!fs.existsSync(d…`.
4. Calls `walk()`.
5. Returns `found`.

<details>
<summary>Details & Provenance (`upgrade.ts:L188-L202`, status: explained)</summary>

- Raw return type: `Set<string>`
- Source span: `packages/vibestack/src/upgrade.ts:188-202` (offsets `7864..8410`, hash `4f48ceec0fdb`)

</details>

### `buildNonJsAgentsMd` (function)

- **Inputs:** `root: string`, `lang: Exclude<TargetLang, "vibelang" | "ts">`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `local` to `"vibestack" in readRootPackageDeps(root) && packageManager(root).name === "pnpm"`.
2. Sets `scripts` to `local ? packageScripts(root) : {}`.
3. Sets `command` to `(name: string) => !local ? `vibestack ${name}` : scripts[name] === `spec ${name}` |…`.
4. Stores as `check`: Calls `command("check")`.
5. Stores as `accept`: Calls `command("accept")`.
6. Sets `targets` to `new Set([lang, ...Object.values(loadConfig(root).spec.ownerConfigs).flatMap((owner)…`.
7. **If** `targets.size > 1`:
   1. Mutates state: Removes `"specs-only"` from `targets`.
8. Stores as `stack`: Calls `[...targets].map((target) => { const tools = target === "ts" ? "TypeScript and Vitest" …`.
9. Returns result of: Calls `[ "# Operating procedure for agents", "", "Each application starts at `spec/index.md`: …`.

<details>
<summary>Details & Provenance (`upgrade.ts:L214-L292`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/upgrade.ts:214-292` (offsets `9262..14072`, hash `a3b62c5c9144`)

</details>

### `agentsProcedureFor` (function)

- **Inputs:** `root: string`, `assets: PackageAssets`, `nonJsLang: TargetLang | undefined`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `nonJsLang !== undefined && NON_JS_TARGETS.has(nonJsLang)`:
   1. Returns result of: Calls `buildNonJsAgentsMd(root, nonJsLang as Exclude<TargetLang, "vibelang" | "ts">)`.
2. Returns `fs.existsSync(assets.agentsMd) ? fs.readFileSync(assets.agentsMd, "utf8") : undefined`.

<details>
<summary>Details & Provenance (`upgrade.ts:L294-L299`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/upgrade.ts:294-299` (offsets `14074..14453`, hash `9e936c6e4065`)

</details>

### `collectManagedAssets` (function)

- **Inputs:** `assets: PackageAssets`, `skillFilter?: SkillFilter`
- **Contract (declared/inferred):** Returns `Map<string, Buffer>`

**Execution sequence:**
1. Sets `managed` to `new Map<string, Buffer>()`.
2. Sets `walkSkills` to `(baseDir: string, rel = "") => { const dir = rel ? path.join(baseDir, rel) : baseDi…`.
3. **Loops (for-of)** over `const dir of assets.skillsDirs`:
   1. Calls `walkSkills(dir)`.
4. **If** `fs.existsSync(assets.claudeSettings)`:
   1. Mutates state: Stores `".agents/claude-settings.json"` → `Buffer.from(projectClaudeSettings(assets), "utf…` in `managed`.
5. **If** `fs.existsSync(assets.specMd)`:
   1. Mutates state: Stores `"SPEC.md"` → `fs.readFileSync(assets.specMd)` in `managed`.
6. Returns `managed`.

<details>
<summary>Details & Provenance (`upgrade.ts:L301-L326`, status: explained)</summary>

- Raw return type: `Map<string, Buffer>`
- Source span: `packages/vibestack/src/upgrade.ts:301-326` (offsets `14455..15578`, hash `0b5a2644a3f7`)

</details>

### `writeWithHardLink` (function)

- **Inputs:** `file: string`, `content: string | Uint8Array`, `alias?: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `before` to `alias && fs.lstatSync(path.dirname(alias), { throwIfNoEntry: false })?.isDirectory(…`.
2. Sets `linked` to `alias && before?.isFile() && pointsTo(alias, file)`.
3. Calls `writeWhole(file, content)`.
4. **If** `!linked || !alias || !before`:
   1. Returns `void`.
5. Stores as `current`: Calls `fs.lstatSync(alias, { bigint: true, throwIfNoEntry: false })`.
6. **If** `current?.ino !== before.ino || current.dev !== before.dev`:
   1. Returns `void`.
7. Calls `fs.unlinkSync(alias)`.
8. Calls `fs.linkSync(file, alias)`.

<details>
<summary>Details & Provenance (`upgrade.ts:L328-L338`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/upgrade.ts:328-338` (offsets `15580..16199`, hash `ff22019a1055`)

</details>

### `updateMarkedBlock` (function)

- **Inputs:** `filePath: string`, `startMarker: string`, `endMarker: string`, `body: string`, `dryRun: boolean`, `prospect?: { text?: string }`, `alias?: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `previous` to `fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : ""`.
2. Sets `eol` to `previous.includes("\r\n") ? "\r\n" : "\n"`.
3. Stores as `normalizedBody`: Calls `body.trim().replace(/\r?\n/g, eol)`.
4. Sets `block` to ``${startMarker}${eol}${normalizedBody}${eol}${endMarker}``.
5. Sets `escapeRegex` to `(s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.
6. Sets `starts` to `[...previous.matchAll(new RegExp(escapeRegex(startMarker), "g"))]`.
7. Sets `ends` to `[...previous.matchAll(new RegExp(escapeRegex(endMarker), "g"))]`.
8. **If** `starts.length !== ends.length || starts.length > 1 || (starts.length === 1 && s…`:
   1. **Throws** `new Error(`${path.basename(filePath)}: repair the duplicated or incomplete Vibe…`.
9. Sets `updated` to `starts.length ? previous.slice(0, starts[0].index) + block + previous.slice(ends[0]…`.
10. **If** `prospect`:
   1. Mutates state: prospect.text = updated.
11. **If** `updated === previous`:
   1. Returns `false`.
12. **If** `!dryRun`:
   1. Calls `writeWithHardLink(filePath, updated, alias)`.
13. Returns `true`.

<details>
<summary>Details & Provenance (`upgrade.ts:L340-L368`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/upgrade.ts:340-368` (offsets `16201..17590`, hash `65757cfa80d3`)

</details>

### `throughLinks` (function)

- **Author intent (jsdoc):** Where a write to `file` goes so that a link there stays: the file its links lead to; nothing, with a warning, when that is outside `root`.
- **Inputs:** `root: string`, `file: string`, `warn: (message: string) => void`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `target` to `file`.
2. **Loops (for)** over `let hops = 0; hops < 40 && fs.lstatSync(tar…; hops++`:
   1. Mutates state: target = path.resolve(path.dirname(target), fs.readlinkSync(target)).
3. **If** `target === file`:
   1. Returns `file`.
4. Sets `real` to `(dir: string): string => { try { return fs.realpathSync(dir); } catch { return dir …`.
5. Stores as `inside`: Calls `path.relative(real(root), real(path.dirname(target)))`.
6. **If** `inside.startsWith("..") || path.isAbsolute(inside)`:
   1. Calls `warn(`${path.relative(root, file)} links to ${target}, outside the project, so Vibestac…`.
   2. Returns `undefined`.
7. Returns `target`.

<details>
<summary>Details & Provenance (`upgrade.ts:L376-L389`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/upgrade.ts:376-389` (offsets `17913..18812`, hash `80e373437d8a`)

</details>

### `headingLines` (function)

- **Author intent (jsdoc):** The lines a Markdown document heads its sections with, as written: its title and each `## ` heading.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `text.split(/\r?\n/).map((line) => line.trimEnd()).filter((line) => /^##? /.test(line))`.

<details>
<summary>Details & Provenance (`upgrade.ts:L392`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/upgrade.ts:392-392` (offsets `18922..19048`, hash `00d2857bbfee`)

</details>

### `updateAgentsProcedure` (function)

- **Author intent (jsdoc):** AGENTS.md, through any link, with Vibestack's procedure in its marked block, its text as it will be in `prospect`. A file that holds the procedure without the markers, by its title or five of its sections, is left as it is with a warning that names CLAUDE.md too where that `copies` it, so it never gets a second copy.
- **Inputs:** `root: string`, `procedure: string`, `dryRun: boolean`, `warn: (message: string) => void`, `copies: boolean`, `prospect?: { text?: string }`
- **Contract (declared/inferred):** Returns `"updated" | "unmarked" | undefined`

**Execution sequence:**
1. Stores as `file`: Calls `throughLinks(root, path.join(root, "AGENTS.md"), warn)`. *(callee intent: Where a write to `file` goes so that a link there stays: the file its links lead to; nothing, with a warning, when that is outside `root`.)*
2. **If** `!file`:
   1. Returns `undefined`.
3. Sets `previous` to `fs.existsSync(file) ? fs.readFileSync(file, "utf8") : ""`.
4. Sets `flat` to `(text: string) => text.trim().replace(/\r\n/g, "\n")`.
5. **If** `!previous.includes(AGENTS_START) && !previous.includes(AGENTS_END) && flat(prev…`:
   1. Sets `have` to `new Set(headingLines(previous))`.
   2. Stores as `[title, ...sections]`: Calls `headingLines(procedure)`. *(callee intent: The lines a Markdown document heads its sections with, as written: its title and each `## ` heading.)*
   3. **If** `(title?.startsWith("# ") && have.has(title)) || sections.filter((line) => have.…`:
      1. Calls `warn(copies ? `AGENTS.md and CLAUDE.md, which copies it, hold Vibestack's instructions …`.
      2. Returns `"unmarked"`.
6. Returns `updateMarkedBlock(file, AGENTS_START, AGENTS_END, procedure, dryRun, prospect, path.join(…`.

<details>
<summary>Details & Provenance (`upgrade.ts:L399-L415`, status: explained)</summary>

- Raw return type: `"updated" | "unmarked" | undefined`
- Source span: `packages/vibestack/src/upgrade.ts:399-415` (offsets `19386..20804`, hash `9527752b64a1`)

</details>

### `claudeMdCopiesAgents` (function)

- **Author intent (jsdoc):** Whether CLAUDE.md is a file of the project's own that copies AGENTS.md, but for Vibestack's marked block, which either may lack or hold in an older form, or but for the marker lines alone, which one of them may have gained.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `claude`: Calls `path.join(root, "CLAUDE.md")`.
2. Stores as `agents`: Calls `path.join(root, "AGENTS.md")`.
3. **If** `!fs.lstatSync(claude, { throwIfNoEntry: false })?.isFile() || !fs.existsSync(ag…`:
   1. Returns `false`.
4. Sets `bare` to `(file: string) => fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n").replace(/<!-…`.
5. Stores as `text`: Calls `bare(claude)`.
6. Returns `(text !== "" && text === bare(agents)) || (withoutMarkers(fs.readFileSync(claude, "utf8")…`.

<details>
<summary>Details & Provenance (`upgrade.ts:L421-L428`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/upgrade.ts:421-428` (offsets `21044..21791`, hash `d25b949e0dc1`)

</details>

### `refreshClaudeMdCopy` (function)

- **Author intent (jsdoc):** CLAUDE.md, which copied AGENTS.md before Vibestack's block in it changed, made the copy again of AGENTS.md as it is or, given, as it will be; whether it changed, or would under `dryRun`.
- **Inputs:** `root: string`, `copies: boolean`, `dryRun: boolean`, `agentsText?: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!copies`:
   1. Returns `false`.
2. Stores as `claude`: Calls `path.join(root, "CLAUDE.md")`.
3. Sets `text` to `agentsText === undefined ? fs.readFileSync(path.join(root, "AGENTS.md")) : Buffer.f…`.
4. **If** `text.equals(fs.readFileSync(claude))`:
   1. Returns `false`.
5. **If** `!dryRun`:
   1. Calls `writeWhole(claude, text)`.
6. Returns `true`.

<details>
<summary>Details & Provenance (`upgrade.ts:L431-L438`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/upgrade.ts:431-438` (offsets `21987..22401`, hash `59e371c59760`)

</details>

### `claudeMdGenerated` (function)

- **Author intent (jsdoc):** Whether CLAUDE.md is what `link` makes, or nothing yet: the link to AGENTS.md, or a file that holds only its import.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `file`: Calls `path.join(root, "CLAUDE.md")`.
2. Stores as `entry`: Calls `fs.lstatSync(file, { throwIfNoEntry: false })`.
3. **If** `!entry`:
   1. Returns `true`.
4. **If** `pointsTo(file, path.join(root, "AGENTS.md"))`:
   1. Returns `true`.
5. Sets `text` to `entry.isFile() ? fs.readFileSync(file, "utf8").trim() : undefined`.
6. Returns `text === "" || text === "@AGENTS.md"`.

<details>
<summary>Details & Provenance (`upgrade.ts:L441-L448`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/upgrade.ts:441-448` (offsets `22527..22909`, hash `a99f4625ceb5`)

</details>

### `gitignoreEntriesFor` (exported function)

- **Inputs:** `root: string`, `explicitLang?: TargetLang`, `explicitMode?: VibestackMode`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `langs` to `new Set<TargetLang>()`.
2. **If** `explicitLang`:
   1. Calls `langs.add(explicitLang)`.
3. **If** `fs.existsSync(path.join(root, "vibestack.json"))`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `cfg`: Calls `loadConfig(root)`.
      2. Calls `langs.add(cfg.defaults.lang)`.
      3. **Loops (for-of)** over `const owner of Object.values(cfg.spec.ownerConfigs)`:
         1. **Loops (for-of)** over `const t of owner.targets`:
            1. Calls `langs.add(t)`.
      **On failure** (`any exception`): handles via `undefined`.
4. Stores as `hasAnchor`: Calls `fs.existsSync(path.join(root, "Anchor.toml"))`.
5. **If** `hasAnchor`:
   1. Calls `langs.add("solana")`.
6. **If** `fs.existsSync(path.join(root, "Cargo.toml")) && !hasAnchor`:
   1. Calls `langs.add("rust")`.
7. **If** `fs.existsSync(path.join(root, "pyproject.toml"))`:
   1. Calls `langs.add("python")`.
8. **If** `fs.existsSync(path.join(root, "foundry.toml"))`:
   1. Calls `langs.add("solidity")`.
9. **If** `fs.existsSync(path.join(root, "Package.swift"))`:
   1. Calls `langs.add("swift")`.
10. **If** `fs.existsSync(path.join(root, "build.gradle.kts")) || fs.existsSync(path.join(r…`:
   1. Calls `langs.add("kotlin")`.
11. Sets `isExplicitNonJs` to `explicitLang !== undefined && NON_JS_TARGETS.has(explicitLang)`.
12. Sets `isNonJsOnly` to `isExplicitNonJs || (langs.size > 0 && [...langs].every((lang) => NON_JS_TARGETS.has…`.
13. Sets `isSpecsOnly` to `explicitLang === "specs-only" || (langs.has("specs-only") && !langs.has("vibelang")…`.
14. Sets `isVibelangMode` to `explicitMode === undefined ? explicitLang === "vibelang" || (explicitLang === undef…`.
15. Sets `includeJs` to `langs.has("vibelang") || langs.has("ts") || (hasNodeManifest(root) && !isNonJsOnly)…`.
16. Sets `entries` to `[]`.
17. Sets `seen` to `new Set<string>()`.
18. Sets `add` to `(list: readonly string[]) => { for (const item of list) { if (!seen.has(item)) { se…`.
19. **If** `includeJs`:
   1. **If** `isVibelangMode`:
      1. Calls `add(JS_GITIGNORE_ENTRIES)`.
      **Otherwise:**
         1. Calls `add(["node_modules/", "dist/"])`.
         2. **If** `projectUsesVibelang(root)`:
            1. Calls `add([".vibe/"])`.
         3. **If** `fs.existsSync(path.join(root, "turbo.json"))`:
            1. Calls `add([".turbo/"])`.
         4. **If** `projectUsesAlchemy(root) || projectUsesWrangler(root)`:
            1. Calls `add([".alchemy/", ".wrangler/"])`.
         5. **If** `projectHasJsTests(root)`:
            1. Calls `add(["test/__traces__/"])`.
   **Otherwise:**
      1. **If** `isSpecsOnly && fs.existsSync(path.join(root, "package.json"))`:
         1. Calls `add(["node_modules/"])`.
20. **Loops (for-of)** over `const lang of ["rust", "python", "solidity", "solana", "swift",…`:
   1. **If** `langs.has(lang)`:
      1. Calls `add(TARGET_GITIGNORE_ENTRIES[lang])`.
21. Calls `add(UNIVERSAL_GITIGNORE_ENTRIES)`.
22. Returns `entries`.

<details>
<summary>Details & Provenance (`upgrade.ts:L477-L536`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/upgrade.ts:477-536` (offsets `24016..26799`, hash `f983f38f51bb`)

</details>

### `updateGitignore` (function)

- **Inputs:** `root: string`, `dryRun: boolean`, `warn: (message: string) => void`, `explicitLang?: TargetLang`, `explicitMode?: VibestackMode`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `file`: Calls `throughLinks(root, path.join(root, ".gitignore"), warn)`. *(callee intent: Where a write to `file` goes so that a link there stays: the file its links lead to; nothing, with a warning, when that is outside `root`.)*
2. **If** `!file`:
   1. Returns `false`.
3. Sets `previous` to `fs.existsSync(file) ? fs.readFileSync(file, "utf8") : ""`.
4. Stores as `start`: Calls `previous.indexOf(IGNORE_START)`.
5. Stores as `end`: Calls `previous.indexOf(IGNORE_END, start)`.
6. Sets `outside` to `new Set((start >= 0 && end > start ? previous.slice(0, start) + previous.slice(end …`.
7. Stores as `wanted`: Calls `gitignoreEntriesFor(root, explicitLang, explicitMode).filter((entry) => (entry !== "/CL…`.
8. Stores as `missing`: Calls `wanted.filter((entry) => !entry.startsWith("!") && !outside.has(entry))`.
9. Stores as `body`: Calls `wanted.filter((entry) => entry.startsWith("!") ? missing.length > 0 || !outside.has(ent…`.
10. **If** `start < 0 && !body.length`:
   1. Returns `false`.
11. **If** `start >= 0 && end > start && !body.length`:
   1. Sets `eol` to `previous.includes("\r\n") ? "\r\n" : "\n"`.
   2. Stores as `rest`: Calls ``${previous.slice(0, start).trimEnd()}${eol}${eol}${previous.slice(end + IGNORE_END.len…`.
   3. Sets `updated` to `rest ? `${rest}${eol}` : ""`.
   4. **If** `!dryRun`:
      1. Calls `writeWhole(file, updated)`.
   5. Returns `true`.
12. Returns result of: Calls `updateMarkedBlock(file, IGNORE_START, IGNORE_END, body.join("\n"), dryRun)`.

<details>
<summary>Details & Provenance (`upgrade.ts:L538-L557`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/upgrade.ts:538-557` (offsets `26801..28323`, hash `8f2f37faba7d`)

</details>

### `toolchainPins` (function)

- **Inputs:** `assets: PackageAssets`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Sets `pkg` to `assets.packageJson`.
2. Returns `{ ...(pkg.dependencies ?? {}), ...(pkg.peerDependencies ?? {}), ...(pkg.devDependencies ?…`.

<details>
<summary>Details & Provenance (`upgrade.ts:L559-L566`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/upgrade.ts:559-566` (offsets `28325..28608`, hash `31ab56168880`)

</details>

### `detectNonJsTarget` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `TargetLang | undefined`

**Execution sequence:**
1. Stores as `configPath`: Calls `path.join(root, "vibestack.json")`.
2. **If** `fs.existsSync(configPath)`:
   1. Stores as `config`: Calls `loadConfig(root)`.
   2. **If** `NON_JS_TARGETS.has(config.defaults.lang)`:
      1. Returns `config.defaults.lang`.
   3. Stores as `ownerConfigs`: Calls `Object.values(config.spec.ownerConfigs)`.
   4. **If** `ownerConfigs.length > 0 && ownerConfigs.every((owner) => NON_JS_TARGETS.has(own…`:
      1. Returns `ownerConfigs[0].lang`.
   5. Returns `undefined`.
3. **If** `fs.existsSync(path.join(root, "Anchor.toml"))`:
   1. Returns `"solana"`.
4. **If** `fs.existsSync(path.join(root, "foundry.toml"))`:
   1. Returns `"solidity"`.
5. **If** `!fs.existsSync(path.join(root, "package.json"))`:
   1. Returns result of: Calls `detectOwnerLang(root)`.
6. Returns `undefined`.

<details>
<summary>Details & Provenance (`upgrade.ts:L570-L588`, status: explained)</summary>

- Raw return type: `TargetLang | undefined`
- Source span: `packages/vibestack/src/upgrade.ts:570-588` (offsets `28730..29574`, hash `001fc207398a`)

</details>

### `hasNodeManifest` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `fs.existsSync(path.join(root, "package.json")) || fs.existsSync(path.join(root, "pnpm-wor…`.

<details>
<summary>Details & Provenance (`upgrade.ts:L590-L592`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/upgrade.ts:590-592` (offsets `29576..29741`, hash `a245d2fa4ea0`)

</details>

### `detectMode` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `VibestackMode`

**Execution sequence:**
1. **If** `fs.existsSync(path.join(root, "vibestack.json"))`:
   1. Returns `loadConfig(root).mode`.
2. Stores as `pkgFile`: Calls `path.join(root, "package.json")`.
3. Sets `pkg` to `fs.existsSync(pkgFile) ? JSON.parse(fs.readFileSync(pkgFile, "utf8")) as Record<str…`.
4. **If** `pkg.vibestack?.mode`:
   1. Returns `loadConfig(root).mode`.
5. Sets `allDeps` to `{ ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) }`.
6. **If** `"vibelang" in allDeps || "vibelang-runtime" in allDeps`:
   1. Returns `"vibelang"`.
7. Stores as `wsFile`: Calls `path.join(root, "pnpm-workspace.yaml")`.
8. **If** `fs.existsSync(wsFile) && /\bvibelang\b/.test(fs.readFileSync(wsFile, "utf8"))`:
   1. Returns `"vibelang"`.
9. Sets `hasExistingCode` to `fs.existsSync(path.join(root, "tsconfig.json")) || fs.existsSync(path.join(root, "s…`.
10. Returns `hasExistingCode ? "typescript" : "vibelang"`.

<details>
<summary>Details & Provenance (`upgrade.ts:L594-L605`, status: explained)</summary>

- Raw return type: `VibestackMode`
- Source span: `packages/vibestack/src/upgrade.ts:594-605` (offsets `29743..30597`, hash `a9507ed9052d`)

</details>

### `updatePostinstall` (function)

- **Inputs:** `scripts: Record<string, string>`
- **Contract (declared/inferred):** Returns `{ changed: boolean; value: string; }`

**Execution sequence:**
1. **If** `scripts["pnpm:devPreinstall"]?.includes("skill-links")`:
   1. Returns `{ changed: false, value: scripts.postinstall ?? "" }`.
2. Sets `current` to `scripts.postinstall ?? ""`.
3. **If** `current === "vibestack link" || /(?:^| && )vibestack link(?:$| && )/.test(curre…`:
   1. Returns `{ changed: false, value: current }`.
4. **If** `/^spec init(?:$| && )/.test(current)`:
   1. Returns `{ changed: true, value: current.replace(/^spec init/, "vibestack link") }`.
5. Returns `{ changed: true, value: current ? `${current} && vibestack link` : "vibestack link" }`.

<details>
<summary>Details & Provenance (`upgrade.ts:L607-L619`, status: explained)</summary>

- Raw return type: `{ changed: boolean; value: string; }`
- Source span: `packages/vibestack/src/upgrade.ts:607-619` (offsets `30599..31252`, hash `1112bede86aa`)

</details>

### `addMissingScripts` (function)

- **Inputs:** `json: Record<string, any>`, `mode: VibestackMode`, `isWorkspace: boolean`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `scripts` to `{ ...(json.scripts ?? {}) }`.
2. Sets `added` to `[]`.
3. Sets `coreScripts` to `[ ["check", "spec check"], ["gen", "spec gen"], ["accept", "spec accept"], ["new", …`.
4. **Loops (for-of)** over `const [name, cmd] of coreScripts`:
   1. Sets `existing` to `scripts[name]`.
   2. **If** `!existing`:
      1. Mutates state: scripts[name] = cmd.
      2. Calls `added.push(name)`.
      **Otherwise:**
         1. **If** `!new RegExp(String.raw`(?:^|[\s;&|(/])(?:spec|vibestack)(?:\.(?:[cm]?[jt]s|cmd|…`:
            1. Mutates state: scripts[`spec:${name}`] = cmd.
            2. Calls `added.push(`spec:${name}`)`.
5. **If** `mode === "vibelang"`:
   1. Sets `modeScripts` to `isWorkspace ? ([["dev", "spec studio"], ["test", "vitest run"]] as const) : ([["dev…`.
   2. **Loops (for-of)** over `const [name, cmd] of modeScripts`:
      1. **If** `!scripts[name] || (name === "test" && /no test specified/.test(scripts[name]))`:
         1. Mutates state: scripts[name] = cmd.
         2. Calls `added.push(name)`.
6. Stores as `post`: Calls `updatePostinstall(scripts)`.
7. **If** `post.changed`:
   1. Mutates state: scripts.postinstall = post.value.
   2. Calls `added.push("postinstall")`.
8. **If** `added.length`:
   1. Mutates state: json.scripts = scripts.
9. Returns `added`.

<details>
<summary>Details & Provenance (`upgrade.ts:L621-L659`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/upgrade.ts:621-659` (offsets `31254..32693`, hash `476d3fe8bead`)

</details>

### `initProject` (exported function)

- **Inputs:** `root: string`, `options: InitOptions`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `warn` to `options.warn ?? ((message: string) => console.warn(`note: ${message}`))`.
2. Stores as `assets`: Calls `resolvePackageAssets()`.
3. Sets `explicitLang` to `options.lang`.
4. Sets `nonJsLang` to `explicitLang !== undefined ? (NON_JS_TARGETS.has(explicitLang) ? explicitLang : und…`.
5. Sets `isNonJs` to `nonJsLang !== undefined`.
6. Sets `mode` to `options.mode ?? (explicitLang === "specs-only" ? "specs-only" : explicitLang === "t…`.
7. Sets `done` to `[]`.
8. Stores as `isWorkspace`: Calls `fs.existsSync(path.join(root, "pnpm-workspace.yaml"))`.
9. Stores as `configPath`: Calls `path.join(root, "vibestack.json")`.
10. Stores as `hasConfigFile`: Calls `fs.existsSync(configPath)`.
11. Sets `shouldWriteConfig` to `isNonJs || explicitLang !== undefined || mode !== "vibelang" || (options.exclude &&…`.
12. **If** `shouldWriteConfig`:
   1. Sets `existingRaw` to `hasConfigFile ? fs.readFileSync(configPath, "utf8") : undefined`.
   2. Sets `existing` to `existingRaw ? JSON.parse(existingRaw) : {}`.
   3. Sets `excludeBlock` to `options.exclude?.length ? { spec: { ...(existing.spec ?? {}), exclude: [...new Set(…`.
   4. Sets `nextConfig` to `undefined`.
   5. **If** `isNonJs`:
      1. Sets `writeMode` to `options.mode ? { mode: options.mode } : (nonJsLang === "specs-only" && (!hasConfigF…`.
      2. Sets `writeDefaults` to `nonJsLang !== "specs-only" && (!hasConfigFile || explicitLang !== undefined) ? { de…`.
      3. Mutates state: nextConfig = { ...existing, ...writeMode, ...writeDefaults, ...excludeBl….
      **Otherwise:**
         1. **If** `explicitLang === "ts" || explicitLang === "vibelang"`:
            1. Mutates state: nextConfig = { ...existing, mode, defaults: { ...(existing.defaults ?? {….
            **Otherwise:**
               1. Mutates state: nextConfig = { ...existing, mode, ...excludeBlock }.
   6. Sets `nextRaw` to ``${JSON.stringify(nextConfig, null, 2)}\n``.
   7. **If** `!hasConfigFile || existingRaw !== nextRaw`:
      1. Calls `writeWhole(configPath, nextRaw)`.
      2. Calls `done.push("vibestack.json")`.
13. Stores as `procedure`: Calls `agentsProcedureFor(root, assets, nonJsLang)`.
14. Stores as `claudeCopies`: Calls `claudeMdCopiesAgents(root)`. *(callee intent: Whether CLAUDE.md is a file of the project's own that copies AGENTS.md, but for Vibestack's marked block, which either may lack or hold in an older form, or but for the marker lines alone, which one of them may have gained.)*
15. **If** `procedure !== undefined && updateAgentsProcedure(root, procedure, false, warn, …`:
   1. Calls `done.push("AGENTS.md (Vibestack instructions)")`.
16. **If** `refreshClaudeMdCopy(root, claudeCopies)`:
   1. Calls `done.push("CLAUDE.md (copy of AGENTS.md)")`.
17. Stores as `skillFilter`: Calls `makeSkillFilter(root, isNonJs, mode)`.
18. Stores as `preExistingSkills`: Calls `existingSkillFiles(root)`.
19. Stores as `rawAgentAdded`: Calls `setupProjectAgents(root, warn)`.
20. Sets `agentAdded` to `[]`.
21. Sets `skillPrefix` to ``${SKILL_ROOT}/``.
22. **Loops (for-of)** over `const item of rawAgentAdded`:
   1. **If** `item.startsWith(skillPrefix)`:
      1. Stores as `rel`: Calls `item.slice(skillPrefix.length)`.
      2. **If** `!skillFilter(rel) && !preExistingSkills.has(item)`:
         1. Stores as `target`: Calls `path.join(root, item)`.
         2. Calls `fs.rmSync(target, { force: true })`.
         3. Calls `pruneEmptyDirs(root, path.dirname(target))`.
         4. **[Opaque expression]** `continue;` (`upgrade.ts:L733`).
   2. Calls `agentAdded.push(item)`.
23. **If** `agentAdded.length`:
   1. Calls `done.push(...agentAdded)`.
24. **If** `updateGitignore(root, false, warn, explicitLang, options.mode)`:
   1. Calls `done.push(".gitignore")`.
25. Stores as `managed`: Calls `collectManagedAssets(assets, skillFilter)`.
26. Stores as `specTarget`: Calls `path.join(root, "SPEC.md")`.
27. **If** `!fs.lstatSync(specTarget, { throwIfNoEntry: false }) && managed.has("SPEC.md")`:
   1. Calls `writeWhole(specTarget, managed.get("SPEC.md")!)`.
   2. Calls `done.push("SPEC.md")`.
28. **If** `fs.lstatSync(path.join(root, ".agents"), { throwIfNoEntry: false })?.isDirector…`:
   1. Stores as `prevManifest`: Calls `readManifest(root)`.
   2. Sets `manifestFiles` to `{ ...(prevManifest?.files ?? {}) }`.
   3. **Loops (for-of)** over `const [rel, content] of managed`:
      1. **If** `manifestFiles[rel]`:
         1. **[Opaque expression]** `continue;` (`upgrade.ts:L752`).
      2. Stores as `target`: Calls `path.join(root, rel)`.
      3. **If** `fs.existsSync(target) && fs.lstatSync(target).isFile() && fs.readFileSync(targe…`:
         1. Mutates state: manifestFiles[rel] = sha256(content).
   4. Sets `nextManifest` to `{ version: assets.version, files: manifestFiles }`.
   5. Sets `nextSorted` to `JSON.stringify({ version: nextManifest.version, files: Object.fromEntries(Object.en…`.
   6. Stores as `manifestFile`: Calls `path.join(root, MANIFEST_PATH)`.
   7. Sets `prevRaw` to `fs.existsSync(manifestFile) ? fs.readFileSync(manifestFile, "utf8") : undefined`.
   8. **If** `prevRaw !== nextSorted`:
      1. Calls `writeManifest(root, nextManifest)`.
      2. **If** `!prevManifest`:
         1. Calls `done.push(MANIFEST_PATH)`.
29. Sets `addIfMissing` to `(file: string, content: () => string) => { const target = path.join(root, file); if…`.
30. **If** `!isNonJs && mode === "vibelang"`:
   1. Calls `addIfMissing("tsconfig.json", () => JSON.stringify({ compilerOptions: { target: "es2023…`.
   2. Calls `addIfMissing("vitest.config.ts", () => VITEST_CONFIG)`.
31. Sets `specDir` to `loadConfig(root).spec.dir`.
32. **If** `!fs.existsSync(path.join(root, specDir))`:
   1. Calls `addIfMissing(`${specDir}/index.md`, () => "")`.
33. **If** `nonJsLang === "python"`:
   1. Sets `pkgSlug` to `path.basename(path.resolve(root)).toLowerCase().replace(/[^a-z0-9_-]+/g, "-").repla…`.
   2. Stores as `moduleName`: Calls `pkgSlug.replace(/[-_]+/g, "_")`.
   3. Sets `moduleDir` to `fs.existsSync(path.join(root, moduleName)) ? moduleName : `src/${moduleName}``.
   4. Calls `addIfMissing("pyproject.toml", () => [ "[build-system]", 'requires = ["hatchling"]', 'b…`.
   5. Calls `addIfMissing("pyrightconfig.json", () => `${JSON.stringify({ typeCheckingMode: "strict"…`.
   **Otherwise:**
      1. **If** `nonJsLang === "rust"`:
         1. Sets `crateSlug` to `path.basename(path.resolve(root)).toLowerCase().replace(/[^a-z0-9_-]+/g, "-").repla…`.
         2. Calls `addIfMissing("Cargo.toml", () => [ "[package]", `name = ${JSON.stringify(crateSlug)}`, …`.
         3. Calls `addIfMissing("rust-toolchain.toml", () => [ "[toolchain]", 'channel = "stable"', 'compo…`.
34. **If** `isNonJs`:
   1. Returns `done`.
35. Stores as `pkgFile`: Calls `path.join(root, "package.json")`.
36. Sets `json` to `fs.existsSync(pkgFile) ? JSON.parse(fs.readFileSync(pkgFile, "utf8")) : {}`.
37. Stores as `addedScripts`: Calls `addMissingScripts(json, mode, isWorkspace)`.
38. Sets `manifestChanged` to `addedScripts.length > 0`.
39. **If** `addedScripts.length`:
   1. Calls `done.push(`package.json scripts: ${addedScripts.join(", ")}`)`.
40. **If** `mode === "vibelang" && !isWorkspace`:
   1. Stores as `pins`: Calls `toolchainPins(assets)`.
   2. Sets `has` to `{ ...(json.dependencies ?? {}), ...(json.devDependencies ?? {}) }`.
   3. Stores as `missingDeps`: Calls `Object.fromEntries(VIBELANG_DEPS.filter((n) => !(n in has) && pins[n]).map((n) => [n, p…`.
   4. Stores as `missingDev`: Calls `Object.fromEntries(VIBELANG_DEV_DEPS.filter((n) => !(n in has) && pins[n]).map((n) => […`.
   5. Sets `needed` to `[...Object.keys(missingDeps), ...Object.keys(missingDev)]`.
   6. **If** `needed.length`:
      1. Mutates state: json.dependencies = { ...(json.dependencies ?? {}), ...missingDeps }.
      2. Mutates state: json.devDependencies = { ...(json.devDependencies ?? {}), ...missingDev }.
      3. **If** `pins["@effect/platform-node"]`:
         1. Mutates state: json.pnpm = { ...(json.pnpm ?? {}), overrides: { "@effect/platform-node….
      4. Mutates state: manifestChanged = true.
      5. Calls `done.push(`package.json VibeLang toolchain: ${needed.join(", ")} (run pnpm install)`)`.
41. **If** `json.packageManager === undefined`:
   1. Mutates state: json.packageManager = "pnpm@10.24.0".
   2. Mutates state: manifestChanged = true.
   3. Calls `done.push("package.json packageManager: pnpm@10.24.0")`.
42. **If** `json.engines?.node === undefined`:
   1. Mutates state: json.engines = { ...(json.engines ?? {}), node: `>=${MIN_NODE}` }.
   2. Mutates state: manifestChanged = true.
   3. Calls `done.push(`package.json engines.node: >=${MIN_NODE}`)`.
43. **If** `json.type === undefined`:
   1. Mutates state: json.type = "module".
   2. Mutates state: manifestChanged = true.
   3. Calls `done.push('package.json "type": "module"')`.
   **Otherwise:**
      1. **If** `json.type !== "module"`:
         1. Calls `warn(`package.json: "type" is ${JSON.stringify(json.type)}; ES imports in src/ and test…`.
44. **If** `manifestChanged`:
   1. Calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.
45. Returns `done`.

<details>
<summary>Details & Provenance (`upgrade.ts:L661-L884`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/upgrade.ts:661-884` (offsets `32695..43077`, hash `37c0b1db9f08`)

</details>

### `resolveLocalPackage` (function)

- **Inputs:** `root: string`, `fromPath: string`
- **Contract (declared/inferred):** Returns `{ spec: string; dir?: string; }`

**Execution sequence:**
1. Stores as `resolved`: Calls `path.resolve(root, fromPath)`.
2. **If** `!fs.existsSync(resolved)`:
   1. **Throws** `new Error(`--from path does not exist: ${resolved}`)`.
3. **If** `fs.statSync(resolved).isFile()`:
   1. Returns `{ spec: `file:${path.relative(root, resolved).split(path.sep).join("/") || resolved}` }`.
4. Stores as `nestedPkg`: Calls `path.join(resolved, "packages", "vibestack")`.
5. Sets `pkgDir` to `fs.existsSync(path.join(nestedPkg, "package.json")) ? nestedPkg : resolved`.
6. **If** `!fs.existsSync(path.join(pkgDir, "package.json"))`:
   1. **Throws** `new Error(`--from directory does not contain a vibestack package.json: ${resolv…`.
7. Stores as `rel`: Calls `path.relative(root, pkgDir).split(path.sep).join("/")`.
8. Returns `{ spec: `file:${rel.startsWith(".") ? rel : `./${rel}`}`, dir: pkgDir }`.

<details>
<summary>Details & Provenance (`upgrade.ts:L886-L897`, status: explained)</summary>

- Raw return type: `{ spec: string; dir?: string; }`
- Source span: `packages/vibestack/src/upgrade.ts:886-897` (offsets `43079..43919`, hash `6dcf9aaa9417`)

</details>

### `isCatalogAllowedVersion` (function)

- **Inputs:** `spec: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `!/^(?:file:|link:|workspace:|https?:|git\+|git:|github:)/i.test(spec)`.

<details>
<summary>Details & Provenance (`upgrade.ts:L899-L901`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/upgrade.ts:899-901` (offsets `43921..44060`, hash `79869496c5de`)

</details>

### `formatYamlScalar` (function)

- **Inputs:** `value: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `/[:\s#"'{}[\],&*?|>!%@`]/.test(value) ? JSON.stringify(value) : value`.

<details>
<summary>Details & Provenance (`upgrade.ts:L903-L905`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/upgrade.ts:903-905` (offsets `44062..44194`, hash `6de293164779`)

</details>

### `yamlBlockKey` (function)

- **Author intent (jsdoc):** The key a top-level line of pnpm-workspace.yaml opens a block of indented lines with, a comment after it allowed; none for a key written with its value.
- **Inputs:** `line: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns `/^([A-Za-z0-9_-]+):\s*(?:#.*)?$/.exec(line)?.[1]`.

<details>
<summary>Details & Provenance (`upgrade.ts:L908`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/upgrade.ts:908-908` (offsets `44356..44444`, hash `5e3c4635a3c6`)

</details>

### `indentOf` (function)

- **Inputs:** `line: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `line.length - line.trimStart().length`.

<details>
<summary>Details & Provenance (`upgrade.ts:L913`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/upgrade.ts:913-913` (offsets `44676..44749`, hash `6172d976e46f`)

</details>

### `yamlBlock` (function)

- **Author intent (jsdoc):** The block of pnpm-workspace.yaml that holds `section`: a top-level block, and for `catalog` the default catalog, written as `catalog:` or under `catalogs:` as `default:`.
- **Inputs:** `lines: string[]`, `section: "catalog" | "overrides"`
- **Contract (declared/inferred):** Returns `YamlBlock | undefined`

**Execution sequence:**
1. Sets `top` to `(key: string) => { const header = lines.findIndex((line) => yamlBlockKey(line) === …`.
2. Stores as `block`: Calls `top(section)`.
3. Sets `named` to `!block && section === "catalog" ? top("catalogs") : undefined`.
4. **If** `!named`:
   1. Returns `block`.
5. **Loops (for)** over `let header = named.header + 1; header < named.end; header++`:
   1. Stores as `head`: Calls `/^(\s+)["']?default["']?:\s*(?:#.*)?$/.exec(lines[header]!)`.
   2. **If** `!head`:
      1. **[Opaque expression]** `continue;` (`upgrade.ts:L929`).
   3. Sets `end` to `header + 1`.
   4. **Loops (while)** over `end < named.end && (!lines[end]!.trim() || lines[end]!.trim…`:
      1. Mutates state: Increments `end`.
   5. Returns `{ header, end, parent: named.header }`.
6. Returns `undefined`.

<details>
<summary>Details & Provenance (`upgrade.ts:L916-L935`, status: explained)</summary>

- Raw return type: `YamlBlock | undefined`
- Source span: `packages/vibestack/src/upgrade.ts:916-935` (offsets `44929..45855`, hash `988ee427326b`)

</details>

### `flowEntries` (function)

- **Author intent (jsdoc):** The entries of a YAML flow mapping on one line, as `{a: ^1, "b": 2}`, each key and value as written; none when it is not one, or nests another.
- **Inputs:** `map: string`
- **Contract (declared/inferred):** Returns `[string, string][] | undefined`

**Execution sequence:**
1. Sets `inner` to `/^\{(.*)\}$/.exec(map.trim())?.[1]`.
2. **If** `inner === undefined || /[{}[\]]/.test(inner.replace(/"[^"]*"|'[^']*'/g, ""))`:
   1. Returns `undefined`.
3. Stores as `items`: Calls `(inner.match(/(?:"[^"]*"|'[^']*'|[^,])+/g) ?? []).map((item) => item.trim()).filter(Boo…`.
4. Stores as `entries`: Calls `items.map((item) => /^("[^"]*"|'[^']*'|[^"'\s:][^:]*?)\s*:\s+(\S.*)$/.exec(item))`.
5. Returns `entries.every(Boolean) ? entries.map((entry) => [entry![1]!, entry![2]!.trim()]) : undefi…`.

<details>
<summary>Details & Provenance (`upgrade.ts:L938-L944`, status: explained)</summary>

- Raw return type: `[string, string][] | undefined`
- Source span: `packages/vibestack/src/upgrade.ts:938-944` (offsets `46008..46545`, hash `bf163fe60600`)

</details>

### `blockStyleCatalog` (function)

- **Author intent (jsdoc):** pnpm-workspace.yaml with its default catalog, when written as a flow mapping on one line (`catalog: {}`, or `default: {vibestack: ^0.3.0}` under `catalogs:`), rewritten as a block of indented lines that the pins are edited in; none when it is written in another way that cannot be edited, as a flow mapping across lines.
- **Inputs:** `content: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `eol` to `content.includes("\r\n") ? "\r\n" : "\n"`.
2. Stores as `lines`: Calls `content.split(/\r?\n/)`.
3. Sets `expand` to `(at: number, indent: string, key: string, map: string) => { const entries = flowEnt…`.
4. Sets `flow` to `(line: string, key: string) => new RegExp(`^(\\s*)(["']?${key}["']?):[ \\t]+([^#\\s…`.
5. Stores as `top`: Calls `lines.findIndex((line) => flow(line, "catalog") !== null && !/^\s/.test(line))`.
6. **If** `top >= 0`:
   1. Stores as `[, indent, key, map]`: Calls `flow(lines[top]!, "catalog")`.
   2. Returns `expand(top, indent!, key!, map!) ? lines.join(eol) : undefined`.
7. Stores as `named`: Calls `lines.findIndex((line) => /^catalogs:/.test(line))`.
8. **If** `named < 0`:
   1. Returns `content`.
9. Stores as `inline`: Calls `flow(lines[named]!, "catalogs")`.
10. **If** `inline`:
   1. Returns `/(?:^|[{,\s])["']?default["']?\s*:/.test(inline[3]!) ? undefined : content`.
11. Stores as `body`: Calls `lines.slice(named + 1).findIndex((line) => /^[^\s#]/.test(line))`.
12. Stores as `children`: Calls `lines.slice(named + 1, body < 0 ? undefined : named + 1 + body).filter((line) => line.t…`.
13. Sets `depth` to `children.length ? indentOf(children[0]!) : 0`.
14. Stores as `at`: Calls `lines.findIndex((line, i) => i > named && (body < 0 || i <= named + body) && indentOf(l…`.
15. **If** `at < 0`:
   1. Returns `content`.
16. Stores as `[, indent, key, map]`: Calls `flow(lines[at]!, "default")`.
17. Returns `expand(at, indent!, key!, map!) ? lines.join(eol) : undefined`.

<details>
<summary>Details & Provenance (`upgrade.ts:L951-L974`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/upgrade.ts:951-974` (offsets `46885..48555`, hash `41989a0f1b12`)

</details>

### `catalogName` (function)

- **Author intent (jsdoc):** How a change to pnpm-workspace.yaml's default catalog is named: after the way the file writes it.
- **Inputs:** `content: string`
- **Contract (declared/inferred):** Returns `"catalog" | "catalogs.default"`

**Execution sequence:**
1. Returns `yamlBlock(content.split(/\r?\n/), "catalog")?.parent === undefined ? "catalog" : "catalog…`.

<details>
<summary>Details & Provenance (`upgrade.ts:L977`, status: explained)</summary>

- Raw return type: `"catalog" | "catalogs.default"`
- Source span: `packages/vibestack/src/upgrade.ts:977-977` (offsets `48662..48803`, hash `e5e87df0d480`)

</details>

### `replaceYamlPin` (function)

- **Inputs:** `content: string`, `section: "catalog" | "overrides"`, `pkg: string`, `nextValue: string | undefined`
- **Contract (declared/inferred):** Returns `{ text: string; changed: boolean; found: boolean; }`

**Execution sequence:**
1. Sets `eol` to `content.includes("\r\n") ? "\r\n" : "\n"`.
2. Stores as `lines`: Calls `content.split(/\r?\n/)`.
3. Stores as `escaped`: Calls `pkg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")`.
4. Sets `keyPattern` to `new RegExp(`^(\\s+)(["']?${escaped}["']?):\\s*(.+?)\\s*$`)`.
5. Stores as `block`: Calls `yamlBlock(lines, section)`. *(callee intent: The block of pnpm-workspace.yaml that holds `section`: a top-level block, and for `catalog` the default catalog, written as `catalog:` or under `catalogs:` as `default:`.)*
6. Sets `at` to `block ? lines.findIndex((line, i) => i > block.header && i < block.end && keyPatter…`.
7. **If** `!block || at < 0`:
   1. Returns `{ text: content, changed: false, found: false }`.
8. Stores as `match`: Calls `keyPattern.exec(lines[at]!)`.
9. **If** `nextValue !== undefined`:
   1. **If** `match[3]!.replace(/\s+#.*$/, "").replace(/^["']|["']$/g, "") === nextValue`:
      1. Returns `{ text: content, changed: false, found: true }`.
   2. Mutates state: lines[at] = `${match[1]}${match[2]}: ${formatYamlScalar(nextValue)}`.
   3. Returns `{ text: lines.join(eol), changed: true, found: true }`.
10. Calls `lines.splice(at, 1)`.
11. Sets `hasEntry` to `(header: number) => { for (let j = header + 1; j < lines.length && !/^[^\s#]/.test(…`.
12. Sets `removeTop` to `(header: number) => { lines.splice(header, 1); if (header > 0 && lines[header - 1]?…`.
13. **If** `!hasEntry(block.header)`:
   1. **If** `block.parent === undefined`:
      1. Calls `removeTop(block.header)`.
      **Otherwise:**
         1. Calls `lines.splice(block.header, 1)`.
         2. **If** `!hasEntry(block.parent)`:
            1. Calls `removeTop(block.parent)`.
14. Returns `{ text: lines.join(eol), changed: true, found: true }`.

<details>
<summary>Details & Provenance (`upgrade.ts:L979-L1013`, status: explained)</summary>

- Raw return type: `{ text: string; changed: boolean; found: boolean; }`
- Source span: `packages/vibestack/src/upgrade.ts:979-1013` (offsets `48805..50732`, hash `bdc55b1ac15b`)

</details>

### `addYamlPin` (function)

- **Author intent (jsdoc):** `content` with `pkg: value` under `section`, added at the section's end, or in a new section at the file's end, when the section names no `pkg`; none when the section is there but not as a block of indented lines, as `overrides: {}` is.
- **Inputs:** `content: string`, `section: "catalog" | "overrides"`, `pkg: string`, `value: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `replaceYamlPin(content, section, pkg, undefined).found`:
   1. Returns `content`.
2. Sets `eol` to `content.includes("\r\n") ? "\r\n" : "\n"`.
3. Stores as `lines`: Calls `content.split(/\r?\n/)`.
4. Stores as `block`: Calls `yamlBlock(lines, section)`. *(callee intent: The block of pnpm-workspace.yaml that holds `section`: a top-level block, and for `catalog` the default catalog, written as `catalog:` or under `catalogs:` as `default:`.)*
5. Sets `entry` to `(indent: string) => `${indent}${formatYamlScalar(pkg)}: ${formatYamlScalar(value)}``.
6. **If** `!block && lines.some((line) => line.startsWith(`${section}:`))`:
   1. Returns `undefined`.
7. **If** `!block`:
   1. Returns ``${content.trimEnd()}${eol}${eol}${section}:${eol}${entry(" ")}${eol}``.
8. Sets `end` to `block.end`.
9. **Loops (while)** over `end > block.header + 1 && !lines[end - 1]!.trim()`:
   1. Mutates state: Decrements `end`.
10. Stores as `first`: Calls `lines.slice(block.header + 1, end).find((line) => /^\s+[^#\s]/.test(line))`.
11. Calls `lines.splice(end, 0, entry(first ? /^\s+/.exec(first)![0] : " ".repeat(indentOf(lines[b…`.
12. Returns result of: Calls `lines.join(eol)`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1019-L1032`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/upgrade.ts:1019-1032` (offsets `50985..51927`, hash `471d076bb046`)

</details>

### `templateOverrides` (function)

- **Author intent (jsdoc):** The overrides of the starter template's pnpm-workspace.yaml, the one list of them.
- **Inputs:** `assets: PackageAssets`
- **Contract (declared/inferred):** Returns `(readonly [string, string])[]`

**Execution sequence:**
1. **If** `!fs.existsSync(assets.templateWorkspace)`:
   1. **Throws** `new Error(`Vibestack ${assets.version} has no ${assets.templateWorkspace}, the …`.
2. Sets `block` to `takeYamlBlock(fs.readFileSync(assets.templateWorkspace, "utf8").split(/\r?\n/), "ov…`.
3. Returns result of: Calls `block.flatMap((line) => { const pin = /^\s+["']?([^"':\s]+)["']?:\s*["']?([^"'\s#]+)/.e…`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1035-L1042`, status: explained)</summary>

- Raw return type: `(readonly [string, string])[]`
- Source span: `packages/vibestack/src/upgrade.ts:1035-1042` (offsets `52019..52612`, hash `6fe2204401e7`)

</details>

### `memberDirectories` (function)

- **Author intent (jsdoc):** Each workspace package directory as a path from the root, honoring pnpm-workspace.yaml / package.json workspaces.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `workspaceMemberDirs(root)`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1045-L1047`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/upgrade.ts:1045-1047` (offsets `52735..52825`, hash `f10a64340d34`)

</details>

### `memberSpec` (function)

- **Author intent (jsdoc):** `spec` as the package.json in `member` names it: a relative `file:` or `link:` path is read from the directory of the manifest that holds it.
- **Inputs:** `root: string`, `member: string`, `spec: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `local`: Calls `/^(file|link):(.+)$/.exec(spec)`.
2. **If** `!local || path.isAbsolute(local[2]!)`:
   1. Returns `spec`.
3. Stores as `rel`: Calls `path.relative(path.join(root, member), path.resolve(root, local[2]!)).split(path.sep).j…`.
4. Returns ``${local[1]}:${rel === "" ? "." : rel.startsWith(".") ? rel : `./${rel}`}``.

<details>
<summary>Details & Provenance (`upgrade.ts:L1050-L1055`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/upgrade.ts:1050-1055` (offsets `52976..53353`, hash `0733c4c1522c`)

</details>

### `rewriteMemberVibestackSpecs` (function)

- **Inputs:** `root: string`, `targetSpec: string`, `dryRun: boolean`, `bumped: string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Loops (for-of)** over `const member of memberDirectories(root)`:
   1. Stores as `pkgFile`: Calls `path.join(root, member, "package.json")`.
   2. Stores as `json`: Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))`.
   3. Stores as `spec`: Calls `memberSpec(root, member, targetSpec)`. *(callee intent: `spec` as the package.json in `member` names it: a relative `file:` or `link:` path is read from the directory of the manifest that holds it.)*
   4. Sets `changed` to `false`.
   5. **Loops (for-of)** over `const field of ["devDependencies", "dependencies"] as const`:
      1. **If** `json[field] && "vibestack" in json[field] && json[field].vibestack !== spec`:
         1. Mutates state: json[field].vibestack = spec.
         2. Mutates state: changed = true.
         3. Calls `bumped.push(`${member}/package.json ${field}.vibestack -> ${spec}`)`.
   6. **If** `changed && !dryRun`:
      1. Calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1057-L1072`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/upgrade.ts:1057-1072` (offsets `53355..54177`, hash `376e6998c012`)

</details>

### `fromDefaultCatalog` (function)

- **Author intent (jsdoc):** Whether a version is the default catalog's: `catalog:`, or `catalog:default`, its name.
- **Inputs:** `spec: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `spec === "catalog:" || spec === "catalog:default"`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1075`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/upgrade.ts:1075-1075` (offsets `54274..54370`, hash `ff5b96b5c137`)

</details>

### `referencesCatalog` (function)

- **Author intent (jsdoc):** Whether the root or a workspace package takes vibestack from the default catalog.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `[".", ...memberDirectories(root)].some((dir) => { try { const json = JSON.parse(fs.read…`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1078-L1087`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/upgrade.ts:1078-1087` (offsets `54461..54896`, hash `e6574c5a9c5f`)

</details>

### `bumpVibestackSpec` (function)

- **Inputs:** `root: string`, `targetSpec: string`, `dryRun: boolean`, `addIfMissing: boolean`, `warn: (message: string) => void`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `bumped` to `[]`.
2. Stores as `allowCatalog`: Calls `isCatalogAllowedVersion(targetSpec)`.
3. Stores as `wsFile`: Calls `path.join(root, "pnpm-workspace.yaml")`.
4. **If** `fs.existsSync(wsFile)`:
   1. Stores as `written`: Calls `fs.readFileSync(wsFile, "utf8")`.
   2. Stores as `blocked`: Calls `blockStyleCatalog(written)`. *(callee intent: pnpm-workspace.yaml with its default catalog, when written as a flow mapping on one line (`catalog: {}`, or `default: {vibestack: ^0.3.0}` under `catalogs:`), rewritten as a block of indented lines that the pins are edited in; none when it is written in another way that cannot be edited, as a flow mapping across lines.)*
   3. Sets `raw` to `blocked ?? written`.
   4. **If** `blocked === undefined && referencesCatalog(root)`:
      1. Calls `warn(`pnpm-workspace.yaml writes its default catalog in braces across lines or nested i…`.
      **Otherwise:**
         1. **If** `allowCatalog`:
            1. Stores as `updated`: Calls `replaceYamlPin(raw, "catalog", "vibestack", targetSpec)`.
            2. Sets `added` to `updated.found || !referencesCatalog(root) ? undefined : addYamlPin(raw, "catalog", …`.
            3. **If** `updated.found || added !== undefined`:
               1. **If** `updated.changed || added !== undefined`:
                  1. **If** `!dryRun`:
                     1. Calls `writeWhole(wsFile, added ?? updated.text)`.
                  2. Calls `bumped.push(`pnpm-workspace.yaml ${catalogName(raw)}.vibestack -> ${targetSpec}`)`.
               2. Returns `bumped`.
            **Otherwise:**
               1. Stores as `removed`: Calls `replaceYamlPin(raw, "catalog", "vibestack", undefined)`.
               2. **If** `removed.changed`:
                  1. **If** `!dryRun`:
                     1. Calls `writeWhole(wsFile, removed.text)`.
                  2. Calls `bumped.push(`pnpm-workspace.yaml ${catalogName(raw)}.vibestack removed`)`.
5. Stores as `pkgFile`: Calls `path.join(root, "package.json")`.
6. **If** `fs.existsSync(pkgFile)`:
   1. Stores as `json`: Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))`.
   2. Sets `updatedRoot` to `false`.
   3. **Loops (for-of)** over `const field of ["devDependencies", "dependencies"] as const`:
      1. **If** `json[field] && "vibestack" in json[field]`:
         1. **If** `!allowCatalog || !fromDefaultCatalog(json[field].vibestack)`:
            1. **If** `json[field].vibestack !== targetSpec`:
               1. Mutates state: json[field].vibestack = targetSpec.
               2. **If** `!dryRun`:
                  1. Calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.
               3. Calls `bumped.push(`package.json ${field}.vibestack -> ${targetSpec}`)`.
            2. Mutates state: updatedRoot = true.
            3. **[Opaque expression]** `break;` (`upgrade.ts:L1130`).
         2. Mutates state: updatedRoot = true.
         3. **[Opaque expression]** `break;` (`upgrade.ts:L1133`).
   4. **If** `!updatedRoot && addIfMissing`:
      1. Mutates state: json.devDependencies = { ...(json.devDependencies ?? {}), vibestack: targetSpec }.
      2. **If** `!dryRun`:
         1. Calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.
      3. Calls `bumped.push(`package.json devDependencies.vibestack -> ${targetSpec}`)`.
7. **If** `!allowCatalog && fs.existsSync(wsFile)`:
   1. Calls `rewriteMemberVibestackSpecs(root, targetSpec, dryRun, bumped)`.
8. Returns `bumped`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1089-L1146`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/upgrade.ts:1089-1146` (offsets `54898..57739`, hash `bc4dbc9fc53b`)

</details>

### `followsEffect` (function)

- **Author intent (jsdoc):** An override released with Effect at its version, which an upgrade keeps at the Effect it pins; the others are the project's to move.
- **Inputs:** `pkg: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns result of: Calls `pkg.startsWith("@effect/")`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1149`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/upgrade.ts:1149-1149` (offsets `57881..57947`, hash `339fd2c622fe`)

</details>

### `bumpStudioSpecIfDeclared` (function)

- **Inputs:** `root: string`, `targetVersion: string`, `dryRun: boolean`, `bumped: string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `bare` to `targetVersion.startsWith("v") ? targetVersion.slice(1) : targetVersion`.
2. **If** `!RELEASE_VERSION.test(bare)`:
   1. Returns `void`.
3. Stores as `studioSpec`: Calls `versionedReleaseTarballUrl("vibestack-studio", bare)`.
4. Sets `manifests` to `[path.join(root, "package.json"), ...memberDirectories(root).map((member) => path.j…`.
5. **Loops (for-of)** over `const pkgFile of manifests`:
   1. **If** `!fs.existsSync(pkgFile)`:
      1. **[Opaque expression]** `continue;` (`upgrade.ts:L1157`).
   2. Stores as `json`: Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))`.
   3. Sets `changed` to `false`.
   4. **Loops (for-of)** over `const field of ["devDependencies", "dependencies"] as const`:
      1. **If** `json[field] && "vibestack-studio" in json[field] && json[field]["vibestack-stud…`:
         1. Mutates state: json[field]["vibestack-studio"] = studioSpec.
         2. Mutates state: changed = true.
         3. Stores as `rel`: Calls `path.relative(root, pkgFile).split(path.sep).join("/")`.
         4. Calls `bumped.push(`${rel} ${field}.vibestack-studio -> ${studioSpec}`)`.
   5. **If** `changed && !dryRun`:
      1. Calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1151-L1170`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/upgrade.ts:1151-1170` (offsets `57949..59142`, hash `ce6096bcba4c`)

</details>

### `alignPackageJsonPins` (function)

- **Inputs:** `root: string`, `pkgFile: string`, `pins: Record<string, string>`, `dryRun: boolean`, `pinned: string[]`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!fs.existsSync(pkgFile)`:
   1. Returns `void`.
2. Stores as `json`: Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))`.
3. Stores as `rel`: Calls `path.relative(root, pkgFile).split(path.sep).join("/")`.
4. Sets `prefix` to `rel === "package.json" ? "" : `${rel} ``.
5. Sets `modified` to `false`.
6. **Loops (for-of)** over `const field of ["dependencies", "devDependencies"] as const`:
   1. **If** `!json[field]`:
      1. **[Opaque expression]** `continue;` (`upgrade.ts:L1179`).
   2. **Loops (for-of)** over `const pkg of ALIGNED_PINS`:
      1. Sets `cur` to `json[field][pkg]`.
      2. **If** `cur && !fromDefaultCatalog(cur) && pins[pkg] && cur !== pins[pkg]`:
         1. Mutates state: json[field][pkg] = pins[pkg].
         2. Mutates state: modified = true.
         3. Calls `pinned.push(`${prefix}${field}.${pkg} -> ${pins[pkg]}`)`.
7. **If** `modified && !dryRun`:
   1. Calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1172-L1190`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/upgrade.ts:1172-1190` (offsets `59144..60035`, hash `6c0d164c1516`)

</details>

### `alignToolchainPins` (function)

- **Inputs:** `root: string`, `assets: PackageAssets`, `dryRun: boolean`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `pins`: Calls `toolchainPins(assets)`.
2. Sets `pinned` to `[]`.
3. Stores as `wsFile`: Calls `path.join(root, "pnpm-workspace.yaml")`.
4. **If** `fs.existsSync(wsFile)`:
   1. Stores as `raw`: Calls `fs.readFileSync(wsFile, "utf8")`.
   2. Sets `modified` to `false`.
   3. **Loops (for-of)** over `const pkg of ALIGNED_PINS`:
      1. **If** `!pins[pkg]`:
         1. **[Opaque expression]** `continue;` (`upgrade.ts:L1200`).
      2. Stores as `next`: Calls `replaceYamlPin(raw, "catalog", pkg, pins[pkg])`.
      3. **If** `next.changed`:
         1. Mutates state: raw = next.text.
         2. Mutates state: modified = true.
         3. Calls `pinned.push(`${catalogName(raw)}.${pkg} -> ${pins[pkg]}`)`.
   4. **Loops (for-of)** over `const [pkg] of pins.effect ? templateOverrides(assets).filter(([…`:
      1. Stores as `next`: Calls `replaceYamlPin(raw, "overrides", pkg, pins.effect)`.
      2. **If** `next.changed`:
         1. Mutates state: raw = next.text.
         2. Mutates state: modified = true.
         3. Calls `pinned.push(`overrides.${pkg} -> ${pins.effect}`)`.
   5. **If** `modified && !dryRun`:
      1. Calls `writeWhole(wsFile, raw)`.
5. Calls `alignPackageJsonPins(root, path.join(root, "package.json"), pins, dryRun, pinned)`.
6. **If** `fs.existsSync(wsFile)`:
   1. **Loops (for-of)** over `const member of memberDirectories(root)`:
      1. Calls `alignPackageJsonPins(root, path.join(root, member, "package.json"), pins, dryRun, pinne…`.
7. Returns `pinned`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1192-L1225`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/upgrade.ts:1192-1225` (offsets `60037..61336`, hash `3075ec15c96b`)

</details>

### `takeYamlBlock` (function)

- **Author intent (jsdoc):** A top-level block of pnpm-workspace.yaml, taken out of `lines` with the blank line before it: where it stood and its indented lines.
- **Inputs:** `lines: string[]`, `key: string`
- **Contract (declared/inferred):** Returns `{ at: number; body: string[]; } | undefined`

**Execution sequence:**
1. Stores as `start`: Calls `lines.findIndex((line) => yamlBlockKey(line) === key)`.
2. **If** `start < 0`:
   1. Returns `undefined`.
3. Sets `end` to `start + 1`.
4. **Loops (while)** over `end < lines.length && (/^\s/.test(lines[end]) || lines[end]…`:
   1. Mutates state: Increments `end`.
5. **Loops (while)** over `end > start + 1 && lines[end - 1].trim() === ""`:
   1. Mutates state: Decrements `end`.
6. Sets `at` to `start > 0 && lines[start - 1].trim() === "" ? start - 1 : start`.
7. Returns `{ at, body: lines.splice(at, end - at).slice(start - at + 1) }`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1228-L1236`, status: explained)</summary>

- Raw return type: `{ at: number; body: string[]; } | undefined`
- Source span: `packages/vibestack/src/upgrade.ts:1228-1236` (offsets `61478..62015`, hash `9ba27829c419`)

</details>

### `yamlName` (function)

- **Inputs:** `line: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns `/^\s+(?:-\s+)?["']?([^"':\s]+)["']?/.exec(line)?.[1]`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1238`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/upgrade.ts:1238-1238` (offsets `62017..62105`, hash `0cea82b63461`)

</details>

### `builtDependencyLists` (function)

- **Author intent (jsdoc):** pnpm-workspace.yaml with an `allowBuilds:` map, which pnpm 10.24 ignores, rewritten as the lists it reads: a package allowed to build joins `onlyBuiltDependencies` and one refused joins `ignoredBuiltDependencies`, beside what those lists held.
- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `eol` to `raw.includes("\r\n") ? "\r\n" : "\n"`.
2. Stores as `lines`: Calls `raw.split(/\r?\n/)`.
3. **If** `!lines.some((line) => yamlBlockKey(line) === "allowBuilds")`:
   1. Returns `undefined`.
4. Sets `listed` to `(key: string) => (takeYamlBlock(lines, key)?.body ?? []).flatMap((line) => yamlName…`.
5. Sets `only` to `new Set(listed("onlyBuiltDependencies"))`.
6. Sets `ignored` to `new Set(listed("ignoredBuiltDependencies"))`.
7. Stores as `allow`: Calls `takeYamlBlock(lines, "allowBuilds")`. *(callee intent: A top-level block of pnpm-workspace.yaml, taken out of `lines` with the blank line before it: where it stood and its indented lines.)*
8. **Loops (for-of)** over `const line of allow.body`:
   1. Stores as `name`: Calls `yamlName(line)`.
   2. Sets `allowed` to `/:\s*(true|false)\s*$/.exec(line)?.[1]`.
   3. **If** `name && allowed`:
      1. Calls `(allowed === "true" ? only : ignored).add(name)`.
9. Sets `block` to `(key: string, names: Set<string>) => names.size ? ["", `${key}:`, ...[...names].sor…`.
10. Sets `lists` to `[...block("onlyBuiltDependencies", only), ...block("ignoredBuiltDependencies", igno…`.
11. Calls `lines.splice(allow.at, 0, ...(allow.at === 0 ? lists.slice(1) : lists))`.
12. Returns result of: Calls `lines.join(eol)`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1244-L1261`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/upgrade.ts:1244-1261` (offsets `62365..63463`, hash `adc3f41aafcb`)

</details>

### `repairWorkspaceRoot` (function)

- **Author intent (jsdoc):** What a workspace root made before 0.3.3 lacks, each change named: build permissions pnpm reads and, in VibeLang mode, the template's overrides it names no pin for and `vibelang-runtime`, which the root's generated `.effect.vibe` code imports. It only adds what is missing, so a second run changes nothing and a pin the root names stays. Overrides written other than as a block of indented lines are left as they are, with a warning naming what they lack.
- **Inputs:** `root: string`, `assets: PackageAssets`, `mode: VibestackMode`, `dryRun: boolean`, `warn: (message: string) => void`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `wsFile`: Calls `path.join(root, "pnpm-workspace.yaml")`.
2. Stores as `pkgFile`: Calls `path.join(root, "package.json")`.
3. **If** `!fs.existsSync(wsFile) || !fs.existsSync(pkgFile)`:
   1. Returns `[]`.
4. Sets `repaired` to `[]`.
5. Stores as `raw`: Calls `fs.readFileSync(wsFile, "utf8")`.
6. Sets `text` to `builtDependencyLists(raw) ?? raw`.
7. **If** `text !== raw`:
   1. Calls `repaired.push("pnpm-workspace.yaml allowBuilds -> onlyBuiltDependencies, ignoredBuiltDe…`.
8. Sets `unadded` to `[]`.
9. **Loops (for-of)** over `const [pkg, pin] of mode === "vibelang" ? templateOverrides(assets) :…`:
   1. Stores as `next`: Calls `addYamlPin(text, "overrides", pkg, pin)`. *(callee intent: `content` with `pkg: value` under `section`, added at the section's end, or in a new section at the file's end, when the section names no `pkg`; none when the section is there but not as a block of indented lines, as `overrides: {}` is.)*
   2. **If** `next === undefined`:
      1. Calls `unadded.push(`${pkg}: ${pin}`)`.
      **Otherwise:**
         1. **If** `next !== text`:
            1. Calls `repaired.push(`pnpm-workspace.yaml overrides.${pkg} -> ${pin}`)`.
   3. Mutates state: text = next ?? text.
10. **If** `unadded.length`:
   1. Calls `warn(`pnpm-workspace.yaml: overrides is not a block of indented lines, so it was left a…`.
11. **If** `text !== raw && !dryRun`:
   1. Calls `writeWhole(wsFile, text)`.
12. Stores as `json`: Calls `JSON.parse(fs.readFileSync(pkgFile, "utf8"))`.
13. Stores as `gen`: Calls `path.join(root, "gen")`.
14. Sets `generatesEffect` to `fs.existsSync(path.join(root, "spec")) || (fs.existsSync(gen) && fs.readdirSync(gen…`.
15. Sets `pin` to `replaceYamlPin(raw, "catalog", "vibelang-runtime", undefined).found ? "catalog:" : …`.
16. **If** `mode === "vibelang" && generatesEffect && pin && !("vibelang-runtime" in { ...j…`:
   1. Mutates state: json.devDependencies = { ...json.devDependencies, "vibelang-runtime": pin }.
   2. **If** `!dryRun`:
      1. Calls `writeWhole(pkgFile, JSON.stringify(json, null, 2) + "\n")`.
   3. Calls `repaired.push(`package.json devDependencies.vibelang-runtime -> ${pin}`)`.
17. Returns `repaired`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1272-L1299`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/upgrade.ts:1272-1299` (offsets `64118..66069`, hash `2e5b07eb1550`)

</details>

### `signOffNotice` (function)

- **Inputs:** `trees: string[]`, `nonJs: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `names`: Calls `trees.map((tree) => (tree === "." ? "this project" : tree))`.
2. Sets `one` to `names.length === 1`.
3. Sets `checkCmd` to `nonJs ? "vibestack check" : "pnpm check"`.
4. Sets `acceptCmd` to `nonJs ? "vibestack accept" : "pnpm accept"`.
5. Returns ``signOff now defaults to false: ${names.join(" and ")} ${one ? "records reviews in its" :…`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1303-L1309`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/upgrade.ts:1303-1309` (offsets `66233..67025`, hash `543def5706d0`)

</details>

### `releaseParts` (function)

- **Inputs:** `version: string`
- **Contract (declared/inferred):** Returns `number[]`

**Execution sequence:**
1. Returns result of: Calls `version.replace(/^v/, "").split(/[-+]/)[0].split(".").map(Number)`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1311`, status: explained)</summary>

- Raw return type: `number[]`
- Source span: `packages/vibestack/src/upgrade.ts:1311-1311` (offsets `67027..67135`, hash `e971f3869d2e`)

</details>

### `atMost` (function)

- **Inputs:** `version: string`, `limit: number[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `parts`: Calls `releaseParts(version)`.
2. Stores as `at`: Calls `limit.findIndex((part, i) => (parts[i] ?? 0) !== part)`.
3. Returns `at < 0 || (parts[at] ?? 0) < limit[at]`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1312-L1316`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/upgrade.ts:1312-1316` (offsets `67136..67350`, hash `aae17ec203fa`)

</details>

### `recordsReviewsUnchosen` (function)

- **Author intent (jsdoc):** The root, then each workspace package with a spec tree and a check of its own, that has reviews recorded in its ledger and names no `signOff`: a check there, without a sign-off, now records them itself. An unreadable configuration or ledger records none.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `[".", ...memberDirectories(root)].filter((tree) => { const at = path.join(root, tree); …`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1323-L1333`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/upgrade.ts:1323-1333` (offsets `67624..68032`, hash `ba82dc4179f5`)

</details>

### `pruneEmptyDirs` (function)

- **Inputs:** `root: string`, `startDir: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `dir` to `startDir`.
2. Stores as `stop`: Calls `path.join(root, ".agents")`.
3. **Loops (while)** over `dir.startsWith(stop + path.sep)`:
   1. **Runs protected scope** with failure handling:
      1. **If** `fs.readdirSync(dir).length > 0`:
         1. **[Opaque expression]** `break;` (`upgrade.ts:L1340`).
      2. Calls `fs.rmdirSync(dir)`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `break;` (`upgrade.ts:L1342`).
   2. Mutates state: dir = path.dirname(dir).

<details>
<summary>Details & Provenance (`upgrade.ts:L1335-L1345`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/upgrade.ts:1335-1345` (offsets `68034..68342`, hash `36075c0fa29f`)

</details>

### `resolveSafeManifestTarget` (function)

- **Inputs:** `root: string`, `rel: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `normalized`: Calls `rel.replaceAll("\\", "/")`.
2. **If** `!normalized || normalized.startsWith("/") || normalized.split("/").includes("..…`:
   1. Returns `undefined`.
3. Stores as `resolvedRoot`: Calls `path.resolve(root)`.
4. Stores as `target`: Calls `path.resolve(resolvedRoot, rel)`.
5. Stores as `relative`: Calls `path.relative(resolvedRoot, target)`.
6. **If** `!relative || relative.startsWith("..") || path.isAbsolute(relative)`:
   1. Returns `undefined`.
7. Returns `target`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1347-L1355`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/upgrade.ts:1347-1355` (offsets `68344..68843`, hash `65784bae029d`)

</details>

### `fetchAndExtractReleasePackage` (function)

- **Inputs:** `root: string`, `version: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ dir?: string; tempDir?: string; }>`

**Execution sequence:**
1. Stores as `localCandidate`: Calls `path.resolve(root, version)`.
2. **If** `fs.existsSync(localCandidate)`:
   1. Stores as `stat`: Calls `fs.statSync(localCandidate)`.
   2. **If** `stat.isDirectory()`:
      1. Stores as `local`: Calls `resolveLocalPackage(root, version)`.
      2. **If** `local.dir`:
         1. Returns `{ dir: local.dir }`.
   3. **If** `stat.isFile()`:
      1. Stores as `tempDir`: Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-upgrade-"))`.
      2. **Runs protected scope** with failure handling:
         1. Stores as `extracted`: Awaits `exec("tar", ["-xzf", localCandidate, "-C", tempDir], root)`.
         2. **If** `extracted.status !== 0 || extracted.stopped`:
            1. **Throws** `new Error(`failed to extract ${localCandidate}: ${extracted.stderr || extracted…`.
         3. Sets `pkgDir` to `fs.existsSync(path.join(tempDir, "package", "package.json")) ? path.join(tempDir, "…`.
         4. **If** `!fs.existsSync(path.join(pkgDir, "package.json"))`:
            1. **Throws** `new Error(`tarball ${localCandidate} does not contain a vibestack package.json`)`.
         5. Returns `{ dir: pkgDir, tempDir }`.
         **On failure** (`error (error)`):
            1. Calls `fs.rmSync(tempDir, { recursive: true, force: true })`.
            2. **Throws** `error`.
3. Stores as `currentAssets`: Calls `resolvePackageAssets()`.
4. Stores as `bare`: Calls `version.replace(/^v/, "")`.
5. **If** `RELEASE_VERSION.test(version) && bare === currentAssets.version`:
   1. Returns `{}`.
6. Stores as `spec`: Awaits `resolveReleaseSpec(version)`.
7. **If** `!/^https?:\/\//i.test(spec)`:
   1. **Throws** `new Error(`upgrade ${version}: unsupported release specifier on a non-Node repo…`.
8. Stores as `response`: Awaits `fetch(spec, { redirect: "follow", signal: AbortSignal.timeout(LATEST_RELEASE_TIMEOUT_MS…`.
9. **If** `!response.ok`:
   1. **Throws** `new Error(`failed to download Vibestack ${version} from ${spec}: HTTP ${respons…`.
10. Stores as `tempDir`: Calls `fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-upgrade-"))`.
11. **Runs protected scope** with failure handling:
   1. Stores as `tgzPath`: Calls `path.join(tempDir, "vibestack.tgz")`.
   2. Calls `fs.writeFileSync(tgzPath, Buffer.from(await response.arrayBuffer()))`.
   3. Stores as `extracted`: Awaits `exec("tar", ["-xzf", tgzPath, "-C", tempDir], root)`.
   4. **If** `extracted.status !== 0 || extracted.stopped`:
      1. **Throws** `new Error(`failed to extract ${spec}: ${extracted.stderr || extracted.stdout ||…`.
   5. Sets `pkgDir` to `fs.existsSync(path.join(tempDir, "package", "package.json")) ? path.join(tempDir, "…`.
   6. **If** `!fs.existsSync(path.join(pkgDir, "package.json"))`:
      1. **Throws** `new Error(`downloaded archive ${spec} does not contain a vibestack package.json…`.
   7. Returns `{ dir: pkgDir, tempDir }`.
   **On failure** (`error (error)`):
      1. Calls `fs.rmSync(tempDir, { recursive: true, force: true })`.
      2. **Throws** `error`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1357-L1416`, status: explained)</summary>

- Raw return type: `Promise<{ dir?: string; tempDir?: string; }>`
- Source span: `packages/vibestack/src/upgrade.ts:1357-1416` (offsets `68845..71894`, hash `cd0b6c28cca3`)

</details>

### `readHandedOffList` (function)

- **Inputs:** `envVar: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `raw` to `process.env[envVar]`.
2. **If** `!raw`:
   1. Returns `[]`.
3. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(raw)`.
   2. Returns `Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : []`.
   **On failure** (`any exception`):
      1. Returns `[]`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1418-L1427`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/upgrade.ts:1418-1427` (offsets `71896..72192`, hash `4e4f3eed2939`)

</details>

### `resolveInstalledEntry` (function)

- **Inputs:** `installedPkgDir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Loops (for-of)** over `const rel of ["dist/spec.js", "bin/spec.js", "src/spec.ts"]`:
   1. Stores as `candidate`: Calls `path.join(installedPkgDir, rel)`.
   2. **If** `fs.existsSync(candidate)`:
      1. Returns `candidate`.
2. Returns `undefined`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1429-L1435`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/upgrade.ts:1429-1435` (offsets `72194..72474`, hash `e07c246eb54a`)

</details>

### `updateCachedLatestAfterUpgrade` (function)

- **Inputs:** `version: string`, `upgradedToLatest: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `parsed`: Calls `parseSemver(version)`.
2. **If** `!parsed`:
   1. Returns `void`.
3. Stores as `cacheFile`: Calls `defaultVersionCachePath()`.
4. Stores as `existing`: Calls `readVersionCache(cacheFile)`.
5. Sets `existingParsed` to `existing?.latest ? parseSemver(existing.latest) : undefined`.
6. **If** `upgradedToLatest || !existingParsed || compareSemver(parsed, existingParsed) >=…`:
   1. Calls `writeVersionCache(cacheFile, { latest: parsed.raw, checkedAt: Date.now() })`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1437-L1446`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/upgrade.ts:1437-1446` (offsets `72476..72982`, hash `897dbd833153`)

</details>

### `upgradeProject` (exported function)

- **Inputs:** `root: string`, `options: UpgradeOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<UpgradeResult>`

**Execution sequence:**
1. Stores as `dryRun`: Calls `Boolean(options.dryRun)`.
2. Stores as `force`: Calls `Boolean(options.force)`.
3. Stores as `finish`: Calls `Boolean(options.finish)`.
4. Sets `warn` to `options.warn ?? ((message: string) => console.warn(`note: ${message}`))`.
5. Stores as `detected`: Calls `detectProjectVibestack(root)`.
6. **If** `detected.mode === "authoring"`:
   1. **Throws** `new Error("cannot run `vibestack upgrade` inside the Vibestack authoring reposi…`.
7. **If** `detected.mode === "vendored"`:
   1. **Throws** `new Error("this repository vendors Vibestack under vibestack/ instead of instal…`.
8. Stores as `prevManifest`: Calls `readManifest(root)`.
9. Sets `fromVersion` to `options.fromVersion ?? prevManifest?.version`.
10. Sets `bumped` to `finish ? readHandedOffList("VIBESTACK_UPGRADE_BUMPED") : []`.
11. Sets `handedOffPreRepaired` to `finish ? readHandedOffList("VIBESTACK_UPGRADE_PRE_REPAIRED") : []`.
12. Stores as `nonJsLang`: Calls `detectNonJsTarget(root)`.
13. Sets `isNonJs` to `nonJsLang !== undefined`.
14. Stores as `hasNode`: Calls `hasNodeManifest(root)`.
15. Sets `upgradedToLatest` to `!options.from && (!options.version || options.version === "latest")`.
16. Sets `localSourceDir` to `undefined`.
17. Sets `tempExtractDir` to `undefined`.
18. **Ensures cleanup afterwards** around:
   1. **If** `!finish`:
      1. **If** `options.from`:
         1. Stores as `local`: Calls `resolveLocalPackage(root, options.from)`.
         2. Mutates state: localSourceDir = local.dir.
         3. **If** `hasNode`:
            1. Calls `bumped.push(...bumpVibestackSpec(root, local.spec, dryRun, !isNonJs, warn))`.
         **Otherwise:**
            1. **If** `hasNode`:
               1. Stores as `spec`: Awaits `resolveReleaseSpec(options.version)`.
               2. Calls `bumped.push(...bumpVibestackSpec(root, spec, dryRun, !isNonJs, warn))`.
               3. Sets `versionFromSpec` to `/\/vibestack-([^/]+)\.tgz$/.exec(spec)?.[1]`.
               4. **If** `versionFromSpec`:
                  1. Calls `bumpStudioSpecIfDeclared(root, versionFromSpec, dryRun, bumped)`.
               **Otherwise:**
                  1. **If** `options.version`:
                     1. Stores as `fetched`: Awaits `fetchAndExtractReleasePackage(root, options.version)`.
                     2. Mutates state: localSourceDir = fetched.dir.
                     3. Mutates state: tempExtractDir = fetched.tempDir.
   2. Stores as `config`: Calls `loadConfig(root)`.
   3. Sets `needsRepair` to `!isNonJs && hasNode && (!fromVersion || atMost(fromVersion, UNREPAIRED_THROUGH))`.
   4. Stores as `preAssets`: Calls `resolvePackageAssets(localSourceDir)`.
   5. Sets `preRepaired` to `finish ? handedOffPreRepaired : (needsRepair ? repairWorkspaceRoot(root, preAssets,…`.
   6. **If** `!finish && !dryRun && (bumped.length > 0 || preRepaired.length > 0)`:
      1. Stores as `installed`: Awaits `exec("pnpm", ["install"], root)`.
      2. **If** `installed.status !== 0 || installed.stopped`:
         1. **Throws** `new Error(`pnpm install failed: ${installed.stderr || installed.stdout || insta…`.
   7. Stores as `installedPkgDir`: Calls `path.join(root, "node_modules", "vibestack")`.
   8. **If** `!finish && !dryRun && bumped.length > 0 && fs.existsSync(path.join(installedPkg…`:
      1. Stores as `currentPkgDir`: Calls `path.resolve(import.meta.dirname, "..")`.
      2. Stores as `installedReal`: Calls `fs.realpathSync(installedPkgDir)`.
      3. Sets `currentReal` to `fs.existsSync(currentPkgDir) ? fs.realpathSync(currentPkgDir) : currentPkgDir`.
      4. Sets `installedEntry` to `installedReal !== currentReal ? resolveInstalledEntry(installedPkgDir) : undefined`.
      5. **If** `installedEntry`:
         1. Sets `finishArgs` to `[ installedEntry, "upgrade", "--finish", ...(force ? ["--force"] : []), ...(fromVer…`.
         2. Stores as `handoff`: Calls `spawnSync(process.execPath, finishArgs, { cwd: root, stdio: "inherit", env: { ...proces…`.
         3. **If** `handoff.error`:
            1. **Throws** `handoff.error`.
         4. Stores as `installedPkg`: Calls `JSON.parse(fs.readFileSync(path.join(installedPkgDir, "package.json"), "utf8"))`.
         5. Returns `{ fromVersion, toVersion: installedPkg.version ?? preAssets.version, dryRun: false, hande…`.
   9. Sets `assetBase` to `localSourceDir ?? (fs.existsSync(path.join(installedPkgDir, "package.json")) ? inst…`.
   10. Stores as `assets`: Calls `resolvePackageAssets(assetBase)`.
   11. **If** `!hasNode && options.version && prevManifest?.version !== assets.version`:
      1. Calls `bumped.push(`vibestack -> ${assets.version}`)`.
   12. Sets `postRepaired` to `!dryRun && needsRepair ? repairWorkspaceRoot(root, assets, config.mode, false, warn…`.
   13. Sets `repaired` to `[...new Set([...preRepaired, ...postRepaired])]`.
   14. Stores as `skillFilter`: Calls `makeSkillFilter(root, isNonJs, config.mode)`.
   15. Stores as `managed`: Calls `collectManagedAssets(assets, skillFilter)`.
   16. Sets `prevFiles` to `prevManifest?.files ?? {}`.
   17. Sets `nextFiles` to `{}`.
   18. Sets `added` to `[]`.
   19. Sets `updated` to `[]`.
   20. Sets `removed` to `[]`.
   21. Sets `conflicts` to `[]`.
   22. **Loops (for-of)** over `const [rel, content] of managed`:
      1. Stores as `target`: Calls `resolveSafeManifestTarget(root, rel)`.
      2. **If** `!target`:
         1. **[Opaque expression]** `continue;` (`upgrade.ts:L1562`).
      3. Stores as `nextHash`: Calls `sha256(content)`.
      4. Sets `prevHash` to `prevFiles[rel]`.
      5. Stores as `stat`: Calls `fs.lstatSync(target, { throwIfNoEntry: false })`.
      6. **If** `!stat`:
         1. **If** `!dryRun`:
            1. Calls `writeWhole(target, content)`.
         2. Calls `added.push(rel)`.
         3. Mutates state: nextFiles[rel] = nextHash.
         4. **[Opaque expression]** `continue;` (`upgrade.ts:L1570`).
      7. **If** `!stat.isFile()`:
         1. Calls `conflicts.push(rel)`.
         2. **If** `prevHash`:
            1. Mutates state: nextFiles[rel] = prevHash.
         3. Calls `warn(`Preserved non-file ${rel} (expected a regular file)`)`.
         4. **[Opaque expression]** `continue;` (`upgrade.ts:L1576`).
      8. Stores as `currentHash`: Calls `sha256(fs.readFileSync(target))`.
      9. **If** `currentHash === nextHash`:
         1. Mutates state: nextFiles[rel] = nextHash.
         2. **[Opaque expression]** `continue;` (`upgrade.ts:L1581`).
      10. Sets `unmodified` to `prevHash !== undefined && currentHash === prevHash`.
      11. **If** `unmodified || force`:
         1. **If** `!dryRun`:
            1. Calls `writeWithHardLink(target, content, rel === ".agents/claude-settings.json" ? path.join(r…`.
         2. Calls `updated.push(rel)`.
         3. Mutates state: nextFiles[rel] = nextHash.
         **Otherwise:**
            1. Calls `conflicts.push(rel)`.
            2. **If** `prevHash`:
               1. Mutates state: nextFiles[rel] = prevHash.
            3. Calls `warn(`Preserved locally modified ${rel} (pass --force to overwrite)`)`.
   23. **Loops (for-of)** over `const [rel, prevHash] of Object.entries(prevFiles)`:
      1. **If** `managed.has(rel)`:
         1. **[Opaque expression]** `continue;` (`upgrade.ts:L1596`).
      2. Stores as `target`: Calls `resolveSafeManifestTarget(root, rel)`.
      3. **If** `!target`:
         1. Calls `warn(`Ignored unsafe manifest path ${rel}`)`.
         2. **[Opaque expression]** `continue;` (`upgrade.ts:L1600`).
      4. Stores as `stat`: Calls `fs.lstatSync(target, { throwIfNoEntry: false })`.
      5. **If** `!stat`:
         1. **[Opaque expression]** `continue;` (`upgrade.ts:L1603`).
      6. **If** `!stat.isFile()`:
         1. Calls `conflicts.push(`${rel} (obsolete upstream, non-file preserved)`)`.
         2. Mutates state: nextFiles[rel] = prevHash.
         3. Calls `warn(`Preserved non-file ${rel}`)`.
         4. **[Opaque expression]** `continue;` (`upgrade.ts:L1608`).
      7. Stores as `currentHash`: Calls `sha256(fs.readFileSync(target))`.
      8. **If** `currentHash === prevHash || force`:
         1. **If** `!dryRun`:
            1. Calls `fs.rmSync(target, { force: true })`.
            2. Calls `pruneEmptyDirs(root, path.dirname(target))`.
         2. Calls `removed.push(rel)`.
         **Otherwise:**
            1. Calls `conflicts.push(`${rel} (obsolete upstream, locally modified)`)`.
            2. Mutates state: nextFiles[rel] = prevHash.
            3. Calls `warn(`Preserved obsolete locally modified ${rel} (pass --force to remove)`)`.
   24. Stores as `procedure`: Calls `agentsProcedureFor(root, assets, nonJsLang)`.
   25. Stores as `claudeCopies`: Calls `claudeMdCopiesAgents(root)`. *(callee intent: Whether CLAUDE.md is a file of the project's own that copies AGENTS.md, but for Vibestack's marked block, which either may lack or hold in an older form, or but for the marker lines alone, which one of them may have gained.)*
   26. Sets `prospect` to `{}`.
   27. Sets `agents` to `procedure === undefined ? undefined : updateAgentsProcedure(root, procedure, dryRun…`.
   28. **If** `agents === "updated"`:
      1. Calls `updated.push("AGENTS.md (Vibestack instructions)")`.
   29. **If** `refreshClaudeMdCopy(root, claudeCopies, dryRun, prospect.text)`:
      1. Calls `updated.push("CLAUDE.md (copy of AGENTS.md)")`.
   30. **If** `agents === "unmarked"`:
      1. Calls `conflicts.push("AGENTS.md (Vibestack instructions without markers)")`.
   31. **If** `updateGitignore(root, dryRun, warn)`:
      1. Calls `updated.push(".gitignore")`.
   32. **If** `!dryRun && fs.lstatSync(path.join(root, SKILL_ROOT), { throwIfNoEntry: false })…`:
      1. Calls `updated.push(...linkAgentHooks(root, warn))`.
   33. **If** `!dryRun`:
      1. Calls `writeManifest(root, { version: assets.version, files: nextFiles })`.
   34. Sets `aligned` to `!isNonJs && hasNode && config.mode === "vibelang" ? alignToolchainPins(root, assets…`.
   35. **If** `!dryRun && (postRepaired.length > 0 || aligned.length > 0)`:
      1. Stores as `synced`: Awaits `exec("pnpm", ["install"], root)`.
      2. **If** `synced.status !== 0 || synced.stopped`:
         1. Calls `warn(`pnpm install after catalog pin update exited ${synced.status}`)`.
   36. Sets `unchosen` to `!fromVersion || atMost(fromVersion, SIGN_OFF_NOTICE_THROUGH) ? recordsReviewsUnchos…`.
   37. **If** `unchosen.length`:
      1. Calls `warn(signOffNotice(unchosen, isNonJs))`.
   38. **If** `!dryRun`:
      1. Calls `updateCachedLatestAfterUpgrade(assets.version, upgradedToLatest)`.
   39. Sets `linked` to `dryRun ? [] : linkProjectAgents(root, warn)`.
   40. Sets `doctorReport` to `dryRun ? undefined : await doctor(root)`.
   41. Returns `{ fromVersion, toVersion: assets.version, dryRun, bumped, added, updated, removed, confli…`.
   **Always afterwards (finally):**
      1. **If** `tempExtractDir`:
         1. Calls `fs.rmSync(tempExtractDir, { recursive: true, force: true })`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1448-L1668`, status: explained)</summary>

- Raw return type: `Promise<UpgradeResult>`
- Source span: `packages/vibestack/src/upgrade.ts:1448-1668` (offsets `72984..82871`, hash `97bbe288690d`)

</details>

### `linkAgents` (exported function)

- **Author intent (jsdoc):** `vibestack link`: the agents' links, after repairing a workspace root that a release before 0.3.3 made or last upgraded, which is where such a release's upgrade leaves it when it installs this one and pnpm runs the root's postinstall link. The install that follows a repair brings node_modules in step; the link it runs finds nothing left to repair.
- **Inputs:** `root: string`, `warn: (message: string) => void`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `assets`: Calls `resolvePackageAssets()`.
2. Stores as `manifest`: Calls `readManifest(root)`.
3. Sets `repaired` to `detectNonJsTarget(root) === undefined && hasNodeManifest(root) && manifest && atMos…`.
4. **If** `repaired.length > 0`:
   1. Calls `warn(`Vibestack ${assets.version} repaired ${repaired.join(", ")}; running pnpm install…`.
   2. Stores as `installed`: Calls `spawnSync("pnpm", ["install"], { cwd: root, stdio: "inherit", shell: process.platform =…`.
   3. **If** `installed.status !== 0`:
      1. Calls `warn(`pnpm install after that repair exited ${installed.status ?? installed.error?.mess…`.
5. Returns result of: Calls `linkProjectAgents(root, warn)`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1675-L1687`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/upgrade.ts:1675-1687` (offsets `83240..84072`, hash `5b50556f023a`)

</details>

### `formatUpgradeResult` (exported function)

- **Inputs:** `result: UpgradeResult`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `lines` to `[]`.
2. Sets `prefix` to `result.dryRun ? "[dry-run] " : ""`.
3. Calls `lines.push(`${prefix}vibestack upgrade ${result.fromVersion ? `${result.fromVersion} ->…`.
4. **If** `result.bumped.length`:
   1. Calls `lines.push(` bumped: ${result.bumped.join(", ")}`)`.
5. **If** `result.added.length`:
   1. Calls `lines.push(` added (${result.added.length}): ${result.added.join(", ")}`)`.
6. **If** `result.updated.length`:
   1. Calls `lines.push(` updated (${result.updated.length}): ${result.updated.join(", ")}`)`.
7. **If** `result.removed.length`:
   1. Calls `lines.push(` removed (${result.removed.length}): ${result.removed.join(", ")}`)`.
8. **If** `result.pinned.length`:
   1. Calls `lines.push(` aligned pins: ${result.pinned.join(", ")}`)`.
9. **If** `result.conflicts.length`:
   1. Calls `lines.push(` conflicts preserved (${result.conflicts.length}): ${result.conflicts.join(…`.
10. **If** `result.linked.length`:
   1. Calls `lines.push(` linked (${result.linked.length}): ${result.linked.join(", ")}`)`.
11. **If** `!result.bumped.length && !result.added.length && !result.updated.length && !res…`:
   1. Calls `lines.push(" everything is already up to date")`.
12. **If** `result.doctor`:
   1. Calls `lines.push("")`.
   2. Calls `lines.push(formatDoctorReport(result.doctor))`.
13. Returns result of: Calls `lines.join("\n")`.

<details>
<summary>Details & Provenance (`upgrade.ts:L1689-L1708`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/upgrade.ts:1689-1708` (offsets `84074..85418`, hash `190148f23fd7`)

</details>
