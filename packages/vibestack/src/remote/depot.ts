// The box's depot: content-addressed state every worktree of the box shares,
// on the worktrees' device so it is placed by hard link, never copied. Runs on
// the box. Nothing in it is keyed by a worktree path, so a template carries it
// to new boxes whole.
//
//   <depot>/pnpm-store/                     pnpm's store (npm_config_store_dir)
//   <depot>/turbo/<repoKey>/                Turbo's local cache (TURBO_CACHE_DIR)
//   <depot>/spec/<repoKey>/<slug>/<entry>   spec results; <slug> is the cache directory's worktree path, "/" as "~"
//   <depot>/spec/<repoKey>/ledger.json      what the pool shared with other boxes
//   <depot>/provisioned/<repoKey>.json      what provision installed
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const HOME = os.homedir();
const ROOT = path.join(HOME, ".vibestack");
const DAY_MS = 24 * 60 * 60_000;
const SPEC_KEEP_MS = 30 * DAY_MS;
const TURBO_KEEP_MS = 14 * DAY_MS;
const SPEC_CAP_BYTES = 4 * 1024 ** 3;
const TURBO_CAP_BYTES = 8 * 1024 ** 3;
const SAFE_HOME = /^\/[A-Za-z0-9._/-]+$/;

export interface Depot {
  readonly root: string;
  /** Whether a hard link from the depot reaches the worktree, so pnpm links from its store instead of copying. */
  readonly store: "linked" | "copied";
}

interface Probe extends Depot { readonly home: string; readonly device: number }

/** The paths of one repository's share of the depot. */
export const depotPaths = (depot: Depot, repoKey: string) => ({
  store: path.join(depot.root, "pnpm-store"),
  turbo: path.join(depot.root, "turbo", repoKey),
  pool: path.join(depot.root, "spec", repoKey),
  ledger: path.join(depot.root, "spec", repoKey, "ledger.json"),
  provisioned: path.join(depot.root, "provisioned", `${repoKey}.json`),
});

export type DepotPaths = ReturnType<typeof depotPaths>;

/** A spec cache directory's name in the pool: its worktree-relative path with "/" as "~". */
export const slugOf = (dir: string) => dir.split("/").join("~");

/** The worktree-relative directory a pool slug names; null for one that could leave the worktree or is not a spec cache. */
export function dirOfSlug(slug: string): string | null {
  const parts = slug.split("~");
  const safe = parts.every((part) => part !== "" && part !== "." && part !== ".." && part !== "node_modules" && part !== ".git" && !part.includes("/"));
  return safe && parts.includes(".spec-cache") ? parts.join("/") : null;
}

const unlink = (file: string) => { try { fs.unlinkSync(file); } catch { /* never made */ } };

function links(from: string, toDir: string): boolean {
  const source = path.join(from, `.probe-${process.pid}`);
  const target = path.join(toDir, `.vibestack-depot-probe-${process.pid}`);
  try {
    fs.mkdirSync(from, { recursive: true });
    fs.writeFileSync(source, "");
    fs.linkSync(source, target);
    return true;
  } catch {
    return false;
  } finally {
    unlink(source);
    unlink(target);
  }
}

function readProbe(file: string): Probe | null {
  try {
    const value = JSON.parse(fs.readFileSync(file, "utf8")) as Partial<Probe>;
    if (typeof value.home === "string" && typeof value.root === "string" && typeof value.device === "number" && (value.store === "linked" || value.store === "copied")) {
      return { home: value.home, root: value.root, device: value.device, store: value.store };
    }
  } catch { /* not probed yet */ }
  return null;
}

/**
 * The depot for a worktree: `<home>/.vibestack-depot` (the laptop's home, which
 * boxes mirror) when a hard link from it reaches the worktree's directory, else
 * `<state>/depot`. Probed once per box, laptop home and device; the answer is
 * kept in `<state>/depot.json`.
 */
export function openDepot(home: string, worktree: string, state = ROOT): Depot {
  const parent = path.dirname(worktree);
  const device = fs.statSync(parent).dev;
  const file = path.join(state, "depot.json");
  const known = readProbe(file);
  if (known && known.home === home && known.device === device && fs.existsSync(known.root)) return { root: known.root, store: known.store };
  const wanted = SAFE_HOME.test(home) && path.resolve(home) === home && home !== "/" ? path.join(home, ".vibestack-depot") : null;
  const fallback = path.join(state, "depot");
  const root = wanted && links(wanted, parent) ? wanted : fallback;
  const store = root === wanted || links(fallback, parent) ? "linked" : "copied";
  fs.mkdirSync(state, { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ home, device, root, store } satisfies Probe));
  return { root, store };
}

