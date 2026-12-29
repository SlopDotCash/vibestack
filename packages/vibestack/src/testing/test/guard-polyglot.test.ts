import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { decide, ownedReason, shellDeletes, shellWrites, simple } from "../../guard.ts";

const scratchRoots: string[] = [];

function makeRepo(prefix: string, entries: Record<string, string>): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  scratchRoots.push(root);
  Object.entries(entries).forEach(([relPath, body]) => {
    const full = path.join(root, relPath);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, body, "utf8");
  });
  return root;
}

const editVerdict = (cwd: string, filePath: string, oldString: string, newString: string) =>
  decide({ tool: "Edit", cwd, filePath, edits: [{ oldString, newString }] }).kind;

afterAll(() => {
  scratchRoots.forEach((root) => fs.rmSync(root, { recursive: true, force: true }));
});

describe("guard.ts polyglot gen/ and non-git root protection", () => {
  it("guards gen/ across Solidity, Swift, Kotlin without package.json or .git", () => {
    const solidity = makeRepo("vs-guard-evm-", {
      "foundry.toml": "[profile.default]\nsrc = 'src'\n",
      "src/gen/IVault.sol": "interface IVault {}\n",
      "test/gen/ConformanceBase.t.sol": "contract ConformanceBase {}\n",
      "src/Vault.sol": "contract Vault {}\n",
    });
    expect(decide({ tool: "Edit", cwd: solidity, filePath: "src/gen/IVault.sol" }).kind).toBe("deny");
    expect(decide({ tool: "Edit", cwd: solidity, filePath: "test/gen/ConformanceBase.t.sol" }).kind).toBe("deny");
    expect(decide({ tool: "Edit", cwd: solidity, filePath: "src/Vault.sol" }).kind).toBe("allow");

    const swift = makeRepo("vs-guard-swift-", {
      "Package.swift": "// swift-tools-version: 6.0\n",
      "spec/lock.json": "{}\n",
      "gen/CounterBridge.swift": "struct Counter {}\n",
      "Sources/App.swift": "struct App {}\n",
    });
    expect(decide({ tool: "Edit", cwd: swift, filePath: "gen/CounterBridge.swift" }).kind).toBe("deny");
    expect(ownedReason(path.join(swift, "gen/CounterBridge.swift"))).toBeDefined();
    expect(decide({ tool: "Bash", cwd: swift, command: "echo '// edit' > gen/CounterBridge.swift" }).kind).toBe("deny");
    expect(decide({ tool: "Bash", cwd: swift, command: "sed -i '' 's/Counter/Game/' gen/CounterBridge.swift" }).kind).toBe("deny");
    expect(decide({ tool: "Bash", cwd: swift, command: "ruby -pi -e 'gsub(/Counter/,\"Game\")' gen/CounterBridge.swift" }).kind).toBe("deny");
    expect(decide({ tool: "Bash", cwd: swift, command: "ruby -i.bak -pe '$_ = upcase' gen/CounterBridge.swift" }).kind).toBe("deny");
    expect(decide({ tool: "Bash", cwd: swift, command: "ruby -i fix.rb gen/CounterBridge.swift" }).kind).toBe("deny");
    expect(decide({ tool: "Bash", cwd: swift, command: "ruby -ri json -e 'puts 1' gen/CounterBridge.swift" }).kind).toBe("allow");
    expect(decide({ tool: "Bash", cwd: swift, command: "ruby -e 'puts 1' gen/CounterBridge.swift" }).kind).toBe("allow");
    expect(decide({ tool: "Write", cwd: swift, filePath: "gen/CounterBridge.swift", content: "" }).kind).toBe("deny");
    expect(decide({ tool: "Write", cwd: swift, filePath: "NOTES.md" }).kind).toBe("deny");
    expect(decide({ tool: "Write", cwd: swift, filePath: "spec/lock.json" }).kind).toBe("deny");
    expect(decide({ tool: "Edit", cwd: swift, filePath: "Sources/App.swift" }).kind).toBe("allow");

    const kotlin = makeRepo("vs-guard-kt-", {
      "build.gradle.kts": "plugins {}\n",
      "gen/CounterBridge.kt": "class Counter\n",
      "src/main/kotlin/App.kt": "class App\n",
    });
    expect(decide({ tool: "Edit", cwd: kotlin, filePath: "gen/CounterBridge.kt" }).kind).toBe("deny");
    expect(decide({ tool: "Edit", cwd: kotlin, filePath: "src/main/kotlin/App.kt" }).kind).toBe("allow");

    const tsWithSrcGen = makeRepo("vs-guard-ts-srcgen-", {
      "vibestack.json": '{"defaults":{"lang":"ts"}}\n',
      "package.json": "{}\n",
      "src/gen/emitter.ts": "export const x = 1;\n",
      "test/fixtures/Package.swift": "// swift-tools-version: 5.9\n",
      "test/fixtures/gen/Counter.swift": "struct Counter {}\n",
    });
    expect(decide({ tool: "Edit", cwd: tsWithSrcGen, filePath: "src/gen/emitter.ts" }).kind).toBe("allow");
    expect(decide({ tool: "Edit", cwd: tsWithSrcGen, filePath: "test/fixtures/gen/Counter.swift" }).kind).toBe("allow");
  });
});

