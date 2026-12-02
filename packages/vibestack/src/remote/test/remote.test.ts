import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { agentDigest, agentFiles } from "../agent.ts";
import { addressOf, boatProvider, boatTypeFor, findKey, jsonValues } from "../boat.ts";
import { digest, EXIT_UNAVAILABLE, findWorktree, normalizeOrigin } from "../machine.ts";
import { providerFor } from "../provider.ts";
import { parseRemoteProject, requirementsFor, route, scriptOf, type Requirements } from "../project.ts";
import { applyDelta, planDelta, safePath, snapshot } from "../tree.ts";
import { judge, keepOn, openJournal, type JobClock, type Lifetime } from "../job.ts";
import { decodeFromBox, decodeToBox, encode, isJobKey, lineReader, type FromBox, type JobKey, type Link, type Numbered, type RunRecord, type RunRequest, type ToBox } from "../wire.ts";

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
/** A job key from a short hex seed, as a client's digest would be. */
const jobKey = (seed: string): JobKey => {
  const key = seed.padEnd(32, "0");
  if (!isJobKey(key)) throw new Error(`not a job key: ${key}`);
  return key;
};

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
    const limits = { timeoutMinutes: 600, commands: { check: { timeoutMinutes: 2880, stallMinutes: 120 } } };
    expect(parseRemoteProject(limits, "x", "strict")).toEqual(limits);
    expect(parseRemoteProject({ commands: { check: { ...limits.commands.check, stallMinute: 1 } } }, "x", "lenient")).toEqual({ commands: limits.commands });
    expect(() => parseRemoteProject({ commands: { check: { stallMinute: 1 } } }, "x", "strict")).toThrow(/unknown key "stallMinute"/);
    expect(() => parseRemoteProject({ commands: { check: { timeoutMinutes: 0 } } }, "x", "strict")).toThrow(/commands\.check\.timeoutMinutes/);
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

  it("ends a check by its ceiling and stall window, a command's own before the project's, and a dev server by its client's silence", () => {
    const MIN = 60_000;
    const layers = [{ timeoutMinutes: 600, stallMinutes: 30 }, parseRemoteProject({ commands: { check: { timeoutMinutes: 2880, stallMinutes: 120 }, dev: { timeoutMinutes: 5 } } }, "x", "strict")];
    expect(["test", "check", "dev"].map((script) => requirementsFor(layers, script).lifetime)).toEqual([
      { kind: "result", ceilingMs: 600 * MIN, stallMs: 30 * MIN },
      { kind: "result", ceilingMs: 2880 * MIN, stallMs: 120 * MIN },
      { kind: "service", orphanMs: 12 * 60 * MIN },
    ]);
    expect(requirementsFor([], null).lifetime).toEqual({ kind: "result", ceilingMs: 1440 * MIN, stallMs: 45 * MIN });
    expect(requirementsFor([{ detachHours: 2 }], "dev").lifetime).toEqual({ kind: "service", orphanMs: 120 * MIN });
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
    expect(route("vsr", ["node", "vibestack/spec.ts", "check"], needs)).toEqual({ where: "remote", argv: ["node", "vibestack/spec.ts", "check"], script: "node" });
    expect(scriptOf("pnpm", ["--filter", "web", "build"])).toBe("build");
    expect(route("pnpm", ["exec", "vibestack", "remote", "enable"], needs)).toEqual({ where: "local" });
    expect(route("vsr", ["node", "vibestack/spec.ts", "remote", "status"], needs)).toEqual({ where: "local" });
    expect(route("pnpm", ["exec", "vibestack", "worktrees", "add", "fix", "--purpose", "x"], needs)).toEqual({ where: "local" });
    expect(route("pnpm", ["exec", "vibestack", "clean", "--apply"], needs)).toEqual({ where: "local" });
    expect(route("pnpm", ["exec", "vibestack", "check"], needs)).toMatchObject({ where: "remote" });
    expect(route("pnpm", ["cli", "device", "--port", "5174"], needs)).toEqual({ where: "local" });
    expect(route("pnpm", ["--filter", "cli", "run", "cli", "device"], needs)).toEqual({ where: "local" });
    expect(route("pnpm", ["cli", "status"], needs)).toEqual({ where: "remote", argv: ["pnpm", "cli", "status"], script: "cli" });
  });

  it("has vsr answer runs, attach and cancel about this worktree's runs itself, and run anything else on the box", () => {
    const needs = (script: string | null): Requirements => requirementsFor([], script);
    expect(route("vsr", ["runs"], needs)).toEqual({ where: "runner", command: "runs", args: [] });
    expect(route("vsr", ["attach", "r8k2f1", "--tail", "200"], needs)).toEqual({ where: "runner", command: "attach", args: ["r8k2f1", "--tail", "200"] });
    expect(route("vsr", ["cancel"], needs)).toEqual({ where: "runner", command: "cancel", args: [] });
    expect(route("vsr", ["runsomething"], needs)).toEqual({ where: "remote", argv: ["runsomething"], script: "runsomething" });
    expect(route("pnpm", ["runs"], needs)).toEqual({ where: "remote", argv: ["pnpm", "runs"], script: "runs" });
  });
});

