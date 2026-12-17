import { afterEach, describe, expect, it } from "@effect/vitest";
import path from "node:path";
import { loadConfig, ownerConfigFor, validateOwnerDir, type TargetLang } from "../../config.ts";
import { createTempTracker, fixtureCitation, writeTestFiles } from "./_helpers.ts";
import {
  allCodeExtensions,
  allIgnoreDirs,
  allTargets,
  detectOwnerLang,
  ensureTargetsLoaded,
  getTarget,
  hasTarget,
  listTargets,
  loadTarget,
  REGISTERED_TARGET_LANGS,
  registerTarget,
  requireTarget,
  type TargetBackend,
} from "../index.ts";
import {
  CODE_EXT,
  codeDirOf,
  codeDirs,
  fileCitations,
  isTestFile,
  owner,
  packageCode,
  packageFiles,
  UNREAD,
} from "../../util.ts";

const temps = createTempTracker();

function makeProject(files: Record<string, string>): string {
  const root = temps.makeTempDir("vibestack-config-v2-");
  writeTestFiles(root, files);
  return root;
}

afterEach(() => temps.cleanup());

describe("vibestack.json v1 backward compatibility", () => {
  it("isolates native, contract and web owners including manifests nested beside generated code", () => {
    const studio = { dev: "pnpm dev", build: "pnpm build" };
    const dir = makeProject({
      "vibestack.json": JSON.stringify({ defaults: { lang: "ts" }, studio, remote: { memoryGb: 8 },
        spec: { owners: { ios: "ios", android: "android", vault: "contracts", absent: "missing" } } }),
      "spec/web/index.md": "# Web",
      "spec/vault/index.md": "# Vault",
      "apps/web/package.json": '{"name":"web"}',
      "apps/web/src/index.ts": "",
      "ios/Package.swift": "// swift-tools-version: 6.0\n",
      "ios/Sources/App.swift": "",
      "android/build.gradle.kts": "plugins {}\n",
      "android/src/main/kotlin/App.kt": "",
      "contracts/foundry.toml": "[profile.default]\n",
      "contracts/src/Vault.sol": "",
      "contracts/gen/IVault.sol": "",
      "contracts/out/Artifact.sol": "",
      "contracts/nested/Package.swift": "",
      "contracts/nested/Sources/App.swift": "",
    });
    expect(loadConfig(dir).studio).toEqual(studio);
    expect(codeDirs(dir)).toEqual(["", "android/", "apps/web/", "contracts/", "ios/"]);
    expect(owner(dir, "spec/vault/index.md")).toBe("contracts");
    expect(owner(dir, "spec/web/index.md")).toBe("apps/web");
    expect(packageCode(path.join(dir, "contracts"))).toEqual(["src/Vault.sol"]);
    for (const [prefix, lang, file] of [
      ["ios", "swift", "Tests/AppTests.swift"], ["android", "kotlin", "src/test/kotlin/AppTest.kt"],
      ["contracts", "solidity", "test/Vault.t.sol"], ["apps/web", "ts", "test/index.test.ts"],
    ]) {
      expect(ownerConfigFor(dir, prefix + "/").lang).toBe(lang);
      expect(codeDirOf(prefix + "/" + file, dir)).toBe(prefix + "/");
      expect(CODE_EXT.test(file) && isTestFile(file)).toBe(true);
      expect(fileCitations(file, "// " + fixtureCitation("spec/index.md", "Story: Save"))).toEqual([
        { at: file + ":1", spec: "spec/index.md", heading: "Story: Save" },
      ]);
    }
  });

  it("resolves defaults when no vibestack.json exists", () => {
    const root = makeProject({
      "package.json": JSON.stringify({ name: "v1-default", private: true }),
    });
    const cfg = loadConfig(root);
    expect(cfg.mode).toBe("vibelang");
    expect(cfg.defaults).toEqual({ lang: "vibelang", runtime: "effect" });
    expect(cfg.spec.dir).toBe("spec");
    expect(cfg.spec.exclude).toEqual([]);
    expect(cfg.spec.owners).toEqual({});
    expect(cfg.stages).toEqual({
      types: "vibelang",
      tests: "vitest",
      explore: "auto",
      verify: "none",
    });
    expect(cfg.rootOwner.faces).toEqual({
      effect: true,
      store: false,
      react: "auto",
      uniffi: false,
      hypothesis: false,
      proptest: false,
    });
    expect(cfg.signOff).toBe(false);
  });

  it("uses the declared Effect dependency to choose a legacy TypeScript runtime", () => {
    const withVitest = makeProject({
      "package.json": JSON.stringify({
        name: "ts-vitest",
        scripts: { test: "vitest run" },
        devDependencies: { vitest: "^5.1.0", effect: "4.0.0-beta.90" },
      }),
      "vibestack.json": JSON.stringify({ mode: "typescript" }),
    });
    const cfgVitest = loadConfig(withVitest);
    expect(cfgVitest.mode).toBe("typescript");
    expect(cfgVitest.defaults).toEqual({ lang: "ts", runtime: "effect" });
    expect(cfgVitest.stages).toEqual({
      types: "tsc",
      tests: "vitest",
      explore: "auto",
      verify: "none",
    });
    expect(cfgVitest.rootOwner.faces.effect).toBe(true);
    expect(cfgVitest.rootOwner.faces.store).toBe(false);

    const customRunner = makeProject({
      "package.json": JSON.stringify({
        name: "ts-custom",
        scripts: { test: "node -e 0" },
      }),
      "vibestack.json": JSON.stringify({
        mode: "typescript",
        spec: {
          owners: {
            effect: "apps/effect",
            modern: { dir: "apps/modern", lang: "ts" },
            explicit: { dir: "apps/explicit", runtime: "effect" },
          },
        },
      }),
      "apps/effect/package.json": JSON.stringify({ name: "legacy-effect", peerDependencies: { effect: "*" } }),
    });
    const cfgCustom = loadConfig(customRunner);
    expect(cfgCustom.defaults).toEqual({ lang: "ts", runtime: "plain" });
    expect(cfgCustom.rootOwner.faces).toMatchObject({ effect: false, store: true });
    expect(cfgCustom.spec.ownerConfigs.effect.runtime).toBe("effect");
    expect(cfgCustom.spec.ownerConfigs.modern.runtime).toBe("effect");
    expect(cfgCustom.spec.ownerConfigs.explicit.runtime).toBe("effect");
    expect(cfgCustom.stages).toEqual({
      types: "tsc",
      tests: "custom",
      explore: "auto",
      verify: "none",
    });
  });

  it("maps legacy mode: specs-only and preserves package.json#specOwners + #vibestack", () => {
    const root = makeProject({
      "package.json": JSON.stringify({
        name: "specs-only-ws",
        specOwners: { billing: "packages/billing" },
        vibestack: { mode: "specs-only", signOff: true },
      }),
      "packages/billing/package.json": JSON.stringify({ name: "@ws/billing" }),
    });
    const cfg = loadConfig(root);
    expect(cfg.mode).toBe("specs-only");
    expect(cfg.defaults.lang).toBe("specs-only");
    expect(cfg.stages).toEqual({
      types: "skip",
      tests: "skip",
      explore: "skip",
      verify: "none",
    });
    expect(cfg.rootOwner.faces.effect).toBe(false);
    expect(cfg.spec.owners).toEqual({ billing: "packages/billing" });
    expect(cfg.spec.ownerConfigs.billing.lang).toBe("specs-only");
    expect(cfg.signOff).toBe(true);
  });
});

