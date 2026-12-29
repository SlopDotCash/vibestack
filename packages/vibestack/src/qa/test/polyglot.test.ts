import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { onPath, resolveSafeGradlewPath } from "../../run.ts";
import {
  computeStoryFingerprint,
  discoverCodeDirs,
  discoverStories,
  extractDirectImports,
  gradleTarget,
  isRunnableTestPath,
  planQa,
  QA_INDEX_FILE,
  QA_INDEX_VERSION,
  QA_RECEIPTS_FILE,
  QA_SCHEMA_VERSION,
  readQaReceipts,
  recordQaReceipt,
  runQaCommand,
  stripLeadingCodeDir,
} from "../index.ts";
import { encodeQaIndex } from "../snapshot.ts";
import {
  assertPathWithinRoot,
  detectMissingPrebuildRemediation,
  foundryRunner,
  gradleRunner,
  gradleTestTask,
  parseFoundryTestJson,
  parseJunitXml,
  resolvePolyglotStoryTests,
  selectQaRunner,
  swiftRunner,
  vitestRunner,
} from "../runners.ts";

const cite = (specPath: string, title: string): string => `${specPath}, "${title}"`;
const catalog = (version: string) => `[versions]
build = "${version}"
[plugins]
mobile-app = { id = "com.android.application", version.ref = "build" }
mobile_lib = "com.android.library:${version}"
android = { id = "org.jetbrains.kotlin.jvm", version = "2.1.0" }
`;
const dirsToClean: string[] = [];

function makeProject(files: Record<string, string>): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-qa-polyglot-"));
  dirsToClean.push(dir);
  for (const [rel, content] of Object.entries(files)) {
    const target = path.join(dir, rel);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
  return dir;
}

function settleIndex(root: string) {
  const index = path.join(root, QA_INDEX_FILE);
  const disk = JSON.parse(fs.readFileSync(index, "utf8")) as { files: Record<string, { settled: boolean }> };
  for (const entry of Object.values(disk.files)) entry.settled = true;
  fs.writeFileSync(index, encodeQaIndex(disk));
}

function changedFingerprint(root: string, file: string, previous: string) {
  const current = planQa(root).stories[0]!;
  expect(current.trackedFiles).toContain(file);
  expect(current.fingerprint).not.toBe(previous);
  return current.fingerprint;
}

function checkTestEnvironment(root: string, key: string, value: string, unrelated: string) {
  const entry = () => planQa(root).stories[0]!;
  const initial = entry();
  recordQaReceipt(root, { storyId: initial.story.id, fingerprint: initial.fingerprint, status: "pass" });
  settleIndex(root);
  const before = new Map([key, unrelated].map((name) => [name, process.env[name]]));
  try {
    process.env[unrelated] = "other-profile";
    expect(entry().status).toBe("cached");
    process.env[key] = process.env[key] === value ? "" : value;
    expect(entry()).toMatchObject({ status: "stale", selected: true });
  } finally {
    for (const [name, original] of before) {
      if (original === undefined) delete process.env[name];
      else process.env[name] = original;
    }
  }
  expect(entry().status).toBe("cached");
}

async function checkDistinctActions(root: string, stories: ReturnType<typeof discoverStories>) {
  const run = async (args: string[]) => {
    let output = "";
    const code = await runQaCommand(["run", "--no-cache", "--json", ...args], root, {
      stdout: (s) => { output += s; }, stderr: () => {},
    });
    return { code, output, records: (JSON.parse(output) as { recorded: Array<{ storyId: string; status: string }> }).recorded };
  };
  const start = await run(["--story", "Start"]);
  expect(start.code, start.output).toBe(0);
  expect(start.records).toMatchObject([{ storyId: stories[0]!.id, status: "pass" }]);
  const both = await run(["--all"]);
  expect(both.code).not.toBe(0);
  expect(both.records).toMatchObject([{ storyId: stories[0]!.id, status: "pass" }, { storyId: stories[1]!.id, status: "fail" }]);
}

