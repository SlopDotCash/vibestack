import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { installedProgram } from "../../cache.ts";
import { installChromium, MISSING_PLAYWRIGHT_MESSAGE, resolveChromiumPath } from "../../chromium.ts";
import { explore, MISSING_BOMBADIL_MESSAGE } from "../../explore.ts";
import { genManifestInputs, tryFastCheck, tryFastGen, writeCheckManifest, writeGenManifest } from "../../gen-fast.ts";
import { loadConfig } from "../../config.ts";
import { toolchainFingerprint } from "../../toolchain.ts";
import { swiftTarget } from "../../targets/swift.ts";
import { solidityTarget } from "../../targets/solidity.ts";
import { defaultProvision, remoteRequirements, runRemote } from "../client.ts";
import { readProjectLayers } from "../machine.ts";
import { detectTargetPresets, mergePresetLayers } from "../presets.ts";
import { requirementsFor, route, type Requirements } from "../project.ts";

const forgeCheck = "command -v forge >/dev/null || { echo 'Install prebuilt Foundry in ~/.local/bin or on PATH before running Forge' >&2; exit 1; }";
const GB = 1024 ** 3;
const tmpDirs: string[] = [];

function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tmpDirs.push(dir);
  return dir;
}

function writeFiles(root: string, files: Record<string, string>): void {
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(root, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, "utf8");
  }
}

