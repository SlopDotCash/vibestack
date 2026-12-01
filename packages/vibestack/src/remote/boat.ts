// boat.dev: one sandbox per worktree, created from the repository's template
// snapshot when there is one, stopped by boat's own TTL when idle and resumed
// on the next command. Wraps the `boat` CLI, which owns login and keys.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { cacheDir, ensureDir, loadMachine, readState, saveMachine, withLocalLock, writeState, type BoatType, type ProviderConfig } from "./machine.ts";
import { sshControl, sshRun, type Box, type Provider, type SshTarget } from "./ssh.ts";

/** RAM per type (https://docs.boat.dev/pricing.md); all are x86_64 Ubuntu 24.04. */
export const BOAT_TYPES: readonly { type: BoatType; memoryGb: number; cpus: number }[] = [
  { type: "small", memoryGb: 4, cpus: 2 },
  { type: "default", memoryGb: 8, cpus: 4 },
  { type: "large", memoryGb: 16, cpus: 8 },
  { type: "xlarge", memoryGb: 32, cpus: 16 },
];

/** The smallest type whose RAM leaves 25% headroom over the run limit, capped by `maxType`. */
export function boatTypeFor(memoryBytes: number, cpus: number, maxType: BoatType = "xlarge"): BoatType {
  const cap = BOAT_TYPES.findIndex((t) => t.type === maxType);
  const fits = BOAT_TYPES.slice(0, cap + 1).find((t) => t.memoryGb * 1024 ** 3 >= memoryBytes * 1.25 && t.cpus >= Math.min(cpus, 16));
  return fits?.type ?? maxType;
}

export interface Sandbox { id: string; worktree: string; host: string | null; port: number | null; extendedAt: number }

const KEY = path.join(os.homedir(), ".ssh", "ascii_box_ed25519");

function runBoat(args: readonly string[], options: { quiet?: boolean } = {}): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const child = spawn("boat", [...args], { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, BOAT_NO_UPDATE: "1" } });
    let stdout = "", stderr = "";
    child.stdout.on("data", (chunk: Buffer) => { stdout += chunk.toString(); });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
      if (!options.quiet) process.stderr.write(`\u001b[2m[remote] boat: ${chunk.toString().trimEnd()}\u001b[0m\n`);
    });
    child.on("error", (error) => resolve({ code: 127, stdout, stderr: (error as NodeJS.ErrnoException).code === "ENOENT" ? "boat CLI not found; install it with `curl -fsSL https://boat.dev/install | sh`" : error.message }));
    child.on("close", (code) => resolve({ code: code ?? 1, stdout, stderr }));
  });
}

/** Why a boat command failed: its JSON error on stdout, else the last stderr line. */
function failure(result: { code: number; stdout: string; stderr: string }): string {
  const error = jsonValues(result.stdout).map((value) => findKey(value, "error") ?? findKey(value, "message")).find((value) => typeof value === "string");
  return (error as string | undefined) ?? (result.stderr.trim().split("\n").at(-1) || `exit ${result.code}`);
}

async function boat(args: readonly string[], options: { quiet?: boolean } = {}): Promise<string> {
  const result = await runBoat(args, options);
  if (result.code !== 0) throw new Error(`boat ${args[0]}: ${result.stderr.trim() || `exit ${result.code}`}`);
  return result.stdout;
}

/** Every JSON value in `--json` output, whether one object or JSON lines. */
export function jsonValues(stdout: string): unknown[] {
  const trimmed = stdout.trim();
  if (!trimmed) return [];
  try { return [JSON.parse(trimmed)]; } catch { /* JSON lines */ }
  return trimmed.split("\n").flatMap((line) => { try { return [JSON.parse(line)]; } catch { return []; } });
}

