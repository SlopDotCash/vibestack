#!/usr/bin/env node
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline/promises";

const EXAMPLES = ["order", "dashboard", "fullstack", "assistant"] as const;
const MODES = ["vibelang", "typescript", "specs-only"] as const;
const GITHUB_RELEASES_BASE = "https://github.com/lalalune/vibestack/releases";
const STUDIO_LATEST_URL = `${GITHUB_RELEASES_BASE}/latest/download/vibestack-studio.tgz`;
const VIBESTACK_LATEST_URL = `${GITHUB_RELEASES_BASE}/latest/download/vibestack.tgz`;
const DOCS_URL = "https://vibestack.fun/docs";
const STUDIO_URL = "http://localhost:4321";
const APP_URL = "http://localhost:5173";
const THROUGH_SHELL = process.platform === "win32";

function defaultVibestackSpec(version: string): string {
  return `${GITHUB_RELEASES_BASE}/download/v${version}/vibestack-${version}.tgz`;
}

type ExampleName = (typeof EXAMPLES)[number];
type ProjectMode = (typeof MODES)[number];
type DevStart = "ask" | "start" | "skip";

type ProjectSource =
  | { readonly kind: "template" }
  | { readonly kind: "example"; readonly name: ExampleName };

type CliCommand =
  | { readonly kind: "help" }
  | { readonly kind: "version" }
  | { readonly kind: "error"; readonly message: string }
  | {
      readonly kind: "create";
      readonly targetArg: string;
      readonly targetDir: string;
      readonly projectName: string;
      readonly source: ProjectSource;
      readonly mode: ProjectMode | undefined;
      readonly install: boolean;
      readonly dev: DevStart;
      readonly vibestackVersion: string;
    };
type CreateCommand = Extract<CliCommand, { kind: "create" }>;

const EXCLUDED_ENTRIES = new Set([
  "node_modules",
  "dist",
  "gen",
  ".cache",
  ".turbo",
  ".spec-cache",
  ".vibe",
  "generated",
  "storybook-static",
  ".DS_Store",
  ".studio",
  ".lemmascript",
  "_apalache-out",
  "__traces__",
  ".alchemy",
  ".wrangler",
]);

const USAGE = [
  "Usage: create-vibestack <project-name> [options]",
  "",
  "Options:",
  "  --example <order|dashboard|fullstack|assistant>  Scaffold an official example",
  "  --mode <vibelang|typescript|specs-only>          Write vibestack.json with mode",
  "  --no-install                                     Skip pnpm install, init, and doctor",
  "  --dev                                            Start pnpm dev (Studio and the app) when done",
  "  --no-dev                                         Do not offer to start pnpm dev",
  "  --vibestack-version <ver|path>                   Pin vibestack version or local path",
  "  -v, --version                                    Show CLI version",
  "  -h, --help                                       Show this help message",
  "",
].join("\n");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isExampleName(value: string): value is ExampleName {
  return EXAMPLES.some((item) => item === value);
}

function isProjectMode(value: string): value is ProjectMode {
  return MODES.some((item) => item === value);
}

function readPackageVersion(packageRoot: string): string {
  const raw: unknown = JSON.parse(fs.readFileSync(path.join(packageRoot, "package.json"), "utf8"));
  if (isRecord(raw) && typeof raw.version === "string" && raw.version.length > 0) {
    return raw.version;
  }
  return "0.2.0";
}

function sanitizeProjectName(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[._-]+/, "")
    .replace(/[-.]+$/, "");
  return cleaned.length > 0 ? cleaned : "my-vibestack-app";
}

function normalizeVersionSpec(raw: string, cwd: string): string {
  if (raw === "latest") {
    return VIBESTACK_LATEST_URL;
  }
  if (raw.startsWith("file:")) {
    const rest = raw.slice("file:".length);
    return path.isAbsolute(rest) ? raw : `file:${path.resolve(cwd, rest)}`;
  }
  const looksLocal = raw.startsWith(".") || raw.startsWith("/") || path.isAbsolute(raw);
  const resolved = path.resolve(cwd, raw);
  if (looksLocal || fs.existsSync(resolved)) {
    return `file:${resolved}`;
  }
  return raw;
}

