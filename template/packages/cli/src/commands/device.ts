import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import type { Plugin } from "vite";
import { defineCommand } from "../runner.ts";
import { readJsonRecord } from "../workspace.ts";

type NonEmpty<T> = readonly [T, ...T[]];

interface UsbForward {
  readonly command: string;
  readonly url: string;
}

interface DeviceServer {
  readonly app: string;
  readonly reused: boolean;
  readonly port: number;
  readonly urls: NonEmpty<string>;
  readonly warning?: string;
  readonly usb?: UsbForward;
}

type PortState = "ours" | "taken" | "free";

const PORTS_TRIED = 20;
const PROBE_MS = 2000;
const APP_DIR_PATH = "__vibestack/app-dir";
const EXPOSURE = "Anyone on this network can open this server and read the project's files through it while it runs.";
const VIRTUAL_INTERFACE = /^(utun|tun|tap|ppp|docker|br-|bridge|virbr|veth|vmnet|vboxnet|tailscale|zt|wg)/i;

function lanAddresses(): string[] {
  return Object.entries(os.networkInterfaces())
    .flatMap(([name, entries]) => (entries ?? []).map((entry) => ({ ...entry, virtual: VIRTUAL_INTERFACE.test(name) || entry.address.startsWith("169.254.") })))
    .filter((entry) => entry.family === "IPv4" && !entry.internal)
    .sort((a, b) => Number(a.virtual) - Number(b.virtual))
    .map((entry) => entry.address);
}

function onPath(binary: string): boolean {
  const name = process.platform === "win32" ? `${binary}.exe` : binary;
  return (process.env.PATH ?? "").split(path.delimiter).some((dir) => dir !== "" && fs.existsSync(path.join(dir, name)));
}

function accepts(host: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port, timeout: PROBE_MS });
    const settle = (open: boolean) => {
      socket.destroy();
      resolve(open);
    };
    socket.once("connect", () => { settle(true); });
    socket.once("error", () => { settle(false); });
    socket.once("timeout", () => { settle(false); });
  });
}

async function servesApp(baseUrl: string, root: string): Promise<boolean> {
  const response = await fetch(new URL(APP_DIR_PATH, baseUrl), { signal: AbortSignal.timeout(PROBE_MS) }).catch(() => undefined);
  return response?.ok === true && (await response.text().catch(() => undefined)) === root;
}

function answerAppDir(root: string): Plugin {
  return {
    name: "vibestack-device-app-dir",
    configureServer(server) {
      const at = `${server.config.base}${APP_DIR_PATH}`;
      server.middlewares.use((req, res, next) => {
        if (req.url === at) res.end(root);
        else next();
      });
    },
  };
}

async function portState(baseUrl: (port: number) => string, host: string, port: number, root: string): Promise<PortState> {
  if (await accepts(host, port)) return (await servesApp(baseUrl(port), root)) ? "ours" : "taken";
  return (await accepts("localhost", port)) ? "taken" : "free";
}

async function choosePort(first: number, tries: number, state: (port: number) => Promise<PortState>): Promise<{ readonly port: number; readonly reused: boolean } | undefined> {
  let free: number | undefined;
  for (let port = first; port < first + tries; port++) {
    const found = await state(port);
    if (found === "ours") return { port, reused: true };
    if (found === "free") free ??= port;
  }
  return free === undefined ? undefined : { port: free, reused: false };
}

function formatDevice(server: DeviceServer, qr: string): readonly string[] {
  return [
    qr,
    "",
    ...server.urls,
    "Open it on a phone on this Wi-Fi.",
    ...(server.warning === undefined ? [] : [server.warning]),
    ...(server.usb ? [`Android over USB: ${server.usb.command}, then ${server.usb.url}`] : []),
    server.reused ? `Already serving on port ${String(server.port)}.` : "Serving until Ctrl+C.",
  ];
}

