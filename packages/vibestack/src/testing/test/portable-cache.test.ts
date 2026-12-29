import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { entry, installedProgram, remembered } from "../../cache.ts";
import { loadConfig } from "../../config.ts";
import { lscFastStamps, snapshotGenDir, writeCheckManifest } from "../../gen-fast.ts";
import { absoluteEntries } from "../../path-entries.ts";
import { findBin } from "../../run.ts";
import { createTempTracker, makeTestMemory, writeTestFiles } from "../../targets/test/_helpers.ts";
import { clearToolVersionCache, probeToolVersion } from "../../targets/shared.ts";
import { testEnvDigest, testInputs, testReceipt } from "../../util.ts";
import { tests } from "../check.ts";

const temps = createTempTracker();
afterEach(() => {
  vi.unstubAllEnvs();
  clearToolVersionCache();
  temps.cleanup();
});

const manifest = (test = "node test/policy.ts") => JSON.stringify({
  name: "policy", private: true, type: "module", packageManager: "pnpm@10.24.0", scripts: { test },
});
const allowed = 'export const policy = "yes";\n';
const denied = 'export const policy = "off";\n';
const check = 'if (policy !== "yes") throw Error("policy refused");\n';

function policyInputs(owner: string, workspace = owner) {
  return [testEnvDigest(owner, workspace), ...(["types", "tests", "driver"] as const).map((kind) => testInputs(owner, "normal", kind))];
}

function owner(files: Record<string, string>) {
  const root = path.join(fs.realpathSync(temps.makeTempDir("vs-policy-")), "owner");
  writeTestFiles(root, { "package.json": manifest(), "pnpm-lock.yaml": "lockfileVersion: '9.0'\n", ...files });
  const run = async () => {
    const memory = makeTestMemory(root);
    const input = testInputs(root);
    let ran = false, cacheable = true;
    const rows = await tests(root, "", [], (key, execute, keep) =>
      remembered(memory, entry(root, "tests", "", { inputs: key }), () => {
        if (key === input) ran = true;
        return execute();
      }, keep), "normal", false, false, { onUncacheable: () => { cacheable = false; } });
    return { input, ran, cacheable, ok: rows.length > 0 && rows.every(([ok]) => ok), rows };
  };
  return { root, run };
}

async function expectUncachedRefusal(run: ReturnType<typeof owner>["run"]) {
  const changed = await run();
  expect(changed).toMatchObject({ ok: false, cacheable: false });
  expect(JSON.stringify(changed.rows)).toContain("policy refused");
}

function recordPass(root: string, fingerprint: string | undefined) {
  if (fingerprint !== undefined) {
    fs.mkdirSync(path.dirname(testReceipt(root)), { recursive: true });
    fs.writeFileSync(testReceipt(root), JSON.stringify({ fingerprint }));
  }
}

