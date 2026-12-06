import type { ScaffoldPlan } from "../plan.ts";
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
  writeFiles,
} from "./shared.ts";

export function scaffoldTauri(plan: ScaffoldPlan): void {
  const coreName = `${toIdent(plan.projectName)}_core`;

  writeFiles(plan.targetDir, {
    ".gitignore": `${DEFAULT_GITIGNORE}target/\nsrc-tauri/target/\n`,
    ".nvmrc": "26.13.0\n",
    ".github/workflows/check.yml": baseCheckWorkflow({
      node: true,
      ignoreScripts: true,
      rust: { targetDirs: ["target", "src-tauri/target"] },
      extraSpecCachePaths: ["crates/*/.spec-cache", "apps/*/.spec-cache"],
    }),
    "pnpm-workspace.yaml": "packages:\n  - apps/web\n",
    "tsconfig.json": BASE_TSCONFIG,
    "Cargo.toml": `[workspace]
members = ["crates/core", "src-tauri"]
resolver = "2"
`,
    "vibestack.json": json({
      defaults: { lang: "rust", runtime: plan.runtime },
      spec: {
        owners: {
          counter: {
            dir: "crates/core",
            lang: "rust",
            targets: ["rust", "ts"],
          },
          web: webOwnerEntry(plan.runtime),
        },
      },
      studio: {
        dev: "cargo tauri dev",
        build: "cargo tauri build",
      },
    }),
    "package.json": polyglotRootPackageJson(plan, { "@tauri-apps/cli": "^2.3.0" }, { "tauri:dev": "cargo tauri dev" }),
    "spec/index.md": COUNTER_SPEC_INDEX_MD,
    "spec/counter/index.md": COUNTER_SPEC_MD,
    "crates/core/Cargo.toml": `[package]
name = "${coreName}"
version = "0.1.0"
edition = "2024"

[dependencies]
serde = { version = "1", features = ["derive"] }
`,
    "crates/core/src/lib.rs": `// spec/counter/index.md, "Story: Count up"
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Counter {
    pub value: i64,
}

pub fn increment(state: &Counter, amount: i64) -> Option<Counter> {
    if amount <= 0 {
        return None;
    }
    Some(Counter { value: state.value + amount })
}
`,
    "src-tauri/Cargo.toml": `[package]
name = "${toIdent(plan.projectName)}_tauri"
version = "0.1.0"
edition = "2024"

[dependencies]
${coreName} = { path = "../crates/core" }
serde = { version = "1", features = ["derive"] }
tauri = { version = "2", features = [] }
`,
    "src-tauri/tauri.conf.json": json({
      productName: plan.projectName,
      version: "0.1.0",
      identifier: `dev.vibestack.${toIdent(plan.projectName)}`,
      build: {
        beforeDevCommand: "pnpm --filter @repo/web dev",
        devUrl: "http://127.0.0.1:5173",
        beforeBuildCommand: "pnpm --filter @repo/web build",
        frontendDist: "../apps/web/dist",
      },
      app: {
        security: {
          csp: "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' ipc: http://ipc.localhost",
        },
        windows: [
          {
            title: plan.projectName,
            width: 960,
            height: 640,
          },
        ],
      },
    }),
    "src-tauri/capabilities/default.json": json({
      identifier: "default",
      description: "Least-privilege capability allowlist for main window",
      windows: ["main"],
      permissions: ["core:default"],
    }),
    "src-tauri/src/main.rs": `// spec/counter/index.md, "Story: Count up"
use ${coreName}::{increment, Counter};

#[tauri::command]
fn increment_counter(current: i64, amount: i64) -> Result<Counter, String> {
    increment(&Counter { value: current }, amount).ok_or_else(|| "Rejected".to_string())
}

fn main() {
    let _ = increment_counter(0, 1);
}
`,
    "apps/web/package.json": reactWebPackageJson(plan.vibestackVersion, { "@tauri-apps/api": "^2.3.0" }),
    "apps/web/tsconfig.json": json({
      extends: "../../tsconfig.json",
      include: ["src"],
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
      <p>Tauri v2 desktop/mobile workspace backed by crates/core.</p>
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
    "README.md": `# ${plan.projectName}\n\nTauri v2 Vibestack workspace (\`crates/core\` + \`src-tauri\` + \`apps/web\`) with strict CSP and minimal capabilities.\n`,
  });
}
