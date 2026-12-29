import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, describe, expect, it, onTestFinished } from "@effect/vitest";
import { entry, installedProgram } from "../../cache.ts";
import { copyLocalImports } from "../../compare.ts";
import { cacheDirectory, loadConfig, OWNER_MANIFEST_FILES, ownerConfigFor, ownerConfigsFor, validateOwnerDir } from "../../config.ts";
import { isExploreExcludedPath, nonTsExploreInputs, resolveExplorePlan } from "../../explore.ts";
import { CHECK_MANIFEST_VERSION, GEN_MANIFEST_VERSION, genManifestInputs, writeCheckManifest, writeGenManifest } from "../../gen-fast.ts";
import type { Model } from "../../gen.ts";
import type { Held } from "../../kinds.ts";
import { mutateSpec } from "../../mutate.ts";
import { readSpecs, type Spec } from "../../parse.ts";
import { absoluteEntries } from "../../path-entries.ts";
import { parseCommandString } from "../../run.ts";
import { replay, simulation } from "../../simulate.ts";
import { check, nextStep, parseCheckArgs, runOwnerTestsStages, runOwnerVerifyStages } from "../../pipeline.ts";
import { emitTargetOwners, mirrorGen, publishGen } from "../../units.ts";
import { codeDirs, owner, packageCode, servedAt } from "../../util.ts";
import { toolchainFingerprint } from "../../toolchain.ts";
import { decodeCachedValue, encodeCachedValue, traceDigest } from "../../trace-values.ts";
import { collectTargetFastStamps, targetEnvironment } from "../stamps.ts";
import { getTarget, loadTarget, registerTarget, unregisterTarget, type EmitContext, type TargetBackend } from "../index.ts";
import {
  clearToolVersionCache,
  computeOwnerFingerprint,
  findBinaryIn,
  probeToolVersion,
} from "../shared.ts";
import { compileSpecMarkdown, compileSpecsWithQuint, createTempTracker, loadGeneratedTsModule, writeTestFiles } from "./_helpers.ts";

const temps = createTempTracker();

const modelResult = () => [{ ok: true, stage: "model" as const, summary: "ok", detail: "" }];

function makeProject(files: Record<string, string>): string {
  const root = temps.makeTempDir("vibestack-core-perf-");
  writeTestFiles(root, files);
  return root;
}

function stagedCounterGen(root: string, extra: readonly [string, string][] = []): Map<string, string> {
  return new Map<string, string>([
    [path.join(root, "gen/package.json"), '{"type":"module"}\n'],
    [path.join(root, "gen/_machine.ts"), "export const m = 1;\n"],
    [path.join(root, "gen/counter.ts"), "export const initial = { count: 0 };\n"],
    ...extra.map(([rel, content]): [string, string] => [path.join(root, rel), content]),
  ]);
}

function useCliPath() {
  const original = process.env.PATH;
  const normalized = absoluteEntries(original);
  if (original === undefined || normalized === undefined || normalized === original) return;
  onTestFinished(() => { process.env.PATH = original; });
  process.env.PATH = normalized;
}

afterEach(() => {
  temps.cleanup();
  clearToolVersionCache();
});

describe("root owner dir '.' and config faces/explore extensions", () => {
  it("canonicalizes dir '.' and './' to root '' and rejects duplicate root ownership", () => {
    expect(validateOwnerDir(".", "spec.owners.app", "vibestack.json")).toBe("");
    expect(validateOwnerDir("./", "spec.owners.app", "vibestack.json")).toBe("");

    const appRoot = makeProject({
      "vibestack.json": JSON.stringify({
        defaults: { lang: "swift" },
        spec: {
          owners: {
            counter: {
              dir: ".",
              lang: "swift",
              drivers: { counter: "swift run CounterDriver" },
            },
          },
        },
      }),
      "Package.swift": "",
      "spec/counter/index.md": "# Counter\n",
    });

    const cfg = loadConfig(appRoot);
    expect(cfg.spec.owners.counter).toBe("");
    expect(cfg.rootOwner.dir).toBe("");
    expect(cfg.rootOwner.lang).toBe("swift");
    expect(cfg.rootOwner.stages.types).toBe("swift");
    expect(cfg.rootOwner.faces.effect).toBe(false);
    expect(cfg.rootOwner.drivers.counter.command).toBe("swift run CounterDriver");
    expect(ownerConfigFor(appRoot, "")).toBe(cfg.rootOwner);
    expect(ownerConfigFor(appRoot, ".")).toBe(cfg.rootOwner);
    expect(owner(appRoot, "spec/counter/index.md")).toBeUndefined();
    expect(codeDirs(appRoot)).toEqual([""]);

    const dupRoot = makeProject({
      "vibestack.json": JSON.stringify({
        spec: {
          owners: {
            a: { dir: ".", lang: "swift" },
            b: { dir: "./", lang: "kotlin" },
          },
        },
      }),
    });
    expect(() => loadConfig(dupRoot)).toThrow(/assigns \. to more than one spec area/);
  });

  it("defaults a plain TypeScript owner to the store face and allows explicit override", () => {
    const root = makeProject({
      "vibestack.json": JSON.stringify({
        defaults: { lang: "ts", runtime: "plain" },
        spec: {
          owners: {
            core: { dir: "apps/core", lang: "ts" },
            nostore: { dir: "apps/nostore", lang: "ts", faces: { store: false } },
          },
        },
      }),
      "apps/core/package.json": "{}",
      "apps/nostore/package.json": "{}",
    });
    expect(loadConfig(root).rootOwner.faces.store).toBe(true);
    expect(ownerConfigFor(root, "apps/core").faces.store).toBe(true);
    expect(ownerConfigFor(root, "apps/nostore").faces.store).toBe(false);
  });
});

describe("codeDirs auxiliary owners and servedAt punctuation stripping", () => {
  it("discovers declared owners on disk even without matching spec/<area>/ folders", () => {
    const root = makeProject({
      "vibestack.json": JSON.stringify({
        defaults: { lang: "solidity" },
        spec: {
          owners: {
            core: { dir: "contracts/core", lang: "solidity" },
            web: { dir: "apps/web", lang: "ts", runtime: "plain" },
            ios: { dir: "ios", lang: "swift" },
            android: { dir: "android", lang: "kotlin" },
            missing: { dir: "apps/not-created", lang: "ts" },
          },
        },
      }),
      "spec/core/index.md": "# Core\n",
      "contracts/core/foundry.toml": "",
      "apps/web/package.json": JSON.stringify({ name: "web" }),
      "ios/Package.swift": "// swift\n",
      "android/build.gradle.kts": "// gradle\n",
    });

    expect(codeDirs(root)).toEqual(["", "android/", "apps/web/", "contracts/core/", "ios/"]);
  });

  it("strips trailing punctuation from server log lines in servedAt", () => {
    expect(servedAt("INFO:     Server running on http://127.0.0.1:8000 (Press CTRL+C to quit)")).toBe("http://127.0.0.1:8000");
    expect(servedAt("Listening on http://127.0.0.1:3000.")).toBe("http://127.0.0.1:3000");
    expect(servedAt("Server ready (http://localhost:8080/console);")).toBe("http://localhost:8080/console");
    expect(servedAt("Serving [http://[::1]:4000/]")).toBe("http://[::1]:4000/");
  });
});

