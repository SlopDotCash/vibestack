import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { doctor } from "../../doctor.ts";
import { tryFastCheck, tryFastGen } from "../../gen-fast.ts";
import { check, regenerate } from "../../pipeline.ts";
import { LAST_COMPATIBLE, MigrationRequired, preflight, requireSupportedProject } from "../../preflight.ts";
import { runRemote } from "../../remote/client.ts";
import { readProjectLayers } from "../../remote/machine.ts";
import { mirrorGen, publishGen } from "../../units.ts";
import { planPackage } from "../../package.ts";
import { initProject, linkAgents, upgradeProject } from "../../upgrade.ts";
import { createTempTracker, treeSnapshot as tree, writeTestFiles } from "./_helpers.ts";

const temps = createTempTracker();
afterEach(() => temps.cleanup());
const cli = path.resolve(import.meta.dirname, "../../spec.ts");

async function refusedWithoutWrites(root: string, outside: string) {
  const before = tree(root), elsewhere = tree(outside);
  await expect(upgradeProject(root, { finish: true, force: true })).rejects.toThrow(MigrationRequired);
  expect(tree(root)).toEqual(before);
  expect(tree(outside)).toEqual(elsewhere);
}
const fixture = (files: Record<string, string>) => {
  const root = temps.makeTempDir("migration-");
  writeTestFiles(root, {
    "package.json": JSON.stringify({ name: "demo", devDependencies: { vibestack: "0.5.0" } }),
    "pnpm-workspace.yaml": "packages:\n  - apps/*\ncatalog:\n  vibestack: 0.5.0\n",
    "pnpm-lock.yaml": "lockfileVersion: '9.0'\n",
    "spec/index.md": "# Existing project\n",
    "gen/preserve.ts": "export const value = 1;\n",
    ".gitignore": "gen/\n.agents/\n",
    ".agents/.vibestack-manifest.json": '{"version":"0.5.0","files":{}}',
    ".agents/skills/private/local": "keep",
    "AGENTS.md": "local instructions",
    ...files,
  });
  return root;
};

