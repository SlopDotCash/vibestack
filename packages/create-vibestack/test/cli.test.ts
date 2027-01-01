import { execFile, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { describe, expect, test } from "vitest";
import { copyDirectory } from "../src/compose.ts";
import { BUILTIN_TARGETS, EXAMPLES, TARGETS_DIR_ENV } from "../src/plan.ts";

const execFileAsync = promisify(execFile);
const pkgDir = path.resolve(import.meta.dirname, "..");
const cliPath = path.join(pkgDir, "dist", "cli.js");
const pkgVersion = (JSON.parse(fs.readFileSync(path.join(pkgDir, "package.json"), "utf8")) as { version: string }).version;
const repoRoot = path.resolve(pkgDir, "..", "..");
const offline = "data:text/javascript," + encodeURIComponent('globalThis.fetch = () => { throw new Error("Unexpected fetch"); };');

function publishedCli(cwd: string): string {
  const host = path.join(cwd, "registry");
  const published = path.join(host, "node_modules", "create-vibestack");
  for (const entry of ["package.json", "dist", "template"]) fs.cpSync(path.join(pkgDir, entry), path.join(published, entry), { recursive: true });
  const shadow = path.join(host, "examples/order");
  fs.mkdirSync(shadow, { recursive: true });
  fs.writeFileSync(path.join(shadow, "package.json"), "{}");
  fs.writeFileSync(path.join(shadow, "host.txt"), "unrelated");
  return path.join(published, "dist/cli.js");
}

/** pnpm 10's own commands and their aliases, which `pnpm <name>` runs in place of a script of that name; `test` and `start` run the script. */
const PNPM_OWN_COMMANDS = new Set([
  "add", "approve-builds", "audit", "bin", "c", "cache", "cat-file", "cat-index", "config", "create", "dedupe", "deploy", "dlx", "doctor",
  "env", "exec", "fetch", "find-hash", "help", "i", "ignored-builds", "import", "init", "install", "install-test", "it", "licenses", "link",
  "list", "ln", "ls", "outdated", "pack", "patch", "patch-commit", "patch-remove", "prune", "publish", "rb", "rebuild", "recursive", "remove",
  "rm", "root", "self-update", "server", "setup", "store", "un", "uninstall", "unlink", "up", "update", "upgrade", "why",
]);
/** pnpm's own commands a README names meaning pnpm's own. */
const PNPM_COMMANDS_MEANT = new Set(["add", "dlx", "exec", "install", "run"]);
/** Template scripts named after a pnpm command all the same: `deploy`, which the examples name too, run as `pnpm run deploy`. */
const SCRIPTS_SHADOWED_ON_PURPOSE = new Set(["deploy"]);

async function withTempDir<T>(run: (dir: string) => Promise<T>): Promise<T> {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "create-vibestack-test-")));
  try {
    return await run(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const gitIdentity = {
  GIT_CONFIG_GLOBAL: os.devNull,
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: "Newcomer",
  GIT_AUTHOR_EMAIL: "newcomer@example.com",
  GIT_COMMITTER_NAME: "Newcomer",
  GIT_COMMITTER_EMAIL: "newcomer@example.com",
};

async function runNode(args: string[], cwd?: string, env: NodeJS.ProcessEnv = {}): Promise<string> {
  const { stdout } = await execFileAsync(process.execPath, args, { cwd, encoding: "utf8", env: { ...process.env, ...gitIdentity, ...env } }).catch((error: unknown) => {
    if (error instanceof Error && "stdout" in error && typeof error.stdout === "string" && error.stdout) error.message += "\n" + error.stdout;
    throw error;
  });
  return stdout;
}

async function commitsIn(dir: string): Promise<string[]> {
  const { stdout } = await execFileAsync("git", ["log", "--format=%s"], { cwd: dir, encoding: "utf8", env: { ...process.env, ...gitIdentity } });
  return stdout.trim().split("\n");
}

function shellQuote(word: string): string {
  return `'${word.replaceAll("'", "'\\''")}'`;
}

/** A `pnpm` on PATH, ahead of the real one, that runs `script` in its place; the PATH that finds it. */
function stubPnpm(cwd: string, script: string): string {
  const bin = path.join(cwd, "bin");
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(bin, "pnpm"), `#!/bin/sh\n${script}\n`, { mode: 0o755 });
  return `${bin}${path.delimiter}${process.env.PATH ?? ""}`;
}

async function answerDevPrompt(cwd: string, answer: string): Promise<{ out: string; pnpm: string[]; commits: string[] }> {
  const calls = path.join(cwd, "pnpm-calls");
  const PATH = stubPnpm(cwd, `if [ "$1" = install ] && [ -d .git ]; then echo "install, in a git repository" >> ${shellQuote(calls)}; else echo "$*" >> ${shellQuote(calls)}; fi`);
  const cli = `${shellQuote(process.execPath)} ${shellQuote(cliPath)} tty-app; echo "[exit $?]"`;
  const terminal = process.platform === "darwin" ? `script -q /dev/null sh -c ${shellQuote(cli)}` : `script -qec ${shellQuote(cli)} /dev/null`;
  const { CI: _ci, ...env } = process.env;
  const child = spawn("sh", ["-c", `cat | ${terminal}`], { cwd, env: { ...env, ...gitIdentity, PATH } });
  let out = "";
  child.stdout.setEncoding("utf8").on("data", (chunk: string) => {
    const before = out;
    out += chunk;
    if (!before.includes("(Y/n)") && out.includes("(Y/n)")) child.stdin.write(answer);
    if (!before.includes("[exit") && out.includes("[exit")) child.stdin.end();
  });
  await new Promise((resolve) => child.once("close", resolve));
  return { out, pnpm: fs.readFileSync(calls, "utf8").trim().split("\n"), commits: await commitsIn(path.join(cwd, "tty-app")) };
}

function readJson(filePath: string): unknown {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function expectDirectVibestackPin(target: string, expectedSpec: string): void {
  const workspace = fs.readFileSync(path.join(target, "pnpm-workspace.yaml"), "utf8");
  expect(workspace).not.toMatch(/^\s*vibestack:/m);
  for (const rel of ["package.json", "apps/app/package.json", "packages/cli/package.json", "packages/ui/package.json", "packages/design-system/package.json"]) {
    expect(readJson(path.join(target, rel))).toMatchObject({
      devDependencies: { vibestack: expectedSpec },
    });
  }
}

describe.concurrent("create-vibestack CLI", () => {
  test("scaffolds the starter template with placeholders replaced, restores .gitignore, and commits the workflow that runs pnpm check --frozen", () => withTempDir(async (cwd) => {
    const out = await runNode([cliPath, "My Cool App", "--no-install", "--vibestack-version", "^0.2.0"], cwd);
    const target = path.join(cwd, "My Cool App");
    const workspace = fs.readFileSync(path.join(target, "pnpm-workspace.yaml"), "utf8");
    const readme = fs.readFileSync(path.join(target, "README.md"), "utf8");

    expect(readJson(path.join(target, "package.json"))).toMatchObject({
      name: "my-cool-app",
      scripts: { cli: "node packages/cli/src/main.ts" },
      devDependencies: { "@my-cool-app/design-system": "workspace:*", "@effect/platform-node": "catalog:", vibestack: "catalog:" },
    });
    expect(workspace).toContain("vibestack: ^0.2.0");
    expect(workspace).toContain("effect: 4.1.6");
    expect(workspace.split("\noverrides:")[0]).toContain('"@effect/platform-node": 4.1.6');
    expect(workspace).toContain("vibelang: 0.0.16");
    expect(workspace.split("\noverrides:")[0]).toContain("  vite: 8.3.8");
    expect(workspace.split("\noverrides:")[1]).toContain("  vite: 8.3.8");
    expect(readJson(path.join(target, "apps/app/package.json"))).toMatchObject({
      name: "@my-cool-app/app",
      dependencies: { "@my-cool-app/design-system": "workspace:*", "@my-cool-app/ui": "workspace:*", effect: "catalog:", "vibelang-runtime": "catalog:" },
      devDependencies: { "@effect/vitest": "catalog:", "@antithesishq/bombadil": "catalog:", vibelang: "catalog:", "vibelang-vite": "catalog:" },
    });
    expect(readJson(path.join(target, "packages/ui/package.json"))).toMatchObject({
      name: "@my-cool-app/ui",
      devDependencies: { "@vibestack/design-system": "workspace:@my-cool-app/design-system@*", typescript: "catalog:", vibestack: "catalog:" },
    });
    expect(readJson(path.join(target, "packages/design-system/package.json"))).toMatchObject({
      name: "@my-cool-app/design-system",
      exports: { "./tokens.json": "./tokens.json" },
    });
    expect(fs.readFileSync(path.join(target, "packages/ui/src/lib/cn.ts"), "utf8")).toContain('from "@vibestack/design-system/tokens.json"');
    const tokens = "packages/design-system/tokens.json";
    expect(readJson(path.join(target, tokens))).toEqual(readJson(path.join(pkgDir, "template", tokens)));
    for (const file of ["lib/cn.ts", "components/Button.meta.tsx", "components/Dialog.meta.tsx", "components/LabeledField.meta.tsx"]) {
      const rel = path.join("packages/ui/src", file);
      expect(fs.readFileSync(path.join(target, rel), "utf8")).toEqual(fs.readFileSync(path.join(pkgDir, "template", rel), "utf8"));
    }
    expect(readme).toContain("# my-cool-app");
    expect(readme).not.toContain("my-vibestack-app");
    const { scripts } = readJson(path.join(target, "package.json")) as { scripts: Record<string, string> };
    const builtIns = [...readme.matchAll(/\bpnpm ([a-z][\w:-]*)/g)].flatMap(([, name]) => name ?? []).filter((name) => PNPM_OWN_COMMANDS.has(name) && !PNPM_COMMANDS_MEANT.has(name));
    expect(builtIns, "a README command that pnpm runs as its own command, never a script of that name").toEqual([]);
    expect(Object.keys(scripts).filter((name) => PNPM_OWN_COMMANDS.has(name) && !SCRIPTS_SHADOWED_ON_PURPOSE.has(name)), "a script `pnpm <name>` never runs, since pnpm runs its own command of that name").toEqual([]);
    expect(fs.existsSync(path.join(target, ".gitignore"))).toBe(true);
    expect(fs.existsSync(path.join(target, "_gitignore"))).toBe(false);
    expect(fs.existsSync(path.join(target, "apps/app/.gitignore"))).toBe(true);
    expect(fs.existsSync(path.join(target, "spec/index.md"))).toBe(true);
    expect(fs.existsSync(path.join(target, "packages/cli/src/main.ts"))).toBe(true);
    expect(await commitsIn(target)).toEqual(["Create my-cool-app with create-vibestack"]);
    const { stdout: workflow } = await execFileAsync("git", ["show", "HEAD:.github/workflows/check.yml"], { cwd: target, encoding: "utf8" });
    expect(workflow).toMatch(/^ +- run: pnpm check --frozen$/m);
    expect(workflow).toContain("pnpm exec spec tasks @my-cool-app/design-system#check");
    expect(workflow).toContain("path: ~/.cache/vibestack");
    expect(workflow).toContain("restore-keys: vibestack-formal-ts-");
    expect(workflow).not.toContain("~/.quint");
    const { tasks } = readJson(path.join(target, "turbo.json")) as { tasks: Record<string, { env: string[] }> };
    for (const key of ["NODE_ENV", "NODE_OPTIONS", "NODE_PATH", "NODE_PRESERVE_SYMLINKS", "NODE_PRESERVE_SYMLINKS_MAIN", "TZ", "CI"]) {
      expect(tasks["test:deploy"]?.env).toContain(key);
    }
    for (const cache of ["static-cache", "spec-cache"]) {
      expect(workflow).toContain(`key: \${{ steps.${cache}.outputs.cache-primary-key }}`);
      expect(workflow).toContain(`steps.${cache}.outputs.cache-hit != 'true' &&\n          (github.event_name == 'pull_request' ||`);
    }
    expect(workflow).toMatch(/success\(\) && github\.event_name == 'push' &&\s+github\.ref == format\([^\n]+default_branch\)\s+run: pnpm exec vibestack ci cache push/);
    expect(workflow).toContain("apps/*/.spec-cache");
    expect(workflow).toContain(".cache/tsbuildinfo");
    const { stdout: names } = await execFileAsync("git", ["grep", "-l", "@repo/"], { cwd: target, encoding: "utf8" }).catch((error: unknown) => {
      if (error instanceof Error && "code" in error && error.code === 1) return { stdout: "" };
      throw error;
    });
    expect(names).toBe("");
    const [cliStatus, cliHelp] = await Promise.all([
      runNode([path.join(target, "packages/cli/src/main.ts"), "status", "--json"], target),
      runNode([path.join(target, "packages/cli/src/main.ts"), "--help"], target),
    ]);
    expect(JSON.parse(cliStatus)).toMatchObject({
      ok: true,
      command: "status",
      data: {
        project: "my-cool-app",
        packages: [
          expect.objectContaining({ name: "@my-cool-app/app" }),
          expect.objectContaining({ name: "@my-cool-app/cli" }),
          expect.objectContaining({ name: "@my-cool-app/design-system" }),
          expect.objectContaining({ name: "@my-cool-app/ui" }),
        ],
      },
    });
    expect(cliHelp).toContain("Usage: pnpm cli <command> [options]");
    expect(out).toContain("\n  cd \"My Cool App\"\n  pnpm install\n  pnpm exec vibestack init --yes\n  pnpm install\n  pnpm --filter @my-cool-app/design-system build\n  pnpm exec vibestack doctor --install\n  git add --all && git commit -m \"Install\"\n  pnpm check\n  pnpm dev\n");
    expect(out).toContain("pnpm dev serves Studio on http://localhost:4321 and the app on http://localhost:5173");
    expect(out).toContain("pnpm cli device puts the app on your phone, from the QR code it prints, or with --ios or --android in a simulator or emulator, with hot reload.");
    expect(out).toContain("https://vibestack.fun/docs");
    expect(out).toContain("Three-minute video: https://vibestack.fun/#explainer");
  }));

  test.skipIf(process.platform === "win32")("compiles a scaffold's root, outside any repository, against no package but those it declares", () => withTempDir(async (cwd) => {
    await runNode([cliPath, "declared-app", "--no-install"], cwd);
    const target = path.join(cwd, "declared-app");
    for (const owner of ["", "apps/app", "packages/design-system", "packages/ui"]) {
      const { dependencies, devDependencies } = readJson(path.join(target, owner, "package.json")) as {
        dependencies?: Record<string, string>; devDependencies: Record<string, string>;
      };
      const modules = path.join(target, owner, "node_modules");
      const source = path.join(repoRoot, owner ? "template" : "", owner, "node_modules");
      for (const [name, spec] of Object.entries({ ...dependencies, ...devDependencies })) {
        const installed = spec === "workspace:*" ? path.join(target, "packages", path.basename(name)) : path.join(source, name);
        if (!owner && !fs.existsSync(installed)) continue;
        fs.mkdirSync(path.dirname(path.join(modules, name)), { recursive: true });
        fs.symlinkSync(installed, path.join(modules, name), "dir");
        if (name !== "vibestack" && name !== "vite") continue;
        const { bin } = readJson(path.join(installed, "package.json")) as { bin: Record<string, string> };
        fs.mkdirSync(path.join(modules, ".bin"), { recursive: true });
        for (const [command, file] of Object.entries(bin)) {
          fs.symlinkSync(path.join("..", name, file), path.join(modules, ".bin", command));
        }
      }
    }
    await runNode([path.join(repoRoot, "packages/vibestack/src/spec.ts"), "gen"], target);
    const typecheck = execFileAsync(path.join(repoRoot, "node_modules/.bin/vibelang"), ["--noEmit", "-p", "tsconfig.json"], { cwd: target, encoding: "utf8" });
    expect(await typecheck.then(() => ({ ok: true, out: "" }), (error: { stdout: string; stderr: string }) => ({ ok: false, out: `${error.stdout}${error.stderr}` }))).toEqual({ ok: true, out: "" });
    expect(fs.existsSync(path.join(target, "packages/design-system/generated/theme.css"))).toBe(false);
    expect(fs.existsSync(path.join(target, "apps/app/dist/index.html"))).toBe(false);
    await runNode(["--input-type=module", "-e", 'import prepareAssets from "./apps/app/deploy/setup.ts"; prepareAssets()'], target);
    expect(fs.existsSync(path.join(target, "packages/design-system/generated/theme.css"))).toBe(true);
    expect(fs.existsSync(path.join(target, "apps/app/dist/index.html"))).toBe(true);
  }), 180_000);

  test.each(["assistant", "dashboard", "everything-dev"])("a standalone %s copy pins each owner and runs linked QA without local cache state", (name) => withTempDir(async (cwd) => {
    await runNode([cliPath, "consumer", "--example", name, "--no-install"], cwd);
    const root = path.join(cwd, "consumer");
    const expected = `https://github.com/SlopDotCash/vibestack/releases/download/v${pkgVersion}/vibestack-${pkgVersion}.tgz`;
    for (const dir of name === "everything-dev" ? [".", "apps/app/api"] : ["."]) {
      expect(readJson(path.join(root, dir, "package.json"))).toMatchObject({ devDependencies: { vibestack: expected } });
    }
    expect(fs.readFileSync(path.join(root, ".github/workflows/check.yml"), "utf8")).toContain("- run: pnpm exec vibestack qa run --summary");
    expect(fs.globSync("**/{.cache,.spec-cache,.turbo,gen,node_modules,dist,.vibe}", { cwd: root })).toEqual([]);
    expect(fs.existsSync(path.join(root, "prototype/index.html"))).toBe(true);
  }));

  test("a copied fullstack web build reuses complete outputs and repairs stale or missing assets regardless of mtime", () => withTempDir(async (cwd) => {
    await runNode([cliPath, "todos", "--example", "fullstack", "--no-install"], cwd);
    const root = path.join(cwd, "todos");
    fs.symlinkSync(path.join(repoRoot, "node_modules"), path.join(root, "node_modules"), "junction");
    fs.writeFileSync(path.join(root, "vite.config.ts"), 'export default { root: "src/web", build: { emptyOutDir: true } };\n');
    fs.writeFileSync(path.join(root, "src/web/index.html"), "<!doctype html><title>Local build</title>\n");
    const source = path.join(root, "src/web/public/_headers");
    const output = path.join(root, "dist/web/_headers");
    const time = new Date("2000-01-01");
    const { scripts } = readJson(path.join(root, "package.json")) as { scripts: Record<string, string> };
    const [node, ...args] = scripts["build:web"]!.split(" ");
    expect(node).toBe("node");
    const build = () => runNode(args, root);
    fs.writeFileSync(source, "one");
    fs.utimesSync(source, time, time);
    await build();
    expect(fs.readFileSync(output, "utf8")).toBe("one");
    fs.utimesSync(output, time, time);
    await build();
    expect(fs.statSync(output).mtimeMs).toBe(time.valueOf());
    fs.writeFileSync(source, "two");
    fs.utimesSync(source, time, time);
    await build();
    expect(fs.readFileSync(output, "utf8")).toBe("two");
    fs.unlinkSync(output);
    await build();
    expect(fs.readFileSync(output, "utf8")).toBe("two");
  }), 120_000);

  test("defaults vibestack dependency to the matching GitHub Release tarball URL", () => withTempDir(async (cwd) => {
    await runNode([cliPath, "release-app", "--no-install"], cwd);
    expectDirectVibestackPin(
      path.join(cwd, "release-app"),
      `https://github.com/SlopDotCash/vibestack/releases/download/v${pkgVersion}/vibestack-${pkgVersion}.tgz`,
    );
  }));

  test("pins the exact requested GitHub release across every starter workspace", () => withTempDir(async (cwd) => {
    await runNode([cliPath, "pinned-app", "--no-install", "--vibestack-version", "0.2.0"], cwd);
    expectDirectVibestackPin(
      path.join(cwd, "pinned-app"),
      "https://github.com/SlopDotCash/vibestack/releases/download/v0.2.0/vibestack-0.2.0.tgz",
    );
  }));

  test("rewrites catalog vibestack refs directly into manifests for file: version specs", () => withTempDir(async (cwd) => {
    await runNode([cliPath, "local-tarball-app", "--no-install", "--vibestack-version", "./vibestack-0.2.0.tgz"], cwd);
    expectDirectVibestackPin(
      path.join(cwd, "local-tarball-app"),
      `file:${path.join(cwd, "vibestack-0.2.0.tgz")}`,
    );
  }));

  test("writes vibestack.json and scaffolds clean TypeScript without .vibe files when --mode typescript is specified", () => withTempDir(async (cwd) => {
    const out = await runNode([cliPath, "plain-ts-app", "--mode", "typescript", "--no-install"], cwd);
    expect(out).not.toContain("/design-system build");
    const target = path.join(cwd, "plain-ts-app");
    expect(readJson(path.join(target, "vibestack.json"))).toMatchObject({
      mode: "typescript",
      defaults: { lang: "ts", runtime: "effect" },
      spec: { owners: { counter: { dir: "apps/app", lang: "ts", runtime: "effect" } } },
    });
    const vibeFiles = fs.globSync("**/*.vibe*", { cwd: target });
    expect(vibeFiles).toEqual([]);
  }));

  test.skipIf(process.platform === "win32")("scaffolds an example from source, pins vibestack version, and says the enclosing repository's CI must run the check, and makes its first commit outside a repository, copied from the offline package, with the template's workflow and .nvmrc, a lockfile installed after what init adds to package.json, and without node_modules, which an install after --no-install leaves untracked too", () => withTempDir(async (cwd) => {
    await execFileAsync("git", ["init", "--quiet"], { cwd });
    const out = await runNode([path.join(pkgDir, "src/cli.ts"), "order-demo", "--example", "order", "--no-install", "--vibestack-version", "./local-vibestack.tgz"], cwd);
    const target = path.join(cwd, "order-demo");
    expect(out).toContain(`\n  pnpm dlx --package=https://github.com/SlopDotCash/vibestack/releases/download/v${pkgVersion}/vibestack-studio-${pkgVersion}.tgz vibestack-studio\n`);
    expect(out).not.toMatch(/releases\/latest|pnpm cli device|git commit/);
    expect(out).toContain(`\nThis project is inside the git repository at ${cwd}, and GitHub runs only the workflows in that repository's root .github/workflows, so the project's own .github/workflows/check.yml does not run: have that repository's CI run pnpm exec vibestack doctor --install and pnpm check --frozen in order-demo.\n`);
    expect(readJson(path.join(target, "package.json"))).toMatchObject({
      name: "order-demo",
      devDependencies: { vibestack: `file:${path.join(cwd, "local-vibestack.tgz")}` },
    });
    expect(fs.existsSync(path.join(target, "pnpm-lock.yaml"))).toBe(false);
    expect(fs.existsSync(path.join(target, "spec/index.md"))).toBe(true);
    expect(fs.existsSync(path.join(target, ".git"))).toBe(false);

    await withTempDir(async (outside) => {
      const vibestack = path.join(repoRoot, "packages/vibestack/src/spec.ts");
      const PATH = stubPnpm(outside, [
        `if [ "$1" = install ]; then mkdir -p node_modules/.pnpm/effect && echo "export {};" > node_modules/.pnpm/effect/index.js && cp package.json ${shellQuote(path.join(outside, "installed-package.json"))}; fi`,
        `if [ "$1 $2 $3" = "exec vibestack init" ]; then shift 2; exec ${shellQuote(process.execPath)} ${shellQuote(vibestack)} "$@"; fi`,
      ].join("\n"));
      await runNode([cliPath, "installed-order", "--example", "order", "--no-dev"], outside, { PATH });
      const installed = path.join(outside, "installed-order");
      const { stdout: committed } = await execFileAsync("git", ["ls-tree", "-r", "--name-only", "HEAD"], { cwd: installed, encoding: "utf8" });
      expect(fs.existsSync(path.join(installed, "node_modules/.pnpm/effect/index.js"))).toBe(true);
      expect(committed.split("\n").filter((file) => file.split("/").includes("node_modules"))).toEqual([]);
      expect([committed.split("\n").includes("spec/index.md"), await commitsIn(installed)]).toEqual([true, ["Create installed-order with create-vibestack"]]);
      const { stdout: committedManifest } = await execFileAsync("git", ["show", "HEAD:package.json"], { cwd: installed, encoding: "utf8" });
      expect(fs.readFileSync(path.join(outside, "installed-package.json"), "utf8"), "the last install read the package.json init left, which the committed lockfile follows").toEqual(committedManifest);
      const fromTemplate = [".github/workflows/check.yml", ".nvmrc"];
      const committedFromTemplate = (dir: string) => Promise.all(fromTemplate.map(async (file) => (await execFileAsync("git", ["show", `HEAD:${file}`], { cwd: dir, encoding: "utf8" })).stdout));
      const templateFiles = fromTemplate.map((file) => fs.readFileSync(path.join(repoRoot, "template", file), "utf8"));
      expect(await committedFromTemplate(installed)).toEqual(templateFiles);
      expect(templateFiles[0]).toContain("pnpm run --if-present lint");
      expect(templateFiles[0]).toContain("- run: pnpm exec vibestack qa run --summary");
      expect(templateFiles[0]).toContain("apps/*/*/.spec-cache/*.json.zst");
      expect(templateFiles[0]).toContain("if: hashFiles('packages/design-system/package.json') != ''");
      expect(templateFiles[0]).toMatch(/if \[\[ -f turbo\.json .*?\n +pnpm exec spec tasks typecheck test test:browser test:deploy\n +else\n +pnpm run typecheck\n +pnpm test\n/);

      await runNode([cliPath, "uninstalled-order", "--example", "order", "--no-install"], outside, { PATH });
      const uninstalled = path.join(outside, "uninstalled-order");
      await execFileAsync(path.join(outside, "bin", "pnpm"), ["install"], { cwd: uninstalled });
      const { stdout: pending } = await execFileAsync("git", ["status", "--porcelain", "--untracked-files=all"], { cwd: uninstalled, encoding: "utf8" });
      expect([fs.existsSync(path.join(uninstalled, "node_modules/.pnpm/effect/index.js")), pending, await commitsIn(uninstalled)]).toEqual([true, "", ["Create uninstalled-order with create-vibestack"]]);

      const published = publishedCli(outside);
      await runNode(["--import", offline, published, "offline-order", "--example", "order", "--no-install"], outside);
      const bundled = path.join(outside, "offline-order");
      expect([fs.existsSync(path.join(bundled, "spec/index.md")), await committedFromTemplate(bundled)]).toEqual([true, templateFiles]);
    });
  }), 120_000);

  test("refuses non-empty target directory and unknown options", () => withTempDir(async (cwd) => {
    const existing = path.join(cwd, "taken");
    fs.mkdirSync(existing);
    fs.writeFileSync(path.join(existing, "file.txt"), "occupied\n");

    await Promise.all([
      expect(runNode([cliPath, "taken", "--no-install"], cwd)).rejects.toThrow(),
      expect(runNode([cliPath, "app", "--example", "nonexistent", "--no-install"], cwd)).rejects.toThrow(),
      expect(runNode([cliPath, "app", "--dev", "--no-install"], cwd)).rejects.toThrow("--dev starts the project"),
    ]);
    expect(fs.readdirSync(existing)).toEqual(["file.txt"]);
    expect(fs.readFileSync(path.join(existing, "file.txt"), "utf8")).toBe("occupied\n");
  }));

  test.skipIf(process.platform === "win32")("leaves a directory kit's custom design package build to the kit", () => withTempDir(async (cwd) => {
    const targets = path.join(cwd, "targets");
    const kit = path.join(targets, "named-kit");
    const design = path.join(kit, "packages", "design-system");
    fs.mkdirSync(design, { recursive: true });
    fs.writeFileSync(path.join(kit, "package.json"), JSON.stringify({ name: "named-kit", private: true }));
    fs.writeFileSync(path.join(kit, "pnpm-workspace.yaml"), "packages:\n  - packages/*\n");
    fs.writeFileSync(path.join(design, "package.json"), JSON.stringify({ name: "@kit/tokens", private: true }));
    fs.writeFileSync(path.join(design, "tokens.json"), "{}");
    const PATH = stubPnpm(cwd, 'if [ "$1" = --filter ]; then exit 1; fi');

    await runNode([cliPath, "kit-project", "--target", "named-kit", "--no-dev"], cwd, { PATH, CREATE_VIBESTACK_TARGETS_DIR: targets });
    expect(readJson(path.join(cwd, "kit-project", "packages", "design-system", "package.json"))).toMatchObject({ name: "@kit/tokens" });
    const out = await runNode([cliPath, "manual-kit", "--target", "named-kit", "--no-install"], cwd, { CREATE_VIBESTACK_TARGETS_DIR: targets });
    expect(out).not.toContain("pnpm --filter");
  }));

  const configuredName = { GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "user.name", GIT_CONFIG_VALUE_0: "Example $& Team" };
  const listing = "https://slop.cash/go/vibestack/projects/new";
  const files = ["LICENSE", "CONTRIBUTING.md", "SECURITY.md"];
  test.each([
    ...BUILTIN_TARGETS.map(name => ["--target", name]),
    ...EXAMPLES.map(name => ["--example", name]),
  ])("--open-source is opt-in for %s %s", (flag, name) => withTempDir(async (cwd) => {
    const plain = path.join(cwd, "plain");
    const shared = path.join(cwd, "shared");
    const args = [flag, name, "--no-install"];
    await runNode([cliPath, plain, ...args], cwd);
    await runNode([cliPath, shared, ...args, "--open-source"], cwd, configuredName);
    for (const file of files) expect(fs.existsSync(path.join(plain, file))).toBe(false);
    const read = (file: string) => fs.readFileSync(path.join(shared, file), "utf8");
    const license = read("LICENSE");
    expect(license).toContain("MIT License");
    expect(license).toContain(`Copyright (c) ${new Date().getFullYear()} Example $& Team`);
    expect(license).toContain("Permission is hereby granted");
    const guide = read("CONTRIBUTING.md");
    const { scripts } = readJson(path.join(shared, "package.json")) as { scripts: Record<string, string> };
    const run = /Run `pnpm ([^`]+)`/.exec(guide)?.[1];
    expect(run).toBeDefined();
    expect(scripts[run ?? ""]).toBeTruthy();
    expect(guide).toContain("`pnpm check`");
    expect(scripts.check).toBeTruthy();
    if (flag === "--target" && name === "evm") {
      expect(guide).toContain("Use Node 26 or later, pnpm, and Foundry (`forge` and `anvil`).");
      expect([...guide.matchAll(/`((?:pnpm|forge) [^`]+)`/g)].map(([, command]) => command)).toEqual([
        "pnpm install",
        expect.stringMatching(/^forge install --root "\$PWD\/contracts" --no-git foundry-rs\/forge-std@rev=[0-9a-f]{40}$/),
        "pnpm exec vibestack doctor --install",
        "pnpm run contracts:prepare",
        "pnpm dev",
        "pnpm check",
      ]);
      expect(scripts["contracts:prepare"]).toBeTruthy();
    } else {
      expect(guide).not.toContain("contracts:prepare");
    }
    expect(read("SECURITY.md")).toContain("Report a vulnerability");
    expect(read("SECURITY.md")).toContain("Private vulnerability reporting");
    const readme = read("README.md");
    expect(readme).toContain("## Get help with this project");
    expect(readme).toContain(listing);
    expect(readme).toContain("free and optional");
    const original = path.join(plain, "README.md");
    if (fs.existsSync(original)) expect(fs.readFileSync(original, "utf8")).not.toContain(listing);
    expect(await commitsIn(shared)).toHaveLength(1);
    expect((await execFileAsync("git", ["status", "--porcelain"], { cwd: shared })).stdout).toBe("");
    expect((await execFileAsync("git", ["remote"], { cwd: shared })).stdout).toBe("");
  }));

  test("--open-source requires a Git name before creating the project", () => withTempDir(async (cwd) => {
    expect(await runNode([cliPath, "--help"], cwd)).toContain("--open-source");
    await expect(runNode([cliPath, "no-name", "--open-source", "--no-install"], cwd, { GIT_CONFIG_COUNT: "0" }))
      .rejects.toThrow("git config");
    expect(fs.readdirSync(cwd)).toEqual([]);
  }));

  async function scaffoldOpenSourceKit(cwd: string, kitFiles: Record<string, string>) {
    const kit = path.join(cwd, "kits", "custom");
    fs.mkdirSync(kit, { recursive: true });
    fs.writeFileSync(path.join(kit, "vibestack.json"), "{}");
    for (const [file, content] of Object.entries(kitFiles)) fs.writeFileSync(path.join(kit, file), content);
    await runNode([cliPath, "copy", "--target", "custom", "--open-source", "--no-install"], cwd,
      { ...configuredName, [TARGETS_DIR_ENV]: path.dirname(kit) });
    return (file: string) => fs.readFileSync(path.join(cwd, "copy", file), "utf8");
  }

  test("--open-source preserves existing target policies and README content", () => withTempDir(async (cwd) => {
    const policies = Object.fromEntries(files.map(file => [file, "Already supplied"]));
    const read = await scaffoldOpenSourceKit(cwd, { ...policies, "README.md": "# Custom" });
    for (const file of files) expect(read(file)).toBe("Already supplied");
    expect(read("README.md")).toMatch(/^# Custom\n\n## Get help with this project/);
    expect(read("README.md")).toContain(listing);
  }));

  test.each([
    {
      name: "dev and test without a Vibestack dependency",
      scripts: { dev: "node app.js", test: "node verify.js" },
      launch: "pnpm dev", check: "pnpm test", needsCli: false,
    },
    {
      name: "serve and test",
      scripts: { serve: "node server.js", test: "node --test" },
      launch: "pnpm serve", check: "pnpm test", needsCli: false,
    },
    {
      name: "serve and verify",
      scripts: { serve: "node server.js", check: " ", verify: "node verify.js" },
      launch: "pnpm serve", check: "pnpm verify", needsCli: false,
    },
    {
      name: "check alongside test and verify",
      scripts: { dev: "node server.js", check: "node check.js", test: "node --test", verify: "node verify.js" },
      launch: "pnpm dev", check: "pnpm check", needsCli: false,
    },
    {
      name: "serve without a check script",
      scripts: { serve: "node server.js" },
      launch: "pnpm serve", check: "vibestack check", needsCli: true,
    },
    {
      name: "verify without a launch script",
      scripts: { verify: "node verify.js" },
      launch: "vibestack studio --open", check: "pnpm verify", needsCli: true,
    },
  ])("--open-source generates CONTRIBUTING commands for $name", ({ scripts, launch, check, needsCli }) => withTempDir(async (cwd) => {
    const read = await scaffoldOpenSourceKit(cwd, { "package.json": JSON.stringify({ name: "custom", scripts }) });
    const guide = read("CONTRIBUTING.md");
    expect(guide).toContain("Install dependencies with `pnpm install`.");
    expect(guide).toContain(`Run \`${launch}\` from the project root.`);
    expect(guide).toContain(`Before opening a pull request, run \`${check}\``);
    expect(guide.includes("Install the Vibestack CLI.")).toBe(needsCli);
  }));

  const listingNote = `[Listing this project on Slop Cash](${listing}) is free and optional.`;
  test("--open-source inserts the listing into an existing help section and preserves CRLF", () => withTempDir(async (cwd) => {
    const before = "# Custom\r\n\r\n## Get help with this project\r\n";
    const after = "\r\nAsk in the forum.\r\n\r\n## License\r\nSee LICENSE.";
    const read = await scaffoldOpenSourceKit(cwd, { "README.md": before + after });
    expect(read("README.md")).toBe(before + "\r\n" + listingNote + "\r\n" + after);
  }));

  test.each(["````", "~~~~"])("--open-source ignores the listing and help heading inside a %s fence", (fence) => withTempDir(async (cwd) => {
    const original = ["# Custom", "", fence + "md", fence.slice(1), "## Get help with this project", listingNote, fence, ""].join("\n");
    const read = await scaffoldOpenSourceKit(cwd, { "README.md": original });
    expect(read("README.md")).toBe(original + "\n## Get help with this project\n\n" + listingNote + "\n");
  }));

  test("--open-source keeps an existing listing link and help section", () => withTempDir(async (cwd) => {
    const original = `# Custom\n\n## Get help with this project\n\n[Our listing](${listing})\n`;
    const read = await scaffoldOpenSourceKit(cwd, { "README.md": original });
    expect(read("README.md")).toBe(original);
  }));

  test.skipIf(process.platform === "win32")("asks a person at a terminal whether to start Studio and the app, and starts pnpm dev only on yes", async () => {
    const setup = ["install, in a git repository", "exec vibestack init --yes", "--filter @tty-app/design-system build", "exec vibestack doctor --install"];
    const normalize = (calls: readonly string[]) => [...calls.slice(0, 2), ...calls.slice(2, 4).toSorted(), ...calls.slice(4)];
    const [yes, no, endOfInput] = await Promise.all(["\r", "n\r", "\x04"].map((answer) => withTempDir((cwd) => answerDevPrompt(cwd, answer))));
    expect(yes.out).toMatch(/Docs: https:\/\/vibestack\.fun\/docs[\s\S]*Start Studio and the app now\? \(Y\/n\)[\s\S]*Running pnpm dev in [\s\S]*\[exit 0\]/);
    expect({ yes: normalize(yes.pnpm), no: normalize(no.pnpm), endOfInput: normalize(endOfInput.pnpm) }).toEqual({ yes: [...setup, "dev"], no: setup, endOfInput: setup });
    expect([no.out, endOfInput.out]).toEqual([expect.stringContaining("[exit 0]"), expect.stringContaining("[exit 0]")]);
    expect([yes.commits, no.commits]).toEqual([["Create tty-app with create-vibestack"], ["Create tty-app with create-vibestack"]]);
    expect(no.out + endOfInput.out).not.toContain("Running pnpm dev");
  });

  test("help documents that default scaffolding runs install, init, and doctor", async () => {
    const out = await runNode([cliPath, "--help"]);
    expect(out).toContain("Skip pnpm install, init, and doctor --install");
    expect(out).toContain("Run pnpm dev after setup (fails if the project has no dev script)");
  });

  test("refuses a Node older than 26 before writing anything, and says how to get Node 26", () => withTempDir(async (cwd) => {
    const olderNode = `data:text/javascript,Object.defineProperty(process,"versions",{value:{...process.versions,node:"24.15.0"}})`;
    await expect(runNode(["--import", olderNode, cliPath, "old-node-app", "--no-install"], cwd)).rejects.toThrow("this is Node 24.15.0; nothing was written. Install Node 26 (for example `nvm install 26`)");
    expect(fs.readdirSync(cwd)).toEqual([]);
    const withoutDirname = `data:text/javascript,${encodeURIComponent(`import { registerHooks } from "node:module";
Object.defineProperty(process, "versions", { value: { ...process.versions, node: "20.10.0" } });
registerHooks({ load(url, context, next) {
  const loaded = next(url, context);
  if (!url.endsWith("/dist/cli.js")) return loaded;
  const source = String(loaded.source);
  const body = source.indexOf("\\n") + 1;
  return { ...loaded, source: \`\${source.slice(0, body)}delete import.meta.dirname; delete import.meta.filename;\${source.slice(body)}\` };
} });`)}`;
    await expect(runNode(["--import", withoutDirname, cliPath, "dirnameless-app", "--no-install"], cwd)).rejects.toThrow("this is Node 20.10.0; nothing was written. Install Node 26");
    expect(fs.readdirSync(cwd)).toEqual([]);
  }));

  test("escapes shell metacharacters in next-steps output and cleans up targetDir on missing or corrupt bundled examples", () => withTempDir(async (cwd) => {
    const weirdName = 'app $HOME `id`';
    const out = await runNode([cliPath, weirdName, "--no-install"], cwd);
    expect(out).toContain('  cd "app \\$HOME \\`id\\`"\n');

    const published = publishedCli(cwd);
    const bundled = path.join(path.dirname(published), "examples/order");
    const attempt = () => runNode(["--import", offline, published, "failed-example", "--example", "order", "--no-install"], cwd);
    fs.appendFileSync(path.join(bundled, "README.md"), "corrupt");
    await expect(attempt()).rejects.toThrow("Missing or corrupt bundled example: order");
    expect(fs.existsSync(path.join(cwd, "failed-example"))).toBe(false);
    fs.rmSync(bundled, { recursive: true });
    await expect(attempt()).rejects.toThrow("Missing example directory");
    expect(fs.existsSync(path.join(cwd, "failed-example"))).toBe(false);
    fs.symlinkSync(path.join(pkgDir, "dist/examples/order"), bundled, "junction");
    await expect(attempt()).rejects.toThrow("Missing example directory");
    expect(fs.existsSync(path.join(cwd, "failed-example"))).toBe(false);
  }));

  test.skipIf(process.platform === "win32").each(["pnpm", "npx"])("a standalone Foundry directory uses pinned %s commands without a Node manifest", (tool) => withTempDir(async (cwd) => {
    const targets = path.join(cwd, "targets");
    const kit = path.join(targets, "foundry-kit");
    const calls = path.join(cwd, "tool-calls.log");
    const bin = path.join(cwd, "bin");
    fs.mkdirSync(kit, { recursive: true });
    fs.writeFileSync(path.join(kit, "vibestack.json"), JSON.stringify({ defaults: { lang: "solidity" } }));
    fs.writeFileSync(path.join(kit, "foundry.toml"), '[profile.default]\nsrc = "src"\n');
    fs.mkdirSync(bin);
    for (const name of [tool, "forge"]) {
      fs.writeFileSync(path.join(bin, name), `#!/bin/sh\necho "${name} $* in \${PWD##*/}" >> ${shellQuote(calls)}\n`, { mode: 0o755 });
    }
    const env = { CREATE_VIBESTACK_TARGETS_DIR: targets, PATH: [bin, "/usr/bin", "/bin"].join(path.delimiter) };
    const release = tool === "pnpm" ? "0.3.4" : "0.4.4-rc.1";
    const pin = `https://github.com/SlopDotCash/vibestack/releases/download/v${release}/vibestack-${release}.tgz`;
    const prefix = tool === "pnpm" ? "pnpm dlx --package=" : "npx --yes --package ";
    const runner = prefix + pin + " vibestack";
    const out = await runNode([cliPath, "vault", "--target", "foundry-kit", "--vibestack-version", tool === "pnpm" ? release : "v" + release, "--no-dev"], cwd, env);
    expect(fs.existsSync(path.join(cwd, "vault/package.json"))).toBe(false);
    expect(fs.readFileSync(calls, "utf8").trim().split("\n")).toEqual([
      `${runner} init --yes in vault`, `${runner} doctor --install in vault`, "forge install --no-git in vault",
    ]);
    expect(out).toContain(runner + " check");
    expect(out).toContain(runner + " studio --open");
    expect(out).not.toContain("emulate twins");
    expect(out).toMatch(/next: .*vibestack check.*first failure/);
    const local = path.join(cwd, "tools with spaces.tgz");
    const hints = await runNode([cliPath, "local", "--target", "foundry-kit", "--vibestack-version", local, "--no-install"], cwd, env);
    for (const action of ["init --yes", "doctor --install", "check", "studio --open"]) {
      expect(hints).toContain(`${prefix}"file:${local}" vibestack ${action}`);
    }
    expect(fs.readFileSync(calls, "utf8").trim().split("\n")).toHaveLength(3);
    if (tool === "pnpm") {
      await runNode([cliPath, "evm-app", "--target", "evm", "--no-dev"], cwd, env);
      expect(fs.readFileSync(calls, "utf8").trim().split("\n").slice(3)).toEqual([
        "pnpm install --no-frozen-lockfile in evm-app",
        "pnpm exec vibestack init --yes in evm-app",
        "pnpm exec vibestack doctor --install in evm-app",
        `forge install --root ${fs.realpathSync(path.join(cwd, "evm-app/contracts"))} --no-git foundry-rs/forge-std@rev=429be6ed31a005436cf769b5919680a53d3cefac in contracts`,
        "pnpm run contracts:prepare in evm-app",
      ]);
    }
  }));
});

describe("--target everything-dev runs everything.dev's bos init", () => {
  const failing = (args: string[], cwd: string, env: NodeJS.ProcessEnv) =>
    execFileAsync(process.execPath, [cliPath, ...args], { cwd, encoding: "utf8", env: { ...process.env, ...gitIdentity, ...env } }).then(
      () => { throw new Error("create-vibestack succeeded"); },
      (error: { code?: number; stdout: string; stderr: string }) => error,
    );

  test("a bos init that cannot reach the network says so, and leaves no project behind", () => withTempDir(async (cwd) => {
    const failed = await failing(["offline", "--target", "everything-dev", "--no-install", "--no-dev"], cwd, { BOS_STUB_MODE: "fail" });
    expect(failed.code).toBe(1);
    expect(failed.stdout).toContain("Scaffolding the everything.dev shell: bos init (");
    expect(failed.stderr).toContain("exited with status 1.");
    expect(failed.stderr).toContain("getaddrinfo ENOTFOUND api.github.com");
    expect(failed.stderr).toContain("bos init needs the network: registry.npmjs.org, FastKV and api.github.com.");
    expect(failed.stderr).toContain(`Nothing was written to ${path.join(cwd, "offline")}.`);
    expect(fs.existsSync(path.join(cwd, "offline"))).toBe(false);

    fs.mkdirSync(path.join(cwd, "kept"));
    await failing(["kept", "--target", "everything-dev", "--no-install", "--no-dev"], cwd, { BOS_STUB_MODE: "empty" }).then((error) => {
      expect(error.stderr).toContain("bos init exited 0 but wrote no bos.app.ts");
    });
    expect(fs.readdirSync(path.join(cwd, "kept"))).toEqual([]);
  }));

  test("a bos init that hangs is stopped", () => withTempDir(async (cwd) => {
    const failed = await failing(["stuck", "--target", "everything-dev", "--no-install", "--no-dev"], cwd, { BOS_STUB_MODE: "hang", CREATE_VIBESTACK_BOS_TIMEOUT_MS: "500" });
    expect(failed.stderr).toContain("did not finish in 500 ms.");
    expect(fs.existsSync(path.join(cwd, "stuck"))).toBe(false);
  }));

  // orphan: bos hangs, and so does what it started; leave: bos exits, and what it started keeps its output open.
  test.skipIf(process.platform === "win32").each(["orphan", "leave"])("stopping a hung bos init stops what it started (%s)", (mode) => withTempDir(async (cwd) => {
    const pids = path.join(cwd, "pids.log");
    const failed = await failing(["stuck", "--target", "everything-dev", "--no-install", "--no-dev"], cwd, {
      BOS_STUB_MODE: mode,
      BOS_STUB_PIDS: pids,
      CREATE_VIBESTACK_BOS_TIMEOUT_MS: "5000",
    });
    expect(failed.stderr).toContain("did not finish in 5 s.");
    const record = fs.readFileSync(pids, "utf8");
    expect(record).toMatch(/^[1-9]\d*\n$/);
    const started = record.trim().split("\n").map(Number);
    expect(started).toHaveLength(1);
    const alive = (pid: number) => {
      try {
        process.kill(pid, 0);
        return true;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ESRCH") return false;
        throw error;
      }
    };
    for (let tries = 0; tries < 20 && started.some(alive); tries++) await new Promise((resolve) => setTimeout(resolve, 100));
    expect(started.filter(alive)).toEqual([]);
  }));

  test.skipIf(process.platform === "win32")("without pnpm, and no bos named, it says how to get one", () => withTempDir(async (cwd) => {
    // A PATH with nothing on it: no pnpm, whatever this machine has installed where.
    const empty = fs.mkdtempSync(path.join(cwd, "bin-"));
    const failed = await failing(["no-runner", "--target", "everything-dev", "--no-install", "--no-dev"], cwd, {
      CREATE_VIBESTACK_BOS: "",
      CREATE_VIBESTACK_BOS_TIMEOUT_MS: "20000",
      PATH: empty,
    });
    expect(failed.stderr).toContain("run through pnpm dlx, and pnpm is not on PATH. Install pnpm (corepack enable pnpm) or set CREATE_VIBESTACK_BOS to a bos executable.");
    expect(fs.existsSync(path.join(cwd, "no-runner"))).toBe(false);
  }));

  test.skipIf(process.platform === "win32")("fresh setup refuses to format a redirected BOS file", () => withTempDir(async (cwd) => {
    const outside = path.join(cwd, "keep.ts");
    fs.writeFileSync(outside, "export  const keep =  1;");
    const PATH = stubPnpm(cwd, `if [ "$1" = install ]; then ln -sf ${shellQuote(outside)} ui/src/components/index.ts; fi`);
    const error = await failing(["unsafe", "--target", "everything-dev", "--no-dev"], cwd, { PATH });
    expect(error.stderr).toContain("Refusing to format a redirected ui/src/components/index.ts");
    expect(fs.readFileSync(outside, "utf8")).toBe("export  const keep =  1;");
  }));

  test.skipIf(process.platform === "win32")("installing generates the UI's API types, and a failure to only warns", () => withTempDir(async (cwd) => {
    const calls = path.join(cwd, "pnpm-calls.log");
    const PATH = stubPnpm(cwd, [`echo "$*" >> ${shellQuote(calls)}`, 'if [ "$1 $2" = "run types:gen" ]; then exit 3; fi'].join("\n"));
    const out = await execFileAsync(process.execPath, [cliPath, "typed", "--target", "everything-dev", "--no-dev"], { cwd, encoding: "utf8", env: { ...process.env, ...gitIdentity, PATH } });
    const ran = fs.readFileSync(calls, "utf8").trim().split("\n");
    expect(ran.indexOf("run types:gen")).toBeGreaterThan(ran.indexOf("exec vibestack init --yes"));
    expect(ran).toContain("exec vibestack doctor --install");
    const format = "exec biome format --write bos.app.ts ui/src/components/index.ts";
    expect(ran.filter((line) => line.includes("biome"))).toEqual([format]);
    expect(ran.indexOf(format)).toBeGreaterThan(ran.indexOf("run types:gen"));
    expect(out.stderr).toContain("Warning: pnpm run types:gen exited with status 3; the UI's API types stay a stub until it succeeds.");

    const listed = await runNode([cliPath, "untyped", "--target", "everything-dev", "--no-install", "--no-dev"], cwd);
    expect(listed).toContain("  pnpm install\n  pnpm run types:gen\n  pnpm exec vibestack doctor --install\n");
    expect(listed).toContain(`  pnpm ${format}\n`);
  }));
});

describe("offline example packages", () => {
  test("every published example scaffolds offline without reading a host's examples directory", () => withTempDir(async (cwd) => {
    const published = publishedCli(cwd);
    await execFileAsync("git", ["init", "--quiet"], { cwd });
    if (fs.existsSync(path.join(repoRoot, ".git"))) {
      const { stdout } = await execFileAsync("git", ["ls-files", "-z", "--", ...EXAMPLES.map((name) => "examples/" + name)], { cwd: repoRoot });
      for (const file of stdout.split("\0").filter((name) => name && !name.endsWith("/pnpm-lock.yaml"))) {
        const bundled = path.join(path.dirname(published), file.replace(/\.gitignore$/, "_gitignore"));
        expect(fs.readFileSync(bundled).equals(fs.readFileSync(path.join(repoRoot, file))), file).toBe(true);
      }
    }
    for (const name of EXAMPLES) {
      await runNode(["--import", offline, published, name, "--example", name, "--no-install"], cwd);
      const project = path.join(cwd, name);
      const source = path.join(repoRoot, "examples", name);
      for (const file of ["spec/index.md", "spec/lock.json", "prototype/index.html", ".gitignore"]) {
        expect(fs.readFileSync(path.join(project, file), "utf8")).toBe(fs.readFileSync(path.join(source, file), "utf8"));
      }
      expect(fs.existsSync(path.join(project, ".github/workflows/check.yml"))).toBe(true);
      const overrides = { "@informalsystems/quint>tar": "8.1.12", "@ts-morph/common>minimatch": "11.0.22", vite: "8.3.8" };
      if (name === "everything-dev") {
        const workspace = fs.readFileSync(path.join(project, "pnpm-workspace.yaml"), "utf8");
        for (const [key, pin] of Object.entries(overrides)) expect(workspace.replaceAll('"', "")).toContain(`${key}: ${pin}`);
        expect(readJson(path.join(project, "apps/app/ui/package.json"))).toMatchObject({ devDependencies: { vite: "8.3.8" } });
        const recipe = fs.readFileSync(path.join(project, "Dockerfile"), "utf8");
        expect(recipe).toContain("npm install -g " + JSON.parse(fs.readFileSync(path.join(project, "package.json"), "utf8")).packageManager);
        expect(recipe).toContain("pnpm install --frozen-lockfile");
        for (const input of ["spec", "emulators"]) expect(recipe).toContain(`COPY ${input} ./${input}`);
        expect(recipe).toContain("RUN pnpm gen && pnpm build");
      } else {
        expect(readJson(path.join(project, "package.json"))).toMatchObject({ devDependencies: { vite: "8.3.8" }, pnpm: { overrides } });
      }
      for (const file of ["host.txt", "pnpm-lock.yaml", "_gitignore", ".env", "node_modules", "gen"]) {
        expect(fs.existsSync(path.join(project, file))).toBe(false);
      }
    }
  }), 120_000);

  test("rebuilding from a source archive prunes stale examples and omits private files and build output", () => withTempDir(async (cwd) => {
    const build = path.join(cwd, "packages/create-vibestack");
    for (const file of ["package.json", "src", "scripts/build.mjs", "tsconfig.build.json", "../vibestack/scripts/compile.mjs", "../vibestack/src/remote/lock.ts"]) {
      fs.cpSync(path.join(pkgDir, file), path.join(build, file), { recursive: true });
    }
    fs.symlinkSync(path.join(pkgDir, "node_modules"), path.join(build, "node_modules"), "junction");
    fs.mkdirSync(path.join(cwd, "template"));
    fs.copyFileSync(path.join(repoRoot, "template/package.json"), path.join(cwd, "template/package.json"));
    const output = path.join(build, "dist/examples");
    const source = path.join(cwd, "examples");
    for (const name of EXAMPLES) {
      await copyDirectory(path.join(pkgDir, "dist/examples", name), path.join(source, name), { skipLockfile: true });
    }
    const order = path.join(source, "order");
    const junk = [".env", ".env.local", ".npmrc", "credentials.json", "private.pem", "pnpm-lock.yaml", "src/.aws/config", "src/.env", "src/secrets.ts", "src/ignored/node_modules/example/index.js"];
    for (const file of junk) {
      fs.mkdirSync(path.dirname(path.join(order, file)), { recursive: true });
      fs.writeFileSync(path.join(order, file), "excluded");
    }
    fs.writeFileSync(path.join(order, ".env.example"), "API_URL=\n");
    fs.mkdirSync(path.join(source, "unrelated"));
    fs.writeFileSync(path.join(source, "unrelated/package.json"), "{}");
    fs.symlinkSync(path.join(cwd, "template"), path.join(order, "src/link"), "junction");
    fs.mkdirSync(path.join(output, "stale"), { recursive: true });
    fs.writeFileSync(path.join(output, "stale/package.json"), "{}");
    await runNode(["scripts/build.mjs"], build);
    expect(fs.readdirSync(output).sort()).toEqual(EXAMPLES.flatMap((name) => [name, name + ".sha256"]).sort());
    for (const file of [...junk, "src/link", "src/ignored"]) expect(fs.existsSync(path.join(output, "order", file))).toBe(false);
    expect(fs.readFileSync(path.join(output, "order/.env.example"), "utf8")).toBe("API_URL=\n");
    expect(fs.existsSync(path.join(output, "fullstack/.storybook/main.ts"))).toBe(true);
    const snapshot = () => new Map(fs.readdirSync(output, { recursive: true, encoding: "utf8" }).flatMap((name) => {
      const file = path.join(output, name);
      const stat = fs.lstatSync(file, { bigint: true });
      if (!stat.isFile()) return [];
      return [[name.split(path.sep).join("/"), [stat.ino, stat.mtimeNs, createHash("sha256").update(fs.readFileSync(file)).digest("hex")]] as const];
    }));
    const before = snapshot();
    await runNode(["scripts/build.mjs"], build);
    expect(snapshot()).toEqual(before);
    const stale = path.join(output, "order/obsolete.ts");
    fs.writeFileSync(stale, "obsolete");
    fs.writeFileSync(path.join(output, "obsolete.sha256"), "stale");
    fs.appendFileSync(path.join(order, "README.md"), "archive change");
    await runNode(["scripts/build.mjs"], build);
    expect(fs.existsSync(stale)).toBe(false);
    expect(fs.readFileSync(path.join(output, "order/README.md"), "utf8")).toContain("archive change");
    const changed = snapshot();
    for (const name of ["order/README.md", "order.sha256"]) {
      expect(changed.get(name)?.[2]).not.toBe(before.get(name)?.[2]);
      before.delete(name);
      changed.delete(name);
    }
    expect(changed).toEqual(before);

    const outside = path.join(cwd, "outside");
    const sentinel = path.join(outside, "private");
    fs.mkdirSync(outside);
    fs.writeFileSync(sentinel, "untouched");
    const nested = path.join(output, "order/src");
    const receipt = path.join(output, "order.sha256");
    const manifest = path.join(output, "order/package.json");
    fs.rmSync(nested, { recursive: true });
    fs.symlinkSync(outside, nested, "junction");
    fs.unlinkSync(receipt);
    fs.linkSync(sentinel, receipt);
    fs.unlinkSync(manifest);
    fs.symlinkSync(outside, manifest, "junction");
    await runNode(["scripts/build.mjs"], build);
    expect(fs.readdirSync(outside)).toEqual(["private"]);
    expect(fs.readFileSync(sentinel, "utf8")).toBe("untouched");
    expect(fs.lstatSync(nested).isDirectory()).toBe(true);
    expect(fs.readFileSync(manifest, "utf8")).toBe(fs.readFileSync(path.join(order, "package.json"), "utf8"));
    expect(fs.readFileSync(receipt, "utf8")).toMatch(/^[a-f0-9]{64}\n$/);
  }), 120_000);
});
