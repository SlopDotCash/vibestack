import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export const SKILL_ROOT = ".agents/skills";
/** Where `vibestack worktrees add` puts a worktree, under the main worktree's root. */
export const WORKTREE_DIR = ".worktrees";
/** The worktree registry, at the main worktree's root and ignored by git. */
export const REGISTRY = ".worktrees.json";
export const TOOL_IGNORE_DIRS = ["gen", ".spec-cache", ".studio", "dist", ".vibe", ".cache", ".turbo", ".alchemy", ".wrangler", WORKTREE_DIR] as const;
export const GENERATED_AGENT_DIRECTORIES = [".claude", ".codex", ".cursor", ".droid", ".factory", ".gemini", ".grok", ".grokbot", ".muse", ".t3"];
export const GENERATED_AGENT_IGNORES = ["/.claude/", "/CLAUDE.md", ...GENERATED_AGENT_DIRECTORIES.filter((agent) => agent !== ".claude").map((agent) => `/${agent}/skills`)];

export interface PackageAssets {
  pkgRoot: string;
  version: string;
  agentsMd: string;
  specMd: string;
  claudeSettings: string;
  skillsDirs: string[];
  packageJson: Record<string, unknown>;
}

/** Locate bundled Vibestack assets, checking `assets/` in the package first and falling back to the monorepo root in dev. */
export function resolvePackageAssets(basePkgDir = path.resolve(import.meta.dirname, "..")): PackageAssets {
  const pkgRoot = fs.existsSync(path.join(basePkgDir, "package.json")) ? basePkgDir : path.resolve(import.meta.dirname, "..");
  const assetsDir = path.join(pkgRoot, "assets");
  const hasAssets = fs.existsSync(assetsDir);
  const repoRoot = !hasAssets && path.basename(path.dirname(pkgRoot)) === "packages" ? path.resolve(pkgRoot, "../..") : undefined;
  const pkgJson = JSON.parse(fs.readFileSync(path.join(pkgRoot, "package.json"), "utf8")) as Record<string, unknown>;

  const pickFile = (inAssets: string, inRepo: string) => {
    const inAssetsPath = path.join(assetsDir, inAssets);
    if (fs.existsSync(inAssetsPath)) return inAssetsPath;
    const inPkgPath = path.join(pkgRoot, inRepo);
    if (fs.existsSync(inPkgPath)) return inPkgPath;
    return repoRoot ? path.join(repoRoot, inRepo) : inAssetsPath;
  };

  const assetSkills = path.join(assetsDir, "skills");
  const pkgSkills = path.join(pkgRoot, SKILL_ROOT);
  const repoSkills = repoRoot ? path.join(repoRoot, SKILL_ROOT) : undefined;
  const skillsDirs: string[] = [];
  if (hasAssets) {
    if (fs.existsSync(assetSkills)) skillsDirs.push(assetSkills);
  } else {
    if (repoSkills && fs.existsSync(repoSkills) && repoRoot !== pkgRoot) skillsDirs.push(repoSkills);
    if (fs.existsSync(pkgSkills)) skillsDirs.push(pkgSkills);
  }

  return {
    pkgRoot,
    version: typeof pkgJson.version === "string" ? pkgJson.version : "0.0.0",
    agentsMd: pickFile("AGENTS.md", "AGENTS.md"),
    specMd: pickFile("SPEC.md", "SPEC.md"),
    claudeSettings: pickFile("claude-settings.json", ".agents/claude-settings.json"),
    skillsDirs,
    packageJson: pkgJson,
  };
}

function availableDirectory(directory: string, warn: (message: string) => void): boolean {
  const entry = fs.lstatSync(directory, { throwIfNoEntry: false });
  if (!entry || entry.isDirectory()) return true;
  warn(`Preserved ${directory}. Expected a project directory.`);
  return false;
}

function pointsTo(destination: string, source: string): boolean {
  return fs.lstatSync(destination, { throwIfNoEntry: false })?.isSymbolicLink() === true
    && path.resolve(path.dirname(destination), fs.readlinkSync(destination)) === source;
}

