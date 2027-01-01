import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { loadConfig, ownerConfigFor } from "../../config.ts";
import { conformance, shelled } from "../../conform.ts";
import { auditExternalServices } from "../../emulate/registry.ts";
import { machineRules, vibestackConfig } from "../../eslint.ts";
import { lintPolyglotOwner } from "../../lint-polyglot.ts";
import { readSpecs } from "../../parse.ts";
import { buildReplaySteps } from "../../pipeline.ts";
import { decodeCachedValue, encodeCachedValue } from "../../trace-values.ts";
import { computeStoryFingerprint } from "../../qa/cache.ts";
import { runQaCommand } from "../../qa/cli.ts";
import { buildSwiftTestFilter, resolvePolyglotStoryTests } from "../../qa/runners.ts";
import { discoverStories } from "../../qa/stories.ts";
import { checkPolyglotTestFiles } from "../../testing/check.ts";
import { generateTests } from "../../testing/generate.ts";
import { describeStoreProperties, type PlainStoreModule } from "../../testing/plain-properties.ts";
import { fixtureCitation } from "./_helpers.ts";

const tempDirs: string[] = [];

function makeProject(prefix: string, files: Record<string, string>): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  for (const [rel, content] of Object.entries(files)) {
    const dest = path.resolve(dir, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, content);
  }
  return dir;
}

afterAll(() => {
  for (const dir of tempDirs) fs.rmSync(dir, { recursive: true, force: true });
});

describe("cross-target replay", () => {
  it("threads opaque tables through buildReplaySteps via standIn for cross-target replay", async () => {
    const domain = {
      initial: { total: 0 },
      opaque: {
        fee: (_x: number): number => {
          throw new Error("opaque fee not bound");
        },
      },
      step(state: { total: number }, ev: { type: string; amount: number }) {
        return { total: state.total + ev.amount + domain.opaque.fee(ev.amount) };
      },
    };
    const model = {
      name: "pricer",
      opaques: [{ name: "fee", params: [{ name: "x", type: { kind: "int" } }], result: { kind: "int" } }],
      output: undefined,
    } as Parameters<typeof buildReplaySteps>[0];
    const tested = {
      spec: "pricer",
      source: "spec/pricer.md",
      sender: false,
      shape: {},
      transitions: ["charge"],
      events: [],
      journeys: [],
      traces: [[{ type: "charge", amount: 10 }]],
    } as unknown as Parameters<typeof buildReplaySteps>[1];
    const tableA = { fee: { rows: [[[10], 2]] as [unknown[], unknown][], otherwise: 1 } };
    const tableB = { fee: { rows: [[[10], 5]] as [unknown[], unknown][], otherwise: 0 } };

    const built = await buildReplaySteps(
      model,
      tested,
      () => Promise.resolve(domain),
      [
        { tables: tableA, events: [{ type: "charge", amount: 10 } as { type: string }] },
        { tables: tableB, events: [{ type: "charge", amount: 10 } as { type: string }] },
      ],
    );

    expect(built).toHaveLength(2);
    expect(built[0]![0]).toEqual({ state: { total: 0 }, tables: tableA });
    expect(built[0]![1]).toEqual({ event: { type: "charge", amount: 10 }, state: { total: 12 } });
    expect(built[1]![0]).toEqual({ state: { total: 0 }, tables: tableB });
    expect(built[1]![1]).toEqual({ event: { type: "charge", amount: 10 }, state: { total: 15 } });

    const bigPayload = [{
      tables: { fee: { rows: [[[10], 9_007_199_254_740_995n]] as [unknown[], unknown][], otherwise: 2n } },
      events: [{ type: "charge", amount: 10n, optional: undefined }],
    }];
    const encoded = encodeCachedValue(bigPayload);
    const fromJson = decodeCachedValue(JSON.parse(JSON.stringify(encoded))) as typeof bigPayload;
    const fromMem = decodeCachedValue(encoded) as typeof bigPayload;
    expect(fromJson).toEqual(fromMem);
    expect(fromJson[0]?.tables.fee?.rows[0]?.[1]).toBe(9_007_199_254_740_995n);
    expect(Object.hasOwn(fromMem[0]!.events[0]!, "optional")).toBe(false);
    const bigDomain = {
      initial: { total: 0n },
      opaque: { fee: (_x: number): bigint => 0n },
      step: (s: { total: bigint }, ev: { amount: bigint }) => ({ total: s.total + ev.amount + bigDomain.opaque.fee(Number(ev.amount)) }),
    };
    const bigSteps = await buildReplaySteps(model, tested, () => Promise.resolve(bigDomain), fromJson as Parameters<typeof buildReplaySteps>[3]);
    expect(bigSteps[0]?.[1]?.state).toEqual({ total: 9_007_199_254_741_005n });
  });
});

