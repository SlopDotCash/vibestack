// How much a program may take at once, where something limits memory: a Linux cgroup with a memory.max, such as a
// remote box's run or a container. A program starts once the memory its cgroups have left covers what it is expected
// to take at its peak, beside what the programs already started are still expected to grow by. Expected peaks are
// learned from earlier runs of the same program, so a box that has more room runs more at once, and one that has less
// runs fewer, with no number to set. Where nothing limits memory (macOS, an unconstrained Linux), every lease is
// granted at once and nothing is written.
import { createHash } from "node:crypto";
import { addAbortListener } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { workingSet } from "./remote/project.ts";

export { workingSet };

const GB = 1024 ** 3;
/** What a program no run has measured yet is expected to take at its peak. */
export const PRIOR_BYTES = 2.5 * GB;
const SAMPLE_MS = 1000;
const MAX_PEAK_ENTRIES = 512;
const ADMIT_LOCK_WAIT_MS = 20;
const ADMIT_LOCK_MAX_WAIT_MS = 2_000;

/** A cgroup level that limits memory: its directory and the smaller of its memory.max and memory.high. */
export interface Level { readonly dir: string; readonly limit: number }


const read = (file: string): string | undefined => { try { return fs.readFileSync(file, "utf8"); } catch { return undefined; } };