describe("single emitOwner pass, clean non-TS root gen/, held plumbing, ownerRoot, and multi-target", () => {
  it("keeps a Swift root gen/ free of TS/package.json while writing .spec-cache/oracle/", () => {
    const root = makeProject({
      "vibestack.json": JSON.stringify({
        defaults: { lang: "swift" },
        spec: { owners: { web: { dir: "apps/web", lang: "ts", runtime: "plain" } } },
      }),
      "Package.swift": "",
      "apps/web/package.json": JSON.stringify({ name: "web", type: "module" }),
    });

    const staged = stagedCounterGen(root, [["gen/counter.qnt", "module counter {}\n"]]);

    publishGen(root, staged, false);

    expect(fs.existsSync(path.join(root, "gen/package.json"))).toBe(false);
    expect(fs.existsSync(path.join(root, "gen/counter.ts"))).toBe(false);
    expect(fs.existsSync(path.join(root, "gen/_machine.ts"))).toBe(false);
    expect(fs.existsSync(path.join(root, "gen/counter.qnt"))).toBe(true);

    const oracleDir = path.join(root, ".spec-cache/oracle");
    expect(fs.existsSync(path.join(oracleDir, "package.json"))).toBe(true);
    expect(fs.existsSync(path.join(oracleDir, "_machine.ts"))).toBe(true);
    expect(fs.existsSync(path.join(oracleDir, "counter.ts"))).toBe(true);
  });

  it("calls emitOwner once per target (no double emit in mirrorGen), plumbs held, and supports ownerRoot containment", async () => {
    const priorSwift = getTarget("swift");
    let emitCalls = 0;
    let capturedHeld: ReadonlyMap<string, Held> | undefined;
    const mockSwift: TargetBackend = {
      id: "swift",
      label: "Swift",
      mode: "native-core",
      extensions: [".swift"],
      manifestFiles: ["Package.swift"],
      lockFiles: [],
      ignoreDirs: [".build"],
      emitOwner(ctx: EmitContext) {
        emitCalls++;
        capturedHeld = ctx.held;
        return {
          files: [
            { path: "Counter.swift", content: "// gen file\n" },
            { path: "Sources/gen/ICounter.swift", content: "// ownerRoot file\n", ownerRoot: true },
          ],
        };
      },
      typecheck: () => Promise.resolve(undefined),
      fingerprint: () => Promise.resolve({ id: "swift", version: "6.0" }),
    };
    registerTarget(mockSwift);

    try {
      const root = makeProject({
        "vibestack.json": JSON.stringify({
          spec: {
            owners: {
              mobile: { dir: "ios", lang: "swift", targets: ["swift", "ts"] },
            },
          },
        }),
        "spec/mobile/counter.md": "# Counter\n",
        "ios/Package.swift": "// swift\n",
        "ios/package.json": JSON.stringify({ name: "ios-bridge", type: "module" }),
      });

      const makeStubSpecAndModel = (name: string, file: string, tsCode: string) => ({
        spec: { name, file, imports: [], kinds: [], instances: [], rules: [], stories: [], qnt: "", held: "", tangled: "", builtins: [] } as unknown as Spec,
        model: { name, source: file, ts: tsCode, transitions: [], exports: { types: [], values: [] } } as unknown as Model,
      });
      const { spec, model } = makeStubSpecAndModel("counter", "spec/mobile/counter.md", "export const initial = { count: 0 };\n");
      const models = new Map<string, Model>([["counter", model]]);
      const heldEntry = { spec, reflect: "", ts: [], evaluated: [] } as unknown as Held;
      const heldMap = new Map<string, Held>([["counter", heldEntry]]);

      const staged = stagedCounterGen(root);
      staged.set(path.join(root, "gen/counter.ts"), model.ts);
      publishGen(root, staged, false);
      mirrorGen(root, [spec], undefined, staged, models);
      expect(emitCalls).toBe(0);

      await emitTargetOwners(root, [spec], models, undefined, heldMap);
      expect(emitCalls).toBe(1);
      expect(capturedHeld?.get("counter")).toBe(heldEntry);
      expect(fs.existsSync(path.join(root, "ios/gen/Counter.swift"))).toBe(true);
      expect(fs.existsSync(path.join(root, "ios/gen/counter.ts"))).toBe(true);
      expect(fs.existsSync(path.join(root, "ios/Sources/gen/ICounter.swift"))).toBe(true);

      const escapeSwift: TargetBackend = {
        ...mockSwift,
        emitOwner: () => ({
          files: [{ path: "../escape.swift", content: "bad", ownerRoot: true }],
        }),
      };
      registerTarget(escapeSwift);
      await expect(emitTargetOwners(root, [spec], models)).rejects.toThrow(/unsafe path/);
      const config = path.join(root, "vibestack.json");
      const original = fs.readFileSync(config, "utf8");
      registerTarget(mockSwift);
      const moved = emitTargetOwners(root, [spec], models);
      fs.writeFileSync(config, JSON.stringify({ defaults: { lang: "ts" } }));
      await expect(moved).rejects.toThrow(/Target ownership changed/);
      fs.writeFileSync(config, original);
      const legacy = path.join(root, "ios/gen/old.rs");
      const swift = path.join(root, "ios/gen/Counter.swift");
      const previous = fs.readFileSync(swift, "utf8");
      registerTarget({
        ...mockSwift,
        async emitOwner() {
          await fs.promises.writeFile(legacy, "keep");
          return { files: [{ path: "Counter.swift", content: "replacement" }] };
        },
      });
      await expect(emitTargetOwners(root, [spec], models)).rejects.toThrow(/Migration required/);
      expect(fs.readFileSync(legacy, "utf8")).toBe("keep");
      expect(fs.readFileSync(swift, "utf8")).toBe(previous);
    } finally {
      if (priorSwift) registerTarget(priorSwift);
      else unregisterTarget("swift");
    }
  });
});