export const deviceCommand = defineCommand({
  name: "device",
  summary: "Serve the app on the local network with hot reload, and print a QR code for a phone",
  usage: "pnpm cli device [--app <path>] [--port <number>] [--host <address>] [--json]",
  flags: {
    app: {
      kind: "string",
      short: "a",
      description: "App package to serve (defaults to apps/app)",
    },
    port: {
      kind: "string",
      short: "p",
      description: "Port to serve on, and no other (defaults to the app's Vite port, or the next free one)",
    },
    host: {
      kind: "string",
      description: "IPv4 address to serve on (defaults to every network address, Wi-Fi and Ethernet listed first)",
    },
  },
  run: async ({ flags }, ctx) => {
    const app = flags.app ?? "apps/app";
    const appDir = path.resolve(ctx.rootDir, app);
    const port = flags.port === undefined ? undefined : Number(flags.port);
    if (port !== undefined && !(Number.isInteger(port) && port > 0 && port < 65536)) {
      return { ok: false, message: `--port takes a port number, not "${String(flags.port)}".`, exitCode: 2 };
    }
    if (flags.host !== undefined && !net.isIPv4(flags.host)) {
      return { ok: false, message: `--host takes an IPv4 address, not "${flags.host}".`, exitCode: 2 };
    }
    const name = readJsonRecord(path.join(appDir, "package.json"))?.name;
    if (typeof name !== "string") {
      return { ok: false, message: `No app package at ${app}.`, exitCode: 2 };
    }
    const [firstHost, ...otherHosts] = flags.host === undefined ? lanAddresses() : [flags.host];
    if (firstHost === undefined) {
      return { ok: false, message: "This computer has no network address: join the Wi-Fi the phone is on, or pass --host 127.0.0.1 and use adb reverse.", exitCode: 1 };
    }

    if (!ctx.json) ctx.io.writeErr(`Building what ${app} uses...\n`);
    const turbo = createRequire(path.join(ctx.rootDir, "package.json")).resolve("turbo/bin/turbo");
    const built = spawnSync(process.execPath, [turbo, "run", "build", `--filter=${name}^...`, "--output-logs=errors-only"], { cwd: ctx.rootDir, encoding: "utf8" });
    if (built.status !== 0) {
      return { ok: false, message: `Building what ${app} uses failed:\n${built.error?.message ?? `${built.stdout}${built.stderr}`}`, exitCode: 1 };
    }

    process.chdir(appDir);
    const root = fs.realpathSync(appDir);
    const { createServer } = await import("vite");
    const server = await createServer({
      clearScreen: false,
      plugins: [answerAppDir(root)],
      logLevel: ctx.json ? "warn" : "info",
      server: { host: flags.host ?? true, strictPort: true },
    });
    const { base } = server.config;
    const protocol = server.config.server.https ? "https" : "http";
    const url = (host: string, at: number) => `${protocol}://${host}:${String(at)}${base}`;
    const chosen = await choosePort(port ?? server.config.server.port, port === undefined ? PORTS_TRIED : 1, (at) => portState((p) => url(firstHost, p), firstHost, at, root));
    if (chosen === undefined) {
      await server.close();
      const tried = port === undefined ? `ports ${String(server.config.server.port)} to ${String(server.config.server.port + PORTS_TRIED - 1)} are` : `port ${String(port)} is`;
      return { ok: false, message: `${tried} in use by another server: pass a free --port.`, exitCode: 1 };
    }
    if (chosen.reused) {
      await server.close();
    } else {
      await server.listen(chosen.port).catch(async (error: unknown) => {
        await server.close();
        throw error;
      });
    }
    const data: DeviceServer = {
      app,
      reused: chosen.reused,
      port: chosen.port,
      urls: [url(firstHost, chosen.port), ...otherHosts.map((host) => url(host, chosen.port))],
      ...(firstHost.startsWith("127.") ? {} : { warning: EXPOSURE }),
      ...(onPath("adb") && await accepts("127.0.0.1", chosen.port) ? { usb: { command: `adb reverse tcp:${String(chosen.port)} tcp:${String(chosen.port)}`, url: url("localhost", chosen.port) } } : {}),
    };
    const { renderUnicodeCompact } = await import("uqr");
    return { ok: true, data, lines: formatDevice(data, renderUnicodeCompact(data.urls[0])) };
  },
});