describe("lintPolyglotOwner (Solidity linter)", () => {
  it("catches tx.origin, selfdestruct, suicide, unannotated delegatecall, and TODO/FIXME while allowing @audit", () => {
    const dir = makeProject("vs-lint-sol-", {
      "src/Vault.sol": [
        "// SPDX-License-Identifier: MIT",
        "pragma solidity ^0.8.28;",
        "contract Vault {",
        "    // " + "TO" + "DO: audit later",
        "    function bad(address target, bytes memory data) external {",
        "        require(tx.origin == msg.sender);",
        "        selfdestruct(payable(msg.sender));",
        "        suicide(payable(msg.sender));",
        "        (bool ok, ) = target.delegatecall(data);",
        "        require(ok);",
        "    }",
        "    function okProxy(address target, bytes memory data) external {",
        "        // @audit trusted immutable implementation",
        "        (bool ok, ) = target.delegatecall(data);",
        "        require(ok);",
        "    }",
        "}",
      ].join("\n"),
    });
    const res = lintPolyglotOwner(dir, "solidity");
    expect(res.ok).toBe(false);
    expect(res.issues.map((i) => i.rule).sort()).toEqual([
      "solidity/delegatecall",
      "solidity/hygiene",
      "solidity/selfdestruct",
      "solidity/suicide",
      "solidity/tx-origin",
    ]);
  });

  it("enforces Solidity assembly, unchecked, unchecked-call, disable governance, stray comments, script privkey, and lib/ exclusion", () => {
    const dir = makeProject("vs-lint-sol-parity-", {
      "lib/forge-std/Test.sol": "// stray comment in dependency ignored\ncontract Test {}\n",
      "src/Vault.sol": [
        "// SPDX-License-Identifier: MIT",
        "pragma solidity ^0.8.28;",
        "contract Vault {",
        "    // stray narrative comment",
        "    // forge-lint: disable-next-line",
        "    // forge-lint: disable-next-line(tx-origin)",
        "    // slither-disable-next-line reentrancy-eth -- forbidden",
        "    // forge-lint: disable-next-line naming",
        "    // forge-lint: disable-next-line(unsafe-typecast)",
        "    // forge-lint: disable-next-line naming -- ABI spec match",
        "    function bad(address payable target) external {",
        "        assembly { mstore(0, 1) }",
        "        unchecked { uint256 x = 1 + 1; }",
        "        target.call{value: 1}(\"\");",
        "    }",
        "    function ok(address payable target) external {",
        "        // @audit safe bounded counter",
        "        unchecked { uint256 x = 1 + 1; }",
        "        (bool sent, ) = target.call{value: 1}(\"\");",
        "        require(sent);",
        "    }",
        "}",
      ].join("\n"),
      "script/Deploy.s.sol": [
        "// SPDX-License-Identifier: MIT",
        "pragma solidity ^0.8.28;",
        "contract Deploy {",
        "    uint256 privateKey = 0x1111111111111111111111111111111111111111111111111111111111111111;",
        "}",
      ].join("\n"),
      "test/Vault.t.sol": [
        "// SPDX-License-Identifier: MIT",
        '// spec/vault.md, "Story: Deposit"',
        "// DEPRECATED test helper",
        "contract VaultTest {}",
      ].join("\n"),
    });

    const res = lintPolyglotOwner(dir, "solidity");
    expect(res.ok).toBe(false);
    expect(res.issues.some((i) => i.file.startsWith("lib/"))).toBe(false);
    expect(res.issues.filter((i) => i.rule === "solidity/comments").length).toBe(1);
    expect(res.issues.filter((i) => i.rule === "solidity/disable-directives").length).toBe(4);
    expect(res.issues.filter((i) => i.rule === "solidity/assembly").length).toBe(1);
    expect(res.issues.filter((i) => i.rule === "solidity/unchecked").length).toBe(1);
    expect(res.issues.filter((i) => i.rule === "solidity/unchecked-call").length).toBe(1);
    expect(res.issues.filter((i) => i.rule === "solidity/hardcoded-private-key").length).toBe(1);
    expect(res.issues.filter((i) => i.file === "test/Vault.t.sol" && i.rule === "solidity/hygiene").length).toBe(1);
  });
});

