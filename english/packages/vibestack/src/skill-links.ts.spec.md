# skill-links.ts

*Source: [packages/vibestack/src/skill-links.ts](../../../../packages/vibestack/src/skill-links.ts) · TypeScript · rev `8e1e05c60c61`*

## Data Shapes & Contracts

### `PackageAssets` *(Data Shape)* · [skill-links.ts:30–40](../../../../packages/vibestack/src/skill-links.ts#L30-L40)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **pkgRoot** | text | required |
| **version** | text | required |
| **agentsMd** | text | required |
| **specMd** | text | required |
| **claudeSettings** | text | required |
| **templateWorkspace** | text | required |
| **skillsDirs** | list of text | required |
| **packageJson** | map from text to any value | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`AgentHost`** | type | `keyof typeof AGENT_HOOKS` | [skill-links.ts:319](../../../../packages/vibestack/src/skill-links.ts#L319) |
| **`HookPlace`** | type | `NonNullable<ReturnType<typeof hookPlace>>` | [skill-links.ts:468](../../../../packages/vibestack/src/skill-links.ts#L468) |

## Behavior

### `isRecord(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [skill-links.ts:6–7](../../../../packages/vibestack/src/skill-links.ts#L6-L7)*

### `shellQuote(word)`

Single-quote a word for POSIX shells when it contains anything outside safe filename/flag characters.

*Takes `word` (text); returns text.*

Returns `/^[\w@%+=:,./-]+$/.test(word) ? word : `'${word.replaceAll("'", "'\\''")}'``.

*Source: [skill-links.ts:10](../../../../packages/vibestack/src/skill-links.ts#L10)*

### `SKILL_ROOT`

*Returns `".agents/skills"`.*

Sets the skill root (`SKILL_ROOT`) to ".agents/skills".

*Source: [skill-links.ts:12](../../../../packages/vibestack/src/skill-links.ts#L12)*

### `vibestackCommand(args)`

A Vibestack command as every hint names it: through pnpm, since a project's `vibestack` is a dependency's bin and not on PATH.

*Takes `args` (text); returns text.*

Returns ``pnpm exec vibestack ${args}``.

*Source: [skill-links.ts:15–17](../../../../packages/vibestack/src/skill-links.ts#L15-L17)*

### `WORKTREE_DIR`

Where `vibestack worktrees add` puts a worktree, under the main worktree's root.

*Returns `".worktrees"`.*

Sets the worktree directory (`WORKTREE_DIR`) to ".worktrees".

*Source: [skill-links.ts:20](../../../../packages/vibestack/src/skill-links.ts#L20)*

### `REGISTRY`

The worktree registry, at the main worktree's root and ignored by git.

*Returns `".worktrees.json"`.*

Sets the registry (`REGISTRY`) to ".worktrees.json".

*Source: [skill-links.ts:22](../../../../packages/vibestack/src/skill-links.ts#L22)*

### `TOOL_IGNORE_DIRS`

*Returns `["gen", ".spec-cache", ".studio", "dist", ".vibe", ".cache", ".turbo", ".alchemy", ".wrangler", ".worktrees"]`.*

Sets the tool ignore dirs (`TOOL_IGNORE_DIRS`) to `["gen", ".spec-cache", ".studio", "dist", ".vibe", ".cache", ".turbo", ".alchemy", …`.

*Source: [skill-links.ts:23](../../../../packages/vibestack/src/skill-links.ts#L23)*

### `GENERATED_AGENT_DIRECTORIES`

*Returns list of text.*

Sets the generated agent directories (`GENERATED_AGENT_DIRECTORIES`) to `[".claude", ".codex", ".cursor", ".droid", ".factory", ".gemini", ".grok", ".grokbo…`.

*Source: [skill-links.ts:24](../../../../packages/vibestack/src/skill-links.ts#L24)*

### `IN_REPO_WORKTREES`

Where agents keep worktrees inside the repository, under the main worktree's root.

| Key | Value |
| :--- | :--- |
| `claude` | ".claude/worktrees" |
| `muse` | ".muse/worktrees" |

*Source: [skill-links.ts:26](../../../../packages/vibestack/src/skill-links.ts#L26)*

### `GENERATED_AGENT_IGNORES`

What git ignores of the agents' directories: the links `link` makes, Claude Code's local settings, and the worktrees an agent keeps in the repository; never the project's own Claude Code settings, commands or instructions.

*Returns list of text.*

Sets the generated agent ignores (`GENERATED_AGENT_IGNORES`) to `["/.claude/skills", "/.claude/settings.json", "/.claude/settings.local.json", `/${I…`.

*Source: [skill-links.ts:28](../../../../packages/vibestack/src/skill-links.ts#L28)*

### `resolvePackageAssets(basePkgDir?)`

Locate bundled Vibestack assets, checking `assets/` in the package first and falling back to the monorepo root in dev.

*Takes optional `basePkgDir`; returns `PackageAssets`.*

```mermaid
flowchart TD
    s1(["resolvePackageAssets"])
    s2["Set package root"]
    s1 --> s2
    s3["Builds path from pkgRoot / assets"]
    s2 --> s3
    s4["Checks whether assetsDir exists"]
    s3 --> s4
    s5["Set repository root"]
    s4 --> s5
    s6["Parses fs.readFileSync(path.join(pkgRoot, pac…"]
    s5 --> s6
    s7["Set pickFile(inAssets, inRepo)"]
    s6 --> s7
    s8["Builds path from assetsDir / skills"]
    s7 --> s8
    s9["Builds path from pkgRoot / SKILL_ROOT"]
    s8 --> s9
    s10["Set repository skills"]
    s9 --> s10
    s11["Set skills dirs"]
    s10 --> s11
    s12{"the has assets exists?"}
    s11 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14(["Return { pkgRoot, version: typeof pkgJson.…"])
    s12 --> s14
```

- Sets the package root to the base package directory when `fs.existsSync(path.join(basePkgDir, "package.json"))`, otherwise `path.resolve(im…`.
- Builds a temporary path alongside the destination.
- Checks whether `assetsDir` exists.
- Sets the repository root to whether the has assets is missing and `path.basename(path.dirname(pkgRoot))` is `"packages" ? path.resolve(pk…`.
- Parses `fs.readFileSync(path.join(pkgRoot, "package.json"), "utf8")` as JSON.
- Helper **`pickFile(inAssets, inRepo)`:**
  - Builds a temporary path alongside the destination.
  - Returns the in assets path if `fs.existsSync(inAssetsPath)`.
  - Builds a temporary path alongside the destination.
  - Returns the in package path when `fs.existsSync(inPkgPath)`, otherwise returns `repoRoot ? path.join(repoRoot, inRepo) : inAssetsPath`.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Sets the repository skills to `path.join(repoRoot, SKILL_ROOT)` when the repository root exists, otherwise nothing (`undefined`).
- Sets the skills dirs to an empty list.
- When the has assets exists:
  - If `fs.existsSync(assetSkills)`, appends the asset skills to the skills dirs.
- Otherwise:
  - If the repository skills exists and `fs.existsSync(repoSkills)` and the repository root is not the package root, appends the repository skills to the skills dirs.
  - If `fs.existsSync(pkgSkills)`, appends the package skills to the skills dirs.
- Returns `{ pkgRoot, version: typeof pkgJson.version === "string" ? pkgJson.version : "0.0.0", agen…`.

*Source: [skill-links.ts:43–79](../../../../packages/vibestack/src/skill-links.ts#L43-L79)*

### `availableDirectory(directory, warn)`

*Takes `directory` (text) and `warn` (function returning nothing); returns yes/no flag.*

Calls `fs.lstatSync(directory, { throwIfNoEntry: false })`, returns true if the entry is missing or `entry.isDirectory()`, calls `warn(`Preserved ${directory}. Expected a project directory.`)`, and returns false.

*Source: [skill-links.ts:81–86](../../../../packages/vibestack/src/skill-links.ts#L81-L86)*

### `pointsTo(destination, source)`

*Takes `destination` (text) and `source` (text); returns yes/no flag.*

Calls `fs.lstatSync(destination, { bigint: true, throwIfNoEntry: false })`, returns whether `path.resolve(path.dirname(destination), fs.readlinkSync(destination))` is the source if `entry?.isSymbolicLink()`, sets the target to whether `entry?.isFile()` and the entry's nlink exceeds `1n ? fs.statSync(source, { bigint: true, throwIfNo…`, and returns whether the target is present and `target.ino === entry!.ino` and `target.dev === entry!.dev`.

*Source: [skill-links.ts:88–93](../../../../packages/vibestack/src/skill-links.ts#L88-L93)*

### `copied(destination, source)`

*Takes `destination` (text) and `source` (text).*

Returns whether `fs.lstatSync(destination, { throwIfNoEntry: false })?.isFile()` is true and `fs.statSync(so…`.

*Source: [skill-links.ts:95–96](../../../../packages/vibestack/src/skill-links.ts#L95-L96)*

### `link(source, destination, type)`

*Takes `source` (text), `destination` (text), and `type` ("dir" or "file").*

- Tries the following:
  - Calls `fs.symlinkSync(path.relative(path.dirname(destination), source), destination, type)`.
  If `error (error)` occurs:
    - Throws `error` if `!(error instanceof Error && "code" in error && error.code === "EPERM")`.
    - When the type is "dir":
      - Calls `fs.symlinkSync(source, destination, "junction")`.
    - Otherwise:
      - Tries to call `fs.linkSync(source, destination)`; if that fails, calls `fs.copyFileSync(source, destination, fs.constants.COPYFILE_EXCL)`.

*Source: [skill-links.ts:98–106](../../../../packages/vibestack/src/skill-links.ts#L98-L106)*

### `realPath(file)`

*Takes `file` (text).*

- Tries to delegates to `fs.realpathSync(file)`; if that fails, returns nothing (`undefined`).

*Source: [skill-links.ts:108](../../../../packages/vibestack/src/skill-links.ts#L108)*

### `withoutMarkers(text)`

A Markdown text without the lines that mark Vibestack's block, its line endings made one and its ends trimmed: a copy that only one of two files marked is the same text.

*Takes `text` (text); returns text.*

Trims whitespace from `text.replace(/\r\n/g, "\n").split("\n").filter((line) => !/^<!-- vibestack:(?:start|end) -->$/.test(line.trim())).join("\n")`.

*Source: [skill-links.ts:111](../../../../packages/vibestack/src/skill-links.ts#L111)*

### `holdsMarkedBlock(text)`

Whether a CLAUDE.md holds Vibestack's marked block, as one that copied AGENTS.md before AGENTS.md changed does.

*Takes `text` (optional text); returns yes/no flag.*

Returns whether the text is set and `MARKED_BLOCK.test(text)`.

*Source: [skill-links.ts:117](../../../../packages/vibestack/src/skill-links.ts#L117)*

### `claudeMdReads(project)`

How the project's CLAUDE.md brings Claude Code the AGENTS.md beside it: it is absent, it reads it (a link to it, the file AGENTS.md links to, a copy of it, or a file that imports it), it is the project's own and does not, or it links elsewhere.

*Takes `project` (text); returns "own", "absent", "reads", or "elsewhere".*

```mermaid
flowchart TD
    s1(["claudeMdReads"])
    s2["Builds path from project / CLAUDE.md"]
    s1 --> s2
    s3["Builds path from project / AGENTS.md"]
    s2 --> s3
    s4["fs.lstatSync(claude, { throwIfNoEntry: false …"]
    s3 --> s4
    s5{"the entry is missing?"}
    s4 --> s5
    s6["Return absent"]
    s5 -- "Yes" --> s6
    s7["readText(claude)"]
    s5 --> s7
    s8["readText(agents)"]
    s7 --> s8
    s9{"pointsTo(claude, agents) or realPath(claude…?"}
    s8 --> s9
    s10["Return reads"]
    s9 -- "Yes" --> s10
    s11{"entry.isSymbolicLink()?"}
    s9 --> s11
    s12["realPath(claude)"]
    s11 -- "Yes" --> s12
    s13(["Return text !== undefined && importsAgents…"])
    s11 --> s13
```

- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Calls `fs.lstatSync(claude, { throwIfNoEntry: false })`.
- Returns "absent" if the entry is missing.
- Calls `readText(claude)`.
- Calls `readText(agents)`.
- Returns "reads" if `pointsTo(claude, agents)` or `realPath(claude)` is not undefined and `realPath(claude)` is `realPath(agents)` or `(text` is not `undefined && agentsText …`.
- When `entry.isSymbolicLink()`:
  - Calls `realPath(claude)`.
  - Returns whether the text is present and the target is present and `importsAgentsMd(text, [path.dirname(target)…`.
- Returns text !== undefined && importsAgentsMd(text, [project], agents) ? "reads" : "own.

*Source: [skill-links.ts:123–136](../../../../packages/vibestack/src/skill-links.ts#L123-L136)*

### `claudeMdImportsOldBlock(project)`

Whether the project's CLAUDE.md is a file of its own that imports AGENTS.md but still holds an older copy of Vibestack's marked block, as init wrote one that copied AGENTS.md, so Claude Code reads both; a copy of AGENTS.md is upgrade's.

*Takes `project` (text); returns yes/no flag.*

Builds a temporary path alongside the destination, sets the text to `readText(claude)` when `fs.lstatSync(claude, { throwIfNoEntry: false })?.isFile()`, otherwise `unde…`, calls `readText(path.join(project, "AGENTS.md"))`, and returns whether `holdsMarkedBlock(text)` and the agents text is present and `realPath(claude)` is not `realPath(path.…`.

*Source: [skill-links.ts:142–148](../../../../packages/vibestack/src/skill-links.ts#L142-L148)*

### `agentsImportFor(project)`

The import line that brings AGENTS.md into the file the project's CLAUDE.md links to, written from that file's directory.

*Takes `project` (text); returns text.*

Calls `realPath(path.join(project, "CLAUDE.md"))`, builds a temporary path alongside the destination, and returns whether ``@${target` is `undefined ? "AGENTS.md" : path.relative(path.dirname(target), realPath(age…`.

*Source: [skill-links.ts:151–155](../../../../packages/vibestack/src/skill-links.ts#L151-L155)*

### `importsAgentsMd(text, bases, agents)`

Whether a CLAUDE.md imports AGENTS.md as Claude Code reads an import: `@` and a path naming an AGENTS.md that, from one of `bases`, is the project's, after a space or at a line's start, in a sentence or on its own line, outside code.

*Takes `text` (text), `bases` (list of text), and `agents` (text); returns yes/no flag.*

Calls `text.replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^ {0,3}\1[^\n]*$|(?![\s\S]))/gm, "…`, calls `realPath(agents)`, and checks whether any item in `[...prose.matchAll(/(?:^|\s)@((?:[^\s@()[\]]*\/)?AGENTS\.md)(?=$|\s|[.,;:!?)\]])/gm)]` `([, file]) => bases.some((base) => realPath(path.resolve(ba…`.

*Source: [skill-links.ts:161–166](../../../../packages/vibestack/src/skill-links.ts#L161-L166)*

### `linkProjectAgents(project, warn?)`

Fast, postinstall-safe symlink refresher (`vibestack link`). Creates/updates only gitignored local links for AI coding agents and CLAUDE.md. Never mutates package.json, .gitignore, or any tracked project file.

*Takes `project` (text) and optional `warn` (function returning nothing); returns list of text.*

- Builds a temporary path alongside the destination.
- Sets the linked to an empty list.
- Helper **`record(file)`** — Appends `path.relative(project, file).split(path.sep).join("/")` to the linked.
- Helper **`ensureLink(source, destination, type, preserved)`:**
  - Helper **`note()`** — If the preserved exists, calls `warn(preserved)`.
  - Helper **`holds()`** — Returns whether `pointsTo(destination, source)` or the type is "file" and `copied(destination, source)`.
  - Returns if `holds()`.
  - If the source is the canonical and `pointsTo(destination, path.join(project, ".claude/skills"))`, calls `fs.unlinkSync(destination)`.
  - When `!fs.lstatSync(destination, { throwIfNoEntry: false })`:
    - Gets the parent directory of `destination`.
    - Creates directory `parent`.
    - Tries the following:
      - Calls `link(source, destination, type)`.
      - Calls `record(destination)`.
      If `error (error)` occurs:
        - Throws `error` if `!(error instanceof Error && "code" in error && error.code === "EEXIST")`.
        - If `!holds()`, calls `note()`.
  - Otherwise:
    - Calls `note()`.
- When `fs.lstatSync(canonical, { throwIfNoEntry: false })?.isDirectory()`:
  - Sorts `fs.readdirSync(canonical, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith(".")
        && fs.statSync(path.join(canonical, entry.name, "SKILL.md"), { throwIfNoEntry: false })?.isFile())
      .map((entry) => entry.name)`.
  - Builds a temporary path alongside the destination.
  - Walks through each agent in the generated agent directories (`GENERATED_AGENT_DIRECTORIES`):
    - Builds a temporary path alongside the destination.
    - When `availableDirectory(parent, warn)`:
      - Builds a temporary path alongside the destination.
      - When `fs.lstatSync(destination, { throwIfNoEntry: false })?.isDirectory()`:
        - Walks through each entry in `fs.readdirSync(destination, { withFileTypes: true })`:
          - Builds a temporary path alongside the destination.
          - Sets the target to `path.resolve(destination, fs.readlinkSync(link))` when `entry.isSymbolicLink()`, otherwise `undefin…`.
          - If the target exists and `path.dirname(target)` is the canonical and `!fs.existsSync(target)`, calls `fs.unlinkSync(link)`.
        - Walks through each name in the skills:
          - Calls `ensureLink(path.join(canonical, name), path.join(destination, name), "dir")`.
      - Otherwise:
        - Calls `ensureLink(canonical, destination, "dir")`.
      - When the agent is ".claude" and `fs.existsSync(settingsPath)`:
        - Builds a temporary path alongside the destination.
        - Calls `ownClaudeSettingsHold(project)` (What the project's own .claude/settings.json holds of what .agents/claude-settings.json gives Claude Code: Vibestack's SessionStart entry and the guard for every guarded tool, and every deny and ask rule.).
        - Sets the missing to `[...holds.hooks ? [] : [`Vibestack's hooks are in ${CLAUDE_LOCAL_SETTINGS}`], ...ho…`.
        - Calls `ensureLink(settingsPath, own, "file", missing.length ? `Preserved ${own}, so ${missing.…`.
  - If `!claudeSettingsGenerated(project)` and `!optedOut(project)`, appends `...editAgentHooks(project, warn, false, ["claude"], CLAUDE_…` to the linked.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(agentsFile)`:
  - Calls `fs.lstatSync(claudeFile, { throwIfNoEntry: false })`.
  - When the existing is missing:
    - Tries the following:
      - Calls `link(agentsFile, claudeFile, "file")`.
      - Appends "CLAUDE.md" to the linked.
      If `error (error)` occurs:
        - Throws `error` if `!(error instanceof Error && "code" in error && error.code === "EEXIST")`.
        - If `!pointsTo(claudeFile, agentsFile)`, calls `warn(`Preserved ${claudeFile}. Expected a link to AGENTS.md.`)`.
  - Otherwise:
    - If `existing.isSymbolicLink()` and `claudeMdReads(project)` is "elsewhere", calls `warn(`Preserved ${claudeFile}. Expected a link to AGENTS.md.`)`.
- Appends `...linkWorktreeHook(project)` to the linked.
- Returns the linked.

*Source: [skill-links.ts:173–243](../../../../packages/vibestack/src/skill-links.ts#L173-L243)*

### `projectClaudeSettings(assets)`

The Claude Code settings a project gets: the bundled permissions, less the rules for Vibestack's own directories, and the worktree hook.

*Takes `assets` (`PackageAssets`); returns text.*

Parses `fs.readFileSync(assets.claudeSettings, "utf8")` as JSON, filters the permissions' deny to items where `!/\/(?:vibestack|packages\/studio|template|exampl…`, and returns `JSON.stringify({ permissions: { ...permissions, deny }, ...(hooks ? { hooks } : {}) }, nu…`.

*Source: [skill-links.ts:246–250](../../../../packages/vibestack/src/skill-links.ts#L246-L250)*

### `quote(text)`

*Takes `text` (text); returns text.*

Returns ``'${text.replaceAll("'", "'\\''")}'``.

*Source: [skill-links.ts:264](../../../../packages/vibestack/src/skill-links.ts#L264)*

### `throughLauncher(args)`

A shell line that runs the clone's launcher where there is one and never fails, so it is safe in any hook of any clone.

*Takes `args` (text); returns text.*

Returns whether ``f="$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null)/${LAUNCHER}"; [ …`.

*Source: [skill-links.ts:267–268](../../../../packages/vibestack/src/skill-links.ts#L267-L268)*

### `POST_CHECKOUT_LINE`

What git runs after a checkout: the hook script's one line, the config hook's command, to which git appends `"$@"`, and the line for another tool's hook.

*Returns text.*

Calls `throughLauncher(`worktrees hook post-checkout "$@"`)` (A shell line that runs the clone's launcher where there is one and never fails, so it is safe in any hook of any clone.).

*Source: [skill-links.ts:271](../../../../packages/vibestack/src/skill-links.ts#L271)*

### `sessionStartCommand(host)`

*Takes `host` (`AgentHost`); returns text.*

Delegates to `throughLauncher(`worktrees hook session-start --host ${host}`)` (A shell line that runs the clone's launcher where there is one and never fails, so it is safe in any hook of any clone.).

*Source: [skill-links.ts:276](../../../../packages/vibestack/src/skill-links.ts#L276)*

### `PRE_TOOL_COMMAND`

The guard every tool call passes first (guard.ts): it refuses edits to what the tools own and new Markdown documents, and asks before `accept unproved`.

*Returns text.*

Calls `throughLauncher("worktrees hook pre-tool")` (A shell line that runs the clone's launcher where there is one and never fails, so it is safe in any hook of any clone.).

*Source: [skill-links.ts:278](../../../../packages/vibestack/src/skill-links.ts#L278)*

### `launcherText(entry)`

The launcher: any `vibestack` command through this clone's Node and Vibestack. A hook's call does nothing where that Vibestack or any Node is gone. A `post-checkout` that made no worktree ends in the shell, and one that did runs silently and never fails git.

*Takes `entry` (text); returns text.*

Returns whether ``#!/bin/sh node=${quote(process.execPath)} [ -x "$node" ] || node=node entry=${quote(entr…`.

*Source: [skill-links.ts:287–302](../../../../packages/vibestack/src/skill-links.ts#L287-L302)*

### `commandHook(command)`

*Takes `command` (text); returns `{ hooks: { type: string; command: string; timeout: number; }[]; }`.*

Returns an object containing `hooks` and `command`.

*Source: [skill-links.ts:304](../../../../packages/vibestack/src/skill-links.ts#L304)*

### `AGENT_HOOKS`

Each agent host that runs a SessionStart hook from the project: the file it reads, the object that holds the events (none for the file's top level), the event that holds the hook list, and one entry.

| Key | Value |
| :--- | :--- |
| `claude` | { file: ".agents/claude-settings.json", group: "hooks", event: "Ses… |
| `codex` | { file: ".codex/hooks.json", group: "hooks", event: "SessionStart",… |
| `antigravity` | { file: ".agents/hooks.json", group: "vibestack-worktrees", event: … |
| `cursor` | { file: ".cursor/hooks.json", group: "hooks", event: "sessionStart"… |
| `gemini` | { file: ".gemini/settings.json", group: "hooks", event: "SessionSta… |
| `droid` | { file: ".factory/hooks.json", group: undefined, event: "SessionSta… |

*Source: [skill-links.ts:310–317](../../../../packages/vibestack/src/skill-links.ts#L310-L317)*

### `preToolHook()`

*Returns `{ matcher: string; hooks: { type: string; command: string; timeout: number; }[]; }`.*

Returns an object containing `matcher`, `hooks`, `command`, and `timeout`.

*Source: [skill-links.ts:318](../../../../packages/vibestack/src/skill-links.ts#L318)*

### `AGENT_HOSTS`

*Returns `("claude" | "codex" | "antigravity" | "cursor" | "gemini" | "droid")[]`.*

Lists the keys of `AGENT_HOOKS`.

*Source: [skill-links.ts:320](../../../../packages/vibestack/src/skill-links.ts#L320)*

### `readText(file)`

*Takes `file` (text).*

- Tries to read file `file`; if that fails, returns nothing (`undefined`).

*Source: [skill-links.ts:324](../../../../packages/vibestack/src/skill-links.ts#L324)*

### `git(cwd, args)`

*Takes `cwd` (text) and `args` (list of text); returns optional text.*

- Tries to trims whitespace from `execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })`; if that fails, returns nothing (`undefined`).

*Source: [skill-links.ts:326–328](../../../../packages/vibestack/src/skill-links.ts#L326-L328)*

### `optedOut(project)`

*Takes `project` (text); returns yes/no flag.*

Returns git(project, ["config", "--local", "--type=bool", "--get", OPT_OUT]) === "false.

*Source: [skill-links.ts:330](../../../../packages/vibestack/src/skill-links.ts#L330)*

### `isOurHook(hook)`

*Takes `hook`; returns yes/no flag.*

Returns whether the hook is an object and the hook's command is a string and `hook.command.includes(LAUNCHER)`.

*Source: [skill-links.ts:332](../../../../packages/vibestack/src/skill-links.ts#L332)*

### `placeOurHook(items, fresh)`

Vibestack's command in a host's hook list made current in place, or with `fresh` undefined taken out, touching no other command: a group that held only Vibestack's goes with it, and the command is appended when the list lacks it.

*Takes `items` (list of any value) and `fresh` (optional map from text to any value); returns list of any value.*

- Sets the placed to `!fresh`.
- Helper **`once(hook)`** — Returns `placed ? [] : (placed = true, [hook])`.
- Sets the inner to `fresh.hooks[0] as unknown` when the fresh exists and the fresh's hooks is an array, otherwise the fresh.
- Calls `items.flatMap((item) => { if (isOurHook(item)) return once(fresh); if (!isObject(item) …`.
- Returns `placed ? kept : [...kept, fresh]`.

*Source: [skill-links.ts:338–349](../../../../packages/vibestack/src/skill-links.ts#L338-L349)*

### `claudeSettingsGenerated(project)`

Whether .claude/settings.json is what `link` makes, or nothing yet: not a file of the project's own.

*Takes `project` (text); returns yes/no flag.*

Builds a temporary path alongside the destination, then returns whether `!fs.lstatSync(settings, { throwIfNoEntry: false })` or `pointsTo(settings, path.join(projec…`.

*Source: [skill-links.ts:355–358](../../../../packages/vibestack/src/skill-links.ts#L355-L358)*

### `ownClaudeSettingsHold(project)`

What the project's own .claude/settings.json holds of what .agents/claude-settings.json gives Claude Code: Vibestack's SessionStart entry and the guard for every guarded tool, and every deny and ask rule.

*Takes `project` (text); returns `{ hooks: boolean; permissions: boolean; }`.*

- Sets the own to nothing (`undefined`).
- Sets the given to nothing (`undefined`).
- Tries to updates the own to `JSON.parse(readText(path.join(project, ".claude/settings.js…`; if that fails, returns `{ hooks: false, permissions: false }`.
- Tries to updates the given to `JSON.parse(readText(path.join(project, AGENT_HOOKS.claude.f…`; if that fails, updates the given to an empty object.
- Helper **`listAt(json, group, key)`** — Returns whether the JSON is an object and the entry for the group in json is an object and `Array.isArray(json[group][key]) ? json[group][…`.
- Checks whether any item in `listAt(own, "hooks", "SessionStart")` satisfies the item is an our hook or `(isObject(item) && Array.isArr…`.
- Checks whether every item in `["deny", "ask"]` satisfies `listAt(given, "permissions", key).every((rule) => …`.
- Returns an object containing `hooks` and `permissions`.

*Source: [skill-links.ts:364–373](../../../../packages/vibestack/src/skill-links.ts#L364-L373)*

### `claudeHookFile(project)`

The file Claude Code reads Vibestack's hooks from: .agents/claude-settings.json through the link `link` makes, or where the project's own .claude/settings.json already holds them, else the local settings beside it.

*Takes `project` (text); returns text.*

Builds a temporary path alongside the destination, sets the own to `fs.lstatSync(path.join(project, ".claude"), { throwIfNoEntry: false })?.isDirectory…`, and returns whether the own exists and `!ownClaudeSettingsHold(project).hooks ? CLAUDE_LOCAL_SETTINGS : AGENT_HOOKS.claude…`.

*Source: [skill-links.ts:379–384](../../../../packages/vibestack/src/skill-links.ts#L379-L384)*

### `agentDirectoryNotOwn(project, agent)`

The directory an agent's directory is a link to, or a file at its place: what `link` leaves alone and writes nothing through, since other projects may share it.

*Takes `project` (text) and `agent` (text); returns optional text.*

Builds a temporary path alongside the destination, calls `fs.lstatSync(directory, { throwIfNoEntry: false })`, and returns nothing (`undefined`) when the entry is missing or `entry.isDirectory()`, otherwise returns `entry.isSymbolicLink() ? realPath(directory)` (falling back to `path.resolve(project, fs.readlinkSync(dir…`).

*Source: [skill-links.ts:387–392](../../../../packages/vibestack/src/skill-links.ts#L387-L392)*

### `claudeNotDirectory(project)`

The directory .claude is a link to, or a file at its place.

*Takes `project` (text); returns optional text.*

Delegates to `agentDirectoryNotOwn(project, ".claude")` (The directory an agent's directory is a link to, or a file at its place: what `link` leaves alone and writes nothing through, since other projects may share it.).

*Source: [skill-links.ts:395](../../../../packages/vibestack/src/skill-links.ts#L395)*

### `hookFiles(project, remove, hosts)`

Each hook file of `hosts` and whether Vibestack's entries come out of it: Claude Code's local settings lose them once the link carries them, and every file does with `remove`; none in an agent's directory that is not the project's own.

*Takes `project` (text), `remove` (yes/no flag), and `hosts` (list of `AgentHost`); returns `["claude" | "codex" | "antigravity" | "cursor" | "gemini" | "droid", string, boolean][]`.*

Filters `hosts.flatMap((host): [AgentHost, string, boolean][] => {
    if (host !== "claude") return [[host, AGENT_HOOKS[host].file, remove]];
    return remove ? [[host, AGENT_HOOKS.claude.file, true], [host, CLAUDE_LOCAL_SETTINGS, true]]
      : claudeHookFile(project) === CLAUDE_LOCAL_SETTINGS ? [[host, CLAUDE_LOCAL_SETTINGS, false]] : [[host, AGENT_HOOKS.claude.file, false], [host, CLAUDE_LOCAL_SETTINGS, true]];
  })` to items `([, file]) => { const agent = file.split("/")[0]!; return !…`.

*Source: [skill-links.ts:401–410](../../../../packages/vibestack/src/skill-links.ts#L401-L410)*

### `editAgentHooks(project, warn, remove, hosts?, only?)`

Put Vibestack's SessionStart entry, and where the host can refuse a tool call its PreToolUse guard, in each agent's hook file, or with `remove` take them out, in `only` that file when it is given; the files changed.

*Takes `project` (text), `warn` (function returning nothing), `remove` (yes/no flag), optional `hosts` (list of `AgentHost`), and optional `only` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["editAgentHooks"])
    s2["Set changed"]
    s1 --> s2
    s3["For each [host, file, take] in hookFiles(proj…"]
    s2 --> s3
    s4(["Return changed"])
    s3 --> s4
```

- Sets the changed to an empty list.
- Walks through each entry (`host`, `file`, and `take`) in `hookFiles(project, remove, hosts).filter(([, file]) => only…`:
  - Sets `{ group, event, entry }` to the entry for the host in AGENT_HOOKS.
  - Builds a temporary path alongside the destination.
  - Calls `readText(where)`.
  - When the text is present and the take exists:
    - Sets the JSON to nothing (`undefined`).
    - Tries to updates the JSON to whether `text === undefined ? (host === "cursor" ? { version: 1 } : …`; if that fails, updates the JSON to nothing (`undefined`).
    - Sets the holder to nothing (`undefined`) when the JSON is not an object, otherwise whether the group is `undefined ? json : json[group]` (falling back to an empty object).
    - When the JSON is not an object or the holder is not an object or `!(holder[event] === undefined || Array.isArray(holder[event]))`:
      - Calls `warn(`Preserved ${file}. Expected a JSON object with a list at ${group === undefined ? …`.
      - Skips to the next iteration.
    - Serializes `json` to JSON.
    - Sets the events to `[[event, entry(sessionStartCommand(host))]]`.
    - If `AGENT_HOOKS[host].guarded`, appends `["PreToolUse", preToolHook()]` to the events.
    - When `events.some(([name]) => !(holder[name] === undefined || Array.isArray(holder[name])))`:
      - Calls `warn(`Preserved ${file}. Expected a list at each of ${events.map(([name]) => name).join…`.
      - Skips to the next iteration.
    - Walks through each entry (`name` and `fresh`) in the events:
      - Calls `placeOurHook((holder[name] ?? []) as unknown[], take ? undefined : fresh)` (Vibestack's command in a host's hook list made current in place, or with `fresh` undefined taken out, touching no other command: a group that held only Vibestack's goes with it, and the command is appended when the list lacks it.).
      - When `kept.length`:
        - Updates `holder[name] = kept`.
      - Otherwise:
        - Reads `delete holder[name]`.
    - When the group is present and `Object.keys(holder).length`:
      - Updates `json[group] = holder`.
    - Otherwise:
      - If the group is present, reads `delete json[group]`.
    - When `!(text !== undefined && JSON.stringify(json) === before)`:
      - When `Object.keys(json).every((key) => key === "version")`:
        - Calls `fs.rmSync(where)`.
      - Otherwise:
        - Creates directory `path.dirname(where)`.
        - Writes file `where`.
      - Appends the file to the changed.
- Returns the changed.

*Source: [skill-links.ts:416–453](../../../../packages/vibestack/src/skill-links.ts#L416-L453)*

### `linkAgentHooks(project, warn)`

Give each agent that reads hooks from the project the SessionStart hook that records its session and asks for a worktree's purpose; nothing in a clone that opted out.

*Takes `project` (text) and `warn` (function returning nothing); returns list of text.*

Returns `optedOut(project) ? [] : editAgentHooks(project, warn, false)`.

*Source: [skill-links.ts:459](../../../../packages/vibestack/src/skill-links.ts#L459)*

### `hookPlace(project)`

Where this clone keeps the worktree hook: its git common directory, the hooks directory git runs, and whether that is inside the git directory.

*Takes `project` (text); returns optional `{ inMain: boolean; common: string; hooks: string; inside: boolean; launcher: any; }`.*

Sets `[gitDir, common, hooks]` to `git(project, ["rev-parse", "--path-format=absolute", "--absolute-git-dir", "--git-c…`, returns nothing (`undefined`) if the hooks is missing, computes relative path from `common` to `hooks`, and returns an object containing `inMain`, `common`, and `inside`.

*Source: [skill-links.ts:462–467](../../../../packages/vibestack/src/skill-links.ts#L462-L467)*

### `noteCommand(common, worktree)`

The command that records a worktree's purpose through the clone's launcher, from its git common directory: it runs with nothing installed in the worktree.

*Takes `common` (text) and `worktree` (text); returns text.*

Returns ``${quote(path.join(common, LAUNCHER))} worktrees note ${quote(worktree)} "<purpose>"``.

*Source: [skill-links.ts:471](../../../../packages/vibestack/src/skill-links.ts#L471)*

### `configHook(project)`

*Takes `project` (text); returns optional text.*

Delegates to `git(project, ["config", "--local", "--get", `${CONFIG_HOOK}.command`])`.

*Source: [skill-links.ts:473](../../../../packages/vibestack/src/skill-links.ts#L473)*

### `configHooks(project)`

Whether this git runs hooks defined in config, which came in git 2.54.

*Takes `project` (text); returns yes/no flag.*

Transforms each item of `(/(\d+)\.(\d+)/.exec(git(project, ["version"]) ?? "") ?? []).slice(1)`, then returns whether the major exceeds 2 or the major is 2 and the minor is at least 54.

*Source: [skill-links.ts:476–479](../../../../packages/vibestack/src/skill-links.ts#L476-L479)*

### `writeExecutable(file, text)`

*Takes `file` (text) and `text` (text); returns yes/no flag.*

- Calls `readText(file)`.
- Sets the mode to `fs.statSync(file, { throwIfNoEntry: false })?.mode` when the current is the text, otherwise nothing (`undefined`).
- Returns false if the current is the text and the mode is present and `(mode & 0o111)` is not 0.
- Gets the parent directory of `file`.
- Creates directory `dir`.
- Builds a temporary path alongside the destination.
- Tries the following:
  - Writes file `tmp`.
  - Calls `fs.chmodSync(tmp, 0o755)`.
  - Calls `fs.renameSync(tmp, file)`.
  If `error (error)` occurs:
    - Calls `fs.rmSync(tmp, { force: true })`.
    - Throws `error`.
- Returns true.

*Source: [skill-links.ts:481–497](../../../../packages/vibestack/src/skill-links.ts#L481-L497)*

### `launcherEntry(launcher)`

The Vibestack entry the clone's launcher runs, when that file is there.

*Takes `launcher` (text); returns optional text.*

Sets the quoted to `/^entry=('(?:[^']|'\\'')*')$/m.exec(readText(launcher) ?? "")?.[1]`, calls `quoted?.slice(1, -1).replaceAll("'\\''", "'")`, and returns whether the entry exists and `fs.existsSync(entry) ? entry : undefined`.

*Source: [skill-links.ts:500–504](../../../../packages/vibestack/src/skill-links.ts#L500-L504)*

### `ownEntry()`

The command-line entry of the Vibestack package this module is part of, or nothing when another program bundled the module.

*Returns optional text.*

Builds a temporary path alongside the destination, calls `readText(path.join(import.meta.dirname, "../package.json"))`, and returns whether `fs.existsSync(entry)` and the manifest is present and `(JSON.parse(manifest) as { name?: unkno…`.

*Source: [skill-links.ts:507–511](../../../../packages/vibestack/src/skill-links.ts#L507-L511)*

### `runsHook(entry)`

Whether the Vibestack at `entry` has the worktree hook and the tool guard: a `post-checkout` told of no checkout and a `pre-tool` given no call do nothing there, and fail in a Vibestack from before them, or one built before them.

*Takes `entry` (text); returns yes/no flag.*

- Sets the key to ``${entry}\0${fs.statSync(entry, { throwIfNoEntry: false })?.mtimeMs}``.
- Looks up the key in the hook runs.
- Returns the known if the known is present.
- Checks whether every item in `["post-checkout", "pre-tool"]` satisfies `spawnSync(process.execPath, [entry, "worktrees", …`.
- Saves the key in the hook runs.
- Returns the runs.

*Source: [skill-links.ts:520–528](../../../../packages/vibestack/src/skill-links.ts#L520-L528)*

### `wantedLauncher(place)`

The launcher's text, always for a Vibestack that is there and has the hook and the guard: the `vibestack` the main worktree has installed, which outlives any linked worktree; else this package, from the main worktree or when the launcher runs nothing or a Vibestack without the hook or the guard; else nothing, which keeps a working launcher. The installed one is run to see, also when the launcher names it already, as an older link wrote it.

*Takes `place` (`HookPlace`); returns optional text.*

- Builds a temporary path alongside the destination.
- If `path.basename(place.common)` is ".git" and `fs.existsSync(installed)` and `runsHook(installed)`, delegates to `launcherText(installed)` (The launcher: any `vibestack` command through this clone's Node and Vibestack. A hook's call does nothing where that Vibestack or any Node is gone. A `post-checkout` that made no worktree ends in the shell, and one that did runs silently and never fails git.).
- Calls `launcherEntry(place.launcher)` (The Vibestack entry the clone's launcher runs, when that file is there.).
- Sets the own to `ownEntry()` when `place.inMain` or the current is missing or `!runsHook(current)`, otherwise nothing (`undefined`).
- Returns whether the own exists and `launcherText(own)`.

*Source: [skill-links.ts:536–542](../../../../packages/vibestack/src/skill-links.ts#L536-L542)*

### `marked(file)`

*Takes `file` (text); returns yes/no flag.*

Returns whether `readText(file)?.includes(HOOK_MARKER)` is true.

*Source: [skill-links.ts:544](../../../../packages/vibestack/src/skill-links.ts#L544)*

### `withOurLines(text, ours)`

A marked hook script with Vibestack's lines, the marker and each one that runs the launcher, replaced by `ours`. Every other line is the user's and stays; nothing when all that is left is a shebang.

*Takes `text` (text) and `ours` (list of text); returns optional text.*

Calls `text.split("\n").flatMap((line) => line.includes(LAUNCHER) ? [] : line.includes(HOOK_MA…`, then returns `lines.every((line) => line.trim() === "" || line.startsWith("#!")) ? undefined : lines.jo…`.

*Source: [skill-links.ts:550–553](../../../../packages/vibestack/src/skill-links.ts#L550-L553)*

### `scriptText(file)`

What the hook script at `file` should hold: Vibestack's lines made current, beside any lines the user added.

*Takes `file` (text); returns text.*

Returns `withOurLines(readText(file) ?? POST_CHECKOUT, OUR_LINES)` (falling back to the post checkout (`POST_CHECKOUT`)).

*Source: [skill-links.ts:556](../../../../packages/vibestack/src/skill-links.ts#L556)*

### `scripts(place)`

The `post-checkout` git runs from a hooks directory inside the git directory, then the copy of one that pre-commit's hook runs.

*Takes `place` (`HookPlace`); returns list of any value.*

Returns `place.inside ? ["post-checkout", PRE_COMMIT_COPY].map((name) => path.join(place.hooks, na…`.

*Source: [skill-links.ts:559](../../../../packages/vibestack/src/skill-links.ts#L559)*

### `ownScript(place)`

The hook script that holds Vibestack's lines: git's own where there is none or it is marked, else pre-commit's copy when that is marked and the hook in front is pre-commit's, which runs it. Another tool's hook, a copy no hook runs, or a hook in a `core.hooksPath` outside the git directory, never is.

*Takes `place` (`HookPlace`); returns optional text.*

Calls `scripts(place)` (The `post-checkout` git runs from a hooks directory inside the git directory, then the copy of one that pre-commit's hook runs.), returns nothing (`undefined`) if the hook is missing, and returns the hook when `!fs.lstatSync(hook, { throwIfNoEntry: false })` or `marked(hook)`, otherwise returns whether `readText(hook)?.includes(PRE_COMMIT_SIGN)` and `marked(copy) ? copy : undefined`.

*Source: [skill-links.ts:566–571](../../../../packages/vibestack/src/skill-links.ts#L566-L571)*

### `theirScript(place)`

The `post-checkout` a person edits where the script is not Vibestack's to write: husky keeps its own beside the `_` directory git runs.

*Takes `place` (`HookPlace`).*

Builds a temporary path alongside the destination.

*Source: [skill-links.ts:574](../../../../packages/vibestack/src/skill-links.ts#L574)*

### `removeScripts(place)`

Take Vibestack's lines out of each marked script, and the script away when they were all it held; the names changed.

*Takes `place` (`HookPlace`); returns list of text.*

- Filters `scripts(place)` to items `marked`.
- Walks through each file in the ours:
  - Calls `withOurLines(fs.readFileSync(file, "utf8"), [])` (A marked hook script with Vibestack's lines, the marker and each one that runs the launcher, replaced by `ours`. Every other line is the user's and stays; nothing when all that is left is a shebang.).
  - When the rest is missing:
    - Calls `fs.rmSync(file)`.
  - Otherwise:
    - Writes file `file`.
- Transforms each item of the ours.

*Source: [skill-links.ts:577–585](../../../../packages/vibestack/src/skill-links.ts#L577-L585)*

### `linkWorktreeHook(project)`

Install the git `post-checkout` hook that records each `git worktree add` in the registry, whichever agent or person runs it: the launcher, then on git 2.54 or later a config hook, which runs beside any hook script, and on older git the hook script, only where none is or in place of the lines of an older copy of Vibestack's own. Another tool's hook is never moved or changed, nor a line the user added to Vibestack's. Idempotent; nothing outside a git repository or in a clone that opted out.

*Takes `project` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["linkWorktreeHook"])
    s2["hookPlace(project)"]
    s1 --> s2
    s3{"the place is missing or optedOut(project)?"}
    s2 --> s3
    s4["Return []"]
    s3 -- "Yes" --> s4
    s5["Set changed"]
    s3 --> s5
    s6["wantedLauncher(place)"]
    s5 --> s6
    s7{"the launcher exists and writeExecutable(pla…?"}
    s6 --> s7
    s8["Appends ${LAUNCHER} (worktree hook launcher…"]
    s7 -- "Yes" --> s8
    s9{"configHooks(project)?"}
    s7 --> s9
    s10["Handle branch"]
    s9 -- "Yes" --> s10
    s11["ownScript(place)"]
    s9 --> s11
    s12{"the script exists?"}
    s11 --> s12
    s13["Creates directory place.hooks"]
    s12 -- "Yes" --> s13
    s14(["Return changed"])
    s12 --> s14
```

- Calls `hookPlace(project)` (Where this clone keeps the worktree hook: its git common directory, the hooks directory git runs, and whether that is inside the git directory.).
- Returns an empty list if the place is missing or `optedOut(project)`.
- Sets the changed to an empty list.
- Calls `wantedLauncher(place)` (The launcher's text, always for a Vibestack that is there and has the hook and the guard: the `vibestack` the main worktree has installed, which outlives any linked worktree; else this package, from the main worktree or when the launcher runs nothing or a Vibestack without the hook or the guard; else nothing, which keeps a working launcher. The installed one is run to see, also when the launcher names it already, as an older link wrote it.).
- If the launcher exists and `writeExecutable(place.launcher, launcher)`, appends ``${LAUNCHER} (worktree hook launcher)`` to the changed.
- When `configHooks(project)`:
  - When `configHook(project)` is not the post checkout line (`POST_CHECKOUT_LINE`):
    - Calls `git(project, ["config", "--local", `${CONFIG_HOOK}.event`, "post-checkout"])`.
    - Calls `git(project, ["config", "--local", `${CONFIG_HOOK}.command`, POST_CHECKOUT_LINE])`.
    - Appends ``${CONFIG_HOOK} (worktree hook)`` to the changed.
  - Returns `[...changed, ...removeScripts(place).map((name) => `${name} (removed: the config hook run…`.
- Calls `ownScript(place)` (The hook script that holds Vibestack's lines: git's own where there is none or it is marked, else pre-commit's copy when that is marked and the hook in front is pre-commit's, which runs it. Another tool's hook, a copy no hook runs, or a hook in a `core.hooksPath` outside the git directory, never is.).
- When the script exists:
  - Creates directory `place.hooks`.
  - If `writeExecutable(script, scriptText(script))`, appends ``${path.basename(script)} (worktree hook)`` to the changed.
- Returns the changed.

*Source: [skill-links.ts:594–614](../../../../packages/vibestack/src/skill-links.ts#L594-L614)*

### `worktreeHookStatus(project)`

Whether git runs the worktree hook in this clone, and if not, what installs it; nothing outside a git repository.

*Takes `project` (text); returns optional `{ ok: boolean; detail: string; }`.*

```mermaid
flowchart TD
    s1(["worktreeHookStatus"])
    s2["hookPlace(project)"]
    s1 --> s2
    s3{"the place is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5{"optedOut(project)?"}
    s3 --> s5
    s6["Return { ok: true, detail: off (${OPT_OUT}=…"]
    s5 -- "Yes" --> s6
    s7["Set registered"]
    s5 --> s7
    s8["Set absent"]
    s7 --> s8
    s9{"!fs.existsSync(place.launcher)?"}
    s8 --> s9
    s10["Return absent"]
    s9 -- "Yes" --> s10
    s11["launcherEntry(place.launcher)"]
    s9 --> s11
    s12{"the entry is missing?"}
    s11 --> s12
    s13["Return { ok: false, detail: ${place.launche…"]
    s12 -- "Yes" --> s13
    s14["ownEntry()"]
    s12 --> s14
    s15{"the entry is not the self and !runsHook(ent…?"}
    s14 --> s15
    s16["Return { ok: false, detail: ${place.launche…"]
    s15 -- "Yes" --> s16
    s17{"configHooks(project)?"}
    s15 --> s17
    s18["Return configHook(project) === POST_CHECKOU…"]
    s17 -- "Yes" --> s18
    s19["ownScript(place)"]
    s17 --> s19
    s20{"the script exists?"}
    s19 --> s20
    s21["Return readText(script) === scriptText(scri…"]
    s20 -- "Yes" --> s21
    s22["theirScript(place)"]
    s20 --> s22
    s23{"readText(theirs)?.includes(LAUNCHER)?"}
    s22 --> s23
    s24["Return registered"]
    s23 -- "Yes" --> s24
    s25(["Return { ok: false, detail: ${place.inside…"])
    s23 --> s25
```

- Calls `hookPlace(project)` (Where this clone keeps the worktree hook: its git common directory, the hooks directory git runs, and whether that is inside the git directory.).
- Returns nothing (`undefined`) if the place is missing.
- Returns an object containing `ok`, `detail`, `OPT_OUT`, and `OPT_OUT` if `optedOut(project)`.
- Sets the registered to an object containing `ok` and `detail`.
- Sets the absent to an object containing `ok` and `detail`.
- Returns the absent if `!fs.existsSync(place.launcher)`.
- Calls `launcherEntry(place.launcher)` (The Vibestack entry the clone's launcher runs, when that file is there.).
- Returns an object containing `ok` and `detail` if the entry is missing.
- Calls `ownEntry()` (The command-line entry of the Vibestack package this module is part of, or nothing when another program bundled the module.).
- Returns an object containing `ok` and `detail` if the entry is not the self and `!runsHook(entry)`.
- Returns whether `configHook(project)` is `POST_CHECKOUT_LINE ? registered : absent` if `configHooks(project)`.
- Calls `ownScript(place)` (The hook script that holds Vibestack's lines: git's own where there is none or it is marked, else pre-commit's copy when that is marked and the hook in front is pre-commit's, which runs it. Another tool's hook, a copy no hook runs, or a hook in a `core.hooksPath` outside the git directory, never is.).
- Returns whether `readText(script)` is `scriptText(script) ? registered : absent` if the script exists.
- Calls `theirScript(place)` (The `post-checkout` a person edits where the script is not Vibestack's to write: husky keeps its own beside the `_` directory git runs.).
- Returns the registered when `readText(theirs)?.includes(LAUNCHER)`, otherwise returns an object containing `ok`, `detail`, and `theirs`.

*Source: [skill-links.ts:617–637](../../../../packages/vibestack/src/skill-links.ts#L617-L637)*

### `guards(project, file)`

Whether Vibestack's PreToolUse entry for every guarded tool is in the Claude Code settings file `file`, read through any link.

*Takes `project` (text) and `file` (text); returns "some" or "all".*

- Sets the JSON to nothing (`undefined`).
- Tries to updates the JSON to `JSON.parse(readText(path.join(project, file)) ?? "")`; if that fails, returns nothing (`undefined`).
- Sets the list to whether the JSON is an object and the JSON's hooks is an object and `Array.isArray(json.hooks.PreToolUse) ? js…`.
- Filters the list to items where the item is an object and its hooks is an array and `it…`.
- Returns `ours.some((item) => item.matcher === GUARDED_TOOLS) ? "all" : ours.length ? "some" : unde…`.

*Source: [skill-links.ts:640–646](../../../../packages/vibestack/src/skill-links.ts#L640-L646)*

### `toolGuardStatus(project)`

Whether Claude Code passes each tool call through the guard in this project, and if not, what puts it there; nothing outside a git repository, before init, or in a clone that opted out.

*Takes `project` (text); returns optional `{ ok: boolean; detail: string; }`.*

- Returns nothing (`undefined`) if `!hookPlace(project)` or `optedOut(project)` or `!fs.lstatSync(path.join(project, SKILL_ROOT), { throwIfNoEntry: false })?.isDirectory()`.
- Transforms each item of `[".claude/settings.json", CLAUDE_LOCAL_SETTINGS]`.
- Returns an object containing `ok` and `detail` if `found.includes("all")`.
- Builds a temporary path alongside the destination.
- Sets the linked to to `fs.lstatSync(directory, { throwIfNoEntry: false })?.isSymbolicLink() ? realPath(dir…`.
- Sets the local to whether `claudeHookFile(project)` is the claude local settings (`CLAUDE_LOCAL_SETTINGS`).
- Sets the command to whether the local exists or `guards(project, AGENT_HOOKS.claude.file)` is `"all" ? vibestackCommand("lin…`.
- Sets the fix to ``run \`${command}\``` when the linked to is missing, otherwise ``.claude is a link to ${linkedTo}, …`.
- Sets the where to ``.claude/settings.json or ${CLAUDE_LOCAL_SETTINGS}`` when the local exists, otherwise .claude/settings.jso….
- Returns an object containing `ok`, `detail`, and `where`.

*Source: [skill-links.ts:649–661](../../../../packages/vibestack/src/skill-links.ts#L649-L661)*

### `unlinkWorktreeHook(project, warn)`

Remove the worktree hook from this clone and record that `link` installs it no more, then take Vibestack's SessionStart entries out of the project's agent hook files.

*Takes `project` (text) and `warn` (function returning nothing); returns list of text.*

```mermaid
flowchart TD
    s1(["unlinkWorktreeHook"])
    s2["hookPlace(project)"]
    s1 --> s2
    s3["Set removed"]
    s2 --> s3
    s4{"the place exists?"}
    s3 --> s4
    s5["Appends ...removeScripts(place).map((name) …"]
    s4 -- "Yes" --> s5
    s6(["Return [...removed, ...editAgentHooks(proj…"])
    s4 --> s6
```

- Calls `hookPlace(project)` (Where this clone keeps the worktree hook: its git common directory, the hooks directory git runs, and whether that is inside the git directory.).
- Sets the removed to an empty list.
- When the place exists:
  - Appends `...removeScripts(place).map((name) => `${name} (worktree ho…` to the removed.
  - When `configHook(project)` is not undefined:
    - Calls `git(project, ["config", "--local", "--remove-section", CONFIG_HOOK])`.
    - Appends the config hook (`CONFIG_HOOK`) to the removed.
  - When `fs.existsSync(place.launcher)`:
    - Calls `fs.rmSync(place.launcher)`.
    - Appends the launcher (`LAUNCHER`) to the removed.
  - When `!optedOut(project)`:
    - Calls `git(project, ["config", "--local", OPT_OUT, "false"])`.
    - Appends ``${OPT_OUT}=false (link installs it no more)`` to the removed.
- Returns `[...removed, ...editAgentHooks(project, warn, true)]`.

*Source: [skill-links.ts:664–683](../../../../packages/vibestack/src/skill-links.ts#L664-L683)*

### `setupProjectAgents(project, warn)`

*Takes `project` (text) and `warn` (function returning nothing); returns list of text.*

- Calls `resolvePackageAssets()` (Locate bundled Vibestack assets, checking `assets/` in the package first and falling back to the monorepo root in dev.).
- Builds a temporary path alongside the destination.
- Sets the added to an empty list.
- Helper **`record(file)`** — Appends `path.relative(project, file).split(path.sep).join("/")` to the added.
- Helper **`migrate(source, destination)`:**
  - Returns if `pointsTo(source, destination)` and `fs.existsSync(destination)`.
  - When `fs.lstatSync(source).isSymbolicLink()`:
    - Calls `warn(`Preserved ${source}. Expected skill content, not a redirected path.`)`.
    - Returns.
  - If `pointsTo(destination, source)`, calls `fs.unlinkSync(destination)`.
  - Calls `fs.lstatSync(destination, { throwIfNoEntry: false })`.
  - When the existing is missing:
    - Calls `fs.renameSync(source, destination)`.
    - Calls `record(destination)`.
  - Otherwise:
    - Calls `fs.lstatSync(source)`.
    - When `entry.isDirectory()` and `existing.isDirectory()`:
      - Walks through each name in `fs.readdirSync(source)`:
        - Calls `migrate(path.join(source, name), path.join(destination, name))`.
      - If `!fs.readdirSync(source).length`, calls `fs.rmdirSync(source)`.
    - Otherwise:
      - When `entry.isFile()` and `existing.isFile()` and `fs.readFileSync(source).equals(fs.readFileSync(destination))`:
        - Calls `fs.unlinkSync(source)`.
      - Otherwise:
        - Calls `warn(`Preserved ${source} and ${destination}. Conflicting skill content.`)`.
- Helper **`addSkillsFrom(sourceBase, rel)`:**
  - Sets the source to `path.join(sourceBase, rel)` when the direction exists, otherwise the source base.
  - Sets the destination to `path.join(canonical, rel)` when the direction exists, otherwise the canonical.
  - Returns if the source is the destination or `!fs.existsSync(source)`.
  - Calls `fs.lstatSync(destination, { throwIfNoEntry: false })`.
  - Returns if the existing exists and `!existing.isDirectory()`.
  - Walks through each entry in `fs.readdirSync(source, { withFileTypes: true })`:
    - When its name is not ".DS_Store":
      - Sets the next direction to `path.join(rel, entry.name)` when the direction exists, otherwise its name.
      - When `entry.isDirectory()`:
        - Calls `addSkillsFrom(sourceBase, nextRel)`.
      - Otherwise:
        - When `entry.isFile()` and `!fs.lstatSync(path.join(canonical, nextRel), { throwIfNoEntry: false })`:
          - Creates directory `destination`.
          - Calls `fs.copyFileSync(path.join(source, entry.name), path.join(canonical, nextRel))`.
          - Calls `record(path.join(canonical, nextRel))`.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Calls `availableDirectory(path.dirname(canonical), warn)`.
- When the has agents exists and `pointsTo(canonical, prevSkills)` and `fs.lstatSync(claudeDirectory, { throwIfNoEntry: false })?.isDirectory()` and `fs.lstatSync(pre…`:
  - Calls `fs.unlinkSync(canonical)`.
  - Calls `fs.renameSync(prevSkills, canonical)`.
  - Calls `record(canonical)`.
- Sets the has canonical to whether the has agents exists and `availableDirectory(canonical, warn)`.
- When the has canonical exists:
  - Creates directory `canonical`.
  - When `fs.lstatSync(claudeDirectory, { throwIfNoEntry: false })?.isDirectory()` and `fs.lstatSync(prevSkills, { throwIfNoEntry: false })?.isDirectory…`:
    - Walks through each name in `fs.readdirSync(prevSkills)`:
      - Calls `migrate(path.join(prevSkills, name), path.join(canonical, name))`.
    - Lists entries in directory `prevSkills`.
    - When `remaining.every((name) => pointsTo(path.join(prevSkills, name), path.join(canonical, name)))`:
      - Walks through each name in the remaining:
        - Calls `fs.unlinkSync(path.join(prevSkills, name))`.
      - Calls `fs.rmdirSync(prevSkills)`.
  - Walks through each name in `fs.readdirSync(canonical)`:
    - Builds a temporary path alongside the destination.
    - Builds a temporary path alongside the destination.
    - If `pointsTo(destination, source)` and `!fs.existsSync(source)`, calls `fs.unlinkSync(destination)`.
  - Walks through each directory in the assets' skills dirs:
    - Calls `addSkillsFrom(dir)`.
  - Sets the settings to ".agents/claude-settings.json".
  - When `!fs.lstatSync(path.join(project, settings), { throwIfNoEntry: false })` and `fs.existsSync(assets.claudeSettings)`:
    - Writes file `path.join(project, settings)`.
    - Appends the settings to the added.
  - Appends `...linkAgentHooks(project, warn)` to the added.
- Builds a temporary path alongside the destination.
- Calls `fs.lstatSync(claude, { throwIfNoEntry: false })`.
- Sets the own to `fs.readFileSync(claude, "utf8")` when `entry?.isFile()`, otherwise nothing (`undefined`).
- When `fs.existsSync(path.join(project, "AGENTS.md"))` and `realPath(claude)` is not `realPath(path.join(project, "AGENTS.md"))`:
  - When the own is present and `claudeMdImportsOldBlock(project)` and `own.replace(MARKED_BLOCK, "").trim()` is not "@AGENTS.md":
    - Writes file `claude`.
    - Appends CLAUDE.md (imports AGENTS.md in place of its older Vibesta… to the added.
  - Otherwise:
    - When `own?.trim()` is "" or `own?.trim()` is "@AGENTS.md" or the own is present and `claudeMdImportsOldBlock(project)`:
      - Calls `fs.unlinkSync(claude)`.
      - Calls `link(path.join(project, "AGENTS.md"), claude, "file")`.
      - Appends "CLAUDE.md (symlink to AGENTS.md)" to the added.
    - Otherwise:
      - When the own is set and `claudeMdReads(project)` is "own":
        - Sets the eol to "\r\n" when `own.includes("\r\n")`, otherwise "\n".
        - Calls `own.replace(MARKED_BLOCK, "").trimEnd()`.
        - Writes file `claude`.
        - Appends `holdsMarkedBlock(own) ? "CLAUDE.md (imports AGENTS.md in pl…` to the added.
- Appends `...linkProjectAgents(project, warn)` to the added.
- Returns the added.

*Source: [skill-links.ts:685–785](../../../../packages/vibestack/src/skill-links.ts#L685-L785)*

### `(module top-level)`

- When `import.meta.main`:
  - Calls `process.cwd()`.
  - Sets the target to the working directory when `fs.existsSync(path.join(cwd, ".agents/skills"))`, otherwise `path.resolve(import.meta.di…`.
  - Calls `linkProjectAgents(target, (message) => process.stderr.write(`Agent setup: ${message}\n`…` (Fast, postinstall-safe symlink refresher (`vibestack link`). Creates/updates only gitignored local links for AI coding agents and CLAUDE.md. Never mutates package.json, .gitignore, or any tracked project file.).

*Source: [skill-links.ts:787–791](../../../../packages/vibestack/src/skill-links.ts#L787-L791)*
