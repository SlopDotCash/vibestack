import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CheckScope } from "../src/page/CheckScope.tsx";
import { afterEach, describe, expect, it } from "vitest";
import { candidatePortsFor, deviceView, parseAppDirResponse } from "../src/device.ts";
import { Simulator, graphOfSpec, locateGenModule } from "../src/graph.ts";
import { formatAppCommand, markComponentsUnavailable, shouldFetchComponents } from "../src/page/projectView.ts";
import { ensurePreview } from "../src/preview.ts";
import {
  appScript,
  buildCommand,
  checkCommand,
  checkRunCommand,
  closeTreeMeta,
  componentsOf,
  devCommand,
  hasReactOwner,
  parseCommandString,
  planPublish,
  projectName,
  readTree,
  specCommand,
  syncCheckCommand,
  STUDIO_ROOT,
  studioCliTarball,
  studioPreview,
  studioRoot,
  type ProjectTree,
  type Snapshot,
} from "../src/project.ts";

const tmpDirs: string[] = [];

function writeFiles(root: string, files: Record<string, string>): void {
  for (const [rel, content] of Object.entries(files)) {
    const target = path.join(root, rel);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
}

function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tmpDirs.push(dir);
  return dir;
}

function projectFiles(root: string) {
  return fs.readdirSync(root, { recursive: true, encoding: "utf8" }).sort().map((file) => {
    const full = path.join(root, file);
    const stat = fs.lstatSync(full, { bigint: true });
    return [file, stat.ino, stat.mode, stat.mtimeNs, stat.isFile() ? fs.readFileSync(full, "utf8") : ""];
  });
}

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});


describe("state graph goals", () => {
  it("does not pin a negated sometimes goal on the state it excludes", () => {
    const text = [
      "# Job", "", "## Domain", "", "### A job", "", "```rules",
      "Choice Status is one of Queued or Done.",
      "Kind Job means { status of Status }.",
      "Value initial of Job equals { status set to Queued }.",
      "Compute finish(s of Job) returning Job using { copy of s, status set to Done }.",
      "```", "", "### A job can still be unfinished", "", "```rules",
      "Check sometimesNotDone(s of Job) when not(s.status is Done).",
      "```", "",
    ].join("\n");
    const graph = graphOfSpec("job.md", "spec", text);
    expect(graph.nodes.find((n) => n.id === "Done")?.goal).toBeUndefined();
    expect(graph.nodes.find((n) => n.id === "Queued")?.goal).toBeUndefined();
    expect(graph.goals.map((g) => g.name)).toEqual(["sometimesNotDone"]);
  });

  it("pins a doubly negated sometimes goal on the state it names", () => {
    const text = [
      "# Job", "", "## Domain", "", "### A job", "", "```rules",
      "Choice Status is one of Queued or Done.",
      "Kind Job means { status of Status }.",
      "Value initial of Job equals { status set to Queued }.",
      "Compute finish(s of Job) returning Job using { copy of s, status set to Done }.",
      "```", "", "### A job can be done", "", "```rules",
      "Check sometimesDone(s of Job) when not(not(s.status is Done)).",
      "```", "",
    ].join("\n");
    const graph = graphOfSpec("job.md", "spec", text);
    expect(graph.nodes.find((n) => n.id === "Done")?.goal).toBe("A job can be done");
    expect(graph.nodes.find((n) => n.id === "Queued")?.goal).toBeUndefined();
  });
});

