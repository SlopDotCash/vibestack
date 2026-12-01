// The box agent. The client runs `node ~/.vibestack/agent/<digest>/box.ts`
// over ssh and talks wire.ts frames on stdin/stdout. Runs on Linux boxes only.
//
// Layout on the box:
//   ~/.vibestack/repos/<repoKey>.git     bare repository; every worktree of the repo shares its objects
//   <same absolute path as the laptop>   the worktree (falls back to ~/vs/<key>)
//   ~/.vibestack/state/<key>/            private snapshot index, setup digest, owned path, lock
//   ~/.vibestack/reservations/<run>.json memory admission
//   ~/.vibestack/runs.jsonl              one RunRecord per run
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { withLock as lockAt } from "./lock.ts";
import { applyDelta, expandInclude, git, snapshot } from "./tree.ts";
import { decodeToBox, encode, lineReader, type FromBox, type Outcome, type RunRecord, type RunRequest, type Sha } from "./wire.ts";

const HOME = os.homedir();
const ROOT = path.join(HOME, ".vibestack");
const MAX_FILE_BYTES = 50 * 1024 * 1024;
const MEMORY_WAIT_MS = Number(process.env.VS_MEMORY_WAIT_MS ?? 10 * 60_000);
const WATCH_RESERVATION = 2 * 1024 ** 3;
const PATH = [path.join(ROOT, "node", "bin"), path.join(HOME, ".local", "bin"), process.env.PATH ?? "/usr/local/bin:/usr/bin:/bin"].join(":");
const NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/;

const send = (frame: FromBox): void => { process.stdout.write(encode(frame)); };
const say = (text: string): void => send({ t: "err", data: Buffer.from(text).toString("base64") });
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const alive = (pid: number) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const killGroup = (pgid: number, signal: NodeJS.Signals) => { try { process.kill(-pgid, signal); } catch { /* gone */ } };

// ------------------------------------------------------------- session

/**
 * Everything the client can say, handled from the first byte: a signal or a
 * disconnect that arrives during seeding, setup or admission is never lost,
 * and the run never starts after its client is gone.
 */
class Session {
  ended = false;
  cancelled = false;
  pendingSignals: NodeJS.Signals[] = [];
  stdin: Buffer[] = [];
  stdinEnded = false;
  child: ChildProcess | null = null;
  readonly children = new Set<number>();
  onPushed: (state: Sha, ref: string) => void = () => undefined;
  private startWaiter: ((run: RunRequest | null) => void) | null = null;
  private start: RunRequest | null = null;
  private markCancelled: () => void = () => undefined;
  /** Resolves when the run is cancelled, for racing against waits. */
  readonly whenCancelled = new Promise<void>((resolve) => { this.markCancelled = resolve; });

  constructor() {
    process.stdin.on("data", lineReader((line) => {
      const frame = decodeToBox(line);
      switch (frame.t) {
        case "start": this.start = frame.run; this.startWaiter?.(frame.run); break;
        case "pushed": this.onPushed(frame.state, frame.ref); break;
        case "signal": this.signal(frame.name); break;
        case "stdin": this.write(Buffer.from(frame.data, "base64")); break;
        case "stdin-end": this.endStdin(); break;
      }
    }));
    process.stdin.on("end", () => { this.ended = true; this.startWaiter?.(null); this.cancel(); });
    process.stdout.on("error", () => { this.ended = true; this.cancel(); });
  }

  firstRun(): Promise<RunRequest | null> {
    if (this.start || this.ended) return Promise.resolve(this.start);
    return new Promise((resolve) => { this.startWaiter = resolve; });
  }

  /** Stops whatever runs for this session; later steps see `cancelled` and do not start. */
  cancel() {
    if (this.cancelled) return;
    this.cancelled = true;
    this.markCancelled();
    for (const pgid of this.children) killGroup(pgid, "SIGTERM");
    setTimeout(() => { for (const pgid of this.children) killGroup(pgid, "SIGKILL"); }, 5000).unref();
  }

  signal(name: NodeJS.Signals) {
    if (this.children.size === 0) { this.pendingSignals.push(name); this.cancel(); return; }
    for (const pgid of this.children) killGroup(pgid, name);
  }

