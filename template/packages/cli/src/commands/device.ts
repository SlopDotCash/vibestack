import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { defineCommand } from "../runner.ts";
import { findBin, readJsonRecord } from "../workspace.ts";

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
  readonly usb?: UsbForward;
}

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

async function servesRoot(baseUrl: string, root: string): Promise<boolean> {
  const page = new URL(`@fs/${root.replace(/^\//, "")}/index.html`, baseUrl);
  const response = await fetch(page, { signal: AbortSignal.timeout(2000) }).catch(() => undefined);
  await response?.body?.cancel();
  return response?.ok === true;
}

function formatDevice(server: DeviceServer, qr: string): readonly string[] {
  return [
    qr,
    "",
    ...server.urls,
    "Open it on a phone on this Wi-Fi. Anyone on this network can reach this dev server.",
    ...(server.usb ? [`Android over USB: ${server.usb.command}, then ${server.usb.url}`] : []),
    ...(server.reused ? [`Already serving on port ${String(server.port)}.`] : []),
  ];
}

export const deviceCommand = defineCommand({
  name: "device",
  summary: "Serve the app on the local network with hot reload, and print a QR code for a phone",
  usage: "pnpm cli device [--app <path>] [--port <number>] [--json]",
  flags: {
    app: {
      kind: "string",
      short: "a",
      description: "App package to serve (defaults to apps/app)",
    },
    port: {
      kind: "string",
      short: "p",
      description: "Port to serve on (defaults to the app's Vite port, or the next free one)",
    },
  },
  run: async ({ flags }, ctx) => {
    const app = flags.app ?? "apps/app";
    const appDir = path.resolve(ctx.rootDir, app);
    const port = flags.port === undefined ? undefined : Number(flags.port);
    if (port !== undefined && !(Number.isInteger(port) && port > 0 && port < 65536)) {
      return { ok: false, message: `--port takes a port number, not "${String(flags.port)}".`, exitCode: 2 };
    }
    const name = readJsonRecord(path.join(appDir, "package.json"))?.name;
    if (typeof name !== "string") {
      return { ok: false, message: `No app package at ${app}.`, exitCode: 2 };
    }
    const [firstHost, ...otherHosts] = lanAddresses();
    if (firstHost === undefined) {
      return { ok: false, message: "This computer has no network address: join the Wi-Fi the phone is on.", exitCode: 1 };
    }

    const turbo = findBin(ctx.rootDir, "turbo");
    if (!turbo) {
      return { ok: false, message: "turbo binary not found in node_modules/.bin. Run pnpm install.", exitCode: 1 };
    }
    const built = spawnSync(turbo, ["run", "build", `--filter=${name}^...`, "--output-logs=errors-only"], { cwd: ctx.rootDir, encoding: "utf8" });
    if (built.status !== 0) {
      return { ok: false, message: `Building what ${app} uses failed:\n${built.stdout}${built.stderr}`, exitCode: 1 };
    }

    process.chdir(appDir);
    const { createServer } = await import("vite");
    const server = await createServer({
      clearScreen: false,
      logLevel: ctx.json ? "warn" : "info",
      server: { host: true, ...(port === undefined ? {} : { port }) },
    });
    const { base, root } = server.config;
    const protocol = server.config.server.https ? "https" : "http";
    const reused = await servesRoot(`${protocol}://${firstHost}:${String(server.config.server.port)}${base}`, root);
    if (reused) {
      await server.close();
    } else {
      await server.listen().catch(async (error: unknown) => {
        await server.close();
        throw error;
      });
    }
    const address = server.httpServer?.address();
    const servedPort = !reused && typeof address === "object" && address !== null ? address.port : server.config.server.port;
    const url = (host: string) => `${protocol}://${host}:${String(servedPort)}${base}`;
    const data: DeviceServer = {
      app,
      reused,
      port: servedPort,
      urls: [url(firstHost), ...otherHosts.map(url)],
      ...(onPath("adb") ? { usb: { command: `adb reverse tcp:${String(servedPort)} tcp:${String(servedPort)}`, url: url("localhost") } } : {}),
    };
    const { renderUnicodeCompact } = await import("uqr");
    return { ok: true, data, lines: formatDevice(data, renderUnicodeCompact(data.urls[0])) };
  },
});
