import { execFile, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { checkLint, checkPolyglotToolchainExtras, checkSkillLinks, checkTargetToolchains, doctor, projectNeedsChromium } from "../../doctor.ts";
import { parseAppDirResponse, planWebDevice, renderTerminalQr, runWebDevice } from "../../device-web.ts";
import { planPackage, runPackage } from "../../package.ts";
import { parseInitArgs } from "../../pipeline.ts";
import {
  allCodeExtensions,
  allIgnoreDirs,
  allTargets,
  getTarget,
  loadTarget,
  REGISTERED_TARGET_LANGS,
  requireTarget,
  unregisterTarget,
} from "../index.ts";
import { formatUpgradeResult, gitignoreEntriesFor, initProject, linkAgents, resolveReleaseSpec, upgradeProject } from "../../upgrade.ts";

const tempDirs: string[] = [];
const VIBESTACK_PKG_DIR = path.resolve(import.meta.dirname, "../../..");
const SPEC_CLI = path.join(VIBESTACK_PKG_DIR, "src", "spec.ts");

function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function writeJson(file: string, data: unknown): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

function runSpecCli(args: readonly string[], cwd: string, env = process.env): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    execFile(process.execPath, [SPEC_CLI, ...args], { cwd, env, encoding: "utf8" }, (error, stdout, stderr) => {
      const code = error === null ? 0 : typeof error.code === "number" ? error.code : 1;
      resolve({ code, stdout, stderr });
    });
  });
}

afterAll(() => {
  for (const dir of tempDirs) fs.rmSync(dir, { recursive: true, force: true });
});

describe("targets/index.ts registry", () => {
  it("registers and lazily loads all supported built-in targets", async () => {
    expect([...REGISTERED_TARGET_LANGS].sort()).toEqual(["kotlin", "solidity", "swift", "ts", "vibelang"]);

    for (const lang of REGISTERED_TARGET_LANGS) {
      const backend = await loadTarget(lang);
      expect(backend?.id).toBe(lang);
      expect(getTarget(lang)).toBe(backend);
    }

    const ids = allTargets().map((t) => t.id).sort();
    expect(ids).toEqual(["kotlin", "solidity", "swift", "ts", "vibelang"]);

    expect(requireTarget("solidity").mode).toBe("contract-conformance");
    expect(requireTarget("swift").mode).toBe("native-core");
    expect(requireTarget("kotlin").mode).toBe("native-core");
    expect(() => requireTarget("specs-only")).toThrow(/unsupported Vibestack target language/);
  });

  it("aggregates code extensions and ignore dirs from registered targets", () => {
    const exts = allCodeExtensions();
    for (const ext of [".ts", ".vibe", ".sol", ".swift", ".kt"]) {
      expect(exts.has(ext)).toBe(true);
    }

    const ignored = allIgnoreDirs();
    for (const dir of ["out", "cache", "broadcast", "lib", ".build", ".gradle"]) {
      expect(ignored.has(dir)).toBe(true);
    }
  });
});

describe("contract, native and web projects", () => {
  it("loads each supported backend once and aggregates its source and build paths", async () => {
    for (const lang of ["kotlin", "solidity", "swift", "ts", "vibelang"] as const) {
      expect(REGISTERED_TARGET_LANGS).toContain(lang);
      unregisterTarget(lang);
      expect(() => requireTarget(lang)).toThrow(/not loaded yet/);
      const [backend, again] = await Promise.all([loadTarget(lang), loadTarget(lang)]);
      expect(backend?.id).toBe(lang);
      expect(again).toBe(backend);
      expect(getTarget(lang)).toBe(backend);
      expect(requireTarget(lang).mode).toBe(lang === "solidity" ? "contract-conformance" : "native-core");
      expect(allTargets().filter((entry) => entry.id === lang)).toEqual([backend]);
    }
    expect(() => requireTarget("specs-only")).toThrow(/unsupported Vibestack target language/);
    expect([...allCodeExtensions()]).toEqual(expect.arrayContaining([".ts", ".tsx", ".vibe", ".sol", ".swift", ".kt", ".kts"]));
    expect([...allIgnoreDirs()]).toEqual(expect.arrayContaining([
      "node_modules", "dist", ".vibe", "out", "cache", "broadcast", "lib", ".build", ".swiftpm", "DerivedData", ".gradle", "build",
    ]));
  });

  it("diagnoses Foundry without Node and checks for a browser only when exploration is active", async () => {
    const root = makeTempDir("vs-doctor-contract-");
    const config = path.join(root, "vibestack.json");
    const vault = { dir: ".", lang: "solidity" };
    writeJson(config, { spec: { owners: { vault } } });
    const report = await doctor(root);
    const names = report.checks.map((c) => c.name);
    expect(names).toEqual(expect.arrayContaining(["forge", "anvil"]));
    for (const name of ["chromium", "pnpm", "stack", "solc"]) expect(names).not.toContain(name);
    expect(report.next).toContain("vibestack ");
    expect(report.next).not.toContain("pnpm exec vibestack");
    for (const name of ["skills", "manifest"]) {
      const detail = report.checks.find((c) => c.name === name)?.detail;
      expect(detail).toContain("vibestack init");
      expect(detail).not.toContain("pnpm exec vibestack");
    }
    writeJson(config, { spec: { owners: { vault: { ...vault, explore: { command: "node preview.mjs" } } } } });
    const cli = await runSpecCli(["doctor", "--json"], root, { ...process.env, PLAYWRIGHT_BROWSERS_PATH: path.join(root, "empty") });
    expect([0, 1]).toContain(cli.code);
    expect(JSON.parse(cli.stdout)).toMatchObject({
      ok: cli.code === 0,
      checks: expect.arrayContaining([expect.objectContaining({ name: "chromium", status: "warn", detail: expect.stringContaining("not installed") })]),
    });
  });

  it("initializes a standalone Foundry project without adopting a companion Node manifest", async () => {
    for (const companion of [false, true]) {
      const root = makeTempDir("vs-foundry-init-");
      const read = (name: string) => fs.readFileSync(path.join(root, name), "utf8");
      const pkg = { name: "web-tests", private: true, scripts: { test: "vitest run" } };
      if (companion) writeJson(path.join(root, "package.json"), pkg);
      fs.writeFileSync(path.join(root, "foundry.toml"), "[profile.default]\n");
      const first = await runSpecCli(["init", "--yes"], root);
      expect(first.code).toBe(0);
      expect(first.stdout).toContain("vibestack.json");
      expect(first.stdout).toContain("spec/index.md");
      expect(JSON.parse(read("vibestack.json"))).toEqual({ defaults: { lang: "solidity" } });
      if (companion) expect(JSON.parse(read("package.json"))).toEqual(pkg);
      else expect(fs.existsSync(path.join(root, "package.json"))).toBe(false);
      for (const file of ["tsconfig.json", "vitest.config.ts", ".agents/skills/alchemy/SKILL.md", ".agents/skills/benchmark-checklist/SKILL.md", ".agents/skills/LICENSE.pstack"]) {
        expect(fs.existsSync(path.join(root, file))).toBe(false);
      }
      expect(fs.existsSync(path.join(root, ".agents/.vibestack-manifest.json"))).toBe(true);
      expect(fs.existsSync(path.join(root, ".agents/skills/prove/SKILL.md"))).toBe(true);
      if (!companion) {
        const agents = read("AGENTS.md");
        expect(agents).toContain("vibestack check");
        expect(agents).toContain("reuse the launcher and pinned package");
        for (const phrase of ["pnpm check", "pnpm selftest", "Alchemy", "CONTRIBUTING.md"]) expect(agents).not.toContain(phrase);
        expect(read(".gitignore").split(/\r?\n/)).toEqual(expect.arrayContaining(["out/", "cache/", "broadcast/", ".spec-cache/"]));
        expect(read(".gitignore")).not.toContain("node_modules/");
      }
      expect(initProject(root, { yes: true, warn: () => {} })).toEqual([]);
    }
  });

  it("builds an everything-dev package and validates its manifest and Dockerfile", async () => {
    const root = makeTempDir("vs-package-every-");
    writeJson(path.join(root, "package.json"), { name: "demo", type: "module", scripts: { build: "node build.mjs" } });
    fs.writeFileSync(path.join(root, "build.mjs"), 'import fs from "node:fs"; fs.writeFileSync("built", "done");\n');
    fs.writeFileSync(path.join(root, "bos.app.ts"), 'export const bosApp = { id: "demo", contract: {}, mounts: [{ route: "/demo" }] };\n');
    fs.writeFileSync(path.join(root, "Dockerfile"), "FROM scratch\n");
    const report = await runPackage(root);
    expect(report.ok).toBe(true);
    expect(report.steps.map(({ step }) => step.target)).toEqual(["everything-dev", "everything-dev", "docker"]);
    expect(fs.readFileSync(path.join(root, "built"), "utf8")).toBe("done");
    expect(report.steps.flatMap((step) => step.artifacts)).toEqual(["bos.app.ts", "Dockerfile"]);
  });

  it("verifies a default everything-dev descriptor and refuses missing or redirected mounts and malformed legacy exports", async () => {
    const base = makeTempDir("vs-package-descriptor-");
    const outside = path.join(base, "outside");
    fs.mkdirSync(outside);
    writeJson(path.join(outside, "package.json"), { name: "redirect" });
    const descriptor = {
      name: "demo", release: "2.0.0-rc.49", account: "demo.near", domain: "demo",
      api: { path: "api" }, ui: { path: "ui" },
    };
    const check = async (value: unknown, named = false) => {
      const root = fs.mkdtempSync(path.join(base, "app-"));
      for (const name of ["api", "ui"]) {
        fs.mkdirSync(path.join(root, name));
        writeJson(path.join(root, name, "package.json"), { name });
      }
      fs.symlinkSync(outside, path.join(root, "redirect"), "junction");
      fs.writeFileSync(path.join(root, "bos.app.ts"), `export ${named ? "const bosApp =" : "default"} ${JSON.stringify(value)};\n`);
      return runPackage(root);
    };
    expect((await check(descriptor)).steps).toMatchObject([{ ok: true, artifacts: ["bos.app.ts"] }]);
    expect((await check({ ...descriptor, account: " " })).ok).toBe(false);
    expect((await check({ ...descriptor, api: {} })).ok).toBe(false);
    expect((await check({ ...descriptor, ui: { path: "missing" } })).ok).toBe(false);
    for (const dir of [outside, "../outside", "redirect"]) {
      expect((await check({ ...descriptor, ui: { path: dir } })).ok).toBe(false);
    }
    expect((await check(descriptor, true)).ok).toBe(false);
    expect((await check({ ...descriptor, id: "bad" })).ok).toBe(false);
    expect((await check({ id: "demo", contract: {}, mounts: [] })).ok).toBe(false);
    expect((await check({ id: "demo", contract: {}, mountRoute: "/demo" })).ok).toBe(true);
  });
});