describe("vibestack.json v2 schema and ownerConfigFor", () => {
  it("resolves polyglot owners, defaults, drivers, studio, and remote pass-through", () => {
    const root = makeProject({
      "vibestack.json": JSON.stringify({
        defaults: { lang: "rust" },
        drivers: {
          rootModel: "cargo run --bin root-driver",
        },
        studio: {
          dev: "cargo run --bin server",
          build: "cargo build --release",
        },
        remote: { memoryGb: 8 },
        spec: {
          owners: {
            api: {
              dir: "crates/api",
              lang: "rust",
              targets: ["rust", "ts"],
              verify: "kani",
              faces: { uniffi: true },
              drivers: {
                api: {
                  command: "cargo run --bin api-driver",
                  timeoutMs: 30_000,
                  cache: false,
                  keys: ["a", "b"],
                  probeRaw: true,
                  cwd: "tools",
                },
              },
            },
            vault: {
              dir: "contracts",
              lang: "solidity",
              verify: "halmos",
            },
            web: {
              dir: "apps/web",
              lang: "ts",
              runtime: "plain",
            },
            ml: "services/ml",
          },
        },
      }),
      "crates/api/Cargo.toml": '[package]\nname = "api"\n',
      "contracts/foundry.toml": "[profile.default]\n",
      "apps/web/package.json": JSON.stringify({ name: "@repo/web", devDependencies: { vitest: "^5.1.0" } }),
      "services/ml/pyproject.toml": '[project]\nname = "ml"\n',
    });

    const cfg = loadConfig(root);
    expect(cfg.mode).toBe("typescript");
    expect(cfg.defaults).toEqual({ lang: "rust", runtime: "effect" });
    expect(cfg.stages).toEqual({
      types: "cargo",
      tests: "cargo",
      explore: "skip",
      verify: "none",
    });
    expect(cfg.studio).toEqual({ dev: "cargo run --bin server", build: "cargo build --release" });
    expect(cfg.rootOwner.drivers.rootModel).toEqual({
      command: "cargo run --bin root-driver",
      timeoutMs: 10_000,
      cache: true,
      probeRaw: false,
      cwd: ".",
    });

    expect(cfg.spec.owners).toEqual({
      api: "crates/api",
      vault: "contracts",
      web: "apps/web",
      ml: "services/ml",
    });

    const api = ownerConfigFor(root, "crates/api/");
    expect(api.lang).toBe("rust");
    expect(api.targets).toEqual(["rust", "ts"]);
    expect(api.faces).toEqual({
      effect: false,
      store: false,
      react: false,
      uniffi: true,
      hypothesis: false,
      proptest: true,
    });
    expect(api.stages).toEqual({
      types: "cargo",
      tests: "cargo",
      explore: "skip",
      verify: "kani",
    });
    expect(api.drivers.api).toEqual({
      command: "cargo run --bin api-driver",
      timeoutMs: 30_000,
      cache: false,
      keys: ["a", "b"],
      probeRaw: true,
      cwd: "tools",
    });

    const vault = ownerConfigFor(root, "contracts");
    expect(vault.stages).toEqual({
      types: "forge",
      tests: "forge",
      explore: "skip",
      verify: "halmos",
    });

    const web = ownerConfigFor(root, "apps/web/");
    expect(web.runtime).toBe("plain");
    expect(web.faces).toEqual({
      effect: false,
      store: true,
      react: "auto",
      uniffi: false,
      hypothesis: false,
      proptest: false,
    });
    expect(web.stages).toEqual({
      types: "tsc",
      tests: "vitest",
      explore: "auto",
      verify: "none",
    });

    const ml = ownerConfigFor(root, "services/ml/");
    expect(ml.lang).toBe("python");
    expect(ml.faces.hypothesis).toBe(true);
    expect(ml.stages).toEqual({
      types: "pyright",
      tests: "pytest",
      explore: "skip",
      verify: "none",
    });

    expect(ownerConfigFor(root, "")).toEqual(cfg.rootOwner);
  });

  it("auto-detects conventionally discovered owners in ownerConfigFor", () => {
    const root = makeProject({
      "vibestack.json": JSON.stringify({ defaults: { lang: "ts" } }),
      "packages/engine/Cargo.toml": '[package]\nname = "engine"\n',
    });
    const engine = ownerConfigFor(root, "packages/engine/");
    expect(engine.lang).toBe("rust");
    expect(engine.stages.types).toBe("cargo");
    expect(engine.stages.tests).toBe("cargo");
  });

  it("rejects invalid driver timeouts and unsafe driver cwd", () => {
    const badTimeout = makeProject({
      "vibestack.json": JSON.stringify({
        drivers: { x: { command: "echo hi", timeoutMs: 500_000 } },
      }),
    });
    expect(() => loadConfig(badTimeout)).toThrow(/timeoutMs/);

    const badCwd = makeProject({
      "vibestack.json": JSON.stringify({
        drivers: { x: { command: "echo hi", cwd: "../escape" } },
      }),
    });
    expect(() => loadConfig(badCwd)).toThrow(/must stay within the project root/);
  });
});

