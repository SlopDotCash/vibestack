import { execFile, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { JsxEmit, ModuleKind, ScriptTarget, transpileModule } from "typescript";
import { describe, expect, test } from "vitest";
import { loadEverythingDevShellFixture } from "./everything-dev-fixture.ts";
import { normalizeVersionSpec } from "../src/plan.ts";
import { baseCheckWorkflow } from "../src/skeletons/shared.ts";
import { copyDirectory } from "../src/compose.ts";

const cliPath = path.resolve(import.meta.dirname, "..", "dist", "cli.js");
const repoRoot = path.resolve(import.meta.dirname, "..", "..", "..");

const expectedToolOverrides = {
  "@informalsystems/quint>tar": "8.1.12",
  "@ts-morph/common>minimatch": "11.0.22",
  "vibestack@0.7.1>vite": "8.3.8",
};

const gitIdentity = {
  GIT_CONFIG_GLOBAL: os.devNull,
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: "Tester",
  GIT_AUTHOR_EMAIL: "tester@example.com",
  GIT_COMMITTER_NAME: "Tester",
  GIT_COMMITTER_EMAIL: "tester@example.com",
};

async function withTempDir<T>(run: (dir: string) => T | Promise<T>): Promise<T> {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "create-vibestack-targets-")));
  try {
    return await run(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function runNode(args: string[], cwd: string, env: Readonly<Record<string, string>> = {}): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(
      process.execPath,
      args,
      { cwd, encoding: "utf8", env: { ...process.env, ...gitIdentity, ...env } },
      (err, stdout) => (err ? reject(err) : resolve(stdout)),
    );
  });
}

function runCli(args: string[], cwd: string): Promise<string> {
  return runNode([cliPath, ...args], cwd);
}

function generate(root: string) {
  return runNode([path.join(repoRoot, "packages/vibestack/src/spec.ts"), "gen"], root);
}

function probeDriver(cwd: string, script: string, requests: readonly object[]) {
  const result = spawnSync(process.execPath, [script], {
    cwd, encoding: "utf8", timeout: 15_000,
    env: { ...process.env, ANVIL_RPC_URL: "" },
    input: requests.map((request) => JSON.stringify(request)).join("\n") + "\n",
  });
  expect(result.error).toBeUndefined();
  expect(result.signal).toBeNull();
  return result;
}

function readJson(filePath: string): Record<string, unknown> {
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as Record<string, unknown>;
}

function assertValidCachedWorkflow(targetDir: string, options: { readonly node: boolean }): string {
  const workflowPath = path.join(targetDir, ".github/workflows/check.yml");
  expect(fs.existsSync(workflowPath), `missing .github/workflows/check.yml in ${targetDir}`).toBe(true);
  return validateWorkflow(fs.readFileSync(workflowPath, "utf8"), options);
}

function validateWorkflow(yaml: string, options: { readonly node: boolean }): string {

  // Basic YAML hygiene: no tabs, balanced GitHub Actions expressions, required top-level keys.
  expect(yaml).not.toContain("\t");
  const openExpr = (yaml.match(/\$\{\{/g) ?? []).length;
  const closeExpr = (yaml.match(/\}\}/g) ?? []).length;
  expect(openExpr).toBe(closeExpr);
  expect(openExpr).toBeGreaterThan(0);

  for (const key of ["name: check", "on:", "concurrency:", "permissions:", "jobs:", "  check:", "    steps:"]) {
    expect(yaml).toContain(key);
  }
  expect(yaml).toContain("cancel-in-progress: ${{ github.event_name == 'pull_request' }}");
  expect(yaml).toContain("actions/checkout@v7");
  expect(yaml).toContain("actions/setup-node@v7");
  expect(yaml).toContain("actions/cache@v6");
  expect(yaml).toContain("actions/cache/restore@v6");
  expect(yaml).toContain("actions/cache/save@v6");
  for (const step of yaml.split(/^ {6}- /m)) {
    if (step.includes("uses: actions/cache")) expect(step).toContain("continue-on-error: true");
    if (step.includes("check --frozen")) expect(step).not.toContain("continue-on-error: true");
  }
  expect(yaml).not.toContain("actions/upload-artifact");
  expect(yaml).not.toMatch(/actions\/(?:checkout|setup-node|cache)@v[1-4]\b/);

  // Formal tools + spec/QA caches present on every target.
  expect(yaml).toContain("~/.cache/vibestack");
  expect(yaml).toContain("key: vibestack-formal-ts-");
  expect(yaml).toContain("restore-keys: vibestack-formal-ts-");
  expect(yaml).not.toContain("~/.quint");
  expect(yaml).toContain(".spec-cache/*.json.zst");
  expect(yaml).toContain(".spec-cache/*.json.gz");
  expect(yaml).not.toMatch(/^ +\.spec-cache$/m);
  expect(yaml).toContain(".cache/qa/receipts.json");
  expect(yaml).toContain(".cache/qa/index.json");
  expect(yaml).toContain("key: ${{ steps.spec-cache.outputs.cache-primary-key }}");
  expect(yaml).toContain("steps.spec-cache.outputs.cache-hit != 'true' &&\n          (github.event_name == 'pull_request' ||");
  expect(yaml.includes(".turbo/cache")).toBe(options.node);

  if (options.node) {
    expect(yaml).toContain("pnpm/action-setup@v6");
    expect(yaml).toContain("node-version-file: .nvmrc");
    expect(yaml).toContain("cache: pnpm");
    expect(yaml).toContain("pnpm install --frozen-lockfile --ignore-scripts --prefer-offline");
    expect(yaml).toContain("pnpm exec vibestack doctor --install");
    expect(yaml).toContain("pnpm check --frozen");
  } else {
    expect(yaml).toContain('node-version: "26"');
    expect(yaml).toContain('echo "$HOME/.local/vibestack-cli/bin" >> "$GITHUB_PATH"');
    expect(yaml).toContain("vibestack doctor --install");
    expect(yaml).toContain("vibestack check --frozen");
    expect(yaml).not.toContain("pnpm/action-setup");
    expect(yaml).not.toContain("file:");
  }

  return yaml;
}