describe('polyglot Studio project metadata (spec/index.md, "Story: Preview the app")', () => {
  it("keeps citation watchers for active code when a retired tree exceeds the watch limit", () => {
    const root = makeTempDir("studio-citation-watch-");
    const tree: ProjectTree = { root };
    writeFiles(root, {
      "src/nested/active.ts": "export const active = true;",
      "crates/view/panel.tsx": "export const Panel = () => null;",
    });
    for (const dir of ["test", "tests"]) fs.mkdirSync(path.join(root, dir));
    for (let i = 0; i < 130; i++) fs.mkdirSync(path.join(root, "crates", String(i)));
    try {
      readTree(tree);
      expect(tree.meta?.watchers).toHaveLength(5);
    } finally {
      closeTreeMeta(tree);
    }
    expect(tree.meta?.watchers).toBeUndefined();
  });

  it('keeps proof assumptions, accepted gaps and simulation bounds visible (spec/index.md, "Story: Check")', () => {
    const results = [
      { stage: "proof", summary: "shop.ts: 2 obligations, of which 1 are simulated only (accepted) and the rest proved · assumed laws lawChoose",
        detail: "simulated only, accepted in spec/lock.json: guard: enough" },
      { stage: "proof", summary: "src-pay.ts: all 1 obligations proved for all states and inputs, assuming the obligations that are simulated only (1 of shop.ts)", detail: "" },
      { stage: "proof", summary: "empty.ts: no proof obligations", detail: "" },
      { stage: "always", summary: "bounded simulation, up to 21 steps, seed 1 · fairness release=weak", detail: "" },
      { stage: "skipped", summary: "replay: no traces", detail: "" },
    ] as const;
    const html = renderToStaticMarkup(createElement(CheckScope, { results: results.map((r) => ({ ...r, ok: true })) }));
    for (const row of results) expect(html).toContain(row.summary);
    expect(html).toContain(results[0].detail);
    expect(renderToStaticMarkup(createElement(CheckScope, { results: [] }))).toBe("");
  });

  it("resolves projectName across package.json, foundry.toml, and dirname", () => {
    const pkgDir = makeTempDir("studio-name-pkg-");
    writeFiles(pkgDir, { "package.json": JSON.stringify({ name: "@acme/web" }) });
    expect(projectName(pkgDir)).toBe("@acme/web");

    const foundryDir = makeTempDir("studio-name-foundry-");
    writeFiles(foundryDir, {
      "foundry.toml": '[profile.default]\nsrc = "src"\nout = "out"\n',
    });
    expect(projectName(foundryDir)).toBe(path.basename(foundryDir));
    writeFiles(foundryDir, { "foundry.toml": '[profile.default]\n# release profile\nname = "ledger-vault"\n' });
    expect(projectName(foundryDir)).toBe("ledger-vault");
    writeFiles(foundryDir, { "package.json": '{"name":"@acme/vault"}' });
    expect(projectName(foundryDir)).toBe("@acme/vault");
  });

  it('supports vibestack.json#studio.{dev,build,check}, inline ENV=VAL prefixes, and polyglot build/check/spec fallbacks (spec/index.md, "Story: Build the app"; spec/index.md, "Story: Check")', () => {
    expect(parseCommandString('swift run "Server" --reload')).toEqual({
      command: "swift",
      args: ["run", "Server", "--reload"],
      env: {},
    });
    expect(
      parseCommandString('APP_ROOT=.:src APP_ENV="dev mode" FLAG=\'a=b\' swift run Server --port=8000'),
    ).toEqual({
      command: "swift",
      args: ["run", "Server", "--port=8000"],
      env: { APP_ROOT: ".:src", APP_ENV: "dev mode", FLAG: "a=b" },
    });
    expect(parseCommandString("ONLY_ENV=1")).toBeUndefined();

    const configuredDir = makeTempDir("studio-cfg-");
    writeFiles(configuredDir, {
      "spec/index.md": "# Server\n",
      "Package.swift": "// swift-tools-version: 6.0\n",
      "vibestack.json": JSON.stringify({
        defaults: { lang: "swift" },
        studio: {
          dev: 'SERVER_ROOT="app dir" swift run Server --port 4100',
          build: "CONFIG=release swift build -c release",
          check: "MODE=ci vibestack check --strict",
        },
      }),
    });
    const before = projectFiles(configuredDir);
    expect(studioRoot(configuredDir, ".")).toBe(fs.realpathSync(configuredDir));
    expect(appScript(configuredDir)).toBe('SERVER_ROOT="app dir" swift run Server --port 4100');
    expect(devCommand(configuredDir)).toEqual({
      command: "swift",
      args: ["run", "Server", "--port", "4100"],
      env: { SERVER_ROOT: "app dir" },
    });
    expect(candidatePortsFor(configuredDir)).toEqual([4100]);
    expect(buildCommand(configuredDir)).toEqual({
      command: "swift",
      args: ["build", "-c", "release"],
      env: { CONFIG: "release" },
    });
    expect(checkCommand(configuredDir)).toBe("MODE=ci vibestack check --strict");
    expect(checkRunCommand(configuredDir)).toEqual({
      command: { command: "vibestack", args: ["check", "--strict"], env: { MODE: "ci" } },
      custom: true,
    });
    expect(planPublish(configuredDir, { files: [], origins: [] }).status).toBe(200);
    expect(projectFiles(configuredDir)).toEqual(before);

    const foundryDir = makeTempDir("studio-foundry-auto-");
    writeFiles(foundryDir, {
      "foundry.toml": '[profile.default]\nsrc = "src"\n',
    });
    expect(buildCommand(foundryDir)).toEqual({ command: "forge", args: ["build"], env: {} });
    expect(checkCommand(foundryDir)).toBe("vibestack check");
    expect(checkRunCommand(foundryDir).custom).toBe(false);
    expect(
      specCommand(foundryDir, ["check", "--json"], {
        includeMonorepoSibling: false,
        resolveOnPath: (name) => (name === "vibestack" ? "/usr/local/bin/vibestack" : undefined),
      }),
    ).toEqual(["/usr/local/bin/vibestack", ["check", "--json"]]);
    expect(
      specCommand(foundryDir, ["check", "--json"], {
        includeMonorepoSibling: false,
        resolveOnPath: () => undefined,
      }),
    ).toEqual(["pnpm", ["dlx", expect.stringMatching(/^--package=https:\/\/github\.com\/.*\.tgz$/), "vibestack", "check", "--json"]]);
    const { version } = JSON.parse(fs.readFileSync(path.join(STUDIO_ROOT, "package.json"), "utf8")) as { version: string };
    const fallback = specCommand(foundryDir, ["check"], { includeMonorepoSibling: false, resolveOnPath: () => undefined });
    expect(fallback[1][1]).toBe(`--package=https://github.com/SlopDotCash/vibestack/releases/download/v${version}/vibestack-${version}.tgz`);
    const studio = makeTempDir("studio-cli-pin-");
    expect(() => studioCliTarball(studio)).toThrow(/Studio release/);
    for (const bad of [undefined, 42, "latest", "1.2", "1.2.3-rc..1", "1.2.3/../latest"]) {
      writeFiles(studio, { "package.json": JSON.stringify({ name: "vibestack-studio", version: bad }) });
      expect(() => studioCliTarball(studio)).toThrow(/Studio release/);
    }
    writeFiles(studio, { "package.json": JSON.stringify({ name: "vibestack-studio", version: "1.2.3-rc.1" }) });
    expect(studioCliTarball(studio)).toMatch(/\/v1\.2\.3-rc\.1\/vibestack-1\.2\.3-rc\.1\.tgz$/);
    const local = process.platform === "win32" ? "vibestack.cmd" : "vibestack";
    writeFiles(foundryDir, { ["node_modules/.bin/" + local]: "exit 1" });
    expect(checkRunCommand(foundryDir)).toEqual({
      command: { command: path.join(foundryDir, "node_modules", ".bin", local), args: ["check", "--json"], env: {} },
      custom: false,
    });
    expect(checkRunCommand(foundryDir, true)).toEqual({
      command: { command: path.join(foundryDir, "node_modules", ".bin", local), args: ["check", "--json", "--frozen"], env: {} },
      custom: false,
    });
  });

  it('refuses retired owners and configured tools before preview, publish or command selection (spec/index.md, "Story: Build the app"; spec/index.md, "Story: Check")', async () => {
    const old = { dev: "PYTHONPATH=.:src uv run uvicorn app:app", build: "RUSTFLAGS=-Dwarnings cargo build --release", check: "MODE=ci vibestack check --strict" };
    expect(parseCommandString(old.dev)).toEqual({ command: "uv", args: ["run", "uvicorn", "app:app"], env: { PYTHONPATH: ".:src" } });
    expect(parseCommandString(old.build)).toEqual({ command: "cargo", args: ["build", "--release"], env: { RUSTFLAGS: "-Dwarnings" } });
    for (const [file, content] of [
      ["vibestack.json", JSON.stringify({ studio: old })],
      ["Cargo.toml", '[package]\nname = "engine"\nversion = "0.1.0"\n'],
      ["pyproject.toml", '[project]\nname = "mini-llm"\nversion = "0.1.0"\n'],
      ["src-tauri/tauri.conf.json", "{}"],
      ["crates/core/uniffi.toml", 'cdylib_name = "core"\n'],
    ]) {
      const root = makeTempDir("studio-retired-");
      writeFiles(root, { [file]: content, "spec/index.md": "# Server\n", ".studio/state.json": "{}", "gen/kept.ts": "", "node_modules/.bin/vibestack": "exit 1" });
      const before = projectFiles(root);
      if (file === "vibestack.json") expect(appScript(root)).toBe(old.dev);
      expect(checkCommand(root)).toBe(file === "vibestack.json" ? old.check : "vibestack check");
      expect(() => studioRoot(root, ".")).toThrow(/Migration required/);
      expect(() => devCommand(root)).toThrow(/Migration required/);
      expect(() => buildCommand(root)).toThrow(/Migration required/);
      expect(() => checkRunCommand(root)).toThrow(/Migration required/);
      expect(() => syncCheckCommand(root)).toThrow(/Migration required/);
      expect(() => specCommand(root, ["check", "--json"])).toThrow(/Migration required/);
      expect(() => planPublish(root, { files: [], origins: [], force: true })).toThrow(/Migration required/);
      await expect(studioPreview(root)).rejects.toThrow(/Migration required/);
      await expect(deviceView(root)).rejects.toThrow(/Migration required/);
      expect(projectName(root)).toBe(path.basename(root));
      expect(projectFiles(root)).toEqual(before);
    }
  });

  it("hides Components and returns mode 'none' preview when no React owner exists or studio.components is false", async () => {
    const nativeDir = makeTempDir("studio-no-react-swift-");
    writeFiles(nativeDir, {
      "spec/index.md": "# Native\n",
      "generated/stories/catalog.json": JSON.stringify({ version: 1, components: [{ id: "c1", name: "Card", source: { file: "src/Card.tsx" }, stories: [] }] }),
      "vibestack.json": JSON.stringify({ spec: { owners: { app: { dir: "native/app", lang: "swift" } } } }),
      "native/app/Package.swift": "// swift-tools-version: 6.0\n",
    });
    expect(hasReactOwner(nativeDir)).toBe(false);
    expect(componentsOf(nativeDir)).toBeUndefined();
    expect(await ensurePreview(nativeDir)).toEqual({ url: null, mode: "none" });
    expect(await studioPreview(nativeDir)).toEqual({ url: null, mode: "none" });

    const disabledReactDir = makeTempDir("studio-components-false-");
    writeFiles(disabledReactDir, {
      "package.json": JSON.stringify({ name: "web-app" }),
      "vibestack.json": JSON.stringify({ studio: { components: false } }),
      "generated/stories/catalog.json": JSON.stringify({ version: 1, components: [{ id: "c1", name: "Button", source: { file: "src/Button.tsx" }, stories: [] }] }),
    });
    expect(hasReactOwner(disabledReactDir)).toBe(false);
    expect(componentsOf(disabledReactDir)).toBeUndefined();

    const enabledReactDir = makeTempDir("studio-react-ok-");
    writeFiles(enabledReactDir, {
      "package.json": JSON.stringify({ name: "web-app" }),
      "generated/stories/catalog.json": JSON.stringify({ version: 1, components: [{ id: "c1", name: "Button", source: { file: "src/Button.tsx" }, stories: [] }] }),
    });
    expect(hasReactOwner(enabledReactDir)).toBe(true);
    expect(componentsOf(enabledReactDir)?.components).toHaveLength(1);
  });
});

