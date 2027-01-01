#!/usr/bin/env node
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { composeProject } from "./compose.ts";
import { commandExists, commandSpec, THROUGH_SHELL } from "./process.ts";
import {
  discoverDirectoryTargets,
  evmInstallArgs,
  formatUsage,
  parseArgs,
  releaseTarball,
  TARGETS_DIR_ENV,
  VIBESTACK_LATEST_URL,
  vibestackPackageSpec,
  workspacePackagePrefix,
  type CreateCommand,
} from "./plan.ts";

const DOCS_URL = "https://vibestack.fun/docs";
const EXPLAINER_URL = "https://vibestack.fun/#explainer";
const STUDIO_URL = "http://localhost:4321";
const APP_URL = "http://localhost:5173";
const MIN_NODE = 26;

const INSTALL_TOOLS = ["exec", "vibestack", "doctor", "--install"] as const;
const INSTALL_TOOLS_COMMAND = `pnpm ${INSTALL_TOOLS.join(" ")}`;
const EVM_PREPARE_COMMAND = "pnpm run contracts:prepare";
const INIT = ["exec", "vibestack", "init", "--yes"] as const;
const INIT_COMMAND = `pnpm ${INIT.join(" ")}`;
const BOS_FORMAT_FILES = ["bos.app.ts", "ui/src/components/index.ts"] as const;
const BOS_FORMAT = ["exec", "biome", "format", "--write", ...BOS_FORMAT_FILES] as const;
const BOS_FORMAT_COMMAND = `pnpm ${BOS_FORMAT.join(" ")}`;
const BOS_TYPES = ["run", "types:gen"] as const;
const BOS_TYPES_COMMAND = `pnpm ${BOS_TYPES.join(" ")}`;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readPackageVersion(packageRoot: string): string {
  const raw: unknown = JSON.parse(fs.readFileSync(path.join(packageRoot, "package.json"), "utf8"));
  if (isRecord(raw) && typeof raw.version === "string" && raw.version.length > 0) {
    return raw.version;
  }
  return "0.2.0";
}

function refuseOlderNode(version: string): void {
  if (Number(version.split(".")[0]) >= MIN_NODE) return;
  throw new Error(`Vibestack needs Node ${MIN_NODE} or later, and this is Node ${version}; nothing was written. Install Node ${MIN_NODE} (for example \`nvm install ${MIN_NODE}\`) and run create-vibestack again.`);
}