describe("vibestack device CLI (spec.ts)", () => {
  it("prints usage with --help", async () => {
    const dir = makeTempDir("vs-device-help-");
    const res = await runSpecCli(["device", "--help"], dir);
    expect(res.code).toBe(0);
    expect(res.stdout).toContain("usage: vibestack device");
    expect(res.stdout).toContain("--capacitor");
    expect(res.stdout).toContain("--allow-exposure");
  });

  it("validates mutually exclusive and malformed flags in --json mode", async () => {
    const dir = makeTempDir("vs-device-flags-");

    const bothPlatforms = await runSpecCli(["device", "--ios", "--android", "--json"], dir);
    expect(bothPlatforms.code).toBe(2);
    expect(JSON.parse(bothPlatforms.stdout)).toMatchObject({ ok: false, code: "INVALID_OPTION" });

    const badPort = await runSpecCli(["device", "--port", "99999", "--json"], dir);
    expect(badPort.code).toBe(2);
    expect(JSON.parse(badPort.stdout)).toMatchObject({ ok: false, code: "INVALID_OPTION" });

    const unknown = await runSpecCli(["device", "--bogus", "--json"], dir);
    expect(unknown.code).toBe(2);
    expect(JSON.parse(unknown.stdout)).toMatchObject({ ok: false, code: "INVALID_OPTION" });
  });

  it("returns UNSUPPORTED_MODE on a directory with no native app config", async () => {
    const dir = makeTempDir("vs-device-web-");
    const res = await runSpecCli(["device", "--json"], dir);
    expect(res.code).toBe(2);
    expect(JSON.parse(res.stdout)).toMatchObject({ ok: false, code: "UNSUPPORTED_MODE" });
  });

  it("enforces Capacitor config presence and non-loopback exposure guardrails", async () => {
    const missingDir = makeTempDir("vs-device-nocap-");
    const missingRes = await runSpecCli(["device", "--capacitor", "--android", "--json"], missingDir);
    expect(missingRes.code).toBe(2);
    expect(JSON.parse(missingRes.stdout)).toMatchObject({ ok: false, code: "NO_CONFIG" });

    const capDir = makeTempDir("vs-device-cap-");
    writeJson(path.join(capDir, "capacitor.config.json"), { appId: "dev.vibestack.demo", webDir: "dist" });
    const exposedRes = await runSpecCli(
      ["device", "--capacitor", "--android", "--host", "192.168.1.42", "--port", "5173", "--json"],
      capDir,
    );
    expect(exposedRes.code).toBe(2);
    expect(JSON.parse(exposedRes.stdout)).toMatchObject({ ok: false, code: "EXPOSURE_REFUSED" });
  });
});