  private write(data: Buffer) {
    if (this.child?.stdin && !this.child.stdin.destroyed) this.child.stdin.write(data);
    else this.stdin.push(data);
  }

  private endStdin() {
    this.stdinEnded = true;
    if (this.child?.stdin && !this.child.stdin.destroyed) this.child.stdin.end();
  }

  /** Spawns in its own process group, tracked so cancel reaches it. */
  spawnTracked(command: string, args: readonly string[], options: { cwd: string; env: NodeJS.ProcessEnv; stdin: boolean }): ChildProcess {
    const child = spawn(command, args, { cwd: options.cwd, env: options.env, detached: true, stdio: [options.stdin ? "pipe" : "ignore", "pipe", "pipe"] });
    const pgid = child.pid;
    if (pgid) {
      this.children.add(pgid);
      child.on("exit", () => this.children.delete(pgid));
    }
    if (options.stdin) {
      child.stdin!.on("error", () => undefined);
      this.child = child;
      for (const chunk of this.stdin.splice(0)) child.stdin!.write(chunk);
      if (this.stdinEnded) child.stdin!.end();
    }
    return child;
  }
}

// ------------------------------------------------------------- locking

/** Locks `<dir>/lock` for one machine's processes. */
const withLock = <T>(dir: string, body: () => T | Promise<T>) => lockAt(path.join(dir, "lock"), body);

// ------------------------------------------------------------- repository

const hasCommit = (bare: string, sha: Sha) => spawnSync("git", ["cat-file", "-e", `${sha}^{commit}`], { cwd: bare }).status === 0;
const refValue = (cwd: string, ref: string) => {
  const out = spawnSync("git", ["rev-parse", "--verify", "-q", ref], { cwd, encoding: "utf8" });
  return out.status === 0 ? out.stdout.trim() : null;
};

async function ensureRepo(run: RunRequest, bare: string) {
  if (fs.existsSync(path.join(bare, "HEAD"))) return;
  fs.mkdirSync(bare, { recursive: true });
  await git(bare, ["init", "-q", "--bare"]);
  await git(bare, ["config", "gc.auto", "0"]);
  await git(bare, ["config", "uploadpack.allowAnySHA1InWant", "true"]);
  if (!run.origin || !/^https:\/\/[A-Za-z0-9.-]+\/[A-Za-z0-9._/-]+$/.test(run.origin)) return;
  send({ t: "phase", phase: "seeding", detail: `fetching history from ${run.origin}` });
  try {
    await git(bare, ["fetch", "-q", "--no-tags", run.origin, "+refs/heads/*:refs/remotes/origin/*"], {
      env: { GIT_TERMINAL_PROMPT: "0", ...askpassEnv(run) },
    });
  } catch (error) {
    say(`[remote] could not fetch ${run.origin} (${(error as Error).message.split("\n")[0]}); the first sync uploads history instead\n`);
  }
}

/**
 * The laptop's path when the box can host it, so error output names real
 * local files. A directory the agent did not create is never taken over.
 */
function worktreeDir(run: RunRequest, stateDir: string): string {
  const fallback = path.join(HOME, "vs", run.key);
  const wanted = path.resolve(run.worktree);
  const ownedFile = path.join(stateDir, "owned");
  const owned = fs.existsSync(ownedFile) ? fs.readFileSync(ownedFile, "utf8") : null;
  if (owned) return owned;
  let chosen = fallback;
  if (wanted === run.worktree && wanted !== "/" && wanted !== HOME) {
    try {
      fs.mkdirSync(path.dirname(wanted), { recursive: true });
      if (!fs.existsSync(wanted) || fs.readdirSync(wanted).length === 0) chosen = wanted;
    } catch { /* not writable: fall back */ }
  }
  fs.writeFileSync(ownedFile, chosen);
  return chosen;
}