describe("GEN_MANIFEST_VERSION fast-path cache hit, memoized tool probes, and fileDigest fingerprinting", () => {
  it("enables secondary native targets and invalidates generation on member dependency edits", () => {
    useCliPath();
    const root = makeProject({
      "vibestack.json": JSON.stringify({ spec: { owners: {
        api: { dir: ".", lang: "ts", targets: ["swift", "solidity"] },
        worker: { dir: "apps/worker", lang: "kotlin" },
      } } }),
      "spec/api/index.md": "# API\n",
      "apps/worker/build.gradle.kts": "dependencies {}\n",
      "foundry.toml": "[profile.default]\n",
    });
    expect(loadConfig(root).rootOwner.targets).toEqual(["ts", "swift", "solidity"]);
    expect(installedProgram(root, "quint")?.id).toBeTruthy();
    const before = genManifestInputs(root)!.key;
    fs.writeFileSync(path.join(root, "apps/worker/build.gradle.kts"), 'dependencies { implementation(project(":app")) }\n');
    expect(genManifestInputs(root)!.key).not.toBe(before);
    const stamps = () => collectTargetFastStamps("solidity", root, root);
    const initial = stamps();
    fs.writeFileSync(path.join(root, "remappings.txt"), "lib/=vendor/\n");
    expect(stamps()).not.toEqual(initial);
  });

  it("refreshes the owner snapshot and fingerprints all same-language owners and compiler settings", async () => {
    const root = makeProject({
      "vibestack.json": JSON.stringify({
        defaults: { lang: "ts" },
        spec: { owners: { api: "services/api", worker: "services/worker" } },
      }),
      "services/api/Package.swift": "",
      "services/worker/Package.swift": "",
    });
    const dirs = ["", "services/api/", "services/worker/"];
    expect(ownerConfigsFor(root, dirs).get(dirs[1])?.lang).toBe("swift");
    const stamp = await toolchainFingerprint({ root, formal: false, resolveTarget: loadTarget });
    expect(Object.keys(stamp.targetToolchains ?? {})).toEqual(["swift", "swift:services/worker"]);
    fs.writeFileSync(path.join(root, "services/api/foundry.toml"), "[profile.default]\n");
    expect(cacheDirectory(root)).toBe(path.join(root, ".spec-cache"));
    expect(ownerConfigsFor(root, dirs).get(dirs[1])?.lang).toBe("solidity");
    fs.writeFileSync(path.join(root, "vibestack.json"), JSON.stringify({ cacheDir: ".local-checks" }));
    expect(cacheDirectory(root)).toBe(path.join(root, ".local-checks"));
    const original = {
      FOUNDRY_FUZZ_RUNS: process.env.FOUNDRY_FUZZ_RUNS,
      FOUNDRY_PROFILE: process.env.FOUNDRY_PROFILE,
      UNRELATED_TEST_KEY: process.env.UNRELATED_TEST_KEY,
    };
    try {
      const tests = targetEnvironment("solidity");
      const build = targetEnvironment("solidity", false);
      const swift = targetEnvironment("swift");
      process.env.UNRELATED_TEST_KEY = "ignored";
      expect(targetEnvironment("solidity")).toBe(tests);
      expect(targetEnvironment("solidity", false)).toBe(build);
      process.env.FOUNDRY_FUZZ_RUNS = original.FOUNDRY_FUZZ_RUNS === "100" ? "101" : "100";
      expect(targetEnvironment("solidity")).not.toBe(tests);
      expect(targetEnvironment("solidity", false)).toBe(build);
      const fuzz = targetEnvironment("solidity");
      process.env.FOUNDRY_PROFILE = original.FOUNDRY_PROFILE === "ci" ? "local" : "ci";
      expect(targetEnvironment("solidity")).not.toBe(fuzz);
      expect(targetEnvironment("solidity", false)).not.toBe(build);
      expect(targetEnvironment("swift")).toBe(swift);
    } finally {
      for (const [key, value] of Object.entries(original)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  }, 90_000);

  it("replays original Quint observations for stateless imports with a VibeLang owner on a cold and cached check", async () => {
    useCliPath();
    const root = makeProject({
      "vibestack.json": JSON.stringify({
        defaults: { lang: "ts" },
        spec: { owners: { app: { dir: "apps/app", lang: "vibelang" } } },
      }),
      "apps/app/package.json": '{"type":"module"}',
      "spec/limits.md": [
        "# Limits", "", "## Bounds", "", "### Increase", "", "```quint",
        "pure def plusOne(n: int): int = n + 1",
        "pure def lawPlus(n: int): bool = plusOne(n) > n", "```", "",
      ].join("\n"),
      "spec/app/index.md": [
        "# App", "", "## Count", "", "### Bounded", "", "```quint",
        'import limits.* from "../limits"',
        "type State = { n: int }", "pure val initial: State = { n: 0 }",
        "pure def canInc(s: State): bool = s.n < 2",
        "pure def inc(s: State): State = { n: plusOne(s.n) }",
        "pure def alwaysBounded(s: State): bool = s.n <= 2", "```", "",
      ].join("\n"),
    });
    const { serializeExactJson } = await import("../swift.ts");
    const specs = readSpecs(root);
    const { models } = await compileSpecsWithQuint(specs, temps.makeTempDir("observations-"));
    expect(specs.map((s) => s.file).sort()).toEqual(["spec/app/index.md", "spec/limits.md"]);
    for (const spec of specs) {
      const model = models.get(spec.name)!;
      const domain = await loadGeneratedTsModule(temps.makeTempDir("replay-"), models, spec.name);
      let digest: string | undefined;
      for (const cached of [false, true]) {
        let loaded = false;
        const result = await simulation({ root, fresh: false, used: new Set() }, spec, specs, model, () => {
          loaded = true;
          return domain;
        }, 1, true);
        expect(result.said.every((row) => row.ok), JSON.stringify(result.said)).toBe(true);
        expect(loaded).toBe(!cached);
        const traces = result.quintTraces!;
        expect(traces.length).toBeGreaterThan(100);
        const summary = result.said.find((r) => r.stage === "replay" && r.where === spec.file && r.summary.includes("generated TypeScript"))!;
        expect(Number(summary.summary.match(/on (\d+) traces/)?.[1])).toBe(traces.length);
        const wire = traces.map((trace) => serializeExactJson({ module: spec.name, trace }));
        const decoded = wire.map((json) => JSON.parse(json) as { module: string; trace: typeof traces[number] });
        expect(decoded.every((row) => row.module === spec.name)).toBe(true);
        expect(decoded.map((row) => row.trace)).toEqual(traces);
        for (const { trace } of decoded) replay(domain, trace, model);
        if (spec.name === "limits") expect(traces.flat().some((step) => step.law?.name === "lawPlus")).toBe(true);
        else expect(traces.flat().some((step) => step.event?.type === "inc")).toBe(true);
        if (cached) expect(traceDigest(traces)).toBe(digest);
        else digest = traceDigest(traces);
      }
    }
    const rows = JSON.parse('{"__proto__":{"n":42},"$vsMap":5}');
    expect(decodeCachedValue(JSON.parse(JSON.stringify(encodeCachedValue(rows))))).toEqual(rows);
  }, 180_000);

  it("keys conformance by typed trace values across worker and cache round trips", () => {
    const traces = [[{ state: new Map([[1n, new Set([2n])]]) }, { state: [1, 2] }]];
    expect(traceDigest(structuredClone(traces))).toBe(traceDigest(traces));
    expect(traceDigest(decodeCachedValue(JSON.parse(JSON.stringify(encodeCachedValue(traces)))))).toBe(traceDigest(traces));
    const distinct = [1n, "1", 1, { $vsBigInt: "1" }, {}, new Map(), new Set(), { $vsMap: [] }, { $vsSet: [] }];
    expect(new Set(distinct.map(traceDigest)).size).toBe(distinct.length);
  });

  it("refuses unsupported verification and never reuses an arbitrary command after external inputs change", async () => {
    const disabled = makeProject({ "spec/index.md": "# App\n" });
    const selection = await check(disabled, "frozen", undefined, "normal", { only: ["verify"] });
    expect(selection.ok).toBe(false);
    expect(selection.results.some((r) => r.summary.includes("no verifier selected"))).toBe(true);
    const root = makeProject({
      "vibestack.json": JSON.stringify({ defaults: { lang: "swift" }, stages: { verify: "custom" } }),
      "Sources/Util.swift": "let n = 1\n",
    });
    const cfg = loadConfig(root).rootOwner;
    const skipped: string[] = [];
    const inactive: typeof cfg = { ...cfg, targets: ["swift", "kotlin"], stages: { ...cfg.stages, verify: "none" } };
    await runOwnerVerifyStages(root, [""], new Map([["", inactive]]),
      (_dir, row) => row, (row) => skipped.push(row.stage + " " + row.summary));
    expect(skipped).toEqual([]);
    const run = async (owner: typeof cfg) => {
      const rows: boolean[] = [];
      const safe = await runOwnerVerifyStages(root, [""], new Map([["", owner]]),
        (_dir, row) => row, (row) => rows.push(row.ok));
      return { safe, rows };
    };
    expect(await run(cfg)).toEqual({ safe: false, rows: [false] });
    expect(await run({ ...cfg, verifyCommand: JSON.stringify(process.execPath) + ' -e "process.exit(1)"' })).toEqual({ safe: false, rows: [false] });
    const custom = { ...cfg, stages: { ...cfg.stages, verify: "custom" as const },
      verifyCommand: `${JSON.stringify(process.execPath)} -e "process.exit(require('node:fs').existsSync('blocked.txt') ? 1 : 0)"` };
    expect(await run(custom)).toEqual({ safe: false, rows: [true] });
    fs.writeFileSync(path.join(root, "blocked.txt"), "failed");
    expect(await run(custom)).toEqual({ safe: false, rows: [false] });
  });

  it("hits gen-manifest.json on version 3 in regenerate without invoking Quint", () => {
    useCliPath();
    expect(GEN_MANIFEST_VERSION).toBe(3);
    expect(CHECK_MANIFEST_VERSION).toBe(3);

    const root = makeProject({
      "package.json": JSON.stringify({ name: "fast-gen-hit", type: "module" }),
      "spec/index.md": "# Fast\n",
      "gen/index.ts": "// cached marker\nexport const x = 1;\n",
    });

    expect(installedProgram(root, "quint")?.id).toBeTruthy();

    const before = genManifestInputs(root);
    expect(before).toBeDefined();
    if (!before) return;
    writeGenManifest(root, before.key, Date.now() + 1_000);

    const manifestFile = path.join(root, ".spec-cache/gen-manifest.json");
    expect(fs.existsSync(manifestFile)).toBe(true);
    const saved = JSON.parse(fs.readFileSync(manifestFile, "utf8")) as { version: number; key: string };
    expect(saved.version).toBe(GEN_MANIFEST_VERSION);

    const pipelineUrl = pathToFileURL(path.resolve(import.meta.dirname, "../../pipeline.ts")).href;
    const stdout = execFileSync(
      process.execPath,
      ["--input-type=module", "-e", `import { regenerate } from ${JSON.stringify(pipelineUrl)}; const res = await regenerate(${JSON.stringify(root)}); console.log(JSON.stringify(res));`],
      { encoding: "utf8" },
    );
    expect(JSON.parse(stdout.trim())).toEqual([]);
    expect(fs.readFileSync(path.join(root, "gen/index.ts"), "utf8")).toContain("// cached marker");
  });

  it("memoizes probeToolVersion subprocesses and uses cached fileDigest in computeOwnerFingerprint", async () => {
    const root = makeProject({
      "counter.txt": "0",
      "Sources/App.swift": "let x = 1\n",
    });
    const probeScript = path.join(root, "probe.mjs");
    const counterPath = path.join(root, "counter.txt");
    fs.writeFileSync(
      probeScript,
      `import fs from "node:fs";
const n = Number(fs.readFileSync(${JSON.stringify(counterPath)}, "utf8")) + 1;
fs.writeFileSync(${JSON.stringify(counterPath)}, String(n));
console.log("tool 1.2.3");
`,
    );

    const [v1, v2] = await Promise.all([
      probeToolVersion(process.execPath, [probeScript], root),
      probeToolVersion(process.execPath, [probeScript], root),
    ]);
    const v3 = await probeToolVersion(process.execPath, [probeScript], root);

    expect(v1).toBe("tool 1.2.3");
    expect(v2).toBe("tool 1.2.3");
    expect(v3).toBe("tool 1.2.3");
    expect(fs.readFileSync(counterPath, "utf8")).toBe("1");

    const swiftFile = path.join(root, "Sources/App.swift");
    const fp1 = computeOwnerFingerprint(root, [swiftFile], "swift-v1", "tests", "normal");
    const fp2 = computeOwnerFingerprint(root, [swiftFile], "swift-v1", "tests", "normal");
    expect(fp1).toBeDefined();
    expect(fp1).toBe(fp2);

    fs.writeFileSync(swiftFile, "let x = 2\n");
    const fp3 = computeOwnerFingerprint(root, [swiftFile], "swift-v1", "tests", "normal");
    expect(fp3).not.toBe(fp1);
  });
});

describe("non-Node explore config and launch plan + parameterized nextStep", () => {
  it("parses explore config, auto-enables explore on non-TS owners, and builds a non-Node launch plan", () => {
    const root = makeProject({
      "vibestack.json": JSON.stringify({
        defaults: { lang: "swift" },
        explore: {
          command: "swift run Server --port 8000",
          url: "http://127.0.0.1:8000",
          page: "static/index.html",
          spec: "tests/bombadil.ts",
          readyPath: "/health",
        },
        spec: {
          owners: {
            game: {
              dir: "apps/game",
              lang: "kotlin",
              stages: { explore: "auto" },
            },
          },
        },
        studio: {
          dev: "gradle run",
        },
      }),
      "Package.swift": "",
      "static/index.html": "<!doctype html><title>LLM</title>\n",
      "tests/bombadil.ts": "export const ok = true;\n",
      "apps/game/build.gradle.kts": "",
      "apps/game/static/index.html": "<!doctype html><title>Game</title>\n",
      "apps/game/test/bombadil.ts": "export const ok = true;\n",
    });

    const cfg = loadConfig(root);
    expect(cfg.rootOwner.stages.explore).toBe("auto");
    expect(cfg.rootOwner.explore).toEqual({
      command: "swift run Server --port 8000",
      url: "http://127.0.0.1:8000",
      page: "static/index.html",
      spec: "tests/bombadil.ts",
      readyPath: "/health",
    });

    const swiftPlan = resolveExplorePlan(root, root);
    expect(swiftPlan).toBeDefined();
    expect(swiftPlan?.isTsLike).toBe(false);
    expect(swiftPlan?.command).toBe("swift run Server --port 8000");
    expect(swiftPlan?.url).toBe("http://127.0.0.1:8000");
    expect(swiftPlan?.page).toBe("static/index.html");
    expect(swiftPlan?.specFile).toBe("tests/bombadil.ts");
    expect(swiftPlan?.readyPath).toBe("/health");

    const kotlinPlan = resolveExplorePlan(path.join(root, "apps/game"), root);
    expect(kotlinPlan).toBeDefined();
    expect(kotlinPlan?.isTsLike).toBe(false);
    expect(kotlinPlan?.command).toBe("gradle run");
    expect(kotlinPlan?.page).toBe("static/index.html");
    expect(kotlinPlan?.specFile).toBe("test/bombadil.ts");
  });

  it("parameterizes nextStep messages for non-Node repos", () => {
    const replayFailure = [{ ok: false, stage: "replay" as const, summary: "mismatch", detail: "", where: "spec/index.md" }];
    const msg = nextStep(replayFailure, {
      signOff: false,
      checkCmd: "vibestack check",
      acceptCmd: "vibestack accept",
      targetLabel: "generated Kotlin code",
    });
    expect(msg).toContain("generated Kotlin code");
    expect(msg).toContain("`vibestack check`");
    expect(msg).not.toContain("pnpm check");
    expect(msg).toContain("Leave gen/ untouched");
    expect(nextStep([{ ...replayFailure[0], summary: "generated TypeScript disagreed with Quint" }], { signOff: false })).toContain("generated TypeScript");
    expect(nextStep([{ ...replayFailure[0], summary: "swiftc is not installed" }], { signOff: false })).toContain("restore");
  });

  it("distinguishes partial checks, user decisions and recoverable proof failures", () => {
    const review = { stage: "review" as const, ok: false, summary: "1 item to reconcile", detail: "changed" };
    const partial = { signOff: true, partial: true, frozen: true, nightly: true };
    expect(nextStep([], partial)).toContain("pnpm check --frozen --nightly");
    expect(nextStep([review], partial)).not.toContain("accept");
    expect(nextStep([review], { signOff: true })).toMatch(/pnpm accept.*explicit user request.*Never accept unproved/);
    const proof = { ...review, stage: "proof" as const, summary: "foo.ts: 1 of 2 obligations not proved", where: "foo.ts" };
    expect(nextStep([review, proof], { signOff: true })).toMatch(/prove skill.*Never run accept unproved/);
    expect(nextStep([{ ...proof, summary: "custom verify was inconclusive" }], { signOff: true })).toContain("native verifier");
    expect(nextStep([{ ...review, detail: "story has no rules" }], { signOff: true })).toContain("write the rules");
  });
});

describe("mirrorGen preservation, package boundaries, explore exclusions, and command resolution", () => {
  it("preserves unchanged non-TS root gen/ files across mirrorGen + emitTargetOwners and writes stable check manifests", async () => {
    useCliPath();
    const priorSwift = (await loadTarget("swift"))!;
    let emitVersion = 1;
    const mockSwift: TargetBackend = {
      ...(priorSwift!),
      emitOwner() {
        const files = [
          { path: "Package.swift", content: "// swift-tools-version: 6.0\n" },
          { path: "Sources/Lib.swift", content: `public let V: UInt32 = ${emitVersion};\n` },
        ];
        if (emitVersion === 1) {
          files.push({ path: "Sources/Orphan.swift", content: "func old() {}\n" });
        }
        return { files };
      },
    };
    registerTarget(mockSwift);
    try {
      const root = makeProject({
        "vibestack.json": JSON.stringify({ defaults: { lang: "swift" } }),
        "Package.swift": "// swift-tools-version: 6.0\n",
        "spec/index.md": "# Game\n",
        "Sources/App.swift": "func run() {}\n",
      });
      const spec = { name: "game", file: "spec/index.md", imports: [], kinds: [], instances: [], rules: [], stories: [], qnt: "", held: "", tangled: "", builtins: [] } as unknown as Spec;
      const model = { name: "game", source: "spec/index.md", ts: "export const initial = { n: 0 };\n", transitions: [], exports: { types: [], values: [] } } as unknown as Model;
      const models = new Map<string, Model>([["game", model]]);
      const staged = stagedCounterGen(root, [["gen/game.qnt", "module game {}\n"]]);

      publishGen(root, staged, false);
      mirrorGen(root, [spec], undefined, staged, models);
      await emitTargetOwners(root, [spec], models);

      const packagePath = path.join(root, "gen/Package.swift");
      const libPath = path.join(root, "gen/Sources/Lib.swift");
      const orphanPath = path.join(root, "gen/Sources/Orphan.swift");
      expect(fs.existsSync(packagePath)).toBe(true);
      expect(fs.existsSync(orphanPath)).toBe(true);
      const stat1Manifest = fs.statSync(packagePath, { bigint: true });
      const stat1Lib = fs.statSync(libPath, { bigint: true });

      const checkStartedAtMs = Date.now();
      publishGen(root, staged, false);
      mirrorGen(root, [spec], undefined, staged, models);
      expect(fs.existsSync(packagePath)).toBe(true);
      const wrote2 = await emitTargetOwners(root, [spec], models);
      expect(wrote2).toEqual([]);
      expect(fs.statSync(packagePath, { bigint: true }).ino).toBe(stat1Manifest.ino);
      expect(fs.statSync(libPath, { bigint: true }).ino).toBe(stat1Lib.ino);

      const cfg = loadConfig(root);
      const pastSourceMs = checkStartedAtMs + 5_000;
      fs.writeFileSync(libPath, `public let V: UInt32 = ${emitVersion};\n`);
      expect(installedProgram(root, "quint")?.id).toBeTruthy();
      writeCheckManifest(
        root,
        [""],
        cfg.spec,
        [],
        modelResult(),
        "done",
        pastSourceMs - 6_000 < Date.now() ? Date.now() + 1_000 : pastSourceMs,
        [],
        false,
      );
      const manifestPath = path.join(root, ".spec-cache/check-manifest.json");
      expect(fs.existsSync(manifestPath)).toBe(true);
      const saved = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as { toolStamps: [string, string][] };
      expect(saved.toolStamps.some(([k]) => k === "dir:targets")).toBe(true);
      expect(saved.toolStamps.some(([k]) => k === "dir:qa")).toBe(true);
      expect(saved.toolStamps.some(([k]) => k === "dir:emulate")).toBe(true);
      expect(saved.toolStamps.some(([k]) => k === "dir:proof")).toBe(true);
      expect(saved.toolStamps.some(([k]) => k.startsWith("targets/swift."))).toBe(true);
      expect(saved.toolStamps.some(([k]) => k.startsWith("targets/kotlin."))).toBe(false);
      expect(saved.toolStamps.some(([k]) => k.startsWith("targets/solidity."))).toBe(false);

      emitVersion = 2;
      publishGen(root, staged, false);
      mirrorGen(root, [spec], undefined, staged, models);
      await emitTargetOwners(root, [spec], models);
      expect(fs.existsSync(orphanPath)).toBe(false);
      expect(fs.readFileSync(libPath, "utf8")).toContain("V: UInt32 = 2");
    } finally {
      if (priorSwift) registerTarget(priorSwift);
    }
  });

  it("walks package sources and tests while skipping declared owners, unrelated nested packages and generated code", () => {
    const root = makeProject({
      "vibestack.json": JSON.stringify({ spec: { owners: { app: { dir: "apps/mobile", lang: "swift" } } } }),
      "Sources/Game/Play.swift": "func play() {}",
      "Tests/Game/PlayTests.swift": "func testPlay() {}",
      "tools/cli/src/main.kt": "fun main() {}",
      "apps/mobile/Sources/App.swift": "func app() {}",
      "contracts/foundry.toml": "",
      "contracts/src/Vault.sol": "contract Vault {}",
      "unrelated-web/package.json": JSON.stringify({ name: "unrelated" }),
      "unrelated-web/src/index.ts": "export const x = 1;\n",
      "gen/Bridge.swift": "struct Generated {}",
    });
    expect(packageCode(root)).toEqual(["Sources/Game/Play.swift", "Tests/Game/PlayTests.swift", "tools/cli/src/main.kt"]);
    expect(packageCode(path.join(root, "apps/mobile"))).toEqual(["Sources/App.swift"]);
    expect(packageCode(path.join(root, "contracts"))).toEqual(["src/Vault.sol"]);
  });

  it("persists probeToolVersion on disk keyed by binary stat across clearToolVersionCache", async () => {
    const root = makeProject({
      "vibestack.json": JSON.stringify({ defaults: { lang: "swift" } }),
      "counter.txt": "0",
    });
    const probeScript = path.join(root, "probe.mjs");
    const counterPath = path.join(root, "counter.txt");
    fs.writeFileSync(
      probeScript,
      `import fs from "node:fs";
const n = Number(fs.readFileSync(${JSON.stringify(counterPath)}, "utf8")) + 1;
fs.writeFileSync(${JSON.stringify(counterPath)}, String(n));
console.log("swift 6.0.0");
`,
    );

    const first = await probeToolVersion(process.execPath, [probeScript], root);
    expect(first).toBe("swift 6.0.0");
    expect(fs.readFileSync(counterPath, "utf8")).toBe("1");
    expect(fs.existsSync(path.join(root, ".spec-cache/tool-versions.json"))).toBe(true);

    clearToolVersionCache();
    const second = await probeToolVersion(process.execPath, [probeScript], root);
    expect(second).toBe("swift 6.0.0");
    expect(fs.readFileSync(counterPath, "utf8")).toBe("1");
  });

  it("excludes native tests and drivers from nonTsExploreInputs while tracking app sources and bombadil spec", async () => {
    await loadTarget("kotlin");
    expect(isExploreExcludedPath("app/tests/Game.test.kt")).toBe(true);
    expect(isExploreExcludedPath("tests/Integration.test.swift")).toBe(true);
    expect(isExploreExcludedPath("app/test/drivers/Driver.kt")).toBe(true);
    expect(isExploreExcludedPath("tests/Engine.test.swift")).toBe(true);
    expect(isExploreExcludedPath("tests/drivers/Model.swift")).toBe(true);
    expect(isExploreExcludedPath("src/foo.test.ts")).toBe(true);
    expect(isExploreExcludedPath("app/src/Server.kt")).toBe(false);
    expect(isExploreExcludedPath("Sources/Server.swift")).toBe(false);

    const root = makeProject({
      "vibestack.json": JSON.stringify({
        defaults: { lang: "kotlin" },
        explore: { command: "gradle run", page: "static/index.html", spec: "tests/bombadil.ts" },
      }),
      "build.gradle.kts": "",
      "app/src/Server.kt": "fun serve() {}\n",
      "app/test/drivers/Driver.kt": "fun main() {}\n",
      "app/tests/Game.test.kt": "fun testOne() {}\n",
      "static/index.html": "<!doctype html><title>App</title>\n",
      "tests/bombadil.ts": "export const ok = true;\n",
    });

    const plan = resolveExplorePlan(root, root)!;
    const fp1 = nonTsExploreInputs(root, plan, "normal");
    expect(fp1).toBeDefined();

    fs.writeFileSync(path.join(root, "app/tests/Game.test.kt"), "fun testOne() { check(true) }\n");
    fs.writeFileSync(path.join(root, "app/test/drivers/Driver.kt"), "fun main() { println(\"hi\"); }\n");
    expect(nonTsExploreInputs(root, plan, "normal")).toBe(fp1);

    fs.writeFileSync(path.join(root, "app/src/Server.kt"), "fun serve() { val n = 1 }\n");
    const fp2 = nonTsExploreInputs(root, plan, "normal");
    expect(fp2).not.toBe(fp1);

    fs.writeFileSync(path.join(root, "tests/bombadil.ts"), "export const ok = false;\n");
    expect(nonTsExploreInputs(root, plan, "normal")).not.toBe(fp2);
    const script = path.join(root, "static/app.js");
    fs.writeFileSync(script, "export const data = 1;");
    const embedded = nonTsExploreInputs(root, plan, "normal");
    expect(embedded).toBeDefined();
    fs.writeFileSync(script, "export const data = 2;");
    expect(nonTsExploreInputs(root, plan, "normal")).not.toBe(embedded);
    fs.symlinkSync(script, path.join(root, "static/linked.js"));
    expect(nonTsExploreInputs(root, plan, "normal")).toBeUndefined();
  });

  it("parses quoted driver arguments, keeps shell operators as data and resolves binaries only when executable", () => {
    expect(parseCommandString('PROFILE=debug swift run Driver --port 0 "two words"')).toEqual({
      command: "swift", args: ["run", "Driver", "--port", "0", "two words"], env: { PROFILE: "debug" },
    });
    expect(parseCommandString("PROFILE=debug")).toBeUndefined();
    expect(parseCommandString("swift run Server && echo hi")?.args).toEqual(["run", "Server", "&&", "echo", "hi"]);
    const name = "vibestack-test-driver";
    const root = makeProject({});
    const binary = path.join(root, name);
    expect(findBinaryIn(name, [root])).toBeUndefined();
    fs.writeFileSync(binary, "", { mode: 0o755 });
    expect(findBinaryIn(name, [root])).toBe(binary);
  });

  it("keeps static analysis separate from tests with linked, changing or stable inputs", async () => {
    const root = makeProject({
      "package.json": JSON.stringify({
        dependencies: { local: "link:../external" },
        scripts: { test: "node -e \"process.exit(0)\"" },
      }),
      "src/value.ts": "export const value = 0;\n",
    });
    const config = loadConfig(root);
    const staticEntry = await entry(root, "tests", "", { inputs: "static-v4:fixture" });
    expect(staticEntry.why.subject).toBe("#static");
    expect(staticEntry.why.parts).not.toHaveProperty("evaluator");
    expect(staticEntry.why.parts["toolchain.verifier"]).toBeUndefined();
    const run = async () => {
      const results: string[] = [];
      const cacheable = await runOwnerTestsStages({
        root, config, dirs: [""], ownerConfigs: new Map([["", config.rootOwner]]), specs: [],
        memory: { root, fresh: false, used: new Set<string>() }, mode: "normal",
        manifestExtraFiles: new Set(), onCitations: () => {}, within: (_dir, r) => r,
        toResult: ([ok, stage, summary, detail = ""]) => ({ ok, stage, summary, detail }),
        report: (r) => results.push(r.ok ? r.summary : r.detail), skip: () => {},
      });
      expect(results).toContain("pass");
      return cacheable;
    };
    expect(await run()).toBe(false);
    fs.writeFileSync(path.join(root, "package.json"), JSON.stringify({
      scripts: { test: "node -e \"require('node:fs').writeFileSync('src/value.ts','export const value = 1;')\"" },
    }));
    expect(await run()).toBe(false);
    expect(await run()).toBe(true);
  }, 60_000);

  it("accepts forge and stages.format in config and executes testCommand, verifyCommand, and --nightly mode", async () => {
    const root = makeProject({
      "vibestack.json": JSON.stringify({
        defaults: { lang: "solidity" },
        stages: { types: "forge", format: "skip" },
        spec: {
          owners: {
            ios: {
              dir: "ios",
              lang: "swift",
              stages: { tests: "custom", verify: "custom" },
              testCommand: `${JSON.stringify(process.execPath)} -e "process.exit(0)"`,
              verifyCommand: `${JSON.stringify(process.execPath)} -e "if (process.env.VIBESTACK_NIGHTLY !== '1') process.exit(2)"`,
            },
          },
        },
      }),
      "foundry.toml": "",
      "ios/Package.swift": "// swift\n",
      "ios/Sources/App.swift": "let x = 1\n",
    });

    const cfg = loadConfig(root);
    expect(cfg.rootOwner.stages.types).toBe("forge");
    expect(cfg.rootOwner.stages.format).toBe("skip");
    const iosCfg = ownerConfigFor(root, "ios/");
    expect(iosCfg.stages.tests).toBe("custom");
    expect(iosCfg.stages.verify).toBe("custom");

    const ownerConfigs = new Map([["ios/", iosCfg]]);
    const memory = { root, fresh: true, used: new Set<string>() };
    const testResults: { ok: boolean; stage: string; summary: string }[] = [];
    await runOwnerTestsStages({
      root,
      config: cfg,
      dirs: ["ios/"],
      ownerConfigs,
      specs: [],
      memory,
      mode: "normal",
      manifestExtraFiles: new Set(),
      onCitations: () => {},
      within: (_d, r) => r,
      toResult: ([ok, stage, summary, detail = "", where]) => ({ ok, stage, summary, detail, ...(where ? { where } : {}) }),
      report: (r) => testResults.push(r),
      skip: () => {},
    });
    expect(testResults.some((r) => r.stage === "tests" && r.ok)).toBe(true);

    const prior = process.env.VIBESTACK_NIGHTLY;
    const collectVerify = async (mode: "normal" | "nightly") => {
      const results: { ok: boolean; stage: string; summary: string }[] = [];
      await runOwnerVerifyStages(root, ["ios/"], ownerConfigs, (_d, r) => r, (r) => results.push(r), mode);
      return results;
    };
    expect((await collectVerify("normal")).some((r) => r.stage === "proof" && !r.ok)).toBe(true);
    expect((await collectVerify("nightly")).some((r) => r.stage === "proof" && r.ok)).toBe(true);

    expect(process.env.VIBESTACK_NIGHTLY).toBe(prior);
    expect((await collectVerify("normal")).some((r) => r.stage === "proof" && !r.ok)).toBe(true);
  });

  it("supports independent Foundry, Swift and Kotlin defaults and gen-fast stamps", () => {
    useCliPath();
    const root = makeProject({
      "vibestack.json": JSON.stringify({
        spec: {
          owners: {
            ios: { dir: "ios", lang: "swift" },
            android: { dir: "android", lang: "kotlin" },
            vault: { dir: "contracts", lang: "solidity", stages: { verify: "custom" }, verifyCommand: "forge test" },
          },
        },
      }),
      "spec/index.md": "# Multi\n",
      "ios/Package.swift": "// swift\n",
      "ios/Sources/App.swift": "public let x = 1\n",
      "android/build.gradle.kts": "// gradle\n",
      "android/src/App.kt": "val x = 1\n",
      "contracts/foundry.toml": "[profile.default]\n",
      "contracts/src/Vault.sol": "contract Vault {}",
    });

    const cfg = loadConfig(root);
    expect(ownerConfigFor(root, "ios/").stages.types).toBe("swift");
    expect(ownerConfigFor(root, "ios/").stages.tests).toBe("swift");
    expect(ownerConfigFor(root, "android/").stages.types).toBe("gradle");
    expect(ownerConfigFor(root, "android/").stages.tests).toBe("gradle");
    expect(ownerConfigFor(root, "contracts/").stages).toMatchObject({ types: "forge", tests: "forge", verify: "custom" });
    expect(ownerConfigFor(root, "contracts/").verifyCommand).toBe("forge test");

    const pastMs = Date.now() + 60_000;
    expect(installedProgram(root, "quint")?.id).toBeTruthy();
    const inputs = genManifestInputs(root);
    expect(inputs).toBeDefined();
    writeCheckManifest(root, inputs!.dirs, cfg.spec, [], modelResult(), "all green", pastMs, [], false);
    const saved = JSON.parse(fs.readFileSync(path.join(root, ".spec-cache/check-manifest.json"), "utf8")) as {
      toolchainStamps: [string, string][];
    };
    expect(saved.toolchainStamps.some(([k]) => k.startsWith("target:swift:ios:"))).toBe(true);
    expect(saved.toolchainStamps.some(([k]) => k.startsWith("target:kotlin:android:"))).toBe(true);
    expect(saved.toolchainStamps.some(([k]) => k.startsWith("target:solidity:contracts:"))).toBe(true);
  });

  it("parses check --only, filters stages/owners without mutating spec/lock.json, and threads frozen into backends", async () => {
    expect(parseCheckArgs(["--only", "types,tests", "--json", "--frozen"])).toEqual({
      dir: undefined,
      json: true,
      nightly: false,
      frozen: true,
      timings: false,
      skipTests: false,
      only: ["types", "tests"],
    });
    expect(parseCheckArgs(["--only=types", "--only", "counter", "--skip-tests", "proj"])).toEqual({
      dir: "proj",
      json: false,
      nightly: false,
      frozen: false,
      timings: false,
      skipTests: true,
      only: ["types", "counter"],
    });
    expect(() => parseCheckArgs(["--only"])).toThrow(/requires a comma-separated list/);
    expect(() => parseCheckArgs(["--only", "types,"])).toThrow(/empty target/);

    const priorSwift = getTarget("swift");
    let seenTypeFrozen: boolean | undefined;
    let seenTestFrozen: boolean | undefined;
    let typeCalls = 0;
    let testCalls = 0;
    registerTarget({
      id: "swift",
      label: "Swift",
      mode: "native-core",
      extensions: [".swift"],
      manifestFiles: ["Package.swift"],
      lockFiles: [],
      ignoreDirs: [".build"],
      emitOwner: () => ({ files: [] }),
      typecheck: (req) => {
        typeCalls++;
        seenTypeFrozen = req.frozen;
        return Promise.resolve({ ok: true, summary: "swift types ok", cacheable: true });
      },
      runTests: (req) => {
        testCalls++;
        seenTestFrozen = req.frozen;
        return Promise.resolve({ ok: true, summary: "swift tests ok", cacheable: true });
      },
      fingerprint: () => Promise.resolve({ id: "swift", version: "6.0" }),
    });
    try {
      const root = makeProject({
        "vibestack.json": JSON.stringify({
          defaults: { lang: "swift" },
          spec: { owners: { app: { dir: ".", lang: "swift" } } },
        }),
        "Package.swift": "// swift\n",
        "spec/index.md": [
          "# Tally",
          "",
          "## Story: Count",
          "",
          "> As a user, I want to count.",
          "",
          "### Starts at zero",
          "",
          "```quint",
          "type S = { n: int }",
          "pure val initial: S = { n: 0 }",
          "pure def canInc(s: S): bool = s.n < 5",
          "pure def inc(s: S): S = { n: s.n + 1 }",
          "pure def alwaysNonNeg(s: S): bool = s.n >= 0",
          "```",
          "",
        ].join("\n"),
      });

      const unknownRes = await check(root, false, undefined, "normal", { only: ["notastage"] });
      expect(unknownRes.ok).toBe(false);
      expect(unknownRes.results[0]?.summary).toContain('unknown --only target "notastage"');
      expect(unknownRes.next).toContain("select a stage or owner");

      const typesOnly = await check(root, "frozen", undefined, "normal", { only: ["types"] });
      expect(typesOnly.ok).toBe(true);
      expect(typesOnly.next).toContain("check --frozen");
      expect(typesOnly.next).not.toContain("all green");
      expect(typeCalls).toBe(1);
      expect(testCalls).toBe(0);
      expect(seenTypeFrozen).toBe(true);
      expect(typesOnly.results.some((r) => r.stage === "types" && r.ok)).toBe(true);
      expect(typesOnly.results.some((r) => r.stage === "skipped" && r.summary.includes("filtered by --only"))).toBe(true);
      expect(fs.existsSync(path.join(root, "spec/lock.json"))).toBe(false);
      expect(fs.existsSync(path.join(root, ".spec-cache/check-manifest.json"))).toBe(false);

      const testsOnly = await check(root, "frozen", undefined, "normal", { only: ["tests"] });
      expect(testsOnly.ok).toBe(true);
      expect(typeCalls).toBe(1);
      expect(testCalls).toBe(1);
      expect(seenTestFrozen).toBe(true);
      for (const accept of ["reviews", "unproved"] as const) {
        await expect(check(root, accept, undefined, "normal", { skipTests: true })).rejects.toThrow("partial check");
        await expect(check(root, accept, undefined, "normal", { only: ["review"] })).rejects.toThrow("partial check");
      }
      expect(fs.existsSync(path.join(root, "spec/lock.json"))).toBe(false);
    } finally {
      if (priorSwift) registerTarget(priorSwift);
      else unregisterTarget("swift");
    }
  });

  it("handles nested local imports and index.md resolution in copyLocalImports and mutateSpec", async () => {
    const root = makeProject({
      "spec/shared/index.md": [
        "# Shared",
        "",
        "## Story: Limits",
        "",
        "> Shared limit.",
        "",
        "### Max is 3",
        "",
        "```quint",
        "pure val MAX = 3",
        "```",
        "",
      ].join("\n"),
      "spec/counter/index.md": [
        "# Counter",
        "",
        "## Story: Count",
        "",
        "> Keep count bounded.",
        "",
        "### Bounded increment",
        "",
        "```quint",
        'import shared as Shared from "../shared"',
        "type S = { n: int }",
        "pure val initial: S = { n: 0 }",
        "pure def canInc(s: S, delta: int): bool = delta > 0 and s.n + delta <= Shared::MAX",
        "pure def inc(s: S, delta: int): S = { n: s.n + delta }",
        "pure def alwaysBounded(s: S): bool = s.n >= 0 and s.n <= Shared::MAX",
        "```",
        "",
      ].join("\n"),
    });

    const scratch = temps.makeTempDir("vs-copy-imports-");
    const scratchSpec = path.join(scratch, "spec");
    const destCounterDir = path.join(scratchSpec, "counter");
    fs.mkdirSync(destCounterDir, { recursive: true });
    const counterText = fs.readFileSync(path.join(root, "spec/counter/index.md"), "utf8");
    copyLocalImports(counterText, path.join(root, "spec/counter"), destCounterDir, new Set(), scratchSpec);
    expect(fs.existsSync(path.join(scratchSpec, "shared/index.md"))).toBe(true);

    const mutated = await mutateSpec("spec/counter/index.md", { cwd: root, samples: 200, steps: 8, checkInvariants: false });
    expect(mutated.total).toBe(2);
    expect(mutated.killed).toBe(2);
    expect(mutated.survived).toBe(0);

    const english = makeProject({
      "spec/guide.md": "# Guide\n\n[Back](./counter/index.md)\n",
      "spec/limits.md": [
        "# Limits", "", "## Domain", "", "### Maximum", "", "```rules", "Value limit equals 3.", "```", "",
      ].join("\n"),
      "spec/shared/index.md": [
        "# Shared", "", "## Domain", "", "### Bound", "", "```rules",
        'Use all of limits from "../limits".',
        "Value maximum equals limit.",
        "```", "",
      ].join("\n"),
      "spec/counter/index.md": [
        "# Counter", "", "## Story: Count", "", "> Keep count bounded.", "", "### Bounded increment", "",
        'The [guide](../%67uide.md#bound) shows `import unused from "../unused"` only as an illustration.', "",
        "```rules",
        'Use shared as Shared from "../shared".',
        "Record S has n of integer.",
        "Value initial of S equals { n set to 0 }.",
        "Check canInc(s of S, delta of integer) when delta is greater than 0 and s.n plus delta is at most Shared's maximum.",
        "Compute inc(s of S, delta of integer) returning S using { n set to s.n plus delta }.",
        "Check alwaysBounded(s of S) when 0 is at most s.n and s.n is at most Shared's maximum.",
        "```", "",
      ].join("\n"),
      "spec/unused.md": "# Unused\n\n### Invalid\n\n```rules\nUnrecognized.\n```\n",
    });
    const target = temps.makeTempDir("vs-copy-rules-");
    const entry = path.join(english, "spec/counter/index.md");
    const stage = () => copyLocalImports(fs.readFileSync(entry, "utf8"), path.dirname(entry), path.join(target, "counter"), new Set([entry]), target);
    stage();
    expect(fs.readdirSync(target).sort()).toEqual(["guide.md", "limits.md", "shared"]);
    expect(fs.readFileSync(path.join(target, "shared/index.md"), "utf8")).toBe(fs.readFileSync(path.join(english, "spec/shared/index.md"), "utf8"));
    const controlled = await mutateSpec("spec/counter/index.md", { cwd: english, samples: 200, steps: 8, checkInvariants: false });
    expect(controlled).toMatchObject({ total: 2, killed: 2, survived: 0 });
    fs.writeFileSync(path.join(english, "spec/shared.md"), "# Another shared module\n");
    expect(stage).toThrow(/ambiguous/);
  });
});

describe("mutate conjunct extraction", () => {
  it("does not mistake a multiline val binding for the guard body", async () => {
    const root = makeProject({
      "spec/counter.md": [
        "# Counter",
        "",
        "## Story: Count",
        "",
        "> Keep count bounded.",
        "",
        "### Bounded increment",
        "",
        "```quint",
        "type S = { n: int }",
        "pure val initial: S = { n: 0 }",
        "pure def canInc(s: S): bool =",
        "  val ok = s.n >= 0",
        "    and s.n < 3",
        "  ok and s.n != 1",
        "pure def inc(s: S): S = { n: s.n + 1 }",
        "pure def alwaysBounded(s: S): bool = s.n <= 3",
        "```",
        "",
      ].join("\n"),
    });
    const mutated = await mutateSpec("spec/counter.md", { cwd: root, samples: 100, steps: 5, checkInvariants: false });
    expect(mutated.total).toBe(2);
    expect(mutated.invalid).toBe(0);
    expect(mutated.mutants.map((m) => m.expr)).toEqual(["ok", "s.n != 1"]);
  });
});

describe("runtime lazy-loading, manifest scoping, and zero-oracle TS debloat", () => {
  function traceLoadedModules(entryPath: string): string[] {
    const script = [
      'import module from "node:module";',
      "const urls = [];",
      "module.registerHooks({ resolve(specifier, ctx, next) { const r = next(specifier, ctx); urls.push(r.url); return r; } });",
      `await import(${JSON.stringify(pathToFileURL(entryPath).href)});`,
      "console.log(JSON.stringify(urls));",
    ].join(" ");
    const out = execFileSync(process.execPath, ["--input-type=module", "-e", script], {
      encoding: "utf8",
      env: { ...process.env, NODE_COMPILE_CACHE: "" },
    }).trim();
    return JSON.parse(out.split("\n").at(-1)!) as string[];
  }

  const pkgDir = path.resolve(import.meta.dirname, "../../..");
  const entryFor = (relBase: string) => {
    const distPath = path.join(pkgDir, "dist", `${relBase}.js`);
    return fs.existsSync(distPath) ? distPath : path.join(pkgDir, "src", `${relBase}.ts`);
  };

  it("imports gen-fast without loading polyglot target backends, emitters, or typescript", () => {
    const loaded = traceLoadedModules(entryFor("gen-fast"));
    for (const forbidden of [
      "/targets/rust.", "/targets/python.", "/targets/solidity.", "/targets/solana.",
      "/targets/swift.", "/targets/kotlin.", "/gen/rust.", "/gen/python.",
      "/gen/solidity.", "/gen/solana.", "/lint-polyglot.", "/typescript/",
    ]) {
      expect(loaded.some((u) => u.includes(forbidden)), `unexpectedly loaded ${forbidden}`).toBe(false);
    }
  });

  it("imports targets/index without loading any target backend or emitter", () => {
    const loaded = traceLoadedModules(entryFor("targets/index"));
    for (const forbidden of [
      "/targets/ts.", "/targets/rust.", "/targets/python.", "/targets/solidity.",
      "/targets/solana.", "/targets/swift.", "/targets/kotlin.", "/gen/",
      "/lint-polyglot.", "/typescript/",
    ]) {
      expect(loaded.some((u) => u.includes(forbidden)), `unexpectedly loaded ${forbidden}`).toBe(false);
    }
  });

  it("keeps package.json first in OWNER_MANIFEST_FILES and skips .spec-cache/oracle/ on pure TS projects", () => {
    expect(OWNER_MANIFEST_FILES[0]).toBe("package.json");

    const root = makeProject({
      "package.json": JSON.stringify({ name: "pure-ts-app", type: "module" }),
      "vibestack.json": JSON.stringify({ mode: "typescript" }),
    });
    const staleOracle = path.join(root, ".spec-cache", "oracle");
    fs.mkdirSync(staleOracle, { recursive: true });
    fs.writeFileSync(path.join(staleOracle, "stale.ts"), "export const old = 1;\n");

    const staged = stagedCounterGen(root);
    publishGen(root, staged, false);

    expect(fs.existsSync(path.join(root, "gen/counter.ts"))).toBe(true);
    expect(fs.existsSync(staleOracle)).toBe(false);
  });

  it("scopes pure-TS check manifests away from polyglot tools and Chromium/Bombadil on backend-only projects", () => {
    useCliPath();
    const root = makeProject({
      "package.json": JSON.stringify({ name: "backend-only-ts", type: "module" }),
      "vibestack.json": JSON.stringify({ mode: "typescript" }),
      "spec/index.md": "# Backend\n",
      "src/server.ts": "export const ok = true;\n",
    });
    const cfg = loadConfig(root);
    const pastMs = Date.now() + 60_000;
    expect(installedProgram(root, "quint")?.id).toBeTruthy();
    writeCheckManifest(root, [""], cfg.spec, [], modelResult(), "all green", pastMs, [], true);
    const saved = JSON.parse(fs.readFileSync(path.join(root, ".spec-cache/check-manifest.json"), "utf8")) as {
      extraFiles: [string, string][];
      toolStamps: [string, string][];
      toolchainStamps: [string, string][];
    };
    expect(saved.extraFiles.map(([file]) => file)).toEqual(expect.arrayContaining([
      path.resolve(fs.realpathSync(root), "test/__traces__/bombadil"),
      path.resolve(fs.realpathSync(root), "node_modules/.modules.yaml"),
    ]));
    expect(saved.toolStamps.some(([k]) => k.startsWith("targets/rust."))).toBe(false);
    expect(saved.toolStamps.some(([k]) => k.startsWith("targets/python."))).toBe(false);
    expect(saved.toolStamps.some(([k]) => k.startsWith("gen/rust."))).toBe(false);
    expect(saved.toolStamps.some(([k]) => k.startsWith("lint-polyglot."))).toBe(false);
    expect(saved.toolchainStamps.some(([k]) => k === "bin:bombadil" || k.startsWith("pw:"))).toBe(false);
  });

  it("fast-dispatches --help and doctor --json without loading pipeline.js", () => {
    const specEntry = entryFor("spec");
    const helpScript = [
      'import module from "node:module";',
      "const urls = [];",
      "module.registerHooks({ resolve(specifier, ctx, next) { const r = next(specifier, ctx); urls.push(r.url); return r; } });",
      'process.argv = [process.execPath, "spec", "--help"];',
      `await import(${JSON.stringify(pathToFileURL(specEntry).href)});`,
      'process.stderr.write(JSON.stringify(urls) + "\\n");',
    ].join(" ");
    const helpRes = spawnSync(process.execPath, ["--input-type=module", "-e", helpScript], {
      encoding: "utf8",
      env: { ...process.env, NODE_COMPILE_CACHE: "" },
    });
    expect(helpRes.status).toBe(0);
    expect(helpRes.stdout).toContain("usage: spec <command>");
    const helpUrls = JSON.parse(helpRes.stderr.trim().split("\n").at(-1)!) as string[];
    expect(helpUrls.some((u) => u.includes("/pipeline."))).toBe(false);
    expect(helpUrls.some((u) => u.includes("/typescript/"))).toBe(false);

    const root = makeProject({
      "package.json": JSON.stringify({ name: "doc-json-test", type: "module" }),
      "vibestack.json": JSON.stringify({ mode: "specs-only" }),
    });
    const doctorRes = spawnSync(process.execPath, [specEntry, "doctor", root, "--json"], {
      encoding: "utf8",
      env: { ...process.env, NODE_COMPILE_CACHE: "" },
    });
    const parsed = JSON.parse(doctorRes.stdout) as { ok: boolean; checks: unknown[] };
    expect(typeof parsed.ok).toBe("boolean");
    expect(Array.isArray(parsed.checks)).toBe(true);
  });
});

describe("native cache boundaries", () => {
  it("coalesces concurrent probes, persists them by invocation and separates test profiles from build inputs", async () => {
    const root = makeProject({
      "Package.swift": "",
      "Sources/App.swift": "let value = 1",
      "probe.mjs": [
        'import fs from "node:fs";',
        'fs.appendFileSync(new URL("calls", import.meta.url), "x");',
        'process.stdout.write(process.argv[2]);',
      ].join("\n"),
    });
    const probe = (name = "toolA") => probeToolVersion(process.execPath, [path.join(root, "probe.mjs"), name], root);
    expect(await Promise.all([probe(), probe()])).toEqual(["toolA", "toolA"]);
    expect(await probe()).toBe("toolA");
    clearToolVersionCache();
    expect(await probe()).toBe("toolA");
    expect(fs.existsSync(path.join(root, ".spec-cache/tool-versions.json"))).toBe(true);
    expect(fs.readFileSync(path.join(root, "calls"), "utf8")).toBe("x");
    expect(await probe("toolB")).toBe("toolB");
    expect(fs.readFileSync(path.join(root, "calls"), "utf8")).toBe("xx");

    const file = path.join(root, "Sources/App.swift");
    const fp = (tool = "v1", mode: "normal" | "nightly" = "normal") => computeOwnerFingerprint(root, [file], tool, "tests", mode);
    const initial = fp();
    expect(initial).toBeDefined();
    expect(fp()).toBe(initial);
    expect(fp("v2")).not.toBe(initial);
    expect(fp("v1", "nightly")).not.toBe(initial);
    fs.writeFileSync(file, "let value = 2");
    expect(fp()).not.toBe(initial);
    const prior = process.env.VIBESTACK_NIGHTLY;
    try {
      const tests = targetEnvironment("swift");
      const build = targetEnvironment("swift", false);
      process.env.VIBESTACK_NIGHTLY = prior === "1" ? "0" : "1";
      expect(targetEnvironment("swift")).not.toBe(tests);
      expect(targetEnvironment("swift", false)).toBe(build);
    } finally {
      if (prior === undefined) delete process.env.VIBESTACK_NIGHTLY;
      else process.env.VIBESTACK_NIGHTLY = prior;
    }
  });

  it("tracks every declared native owner, changing manifests and a replacement compiler", async () => {
    useCliPath();
    const root = makeProject({
      "vibestack.json": JSON.stringify({ spec: { owners: { ios: "ios", watch: "watch", android: "android", missing: "missing" } } }),
      "spec/index.md": "# App\n",
      "ios/Package.swift": "",
      "watch/Package.swift": "",
      "android/build.gradle.kts": "",
    });
    const dirs = codeDirs(root);
    expect(dirs).toEqual(["", "android/", "ios/", "watch/"]);
    const owners = ownerConfigsFor(root, dirs);
    expect(owners.get("ios/")?.stages).toMatchObject({ types: "swift", tests: "swift" });
    expect(owners.get("android/")?.stages).toMatchObject({ types: "gradle", tests: "gradle" });
    const fp = await toolchainFingerprint({ root, formal: false, resolveTarget: loadTarget });
    expect(Object.keys(fp.targetToolchains ?? {}).sort()).toEqual(["kotlin", "swift", "swift:watch"]);
    expect(installedProgram(root, "quint")?.id).toBeTruthy();
    const inputs = genManifestInputs(root)!;
    writeCheckManifest(root, inputs.dirs, loadConfig(root).spec, [], modelResult(),
      "all green", Date.now() + 60_000, [], false);
    const saved = JSON.parse(fs.readFileSync(path.join(root, ".spec-cache/check-manifest.json"), "utf8")) as {
      toolchainStamps: [string, string][]; toolStamps: [string, string][];
    };
    const tools = saved.toolStamps.map(([key]) => key);
    expect(tools).toEqual(expect.arrayContaining(["dir:targets", "dir:qa", "dir:emulate", "dir:proof"]));
    expect(tools.some((key) => key.startsWith("targets/swift."))).toBe(true);
    expect(tools.some((key) => key.startsWith("targets/solidity."))).toBe(false);
    for (const prefix of ["target:swift:ios:", "target:swift:watch:", "target:kotlin:android:"]) {
      expect(saved.toolchainStamps.some(([key]) => key.startsWith(prefix))).toBe(true);
    }
    const stamps = () => collectTargetFastStamps("swift", path.join(root, "watch"), root);
    const before = stamps();
    fs.writeFileSync(path.join(root, "watch/Package.swift"), "import PackageDescription\n");
    expect(stamps()).not.toEqual(before);
    expect(genManifestInputs(root)!.key).not.toBe(inputs.key);
    fs.writeFileSync(path.join(root, "ios/foundry.toml"), "[profile.default]\n");
    expect(cacheDirectory(root)).toBe(path.join(root, ".spec-cache"));
    expect(ownerConfigsFor(root, dirs).get("ios/")?.lang).toBe("solidity");
    fs.writeFileSync(path.join(root, "vibestack.json"), JSON.stringify({ cacheDir: ".local-checks" }));
    expect(cacheDirectory(root)).toBe(path.join(root, ".local-checks"));
  }, 90_000);

  it("tracks native launch inputs and linked sources independently of test and driver edits", async () => {
    await loadTarget("swift");
    const explore = { command: "swift run Server", page: "static/index.html", spec: "tests/bombadil.ts", url: "http://127.0.0.1:8000", readyPath: "/health" };
    const root = makeProject({
      "vibestack.json": JSON.stringify({ defaults: { lang: "swift" }, explore }),
      "Package.swift": "", "Sources/App.swift": "let x = 1", "tests/drivers/run.ts": "", "tests/app.test.ts": "",
      "static/index.html": "<title>App</title>", "tests/bombadil.ts": "export const ok = true;",
    });
    const plan = resolveExplorePlan(root, root)!;
    expect(plan.owner.stages.explore).toBe("auto");
    expect(plan).toMatchObject({ command: explore.command, page: explore.page, specFile: explore.spec, url: explore.url, readyPath: explore.readyPath, isTsLike: false });
    const fingerprint = () => nonTsExploreInputs(root, plan, "normal");
    const initial = fingerprint();
    expect(initial).toBeDefined();
    for (const file of ["tests/drivers/run.ts", "tests/app.test.ts"]) fs.writeFileSync(path.join(root, file), "export {};");
    expect(fingerprint()).toBe(initial);
    let prior = initial;
    for (const file of ["Sources/App.swift", explore.spec, explore.page]) {
      fs.appendFileSync(path.join(root, file), "\n");
      const current = fingerprint();
      expect(current).toBeDefined();
      expect(current).not.toBe(prior);
      prior = current;
    }
    fs.symlinkSync(path.join(root, "Sources/App.swift"), path.join(root, "Sources/Linked.swift"));
    expect(fingerprint()).toBeUndefined();
    const msg = nextStep([{ ok: false, stage: "replay", summary: "mismatch", detail: "", where: "spec/index.md" }],
      { signOff: false, checkCmd: "vibestack check", acceptCmd: "vibestack accept", targetLabel: "generated Swift code" });
    expect(msg).toContain("generated Swift code");
    expect(msg).toContain("`vibestack check`");
    expect(msg).toContain("Leave gen/ untouched");
    expect(msg).not.toContain("pnpm check");
  });
});

describe("retained replay and generation", () => {
  const counter = [
    "# App", "", "## Count", "", "### Bounded", "", "```quint",
    "type State = { n: int }", "pure val initial: State = { n: 0 }",
    "pure def canInc(s: State): bool = s.n < 2",
    "pure def inc(s: State): State = { n: s.n + 1 }",
    "pure def alwaysBounded(s: State): bool = s.n <= 2", "```", "",
  ].join("\n");

  it("preserves unchanged Swift outputs and sweeps stale files on a Kotlin switch", async () => {
    const config = (lang: string, targets?: string[]) => JSON.stringify({ spec: { owners: { counter: { dir: ".", lang, targets } } } });
    const root = makeProject({ "vibestack.json": config("swift"), "spec/counter.md": counter });
    const { specs, models } = await compileSpecMarkdown(temps.makeTempDir, "counter", counter, "vs-native-gen");
    const staged = stagedCounterGen(root, [["gen/counter.qnt", specs[0]!.qnt]]);
    const emit = () => {
      publishGen(root, staged, false);
      mirrorGen(root, specs, undefined, staged, models);
      return emitTargetOwners(root, specs, models);
    };
    const swift = await emit();
    expect(swift.map((f) => path.relative(root, f))).toEqual(["gen/CounterBridge.swift", "gen/Tests/CounterTests.swift"]);
    const stats = () => swift.map((file) => {
      const { ino, mtimeNs } = fs.statSync(file, { bigint: true });
      return [ino, mtimeNs];
    });
    const before = stats();
    expect(await emit()).toEqual([]);
    expect(stats()).toEqual(before);
    expect(fs.readdirSync(path.join(root, "gen")).filter((f) => f.endsWith(".ts") || f === "package.json")).toEqual([]);
    fs.writeFileSync(path.join(root, "vibestack.json"), config("swift", ["kotlin"]));
    expect((await emit()).map((f) => path.relative(root, f))).toEqual(["gen/CounterBridge.kt", "gen/test/CounterTest.kt"]);
    expect(stats()).toEqual(before);
    fs.writeFileSync(path.join(root, "vibestack.json"), config("kotlin"));
    await emit();
    expect(fs.existsSync(path.join(root, "gen/CounterBridge.kt"))).toBe(true);
    expect(swift.some((file) => fs.existsSync(file))).toBe(false);
    expect(await emit()).toEqual([]);
  }, 60_000);

  it("replays both an imported stateless law and a TypeScript owner on cold and cached checks", async () => {
    useCliPath();
    const root = makeProject({
      "vibestack.json": JSON.stringify({ spec: { owners: { app: { dir: "apps/app", lang: "ts" } } } }),
      "apps/app/package.json": '{"name":"app","type":"module"}',
      "spec/limits.md": [
        "# Limits", "", "## Bounds", "", "### Increase", "", "```quint",
        "pure def plusOne(n: int): int = n + 1",
        "pure def lawPlus(n: int): bool = plusOne(n) > n", "```", "",
      ].join("\n"),
      "spec/app/index.md": counter.replace("type State", 'import limits.* from "../limits"\ntype State').replace("s.n + 1", "plusOne(s.n)"),
    });
    const { zstdDecompressSync } = await import("node:zlib");
    const receipts = () => fs.readdirSync(cacheDirectory(root)).filter((file) => file.startsWith("simulate-")).sort().flatMap((file) => {
      const data = fs.readFileSync(path.join(cacheDirectory(root), file));
      const header = JSON.parse(zstdDecompressSync(data).toString("utf8").split("\n", 1)[0]!) as { subject: string; at: string };
      return header.subject.startsWith("load ") ? [] : [{ file, subject: header.subject, at: header.at }];
    });
    let initial: ReturnType<typeof receipts> = [];
    const counts = new Map<string, number>();
    for (const cached of [false, true]) {
      const result = await check(root, "frozen", undefined, "normal", { only: ["replay"] });
      expect(result.ok, JSON.stringify(result.results)).toBe(true);
      for (const file of ["spec/limits.md", "spec/app/index.md"]) {
        const rows = result.results.filter((r) => r.stage === "replay" && r.where === file && r.summary.includes("generated TypeScript"));
        expect(rows, JSON.stringify(result.results)).toHaveLength(1);
        const summary = rows[0]!.summary;
        const count = Number(summary.match(/on (\d+) traces/)?.[1]);
        expect(count, summary).toBeGreaterThan(100);
        if (cached) expect(count).toBe(counts.get(file));
        else counts.set(file, count);
      }
      if (cached) expect(receipts()).toEqual(initial);
      else {
        initial = receipts();
        expect(initial.map((r) => r.subject).sort()).toEqual(["app", "limits"]);
      }
    }
    const rows = JSON.parse('{"__proto__":{"n":42},"$vsMap":5}');
    expect(decodeCachedValue(JSON.parse(JSON.stringify(encodeCachedValue(rows))))).toEqual(rows);
  }, 120_000);

  it("requires a verifier and runs custom native tests and proofs again after external changes", async () => {
    const empty = await check(makeProject({ "spec/index.md": "# App\n" }), "frozen", undefined, "normal", { only: ["verify"] });
    expect(empty.ok).toBe(false);
    expect(empty.results.some((r) => r.summary.includes("no verifier selected"))).toBe(true);
    const root = makeProject({
      "vibestack.json": JSON.stringify({ spec: { owners: { ios: {
        dir: "ios", lang: "swift", stages: { tests: "custom", verify: "custom", format: "skip" },
        testCommand: `${JSON.stringify(process.execPath)} gate.cjs test`, verifyCommand: `${JSON.stringify(process.execPath)} gate.cjs verify`,
      } } } }),
      "ios/Package.swift": "",
      "ios/gate.cjs": [
        'if (require("./helper.cjs").blocked) process.exit(1);',
        'if (process.argv[2] === "verify" && process.env.VIBESTACK_NIGHTLY !== "1") process.exit(2);',
      ].join("\n"),
    });
    const external = makeProject({ "helper.cjs": "exports.blocked = false;" });
    const helper = path.join(external, "helper.cjs");
    fs.symlinkSync(helper, path.join(root, "ios/helper.cjs"));
    const config = loadConfig(root);
    const owner = ownerConfigFor(root, "ios/");
    expect(owner.stages).toMatchObject({ tests: "custom", verify: "custom", format: "skip" });
    const memory = { root, fresh: false, used: new Set<string>() };
    const tests = async () => {
      const results: boolean[] = [];
      const safe = await runOwnerTestsStages({
        root, config, dirs: ["ios/"], ownerConfigs: new Map([["ios/", owner]]), specs: [], memory, mode: "normal",
        manifestExtraFiles: new Set(), onCitations: () => {}, within: (_dir, r) => r,
        toResult: ([ok, stage, summary, detail = ""]) => ({ ok, stage, summary, detail }),
        report: (r) => { if (r.stage === "tests") results.push(r.ok); }, skip: () => {},
      });
      return { safe, results };
    };
    const verify = async (mode: "normal" | "nightly", cfg = owner) => {
      const results: boolean[] = [];
      const safe = await runOwnerVerifyStages(root, ["ios/"], new Map([["ios/", cfg]]),
        (_dir, row) => row, (row) => results.push(row.ok), mode);
      return { safe, results };
    };
    const failed = { safe: false, results: [false] };
    const passed = { safe: false, results: [true] };
    expect(await verify("nightly", { ...owner, verifyCommand: undefined })).toEqual(failed);
    expect(await verify("normal")).toEqual(failed);
    expect(await verify("nightly")).toEqual(passed);
    expect(await tests()).toEqual(passed);
    fs.writeFileSync(helper, "exports.blocked = true;");
    expect(await verify("nightly")).toEqual(failed);
    expect(await tests()).toEqual(failed);
  }, 60_000);
});

it("uses the Studio fallback for a nested native page and rejects retired analyzers without disabling Foundry", () => {
  const settings = (verify: string, audit = "skip") => JSON.stringify({
    studio: { dev: "swift run Server" },
    spec: { owners: {
      ios: { dir: "ios", lang: "swift", stages: { explore: "auto" } },
      vault: { dir: "contracts", lang: "solidity", stages: { verify, audit }, verifyCommand: "forge test" },
    } },
  });
  const root = makeProject({
    "vibestack.json": settings("custom"), "ios/Package.swift": "", "contracts/foundry.toml": "",
    "ios/static/index.html": "<title>App</title>", "ios/test/bombadil.ts": "export {};",
  });
  expect(resolveExplorePlan(path.join(root, "ios"), root)).toMatchObject({
    isTsLike: false, command: "swift run Server", page: "static/index.html", specFile: "test/bombadil.ts",
  });
  expect(ownerConfigFor(root, "contracts/").stages).toMatchObject({ verify: "custom", tests: "forge" });
  for (const analyzer of ["slither", "aderyn", "halmos", "kontrol", "audit"]) {
    fs.writeFileSync(path.join(root, "vibestack.json"), settings(analyzer));
    expect(() => ownerConfigFor(root, "contracts/")).toThrow(/stages.verify/);
  }
  fs.writeFileSync(path.join(root, "vibestack.json"), settings("none", "auto"));
  expect(() => ownerConfigFor(root, "contracts/")).toThrow(/stages.audit/);
});
