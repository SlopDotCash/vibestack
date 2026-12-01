import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { addressOf, boatTypeFor, findKey, jsonValues } from "../boat.ts";
import { findWorktree, normalizeOrigin } from "../machine.ts";
import { parseRemoteProject, requirementsFor, route, scriptOf, type Requirements } from "../project.ts";
import { applyDelta, planDelta, safePath, snapshot } from "../tree.ts";
import { decodeFromBox, decodeToBox, encode } from "../wire.ts";

const dirs: string[] = [];
afterEach(() => { for (const dir of dirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true }); });

function repo(files: Record<string, string>): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-test-"));
  dirs.push(dir);
  const run = (...args: string[]) => execFileSync("git", args, { cwd: dir, stdio: "pipe" });
  run("init", "-q", "-b", "main");
  run("config", "user.email", "t@example.com");
  run("config", "user.name", "t");
  for (const [file, body] of Object.entries(files)) write(dir, file, body);
  run("add", "-A");
  run("commit", "-q", "-m", "initial");
  return dir;
}

const write = (dir: string, file: string, body: string) => {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), body);
};
const read = (dir: string, file: string) => fs.readFileSync(path.join(dir, file), "utf8");
const git = (dir: string, ...args: string[]) => execFileSync("git", args, { cwd: dir, encoding: "utf8" }).trim();
const opts = { include: ["**/.env"], maxFileBytes: 1024 };

describe("snapshot", () => {
  it("captures tracked edits, untracked files and included ignored files without touching the user's index", async () => {
    const dir = repo({ "a.txt": "a\n", ".gitignore": ".env\nnode_modules/\n" });
    write(dir, "a.txt", "changed\n");
    write(dir, "new.txt", "new\n");
    write(dir, ".env", "SECRET=1\n");
    write(dir, "node_modules/x/index.js", "ignored\n");
    write(dir, "big.bin", "x".repeat(2048));
    const indexBefore = fs.readFileSync(path.join(dir, ".git", "index"));
    const snap = await snapshot({ worktree: dir, indexFile: path.join(dir, ".git", "vsr.index") }, opts);
    const files = git(dir, "ls-tree", "-r", "--name-only", snap.commit).split("\n");
    expect(files.sort()).toEqual([".env", ".gitignore", "a.txt", "new.txt"]);
    expect(snap.skipped).toEqual(["big.bin"]);
    expect(git(dir, "show", `${snap.commit}:a.txt`)).toBe("changed");
    expect(snap.head).toBe(git(dir, "rev-parse", "HEAD"));
    expect(fs.readFileSync(path.join(dir, ".git", "index")).equals(indexBefore)).toBe(true);
    expect(git(dir, "diff", "--cached", "--name-only")).toBe("");
  });

  it("is deterministic: the same files give the same commit", async () => {
    const dir = repo({ "a.txt": "a\n" });
    const index = path.join(dir, ".git", "vsr.index");
    const first = await snapshot({ worktree: dir, indexFile: index }, opts);
    const second = await snapshot({ worktree: dir, indexFile: index }, opts);
    expect(second.commit).toBe(first.commit);
    write(dir, "a.txt", "b\n");
    expect((await snapshot({ worktree: dir, indexFile: index }, opts)).commit).not.toBe(first.commit);
  });

  it("records deletions of tracked files", async () => {
    const dir = repo({ "a.txt": "a\n", "b.txt": "b\n" });
    fs.rmSync(path.join(dir, "b.txt"));
    const snap = await snapshot({ worktree: dir, indexFile: path.join(dir, ".git", "vsr.index") }, opts);
    expect(git(dir, "ls-tree", "-r", "--name-only", snap.commit)).toBe("a.txt");
  });
});

describe("planDelta", () => {
  const e = (blob: string) => ({ blob, mode: "100644" });
  it("target-wins writes whatever is on disk unless it already matches", () => {
    const steps = planDelta([
      { path: "same", base: e("1"), target: e("2") },
      { path: "edited", base: e("1"), target: e("2") },
      { path: "gone", base: e("1"), target: null },
    ], (file) => ({ same: e("2"), edited: e("9"), gone: e("1") })[file] ?? null, "target-wins");
    expect(steps.map((s) => s.kind)).toEqual(["same", "write", "delete"]);
  });
  it("treats content the runner wrote itself as not edited", () => {
    const steps = planDelta([{ path: "gen.ts", base: e("1"), target: e("3") }], () => e("2"), "keep-if-edited", (_file, entry) => entry?.blob === "2");
    expect(steps.map((s) => s.kind)).toEqual(["write"]);
  });
  it("keep-if-edited only lands where the file still equals base", () => {
    const steps = planDelta([
      { path: "clean", base: e("1"), target: e("2") },
      { path: "edited", base: e("1"), target: e("2") },
      { path: "created", base: null, target: e("2") },
      { path: "conflict-new", base: null, target: e("2") },
    ], (file) => ({ clean: e("1"), edited: e("9"), "conflict-new": e("7") })[file] ?? null, "keep-if-edited");
    expect(steps.map((s) => s.kind)).toEqual(["write", "kept", "write", "kept"]);
  });
});

