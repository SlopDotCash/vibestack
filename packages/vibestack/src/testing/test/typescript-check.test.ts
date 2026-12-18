import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { readSpecs } from "../../parse.ts";
import { createTempTracker } from "../../targets/test/_helpers.ts";
import { fileCitations } from "../../util.ts";
import { forwardedVitest, tests, typeScriptTestCitations } from "../check.ts";

const temps = createTempTracker();
const story = 'spec/index.md, "Story: Greet"';
const cite = `// ${story}`;

afterEach(() => temps.cleanup());

const citationLines = (abs: string, file: string, specDir: string) =>
  typeScriptTestCitations(abs, file, specDir).map(({ at }) => Number(at.slice(at.lastIndexOf(":") + 1))).sort((a, b) => a - b);

function project(lines: string[], file = "test/greet.test.ts") {
  const root = temps.makeTempDir("vibestack-testing-typescript-");
  const abs = path.join(root, file);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.mkdirSync(path.join(root, "spec"));
  fs.mkdirSync(path.join(root, "src"), { recursive: true });
  fs.writeFileSync(path.join(root, "package.json"), JSON.stringify({ type: "module" }));
  fs.writeFileSync(path.join(root, "spec/index.md"), "# App\n\n## Story: Greet\n\nSay hello by name.\n");
  fs.writeFileSync(path.join(root, "src/greet.ts"), 'export const greet = (name: string) => "Hello " + name;\n');
  fs.writeFileSync(abs, lines.join("\n"));
  const evidence = () => citationLines(abs, file, "spec");
  const check = () => tests(root, "", readSpecs(root), (_key, run) => run(), "normal", true, false);
  return { evidence, check, abs };
}

