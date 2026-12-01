// The box agent. The client runs `node ~/.vibestack/agent/<digest>/box.ts`
// over ssh and talks wire.ts frames on stdin/stdout. Runs on Linux boxes only.
//
// Layout on the box:
//   ~/.vibestack/repos/<repoKey>.git     bare repository; every worktree of the repo shares its objects
//   <same absolute path as the laptop>   the worktree (falls back to ~/vs/<key> without sudo)
//   ~/.vibestack/state/<key>/            private snapshot index, setup digest, lock
//   ~/.vibestack/reservations/<run>.json memory admission
//   ~/.vibestack/runs.jsonl              one RunRecord per run
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { applyDelta, expandInclude, git, snapshot } from "./tree.ts";
import { decodeToBox, encode, lineReader, type FromBox, type Outcome, type RunRecord, type RunRequest, type Sha, type ToBox } from "./wire.ts";

const HOME = os.homedir();
const ROOT = path.join(HOME, ".vibestack");
const MAX_FILE_BYTES = 50 * 1024 * 1024;
const PATH = [path.join(ROOT, "node", "bin"), path.join(HOME, ".local", "bin"), process.env.PATH ?? "/usr/local/bin:/usr/bin:/bin"].join(":");

const send = (frame: FromBox): void => { process.stdout.write(encode(frame)); };
const say = (text: string): void => send({ t: "err", data: Buffer.from(text).toString("base64") });

function repoDir(run: RunRequest) {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/.test(run.repoKey) || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/.test(run.key)) throw new Error("invalid repository key");
  return path.join(ROOT, "repos", `${run.repoKey}.git`);
}

/** The laptop's path when the box can host it, so error output names real local files. */
function worktreeDir(run: RunRequest): string {
  const wanted = path.resolve(run.worktree);
  if (wanted === run.worktree && wanted !== "/") {
    try {
      fs.mkdirSync(path.dirname(wanted), { recursive: true });
      return wanted;
    } catch { /* not writable; fall back */ }
  }
  return path.join(HOME, "vs", run.key);
}

// ------------------------------------------------------------- locking

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const alive = (pid: number) => { try { process.kill(pid, 0); return true; } catch { return false; } };

async function withLock<T>(dir: string, body: () => T | Promise<T>): Promise<T> {
  const lock = path.join(dir, "lock");
  fs.mkdirSync(dir, { recursive: true });
  for (;;) {
    try {
      fs.mkdirSync(lock);
      fs.writeFileSync(path.join(lock, "pid"), String(process.pid));
      break;
    } catch {
      const holder = Number(fs.readFileSync(path.join(lock, "pid"), "utf8").trim() || 0);
      if (holder && !alive(holder)) fs.rmSync(lock, { recursive: true, force: true });
      else await sleep(100);
    }
  }
  try { return await body(); } finally { fs.rmSync(lock, { recursive: true, force: true }); }
}

// ------------------------------------------------------------- repository

async function ensureRepo(run: RunRequest, bare: string) {
  if (fs.existsSync(path.join(bare, "HEAD"))) return;
  fs.mkdirSync(bare, { recursive: true });
  await git(bare, ["init", "-q", "--bare"]);
  await git(bare, ["config", "gc.auto", "0"]);
  await git(bare, ["config", "uploadpack.allowAnySHA1InWant", "true"]);
  if (!run.origin || !/^https:\/\/[A-Za-z0-9.-]+\/[A-Za-z0-9._/-]+$/.test(run.origin)) return;
  send({ t: "phase", phase: "seeding", detail: `fetching history from ${run.origin}` });
  const askpass = path.join(ROOT, "askpass.sh");
  fs.writeFileSync(askpass, "#!/bin/sh\ncase \"$1\" in Username*) echo x-access-token ;; *) echo \"$VS_GIT_TOKEN\" ;; esac\n", { mode: 0o700 });
  try {
    await git(bare, ["fetch", "-q", "--no-tags", run.origin, "+refs/heads/*:refs/remotes/origin/*"], {
      env: { GIT_TERMINAL_PROMPT: "0", ...(run.originToken ? { GIT_ASKPASS: askpass, VS_GIT_TOKEN: run.originToken } : {}) },
    });
  } catch (error) {
    say(`[remote] could not fetch ${run.origin} (${(error as Error).message.split("\n")[0]}); the first sync uploads history instead\n`);
  }
}

const hasCommit = (bare: string, sha: Sha) => spawnSync("git", ["cat-file", "-e", `${sha}^{commit}`], { cwd: bare }).status === 0;
const refValue = (cwd: string, ref: string) => {
  const out = spawnSync("git", ["rev-parse", "--verify", "-q", ref], { cwd, encoding: "utf8" });
  return out.status === 0 ? out.stdout.trim() : null;
};

