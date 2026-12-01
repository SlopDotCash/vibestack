import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { onPath, tryLock, writeWhole } from "./run.ts";
import { REGISTRY, WORKTREE_DIR } from "./skill-links.ts";

/** Who made a worktree. */
type Agent = "claude" | "codex" | "gemini" | "human" | "unknown";

/** What the registry keeps of a worktree: only what git cannot say. */
interface Entry {
  branch?: string;
  base?: string;
  createdAt: string;
  purpose?: string;
  createdBy: { agent: Agent; session?: string };
}

interface Registry {
  version: 1;
  worktrees: Record<string, Entry>;
}


const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const IDLE_DAYS = 14;

type Integration = "ancestor" | "cherry" | "tree" | "pr";

/** What `clean` does with each class: remove it always, only with `--idle`, or never. */
const CLASSES = {
  main: { removes: "never", why: "the main worktree" },
  current: { removes: "never", why: "this shell is in it" },
  locked: { removes: "never", why: "locked" },
  dirty: { removes: "never", why: "uncommitted changes" },
  recent: { removes: "never", why: "used in the last hour" },
  prunable: { removes: "always", why: "its directory is gone" },
  integrated: { removes: "always", why: "its commits are in the base" },
  gone: { removes: "never", why: "upstream deleted but commits not found in the base: review" },
  idle: { removes: "idle", why: "clean, pushed and untouched" },
  active: { removes: "never", why: "in progress" },
} as const;
type Class = keyof typeof CLASSES;

/** What git says of one worktree. */
interface Facts {
  path: string;
  head?: string;
  branch?: string;
  main: boolean;
  current: boolean;
  locked?: string;
  missing: boolean;
  dirty: boolean;
  unpushed: number;
  integrated?: Integration;
  gone: boolean;
  createdAt: number;
  lastUsed: number;
  bytes: number;
}

interface Worktree extends Facts {
  class: Class;
  detail?: string;
  entry?: Entry;
}

interface Repo {
  main: string;
  base?: string;
  worktrees: Worktree[];
}

/** One class per worktree, protections first. */
function classify(w: Facts, now: number, idleDays: number): { class: Class; detail?: string } {
  if (w.main) return { class: "main" };
  if (w.current) return { class: "current" };
  if (w.locked !== undefined) return { class: "locked", detail: w.locked || undefined };
  if (w.missing) return { class: "prunable" };
  if (w.dirty) return { class: "dirty" };
  if (now - w.lastUsed < HOUR) return { class: "recent" };
  if (w.integrated) return { class: "integrated", detail: w.integrated };
  if (w.gone) return { class: "gone" };
  if (!w.unpushed && now - w.lastUsed >= idleDays * DAY) return { class: "idle" };
  return { class: "active" };
}

const run = promisify(execFile);

async function git(cwd: string, args: string[]): Promise<{ ok: boolean; out: string }> {
  try {
    const { stdout } = await run("git", args, { cwd, maxBuffer: 1 << 26, env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" } });
    return { ok: true, out: stdout };
  } catch (e) {
    const failed = e as { stdout?: string; stderr?: string; message: string };
    return { ok: false, out: failed.stderr || failed.stdout || failed.message };
  }
}

async function pool<T, R>(items: readonly T[], work: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const lane = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await work(items[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(items.length, os.availableParallelism() * 2) }, lane));
  return results;
}

/** Bytes a directory takes on disk, as `du` counts them; clones and hard links count in full. */
async function size(dir: string): Promise<number> {
  if (!fs.existsSync(dir)) return 0;
  try {
    const { stdout } = await run("du", ["-sk", dir], { maxBuffer: 1 << 20 });
    return Number(stdout.split(/\s/)[0]) * 1024 || 0;
  } catch (e) {
    return Number((e as { stdout?: string }).stdout?.split(/\s/)[0]) * 1024 || 0;
  }
}

const free = (dir: string) => {
  const s = fs.statfsSync(dir);
  return s.bavail * s.bsize;
};

const real = (p: string) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };

interface Listed { path: string; head?: string; branch?: string; locked?: string; prunable: boolean; bare: boolean }