function formatYamlScalar(value: string): string {
  if (/[:\s#"'{}[\],&*?|>!%@`]/.test(value)) {
    return JSON.stringify(value);
  }
  return value;
}

function takeFlagValue(argv: readonly string[], index: number, flag: string): { value: string; nextIndex: number } | undefined {
  const token = argv[index];
  if (token === undefined) return undefined;
  const eq = token.indexOf("=");
  if (eq >= 0) {
    const value = token.slice(eq + 1);
    return value.length > 0 ? { value, nextIndex: index } : undefined;
  }
  const next = argv[index + 1];
  if (next === undefined || next.startsWith("-")) {
    return undefined;
  }
  if (token !== flag) return undefined;
  return { value: next, nextIndex: index + 1 };
}

function parseArgs(argv: readonly string[], cwd: string, defaultVersion: string): CliCommand {
  let targetArg: string | undefined;
  let source: ProjectSource = { kind: "template" };
  let mode: ProjectMode | undefined;
  let install = true;
  let dev: DevStart = "ask";
  let vibestackVersion = defaultVibestackSpec(defaultVersion);

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === undefined) continue;
    if (arg === "-h" || arg === "--help") return { kind: "help" };
    if (arg === "-v" || arg === "--version") return { kind: "version" };
    if (arg === "--no-install") {
      install = false;
      continue;
    }
    if (arg === "--dev" || arg === "--no-dev") {
      dev = arg === "--dev" ? "start" : "skip";
      continue;
    }
    if (arg === "--example" || arg.startsWith("--example=")) {
      const taken = takeFlagValue(argv, i, "--example");
      if (!taken) return { kind: "error", message: `Missing value for --example. Choose one of: ${EXAMPLES.join(", ")}.` };
      if (!isExampleName(taken.value)) {
        return { kind: "error", message: `Unknown example "${taken.value}". Choose one of: ${EXAMPLES.join(", ")}.` };
      }
      source = { kind: "example", name: taken.value };
      i = taken.nextIndex;
      continue;
    }
    if (arg === "--mode" || arg.startsWith("--mode=")) {
      const taken = takeFlagValue(argv, i, "--mode");
      if (!taken) return { kind: "error", message: `Missing value for --mode. Choose one of: ${MODES.join(", ")}.` };
      if (!isProjectMode(taken.value)) {
        return { kind: "error", message: `Unknown mode "${taken.value}". Choose one of: ${MODES.join(", ")}.` };
      }
      mode = taken.value;
      i = taken.nextIndex;
      continue;
    }
    if (arg === "--vibestack-version" || arg.startsWith("--vibestack-version=")) {
      const taken = takeFlagValue(argv, i, "--vibestack-version");
      if (!taken) return { kind: "error", message: "Missing value for --vibestack-version." };
      vibestackVersion = normalizeVersionSpec(taken.value, cwd);
      i = taken.nextIndex;
      continue;
    }
    if (arg.startsWith("-")) {
      return { kind: "error", message: `Unknown option "${arg}".` };
    }
    if (targetArg !== undefined) {
      return { kind: "error", message: `Unexpected extra argument "${arg}".` };
    }
    targetArg = arg;
  }

  if (targetArg === undefined) {
    return { kind: "error", message: "Missing project name." };
  }
  if (dev === "start" && !install) {
    return { kind: "error", message: "--dev starts the project, which needs its install: drop --no-install." };
  }

  const targetDir = path.resolve(cwd, targetArg);
  const projectName = sanitizeProjectName(path.basename(targetDir));
  return {
    kind: "create",
    targetArg,
    targetDir,
    projectName,
    source,
    mode,
    install,
    dev,
    vibestackVersion,
  };
}

function validateTargetDir(targetDir: string): void {
  if (fs.existsSync(targetDir)) {
    const stats = fs.statSync(targetDir);
    if (!stats.isDirectory()) {
      throw new Error(`Target path exists and is not a directory: ${targetDir}`);
    }
    if (fs.readdirSync(targetDir).length > 0) {
      throw new Error(`Target directory is not empty: ${targetDir}`);
    }
    return;
  }
  fs.mkdirSync(targetDir, { recursive: true });
}

function copyDirectory(srcDir: string, destDir: string, options: { readonly skipLockfile: boolean }): void {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (EXCLUDED_ENTRIES.has(entry.name)) continue;
    if (options.skipLockfile && entry.name === "pnpm-lock.yaml") continue;
    const srcPath = path.join(srcDir, entry.name);
    const destName = entry.name === "_gitignore" ? ".gitignore" : entry.name;
    const destPath = path.join(destDir, destName);
    if (entry.isDirectory()) {
      copyDirectory(srcPath, destPath, options);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath, fs.constants.COPYFILE_FICLONE);
      const mode = fs.statSync(srcPath).mode;
      if ((mode & 0o111) !== 0) {
        fs.chmodSync(destPath, mode);
      }
    }
  }
}

