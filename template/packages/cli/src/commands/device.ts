import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import https from "node:https";
import { createRequire } from "node:module";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { createServer as ViteCreateServer, Plugin } from "vite";
import { defineCommand } from "../runner.ts";
import { findBin, readJsonRecord } from "../workspace.ts";

type NonEmpty<T> = readonly [T, ...T[]];
export type DeviceMode = "auto" | "usb" | "wifi";

export interface AdbDevice {
  readonly serial: string;
  readonly state: "device" | "offline" | "unauthorized" | "other";
  readonly model?: string;
}

export interface AndroidUsbConnection {
  readonly serial: string;
  readonly model?: string;
  readonly url: string;
  readonly reversedPorts: readonly number[];
}

export interface IosSimulator {
  readonly udid: string;
  readonly name: string;
  readonly url: string;
}

export interface IosDevice {
  readonly udid: string;
  readonly name: string;
  readonly url: string;
}

interface UsbForward {
  readonly command: string;
  readonly url: string;
}

interface DeviceServer {
  readonly app: string;
  readonly mode: DeviceMode;
  readonly reused: boolean;
  readonly remote?: boolean;
  readonly port: number;
  readonly urls: NonEmpty<string>;
  readonly bonjourUrl?: string;
  readonly specWatch: boolean;
  readonly androidUsb: readonly AndroidUsbConnection[];
  readonly iosSimulators: readonly IosSimulator[];
  readonly iosDevices: readonly IosDevice[];
  readonly warning?: string;
  readonly usb?: UsbForward;
}

type PortState = "ours" | "taken" | "free";

const PORTS_TRIED = 20;
const TCP_PROBE_MS = 250;
const HTTP_PROBE_MS = 500;
const DEFAULT_VITE_PORT = 5173;
const APP_DIR_PATH = "__vibestack/app-dir";
const EXPOSURE = "Anyone on this network can open this server and read the project's files through it while it runs.";
const VIRTUAL_INTERFACE = /^(utun|tun|tap|ppp|docker|br-|bridge|virbr|veth|vmnet|vboxnet|tailscale|zt|wg|awdl|llw|anpi|ap\d)/i;

function lanAddresses(): string[] {
  return Object.entries(os.networkInterfaces())
    .flatMap(([name, entries]) =>
      (entries ?? []).map((entry) => ({
        ...entry,
        name,
        virtual: VIRTUAL_INTERFACE.test(name) || entry.address.startsWith("169.254."),
        preferred: name === "en0" ? 0 : 1,
      })),
    )
    .filter((entry) => entry.family === "IPv4" && !entry.internal)
    .sort((a, b) => Number(a.virtual) - Number(b.virtual) || a.preferred - b.preferred)
    .map((entry) => entry.address);
}

function onPath(binary: string): boolean {
  const name = process.platform === "win32" ? `${binary}.exe` : binary;
  return (process.env.PATH ?? "").split(path.delimiter).some((dir) => dir !== "" && fs.existsSync(path.join(dir, name)));
}

function accepts(host: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port, timeout: TCP_PROBE_MS });
    const settle = (open: boolean) => {
      socket.destroy();
      resolve(open);
    };
    socket.once("connect", () => { settle(true); });
    socket.once("error", () => { settle(false); });
    socket.once("timeout", () => { settle(false); });
  });
}

function fetchHttpsText(url: URL): Promise<string | undefined> {
  return new Promise((resolve) => {
    const req = https.request(
      {
        hostname: url.hostname,
        port: url.port ? Number(url.port) : 443,
        path: `${url.pathname}${url.search}`,
        method: "GET",
        rejectUnauthorized: false,
        timeout: HTTP_PROBE_MS,
      },
      (res) => {
        if ((res.statusCode ?? 0) < 200 || (res.statusCode ?? 0) >= 300) {
          res.resume();
          resolve(undefined);
          return;
        }
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (chunk: string) => { body += chunk; });
        res.on("end", () => { resolve(body); });
        res.on("error", () => { resolve(undefined); });
      },
    );
    req.on("timeout", () => { req.destroy(); resolve(undefined); });
    req.on("error", () => { resolve(undefined); });
    req.end();
  });
}

