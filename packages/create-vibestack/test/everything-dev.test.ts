import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { composeProject } from "../src/compose.ts";
import {
  BOS_ENV,
  bosInitArgs,
  type BosInitRunner,
  EVERYTHING_DEV_CLI_PIN,
  EverythingDevError,
  resolveBosInvocation,
  shellRelease,
} from "../src/everything-dev/bos-init.ts";
import { parseArgs } from "../src/plan.ts";
import {
  composeRootScripts,
  patchApiContract,
  patchApiIndex,
  patchApiTsconfig,
  patchBosApp,
  patchVitestConfig,
} from "../src/skeletons/everything-dev.ts";
import { loadEverythingDevShellFixture } from "./everything-dev-fixture.ts";

const fixture = loadEverythingDevShellFixture();
const shellFile = (rel: string): string => {
  const content = fixture.files[rel];
  if (content === undefined) throw new Error(`the fixture has no ${rel}`);
  return content;
};
const packageRoot = path.resolve(import.meta.dirname, "..");

/** The directories runners were started in, for checking the staging directory went away. */
const stages: string[] = [];

/** A runner that writes the recorded shell, with `change` applied to its files. */
const recordedShell = (change: (files: Record<string, string>) => void = () => {}): BosInitRunner => (args, cwd) => {
  stages.push(cwd);
  const files = { ...fixture.files };
  change(files);
  const shell = path.join(cwd, args[args.indexOf("--directory") + 1] ?? "shell");
  for (const [rel, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(shell, rel)), { recursive: true });
    fs.writeFileSync(path.join(shell, rel), content);
  }
  return Promise.resolve();
};

async function withProject<T>(run: (cwd: string) => Promise<T>): Promise<T> {
  const cwd = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "create-vibestack-everything-dev-")));
  try {
    return await run(cwd);
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
}

function plan(cwd: string) {
  const command = parseArgs(["my-counter", "--target", "everything-dev", "--no-install", "--no-dev", "--vibestack-version", "0.0.0"], cwd, "0.0.0", { packageRoot });
  if (command.kind !== "create") throw new Error(`parseArgs said ${command.kind}`);
  return command;
}

describe("bos init", () => {
  test("is run pinned, non-interactive, without install, for the app's ui and api", () => {
    expect(bosInitArgs("my-counter")).toEqual(fixture.args);
    expect(bosInitArgs("shop")).toContain("--no-interactive");
    expect(bosInitArgs("shop")).toContain("--no-install");
    expect(bosInitArgs("shop")).not.toContain("--overrides");
    expect(shellFile("pnpm-workspace.yaml")).toContain("every-plugin: 3.0.0-rc.24");
    expect(bosInitArgs("shop")[bosInitArgs("shop").indexOf("--domain") + 1]).toBe("shop");
  });

  test("never runs an unpinned bos; an override wins, and a script override runs with this Node", () => {
    const pinned = resolveBosInvocation({});
    expect(pinned?.prefixArgs).toEqual([`--package=everything-dev@${EVERYTHING_DEV_CLI_PIN}`, "--package=better-near-auth@2.0.0-rc.12", "dlx", "bos"]);
    expect(shellFile("pnpm-workspace.yaml")).toContain("better-near-auth: 2.0.0-rc.12");
    expect(resolveBosInvocation({ [BOS_ENV]: "/opt/bos" })).toMatchObject({ bin: "/opt/bos", prefixArgs: [], label: "/opt/bos" });
    expect(resolveBosInvocation({ [BOS_ENV]: "/stub.mjs" })).toMatchObject({ bin: process.execPath, prefixArgs: ["/stub.mjs"], shell: false });
    // bos init runs in a staging directory, so a relative override is taken from where create-vibestack was started.
    expect(resolveBosInvocation({ [BOS_ENV]: "tools/bos" }, "/work")).toMatchObject({ bin: path.resolve("/work", "tools/bos") });
    expect(resolveBosInvocation({ [BOS_ENV]: "./stub.mjs" }, "/work")).toMatchObject({ prefixArgs: [path.resolve("/work", "stub.mjs")] });
  });

  test("the release comes from bos.app.ts", () => {
    expect(shellRelease(shellFile("bos.app.ts"))).toBe(EVERYTHING_DEV_CLI_PIN);
    expect(shellRelease("export default App({});")).toBeUndefined();
  });
});