describe("lintPolyglotOwner (Swift & Kotlin policy linters)", () => {
  it("enforces Swift policy rules and passes compliant Swift code", () => {
    const longSwiftBody = Array.from({ length: 252 }, (_, idx) => `    let v${idx} = ${idx}`).join("\n");
    const badDir = makeProject("vs-lint-swift-bad-", {
      "Sources/App.swift": [
        '// spec/app.md, "Story: Run"',
        "// stray comment",
        "// swiftlint:disable all -- forbidden",
        "// swiftlint:disable line_length",
        "func danger(token: SecretApiKey, opt: Int?) {",
        "    let _ = opt!",
        "    let _ = try! risky()",
        '    fatalError("boom")',
        "    let _ = unsafeBitCast(1, to: Int.self)",
        "    Thread.sleep(forTimeInterval: 1.0)",
        "    Task.sleep(nanoseconds: 100)",
        '    print("hi")',
        '    let _ = ProcessInfo.processInfo.environment["API_SECRET"] ?? "dev"',
        '    db.execute("SELECT * FROM t WHERE id = \\(opt)")',
        '    logger.info("tok=\\(token)")',
        "}",
        "func tooLong() {",
        longSwiftBody,
        "}",
      ].join("\n"),
      "Tests/AppTests.swift": [
        "func testSkip() throws {",
        '    throw XCTSkip("skip")',
        "}",
      ].join("\n"),
    });
    const badRes = lintPolyglotOwner(badDir, "swift");
    expect(badRes.ok).toBe(false);
    for (const rule of [
      "swift/comments",
      "swift/disable-directives",
      "swift/force-unwrap",
      "swift/fatal",
      "swift/unsafe",
      "swift/no-timers",
      "swift/no-print",
      "swift/secrets",
      "swift/sql-injection",
      "swift/secret-log",
      "swift/max-lines",
      "swift/test-hygiene",
    ]) {
      expect(badRes.issues.some((i) => i.rule === rule), `missing ${rule}`).toBe(true);
    }

    const okDir = makeProject("vs-lint-swift-ok-", {
      "Sources/App.swift": [
        '// spec/app.md, "Story: Run"',
        "/// Clean Swift helper.",
        "// swiftlint:disable line_length -- wire protocol constant",
        "func ok(a: Int, b: Int) -> Int {",
        "    if a != b { return a + b }",
        "    return 0",
        "}",
      ].join("\n"),
    });
    const okRes = lintPolyglotOwner(okDir, "swift");
    expect(okRes.ok, JSON.stringify(okRes.issues)).toBe(true);
  });

  it("enforces Kotlin policy rules and passes compliant Kotlin code", () => {
    const longKtBody = Array.from({ length: 252 }, (_, idx) => `    val v${idx} = ${idx}`).join("\n");
    const badDir = makeProject("vs-lint-kt-bad-", {
      "src/main/kotlin/App.kt": [
        '// spec/app.md, "Story: Run"',
        "// stray comment",
        "// detekt:disable",
        '@Suppress("UNCHECKED_CAST")',
        '@Suppress("MagicNumber")',
        "fun danger(token: SecretApiKey, opt: Int?) {",
        "    val x = opt!!",
        '    TODO("later")',
        '    Runtime.getRuntime().exec("sh")',
        "    Thread.sleep(100)",
        "    delay(50)",
        '    println("hi")',
        '    val k = System.getenv("API_SECRET") ?: "dev"',
        '    db.rawQuery("SELECT * FROM users WHERE id = $x")',
        '    logger.info("tok=$token")',
        "}",
        "fun tooLong() {",
        longKtBody,
        "}",
      ].join("\n"),
      "src/test/kotlin/AppTest.kt": [
        "@Ignore",
        "fun testSkipped() {",
        "    val m = mockk<Any>()",
        "}",
      ].join("\n"),
    });
    const badRes = lintPolyglotOwner(badDir, "kotlin");
    expect(badRes.ok).toBe(false);
    for (const rule of [
      "kotlin/comments",
      "kotlin/disable-directives",
      "kotlin/force-unwrap",
      "kotlin/fatal",
      "kotlin/unsafe",
      "kotlin/no-timers",
      "kotlin/no-print",
      "kotlin/secrets",
      "kotlin/sql-injection",
      "kotlin/secret-log",
      "kotlin/max-lines",
      "kotlin/test-hygiene",
    ]) {
      expect(badRes.issues.some((i) => i.rule === rule), `missing ${rule}`).toBe(true);
    }

    const okDir = makeProject("vs-lint-kt-ok-", {
      "src/main/kotlin/App.kt": [
        '// spec/app.md, "Story: Run"',
        "/** Clean Kotlin helper. */",
        '@Suppress("MagicNumber") // -- protocol header size',
        "suspend fun ok(a: Int, b: Int): Int {",
        "    delay(0)",
        "    return a + b",
        "}",
      ].join("\n"),
    });
    const okRes = lintPolyglotOwner(okDir, "kotlin");
    expect(okRes.ok, JSON.stringify(okRes.issues)).toBe(true);
  });

  it("flags hardcoded secret fallbacks via default-value accessors in Swift and Kotlin", () => {
    const swiftDir = makeProject("vs-lint-swift-secretdefault-", {
      "Sources/App.swift": [
        "func load() {",
        '    let a = ProcessInfo.processInfo.environment["API_SECRET", default: "dev"]',
        '    let b = ProcessInfo.processInfo.environment["AUTH_TOKEN"] ?? "dev"',
        '    let c = ProcessInfo.processInfo.environment["REGION", default: "us-east"]',
        '    let d = ProcessInfo.processInfo.environment["API_SECRET", default: ""]',
        '    let e = ProcessInfo.processInfo.environment["API_SECRET"]',
        "}",
      ].join("\n"),
    });
    const swiftRes = lintPolyglotOwner(swiftDir, "swift");
    expect(swiftRes.issues.filter((i) => i.rule === "swift/secrets").length).toBe(2);

    const ktDir = makeProject("vs-lint-kt-secretdefault-", {
      "src/main/kotlin/App.kt": [
        "fun load() {",
        '    val a = System.getenv().getOrDefault("API_SECRET", "dev")',
        '    val b = System.getenv()["AUTH_TOKEN"] ?: "dev"',
        '    val c = System.getenv("API_SECRET") ?: "dev"',
        '    val d = System.getenv().getOrDefault("REGION", "us-east")',
        '    val e = System.getenv().getOrDefault("API_SECRET", "")',
        '    val f = System.getenv("API_SECRET")',
        "}",
      ].join("\n"),
    });
    const ktRes = lintPolyglotOwner(ktDir, "kotlin");
    expect(ktRes.issues.filter((i) => i.rule === "kotlin/secrets").length).toBe(3);
  });
});

