import { execFileSync, spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { addressOf, boatTypeFor, findKey, jsonValues } from "../boat.ts";
import { depotPaths, gcDepot, openDepot } from "../depot.ts";
import { emptyLedger, type Ledger } from "../packs.ts";
import { findWorktree, normalizeOrigin } from "../machine.ts";
import { planSetup, provisionDue, toolFingerprint, type ProvisionRecord, type SetupRecord } from "../prepare.ts";
import { BOX_NODE, parseRemoteProject, requirementsFor, route, scriptOf, type Requirements } from "../project.ts";
import { applyDelta, planDelta, safePath, snapshot } from "../tree.ts";
import { around, harvest, ledgerAfter, seedPool } from "../warm.ts";
import { decodeFromBox, decodeToBox, encode, lineReader, type FromBox, type Link, type Numbered, type RunRecord, type RunRequest, type ToBox } from "../wire.ts";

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
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function until<T>(read: () => T | undefined, what: string, ms = 120_000): Promise<T> {
  const deadline = Date.now() + ms;
  for (;;) {
    const value = read();
    if (value !== undefined) return value;
    if (Date.now() > deadline) throw new Error(`timed out waiting for ${what}`);
    await sleep(25);
  }
}

const BOOTSTRAP = path.join(import.meta.dirname, "..", "bootstrap.sh");
const FAKE_NODE = "9.9.9";
const hasXz = spawnSync("xz", ["--version"]).status === 0;

/**
 * A directory to put first on PATH, standing in for the network and root: its
 * `curl` answers any download with an archive of Node FAKE_NODE, whose `node`
 * prints its version and runs shell scripts and whose `npm install` leaves a
 * `pnpm` that makes node_modules; `sudo` refuses. curl and pnpm record their
 * calls under $HOME.
 */
function fakeToolchain(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-tools-"));
  dirs.push(dir);
  const script = (file: string, body: string) => { write(dir, file, body); fs.chmodSync(path.join(dir, file), 0o755); };
  const pnpm = `#!/bin/sh\necho "$*" >> "$HOME/pnpm-calls"\ncase "$1" in -v) echo 10.0.0 ;; install) mkdir -p node_modules ;; esac\n`;
  script(`dist/node-v${FAKE_NODE}/bin/node`, `#!/bin/bash\nif [ "$1" = -v ]; then echo v${FAKE_NODE}; else exec /bin/bash "$@"; fi\n`);
  script(`dist/node-v${FAKE_NODE}/bin/npm`, `#!/usr/bin/env node\nprintf '%s' '${pnpm}' > "$(dirname "$0")/pnpm" && chmod 755 "$(dirname "$0")/pnpm"\n`);
  execFileSync("tar", ["-cJf", path.join(dir, "node.tar.xz"), "-C", path.join(dir, "dist"), `node-v${FAKE_NODE}`]);
  script("bin/curl", `#!/bin/sh\n{ readlink "$HOME/.vibestack/node" || echo none; } >> "$HOME/curl-calls"\ncat "${path.join(dir, "node.tar.xz")}"\n`);
  script("bin/sudo", "#!/bin/sh\nexit 1\n");
  return path.join(dir, "bin");
}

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
    expect(() => parseRemoteProject({ node: "26" }, "x", "strict")).toThrow(/node must be an exact version/);
    expect(parseRemoteProject({ node: "26.14.0", start: ["db up"] }, "x", "strict")).toEqual({ node: "26.14.0", start: ["db up"] });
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
    expect(requirementsFor([], null).node).toBe(BOX_NODE);
    expect(requirementsFor([{ node: "26.14.0" }], null).node).toBe("26.14.0");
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
});

