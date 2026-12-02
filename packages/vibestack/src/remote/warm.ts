// The depot's spec pool: every spec result one worktree of a repository
// computed, placed by hard link in every other worktree of the box before its
// command runs. Spec cache directories are found, not configured: each
// `.spec-cache` (and its subdirectories) outside node_modules. Entry files are
// named by what decides them and written whole by rename, so one inode can sit
// in many directories; only names that look like entries ever move. Runs on the box.
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { depotPaths, dirOfSlug, dirsUnder, slugOf, type Depot, type DepotPaths } from "./depot.ts";
import { withLock } from "./lock.ts";
import { emptyLedger, exchange, type Ledger, type PackRef, type PackRemote } from "./packs.ts";

const HARVEST_MS = 5 * 60_000;
const SPEC_CACHE = ".spec-cache";
const SPEC_DEPTH = 4;
const SPEC_SUBDIR_DEPTH = 3;
/** Loose on purpose: this module places entry files and never reads what they mean. */
const ENTRY_FILE = /^[a-z]+-(?:.*-)?[0-9a-f]{24}\.json\.(?:zst|gz)$/;

/** What the pool did for one run; kept in its RunRecord. */
export interface WarmReport {
  readonly seeded: number;
  readonly harvested: number;
  readonly pulled: number;
  readonly pulledBytes: number;
  readonly pushed: number;
  readonly pushedBytes: number;
  readonly rejected: number;
  readonly store: "linked" | "copied";
}

const entriesIn = (dir: string) => { try { return fs.readdirSync(dir).filter((name) => ENTRY_FILE.test(name)); } catch { return []; } };
const namesIn = (dir: string) => { try { return new Set(fs.readdirSync(dir)); } catch { return new Set<string>(); } };

/** Puts `from` at `to`: a hard link, or a copy across devices. False when `to` was already there or `from` vanished. */
function place(from: string, to: string): boolean {
  try {
    fs.linkSync(from, to);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EXDEV") return false;
    try { fs.copyFileSync(from, to, fs.constants.COPYFILE_EXCL); return true; } catch { return false; }
  }
}

/** Links each pool entry a worktree's spec cache directories lack, creating the directories a new worktree has not made yet. Returns how many it placed. */
export function seedPool(pool: string, worktree: string): number {
  let seeded = 0;
  for (const slug of namesIn(pool)) {
    const dir = dirOfSlug(slug);
    const names = dir ? entriesIn(path.join(pool, slug)) : [];
    if (!dir || names.length === 0) continue;
    const to = path.join(worktree, dir);
    try { fs.mkdirSync(to, { recursive: true }); } catch { continue; }
    const have = namesIn(to);
    for (const name of names) if (!have.has(name) && place(path.join(pool, slug, name), path.join(to, name))) seeded++;
  }
  return seeded;
}

/** The worktree's spec cache directories, worktree-relative: every `.spec-cache` down to SPEC_DEPTH, and its subdirectories. */
function specDirs(worktree: string): string[] {
  const found = new Set<string>();
  for (const dir of dirsUnder(worktree, SPEC_DEPTH)) {
    if (path.basename(dir) !== SPEC_CACHE) continue;
    for (const sub of dirsUnder(path.join(worktree, dir), SPEC_SUBDIR_DEPTH)) found.add(sub ? `${dir}/${sub}` : dir);
  }
  return [...found];
}

function parseLedger(value: unknown): Ledger {
  if (typeof value !== "object" || value === null) return emptyLedger;
  const { imported, published, fresh } = value as Record<string, unknown>;
  const isRef = (ref: unknown) => typeof ref === "object" && ref !== null && typeof (ref as PackRef).sha256 === "string" && typeof (ref as PackRef).bytes === "number"
    && typeof (ref as PackRef).entries === "number" && typeof (ref as PackRef).at === "string";
  if (typeof imported !== "object" || imported === null || Array.isArray(imported) || !Object.values(imported).every((at) => typeof at === "string")) return emptyLedger;
  if (!Array.isArray(published) || !published.every(isRef) || !Array.isArray(fresh) || !fresh.every((item) => typeof item === "string")) return emptyLedger;
  return { imported: imported as Record<string, string>, published: published as PackRef[], fresh: fresh as string[] };
}

function readLedger(file: string): Ledger {
  try { return parseLedger(JSON.parse(fs.readFileSync(file, "utf8"))); } catch { return emptyLedger; }
}