describe("validateOwnerDir security and overlap checks", () => {
  it("accepts generalized non-apps/packages owner directories", () => {
    for (const dir of [
      "apps/web",
      "packages/plugin-target",
      "contracts",
      "crates/api",
      "plugins/counter",
      "programs/vault",
      "services/billing",
      "ios",
      "android",
      "a/b/c",
    ]) {
      expect(validateOwnerDir(dir, "spec.owners.x", "vibestack.json", "spec")).toBe(dir);
    }
  });

  it("rejects path traversal, absolute paths, NUL bytes, and reserved roots", () => {
    for (const bad of [
      "../escape",
      "apps/../../etc",
      "/etc/passwd",
      "C:/windows",
      "crates/a\0b",
      "",
      "   ",
      ".git/x",
      "node_modules/pkg",
      "gen",
      "gen/foo",
      ".spec-cache/x",
      ".cache/x",
      ".studio/x",
      ".turbo/x",
      "spec",
      "spec/sub",
      "crates/has space",
    ]) {
      expect(() => validateOwnerDir(bad, "spec.owners.x", "vibestack.json", "spec")).toThrow();
    }
    expect(() => validateOwnerDir("specs", "spec.owners.x", "vibestack.json", "specs")).toThrow(/reserved directory/);
    expect(() => validateOwnerDir("docs", "spec.owners.x", "vibestack.json", "docs/spec")).toThrow(/reserved directory/);
  });

  it("rejects duplicate and overlapping ancestor/descendant owner directories", () => {
    const overlap = makeProject({
      "vibestack.json": JSON.stringify({
        spec: { owners: { crates: "crates", api: "crates/api" } },
      }),
    });
    expect(() => loadConfig(overlap)).toThrow(/overlapping owner directories/);

    const reverseOverlap = makeProject({
      "vibestack.json": JSON.stringify({
        spec: { owners: { api: "crates/api", crates: "crates" } },
      }),
    });
    expect(() => loadConfig(reverseOverlap)).toThrow(/overlapping owner directories/);

    const crossFileOverlap = makeProject({
      "package.json": JSON.stringify({ specOwners: { core: "crates" } }),
      "vibestack.json": JSON.stringify({ spec: { owners: { api: "crates/api" } } }),
    });
    expect(() => loadConfig(crossFileOverlap)).toThrow(/overlapping owner directories/);
  });
});