describe("wire", () => {
  it("round-trips numbered frames and link lines, and rejects malformed ones", () => {
    const sha = "a".repeat(40);
    expect(decodeToBox(encode({ t: "pushed", state: sha, ref: "refs/vs/k/incoming/1" }, 3))).toEqual({ n: 3, frame: { t: "pushed", state: sha, ref: "refs/vs/k/incoming/1" } });
    expect(decodeFromBox(encode({ t: "port", port: 5173, open: true }, 1))).toEqual({ n: 1, frame: { t: "port", port: 5173, open: true } });
    expect(decodeToBox(encode({ t: "bye" }, 9))).toEqual({ n: 9, frame: { t: "bye" } });
    expect(decodeToBox(encode({ t: "detach" }, 4))).toEqual({ n: 4, frame: { t: "detach" } });
    expect(decodeToBox(encode({ t: "hello", seen: 4, client: "c1" }))).toEqual({ t: "hello", seen: 4, client: "c1" });
    expect(decodeToBox(encode({ t: "hello", seen: 0, client: "c1", tail: 200 }))).toEqual({ t: "hello", seen: 0, client: "c1", tail: 200 });
    expect(decodeFromBox(encode({ t: "ack", n: 2, run: "r1" }))).toEqual({ t: "ack", n: 2, run: "r1" });
    expect(decodeFromBox(encode({ t: "attached", run: "r1", startedAt: 5, phase: "running" }))).toEqual({ t: "attached", run: "r1", startedAt: 5, phase: "running" });
    expect(decodeFromBox(encode({ t: "taken" }))).toEqual({ t: "taken" });
    expect(decodeFromBox(encode({ t: "gone", why: "restarted" }))).toEqual({ t: "gone", why: "restarted" });
    const run: RunRequest = {
      agent: "a", repoKey: "r", key: "k", worktree: "/w", cwd: "", origin: null, originToken: null, state: sha, head: null, delivered: null,
      argv: ["pnpm", "check"], script: "check", env: {}, needs: requirementsFor([], "check"), job: jobKey("ab"), stayOn: { argv: ["boat", "extend"], everyMs: 600_000, idleMs: 1_800_000 },
    };
    expect(decodeToBox(encode({ t: "start", run }, 1))).toEqual({ n: 1, frame: { t: "start", run } });
    const start = (changed: Record<string, unknown>) => JSON.stringify({ n: 1, t: "start", run: { ...run, ...changed } });
    expect(() => decodeToBox(start({ job: "short" }))).toThrow();
    expect(() => decodeToBox(start({ stayOn: { argv: [], everyMs: 1, idleMs: 1 } }))).toThrow();
    expect(() => decodeToBox(start({ needs: { ...run.needs, lifetime: { kind: "service" } } }))).toThrow();
    expect(() => decodeToBox(encode({ t: "pushed", state: sha, ref: "refs/heads/main" }, 1))).toThrow();
    expect(() => decodeToBox(encode({ t: "stdin-end" }))).toThrow();
    expect(() => decodeToBox(encode({ t: "stdin-end" }, 0))).toThrow();
    expect(() => decodeToBox(JSON.stringify({ t: "hello", seen: -1, client: "c1" }))).toThrow();
    expect(() => decodeToBox(JSON.stringify({ t: "hello", seen: 0 }))).toThrow();
    expect(() => decodeFromBox(JSON.stringify({ t: "gone" }))).toThrow();
    expect(() => decodeFromBox(encode({ t: "phase", phase: "bogus" as "setup", detail: "" }, 1))).toThrow();
  });
});