/**
 * Fast, postinstall-safe symlink refresher (`vibestack link`).
 * Creates/updates only gitignored local links for AI coding agents and CLAUDE.md.
 * Never mutates package.json, .gitignore, or any tracked project file.
 */
export function linkProjectAgents(project: string, warn: (message: string) => void = () => {}): string[] {
  const canonical = path.join(project, SKILL_ROOT);
  const linked: string[] = [];
  const record = (file: string) => linked.push(path.relative(project, file).split(path.sep).join("/"));

  function ensureLink(source: string, destination: string, type: "dir" | "file") {
    if (pointsTo(destination, source)) return;
    if (source === canonical && pointsTo(destination, path.join(project, ".claude/skills"))) fs.unlinkSync(destination);
    if (!fs.lstatSync(destination, { throwIfNoEntry: false })) {
      const parent = path.dirname(destination);
      fs.mkdirSync(parent, { recursive: true });
      try {
        fs.symlinkSync(path.relative(parent, source), destination, type);
        record(destination);
      } catch (error) {
        if (!(error instanceof Error && "code" in error && error.code === "EEXIST")) throw error;
        if (!pointsTo(destination, source)) warn(`Preserved ${destination}. Expected a link to ${source}.`);
      }
    } else warn(`Preserved ${destination}. Expected a link to ${source}.`);
  }

  if (fs.lstatSync(canonical, { throwIfNoEntry: false })?.isDirectory()) {
    const skills = fs.readdirSync(canonical, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith(".")
        && fs.statSync(path.join(canonical, entry.name, "SKILL.md"), { throwIfNoEntry: false })?.isFile())
      .map((entry) => entry.name).sort();
    const settingsPath = path.join(project, ".agents/claude-settings.json");
    for (const agent of GENERATED_AGENT_DIRECTORIES) {
      const parent = path.join(project, agent);
      if (!availableDirectory(parent, warn)) continue;
      const destination = path.join(parent, "skills");
      if (fs.lstatSync(destination, { throwIfNoEntry: false })?.isDirectory()) {
        for (const name of skills) ensureLink(path.join(canonical, name), path.join(destination, name), "dir");
      } else ensureLink(canonical, destination, "dir");
      if (agent === ".claude" && fs.existsSync(settingsPath)) ensureLink(settingsPath, path.join(parent, "settings.json"), "file");
    }
  }

  const agentsFile = path.join(project, "AGENTS.md");
  const claudeFile = path.join(project, "CLAUDE.md");
  if (fs.existsSync(agentsFile)) {
    const existing = fs.lstatSync(claudeFile, { throwIfNoEntry: false });
    if (!existing) {
      fs.symlinkSync("AGENTS.md", claudeFile, "file");
      linked.push("CLAUDE.md");
    } else if (existing.isSymbolicLink() && !pointsTo(claudeFile, agentsFile)) {
      warn(`Preserved ${claudeFile}. Expected a link to AGENTS.md.`);
    }
  }

  linked.push(...linkWorktreeHook(project));
  return linked;
}