describe("TypeScript test evidence", () => {
  it("shares only an exact pnpm forward with an active Vitest owner and keeps root diagnostics", async () => {
    const { abs } = project(['it("missing citation", () => greet("Ada"));']);
    const root = path.dirname(path.dirname(abs));
    const app = path.join(root, "apps/app");
    fs.mkdirSync(app, { recursive: true });
    fs.writeFileSync(path.join(root, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n");
    fs.writeFileSync(path.join(root, "pnpm-workspace.yaml"), "packages:\n  - apps/*\n");
    const configure = (extra: Record<string, string> = {}, child: Record<string, string> = {}) => {
      fs.writeFileSync(path.join(root, "package.json"), JSON.stringify({
        packageManager: "pnpm@10.24.0", scripts: { test: "pnpm --filter @demo/app test", ...extra },
      }));
      fs.writeFileSync(path.join(app, "package.json"), JSON.stringify({
        name: "@demo/app", scripts: { test: "vitest run", ...child },
      }));
    };
    const runsVitest = (dir: string) => dir === "apps/app/";
    configure();
    const rows = await tests(root, "", readSpecs(root), (_key, run) => run(), "normal", true, false, { runsVitest });
    expect(rows.some(([ok, , summary]) => ok && summary.includes("forwarded to apps/app"))).toBe(true);
    expect(rows.some(([ok, , summary]) => !ok && summary.includes("cite no story"))).toBe(true);
    expect(forwardedVitest(root, () => false)).toBeUndefined();
    configure({ pretest: "node prepare.mjs" });
    expect(forwardedVitest(root, runsVitest)).toBeUndefined();
    configure({}, { posttest: "node finish.mjs" });
    expect(forwardedVitest(root, runsVitest)).toBeUndefined();
    configure({ test: "pnpm --filter @demo/app test && node e2e.mjs" });
    expect(forwardedVitest(root, runsVitest)).toBeUndefined();
    configure({}, { test: "vitest run --project unit" });
    expect(forwardedVitest(root, runsVitest)).toBeUndefined();
  });

  it("reads JSX documentation citations without counting text rendered in the component", () => {
    const text = '/** ' + story + ' */\nexport const View = () => <div>' + story + '</div>;';
    expect(fileCitations("src/View.tsx", text)).toEqual([{ at: "src/View.tsx:1", spec: "spec/index.md", heading: "Story: Greet" }]);
  });

  it("invalidates cached static results when a rule moves between unchanged story headings", async () => {
    const { abs } = project(['// spec/index.md, "Story: Greet / Named"', 'it("greets", () => greet("Ada"));']);
    const root = path.dirname(path.dirname(abs));
    const keys: string[] = [];
    const check = async (before: string, after: string) => {
      fs.writeFileSync(path.join(root, "spec/index.md"), "# App\n\n## Story: Greet\n\n" + before + "## Story: Depart\n\n" + after);
      return tests(root, "", readSpecs(root), (key, run) => { keys.push(key); return run(); }, "normal", false, false);
    };
    const rule = "### Named\n\nUse the given name.\n\n";
    expect((await check(rule, "")).some((row) => !row[0] && row[2].includes("citations name no"))).toBe(false);
    expect((await check("", rule)).some((row) => !row[0] && row[2].includes("citations name no"))).toBe(true);
    expect(keys[0]).not.toBe(keys[1]);
  });

  it("binds a citation to its test, suite or file, excluding disabled registrations, helpers and empty callbacks", async () => {
    const { check, evidence } = project([
      'import { it as scenario, describe as group } from "vitest";',
      'import * as v from "vitest";',
      'import { greet } from "../src/greet.ts";',
      cite,
      'const unused = () => greet("helper");',
      cite,
      'group.skip("disabled", () => {',
      cite,
      '  scenario("first", () => greet("Ada"));',
      '});',
      cite,
      'group("active", () => {',
      cite,
      '  scenario.todo("later");',
      cite,
      '  v["test"].skipIf(true)("disabled", () => greet("Ada"));',
      cite,
      '  v.it.runIf(false)("disabled", () => greet("Ada"));',
      cite,
      '  v.it("empty", () => { /* nothing */ });',
      cite,
      '  v.test("missing", function () {});',
      cite,
      '  scenario.each(["Ada"])("greets %s", (s) => greet(s));',
      '});',
      cite,
    ]);
    expect(evidence()).toEqual([11, 23]);
    const failures = (await check()).filter(([ok]) => !ok);
    expect(failures).toHaveLength(1);
    expect(failures[0][2]).toContain("2 tests have no body");
    expect(failures[0][3]).toContain("test/greet.test.ts:20");
    expect(failures[0][3]).toContain("test/greet.test.ts:22");
  });

  it("does not let a nested suite cover its siblings, or a fixture string impersonate a citation", async () => {
    const { evidence, check } = project([
      'import { describe, expect, it } from "vitest";',
      'import { greet } from "../src/greet.ts";',
      'describe("outer", () => {',
      cite,
      '  describe("inner", () => { it("active", () => expect(greet("Ada")).toContain("Ada")); });',
      `  it("uncited", () => expect(greet('${story}')).toContain("Hello"));`,
      `  it('title (${story})', () => expect(greet("Ada")).toContain("Ada"));`,
      '});',
    ], "src/greet.spec.ts");
    expect(evidence()).toEqual([4, 7]);
    const failures = (await check()).filter(([ok]) => !ok);
    expect(failures).toHaveLength(1);
    expect(failures[0][2]).toContain("1 tests cite no story or rule");
    expect(failures[0][3]).toContain("src/greet.spec.ts:6");
  });

  it("keeps VibeLang layer citations and JSX file citations while ignoring string examples", () => {
    expect(project([
      'import { layer } from "@effect/vitest"',
      'import { api, greet } from "../src/greeter.vibe"',
      cite,
      'layer(api)((it) => {',
      '  it.effect("works", () => effect { try greet() })',
      '})',
    ], "test/greet.test.vibe").evidence()).toEqual([3]);

    const file = "test/greet.browser.test.tsx";
    const lines = [
      cite,
      'import { it } from "vitest";',
      'import { greet } from "../src/greet.ts";',
      `it("greets", () => <p>{greet('Ada')} {"other"} {'${story}'}</p>);`,
    ];
    expect(project(lines, file).evidence()).toEqual([1]);
    expect(fileCitations(file, lines.join("\n")).map((c) => c.at)).toEqual([file + ":1"]);
  });

  it("tracks generated dynamic imports and local helpers, ignoring property names that look like app imports", async () => {
    const { check, evidence } = project([
      'import { it, expect } from "vitest"; import { greet } from "../src/greet.ts";',
      'import { initial } from "../gen/greeter.ts";',
      'const model = () => import("../gen/greeter.ts");',
      cite,
      'it("dynamic", async () => expect((await model()).initial).toBeDefined());',
      cite,
      'it("commonjs", () => expect(require("../gen/greeter.js")).toBeDefined());',
      cite,
      'it("object key", () => expect({ greet: initial }).toBeDefined());',
      cite,
      'it("property", () => expect(initial.greet).toBeDefined());',
      cite,
      'it("shell", () => expect(greet(initial.name)).toContain(initial.name));',
    ]);
    expect(evidence()).toEqual([12]);
    const failures = (await check()).filter(([ok]) => !ok);
    expect(failures).toHaveLength(1);
    expect(failures[0][2]).toContain("4 tests touch only generated code");
  });

  it("keeps aliased and namespaced title citations separate even on one physical line", () => {
    const file = "test/greet.test.ts";
    const quoted = '"Funded by" lists finalized deposits';
    const lines = [
      'import { it as scenario } from "vitest";',
      'import * as v from "vitest";',
      'import { greet } from "../src/greet.ts";',
      `scenario.skip('future (spec/index.md, "Story: Later")', () => greet("Bob")); v.test('now (${story})', () => greet("Ada"));`,
      `scenario('funds (spec/quoted.md, "${quoted}")', () => greet("Bob"));`,
    ];
    const { abs } = project(lines, file);
    expect(fileCitations(file, lines.join("\n")).map((row) => row.heading)).toEqual(["Story: Later", "Story: Greet", quoted]);
    expect(typeScriptTestCitations(abs, file, "spec").map((row) => row.heading)).toEqual(["Story: Greet", quoted]);
  });

  it("excludes disabled options and inert callback bodies while keeping typed table tests", async () => {
    const { check, evidence } = project([
      'import { describe, it } from "vitest";',
      'import { greet } from "../src/greet.ts";',
      cite,
      'it("skip", { skip: true }, () => greet("Ada"));',
      cite,
      'describe("later", { todo: true }, () => { it("also skipped", () => greet("Ada")); });',
      cite,
      'it.each([])("nothing", () => greet("Ada"));',
      cite,
      'it("placeholder", () => true);',
      cite,
      'it("soon", function () { return; });',
      cite,
      'it("missing", { timeout: 10 });',
      cite,
      'it.each<string>(["Ada"])("greets %s", (name) => greet(name));',
    ]);
    expect(evidence()).toEqual([15]);
    expect((await check()).find(([ok]) => !ok)?.[2]).toContain("3 tests have no body");
  });

  it("tracks extended Vitest fixtures and scoped Effect layer aliases through titles and skip modifiers", () => {
    const fixture = project([
      'import { test as base } from "vitest";',
      'import { greet } from "../src/greet.ts";',
      'const scenario = base.extend<{ name: string }>({ name: "Ada" });',
      `scenario.skip('later (${story})', ({ name }) => greet(name));`,
      `scenario('now (${story})', ({ name }) => greet(name));`,
    ]);
    expect(fixture.evidence()).toEqual([5]);
    expect(project([
      'import * as fixtures from "vitest";',
      'const scenario = fixtures.test.extend({ name: "Ada" });',
      cite,
      'scenario("greets", ({ name }) => greet(name));',
    ]).evidence()).toEqual([3]);
    expect(project([
      'import { layer } from "@effect/vitest"',
      'import { api, greet } from "../src/greeter.vibe"',
      'layer(api)((journey) => {',
      cite,
      '  journey.effect("works", () => effect { try greet() })',
      '})',
      cite,
      'journey("unrelated", () => greet())',
    ], "test/greet.test.vibe").evidence()).toEqual([4]);
  });

  it("excludes typed empty tables, quoted disabled options and literal conditional skips", () => {
    const { evidence } = project([
      'import { it } from "vitest";',
      'import { greet } from "../src/greet.ts";',
      cite,
      'it.each<string>([])("nobody", (name) => greet(name));',
      cite,
      'it.for([] as const)("no rows", () => greet("Ada"));',
      cite,
      'it("later", { "skip": (true) }, () => greet("Ada"));',
      cite,
      'it.runIf((false))("off", () => greet("Ada"));',
      cite,
      'it.skipIf(!false)("disabled", () => greet("Ada"));',
      cite,
      'it.each<string>(["Ada"])("enabled", (name) => greet(name));',
    ]);
    expect(evidence()).toEqual([13]);
  });

  it("does not count registrations in unused callbacks and unreachable branches", () => {
    const { evidence } = project([
      'import { it } from "vitest";',
      'import { greet } from "../src/greet.ts";',
      'function unused() {',
      cite,
      '  it("never registered", () => greet("Ada"));',
      '}',
      'const later = () => {',
      cite,
      '  it("deferred", () => greet("Bob"));',
      '};',
      'if (false) {',
      cite,
      '  it("unreachable", () => greet("Ada"));',
      '}',
      'function register() {',
      cite,
      '  it("runs", () => greet("Grace"));',
      '}',
      'register();',
      cite,
      'if (false) it("disabled", () => greet("Ada"));',
      cite,
      'false && it("unreachable", () => greet("Bob"));',
      cite,
      'true || it("dead", () => greet("Grace"));',
      'if (true) {} else {',
      cite,
      '  it("unreachable fallback", () => greet("Ada"));',
      '}',
      cite,
      'if (ready) it("conditional", () => greet("Ada"));',
      cite,
      'if (false) it.each`a | b\n${1} | ${2}`("disabled $a", () => greet("Ada"));',
    ]);
    expect(evidence()).toEqual([16, 30]);
  });

  it("rejects inert named callbacks and unreachable work after return without rejecting real helpers", async () => {
    const { check, evidence } = project([
      'import { it } from "vitest";',
      'import { greet } from "../src/greet.ts";',
      'const empty = async () => {};',
      'function nothing() { return; }',
      'const active = () => greet("Ada");',
      cite,
      'it("empty arrow", empty);',
      cite,
      'it("empty declaration", nothing);',
      cite,
      'it("dead code", () => { return; greet("Grace"); });',
      cite,
      'it("no promise", () => Promise.resolve());',
      cite,
      'it("greets", active);',
    ]);
    expect(evidence()).toEqual([14]);
    expect((await check()).find(([ok]) => !ok)?.[2]).toContain("4 tests have no body");
  });

  it("does not count an aliased type-only import as a runtime path past gen", () => {
    const { evidence } = project([
      'import { it, expect } from "vitest";',
      'import { type Greeter as Shell } from "../src/greet.ts";',
      'import { initial } from "../gen/greeter.ts";',
      cite,
      'it("model", () => expect(initial as Shell).toBeDefined());',
    ]);
    expect(evidence()).toEqual([]);
  });

  it("only suggests consolidating tests in the same Vitest configuration", async () => {
    const { abs, check } = project([cite, 'import { it } from "vitest";', 'it("first", () => greet("Ada"));']);
    const dir = path.join(path.dirname(abs), "service");
    fs.mkdirSync(dir);
    fs.copyFileSync(abs, path.join(dir, "second.test.ts"));
    expect((await check()).some(([, , message]) => message.includes("consolidate"))).toBe(true);
    fs.writeFileSync(path.join(dir, "vitest.config.cts"), "export default {};");
    expect((await check()).some(([, , message]) => message.includes("consolidate"))).toBe(false);
  });

  it("uses a custom spec directory and drops stale evidence when a registered journey is disabled", () => {
    const file = "test/greet.test.ts";
    const active = `// docs/index.md, "Story: Greet"\nimport { greet } from "../src/greet.ts";\nit("greets", () => greet("Ada"));`;
    const { abs } = project([active], file);
    expect(citationLines(abs, file, "docs")).toEqual([1]);
    expect(citationLines(abs, file, "spec")).toEqual([]);
    fs.writeFileSync(abs, active.replace("it(", "it.skip("));
    expect(citationLines(abs, file, "docs")).toEqual([]);
  });

  it("allows driver protocol types and reports each runtime path to generated decisions", async () => {
    const file = "test/drivers/nested/greet.ts";
    const valid = [
      'import type { Driver } from "../../../gen/greeter.conformance.ts";',
      'export { type State } from "@model";',
      'import { greet } from "../../../src/greet.ts";',
      'export const observe = (name: string) => greet(name);',
    ];
    const { abs, check } = project(valid, file);
    const root = path.resolve(abs, "../../../..");
    fs.mkdirSync(path.join(root, "gen"));
    fs.writeFileSync(path.join(root, "gen/greeter.ts"), "export type State = string; export const initial = '';\n");
    fs.writeFileSync(path.join(root, "tsconfig.json"), JSON.stringify({ compilerOptions: { paths: { "@model": ["./gen/greeter.ts"] } } }));
    const violations = async () => (await check()).filter(([ok, , message]) => !ok && message.includes("driver imports gen/"));
    expect(await violations()).toEqual([]);
    fs.writeFileSync(abs, [...valid,
      'import { type State, initial as expected } from "@model";',
      'export * as oracle from "../../../gen/greeter.ts";',
      'const dir = "../../../" + "gen";',
      'export const load = () => import(`${dir}/greeter.ts`);',
    ].join("\n"));
    const rows = await violations();
    expect(rows).toHaveLength(1);
    expect(rows[0][3]?.trim().split(/\n\s*/)).toEqual([
      file + ":5: @model", file + ":6: ../../../gen/greeter.ts", file + ":8: ../../../gen/greeter.ts",
    ]);
    fs.writeFileSync(abs, valid.join("\n"));
    expect(await violations()).toEqual([]);
  });

  it("credits only reachable application helpers beside uncited, disabled and generated-only siblings", async () => {
    const { evidence, check } = project([
      'import { it, describe, expect } from "vitest";',
      'import { greet } from "../src/greet.ts";',
      'import * as model from "../gen/greeter.ts";',
      'const app = () => greet("Ada");',
      'const oracle = () => model.greet("Ada");',
      cite,
      'const unused = () => app();',
      'it("uncited", () => expect(app()).toContain("Ada"));',
      cite,
      'it("compared", () => expect(app()).toEqual(oracle()));',
      cite,
      'it("direct", () => expect(model.greet("Ada")).toContain("Ada"));',
      cite,
      'it("indirect", () => expect(oracle()).toContain("Ada"));',
      'describe.skip("disabled", () => {',
      cite,
      '  it("unreachable", () => expect(app()).toContain("Ada"));',
      '});',
      cite,
    ]);
    expect(evidence()).toEqual([9]);
    const failures = (await check()).filter(([ok]) => !ok);
    expect(failures).toHaveLength(2);
    const details = failures.map((row) => row[3]).join("\n");
    for (const line of [8, 12, 14]) expect(details).toContain("test/greet.test.ts:" + line);
    expect(details).not.toContain("test/greet.test.ts:10");
  });
});

describe("configured driver isolation", () => {
  it("checks only effective owner entrypoints, including package scripts, from the right working directory", async () => {
    const root = temps.makeTempDir("vs-ts-driver-");
    const write = (name: string, text: string) => {
      const file = path.join(root, name);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, text);
    };
    const configure = (cwd: string) => write("vibestack.json", JSON.stringify({ spec: { owners: { app: {
      dir: "apps/app", lang: "ts", drivers: {
        app: { command: 'MODE=observe pnpm exec node --import tsx "bridge file.ts" src/unused.ts', cwd },
        app__cart: "tsx src/cart.ts", repeated: "node ./src/cart.ts", ignored: "node -e 0 src/unused.ts",
        other: "node ../unrelated.ts", linked: "node src/link.ts", option: "node --input-type=module -e '0' src/unused.ts",
        loop: "pnpm run recurse", nonDriver: "echo src/unused.ts", alias: "node --run adapter",
      },
    } } } }));
    configure("tools");
    write("spec/app/index.md", "# App\n\n## Story: Save\n\nSave.\n");
    write("spec/app/cart.md", "# Cart\n\n## Story: Pay\n\nPay.\n");
    write("apps/app/package.json", JSON.stringify({ type: "module",
      imports: { "#oracle": { require: "./gen/app.ts", import: "./src/app.ts" } },
      scripts: {
        "driver:app": "node src/unused.ts", "driver:legacy": "pnpm run adapter", adapter: "node src/extra.cjs", recurse: "pnpm run recurse",
      },
    }));
    write("apps/app/tsconfig.json", JSON.stringify({ extends: "../../base.json" }));
    const alias = (name: string) => write("base.json", JSON.stringify({ compilerOptions: { paths: { "@model": ["./apps/app/" + name] } } }));
    alias("gen/app.ts");
    write("apps/app/gen/app.ts", "export const initial = 0;");
    write("apps/app/src/app.ts", "export const initial = 1;");
    write("apps/app/tools/bridge file.ts", 'export { initial } from "@model";');
    write("apps/app/src/cart.ts", 'import type { State } from "../gen/app.ts";\nimport { initial as result } from "../gen/app.ts";');
    write("apps/app/src/extra.cjs", 'const observe = require;\nobserve("#oracle");');
    const unrelated = 'import "../gen/app.ts";';
    write("apps/app/src/unused.ts", unrelated);
    write("apps/unrelated.ts", unrelated);
    write("apps/app/other/bridge file.ts", 'import "../src/app.ts";');
    const external = temps.makeTempDir("vs-outside-driver-");
    fs.writeFileSync(path.join(external, "entry.ts"), unrelated);
    fs.symlinkSync(path.join(external, "entry.ts"), path.join(root, "apps/app/src/link.ts"));
    const keys: string[] = [];
    const inspect = async () => {
      const rows = await tests(root, "apps/app/", readSpecs(root), (key, run) => { keys.push(key); return run(); }, "normal", false, false);
      expect(rows.some(([, , text]) => text.includes("no test or driver"))).toBe(false);
      return rows.filter(([ok]) => !ok).flatMap(([, , , detail]) => detail?.trim().split(/\n\s*/) ?? []);
    };
    const cart = "apps/app/src/cart.ts:2: ../gen/app.ts";
    const extra = "apps/app/src/extra.cjs:2: #oracle";
    const bridge = "apps/app/tools/bridge file.ts:1: @model";
    expect(await inspect()).toEqual([cart, extra, bridge]);
    configure("other");
    expect(await inspect()).toEqual([cart, extra]);
    configure("tools");
    alias("src/app.ts");
    expect(await inspect()).toEqual([cart, extra]);
    expect(new Set(keys).size).toBe(3);
    write("base.json", JSON.stringify({ compilerOptions: { paths: { "@model": ["./apps/app/src/app.ts", "./apps/app/gen/app.ts"] } } }));
    expect(await inspect()).toEqual([cart, extra]);
    fs.unlinkSync(path.join(root, "apps/app/src/app.ts"));
    expect(await inspect()).toEqual([cart, extra, bridge]);
  });

  it("tracks CommonJS runtime callers without mistaking shadowed names for a loader", async () => {
    const { check, abs } = project([
      'import { createRequire as factory } from "node:module";',
      'import type TypeOnly = require("../gen/app.ts");',
      'import values = require("../gen/app.ts");',
      'const load = factory(import.meta.url);',
      'load("../gen/app.ts");',
      'function safe(load: (s: string) => void) { load("../gen/app.ts"); }',
      'function shadow(require: (s: string) => void) { require("../gen/app.ts"); }',
      'const local = { require(value: string) { return value; } };',
      'local.require("../gen/app.ts");',
      'require("../gen/app.ts");',
      'module.require("../gen/app.ts");',
      'function scope(module: { require(x: string): void }) { module.require("../gen/app.ts"); }',
    ], "src/bridge.cts");
    const root = path.resolve(abs, "../..");
    fs.writeFileSync(path.join(root, "vibestack.json"), JSON.stringify({ defaults: { lang: "ts" }, drivers: { index: "node src/bridge.cts" } }));
    const rows = (await check()).filter(([ok]) => !ok);
    expect(rows).toHaveLength(1);
    expect(rows[0][3]?.trim().split(/\n\s*/)).toEqual([3, 5, 10, 11].map((line) => "src/bridge.cts:" + line + ": ../gen/app.ts"));
  });
});

it("checks the configured driver exactly once for custom TypeScript and native test commands", async () => {
  const { check } = await import("../../pipeline.ts");
  for (const targets of [["ts"], ["swift"], ["ts", "swift"]]) {
    const { abs } = project(['import { initial } from "../gen/index.ts";'], "src/bridge.ts");
    const root = path.resolve(abs, "../..");
    fs.writeFileSync(path.join(root, "package.json"), JSON.stringify({ type: "module", scripts: { test: "node -e 'process.exit(1)'" } }));
    fs.writeFileSync(path.join(root, "vibestack.json"), JSON.stringify({ spec: { owners: { app: {
      dir: ".", lang: targets[0], targets, drivers: { index: "node src/bridge.ts" }, stages: { tests: "custom" },
      testCommand: JSON.stringify(process.execPath) + " tests.cjs",
    } } } }));
    fs.writeFileSync(path.join(root, "tests.cjs"), 'require("node:fs").appendFileSync("calls", "x");');
    const run = () => check(root, "frozen", undefined, "normal", { only: ["tests"] });
    const rejected = await run();
    const violations = rejected.results.filter((r) => !r.ok && r.stage === "tests");
    expect(violations, JSON.stringify(rejected.results)).toHaveLength(1);
    expect(violations[0]?.detail).toContain("src/bridge.ts:1: ../gen/index.ts");
    fs.writeFileSync(abs, 'import type { State } from "../gen/index.ts";');
    const repaired = await run();
    expect(repaired.ok, JSON.stringify(repaired.results)).toBe(true);
    expect(fs.readFileSync(path.join(root, "calls"), "utf8")).toBe("xx");
  }
}, 60_000);
