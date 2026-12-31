import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { AGENT_GUIDANCE, largestBoat, spreadArgs, stoppedToDelete, suggestLimit, turboPassesChrome, withAgentBlock, withShellBlock } from "../cli.ts";
import { digest, findWorktree, laneOf } from "../machine.ts";
import type { RunRecord } from "../wire.ts";
import { dirs, laptopWith, read, registerCleanup, repo, write } from "./helpers.ts";

registerCleanup();

const GB = 1024 ** 3;
const run = (outcome: RunRecord["outcome"], peakGb: number, limitGb = 8) => ({ outcome, peakBytes: peakGb * GB, limitBytes: limitGb * GB });

describe("suggestLimit", () => {
  it("includes compressed overflow in the memory suggested for a completed run", () => {
    expect(suggestLimit([{ ...run("exited", 3), swapPeakBytes: 2 * GB }], null)).toEqual({ gb: 7, capped: false });
  });
  it("is the p95 RSS peak plus 30%, in whole GB, ignoring cancelled runs", () => {
    expect(suggestLimit([run("exited", 2), run("failed", 3), run("cancelled", 20)], null)).toEqual({ gb: 4, capped: false });
    expect(suggestLimit([run("cancelled", 3)], null)).toBeNull();
  });

  it("counts an oom as a peak at its limit, whatever RSS it reached", () => {
    expect(suggestLimit([run("exited", 2), run("oom", 1, 10)], null)).toEqual({ gb: 13, capped: false });
  });

  it("learns nothing of a command's need from a run killed because the runs together filled the box", () => {
    const crowded = { ...run("oom", 3, 14), oomCause: "slice" as const };
    const own = { ...run("oom", 6, 6), oomCause: "limit" as const };
    expect([suggestLimit([crowded], null), suggestLimit([run("exited", 2), crowded], null), suggestLimit([own, crowded], null)])
      .toEqual([null, { gb: 3, capped: false }, { gb: 8, capped: false }]);
  });

  it("never suggests more than 90% of the largest box, and says so", () => {
    expect(suggestLimit([run("oom", 15, 16)], 16 * GB)).toEqual({ gb: 14, capped: true });
    expect(suggestLimit([run("exited", 10)], 16 * GB)).toEqual({ gb: 13, capped: false });
  });
});

describe("largestBoat", () => {
  it("is the largest type the plan offers within maxType", () => {
    expect(largestBoat(["small", "default", "large"])?.type).toBe("large");
    expect(largestBoat(["small", "default", "large", "xlarge"], "default")?.type).toBe("default");
    expect(largestBoat([], "large")).toBeNull();
  });
});

describe("the shim", () => {
  it("keeps a command that turned remote runs off here, and the pnpm it starts through a task runner that drops VIBESTACK_REMOTE", () => {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-shim-"));
    try {
      const shims = path.join(home, "shims");
      const real = path.join(home, "real");
      const repo = path.join(home, "repo");
      for (const dir of [shims, real, path.join(repo, ".git")]) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(repo, ".git", "vibestack-remote.json"), "{}");
      fs.writeFileSync(path.join(home, "cli.sh"), "echo remote \"$@\"\n");
      const shim = fs.readFileSync(path.join(import.meta.dirname, "..", "shim.sh"), "utf8").replaceAll("__NODE__", "/bin/sh").replaceAll("__CLI__", path.join(home, "cli.sh"));
      fs.writeFileSync(path.join(shims, "pnpm"), shim, { mode: 0o755 });
      fs.writeFileSync(path.join(real, "pnpm"), `#!/bin/sh\nif [ "$1" = outer ]; then exec env -u VIBESTACK_REMOTE pnpm inner; fi\necho here "$@"\n`, { mode: 0o755 });
      const pnpm = (env: Record<string, string>) => spawnSync(path.join(shims, "pnpm"), ["outer"], { cwd: repo, env: { HOME: home, PATH: `${shims}:${real}:/usr/bin:/bin`, ...env }, encoding: "utf8" }).stdout.trim();
      const marked = { PATH: `/vibestack-remote-off:${shims}:${real}:/usr/bin:/bin` };
      expect([pnpm({ VIBESTACK_REMOTE: "off" }), pnpm({}), pnpm(marked), pnpm({ ...marked, VIBESTACK_REMOTE: "on" })])
        .toEqual(["here inner", "remote exec pnpm outer", "here inner", "remote exec pnpm outer"]);
    } finally {
      fs.rmSync(home, { recursive: true, force: true });
    }
  });
});