/** The Claude Code settings a project gets: the bundled permissions, less the rules for Vibestack's own directories, and the worktree hook. */
export function projectClaudeSettings(assets: PackageAssets): string {
  const { permissions, hooks } = JSON.parse(fs.readFileSync(assets.claudeSettings, "utf8")) as { permissions: { deny: string[]; ask: string[] }; hooks?: unknown };
  const deny = permissions.deny.filter((rule) => !/\/(?:vibestack|packages\/studio|template|examples)\//.test(rule));
  return JSON.stringify({ permissions: { ...permissions, deny }, ...(hooks ? { hooks } : {}) }, null, 2) + "\n";
}

/** The line in the git hook that marks it as Vibestack's. */
const HOOK_MARKER = "vibestack-worktrees-hook 1";
/** The script in the git common directory that every hook calls: this clone's Node and Vibestack, baked in. */
const LAUNCHER = "vibestack-hook";
/** Where another tool's `post-checkout` goes when Vibestack's takes its place, run first by Vibestack's. */
const CHAINED = "post-checkout.pre-vibestack";
/** The config hook git 2.54 runs when `core.hooksPath` is outside the git directory. */
const CONFIG_HOOK = "hook.vibestack-worktrees";

const quote = (text: string) => `'${text.replaceAll("'", "'\\''")}'`;

const POST_CHECKOUT = `#!/bin/sh
# ${HOOK_MARKER}
status=0
chained="$(dirname "$0")/${CHAINED}"
if [ -x "$chained" ]; then "$chained" "$@" || status=$?; fi
case "$1" in *[!0]*) exit $status ;; esac
[ "$3" = 1 ] || exit $status
[ -t 2 ] && tty=--tty || tty=
launcher="$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null)/${LAUNCHER}"
[ -x "$launcher" ] && "$launcher" post-checkout "$1" "$2" "$3" $tty </dev/null >/dev/null 2>&1
exit $status
`;

const sessionStartCommand = (host: AgentHost) =>
  `f="$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null)/${LAUNCHER}"; [ -x "$f" ] && "$f" session-start --host ${host} || true`;

const commandHook = (command: string) => ({ hooks: [{ type: "command", command, timeout: 30 }] });

/** Each agent host that runs a SessionStart hook from the project: the file it reads, the object and event that hold the hook list, and one entry. */
const AGENT_HOOKS = {
  claude: { file: ".agents/claude-settings.json", group: "hooks", event: "SessionStart", entry: commandHook },
  codex: { file: ".codex/hooks.json", group: "hooks", event: "SessionStart", entry: commandHook },
  antigravity: { file: ".agents/hooks.json", group: "vibestack-worktrees", event: "SessionStart", entry: (command: string) => ({ type: "command", command }) },
  cursor: { file: ".cursor/hooks.json", group: "hooks", event: "sessionStart", entry: (command: string) => ({ command }) },
} as const;
export type AgentHost = keyof typeof AGENT_HOOKS;
export const AGENT_HOSTS = Object.keys(AGENT_HOOKS) as AgentHost[];

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

const readText = (file: string) => { try { return fs.readFileSync(file, "utf8"); } catch { return undefined; } };

/** Put Vibestack's SessionStart entry in, or with `remove` take it out of, each agent's hook file; the files changed. */
function editAgentHooks(project: string, warn: (message: string) => void, remove: boolean): string[] {
  const changed: string[] = [];
  for (const host of AGENT_HOSTS) {
    const { file, group, event, entry } = AGENT_HOOKS[host];
    const where = path.join(project, file);
    const text = readText(where);
    if (text === undefined && remove) continue;
    let json: unknown;
    try { json = text === undefined ? (host === "cursor" ? { version: 1 } : {}) : JSON.parse(text); } catch { json = undefined; }
    const holder = isObject(json) ? json[group] ?? {} : undefined;
    if (!isObject(json) || !isObject(holder) || !(holder[event] === undefined || Array.isArray(holder[event]))) {
      warn(`Preserved ${file}. Expected a JSON object with a list at ${group}.${event}, so its worktree hook is not set.`);
      continue;
    }
    const before = JSON.stringify(json);
    const kept = ((holder[event] ?? []) as unknown[]).filter((item) => !JSON.stringify(item).includes(LAUNCHER));
    if (!remove) kept.push(entry(sessionStartCommand(host)));
    if (kept.length) holder[event] = kept;
    else delete holder[event];
    if (Object.keys(holder).length) json[group] = holder;
    else delete json[group];
    if (text !== undefined && JSON.stringify(json) === before) continue;
    if (Object.keys(json).every((key) => key === "version")) fs.rmSync(where);
    else {
      fs.mkdirSync(path.dirname(where), { recursive: true });
      fs.writeFileSync(where, JSON.stringify(json, null, 2) + "\n");
    }
    changed.push(file);
  }
  return changed;
}

/** Give each agent that reads hooks from the project the SessionStart hook that records its session and asks for a worktree's purpose. */
export const linkAgentHooks = (project: string, warn: (message: string) => void) => editAgentHooks(project, warn, false);

function git(cwd: string, args: string[]): string | undefined {
  try { return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return undefined; }
}

/** Where this clone keeps the worktree hook: its git common directory, the hooks directory git runs, and whether that is inside the git directory. */
function hookPlace(project: string) {
  const [gitDir, common, hooks] = git(project, ["rev-parse", "--path-format=absolute", "--absolute-git-dir", "--git-common-dir", "--git-path", "hooks"])?.split("\n") ?? [];
  if (!hooks) return undefined;
  const relative = path.relative(common, hooks);
  return { inMain: gitDir === common, common, hooks, inside: !relative.startsWith("..") && !path.isAbsolute(relative), launcher: path.join(common, LAUNCHER) };
}

const configCommand = (launcher: string) => `${quote(launcher)} post-checkout`;

/** Whether this git runs hooks defined in config, which came in git 2.54. */
function configHooks(project: string): boolean {
  const [major = 0, minor = 0] = (/(\d+)\.(\d+)/.exec(git(project, ["version"]) ?? "") ?? []).slice(1).map(Number);
  return major > 2 || (major === 2 && minor >= 54);
}

function writeExecutable(file: string, text: string): boolean {
  if (readText(file) === text && (fs.statSync(file).mode & 0o111) !== 0) return false;
  fs.writeFileSync(file, text, { mode: 0o755 });
  fs.chmodSync(file, 0o755);
  return true;
}

/** Whether a `post-checkout` in `hooks`, or a copy another hook manager runs from it, is Vibestack's current one. */
const scriptInstalled = (hooks: string) => readText(path.join(hooks, "post-checkout")) === POST_CHECKOUT
  || (fs.existsSync(hooks) && fs.readdirSync(hooks).some((name) => name.startsWith("post-checkout.") && name !== CHAINED && readText(path.join(hooks, name)) === POST_CHECKOUT));

/**
 * Install the git `post-checkout` hook that records each `git worktree add` in the registry, whichever agent or person
 * runs it: the launcher, then the hook script in the hooks directory git runs, keeping another tool's hook and its exit
 * status, or a config hook when `core.hooksPath` is outside the git directory. Idempotent; nothing outside a git repository.
 */
function linkWorktreeHook(project: string): string[] {
  const place = hookPlace(project);
  if (!place) return [];
  const changed: string[] = [];
  const own = path.join(import.meta.dirname, `spec${path.extname(import.meta.filename)}`);
  const installed = path.join(path.dirname(place.common), "node_modules/vibestack", path.relative(path.resolve(import.meta.dirname, ".."), own));
  const entry = path.basename(place.common) === ".git" && fs.existsSync(installed) ? installed : place.inMain || !fs.existsSync(place.launcher) ? own : undefined;
  const launcher = entry && `#!/bin/sh\nnode=${quote(process.execPath)}\n[ -x "$node" ] || node=node\nexec "$node" ${quote(entry)} worktrees hook "$@"\n`;
  if (launcher && writeExecutable(place.launcher, launcher)) changed.push(`${LAUNCHER} (worktree hook launcher)`);
  if (place.inside) {
    const hook = path.join(place.hooks, "post-checkout");
    const current = readText(hook);
    if (current !== POST_CHECKOUT && (current === undefined || current.includes(HOOK_MARKER) || !scriptInstalled(place.hooks))) {
      fs.mkdirSync(place.hooks, { recursive: true });
      if (current !== undefined && !current.includes(HOOK_MARKER)) fs.renameSync(hook, path.join(place.hooks, CHAINED));
      writeExecutable(hook, POST_CHECKOUT);
      changed.push("post-checkout (worktree hook)");
    }
  } else if (configHooks(project) && git(project, ["config", "--local", "--get", `${CONFIG_HOOK}.command`]) !== configCommand(place.launcher)) {
    git(project, ["config", "--local", `${CONFIG_HOOK}.event`, "post-checkout"]);
    git(project, ["config", "--local", `${CONFIG_HOOK}.command`, configCommand(place.launcher)]);
    changed.push(`${CONFIG_HOOK} (worktree hook)`);
  }
  return changed;
}

/** Whether git runs the worktree hook in this clone, and if not, what installs it; nothing outside a git repository. */
export function worktreeHookStatus(project: string): { ok: boolean; detail: string } | undefined {
  const place = hookPlace(project);
  if (!place) return undefined;
  const runs = fs.existsSync(place.launcher) && (place.inside
    ? scriptInstalled(place.hooks)
    : git(project, ["config", "--local", "--get", `${CONFIG_HOOK}.command`]) === configCommand(place.launcher) || Boolean(readText(path.join(place.hooks, "post-checkout"))?.includes(LAUNCHER)));
  if (runs) return { ok: true, detail: "each `git worktree add` is registered" };
  if (place.inside || configHooks(project)) return { ok: false, detail: "not installed: run `vibestack link`" };
  return {
    ok: false,
    detail: `core.hooksPath is ${place.hooks} and git before 2.54 cannot add a hook beside it: upgrade git and run \`vibestack link\`, or add \`"$(git rev-parse --path-format=absolute --git-common-dir)/${LAUNCHER}" post-checkout "$@" >/dev/null 2>&1\` to its post-checkout`,
  };
}

/** Remove the worktree hook from this clone and Vibestack's SessionStart entries from the project's agent hook files, putting back a hook it had wrapped. */
export function unlinkWorktreeHook(project: string, warn: (message: string) => void): string[] {
  const place = hookPlace(project);
  if (!place) return [];
  const removed: string[] = [];
  const hook = path.join(place.hooks, "post-checkout");
  if (readText(hook)?.includes(HOOK_MARKER)) {
    fs.rmSync(hook);
    removed.push("post-checkout (worktree hook)");
    if (fs.existsSync(path.join(place.hooks, CHAINED))) fs.renameSync(path.join(place.hooks, CHAINED), hook);
  }
  if (git(project, ["config", "--local", "--get", `${CONFIG_HOOK}.command`]) !== undefined) {
    git(project, ["config", "--local", "--remove-section", CONFIG_HOOK]);
    removed.push(CONFIG_HOOK);
  }
  if (fs.existsSync(place.launcher)) {
    fs.rmSync(place.launcher);
    removed.push(LAUNCHER);
  }
  return [...removed, ...editAgentHooks(project, warn, true)];
}

export function setupProjectAgents(project: string, warn: (message: string) => void): string[] {
  const assets = resolvePackageAssets();
  const canonical = path.join(project, SKILL_ROOT);
  const added: string[] = [];
  const record = (file: string) => added.push(path.relative(project, file).split(path.sep).join("/"));

  function migrate(source: string, destination: string) {
    if (pointsTo(source, destination) && fs.existsSync(destination)) return;
    if (fs.lstatSync(source).isSymbolicLink()) {
      warn(`Preserved ${source}. Expected skill content, not a redirected path.`);
      return;
    }
    if (pointsTo(destination, source)) fs.unlinkSync(destination);
    const existing = fs.lstatSync(destination, { throwIfNoEntry: false });
    if (!existing) {
      fs.renameSync(source, destination);
      record(destination);
    } else {
      const entry = fs.lstatSync(source);
      if (entry.isDirectory() && existing.isDirectory()) {
        for (const name of fs.readdirSync(source)) migrate(path.join(source, name), path.join(destination, name));
        if (!fs.readdirSync(source).length) fs.rmdirSync(source);
      } else if (entry.isFile() && existing.isFile() && fs.readFileSync(source).equals(fs.readFileSync(destination))) fs.unlinkSync(source);
      else warn(`Preserved ${source} and ${destination}. Conflicting skill content.`);
    }
  }

  function addSkillsFrom(sourceBase: string, rel = "") {
    const source = rel ? path.join(sourceBase, rel) : sourceBase;
    const destination = rel ? path.join(canonical, rel) : canonical;
    if (source === destination || !fs.existsSync(source)) return;
    const existing = fs.lstatSync(destination, { throwIfNoEntry: false });
    if (existing && !existing.isDirectory()) return;
    for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
      if (entry.name === ".DS_Store") continue;
      const nextRel = rel ? path.join(rel, entry.name) : entry.name;
      if (entry.isDirectory()) addSkillsFrom(sourceBase, nextRel);
      else if (entry.isFile() && !fs.lstatSync(path.join(canonical, nextRel), { throwIfNoEntry: false })) {
        fs.mkdirSync(destination, { recursive: true });
        fs.copyFileSync(path.join(source, entry.name), path.join(canonical, nextRel));
        record(path.join(canonical, nextRel));
      }
    }
  }

  const claudeDirectory = path.join(project, ".claude");
  const prevSkills = path.join(claudeDirectory, "skills");
  const hasAgents = availableDirectory(path.dirname(canonical), warn);
  if (hasAgents && pointsTo(canonical, prevSkills) && fs.lstatSync(claudeDirectory, { throwIfNoEntry: false })?.isDirectory()
    && fs.lstatSync(prevSkills, { throwIfNoEntry: false })?.isDirectory()) {
    fs.unlinkSync(canonical);
    fs.renameSync(prevSkills, canonical);
    record(canonical);
  }
  const hasCanonical = hasAgents && availableDirectory(canonical, warn);
  if (hasCanonical) {
    fs.mkdirSync(canonical, { recursive: true });
    if (fs.lstatSync(claudeDirectory, { throwIfNoEntry: false })?.isDirectory() && fs.lstatSync(prevSkills, { throwIfNoEntry: false })?.isDirectory()) {
      for (const name of fs.readdirSync(prevSkills)) migrate(path.join(prevSkills, name), path.join(canonical, name));
      const remaining = fs.readdirSync(prevSkills);
      if (remaining.every((name) => pointsTo(path.join(prevSkills, name), path.join(canonical, name)))) {
        for (const name of remaining) fs.unlinkSync(path.join(prevSkills, name));
        fs.rmdirSync(prevSkills);
      }
    }
    for (const name of fs.readdirSync(canonical)) {
      const destination = path.join(canonical, name);
      const source = path.join(prevSkills, name);
      if (pointsTo(destination, source) && !fs.existsSync(source)) fs.unlinkSync(destination);
    }
    for (const dir of assets.skillsDirs) addSkillsFrom(dir);
    const settings = ".agents/claude-settings.json";
    if (!fs.lstatSync(path.join(project, settings), { throwIfNoEntry: false }) && fs.existsSync(assets.claudeSettings)) {
      fs.writeFileSync(path.join(project, settings), projectClaudeSettings(assets));
      added.push(settings);
    }
    added.push(...linkAgentHooks(project, warn));
  }

  const claude = path.join(project, "CLAUDE.md");
  const entry = fs.lstatSync(claude, { throwIfNoEntry: false });
  const own = entry?.isFile() ? fs.readFileSync(claude, "utf8") : undefined;
  if (fs.existsSync(path.join(project, "AGENTS.md"))) {
    if (own?.trim() === "" || own?.trim() === "@AGENTS.md") {
      fs.unlinkSync(claude);
      fs.symlinkSync("AGENTS.md", claude, "file");
      added.push("CLAUDE.md (symlink to AGENTS.md)");
    } else if (own !== undefined && !/^@AGENTS\.md\s*$/m.test(own)) {
      const eol = own.includes("\r\n") ? "\r\n" : "\n";
      fs.writeFileSync(claude, `${own.trimEnd()}${eol}${eol}@AGENTS.md${eol}`);
      added.push("CLAUDE.md (imports AGENTS.md)");
    }
  }

  added.push(...linkProjectAgents(project, warn));
  return added;
}

if (import.meta.main) {
  const cwd = process.cwd();
  const target = fs.existsSync(path.join(cwd, ".agents/skills")) ? cwd : path.resolve(import.meta.dirname, "../../..");
  linkProjectAgents(target, (message) => process.stderr.write(`Agent setup: ${message}\n`));
}
