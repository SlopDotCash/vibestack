import fs from "node:fs";
import path from "node:path";
import type { ScaffoldPlan } from "../plan.ts";
import { stripWorkspaceCatalogKeys, toIdent, updateTextFile } from "../skeletons/shared.ts";

const CAPACITOR_SCRIPTS = ["cap:sync", "cap:release", "package:mobile"] as const;
const CAPACITOR_CATALOG_KEYS = [
  "@capacitor/android",
  "@capacitor/cli",
  "@capacitor/core",
  "@capacitor/ios",
] as const;

function stripCapacitorFromPackageJson(pkgPath: string): void {
  if (!fs.existsSync(pkgPath)) return;
  const parsed: unknown = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  if (!isRecord(parsed)) return;
  for (const field of ["dependencies", "devDependencies"] as const) {
    const group = parsed[field];
    if (!isRecord(group)) continue;
    for (const key of Object.keys(group)) {
      if (key.startsWith("@capacitor/")) delete group[key];
    }
  }
  if (isRecord(parsed.scripts)) {
    for (const key of CAPACITOR_SCRIPTS) delete parsed.scripts[key];
  }
  fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`);
}

function stripCapacitorModule(targetDir: string): void {
  const appDir = path.join(targetDir, findWebAppDir(targetDir));
  for (const name of ["capacitor.config.ts", "capacitor.config.js", "capacitor.config.json"]) {
    fs.rmSync(path.join(appDir, name), { force: true });
  }
  fs.rmSync(path.join(appDir, "scripts", "capacitor-release.mjs"), { force: true });
  stripCapacitorFromPackageJson(path.join(targetDir, "package.json"));
  stripCapacitorFromPackageJson(path.join(appDir, "package.json"));
  stripWorkspaceCatalogKeys(path.join(targetDir, "pnpm-workspace.yaml"), CAPACITOR_CATALOG_KEYS);
  updateTextFile(path.join(targetDir, ".gitignore"), (content) =>
    content.replace(/^\.vibestack-cap-dev\.json\r?\n/gm, ""),
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function findWebAppDir(targetDir: string): string {
  for (const rel of ["apps/app", "apps/web"]) {
    if (fs.existsSync(path.join(targetDir, rel, "package.json"))) {
      return rel;
    }
  }
  return "apps/app";
}

const CAPACITOR_RELEASE_SCRIPT = `import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const skipSync = process.argv.includes("--skip-sync");
const env = { ...process.env, NODE_ENV: "production" };
delete env.VIBESTACK_CAP_DEV_URL;

const build = spawnSync("pnpm", ["build"], { cwd: appDir, env, stdio: "inherit" });
if (build.status !== 0) {
  process.exit(build.status ?? 1);
}

const indexHtml = path.join(appDir, "dist", "index.html");
if (!fs.existsSync(indexHtml)) {
  process.stderr.write(\`Error: expected built web asset at \${indexHtml}\\n\`);
  process.exit(1);
}

for (const stale of [".vibestack-cap-dev.json", ".cache/capacitor.dev.config.json"]) {
  const stalePath = path.join(appDir, stale);
  if (fs.existsSync(stalePath)) {
    process.stderr.write(\`Error: ephemeral dev config found at \${stalePath}; remove it before mobile release packaging.\\n\`);
    process.exit(1);
  }
}

const hasNativePlatform = fs.existsSync(path.join(appDir, "ios")) || fs.existsSync(path.join(appDir, "android"));
if (!skipSync && hasNativePlatform) {
  const sync = spawnSync("npx", ["cap", "sync"], { cwd: appDir, env, stdio: "inherit" });
  if (sync.status !== 0) {
    process.exit(sync.status ?? 1);
  }
}
`;

export function applyCapacitorModule(targetDir: string, plan: ScaffoldPlan): void {
  if (plan.withoutModules.includes("capacitor")) {
    stripCapacitorModule(targetDir);
    return;
  }
  if (!plan.modules.includes("capacitor")) return;
  const appRel = findWebAppDir(targetDir);
  const appDir = path.join(targetDir, appRel);
  const pkgPath = path.join(appDir, "package.json");
  let appPkgName: string | undefined;

  if (fs.existsSync(pkgPath)) {
    const parsed: unknown = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
    if (isRecord(parsed)) {
      if (typeof parsed.name === "string" && parsed.name.length > 0) {
        appPkgName = parsed.name;
      }
      const scripts = isRecord(parsed.scripts) ? parsed.scripts : {};
      const deps = isRecord(parsed.dependencies) ? parsed.dependencies : {};
      const devDeps = isRecord(parsed.devDependencies) ? parsed.devDependencies : {};
      scripts["cap:sync"] = "NODE_ENV=production npx cap sync";
      scripts["cap:release"] = "node scripts/capacitor-release.mjs";
      scripts["package:mobile"] = "node scripts/capacitor-release.mjs";
      deps["@capacitor/core"] = "^7.0.0";
      devDeps["@capacitor/cli"] = "^7.0.0";
      devDeps["@capacitor/ios"] = "^7.0.0";
      devDeps["@capacitor/android"] = "^7.0.0";
      parsed.scripts = scripts;
      parsed.dependencies = deps;
      parsed.devDependencies = devDeps;
      fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`);
    }
  }

  const rootPkgPath = path.join(targetDir, "package.json");
  if (appPkgName && fs.existsSync(rootPkgPath)) {
    const parsedRoot: unknown = JSON.parse(fs.readFileSync(rootPkgPath, "utf8"));
    if (isRecord(parsedRoot)) {
      const rootScripts = isRecord(parsedRoot.scripts) ? parsedRoot.scripts : {};
      rootScripts["cap:sync"] = `pnpm --filter ${appPkgName} run cap:sync`;
      rootScripts["cap:release"] = `pnpm --filter ${appPkgName} run cap:release`;
      rootScripts["package:mobile"] = `pnpm --filter ${appPkgName} run package:mobile`;
      parsedRoot.scripts = rootScripts;
      fs.writeFileSync(rootPkgPath, `${JSON.stringify(parsedRoot, null, 2)}\n`);
    }
  }

  const releaseScriptPath = path.join(appDir, "scripts", "capacitor-release.mjs");
  fs.mkdirSync(path.dirname(releaseScriptPath), { recursive: true });
  fs.writeFileSync(releaseScriptPath, CAPACITOR_RELEASE_SCRIPT);

  const appId = `dev.vibestack.${toIdent(plan.projectName)}`;
  const capConfig = `import type { CapacitorConfig } from "@capacitor/cli";

const isProd = process.env.NODE_ENV === "production";
const devUrl = !isProd ? process.env.VIBESTACK_CAP_DEV_URL?.trim() : undefined;

const config: CapacitorConfig = {
  appId: ${JSON.stringify(appId)},
  appName: ${JSON.stringify(plan.projectName)},
  webDir: "dist",
  ...(devUrl ? { server: { url: devUrl, cleartext: true } } : {}),
};

export default config;
`;
  fs.mkdirSync(appDir, { recursive: true });
  fs.writeFileSync(path.join(appDir, "capacitor.config.ts"), capConfig);

  const gitignorePath = path.join(targetDir, ".gitignore");
  if (fs.existsSync(gitignorePath)) {
    const existing = fs.readFileSync(gitignorePath, "utf8");
    if (!existing.includes(".vibestack-cap-dev.json")) {
      fs.writeFileSync(gitignorePath, `${existing.trimEnd()}\n.vibestack-cap-dev.json\n`);
    }
  }

  const bridgeSpecPath = path.join(targetDir, "spec", "nativeBridge.md");
  if (!fs.existsSync(bridgeSpecPath)) {
    fs.mkdirSync(path.dirname(bridgeSpecPath), { recursive: true });
    fs.writeFileSync(
      bridgeSpecPath,
      `# Native Bridge

Capacitor native plugin bindings checked against \`std/kinds/nativeBridge.md\`.

## Native calls

### Bridge permissions and platform targets are declared explicitly

\`\`\`rules
Use all of nativeBridge from "./kinds/nativeBridge".
\`\`\`
`,
    );
  }
}
