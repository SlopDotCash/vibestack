import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { TargetLang } from "../config.ts";
import { formatStamp, onPath } from "../run.ts";

export function sameEntries(a: readonly [string, string][], b: readonly [string, string][]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i][0] !== b[i][0] || a[i][1] !== b[i][1]) return false;
  return true;
}

export const POLYGLOT_TARGET_MANIFESTS: Readonly<Partial<Record<TargetLang, readonly string[]>>> = {
  solidity: ["foundry.toml", "remappings.txt"],
  swift: ["Package.swift"],
  kotlin: ["build.gradle.kts", "build.gradle", "settings.gradle.kts", "settings.gradle"],
};

const SOLIDITY_SKIP = new Set(["out", "cache", "broadcast", "lib", ".git", "node_modules", ".spec-cache", ".turbo"]);
const SWIFT_SKIP = new Set([".build", ".swiftpm", "DerivedData", ".git", "node_modules"]);
const KOTLIN_SKIP = new Set([".gradle", "build", ".git", "node_modules"]);

export function pageEnvironment(): string {
  const keys = ["VIBESTACK_EXPLORE_DEV", ...Object.keys(process.env).filter((key) => key.startsWith("VITE_")).sort()];
  return createHash("sha256").update(JSON.stringify(keys.map((key) => [key, process.env[key]]))).digest("hex");
}

export function targetEnvironment(lang: TargetLang, tests = true): string {
  const keys = lang === "solidity" ? Object.keys(process.env).filter((key) =>
    /^(?:FOUNDRY_|DAPP_|SOLC_)/.test(key) && (tests || !/^(?:FOUNDRY_(?:FUZZ_|INVARIANT_|MATCH_|NO_MATCH_)|DAPP_TEST_)/.test(key))).sort() : [];
  if (tests) keys.push("VIBESTACK_NIGHTLY");
  return createHash("sha256").update(JSON.stringify(keys.map((key) => [key, process.env[key]]))).digest("hex");
}

export const SOLIDITY_BINS = ["forge", "anvil"] as const;
const SWIFT_BINS = ["swift", "swiftc", "swiftlint", "swift-format"] as const;
const KOTLIN_BINS = ["gradle", "kotlinc", "java", "ktlint", "detekt"] as const;