function checkExploration(cwd: string, workflows: string[]) {
  const { peerDependencies } = readJson(path.join(repoRoot, "packages/vibestack/package.json")) as { peerDependencies: Record<string, string> };
  const version = peerDependencies["@antithesishq/bombadil"];
  for (const workflow of workflows) {
    expect(workflow).toContain("- run: vibestack qa run --summary");
    expect(workflow).toContain(`key: bombadil-\${{ runner.os }}-\${{ runner.arch }}-${version}`);
    const prepare = workflow.match(/- name: Prepare browser exploration\n +run: \|\n((?: {10}[^\n]+\n)+)/)?.[1] ?? "";
    expect(prepare).toContain('npm install --prefix "$GITHUB_WORKSPACE" --no-save --no-package-lock');
    expect(prepare).toContain(`@antithesishq/bombadil@${version}`);
    expect(prepare).toContain("node_modules/.bin/bombadil --version");
    expect(prepare).toContain('echo "$GITHUB_WORKSPACE/node_modules/.bin" >> "$GITHUB_PATH"');
    expect(prepare).toContain('echo "CHROME=$chrome" >> "$GITHUB_ENV"');
    expect(workflow.indexOf(prepare)).toBeLessThan(workflow.indexOf("vibestack doctor --install"));
    if (process.platform !== "win32") {
      const missing = spawnSync("/bin/bash", ["-ec", prepare], { env: { PATH: cwd }, encoding: "utf8" });
      expect(missing.status).toBe(1);
      expect(missing.stdout).toContain("::error::Install Chrome or Chromium");
    }
  }
}

function checkVaultScaffold(target: string) {
  expect(readJson(path.join(target, "package.json"))).toMatchObject({ pnpm: { overrides: expectedToolOverrides } });
  expect(readJson(path.join(target, "apps/web/package.json"))).toMatchObject({ devDependencies: { vite: "8.3.8" } });
  const foundryToml = fs.readFileSync(path.join(target, "contracts/foundry.toml"), "utf8");
  expect(foundryToml).toContain('script = "script"');
  expect(foundryToml).toContain("fs_permissions");
  expect(foundryToml).toContain('extra_output_files = ["abi"]');
  expect(foundryToml).toContain("deny_warnings = true");
  expect(foundryToml).toContain("[fuzz]");
  expect(foundryToml).toContain("[invariant]");
  const deploySol = fs.readFileSync(path.join(target, "contracts/script/Deploy.s.sol"), "utf8");
  expect(deploySol).toContain("new VaultEvm(DEFAULT_OWNER)");
  expect(fs.existsSync(path.join(target, "contracts/src/gen/IVault.sol"))).toBe(true);
  expect(fs.readFileSync(path.join(target, "contracts/src/VaultEvm.sol"), "utf8")).toContain('import {IVault} from "./gen/IVault.sol";');
  const vaultTestSol = fs.readFileSync(path.join(target, "contracts/test/VaultEvm.t.sol"), "utf8");
  expect(vaultTestSol).toContain('import {VaultConformanceBase} from "./gen/VaultConformanceBase.t.sol";');
  expect(vaultTestSol).toContain("contract VaultEvmTest is VaultConformanceBase");
  expect(vaultTestSol).toContain("function deployTarget() internal override returns (IVault)");
  expect(vaultTestSol).toContain("function encodeSender(string memory role) internal pure override returns (address)");
  const evmDriver = fs.readFileSync(path.join(target, "contracts/test/drivers/vault.driver.ts"), "utf8");
  expect(evmDriver).not.toContain("ok: true");
  expect(evmDriver).not.toContain("offlineEntities");
  expect(evmDriver).not.toContain("handleOffline");
  expect(evmDriver).not.toContain("offline fallback");
  expect(evmDriver).toContain('outcome: "accepted"');
  expect(evmDriver).toContain("deployContract");
  expect(evmDriver).toContain("stateSnapshot");
  expect(evmDriver).toContain("ANVIL_RPC_URL");
  expect(readJson(path.join(target, "package.json"))).toMatchObject({
    scripts: {
      "contracts:build": "forge build --root contracts",
      "contracts:prepare": "pnpm gen && pnpm run contracts:build && pnpm --dir apps/web run gen:wagmi",
      "contracts:deploy:dry-run": "forge script contracts/script/Deploy.s.sol --root contracts --offline",
    },
  });
}

