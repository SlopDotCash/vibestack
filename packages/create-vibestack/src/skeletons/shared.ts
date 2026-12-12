import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { vibestackPackageSpec, workspacePackagePrefix, type ScaffoldPlan } from "../plan.ts";

export function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function updateTextFile(filePath: string, transform: (content: string) => string): void {
  if (!fs.existsSync(filePath)) return;
  const current = fs.readFileSync(filePath, "utf8");
  const updated = transform(current);
  if (updated !== current) fs.writeFileSync(filePath, updated);
}

export function stripWorkspaceCatalogKeys(workspacePath: string, keys: readonly string[]): void {
  const keySet = new Set(keys);
  updateTextFile(workspacePath, (current) => {
    let inCatalog = false;
    return current
      .split("\n")
      .filter((rawLine) => {
        const line = rawLine.replace(/\r$/, "");
        if (/^catalog\s*:\s*(?:#.*)?$/.test(line)) {
          inCatalog = true;
          return true;
        }
        if (!inCatalog) return true;
        if (/^\S/.test(line)) {
          inCatalog = false;
          return true;
        }
        const match = /^\s+(?:"([^"]+)"|'([^']+)'|([^:\s#]+))\s*:/.exec(line);
        const key = match?.[1] ?? match?.[2] ?? match?.[3];
        return key === undefined || !keySet.has(key);
      })
      .join("\n");
  });
}

export function stripTurboReferences(
  turboPath: string,
  options: {
    readonly removeTasks?: readonly string[];
    readonly removeInputs?: readonly string[];
    readonly removeDependsOn?: readonly string[];
    readonly removeGlobalEnv?: readonly string[];
  },
): void {
  if (!fs.existsSync(turboPath)) return;
  const parsed: unknown = JSON.parse(fs.readFileSync(turboPath, "utf8"));
  if (!isPlainRecord(parsed)) return;
  if (options.removeGlobalEnv && Array.isArray(parsed.globalPassThroughEnv)) {
    const dropEnv = new Set(options.removeGlobalEnv);
    parsed.globalPassThroughEnv = parsed.globalPassThroughEnv.filter(
      (entry) => typeof entry !== "string" || !dropEnv.has(entry),
    );
  }
  if (isPlainRecord(parsed.tasks)) {
    for (const taskName of options.removeTasks ?? []) delete parsed.tasks[taskName];
    const dropInputs = new Set(options.removeInputs ?? []);
    const dropDeps = new Set(options.removeDependsOn ?? []);
    for (const task of Object.values(parsed.tasks)) {
      if (!isPlainRecord(task)) continue;
      if (dropInputs.size > 0 && Array.isArray(task.inputs)) {
        task.inputs = task.inputs.filter((entry) => typeof entry !== "string" || !dropInputs.has(entry));
      }
      if (dropDeps.size > 0 && Array.isArray(task.dependsOn)) {
        task.dependsOn = task.dependsOn.filter((entry) => typeof entry !== "string" || !dropDeps.has(entry));
      }
    }
  }
  fs.writeFileSync(turboPath, `${JSON.stringify(parsed, null, 2)}\n`);
}