function copyrightHolder(): string {
  const result = spawnSync("git", ["config", "user.name"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const name = result.stdout?.trim();
  if (result.status !== 0 || !name) {
    throw new Error('Set a name for the MIT license with git config --global user.name "Your name" and retry --open-source.');
  }
  return name;
}

function contributionGuide(command: CreateCommand): string {
  const manifest = path.join(command.targetDir, "package.json");
  const hasManifest = fs.existsSync(manifest);
  const pkg: unknown = hasManifest ? JSON.parse(fs.readFileSync(manifest, "utf8")) : undefined;
  const scripts = isRecord(pkg) && isRecord(pkg.scripts) ? pkg.scripts : {};
  const hasScript = (name: string) => {
    const command = scripts[name];
    return typeof command === "string" && command.trim().length > 0;
  };
  const launchScript = ["dev", "start", "demo", "dev:cf", "studio", "serve", "test"].find(hasScript);
  const checkScript = ["check", "test", "verify"].find(hasScript);
  const start = launchScript ? `pnpm ${launchScript}` : "vibestack studio --open";
  const check = checkScript ? `pnpm ${checkScript}` : "vibestack check";
  const installContracts = evmInstall(command);
  const setup = [
    installContracts && `Use Node ${MIN_NODE} or later, pnpm, and Foundry (\`forge\` and \`anvil\`).`,
    hasManifest && "Install dependencies with `pnpm install`.",
    (!launchScript || !checkScript) && "Install the Vibestack CLI.",
    installContracts && [
      `From the project root, install \`forge-std\` with \`${installContracts}\` and set up the Vibestack tools with \`${INSTALL_TOOLS_COMMAND}\`.`,
      `On a fresh checkout or after contract changes, generate the web app's ABI with \`${EVM_PREPARE_COMMAND}\` before starting the app or running checks.`,
    ].join(" "),
  ].filter(Boolean).join(" ");
  return `# Contributing

${setup} Run \`${start}\` from the project root.

Before opening a pull request, run \`${check}\` and describe how you tested the change.
`;
}

function addOpenSourceFiles(command: CreateCommand, holder: string): void {
  const dir = command.targetDir;
  const add = (name: string, contents: () => string) => {
    const file = path.join(dir, name);
    if (!fs.existsSync(file)) fs.writeFileSync(file, contents(), { flag: "wx" });
  };
  add("LICENSE", () => fs.readFileSync(path.join(PACKAGE_ROOT, "LICENSE"), "utf8")
    .replace(/^Copyright \(c\) .+$/m, () => `Copyright (c) ${new Date().getFullYear()} ${holder}`));
  add("CONTRIBUTING.md", () => contributionGuide(command));
  add("SECURITY.md", () => `# Reporting a vulnerability

On GitHub, open **Security → Advisories → Report a vulnerability** to send a private report.
Keep details out of public issues. If the button is missing, ask a maintainer to enable it.

On a public repository, an administrator can open **Settings → Advanced Security**
and select **Enable** next to **Private vulnerability reporting**.
`);

  const readme = path.join(dir, "README.md");
  const original = fs.existsSync(readme) ? fs.readFileSync(readme, "utf8") : "";
  const updated = readmeWithListing(original);
  if (updated !== original) fs.writeFileSync(readme, updated);
}

function readmeWithListing(original: string): string {
  const listingUrl = "https://slop.cash/go/vibestack/projects/new";
  const listing = `[Listing this project on Slop Cash](${listingUrl}) is free and optional.`;
  const newline = /\r\n|\n|\r/.exec(original)?.[0] ?? "\n";
  let fence: string | undefined;
  let helpAt: number | undefined;

  for (const { 0: fullLine, 1: line, index } of original.matchAll(/([^\r\n]*)(?:\r\n|\n|\r|$)/g)) {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (marker && marker[1].startsWith(fence) && !marker[2].trim()) fence = undefined;
      continue;
    }
    if (marker && (marker[1][0] === "~" || !marker[2].includes("`"))) {
      fence = marker[1];
      continue;
    }
    if (/^(?: {4}| *\t)/.test(line)) continue;

    const prose = line.replace(/(?<!`)(`+)(?!`).*?(?<!`)\1(?!`)/g, "");
    const urls = prose.match(/https:\/\/[^\s<>()\]]+/g);
    if (urls?.some(url => url.replace(/[.,;:!?]+$/, "") === listingUrl)) return original;
    if (/^ {0,3}#{1,6}[ \t]+Get help with this project(?:[ \t]+#+)?[ \t]*$/i.test(line)) {
      helpAt ??= (index ?? 0) + fullLine.length;
    }
  }

  if (helpAt !== undefined) {
    const before = original.slice(0, helpAt);
    const after = original.slice(helpAt);
    const headingEnd = /[\r\n]$/.test(before) ? "" : newline;
    const paragraphEnd = after && !/^[ \t]*[\r\n]/.test(after) ? newline : "";
    return before + headingEnd + newline + listing + newline + paragraphEnd + after;
  }

  const end = original && !/[\r\n]$/.test(original) ? original + newline : original;
  const body = fence ? end + fence + newline : end;
  const gap = body && !body.endsWith(newline + newline) ? newline : "";
  return body + gap + "## Get help with this project" + newline + newline + listing + newline;
}

function validateTargetDir(targetDir: string): boolean {
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(path.dirname(targetDir), { recursive: true });
    fs.mkdirSync(targetDir);
    return true;
  }
  const stats = fs.statSync(targetDir);
  if (!stats.isDirectory()) {
    throw new Error(`Target path exists and is not a directory: ${targetDir}`);
  }
  if (fs.readdirSync(targetDir).length > 0) {
    throw new Error(`Target directory is not empty: ${targetDir}`);
  }
  return false;
}

/** Whether `targetDir` is an everything.dev app whose UI's API types `bos types gen` writes (types:gen). */
function generatesBosTypes(targetDir: string): boolean {
  if (!fs.existsSync(path.join(targetDir, "bos.app.ts"))) return false;
  const parsed: unknown = JSON.parse(fs.readFileSync(path.join(targetDir, "package.json"), "utf8"));
  return isRecord(parsed) && isRecord(parsed.scripts) && typeof parsed.scripts["types:gen"] === "string";
}

function runCommandAsync(bin: string, args: readonly string[], cwd: string): Promise<number> {
  const child = spawn(...commandSpec(bin, args), { cwd, stdio: "inherit", shell: THROUGH_SHELL });
  return new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (code, signal) => resolve(code ?? (signal ? 1 : 0)));
  });
}

function runPnpmAsync(args: readonly string[], cwd: string): Promise<number> {
  return runCommandAsync("pnpm", args, cwd);
}

type Repository =
  | { readonly kind: "made" }
  | { readonly kind: "enclosing"; readonly root: string }
  | { readonly kind: "none" };

function initRepository(targetDir: string): Repository {
  const enclosing = spawnSync("git", ["rev-parse", "--show-toplevel"], { cwd: targetDir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  if (enclosing.error) return { kind: "none" };
  if (enclosing.status === 0) return { kind: "enclosing", root: enclosing.stdout.trim() };
  return spawnSync("git", ["init", "--quiet"], { cwd: targetDir, stdio: "ignore" }).status === 0 ? { kind: "made" } : { kind: "none" };
}

function enclosingRepositoryCi(targetDir: string, repository: Repository, hasNodeManifest: boolean, install: string | undefined): readonly string[] {
  if (repository.kind !== "enclosing") return [];
  const project = path.relative(repository.root, fs.realpathSync(targetDir));
  const command = hasNodeManifest ? `${INSTALL_TOOLS_COMMAND} and ${install ? `${install} and ${EVM_PREPARE_COMMAND} and ` : ""}pnpm check --frozen` : "vibestack doctor --install and vibestack check --frozen";
  const guidance = `have that repository's CI run ${command} in ${shellWord(project)}.`;
  const enclosing = `This project is inside the git repository at ${repository.root}`;
  return fs.existsSync(path.join(targetDir, ".github/workflows/check.yml"))
    ? [`${enclosing}, and GitHub runs only the workflows in that repository's root .github/workflows, so the project's own .github/workflows/check.yml does not run: ${guidance}`]
    : [`${enclosing}, so ${guidance}`];
}

function commitProject(targetDir: string, projectName: string): void {
  const git = (args: readonly string[]) => spawnSync("git", args, { cwd: targetDir, encoding: "utf8", stdio: ["ignore", "ignore", "pipe"] });
  const failed = [["add", "--all"], ["commit", "--quiet", "--message", `Create ${projectName} with create-vibestack`]]
    .map((args) => git(args))
    .find((result) => result.status !== 0);
  if (failed) {
    process.stderr.write(`\nWarning: git could not make the project's first commit: ${failed.stderr.trim()}\nMake it with: git add --all && git commit\n`);
  }
}

interface VibestackRunner {
  readonly bin: string;
  readonly prefixArgs: readonly string[];
  readonly label: string;
}

function resolveVibestackCommand(version: string): VibestackRunner | undefined {
  const vibestackVersion = vibestackPackageSpec(version);
  if (commandExists("vibestack")) {
    return { bin: "vibestack", prefixArgs: [], label: "vibestack" };
  }
  if (commandExists("pnpm")) {
    return {
      bin: "pnpm",
      prefixArgs: ["dlx", `--package=${vibestackVersion}`, "vibestack"],
      label: `pnpm dlx --package=${shellWord(vibestackVersion)} vibestack`,
    };
  }
  if (commandExists("npx")) {
    return {
      bin: "npx",
      prefixArgs: ["--yes", "--package", vibestackVersion, "vibestack"],
      label: `npx --yes --package ${shellWord(vibestackVersion)} vibestack`,
    };
  }
  return undefined;
}

async function runEcosystemSetup(bin: string, args: readonly string[], cwd: string, label: string): Promise<void> {
  try {
    const status = await runCommandAsync(bin, args, cwd);
    if (status !== 0) {
      process.stderr.write(`\nWarning: ${label} exited with status ${status}.\nRetry later with: ${label}\n`);
    }
  } catch {
    process.stderr.write(`\nWarning: ${bin} is not installed; skipping ${label}.\n`);
  }
}

function freshBosShell(command: CreateCommand): boolean {
  return command.source.kind === "template" && command.target.kind === "builtin" && command.target.name === "everything-dev";
}

function evmInstall(command: CreateCommand): string | undefined {
  return command.target.kind === "builtin" && command.target.name === "evm"
    ? `forge ${evmInstallArgs('"$PWD/contracts"').join(" ")}`
    : undefined;
}

async function installFoundryDependencies(command: CreateCommand): Promise<void> {
  const { targetDir } = command;
  const install = evmInstall(command);
  if (install) {
    const cwd = path.join(targetDir, "contracts");
    await runEcosystemSetup("forge", evmInstallArgs(fs.realpathSync(cwd)), cwd, install);
    await runEcosystemSetup("pnpm", ["run", "contracts:prepare"], targetDir, EVM_PREPARE_COMMAND);
    return;
  }
  for (const rel of [".", "contracts"]) {
    if (fs.existsSync(path.join(targetDir, rel, "foundry.toml"))) {
      const cwd = path.join(targetDir, rel);
      await runEcosystemSetup("forge", ["install", "--no-git"], cwd, rel === "." ? "forge install" : `forge install (in ${rel})`);
    }
  }
}

function tokenBuild(command: CreateCommand) {
  const dir = path.join(command.targetDir, "packages", "design-system");
  if (!fs.existsSync(path.join(dir, "tokens.json"))) return;
  const name = `${workspacePackagePrefix(command)}design-system`;
  if (command.target.kind !== "builtin") {
    const pkg: unknown = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
    if (isRecord(pkg) && typeof pkg.name === "string" && pkg.name !== name) return;
  }
  return ["--filter", name, "build"] as const;
}

async function installAndSetup(command: CreateCommand): Promise<void> {
  const { targetDir, vibestackVersion } = command;
  const hasNodeManifest = fs.existsSync(path.join(targetDir, "package.json"));

  if (hasNodeManifest) {
    const hasWorkspace = fs.existsSync(path.join(targetDir, "pnpm-workspace.yaml"));
    const installArgs = ["install", "--no-frozen-lockfile", ...(hasWorkspace ? [] : ["--ignore-workspace"])];

    const install = async (): Promise<void> => {
      const installStatus = await runPnpmAsync(installArgs, targetDir);
      if (installStatus !== 0) {
        throw new Error(`pnpm ${installArgs.join(" ")} exited with status ${installStatus}.`);
      }
    };
    const manifest = (): string => fs.readFileSync(path.join(targetDir, "package.json"), "utf8");

    await install();
    const installedManifest = manifest();
    const initStatus = await runPnpmAsync(INIT, targetDir);
    if (initStatus !== 0) {
      throw new Error(`${INIT_COMMAND} exited with status ${initStatus}.`);
    }
    if (manifest() !== installedManifest) await install();
    if (generatesBosTypes(targetDir)) {
      const typesStatus = await runPnpmAsync(BOS_TYPES, targetDir);
      if (typesStatus !== 0) {
        process.stderr.write(`\nWarning: ${BOS_TYPES_COMMAND} exited with status ${typesStatus}; the UI's API types stay a stub until it succeeds.\nRetry with: ${BOS_TYPES_COMMAND}\n`);
      }
    }
    if (freshBosShell(command)) {
      const root = fs.realpathSync(targetDir);
      for (const rel of BOS_FORMAT_FILES) {
        const file = path.join(root, rel);
        const stat = fs.lstatSync(file, { throwIfNoEntry: false });
        if (stat && (!stat.isFile() || stat.nlink > 1 || fs.realpathSync(file) !== file)) {
          throw new Error(`Refusing to format a redirected ${rel}.`);
        }
      }
      await runEcosystemSetup("pnpm", BOS_FORMAT, targetDir, BOS_FORMAT_COMMAND);
    }
    const buildTokens = tokenBuild(command);
    const [tokensStatus, toolsStatus] = await Promise.all([
      buildTokens ? runPnpmAsync(buildTokens, targetDir) : 0,
      runPnpmAsync(INSTALL_TOOLS, targetDir),
    ]);
    if (buildTokens && tokensStatus !== 0) {
      throw new Error(`pnpm ${buildTokens.join(" ")} exited with status ${tokensStatus}.`);
    }
    if (toolsStatus !== 0) {
      process.stderr.write(`\nWarning: ${INSTALL_TOOLS_COMMAND} exited with status ${toolsStatus}.\nRetry later with: ${INSTALL_TOOLS_COMMAND}\n`);
    }
  } else {
    const runner = resolveVibestackCommand(vibestackVersion);
    if (runner) {
      await runEcosystemSetup(runner.bin, [...runner.prefixArgs, "init", "--yes"], targetDir, `${runner.label} init --yes`);
      await runEcosystemSetup(runner.bin, [...runner.prefixArgs, "doctor", "--install"], targetDir, `${runner.label} doctor --install`);
    } else {
      process.stderr.write(
        `\nWarning: vibestack, pnpm, and npx were not found on PATH; skipping init and doctor.\nInstall pnpm and run pnpm dlx --package=${shellWord(vibestackPackageSpec(vibestackVersion))} vibestack init --yes\n`,
      );
    }
  }

  await installFoundryDependencies(command);
}

type DevServes = "studio-and-app" | "studio" | "app" | "none";

function devServes(targetDir: string): DevServes {
  const pkgPath = path.join(targetDir, "package.json");
  if (!fs.existsSync(pkgPath)) return "none";
  const parsed: unknown = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  const dev = isRecord(parsed) && isRecord(parsed.scripts) ? parsed.scripts.dev : undefined;
  if (typeof dev !== "string") return "none";
  const studio = /\/\/#studio\b|\b(?:spec|vibestack) studio\b|\bvibestack-studio\b/.test(dev);
  if (!studio) return "app";
  return /\bturbo run dev\b/.test(dev) ? "studio-and-app" : "studio";
}

const PACKAGE_ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PACKAGE_VERSION = readPackageVersion(PACKAGE_ROOT);
const STUDIO_ALONE = `pnpm dlx --package=${releaseTarball("vibestack-studio", PACKAGE_VERSION)} vibestack-studio`;

const SERVES: Record<DevServes, { readonly run: string; readonly says: string; readonly starts: string }> = {
  "studio-and-app": { run: "pnpm dev", says: `pnpm dev serves Studio on ${STUDIO_URL} and the app on ${APP_URL} (or the next free ports).`, starts: "Studio and the app" },
  studio: { run: "pnpm dev", says: `pnpm dev serves Studio on ${STUDIO_URL} (or the next free port).`, starts: "Studio" },
  app: { run: "pnpm dev", says: `pnpm dev starts the app's dev server. For Studio on ${STUDIO_URL} (or the next free port), run this command in another terminal.\n  ${STUDIO_ALONE}`, starts: "the app" },
  none: { run: STUDIO_ALONE, says: `That serves Studio on ${STUDIO_URL} (or the next free port).`, starts: "Studio" },
};

function shellWord(word: string): string {
  return /^[\w./:@+-]+$/.test(word) ? word : `"${word.replace(/[\\"$`]/g, "\\$&")}"`;
}

const COMMIT_INSTALL_COMMAND = 'git add --all && git commit -m "Install"';

function printNextSteps(command: CreateCommand, serves: DevServes, repository: Repository): void {
  const hasNodeManifest = fs.existsSync(path.join(command.targetDir, "package.json"));
  const { run, says } = SERVES[serves];
  const runner = hasNodeManifest ? "pnpm exec vibestack"
    : resolveVibestackCommand(command.vibestackVersion)?.label ?? `pnpm dlx --package=${shellWord(vibestackPackageSpec(command.vibestackVersion))} vibestack`;
  const check = hasNodeManifest ? "pnpm check" : `${runner} check`;
  const matchingRelease = command.vibestackVersion === releaseTarball("vibestack", PACKAGE_VERSION) || command.vibestackVersion === VIBESTACK_LATEST_URL;
  const install = evmInstall(command);
  const buildTokens = hasNodeManifest && !command.install ? tokenBuild(command) : undefined;
  const noInstallSteps = hasNodeManifest
    ? [
        "  pnpm install",
        `  ${INIT_COMMAND}`,
        "  pnpm install",
        ...(generatesBosTypes(command.targetDir) ? [`  ${BOS_TYPES_COMMAND}`] : []),
        ...(buildTokens ? [`  pnpm ${buildTokens.join(" ")}`] : []),
        `  ${INSTALL_TOOLS_COMMAND}`,
        ...(freshBosShell(command) ? [`  ${BOS_FORMAT_COMMAND}`] : []),
        ...(install ? [`  ${install}`, `  ${EVM_PREPARE_COMMAND}`] : []),
        ...(repository.kind === "made" ? [`  ${COMMIT_INSTALL_COMMAND}`] : []),
      ]
    : [`  ${runner} init --yes`, `  ${runner} doctor --install`];
  const lines = [
    "",
    `Created ${command.projectName} in ${command.targetDir}`,
    "",
    "Next steps:",
    `  cd ${shellWord(command.targetArg)}`,
    ...(command.install ? [] : noInstallSteps),
    `  ${check}`,
    hasNodeManifest ? `  ${run}` : `  ${runner} studio --open`,
    "",
    ...(hasNodeManifest
      ? [says]
      : [
          "vibestack check verifies the spec, generated code, and tests without a Node workspace.",
        ]),
    ...enclosingRepositoryCi(command.targetDir, repository, hasNodeManifest, install),
    ...(matchingRelease
      ? [`With a local twin server running, \`${runner} emulate twins --run journey-42 --json\` lists browser and API URLs. Use a fresh run name for each agent.`]
      : []),
    ...(fs.existsSync(path.join(command.targetDir, "packages/cli/src/commands/device.ts"))
      ? ["pnpm cli device puts the app on your phone, from the QR code it prints, or with --ios or --android in a simulator or emulator, with hot reload."]
      : []),
    "Studio is where you read and edit the stories, rules and state machines in spec/.",
    ...(hasNodeManifest ? ["pnpm check verifies the spec, code and tests, and records or asks for your sign-off."] : []),
    `Three-minute video: ${EXPLAINER_URL}`,
    `Docs: ${DOCS_URL}`,
    `next: after setup, run \`${check}\` in the project. Fix the first failure and rerun until the full check passes or a user decision is required.`,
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
  const child = spawn(...commandSpec("pnpm", ["dev"]), { cwd: targetDir, stdio: "inherit", shell: THROUGH_SHELL });
  return new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (code, signal) => resolve(stopped ? 0 : (code ?? (signal ? 1 : 0))));
  });
}