describe("applyDelta", () => {
  it("moves a worktree between states, keeps mtimes of unchanged files, and is idempotent", async () => {
    const dir = repo({ "keep.txt": "keep\n", "edit.txt": "v1\n", "drop/x.txt": "x\n" });
    const index = path.join(dir, ".git", "vsr.index");
    const base = (await snapshot({ worktree: dir, indexFile: index }, opts)).commit;
    write(dir, "edit.txt", "v2\n");
    write(dir, "add.txt", "added\n");
    fs.rmSync(path.join(dir, "drop"), { recursive: true });
    const target = (await snapshot({ worktree: dir, indexFile: index }, opts)).commit;
    // A second checkout of base plays the box.
    const box = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-box-"));
    dirs.push(box);
    git(dir, "worktree", "add", "-q", "--detach", box, base);
    const old = new Date("2001-01-01T00:00:00Z");
    fs.utimesSync(path.join(box, "keep.txt"), old, old);
    const first = await applyDelta(box, base, target, "target-wins");
    expect(first.steps.map((s) => `${s.kind} ${s.path}`).sort()).toEqual(["delete drop/x.txt", "write add.txt", "write edit.txt"]);
    expect(read(box, "edit.txt")).toBe("v2\n");
    expect(read(box, "add.txt")).toBe("added\n");
    expect(fs.existsSync(path.join(box, "drop"))).toBe(false);
    expect(fs.statSync(path.join(box, "keep.txt")).mtime.getTime()).toBe(old.getTime());
    const again = await applyDelta(box, base, target, "target-wins");
    expect(again.steps.every((s) => s.kind === "same")).toBe(true);
  });

  it("keeps local edits when outputs come back and hands back the box's version", async () => {
    const dir = repo({ "gen/a.ts": "a1\n", "gen/b.ts": "b1\n" });
    const index = path.join(dir, ".git", "vsr.index");
    const base = (await snapshot({ worktree: dir, indexFile: index }, opts)).commit;
    write(dir, "gen/a.ts", "a2-from-box\n");
    write(dir, "gen/b.ts", "b2-from-box\n");
    const result = (await snapshot({ worktree: dir, indexFile: index }, opts)).commit;
    write(dir, "gen/a.ts", "a1\n");
    write(dir, "gen/b.ts", "b-edited-locally\n");
    const { steps, keptContent } = await applyDelta(dir, base, result, "keep-if-edited");
    expect(Object.fromEntries(steps.map((s) => [s.path, s.kind]))).toEqual({ "gen/a.ts": "write", "gen/b.ts": "kept" });
    expect(read(dir, "gen/a.ts")).toBe("a2-from-box\n");
    expect(read(dir, "gen/b.ts")).toBe("b-edited-locally\n");
    expect(keptContent.get("gen/b.ts")?.toString()).toBe("b2-from-box\n");
  });
});

describe("safePath", () => {
  it("never lets a sync write outside the worktree or into a .git directory", () => {
    expect([".gitignore", "a/.github/x.yml", "gen/out.ts"].every(safePath)).toBe(true);
    expect(["../x", "/etc/passwd", ".git/hooks/pre-commit", "sub/.git/config", "a//b"].some(safePath)).toBe(false);
  });
});