export function stripPackageJsonEntries(
  pkgPath: string,
  depKeys: readonly string[],
  scriptKeys: readonly string[] = [],
): void {
  if (!fs.existsSync(pkgPath)) return;
  const parsed: unknown = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  if (!isPlainRecord(parsed)) return;
  for (const field of ["dependencies", "devDependencies"] as const) {
    const group = parsed[field];
    if (!isPlainRecord(group)) continue;
    for (const key of depKeys) delete group[key];
  }
  if (scriptKeys.length > 0 && isPlainRecord(parsed.scripts)) {
    for (const key of scriptKeys) delete parsed.scripts[key];
  }
  fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`);
}

export function webOwnerEntry(runtime: ScaffoldPlan["runtime"]) {
  return {
    dir: "apps/web",
    lang: "ts" as const,
    runtime,
    faces: { effect: runtime === "effect", store: runtime === "plain", react: true },
  };
}

export function webPackageName(plan: ScaffoldPlan): string {
  return `${workspacePackagePrefix(plan)}web`;
}

export function polyglotRootPackageJson(
  plan: ScaffoldPlan,
  extraDevDependencies: Readonly<Record<string, string>> = {},
  extraScripts: Readonly<Record<string, string>> = {},
): string {
  return json({
    name: plan.projectName,
    private: true,
    type: "module",
    engines: { node: ">=26" },
    packageManager: "pnpm@10.24.0",
    scripts: {
      dev: `pnpm --filter ${webPackageName(plan)} dev`,
      ...extraScripts,
      check: "spec check",
      gen: "spec gen",
      accept: "spec accept",
      studio: "spec studio --open",
      postinstall: "vibestack link",
    },
    devDependencies: {
      ...extraDevDependencies,
      typescript: "^6.0.3",
      vibestack: plan.vibestackVersion,
    },
  });
}

export const REACT_VITE_CONFIG = `import react from "@vitejs/plugin-react";
import { vibestackVite } from "vibestack/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), ...vibestackVite({ vibelangHmr: false, tokens: false, mobile: false })],
});
`;

export function reactWebPackageJson(
  plan: ScaffoldPlan,
  extraDependencies: Readonly<Record<string, string>> = {},
): string {
  return json({
    name: webPackageName(plan),
    version: "0.1.0",
    private: true,
    type: "module",
    scripts: {
      dev: "vite",
      build: "vite build",
      typecheck: "tsc --noEmit -p tsconfig.json",
      test: "vitest run",
    },
    dependencies: {
      ...extraDependencies,
      react: "^19.3.1",
      "react-dom": "^19.3.1",
    },
    devDependencies: {
      "@types/node": "^26.6.6",
      "@types/react": "^19.3.0",
      "@types/react-dom": "^19.3.0",
      "@vitejs/plugin-react": "^6.3.0",
      typescript: "^6.0.3",
      vibestack: plan.vibestackVersion,
      vite: "8.3.5",
      vitest: "5.1.0",
    },
  });
}

export function writeFiles(root: string, files: Readonly<Record<string, string>>): void {
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(root, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content);
  }
}

export function json(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

export function toIdent(projectName: string): string {
  const cleaned = projectName.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").toLowerCase();
  if (!cleaned) return "app";
  return /^[a-z]/.test(cleaned) ? cleaned : `app_${cleaned}`;
}

export function toPascal(name: string): string {
  const parts = name.split(/[^a-zA-Z0-9]+/).filter((part) => part.length > 0);
  if (parts.length === 0) return "App";
  const joined = parts.map((p) => p[0]!.toUpperCase() + p.slice(1)).join("");
  return /^[A-Za-z]/.test(joined) ? joined : `App${joined}`;
}

export const COUNTER_SPEC_MD = `# Counter

A minimal verified counter machine.

## Story: Count up

> As a user, I want to increment a counter and reset it back to zero so I can track a total reliably.

### A counter starts at zero and cannot go negative

\`\`\`quint
type Counter = { value: int }
pure val initial: Counter = { value: 0 }
pure val amountValues = Set(1, 2)
\`\`\`

### Increment adds a positive amount only when the total stays at or below 9,007,199,254,740,991 and reset returns to zero

\`\`\`quint
pure def canIncrement(c: Counter, amount: int): bool = amount > 0 and c.value <= 9007199254740991 - amount
pure def increment(c: Counter, amount: int): Counter = { value: c.value + amount }

pure def canReset(c: Counter): bool = c.value > 0
pure def reset(c: Counter): Counter = { value: 0 }
\`\`\`

### The counter is never negative

\`\`\`quint
pure def alwaysNonNegative(c: Counter): bool = c.value >= 0
\`\`\`

### The counter can reach at least two

\`\`\`quint
pure def sometimesReachedTwo(c: Counter): bool = c.value >= 2
\`\`\`
`;

