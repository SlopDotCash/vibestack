import fs from "node:fs";
import path from "node:path";

export interface OpenSourceOptions {
  readonly gitUserName?: string | undefined;
  readonly year?: number | undefined;
}

const HELP_SECTION = [
  "## Get help with this project",
  "",
  "You can list this project on [Slop Cash](https://slop.cash/go/vibestack/projects/new) to get help with it. Listing is free and optional.",
  "",
].join("\n");

export function requireGitUserName(options: OpenSourceOptions | undefined): string {
  const name = options?.gitUserName?.trim() ?? "";
  if (name.length === 0) {
    throw new Error(
      '--open-source needs a name for the LICENSE copyright line, and `git config user.name` is not set. Set one with: git config --global user.name "Your Name" and run create-vibestack again; nothing was written.',
    );
  }
  return name;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function findVariant(targetDir: string, variants: readonly string[]): string | undefined {
  for (const variant of variants) {
    let current = targetDir;
    let found = true;
    for (const segment of variant.split("/")) {
      let entries: string[];
      try {
        entries = fs.readdirSync(current);
      } catch {
        found = false;
        break;
      }
      const match = entries.find((entry) => entry.toLowerCase() === segment.toLowerCase());
      if (match === undefined) {
        found = false;
        break;
      }
      current = path.join(current, match);
    }
    if (found) return current;
  }
  return undefined;
}

function writeIfAbsent(
  targetDir: string,
  variants: readonly string[],
  file: string,
  content: () => string,
): void {
  if (findVariant(targetDir, variants) !== undefined) return;
  try {
    fs.writeFileSync(path.join(targetDir, file), content(), { flag: "wx" });
  } catch (error) {
    if (isRecord(error) && error.code === "EEXIST") return;
    throw error;
  }
}

function license(name: string, year: number): string {
  return [
    "MIT License",
    "",
    `Copyright (c) ${year} ${name}`,
    "",
    "Permission is hereby granted, free of charge, to any person obtaining a copy",
    'of this software and associated documentation files (the "Software"), to deal',
    "in the Software without restriction, including without limitation the rights",
    "to use, copy, modify, merge, publish, distribute, sublicense, and/or sell",
    "copies of the Software, and to permit persons to whom the Software is",
    "furnished to do so, subject to the following conditions:",
    "",
    "The above copyright notice and this permission notice shall be included in all",
    "copies or substantial portions of the Software.",
    "",
    'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR',
    "IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,",
    "FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE",
    "AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER",
    "LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,",
    "OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE",
    "SOFTWARE.",
    "",
  ].join("\n");
}

const PACKAGE_MANAGERS = ["pnpm", "npm", "yarn", "bun"] as const;
type PackageManager = (typeof PACKAGE_MANAGERS)[number];

const LOCKFILES: readonly (readonly [string, PackageManager])[] = [
  ["pnpm-lock.yaml", "pnpm"],
  ["pnpm-workspace.yaml", "pnpm"],
  ["package-lock.json", "npm"],
  ["npm-shrinkwrap.json", "npm"],
  ["yarn.lock", "yarn"],
  ["bun.lock", "bun"],
  ["bun.lockb", "bun"],
];

interface Manifest {
  readonly scripts: ReadonlySet<string>;
  readonly packageManager: PackageManager | undefined;
}

function readManifest(targetDir: string): Manifest | undefined {
  const manifestPath = path.join(targetDir, "package.json");
  if (!fs.existsSync(manifestPath)) return undefined;
  const parsed: unknown = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  if (!isRecord(parsed)) return { scripts: new Set(), packageManager: undefined };
  const declared = typeof parsed.packageManager === "string" ? parsed.packageManager.split("@")[0] : undefined;
  return {
    scripts: isRecord(parsed.scripts) ? new Set(Object.keys(parsed.scripts)) : new Set(),
    packageManager: PACKAGE_MANAGERS.find((manager) => manager === declared),
  };
}

function packageManager(targetDir: string, manifest: Manifest): PackageManager {
  if (manifest.packageManager !== undefined) return manifest.packageManager;
  for (const [lockfile, manager] of LOCKFILES) {
    if (fs.existsSync(path.join(targetDir, lockfile))) return manager;
  }
  return "pnpm";
}

function runScript(manager: PackageManager, script: string): string {
  return manager === "pnpm" || manager === "yarn" ? `${manager} ${script}` : `${manager} run ${script}`;
}

function contributing(targetDir: string, projectName: string): string {
  const manifest = readManifest(targetDir);
  const scripts = manifest?.scripts ?? new Set<string>();
  const hasManifest = manifest !== undefined;
  const manager = manifest === undefined ? "pnpm" : packageManager(targetDir, manifest);
  const run = ["dev", "start"].find((script) => scripts.has(script));
  const checks = ["check", "test", "typecheck", "lint"].filter((script) => scripts.has(script));
  const lines = [
    `# Contributing to ${projectName}`,
    "",
    "Thanks for helping. Open an issue before a large change so the approach can be agreed first, and keep each pull request to one change.",
    "",
    "## Run the project",
    "",
  ];
  if (hasManifest) {
    lines.push("```sh", `${manager} install`);
    if (run !== undefined) lines.push(runScript(manager, run));
    lines.push("```", "");
  } else if (fs.existsSync(path.join(targetDir, "vibestack.json"))) {
    lines.push("```sh", "vibestack check", "```", "");
  } else {
    lines.push("Follow the setup in the README.", "");
  }
  lines.push("## Check your change", "");
  if (checks.length > 0) {
    lines.push("Run these before opening a pull request:", "", "```sh");
    for (const script of checks) lines.push(runScript(manager, script));
    lines.push("```", "");
  } else if (!hasManifest && fs.existsSync(path.join(targetDir, "vibestack.json"))) {
    lines.push("Run `vibestack check` before opening a pull request.", "");
  } else {
    lines.push("Run the checks the README names before opening a pull request.", "");
  }
  lines.push("Say in the pull request what you changed and how you checked it.", "");
  return lines.join("\n");
}

function security(): string {
  return [
    "# Security policy",
    "",
    "Please do not report a security problem in a public issue.",
    "",
    "Report it privately through GitHub: open this repository's **Security** tab and choose **Report a vulnerability**. That opens a private report only the maintainers can see.",
    "",
    "If that option is not there yet, a maintainer turns it on in the repository on GitHub under **Settings → Security**, by enabling **Private vulnerability reporting**.",
    "",
  ].join("\n");
}

const LICENSE_VARIANTS = [
  "LICENSE",
  "LICENSE.md",
  "LICENSE.txt",
  "LICENCE",
  "LICENCE.md",
  "LICENCE.txt",
  "COPYING",
  "COPYING.md",
] as const;
const CONTRIBUTING_VARIANTS = [
  "CONTRIBUTING.md",
  "CONTRIBUTING",
  ".github/CONTRIBUTING.md",
  "docs/CONTRIBUTING.md",
] as const;
const SECURITY_VARIANTS = ["SECURITY.md", "SECURITY", ".github/SECURITY.md", "docs/SECURITY.md"] as const;
const README_VARIANTS = ["README.md", "README.markdown", "README.txt", "README"] as const;

function addHelpSection(targetDir: string, projectName: string): void {
  const readmePath = findVariant(targetDir, README_VARIANTS);
  if (readmePath === undefined) {
    fs.writeFileSync(path.join(targetDir, "README.md"), `# ${projectName}\n\n${HELP_SECTION}`, { flag: "wx" });
    return;
  }
  const current = fs.readFileSync(readmePath, "utf8");
  if (current.includes("## Get help with this project")) return;
  const separator = current.length === 0 || current.endsWith("\n\n") ? "" : current.endsWith("\n") ? "\n" : "\n\n";
  fs.appendFileSync(readmePath, `${separator}${HELP_SECTION}`);
}

export function applyOpenSourceFiles(
  targetDir: string,
  projectName: string,
  options: OpenSourceOptions | undefined,
): void {
  const name = requireGitUserName(options);
  const year = options?.year ?? new Date().getFullYear();
  const contributingContent =
    findVariant(targetDir, CONTRIBUTING_VARIANTS) === undefined ? contributing(targetDir, projectName) : undefined;
  writeIfAbsent(targetDir, LICENSE_VARIANTS, "LICENSE", () => license(name, year));
  writeIfAbsent(targetDir, CONTRIBUTING_VARIANTS, "CONTRIBUTING.md", () =>
    contributingContent ?? contributing(targetDir, projectName),
  );
  writeIfAbsent(targetDir, SECURITY_VARIANTS, "SECURITY.md", () => security());
  addHelpSection(targetDir, projectName);
}