// A real box agent on this machine: `box.ts run` relays, a detached `box.ts own` runs.
describe("run links", () => {
  const BOX = path.join(import.meta.dirname, "..", "box.ts");
  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  /** Holds a command until the test writes `go` in its directory; three minutes at most, so a failed test leaves nothing running. */
  const GATE = "n=0; while [ ! -f go ] && [ $n -lt 900 ]; do sleep 0.2; n=$((n+1)); done";

  async function until<T>(read: () => T | undefined, what: string, ms = 120_000): Promise<T> {
    const deadline = Date.now() + ms;
    for (;;) {
      const value = read();
      if (value !== undefined) return value;
      if (Date.now() > deadline) throw new Error(`timed out waiting for ${what}`);
      await sleep(25);
    }
  }

  const isAck = (line: Numbered<FromBox> | Link) => !("frame" in line) && line.t === "ack";

  /** A box home whose bare repository already holds the worktree's commit, and a request to run `script` there. */
  function boxFor(script: string, setup: string[] = []) {
    const dir = repo({ "a.txt": "a\n" });
    // Unix socket paths are short on macOS: keep the box home under /tmp.
    const home = fs.mkdtempSync("/tmp/vsb-");
    dirs.push(home);
    const bare = path.join(home, ".vibestack", "repos", "r.git");
    execFileSync("git", ["init", "-q", "--bare", bare]);
    execFileSync("git", ["push", "-q", bare, "HEAD:refs/heads/main"], { cwd: dir });
    const state = execFileSync("git", ["rev-parse", "HEAD"], { cwd: dir, encoding: "utf8" }).trim();
    const request: RunRequest = {
      agent: "test", repoKey: "r", key: "k", worktree: path.join(home, "wt"), cwd: "", origin: null, originToken: null,
      state, head: null, delivered: null, argv: ["sh", "-c", script], script: null, env: {},
      needs: requirementsFor([{ setup, include: [] }], null), job: jobKey("0"), stayOn: null,
    };
    return { dir, home, bare, request, worktree: path.join(home, "wt") };
  }

  /** One ssh link as the client opens it: `client` names the client process, `key` the job a fresh start joins. */
  function link(home: string, runId: string, fresh: boolean, { acknowledge = true, client = Math.random().toString(36).slice(2), key }: { acknowledge?: boolean; client?: string; key?: JobKey } = {}) {
    const child = spawn(process.execPath, [BOX, "run", runId, ...(fresh ? ["new", ...(key ? [key] : [])] : [])], {
      env: { ...process.env, HOME: home, VS_LEASE_MS: "5000" }, stdio: ["pipe", "pipe", "pipe"],
    });
    const lines: (Numbered<FromBox> | Link)[] = [];
    child.stdout.on("data", lineReader((line) => lines.push(decodeFromBox(line))));
    // A test that kills the link may still have a ping in flight: that write fails, as a dropped ssh link's would.
    child.stdin.on("error", () => undefined);
    const send = (frame: ToBox | Link, n?: number) => { if (child.stdin.writable) child.stdin.write(encode(frame, n)); };
    const hello = (seen: number) => send({ t: "hello", seen, client });
    const frames = () => lines.filter((line): line is Numbered<FromBox> => "frame" in line);
    // Like the client: acknowledge what arrived, often enough to keep the lease.
    const ping = setInterval(() => { if (acknowledge && lines.some(isAck)) send({ t: "ack", n: frames().at(-1)?.n ?? 0 }); }, 200);
    const closed = new Promise<void>((resolve) => child.on("close", () => { clearInterval(ping); resolve(); }));
    const find = <T extends FromBox["t"]>(t: T) => frames().find((line) => line.frame.t === t);
    return { child, client, lines, send, hello, frames, find, closed };
  }

  /** A first link that starts `request` as `runId` and, like the client, acknowledges the run. */
  async function startRun(home: string, runId: string, request: RunRequest, acknowledge = true) {
    const first = link(home, runId, true, { acknowledge, key: request.job });
    first.hello(0);
    first.send({ t: "start", run: request }, 1);
    if (acknowledge) {
      await until(() => first.lines.find(isAck), "the box's ack");
      first.send({ t: "ack", n: 0 });
    }
    return first;
  }

  const text = (frames: readonly Numbered<FromBox>[], t: "out" | "err" = "out") =>
    frames.map(({ frame }) => (frame.t === t ? Buffer.from(frame.data, "base64").toString() : "")).join("");
  const records = (home: string): RunRecord[] => {
    const file = path.join(home, ".vibestack", "runs.jsonl");
    return fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim().split("\n").map((line) => JSON.parse(line) as RunRecord) : [];
  };
  /** What the box holds for runs: owner sockets and logs, job directories, and the job keys a start joins. */
  const runsLeft = (home: string) => [
    ...fs.readdirSync(path.join(home, ".vibestack", "runs")).filter((name) => name !== "by-job"),
    ...(fs.existsSync(path.join(home, ".vibestack", "runs", "by-job")) ? fs.readdirSync(path.join(home, ".vibestack", "runs", "by-job")) : []),
  ];
  const owned = (home: string, runId: string) => fs.existsSync(path.join(home, ".vibestack", "runs", `${runId}.sock`));

  it("keeps a run going through a dropped link and replays exactly what the client missed", async () => {
    const { home, request, worktree } = boxFor("for i in 1 2 3 4 5 6; do echo $i; sleep 0.3; done; echo done > out.txt");
    const first = await startRun(home, "drop-1", request);
    await until(() => (text(first.frames()).includes("2\n") ? true : undefined), "output 2");
    first.child.kill("SIGKILL");
    await first.closed;
    const seen = first.frames().at(-1)!.n;

    const second = link(home, "drop-1", false, { client: first.client });
    second.hello(seen);
    second.send({ t: "ack", n: seen });
    const exit = await until(() => second.find("exit"), "the exit frame");
    const replayed = second.frames().map((line) => line.n);
    expect(replayed[0]).toBe(seen + 1);
    expect(replayed).toEqual(replayed.map((_, i) => seen + 1 + i));
    expect(text([...first.frames(), ...second.frames()])).toBe("1\n2\n3\n4\n5\n6\n");
    expect(exit.frame.t === "exit" && exit.frame.record).toMatchObject({ runId: "drop-1", outcome: "exited", exitCode: 0 });
    expect(second.find("result")).toBeDefined();
    expect(second.lines.some((line) => !("frame" in line) && line.t === "attached")).toBe(false);
    expect(fs.readFileSync(path.join(worktree, "out.txt"), "utf8")).toBe("done\n");
    second.send({ t: "bye" }, 2);
    await second.closed;
    await until(() => (runsLeft(home).length === 0 ? true : undefined), "the owner to exit and forget the job");
  }, 300_000);

  it("keeps a check going with no client for longer than the lease, gives the next start of the same command every line once and the exit, and again from its journal after the owner left", async () => {
    const { home, request, worktree } = boxFor(`for i in 1 2 3; do echo $i; done; ${GATE}; for i in 4 5 6; do echo $i; done; echo done > out.txt`);
    const job = { ...request, job: jobKey("1") };
    const attached = (run: ReturnType<typeof link>) => run.lines.find((line): line is Extract<Link, { t: "attached" }> => !("frame" in line) && line.t === "attached");
    const first = await startRun(home, "keep-1", job);
    await until(() => (text(first.frames()).includes("2\n") ? true : undefined), "output 2");
    first.child.kill("SIGKILL");
    await first.closed;

    // Nobody is linked for longer than the lease (5 s here): a check goes on.
    await sleep(6500);
    expect({ owned: owned(home, "keep-1"), records: records(home) }).toEqual({ owned: true, records: [] });

    // The same command again, while the job runs: it joins the job instead of starting another.
    const second = await startRun(home, "keep-2", job);
    expect(await until(() => attached(second), "attached")).toMatchObject({ run: "keep-1", phase: "running" });
    await until(() => (text(second.frames()).includes("3\n") ? true : undefined), "the output its first client saw");
    fs.writeFileSync(path.join(worktree, "go"), "");
    const live = await until(() => second.find("exit"), "the exit frame");
    expect(text(second.frames())).toBe("1\n2\n3\n4\n5\n6\n");
    expect(live.frame.t === "exit" && live.frame.record).toMatchObject({ runId: "keep-1", outcome: "exited", exitCode: 0 });
    expect(second.find("result")).toBeDefined();
    expect(fs.readFileSync(path.join(worktree, "out.txt"), "utf8")).toBe("done\n");

    // That client detaches (SIGTERM on the laptop) before it says bye: the owner leaves, the result waits on disk.
    second.send({ t: "detach" }, 2);
    await second.closed;
    await until(() => (owned(home, "keep-1") ? undefined : true), "the owner to leave");

    const third = await startRun(home, "keep-3", job);
    const exit = await until(() => third.find("exit"), "the exit frame");
    expect(attached(third)).toMatchObject({ run: "keep-1", phase: "finished" });
    expect(text(third.frames())).toBe("1\n2\n3\n4\n5\n6\n");
    expect(exit.frame.t === "exit" && exit.frame.record).toMatchObject({ runId: "keep-1", outcome: "exited", exitCode: 0 });
    expect(third.find("result")).toEqual(second.find("result"));
    third.send({ t: "bye" }, 2);
    await third.closed;
    expect(runsLeft(home)).toEqual([]);
    expect(records(home).map((r) => r.runId)).toEqual(["keep-1"]);
  }, 300_000);

  it("stops a dev server whose client went silent for its orphan window, and forgets it", async () => {
    const { home, request, worktree } = boxFor("echo started; sleep 20; touch late");
    const lifetime: Lifetime = { kind: "service", orphanMs: 2000 };
    const first = await startRun(home, "silent-1", { ...request, needs: { ...request.needs, watch: true, lifetime } });
    await until(() => (text(first.frames()).includes("started") ? true : undefined), "the command to start");
    first.child.kill("SIGKILL");
    const record = await until(() => records(home).find((r) => r.runId === "silent-1"), "the cancelled record");
    expect(record.outcome).toBe("cancelled");
    await until(() => (runsLeft(home).length === 0 ? true : undefined), "the owner to exit");
    expect(fs.existsSync(path.join(worktree, "late"))).toBe(false);
    const again = link(home, "silent-1", false);
    again.hello(0);
    await again.closed;
    expect(again.lines).toEqual([{ t: "gone", why: "unknown" }]);
  }, 300_000);

  it("stops an older check of the same script when a start with newer files arrives, and keeps what it said for its client", async () => {
    const { dir, home, bare, request } = boxFor("true");
    write(dir, "a.txt", "b\n");
    git(dir, "commit", "-qam", "next");
    execFileSync("git", ["push", "-q", bare, "HEAD:refs/heads/next"], { cwd: dir });
    const older = { ...request, script: "check", argv: ["sh", "-c", "echo started; sleep 60; touch late"], job: jobKey("2") };
    const first = await startRun(home, "old-1", older);
    await until(() => (text(first.frames()).includes("started") ? true : undefined), "the older check to start");
    first.child.kill("SIGKILL");
    await first.closed;

    const newer = await startRun(home, "new-1", { ...older, state: git(dir, "rev-parse", "HEAD"), argv: ["sh", "-c", "echo newer"], job: jobKey("3") });
    await until(() => newer.find("exit"), "the newer check's exit");
    newer.send({ t: "bye" }, 2);
    expect(await until(() => records(home).find((r) => r.runId === "old-1"), "the older record")).toMatchObject({ outcome: "cancelled", exitCode: 130 });

    const collect = await startRun(home, "old-2", older);
    await until(() => collect.find("exit"), "the older check's exit");
    expect(text(collect.frames(), "err")).toContain("a newer start of `check` in this worktree replaced it");
    collect.send({ t: "bye" }, 2);
    await Promise.all([collect.closed, newer.closed]);
    await until(() => (runsLeft(home).length === 0 ? true : undefined), "both jobs to be forgotten");
  }, 300_000);

  it("stops a check at its own timeoutMinutes, or once it has written nothing for its own stallMinutes, and says which key lengthens each", async () => {
    const stopped = async (runId: string, script: string, limits: Record<string, number>) => {
      const { home, request, worktree } = boxFor(script);
      const project = parseRemoteProject({ setup: [], include: [], timeoutMinutes: 600, commands: { check: limits } }, "vibestack.json: remote", "strict");
      const run = await startRun(home, runId, { ...request, script: "check", needs: requirementsFor([project], "check") });
      const exit = await until(() => run.find("exit"), "the exit frame");
      run.send({ t: "bye" }, 2);
      await run.closed;
      await until(() => (runsLeft(home).length === 0 ? true : undefined), "the owner to exit and forget the job");
      return { record: exit.frame.t === "exit" && exit.frame.record, out: text(run.frames()), said: text(run.frames(), "err"), late: fs.existsSync(path.join(worktree, "late")) };
    };
    const [ceiling, stall] = await Promise.all([
      stopped("limit-1", "echo started; sleep 60; touch late", { timeoutMinutes: 0.05 }),
      // It writes for longer than its stall window: output is progress.
      stopped("stall-1", "for i in 1 2 3 4 5 6 7 8; do echo $i; sleep 1; done; sleep 60; touch late", { stallMinutes: 0.1 }),
    ]);
    expect(ceiling).toMatchObject({ record: { outcome: "cancelled", exitCode: 130 }, late: false });
    expect(ceiling.said).toContain("a longer limit is remote.timeoutMinutes in vibestack.json");
    expect(stall).toMatchObject({ record: { outcome: "cancelled", exitCode: 130 }, out: "1\n2\n3\n4\n5\n6\n7\n8\n", late: false });
    expect(stall.said).toContain("a longer wait is remote.stallMinutes in vibestack.json");
  }, 300_000);

  it("reports a command that cannot start as a failed run, and the box stays up", async () => {
    const { home, request } = boxFor("true");
    const first = await startRun(home, "nostart-1", { ...request, argv: ["no-such-program-vsr"] });
    const exit = await until(() => first.find("exit"), "the exit frame");
    expect(exit.frame.t === "exit" && exit.frame.record).toMatchObject({ outcome: "failed", exitCode: 127 });
    first.send({ t: "bye" }, 2);
    await first.closed;
  }, 300_000);

  it("brings outputs back once, and a run's outputs survive the pruning of older runs", async () => {
    const { home, request } = boxFor("true");
    const bare = path.join(home, ".vibestack", "repos", "r.git");
    const finish = async (runId: string, script: string, delivered: string | null) => {
      const run = await startRun(home, runId, { ...request, delivered, argv: ["sh", "-c", script], job: jobKey(runId.replace(/\D/g, "")) });
      await until(() => run.find("exit"), "the exit frame");
      run.send({ t: "bye" }, 2);
      await run.closed;
      const result = run.find("result")?.frame;
      return result?.t === "result" ? result : null;
    };
    const made = await finish("outs-1", "mkdir -p gen && echo x > gen/x.txt", null);
    expect(made).not.toBeNull();
    expect(await finish("outs-2", "true", made!.result)).toBeNull();
    for (let i = 0; i < 25; i++) execFileSync("git", ["update-ref", `refs/vs/k/out/0-${String(i).padStart(2, "0")}`, request.state], { cwd: bare });
    const next = await finish("outs-3", "echo y > gen/y.txt", made!.result);
    expect(next && execFileSync("git", ["diff", "--name-only", next.base, next.result], { cwd: bare, encoding: "utf8" }).trim()).toBe("gen/y.txt");
    const outs = execFileSync("git", ["for-each-ref", "--format=%(refname)", "refs/vs/k/out/"], { cwd: bare, encoding: "utf8" }).trim().split("\n");
    expect(outs).toHaveLength(20);
    expect(outs).toContain(next!.ref);
  }, 300_000);

  it("runs none of the user's commands for a client that never acknowledged the run", async () => {
    const { home, request, worktree } = boxFor("touch ran", ["touch setup-ran"]);
    const first = await startRun(home, "gate-1", request, false);
    await until(() => first.find("synced"), "synced");
    first.child.kill("SIGKILL");
    await until(() => (fs.existsSync(path.join(home, ".vibestack", "runs")) && runsLeft(home).length === 0 ? true : undefined), "the owner to give up");
    expect(fs.existsSync(path.join(worktree, "setup-ran"))).toBe(false);
    expect(fs.existsSync(path.join(worktree, "ran"))).toBe(false);
  }, 300_000);

  // The real client, its `ssh` replaced by a program that runs the box's side on this machine under the box's home.
  it("detaches a check when its client gets SIGTERM, exiting 75 with the run's id; the same command run again gets every line once and the command's own exit code though its files cannot be fetched, and the next run brings them", async () => {
    const laptop = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-laptop-"));
    const home = fs.mkdtempSync("/tmp/vsb-");
    dirs.push(laptop, home);
    const dir = repo({ "a.txt": "a\n", "vibestack.json": JSON.stringify({ remote: { setup: [], include: [] } }) });
    write(dir, ".git/vibestack-remote.json", "{}");
    write(laptop, ".config/vibestack/remote.json", JSON.stringify({ defaultProvider: "pool", providers: { pool: { kind: "ssh", boxes: [{ name: "b", host: "box.test" }] } }, homeFiles: [] }));
    // A box that is already prepared: Node, this agent, and the client's record of both.
    const agent = agentDigest(agentFiles());
    fs.mkdirSync(path.join(home, ".vibestack", "node", "bin"), { recursive: true });
    fs.symlinkSync(process.execPath, path.join(home, ".vibestack", "node", "bin", "node"));
    for (const file of agentFiles()) write(home, path.join(".vibestack", "agent", agent, path.basename(file)), fs.readFileSync(file, "utf8"));
    write(laptop, path.join(".cache", "vibestack", "remote", "box", `${digest("b")}.json`), JSON.stringify({ agent, homeFiles: digest("") }));
    write(laptop, "bin/ssh", `#!/bin/sh
while [ $# -gt 0 ]; do
  case "$1" in
    -O) exit 0 ;;
    -o|-p|-i|-L) shift 2 ;;
    -*) shift ;;
    *) break ;;
  esac
done
shift
cd "${home}" && HOME="${home}" exec sh -c "$*"
`);
    fs.chmodSync(path.join(laptop, "bin", "ssh"), 0o755);
    const script = `for i in 1 2 3; do echo $i; done; ${GATE}; for i in 4 5 6; do echo $i; done; mkdir -p gen; echo made > gen/out.txt; exit 7`;
    const client = (command: string) => {
      const child = spawn(process.execPath, [path.join(import.meta.dirname, "..", "cli.ts"), "exec", "vsr", "sh", "-c", command], {
        cwd: dir, stdio: ["ignore", "pipe", "pipe"],
        env: { ...process.env, HOME: laptop, XDG_CONFIG_HOME: "", XDG_CACHE_HOME: "", VIBESTACK_REMOTE: "", PATH: `${path.join(laptop, "bin")}:${process.env.PATH}` },
      });
      const said = { out: "", err: "" };
      child.stdout.on("data", (chunk: Buffer) => { said.out += chunk.toString(); });
      child.stderr.on("data", (chunk: Buffer) => { said.err += chunk.toString(); });
      return { child, said, code: new Promise<number | null>((resolve) => child.on("close", resolve)) };
    };

    const first = client(script);
    await until(() => (first.said.out.includes("3\n") ? true : undefined), "the check's first lines");
    first.child.kill("SIGTERM");
    expect({ code: await first.code, out: first.said.out }).toEqual({ code: EXIT_UNAVAILABLE, out: "1\n2\n3\n" });
    const runId = /detached: `sh -c .*` keeps running on the box \(run ([\w-]+)\)\. Run the same command again to pick it up\./.exec(first.said.err)?.[1];
    expect(runId).toBeDefined();
    expect(owned(home, runId!)).toBe(true);

    // The check ends with nobody there, and its files cannot be fetched: the box lost the ref that holds them.
    const [worktree] = fs.readdirSync(path.join(home, "vs"));
    fs.writeFileSync(path.join(home, "vs", worktree!, "go"), "");
    await until(() => (owned(home, runId!) ? undefined : true), "the check to end and its owner to leave");
    const [bare] = fs.readdirSync(path.join(home, ".vibestack", "repos"));
    const inBare = (...args: string[]) => git(path.join(home, ".vibestack", "repos", bare!), ...args);
    for (const ref of inBare("for-each-ref", "--format=%(refname)", "refs/vs/").split("\n").filter((name) => name.includes("/out/"))) inBare("update-ref", "-d", ref);

    const second = client(script);
    expect({ code: await second.code, out: second.said.out }).toEqual({ code: 7, out: "1\n2\n3\n4\n5\n6\n" });
    expect(second.said.err).toContain(`attached to run ${runId} (finished`);
    expect(second.said.err).toMatch(/the files `sh -c .*` wrote could not be brought back \(.*\); the next run brings them/);
    expect(fs.existsSync(path.join(dir, "gen"))).toBe(false);
    await until(() => (runsLeft(home).length === 0 ? true : undefined), "the collected job to be forgotten");

    const third = client("true");
    expect({ code: await third.code, out: third.said.out }).toEqual({ code: 0, out: "" });
    expect(read(dir, "gen/out.txt")).toBe("made\n");
  }, 300_000);
});