export const COUNTER_SPEC_INDEX_MD = `# Product

What this product must do, area by area.

- [Counter](./counter/)
`;

export const DEFAULT_GITIGNORE = `node_modules/
dist/
gen/
.cache/
.spec-cache/
.studio/
.lemmascript/
_apalache-out/
coverage/
**/__traces__/bombadil/
.env
.env.*
!.env.example
.DS_Store
`;

export const PYTHON_GITIGNORE = `.venv/
__pycache__/
*.pyc
*.pyo
*.egg-info/
.pytest_cache/
.ruff_cache/
.mypy_cache/
.ty_cache/
.hypothesis/
.coverage
.coverage.*
build/
`;

export const TS_ESLINT_CONFIG_JS = `import js from "@eslint/js";
import tseslint from "typescript-eslint";
import { vibestackConfig } from "vibestack/eslint";

export default vibestackConfig({
  root: import.meta.dirname,
  uiPackage: "",
  plugins: { js, tseslint },
});
`;

export function buildBaseTsconfig(options: { readonly jsx?: boolean; readonly include?: readonly string[] } = {}): string {
  return json({
    compilerOptions: {
      target: "es2023",
      module: "esnext",
      moduleResolution: "bundler",
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      erasableSyntaxOnly: true,
      allowImportingTsExtensions: true,
      ...(options.jsx !== false ? { jsx: "react-jsx" } : {}),
      types: ["node"],
    },
    ...(options.include ? { include: options.include } : {}),
  });
}

export const BASE_TSCONFIG = buildBaseTsconfig({ jsx: true });

export interface RustWorkflowConfig {
  readonly targetDirs: readonly string[];
  readonly modelDir?: "apps/api";
}

export interface PythonWorkflowConfig {
  readonly dir: string;
}

export interface EvmWorkflowConfig {
  readonly contractsDir: string;
  readonly halmos?: boolean;
}

export interface SolanaWorkflowConfig {
  readonly anchorToml: string;
}

export interface CheckWorkflowOptions {
  readonly node: boolean;
  readonly vibestackVersion?: string;
  readonly bombadil?: boolean;
  readonly ignoreScripts?: boolean;
  readonly rust?: RustWorkflowConfig;
  readonly python?: PythonWorkflowConfig;
  readonly evm?: EvmWorkflowConfig;
  readonly solana?: SolanaWorkflowConfig;
  readonly extraSpecCachePaths?: readonly string[];
  readonly runCommand?: string;
  /** Commands run after the tools are installed and before `pnpm check --frozen`. */
  readonly beforeCheck?: readonly string[];
  readonly afterCheck?: readonly string[];
}

const VIBESTACK_LATEST_TARBALL = "https://github.com/lalalune/vibestack/releases/latest/download/vibestack.tgz";

function resolveCiVibestackSpec(version: string | undefined): { readonly spec: string; readonly cacheTag: string } {
  const raw = version?.trim() ?? "";
  if (raw.length === 0 || /^(?:file|link|workspace):/i.test(raw) || raw.startsWith(".") || raw.startsWith("/")) {
    return { spec: VIBESTACK_LATEST_TARBALL, cacheTag: "latest" };
  }
  if (/^https?:\/\//i.test(raw)) {
    const versionMatch = /\/v(\d+[0-9A-Za-z._-]*)\//.exec(raw);
    const cacheTag = versionMatch?.[1] ? `v${versionMatch[1]}` : "tarball";
    return { spec: raw, cacheTag };
  }
  const spec = vibestackPackageSpec(raw);
  const cacheTag = raw.replace(/[^0-9A-Za-z._-]+/g, "-") || "latest";
  return { spec, cacheTag };
}

function formatIndentedPaths(paths: readonly string[], indent: string): string {
  return paths.map((entry) => `${indent}${entry}`).join("\n");
}

