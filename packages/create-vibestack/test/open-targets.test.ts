import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { describe, expect, test } from "vitest";
import { composeProject } from "../src/compose.ts";
import { parseArgs, releaseTarball, TARGETS_DIR_ENV } from "../src/plan.ts";

const execAsync = promisify(execFile);
const packageRoot = path.resolve(import.meta.dirname, "..");
const binEntry = path.join(packageRoot, "dist", "cli.js");
const packageVersion = (readJson(path.join(packageRoot, "package.json")) as { version: string }).version;

function readJson(filePath: string): Record<string, unknown> {
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as Record<string, unknown>;
}

async function inSandbox<T>(
  run: (ctx: { root: string; targetsRoot: string; work: string; env: NodeJS.ProcessEnv }) => Promise<T>,
): Promise<T> {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "create-vibestack-open-")));
  const targetsRoot = path.join(root, "targets");
  const work = path.join(root, "work");
  fs.mkdirSync(work, { recursive: true });
  try {
    return await run({ root, targetsRoot, work, env: { [TARGETS_DIR_ENV]: targetsRoot } });
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

async function runCli(
  args: readonly string[],
  cwd: string,
  extraEnv: NodeJS.ProcessEnv = {},
): Promise<string> {
  const { stdout } = await execAsync(process.execPath, [binEntry, ...args], {
    cwd,
    encoding: "utf8",
    env: {
      ...process.env,
      GIT_AUTHOR_EMAIL: "tester@example.com",
      GIT_AUTHOR_NAME: "Tester",
      GIT_COMMITTER_EMAIL: "tester@example.com",
      GIT_COMMITTER_NAME: "Tester",
      GIT_CONFIG_GLOBAL: os.devNull,
      GIT_CONFIG_NOSYSTEM: "1",
      ...extraEnv,
    },
  });
  return stdout;
}

async function runCliExpectFail(
  args: readonly string[],
  cwd: string,
  extraEnv: NodeJS.ProcessEnv = {},
): Promise<string> {
  try {
    await runCli(args, cwd, extraEnv);
  } catch (error) {
    const err = error as { stderr?: string; stdout?: string; message?: string };
    return `${err.stderr ?? ""}\n${err.stdout ?? ""}\n${err.message ?? ""}`;
  }
  throw new Error(`Expected CLI to fail for args: ${args.join(" ")}`);
}

function writeTargetFixture(targetsRoot: string, name: string, files: Record<string, string>): string {
  const dir = path.join(targetsRoot, name);
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(dir, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content);
  }
  return dir;
}

function makeExternalUnpacker(name: string, inlineFiles: Record<string, string>) {
  return (_spec: string, stageDir: string) => {
    const unpacked = path.join(stageDir, "unpacked");
    fs.mkdirSync(unpacked, { recursive: true });
    fs.writeFileSync(
      path.join(unpacked, "vibestack-target.json"),
      JSON.stringify({ name, inlineFiles }),
    );
  };
}