/** Write a file whole or not at all: to a file of its own beside it, then renamed into place. */
export function writeWhole(file: string, text: string | Uint8Array, options?: { mode?: number }) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`;
  try {
    fs.writeFileSync(temporary, text, options?.mode !== undefined ? { mode: options.mode } : undefined);
    if (options?.mode !== undefined) {
      try { fs.chmodSync(temporary, options.mode); } catch { /* ignore on platforms without POSIX modes */ }
    }
    fs.renameSync(temporary, file);
  } finally {
    fs.rmSync(temporary, { force: true });
  }
}

/** Whether a process with id `pid` is still running (`EPERM` counts as alive: another user's live process). */
export function isPidAlive(pid: number): boolean {
  if (!Number.isSafeInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "EPERM";
  }
}

/**
 * Take `file` as a lock held by this process, taking over one whose holder has ended; returns what releases it, or the
 * holder's process id when a running process holds it.
 */
export function tryLock(file: string): (() => void) | number {
  const holderOf = (lock: string) => { try { return parseInt(fs.readFileSync(lock, "utf8"), 10); } catch { return NaN; } };
  const releaseOwned = (ino?: bigint) => () => {
    try {
      if (ino !== undefined) {
        const cur = fs.lstatSync(file, { bigint: true, throwIfNoEntry: false });
        if (!cur || cur.ino !== ino) return;
      }
      fs.rmSync(file, { force: true });
    } catch { /* ignore */ }
  };
  let useOpenExcl = false;
  for (let attempt = 0; attempt < 8; attempt++) {
    if (!useOpenExcl) {
      const tmp = `${file}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`;
      try {
        fs.writeFileSync(tmp, `${process.pid}\n`);
        const ino = fs.lstatSync(tmp, { bigint: true }).ino;
        fs.linkSync(tmp, file);
        return releaseOwned(ino);
      } catch (e) {
        const code = (e as NodeJS.ErrnoException).code;
        if (code === "EPERM" || code === "ENOTSUP" || code === "EXDEV") {
          useOpenExcl = true;
          continue;
        }
        if (code !== "EEXIST") throw e;
      } finally {
        fs.rmSync(tmp, { force: true });
      }
    } else {
      try {
        const fd = fs.openSync(file, fs.constants.O_CREAT | fs.constants.O_EXCL | fs.constants.O_WRONLY, 0o600);
        let ino: bigint | undefined;
        try {
          fs.writeSync(fd, `${process.pid}\n`);
          ino = fs.fstatSync(fd, { bigint: true }).ino;
        } finally {
          fs.closeSync(fd);
        }
        return releaseOwned(ino);
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
      }
    }
    const holder = holderOf(file);
    if (isPidAlive(holder)) return holder;
    if (Number.isNaN(holder)) {
      const stat = fs.lstatSync(file, { throwIfNoEntry: false });
      if (!stat) continue;
      if (Date.now() - stat.mtimeMs < 2000) return process.pid;
    }
    const stale = `${file}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.stale`;
    try { fs.renameSync(file, stale); } catch { continue; }
    const moved = holderOf(stale);
    if (isPidAlive(moved)) {
      try { fs.linkSync(stale, file); } catch { /* taken again in the meantime */ }
      fs.rmSync(stale, { force: true });
      return moved;
    }
    fs.rmSync(stale, { force: true });
  }
  const finalHolder = holderOf(file);
  return isPidAlive(finalHolder) ? finalHolder : -1;
}

const stripTrailingSlash = (dir: string) => (dir.length > 1 ? dir.replace(/\/+$/, "") : dir);

/** Pure. The levels of the cgroup `/proc/self/cgroup` names that limit memory, innermost first; none outside cgroup v2. */
export function limitedLevels(selfCgroup: string, readFile: (file: string) => string | undefined, root = "/sys/fs/cgroup"): Level[] {
  const relative = /^0::(\/.*)$/m.exec(selfCgroup)?.[1];
  if (relative === undefined) return [];
  const normRoot = stripTrailingSlash(root);
  const start = stripTrailingSlash(path.join(normRoot, relative));
  const levels: Level[] = [];
  for (let dir = start; dir === normRoot || dir.startsWith(normRoot === "/" ? "/" : `${normRoot}/`); dir = path.dirname(dir)) {
    const limits = ["memory.max", "memory.high"].map((name) => Number(readFile(path.join(dir, name))?.trim())).filter(Number.isFinite);
    if (limits.length) levels.push({ dir, limit: Math.min(...limits) });
    if (dir === normRoot) break;
  }
  return levels;
}


/** Pure. What a program that peaked at `peaks` before is expected to take: a fifth more, never past the limit; the prior when it never ran. */
export function estimateFor(learned: number | undefined, limit: number): number {
  return Math.min(limit, learned === undefined ? PRIOR_BYTES : learned * 1.2);
}

/** Pure. A program's learned peak after a run that peaked at `peak`: up at once, down a little at a time. */
export function learnedAfter(previous: number | undefined, peak: number): number {
  return Math.round(Math.max(peak, (previous ?? 0) * 0.85));
}

/** Pure. Parse PPid and VmRSS (bytes) from `/proc/<pid>/status`. */
export function parseProcStatus(status: string): { ppid: number; rss: number } | undefined {
  const ppidMatch = /^PPid:\s+(\d+)/m.exec(status);
  if (!ppidMatch) return undefined;
  const rssMatch = /^VmRSS:\s+(\d+)\s+kB/m.exec(status);
  return { ppid: Number(ppidMatch[1]), rss: rssMatch ? Number(rssMatch[1]) * 1024 : 0 };
}

/** Every process's parent and resident memory, from /proc. */
function processTable(): Map<number, { ppid: number; rss: number }> {
  const table = new Map<number, { ppid: number; rss: number }>();
  let names: string[];
  try { names = fs.readdirSync("/proc"); } catch { return table; }
  for (const name of names) {
    if (!/^\d+$/.test(name)) continue;
    const parsed = parseProcStatus(read(`/proc/${name}/status`) ?? "");
    if (parsed) table.set(Number(name), parsed);
  }
  return table;
}

/** Pure. The resident memory of `pid` and everything under it. */
export function treeRss(pid: number, table: ReadonlyMap<number, { ppid: number; rss: number }>): number {
  const children = new Map<number, number[]>();
  for (const [child, info] of table) {
    const list = children.get(info.ppid);
    if (list) list.push(child);
    else children.set(info.ppid, [child]);
  }
  let total = 0;
  const visited = new Set<number>();
  const pending = [pid];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    if (visited.has(next)) continue;
    visited.add(next);
    total += table.get(next)?.rss ?? 0;
    for (const child of children.get(next) ?? []) pending.push(child);
  }
  return total;
}

/** Pure. Whether `ancestor` is `pid` or above it. */
export function descendsFrom(pid: number, ancestor: number, table: ReadonlyMap<number, { ppid: number; rss: number }>): boolean {
  for (let at: number | undefined = pid, hops = 0; at && hops < 512; at = table.get(at)?.ppid, hops++) if (at === ancestor) return true;
  return false;
}

/**
 * Pure. The resident memory of `pid` and everything under it, read only along its tree: each process's children from
 * `/proc/<pid>/task/<tid>/children`.
 */
export function subtreeRss(pid: number, readFile: (file: string) => string | undefined, list: (dir: string) => string[] | undefined): number {
  let total = 0;
  const visited = new Set<number>();
  const pending = [pid];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    if (visited.has(next)) continue;
    visited.add(next);
    const status = parseProcStatus(readFile(`/proc/${next}/status`) ?? "");
    if (!status) continue;
    total += status.rss;
    for (const tid of list(`/proc/${next}/task`) ?? []) {
      for (const child of (readFile(`/proc/${next}/task/${tid}/children`) ?? "").trim().split(/\s+/)) if (child) pending.push(Number(child));
    }
  }
  return total;
}

const listDir = (dir: string): string[] | undefined => { try { return fs.readdirSync(dir); } catch { return undefined; } };

/** Whether the kernel lists each thread's children, so a tree is read along itself rather than from every process. */
const LISTS_CHILDREN = process.platform === "linux" && read(`/proc/self/task/${process.pid}/children`) !== undefined;

/** What `pid`'s tree holds now. */
const residentTree = (pid: number): number => (LISTS_CHILDREN ? subtreeRss(pid, read, listDir) : treeRss(pid, processTable()));

/** Pure. A process's start time, in clock ticks since boot, from its `/proc/<pid>/stat`; with the boot, it names one process for good. */
export function startTimeOf(stat: string | undefined): string | undefined {
  if (!stat) return undefined;
  return stat.slice(stat.lastIndexOf(")") + 2).split(" ")[19];
}

/** The process and every process above it. */
function chainOf(pid: number): number[] {
  const chain: number[] = [];
  for (let at = pid, hops = 0; at > 0 && hops < 512; hops++) {
    chain.push(at);
    const parent = parseProcStatus(read(`/proc/${at}/status`) ?? "")?.ppid;
    if (!parent) break;
    at = parent;
  }
  return chain;
}

const BOOT = (read("/proc/sys/kernel/random/boot_id") ?? "").trim();

/**
 * A program admitted or asking, as every other program that asks sees it. `owner` took it, and `started` and `boot` name
 * that process so a reused process id is not mistaken for it; `chain` is the owner and every process above it, so a
 * lease whose program is above another's owner holds that lease within it; `cgroup` is the owner's innermost limiting
 * cgroup. A lease `waiting` is not admitted yet, and `seen` says when it last asked. Once its program started, `pid` is
 * that program, and `rss` and `peak` what its tree holds now and held at most.
 */
export interface LeaseRecord {
  readonly owner: number;
  readonly started: string;
  readonly boot: string;
  readonly key: string;
  readonly estimate: number;
  readonly cgroup: string;
  readonly chain: readonly number[];
  readonly since: number;
  readonly waiting?: true;
  readonly seen?: number;
  readonly pid?: number;
  readonly rss?: number;
  readonly peak?: number;
}

/** A lease asking for room: its estimate, its owner's chain, when it first asked and its file, which breaks ties in that order. */
export interface Asking { readonly estimate: number; readonly chain: readonly number[]; readonly since: number; readonly file: string }

/** A waiting lease that has not asked again for this long has stopped asking: its owner is stuck or about to end. */
export const STALE_WAITER_MS = 10_000;

/** Pure. The margin kept free at a level: a twentieth of its limit, at least half a gigabyte. */
export const marginAt = (limit: number) => Math.max(512 * 1024 ** 2, limit * 0.05);

/**
 * Pure. Whether `me` may start now, beside `leases` (mine among them or not), given what each of my limiting cgroup
 * levels has left (`room`, innermost first).
 *
 * A lease whose program holds another lease within its tree (a turbo task whose `vibestack check` asks for each program)
 * is accounted by those leases, the finer ones, and one whose only leases within wait is not growing. A lease above me is
 * mine to be within. Every other admitted lease is expected to grow by what it was estimated beyond what its tree holds.
 *
 * Programs ask in turn: when nothing admitted runs in my innermost cgroup and no one there asked before me, I start,
 * fitting or not, so a program that never fits still runs, alone, and the box's own admission bounds a run against the
 * others. Otherwise I start when, at every level, the room left covers me, what the leases there may still grow by, the
 * one that has waited longest there (so a large program is not passed over forever), and the margin.
 */
export function admitsNow(me: Asking, leases: readonly (LeaseRecord & { file: string })[], levels: readonly (Level & { room: number })[], now: number): boolean {
  const others = leases.filter((lease) => lease.file !== me.file && !(lease.pid !== undefined && me.chain.includes(lease.pid)));
  const within = (outer: LeaseRecord & { file: string }) => outer.pid !== undefined
    && leases.some((inner) => inner.file !== outer.file && inner.file !== me.file && inner.chain.includes(outer.pid!));
  const running = others.filter((lease) => !lease.waiting && !within(lease));
  const before = (lease: LeaseRecord & { file: string }) => lease.since < me.since || (lease.since === me.since && lease.file < me.file);
  const ahead = others
    .filter((lease) => lease.waiting && now - (lease.seen ?? lease.since) < STALE_WAITER_MS && before(lease))
    .sort((a, b) => a.since - b.since || (a.file < b.file ? -1 : 1));
  const under = (lease: LeaseRecord, level: Level) => lease.cgroup === level.dir || lease.cgroup.startsWith(`${level.dir}/`);
  const innermost = levels[0];
  if (!innermost) return true;
  if (!running.some((lease) => under(lease, innermost)) && !ahead.some((lease) => under(lease, innermost))) return true;
  return levels.every((level) => {
    const owed = running.filter((lease) => under(lease, level)).reduce((sum, lease) => sum + Math.max(0, lease.estimate - (lease.rss ?? 0)), 0);
    const longest = ahead.find((lease) => under(lease, level))?.estimate ?? 0;
    return me.estimate + owed + longest + marginAt(level.limit) <= level.room;
  });
}

/** Pure. How long a waiting lease sleeps before asking again: longer the more wait, so many waiters do not crowd /proc and the lease files. */
export const pollDelay = (waiting: number) => Math.min(5_000, 500 + 50 * waiting);

interface Domain { readonly levels: readonly Level[]; readonly leases: string; readonly peaks: string }

/** The variable that says where learned peaks and leases are kept, which a turbo task's preload sets from its address. */
export const MEMORY_DIR = "VIBESTACK_MEMORY_DIR";

/** Where learned peaks and leases are kept: `VIBESTACK_MEMORY_DIR`, or vibestack's part of the cache. */
export const memoryDir = (): string =>
  process.env[MEMORY_DIR] || path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"), "vibestack", "memory");

let cachedDomain: Domain | null | undefined;
function domain(): Domain | null {
  if (cachedDomain !== undefined) return cachedDomain;
  const levels = process.platform === "linux" ? limitedLevels(read("/proc/self/cgroup") ?? "", read) : [];
  if (!levels.length) return (cachedDomain = null);
  const base = memoryDir();
  const boot = `boot-${createHash("sha256").update(BOOT).digest("hex").slice(0, 12)}`;
  // Leases live only as long as the boot that took them: those of an earlier boot, or of a template this box started
  // from, are gone with their processes.
  for (const name of listDir(path.join(base, "leases")) ?? []) {
    if (name !== boot) fs.rmSync(path.join(base, "leases", name), { recursive: true, force: true });
  }
  const outermost = createHash("sha256").update(levels.at(-1)!.dir).digest("hex").slice(0, 16);
  return (cachedDomain = { levels, leases: path.join(base, "leases", boot, outermost), peaks: path.join(base, "peaks.json") });
}

/** What a level has left: its limit less what its processes hold that the kernel cannot take back. */
function roomAt(level: Level): number {
  const current = Number(read(path.join(level.dir, "memory.current"))?.trim());
  return Number.isFinite(current) ? level.limit - workingSet(current, read(path.join(level.dir, "memory.stat")) ?? "") : level.limit;
}

/** Whether the process a lease names is the one that took it. */
const holds = (record: LeaseRecord) =>
  record.boot === BOOT && record.started !== undefined && startTimeOf(read(`/proc/${record.owner}/stat`)) === record.started;

/** The leases whose owners still run; those of ended owners are removed, and the peak their program reached is learned. */
function liveLeases(where: Domain): Array<LeaseRecord & { file: string }> {
  return (listDir(where.leases) ?? []).filter((name) => name.endsWith(".json")).flatMap((name) => {
    const file = path.join(where.leases, name);
    let record: LeaseRecord;
    try { record = JSON.parse(fs.readFileSync(file, "utf8")) as LeaseRecord; } catch { return []; }
    if (record && typeof record === "object" && Array.isArray(record.chain) && holds(record)) return [{ ...record, file }];
    fs.rmSync(file, { force: true });
    // An owner killed with its program never released; what its program reached is still worth learning.
    if (record?.peak && record.key) try { writePeakLocked(where.peaks, record.key, record.peak); } catch { /* learned next time */ }
    return [];
  });
}

/** Whether something limits this process's memory, so leases are taken at all. */
export const memoryLimited = (): boolean => domain() !== null;

/** Pure. The environment a turbo run's tasks start with where memory is limited: `preload` imported into each task's first Node process. */
export function withPreload(env: NodeJS.ProcessEnv, preload: string): NodeJS.ProcessEnv {
  return { ...env, NODE_OPTIONS: [env.NODE_OPTIONS, `--import=${preload}`].filter(Boolean).join(" ") };
}

/** Pure. `NODE_OPTIONS` without the import of the module at `url`, so the processes a task starts do not load it again. */
export function withoutPreload(options: string | undefined, url: string): string | undefined {
  const path = (specifier: string) => { try { return new URL(specifier).pathname; } catch { return specifier; } };
  const kept = (options ?? "").split(/\s+/).filter((option) => option && !(option.startsWith("--import=") && path(option.slice("--import=".length)) === path(url)));
  return kept.length ? kept.join(" ") : undefined;
}

/** Pure. The name a turbo task's memory is learned under: the directory it runs in and its script, as `pnpm run <script>` there runs it. */
export function taskKey(cwd: string, argv: readonly string[]): string {
  const run = argv.indexOf("run");
  const script = argv.slice(run < 0 ? 2 : run + 1).find((arg) => !arg.startsWith("-")) ?? "";
  return `${cwd}#${script}`;
}

