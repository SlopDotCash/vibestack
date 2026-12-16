# Module Specification: `skill-links.ts`

- **Source:** `packages/vibestack/src/skill-links.ts` (TypeScript, rev `8e1e05c60c61`)
- **Coverage:** 85 explained · 0 partial · 1 opaque (86 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `PackageAssets` | `pkgRoot: string`, `version: string`, `agentsMd: string`, `specMd: string`, `claudeSettings: string`, `templateWorkspace: string`, `skillsDirs: string[]`, `packageJson: Record<string, unknown>` | `skill-links.ts:L30-L40` |
| export type | `AgentHost` | keyof typeof AGENT_HOOKS | `skill-links.ts:L319` |
| type | `HookPlace` | NonNullable<ReturnType<typeof hookPlace>> | `skill-links.ts:L468` |

## Behaviors

### `isRecord` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`skill-links.ts:L6-L7`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/skill-links.ts:6-7` (offsets `153..295`, hash `933d63632be5`)

</details>

### `shellQuote` (exported function)

- **Author intent (jsdoc):** Single-quote a word for POSIX shells when it contains anything outside safe filename/flag characters.
- **Inputs:** `word: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `/^[\w@%+=:,./-]+$/.test(word) ? word : `'${word.replaceAll("'", "'\\''")}'``.

<details>
<summary>Details & Provenance (`skill-links.ts:L10`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/skill-links.ts:10-10` (offsets `406..536`, hash `5ad616136f69`)

</details>

### `SKILL_ROOT` (exported value)

- **Contract (declared/inferred):** Returns `".agents/skills"`

**Execution sequence:**
1. Sets `SKILL_ROOT` to `".agents/skills"`.

<details>
<summary>Details & Provenance (`skill-links.ts:L12`, status: explained)</summary>

- Raw return type: `".agents/skills"`
- Source span: `packages/vibestack/src/skill-links.ts:12-12` (offsets `538..581`, hash `ad351fe0dcde`)

</details>

### `vibestackCommand` (exported function)

- **Author intent (jsdoc):** A Vibestack command as every hint names it: through pnpm, since a project's `vibestack` is a dependency's bin and not on PATH.
- **Inputs:** `args: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``pnpm exec vibestack ${args}``.

<details>
<summary>Details & Provenance (`skill-links.ts:L15-L17`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/skill-links.ts:15-17` (offsets `717..815`, hash `92d7da83f4ee`)

</details>

### `WORKTREE_DIR` (exported value)

- **Author intent (jsdoc):** Where `vibestack worktrees add` puts a worktree, under the main worktree's root.
- **Contract (declared/inferred):** Returns `".worktrees"`

**Execution sequence:**
1. Sets `WORKTREE_DIR` to `".worktrees"`.

<details>
<summary>Details & Provenance (`skill-links.ts:L20`, status: explained)</summary>

- Raw return type: `".worktrees"`
- Source span: `packages/vibestack/src/skill-links.ts:20-20` (offsets `905..946`, hash `586c9a4db206`)

</details>

### `REGISTRY` (exported value)

- **Author intent (jsdoc):** The worktree registry, at the main worktree's root and ignored by git.
- **Contract (declared/inferred):** Returns `".worktrees.json"`

**Execution sequence:**
1. Sets `REGISTRY` to `".worktrees.json"`.

<details>
<summary>Details & Provenance (`skill-links.ts:L22`, status: explained)</summary>

- Raw return type: `".worktrees.json"`
- Source span: `packages/vibestack/src/skill-links.ts:22-22` (offsets `1025..1067`, hash `3fa2f5a1039b`)

</details>

### `TOOL_IGNORE_DIRS` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["gen", ".spec-cache", ".studio", "dist", ".vibe", ".cache", ".turbo", ".alchemy", ".wrangler", ".worktrees"]`

**Execution sequence:**
1. Sets `TOOL_IGNORE_DIRS` to `["gen", ".spec-cache", ".studio", "dist", ".vibe", ".cache", ".turbo", ".alchemy", …`.

<details>
<summary>Details & Provenance (`skill-links.ts:L23`, status: explained)</summary>

- Raw return type: `readonly ["gen", ".spec-cache", ".studio", "dist", ".vibe", ".cache", ".turbo", ".alchemy", ".wrangler", ".worktrees"]`
- Source span: `packages/vibestack/src/skill-links.ts:23-23` (offsets `1068..1219`, hash `d6b32224bbb0`)

</details>

### `GENERATED_AGENT_DIRECTORIES` (exported value)

- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `GENERATED_AGENT_DIRECTORIES` to `[".claude", ".codex", ".cursor", ".droid", ".factory", ".gemini", ".grok", ".grokbo…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L24`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/skill-links.ts:24-24` (offsets `1220..1366`, hash `0129d3650018`)

</details>

### `IN_REPO_WORKTREES` (exported value)

- **Author intent (jsdoc):** Where agents keep worktrees inside the repository, under the main worktree's root.
- **Contract (declared/inferred):** Returns `{ readonly claude: ".claude/worktrees"; readonly muse: ".muse/worktrees"; }`

**Execution sequence:**
1. Sets `IN_REPO_WORKTREES` to `{ claude: ".claude/worktrees", muse: ".muse/worktrees" }`.

<details>
<summary>Details & Provenance (`skill-links.ts:L26`, status: explained)</summary>

- Raw return type: `{ readonly claude: ".claude/worktrees"; readonly muse: ".muse/worktrees"; }`
- Source span: `packages/vibestack/src/skill-links.ts:26-26` (offsets `1457..1556`, hash `d7f046669b68`)

</details>

### `GENERATED_AGENT_IGNORES` (exported value)

- **Author intent (jsdoc):** What git ignores of the agents' directories: the links `link` makes, Claude Code's local settings, and the worktrees an agent keeps in the repository; never the project's own Claude Code settings, commands or instructions.
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `GENERATED_AGENT_IGNORES` to `["/.claude/skills", "/.claude/settings.json", "/.claude/settings.local.json", `/${I…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L28`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/skill-links.ts:28-28` (offsets `1787..2088`, hash `2fc12e5e84aa`)

</details>

### `resolvePackageAssets` (exported function)

- **Author intent (jsdoc):** Locate bundled Vibestack assets, checking `assets/` in the package first and falling back to the monorepo root in dev.
- **Inputs:** `basePkgDir: any`
- **Contract (declared/inferred):** Returns `PackageAssets`

**Execution sequence:**
1. Sets `pkgRoot` to `fs.existsSync(path.join(basePkgDir, "package.json")) ? basePkgDir : path.resolve(im…`.
2. Stores as `assetsDir`: Calls `path.join(pkgRoot, "assets")`.
3. Stores as `hasAssets`: Calls `fs.existsSync(assetsDir)`.
4. Sets `repoRoot` to `!hasAssets && path.basename(path.dirname(pkgRoot)) === "packages" ? path.resolve(pk…`.
5. Stores as `pkgJson`: Calls `JSON.parse(fs.readFileSync(path.join(pkgRoot, "package.json"), "utf8"))`.
6. Sets `pickFile` to `(inAssets: string, inRepo: string) => { const inAssetsPath = path.join(assetsDir, i…`.
7. Stores as `assetSkills`: Calls `path.join(assetsDir, "skills")`.
8. Stores as `pkgSkills`: Calls `path.join(pkgRoot, SKILL_ROOT)`.
9. Sets `repoSkills` to `repoRoot ? path.join(repoRoot, SKILL_ROOT) : undefined`.
10. Sets `skillsDirs` to `[]`.
11. **If** `hasAssets`:
   1. **If** `fs.existsSync(assetSkills)`:
      1. Calls `skillsDirs.push(assetSkills)`.
   **Otherwise:**
      1. **If** `repoSkills && fs.existsSync(repoSkills) && repoRoot !== pkgRoot`:
         1. Calls `skillsDirs.push(repoSkills)`.
      2. **If** `fs.existsSync(pkgSkills)`:
         1. Calls `skillsDirs.push(pkgSkills)`.
12. Returns `{ pkgRoot, version: typeof pkgJson.version === "string" ? pkgJson.version : "0.0.0", agen…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L43-L79`, status: explained)</summary>

- Raw return type: `PackageAssets`
- Source span: `packages/vibestack/src/skill-links.ts:43-79` (offsets `2559..4389`, hash `1e4eb878b375`)

</details>

### `availableDirectory` (function)

- **Inputs:** `directory: string`, `warn: (message: string) => void`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `entry`: Calls `fs.lstatSync(directory, { throwIfNoEntry: false })`.
2. **If** `!entry || entry.isDirectory()`:
   1. Returns `true`.
3. Calls `warn(`Preserved ${directory}. Expected a project directory.`)`.
4. Returns `false`.

<details>
<summary>Details & Provenance (`skill-links.ts:L81-L86`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/skill-links.ts:81-86` (offsets `4391..4682`, hash `419f2ac140ae`)

</details>

### `pointsTo` (exported function)

- **Inputs:** `destination: string`, `source: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `entry`: Calls `fs.lstatSync(destination, { bigint: true, throwIfNoEntry: false })`.
2. **If** `entry?.isSymbolicLink()`:
   1. Returns `path.resolve(path.dirname(destination), fs.readlinkSync(destination)) === source`.
3. Sets `target` to `entry?.isFile() && entry.nlink > 1n ? fs.statSync(source, { bigint: true, throwIfNo…`.
4. Returns `target !== undefined && target.ino === entry!.ino && target.dev === entry!.dev`.

<details>
<summary>Details & Provenance (`skill-links.ts:L88-L93`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/skill-links.ts:88-93` (offsets `4684..5180`, hash `643f75ec2fbd`)

</details>

### `copied` (function)

- **Inputs:** `destination: string`, `source: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `fs.lstatSync(destination, { throwIfNoEntry: false })?.isFile() === true && fs.statSync(so…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L95-L96`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/skill-links.ts:95-96` (offsets `5182..5445`, hash `8846aac20bf9`)

</details>

### `link` (function)

- **Inputs:** `source: string`, `destination: string`, `type: "dir" | "file"`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Calls `fs.symlinkSync(path.relative(path.dirname(destination), source), destination, type)`.
   **On failure** (`error (error)`):
      1. **If** `!(error instanceof Error && "code" in error && error.code === "EPERM")`:
         1. **Throws** `error`.
      2. **If** `type === "dir"`:
         1. Calls `fs.symlinkSync(source, destination, "junction")`.
         **Otherwise:**
            1. **Runs protected scope** with failure handling:
               1. Calls `fs.linkSync(source, destination)`.
               **On failure** (`any exception`):
                  1. Calls `fs.copyFileSync(source, destination, fs.constants.COPYFILE_EXCL)`.

<details>
<summary>Details & Provenance (`skill-links.ts:L98-L106`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/skill-links.ts:98-106` (offsets `5447..5937`, hash `ffd7613bb377`)

</details>

### `realPath` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.realpathSync(file)`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`skill-links.ts:L108`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/skill-links.ts:108-108` (offsets `5939..6044`, hash `c7110cbf2146`)

</details>

### `withoutMarkers` (exported function)

- **Author intent (jsdoc):** A Markdown text without the lines that mark Vibestack's block, its line endings made one and its ends trimmed: a copy that only one of two files marked is the same text.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `text.replace(/\r\n/g, "\n").split("\n").filter((line) => !/^<!-- vibestack:(?:start|end…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L111`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/skill-links.ts:111-111` (offsets `6223..6403`, hash `f6de88e9e4d9`)

</details>

### `holdsMarkedBlock` (exported function)

- **Author intent (jsdoc):** Whether a CLAUDE.md holds Vibestack's marked block, as one that copied AGENTS.md before AGENTS.md changed does.
- **Inputs:** `text: string | undefined`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `text !== undefined && MARKED_BLOCK.test(text)`.

<details>
<summary>Details & Provenance (`skill-links.ts:L117`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/skill-links.ts:117-117` (offsets `6697..6805`, hash `f629f46f0273`)

</details>

### `claudeMdReads` (exported function)

- **Author intent (jsdoc):** How the project's CLAUDE.md brings Claude Code the AGENTS.md beside it: it is absent, it reads it (a link to it, the file AGENTS.md links to, a copy of it, or a file that imports it), it is the project's own and does not, or it links elsewhere.
- **Inputs:** `project: string`
- **Contract (declared/inferred):** Returns `"own" | "absent" | "reads" | "elsewhere"`

**Execution sequence:**
1. Stores as `claude`: Calls `path.join(project, "CLAUDE.md")`.
2. Stores as `agents`: Calls `path.join(project, "AGENTS.md")`.
3. Stores as `entry`: Calls `fs.lstatSync(claude, { throwIfNoEntry: false })`.
4. **If** `!entry`:
   1. Returns `"absent"`.
5. Stores as `text`: Calls `readText(claude)`.
6. Stores as `agentsText`: Calls `readText(agents)`.
7. **If** `pointsTo(claude, agents) || (realPath(claude) !== undefined && realPath(claude)…`:
   1. Returns `"reads"`.
8. **If** `entry.isSymbolicLink()`:
   1. Stores as `target`: Calls `realPath(claude)`.
   2. Returns `text !== undefined && target !== undefined && importsAgentsMd(text, [path.dirname(target)…`.
9. Returns `text !== undefined && importsAgentsMd(text, [project], agents) ? "reads" : "own"`.

<details>
<summary>Details & Provenance (`skill-links.ts:L123-L136`, status: explained)</summary>

- Raw return type: `"own" | "absent" | "reads" | "elsewhere"`
- Source span: `packages/vibestack/src/skill-links.ts:123-136` (offsets `7066..7967`, hash `e9cadad2fa7c`)

</details>

### `claudeMdImportsOldBlock` (exported function)

- **Author intent (jsdoc):** Whether the project's CLAUDE.md is a file of its own that imports AGENTS.md but still holds an older copy of Vibestack's marked block, as init wrote one that copied AGENTS.md, so Claude Code reads both; a copy of AGENTS.md is upgrade's.
- **Inputs:** `project: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `claude`: Calls `path.join(project, "CLAUDE.md")`.
2. Sets `text` to `fs.lstatSync(claude, { throwIfNoEntry: false })?.isFile() ? readText(claude) : unde…`.
3. Stores as `agentsText`: Calls `readText(path.join(project, "AGENTS.md"))`.
4. Returns `holdsMarkedBlock(text) && agentsText !== undefined && realPath(claude) !== realPath(path.…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L142-L148`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/skill-links.ts:142-148` (offsets `8220..8733`, hash `8c106f9c7fd4`)

</details>

### `agentsImportFor` (exported function)

- **Author intent (jsdoc):** The import line that brings AGENTS.md into the file the project's CLAUDE.md links to, written from that file's directory.
- **Inputs:** `project: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `target`: Calls `realPath(path.join(project, "CLAUDE.md"))`.
2. Stores as `agents`: Calls `path.join(project, "AGENTS.md")`.
3. Returns ``@${target === undefined ? "AGENTS.md" : path.relative(path.dirname(target), realPath(age…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L151-L155`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/skill-links.ts:151-155` (offsets `8864..9177`, hash `d199c8c3c798`)

</details>

### `importsAgentsMd` (function)

- **Author intent (jsdoc):** Whether a CLAUDE.md imports AGENTS.md as Claude Code reads an import: `@` and a path naming an AGENTS.md that, from one of `bases`, is the project's, after a space or at a line's start, in a sentence or on its own line, outside code.
- **Inputs:** `text: string`, `bases: readonly string[]`, `agents: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `prose`: Calls `text.replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^ {0,3}\1[^\n]*$|(?![\s\S]))/gm, "…`.
2. Stores as `real`: Calls `realPath(agents)`.
3. Returns result of: Calls `[...prose.matchAll(/(?:^|\s)@((?:[^\s@()[\]]*\/)?AGENTS\.md)(?=$|\s|[.,;:!?)\]])/gm)] .…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L161-L166`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/skill-links.ts:161-166` (offsets `9427..9879`, hash `d7f8027643fc`)

</details>

### `linkProjectAgents` (exported function)

- **Author intent (jsdoc):** Fast, postinstall-safe symlink refresher (`vibestack link`). Creates/updates only gitignored local links for AI coding agents and CLAUDE.md. Never mutates package.json, .gitignore, or any tracked project file.
- **Inputs:** `project: string`, `warn: (message: string) => void`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `canonical`: Calls `path.join(project, SKILL_ROOT)`.
2. Sets `linked` to `[]`.
3. Sets `record` to `(file: string) => linked.push(path.relative(project, file).split(path.sep).join("/"…`.
4. **Defines helper** `ensureLink(source, destination, type, preserved)`:
   1. Sets `note` to `() => { if (preserved) warn(preserved); }`.
   2. Sets `holds` to `() => pointsTo(destination, source) || (type === "file" && copied(destination, sour…`.
   3. **If** `holds()`:
      1. Returns `void`.
   4. **If** `source === canonical && pointsTo(destination, path.join(project, ".claude/skill…`:
      1. Calls `fs.unlinkSync(destination)`.
   5. **If** `!fs.lstatSync(destination, { throwIfNoEntry: false })`:
      1. Stores as `parent`: Calls `path.dirname(destination)`.
      2. Calls `fs.mkdirSync(parent, { recursive: true })`.
      3. **Runs protected scope** with failure handling:
         1. Calls `link(source, destination, type)`.
         2. Calls `record(destination)`.
         **On failure** (`error (error)`):
            1. **If** `!(error instanceof Error && "code" in error && error.code === "EEXIST")`:
               1. **Throws** `error`.
            2. **If** `!holds()`:
               1. Calls `note()`.
      **Otherwise:**
         1. Calls `note()`.
5. **If** `fs.lstatSync(canonical, { throwIfNoEntry: false })?.isDirectory()`:
   1. Stores as `skills`: Calls `fs.readdirSync(canonical, { withFileTypes: true }) .filter((entry) => entry.isDirectory…`.
   2. Stores as `settingsPath`: Calls `path.join(project, ".agents/claude-settings.json")`.
   3. **Loops (for-of)** over `const agent of GENERATED_AGENT_DIRECTORIES`:
      1. Stores as `parent`: Calls `path.join(project, agent)`.
      2. **If** `!availableDirectory(parent, warn)`:
         1. **[Opaque expression]** `continue;` (`skill-links.ts:L204`).
      3. Stores as `destination`: Calls `path.join(parent, "skills")`.
      4. **If** `fs.lstatSync(destination, { throwIfNoEntry: false })?.isDirectory()`:
         1. **Loops (for-of)** over `const entry of fs.readdirSync(destination, { withFileTypes: true…`:
            1. Stores as `link`: Calls `path.join(destination, entry.name)`.
            2. Sets `target` to `entry.isSymbolicLink() ? path.resolve(destination, fs.readlinkSync(link)) : undefin…`.
            3. **If** `target && path.dirname(target) === canonical && !fs.existsSync(target)`:
               1. Calls `fs.unlinkSync(link)`.
         2. **Loops (for-of)** over `const name of skills`:
            1. Calls `ensureLink(path.join(canonical, name), path.join(destination, name), "dir")`.
         **Otherwise:**
            1. Calls `ensureLink(canonical, destination, "dir")`.
      5. **If** `agent === ".claude" && fs.existsSync(settingsPath)`:
         1. Stores as `own`: Calls `path.join(parent, "settings.json")`.
         2. Stores as `holds`: Calls `ownClaudeSettingsHold(project)`. *(callee intent: What the project's own .claude/settings.json holds of what .agents/claude-settings.json gives Claude Code: Vibestack's SessionStart entry and the guard for every guarded tool, and every deny and ask rule.)*
         3. Sets `missing` to `[...holds.hooks ? [] : [`Vibestack's hooks are in ${CLAUDE_LOCAL_SETTINGS}`], ...ho…`.
         4. Calls `ensureLink(settingsPath, own, "file", missing.length ? `Preserved ${own}, so ${missing.…`.
   4. **If** `!claudeSettingsGenerated(project) && !optedOut(project)`:
      1. Calls `linked.push(...editAgentHooks(project, warn, false, ["claude"], CLAUDE_LOCAL_SETTINGS))`.
6. Stores as `agentsFile`: Calls `path.join(project, "AGENTS.md")`.
7. Stores as `claudeFile`: Calls `path.join(project, "CLAUDE.md")`.
8. **If** `fs.existsSync(agentsFile)`:
   1. Stores as `existing`: Calls `fs.lstatSync(claudeFile, { throwIfNoEntry: false })`.
   2. **If** `!existing`:
      1. **Runs protected scope** with failure handling:
         1. Calls `link(agentsFile, claudeFile, "file")`.
         2. Calls `linked.push("CLAUDE.md")`.
         **On failure** (`error (error)`):
            1. **If** `!(error instanceof Error && "code" in error && error.code === "EEXIST")`:
               1. **Throws** `error`.
            2. **If** `!pointsTo(claudeFile, agentsFile)`:
               1. Calls `warn(`Preserved ${claudeFile}. Expected a link to AGENTS.md.`)`.
      **Otherwise:**
         1. **If** `existing.isSymbolicLink() && claudeMdReads(project) === "elsewhere"`:
            1. Calls `warn(`Preserved ${claudeFile}. Expected a link to AGENTS.md.`)`.
9. Calls `linked.push(...linkWorktreeHook(project))`.
10. Returns `linked`.

<details>
<summary>Details & Provenance (`skill-links.ts:L173-L243`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/skill-links.ts:173-243` (offsets `10108..14122`, hash `f8e74e483042`)

</details>

### `projectClaudeSettings` (exported function)

- **Author intent (jsdoc):** The Claude Code settings a project gets: the bundled permissions, less the rules for Vibestack's own directories, and the worktree hook.
- **Inputs:** `assets: PackageAssets`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `{ permissions, hooks }`: Calls `JSON.parse(fs.readFileSync(assets.claudeSettings, "utf8"))`.
2. Stores as `deny`: Calls `permissions.deny.filter((rule) => !/\/(?:vibestack|packages\/studio|template|examples)\…`.
3. Returns `JSON.stringify({ permissions: { ...permissions, deny }, ...(hooks ? { hooks } : {}) }, nu…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L246-L250`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/skill-links.ts:246-250` (offsets `14268..14735`, hash `3c09bd481cdc`)

</details>

### `quote` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``'${text.replaceAll("'", "'\\''")}'``.

<details>
<summary>Details & Provenance (`skill-links.ts:L264`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/skill-links.ts:264-264` (offsets `15562..15631`, hash `6b011ec5076e`)

</details>

### `throughLauncher` (function)

- **Author intent (jsdoc):** A shell line that runs the clone's launcher where there is one and never fails, so it is safe in any hook of any clone.
- **Inputs:** `args: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``f="$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null)/${LAUNCHER}"; [ …`.

<details>
<summary>Details & Provenance (`skill-links.ts:L267-L268`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/skill-links.ts:267-268` (offsets `15760..15928`, hash `fb5081931bb1`)

</details>

### `POST_CHECKOUT_LINE` (value)

- **Author intent (jsdoc):** What git runs after a checkout: the hook script's one line, the config hook's command, to which git appends `"$@"`, and the line for another tool's hook.
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `POST_CHECKOUT_LINE`: Calls `throughLauncher(`worktrees hook post-checkout "$@"`)`. *(callee intent: A shell line that runs the clone's launcher where there is one and never fails, so it is safe in any hook of any clone.)*

<details>
<summary>Details & Provenance (`skill-links.ts:L271`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/skill-links.ts:271-271` (offsets `16091..16171`, hash `c787d7af48f2`)

</details>

### `sessionStartCommand` (function)

- **Inputs:** `host: AgentHost`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `throughLauncher(`worktrees hook session-start --host ${host}`)`. *(callee intent: A shell line that runs the clone's launcher where there is one and never fails, so it is safe in any hook of any clone.)*

<details>
<summary>Details & Provenance (`skill-links.ts:L276`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/skill-links.ts:276-276` (offsets `16374..16486`, hash `14d95d4c51d6`)

</details>

### `PRE_TOOL_COMMAND` (value)

- **Author intent (jsdoc):** The guard every tool call passes first (guard.ts): it refuses edits to what the tools own and new Markdown documents, and asks before `accept unproved`.
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `PRE_TOOL_COMMAND`: Calls `throughLauncher("worktrees hook pre-tool")`. *(callee intent: A shell line that runs the clone's launcher where there is one and never fails, so it is safe in any hook of any clone.)*

<details>
<summary>Details & Provenance (`skill-links.ts:L278`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/skill-links.ts:278-278` (offsets `16647..16715`, hash `d6de5483e976`)

</details>

### `launcherText` (function)

- **Author intent (jsdoc):** The launcher: any `vibestack` command through this clone's Node and Vibestack. A hook's call does nothing where that Vibestack or any Node is gone. A `post-checkout` that made no worktree ends in the shell, and one that did runs silently and never fails git.
- **Inputs:** `entry: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``#!/bin/sh node=${quote(process.execPath)} [ -x "$node" ] || node=node entry=${quote(entr…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L287-L302`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/skill-links.ts:287-302` (offsets `17229..17736`, hash `130e8e2f860e`)

</details>

### `commandHook` (function)

- **Inputs:** `command: string`
- **Contract (declared/inferred):** Returns `{ hooks: { type: string; command: string; timeout: number; }[]; }`

**Execution sequence:**
1. Returns `{ hooks: [{ type: "command", command, timeout: 30 }] }`.

<details>
<summary>Details & Provenance (`skill-links.ts:L304`, status: explained)</summary>

- Raw return type: `{ hooks: { type: string; command: string; timeout: number; }[]; }`
- Source span: `packages/vibestack/src/skill-links.ts:304-304` (offsets `17738..17836`, hash `45e0a6426307`)

</details>

### `preToolHook` (function)

- **Contract (declared/inferred):** Returns `{ matcher: string; hooks: { type: string; command: string; timeout: number; }[]; }`

**Execution sequence:**
1. Returns `{ matcher: GUARDED_TOOLS, hooks: [{ type: "command", command: PRE_TOOL_COMMAND, timeout: …`.

<details>
<summary>Details & Provenance (`skill-links.ts:L318`, status: explained)</summary>

- Raw return type: `{ matcher: string; hooks: { type: string; command: string; timeout: number; }[]; }`
- Source span: `packages/vibestack/src/skill-links.ts:318-318` (offsets `18951..19076`, hash `dab7f0b51868`)

</details>

### `AGENT_HOSTS` (exported value)

- **Contract (declared/inferred):** Returns `("claude" | "codex" | "antigravity" | "cursor" | "gemini" | "droid")[]`

**Execution sequence:**
1. Stores as `AGENT_HOSTS`: Calls `Object.keys(AGENT_HOOKS)`.

<details>
<summary>Details & Provenance (`skill-links.ts:L320`, status: explained)</summary>

- Raw return type: `("claude" | "codex" | "antigravity" | "cursor" | "gemini" | "droid")[]`
- Source span: `packages/vibestack/src/skill-links.ts:320-320` (offsets `19127..19194`, hash `5cf0f47375a6`)

</details>

### `readText` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.readFileSync(file, "utf8")`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`skill-links.ts:L324`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/skill-links.ts:324-324` (offsets `19224..19337`, hash `1fc6ebcf0ffd`)

</details>

### `git` (function)

- **Inputs:** `cwd: string`, `args: string[]`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] …`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`skill-links.ts:L326-L328`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/skill-links.ts:326-328` (offsets `19339..19547`, hash `395b70f34402`)

</details>

### `optedOut` (function)

- **Inputs:** `project: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `git(project, ["config", "--local", "--type=bool", "--get", OPT_OUT]) === "false"`.

<details>
<summary>Details & Provenance (`skill-links.ts:L330`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/skill-links.ts:330-330` (offsets `19549..19668`, hash `b0360987b711`)

</details>

### `isOurHook` (function)

- **Inputs:** `hook: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `isObject(hook) && typeof hook.command === "string" && hook.command.includes(LAUNCHER)`.

<details>
<summary>Details & Provenance (`skill-links.ts:L332`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/skill-links.ts:332-332` (offsets `19670..19793`, hash `9dc8082acefd`)

</details>

### `placeOurHook` (function)

- **Author intent (jsdoc):** Vibestack's command in a host's hook list made current in place, or with `fresh` undefined taken out, touching no other command: a group that held only Vibestack's goes with it, and the command is appended when the list lacks it.
- **Inputs:** `items: unknown[]`, `fresh: Record<string, unknown> | undefined`
- **Contract (declared/inferred):** Returns `unknown[]`

**Execution sequence:**
1. Sets `placed` to `!fresh`.
2. Sets `once` to `(hook: unknown) => placed ? [] : (placed = true, [hook])`.
3. Sets `inner` to `fresh && Array.isArray(fresh.hooks) ? fresh.hooks[0] as unknown : fresh`.
4. Stores as `kept`: Calls `items.flatMap((item) => { if (isOurHook(item)) return once(fresh); if (!isObject(item) …`.
5. Returns `placed ? kept : [...kept, fresh]`.

<details>
<summary>Details & Provenance (`skill-links.ts:L338-L349`, status: explained)</summary>

- Raw return type: `unknown[]`
- Source span: `packages/vibestack/src/skill-links.ts:338-349` (offsets `20039..20767`, hash `8b282c457011`)

</details>

### `claudeSettingsGenerated` (exported function)

- **Author intent (jsdoc):** Whether .claude/settings.json is what `link` makes, or nothing yet: not a file of the project's own.
- **Inputs:** `project: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `settings`: Calls `path.join(project, ".claude/settings.json")`.
2. Returns `!fs.lstatSync(settings, { throwIfNoEntry: false }) || pointsTo(settings, path.join(projec…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L355-L358`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/skill-links.ts:355-358` (offsets `21108..21369`, hash `1d3e671152fd`)

</details>

### `ownClaudeSettingsHold` (function)

- **Author intent (jsdoc):** What the project's own .claude/settings.json holds of what .agents/claude-settings.json gives Claude Code: Vibestack's SessionStart entry and the guard for every guarded tool, and every deny and ask rule.
- **Inputs:** `project: string`
- **Contract (declared/inferred):** Returns `{ hooks: boolean; permissions: boolean; }`

**Execution sequence:**
1. Sets `own` to `undefined`.
2. Sets `given` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: own = JSON.parse(readText(path.join(project, ".claude/settings.js….
   **On failure** (`any exception`):
      1. Returns `{ hooks: false, permissions: false }`.
4. **Runs protected scope** with failure handling:
   1. Mutates state: given = JSON.parse(readText(path.join(project, AGENT_HOOKS.claude.f….
   **On failure** (`any exception`):
      1. Mutates state: given = {}.
5. Sets `listAt` to `(json: unknown, group: string, key: string) => isObject(json) && isObject(json[grou…`.
6. Stores as `starts`: Calls `listAt(own, "hooks", "SessionStart").some((item) => isOurHook(item) || (isObject(item) …`.
7. Stores as `permissions`: Calls `["deny", "ask"].every((key) => listAt(given, "permissions", key).every((rule) => listAt…`.
8. Returns `{ hooks: starts && guards(project, ".claude/settings.json") === "all", permissions }`.

<details>
<summary>Details & Provenance (`skill-links.ts:L364-L373`, status: explained)</summary>

- Raw return type: `{ hooks: boolean; permissions: boolean; }`
- Source span: `packages/vibestack/src/skill-links.ts:364-373` (offsets `21590..22575`, hash `101f467246d7`)

</details>

### `claudeHookFile` (function)

- **Author intent (jsdoc):** The file Claude Code reads Vibestack's hooks from: .agents/claude-settings.json through the link `link` makes, or where the project's own .claude/settings.json already holds them, else the local settings beside it.
- **Inputs:** `project: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `settings`: Calls `path.join(project, ".claude/settings.json")`.
2. Sets `own` to `fs.lstatSync(path.join(project, ".claude"), { throwIfNoEntry: false })?.isDirectory…`.
3. Returns `own && !ownClaudeSettingsHold(project).hooks ? CLAUDE_LOCAL_SETTINGS : AGENT_HOOKS.claude…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L379-L384`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/skill-links.ts:379-384` (offsets `22806..23253`, hash `c2f3fcd01656`)

</details>

### `agentDirectoryNotOwn` (exported function)

- **Author intent (jsdoc):** The directory an agent's directory is a link to, or a file at its place: what `link` leaves alone and writes nothing through, since other projects may share it.
- **Inputs:** `project: string`, `agent: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `directory`: Calls `path.join(project, agent)`.
2. Stores as `entry`: Calls `fs.lstatSync(directory, { throwIfNoEntry: false })`.
3. **If** `!entry || entry.isDirectory()`:
   1. Returns `undefined`.
4. Returns `entry.isSymbolicLink() ? realPath(directory) ?? path.resolve(project, fs.readlinkSync(dir…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L387-L392`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/skill-links.ts:387-392` (offsets `23423..23805`, hash `92a9c8ab355b`)

</details>

### `claudeNotDirectory` (exported function)

- **Author intent (jsdoc):** The directory .claude is a link to, or a file at its place.
- **Inputs:** `project: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns result of: Calls `agentDirectoryNotOwn(project, ".claude")`. *(callee intent: The directory an agent's directory is a link to, or a file at its place: what `link` leaves alone and writes nothing through, since other projects may share it.)*

<details>
<summary>Details & Provenance (`skill-links.ts:L395`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/skill-links.ts:395-395` (offsets `23874..23970`, hash `c9f4d7913121`)

</details>

### `hookFiles` (function)

- **Author intent (jsdoc):** Each hook file of `hosts` and whether Vibestack's entries come out of it: Claude Code's local settings lose them once the link carries them, and every file does with `remove`; none in an agent's directory that is not the project's own.
- **Inputs:** `project: string`, `remove: boolean`, `hosts: readonly AgentHost[]`
- **Contract (declared/inferred):** Returns `["claude" | "codex" | "antigravity" | "cursor" | "gemini" | "droid", string, boolean][]`

**Execution sequence:**
1. Returns result of: Calls `hosts.flatMap((host): [AgentHost, string, boolean][] => { if (host !== "claude") return…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L401-L410`, status: explained)</summary>

- Raw return type: `["claude" | "codex" | "antigravity" | "cursor" | "gemini" | "droid", string, boolean][]`
- Source span: `packages/vibestack/src/skill-links.ts:401-410` (offsets `24222..24943`, hash `d3b038672d46`)

</details>

### `editAgentHooks` (function)

- **Author intent (jsdoc):** Put Vibestack's SessionStart entry, and where the host can refuse a tool call its PreToolUse guard, in each agent's hook file, or with `remove` take them out, in `only` that file when it is given; the files changed.
- **Inputs:** `project: string`, `warn: (message: string) => void`, `remove: boolean`, `hosts: readonly AgentHost[]`, `only?: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `changed` to `[]`.
2. **Loops (for-of)** over `const [host, file, take] of hookFiles(project, remove, hosts).filter(([, file…`:
   1. Sets `{ group, event, entry }` to `AGENT_HOOKS[host]`.
   2. Stores as `where`: Calls `path.join(project, file)`.
   3. Stores as `text`: Calls `readText(where)`.
   4. **If** `text === undefined && take`:
      1. **[Opaque expression]** `continue;` (`skill-links.ts:L422`).
   5. Sets `json` to `undefined`.
   6. **Runs protected scope** with failure handling:
      1. Mutates state: json = text === undefined ? (host === "cursor" ? { version: 1 } : ….
      **On failure** (`any exception`):
         1. Mutates state: json = undefined.
   7. Sets `holder` to `!isObject(json) ? undefined : group === undefined ? json : json[group] ?? {}`.
   8. **If** `!isObject(json) || !isObject(holder) || !(holder[event] === undefined || Array.…`:
      1. Calls `warn(`Preserved ${file}. Expected a JSON object with a list at ${group === undefined ? …`.
      2. **[Opaque expression]** `continue;` (`skill-links.ts:L428`).
   9. Stores as `before`: Calls `JSON.stringify(json)`.
   10. Sets `events` to `[[event, entry(sessionStartCommand(host))]]`.
   11. **If** `AGENT_HOOKS[host].guarded`:
      1. Calls `events.push(["PreToolUse", preToolHook()])`.
   12. **If** `events.some(([name]) => !(holder[name] === undefined || Array.isArray(holder[na…`:
      1. Calls `warn(`Preserved ${file}. Expected a list at each of ${events.map(([name]) => name).join…`.
      2. **[Opaque expression]** `continue;` (`skill-links.ts:L435`).
   13. **Loops (for-of)** over `const [name, fresh] of events`:
      1. Stores as `kept`: Calls `placeOurHook((holder[name] ?? []) as unknown[], take ? undefined : fresh)`. *(callee intent: Vibestack's command in a host's hook list made current in place, or with `fresh` undefined taken out, touching no other command: a group that held only Vibestack's goes with it, and the command is appended when the list lacks it.)*
      2. **If** `kept.length`:
         1. Mutates state: holder[name] = kept.
         **Otherwise:**
            1. **[Opaque expression]** `delete holder[name]` (`skill-links.ts:L440`).
   14. **If** `group !== undefined && Object.keys(holder).length`:
      1. Mutates state: json[group] = holder.
      **Otherwise:**
         1. **If** `group !== undefined`:
            1. **[Opaque expression]** `delete json[group]` (`skill-links.ts:L443`).
   15. **If** `text !== undefined && JSON.stringify(json) === before`:
      1. **[Opaque expression]** `continue;` (`skill-links.ts:L444`).
   16. **If** `Object.keys(json).every((key) => key === "version")`:
      1. Calls `fs.rmSync(where)`.
      **Otherwise:**
         1. Calls `fs.mkdirSync(path.dirname(where), { recursive: true })`.
         2. Calls `fs.writeFileSync(where, JSON.stringify(json, null, 2) + "\n")`.
   17. Calls `changed.push(file)`.
3. Returns `changed`.

<details>
<summary>Details & Provenance (`skill-links.ts:L416-L453`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/skill-links.ts:416-453` (offsets `25175..27390`, hash `edee4c363d92`)

</details>

### `linkAgentHooks` (exported function)

- **Author intent (jsdoc):** Give each agent that reads hooks from the project the SessionStart hook that records its session and asks for a worktree's purpose; nothing in a clone that opted out.
- **Inputs:** `project: string`, `warn: (message: string) => void`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `optedOut(project) ? [] : editAgentHooks(project, warn, false)`.

<details>
<summary>Details & Provenance (`skill-links.ts:L459`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/skill-links.ts:459-459` (offsets `27573..27719`, hash `088d8baf84f0`)

</details>

### `hookPlace` (function)

- **Author intent (jsdoc):** Where this clone keeps the worktree hook: its git common directory, the hooks directory git runs, and whether that is inside the git directory.
- **Inputs:** `project: string`
- **Contract (declared/inferred):** Returns `{ inMain: boolean; common: string; hooks: string; inside: boolean; launcher: any; } | undefined`

**Execution sequence:**
1. Sets `[gitDir, common, hooks]` to `git(project, ["rev-parse", "--path-format=absolute", "--absolute-git-dir", "--git-c…`.
2. **If** `!hooks`:
   1. Returns `undefined`.
3. Stores as `relative`: Calls `path.relative(common, hooks)`.
4. Returns `{ inMain: gitDir === common, common, hooks, inside: !relative.startsWith("..") && !path.i…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L462-L467`, status: explained)</summary>

- Raw return type: `{ inMain: boolean; common: string; hooks: string; inside: boolean; launcher: any; } | undefined`
- Source span: `packages/vibestack/src/skill-links.ts:462-467` (offsets `27872..28325`, hash `907b2c62d313`)

</details>

### `noteCommand` (exported function)

- **Author intent (jsdoc):** The command that records a worktree's purpose through the clone's launcher, from its git common directory: it runs with nothing installed in the worktree.
- **Inputs:** `common: string`, `worktree: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${quote(path.join(common, LAUNCHER))} worktrees note ${quote(worktree)} "<purpose>"``.

<details>
<summary>Details & Provenance (`skill-links.ts:L471`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/skill-links.ts:471-471` (offsets `28549..28700`, hash `5b74993bedd9`)

</details>

### `configHook` (function)

- **Inputs:** `project: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns result of: Calls `git(project, ["config", "--local", "--get", `${CONFIG_HOOK}.command`])`.

<details>
<summary>Details & Provenance (`skill-links.ts:L473`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/skill-links.ts:473-473` (offsets `28702..28813`, hash `6b4b410a5d6f`)

</details>

### `configHooks` (function)

- **Author intent (jsdoc):** Whether this git runs hooks defined in config, which came in git 2.54.
- **Inputs:** `project: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `[major = 0, minor = 0]`: Calls `(/(\d+)\.(\d+)/.exec(git(project, ["version"]) ?? "") ?? []).slice(1).map(Number)`.
2. Returns `major > 2 || (major === 2 && minor >= 54)`.

<details>
<summary>Details & Provenance (`skill-links.ts:L476-L479`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/skill-links.ts:476-479` (offsets `28893..29111`, hash `ca82dc3d93af`)

</details>

### `writeExecutable` (function)

- **Inputs:** `file: string`, `text: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `current`: Calls `readText(file)`.
2. Sets `mode` to `current === text ? fs.statSync(file, { throwIfNoEntry: false })?.mode : undefined`.
3. **If** `current === text && mode !== undefined && (mode & 0o111) !== 0`:
   1. Returns `false`.
4. Stores as `dir`: Calls `path.dirname(file)`.
5. Calls `fs.mkdirSync(dir, { recursive: true })`.
6. Stores as `tmp`: Calls `path.join(dir, `.${path.basename(file)}.${process.pid}.${crypto.randomBytes(4).toString…`.
7. **Runs protected scope** with failure handling:
   1. Calls `fs.writeFileSync(tmp, text, { mode: 0o755 })`.
   2. Calls `fs.chmodSync(tmp, 0o755)`.
   3. Calls `fs.renameSync(tmp, file)`.
   **On failure** (`error (error)`):
      1. Calls `fs.rmSync(tmp, { force: true })`.
      2. **Throws** `error`.
8. Returns `true`.

<details>
<summary>Details & Provenance (`skill-links.ts:L481-L497`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/skill-links.ts:481-497` (offsets `29113..29798`, hash `fc405e6fa14e`)

</details>

### `launcherEntry` (function)

- **Author intent (jsdoc):** The Vibestack entry the clone's launcher runs, when that file is there.
- **Inputs:** `launcher: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `quoted` to `/^entry=('(?:[^']|'\\'')*')$/m.exec(readText(launcher) ?? "")?.[1]`.
2. Stores as `entry`: Calls `quoted?.slice(1, -1).replaceAll("'\\''", "'")`.
3. Returns `entry && fs.existsSync(entry) ? entry : undefined`.

<details>
<summary>Details & Provenance (`skill-links.ts:L500-L504`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/skill-links.ts:500-504` (offsets `29879..30151`, hash `db7d6692bfbb`)

</details>

### `ownEntry` (function)

- **Author intent (jsdoc):** The command-line entry of the Vibestack package this module is part of, or nothing when another program bundled the module.
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `entry`: Calls `path.join(import.meta.dirname, `spec${path.extname(import.meta.filename)}`)`.
2. Stores as `manifest`: Calls `readText(path.join(import.meta.dirname, "../package.json"))`.
3. Returns `fs.existsSync(entry) && manifest !== undefined && (JSON.parse(manifest) as { name?: unkno…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L507-L511`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/skill-links.ts:507-511` (offsets `30284..30646`, hash `44189c3dbb95`)

</details>

### `runsHook` (function)

- **Author intent (jsdoc):** Whether the Vibestack at `entry` has the worktree hook and the tool guard: a `post-checkout` told of no checkout and a `pre-tool` given no call do nothing there, and fail in a Vibestack from before them, or one built before them.
- **Inputs:** `entry: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `key` to ``${entry}\0${fs.statSync(entry, { throwIfNoEntry: false })?.mtimeMs}``.
2. Stores as `known`: Calls `hookRuns.get(key)`.
3. **If** `known !== undefined`:
   1. Returns `known`.
4. Stores as `runs`: Calls `["post-checkout", "pre-tool"].every((hook) => spawnSync(process.execPath, [entry, "work…`.
5. Mutates state: Stores `key` → `runs` in `hookRuns`.
6. Returns `runs`.

<details>
<summary>Details & Provenance (`skill-links.ts:L520-L528`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/skill-links.ts:520-528` (offsets `31022..31478`, hash `78d20f9d8dbb`)

</details>

### `wantedLauncher` (function)

- **Author intent (jsdoc):** The launcher's text, always for a Vibestack that is there and has the hook and the guard: the `vibestack` the main worktree has installed, which outlives any linked worktree; else this package, from the main worktree or when the launcher runs nothing or a Vibestack without the hook or the guard; else nothing, which keeps a working launcher. The installed one is run to see, also when the launcher names it already, as an older link wrote it.
- **Inputs:** `place: HookPlace`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `installed`: Calls `path.join(path.dirname(place.common), "node_modules/vibestack/bin/spec.js")`.
2. **If** `path.basename(place.common) === ".git" && fs.existsSync(installed) && runsHook(…`:
   1. Returns result of: Calls `launcherText(installed)`. *(callee intent: The launcher: any `vibestack` command through this clone's Node and Vibestack. A hook's call does nothing where that Vibestack or any Node is gone. A `post-checkout` that made no worktree ends in the shell, and one that did runs silently and never fails git.)*
3. Stores as `current`: Calls `launcherEntry(place.launcher)`. *(callee intent: The Vibestack entry the clone's launcher runs, when that file is there.)*
4. Sets `own` to `place.inMain || !current || !runsHook(current) ? ownEntry() : undefined`.
5. Returns `own && launcherText(own)`.

<details>
<summary>Details & Provenance (`skill-links.ts:L536-L542`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/skill-links.ts:536-542` (offsets `31944..32406`, hash `32527c3f158d`)

</details>

### `marked` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `readText(file)?.includes(HOOK_MARKER) === true`.

<details>
<summary>Details & Provenance (`skill-links.ts:L544`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/skill-links.ts:544-544` (offsets `32408..32488`, hash `a19d8a1929ee`)

</details>

### `withOurLines` (function)

- **Author intent (jsdoc):** A marked hook script with Vibestack's lines, the marker and each one that runs the launcher, replaced by `ours`. Every other line is the user's and stays; nothing when all that is left is a shebang.
- **Inputs:** `text: string`, `ours: string[]`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `lines`: Calls `text.split("\n").flatMap((line) => line.includes(LAUNCHER) ? [] : line.includes(HOOK_MA…`.
2. Returns `lines.every((line) => line.trim() === "" || line.startsWith("#!")) ? undefined : lines.jo…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L550-L553`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/skill-links.ts:550-553` (offsets `32703..33013`, hash `0f6b357bb72a`)

</details>

### `scriptText` (function)

- **Author intent (jsdoc):** What the hook script at `file` should hold: Vibestack's lines made current, beside any lines the user added.
- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `withOurLines(readText(file) ?? POST_CHECKOUT, OUR_LINES) ?? POST_CHECKOUT`.

<details>
<summary>Details & Provenance (`skill-links.ts:L556`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/skill-links.ts:556-556` (offsets `33131..33242`, hash `dc108b46a308`)

</details>

### `scripts` (function)

- **Author intent (jsdoc):** The `post-checkout` git runs from a hooks directory inside the git directory, then the copy of one that pre-commit's hook runs.
- **Inputs:** `place: HookPlace`
- **Contract (declared/inferred):** Returns `any[]`

**Execution sequence:**
1. Returns `place.inside ? ["post-checkout", PRE_COMMIT_COPY].map((name) => path.join(place.hooks, na…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L559`, status: explained)</summary>

- Raw return type: `any[]`
- Source span: `packages/vibestack/src/skill-links.ts:559-559` (offsets `33379..33516`, hash `b3d73d3bce29`)

</details>

### `ownScript` (function)

- **Author intent (jsdoc):** The hook script that holds Vibestack's lines: git's own where there is none or it is marked, else pre-commit's copy when that is marked and the hook in front is pre-commit's, which runs it. Another tool's hook, a copy no hook runs, or a hook in a `core.hooksPath` outside the git directory, never is.
- **Inputs:** `place: HookPlace`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `[hook, copy]`: Calls `scripts(place)`. *(callee intent: The `post-checkout` git runs from a hooks directory inside the git directory, then the copy of one that pre-commit's hook runs.)*
2. **If** `!hook`:
   1. Returns `undefined`.
3. **If** `!fs.lstatSync(hook, { throwIfNoEntry: false }) || marked(hook)`:
   1. Returns `hook`.
4. Returns `readText(hook)?.includes(PRE_COMMIT_SIGN) && marked(copy) ? copy : undefined`.

<details>
<summary>Details & Provenance (`skill-links.ts:L566-L571`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/skill-links.ts:566-571` (offsets `33836..34136`, hash `0d7299fa176b`)

</details>

### `theirScript` (function)

- **Author intent (jsdoc):** The `post-checkout` a person edits where the script is not Vibestack's to write: husky keeps its own beside the `_` directory git runs.
- **Inputs:** `place: HookPlace`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `path.join(place.hooks, path.basename(place.hooks) === "_" ? ".." : "", "post-checkout")`.

<details>
<summary>Details & Provenance (`skill-links.ts:L574`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/skill-links.ts:574-574` (offsets `34281..34411`, hash `e77863586dc8`)

</details>

### `removeScripts` (function)

- **Author intent (jsdoc):** Take Vibestack's lines out of each marked script, and the script away when they were all it held; the names changed.
- **Inputs:** `place: HookPlace`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `ours`: Calls `scripts(place).filter(marked)`.
2. **Loops (for-of)** over `const file of ours`:
   1. Stores as `rest`: Calls `withOurLines(fs.readFileSync(file, "utf8"), [])`. *(callee intent: A marked hook script with Vibestack's lines, the marker and each one that runs the launcher, replaced by `ours`. Every other line is the user's and stays; nothing when all that is left is a shebang.)*
   2. **If** `rest === undefined`:
      1. Calls `fs.rmSync(file)`.
      **Otherwise:**
         1. Calls `fs.writeFileSync(file, rest)`.
3. Returns result of: Calls `ours.map((file) => path.basename(file))`.

<details>
<summary>Details & Provenance (`skill-links.ts:L577-L585`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/skill-links.ts:577-585` (offsets `34537..34870`, hash `6f9315964df1`)

</details>

### `linkWorktreeHook` (function)

- **Author intent (jsdoc):** Install the git `post-checkout` hook that records each `git worktree add` in the registry, whichever agent or person runs it: the launcher, then on git 2.54 or later a config hook, which runs beside any hook script, and on older git the hook script, only where none is or in place of the lines of an older copy of Vibestack's own. Another tool's hook is never moved or changed, nor a line the user added to Vibestack's. Idempotent; nothing outside a git repository or in a clone that opted out.
- **Inputs:** `project: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `place`: Calls `hookPlace(project)`. *(callee intent: Where this clone keeps the worktree hook: its git common directory, the hooks directory git runs, and whether that is inside the git directory.)*
2. **If** `!place || optedOut(project)`:
   1. Returns `[]`.
3. Sets `changed` to `[]`.
4. Stores as `launcher`: Calls `wantedLauncher(place)`. *(callee intent: The launcher's text, always for a Vibestack that is there and has the hook and the guard: the `vibestack` the main worktree has installed, which outlives any linked worktree; else this package, from the main worktree or when the launcher runs nothing or a Vibestack without the hook or the guard; else nothing, which keeps a working launcher. The installed one is run to see, also when the launcher names it already, as an older link wrote it.)*
5. **If** `launcher && writeExecutable(place.launcher, launcher)`:
   1. Calls `changed.push(`${LAUNCHER} (worktree hook launcher)`)`.
6. **If** `configHooks(project)`:
   1. **If** `configHook(project) !== POST_CHECKOUT_LINE`:
      1. Calls `git(project, ["config", "--local", `${CONFIG_HOOK}.event`, "post-checkout"])`.
      2. Calls `git(project, ["config", "--local", `${CONFIG_HOOK}.command`, POST_CHECKOUT_LINE])`.
      3. Calls `changed.push(`${CONFIG_HOOK} (worktree hook)`)`.
   2. Returns `[...changed, ...removeScripts(place).map((name) => `${name} (removed: the config hook run…`.
7. Stores as `script`: Calls `ownScript(place)`. *(callee intent: The hook script that holds Vibestack's lines: git's own where there is none or it is marked, else pre-commit's copy when that is marked and the hook in front is pre-commit's, which runs it. Another tool's hook, a copy no hook runs, or a hook in a `core.hooksPath` outside the git directory, never is.)*
8. **If** `script`:
   1. Calls `fs.mkdirSync(place.hooks, { recursive: true })`.
   2. **If** `writeExecutable(script, scriptText(script))`:
      1. Calls `changed.push(`${path.basename(script)} (worktree hook)`)`.
9. Returns `changed`.

<details>
<summary>Details & Provenance (`skill-links.ts:L594-L614`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/skill-links.ts:594-614` (offsets `35390..36394`, hash `dda5358bb19d`)

</details>

### `worktreeHookStatus` (exported function)

- **Author intent (jsdoc):** Whether git runs the worktree hook in this clone, and if not, what installs it; nothing outside a git repository.
- **Inputs:** `project: string`
- **Contract (declared/inferred):** Returns `{ ok: boolean; detail: string; } | undefined`

**Execution sequence:**
1. Stores as `place`: Calls `hookPlace(project)`. *(callee intent: Where this clone keeps the worktree hook: its git common directory, the hooks directory git runs, and whether that is inside the git directory.)*
2. **If** `!place`:
   1. Returns `undefined`.
3. **If** `optedOut(project)`:
   1. Returns `{ ok: true, detail: `off (${OPT_OUT}=false): \`git config --local --unset ${OPT_OUT}\` an…`.
4. Sets `registered` to `{ ok: true, detail: "each `git worktree add` is registered" }`.
5. Sets `absent` to `{ ok: false, detail: `not installed: run \`${vibestackCommand("link")}\`` }`.
6. **If** `!fs.existsSync(place.launcher)`:
   1. Returns `absent`.
7. Stores as `entry`: Calls `launcherEntry(place.launcher)`. *(callee intent: The Vibestack entry the clone's launcher runs, when that file is there.)*
8. **If** `!entry`:
   1. Returns `{ ok: false, detail: `${place.launcher} runs a Vibestack that is not there: run \`${vibes…`.
9. Stores as `self`: Calls `ownEntry()`. *(callee intent: The command-line entry of the Vibestack package this module is part of, or nothing when another program bundled the module.)*
10. **If** `entry !== self && !runsHook(entry)`:
   1. Returns `{ ok: false, detail: `${place.launcher} runs a Vibestack without the worktree hook or the…`.
11. **If** `configHooks(project)`:
   1. Returns `configHook(project) === POST_CHECKOUT_LINE ? registered : absent`.
12. Stores as `script`: Calls `ownScript(place)`. *(callee intent: The hook script that holds Vibestack's lines: git's own where there is none or it is marked, else pre-commit's copy when that is marked and the hook in front is pre-commit's, which runs it. Another tool's hook, a copy no hook runs, or a hook in a `core.hooksPath` outside the git directory, never is.)*
13. **If** `script`:
   1. Returns `readText(script) === scriptText(script) ? registered : absent`.
14. Stores as `theirs`: Calls `theirScript(place)`. *(callee intent: The `post-checkout` a person edits where the script is not Vibestack's to write: husky keeps its own beside the `_` directory git runs.)*
15. **If** `readText(theirs)?.includes(LAUNCHER)`:
   1. Returns `registered`.
16. Returns `{ ok: false, detail: `${place.inside ? `${theirs} is another tool's` : `core.hooksPath is…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L617-L637`, status: explained)</summary>

- Raw return type: `{ ok: boolean; detail: string; } | undefined`
- Source span: `packages/vibestack/src/skill-links.ts:617-637` (offsets `36517..38151`, hash `4256b1e409cd`)

</details>

### `guards` (function)

- **Author intent (jsdoc):** Whether Vibestack's PreToolUse entry for every guarded tool is in the Claude Code settings file `file`, read through any link.
- **Inputs:** `project: string`, `file: string`
- **Contract (declared/inferred):** Returns `"some" | "all" | undefined`

**Execution sequence:**
1. Sets `json` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: json = JSON.parse(readText(path.join(project, file)) ?? "").
   **On failure** (`any exception`):
      1. Returns `undefined`.
3. Sets `list` to `isObject(json) && isObject(json.hooks) && Array.isArray(json.hooks.PreToolUse) ? js…`.
4. Stores as `ours`: Calls `list.filter((item) => isObject(item) && Array.isArray(item.hooks) && item.hooks.some(is…`.
5. Returns `ours.some((item) => item.matcher === GUARDED_TOOLS) ? "all" : ours.length ? "some" : unde…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L640-L646`, status: explained)</summary>

- Raw return type: `"some" | "all" | undefined`
- Source span: `packages/vibestack/src/skill-links.ts:640-646` (offsets `38287..38869`, hash `31c12efc1b3d`)

</details>

### `toolGuardStatus` (exported function)

- **Author intent (jsdoc):** Whether Claude Code passes each tool call through the guard in this project, and if not, what puts it there; nothing outside a git repository, before init, or in a clone that opted out.
- **Inputs:** `project: string`
- **Contract (declared/inferred):** Returns `{ ok: boolean; detail: string; } | undefined`

**Execution sequence:**
1. **If** `!hookPlace(project) || optedOut(project) || !fs.lstatSync(path.join(project, SK…`:
   1. Returns `undefined`.
2. Stores as `found`: Calls `[".claude/settings.json", CLAUDE_LOCAL_SETTINGS].map((file) => guards(project, file))`.
3. **If** `found.includes("all")`:
   1. Returns `{ ok: true, detail: "Claude Code passes each tool call through it" }`.
4. Stores as `directory`: Calls `path.join(project, ".claude")`.
5. Sets `linkedTo` to `fs.lstatSync(directory, { throwIfNoEntry: false })?.isSymbolicLink() ? realPath(dir…`.
6. Sets `local` to `claudeHookFile(project) === CLAUDE_LOCAL_SETTINGS`.
7. Sets `command` to `local || guards(project, AGENT_HOOKS.claude.file) === "all" ? vibestackCommand("lin…`.
8. Sets `fix` to `linkedTo === undefined ? `run \`${command}\`` : `.claude is a link to ${linkedTo}, …`.
9. Sets `where` to `local ? `.claude/settings.json or ${CLAUDE_LOCAL_SETTINGS}` : ".claude/settings.jso…`.
10. Returns `{ ok: false, detail: found.includes("some") ? `the tool guard in ${where} misses tools th…`.

<details>
<summary>Details & Provenance (`skill-links.ts:L649-L661`, status: explained)</summary>

- Raw return type: `{ ok: boolean; detail: string; } | undefined`
- Source span: `packages/vibestack/src/skill-links.ts:649-661` (offsets `39064..40616`, hash `d279ce1ff0f8`)

</details>

### `unlinkWorktreeHook` (exported function)

- **Author intent (jsdoc):** Remove the worktree hook from this clone and record that `link` installs it no more, then take Vibestack's SessionStart entries out of the project's agent hook files.
- **Inputs:** `project: string`, `warn: (message: string) => void`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `place`: Calls `hookPlace(project)`. *(callee intent: Where this clone keeps the worktree hook: its git common directory, the hooks directory git runs, and whether that is inside the git directory.)*
2. Sets `removed` to `[]`.
3. **If** `place`:
   1. Calls `removed.push(...removeScripts(place).map((name) => `${name} (worktree hook)`))`.
   2. **If** `configHook(project) !== undefined`:
      1. Calls `git(project, ["config", "--local", "--remove-section", CONFIG_HOOK])`.
      2. Calls `removed.push(CONFIG_HOOK)`.
   3. **If** `fs.existsSync(place.launcher)`:
      1. Calls `fs.rmSync(place.launcher)`.
      2. Calls `removed.push(LAUNCHER)`.
   4. **If** `!optedOut(project)`:
      1. Calls `git(project, ["config", "--local", OPT_OUT, "false"])`.
      2. Calls `removed.push(`${OPT_OUT}=false (link installs it no more)`)`.
4. Returns `[...removed, ...editAgentHooks(project, warn, true)]`.

<details>
<summary>Details & Provenance (`skill-links.ts:L664-L683`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/skill-links.ts:664-683` (offsets `40792..41558`, hash `d8da85b2d037`)

</details>

### `setupProjectAgents` (exported function)

- **Inputs:** `project: string`, `warn: (message: string) => void`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `assets`: Calls `resolvePackageAssets()`. *(callee intent: Locate bundled Vibestack assets, checking `assets/` in the package first and falling back to the monorepo root in dev.)*
2. Stores as `canonical`: Calls `path.join(project, SKILL_ROOT)`.
3. Sets `added` to `[]`.
4. Sets `record` to `(file: string) => added.push(path.relative(project, file).split(path.sep).join("/"))`.
5. **Defines helper** `migrate(source, destination)`:
   1. **If** `pointsTo(source, destination) && fs.existsSync(destination)`:
      1. Returns `void`.
   2. **If** `fs.lstatSync(source).isSymbolicLink()`:
      1. Calls `warn(`Preserved ${source}. Expected skill content, not a redirected path.`)`.
      2. Returns `void`.
   3. **If** `pointsTo(destination, source)`:
      1. Calls `fs.unlinkSync(destination)`.
   4. Stores as `existing`: Calls `fs.lstatSync(destination, { throwIfNoEntry: false })`.
   5. **If** `!existing`:
      1. Calls `fs.renameSync(source, destination)`.
      2. Calls `record(destination)`.
      **Otherwise:**
         1. Stores as `entry`: Calls `fs.lstatSync(source)`.
         2. **If** `entry.isDirectory() && existing.isDirectory()`:
            1. **Loops (for-of)** over `const name of fs.readdirSync(source)`:
               1. Calls `migrate(path.join(source, name), path.join(destination, name))`.
            2. **If** `!fs.readdirSync(source).length`:
               1. Calls `fs.rmdirSync(source)`.
            **Otherwise:**
               1. **If** `entry.isFile() && existing.isFile() && fs.readFileSync(source).equals(fs.readFi…`:
                  1. Calls `fs.unlinkSync(source)`.
                  **Otherwise:**
                     1. Calls `warn(`Preserved ${source} and ${destination}. Conflicting skill content.`)`.
6. **Defines helper** `addSkillsFrom(sourceBase, rel)`:
   1. Sets `source` to `rel ? path.join(sourceBase, rel) : sourceBase`.
   2. Sets `destination` to `rel ? path.join(canonical, rel) : canonical`.
   3. **If** `source === destination || !fs.existsSync(source)`:
      1. Returns `void`.
   4. Stores as `existing`: Calls `fs.lstatSync(destination, { throwIfNoEntry: false })`.
   5. **If** `existing && !existing.isDirectory()`:
      1. Returns `void`.
   6. **Loops (for-of)** over `const entry of fs.readdirSync(source, { withFileTypes: true })`:
      1. **If** `entry.name === ".DS_Store"`:
         1. **[Opaque expression]** `continue;` (`skill-links.ts:L719`).
      2. Sets `nextRel` to `rel ? path.join(rel, entry.name) : entry.name`.
      3. **If** `entry.isDirectory()`:
         1. Calls `addSkillsFrom(sourceBase, nextRel)`.
         **Otherwise:**
            1. **If** `entry.isFile() && !fs.lstatSync(path.join(canonical, nextRel), { throwIfNoEntry…`:
               1. Calls `fs.mkdirSync(destination, { recursive: true })`.
               2. Calls `fs.copyFileSync(path.join(source, entry.name), path.join(canonical, nextRel))`.
               3. Calls `record(path.join(canonical, nextRel))`.
7. Stores as `claudeDirectory`: Calls `path.join(project, ".claude")`.
8. Stores as `prevSkills`: Calls `path.join(claudeDirectory, "skills")`.
9. Stores as `hasAgents`: Calls `availableDirectory(path.dirname(canonical), warn)`.
10. **If** `hasAgents && pointsTo(canonical, prevSkills) && fs.lstatSync(claudeDirectory, {…`:
   1. Calls `fs.unlinkSync(canonical)`.
   2. Calls `fs.renameSync(prevSkills, canonical)`.
   3. Calls `record(canonical)`.
11. Sets `hasCanonical` to `hasAgents && availableDirectory(canonical, warn)`.
12. **If** `hasCanonical`:
   1. Calls `fs.mkdirSync(canonical, { recursive: true })`.
   2. **If** `fs.lstatSync(claudeDirectory, { throwIfNoEntry: false })?.isDirectory() && fs.l…`:
      1. **Loops (for-of)** over `const name of fs.readdirSync(prevSkills)`:
         1. Calls `migrate(path.join(prevSkills, name), path.join(canonical, name))`.
      2. Stores as `remaining`: Calls `fs.readdirSync(prevSkills)`.
      3. **If** `remaining.every((name) => pointsTo(path.join(prevSkills, name), path.join(canon…`:
         1. **Loops (for-of)** over `const name of remaining`:
            1. Calls `fs.unlinkSync(path.join(prevSkills, name))`.
         2. Calls `fs.rmdirSync(prevSkills)`.
   3. **Loops (for-of)** over `const name of fs.readdirSync(canonical)`:
      1. Stores as `destination`: Calls `path.join(canonical, name)`.
      2. Stores as `source`: Calls `path.join(prevSkills, name)`.
      3. **If** `pointsTo(destination, source) && !fs.existsSync(source)`:
         1. Calls `fs.unlinkSync(destination)`.
   4. **Loops (for-of)** over `const dir of assets.skillsDirs`:
      1. Calls `addSkillsFrom(dir)`.
   5. Sets `settings` to `".agents/claude-settings.json"`.
   6. **If** `!fs.lstatSync(path.join(project, settings), { throwIfNoEntry: false }) && fs.ex…`:
      1. Calls `fs.writeFileSync(path.join(project, settings), projectClaudeSettings(assets))`.
      2. Calls `added.push(settings)`.
   7. Calls `added.push(...linkAgentHooks(project, warn))`.
13. Stores as `claude`: Calls `path.join(project, "CLAUDE.md")`.
14. Stores as `entry`: Calls `fs.lstatSync(claude, { throwIfNoEntry: false })`.
15. Sets `own` to `entry?.isFile() ? fs.readFileSync(claude, "utf8") : undefined`.
16. **If** `fs.existsSync(path.join(project, "AGENTS.md")) && realPath(claude) !== realPath…`:
   1. **If** `own !== undefined && claudeMdImportsOldBlock(project) && own.replace(MARKED_BLO…`:
      1. Calls `fs.writeFileSync(claude, own.replace(MARKED_BLOCK, ""))`.
      2. Calls `added.push("CLAUDE.md (imports AGENTS.md in place of its older Vibestack instructions)")`.
      **Otherwise:**
         1. **If** `own?.trim() === "" || own?.trim() === "@AGENTS.md" || (own !== undefined && cla…`:
            1. Calls `fs.unlinkSync(claude)`.
            2. Calls `link(path.join(project, "AGENTS.md"), claude, "file")`.
            3. Calls `added.push("CLAUDE.md (symlink to AGENTS.md)")`.
            **Otherwise:**
               1. **If** `own !== undefined && claudeMdReads(project) === "own"`:
                  1. Sets `eol` to `own.includes("\r\n") ? "\r\n" : "\n"`.
                  2. Stores as `kept`: Calls `own.replace(MARKED_BLOCK, "").trimEnd()`.
                  3. Calls `fs.writeFileSync(claude, `${kept}${kept ? eol + eol : ""}@AGENTS.md${eol}`)`.
                  4. Calls `added.push(holdsMarkedBlock(own) ? "CLAUDE.md (imports AGENTS.md in place of its older …`.
17. Calls `added.push(...linkProjectAgents(project, warn))`.
18. Returns `added`.

<details>
<summary>Details & Provenance (`skill-links.ts:L685-L785`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/skill-links.ts:685-785` (offsets `41560..47131`, hash `5d5b7e659aa3`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (import.meta.main) { const cwd = process.cwd(); const target = fs.existsSync(path.join(cwd, ".ag…` (`skill-links.ts:L787-L791`).

<details>
<summary>Details & Provenance (`skill-links.ts:L787-L791`, status: opaque)</summary>

- Source span: `packages/vibestack/src/skill-links.ts:787-791` (offsets `47133..47400`, hash `03e48fe491f7`)

</details>
