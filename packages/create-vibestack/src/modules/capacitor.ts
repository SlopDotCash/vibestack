import fs from "node:fs";
import path from "node:path";
import type { ScaffoldPlan } from "../plan.ts";
import { toIdent } from "../skeletons/shared.ts";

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

export function applyCapacitorModule(targetDir: string, plan: ScaffoldPlan): void {
  if (!plan.modules.includes("capacitor")) return;
  const appRel = findWebAppDir(targetDir);
  const appDir = path.join(targetDir, appRel);
  const pkgPath = path.join(appDir, "package.json");

  if (fs.existsSync(pkgPath)) {
    const parsed: unknown = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
    if (isRecord(parsed)) {
      const deps = isRecord(parsed.dependencies) ? parsed.dependencies : {};
      const devDeps = isRecord(parsed.devDependencies) ? parsed.devDependencies : {};
      deps["@capacitor/core"] = "^7.0.0";
      devDeps["@capacitor/cli"] = "^7.0.0";
      devDeps["@capacitor/ios"] = "^7.0.0";
      devDeps["@capacitor/android"] = "^7.0.0";
      parsed.dependencies = deps;
      parsed.devDependencies = devDeps;
      fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`);
    }
  }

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

\`\`\`quint
import nativeBridge.* from "./kinds/nativeBridge"
\`\`\`
`,
    );
  }
}