async function servesApp(baseUrl: string, root: string): Promise<boolean> {
  const target = new URL(APP_DIR_PATH, baseUrl);
  if (target.protocol === "https:") {
    return (await fetchHttpsText(target)) === root;
  }
  const response = await fetch(target, { signal: AbortSignal.timeout(HTTP_PROBE_MS) }).catch(() => undefined);
  return response?.ok === true && (await response.text().catch(() => undefined)) === root;
}

async function servesViteClient(baseUrl: string): Promise<boolean> {
  const response = await fetch(new URL("@vite/client", baseUrl), { signal: AbortSignal.timeout(HTTP_PROBE_MS) }).catch(() => undefined);
  return response?.ok === true;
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

function readViteHints(appDir: string): { readonly port: number; readonly base: string } {
  const configPath = path.join(appDir, "vite.config.ts");
  if (!fs.existsSync(configPath)) return { port: DEFAULT_VITE_PORT, base: "/" };
  const text = fs.readFileSync(configPath, "utf8");
  const portMatch = /\bport\s*:\s*(\d{2,5})\b/.exec(text);
  const parsedPort = portMatch ? Number(portMatch[1]) : DEFAULT_VITE_PORT;
  const port = Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort < 65536 ? parsedPort : DEFAULT_VITE_PORT;
  const baseMatch = /\bbase\s*:\s*["']([^"']+)["']/.exec(text);
  const rawBase = baseMatch?.[1] ?? "/";
  const base = rawBase.endsWith("/") ? rawBase : `${rawBase}/`;
  return { port, base };
}

async function portState(baseUrl: (port: number) => string, host: string, port: number, root: string): Promise<PortState> {
  if (await accepts(host, port)) return (await servesApp(baseUrl(port), root)) ? "ours" : "taken";
  if (host !== "127.0.0.1" && await accepts("127.0.0.1", port)) {
    return (await servesApp(baseUrl(port).replace(`://${host}:`, "://127.0.0.1:"), root)) ? "ours" : "taken";
  }
  return "free";
}

async function choosePortParallel(
  first: number,
  tries: number,
  state: (port: number) => Promise<PortState>,
): Promise<{ readonly port: number; readonly reused: boolean } | undefined> {
  const ports = Array.from({ length: tries }, (_, offset) => first + offset);
  const states = await Promise.all(ports.map((port) => state(port)));
  const oursIdx = states.indexOf("ours");
  if (oursIdx >= 0) return { port: ports[oursIdx], reused: true };
  const freeIdx = states.indexOf("free");
  if (freeIdx >= 0) return { port: ports[freeIdx], reused: false };
  return undefined;
}

export function parseAdbDevices(stdout: string): readonly AdbDevice[] {
  const devices: AdbDevice[] = [];
  for (const raw of stdout.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("List of devices") || line.startsWith("*")) continue;
    const parts = line.split(/\s+/);
    const serial = parts[0];
    const status = parts[1];
    if (!serial || !status) continue;
    const state: AdbDevice["state"] = status === "device" || status === "offline" || status === "unauthorized" ? status : "other";
    const modelField = parts.find((part) => part.startsWith("model:"));
    const model = modelField ? modelField.slice("model:".length).replaceAll("_", " ") : undefined;
    devices.push({ serial, state, ...(model !== undefined ? { model } : {}) });
  }
  return devices;
}

export function buildAdbReverseArgs(serial: string, port: number, remove = false): readonly string[] {
  return remove
    ? ["-s", serial, "reverse", "--remove", `tcp:${String(port)}`]
    : ["-s", serial, "reverse", `tcp:${String(port)}`, `tcp:${String(port)}`];
}

export function formatBonjourUrl(protocol: string, localHostName: string, port: number, base: string): string {
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const trimmed = localHostName.trim().replace(/\.local\.?$/i, "");
  return `${protocol}://${trimmed}.local:${String(port)}${normalizedBase}`;
}