describe("wire", () => {
  it("round-trips numbered frames and link lines, and rejects malformed ones", () => {
    const sha = "a".repeat(40);
    expect(decodeToBox(encode({ t: "pushed", state: sha, ref: "refs/vs/k/incoming/1" }, 3))).toEqual({ n: 3, frame: { t: "pushed", state: sha, ref: "refs/vs/k/incoming/1" } });
    expect(decodeFromBox(encode({ t: "port", port: 5173, open: true }, 1))).toEqual({ n: 1, frame: { t: "port", port: 5173, open: true } });
    expect(decodeToBox(encode({ t: "bye" }, 9))).toEqual({ n: 9, frame: { t: "bye" } });
    expect(decodeToBox(encode({ t: "hello", seen: 4 }))).toEqual({ t: "hello", seen: 4 });
    expect(decodeFromBox(encode({ t: "ack", n: 2, run: "r1" }))).toEqual({ t: "ack", n: 2, run: "r1" });
    expect(decodeFromBox(encode({ t: "gone" }))).toEqual({ t: "gone" });
    expect(() => decodeToBox(encode({ t: "pushed", state: sha, ref: "refs/heads/main" }, 1))).toThrow();
    expect(() => decodeToBox(encode({ t: "stdin-end" }))).toThrow();
    expect(() => decodeToBox(encode({ t: "stdin-end" }, 0))).toThrow();
    expect(() => decodeToBox(JSON.stringify({ t: "hello", seen: -1 }))).toThrow();
    expect(() => decodeFromBox(encode({ t: "phase", phase: "bogus" as "setup", detail: "" }, 1))).toThrow();
  });
});