function formatHashFiles(patterns: readonly string[]): string {
  return patterns.map((pattern) => `'${pattern}'`).join(", ");
}

function formatRustSetupSteps(rust: RustWorkflowConfig): string[] {
  const cargoPaths = [
    "~/.cargo/registry/index",
    "~/.cargo/registry/cache",
    "~/.cargo/git/db",
    ...rust.targetDirs,
  ];
  return [
    `      - uses: dtolnay/rust-toolchain@stable
        with:
          components: clippy, rustfmt`,
    `      - uses: taiki-e/install-action@v2
        with:
          tool: nextest, sccache, cargo-deny`,
    `      - id: rust-cache
        run: |
          echo "SCCACHE_DIR=$HOME/.cache/sccache" >> "$GITHUB_ENV"
          {
            echo "compiler=$(rustc -vV | sha256sum | cut -c1-16)"
            echo "dependencies=\${{ hashFiles('**/Cargo.lock', '**/Cargo.toml', '**/rust-toolchain.toml') }}"
            jq -r '
              .defaults.lang as $default |
              if any(.. | objects; .verify == "kani") then "kani=configured"
              elif (.stages.verify // .defaults.stages.verify) == null and
                ${rust.modelDir ? "" : '.defaults.lang == "rust" and (.spec.owners | length) == 1 and '}any(.spec.owners[] | objects;
                  .dir == "${rust.modelDir ?? "."}" and (.lang // $default) == "rust" and (.stages.verify // .verify) == null)
              then "kani=generated"
              else "kani=none" end
            ' vibestack.json
          } >> "$GITHUB_OUTPUT"`,
    `      - id: kani-cache
        if: steps.rust-cache.outputs.kani != 'none'
        continue-on-error: true
        uses: actions/cache@v6
        with:
          path: |
            ~/.cargo/bin/kani
            ~/.cargo/bin/cargo-kani
            ~/.kani/kani-0.68.0
            ~/.rustup/toolchains/nightly-2026-08-21-*
          key: kani-\${{ runner.os }}-\${{ runner.arch }}-0.68.0`,
    `      - name: Install Kani
        if: steps.rust-cache.outputs.kani != 'none' && steps.kani-cache.outputs.cache-hit != 'true'
        run: |
          env -u RUSTC_WRAPPER cargo install --locked --version 0.68.0 kani-verifier
          rustup set profile minimal
          cargo kani setup`,
    `      - uses: actions/cache@v6
        continue-on-error: true
        with:
          path: ~/.cache/sccache
          key: sccache-\${{ runner.os }}-\${{ runner.arch }}-\${{ steps.rust-cache.outputs.compiler }}-\${{ steps.rust-cache.outputs.dependencies }}
          restore-keys: |
            sccache-\${{ runner.os }}-\${{ runner.arch }}-\${{ steps.rust-cache.outputs.compiler }}-`,
    `      - uses: actions/cache@v6
        continue-on-error: true
        with:
          path: |
${formatIndentedPaths(cargoPaths, "            ")}
          key: cargo-\${{ runner.os }}-\${{ runner.arch }}-\${{ steps.rust-cache.outputs.compiler }}-\${{ steps.rust-cache.outputs.dependencies }}
          restore-keys: |
            cargo-\${{ runner.os }}-\${{ runner.arch }}-\${{ steps.rust-cache.outputs.compiler }}-`,
  ];
}

function formatPythonSyncStep(python: PythonWorkflowConfig): string {
  const lockPath = python.dir === "." ? "uv.lock" : `${python.dir}/uv.lock`;
  const bin = `${python.dir}/.venv/bin`;
  const syncPrefix = python.dir === "." ? "uv sync" : `uv sync --directory ${python.dir}`;
  return `      - name: Sync Python dependencies
        run: |
          if [ -f ${lockPath} ]; then
            ${syncPrefix} --frozen
          else
            ${syncPrefix}
          fi
          if [[ ! -x ${bin}/crosshair ]] && jq -e 'any(.. | objects; .verify == "crosshair")' vibestack.json >/dev/null; then
            uv pip install --python ${bin}/python crosshair-tool==0.0.118
          fi`;
}