function resolveTemplateDir(packageRoot: string): string {
  const candidates = [
    path.join(packageRoot, "template"),
    path.resolve(packageRoot, "..", "..", "template"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(path.join(candidate, "package.json"))) {
      return candidate;
    }
  }
  throw new Error("Bundled template directory could not be found.");
}

async function downloadExampleFromGitHub(name: ExampleName, version: string, targetDir: string): Promise<void> {
  const urls = [
    `https://github.com/lalalune/vibestack/archive/refs/tags/v${version}.tar.gz`,
    "https://github.com/lalalune/vibestack/archive/refs/heads/main.tar.gz",
  ];
  let response: Response | undefined;
  for (const url of urls) {
    const attempt = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(60_000) });
    if (attempt.ok) {
      response = attempt;
      break;
    }
  }
  if (!response) {
    throw new Error(`Failed to download example "${name}" from GitHub.`);
  }
  const archiveBytes = Buffer.from(await response.arrayBuffer());
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "create-vibestack-"));
  const tarballPath = path.join(tmpDir, "vibestack.tar.gz");
  try {
    fs.writeFileSync(tarballPath, archiveBytes);
    const listed = spawnSync("tar", ["-tzf", tarballPath], { encoding: "utf8" });
    if (listed.status !== 0) {
      throw new Error(`Failed to read downloaded archive: ${listed.stderr.trim()}`);
    }
    const firstEntry = listed.stdout.split("\n").find((line) => line.includes(`/examples/${name}/`));
    if (!firstEntry) {
      throw new Error(`Example "${name}" was not found in the downloaded archive.`);
    }
    const archiveRoot = firstEntry.split("/", 1)[0];
    if (!archiveRoot) {
      throw new Error(`Unexpected archive layout for example "${name}".`);
    }
    const member = `${archiveRoot}/examples/${name}`;
    const extracted = spawnSync("tar", ["-xzf", tarballPath, "--strip-components=3", "-C", targetDir, member], {
      encoding: "utf8",
    });
    if (extracted.status !== 0) {
      throw new Error(`Failed to extract example "${name}": ${extracted.stderr.trim()}`);
    }
    fs.rmSync(path.join(targetDir, "pnpm-lock.yaml"), { force: true });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function populateTarget(source: ProjectSource, packageRoot: string, pkgVersion: string, targetDir: string): Promise<void> {
  if (source.kind === "template") {
    copyDirectory(resolveTemplateDir(packageRoot), targetDir, { skipLockfile: false });
    return;
  }
  const localExampleDir = path.resolve(packageRoot, "..", "..", "examples", source.name);
  if (fs.existsSync(path.join(localExampleDir, "package.json"))) {
    copyDirectory(localExampleDir, targetDir, { skipLockfile: true });
    return;
  }
  await downloadExampleFromGitHub(source.name, pkgVersion, targetDir);
}

function isCatalogAllowedVersion(spec: string): boolean {
  return !/^(?:file:|link:|workspace:|https?:|git\+|git:|github:)/i.test(spec);
}

function rewriteManifest(
  pkgPath: string,
  vibestackVersion: string,
  replaceCatalog: boolean,
  projectName?: string,
): void {
  if (!fs.existsSync(pkgPath)) return;
  const parsed: unknown = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  if (!isRecord(parsed)) return;
  if (projectName !== undefined) {
    parsed.name = projectName;
  }
  for (const field of ["dependencies", "devDependencies"] as const) {
    const group = parsed[field];
    if (isRecord(group) && typeof group.vibestack === "string" && (replaceCatalog || group.vibestack !== "catalog:")) {
      group.vibestack = vibestackVersion;
    }
  }
  fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`);
}

function applyProjectCustomizations(
  targetDir: string,
  projectName: string,
  vibestackVersion: string,
  mode: ProjectMode | undefined,
): void {
  const useCatalog = isCatalogAllowedVersion(vibestackVersion);
  rewriteManifest(path.join(targetDir, "package.json"), vibestackVersion, !useCatalog, projectName);

  if (!useCatalog) {
    for (const container of ["apps", "packages"]) {
      const containerDir = path.join(targetDir, container);
      if (!fs.existsSync(containerDir)) continue;
      for (const entry of fs.readdirSync(containerDir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        rewriteManifest(path.join(containerDir, entry.name, "package.json"), vibestackVersion, true);
      }
    }
  }

  const workspacePath = path.join(targetDir, "pnpm-workspace.yaml");
  if (fs.existsSync(workspacePath)) {
    const current = fs.readFileSync(workspacePath, "utf8");
    const updated = useCatalog
      ? current.replace(/^(\s*vibestack:\s*).+$/m, (_match, prefix: string) => `${prefix}${formatYamlScalar(vibestackVersion)}`)
      : current.replace(/^\s*vibestack:.*\r?\n/m, "");
    fs.writeFileSync(workspacePath, updated);
  }

  const readmePath = path.join(targetDir, "README.md");
  if (fs.existsSync(readmePath)) {
    const current = fs.readFileSync(readmePath, "utf8");
    const updated = current.replaceAll("my-vibestack-app", projectName);
    fs.writeFileSync(readmePath, updated);
  }

  if (mode !== undefined) {
    const configPath = path.join(targetDir, "vibestack.json");
    fs.writeFileSync(configPath, `${JSON.stringify({ mode }, null, 2)}\n`);
  }
}

function pnpm(args: readonly string[]): readonly [file: string, args: readonly string[]] {
  return THROUGH_SHELL ? [["pnpm", ...args].join(" "), []] : ["pnpm", args];
}

function runPnpm(args: readonly string[], cwd: string): number {
  const result = spawnSync(...pnpm(args), { cwd, stdio: "inherit", shell: THROUGH_SHELL });
  if (result.error) {
    throw result.error;
  }
  return result.status ?? 1;
}

function runPnpmAsync(args: readonly string[], cwd: string): Promise<number> {
  const child = spawn(...pnpm(args), { cwd, stdio: "inherit", shell: THROUGH_SHELL });
  return new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (code, signal) => resolve(code ?? (signal ? 1 : 0)));
  });
}

async function installAndSetup(targetDir: string): Promise<void> {
  const hasWorkspace = fs.existsSync(path.join(targetDir, "pnpm-workspace.yaml"));
  const installArgs = hasWorkspace ? ["install"] : ["install", "--ignore-workspace"];

  const installStatus = runPnpm(installArgs, targetDir);
  if (installStatus !== 0) {
    throw new Error(`pnpm ${installArgs.join(" ")} exited with status ${installStatus}.`);
  }

  const initStatus = runPnpm(["exec", "vibestack", "init", "--yes"], targetDir);
  if (initStatus !== 0) {
    throw new Error(`pnpm exec vibestack init --yes exited with status ${initStatus}.`);
  }

  const hasTokens = fs.existsSync(path.join(targetDir, "packages", "design-system", "tokens.json"));
  const [tokensStatus] = await Promise.all([
    hasTokens ? runPnpmAsync(["--filter", "@repo/design-system", "build"], targetDir) : Promise.resolve(0),
    runPnpmAsync(["exec", "vibestack", "doctor", "--install-dafny"], targetDir),
  ]);
  if (tokensStatus !== 0) {
    throw new Error(`pnpm --filter @repo/design-system build exited with status ${tokensStatus}.`);
  }
}

type DevServes = "studio-and-app" | "studio" | "app" | "none";

function devServes(targetDir: string): DevServes {
  const parsed: unknown = JSON.parse(fs.readFileSync(path.join(targetDir, "package.json"), "utf8"));
  const dev = isRecord(parsed) && isRecord(parsed.scripts) ? parsed.scripts.dev : undefined;
  if (typeof dev !== "string") return "none";
  const studio = /\/\/#studio\b|\b(?:spec|vibestack) studio\b|\bvibestack-studio\b/.test(dev);
  if (!studio) return "app";
  return /\bturbo run dev\b/.test(dev) ? "studio-and-app" : "studio";
}

const STUDIO_ALONE = `pnpm dlx --package=${STUDIO_LATEST_URL} vibestack-studio`;

const SERVES: Record<DevServes, { readonly run: string; readonly says: string; readonly starts: string }> = {
  "studio-and-app": { run: "pnpm dev", says: `pnpm dev serves Studio on ${STUDIO_URL} and the app on ${APP_URL} (or the next free ports).`, starts: "Studio and the app" },
  studio: { run: "pnpm dev", says: `pnpm dev serves Studio on ${STUDIO_URL} (or the next free port).`, starts: "Studio" },
  app: { run: "pnpm dev", says: `pnpm dev starts the app's dev server. ${STUDIO_ALONE} serves Studio beside it on ${STUDIO_URL} (or the next free port).`, starts: "the app" },
  none: { run: STUDIO_ALONE, says: `That serves Studio on ${STUDIO_URL} (or the next free port).`, starts: "Studio" },
};

function shellWord(word: string): string {
  return /^[\w./:@+-]+$/.test(word) ? word : `"${word}"`;
}

function printNextSteps(command: CreateCommand, serves: DevServes): void {
  const { run, says } = SERVES[serves];
  const lines = [
    "",
    `Created ${command.projectName} in ${command.targetDir}`,
    "",
    "Next steps:",
    `  cd ${shellWord(command.targetArg)}`,
    ...(command.install ? [] : ["  pnpm install"]),
    `  ${run}`,
    "",
    says,
    "Studio is where you read and edit the stories, rules and state machines in spec/.",
    "pnpm check verifies the spec, code and tests, and records or asks for your sign-off.",
    `Docs: ${DOCS_URL}`,
    "",
  ];
  process.stdout.write(lines.join("\n"));
}

async function confirmDev(serves: DevServes): Promise<boolean> {
  if (!process.stdin.isTTY || !process.stdout.isTTY || process.env.CI) return false;
  const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
  const stop = new AbortController();
  prompt.once("SIGINT", () => stop.abort());
  prompt.once("close", () => stop.abort());
  const question = `\nStart ${SERVES[serves].starts} now? (Y/n) `;
  const answer = await prompt.question(question, { signal: stop.signal }).catch(() => "n");
  prompt.close();
  return /^(y|yes)?$/i.test(answer.trim());
}

async function wantsDev(command: CreateCommand, serves: DevServes): Promise<boolean> {
  if (serves === "none") {
    if (command.dev === "start") {
      process.stderr.write("--dev: the project has no dev script to start.\n");
      process.exitCode = 1;
    }
    return false;
  }
  switch (command.dev) {
    case "start":
      return true;
    case "skip":
      return false;
    case "ask":
      return command.install && confirmDev(serves);
    default: {
      const _exhaustive: never = command.dev;
      throw new Error(`Unhandled dev choice: ${String(_exhaustive)}`);
    }
  }
}

function runDev(targetDir: string): Promise<number> {
  process.stdout.write(`\nRunning pnpm dev in ${targetDir}; Ctrl-C stops it.\n\n`);
  let stopped = false;
  process.on("SIGINT", () => {
    stopped = true;
  });
  const child = spawn(...pnpm(["dev"]), { cwd: targetDir, stdio: "inherit", shell: THROUGH_SHELL });
  return new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (code, signal) => resolve(stopped ? 0 : (code ?? (signal ? 1 : 0))));
  });
}