describe("project", () => {
  it("rejects unknown keys strictly and ignores them leniently", () => {
    expect(() => parseRemoteProject({ memoryGB: 8 }, "vibestack.json: remote", "strict")).toThrow(/unknown key "memoryGB"/);
    expect(parseRemoteProject({ memoryGB: 8, memoryGb: 4 }, "x", "lenient")).toEqual({ memoryGb: 4 });
    expect(() => parseRemoteProject({ env: ["NOT VALID"] }, "x", "strict")).toThrow(/env/);
    expect(() => parseRemoteProject({ include: ["../secrets"] }, "x", "strict")).toThrow(/include/);
  });

  it("derives per-command requirements, later layers winning", () => {
    const layers = [{ memoryGb: 4 }, parseRemoteProject({ memoryGb: 8, commands: { check: { memoryGb: 24 }, dev: { watch: false }, deploy: { local: true } } }, "x", "strict")];
    expect(requirementsFor(layers, "check").memoryBytes).toBe(24 * 1024 ** 3);
    expect(requirementsFor(layers, "test").memoryBytes).toBe(8 * 1024 ** 3);
    expect(requirementsFor(layers, "studio").watch).toBe(true);
    expect(requirementsFor(layers, "dev:web").watch).toBe(true);
    expect(requirementsFor(layers, "dev").watch).toBe(false);
    expect(requirementsFor(layers, "deploy").local).toBe(true);
    expect(requirementsFor([], null).setup).toEqual(["pnpm install --frozen-lockfile --prefer-offline"]);
  });

  it("routes pnpm bookkeeping locally and everything else to the box", () => {
    const needs = (script: string | null): Requirements => requirementsFor([{ commands: { deploy: { local: true } } }], script);
    expect(route("pnpm", ["-v"], needs)).toEqual({ where: "local" });
    expect(route("pnpm", [], needs)).toEqual({ where: "local" });
    expect(route("pnpm", ["config", "get", "registry"], needs)).toEqual({ where: "local" });
    expect(route("pnpm", ["deploy"], needs)).toEqual({ where: "local" });
    expect(route("pnpm", ["check"], needs)).toEqual({ where: "remote", argv: ["pnpm", "check"], script: "check" });
    expect(route("pnpm", ["-C", "apps/web", "run", "test:browser", "--", "-t", "x"], needs))
      .toEqual({ where: "remote", argv: ["pnpm", "-C", "apps/web", "run", "test:browser", "--", "-t", "x"], script: "test:browser" });
    expect(route("pnpx", ["cowsay", "hi"], needs)).toEqual({ where: "remote", argv: ["pnpm", "dlx", "cowsay", "hi"], script: "cowsay" });
    expect(route("npx", ["-y", "quint", "verify"], needs)).toEqual({ where: "remote", argv: ["npx", "-y", "quint", "verify"], script: "quint" });
    expect(route("vsr", ["node", "vibestack/spec.ts", "check"], needs)).toEqual({ where: "remote", argv: ["node", "vibestack/spec.ts", "check"], script: null });
    expect(scriptOf("pnpm", ["--filter", "web", "build"])).toBe("build");
    expect(route("pnpm", ["exec", "vibestack", "remote", "enable"], needs)).toEqual({ where: "local" });
    expect(route("vsr", ["node", "vibestack/spec.ts", "remote", "status"], needs)).toEqual({ where: "local" });
  });
});

describe("wire", () => {
  it("round-trips frames and rejects malformed ones", () => {
    const sha = "a".repeat(40);
    expect(decodeToBox(encode({ t: "pushed", state: sha, ref: "refs/vs/k/incoming/1" }))).toEqual({ t: "pushed", state: sha, ref: "refs/vs/k/incoming/1" });
    expect(() => decodeToBox(JSON.stringify({ t: "pushed", state: sha, ref: "refs/heads/main" }))).toThrow();
    expect(decodeFromBox(encode({ t: "port", port: 5173, open: true }))).toEqual({ t: "port", port: 5173, open: true });
    expect(() => decodeToBox(JSON.stringify({ t: "pushed", state: "nope" }))).toThrow();
    expect(() => decodeFromBox(JSON.stringify({ t: "phase", phase: "bogus", detail: "" }))).toThrow();
  });
});

describe("providers", () => {
  it("sizes boat sandboxes with headroom over the run limit", () => {
    expect(boatTypeFor(2 * 1024 ** 3, 2)).toBe("small");
    expect(boatTypeFor(8 * 1024 ** 3, 4)).toBe("large");
    expect(boatTypeFor(16 * 1024 ** 3, 4)).toBe("xlarge");
    expect(boatTypeFor(64 * 1024 ** 3, 4, "large")).toBe("large");
  });

  it("reads boat's JSON and JSON-lines output", () => {
    const lines = '{"event":"creating"}\n{"event":"ready","sandbox":{"id":"sb_1","ip":"2a01::1"}}\n';
    const values = jsonValues(lines);
    expect(findKey(values.find((v) => findKey(v, "event") === "ready"), "id")).toBe("sb_1");
    expect(addressOf({ sandbox: { ip: "1.2.3.4", sshEndpoint: null } })).toEqual({ host: "1.2.3.4", port: null });
    expect(addressOf({ sshEndpoint: "ssh.boat.dev:22042", ip: "2a01::1" })).toEqual({ host: "ssh.boat.dev", port: 22042 });
    expect(addressOf({ sshEndpoint: "[2a01::1]:2201" })).toEqual({ host: "2a01::1", port: 2201 });
  });

  it("names a worktree by its repository and path, reading origin from the repository's config", () => {
    const dir = repo({ "a.txt": "a\n" });
    git(dir, "remote", "add", "origin", "git@github.com:lalalune/vibestack.git");
    const worktree = findWorktree(path.join(dir, "."))!;
    expect(worktree.origin).toBe("git@github.com:lalalune/vibestack.git");
    expect(worktree.repoKey).toMatch(/^lalalune-vibestack-[0-9a-f]{6}$/);
    expect(worktree.path).toBe(fs.realpathSync(dir));
  });

  it("normalizes origins for keys and seeding", () => {
    expect(normalizeOrigin("git@github.com:lalalune/vibestack.git")).toEqual({ key: "github.com/lalalune/vibestack", https: "https://github.com/lalalune/vibestack" });
    expect(normalizeOrigin("https://x-access-token:abc@github.com/a/b.git")).toEqual({ key: "github.com/a/b", https: "https://github.com/a/b" });
    expect(normalizeOrigin("ssh://git@github.com/a/b")).toEqual({ key: "github.com/a/b", https: "https://github.com/a/b" });
  });
});