describe("the overlay's edits to the shell", () => {
  test("bos.app.ts mounts the app's own api and ui, which rc.48's bos init leaves to the parent's", () => {
    const current = shellFile("bos.app.ts");
    const ui = '  // Local UI workspace override.\n  ui: { path: "ui" },\n';
    expect(current).toContain(`${ui}  // Attached plugins`);
    expect(current).toContain('  api: {\n    path: "api",\n');
    expect(patchBosApp(current)).toBe(current);
    const previous = current.replace('    path: "api",\n', "").replace(ui, '  // Local UI workspace override.\n  ui: {\n    path: "ui"\n  },\n');
    const mounted = patchBosApp(previous);
    expect(mounted).toContain('  api: {\n    path: "api",\n');
    expect(mounted.replace('    path: "api",\n', "")).toBe(previous);
    expect(patchBosApp(mounted)).toBe(mounted);
    const shell = current.replace(ui, "").replace('    path: "api",\n', "");
    expect(shell).not.toMatch(/path: "api"/);
    expect(shell).not.toMatch(/^ {2}ui:/m);
    const patched = patchBosApp(shell);
    expect(patched).toMatch(/ {2}api: \{\n {4}path: "api",\n {4}variables: \{/);
    // Above the plugins and the comment that heads them.
    expect(patched).toContain('  },\n  // The app\'s own UI workspace.\n  ui: {\n    path: "ui",\n  },\n  // Attached plugins');
    expect(patchBosApp(patched)).toBe(patched);
    const fixed = 'export default App({\n  api: {\n    path: "api",\n  },\n  ui: { path: "ui" },\n  plugins: {},\n});\n';
    expect(patchBosApp(fixed)).toBe(fixed);
    expect(() => patchBosApp("export default App({});\n")).toThrow(/changed bos\.app\.ts/);
  });

  test("api/src/contract.ts gains the counter's routes and keeps its own", () => {
    const patched = patchApiContract(shellFile("api/src/contract.ts"));
    expect(patched).toContain("export const contract = oc.router({\n  ...counterContract,\n  ping:");
    expect(patched).toContain('} from "every-plugin/errors";\nimport { z } from "zod";\nimport { counterContract } from "./counter/contract";\n');
    expect(patched).toContain("testError:");
    expect(patchApiContract(patched)).toBe(patched);
  });

  test("api/src/index.ts gains the counter's secret, layer and handlers and keeps its own", () => {
    const patched = patchApiIndex(shellFile("api/src/index.ts"));
    expect(patched).toContain('import { Effect, Layer } from "effect";');
    expect(patched).toContain('import { CounterLive } from "./counter/layer";\nimport { CounterService } from "./counter/service";');
    expect(patched).toMatch(/secrets: z\.object\(\{\n {4}COUNTER_DATABASE_URL: z\n/);
    expect(patched).toContain("API_DATABASE_URL: z");
    expect(patched).toContain("return Layer.merge(DatabaseLive(config), CounterLive(config.secrets.COUNTER_DATABASE_URL));");
    expect(patched).toMatch(/createRouter: \(builder\) => \{\n {4}return \{\n {6}status: builder\.status\.effect/);
    expect(patched).toContain("ping: builder.ping.handler");
    expect(patchApiIndex(patched)).toBe(patched);
  });

  test("a shell that moved under an anchor is refused, naming the file and the anchor", () => {
    const moved = shellFile("api/src/index.ts").replace("return DatabaseLive(config);", "return makeDatabase(config);");
    expect(() => patchApiIndex(moved, "2.0.0-rc.99")).toThrow(EverythingDevError);
    expect(() => patchApiIndex(moved, "2.0.0-rc.99")).toThrow(/everything\.dev 2\.0\.0-rc\.99 changed api\/src\/index\.ts.*"return DatabaseLive\(config\);"/);
    const twice = shellFile("api/src/contract.ts").replace("export const contract = oc.router({\n", "export const contract = oc.router({\nexport const contract = oc.router({\n");
    expect(() => patchApiContract(twice)).toThrow(/api\/src\/contract\.ts/);
    expect(() => patchVitestConfig("export default {};\n")).toThrow(/api\/vitest\.config\.ts/);
  });

  test("api/vitest.config.ts and api/tsconfig.json take in test/ and gen/", () => {
    const vitest = patchVitestConfig(shellFile("api/vitest.config.ts"));
    expect(vitest).toContain('include: ["tests/**/*.test.ts", "test/**/*.test.ts"],');
    expect(patchVitestConfig(vitest)).toBe(vitest);
    const tsconfig = patchApiTsconfig(JSON.parse(shellFile("api/tsconfig.json")) as Record<string, unknown>);
    expect(tsconfig.include).toEqual(["src/**/*", "tests/**/*", "bos.dev.ts", "test/**/*", "gen/**/*"]);
    expect(patchApiTsconfig(tsconfig)).toEqual(tsconfig);
    expect(tsconfig.compilerOptions).toMatchObject({ strict: true, noUncheckedIndexedAccess: true, allowImportingTsExtensions: true });
  });

  test("root scripts run spec gen before dev, build and deploy, and keep the shell's lint and typecheck", () => {
    const template = (JSON.parse(shellFile("package.json")) as { scripts: Record<string, string> }).scripts;
    const scripts = composeRootScripts(template);
    expect(scripts.dev).toBe(`spec gen && ${template.dev}`);
    expect(scripts.build).toBe(`spec gen && ${template.build}`);
    expect(scripts.deploy).toBe(`spec gen && ${template.deploy}`);
    // Everything that serves the api reads its uncommitted gen/; test is spec check's tests stage, which already generated.
    for (const key of ["dev:ui", "dev:api", "dev:proxy", "start"]) expect(scripts[key], key).toBe(`spec gen && ${template[key]}`);
    expect(scripts.test).toBe(template.test);
    expect(scripts).toMatchObject({ check: "spec check", gen: "spec gen", lint: template.lint, "typecheck:bos": template.typecheck });
    expect(scripts.typecheck).toBe("spec gen && pnpm run types:gen && pnpm --dir api run typecheck");
    expect(scripts["types:gen"]).toBe(template["types:gen"]);
    expect(composeRootScripts(scripts)).toEqual(scripts);
    expect(composeRootScripts({ ...template, check: "bos check" })).toMatchObject({ check: "spec check", "check:bos": "bos check" });
    expect(() => composeRootScripts({ dev: "bos dev", build: "bos build" })).toThrow(/no root "deploy" script/);
  });
});

test("the shell keeps its Biome checks and skips formatting only the generated lock", () => withProject(async (cwd) => {
  const config = {
    files: { includes: ["**", "!!repos"] },
    overrides: [{ includes: ["ui/**/*.ts"], formatter: { lineWidth: 120 } }],
  };
  await composeProject(plan(cwd), packageRoot, "0.0.0", {
    bosInit: recordedShell((files) => { files["biome.json"] = JSON.stringify(config); }),
  });
  expect(JSON.parse(fs.readFileSync(path.join(cwd, "my-counter/biome.json"), "utf8"))).toEqual({
    ...config,
    overrides: [...config.overrides, { includes: ["spec/lock.json"], formatter: { enabled: false } }],
  });
}));

describe("a failed scaffold writes nothing", () => {
  const cases: readonly [string, BosInitRunner, RegExp][] = [
    ["bos init fails", (_args, cwd) => (stages.push(cwd), Promise.reject(new EverythingDevError("bos init (stub) exited with status 1."))), /exited with status 1/],
    ["bos init writes nothing", (_args, cwd) => (stages.push(cwd), Promise.resolve()), /bos init exited 0 but wrote no bos\.app\.ts/],
    ["invalid Biome settings", recordedShell((files) => {
      files["biome.json"] = '{"overrides":{}}';
    }), /biome\.json with invalid overrides/],
    ["the shell is another release line", recordedShell((files) => {
      files["bos.app.ts"] = shellFile("bos.app.ts").replace(`release: "${EVERYTHING_DEV_CLI_PIN}"`, 'release: "3.0.0"');
    }), /scaffolded release 3\.0\.0, but this create-vibestack supports the everything\.dev 2\.0\.0-rc line only/],
    ["the shell ships a file the overlay writes", recordedShell((files) => {
      files["vibestack.json"] = "{}\n";
    }), /now ships vibestack\.json, which the vibestack overlay writes; refusing to overwrite it/],
    ["the shell moved under an anchor", recordedShell((files) => {
      files["api/src/contract.ts"] = shellFile("api/src/contract.ts").replace("oc.router({", "oc.router( {");
    }), /changed api\/src\/contract\.ts/],
  ];
  for (const [name, runner, message] of cases) {
    test(name, () => withProject(async (cwd) => {
      stages.length = 0;
      const scaffold = composeProject(plan(cwd), packageRoot, "0.0.0", { bosInit: runner });
      await expect(scaffold).rejects.toThrow(message);
      await expect(scaffold).rejects.toThrow(`Nothing was written to ${path.join(cwd, "my-counter")}.`);
      expect(fs.readdirSync(path.join(cwd, "my-counter"))).toEqual([]);
      expect(stages).toHaveLength(1);
      expect(fs.existsSync(stages[0] ?? ""), "the staging directory is removed").toBe(false);
    }));
  }

  test.skipIf(process.platform === "win32")("a shell containing a symlink is refused before the overlay can write through it", () => withProject(async (cwd) => {
    const outside = path.join(cwd, "outside-contract.ts");
    fs.writeFileSync(outside, shellFile("api/src/contract.ts"));
    const linkedFile: BosInitRunner = (args, stage) => recordedShell()(args, stage).then(() => {
      const shell = path.join(stage, args[args.indexOf("--directory") + 1] ?? "shell");
      fs.rmSync(path.join(shell, "api/src/contract.ts"));
      fs.symlinkSync(outside, path.join(shell, "api/src/contract.ts"));
    });
    await expect(composeProject(plan(cwd), packageRoot, "0.0.0", { bosInit: linkedFile })).rejects.toThrow(/symlink.*api\/src\/contract\.ts/);
    expect(fs.readFileSync(outside, "utf8")).toBe(shellFile("api/src/contract.ts"));
    expect(fs.readdirSync(path.join(cwd, "my-counter"))).toEqual([]);

    const linkedDir: BosInitRunner = (args, stage) => recordedShell()(args, stage).then(() => {
      const shell = path.join(stage, args[args.indexOf("--directory") + 1] ?? "shell");
      fs.symlinkSync(cwd, path.join(shell, "linked"), "dir");
    });
    await expect(composeProject(plan(cwd), packageRoot, "0.0.0", { bosInit: linkedDir })).rejects.toThrow(/symlink.*linked/);
    expect(fs.readdirSync(path.join(cwd, "my-counter"))).toEqual([]);
  }));

  test("a shell of another 2.0.0-rc release is scaffolded, with a warning", () => withProject(async (cwd) => {
    const warnings: string[] = [];
    const write = process.stderr.write.bind(process.stderr);
    process.stderr.write = ((chunk: string | Uint8Array) => (warnings.push(String(chunk)), true)) as typeof process.stderr.write;
    try {
      await composeProject(plan(cwd), packageRoot, "0.0.0", {
        bosInit: recordedShell((files) => {
          files["bos.app.ts"] = shellFile("bos.app.ts").replace(`release: "${EVERYTHING_DEV_CLI_PIN}"`, 'release: "2.0.0-rc.50"');
        }),
      });
    } finally {
      process.stderr.write = write;
    }
    expect(warnings.join("")).toContain(`scaffolded everything.dev 2.0.0-rc.50 (the parent app's latest release); this create-vibestack was verified against ${EVERYTHING_DEV_CLI_PIN}`);
    expect(fs.existsSync(path.join(cwd, "my-counter/api/src/counter/service.ts"))).toBe(true);
  }));
});
