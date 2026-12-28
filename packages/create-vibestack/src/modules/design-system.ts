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

function hasWorkspacePackagesPattern(yamlText: string): boolean {
  const lines = yamlText.split(/\r?\n/);
  const packagesIndex = lines.findIndex((line) => /^packages\s*:/.test(line));
  if (packagesIndex === -1) return false;
  const clean = (raw: string): string =>
    raw.trim().replace(/\s+#.*$/, "").trim().replace(/^['"]|['"]$/g, "");
  const first = lines[packagesIndex] ?? "";
  if (/^packages\s*:\s*\[/.test(first)) {
    let flow = first.slice(first.indexOf("[") + 1);
    for (let i = packagesIndex + 1; !flow.includes("]") && i < lines.length; i += 1) {
      flow += ` ${lines[i] ?? ""}`;
    }
    const inner = flow.slice(0, flow.indexOf("]") === -1 ? undefined : flow.indexOf("]"));
    return inner.split(",").some((item) => clean(item) === "packages/*");
  }
  for (let i = packagesIndex + 1; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    const item = /^\s*-\s+(.+)$/.exec(line);
    if (item?.[1]) {
      if (clean(item[1]) === "packages/*") return true;
      continue;
    }
    if (/^\S/.test(line)) break;
  }
  return false;
}

/** Add `packages/*` to the workspace `packages:` list, wherever that list sits in the file. */
function addWorkspacePackagesPattern(yamlText: string): string {
  const eol = yamlText.includes("\r\n") ? "\r\n" : "\n";
  const lines = yamlText.split(/\r?\n/);
  const packagesIndex = lines.findIndex((line) => /^packages\s*:/.test(line));
  if (packagesIndex === -1) {
    return `${yamlText.trimEnd()}${eol}packages:${eol}  - packages/*${eol}`;
  }
  const flow = /^(packages\s*:\s*\[)(.*)(\]\s*(?:#.*)?)$/.exec(lines[packagesIndex] ?? "");
  if (flow) {
    const items = (flow[2] ?? "").trim();
    lines[packagesIndex] = `${flow[1]}${items ? `${items}, ` : ""}'packages/*'${flow[3]}`;
    return lines.join(eol);
  }
  if (/^packages\s*:\s*\[/.test(lines[packagesIndex] ?? "")) {
    const closeIndex = lines.findIndex(
      (line, i) => i > packagesIndex && line.includes("]"),
    );
    if (closeIndex === -1) {
      throw new Error("pnpm-workspace.yaml packages flow list is missing its closing ].");
    }
    const closeLine = lines[closeIndex] ?? "";
    if (!/^\s*\]/.test(closeLine)) {
      const bracket = closeLine.indexOf("]");
      const before = closeLine.slice(0, bracket).trimEnd();
      const separator = before.endsWith(",") || before.endsWith("[") ? " " : ", ";
      lines[closeIndex] = `${before}${separator}'packages/*'${closeLine.slice(bracket)}`;
      return lines.join(eol);
    }
    let prev = closeIndex - 1;
    while (prev > packagesIndex && !(lines[prev] ?? "").trim()) prev -= 1;
    const prevLine = lines[prev] ?? "";
    if (prev > packagesIndex && !/,\s*(?:#.*)?$/.test(prevLine)) {
      lines[prev] = `${prevLine.trimEnd()},`;
    }
    lines.splice(closeIndex, 0, "  'packages/*',");
    return lines.join(eol);
  }
  let insertAt = packagesIndex + 1;
  let itemIndent = "  ";
  for (let i = packagesIndex + 1; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    const item = /^(\s*)-\s/.exec(line);
    if (item) {
      insertAt = i + 1;
      itemIndent = item[1] ?? "  ";
      continue;
    }
    if (/^\S/.test(line)) break;
  }
  lines.splice(insertAt, 0, `${itemIndent}- packages/*`);
  return lines.join(eol);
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
    if (!hasWorkspacePackagesPattern(current)) {
      fs.writeFileSync(wsPath, addWorkspacePackagesPattern(current));
    }
  }
}
