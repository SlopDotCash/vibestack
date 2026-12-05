import fs from "node:fs";
import path from "node:path";
import type { ScaffoldPlan } from "../plan.ts";
import { json, stripPackageJsonEntries } from "../skeletons/shared.ts";

function stripDesignSystemFromPackageJson(pkgPath: string): void {
  stripPackageJsonEntries(pkgPath, ["@repo/design-system", "@repo/ui"]);
}

export function applyDesignSystemModule(targetDir: string, plan: ScaffoldPlan): void {
  if (plan.withoutModules.includes("design-system")) {
    fs.rmSync(path.join(targetDir, "packages", "design-system"), { recursive: true, force: true });
    fs.rmSync(path.join(targetDir, "packages", "ui"), { recursive: true, force: true });
    stripDesignSystemFromPackageJson(path.join(targetDir, "package.json"));
    stripDesignSystemFromPackageJson(path.join(targetDir, "apps", "app", "package.json"));
    return;
  }

  if (!plan.modules.includes("design-system") || plan.usesDefaultOmakase) return;

  const dsDir = path.join(targetDir, "packages", "design-system");
  if (!fs.existsSync(dsDir)) {
    fs.mkdirSync(dsDir, { recursive: true });
    fs.writeFileSync(
      path.join(dsDir, "package.json"),
      json({
        name: "@repo/design-system",
        version: "0.1.0",
        private: true,
        type: "module",
        scripts: {
          build: "vibestack design build",
        },
        devDependencies: {
          vibestack: plan.vibestackVersion,
        },
      }),
    );
    fs.writeFileSync(
      path.join(dsDir, "tokens.json"),
      json({
        color: {
          surface: { $type: "color", $value: "#ffffff" },
          ink: { $type: "color", $value: "#111827" },
          accent: { $type: "color", $value: "#2563eb" },
        },
      }),
    );
  }

  const wsPath = path.join(targetDir, "pnpm-workspace.yaml");
  if (fs.existsSync(wsPath)) {
    const current = fs.readFileSync(wsPath, "utf8");
    if (!current.includes("packages/*")) {
      fs.writeFileSync(wsPath, `${current.trimEnd()}\n  - packages/*\n`);
    }
  }
}