afterEach(() => {
  for (const dir of dirsToClean.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("qa/runners parsers and selection", () => {
  it("parses JUnit XML with passed, failed, error, CDATA, XML entities, and skipped testcases", () => {
    const xml = `<?xml version="1.0" encoding="utf-8"?>
<testsuites>
  <testsuite name="junit" tests="4" failures="1" errors="1" skipped="1">
    <testcase classname="Tests.MathTests" name="test_add" file="Tests/MathTests.swift" time="0.015" />
    <testcase classname="Tests.MathTests" name="test_sub" file="Tests/MathTests.swift" time="0.025">
      <failure message="assert 1 == 2 &amp; ok"><![CDATA[AssertionError: 1 != 2 <expected>]]></failure>
    </testcase>
    <testcase classname="Tests.MathTests" name="test_err" time="0.005">
      <error message="RuntimeError">boom</error>
    </testcase>
    <testcase classname="Tests.MathTests" name="test_skip" time="0.001">
      <skipped message="not ready" />
    </testcase>
  </testsuite>
</testsuites>`;

    const cases = parseJunitXml(xml);
    expect(cases).toHaveLength(4);
    expect(cases[0]).toEqual({
      classname: "Tests.MathTests",
      name: "test_add",
      file: "Tests/MathTests.swift",
      status: "passed",
      durationMs: 15,
      failureMessages: [],
    });
    expect(cases[1]!.status).toBe("failed");
    expect(cases[1]!.failureMessages[0]).toContain("assert 1 == 2 & ok");
    expect(cases[1]!.failureMessages[0]).toContain("AssertionError: 1 != 2 <expected>");
    expect(cases[2]!.status).toBe("failed");
    expect(cases[2]!.failureMessages[0]).toContain("RuntimeError");
    expect(cases[3]!.status).toBe("skipped");
  });

  it("parses forge test --json output with compiler log preamble and mixed duration formats", () => {
    const forgeOut = [
      "[⠒] Compiling...",
      "[⠑] Compiling 1 files with Solc 0.8.28",
      JSON.stringify({
        "test/Vault.t.sol:VaultTest": {
          duration: { secs: 0, nanos: 12_000_000 },
          test_results: {
            "testDeposit()": { status: "Success", reason: null, duration: { secs: 0, nanos: 4_000_000 }, decoded_logs: [] },
            "testWithdrawOverdraft()": {
              status: "Failure",
              reason: "InsufficientBalance()",
              duration: "3.5ms",
              decoded_logs: ["balance=0"],
            },
          },
        },
      }),
    ].join("\n");

    const parsed = parseFoundryTestJson(forgeOut);
    const vault = parsed.get("test/Vault.t.sol");
    expect(vault).toBeDefined();
    expect(vault!.passed).toBe(false);
    expect(vault!.assertions).toHaveLength(2);
    expect(vault!.assertions[0]).toMatchObject({ title: "testDeposit()", status: "passed", durationMs: 4 });
    expect(vault!.assertions[1]).toMatchObject({ title: "testWithdrawOverdraft()", status: "failed", durationMs: 4 });
    expect(vault!.messages[0]).toContain("InsufficientBalance()");
    expect(vault!.messages[0]).toContain("balance=0");
  });

  it("keeps every assertion from a forge JSON report larger than the vitest output cap", async () => {
    const root = makeProject({
      "foundry.toml": "[profile.default]\n",
      "test/Vault.t.sol": "contract VaultTest { function testDeposit() public {} }\n",
      "bin/forge": "#!/bin/sh\ncat \"$FORGE_JSON\"\n",
    });
    const results: Record<string, { status: string; duration: number }> = {};
    for (let i = 0; i < 2000; i++) results[`testCase${i}()`] = { status: "Success", duration: 1 };
    const report = path.join(root, "forge.json");
    fs.writeFileSync(report, JSON.stringify({ "test/Vault.t.sol:VaultTest": { duration: 1, test_results: results } }));
    expect(fs.statSync(report).size).toBeGreaterThan(64 * 1024);
    fs.chmodSync(path.join(root, "bin/forge"), 0o755);
    vi.stubEnv("PATH", `${path.join(root, "bin")}${path.delimiter}${process.env.PATH ?? ""}`);
    vi.stubEnv("FORGE_JSON", report);
    try {
      const outcome = await foundryRunner.runBatch({
        root, ownerDir: root, ownerRelPrefix: "", testFiles: ["test/Vault.t.sol"],
        storiesByFile: new Map(), specDir: "spec",
      });
      expect(outcome.exitCode).toBe(0);
      expect(outcome.fileResults.get("test/Vault.t.sol")?.assertions).toHaveLength(2000);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("recognizes missing generated modules and binds a citation after a brace inside a string", () => {
    expect(detectMissingPrebuildRemediation(["Cannot find module '../gen/demo.ts'"])).toContain("vibestack gen");
    expect(detectMissingPrebuildRemediation(["Cannot find module '../src/demo.ts'"])).toBeUndefined();
    const file = "test/Vault.t.sol";
    const root = makeProject({
      "foundry.toml": "[profile.default]\n",
      "spec/index.md": "# Demo\n\n## Story: Brace safety\n\nHandles braces.\n",
      [file]: ["contract VaultTest {", "function testBrace() public {", 'string memory text = "}";',
        "// " + cite("spec/index.md", "Story: Brace safety"), "assert(bytes(text).length == 1);", "}", "}"].join("\n"),
    });
    const stories = discoverStories(root);
    const mapped = resolvePolyglotStoryTests(path.join(root, file), "foundry", stories, "spec");
    expect(mapped?.get(stories[0]!.id)).toEqual(["testBrace"]);
  });

  it("selects the right QaRunner for every language extension and ownerLang", () => {
    expect(selectQaRunner("test/app.test.ts")).toBe(vitestRunner);
    expect(selectQaRunner("contracts/test/Vault.t.sol")).toBe(foundryRunner);
    expect(selectQaRunner("ios/Tests/AppTests.swift")).toBe(swiftRunner);
    expect(selectQaRunner("android/app/src/test/kotlin/AppTest.kt")).toBe(gradleRunner);
    expect(selectQaRunner("unknown/file", "solidity")).toBe(foundryRunner);
    expect(selectQaRunner("unknown/file", "swift")).toBe(swiftRunner);
    expect(selectQaRunner("unknown/file", "kotlin")).toBe(gradleRunner);
  });

  it("enforces path containment and Gradle wrapper symlink/executability safety", () => {
    const outside = makeProject({ "evil.sh": "#!/bin/sh\necho pwned\n" });
    fs.chmodSync(path.join(outside, "evil.sh"), 0o755);

    const root = makeProject({
      "android/settings.gradle.kts": 'include(":app")\n',
      "android/gradlew-nonexec": "#!/bin/sh\nexit 0\n",
    });

    expect(() => assertPathWithinRoot(root, "../outside.kt")).toThrow(/escapes project root/i);
    expect(() => assertPathWithinRoot(root, "/etc/passwd")).toThrow(/must be relative/i);

    const gradlewPath = path.join(root, "android", "gradlew");
    fs.symlinkSync(path.join(outside, "evil.sh"), gradlewPath);
    expect(() => resolveSafeGradlewPath(root, path.join(root, "android"))).toThrow(/escapes repository containment/i);

    fs.unlinkSync(gradlewPath);
    fs.writeFileSync(gradlewPath, "#!/bin/sh\nexit 0\n", { mode: 0o644 });
    expect(() => resolveSafeGradlewPath(root, path.join(root, "android"))).toThrow(/not executable/i);

    fs.chmodSync(gradlewPath, 0o755);
    expect(resolveSafeGradlewPath(root, path.join(root, "android"))).toBe(fs.realpathSync(gradlewPath));
  });

  it("uses the nested Gradle wrapper and scopes Android tasks, filters and reports to their modules", async () => {
    const owner = "apps/phone/android/";
    const source = owner + "modules/inbox/src/test/kotlin/InboxTest.kt";
    const library = owner + "data/src/test/kotlin/DataTest.kt";
    const plain = owner + "core/src/test/kotlin/CoreTest.kt";
    const device = owner + "modules/inbox/src/androidTest/kotlin/DeviceTest.kt";
    const journey = (pkg: string, name: string) => [
      "package " + pkg,
      "import org.junit.Test",
      "class " + name + " {",
      "  // " + cite("spec/index.md", "Story: Open inbox"),
      "  @Test fun open() {}",
      "  @Test fun unrelated() {}",
      "}",
    ].join("\n");
    const root = makeProject({
      "spec/index.md": "# Mail\n\n## Story: Open inbox\n\nOpen mail.\n",
      "vibestack.json": JSON.stringify({ spec: { owners: { phone: { dir: owner, lang: "kotlin" } } } }),
      [owner + "settings.gradle.kts"]: 'include(":modules:inbox", ":data", ":core")',
      [owner + "gradle/libs.versions.toml"]: catalog("8.7.1"),
      [owner + "modules/inbox/build.gradle.kts"]: 'plugins { id("com.android.application") }',
      [owner + "data/build.gradle"]: "apply plugin: 'com.android.library'",
      [owner + "core/build.gradle.kts"]: 'plugins { kotlin("jvm") }\n// id("com.android.application")',
      [source]: journey("mobile", "InboxTest"),
      [library]: journey("local", "DataTest"),
      [plain]: journey("local", "CoreTest"),
      [device]: journey("mobile", "DeviceTest"),
    });
    const stories = discoverStories(root);
    expect(stories[0]!.testFiles).toEqual([plain, library, source]);
    const ownerDir = path.resolve(root, owner);
    const request = (file: string) => ({
      root, ownerDir, ownerRelPrefix: owner, testFiles: [file], storiesByFile: new Map([[file, stories]]), specDir: "spec",
    });
    for (const [file, module, task, method, plugins] of [
      [source, "modules/inbox", "testDebugUnitTest", "mobile.InboxTest.open", "alias(libs.plugins.mobile.app)"],
      [library, "data", "testDebugUnitTest", "local.DataTest.open", "alias libs.plugins.mobile.lib"],
      [plain, "core", "test", "local.CoreTest.open", "alias(libs.plugins.android); alias(libs.plugins.mobile.app) apply false /* alias(libs.plugins.mobile.lib) */"],
    ] as const) {
      const command = ":" + module.replaceAll("/", ":") + ":" + task;
      expect(gradleTarget(root, file)).toMatchObject({ dir: ownerDir, task: command });
      const expected = {
        args: [command, "--rerun", "--tests", method],
        reportDir: path.join(ownerDir, module, "build", "test-results", task),
      };
      expect(gradleTestTask(request(file))).toMatchObject(expected);
      fs.writeFileSync(path.join(ownerDir, module, file === library ? "build.gradle" : "build.gradle.kts"), "plugins { " + plugins + " }");
      expect(gradleTestTask(request(file))).toMatchObject(expected);
    }
    const result = await gradleRunner.runBatch(request(device));
    expect(result.exitCode).not.toBe(0);
    expect(result.remediation).toContain("connectedAndroidTest");
    if (process.platform === "win32") return;
    fs.writeFileSync(path.join(ownerDir, "gradlew"), [
      "#!/bin/sh",
      '(trap "" TERM; echo ready; sleep 3; echo late > leaked) &',
      "wait",
    ].join("\n"), { mode: 0o755 });
    vi.stubEnv("VIBESTACK_QA_TIMEOUT_MS", "1000");
    try {
      const expired = await gradleRunner.runBatch(request(plain));
      expect(expired.stdout).toContain("ready");
      expect(expired).toMatchObject({ timedOut: true, exitCode: 124 });
      expect(expired.fileResults.get(plain)?.passed).toBe(false);
      expect(fs.existsSync(path.join(ownerDir, "leaked"))).toBe(false);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

describe("qa/stories & qa/cache polyglot discovery and import closures", () => {
  it("links only Gradle unit journeys and selects the cited method in its own package", async () => {
    const base = "android/lib/src/test/java/";
    const source = (pkg: string, story: string) => [
      "package " + pkg + ";",
      "import org.junit.Test;",
      "public final class CommandTest {",
      "  // " + cite("spec/index.md", "Story: " + story),
      "  @Test public void command() { " + (story === "Stop" ? "throw new AssertionError();" : "") + " }",
      "  @Test public void unrelated() { throw new AssertionError(); }",
      "  // " + cite("spec/index.md", "Story: " + story),
      "  @org.junit.Ignore",
      "  @Test",
      "  public void ignored() {}",
      "}",
    ].join("\n");
    const root = makeProject({
      "spec/index.md": "# Commands\n\n## Story: Start\n\nStart it.\n\n## Story: Stop\n\nStop it.\n",
      "android/settings.gradle": "// include ':detached'\ninclude ':lib'\n",
      "android/lib/build.gradle": "plugins { id 'java' }\ndependencies { testImplementation fileTree(dir: new File(gradle.gradleHomeDir, 'lib'), include: ['junit-4*.jar', 'hamcrest-core-*.jar']) }\n",
      [base + "first/CommandTest.java"]: source("first", "Start"),
      [base + "second/CommandTest.java"]: source("second", "Stop"),
      "android/lib/src/androidTest/java/DeviceTest.java": source("device", "Start"),
      "android/detached/build.gradle": "",
      "android/detached/src/test/java/CommandTest.java": source("detached", "Start"),
    });
    const stories = discoverStories(root);
    expect(stories[0]!.srcFiles).toEqual([]);
    for (const [index, pkg] of ["first", "second"].entries()) {
      const file = base + pkg + "/CommandTest.java";
      expect(stories[index]!.testFiles).toEqual([file]);
      expect(stories[index]!.journeyFiles).toEqual([file]);
      const methods = resolvePolyglotStoryTests(path.join(root, file), "gradle", stories);
      expect([...methods!.entries()]).toEqual([[stories[index]!.id, [pkg + ".CommandTest.command"]]]);
    }
    const gradle = onPath("gradle");
    if (gradle) {
      const lib = path.resolve(path.dirname(fs.realpathSync(gradle)), "../lib");
      if (fs.existsSync(lib) && fs.readdirSync(lib).some((file) => /^junit-4.*\.jar$/.test(file))) {
        await checkDistinctActions(root, stories);
      }
    }
  }, 120_000);

  it("selects the deepest native owner and invalidates its receipt on lock changes", () => {
    const owner = "clients/phone";
    const root = makeProject({
      "spec/index.md": "# Mail\n\n## Story: Inbox\n\nShow mail.\n",
      "vibestack.json": JSON.stringify({ spec: { owners: { phone: { dir: owner, lang: "swift" } } } }),
      "clients/phone/Package.swift": "// swift-tools-version: 6.0\n",
      "clients/phone/Package.resolved": '{"version":3,"pins":[]}',
      "clients/phone/Sources/Mail/Inbox.swift": "struct Inbox {}",
      "clients/phone/Tests/MailTests/InboxTests.swift": 'import XCTest\nclass InboxTests: XCTestCase {\n// ' + cite("spec/index.md", "Story: Inbox") + '\nfunc testInbox() { XCTAssertNotNil(Inbox()) }\n}',
    });
    const dirs = discoverCodeDirs(root);
    const file = "clients/phone/Tests/MailTests/InboxTests.swift";
    expect(dirs).toContain(owner + "/");
    expect(stripLeadingCodeDir(file, ["clients/", ...dirs])).toBe("Tests/MailTests/InboxTests.swift");
    expect(isRunnableTestPath(file, dirs)).toBe(true);
    const first = planQa(root).stories[0]!;
    expect(first.story.testFiles).toEqual([file]);
    expect(first.closureFiles).toContain("clients/phone/Sources/Mail/Inbox.swift");
    recordQaReceipt(root, { storyId: first.story.id, fingerprint: first.fingerprint, status: "pass" });
    settleIndex(root);
    expect(planQa(root).stories[0]!.status).toBe("cached");
    fs.appendFileSync(path.join(root, owner, "Package.resolved"), "\n");
    expect(planQa(root).stories[0]!.status).toBe("stale");
  });

  it("discovers polyglot codeDirs, strips owner prefixes by longest match, and classifies runnable tests", () => {
    const root = makeProject({
      "vibestack.json": JSON.stringify({
        spec: { owners: { core: { dir: "native/core", lang: "swift" }, vault: { dir: "contracts", lang: "solidity" } } },
      }),
      "native/core/Package.swift": "// swift-tools-version: 5.9\n",
      "contracts/foundry.toml": '[profile.default]\nsrc = "src"\n',
      "ios/Package.swift": "// swift-tools-version: 5.9\n",
      "android/settings.gradle.kts": 'include(":app")\n',
      "android/app/build.gradle.kts": "",
    });

    const dirs = discoverCodeDirs(root);
    expect(dirs).toContain("contracts/");
    expect(dirs).toContain("native/core/");
    expect(dirs).toContain("ios/");
    expect(dirs).toContain("android/");

    expect(stripLeadingCodeDir("native/core/Tests/AppTests.swift", dirs)).toBe("Tests/AppTests.swift");
    expect(stripLeadingCodeDir("contracts/test/Vault.t.sol", dirs)).toBe("test/Vault.t.sol");

    expect(isRunnableTestPath("native/core/Tests/AppTests.swift", dirs)).toBe(true);
    expect(isRunnableTestPath("contracts/test/drivers/Vault.t.sol", dirs)).toBe(false);
    expect(isRunnableTestPath("contracts/test/Vault.t.sol", dirs)).toBe(true);
    expect(isRunnableTestPath("contracts/test/gen/VaultConformanceBase.t.sol", dirs)).toBe(false);
    expect(isRunnableTestPath("ios/Tests/AppTests.swift", dirs)).toBe(true);
    expect(isRunnableTestPath("android/app/src/test/kotlin/AppTest.kt", dirs)).toBe(true);
  });

  it("extracts direct imports across Solidity (with remappings), Swift, and Kotlin and hashes polyglot locks", () => {
    const root = makeProject({
      "evm/foundry.toml": '[profile.default]\nsrc = "src"\n',
      "evm/remappings.txt": "@vault/=src/\n",
      "evm/src/Vault.sol": "contract Vault {}\n",
      "evm/test/Vault.t.sol": 'import {Vault} from "@vault/Vault.sol";\n// spec/index.md, "Story: Add numbers"\nfunction testAdd() public {}\n',
      "ios/Package.resolved": "version 1\n",
      "ios/Package.swift": "// swift-tools-version: 5.9\n",
      "ios/Sources/Core/Counter.swift": "struct Counter {}\n",
      "ios/Tests/CoreTests/CounterTests.swift": '// spec/index.md, "Story: Add numbers"\nfinal class CounterTests { func testAdd() {} }\n',
      "android/build.gradle.kts": "",
      "android/src/main/kotlin/Counter.kt": "class Counter\n",
      "android/src/test/kotlin/CounterTest.kt": "class CounterTest\n",
      "spec/index.md": [
        "# Polyglot App",
        "",
        "## Story: Add numbers",
        "",
        "Adds two integers.",
      ].join("\n"),
    });

    const realRoot = fs.realpathSync(root);

    const solTest = extractDirectImports(realRoot, path.join(realRoot, "evm/test/Vault.t.sol"), 'import {Vault} from "@vault/Vault.sol";\n');
    expect(solTest.files).toEqual(["evm/src/Vault.sol"]);

    const swiftTest = extractDirectImports(realRoot, path.join(realRoot, "ios/Tests/CoreTests/CounterTests.swift"), "");
    expect(swiftTest.files).toEqual(["ios/Sources/Core/Counter.swift"]);

    const ktTest = extractDirectImports(realRoot, path.join(realRoot, "android/src/test/kotlin/CounterTest.kt"), "");
    expect(ktTest.files).toEqual(["android/src/main/kotlin/Counter.kt"]);

    const helper = "android/lib/src/test/java/cache/Fixture.java";
    const debug = "android/lib/src/debug/java/Variant.java";
    const debugTest = "android/lib/src/testDebug/kotlin/Local.kt";
    const native = fs.realpathSync(makeProject({
      [helper]: "package cache; public class Fixture { public static int count() { return 1; } }",
      [debug]: "class Variant {}",
      [debugTest]: "class Local",
      "build.gradle": "sourceSets { main { java.srcDir 'extras' } }",
      "vibestack.json": JSON.stringify({ spec: { owners: { lib: { dir: "android/lib", lang: "kotlin" } } } }),
      "spec/index.md": "# Native\n\n## Story: Count\n\nCount.\n",
      "android/settings.gradle.kts": 'include(":lib")\n',
      "android/build.gradle.kts": "",
      "android/gradle/libs.versions.toml": catalog("8.7.1"),
      "android/gradle.properties": "android.useAndroidX=true\n",
      "android/lib/gradle.properties": "mode=sample\n",
      "android/lib/build.gradle": 'plugins { id "org.jetbrains.kotlin.jvm" }\n',
      "android/lib/src/main/kotlin/Counter.kt": "class Counter { fun count() = Increment.next(0) }\n",
      "android/lib/src/test/kotlin/CounterTest.kt": 'import kotlin.test.Test\nclass CounterTest {\n// spec/index.md, "Story: Count"\n@Test\nfun count() { check(Counter().count() == 1); check(Counter().count() == cache.Fixture.count()) }\n}\n',
      "android/lib/src/main/java/Increment.java": "class Increment { static int next(int x) { return x + 1; } }\n",
      "android/src/main/java/Unrelated.java": "class Unrelated {}\n",
      "ios/Package.swift": "// swift-tools-version: 5.9\n",
      "ios/Sources/Core/Counter.swift": '// spec/index.md, "Story: Count"\nstruct Counter {}\n',
    }));
    const entry = () => planQa(native).stories[0]!;
    const initial = entry();
    recordQaReceipt(native, { storyId: initial.story.id, fingerprint: initial.fingerprint, status: "pass" });
    settleIndex(native);
    fs.appendFileSync(path.join(native, "android/src/main/java/Unrelated.java"), "\n");
    expect(entry().status).toBe("cached");
    for (const [file, body] of [
      ["android/lib/src/main/java/Added.java", "class Added {}\n"],
      ["android/lib/src/main/kotlin/Added.kt", "class Added\n"],
      ["ios/Sources/Core/Added.swift", "struct Added {}\n"],
    ] as const) {
      settleIndex(native);
      fs.writeFileSync(path.join(native, file), body);
      changedFingerprint(native, file, initial.fingerprint);
      expect(entry().status).toBe("stale");
      fs.unlinkSync(path.join(native, file));
      expect(entry().status).toBe("cached");
    }
    let previous = initial.fingerprint;
    for (const file of ["android/lib/src/main/java/Increment.java", "android/lib/src/main/kotlin/Counter.kt", "android/lib/build.gradle", "android/settings.gradle.kts"]) {
      settleIndex(native);
      fs.appendFileSync(path.join(native, file), "\n");
      previous = changedFingerprint(native, file, previous);
    }
    expect(extractDirectImports(native, path.join(native, "android/lib/src/test/java/CounterTest.java"), "").files)
      .toEqual(["android/lib/src/main/java/Increment.java", "android/lib/src/main/kotlin/Counter.kt"]);

    expect(QA_SCHEMA_VERSION).toBe(1);
    expect(QA_INDEX_VERSION).toBe(11);
    const indexPath = path.join(native, QA_INDEX_FILE);
    const settled = entry().fingerprint;
    for (const version of [9, 10]) {
      fs.writeFileSync(indexPath, encodeQaIndex({ ...JSON.parse(fs.readFileSync(indexPath, "utf8")), version, files: { "obsolete.kt": {} } }));
      expect(entry().fingerprint).toBe(settled);
      const rebuilt = JSON.parse(fs.readFileSync(indexPath, "utf8")) as { version: number; files: Record<string, unknown> };
      expect(rebuilt.version).toBe(QA_INDEX_VERSION);
      expect(rebuilt.files).not.toHaveProperty("obsolete.kt");
    }

    const moduleBuild = path.join(native, "android/lib/build.gradle");
    const remember = () => {
      const { story, fingerprint } = entry();
      recordQaReceipt(native, { storyId: story.id, fingerprint, status: "pass" });
      settleIndex(native);
    };
    fs.appendFileSync(moduleBuild, 'println "sourceSets"\n// sourceSets { main {} }\n');
    remember();
    expect(entry().status).toBe("cached");
    fs.appendFileSync(path.join(native, debug), "\n");
    expect(entry().status).toBe("cached");
    fs.writeFileSync(path.join(native, helper), "package cache; public class Fixture { public static int count() { return 2; } }");
    expect(entry()).toMatchObject({ status: "stale", selected: true });
    fs.writeFileSync(path.join(native, helper), "package cache; public class Fixture { public static int count() { return 1; } }");
    expect(entry().status).toBe("cached");
    fs.writeFileSync(moduleBuild, "apply plugin: 'com.android.library'\n");
    for (const file of [debug, debugTest]) {
      remember();
      expect(entry().status).toBe("cached");
      fs.appendFileSync(path.join(native, file), "\n");
      expect(entry()).toMatchObject({ status: "stale", selected: true });
    }
    fs.writeFileSync(moduleBuild, "plugins { alias(libs.plugins.mobile.lib) }\n");
    for (const [file, value] of [
      ["android/gradle/libs.versions.toml", catalog("8.7.2")],
      ["android/gradle.properties", "android.useAndroidX=false\n"],
      ["android/lib/gradle.properties", "mode=other\n"],
      [debug, "class Variant { int x; }"],
      [debugTest, "class Local(val x: Int)"],
    ] as const) {
      remember();
      expect(entry().status).toBe("cached");
      fs.writeFileSync(path.join(native, file), value);
      expect(entry()).toMatchObject({ status: "stale", selected: true });
      expect(entry().trackedFiles).toContain(file);
    }
    fs.writeFileSync(moduleBuild, "plugins { alias(custom.plugins.mobile.lib) }\n");
    remember();
    expect(entry()).toMatchObject({ status: "stale", selected: true, reason: expect.stringContaining("plugin alias") });
    fs.writeFileSync(moduleBuild, "apply plugin: 'com.android.library'\nandroid { sourceSets { main { java.srcDir '../extra' } } }\n");
    remember();
    fs.mkdirSync(path.join(native, "android/extra"));
    fs.writeFileSync(path.join(native, "android/extra/Added.java"), "class Added {}");
    expect(entry()).toMatchObject({ status: "stale", selected: true, reason: expect.stringContaining("android/lib/build.gradle") });

    const stories = discoverStories(root);
    expect(stories).toHaveLength(1);
    expect(stories[0]!.testFiles).toEqual(["evm/test/Vault.t.sol", "ios/Tests/CoreTests/CounterTests.swift"]);
    const before = computeStoryFingerprint(root, stories[0]!);
    expect(before.closureFiles).toContain("evm/src/Vault.sol");
    expect(before.closureFiles).toContain("ios/Sources/Core/Counter.swift");
    expect(before.trackedFiles).toContain("ios/Package.resolved");
    let current = planQa(root).stories[0]!.fingerprint;
    expect(current).toBe(before.fingerprint);
    for (const file of ["evm/remappings.txt", "evm/src/Vault.sol", "ios/Sources/Core/Counter.swift", "ios/Package.resolved"]) {
      recordQaReceipt(root, { storyId: stories[0]!.id, fingerprint: current, status: "pass" });
      settleIndex(root);
      expect(planQa(root).stories[0]!.status).toBe("cached");
      fs.appendFileSync(path.join(root, file), "\n");
      current = changedFingerprint(root, file, current);
      expect(planQa(root).stories[0]!.status).toBe("stale");
    }
  });
});

describe("qa/runners live execution and injection safety", () => {
  const hasForge = Boolean(onPath("forge"));

  it("executes live Vitest stories via runQaCommand with surgical filtering, caching, and injection safety", async () => {
    const markerFile = path.join(os.tmpdir(), `vibestack-inj-${process.pid}-${Date.now()}`);
    const maliciousTitle = `Story: Safe; touch ${markerFile}; $(id)`;
    const root = makeProject({
      "package.json": JSON.stringify({ name: "calc", type: "module" }),
      "spec/index.md": [
        "# Calc",
        "",
        `## ${maliciousTitle}`,
        "",
        "Adds numbers safely.",
        "",
        "## Story: Failing subtract",
        "",
        "Fails intentionally for evidence check.",
      ].join("\n"),
      "src/calc.ts": "export const add = (a: number, b: number) => a + b;",
      "test/calc.test.ts": [
        'import { it, expect } from "vitest";',
        'import { add } from "../src/calc.ts";',
        "// " + cite("spec/index.md", maliciousTitle),
        'it("add", () => { expect(add(2, 3)).toBe(5); });',
        "// " + cite("spec/index.md", "Story: Failing subtract"),
        'it("subtract", () => { expect(add(2, -1)).toBe(2); });',
      ].join("\n"),
    });

    let stdout = "";
    const code1 = await runQaCommand(
      ["run", "--story", "Safe", "--json"],
      root,
      { stdout: (s) => { stdout += s; }, stderr: () => {} },
    );
    expect(code1).toBe(0);
    expect(fs.existsSync(markerFile)).toBe(false);

    const res1 = JSON.parse(stdout) as { ok: boolean; recorded: Array<{ status: string }> };
    expect(res1.ok).toBe(true);
    expect(res1.recorded).toHaveLength(1);
    expect(res1.recorded[0]!.status).toBe("pass");

    // Existing v1 receipts schema preserved
    const receipts = readQaReceipts(root);
    expect(receipts.version).toBe(1);
    expect(fs.existsSync(path.join(root, QA_RECEIPTS_FILE))).toBe(true);

    // Second run on same story hits cache (skipped)
    let stdout2 = "";
    const code2 = await runQaCommand(
      ["run", "--story", "Safe", "--changed", "--json"],
      root,
      { stdout: (s) => { stdout2 += s; }, stderr: () => {} },
    );
    expect(code2).toBe(0);
    expect((JSON.parse(stdout2) as { skipped: boolean }).skipped).toBe(true);

    let failed = "";
    const code = await runQaCommand(["run", "--story", "Failing subtract", "--json"], root, {
      stdout: (s) => { failed += s; }, stderr: () => {},
    });
    expect(code, failed).toBe(1);
    expect(JSON.parse(failed).recorded).toMatchObject([{ status: "fail", note: expect.stringContaining("expected") }]);
    expect(fs.existsSync(markerFile)).toBe(false);
    checkTestEnvironment(root, "TZ", "Pacific/Auckland", "UNRELATED_PROFILE");
  }, 60_000);

  it.skipIf(!hasForge)("executes live forge tests via runQaCommand on a standalone Solidity contract", async () => {
    const root = makeProject({
      "foundry.toml": '[profile.default]\nsrc = "src"\ntest = "test"\nout = "out"\nlibs = []\n',
      "spec/index.md": [
        "# Vault",
        "",
        "## Story: Increment counter",
        "",
        "Increment increases count by 1.",
      ].join("\n"),
      "src/Counter.sol": [
        "// SPDX-License-Identifier: MIT",
        "pragma solidity ^0.8.20;",
        "contract Counter {",
        "    uint256 public count;",
        "    function inc() external { count += 1; }",
        "}",
      ].join("\n"),
      "test/Counter.t.sol": [
        "// SPDX-License-Identifier: MIT",
        "pragma solidity ^0.8.20;",
        'import {Counter} from "../src/Counter.sol";',
        "contract CounterTest {",
        `    // ${cite("spec/index.md", "Story: Increment counter")}`,
        "    function testIncrement() public {",
        "        Counter c = new Counter();",
        "        c.inc();",
        "        assert(c.count() == 1);",
        "    }",
        "}",
      ].join("\n"),
    });

    let stdout = "";
    expect(await runQaCommand(["run", "--changed", "--json"], root, { stdout: (s) => { stdout += s; }, stderr: () => {} })).toBe(0);
    const payload = JSON.parse(stdout) as { ok: boolean; ranTestFiles: string[]; recorded: Array<{ status: string }> };
    expect(payload.ok).toBe(true);
    expect(payload.ranTestFiles).toEqual(["test/Counter.t.sol"]);
    expect(payload.recorded[0]!.status).toBe("pass");
  }, 60_000);

  it("identifies a cited Forge test through a closing brace in a string and distinguishes missing generation from a missing dependency", () => {
    expect(detectMissingPrebuildRemediation(["Cannot find module '../gen/counter.ts'"])).toContain("vibestack gen");
    expect(detectMissingPrebuildRemediation(["Cannot find module 'other'"])).toBeUndefined();
    const root = makeProject({
      "foundry.toml": "[profile.default]\n",
      "spec/index.md": "# Counter\n\n## Story: Increment\n\nCount once.\n",
      "test/Count.t.sol": [
        "contract CountTest {",
        "  function testIncrement() public pure {",
        '    string memory note = "}";',
        "    // " + cite("spec/index.md", "Story: Increment"),
        "    assert(bytes(note).length == 1);",
        "  }",
        "  function testIncrementOther() public pure {}",
        "}",
      ].join("\n"),
    });
    const stories = discoverStories(root);
    const selected = resolvePolyglotStoryTests(path.join(root, "test/Count.t.sol"), "foundry", stories);
    expect(selected?.get(stories[0]!.id)).toEqual(["testIncrement"]);
  });
});