function parseList(out: string): Listed[] {
  const records: Listed[] = [];
  let current: Listed | undefined;
  for (const line of out.split("\0")) {
    if (!line) { current = undefined; continue; }
    const [key, ...rest] = line.split(" ");
    const value = rest.join(" ");
    if (key === "worktree") records.push(current = { path: value, prunable: false, bare: false });
    else if (!current) continue;
    else if (key === "HEAD") current.head = value;
    else if (key === "branch") current.branch = value.replace(/^refs\/heads\//, "");
    else if (key === "locked") current.locked = value;
    else if (key === "prunable") current.prunable = true;
    else if (key === "bare") current.bare = true;
  }
  return records;
}

/** Each linked worktree's administrative directory, by the worktree's path. */
function adminDirs(common: string): Map<string, string> {
  const root = path.join(common, "worktrees");
  const found = new Map<string, string>();
  for (const name of fs.existsSync(root) ? fs.readdirSync(root) : []) {
    const admin = path.join(root, name);
    try { found.set(real(path.dirname(fs.readFileSync(path.join(admin, "gitdir"), "utf8").trim())), admin); } catch { /* not a worktree's directory */ }
  }
  return found;
}

const times = (admin: string | undefined) => {
  const stat = admin && fs.statSync(admin, { throwIfNoEntry: false });
  if (!admin || !stat) return { createdAt: 0, lastUsed: Date.now() };
  const used = ["HEAD", "index", "logs/HEAD"].map((f) => fs.statSync(path.join(admin, f), { throwIfNoEntry: false })?.mtimeMs ?? 0);
  return { createdAt: stat.birthtimeMs || stat.ctimeMs, lastUsed: Math.max(...used) };
};

async function baseRef(main: string): Promise<string | undefined> {
  const origin = await git(main, ["symbolic-ref", "-q", "--short", "refs/remotes/origin/HEAD"]);
  if (origin.ok && origin.out.trim()) return origin.out.trim();
  for (const ref of ["origin/main", "origin/master", "origin/develop", "main", "master", "develop"]) {
    if ((await git(main, ["rev-parse", "--verify", "-q", `${ref}^{commit}`])).ok) return ref;
  }
  return undefined;
}

/** Commits GitHub merged, by head commit, when `gh` can say; nothing offline. */
async function mergedHeads(main: string): Promise<Set<string>> {
  const url = await git(main, ["remote", "get-url", "origin"]);
  const gh = onPath("gh");
  if (!gh || !url.ok || !url.out.includes("github.com")) return new Set();
  try {
    const { stdout } = await run(gh, ["pr", "list", "--state", "merged", "--limit", "500", "--json", "headRefOid", "--jq", ".[].headRefOid"], { cwd: main, timeout: 60_000, maxBuffer: 1 << 24 });
    return new Set(stdout.split("\n").filter(Boolean));
  } catch {
    return new Set();
  }
}

async function integration(main: string, head: string, base: string, baseTree: string, merged: Set<string>): Promise<Integration | undefined> {
  if ((await git(main, ["merge-base", "--is-ancestor", head, base])).ok) return "ancestor";
  const cherry = await git(main, ["cherry", base, head]);
  const lines = cherry.out.split("\n").filter(Boolean);
  if (cherry.ok && lines.length && lines.every((line) => line.startsWith("-"))) return "cherry";
  const merge = await git(main, ["merge-tree", "--write-tree", base, head]);
  if (merge.ok && merge.out.split("\n")[0] === baseTree) return "tree";
  if (merged.has(head)) return "pr";
  return undefined;
}

/** The main worktree's root and the repository's common directory, from anywhere inside it. */
async function repository(cwd: string): Promise<{ main: string; common: string; listed: Listed[]; current?: string }> {
  const common = await git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir"]);
  if (!common.ok) throw new Error(`${cwd} is not inside a git repository`);
  const listed = parseList((await git(cwd, ["worktree", "list", "--porcelain", "-z"])).out);
  if (!listed.length) throw new Error(`git lists no worktrees for ${cwd}`);
  const top = await git(cwd, ["rev-parse", "--show-toplevel"]);
  return { main: listed[0].path, common: common.out.trim(), listed, current: top.ok ? real(top.out.trim()) : undefined };
}

/** Every worktree of the repository holding `cwd`, with what git says of it and its class; the registry is reconciled with git on the way. */
async function inventory(cwd: string, options: { network: boolean; idleDays?: number }): Promise<Repo> {
  const { main, common, listed, current } = await repository(cwd);
  const admins = adminDirs(common);
  const base = await baseRef(main);
  const [gone, merged, baseTree] = await Promise.all([
    git(main, ["for-each-ref", "--format=%(refname:short)%00%(upstream:track)", "refs/heads"]).then(({ out }) =>
      new Set(out.split("\n").map((line) => line.split("\0")).filter(([, track]) => track === "[gone]").map(([name]) => name))),
    options.network ? mergedHeads(main) : Promise.resolve(new Set<string>()),
    base ? git(main, ["rev-parse", `${base}^{tree}`]).then(({ out }) => out.trim()) : Promise.resolve(""),
  ]);
  const registry = reconcile(main, listed, admins);
  const now = Date.now();
  const worktrees = await pool(listed, async (w): Promise<Worktree> => {
    const isMain = w.path === main;
    const missing = w.prunable || !fs.existsSync(w.path);
    const head = w.head && !/^0+$/.test(w.head) ? w.head : undefined;
    const [status, unpushed, integrated, bytes] = await Promise.all([
      missing || isMain ? Promise.resolve("") : git(w.path, ["status", "--porcelain"]).then(({ ok, out }) => ok ? out : "unreadable"),
      head && !missing ? git(main, ["rev-list", "--count", head, "--not", "--remotes"]).then(({ out }) => Number(out.trim()) || 0) : Promise.resolve(0),
      head && base && !isMain ? integration(main, head, base, baseTree, merged) : Promise.resolve(undefined),
      isMain || missing ? Promise.resolve(0) : size(w.path),
    ]);
    const facts: Facts = {
      path: w.path, head, branch: w.branch, main: isMain, current: !isMain && real(w.path) === current, locked: w.locked,
      missing, dirty: status.trim() !== "", unpushed, integrated, gone: Boolean(w.branch && gone.has(w.branch)),
      ...times(admins.get(real(w.path))), bytes,
    };
    const entry = registry.worktrees[w.path];
    if (entry) facts.createdAt = Date.parse(entry.createdAt) || facts.createdAt;
    return { ...facts, ...classify(facts, now, options.idleDays ?? IDLE_DAYS), entry };
  });
  return { main, base, worktrees };
}

function agentOfPath(worktree: string): Agent {
  const home = os.homedir();
  if (worktree.startsWith(path.join(home, ".codex") + path.sep)) return "codex";
  if (worktree.startsWith(path.join(home, ".gemini") + path.sep)) return "gemini";
  if (worktree.includes(`${path.sep}.claude${path.sep}worktrees${path.sep}`)) return "claude";
  return "unknown";
}

/** The agent running this command, as its environment says. */
function agentOfEnvironment(env = process.env): Entry["createdBy"] {
  const named = (env.AI_AGENT ?? "").toLowerCase();
  if (env.CLAUDECODE || named.includes("claude")) return { agent: "claude", ...(env.CLAUDE_CODE_SESSION_ID ? { session: env.CLAUDE_CODE_SESSION_ID } : {}) };
  if (Object.keys(env).some((name) => name.startsWith("CODEX_") && name !== "CODEX_HOME") || named.includes("codex")) return { agent: "codex", ...(env.CODEX_THREAD_ID ? { session: env.CODEX_THREAD_ID } : {}) };
  if (env.GEMINI_CLI || named.includes("gemini")) return { agent: "gemini" };
  return { agent: process.stdin.isTTY ? "human" : "unknown" };
}

function parseRegistry(file: string): Registry {
  if (!fs.existsSync(file)) return { version: 1, worktrees: {} };
  let raw: unknown;
  try { raw = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { throw new Error(`${file}: ${(e as Error).message}; fix or delete it, and \`vibestack worktrees\` adopts every worktree again`, { cause: e }); }
  const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
  if (!isObject(raw) || raw.version !== 1 || !isObject(raw.worktrees)) throw new Error(`${file}: expected {"version":1,"worktrees":{…}}`);
  const worktrees: Record<string, Entry> = {};
  for (const [where, value] of Object.entries(raw.worktrees)) {
    if (!isObject(value) || typeof value.createdAt !== "string" || !isObject(value.createdBy)) throw new Error(`${file}: the entry for ${where} needs createdAt and createdBy`);
    const text = (v: unknown) => (typeof v === "string" && v ? v : undefined);
    const agent = value.createdBy.agent;
    worktrees[where] = {
      ...(text(value.branch) ? { branch: text(value.branch) } : {}),
      ...(text(value.base) ? { base: text(value.base) } : {}),
      createdAt: value.createdAt,
      ...(text(value.purpose) ? { purpose: text(value.purpose) } : {}),
      createdBy: {
        agent: agent === "claude" || agent === "codex" || agent === "gemini" || agent === "human" ? agent : "unknown",
        ...(text(value.createdBy.session) ? { session: text(value.createdBy.session) } : {}),
      },
    };
  }
  return { version: 1, worktrees };
}

/** Change the registry under its lock, writing it whole only when it changed. */
function updateRegistry(main: string, change: (registry: Registry) => void): Registry {
  const file = path.join(main, REGISTRY);
  const lock = `${file}.lock`;
  const pause = new Int32Array(new SharedArrayBuffer(4));
  let release = tryLock(lock);
  for (let waited = 0; typeof release === "number" && waited < 200; waited++) {
    Atomics.wait(pause, 0, 0, 25);
    release = tryLock(lock);
  }
  if (typeof release === "number") throw new Error(`process ${release} holds ${lock}; if it is not running, delete the lock`);
  try {
    const registry = parseRegistry(file);
    const before = JSON.stringify(registry);
    change(registry);
    const sorted: Registry = { version: 1, worktrees: Object.fromEntries(Object.entries(registry.worktrees).sort(([a], [b]) => a.localeCompare(b))) };
    if (JSON.stringify(sorted) !== before) writeWhole(file, JSON.stringify(sorted, null, 2) + "\n");
    return sorted;
  } finally {
    release();
  }
}

/** Make the registry name exactly the linked worktrees git lists: adopt the ones it lacks, drop the ones git no longer has. */
function reconcile(main: string, listed: Listed[], admins: Map<string, string>): Registry {
  return updateRegistry(main, (registry) => {
    const linked = listed.filter((w) => w.path !== main && !w.bare);
    const known = new Set(linked.map((w) => w.path));
    for (const where of Object.keys(registry.worktrees)) if (!known.has(where)) delete registry.worktrees[where];
    for (const w of linked) {
      if (registry.worktrees[w.path]) continue;
      const created = times(admins.get(real(w.path))).createdAt;
      registry.worktrees[w.path] = {
        ...(w.branch ? { branch: w.branch } : {}),
        createdAt: new Date(created || Date.now()).toISOString(),
        createdBy: { agent: agentOfPath(w.path) },
      };
    }
  });
}

/** A directory an agent left whose repository no longer knows it. */
interface Orphan { path: string; bytes: number }

/** Where agents keep worktrees: these machines' agent homes, and this repository's own places. */
const orphanRoots = (main: string) => [
  path.join(os.homedir(), ".codex", "worktrees"),
  path.join(os.homedir(), ".gemini", "antigravity", "worktrees"),
  path.join(main, ".claude", "worktrees"),
  path.join(main, WORKTREE_DIR),
];

/** A path that is missing for certain: its nearest existing ancestor is a directory that is there, not a mount point a volume may come back to. */
function confirmedMissing(target: string): boolean {
  if (fs.existsSync(target)) return false;
  let dir = path.dirname(target);
  while (!fs.existsSync(dir)) dir = path.dirname(dir);
  return !["/", "/Volumes", "/mnt", "/media", "/run/media"].includes(dir) && path.dirname(dir) !== dir;
}

async function orphans(main: string): Promise<Orphan[]> {
  const found: string[] = [];
  for (const root of orphanRoots(main)) {
    for (const name of fs.existsSync(root) ? fs.readdirSync(root) : []) {
      const dir = path.join(root, name);
      if (!fs.statSync(dir, { throwIfNoEntry: false })?.isDirectory()) continue;
      try {
        const children = fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => path.join(dir, e.name));
        const gitFiles = [dir, ...children].map((d) => path.join(d, ".git")).filter((f) => fs.statSync(f, { throwIfNoEntry: false })?.isFile());
        const gitdirs = gitFiles.map((f) => {
          const line = /^gitdir: (.+)$/m.exec(fs.readFileSync(f, "utf8"))?.[1]?.trim();
          return line ? path.resolve(path.dirname(f), line) : undefined;
        });
        if (gitdirs.length && gitdirs.every((g) => g !== undefined && confirmedMissing(g))) found.push(dir);
      } catch { /* unreadable: not ours to judge */ }
    }
  }
  return pool(found, async (dir) => ({ path: dir, bytes: await size(dir) }));
}

/** What else fills a disk where agents work: reported with what frees it, never deleted. */
interface MachineItem { label: string; path: string; bytes: number; free: string }

async function machine(): Promise<MachineItem[]> {
  const home = os.homedir();
  const pnpm = onPath("pnpm");
  const store = pnpm ? await run(pnpm, ["store", "path"], { cwd: home, timeout: 30_000 }).then(({ stdout }) => stdout.trim(), () => "") : "";
  const items = [
    { label: "Claude Code transcripts", path: path.join(home, ".claude", "projects"), free: "set cleanupPeriodDays in ~/.claude/settings.json; Claude Code deletes older transcripts" },
    { label: "Codex sessions", path: path.join(home, ".codex", "sessions"), free: "find ~/.codex/sessions -type f -mtime +30 -delete" },
    { label: "Android emulator images", path: path.join(home, ".android", "avd"), free: "avdmanager list avd; avdmanager delete avd -n <name>" },
    { label: "Gradle caches", path: path.join(home, ".gradle", "caches"), free: "rm -rf ~/.gradle/caches (downloaded again by the next build)" },
    ...(store ? [{ label: "pnpm store", path: store, free: "pnpm store prune" }] : []),
  ].filter((item) => fs.existsSync(item.path));
  return pool(items, async (item) => ({ ...item, bytes: await size(item.path) }));
}

const removes = (w: Worktree, idle: boolean) => CLASSES[w.class].removes === "always" || (idle && CLASSES[w.class].removes === "idle");

/** The stale worktrees `vibestack doctor` mentions: what `vibestack clean` removes by default, offline. */
export async function staleWorktrees(cwd: string): Promise<{ count: number; bytes: number } | undefined> {
  if (!(await git(cwd, ["rev-parse", "--git-dir"])).ok) return undefined;
  const stale = (await inventory(cwd, { network: false })).worktrees.filter((w) => removes(w, false));
  return { count: stale.length, bytes: stale.reduce((sum, w) => sum + w.bytes, 0) };
}

export function formatBytes(bytes: number): string {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return `${i ? n.toFixed(1) : n} ${units[i]}`;
}

const tilde = (p: string) => p.startsWith(os.homedir() + path.sep) ? `~${p.slice(os.homedir().length)}` : p;
const age = (ms: number) => !ms ? "?" : ms < DAY ? `${Math.floor(ms / HOUR)}h` : `${Math.floor(ms / DAY)}d`;

function row(w: Worktree) {
  return {
    path: w.path,
    branch: w.branch,
    head: w.head,
    class: w.class,
    ...(w.detail ? { detail: w.detail } : {}),
    createdAt: w.createdAt ? new Date(w.createdAt).toISOString() : undefined,
    lastUsed: w.lastUsed ? new Date(w.lastUsed).toISOString() : undefined,
    bytes: w.bytes,
    purpose: w.entry?.purpose,
    agent: w.entry?.createdBy.agent,
    session: w.entry?.createdBy.session,
  };
}

function table(rows: string[][]): string {
  const widths = rows.reduce<number[]>((w, r) => r.map((cell, i) => Math.max(w[i] ?? 0, cell.length)), []);
  return rows.map((r) => r.map((cell, i) => i === r.length - 1 ? cell : cell.padEnd(widths[i])).join("  ").trimEnd()).join("\n");
}

const worktreeRow = (w: Worktree, now: number) => [
  w.class, w.createdAt ? age(now - w.createdAt) : "-", w.missing || w.main ? "-" : formatBytes(w.bytes), tilde(w.path), w.branch ?? "(detached)",
  [w.entry?.createdBy.agent !== "unknown" ? w.entry?.createdBy.agent : undefined, w.entry?.purpose, w.detail].filter(Boolean).join(": "),
];

function readFlags(args: string[], known: Record<string, "flag" | "value">): { flags: Record<string, string | true>; rest: string[] } {
  const flags: Record<string, string | true> = {};
  const rest: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const [name, inline] = args[i].split(/=(.*)/s, 2);
    if (!Object.hasOwn(known, name)) {
      if (name.startsWith("--")) throw new Error(`unknown option ${name}`);
      rest.push(args[i]);
    } else if (known[name] === "flag") flags[name] = true;
    else {
      const value = inline ?? args[++i];
      if (value === undefined) throw new Error(`${name} needs a value`);
      flags[name] = value;
    }
  }
  return { flags, rest };
}