export function extractProxyPorts(proxy: unknown): readonly number[] {
  if (typeof proxy !== "object" || proxy === null) return [];
  const ports = new Set<number>();
  for (const entry of Object.values(proxy as Record<string, unknown>)) {
    const target = typeof entry === "string"
      ? entry
      : typeof entry === "object" && entry !== null && "target" in entry && typeof (entry as { target?: unknown }).target === "string"
        ? (entry as { target: string }).target
        : undefined;
    if (!target) continue;
    try {
      const parsed = new URL(target);
      if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1" || parsed.hostname === "::1") {
        const numeric = Number(parsed.port);
        if (Number.isInteger(numeric) && numeric > 0 && numeric < 65536) ports.add(numeric);
      }
    } catch {
      continue;
    }
  }
  return [...ports];
}

export function parseSimctlBooted(stdout: string, localhostUrl: string): readonly IosSimulator[] {
  try {
    const parsed = JSON.parse(stdout) as { devices?: Record<string, unknown> };
    const booted: IosSimulator[] = [];
    for (const group of Object.values(parsed.devices ?? {})) {
      if (!Array.isArray(group)) continue;
      for (const raw of group) {
        if (typeof raw !== "object" || raw === null) continue;
        const item = raw as { udid?: unknown; name?: unknown; state?: unknown };
        if (item.state === "Booted" && typeof item.udid === "string" && typeof item.name === "string") {
          booted.push({ udid: item.udid, name: item.name, url: localhostUrl });
        }
      }
    }
    return booted;
  } catch {
    return [];
  }
}

export function parseDevicectlDevices(stdout: string, deviceUrl: string): readonly IosDevice[] {
  const start = stdout.indexOf("{");
  if (start < 0) return [];
  try {
    const parsed = JSON.parse(stdout.slice(start)) as {
      result?: {
        devices?: readonly {
          identifier?: unknown;
          hardwareProperties?: { udid?: unknown; platform?: unknown };
          deviceProperties?: { name?: unknown };
          connectionProperties?: { transportType?: unknown; tunnelState?: unknown };
        }[];
      };
    };
    const found: IosDevice[] = [];
    for (const dev of parsed.result?.devices ?? []) {
      const platform = dev.hardwareProperties?.platform;
      if (platform !== undefined && platform !== "iOS" && platform !== "iPadOS") continue;
      const udid = typeof dev.hardwareProperties?.udid === "string"
        ? dev.hardwareProperties.udid
        : typeof dev.identifier === "string"
          ? dev.identifier
          : undefined;
      const name = typeof dev.deviceProperties?.name === "string" ? dev.deviceProperties.name : undefined;
      const tunnelState = dev.connectionProperties?.tunnelState;
      if (!udid || !name || tunnelState === "unavailable") continue;
      found.push({ udid, name, url: deviceUrl });
    }
    return found;
  } catch {
    return [];
  }
}

function listAdbDevices(serialFilter?: string): readonly AdbDevice[] {
  if (!onPath("adb")) return [];
  const res = spawnSync("adb", ["devices", "-l"], { encoding: "utf8", timeout: 2000 });
  if (res.status !== 0) return [];
  const all = parseAdbDevices(res.stdout);
  return serialFilter ? all.filter((dev) => dev.serial === serialFilter) : all;
}

function applyAdbReverse(
  devices: readonly AdbDevice[],
  ports: readonly number[],
  localhostUrl: string,
  tracked: Map<string, Set<number>>,
): readonly AndroidUsbConnection[] {
  const connected: AndroidUsbConnection[] = [];
  for (const dev of devices) {
    if (dev.state !== "device") continue;
    const reversed: number[] = [];
    for (const port of ports) {
      const res = spawnSync("adb", [...buildAdbReverseArgs(dev.serial, port)], { encoding: "utf8", timeout: 2000 });
      if (res.status === 0) {
        reversed.push(port);
        let set = tracked.get(dev.serial);
        if (!set) {
          set = new Set<number>();
          tracked.set(dev.serial, set);
        }
        set.add(port);
      }
    }
    if (reversed.length > 0) {
      connected.push({
        serial: dev.serial,
        ...(dev.model !== undefined ? { model: dev.model } : {}),
        url: localhostUrl,
        reversedPorts: reversed,
      });
    }
  }
  return connected;
}