/** Moves the box worktree to `state`, rewriting only the laptop's news. */
async function materialize(run: RunRequest, bare: string, wt: string, state: Sha) {
  const inRef = `refs/vs/${run.key}/in`;
  if (!fs.existsSync(path.join(wt, ".git"))) {
    send({ t: "phase", phase: "worktree", detail: `checking out ${wt}` });
    await git(bare, ["worktree", "prune"]);
    if (fs.existsSync(wt)) fs.rmSync(wt, { recursive: true, force: true });
    await git(bare, ["worktree", "add", "-q", "--detach", "--force", wt, state]);
  } else {
    const base = refValue(bare, inRef);
    if (base) await applyDelta(wt, base, state, "target-wins");
    // No record of what the box holds: make it exactly the state.
    else await git(wt, ["checkout", "-q", "-f", "--detach", state]);
  }
  await git(bare, ["update-ref", inRef, state]);
  // Show the laptop's HEAD with its edits as changes, as `git status` does there.
  const headFile = path.join(ROOT, "state", run.key, "head");
  if (run.head && hasCommit(bare, run.head) && fs.readFileSync(headFile, { encoding: "utf8", flag: "a+" }).trim() !== run.head) {
    await git(wt, ["update-ref", "--no-deref", "HEAD", run.head]);
    await git(wt, ["reset", "-q", run.head]);
    fs.writeFileSync(headFile, run.head);
  }
}

// ------------------------------------------------------------- setup

function setupDigest(wt: string, commands: readonly string[], inputs: readonly string[]) {
  const hash = createHash("sha256").update(commands.join("\n"));
  for (const file of expandInclude(wt, inputs)) hash.update(file).update(fs.readFileSync(path.join(wt, file)));
  return hash.digest("hex").slice(0, 24);
}