/** `vibestack worktrees [--json]`, `vibestack worktrees add <name> --purpose <text> [--base <ref>]` and `vibestack worktrees note <path> <purpose>`. */
export async function worktreesCommand(cwd: string, args: string[]): Promise<number> {
  const [sub, ...rest] = args;
  if (sub === "add") {
    const { flags, rest: names } = readFlags(rest, { "--purpose": "value", "--base": "value" });
    const [name] = names;
    if (names.length !== 1 || typeof flags["--purpose"] !== "string") throw new Error("usage: vibestack worktrees add <name> --purpose <text> [--base <ref>]");
    console.log(await addWorktree(cwd, name, flags["--purpose"], typeof flags["--base"] === "string" ? flags["--base"] : undefined));
    return 0;
  }
  if (sub === "note") {
    if (rest.length !== 2) throw new Error("usage: vibestack worktrees note <path> <purpose>");
    const { main, common, listed } = await repository(cwd);
    const target = real(path.resolve(cwd, rest[0]));
    const match = listed.find((w) => w.path !== main && real(w.path) === target);
    if (!match) throw new Error(`${rest[0]} is not a linked worktree of ${main}`);
    reconcile(main, listed, adminDirs(common));
    updateRegistry(main, (registry) => { registry.worktrees[match.path].purpose = rest[1]; });
    return 0;
  }
  const { flags, rest: extra } = readFlags(args, { "--json": "flag" });
  if (extra.length) throw new Error("usage: vibestack worktrees [--json] | add <name> --purpose <text> [--base <ref>] | note <path> <purpose>");
  const repo = await inventory(cwd, { network: false });
  if (flags["--json"]) console.log(JSON.stringify({ repo: repo.main, base: repo.base, worktrees: repo.worktrees.map(row) }));
  else {
    const now = Date.now();
    console.log(table(repo.worktrees.map((w) => worktreeRow(w, now))));
  }
  return 0;
}