function cleanupAdbReverse(tracked: Map<string, Set<number>>): void {
  for (const [serial, ports] of tracked) {
    for (const port of ports) {
      spawnSync("adb", [...buildAdbReverseArgs(serial, port, true)], { encoding: "utf8", timeout: 1500 });
    }
  }
  tracked.clear();
}

function readLocalHostName(): string | undefined {
  if (process.platform !== "darwin") return undefined;
  const res = spawnSync("scutil", ["--get", "LocalHostName"], { encoding: "utf8", timeout: 1500 });
  if (res.status !== 0) return undefined;
  const value = res.stdout.trim();
  return value || undefined;
}

function detectIosSimulators(localhostUrl: string, serialFilter?: string): readonly IosSimulator[] {
  if (process.platform !== "darwin" || !onPath("xcrun")) return [];
  const res = spawnSync("xcrun", ["simctl", "list", "devices", "booted", "-j"], { encoding: "utf8", timeout: 2500 });
  if (res.status !== 0) return [];
  const list = parseSimctlBooted(res.stdout, localhostUrl);
  return serialFilter ? list.filter((sim) => sim.udid === serialFilter) : list;
}

function detectIosDevices(deviceUrl: string, serialFilter?: string): readonly IosDevice[] {
  if (process.platform !== "darwin") return [];
  if (onPath("xcrun")) {
    const res = spawnSync("xcrun", ["devicectl", "list", "devices", "--json-output", "-"], { encoding: "utf8", timeout: 3000 });
    if (res.status === 0) {
      const list = parseDevicectlDevices(res.stdout, deviceUrl);
      return serialFilter ? list.filter((dev) => dev.udid === serialFilter) : list;
    }
  }
  if (onPath("idevice_id")) {
    const res = spawnSync("idevice_id", ["-l"], { encoding: "utf8", timeout: 2000 });
    if (res.status === 0) {
      const list = res.stdout
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((udid): IosDevice => ({ udid, name: udid, url: deviceUrl }));
      return serialFilter ? list.filter((dev) => dev.udid === serialFilter) : list;
    }
  }
  return [];
}

function ensureSelfSignedCert(rootDir: string, hosts: readonly string[]): { readonly key: Buffer; readonly cert: Buffer } | undefined {
  if (!onPath("openssl")) return undefined;
  const dir = path.join(rootDir, ".cache", "device-tls");
  const keyFile = path.join(dir, "key.pem");
  const certFile = path.join(dir, "cert.pem");
  const hostsFile = path.join(dir, "hosts.txt");
  const sanEntries = ["DNS:localhost", "IP:127.0.0.1"];
  for (const host of hosts) {
    if (net.isIPv4(host)) sanEntries.push(`IP:${host}`);
    else sanEntries.push(`DNS:${host}`);
  }
  const san = [...new Set(sanEntries)].join(",");
  if (fs.existsSync(keyFile) && fs.existsSync(certFile) && fs.existsSync(hostsFile) && fs.readFileSync(hostsFile, "utf8") === san) {
    return { key: fs.readFileSync(keyFile), cert: fs.readFileSync(certFile) };
  }
  fs.mkdirSync(dir, { recursive: true });
  const res = spawnSync(
    "openssl",
    [
      "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1",
      "-nodes", "-days", "30", "-subj", "/CN=vibestack-dev",
      "-addext", `subjectAltName=${san}`,
      "-keyout", keyFile, "-out", certFile,
    ],
    { encoding: "utf8", timeout: 5000 },
  );
  if (res.status !== 0 || !fs.existsSync(keyFile) || !fs.existsSync(certFile)) return undefined;
  fs.writeFileSync(hostsFile, san, "utf8");
  return { key: fs.readFileSync(keyFile), cert: fs.readFileSync(certFile) };
}