describe("target registry and detectOwnerLang", () => {
  it("registers, lazily loads, retrieves, and enumerates target backends and extensions", async () => {
    expect(REGISTERED_TARGET_LANGS).toEqual(["vibelang", "ts", "rust", "python", "solidity", "solana", "swift", "kotlin"]);
    expect(hasTarget("swift")).toBe(true);
    expect(hasTarget("specs-only")).toBe(false);

    await ensureTargetsLoaded(["swift", "kotlin"]);
    const prevSwift = requireTarget("swift");
    const kotlinBackend = requireTarget("kotlin");
    expect(prevSwift.id).toBe("swift");
    expect(kotlinBackend.id).toBe("kotlin");
    expect(await loadTarget("swift")).toBe(prevSwift);
    expect(await loadTarget("specs-only")).toBeUndefined();

    const stub: TargetBackend = {
      id: "swift",
      label: "Swift",
      mode: "contract-conformance",
      extensions: [".swift", ".swiftinterface"],
      manifestFiles: ["Package.swift"],
      lockFiles: ["Package.resolved"],
      ignoreDirs: [".build", ".swiftpm"],
      emitOwner: () => ({ files: [] }),
      typecheck: () => Promise.resolve(undefined),
      fingerprint: () => Promise.resolve({ id: "swift", version: "6.0" }),
    };
    try {
      registerTarget(stub);
      expect(getTarget("swift")).toBe(stub);
      expect(requireTarget("swift")).toBe(stub);
      expect(listTargets()).toContain(stub);
      expect(allTargets()).toContain(stub);
      expect(allTargets()).toContain(kotlinBackend);
      expect(allCodeExtensions().has(".swiftinterface")).toBe(true);
      expect(allCodeExtensions().has(".rs")).toBe(true);
      expect(allCodeExtensions().has(".py")).toBe(true);
      expect(allCodeExtensions().has(".sol")).toBe(true);
      expect(allCodeExtensions().has(".kt")).toBe(true);
      expect(allIgnoreDirs().has(".swiftpm")).toBe(true);
      expect(allIgnoreDirs().has("target")).toBe(true);
      expect(allIgnoreDirs().has("__pycache__")).toBe(true);
      expect(() => requireTarget("nonexistent" as TargetLang)).toThrow(/unsupported Vibestack target language "nonexistent"/);
    } finally {
      registerTarget(prevSwift);
    }
  });

  it("detects target languages from manifest files with Anchor taking precedence over Cargo", () => {
    const solana = makeProject({
      "Anchor.toml": "[programs.localnet]\n",
      "Cargo.toml": "[workspace]\n",
    });
    expect(detectOwnerLang(solana)).toBe("solana");

    expect(detectOwnerLang(makeProject({ "foundry.toml": "" }))).toBe("solidity");
    expect(detectOwnerLang(makeProject({ "Cargo.toml": "" }))).toBe("rust");
    expect(detectOwnerLang(makeProject({ "pyproject.toml": "" }))).toBe("python");
    expect(detectOwnerLang(makeProject({ "Package.swift": "" }))).toBe("swift");
    expect(detectOwnerLang(makeProject({ "build.gradle.kts": "" }))).toBe("kotlin");
    expect(detectOwnerLang(makeProject({ "build.gradle": "" }))).toBe("kotlin");
    expect(detectOwnerLang(makeProject({ "package.json": "{}" }))).toBeUndefined();
  });
});