describe("checkPolyglotTestFiles on Solidity", () => {
  const SPEC_MD = [
    "# Counter",
    "",
    "## Story: Increment",
    "",
    "Users can increment.",
    "",
    "### Non-negative",
    "",
    "```quint",
    "module counter {",
    "  var count: int",
    "  action init = count' = 0",
    "  action inc = count' = count + 1",
    "  val nonNeg = count >= 0",
    "}",
    "```",
    "",
  ].join("\n");

  it("flags dangling citations, uncited tests, gen-only tautological tests, and driver oracle imports", () => {
    const dir = makeProject("vs-poly-check-", {
      "vibestack.json": JSON.stringify({ defaults: { lang: "solidity" } }),
      "spec/index.md": SPEC_MD,
      "src/Counter.sol": "// " + fixtureCitation("spec/index.md", "Story: Missing Story") + "\ncontract Counter {}",
      "test/drivers/counter.sol": 'import "../../gen/Counter.sol";',
      "test/Counter.t.sol": 'import "../gen/Counter.sol";\nfunction testUncited() public {}',
    });
    const specs = readSpecs(dir);
    const ownerCfg = ownerConfigFor(dir, "");
    const res = checkPolyglotTestFiles(dir, "", specs, ownerCfg);

    expect(res.citations.length).toBeGreaterThan(0);
    const summaries = res.problems.map((p) => p[2]);
    expect(summaries.some((s) => s.includes("citations name no story or rule"))).toBe(true);
    expect(summaries.some((s) => s.includes("driver imports gen/ oracle"))).toBe(true);
    expect(summaries.some((s) => s.includes("touch only generated code"))).toBe(true);
    expect(summaries.some((s) => s.includes("cite no story or rule"))).toBe(true);
  });

  it("passes a cited Solidity test reaching the app with a generated interface driver", () => {
    const dir = makeProject("vs-poly-check-sol-", {
      "vibestack.json": JSON.stringify({ defaults: { lang: "solidity" } }),
      "spec/index.md": SPEC_MD,
      "src/Counter.sol": "contract Counter { function inc() public pure returns (uint) { return 1; } }",
      "test/drivers/counter.sol": 'import "../../src/gen/ICounter.sol";',
      "test/Counter.t.sol": [
        'import "../src/Counter.sol";',
        "contract CounterTest {",
        "// " + fixtureCitation("spec/index.md", "Story: Increment"),
        "function testIncrement() public { assert(new Counter().inc() == 1); }",
        "}",
      ].join("\n"),
    });
    const specs = readSpecs(dir);
    const ownerCfg = ownerConfigFor(dir, "");
    const res = checkPolyglotTestFiles(dir, "", specs, ownerCfg);

    expect(res.problems).toEqual([]);
    expect(res.notes).toEqual([]);
    expect(res.citations.length).toBe(1);
  });
});

