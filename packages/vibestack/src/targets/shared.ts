import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cacheDirectory, type ResolvedOwnerConfig } from "../config.ts";
import { exec, formatStamp, onPath, writeWhole } from "../run.ts";
import type { TestProfile } from "../testing/profile.ts";
import { fileDigest } from "../util.ts";
import type { ReplayRequest, StageOutcome } from "./types.ts";

export function isFormatSkipped(stages: ResolvedOwnerConfig["stages"]): boolean {
  return stages.format === "skip" || (stages as { readonly lint?: string }).lint === "skip";
}

export function missingReplayEvidence(req: ReplayRequest): StageOutcome | undefined {
  if (req.traces.every((trace) => trace.length) &&
      req.traces.some((trace) => trace.some((step) => (req.model.stateType && step.state !== undefined) || step.law || step.evaluated))) return undefined;
  return {
    ok: false, summary: `no Quint observations to replay for ${req.spec.name}`,
    detail: "Check the initial state or add sampling sets such as <parameter>Values for the definitions and laws.",
    cacheable: false,
  };
}

/** What a program's file name ends in: `.exe` on Windows, nothing elsewhere. */
export const EXE_SUFFIX = process.platform === "win32" ? ".exe" : "";

export function findBinaryIn(name: string, extraDirs: readonly string[] = []): string | undefined {
  const fromPath = onPath(name);
  if (fromPath) return fromPath;
  for (const dir of extraDirs) {
    const candidate = path.join(dir, name);
    try {
      fs.accessSync(candidate, fs.constants.X_OK);
      return candidate;
    } catch {
      continue;
    }
  }
  return undefined;
}

export function collectOwnerFiles(
  dir: string,
  skipDirs: ReadonlySet<string>,
  predicate: (name: string) => boolean,
  out: string[] = [],
  onSymlink?: (file: string) => void,
): string[] {
  if (!fs.existsSync(dir)) return out;
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const item of entries) {
    if (skipDirs.has(item.name)) continue;
    const full = path.join(dir, item.name);
    if (item.isDirectory()) {
      collectOwnerFiles(full, skipDirs, predicate, out, onSymlink);
    } else if (item.isSymbolicLink()) {
      onSymlink?.(full);
    } else if (item.isFile() && predicate(item.name)) {
      out.push(full);
    }
  }
  return out;
}

export function computeOwnerFastStamps(
  root: string,
  files: readonly string[],
  clock?: { maxCtimeMs: number },
  bins?: readonly { name: string; path: string | undefined }[],
): readonly [string, string][] {
  const stamps: [string, string][] = [];
  for (const file of files) {
    try {
      const stat = fs.statSync(file, { bigint: true });
      const ctimeMs = Number(stat.ctimeNs / 1_000_000n);
      if (clock && ctimeMs > clock.maxCtimeMs) clock.maxCtimeMs = ctimeMs;
      stamps.push([path.relative(root, file).replaceAll(path.sep, "/"), formatStamp(stat)]);
    } catch {
      continue;
    }
  }
  for (const bin of bins ?? []) {
    if (!bin.path) continue;
    try {
      const stat = fs.statSync(bin.path, { bigint: true });
      stamps.push([`bin:${bin.name}`, formatStamp(stat)]);
    } catch {
      continue;
    }
  }
  return stamps;
}

export function computeOwnerFingerprint(
  ownerDir: string,
  files: readonly string[],
  tag: string,
  kind: "types" | "tests" | "driver",
  mode: TestProfile,
): string | undefined {
  if (!files.length) return undefined;
  const hash = createHash("sha256");
  hash.update(`${tag}\0${kind}\0${mode}\0`);
  for (const file of files) {
    const rel = path.relative(ownerDir, file).replaceAll(path.sep, "/");
    hash.update(rel);
    hash.update("\0");
    hash.update(fileDigest(file));
    hash.update("\0");
  }
  return hash.digest("hex");
}

const TOOL_VERSION_CACHE_VERSION = 2;
const TOOL_VERSION_DISK_LIMIT = 128;
const toolVersionCache = new Map<string, string>();
const toolVersionInFlight = new Map<string, Promise<string | undefined>>();

export function clearToolVersionCache(): void {
  toolVersionCache.clear();
  toolVersionInFlight.clear();
}