function startSpecWatcher(rootDir: string, writeErr: (text: string) => void): (() => void) | undefined {
  const specDir = path.join(rootDir, "spec");
  const specBin = findBin(rootDir, "spec");
  if (!fs.existsSync(specDir) || !specBin) return undefined;

  let pending: AbortController | undefined;
  let activeChild: ChildProcess | undefined;
  let running = false;
  let queued = false;
  let closed = false;

  const runGen = () => {
    if (closed) return;
    if (running) {
      queued = true;
      return;
    }
    running = true;
    const child = spawn(specBin, ["gen", "--if-valid"], { cwd: rootDir, stdio: ["ignore", "ignore", "pipe"] });
    activeChild = child;
    let errText = "";
    child.stderr.on("data", (chunk: Buffer) => { errText += String(chunk); });
    child.once("exit", (code) => {
      if (activeChild === child) activeChild = undefined;
      running = false;
      if (code !== 0 && errText.trim()) writeErr(`spec gen: ${errText.trim()}\n`);
      if (queued && !closed) {
        queued = false;
        runGen();
      }
    });
  };

  const schedule = () => {
    pending?.abort();
    const controller = new AbortController();
    pending = controller;
    const timer = AbortSignal.timeout(200);
    const onAbort = () => {
      if (!controller.signal.aborted && !closed) runGen();
    };
    timer.addEventListener("abort", onAbort, { once: true });
    controller.signal.addEventListener("abort", () => {
      timer.removeEventListener("abort", onAbort);
    }, { once: true });
  };

  const watcher = fs.watch(specDir, { recursive: true }, (_event, filename) => {
    const rel = typeof filename === "string" ? filename : "";
    if (rel === "lock.json" || rel.endsWith(".tmp")) return;
    schedule();
  });

  return () => {
    closed = true;
    pending?.abort();
    activeChild?.kill();
    activeChild = undefined;
    watcher.close();
  };
}

function startAdbTracker(
  ports: readonly number[],
  localhostUrl: string,
  tracked: Map<string, Set<number>>,
  serialFilter?: string,
): ChildProcess | undefined {
  if (!onPath("adb")) return undefined;
  const child = spawn("adb", ["track-devices"], { stdio: ["ignore", "pipe", "ignore"] });
  child.stdout.on("data", () => {
    const devices = listAdbDevices(serialFilter);
    applyAdbReverse(devices, ports, localhostUrl, tracked);
  });
  child.on("error", () => {});
  return child;
}

function buildAppDeps(rootDir: string, name: string): { readonly ok: true } | { readonly ok: false; readonly message: string } {
  const turbo = createRequire(path.join(rootDir, "package.json")).resolve("turbo/bin/turbo");
  const turboJson = readJsonRecord(path.join(rootDir, "turbo.json"));
  const tasks = typeof turboJson?.tasks === "object" && turboJson.tasks !== null ? (turboJson.tasks as Record<string, unknown>) : {};
  if ("//#gen" in tasks) {
    const gen = spawnSync(process.execPath, [turbo, "run", "//#gen", "--output-logs=errors-only"], { cwd: rootDir, encoding: "utf8" });
    if (gen.status !== 0) {
      return { ok: false, message: `Generating spec outputs failed:\n${gen.error?.message ?? `${gen.stdout}${gen.stderr}`}` };
    }
  } else if (fs.existsSync(path.join(rootDir, "spec"))) {
    const specBin = findBin(rootDir, "spec");
    if (specBin) {
      const gen = spawnSync(specBin, ["gen", "--if-valid"], { cwd: rootDir, encoding: "utf8" });
      if (gen.status !== 0) {
        return { ok: false, message: `Generating spec outputs failed:\n${gen.error?.message ?? `${gen.stdout}${gen.stderr}`}` };
      }
    }
  }
  const built = spawnSync(process.execPath, [turbo, "run", "build", `--filter=${name}^...`, "--output-logs=errors-only"], { cwd: rootDir, encoding: "utf8" });
  if (built.status !== 0) {
    return { ok: false, message: `Building what ${name} uses failed:\n${built.error?.message ?? `${built.stdout}${built.stderr}`}` };
  }
  return { ok: true };
}

async function renderQr(url: string): Promise<string> {
  try {
    const { renderUnicodeCompact } = await import("uqr");
    return renderUnicodeCompact(url);
  } catch {
    return "";
  }
}