export interface Lease {
  /** Ties the lease to the program it admitted, whose memory it then measures. */
  track(pid: number | undefined): void;
  /** Ends the lease and learns the program's peak. */
  release(): void;
}

const GRANTED: Lease = { track() {}, release() {} };

/** A lease this process holds on a started program, with what it measured. */
interface Holding { readonly file: string; record: LeaseRecord; peak: number; written: number }
const holdings = new Set<Holding>();
let sampler: NodeJS.Timeout | undefined;

/** Measures one program's tree, and writes what it holds where the others read it when that moved or a while passed. */
function sample(holding: Holding) {
  if (holding.record.pid === undefined) return;
  const rss = residentTree(holding.record.pid);
  holding.peak = Math.max(holding.peak, rss);
  const now = Date.now();
  if (Math.abs(rss - (holding.record.rss ?? 0)) < 64 * 1024 ** 2 && now - holding.written < 5_000) return;
  holding.record = { ...holding.record, rss, peak: holding.peak };
  holding.written = now;
  try { writeWhole(holding.file, JSON.stringify(holding.record)); } catch { /* read again next second */ }
}

/**
 * Waits until a program known as `key` may start where memory is limited, then holds its place until `release`.
 * Resolves at once where nothing limits memory, or when `signal` aborts.
 */