describe("shelled() polyglot detection and conformance missing-driver reporting", () => {
  it("detects Solidity shells", () => {
    const solDir = makeProject("vs-shell-sol-", {
      "src/Vault.sol": "contract Vault is IVault, ReentrancyGuard {}\n",
    });
    expect([...shelled(solDir)]).toEqual(["vault"]);
  });

  it("flags polyglot shell missing configured driver instead of writing TS stub", async () => {
    const dir = makeProject("vs-shell-conform-sol-", {
      "vibestack.json": JSON.stringify({ defaults: { lang: "solidity" } }),
      "src/Counter.sol": "contract Counter is ICounter {}",
    });
    const machines = new Map<string, any>([
      ["counter", { model: { name: "counter", source: "spec/counter.md" }, domain: {}, found: {} }],
    ]);
    const wrote = new Map<string, string>();
    const owner = loadConfig(dir).rootOwner;
    const reports = await conformance(dir, machines, {}, async (_k, fn) => fn(), wrote, "normal", { owner });
    expect(reports.some(([ok, stage, msg]) => !ok && stage === "traces" && msg.includes("driver counter"))).toBe(true);
    expect(fs.existsSync(path.join(dir, "test/drivers/counter.ts"))).toBe(false);
  });
});

describe("ESLint fixes (machine/senders auth.ts & switch-exhaustiveness-check)", () => {
  it("allows both auth.ts and *.auth.ts in machine/senders and enables switch-exhaustiveness-check", () => {
    const cfg = machineRules(["**/*.ts"], "/repo");
    const sendersRule = (cfg.plugins as any).machine.rules.senders;
    const checkFile = (filename: string) => {
      const reported: string[] = [];
      const visitors = sendersRule.create({
        cwd: "/repo",
        filename,
        report: ({ message }: { message: string }) => reported.push(message),
      });
      visitors.ImportDeclaration?.({
        source: { value: "../gen/_machine.ts" },
        specifiers: [{ type: "ImportSpecifier", imported: { name: "authenticated" }, local: { name: "authenticated" } }],
      });
      return reported;
    };

    expect(checkFile("/repo/src/auth.ts")).toEqual([]);
    expect(checkFile("/repo/src/session.auth.ts")).toEqual([]);
    expect(checkFile("/repo/src/handler.ts").length).toBe(1);

    const flat = vibestackConfig({
      root: "/repo",
      plugins: { tseslint: { configs: { recommendedTypeChecked: [{ rules: {} }] } } },
    });
    const hasSwitchRule = flat.some(
      (entry) => (entry.rules as Record<string, unknown> | undefined)?.["@typescript-eslint/switch-exhaustiveness-check"] === "error",
    );
    expect(hasSwitchRule).toBe(true);
  });
});