function formatBrowserSetupSteps(): string[] {
  const version = "0.7.10";
  return [
    `      - uses: actions/cache@v6
        continue-on-error: true
        with:
          path: |
            node_modules/@antithesishq/bombadil
            node_modules/.bin/bombadil
          key: bombadil-\${{ runner.os }}-\${{ runner.arch }}-${version}`,
    `      - name: Prepare browser exploration
        run: |
          chrome=$(command -v google-chrome || command -v chromium || command -v chromium-browser) ||
            { echo "::error::Install Chrome or Chromium to run the Bombadil browser checks"; exit 1; }
          "$chrome" --version
          echo "CHROME=$chrome" >> "$GITHUB_ENV"
          test -x node_modules/.bin/bombadil ||
            npm install --prefix "$GITHUB_WORKSPACE" --no-save --no-package-lock --ignore-scripts --no-audit --no-fund --prefer-offline @antithesishq/bombadil@${version}
          node_modules/.bin/bombadil --version
          echo "$GITHUB_WORKSPACE/node_modules/.bin" >> "$GITHUB_PATH"`,
  ];
}

export function baseCheckWorkflow(optionsOrCommand?: string | CheckWorkflowOptions): string {
  const options: CheckWorkflowOptions = typeof optionsOrCommand === "string"
    ? { node: true, ignoreScripts: true, runCommand: optionsOrCommand }
    : optionsOrCommand ?? { node: true, ignoreScripts: true };

  const cliInfo = options.node ? undefined : resolveCiVibestackSpec(options.vibestackVersion);

  const envLines: string[] = [];
  if (options.rust) {
    envLines.push('      CARGO_INCREMENTAL: "0"');
    envLines.push("      CARGO_TERM_COLOR: always");
    envLines.push("      RUSTC_WRAPPER: sccache");
    envLines.push('      CARGO_PROFILE_DEV_DEBUG: "0"');
  }
  if (options.python) {
    const pycache = options.python.dir === "."
      ? ".spec-cache/pycache"
      : "${{ github.workspace }}/.spec-cache/pycache";
    envLines.push(`      PYTHONPYCACHEPREFIX: ${pycache}`);
  }

  const specCachePaths = [
    ...[".spec-cache", ...(options.extraSpecCachePaths ?? [])].flatMap((dir) =>
      dir.endsWith(".spec-cache") ? [`${dir}/*.json.zst`, `${dir}/*.json.gz`] : [dir]),
    ".cache/qa/receipts.json",
    ".cache/qa/index.json",
    ...(options.node ? [".turbo/cache"] : []),
  ];

  const specKeyPatterns: string[] = [];
  if (options.node) {
    specKeyPatterns.push("pnpm-lock.yaml", ".nvmrc");
  }
  if (options.rust) {
    specKeyPatterns.push("**/Cargo.lock", "**/Cargo.toml", "**/rust-toolchain.toml");
  }
  if (options.python) {
    specKeyPatterns.push("**/uv.lock", "**/pyproject.toml");
  }
  if (options.evm) {
    specKeyPatterns.push(`${options.evm.contractsDir}/foundry.toml`);
  }
  if (options.solana) {
    specKeyPatterns.push(options.solana.anchorToml);
  }
  specKeyPatterns.push("vibestack.json");
  const specHashExpr = `\${{ hashFiles(${formatHashFiles(specKeyPatterns)}) }}`;

  const steps: string[] = [
    "      - uses: actions/checkout@v7",
  ];

  if (options.node) {
    steps.push(
      "      - uses: pnpm/action-setup@v6",
      `      - uses: actions/setup-node@v7
        with:
          node-version-file: .nvmrc
          cache: pnpm`,
    );
  } else {
    const { spec, cacheTag } = cliInfo!;
    const pinned = /^v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(cacheTag);
    const source = createHash("sha256").update(spec).digest("hex").slice(0, 20);
    steps.push(
      `      - uses: actions/setup-node@v7
        with:
          node-version: "26"`,
      `      - id: vibestack-cli-cache
        continue-on-error: true
        uses: actions/cache@v6
        with:
          path: ${pinned ? "~/.local/vibestack-cli" : "~/.npm/_cacache"}
          key: vibestack-cli-\${{ runner.os }}-\${{ runner.arch }}-${cacheTag}-${source}`,
      `      - name: Install Vibestack CLI
        env:
          CLI_SOURCE: ${JSON.stringify(spec)}
        run: |
          ${pinned ? 'test -x "$HOME/.local/vibestack-cli/bin/vibestack" || ' : ""}npm install --global --prefix "$HOME/.local/vibestack-cli" ${pinned ? "" : "--prefer-online "}"$CLI_SOURCE"
          echo "$HOME/.local/vibestack-cli/bin" >> "$GITHUB_PATH"`,
    );
    if (options.bombadil) steps.push(...formatBrowserSetupSteps());
  }

  if (options.rust) steps.push(...formatRustSetupSteps(options.rust));

  if (options.python) {
    steps.push(
      `      - uses: astral-sh/setup-uv@v6
        with:
          enable-cache: true
          cache-dependency-glob: |
            **/pyproject.toml
            **/uv.lock`,
    );
  } else if (options.evm?.halmos) {
    steps.push(
      `      - uses: astral-sh/setup-uv@v6
        with:
          enable-cache: true`,
      `      - name: Install Halmos
        run: |
          echo "$HOME/.local/bin" >> "$GITHUB_PATH"
          command -v halmos >/dev/null 2>&1 || uv tool install halmos`,
    );
  }

  if (options.evm) {
    const foundryToml = `${options.evm.contractsDir}/foundry.toml`;
    steps.push(
      `      - id: foundry-cache
        continue-on-error: true
        uses: actions/cache@v6
        with:
          path: |
            ~/.foundry
            ~/.local/share/svm
          key: foundry-\${{ runner.os }}-\${{ runner.arch }}-\${{ hashFiles('${foundryToml}') }}
          restore-keys: |
            foundry-\${{ runner.os }}-\${{ runner.arch }}-`,
      `      - if: steps.foundry-cache.outputs.cache-hit != 'true'
        uses: foundry-rs/foundry-toolchain@v1
        with:
          cache: false`,
      `      - name: Add Foundry to PATH
        if: steps.foundry-cache.outputs.cache-hit == 'true'
        run: echo "$HOME/.foundry/bin" >> "$GITHUB_PATH"`,
    );
  }

  if (options.solana) {
    steps.push(
      `      - uses: actions/cache@v6
        continue-on-error: true
        with:
          path: |
            ~/.local/share/solana
            ~/.avm
          key: solana-\${{ runner.os }}-\${{ runner.arch }}-\${{ hashFiles('${options.solana.anchorToml}') }}
          restore-keys: |
            solana-\${{ runner.os }}-\${{ runner.arch }}-`,
      `      - name: Configure Solana toolchain path
        run: |
          for dir in "$HOME/.local/share/solana/install/active_release/bin" "$HOME/.avm/bin"; do
            if [ -d "$dir" ]; then
              echo "$dir" >> "$GITHUB_PATH"
            fi
          done`,
    );
  }

  const formalKey = options.node
    ? "vibestack-formal-${{ runner.os }}-${{ runner.arch }}-${{ hashFiles('pnpm-lock.yaml', 'package.json') }}"
    : `vibestack-formal-\${{ runner.os }}-\${{ runner.arch }}-${cliInfo!.cacheTag}-\${{ hashFiles('vibestack.json') }}`;

  steps.push(
    `      - uses: actions/cache@v6
        continue-on-error: true
        with:
          path: |
            ~/.cache/vibestack
            ~/.quint
          key: ${formalKey}
          restore-keys: vibestack-formal-\${{ runner.os }}-\${{ runner.arch }}-`,
    `      - id: spec-cache
        continue-on-error: true
        uses: actions/cache/restore@v6
        with:
          path: |
${formatIndentedPaths(specCachePaths, "            ")}
          key: spec-cache-\${{ runner.os }}-\${{ runner.arch }}-${specHashExpr}-\${{ github.sha }}
          restore-keys: |
            spec-cache-\${{ runner.os }}-\${{ runner.arch }}-${specHashExpr}-
            spec-cache-\${{ runner.os }}-\${{ runner.arch }}-`,
  );

  if (options.node) {
    if (options.runCommand) {
      steps.push(`      - run: ${options.runCommand}`);
    } else {
      const installCmd = options.ignoreScripts === false
        ? "pnpm install --frozen-lockfile"
        : "pnpm install --frozen-lockfile --ignore-scripts";
      steps.push(`      - run: ${installCmd} --prefer-offline`);
      if (options.python) steps.push(formatPythonSyncStep(options.python));
      steps.push(
        "      - run: pnpm exec vibestack doctor --install",
        ...(options.beforeCheck ?? []).map((command) => `      - run: ${command}`),
        "      - run: pnpm check --frozen",
        ...(options.afterCheck ?? []).map((command) => `      - run: ${command}`),
      );
    }
  } else {
    if (options.python) steps.push(formatPythonSyncStep(options.python));
    steps.push(
      "      - run: vibestack doctor --install",
      "      - run: vibestack check --frozen",
    );
  }

  if (!options.runCommand) {
    steps.push(`      - run: ${options.node ? "pnpm exec " : ""}vibestack qa run --summary`);
  }

  if (options.rust) {
    steps.push(`      - name: Prove the generated Rust model
        if: steps.rust-cache.outputs.kani == 'generated'
        working-directory: ${options.rust.modelDir ?? "."}
        shell: bash
        run: |
          expected=$(grep -rhE --include='*.rs' '^[[:space:]]*#\\[kani::proof\\][[:space:]]*$' gen/src | wc -l | tr -d '[:space:]') ||
            { echo "::error::No generated Kani proof harness found"; exit 1; }
          (( expected > 0 )) || { echo "::error::No generated Kani proof harness found"; exit 1; }
          report=$(mktemp)
          sha256sum Cargo.lock > "$report.lock"
          cargo tree --locked --depth 0 --manifest-path gen/Cargo.toml
          cargo kani --manifest-path gen/Cargo.toml --output-format terse 2>&1 | tee "$report"
          sha256sum --check "$report.lock"
          grep -Fxq "Complete - $expected successfully verified harnesses, 0 failures, $expected total." "$report" ||
            { echo "::error::Kani did not verify all $expected generated harnesses"; exit 1; }`);
  }

  steps.push(
    `      - if: >-
          success() && steps.spec-cache.outputs.cache-primary-key != '' && steps.spec-cache.outputs.cache-hit != 'true' &&
          (github.event_name == 'pull_request' || (github.event_name == 'push' && github.ref == format('refs/heads/{0}', github.event.repository.default_branch)))
        continue-on-error: true
        uses: actions/cache/save@v6
        with:
          path: |
${formatIndentedPaths(specCachePaths, "            ")}
          key: \${{ steps.spec-cache.outputs.cache-primary-key }}`,
  );

  const envBlock = envLines.length > 0 ? `    env:\n${envLines.join("\n")}\n` : "";

  return `name: check

on:
  push:
    branches: [main]
  pull_request:

concurrency:
  group: check-\${{ github.workflow }}-\${{ github.event.pull_request.number || github.ref }}
  cancel-in-progress: \${{ github.event_name == 'pull_request' }}

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: 45
${envBlock}    steps:
${steps.join("\n")}
`;
}