describe("portable test inputs", () => {
  it.each(["test/drivers/helper.ts", "tools/helper.ts"])("reuses a complete pass until a transitive %s changes", async (file) => {
    const { root, run } = owner({
      [file]: allowed,
      "tools/forward.ts": 'export { policy } from "../' + file + '";',
      "test/policy.ts": 'import { policy } from "../tools/forward.ts";\n' + check,
    });
    const first = await run();
    expect(first).toMatchObject({ ok: true, cacheable: true, ran: true, input: expect.any(String) });
    recordPass(root, first.input);
    const second = await run();
    expect(second).toMatchObject({ ok: true, ran: false, input: first.input });
    expect(second.rows.at(-1)?.[2]).toContain("test runner recorded success");
    fs.writeFileSync(path.join(root, file), denied);
    const changed = await run();
    expect(changed).toMatchObject({ ok: false, ran: true });
    expect(changed.input).not.toBe(first.input);
    expect(JSON.stringify(changed.rows)).toContain("policy refused");
  }, 60_000);

  it("invalidates both the test command and its configuration file", async () => {
    const { root, run } = owner({
      "config/one.ts": allowed,
      "config/two.ts": denied,
      "test/policy.ts": 'import { policy } from "../config/one.ts";\n' + check,
      "test/other.ts": 'import { policy } from "../config/two.ts";\n' + check,
    });
    expect(await run()).toMatchObject({ ok: true, ran: true });
    fs.writeFileSync(path.join(root, "package.json"), manifest("node test/other.ts"));
    expect(await run()).toMatchObject({ ok: false, ran: true });
    fs.writeFileSync(path.join(root, "config/two.ts"), allowed);
    expect(await run()).toMatchObject({ ok: true, ran: true });
  }, 60_000);

  it.each(["linked test", "linked directory", "external", "dynamic import", "dynamic file"])("does not reuse a pass after an edit to %s inputs", async (kind) => {
    const file = kind === "linked test" ? "../policy.ts" : "../rules/helper.ts";
    const script = kind === "dynamic file" ? 'import fs from "node:fs"; const file = "../rules/helper.ts"; const policy = fs.readFileSync(file, "utf8").includes("yes") ? "yes" : "off";'
      : kind === "dynamic import" ? 'const file = "../../rules/helper.ts"; const { policy } = await import(file);'
      : 'import { policy } from "../tools/forward.ts";';
    const linked = kind.startsWith("linked");
    const { root, run } = owner({
      [file]: kind === "linked test" ? allowed + check : allowed,
      "tools/forward.ts": 'export { policy } from "' + (linked ? "../rules" : "../../rules") + '/helper.ts";',
      "test/policy.ts": script + "\n" + check,
    });
    if (kind === "linked test") {
      fs.unlinkSync(path.join(root, "test/policy.ts"));
      fs.symlinkSync("../../policy.ts", path.join(root, "test/policy.ts"));
    }
    if (kind === "linked directory") fs.symlinkSync("../rules", path.join(root, "rules"), "dir");
    if (linked) for (const read of ["types", "tests", "driver"] as const) expect(testInputs(root, "normal", read)).toBeUndefined();
    expect(await run()).toMatchObject({ ok: true, cacheable: false, input: undefined });
    fs.writeFileSync(path.join(root, file), kind === "linked test" ? denied + check : denied);
    await expectUncachedRefusal(run);
  }, 60_000);

  it.each(["declared", "undeclared", "computed"])("checks a changed %s environment input without disclosing it", async (kind) => {
    const key = "VIBESTACK_TEST_POLICY";
    const read = kind === "computed" ? 'const key = "VIBESTACK_TEST_POLICY"; const policy = process.env[key];' : 'const policy = process.env.VIBESTACK_TEST_POLICY;';
    const { run } = owner({
      "test/policy.ts": read + "\n" + check,
      "turbo.json": JSON.stringify({ tasks: { test: { env: kind === "declared" ? [key] : [] } } }),
    });
    vi.stubEnv(key, "yes");
    const first = await run();
    expect(first).toMatchObject({ ok: true, cacheable: kind === "declared" });
    vi.stubEnv(key, "unprinted-policy-value");
    const changed = await run();
    expect(changed.ok).toBe(false);
    expect(JSON.stringify(changed)).not.toContain("unprinted-policy-value");
    if (kind === "declared") expect(changed.input).not.toBe(first.input);
  }, 60_000);

  it.each([
    ["named environment", 'import { env } from "node:process"; const policy = env.VIBESTACK_TEST_POLICY;'],
    ["computed process", 'const key = "env"; const policy = process[key].VIBESTACK_TEST_POLICY;'],
    ["global process", 'const policy = globalThis.process.env.VIBESTACK_TEST_POLICY;'],
    ["renamed file read", 'import { readFileSync as load } from "node:fs"; const policy = load("../policy", "utf8");'],
    ["computed async read", 'import files from "node:fs/promises"; const method = "readFile"; const policy = await files[method]("../policy", "utf8");'],
  ])("runs the node command again after its %s indirect input changes", async (_, script) => {
    const { root, run } = owner({
      "package.json": manifest("node tools/policy.ts"),
      "tools/policy.ts": script + "\n" + check,
      "../policy": "yes",
    });
    vi.stubEnv("VIBESTACK_TEST_POLICY", "yes");
    const first = await run();
    expect(first.ok).toBe(true);
    recordPass(root, first.input);
    vi.stubEnv("VIBESTACK_TEST_POLICY", "unprinted-policy-value");
    fs.writeFileSync(path.join(root, "../policy"), "off");
    const changed = await run();
    expect.soft(changed.ok).toBe(false);
    expect.soft(JSON.stringify(changed.rows)).toContain("policy refused");
    expect.soft(JSON.stringify(changed)).not.toContain("unprinted-policy-value");
    expect.soft(first.cacheable || changed.cacheable).toBe(false);
  }, 60_000);

  it("declines reuse for unresolved reads of environment or file contents", () => {
    const { root } = owner({});
    for (const read of [
      'import p from "process"; p.env.KEY;',
      'import * as p from "node:process"; p.env.KEY;',
      'const p = process; p.env.KEY;',
      'const { env: e } = process; e.KEY;',
      'const { env } = await import("node:process"); env.KEY;',
      'globalThis["process"]["env"].KEY;',
      'import.meta.env.VITE_POLICY;',
      '(import.meta as ImportMeta).env.VITE_POLICY;',
      'const key = "env"; import.meta[key].VITE_POLICY;',
      'import { readFile as load } from "fs/promises"; await load("../policy");',
      'import fs from "node:fs"; const { readFileSync: load } = fs; load("../policy");',
      'import fs from "node:fs"; const load = fs.readFileSync; load("../policy");',
      'import fs from "node:fs"; fs["readFileSync"]("../policy");',
      'const { readFileSync: load } = require("fs"); load("../policy");',
    ]) {
      writeTestFiles(root, { "test/policy.ts": read });
      expect.soft(testInputs(root), read).toBeUndefined();
    }
  });

  it("reuses a declared variable with ordinary process calls until the value changes", async () => {
    const key = "VIBESTACK_TEST_POLICY";
    const { root, run } = owner({
      "test/policy.ts": 'const hot = (import.meta as ImportMeta & { hot?: unknown }).hot; if (hot || !process.cwd() || process.env["VIBESTACK_TEST_POLICY"] !== "yes") process.exit(1);',
      "turbo.json": JSON.stringify({ tasks: { test: { env: [key] } } }),
    });
    vi.stubEnv(key, "yes");
    const first = await run();
    expect(first).toMatchObject({ ok: true, ran: true, cacheable: true });
    recordPass(root, first.input);
    expect(await run()).toMatchObject({ ok: true, ran: false, input: first.input });
    vi.stubEnv(key, "unprinted-policy-value");
    const changed = await run();
    expect(changed).toMatchObject({ ok: false, ran: true, cacheable: true });
    expect(changed.input).not.toBe(first.input);
    expect(JSON.stringify(changed)).not.toContain("unprinted-policy-value");
  }, 60_000);

  it("invalidates the full check manifest for a changed declared test variable without storing the value", () => {
    const { root } = owner({
      "vibestack.json": JSON.stringify({ mode: "typescript" }),
      "turbo.json": JSON.stringify({ tasks: { test: { env: ["VIBESTACK_TEST_POLICY"] } } }),
    });
    vi.stubEnv("PATH", absoluteEntries(process.env.PATH));
    expect(installedProgram(root, "quint")?.id).toBeTruthy();
    const stamp = (value: string) => {
      vi.stubEnv("VIBESTACK_TEST_POLICY", value);
      writeCheckManifest(root, [""], loadConfig(root).spec, [], [{ ok: true, stage: "tests", summary: "pass", detail: "" }], "all green", Date.now() + 60_000);
      const data = fs.readFileSync(path.join(root, ".spec-cache/check-manifest.json"), "utf8");
      expect(data.includes(value)).toBe(false);
      const manifest: { toolchainStamps: [string, string][] } = JSON.parse(data);
      return manifest.toolchainStamps.find(([key]) => key === "tests:.")?.[1];
    };
    const first = stamp("unprinted-policy-1");
    expect(first).toBeTruthy();
    expect(stamp("unprinted-policy-1")).toBe(first);
    expect(stamp("unprinted-policy-2")).not.toBe(first);
  });

  it("tracks contained workspace dependencies and refuses a transitive escape through a package link", () => {
    const { root } = owner({
      "package.json": JSON.stringify({ dependencies: { kit: "workspace:*" } }),
      "kit/package.json": JSON.stringify({ dependencies: { helper: "workspace:*" } }),
      "helper/package.json": "{}",
      "helper/src/defaults.json": "{}",
      "../outside/package.json": "{}",
    });
    const kit = path.join(root, "node_modules/kit"), helper = path.join(root, "kit/node_modules/helper");
    for (const link of [kit, helper]) fs.mkdirSync(path.dirname(link), { recursive: true });
    fs.symlinkSync("../kit", kit, "dir");
    fs.symlinkSync("../../helper", helper, "dir");
    const inputs = () => (["types", "tests", "driver"] as const).map((read) => testInputs(root, "normal", read));
    const before = inputs();
    expect(before.every(Boolean)).toBe(true);
    fs.writeFileSync(path.join(root, "helper/src/defaults.json"), '{"changed":true}');
    expect(inputs().every((value, i) => value && value !== before[i])).toBe(true);
    fs.unlinkSync(helper);
    fs.symlinkSync("../../../outside", helper, "dir");
    expect(inputs()).toEqual([undefined, undefined, undefined]);
  });

  it("reuses a local Vibestack installation until a transitive installed input changes", async () => {
    vi.stubEnv("PATH", absoluteEntries(process.env.PATH));
    const pkg = fs.readFileSync(path.resolve(import.meta.dirname, "../../../package.json"), "utf8");
    const ownerPackage = JSON.stringify({ ...JSON.parse(manifest()), devDependencies: { vibestack: "file:./vibestack" } });
    const { root, run } = owner({
      "package.json": ownerPackage,
      "vibestack/package.json": pkg,
      "node_modules/vibestack/package.json": pkg,
      "node_modules/vibestack/dist/testing/vitest.js": 'export { policy } from "../policy.js";',
      "node_modules/vibestack/dist/policy.js": allowed,
      "test/policy.ts": 'import { policy } from "vibestack/testing/vitest";\n' + check,
    });
    const inputs = () => policyInputs(root);
    const first = inputs();
    expect(first.every(Boolean)).toBe(true);
    expect(await run()).toMatchObject({ ok: true, ran: true, cacheable: true });
    expect(await run()).toMatchObject({ ok: true, ran: false });
    expect(inputs()).toEqual(first);
    const file = path.join(root, "node_modules/vibestack/dist/policy.js");
    const extra = path.join(root, "node_modules/vibestack/dist/extra.js");
    fs.writeFileSync(extra, allowed);
    expect(inputs().every((value, i) => value && value !== first[i])).toBe(true);
    fs.unlinkSync(extra);
    expect(inputs()).toEqual(first);
    const before = fs.statSync(file);
    expect(allowed.length).toBe(denied.length);
    fs.writeFileSync(file, denied);
    fs.utimesSync(file, before.atime, before.mtime);
    expect(inputs().every((value, i) => value && value !== first[i])).toBe(true);
    expect(await run()).toMatchObject({ ok: false, ran: true, cacheable: true });
    fs.writeFileSync(file, allowed);
    expect(inputs()).toEqual(first);
    const installed = path.join(root, "node_modules/vibestack/package.json");
    for (const dependencies of [{ typescript: "file:../typescript" }, { untracked: "1.2.3" }]) {
      fs.writeFileSync(installed, JSON.stringify({ ...JSON.parse(pkg), dependencies }));
      expect(inputs().every((value) => !value)).toBe(true);
    }
    fs.writeFileSync(installed, pkg);
    const nested = path.join(root, "node_modules/vibestack/node_modules/untracked");
    fs.mkdirSync(nested, { recursive: true });
    fs.writeFileSync(path.join(nested, "index.js"), allowed);
    expect(inputs().every((value) => !value)).toBe(true);
    fs.rmSync(nested, { recursive: true });
    expect(inputs()).toEqual(first);
    fs.unlinkSync(file);
    fs.symlinkSync("../../../vibestack/package.json", file);
    expect(inputs().every((value) => !value)).toBe(true);
  }, 60_000);

  it("requires an actual installation and rejects unsupported local packages and package escapes", () => {
    const { root } = owner({});
    for (const [name, version] of [["vibestack", "file:./vibestack"], ["vibestack", "link:../vibestack"], ["kit", "file:./kit"], ["vibestack", "file:/vibestack"]]) {
      fs.writeFileSync(path.join(root, "package.json"), JSON.stringify({ dependencies: { [name]: version } }));
      for (const read of ["types", "tests", "driver"] as const) expect(testInputs(root, "normal", read)).toBeUndefined();
    }
  });

  it("rejects an installed Vibestack symlink that escapes the package tree", () => {
    const pkg = fs.readFileSync(path.resolve(import.meta.dirname, "../../../package.json"), "utf8");
    const { root } = owner({
      "package.json": JSON.stringify({ dependencies: { vibestack: "file:./vibestack" } }),
      "vibestack/package.json": pkg,
      "../outside/package.json": pkg,
      "../outside/dist/testing/vitest.js": allowed,
    });
    fs.mkdirSync(path.join(root, "node_modules"));
    fs.symlinkSync("../../outside", path.join(root, "node_modules/vibestack"), "dir");
    expect(testEnvDigest(root)).toBeUndefined();
    for (const read of ["types", "tests", "driver"] as const) expect(testInputs(root, "normal", read)).toBeUndefined();
  });

  it("refuses a declared source redirected to the executing package", () => {
    const self = path.resolve(import.meta.dirname, "../../..");
    const pkg = fs.readFileSync(path.join(self, "package.json"), "utf8");
    const { root } = owner({
      "package.json": JSON.stringify({ dependencies: { vibestack: "file:./vibestack" } }),
      "vibestack/package.json": pkg,
      "node_modules/vibestack/package.json": pkg,
      "node_modules/vibestack/dist/testing/vitest.js": allowed,
    });
    const inputs = () => policyInputs(root);
    expect(inputs().every(Boolean)).toBe(true);
    fs.renameSync(path.join(root, "vibestack"), path.join(root, "original"));
    fs.symlinkSync(self, path.join(root, "vibestack"), "dir");
    expect(inputs()).toEqual([undefined, undefined, undefined, undefined]);
  });

  it("shares a workspace file installation only with its locked nested owners", () => {
    const outer = fs.realpathSync(temps.makeTempDir("vs-workspace-"));
    const app = path.join(outer, "examples/app");
    const api = path.join(app, "apps/api");
    const source = "file:../../packages/vibestack";
    const pkg = fs.readFileSync(path.resolve(import.meta.dirname, "../../../package.json"), "utf8");
    const slot = "node_modules/.pnpm/vibestack@file+..+..+packages+vibestack/node_modules/vibestack";
    const declaration = (ref: string) => JSON.stringify({ devDependencies: { vibestack: ref } });
    const lock = [
      "lockfileVersion: '9.0'", "importers:",
      ...[".", "apps/api"].flatMap((name) => ["  " + name + ":", "    devDependencies:", "      vibestack:", "        version: " + source]),
      "packages:", "  vibestack@" + source + ":", "    resolution: {directory: ../../packages/vibestack, type: directory}",
      "snapshots:", "  vibestack@" + source + ": {}", "",
    ].join("\n");
    writeTestFiles(outer, { "pnpm-workspace.yaml": "packages:\n  - packages/*\n", "packages/vibestack/package.json": pkg });
    writeTestFiles(app, {
      "pnpm-workspace.yaml": "packages:\n  - apps/*\n",
      "pnpm-lock.yaml": lock,
      "package.json": declaration(source),
      "apps/api/package.json": declaration("file:../../../../packages/vibestack"),
      [slot + "/package.json"]: pkg,
      [slot + "/dist/testing/vitest.js"]: allowed,
    });
    const link = path.join(api, "node_modules/vibestack");
    fs.mkdirSync(path.dirname(link));
    fs.symlinkSync(path.join(app, slot), path.join(app, "node_modules/vibestack"), "dir");
    fs.symlinkSync(path.join(app, slot), link, "dir");
    const inputs = () => policyInputs(api, app);
    const first = inputs();
    expect(first.every(Boolean)).toBe(true);
    expect(first[0]).toEqual(testEnvDigest(app));
    const file = path.join(app, slot, "dist/testing/vitest.js");
    fs.writeFileSync(file, denied);
    expect(inputs().every((value, i) => value && value !== first[i])).toBe(true);
    fs.writeFileSync(file, allowed);
    fs.writeFileSync(path.join(app, "pnpm-lock.yaml"), lock.replace("apps/api:", "apps/other:"));
    expect(inputs().every((value) => !value)).toBe(true);
    fs.writeFileSync(path.join(app, "pnpm-lock.yaml"), lock);
    expect(inputs()).toEqual(first);
    fs.unlinkSync(link);
    fs.symlinkSync(path.join(outer, "packages/vibestack"), link, "dir");
    expect(inputs().every((value) => !value)).toBe(true);
  });

  it("refuses an installed peer redirected to a local dependency of the workspace ancestor", async () => {
    const pkg = fs.readFileSync(path.resolve(import.meta.dirname, "../../../package.json"), "utf8");
    const { root, run } = owner({
      "../package.json": JSON.stringify({ workspaces: ["owner"], dependencies: { vitest: "file:./local-vitest" } }),
      "../local-vitest/package.json": JSON.stringify({ name: "vitest", version: "5.1.0", type: "module", exports: { "./config": "./config.js" } }),
      "../local-vitest/config.js": allowed,
      "package.json": JSON.stringify({ ...JSON.parse(manifest()), devDependencies: { vibestack: "file:./vibestack" } }),
      "vibestack/package.json": pkg,
      "node_modules/vibestack/package.json": pkg,
      "node_modules/vibestack/dist/testing/vitest.js": 'export { policy } from "vitest/config";',
      "test/policy.ts": 'import { policy } from "vibestack/testing/vitest";\n' + check,
    });
    const modules = path.resolve(root, "../node_modules");
    fs.mkdirSync(modules);
    fs.symlinkSync("../local-vitest", path.join(modules, "vitest"), "dir");
    expect(testEnvDigest(root)).toBeUndefined();
    for (const read of ["types", "tests", "driver"] as const) expect(testInputs(root, "normal", read)).toBeUndefined();
    expect(await run()).toMatchObject({ ok: true, cacheable: false });
    fs.writeFileSync(path.resolve(root, "../local-vitest/config.js"), denied);
    await expectUncachedRefusal(run);
  }, 60_000);

  it("checks registry peer resolution and nested local references in a file package lock", () => {
    const pkg = fs.readFileSync(path.resolve(import.meta.dirname, "../../../package.json"), "utf8");
    const lock = [
      "lockfileVersion: '9.0'", "importers:", "  .: {}", "packages:",
      "  vibestack@file:./vibestack:", "    resolution: {directory: ./vibestack, type: directory}",
      "  vitest@5.1.0:", "    resolution: {integrity: sha512-test}",
      "snapshots:", "  vibestack@file:./vibestack:", "    dependencies:", "      vitest: 5.1.0", "  vitest@5.1.0:", "",
    ].join("\n");
    const { root } = owner({
      "package.json": JSON.stringify({ dependencies: { vibestack: "file:./vibestack" } }),
      "pnpm-lock.yaml": lock,
      "vibestack/package.json": pkg,
      "node_modules/vibestack/package.json": pkg,
      "node_modules/vibestack/dist/testing/vitest.js": 'export { policy } from "vitest";',
      "node_modules/.pnpm/vitest@5.1.0/node_modules/vitest/package.json": JSON.stringify({
        name: "vitest", version: "5.1.0", peerDependencies: { addon: "1.0.0" },
      }),
      "addon/package.json": JSON.stringify({ name: "addon", version: "1.0.0" }),
    });
    fs.symlinkSync(".pnpm/vitest@5.1.0/node_modules/vitest", path.join(root, "node_modules/vitest"), "dir");
    const inputs = () => policyInputs(root);
    const first = inputs();
    expect(first.every(Boolean)).toBe(true);
    const peer = path.join(root, "node_modules/addon");
    fs.symlinkSync("../addon", peer, "dir");
    expect(inputs().every((value) => !value)).toBe(true);
    fs.unlinkSync(peer);
    expect(inputs()).toEqual(first);
    fs.writeFileSync(path.join(root, "pnpm-lock.yaml"), lock + "    dependencies:\n      addon: file:./addon\n");
    expect(inputs().every((value) => !value)).toBe(true);
  });

  it("reuses literal inline fixture reads while rejecting indirect, dynamic and out-of-tree inputs", () => {
    const { root } = owner({ "fixtures/sample.txt": "first" });
    const fingerprint = (command: string) => {
      fs.writeFileSync(path.join(root, "package.json"), manifest(command));
      return testInputs(root);
    };
    const local = `node -e "require('node:fs').readFileSync('fixtures/sample.txt')" && echo ok`;
    const first = fingerprint(local);
    expect(first).toBeTruthy();
    expect(fingerprint(local)).toBe(first);
    fs.writeFileSync(path.join(root, "fixtures/sample.txt"), "second");
    expect(fingerprint(local)).not.toBe(first);
    expect(fingerprint(`node -e "require('fs').writeFileSync('fixtures/sample.txt','second')"`)).toBeTruthy();
    for (const script of [
      `node --input-type=module -e "import fs from 'node:fs';fs.readFileSync('../policy')"`,
      `node --eval="require('node:fs').readFileSync('../policy')"`,
      `node -p "require('node:fs').readFileSync(process.argv[1])" fixtures/sample.txt`,
      `node -e "require('node:fs').readFileSync('fixtures/' + 'sample.txt')"`,
      `node -e "require('node:fs').readFileSync('fixtures/sample.txt');require('node:fs').readFileSync('../policy')"`,
      local + " && node -e 'process.exit(1)'",
    ]) expect(fingerprint(script), script).toBeUndefined();
  });

  it("refuses untracked test commands, setup files and nested project imports", () => {
    const { root } = owner({
      "../helper.ts": allowed,
      "test/policy.ts": allowed + check,
      "nested/package.json": "{}",
      "nested/policy.ts": allowed,
    });
    expect(testInputs(root)).toBeTruthy();
    for (const command of ["node ../helper.ts", "node -e 'require(\"node:fs\").readFileSync(\"../policy\")'", "node -e 'if (!process.env.ALLOWED) process.exit(1)'"]) {
      fs.writeFileSync(path.join(root, "package.json"), manifest(command));
      expect(testInputs(root)).toBeUndefined();
    }
    fs.writeFileSync(path.join(root, "package.json"), manifest("vitest run"));
    fs.writeFileSync(path.join(root, "vitest.config.ts"), 'export default { test: { "setupFiles": ["../helper.ts"] } };');
    expect(testInputs(root)).toBeUndefined();
    fs.writeFileSync(path.join(root, "vitest.config.ts"), 'export default {};');
    fs.writeFileSync(path.join(root, "test/policy.ts"), 'import { policy } from "../nested/policy.ts";\n' + check);
    expect(testInputs(root)).toBeUndefined();
  });

  it("distinguishes shared launcher names and rechecks an updated command with its timestamp restored", async () => {
    const root = temps.makeTempDir("vs-versions-");
    const launcher = path.join(root, "shared");
    fs.writeFileSync(launcher, '#!/bin/sh\necho "${0##*/}"\n', { mode: 0o755 });
    for (const name of ["compiler", "formatter"]) {
      const exe = path.join(root, name);
      fs.symlinkSync(launcher, exe);
      clearToolVersionCache();
      expect(await probeToolVersion(exe, ["--version"], root)).toBe(name);
    }
    const command = path.join(root, "version.ts");
    const probe = () => probeToolVersion(process.execPath, ["version.ts", "--version"], root);
    fs.writeFileSync(command, 'process.stdout.write("edition-1");');
    const original = fs.statSync(command);
    expect(await probe()).toBe("edition-1");
    fs.writeFileSync(command, 'process.stdout.write("edition-2");');
    fs.utimesSync(command, original.atime, original.mtime);
    expect(await probe()).toBe("edition-2");
    clearToolVersionCache();
    expect(await probe()).toBe("edition-2");
  });

  it("accepts a pnpm sibling launcher only while both branches run the stamped LemmaScript entry", () => {
    const root = fs.realpathSync(temps.makeTempDir("vs-shim-"));
    const modules = path.join(root, ".pnpm/demo/node_modules");
    const pkg = path.join(modules, "lemmascript");
    const bin = path.join(modules, "vibestack/node_modules/.bin");
    const exe = path.join(bin, "lsc");
    const entry = path.join(pkg, "tools/dist/lsc.js");
    fs.mkdirSync(bin, { recursive: true });
    writeTestFiles(pkg, {
      "package.json": JSON.stringify({ name: "lemmascript", bin: { lsc: "tools/dist/lsc.js" } }),
      "tools/dist/lsc.js": "export const version = 1;",
      "tools/dist/other.js": "export const version = 2;",
    });
    vi.stubEnv("PATH", path.dirname(process.execPath) + path.delimiter + process.env.PATH);
    for (const name of ["NODE_OPTIONS", "NODE_PRESERVE_SYMLINKS", "NODE_PRESERVE_SYMLINKS_MAIN"]) vi.stubEnv(name, undefined);
    const wrapper = fs.readFileSync(findBin("lsc", import.meta.dirname)!, "utf8")
      .replace(/export NODE_PATH="[^"]+"/g, 'export NODE_PATH="' + path.join(pkg, "node_modules") + '"')
      .replace(/"\$basedir\/[^"]+\/lsc\.js"/g, '"$basedir/' + path.relative(bin, entry) + '"');
    fs.writeFileSync(exe, wrapper, { mode: 0o755 });
    const before = lscFastStamps(exe);
    expect(before?.some(([key]) => key === "lsc:launcher")).toBe(true);
    expect(lscFastStamps(exe)).toEqual(before);
    const original = fs.statSync(entry);
    fs.writeFileSync(entry, "export const version = 2;");
    fs.utimesSync(entry, original.atime, original.mtime);
    expect(lscFastStamps(exe)).not.toEqual(before);
    for (const invalid of [wrapper.replace("lsc.js", "other.js"), wrapper.replaceAll("lsc.js", "other.js"), "exit 0\n" + wrapper]) {
      fs.writeFileSync(exe, invalid);
      expect(lscFastStamps(exe)).toBeUndefined();
    }
    fs.writeFileSync(exe, wrapper);
    fs.unlinkSync(entry);
    fs.symlinkSync("other.js", entry);
    expect(lscFastStamps(exe)).toBeUndefined();
  });
  it("sees an edit to a nested generated file in the gen snapshot", () => {
    const root = temps.makeTempDir("vs-gen-snapshot-");
    const gen = path.join(root, "gen");
    writeTestFiles(gen, { "top.ts": "export const a = 1;\n", "test/FooTest.kt": "class FooTest {}\n" });
    const before = snapshotGenDir(gen, true);
    fs.writeFileSync(path.join(gen, "test/FooTest.kt"), "class FooTest { }\n");
    expect(snapshotGenDir(gen, true)).not.toEqual(before);
  });
});