/** Moves the box worktree to `state`, rewriting only the laptop's news. */
async function materialize(run: RunRequest, bare: string, wt: string, state: Sha) {
  const inRef = `refs/vs/${run.key}/in`;
  if (!fs.existsSync(path.join(wt, ".git"))) {
    send({ t: "phase", phase: "worktree", detail: `checking out ${wt}` });
    await git(bare, ["worktree", "prune"]);
    fs.rmSync(wt, { recursive: true, force: true });
    await git(bare, ["worktree", "add", "-q", "--detach", "--force", wt, state]);
  } else {
    const base = refValue(bare, inRef);
    if (base) await applyDelta(wt, base, state, "target-wins");
    else await git(wt, ["checkout", "-q", "-f", "--detach", state]);
  }
  await git(bare, ["update-ref", inRef, state]);
  // Show the laptop's HEAD with its edits as changes, as `git status` does there.
  const headFile = path.join(ROOT, "state", run.key, "head");
  if (run.head && hasCommit(bare, run.head) && fs.readFileSync(headFile, { encoding: "utf8", flag: "a+" }).trim() !== run.head) {
    await git(wt, ["update-ref", "--no-deref", "HEAD", run.head]);
    await git(wt, ["reset", "-q", run.head]);
    if (fs.existsSync(path.join(wt, ".gitmodules"))) {
      send({ t: "phase", phase: "worktree", detail: "updating submodules" });
      await git(wt, ["submodule", "update", "--init", "--recursive", "--depth", "1"], { env: { GIT_TERMINAL_PROMPT: "0", ...askpassEnv(run) } })
        .catch((error: unknown) => say(`[remote] submodules: ${(error as Error).message.split("\n")[0]}\n`));
    }
    fs.writeFileSync(headFile, run.head);
  }
}

/** Lets git fetch with the run's GitHub token (first runs only); the token stays in this process's environment. */
function askpassEnv(run: RunRequest): Record<string, string> {
  if (!run.originToken) return {};
  const askpass = path.join(ROOT, "askpass.sh");
  fs.writeFileSync(askpass, "#!/bin/sh\ncase \"$1\" in Username*) echo x-access-token ;; *) echo \"$VS_GIT_TOKEN\" ;; esac\n", { mode: 0o700 });
  return { GIT_ASKPASS: askpass, VS_GIT_TOKEN: run.originToken };
}

// ------------------------------------------------------------- setup

function setupDigest(wt: string, commands: readonly string[], inputs: readonly string[]) {
  const hash = createHash("sha256").update(commands.join("\n"));
  for (const file of expandInclude(wt, inputs)) hash.update(file).update(fs.readFileSync(path.join(wt, file)));
  return hash.digest("hex").slice(0, 24);
}

function runShell(session: Session, command: string, cwd: string, env: NodeJS.ProcessEnv): Promise<number> {
  return new Promise((resolve) => {
    if (session.cancelled) { resolve(130); return; }
    const child = session.spawnTracked("bash", ["-c", command], { cwd, env, stdin: false });
    const forward = (chunk: Buffer) => send({ t: "err", data: chunk.toString("base64") });
    child.stdout!.on("data", forward);
    child.stderr!.on("data", forward);
    child.on("close", (code) => resolve(code ?? 1));
  });
}

const isInstall = (argv: readonly string[]) => /^(?:pnpm|npm|yarn)$/.test(argv[0] ?? "") && ["install", "i", "add", "remove", "rm", "update", "up"].includes(argv[1] ?? "");

