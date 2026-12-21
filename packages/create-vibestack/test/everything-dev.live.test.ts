// The real `bos init`, which the other tests replace with a stub: it needs the network (npm, FastKV, api.github.com), so
// it runs only when asked, from .github/workflows/everything-dev-live.yml or by hand:
//   CREATE_VIBESTACK_LIVE_BOS=1     scaffold with the pinned bos init and check the overlay attached
//   CREATE_VIBESTACK_LIVE_BOS=full  also install, then typecheck, test and check the project
// CREATE_VIBESTACK_LIVE_VIBESTACK pins the project's vibestack (a release, or this repository's packages/vibestack).
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify, stripVTControlCharacters } from "node:util";
import { describe, expect, test } from "vitest";
import { EVERYTHING_DEV_CLI_PIN, shellRelease } from "../src/everything-dev/bos-init.ts";

const run = promisify(execFile);
const live = process.env.CREATE_VIBESTACK_LIVE_BOS;
const cliPath = path.resolve(import.meta.dirname, "..", "dist", "cli.js");
const fixture = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "fixtures/everything-dev-shell.json"), "utf8")) as {
  readonly files: Readonly<Record<string, string>>;
};
// The real bos, not the stub the test configuration names.
const env = { ...process.env, CREATE_VIBESTACK_BOS: "", GIT_CONFIG_NOSYSTEM: "1", GIT_AUTHOR_NAME: "Live", GIT_AUTHOR_EMAIL: "live@example.com", GIT_COMMITTER_NAME: "Live", GIT_COMMITTER_EMAIL: "live@example.com" };
const pin = process.env.CREATE_VIBESTACK_LIVE_VIBESTACK ? ["--vibestack-version", process.env.CREATE_VIBESTACK_LIVE_VIBESTACK] : [];

async function scaffold(install: boolean): Promise<{ cwd: string; target: string; out: string }> {
  const cwd = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "create-vibestack-live-")));
  try {
    const { stdout, stderr } = await run(process.execPath, [cliPath, "my-counter", "--target", "everything-dev", "--no-dev", ...(install ? [] : ["--no-install"]), ...pin], {
      cwd,
      env,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    });
    return { cwd, target: path.join(cwd, "my-counter"), out: stdout + stderr };
  } catch (error) {
    fs.rmSync(cwd, { recursive: true, force: true });
    throw error;
  }
}

describe.skipIf(!live)("the pinned bos init (live)", () => {
  test("still writes a shell the overlay attaches to", async () => {
    const { cwd, target, out } = await scaffold(false);
    try {
      expect(out).toContain(`bos init (everything-dev@${EVERYTHING_DEV_CLI_PIN})`);
      expect(shellRelease(fs.readFileSync(path.join(target, "bos.app.ts"), "utf8"))).toMatch(/^2\.0\.0-rc\./);
      expect(fs.readFileSync(path.join(target, "api/src/contract.ts"), "utf8")).toContain("...counterContract,");
      expect(fs.readFileSync(path.join(target, "api/src/index.ts"), "utf8")).toContain("CounterLive(config.secrets.COUNTER_DATABASE_URL)");
      // Files the overlay leaves alone that moved since the fixture was recorded: refresh it with
      // `pnpm --filter create-vibestack run fixtures:everything-dev`.
      const moved = ["ui/src/app.ts", "ui/src/components/expose.ts", "api/package.json", "ui/package.json", "pnpm-workspace.yaml", "api/tests/types.d.ts"]
        .filter((rel) => fs.readFileSync(path.join(target, rel), "utf8") !== fixture.files[rel]);
      expect(moved, "the recorded shell is out of date").toEqual([]);
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true });
    }
  }, 600_000);

  test.skipIf(live !== "full")("installs, generates, type-checks its api, and passes its tests and its check", async () => {
    const { cwd, target } = await scaffold(true);
    try {
      const pnpm = (args: readonly string[], dir = target) => run("pnpm", args, { cwd: dir, env, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
      await pnpm(["lint"]);
      await pnpm(["typecheck"]);
      const report = path.join(cwd, "api-tests.json");
      await pnpm(["test", "--reporter=json", "--outputFile=" + report], path.join(target, "api"));
      const api: unknown = JSON.parse(fs.readFileSync(report, "utf8"));
      expect(api).toMatchObject({
        success: true,
        numPendingTests: 0,
        numTodoTests: 0,
        testResults: expect.arrayContaining([expect.objectContaining({
          name: path.join(target, "api", "test", "counter.test.ts"),
          status: "passed",
          assertionResults: expect.arrayContaining([expect.objectContaining({ title: "the counter journey", status: "passed" })]),
        })]),
      });
      const checked = stripVTControlCharacters((await pnpm(["check"])).stdout);
      expect(checked.split("\n").filter((line) => line.startsWith("✗")), checked).toEqual([]);
      expect(checked).toMatch(/^✓ proof /m);
      expect(checked).toMatch(/^✓ traces /m);
      expect(checked).toMatch(/^✓ tests /m);
      expect(checked.match(/^next: .*$/gm)?.at(-1)).toBe("next: all green");
      await pnpm(["lint"]);
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true });
    }
  }, 1_800_000);
});
