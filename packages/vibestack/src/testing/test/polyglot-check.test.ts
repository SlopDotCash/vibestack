import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ownerConfigFor } from "../../config.ts";
import { readSpecs } from "../../parse.ts";
import { createTempTracker } from "../../targets/test/_helpers.ts";
import { checkPolyglotTestFiles, polyglotTestCitationLines, polyglotTestNames } from "../check.ts";

const cite = (spec: string, heading: string): string => `${spec}, "${heading}"`;
const temps = createTempTracker();

function makeProject(files: Record<string, string>): string {
  const dir = temps.makeTempDir("vibestack-testing-polyglot-");
  for (const [rel, content] of Object.entries(files)) {
    const filePath = path.join(dir, rel);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content, "utf8");
  }
  return dir;
}

function inspectProject(root: string) {
  const result = checkPolyglotTestFiles(root, "", readSpecs(root), ownerConfigFor(root, ""));
  return { ...result, details: result.problems.map((issue) => issue[3]).join("\n") };
}

afterEach(() => temps.cleanup());

const SPEC_INDEX = [
  "# Vaultbound",
  "",
  "## Story: Move player",
  "",
  "The player moves across the grid.",
].join("\n");

describe("checkPolyglotTestFiles on supported owners", () => {
  const link = "// " + cite("spec/index.md", "Story: Move player");
  const kotlin = {
    "spec/index.md": SPEC_INDEX,
    "build.gradle.kts": 'plugins { kotlin("jvm") }',
    "src/main/kotlin/Game.kt": "package app\nclass Game { fun move() = 1 }",
  };
  const test = "src/test/kotlin/GameTest.kt";

  it("attributes only active journeys to their citations and invalidates static analysis after edits", () => {
    const root = makeProject({
      ...kotlin,
      [test]: [
        "package app", "import kotlin.test.Test", "class GameTest {",
        link, "@Test fun move() {", '    val text = "}"', "    check(Game().move() == 1)", "}",
        link, "@org.junit.Ignore", "@Test fun disabled() { error(0) }",
        "@Test fun uncited() { check(Game().move() == 0) }", "}",
        link, "fun helper() = true",
      ].join("\n"),
    });
    const file = path.join(root, test);
    const specs = readSpecs(root);
    const owner = ownerConfigFor(root, "");
    const inspect = () => checkPolyglotTestFiles(root, "", specs, owner);
    const first = inspect();
    expect(inspect()).toBe(first);
    const details = first.problems.map((p) => p[3]).join("\n");
    for (const line of [11, 12]) expect(details).toContain(test + ":" + line);
    expect(details).not.toContain(test + ":5");
    expect(polyglotTestNames(file, "spec")).toEqual(new Map([[4, ["app.GameTest.move"]]]));
    expect([...polyglotTestCitationLines(file, test, "spec")]).toEqual([4]);
    fs.writeFileSync(file, ["package app", "import kotlin.test.Test", "class GameTest {", link,
      "@Test fun repaired() { check(Game().move() == 1) }", "}"].join("\n"));
    expect(inspect()).not.toBe(first);
    expect(inspect().problems).toEqual([]);
    expect(polyglotTestNames(file, "spec")).toEqual(new Map([[4, ["app.GameTest.repaired"]]]));
  });

  it("distinguishes an emitted Foundry replay from handwritten or changed tests at the same path", () => {
    const file = "test/gen/VaultReplay.t.sol";
    const replay = [
      'import { IVault } from "../../src/gen/IVault.sol";',
      "contract VaultReplayTest {",
      "    function test_replayQuintTraces() public { require(true); }",
      "}",
    ].join("\n");
    const root = makeProject({
      "spec/index.md": SPEC_INDEX,
      "foundry.toml": "[profile.default]",
      "vibestack.json": JSON.stringify({ defaults: { lang: "solidity" } }),
      [file]: replay,
    });
    const specs = readSpecs(root);
    const owner = ownerConfigFor(root, "");
    const abs = path.join(root, file);
    const staged = new Map([[abs, replay]]);
    const inspect = () => checkPolyglotTestFiles(root, "", specs, owner, staged);
    expect(inspectProject(root).details).toContain(file + ": imports nothing but gen/");
    expect(inspect().problems).toEqual([]);
    expect(inspect().citations).toEqual([]);
    fs.writeFileSync(path.join(root, "test/gen/OtherReplay.t.sol"), replay);
    expect(inspect().problems.map((row) => row[3]).join("\n")).toContain("OtherReplay.t.sol");
    fs.writeFileSync(abs, replay.replace("true", "1==1"));
    expect(inspect().problems.map((row) => row[3]).join("\n")).toContain(file + ":3");
  });

  it("excludes generated-only tests and drivers from active Swift evidence", () => {
    const file = "Tests/GameTests.swift";
    const driver = "test/drivers/game.swift";
    const root = makeProject({
      "spec/index.md": SPEC_INDEX,
      "Package.swift": "// swift-tools-version: 5.9\n",
      "Sources/Game.swift": "public func move() -> Int { 1 }",
      [file]: ["import XCTest", "import GameGen", link, "func testMove() { XCTAssertEqual(initial(), 0) }"].join("\n"),
      [driver]: [link, "func testOracle() { gen.step() }"].join("\n"),
    });
    const result = inspectProject(root);
    expect(result.details).toContain(file + ": imports nothing but gen/");
    expect(result.details).toContain(driver + ":2: references gen oracle");
    expect(result.notes).toHaveLength(1);
    for (const rel of [file, driver]) expect([...polyglotTestCitationLines(path.join(root, rel), rel, "spec")]).toEqual([]);
    fs.writeFileSync(path.join(root, driver), "import Game\n");
    fs.writeFileSync(path.join(root, file), ["import XCTest", "import Game", link, "func testMove() { XCTAssertEqual(move(), 1) }"].join("\n"));
    expect(inspectProject(root)).toMatchObject({ problems: [], notes: [] });
  });

  it("checks configured drivers outside test directories and follows runtime aliases without charging type imports", () => {
    const root = makeProject({
      ...kotlin,
      "vibestack.json": JSON.stringify({
        defaults: { lang: "kotlin" },
        drivers: { game: "pnpm run play", data: { command: "node adapter.ts", cwd: "src" } },
      }),
      "package.json": JSON.stringify({ scripts: { play: "node src/bridge.ts" } }),
      "src/bridge.ts": [
        'import type { State } from "../gen/game.ts";',
        'import {', '  step as next,', '} from "../gen/game.ts";',
        'import * as oracle from "../gen/game.ts";',
        'const name = "../gen/" + "game.ts";',
        'void import(name);',
      ].join("\n"),
      "src/client.ts": 'import { initial } from "../gen/game.ts";',
      "src/adapter.ts": 'export { initial } from "../gen/game.ts";',
    });
    const { problems, details } = inspectProject(root);
    expect(problems).toHaveLength(1);
    for (const line of [2, 5, 7]) expect(details).toContain("src/bridge.ts:" + line + ":");
    expect(details).toContain("src/adapter.ts:1:");
    expect(details).not.toContain("src/bridge.ts:1:");
    expect(details).not.toContain("src/client.ts");
  });
});
