import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { OLDER_IMAGE } from "../adopt.ts";
import { bootId, JOIN_FINISHED_MS, OWED_MS, type JobState, type Lifetime } from "../job.ts";
import { parseRemoteProject, requirementsFor } from "../project.ts";
import { type Link, type RunRequest } from "../wire.ts";
import { BOX, boxFor, finish, GATE, git, jobKey, link, onBox, owned, read, records, registerCleanup, runsLeft, sleep, startRun, text, until, write } from "./helpers.ts";

registerCleanup();

describe("run links: lifecycle", () => {
  const hasScopes = process.platform === "linux" && spawnSync("systemd-run", ["--user", "--scope", "--quiet", "--collect", "-p", "MemoryMax=64M", "--", "true"], { stdio: "ignore", timeout: 10_000 }).status === 0;
  it.skipIf(!hasScopes)("empties a failed check's scope while a disconnected sibling run stays attachable", async ({ onTestFinished }) => {
    const { home, request, worktree } = boxFor(`setsid sh -c 'trap "" TERM; echo $$ > service.pid; exec sleep 120' </dev/null >/dev/null 2>&1 & ${GATE}; kill -KILL "$$"`);
    const failedId = `${path.basename(home)}-failed`;
    const siblingId = `${path.basename(home)}-sibling`;
    onTestFinished(() => {
      for (const id of [failedId, siblingId]) {
        spawnSync("systemctl", ["--user", "kill", "--signal=KILL", `vs-${id}.scope`], { stdio: "ignore", timeout: 5000 });
      }
    });
    write(home, `linger/${os.userInfo().username}`, "");
    const env = { VS_LINGER_DIR: path.join(home, "linger") };
    const needs = { ...request.needs, memoryBytes: 128 * 1024 ** 2, reserveBytes: 128 * 1024 ** 2 };
    const failed = await startRun(home, failedId, { ...request, needs }, true, env);
    onTestFinished(() => { failed.child.kill(); });
    const waitFor = async <T>(run: Awaited<ReturnType<typeof startRun>>, step: string, read: () => T | undefined) => {
      try {
        return await until(read, step, 15_000);
      } catch (cause) {
        const frames = run.frames();
        throw new Error(`${step}: ${JSON.stringify({ out: text(frames), err: text(frames, "err"), exit: run.find("exit"), fatal: run.find("fatal") })}`, { cause });
      }
    };

    const pid = await waitFor(failed, "a detached service in the first run", () => {
      const file = path.join(worktree, "service.pid");
      const value = fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim() : "";
      if (!value) return undefined;
      expect(value).toMatch(/^[1-9]\d*$/);
      return Number(value);
    });
    const cgroup = fs.readFileSync(`/proc/${pid}/cgroup`, "utf8").trim().replace(/^0::/, "");
    expect(cgroup.endsWith(`/vs-${failedId}.scope`)).toBe(true);

    const siblingJob = { ...request, needs, job: jobKey("1"), argv: ["sh", "-c", `echo ready; ${GATE.replace("! -f go", "! -f go-sibling")}; echo survived`] };
    const sibling = await startRun(home, siblingId, siblingJob, true, env);
    onTestFinished(() => { sibling.child.kill(); });
    await waitFor(sibling, "the sibling run", () => text(sibling.frames()).includes("ready\n") || undefined);
    sibling.child.kill("SIGKILL");
    await sibling.closed;

    write(worktree, "go", "");
    const exit = await waitFor(failed, "the failed check's exit", () => failed.find("exit"));
    expect(exit.frame.t === "exit" && exit.frame.record.exitCode).toBe(137);
    const events = path.join("/sys/fs/cgroup", cgroup, "cgroup.events");
    expect(fs.existsSync(events) ? fs.readFileSync(events, "utf8") : "populated 0\n").toContain("populated 0\n");

    const attached = await startRun(home, `${siblingId}-attach`, siblingJob, true, env);
    onTestFinished(() => { attached.child.kill(); });
    expect(await waitFor(attached, "reattachment to the sibling", () => attached.lines.find((line) => "t" in line && line.t === "attached"))).toMatchObject({ run: siblingId, phase: "running" });
    write(worktree, "go-sibling", "");
    const result = await waitFor(attached, "the sibling's exit", () => attached.find("exit"));
    expect(result.frame.t === "exit" && result.frame.record.exitCode).toBe(0);
    expect(text(attached.frames())).toBe("ready\nsurvived\n");
    attached.send({ t: "bye" }, 2);
    failed.send({ t: "bye" }, 2);
    await Promise.all([attached.closed, failed.closed]);
  }, 60_000);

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

  it("keeps a check going with no client for longer than the lease and through a client that joins and leaves unheard, gives the next start of the same command every line once and the exit, and again from its journal after the owner left", async () => {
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

    // A client that joins and is signalled before it has heard of the job stops nothing, whatever it sent:
    // the box's ack of its three frames shows it took them from a client that had not acknowledged.
    const stray = link(home, "keep-0", true, { acknowledge: false, key: job.job });
    stray.hello(0);
    stray.send({ t: "start", run: job }, 1);
    stray.send({ t: "signal", name: "SIGTERM" }, 2);
    stray.send({ t: "bye" }, 3);
    stray.send({ t: "ack", n: 0 });
    await until(() => stray.lines.find((line) => !("frame" in line) && line.t === "ack" && line.n === 3), "the box to take the stray client's frames");
    stray.child.kill("SIGKILL");
    await stray.closed;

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
    // Two clients that acknowledged it lost their links (the first, and the one that joined unheard and acknowledged later):
    // either may come back for the exit, so the job waits for them, OWED_MS from this collection.
    const kept = JSON.parse(read(home, ".vibestack/runs/keep-1/job.json")) as JobState;
    expect([runsLeft(home), kept]).toEqual([["keep-1", job.job], expect.objectContaining({ s: "finished", owed: 2, collectedAt: expect.any(Number) as number })]);
    expect(records(home).map((r) => r.runId)).toEqual(["keep-1"]);

    // Once a client took the exit, the same command runs anew at once: a retry is a new client, and must not be served
    // that result again. The old job stays for the clients owed it, by its id, until that wait is over.
    const fourth = await startRun(home, "keep-4", job);
    await until(() => (text(fourth.frames()).includes("3\n") ? true : undefined), "the new run to reach its gate");
    fs.writeFileSync(path.join(worktree, "go"), "");
    await until(() => fourth.find("exit"), "the new run's exit frame");
    expect([attached(fourth), runsLeft(home).includes("keep-1"), records(home).map((r) => r.runId)]).toEqual([undefined, true, ["keep-1", "keep-4"]]);
    fourth.send({ t: "bye" }, 2);
    await fourth.closed;
    write(home, ".vibestack/runs/keep-1/job.json", JSON.stringify({ ...kept, collectedAt: Date.now() - OWED_MS - 1000 }));
    const fifth = await startRun(home, "keep-5", job);
    await until(() => (text(fifth.frames()).includes("3\n") ? true : undefined), "the fifth run to reach its gate");
    fs.writeFileSync(path.join(worktree, "go"), "");
    await until(() => fifth.find("exit"), "the fifth run's exit frame");
    expect([attached(fifth), runsLeft(home).includes("keep-1")]).toEqual([undefined, false]);
    fifth.send({ t: "bye" }, 2);
    await fifth.closed;
  }, 300_000);

  it("runs a check anew for the same command once a client that acknowledged its exit lost its link before its bye, and once it finished more than an hour ago with no client taking it", async () => {
    const { home, request, worktree } = boxFor(`echo run; ${GATE}`);
    const job = { ...request, job: jobKey("7") };
    const attached = (run: ReturnType<typeof link>) => run.lines.find((line): line is Extract<Link, { t: "attached" }> => !("frame" in line) && line.t === "attached");
    const gateThen = async (run: ReturnType<typeof link>) => {
      await until(() => (text(run.frames()).includes("run\n") || run.find("exit") ? true : undefined), "the run to reach its gate");
      fs.writeFileSync(path.join(worktree, "go"), "");
      return until(() => run.find("exit"), "the exit frame");
    };

    const first = await startRun(home, "took-1", job);
    await gateThen(first);
    await until(() => (JSON.parse(read(home, ".vibestack/runs/took-1/job.json")) as JobState).s === "finished" || undefined, "the job to finish");
    await sleep(500);
    first.child.kill("SIGKILL");
    await first.closed;
    const second = await startRun(home, "took-2", job);
    await gateThen(second);
    expect(attached(second)).toBeUndefined();

    second.send({ t: "detach" }, 2);
    await second.closed;
    await until(() => (owned(home, "took-2") ? undefined : true), "the owner to leave");
    const left = JSON.parse(read(home, ".vibestack/runs/took-2/job.json")) as Extract<JobState, { s: "finished" }>;
    write(home, ".vibestack/runs/took-2/job.json", JSON.stringify({ ...left, at: Date.now() - JOIN_FINISHED_MS - 1000 }));
    const third = await startRun(home, "took-3", job);
    await gateThen(third);
    expect(attached(third)).toBeUndefined();
    third.send({ t: "bye" }, 2);
    await third.closed;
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
    // A client that comes back for it is told why it is gone.
    const again = link(home, "silent-1", false);
    again.hello(0);
    await again.closed;
    expect(again.lines).toEqual([{ t: "gone", why: "stopped", detail: "no client for 0 h; stopping it (remote.detachHours in vibestack.json)" }]);
  }, 300_000);

  it("replaces an abandoned check by the same command in the same directory on other files and says so, leaves it for another command or directory on its own files and for another command on other files, which it is told of, and runs a replaced, cancelled or moved check anew when it is asked for again", async () => {
    const { dir, home, bare, request } = boxFor("true", [], { "sub/a.txt": "sub\n" });
    const pushed = (branch: string) => {
      execFileSync("git", ["push", "-q", bare, `HEAD:refs/heads/${branch}`], { cwd: dir });
      return { state: git(dir, "rev-parse", "HEAD"), tree: git(dir, "rev-parse", "HEAD^{tree}") };
    };
    git(dir, "commit", "-q", "--allow-empty", "-m", "the same files, committed");
    const recommitted = pushed("same");
    write(dir, "a.txt", "b\n");
    git(dir, "add", "-A");
    git(dir, "commit", "-qm", "next");
    const next = pushed("next");
    // Prints the file it checks, then waits for the gate unless told to be quick.
    const check = { ...request, script: "check", argv: ["sh", "-c", `cat a.txt; [ -n "$QUICK" ] || { ${GATE}; }`] };
    const quick = async (runId: string, changed: Partial<RunRequest>) => {
      const run = await startRun(home, runId, { ...check, env: { QUICK: "1" }, ...changed });
      await until(() => run.find("exit"), `the exit of ${runId}`);
      run.send({ t: "bye" }, 2);
      await run.closed;
      return { out: text(run.frames()), said: text(run.frames(), "err"), joined: run.lines.some((line) => !("frame" in line) && line.t === "attached") };
    };
    const abandoned = async (runId: string) => {
      const run = await startRun(home, runId, { ...check, job: jobKey("2") });
      await until(() => (text(run.frames()).includes("a\n") ? true : undefined), `${runId} to start`);
      run.child.kill("SIGKILL");
      await run.closed;
    };
    await abandoned("old-1");

    // On its own files, after a commit of them: the same command, another directory, another command. None of them ends it.
    const others = [
      await quick("same-1", { ...recommitted, job: jobKey("3") }),
      await quick("sub-1", { ...recommitted, cwd: "sub", job: jobKey("4") }),
      await quick("other-1", { ...recommitted, argv: ["sh", "-c", "echo other"], job: jobKey("5") }),
    ];
    expect(others.map((run) => [run.out, /(?:replaced|stopped) run/.test(run.said)])).toEqual([["a\n", false], ["sub\n", false], ["other\n", false]]);
    expect({ owned: owned(home, "old-1"), ended: records(home).map((r) => r.runId) }).toEqual({ owned: true, ended: ["same-1", "sub-1", "other-1"] });

    const newer = await quick("new-1", { ...next, job: jobKey("6") });
    expect(newer).toMatchObject({ out: "b\n", joined: false });
    expect(newer.said).toMatch(/\[remote\] replaced run old-1 \(started \d+m ago\)/);
    await until(() => (runsLeft(home).length === 0 ? true : undefined), "the replaced check to be forgotten");

    // Back on the older files the command runs anew instead of reporting the run that was replaced, and again after a cancel.
    await abandoned("old-2");
    expect(JSON.parse(execFileSync(process.execPath, [BOX, "cancel", "old-2"], { env: { ...process.env, HOME: home }, encoding: "utf8" }))).toEqual({ stopped: true });
    await until(() => (runsLeft(home).length === 0 ? true : undefined), "the cancelled check to be forgotten");
    expect(await quick("old-3", { job: jobKey("2") })).toMatchObject({ out: "a\n", joined: false });

    // Another command that moves the worktree to other files leaves a check nobody follows running, and tells it so: its verdict
    // is about a mix of files, so no start joins it, and the same command, whatever the files, runs anew and replaces it.
    await abandoned("old-4");
    const mover = await quick("mover-1", { ...next, argv: ["sh", "-c", "echo other"], job: jobKey("5") });
    expect([mover.out, mover.joined, /(?:replaced|stopped) run/.test(mover.said), owned(home, "old-4")]).toEqual(["other\n", false, false, true]);
    const back = link(home, "old-4", false);
    back.hello(0);
    await until(() => (text(back.frames(), "err").includes("[remote] another command moved this worktree to other files on the box: this run goes on, on a mix of both") ? true : undefined), "the check to say it was moved");
    back.child.kill("SIGKILL");
    await back.closed;
    const old5 = await quick("old-5", { job: jobKey("2") });
    expect([old5.out, old5.joined, old5.said]).toEqual(["a\n", false, expect.stringMatching(/\[remote\] replaced run old-4 \(started \d+m ago\)/)]);
    expect(records(home).map((r) => [r.runId, r.outcome])).toEqual([
      ["same-1", "exited"], ["sub-1", "exited"], ["other-1", "exited"], ["old-1", "cancelled"], ["new-1", "exited"], ["old-2", "cancelled"], ["old-3", "exited"],
      ["mover-1", "exited"], ["old-4", "cancelled"], ["old-5", "exited"],
    ]);
  }, 300_000);

  it("stops a dev server left without a client when its script is started again, and starts the new one only once the old one is gone", async () => {
    const { home, request } = boxFor("true");
    const lifetime: Lifetime = { kind: "service", orphanMs: 3_600_000 };
    const dev = { ...request, script: "dev", needs: { ...request.needs, watch: true, lifetime } };
    // Takes a second to stop, and leaves a file once it has.
    const first = await startRun(home, "dev-1", { ...dev, argv: ["sh", "-c", "trap 'sleep 1; touch stopped; exit 0' TERM; echo up; sleep 60 & wait"], job: jobKey("7") });
    await until(() => (text(first.frames()).includes("up") ? true : undefined), "the dev server to start");
    first.child.kill("SIGKILL");
    await first.closed;

    const second = await startRun(home, "dev-2", { ...dev, argv: ["sh", "-c", "ls stopped; echo up again; sleep 60"], job: jobKey("8") });
    await until(() => (text(second.frames()).includes("up again") ? true : undefined), "the new dev server to start");
    expect(text(second.frames())).toBe("stopped\nup again\n");
    expect(text(second.frames(), "err")).toMatch(/\[remote\] replaced run dev-1 \(started \d+m ago\)/);
    // Its link drops. The bye its client sends first thing on the next link, before any ack there, still stops the server.
    second.child.kill("SIGKILL");
    await second.closed;
    const back = link(home, "dev-2", false, { client: second.client, acknowledge: false });
    back.hello(second.frames().at(-1)!.n);
    back.send({ t: "bye" }, 2);
    await back.closed;
    // Neither is kept: a dev server that ended has no result to collect.
    await until(() => (runsLeft(home).length === 0 ? true : undefined), "both dev servers to be forgotten");
    expect(records(home).map((r) => [r.runId, r.outcome])).toEqual([["dev-1", "cancelled"], ["dev-2", "cancelled"]]);
  }, 300_000);

  it("starts a check at once when the job the box records for its key died and another process has its pid", async () => {
    const { home, request } = boxFor("echo ran");
    const job = jobKey("9");
    const stale: JobState = {
      s: "live", startedAt: Date.now() - 60_000, pid: process.pid, boot: bootId(), phase: "running", linked: false,
      info: { job, key: request.key, cwd: "", script: null, argv: request.argv, tree: request.tree, kind: "result", client: "c0" },
    };
    write(home, ".vibestack/runs/dead-1/job.json", JSON.stringify(stale));
    write(home, `.vibestack/runs/by-job/${job}`, "dead-1");
    const run = await startRun(home, "fresh-1", { ...request, job });
    const exit = await until(() => run.find("exit"), "the exit frame", 50_000);
    expect({ record: exit.frame.t === "exit" && exit.frame.record, out: text(run.frames()), links: run.lines.filter((line) => !("frame" in line) && line.t !== "ack") })
      .toMatchObject({ record: { runId: "fresh-1", outcome: "exited", exitCode: 0 }, out: "ran\n", links: [] });
    run.send({ t: "bye" }, 2);
    await run.closed;
  }, 300_000);

  it("renews the box's stay-on command while a job lives, tells its client when the box cannot keep itself on and when it can again, and stops renewing once the job is over", async () => {
    const { home, request, worktree } = boxFor(`echo started; ${GATE}; echo ended`);
    const ticks = path.join(home, "ticks");
    const failing = path.join(home, "failing");
    const count = () => (fs.existsSync(ticks) ? fs.readFileSync(ticks, "utf8").length : 0);
    const stayOn = { argv: ["sh", "-c", `printf "$BOAT_NO_UPDATE" >> ${ticks}; [ ! -f ${failing} ]`], everyMs: 300, idleMs: 900 };
    const run = await startRun(home, "stay-1", { ...request, stayOn, job: jobKey("a") });
    const told = () => run.frames().flatMap(({ frame }) => (frame.t === "stay-on" ? [frame.by] : []));
    await until(() => (count() >= 3 ? true : undefined), "three renewals");
    expect(told()).toEqual([]);
    fs.writeFileSync(failing, "");
    await until(() => (told().length === 1 ? true : undefined), "the box to say it cannot keep itself on");
    expect(run.find("stay-on")?.frame).toEqual({ t: "stay-on", by: "laptop", why: "exit 1" });
    fs.rmSync(failing);
    await until(() => (told().length === 2 ? true : undefined), "the box to say it keeps itself on again");
    expect(told()).toEqual(["laptop", "self"]);
    await until(() => run.find("synced"), "the worktree");
    fs.writeFileSync(path.join(worktree, "go"), "");
    await until(() => run.find("exit"), "the exit frame");
    run.send({ t: "bye" }, 2);
    await run.closed;
    await until(() => (runsLeft(home).length === 0 ? true : undefined), "the owner to exit");
    const after = count();
    await sleep(1500);
    expect({ renewals: count(), flags: fs.readFileSync(ticks, "utf8").replaceAll("1", "") }).toEqual({ renewals: after, flags: "" });
  }, 300_000);

  it("stops a check at its own timeoutMinutes, counted from the command's start and not while the box was suspended, or once it has written nothing for its own stallMinutes, and says which key lengthens each", async () => {
    const stopped = async (runId: string, script: string, limits: Record<string, number>, setup: string[] = [], meanwhile: (run: ReturnType<typeof link>) => Promise<void> = () => Promise.resolve()) => {
      const { home, request, worktree } = boxFor(script);
      const project = parseRemoteProject({ setup, include: [], node: process.versions.node, timeoutMinutes: 600, commands: { check: limits } }, "vibestack.json: remote", "strict");
      const run = await startRun(home, runId, { ...request, script: "check", needs: requirementsFor([project], "check") });
      await meanwhile(run);
      const exit = await until(() => run.find("exit"), "the exit frame");
      run.send({ t: "bye" }, 2);
      await run.closed;
      await until(() => (runsLeft(home).length === 0 ? true : undefined), "the owner to exit and forget the job");
      return { record: exit.frame.t === "exit" && exit.frame.record, out: text(run.frames()), said: text(run.frames(), "err"), late: fs.existsSync(path.join(worktree, "late")) };
    };
    // The box is suspended for 20 s, its runner and command with it, as a stop and resume that keeps its memory does:
    // that time counts towards neither the ceiling (15 s) nor the command's 10 s of sleeps.
    const suspend = async (run: ReturnType<typeof link>) => {
      await until(() => (text(run.frames()).includes("started") ? true : undefined), "the suspended check to start");
      spawnSync("pkill", ["-STOP", "-f", "suspend-1"]);
      await sleep(20_000);
      spawnSync("pkill", ["-CONT", "-f", "suspend-1"]);
    };
    const [ceiling, stall, prepared, suspended] = await Promise.all([
      stopped("limit-1", "echo started; sleep 60; touch late", { timeoutMinutes: 0.04 }),
      // It writes for longer than its stall window: output is progress.
      stopped("stall-1", "for i in 1 2 3 4 5; do echo $i; sleep 0.6; done; sleep 60; touch late", { stallMinutes: 0.05 }),
      // Its setup alone takes longer than its timeoutMinutes, which count from the command's start.
      stopped("late-1", "echo ran", { timeoutMinutes: 0.08 }, ["sleep 6"]),
      stopped("suspend-1", "echo started; for i in 1 2 3 4; do sleep 1; done; echo finished # suspend-1", { timeoutMinutes: 0.25 }, [], suspend),
    ]);
    expect(suspended).toMatchObject({ record: { outcome: "exited", exitCode: 0 }, out: "started\nfinished\n" });
    expect(prepared).toMatchObject({ record: { outcome: "exited", exitCode: 0 }, out: "ran\n" });
    expect(ceiling).toMatchObject({ record: { outcome: "cancelled", exitCode: 130 }, late: false });
    expect(ceiling.said).toContain("[remote] timed out after 0 minutes; a longer limit is remote.commands.check.timeoutMinutes, or remote.timeoutMinutes for every command, in vibestack.json");
    expect(stall).toMatchObject({ record: { outcome: "cancelled", exitCode: 130 }, out: "1\n2\n3\n4\n5\n", late: false });
    expect(stall.said).toContain("a longer wait is remote.commands.check.stallMinutes, or remote.stallMinutes for every command, in vibestack.json");
  }, 300_000);

  // CPU time is read from /proc: only a Linux box has it.
  it.runIf(process.platform === "linux")("keeps a check that computes without writing anything for longer than its stallMinutes", async () => {
    const { home, request } = boxFor("end=$(($(date +%s) + 6)); while [ $(date +%s) -lt $end ]; do :; done; echo computed");
    const project = parseRemoteProject({ setup: [], include: [], node: process.versions.node, commands: { check: { stallMinutes: 0.05 } } }, "vibestack.json: remote", "strict");
    const run = await startRun(home, "busy-1", { ...request, script: "check", needs: requirementsFor([project], "check") });
    const exit = await until(() => run.find("exit"), "the exit frame");
    expect({ record: exit.frame.t === "exit" && exit.frame.record, out: text(run.frames()) }).toMatchObject({ record: { outcome: "exited", exitCode: 0 }, out: "computed\n" });
    run.send({ t: "bye" }, 2);
    await run.closed;
  }, 300_000);

  it("reports a command that cannot start as a failed run, and the box stays up", async () => {
    const { home, request } = boxFor("true");
    const first = await startRun(home, "nostart-1", { ...request, argv: ["no-such-program-vsr"] });
    const exit = await until(() => first.find("exit"), "the exit frame");
    expect(exit.frame.t === "exit" && exit.frame.record).toMatchObject({ outcome: "failed", exitCode: 127 });
    first.send({ t: "bye" }, 2);
    await first.closed;
  }, 300_000);

  it("says after each run what the box holds, seals it only when nothing is still writing, and has a box that woke as a copy of it keep the depot, the repository and the provision record while it drops the other worktree, every run and the saved box's claims on the ledger, also when it was stopped midway", async () => {
    const entry = "simulate-0123456789abcdef01234567.json.zst";
    const { home, bare, request, worktree } = boxFor(`mkdir -p .spec-cache && echo s > .spec-cache/${entry}; ${GATE}`, ["touch setup-ran"]);
    const seal = (key: string) => onBox(home, "seal", "bx-a", "r", key, process.versions.node, home);
    const adopt = (name: string) => onBox(home, "adopt", name, "k2");
    const depot = path.join(home, ".vibestack-depot");
    const refs = () => git(bare, "for-each-ref", "--format=%(refname)", "refs/vs/").split("\n").map((ref) => ref.split("/")[2]);
    expect(onBox(home, "adopt", "bx-a", "k")).toEqual({ from: null, removed: [] });

    const first = await startRun(home, "img-1", request);
    await until(() => (fs.existsSync(path.join(worktree, ".spec-cache", entry)) ? true : undefined), "the check to write its result");
    expect(seal("k")).toEqual({ facts: null, busy: 1 });
    first.fallSilent();
    fs.writeFileSync(path.join(worktree, "go"), "");
    const exit = await until(() => first.find("exit"), "the exit frame");
    first.child.kill("SIGKILL");
    await until(() => (owned(home, "img-1") ? undefined : true), "the check's owner to leave");
    const second = await finish(home, "img-2", { ...request, key: "k2", worktree: path.join(home, "wt2"), argv: ["sh", "-c", `test -f .spec-cache/${entry}`] });
    const facts = { setup: expect.stringMatching(/^[0-9a-f]{24}$/) as string, provision: "", node: process.versions.node, specResults: 1, depot };
    expect([exit.frame.t === "exit" && exit.frame.record.facts, second.record]).toEqual([facts, expect.objectContaining({ exitCode: 0, facts })]);
    expect(seal("k2")).toEqual({ busy: 0, facts: second.record!.facts });

    const pack = { sha256: "c".repeat(64), bytes: 9, entries: 1, at: "2026-11-30T00:00:00.000Z" };
    write(depot, "spec/r/ledger.json", JSON.stringify({ imported: { ["d".repeat(64)]: "2026-11-29T00:00:00.000Z" }, published: [pack], fresh: [`.spec-cache/${entry}`], box: "bx-a" }));
    write(depot, "provisioned/r.json", JSON.stringify({ commands: "c", locks: ["l"], tools: [".quint/x", "dpkg 1 2"], at: "2026-11-30T00:00:00.000Z" }));
    expect([fs.readdirSync(path.join(home, ".vibestack", "state")).sort(), runsLeft(home).includes("img-1"), [...new Set(refs())].sort()]).toEqual([["k", "k2"], true, ["k", "k2"]]);

    expect(adopt("bx-b")).toEqual({ from: "bx-a", removed: [worktree] });
    const left = () => ({
      state: fs.readdirSync(path.join(home, ".vibestack", "state")), worktrees: [fs.existsSync(worktree), read(path.join(home, "wt2"), `.spec-cache/${entry}`)],
      runs: runsLeft(home), refs: [...new Set(refs())], pool: fs.readdirSync(path.join(depot, "spec", "r", ".spec-cache")), provisioned: fs.existsSync(path.join(depot, "provisioned", "r.json")),
      ledger: JSON.parse(read(depot, "spec/r/ledger.json")) as Record<string, unknown>,
    });
    const adopted = {
      state: ["k2"], worktrees: [false, "s\n"], runs: [], refs: ["k2"], pool: [entry], provisioned: true,
      ledger: { imported: { ["d".repeat(64)]: "2026-11-29T00:00:00.000Z", [pack.sha256]: expect.stringMatching(/^20/) as string }, published: [], fresh: [], box: "bx-a" },
    };
    expect(left()).toEqual(adopted);
    expect([adopt("bx-b"), seal("k2")]).toEqual([{ from: null, removed: [] }, { busy: 0, facts: { ...second.record!.facts, provision: expect.stringMatching(/^[0-9a-f]{24}$/) as string } }]);

    // Stopped before it recorded its name: what the saved box left is still there, and the next call finishes.
    write(home, ".vibestack/box", "bx-a");
    write(home, "vs/k3/a.txt", "a\n");
    write(home, ".vibestack/state/k3/owned", path.join(home, "vs", "k3"));
    write(home, ".vibestack/runs/old-1/job.json", JSON.stringify({ s: "finished", startedAt: 1, at: 2, exitCode: 0, info: { job: jobKey("9"), key: "k2", cwd: "", script: null, argv: ["true"], tree: request.tree, kind: "result", client: "c" } } satisfies JobState));
    write(home, `.vibestack/runs/by-job/${jobKey("9")}`, "old-1");
    expect([adopt("bx-b"), left(), read(home, ".vibestack/box")]).toEqual([{ from: "bx-a", removed: [path.join(home, "vs", "k3")] }, adopted, "bx-b"]);

    // A box that never recorded a name and holds only its own worktree is no copy: it keeps everything.
    fs.rmSync(path.join(home, ".vibestack", "box"));
    expect([adopt("bx-c"), left(), read(home, ".vibestack/box")]).toEqual([{ from: null, removed: [] }, adopted, "bx-c"]);

    // A copy of an image saved before boxes recorded their names, which then served its own worktree for a while: the
    // other worktree, its runs and the saved box's packs go; this worktree's runs and the results it has yet to publish stay.
    fs.rmSync(path.join(home, ".vibestack", "box"));
    write(home, "vs/k4/a.txt", "a\n");
    write(home, ".vibestack/state/k4/owned", path.join(home, "vs", "k4"));
    const finished = (runId: string, seed: string, key: string) => {
      write(home, `.vibestack/runs/${runId}/job.json`, JSON.stringify({ s: "finished", startedAt: 1, at: 2, exitCode: 0, info: { job: jobKey(seed), key, cwd: "", script: null, argv: ["true"], tree: request.tree, kind: "result", client: "c" } } satisfies JobState));
      write(home, `.vibestack/runs/by-job/${jobKey(seed)}`, runId);
    };
    finished("own-1", "a", "k2");
    finished("old-2", "b", "k4");
    const pack2 = { ...pack, sha256: "e".repeat(64) };
    write(depot, "spec/r/ledger.json", JSON.stringify({ imported: {}, published: [pack2], fresh: [`.spec-cache/${entry}`] }));
    expect([adopt("bx-d"), left(), read(home, ".vibestack/box")]).toEqual([{ from: OLDER_IMAGE, removed: [path.join(home, "vs", "k4")] }, {
      ...adopted, runs: ["own-1", jobKey("a")],
      ledger: { imported: { [pack2.sha256]: expect.stringMatching(/^20/) as string }, published: [], fresh: [`.spec-cache/${entry}`] },
    }, "bx-d"]);

    // On a box boat has stopped, which still answers ssh, neither runs: what they wrote would be gone at the next resume.
    write(home, "bin/boat", `#!/bin/sh\necho '{"sandbox":{"state":"stopped"}}'\n`);
    fs.chmodSync(path.join(home, "bin", "boat"), 0o755);
    const onStopped = (...args: string[]) => spawnSync(process.execPath, [BOX, ...args], { env: { ...process.env, HOME: home, BOAT_ID: "bx-d", PATH: `${path.join(home, "bin")}:${process.env.PATH}` }, encoding: "utf8" });
    expect([onStopped("seal", "bx-d", "r", "k2", process.versions.node, home), onStopped("adopt", "bx-e", "k2")].map(({ status, stdout, stderr }) => ({ status, stdout, stderr })))
      .toEqual([0, 1].map(() => ({ status: 1, stdout: "", stderr: "the box is shutting down: boat reports it stopped\n" })));
    expect(read(home, ".vibestack/box")).toBe("bx-d");
  }, 300_000);
});
