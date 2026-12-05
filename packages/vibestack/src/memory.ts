// How much a program may take at once, where something limits memory: a Linux cgroup with a memory.max, such as a
// remote box's run or a container. A program starts once the memory its cgroups have left covers what it is expected
// to take at its peak, beside what the programs already started are still expected to grow by. Expected peaks are
// learned from earlier runs of the same program, so a box that has more room runs more at once, and one that has less
// runs fewer, with no number to set. Where nothing limits memory (macOS, an unconstrained Linux), every lease is
// granted at once and nothing is written.
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const GB = 1024 ** 3;
/** What a program no run has measured yet is expected to take at its peak. */
export const PRIOR_BYTES = 2.5 * GB;
const POLL_MS = 500;
const SAMPLE_MS = 1000;

/** A cgroup level that limits memory: its directory and the smaller of its memory.max and memory.high. */
export interface Level { readonly dir: string; readonly limit: number }

/** A program admitted or waiting: who asked (`owner`), the program once it started (`pid`), and what it is expected to take. */
export interface LeaseRecord { readonly owner: number; readonly pid?: number; readonly key: string; readonly estimate: number }

const read = (file: string): string | undefined => { try { return fs.readFileSync(file, "utf8"); } catch { return undefined; } };

/** Pure. The levels of the cgroup `/proc/self/cgroup` names that limit memory, innermost first; none outside cgroup v2. */
export function limitedLevels(selfCgroup: string, readFile: (file: string) => string | undefined, root = "/sys/fs/cgroup"): Level[] {
  const relative = /^0::(\/.*)$/m.exec(selfCgroup)?.[1];
  if (relative === undefined) return [];
  const levels: Level[] = [];
  for (let dir = path.join(root, relative); dir.startsWith(root) && dir.length >= root.length; dir = path.dirname(dir)) {
    const limits = ["memory.max", "memory.high"].map((name) => Number(readFile(path.join(dir, name))?.trim())).filter(Number.isFinite);
    if (limits.length) levels.push({ dir, limit: Math.min(...limits) });
    if (dir === root) break;
  }
  return levels;
}

/** Pure. What a cgroup holds that the kernel cannot take back: memory.current less its page cache, shared memory kept. */
export function workingSet(current: number, stat: string): number {
  const field = (name: string) => Number(new RegExp(`^${name} (\\d+)$`, "m").exec(stat)?.[1] ?? 0);
  return Math.max(0, current - field("file") + field("shmem"));
}

/** Pure. What a program that peaked at `peaks` before is expected to take: a fifth more, never past the limit; the prior when it never ran. */
export function estimateFor(learned: number | undefined, limit: number): number {
  return Math.min(limit, learned === undefined ? PRIOR_BYTES : learned * 1.2);
}

/** Pure. A program's learned peak after a run that peaked at `peak`: up at once, down a little at a time. */
export function learnedAfter(previous: number | undefined, peak: number): number {
  return Math.round(Math.max(peak, (previous ?? 0) * 0.85));
}

/**
 * Pure. Whether a program expected to take `estimate` may start: when nothing else admitted is running, always (so a
 * program that never fits still runs, alone); otherwise when the room left covers it, what the others are still
 * expected to grow by, and a margin.
 */
export function admits(estimate: number, room: number, owedByOthers: number, margin: number, othersRunning: boolean): boolean {
  return !othersRunning || estimate + owedByOthers + margin <= room;
}

/** Every process's parent and resident memory, from /proc. */
function processTable(): Map<number, { ppid: number; rss: number }> {
  const table = new Map<number, { ppid: number; rss: number }>();
  let names: string[];
  try { names = fs.readdirSync("/proc"); } catch { return table; }
  const page = 4096;
  for (const name of names) {
    if (!/^\d+$/.test(name)) continue;
    const stat = read(`/proc/${name}/stat`);
    const statm = read(`/proc/${name}/statm`);
    if (!stat || !statm) continue;
    const ppid = Number(stat.slice(stat.lastIndexOf(")") + 2).split(" ")[1]);
    table.set(Number(name), { ppid, rss: Number(statm.split(" ")[1]) * page });
  }
  return table;
}

/** Pure. The resident memory of `pid` and everything under it. */
export function treeRss(pid: number, table: ReadonlyMap<number, { ppid: number; rss: number }>): number {
  let total = 0;
  const pending = [pid];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    total += table.get(next)?.rss ?? 0;
    for (const [child, info] of table) if (info.ppid === next) pending.push(child);
  }
  return total;
}

/** Pure. Whether `ancestor` is `pid` or above it. */
export function descendsFrom(pid: number, ancestor: number, table: ReadonlyMap<number, { ppid: number; rss: number }>): boolean {
  for (let at: number | undefined = pid, hops = 0; at && hops < 512; at = table.get(at)?.ppid, hops++) if (at === ancestor) return true;
  return false;
}

const alive = (pid: number) => { try { process.kill(pid, 0); return true; } catch (error) { return (error as NodeJS.ErrnoException).code === "EPERM"; } };

interface Domain { readonly levels: readonly Level[]; readonly leases: string; readonly peaks: string }