describe("jobs", () => {
  const MIN = 60_000;
  const result: Lifetime = { kind: "result", ceilingMs: 1440 * MIN, stallMs: 45 * MIN };
  const service: Lifetime = { kind: "service", orphanMs: 12 * 60 * MIN };
  /** A clock `age` after the job started, its client last heard `silent` ago, its last progress `idle` ago. */
  const at = (age: number, silent: number, idle: number, confirmed = true): [JobClock, number] => [{ startedAt: 0, lastClientAt: age - silent, lastProgressAt: age - idle, confirmed }, age];

  it("stops a job only by its lifetime: unconfirmed, ceiling and stall for checks, client silence for dev servers", () => {
    const rows: [string, Lifetime, [JobClock, number], ReturnType<typeof judge>][] = [
      ["unconfirmed within the lease", result, at(200_000, 200_000, 0, false), { kind: "go" }],
      ["unconfirmed past the lease", result, at(241_000, 0, 0, false), { kind: "stop", reason: "orphaned" }],
      ["unconfirmed dev server past the lease", service, at(241_000, 0, 0, false), { kind: "stop", reason: "orphaned" }],
      ["check whose client is silent for a day", result, at(1000 * MIN, 999 * MIN, 0), { kind: "go" }],
      ["check past its ceiling", result, at(1441 * MIN, 0, 0), { kind: "stop", reason: "ceiling" }],
      ["check past its ceiling and stalled", result, at(1441 * MIN, 0, 50 * MIN), { kind: "stop", reason: "ceiling" }],
      ["check with no progress for the stall window", result, at(100 * MIN, 0, 46 * MIN), { kind: "stop", reason: "stalled" }],
      ["check with progress just inside the stall window", result, at(100 * MIN, 0, 44 * MIN), { kind: "go" }],
      ["dev server with a silent client inside its window", service, at(700 * MIN, 600 * MIN, 600 * MIN), { kind: "go" }],
      ["dev server with a silent client past its window", service, at(800 * MIN, 721 * MIN, 0), { kind: "stop", reason: "orphaned" }],
      ["dev server running for days with a client", service, at(5000 * MIN, 0, 5000 * MIN), { kind: "go" }],
    ];
    expect(rows.map(([name, lifetime, [clock, now]]) => [name, judge(clock, lifetime, now)])).toEqual(rows.map(([name, , , verdict]) => [name, verdict]));
  });

  it("keeps every frame but output in its journal, and the first and newest output past its limit, across a reopen", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-journal-"));
    dirs.push(dir);
    const journal = openJournal(dir, 8192);
    const out = (i: number): FromBox => ({ t: "out", data: Buffer.from(`line ${String(i).padStart(3, "0")} ${"x".repeat(80)}\n`).toString("base64") });
    journal.append({ t: "phase", phase: "setup", detail: "install" });
    for (let i = 0; i < 200; i++) {
      journal.append(out(i));
      if (i === 100) journal.append({ t: "synced", state: "a".repeat(40) });
    }
    expect(journal.append({ t: "exit", record: { exitCode: 0 } as RunRecord })).toBe(203);
    journal.close();
    const read = openJournal(dir, 8192);
    const entries = [...read.read(0)];
    const frames = entries.map(({ line }) => decodeFromBox(line) as Numbered<FromBox>);
    const lines = frames.flatMap(({ frame }) => (frame.t === "out" ? [Buffer.from(frame.data, "base64").toString().slice(0, 8)] : []));
    expect(frames.filter(({ frame }) => frame.t !== "out").map(({ n, frame }) => [n, frame.t])).toEqual([[1, "phase"], [103, "synced"], [203, "exit"]]);
    expect(lines.slice(0, 2)).toEqual(["line 000", "line 001"]);
    expect(lines.at(-1)).toBe("line 199");
    expect(lines).not.toContain("line 120");
    expect(entries.map(({ n }) => n)).toEqual([...entries.map(({ n }) => n)].sort((a, b) => a - b));
    expect(entries.reduce((sum, { line }, i) => sum + (frames[i]!.frame.t === "out" ? Buffer.byteLength(line) : 0), 0)).toBeLessThanOrEqual(8192);
    expect([...read.read(150)].every(({ n }) => n > 150)).toBe(true);
    const tail = [...read.read(0, 3)].map(({ line }) => decodeFromBox(line) as Numbered<FromBox>);
    expect(tail.flatMap(({ frame }) => (frame.t === "out" ? [Buffer.from(frame.data, "base64").toString().slice(0, 8)] : []))).toEqual(["line 197", "line 198", "line 199"]);
    expect(read.append({ t: "fatal", message: "after" })).toBe(204);
    read.close();
  });

  it("keeps a box on while its job lives and once more when it ends, and says when it cannot", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-stayon-"));
    dirs.push(dir);
    const ticks = path.join(dir, "ticks");
    const count = () => (fs.existsSync(ticks) ? fs.readFileSync(ticks, "utf8").length : 0);
    let end: () => void = () => undefined;
    const ended = new Promise<void>((resolve) => { end = resolve; });
    expect(await keepOn({ argv: ["sh", "-c", `printf "$BOAT_NO_UPDATE" >> ${ticks}`], everyMs: 50, idleMs: 150 }, ended)).toBe("self");
    for (let waited = 0; count() < 3 && waited < 60_000; waited += 25) await new Promise((resolve) => setTimeout(resolve, 25));
    const before = count();
    end();
    for (let waited = 0; count() <= before && waited < 60_000; waited += 25) await new Promise((resolve) => setTimeout(resolve, 25));
    const after = count();
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(count()).toBe(after);
    expect(fs.readFileSync(ticks, "utf8")).toMatch(/^1+$/);
    expect(await keepOn({ argv: ["false"], everyMs: 50, idleMs: 150 }, Promise.resolve())).toBe("laptop");
  }, 120_000);
});

