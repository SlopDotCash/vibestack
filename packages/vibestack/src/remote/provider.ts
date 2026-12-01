// Where a worktree's box comes from. A provider answers one question: which
// reachable machine serves this worktree. Everything after the SSH endpoint
// (bootstrap, repository, worktree, setup, limits) is box.ts and the same for all.
import { execFile, spawn } from "node:child_process";
import path from "node:path";
import { boatProvider } from "./boat.ts";
import { controlDir, ensureDir, readState, writeState, type MachineConfig, type PoolBox, type ProviderConfig, type RepoMarker, type Worktree } from "./machine.ts";

export interface SshTarget {
  readonly host: string;
  readonly port: number | null;
  readonly user: string | null;
  readonly identityFile: string | null;
  /** boat: the address and host key change on every resume. */
  readonly hostKeyAlias: string | null;
  readonly knownHostsFile: string | null;
}

export interface Box { readonly name: string; readonly ssh: SshTarget }

export interface BoxWant {
  readonly worktree: Worktree;
  readonly memoryBytes: number;
  readonly cpus: number;
  readonly pinned: string | null;
}

export interface BoxStatus { readonly name: string; readonly state: string; readonly detail: string }

export interface Provider {
  readonly name: string;
  /** Idempotent: creates, resumes or selects; resolves once sshd answers. */
  acquire(want: BoxWant): Promise<Box>;
  /** Called when a connection to a previously acquired box fails. */
  recover(want: BoxWant, failed: Box): Promise<Box>;
  /** Called at run start; providers that auto-stop extend their timer. */
  keepAlive(box: Box, want: BoxWant): Promise<void>;
  list(): Promise<BoxStatus[]>;
  stop(name: string): Promise<void>;
  destroy(name: string): Promise<void>;
  /** Saves a warmed box as the repository's template, when the provider has templates. */
  saveTemplate(box: Box, worktree: Worktree): Promise<string | null>;
}

// ------------------------------------------------------------------- ssh

export function sshOptions(target: SshTarget): string[] {
  ensureDir(controlDir());
  const options = [
    "-o", "ControlMaster=auto",
    "-o", `ControlPath=${path.join(controlDir(), "%C")}`,
    "-o", "ControlPersist=600",
    "-o", "ServerAliveInterval=15",
    "-o", "ServerAliveCountMax=4",
    "-o", "ConnectTimeout=15",
    "-o", "BatchMode=yes",
    "-o", "StrictHostKeyChecking=accept-new",
  ];
  if (target.port) options.push("-p", String(target.port));
  if (target.identityFile) options.push("-i", target.identityFile, "-o", "IdentitiesOnly=yes");
  if (target.hostKeyAlias) options.push("-o", `HostKeyAlias=${target.hostKeyAlias}`);
  if (target.knownHostsFile) options.push("-o", `UserKnownHostsFile=${target.knownHostsFile}`);
  return options;
}

export const destination = (target: SshTarget) => (target.user ? `${target.user}@${target.host}` : target.host);

const quote = (arg: string) => (/^[A-Za-z0-9_@%+=:,./-]+$/.test(arg) ? arg : `'${arg.replaceAll("'", `'\\''`)}'`);
export const shellQuote = (args: readonly string[]) => args.map(quote).join(" ");

/** For GIT_SSH_COMMAND: git appends the destination and the remote command. */
export const gitSshCommand = (target: SshTarget) => shellQuote(["ssh", ...sshOptions(target)]);

export function repoUrl(target: SshTarget, repoKey: string): string {
  const host = target.host.includes(":") ? `[${target.host}]` : target.host;
  return `ssh://${target.user ? `${target.user}@` : ""}${host}${target.port ? `:${target.port}` : ""}/~/.vibestack/repos/${repoKey}.git`;
}