/** The first value under `key` anywhere in `value`, depth first. */
export function findKey(value: unknown, key: string): unknown {
  if (typeof value !== "object" || value === null) return undefined;
  if (key in value && (value as Record<string, unknown>)[key] !== null) return (value as Record<string, unknown>)[key];
  for (const child of Object.values(value)) {
    const found = findKey(child, key);
    if (found !== undefined) return found;
  }
  return undefined;
}

/** The SSH address in `boat info` output: `sshEndpoint` (host:port) when set, else `ip`. */
export function addressOf(info: unknown): { host: string; port: number | null } | null {
  const endpoint = findKey(info, "sshEndpoint");
  if (typeof endpoint === "string" && endpoint) {
    const match = endpoint.match(/^\[?([^\]]+?)\]?:(\d+)$/);
    if (match) return { host: match[1]!, port: Number(match[2]) };
    return { host: endpoint, port: null };
  }
  const ip = findKey(info, "ip");
  return typeof ip === "string" && ip ? { host: ip, port: null } : null;
}

export function boatProvider(name: string, config: Extract<ProviderConfig, { kind: "boat" }>): Provider {
  const ttlSeconds = Math.round((config.idleMinutes ?? 30) * 60);
  const knownHosts = path.join(ensureDir(cacheDir()), "boat_known_hosts");
  const targetOf = (sandbox: Sandbox): SshTarget => ({
    host: sandbox.host ?? "", port: sandbox.port, user: "user", identityFile: KEY,
    hostKeyAlias: `boat-${sandbox.id}`, knownHostsFile: knownHosts,
  });
  const boxOf = (sandbox: Sandbox): Box => ({ name: sandbox.id, ssh: targetOf(sandbox) });

  const ttlMs = ttlSeconds * 1000;
  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  const info = async (id: string) => jsonValues(await boat(["info", id, "--json"], { quiet: true }))[0];
  const stateOf = (value: unknown) => String(findKey(value, "state") ?? "");

  /**
   * Resumes a stopped sandbox (waiting out transitions such as `stopping`),
   * restarts its TTL from now, then authorizes our key and re-pins the host
   * key, which change on every resume.
   */
  async function wake(worktree: { key: string; path: string }, id: string): Promise<Sandbox> {
    let current = await info(id);
    for (let waited = 0; /ing$/i.test(stateOf(current)) && !/running/i.test(stateOf(current)) && waited < 180_000; waited += 2000) {
      await sleep(2000);
      current = await info(id);
    }
    if (!/running|ready|idle|provisioned/i.test(stateOf(current))) {
      process.stderr.write(`\u001b[2m[remote] resuming boat sandbox ${id} (${stateOf(current) || "unknown state"})\u001b[0m\n`);
      await boat(["resume", id, "--json"], { quiet: true });
      current = await info(id);
    }
    await runBoat(["extend", id, "--ttl", String(ttlSeconds)], { quiet: true });
    await boat(["ssh", id, "true"], { quiet: true });
    const address = addressOf(current);
    if (!address) throw new Error(`boat info ${id} has no ip or sshEndpoint`);
    removeHostKey(`boat-${id}`);
    const sandbox: Sandbox = { id, worktree: worktree.path, ...address, extendedAt: Date.now() };
    writeState("boat", worktree.key, sandbox);
    return sandbox;
  }

  function removeHostKey(alias: string) {
    if (!fs.existsSync(knownHosts)) return;
    const lines = fs.readFileSync(knownHosts, "utf8").split("\n").filter((line) => line && !line.startsWith(`${alias} `) && !line.startsWith(`${alias},`));
    fs.writeFileSync(knownHosts, lines.length ? lines.join("\n") + "\n" : "");
  }

  async function create(want: Parameters<Provider["acquire"]>[0]): Promise<Sandbox> {
    const entry = loadMachine().providers[name];
    const template = entry?.kind === "boat" ? entry.templates?.[want.worktree.repoKey] : undefined;
    const label = `vs ${path.basename(want.worktree.path)} ${want.worktree.key.slice(-10)}`;
    const preferred = boatTypeFor(want.memoryBytes, want.cpus, config.maxType);
    // Trial accounts refuse large and xlarge; fall back to the largest they allow.
    for (const type of preferred === "default" || preferred === "small" ? [preferred] : [preferred, "default" as const]) {
      process.stderr.write(`\u001b[2m[remote] creating boat sandbox (${type}${template ? `, from ${template}` : ""})\u001b[0m\n`);
      const result = await runBoat(["new", "--type", type, "--name", label, "--ttl", String(ttlSeconds), ...(template ? ["--from", template] : []), "--json"], { quiet: true });
      if (result.code !== 0) {
        if (type !== "default") { process.stderr.write(`\u001b[2m[remote] boat refused ${type}: ${failure(result)}\u001b[0m\n`); continue; }
        throw new Error(`boat new: ${failure(result)}`);
      }
      const events = jsonValues(result.stdout);
      const id = findKey(events.find((event) => findKey(event, "event") === "ready") ?? events.at(-1), "id");
      if (typeof id !== "string") throw new Error(`boat new did not report a sandbox id: ${result.stdout.slice(0, 200)}`);
      return wake(want.worktree, id);
    }
    throw new Error("boat refused every sandbox size");
  }

  return {
    name,
    async acquire(want) {
      const fast = readState<Sandbox>("boat", want.worktree.key);
      if (fast?.host && (await sshControl(boxOf(fast).ssh, "check"))) return boxOf(fast);
      // One creator per worktree: concurrent first commands share one sandbox.
      return withLocalLock(`boat-${want.worktree.key}`, async () => {
        const known = readState<Sandbox>("boat", want.worktree.key);
        if (known?.host && (await sshRun(boxOf(known).ssh, "true", { timeoutMs: 20_000 })).code === 0) return boxOf(known);
        if (known) {
          try { return boxOf(await wake(want.worktree, known.id)); } catch (error) {
            process.stderr.write(`\u001b[2m[remote] sandbox ${known.id} is unavailable (${(error as Error).message}); creating a new one\u001b[0m\n`);
          }
        }
        return boxOf(await create(want));
      });
    },
    async recover(want, failed) {
      await sshControl(failed.ssh, "exit");
      return withLocalLock(`boat-${want.worktree.key}`, async () => boxOf(await wake(want.worktree, failed.name)));
    },
    /** boat's TTL counts from the last start or extend, not from idleness: renew it while runs last. */
    async keepAlive(box, want) {
      const known = readState<Sandbox>("boat", want.worktree.key);
      if (known && Date.now() - known.extendedAt < ttlMs / 3) return;
      const result = await runBoat(["extend", box.name, "--ttl", String(ttlSeconds)], { quiet: true });
      if (known && result.code === 0) writeState("boat", want.worktree.key, { ...known, extendedAt: Date.now() });
    },
    async list() {
      const values = jsonValues(await boat(["list", "--all", "--json"], { quiet: true }));
      const items = values.flatMap((value) => (Array.isArray(value) ? value : Array.isArray(findKey(value, "sandboxes")) ? findKey(value, "sandboxes") as unknown[] : [value]));
      return items.map((item) => ({
        name: String(findKey(item, "id") ?? "?"),
        state: String(findKey(item, "state") ?? "?"),
        detail: `${String(findKey(item, "name") ?? "")} ${String(findKey(item, "type") ?? findKey(item, "size") ?? "")}`.trim(),
      }));
    },
    async stop(id) { await boat(["stop", id, "--yes"]); },
    async destroy(id) { await boat(["delete", id, "--yes"]); },
    async saveTemplate(box, worktree) {
      const template = `vs-${worktree.repoKey}`.slice(0, 60);
      await boat(["snapshot", box.name, template]);
      const machine = loadMachine();
      const entry = machine.providers[name];
      if (entry?.kind === "boat") {
        entry.templates = { ...entry.templates, [worktree.repoKey]: template };
        saveMachine(machine);
      }
      return template;
    },
  };
}