/** Worktree-relative directories down to `depth` levels below `root` ("" for itself), outside node_modules and .git. */
export function dirsUnder(root: string, depth: number): string[] {
  const out: string[] = [];
  const walk = (rel: string, left: number) => {
    out.push(rel);
    if (left === 0) return;
    let entries: fs.Dirent[];
    try { entries = fs.readdirSync(path.join(root, rel), { withFileTypes: true }); } catch { return; }
    for (const entry of entries) {
      if (entry.isDirectory() && entry.name !== "node_modules" && entry.name !== ".git") walk(rel ? `${rel}/${entry.name}` : entry.name, left - 1);
    }
  };
  walk("", depth);
  return out;
}

/**
 * The machine's shared Turbo remote cache, when any turbo.json in the worktree
 * (three levels deep, outside node_modules) names it: thenetwork's lives in
 * tools/vibestack, not at the root.
 */
function turboCredentials(worktree: string): Record<string, string> {
  let cache: { apiUrl?: unknown; writeToken?: unknown };
  try { cache = JSON.parse(fs.readFileSync(path.join(HOME, ".config", "vibestack", "turbo-cache.json"), "utf8")) as typeof cache; } catch { return {}; }
  const { apiUrl, writeToken } = cache;
  if (typeof apiUrl !== "string" || typeof writeToken !== "string") return {};
  const names = (dir: string) => {
    try {
      return (JSON.parse(fs.readFileSync(path.join(worktree, dir, "turbo.json"), "utf8")) as { remoteCache?: { apiUrl?: unknown } }).remoteCache?.apiUrl === apiUrl;
    } catch { return false; }
  };
  return dirsUnder(worktree, 3).some(names) ? { TURBO_API: apiUrl, TURBO_TOKEN: writeToken } : {};
}

/** The environment every setup, provision and command of the worktree runs with: the depot's stores, the shared Turbo cache, and the pinned Node first on PATH. */
export function depotEnv(want: { readonly depot: Depot; readonly repoKey: string; readonly worktree: string; readonly nodeBin: string; readonly path: string }): Record<string, string> & { PATH: string } {
  const paths = depotPaths(want.depot, want.repoKey);
  return {
    npm_config_store_dir: paths.store,
    TURBO_CACHE_DIR: paths.turbo,
    ...turboCredentials(want.worktree),
    PATH: `${want.nodeBin}:${want.path}`,
  };
}

interface Aged { readonly file: string; readonly bytes: number; readonly mtimeMs: number }

async function filesIn(dir: string): Promise<Aged[]> {
  let entries: fs.Dirent[];
  try { entries = await fs.promises.readdir(dir, { withFileTypes: true }); } catch { return []; }
  const nested = await Promise.all(entries.map(async (entry): Promise<Aged[]> => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return filesIn(file);
    if (!entry.isFile()) return [];
    try {
      const stat = await fs.promises.stat(file);
      return [{ file, bytes: stat.size, mtimeMs: stat.mtimeMs }];
    } catch { return []; }
  }));
  return nested.flat();
}

/** Removes the files `owned` accepts that were untouched for `keepMs`, then the oldest until the rest fit in `capBytes`. */
async function trim(dir: string, now: number, keepMs: number, capBytes: number, owned: (file: string) => boolean): Promise<number> {
  const files = (await filesIn(dir)).filter((f) => owned(f.file)).sort((a, b) => b.mtimeMs - a.mtimeMs);
  let kept = 0;
  let freed = 0;
  for (const f of files) {
    if (now - f.mtimeMs <= keepMs && kept + f.bytes <= capBytes) { kept += f.bytes; continue; }
    try { await fs.promises.rm(f.file, { force: true }); freed += f.bytes; } catch { /* gone */ }
  }
  return freed;
}

/**
 * At most once a day: spec pool entries untouched for 30 days and Turbo
 * artifacts untouched for 14 days go, then the oldest of each repository's
 * share until it fits its cap. Null when it ran within the last day.
 */
export async function gcDepot(root: string, now: number): Promise<{ freedBytes: number } | null> {
  const stamp = path.join(root, "gc-at");
  try { if (now - fs.statSync(stamp).mtimeMs < DAY_MS) return null; } catch { /* never ran */ }
  fs.mkdirSync(root, { recursive: true });
  fs.writeFileSync(stamp, "");
  const repos = async (kind: string) => { try { return await fs.promises.readdir(path.join(root, kind)); } catch { return []; } };
  let freedBytes = 0;
  for (const repo of await repos("spec")) {
    const pool = path.join(root, "spec", repo);
    const entry = (file: string) => path.dirname(path.dirname(file)) === pool && dirOfSlug(path.basename(path.dirname(file))) !== null;
    freedBytes += await trim(pool, now, SPEC_KEEP_MS, SPEC_CAP_BYTES, entry);
  }
  for (const repo of await repos("turbo")) freedBytes += await trim(path.join(root, "turbo", repo), now, TURBO_KEEP_MS, TURBO_CAP_BYTES, () => true);
  return { freedBytes };
}