/** Installs when the setup inputs changed. Under the worktree lock, so two first runs install once. */
async function setup(session: Session, run: RunRequest, wt: string, stateDir: string, env: NodeJS.ProcessEnv): Promise<number> {
  const { setup: commands, setupInputs, provision } = run.needs;
  if (!isInstall(run.argv) && commands.length) {
    const code = await withLock(stateDir, async () => {
      const digestFile = path.join(stateDir, "setup");
      const digest = setupDigest(wt, commands, setupInputs);
      const installed = fs.existsSync(path.join(wt, "node_modules")) || !fs.existsSync(path.join(wt, "package.json"));
      if (installed && fs.readFileSync(digestFile, { encoding: "utf8", flag: "a+" }).trim() === digest) return 0;
      for (const command of commands) {
        send({ t: "phase", phase: "setup", detail: command });
        const status = await runShell(session, command, wt, env);
        if (status !== 0) return status;
      }
      fs.writeFileSync(digestFile, digest);
      return 0;
    });
    if (code !== 0) return code;
  }
  if (provision.length) {
    const marker = path.join(ROOT, "provisioned", `${run.repoKey}-${createHash("sha256").update(provision.join("\n")).digest("hex").slice(0, 16)}`);
    return withLock(path.join(ROOT, "provisioned"), async () => {
      if (fs.existsSync(marker)) return 0;
      for (const command of provision) {
        send({ t: "phase", phase: "provision", detail: command });
        const status = await runShell(session, command, wt, env);
        if (status !== 0) return status;
      }
      fs.writeFileSync(marker, new Date().toISOString());
      return 0;
    });
  }
  return 0;
}

// ------------------------------------------------------------- memory

function readNumber(file: string): number | null {
  try {
    const value = fs.readFileSync(file, "utf8").trim();
    return value === "max" ? null : Number(value);
  } catch { return null; }
}

/** Total memory this box may use: RAM, or the box's own cgroup limit when lower. */
export function capacity(): number {
  return Math.min(os.totalmem(), readNumber("/sys/fs/cgroup/memory.max") ?? Infinity);
}

interface Reservation { pid: number; group?: number; bytes: number; worktree: string; argv: readonly string[]; started: number }
const reservations = () => path.join(ROOT, "reservations");

function liveReservations(): Reservation[] {
  fs.mkdirSync(reservations(), { recursive: true });
  return fs.readdirSync(reservations()).flatMap((name) => {
    const file = path.join(reservations(), name);
    try {
      const reservation = JSON.parse(fs.readFileSync(file, "utf8")) as Reservation;
      if (alive(reservation.pid)) return [reservation];
      fs.rmSync(file, { force: true });
    } catch { /* being written */ }
    return [];
  });
}

const gb = (bytes: number) => (bytes / 1024 ** 3).toFixed(1);

/**
 * Waits until the live reservations plus this one fit. A run alone always
 * starts, and after MEMORY_WAIT_MS a run starts anyway: its own cgroup limit
 * still protects the others.
 */
async function admit(session: Session, runId: string, reservation: Reservation): Promise<number> {
  const started = Date.now();
  const total = capacity() * 0.9;
  let told = 0;
  for (;;) {
    if (session.cancelled) return Date.now() - started;
    const admitted = await withLock(ROOT, () => {
      const live = liveReservations();
      const reserved = live.reduce((sum, r) => sum + r.bytes, 0);
      const overdue = Date.now() - started > MEMORY_WAIT_MS;
      if (live.length === 0 || reserved + reservation.bytes <= total || overdue) {
        if (overdue && live.length) say(`[remote] starting without room after ${Math.round(MEMORY_WAIT_MS / 60_000)} min: ${gb(reserved)} of ${gb(total)} GB reserved\n`);
        fs.writeFileSync(path.join(reservations(), `${runId}.json`), JSON.stringify(reservation));
        return true;
      }
      if (Date.now() - told > 15_000) {
        told = Date.now();
        send({ t: "phase", phase: "waiting", detail: `need ${gb(reservation.bytes)} GB; ${gb(reserved)} of ${gb(total)} GB reserved by ${live.length} run(s)` });
      }
      return false;
    });
    if (admitted) return Date.now() - started;
    await sleep(1000);
  }
}

const PAGE = 4096;

/** pid -> [process group, rss bytes] for every process. */
function processes(): Map<number, { pgrp: number; rss: number }> {
  const out = new Map<number, { pgrp: number; rss: number }>();
  for (const name of fs.readdirSync("/proc")) {
    if (!/^\d+$/.test(name)) continue;
    try {
      const stat = fs.readFileSync(`/proc/${name}/stat`, "utf8");
      const fields = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
      out.set(Number(name), { pgrp: Number(fields[2]), rss: Number(fields[21]) * PAGE });
    } catch { /* exited */ }
  }
  return out;
}

