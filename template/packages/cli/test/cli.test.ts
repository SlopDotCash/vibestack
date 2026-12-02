import { execFileSync, spawn, spawnSync, type ChildProcessByStdio } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import http from "node:http";
import type { AddressInfo } from "node:net";
import os from "node:os";
import path from "node:path";
import type { Readable } from "node:stream";
import { buildTokenProject } from "vibestack/design/project";
import { describe, expect, test } from "vitest";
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
  readonly updates?: readonly { readonly path: string }[];
}

function nextHmrMessage(socket: WebSocket, matches: (message: HmrMessage) => boolean): Promise<void> {
  return new Promise((resolve) => {
    const listen = (event: MessageEvent<string>) => {
      if (!matches(parseJson(event.data) as HmrMessage)) return;
      socket.removeEventListener("message", listen);
      resolve();
    };
    socket.addEventListener("message", listen);
  });
}

function scratchApp(): { readonly root: string; readonly app: string; readonly tokens: string } {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tokens-hmr-"));
  const app = path.join(root, "apps/app");
  const design = path.join(root, "packages/design-system");
  const modules = path.join(templateRoot, "apps/app/node_modules");
  for (const file of ["apps/app/package.json", "apps/app/vite.config.ts", "apps/app/src/main.css", "packages/design-system/package.json", "packages/design-system/tokens.json", "packages/design-system/design.md"]) {
    fs.cpSync(path.join(templateRoot, file), path.join(root, file));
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
            usage: "pnpm cli device [--app <path>] [--port <number>] [--host <address>] [--json]",
            flags: {
              app: { kind: "string", short: "a", description: "App package to serve (defaults to apps/app)" },
              port: { kind: "string", short: "p", description: "Port to serve on, and no other (defaults to the app's Vite port, or the next free one)" },
              host: { kind: "string", description: "IPv4 address to serve on (defaults to every network address, Wi-Fi and Ethernet listed first)" },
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

  test("device serves the app with its hot-reload socket, reuses that server, and refuses a port another project's server of the same app name holds", async () => {
    const deviceArgs = (port: string) => [mainPath, "device", "--json", "--host", "127.0.0.1", "--port", port];
    const other = http.createServer((_req, res) => { res.end(JSON.stringify({ name: "@repo/app" })); });
    await new Promise<void>((resolve) => { other.listen(0, "127.0.0.1", resolve); });
    try {
      const refused = spawnSync(process.execPath, deviceArgs(String((other.address() as AddressInfo).port)), { cwd: templateRoot, encoding: "utf8", timeout: 300_000 });
      expect(refused.status).toBe(1);
      expect(parseJson(refused.stdout)).toMatchObject({ ok: false, command: "device" });
    } finally {
      await new Promise<void>((resolve) => { other.close(() => { resolve(); }); });
    }

    const port = String(await freePort());
    const args = deviceArgs(port);
    const first = spawn(process.execPath, args, { cwd: templateRoot, stdio: ["ignore", "pipe", "inherit"] });
    try {
      const started = await firstReport(first) as { readonly data: { readonly urls: readonly [string, ...string[]] } };
      expect(started).toMatchObject({ ok: true, command: "device", data: { app: "apps/app", reused: false, port: Number(port), urls: [`http://127.0.0.1:${port}/`] } });
      const [url] = started.data.urls;
      expect((await fetch(url)).status).toBe(200);
      const socket = await hmrSocket(url);
      const [message] = await once(socket, "message") as [MessageEvent<string>];
      socket.close();
      expect(parseJson(message.data)).toEqual({ type: "connected" });

      const again = parseJson(execFileSync(process.execPath, args, { cwd: templateRoot, encoding: "utf8", timeout: 300_000 }));
      expect(again).toEqual({ ...started, data: { ...started.data, reused: true } });
    } finally {
      first.kill();
    }
  }, 600_000);

  test("a design token edit restyles the served app without a restart, and a broken tokens.json shows as an error", async () => {
    const { root, app, tokens } = scratchApp();
    const { createServer } = await import("vite");
    const server = await createServer({ root: app, configFile: path.join(app, "vite.config.ts"), logLevel: "silent", server: { port: await freePort(), strictPort: true, watch: { usePolling: true, interval: 50 } } });
    try {
      await server.listen();
      const url = server.resolvedUrls?.local[0] ?? "";
      const stylesheet = async () => (await fetch(new URL("src/main.css", url))).text();
      const original = JSON.parse(fs.readFileSync(tokens, "utf8")) as { readonly color: { readonly light: { readonly primary: string } } };
      expect(await stylesheet()).toContain(`--primary: ${original.color.light.primary};`);

      const socket = await hmrSocket(url);
      await once(socket, "open");
      const restyled = nextHmrMessage(socket, (message) => message.updates?.some((update) => update.path === "/src/main.css") === true);
      const primary = "oklch(0.45 0.2 277)";
      fs.writeFileSync(tokens, `${JSON.stringify({ ...original, color: { ...original.color, light: { ...original.color.light, primary } } }, null, 2)}\n`);
      await restyled;
      expect(await stylesheet()).toContain(`--primary: ${primary};`);

      const refused = nextHmrMessage(socket, (message) => message.type === "error");
      fs.writeFileSync(tokens, "{");
      await refused;
      socket.close();
      expect(await stylesheet()).toContain(`--primary: ${primary};`);
    } finally {
      await server.close();
      fs.rmSync(root, { recursive: true, force: true });
    }
  }, 120_000);

  test("deploy validates conflicting flags and verifies explicit endpoints", async () => {
    const conflict = createRecorder();
    expect(await runCli({
      argv: ["deploy", "--dry-run", "--destroy", "--json"],
      commands,
      rootDir: templateRoot,
      cwd: templateRoot,
      io: conflict.io,
    })).toBe(2);
    expect(parseJson(conflict.out())).toMatchObject({ ok: false, command: "deploy" });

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
});
