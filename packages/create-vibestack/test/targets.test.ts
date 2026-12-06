import { execFile, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, test } from "vitest";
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

async function withTempDir<T>(run: (dir: string) => Promise<T>): Promise<T> {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "create-vibestack-targets-")));
  try {
    return await run(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function runNode(args: string[], cwd: string): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(
      process.execPath,
      args,
      { cwd, encoding: "utf8", env: { ...process.env, ...gitIdentity } },
      (err, stdout) => (err ? reject(err) : resolve(stdout)),
    );
  });
}

function runCli(args: string[], cwd: string): Promise<string> {
  return runNode([cliPath, ...args], cwd);
}

function readJson(filePath: string): Record<string, unknown> {
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as Record<string, unknown>;
}

function assertValidCachedWorkflow(targetDir: string, options: { readonly node: boolean }): string {
  const workflowPath = path.join(targetDir, ".github/workflows/check.yml");
  expect(fs.existsSync(workflowPath), `missing .github/workflows/check.yml in ${targetDir}`).toBe(true);
  const yaml = fs.readFileSync(workflowPath, "utf8");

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
  expect(yaml).not.toMatch(/actions\/(?:checkout|setup-node|cache)@v[1-4]\b/);

  // Formal tools + spec/QA caches present on every target.
  expect(yaml).toContain("~/.cache/vibestack");
  expect(yaml).toContain("~/.quint");
  expect(yaml).toContain(".spec-cache");
  expect(yaml).toContain(".cache/qa");

  if (options.node) {
    expect(yaml).toContain("pnpm/action-setup@v6");
    expect(yaml).toContain("node-version-file: .nvmrc");
    expect(yaml).toContain("cache: pnpm");
    expect(yaml).toContain("pnpm install --frozen-lockfile --ignore-scripts");
    expect(yaml).toContain("pnpm exec vibestack doctor --install");
    expect(yaml).toContain("pnpm check --frozen");
  } else {
    expect(yaml).toContain('node-version: "26"');
    expect(yaml).toContain("~/.local/vibestack-cli");
    expect(yaml).toContain("vibestack doctor --install");
    expect(yaml).toContain("vibestack check --frozen");
    expect(yaml).not.toContain("pnpm/action-setup");
    expect(yaml).not.toContain("file:");
  }

  return yaml;
}