/** Runs one command on the box over the shared connection. */
export function sshRun(target: SshTarget, command: string, options: { input?: string | Buffer; timeoutMs?: number } = {}): Promise<{ code: number; stdout: Buffer; stderr: string }> {
  return new Promise((resolve) => {
    const child = spawn("ssh", [...sshOptions(target), destination(target), command], { stdio: ["pipe", "pipe", "pipe"] });
    const out: Buffer[] = [];
    let stderr = "";
    child.stdout.on("data", (chunk: Buffer) => out.push(chunk));
    child.stderr.on("data", (chunk: Buffer) => { stderr += chunk.toString(); });
    const timer = options.timeoutMs ? setTimeout(() => child.kill("SIGTERM"), options.timeoutMs) : null;
    child.on("error", (error) => resolve({ code: 255, stdout: Buffer.alloc(0), stderr: error.message }));
    child.on("close", (code) => {
      if (timer) clearTimeout(timer);
      resolve({ code: code ?? 255, stdout: Buffer.concat(out), stderr });
    });
    child.stdin.end(options.input ?? "");
  });
}

/** ssh -O control commands (forward, cancel, check, exit) on the master connection. */
export function sshControl(target: SshTarget, operation: string, extra: string[] = []): Promise<boolean> {
  return new Promise((resolve) => {
    execFile("ssh", [...sshOptions(target), "-O", operation, ...extra, destination(target)], { timeout: 10_000 }, (error) => resolve(!error));
  });
}

interface Assignment { box: string }

function poolProvider(name: string, config: Extract<ProviderConfig, { kind: "ssh" }>): Provider {
  const targetOf = (box: PoolBox): Box => ({
    name: box.name,
    ssh: { host: box.host, port: box.port ?? null, user: box.user ?? null, identityFile: box.identityFile ?? null, hostKeyAlias: null, knownHostsFile: box.knownHostsFile ?? null },
  });
  const byName = (boxName: string) => {
    const box = config.boxes.find((candidate) => candidate.name === boxName);
    if (!box) throw new Error(`provider ${name} has no box named ${boxName}`);
    return targetOf(box);
  };
  const freeMemory = async (box: Box) => {
    const { code, stdout } = await sshRun(box.ssh, "awk '/MemAvailable/ {print $2}' /proc/meminfo", { timeoutMs: 15_000 });
    return code === 0 ? Number(stdout.toString().trim()) * 1024 : -1;
  };
  return {
    name,
    async acquire(want) {
      if (config.boxes.length === 0) throw new Error(`provider ${name} lists no boxes; add one with \`vibestack remote add ssh <host>\``);
      if (want.pinned) return byName(want.pinned);
      const assigned = readState<Assignment>("assign", want.worktree.key);
      if (assigned && config.boxes.some((box) => box.name === assigned.box)) return byName(assigned.box);
      // Stick each worktree to one box so its node_modules and caches stay warm.
      const boxes = config.boxes.map(targetOf);
      const free = boxes.length === 1 ? [0] : await Promise.all(boxes.map(freeMemory));
      const best = boxes[free.indexOf(Math.max(...free))] ?? boxes[0]!;
      writeState("assign", want.worktree.key, { box: best.name } satisfies Assignment);
      return best;
    },
    async recover(_want, failed) {
      await sshControl(failed.ssh, "exit");
      return failed;
    },
    async keepAlive() { /* always on */ },
    async list() {
      return Promise.all(config.boxes.map(async (box) => {
        const target = targetOf(box);
        const free = await freeMemory(target);
        return { name: box.name, state: free >= 0 ? "reachable" : "unreachable", detail: box.host };
      }));
    },
    stop: () => Promise.reject(new Error("ssh boxes are always on; stop them with your hosting provider")),
    destroy: () => Promise.reject(new Error("ssh boxes are not created by vibestack; remove them from ~/.config/vibestack/remote.json")),
    saveTemplate: () => Promise.resolve(null),
  };
}

export function providerFor(machine: MachineConfig, marker: RepoMarker | null): Provider {
  const name = marker?.provider || machine.defaultProvider || Object.keys(machine.providers)[0];
  const config = name ? machine.providers[name] : undefined;
  if (!name || !config) throw new Error("no remote provider is configured; run `vibestack remote add boat` or `vibestack remote add ssh <host>`");
  return config.kind === "boat" ? boatProvider(name, config) : poolProvider(name, config);
}