async function main(): Promise<void> {
  const packageRoot = path.resolve(import.meta.dirname, "..");
  const pkgVersion = readPackageVersion(packageRoot);
  const command = parseArgs(process.argv.slice(2), process.cwd(), pkgVersion);

  switch (command.kind) {
    case "help":
      process.stdout.write(USAGE);
      return;
    case "version":
      process.stdout.write(`${pkgVersion}\n`);
      return;
    case "error":
      process.stderr.write(`Error: ${command.message}\n\n${USAGE}`);
      process.exitCode = 1;
      return;
    case "create": {
      validateTargetDir(command.targetDir);
      await populateTarget(command.source, packageRoot, pkgVersion, command.targetDir);
      applyProjectCustomizations(command.targetDir, command.projectName, command.vibestackVersion, command.mode);
      if (command.install) {
        await installAndSetup(command.targetDir);
      }
      const serves = devServes(command.targetDir);
      printNextSteps(command, serves);
      if (await wantsDev(command, serves)) {
        process.exitCode = await runDev(command.targetDir);
      }
      return;
    }
    default: {
      const _exhaustive: never = command;
      throw new Error(`Unhandled command: ${String(_exhaustive)}`);
    }
  }
}

await main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`Error: ${message}\n`);
  process.exitCode = 1;
});