// A real box agent on this machine: `box.ts run` relays, a detached `box.ts own` runs.
describe("run links", () => {
  const BOX = path.join(import.meta.dirname, "..", "box.ts");

  const isAck = (line: Numbered<FromBox> | Link) => !("frame" in line) && line.t === "ack";

  /** A box home whose bare repository already holds the worktree's commit, a request to run `script` there, and `advance` to commit more files and get their state. */
  function boxFor(script: string, setup: string[] = [], files: Record<string, string> = { "a.txt": "a\n" }) {
    const dir = repo(files);
    // Unix socket paths are short on macOS: keep the box home under /tmp.
    const home = fs.mkdtempSync("/tmp/vsb-");
    dirs.push(home);
    const bare = path.join(home, ".vibestack", "repos", "r.git");
    execFileSync("git", ["init", "-q", "--bare", bare]);
    execFileSync("git", ["push", "-q", bare, "HEAD:refs/heads/main"], { cwd: dir });
    const state = execFileSync("git", ["rev-parse", "HEAD"], { cwd: dir, encoding: "utf8" }).trim();
    const request: RunRequest = {
      agent: "test", repoKey: "r", key: "k", worktree: path.join(home, "wt"), home, cwd: "", origin: null, originToken: null,
      state, head: null, delivered: null, argv: ["sh", "-c", script], script: null, env: {},
      needs: { ...requirementsFor([{ setup, include: [] }], null), node: process.versions.node },
    };
    const advance = (changed: Record<string, string>) => {
      for (const [file, body] of Object.entries(changed)) write(dir, file, body);
      execFileSync("git", ["commit", "-q", "-a", "-m", "next"], { cwd: dir });
      execFileSync("git", ["push", "-q", bare, "HEAD:refs/heads/main"], { cwd: dir });
      return git(dir, "rev-parse", "HEAD");
    };
    return { home, request, worktree: path.join(home, "wt"), advance };
  }

  function link(home: string, runId: string, fresh: boolean, acknowledge = true, env: NodeJS.ProcessEnv = {}) {
    const child = spawn(process.execPath, [BOX, "run", runId, ...(fresh ? ["new"] : [])], {
      env: { ...process.env, HOME: home, VS_LEASE_MS: "5000", ...env }, stdio: ["pipe", "pipe", "pipe"],
    });
    const lines: (Numbered<FromBox> | Link)[] = [];
    child.stdout.on("data", lineReader((line) => lines.push(decodeFromBox(line))));
    // A test that kills the link may still have a ping in flight: that write fails, as a dropped ssh link's would.
    child.stdin.on("error", () => undefined);
    const send = (frame: ToBox | Link, n?: number) => { if (child.stdin.writable) child.stdin.write(encode(frame, n)); };
    const frames = () => lines.filter((line): line is Numbered<FromBox> => "frame" in line);
    // Like the client: acknowledge what arrived, often enough to keep the lease.
    const ping = setInterval(() => { if (acknowledge && lines.some(isAck)) send({ t: "ack", n: frames().at(-1)?.n ?? 0 }); }, 200);
    const closed = new Promise<void>((resolve) => child.on("close", () => { clearInterval(ping); resolve(); }));
    const find = <T extends FromBox["t"]>(t: T) => frames().find((line) => line.frame.t === t);
    return { child, lines, send, frames, find, closed };
  }

  /** A first link that starts `request` as `runId` and, like the client, acknowledges the run. */
  async function startRun(home: string, runId: string, request: RunRequest, acknowledge = true, env: NodeJS.ProcessEnv = {}) {
    const first = link(home, runId, true, acknowledge, env);
    first.send({ t: "hello", seen: 0 });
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
  const runsLeft = (home: string) => fs.readdirSync(path.join(home, ".vibestack", "runs"));

  it("keeps a run going through a dropped link and replays exactly what the client missed", async () => {
    const { home, request, worktree } = boxFor("for i in 1 2 3 4 5 6; do echo $i; sleep 0.3; done; echo done > out.txt");
    const first = await startRun(home, "drop-1", request);
    await until(() => (text(first.frames()).includes("2\n") ? true : undefined), "output 2");
    first.child.kill("SIGKILL");
    await first.closed;
    const seen = first.frames().at(-1)!.n;

    const second = link(home, "drop-1", false);
    second.send({ t: "hello", seen });
    second.send({ t: "ack", n: seen });
    const exit = await until(() => second.find("exit"), "the exit frame");
    const replayed = second.frames().map((line) => line.n);
    expect(replayed[0]).toBe(seen + 1);
    expect(replayed).toEqual(replayed.map((_, i) => seen + 1 + i));
    expect(text([...first.frames(), ...second.frames()])).toBe("1\n2\n3\n4\n5\n6\n");
    expect(exit.frame.t === "exit" && exit.frame.record).toMatchObject({ runId: "drop-1", outcome: "exited", exitCode: 0 });
    expect(second.find("result")).toBeDefined();
    expect(fs.readFileSync(path.join(worktree, "out.txt"), "utf8")).toBe("done\n");
    second.send({ t: "bye" }, 2);
    await second.closed;
    await until(() => (runsLeft(home).length === 0 ? true : undefined), "the owner to exit");
  }, 300_000);

  it("stops the run of a client that goes silent, after the lease", async () => {
    const { home, request, worktree } = boxFor("echo started; sleep 20; touch late");
    const first = await startRun(home, "silent-1", request);
    await until(() => (text(first.frames()).includes("started") ? true : undefined), "the command to start");
    first.child.kill("SIGKILL");
    const record = await until(() => records(home).find((r) => r.runId === "silent-1"), "the cancelled record");
    expect(record.outcome).toBe("cancelled");
    await until(() => (runsLeft(home).length === 0 ? true : undefined), "the owner to exit");
    expect(fs.existsSync(path.join(worktree, "late"))).toBe(false);
    const again = link(home, "silent-1", false);
    again.send({ t: "hello", seen: 0 });
    await again.closed;
    expect(again.lines).toEqual([{ t: "gone" }]);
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
      const run = await startRun(home, runId, { ...request, delivered, argv: ["sh", "-c", script] });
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

  /** Runs `request` to its exit as `runId`, says bye, and returns its record, output and [remote] lines. */
  async function finish(home: string, runId: string, request: RunRequest, env: NodeJS.ProcessEnv = {}) {
    const run = await startRun(home, runId, request, true, env);
    const exit = await until(() => run.find("exit"), "the exit frame");
    run.send({ t: "bye" }, 2);
    await run.closed;
    return { record: exit.frame.t === "exit" ? exit.frame.record : null, out: text(run.frames()), err: text(run.frames(), "err") };
  }

  const lines = (file: string) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim().split("\n") : []);

  it("shares spec results between worktrees of a repository through the box's depot, from a failed run too, and takes a result a worktree made again", async () => {
    const { home, request } = boxFor("true");
    const hex = "0123456789abcdef01234567";
    const simulate = `simulate-${hex}.json.zst`;
    const action = `action-${hex}.json.zst`;
    const writes = `mkdir -p .spec-cache/formal apps/old/.spec-cache && echo s > .spec-cache/${simulate} && echo a > .spec-cache/formal/${action} && echo o > apps/old/.spec-cache/${action} && echo t > .spec-cache/${simulate}.tmp-1 && exit 1`;
    const first = await finish(home, "spec-1", { ...request, argv: ["sh", "-c", writes] });
    expect(first.record).toMatchObject({ exitCode: 1, warm: { seeded: 0, harvested: 3, store: "linked" } });
    const pool = path.join(home, ".vibestack-depot", "spec", "r");
    const pooled = () => [".spec-cache", ".spec-cache~formal", "apps~old~.spec-cache"].map((slug) => fs.readdirSync(path.join(pool, slug)));
    expect(pooled()).toEqual([[simulate], [action], [action]]);

    const again = `test -f .spec-cache/${simulate} && test -f .spec-cache/formal/${action} && test ! -e apps && echo recomputed > made && mv made .spec-cache/${simulate}`;
    const second = await finish(home, "spec-2", { ...request, key: "k2", worktree: path.join(home, "wt2"), argv: ["sh", "-c", again] });
    expect(second.record).toMatchObject({ exitCode: 0, warm: { seeded: 2, harvested: 1 } });
    expect(second.err).toContain("[remote] warm: 2 spec results seeded, 1 new shared");
    expect([pooled(), read(pool, `.spec-cache/${simulate}`)]).toEqual([[[simulate], [action], [action]], "recomputed\n"]);
  }, 300_000);

  it("runs only the setup steps a worktree has not run, provision when its commands or a lockfile change, and start once per boot", async () => {
    const { home, request, advance } = boxFor("true", [], { "a.txt": "a\n", "pnpm-lock.yaml": "v1\n", "src/a.ts": "1\n" });
    const log = path.join(home, "log");
    const says = (word: string) => `echo ${word} >> ${log}`;
    const install = `echo "A $(cat pnpm-lock.yaml)" >> ${log}; ! grep -q bad pnpm-lock.yaml`;
    const needs = (setup: string[], provision: string): Requirements => ({ ...request.needs, setupInputs: ["pnpm-lock.yaml", "src/**"], setup, provision: [says(provision)], start: [says("S")] });
    const ran: string[] = [];
    let state = request.state;
    const next = async (id: string, setup: string[], provision: string, expected: string[]) => {
      const done = await finish(home, id, { ...request, state, needs: needs(setup, provision) });
      ran.push(...expected);
      expect({ id, log: lines(log) }).toEqual({ id, log: ran });
      return done;
    };
    await next("setup-1", [install], "P1", ["A v1", "P1", "S"]);
    await next("setup-2", [install, says("B")], "P2", ["P2", "B"]);
    state = advance({ "src/a.ts": "2\n" });
    await next("setup-3", [install, says("B")], "P2", ["A v1", "B"]);
    state = advance({ "pnpm-lock.yaml": "v2\n" });
    await next("setup-4", [install, says("B")], "P2", ["A v2", "B", "P2"]);
    fs.writeFileSync(path.join(home, ".vibestack", "state", "k", "started"), "another boot");
    await next("setup-5", [install, says("B")], "P2", ["S"]);
    state = advance({ "pnpm-lock.yaml": "bad\n" });
    const failed = await next("setup-6", [install, says("B")], "P2", ["A bad"]);
    expect(failed.record).toMatchObject({ outcome: "failed", exitCode: 1 });
    expect(failed.err).toContain("[remote] setup failed with exit 1");
    state = advance({ "pnpm-lock.yaml": "v2\n" });
    await next("setup-7", [install, says("B")], "P2", ["A v2", "B"]);
  }, 600_000);

  it.skipIf(!hasXz)("installs the Node a project pins beside the box's, hands commands the depot's stores, and leaves an install command to install", async () => {
    const turbo = JSON.stringify({ remoteCache: { apiUrl: "https://cache.example" } });
    const { home, request, advance } = boxFor("true", [], { "a.txt": "a\n", "package.json": "{}\n", "pnpm-lock.yaml": "v1\n", "tools/vibestack/turbo.json": turbo });
    write(home, ".config/vibestack/turbo-cache.json", JSON.stringify({ apiUrl: "https://cache.example", writeToken: "write", boxToken: "box" }));
    const env = { PATH: `${fakeToolchain()}:${process.env.PATH}` };
    const log = path.join(home, "log");
    const says = (word: string) => `echo ${word} >> ${log}`;
    const needs: Requirements = { ...request.needs, node: FAKE_NODE, setup: [says("A")], provision: [says("P")], start: [says("S")] };
    const install = { ...request, needs, argv: ["pnpm", "install"] };
    const shows = "node -v; echo $npm_config_store_dir; echo $TURBO_CACHE_DIR; echo $TURBO_API $TURBO_TOKEN";

    expect((await finish(home, "node-1", install, env)).record).toMatchObject({ exitCode: 0 });
    expect([lines(log), lines(path.join(home, "pnpm-calls")), lines(path.join(home, "curl-calls"))]).toEqual([[], ["-v", "install"], ["none"]]);
    await finish(home, "node-2", install, env);
    expect(lines(log)).toEqual(["A"]);
    const shown = await finish(home, "node-3", { ...request, needs, argv: ["sh", "-c", shows] }, env);
    const depot = path.join(home, ".vibestack-depot");
    expect(shown.out.split("\n")).toEqual([`v${FAKE_NODE}`, path.join(depot, "pnpm-store"), path.join(depot, "turbo", "r"), "https://cache.example box", ""]);
    expect(lines(log)).toEqual(["A", "P", "S"]);
    const state = advance({ "pnpm-lock.yaml": "v2\n" });
    await finish(home, "node-4", { ...install, state }, env);
    expect(lines(log)).toEqual(["A", "P", "S"]);
    await finish(home, "node-5", { ...request, state, needs }, env);
    expect(lines(log)).toEqual(["A", "P", "S", "A", "P"]);
    expect([lines(path.join(home, "curl-calls")), fs.readdirSync(path.join(home, ".vibestack")).filter((name) => name.includes(".part-"))]).toEqual([["none"], []]);
  }, 600_000);

  it("runs none of the user's commands for a client that never acknowledged the run", async () => {
    const { home, request, worktree } = boxFor("touch ran", ["touch setup-ran"]);
    const first = await startRun(home, "gate-1", request, false);
    await until(() => first.find("synced"), "synced");
    first.child.kill("SIGKILL");
    await until(() => (fs.existsSync(path.join(home, ".vibestack", "runs")) && runsLeft(home).length === 0 ? true : undefined), "the owner to give up");
    expect(fs.existsSync(path.join(worktree, "setup-ran"))).toBe(false);
    expect(fs.existsSync(path.join(worktree, "ran"))).toBe(false);
  }, 300_000);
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

describe("depot", () => {
  const step = (command: string, inputs = "i1") => ({ command, inputs });
  const record = (epoch: string, ...steps: SetupRecord["steps"]): SetupRecord => ({ epoch, steps });

  it("keeps the longest matching prefix of the setup steps", () => {
    const wanted = record("e1", step("install"), step("gen"));
    const table: [SetupRecord | null, boolean, number][] = [
      [null, true, 0],
      [record("e1", step("install"), step("gen")), true, 2],
      [record("e1", step("install")), true, 1],
      [record("e1", step("install"), step("gen"), step("old")), true, 2],
      [record("e1", step("install", "i0"), step("gen", "i0")), true, 0],
      [record("e1", step("other"), step("gen")), true, 0],
      [record("e0", step("install"), step("gen")), true, 0],
      [record("e1", step("install"), step("gen")), false, 0],
    ];
    for (const [recorded, installed, keep] of table) {
      expect({ recorded, installed, plan: planSetup(recorded, wanted, installed) }).toEqual({ recorded, installed, plan: { keep, run: wanted.steps.slice(keep) } });
    }
  });

  it("runs provision when its commands, the lockfiles it saw or its tools changed, never because a tool home grew or a tool pruned its own cache", () => {
    const done: ProvisionRecord = { commands: "c1", locks: ["l1", "l0"], tools: [".quint/x", "dpkg 10 1"], at: "2026-12-01T00:00:00Z" };
    const table: [ProvisionRecord | null, string, string, string[], boolean][] = [
      [null, "c1", "l1", [], true],
      [done, "c1", "l1", [".quint/x", "dpkg 10 1"], false],
      [done, "c1", "l0", [".quint/x", "dpkg 10 1"], false],
      [done, "c1", "l1", [".cache/vibestack/programs", ".quint/x", "dpkg 10 1"], false],
      [done, "c2", "l1", [".quint/x", "dpkg 10 1"], true],
      [done, "c1", "l2", [".quint/x", "dpkg 10 1"], true],
      [done, "c1", "l1", ["dpkg 10 1"], true],
      [done, "c1", "l1", [".quint/x", "dpkg 12 2"], true],
    ];
    for (const [recorded, commands, locks, tools, due] of table) {
      expect({ commands, locks, tools, due: provisionDue(recorded, commands, locks, tools) }).toEqual({ commands, locks, tools, due });
    }
    const home = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-home-"));
    dirs.push(home);
    for (const file of [".cache/vibestack/installations/installed-0123456789abcdef01234567.json.zst", ".cache/vibestack/dafny/4.11.0/dafny/dafny", ".quint/rust-evaluator-1/quint_evaluator"]) write(home, file, "");
    const homes = () => toolFingerprint(home).filter((tool) => !tool.startsWith("dpkg "));
    const held = homes();
    expect(held).toEqual([".cache/vibestack/dafny", ".cache/vibestack/dafny/4.11.0", ".cache/vibestack/installations", ".quint/rust-evaluator-1"]);
    fs.rmSync(path.join(home, ".cache/vibestack/installations"), { recursive: true });
    fs.mkdirSync(path.join(home, ".cache/vibestack/installations"));
    expect(homes()).toEqual(held);
  });

  it("keeps the depot under the laptop's home when a hard link from it reaches the worktree, else under the box's own until one does", () => {
    const box = fs.mkdtempSync("/tmp/vsd-");
    dirs.push(box);
    const home = path.join(box, "Users", "me");
    const worktree = path.join(home, "src", "wt");
    fs.mkdirSync(worktree, { recursive: true });
    expect(openDepot(home, worktree, path.join(box, "state"))).toEqual({ root: path.join(home, ".vibestack-depot"), store: "linked" });
    write(box, "blocked", "");
    expect(openDepot(path.join(box, "blocked"), worktree, path.join(box, "own"))).toEqual({ root: path.join(box, "own", "depot"), store: "linked" });
    expect(fs.readdirSync(path.dirname(worktree))).toEqual(["wt"]);
    fs.rmSync(path.join(box, "blocked"));
    expect(openDepot(path.join(box, "blocked"), worktree, path.join(box, "own"))).toEqual({ root: path.join(box, "blocked", ".vibestack-depot"), store: "linked" });
  });

  it("forgets pool entries and Turbo artifacts nobody touched for long and the oldest past a cap, once a day, and again after a pass that was cut short", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-depot-"));
    dirs.push(root);
    const paths = depotPaths({ root, store: "linked" }, "r");
    const GB = 1024 ** 3;
    const ago = (hours: number) => new Date(Date.now() - hours * 60 * 60_000);
    const put = (dir: string, file: string, bytes: number, age: Date) => {
      write(dir, file, "x");
      fs.truncateSync(path.join(dir, file), bytes);
      fs.utimesSync(path.join(dir, file), age, age);
    };
    put(paths.pool, ".spec-cache/action-old.json.zst", 1, ago(40 * 24));
    put(paths.pool, ".spec-cache/action-new.json.zst", 1, ago(0));
    put(paths.pool, ".spec-cache/action-big.json.zst", 3 * GB, ago(1));
    put(paths.pool, ".spec-cache/action-bigger.json.zst", 3 * GB, ago(2));
    put(paths.pool, "ledger.json", 1, ago(40 * 24));
    put(paths.turbo, "old.tar.zst", 1, ago(40 * 24));
    for (const [hours, name] of ["a", "b", "c"].entries()) put(paths.turbo, `${name}.tar.zst`, 3 * GB, ago(hours + 1));
    const left = () => [fs.readdirSync(path.join(paths.pool, ".spec-cache")), fs.readdirSync(paths.turbo), fs.existsSync(paths.ledger)];
    const before = left();
    expect([await gcDepot(root, Date.now(), 0), left()]).toEqual([{ freedBytes: 0, finished: false }, before]);
    expect(await gcDepot(root, Date.now())).toEqual({ freedBytes: 2 + 6 * GB, finished: true });
    expect(left()).toEqual([["action-big.json.zst", "action-new.json.zst"], ["a.tar.zst", "b.tar.zst"], true]);
    expect(await gcDepot(root, Date.now())).toBeNull();
  });

  it("copies spec results where the depot is on another device, whole and with their times, and takes none back that it forgot", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-copied-"));
    dirs.push(root);
    const paths = depotPaths({ root: path.join(root, "depot"), store: "copied" }, "r");
    const entry = ".spec-cache/action-0123456789abcdef01234567.json.zst";
    const forgotten = ".spec-cache/action-fedcba9876543210fedcba98.json.zst";
    const [one, two] = [path.join(root, "wt1"), path.join(root, "wt2")];
    write(one, entry, "result");
    write(one, forgotten, "old");
    const wholeSecond = (ms: number) => new Date(Math.floor(ms / 1000) * 1000);
    const [longAgo, justNow, used] = [wholeSecond(Date.now() - 40 * 24 * 60 * 60_000), wholeSecond(Date.now() - 5000), wholeSecond(Date.now() + 60_000)];
    fs.utimesSync(path.join(one, forgotten), longAgo, longAgo);
    fs.utimesSync(path.join(one, entry), justNow, justNow);
    const seen = (dir: string) => { const stat = fs.statSync(path.join(dir, entry)); return { text: read(dir, entry), links: stat.nlink, at: stat.mtimeMs }; };
    const made = seen(one);

    expect([await harvest(paths, one, "copied"), await harvest(paths, one, "copied")]).toEqual([1, 0]);
    expect([seen(paths.pool), fs.readdirSync(path.join(paths.pool, ".spec-cache"))]).toEqual([made, [path.basename(entry)]]);
    fs.mkdirSync(two);
    expect([seedPool(paths.pool, two, "copied"), seedPool(paths.pool, two, "copied")]).toEqual([1, 0]);
    expect([seen(two), fs.readdirSync(path.join(two, ".spec-cache"))]).toEqual([made, [path.basename(entry)]]);

    fs.utimesSync(path.join(two, entry), used, used);
    expect([await harvest(paths, two, "copied"), seen(paths.pool).at]).toEqual([0, used.getTime()]);
    expect((JSON.parse(read(paths.pool, "ledger.json")) as Ledger).fresh).toEqual([`.spec-cache/${path.basename(entry)}`]);
  });

  it("shares what a command has computed while it still runs, so a run that is killed later loses none of it", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-around-"));
    dirs.push(root);
    const depot = { root: path.join(root, "depot"), store: "linked" } as const;
    const worktree = path.join(root, "wt");
    const entry = "action-0123456789abcdef01234567.json.zst";
    let exit: () => void = () => undefined;
    const said: string[] = [];
    const warming = around({ depot, repoKey: "r", worktree, node: BOX_NODE, packs: null, seeded: 0, say: (line) => said.push(line) }, { exited: new Promise<void>((resolve) => { exit = resolve; }) }, 20);
    write(worktree, `.spec-cache/${entry}`, "result");
    await until(() => (fs.existsSync(path.join(depotPaths(depot, "r").pool, ".spec-cache", entry)) ? true : undefined), "the entry to reach the pool", 30_000);
    exit();
    expect(await warming.report).toEqual({ seeded: 0, harvested: 1, pulled: 0, pulledBytes: 0, pushed: 0, pushedBytes: 0, rejected: 0, store: "linked" });
    await warming.shared;
    expect(said).toEqual(["[remote] warm: 0 spec results seeded, 1 new shared\n"]);
  });

  it("keeps the ledger an exchange returned, with the results harvested while it ran", () => {
    const ref = (sha256: string) => ({ sha256, bytes: 1, entries: 1, at: "2026-12-01T00:00:00Z" });
    const before: Ledger = { imported: { old: "2026-10-01T00:00:00Z", kept: "2026-12-01T00:00:00Z" }, published: [ref("a"), ref("b")], fresh: ["s/sent", "s/left"] };
    const returned: Ledger = { imported: { kept: "2026-12-01T00:00:00Z", a: "2026-12-02T00:00:00Z" }, published: [ref("b"), ref("c")], fresh: ["s/left", "s/recalled"] };
    const now: Ledger = { ...before, fresh: ["s/sent", "s/left", "s/harvested"] };
    expect(ledgerAfter(before, returned, now)).toEqual({ imported: returned.imported, published: returned.published, fresh: ["s/left", "s/recalled", "s/harvested"] });
    expect(ledgerAfter(emptyLedger, emptyLedger, emptyLedger)).toEqual(emptyLedger);
  });

  it.skipIf(!hasXz)("moves a box to another Node without taking the running one away, and installs nothing twice", () => {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-boot-"));
    dirs.push(home);
    const state = path.join(home, ".vibestack");
    write(state, "node/bin/node", "#!/bin/sh\necho v9.9.8\n");
    write(state, "node/bin/pnpm", "#!/bin/sh\n");
    fs.chmodSync(path.join(state, "node/bin/node"), 0o755);
    const env = { ...process.env, HOME: home, PATH: `${fakeToolchain()}:${process.env.PATH}` };
    const bootstrap = () => spawnSync("bash", [BOOTSTRAP, `v${FAKE_NODE}`, home], { env, encoding: "utf8" });
    const box = () => ({
      runsOn: fs.readlinkSync(path.join(state, "node")),
      whole: [`node-${FAKE_NODE}/bin/node`, `node-${FAKE_NODE}/bin/pnpm`, "node-9.9.8/bin/node"].every((file) => fs.existsSync(path.join(state, file))),
      strays: fs.readdirSync(state).filter((name) => /\.(?:part|next|replaced)-/.test(name)),
      downloads: fs.readFileSync(path.join(home, "curl-calls"), "utf8"),
    });
    const first = bootstrap();
    expect({ status: first.status, out: first.stdout, stderr: first.status === 0 ? "" : first.stderr }).toEqual({ status: 0, out: "ok\n", stderr: "" });
    const after = box();
    expect(after).toEqual({ runsOn: `node-${FAKE_NODE}`, whole: true, strays: [], downloads: "node-9.9.8\n" });
    expect([bootstrap().status, box()]).toEqual([0, after]);
  }, 120_000);
});
