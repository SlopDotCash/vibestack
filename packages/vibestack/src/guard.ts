import fs from "node:fs";
import path from "node:path";

/** A tool call an agent host is about to make, as its PreToolUse hook receives it. */
export interface ToolCall {
  tool: string;
  filePath?: string;
  command?: string;
  cwd: string;
}

/** What the guard says: nothing, a refusal, or a question for the user, each with the reason the agent is shown. */
export type Verdict = { kind: "allow" } | { kind: "deny" | "ask"; reason: string };

const ALLOW: Verdict = { kind: "allow" };

/** The directories and files the tools own: an edit there is undone by the next run, or makes a check pass that should not. */
const OWNED = [
  { test: (parts: string[], at: (i: number) => string) => parts.some((part, i) => part === "gen" && fs.existsSync(path.join(at(i), "package.json"))), what: "gen/ is generated from the spec: change the spec or src/ and run pnpm gen" },
  { test: (parts: string[]) => parts.includes(".spec-cache"), what: ".spec-cache/ is the tools' cache" },
  { test: (parts: string[]) => parts.includes(".studio"), what: ".studio/ is Studio's state" },
  { test: (parts: string[]) => parts.at(-1) === "lock.json" && parts.at(-2) === "spec", what: "spec/lock.json is written by pnpm check and pnpm accept" },
  { test: (parts: string[]) => parts.at(-1) === "lemmascript.json", what: "a lemmascript.json is ignored by the proof stage; the tools configure LemmaScript" },
] as const;

/** Where a new Markdown file may go: spec trees, skills, prototypes and fixtures are inputs, not documents. */
const MARKDOWN_HOMES = new Set(["spec", "skills", "prototype", "fixtures", "node_modules"]);

const ROOT_MARKERS = [".git", "pnpm-workspace.yaml"];

/** The project a path belongs to: the nearest directory above it holding a git checkout or a pnpm workspace. */
function projectOf(file: string): string | undefined {
  for (let dir = path.dirname(file); ; dir = path.dirname(dir)) {
    if (ROOT_MARKERS.some((marker) => fs.existsSync(path.join(dir, marker)))) return dir;
    if (path.dirname(dir) === dir) return undefined;
  }
}

/** Why the tools own this file, if they do. */
export function ownedReason(file: string): string | undefined {
  const root = projectOf(file);
  if (!root) return undefined;
  const parts = path.relative(root, file).split(path.sep);
  if (parts[0] === ".." || parts.includes("node_modules")) return undefined;
  const at = (i: number) => path.join(root, ...parts.slice(0, i));
  return OWNED.find(({ test }) => test(parts, at))?.what;
}

/** Whether writing this file would add a Markdown document that is not spec, skill, prototype or fixture input. */
export function isNewDocument(file: string): boolean {
  if (!/\.mdx?$/i.test(file) || fs.existsSync(file)) return false;
  const root = projectOf(file);
  if (!root) return false;
  const parts = path.relative(root, file).split(path.sep);
  return parts[0] !== ".." && !parts.slice(0, -1).some((part) => MARKDOWN_HOMES.has(part) || part.startsWith("."));
}

/** The words of one shell command, quotes taken off. */
const words = (segment: string) => [...segment.matchAll(/'([^']*)'|"([^"]*)"|(\S+)/g)].map(([, single, double, bare]) => single ?? double ?? bare);

/** The files a shell command line writes: redirect targets, and the operands of `tee`, `sed -i` and `perl -i`. */
export function shellWrites(command: string): string[] {
  return command.split(/\|\||&&|[|;&\n]/).flatMap((segment) => {
    const redirected = [...segment.matchAll(/\d*>>?\s*('[^']*'|"[^"]*"|[^\s&|;]+)/g)].map(([, target]) => target.replace(/^['"]|['"]$/g, ""));
    const [verb, ...rest] = words(segment.trim());
    const inPlace = (verb === "sed" || verb === "perl") && rest.some((word) => /^-\w*i/.test(word));
    const operands = verb === "tee" || inPlace ? rest.filter((word) => !word.startsWith("-")) : [];
    return [...redirected, ...operands];
  });
}

/** The files a shell command line deletes: the operands of `rm`, `git rm` and `unlink`. */
export function shellDeletes(command: string): string[] {
  return command.split(/\|\||&&|[|;&\n]/).flatMap((segment) => {
    const [verb, ...rest] = words(segment.trim());
    const operands = verb === "git" && rest[0] === "rm" ? rest.slice(1) : verb === "rm" || verb === "unlink" ? rest : [];
    return operands.filter((word) => !word.startsWith("-"));
  });
}