describe("doctor Chromium skipping and polyglot target toolchains", () => {
  it("detects whether a project needs Chromium based on active owners", () => {
    const solidityDir = makeTempDir("vs-doc-sol-");
    writeJson(path.join(solidityDir, "vibestack.json"), {
      spec: { owners: { vault: { dir: "contracts", lang: "solidity" } } },
    });
    expect(projectNeedsChromium(solidityDir)).toBe(false);

    const specsOnlyDir = makeTempDir("vs-doc-specs-");
    writeJson(path.join(specsOnlyDir, "vibestack.json"), { mode: "specs-only" });
    expect(projectNeedsChromium(specsOnlyDir)).toBe(false);

    const hybridDir = makeTempDir("vs-doc-hybrid-");
    writeJson(path.join(hybridDir, "vibestack.json"), {
      spec: {
        owners: {
          api: { dir: "apps/api", lang: "swift" },
          web: { dir: "apps/web", lang: "ts" },
        },
      },
    });
    fs.mkdirSync(path.join(hybridDir, "apps/web"), { recursive: true });
    fs.writeFileSync(path.join(hybridDir, "apps/web/index.html"), "<!doctype html><html></html>\n", "utf8");
    expect(projectNeedsChromium(hybridDir)).toBe(true);

    const webDir = makeTempDir("vs-doc-web-");
    writeJson(path.join(webDir, "package.json"), { name: "web-app", type: "module", dependencies: { react: "^19.0.0" } });
    expect(projectNeedsChromium(webDir)).toBe(true);

    const backendOnlyTs = makeTempDir("vs-doc-backend-ts-");
    writeJson(path.join(backendOnlyTs, "package.json"), {
      name: "order-worker",
      type: "module",
      devDependencies: { vibelang: "0.0.16", "vibelang-vite": "0.0.16", vite: "8.3.8", vitest: "5.1.0" },
    });
    expect(projectNeedsChromium(backendOnlyTs)).toBe(false);

    const repoRoot = path.resolve(VIBESTACK_PKG_DIR, "../..");
    expect(projectNeedsChromium(path.join(repoRoot, "examples/order"))).toBe(true);
    expect(projectNeedsChromium(path.join(repoRoot, "template"))).toBe(true);
    expect(projectNeedsChromium(path.join(repoRoot, "examples/fullstack"))).toBe(true);
    expect(projectNeedsChromium(path.join(repoRoot, "examples/everything-dev"))).toBe(true);
  });

  it("stops before installing tools for an invalid owner instead of assuming a Node project", async () => {
    const root = makeTempDir("vs-doctor-invalid-");
    writeJson(path.join(root, "vibestack.json"), { spec: { owners: { bad: { dir: "..", lang: "solidity" } } } });
    const report = await doctor(root, { install: "all" });
    expect(report.ok).toBe(false);
    expect(report.checks.at(-1)).toMatchObject({ name: "configuration", status: "fail" });
    expect(report.next).toContain("vibestack doctor");
    expect(report.next).not.toContain("pnpm");
  });

  it("omits Chromium, pnpm, stack, and unconfigured optional tools from doctor() on standalone Foundry projects", async () => {
    const solDir = makeTempDir("vs-doctor-run-sol-");
    writeJson(path.join(solDir, "vibestack.json"), {
      spec: { owners: { protocol: { dir: "contracts", lang: "solidity" } } },
    });

    const solReport = await doctor(solDir);
    expect(solReport.checks.find((c) => c.name === "chromium")).toBeUndefined();
    expect(solReport.checks.find((c) => c.name === "pnpm")).toBeUndefined();
    expect(solReport.checks.find((c) => c.name === "stack")).toBeUndefined();
    expect(solReport.checks.some((c) => c.name === "forge")).toBe(true);
    expect(solReport.checks.find((c) => c.name === "solc")).toBeUndefined();
    expect(solReport.checks.find((c) => c.name === "halmos")).toBeUndefined();
    expect(solReport.checks.find((c) => c.name === "slither")).toBeUndefined();
    expect(solReport.checks.find((c) => c.name === "aderyn")).toBeUndefined();
  });

  it("distinguishes required Foundry and mobile compilers from optional native tools", async () => {
    const root = makeTempDir("vs-tc-supported-");
    for (const dir of ["contracts", "ios", "android"]) fs.mkdirSync(path.join(root, dir));
    writeJson(path.join(root, "vibestack.json"), {
      spec: { owners: {
        vault: { dir: "contracts", lang: "solidity", verify: "none" },
        ios: { dir: "ios", lang: "swift" },
        android: { dir: "android", lang: "kotlin" },
      } },
    });
    fs.writeFileSync(path.join(root, "ios/.swiftlint.yml"), "");
    fs.writeFileSync(path.join(root, "android/detekt.yml"), "");
    for (const ci of [false, true]) {
      const missing = { findBinary: () => undefined, ci };
      const probes = await checkTargetToolchains(root, missing);
      expect(Object.fromEntries(probes.map((c) => [c.name, c.status]))).toEqual({
        forge: "fail", anvil: "warn", swift: "fail", swiftc: "fail", gradle: "fail", java: "fail", kotlinc: "fail",
      });
      const extras = await checkPolyglotToolchainExtras(root, missing);
      for (const name of ["swiftlint", "swift-format", "ktlint", "detekt"]) {
        expect(extras.find((c) => c.name === name)?.status).toBe("warn");
      }
    }
  });

  it("checks the same Gradle wrapper for doctor, packaging and Kotlin cache inputs", async () => {
    const root = makeTempDir("vs-gradle-owned-");
    const owner = path.join(root, "android");
    fs.mkdirSync(owner);
    writeJson(path.join(root, "vibestack.json"), { spec: { owners: { app: { dir: "android", lang: "kotlin" } } } });
    fs.writeFileSync(path.join(owner, "build.gradle.kts"), "");
    const wrapper = path.join(owner, process.platform === "win32" ? "gradlew.bat" : "gradlew");
    const kotlin = await loadTarget("kotlin");
    if (!kotlin?.inputFingerprint) throw new Error("Missing Kotlin cache inputs");
    const probes = () => checkTargetToolchains(root, { findBinary: () => undefined });
    const plan = () => planPackage(root).find((s) => s.target === "kotlin");
    const inputs = () => kotlin.inputFingerprint!(owner, "tests", "normal");
    expect(plan()?.command).toBe("gradle");
    expect((await probes()).find((c) => c.name === "kotlinc")?.status).toBe("fail");
    const original = inputs();
    const source = process.platform === "win32" ? "@echo Gradle 8.12\r\n" : "#!/bin/sh\necho 'Gradle 8.12'\n";
    fs.writeFileSync(wrapper, source, { mode: 0o755 });
    expect(plan()?.command).toBe("./" + path.basename(wrapper));
    const installed = await probes();
    expect(installed.find((c) => c.name === "gradle")?.status).toBe("ok");
    expect(installed.find((c) => c.name === "kotlinc")?.status).toBe("warn");
    expect(inputs()).not.toBe(original);
    const old = inputs();
    fs.writeFileSync(wrapper, source + "\n");
    expect(inputs()).not.toBe(old);
    if (process.platform === "win32") return;
    const refused = async (message: RegExp) => {
      expect((await probes()).find((c) => c.name === "gradle")).toMatchObject({ status: "fail", detail: expect.stringMatching(message) });
      expect(plan).toThrow(message);
      await expect(kotlin.fingerprint(owner, root)).rejects.toThrow(message);
    };
    fs.writeFileSync(wrapper, "#!/bin/sh\nexit 1\n");
    expect((await probes()).find((c) => c.name === "gradle")).toMatchObject({
      status: "fail", detail: expect.stringContaining("--version failed"),
    });
    fs.chmodSync(wrapper, 0o644);
    await refused(/not executable/);
    fs.renameSync(wrapper, path.join(root, "other-wrapper"));
    fs.symlinkSync("../other-wrapper", wrapper);
    await refused(/escapes repository containment/);
    fs.unlinkSync(path.join(root, "other-wrapper"));
    await refused(/broken symlink/);
  });

  it("checks Solidity, Swift, and Kotlin toolchains accurately", async () => {
    const makeMockOptions = (present: Record<string, string>) => ({
      findBinary: (name: string) => (name in present ? `/mock/bin/${name}` : undefined),
      readVersion: (bin: string) => Promise.resolve(present[path.basename(bin)]),
    });

    const solDir = makeTempDir("vs-tc-sol-");
    writeJson(path.join(solDir, "vibestack.json"), {
      spec: { owners: { vault: { dir: "contracts", lang: "solidity" } } },
    });
    const solLocal = await checkTargetToolchains(solDir, makeMockOptions({ forge: "forge 1.0.0", anvil: "anvil 1.0.0" }));
    expect(solLocal.map((c) => [c.name, c.status])).toEqual([["forge", "ok"], ["anvil", "ok"]]);
    const noAnvil = await checkTargetToolchains(solDir, makeMockOptions({ forge: "forge 1.0.0" }));
    expect(noAnvil.map((c) => [c.name, c.status])).toEqual([["forge", "ok"], ["anvil", "warn"]]);

    const unavailable = await checkTargetToolchains(solDir, { findBinary: () => process.execPath, readVersion: () => Promise.resolve(undefined) });
    expect(unavailable.map((c) => [c.name, c.status])).toEqual([["forge", "fail"], ["anvil", "warn"]]);
    expect(unavailable.every((check) => check.detail.includes("--version failed"))).toBe(true);

    const nativeDir = makeTempDir("vs-tc-native-");
    fs.mkdirSync(path.join(nativeDir, "android"), { recursive: true });
    fs.writeFileSync(path.join(nativeDir, "android", process.platform === "win32" ? "gradlew.bat" : "gradlew"), "#!/bin/sh\n", { mode: 0o755 });
    writeJson(path.join(nativeDir, "vibestack.json"), {
      spec: {
        owners: {
          ios: { dir: "ios", lang: "swift" },
          android: { dir: "android", lang: "kotlin" },
        },
      },
    });
    const nativeChecks = await checkTargetToolchains(nativeDir, makeMockOptions({ swift: "swift 6.1", swiftc: "swiftc 6.1", gradlew: "Gradle 8.12", "gradlew.bat": "Gradle 8.12", java: "openjdk 21", kotlinc: "kotlinc 2.1" }));
    expect(nativeChecks.map((c) => [c.name, c.status])).toEqual([["swift", "ok"], ["swiftc", "ok"], ["gradle", "ok"], ["java", "ok"], ["kotlinc", "ok"]]);
    const swiftMissing = await checkTargetToolchains(nativeDir, makeMockOptions({}));
    expect(swiftMissing.find((c) => c.name === "swift")?.status).toBe("fail");
    expect(swiftMissing.find((c) => c.name === "swiftc")?.status).toBe("fail");
    expect(swiftMissing.find((c) => c.name === "java")?.status).toBe("fail");
  });
});