describe("preflight before writes", () => {
  const cases: [string, Record<string, string>, string][] = [
    ["inferred root", { "Cargo.toml": "[package]" }, "rust"],
    ["inferred conventional owner", { "spec/chat/index.md": "# Chat", "apps/chat/pyproject.toml": "[project]" }, "python"],
    ["inherited", { "vibestack.json": '{"defaults":{"lang":"rust"},"spec":{"owners":{"chat":"apps/chat"}}}', "apps/chat/src/index": "" }, "rust"],
    ["mixed", { "vibestack.json": '{"spec":{"owners":{"web":{"dir":"apps/web","lang":"ts"},"worker":{"dir":"worker","lang":"python"}}}}' }, "python"],
    ["package owner", { "package.json": '{"specOwners":{"api":{"dir":"apps/api","lang":"rust"}}}' }, "rust"],
    ["extra target", { "package.json": '{"vibestack":{"spec":{"owners":{"api":{"dir":"apps/api","lang":"ts","targets":["ts","python"]}}}}}' }, "python"],
    ["stages", { "vibestack.json": '{"stages":{"verify":"slither"}}' }, "evm"],
    ["solana", { "Anchor.toml": "[workspace]" }, "solana"],
    ["generated", { "gen/old/definitions.rs": "" }, "rust"],
    ["face", { "vibestack.json": '{"defaults":{"faces":{"uniffi":true}}}' }, "uniffi"],
    ["device", { "apps/client/src-tauri/tauri.conf.json": "{}" }, "tauri"],
    ["app device", { "apps/android/tauri.conf.json": "{}" }, "tauri"],
    ["crate bindings", { "crates/bridge/src/api.udl": "" }, "uniffi"],
    ["contract", { "src/till.py": "def cash(n):\n    #@ ensures result >= n\n    return n\n" }, "python"],
    ["prior proof", { "spec/lock.json": '{"version":1,"specs":{},"contracts":{"src/till.py":"digest"},"unproved":{}}' }, "python"],
    ["workflow", { ".github/workflows/check.yml": "steps:\n  - uses: actions/setup-python@v5\n" }, "python"],
    ["flow sequence", { ".github/workflows/check.yml": "steps: [{run: 'cargo test'}]" }, "rust"],
    ["flow action", { ".github/workflows/check.yml": "steps:\n  - { uses: actions/setup-python@v6 }" }, "python"],
    ["member quoted key", { "apps/client/package.json": "{}", "apps/client/spec/index.md": "# App", "apps/client/.github/workflows/ci.yml": 'steps:\n  - "run": cargo check' }, "rust"],
    ["flow jobs", { ".github/workflows/check.yml": "jobs: {test: {steps: [{run: 'SECRET=do-not-print uv run pytest && touch wrote'}]}}" }, "python"],
    ["quoted block", { ".github/workflows/check.yml": "'steps':\n- 'run': |\n    echo ok\n    cargo check" }, "rust"],
    ["flow script directory", { ".github/workflows/check.yml": "steps: [\n  { name: 'lint, test', run: node check.js, working-directory: tools }\n]", "tools/check.js": 'execSync("cargo check")' }, "rust"],
    ["flow default directory", { ".github/workflows/check.yml": "defaults: {run: {working-directory: tools}}\nsteps: [{run: bash check.sh}]", "tools/check.sh": "uv run pytest" }, "python"],
    ["JSON workflow", { ".github/workflows/check.yml": JSON.stringify({ jobs: { test: { steps: [{ run: "cargo test" }] } } }) }, "rust"],
    ["custom", { "package.json": '{"scripts":{"postinstall":"SECRET=do-not-print python -V && touch wrote"}}' }, "python"],
    ["device command", { "vibestack.json": '{"studio":{"dev":"vibestack device --uniffi"}}' }, "uniffi"],
    ["CI copy", { "examples/python-llm/vibestack.json": "{}" }, "python"],
    ["spaced Python contract", { "src/number.py": "# @ ensures result > 0" }, "python"],
    ["generated crate boundary", { "gen/shared/Cargo.toml": "[package]" }, "rust"],
    ["generated Python proof", { "gen/proof/src-total.py/src-total.py.dfy": "module Total {}" }, "python"],
    ["owner proof after a port", { "vibestack.json": '{"spec":{"owners":{"api":{"dir":"teams/core/api","lang":"ts"}}}}', "teams/core/api/gen/proof/src-total.py/src-total.py.dfy": "" }, "python"],
    ["workspace workflow", { "apps/client/package.json": "{}", "apps/client/spec/index.md": "# App", "apps/client/.github/workflows/ci.yml": "steps:\n  - run: cargo check" }, "rust"],
    ["workflow wrapper", { ".github/workflows/ci.yml": "steps:\n  - working-directory: tools\n    run: node check.mjs", "tools/check.mjs": 'spawnSync("cargo", ["check"])' }, "rust"],
    ["quoted workflow message", { ".github/workflows/ci.yml": 'steps:\n  - run: echo "release #1" && cargo check' }, "rust"],
    ["workflow wrapper in a later directory", { ".github/workflows/ci.yml": "steps:\n  - run: |\n      bash check.sh\n    working-directory: 'tools' # local", "tools/check.sh": "uv run pytest" }, "python"],
    ["job default directory", { ".github/workflows/ci.yml": "jobs:\n  test:\n    defaults:\n      run:\n        working-directory: tools\n    steps:\n      - run: node check.js", "tools/check.js": 'execSync("cargo check")' }, "rust"],
    ["nested workspace member", { "apps/client/package.json": "{}", "apps/client/pnpm-workspace.yaml": "packages: [services/*/*]", "apps/client/services/core/api/package.json": "{}", "apps/client/services/core/api/vibestack.json": '{"defaults":{"lang":"rust"}}' }, "rust"],
    ["nested workspace escape", { "apps/client/package.json": '{"workspaces":["../../external/*"]}' }, "config"],
    ["active override", { "package.json": '{"vibestack":{"defaults":{"lang":"ts"}}}', "vibestack.json": '{"defaults":{"lang":"python"}}' }, "python"],
    ["unsupported ledger schema", { "spec/lock.json": '{"version":2,"specs":{},"contracts":{},"unproved":{}}' }, "config"],
    ["scripted check", { "package.json": '{"scripts":{"check":"node scripts/check.mjs"}}', "scripts/check.mjs": 'process.exit(1); spawn("cargo", ["check"]);' }, "rust"],
    ["scripted child", { "package.json": '{"scripts":{"check":"node check.mjs"}}', "check.mjs": 'child.execFileSync("/opt/bin/pytest", ["-q"]);' }, "python"],
    ["shell command", { "package.json": '{"scripts":{"check":"bash checks.sh"}}', "checks.sh": 'echo "cargo"; env A=ok pnpm -C pkg exec ruff check' }, "python"],
    ["owner literal login shell", { "vibestack.json": JSON.stringify({ spec: { owners: { worker: { dir: "packages/worker", lang: "ts", stages: { verify: "custom" }, verifyCommand: "bash -lc 'cargo check'" } } } }) }, "rust"],
    ["owner literal evaluator", { "vibestack.json": JSON.stringify({ spec: { owners: { worker: { dir: "packages/worker", lang: "ts", stages: { tests: "custom" }, testCommand: "node --eval 'require(\"node:child_process\").execSync(\"uv run pytest\")'" } } } }) }, "python"],
    ["inline lifecycle", { "package.json": JSON.stringify({ scripts: { postinstall: "sh -e -c 'cargo test'" } }) }, "rust"],
    ["driver named secrets", { "vibestack.json": JSON.stringify({ drivers: { secrets: { command: "cargo check" } } }) }, "rust"],
    ["owner named env", { "vibestack.json": JSON.stringify({ spec: { owners: { env: { dir: "packages/worker", lang: "ts", testCommand: "pytest" } } } }) }, "python"],
    ["inline assigned eval", { "package.json": JSON.stringify({ scripts: { check: "node --eval='require(\"node:child_process\").execSync(\"cargo check\")'" } }) }, "rust"],
    ["scoped manager", { "package.json": JSON.stringify({ scripts: { check: "pnpm dlx @tauri-apps/cli@2 build" } }) }, "tauri"],
    ["versioned manager", { "package.json": JSON.stringify({ scripts: { check: "npx --yes @coral-xyz/anchor@0.30.0 test" } }) }, "solana"],
    ["CI working directory and package directory", { ".github/workflows/check.yml": "steps:\n  - working-directory: tools\n    run: pnpm -C verify exec bash -lc 'bash checks.sh'", "tools/verify/checks.sh": "cargo check" }, "rust"],
    ["same wrapper in two invocation directories", { "package.json": JSON.stringify({ scripts: { check: "bash tools/run.sh && pnpm -C tools exec bash run.sh" } }), "tools/run.sh": "bash checks.sh", "checks.sh": "echo cargo", "tools/checks.sh": "pytest -q" }, "python"],
    ["multiline CI", { ".github/workflows/ci.yml": "steps:\n  - run: |\n      echo ok\n      cargo check" }, "rust"],
    ["CLI selection", { "package.json": '{"scripts":{"check":"pnpm exec vibestack init --lang=python"}}' }, "python"],
    ["member ledger", { "apps/client/package.json": '{"vibestack":{"spec":{"dir":"requirements"}}}', "apps/client/requirements/lock.json": '{"version":1,"specs":{},"contracts":{"src/number.py":"hash"},"unproved":{}}' }, "python"],
    ["member inferred owner", { "apps/client/package.json": "{}", "apps/client/spec/api/index.md": "# API", "apps/client/packages/api/Cargo.toml": "" }, "rust"],
    ["Solidity source sweep", { "vibestack.json": '{"defaults":{"lang":"solidity"}}', "src/gen/old.rs": "" }, "rust"],
    ["Solidity replay sweep", { "vibestack.json": '{"defaults":{"lang":"solidity"}}', "test/gen/legacy/.hidden/old.py": "" }, "python"],
    ["Solidity member sweep", { "vibestack.json": '{"spec":{"owners":{"evm":{"dir":"apps/vault","lang":"solidity"}}}}', "apps/vault/test/gen/legacy/Cargo.toml": "" }, "rust"],
    ["Solidity automatic audit", { "vibestack.json": '{"defaults":{"lang":"solidity"},"stages":{"audit":"auto"}}' }, "evm"],
    ["Solidity analyzer bundle", { "vibestack.json": '{"defaults":{"lang":"solidity"},"stages":{"verify":"audit"}}' }, "evm"],
    ["owner-local verify wrapper", { "vibestack.json": JSON.stringify({ spec: { owners: { worker: { dir: "packages/worker", lang: "ts", stages: { verify: "custom" }, verifyCommand: "bash checks.sh" } } } }), "spec/worker/index.md": "# Worker", "packages/worker/checks.sh": "cargo check" }, "rust"],
    ["manifest owner-local test wrapper", { "package.json": JSON.stringify({ specOwners: { worker: { dir: "packages/worker", lang: "ts", stages: { tests: "custom" }, testCommand: "node checks.mjs" } } }), "spec/worker/index.md": "# Worker", "packages/worker/checks.mjs": 'spawnSync("pytest", ["-q"])', "checks.mjs": 'console.log("pytest")' }, "python"],
    ["owner driver working directory", { "vibestack.json": JSON.stringify({ spec: { owners: { worker: { dir: "packages/worker", lang: "ts", drivers: { Pay: { cwd: "tools", command: "bash run.sh" } } } } } }), "spec/worker/index.md": "# Worker", "packages/worker/tools/run.sh": "uv run pytest" }, "python"],
    ["root driver working directory", { "vibestack.json": JSON.stringify({ drivers: { Pay: { cwd: "tools", command: "bash run.sh" } } }), "tools/run.sh": "cargo test" }, "rust"],
    ["inherited test command", { "vibestack.json": '{"spec":{"owners":{"worker":{"dir":"packages/worker","stages":{"tests":"custom"},"testCommand":"pytest -q"}}}}' }, "python"],
    ["invalid", { "vibestack.json": "{bad" }, "config"],
    ["broken package manifest", { "package.json": "{" }, "config"],
    ["sign-off type", { "vibestack.json": '{"signOff":"do-not-print"}' }, "config"],
    ["command substitution", { "package.json": "{\"scripts\": {\"check\": \"echo $(cargo test)\"}}" }, "rust"],
    ["backtick substitution", { "package.json": "{\"scripts\": {\"check\": \"echo `cargo test`\"}}" }, "rust"],
    ["subshell", { "package.json": "{\"scripts\": {\"check\": \"(cargo test)\"}}" }, "rust"],
    ["brace group", { "package.json": "{\"scripts\": {\"check\": \"{ cargo test; }\"}}" }, "rust"],
    ["ambiguous", { "spec/api/index.md": "", "apps/api/package.json": "{}", "packages/api/package.json": "{}" }, "config"],
  ];
  it.each(cases)("stops %s without mutating any project file", (_label, files, area) => {
    const root = fixture(files);
    const before = tree(root);
    const report = preflight(root);
    expect(report.compatible).toBe(false);
    expect(report.issues.map((i) => i.area)).toContain(area);
    if (_label === "owner driver working directory") expect(report.issues.find((i) => i.area === area)?.affectedOutputs).toContain("packages/worker/gen");
    if (_label === "root driver working directory") expect(report.issues.find((i) => i.area === area)?.affectedOutputs).toContain("gen");
    for (const file of Object.keys(files)) {
      const folder = file.match(/^((?:.*\/)?(?:src|test)\/gen)\//)?.[1];
      if (folder) expect(report.issues.find((i) => i.path === file)?.affectedOutputs).toContain(folder);
    }
    expect(report.issues.every((i) => i.lastCompatible === LAST_COMPATIBLE && i.path && i.reason && i.lostCheck && i.affectedOutputs.length && i.alternative)).toBe(true);
    expect(JSON.stringify(report)).not.toContain("do-not-print");
    expect(() => requireSupportedProject(root)).toThrow(/Migration required/);
    if (files["package.json"] === "{") expect(() => requireSupportedProject(root)).toThrow(/package\.json: malformed JSON/);
    if (_label === "sign-off type") expect(() => requireSupportedProject(root)).toThrow(/^vibestack\.json: signOff must be true or false\n/);
    const result = spawnSync(process.execPath, [cli, "upgrade", "--from", "does-not-exist"], { cwd: root, encoding: "utf8" });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(report.installer);
    expect(result.stderr).not.toContain("do-not-print");
    expect(tree(root)).toEqual(before);
  });

  it("recognizes only this CLI through a link and still inspects each invocation", () => {
    const root = fixture({ "package.json": '{"scripts":{"gen":"node tools/spec.ts gen"}}' });
    fs.symlinkSync(path.resolve(import.meta.dirname, "../.."), path.join(root, "tools"), "dir");
    expect(preflight(root).compatible).toBe(true);
    fs.writeFileSync(path.join(root, "package.json"), '{"scripts":{"gen":"node tools/spec.ts gen","retired":"node tools/spec.ts init --lang rust"}}');
    expect(preflight(root).issues.map((issue) => issue.area)).toContain("rust");
    fs.unlinkSync(path.join(root, "tools"));
    const outside = temps.makeTempDir("other-cli-");
    fs.writeFileSync(path.join(outside, "spec.ts"), "");
    fs.symlinkSync(outside, path.join(root, "tools"), "dir");
    expect(preflight(root).issues.map((issue) => issue.area)).toContain("config");
  });

  it("admits local typed source aliases but refuses missing, chained or external targets", () => {
    const root = fixture({ "src/nested/source.txt": "export const n = 1" });
    const link = path.join(root, "src/nested/logic.ts");
    fs.symlinkSync("source.txt", link);
    expect(preflight(root).compatible).toBe(true);
    fs.symlinkSync("logic.ts", path.join(root, "src/nested/alias.ts"));
    expect(preflight(root).compatible).toBe(false);
    fs.unlinkSync(path.join(root, "src/nested/alias.ts"));
    fs.unlinkSync(path.join(root, "src/nested/source.txt"));
    expect(preflight(root).compatible).toBe(false);
    fs.unlinkSync(link);
    fs.symlinkSync(cli, link);
    expect(preflight(root).compatible).toBe(false);
  });

  it("refuses shared entry points before locking, installing, handing off or sweeping ignored outputs", async () => {
    const root = fixture({
      "gen/legacy/Cargo.toml": "",
      ".spec-cache/gen-manifest.json": "{}",
      ".spec-cache/check-manifest.json": "{}",
      ".spec-cache/oracle/index.ts": "keep",
      "gen/traces/kept.json": "{}",
      "vibestack.json": '{"studio":{"check":"SECRET=do-not-print node check.js"}}',
    });
    const before = tree(root);
    expect(() => initProject(root)).toThrow(MigrationRequired);
    expect(() => planPackage(root)).toThrow(MigrationRequired);
    expect(() => linkAgents(root, () => {})).toThrow(MigrationRequired);
    await expect(upgradeProject(root, { from: "absent" })).rejects.toThrow(MigrationRequired);
    await expect(upgradeProject(root, { finish: true, force: true })).rejects.toThrow(MigrationRequired);
    expect(tryFastGen(root)).toBe(false);
    expect(tryFastCheck(root)).toBeUndefined();
    await expect(regenerate(root)).rejects.toThrow(MigrationRequired);
    expect(await check(root, "frozen")).toMatchObject({ ok: false, results: [{ summary: expect.stringContaining("Migration required") }] });
    expect(() => publishGen(root, new Map())).toThrow(MigrationRequired);
    expect(() => mirrorGen(root, [])).toThrow(MigrationRequired);
    for (const install of ["none", "all", "dafny"] as const) {
      const report = await doctor(root, { install });
      expect(report.ok).toBe(false);
      expect(JSON.stringify(report)).toContain("Migration required");
      expect(JSON.stringify(report)).not.toContain("do-not-print");
      expect(tree(root)).toEqual(before);
    }
    const worktree = { path: root, commonDir: root, gitDir: root, repoKey: "repo", key: "work", origin: null };
    await expect(runRemote({ argv: ["pnpm", "check"], script: "check", worktree, cwd: root, env: {} })).rejects.toThrow(/Migration required/);
    expect(tree(root)).toEqual(before);
  });

  it("uses package owner resolution for retained remote presets without running custom scripts", () => {
    const root = fixture({ "package.json": '{"specOwners":{"evm":{"dir":"apps/contract","lang":"solidity"}}}', "apps/contract/package.json": "{}" });
    const { owners } = requireSupportedProject(root);
    expect(owners.map((owner) => owner.dir)).toEqual(["", "apps/contract"]);
    expect(readProjectLayers({ path: root, commonDir: root }, undefined, owners)[0].setup).toContain("forge install");
    expect(() => requireSupportedProject(root, { remote: { setup: ["cargo build"] } })).toThrow(MigrationRequired);
  });

  it("refuses requested retired init targets in a supported workspace", () => {
    const root = fixture({});
    const before = tree(root);
    for (const lang of ["python", "rust", "solana"] as const) {
      // @ts-expect-error Retired options must fail for callers compiled against prior versions too.
      expect(() => initProject(root, { lang })).toThrow(MigrationRequired);
      expect(() => planPackage(root, { target: lang })).toThrow(MigrationRequired);
    }
    expect(tree(root)).toEqual(before);
  });

  it.each([
    ["upgrade", "--finish", "--force"], ["init"], ["link"], ["doctor", "--install", "--json"],
    ["check", "--json"], ["check", "--only", "model"], ["gen"], ["gen", "--if-valid"], ["gen", "--install"],
    ["gen", "--owner", "client"], ["studio", "--open"],
  ].map((args) => ({ label: args.join(" "), args })))("blocks the $label CLI before writes or legacy delegation", ({ args }) => {
    const root = fixture({
      "spec/client/index.md": "# Client",
      "apps/client/package.json": "{}",
      "apps/client/pyproject.toml": "[project]",
      "legacy.mjs": 'import fs from "node:fs"; fs.writeFileSync("wrote", "");',
      ".spec-cache/gen-manifest.json": "{}",
      ".spec-cache/check-manifest.json": "{}",
    });
    const before = tree(root);
    const result = spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: "utf8", timeout: 20000, env: { ...process.env, VIBESTACK_STUDIO_PATH: path.join(root, "legacy.mjs") } });
    expect(result.status, result.stdout + result.stderr).toBe(1);
    expect(result.stdout + result.stderr).toContain("Migration required");
    expect(tree(root)).toEqual(before);
  });

  it.each([".agents", ".agents/skills/prove", "gen", ".spec-cache", ".spec-cache/oracle", "apps/client", "pnpm-workspace.yaml"])("refuses a linked %s including absent child files", async (rel) => {
    const root = fixture({ "spec/client/index.md": "# Client" });
    const outside = temps.makeTempDir("untouched-");
    const target = path.join(root, rel);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.rmSync(target, { recursive: true, force: true });
    fs.symlinkSync(outside, target, "dir");
    await refusedWithoutWrites(root, outside);
  });

  it.each(["outside", "broken"])("refuses a chained managed directory link to %s without a managed file entry", async (kind) => {
    const root = fixture({ "local/private/note": "keep" });
    const outside = temps.makeTempDir("untouched-");
    fs.renameSync(path.join(root, ".agents/skills"), path.join(root, ".agents/original"));
    fs.symlinkSync("../local", path.join(root, ".agents/skills"), "dir");
    fs.symlinkSync(kind === "outside" ? outside : "missing", path.join(root, "local/prove"), "dir");
    await refusedWithoutWrites(root, outside);
  });

  it("inspects the owner command without reading an unrelated root wrapper of the same name", () => {
    const root = fixture({
      "vibestack.json": JSON.stringify({ spec: { owners: { worker: { dir: "packages/worker", lang: "ts", stages: { verify: "custom" }, verifyCommand: "bash checks.sh" } } } }),
      "spec/worker/index.md": "# Worker",
      "packages/worker/checks.sh": "echo cargo && touch wrote",
      "checks.sh": "cargo check",
    });
    const before = tree(root);
    expect(requireSupportedProject(root).compatible).toBe(true);
    expect(tree(root)).toEqual(before);
  });

  it("allows local managed directory aliases, incidental text and custom scripts without running them", () => {
    const root = fixture({
      "package.json": JSON.stringify({ scripts: { check: 'echo "python && cargo run"; node scripts/anchor.js # uv', more: "bash scripts/cargo.sh" } }),
      "scripts/anchor.js": '/* execSync("pytest") */ const message = "spawn(\'cargo\')"; // exec("slither")\nthrow Error("not invoked")',
      "scripts/cargo.sh": "echo cargo # python\necho 'python test.py'\n",
      ".github/workflows/check.yml": "name: Cargo\nsteps:\n  - name: Python\n    run: echo rust\n  - uses: actions/checkout@v4 # pytest",
      ".github/workflows/env.yml": "env:\n  run: cargo test\nsteps:\n  - uses: actions/checkout@v4\n    with:\n      run: pytest",
      ".github/workflows/flow.yml": "steps: [{name: '{run: cargo test}', run: 'echo python'}, {uses: actions/checkout@v4, with: {run: pytest}}] # cargo",
      ".github/actions/composite/action.yml": "description: |\n  steps: [{run: cargo}]\nruns:\n  using: composite\n  steps: [{run: echo ok, shell: bash}]",
      "src/sample.py": 'print("# @ ensures false")\n# @tag\n"""\n#@ ensures false\n"""',
      "vibestack.json": '{"studio":{"check":"MODE=python node scripts/anchor.js"}}',
    });
    fs.symlinkSync("private", path.join(root, ".agents/skills/alias"), "dir");
    const before = tree(root);
    expect(requireSupportedProject(root).compatible).toBe(true);
    expect(tree(root)).toEqual(before);
  });

  it("ignores inert arguments and follows the invocation directory without running its wrapper", () => {
    const root = fixture({
      "package.json": JSON.stringify({ scripts: {
        check: "bash -lc 'echo cargo'",
        other: "node --eval 'const text = \"cargo test\"'",
        more: "npx --yes formatter --label @tauri-apps/cli@2",
        additional: "pnpm dlx formatter@2 cargo",
        quoted: "echo \"bash -lc 'cargo test'\""
      } }),
      ".github/workflows/check.yml": "steps:\n  - working-directory: tools\n    run: pnpm -C verify exec bash -lc 'bash checks.sh'",
      "checks.sh": "cargo test",
      "tools/checks.sh": "cargo check",
      "tools/verify/checks.sh": "echo cargo && touch wrote",
    });
    const before = tree(root);
    expect(requireSupportedProject(root).compatible).toBe(true);
    expect(tree(root)).toEqual(before);
  });

  it("inspects a legacy workspace offline before its own upgrader can run", () => {
    const root = fixture({
      "node_modules/.bin/vibestack": "touch wrote",
      "package.json": '{"name":"old","scripts":{"upgrade":"touch wrote","check":"node custom.mjs"}}',
      "spec/lock.json": '{"version":1,"specs":{},"contracts":{"src/old.py":"h"},"unproved":{}}',
    });
    const before = tree(root);
    const standalone = temps.makeTempDir("standalone-");
    for (const file of ["preflight.ts", "config.ts"]) fs.copyFileSync(path.resolve(import.meta.dirname, "../..", file), path.join(standalone, file));
    const result = spawnSync(process.execPath, [path.join(standalone, "preflight.ts"), root, "--json"], { cwd: standalone, encoding: "utf8" });
    expect(result.status, result.stderr).toBe(1);
    expect(JSON.parse(result.stdout)).toMatchObject({ compatible: false, commands: ["package.json#scripts.check", "package.json#scripts.upgrade"] });
    expect(tree(root)).toEqual(before);
  });

  it("leaves unrelated projects, excluded spec areas and custom commands alone", () => {
    const root = fixture({
      "vibestack.json": '{"spec":{"exclude":["unrelated"]},"studio":{"check":"node local-command.mjs"}}',
      "spec/unrelated/index.md": "",
      "apps/unrelated/Cargo.toml": "[package]",
      "vendor/Cargo.toml": "",
      "test/gen/independent.py": "",
      "src/build/check.py": "# @ ensures false",
      "src/.private/check.py": "#@ ensures false",
      "crates/tool/Cargo.toml": "",
      "src/independent/pyproject.toml": "",
      "src/independent/src/till.py": "#@ requires false",
      "apps/subproject/spec/index.md": "",
      "apps/subproject/pyproject.toml": "",
      "spec/subproject/index.md": "",
      "local-command.mjs": 'import fs from "node:fs"; fs.writeFileSync("wrote", "");',
    });
    const before = tree(root);
    const report = requireSupportedProject(root);
    expect(report.owners.map((o) => o.dir)).toEqual([""]);
    expect(report.commands).toContain("vibestack.json.studio.check");
    expect(tree(root)).toEqual(before);
  });

  it("respects active config, workspace exclusions and CI step boundaries", () => {
    const root = fixture({
      "package.json": '{"vibestack":{"defaults":{"lang":"rust"}}}',
      "vibestack.json": '{"defaults":{"lang":"ts"}}',
      "gen/proof/src-total.ts/src-total.ts.dfy": "",
      "apps/client/package.json": '{"workspaces":["libraries/*","!libraries/ignored"]}',
      "apps/client/libraries/ignored/package.json": '{"scripts":{"test":"pytest"}}',
      "apps/client/libraries/unlisted/vibestack.json": '{"defaults":{"lang":"rust"}}',
      ".github/workflows/ci.yml": "steps:\n  - run: node check.js\n    working-directory: tools\n  - run: node build.js",
      "tools/build.js": 'execSync("cargo test")',
      "check.js": 'execSync("pytest")',
    });
    const before = tree(root);
    expect(requireSupportedProject(root).compatible).toBe(true);
    expect(tree(root)).toEqual(before);
  });

  it("refuses a linked workflow working directory without reading its script", () => {
    const root = fixture({ ".github/workflows/ci.yml": "steps:\n  - working-directory: tools\n    run: node check.js" });
    const outside = fixture({ "check.js": 'execSync("cargo check")' });
    fs.symlinkSync(outside, path.join(root, "tools"), "dir");
    const before = tree(root), elsewhere = tree(outside);
    expect(preflight(root).issues.map((issue) => issue.area)).toEqual(["config"]);
    expect(tree(root)).toEqual(before);
    expect(tree(outside)).toEqual(elsewhere);
  });

  it("rejects linked containers before expanding nested workspace globs", () => {
    const root = fixture({ "apps/client/package.json": '{"workspaces":["tools/*"]}' });
    const outside = fixture({ "lib/package.json": '{"scripts":{"test":"pytest"}}' });
    fs.symlinkSync(outside, path.join(root, "apps/client/tools"), "dir");
    const before = tree(root), elsewhere = tree(outside);
    expect(preflight(root).issues.map(({ path, area }) => [path, area])).toEqual([["apps/client/tools", "config"]]);
    expect(tree(root)).toEqual(before);
    expect(tree(outside)).toEqual(elsewhere);
  });

  it("does not follow an owner into another checkout", () => {
    const root = fixture({ "vibestack.json": '{"spec":{"owners":{"chat":"other"}}}' });
    const outside = fixture({ "src/chat.py": "#@ ensures SECRET" });
    fs.symlinkSync(outside, path.join(root, "other"), "dir");
    const before = tree(root), elsewhere = tree(outside);
    expect(preflight(root).compatible).toBe(false);
    expect(tree(root)).toEqual(before);
    expect(tree(outside)).toEqual(elsewhere);
  });
});
