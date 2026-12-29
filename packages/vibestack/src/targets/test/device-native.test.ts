import fs from "node:fs";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import * as quintCli from "@informalsystems/quint/dist/src/cliCommands.js";
import * as quintReporting from "@informalsystems/quint/dist/src/cliReporting.js";
import {
  EXPOSURE,
  NativeDeviceError,
  capacitorDepsHash,
  detectNativeMode,
  isLoopbackHost,
  planCapacitorDev,
  planCapacitorRelease,
  runNativeDevice,
  type NativeCommandStep,
} from "../../device.ts";
import { runWebDevice } from "../../device-web.ts";
import { planPackage } from "../../package.ts";
import { kindOf } from "../../gen/kinds.ts";
import { parseIrJson } from "../../gen/types.ts";
import { readSpecs } from "../../parse.ts";
import { createTempTracker } from "./_helpers.ts";

const temps = createTempTracker();
const makeTempDir = temps.makeTempDir;

afterAll(() => temps.cleanup());

describe("std/kinds/nativeBridge.md", () => {
  it("parses via readSpecs, typechecks, registers all wf rules, and catches violations in Quint", async () => {
    const projectDir = makeTempDir("vs-native-bridge-proj-");
    const specDir = path.join(projectDir, "spec");
    fs.mkdirSync(specDir, { recursive: true });
    fs.writeFileSync(
      path.join(specDir, "index.md"),
      [
        "# App",
        "",
        "## Camera",
        "",
        "### Capture photo",
        "",
        "```quint",
        'import nativeBridge.* from "./kinds/nativeBridge"',
        "type Role = User | Admin",
        "var shots: int",
        "action init = { shots' = 0 }",
        "action capture(by: Role) = all { by == User, shots' = shots + 1 }",
        'pure val takePhoto: NativeCall = { plugin: "Camera", method: "takePhoto", does: "capture", as: "User", platforms: Set(Ios, Android), permissions: Set(Camera), machine: reflected }',
        "```",
        "",
      ].join("\n"),
      "utf8",
    );

    const specs = readSpecs(projectDir);
    const machineSpec = specs.find((spec) => spec.name === "machine");
    const bridgeSpec = specs.find((spec) => spec.name === "kinds__nativeBridge");
    expect(machineSpec).toBeDefined();
    expect(bridgeSpec).toBeDefined();

    const workDir = makeTempDir("vs-native-bridge-qnt-");
    fs.writeFileSync(path.join(workDir, `${machineSpec!.name}.qnt`), machineSpec!.qnt, "utf8");
    fs.writeFileSync(path.join(workDir, `${bridgeSpec!.name}.qnt`), bridgeSpec!.qnt, "utf8");

    const bridgeInput = path.join(workDir, `${bridgeSpec!.name}.qnt`);
    const loaded = await quintCli.load({ input: bridgeInput, verbosity: 0 });
    const parsed = await loaded.asyncChain(quintCli.parse);
    const typed = await parsed.asyncChain(quintCli.typecheck);
    expect(typed.isRight()).toBe(true);

    const ir = parseIrJson(quintReporting.outputJson(typed.unwrap()));
    const kind = kindOf(bridgeSpec!, ir);
    expect(kind.types).toEqual(["NativeCall"]);
    expect(kind.rules.map((rule) => rule.name)).toEqual([
      "wfDrives",
      "wfSenderAdmitted",
      "wfPlatformsNonEmpty",
      "wfAllDistinct",
    ]);

    const harness = [
      "module native_bridge_check {",
      '  import machine.* from "./machine"',
      '  import kinds__nativeBridge.* from "./kinds__nativeBridge"',
      '  pure val ref: MachineRef = { spec: "app", steps: Set("capture", "unlock"), senders: Set("User", "Admin"), admits: Set(("capture", "User"), ("unlock", "Admin")) }',
      '  pure val validMut: NativeCall = { plugin: "Camera", method: "takePhoto", does: "capture", as: "User", platforms: Set(Ios, Android), permissions: Set(Camera), machine: ref }',
      '  pure val validRead: NativeCall = { plugin: "Device", method: "getInfo", does: "", as: "", platforms: Set(Ios, Android, Web), permissions: Set(None), machine: ref }',
      '  pure val badDoes: NativeCall = { plugin: "Camera", method: "bogus", does: "missingStep", as: "User", platforms: Set(Ios), permissions: Set(Camera), machine: ref }',
      '  pure val badSender: NativeCall = { plugin: "Biometrics", method: "auth", does: "unlock", as: "User", platforms: Set(Ios), permissions: Set(Biometrics), machine: ref }',
      '  pure val badReadSender: NativeCall = { plugin: "Device", method: "battery", does: "", as: "User", platforms: Set(Ios), permissions: Set(None), machine: ref }',
      '  pure val badPlatforms: NativeCall = { plugin: "Keychain", method: "read", does: "unlock", as: "Admin", platforms: Set(), permissions: Set(Keychain), machine: ref }',
      '  pure val dupCall: NativeCall = { plugin: "Camera", method: "takePhoto", does: "unlock", as: "Admin", platforms: Set(Desktop), permissions: Set(Filesystem), machine: ref }',
      "  run validRulesTest = all {",
      "    assert(wfDrives(validMut) == Set()),",
      "    assert(wfSenderAdmitted(validMut) == Set()),",
      "    assert(wfPlatformsNonEmpty(validMut) == Set()),",
      "    assert(wfDrives(validRead) == Set()),",
      "    assert(wfSenderAdmitted(validRead) == Set()),",
      "    assert(wfPlatformsNonEmpty(validRead) == Set()),",
      "    assert(wfAllDistinct([validMut, validRead]) == Set()),",
      "  }",
      "  run invalidRulesTest = all {",
      '    assert(wfDrives(badDoes) == Set("missingStep")),',
      '    assert(wfSenderAdmitted(badSender) == Set(("unlock", "User"))),',
      '    assert(wfSenderAdmitted(badReadSender) == Set(("", "User"))),',
      '    assert(wfPlatformsNonEmpty(badPlatforms) == Set(("Keychain", "read"))),',
      '    assert(wfAllDistinct([validMut, dupCall]) == Set(("Camera", "takePhoto"))),',
      "  }",
      "}",
      "",
    ].join("\n");
    const harnessFile = path.join(workDir, "native_bridge_check.qnt");
    fs.writeFileSync(harnessFile, harness, "utf8");

    const harnessLoaded = await quintCli.load({
      input: harnessFile,
      main: "native_bridge_check",
      maxSamples: 1,
      verbosity: 0,
    });
    const harnessParsed = await harnessLoaded.asyncChain(quintCli.parse);
    const harnessTyped = await harnessParsed.asyncChain(quintCli.typecheck);
    expect(harnessTyped.isRight()).toBe(true);
    const tested = await harnessTyped.asyncChain(quintCli.runTests);
    expect(tested.isRight()).toBe(true);
    if (tested.isRight()) {
      expect(tested.value.failed).toEqual([]);
      expect(tested.value.passed.sort()).toEqual(["invalidRulesTest", "validRulesTest"]);
    }
  });
});

