import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { LAST_COMPATIBLE, preflight, requireSupportedProject } from "../../preflight.ts";
import { createTempTracker, writeTestFiles } from "./_helpers.ts";

const temps = createTempTracker();
afterEach(() => temps.cleanup());
const cli = path.resolve(import.meta.dirname, "../../spec.ts");

function tree(root: string) {
  return fs.readdirSync(root, { recursive: true, encoding: "utf8" }).sort().map((file) => {
    const abs = path.join(root, file);
    const stat = fs.lstatSync(abs, { bigint: true });
    return [file, stat.ino, stat.mode, stat.mtimeNs, stat.isFile() ? createHash("sha256").update(fs.readFileSync(abs)).digest("hex") : ""];
  });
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
    ["contract", { "src/till.py": "def cash(n):\n    #@ ensures result >= n\n    return n\n" }, "python"],
    ["prior proof", { "spec/lock.json": '{"version":1,"specs":{},"contracts":{"src/till.py":"digest"},"unproved":{}}' }, "python"],
    ["workflow", { ".github/workflows/check.yml": "steps:\n  - uses: actions/setup-python@v5\n" }, "python"],
    ["custom", { "package.json": '{"scripts":{"postinstall":"SECRET=do-not-print python -V && touch wrote"}}' }, "python"],
    ["device command", { "vibestack.json": '{"studio":{"dev":"vibestack device --uniffi"}}' }, "uniffi"],
    ["CI copy", { "examples/python-llm/vibestack.json": "{}" }, "python"],
    ["invalid", { "vibestack.json": "{bad" }, "config"],
    ["ambiguous", { "spec/api/index.md": "", "apps/api/package.json": "{}", "packages/api/package.json": "{}" }, "config"],
  ];
  it.each(cases)("stops %s without mutating any project file", (_label, files, area) => {
    const root = fixture(files);
    const before = tree(root);
    const report = preflight(root);
    expect(report.compatible).toBe(false);
    expect(report.issues.map((i) => i.area)).toContain(area);
    expect(report.issues.every((i) => i.lastCompatible === LAST_COMPATIBLE && i.path && i.reason && i.lostCheck && i.affectedOutputs.length && i.alternative)).toBe(true);
    expect(JSON.stringify(report)).not.toContain("do-not-print");
    expect(() => requireSupportedProject(root)).toThrow(/Migration required/);
    const result = spawnSync(process.execPath, [cli, "upgrade", "--from", "does-not-exist"], { cwd: root, encoding: "utf8" });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(report.installer);
    expect(result.stderr).not.toContain("do-not-print");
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
