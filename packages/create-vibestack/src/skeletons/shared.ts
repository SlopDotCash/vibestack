import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { evmInstallArgs, VIBESTACK_LATEST_URL, vibestackPackageSpec, workspacePackagePrefix, type ScaffoldPlan } from "../plan.ts";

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

export const TOOL_OVERRIDES = {
  "@informalsystems/quint>tar": "8.1.12",
  "@ts-morph/common>minimatch": "11.0.22",
  "vibestack@0.7.1>vite": "8.3.8",
};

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
    pnpm: { overrides: TOOL_OVERRIDES },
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

\`\`\`rules
Record Counter has value of integer.
Value initial of Counter equals { value set to 0 }.
Value amountValues equals Set(1, 2).
\`\`\`

### Increment adds a positive amount only when the total stays at or below 9,007,199,254,740,991 and reset returns to zero

\`\`\`rules
Check canIncrement(c of Counter, amount of integer) when amount is greater than 0 and c.value is at most 9007199254740991 minus amount.
Compute increment(c of Counter, amount of integer) returning Counter using { value set to c.value plus amount }.

Check canReset(c of Counter) when c.value is greater than 0.
Compute reset(c of Counter) returning Counter using { value set to 0 }.
\`\`\`

### The counter is never negative

\`\`\`rules
Check alwaysNonNegative(c of Counter) when c.value is at least 0.
\`\`\`

### The counter can reach at least two

\`\`\`rules
Check sometimesReachedTwo(c of Counter) when c.value is at least 2.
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

export interface EvmWorkflowConfig {
  readonly contractsDir: string;
}

export interface CheckWorkflowOptions {
  readonly node: boolean;
  readonly vibestackVersion?: string;
  readonly bombadil?: boolean;
  readonly ignoreScripts?: boolean;
  readonly evm?: EvmWorkflowConfig;
  readonly extraSpecCachePaths?: readonly string[];
  readonly runCommand?: string;
  /** Commands run after the tools are installed and before `pnpm check --frozen`. */
  readonly beforeCheck?: readonly string[];
  readonly afterCheck?: readonly string[];
}

function resolveCiVibestackSpec(version: string | undefined): { readonly spec: string; readonly cacheTag: string } {
  const raw = version?.trim() ?? "";
  if (raw.length === 0 || /^(?:file|link|portal|workspace):/i.test(raw) || raw.startsWith(".") || raw.startsWith("/")) {
    return { spec: VIBESTACK_LATEST_URL, cacheTag: "latest" };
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
  if (options.evm) {
    specKeyPatterns.push(`${options.evm.contractsDir}/foundry.toml`);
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
          key: foundry-v1.7.1-\${{ runner.os }}-\${{ runner.arch }}-\${{ hashFiles('${foundryToml}') }}
          restore-keys: |
            foundry-v1.7.1-\${{ runner.os }}-\${{ runner.arch }}-`,
      `      - id: check-foundry
        if: steps.foundry-cache.outputs.cache-hit == 'true'
        run: |
          for tool in forge anvil cast; do
            if ! "$HOME/.foundry/bin/$tool" --version | grep -Fx "$tool Version: 1.7.1"; then
              echo "installed=false" >> "$GITHUB_OUTPUT"
              exit 0
            fi
          done
          echo "$HOME/.foundry/bin" >> "$GITHUB_PATH"
          echo "installed=true" >> "$GITHUB_OUTPUT"`,
      `      - if: steps.foundry-cache.outputs.cache-hit != 'true' || steps.check-foundry.outputs.installed != 'true'
        uses: foundry-rs/foundry-toolchain@v1
        with:
          version: v1.7.1
          cache: false`,
      `      - run: forge ${evmInstallArgs(`"$PWD/${options.evm.contractsDir}"`).join(" ")}`,
    );
  }

  const formalKey = options.node
    ? "vibestack-formal-ts-${{ runner.os }}-${{ runner.arch }}-${{ hashFiles('pnpm-lock.yaml', 'package.json') }}"
    : `vibestack-formal-ts-\${{ runner.os }}-\${{ runner.arch }}-${cliInfo!.cacheTag}-\${{ hashFiles('vibestack.json') }}`;

  steps.push(
    `      - uses: actions/cache@v6
        continue-on-error: true
        with:
          path: ~/.cache/vibestack
          key: ${formalKey}
          restore-keys: vibestack-formal-ts-\${{ runner.os }}-\${{ runner.arch }}-`,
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
      steps.push(
        "      - run: pnpm exec vibestack doctor --install",
        ...(options.beforeCheck ?? []).map((command) => `      - run: ${command}`),
        "      - run: pnpm check --frozen",
        ...(options.afterCheck ?? []).map((command) => `      - run: ${command}`),
      );
    }
  } else {
    steps.push(
      "      - run: vibestack doctor --install",
      "      - run: vibestack check --frozen",
    );
  }

  if (!options.runCommand) {
    steps.push(`      - run: ${options.node ? "pnpm exec " : ""}vibestack qa run --summary`);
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
    steps:
${steps.join("\n")}
`;
}