describe("guard.ts polyglot test deletion and evidence protection", () => {
  it("asks before deleting polyglot test files or mutating/deleting traces under tests/ and Tests/", () => {
    const repo = makeRepo("vs-guard-tests-", {
      "vibestack.json": '{"defaults":{"lang":"solidity"}}\n',
      "src/Vault.sol": "contract Vault {}\n",
      "src/Vault.t.sol": "contract VaultTest {}\n",
      "Sources/App.swift": "struct App {}\n",
      "Sources/AppTests.swift": "final class AppTests {}\n",
      "Tests/AppTests/CounterTests.swift": "final class CounterTests {}\n",
      "src/App.kt": "class App\n",
      "src/CounterTest.kt": "class CounterTest\n",
      "androidTest/Instrumented.kt": "class Instrumented\n",
      "tests/traces/run.json": "{}\n",
      "Tests/counterexamples/fail.json": "{}\n",
      "tests/__traces__/bombadil/run.json": "{}\n",
    });

    const move = "mv src/CounterTest.kt src/Counter.kt";
    expect(simple(["env", "MODE=test", "/bin/mv", "src/CounterTest.kt", "src/Counter.kt"])).toEqual(move.split(" "));
    expect(shellDeletes(move, repo)).toEqual([path.join(repo, "src/CounterTest.kt")]);
    expect(shellWrites(move, repo)).toEqual([path.join(repo, "src/Counter.kt")]);
    expect(decide({ tool: "Bash", cwd: repo, command: move }).kind).toBe("ask");
    const del = (file: string) => decide({ tool: "Bash", cwd: repo, command: `rm ${file}` }).kind;
    expect(del("src/Vault.t.sol")).toBe("ask");
    expect(del("Sources/AppTests.swift")).toBe("ask");
    expect(del("Tests/AppTests/CounterTests.swift")).toBe("ask");
    expect(del("src/CounterTest.kt")).toBe("ask");
    expect(del("androidTest/Instrumented.kt")).toBe("ask");

    expect(del("src/Vault.sol")).toBe("allow");
    expect(del("Sources/App.swift")).toBe("allow");
    expect(del("src/App.kt")).toBe("allow");

    expect(del("tests/traces/run.json")).toBe("ask");
    expect(del("Tests/counterexamples/fail.json")).toBe("ask");
    expect(del("tests/__traces__/bombadil/run.json")).toBe("ask");
    expect(decide({ tool: "Edit", cwd: repo, filePath: "tests/traces/run.json" }).kind).toBe("ask");
    expect(decide({ tool: "Edit", cwd: repo, filePath: "Tests/counterexamples/fail.json" }).kind).toBe("ask");
  });
});

describe("guard.ts polyglot lint and stage config anti-weakening", () => {
  it("asks when Solidity, Swift, Kotlin, and vibestack.json configs are weakened", () => {
    const repo = makeRepo("vs-guard-polycfg-", {
      "foundry.toml": [
        "[profile.default]",
        "fuzz_runs = 1000",
        "fail_on_revert = true",
        "ffi = false",
      ].join("\n"),
      ".swiftlint.yml": [
        "strict: true",
        "opt_in_rules:",
        "  - force_unwrapping",
        "disabled_rules: []",
      ].join("\n"),
      "detekt.yml": [
        "build:",
        "  maxIssues: 0",
        "complexity:",
        "  LongMethod:",
        "    active: true",
        "    threshold: 250",
      ].join("\n"),
      "vibestack.json": JSON.stringify({
        defaults: { lang: "solidity", stages: { types: "forge" } },
        spec: { owners: { core: { dir: ".", lang: "solidity", verify: "custom", verifyCommand: "forge test", stages: { tests: "forge" } } } },
      }, null, 2),
    });

    const edit = (filePath: string, oldString: string, newString: string) => editVerdict(repo, filePath, oldString, newString);

    expect(edit("foundry.toml", "fuzz_runs = 1000", "fuzz_runs = 10")).toBe("ask");
    expect(edit("foundry.toml", "fail_on_revert = true", "fail_on_revert = false")).toBe("ask");
    expect(edit("foundry.toml", "ffi = false", "ffi = true")).toBe("ask");
    expect(edit("foundry.toml", "fuzz_runs = 1000", "fuzz_runs = 2000")).toBe("allow");

    expect(edit(".swiftlint.yml", "strict: true", "strict: false")).toBe("ask");
    expect(edit(".swiftlint.yml", "disabled_rules: []", "disabled_rules: [force_try]")).toBe("ask");
    expect(edit(".swiftlint.yml", "  - force_unwrapping", "")).toBe("ask");

    expect(edit("detekt.yml", "active: true", "active: false")).toBe("ask");
    expect(edit("detekt.yml", "maxIssues: 0", "maxIssues: 10")).toBe("ask");
    expect(edit("detekt.yml", "threshold: 250", "threshold: 400")).toBe("ask");
    expect(edit("detekt.yml", "threshold: 250", "threshold: 200")).toBe("allow");

    expect(edit("vibestack.json", '"types": "forge"', '"types": "skip"')).toBe("ask");
    expect(edit("vibestack.json", '"tests": "forge"', '"tests": "skip"')).toBe("ask");
    expect(edit("vibestack.json", '"verify": "custom"', '"verify": "none"')).toBe("ask");
    expect(edit("vibestack.json", '"dir": "."', '"dir": "contracts/core"')).toBe("allow");
  });
});