/** TCP ports in LISTEN state owned by processes of the group. */
function listeningPorts(pids: readonly number[]): Set<number> {
  const inodes = new Map<string, number>();
  for (const file of ["/proc/net/tcp", "/proc/net/tcp6"]) {
    let table: string;
    try { table = fs.readFileSync(file, "utf8"); } catch { continue; }
    for (const line of table.split("\n").slice(1)) {
      const cols = line.trim().split(/\s+/);
      if (cols[3] !== "0A") continue;
      inodes.set(cols[9]!, parseInt(cols[1]!.split(":")[1]!, 16));
    }
  }
  const ports = new Set<number>();
  for (const pid of pids) {
    let fds: string[];
    try { fds = fs.readdirSync(`/proc/${pid}/fd`); } catch { continue; }
    for (const fd of fds) {
      try {
        const inode = fs.readlinkSync(`/proc/${pid}/fd/${fd}`).match(/^socket:\[(\d+)\]$/)?.[1];
        if (inode && inodes.has(inode)) ports.add(inodes.get(inode)!);
      } catch { /* closed */ }
    }
  }
  return ports;
}

/** $1: accounting file prefix; the rest: the command. Exits with the command's code. */
const SCOPE_WRAPPER = 'record="$1"; shift; "$@"; code=$?; cg="/sys/fs/cgroup$(cut -d: -f3 /proc/self/cgroup | head -n1)"; '
  + 'cat "$cg/memory.peak" > "$record.peak" 2>/dev/null; cat "$cg/memory.events" > "$record.events" 2>/dev/null; exit $code';

function readAccounting(prefix: string): { peak: number; oomKills: number } {
  const read = (suffix: string) => { try { return fs.readFileSync(prefix + suffix, "utf8"); } catch { return ""; } };
  const peak = Number(read(".peak").trim()) || 0;
  const oomKills = Number(read(".events").match(/^oom_kill (\d+)/m)?.[1] ?? 0);
  fs.rmSync(prefix + ".peak", { force: true });
  fs.rmSync(prefix + ".events", { force: true });
  return { peak, oomKills };
}

const canScope = () =>
  spawnSync("systemd-run", ["--user", "--scope", "--quiet", "--collect", "-p", "MemoryMax=64M", "--", "true"], { stdio: "ignore", timeout: 10_000 }).status === 0;

/** Keeps the newest `keep` refs under a prefix. */
async function pruneRefs(bare: string, prefix: string, keep: number) {
  const refs = (await git(bare, ["for-each-ref", "--sort=-creatordate", "--format=%(refname)", prefix])).toString().split("\n").filter(Boolean);
  for (const ref of refs.slice(keep)) await git(bare, ["update-ref", "-d", ref]);
}

// ------------------------------------------------------------- serve

