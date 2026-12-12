import type { ScaffoldPlan } from "../plan.ts";
import {
  buildPythonCounterDriver,
  buildPythonCounterInit,
  buildPythonCounterService,
  buildPythonCounterTest,
  buildPythonPyproject,
} from "./python.ts";
import {
  RUST_DENY_TOML,
  RUST_TOOLCHAIN_TOML,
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
  reactWebPackageJson,
  toIdent,
  webOwnerEntry,
  webPackageName,
  writeFiles,
} from "./shared.ts";

export function scaffoldHybrid(plan: ScaffoldPlan, backend: "rust" | "python"): void {
  const apiIdent = toIdent(plan.projectName);
  const apiPkg = `${apiIdent}_api`;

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
        drivers: {
          counter: {
            command: "uv run python tests/drivers/counter.py",
            probeRaw: true,
          },
        },
      };

  const backendIgnore = backend === "rust"
    ? "target/\n"
    : ".venv/\n__pycache__/\n*.pyc\n*.egg-info/\n.pytest_cache/\n.ruff_cache/\n.mypy_cache/\n.ty_cache/\n.hypothesis/\n.coverage\nbuild/\n";

  const files: Record<string, string> = {
    ".gitignore": `${DEFAULT_GITIGNORE}${backendIgnore}`,
    ".nvmrc": "26.13.0\n",
    ".github/workflows/check.yml": baseCheckWorkflow({
      node: true,
      ignoreScripts: true,
      ...(backend === "rust"
        ? { rust: { targetDirs: ["apps/api/target"], modelDir: "apps/api" as const } }
        : { python: { dir: "apps/api" } }),
      extraSpecCachePaths: ["apps/*/.spec-cache"],
      afterCheck: ["pnpm --dir apps/web run build"],
    }),
    "pnpm-workspace.yaml": "packages:\n  - apps/web\n",
    "tsconfig.json": BASE_TSCONFIG,
    "vibestack.json": json({
      defaults: { lang: "specs-only", runtime: plan.runtime },
      spec: {
        owners: {
          counter: apiOwner,
          web: webOwnerEntry(plan.runtime),
        },
      },
      studio: {
        dev: `pnpm --filter ${webPackageName(plan)} dev`,
      },
    }),
    "package.json": polyglotRootPackageJson(plan),
    "spec/index.md": COUNTER_SPEC_INDEX_MD,
    "spec/counter/index.md": COUNTER_SPEC_MD,
    "apps/web/package.json": reactWebPackageJson(plan),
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
    "apps/web/test/counter.test.tsx": `// spec/counter/index.md, "Story: Count up"
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { enabled, initial, step } from "../../api/gen/counter.ts";
import { App } from "../src/App.tsx";

test("the landing screen identifies the API whose counter increments and resets", () => {
  const config: { spec: { owners: { counter: { lang: string } } } } = JSON.parse(readFileSync(new URL("../../../vibestack.json", import.meta.url), "utf8"));
  const screen = renderToStaticMarkup(<App />);
  expect(screen).toContain("Hybrid " + config.spec.owners.counter.lang + " API");
  expect(screen).toContain("spec/counter/index.md");
  expect(enabled(initial, { type: "reset" })).toBe(false);
  const counted = step(initial, { type: "increment", amount: 2 });
  expect(counted.value).toBe(2);
  expect(step(counted, { type: "reset" })).toEqual(initial);
});
`,
    "README.md": `# ${plan.projectName}\n\nHybrid ${backend} API (\`apps/api\`) + TypeScript React frontend (\`apps/web\`) sharing \`spec/\`.\n`,
  };

  if (backend === "rust") {
    const genCrateName = "apps_api_gen";
    files["rust-toolchain.toml"] = RUST_TOOLCHAIN_TOML;
    files["apps/api/deny.toml"] = RUST_DENY_TOML;
    files["apps/api/Cargo.toml"] = buildRustCounterCargoToml({
      packageName: apiPkg,
      genCrateName,
    });
    files["apps/api/src/lib.rs"] = buildRustCounterLibRs(genCrateName);
    files["apps/api/src/bin/driver.rs"] = buildRustCounterDriverRs(apiPkg, genCrateName);
    files["apps/api/tests/counter.rs"] = buildRustCounterTestRs(apiPkg);
  } else {
    files["apps/api/pyproject.toml"] = buildPythonPyproject(`${plan.projectName}-api`, apiPkg);
    files[`apps/api/src/${apiPkg}/__init__.py`] = buildPythonCounterInit();
    files[`apps/api/src/${apiPkg}/service.py`] = buildPythonCounterService();
    files["apps/api/tests/test_counter.py"] = buildPythonCounterTest(apiPkg);
    files["apps/api/tests/drivers/counter.py"] = buildPythonCounterDriver(apiPkg);
  }

  writeFiles(plan.targetDir, files);
}
