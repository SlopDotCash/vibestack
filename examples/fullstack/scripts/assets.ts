import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { hashAssetDirectory } from "vibestack/alchemy";
import { buildTokenProject } from "vibestack/design/project";

const windows = process.platform === "win32";
const pnpm = windows ? "pnpm.cmd" : "pnpm";

function fingerprint(root: string, inputs: string[]) {
  const env = Object.keys(process.env).filter((name) => /^(VITE_|NODE_|API_URL$|CI$)/.test(name))
    .sort().map((name) => [name, process.env[name]]);
  const hash = createHash("sha256").update(JSON.stringify([process.version, process.platform, process.arch, env]));
  for (const file of fs.globSync([
    "package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml", "node_modules/vibestack/package.json",
    "tsconfig.json", "scripts/assets.ts", ...inputs,
  ], { cwd: root }).sort()) {
    const target = path.join(root, file);
    const digest = fs.statSync(target).isDirectory() ? hashAssetDirectory(target).hash
      : createHash("sha256").update(fs.readFileSync(target)).digest("hex");
    hash.update(JSON.stringify([file, digest]));
  }
  return hash.digest("hex");
}

function build(root: string, name: string, inputs: string[], outputs: string[], args: string[]) {
  const receipt = path.join(root, ".cache", "build", name);
  const before = fingerprint(root, inputs);
  const result = () => JSON.stringify([before, ...outputs.map((dir) => hashAssetDirectory(path.join(root, dir)).hash)]);
  if (fs.existsSync(receipt)) {
    try {
      if (fs.readFileSync(receipt, "utf8") === result()) return;
    } catch {
      fs.rmSync(receipt, { force: true });
    }
  }
  if (name === "server") fs.rmSync(path.join(root, ".cache/tsbuildinfo/tsconfig.tsbuildinfo"), { force: true });
  execFileSync(pnpm, ["-s", ...args], { cwd: root, stdio: "inherit", shell: windows });
  const evidence = result();
  if (before !== fingerprint(root, inputs)) throw new Error(`Inputs changed during ${name} build. Retry the command.`);
  fs.mkdirSync(path.dirname(receipt), { recursive: true });
  fs.writeFileSync(receipt, evidence);
}

export function prepare(root: string, mode: string) {
  buildTokenProject(root);
  const source = ["src", "gen/*.{ts,vibe,json}"];
  if (mode === "test") {
    build(root, "stories", ["src/web"], ["generated/stories"], ["run", "stories"]);
  }
  if (mode === "dev" || mode === "start" || mode === "build") {
    build(root, "server", [...source, "test"], ["dist/src", "dist/gen", "dist/test"], ["exec", "vibelang"]);
  }
  if (mode !== "dev") {
    const dir = mode === "test" ? "test-web" : "web";
    build(root, dir, [...source, "tokens.json", "generated/*.css", "vite.config.ts", ".env*", "src/web/.env*"],
      [`dist/${dir}`], ["exec", "vite", "build", "--outDir", `../../dist/${dir}`, "--logLevel", "error"]);
  }
}

if (import.meta.main) {
  const mode = process.argv[2] ?? "build";
  prepare(process.cwd(), mode);
  if (mode === "dev") {
    const api = spawn(process.execPath, ["dist/src/main.js"], { stdio: "inherit", env: { ...process.env, PORT: process.env.PORT ?? "3000" } });
    const web = spawn(pnpm, ["exec", "vite"], { stdio: "inherit", shell: windows });
    const stop = (code: number | null = 0) => {
      api.kill();
      web.kill();
      process.exit(code ?? 0);
    };
    process.on("SIGINT", () => stop());
    process.on("SIGTERM", () => stop());
    api.on("exit", stop);
    web.on("exit", stop);
  }
}