/** Evidence a check recorded: a trace, a counterexample, a saved Bombadil run. */
const EVIDENCE = /(?:^|[\\/])test[\\/](?:traces|counterexamples|__traces__)(?:[\\/]|$)/;
const EVIDENCE_REASON = "Recorded traces, counterexamples and Bombadil runs are what a check found: fix the code or the rule instead, and change them only when the user asked or a check's message says to.";
/** A test file or a directory of tests. */
const TEST_FILE = /(?:^|[\\/])test(?:[\\/]|$)|\.(?:test|spec)\.[cm]?[jt]sx?$|\.test\.vibe$/;
const DELETE_TEST_REASON = "Deleting a test needs the user's word: say in your summary which test should go and why.";
/** Where a temporary directory is: a worktree there disappears on reboot and outside every registry. */
const TEMPORARY = /^(?:\/tmp|\/private\/(?:tmp|var\/folders)|\/var\/folders)(?:\/|$)/;
const WORKTREE_ADD = /\bgit\s+(?:-C\s+\S+\s+)?worktree\s+add\b/;
const REMOTE_OWNER = /\bvibestack-remote\s+(?:gc\b[^|;&]*--yes|destroy\b|setup\b|add\b|enable\b|disable\b)|\bvibestack\s+remote\s+setup\b/;

const ACCEPT_UNPROVED = /\baccept\b[^|;&]*\bunproved\b/;

/** The guard's decision on one tool call. */
export function decide(call: ToolCall): Verdict {
  if (call.filePath) {
    const file = path.resolve(call.cwd, call.filePath);
    const owned = ownedReason(file);
    if (owned) return { kind: "deny", reason: `Not editable: ${owned}.` };
    if (/^(write|create|notebookedit)$/i.test(call.tool) && isNewDocument(file)) {
      return { kind: "deny", reason: "No new Markdown documents: put this in the spec, an existing document, a test or the tool's own output." };
    }
    if (EVIDENCE.test(file) && fs.existsSync(file)) return { kind: "ask", reason: EVIDENCE_REASON };
  }
  if (call.command) {
    if (ACCEPT_UNPROVED.test(call.command)) return { kind: "ask", reason: "accept unproved lowers obligations from proved to simulated; run it only when the user asked." };
    if (REMOTE_OWNER.test(call.command)) return { kind: "ask", reason: "Setting up remote boxes changes this machine, and gc --yes or destroy may delete another machine's live sandboxes: run it only when the user asked." };
    const repository = projectOf(path.join(call.cwd, "-"));
    const temporary = (target: string) => TEMPORARY.test(target) && !(repository && !path.relative(repository, target).startsWith(".."));
    const temporaryWorktree = call.command.split(/\|\||&&|[|;&\n]/).some((segment) => WORKTREE_ADD.test(segment)
      && words(segment.trim()).some((word) => /^\$\{?TMPDIR\b/.test(word) || (!word.startsWith("-") && temporary(path.resolve(call.cwd, word)))));
    if (temporaryWorktree) return { kind: "deny", reason: "No worktree in a temporary directory: it vanishes on reboot and vibestack clean cannot find it. Put it in the repository's .worktrees/ (see the worktrees skill)." };
    for (const target of shellWrites(call.command)) {
      const owned = target && ownedReason(path.resolve(call.cwd, target));
      if (owned) return { kind: "deny", reason: `Not editable: ${owned}.` };
      if (target && EVIDENCE.test(path.resolve(call.cwd, target))) return { kind: "ask", reason: EVIDENCE_REASON };
    }
    for (const target of shellDeletes(call.command)) {
      const file = path.resolve(call.cwd, target);
      if (EVIDENCE.test(file)) return { kind: "ask", reason: EVIDENCE_REASON };
      const root = projectOf(file);
      const inProject = root && path.relative(root, file);
      if (inProject && !inProject.startsWith("..") && !inProject.split(path.sep).includes("node_modules") && TEST_FILE.test(inProject)) return { kind: "ask", reason: DELETE_TEST_REASON };
    }
  }
  return ALLOW;
}

/** The tool call in a Claude Code or Factory Droid PreToolUse payload. */
export function readCall(input: Record<string, unknown>, fallbackCwd: string): ToolCall {
  const toolInput = (typeof input.tool_input === "object" && input.tool_input !== null ? input.tool_input : {}) as Record<string, unknown>;
  const text = (value: unknown) => typeof value === "string" && value !== "" ? value : undefined;
  return {
    tool: text(input.tool_name) ?? "",
    filePath: text(toolInput.file_path) ?? text(toolInput.notebook_path) ?? text(toolInput.path),
    command: text(toolInput.command),
    cwd: text(input.cwd) ?? fallbackCwd,
  };
}

/** The hook's reply in the PreToolUse schema Claude Code and Factory Droid share; nothing when the call may go ahead. */
export function reply(verdict: Verdict): string {
  if (verdict.kind === "allow") return "";
  return JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: verdict.kind, permissionDecisionReason: verdict.reason } });
}

/** `vibestack worktrees hook pre-tool`: read the host's PreToolUse payload on stdin and print the guard's reply. It never fails the tool call itself. */
export function preToolCommand(cwd: string): number {
  let input: unknown;
  try { input = JSON.parse(fs.readFileSync(0, "utf8")); } catch { return 0; }
  if (typeof input !== "object" || input === null) return 0;
  process.stdout.write(reply(decide(readCall(input as Record<string, unknown>, cwd))));
  return 0;
}