describe.concurrent("create-vibestack multi-target skeletons and overlays", () => {
  test("--lang ts --runtime plain emits gen/counter.store.ts with zero effect, zero .vibe files, eslint.config.js, vibestack/testing/vitest, and JSONL v2 driver", () => withTempDir(async (cwd) => {
    const out = await runCli(["plain-store", "--lang", "ts", "--runtime", "plain", "--with", "design-system", "--no-install"], cwd);
    expect(out).toContain("pnpm exec vibestack emulate twins --run journey-42 --json");
    const target = path.join(cwd, "plain-store");
    expect(fs.globSync("**/*.vibe*", { cwd: target })).toEqual([]);
    expect(readJson(path.join(target, "vibestack.json"))).toMatchObject({
      defaults: { lang: "ts", runtime: "plain" },
      spec: { owners: { counter: { dir: "apps/app", lang: "ts", runtime: "plain", faces: { effect: false, store: true, react: true } } } },
    });
    const rootPkg = fs.readFileSync(path.join(target, "package.json"), "utf8");
    const appPkg = fs.readFileSync(path.join(target, "apps/app/package.json"), "utf8");
    expect(readJson(path.join(target, "package.json"))).toMatchObject({
      name: "plain-store",
      pnpm: { overrides: expectedToolOverrides },
      scripts: { dev: "pnpm --filter @plain-store/app dev", test: "pnpm --filter @plain-store/app test" },
    });
    expect(readJson(path.join(target, "apps/app/package.json"))).toMatchObject({ name: "@plain-store/app", devDependencies: { vite: "8.3.8" } });
    expect(readJson(path.join(target, "packages/design-system/package.json"))).toMatchObject({ name: "@plain-store/design-system" });
    expect(fs.readFileSync(path.join(target, "pnpm-workspace.yaml"), "utf8")).toContain("packages:\n  - apps/*\n  - packages/*");
    expect(rootPkg).not.toContain('"effect"');
    expect(appPkg).not.toContain('"effect"');
    expect(rootPkg).toContain('"eslint"');
    expect(fs.existsSync(path.join(target, "eslint.config.js"))).toBe(true);
    expect(fs.readFileSync(path.join(target, "eslint.config.js"), "utf8")).toContain("vibestackConfig");
    expect(fs.readFileSync(path.join(target, "apps/app/vitest.config.ts"), "utf8")).toContain("vibestack/testing/vitest");
    expect(fs.readFileSync(path.join(target, "apps/app/src/counter.ts"), "utf8")).toContain("../gen/counter.store.ts");
    expect(fs.readFileSync(path.join(target, "apps/app/src/App.tsx"), "utf8")).toContain("../gen/counter.react.ts");
    const driverSrc = fs.readFileSync(path.join(target, "apps/app/test/drivers/counter.ts"), "utf8");
    expect(driverSrc).toContain("import type { Driver } from \"../../gen/counter.conformance.ts\"");
    expect(driverSrc).toContain("dispatch(key, event)");
    expect(driverSrc).toContain("entities.clear()");
    expect(driverSrc).not.toContain("ok: true");
  }));

  test("--target everything-dev lays the vibestack overlay over everything.dev's own bos init shell", () => withTempDir(async (cwd) => {
    const log = path.join(cwd, "bos.log");
    const fixture = loadEverythingDevShellFixture();
    await runNode([cliPath, "my-counter", "--target", "everything-dev", "--no-install", "--no-dev", "--vibestack-version", "./local-vs.tgz"], cwd, { BOS_STUB_LOG: log });
    const target = path.join(cwd, "my-counter");
    const read = (rel: string) => fs.readFileSync(path.join(target, rel), "utf8");

    // bos init ran once, pinned, non-interactive, with the project's own domain.
    expect(fs.readFileSync(log, "utf8").trim().split("\n").map((line) => JSON.parse(line) as unknown)).toEqual([fixture.args]);

    // The shell is everything.dev's: files the overlay does not edit are byte for byte what bos init wrote.
    for (const rel of ["ui/src/app.ts", "ui/src/components/expose.ts", ".gitignore", ".env.example", ".bos/sync-snapshot.json", "pnpm-workspace.yaml", "api/package.json", "ui/package.json"]) {
      expect(read(rel), rel).toBe(fixture.files[rel]);
    }
    // CI writes the types bos generates, which git ignores, before checking.
    expect(read(".github/workflows/check.yml")).toMatch(/- run: pnpm exec vibestack doctor --install\n {6}- run: pnpm run types:gen\n {6}- run: pnpm check --frozen\n/);
    const bosApp = read("bos.app.ts");
    expect(bosApp).toContain('domain: "my-counter"');
    expect(bosApp).toContain('  api: {\n    path: "api",\n');
    const ui = '  // Local UI workspace override.\n  ui: { path: "ui" },\n';
    expect(bosApp).toContain(`${ui}  // Attached plugins`);
    expect(bosApp).toBe(fixture.files["bos.app.ts"]);

    // The shell's files the overlay edits keep what they had and gain the counter.
    const contract = read("api/src/contract.ts");
    expect(contract).toContain("ping:");
    expect(contract).toContain("testError:");
    expect(contract).toContain("export const contract = oc.router({\n  ...counterContract,\n");
    expect(contract).toContain('import { counterContract } from "./counter/contract";');
    const index = read("api/src/index.ts");
    expect(index).toContain("ping: builder.ping.handler");
    expect(index).toContain('import { Effect, Layer } from "effect";');
    expect(index).toContain("COUNTER_DATABASE_URL: z");
    expect(index).toContain("return Layer.merge(DatabaseLive(config), CounterLive(config.secrets.COUNTER_DATABASE_URL));");
    expect(index).toContain("increment: builder.increment.effect(function* () {");
    expect(read("api/vitest.config.ts")).toContain('include: ["tests/**/*.test.ts", "test/**/*.test.ts"],');
    const apiTsconfig = readJson(path.join(target, "api/tsconfig.json")) as { include: string[]; compilerOptions: Record<string, unknown> };
    expect(apiTsconfig.include).toEqual(expect.arrayContaining(["src/**/*", "tests/**/*", "test/**/*", "gen/**/*"]));
    expect(apiTsconfig.compilerOptions.allowImportingTsExtensions).toBe(true);
    // The overlay's own code cites the story it implements.
    for (const rel of ["api/src/counter/contract.ts", "api/src/counter/service.ts", "api/src/counter/layer.ts", "api/test/counter.test.ts", "api/test/drivers/counter.ts", "ui/src/routes/_public/counter.tsx"]) {
      expect(read(rel), `${rel} cites its story`).toMatch(/^\/\/ spec\/counter\/index\.md, "Story: Manage the counter"\n/);
    }

    // The overlay's own files.
    expect(read("api/src/counter/service.ts")).toContain('from "../../gen/counter.ts"');
    expect(read("api/src/counter/layer.ts")).toContain("export const CounterLive");
    expect(read("api/test/counter.test.ts")).toContain('// spec/counter/index.md, "Story: Manage the counter"');
    expect(read("api/test/drivers/counter.ts")).toContain('from "../../gen/counter.ts"');
    expect(read("ui/src/routes/_public/counter.tsx")).toContain('createFileRoute("/_public/counter")');
    expect(read("spec/.gitignore")).toBe("!*.md\n");
    expect(read("api/.gitignore")).toBe("gen/\n.spec-cache/\n");
    expect(fs.existsSync(path.join(target, "eslint.config.js"))).toBe(false);
    expect(read("docs/vibestack.md")).toContain("bos init");
    expect(fs.existsSync(path.join(target, "spec/counter/index.md"))).toBe(true);
    expect(readJson(path.join(target, "vibestack.json"))).toMatchObject({
      spec: {
        owners: {
          counter: { dir: "api", lang: "ts", runtime: "effect", faces: { effect: true, react: false } },
        },
      },
    });

    // Root scripts wrap the shell's; the shell's own lint and typecheck stay reachable.
    const rootPkg = readJson(path.join(target, "package.json")) as {
      name: string;
      scripts: Record<string, string>;
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    const templateScripts = (JSON.parse(fixture.files["package.json"] ?? "{}") as { scripts: Record<string, string> }).scripts;
    expect(rootPkg.name).toBe("my-counter");
    expect(rootPkg.scripts).toMatchObject({
      dev: `spec gen && ${templateScripts.dev}`,
      build: `spec gen && ${templateScripts.build}`,
      deploy: `spec gen && ${templateScripts.deploy}`,
      check: "spec check",
      gen: "spec gen",
      lint: templateScripts.lint,
      "typecheck:bos": templateScripts.typecheck,
      "vibestack:link": "vibestack link",
      "types:gen": templateScripts["types:gen"],
    });
    expect(rootPkg.scripts.postinstall).toBeUndefined();
    expect(rootPkg.dependencies.vibestack).toBe(`file:${path.join(cwd, "local-vs.tgz")}`);
    expect(rootPkg.dependencies["everything-dev"]).toBe("catalog:");
    expect(rootPkg.devDependencies).toEqual((JSON.parse(fixture.files["package.json"] ?? "{}") as { devDependencies: unknown }).devDependencies);

    // vibestack restates none of the framework: no catalog, descriptor or shell of its own.
    const skeleton = fs.readFileSync(path.join(import.meta.dirname, "../src/skeletons/everything-dev.ts"), "utf8");
    for (const restated of ["catalog:\n", "export default App(", "every-plugin: 3.", "createRootRouteWithContext"]) {
      expect(skeleton, restated).not.toContain(restated);
    }
  }));

  test("the Everything.dev UI renders from the counter generated for the API owner of the shared spec", () => withTempDir(async (cwd) => {
    await runCli(["plugin", "--example", "everything-dev", "--no-install"], cwd);
    const root = path.join(cwd, "plugin");
    expect(readJson(path.join(root, "vibestack.json"))).toMatchObject({
      spec: { owners: {
        counter: { dir: "apps/app/api", lang: "ts", runtime: "effect" },
        ui: { dir: "apps/app/ui", lang: "ts", runtime: "plain" },
      } },
    });
    expect(fs.globSync("**/spec/counter/index.md", { cwd: root })).toEqual(["spec/counter/index.md"]);
    expect(fs.readFileSync(path.join(root, "spec/index.md"), "utf8")).toContain("[Counter](./counter/)");
    const api = path.join(root, "apps/app/api");
    const ui = path.join(root, "apps/app/ui");
    const app = fs.readFileSync(path.join(ui, "src/App.tsx"), "utf8");
    const driver = fs.readFileSync(path.join(api, "test/drivers/counter.ts"), "utf8");
    const journey = fs.readFileSync(path.join(api, "test/app.test.ts"), "utf8");
    for (const file of [app, driver, journey]) expect(file).toContain('spec/counter/index.md, "Story: Manage verified plugin counter"');
    expect(app).toContain('from "../../api/gen/counter.ts"');
    expect(driver).toContain('import type { Event, State } from "../../gen/counter.ts"');
    expect(journey).toContain('from "../gen/counter.effect.ts"');
    expect(fs.existsSync(path.join(api, "gen"))).toBe(false);
    await generate(root);
    for (const file of ["counter.ts", "counter.effect.ts", "counter.conformance.ts", "counter.kinds.ts"]) {
      expect(fs.existsSync(path.join(api, "gen", file)), file).toBe(true);
      expect(fs.existsSync(path.join(ui, "gen", file)), file).toBe(false);
    }
    const rendered = transpileModule(app, {
      fileName: "App.tsx", compilerOptions: { jsx: JsxEmit.ReactJSX, target: ScriptTarget.ESNext, module: ModuleKind.ESNext },
    });
    fs.symlinkSync(path.join(repoRoot, "template/apps/app/node_modules"), path.join(ui, "node_modules"), "junction");
    fs.writeFileSync(path.join(ui, "src/App.mjs"), rendered.outputText);
    const html = await runNode(["--input-type=module", "-e", [
      'import { createElement } from "react";',
      'import { renderToStaticMarkup } from "react-dom/server";',
      'import { App } from "./src/App.mjs";',
      'process.stdout.write(renderToStaticMarkup(createElement(App)));',
    ].join("\n")], ui);
    expect(html).toContain('data-quint="increment"');
    expect(html).toContain('data-testid="counter-value">0</output>');
    expect(html).toContain('data-testid="total-updates">0</output>');
  }));

  test("the plain web owner drives its generated store over JSONL v2 with independent keys, refusals and reset", () => withTempDir(async (cwd) => {
    await runCli(["wire", "--target", "ts-web", "--runtime", "plain", "--no-install"], cwd);
    const root = path.join(cwd, "wire");
    const owner = path.join(root, "apps/app");
    expect(readJson(path.join(root, "vibestack.json"))).toMatchObject({
      spec: { owners: { counter: { dir: "apps/app", lang: "ts", runtime: "plain" } } },
    });
    await generate(root);
    for (const file of ["counter.ts", "counter.store.ts", "counter.conformance.ts", "counter.react.ts"]) {
      expect(fs.existsSync(path.join(owner, "gen", file)), file).toBe(true);
    }
    const run = probeDriver(owner, "test/drivers/counter.ts", [
      { op: "init", keys: ["a", "b"] },
      { key: "a", event: { type: "increment", amount: 2 } },
      { key: "a", event: { type: "increment", amount: -1 } },
      { key: "a", raw: { type: "increment", amount: "two" } },
      { key: "b", event: { type: "increment", amount: 1 } },
      { op: "reset", keys: ["a"] },
      { key: "b", event: { type: "reset" } },
      { op: "close" },
    ]);
    expect(run.status, run.stderr).toBe(0);
    expect(run.stdout.trim().split("\n").map((line) => JSON.parse(line) as unknown)).toEqual([
      { state: { value: 0 } },
      { state: { value: 2 }, outcome: "accepted" },
      { state: { value: 2 }, outcome: "refused" },
      { state: { value: 2 }, outcome: "refused" },
      { state: { value: 1 }, outcome: "accepted" },
      { state: { value: 0 } },
      { state: { value: 0 }, outcome: "refused" },
    ]);
  }));

  test("the EVM workspace uses Foundry, generated conformance, a real JSONL driver and a cached Node workflow", () => withTempDir(async (cwd) => {
    const out = await runCli(["vault-evm", "--target", "evm", "--no-install"], cwd);
    const target = path.join(cwd, "vault-evm");
    const install = 'forge install --root "$PWD/contracts" --no-git foundry-rs/forge-std@rev=429be6ed31a005436cf769b5919680a53d3cefac';
    expect(out).toContain(`  pnpm exec vibestack doctor --install\n  ${install}\n`);
    expect(out).toContain(`  ${install}\n  pnpm run contracts:prepare\n`);
    expect(out.indexOf("  pnpm check")).toBeGreaterThan(out.indexOf(install));
    expect(fs.existsSync(path.join(target, "contracts/lib"))).toBe(false);
    expect(fs.readFileSync(path.join(target, ".gitignore"), "utf8")).toContain("contracts/lib/forge-std/");
    checkVaultScaffold(target);
    expect(fs.existsSync(path.join(target, "apps/web/wagmi.config.ts"))).toBe(true);
    expect(readJson(path.join(target, "vibestack.json"))).toMatchObject({
      defaults: { lang: "ts", runtime: "plain" },
      spec: { owners: { vault: { dir: "contracts", lang: "solidity", verify: "none", drivers: { vault: "node test/drivers/vault.driver.ts" } } } },
    });
    const workflow = assertValidCachedWorkflow(target, { node: true });
    expect(workflow).toContain("foundry-rs/foundry-toolchain");
    expect(workflow).toContain(`      - run: ${install}\n`);
    expect(workflow).toContain("      - run: pnpm run contracts:prepare\n      - run: pnpm check --frozen");
    expect(workflow).toContain("contracts/.spec-cache");
    expect(fs.readFileSync(path.join(target, "package.json"), "utf8")).not.toMatch(/slither|halmos|revm|aderyn|kontrol/);
  }));

  test("--with capacitor and --without alchemy,design-system compose cleanly on default omakase", () => withTempDir(async (cwd) => {
    await runCli(["cap-app", "--with", "capacitor", "--without", "alchemy,design-system", "--no-install"], cwd);
    const target = path.join(cwd, "cap-app");
    const capConfig = fs.readFileSync(path.join(target, "apps/app/capacitor.config.ts"), "utf8");
    expect(capConfig).toContain("VIBESTACK_CAP_DEV_URL");
    expect(capConfig).toContain('process.env.NODE_ENV === "production"');
    expect(fs.readFileSync(path.join(target, "apps/app/package.json"), "utf8")).toContain("@capacitor/core");
    expect(readJson(path.join(target, "apps/app/package.json"))).toMatchObject({
      scripts: {
        "cap:sync": expect.stringContaining("cap sync"),
        "cap:release": "node scripts/capacitor-release.mjs",
        "package:mobile": "node scripts/capacitor-release.mjs",
      },
    });
    expect(readJson(path.join(target, "package.json"))).toMatchObject({
      scripts: {
        "package:mobile": expect.stringContaining("package:mobile"),
      },
    });
    const capReleaseScript = fs.readFileSync(path.join(target, "apps/app/scripts/capacitor-release.mjs"), "utf8");
    expect(capReleaseScript).toContain('NODE_ENV: "production"');
    expect(capReleaseScript).toContain("VIBESTACK_CAP_DEV_URL");
    expect(capReleaseScript).toContain('"cap", "sync"');
    expect(fs.readFileSync(path.join(target, ".gitignore"), "utf8")).toContain(".vibestack-cap-dev.json");
    expect(fs.readFileSync(path.join(target, "spec/nativeBridge.md"), "utf8")).toContain("./kinds/nativeBridge");
    expect(fs.existsSync(path.join(target, "alchemy.run.ts"))).toBe(false);
    expect(fs.existsSync(path.join(target, "packages/design-system"))).toBe(false);
    expect(fs.existsSync(path.join(target, "packages/ui"))).toBe(false);
    expect(readJson(path.join(target, "package.json"))).not.toHaveProperty(["devDependencies", "@effect/platform-node"]);
    const strippedWorkspace = fs.readFileSync(path.join(target, "pnpm-workspace.yaml"), "utf8");
    expect(strippedWorkspace.split("\noverrides:")[0]).not.toContain('"@effect/platform-node":');
    for (const stalePin of ["alchemy:", "@alchemy.run/cloudflare", "@alchemy.run/test", "@radix-ui/", "@storybook/", "storybook:", "tailwind-merge:", "clsx:", "class-variance-authority:"]) {
      expect(strippedWorkspace, `stripped pnpm-workspace.yaml should not contain ${stalePin}`).not.toContain(stalePin);
    }
    expect(readJson(path.join(target, "apps/app/package.json"))).toMatchObject({
      scripts: { typecheck: "vibelang --noEmit -p ." },
    });
    const strippedCheck = fs.readFileSync(path.join(target, ".github/workflows/check.yml"), "utf8");
    expect(strippedCheck).not.toContain("test:deploy");
    expect(strippedCheck).not.toContain("/design-system#check");
    expect(strippedCheck).not.toContain("packages/design-system/tokens.json");
    const strippedTurbo = fs.readFileSync(path.join(target, "turbo.json"), "utf8");
    for (const staleTurbo of ["test:deploy", "/design-system#build", "/design-system#check", "/ui#gen", "alchemy.run.ts"]) {
      expect(strippedTurbo, `stripped turbo.json should not contain ${staleTurbo}`).not.toContain(staleTurbo);
    }
    expect(fs.readFileSync(path.join(target, "eslint.config.js"), "utf8")).not.toContain("packages/design-system");
  }));

  test("standalone workflows pin released tools, isolate local versions and fail without a browser", () => withTempDir((cwd) => {
    const versions = ["0.3.4", "0.4.4-rc.1", "./local.tgz"];
    const workflows = versions.map((vibestackVersion) => {
      const workflow = baseCheckWorkflow({ node: false, vibestackVersion: normalizeVersionSpec(vibestackVersion, cwd), bombadil: true });
      validateWorkflow(workflow, { node: false });
      const pinned = !vibestackVersion.startsWith(".");
      const suffix = pinned ? "download/v" + vibestackVersion + "/vibestack-" + vibestackVersion + ".tgz" : "latest/download/vibestack.tgz";
      expect(workflow).toContain(`CLI_SOURCE: "https://github.com/SlopDotCash/vibestack/releases/${suffix}"`);
      expect(workflow.includes('path: ~/.local/vibestack-cli')).toBe(pinned);
      expect(workflow.includes('--prefer-online "$CLI_SOURCE"')).toBe(!pinned);
      return workflow;
    });
    const tarball = "https://registry.example/@repo/tools/v0.3.8/vibestack.tgz";
    const pinned = baseCheckWorkflow({ node: false, vibestackVersion: tarball });
    validateWorkflow(pinned, { node: false });
    expect(pinned).toContain(tarball);
    expect(pinned).toContain("path: ~/.local/vibestack-cli");
    expect(pinned).toContain('test -x "$HOME/.local/vibestack-cli/bin/vibestack" || npm install');
    expect(pinned).not.toContain("vibestack-cli-${{ runner.os }}-${{ runner.arch }}-vibestack");
    expect(pinned).toMatch(/key: vibestack-cli-\$\{\{ runner\.os \}\}-\$\{\{ runner\.arch \}\}-v0\.3\.8-[a-f0-9]{20}/);
    checkExploration(cwd, workflows);
  }));

  test("copying a directory preserves example environment files but excludes caches, secrets, build products and nested repositories", () => withTempDir(async (cwd) => {
    const src = path.join(cwd, "copy-src");
    const dst = path.join(cwd, "copy-dst");
    fs.mkdirSync(src, { recursive: true });
    fs.writeFileSync(path.join(src, "vibestack.json"), "{}\n");
    const dirs = ["target", ".venv", ".hypothesis", ".pytest_cache", ".ruff_cache", "__pycache__", ".mypy_cache", ".ty_cache", "example.egg-info", ".git", ".spec-cache", ".cache", ".turbo"];
    const files = ["module.pyc", "module.pyo", ".coverage", ".coverage.123", "app.tsbuildinfo", "main.vibe.node.d.ts", ".env", ".env.local"];
    fs.writeFileSync(path.join(src, ".env.example"), "API_URL=\n");
    for (const file of files) fs.writeFileSync(path.join(src, file), "skip\n");
    for (const excluded of dirs) {
      fs.mkdirSync(path.join(src, excluded), { recursive: true });
      fs.writeFileSync(path.join(src, excluded, "artifact"), "skip\n");
    }
    await copyDirectory(src, dst, { skipLockfile: true });
    expect(fs.existsSync(path.join(dst, "vibestack.json"))).toBe(true);
    expect(fs.readFileSync(path.join(dst, ".env.example"), "utf8")).toBe("API_URL=\n");
    for (const excluded of [...dirs, ...files]) {
      expect(fs.existsSync(path.join(dst, excluded))).toBe(false);
    }
  }));

  test.skipIf(process.platform === "win32")("copying a directory keeps empty directories and in-tree symlinks, lets a real .gitignore win over _gitignore, and refuses symlinks that leave the tree or dangle", () => withTempDir(async (cwd) => {
    const src = path.join(cwd, "link-src");
    fs.mkdirSync(path.join(src, "real"), { recursive: true });
    fs.mkdirSync(path.join(src, "empty", "nested"), { recursive: true });
    fs.writeFileSync(path.join(src, "real", "file.txt"), "contents\n");
    fs.writeFileSync(path.join(src, "_gitignore"), "from _gitignore\n");
    fs.writeFileSync(path.join(src, ".gitignore"), "from .gitignore\n");
    fs.symlinkSync(path.join("real", "file.txt"), path.join(src, "file-link.txt"));
    fs.symlinkSync("real", path.join(src, "dir-link"), "dir");
    const dst = path.join(cwd, "link-dst");
    await copyDirectory(src, dst, { skipLockfile: true });
    expect(fs.statSync(path.join(dst, "empty", "nested")).isDirectory()).toBe(true);
    expect(fs.readFileSync(path.join(dst, ".gitignore"), "utf8")).toBe("from .gitignore\n");
    expect(fs.existsSync(path.join(dst, "_gitignore"))).toBe(false);
    expect(fs.lstatSync(path.join(dst, "file-link.txt")).isSymbolicLink()).toBe(false);
    expect(fs.readFileSync(path.join(dst, "file-link.txt"), "utf8")).toBe("contents\n");
    expect(fs.lstatSync(path.join(dst, "dir-link")).isSymbolicLink()).toBe(false);
    expect(fs.readFileSync(path.join(dst, "dir-link", "file.txt"), "utf8")).toBe("contents\n");

    const outside = path.join(cwd, "outside.txt");
    fs.writeFileSync(outside, "secret\n");
    fs.symlinkSync(outside, path.join(src, "escape.txt"));
    await expect(copyDirectory(src, path.join(cwd, "escape-dst"), { skipLockfile: true })).rejects.toThrow(/escape\.txt/);
    fs.rmSync(path.join(src, "escape.txt"));
    fs.symlinkSync("no-such-file", path.join(src, "dangling.txt"));
    await expect(copyDirectory(src, path.join(cwd, "dangling-dst"), { skipLockfile: true })).rejects.toThrow(/dangling\.txt/);
  }));

  interface WorkflowCase {
    readonly dir: string;
    readonly args: readonly string[];
    readonly node: boolean;
    readonly expectContains: readonly string[];
    readonly expectNotContains?: readonly string[];
  }

  const retainedWorkflows: readonly WorkflowCase[] = [
    {
      dir: "ci-ts-web",
      args: ["ci-ts-web", "--target", "ts-web", "--no-install"],
      node: true,
      expectContains: ["apps/*/.spec-cache", "pnpm check --frozen\n      - run: pnpm run lint\n      - run: pnpm --dir apps/app run build"],
    },
    {
      dir: "ci-ts-api",
      args: ["ci-ts-api", "--target", "ts-api", "--no-install"],
      node: true,
      expectContains: ["apps/*/.spec-cache", "pnpm check --frozen\n      - run: pnpm run lint"],
      expectNotContains: ["run build", "run typecheck"],
    },
    {
      dir: "ci-specs-only",
      args: ["ci-specs-only", "--target", "specs-only", "--no-install"],
      node: true,
      expectContains: ["pnpm check --frozen"],
    },
    {
      dir: "ci-everything-dev",
      args: ["ci-everything-dev", "--target", "everything-dev", "--no-install"],
      node: true,
      expectContains: ["api/.spec-cache", "pnpm run types:gen"],
    },
    {
      dir: "ci-evm",
      args: ["ci-evm", "--target", "evm", "--no-install"],
      node: true,
      expectContains: [
        "~/.foundry",
        "~/.local/share/svm",
        "foundry-rs/foundry-toolchain@v1",
        "version: v1.7.1",
        "foundry-v1.7.1-",
        "steps.check-foundry.outputs.installed != 'true'",
        "for tool in forge anvil cast",
        "cache: false",
        "steps.foundry-cache.outputs.cache-hit != 'true'",
        "contracts/cache",
      ],
      expectNotContains: ["dtolnay/rust-toolchain", "astral-sh/setup-uv"],
    },
  ];

  function checkWorkflow(cwd: string, entry: WorkflowCase) {
    const targetDir = path.join(cwd, entry.dir);
    const yaml = assertValidCachedWorkflow(targetDir, { node: entry.node });
    if (!entry.node) expect(yaml).not.toContain("Prepare browser exploration");
    if (entry.dir !== "ci-everything-dev") {
      const ignore = fs.readFileSync(path.join(targetDir, ".gitignore"), "utf8");
      for (const pattern of ["node_modules/", ".cache/", ".spec-cache/", ".lemmascript/", "_apalache-out/", "!.env.example"]) {
        expect(ignore, entry.dir).toContain(pattern);
      }
    }
    if (/^ci-(?:ts-web|evm)/.test(entry.dir)) {
      const app = path.join(targetDir, entry.dir === "ci-ts-web" ? "apps/app" : "apps/web");
      expect(fs.readFileSync(path.join(app, "vite.config.ts"), "utf8")).toContain("...vibestackVite(");
      expect(readJson(path.join(app, "package.json"))).toMatchObject({ devDependencies: { vibestack: expect.any(String) } });
    }
    const qa = `- run: ${entry.node ? "pnpm exec " : ""}vibestack qa run --summary`;
    expect(yaml.indexOf(qa), entry.dir).toBeGreaterThan(yaml.indexOf("check --frozen"));
    expect(yaml.indexOf(qa)).toBeLessThan(yaml.lastIndexOf("uses: actions/cache/save@"));
    expect(yaml).not.toContain("qa run --all");
    for (const snippet of entry.expectContains) {
      expect(yaml, `${entry.dir} missing "${snippet}"`).toContain(snippet);
    }
    for (const forbidden of entry.expectNotContains ?? []) {
      expect(yaml, `${entry.dir} should not contain "${forbidden}"`).not.toContain(forbidden);
    }
    return yaml;
  }

  test.each(retainedWorkflows)("retained $dir runs frozen checks and QA before saving its workflow caches", (entry) => withTempDir(async (cwd) => {
    await runCli([...entry.args], cwd);
    const yaml = checkWorkflow(cwd, entry);
    expect(yaml).not.toMatch(/dtolnay\/rust-toolchain|astral-sh\/setup-uv/);
    expect(fs.existsSync(path.join(cwd, entry.dir, "rust-toolchain.toml"))).toBe(false);
  }));

  test("std/everything/plugin.md parses, typechecks in Quint, and validates all four kind rules", async () => {
    const script = `
      import fs from "node:fs";
      import os from "node:os";
      import path from "node:path";
      import * as quintCli from "@informalsystems/quint/dist/src/cliCommands.js";
      import * as quintReporting from "@informalsystems/quint/dist/src/cliReporting.js";
      import { parseSpec } from "./packages/vibestack/src/parse.ts";
      import { kindOf } from "./packages/vibestack/src/gen/kinds.ts";
      import { parseIrJson } from "./packages/vibestack/src/gen/types.ts";

      const stdDir = path.resolve("packages/vibestack/src/std");
      const machineSpec = parseSpec(stdDir, "machine.md");
      const pluginSpec = parseSpec(stdDir, "everything/plugin.md");
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vs-every-kind-"));
      try {
        fs.mkdirSync(path.join(tmp, "everything"), { recursive: true });
        fs.writeFileSync(path.join(tmp, "machine.qnt"), machineSpec.qnt, "utf8");
        fs.writeFileSync(path.join(tmp, "everything/plugin.qnt"), pluginSpec.qnt, "utf8");
        const input = path.join(tmp, "everything/plugin.qnt");
        const out = path.join(tmp, "plugin.ir.json");
        const loaded = await quintCli.load({ input, out });
        const parsed = await loaded.asyncChain(quintCli.parse);
        const typed = await parsed.asyncChain(quintCli.typecheck);
        quintReporting.writeOutputToJson(out, typed.isRight() ? typed.value : typed.value.stage);
        if (!typed.isRight()) {
          throw new Error("Quint typecheck failed");
        }
        const ir = parseIrJson(fs.readFileSync(out, "utf8"));
        const kind = kindOf(pluginSpec, ir);
        process.stdout.write(JSON.stringify({
          types: kind.types.toSorted(),
          rules: kind.rules.map((r) => ({ name: r.name, of: r.of, all: r.all })).toSorted((a, b) => a.name.localeCompare(b.name)),
        }));
      } finally {
        fs.rmSync(tmp, { recursive: true, force: true });
      }
    `;
    const stdout = await runNode(["--input-type=module", "-e", script], repoRoot);
    expect(JSON.parse(stdout)).toEqual({
      types: ["EveryEndpoint", "EveryMount"],
      rules: [
        { name: "wfAllProceduresDistinct", of: "EveryEndpoint", all: true },
        { name: "wfAllRoutesDistinct", of: "EveryMount", all: true },
        { name: "wfEndpointAuthAdmitted", of: "EveryEndpoint", all: false },
        { name: "wfEndpointDrives", of: "EveryEndpoint", all: false },
      ],
    });
  });

  function checkNonCapIgnore(cwd: string, dirs: string[]) {
    for (const nonCapDir of dirs) {
      const gitignore = fs.readFileSync(path.join(cwd, nonCapDir, ".gitignore"), "utf8");
      expect(gitignore, `${nonCapDir} .gitignore should not contain .vibestack-cap-dev.json`).not.toContain(".vibestack-cap-dev.json");
      expect(gitignore, `${nonCapDir} .gitignore should not contain .turbo/`).not.toContain(".turbo/");
    }
  }

  async function checkRetainedProjects(cwd: string) {
    await runCli(["std-clean", "--no-install"], cwd);
    await runCli(["api-plain", "--target", "ts-api", "--runtime", "plain", "--no-install"], cwd);
    await runCli(["api-effect", "--target", "ts-api", "--no-install"], cwd);
    await runCli(["web-effect", "--target", "ts-web", "--no-install"], cwd);
    await runCli(["evm-clean", "--target", "evm", "--no-install"], cwd);
    await runCli(["specs-clean", "--target", "specs-only", "--no-install"], cwd);

    const stdDir = path.join(cwd, "std-clean");
    expect(fs.existsSync(path.join(stdDir, "packages/ui/template"))).toBe(false);
    expect(fs.globSync("**/{Cargo.toml,pyproject.toml,foundry.toml,Anchor.toml,uniffi.toml}", { cwd: stdDir })).toEqual([]);

    const specsDir = path.join(cwd, "specs-clean");
    const specsPkg = readJson(path.join(specsDir, "package.json"));
    expect(readJson(path.join(specsDir, "vibestack.json"))).toMatchObject({ mode: "specs-only" });
    expect(specsPkg.devDependencies).toEqual({ vibestack: expect.any(String) });
    expect(specsPkg.dependencies).toBeUndefined();
    expect(specsPkg).toMatchObject({ pnpm: { overrides: expectedToolOverrides } });
    expect(fs.globSync("{src,apps,packages,contracts,tsconfig.json}", { cwd: specsDir })).toEqual([]);

    for (const dir of ["web-effect", "api-effect"]) {
      const shell = fs.readFileSync(path.join(cwd, dir, "apps/app/src/counter.ts"), "utf8");
      const driver = fs.readFileSync(path.join(cwd, dir, "apps/app/test/drivers/counter.ts"), "utf8");
      expect(shell).toContain('stored("counter")');
      expect(driver).toContain('export const options: Options = { keys: ["counter"] };');
    }

    const nestedSrc = path.join(cwd, "nested-empty-src");
    const nestedDst = path.join(cwd, "nested-empty-dst");
    fs.mkdirSync(path.join(nestedSrc, "packages/ui/template/packages/ui/generated/stories"), { recursive: true });
    fs.writeFileSync(path.join(nestedSrc, "packages/ui/template/packages/ui/generated/stories/a.ts"), "export {};\n");
    fs.writeFileSync(path.join(nestedSrc, "packages/ui/package.json"), "{}\n");
    await copyDirectory(nestedSrc, nestedDst, { skipLockfile: true });
    expect(fs.existsSync(path.join(nestedDst, "packages/ui/package.json"))).toBe(true);
    expect(fs.existsSync(path.join(nestedDst, "packages/ui/template"))).toBe(false);

    for (const dir of ["api-plain", "api-effect"]) {
      const apiDir = path.join(cwd, dir);
      const tsconfig = fs.readFileSync(path.join(apiDir, "tsconfig.json"), "utf8");
      expect(tsconfig).not.toContain('"jsx"');
      expect(JSON.parse(tsconfig).include).toEqual(["src", "test", "gen", "*.config.ts"]);
      const workspace = fs.readFileSync(path.join(apiDir, "pnpm-workspace.yaml"), "utf8");
      expect(workspace).toContain('publicHoistPattern:\n  - "@types/node"');
      expect(workspace.includes("  - effect\n")).toBe(dir === "api-effect");
      const appPkg = fs.readFileSync(path.join(apiDir, "apps/app/package.json"), "utf8");
      expect(appPkg).not.toContain('"react"');
      expect(appPkg).not.toContain('"react-dom"');
      expect(appPkg).not.toContain('"vite"');
      const rootPkg = fs.readFileSync(path.join(apiDir, "package.json"), "utf8");
      for (const dup of ['"vitest"', '"@types/node"', '"effect"', '"@effect/vitest"']) {
        expect(rootPkg).not.toContain(dup);
      }
      expect(readJson(path.join(apiDir, "vibestack.json"))).toMatchObject({ mode: "typescript" });
    }

    expect(fs.readFileSync(path.join(cwd, "evm-clean", "package.json"), "utf8")).not.toContain("@wagmi/cli");
    expect(fs.readFileSync(path.join(cwd, "evm-clean", "package.json"), "utf8")).toContain('"viem"');
    const evmWebPkg = fs.readFileSync(path.join(cwd, "evm-clean", "apps/web/package.json"), "utf8");
    expect(evmWebPkg).not.toContain('"viem"');
    expect(evmWebPkg).not.toContain('"wagmi"');
    expect(evmWebPkg).toContain('"@wagmi/cli"');
    const evmIgnore = fs.readFileSync(path.join(cwd, "evm-clean/.gitignore"), "utf8");
    for (const output of ["contracts/out/", "contracts/cache/", "contracts/broadcast/"]) expect(evmIgnore).toContain(output);
    expect(evmIgnore).not.toMatch(/^(\.venv|target|__pycache__)\//m);

    checkNonCapIgnore(cwd, ["api-plain", "api-effect", "web-effect", "evm-clean", "specs-clean"]);
  }

  test("retained scaffolds exclude empty build trees and scope dependencies, compiler settings and ignores to each stack", () => withTempDir(checkRetainedProjects));

  function checkMissingVaultArtifact(cwd: string, script: string) {
    const evmRes = probeDriver(cwd, script, [{ op: "init" }]);
    expect(evmRes.status).not.toBe(0);
    expect(evmRes.stderr).toContain("contracts:build");
    expect(evmRes.stderr).toContain("Compiled Foundry artifact is missing");
    expect(evmRes.stdout).toBe("");
    return evmRes.stderr;
  }

  test("the EVM owner resolves its configured driver and reports the missing Foundry artifact without a mock state", () => withTempDir(async (cwd) => {
    await runCli(["vault-evm", "--target", "evm", "--no-install"], cwd);
    const target = path.join(cwd, "vault-evm");
    const { spec } = readJson(path.join(target, "vibestack.json")) as {
      spec: { owners: { vault: { dir: string; drivers: { vault: string } }; web: { dir: string } } };
    };
    expect(spec.owners).toMatchObject({
      vault: { lang: "solidity", dir: "contracts", drivers: { vault: "node test/drivers/vault.driver.ts" } },
      web: { lang: "ts", dir: "apps/web" },
    });
    const contracts = path.join(target, spec.owners.vault.dir);
    const web = path.join(target, spec.owners.web.dir);
    const script = spec.owners.vault.drivers.vault.slice("node ".length);
    const driver = fs.readFileSync(path.join(contracts, script), "utf8");
    const vault = fs.readFileSync(path.join(target, "spec/vault/index.md"), "utf8");
    expect(vault).toContain("## Story: Deposit and withdraw");
    expect(vault).toContain("```rules");
    expect(vault).not.toMatch(/```quint|pure (?:val|def) /);
    expect(vault).toContain('Value byValues equals Set(initial.owner, "", "a", "b").');
    await generate(target);
    expect(fs.readFileSync(path.join(target, "gen/vault.qnt"), "utf8")).toContain('pure val byValues = Set(initial.owner, "", "a", "b")');
    const harness = fs.readFileSync(path.join(target, "gen/vault.guard.run.qnt"), "utf8");
    expect(harness).toMatch(/action withdraw = .*nondet by = M::byValues\.oneOf\(\)/);
    const deployment = fs.readFileSync(path.join(contracts, "test/VaultReplayHarness.t.sol"), "utf8");
    expect(deployment).toContain("contract VaultReplayHarness is VaultReplayTest");
    expect(deployment).toContain("return new VaultEvm(0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266)");
    for (const file of [driver, fs.readFileSync(path.join(web, "src/App.tsx"), "utf8")]) {
      expect(file).toContain('spec/vault/index.md, "Story: Deposit and withdraw"');
    }
    const wagmi = fs.readFileSync(path.join(web, "wagmi.config.ts"), "utf8");
    expect(wagmi).toContain('foundry({ project: "../../contracts", exclude: ["build-info/**"], forge: { build: false, rebuild: false } })');
    expect(driver).toContain('receipt.status === "success" ? { state, outcome: "accepted" } : { state, outcome: "refused" }');
    const webApp = fs.readFileSync(path.join(web, "src/App.tsx"), "utf8");
    expect(webApp).toContain('popoverTarget="vault-interface"');
    expect(webApp).toContain(`data-story='spec/vault/index.md, "Story: Deposit and withdraw"'`);
    expect(webApp).toContain("iVaultAbi.filter");
    expect(webApp.match(/<button [^>]+>/)?.[0]).not.toContain("data-quint");
    expect(fs.readFileSync(path.join(web, "test/vault.test.tsx"), "utf8")).toContain('spec/vault/index.md, "Story: Deposit and withdraw"');
    expect(wagmi).toContain('out: "src/gen/wagmi.ts"');
    expect(driver).toMatch(/if \(!receipt\.contractAddress\) \{\s*throw new Error\(.Failed to deploy /);
    const close = probeDriver(contracts, script, [{ op: "close" }]);
    expect(close.status, close.stderr).toBe(0);
    expect(close.stdout).toBe("");
    const artifact = path.join(contracts, "out/VaultEvm.sol/VaultEvm.json");
    expect(fs.existsSync(artifact)).toBe(false);
    expect(checkMissingVaultArtifact(contracts, script)).toContain(artifact);
    expect(checkMissingVaultArtifact(path.join(contracts, "test/drivers"), "vault.driver.ts")).toContain(artifact);
    expect(fs.existsSync(path.join(contracts, "out"))).toBe(false);
  }));
});