async function serve(session: Session) {
  const run = await session.firstRun();
  if (!run) return;
  if (!NAME.test(run.repoKey) || !NAME.test(run.key)) throw new Error("invalid repository key");
  const runId = `${Date.now().toString(36)}-${randomBytes(3).toString("hex")}`;
  const bare = path.join(ROOT, "repos", `${run.repoKey}.git`);
  const stateDir = path.join(ROOT, "state", run.key);
  fs.mkdirSync(stateDir, { recursive: true });
  const began = Date.now();
  const limit = Math.min(run.needs.memoryBytes, capacity());
  const record = (outcome: Outcome, exitCode: number, extra: Partial<RunRecord> = {}): RunRecord => ({
    runId, box: os.hostname(), worktree: run.worktree, script: run.script, argv: run.argv, outcome, exitCode,
    waitedMs: 0, setupMs: Date.now() - began, durationMs: 0, limitBytes: limit, peakBytes: 0, boxMemoryBytes: capacity(),
    endedAt: new Date().toISOString(), ...extra,
  });
  const stop = () => send({ t: "exit", record: record("cancelled", 130) });

  // Pushed states: the one this run waits for, and later live edits.
  let awaited: { state: Sha; resolve: () => void } | null = null;
  let live: { state: Sha; ref: string } | null = null;
  let applyLive: () => void = () => undefined;
  session.onPushed = (state, ref) => {
    if (awaited?.state === state) { awaited.resolve(); void git(bare, ["update-ref", "-d", ref]).catch(() => undefined); return; }
    live = { state, ref };
    applyLive();
  };

  await ensureRepo(run, bare);
  if (session.cancelled) return stop();
  if (!hasCommit(bare, run.state)) {
    const arrived = new Promise<void>((resolve) => { awaited = { state: run.state, resolve }; });
    send({ t: "need", state: run.state, repo: `~/.vibestack/repos/${run.repoKey}.git` });
    await Promise.race([arrived, session.whenCancelled]);
    if (session.cancelled) return stop();
    if (!hasCommit(bare, run.state)) throw new Error("the client did not push the worktree state");
  }
  const wt = worktreeDir(run, stateDir);
  let current = run.state;
  await withLock(stateDir, () => materialize(run, bare, wt, current));
  send({ t: "synced", state: current });

  const env: NodeJS.ProcessEnv = { ...process.env, ...run.env, PATH, VIBESTACK_REMOTE_SIDE: "1", VIBESTACK_REMOTE_RUN: runId };
  const setupCode = await setup(session, run, wt, stateDir, env);
  if (session.cancelled) return stop();
  if (setupCode !== 0) {
    say(`[remote] setup failed with exit ${setupCode}\n`);
    send({ t: "exit", record: record("failed", setupCode) });
    return;
  }
  const setupMs = Date.now() - began;

  const reserve = run.needs.watch ? Math.min(limit, WATCH_RESERVATION) : limit;
  const waitedMs = await admit(session, runId, { pid: process.pid, bytes: reserve, worktree: run.worktree, argv: run.argv, started: Date.now() });
  const reservationFile = path.join(reservations(), `${runId}.json`);
  if (session.cancelled) { fs.rmSync(reservationFile, { force: true }); return stop(); }

  const scoped = canScope();
  // In a scope, a small wrapper outlives the command so it can read the scope's
  // exact peak and OOM count before the scope disappears. OOMPolicy=continue
  // keeps systemd from SIGTERMing the wrapper when the kernel kills a process.
  const accounting = path.join(stateDir, `run-${runId}`);
  const argv = scoped
    ? ["systemd-run", "--user", "--scope", "--quiet", "--collect", `--unit=vs-${runId}`, "-p", `MemoryMax=${limit}`, "-p", "MemorySwapMax=0", "-p", "OOMPolicy=continue", "--",
      "/bin/sh", "-c", SCOPE_WRAPPER, "vs-run", accounting, ...run.argv]
    : [...run.argv];
  const startedRun = Date.now();
  const child = session.spawnTracked(argv[0]!, argv.slice(1), { cwd: path.join(wt, run.cwd), env, stdin: true });
  const pgid = child.pid!;
  fs.writeFileSync(reservationFile, JSON.stringify({ pid: process.pid, group: pgid, bytes: reserve, worktree: run.worktree, argv: run.argv, started: startedRun } satisfies Reservation));
  for (const name of session.pendingSignals.splice(0)) killGroup(pgid, name);
  child.stdout!.on("data", (chunk: Buffer) => send({ t: "out", data: chunk.toString("base64") }));
  child.stderr!.on("data", (chunk: Buffer) => send({ t: "err", data: chunk.toString("base64") }));

  let syncing = Promise.resolve();
  applyLive = () => {
    syncing = syncing.then(async () => {
      const next = live;
      if (!next || next.state === current || !hasCommit(bare, next.state)) return;
      await withLock(stateDir, () => materialize(run, bare, wt, next.state));
      current = next.state;
      await git(bare, ["update-ref", "-d", next.ref]).catch(() => undefined);
      send({ t: "synced", state: current });
    }).catch((error: unknown) => say(`[remote] live sync failed: ${(error as Error).message}\n`));
  };
  applyLive();

  // Dev servers run as long as they are wanted; everything else has a backstop.
  const timeout = run.needs.watch ? null : setTimeout(() => { say(`[remote] timed out after ${run.needs.timeoutMs / 60_000} minutes\n`); session.cancel(); }, run.needs.timeoutMs);
  let peak = 0;
  let open = new Set<number>();
  const monitor = setInterval(() => {
    const group = [...processes()].filter(([, p]) => p.pgrp === pgid);
    peak = Math.max(peak, group.reduce((sum, [, p]) => sum + p.rss, 0));
    if (run.needs.watch || Date.now() - startedRun > 3000) {
      const ports = listeningPorts(group.map(([pid]) => pid));
      for (const port of ports) if (!open.has(port)) send({ t: "port", port, open: true });
      for (const port of open) if (!ports.has(port)) send({ t: "port", port, open: false });
      open = ports;
    }
  }, 1000);

  // The command is done when it exits; a background child it left holding
  // stdout gets two seconds, then the rest of the group is stopped.
  const [code, signal] = await new Promise<[number | null, NodeJS.Signals | null]>((resolve) => {
    child.on("exit", (c, s) => {
      const settle = setTimeout(() => { killGroup(pgid, "SIGTERM"); resolve([c, s]); }, 2000);
      child.on("close", () => { clearTimeout(settle); resolve([c, s]); });
    });
  });
  clearInterval(monitor);
  if (timeout) clearTimeout(timeout);
  fs.rmSync(reservationFile, { force: true });
  await syncing;
  const exitCode = code ?? 128 + (signal ? os.constants.signals[signal] : 0);
  const measured = readAccounting(accounting);
  if (measured.peak) peak = measured.peak;
  const outcome: Outcome = session.cancelled ? "cancelled" : measured.oomKills > 0 || (!scoped && exitCode === 137 && peak >= limit * 0.85) ? "oom" : "exited";

  // Outputs: what the box worktree now holds beyond the last synced state.
  await withLock(stateDir, async () => {
    const result = await snapshot({ worktree: wt, indexFile: path.join(stateDir, "index") }, { include: run.needs.include, maxFileBytes: MAX_FILE_BYTES });
    const currentTree = (await git(bare, ["rev-parse", `${current}^{tree}`])).toString().trim();
    if (result.tree === currentTree) return;
    const outRef = `refs/vs/${run.key}/out/${runId}`;
    await git(bare, ["update-ref", outRef, result.commit]);
    await pruneRefs(bare, `refs/vs/${run.key}/out/`, 20);
    // The box now assumes the laptop takes these outputs; a later revert there is real news.
    await git(bare, ["update-ref", `refs/vs/${run.key}/in`, result.commit]);
    send({ t: "result", base: current, result: result.commit, ref: outRef });
  });

  const final = record(outcome, outcome === "cancelled" ? 130 : exitCode, { waitedMs, setupMs, durationMs: Date.now() - startedRun, peakBytes: peak });
  fs.appendFileSync(path.join(ROOT, "runs.jsonl"), JSON.stringify({ ...final, scoped }) + "\n");
  send({ t: "exit", record: final });
}

/** `box.ts status`: one JSON object about the box, for `vibestack remote status`. */
function status() {
  const table = processes();
  const runs = liveReservations().map((r) => ({
    worktree: r.worktree, argv: r.argv, reservedBytes: r.bytes, startedAt: r.started,
    rssBytes: [...table.values()].filter((p) => p.pgrp === (r.group ?? -1)).reduce((sum, p) => sum + p.rss, 0),
  }));
  const available = Number(fs.readFileSync("/proc/meminfo", "utf8").match(/MemAvailable:\s+(\d+)/)?.[1] ?? 0) * 1024;
  let diskFree = 0;
  try { const s = fs.statfsSync(HOME); diskFree = s.bavail * s.bsize; } catch { /* unknown */ }
  process.stdout.write(JSON.stringify({
    hostname: os.hostname(), arch: os.arch(), cpus: os.cpus().length, load: os.loadavg(),
    capacityBytes: capacity(), availableBytes: available, diskFreeBytes: diskFree, runs,
  }) + "\n");
}

if (process.argv[2] === "status") status();
else {
  const session = new Session();
  serve(session).then(() => process.exit(0), (error: unknown) => {
    session.cancel();
    send({ t: "fatal", message: (error as Error).message });
    process.exit(1);
  });
}