function runShell(command: string, cwd: string, env: NodeJS.ProcessEnv): Promise<number> {
  return new Promise((resolve) => {
    const child = spawn("bash", ["-c", command], { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
    const forward = (chunk: Buffer) => send({ t: "err", data: chunk.toString("base64") });
    child.stdout.on("data", forward);
    child.stderr.on("data", forward);
    child.on("close", (code) => resolve(code ?? 1));
  });
}

const INSTALL = /^(?:pnpm|npm|yarn)$/;
const isInstall = (argv: readonly string[]) => INSTALL.test(argv[0] ?? "") && ["install", "i", "add", "remove", "rm", "update", "up"].includes(argv[1] ?? "");

async function setup(run: RunRequest, wt: string, stateDir: string, env: NodeJS.ProcessEnv): Promise<number> {
  const { setup: commands, setupInputs, provision } = run.needs;
  const digestFile = path.join(stateDir, "setup");
  const digest = setupDigest(wt, commands, setupInputs);
  const installed = fs.existsSync(path.join(wt, "node_modules")) || !fs.existsSync(path.join(wt, "package.json"));
  if (!isInstall(run.argv) && commands.length && (!installed || fs.readFileSync(digestFile, { encoding: "utf8", flag: "a+" }).trim() !== digest)) {
    for (const command of commands) {
      send({ t: "phase", phase: "setup", detail: command });
      const code = await runShell(command, wt, env);
      if (code !== 0) return code;
    }
    fs.writeFileSync(digestFile, digest);
  }
  if (provision.length) {
    const marker = path.join(ROOT, "provisioned", `${run.repoKey}-${createHash("sha256").update(provision.join("\n")).digest("hex").slice(0, 16)}`);
    if (!fs.existsSync(marker)) {
      for (const command of provision) {
        send({ t: "phase", phase: "provision", detail: command });
        const code = await runShell(command, wt, env);
        if (code !== 0) return code;
      }
      fs.mkdirSync(path.dirname(marker), { recursive: true });
      fs.writeFileSync(marker, new Date().toISOString());
    }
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
  const limit = readNumber("/sys/fs/cgroup/memory.max");
  return Math.min(os.totalmem(), limit ?? Infinity);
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

/** Waits until the sum of live reservations plus this one fits; a run alone always starts. */
async function admit(runId: string, reservation: Reservation): Promise<number> {
  const started = Date.now();
  const total = capacity() * 0.9;
  let told = 0;
  for (;;) {
    const admitted = await withLock(ROOT, () => {
      const live = liveReservations();
      const reserved = live.reduce((sum, r) => sum + r.bytes, 0);
      if (live.length === 0 || reserved + reservation.bytes <= total) {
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

const gb = (bytes: number) => (bytes / 1024 ** 3).toFixed(1);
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
        const link = fs.readlinkSync(`/proc/${pid}/fd/${fd}`);
        const inode = link.match(/^socket:\[(\d+)\]$/)?.[1];
        if (inode && inodes.has(inode)) ports.add(inodes.get(inode)!);
      } catch { /* closed */ }
    }
  }
  return ports;
}

const canScope = () =>
  spawnSync("systemd-run", ["--user", "--scope", "--quiet", "--collect", "-p", "MemoryMax=64M", "--", "true"], { stdio: "ignore", timeout: 10_000 }).status === 0;

// ------------------------------------------------------------- serve

async function serve() {
  const frames: ToBox[] = [];
  const waiters: ((frame: ToBox | null) => void)[] = [];
  let ended = false;
  const deliver = (frame: ToBox | null) => {
    const waiter = waiters.shift();
    if (waiter) waiter(frame);
    else if (frame) frames.push(frame);
  };
  const onFrame: ((frame: ToBox) => boolean)[] = [];
  const onEnd: (() => void)[] = [];
  process.stdin.on("data", lineReader((line) => {
    const frame = decodeToBox(line);
    if (onFrame.some((handler) => handler(frame))) return;
    deliver(frame);
  }));
  process.stdin.on("end", () => {
    ended = true;
    for (const handler of onEnd) handler();
    while (waiters.length) waiters.shift()!(null);
  });
  const next = () => (frames.length ? Promise.resolve(frames.shift()!) : ended ? Promise.resolve(null) : new Promise<ToBox | null>((resolve) => waiters.push(resolve)));

  const first = await next();
  if (!first || first.t !== "start") throw new Error("expected a start frame");
  const run = first.run;
  const runId = `${Date.now().toString(36)}-${randomBytes(3).toString("hex")}`;
  const bare = repoDir(run);
  const stateDir = path.join(ROOT, "state", run.key);
  fs.mkdirSync(stateDir, { recursive: true });
  const began = Date.now();

  await ensureRepo(run, bare);
  if (!hasCommit(bare, run.state)) {
    send({ t: "need", state: run.state, repo: `~/.vibestack/repos/${run.repoKey}.git` });
    const pushed = await next();
    if (!pushed || pushed.t !== "pushed" || !hasCommit(bare, run.state)) throw new Error("the client did not push the worktree state");
  }
  const wt = worktreeDir(run);
  let current = run.state;
  await withLock(stateDir, () => materialize(run, bare, wt, current));
  send({ t: "synced", state: current });

  const env: NodeJS.ProcessEnv = { ...process.env, ...run.env, PATH, VIBESTACK_REMOTE_SIDE: "1", VIBESTACK_REMOTE_RUN: runId };
  const setupCode = await setup(run, wt, stateDir, env);
  const setupMs = Date.now() - began;
  const limit = Math.min(run.needs.memoryBytes, capacity());
  const record = (outcome: Outcome, exitCode: number, extra: Partial<RunRecord> = {}): RunRecord => ({
    runId, box: os.hostname(), worktree: run.worktree, script: run.script, argv: run.argv, outcome, exitCode,
    waitedMs: 0, setupMs, durationMs: 0, limitBytes: limit, peakBytes: 0, boxMemoryBytes: capacity(), endedAt: new Date().toISOString(), ...extra,
  });
  if (setupCode !== 0) {
    say(`[remote] setup failed with exit ${setupCode}\n`);
    send({ t: "exit", record: record("failed", setupCode) });
    return;
  }

  const waitedMs = await admit(runId, { pid: process.pid, bytes: limit, worktree: run.worktree, argv: run.argv, started: Date.now() });
  const scoped = canScope();
  const argv = scoped
    ? ["systemd-run", "--user", "--scope", "--quiet", "--collect", `--unit=vs-${runId}`, "-p", `MemoryMax=${limit}`, "-p", "MemorySwapMax=0", "--", ...run.argv]
    : [...run.argv];
  const cwd = path.join(wt, run.cwd);
  const startedRun = Date.now();
  const child = spawn(argv[0]!, argv.slice(1), { cwd, env, detached: true, stdio: ["ignore", "pipe", "pipe"] });
  const pgid = child.pid!;
  const reservationFile = path.join(reservations(), `${runId}.json`);
  fs.writeFileSync(reservationFile, JSON.stringify({ pid: process.pid, group: pgid, bytes: limit, worktree: run.worktree, argv: run.argv, started: startedRun } satisfies Reservation));
  child.stdout.on("data", (chunk: Buffer) => send({ t: "out", data: chunk.toString("base64") }));
  child.stderr.on("data", (chunk: Buffer) => send({ t: "err", data: chunk.toString("base64") }));
  const killGroup = (signal: NodeJS.Signals) => { try { process.kill(-pgid, signal); } catch { /* gone */ } };

  let cancelled = false;
  const cancel = () => {
    if (cancelled) return;
    cancelled = true;
    killGroup("SIGTERM");
    setTimeout(() => killGroup("SIGKILL"), 5000).unref();
  };
  onEnd.push(cancel);
  // The client is gone when its end of the session breaks; never leave the run behind.
  process.stdout.on("error", cancel);
  let syncing = Promise.resolve();
  onFrame.push((frame) => {
    if (frame.t === "signal") { killGroup(frame.name); return true; }
    if (frame.t === "pushed") {
      syncing = syncing.then(async () => {
        if (!hasCommit(bare, frame.state)) return;
        await withLock(stateDir, () => materialize(run, bare, wt, frame.state));
        current = frame.state;
        send({ t: "synced", state: current });
      }).catch((error: unknown) => say(`[remote] live sync failed: ${(error as Error).message}\n`));
      return true;
    }
    return false;
  });
  const timeout = setTimeout(() => { say(`[remote] timed out after ${run.needs.timeoutMs / 60_000} minutes\n`); cancel(); }, run.needs.timeoutMs);

  let peak = 0;
  let open = new Set<number>();
  const monitor = setInterval(() => {
    const table = processes();
    const group = [...table].filter(([, p]) => p.pgrp === pgid);
    peak = Math.max(peak, group.reduce((sum, [, p]) => sum + p.rss, 0));
    if (run.needs.watch || Date.now() - startedRun > 3000) {
      const ports = listeningPorts(group.map(([pid]) => pid));
      for (const port of ports) if (!open.has(port)) send({ t: "port", port, open: true });
      for (const port of open) if (!ports.has(port)) send({ t: "port", port, open: false });
      open = ports;
    }
  }, 1000);

  const [code, signal] = await new Promise<[number | null, NodeJS.Signals | null]>((resolve) => child.on("close", (c, s) => resolve([c, s])));
  clearInterval(monitor);
  clearTimeout(timeout);
  fs.rmSync(path.join(reservations(), `${runId}.json`), { force: true });
  await syncing;
  const exitCode = code ?? 128 + (signal ? os.constants.signals[signal] : 0);
  const outcome: Outcome = cancelled ? "cancelled" : exitCode === 137 && peak >= limit * 0.85 ? "oom" : "exited";

  // Outputs: what the box worktree now holds beyond the last synced state.
  await withLock(stateDir, async () => {
    const result = await snapshot({ worktree: wt, indexFile: path.join(stateDir, "index") }, { include: run.needs.include, maxFileBytes: MAX_FILE_BYTES });
    const currentTree = execFileSync("git", ["rev-parse", `${current}^{tree}`], { cwd: bare, encoding: "utf8" }).trim();
    if (result.tree !== currentTree) {
      const outRef = `refs/vs/${run.key}/out`;
      await git(bare, ["update-ref", outRef, result.commit]);
      // The box now assumes the laptop takes these outputs; a later revert there is real news.
      await git(bare, ["update-ref", `refs/vs/${run.key}/in`, result.commit]);
      send({ t: "result", base: current, result: result.commit, ref: outRef });
    }
  });

  const final = record(outcome, outcome === "cancelled" ? 130 : exitCode, { waitedMs, durationMs: Date.now() - startedRun, peakBytes: peak });
  fs.appendFileSync(path.join(ROOT, "runs.jsonl"), JSON.stringify({ ...final, scoped }) + "\n");
  send({ t: "exit", record: final });
}

/** `box.ts status`: one JSON object about the box, for `vibestack remote status`. */
function status() {
  const live = liveReservations();
  const table = processes();
  const runs = live.map((r) => ({
    worktree: r.worktree, argv: r.argv, reservedBytes: r.bytes, startedAt: r.started,
    rssBytes: [...table.values()].filter((p) => p.pgrp === (r.group ?? -1)).reduce((sum, p) => sum + p.rss, 0),
  }));
  const meminfo = fs.readFileSync("/proc/meminfo", "utf8");
  const available = Number(meminfo.match(/MemAvailable:\s+(\d+)/)?.[1] ?? 0) * 1024;
  let diskFree = 0;
  try { const s = fs.statfsSync(HOME); diskFree = s.bavail * s.bsize; } catch { /* unknown */ }
  process.stdout.write(JSON.stringify({
    hostname: os.hostname(), arch: os.arch(), cpus: os.cpus().length, load: os.loadavg(),
    capacityBytes: capacity(), availableBytes: available, diskFreeBytes: diskFree, runs,
  }) + "\n");
}

if (process.argv[2] === "status") status();
else {
  serve().then(() => process.exit(0), (error: unknown) => {
    send({ t: "fatal", message: (error as Error).message });
    process.exit(1);
  });
}