export async function lease(key: string, signal?: AbortSignal): Promise<Lease> {
  const where = domain();
  if (!where) return GRANTED;
  const limit = Math.min(...where.levels.map((level) => level.limit));
  const estimate = estimateFor(readPeaks(where.peaks)[key], limit);
  const file = path.join(where.leases, `${process.pid}-${Math.random().toString(36).slice(2, 10)}.json`);
  const since = Date.now();
  const asking: Asking = { estimate, chain: chainOf(process.pid), since, file };
  let record: LeaseRecord = {
    owner: process.pid, started: startTimeOf(read(`/proc/${process.pid}/stat`)) ?? "", boot: BOOT, key, estimate,
    cgroup: where.levels[0]!.dir, chain: asking.chain, since, waiting: true, seen: since,
  };
  let waiting = 0;
  for (;;) {
    if (signal?.aborted) break;
    const admitted = await withAdmitLock(where.leases, signal, () => {
      if (signal?.aborted) return false;
      const now = Date.now();
      const leases = liveLeases(where);
      waiting = leases.filter((other) => other.waiting).length;
      const levels = where.levels.map((level) => ({ ...level, room: roomAt(level) }));
      if (admitsNow(asking, leases, levels, now)) {
        const { waiting: _, seen: __, ...admitted } = record;
        record = admitted;
      } else {
        record = { ...record, seen: now };
      }
      writeWhole(file, JSON.stringify(record));
      return !record.waiting;
    });
    if (admitted || signal?.aborted) break;
    await sleepAbortable(pollDelay(waiting), signal);
  }
  if (signal?.aborted) {
    fs.rmSync(file, { force: true });
    return GRANTED;
  }
  const holding: Holding = { file, record, peak: 0, written: Date.now() };
  let released = false;
  return {
    track(pid) {
      if (!pid || released) return;
      holding.record = { ...holding.record, pid };
      holding.written = 0;
      holdings.add(holding);
      sample(holding);
      sampler ??= setInterval(() => { for (const held of holdings) sample(held); }, SAMPLE_MS).unref();
    },
    release() {
      if (released) return;
      released = true;
      holdings.delete(holding);
      if (!holdings.size && sampler) { clearInterval(sampler); sampler = undefined; }
      fs.rmSync(file, { force: true });
      if (!holding.peak) return;
      try { writePeakLocked(where.peaks, key, holding.peak); } catch { /* a peak not learned is learned next time */ }
    },
  };
}

