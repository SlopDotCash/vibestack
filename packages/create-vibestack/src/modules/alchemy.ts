import fs from "node:fs";
import path from "node:path";
import type { ScaffoldPlan } from "../plan.ts";
import { isPlainRecord, stripPackageJsonEntries } from "../skeletons/shared.ts";

function stripAlchemyFromPackageJson(pkgPath: string): void {
  stripPackageJsonEntries(
    pkgPath,
    ["alchemy", "@alchemy.run/cloudflare", "@alchemy.run/test"],
    ["dev:cf", "deploy", "deploy:plan", "test:deploy"],
  );
}

export function applyAlchemyModule(targetDir: string, plan: ScaffoldPlan): void {
  if (plan.withoutModules.includes("alchemy")) {
    fs.rmSync(path.join(targetDir, "alchemy.run.ts"), { force: true });
    fs.rmSync(path.join(targetDir, "apps", "app", "deploy"), { recursive: true, force: true });
    stripAlchemyFromPackageJson(path.join(targetDir, "package.json"));
    stripAlchemyFromPackageJson(path.join(targetDir, "apps", "app", "package.json"));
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
