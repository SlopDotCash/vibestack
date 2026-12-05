import fs from "node:fs";
import path from "node:path";
import type { ScaffoldPlan } from "../plan.ts";

export function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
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
      dev: "pnpm --filter @repo/web dev",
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

export function reactWebPackageJson(
  vibestackVersion: string,
  extraDependencies: Readonly<Record<string, string>> = {},
): string {
  return json({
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
      vibestack: vibestackVersion,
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

### Increment adds a positive amount and reset returns to zero

\`\`\`quint
pure def canIncrement(c: Counter, amount: int): bool = amount > 0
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
.turbo/
.vibestack-cap-dev.json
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

export const BASE_TSCONFIG = json({
  compilerOptions: {
    target: "es2023",
    module: "esnext",
    moduleResolution: "bundler",
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    erasableSyntaxOnly: true,
    allowImportingTsExtensions: true,
    jsx: "react-jsx",
    types: ["node"],
  },
});

export function baseCheckWorkflow(runCommand: string): string {
  return `name: Check
on:
  push:
    branches: [main]
  pull_request:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version-file: .nvmrc
      - run: ${runCommand}
`;
}