describe("polyglot workspace discovery, scanning, test paths, and citations", () => {
  it("discovers polyglot owners, computes root-aware codeDirOf, and skips gen/ and nested packages", () => {
    const root = makeProject({
      "vibestack.json": JSON.stringify({
        spec: {
          owners: {
            api: { dir: "crates/api", lang: "rust" },
            vault: { dir: "contracts", lang: "solidity" },
          },
        },
      }),
      "spec/index.md": "# Root\n",
      "spec/api/index.md": "# Api\n",
      "spec/vault/index.md": "# Vault\n",
      "spec/ml/index.md": "# ML\n",
      "spec/standalone/index.md": "# Standalone\n",
      "crates/api/Cargo.toml": '[package]\nname = "api"\n',
      "crates/api/src/lib.rs": `// ${fixtureCitation("spec/api/index.md", "Rule")}\n`,
      "crates/api/target/debug/out.rs": "ignored\n",
      "crates/api/gen/lib.rs": "generated\n",
      "contracts/src/Vault.sol": `// ${fixtureCitation("spec/vault/index.md", "Rule")}\n`,
      "contracts/gen/IVault.sol": "generated\n",
      "contracts/cache/tmp.sol": "ignored\n",
      "contracts/broadcast/tx.sol": "ignored\n",
      "packages/ml/pyproject.toml": '[project]\nname = "ml"\n',
      "packages/ml/src/app.py": `# ${fixtureCitation("spec/ml/index.md", "Rule")}\n`,
      "packages/ml/__pycache__/app.py": "ignored\n",
      "packages/ml/gen/app.py": "generated\n",
      "packages/standalone/Cargo.toml": '[package]\nname = "standalone"\n',
      "packages/standalone/spec/index.md": "# Own spec\n",
      "src/root.swift": "let x = 1\n",
      "src/Root.kt": "val x = 1\n",
      "src/sidecar.d.vibe.ts": "export {};\n",
      "gen/generated.py": "x = 1\n",
      "nested-crate/Cargo.toml": '[package]\nname = "nested"\n',
      "nested-crate/src/lib.rs": "pub fn f() {}\n",
    });

    expect(owner(root, "spec/api/index.md")).toBe("crates/api");
    expect(owner(root, "spec/vault/index.md")).toBe("contracts");
    expect(owner(root, "spec/ml/index.md")).toBe("packages/ml");
    expect(owner(root, "spec/standalone/index.md")).toBeUndefined();

    const dirs = codeDirs(root);
    expect(dirs).toEqual(["", "contracts/", "crates/api/", "packages/ml/"]);

    expect(codeDirOf("crates/api/src/lib.rs", root)).toBe("crates/api/");
    expect(codeDirOf("contracts/src/Vault.sol", dirs)).toBe("contracts/");
    expect(codeDirOf("packages/ml/src/app.py", root)).toBe("packages/ml/");
    expect(codeDirOf("src/root.swift", root)).toBe("");
    expect(codeDirOf("apps/web/src/index.ts")).toBe("apps/web/");

    expect(packageCode(root)).toEqual(["src/Root.kt", "src/root.swift"]);
    expect(packageCode(path.join(root, "crates/api"))).toEqual(["src/lib.rs"]);
    expect(packageCode(path.join(root, "contracts"))).toEqual(["src/Vault.sol"]);
    expect(packageCode(path.join(root, "packages/ml"))).toEqual(["src/app.py"]);

    const allRootFiles = packageFiles(root, () => true);
    expect(allRootFiles.some((f) => f.startsWith("gen/"))).toBe(false);
    expect(allRootFiles.some((f) => f.startsWith("nested-crate/"))).toBe(false);
    expect(UNREAD.test("target")).toBe(true);
    expect(UNREAD.test("__pycache__")).toBe(true);
    expect(UNREAD.test("cache")).toBe(true);
    expect(UNREAD.test("broadcast")).toBe(true);
    expect(UNREAD.test(".venv")).toBe(true);
  });

  it("recognizes polyglot CODE_EXT, isTestFile, and fileCitations across .rs, .py, .sol, .swift, .kt", () => {
    for (const file of ["a.ts", "a.tsx", "a.vibe", "a.rs", "a.py", "a.sol", "a.swift", "a.kt"]) {
      expect(CODE_EXT.test(file)).toBe(true);
    }
    expect(CODE_EXT.test("README.md")).toBe(false);

    for (const testPath of [
      "test/order.test.ts",
      "test/sub/order.test.vibe",
      "tests/order.rs",
      "tests/integration/order.rs",
      "tests/test_order.py",
      "test/order_test.py",
      "tests/unit/test_order.py",
      "test/Vault.t.sol",
      "Tests/AppTests.swift",
      "src/test/kotlin/AppTest.kt",
    ]) {
      expect(isTestFile(testPath)).toBe(true);
    }

    for (const nonTestPath of [
      "test/drivers/order.test.ts",
      "test/helper.ts",
      "src/lib.rs",
      "tests/conftest.py",
      "src/Vault.sol",
      "Sources/App.swift",
      "src/main/kotlin/App.kt",
    ]) {
      expect(isTestFile(nonTestPath)).toBe(false);
    }

    expect(fileCitations("crates/api/src/lib.rs", `/// ${fixtureCitation("spec/api/order.md", "Orders never go negative")}\npub fn ok() {}`)).toEqual([
      { at: "crates/api/src/lib.rs:1", spec: "spec/api/order.md", heading: "Orders never go negative" },
    ]);
    expect(fileCitations("services/ml/app.py", `# ${fixtureCitation("spec/ml/index.md", "Score stays bounded")}\n"""${fixtureCitation("spec/ml/index.md", "Story: Score")} """`)).toEqual([
      { at: "services/ml/app.py:1", spec: "spec/ml/index.md", heading: "Score stays bounded" },
      { at: "services/ml/app.py:2", spec: "spec/ml/index.md", heading: "Story: Score" },
    ]);
    expect(fileCitations("contracts/src/Vault.sol", `/* ${fixtureCitation("spec/vault/index.md", "Withdraw requires balance")} */`)).toEqual([
      { at: "contracts/src/Vault.sol:1", spec: "spec/vault/index.md", heading: "Withdraw requires balance" },
    ]);
    expect(fileCitations("ios/Sources/App.swift", `// ${fixtureCitation("spec/ios/index.md", "Sync resumes offline")}`)).toEqual([
      { at: "ios/Sources/App.swift:1", spec: "spec/ios/index.md", heading: "Sync resumes offline" },
    ]);
    expect(fileCitations("android/src/main/App.kt", `// ${fixtureCitation("spec/android/index.md", "Backstack stays valid")}`)).toEqual([
      { at: "android/src/main/App.kt:1", spec: "spec/android/index.md", heading: "Backstack stays valid" },
    ]);
  });
});