function readPeaks(file: string): Record<string, number> {
  try {
    const parsed: unknown = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: Record<string, number> = Object.create(null) as Record<string, number>;
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === "number" && Number.isFinite(v) && v > 0) out[k] = v;
    }
    return out;
  } catch {
    return Object.create(null) as Record<string, number>;
  }
}

function sleepAbortable(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) return Promise.resolve();
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      sub?.[Symbol.dispose]();
      resolve();
    }, ms);
    const sub = signal && addAbortListener(signal, () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

async function withAdmitLock<T>(dir: string, signal: AbortSignal | undefined, fn: () => T): Promise<T> {
  fs.mkdirSync(dir, { recursive: true });
  const lockFile = path.join(dir, ".admit.lock");
  const deadline = Date.now() + ADMIT_LOCK_MAX_WAIT_MS;
  let release: (() => void) | undefined;
  while (!signal?.aborted) {
    const taken = tryLock(lockFile);
    if (typeof taken === "function") {
      release = taken;
      break;
    }
    if (Date.now() >= deadline) break;
    await sleepAbortable(ADMIT_LOCK_WAIT_MS + Math.floor(Math.random() * 15), signal);
  }
  try {
    return fn();
  } finally {
    release?.();
  }
}

function sleepBrief(ms: number) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}


function writePeakLocked(peaksFile: string, key: string, peak: number) {
  fs.mkdirSync(path.dirname(peaksFile), { recursive: true });
  const lockFile = `${peaksFile}.lock`;
  let release: (() => void) | undefined;
  for (const delay of [0, 5, 10, 20, 40]) {
    if (delay > 0) sleepBrief(delay);
    const taken = tryLock(lockFile);
    if (typeof taken === "function") {
      release = taken;
      break;
    }
  }
  if (!release) return;
  try {
    const peaks = readPeaks(peaksFile);
    const updated: Record<string, number> = { ...peaks, [key]: learnedAfter(peaks[key], peak) };
    const keys = Object.keys(updated);
    if (keys.length > MAX_PEAK_ENTRIES) {
      for (const staleKey of keys.slice(0, keys.length - MAX_PEAK_ENTRIES)) {
        if (staleKey !== key) delete updated[staleKey];
      }
    }
    writeWhole(peaksFile, JSON.stringify(updated));
  } finally {
    release();
  }
}