describe('polyglot Studio deviceView (spec/index.md, "Story: Preview the app")', () => {
  it("surfaces Capacitor --capacitor commands on macOS and Linux", async () => {
    const root = makeTempDir("studio-cap-");
    writeFiles(root, {
      "package.json": JSON.stringify({ name: "cap-app", scripts: { cli: "node packages/cli/src/main.ts" } }),
      "apps/app/package.json": JSON.stringify({ name: "app" }),
      "apps/app/capacitor.config.ts": 'export default { appId: "dev.vibestack.app", appName: "App" };\n',
    });

    const macView = await deviceView(root, undefined, { platform: "darwin" });
    expect(macView.commands).toEqual([
      { device: "phone", command: "pnpm cli device" },
      { device: "ios", command: "pnpm cli device --capacitor --ios --host 127.0.0.1" },
      { device: "android", command: "pnpm cli device --capacitor --android --host 127.0.0.1" },
    ]);

    const linuxView = await deviceView(root, undefined, { platform: "linux" });
    expect(linuxView.commands).toEqual([
      { device: "phone", command: "pnpm cli device" },
      { device: "android", command: "pnpm cli device --capacitor --android --host 127.0.0.1" },
    ]);
  });

  it("parses both legacy plain-text and JSON /__vibestack/app-dir responses", () => {
    expect(parseAppDirResponse("/tmp/my-app\n")).toEqual({ root: "/tmp/my-app" });
    expect(parseAppDirResponse('{"root":"/tmp/vault","name":"vaultbound","lang":"swift"}')).toEqual({
      root: "/tmp/vault",
      name: "vaultbound",
      lang: "swift",
    });
    expect(parseAppDirResponse("   ")).toBeUndefined();
    expect(parseAppDirResponse("{not json")).toBeUndefined();
    expect(parseAppDirResponse('{"name":"missing-root"}')).toBeUndefined();
  });

  it("scans configured studio.dev port, parses JSON app-dir, and emits vibestack device commands when !hasCli", async () => {
    const root = makeTempDir("studio-polyglot-web-");
    const server = http.createServer((req, res) => {
      if (req.url === "/__vibestack/app-dir") {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ root, name: "Server", lang: "swift" }));
        return;
      }
      res.writeHead(404);
      res.end();
    });
    const port = await new Promise<number>((resolve) => {
      server.listen(0, "127.0.0.1", () => {
        const address = server.address();
        resolve(address && typeof address === "object" ? address.port : 0);
      });
    });

    try {
      writeFiles(root, {
        "Package.swift": "// swift-tools-version: 6.0\n",
        "vibestack.json": JSON.stringify({ defaults: { lang: "swift" }, studio: { dev: "MODE=dev swift run Server --port " + port } }),
      });
      expect(candidatePortsFor(root)).toEqual([port]);

      const macView = await deviceView(root, undefined, { platform: "darwin" });
      expect(macView.local).toBe(`http://localhost:${port}/`);
      expect(macView.commands).toEqual([
        { device: "phone", command: "vibestack device" },
        { device: "ios", command: "vibestack device --ios --host 127.0.0.1" },
        { device: "android", command: "vibestack device --android --host 127.0.0.1" },
      ]);

      const linuxView = await deviceView(root, undefined, { platform: "linux" });
      expect(linuxView.local).toBe(`http://localhost:${port}/`);
      expect(linuxView.commands).toEqual([
        { device: "phone", command: "vibestack device" },
        { device: "android", command: "vibestack device --android --host 127.0.0.1" },
      ]);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }

    const emptyRoot = makeTempDir("studio-empty-nocli-");
    const emptyView = await deviceView(emptyRoot, undefined, { platform: "darwin" });
    expect(emptyView.commands).toEqual([]);
  });

  it("scopes candidatePortsFor by ecosystem, skips /api/components on non-React repos, and formats non-Node app commands without pnpm", () => {
    const api = makeTempDir("studio-ports-api-");
    writeFiles(api, { "package.json": '{"name":"api"}' });
    expect(candidatePortsFor(api)).toEqual([3000, 8080]);

    const viteDir = makeTempDir("studio-ports-vite-");
    writeFiles(viteDir, {
      "package.json": JSON.stringify({ name: "web", devDependencies: { vite: "8.3.8" } }),
      "vite.config.ts": "export default {};\n",
    });
    expect(candidatePortsFor(viteDir)).toEqual([5173, 5174, 5175, 5176, 5177, 5178, 5179, 5180]);

    const configuredDir = makeTempDir("studio-ports-cfg-");
    writeFiles(configuredDir, {
      "Package.swift": "// swift-tools-version: 6.0\n",
      "vibestack.json": JSON.stringify({ studio: { dev: "swift run Server --port 4123" } }),
    });
    expect(candidatePortsFor(configuredDir)).toEqual([4123]);

    const solDir = makeTempDir("studio-ports-sol-");
    writeFiles(solDir, { "foundry.toml": "[profile.default]\n" });
    expect(candidatePortsFor(solDir)).toEqual([]);

    const makeSnap = (overrides: Partial<Snapshot>): Snapshot => ({
      project: { id: "p", name: "p", root: "/tmp/p" },
      specDir: "spec",
      session: { unpublished: false, waiting: 0, job: "Idle", verdict: "Unknown", previewing: false },
      heard: true,
      specs: [],
      graphs: {},
      review: [],
      signOff: false,
      prompt: "Run `pnpm check`",
      jobs: {},
      agents: [],
      app: { log: [], buildable: false },
      ...overrides,
    });
    for (const script of ["MODE=dev swift run Server --port 4100", "./gradlew run", "forge test"]) {
      expect(shouldFetchComponents(makeSnap({ app: { script, log: [], buildable: true } }))).toBe(false);
      expect(formatAppCommand(script)).toBe(script);
    }
    expect(shouldFetchComponents(makeSnap({ project: { id: "react", name: "react", root: "/tmp/web" }, prompt: "Run `pnpm check`", app: { script: "dev", log: [], buildable: true } }))).toBe(true);
    const headlessSnap = makeSnap({ project: { id: "headless", name: "headless", root: "/tmp/h" } });
    expect(shouldFetchComponents(headlessSnap)).toBe(true);
    markComponentsUnavailable("headless");
    expect(shouldFetchComponents(headlessSnap)).toBe(false);

    expect(formatAppCommand("dev")).toBe("pnpm dev");
    expect(formatAppCommand("start")).toBe("pnpm start");
  });
});

