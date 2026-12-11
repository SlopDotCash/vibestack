import { execFileSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { project } from "vibestack/testing/vitest";

const root = import.meta.dirname;
const windows = process.platform === "win32";
const pnpm = (...args: string[]) => execFileSync(windows ? "pnpm.cmd" : "pnpm", ["-s", ...args], {
  cwd: root, stdio: "inherit", shell: windows,
});

function newest(file: string): number {
  const target = path.join(root, file);
  const entry = statSync(target, { throwIfNoEntry: false });
  if (!entry) return 0;
  if (!entry.isDirectory()) return entry.mtimeMs;
  return Math.max(entry.mtimeMs, ...readdirSync(target).map((child) => newest(path.join(file, child))));
}

function stale(output: string, inputs: string[]) {
  const built = newest(output);
  return !built || inputs.some((file) => newest(file) > built);
}

if (stale("generated/theme.css", ["tokens.json"])) pnpm("run", "tokens");
if (stale("generated/stories/stories.test.tsx", ["src/web"])) pnpm("run", "stories");
if (stale("dist/test-web/index.html", ["src/web", "gen", "generated/theme.css", "tokens.json", "vite.config.ts", "package.json"])) {
  pnpm("exec", "vite", "build", "--outDir", "../../dist/test-web", "--logLevel", "error");
}

export default project({ root });
