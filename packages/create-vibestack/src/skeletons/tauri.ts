import type { ScaffoldPlan } from "../plan.ts";
import {
  RUST_DENY_TOML,
  RUST_TOOLCHAIN_TOML,
  buildRustCounterDriverRs,
  buildRustCounterLibRs,
  buildRustCounterTestRs,
  buildRustWorkspaceCargoHeader,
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

export function scaffoldTauri(plan: ScaffoldPlan): void {
  const ident = toIdent(plan.projectName);
  const coreName = `${ident}_core`;
  const tauriName = `${ident}_tauri`;
  const genCrateName = "crates_core_gen";

  writeFiles(plan.targetDir, {
    ".gitignore": `${DEFAULT_GITIGNORE}target/\nsrc-tauri/target/\n`,
    ".nvmrc": "26.13.0\n",
    ".github/workflows/check.yml": baseCheckWorkflow({
      node: true,
      ignoreScripts: true,
      rust: { targetDirs: ["target", "src-tauri/target"] },
      extraSpecCachePaths: ["crates/*/.spec-cache", "apps/*/.spec-cache"],
    }),
    ".github/workflows/release.yml": `name: Release
on:
  push:
    tags: ["v*"]
  workflow_dispatch:

jobs:
  release:
    strategy:
      fail-fast: false
      matrix:
        os: [macos-latest, ubuntu-latest, windows-latest]
    runs-on: \${{ matrix.os }}
    steps:
      - uses: actions/checkout@v7
      - uses: pnpm/action-setup@v6
      - uses: actions/setup-node@v7
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - uses: dtolnay/rust-toolchain@stable
      - run: pnpm install --frozen-lockfile && pnpm check --frozen
      - run: pnpm package:release
`,
    "pnpm-workspace.yaml": "packages:\n  - apps/web\n",
    "tsconfig.json": BASE_TSCONFIG,
    "rust-toolchain.toml": RUST_TOOLCHAIN_TOML,
    "deny.toml": RUST_DENY_TOML,
    "Cargo.toml": `${buildRustWorkspaceCargoHeader(["crates/core/gen", "crates/core", "src-tauri"])}\n`,
    "vibestack.json": json({
      defaults: { lang: "rust", runtime: plan.runtime },
      spec: {
        owners: {
          counter: {
            dir: "crates/core",
            lang: "rust",
            targets: ["rust", "ts"],
            drivers: {
              counter: `cargo run --quiet -p ${coreName} --bin driver`,
            },
          },
          web: webOwnerEntry(plan.runtime),
        },
      },
      studio: {
        dev: "cargo tauri dev",
        build: "cargo tauri build",
      },
    }),
    "package.json": polyglotRootPackageJson(
      plan,
      { "@tauri-apps/cli": "^2.3.0" },
      {
        "tauri:dev": "cargo tauri dev",
        "tauri:build": "cargo tauri build",
        "tauri:build:debug": "cargo tauri build --debug",
        "tauri:ios:build": "cargo tauri ios build",
        "tauri:android:build": "cargo tauri android build",
        "package:release": "cargo tauri build",
      },
    ),
    "spec/index.md": COUNTER_SPEC_INDEX_MD,
    "spec/counter/index.md": COUNTER_SPEC_MD,
    "crates/core/Cargo.toml": `[package]
name = "${coreName}"
version = "0.1.0"
edition = "2024"

[lints]
workspace = true

[dependencies]
${genCrateName} = { path = "gen" }
serde_json = "1"
`,
    "crates/core/src/lib.rs": buildRustCounterLibRs(genCrateName),
    "crates/core/src/bin/driver.rs": buildRustCounterDriverRs(coreName, genCrateName),
    "crates/core/tests/counter.rs": buildRustCounterTestRs(coreName),
    "src-tauri/Cargo.toml": `[package]
name = "${tauriName}"
version = "0.1.0"
edition = "2024"

[lints]
workspace = true

[build-dependencies]
tauri-build = { version = "2", features = [] }

[dependencies]
${coreName} = { path = "../crates/core" }
serde = { version = "1", features = ["derive"] }
tauri = { version = "2", features = [] }
`,
    "src-tauri/build.rs": `#![forbid(unsafe_code)]
// spec/counter/index.md, "Story: Count up"

fn main() {
    tauri_build::build();
}
`,
    "src-tauri/tauri.conf.json": json({
      productName: plan.projectName,
      version: "0.1.0",
      identifier: `dev.vibestack.${ident}`,
      build: {
        beforeDevCommand: `pnpm --filter ${webPackageName(plan)} dev`,
        devUrl: "http://127.0.0.1:5173",
        beforeBuildCommand: `pnpm --filter ${webPackageName(plan)} build`,
        frontendDist: "../apps/web/dist",
      },
      bundle: {
        active: true,
        targets: "all",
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
    "src-tauri/src/lib.rs": `#![forbid(unsafe_code)]
// spec/counter/index.md, "Story: Count up"

use ${coreName}::{Counter, CounterService};

#[tauri::command]
pub fn get_counter(service: tauri::State<'_, CounterService>) -> Result<Counter, String> {
    service.state().map_err(|err| format!("{err:?}"))
}

#[tauri::command]
pub fn increment_counter(
    amount: i64,
    service: tauri::State<'_, CounterService>,
) -> Result<Counter, String> {
    service.increment(amount).map_err(|err| format!("{err:?}"))
}

#[tauri::command]
pub fn reset_counter(service: tauri::State<'_, CounterService>) -> Result<Counter, String> {
    service.reset().map_err(|err| format!("{err:?}"))
}

pub fn run() -> tauri::Result<()> {
    tauri::Builder::default()
        .manage(CounterService::new())
        .invoke_handler(tauri::generate_handler![
            get_counter,
            increment_counter,
            reset_counter
        ])
        .run(tauri::generate_context!())
}
`,
    "src-tauri/src/main.rs": `#![forbid(unsafe_code)]
// spec/counter/index.md, "Story: Count up"

fn main() -> tauri::Result<()> {
    ${tauriName}::run()
}
`,
    "apps/web/package.json": reactWebPackageJson(plan),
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