afterEach(() => {
  vi.unstubAllEnvs();
  while (tmpDirs.length > 0) {
    const dir = tmpDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("detectTargetPresets & remote layering", () => {
  it("keeps default resources, setup and implicit provisioning in Node projects", () => {
    const root = makeTempDir("vs-preset-node-");
    writeFiles(root, { "package.json": JSON.stringify({ dependencies: { vibestack: "0.3.4" } }) });

    const layers = readProjectLayers({ path: root, commonDir: root });
    const needs = requirementsFor(layers, "check");
    expect(needs.memoryBytes).toBe(6 * GB);
    expect(needs.cpus).toBe(4);
    expect(needs.setup).toEqual(["pnpm install --frozen-lockfile --prefer-offline"]);
    expect(layers.some((layer) => layer.provision)).toBe(false);
  });

  it.each(["Cargo.toml", "pyproject.toml", "Anchor.toml"])("does not provision tools from %s", (file) => {
    const root = makeTempDir("vs-preset-unsupported-");
    writeFiles(root, { [file]: "" });
    expect(detectTargetPresets(root)).toEqual({});
    expect(tryFastGen(root)).toBe(false);
    expect(tryFastCheck(root)).toBeUndefined();
    expect(fs.readdirSync(root)).toEqual([file]);
  });

  it("detects Foundry preset with forge install and no extra analyzers", () => {
    const root = makeTempDir("vs-preset-foundry-");
    writeFiles(root, {
      "foundry.toml": "[profile.default]\nsrc = \"src\"\n",
    });

    const preset = detectTargetPresets(root);
    expect(preset.setup).toEqual(["forge install --no-commit"]);
    expect(preset.setupInputs).toEqual(expect.arrayContaining(["foundry.toml", "remappings.txt", ".gitmodules"]));
    expect(preset.lazyOutputs).toEqual(expect.arrayContaining(["out/**", "cache/**", "**/out/**", "**/cache/**", "gen/traces/**"]));
    expect(preset.provision).toEqual([forgeCheck]);
    expect(preset.memoryGb).toBe(8);

    writeFiles(root, {
      "vibestack.json": JSON.stringify({ defaults: { lang: "solidity" }, stages: { verify: "halmos" } }),
    });
    expect(detectTargetPresets(root)).toEqual(preset);
  });

  it("detects Swift and Kotlin presets with zero pnpm install fallback and non-Node defaultProvision", () => {
    const swiftRoot = makeTempDir("vs-preset-swift-");
    writeFiles(swiftRoot, {
      "Package.swift": '// swift-tools-version: 6.0\n',
      "vibestack.json": JSON.stringify({ defaults: { lang: "swift" } }),
    });
    const swiftNeeds = requirementsFor(readProjectLayers({ path: swiftRoot, commonDir: swiftRoot }, defaultProvision), "check");
    expect(swiftNeeds.setup).toEqual([]);
    expect(swiftNeeds.provision).toEqual(["vibestack doctor --install"]);

    const kotlinRoot = makeTempDir("vs-preset-kotlin-");
    writeFiles(kotlinRoot, {
      "build.gradle.kts": 'plugins { kotlin("jvm") }\n',
      "vibestack.json": JSON.stringify({ defaults: { lang: "kotlin" } }),
    });
    const kotlinNeeds = requirementsFor(readProjectLayers({ path: kotlinRoot, commonDir: kotlinRoot }, defaultProvision), "check");
    expect(kotlinNeeds.setup).toEqual([]);
    expect(kotlinNeeds.provision).toEqual(["vibestack doctor --install"]);

    const vault = makeTempDir("vs-foundry-prov-");
    writeFiles(vault, { "foundry.toml": "", "vibestack.json": JSON.stringify({ defaults: { lang: "solidity" } }) });
    expect(defaultProvision(vault)).toEqual(["vibestack doctor --install"]);

    const skippedExplore = makeTempDir("vs-preset-skip-chromium-");
    writeFiles(skippedExplore, {
      "package.json": JSON.stringify({ devDependencies: { "@playwright/test": "1.65.0" } }),
      "vibestack.json": JSON.stringify({ stages: { explore: "skip" } }),
    });
    expect(defaultProvision(skippedExplore)).toEqual([]);
  });

  it("union-merges hybrid Solidity + TS repositories without duplicating shared entries", () => {
    const root = makeTempDir("vs-preset-hybrid-");
    writeFiles(root, {
      "package.json": JSON.stringify({ name: "hybrid-app", private: true }),
      "pnpm-lock.yaml": "lockfileVersion: '9.0'\n",
      "vibestack.json": JSON.stringify({
        spec: {
          owners: {
            vault: { dir: "contracts/core", lang: "solidity" },
            web: { dir: "apps/web", lang: "ts" },
          },
        },
      }),
      "contracts/core/foundry.toml": "[profile.default]\n",
      "apps/web/package.json": JSON.stringify({ name: "web" }),
    });

    const unlocked = detectTargetPresets(root);
    expect(unlocked.setup).toEqual(["pnpm install --frozen-lockfile --prefer-offline", "forge install --no-commit"]);
    expect(unlocked.lazyOutputs?.filter((item) => item === "gen/traces/**")).toHaveLength(1);
    expect(unlocked.lazyOutputs).toEqual(expect.arrayContaining(["out/**", "gen/traces/**"]));
    expect(unlocked.memoryGb).toBe(8);
    expect(unlocked.cpus).toBe(4);
    expect(unlocked.provision).toEqual([forgeCheck]);
    expect(unlocked.env).toBeUndefined();
  });

  it("applies automatic presets beneath marker fallback and checked-out project overrides", () => {
    const root = makeTempDir("vs-preset-precedence-");
    writeFiles(root, {
      "foundry.toml": "[profile.default]\n",
      "vibestack-remote.json": JSON.stringify({ project: { memoryGb: 24, cpus: 8, env: ["FOUNDRY_PROFILE=ci"] } }),
      "vibestack.json": JSON.stringify({ remote: { memoryGb: 16, setup: ["forge build --offline"] } }),
    });

    const needs = requirementsFor(readProjectLayers({ path: root, commonDir: root }), "check");
    expect(needs.memoryBytes).toBe(16 * GB);
    expect(needs.cpus).toBe(8);
    expect(needs.setup).toEqual(["forge build --offline"]);
    expect(needs.envValues).toEqual({ FOUNDRY_PROFILE: "ci" });
  });

  it("adds normal doctor provisioning to a hybrid unless either project layer declares its own", () => {
    const root = makeTempDir("vs-preset-hybrid-provision-");
    writeFiles(root, { "package.json": "{}", "foundry.toml": "[profile.default]\n" });
    const worktree = { path: root, commonDir: root };
    const doctor = "pnpm exec vibestack doctor --install";
    const defaults = (project: string) => {
      expect(project).toBe(root);
      return [doctor];
    };
    const implicit = requirementsFor(readProjectLayers(worktree, defaults), "check");
    expect(implicit.provision).toEqual([forgeCheck, doctor]);

    const failIfDefaultRead = () => { throw new Error("the explicit provision should override the fallback"); };
    writeFiles(root, { "vibestack-remote.json": JSON.stringify({ project: { provision: ["install-from-marker"] } }) });
    const marker = requirementsFor(readProjectLayers(worktree, failIfDefaultRead), "check");
    expect(marker.provision).toEqual(["install-from-marker"]);

    writeFiles(root, { "vibestack.json": JSON.stringify({ remote: { provision: [] } }) });
    const checkedOut = requirementsFor(readProjectLayers(worktree, failIfDefaultRead), "check");
    expect(checkedOut.provision).toEqual([]);
  });

  it("routes polyglot tools through vsr remotely while keeping vibestack device local", () => {
    const needs = (script: string | null): Requirements => requirementsFor([], script);
    for (const tool of ["swift", "./gradlew", "kotlinc"]) {
      expect(route("vsr", [tool, "test"], needs)).toEqual({ where: "remote", argv: [tool, "test"], script: path.basename(tool) });
    }
    expect(route("vsr", ["forge", "test"], needs)).toEqual({ where: "remote", argv: ["forge", "test"], script: "forge" });
    expect(route("vsr", ["vibestack", "check"], needs)).toEqual({ where: "remote", argv: ["vibestack", "check"], script: "vibestack" });

    expect(route("vsr", ["vibestack", "device", "--ios"], needs)).toEqual({ where: "local" });
    expect(route("pnpm", ["exec", "vibestack", "device", "--capacitor", "--android"], needs)).toEqual({ where: "local" });
    expect(route("pnpm", ["cli", "device", "--ios"], needs)).toEqual({ where: "local" });
  });

  it("merges empty preset layers cleanly", () => {
    expect(mergePresetLayers([])).toEqual({});
  });

  it("keeps every file under src/remote/ self-contained with zero parent imports", () => {
    const remoteDir = path.resolve(import.meta.dirname, "..");
    const files = fs.readdirSync(remoteDir).filter((name) => name.endsWith(".ts")).sort();
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const content = fs.readFileSync(path.join(remoteDir, file), "utf8");
      const parentImports = [...content.matchAll(/^\s*(?:import|export)\b[^;\n]*\bfrom\s+["'](\.\.[^"']*)["']/gm)];
      expect(parentImports, `${file} must not import outside src/remote/`).toEqual([]);
    }
  });
});

describe("remote project handoff", () => {
  const request = (root: string, cwd = root) => ({
    worktree: { path: root, commonDir: root, gitDir: root, repoKey: "repo", key: "work", origin: null },
    argv: ["pnpm", "check"], script: "check", cwd, env: {},
  });

  it("sizes the box and merges setup, provisioning and outputs from the same resolved package owners", async () => {
    const root = makeTempDir("vs-remote-owners-");
    writeFiles(root, {
      "package.json": JSON.stringify({
        name: "hybrid", devDependencies: { vibestack: "0.5.0" },
        specOwners: {
          vault: { dir: "contracts", lang: "solidity" },
          ios: { dir: "native/ios", lang: "swift" },
          android: { dir: "native/android", lang: "kotlin" },
        },
      }),
      "contracts/src/Vault.sol": "",
      "native/ios/Package.swift": "// swift-tools-version: 6.0\n",
      "native/android/build.gradle.kts": "",
    });
    const inv = request(root);
    const { needs, size } = await remoteRequirements(inv);
    expect(size).toEqual({ memoryBytes: 8 * GB, cpus: 4 });
    expect(needs.memoryBytes).toBe(size.memoryBytes);
    expect(needs.setup).toEqual(["pnpm install --frozen-lockfile --prefer-offline", "forge install --no-commit"]);
    expect(needs.setupInputs).toEqual(expect.arrayContaining(["pnpm-lock.yaml", "foundry.toml", "Package.swift", "build.gradle.kts"]));
    expect(needs.provision).toEqual([forgeCheck, "pnpm exec vibestack doctor --install"]);
    expect(needs.lazyOutputs).toEqual(expect.arrayContaining(["out/**", ".build/**", ".gradle/**"]));
    expect(needs.lazyOutputs.filter((entry) => entry === "gen/traces/**")).toHaveLength(1);

    writeFiles(root, { "vibestack-remote.json": JSON.stringify({ project: { cpus: 8, memoryGb: 24, provision: ["install-from-marker"] } }) });
    expect((await remoteRequirements(inv)).needs.provision).toEqual(["install-from-marker"]);
    writeFiles(root, { "vibestack.json": JSON.stringify({ remote: { memoryGb: 16, setup: ["forge build"], provision: [], commands: { package: { memoryGb: 20 } } } }) });
    const override = await remoteRequirements(inv);
    expect(override.size).toEqual({ memoryBytes: 20 * GB, cpus: 8 });
    expect(override.needs).toMatchObject({ memoryBytes: 16 * GB, setup: ["forge build"], provision: [] });
  });

  it("checks the requested command and nested package before remote work", async () => {
    const root = makeTempDir("vs-remote-command-");
    const cwd = path.join(root, "tools/check");
    writeFiles(root, {
      "vibestack-remote.json": JSON.stringify({ provider: "unconfigured-test-provider" }),
      "tools/check/package.json": JSON.stringify({ scripts: { check: "forge test" } }),
    });
    for (const argv of [["forge", "test"], ["swift", "test"], ["./gradlew", "test"], ["npm", "run", "check"]]) {
      await expect(remoteRequirements({ ...request(root, cwd), argv })).resolves.toHaveProperty("needs");
    }
    for (const argv of [["cargo", "test"], ["uv", "run", "pytest"], ["pnpm", "exec", "halmos"], ["anchor", "build"]]) {
      const decision = route("vsr", argv, (script) => requirementsFor([], script));
      if (decision.where !== "remote") throw new Error("expected a remote command");
      await expect(runRemote({ ...request(root, cwd), argv: decision.argv, script: decision.script })).rejects.toThrow(/Migration required/);
    }
    expect(fs.readdirSync(root).sort()).toEqual(["tools", "vibestack-remote.json"]);
  });

  it("inspects the package selected by a remote package manager command", async () => {
    const root = makeTempDir("vs-remote-package-");
    const pkg = "tools/check/package.json";
    const commands = [
      ["pnpm", "--dir", "tools/check", "check"], ["pnpm", "-C", "tools/check", "check"],
      ["npm", "--prefix", "tools/check", "run", "check"], ["pnpm", "--cwd", "tools/check", "run", "check"],
      ["pnpm", "--dir=tools/check", "check"], ["npm", "--prefix=tools/check", "run", "check"],
    ];
    for (const check of ["forge test", "uv run pytest"]) {
      writeFiles(root, { [pkg]: JSON.stringify({ scripts: { check } }) });
      for (const argv of commands) {
        const plan = remoteRequirements({ ...request(root), argv });
        if (check === "forge test") await expect(plan).resolves.toHaveProperty("needs");
        else await expect(plan).rejects.toThrow(/Migration required/);
      }
    }
  });

  it("refuses retired project, marker and nested commands before snapshotting any worktree file", async () => {
    for (const [file, content] of [
      ["Cargo.toml", "[package]"],
      ["pyproject.toml", "[project]"],
      ["Anchor.toml", "[workspace]"],
      ["vibestack.json", JSON.stringify({ defaults: { lang: "solidity" }, stages: { verify: "halmos" } })],
      ["vibestack-remote.json", JSON.stringify({ provider: "unconfigured-test-provider", project: { setup: ["cargo build"] } })],
      ["tools/check/package.json", JSON.stringify({ scripts: { check: "uv run pytest" } })],
    ]) {
      const root = makeTempDir("vs-remote-retired-");
      writeFiles(root, { "vibestack-remote.json": JSON.stringify({ provider: "unconfigured-test-provider" }), [file]: content, "package.json": "{}", "gen/kept.ts": "keep", ".gitignore": "gen/\n" });
      const tree = () => fs.readdirSync(root, { recursive: true, encoding: "utf8" }).sort().map((name) => {
        const abs = path.join(root, name);
        const stat = fs.lstatSync(abs, { bigint: true });
        return [name, stat.ino, stat.mtimeNs, stat.mode, stat.isFile() ? fs.readFileSync(abs, "utf8") : ""];
      });
      const before = tree();
      const cwd = file.startsWith("tools/") ? path.join(root, "tools/check") : root;
      await expect(runRemote(request(root, cwd))).rejects.toThrow(/Migration required/);
      expect(tree()).toEqual(before);
    }
  });
});

describe("optional Playwright & Bombadil graceful fallbacks", () => {
  it("declares playwright and @antithesishq/bombadil as optional peerDependencies in vibestack and devDependencies in template", () => {
    const repoRoot = path.resolve(import.meta.dirname, "../../../../..");
    const vsPkg = JSON.parse(fs.readFileSync(path.join(repoRoot, "packages/vibestack/package.json"), "utf8")) as {
      dependencies?: Record<string, string>;
      peerDependencies?: Record<string, string>;
      peerDependenciesMeta?: Record<string, { optional?: boolean }>;
    };
    const tplPkg = JSON.parse(fs.readFileSync(path.join(repoRoot, "template/package.json"), "utf8")) as {
      devDependencies?: Record<string, string>;
    };

    expect(vsPkg.dependencies?.playwright).toBeUndefined();
    expect(vsPkg.dependencies?.["@antithesishq/bombadil"]).toBeUndefined();
    expect(vsPkg.peerDependencies?.playwright).toBeTruthy();
    expect(vsPkg.peerDependencies?.["@antithesishq/bombadil"]).toBeTruthy();
    expect(vsPkg.peerDependenciesMeta?.playwright?.optional).toBe(true);
    expect(vsPkg.peerDependenciesMeta?.["@antithesishq/bombadil"]?.optional).toBe(true);

    expect(tplPkg.devDependencies?.playwright).toBe("catalog:");
    expect(tplPkg.devDependencies?.["@antithesishq/bombadil"]).toBe("catalog:");
  });

  it("returns actionable message instead of MODULE_NOT_FOUND when Playwright is absent", async () => {
    const root = makeTempDir("vs-no-pw-");
    await expect(installChromium("full", root, { resolvePlaywright: () => undefined })).rejects.toThrow(MISSING_PLAYWRIGHT_MESSAGE);
    expect(await resolveChromiumPath(root, { resolvePlaywright: () => undefined })).toBeUndefined();
  });

  it("skips explore cleanly with an actionable message when Bombadil is absent", async () => {
    const root = makeTempDir("vs-no-bombadil-");
    writeFiles(root, {
      "index.html": "<!doctype html><html><body>Hello</body></html>\n",
      "package.json": JSON.stringify({ name: "web-app", scripts: { dev: "vite" } }),
    });
    const rows = await explore(
      root,
      async (_key, run) => run(),
      "normal",
      root,
      { findBombadil: () => undefined },
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]![0]).toBe(true);
    expect(rows[0]![1]).toBe("skipped");
    expect(rows[0]![2]).toContain(MISSING_BOMBADIL_MESSAGE);
  });
});

describe("polyglot toolchainFingerprint and gen-fast v3", () => {
  it("omits targetToolchains for TS-only targets and caches non-TS target fingerprints via lasting()", async () => {
    const tsOnly = await toolchainFingerprint({ formal: false, targets: ["ts"] });
    expect("targetToolchains" in tsOnly).toBe(false);
    expect(tsOnly.vibelang).toBeNull();

    const root = makeTempDir("vs-tc-foundry-");
    writeFiles(root, { "foundry.toml": "[profile.default]\n" });
    let calls = 0;
    const backend = {
      ...solidityTarget,
      fingerprint: (dir: string) => { calls++; return solidityTarget.fingerprint(dir); },
    };
    const read = () => toolchainFingerprint({ formal: false, root, targets: ["solidity"], resolveTarget: () => backend });
    const first = await read();
    expect(first.vibelang).toBeNull();
    expect(first.targetToolchains?.solidity).toMatchObject({ id: "solidity", extra: { "foundry.toml": expect.any(String) } });
    expect(calls).toBe(1);
    expect((await read()).targetToolchains).toEqual(first.targetToolchains);
    expect(calls).toBe(1);
  });

  it.each([
    ["solidity", "foundry.toml", "[profile.default]\n", "[profile.ci]\n"],
    ["kotlin", "build.gradle.kts", "plugins {}\n", "repositories {}\n"],
  ])("discovers arbitrary polyglot owner dirs in gen-fast and writes version 3 manifests for %s", (lang, file, before, after) => {
    const root = makeTempDir("vs-gen-fast-poly-");
    const owner = "custom/vault";
    const manifest = owner + "/" + file;
    writeFiles(root, {
      "vibestack.json": JSON.stringify({ spec: { owners: { vault: { dir: owner, lang } } } }),
      "spec/index.md": "# Vault\n",
      "spec/vault/index.md": "# Vault Core\n",
      [manifest]: before,
      "gen/index.ts": "export const ok = true;\n",
    });
    checkOwnerManifests(root, lang, owner, { [manifest]: after });
  });

  it("invalidates Swift toolchain fingerprints and generation manifests when a nested package changes", async () => {
    const root = makeTempDir("vs-gen-fast-swift-");
    const owner = "native/apple";
    writeFiles(root, {
      "vibestack.json": JSON.stringify({ spec: { owners: { vault: { dir: owner, lang: "swift" } } } }),
      "spec/index.md": "# Vault\n",
      "spec/vault/index.md": "# Vault Core\n",
      "native/apple/Package.swift": "// swift-tools-version: 5.9\n",
      "native/apple/Sources/Core/Vault.swift": "struct Ledger {}\n",
      "native/apple/gen/Vault.swift": "struct State {}\n",
      "gen/index.ts": "export const ok = true;\n",
    });
    const read = async () => (await toolchainFingerprint({
      formal: false, root: path.join(root, owner), targets: ["swift"], resolveTarget: () => swiftTarget,
    })).targetToolchains?.swift;
    const first = await read();
    expect(first).toMatchObject({ id: "swift", extra: { "Package.swift": expect.any(String) } });
    expect(await read()).toEqual(first);
    checkOwnerManifests(root, "swift", owner, { "native/apple/Package.swift": "// swift-tools-version: 6.0\n" });
    expect((await read())?.extra?.["Package.swift"]).not.toEqual(first?.extra?.["Package.swift"]);
  });

  function checkOwnerManifests(root: string, lang: string, owner: string, edit: Record<string, string>) {
    vi.stubEnv("PATH", (process.env.PATH ?? "").split(path.delimiter).filter(path.isAbsolute).join(path.delimiter));
    vi.stubEnv("NODE_PATH", undefined);
    expect(installedProgram(root, "quint")?.id).toBeTruthy();
    const inputs = genManifestInputs(root);
    expect(inputs).toBeDefined();
    expect(inputs!.dirs).toEqual(["", owner + "/"]);

    const keyBefore = inputs!.key;
    writeFiles(root, edit);
    const afterEdit = genManifestInputs(root);
    expect(afterEdit).toBeDefined();
    expect(afterEdit!.key).not.toBe(keyBefore);

    const pastMs = Date.now() + 60_000;
    writeGenManifest(root, afterEdit!.key, pastMs);
    const savedGen = JSON.parse(fs.readFileSync(path.join(root, ".spec-cache/gen-manifest.json"), "utf8")) as { version: number; key: string };
    expect(savedGen.version).toBe(3);
    expect(savedGen.key).toBe(afterEdit!.key);

    const config = loadConfig(root);
    writeCheckManifest(
      root,
      afterEdit!.dirs,
      config.spec,
      [],
      [{ ok: true, stage: "model", summary: "ok", detail: "" }],
      "done",
      pastMs,
      [],
      false,
    );
    const savedCheck = JSON.parse(fs.readFileSync(path.join(root, ".spec-cache/check-manifest.json"), "utf8")) as {
      version: number;
      toolchainStamps: [string, string][];
    };
    expect(savedCheck.version).toBe(3);
    expect(savedCheck.toolchainStamps.some(([k]) => k.startsWith("target:" + lang + ":" + owner + ":"))).toBe(true);

    // Backdate manifest inputs relative to timeOrigin is not guaranteed in vitest; verify v2 manifests are rejected cleanly.
    fs.writeFileSync(path.join(root, ".spec-cache/gen-manifest.json"), JSON.stringify({ ...savedGen, version: 2 }), "utf8");
    expect(tryFastGen(root)).toBe(false);
    fs.writeFileSync(path.join(root, ".spec-cache/check-manifest.json"), JSON.stringify({ ...savedCheck, version: 2 }), "utf8");
    expect(tryFastCheck(root)).toBeUndefined();
  }
});