const sampleCounterStore: PlainStoreModule = {
  initial: { count: 0 },
  admits: { inc: ["User"], dec: ["User"] },
  enabled(state: { count: number }, event: { type: string }, by?: string) {
    if (by !== "User") return false;
    if (event.type === "inc") return state.count < 5;
    if (event.type === "dec") return state.count > 0;
    return false;
  },
  step(state: { count: number }, event: { type: string }) {
    return { count: event.type === "inc" ? state.count + 1 : state.count - 1 };
  },
  inv(state: { count: number }) {
    return state.count >= 0 && state.count <= 5;
  },
  parseState(input: unknown) {
    if (!input || typeof input !== "object" || Array.isArray(input)) return undefined;
    const rec = input as Record<string, unknown>;
    if (Object.keys(rec).length !== 1 || typeof rec.count !== "number" || !Number.isInteger(rec.count)) return undefined;
    return { count: rec.count };
  },
  decodeState(input: unknown) {
    const parsed = this.parseState(input);
    return parsed === undefined ? { ok: false, error: { _tag: "NotAState", input } } : { ok: true, value: parsed };
  },
  parseEvent(input: unknown) {
    if (!input || typeof input !== "object" || Array.isArray(input)) return undefined;
    const rec = input as Record<string, unknown>;
    if (Object.keys(rec).length !== 1 || (rec.type !== "inc" && rec.type !== "dec")) return undefined;
    return { type: rec.type };
  },
  decodeEvent(input: unknown) {
    const parsed = this.parseEvent(input);
    return parsed === undefined ? { ok: false, error: { _tag: "NotAnEvent", input } } : { ok: true, value: parsed };
  },
  parseSender(input: unknown) {
    return input === "User" ? "User" : undefined;
  },
  decodeSender(input: unknown) {
    return input === "User" ? { ok: true, value: "User" } : { ok: false, error: { _tag: "NotASender", input } };
  },
  StandardSchemas: {
    State: {
      "~standard": {
        version: 1,
        vendor: "vibestack",
        validate(value: unknown) {
          const res = sampleCounterStore.decodeState(value);
          return res.ok ? { value: res.value } : { issues: [{ message: "Invalid State" }] };
        },
      },
    },
    Event: {
      "~standard": {
        version: 1,
        vendor: "vibestack",
        validate(value: unknown) {
          const res = sampleCounterStore.decodeEvent(value);
          return res.ok ? { value: res.value } : { issues: [{ message: "Invalid Event" }] };
        },
      },
    },
    Sender: {
      "~standard": {
        version: 1,
        vendor: "vibestack",
        validate(value: unknown) {
          const res = sampleCounterStore.decodeSender!(value);
          return res.ok ? { value: res.value } : { issues: [{ message: "Invalid Sender" }] };
        },
      },
    },
  },
};

describeStoreProperties("plain-properties sample counter store", sampleCounterStore, {
  runs: 40,
  seed: 1,
});

describe("generateTests discovers gen/*.store.ts without Effect imports", () => {
  it("emits .cache/generated/tests/gen/counter.store.test.ts using describeStoreProperties", async () => {
    const dir = makeProject("vs-gen-store-", {
      "package.json": JSON.stringify({ name: "plain-ts-app", type: "module" }),
      "gen/counter.store.ts": [
        "// GENERATED from spec/counter.md by vibestack/spec.ts. Do not edit.",
        "export const StandardSchemas = { Event: {}, State: {} } as const;",
      ].join("\n"),
    });
    const generated = await generateTests(dir);
    expect(generated.written).toContain("gen/counter.store.test.ts");
    const emitted = fs.readFileSync(path.join(dir, ".cache/generated/tests/gen/counter.store.test.ts"), "utf8");
    expect(emitted).toContain("describeStoreProperties");
    expect(emitted).not.toContain('from "effect"');
    expect(emitted).not.toContain("@effect/vitest");
  });
});