let cachedDomain: Domain | null | undefined;
function domain(): Domain | null {
  if (cachedDomain !== undefined) return cachedDomain;
  const levels = process.platform === "linux" ? limitedLevels(read("/proc/self/cgroup") ?? "", read) : [];
  if (!levels.length) return (cachedDomain = null);
  const base = path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"), "vibestack", "memory");
  const outermost = createHash("sha256").update(levels.at(-1)!.dir).digest("hex").slice(0, 16);
  return (cachedDomain = { levels, leases: path.join(base, "leases", outermost), peaks: path.join(base, "peaks.json") });
}

/** The memory left at the tightest of the domain's levels. */
function room(levels: readonly Level[]): number {
  return Math.min(...levels.map((level) => {
    const current = Number(read(path.join(level.dir, "memory.current"))?.trim());
    return Number.isFinite(current) ? level.limit - workingSet(current, read(path.join(level.dir, "memory.stat")) ?? "") : level.limit;
  }));
}

function readPeaks(file: string): Record<string, number> {
  try { return JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, number>; } catch { return {}; }
}

function writeAtomic(file: string, body: string) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const scratch = `${file}.${process.pid}.${Math.random().toString(36).slice(2, 8)}`;
  fs.writeFileSync(scratch, body);
  fs.renameSync(scratch, file);
}

function liveLeases(dir: string): Array<LeaseRecord & { file: string }> {
  let names: string[];
  try { names = fs.readdirSync(dir); } catch { return []; }
  return names.filter((name) => name.endsWith(".json")).flatMap((name) => {
    const file = path.join(dir, name);
    try {
      const record = JSON.parse(fs.readFileSync(file, "utf8")) as LeaseRecord;
      if (alive(record.owner)) return [{ ...record, file }];
      fs.rmSync(file, { force: true });
    } catch { /* being written or removed */ }
    return [];
  });
}

/** Whether something limits this process's memory, so leases are taken at all. */
export const memoryLimited = (): boolean => domain() !== null;

/** Pure. The environment a turbo run's tasks start with where memory is limited: `preload` imported into each Node process. */
export function withPreload(env: NodeJS.ProcessEnv, preload: string): NodeJS.ProcessEnv {
  return { ...env, NODE_OPTIONS: [env.NODE_OPTIONS, `--import=${preload}`].filter(Boolean).join(" ") };
}

/** Pure. The name a turbo task's memory is learned under: its package and script, as `pnpm run <script>` in its directory runs it. */
export function taskKey(cwd: string, argv: readonly string[], readFile = (file: string) => fs.readFileSync(file, "utf8")): string {
  let name = path.basename(cwd);
  try { name = (JSON.parse(readFile(path.join(cwd, "package.json"))) as { name?: string }).name ?? name; } catch { /* no manifest */ }
  const run = argv.indexOf("run");
  const script = argv.slice(run < 0 ? 2 : run + 1).find((arg) => !arg.startsWith("-")) ?? "";
  return `${name}#${script}`;
}

export interface Lease {
  /** Ties the lease to the program it admitted, whose memory it then measures. */
  track(pid: number | undefined): void;
  /** Ends the lease and learns the program's peak. */
  release(): void;
}

const GRANTED: Lease = { track() {}, release() {} };

/**
 * Waits until a program known as `key` may start where memory is limited, then holds its place until `release`.
 * Resolves at once where nothing limits memory, or when `signal` aborts.
 */
export async function lease(key: string, signal?: AbortSignal): Promise<Lease> {
  const where = domain();
  if (!where) return GRANTED;
  const limit = Math.min(...where.levels.map((level) => level.limit));
  const estimate = estimateFor(readPeaks(where.peaks)[key], limit);
  const margin = Math.max(512 * 1024 ** 2, limit * 0.05);
  const file = path.join(where.leases, `${process.pid}-${Math.random().toString(36).slice(2, 10)}.json`);
  for (;;) {
    if (signal?.aborted) return GRANTED;
    const table = processTable();
    const others = liveLeases(where.leases).filter((other) => other.file !== file && !(other.pid && descendsFrom(process.pid, other.pid, table)));
    const owed = others.reduce((sum, other) => sum + Math.max(0, other.estimate - (other.pid ? treeRss(other.pid, table) : 0)), 0);
    if (admits(estimate, room(where.levels), owed, margin, others.length > 0)) break;
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
  let record: LeaseRecord = { owner: process.pid, key, estimate };
  writeAtomic(file, JSON.stringify(record));
  let peak = 0;
  let sampler: NodeJS.Timeout | undefined;
  return {
    track(pid) {
      if (!pid) return;
      record = { ...record, pid };
      writeAtomic(file, JSON.stringify(record));
      const sample = () => { peak = Math.max(peak, treeRss(pid, processTable())); };
      sample();
      sampler = setInterval(sample, SAMPLE_MS);
      sampler.unref();
    },
    release() {
      if (sampler) clearInterval(sampler);
      fs.rmSync(file, { force: true });
      if (!peak) return;
      try {
        const peaks = readPeaks(where.peaks);
        writeAtomic(where.peaks, JSON.stringify({ ...peaks, [key]: learnedAfter(peaks[key], peak) }));
      } catch { /* a peak not learned is learned next time */ }
    },
  };
}
