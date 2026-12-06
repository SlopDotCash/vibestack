import type { ScaffoldPlan } from "../plan.ts";
import {
  buildPythonCounterDriver,
  buildPythonCounterInit,
  buildPythonCounterService,
  buildPythonCounterTest,
  buildPythonPyproject,
} from "./python.ts";
import {
  buildRustCounterCargoToml,
  buildRustCounterDriverRs,
  buildRustCounterLibRs,
  buildRustCounterTestRs,
} from "./rust.ts";
import {
  BASE_TSCONFIG,
  COUNTER_SPEC_INDEX_MD,
  COUNTER_SPEC_MD,
  DEFAULT_GITIGNORE,
  baseCheckWorkflow,
  json,
  polyglotRootPackageJson,
  toIdent,
  webOwnerEntry,
  writeFiles,
} from "./shared.ts";

export function scaffoldHybrid(plan: ScaffoldPlan, backend: "rust" | "python"): void {
  const apiIdent = toIdent(plan.projectName);
  const apiPkg = `${apiIdent}_api`;
  const isPlain = plan.runtime === "plain";

  const webDeps: Record<string, string> = {
    react: "^19.3.1",
    "react-dom": "^19.3.1",
  };
  if (!isPlain) webDeps.effect = "4.1.1";

  const webDevDeps: Record<string, string> = {
    "@types/node": "^26.6.6",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.3.0",
    typescript: "^6.0.3",
    vibestack: plan.vibestackVersion,
    vite: "8.3.5",
    vitest: "5.1.0",
  };
  if (!isPlain) webDevDeps["@effect/vitest"] = "4.1.1";

  const apiOwner = backend === "rust"
    ? {
        dir: "apps/api",
        lang: "rust" as const,
        targets: ["rust" as const, "ts" as const],
        drivers: { counter: "cargo run --quiet --bin driver" },
      }
    : {
        dir: "apps/api",
        lang: "python" as const,
        targets: ["python" as const, "ts" as const],
        faces: { hypothesis: true },
        drivers: { counter: "uv run python tests/drivers/counter.py" },
      };

  const files: Record<string, string> = {
    ".gitignore": `${DEFAULT_GITIGNORE}target/\n.venv/\n__pycache__/\n`,
    ".nvmrc": "26.13.0\n",
    ".github/workflows/check.yml": baseCheckWorkflow({
      node: true,
      ignoreScripts: true,
      ...(backend === "rust"
        ? { rust: { targetDirs: ["apps/api/target"] } }
        : { python: { dir: "apps/api" } }),
      extraSpecCachePaths: ["apps/*/.spec-cache"],
    }),
    "pnpm-workspace.yaml": "packages:\n  - apps/web\n",
    "tsconfig.json": BASE_TSCONFIG,
    "vibestack.json": json({
      defaults: { lang: backend, runtime: plan.runtime },
      spec: {
        owners: {
          counter: apiOwner,
          web: webOwnerEntry(plan.runtime),
        },
      },
      studio: {
        dev: "pnpm --filter @repo/web dev",
      },
    }),
    "package.json": polyglotRootPackageJson(plan),
    "spec/index.md": COUNTER_SPEC_INDEX_MD,
    "spec/counter/index.md": COUNTER_SPEC_MD,
    "apps/web/package.json": json({
      name: "@repo/web",
      version: "0.1.0",
      private: true,
      type: "module",
      scripts: {
        dev: "vite",
        build: "vite build",
        typecheck: "tsc --noEmit -p tsconfig.json",
        test: "vitest run",
      },
      dependencies: webDeps,
      devDependencies: webDevDeps,
    }),
    "apps/web/tsconfig.json": json({
      extends: "../../tsconfig.json",
      include: ["src", "test", "gen"],
    }),
    "apps/web/vite.config.ts": `import react from "@vitejs/plugin-react";\nimport { defineConfig } from "vite";\nexport default defineConfig({ plugins: [react()] });\n`,
    "apps/web/index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${plan.projectName}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
    "apps/web/src/App.tsx": `// spec/counter/index.md, "Story: Count up"
export function App() {
  return (
    <main>
      <h1>${plan.projectName}</h1>
      <p>Hybrid ${backend} API + TypeScript web workspace sharing spec/counter/index.md.</p>
    </main>
  );
}
`,
    "apps/web/src/main.tsx": `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";

const container = document.getElementById("root");
if (!container) throw new Error("index.html has no #root");
createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
`,
    "README.md": `# ${plan.projectName}\n\nHybrid ${backend} API (\`apps/api\`) + TypeScript React frontend (\`apps/web\`) sharing \`spec/\`.\n`,
  };

  if (backend === "rust") {
    const genCrateName = "apps_api_gen";
    files["apps/api/Cargo.toml"] = buildRustCounterCargoToml({
      packageName: apiPkg,
      genCrateName,
    });
    files["apps/api/src/lib.rs"] = buildRustCounterLibRs(genCrateName);
    files["apps/api/src/bin/driver.rs"] = buildRustCounterDriverRs(apiPkg, genCrateName);
    files["apps/api/tests/counter.rs"] = buildRustCounterTestRs(apiPkg);
  } else {
    files["apps/api/pyproject.toml"] = buildPythonPyproject(`${plan.projectName}-api`);
    files[`apps/api/src/${apiPkg}/__init__.py`] = buildPythonCounterInit();
    files[`apps/api/src/${apiPkg}/service.py`] = buildPythonCounterService();
    files["apps/api/tests/test_counter.py"] = buildPythonCounterTest(apiPkg);
    files["apps/api/tests/drivers/counter.py"] = buildPythonCounterDriver(apiPkg);
  }

  writeFiles(plan.targetDir, files);
}