function binaryStatKey(file: string): string | undefined {
  try {
    const real = fs.realpathSync(file);
    return `${real}|${formatStamp(fs.statSync(real, { bigint: true }))}`;
  } catch {
    return undefined;
  }
}

function toolVersionCacheFile(cwd: string): string | undefined {
  let dir: string;
  try {
    dir = fs.realpathSync(path.resolve(cwd));
  } catch {
    return undefined;
  }
  const markers = ["vibestack.json", ".spec-cache", "Cargo.toml", "pyproject.toml", "foundry.toml", "Anchor.toml", "package.json"];
  for (let cur = dir; ; cur = path.dirname(cur)) {
    if (fs.existsSync(path.join(cur, "vibestack.json"))) {
      try { return path.join(cacheDirectory(cur), "tool-versions.json"); } catch { return path.join(cur, ".spec-cache", "tool-versions.json"); }
    }
    if (markers.some((m) => fs.existsSync(path.join(cur, m)))) {
      return path.join(cur, ".spec-cache", "tool-versions.json");
    }
    const parent = path.dirname(cur);
    if (parent === cur || fs.existsSync(path.join(cur, ".git"))) break;
  }
  return path.join(dir, ".spec-cache", "tool-versions.json");
}

function readDiskToolVersions(cacheFile: string): Record<string, string> {
  try {
    const raw = JSON.parse(fs.readFileSync(cacheFile, "utf8")) as { version?: number; entries?: Record<string, string> };
    if (raw?.version === TOOL_VERSION_CACHE_VERSION && raw.entries && typeof raw.entries === "object") {
      return raw.entries;
    }
  } catch { /* ignore absent or unreadable cache */ }
  return {};
}

function writeDiskToolVersion(cacheFile: string, key: string, version: string): void {
  try {
    const entries = readDiskToolVersions(cacheFile);
    if (entries[key] === version) return;
    const keys = Object.keys(entries);
    if (keys.length >= TOOL_VERSION_DISK_LIMIT) {
      delete entries[keys[0]];
    }
    entries[key] = version;
    writeWhole(cacheFile, JSON.stringify({ version: TOOL_VERSION_CACHE_VERSION, entries }));
  } catch { /* best-effort disk cache write */ }
}

function buildToolProbeKey(exe: string, args: readonly string[], cwd: string): { memKey: string; diskKey?: string } {
  const exeStat = binaryStatKey(exe);
  const resolvedCwd = path.resolve(cwd);
  const argStamps = args.map((arg) => {
    if (!arg || arg.startsWith("-")) return arg;
    const abs = path.isAbsolute(arg) ? arg : path.resolve(resolvedCwd, arg);
    const st = binaryStatKey(abs);
    return st ? `${arg}#${st}` : arg;
  });
  const memKey = createHash("sha256").update(JSON.stringify([exe, exeStat, argStamps, resolvedCwd])).digest("hex");
  return { memKey, diskKey: exeStat ? memKey : undefined };
}

export async function probeToolVersion(
  exe: string | undefined,
  args: string[],
  cwd: string,
): Promise<string | undefined> {
  if (!exe) return undefined;
  const { memKey, diskKey } = buildToolProbeKey(exe, args, cwd);
  if (toolVersionCache.has(memKey)) return toolVersionCache.get(memKey);
  const cacheFile = diskKey ? toolVersionCacheFile(cwd) : undefined;
  if (cacheFile && diskKey) {
    const persisted = readDiskToolVersions(cacheFile)[diskKey];
    if (typeof persisted === "string") {
      toolVersionCache.set(memKey, persisted);
      return persisted;
    }
  }
  const pending = toolVersionInFlight.get(memKey);
  if (pending) return pending;
  const task = (async () => {
    try {
      const r = await exec(exe, args, cwd);
      const version = r.status === 0 ? r.stdout.trim().split("\n")[0] : undefined;
      if (version) {
        toolVersionCache.set(memKey, version);
        if (cacheFile && diskKey) writeDiskToolVersion(cacheFile, diskKey, version);
      }
      return version;
    } catch {
      return undefined;
    } finally {
      toolVersionInFlight.delete(memKey);
    }
  })();
  toolVersionInFlight.set(memKey, task);
  return task;
}