describe("lock", () => {
  it("lets one process at a time past a lock whose holder died, however many take it over at once", async () => {
    const dead = spawn(process.execPath, ["-e", ""]);
    await new Promise((resolve) => dead.on("close", resolve));
    for (let round = 0; round < 4; round++) {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-lock-"));
      dirs.push(dir);
      const lock = path.join(dir, "lock");
      fs.mkdirSync(lock);
      fs.writeFileSync(path.join(lock, "pid"), String(dead.pid));
      const inside = JSON.stringify(path.join(dir, "inside"));
      const body = `import fs from "node:fs"; import { withLock } from ${JSON.stringify(path.join(import.meta.dirname, "..", "lock.ts"))};
        await withLock(${JSON.stringify(lock)}, async () => { fs.writeFileSync(${inside}, "", { flag: "wx" }); await new Promise((r) => setTimeout(r, 30)); fs.rmSync(${inside}); });`;
      const codes = await Promise.all(Array.from({ length: 8 }, () => new Promise<number | null>((resolve) => {
        spawn(process.execPath, ["--input-type=module", "-e", body], { stdio: "ignore" }).on("close", resolve);
      })));
      expect({ round, codes }).toEqual({ round, codes: Array(8).fill(0) });
      expect(fs.readdirSync(dir)).toEqual([]);
    }
  }, 60_000);

  it("never takes over a live holder's lock, however long it holds it", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-lock-"));
    dirs.push(dir);
    const log = path.join(dir, "log");
    const holder = (name: string, ms: number) => spawn(process.execPath, ["--input-type=module", "-e",
      `import fs from "node:fs"; import { withLock } from ${JSON.stringify(path.join(import.meta.dirname, "..", "lock.ts"))};
      await withLock(${JSON.stringify(path.join(dir, "lock"))}, async () => { fs.appendFileSync(${JSON.stringify(log)}, "${name} in\\n"); await new Promise((r) => setTimeout(r, ${ms})); fs.appendFileSync(${JSON.stringify(log)}, "${name} out\\n"); }, 200);`,
    ], { stdio: "ignore" });
    const closed = (child: ReturnType<typeof spawn>) => new Promise((resolve) => child.on("close", resolve));
    const first = holder("a", 2000);
    for (let waited = 0; !fs.existsSync(log) && waited < 60_000; waited += 25) await new Promise((resolve) => setTimeout(resolve, 25));
    await Promise.all([closed(first), closed(holder("b", 0))]);
    expect(fs.readFileSync(log, "utf8")).toBe("a in\na out\nb in\nb out\n");
  }, 90_000);
});