async function main(): Promise<void> {
  const targetsRoot = process.env[TARGETS_DIR_ENV]?.trim() || undefined;
  const parseOptions = {
    packageRoot: PACKAGE_ROOT,
    ...(targetsRoot ? { targetsRoot } : {}),
  };
  const discoveredTargets = discoverDirectoryTargets(parseOptions);
  const usage = formatUsage(discoveredTargets);
  const command = parseArgs(process.argv.slice(2), process.cwd(), PACKAGE_VERSION, parseOptions);

  switch (command.kind) {
    case "help":
      process.stdout.write(usage);
      return;
    case "version":
      process.stdout.write(`${PACKAGE_VERSION}\n`);
      return;
    case "error":
      process.stderr.write(`Error: ${command.message}\n\n${usage}`);
      process.exitCode = 1;
      return;
    case "create": {
      refuseOlderNode(process.versions.node);
      const holder = command.openSource ? copyrightHolder() : undefined;
      const createdTarget = validateTargetDir(command.targetDir);
      const composed = await composeProject(command, PACKAGE_ROOT, PACKAGE_VERSION).catch((error: unknown) => {
        if (createdTarget) fs.rmSync(command.targetDir, { recursive: true, force: true });
        throw error;
      });
      if (holder) addOpenSourceFiles(command, holder);
      if (composed.externalKit) {
        process.stdout.write(
          `Verified external kit ${composed.externalKit.specifier} (${composed.externalKit.files.length} files, sha256:${composed.externalKit.sha256})\n`,
        );
      }
      const repository = initRepository(command.targetDir);
      if (command.install) {
        await installAndSetup(command);
      }
      if (repository.kind === "made") commitProject(command.targetDir, command.projectName);
      const serves = devServes(command.targetDir);
      printNextSteps(command, serves, repository);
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