async function addWorktree(cwd: string, name: string, purpose: string, base?: string): Promise<string> {
  const { main, common } = await repository(cwd);
  if (!(await git(main, ["check-ref-format", "--branch", name])).ok || name.includes("/") || name.startsWith(".")) throw new Error(`${name} cannot name a worktree and its branch`);
  const from = base ?? await baseRef(main) ?? "HEAD";
  const target = path.join(main, WORKTREE_DIR, name);
  const ignored = await git(main, ["check-ignore", "-q", path.join(WORKTREE_DIR, name)]);
  if (!ignored.ok) fs.appendFileSync(path.join(common, "info", "exclude"), `\n/${WORKTREE_DIR}/\n/${REGISTRY}\n`);
  const added = await git(main, ["worktree", "add", "-b", name, target, from]);
  if (!added.ok) throw new Error(added.out.trim());
  const listed = (await repository(main)).listed.find((w) => real(w.path) === real(target))?.path ?? target;
  updateRegistry(main, (registry) => {
    registry.worktrees[listed] = { branch: name, base: from, createdAt: new Date().toISOString(), purpose, createdBy: agentOfEnvironment() };
  });
  return listed;
}

/** `vibestack clean [--json] [--apply] [--idle] [--orphans] [--days N]`: what stale worktrees and agent leftovers take, and with `--apply` their removal. */
export async function cleanCommand(cwd: string, args: string[]): Promise<number> {
  const { flags, rest } = readFlags(args, { "--json": "flag", "--apply": "flag", "--idle": "flag", "--orphans": "flag", "--days": "value" });
  if (rest.length) throw new Error("usage: vibestack clean [--json] [--apply] [--idle] [--orphans] [--days N]");
  const days = flags["--days"] === undefined ? IDLE_DAYS : Number(flags["--days"]);
  if (!Number.isInteger(days) || days < 1) throw new Error("--days must be a whole number of days, at least 1");
  const idle = Boolean(flags["--idle"]);
  const withOrphans = Boolean(flags["--orphans"]);
  const repo = await inventory(cwd, { network: true, idleDays: days });
  const [left, other] = await Promise.all([orphans(repo.main), machine()]);
  const doomed = repo.worktrees.filter((w) => removes(w, idle));
  const reclaimable = doomed.reduce((sum, w) => sum + w.bytes, 0) + (withOrphans ? left.reduce((sum, o) => sum + o.bytes, 0) : 0);
  const report = {
    repo: repo.main,
    base: repo.base,
    applied: Boolean(flags["--apply"]),
    worktrees: repo.worktrees.map((w) => ({ ...row(w), removes: removes(w, idle) })),
    orphans: left.map((o) => ({ ...o, removes: withOrphans })),
    machine: other,
    reclaimable,
  };
  if (!flags["--apply"]) {
    if (flags["--json"]) console.log(JSON.stringify(report));
    else console.log(describe(repo, doomed, left, other, { idle, withOrphans, reclaimable }));
    return 0;
  }
  const freeBefore = free(repo.main);
  const failed: { path: string; error: string }[] = [];
  const removed: string[] = [];
  const pruned = doomed.some((w) => w.class === "prunable") ? await git(repo.main, ["worktree", "prune"]) : { ok: true, out: "" };
  if (!pruned.ok) failed.push({ path: repo.main, error: pruned.out.trim() });
  for (const w of doomed) {
    if (w.class === "prunable" && !pruned.ok) continue;
    if (w.class !== "prunable") {
      const gone = await git(repo.main, ["worktree", "remove", w.path]);
      if (!gone.ok) { failed.push({ path: w.path, error: gone.out.trim() }); continue; }
    }
    removed.push(w.path);
    if (!w.integrated || !w.branch || !w.head) continue;
    const tip = await git(repo.main, ["rev-parse", "--verify", "-q", `refs/heads/${w.branch}`]);
    if (tip.ok && tip.out.trim() === w.head) await git(repo.main, ["branch", "-D", w.branch]);
  }
  for (const o of withOrphans ? left : []) {
    try { fs.rmSync(o.path, { recursive: true, force: true }); removed.push(o.path); } catch (e) { failed.push({ path: o.path, error: (e as Error).message }); }
  }
  const after = await repository(repo.main);
  reconcile(after.main, after.listed, adminDirs(after.common));
  const freeAfter = free(repo.main);
  if (flags["--json"]) console.log(JSON.stringify({ ...report, removed, failed, freeBefore, freeAfter }));
  else {
    for (const where of removed) console.log(`removed ${tilde(where)}`);
    for (const { path: where, error } of failed) console.log(`✗ ${tilde(where)}: ${error}`);
    console.log(`free space ${formatBytes(freeBefore)} → ${formatBytes(freeAfter)} (estimated ${formatBytes(reclaimable)})`);
  }
  return failed.length ? 1 : 0;
}

