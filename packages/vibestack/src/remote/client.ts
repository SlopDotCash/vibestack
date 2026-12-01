// The laptop side of one remote run. Resolves to the command's exit code, or
// EXIT_UNAVAILABLE after `[remote]` lines saying why no box could run it.
import { execFile, spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { agentDigest, agentFiles, AGENT_ENTRY } from "./agent.ts";
import {
  cacheDir, digest, EXIT_UNAVAILABLE, ensureDir, loadMachine, normalizeOrigin, readMarker, readProject, readState, writeState,
  type MachineConfig, type Worktree,
} from "./machine.ts";
import { requirementsFor, type RemoteProject, type Requirements } from "./project.ts";
import { providerFor } from "./provider.ts";
import { destination, gitSshCommand, repoUrl, shellQuote, sshControl, sshOptions, sshRun, type Box, type BoxWant, type Provider } from "./ssh.ts";
import { applyDelta, git, snapshot, type Snapshot } from "./tree.ts";
import { decodeFromBox, encode, lineReader, type FromBox, type RunRecord, type RunRequest, type ToBox } from "./wire.ts";

export interface Invocation {
  readonly argv: readonly string[];
  readonly script: string | null;
  readonly worktree: Worktree;
  readonly cwd: string;
  readonly env: NodeJS.ProcessEnv;
}

const MAX_FILE_BYTES = 50 * 1024 * 1024;
const NODE_VERSION = Number(process.versions.node.split(".")[0]) >= 26 ? process.version : "v26.13.0";
const dim = (text: string) => (process.stderr.isTTY ? `\u001b[2m${text}\u001b[0m` : text);
export const note = (text: string): void => { process.stderr.write(dim(`[remote] ${text}`) + "\n"); };
/** VIBESTACK_REMOTE_DEBUG=1 traces frames and phases with milliseconds since start. */
export const debug = process.env.VIBESTACK_REMOTE_DEBUG ? (text: string) => note(`+${Math.round(performance.now())}ms ${text}`) : () => undefined;

export function projectLayers(worktree: Worktree): RemoteProject[] {
  const marker = readMarker(worktree);
  return [marker?.project, readProject(worktree.path)].filter((layer): layer is RemoteProject => Boolean(layer));
}

/** Environment the run inherits: the project's named variables plus terminal hints. */
function runEnv(env: NodeJS.ProcessEnv, needs: Requirements): Record<string, string> {
  const out: Record<string, string> = {};
  for (const name of [...needs.envNames, "FORCE_COLOR", "NO_COLOR", "TERM", "CI", "DEBUG", "NODE_OPTIONS", "VIBESTACK_NIGHTLY"]) {
    const value = env[name];
    if (value !== undefined) out[name] = value;
  }
  if (process.stdout.isTTY && out.FORCE_COLOR === undefined && out.NO_COLOR === undefined) out.FORCE_COLOR = "1";
  return out;
}

function githubToken(origin: string | null): Promise<string | null> {
  if (!origin || !/^https:\/\/github\.com\//.test(origin)) return Promise.resolve(null);
  return new Promise((resolve) => execFile("gh", ["auth", "token"], { timeout: 10_000 }, (error, stdout) => resolve(error ? null : stdout.trim() || null)));
}

// ------------------------------------------------------------- box agent

interface BoxInstall { agent: string; homeFiles: string }

/** Bootstrap the box (once) and upload this agent and the machine's home files. */
async function installAgent(box: Box, machine: MachineConfig, force: boolean) {
  const files = agentFiles();
  const agent = agentDigest(files);
  const homeFiles = machine.homeFiles.filter((file) => fs.existsSync(path.join(os.homedir(), file)));
  const homeDigest = digest(homeFiles.map((file) => file + fs.readFileSync(path.join(os.homedir(), file), "utf8")).join("\0"));
  const known = readState<BoxInstall>("box", digest(box.name + box.ssh.host));
  if (!force && known?.agent === agent && known.homeFiles === homeDigest) return;
  note(`preparing box ${box.name}`);
  const bootstrap = fs.readFileSync(files.find((file) => path.basename(file) === "bootstrap.sh")!);
  const boot = await sshRun(box.ssh, shellQuote(["bash", "-s", "--", NODE_VERSION, os.homedir()]), { input: bootstrap });
  if (boot.code !== 0) throw new Error(`box bootstrap failed: ${boot.stderr.trim().split("\n").slice(-3).join(" ")}`);
  const tar = await tarFiles(files.map((file) => [file, path.basename(file)]));
  const target = `.vibestack/agent/${agent}`;
  const upload = await sshRun(box.ssh, `mkdir -p ${target} && tar -x -C ${target}`, { input: tar });
  if (upload.code !== 0) throw new Error(`agent upload failed: ${upload.stderr.trim()}`);
  if (homeFiles.length) {
    const home = await tarFiles(homeFiles.map((file) => [path.join(os.homedir(), file), file]));
    const copied = await sshRun(box.ssh, "umask 077 && tar -x -C ~", { input: home });
    if (copied.code !== 0) throw new Error(`copying home files failed: ${copied.stderr.trim()}`);
  }
  writeState("box", digest(box.name + box.ssh.host), { agent, homeFiles: homeDigest } satisfies BoxInstall);
}

/** A tar stream of [source, name-in-archive] pairs, built with the system tar. */
function tarFiles(entries: readonly (readonly [string, string])[]): Promise<Buffer> {
  const staging = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-"));
  for (const [source, name] of entries) {
    fs.mkdirSync(path.dirname(path.join(staging, name)), { recursive: true });
    fs.copyFileSync(source, path.join(staging, name));
  }
  return new Promise((resolve, reject) => {
    execFile("tar", ["-c", "-C", staging, "--no-xattrs", "."], { encoding: "buffer", maxBuffer: 1 << 28, env: { ...process.env, COPYFILE_DISABLE: "1" } }, (error, stdout) => {
      fs.rmSync(staging, { recursive: true, force: true });
      if (error) reject(error);
      else resolve(stdout);
    });
  });
}

// ------------------------------------------------------------- ports

const listenable = (port: number, host: string) => new Promise<number | null>((resolve) => {
  const server = net.createServer();
  server.once("error", (error: NodeJS.ErrnoException) => resolve(error.code === "EADDRNOTAVAIL" || error.code === "EAFNOSUPPORT" ? port : null));
  server.listen(port, host, () => {
    const address = server.address();
    server.close(() => resolve(typeof address === "object" && address ? address.port : null));
  });
});

/** A port free on both 127.0.0.1 and ::1, so `localhost` cannot reach some other local server. */
async function freePort(preferred: number): Promise<number> {
  const both = async (port: number) => {
    const v4 = await listenable(port, "127.0.0.1");
    return v4 !== null && (await listenable(v4, "::1")) !== null ? v4 : null;
  };
  for (const candidate of [preferred, preferred + 1000, 0, 0, 0].filter((port) => port <= 65535)) {
    const port = await both(candidate);
    if (port !== null) return port;
  }
  throw new Error(`no free local port for box port ${preferred}`);
}

class Forwards {
  private readonly open = new Map<number, number>();
  private readonly box: Box;
  constructor(box: Box) { this.box = box; }
  async add(remote: number) {
    if (this.open.has(remote)) return;
    const local = await freePort(remote).catch(() => null);
    if (local === null) return note(`no free local port for box port ${remote}`);
    const spec = `localhost:${local}:127.0.0.1:${remote}`;
    if (!(await sshControl(this.box.ssh, "forward", ["-L", spec]))) return note(`could not forward port ${remote}`);
    this.open.set(remote, local);
    note(`http://localhost:${local}${local === remote ? "" : ` (box port ${remote})`}`);
  }
  async remove(remote: number) {
    const local = this.open.get(remote);
    if (local === undefined) return;
    this.open.delete(remote);
    await sshControl(this.box.ssh, "cancel", ["-L", `localhost:${local}:127.0.0.1:${remote}`]);
  }
  async closeAll() { await Promise.all([...this.open.keys()].map((port) => this.remove(port))); }
}

// ------------------------------------------------------------- run

/** How one ssh session ended. `lost` means the command may have started: never rerun it. */
type Attempt =
  | { kind: "done"; code: number }
  | { kind: "no-agent" }
  | { kind: "unreachable"; detail: string }
  | { kind: "lost"; detail: string };

const gitEnv = (box: Box) => ({ GIT_SSH_COMMAND: gitSshCommand(box.ssh), GIT_TERMINAL_PROMPT: "0" });

/** Pushes a state under a ref of its own, so concurrent runs never contend for a ref lock. */
async function push(box: Box, worktree: Worktree, sha: string): Promise<string> {
  const ref = `refs/vs/${worktree.key}/incoming/${Date.now().toString(36)}-${process.pid}-${Math.random().toString(36).slice(2, 8)}`;
  await git(worktree.path, ["push", "-q", "--no-verify", repoUrl(box.ssh, worktree.repoKey), `+${sha}:${ref}`], { env: gitEnv(box) });
  return ref;
}

/** Contents this machine last received from a box, per path: a file still holding one was not edited here. */
type Applied = Record<string, string>;

async function fetchAndApply(box: Box, worktree: Worktree, frame: Extract<FromBox, { t: "result" }>, runId: string) {
  const local = `refs/vibestack-remote/${worktree.key}/${runId}`;
  await git(worktree.path, ["fetch", "-q", "--no-tags", "--no-write-fetch-head", repoUrl(box.ssh, worktree.repoKey), `+${frame.ref}:${local}`], { env: gitEnv(box) });
  try {
    const applied = readState<Applied>("applied", worktree.key) ?? {};
    const { steps, keptContent } = await applyDelta(worktree.path, frame.base, frame.result, "keep-if-edited",
      (file, entry) => entry !== null && applied[file] === entry.blob);
    for (const step of steps) {
      if (step.kind === "write") applied[step.path] = step.entry.blob;
      else if (step.kind === "delete") delete applied[step.path];
    }
    const names = Object.keys(applied);
    for (const name of names.slice(0, Math.max(0, names.length - 20_000))) delete applied[name];
    writeState("applied", worktree.key, applied);
    const changed = steps.filter((step) => step.kind === "write" || step.kind === "delete");
    if (changed.length) note(`${changed.length} file${changed.length === 1 ? "" : "s"} updated from the box${changed.length <= 5 ? `: ${changed.map((s) => s.path).join(", ")}` : ""}`);
    if (keptContent.size) {
      const dir = path.join(worktree.gitDir, "vibestack-remote", "kept", runId);
      for (const [file, body] of keptContent) {
        fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
        fs.writeFileSync(path.join(dir, file), body);
      }
      note(`kept your local edits to ${[...keptContent.keys()].join(", ")}; the box's versions are in ${dir}`);
    }
  } finally {
    // The snapshot may hold secret files: leave no ref that a push could publish.
    await git(worktree.path, ["update-ref", "-d", local]).catch(() => undefined);
  }
}

interface Session {
  readonly inv: Invocation;
  readonly box: Box;
  readonly needs: Requirements;
  readonly snap: Snapshot;
  readonly token: string | null;
  readonly keepAlive: () => Promise<void>;
}

async function attempt({ inv, box, needs, snap, token, keepAlive }: Session): Promise<Attempt> {
  const { worktree } = inv;
  const agent = agentDigest(agentFiles());
  const remoteCommand = `d=.vibestack/agent/${agent}; test -f $d/${AGENT_ENTRY} && test -x .vibestack/node/bin/node && exec .vibestack/node/bin/node $d/${AGENT_ENTRY} || exit 199`;
  const ssh = spawn("ssh", [...sshOptions(box.ssh), destination(box.ssh), remoteCommand], { stdio: ["pipe", "pipe", "pipe"] });
  ssh.stdin.on("error", () => undefined);
  const toBox = (frame: ToBox) => {
    if (frame.t !== "stdin") debug(`→ ${frame.t}`);
    if (!ssh.stdin.destroyed && ssh.stdin.writable) ssh.stdin.write(encode(frame));
  };
  const origin = inv.worktree.origin ? normalizeOrigin(inv.worktree.origin)?.https ?? null : null;
  const request: RunRequest = {
    agent, repoKey: worktree.repoKey, key: worktree.key, worktree: worktree.path,
    cwd: path.relative(worktree.path, inv.cwd).split(path.sep).join("/"),
    origin, originToken: token, state: snap.commit, head: snap.head, argv: inv.argv, script: inv.script,
    env: runEnv(inv.env, needs), needs,
  };
  const forwards = new Forwards(box);
  /** Written by frame handlers; read after the session closes. */
  const ending: { record: RunRecord | null; fatal: string | null; applyError: string | null; synced: boolean; sawFrame: boolean } =
    { record: null, fatal: null, applyError: null, synced: false, sawFrame: false };
  let lastState = snap.commit;
  let work = Promise.resolve();
  const queue = (task: () => Promise<void>) => { work = work.then(task).catch((error: unknown) => note(String((error as Error).message))); };

  const onFrame = (frame: FromBox) => {
    ending.sawFrame = true;
    if (frame.t !== "out" && frame.t !== "err") debug(`← ${frame.t}`);
    switch (frame.t) {
      case "out": process.stdout.write(Buffer.from(frame.data, "base64")); break;
      case "err": process.stderr.write(Buffer.from(frame.data, "base64")); break;
      case "phase": note(frame.phase === "setup" || frame.phase === "provision" ? `${frame.phase}: ${frame.detail}` : frame.detail); break;
      case "need": queue(async () => {
        try {
          toBox({ t: "pushed", state: frame.state, ref: await push(box, worktree, frame.state) });
        } catch (error) {
          ending.fatal = `could not send the worktree to the box: ${(error as Error).message}`;
          ssh.stdin.end();
        }
      }); break;
      case "port": queue(() => (frame.open ? forwards.add(frame.port) : forwards.remove(frame.port))); break;
      case "synced": ending.synced = true; break;
      case "result": {
        const runId = `${Date.now().toString(36)}-${frame.result.slice(0, 8)}`;
        queue(() => fetchAndApply(box, worktree, frame, runId).catch((error: unknown) => {
          ending.applyError = (error as Error).message;
        }));
        break;
      }
      case "exit": ending.record = frame.record; break;
      case "fatal": ending.fatal = frame.message; break;
    }
  };
  let stderr = "";
  ssh.stdout.on("data", lineReader((line) => {
    try { onFrame(decodeFromBox(line)); } catch { process.stderr.write(line + "\n"); }
  }));
  ssh.stderr.on("data", (chunk: Buffer) => { stderr += chunk.toString(); });
  toBox({ t: "start", run: request });

  // stdin: piped input reaches the command; a terminal's stays here.
  const forwardStdin = !process.stdin.isTTY;
  const onStdin = (chunk: Buffer) => toBox({ t: "stdin", data: chunk.toString("base64") });
  const onStdinEnd = () => toBox({ t: "stdin-end" });
  if (forwardStdin) {
    process.stdin.on("data", onStdin);
    process.stdin.once("end", onStdinEnd);
  }

  // Signals: forward the first, give the box 5 s to stop the run, then close.
  let signalled = 0;
  const onSignal = (name: "SIGINT" | "SIGTERM") => {
    signalled++;
    if (signalled === 1) {
      toBox({ t: "signal", name });
      setTimeout(() => ssh.stdin.end(), 5000).unref();
    } else ssh.stdin.end();
  };
  const sigint = () => onSignal("SIGINT"), sigterm = () => onSignal("SIGTERM");
  process.on("SIGINT", sigint);
  process.on("SIGTERM", sigterm);
  process.on("SIGHUP", sigterm);

  // Providers that stop idle boxes are told the box is busy while the run lasts.
  const heartbeat = setInterval(() => { void keepAlive().catch(() => undefined); }, 60_000);

  // Live sync for dev servers: local edits reach the box while it runs. Polling
  // is the floor (fseventsd drops events on a loaded Mac); fs.watch only speeds it up.
  let watcher: fs.FSWatcher | null = null;
  let poller: NodeJS.Timeout | null = null;
  if (needs.watch) {
    let busy = false;
    let interval = 2000;
    const tick = () => {
      if (busy) return;
      busy = true;
      queue(async () => {
        const started = performance.now();
        try {
          const next = await snapshot({ worktree: worktree.path, indexFile: indexFileOf(worktree) }, { include: needs.include, maxFileBytes: MAX_FILE_BYTES });
          if (next.commit === lastState) return;
          debug(`live push ${next.commit.slice(0, 8)}`);
          toBox({ t: "pushed", state: next.commit, ref: await push(box, worktree, next.commit) });
          lastState = next.commit;
        } finally {
          interval = Math.max(2000, 3 * (performance.now() - started));
          busy = false;
        }
      });
    };
    const schedule = () => { poller = setTimeout(() => { tick(); schedule(); }, interval); };
    schedule();
    try {
      watcher = fs.watch(worktree.path, { recursive: true }, (_event, file) => {
        if (!/(?:^|\/)(?:\.git|node_modules|\.turbo|\.cache)(?:\/|$)/.test(String(file ?? ""))) setTimeout(tick, 200);
      });
    } catch { /* polling alone */ }
  }

  const code = await new Promise<number>((resolve) => ssh.on("close", (c) => resolve(c ?? 255)));
  watcher?.close();
  if (poller) clearTimeout(poller);
  clearInterval(heartbeat);
  process.off("SIGINT", sigint);
  process.off("SIGTERM", sigterm);
  process.off("SIGHUP", sigterm);
  if (forwardStdin) {
    process.stdin.off("data", onStdin);
    process.stdin.off("end", onStdinEnd);
    process.stdin.pause();
  }
  await work;
  await forwards.closeAll();
  const { record, fatal, applyError } = ending;
  if (record) {
    appendRun(record, box, worktree);
    explain(record);
    if (applyError) {
      note(`the command finished but its files could not be brought back: ${applyError}`);
      return { kind: "done", code: record.exitCode || 1 };
    }
    return { kind: "done", code: record.exitCode };
  }
  if (fatal) { note(`box error: ${fatal}`); return { kind: "done", code: 1 }; }
  if (signalled) return { kind: "done", code: 130 };
  if (code === 199 && !ending.sawFrame) return { kind: "no-agent" };
  const detail = stderr.trim().split("\n").at(-1) || `ssh exited ${code}`;
  return ending.synced ? { kind: "lost", detail } : { kind: "unreachable", detail };
}

function appendRun(record: RunRecord, box: Box, worktree: Worktree) {
  const line = JSON.stringify({ ...record, box: box.name, repo: worktree.repoKey }) + "\n";
  fs.appendFileSync(path.join(ensureDir(cacheDir()), "runs.jsonl"), line);
}

function explain(record: RunRecord) {
  if (record.outcome === "oom") {
    note(`out of memory: ${record.script ?? record.argv.join(" ")} hit its ${gb(record.limitBytes)} GB limit (box has ${gb(record.boxMemoryBytes)} GB). ` +
      `Raise remote.${record.script ? `commands.${record.script}.` : ""}memoryGb in vibestack.json.`);
  }
  if (record.waitedMs > 5000) note(`waited ${(record.waitedMs / 1000).toFixed(0)}s for memory on the box`);
}

const gb = (bytes: number) => (bytes / 1024 ** 3).toFixed(1);
export const indexFileOf = (worktree: Worktree) => path.join(worktree.gitDir, "vibestack-remote.index");

/** Resolves the box this worktree runs on, using the project's requirements for the script. */
export async function acquireBox(worktree: Worktree, needs: Requirements): Promise<{ box: Box; provider: Provider; want: BoxWant; machine: MachineConfig }> {
  const machine = loadMachine();
  const marker = readMarker(worktree);
  const provider = providerFor(machine, marker);
  const want: BoxWant = { worktree, memoryBytes: needs.memoryBytes, cpus: needs.cpus, pinned: marker?.box ?? null };
  return { box: await provider.acquire(want), provider, want, machine };
}

export async function runRemote(inv: Invocation): Promise<number> {
  const needs = requirementsFor(projectLayers(inv.worktree), inv.script);
  const indexFile = indexFileOf(inv.worktree);
  const [snap, acquired] = await Promise.all([
    snapshot({ worktree: inv.worktree.path, indexFile }, { include: needs.include, maxFileBytes: MAX_FILE_BYTES }),
    acquireBox(inv.worktree, needs).then((value) => ({ ok: true as const, value }), (error: unknown) => ({ ok: false as const, error: error as Error })),
  ]);
  debug(`snapshot ${snap.commit.slice(0, 8)}, box ${acquired.ok ? acquired.value.box.name : "none"}`);
  if (snap.skipped.length) note(`not sent (over 50 MB): ${snap.skipped.join(", ")}`);
  if (!acquired.ok) return unavailable(inv, acquired.error.message);
  let { box } = acquired.value;
  const { provider, want, machine } = acquired.value;
  await provider.keepAlive(box, want).catch(() => undefined);
  try {
    await installAgent(box, machine, false);
  } catch (error) {
    box = await provider.recover(want, box).catch(() => box);
    try { await installAgent(box, machine, true); } catch { return unavailable(inv, (error as Error).message); }
  }
  debug("agent ready");
  // The token is only for the box's first fetch of this repository's history.
  const seededKey = digest(`${box.name} ${box.ssh.host} ${inv.worktree.repoKey}`);
  const token = readState("seeded", seededKey) ? null : await githubToken(inv.worktree.origin ? normalizeOrigin(inv.worktree.origin)?.https ?? null : null);
  for (let tries = 0; tries < 3; tries++) {
    const current = box;
    const result = await attempt({ inv, box: current, needs, snap, token, keepAlive: () => provider.keepAlive(current, want) });
    if (result.kind === "done") {
      writeState("seeded", seededKey, { at: new Date().toISOString() });
      return result.code;
    }
    if (result.kind === "lost") {
      note(`lost the box after the command started (${result.detail}); it was stopped there and is not rerun`);
      return EXIT_UNAVAILABLE;
    }
    if (result.kind === "no-agent") {
      await installAgent(box, machine, true).catch((error: unknown) => note((error as Error).message));
      continue;
    }
    if (tries === 0) {
      note(`could not reach the box (${result.detail}); reconnecting`);
      box = await provider.recover(want, box).catch(() => box);
      continue;
    }
    return unavailable(inv, result.detail);
  }
  return unavailable(inv, "the box agent did not start");
}

async function unavailable(inv: Invocation, why: string): Promise<number> {
  const machine = loadMachine();
  if (machine.onUnavailable === "local") {
    note(`no box available (${why}); running locally`);
    return runLocal(inv.argv, inv.cwd);
  }
  note(`no box available: ${why}`);
  note("run `vibestack-remote doctor`, or run this command locally with VIBESTACK_REMOTE=off");
  return EXIT_UNAVAILABLE;
}

/** The real binary for a shimmed tool: the next one on PATH after the shim's directory. */
export function realBinary(tool: string): string | null {
  const shimDir = process.env.VIBESTACK_SHIM_DIR;
  for (const dir of (process.env.PATH ?? "").split(path.delimiter)) {
    if (!dir || (shimDir && path.resolve(dir) === path.resolve(shimDir))) continue;
    const candidate = path.join(dir, tool);
    try {
      fs.accessSync(candidate, fs.constants.X_OK);
      if (shimDir && fs.realpathSync(candidate).startsWith(fs.realpathSync(shimDir))) continue;
      return candidate;
    } catch { /* not here */ }
  }
  return null;
}

export function runLocal(argv: readonly string[], cwd: string): Promise<number> {
  const binary = realBinary(argv[0]!) ?? argv[0]!;
  return new Promise((resolve) => {
    const child = spawn(binary, argv.slice(1), { cwd, stdio: "inherit", env: { ...process.env, VIBESTACK_REMOTE: "off" } });
    const relay = (signal: NodeJS.Signals) => () => child.kill(signal);
    const handlers = (["SIGINT", "SIGTERM", "SIGHUP"] as const).map((signal) => [signal, relay(signal)] as const);
    for (const [signal, handler] of handlers) process.on(signal, handler);
    const done = (code: number) => {
      for (const [signal, handler] of handlers) process.off(signal, handler);
      resolve(code);
    };
    child.on("error", (error) => { process.stderr.write(`${error.message}\n`); done(127); });
    child.on("close", (code, signal) => done(code ?? 128 + (signal ? os.constants.signals[signal] : 0)));
  });
}