/** Rewrites the ledger under its lock: every worktree of the box harvests into it. */
function updateLedger(file: string, change: (ledger: Ledger) => Ledger): Promise<void> {
  return withLock(`${file}.lock`, () => {
    fs.writeFileSync(`${file}.${process.pid}`, JSON.stringify(change(readLedger(file))));
    fs.renameSync(`${file}.${process.pid}`, file);
  });
}

/** Links the worktree's entries the pool lacks into it and records them as fresh in the ledger. Returns how many were new. */
export async function harvest(paths: DepotPaths, worktree: string): Promise<number> {
  const fresh: string[] = [];
  for (const dir of specDirs(worktree)) {
    const names = entriesIn(path.join(worktree, dir));
    if (names.length === 0) continue;
    const slug = slugOf(dir);
    const to = path.join(paths.pool, slug);
    fs.mkdirSync(to, { recursive: true });
    const have = namesIn(to);
    for (const name of names) if (!have.has(name) && place(path.join(worktree, dir, name), path.join(to, name))) fresh.push(`${slug}/${name}`);
  }
  if (fresh.length) await updateLedger(paths.ledger, (ledger) => ({ ...ledger, fresh: [...ledger.fresh, ...fresh] }));
  return fresh.length;
}

/** Boxes share packs only with boxes that compute the same keys: same OS release, architecture and Node. */
function platformClass(node: string): string {
  let release = "";
  try { release = fs.readFileSync("/etc/os-release", "utf8"); } catch { /* not Linux */ }
  const field = (name: string) => release.match(new RegExp(`^${name}="?([^"\\n]*)"?$`, "m"))?.[1] ?? "";
  return createHash("sha256").update([field("ID") || os.platform(), field("VERSION_ID"), os.arch(), node].join("\0")).digest("hex").slice(0, 16);
}

export interface WarmWant {
  readonly depot: Depot;
  readonly repoKey: string;
  readonly worktree: string;
  /** The exact Node the commands run with. */
  readonly node: string;
  readonly packs: PackRemote | null;
  /** How many entries seedPool placed before the command. */
  readonly seeded: number;
  readonly say: (text: string) => void;
}

/**
 * Runs for as long as `child` does: every HARVEST_MS, and once after it exits
 * whatever its exit code, harvests the worktree into the pool and, with a
 * PackRemote, exchanges packs. A failed round is one line; the report is
 * printed as one line after the run.
 */
export async function around(want: WarmWant, child: { readonly exited: Promise<unknown> }): Promise<WarmReport> {
  const paths = depotPaths(want.depot, want.repoKey);
  const totals = { harvested: 0, pulled: 0, pulledBytes: 0, pushed: 0, pushedBytes: 0, rejected: 0 };
  const share = async (packs: PackRemote) => {
    const before = readLedger(paths.ledger);
    const result = await exchange(packs, { key: want.repoKey, platformClass: platformClass(want.node), pool: paths.pool }, before, (line) => want.say(`${line}\n`));
    const left = new Set(result.ledger.fresh);
    const sent = new Set(before.fresh.filter((item) => !left.has(item)));
    await updateLedger(paths.ledger, (now) => ({
      imported: { ...now.imported, ...result.ledger.imported },
      published: [...now.published, ...result.ledger.published.filter((ref) => !now.published.some((known) => known.sha256 === ref.sha256))],
      fresh: now.fresh.filter((item) => !sent.has(item)),
    }));
    totals.pulled += result.pulled;
    totals.pulledBytes += result.pulledBytes;
    totals.pushed += result.pushed;
    totals.pushedBytes += result.pushedBytes;
    totals.rejected += result.rejected;
  };
  let rounds = Promise.resolve();
  const round = () => {
    rounds = rounds.then(async () => {
      totals.harvested += await harvest(paths, want.worktree);
      if (want.packs) await share(want.packs);
    }).catch((error: unknown) => want.say(`[remote] warm: ${(error as Error).message}\n`));
  };
  const timer = setInterval(round, HARVEST_MS);
  await child.exited.catch(() => undefined);
  clearInterval(timer);
  round();
  await rounds;
  const report: WarmReport = { seeded: want.seeded, ...totals, store: want.depot.store };
  if (report.seeded || report.harvested || report.pulled) want.say(`[remote] warm: ${report.seeded} spec results seeded, ${report.harvested} new shared\n`);
  return report;
}