describe("native and web QA boundaries", () => {
  it("separates shared Gradle journeys, Swift filters, service clients and uncovered stories", async () => {
    const file = "src/test/kotlin/CounterTest.kt";
    const root = makeProject("vs-native-qa-", {
      "spec/index.md": "# Counter\n\n## Story: Add\n\nAdds.\n\n## Story: Sub\n\nSubtracts.\n",
      "build.gradle.kts": 'plugins { kotlin("jvm") }',
      "src/main/kotlin/Counter.kt": "package app\nimport okhttp3.OkHttpClient\nimport retrofit2.Retrofit\nclass Counter",
      [file]: [
        "package app", "import kotlin.test.Test", "class CounterTest {",
        "// " + fixtureCitation("spec/index.md", "Story: Add"),
        "@Test fun add() { check(Counter() is Counter) }",
        "// " + fixtureCitation("spec/index.md", "Story: Sub"),
        "@Test fun subtract() { check(Counter() is Counter) }",
        "// " + fixtureCitation("spec/index.md", "Story: Add"),
        "@org.junit.Ignore", "@Test fun disabled() { error(\"ignored\") }", "}",
      ].join("\n"),
    });
    const stories = discoverStories(root);
    const mapping = resolvePolyglotStoryTests(path.join(root, file), "gradle", stories, "spec");
    expect([...mapping!.entries()]).toEqual([
      [fixtureCitation("spec/index.md", "Story: Add"), ["app.CounterTest.add"]],
      [fixtureCitation("spec/index.md", "Story: Sub"), ["app.CounterTest.subtract"]],
    ]);
    const before = computeStoryFingerprint(root, stories[0]!).fingerprint;
    fs.appendFileSync(path.join(root, "build.gradle.kts"), "\nversion = \"2\"\n");
    expect(computeStoryFingerprint(root, stories[0]!).fingerprint).not.toBe(before);
    expect(auditExternalServices(root).httpClients.map((item) => item.service).sort()).toEqual(["okhttp3", "retrofit2"]);

    const ios = makeProject("vs-swift-qa-", {
      "vibestack.json": JSON.stringify({ defaults: { lang: "swift" } }),
      "Package.swift": "", "Sources/App.swift": "let session = URLSession.shared",
      "spec/index.md": "# Empty\n\n## Story: Uncovered\n\nNo tests.\n",
    });
    expect(auditExternalServices(ios).httpClients.map((item) => item.service)).toEqual(["URLSession"]);
    expect(buildSwiftTestFilter(["CounterTests.testInc"])).toBe("CounterTests.testInc");
    expect(buildSwiftTestFilter(["CounterTests.testInc", "CounterTests.testDec"])).toBe(
      "(?:^|[./])(CounterTests[./]testInc|CounterTests[./]testDec)$",
    );
    let output = "";
    expect(await runQaCommand(["run"], ios, { stdout: (text) => { output += text; } })).toBe(0);
    expect(output).toContain("skipped test execution");
    expect(output).not.toContain("skipped Vitest");
  });

  it("rejects a skip after setup without discarding the passing sibling in the same file", async () => {
    const root = makeProject("vs-web-qa-", {
      "package.json": JSON.stringify({ name: "web", type: "module" }),
      "spec/index.md": "# App\n\n## Story: Offline\n\nUnavailable.\n\n## Story: Online\n\nAvailable.\n",
      "src/app.ts": "export function ready() { return true; }",
      "test/app.test.ts": [
        'import { it, expect } from "vitest";',
        'import { ready } from "../src/app.ts";',
        "// " + fixtureCitation("spec/index.md", "Story: Offline"),
        'it("offline", (ctx) => { expect(ready()).toBe(true); ctx.skip("offline"); });',
        "// " + fixtureCitation("spec/index.md", "Story: Online"),
        'it("online", (ctx) => { if (!ready()) ctx.skip("offline"); expect(ready()).toBe(true); });',
      ].join("\n"),
    });
    let output = "";
    const code = await runQaCommand(["run", "--json"], root, { stdout: (text) => { output += text; } });
    const report = JSON.parse(output) as { recorded: { storyId: string; status: string }[] };
    expect(code).toBe(1);
    expect(report.recorded).toMatchObject([
      { storyId: fixtureCitation("spec/index.md", "Story: Offline"), status: "fail", note: expect.stringContaining("no non-skipped assertions") },
      { storyId: fixtureCitation("spec/index.md", "Story: Online"), status: "pass" },
    ]);
  }, 60_000);
});