describe.concurrent("open-set directory targets and target version locking", () => {
  test("discovers fixture directory target dynamically, restores _gitignore, replaces project placeholders, and overrides same-name builtins", () => inSandbox(async ({ targetsRoot, work, env }) => {
    writeTargetFixture(targetsRoot, "acme-kit", {
      "package.json": `${JSON.stringify({
        name: "acme-template",
        private: true,
        devDependencies: { vibestack: "0.3.1" },
      }, null, 2)}\n`,
      _gitignore: "node_modules/\ndist/\n",
      "README.md": "# my-vibestack-app\n\nCustom acme target.\n",
      "spec/index.md": "# Acme\n",
    });

    writeTargetFixture(targetsRoot, "evm", {
      "vibestack.json": JSON.stringify({ defaults: { lang: "solidity" } }),
      "foundry.toml": '[profile.default]\nsrc = "src"\n',
      "CUSTOM_OVERRIDE.txt": "from targets/evm\n",
    });

    const help = await runCli(["--help"], work, env);
    expect(help).toContain("acme-kit");

    await runCli(["My Acme", "--target", "acme-kit", "--no-install"], work, env);
    const acmeOut = path.join(work, "My Acme");
    expect(readJson(path.join(acmeOut, "package.json"))).toMatchObject({
      name: "my-acme",
      devDependencies: { vibestack: "0.3.1" },
    });
    expect(fs.existsSync(path.join(acmeOut, ".gitignore"))).toBe(true);
    expect(fs.existsSync(path.join(acmeOut, "_gitignore"))).toBe(false);
    expect(fs.readFileSync(path.join(acmeOut, "README.md"), "utf8")).toContain("# my-acme");

    await runCli(["custom-vault", "--target", "evm", "--no-install"], work, env);
    const custom = path.join(work, "custom-vault");
    expect(fs.readFileSync(path.join(custom, "CUSTOM_OVERRIDE.txt"), "utf8")).toBe("from targets/evm\n");
    expect(fs.existsSync(path.join(custom, "foundry.toml"))).toBe(true);
    expect(fs.existsSync(path.join(custom, "contracts"))).toBe(false);
    expect(fs.existsSync(path.join(custom, "package.json"))).toBe(false);
  }));

  test("version locking matrix for directory targets: URL pin, semver pin, catalog pins (unquoted/quoted), and explicit override", () => inSandbox(async ({ targetsRoot, work, env }) => {
    const urlPin = "https://github.com/lalalune/vibestack/releases/download/v0.3.1/vibestack-0.3.1.tgz";
    writeTargetFixture(targetsRoot, "url-kit", {
      "package.json": `${JSON.stringify({
        name: "url-kit",
        private: true,
        devDependencies: { vibestack: urlPin },
      }, null, 2)}\n`,
      "pnpm-workspace.yaml": "packages:\n  - apps/*\n\ncatalog:\n  effect: 4.1.1\n  react: ^19.3.1\n",
      "apps/web/package.json": `${JSON.stringify({
        name: "@repo/web",
        private: true,
        dependencies: { effect: "catalog:", react: "catalog:" },
        devDependencies: { vibestack: urlPin },
      }, null, 2)}\n`,
    });

    writeTargetFixture(targetsRoot, "semver-kit", {
      "package.json": `${JSON.stringify({
        name: "semver-kit",
        private: true,
        dependencies: { vibestack: "^0.3.1" },
      }, null, 2)}\n`,
    });

    for (const [kitName, scalar] of [
      ["catalog-unquoted", "^0.3.1"],
      ["catalog-double", '"0.3.2"'],
      ["catalog-single", "'0.3.3'"],
    ] as const) {
      writeTargetFixture(targetsRoot, kitName, {
        "package.json": `${JSON.stringify({
          name: kitName,
          private: true,
          devDependencies: { vibestack: "catalog:" },
        }, null, 2)}\n`,
        "pnpm-workspace.yaml": `packages:\n  - apps/*\n\ncatalog:\n  effect: 4.1.1\n  vibestack: ${scalar}\n`,
        "apps/web/package.json": `${JSON.stringify({
          name: "@repo/web",
          private: true,
          devDependencies: { vibestack: "catalog:" },
        }, null, 2)}\n`,
      });
    }

    await runCli(["url-default", "--target", "url-kit", "--no-install"], work, env);
    expect(readJson(path.join(work, "url-default", "package.json"))).toMatchObject({
      devDependencies: { vibestack: urlPin },
    });
    expect(readJson(path.join(work, "url-default", "apps/web/package.json"))).toMatchObject({ name: "@repo/web" });
    const urlWs = fs.readFileSync(path.join(work, "url-default", "pnpm-workspace.yaml"), "utf8");
    expect(urlWs).toContain("effect: 4.1.1");
    expect(urlWs).toContain("react: ^19.3.1");

    await runCli(["url-override", "--target", "url-kit", "--no-install", "--vibestack-version", "0.9.0"], work, env);
    expect(readJson(path.join(work, "url-override", "package.json"))).toMatchObject({
      devDependencies: { vibestack: releaseTarball("vibestack", "0.9.0") },
    });
    expect(readJson(path.join(work, "url-override", "apps/web/package.json"))).toMatchObject({
      devDependencies: { vibestack: releaseTarball("vibestack", "0.9.0") },
    });
    expect(fs.readFileSync(path.join(work, "url-override", "pnpm-workspace.yaml"), "utf8")).toContain("effect: 4.1.1");

    await runCli(["semver-default", "--target", "semver-kit", "--no-install"], work, env);
    expect(readJson(path.join(work, "semver-default", "package.json"))).toMatchObject({
      dependencies: { vibestack: "^0.3.1" },
    });

    await runCli(["semver-override", "--target", "semver-kit", "--no-install", "--vibestack-version", "./local.tgz"], work, env);
    expect(readJson(path.join(work, "semver-override", "package.json"))).toMatchObject({
      dependencies: { vibestack: `file:${path.join(work, "local.tgz")}` },
    });

    for (const [kitName, expectedLine] of [
      ["catalog-unquoted", "vibestack: ^0.3.1"],
      ["catalog-double", 'vibestack: "0.3.2"'],
      ["catalog-single", "vibestack: '0.3.3'"],
    ] as const) {
      await runCli([`${kitName}-keep`, "--target", kitName, "--no-install"], work, env);
      const outDir = path.join(work, `${kitName}-keep`);
      expect(readJson(path.join(outDir, "package.json"))).toMatchObject({
        devDependencies: { vibestack: "catalog:" },
      });
      const ws = fs.readFileSync(path.join(outDir, "pnpm-workspace.yaml"), "utf8");
      expect(ws).toContain(expectedLine);
      expect(ws).toContain("effect: 4.1.1");
    }

    await runCli(["catalog-override-semver", "--target", "catalog-unquoted", "--no-install", "--vibestack-version", "^0.8.0"], work, env);
    const catSemverWs = fs.readFileSync(path.join(work, "catalog-override-semver", "pnpm-workspace.yaml"), "utf8");
    expect(catSemverWs).toContain("vibestack: ^0.8.0");
    expect(catSemverWs).toContain("effect: 4.1.1");
    expect(readJson(path.join(work, "catalog-override-semver", "package.json"))).toMatchObject({
      devDependencies: { vibestack: "catalog:" },
    });

    await runCli(["catalog-release", "--target", "catalog-unquoted", "--no-install", "--vibestack-version", "0.8.0"], work, env);
    const catalog = fs.readFileSync(path.join(work, "catalog-release", "pnpm-workspace.yaml"), "utf8");
    expect(catalog).not.toMatch(/^\s*vibestack:/m);
    expect(catalog).toContain("effect: 4.1.1");
    for (const file of ["package.json", "apps/web/package.json"]) {
      expect(readJson(path.join(work, "catalog-release", file))).toMatchObject({
        devDependencies: { vibestack: releaseTarball("vibestack", "0.8.0") },
      });
    }

    await runCli(["catalog-override-file", "--target", "catalog-unquoted", "--no-install", "--vibestack-version", "./local.tgz"], work, env);
    const catFileWs = fs.readFileSync(path.join(work, "catalog-override-file", "pnpm-workspace.yaml"), "utf8");
    expect(catFileWs).not.toMatch(/^\s*vibestack:/m);
    expect(catFileWs).toContain("effect: 4.1.1");
    expect(readJson(path.join(work, "catalog-override-file", "package.json"))).toMatchObject({
      devDependencies: { vibestack: `file:${path.join(work, "local.tgz")}` },
    });
    expect(readJson(path.join(work, "catalog-override-file", "apps/web/package.json"))).toMatchObject({
      devDependencies: { vibestack: `file:${path.join(work, "local.tgz")}` },
    });
  }));

  test("refuses authoring-repo-only pins (file:, workspace:, link:, relative/abs paths, and catalog relative pins) with nothing written", () => inSandbox(async ({ root, targetsRoot, env }) => {
    const badPins: readonly (readonly [string, Record<string, string>])[] = [
      ["bad-file", { "package.json": JSON.stringify({ name: "bad-file", devDependencies: { vibestack: "file:../../packages/vibestack" } }) }],
      ["bad-workspace", { "package.json": JSON.stringify({ name: "bad-ws", dependencies: { vibestack: "workspace:*" } }) }],
      ["bad-link", { "package.json": JSON.stringify({ name: "bad-link", devDependencies: { vibestack: "link:../vibestack" } }) }],
      ["bad-dot", { "package.json": JSON.stringify({ name: "bad-dot", devDependencies: { vibestack: "./vibestack.tgz" } }) }],
      ["bad-abs", { "package.json": JSON.stringify({ name: "bad-abs", devDependencies: { vibestack: "/tmp/vibestack.tgz" } }) }],
      ["bad-catalog", {
        "package.json": JSON.stringify({ name: "bad-cat", devDependencies: { vibestack: "catalog:" } }),
        "pnpm-workspace.yaml": "packages:\n  - apps/*\n\ncatalog:\n  vibestack: \"file:../../packages/vibestack\"\n",
      }],
    ];

    for (const [name, files] of badPins) {
      writeTargetFixture(targetsRoot, name, files);
      const caseWork = path.join(root, `work-${name}`);
      fs.mkdirSync(caseWork, { recursive: true });
      const errOut = await runCliExpectFail(["my-app", "--target", name, "--no-install"], caseWork, env);
      expect(errOut).toContain("authoring-repo-only");
      expect(fs.readdirSync(caseWork)).toEqual([]);
    }

    const overrideWork = path.join(root, "work-override");
    fs.mkdirSync(overrideWork, { recursive: true });
    await runCli(["my-app", "--target", "bad-file", "--no-install", "--vibestack-version", "0.4.0"], overrideWork, env);
    expect(readJson(path.join(overrideWork, "my-app", "package.json"))).toMatchObject({
      devDependencies: { vibestack: releaseTarball("vibestack", "0.4.0") },
    });
  }));

  test("applies target version locking and fail-closed relative-pin guard to external npm:<pkg> kits", () => inSandbox(async ({ root }) => {
    const outKeep = path.join(root, "ext-keep");
    const keepCmd = parseArgs([outKeep, "--target", "npm:@vibestack/pinned-kit", "--no-install"], root, packageVersion);
    expect(keepCmd.kind).toBe("create");
    if (keepCmd.kind !== "create") return;

    const urlPin = "https://github.com/lalalune/vibestack/releases/download/v0.3.2/vibestack-0.3.2.tgz";
    const keepResult = await composeProject(keepCmd, packageRoot, packageVersion, {
      unpacker: makeExternalUnpacker("@vibestack/pinned-kit", {
        "package.json": JSON.stringify({ name: "{{projectName}}", devDependencies: { vibestack: urlPin } }),
        "apps/web/package.json": JSON.stringify({ name: "@repo/web" }),
      }),
    });
    expect(keepResult.resolvedVibestackVersion).toBe(urlPin);
    expect(readJson(path.join(outKeep, "package.json"))).toMatchObject({
      devDependencies: { vibestack: urlPin },
    });
    expect(readJson(path.join(outKeep, "apps/web/package.json"))).toMatchObject({ name: "@repo/web" });

    const outBad = path.join(root, "ext-bad");
    const badCmd = parseArgs([outBad, "--target", "npm:@vibestack/bad-kit", "--no-install"], root, packageVersion);
    expect(badCmd.kind).toBe("create");
    if (badCmd.kind !== "create") return;

    await expect(
      composeProject(badCmd, packageRoot, packageVersion, {
        unpacker: makeExternalUnpacker("@vibestack/bad-kit", {
          "package.json": JSON.stringify({ name: "{{projectName}}", devDependencies: { vibestack: "workspace:*" } }),
        }),
      }),
    ).rejects.toThrow("authoring-repo-only");
    expect(fs.existsSync(outBad)).toBe(false);

    const outBadJson = path.join(root, "ext-bad-json");
    const badJsonCmd = parseArgs([outBadJson, "--target", "npm:@vibestack/bad-json-kit", "--no-install"], root, packageVersion);
    expect(badJsonCmd.kind).toBe("create");
    if (badJsonCmd.kind !== "create") return;

    await expect(
      composeProject(badJsonCmd, packageRoot, packageVersion, {
        unpacker: makeExternalUnpacker("@vibestack/bad-json-kit", {
          "package.json": "{ not valid json",
        }),
      }),
    ).rejects.toThrow("package.json");
    expect(fs.existsSync(outBadJson)).toBe(false);

    const invalidPaths: Record<string, string>[] = [
      { "vibestack.json": JSON.stringify({ spec: { owners: { foreign: { dir: "../neighbor" } } } }) },
      { "pnpm-workspace.yaml": "packages:\n  - ../neighbor\n" },
    ];
    for (const files of invalidPaths) {
      await expect(composeProject(badCmd, packageRoot, packageVersion, {
        unpacker: makeExternalUnpacker("@vibestack/bad-kit", files),
      })).rejects.toThrow("must stay within the project directory");
      expect(fs.existsSync(outBad)).toBe(false);
    }
  }));

  test("applies --with modules to external npm:<pkg> kits, as for directory targets", () => inSandbox(async ({ root }) => {
    const out = path.join(root, "ext-capacitor");
    const cmd = parseArgs([out, "--target", "npm:@vibestack/web-kit", "--with", "capacitor", "--no-install"], root, packageVersion);
    expect(cmd.kind).toBe("create");
    if (cmd.kind !== "create") return;
    expect(cmd.modules).toEqual(["capacitor"]);

    await composeProject(cmd, packageRoot, packageVersion, {
      unpacker: makeExternalUnpacker("@vibestack/web-kit", {
        "package.json": JSON.stringify({ name: "{{projectName}}" }),
        "apps/app/package.json": JSON.stringify({ name: "@repo/app" }),
      }),
    });

    expect(fs.existsSync(path.join(out, "apps/app/capacitor.config.ts"))).toBe(true);
    expect(readJson(path.join(out, "apps/app/package.json"))).toMatchObject({
      scripts: { "cap:sync": "NODE_ENV=production npx cap sync" },
      dependencies: { "@capacitor/core": "^7.0.0" },
    });
  }));

  test("strips --without capacitor from external npm:<pkg> kits that ship it", () => inSandbox(async ({ root }) => {
    const out = path.join(root, "ext-no-capacitor");
    const cmd = parseArgs([out, "--target", "npm:@vibestack/web-kit", "--without", "capacitor", "--no-install"], root, packageVersion);
    expect(cmd.kind).toBe("create");
    if (cmd.kind !== "create") return;

    await composeProject(cmd, packageRoot, packageVersion, {
      unpacker: makeExternalUnpacker("@vibestack/web-kit", {
        "package.json": JSON.stringify({ name: "{{projectName}}", scripts: { "cap:sync": "x", build: "y" } }),
        "apps/app/package.json": JSON.stringify({
          name: "@repo/app",
          scripts: { "cap:sync": "x", "cap:release": "x", "package:mobile": "x", dev: "vite" },
          dependencies: { "@capacitor/core": "^7.0.0", react: "^19.0.0" },
          devDependencies: { "@capacitor/cli": "^7.0.0", "@capacitor/camera": "^7.0.0" },
        }),
        "apps/app/capacitor.config.ts": "export default {};",
        "apps/app/scripts/capacitor-release.mjs": "// release",
        "pnpm-workspace.yaml": "packages:\n  - apps/*\n\ncatalog:\n  '@capacitor/core': ^7.0.0\n  react: ^19.0.0\n",
      }),
    });

    expect(fs.existsSync(path.join(out, "apps/app/capacitor.config.ts"))).toBe(false);
    expect(fs.existsSync(path.join(out, "apps/app/scripts/capacitor-release.mjs"))).toBe(false);
    const appPkg = readJson(path.join(out, "apps/app/package.json")) as { scripts: Record<string, string>; dependencies: Record<string, string>; devDependencies: Record<string, string> };
    expect(appPkg.scripts).toEqual({ dev: "vite" });
    expect(appPkg.dependencies).toEqual({ react: "^19.0.0" });
    expect(appPkg.devDependencies).toEqual({});
    const rootPkg = readJson(path.join(out, "package.json")) as { scripts: Record<string, string> };
    expect(rootPkg.scripts).toEqual({ build: "y" });
    expect(fs.readFileSync(path.join(out, "pnpm-workspace.yaml"), "utf8")).not.toContain("@capacitor/");
  }));

  test("--example order without --vibestack-version uses release tarball and never inherits in-repo file: pin", () => inSandbox(async ({ work }) => {
    await runCli(["order-release", "--example", "order", "--no-install"], work);
    const pkg = readJson(path.join(work, "order-release", "package.json"));
    expect(pkg).toMatchObject({
      name: "order-release",
      devDependencies: {
        vibestack: releaseTarball("vibestack", packageVersion),
      },
    });
  }));

  test("--mode merges into an existing target vibestack.json preserving spec.owners, defaults, and stages", () => inSandbox(async ({ targetsRoot, work, env }) => {
    const baseConfig = {
      defaults: { lang: "ts", runtime: "effect" },
      spec: {
        owners: {
          widget: { dir: "apps/widget", lang: "ts", runtime: "effect" },
        },
      },
      stages: { types: "tsc", lint: "eslint" },
    };

    writeTargetFixture(targetsRoot, "configured-kit", {
      "package.json": `${JSON.stringify({ name: "configured-kit", devDependencies: { vibestack: "0.3.1" } }, null, 2)}\n`,
      "vibestack.json": `${JSON.stringify(baseConfig, null, 2)}\n`,
    });

    await runCli(["merged-app", "--target", "configured-kit", "--mode", "typescript", "--no-install"], work, env);

    expect(readJson(path.join(work, "merged-app", "vibestack.json"))).toEqual({
      mode: "typescript",
      ...baseConfig,
    });
  }));

  test("malformed target JSON fails naming the exact file path with nothing written", () => inSandbox(async ({ root, targetsRoot, env }) => {
    const brokenPkgDir = writeTargetFixture(targetsRoot, "broken-pkg", {
      "package.json": "{ broken json",
    });
    const brokenConfigDir = writeTargetFixture(targetsRoot, "broken-config", {
      "package.json": JSON.stringify({ name: "ok", devDependencies: { vibestack: "0.3.1" } }),
      "vibestack.json": "{ broken config",
    });
    const brokenMemberDir = writeTargetFixture(targetsRoot, "broken-member", {
      "package.json": JSON.stringify({ name: "ok", devDependencies: { vibestack: "0.3.1" } }),
      "pnpm-workspace.yaml": "packages:\n  - apps/*\n",
      "apps/web/package.json": "{ broken member",
    });

    for (const [targetName, expectedPath] of [
      ["broken-pkg", path.join(brokenPkgDir, "package.json")],
      ["broken-config", path.join(brokenConfigDir, "vibestack.json")],
      ["broken-member", path.join(brokenMemberDir, "apps/web/package.json")],
    ] as const) {
      const caseWork = path.join(root, `work-${targetName}`);
      fs.mkdirSync(caseWork, { recursive: true });
      const errOut = await runCliExpectFail(["my-app", "--target", targetName, "--no-install"], caseWork, env);
      expect(errOut).toContain(expectedPath);
      expect(fs.readdirSync(caseWork)).toEqual([]);
    }
  }));

  test("retired selectors give a pinned migration path before writing or installing anything", () => inSandbox(async ({ targetsRoot, work, env }) => {
    writeTargetFixture(targetsRoot, "rust", { "package.json": "{}" });
    const retired = {
      "--target": ["rust", "python", "hybrid-rust-ts", "hybrid-python-ts", "solana", "tauri", "native-uniffi"],
      "--example": ["rust-game", "python-llm"],
      "--lang": ["rust", "python", "solana"],
      "--with": ["halmos", "revm", "trident", "kontrol", "slither", "aderyn"],
      "--without": ["revm"],
    };
    const help = await runCli(["--help"], work, env);
    for (const [flag, names] of Object.entries(retired)) {
      for (const name of names) {
        expect(help).not.toContain(name);
        const value = flag === "--with" ? "capacitor," + name : name;
        const error = await runCliExpectFail(["app", flag + "=" + value], work, env);
        expect(error).toContain(name + " is retired");
        expect(error).toContain("/download/v0.5.0/create-vibestack-0.5.0.tgz");
        expect(fs.readdirSync(work)).toEqual([]);
      }
    }
  }));

  test("unknown --target refuses naming available bundled and built-in targets with nothing written", () => inSandbox(async ({ targetsRoot, work, env }) => {
    writeTargetFixture(targetsRoot, "acme-kit", {
      "package.json": JSON.stringify({ name: "acme-kit", devDependencies: { vibestack: "0.3.1" } }),
    });

    const errOut = await runCliExpectFail(["my-app", "--target", "nonexistent-target", "--no-install"], work, env);
    expect(errOut).toContain('Unknown target "nonexistent-target"');
    expect(errOut).toContain("acme-kit");
    expect(errOut).toContain("standard");
    expect(errOut).toContain("everything-dev");
    for (const name of ["ts-web", "ts-api", "evm", "specs-only"]) expect(errOut).toContain(name);
    expect(fs.readdirSync(work)).toEqual([]);
  }));
});
