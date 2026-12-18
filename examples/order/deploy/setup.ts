import { execFileSync } from "node:child_process";
import path from "node:path";

export default function prepareAssets() {
  const windows = process.platform === "win32";
  execFileSync(windows ? "pnpm.cmd" : "pnpm", ["exec", "vite", "build"], {
    cwd: path.resolve(import.meta.dirname, ".."),
    stdio: "inherit",
    shell: windows,
    env: { ...process.env, NODE_ENV: "production" },
  });
}