function isExecutableFile(candidate: string): boolean {
  try {
    fs.accessSync(candidate, fs.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

function locateExecutable(name: string, extraDirs: readonly string[] = [], preferExtra = false): string | undefined {
  const candidates = process.platform === "win32" ? [`${name}.exe`, name] : [name];
  const fromExtra = () => {
    for (const dir of extraDirs) {
      for (const file of candidates) {
        const full = path.join(dir, file);
        if (isExecutableFile(full)) return full;
      }
    }
    return undefined;
  };
  return preferExtra ? (fromExtra() ?? onPath(name)) : (onPath(name) ?? fromExtra());
}

function walkMatchingFiles(
  rootDir: string,
  skipDirs: ReadonlySet<string>,
  matchFile: (name: string) => boolean,
  skipHiddenDirs = false,
  links?: string[],
): string[] {
  const collected: string[] = [];
  const visit = (dir: string) => {
    let items: fs.Dirent[];
    try {
      items = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    items.sort((a, b) => a.name.localeCompare(b.name));
    for (const item of items) {
      if (item.isDirectory()) {
        if (skipDirs.has(item.name) || (skipHiddenDirs && item.name.startsWith("."))) continue;
        visit(path.join(dir, item.name));
      } else if (item.isFile() && matchFile(item.name)) {
        collected.push(path.join(dir, item.name));
      } else if (item.isSymbolicLink() && links && matchFile(item.name) && !skipDirs.has(item.name)) {
        links.push(path.join(dir, item.name));
      }
    }
  };
  visit(rootDir);
  return collected;
}

function stampPaths(
  root: string,
  files: readonly string[],
  clock?: { maxCtimeMs: number },
  genPrefixes?: readonly string[],
  bins?: readonly { readonly name: string; readonly path: string | undefined }[],
  links?: readonly string[],
): [string, string][] {
  const out: [string, string][] = [];
  for (const file of links ?? []) {
    const rel = path.relative(root, file).replaceAll(path.sep, "/");
    const stat = fs.lstatSync(file, { bigint: true, throwIfNoEntry: false });
    if (stat) out.push([`link:${rel}`, formatStamp(stat)]);
    // The target's stamp too: editing what a linked source points at must
    // move the stamps even though the link itself is untouched. A broken
    // link is still recorded by its lstat above.
    try {
      const target = fs.statSync(file, { bigint: true });
      if (clock) {
        const resolved = genPrefixes?.length ? path.resolve(file) : undefined;
        if (!genPrefixes?.length || !genPrefixes.some((prefix) => resolved!.startsWith(prefix))) {
          const ctimeMs = Number(target.ctimeNs / 1_000_000n);
          if (ctimeMs > clock.maxCtimeMs) clock.maxCtimeMs = ctimeMs;
        }
      }
      out.push([`link-target:${rel}`, formatStamp(target)]);
    } catch { /* broken link */ }
  }
  for (const file of files) {
    try {
      const stat = fs.statSync(file, { bigint: true });
      const resolved = clock && genPrefixes?.length ? path.resolve(file) : undefined;
      if (clock && (!genPrefixes?.length || !genPrefixes.some((prefix) => resolved!.startsWith(prefix)))) {
        const ctimeMs = Number(stat.ctimeNs / 1_000_000n);
        if (ctimeMs > clock.maxCtimeMs) clock.maxCtimeMs = ctimeMs;
      }
      out.push([path.relative(root, file).replaceAll(path.sep, "/"), formatStamp(stat)]);
    } catch {
      continue;
    }
  }
  if (bins) {
    for (const { name, path: binPath } of bins) {
      if (!binPath) continue;
      try {
        const stat = fs.statSync(binPath, { bigint: true });
        if (clock) clock.maxCtimeMs = Math.max(clock.maxCtimeMs, Number(stat.ctimeNs) / 1e6);
        out.push([`bin:${name}`, formatStamp(stat)]);
      } catch {
        continue;
      }
    }
  }
  return out;
}

export function collectTargetFastStamps(
  lang: TargetLang,
  ownerDir: string,
  root: string,
  clock?: { maxCtimeMs: number },
): readonly [string, string][] {
  if (!fs.existsSync(ownerDir)) return [];
  const home = os.homedir();
  const genPrefix = `${path.resolve(ownerDir, "gen")}${path.sep}`;
  switch (lang) {
    case "solidity": {
      const extraDirs = [
        path.join(home, ".foundry", "bin"),
        path.join(home, ".local", "bin"),
      ];
      const solGenPrefixes = [
        genPrefix,
        `${path.resolve(ownerDir, "src", "gen")}${path.sep}`,
        `${path.resolve(ownerDir, "test", "gen")}${path.sep}`,
      ];
      const links: string[] = [];
      const files = walkMatchingFiles(ownerDir, SOLIDITY_SKIP, (n) => n.endsWith(".sol") || n === "foundry.toml" || n === "remappings.txt" || n === ".gitmodules", false, links);
      return stampPaths(root, files, clock, solGenPrefixes, SOLIDITY_BINS.map((name) => ({ name, path: locateExecutable(name, extraDirs) })), links);
    }
    case "swift": {
      const links: string[] = [];
      const files = walkMatchingFiles(ownerDir, SWIFT_SKIP, (n) => n.endsWith(".swift") || n === "Package.swift" || n === "Package.resolved" || n === ".swiftlint.yml", false, links);
      return stampPaths(root, files, clock, [genPrefix], SWIFT_BINS.map((name) => ({ name, path: locateExecutable(name) })), links);
    }
    case "kotlin": {
      const links: string[] = [];
      const files = walkMatchingFiles(ownerDir, KOTLIN_SKIP, (n) => n.endsWith(".kt") || n.endsWith(".kts") || n === "build.gradle" || n === "settings.gradle" || n === "gradle.lockfile" || n === "detekt.yml", false, links);
      return stampPaths(root, files, clock, [genPrefix], KOTLIN_BINS.map((name) => ({ name, path: locateExecutable(name) })), links);
    }
    case "vibelang":
    case "ts":
    case "specs-only":
      return [];
  }
}
