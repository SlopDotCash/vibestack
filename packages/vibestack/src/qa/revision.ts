import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { findGitTopLevel } from "../util.ts";

export function isFile(filePath: string): boolean {
  try {
    return fs.statSync(filePath, { throwIfNoEntry: false })?.isFile() ?? false;
  } catch {
    return false;
  }
}

export function resolveGitDir(gitTop: string): string | undefined {
  const dotGit = path.join(gitTop, ".git");
  const stat = fs.lstatSync(dotGit, { throwIfNoEntry: false });
  if (!stat) return undefined;
  if (stat.isDirectory()) return dotGit;
  if (stat.isFile()) {
    try {
      const content = fs.readFileSync(dotGit, "utf8").trim();
      const match = /^gitdir:\s*(.+)$/.exec(content);
      if (match) return path.resolve(gitTop, match[1].trim());
    } catch {
      return undefined;
    }
  }
  return undefined;
}

export function resolveGitCommonDir(gitDir: string): string {
  const commonFile = path.join(gitDir, "commondir");
  if (isFile(commonFile)) {
    try {
      return path.resolve(gitDir, fs.readFileSync(commonFile, "utf8").trim());
    } catch {
      return gitDir;
    }
  }
  return gitDir;
}

export function gitRun(cwd: string, args: string[]): string | undefined {
  const res = spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 24 });
  if (res.error || res.status !== 0) return undefined;
  return res.stdout;
}

function envBranchFallback(): string {
  const candidate =
    process.env.VIBESTACK_REMOTE_BRANCH?.trim()
    || process.env.GITHUB_HEAD_REF?.trim()
    || process.env.GITHUB_REF_NAME?.trim();
  return candidate || "default";
}

/** Current git branch name, falling back to remote/CI env vars or `"default"` when outside a git repo or detached. */
export function getCurrentBranch(root: string): string {
  const gitTop = findGitTopLevel(root);
  if (!gitTop) return envBranchFallback();
  const gitDir = resolveGitDir(gitTop);
  if (gitDir) {
    const headFile = path.join(gitDir, "HEAD");
    if (isFile(headFile)) {
      try {
        const head = fs.readFileSync(headFile, "utf8").trim();
        if (head.startsWith("ref: refs/heads/")) return head.slice("ref: refs/heads/".length);
        return envBranchFallback();
      } catch { /* fall through to git CLI */ }
    }
  }
  const out = gitRun(gitTop, ["rev-parse", "--abbrev-ref", "HEAD"])?.trim();
  if (!out || out === "HEAD") return envBranchFallback();
  return out;
}

export function revisionOf(root: string) {
  const top = findGitTopLevel(root);
  if (!top) return "unversioned";
  const dir = resolveGitDir(top);
  if (dir) {
    const head = fs.readFileSync(path.join(dir, "HEAD"), "utf8").trim();
    const ref = /^ref: (refs\/heads\/.+)$/.exec(head)?.[1];
    if (!ref) return head;
    const file = path.join(resolveGitCommonDir(dir), ref);
    if (isFile(file)) return fs.readFileSync(file, "utf8").trim();
  }
  return gitRun(top, ["rev-parse", "--verify", "HEAD"])?.trim() || "unversioned";
}
