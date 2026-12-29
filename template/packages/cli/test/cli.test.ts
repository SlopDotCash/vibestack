import { execFileSync, spawn, spawnSync, type ChildProcessByStdio } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import type { AddressInfo } from "node:net";
import os from "node:os";
import path from "node:path";
import type { Readable } from "node:stream";
import { text as readText } from "node:stream/consumers";
import { chromium } from "playwright";
import { buildTokenProject } from "vibestack/design/project";
import type { WebsiteTwinDiscovery } from "vibestack/emulate/twins";
import { describe, expect, test, vi } from "vitest";
import { commands, defineCommand, runCli, type CliIo } from "../src/index.ts";

const templateRoot = path.resolve(import.meta.dirname, "../../..");
const mainPath = path.resolve(import.meta.dirname, "../src/main.ts");

function createRecorder(): { readonly io: CliIo; readonly out: () => string; readonly err: () => string } {
  const stdout: string[] = [];
  const stderr: string[] = [];
  return {
    io: {
      writeOut: (text) => {
        stdout.push(text);
      },
      writeErr: (text) => {
        stderr.push(text);
      },
    },
    out: () => stdout.join(""),
    err: () => stderr.join(""),
  };
}

function parseJson(raw: string): unknown {
  return JSON.parse(raw) as unknown;
}

async function freePort(): Promise<number> {
  const server = http.createServer();
  await new Promise<void>((resolve) => { server.listen(0, resolve); });
  const { port } = server.address() as AddressInfo;
  await new Promise<void>((resolve) => { server.close(() => { resolve(); }); });
  return port;
}

async function firstReport(child: ChildProcessByStdio<null, Readable, null>): Promise<unknown> {
  let text = "";
  for await (const chunk of child.stdout) {
    text += String(chunk);
    if (text.endsWith("}\n")) return parseJson(text);
  }
  throw new Error(`device exited before reporting: ${text}`);
}

async function hmrSocket(url: string): Promise<WebSocket> {
  const client = await (await fetch(new URL("@vite/client", url))).text();
  const token = /const wsToken = "([^"]+)"/.exec(client)?.[1] ?? "";
  return new WebSocket(`${url.replace(/^http/, "ws")}?token=${token}`, "vite-hmr");
}

interface HmrMessage {
  readonly type: string;
  readonly event?: string;
  readonly data?: { readonly css?: string };
  readonly updates?: readonly { readonly path: string; readonly acceptedPath?: string }[];
}

function nextHmrMessage(socket: WebSocket, matches: (message: HmrMessage) => boolean): Promise<HmrMessage> {
  return new Promise((resolve) => {
    const listen = (event: MessageEvent<string>) => {
      const message = parseJson(event.data) as HmrMessage;
      if (!matches(message)) return;
      socket.removeEventListener("message", listen);
      resolve(message);
    };
    socket.addEventListener("message", listen);
  });
}

function scratchApp(): { readonly root: string; readonly app: string; readonly tokens: string } {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tokens-hmr-"));
  const app = path.join(root, "apps/app");
  const design = path.join(root, "packages/design-system");
  const modules = path.join(templateRoot, "apps/app/node_modules");
  for (const file of ["tsconfig.base.json", "apps/app/package.json", "apps/app/tsconfig.json", "apps/app/vite.config.ts", "apps/app/index.html", "apps/app/src", "apps/app/gen", "packages/design-system/package.json", "packages/design-system/tokens.json", "packages/design-system/design.md"]) {
    fs.cpSync(path.join(templateRoot, file), path.join(root, file), { recursive: true });
  }
  fs.symlinkSync(fs.realpathSync(path.join(templateRoot, "packages/design-system/node_modules")), path.join(design, "node_modules"));
  const installed = fs.readdirSync(modules).filter((name) => !name.startsWith("."))
    .flatMap((name) => name.startsWith("@") ? fs.readdirSync(path.join(modules, name)).map((scoped) => `${name}/${scoped}`) : [name]);
  for (const name of installed) {
    const link = path.join(app, "node_modules", name);
    fs.mkdirSync(path.dirname(link), { recursive: true });
    fs.symlinkSync(name === "@repo/design-system" ? design : fs.realpathSync(path.join(modules, name)), link);
  }
  buildTokenProject(design);
  return { root, app, tokens: path.join(design, "tokens.json") };
}

function scratchProject(proxied: number): { readonly root: string; readonly main: string } {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "device-project-"));
  const files: Readonly<Record<string, string>> = {
    "package.json": JSON.stringify({ name: "scratch", private: true, type: "module", packageManager: "pnpm@10.24.0" }),
    "pnpm-workspace.yaml": "packages:\n  - apps/*\n",
    "turbo.json": JSON.stringify({ tasks: { build: {} } }),
    "spec/index.md": "# Scratch\n",
    "apps/app/package.json": JSON.stringify({ name: "@repo/app", private: true, type: "module" }),
    "apps/app/index.html": "<!doctype html>\n<title>Scratch</title>\n",
    "apps/app/vite.config.ts": `export default { server: { watch: { usePolling: true, interval: 50 }, proxy: { "/api": "http://localhost:${String(proxied)}" } } };\n`,
  };
  for (const [file, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), content);
  }
  fs.cpSync(path.join(templateRoot, "packages/cli/src"), path.join(root, "packages/cli/src"), { recursive: true });
  fs.symlinkSync(fs.realpathSync(path.join(templateRoot, "packages/cli/node_modules")), path.join(root, "packages/cli/node_modules"));
  fs.mkdirSync(path.join(root, "node_modules"));
  fs.symlinkSync(path.dirname(path.dirname(createRequire(path.join(templateRoot, "package.json")).resolve("turbo/bin/turbo"))), path.join(root, "node_modules/turbo"));
  return { root, main: path.join(root, "packages/cli/src/main.ts") };
}

interface FakeDevices {
  readonly dir: string;
  readonly env: NodeJS.ProcessEnv;
  readonly answer: (command: string, output: string) => void;
  readonly fail: (command: string, error: string) => void;
  readonly calls: () => readonly string[];
  readonly emulatorDies: (dies: boolean) => void;
  readonly install: (file: string) => void;
  readonly remove: () => void;
}