describe("providers", () => {
  it("sizes boat sandboxes with headroom over the run limit", () => {
    expect(boatTypeFor(2 * 1024 ** 3, 2)).toBe("small");
    expect(boatTypeFor(8 * 1024 ** 3, 4)).toBe("large");
    expect(boatTypeFor(16 * 1024 ** 3, 4)).toBe("xlarge");
    expect(boatTypeFor(64 * 1024 ** 3, 4, "large")).toBe("large");
  });

  it("has a boat box keep itself on for its idle time, renewed at a third of it, and leaves an ssh box alone", () => {
    const cache = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-cache-"));
    dirs.push(cache);
    vi.stubEnv("XDG_CACHE_HOME", cache);
    try {
      expect(boatProvider("boat", { kind: "boat" }).stayOn()).toEqual({ argv: ["boat", "extend", "self", "--ttl", "1800"], everyMs: 600_000, idleMs: 1_800_000 });
      expect(boatProvider("boat", { kind: "boat", idleMinutes: 12 }).stayOn()).toEqual({ argv: ["boat", "extend", "self", "--ttl", "720"], everyMs: 240_000, idleMs: 720_000 });
      expect(providerFor({ defaultProvider: "pool", providers: { pool: { kind: "ssh", boxes: [] } }, homeFiles: [], onUnavailable: "fail" }, null).stayOn()).toBeNull();
    } finally {
      vi.unstubAllEnvs();
    }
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