async function loadViteCreateServer(rootDir: string, appDir: string): Promise<typeof ViteCreateServer | undefined> {
  for (const dir of [appDir, rootDir]) {
    const manifest = path.join(dir, "package.json");
    if (!fs.existsSync(manifest)) continue;
    try {
      const resolved = createRequire(manifest).resolve("vite");
      const mod = await import(pathToFileURL(resolved).href) as { createServer?: typeof ViteCreateServer };
      if (typeof mod.createServer === "function") return mod.createServer;
    } catch {
      continue;
    }
  }
  return undefined;
}

function formatDevice(server: DeviceServer, qr: string): readonly string[] {
  const lines: string[] = [];
  if (qr) lines.push(qr, "");
  lines.push(...server.urls);
  if (server.bonjourUrl) lines.push(`Bonjour (iOS): ${server.bonjourUrl}`);
  if (server.androidUsb.length > 0) {
    for (const dev of server.androidUsb) {
      const label = dev.model ? `${dev.model} (${dev.serial})` : dev.serial;
      lines.push(`Android USB [${label}]: ${dev.url} (reversed ports: ${dev.reversedPorts.join(", ")})`);
    }
  } else if (server.usb) {
    lines.push(`Android over USB: ${server.usb.command}, then ${server.usb.url}`);
  }
  for (const sim of server.iosSimulators) lines.push(`iOS Simulator [${sim.name}]: ${sim.url}`);
  for (const dev of server.iosDevices) lines.push(`iOS device [${dev.name}]: ${dev.url}`);
  if (server.mode !== "usb") lines.push("Open it on a phone on this Wi-Fi or over USB.");
  if (server.warning !== undefined) lines.push(server.warning);
  if (server.remote) lines.push(`Attached to remote forwarded server on port ${String(server.port)}.`);
  else lines.push(server.reused ? `Already serving on port ${String(server.port)}.` : "Serving until Ctrl+C.");
  return lines;
}