function fakeDevices(): FakeDevices {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fake-devices-"));
  const sdk = path.join(dir, "sdk");
  const script = [
    "#!/bin/sh",
    'echo "$(basename "$0") $*" >> "$FAKE_DEVICES/calls"',
    'answer="$FAKE_DEVICES/answers/$(echo "$(basename "$0") $*" | tr / _)"',
    '[ -f "$answer" ] && cat "$answer"',
    '[ -f "$answer.fail" ] && { cat "$answer.fail" >&2; exit 1; }',
    'dies="$FAKE_DEVICES/emulator-dies"',
    'case "$*" in "-avd "*) [ -f "$dies" ] && exit 1;; *wait-for-device*) [ -f "$dies" ] || exit 0;; track-devices) ;; *) exit 0;; esac',
    'echo $$ >> "$FAKE_DEVICES/sleepers"',
    "exec sleep 600",
  ].join("\n");
  const install = (file: string) => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, script, { mode: 0o755 });
  };
  for (const tool of ["bin/xcrun", "bin/defaults", "bin/open", "sdk/platform-tools/adb", "sdk/emulator/emulator"]) install(path.join(dir, tool));
  fs.mkdirSync(path.join(dir, "answers"));
  return {
    dir,
    env: { ...process.env, PATH: `${path.join(dir, "bin")}${path.delimiter}${process.env.PATH ?? ""}`, ANDROID_HOME: sdk, ANDROID_SDK_ROOT: "", FAKE_DEVICES: dir, TMPDIR: dir },
    answer: (command, output) => { fs.writeFileSync(path.join(dir, "answers", command.replaceAll("/", "_")), output); },
    fail: (command, error) => { fs.writeFileSync(path.join(dir, "answers", `${command.replaceAll("/", "_")}.fail`), error); },
    calls: () => (fs.existsSync(path.join(dir, "calls")) ? fs.readFileSync(path.join(dir, "calls"), "utf8").trim().split("\n") : []),
    emulatorDies: (dies) => { if (dies) fs.writeFileSync(path.join(dir, "emulator-dies"), ""); else fs.rmSync(path.join(dir, "emulator-dies")); },
    install,
    remove: () => {
      const sleepers = fs.existsSync(path.join(dir, "sleepers")) ? fs.readFileSync(path.join(dir, "sleepers"), "utf8").trim().split("\n") : [];
      for (const pid of sleepers) {
        try {
          process.kill(Number(pid));
        } catch {
          continue;
        }
      }
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}

function trackedListing(listing: string): string {
  return `${listing.length.toString(16).padStart(4, "0")}${listing}`;
}

function simulatorList(booted: readonly string[]): string {
  const device = (udid: string, name: string) => ({ udid, name, state: booted.includes(udid) ? "Booted" : "Shutdown", isAvailable: true });
  return JSON.stringify({
    devices: {
      "com.apple.CoreSimulator.SimRuntime.iOS-18-1": [device("OLD-PHONE", "iPhone 16 Pro")],
      "com.apple.CoreSimulator.SimRuntime.iOS-26-4": [device("AGENT-SIM", "Agent Deeplinks T3"), device("NEW-PHONE", "iPhone 17 Pro")],
      "com.apple.CoreSimulator.SimRuntime.watchOS-11-1": [device("WATCH", "Apple Watch")],
    },
  });
}

describe("project CLI", () => {
  test("lists registered commands in human and JSON help output", async () => {
    const human = createRecorder();
    expect(await runCli({ argv: ["--help"], commands, rootDir: templateRoot, cwd: templateRoot, io: human.io })).toBe(0);
    expect(human.out()).toContain("Usage: pnpm cli <command> [options]");
    expect(human.out()).toContain("status");

    const structured = createRecorder();
    expect(await runCli({ argv: ["help", "--json"], commands, rootDir: templateRoot, cwd: templateRoot, io: structured.io })).toBe(0);
    expect(parseJson(structured.out())).toEqual({
      ok: true,
      command: "help",
      data: {
        commands: [
          {
            name: "status",
            summary: "Inspect workspace packages, specs, and generated outputs",
            usage: "pnpm cli status [--package <name|path>] [--json]",
            flags: {
              package: {
                kind: "string",
                short: "p",
                description: "Filter to one workspace package by name or relative path",
              },
            },
          },
          {
            name: "deploy",
            summary: "Plan, deploy, verify, or destroy Cloudflare infrastructure via Alchemy",
            usage: "pnpm cli deploy [--stage <name>] [--dry-run] [--verify] [--destroy] [--url <url>] [--json]",
            flags: {
              stage: {
                kind: "string",
                short: "s",
                description: "Target stage (defaults to worktree-scoped dev_<user>_<worktree>)",
              },
              "dry-run": {
                kind: "boolean",
                description: "Run `alchemy plan` without mutating cloud resources",
              },
              verify: {
                kind: "boolean",
                description: "Verify live HTTP endpoints after deploy (or verify --url directly)",
              },
              destroy: {
                kind: "boolean",
                description: "Destroy resources for the target stage",
              },
              url: {
                kind: "string",
                description: "Explicit base URL to verify when running --verify",
              },
            },
          },
          {
            name: "device",
            summary: "Serve the app on the local network with hot reload, and print a QR code for a phone",
            usage: "pnpm cli device [--app <path>] [--port <number>] [--host <address>] [--ios] [--android] [--capacitor] [--target <device>] [--https] [--json]",
            flags: {
              app: { kind: "string", short: "a", description: "App package to serve (defaults to apps/app)" },
              port: { kind: "string", short: "p", description: "Port to serve on, and no other (defaults to the app's Vite port, or the next free one)" },
              host: { kind: "string", description: "IPv4 address to serve on (defaults to every network address, Wi-Fi and Ethernet listed first)" },
              ios: { kind: "boolean", description: "Open the app in an iOS Simulator, booting one if none is" },
              android: { kind: "boolean", description: "Open the app in an Android emulator, or a phone attached over USB, booting the only AVD if none is attached" },
              capacitor: { kind: "boolean", description: "Launch via Capacitor native shell with an ephemeral dev server config (composable with --ios / --android)" },
              target: { kind: "string", description: "The simulator's name or UDID, or the AVD's name or adb serial, to open with --ios or --android" },
              https: { kind: "boolean", description: "Serve over HTTPS with a self-signed certificate, for what a phone's browser allows only on a secure page" },
            },
          },
          {
            name: "emulate",
            summary: "Audit and manage emulators, discover website twins, capture API shapes or verify parity",
            usage: "pnpm cli emulate <audit|status|twins|bindings|capture|verify|start|stop|ps> [options] [--json]",
            flags: {
              manifest: { kind: "string", multiple: true, description: "Path to emulator manifest (defaults to emulators/manifest.json)" },
              "strict-verified": { kind: "boolean", description: "Fail status if any emulator is unverified or stale" },
              service: { kind: "string", multiple: true, description: "Registered emulator service name" },
              timeout: { kind: "string", multiple: true, description: "Milliseconds to wait for each emulator to start or stop" },
              url: { kind: "string", multiple: true, description: "Live URL for capture or loopback catalog origin for twins and bindings" },
              run: { kind: "string", multiple: true, description: "Isolated run name for website twins" },
              tasks: { kind: "boolean", description: "Read local website practice tasks and completion for this run" },
              providers: { kind: "boolean", description: "List native website API methods and example URLs without opening them" },
              method: { kind: "string", description: "HTTP method for capture or verify" },
              header: { kind: "string", multiple: true, description: "HTTP header in Key: Value format for capture or verify" },
              body: { kind: "string", description: "JSON or text request body for capture or verify" },
              out: { kind: "string", description: "Output file path for redacted capture" },
              capture: { kind: "string", description: "Path to redacted real-API capture file for verify" },
              "emulator-url": { kind: "string", multiple: true, description: "Local emulator URL for verify or provider origin for bindings" },
              path: { kind: "string", description: "Request path override on the emulator for verify" },
              "allow-extra-keys": { kind: "boolean", description: "Allow extra keys in emulator responses during verify" },
              "ignore-key": { kind: "string", multiple: true, description: "Response key to ignore during shape diffing" },
            },
          },
          {
            name: "qa",
            summary: "Plan, run, record, or inspect cached story-driven QA over spec/**/*.md stories",
            usage: "pnpm cli qa <plan|run|record|status|clean> [options] [--json]",
            flags: {
              changed: { kind: "boolean", description: "Scope QA to stories affected by uncommitted or branch changes" },
              base: { kind: "string", description: "Base git ref for computing changed files" },
              story: { kind: "string", description: "Filter or select a story by id, slug, or title query" },
              all: { kind: "boolean", description: "Select every story regardless of changed files" },
              "no-cache": { kind: "boolean", description: "Run selected story tests without reusing cached QA receipts" },
              summary: { kind: "boolean", description: "Omit the full per-story list from qa plan, run, or status output" },
              status: { kind: "string", description: "Receipt status (pass or fail) for qa record" },
              evidence: { kind: "string", description: "Evidence bundle path for qa record" },
              note: { kind: "string", description: "Short note for qa record" },
              branch: { kind: "string", description: "Branch name override for QA receipts" },
            },
          },
        ],
      },
    });

    const single = createRecorder();
    expect(await runCli({ argv: ["status", "--help", "--json"], commands, rootDir: templateRoot, cwd: templateRoot, io: single.io })).toBe(0);
    expect(parseJson(single.out())).toEqual({
      ok: true,
      command: "help",
      data: {
        name: "status",
        summary: "Inspect workspace packages, specs, and generated outputs",
        usage: "pnpm cli status [--package <name|path>] [--json]",
        flags: {
          package: {
            kind: "string",
            short: "p",
            description: "Filter to one workspace package by name or relative path",
          },
        },
      },
    });
  });

  test("status inspects workspace packages and specs and supports filtering", async () => {
    const all = createRecorder();
    expect(await runCli({ argv: ["status", "--json"], commands, rootDir: templateRoot, cwd: templateRoot, io: all.io })).toBe(0);
    const parsed = parseJson(all.out()) as {
      readonly ok: boolean;
      readonly command: string;
      readonly data: {
        readonly project: string;
        readonly specs: readonly string[];
        readonly packages: readonly { readonly name: string; readonly path: string }[];
      };
    };
    expect(parsed.ok).toBe(true);
    expect(parsed.command).toBe("status");
    expect(parsed.data.specs).toContain("spec/index.md");
    expect(parsed.data.packages.map((pkg) => pkg.name)).toEqual(["@repo/app", "@repo/cli", "@repo/design-system", "@repo/ui"]);

    const filtered = createRecorder();
    expect(await runCli({ argv: ["status", "-p", "@repo/app", "--json"], commands, rootDir: templateRoot, cwd: templateRoot, io: filtered.io })).toBe(0);
    const filteredParsed = parseJson(filtered.out()) as {
      readonly ok: boolean;
      readonly command: string;
      readonly data: {
        readonly packages: readonly { readonly name: string; readonly path: string }[];
      };
    };
    expect(filteredParsed.ok).toBe(true);
    expect(filteredParsed.command).toBe("status");
    expect(filteredParsed.data.packages.map((pkg) => ({ name: pkg.name, path: pkg.path }))).toEqual([
      { name: "@repo/app", path: "apps/app" },
    ]);

    const missing = createRecorder();
    expect(await runCli({ argv: ["status", "--package", "@repo/missing", "--json"], commands, rootDir: templateRoot, cwd: templateRoot, io: missing.io })).toBe(1);
    const missingParsed = parseJson(missing.out()) as { readonly ok: boolean; readonly command: string; readonly error: string };
    expect(missingParsed.ok).toBe(false);
    expect(missingParsed.command).toBe("status");
    expect(missingParsed.error).toContain("@repo/missing");
  });

  test("status reads a flow-style packages list from pnpm-workspace.yaml", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "status-flow-"));
    try {
      const files: Readonly<Record<string, string>> = {
        "package.json": JSON.stringify({ name: "scratch", private: true }),
        "pnpm-workspace.yaml": "packages: ['libs/*', \"!libs/skip\"]\n",
        "libs/one/package.json": JSON.stringify({ name: "one", private: true }),
        "libs/skip/package.json": JSON.stringify({ name: "skip", private: true }),
        "apps/app/package.json": JSON.stringify({ name: "@repo/app", private: true }),
      };
      for (const [file, content] of Object.entries(files)) {
        fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
        fs.writeFileSync(path.join(root, file), content);
      }
      const rec = createRecorder();
      expect(await runCli({ argv: ["status", "--json"], commands, rootDir: root, cwd: root, io: rec.io })).toBe(0);
      const parsed = parseJson(rec.out()) as {
        readonly data: { readonly packages: readonly { readonly name: string; readonly path: string }[] };
      };
      expect(parsed.data.packages.map((pkg) => ({ name: pkg.name, path: pkg.path }))).toEqual([
        { name: "one", path: "libs/one" },
      ]);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  test("returns exit code 2 on unknown commands and unknown flags", async () => {
    const unknownCmd = createRecorder();
    expect(await runCli({ argv: ["nope"], commands, rootDir: templateRoot, cwd: templateRoot, io: unknownCmd.io })).toBe(2);
    expect(unknownCmd.err()).toContain('Unknown command "nope"');

    const unknownFlag = createRecorder();
    expect(await runCli({ argv: ["status", "--bogus", "--json"], commands, rootDir: templateRoot, cwd: templateRoot, io: unknownFlag.io })).toBe(2);
    expect(parseJson(unknownFlag.out())).toMatchObject({
      ok: false,
      command: "status",
    });

    const failing = defineCommand({
      name: "boom",
      summary: "Throws at runtime",
      run: () => {
        throw new Error("corrupt state");
      },
    });

    const textFailure = createRecorder();
    expect(await runCli({ argv: ["boom"], commands: [failing], rootDir: templateRoot, cwd: templateRoot, io: textFailure.io })).toBe(1);
    expect(textFailure.err()).toBe("error: corrupt state\n");

    const jsonFailure = createRecorder();
    expect(await runCli({ argv: ["boom", "--json"], commands: [failing], rootDir: templateRoot, cwd: templateRoot, io: jsonFailure.io })).toBe(1);
    expect(parseJson(jsonFailure.out())).toEqual({
      ok: false,
      command: "boom",
      error: "corrupt state",
    });
  });

  test("defineCommand parses typed flags and positionals for custom levers", async () => {
    const custom = defineCommand({
      name: "echo",
      summary: "Echo input",
      flags: {
        upper: { kind: "boolean", short: "u", description: "Uppercase output" },
        prefix: { kind: "string", description: "Prefix text" },
      },
      run: ({ flags, positionals }) => {
        const joined = positionals.join(" ");
        const body = flags.upper ? joined.toUpperCase() : joined;
        const text = flags.prefix ? `${flags.prefix}:${body}` : body;
        return { ok: true, data: { text }, lines: [text] };
      },
    });

    const recorded = createRecorder();
    expect(await runCli({
      argv: ["echo", "-u", "--prefix", "ok", "hello", "world"],
      commands: [custom],
      rootDir: templateRoot,
      cwd: templateRoot,
      io: recorded.io,
    })).toBe(0);
    expect(recorded.out()).toBe("ok:HELLO WORLD\n");

    const flagValue = createRecorder();
    expect(await runCli({
      argv: ["echo", "--prefix=--help", "hi"],
      commands: [custom],
      rootDir: templateRoot,
      cwd: templateRoot,
      io: flagValue.io,
    })).toBe(0);
    expect(flagValue.out()).toBe("--help:hi\n");

    const ambiguousFlagValue = createRecorder();
    expect(await runCli({
      argv: ["echo", "--prefix", "--help", "hi"],
      commands: [custom],
      rootDir: templateRoot,
      cwd: templateRoot,
      io: ambiguousFlagValue.io,
    })).toBe(2);
    expect(ambiguousFlagValue.out()).toBe("");

    const bundledHelp = createRecorder();
    expect(await runCli({
      argv: ["echo", "-uh"],
      commands: [custom],
      rootDir: templateRoot,
      cwd: templateRoot,
      io: bundledHelp.io,
    })).toBe(0);
    expect(bundledHelp.out()).toContain("Usage: pnpm cli echo [options]");

    const passthrough = createRecorder();
    expect(await runCli({
      argv: ["echo", "--", "--help"],
      commands: [custom],
      rootDir: templateRoot,
      cwd: templateRoot,
      io: passthrough.io,
    })).toBe(0);
    expect(passthrough.out()).toBe("--help\n");

    expect(() => defineCommand({ name: "help", summary: "Reserved", run: () => ({ ok: true, data: null }) })).toThrow();
    expect(() => defineCommand({
      name: "bad",
      summary: "Reserved flag",
      flags: { json: { kind: "boolean", description: "Reserved" } },
      run: () => ({ ok: true, data: null }),
    })).toThrow();
    expect(() => defineCommand({
      name: "bad-short",
      summary: "Reserved short",
      flags: { header: { kind: "string", short: "h", description: "Reserved" } },
      run: () => ({ ok: true, data: null }),
    })).toThrow();
    await expect(runCli({
      argv: ["echo"],
      commands: [custom, custom],
      rootDir: templateRoot,
      cwd: templateRoot,
      io: createRecorder().io,
    })).rejects.toThrow(/Duplicate CLI command/);
  });

  test("executes directly on Node 26 via src/main.ts", () => {
    const stdout = execFileSync(process.execPath, [mainPath, "status", "--json"], {
      cwd: templateRoot,
      encoding: "utf8",
    });
    const parsed = parseJson(stdout) as {
      readonly ok: boolean;
      readonly command: string;
      readonly data: {
        readonly packages: readonly { readonly name: string }[];
      };
    };
    expect(parsed.ok).toBe(true);
    expect(parsed.command).toBe("status");
    expect(parsed.data.packages.map((pkg) => pkg.name)).toContain("@repo/cli");
  });

  test.concurrent("the app's own dev server, as pnpm dev starts it, tells its folder only to a request from this computer that names it by an address or localhost and that no page sent", async () => {
    const appDir = path.join(templateRoot, "apps/app");
    const dev = await (await import("vite")).createServer({ root: appDir, configFile: path.join(appDir, "vite.config.ts"), logLevel: "silent", server: { host: "127.0.0.1", port: await freePort(), strictPort: true, allowedHosts: true } });
    try {
      await dev.listen();
      const devPort = (dev.httpServer?.address() as AddressInfo).port;
      const folderFor = (host: string, headers: http.OutgoingHttpHeaders = {}) => new Promise<string>((resolve, reject) => {
        http.get({ host: "127.0.0.1", port: devPort, path: "/__vibestack/app-dir", headers: { host: `${host}:${String(devPort)}`, ...headers } }, (response) => { void readText(response).then(resolve, reject); }).once("error", reject);
      });
      const answered = { localhost: await folderFor("localhost"), address: await folderFor("127.0.0.1"), rebound: await folderFor("rebind.example"), page: await folderFor("localhost", { origin: "http://localhost:1" }), fetched: await folderFor("localhost", { "sec-fetch-site": "same-site" }) };
      const told = (answer: string) => answer.includes(fs.realpathSync(appDir));
      expect({ ...answered, rebound: told(answered.rebound), page: told(answered.page), fetched: told(answered.fetched) }).toEqual({ localhost: fs.realpathSync(appDir), address: fs.realpathSync(appDir), rebound: false, page: false, fetched: false });
    } finally {
      await dev.close();
    }
  }, 120_000);

  test.concurrent("device refuses a port another project's server of the same app name holds and serves over HTTPS", async () => {
    const deviceArgs = (port: string) => [mainPath, "device", "--json", "--host", "127.0.0.1", "--port", port];
    const devices = fakeDevices();
    try {
      const other = http.createServer((_req, res) => { res.end(JSON.stringify({ name: "@repo/app" })); });
      await new Promise<void>((resolve) => { other.listen(0, "127.0.0.1", resolve); });
      try {
        const otherPort = String((other.address() as AddressInfo).port);
        const refused = spawnSync(process.execPath, deviceArgs(otherPort), { cwd: templateRoot, encoding: "utf8", env: devices.env, timeout: 300_000 });
        expect({ status: refused.status, report: parseJson(refused.stdout), calls: devices.calls() }).toEqual({ status: 1, report: { ok: false, command: "device", error: `port ${otherPort} is in use by another server: pass a free --port.` }, calls: [] });
      } finally {
        await new Promise<void>((resolve) => { other.close(() => { resolve(); }); });
      }
      const run = (extra: readonly string[], runArgs: readonly string[]) => spawnSync(process.execPath, [...runArgs, ...extra], { cwd: templateRoot, encoding: "utf8", env: devices.env, timeout: 300_000 });
      const refusal = (ran: ReturnType<typeof run>) => ({ status: ran.status, error: (parseJson(ran.stdout) as { readonly error: string }).error });
      const securePort = String(await freePort());
      const secureArgs = [...deviceArgs(securePort), "--https"];
      const tlsDir = path.join(templateRoot, ".cache", "device-tls");
      fs.mkdirSync(tlsDir, { recursive: true });
      fs.writeFileSync(path.join(tlsDir, "cert.pem"), "corrupt-cert");
      fs.writeFileSync(path.join(tlsDir, "key.pem"), "corrupt-key");
      const secure = spawn(process.execPath, secureArgs, { cwd: templateRoot, env: devices.env, stdio: ["ignore", "pipe", "inherit"] });
      try {
        const secured = { ok: true, data: { port: Number(securePort), urls: [`https://127.0.0.1:${securePort}/`] } };
        expect(await firstReport(secure)).toMatchObject({ ...secured, data: { ...secured.data, reused: false } });
        if (process.platform !== "win32") {
          expect(fs.statSync(path.join(tlsDir, "key.pem")).mode & 0o777).toBe(0o600);
        }
        expect(parseJson(run([], secureArgs).stdout)).toMatchObject({ ...secured, data: { ...secured.data, reused: true } });
        expect(refusal(run([], deviceArgs(securePort)))).toEqual({ status: 1, error: `port ${securePort} is in use by another server: pass a free --port.` });
      } finally {
        secure.kill();
        await once(secure, "exit");
      }
    } finally {
      devices.remove();
    }
  }, 300_000);

  test("device serves the app with its hot-reload socket, forwards it to each attached Android device until it stops, reuses that server without building or changing directory, and opens it in the iOS Simulator and an Android emulator it chooses", async () => {
    const deviceArgs = (port: string) => [mainPath, "device", "--json", "--host", "127.0.0.1", "--port", port];
    const devices = fakeDevices();
    const port = String(await freePort());
    const args = deviceArgs(port);
    const local = `http://localhost:${port}/`;
    const forwardPhone = `adb -s PHONE-1 reverse tcp:${port} tcp:${port}`;
    const phones = "PHONE-1\tdevice\nPHONE-2\tunauthorized\n";
    devices.answer("adb devices", `List of devices attached\n${phones}\n`);
    devices.answer("adb track-devices", `* daemon started successfully\n${[phones, "", phones].map(trackedListing).join("")}`);
    const serving = (serveArgs: readonly string[]) => spawn(process.execPath, serveArgs, { cwd: templateRoot, env: devices.env, stdio: ["ignore", "pipe", "inherit"] });
    const first = serving(args);
    try {
      const started = await firstReport(first) as { readonly data: { readonly urls: readonly [string, ...string[]] } };
      expect(started).toMatchObject({ ok: true, command: "device", data: { app: "apps/app", reused: false, port: Number(port), urls: [`http://127.0.0.1:${port}/`], forwarded: [{ serial: "PHONE-1", ports: [Number(port)], url: local }] } });
      expect(started).not.toHaveProperty("data.usb");
      const [url] = started.data.urls;
      expect((await fetch(url)).status).toBe(200);
      const socket = await hmrSocket(url);
      const [message] = await once(socket, "message") as [MessageEvent<string>];
      socket.close();
      expect(parseJson(message.data)).toEqual({ type: "connected" });

      const again = parseJson(execFileSync(process.execPath, args, { cwd: templateRoot, encoding: "utf8", env: devices.env, timeout: 300_000 }));
      expect(again).toEqual({ ...started, data: { ...started.data, reused: true } });

      devices.answer("xcrun simctl list devices available --json", simulatorList(["AGENT-SIM", "NEW-PHONE"]));
      devices.answer("adb devices", "List of devices attached\n\n");
      devices.answer("emulator -list-avds", "INFO    | Storing crashdata in: /tmp/crash\nPixel_API_35\nOther_AVD\n");
      const ambiguous = (platform: string) => spawnSync(process.execPath, [...args, `--${platform}`], { cwd: templateRoot, encoding: "utf8", env: devices.env, timeout: 60_000 });
      for (const [platform, listed] of [["ios", "Agent Deeplinks T3 (AGENT-SIM), iPhone 17 Pro (NEW-PHONE)"], ["android", "AVDs: Pixel_API_35, Other_AVD"]] as const) {
        const refused = ambiguous(platform);
        expect(refused.status).toBe(2);
        expect((parseJson(refused.stdout) as { readonly error: string }).error).toContain(listed);
      }
      const fresh = spawnSync(process.execPath, [mainPath, "device", "--host", "127.0.0.1", "--port", String(await freePort()), "--android"], { cwd: templateRoot, encoding: "utf8", env: devices.env, timeout: 60_000 });
      expect({ status: fresh.status, err: fresh.stderr }).toEqual({ status: 2, err: "error: Pass --target with the device to open (attached: none; AVDs: Pixel_API_35, Other_AVD).\n" });

      const earlier = devices.calls().length;
      devices.answer("xcrun simctl list devices available --json", simulatorList([]));
      devices.answer("emulator -list-avds", "Pixel_API_35\n");
      const opened = parseJson(execFileSync(process.execPath, [...args, "--ios", "--android"], { cwd: templateRoot, encoding: "utf8", env: devices.env, timeout: 300_000 })) as { readonly data: { readonly opened: readonly [unknown, { readonly device: string }] } };
      const serial = opened.data.opened[1].device;
      expect(opened).toMatchObject({
        ok: true,
        data: {
          reused: true,
          opened: [
            { platform: "ios", device: "NEW-PHONE", name: "iPhone 17 Pro", booted: true, url: local },
            { platform: "android", device: expect.stringMatching(/^emulator-\d+$/) as string, name: "Pixel_API_35", booted: true, url: local },
          ],
          forwarded: [{ serial, ports: [Number(port)], url: local }],
        },
      });
      expect(opened).not.toHaveProperty("data.usb");
      const calls = devices.calls().slice(earlier);
      expect(calls).toContain(`emulator -avd Pixel_API_35 -port ${serial.replace("emulator-", "")}`);
      expect(calls.filter((call) => !call.startsWith("emulator -avd"))).toEqual([
        "xcrun simctl list devices available --json",
        "defaults read com.apple.iphonesimulator CurrentDeviceUDID",
        "adb devices",
        "emulator -list-avds",
        "xcrun simctl bootstatus NEW-PHONE -b",
        "open -a Simulator --args -CurrentDeviceUDID NEW-PHONE",
        `adb -s ${serial} wait-for-device shell while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 1; done`,
        "xcrun simctl launch NEW-PHONE com.apple.mobilesafari",
        `xcrun simctl openurl NEW-PHONE ${local}`,
        `adb -s ${serial} reverse tcp:${port} tcp:${port}`,
        `adb -s ${serial} shell am start -a android.intent.action.VIEW -d ${local}`,
        "adb devices",
      ]);

      const booting = devices.calls().length;
      devices.answer("adb devices", "List of devices attached\nemulator-5560\toffline\n\n");
      devices.answer("adb -s emulator-5560 emu avd name", "Pixel_API_35\r\nOK\r\n");
      const attached = parseJson(execFileSync(process.execPath, [...args, "--android", "--target", "Pixel_API_35"], { cwd: templateRoot, encoding: "utf8", env: devices.env, timeout: 300_000 }));
      expect(attached).toMatchObject({ ok: true, data: { opened: [{ platform: "android", device: "emulator-5560", name: "Pixel_API_35", booted: false, url: local }] } });
      expect(devices.calls().slice(booting).filter((call) => call.startsWith("emulator") || call.includes(" reverse "))).toEqual(["emulator -list-avds", `adb -s emulator-5560 reverse tcp:${port} tcp:${port}`]);

      const run = (extra: readonly string[], runArgs: readonly string[] = args) => spawnSync(process.execPath, [...runArgs, ...extra], { cwd: templateRoot, encoding: "utf8", env: devices.env, timeout: 300_000 });
      const refusal = (ran: ReturnType<typeof run>) => ({ status: ran.status, error: (parseJson(ran.stdout) as { readonly error: string }).error });
      const beforeRefusals = devices.calls().length;
      expect(refusal(run(["--ios", "--android", "--target", "Pixel_API_35"]))).toEqual({ status: 2, error: "--target names one device: pass it with --ios or with --android." });
      expect(refusal(run(["--ios"], [mainPath, "device", "--json", "--host", "192.0.2.1", "--port", port]))).toEqual({ status: 2, error: "--ios and --android open the app at localhost, which a server on --host 192.0.2.1 does not answer: pass --host 127.0.0.1, or no --host." });
      expect(refusal(run(["--ios", "--https"]))).toEqual({ status: 2, error: "--ios and --android open localhost, which a browser already treats as secure: drop --https." });
      expect(devices.calls()).toHaveLength(beforeRefusals);

      devices.answer("defaults read com.apple.iphonesimulator CurrentDeviceUDID", "OLD-PHONE\n");
      const openedIos = (extra: readonly string[]) => (parseJson(run(["--ios", ...extra]).stdout) as { readonly data: { readonly opened: readonly [{ readonly device: string }] } }).data.opened[0].device;
      expect([openedIos([]), openedIos(["--target", "iPhone 17 Pro"]), openedIos(["--target", "OLD-PHONE"])]).toEqual(["OLD-PHONE", "NEW-PHONE", "OLD-PHONE"]);

      devices.answer("adb devices", "List of devices attached\n\n");
      devices.emulatorDies(true);
      const died = refusal(run(["--android"]));
      devices.emulatorDies(false);
      expect(died).toEqual({ status: 1, error: expect.stringMatching(new RegExp(`^The emulator stopped before Pixel_API_35 booted; its output is in ${devices.dir}/vibestack-emulator-\\w+/Pixel_API_35\\.log\\.$`)) as string });

      devices.answer("adb devices", "List of devices attached\nemulator-5560\tdevice\n\n");
      devices.answer(`adb -s emulator-5560 shell am start -a android.intent.action.VIEW -d ${local}`, "Starting: Intent { act=android.intent.action.VIEW }\nError: Activity not started, unable to resolve Intent\n");
      expect(refusal(run(["--android"]))).toEqual({ status: 1, error: `emulator-5560 could not open ${local}: Starting: Intent { act=android.intent.action.VIEW }\nError: Activity not started, unable to resolve Intent` });

      const unnamed = devices.calls().length;
      devices.fail("adb -s emulator-5560 emu avd name", "error: connection refused\n");
      expect(refusal(run(["--android", "--target", "Pixel_API_35"]))).toEqual({ status: 1, error: "emulator-5560 did not say which AVD it runs, so Pixel_API_35 may be running there already: pass --target emulator-5560 to open it. error: connection refused" });
      expect(devices.calls().slice(unnamed).filter((call) => call.startsWith("emulator -avd"))).toEqual([]);

      const human = createRecorder();
      const cwd = process.cwd();
      for (const name of ["PATH", "ANDROID_HOME", "ANDROID_SDK_ROOT", "FAKE_DEVICES"]) vi.stubEnv(name, devices.env[name]);
      expect(await runCli({ argv: ["device", "--app", "apps/app", "--host", "127.0.0.1", "--port", port], commands, rootDir: templateRoot, cwd: templateRoot, io: human.io })).toBe(0);
      expect({ cwd: process.cwd(), built: human.err() }).toEqual({ cwd, built: "" });
      expect(human.out()).toContain(`Android emulator: pnpm cli device --android --app apps/app --port ${port} --host 127.0.0.1`);
      expect(human.out().includes(`iOS Simulator: pnpm cli device --ios --app apps/app --port ${port} --host 127.0.0.1`)).toBe(process.platform === "darwin");

      first.kill();
      expect(await once(first, "exit")).toEqual([0, null]);
      expect(devices.calls().filter((call) => call.includes("PHONE-") && call.endsWith(`tcp:${port}`))).toEqual([forwardPhone, forwardPhone, forwardPhone, `adb -s PHONE-1 reverse --remove tcp:${port}`]);
    } finally {
      vi.unstubAllEnvs();
      first.kill();
      devices.remove();
    }
  }, 600_000);

  test("device in a project of its own builds it, forwards the ports its Vite config proxies to, regenerates gen/ when a spec is saved, keeps its port and that watch across a Vite restart, removes its forwards when opening fails or it is interrupted, shows the addresses of --host 0.0.0.0, and does not reuse that server for --host 127.0.0.1", async () => {
    const devices = fakeDevices();
    const proxied = await freePort();
    const { root, main } = scratchProject(proxied);
    devices.install(path.join(root, "node_modules/.bin/spec"));
    devices.answer("adb devices", "List of devices attached\nemulator-5560\tdevice\n\n");
    devices.answer("adb -s emulator-5560 emu avd name", "Scratch_AVD\r\nOK\r\n");
    const device = (args: readonly string[]) => [main, "device", "--json", ...args];
    const reverses = (from: number, at: string) => devices.calls().slice(from).filter((call) => call.startsWith("adb -s emulator-5560 reverse ") && (call.endsWith(`tcp:${at}`) || call.endsWith(`tcp:${String(proxied)}`))).sort();
    const forwards = (at: string) => [`adb -s emulator-5560 reverse tcp:${at} tcp:${at}`, `adb -s emulator-5560 reverse tcp:${String(proxied)} tcp:${String(proxied)}`];
    const removals = (at: string) => [`adb -s emulator-5560 reverse --remove tcp:${at}`, `adb -s emulator-5560 reverse --remove tcp:${String(proxied)}`];
    const port = String(await freePort());
    const local = `http://localhost:${port}/`;
    const serving = spawn(process.execPath, device(["--host", "127.0.0.1", "--port", port, "--android"]), { cwd: root, env: devices.env, stdio: ["ignore", "pipe", "inherit"] });
    try {
      expect(await firstReport(serving)).toMatchObject({ ok: true, data: { reused: false, port: Number(port), opened: [{ platform: "android", device: "emulator-5560", name: "Scratch_AVD", booted: false, url: local }], forwarded: [{ serial: "emulator-5560", ports: [Number(port), proxied], url: local }] } });
      expect(reverses(0, port)).toEqual(forwards(port).sort());

      const generated = () => devices.calls().filter((call) => call === "spec gen --if-valid").length;
      const spec = path.join(root, "spec/index.md");
      fs.writeFileSync(path.join(root, "spec/lock.json"), "{}\n");
      await fs.promises.truncate(spec);
      await fs.promises.appendFile(spec, "# Scratch\n\nSaved.\n");
      await vi.waitFor(() => { expect(generated()).toBe(1); }, { timeout: 30_000, interval: 100 });

      const socket = await hmrSocket(local);
      await once(socket, "open");
      const restarted = once(socket, "close");
      fs.appendFileSync(path.join(root, "apps/app/vite.config.ts"), "\n");
      await restarted;
      expect(generated()).toBe(1);
      fs.writeFileSync(`${spec}.tmp`, "# Scratch\n\nSaved again.\n");
      fs.renameSync(`${spec}.tmp`, spec);
      await vi.waitFor(async () => { expect((await fetch(local)).status).toBe(200); }, { timeout: 30_000, interval: 100 });
      await vi.waitFor(() => { expect(generated()).toBe(2); }, { timeout: 30_000, interval: 100 });

      const failing = String(await freePort());
      const failingUrl = `http://localhost:${failing}/`;
      devices.answer(`adb -s emulator-5560 shell am start -a android.intent.action.VIEW -d ${failingUrl}`, "Error: Activity not started\n");
      const beforeFailing = devices.calls().length;
      const failed = spawnSync(process.execPath, device(["--host", "127.0.0.1", "--port", failing, "--android"]), { cwd: root, encoding: "utf8", env: devices.env, timeout: 300_000 });
      expect({ status: failed.status, report: parseJson(failed.stdout), reverses: reverses(beforeFailing, failing) }).toEqual({ status: 1, report: { ok: false, command: "device", error: `emulator-5560 could not open ${failingUrl}: Error: Activity not started` }, reverses: [...forwards(failing), ...removals(failing)].sort() });

      const wide = String(await freePort());
      const networked = Object.values(os.networkInterfaces()).flat().some((entry) => entry?.family === "IPv4" && !entry.internal);
      const everywhere = spawn(process.execPath, device(["--host", "0.0.0.0", "--port", wide]), { cwd: root, env: devices.env, stdio: ["ignore", "pipe", "inherit"] });
      try {
        const report = await firstReport(everywhere) as { readonly data: { readonly urls: readonly string[] } };
        expect(report.data.urls.filter((url) => url.includes("0.0.0.0"))).toEqual([]);
        const narrowed = spawnSync(process.execPath, device(["--host", "127.0.0.1", "--port", wide]), { cwd: root, encoding: "utf8", env: devices.env, timeout: 300_000 });
        expect({ status: narrowed.status, report: parseJson(narrowed.stdout) }).toMatchObject(networked
          ? { status: 1, report: { ok: false, error: `The server on port ${wide} serves this app on every network address, which --host 127.0.0.1 keeps it off: stop it, or pass a free --port.` } }
          : { status: 0, report: { ok: true, data: { reused: true } } });
      } finally {
        everywhere.kill();
        await once(everywhere, "exit");
      }

      const beforeStop = devices.calls().length;
      serving.kill("SIGINT");
      expect(await once(serving, "exit")).toEqual([0, null]);
      expect(generated()).toBe(2);
      expect(reverses(beforeStop, port)).toEqual(removals(port).sort());
    } finally {
      serving.kill();
      devices.remove();
      fs.rmSync(root, { recursive: true, force: true });
    }
  }, 600_000);

  test.concurrent("a design token edit restyles the served app without a restart, a .vibe edit reaches the page as a hot update that its entry takes without running again, so the page does not reload and keeps what was typed and where focus was while the machine's state comes from the new layer, and a broken tokens.json shows as an error until it is fixed", async ({ expect }) => {
    const { root, app, tokens } = scratchApp();
    const { createServer } = await import("vite");
    const server = await createServer({ root: app, configFile: path.join(app, "vite.config.ts"), logLevel: "silent", server: { port: await freePort(), strictPort: true, watch: { usePolling: true, interval: 50 } } });
    try {
      await server.listen();
      const url = server.resolvedUrls?.local[0] ?? "";
      const stylesheet = async () => (await fetch(new URL("src/main.css", url))).text();
      const original = JSON.parse(fs.readFileSync(tokens, "utf8")) as { readonly color: { readonly light: Readonly<Record<string, string>> & { readonly primary: string }; readonly dark: Readonly<Record<string, string>> } };
      expect(await stylesheet()).toContain(`--primary: ${original.color.light.primary};`);

      const socket = await hmrSocket(url);
      await once(socket, "open");
      const primary = "oklch(0.45 0.2 277)";
      const fastRestyled = nextHmrMessage(
        socket,
        (message) => message.type === "custom" && message.event === "vibestack:tokens" && (message.data?.css?.includes(`--primary: ${primary};`) ?? false),
      );
      fs.writeFileSync(tokens, `${JSON.stringify({ ...original, color: { ...original.color, light: { ...original.color.light, primary } } }, null, 2)}\n`);
      await fastRestyled;
      await expect.poll(stylesheet, { timeout: 10_000 }).toContain(`--primary: ${primary};`);

      const structuralRestyled = nextHmrMessage(socket, (message) => message.updates?.some((update) => update.path === "/src/main.css") === true);
      const structural = `${JSON.stringify({
        ...original,
        color: {
          ...original.color,
          light: { ...original.color.light, primary, brand: "oklch(0.55 0.2 30)" },
          dark: { ...original.color.dark, brand: "oklch(0.75 0.18 30)" },
        },
      }, null, 2)}\n`;
      fs.writeFileSync(tokens, structural);
      await structuralRestyled;
      expect(await stylesheet()).toContain("--brand: oklch(0.55 0.2 30);");
      expect(fs.readFileSync(path.join(path.dirname(tokens), "generated/theme.css"), "utf8")).toContain("--color-brand");

      const loaded = await Promise.all(["src/main.tsx", "src/App.tsx", "src/greeter.vibe"].map((module) => fetch(new URL(module, url))));
      expect(loaded.map((response) => response.status)).toEqual([200, 200, 200]);
      const browser = await chromium.launch();
      try {
        const page = await browser.newPage();
        await page.goto(url);
        const named = page.getByLabel("Name");
        const greetings = () => page.getByLabel("Greetings").textContent();
        await named.fill("Ada");
        await page.getByRole("button", { name: "Greet" }).click();
        await expect.poll(greetings, { timeout: 10_000 }).toBe("1");
        await named.fill("Grace");
        await page.evaluate(() => Object.assign(window, { typedInto: document.activeElement }));
        const greeter = path.join(app, "src/greeter.vibe");
        const rewired = nextHmrMessage(socket, (message) => message.type === "full-reload" || message.updates?.some((update) => update.path === "/src/main.tsx") === true);
        fs.writeFileSync(greeter, fs.readFileSync(greeter, "utf8").replace('stored("greeter")', 'stored("greeted")'));
        expect((await rewired).updates?.filter((update) => update.path.endsWith(".tsx")).map((update) => `${update.path} takes ${update.acceptedPath ?? ""}`).sort())
          .toEqual(["/src/App.tsx takes /src/App.tsx", "/src/main.tsx takes /src/greeter.vibe"]);
        await expect.poll(greetings, { timeout: 10_000 }).toBe("0");
        expect(await page.evaluate(() => {
          const field = document.querySelector<HTMLInputElement>("input[aria-label=Name]");
          return { kept: "typedInto" in window && window.typedInto === field, typed: field?.value, focused: document.activeElement === field };
        })).toEqual({ kept: true, typed: "Grace", focused: true });
      } finally {
        await browser.close();
      }

      const refused = nextHmrMessage(socket, (message) => message.type === "error");
      fs.writeFileSync(tokens, "{");
      await refused;
      const restored = nextHmrMessage(socket, (message) => message.updates?.some((update) => update.path === "/src/main.css") === true);
      fs.writeFileSync(tokens, structural);
      await restored;
      socket.close();
      expect(await stylesheet()).toContain("--brand: oklch(0.55 0.2 30);");
    } finally {
      await server.close();
      fs.rmSync(root, { recursive: true, force: true });
    }
  }, 120_000);

  test.concurrent("deploy validates conflicting flags and verifies explicit endpoints", async () => {
    for (const conflictArgv of [
      ["deploy", "--dry-run", "--destroy", "--json"],
      ["deploy", "--dry-run", "--verify", "--json"],
      ["deploy", "--destroy", "--verify", "--json"],
    ]) {
      const conflict = createRecorder();
      expect(await runCli({
        argv: conflictArgv,
        commands,
        rootDir: templateRoot,
        cwd: templateRoot,
        io: conflict.io,
      })).toBe(2);
      expect(parseJson(conflict.out())).toMatchObject({ ok: false, command: "deploy" });
    }

    for (const blankArgv of [
      ["deploy", "--stage=", "--json"],
      ["deploy", "--stage=   ", "--json"],
      ["deploy", "--verify", "--url=", "--json"],
      ["deploy", "--verify", "--url=   ", "--json"],
    ]) {
      const blank = createRecorder();
      expect(await runCli({
        argv: blankArgv,
        commands,
        rootDir: templateRoot,
        cwd: templateRoot,
        io: blank.io,
      })).toBe(2);
      expect(parseJson(blank.out())).toMatchObject({ ok: false, command: "deploy" });
    }

    const server = http.createServer((_req, res) => {
      res.writeHead(200, { "content-type": "text/html" });
      res.end('<div id="root">ok</div>');
    });
    await new Promise<void>((resolve) => { server.listen(0, "127.0.0.1", resolve); });
    try {
      const { port } = server.address() as AddressInfo;
      const verified = createRecorder();
      expect(await runCli({
        argv: ["deploy", "--verify", "--url", `http://127.0.0.1:${String(port)}`, "--stage", "staging", "--json"],
        commands,
        rootDir: templateRoot,
        cwd: templateRoot,
        io: verified.io,
      })).toBe(0);
      expect(parseJson(verified.out())).toMatchObject({
        ok: true,
        command: "deploy",
        data: {
          stage: "staging",
          stageKind: "staging",
          receipt: { ok: true },
        },
      });
    } finally {
      await new Promise<void>((resolve) => { server.close(() => { resolve(); }); });
    }
  });

  test.concurrent("emulate and qa delegate to vibestack/emulate and vibestack/qa", async () => {
    const emulateRes = createRecorder();
    expect(await runCli({
      argv: ["emulate", "status", "--json"],
      commands,
      rootDir: templateRoot,
      cwd: templateRoot,
      io: emulateRes.io,
    })).toBe(0);
    expect(parseJson(emulateRes.out())).toMatchObject({
      ok: true,
      command: "emulate",
      data: {
        ok: true,
        summary: { total: 0, verified: 0, unverified: 0, stale: 0 },
      },
    });

    const invoke = async (args: string[], code: number) => {
      const result = createRecorder();
      expect(await runCli({
        argv: ["emulate", ...args, "--json"], commands, rootDir: templateRoot, cwd: templateRoot, io: result.io,
      })).toBe(code);
      return parseJson(result.out());
    };
    expect(await invoke(["stop", "unregistered-test-twin", "--timeout", "3000"], 0)).toMatchObject({
      ok: true, data: { stopped: [{ service: "unregistered-test-twin", wasRunning: false }] },
    });
    for (const args of [
      ["start", "twins", "--timeout", "0"],
      ["stop", "twins", "--timeout", "15s"],
      ["stop", "twins", "--timeout", "1200", "--timeout", "3000"],
      ["twins", "--timeout", "1200"],
    ]) {
      const refused = await invoke(args, 2) as { readonly ok: boolean; readonly error: string };
      expect(refused.ok).toBe(false);
      expect(refused.error).toContain("--timeout");
    }

    const qaRes = createRecorder();
    expect(await runCli({
      argv: ["qa", "plan", "--all", "--json"],
      commands,
      rootDir: templateRoot,
      cwd: templateRoot,
      io: qaRes.io,
    }), qaRes.err() || qaRes.out()).toBe(0);
    const qaParsed = parseJson(qaRes.out()) as {
      readonly ok: boolean;
      readonly command: string;
      readonly data: { readonly ok: boolean; readonly summary: { readonly total: number } };
    };
    expect(qaParsed.ok).toBe(true);
    expect(qaParsed.command).toBe("qa");
    expect(qaParsed.data.ok).toBe(true);
    expect(qaParsed.data.summary.total).toBeGreaterThan(0);

    const qaSummaryRes = createRecorder();
    expect(await runCli({
      argv: ["qa", "plan", "--all", "--summary", "--json"],
      commands,
      rootDir: templateRoot,
      cwd: templateRoot,
      io: qaSummaryRes.io,
    }), qaSummaryRes.err() || qaSummaryRes.out()).toBe(0);
    const qaSummaryParsed = parseJson(qaSummaryRes.out()) as {
      readonly ok: boolean;
      readonly data: { readonly stories?: unknown; readonly selectedStoryIds?: readonly string[] };
    };
    expect(qaSummaryParsed.ok).toBe(true);
    expect(qaSummaryParsed.data.stories).toBeUndefined();
    expect(Array.isArray(qaSummaryParsed.data.selectedStoryIds)).toBe(true);
  });

  test("discovers the requested website and API with a shared run name", async () => {
    const { createWebsiteTwinServer } = await import("vibestack/emulate");
    const client = new URL(import.meta.resolve("vibestack/emulate/twins"));
    const server = await createWebsiteTwinServer({
      sites: [
        { id: "library", title: "Library", actions: ["read"] },
        { id: "mail", title: "Mail", actions: ["reply", "search"], search: { label: "Search mail", field: "query" } },
      ],
      emulators: {
        version: 1,
        services: [{ service: "inbox", kind: "http", port: 4371, healthPath: "/health", baseUrlEnv: "INBOX_ORIGIN" }],
        baseUrlPaths: { inbox: { INBOX_API_URL: "/api/inbox" } },
      },
      assets: {
        "/assets/bindings.js": fs.readFileSync(new URL(import.meta.resolve("vibestack/emulate/bindings"))),
        "/assets/twins.js": fs.readFileSync(client),
        "/assets/response.js": fs.readFileSync(new URL("./response.js", client)),
        "/assets/page.js": [
          'import { discoverWebsiteTwins } from "./twins.js";',
          'import { discoverEmulatorBindings } from "./bindings.js";',
          'const api = await discoverEmulatorBindings({ baseUrl: location.origin, service: "inbox", emulatorUrl: location.origin });',
          'document.querySelector("output").dataset.endpoint = api.environment.INBOX_API_URL;',
          'const found = await discoverWebsiteTwins({ baseUrl: location.origin, site: "mail", run: "case-7" });',
          'document.querySelector("output").textContent = found.sites[0].stateUrl;',
          'const { discoverWebsiteTasks } = await import("./twins.js");',
          'const { tasks } = await discoverWebsiteTasks({ baseUrl: location.origin, site: "mail", run: "case-7" });',
          'document.querySelector("output").dataset.task = tasks[0].completed ? "done" : "open";',
        ].join("\n"),
      },
      initial: () => ({ replies: 0, query: "" }),
      task: (state, { site }) => site.id === "mail"
        ? { instruction: "Reply to mail.", completed: state.replies > 0, requiresConfirmation: true }
        : { instruction: "Read a book.", completed: false, requiresConfirmation: false },
      render: (state, page) => `<main>Replies ${state.replies}</main>
        <form method="post" action="${page.url}"><button name="operation" value="reply">Reply</button></form>
        <form role="search" method="post" action="${page.url}">
          <input type="search" name="query" aria-label="Search mail"><button name="operation" value="search">Search</button>
        </form>
        <output></output><script type="module" src="/assets/page.js"></script>`,
      apply: (state, action, fields) => {
        if (action === "reply") return { ...state, replies: state.replies + 1 };
        if (action === "search" && typeof fields.query === "string") return { ...state, query: fields.query };
        return undefined;
      },
    });
    try {
      const record = createRecorder();
      expect(await runCli({
        argv: ["emulate", "twins", "mail", "--url", server.origin, "--run", "case-7", "--json"],
        commands,
        rootDir: templateRoot,
        cwd: templateRoot,
        io: record.io,
      })).toBe(0);
      const result = parseJson(record.out()) as { data: WebsiteTwinDiscovery };
      expect(result).toMatchObject({
        ok: true,
        command: "emulate",
        data: {
          run: "case-7",
          sites: [{ url: `${server.origin}/sites/mail/?run=case-7`, actionsUrl: `${server.origin}/api/mail/actions?run=case-7` }],
        },
      });
      const bindings = createRecorder();
      expect(await runCli({
        argv: ["emulate", "bindings", "inbox", "--url", server.origin, "--emulator-url", server.origin, "--json"],
        commands,
        rootDir: templateRoot,
        cwd: templateRoot,
        io: bindings.io,
      })).toBe(0);
      expect(parseJson(bindings.out())).toMatchObject({
        ok: true, command: "emulate",
        data: { service: "inbox", environment: { INBOX_ORIGIN: server.origin, INBOX_API_URL: server.origin + "/api/inbox" } },
      });
      const site = result.data.sites[0];
      const readTask = async (run: string) => {
        const task = createRecorder();
        expect(await runCli({
          argv: ["emulate", "twins", "mail", "--tasks", "--url", server.origin, "--run", run, "--json"],
          commands, rootDir: templateRoot, cwd: templateRoot, io: task.io,
        })).toBe(0);
        return parseJson(task.out());
      };
      const expectedTask = { id: "mail", url: site.url, instruction: "Reply to mail.", requiresConfirmation: true };
      expect(await readTask("case-7")).toMatchObject({
        ok: true, data: { tasks: [{ ...expectedTask, completed: false }] },
      });
      const browser = await chromium.launch();
      try {
        const page = await browser.newPage();
        await page.goto(site.url);
        await page.getByText(site.stateUrl, { exact: true }).waitFor();
        expect(await page.locator("output").getAttribute("data-endpoint")).toBe(server.origin + "/api/inbox");
        expect(await page.evaluate(() => document.forms[0]?.action)).toBe(site.url);
        await page.locator('output[data-task="open"]').waitFor();
        await page.getByRole("button", { name: "Reply", exact: true }).click();
        await page.getByText("Replies 1", { exact: true }).waitFor();
        await page.reload();
        expect(page.url()).toBe(site.url);
        await page.locator('output[data-task="done"]').waitFor();
        expect(await readTask("case-7")).toMatchObject({ data: { tasks: [{ ...expectedTask, completed: true }] } });
        expect(await readTask("case-8")).toMatchObject({ data: { tasks: [{ id: "mail", completed: false }] } });
        expect(await page.getByRole("main").innerText()).toBe("Replies 1");
        const saved = { site: "mail", run: "case-7", replies: 1, query: "" };
        expect(await (await fetch(site.stateUrl)).json()).toEqual(saved);
        const search = site.search;
        if (!search) throw new Error("Missing search control");
        const input = page.getByRole("searchbox", { name: search.label, exact: true });
        expect(await input.getAttribute("name")).toBe(search.field);
        await input.fill("lunch");
        await Promise.all([
          page.waitForNavigation(),
          page.getByRole("button", { name: "Search", exact: true }).click(),
        ]);
        expect(await (await fetch(site.stateUrl)).json()).toEqual({ ...saved, query: "lunch" });
      } finally {
        await browser.close();
      }
    } finally {
      await server.stop();
    }
  });

  test("keeps website providers and tasks in the same run and refuses ambiguous project flags", async () => {
    const { createEmulatorServer, sendJson } = await import("vibestack/emulate");
    const server = await createEmulatorServer({
      createInitial: () => ({}),
      onRequest: (req, res) => {
        const run = req.headers["x-vibestack-namespace"];
        const site = { id: "mail", title: "Mail", path: "/mail", apiPath: "/api/mail", actions: ["read"] };
        if (req.pathname === "/api/catalog") return sendJson(res, 200, { version: 1, sites: [{ ...site, readOnly: true }] });
        if (req.pathname === "/api/tasks") return sendJson(res, 200, { version: 1, run: req.query.run, tasks: [{
          id: site.id, title: site.title, startPath: site.path + "?run=" + run,
          instruction: "Read a reply.", completed: false, requiresConfirmation: false,
        }] });
        if (req.pathname === "/api/providers") return sendJson(res, 200, { version: 1, run, routes: [{
          id: site.id, base: "/inbox", methods: ["GET"], example: "/inbox", source: "https://docs.example.invalid", scope: "Read mail",
        }] });
        sendJson(res, 404, {});
      },
    });
    try {
      const args = ["emulate", "twins", "mail", "--providers", "--url", server.origin, "--run", "read-42", "--json"];
      const invoke = async (extra: string[], code: number) => {
        const rec = createRecorder();
        expect(await runCli({
          argv: [...args, ...extra], commands, rootDir: templateRoot, cwd: templateRoot, io: rec.io,
        })).toBe(code);
        return parseJson(rec.out());
      };
      const route = { id: "mail", exampleUrl: server.origin + "/inbox?run=read-42", readOnly: true };
      expect(await invoke([], 0)).toMatchObject({ ok: true, data: { run: "read-42", routes: [route] } });
      expect(await invoke(["--tasks"], 0)).toMatchObject({
        ok: true, data: { routes: [route], tasks: [{ id: "mail", url: server.origin + "/mail?run=read-42", readOnly: true }] },
      });
      for (const conflict of [["--url", server.origin], ["--run", "changed"], ["--service", "second"], ["--manifest", "other"]]) {
        expect(await invoke(conflict, 2)).toMatchObject({ ok: false });
      }
      const repeated = createRecorder();
      expect(await runCli({
        argv: ["emulate", "bindings", "mail", "--url", server.origin, "--emulator-url", server.origin, "--emulator-url", server.origin, "--json"],
        commands, rootDir: templateRoot, cwd: templateRoot, io: repeated.io,
      })).toBe(2);
      expect(repeated.out()).toContain("repeated bindings option --emulator-url");
      expect(server.requests.list().map((r) => r.path)).toEqual([
        "/api/catalog", "/api/providers", "/api/catalog", "/api/tasks", "/api/providers",
      ]);
    } finally {
      await server.stop();
    }
  });

  test.concurrent("preserves repeated multiple flags for --header and --ignore-key in emulate", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "cli-emulate-multi-"));
    const seenHeaders: Record<string, string | undefined>[] = [];
    const liveServer = http.createServer((req, res) => {
      seenHeaders.push({
        a: typeof req.headers["x-first"] === "string" ? req.headers["x-first"] : undefined,
        b: typeof req.headers["x-second"] === "string" ? req.headers["x-second"] : undefined,
      });
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ id: "live-1", volatileA: "one", volatileB: 1, stable: true }));
    });
    const emuServer = http.createServer((req, res) => {
      seenHeaders.push({
        a: typeof req.headers["x-first"] === "string" ? req.headers["x-first"] : undefined,
        b: typeof req.headers["x-second"] === "string" ? req.headers["x-second"] : undefined,
      });
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ id: "emu-1", volatileA: 999, volatileB: "two", stable: true }));
    });
    await Promise.all([
      new Promise<void>((resolve) => { liveServer.listen(0, "127.0.0.1", resolve); }),
      new Promise<void>((resolve) => { emuServer.listen(0, "127.0.0.1", resolve); }),
    ]);
    try {
      const livePort = (liveServer.address() as AddressInfo).port;
      const emuPort = (emuServer.address() as AddressInfo).port;
      const captureFile = "captures/multi.json";
      const captureRec = createRecorder();
      expect(await runCli({
        argv: [
          "emulate",
          "capture",
          "--service",
          "demo",
          "--url",
          `http://127.0.0.1:${String(livePort)}/v1/check`,
          "--header",
          "X-First: alpha",
          "--header",
          "X-Second: beta",
          "--out",
          captureFile,
          "--json",
        ],
        commands,
        rootDir: tmpDir,
        cwd: tmpDir,
        io: captureRec.io,
      })).toBe(0);
      expect(seenHeaders[0]).toEqual({ a: "alpha", b: "beta" });

      const verifyRec = createRecorder();
      expect(await runCli({
        argv: [
          "emulate",
          "verify",
          "--service",
          "demo",
          "--capture",
          captureFile,
          "--emulator-url",
          `http://127.0.0.1:${String(emuPort)}`,
          "--path",
          "/v1/check",
          "--header",
          "X-First: gamma",
          "--header",
          "X-Second: delta",
          "--ignore-key",
          "volatileA",
          "--ignore-key",
          "volatileB",
          "--json",
        ],
        commands,
        rootDir: tmpDir,
        cwd: tmpDir,
        io: verifyRec.io,
      })).toBe(0);
      expect(seenHeaders[1]).toEqual({ a: "gamma", b: "delta" });
      expect(parseJson(verifyRec.out())).toMatchObject({ ok: true, command: "emulate", data: { ok: true } });
    } finally {
      await Promise.all([
        new Promise<void>((resolve) => { liveServer.close(() => { resolve(); }); }),
        new Promise<void>((resolve) => { emuServer.close(() => { resolve(); }); }),
      ]);
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