function describe(repo: Repo, doomed: Worktree[], left: Orphan[], other: MachineItem[], options: { idle: boolean; withOrphans: boolean; reclaimable: number }): string {
  const now = Date.now();
  const lines: string[] = [`${tilde(repo.main)}, base ${repo.base ?? "(none found)"}`];
  if (doomed.length) lines.push("", "removes:", table(doomed.map((w) => worktreeRow(w, now))));
  const kept = new Map<Class, number>();
  for (const w of repo.worktrees) if (!doomed.includes(w) && w.class !== "main") kept.set(w.class, (kept.get(w.class) ?? 0) + 1);
  if (kept.size) lines.push("", `keeps: ${[...kept].map(([c, n]) => `${n} ${c}${c === "idle" ? " (--idle removes)" : ""}`).join(", ")}`);
  if (left.length) {
    const total = left.reduce((sum, o) => sum + o.bytes, 0);
    lines.push("", `orphans, ${formatBytes(total)}${options.withOrphans ? "" : " (--orphans removes)"}:`, table([...left].sort((a, b) => b.bytes - a.bytes).map((o) => [formatBytes(o.bytes), tilde(o.path)])));
  }
  if (other.length) lines.push("", "elsewhere on this machine (not removed):", table(other.map((m) => [m.label, formatBytes(m.bytes), tilde(m.path), m.free])));
  const removable = doomed.length || (options.withOrphans && left.length);
  lines.push("", removable ? `reclaimable ${formatBytes(options.reclaimable)}: run \`vibestack clean --apply${options.idle ? " --idle" : ""}${options.withOrphans ? " --orphans" : ""}\`` : "nothing to remove");
  return lines.join("\n");
}