describe("initProject and upgradeProject on non-Node / polyglot repos", () => {
  it("preserves local settings and linked instructions through a Swift upgrade without a JS project", async () => {
    const dir = makeTempDir("vs-swift-upgrade-");
    const file = (name: string) => path.join(dir, name);
    const read = (name: string) => fs.readFileSync(file(name), "utf8");
    fs.writeFileSync(file("Package.swift"), "// swift-tools-version: 6.0\n");
    const settings = ".agents/claude-settings.json";
    const local = { permissions: { deny: ["Edit(/secrets/**)"] } };
    writeJson(file(settings), local);
    initProject(dir, { yes: true, warn: () => {} });
    const installed = read(settings);
    expect(JSON.parse(installed)).toMatchObject(local);
    expect(read("AGENTS.md")).toContain("swift test");
    fs.unlinkSync(file("CLAUDE.md"));
    fs.linkSync(file("AGENTS.md"), file("CLAUDE.md"));
    fs.writeFileSync(file("AGENTS.md"), "<!-- vibestack:start -->\nOld instructions\n<!-- vibestack:end -->\n");
    const options = { from: VIBESTACK_PKG_DIR, warn: () => {} };
    await upgradeProject(dir, { ...options, dryRun: true });
    expect(read("CLAUDE.md")).toContain("Old instructions");
    for (const attempt of [1, 2]) {
      const result = await upgradeProject(dir, options);
      expect(result.conflicts, `upgrade ${attempt}`).toContain(settings);
      expect(result.updated).not.toContain(settings);
      expect(read(settings)).toBe(installed);
      expect(read("CLAUDE.md")).toContain("swift test");
      expect(fs.statSync(file("CLAUDE.md"), { bigint: true }).ino).toBe(fs.statSync(file("AGENTS.md"), { bigint: true }).ino);
      expect(fs.existsSync(file("package.json"))).toBe(false);
      expect(fs.existsSync(file("tsconfig.json"))).toBe(false);
    }
  });

  it("initializes standalone Solidity, Swift and Kotlin projects without creating package.json or forcing VibeLang", () => {
    const cases: { name: string; manifest: string; content: string; expectedLang: string }[] = [
      { name: "swift", manifest: "Package.swift", content: "// swift-tools-version: 6.0\n", expectedLang: "swift" },
      { name: "kotlin", manifest: "build.gradle.kts", content: "plugins {}\n", expectedLang: "kotlin" },
      { name: "solidity", manifest: "foundry.toml", content: '[profile.default]\nsrc = "src"\n', expectedLang: "solidity" },
    ];

    for (const tc of cases) {
      const dir = makeTempDir(`vs-init-${tc.name}-`);
      fs.writeFileSync(path.join(dir, tc.manifest), tc.content, "utf8");

      const first = initProject(dir, { yes: true, warn: () => {} });
      expect(first).toContain("vibestack.json");
      expect(first).toContain("spec/index.md");
      expect(fs.existsSync(path.join(dir, "package.json"))).toBe(false);
      expect(fs.existsSync(path.join(dir, "tsconfig.json"))).toBe(false);
      expect(fs.existsSync(path.join(dir, "vitest.config.ts"))).toBe(false);
      expect(fs.existsSync(path.join(dir, ".agents", ".vibestack-manifest.json"))).toBe(true);
      expect(fs.existsSync(path.join(dir, ".agents/skills/alchemy/SKILL.md"))).toBe(false);
      expect(fs.existsSync(path.join(dir, ".agents/skills/benchmark-checklist/SKILL.md"))).toBe(false);
      expect(fs.existsSync(path.join(dir, ".agents/skills/LICENSE.pstack"))).toBe(false);
      expect(fs.existsSync(path.join(dir, ".agents/skills/prove/SKILL.md"))).toBe(true);
      const agentsMd = fs.readFileSync(path.join(dir, "AGENTS.md"), "utf8");
      expect(agentsMd).toContain("vibestack check");
      expect(agentsMd).toContain("reuse the launcher and pinned package");
      expect(agentsMd).not.toContain("pnpm check");
      expect(agentsMd).not.toContain("pnpm selftest");
      expect(agentsMd).not.toContain("Alchemy");
      expect(agentsMd).not.toContain("CONTRIBUTING.md");
      expect(JSON.parse(fs.readFileSync(path.join(dir, "vibestack.json"), "utf8"))).toEqual({
        defaults: { lang: tc.expectedLang },
      });

      const second = initProject(dir, { yes: true, warn: () => {} });
      expect(second).toEqual([]);
    }
  });

  it.each(["solidity", "kotlin", "swift"])("keeps the local check command and both targets in a hybrid %s workspace through upgrades", async (lang) => {
    const dir = makeTempDir("vs-hybrid-agents-");
    const pkg = {
      name: "hybrid", packageManager: "pnpm@10.24.0", devDependencies: { vibestack: "file:" + VIBESTACK_PKG_DIR },
      scripts: { check: "spec check", accept: "spec accept" },
    };
    writeJson(path.join(dir, "package.json"), pkg);
    fs.writeFileSync(path.join(dir, "pnpm-workspace.yaml"), "packages:\n  - apps/web\n");
    writeJson(path.join(dir, "apps/web/package.json"), { name: "@hybrid/web" });
    writeJson(path.join(dir, "vibestack.json"), {
      defaults: { lang: "specs-only" },
      spec: { owners: { counter: { dir: "apps/api", lang, targets: [lang, "ts"] }, web: { dir: "apps/web", lang: "ts" } } },
    });
    initProject(dir, { yes: true, warn: () => {} });
    const instructions = fs.readFileSync(path.join(dir, "AGENTS.md"), "utf8");
    expect(instructions).toContain("`pnpm check`");
    expect(instructions).toContain("`pnpm accept unproved` (always the user's call)");
    expect(instructions).toContain("`pnpm exec vibestack qa trace`");
    expect(instructions).toContain("`pnpm exec vibestack qa run --changed`");
    expect(instructions).toContain(lang === "solidity" ? "forge test" : lang === "swift" ? "swift test" : "./gradlew test");
    expect(instructions).toContain("TypeScript and Vitest");
    expect(instructions).not.toContain("targets `specs-only`");
    expect(JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"))).toEqual(pkg);
    const dry = await upgradeProject(dir, { from: VIBESTACK_PKG_DIR, dryRun: true, warn: () => {} });
    expect(dry.updated).not.toContain("AGENTS.md (Vibestack instructions)");
    fs.writeFileSync(path.join(dir, "AGENTS.md"), instructions.replaceAll("pnpm check", "vibestack check"));
    const stale = await upgradeProject(dir, { from: VIBESTACK_PKG_DIR, dryRun: true, warn: () => {} });
    expect(stale.updated).toContain("AGENTS.md (Vibestack instructions)");
  });

  it("does not force module type, pnpm@10.24.0, or vibelang deps when default target is non-JS even if package.json exists", () => {
    const dir = makeTempDir("vs-init-sol-with-pkg-");
    writeJson(path.join(dir, "vibestack.json"), { defaults: { lang: "solidity" } });
    const originalPkg = { name: "contracts-companion", private: true };
    writeJson(path.join(dir, "package.json"), originalPkg);

    initProject(dir, { yes: true, warn: () => {} });
    const afterPkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8")) as Record<string, unknown>;
    expect(afterPkg).toEqual(originalPkg);
    expect(afterPkg.type).toBeUndefined();
    expect(afterPkg.packageManager).toBeUndefined();
    expect(afterPkg.dependencies).toBeUndefined();
    expect(afterPkg.devDependencies).toBeUndefined();
    expect(fs.existsSync(path.join(dir, "tsconfig.json"))).toBe(false);
  });

  it.each(["Swift", "Solidity"])("upgrades a pure %s repo cleanly without creating package.json or running pnpm install", async (lang) => {
    const dir = makeTempDir("vs-upgrade-" + lang + "-");
    if (lang === "Solidity") fs.writeFileSync(path.join(dir, "foundry.toml"), '[profile.default]\nsrc = "src"\n', "utf8");
    else fs.writeFileSync(path.join(dir, "Package.swift"), "// swift-tools-version: 6.0\n");
    initProject(dir, { yes: true, warn: () => {} });

    const dry = await upgradeProject(dir, { from: VIBESTACK_PKG_DIR, dryRun: true, warn: () => {} });
    expect(dry.bumped).toEqual([]);
    expect(dry.pinned).toEqual([]);
    expect(fs.existsSync(path.join(dir, "package.json"))).toBe(false);

    const live = await upgradeProject(dir, { from: VIBESTACK_PKG_DIR, dryRun: false, warn: () => {} });
    expect(live.bumped).toEqual([]);
    expect(live.pinned).toEqual([]);
    expect(fs.existsSync(path.join(dir, "package.json"))).toBe(false);
    expect(fs.existsSync(path.join(dir, ".agents/skills/alchemy/SKILL.md"))).toBe(false);
    expect(fs.existsSync(path.join(dir, ".agents/skills/benchmark-checklist/SKILL.md"))).toBe(false);
    const agentsText = fs.readFileSync(path.join(dir, "AGENTS.md"), "utf8").replace(/\s+/g, " ");
    expect(agentsText).toMatch(/always read out[^.]*?explanation/i);
    expect(agentsText).toMatch(/explicitly asked to change a feature or how it works[^.]*?accurately reflect/i);
    expect(agentsText).toMatch(/do not auto-accept[^.]*?prompt the user to accept to finish/i);
    expect(agentsText).toContain("vibestack accept");
    expect(live.doctor).toBeDefined();
    expect(live.doctor?.checks.find((c) => c.name === "chromium")).toBeUndefined();
    expect(live.doctor?.checks.find((c) => c.name === "pnpm")).toBeUndefined();
    expect(live.doctor?.checks.find((c) => c.name === "stack")).toBeUndefined();
    expect(live.doctor?.checks.some((c) => c.name === (lang === "Swift" ? "swift" : "forge"))).toBe(true);
  });

  it("keeps a project's own .agents/claude-settings.json, which was there before init, through init and two upgrades", async () => {
    const dir = makeTempDir("vs-upgrade-own-settings-");
    fs.writeFileSync(path.join(dir, "foundry.toml"), '[profile.default]\nsrc = "src"\n', "utf8");
    writeJson(path.join(dir, ".agents/claude-settings.json"), { permissions: { deny: ["Edit(/secrets/**)"] } });
    initProject(dir, { yes: true, warn: () => {} });
    expect(fs.readFileSync(path.join(dir, ".agents/claude-settings.json"), "utf8")).toContain("Edit(/secrets/**)");
    for (const run of [1, 2]) {
      const upgraded = await upgradeProject(dir, { from: VIBESTACK_PKG_DIR, dryRun: false, warn: () => {} });
      expect(upgraded.updated, `upgrade ${run}`).not.toContain(".agents/claude-settings.json");
      expect(upgraded.conflicts, `upgrade ${run}`).toContain(".agents/claude-settings.json");
      expect(fs.readFileSync(path.join(dir, ".agents/claude-settings.json"), "utf8"), `upgrade ${run}`).toContain("Edit(/secrets/**)");
    }
  });

  const setupClaudeCopy = (prefix: string) => {
    const dir = makeTempDir(prefix);
    fs.writeFileSync(path.join(dir, "foundry.toml"), '[profile.default]\nsrc = "src"\n', "utf8");
    fs.writeFileSync(path.join(dir, "AGENTS.md"), "# AGENTS.md\n\nTeam rules.\n", "utf8");
    fs.copyFileSync(path.join(dir, "AGENTS.md"), path.join(dir, "CLAUDE.md"));
    const read = (file: string) => fs.readFileSync(path.join(dir, file), "utf8");
    return { dir, read };
  };

  it("keeps hard-linked instructions and settings connected when upgrade replaces their sources", async () => {
    const { dir, read } = setupClaudeCopy("vs-upgrade-hard-links-");
    initProject(dir, { yes: true, warn: () => {} });
    const pairs = [["AGENTS.md", "CLAUDE.md"], [".agents/claude-settings.json", ".claude/settings.json"]] as const;
    for (const [source, alias] of pairs) {
      fs.unlinkSync(path.join(dir, alias));
      fs.linkSync(path.join(dir, source), path.join(dir, alias));
    }
    fs.writeFileSync(path.join(dir, "AGENTS.md"), "<!-- vibestack:start -->\nOld instructions\n<!-- vibestack:end -->\n");
    writeJson(path.join(dir, ".agents/claude-settings.json"), {});
    const options = { from: VIBESTACK_PKG_DIR, force: true, warn: () => {} };
    await upgradeProject(dir, { ...options, dryRun: true });
    expect(read("CLAUDE.md")).toContain("Old instructions");
    expect(read(".claude/settings.json")).toBe("{}\n");
    const live = await upgradeProject(dir, options);
    expect(live.updated).toContain(".agents/claude-settings.json");
    expect(read("AGENTS.md")).not.toContain("Old instructions");
    expect(read(".agents/claude-settings.json")).toContain("permissions");
    for (const [source, alias] of pairs) {
      expect(read(alias)).toBe(read(source));
      expect(fs.lstatSync(path.join(dir, alias), { bigint: true }).ino).toBe(fs.statSync(path.join(dir, source), { bigint: true }).ino);
      expect(read(".gitignore").split(/\r?\n/)).toContain(`/${alias}`);
    }
  });

  it("keeps a CLAUDE.md that copies AGENTS.md a copy through init and upgrade, without a stale copy plus an import", async () => {
    const { dir, read } = setupClaudeCopy("vs-upgrade-claude-copy-");
    const done = initProject(dir, { yes: true, warn: () => {} });
    expect(read("AGENTS.md")).toContain("<!-- vibestack:start -->");
    expect(read("CLAUDE.md")).toBe(read("AGENTS.md"));
    expect(fs.lstatSync(path.join(dir, "CLAUDE.md")).isFile()).toBe(true);
    expect(JSON.stringify(done)).not.toContain("imports AGENTS.md");
    const stale = read("AGENTS.md").replace(/<!-- vibestack:start -->[\s\S]*?<!-- vibestack:end -->/, "<!-- vibestack:start -->\nAn older procedure.\n<!-- vibestack:end -->");
    fs.writeFileSync(path.join(dir, "AGENTS.md"), stale, "utf8");
    fs.writeFileSync(path.join(dir, "CLAUDE.md"), stale, "utf8");
    const planned = await upgradeProject(dir, { from: VIBESTACK_PKG_DIR, dryRun: true, warn: () => {} });
    expect(planned.updated, "a dry run lists the copy the upgrade rewrites").toContain("CLAUDE.md (copy of AGENTS.md)");
    expect(read("CLAUDE.md")).toBe(stale);
    const upgraded = await upgradeProject(dir, { from: VIBESTACK_PKG_DIR, dryRun: false, warn: () => {} });
    expect(upgraded.updated).toContain("CLAUDE.md (copy of AGENTS.md)");
    expect(read("AGENTS.md")).not.toContain("An older procedure.");
    expect(read("CLAUDE.md")).toBe(read("AGENTS.md"));
  });

  it("tells a CLAUDE.md copy that AGENTS.md outgrew to copy again, and on init imports AGENTS.md in place of its older Vibestack block", () => {
    const { dir, read } = setupClaudeCopy("vs-init-claude-stale-");
    initProject(dir, { yes: true, warn: () => {} });
    fs.appendFileSync(path.join(dir, "AGENTS.md"), "\nMore rules.\n", "utf8");
    expect(checkSkillLinks(dir, false).detail).toMatch(/^CLAUDE\.md is an older copy of AGENTS\.md/);
    expect(initProject(dir, { yes: true, warn: () => {} })).toContain("CLAUDE.md (imports AGENTS.md in place of its older Vibestack instructions)");
    expect(read("CLAUDE.md")).toBe("# AGENTS.md\n\nTeam rules.\n\n@AGENTS.md\n");
    expect(checkSkillLinks(dir, false).detail).not.toMatch(/CLAUDE\.md/);
  });

  it("tells a CLAUDE.md that imports AGENTS.md beside an older Vibestack block, as init once wrote, and on init takes the block out", () => {
    const dir = makeTempDir("vs-init-claude-imports-stale-");
    const read = (file: string) => fs.readFileSync(path.join(dir, file), "utf8");
    fs.writeFileSync(path.join(dir, "foundry.toml"), '[profile.default]\nsrc = "src"\n', "utf8");
    fs.writeFileSync(path.join(dir, "AGENTS.md"), "# AGENTS.md\n\nTeam rules.\n", "utf8");
    initProject(dir, { yes: true, warn: () => {} });
    const older = read("AGENTS.md").replace(/(<!-- vibestack:start -->\n)[\s\S]*?(<!-- vibestack:end -->)/, "$1# Vibestack (old)\n\nRun pnpm old-command before every commit.\n$2");
    fs.rmSync(path.join(dir, "CLAUDE.md"));
    fs.writeFileSync(path.join(dir, "CLAUDE.md"), `${older.trimEnd()}\n\n@AGENTS.md\n`, "utf8");
    expect(checkSkillLinks(dir, false).detail).toMatch(/^CLAUDE\.md imports AGENTS\.md but still holds an older copy of Vibestack's block/);
    expect(initProject(dir, { yes: true, warn: () => {} })).toContain("CLAUDE.md (imports AGENTS.md in place of its older Vibestack instructions)");
    expect([read("CLAUDE.md").includes("old-command"), read("CLAUDE.md").includes("Team rules."), read("CLAUDE.md").match(/@AGENTS\.md/g)?.length]).toEqual([false, true, 1]);
    expect(checkSkillLinks(dir, false).detail).not.toMatch(/CLAUDE\.md/);
    fs.writeFileSync(path.join(dir, "CLAUDE.md"), "<!-- vibestack:start -->\nAn older procedure.\n<!-- vibestack:end -->\n\n@AGENTS.md\n", "utf8");
    expect(initProject(dir, { yes: true, warn: () => {} })).toContain("CLAUDE.md (symlink to AGENTS.md)");
    expect(fs.readlinkSync(path.join(dir, "CLAUDE.md"))).toBe("AGENTS.md");
  });

  it("keeps a CLAUDE.md copy of an AGENTS.md that holds Vibestack's procedure unmarked a copy once AGENTS.md gains the markers", async () => {
    const source = makeTempDir("vs-init-procedure-");
    fs.writeFileSync(path.join(source, "foundry.toml"), '[profile.default]\nsrc = "src"\n', "utf8");
    initProject(source, { yes: true, warn: () => {} });
    const procedure = /<!-- vibestack:start -->\n([\s\S]*?)\n<!-- vibestack:end -->/.exec(fs.readFileSync(path.join(source, "AGENTS.md"), "utf8"))?.[1] ?? "";
    expect(procedure).toContain("# ");
    const dir = makeTempDir("vs-init-claude-unmarked-");
    const read = (file: string) => fs.readFileSync(path.join(dir, file), "utf8");
    fs.writeFileSync(path.join(dir, "foundry.toml"), '[profile.default]\nsrc = "src"\n', "utf8");
    fs.writeFileSync(path.join(dir, "AGENTS.md"), `# Team\n\nRules.\n\n${procedure}\n`, "utf8");
    fs.copyFileSync(path.join(dir, "AGENTS.md"), path.join(dir, "CLAUDE.md"));
    const warned: string[] = [];
    initProject(dir, { yes: true, warn: (message) => warned.push(message) });
    expect(warned.join("\n")).toContain("AGENTS.md and CLAUDE.md, which copies it, hold Vibestack's instructions without markers");
    fs.writeFileSync(path.join(dir, "AGENTS.md"), `# Team\n\nRules.\n\n<!-- vibestack:start -->\n${procedure}\n<!-- vibestack:end -->\n`, "utf8");
    const upgraded = await upgradeProject(dir, { from: VIBESTACK_PKG_DIR, dryRun: false, warn: () => {} });
    expect(upgraded.updated).toContain("CLAUDE.md (copy of AGENTS.md)");
    expect(read("CLAUDE.md")).toBe(read("AGENTS.md"));
    expect(read("CLAUDE.md")).not.toContain("@AGENTS.md");
    expect(initProject(dir, { yes: true, warn: () => {} })).not.toContain("CLAUDE.md (imports AGENTS.md)");
  });

  it("classifies Foundry projects with companion package.json as Solidity in initProject", () => {
    const origPkg = { name: "foundry-ts-tests", private: true };
    const foundryDir = makeTempDir("vs-init-foundry-pkg-");
    fs.writeFileSync(path.join(foundryDir, "foundry.toml"), '[profile.default]\nsrc = "src"\n', "utf8");
    writeJson(path.join(foundryDir, "package.json"), origPkg);
    initProject(foundryDir, { yes: true, warn: () => {} });
    expect(JSON.parse(fs.readFileSync(path.join(foundryDir, "vibestack.json"), "utf8"))).toEqual({
      defaults: { lang: "solidity" },
    });
    expect(JSON.parse(fs.readFileSync(path.join(foundryDir, "package.json"), "utf8"))).toEqual(origPkg);
    expect(fs.existsSync(path.join(foundryDir, "tsconfig.json"))).toBe(false);
  });

  it("keeps allowBuilds entries that carry YAML comments when repairing a pre-0.3.3 workspace root", () => {
    const dir = makeTempDir("vs-allowbuilds-comments-");
    writeJson(path.join(dir, "package.json"), { name: "consumer", private: true });
    writeJson(path.join(dir, ".agents/.vibestack-manifest.json"), { version: "0.3.0", files: {} });
    fs.writeFileSync(path.join(dir, "pnpm-workspace.yaml"), [
      "packages:",
      "  - apps/*",
      "allowBuilds:",
      "  esbuild: true # native binary",
      "# refused below",
      "  sharp: false # no install scripts",
      "",
    ].join("\n"), "utf8");
    const savedPath = process.env.PATH;
    process.env.PATH = makeTempDir("vs-empty-path-");
    try {
      linkAgents(dir, () => {});
    } finally {
      process.env.PATH = savedPath;
    }
    const workspace = fs.readFileSync(path.join(dir, "pnpm-workspace.yaml"), "utf8");
    expect(workspace).not.toContain("allowBuilds:");
    expect(workspace).toMatch(/onlyBuiltDependencies:\n  - esbuild/);
    expect(workspace).toMatch(/ignoredBuiltDependencies:\n  - sharp/);
  });

  it("pins latest only from a successful tag response for this release channel", async () => {
    const releases = "https://github.com/SlopDotCash/vibestack/releases";
    const tag = releases + "/tag/v0.5.0";
    const pinned = releases + "/download/v0.5.0/vibestack-0.5.0.tgz";
    const original = globalThis.fetch;
    try {
      for (const [url, status] of [
        [tag, 404], ["https://else.invalid/a/b/releases/tag/v0.5.0", 200],
        ["https://github.com/lalalune/vibestack/releases/tag/v0.5.0", 200],
        ["https://github.com/a/b/releases/tag/v0.5.0", 200], [tag + "/other", 200],
      ] as const) {
        globalThis.fetch = () => Promise.resolve(Object.defineProperty(new Response(null, { status }), "url", { value: url }));
        await expect(resolveReleaseSpec()).rejects.toThrow(/name the release/);
      }
      globalThis.fetch = () => Promise.resolve(Object.defineProperty(new Response(null), "url", { value: tag }));
      expect(await resolveReleaseSpec("latest")).toBe(pinned);
    } finally {
      globalThis.fetch = original;
    }
  });

  it("distinguishes a versioned pin preview from the local managed files it can inspect", async () => {
    const root = makeTempDir("vs-pin-preview-");
    const file = path.join(root, "package.json");
    writeJson(file, { name: "consumer", devDependencies: { vibestack: "file:old.tgz", "vibestack-studio": "file:old-studio.tgz" } });
    const before = fs.readFileSync(file, "utf8");
    const version = "9.8.7-rc.1";
    const dry = await upgradeProject(root, { version, dryRun: true, warn: () => {} });
    const local = await upgradeProject(root, { from: VIBESTACK_PKG_DIR, dryRun: true, warn: () => {} });
    expect(dry.toVersion).toBe(version);
    expect(dry.previewAssetsVersion).toBe(local.toVersion);
    expect(formatUpgradeResult(dry)).toContain("Managed files shown for installed " + local.toVersion);
    expect(formatUpgradeResult(dry)).toContain("vibestack-studio-" + version + ".tgz");
    expect(formatUpgradeResult(local)).not.toContain("Managed files shown for installed");
    expect(fs.readFileSync(file, "utf8")).toBe(before);
  });

  it("refuses the wrong package or a damaged local archive before changing dependency pins", async () => {
    const root = makeTempDir("vs-source-check-");
    writeJson(path.join(root, "package.json"), { name: "consumer", devDependencies: { vibestack: "file:old.tgz" } });
    fs.writeFileSync(path.join(root, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n");
    const files = () => fs.readdirSync(root).sort().map((file) => [file, fs.readFileSync(path.join(root, file), "utf8")]);
    const before = files();
    const parent = makeTempDir("vs-wrong-package-");
    const dir = path.join(parent, "package");
    const archive = path.join(parent, "vibestack.tgz");
    writeJson(path.join(dir, "package.json"), { name: "create-vibestack", version: "0.5.0" });
    execFileSync("tar", ["-czf", archive, "-C", parent, "package"]);
    for (const from of [dir, archive]) {
      await expect(upgradeProject(root, { from })).rejects.toThrow(/not a versioned vibestack package/);
      expect(files()).toEqual(before);
    }
    writeJson(path.join(dir, "package.json"), { name: "vibestack", version: "0.5.0" });
    await expect(upgradeProject(root, { from: dir })).rejects.toThrow(/no Vibestack CLI entry/);
    fs.writeFileSync(archive, "incomplete");
    await expect(upgradeProject(root, { from: archive })).rejects.toThrow(/failed to extract/);
    expect(files()).toEqual(before);
  });

  it("honors explicit <version> on non-Node repos in upgradeProject", async () => {
    const dir = makeTempDir("vs-upgrade-foundry-ver-");
    fs.writeFileSync(path.join(dir, "foundry.toml"), '[profile.default]\nsrc = "src"\n', "utf8");
    initProject(dir, { yes: true, warn: () => {} });

    const fakePkgParent = makeTempDir("vs-fake-pkg-");
    const fakePkg = path.join(fakePkgParent, "package");
    writeJson(path.join(fakePkg, "package.json"), { name: "vibestack", version: "9.8.7" });
    fs.writeFileSync(path.join(fakePkg, "SPEC.md"), "# Spec 9.8.7\n", "utf8");
    fs.writeFileSync(path.join(fakePkg, "AGENTS.md"), "# Agents 9.8.7\n", "utf8");
    fs.mkdirSync(path.join(fakePkg, ".agents", "skills", "sync"), { recursive: true });
    fs.writeFileSync(path.join(fakePkg, ".agents", "skills", "sync", "SKILL.md"), "# Sync 9.8.7\n", "utf8");
    const tgzPath = path.join(fakePkgParent, "vibestack-9.8.7.tgz");
    execFileSync("tar", ["-czf", tgzPath, "-C", fakePkgParent, "package"]);

    const upgraded = await upgradeProject(dir, { version: tgzPath, dryRun: true, warn: () => {} });
    expect(upgraded.toVersion).toBe("9.8.7");
    expect(upgraded.bumped).toContain("vibestack -> 9.8.7");
    const from = await upgradeProject(dir, { from: tgzPath, dryRun: true, warn: () => {} });
    expect(from.toVersion).toBe("9.8.7");
    expect(from.bumped).toContain("vibestack -> 9.8.7");
  });
});

describe("doctor Chromium for active exploration and supported device commands", () => {
  it("requires Chromium only for active exploration by standalone and explicitly mapped owners", () => {
    for (const lang of ["swift", "kotlin", "solidity"] as const) {
      const root = makeTempDir("vs-explore-" + lang + "-");
      const config = path.join(root, "vibestack.json");
      const explore = { command: "node preview.mjs" };
      writeJson(config, { defaults: { lang } });
      expect(projectNeedsChromium(root)).toBe(false);
      writeJson(config, { defaults: { lang }, explore });
      expect(projectNeedsChromium(root)).toBe(true);
      writeJson(config, { spec: { owners: { app: { dir: ".", lang, explore } } } });
      expect(projectNeedsChromium(root)).toBe(true);
    }
  });

  it("documents compare, mutate, and device in vibestack --help and refuses retired device flags", async () => {
    const dir = makeTempDir("vs-cli-help-");
    const helpRes = await runSpecCli(["--help"], dir);
    expect(helpRes.code).toBe(0);
    expect(helpRes.stdout).toContain("compare");
    expect(helpRes.stdout).toContain("mutate");
    expect(helpRes.stdout).toContain("device");

    const devHelp = await runSpecCli(["device", "--help"], dir);
    expect(devHelp.code).toBe(0);
    expect(devHelp.stdout).toContain("--capacitor");
    expect(devHelp.stdout).not.toMatch(/--(?:tauri|uniffi|scheme|bundle-id|activity|crate-dir|library)/);
    for (const flag of ["--tauri", "--uniffi", "--scheme", "--bundle-id", "--activity", "--crate-dir", "--library"]) {
      const retired = await runSpecCli(["device", flag, "--json"], dir);
      expect(retired.code).toBe(2);
      expect(JSON.parse(retired.stdout)).toMatchObject({ ok: false, code: "INVALID_OPTION", message: expect.stringContaining("vibestack preflight") });
    }
    expect(devHelp.stdout).toContain("--simulator");

    const conflict = await runSpecCli(
      ["device", "--capacitor", "--ios", "--target", "sim-a", "--simulator", "sim-b", "--json"],
      dir,
    );
    expect(conflict.code).toBe(2);
    expect(JSON.parse(conflict.stdout)).toMatchObject({ ok: false, code: "INVALID_OPTION" });

    const missingPlatform = await runSpecCli(
      ["device", "--capacitor", "--simulator", "sim-a", "--json"],
      dir,
    );
    expect(missingPlatform.code).toBe(2);
    expect(JSON.parse(missingPlatform.stdout).message).toContain("--ios or --android");
  });
});

describe("init --lang, target-aware .gitignore, doctor polyglot --install, device-web, and vibestack package", () => {
  it("parses init --lang and writes ecosystem-specific .gitignore entries without JS boilerplate on non-Node repos", () => {
    expect(parseInitArgs(["--lang", "solidity", "--yes"])).toEqual({
      dir: undefined,
      options: { lang: "solidity", yes: true },
    });
    expect(parseInitArgs(["--lang=swift", "my-dir"])).toEqual({
      dir: "my-dir",
      options: { lang: "swift" },
    });
    expect(() => parseInitArgs(["--lang", "solidity", "--mode", "vibelang"])).toThrow(/cannot be combined/);
    expect(() => parseInitArgs(["--lang", "bogus"])).toThrow(/--lang must be one of/);

    const swiftDir = makeTempDir("vs-init-lang-swift-");
    initProject(swiftDir, { lang: "swift", yes: true, warn: () => {} });
    const swiftIgnore = fs.readFileSync(path.join(swiftDir, ".gitignore"), "utf8");
    expect(swiftIgnore).toContain(".build/");
    expect(swiftIgnore).toContain(".spec-cache/");
    expect(swiftIgnore).not.toContain("node_modules/");
    expect(swiftIgnore).not.toContain(".vibe/");
    expect(swiftIgnore).not.toContain("test/__traces__/");
    expect(JSON.parse(fs.readFileSync(path.join(swiftDir, "vibestack.json"), "utf8"))).toEqual({
      defaults: { lang: "swift" },
    });

    const solDir = makeTempDir("vs-init-lang-sol-");
    const solEntries = gitignoreEntriesFor(solDir, "solidity");
    expect(solEntries).toEqual(expect.arrayContaining(["out/", "cache/", "broadcast/", ".spec-cache/"]));
    expect(solEntries).not.toContain("node_modules/");

    const specsDir = makeTempDir("vs-init-lang-specs-");
    initProject(specsDir, { lang: "specs-only", yes: true, warn: () => {} });
    expect(JSON.parse(fs.readFileSync(path.join(specsDir, "vibestack.json"), "utf8"))).toEqual({ mode: "specs-only" });
    expect(fs.readFileSync(path.join(specsDir, ".gitignore"), "utf8")).not.toContain("node_modules/");

    const plainTsDir = makeTempDir("vs-init-plain-ts-");
    writeJson(path.join(plainTsDir, "package.json"), { name: "plain-ts", type: "module" });
    initProject(plainTsDir, { mode: "typescript", yes: true, warn: () => {} });
    const plainTsIgnore = fs.readFileSync(path.join(plainTsDir, ".gitignore"), "utf8");
    expect(plainTsIgnore).toContain("node_modules/");
    expect(plainTsIgnore).toContain("dist/");
    expect(plainTsIgnore).not.toContain(".vibe/");
    expect(plainTsIgnore).not.toContain(".turbo/");
    expect(plainTsIgnore).not.toContain(".alchemy/");
    expect(plainTsIgnore).not.toContain(".wrangler/");
    expect(fs.existsSync(path.join(plainTsDir, ".agents/skills/alchemy/SKILL.md"))).toBe(false);
    expect(fs.existsSync(path.join(plainTsDir, ".agents/skills/benchmark-checklist/SKILL.md"))).toBe(false);

    const specsWithPkg = makeTempDir("vs-init-specs-pkg-");
    writeJson(path.join(specsWithPkg, "package.json"), { name: "specs-pkg" });
    writeJson(path.join(specsWithPkg, "vibestack.json"), { mode: "specs-only" });
    const specsPkgEntries = gitignoreEntriesFor(specsWithPkg);
    expect(specsPkgEntries).toContain("node_modules/");
    expect(specsPkgEntries).not.toContain(".vibe/");
    expect(specsPkgEntries).not.toContain(".alchemy/");
    expect(specsPkgEntries).not.toContain(".wrangler/");
    expect(specsPkgEntries).not.toContain(".turbo/");
  });

  it("uses standalone doctor hints and requires prebuilt Forge", async () => {
    const foundry = makeTempDir("vs-doc-foundry-");
    writeJson(path.join(foundry, "vibestack.json"), { defaults: { lang: "solidity" } });
    const swiftDir = makeTempDir("vs-doc-nonnode-");
    writeJson(path.join(swiftDir, "vibestack.json"), { defaults: { lang: "swift" } });
    for (const root of [foundry, swiftDir]) {
      const report = await doctor(root);
      expect(report.next).toContain("vibestack ");
      expect(report.next).not.toContain("pnpm exec vibestack");
      const skills = report.checks.find((c) => c.name === "skills");
      const manifest = report.checks.find((c) => c.name === "manifest");
      expect(skills?.detail).toContain("vibestack init");
      expect(skills?.detail).not.toContain("pnpm exec vibestack");
      expect(manifest?.detail).toContain("vibestack init");
      expect(manifest?.detail).not.toContain("pnpm exec vibestack");
    }
    const missing = await checkTargetToolchains(foundry, { findBinary: () => undefined });
    expect(missing.find((probe) => probe.name === "forge")?.detail).toContain("prebuilt Foundry");
  });

  it("plans and runs device-web LAN/QR preview, parses JSON/plain app-dir responses, and preserves UNSUPPORTED_MODE on empty dirs", async () => {
    expect(parseAppDirResponse(" /srv/web-app \n")).toEqual({ root: "/srv/web-app" });
    expect(parseAppDirResponse('{"root":"/srv/server","name":"server","lang":"ts"}')).toEqual({
      root: "/srv/server",
      name: "server",
      lang: "ts",
    });
    expect(parseAppDirResponse("")).toBeUndefined();

    const qr = renderTerminalQr("http://192.168.1.42:8000");
    expect(qr.split("\n").length).toBeGreaterThan(8);
    expect(/[█▀▄]/.test(qr)).toBe(true);

    const emptyDir = makeTempDir("vs-web-empty-");
    expect(() => planWebDevice({ appDir: emptyDir })).toThrow(/No native app configuration or web server command/);

    const webDir = makeTempDir("vs-web-ts-");
    writeJson(path.join(webDir, "vibestack.json"), {
      defaults: { lang: "ts" },
      studio: { dev: "APP_ROOT=.:src node server.ts --port 8000" },
    });
    const lanPlan = planWebDevice({ appDir: webDir, lanIps: ["192.168.1.50"] });
    expect(lanPlan.mode).toBe("web");
    expect(lanPlan.port).toBe(8000);
    expect(lanPlan.host).toBe("0.0.0.0");
    expect(lanPlan.networkUrls).toEqual(["http://192.168.1.50:8000"]);
    expect(lanPlan.warning).toBeTruthy();
    expect(lanPlan.qr).toBeTruthy();
    expect(lanPlan.serverCommand?.command).toBe("node");
    expect(lanPlan.serverCommand?.env?.APP_ROOT).toBe(".:src");
    expect(lanPlan.serverCommand?.args).toContain("--host");

    const androidSteps: string[] = [];
    const reusedResult = await runWebDevice({
      appDir: webDir,
      platform: "android",
      target: "emulator-5554",
      probeAppDir: () => Promise.resolve({ root: webDir, name: "server", lang: "ts" }),
      executor: (step) => {
        androidSteps.push(`${step.command} ${step.args.join(" ")}`);
        return Promise.resolve({ ok: true, exitCode: 0, stdout: "", stderr: "" });
      },
    });
    expect(reusedResult.reused).toBe(true);
    expect(reusedResult.port).toBe(8000);
    expect(androidSteps.some((s) => s.includes("reverse tcp:8000 tcp:8000"))).toBe(true);
    expect(androidSteps.some((s) => s.includes("android.intent.action.VIEW"))).toBe(true);
  });

  it("the standalone Solidity package plan keeps its deployment a dry run and discovers Docker independently", async () => {
    const root = makeTempDir("vs-pkg-contracts-");
    const dir = path.join(root, "contracts");
    fs.mkdirSync(path.join(dir, "script"), { recursive: true });
    writeJson(path.join(root, "vibestack.json"), { spec: { owners: { vault: { dir: "contracts", lang: "solidity" } } } });
    fs.writeFileSync(path.join(dir, "foundry.toml"), "[profile.default]\n");
    fs.writeFileSync(path.join(dir, "script/Deploy.s.sol"), "contract Deploy {}\n");
    fs.writeFileSync(path.join(root, "Dockerfile"), "FROM scratch\n");
    const planned = planPackage(root);
    expect(planned.map(({ label }) => label)).toEqual(["forge build --sizes", "forge script dry-run (script/Deploy.s.sol)", "verify Dockerfile"]);
    expect(planned[1].args).not.toContain("--broadcast");
    const cli = await runSpecCli(["package", "--dry-run", "--json"], root);
    expect(cli.code).toBe(0);
    expect(JSON.parse(cli.stdout)).toMatchObject({
      ok: true, dryRun: true,
      steps: [{ step: { target: "solidity" } }, { step: { target: "solidity" } }, { step: { target: "docker" } }],
    });
    expect(fs.existsSync(path.join(dir, "out"))).toBe(false);
    const help = await runSpecCli(["--help"], root);
    expect(help.code).toBe(0);
    for (const token of ["compare", "mutate", "device", "package", "--only", "--lang"]) expect(help.stdout).toContain(token);
  });

  it("plans and executes vibestack package --dry-run --json across polyglot targets and Dockerfiles", async () => {
    const hybridDir = makeTempDir("vs-pkg-hybrid-");
    writeJson(path.join(hybridDir, "vibestack.json"), {
      spec: {
        owners: {
          ios: { dir: "ios", lang: "swift" },
          android: { dir: "android", lang: "kotlin" },
          contracts: { dir: "contracts", lang: "solidity" },
        },
      },
    });
    fs.mkdirSync(path.join(hybridDir, "ios"));
    fs.writeFileSync(path.join(hybridDir, "ios", "Package.swift"), "// swift-tools-version: 6.0\n");
    fs.mkdirSync(path.join(hybridDir, "android"));
    fs.writeFileSync(path.join(hybridDir, "android", "build.gradle.kts"), "plugins {}\n");
    fs.mkdirSync(path.join(hybridDir, "contracts", "script"), { recursive: true });
    fs.writeFileSync(path.join(hybridDir, "contracts", "foundry.toml"), "[profile.default]\n", "utf8");
    fs.writeFileSync(path.join(hybridDir, "contracts", "script", "Deploy.s.sol"), "// deploy\n", "utf8");
    fs.writeFileSync(path.join(hybridDir, "Dockerfile"), "FROM debian:bookworm-slim\nCMD [\"true\"]\n", "utf8");

    const planned = planPackage(hybridDir);
    expect(planned.map((s) => `${s.target}:${s.label}`)).toEqual(expect.arrayContaining([
      "swift:swift build -c release",
      "kotlin:gradle assemble",
      "solidity:forge build --sizes",
      "solidity:forge script dry-run (script/Deploy.s.sol)",
      "docker:verify Dockerfile",
    ]));

    const cliDry = await runSpecCli(["package", "--dry-run", "--json"], hybridDir);
    expect(cliDry.code).toBe(0);
    const parsedDry = JSON.parse(cliDry.stdout) as { ok: boolean; dryRun: boolean; steps: { step: { target: string } }[] };
    expect(parsedDry.ok).toBe(true);
    expect(parsedDry.dryRun).toBe(true);
    expect(parsedDry.steps.map((s) => s.step.target)).toEqual(expect.arrayContaining(["swift", "kotlin", "solidity", "docker"]));

    const everyDir = makeTempDir("vs-pkg-every-");
    writeJson(path.join(everyDir, "package.json"), { name: "every-demo", type: "module", scripts: { build: "echo ok" } });
    fs.writeFileSync(
      path.join(everyDir, "bos.app.ts"),
      'export const bosApp = { id: "demo-plugin", contract: {}, mounts: [{ route: "/demo" }] };\n',
      "utf8",
    );
    fs.writeFileSync(path.join(everyDir, "Dockerfile"), "FROM node:26-slim\n", "utf8");
    const liveEvery = await runPackage(everyDir, {
      runCommand: () => Promise.resolve({ ok: true, exitCode: 0, output: "built" }),
    });
    expect(liveEvery.ok).toBe(true);
    expect(liveEvery.steps.map((s) => s.step.target)).toEqual(["everything-dev", "everything-dev", "docker"]);

    const helpRes = await runSpecCli(["--help"], hybridDir);
    expect(helpRes.stdout).toContain("package");
    expect(helpRes.stdout).toContain("--only");
    expect(helpRes.stdout).toContain("--lang");
  });

  it("skips checkLint on polyglot repos without ESLint config or dependency even under a parent with node_modules/eslint", async () => {
    const parent = makeTempDir("vs-lint-parent-");
    const repoNodeModules = path.resolve(VIBESTACK_PKG_DIR, "../../node_modules");
    fs.symlinkSync(repoNodeModules, path.join(parent, "node_modules"), "dir");
    fs.writeFileSync(path.join(parent, "eslint.config.js"), "export default [];\n", "utf8");

    const polyglot = path.join(parent, "polyglot-app");
    writeJson(path.join(polyglot, "package.json"), { name: "polyglot-evm", type: "module" });
    fs.writeFileSync(path.join(polyglot, "pnpm-workspace.yaml"), "packages:\n  - apps/*\n", "utf8");
    writeJson(path.join(polyglot, "apps/web/package.json"), { name: "@poly/web", type: "module" });
    fs.mkdirSync(path.join(polyglot, "apps/web/src"), { recursive: true });
    fs.writeFileSync(path.join(polyglot, "apps/web/src/App.tsx"), "export function App() { return null; }\n", "utf8");

    expect(await checkLint(polyglot)).toBeUndefined();

    writeJson(path.join(polyglot, "package.json"), { name: "polyglot-evm", type: "module", devDependencies: { eslint: "^10.14.0" } });
    const missingOwnConfig = await checkLint(polyglot);
    expect(missingOwnConfig?.status).toBe("fail");
    expect(missingOwnConfig?.detail).toContain("has no ESLint config in the project");
  });
});
