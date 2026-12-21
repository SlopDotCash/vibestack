import fs from "node:fs";
import path from "node:path";
import type { ScaffoldPlan } from "../plan.ts";
import {
  isPlainRecord,
  stripPackageJsonEntries,
  stripTurboReferences,
  stripWorkspaceCatalogKeys,
  updateTextFile,
} from "../skeletons/shared.ts";

const ALCHEMY_DEPS = ["alchemy", "@alchemy.run/cloudflare", "@alchemy.run/test", "@effect/platform-node"] as const;

function stripAlchemyFromPackageJson(pkgPath: string): void {
  stripPackageJsonEntries(
    pkgPath,
    ALCHEMY_DEPS,
    ["dev:cf", "deploy", "deploy:plan", "test:deploy"],
  );
  if (!fs.existsSync(pkgPath)) return;
  const parsed: unknown = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  if (isPlainRecord(parsed) && isPlainRecord(parsed.scripts) && typeof parsed.scripts.typecheck === "string") {
    const cleaned = parsed.scripts.typecheck.replace(/\s*&&\s*tsc\s+--noEmit\s+-p\s+deploy\/tsconfig\.json/g, "");
    if (cleaned !== parsed.scripts.typecheck) {
      parsed.scripts.typecheck = cleaned;
      fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`);
    }
  }
}

export function applyAlchemyModule(targetDir: string, plan: ScaffoldPlan): void {
  if (plan.withoutModules.includes("alchemy")) {
    fs.rmSync(path.join(targetDir, "alchemy.run.ts"), { force: true });
    fs.rmSync(path.join(targetDir, "apps", "app", "deploy"), { recursive: true, force: true });
    stripAlchemyFromPackageJson(path.join(targetDir, "package.json"));
    stripAlchemyFromPackageJson(path.join(targetDir, "apps", "app", "package.json"));
    stripWorkspaceCatalogKeys(path.join(targetDir, "pnpm-workspace.yaml"), ALCHEMY_DEPS);
    stripTurboReferences(path.join(targetDir, "turbo.json"), {
      removeTasks: ["test:deploy", "deploy"],
      removeInputs: ["$TURBO_ROOT$/alchemy.run.ts"],
      removeGlobalEnv: ["ALCHEMY_FAST_DISTILLED"],
    });
    updateTextFile(
      path.join(targetDir, ".github", "workflows", "check.yml"),
      (content) => content.replace(/(\btest:browser)\s+test:deploy\b/g, "$1"),
    );
    updateTextFile(
      path.join(targetDir, ".gitignore"),
      (content) => content.replace(/^\.(?:alchemy|wrangler)\/\r?\n/gm, ""),
    );
    return;
  }

  if (!plan.modules.includes("alchemy") || plan.usesDefaultOmakase) return;

  const rootPkgPath = path.join(targetDir, "package.json");
  if (!fs.existsSync(rootPkgPath)) return;
  const parsed: unknown = JSON.parse(fs.readFileSync(rootPkgPath, "utf8"));
  if (isPlainRecord(parsed)) {
    const scripts = isPlainRecord(parsed.scripts) ? parsed.scripts : {};
    scripts["dev:cf"] = "ALCHEMY_FAST_DISTILLED=1 alchemy dev";
    parsed.scripts = scripts;
    const devDeps = isPlainRecord(parsed.devDependencies) ? parsed.devDependencies : {};
    devDeps.alchemy = "2.0.0-beta.85";
    devDeps["@alchemy.run/cloudflare"] = "2.0.0-beta.85";
    parsed.devDependencies = devDeps;
    fs.writeFileSync(rootPkgPath, `${JSON.stringify(parsed, null, 2)}\n`);
  }

  const alchemyPath = path.join(targetDir, "alchemy.run.ts");
  if (!fs.existsSync(alchemyPath)) {
    fs.writeFileSync(
      alchemyPath,
      `import alchemy from "alchemy";

const app = await alchemy(${JSON.stringify(plan.projectName)});

await app.finalize();
`,
    );
  }
}