describe.concurrent("create-vibestack multi-target skeletons and overlays", () => {
  test("--lang ts --runtime plain emits gen/counter.store.ts with zero effect, zero .vibe files, eslint.config.js, vibestack/testing/vitest, and JSONL v2 driver", () => withTempDir(async (cwd) => {
    await runCli(["plain-store", "--lang", "ts", "--runtime", "plain", "--with", "design-system", "--no-install"], cwd);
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

  test("--target everything-dev scaffolds a real everything-dev app: App() descriptor, every-plugin api, MF ui, bos scripts, rc pins", () => withTempDir(async (cwd) => {
    await runCli(["my-counter", "--target", "everything-dev", "--no-install", "--vibestack-version", "./local-vs.tgz"], cwd);
    const target = path.join(cwd, "my-counter");

    const bosApp = fs.readFileSync(path.join(target, "bos.app.ts"), "utf8");
    expect(bosApp).toContain('// spec/counter/index.md, "Story: Manage the counter"');
    expect(bosApp).not.toContain("/**");
    expect(bosApp).toContain('import { App, API, UI } from "everything-dev/descriptor"');
    expect(bosApp).toContain("export default App({");
    expect(bosApp).toContain('release: "2.0.0-rc.48"');
    expect(bosApp).toContain('extends: "bos://dev.everything.near/everything.dev"');
    expect(bosApp).toContain("api: API({");
    expect(bosApp).toContain('ui: UI({ path: "ui" })');

    const apiIndex = fs.readFileSync(path.join(target, "api/src/index.ts"), "utf8");
    expect(apiIndex).toContain('import { createPlugin } from "every-plugin"');
    expect(apiIndex).toContain("export default createPlugin({");
    expect(apiIndex).toContain("createRouter: (builder) =>");
    expect(fs.readFileSync(path.join(target, "api/src/contract.ts"), "utf8")).toContain("oc.router({");
    expect(fs.readFileSync(path.join(target, "api/src/service.ts"), "utf8")).toContain('from "../gen/counter.ts"');
    expect(fs.readFileSync(path.join(target, "api/test/drivers/counter.ts"), "utf8")).toContain('from "../../gen/counter.ts"');
    for (const citedFile of [
      "api/src/contract.ts",
      "api/src/index.ts",
      "api/src/service.ts",
      "api/test/drivers/counter.ts",
      "ui/src/app.ts",
      "ui/src/router.tsx",
      "ui/src/lib/api.ts",
      "ui/src/lib/auth.ts",
      "ui/src/components/ui/button.tsx",
      "ui/src/components/expose.ts",
      "ui/src/routes/__root.tsx",
      "ui/src/routes/_public.tsx",
      "ui/src/routes/_public/counter.tsx",
      "ui/test/app.test.ts",
    ]) {
      expect(
        fs.readFileSync(path.join(target, citedFile), "utf8"),
        `${citedFile} missing story citation`,
      ).toContain('// spec/counter/index.md, "Story: Manage the counter"');
    }

    const apiPkg = readJson(path.join(target, "api/package.json"));
    expect(apiPkg.scripts).toMatchObject({ dev: "every-plugin dev", build: "every-plugin build" });
    expect(apiPkg.dependencies).toMatchObject({ "every-plugin": "catalog:", effect: "catalog:" });

    const uiPkg = readJson(path.join(target, "ui/package.json"));
    expect(uiPkg.scripts).toMatchObject({ dev: "every-plugin dev", build: "every-plugin build" });
    expect(uiPkg.dependencies).toMatchObject({ "everything-dev": "catalog:", react: "catalog:" });
    expect(fs.existsSync(path.join(target, "ui/src/app.ts"))).toBe(true);
    expect(fs.existsSync(path.join(target, "ui/src/router.tsx"))).toBe(true);
    expect(fs.existsSync(path.join(target, "ui/test/app.test.ts"))).toBe(true);
    expect(fs.existsSync(path.join(target, "ui/index.html"))).toBe(false);

    const rootPkg = readJson(path.join(target, "package.json"));
    expect(rootPkg).toMatchObject({
      engines: { node: ">=26" },
      packageManager: "pnpm@10.24.0",
    });
    expect(rootPkg.scripts).toMatchObject({
      dev: "spec gen && bos dev",
      build: "spec gen && bos build",
      deploy: "spec gen && bos deploy",
      check: "spec check",
      lint: "spec gen && bos types gen && eslint .",
      typecheck:
        "spec gen && bos types gen && bos build --dry-run && tsc --noEmit && pnpm --dir api run typecheck && pnpm --dir ui run typecheck",
    });
    expect(rootPkg.dependencies).toMatchObject({
      "everything-dev": "catalog:",
      "every-plugin": "catalog:",
      vibestack: `file:${path.join(cwd, "local-vs.tgz")}`,
    });

    const workspace = fs.readFileSync(path.join(target, "pnpm-workspace.yaml"), "utf8");
    expect(workspace).toContain("everything-dev: 2.0.0-rc.48");
    expect(workspace).toContain("every-plugin: 3.0.0-rc.20");
    expect(workspace).toContain('"@orpc/contract": 2.0.0-beta.45');
    expect(workspace).toContain("typescript: ^6.0.3");
    expect(workspace).toContain("effect: 4.1.1");
    expect(workspace).toContain("vitest: 5.1.0");
    expect(workspace).toContain('"@types/node": ^26.6.6');
    expect(workspace).not.toContain("typescript: 7.0.2");
    expect(workspace).not.toContain("effect: 4.1.4");
    expect(fs.readFileSync(path.join(target, "eslint.config.js"), "utf8")).toContain('ui/src/**/*.gen.ts');

    expect(readJson(path.join(target, "vibestack.json"))).toMatchObject({
      spec: {
        owners: {
          counter: { dir: "api", lang: "ts", runtime: "effect", faces: { effect: true, react: false } },
          ui: { dir: "ui", lang: "ts", runtime: "effect", faces: { effect: false, react: true } },
        },
      },
    });
    expect(fs.existsSync(path.join(target, "spec/counter/index.md"))).toBe(true);

    for (const invented of ["plugins", "scripts/pack-plugin.mjs", "Dockerfile", "api/src/server.ts", "ui/index.html", "ui/src/main.tsx", "ui/vite.config.ts"]) {
      expect(fs.existsSync(path.join(target, invented)), `everything-dev scaffold should not contain ${invented}`).toBe(false);
    }
  }));

  test("--target rust scaffolds pure Cargo workspace with gen/ member, forbid(unsafe_code), strict workspace lints, zero duplicated state, and JSONL v2 driver", () => withTempDir(async (cwd) => {
    execFileSync("git", ["init", "--quiet"], { cwd });
    const out = await runCli(["rust-core", "--target", "rust", "--no-install"], cwd);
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
    expect(driverRs).toContain("vs_spec_gen::_conformance");
    expect(driverRs).toContain("run_jsonl_v2");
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
    const driverPy = fs.readFileSync(path.join(target, "tests/drivers/counter.py"), "utf8");
    expect(driverPy).toContain("from gen._conformance import Outcome, run_driver");
    expect(driverPy).toContain("run_driver(CounterDriver())");
    expect(driverPy).not.toContain('"ok"');
    const testPy = fs.readFileSync(path.join(target, "tests/test_counter.py"), "utf8");
    expect(testPy).toContain('spec/counter/index.md, "Story: Count up"');
    expect(testPy).toContain("from py_service import CounterService");
    const pyDockerfile = fs.readFileSync(path.join(target, "Dockerfile"), "utf8");
    expect(pyDockerfile).toContain("AS builder");
    expect(pyDockerfile).toContain("AS runtime");
    expect(pyDockerfile).toContain("uv sync --no-dev");
    expect(pyDockerfile).toContain("USER app");
    const pyConfig = readJson(path.join(target, "vibestack.json"));
    expect(pyConfig.defaults).toEqual({ lang: "python" });
    expect((pyConfig.spec as { owners: Record<string, unknown> }).owners.counter).toEqual({
      dir: ".",
      lang: "python",
      faces: { hypothesis: true },
      drivers: { counter: { command: "uv run python tests/drivers/counter.py", probeRaw: true } },
    });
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
    expect(rustDriver).toContain("apps_api_gen::_conformance");
    expect(rustDriver).toContain("run_jsonl_v2");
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
    expect(fs.readFileSync(path.join(pyHybrid, "apps/api/pyproject.toml"), "utf8")).toContain('include = ["src", "tests", "gen"]');
    expect(fs.readFileSync(path.join(pyHybrid, "apps/api/src/py_web_api/service.py"), "utf8")).toContain("from gen.counter_machine import");
    const pyDriver = fs.readFileSync(path.join(pyHybrid, "apps/api/tests/drivers/counter.py"), "utf8");
    expect(pyDriver).toContain("run_driver(CounterDriver())");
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
    expect(fs.readFileSync(path.join(rustHybrid, "rust-toolchain.toml"), "utf8")).toContain('channel = "stable"');
    expect(fs.existsSync(path.join(rustHybrid, "apps/api/deny.toml"))).toBe(true);
    expect(fs.existsSync(path.join(pyHybrid, "apps/web/package.json"))).toBe(true);
    expect(fs.readFileSync(path.join(pyHybrid, "apps/web/package.json"), "utf8")).not.toContain('"effect"');
  }));

  test("--target evm with halmos and revm modules scaffolds Foundry, src/gen/IVault.sol, JSONL v2 drivers, wagmi, Halmos, and revm crate", () => withTempDir(async (cwd) => {
    await runCli(["vault-evm", "--target", "evm", "--with", "halmos,revm", "--no-install"], cwd);
    const target = path.join(cwd, "vault-evm");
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
    const strippedWorkspace = fs.readFileSync(path.join(target, "pnpm-workspace.yaml"), "utf8");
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
    expect(tauriDriver).toContain("crates_core_gen::_conformance");
    expect(tauriDriver).toContain("run_jsonl_v2");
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
    expect(nativeDriver).toContain("crates_core_gen::_conformance");
    expect(nativeDriver).toContain("run_jsonl_v2");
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

  test("--example python-llm and --example rust-game scaffold non-Node examples without Node workflow files or build/cache dirs", () => withTempDir(async (cwd) => {
    await runCli(["py-llm-demo", "--example", "python-llm", "--no-install"], cwd);
    const pyDir = path.join(cwd, "py-llm-demo");
    expect(fs.existsSync(path.join(pyDir, "pyproject.toml"))).toBe(true);
    expect(fs.existsSync(path.join(pyDir, "vibestack.json"))).toBe(true);
    expect(fs.existsSync(path.join(pyDir, "spec/index.md"))).toBe(true);
    expect(fs.existsSync(path.join(pyDir, "package.json"))).toBe(false);
    expect(fs.existsSync(path.join(pyDir, ".github/workflows/check.yml"))).toBe(false);
    expect(fs.existsSync(path.join(pyDir, ".nvmrc"))).toBe(false);
    expect(fs.existsSync(path.join(pyDir, ".venv"))).toBe(false);
    expect(fs.existsSync(path.join(pyDir, "__pycache__"))).toBe(false);

    await runCli(["rust-game-demo", "--example", "rust-game", "--no-install"], cwd);
    const rustDir = path.join(cwd, "rust-game-demo");
    expect(fs.existsSync(path.join(rustDir, "Cargo.toml"))).toBe(true);
    expect(fs.existsSync(path.join(rustDir, "vibestack.json"))).toBe(true);
    expect(fs.existsSync(path.join(rustDir, "spec/index.md"))).toBe(true);
    expect(fs.existsSync(path.join(rustDir, "package.json"))).toBe(false);
    expect(fs.existsSync(path.join(rustDir, ".github/workflows/check.yml"))).toBe(false);
    expect(fs.existsSync(path.join(rustDir, ".nvmrc"))).toBe(false);
    expect(fs.existsSync(path.join(rustDir, "target"))).toBe(false);

    const src = path.join(cwd, "copy-src");
    const dst = path.join(cwd, "copy-dst");
    fs.mkdirSync(src, { recursive: true });
    fs.writeFileSync(path.join(src, "vibestack.json"), "{}\n");
    for (const excluded of ["target", ".venv", ".hypothesis", ".pytest_cache", ".ruff_cache", "__pycache__"]) {
      fs.mkdirSync(path.join(src, excluded), { recursive: true });
      fs.writeFileSync(path.join(src, excluded, "artifact"), "skip\n");
    }
    await copyDirectory(src, dst, { skipLockfile: true });
    expect(fs.existsSync(path.join(dst, "vibestack.json"))).toBe(true);
    for (const excluded of ["target", ".venv", ".hypothesis", ".pytest_cache", ".ruff_cache", "__pycache__"]) {
      expect(fs.existsSync(path.join(dst, excluded))).toBe(false);
    }
  }));

  test("every polyglot target emits a valid, cached .github/workflows/check.yml with concurrency and toolchain caches", () => withTempDir(async (cwd) => {
    const pythonTarball = "https://registry.example/@repo/tools/v0.3.8/vibestack.tgz";
    const cases: readonly {
      readonly dir: string;
      readonly args: readonly string[];
      readonly node: boolean;
      readonly expectContains: readonly string[];
      readonly expectNotContains?: readonly string[];
    }[] = [
      {
        dir: "ci-ts-web",
        args: ["ci-ts-web", "--target", "ts-web", "--no-install"],
        node: true,
        expectContains: ["apps/*/.spec-cache"],
      },
      {
        dir: "ci-ts-api",
        args: ["ci-ts-api", "--target", "ts-api", "--no-install"],
        node: true,
        expectContains: ["apps/*/.spec-cache"],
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
        expectContains: ["api/.spec-cache", "ui/.spec-cache"],
      },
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
          "SCCACHE_DIR: ~/.cache/sccache",
          "~/.cache/sccache",
          "~/.cargo/registry/index",
          "~/.cargo/registry/cache",
          "~/.cargo/git/db",
          "hashFiles('**/Cargo.lock', '**/Cargo.toml')",
          "**/rust-toolchain.toml",
          "https://github.com/lalalune/vibestack/releases/latest/download/vibestack.tgz",
        ],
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
          "apps/*/.spec-cache",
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

    await Promise.all(cases.map((entry) => runCli([...entry.args], cwd)));

    for (const entry of cases) {
      const targetDir = path.join(cwd, entry.dir);
      const yaml = assertValidCachedWorkflow(targetDir, { node: entry.node });
      for (const snippet of entry.expectContains) {
        expect(yaml, `${entry.dir} missing "${snippet}"`).toContain(snippet);
      }
      for (const forbidden of entry.expectNotContains ?? []) {
        expect(yaml, `${entry.dir} should not contain "${forbidden}"`).not.toContain(forbidden);
      }
      const toolchainPath = path.join(targetDir, "rust-toolchain.toml");
      if (yaml.includes("dtolnay/rust-toolchain@stable")) {
        expect(fs.existsSync(toolchainPath), `${entry.dir} missing rust-toolchain.toml`).toBe(true);
        const toolchain = fs.readFileSync(toolchainPath, "utf8");
        expect(toolchain).toContain('channel = "stable"');
        expect(toolchain).not.toMatch(/channel\s*=\s*"\d+\./);
        expect(yaml).toContain("taiki-e/install-action@v2");
        expect(yaml).toContain("tool: nextest, sccache");
        expect(yaml).toContain("RUSTC_WRAPPER: sccache");
        expect(yaml).toContain("~/.cache/sccache");
      } else {
        expect(fs.existsSync(toolchainPath), `${entry.dir} should not emit rust-toolchain.toml`).toBe(false);
      }
    }
    expect(fs.readFileSync(path.join(cwd, "ci-python/.github/workflows/check.yml"), "utf8")).toMatch(
      /key: vibestack-cli-\$\{\{ runner\.os \}\}-\$\{\{ runner\.arch \}\}-v\d+\.\d+/,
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

  test("zero-bloat guarantees: no empty excluded dirs, stack-pure .gitignore, no unused deps, and clean ts-api tsconfig", () => withTempDir(async (cwd) => {
    await Promise.all([
      runCli(["std-clean", "--no-install"], cwd),
      runCli(["api-plain", "--target", "ts-api", "--runtime", "plain", "--no-install"], cwd),
      runCli(["api-effect", "--target", "ts-api", "--no-install"], cwd),
      runCli(["web-effect", "--target", "ts-web", "--no-install"], cwd),
      runCli(["hyb-rust", "--target", "hybrid-rust-ts", "--no-install"], cwd),
      runCli(["hyb-py", "--target", "hybrid-python-ts", "--no-install"], cwd),
      runCli(["evm-clean", "--target", "evm", "--no-install"], cwd),
      runCli(["rust-clean", "--target", "rust", "--no-install"], cwd),
      runCli(["specs-clean", "--target", "specs-only", "--no-install"], cwd),
    ]);

    const stdDir = path.join(cwd, "std-clean");
    expect(fs.existsSync(path.join(stdDir, "packages/ui/template"))).toBe(false);
    expect(fs.globSync("**/{Cargo.toml,pyproject.toml,foundry.toml,Anchor.toml,uniffi.toml}", { cwd: stdDir })).toEqual([]);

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
    expect(fs.readFileSync(path.join(cwd, "evm-clean", "package.json"), "utf8")).not.toContain("@wagmi/cli");
    expect(fs.readFileSync(path.join(cwd, "evm-clean", "package.json"), "utf8")).toContain('"viem"');
    const evmWebPkg = fs.readFileSync(path.join(cwd, "evm-clean", "apps/web/package.json"), "utf8");
    expect(evmWebPkg).not.toContain('"viem"');
    expect(evmWebPkg).not.toContain('"wagmi"');
    expect(evmWebPkg).toContain('"@wagmi/cli"');

    for (const nonCapDir of ["api-plain", "web-effect", "hyb-rust", "hyb-py", "evm-clean", "specs-clean"]) {
      const gitignore = fs.readFileSync(path.join(cwd, nonCapDir, ".gitignore"), "utf8");
      expect(gitignore, `${nonCapDir} .gitignore should not contain .vibestack-cap-dev.json`).not.toContain(".vibestack-cap-dev.json");
      expect(gitignore, `${nonCapDir} .gitignore should not contain .turbo/`).not.toContain(".turbo/");
    }
  }));

  test("Solana and EVM drivers fail loudly when compiled artifacts are missing (no silent JS mock fallback)", () => withTempDir(async (cwd) => {
    await Promise.all([
      runCli(["sol-loud", "--target", "solana", "--no-install"], cwd),
      runCli(["evm-loud", "--target", "evm", "--no-install"], cwd),
    ]);

    const probeDriver = (driverFile: string): Promise<{ readonly status: number; readonly stderr: string }> =>
      new Promise((resolve) => {
        const child = execFile(
          process.execPath,
          [driverFile],
          { cwd: path.dirname(driverFile), encoding: "utf8", env: { ...process.env, SOLANA_PROGRAM_SO: "", ANVIL_RPC_URL: "" } },
          (err, _stdout, stderr) => {
            const code = typeof (err as { code?: unknown } | null)?.code === "number"
              ? (err as { code: number }).code
              : err ? 1 : 0;
            resolve({ status: code, stderr });
          },
        );
        child.stdin?.end('{"op":"init"}\n');
      });

    const [solRes, evmRes] = await Promise.all([
      probeDriver(path.join(cwd, "sol-loud/programs/sol_loud/test/drivers/vault.driver.ts")),
      probeDriver(path.join(cwd, "evm-loud/contracts/test/drivers/vault.driver.ts")),
    ]);

    expect(solRes.status).not.toBe(0);
    expect(solRes.stderr).toContain("program:build");
    expect(evmRes.status).not.toBe(0);
    expect(evmRes.stderr).toContain("contracts:build");
  }));
});
