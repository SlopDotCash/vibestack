import fs from "node:fs";
import path from "node:path";
import { workspacePackagePrefix, type ScaffoldPlan } from "../plan.ts";
import {
  json,
  stripPackageJsonEntries,
  stripTurboReferences,
  stripWorkspaceCatalogKeys,
  updateTextFile,
} from "../skeletons/shared.ts";

const DESIGN_SYSTEM_CATALOG_KEYS = [
  "@radix-ui/react-checkbox",
  "@radix-ui/react-dialog",
  "@radix-ui/react-label",
  "@radix-ui/react-progress",
  "@radix-ui/react-slot",
  "@storybook/addon-a11y",
  "@storybook/addon-vitest",
  "@storybook/react-vite",
  "class-variance-authority",
  "clsx",
  "storybook",
  "tailwind-merge",
] as const;

function stripDesignSystemFromPackageJson(pkgPath: string): void {
  stripPackageJsonEntries(pkgPath, ["@repo/design-system", "@repo/ui"]);
}


function withPackagesGlob(yamlText: string): string {
  const lines = yamlText.split("\n");
  const bare = (line: string) => line.replace(/\r$/, "");
  const hasGlob = lines.some((line) => /^\s*-\s*['"]?packages\/\*['"]?\s*(?:#.*)?$/.test(bare(line))
    || /^packages\s*:\s*\[[^\]]*['"]?packages\/\*['"]?[^\]]*\]/.test(bare(line)));
  if (hasGlob) return yamlText;
  const at = lines.findIndex((line) => /^packages\s*:/.test(bare(line)));
  if (at < 0) return `packages:\n  - packages/*\n${yamlText}`;
  const head = bare(lines[at] ?? "");
  const rest = head.slice(head.indexOf(":") + 1).trim();
  if (rest.startsWith("[") && rest.endsWith("]")) {
    const inner = rest.slice(1, -1).trim();
    lines[at] = `packages: [${inner ? `${inner}, ` : ""}packages/*]${(lines[at] ?? "").endsWith("\r") ? "\r" : ""}`;
    return lines.join("\n");
  }
  if (rest !== "" && !rest.startsWith("#")) {
    lines[at] = "packages:";
    lines.splice(at + 1, 0, "  - packages/*");
    return lines.join("\n");
  }
  let insertAt = at + 1;
  let indent = "  ";
  for (let i = at + 1; i < lines.length; i += 1) {
    const line = bare(lines[i] ?? "");
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const item = /^(\s*)-\s/.exec(line);
    if (!item) break;
    indent = item[1] ?? indent;
    insertAt = i + 1;
  }
  lines.splice(insertAt, 0, `${indent}- packages/*`);
  return lines.join("\n");
}

export function applyDesignSystemModule(targetDir: string, plan: ScaffoldPlan): void {
  if (plan.withoutModules.includes("design-system")) {
    fs.rmSync(path.join(targetDir, "packages", "design-system"), { recursive: true, force: true });
    fs.rmSync(path.join(targetDir, "packages", "ui"), { recursive: true, force: true });
    stripDesignSystemFromPackageJson(path.join(targetDir, "package.json"));
    stripDesignSystemFromPackageJson(path.join(targetDir, "apps", "app", "package.json"));
    stripWorkspaceCatalogKeys(path.join(targetDir, "pnpm-workspace.yaml"), DESIGN_SYSTEM_CATALOG_KEYS);
    stripTurboReferences(path.join(targetDir, "turbo.json"), {
      removeTasks: ["@repo/ui#gen", "@repo/ui#typecheck", "@repo/design-system#build", "@repo/design-system#check"],
      removeDependsOn: ["@repo/design-system#build"],
      removeInputs: ["$TURBO_ROOT$/packages/design-system/tokens.json", "$TURBO_ROOT$/packages/design-system/design.md"],
    });
    updateTextFile(
      path.join(targetDir, ".github", "workflows", "check.yml"),
      (content) =>
        content
          .replace(/^\s*-\s*run:\s*pnpm exec spec tasks @repo\/design-system#check\r?\n(?: +if: hashFiles\('packages\/design-system\/package\.json'\) != ''\r?\n)?/gm, "")
          .replace(/,\s*'packages\/design-system\/tokens\.json'/g, ""),
    );
    updateTextFile(
      path.join(targetDir, "eslint.config.js"),
      (content) => content.replace(/^\s*design:\s*"packages\/design-system",\r?\n/gm, ""),
    );
    return;
  }

  if (!plan.modules.includes("design-system") || plan.usesDefaultOmakase) return;

  const dsDir = path.join(targetDir, "packages", "design-system");
  if (!fs.existsSync(dsDir)) {
    fs.mkdirSync(dsDir, { recursive: true });
    fs.writeFileSync(
      path.join(dsDir, "package.json"),
      json({
        name: `${workspacePackagePrefix(plan)}design-system`,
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
    const updated = withPackagesGlob(current);
    if (updated !== current) {
      fs.writeFileSync(wsPath, updated.endsWith("\n") ? updated : `${updated}\n`);
    }
  }
}