describe("detectNativeMode", () => {
  it("keeps web fallback, production Capacitor sync and native packages scoped to each owner", () => {
    const root = makeTempDir("vs-release-");
    expect(detectNativeMode(root)).toBe("web");
    expect(() => planCapacitorRelease({ appDir: root })).toThrow(/No Capacitor config/);
    for (const ext of ["ts", "js", "json"]) {
      const config = path.join(root, `capacitor.config.${ext}`);
      fs.writeFileSync(config, "{}");
      expect(detectNativeMode(root)).toBe("capacitor");
      for (const platform of ["ios", "android"] as const) {
        const plan = planCapacitorRelease({ appDir: root, platform, runtimePlatform: "darwin" });
        expect(plan.steps).toEqual([expect.objectContaining({
          cwd: root, command: "cap", args: ["sync", platform], env: { NODE_ENV: "production" }, shell: false,
        })]);
      }
      expect(planCapacitorRelease({ appDir: root, platform: "android", runtimePlatform: "linux" }).steps).toEqual([
        expect.objectContaining({ args: ["sync", "android"], env: { NODE_ENV: "production" }, shell: false }),
      ]);
      expect(() => planCapacitorRelease({ appDir: root, platform: "ios", runtimePlatform: "linux" })).toThrow(/macOS/);
      expect(planPackage(root)).toMatchObject([{
        target: "capacitor", cwd: root, command: "pnpm", args: ["exec", "cap", "sync"], env: { NODE_ENV: "production" },
      }]);
      expect(fs.readFileSync(config, "utf8")).toBe("{}");
      fs.unlinkSync(config);
      expect(detectNativeMode(root)).toBe("web");
    }
    fs.writeFileSync(path.join(root, "package.json"), '{ "name": "web" }');
    expect(detectNativeMode(root)).toBe("web");
    const ios = path.join(root, "ios"), android = path.join(root, "android");
    fs.mkdirSync(ios);
    fs.mkdirSync(android);
    fs.writeFileSync(path.join(ios, "Package.swift"), "// swift-tools-version: 6.0\n");
    fs.writeFileSync(path.join(android, "build.gradle.kts"), "plugins {}\n");
    fs.writeFileSync(path.join(root, "vibestack.json"), JSON.stringify({
      spec: { owners: { ios: { dir: "ios", lang: "swift" }, android: { dir: "android", lang: "kotlin" } } },
    }));
    const plans = planPackage(root);
    expect(plans).toHaveLength(2);
    expect(plans.find((p) => p.target === "swift")).toMatchObject({ cwd: ios, command: "swift", args: ["build", "-c", "release"], expectedArtifacts: [".build/release"] });
    expect(plans.find((p) => p.target === "kotlin")).toMatchObject({ cwd: android, command: "gradle", args: ["assemble"] });
    const wrapper = process.platform === "win32" ? "gradlew.bat" : "gradlew";
    fs.writeFileSync(path.join(android, wrapper), "#!/bin/sh\n", { mode: 0o755 });
    expect(planPackage(root).find((p) => p.target === "kotlin")?.command).toBe(`./${wrapper}`);
  });

  it("refuses retired native projects before web probing or Capacitor writes", async () => {
    for (const file of ["src-tauri/tauri.conf.json", "uniffi.toml", "crates/core/src/core.udl"]) {
      const dir = makeTempDir("vs-device-retired-");
      fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
      fs.writeFileSync(path.join(dir, file), "{}");
      expect(detectNativeMode(dir)).toBe("web");
      await expect(runWebDevice({ appDir: dir, probeAppDir: () => { throw new Error("unexpected probe"); } })).rejects.toThrow(/Migration required/);
      fs.writeFileSync(path.join(dir, "capacitor.config.json"), "{}");
      const before = fs.readdirSync(dir, { recursive: true }).sort();
      await expect(runNativeDevice({
        appDir: dir, platform: "android", serverUrl: "http://localhost:5173",
        executor: () => { throw new Error("unexpected command"); },
      })).rejects.toThrow(/Migration required/);
      expect(fs.readdirSync(dir, { recursive: true }).sort()).toEqual(before);
    }
  });
});

