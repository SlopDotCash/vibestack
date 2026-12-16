# skill-links.ts

*Source: [packages/vibestack/src/skill-links.ts](../../../../packages/vibestack/src/skill-links.ts) · TypeScript · rev `8e1e05c60c61`*

## Types & Contracts

- **`PackageAssets`** *(interface)* — `pkgRoot: string`, `version: string`, `agentsMd: string`, `specMd: string`, `claudeSettings: string`, `templateWorkspace: string`, `skillsDirs: string[]`, `packageJson: Record<string, unknown>` · [skill-links.ts:30–40](../../../../packages/vibestack/src/skill-links.ts#L30-L40)
- **`AgentHost`** *(type)* — keyof typeof AGENT_HOOKS · [skill-links.ts:319](../../../../packages/vibestack/src/skill-links.ts#L319)
- **`HookPlace`** *(type)* — NonNullable<ReturnType<typeof hookPlace>> · [skill-links.ts:468](../../../../packages/vibestack/src/skill-links.ts#L468)

## Behavior

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

*Source: [skill-links.ts:6–7](../../../../packages/vibestack/src/skill-links.ts#L6-L7)*

### `shellQuote(word)`

Single-quote a word for POSIX shells when it contains anything outside safe filename/flag characters.

*Takes `word` (`string`); returns `string`.*

Returns `/^[\w@%+=:,./-]+$/.test(word) ? word : `'${word.replaceAll("'", "'\\''")}'``.

*Source: [skill-links.ts:10](../../../../packages/vibestack/src/skill-links.ts#L10)*

### `SKILL_ROOT`

*Returns `".agents/skills"`.*

Sets `SKILL_ROOT` to `".agents/skills"`.

*Source: [skill-links.ts:12](../../../../packages/vibestack/src/skill-links.ts#L12)*

### `vibestackCommand(args)`

A Vibestack command as every hint names it: through pnpm, since a project's `vibestack` is a dependency's bin and not on PATH.

*Takes `args` (`string`); returns `string`.*

Returns ``pnpm exec vibestack ${args}``.

*Source: [skill-links.ts:15–17](../../../../packages/vibestack/src/skill-links.ts#L15-L17)*

### `WORKTREE_DIR`

Where `vibestack worktrees add` puts a worktree, under the main worktree's root.

*Returns `".worktrees"`.*

Sets `WORKTREE_DIR` to `".worktrees"`.

*Source: [skill-links.ts:20](../../../../packages/vibestack/src/skill-links.ts#L20)*

### `REGISTRY`

The worktree registry, at the main worktree's root and ignored by git.

*Returns `".worktrees.json"`.*

Sets `REGISTRY` to `".worktrees.json"`.

*Source: [skill-links.ts:22](../../../../packages/vibestack/src/skill-links.ts#L22)*

### `TOOL_IGNORE_DIRS`

*Returns `readonly ["gen", ".spec-cache", ".studio", "dist", ".vibe", ".cache", ".turbo", ".alchemy", ".wrangler", ".worktrees"]`.*

Sets `TOOL_IGNORE_DIRS` to `["gen", ".spec-cache", ".studio", "dist", ".vibe", ".cache", ".turbo", ".alchemy", …`.

*Source: [skill-links.ts:23](../../../../packages/vibestack/src/skill-links.ts#L23)*

### `GENERATED_AGENT_DIRECTORIES`

*Returns `string[]`.*

Sets `GENERATED_AGENT_DIRECTORIES` to `[".claude", ".codex", ".cursor", ".droid", ".factory", ".gemini", ".grok", ".grokbo…`.

*Source: [skill-links.ts:24](../../../../packages/vibestack/src/skill-links.ts#L24)*

### `IN_REPO_WORKTREES`

Where agents keep worktrees inside the repository, under the main worktree's root.

*Returns `{ readonly claude: ".claude/worktrees"; readonly muse: ".muse/worktrees"; }`.*

Sets `IN_REPO_WORKTREES` to `{ claude: ".claude/worktrees", muse: ".muse/worktrees" }`.

*Source: [skill-links.ts:26](../../../../packages/vibestack/src/skill-links.ts#L26)*

### `GENERATED_AGENT_IGNORES`

What git ignores of the agents' directories: the links `link` makes, Claude Code's local settings, and the worktrees an agent keeps in the repository; never the project's own Claude Code settings, commands or instructions.

*Returns `string[]`.*

Sets `GENERATED_AGENT_IGNORES` to `["/.claude/skills", "/.claude/settings.json", "/.claude/settings.local.json", `/${I…`.

*Source: [skill-links.ts:28](../../../../packages/vibestack/src/skill-links.ts#L28)*

### `resolvePackageAssets(basePkgDir?)`

Locate bundled Vibestack assets, checking `assets/` in the package first and falling back to the monorepo root in dev.

*Takes optional `basePkgDir`; returns `PackageAssets`.*

- Sets `pkgRoot` to `basePkgDir` when `fs.existsSync(path.join(basePkgDir, "package.json"))`, otherwise `path.resolve(im…`.
- Calls `path.join(pkgRoot, "assets")` (as `assetsDir`).
- Calls `fs.existsSync(assetsDir)` (as `hasAssets`).
- Sets `repoRoot` to `!hasAssets && path.basename(path.dirname(pkgRoot)) === "packages" ? path.resolve(pk…`.
- Calls `JSON.parse(fs.readFileSync(path.join(pkgRoot, "package.json"), "utf8"))` (as `pkgJson`).
- Sets `pickFile` to `(inAssets: string, inRepo: string) => { const inAssetsPath = path.join(assetsDir, i…`.
- Calls `path.join(assetsDir, "skills")` (as `assetSkills`).
- Calls `path.join(pkgRoot, SKILL_ROOT)` (as `pkgSkills`).
- Sets `repoSkills` to `path.join(repoRoot, SKILL_ROOT)` when `repoRoot`, otherwise `undefined`.
- Sets `skillsDirs` to `[]`.
- **If** `hasAssets`:
  - If `fs.existsSync(assetSkills)`, appends `assetSkills` to `skillsDirs`.
- **Otherwise:**
  - If `repoSkills` and `fs.existsSync(repoSkills)` and `repoRoot` is not `pkgRoot`, appends `repoSkills` to `skillsDirs`.
  - If `fs.existsSync(pkgSkills)`, appends `pkgSkills` to `skillsDirs`.
- Returns `{ pkgRoot, version: typeof pkgJson.version === "string" ? pkgJson.version : "0.0.0", agen…`.

*Source: [skill-links.ts:43–79](../../../../packages/vibestack/src/skill-links.ts#L43-L79)*

### `availableDirectory(directory, warn)`

*Takes `directory` (`string`) and `warn` (`(message: string) => void`); returns `boolean`.*

Calls `fs.lstatSync(directory, { throwIfNoEntry: false })` (as `entry`), returns `true` if `entry` is missing or false or `entry.isDirectory()`, calls `warn(`Preserved ${directory}. Expected a project directory.`)`, and returns `false`.

*Source: [skill-links.ts:81–86](../../../../packages/vibestack/src/skill-links.ts#L81-L86)*

### `pointsTo(destination, source)`

*Takes `destination` (`string`) and `source` (`string`); returns `boolean`.*

Calls `fs.lstatSync(destination, { bigint: true, throwIfNoEntry: false })` (as `entry`), returns `path.resolve(path.dirname(destination), fs.readlinkSync(destination)) === source` if `entry?.isSymbolicLink()`, sets `target` to `entry?.isFile() && entry.nlink > 1n ? fs.statSync(source, { bigint: true, throwIfNo…`, and returns `target !== undefined && target.ino === entry!.ino && target.dev === entry!.dev`.

*Source: [skill-links.ts:88–93](../../../../packages/vibestack/src/skill-links.ts#L88-L93)*

### `copied(destination, source)`

*Takes `destination` (`string`) and `source` (`string`).*

Returns `fs.lstatSync(destination, { throwIfNoEntry: false })?.isFile() === true && fs.statSync(so…`.

*Source: [skill-links.ts:95–96](../../../../packages/vibestack/src/skill-links.ts#L95-L96)*

### `link(source, destination, type)`

*Takes `source` (`string`), `destination` (`string`), and `type` (`"dir" | "file"`).*

- **Tries the following:**
  - Calls `fs.symlinkSync(path.relative(path.dirname(destination), source), destination, type)`.
  **If `error (error)` occurs:**
    - Throws `error` if `!(error instanceof Error && "code" in error && error.code === "EPERM")`.
    - **If** `type` is "dir":
      - Calls `fs.symlinkSync(source, destination, "junction")`.
    - **Otherwise:**
      - Tries to call `fs.linkSync(source, destination)`; if that fails, calls `fs.copyFileSync(source, destination, fs.constants.COPYFILE_EXCL)`.

*Source: [skill-links.ts:98–106](../../../../packages/vibestack/src/skill-links.ts#L98-L106)*

### `realPath(file)`

*Takes `file` (`string`).*

- Tries to returns the result of `fs.realpathSync(file)`; if that fails, returns `undefined`.

*Source: [skill-links.ts:108](../../../../packages/vibestack/src/skill-links.ts#L108)*

### `withoutMarkers(text)`

A Markdown text without the lines that mark Vibestack's block, its line endings made one and its ends trimmed: a copy that only one of two files marked is the same text.

*Takes `text` (`string`); returns `string`.*

Returns the result of `text.replace(/\r\n/g, "\n").split("\n").filter((line) => !/^<!-- vibestack:(?:start|end…`.

*Source: [skill-links.ts:111](../../../../packages/vibestack/src/skill-links.ts#L111)*

### `holdsMarkedBlock(text)`

Whether a CLAUDE.md holds Vibestack's marked block, as one that copied AGENTS.md before AGENTS.md changed does.

*Takes `text` (`string | undefined`); returns `boolean`.*

Returns `text !== undefined && MARKED_BLOCK.test(text)`.

*Source: [skill-links.ts:117](../../../../packages/vibestack/src/skill-links.ts#L117)*

### `claudeMdReads(project)`

How the project's CLAUDE.md brings Claude Code the AGENTS.md beside it: it is absent, it reads it (a link to it, the file AGENTS.md links to, a copy of it, or a file that imports it), it is the project's own and does not, or it links elsewhere.

*Takes `project` (`string`); returns `"own" | "absent" | "reads" | "elsewhere"`.*

- Calls `path.join(project, "CLAUDE.md")` (as `claude`).
- Calls `path.join(project, "AGENTS.md")` (as `agents`).
- Calls `fs.lstatSync(claude, { throwIfNoEntry: false })` (as `entry`).
- Returns `"absent"` if `entry` is missing or false.
- Calls `readText(claude)` (as `text`).
- Calls `readText(agents)` (as `agentsText`).
- Returns `"reads"` if `pointsTo(claude, agents)` or `realPath(claude)` is not `undefined` and `realPath(claude)` is `realPath(agents)` or `(text` is not `undefined && agentsText …`.
- **If** `entry.isSymbolicLink()`:
  - Calls `realPath(claude)` (as `target`).
  - Returns `text !== undefined && target !== undefined && importsAgentsMd(text, [path.dirname(target)…`.
- Returns `text !== undefined && importsAgentsMd(text, [project], agents) ? "reads" : "own"`.

*Source: [skill-links.ts:123–136](../../../../packages/vibestack/src/skill-links.ts#L123-L136)*

### `claudeMdImportsOldBlock(project)`

Whether the project's CLAUDE.md is a file of its own that imports AGENTS.md but still holds an older copy of Vibestack's marked block, as init wrote one that copied AGENTS.md, so Claude Code reads both; a copy of AGENTS.md is upgrade's.

*Takes `project` (`string`); returns `boolean`.*

Calls `path.join(project, "CLAUDE.md")` (as `claude`), sets `text` to `readText(claude)` when `fs.lstatSync(claude, { throwIfNoEntry: false })?.isFile()`, otherwise `unde…`, calls `readText(path.join(project, "AGENTS.md"))` (as `agentsText`), and returns `holdsMarkedBlock(text) && agentsText !== undefined && realPath(claude) !== realPath(path.…`.

*Source: [skill-links.ts:142–148](../../../../packages/vibestack/src/skill-links.ts#L142-L148)*

### `agentsImportFor(project)`

The import line that brings AGENTS.md into the file the project's CLAUDE.md links to, written from that file's directory.

*Takes `project` (`string`); returns `string`.*

Calls `realPath(path.join(project, "CLAUDE.md"))` (as `target`), calls `path.join(project, "AGENTS.md")` (as `agents`), and returns ``@${target === undefined ? "AGENTS.md" : path.relative(path.dirname(target), realPath(age…`.

*Source: [skill-links.ts:151–155](../../../../packages/vibestack/src/skill-links.ts#L151-L155)*

### `importsAgentsMd(text, bases, agents)`

Whether a CLAUDE.md imports AGENTS.md as Claude Code reads an import: `@` and a path naming an AGENTS.md that, from one of `bases`, is the project's, after a space or at a line's start, in a sentence or on its own line, outside code.

*Takes `text` (`string`), `bases` (`readonly string[]`), and `agents` (`string`); returns `boolean`.*

Calls `text.replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^ {0,3}\1[^\n]*$|(?![\s\S]))/gm, "…` (as `prose`), calls `realPath(agents)` (as `real`), and returns the result of `[...prose.matchAll(/(?:^|\s)@((?:[^\s@()[\]]*\/)?AGENTS\.md)(?=$|\s|[.,;:!?)\]])/gm)] .…`.

*Source: [skill-links.ts:161–166](../../../../packages/vibestack/src/skill-links.ts#L161-L166)*

### `linkProjectAgents(project, warn?)`

Fast, postinstall-safe symlink refresher (`vibestack link`). Creates/updates only gitignored local links for AI coding agents and CLAUDE.md. Never mutates package.json, .gitignore, or any tracked project file.

*Takes `project` (`string`) and optional `warn` (`(message: string) => void`); returns `string[]`.*

- Calls `path.join(project, SKILL_ROOT)` (as `canonical`).
- Sets `linked` to `[]`.
- Sets `record` to `(file: string) => linked.push(path.relative(project, file).split(path.sep).join("/"…`.
- Helper **`ensureLink(source, destination, type, preserved)`:**
  - Sets `note` to `() => { if (preserved) warn(preserved); }`.
  - Sets `holds` to `() => pointsTo(destination, source) || (type === "file" && copied(destination, sour…`.
  - Returns if `holds()`.
  - If `source` is `canonical` and `pointsTo(destination, path.join(project, ".claude/skills"))`, calls `fs.unlinkSync(destination)`.
  - **If** `!fs.lstatSync(destination, { throwIfNoEntry: false })`:
    - Calls `path.dirname(destination)` (as `parent`).
    - Calls `fs.mkdirSync(parent, { recursive: true })`.
    - **Tries the following:**
      - Calls `link(source, destination, type)`.
      - Calls `record(destination)`.
      **If `error (error)` occurs:**
        - Throws `error` if `!(error instanceof Error && "code" in error && error.code === "EEXIST")`.
        - If `!holds()`, calls `note()`.
  - **Otherwise:**
    - Calls `note()`.
- **If** `fs.lstatSync(canonical, { throwIfNoEntry: false })?.isDirectory()`:
  - Calls `fs.readdirSync(canonical, { withFileTypes: true }) .filter((entry) => entry.isDirectory…` (as `skills`).
  - Calls `path.join(project, ".agents/claude-settings.json")` (as `settingsPath`).
  - **For each `agent` in `GENERATED_AGENT_DIRECTORIES`:**
    - Calls `path.join(project, agent)` (as `parent`).
    - If `!availableDirectory(parent, warn)`, skips to the next iteration.
    - Calls `path.join(parent, "skills")` (as `destination`).
    - **If** `fs.lstatSync(destination, { throwIfNoEntry: false })?.isDirectory()`:
      - **For each `entry` in `fs.readdirSync(destination, { withFileTypes: true })`:**
        - Calls `path.join(destination, entry.name)` (as `link`).
        - Sets `target` to `path.resolve(destination, fs.readlinkSync(link))` when `entry.isSymbolicLink()`, otherwise `undefin…`.
        - If `target` and `path.dirname(target)` is `canonical` and `!fs.existsSync(target)`, calls `fs.unlinkSync(link)`.
      - **For each `name` in `skills`:**
        - Calls `ensureLink(path.join(canonical, name), path.join(destination, name), "dir")`.
    - **Otherwise:**
      - Calls `ensureLink(canonical, destination, "dir")`.
    - **If** `agent` is ".claude" and `fs.existsSync(settingsPath)`:
      - Calls `path.join(parent, "settings.json")` (as `own`).
      - Calls `ownClaudeSettingsHold(project)` — What the project's own .claude/settings.json holds of what .agents/claude-settings.json gives Claude Code: Vibestack's SessionStart entry and the guard for every guarded tool, and every deny and ask rule. (as `holds`).
      - Sets `missing` to `[...holds.hooks ? [] : [`Vibestack's hooks are in ${CLAUDE_LOCAL_SETTINGS}`], ...ho…`.
      - Calls `ensureLink(settingsPath, own, "file", missing.length ? `Preserved ${own}, so ${missing.…`.
  - If `!claudeSettingsGenerated(project)` and `!optedOut(project)`, appends `...editAgentHooks(project, warn, false, ["claude"], CLAUDE_…` to `linked`.
- Calls `path.join(project, "AGENTS.md")` (as `agentsFile`).
- Calls `path.join(project, "CLAUDE.md")` (as `claudeFile`).
- **If** `fs.existsSync(agentsFile)`:
  - Calls `fs.lstatSync(claudeFile, { throwIfNoEntry: false })` (as `existing`).
  - **If** `existing` is missing or false:
    - **Tries the following:**
      - Calls `link(agentsFile, claudeFile, "file")`.
      - Appends `"CLAUDE.md"` to `linked`.
      **If `error (error)` occurs:**
        - Throws `error` if `!(error instanceof Error && "code" in error && error.code === "EEXIST")`.
        - If `!pointsTo(claudeFile, agentsFile)`, calls `warn(`Preserved ${claudeFile}. Expected a link to AGENTS.md.`)`.
  - **Otherwise:**
    - If `existing.isSymbolicLink()` and `claudeMdReads(project)` is "elsewhere", calls `warn(`Preserved ${claudeFile}. Expected a link to AGENTS.md.`)`.
- Appends `...linkWorktreeHook(project)` to `linked`.
- Returns `linked`.

*Source: [skill-links.ts:173–243](../../../../packages/vibestack/src/skill-links.ts#L173-L243)*

### `projectClaudeSettings(assets)`

The Claude Code settings a project gets: the bundled permissions, less the rules for Vibestack's own directories, and the worktree hook.

*Takes `assets` (`PackageAssets`); returns `string`.*

Calls `JSON.parse(fs.readFileSync(assets.claudeSettings, "utf8"))` (as `{ permissions, hooks }`), calls `permissions.deny.filter((rule) => !/\/(?:vibestack|packages\/studio|template|examples)\…` (as `deny`), and returns `JSON.stringify({ permissions: { ...permissions, deny }, ...(hooks ? { hooks } : {}) }, nu…`.

*Source: [skill-links.ts:246–250](../../../../packages/vibestack/src/skill-links.ts#L246-L250)*

### `quote(text)`

*Takes `text` (`string`); returns `string`.*

Returns ``'${text.replaceAll("'", "'\\''")}'``.

*Source: [skill-links.ts:264](../../../../packages/vibestack/src/skill-links.ts#L264)*

### `throughLauncher(args)`

A shell line that runs the clone's launcher where there is one and never fails, so it is safe in any hook of any clone.

*Takes `args` (`string`); returns `string`.*

Returns ``f="$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null)/${LAUNCHER}"; [ …`.

*Source: [skill-links.ts:267–268](../../../../packages/vibestack/src/skill-links.ts#L267-L268)*

### `POST_CHECKOUT_LINE`

What git runs after a checkout: the hook script's one line, the config hook's command, to which git appends `"$@"`, and the line for another tool's hook.

*Returns `string`.*

Calls `throughLauncher(`worktrees hook post-checkout "$@"`)` — A shell line that runs the clone's launcher where there is one and never fails, so it is safe in any hook of any clone. (as `POST_CHECKOUT_LINE`).

*Source: [skill-links.ts:271](../../../../packages/vibestack/src/skill-links.ts#L271)*

### `sessionStartCommand(host)`

*Takes `host` (`AgentHost`); returns `string`.*

Returns the result of `throughLauncher(`worktrees hook session-start --host ${host}`)` — A shell line that runs the clone's launcher where there is one and never fails, so it is safe in any hook of any clone.

*Source: [skill-links.ts:276](../../../../packages/vibestack/src/skill-links.ts#L276)*

### `PRE_TOOL_COMMAND`

The guard every tool call passes first (guard.ts): it refuses edits to what the tools own and new Markdown documents, and asks before `accept unproved`.

*Returns `string`.*

Calls `throughLauncher("worktrees hook pre-tool")` — A shell line that runs the clone's launcher where there is one and never fails, so it is safe in any hook of any clone. (as `PRE_TOOL_COMMAND`).

*Source: [skill-links.ts:278](../../../../packages/vibestack/src/skill-links.ts#L278)*

### `launcherText(entry)`

The launcher: any `vibestack` command through this clone's Node and Vibestack. A hook's call does nothing where that Vibestack or any Node is gone. A `post-checkout` that made no worktree ends in the shell, and one that did runs silently and never fails git.

*Takes `entry` (`string`); returns `string`.*

Returns ``#!/bin/sh node=${quote(process.execPath)} [ -x "$node" ] || node=node entry=${quote(entr…`.

*Source: [skill-links.ts:287–302](../../../../packages/vibestack/src/skill-links.ts#L287-L302)*

### `commandHook(command)`

*Takes `command` (`string`); returns `{ hooks: { type: string; command: string; timeout: number; }[]; }`.*

Returns `{ hooks: [{ type: "command", command, timeout: 30 }] }`.

*Source: [skill-links.ts:304](../../../../packages/vibestack/src/skill-links.ts#L304)*

### `preToolHook()`

*Returns `{ matcher: string; hooks: { type: string; command: string; timeout: number; }[]; }`.*

Returns `{ matcher: GUARDED_TOOLS, hooks: [{ type: "command", command: PRE_TOOL_COMMAND, timeout: …`.

*Source: [skill-links.ts:318](../../../../packages/vibestack/src/skill-links.ts#L318)*

### `AGENT_HOSTS`

*Returns `("claude" | "codex" | "antigravity" | "cursor" | "gemini" | "droid")[]`.*

Calls `Object.keys(AGENT_HOOKS)` (as `AGENT_HOSTS`).

*Source: [skill-links.ts:320](../../../../packages/vibestack/src/skill-links.ts#L320)*

### `readText(file)`

*Takes `file` (`string`).*

- Tries to returns the result of `fs.readFileSync(file, "utf8")`; if that fails, returns `undefined`.

*Source: [skill-links.ts:324](../../../../packages/vibestack/src/skill-links.ts#L324)*

### `git(cwd, args)`

*Takes `cwd` (`string`) and `args` (`string[]`); returns `string | undefined`.*

- Tries to returns the result of `execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] …`; if that fails, returns `undefined`.

*Source: [skill-links.ts:326–328](../../../../packages/vibestack/src/skill-links.ts#L326-L328)*

### `optedOut(project)`

*Takes `project` (`string`); returns `boolean`.*

Returns `git(project, ["config", "--local", "--type=bool", "--get", OPT_OUT]) === "false"`.

*Source: [skill-links.ts:330](../../../../packages/vibestack/src/skill-links.ts#L330)*

### `isOurHook(hook)`

*Takes `hook`; returns `boolean`.*

Returns `isObject(hook) && typeof hook.command === "string" && hook.command.includes(LAUNCHER)`.

*Source: [skill-links.ts:332](../../../../packages/vibestack/src/skill-links.ts#L332)*

### `placeOurHook(items, fresh)`

Vibestack's command in a host's hook list made current in place, or with `fresh` undefined taken out, touching no other command: a group that held only Vibestack's goes with it, and the command is appended when the list lacks it.

*Takes `items` (`unknown[]`) and `fresh` (`Record<string, unknown> | undefined`); returns `unknown[]`.*

- Sets `placed` to `!fresh`.
- Sets `once` to `[]` when `(hook: unknown) => placed`, otherwise `(placed = true, [hook])`.
- Sets `inner` to `fresh.hooks[0] as unknown` when `fresh` and `Array.isArray(fresh.hooks)`, otherwise `fresh`.
- Calls `items.flatMap((item) => { if (isOurHook(item)) return once(fresh); if (!isObject(item) …` (as `kept`).
- Returns `placed ? kept : [...kept, fresh]`.

*Source: [skill-links.ts:338–349](../../../../packages/vibestack/src/skill-links.ts#L338-L349)*

### `claudeSettingsGenerated(project)`

Whether .claude/settings.json is what `link` makes, or nothing yet: not a file of the project's own.

*Takes `project` (`string`); returns `boolean`.*

Calls `path.join(project, ".claude/settings.json")` (as `settings`), then returns `!fs.lstatSync(settings, { throwIfNoEntry: false }) || pointsTo(settings, path.join(projec…`.

*Source: [skill-links.ts:355–358](../../../../packages/vibestack/src/skill-links.ts#L355-L358)*

### `ownClaudeSettingsHold(project)`

What the project's own .claude/settings.json holds of what .agents/claude-settings.json gives Claude Code: Vibestack's SessionStart entry and the guard for every guarded tool, and every deny and ask rule.

*Takes `project` (`string`); returns `{ hooks: boolean; permissions: boolean; }`.*

- Sets `own` to `undefined`.
- Sets `given` to `undefined`.
- Tries to updates `own = JSON.parse(readText(path.join(project, ".claude/settings.js…`; if that fails, returns `{ hooks: false, permissions: false }`.
- Tries to updates `given = JSON.parse(readText(path.join(project, AGENT_HOOKS.claude.f…`; if that fails, updates `given = {}`.
- Sets `listAt` to `(json: unknown, group: string, key: string) => isObject(json) && isObject(json[grou…`.
- Calls `listAt(own, "hooks", "SessionStart").some((item) => isOurHook(item) || (isObject(item) …` (as `starts`).
- Calls `["deny", "ask"].every((key) => listAt(given, "permissions", key).every((rule) => listAt…` (as `permissions`).
- Returns `{ hooks: starts && guards(project, ".claude/settings.json") === "all", permissions }`.

*Source: [skill-links.ts:364–373](../../../../packages/vibestack/src/skill-links.ts#L364-L373)*

### `claudeHookFile(project)`

The file Claude Code reads Vibestack's hooks from: .agents/claude-settings.json through the link `link` makes, or where the project's own .claude/settings.json already holds them, else the local settings beside it.

*Takes `project` (`string`); returns `string`.*

Calls `path.join(project, ".claude/settings.json")` (as `settings`), sets `own` to `fs.lstatSync(path.join(project, ".claude"), { throwIfNoEntry: false })?.isDirectory…`, and returns `own && !ownClaudeSettingsHold(project).hooks ? CLAUDE_LOCAL_SETTINGS : AGENT_HOOKS.claude…`.

*Source: [skill-links.ts:379–384](../../../../packages/vibestack/src/skill-links.ts#L379-L384)*

### `agentDirectoryNotOwn(project, agent)`

The directory an agent's directory is a link to, or a file at its place: what `link` leaves alone and writes nothing through, since other projects may share it.

*Takes `project` (`string`) and `agent` (`string`); returns `string | undefined`.*

Calls `path.join(project, agent)` (as `directory`), calls `fs.lstatSync(directory, { throwIfNoEntry: false })` (as `entry`), returns `undefined` if `entry` is missing or false or `entry.isDirectory()`, and returns `entry.isSymbolicLink() ? realPath(directory) ?? path.resolve(project, fs.readlinkSync(dir…`.

*Source: [skill-links.ts:387–392](../../../../packages/vibestack/src/skill-links.ts#L387-L392)*

### `claudeNotDirectory(project)`

The directory .claude is a link to, or a file at its place.

*Takes `project` (`string`); returns `string | undefined`.*

Returns the result of `agentDirectoryNotOwn(project, ".claude")` — The directory an agent's directory is a link to, or a file at its place: what `link` leaves alone and writes nothing through, since other projects may share it.

*Source: [skill-links.ts:395](../../../../packages/vibestack/src/skill-links.ts#L395)*

### `hookFiles(project, remove, hosts)`

Each hook file of `hosts` and whether Vibestack's entries come out of it: Claude Code's local settings lose them once the link carries them, and every file does with `remove`; none in an agent's directory that is not the project's own.

*Takes `project` (`string`), `remove` (`boolean`), and `hosts` (`readonly AgentHost[]`); returns `["claude" | "codex" | "antigravity" | "cursor" | "gemini" | "droid", string, boolean][]`.*

Returns the result of `hosts.flatMap((host): [AgentHost, string, boolean][] => { if (host !== "claude") return…`.

*Source: [skill-links.ts:401–410](../../../../packages/vibestack/src/skill-links.ts#L401-L410)*

### `editAgentHooks(project, warn, remove, hosts?, only?)`

Put Vibestack's SessionStart entry, and where the host can refuse a tool call its PreToolUse guard, in each agent's hook file, or with `remove` take them out, in `only` that file when it is given; the files changed.

*Takes `project` (`string`), `warn` (`(message: string) => void`), `remove` (`boolean`), optional `hosts` (`readonly AgentHost[]`), and optional `only` (`string`); returns `string[]`.*

- Sets `changed` to `[]`.
- **For each `[host, file, take]` in `hookFiles(project, remove, hosts).filter(([, file]) => only…`:**
  - Sets `{ group, event, entry }` to `AGENT_HOOKS[host]`.
  - Calls `path.join(project, file)` (as `where`).
  - Calls `readText(where)` (as `text`).
  - If `text` is missing and `take`, skips to the next iteration.
  - Sets `json` to `undefined`.
  - Tries to updates `json = text === undefined ? (host === "cursor" ? { version: 1 } : …`; if that fails, updates `json = undefined`.
  - Sets `holder` to `undefined` when `!isObject(json)`, otherwise `group === undefined ? json : json[group] ?? {}`.
  - **If** `!isObject(json)` or `!isObject(holder)` or `!(holder[event] === undefined || Array.isArray(holder[event]))`:
    - Calls `warn(`Preserved ${file}. Expected a JSON object with a list at ${group === undefined ? …`.
    - Skips to the next iteration.
  - Calls `JSON.stringify(json)` (as `before`).
  - Sets `events` to `[[event, entry(sessionStartCommand(host))]]`.
  - If `AGENT_HOOKS[host].guarded`, appends `["PreToolUse", preToolHook()]` to `events`.
  - **If** `events.some(([name]) => !(holder[name] === undefined || Array.isArray(holder[name])))`:
    - Calls `warn(`Preserved ${file}. Expected a list at each of ${events.map(([name]) => name).join…`.
    - Skips to the next iteration.
  - **For each `[name, fresh]` in `events`:**
    - Calls `placeOurHook((holder[name] ?? []) as unknown[], take ? undefined : fresh)` — Vibestack's command in a host's hook list made current in place, or with `fresh` undefined taken out, touching no other command: a group that held only Vibestack's goes with it, and the command is appended when the list lacks it. (as `kept`).
    - **If** `kept.length`:
      - Updates `holder[name] = kept`.
    - **Otherwise:**
      - Reads `delete holder[name]`.
  - **If** `group` is present and `Object.keys(holder).length`:
    - Updates `json[group] = holder`.
  - **Otherwise:**
    - If `group` is present, reads `delete json[group]`.
  - If `text` is present and `JSON.stringify(json)` is `before`, skips to the next iteration.
  - **If** `Object.keys(json).every((key) => key === "version")`:
    - Calls `fs.rmSync(where)`.
  - **Otherwise:**
    - Calls `fs.mkdirSync(path.dirname(where), { recursive: true })`.
    - Calls `fs.writeFileSync(where, JSON.stringify(json, null, 2) + "\n")`.
  - Appends `file` to `changed`.
- Returns `changed`.

*Source: [skill-links.ts:416–453](../../../../packages/vibestack/src/skill-links.ts#L416-L453)*

### `linkAgentHooks(project, warn)`

Give each agent that reads hooks from the project the SessionStart hook that records its session and asks for a worktree's purpose; nothing in a clone that opted out.

*Takes `project` (`string`) and `warn` (`(message: string) => void`); returns `string[]`.*

Returns `optedOut(project) ? [] : editAgentHooks(project, warn, false)`.

*Source: [skill-links.ts:459](../../../../packages/vibestack/src/skill-links.ts#L459)*

### `hookPlace(project)`

Where this clone keeps the worktree hook: its git common directory, the hooks directory git runs, and whether that is inside the git directory.

*Takes `project` (`string`); returns `{ inMain: boolean; common: string; hooks: string; inside: boolean; launcher: any; } | undefined`.*

Sets `[gitDir, common, hooks]` to `git(project, ["rev-parse", "--path-format=absolute", "--absolute-git-dir", "--git-c…`, returns `undefined` if `hooks` is missing or false, calls `path.relative(common, hooks)` (as `relative`), and returns `{ inMain: gitDir === common, common, hooks, inside: !relative.startsWith("..") && !path.i…`.

*Source: [skill-links.ts:462–467](../../../../packages/vibestack/src/skill-links.ts#L462-L467)*

### `noteCommand(common, worktree)`

The command that records a worktree's purpose through the clone's launcher, from its git common directory: it runs with nothing installed in the worktree.

*Takes `common` (`string`) and `worktree` (`string`); returns `string`.*

Returns ``${quote(path.join(common, LAUNCHER))} worktrees note ${quote(worktree)} "<purpose>"``.

*Source: [skill-links.ts:471](../../../../packages/vibestack/src/skill-links.ts#L471)*

### `configHook(project)`

*Takes `project` (`string`); returns `string | undefined`.*

Returns the result of `git(project, ["config", "--local", "--get", `${CONFIG_HOOK}.command`])`.

*Source: [skill-links.ts:473](../../../../packages/vibestack/src/skill-links.ts#L473)*

### `configHooks(project)`

Whether this git runs hooks defined in config, which came in git 2.54.

*Takes `project` (`string`); returns `boolean`.*

Calls `(/(\d+)\.(\d+)/.exec(git(project, ["version"]) ?? "") ?? []).slice(1).map(Number)` (as `[major = 0, minor = 0]`), then returns `major > 2 || (major === 2 && minor >= 54)`.

*Source: [skill-links.ts:476–479](../../../../packages/vibestack/src/skill-links.ts#L476-L479)*

### `writeExecutable(file, text)`

*Takes `file` (`string`) and `text` (`string`); returns `boolean`.*

- Calls `readText(file)` (as `current`).
- Sets `mode` to `fs.statSync(file, { throwIfNoEntry: false })?.mode` when `current` is `text`, otherwise `undefined`.
- Returns `false` if `current` is `text` and `mode` is present and `(mode & 0o111)` is not `0`.
- Calls `path.dirname(file)` (as `dir`).
- Calls `fs.mkdirSync(dir, { recursive: true })`.
- Calls `path.join(dir, `.${path.basename(file)}.${process.pid}.${crypto.randomBytes(4).toString…` (as `tmp`).
- **Tries the following:**
  - Calls `fs.writeFileSync(tmp, text, { mode: 0o755 })`.
  - Calls `fs.chmodSync(tmp, 0o755)`.
  - Calls `fs.renameSync(tmp, file)`.
  **If `error (error)` occurs:**
    - Calls `fs.rmSync(tmp, { force: true })`.
    - Throws `error`.
- Returns `true`.

*Source: [skill-links.ts:481–497](../../../../packages/vibestack/src/skill-links.ts#L481-L497)*

### `launcherEntry(launcher)`

The Vibestack entry the clone's launcher runs, when that file is there.

*Takes `launcher` (`string`); returns `string | undefined`.*

Sets `quoted` to `/^entry=('(?:[^']|'\\'')*')$/m.exec(readText(launcher) ?? "")?.[1]`, calls `quoted?.slice(1, -1).replaceAll("'\\''", "'")` (as `entry`), and returns `entry && fs.existsSync(entry) ? entry : undefined`.

*Source: [skill-links.ts:500–504](../../../../packages/vibestack/src/skill-links.ts#L500-L504)*

### `ownEntry()`

The command-line entry of the Vibestack package this module is part of, or nothing when another program bundled the module.

*Returns `string | undefined`.*

Calls `path.join(import.meta.dirname, `spec${path.extname(import.meta.filename)}`)` (as `entry`), calls `readText(path.join(import.meta.dirname, "../package.json"))` (as `manifest`), and returns `fs.existsSync(entry) && manifest !== undefined && (JSON.parse(manifest) as { name?: unkno…`.

*Source: [skill-links.ts:507–511](../../../../packages/vibestack/src/skill-links.ts#L507-L511)*

### `runsHook(entry)`

Whether the Vibestack at `entry` has the worktree hook and the tool guard: a `post-checkout` told of no checkout and a `pre-tool` given no call do nothing there, and fail in a Vibestack from before them, or one built before them.

*Takes `entry` (`string`); returns `boolean`.*

- Sets `key` to ``${entry}\0${fs.statSync(entry, { throwIfNoEntry: false })?.mtimeMs}``.
- Calls `hookRuns.get(key)` (as `known`).
- Returns `known` if `known` is present.
- Calls `["post-checkout", "pre-tool"].every((hook) => spawnSync(process.execPath, [entry, "work…` (as `runs`).
- Saves `key` in `hookRuns`.
- Returns `runs`.

*Source: [skill-links.ts:520–528](../../../../packages/vibestack/src/skill-links.ts#L520-L528)*

### `wantedLauncher(place)`

The launcher's text, always for a Vibestack that is there and has the hook and the guard: the `vibestack` the main worktree has installed, which outlives any linked worktree; else this package, from the main worktree or when the launcher runs nothing or a Vibestack without the hook or the guard; else nothing, which keeps a working launcher. The installed one is run to see, also when the launcher names it already, as an older link wrote it.

*Takes `place` (`HookPlace`); returns `string | undefined`.*

- Calls `path.join(path.dirname(place.common), "node_modules/vibestack/bin/spec.js")` (as `installed`).
- If `path.basename(place.common)` is ".git" and `fs.existsSync(installed)` and `runsHook(installed)`, returns the result of `launcherText(installed)` — The launcher: any `vibestack` command through this clone's Node and Vibestack. A hook's call does nothing where that Vibestack or any Node is gone. A `post-checkout` that made no worktree ends in the shell, and one that did runs silently and never fails git..
- Calls `launcherEntry(place.launcher)` — The Vibestack entry the clone's launcher runs, when that file is there. (as `current`).
- Sets `own` to `ownEntry()` when `place.inMain` or `current` is missing or false or `!runsHook(current)`, otherwise `undefined`.
- Returns `own && launcherText(own)`.

*Source: [skill-links.ts:536–542](../../../../packages/vibestack/src/skill-links.ts#L536-L542)*

### `marked(file)`

*Takes `file` (`string`); returns `boolean`.*

Returns `readText(file)?.includes(HOOK_MARKER) === true`.

*Source: [skill-links.ts:544](../../../../packages/vibestack/src/skill-links.ts#L544)*

### `withOurLines(text, ours)`

A marked hook script with Vibestack's lines, the marker and each one that runs the launcher, replaced by `ours`. Every other line is the user's and stays; nothing when all that is left is a shebang.

*Takes `text` (`string`) and `ours` (`string[]`); returns `string | undefined`.*

Calls `text.split("\n").flatMap((line) => line.includes(LAUNCHER) ? [] : line.includes(HOOK_MA…` (as `lines`), then returns `lines.every((line) => line.trim() === "" || line.startsWith("#!")) ? undefined : lines.jo…`.

*Source: [skill-links.ts:550–553](../../../../packages/vibestack/src/skill-links.ts#L550-L553)*

### `scriptText(file)`

What the hook script at `file` should hold: Vibestack's lines made current, beside any lines the user added.

*Takes `file` (`string`); returns `string`.*

Returns `withOurLines(readText(file) ?? POST_CHECKOUT, OUR_LINES) ?? POST_CHECKOUT`.

*Source: [skill-links.ts:556](../../../../packages/vibestack/src/skill-links.ts#L556)*

### `scripts(place)`

The `post-checkout` git runs from a hooks directory inside the git directory, then the copy of one that pre-commit's hook runs.

*Takes `place` (`HookPlace`); returns `any[]`.*

Returns `place.inside ? ["post-checkout", PRE_COMMIT_COPY].map((name) => path.join(place.hooks, na…`.

*Source: [skill-links.ts:559](../../../../packages/vibestack/src/skill-links.ts#L559)*

### `ownScript(place)`

The hook script that holds Vibestack's lines: git's own where there is none or it is marked, else pre-commit's copy when that is marked and the hook in front is pre-commit's, which runs it. Another tool's hook, a copy no hook runs, or a hook in a `core.hooksPath` outside the git directory, never is.

*Takes `place` (`HookPlace`); returns `string | undefined`.*

Calls `scripts(place)` — The `post-checkout` git runs from a hooks directory inside the git directory, then the copy of one that pre-commit's hook runs. (as `[hook, copy]`), returns `undefined` if `hook` is missing or false, returns `hook` if `!fs.lstatSync(hook, { throwIfNoEntry: false })` or `marked(hook)`, and returns `readText(hook)?.includes(PRE_COMMIT_SIGN) && marked(copy) ? copy : undefined`.

*Source: [skill-links.ts:566–571](../../../../packages/vibestack/src/skill-links.ts#L566-L571)*

### `theirScript(place)`

The `post-checkout` a person edits where the script is not Vibestack's to write: husky keeps its own beside the `_` directory git runs.

*Takes `place` (`HookPlace`).*

Returns the result of `path.join(place.hooks, path.basename(place.hooks) === "_" ? ".." : "", "post-checkout")`.

*Source: [skill-links.ts:574](../../../../packages/vibestack/src/skill-links.ts#L574)*

### `removeScripts(place)`

Take Vibestack's lines out of each marked script, and the script away when they were all it held; the names changed.

*Takes `place` (`HookPlace`); returns `string[]`.*

- Calls `scripts(place).filter(marked)` (as `ours`).
- **For each `file` in `ours`:**
  - Calls `withOurLines(fs.readFileSync(file, "utf8"), [])` — A marked hook script with Vibestack's lines, the marker and each one that runs the launcher, replaced by `ours`. Every other line is the user's and stays; nothing when all that is left is a shebang. (as `rest`).
  - **If** `rest` is missing:
    - Calls `fs.rmSync(file)`.
  - **Otherwise:**
    - Calls `fs.writeFileSync(file, rest)`.
- Returns the result of `ours.map((file) => path.basename(file))`.

*Source: [skill-links.ts:577–585](../../../../packages/vibestack/src/skill-links.ts#L577-L585)*

### `linkWorktreeHook(project)`

Install the git `post-checkout` hook that records each `git worktree add` in the registry, whichever agent or person runs it: the launcher, then on git 2.54 or later a config hook, which runs beside any hook script, and on older git the hook script, only where none is or in place of the lines of an older copy of Vibestack's own. Another tool's hook is never moved or changed, nor a line the user added to Vibestack's. Idempotent; nothing outside a git repository or in a clone that opted out.

*Takes `project` (`string`); returns `string[]`.*

- Calls `hookPlace(project)` — Where this clone keeps the worktree hook: its git common directory, the hooks directory git runs, and whether that is inside the git directory. (as `place`).
- Returns `[]` if `place` is missing or false or `optedOut(project)`.
- Sets `changed` to `[]`.
- Calls `wantedLauncher(place)` — The launcher's text, always for a Vibestack that is there and has the hook and the guard: the `vibestack` the main worktree has installed, which outlives any linked worktree; else this package, from the main worktree or when the launcher runs nothing or a Vibestack without the hook or the guard; else nothing, which keeps a working launcher. The installed one is run to see, also when the launcher names it already, as an older link wrote it. (as `launcher`).
- If `launcher` and `writeExecutable(place.launcher, launcher)`, appends ``${LAUNCHER} (worktree hook launcher)`` to `changed`.
- **If** `configHooks(project)`:
  - **If** `configHook(project)` is not `POST_CHECKOUT_LINE`:
    - Calls `git(project, ["config", "--local", `${CONFIG_HOOK}.event`, "post-checkout"])`.
    - Calls `git(project, ["config", "--local", `${CONFIG_HOOK}.command`, POST_CHECKOUT_LINE])`.
    - Appends ``${CONFIG_HOOK} (worktree hook)`` to `changed`.
  - Returns `[...changed, ...removeScripts(place).map((name) => `${name} (removed: the config hook run…`.
- Calls `ownScript(place)` — The hook script that holds Vibestack's lines: git's own where there is none or it is marked, else pre-commit's copy when that is marked and the hook in front is pre-commit's, which runs it. Another tool's hook, a copy no hook runs, or a hook in a `core.hooksPath` outside the git directory, never is. (as `script`).
- **If** `script`:
  - Calls `fs.mkdirSync(place.hooks, { recursive: true })`.
  - If `writeExecutable(script, scriptText(script))`, appends ``${path.basename(script)} (worktree hook)`` to `changed`.
- Returns `changed`.

*Source: [skill-links.ts:594–614](../../../../packages/vibestack/src/skill-links.ts#L594-L614)*

### `worktreeHookStatus(project)`

Whether git runs the worktree hook in this clone, and if not, what installs it; nothing outside a git repository.

*Takes `project` (`string`); returns `{ ok: boolean; detail: string; } | undefined`.*

- Calls `hookPlace(project)` — Where this clone keeps the worktree hook: its git common directory, the hooks directory git runs, and whether that is inside the git directory. (as `place`).
- Returns `undefined` if `place` is missing or false.
- Returns `{ ok: true, detail: `off (${OPT_OUT}=false): \`git config --local --unset ${OPT_OUT}\` an…` if `optedOut(project)`.
- Sets `registered` to `{ ok: true, detail: "each `git worktree add` is registered" }`.
- Sets `absent` to `{ ok: false, detail: `not installed: run \`${vibestackCommand("link")}\`` }`.
- Returns `absent` if `!fs.existsSync(place.launcher)`.
- Calls `launcherEntry(place.launcher)` — The Vibestack entry the clone's launcher runs, when that file is there. (as `entry`).
- Returns `{ ok: false, detail: `${place.launcher} runs a Vibestack that is not there: run \`${vibes…` if `entry` is missing or false.
- Calls `ownEntry()` — The command-line entry of the Vibestack package this module is part of, or nothing when another program bundled the module. (as `self`).
- Returns `{ ok: false, detail: `${place.launcher} runs a Vibestack without the worktree hook or the…` if `entry` is not `self` and `!runsHook(entry)`.
- Returns `configHook(project) === POST_CHECKOUT_LINE ? registered : absent` if `configHooks(project)`.
- Calls `ownScript(place)` — The hook script that holds Vibestack's lines: git's own where there is none or it is marked, else pre-commit's copy when that is marked and the hook in front is pre-commit's, which runs it. Another tool's hook, a copy no hook runs, or a hook in a `core.hooksPath` outside the git directory, never is. (as `script`).
- Returns `readText(script) === scriptText(script) ? registered : absent` if `script`.
- Calls `theirScript(place)` — The `post-checkout` a person edits where the script is not Vibestack's to write: husky keeps its own beside the `_` directory git runs. (as `theirs`).
- Returns `registered` if `readText(theirs)?.includes(LAUNCHER)`.
- Returns `{ ok: false, detail: `${place.inside ? `${theirs} is another tool's` : `core.hooksPath is…`.

*Source: [skill-links.ts:617–637](../../../../packages/vibestack/src/skill-links.ts#L617-L637)*

### `guards(project, file)`

Whether Vibestack's PreToolUse entry for every guarded tool is in the Claude Code settings file `file`, read through any link.

*Takes `project` (`string`) and `file` (`string`); returns `"some" | "all" | undefined`.*

- Sets `json` to `undefined`.
- Tries to updates `json = JSON.parse(readText(path.join(project, file)) ?? "")`; if that fails, returns `undefined`.
- Sets `list` to `isObject(json) && isObject(json.hooks) && Array.isArray(json.hooks.PreToolUse) ? js…`.
- Calls `list.filter((item) => isObject(item) && Array.isArray(item.hooks) && item.hooks.some(is…` (as `ours`).
- Returns `ours.some((item) => item.matcher === GUARDED_TOOLS) ? "all" : ours.length ? "some" : unde…`.

*Source: [skill-links.ts:640–646](../../../../packages/vibestack/src/skill-links.ts#L640-L646)*

### `toolGuardStatus(project)`

Whether Claude Code passes each tool call through the guard in this project, and if not, what puts it there; nothing outside a git repository, before init, or in a clone that opted out.

*Takes `project` (`string`); returns `{ ok: boolean; detail: string; } | undefined`.*

- Returns `undefined` if `!hookPlace(project)` or `optedOut(project)` or `!fs.lstatSync(path.join(project, SKILL_ROOT), { throwIfNoEntry: false })?.isDirectory()`.
- Calls `[".claude/settings.json", CLAUDE_LOCAL_SETTINGS].map((file) => guards(project, file))` (as `found`).
- Returns `{ ok: true, detail: "Claude Code passes each tool call through it" }` if `found.includes("all")`.
- Calls `path.join(project, ".claude")` (as `directory`).
- Sets `linkedTo` to `fs.lstatSync(directory, { throwIfNoEntry: false })?.isSymbolicLink() ? realPath(dir…`.
- Sets `local` to `claudeHookFile(project) === CLAUDE_LOCAL_SETTINGS`.
- Sets `command` to `local || guards(project, AGENT_HOOKS.claude.file) === "all" ? vibestackCommand("lin…`.
- Sets `fix` to ``run \`${command}\``` when `linkedTo` is missing, otherwise ``.claude is a link to ${linkedTo}, …`.
- Sets `where` to ``.claude/settings.json or ${CLAUDE_LOCAL_SETTINGS}`` when `local`, otherwise `".claude/settings.jso…`.
- Returns `{ ok: false, detail: found.includes("some") ? `the tool guard in ${where} misses tools th…`.

*Source: [skill-links.ts:649–661](../../../../packages/vibestack/src/skill-links.ts#L649-L661)*

### `unlinkWorktreeHook(project, warn)`

Remove the worktree hook from this clone and record that `link` installs it no more, then take Vibestack's SessionStart entries out of the project's agent hook files.

*Takes `project` (`string`) and `warn` (`(message: string) => void`); returns `string[]`.*

- Calls `hookPlace(project)` — Where this clone keeps the worktree hook: its git common directory, the hooks directory git runs, and whether that is inside the git directory. (as `place`).
- Sets `removed` to `[]`.
- **If** `place`:
  - Appends `...removeScripts(place).map((name) => `${name} (worktree ho…` to `removed`.
  - **If** `configHook(project)` is not `undefined`:
    - Calls `git(project, ["config", "--local", "--remove-section", CONFIG_HOOK])`.
    - Appends `CONFIG_HOOK` to `removed`.
  - **If** `fs.existsSync(place.launcher)`:
    - Calls `fs.rmSync(place.launcher)`.
    - Appends `LAUNCHER` to `removed`.
  - **If** `!optedOut(project)`:
    - Calls `git(project, ["config", "--local", OPT_OUT, "false"])`.
    - Appends ``${OPT_OUT}=false (link installs it no more)`` to `removed`.
- Returns `[...removed, ...editAgentHooks(project, warn, true)]`.

*Source: [skill-links.ts:664–683](../../../../packages/vibestack/src/skill-links.ts#L664-L683)*

### `setupProjectAgents(project, warn)`

*Takes `project` (`string`) and `warn` (`(message: string) => void`); returns `string[]`.*

- Calls `resolvePackageAssets()` — Locate bundled Vibestack assets, checking `assets/` in the package first and falling back to the monorepo root in dev. (as `assets`).
- Calls `path.join(project, SKILL_ROOT)` (as `canonical`).
- Sets `added` to `[]`.
- Sets `record` to `(file: string) => added.push(path.relative(project, file).split(path.sep).join("/"))`.
- Helper **`migrate(source, destination)`:**
  - Returns if `pointsTo(source, destination)` and `fs.existsSync(destination)`.
  - **If** `fs.lstatSync(source).isSymbolicLink()`:
    - Calls `warn(`Preserved ${source}. Expected skill content, not a redirected path.`)`.
    - Returns.
  - If `pointsTo(destination, source)`, calls `fs.unlinkSync(destination)`.
  - Calls `fs.lstatSync(destination, { throwIfNoEntry: false })` (as `existing`).
  - **If** `existing` is missing or false:
    - Calls `fs.renameSync(source, destination)`.
    - Calls `record(destination)`.
  - **Otherwise:**
    - Calls `fs.lstatSync(source)` (as `entry`).
    - **If** `entry.isDirectory()` and `existing.isDirectory()`:
      - **For each `name` in `fs.readdirSync(source)`:**
        - Calls `migrate(path.join(source, name), path.join(destination, name))`.
      - If `!fs.readdirSync(source).length`, calls `fs.rmdirSync(source)`.
    - **Otherwise:**
      - **If** `entry.isFile()` and `existing.isFile()` and `fs.readFileSync(source).equals(fs.readFileSync(destination))`:
        - Calls `fs.unlinkSync(source)`.
      - **Otherwise:**
        - Calls `warn(`Preserved ${source} and ${destination}. Conflicting skill content.`)`.
- Helper **`addSkillsFrom(sourceBase, rel)`:**
  - Sets `source` to `path.join(sourceBase, rel)` when `rel`, otherwise `sourceBase`.
  - Sets `destination` to `path.join(canonical, rel)` when `rel`, otherwise `canonical`.
  - Returns if `source` is `destination` or `!fs.existsSync(source)`.
  - Calls `fs.lstatSync(destination, { throwIfNoEntry: false })` (as `existing`).
  - Returns if `existing` and `!existing.isDirectory()`.
  - **For each `entry` in `fs.readdirSync(source, { withFileTypes: true })`:**
    - If `entry.name` is ".DS_Store", skips to the next iteration.
    - Sets `nextRel` to `path.join(rel, entry.name)` when `rel`, otherwise `entry.name`.
    - **If** `entry.isDirectory()`:
      - Calls `addSkillsFrom(sourceBase, nextRel)`.
    - **Otherwise:**
      - **If** `entry.isFile()` and `!fs.lstatSync(path.join(canonical, nextRel), { throwIfNoEntry: false })`:
        - Calls `fs.mkdirSync(destination, { recursive: true })`.
        - Calls `fs.copyFileSync(path.join(source, entry.name), path.join(canonical, nextRel))`.
        - Calls `record(path.join(canonical, nextRel))`.
- Calls `path.join(project, ".claude")` (as `claudeDirectory`).
- Calls `path.join(claudeDirectory, "skills")` (as `prevSkills`).
- Calls `availableDirectory(path.dirname(canonical), warn)` (as `hasAgents`).
- **If** `hasAgents` and `pointsTo(canonical, prevSkills)` and `fs.lstatSync(claudeDirectory, { throwIfNoEntry: false })?.isDirectory()` and `fs.lstatSync(pre…`:
  - Calls `fs.unlinkSync(canonical)`.
  - Calls `fs.renameSync(prevSkills, canonical)`.
  - Calls `record(canonical)`.
- Sets `hasCanonical` to `hasAgents && availableDirectory(canonical, warn)`.
- **If** `hasCanonical`:
  - Calls `fs.mkdirSync(canonical, { recursive: true })`.
  - **If** `fs.lstatSync(claudeDirectory, { throwIfNoEntry: false })?.isDirectory()` and `fs.lstatSync(prevSkills, { throwIfNoEntry: false })?.isDirectory…`:
    - **For each `name` in `fs.readdirSync(prevSkills)`:**
      - Calls `migrate(path.join(prevSkills, name), path.join(canonical, name))`.
    - Calls `fs.readdirSync(prevSkills)` (as `remaining`).
    - **If** `remaining.every((name) => pointsTo(path.join(prevSkills, name), path.join(canonical, name)))`:
      - **For each `name` in `remaining`:**
        - Calls `fs.unlinkSync(path.join(prevSkills, name))`.
      - Calls `fs.rmdirSync(prevSkills)`.
  - **For each `name` in `fs.readdirSync(canonical)`:**
    - Calls `path.join(canonical, name)` (as `destination`).
    - Calls `path.join(prevSkills, name)` (as `source`).
    - If `pointsTo(destination, source)` and `!fs.existsSync(source)`, calls `fs.unlinkSync(destination)`.
  - **For each `dir` in `assets.skillsDirs`:**
    - Calls `addSkillsFrom(dir)`.
  - Sets `settings` to `".agents/claude-settings.json"`.
  - **If** `!fs.lstatSync(path.join(project, settings), { throwIfNoEntry: false })` and `fs.existsSync(assets.claudeSettings)`:
    - Calls `fs.writeFileSync(path.join(project, settings), projectClaudeSettings(assets))`.
    - Appends `settings` to `added`.
  - Appends `...linkAgentHooks(project, warn)` to `added`.
- Calls `path.join(project, "CLAUDE.md")` (as `claude`).
- Calls `fs.lstatSync(claude, { throwIfNoEntry: false })` (as `entry`).
- Sets `own` to `fs.readFileSync(claude, "utf8")` when `entry?.isFile()`, otherwise `undefined`.
- **If** `fs.existsSync(path.join(project, "AGENTS.md"))` and `realPath(claude)` is not `realPath(path.join(project, "AGENTS.md"))`:
  - **If** `own` is present and `claudeMdImportsOldBlock(project)` and `own.replace(MARKED_BLOCK, "").trim()` is not "@AGENTS.md":
    - Calls `fs.writeFileSync(claude, own.replace(MARKED_BLOCK, ""))`.
    - Appends `"CLAUDE.md (imports AGENTS.md in place of its older Vibesta…` to `added`.
  - **Otherwise:**
    - **If** `own?.trim()` is "" or `own?.trim()` is "@AGENTS.md" or `own` is present and `claudeMdImportsOldBlock(project)`:
      - Calls `fs.unlinkSync(claude)`.
      - Calls `link(path.join(project, "AGENTS.md"), claude, "file")`.
      - Appends `"CLAUDE.md (symlink to AGENTS.md)"` to `added`.
    - **Otherwise:**
      - **If** `own` is present and `claudeMdReads(project)` is "own":
        - Sets `eol` to `"\r\n"` when `own.includes("\r\n")`, otherwise `"\n"`.
        - Calls `own.replace(MARKED_BLOCK, "").trimEnd()` (as `kept`).
        - Calls `fs.writeFileSync(claude, `${kept}${kept ? eol + eol : ""}@AGENTS.md${eol}`)`.
        - Appends `holdsMarkedBlock(own) ? "CLAUDE.md (imports AGENTS.md in pl…` to `added`.
- Appends `...linkProjectAgents(project, warn)` to `added`.
- Returns `added`.

*Source: [skill-links.ts:685–785](../../../../packages/vibestack/src/skill-links.ts#L685-L785)*

### `(IfStatement)()`

Reads `if (import.meta.main) { const cwd = process.cwd(); const target = fs.existsSync(path.join(cwd, ".ag…`.

*Source: [skill-links.ts:787–791](../../../../packages/vibestack/src/skill-links.ts#L787-L791)*