describe("turboPassesChrome", () => {
  it("says when a strict turbo.json would keep the box's browser from the page explores it starts", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-turbo-"));
    try {
      const with_ = (config: unknown) => { fs.writeFileSync(path.join(dir, "turbo.json"), JSON.stringify(config)); return turboPassesChrome(dir); };
      expect([turboPassesChrome(dir), with_({ globalPassThroughEnv: ["EXAMPLE_BIN"] }), with_({ globalPassThroughEnv: ["EXAMPLE_BIN", "CHROME"] }), with_({ envMode: "loose" }), with_({})])
        .toEqual([true, false, true, true, false]);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("stoppedToDelete", () => {
  it("deletes stopped vibestack sandboxes whose worktree is gone or that stayed stopped past the window, and never a running one or another tool's", () => {
    const HOUR = 3_600_000;
    const now = 100 * HOUR;
    const box = (name: string, state: string, stoppedHoursAgo?: number, detail = `vs wt ${name}`) =>
      ({ name, state, detail, ...(stoppedHoursAgo === undefined ? {} : { stoppedAt: now - stoppedHoursAgo * HOUR }) });
    const boxes = [box("old", "stopped", 30), box("recent", "stopped", 2), box("gone", "stopped", 1), box("running", "running"), box("idle", "idle"),
      box("mine", "stopped", 99, "my own sandbox"), box("unknown-age", "stopped")];
    const worktrees: Record<string, string> = { gone: "/w/removed", recent: "/w/live" };
    const picked = stoppedToDelete(boxes, (id) => worktrees[id], (worktree) => worktree === "/w/live", now, 24 * HOUR).map((b) => b.name);
    expect(picked).toEqual(["old", "gone"]);
  });
});

describe("withAgentBlock", () => {
  it("tells every agent once, after its own instructions, never to turn the boxes off, and replaces what an older client told it", () => {
    const once = withAgentBlock("# my rules\n");
    const older = once.replace(AGENT_GUIDANCE, AGENT_GUIDANCE.replace(/\n- [\s\S]*\n<!--/, "\n- older advice\n<!--"));
    expect([once.startsWith("# my rules\n<!-- >>> vibestack remote >>> -->"), withAgentBlock(once), withAgentBlock(older), once.includes("Never set `VIBESTACK_REMOTE=off`")])
      .toEqual([true, once, once, true]);
  });
});

describe("spread", () => {
  it("keeps a shim's own command line, so its limits apply, and sends any other through a shell on the box", () => {
    expect(["pnpm --filter app test", "vsr cargo test", "pnpm lint && pnpm test", "cargo test", "pnpm test 'a b'"].map(spreadArgs)).toEqual([
      ["exec", "pnpm", "--filter", "app", "test"], ["exec", "vsr", "cargo", "test"],
      ["exec", "vsr", "sh", "-c", "pnpm lint && pnpm test"], ["exec", "vsr", "sh", "-c", "cargo test"], ["exec", "vsr", "sh", "-c", "pnpm test 'a b'"],
    ]);
  });

  it("names a sandbox of its own for each lane of a worktree, and refuses a lane that is none", () => {
    const dir = repo({ "a.txt": "a" });
    const [own, second, third] = [undefined, 2, 3].map((lane) => findWorktree(dir, lane)!);
    expect([new Set([own!.key, second!.key, third!.key]).size, own!.lane, second!.lane, second!.repoKey === own!.repoKey]).toEqual([3, undefined, 2, true]);
    expect([{}, { VIBESTACK_REMOTE_LANE: "1" }, { VIBESTACK_REMOTE_LANE: "8" }].map(laneOf)).toEqual([undefined, undefined, 8]);
    expect(() => laneOf({ VIBESTACK_REMOTE_LANE: "9" })).toThrow("VIBESTACK_REMOTE_LANE is 1 to 8, not 9");
  });

  it("runs each command at the same time on a sandbox of its own, stops the extra one, and exits with the failure", async () => {
    const boat = { defaultProvider: "boat", providers: { boat: { kind: "boat", paidExtras: true } }, homeFiles: [] };
    const { laptop, home, dir, tool, cli } = laptopWith({}, {}, boat, "bx_1");
    const other = `${home}-2`;
    dirs.push(other);
    fs.cpSync(home, other, { recursive: true, verbatimSymlinks: true });
    const states = path.join(laptop, ".cache", "vibestack", "remote");
    for (const [lane, id] of [[undefined, "bx_1"], [2, "bx_2"]] as const) {
      const install = read(path.join(states, "box"), `${digest("bx_1")}.json`);
      write(path.join(states, "box"), `${digest(id)}.json`, install);
      write(path.join(states, "boat"), `${findWorktree(dir, lane)!.key}.json`, JSON.stringify({ id, worktree: dir, host: "box.test", port: lane ?? 1, extendedAt: Date.now(), type: "default" }));
    }
    tool("boat", `echo "$1 $2" >> "$HOME/boat-calls"; echo '{"sandbox":{"id":"'$2'","state":"running","type":"default","sshEndpoint":"box.test:1"}}'`);
    tool("ssh", `box="${home}"
while [ $# -gt 0 ]; do
  case "$1" in
    -O) exit 0 ;;
    -p) [ "$2" != 2 ] || box="${other}"; shift 2 ;;
    -o|-i|-L) shift 2 ;;
    -*) shift ;;
    *) break ;;
  esac
done
shift
cd "$box" && HOME="$box" VS_YOUNG_S=0 VS_PREPARE_RETRY_MS=0 exec sh -c "$*"
`);
    const meet = (mine: string, theirs: string) => `touch ${mine}; n=0; while [ ! -f ${theirs} ] && [ $n -lt 300 ]; do sleep 0.1; n=$((n+1)); done; [ -f ${theirs} ]`;
    const [a, b] = [path.join(laptop, "one"), path.join(laptop, "two")];
    const result = await cli(["spread", `${meet(a, b)} && echo first $HOME`, `${meet(b, a)} && echo second $HOME; exit 3`]);
    expect([result.code, result.out.trim().split("\n").sort()], result.err).toEqual([3, [`[1] first ${home}`, `[2] second ${other}`]]);
    expect(result.err).toMatch(/1: `.*` passed after \d+s/);
    expect(result.err).toMatch(/2: `.*` failed with exit 3/);
    expect(read(laptop, "boat-calls").split("\n").filter((call) => call.startsWith("stop"))).toEqual(["stop bx_2"]);
    expect([undefined, 2].map((lane) => (JSON.parse(read(path.join(states, "boat"), `${findWorktree(dir, lane)!.key}.json`)) as { extendedAt: number }).extendedAt === 0)).toEqual([false, true]);
  }, 120_000);
});

describe("withShellBlock", () => {
  it("sends pnpm to the shim in zsh and bash even when a command puts another Node's bin first, and writes its block once", () => {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-shell-"));
    try {
      const bin = path.join(home, ".local/bin");
      const nvm = path.join(home, "nvm/bin");
      for (const [dir, says] of [[bin, "shim"], [nvm, "nvm"]] as const) {
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "pnpm"), `#!/bin/sh\necho ${says} "$@"\n`, { mode: 0o755 });
      }
      const once = withShellBlock("export KEEP=1", bin);
      expect([withShellBlock(once, bin), once.startsWith("export KEEP=1\n"), once.split("vibestack remote >>>").length]).toEqual([once, true, 2]);
      fs.writeFileSync(path.join(home, ".zshenv"), once);
      fs.writeFileSync(path.join(home, ".bash_profile"), once);
      const env = { HOME: home, PATH: "/usr/bin:/bin" };
      // zsh is checked where it is installed (macOS, this repository's agents); bash everywhere, CI included.
      const shells = [["zsh", "-c"], ["zsh", "-lc"], ["bash", "-lc"]].filter(([shell]) => spawnSync("sh", ["-c", `command -v ${shell}`]).status === 0);
      expect(shells.map(([shell]) => shell)).toContain("bash");
      const said = (shell: string, flag: string) => spawnSync(shell, [flag, `export PATH="${nvm}:$PATH"; pnpm run x`], { env, encoding: "utf8" }).stdout.trim();
      expect(shells.map(([shell, flag]) => said(shell!, flag!))).toEqual(shells.map(() => "shim run x"));
    } finally {
      fs.rmSync(home, { recursive: true, force: true });
    }
  });
});