describe("planCapacitorDev and runNativeDevice (Capacitor)", () => {
  function setupCapApp(deps: Record<string, string> = { "@capacitor/core": "7.0.0" }) {
    const dir = makeTempDir("vs-cap-app-");
    const trackedJson = JSON.stringify({ appId: "dev.vibestack.demo", appName: "Demo", webDir: "dist" }, null, 2);
    const configPath = path.join(dir, "capacitor.config.json");
    fs.writeFileSync(configPath, `${trackedJson}\n`, "utf8");
    fs.writeFileSync(
      path.join(dir, "package.json"),
      `${JSON.stringify({ name: "demo", dependencies: deps }, null, 2)}\n`,
      "utf8",
    );
    return { dir, configPath, trackedJson: `${trackedJson}\n` };
  }

  it("identifies loopback hosts accurately", () => {
    expect(isLoopbackHost("127.0.0.1")).toBe(true);
    expect(isLoopbackHost("localhost")).toBe(true);
    expect(isLoopbackHost("::1")).toBe(true);
    expect(isLoopbackHost("[::1]")).toBe(true);
    expect(isLoopbackHost("localhost.")).toBe(true);
    expect(isLoopbackHost("127.1")).toBe(true);
    expect(isLoopbackHost("0:0:0:0:0:0:0:1")).toBe(true);
    expect(isLoopbackHost("::ffff:127.0.0.1")).toBe(true);
    expect(isLoopbackHost("127.999.0.1")).toBe(false);
    expect(isLoopbackHost("0.0.0.0")).toBe(false);
    expect(isLoopbackHost("192.168.1.42")).toBe(false);
  });

  it("refuses non-loopback host or serverUrl without allowExposure, and warns when acknowledged", () => {
    const { dir } = setupCapApp();

    expect(() =>
      planCapacitorDev({
        appDir: dir,
        platform: "android",
        serverUrl: "http://192.168.1.10:5173",
      }),
    ).toThrowError(NativeDeviceError);

    try {
      planCapacitorDev({
        appDir: dir,
        platform: "android",
        serverUrl: "http://127.0.0.1:5173",
        host: "0.0.0.0",
      });
      expect.unreachable("should refuse 0.0.0.0 without allowExposure");
    } catch (error) {
      expect(error).toBeInstanceOf(NativeDeviceError);
      expect((error as NativeDeviceError).code).toBe("EXPOSURE_REFUSED");
    }

    const allowed = planCapacitorDev({
      appDir: dir,
      platform: "android",
      serverUrl: "http://192.168.1.10:5173",
      allowExposure: true,
    });
    expect(allowed.warning).toBe(EXPOSURE);
    expect(allowed.steps.every((step) => step.shell === false)).toBe(true);
  });

  it("uses cap sync on first run or plugin dep change, cap copy when unchanged, never mutates capacitor.config.json, and cleans ephemeral config", async () => {
    const { dir, configPath, trackedJson } = setupCapApp({
      "@capacitor/core": "7.0.0",
      "@capacitor/camera": "7.0.0",
    });

    const firstSteps: NativeCommandStep[] = [];
    let ephemeralSeenDuringRun = false;
    let ephemeralParsed: Record<string, unknown> | undefined;

    const firstRun = await runNativeDevice({
      appDir: dir,
      mode: "capacitor",
      platform: "android",
      serverUrl: "http://127.0.0.1:5173",
      target: "emulator-5554",
      executor: (step) => {
        firstSteps.push(step);
        const cfgPath = step.env?.VIBESTACK_CAP_DEV_CONFIG;
        if (cfgPath && fs.existsSync(cfgPath)) {
          ephemeralSeenDuringRun = true;
          ephemeralParsed = JSON.parse(fs.readFileSync(cfgPath, "utf8")) as Record<string, unknown>;
        }
        return Promise.resolve({ ok: true, exitCode: 0, stdout: "", stderr: "" });
      },
    });

    expect(ephemeralSeenDuringRun).toBe(true);
    expect(ephemeralParsed?.server).toEqual({ url: "http://127.0.0.1:5173", cleartext: true });
    expect(firstRun.cleanedEphemeralConfig).toBe(true);
    expect(fs.existsSync(firstRun.plan.ephemeralConfigPath!)).toBe(false);
    expect(fs.readFileSync(configPath, "utf8")).toBe(trackedJson);
    expect(firstSteps.map((s) => [s.command, ...s.args])).toEqual([
      ["cap", "sync", "android"],
      ["cap", "run", "android", "--no-sync", "--target", "emulator-5554"],
    ]);
    expect(firstSteps[0]?.env?.VIBESTACK_CAP_DEV_URL).toBe("http://127.0.0.1:5173");
    expect(firstSteps.every((s) => s.shell === false)).toBe(true);

    const secondPlan = planCapacitorDev({
      appDir: dir,
      platform: "android",
      serverUrl: "http://127.0.0.1:5173",
    });
    expect(secondPlan.steps[0]?.args).toEqual(["copy", "android"]);

    const hashBefore = capacitorDepsHash(dir);
    fs.writeFileSync(
      path.join(dir, "package.json"),
      `${JSON.stringify({ name: "demo", dependencies: { "@capacitor/core": "7.0.0", "@capacitor/camera": "7.0.0", "@capacitor/haptics": "7.0.0" } }, null, 2)}\n`,
      "utf8",
    );
    expect(capacitorDepsHash(dir)).not.toBe(hashBefore);

    const thirdPlan = planCapacitorDev({
      appDir: dir,
      platform: "android",
      serverUrl: "http://127.0.0.1:5173",
    });
    expect(thirdPlan.steps[0]?.args).toEqual(["sync", "android"]);
  });

  it("cleans up ephemeral dev config even when a Capacitor command fails", async () => {
    const { dir, configPath, trackedJson } = setupCapApp();
    let capturedEphemeralPath = "";

    await expect(
      runNativeDevice({
        appDir: dir,
        mode: "capacitor",
        platform: "android",
        serverUrl: "http://127.0.0.1:5173",
        executor: (step) => {
          capturedEphemeralPath = step.env?.VIBESTACK_CAP_DEV_CONFIG ?? "";
          return Promise.resolve({ ok: false, exitCode: 1, stdout: "", stderr: "boom" });
        },
      }),
    ).rejects.toMatchObject({ code: "COMMAND_FAILED" });

    expect(capturedEphemeralPath).not.toBe("");
    expect(fs.existsSync(capturedEphemeralPath)).toBe(false);
    expect(fs.readFileSync(configPath, "utf8")).toBe(trackedJson);
  });

  it("refuses Capacitor --ios on non-macOS", () => {
    const { dir } = setupCapApp();
    expect(() =>
      planCapacitorDev({
        appDir: dir,
        platform: "ios",
        serverUrl: "http://127.0.0.1:5173",
        runtimePlatform: "linux",
      }),
    ).toThrowError(NativeDeviceError);
  });
});