describe('polyglot Studio model simulation (spec/index.md, "Story: Preview the app")', () => {
  it("prefers the oracle, keeps model files inside the project, and preserves wide integers", async ({ onTestFinished }) => {
    const root = makeTempDir("studio-oracle-");
    const outside = makeTempDir("studio-outside-");
    writeFiles(outside, { "secret.ts": "export const secret = 42;\n" });
    const wideModule = [
      `export const initial = { balance: 115792089237316195423570985008687907853269984665640564039457584007913129639930n };`,
      `export function enabled(s, e) { return e.type === "bump" && typeof e.delta === "bigint"; }`,
      `export function step(s, e) { return enabled(s, e) ? { balance: s.balance + e.delta } : s; }`,
      `export function inv(s) { return s.balance >= 0n; }`,
      `export function parseState(raw) { return raw && typeof raw === "object" && typeof raw.balance === "string" ? { balance: BigInt(raw.balance) } : undefined; }`,
      `export function parseEvent(raw) { return raw && typeof raw === "object" && raw.type === "bump" && typeof raw.delta === "string" ? { type: "bump", delta: BigInt(raw.delta) } : undefined; }`,
      ``,
    ].join("\n");

    writeFiles(root, {
      "package.json": JSON.stringify({ name: "oracle-test", type: "module" }),
      "vibestack.json": JSON.stringify({
        cacheDir: ".custom-cache",
        spec: { owners: { billing: { dir: "services/billing", lang: "ts" } } },
      }),
      "spec/billing/index.md": "# Billing\n",
      "gen/vault.ts": "export const initial = { balance: 0n };\n",
      "services/billing/gen/billing.ts": "export const initial = { total: 1n };\n",
      ".custom-cache/oracle/vault.ts": wideModule,
    });
    const oracleDir = path.join(root, ".custom-cache", "oracle");

    expect(locateGenModule(root, "vault")).toBe(fs.realpathSync(path.join(oracleDir, "vault.ts")));
    expect(locateGenModule(root, "billing")).toBe(fs.realpathSync(path.join(root, "services/billing/gen/billing.ts")));
    expect(locateGenModule(root, "../secret")).toBeUndefined();
    expect(locateGenModule(root, "vault.ts")).toBeUndefined();
    expect(locateGenModule(root, "a/b")).toBeUndefined();
    expect(locateGenModule(root, "")).toBeUndefined();

    fs.symlinkSync(path.join(outside, "secret.ts"), path.join(oracleDir, "escaped.ts"));
    expect(locateGenModule(root, "escaped")).toBeUndefined();

    const simulator = new Simulator();
    onTestFinished(() => simulator.close());
    const simInit = await simulator.simulate(root, "vault", {});
    expect(simInit.available).toBe(true);
    expect(simInit.state).toEqual({ balance: "115792089237316195423570985008687907853269984665640564039457584007913129639930" });
    expect(() => JSON.stringify(simInit)).not.toThrow();

    const simStep = await simulator.simulate(root, "vault", {
      state: simInit.state,
      event: { type: "bump", delta: "5" },
    });
    expect(simStep.available).toBe(true);
    expect(simStep.state).toEqual({ balance: "115792089237316195423570985008687907853269984665640564039457584007913129639935" });
  });
});