export const deviceCommand = defineCommand({
  name: "device",
  summary: "Serve the app over USB and local Wi-Fi with hot reload, and print URLs and a QR code",
  usage: "pnpm cli device [--app <path>] [--port <number>] [--host <address>] [--mode <auto|usb|wifi>] [--serial <id>] [--https] [--open-sim] [--no-watch-spec] [--json]",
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
    mode: {
      kind: "string",
      description: "Connection mode: auto (USB + Wi-Fi), usb (loopback only, works offline), or wifi (LAN only)",
    },
    serial: {
      kind: "string",
      description: "Target Android adb serial or iOS device UDID",
    },
    https: {
      kind: "boolean",
      description: "Serve over local self-signed HTTPS for iOS/LAN Secure Context",
    },
    "open-sim": {
      kind: "boolean",
      description: "Open the app URL in a booted iOS Simulator",
    },
    "no-watch-spec": {
      kind: "boolean",
      description: "Disable watching spec/ to regenerate gen/ on save",
    },
  },
  run: async ({ flags }, ctx) => {
    const app = flags.app ?? "apps/app";
    const appDir = path.resolve(ctx.rootDir, app);
    const modeRaw = flags.mode ?? "auto";
    if (modeRaw !== "auto" && modeRaw !== "usb" && modeRaw !== "wifi") {
      return { ok: false, message: `--mode takes "auto", "usb", or "wifi", not "${modeRaw}".`, exitCode: 2 };
    }
    const mode: DeviceMode = modeRaw;
    const port = flags.port === undefined ? undefined : Number(flags.port);
    if (port !== undefined && !(Number.isInteger(port) && port > 0 && port < 65536)) {
      return { ok: false, message: `--port takes a port number, not "${String(flags.port)}".`, exitCode: 2 };
    }
    if (flags.host !== undefined && !net.isIPv4(flags.host)) {
      return { ok: false, message: `--host takes an IPv4 address, not "${flags.host}".`, exitCode: 2 };
    }
    const serial = flags.serial?.trim();
    if (flags.serial !== undefined && !serial) {
      return { ok: false, message: "--serial takes a non-empty device identifier.", exitCode: 2 };
    }
    const name = readJsonRecord(path.join(appDir, "package.json"))?.name;
    if (typeof name !== "string") {
      return { ok: false, message: `No app package at ${app}.`, exitCode: 2 };
    }

    const detectedLan = flags.host === undefined ? lanAddresses() : [flags.host];
    const resolvedHosts: string[] = mode === "usb"
      ? [flags.host ?? "127.0.0.1"]
      : detectedLan.length > 0
        ? detectedLan
        : mode === "auto"
          ? ["127.0.0.1"]
          : [];
    const [firstHost, ...otherHosts] = resolvedHosts;
    if (firstHost === undefined) {
      return { ok: false, message: "This computer has no network address: join the Wi-Fi the phone is on, or pass --mode usb.", exitCode: 1 };
    }

    const root = fs.realpathSync(appDir);
    const hints = readViteHints(appDir);
    const initialProtocol = flags.https ? "https" : "http";
    const makeUrl = (protocol: string, host: string, at: number, base: string) => `${protocol}://${host}:${String(at)}${base}`;
    const startPort = port ?? hints.port;
    const tries = port === undefined ? PORTS_TRIED : 1;

    const createServer = await loadViteCreateServer(ctx.rootDir, appDir);
    if (!createServer) {
      const candidates = Array.from({ length: tries }, (_, offset) => startPort + offset);
      const hits = await Promise.all(
        candidates.map(async (at) => (await accepts("127.0.0.1", at)) && (await servesApp(makeUrl("http", "127.0.0.1", at, hints.base), root) || await servesViteClient(makeUrl("http", "127.0.0.1", at, hints.base)))),
      );
      const foundIdx = hits.indexOf(true);
      if (foundIdx < 0) {
        return { ok: false, message: "Local vite is not installed (remote box mode) and no forwarded dev server was found on localhost. Run `pnpm dev` first.", exitCode: 1 };
      }
      const remotePort = candidates[foundIdx];
      const localhostUrl = makeUrl("http", "localhost", remotePort, hints.base);
      const tracked = new Map<string, Set<number>>();
      const androidUsb = mode === "wifi" ? [] : applyAdbReverse(listAdbDevices(serial), [remotePort], localhostUrl, tracked);
      const iosSimulators = mode === "wifi" ? [] : detectIosSimulators(localhostUrl, serial);
      const remoteSim = iosSimulators[0];
      if (flags["open-sim"] && remoteSim) spawnSync("xcrun", ["simctl", "openurl", remoteSim.udid, localhostUrl], { stdio: "ignore" });
      const data: DeviceServer = {
        app,
        mode,
        reused: true,
        remote: true,
        port: remotePort,
        urls: [localhostUrl],
        specWatch: false,
        androidUsb,
        iosSimulators,
        iosDevices: [],
      };
      return { ok: true, data, lines: formatDevice(data, await renderQr(data.urls[0])) };
    }

    const chosen = await choosePortParallel(
      startPort,
      tries,
      (at) => portState((p) => makeUrl(initialProtocol, firstHost, p, hints.base), firstHost, at, root),
    );
    if (chosen === undefined) {
      const tried = port === undefined ? `ports ${String(startPort)} to ${String(startPort + PORTS_TRIED - 1)} are` : `port ${String(port)} is`;
      return { ok: false, message: `${tried} in use by another server: pass a free --port.`, exitCode: 1 };
    }

    let protocol = initialProtocol;
    let base = hints.base;
    let extraProxyPorts: readonly number[] = [];
    const trackedAdb = new Map<string, Set<number>>();
    let stopSpecWatcher: (() => void) | undefined;
    let adbTracker: ChildProcess | undefined;

    if (!chosen.reused) {
      if (!ctx.json) ctx.io.writeErr(`Building what ${app} uses...\n`);
      const deps = buildAppDeps(ctx.rootDir, name);
      if (!deps.ok) return { ok: false, message: deps.message, exitCode: 1 };

      const localHostName = readLocalHostName();
      const httpsCert = flags.https
        ? ensureSelfSignedCert(ctx.rootDir, [...resolvedHosts, ...(localHostName ? [`${localHostName}.local`] : [])])
        : undefined;
      if (flags.https && !httpsCert) {
        return { ok: false, message: "--https requires `openssl` on PATH to generate a local development certificate.", exitCode: 1 };
      }

      const configFile = path.join(appDir, "vite.config.ts");
      const server = await createServer({
        root: appDir,
        configFile: fs.existsSync(configFile) ? configFile : false,
        clearScreen: false,
        plugins: [answerAppDir(root)],
        logLevel: ctx.json ? "warn" : "info",
        server: {
          host: mode === "usb" ? (flags.host ?? "127.0.0.1") : (flags.host ?? true),
          port: chosen.port,
          strictPort: true,
          allowedHosts: [".local"],
          hmr: { clientPort: chosen.port },
          ...(httpsCert ? { https: httpsCert } : {}),
        },
      });

      base = server.config.base;
      protocol = server.config.server.https ? "https" : "http";
      extraProxyPorts = extractProxyPorts(server.config.server.proxy);

      await server.listen(chosen.port).catch(async (error: unknown) => {
        await server.close();
        throw error;
      });

      if (!flags["no-watch-spec"]) {
        stopSpecWatcher = startSpecWatcher(ctx.rootDir, ctx.io.writeErr);
      }

      const reversePorts = [...new Set([chosen.port, ...extraProxyPorts])];
      const localhostUrl = makeUrl(protocol, "localhost", chosen.port, base);
      if (mode !== "wifi") {
        adbTracker = startAdbTracker(reversePorts, localhostUrl, trackedAdb, serial);
      }

      let closing = false;
      const shutdown = () => {
        if (closing) return;
        closing = true;
        stopSpecWatcher?.();
        adbTracker?.kill();
        cleanupAdbReverse(trackedAdb);
        void server.close().finally(() => { process.exit(0); });
      };
      process.once("SIGINT", shutdown);
      process.once("SIGTERM", shutdown);
    }

    const localhostUrl = makeUrl(protocol, "localhost", chosen.port, base);
    const localHostName = mode !== "usb" && flags.host === undefined ? readLocalHostName() : undefined;
    const bonjourUrl = localHostName ? formatBonjourUrl(protocol, localHostName, chosen.port, base) : undefined;
    const reversePorts = [...new Set([chosen.port, ...extraProxyPorts])];
    const androidUsb = mode === "wifi" ? [] : applyAdbReverse(listAdbDevices(serial), reversePorts, localhostUrl, trackedAdb);
    const iosSimulators = mode === "wifi" ? [] : detectIosSimulators(localhostUrl, serial);
    const iosDevices = mode === "wifi" || firstHost.startsWith("127.") ? [] : detectIosDevices(bonjourUrl ?? makeUrl(protocol, firstHost, chosen.port, base), serial);
    const targetSim = iosSimulators[0];
    if (flags["open-sim"] && targetSim) {
      spawnSync("xcrun", ["simctl", "openurl", targetSim.udid, localhostUrl], { stdio: "ignore" });
    }

    const urls: NonEmpty<string> = [makeUrl(protocol, firstHost, chosen.port, base), ...otherHosts.map((host) => makeUrl(protocol, host, chosen.port, base))];
    const data: DeviceServer = {
      app,
      mode,
      reused: chosen.reused,
      port: chosen.port,
      urls,
      ...(bonjourUrl !== undefined ? { bonjourUrl } : {}),
      specWatch: stopSpecWatcher !== undefined,
      androidUsb,
      iosSimulators,
      iosDevices,
      ...(firstHost.startsWith("127.") ? {} : { warning: EXPOSURE }),
      ...(mode !== "wifi" && androidUsb.length === 0 && onPath("adb") && await accepts("127.0.0.1", chosen.port)
        ? { usb: { command: `adb reverse tcp:${String(chosen.port)} tcp:${String(chosen.port)}`, url: localhostUrl } }
        : {}),
    };
    const qrTarget = bonjourUrl ?? data.urls[0];
    return { ok: true, data, lines: formatDevice(data, await renderQr(qrTarget)) };
  },
});