describe("native and web owner resolution", () => {
  it("resolves retained manifests ahead of a companion package and aggregates loaded code extensions", async () => {
    const manifests = [
      ["foundry.toml", "solidity", ".sol", "broadcast"],
      ["Package.swift", "swift", ".swift", ".swiftpm"],
      ["build.gradle.kts", "kotlin", ".kt", ".gradle"],
      ["build.gradle", "kotlin", ".kt", ".gradle"],
    ] as const;
    for (const [manifest, lang, ext, ignored] of manifests) {
      const root = makeProject({ [manifest]: "", "package.json": "{}" });
      expect(detectOwnerLang(root)).toBe(lang);
      expect(hasTarget(lang)).toBe(true);
      const target = await loadTarget(lang);
      expect(requireTarget(lang)).toBe(target);
      expect(listTargets().filter((t) => t.id === lang)).toEqual([target]);
      expect(allCodeExtensions().has(ext)).toBe(true);
      expect(allIgnoreDirs().has(ignored)).toBe(true);
    }
    await ensureTargetsLoaded(["ts", "vibelang"]);
    for (const id of ["ts", "vibelang", "solidity", "swift", "kotlin"] as const) {
      expect(REGISTERED_TARGET_LANGS).toContain(id);
      expect(allTargets()).toContain(requireTarget(id));
    }
    expect([...allCodeExtensions()]).toEqual(expect.arrayContaining([".ts", ".tsx", ".vibe", ".sol", ".swift", ".kt"]));
    expect(detectOwnerLang(makeProject({ "package.json": "{}" }))).toBeUndefined();
    expect(await loadTarget("specs-only")).toBeUndefined();
    expect(() => requireTarget("absent" as TargetLang)).toThrow(/unsupported Vibestack target language/);
  });

  it("normalizes root aliases, rejects duplicate roots and scopes inherited drivers and faces", () => {
    const driver = { command: "swift run observer", timeoutMs: 30_000, cache: false, keys: ["a", "b"], probeRaw: true, cwd: "tools" };
    const config = (dir: string) => JSON.stringify({
      defaults: { lang: "swift" }, drivers: { app: "swift run driver" },
      spec: { owners: {
        app: { dir, lang: "swift", targets: ["swift", "ts"], drivers: { app: driver } },
        web: { dir: "apps/web", lang: "ts", runtime: "plain", drivers: { web: "node web.ts" } },
        vault: { dir: "contracts", lang: "solidity", verify: "halmos" },
      } },
    });
    for (const alias of [".", "./"]) {
      const root = makeProject({
        "vibestack.json": config(alias), "Package.swift": "", "apps/web/package.json": '{"devDependencies":{"vitest":"^5.1.0"}}', "contracts/foundry.toml": "",
        "spec/app/index.md": "# App", "packages/foreign/spec/index.md": "# Other", "packages/foreign/Package.swift": "",
      });
      expect(validateOwnerDir(alias, "spec.owners.app", "vibestack.json")).toBe("");
      const cfg = loadConfig(root);
      expect(cfg.spec.owners.app).toBe("");
      expect(cfg.rootOwner).toMatchObject({ lang: "swift", dir: "", targets: ["swift", "ts"], stages: { types: "swift", tests: "swift" } });
      expect(cfg.rootOwner.drivers).toEqual({ app: driver });
      expect(ownerConfigFor(root, alias)).toBe(cfg.rootOwner);
      expect(ownerConfigFor(root, "contracts").stages).toMatchObject({ types: "forge", tests: "forge", verify: "halmos" });
      expect(owner(root, "spec/app/index.md")).toBeUndefined();
      expect(owner(root, "spec/foreign/index.md")).toBeUndefined();
      expect(codeDirs(root)).toEqual(["", "apps/web/", "contracts/"]);
      expect(ownerConfigFor(root, "apps/web/")).toMatchObject({
        lang: "ts", runtime: "plain", faces: { effect: false, store: true }, stages: { types: "tsc", tests: "vitest" },
        drivers: { web: { command: "node web.ts", timeoutMs: 10000, cwd: ".", probeRaw: false, cache: true } },
      });
    }
    const duplicate = makeProject({ "vibestack.json": JSON.stringify({ spec: { owners: { one: ".", two: "./" } } }) });
    expect(() => loadConfig(duplicate)).toThrow(/assigns \. to more than one spec area/);
    expect(isTestFile("test/flow.test.vibe")).toBe(true);
    expect(isTestFile("test/drivers/flow.test.ts")).toBe(false);
    expect(isTestFile("Sources/Flow.swift")).toBe(false);
    expect(isTestFile("src/main/kotlin/App.kt")).toBe(false);
    expect(isTestFile("src/Vault.sol")).toBe(false);
    expect(CODE_EXT.test("src/flow.vibe")).toBe(true);
    expect(CODE_EXT.test("README.md")).toBe(false);
  });
});
