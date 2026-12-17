import { execFile, execFileSync, spawnSync } from "node:child_process";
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
    env: { ...process.env, SOLANA_PROGRAM_SO: "", ANVIL_RPC_URL: "" },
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
  expect(yaml).toContain("~/.quint");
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
      "contracts:deploy:dry-run": "forge script script/Deploy.s.sol --root contracts --offline",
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
      scripts: { dev: "pnpm --filter @plain-store/app dev", test: "pnpm --filter @plain-store/app test" },
    });
    expect(readJson(path.join(target, "apps/app/package.json"))).toMatchObject({ name: "@plain-store/app" });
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
    const ui = '  // The app\'s own UI workspace.\n  ui: {\n    path: "ui",\n  },\n';
    expect(bosApp).toContain(`${ui}  // Attached plugins`);
    expect(bosApp.replace('    path: "api",\n', "").replace(ui, "")).toBe(fixture.files["bos.app.ts"]);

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

  test("--target rust scaffolds pure Cargo workspace with gen/ member, forbid(unsafe_code), strict workspace lints, zero duplicated state, and JSONL v2 driver", () => withTempDir(async (cwd) => {
    execFileSync("git", ["init", "--quiet"], { cwd });
    const out = await runCli(["rust-core", "--target", "rust", "--no-install"], cwd);
    expect(out).toContain("vibestack emulate twins --run journey-42 --json");
    expect(out).not.toContain("pnpm exec vibestack emulate");
    expect(out).toContain("have that repository's CI run vibestack doctor --install and vibestack check --frozen in rust-core.");
    const target = path.join(cwd, "rust-core");
    expect(fs.existsSync(path.join(target, "package.json"))).toBe(false);
    expect(fs.globSync("**/package.json", { cwd: target })).toEqual([]);
    const cargoToml = fs.readFileSync(path.join(target, "Cargo.toml"), "utf8");
    expect(cargoToml).toContain('members = ["gen"]');
    expect(cargoToml).toContain("[workspace.lints.rust]");
    expect(cargoToml).toContain('unsafe_code = "forbid"');
    expect(cargoToml).toContain("[workspace.lints.clippy]");
    for (const lint of ["unwrap_used", "expect_used", "panic", "todo", "unimplemented", "dbg_macro", "exit", "mem_forget", "await_holding_lock", "undocumented_unsafe_blocks"]) {
      expect(cargoToml).toContain(`${lint} = "deny"`);
    }
    expect(cargoToml).toContain('[profile.dev.package."*"]');
    expect(cargoToml).toContain("debug = 0");
    expect(cargoToml).toContain('vs_spec_gen = { path = "gen" }');
    expect(fs.readFileSync(path.join(target, "rust-toolchain.toml"), "utf8")).toContain('channel = "stable"');
    const denyToml = fs.readFileSync(path.join(target, "deny.toml"), "utf8");
    expect(denyToml).toContain("[advisories]");
    expect(denyToml).toContain("[licenses]");
    expect(denyToml).toContain('wildcards = "deny"');
    const libRs = fs.readFileSync(path.join(target, "src/lib.rs"), "utf8");
    const mainRs = fs.readFileSync(path.join(target, "src/main.rs"), "utf8");
    const driverRs = fs.readFileSync(path.join(target, "src/bin/driver.rs"), "utf8");
    const testRs = fs.readFileSync(path.join(target, "tests/counter.rs"), "utf8");
    for (const src of [libRs, mainRs, driverRs]) {
      expect(src).toContain("#![forbid(unsafe_code)]");
      expect(src).not.toContain(".expect(");
      expect(src).not.toContain(".unwrap()");
    }
    expect(libRs).toContain("vs_spec_gen::counter_machine");
    expect(libRs).not.toMatch(/pub struct Counter\s*\{/);
    expect(driverRs).toContain("vs_spec_gen::counter_conformance");
    expect(driverRs).toContain("run_typed_jsonl_v2");
    expect(driverRs).not.toContain('"ok"');
    expect(testRs).toContain('spec/counter/index.md, "Story: Count up"');
    expect(testRs).toContain("use rust_core::CounterService");
    const rustDockerfile = fs.readFileSync(path.join(target, "Dockerfile"), "utf8");
    expect(rustDockerfile).toContain("AS builder");
    expect(rustDockerfile).toContain("AS runtime");
    expect(rustDockerfile).toContain("COPY rust-toolchain.toml Cargo.toml Cargo.lock ./");
    expect(rustDockerfile).toContain("cargo build --release --bin rust_core --locked");
    expect(rustDockerfile).toContain("USER app");
    expect(readJson(path.join(target, "vibestack.json"))).toMatchObject({
      defaults: { lang: "rust" },
      spec: {
        owners: {
          counter: {
            dir: ".",
            lang: "rust",
            drivers: { counter: "cargo run --quiet --bin driver" },
          },
        },
      },
    });
    expect(out).toContain("vibestack check");
  }));

  test("--target python scaffolds canonical Python omakase pyproject, gen/ machine imports, zero duplicated state, and JSONL v2 run_driver", () => withTempDir(async (cwd) => {
    await runCli(["py-service", "--target", "python", "--no-install"], cwd);
    const target = path.join(cwd, "py-service");
    expect(fs.globSync("**/package.json", { cwd: target })).toEqual([]);
    const pyproject = fs.readFileSync(path.join(target, "pyproject.toml"), "utf8");
    for (const dep of ["pydantic>=2.10", "pytest>=8.3.0", "pytest-xdist>=3.6.0", "hypothesis", "pyright", "ruff"]) {
      expect(pyproject).toContain(dep);
    }
    expect(pyproject).toContain("[build-system]");
    expect(pyproject).toContain('requires = ["hatchling"]');
    expect(pyproject).toContain('build-backend = "hatchling.build"');
    expect(pyproject).toContain('packages = ["src/py_service"]');
    for (const unused of ["fastapi", "uvicorn", "httpx", "textual"]) {
      expect(pyproject, `python starter pyproject.toml should not include unused ${unused}`).not.toContain(unused);
    }
    expect(pyproject).toContain('select = ["E", "F", "W", "I", "B", "S", "UP", "SIM", "T20", "BLE", "ARG", "RUF", "C901"]');
    expect(pyproject).toContain('known-first-party = ["gen", "py_service"]');
    expect(pyproject).toContain("[tool.pyright]");
    expect(pyproject).toContain('include = ["src", "tests", "gen"]');
    expect(pyproject).toContain('reportUnnecessaryTypeIgnoreComment = "error"');
    const pyIgnore = fs.readFileSync(path.join(target, ".gitignore"), "utf8");
    for (const pattern of [".mypy_cache/", ".hypothesis/", ".ty_cache/", ".coverage", "*.egg-info/"]) {
      expect(pyIgnore).toContain(pattern);
    }
    const servicePy = fs.readFileSync(path.join(target, "src/py_service/service.py"), "utf8");
    expect(servicePy).toContain("from gen.counter_machine import");
    expect(servicePy).not.toContain("class Counter:");
    expect(servicePy).toContain("return Ok(res.value.state)");
    expect(fs.readFileSync(path.join(target, "src/py_service/__main__.py"), "utf8")).toContain("from .service import main");
    const driverPy = fs.readFileSync(path.join(target, "tests/drivers/counter.py"), "utf8");
    expect(driverPy).toContain("from gen._conformance import Outcome, run_driver");
    expect(driverPy).toContain("run_driver(CounterDriver())");
    expect(driverPy).toContain(".receive_accepted(raw)");
    expect(driverPy).not.toContain("gen.counter_machine");
    expect(driverPy).not.toContain('"ok"');
    const testPy = fs.readFileSync(path.join(target, "tests/test_counter.py"), "utf8");
    expect(testPy).toContain('spec/counter/index.md, "Story: Count up"');
    expect(testPy).toContain("from py_service import CounterService");
    const pyDockerfile = fs.readFileSync(path.join(target, "Dockerfile"), "utf8");
    expect(pyDockerfile).toContain("AS builder");
    expect(pyDockerfile).toContain("AS runtime");
    expect(pyDockerfile).toContain("uv sync --no-dev");
    expect(pyDockerfile).toContain("USER app");
    expect(pyDockerfile).toContain('CMD ["python", "-m", "py_service"]');
    const pyConfig = readJson(path.join(target, "vibestack.json"));
    expect(pyConfig.defaults).toEqual({ lang: "python" });
    expect(pyConfig.studio).toEqual({ dev: "uv run python -m py_service" });
    expect((pyConfig.spec as { owners: Record<string, unknown> }).owners.counter).toEqual({
      dir: ".",
      lang: "python",
      faces: { hypothesis: true },
      drivers: { counter: { command: "uv run python tests/drivers/counter.py", probeRaw: true } },
    });
    await runCli(["alpha", "--target", "python", "--no-install"], cwd);
    const alpha = path.join(cwd, "alpha", "tests");
    expect(fs.readFileSync(path.join(alpha, "test_counter.py"), "utf8")).toContain("from alpha import CounterService\nfrom gen.counter_machine import");
    expect(fs.readFileSync(path.join(alpha, "drivers/counter.py"), "utf8")).toContain("from alpha import CounterService\nfrom gen._conformance import");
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

  test("--target hybrid-rust-ts and --target hybrid-python-ts share spec/ with gen/ imports, owner-relative drivers, and JSONL v2", () => withTempDir(async (cwd) => {
    await runCli(["rust-web", "--target", "hybrid-rust-ts", "--no-install"], cwd);
    const rustHybrid = path.join(cwd, "rust-web");
    const rustCargo = fs.readFileSync(path.join(rustHybrid, "apps/api/Cargo.toml"), "utf8");
    expect(rustCargo).toContain('members = ["gen"]');
    expect(rustCargo).toContain('[profile.dev.package."*"]');
    expect(rustCargo).toContain("debug = 0");
    expect(rustCargo).toContain('apps_api_gen = { path = "gen" }');
    expect(fs.readFileSync(path.join(rustHybrid, "apps/api/src/lib.rs"), "utf8")).toContain("#![forbid(unsafe_code)]");
    expect(fs.readFileSync(path.join(rustHybrid, "apps/api/src/lib.rs"), "utf8")).toContain("apps_api_gen::counter_machine");
    const rustDriver = fs.readFileSync(path.join(rustHybrid, "apps/api/src/bin/driver.rs"), "utf8");
    expect(rustDriver).toContain("#![forbid(unsafe_code)]");
    expect(rustDriver).toContain("apps_api_gen::counter_conformance");
    expect(rustDriver).toContain("run_typed_jsonl_v2");
    expect(rustDriver).not.toContain('"ok"');
    expect(fs.existsSync(path.join(rustHybrid, "apps/web/package.json"))).toBe(true);
    expect(readJson(path.join(rustHybrid, "vibestack.json"))).toMatchObject({
      spec: {
        owners: {
          counter: {
            dir: "apps/api",
            lang: "rust",
            targets: ["rust", "ts"],
            drivers: { counter: "cargo run --quiet --bin driver" },
          },
          web: { dir: "apps/web", lang: "ts" },
        },
      },
    });

    await runCli(["py-web", "--target", "hybrid-python-ts", "--runtime", "plain", "--no-install"], cwd);
    const pyHybrid = path.join(cwd, "py-web");
    for (const hybrid of [rustHybrid, pyHybrid]) {
      expect(readJson(path.join(hybrid, "vibestack.json"))).toMatchObject({
        defaults: { lang: "specs-only" },
        spec: { owners: { web: { dir: "apps/web", lang: "ts" } } },
      });
      const journey = fs.readFileSync(path.join(hybrid, "apps/web/test/counter.test.tsx"), "utf8");
      expect(journey).toContain('spec/counter/index.md, "Story: Count up"');
      expect(journey).toContain('from "../../api/gen/counter.ts"');
      expect(journey).toContain("renderToStaticMarkup(<App />)");
    }
    expect(fs.readFileSync(path.join(pyHybrid, "apps/api/pyproject.toml"), "utf8")).toContain('include = ["src", "tests", "gen"]');
    expect(fs.readFileSync(path.join(pyHybrid, "apps/api/src/py_web_api/service.py"), "utf8")).toContain("from gen.counter_machine import");
    const pyDriver = fs.readFileSync(path.join(pyHybrid, "apps/api/tests/drivers/counter.py"), "utf8");
    expect(pyDriver).toContain("run_driver(CounterDriver())");
    expect(pyDriver).toContain(".receive_accepted(raw)");
    expect(pyDriver).not.toContain("gen.counter_machine");
    expect(pyDriver).not.toContain('"ok"');
    expect(readJson(path.join(pyHybrid, "vibestack.json"))).toMatchObject({
      spec: {
        owners: {
          counter: {
            dir: "apps/api",
            lang: "python",
            targets: ["python", "ts"],
            drivers: {
              counter: {
                command: "uv run python tests/drivers/counter.py",
                probeRaw: true,
              },
            },
          },
        },
      },
    });
    expect(fs.readFileSync(path.join(pyHybrid, "apps/api/pyproject.toml"), "utf8")).toContain('packages = ["src/py_web_api"]');
    expect(fs.readFileSync(path.join(pyHybrid, "apps/api/pyproject.toml"), "utf8")).toContain('venvPath = "."\nvenv = ".venv"');
    expect(fs.readFileSync(path.join(rustHybrid, "rust-toolchain.toml"), "utf8")).toContain('channel = "stable"');
    expect(fs.existsSync(path.join(rustHybrid, "apps/api/deny.toml"))).toBe(true);
    expect(fs.existsSync(path.join(pyHybrid, "apps/web/package.json"))).toBe(true);
    expect(fs.readFileSync(path.join(pyHybrid, "apps/web/package.json"), "utf8")).not.toContain('"effect"');
  }));

  test("the EVM workspace uses Foundry, generated conformance, a real JSONL driver and a cached Node workflow", () => withTempDir(async (cwd) => {
    await runCli(["vault-evm", "--target", "evm", "--no-install"], cwd);
    const target = path.join(cwd, "vault-evm");
    checkVaultScaffold(target);
    expect(fs.existsSync(path.join(target, "apps/web/wagmi.config.ts"))).toBe(true);
    expect(readJson(path.join(target, "vibestack.json"))).toMatchObject({
      spec: { owners: { vault: { dir: "contracts", lang: "solidity", verify: "none", drivers: { vault: "node test/drivers/vault.driver.ts" } } } },
    });
    const workflow = assertValidCachedWorkflow(target, { node: true });
    expect(workflow).toContain("foundry-rs/foundry-toolchain");
    expect(workflow).toContain("contracts/.spec-cache");
  }));

  test("--target evm with halmos and revm modules scaffolds Foundry, src/gen/IVault.sol, JSONL v2 drivers, wagmi, Halmos, and revm crate", () => withTempDir(async (cwd) => {
    await runCli(["vault-evm", "--target", "evm", "--with", "halmos,revm", "--no-install"], cwd);
    const target = path.join(cwd, "vault-evm");
    checkVaultScaffold(target);
    expect(fs.existsSync(path.join(target, "contracts/test/VaultEvm.halmos.t.sol"))).toBe(true);
    const revmCargo = fs.readFileSync(path.join(target, "crates/driver-revm/Cargo.toml"), "utf8");
    expect(revmCargo).toContain("[lints.rust]");
    expect(revmCargo).toContain('unsafe_code = "forbid"');
    expect(revmCargo).toContain('unwrap_used = "deny"');
    expect(fs.readFileSync(path.join(target, "rust-toolchain.toml"), "utf8")).toContain('channel = "stable"');
    const revmDriver = fs.readFileSync(path.join(target, "crates/driver-revm/src/main.rs"), "utf8");
    expect(revmDriver).toContain("#![forbid(unsafe_code)]");
    expect(revmDriver).toContain("revm::Evm");
    expect(revmDriver).toContain("InMemoryDB");
    expect(revmDriver).toContain("transact_commit");
    expect(revmDriver).toContain("load_creation_bytecode");
    expect(revmDriver).not.toContain('"ok"');
    expect(fs.existsSync(path.join(target, "apps/web/wagmi.config.ts"))).toBe(true);
    expect(readJson(path.join(target, "vibestack.json"))).toMatchObject({
      spec: {
        owners: {
          vault: {
            dir: "contracts",
            lang: "solidity",
            verify: "halmos",
            drivers: { vault: "node test/drivers/vault.driver.ts" },
          },
        },
      },
    });
  }));

  test("--target solana with trident scaffolds Pinocchio/Codama/LiteSVM/Mollusk/Trident with forbid(unsafe_code) and JSONL v2 driver", () => withTempDir(async (cwd) => {
    await runCli(["vault-sol", "--target", "solana", "--with", "trident", "--no-install"], cwd);
    const target = path.join(cwd, "vault-sol");
    expect(fs.existsSync(path.join(target, "Anchor.toml"))).toBe(true);
    expect(fs.existsSync(path.join(target, "programs/vault_sol/codama.json"))).toBe(true);
    const idl = fs.readFileSync(path.join(target, "programs/vault_sol/idl.json"), "utf8");
    expect(idl).toContain("DepositRefused");
    expect(idl).toContain("WithdrawRefused");
    const solCargo = fs.readFileSync(path.join(target, "Cargo.toml"), "utf8");
    expect(solCargo).toContain('members = ["programs/vault_sol/gen", "programs/vault_sol"]');
    expect(solCargo).toContain('exit = "deny"');
    expect(fs.readFileSync(path.join(target, "rust-toolchain.toml"), "utf8")).toContain('channel = "stable"');
    expect(fs.existsSync(path.join(target, "deny.toml"))).toBe(true);
    expect(fs.readFileSync(path.join(target, "programs/vault_sol/Cargo.toml"), "utf8")).toContain('programs_vault_sol_gen = { path = "gen" }');
    const solLibRs = fs.readFileSync(path.join(target, "programs/vault_sol/src/lib.rs"), "utf8");
    expect(solLibRs).toContain("#![forbid(unsafe_code)]");
    expect(solLibRs).toContain("impl SpecProgram for Vault");
    expect(solLibRs).toContain("fn apply(&mut self, event: &Event, by: &String) -> Result<(), Self::Error>");
    expect(solLibRs).not.toContain("fn deposit(");
    expect(solLibRs).not.toContain("fn withdraw(");
    expect(solLibRs).toContain("programs_vault_sol_gen::vault_spec");
    const molluskRs = fs.readFileSync(path.join(target, "programs/vault_sol/tests/mollusk.rs"), "utf8");
    expect(molluskRs).toContain("ReferenceSpecProgram");
    expect(molluskRs).toContain("Event::Deposit");
    expect(molluskRs).toContain("vault.apply(&deposit");
    expect(molluskRs).toContain("reference.apply(&deposit");
    expect(molluskRs).toContain("check_transition(");
    const solDriver = fs.readFileSync(path.join(target, "programs/vault_sol/test/drivers/vault.driver.ts"), "utf8");
    expect(solDriver).not.toContain("ok: true");
    expect(solDriver).not.toContain("offline fallback");
    expect(solDriver).toContain('isFailedTx(result) ? "refused" : "accepted"');
    expect(solDriver).toContain("addProgramFromFile");
    expect(solDriver).toContain("sendTransaction");
    expect(solDriver).toContain("getAccount");
    expect(solDriver).toContain("setAccount");
    expect(solDriver).toContain("SOLANA_PROGRAM_SO");
    expect(readJson(path.join(target, "package.json"))).toMatchObject({
      scripts: {
        "program:build": "cargo build-sbf --manifest-path programs/vault_sol/Cargo.toml",
        "program:build:verifiable": "anchor build --verifiable",
      },
    });
    expect(fs.existsSync(path.join(target, "trident-tests/Cargo.toml"))).toBe(true);
    const solProgCargo = fs.readFileSync(path.join(target, "programs/vault_sol/Cargo.toml"), "utf8");
    expect(solProgCargo).not.toContain("pinocchio");
    expect(solProgCargo).not.toContain("mollusk-svm");
    expect(fs.readFileSync(path.join(target, "package.json"), "utf8")).not.toContain("@solana/kit");
    expect(fs.readFileSync(path.join(target, "apps/web/package.json"), "utf8")).not.toContain("@solana/kit");
    expect(readJson(path.join(target, "vibestack.json"))).toMatchObject({
      spec: {
        owners: {
          vault: {
            dir: "programs/vault_sol",
            lang: "solana",
            drivers: { vault: "node test/drivers/vault.driver.ts" },
          },
        },
      },
    });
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

  test("--target tauri and --target native-uniffi scaffold desktop and mobile native workspaces with forbid(unsafe_code), gen/ crates, strict lints, and JSONL v2 drivers", () => withTempDir(async (cwd) => {
    await runCli(["desk-app", "--target", "tauri", "--no-install"], cwd);
    const tauri = path.join(cwd, "desk-app");
    const tauriRootCargo = fs.readFileSync(path.join(tauri, "Cargo.toml"), "utf8");
    expect(tauriRootCargo).toContain('members = ["crates/core/gen", "crates/core", "src-tauri"]');
    expect(tauriRootCargo).toContain("[workspace.lints.rust]");
    expect(tauriRootCargo).toContain('unsafe_code = "forbid"');
    expect(tauriRootCargo).toContain("[workspace.lints.clippy]");
    expect(tauriRootCargo).toContain('[profile.dev.package."*"]');
    expect(tauriRootCargo).toContain("debug = 0");
    const tauriCoreCargo = fs.readFileSync(path.join(tauri, "crates/core/Cargo.toml"), "utf8");
    expect(tauriCoreCargo).toContain('crates_core_gen = { path = "gen" }');
    expect(tauriCoreCargo).toContain("workspace = true");
    const tauriCoreLib = fs.readFileSync(path.join(tauri, "crates/core/src/lib.rs"), "utf8");
    const tauriDriver = fs.readFileSync(path.join(tauri, "crates/core/src/bin/driver.rs"), "utf8");
    const tauriLib = fs.readFileSync(path.join(tauri, "src-tauri/src/lib.rs"), "utf8");
    const tauriMain = fs.readFileSync(path.join(tauri, "src-tauri/src/main.rs"), "utf8");
    const tauriBuildRs = fs.readFileSync(path.join(tauri, "src-tauri/build.rs"), "utf8");
    for (const src of [tauriCoreLib, tauriDriver, tauriLib, tauriMain, tauriBuildRs]) {
      expect(src).toContain("#![forbid(unsafe_code)]");
      expect(src).not.toContain(".unwrap()");
      expect(src).not.toContain(".expect(");
    }
    expect(tauriLib).toContain("tauri::State<'_, CounterService>");
    expect(tauriLib).toContain("tauri::Builder::default()");
    expect(tauriLib).toContain(".manage(CounterService::new())");
    expect(tauriLib).toContain("tauri::generate_handler![");
    expect(tauriLib).toContain("tauri::generate_context!()");
    expect(tauriLib).not.toContain("let _ = increment_counter(1);");
    expect(tauriBuildRs).toContain("tauri_build::build()");
    expect(fs.readFileSync(path.join(tauri, "src-tauri/Cargo.toml"), "utf8")).toContain("tauri-build");
    expect(fs.readFileSync(path.join(tauri, "rust-toolchain.toml"), "utf8")).toContain('channel = "stable"');
    expect(fs.existsSync(path.join(tauri, "deny.toml"))).toBe(true);
    expect(tauriCoreLib).toContain("crates_core_gen::counter_machine");
    expect(tauriCoreLib).not.toMatch(/pub struct Counter\s*\{/);
    expect(tauriDriver).toContain("crates_core_gen::counter_conformance");
    expect(tauriDriver).toContain("run_typed_jsonl_v2");
    expect(fs.existsSync(path.join(tauri, "crates/core/tests/counter.rs"))).toBe(true);
    expect(readJson(path.join(tauri, "src-tauri/tauri.conf.json"))).toMatchObject({
      build: { beforeDevCommand: "pnpm --filter @desk-app/web dev", beforeBuildCommand: "pnpm --filter @desk-app/web build" },
      bundle: { active: true, targets: "all" },
    });
    expect(readJson(path.join(tauri, "apps/web/package.json"))).toMatchObject({ name: "@desk-app/web" });
    expect(readJson(path.join(tauri, "package.json"))).toMatchObject({
      scripts: {
        "tauri:build": "cargo tauri build",
        "package:release": "cargo tauri build",
      },
    });
    const tauriRelease = fs.readFileSync(path.join(tauri, ".github/workflows/release.yml"), "utf8");
    expect(tauriRelease).toContain("pnpm package:release");
    expect(tauriRelease).toContain("actions/checkout@v7");
    expect(tauriRelease).toContain("pnpm/action-setup@v6");
    expect(tauriRelease).toContain("actions/setup-node@v7");
    expect(tauriCoreCargo).not.toMatch(/^serde\s*=/m);
    expect(tauriCoreCargo).toContain('serde_json = "1"');
    expect(fs.existsSync(path.join(tauri, "src-tauri/capabilities/default.json"))).toBe(true);
    expect(fs.readFileSync(path.join(tauri, "apps/web/package.json"), "utf8")).not.toContain("@tauri-apps/api");
    expect(readJson(path.join(tauri, "vibestack.json"))).toMatchObject({
      spec: {
        owners: {
          counter: {
            dir: "crates/core",
            lang: "rust",
            drivers: { counter: "cargo run --quiet -p desk_app_core --bin driver" },
          },
        },
      },
    });

    await runCli(["mobile-core", "--target", "native-uniffi", "--no-install"], cwd);
    const native = path.join(cwd, "mobile-core");
    expect(fs.globSync("**/package.json", { cwd: native })).toEqual([]);
    const nativeRootCargo = fs.readFileSync(path.join(native, "Cargo.toml"), "utf8");
    expect(nativeRootCargo).toContain('members = ["crates/core/gen", "crates/core"]');
    expect(nativeRootCargo).toContain("[workspace.lints.rust]");
    expect(nativeRootCargo).toContain('unsafe_code = "forbid"');
    expect(nativeRootCargo).toContain("[workspace.lints.clippy]");
    expect(nativeRootCargo).toContain('[profile.dev.package."*"]');
    expect(nativeRootCargo).toContain("debug = 0");
    const nativeCoreCargo = fs.readFileSync(path.join(native, "crates/core/Cargo.toml"), "utf8");
    expect(nativeCoreCargo).toContain('crates_core_gen = { path = "gen" }');
    expect(nativeCoreCargo).toContain("workspace = true");
    const nativeCoreLib = fs.readFileSync(path.join(native, "crates/core/src/lib.rs"), "utf8");
    const nativeDriver = fs.readFileSync(path.join(native, "crates/core/src/bin/driver.rs"), "utf8");
    const nativeBindgen = fs.readFileSync(path.join(native, "crates/core/src/bin/uniffi-bindgen.rs"), "utf8");
    for (const src of [nativeCoreLib, nativeDriver, nativeBindgen]) {
      expect(src).toContain("#![forbid(unsafe_code)]");
      expect(src).not.toContain(".unwrap()");
      expect(src).not.toContain(".expect(");
    }
    expect(nativeCoreLib).toContain("crates_core_gen::counter_machine");
    expect(nativeCoreLib).not.toMatch(/pub struct Counter\s*\{/);
    expect(nativeDriver).toContain("crates_core_gen::counter_conformance");
    expect(nativeDriver).toContain("run_typed_jsonl_v2");
    expect(fs.existsSync(path.join(native, "crates/core/tests/counter.rs"))).toBe(true);
    expect(fs.existsSync(path.join(native, "crates/core/uniffi.toml"))).toBe(true);
    expect(fs.existsSync(path.join(native, "uniffi.toml"))).toBe(false);
    expect(fs.readFileSync(path.join(native, "rust-toolchain.toml"), "utf8")).toContain('channel = "stable"');
    expect(fs.existsSync(path.join(native, "deny.toml"))).toBe(true);
    expect(nativeCoreCargo).toContain('name = "mobile_core_core"');
    expect(nativeCoreCargo).toContain('uniffi = ["crates_core_gen/uniffi"]');
    expect(fs.existsSync(path.join(native, "ios/Package.swift"))).toBe(true);
    const androidSettings = fs.readFileSync(path.join(native, "android/settings.gradle.kts"), "utf8");
    expect(androidSettings).toContain("mavenCentral()");
    expect(androidSettings).toContain("gradlePluginPortal()");
    const androidBuild = fs.readFileSync(path.join(native, "android/app/build.gradle.kts"), "utf8");
    expect(androidBuild).toContain("repositories {");
    expect(androidBuild).toContain("mavenCentral()");
    expect(fs.existsSync(path.join(native, "android/gradlew"))).toBe(true);
    const nativePkgScript = fs.readFileSync(path.join(native, "scripts/package-native.sh"), "utf8");
    expect(nativePkgScript).toContain("xcodebuild -create-xcframework");
    expect(nativePkgScript).toContain("cargo ndk");
    expect(nativePkgScript).toContain("--features uniffi --bin uniffi-bindgen");
    expect(nativePkgScript).toContain("assembleRelease");
    if (process.platform !== "win32") {
      await new Promise<void>((resolve, reject) => {
        execFile("bash", ["-n", path.join(native, "scripts/package-native.sh")], (err) => (err ? reject(err) : resolve()));
      });
      await new Promise<void>((resolve, reject) => {
        execFile("sh", ["-n", path.join(native, "android/gradlew")], (err) => (err ? reject(err) : resolve()));
      });
      expect((fs.statSync(path.join(native, "android/gradlew")).mode & 0o111) !== 0).toBe(true);
    }
    const nativeRelease = fs.readFileSync(path.join(native, ".github/workflows/release.yml"), "utf8");
    expect(nativeRelease).toContain("scripts/package-native.sh");
    expect(nativeRelease).toContain("--features uniffi");
    expect(nativeRelease).toContain("actions/checkout@v7");
    expect(nativeRelease).not.toContain("actions/checkout@v4");
    expect(nativeCoreCargo).not.toMatch(/^serde\s*=/m);
    expect(nativeCoreCargo).toContain('serde_json = "1"');
    expect(readJson(path.join(native, "vibestack.json"))).toMatchObject({
      spec: {
        owners: {
          counter: {
            dir: "crates/core",
            lang: "rust",
            faces: { uniffi: true },
            drivers: { counter: "cargo run --quiet -p mobile_core_core --bin driver" },
          },
        },
      },
    });
  }));

  test("standalone workflows pin released tools, isolate local versions and fail without a browser", () => withTempDir((cwd) => {
    const versions = ["0.3.4", "0.4.4-rc.1", "./local.tgz"];
    const workflows = versions.map((vibestackVersion) => {
      const workflow = baseCheckWorkflow({ node: false, vibestackVersion: normalizeVersionSpec(vibestackVersion, cwd), bombadil: true });
      validateWorkflow(workflow, { node: false });
      const pinned = !vibestackVersion.startsWith(".");
      const suffix = pinned ? "download/v" + vibestackVersion + "/vibestack-" + vibestackVersion + ".tgz" : "latest/download/vibestack.tgz";
      expect(workflow).toContain(`CLI_SOURCE: "https://github.com/lalalune/vibestack/releases/${suffix}"`);
      expect(workflow.includes('path: ~/.local/vibestack-cli')).toBe(pinned);
      expect(workflow.includes('--prefer-online "$CLI_SOURCE"')).toBe(!pinned);
      return workflow;
    });
    checkExploration(cwd, workflows);
  }));

  test("--example python-llm and --example rust-game prepare browser exploration without Node manifests or build/cache dirs", () => withTempDir(async (cwd) => {
    await runCli(["py-llm-demo", "--example", "python-llm", "--no-install"], cwd);
    const pyDir = path.join(cwd, "py-llm-demo");
    expect(fs.existsSync(path.join(pyDir, "pyproject.toml"))).toBe(true);
    expect(fs.existsSync(path.join(pyDir, "vibestack.json"))).toBe(true);
    expect(fs.existsSync(path.join(pyDir, "spec/index.md"))).toBe(true);
    expect(fs.existsSync(path.join(pyDir, "package.json"))).toBe(false);
    const pythonWorkflow = assertValidCachedWorkflow(pyDir, { node: false });
    expect(pythonWorkflow).toContain("uv sync --frozen");
    expect(pythonWorkflow).toContain('.verify == "crosshair"');
    expect(pythonWorkflow).toContain("uv pip install --python ./.venv/bin/python crosshair-tool==");
    expect(fs.existsSync(path.join(pyDir, "uv.lock"))).toBe(true);
    expect(fs.existsSync(path.join(pyDir, ".nvmrc"))).toBe(false);
    expect(fs.existsSync(path.join(pyDir, ".venv"))).toBe(false);
    expect(fs.existsSync(path.join(pyDir, "__pycache__"))).toBe(false);

    await runCli(["rust-game-demo", "--example", "rust-game", "--no-install"], cwd);
    const rustDir = path.join(cwd, "rust-game-demo");
    expect(fs.existsSync(path.join(rustDir, "Cargo.toml"))).toBe(true);
    expect(fs.existsSync(path.join(rustDir, "vibestack.json"))).toBe(true);
    expect(fs.existsSync(path.join(rustDir, "spec/index.md"))).toBe(true);
    expect(fs.existsSync(path.join(rustDir, "package.json"))).toBe(false);
    const rustWorkflow = assertValidCachedWorkflow(rustDir, { node: false });
    checkExploration(cwd, [pythonWorkflow, rustWorkflow]);
    expect(rustWorkflow).toContain("tool: nextest, sccache");
    expect(rustWorkflow).toContain("if: steps.rust-cache.outputs.kani == 'generated'");
    expect(rustWorkflow).toContain("cargo tree --locked --depth 0 --manifest-path gen/Cargo.toml");
    expect(rustWorkflow).toContain('sha256sum --check "$report.lock"');
    const proof = rustWorkflow.match(/grep -Fxq "([^"]+)" "\$report"/)?.[1].replaceAll("$expected", "3");
    expect(proof).toBe("Complete - 3 successfully verified harnesses, 0 failures, 3 total.");
    expect(proof).not.toBe("Complete - 0 successfully verified harnesses, 0 failures, 0 total.");
    expect(proof).not.toBe("Complete - 2 successfully verified harnesses, 0 failures, 3 total.");
    expect(proof).not.toBe("Complete - 1 successfully verified harnesses, 0 failures, 1 total.");
    if (process.env.GITHUB_ACTIONS || spawnSync("jq", ["--version"]).status === 0) {
      const selection = (config: unknown, workflow = rustWorkflow) => {
        const filter = workflow.match(/jq -r '([^']+)' vibestack\.json/)?.[1] ?? "";
        expect(filter).toContain("kani=generated");
        return execFileSync("jq", ["-r", filter], { input: JSON.stringify(config), encoding: "utf8" }).trim();
      };
      expect(selection(readJson(path.join(rustDir, "vibestack.json")))).toBe("kani=none");
      await runCli(["proof-demo", "--target", "rust", "--no-install"], cwd);
      const starter = readJson(path.join(cwd, "proof-demo", "vibestack.json"));
      expect(selection(starter)).toBe("kani=generated");
      expect(selection({ ...starter, stages: { verify: "kani" } })).toBe("kani=configured");
      expect(selection({ ...starter, defaults: { lang: "rust", stages: { verify: "none" } } })).toBe("kani=none");
      expect(selection({ ...starter, spec: { owners: { counter: { dir: ".", stages: { verify: "verus" } } } } })).toBe("kani=none");
      await runCli(["hybrid-proof-demo", "--target", "hybrid-rust-ts", "--no-install"], cwd);
      const hybridDir = path.join(cwd, "hybrid-proof-demo");
      const hybrid = readJson(path.join(hybridDir, "vibestack.json"));
      const hybridWorkflow = assertValidCachedWorkflow(hybridDir, { node: true });
      expect(selection(hybrid, hybridWorkflow)).toBe("kani=generated");
      expect(selection({ ...hybrid, stages: { verify: "kani" } }, hybridWorkflow)).toBe("kani=configured");
      expect(selection({ ...hybrid, stages: { verify: "none" } }, hybridWorkflow)).toBe("kani=none");
      expect(selection(starter, hybridWorkflow)).toBe("kani=none");
      expect(selection(hybrid)).toBe("kani=none");
    }
    expect(fs.existsSync(path.join(rustDir, "Cargo.lock"))).toBe(true);
    expect(fs.existsSync(path.join(rustDir, ".nvmrc"))).toBe(false);
    expect(fs.existsSync(path.join(rustDir, "target"))).toBe(false);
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
    if (/^ci-(?:ts-web|hybrid-|tauri|evm|solana)/.test(entry.dir)) {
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

  test("every polyglot target emits a valid, cached .github/workflows/check.yml with concurrency and toolchain caches", () => withTempDir(async (cwd) => {
    const pythonTarball = "https://registry.example/@repo/tools/v0.3.8/vibestack.tgz";
    const cases: readonly WorkflowCase[] = [
      ...retainedWorkflows,
      {
        dir: "ci-rust",
        args: ["ci-rust", "--target", "rust", "--no-install", "--vibestack-version", "./local.tgz"],
        node: false,
        expectContains: [
          "dtolnay/rust-toolchain@stable",
          "components: clippy, rustfmt",
          "taiki-e/install-action@v2",
          "tool: nextest, sccache",
          'CARGO_INCREMENTAL: "0"',
          "RUSTC_WRAPPER: sccache",
          'CARGO_PROFILE_DEV_DEBUG: "0"',
          'echo "SCCACHE_DIR=$HOME/.cache/sccache" >> "$GITHUB_ENV"',
          "~/.cache/sccache",
          "~/.cargo/registry/index",
          "~/.cargo/registry/cache",
          "~/.cargo/git/db",
          "hashFiles('**/Cargo.lock', '**/Cargo.toml', '**/rust-toolchain.toml')",
          "path: ~/.npm/_cacache",
          '--prefer-online "$CLI_SOURCE"',
          "**/rust-toolchain.toml",
          "https://github.com/lalalune/vibestack/releases/latest/download/vibestack.tgz",
        ],
        expectNotContains: ["path: ~/.local/vibestack-cli"],
      },
      {
        dir: "ci-python",
        args: ["ci-python", "--target", "python", "--no-install", "--vibestack-version", pythonTarball],
        node: false,
        expectContains: [
          "astral-sh/setup-uv@v6",
          "enable-cache: true",
          "PYTHONPYCACHEPREFIX: .spec-cache/pycache",
          "uv sync --frozen",
          "path: ~/.local/vibestack-cli",
          'test -x "$HOME/.local/vibestack-cli/bin/vibestack" || npm install',
          pythonTarball,
        ],
        expectNotContains: ["vibestack-cli-${{ runner.os }}-${{ runner.arch }}-vibestack"],
      },
      {
        dir: "ci-native-uniffi",
        args: ["ci-native-uniffi", "--target", "native-uniffi", "--no-install"],
        node: false,
        expectContains: [
          "dtolnay/rust-toolchain@stable",
          "~/.cargo/registry/index",
          "crates/*/.spec-cache",
        ],
      },
      {
        dir: "ci-hybrid-rust",
        args: ["ci-hybrid-rust", "--target", "hybrid-rust-ts", "--no-install"],
        node: true,
        expectContains: [
          "dtolnay/rust-toolchain@stable",
          "apps/api/target",
          "working-directory: apps/api",
          "apps/*/.spec-cache",
          "pnpm --dir apps/web run build",
        ],
      },
      {
        dir: "ci-hybrid-python",
        args: ["ci-hybrid-python", "--target", "hybrid-python-ts", "--no-install"],
        node: true,
        expectContains: [
          "astral-sh/setup-uv@v6",
          "enable-cache: true",
          "PYTHONPYCACHEPREFIX: ${{ github.workspace }}/.spec-cache/pycache",
          "uv sync --directory apps/api --frozen",
          "apps/*/.spec-cache",
          "pnpm --dir apps/web run build",
        ],
      },
      {
        dir: "ci-tauri",
        args: ["ci-tauri", "--target", "tauri", "--no-install"],
        node: true,
        expectContains: [
          "dtolnay/rust-toolchain@stable",
          "src-tauri/target",
          "crates/*/.spec-cache",
        ],
      },
      {
        dir: "ci-evm-addons",
        args: ["ci-evm-addons", "--target", "evm", "--with", "halmos,revm", "--no-install"],
        node: true,
        expectContains: [
          "~/.foundry",
          "~/.local/share/svm",
          "cache: false",
          "astral-sh/setup-uv@v6",
          "uv tool install halmos",
          "dtolnay/rust-toolchain@stable",
          "crates/driver-revm/target",
        ],
      },
      {
        dir: "ci-solana",
        args: ["ci-solana", "--target", "solana", "--no-install"],
        node: true,
        expectContains: [
          "dtolnay/rust-toolchain@stable",
          "~/.cargo/registry/index",
          "~/.local/share/solana",
          "~/.avm",
          'if [ -d "$dir" ]; then',
        ],
        expectNotContains: ["trident-tests/target"],
      },
      {
        dir: "ci-solana-trident",
        args: ["ci-solana-trident", "--target", "solana", "--with", "trident", "--no-install"],
        node: true,
        expectContains: [
          "dtolnay/rust-toolchain@stable",
          "~/.local/share/solana",
          "~/.avm",
          "trident-tests/target",
        ],
      },
    ];

    for (const entry of cases) await runCli([...entry.args], cwd);

    for (const entry of cases) {
      const targetDir = path.join(cwd, entry.dir);
      const yaml = checkWorkflow(cwd, entry);
      const toolchainPath = path.join(targetDir, "rust-toolchain.toml");
      if (yaml.includes("dtolnay/rust-toolchain@stable")) {
        expect(fs.existsSync(toolchainPath), `${entry.dir} missing rust-toolchain.toml`).toBe(true);
        const toolchain = fs.readFileSync(toolchainPath, "utf8");
        expect(toolchain).toContain('channel = "stable"');
        expect(toolchain).not.toMatch(/channel\s*=\s*"\d+\./);
        expect(yaml).toContain("taiki-e/install-action@v2");
        expect(yaml).toContain("tool: nextest, sccache, cargo-deny");
        expect(yaml).toContain("RUSTC_WRAPPER: sccache");
        expect(yaml).toContain("~/.cache/sccache");
        expect(yaml).not.toContain("SCCACHE_DIR: ~/.cache/sccache");
        expect(yaml).toContain("steps.rust-cache.outputs.compiler");
        expect(yaml).toContain("steps.rust-cache.outputs.dependencies");
        expect(yaml).toContain("cargo kani setup");
        expect(yaml).toContain("steps.kani-cache.outputs.cache-hit != 'true'");
        expect(yaml).toContain('if any(.. | objects; .verify == "kani") then "kani=configured"');
        expect(yaml).toContain("if: steps.rust-cache.outputs.kani == 'generated'");
        expect(yaml).toContain("cargo kani --manifest-path gen/Cargo.toml --output-format terse");
        expect(yaml).toContain("No generated Kani proof harness found");
        expect(yaml).toContain("(( expected > 0 ))");
        expect(yaml).toContain("expected=$(grep -rhE --include='*.rs' '^[[:space:]]*#\\[kani::proof\\][[:space:]]*$' gen/src | wc -l");
        expect(yaml).toContain("Kani did not verify all $expected generated harnesses");
      } else {
        expect(fs.existsSync(toolchainPath), `${entry.dir} should not emit rust-toolchain.toml`).toBe(false);
      }
    }
    expect(fs.readFileSync(path.join(cwd, "ci-python/.github/workflows/check.yml"), "utf8")).toMatch(
      /key: vibestack-cli-\$\{\{ runner\.os \}\}-\$\{\{ runner\.arch \}\}-v0\.3\.8-[a-f0-9]{20}/,
    );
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

  test("zero-bloat guarantees: no empty excluded dirs, stack-pure .gitignore, no unused deps, and clean ts-api tsconfig", () => withTempDir(async (cwd) => {
    await checkRetainedProjects(cwd);
    await runCli(["hyb-rust", "--target", "hybrid-rust-ts", "--no-install"], cwd);
    await runCli(["hyb-py", "--target", "hybrid-python-ts", "--no-install"], cwd);
    await runCli(["rust-clean", "--target", "rust", "--no-install"], cwd);

    const hybRustIgnore = fs.readFileSync(path.join(cwd, "hyb-rust", ".gitignore"), "utf8");
    expect(hybRustIgnore).toContain("target/");
    expect(hybRustIgnore).not.toContain(".venv/");
    expect(hybRustIgnore).not.toContain("__pycache__/");
    expect(fs.readFileSync(path.join(cwd, "hyb-rust", "apps/api/Cargo.toml"), "utf8")).not.toMatch(/^serde\s*=/m);
    const hybRustWebPkg = fs.readFileSync(path.join(cwd, "hyb-rust", "apps/web/package.json"), "utf8");
    expect(hybRustWebPkg).not.toContain('"effect"');
    expect(hybRustWebPkg).not.toContain('"@effect/vitest"');

    const hybPyIgnore = fs.readFileSync(path.join(cwd, "hyb-py", ".gitignore"), "utf8");
    expect(hybPyIgnore).toContain(".venv/");
    expect(hybPyIgnore).toContain("__pycache__/");
    expect(hybPyIgnore).not.toContain("target/");
    const hybPyProject = fs.readFileSync(path.join(cwd, "hyb-py", "apps/api/pyproject.toml"), "utf8");
    for (const unused of ["fastapi", "uvicorn", "httpx", "textual"]) {
      expect(hybPyProject).not.toContain(unused);
    }
    const hybPyWebPkg = fs.readFileSync(path.join(cwd, "hyb-py", "apps/web/package.json"), "utf8");
    expect(hybPyWebPkg).not.toContain('"effect"');
    expect(hybPyWebPkg).not.toContain('"@effect/vitest"');

    expect(fs.readFileSync(path.join(cwd, "rust-clean", "Cargo.toml"), "utf8")).not.toMatch(/^serde\s*=/m);
    checkNonCapIgnore(cwd, ["hyb-rust", "hyb-py"]);
  }));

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
    expect(fs.readFileSync(path.join(target, "spec/vault/index.md"), "utf8")).toContain("## Story: Deposit and withdraw");
    for (const file of [driver, fs.readFileSync(path.join(web, "src/App.tsx"), "utf8")]) {
      expect(file).toContain('spec/vault/index.md, "Story: Deposit and withdraw"');
    }
    const wagmi = fs.readFileSync(path.join(web, "wagmi.config.ts"), "utf8");
    expect(wagmi).toContain('foundry({ project: "../../contracts" })');
    expect(wagmi).toContain('out: "src/gen/wagmi.ts"');
    expect(driver).toMatch(/if \(!receipt\.contractAddress\) \{\s*throw new Error\(.Failed to deploy /);
    const close = probeDriver(contracts, script, [{ op: "close" }]);
    expect(close.status, close.stderr).toBe(0);
    expect(close.stdout).toBe("");
    const artifact = path.join(contracts, "out/VaultEvm.sol/VaultEvm.json");
    expect(fs.existsSync(artifact)).toBe(false);
    expect(checkMissingVaultArtifact(contracts, script)).toContain(artifact);
    expect(fs.existsSync(path.join(contracts, "out"))).toBe(false);
  }));

  test("Solana and EVM drivers fail loudly when compiled artifacts are missing (no silent JS mock fallback)", () => withTempDir(async (cwd) => {
    await runCli(["sol-loud", "--target", "solana", "--no-install"], cwd);
    await runCli(["evm-loud", "--target", "evm", "--no-install"], cwd);
    const solRes = probeDriver(path.join(cwd, "sol-loud/programs/sol_loud/test/drivers"), "vault.driver.ts", [{ op: "init" }]);
    expect(solRes.status).not.toBe(0);
    expect(solRes.stderr).toContain("program:build");
    checkMissingVaultArtifact(path.join(cwd, "evm-loud/contracts/test/drivers"), "vault.driver.ts");
  }));
});
