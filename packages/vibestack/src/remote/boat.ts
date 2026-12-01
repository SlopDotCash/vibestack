// boat.dev: one sandbox per worktree, created from the repository's template
// snapshot when there is one, stopped by boat's own TTL when idle and resumed
// on the next command. Wraps the `boat` CLI, which owns login and keys.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { cacheDir, ensureDir, loadMachine, readState, saveMachine, writeState, type BoatType, type ProviderConfig } from "./machine.ts";
import { sshControl, sshRun, type Box, type Provider, type SshTarget } from "./provider.ts";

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

  /** Resume if stopped, then authorize our key and re-pin the host key, which change on every resume. */
  async function wake(worktree: { key: string; path: string }, id: string): Promise<Sandbox> {
    let info = jsonValues(await boat(["info", id, "--json"], { quiet: true }))[0];
    const state = String(findKey(info, "state") ?? "");
    if (!/running|ready/i.test(state)) {
      process.stderr.write(`\u001b[2m[remote] resuming boat sandbox ${id} (${state || "unknown state"})\u001b[0m\n`);
      await boat(["resume", id, "--json"], { quiet: true });
      info = jsonValues(await boat(["info", id, "--json"], { quiet: true }))[0];
    }
    await boat(["ssh", id, "true"], { quiet: true });
    const address = addressOf(info);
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
    const type = boatTypeFor(want.memoryBytes, want.cpus, config.maxType);
    const template = loadMachine().providers[name]?.kind === "boat" ? (loadMachine().providers[name] as typeof config).templates?.[want.worktree.repoKey] : undefined;
    const label = `vs ${path.basename(want.worktree.path)} ${want.worktree.key.slice(-10)}`;
    process.stderr.write(`\u001b[2m[remote] creating boat sandbox (${type}${template ? `, from ${template}` : ""})\u001b[0m\n`);
    const out = await boat(["new", "--type", type, "--name", label, "--ttl", String(ttlSeconds), ...(template ? ["--from", template] : []), "--json"], { quiet: true });
    const events = jsonValues(out);
    const ready = events.find((event) => findKey(event, "event") === "ready") ?? events.at(-1);
    const id = findKey(ready, "id");
    if (typeof id !== "string") throw new Error(`boat new did not report a sandbox id: ${out.slice(0, 200)}`);
    return wake(want.worktree, id);
  }

  return {
    name,
    async acquire(want) {
      const known = readState<Sandbox>("boat", want.worktree.key);
      if (known?.host) {
        const box = boxOf(known);
        if (await sshControl(box.ssh, "check")) return box;
        const probe = await sshRun(box.ssh, "true", { timeoutMs: 20_000 });
        if (probe.code === 0) return box;
      }
      if (known) {
        try { return boxOf(await wake(want.worktree, known.id)); } catch (error) {
          process.stderr.write(`\u001b[2m[remote] sandbox ${known.id} is gone (${(error as Error).message}); creating a new one\u001b[0m\n`);
        }
      }
      return boxOf(await create(want));
    },
    async recover(want, failed) {
      await sshControl(failed.ssh, "exit");
      return boxOf(await wake(want.worktree, failed.name));
    },
    async keepAlive(box, want) {
      const known = readState<Sandbox>("boat", want.worktree.key);
      if (known && Date.now() - known.extendedAt < 5 * 60_000) return;
      await runBoat(["extend", box.name, "--ttl", String(ttlSeconds)], { quiet: true });
      if (known) writeState("boat", want.worktree.key, { ...known, extendedAt: Date.now() });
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
