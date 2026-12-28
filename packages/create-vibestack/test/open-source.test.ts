import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { composeProject } from "../src/compose.ts";
import { applyOpenSourceFiles } from "../src/open-source.ts";
import { BUILTIN_TARGETS, EXAMPLES, formatUsage, parseArgs } from "../src/plan.ts";
import { loadEverythingDevShellFixture } from "./everything-dev-fixture.ts";

const packageRoot = path.resolve(import.meta.dirname, "..");
const openSource = { gitUserName: "Ada Lovelace", year: 2030 };

async function withTempDir<T>(run: (dir: string) => T | Promise<T>): Promise<T> {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "create-vibestack-open-source-")));
  try {
    return await run(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function plan(cwd: string, args: readonly string[]) {
  const command = parseArgs([...args, "--no-install", "--no-dev"], cwd, "0.0.0", { packageRoot });
  if (command.kind !== "create") throw new Error(`parseArgs said ${command.kind}`);
  return command;
}

function bosInit() {
  const fixture = loadEverythingDevShellFixture();
  return (args: readonly string[], cwd: string) => {
    const shell = path.join(cwd, args[args.indexOf("--directory") + 1] ?? "shell");
    for (const [rel, content] of Object.entries(fixture.files)) {
      fs.mkdirSync(path.dirname(path.join(shell, rel)), { recursive: true });
      fs.writeFileSync(path.join(shell, rel), content);
    }
    return Promise.resolve();
  };
}

function expectOpenSourceFiles(targetDir: string): void {
  const license = fs.readFileSync(path.join(targetDir, "LICENSE"), "utf8");
  expect(license).toContain("MIT License");
  expect(license).toContain("Copyright (c) 2030 Ada Lovelace");
  const contributing = fs.readFileSync(path.join(targetDir, "CONTRIBUTING.md"), "utf8");
  expect(contributing).toContain("pnpm install");
  expect(contributing).toContain("pnpm check");
  const security = fs.readFileSync(path.join(targetDir, "SECURITY.md"), "utf8");
  expect(security).toContain("Report a vulnerability");
  expect(security).toContain("Private vulnerability reporting");
  const readme = fs.readFileSync(path.join(targetDir, "README.md"), "utf8");
  expect(readme).toContain("## Get help with this project");
  expect(readme).toContain("https://slop.cash/go/vibestack/projects/new");
  expect(readme).toContain("free and optional");
}

function expectNoOpenSourceFiles(targetDir: string): void {
  for (const file of ["LICENSE", "CONTRIBUTING.md", "SECURITY.md"]) {
    expect(fs.existsSync(path.join(targetDir, file)), file).toBe(false);
  }
  const readme = path.join(targetDir, "README.md");
  if (fs.existsSync(readme)) {
    expect(fs.readFileSync(readme, "utf8")).not.toContain("Get help with this project");
  }
}

function tree(dir: string): readonly (readonly [string, string])[] {
  const out: [string, string][] = [];
  const walk = (from: string): void => {
    for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
      const file = path.join(from, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (entry.isFile()) out.push([path.relative(dir, file), fs.readFileSync(file, "utf8")]);
    }
  };
  walk(dir);
  return out.sort(([a], [b]) => a.localeCompare(b));
}

describe("--open-source", () => {
  test("the flag is off by default and --help describes it", () => {
    expect(plan("/tmp", ["app"]).openSource).toBe(false);
    expect(plan("/tmp", ["app", "--open-source"]).openSource).toBe(true);
    expect(formatUsage()).toContain("--open-source");
  });

  for (const target of BUILTIN_TARGETS) {
    test(`--target ${target} gains the open-source files, and without the flag gains none`, () => withTempDir(async (cwd) => {
      const options = { openSource, bosInit: bosInit() };
      const withFlag = plan(cwd, ["with-flag", "--target", target, "--open-source"]);
      await composeProject(withFlag, packageRoot, "0.0.0", options);
      expectOpenSourceFiles(withFlag.targetDir);

      const without = plan(cwd, ["without-flag", "--target", target]);
      await composeProject(without, packageRoot, "0.0.0", options);
      expectNoOpenSourceFiles(without.targetDir);
    }));
  }

  for (const example of EXAMPLES) {
    test(`--example ${example} gains the open-source files`, () => withTempDir(async (cwd) => {
      const command = plan(cwd, ["app", "--example", example, "--open-source"]);
      await composeProject(command, packageRoot, "0.0.0", { openSource });
      expectOpenSourceFiles(command.targetDir);
    }));
  }

  test("without the flag the output is byte-for-byte the plain scaffold", () => withTempDir(async (cwd) => {
    const plain = plan(cwd, ["plain", "--target", "ts-api"]);
    await composeProject(plain, packageRoot, "0.0.0", { openSource });
    const again = plan(path.join(cwd, "elsewhere"), ["plain", "--target", "ts-api"]);
    await composeProject(again, packageRoot, "0.0.0");
    expect(tree(plain.targetDir)).toEqual(tree(again.targetDir));
  }));

  test("a missing git name stops before anything is written and says how to set one", () => withTempDir(async (cwd) => {
    const command = plan(cwd, ["app", "--target", "ts-api", "--open-source"]);
    await expect(composeProject(command, packageRoot, "0.0.0")).rejects.toThrow(
      'git config --global user.name "Your Name"',
    );
    expect(fs.existsSync(command.targetDir)).toBe(false);
  }));

  test("a file the target already provides is never overwritten", () => withTempDir(async (cwd) => {
    const targetsRoot = path.join(cwd, "targets");
    const kit = path.join(targetsRoot, "kit");
    fs.mkdirSync(kit, { recursive: true });
    fs.writeFileSync(path.join(kit, "package.json"), `${JSON.stringify({ name: "kit", scripts: { check: "true" } })}\n`);
    fs.writeFileSync(path.join(kit, "README.md"), "# Kit\n\nMine.\n");
    fs.writeFileSync(path.join(kit, "LICENSE"), "My own license.\n");
    const command = parseArgs(["app", "--target", "kit", "--open-source", "--no-install"], cwd, "0.0.0", {
      packageRoot,
      targetsRoot,
    });
    if (command.kind !== "create") throw new Error(`parseArgs said ${command.kind}`);
    await composeProject(command, packageRoot, "0.0.0", { openSource });
    expect(fs.readFileSync(path.join(command.targetDir, "LICENSE"), "utf8")).toBe("My own license.\n");
    expect(fs.existsSync(path.join(command.targetDir, "CONTRIBUTING.md"))).toBe(true);
    expect(fs.existsSync(path.join(command.targetDir, "SECURITY.md"))).toBe(true);
    const readme = fs.readFileSync(path.join(command.targetDir, "README.md"), "utf8");
    expect(readme).toContain("Mine.");
    expect(readme).toContain("## Get help with this project");
  }));

  test("a malformed package.json does not throw when CONTRIBUTING already exists", () => withTempDir((cwd) => {
    fs.writeFileSync(path.join(cwd, "package.json"), "{not json\n");
    fs.writeFileSync(path.join(cwd, "CONTRIBUTING.md"), "Mine.\n");
    applyOpenSourceFiles(cwd, "app", openSource);
    expect(fs.readFileSync(path.join(cwd, "CONTRIBUTING.md"), "utf8")).toBe("Mine.\n");
    expect(fs.existsSync(path.join(cwd, "LICENSE"))).toBe(true);
    expect(fs.existsSync(path.join(cwd, "SECURITY.md"))).toBe(true);
    expect(fs.existsSync(path.join(cwd, "README.md"))).toBe(true);
  }));

  test("a malformed package.json with no CONTRIBUTING stops before any file is written", () => withTempDir((cwd) => {
    fs.writeFileSync(path.join(cwd, "package.json"), "{not json\n");
    expect(() => applyOpenSourceFiles(cwd, "app", openSource)).toThrow();
    for (const file of ["LICENSE", "CONTRIBUTING.md", "SECURITY.md", "README.md"]) {
      expect(fs.existsSync(path.join(cwd, file)), file).toBe(false);
    }
  }));

  test("CONTRIBUTING follows the declared packageManager over a stray lockfile", () => withTempDir((cwd) => {
    fs.writeFileSync(
      path.join(cwd, "package.json"),
      `${JSON.stringify({ name: "app", packageManager: "npm@10.8.0", scripts: { dev: "true", check: "true" } })}\n`,
    );
    fs.writeFileSync(path.join(cwd, "pnpm-lock.yaml"), "");
    applyOpenSourceFiles(cwd, "app", openSource);
    const contributing = fs.readFileSync(path.join(cwd, "CONTRIBUTING.md"), "utf8");
    expect(contributing).toContain("npm install");
    expect(contributing).toContain("npm run dev");
    expect(contributing).toContain("npm run check");
    expect(contributing).not.toContain("pnpm");
  }));

  for (const [lockfile, install, run] of [
    ["package-lock.json", "npm install", "npm run check"],
    ["yarn.lock", "yarn install", "yarn check"],
    ["bun.lockb", "bun install", "bun run check"],
  ] as const) {
    test(`CONTRIBUTING follows a ${lockfile} lockfile`, () => withTempDir((cwd) => {
      fs.writeFileSync(
        path.join(cwd, "package.json"),
        `${JSON.stringify({ name: "app", scripts: { check: "true" } })}\n`,
      );
      fs.writeFileSync(path.join(cwd, lockfile), "");
      applyOpenSourceFiles(cwd, "app", openSource);
      const contributing = fs.readFileSync(path.join(cwd, "CONTRIBUTING.md"), "utf8");
      expect(contributing).toContain(install);
      expect(contributing).toContain(run);
      expect(contributing).not.toContain("pnpm");
    }));
  }

  test("lowercase readme and license and docs/CONTRIBUTING.md are not duplicated", () => withTempDir((cwd) => {
    fs.writeFileSync(path.join(cwd, "package.json"), `${JSON.stringify({ name: "app", scripts: {} })}\n`);
    fs.writeFileSync(path.join(cwd, "readme.md"), "# App\n\nMine.\n");
    fs.writeFileSync(path.join(cwd, "license"), "My own license.\n");
    fs.mkdirSync(path.join(cwd, "docs"));
    fs.writeFileSync(path.join(cwd, "docs/CONTRIBUTING.md"), "Mine too.\n");
    applyOpenSourceFiles(cwd, "app", openSource);
    expect(fs.existsSync(path.join(cwd, "README.md"))).toBe(false);
    expect(fs.existsSync(path.join(cwd, "LICENSE"))).toBe(false);
    expect(fs.existsSync(path.join(cwd, "CONTRIBUTING.md"))).toBe(false);
    expect(fs.readFileSync(path.join(cwd, "license"), "utf8")).toBe("My own license.\n");
    expect(fs.readFileSync(path.join(cwd, "docs/CONTRIBUTING.md"), "utf8")).toBe("Mine too.\n");
    const readme = fs.readFileSync(path.join(cwd, "readme.md"), "utf8");
    expect(readme).toContain("Mine.");
    expect(readme).toContain("## Get help with this project");
  }));

  test("the CLI takes the name from git config and stops without one, leaving nothing behind", () => withTempDir((cwd) => {
    const cli = path.join(packageRoot, "src/cli.ts");
    const env = { ...process.env, GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: os.devNull };
    const missing = spawnSync(process.execPath, [cli, "app", "--target", "ts-api", "--open-source", "--no-install"], {
      cwd,
      encoding: "utf8",
      env,
    });
    expect(missing.status).toBe(1);
    expect(missing.stderr).toContain('git config --global user.name "Your Name"');
    expect(fs.existsSync(path.join(cwd, "app"))).toBe(false);

    const gitconfig = path.join(cwd, "gitconfig");
    fs.writeFileSync(gitconfig, "[user]\n\tname = Grace Hopper\n");
    const made = spawnSync(process.execPath, [cli, "app", "--target", "ts-api", "--open-source", "--no-install", "--no-dev"], {
      cwd,
      encoding: "utf8",
      env: { ...env, GIT_CONFIG_GLOBAL: gitconfig },
    });
    expect(made.status, made.stderr).toBe(0);
    expect(fs.readFileSync(path.join(cwd, "app/LICENSE"), "utf8")).toContain(
      `Copyright (c) ${new Date().getFullYear()} Grace Hopper`,
    );
  }));
});
